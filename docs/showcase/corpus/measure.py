#!/usr/bin/env python3
"""Measure the showcase's corpus of notes and pick the scenario documents from it.

    python3 docs/showcase/corpus/measure.py [--offline]

Reads docs/showcase/corpus/sources.json; fetches each source at its pinned commit, and the pinned Unicode data, into
.scratch/showcase/corpus/ (git, partial and sparse: only the '*.md' blobs and the license file); measures every note
in a fixed order (sources by id lowercased, notes by path as UTF-8 bytes) and writes, in docs/showcase/corpus/:
  distribution.json  one row per note; the percentiles 10, 50, 90, 99 and the maximum of each measure, overall
                     (weighted by source) and per source; block lengths, overall (weighted by source) and per
                     source; code points by Unicode script; the weight of each dominant script; and, for each
                     percentile a document or block is picked at, its value with each source left out in turn
  documents.json     the four scenario documents and the two blocks, the rule that picked each, its source, the
                     weighted percentile it stands at, its target's range with one source left out, its measures;
                     and, in each document's entry, the many-cursors word (below) with its occurrences
  documents/         the picked texts, one file per entry, byte for byte as the source's commit holds them (from
                     MIT or Apache-2.0 sources only); a file no entry names is removed
The output depends only on sources.json and the pinned bytes: a second run writes the same files. --offline uses
what .scratch/ already holds and fails if something is missing. Exit 1 when a pinned file's hash differs, when the
grapheme segmentation fails a line of GraphemeBreakTest.txt, or when a committed document's source has no notice
in THIRD-PARTY-NOTICES.md.

Weights and picks (docs/showcase/plan.md, "Standing rules for every version", "The sizes people edit"; decided in
docs/decisions/method.md, "The showcase's documents: each source weighs the same, and size and script vary apart"
and "The showcase's texts: a block of text, typed and pasted"):
- Weights. Each source weighs the same, its weight shared equally among its notes (among its blocks, for the
  lengths of blocks; among its notes that hold a value, for a measure some notes lack). The weights are integers
  (the least common multiple of the sources' counts, divided by the source's count), so no rounding decides a rank.
  Within one source every note weighs the same, so a source's own percentiles are the plain nearest rank.
- One source left out. Each percentile a document or block is picked at is computed again with each source left
  out in turn (the others still weighing the same); the lowest and highest of those values, and the source left out
  for each (the first in order on a tie), are its range.
- Scripts. A note's or a block's script is its dominant script (below). A script's weight is the sum of the weights
  of the notes it dominates, in sources' worth (each source weighs 1). The two scripts picked are the two with the
  most weight among the notes of committable (MIT or Apache-2.0) sources, ties by name.
- Documents. The typical document is the 50th weighted percentile of notes by bytes, the large one the 99th. In
  each of the two scripts, each is the committable note of that dominant script closest in bytes to its percentile
  (the first in order on a tie). No notes are joined. The typical document of the script with the most weight is
  the headline.
- Blocks. For each of the two scripts, the block of a committable note whose own dominant script is that script,
  closest in bytes to the 50th weighted percentile of blocks (the first in order, note then block, on a tie). It is
  the text pasted into, and typed into, the documents of that script.
- Ids name the size or the block, then the script, lowercased: typical-latin, large-han, block-latin, ...
- The many-cursors word (docs/decisions/method.md, "The many-cursors word in a script without spaces, and what the
  scenario types"; docs/showcase/plan.md, step 5a, "The word"), written into each document's entry as `word`: its
  text, its rule, its count of occurrences and each occurrence's start in code points from the document's start.
  On a document of dominant script Latin, the most frequent maximal run of letters (General_Category L: Lu, Ll, Lt,
  Lm, Lo; DerivedGeneralCategory.txt) of four or more code points, compared exactly; its occurrences are those runs.
  On a document of dominant script Han, the most frequent pair of consecutive code points of script Han; its
  occurrences are found left to right without overlap within each maximal run of Han code points, and the pick
  counts them the same way. On a tie, the word whose first occurrence comes first in the document, in both.

Definitions (also written into distribution.json):
- Lines: the text split as cm6 splits a document by default, on /\\r\\n?|\\n/ (mirrors/cm6/state/src/change.ts:3,
  `DefaultSplit`); a note of k line breaks has k + 1 lines.
- Line length: in code points ('chars'), in UTF-8 bytes and in UTF-16 code units, one line without its break.
- Grapheme clusters: UAX #29 extended grapheme clusters at Unicode 17.0.0 (the rules GB3 to GB999), the
  segmentation ferrum-state's find_cluster_break keeps through unicode-segmentation 1.13.3; checked on every run
  against GraphemeBreakTest.txt. A cluster's size is its code points.
- Regional-indicator run: the longest run of consecutive code points U+1F1E6..U+1F1FF.
- Scripts: the Unicode Script property of each code point (Scripts.txt; unlisted code points are Unknown).
- Paragraph, called a block on the page: a maximal run of non-blank lines, outside a leading YAML front matter block
  ('---' to '---' or '...') and outside fenced code blocks (``` or ~~~, fence lines included), not containing an ATX
  heading line (one to six '#' after at most three spaces, then a space or the line's end: a heading ends a block
  and belongs to none). So a block is prose, a list, a table or a quote. Its text is its lines joined by '\\n'; its
  length is that text's UTF-8 bytes (and code points).
- Dominant script: the Script with the most code points in the text, Common, Inherited and Unknown left out (ties
  by name); none when the text has no other.
- Percentile p of weighted values: the smallest value at or below which lies at least p% of the total weight (the
  nearest rank with weights; with equal weights, the value at rank ceil(p * n / 100) of n values sorted ascending).
- The percentile a value stands at: the share, in percent, of the total weight at or below it.
"""
import bisect
import functools
import hashlib
import json
import math
import os
import re
import subprocess
import sys
import urllib.request
from collections import Counter
from fractions import Fraction

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
FETCH = os.path.join(ROOT, '.scratch', 'showcase', 'corpus')
NOTICES = os.path.join(ROOT, 'THIRD-PARTY-NOTICES.md')
COMMITTABLE = ('MIT', 'Apache-2.0')
PERCENTILES = (10, 50, 90, 99)
ROOT_FILES = ('readme', 'contributing', 'license', 'changelog', 'code_of_conduct', 'security', 'agents', 'claude',
              'gemini')
