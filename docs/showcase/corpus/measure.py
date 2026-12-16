#!/usr/bin/env python3
"""Measure the showcase's corpus of notes and pick the scenario documents from it.

    python3 docs/showcase/corpus/measure.py [--offline]

Reads docs/showcase/corpus/sources.json; fetches each source at its pinned commit, and the pinned Unicode data, into
.scratch/showcase/corpus/ (git, partial and sparse: only the '*.md' blobs and the license file); measures every note
in a fixed order (sources by id lowercased, notes by path as UTF-8 bytes) and writes, in docs/showcase/corpus/:
  distribution.json  one row per note, and the percentiles 10, 50, 90, 99 and the maximum of each measure, overall
                     and per source; paragraph lengths over all paragraphs; code points by Unicode script
  documents.json     the scenario documents and texts, the rule that picked each, its source and its measures
  documents/         the picked texts, byte for byte as the source's commit holds them (from MIT or Apache-2.0
                     sources only)
The output depends only on sources.json and the pinned bytes: a second run writes the same files. --offline uses
what .scratch/ already holds and fails if something is missing. Exit 1 when a pinned file's hash differs, when the
grapheme segmentation fails a line of GraphemeBreakTest.txt, or when a committed document's source has no notice
in THIRD-PARTY-NOTICES.md.

Definitions (also written into distribution.json):
- Lines: the text split as cm6 splits a document by default, on /\\r\\n?|\\n/ (mirrors/cm6/state/src/change.ts:3,
  `DefaultSplit`); a note of k line breaks has k + 1 lines.
- Line length: in code points ('chars'), in UTF-8 bytes and in UTF-16 code units, one line without its break.
- Grapheme clusters: UAX #29 extended grapheme clusters at Unicode 17.0.0 (the rules GB3 to GB999), the
  segmentation ferrum-state's find_cluster_break keeps through unicode-segmentation 1.13.3; checked on every run
  against GraphemeBreakTest.txt. A cluster's size is its code points.
- Regional-indicator run: the longest run of consecutive code points U+1F1E6..U+1F1FF.
- Scripts: the Unicode Script property of each code point (Scripts.txt; unlisted code points are Unknown).
- Paragraph: a maximal run of non-blank lines, outside a leading YAML front matter block ('---' to '---' or '...')
  and outside fenced code blocks (``` or ~~~, fence lines included), not containing an ATX heading line (one to six
  '#' after at most three spaces, then a space or the line's end: a heading ends a paragraph and belongs to none).
  Its text is its lines joined by '\\n'; its length is that text's UTF-8 bytes (and code points).
- Percentile p of n values: the nearest rank, the value at rank ceil(p * n / 100) of the values sorted ascending.
"""
import bisect
import hashlib
import json
import math
import os
import re
import subprocess
import sys
import urllib.request
from collections import Counter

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
    dominant = [s for s, _ in sorted(scripts.items(), key=lambda kv: (-kv[1], kv[0]))
                if s not in ('Common', 'Inherited', 'Unknown')]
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
        'dominant_script': dominant[0] if dominant else None,
        'scripts': dict(sorted(scripts.items())),
    }
    return row, paras


MEASURES = ('bytes', 'chars', 'utf16', 'lines', 'line_chars_p50', 'line_chars_p90', 'line_chars_max',
            'line_bytes_max', 'line_utf16_max', 'non_ascii_byte_share', 'non_ascii_char_share', 'cluster_max_cp',
            'ri_run_max_cp', 'paragraphs', 'paragraph_bytes_p50', 'paragraph_bytes_max')


def summary(rows):
    """Each measure's percentiles, maximum and count, and the first note in order that holds the maximum."""
    out = {}
    for m in MEASURES:
        vals = [r[m] for r in rows if r[m] is not None]
        top = max(vals, default=None)
        at = next((r for r in rows if r[m] is not None and r[m] == top), None)
        out[m] = {**{'p%d' % p: pct(vals, p) for p in PERCENTILES}, 'max': top, 'n': len(vals),
                  'max_at': {'source': at['source'], 'path': at['path']} if at else None}
    return out