SPLIT = re.compile(r'\r\n?|\n')
HEADING = re.compile(r' {0,3}#{1,6}(?:[ \t]|$)')
FENCE = re.compile(r' {0,3}(`{3,}|~{3,})')


def fail(msg):
    print('measure.py: ' + msg, file=sys.stderr)
    sys.exit(1)


# ---- fetching ----------------------------------------------------------------------------------------------------

def git(cwd, *args, binary=False, data=None):
    r = subprocess.run(['git', '-C', cwd, *args], input=data, capture_output=True)
    if r.returncode:
        fail('git %s in %s: %s' % (' '.join(args), cwd, r.stderr.decode(errors='replace').strip()))
    return r.stdout if binary else r.stdout.decode()


def fetch_source(src, offline):
    """The source's git directory at its commit, with its '*.md' blobs and its license file present."""
    d = os.path.join(FETCH, 'src', src['id'].replace('/', '__'))
    have = os.path.isdir(os.path.join(d, '.git')) and subprocess.run(
        ['git', '-C', d, 'cat-file', '-e', src['commit'] + '^{commit}'], capture_output=True).returncode == 0
    if not have:
        if offline:
            fail('%s is not fetched (run without --offline)' % src['id'])
        os.makedirs(d, exist_ok=True)
        git(d, 'init', '-q')
        if not git(d, 'remote').strip():
            git(d, 'remote', 'add', 'origin', src['url'])
        git(d, 'fetch', '-q', '--depth', '1', '--filter=blob:none', 'origin', src['commit'])
    git(d, 'sparse-checkout', 'set', '--no-cone', '*.md', '*.MD', '*.Md', '/' + src['license']['file'])
    git(d, '-c', 'advice.detachedHead=false', 'checkout', '-q', '--force', src['commit'])
    return d


def tree(d, commit):
    """(path, blob id) of every regular file of the commit, from git, so that no checkout conversion touches it."""
    out = git(d, 'ls-tree', '-r', '-z', '--full-tree', commit, binary=True)
    files = []
    for entry in out.split(b'\0'):
        if not entry:
            continue
        meta, path = entry.split(b'\t', 1)
        mode, kind, oid = meta.split(b' ')
        if kind == b'blob' and mode in (b'100644', b'100755'):
            files.append((path.decode('utf-8', 'surrogateescape'), oid.decode()))
    return files


def blobs(d, oids):
    """The bytes of each blob id, read in one `git cat-file --batch`."""
    out = git(d, 'cat-file', '--batch', binary=True, data=''.join(o + '\n' for o in oids).encode())
    res, i = {}, 0
    for oid in oids:
        nl = out.index(b'\n', i)
        head = out[i:nl].split(b' ')
        if len(head) != 3:
            fail('blob %s missing in %s' % (oid, d))
        size = int(head[2])
        res[oid] = out[nl + 1:nl + 1 + size]
        i = nl + 1 + size + 1
    return res


def is_note(src, path):
    parts = path.split('/')
    if not path.lower().endswith('.md') or any(p.startswith('.') for p in parts):
        return False
    if len(parts) == 1 and parts[0].lower().startswith(ROOT_FILES):
        return False
    if not any(path.startswith(p) for p in src['include']):
        return False
    return not any(path.startswith(p) for p in src['exclude'])


def fetch_ucd(files, offline):
    d = os.path.join(FETCH, 'ucd', 'v17')
    os.makedirs(d, exist_ok=True)
    out = {}
    for f in files:
        name = f['url'].rsplit('/', 1)[1]
        p = os.path.join(d, name)
        if not os.path.exists(p):
            if offline:
                fail('%s is not fetched (run without --offline)' % f['url'])
            with urllib.request.urlopen(f['url']) as r, open(p + '.part', 'wb') as w:
                w.write(r.read())
            os.replace(p + '.part', p)
        data = open(p, 'rb').read()
        if hashlib.sha256(data).hexdigest() != f['sha256']:
            fail('%s: sha256 differs from sources.json' % p)
        out[name] = data.decode('utf-8')
    return out


# ---- Unicode properties ------------------------------------------------------------------------------------------

def ranges(text, want=None):
    """[(lo, hi, value)] of a UCD file's lines 'lo..hi ; value [; value2] # ...', value2 when `want` names value."""
    res = []
    for line in text.splitlines():
        line = line.split('#', 1)[0].strip()
        if not line:
            continue
        fields = [x.strip() for x in line.split(';')]
        if want is not None:
            if fields[1] != want:
                continue
            value = fields[2] if len(fields) > 2 else fields[1]
        else:
            value = fields[1]
        lo, _, hi = fields[0].partition('..')
        res.append((int(lo, 16), int(hi or lo, 16), value))
    res.sort()
    return res


class Table:
    def __init__(self, rs, default):
        self.lo = [r[0] for r in rs]
        self.rs = rs
        self.default = default
        self.cache = {}

    def __call__(self, cp):
        v = self.cache.get(cp)
        if v is None:
            i = bisect.bisect_right(self.lo, cp) - 1
            v = self.rs[i][2] if i >= 0 and self.rs[i][0] <= cp <= self.rs[i][1] else self.default
            self.cache[cp] = v
        return v


class Unicode:
    def __init__(self, ucd):
        self.gcb = Table(ranges(ucd['GraphemeBreakProperty.txt']), 'Other')
        self.pict = Table([r for r in ranges(ucd['emoji-data.txt']) if r[2] == 'Extended_Pictographic'], None)
        self.incb = Table(ranges(ucd['DerivedCoreProperties.txt'], 'InCB'), None)
        self.script = Table(ranges(ucd['Scripts.txt']), 'Unknown')
        self.gc = Table(ranges(ucd['DerivedGeneralCategory.txt']), 'Cn')

    def clusters(self, text):
        """The sizes, in code points, of the extended grapheme clusters of `text` (UAX #29, GB3 to GB999)."""
        sizes = []
        if not text:
            return sizes
        gcb, pict, incb = self.gcb, self.pict, self.incb
        cps = [ord(c) for c in text]
        p = gcb(cps[0])
        emoji = 1 if pict(cps[0]) else 0          # 1: ExtPict Extend*; 2: ExtPict Extend* ZWJ
        conj = 1 if incb(cps[0]) == 'Consonant' else 0   # 1: Consonant [Extend Linker]*; 2: with a Linker
        ri = 1 if p == 'Regional_Indicator' else 0
        size = 1
        for cp in cps[1:]:
            q = gcb(cp)
            if p == 'CR' and q == 'LF':
                brk = False
            elif p in ('Control', 'CR', 'LF') or q in ('Control', 'CR', 'LF'):
                brk = True
            elif p == 'L' and q in ('L', 'V', 'LV', 'LVT'):
                brk = False
            elif p in ('LV', 'V') and q in ('V', 'T'):
                brk = False
            elif p in ('LVT', 'T') and q == 'T':
                brk = False
            elif q in ('Extend', 'ZWJ', 'SpacingMark') or p == 'Prepend':
                brk = False
            elif conj == 2 and incb(cp) == 'Consonant':
                brk = False
            elif emoji == 2 and pict(cp):
                brk = False
            elif p == 'Regional_Indicator' and q == 'Regional_Indicator' and ri % 2 == 1:
                brk = False
            else:
                brk = True
            if brk:
                sizes.append(size)
                size = 1
            else:
                size += 1
            if pict(cp):
                emoji = 1
            elif emoji == 1 and q == 'Extend':
                emoji = 1
            elif emoji == 1 and q == 'ZWJ':
                emoji = 2
            else:
                emoji = 0
            c = incb(cp)
            if c == 'Consonant':
                conj = 1
            elif conj and c == 'Linker':
                conj = 2
            elif conj and c == 'Extend':
                pass
            else:
                conj = 0
            ri = ri + 1 if q == 'Regional_Indicator' else 0
            p = q
        sizes.append(size)
        return sizes

    def selftest(self, test_txt):
        n = 0
        for line in test_txt.splitlines():
            line = line.split('#', 1)[0].strip()
            if not line:
                continue
            toks = line.split()
            text, want, size = '', [], 0
            for t in toks[1:]:
                if t in ('÷', '×'):
                    if t == '÷':
                        want.append(size)
                        size = 0
                else:
                    text += chr(int(t, 16))
                    size += 1
            if self.clusters(text) != want:
                fail('grapheme segmentation fails GraphemeBreakTest.txt: %s' % line)
            n += 1
        return n