def para_summary(lengths):
    return {**{'p%d' % p: pct(lengths, p) for p in PERCENTILES}, 'max': max(lengths, default=None),
            'n': len(lengths)}


def rank_of(values, x):
    """The share of values at or below x, in percent (the percentile x stands at)."""
    return round(100 * sum(1 for v in values if v <= x) / len(values), 2)


# ---- picking the documents ---------------------------------------------------------------------------------------

def pick_note(rows, texts, target):
    """The committable note closest to `target` bytes (the first in order on a tie), or, when none lies within 10%,
    committable notes joined in order: a note is added unless it would carry the total above 110% of the target,
    until the total reaches 90% of it."""
    cand = [(abs(r['bytes'] - target), i) for i, r in enumerate(rows) if r['committable']]
    d, i = min(cand)
    if d <= 0.10 * target:
        return [i], texts[i]
    parts, total = [], 0
    for i in sorted(i for _, i in cand):
        n = len(texts[i]) + (1 if parts else 0)
        if total + n > 1.10 * target:
            continue
        parts.append(i)
        total += n
        if total >= 0.90 * target:
            break
    return parts, b'\n'.join(texts[i] for i in parts)


def notices_name(src_id):
    with open(NOTICES, encoding='utf-8') as f:
        return ('https://github.com/' + src_id) in f.read()


# ---- output ------------------------------------------------------------------------------------------------------

def dump(obj):
    return json.dumps(obj, ensure_ascii=False, indent=2) + '\n'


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

    by_src = {}
    for i, r in enumerate(rows):
        by_src.setdefault(r['source'], []).append(i)
    plen = [len(p.encode('utf-8')) for ps in paras for p in ps]
    scripts_all, scripts_src, dominant_all, dominant_src = Counter(), {}, Counter(), {}
    for r in rows:
        scripts_all.update(r['scripts'])
        scripts_src.setdefault(r['source'], Counter()).update(r['scripts'])
        dominant_all[r['dominant_script'] or '(none)'] += 1
        dominant_src.setdefault(r['source'], Counter())[r['dominant_script'] or '(none)'] += 1

    def ordered(c):
        return dict(sorted(c.items(), key=lambda kv: (-kv[1], kv[0])))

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
            'paragraph_bytes_*': 'UTF-8 bytes of a paragraph (measure.py\'s docstring), lines joined by \\n',
            'percentile': 'nearest rank: the value at rank ceil(p * n / 100) of n values sorted ascending',
            'dominant_script': 'the Script with most code points in the note, Common, Inherited and Unknown left out',
        },
        'sources': src_info,
        'totals': {'sources': len(srcs), 'notes': len(rows), 'bytes': sum(r['bytes'] for r in rows),
                   'paragraphs': len(plen)},
        'overall': summary(rows),
        'by_source': {s: summary([rows[i] for i in ix]) for s, ix in by_src.items()},
        'paragraph_bytes': {
            'overall': para_summary(plen),
            'by_source': {s: para_summary([len(p.encode('utf-8')) for i in ix for p in paras[i]])
                          for s, ix in by_src.items()},
        },
        'scripts_code_points': {'overall': ordered(scripts_all),
                                'by_source': {s: ordered(c) for s, c in scripts_src.items()}},
        'notes_by_dominant_script': {'overall': ordered(dominant_all),
                                     'by_source': {s: ordered(c) for s, c in dominant_src.items()}},
    }

    # documents
    docs_dir = os.path.join(HERE, 'documents')
    os.makedirs(docs_dir, exist_ok=True)
    allbytes = [r['bytes'] for r in rows]
    documents, missing = [], []
    for name, p in (('typical', 50), ('large', 99)):
        target = head['overall']['bytes']['p%d' % p]
        parts, text = pick_note(rows, texts, target)
        fname = name + '.txt'
        write(os.path.join(docs_dir, fname), text)
        m, _ = measure(uni, text)
        documents.append({
            'id': name, 'file': 'docs/showcase/corpus/documents/' + fname,
            'rule': 'the committable note (MIT or Apache-2.0 source) whose bytes are closest to the %dth percentile '
                    'of notes by bytes, the first in measure.py\'s order on a tie; joined notes when none lies '
                    'within 10%%' % p,
            'percentile': p, 'target_bytes': target, 'joined': len(parts) > 1,
            'from': [{'source': rows[i]['source'], 'path': rows[i]['path'],
                      'commit': next(s['commit'] for s in srcs if s['id'] == rows[i]['source']),
                      'license': next(s['license']['spdx'] for s in srcs if s['id'] == rows[i]['source'])}
                     for i in parts],
            'stands_at_percentile_of_bytes': rank_of(allbytes, m['bytes']),
            'measures': {k: m[k] for k in MEASURES + ('dominant_script', 'scripts')},
        })
    ptarget = head['paragraph_bytes']['overall']['p50']
    best = min((abs(len(p.encode('utf-8')) - ptarget), i, j)
               for i, ps in enumerate(paras) if rows[i]['committable'] for j, p in enumerate(ps))
    _, i, j = best
    ptext = paras[i][j].encode('utf-8')
    write(os.path.join(docs_dir, 'paragraph.txt'), ptext)
    pm, _ = measure(uni, ptext)
    src = next(s for s in srcs if s['id'] == rows[i]['source'])
    para_from = [{'source': src['id'], 'path': rows[i]['path'], 'commit': src['commit'],
                  'license': src['license']['spdx'], 'paragraph_index': j}]
    para_measures = {k: pm[k] for k in ('bytes', 'chars', 'utf16', 'lines', 'non_ascii_byte_share',
                                        'non_ascii_char_share', 'cluster_max_cp', 'dominant_script', 'scripts')}
    documents.append({
        'id': 'paragraph', 'file': 'docs/showcase/corpus/documents/paragraph.txt',
        'rule': 'the paragraph of a committable note whose bytes are closest to the 50th percentile of paragraph '
                'length over all paragraphs of the corpus, the first in measure.py\'s order (note, then paragraph) '
                'on a tie; its lines joined by \\n',
        'percentile': 50, 'target_bytes': ptarget, 'joined': False, 'from': para_from,
        'stands_at_percentile_of_paragraph_bytes': rank_of(plen, len(ptext)),
        'measures': para_measures,
    })
    documents.append({
        'id': 'typed', 'file': 'docs/showcase/corpus/documents/paragraph.txt',
        'rule': 'the text of the document "paragraph": docs/showcase/plan.md step 2 names the typed text without a '
                'rule of its own; open as Q2 of docs/showcase/questions.md',
        'percentile': 50, 'target_bytes': ptarget, 'joined': False, 'from': para_from,
        'stands_at_percentile_of_paragraph_bytes': rank_of(plen, len(ptext)),
        'measures': para_measures,
    })
    for doc in documents:
        for f in doc['from']:
            if f['license'] not in COMMITTABLE:
                fail('%s: from a source licensed %s' % (doc['id'], f['license']))
            if not notices_name(f['source']):
                missing.append(f['source'])

    write(os.path.join(HERE, 'distribution.json'), dump_rows(head, rows))
    write(os.path.join(HERE, 'documents.json'), dump({
        'about': 'The scenario documents and texts of the showcase, picked from the corpus by measure.py by the rule '
                 'each names (docs/showcase/plan.md, "Standing rules for every version", "The sizes people edit"). '
                 'A document is the source\'s bytes as its commit holds them; a paragraph is its lines, as the note '
                 'holds them, joined by \\n. Files end in .txt so that the '
                 'repository\'s Markdown checks do not read them as its own documents. Do not edit by hand.',
        'documents': documents,
    }))
    print('notes %d, paragraphs %d, GraphemeBreakTest lines %d' % (len(rows), len(plen), tested))
    for doc in documents:
        print('%-9s %7d bytes  target %7d (p%d)  from %s' % (doc['id'], doc['measures']['bytes'],
                                                              doc['target_bytes'], doc['percentile'],
                                                              ', '.join(f['source'] for f in doc['from'])))
    if missing:
        fail('THIRD-PARTY-NOTICES.md has no notice naming https://github.com/%s' % ', '.join(sorted(set(missing))))


if __name__ == '__main__':
    main()