# ---- measures ----------------------------------------------------------------------------------------------------

def pct(values, p):
    if not values:
        return None
    v = sorted(values)
    return v[max(1, math.ceil(p * len(v) / 100)) - 1]


def paragraphs(lines):
    out, cur, i, fence = [], [], 0, None
    if lines and lines[0] == '---':
        for j in range(1, len(lines)):
            if lines[j] in ('---', '...'):
                i = j + 1
                break
    for line in lines[i:]:
        if fence:
            m = FENCE.match(line)
            if m and m.group(1)[0] == fence[0] and len(m.group(1)) >= len(fence) and not line[m.end():].strip():
                fence = None
            continue
        m = FENCE.match(line)
        if m:
            fence = m.group(1)
        if m or not line.strip() or HEADING.match(line):
            if cur:
                out.append('\n'.join(cur))
                cur = []
            continue
        cur.append(line)
    if cur:
        out.append('\n'.join(cur))
    return out


def ri_run(text):
    best = run = 0
    for c in text:
        if 0x1F1E6 <= ord(c) <= 0x1F1FF:
            run += 1
            best = max(best, run)
        else:
            run = 0
    return best


def measure(uni, raw):
    text = raw.decode('utf-8')
    lines = SPLIT.split(text)
    chars = [len(x) for x in lines]
    if text.isascii():
        cluster_max = (2 if '\r\n' in text else 1) if text else 0
        ri = 0
    else:
        cluster_max = max(uni.clusters(text), default=0)
        ri = ri_run(text)
    scripts = Counter()
    for c, k in Counter(text).items():
        scripts[uni.script(ord(c))] += k
    paras = paragraphs(lines)
    pbytes = [len(x.encode('utf-8')) for x in paras]
    non_ascii_chars = sum(1 for c in text if ord(c) > 0x7F)
    non_ascii_bytes = sum(1 for b in raw if b > 0x7F)
    row = {
        'bytes': len(raw),
        'chars': len(text),
        'utf16': len(text.encode('utf-16-le')) // 2,
        'lines': len(lines),
        'line_chars_p50': pct(chars, 50),
        'line_chars_p90': pct(chars, 90),
        'line_chars_max': max(chars),
        'line_bytes_max': max(len(x.encode('utf-8')) for x in lines),
        'line_utf16_max': max(len(x.encode('utf-16-le')) // 2 for x in lines),
        'non_ascii_byte_share': round(non_ascii_bytes / len(raw), 6) if raw else 0.0,
        'non_ascii_char_share': round(non_ascii_chars / len(text), 6) if text else 0.0,
        'cluster_max_cp': cluster_max,
        'ri_run_max_cp': ri,
        'paragraphs': len(paras),
        'paragraph_bytes_p50': pct(pbytes, 50),
        'paragraph_bytes_max': max(pbytes, default=None),
        'dominant_script': dominant(scripts),
        'scripts': dict(sorted(scripts.items())),
    }
    return row, paras


def runs(text, keep):
    """[(start, run)] of the maximal runs of code points of `text` for which `keep(cp)` holds; start in code points."""
    out, start = [], None
    for i, c in enumerate(text):
        if keep(ord(c)):
            if start is None:
                start = i
        elif start is not None:
            out.append((start, text[start:i]))
            start = None
    if start is not None:
        out.append((start, text[start:]))
    return out


WORD_RULES = {
    'Latin': 'the most frequent maximal run of letters (General_Category L) of four or more code points, compared '
             'exactly; its occurrences are those runs; on a tie, the word whose first occurrence comes first',
    'Han': 'the most frequent pair of consecutive code points of script Han, its occurrences found left to right '
           'without overlap within each maximal run of Han code points and counted the same way to pick it; on a '
           'tie, the pair whose first occurrence comes first',
}


def word(uni, text, script):
    """The many-cursors word of a document of dominant script `script` (the docstring's rule): {'text', 'rule',
    'code_points', 'count', 'occurrences'}, each occurrence the code point index of its start in `text`."""
    count, first, occ = Counter(), {}, {}
    if script == 'Latin':
        for start, run in runs(text, lambda cp: uni.gc(cp).startswith('L')):
            if len(run) >= 4:
                count[run] += 1
                first.setdefault(run, start)
                occ.setdefault(run, []).append(start)
    elif script == 'Han':
        for start, run in runs(text, lambda cp: uni.script(cp) == 'Han'):
            seen = set()
            for k in range(len(run) - 1):
                pair = run[k:k + 2]
                if pair in seen:
                    continue
                seen.add(pair)
                first.setdefault(pair, start + k)
                at = run.find(pair)
                while at >= 0:
                    count[pair] += 1
                    occ.setdefault(pair, []).append(start + at)
                    at = run.find(pair, at + 2)
    else:
        fail('no word rule for dominant script %s' % script)
    if not count:
        fail('no word in a document of dominant script %s' % script)
    w = min(count, key=lambda x: (-count[x], first[x]))
    return {'text': w, 'rule': WORD_RULES[script], 'code_points': len(w), 'count': count[w],
            'occurrences': sorted(occ[w])}


MEASURES = ('bytes', 'chars', 'utf16', 'lines', 'line_chars_p50', 'line_chars_p90', 'line_chars_max',
            'line_bytes_max', 'line_utf16_max', 'non_ascii_byte_share', 'non_ascii_char_share', 'cluster_max_cp',
            'ri_run_max_cp', 'paragraphs', 'paragraph_bytes_p50', 'paragraph_bytes_max')


def weighted(pairs):
    """[(value, weight)] sorted by value, and the total weight, of [(value, source)]: each source present weighs the
    same, its weight shared equally among its pairs. Integer weights, so that no rounding decides a rank."""
    counts = Counter(g for _, g in pairs)
    unit = functools.reduce(math.lcm, counts.values(), 1)
    return sorted((v, unit // counts[g]) for v, g in pairs), unit * len(counts)


def wpct(pairs, p):
    """The smallest value at or below which lies at least p% of the total weight."""
    if not pairs:
        return None
    vw, total = weighted(pairs)
    cum = 0
    for v, w in vw:
        cum += w
        if cum * 100 >= p * total:
            return v
    return vw[-1][0]


def wrank(pairs, x):
    """The share of the total weight at or below x, in percent (the weighted percentile x stands at)."""
    vw, total = weighted(pairs)
    return round(100 * sum(w for v, w in vw if v <= x) / total, 2)


def left_out(pairs, p, order):
    """The p-th weighted percentile with each source of `order` left out in turn: each value, the lowest and the
    highest, and the source left out for each (the first in `order` on a tie)."""
    each = {s: wpct([x for x in pairs if x[1] != s], p) for s in order}
    lo = min(order, key=lambda s: (each[s], order.index(s)))
    hi = min(order, key=lambda s: (-each[s], order.index(s)))
    return {'lowest': {'value': each[lo], 'source_left_out': lo},
            'highest': {'value': each[hi], 'source_left_out': hi},
            'each': each}


def summary(rows):
    """Each measure's weighted percentiles, maximum and count, and the first note in order that holds the maximum."""
    out = {}
    for m in MEASURES:
        pairs = [(r[m], r['source']) for r in rows if r[m] is not None]
        top = max((v for v, _ in pairs), default=None)
        at = next((r for r in rows if r[m] is not None and r[m] == top), None)
        out[m] = {**{'p%d' % p: wpct(pairs, p) for p in PERCENTILES}, 'max': top, 'n': len(pairs),
                  'max_at': {'source': at['source'], 'path': at['path']} if at else None}
    return out


def para_summary(pairs):
    return {**{'p%d' % p: wpct(pairs, p) for p in PERCENTILES}, 'max': max((v for v, _ in pairs), default=None),
            'n': len(pairs)}


def dominant(scripts):
    """The Script with the most code points of a Counter of scripts, Common, Inherited and Unknown left out."""
    best = [s for s, _ in sorted(scripts.items(), key=lambda kv: (-kv[1], kv[0]))
            if s not in ('Common', 'Inherited', 'Unknown')]
    return best[0] if best else None


def notices_name(src_id):
    with open(NOTICES, encoding='utf-8') as f:
        return ('https://github.com/' + src_id) in f.read()


# ---- output ------------------------------------------------------------------------------------------------------

def dump(obj):
    """JSON indented by 2, a list of integers on one line (a word's occurrences)."""
    s = json.dumps(obj, ensure_ascii=False, indent=2)
    return re.sub(r'\[\s*(-?\d+(?:,\s*-?\d+)*)\s*\]', lambda m: '[' + ', '.join(re.split(r',\s*', m.group(1))) + ']',
                  s) + '\n'


def dump_rows(head, rows):
    """distribution.json with one note per line, so that a change of one note is one line of a diff."""
    body = dump({**head, 'notes': '@ROWS@'})
    lines = ',\n'.join('    ' + json.dumps(r, ensure_ascii=False, separators=(', ', ': ')) for r in rows)
    return body.replace('"@ROWS@"', '[\n' + lines + '\n  ]')


def write(path, data):
    mode = 'wb' if isinstance(data, bytes) else 'w'
    with open(path, mode, **({} if mode == 'wb' else {'encoding': 'utf-8', 'newline': '\n'})) as f:
        f.write(data)


def main():
    if '--help' in sys.argv or '-h' in sys.argv:
        print(__doc__)
        return
    offline = '--offline' in sys.argv
    cfg = json.load(open(os.path.join(HERE, 'sources.json'), encoding='utf-8'))
    srcs = sorted(cfg['sources'], key=lambda s: s['id'].lower())
    if [s['id'] for s in srcs] != [s['id'] for s in cfg['sources']]:
        fail('sources.json: sources are not in the order of their id lowercased')
    uni = Unicode(fetch_ucd(cfg['unicode']['files'], offline))
    tested = uni.selftest(fetch_ucd(cfg['unicode']['files'], True)['GraphemeBreakTest.txt'])

    rows, texts, paras, src_info = [], [], [], []
    for src in srcs:
        d = fetch_source(src, offline)
        files = tree(d, src['commit'])
        lic = [oid for p, oid in files if p == src['license']['file']]
        if not lic:
            fail('%s: no license file %s at %s' % (src['id'], src['license']['file'], src['commit']))
        notes = sorted(((p, oid) for p, oid in files if is_note(src, p)), key=lambda x: x[0].encode('utf-8',
                                                                                                    'surrogateescape'))
        data = blobs(d, [lic[0]] + [oid for _, oid in notes])
        skipped, n = [], 0
        for path, oid in notes:
            raw = data[oid]
            try:
                row, ps = measure(uni, raw)
            except UnicodeDecodeError:
                skipped.append(path)
                continue
            rows.append({'source': src['id'], 'path': path, 'committable': src['license']['spdx'] in COMMITTABLE,
                         **row})
            texts.append(raw)
            paras.append(ps)
            n += 1
        src_info.append({'id': src['id'], 'commit': src['commit'], 'license': src['license']['spdx'],
                         'license_file': src['license']['file'],
                         'license_sha256': hashlib.sha256(data[lic[0]]).hexdigest(),
                         'notes': n, 'skipped_not_utf8': skipped})
        print('%-32s %5d notes %s' % (src['id'], n, ('(%d skipped)' % len(skipped)) if skipped else ''))

    order = [s['id'] for s in srcs if any(r['source'] == s['id'] for r in rows)]
    by_src = {}
    for i, r in enumerate(rows):
        by_src.setdefault(r['source'], []).append(i)
    note_bytes = [(r['bytes'], r['source']) for r in rows]
    block_bytes = [(len(p.encode('utf-8')), rows[i]['source']) for i, ps in enumerate(paras) for p in ps]
    scripts_all, scripts_src, dominant_all, dominant_src = Counter(), {}, Counter(), {}
    for r in rows:
        scripts_all.update(r['scripts'])
        scripts_src.setdefault(r['source'], Counter()).update(r['scripts'])
        dominant_all[r['dominant_script'] or '(none)'] += 1
        dominant_src.setdefault(r['source'], Counter())[r['dominant_script'] or '(none)'] += 1

    def ordered(c):
        return dict(sorted(c.items(), key=lambda kv: (-kv[1], kv[0])))

    # the weight of each dominant script, in sources' worth: a note weighs 1 / the notes of its source
    w_all, w_com = Counter(), Counter()
    for r in rows:
        w = Fraction(1, len(by_src[r['source']]))
        w_all[r['dominant_script'] or '(none)'] += w
        if r['committable']:
            w_com[r['dominant_script'] or '(none)'] += w
    picked = [s for s, _ in sorted(w_com.items(), key=lambda kv: (-kv[1], kv[0])) if s != '(none)'][:2]
    if len(picked) < 2:
        fail('fewer than two dominant scripts among the notes of committable sources')
    committable_sources = sum(1 for s in order if rows[by_src[s][0]]['committable'])

    def worth(c):
        return {s: round(float(w), 4) for s, w in sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))}

    def spread(pairs, p):
        lo = left_out(pairs, p, order)
        return {'lowest': lo['lowest'], 'highest': lo['highest'], 'each': lo['each']}

    overall = summary(rows)
    blocks_overall = para_summary(block_bytes)
    picked_pct = {
        'bytes_p50': {'value': overall['bytes']['p50'], 'one_source_left_out': spread(note_bytes, 50)},
        'bytes_p99': {'value': overall['bytes']['p99'], 'one_source_left_out': spread(note_bytes, 99)},
        'block_bytes_p50': {'value': blocks_overall['p50'], 'one_source_left_out': spread(block_bytes, 50)},
    }

    head = {
        'about': 'The measurement of the showcase corpus of notes, written by docs/showcase/corpus/measure.py from '
                 'docs/showcase/corpus/sources.json; its docstring defines every measure. Do not edit by hand.',
        'unicode': cfg['unicode']['version'],
        'graphemebreaktest_lines_passed': tested,
        'definitions': {
            'lines': 'line breaks + 1, breaks as /\\r\\n?|\\n/ (cm6 DefaultSplit, mirrors/cm6/state/src/change.ts:3)',
            'line_chars_*': 'a line\'s length in code points, its break excluded; _bytes in UTF-8 bytes, _utf16 in '
                            'UTF-16 code units',
            'cluster_max_cp': 'the code points of the note\'s longest UAX #29 extended grapheme cluster (Unicode '
                              '17.0.0)',
            'ri_run_max_cp': 'the note\'s longest run of regional indicators U+1F1E6..U+1F1FF, in code points',
            'non_ascii_*_share': 'bytes above 0x7F over bytes; code points above U+007F over code points',
            'paragraph_bytes_*': 'UTF-8 bytes of a paragraph, called a block on the page (measure.py\'s docstring: '
                                 'lines between blank lines, headings and code fences, so prose, a list, a table or '
                                 'a quote), lines joined by \\n',
            'weights': 'each source weighs the same, its weight shared equally among its notes (among its blocks for '
                       'paragraph_bytes; among its notes that hold a value for a measure some notes lack); overall '
                       'and paragraph_bytes.overall are weighted so; within one source every note weighs the same, '
                       'so by_source is unweighted (docs/decisions/method.md, "The showcase\'s documents: each '
                       'source weighs the same, and size and script vary apart")',
            'percentile': 'the smallest value at or below which lies at least p% of the total weight (the nearest '
                          'rank with weights; with equal weights, the value at rank ceil(p * n / 100) of n values '
                          'sorted ascending)',
            'dominant_script': 'the Script with most code points in the note (or block), Common, Inherited and '
                               'Unknown left out, ties by name; (none) when the text has no other',
            'dominant_script_weights': 'the summed weights of the notes each script dominates, in sources\' worth '
                                       '(each source weighs 1), over all notes and over the notes of committable '
                                       '(MIT or Apache-2.0) sources; picked: the two scripts with the most weight '
                                       'among committable notes, (none) excluded, ties by name',
            'one_source_left_out': 'the percentile computed again with each source left out in turn, the others '
                                   'still weighing the same: each value, and the lowest and the highest with the '
                                   'source left out for each (the first in sources order on a tie)',
            'stands_at_weighted_percentile_*': 'the share, in percent, of the total weight at or below the value',
        },
        'sources': src_info,
        'totals': {'sources': len(srcs), 'notes': len(rows), 'bytes': sum(r['bytes'] for r in rows),
                   'paragraphs': len(block_bytes)},
        'overall': overall,
        'by_source': {s: summary([rows[i] for i in ix]) for s, ix in by_src.items()},
        'paragraph_bytes': {
            'overall': blocks_overall,
            'by_source': {s: para_summary([(len(p.encode('utf-8')), s) for i in ix for p in paras[i]])
                          for s, ix in by_src.items()},
        },
        'scripts_code_points': {'overall': ordered(scripts_all),
                                'by_source': {s: ordered(c) for s, c in scripts_src.items()}},
        'notes_by_dominant_script': {'overall': ordered(dominant_all),
                                     'by_source': {s: ordered(c) for s, c in dominant_src.items()}},
        'dominant_script_weights': {'overall': worth(w_all), 'committable': worth(w_com),
                                    'committable_sources': committable_sources, 'picked': picked},
        'picked_percentiles': picked_pct,
    }

    # documents and blocks
    docs_dir = os.path.join(HERE, 'documents')
    os.makedirs(docs_dir, exist_ok=True)
    src_of = {s['id']: s for s in srcs}

    def origin(i, **extra):
        s = src_of[rows[i]['source']]
        return {'source': s['id'], 'path': rows[i]['path'], 'commit': s['commit'], 'license': s['license']['spdx'],
                **extra}

    def target_range(key):
        lo = picked_pct[key]['one_source_left_out']
        return {'lowest': lo['lowest'], 'highest': lo['highest']}

    documents, files, missing = [], {}, []
    for script in picked:
        for size, p in (('typical', 50), ('large', 99)):
            target = overall['bytes']['p%d' % p]
            cand = [(abs(r['bytes'] - target), i) for i, r in enumerate(rows)
                    if r['committable'] and r['dominant_script'] == script]
            if not cand:
                fail('no committable note of dominant script %s' % script)
            _, i = min(cand)
            did = '%s-%s' % (size, script.lower())
            files[did + '.txt'] = texts[i]
            documents.append({
                'id': did, 'file': 'docs/showcase/corpus/documents/%s.txt' % did,
                'kind': 'document', 'size': size, 'script': script,
                'headline': size == 'typical' and script == picked[0],
                'rule': 'the committable note (MIT or Apache-2.0 source) of dominant script %s whose bytes are '
                        'closest to the %dth weighted percentile of notes by bytes (each source weighing the same), '
                        'the first in measure.py\'s order on a tie' % (script, p),
                'percentile': p, 'target_bytes': target,
                'target_range_one_source_left_out': target_range('bytes_p%d' % p),
                'from': [origin(i)],
                'stands_at_weighted_percentile_of_bytes': wrank(note_bytes, rows[i]['bytes']),
                'measures': {k: rows[i][k] for k in MEASURES + ('dominant_script', 'scripts')},
                'word': word(uni, texts[i].decode('utf-8'), script),
            })
    btarget = blocks_overall['p50']
    bcand = sorted((abs(len(b.encode('utf-8')) - btarget), i, j)
                   for i, ps in enumerate(paras) if rows[i]['committable'] for j, b in enumerate(ps))
    for script in picked:
        for _, i, j in bcand:
            btext = paras[i][j].encode('utf-8')
            bm, _ = measure(uni, btext)
            if bm['dominant_script'] == script:
                break
        else:
            fail('no block of dominant script %s in a committable note' % script)
        did = 'block-%s' % script.lower()
        files[did + '.txt'] = btext
        documents.append({
            'id': did, 'file': 'docs/showcase/corpus/documents/%s.txt' % did,
            'kind': 'block', 'size': 'block', 'script': script, 'headline': False,
            'rule': 'the block of a committable note (MIT or Apache-2.0 source), of dominant script %s in its own '
                    'text, whose bytes are closest to the 50th weighted percentile of blocks by bytes (each source '
                    'weighing the same), the first in measure.py\'s order (note, then block) on a tie; its lines '
                    'joined by \\n; pasted into and typed into the documents of script %s' % (script, script),
            'percentile': 50, 'target_bytes': btarget,
            'target_range_one_source_left_out': target_range('block_bytes_p50'),
            'from': [origin(i, block_index=j)],
            'stands_at_weighted_percentile_of_block_bytes': wrank(block_bytes, len(btext)),
            'measures': {k: bm[k] for k in ('bytes', 'chars', 'utf16', 'lines', 'line_chars_max', 'line_bytes_max',
                                            'line_utf16_max', 'non_ascii_byte_share', 'non_ascii_char_share',
                                            'cluster_max_cp', 'dominant_script', 'scripts')},
        })
    for doc in documents:
        for f in doc['from']:
            if f['license'] not in COMMITTABLE:
                fail('%s: from a source licensed %s' % (doc['id'], f['license']))
            if not notices_name(f['source']):
                missing.append(f['source'])

    for name, data in files.items():
        write(os.path.join(docs_dir, name), data)
    for name in sorted(os.listdir(docs_dir)):
        if name not in files:
            os.remove(os.path.join(docs_dir, name))
    write(os.path.join(HERE, 'distribution.json'), dump_rows(head, rows))
    write(os.path.join(HERE, 'documents.json'), dump({
        'about': 'The scenario documents and blocks of the showcase, picked from the corpus by measure.py by the '
                 'rule each names (docs/showcase/plan.md, "Standing rules for every version", "The sizes people '
                 'edit"; docs/decisions/method.md, "The showcase\'s documents: each source weighs the same, and size '
                 'and script vary apart" and "The showcase\'s texts: a block of text, typed and pasted"). A document '
                 'is the source\'s bytes as its commit holds them; a block is its lines, as the note holds them, '
                 'joined by \\n. Files end in .txt so that the repository\'s Markdown checks do not read them as its '
                 'own documents. Do not edit by hand.',
        'scripts': picked,
        'documents': documents,
    }))
    print('notes %d, blocks %d, GraphemeBreakTest lines %d; scripts picked %s' % (len(rows), len(block_bytes),
                                                                                 tested, ', '.join(picked)))
    for k, v in picked_pct.items():
        lo = v['one_source_left_out']
        print('%-15s %7d  one source left out: %d (without %s) to %d (without %s)'
              % (k, v['value'], lo['lowest']['value'], lo['lowest']['source_left_out'], lo['highest']['value'],
                 lo['highest']['source_left_out']))
    for doc in documents:
        if 'word' in doc:
            print('%-14s word %r, %d code points, %d occurrences' % (doc['id'], doc['word']['text'],
                                                                     doc['word']['code_points'],
                                                                     doc['word']['count']))
    for doc in documents:
        f, m, r = doc['from'][0], doc['measures'], doc['target_range_one_source_left_out']
        at = doc.get('stands_at_weighted_percentile_of_bytes', doc.get('stands_at_weighted_percentile_of_block_bytes'))
        print('%-14s %7d bytes %5d lines  %-5s %-28s %-10s  target p%d %d, stands at %.2f, range %d (without %s) '
              'to %d (without %s)%s'
              % (doc['id'], m['bytes'], m['lines'], doc['script'], f['source'], f['license'], doc['percentile'],
                 doc['target_bytes'], at, r['lowest']['value'], r['lowest']['source_left_out'],
                 r['highest']['value'], r['highest']['source_left_out'], '  headline' if doc['headline'] else ''))
    if missing:
        fail('THIRD-PARTY-NOTICES.md has no notice naming https://github.com/%s' % ', '.join(sorted(set(missing))))

if __name__ == '__main__':
    main()
