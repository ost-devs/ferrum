#!/usr/bin/env python3
"""The five checks an S2 run of a chunk passes before it reports (docs/workflow/specification.md §5).
tools/spec_check.py runs them for each `--chunk` of a crate whose S1 wrote raw/functions.jsonl (all but the text
classes with `--no-run`); run alone:

  python3 tools/chunk_checks.py <crate> <chunk> [--scope] [--no-text] [--files <name>,...] [--functions <functions.jsonl>]

Reads from docs/parity/<crate>/: raw/functions.jsonl (the units and their branch skeleton, by tools/cm6/used_by.cjs
--functions; `--functions` names another file, as for a crate specified before that tool), raw/files.jsonl,
raw/inventory.jsonl, raw/units.jsonl (unit dispositions; may be absent), the chunk's behaviors (raw/<chunk>-behaviors
.jsonl; after tools/spec_join.py, the rows of raw/behaviors.jsonl whose own `chunk` is the chunk; for a crate whose
behaviors file was never joined, its rows whose item's `chunk` is the chunk). Every chunk file this text names is read
so: a chunk's contracts too come from the joined file's rows of that chunk once it is joined, raw/<chunk>-skeleton.jsonl (`file,
line, kind, note`: an entry that chooses no observable result of its own), the chunk's positions rows (raw/<chunk>-
positions.jsonl, else the rows of raw/positions.jsonl with that `chunk`) and fixtures/<chunk>.jsonl.

The scope. A unit is in the chunk's scope when its chunk is the chunk: its own `chunk` in raw/units.jsonl, else its
file's in raw/files.jsonl (a unit of editorview.ts: the `chunk` of the row whose declaration holds it, `held_by`;
with none, its file's), and a row not
disposed DROP reaches it or no row does, unless its line in raw/units.jsonl is disposed DROP. A unit disposed
DROP whose line carries `kept`, the line ranges whose decisions the core has all the same (["62-73"]), is in the scope
with the branch entries of those lines alone, for the join and the mutants and not for the contracts. A file any unit of
which carries a `disposition` in raw/units.jsonl is kept in part: every unit of it must carry a `disposition` and a
`reason` (every unit of it in raw/functions.jsonl, whether or not raw/units.jsonl has a line for it), and the
check of a chunk fails on each of its units that does not. `--scope` prints the units in scope by file, then those
no row of the chunk reaches (called from other chunks' items, or through a callback such as a widget's `toDOM`), and
stops: their behaviors are the chunk's to write too.

1. The skeleton join, over the chunk's own behaviors only, so that it gives the same result whichever chunks have run
   (Q31 of ferrum-view). Every branch entry (`branches` of a unit in scope) is named by a behavior whose `cm6` cites the
   entry's line or a range of at most 3 lines holding it, or by a line of raw/<chunk>-skeleton.jsonl at the entry's
   file and line; every unit in scope with no entry is cited by a behavior (a line or range inside the unit's lines)
   or by a skeleton line at its first line. Fails on each entry or unit that is not. Prints the counts, the entries
   named only through a wider range, and the behaviors that name no entry.
2. The text classes. A fixture is positional when its output holds a number that an op the positions rows mark with
   `where` "result" returned in its run, or that a function made by an op they mark with `where` "callback" handed to
   `Program.passed` (tools/cm6/program.ts) in its run (tools/cm6/replay.ts --ran with REPLAY_WATCH naming those ops
   gives, per fixture, those numbers, read through arrays and plain objects; M114). A number the output holds by
   coincidence (a count equal to a position) also makes it positional: the output's paths are not tied to the
   op's result fields. Every behavior with a
   positional fixture must have a fixture whose input holds an astral character (a code point above U+FFFF in any
   string), or an `astral_note` saying why no astral character can move its positions, accepted only where every
   number its positional fixtures return is 0 (a position no unit or text model moves: every position in an empty
   document, Q154 of ferrum-view) and printed for the specification's approval to read. Per such behavior it prints which of CRLF, lone CR, U+2028 and a cluster of several code points its
   fixtures' inputs hold (a cluster: a combining mark, ZWJ, a variation selector or emoji modifier after a character,
   two regional indicators, or a Hangul leading jamo followed by a vowel jamo). Fails on each behavior with none.

3. Behavior ids. Fails on an id held twice in the chunk's behaviors, on an id another chunk's raw/<c>-behaviors.jsonl
   also holds, and on a behavior whose item's inventory `chunk` is another chunk and whose id does not end in
   `.<chunk>.B<n>` (`view.WidgetType.estimatedHeight.decoration.B1`): ids are one space across the crate (the S3
   join, the replayer, tools/impl_check.py), and two runs of a batch cannot see each other's files (Q34 of ferrum-view).

4. Rows. Every row of raw/inventory.jsonl whose `chunk` is the chunk and whose disposition is not DROP is the
   `item_id` of at least one of the chunk's behaviors. Fails on each that is not: a row with no unit (a config field,
   an interface member) is reached by no skeleton entry, so check 1 cannot see it missing (`view.cm6.285`, a field of
   `MarkDecorationSpec`, was in neither file list of motion's two parts).

5. Contracts (Q37 of ferrum-view). The chunk's raw/<chunk>-contracts.jsonl rows are `item_id, units, question,
   logic, fake`: `item_id` an id of raw/inventory.jsonl or null (a question no single row owns), `units` the units at
   which the question reaches the platform, each written `<file>:<line> <symbol>` as raw/functions.jsonl gives them
   (`mirrors/cm6/view/src/dropcursor.ts:42 drawDropCursor.readPos`, the form tools/cm6/unit_facts.py prints). Fails on
   an `item_id` that is no inventory id, on a `units` entry that is in no chunk's scope (a unit of
   another chunk's scope is accepted: an item of this chunk may ask its question there, Q38), on a row of the chunk
   disposed CONTRACT that no row's `item_id` names, and on a unit of the scope that reaches the platform and that no
   row's `units` names. A unit reaches the platform when it reads it directly (`dom` in raw/functions.jsonl: the DOM,
   the browser, the clock) or calls a unit that is in no chunk's scope and reads it or reaches it (`dom`,
   `dom_reach`): the question is asked where the kept code meets the platform, and the units that only compute over
   the answer are check 1's.
   A row may carry `kept: false`: its units reach the platform only through code not ported, whose answer or effect
   no kept code reads (Q39). Such a row has no `item_id`. Fails on a `kept` other than false, and on `kept: false` with
   an `item_id`.
   A row may carry `via`, units in no chunk's scope that reach the platform and that a unit the row names calls: each
   such reach of a unit of the scope, a pair (unit, callee), is in the `via` of a row whose `units` names the unit, a
   kept row when kept code reads the callee's answer or effect (its `question` says what), a `kept: false` row when
   only code not ported does (tooltip-q10 of ferrum-view). Fails on a `via` entry that is no such callee of a unit its
   row names, and on a pair in no row's `via` (full list in
   .scratch/chunk-checks/<crate>-<chunk>-no-via.jsonl).

`--files` limits the scope to the units of those files (names under the package's src/): a run cut into parts (the plan's
"S2: the chunks") passes the join on its part's files; the last part runs without it. Exit status 1 when a check fails. The full lists are written to .scratch/chunk-checks/<crate>-<chunk>-*.jsonl.
"""
import argparse, collections, json, os, re, subprocess, sys, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOW = 40


def jsonl(path):
    if not os.path.exists(path):
        return []
    with open(path, encoding='utf-8') as f:
        return [json.loads(l) for l in f.read().split('\n') if l.strip()]


def ranges(cm6):
    """{file: [(a, b)]} from a behavior's `cm6` field: paths, `:a`, `:a-b` continuations of the last path."""
    out, cur = {}, None
    for m in re.finditer(r'((?:mirrors/)[\w@/.-]+\.(?:ts|js))?:(\d+)(?:-(\d+))?', cm6 or ''):
        if m.group(1):
            cur = m.group(1)
        if cur:
            a = int(m.group(2))
            out.setdefault(cur, []).append((a, int(m.group(3) or a)))
    return out


def dropped(d):
    return str(d or '').startswith('DROP')


def joined(raw, kind):
    """Whether raw/<kind>.jsonl holds rows joined from chunk files (each with its `chunk`), as tools/spec_join.py writes."""
    return any('chunk' in r for r in jsonl(os.path.join(raw, f'{kind}.jsonl')))


def chunk_rows(raw, chunk, kind):
    """A chunk's rows of one kind (behaviors, throws, contracts, tests): raw/<chunk>-<kind>.jsonl while the chunk files
    exist, else the rows of the joined raw/<kind>.jsonl whose `chunk` is the chunk, without that field, so that every
    check reads the same rows before and after tools/spec_join.py."""
    p = os.path.join(raw, f'{chunk}-{kind}.jsonl')
    joined = [{k: v for k, v in r.items() if k != 'chunk'} for r in jsonl(os.path.join(raw, f'{kind}.jsonl')) if r.get('chunk') == chunk]
    if os.path.exists(p):
        # a chunk file written after the join (a card that still names it) would replace the chunk's joined rows for
        # every check while every later reader reads the joined file: two sources, so fail rather than pick one
        if joined: sys.exit(f"{p}: the chunk's {kind} rows are also in raw/{kind}.jsonl (joined by tools/spec_join.py); "
                            f"write them there, and remove this file")
        return jsonl(p)
    return joined


def chunks_of(raw, kind):
    """The chunks that have rows of one kind, from their files or from the joined file, sorted."""
    own = {f[:-len(f'-{kind}.jsonl')] for f in os.listdir(raw) if f.endswith(f'-{kind}.jsonl')}
    return sorted(own | {r['chunk'] for r in jsonl(os.path.join(raw, f'{kind}.jsonl')) if r.get('chunk')})


def load(crate, chunk, functions):
    base = os.path.join(ROOT, 'docs', 'parity', crate)
    raw = os.path.join(base, 'raw')
    inv = jsonl(os.path.join(raw, 'inventory.jsonl'))
    chunk_of = {r['id']: r.get('chunk') for r in inv}
    beh = chunk_rows(raw, chunk, 'behaviors')
    if not beh and not joined(raw, 'behaviors'):
        beh = [b for b in jsonl(os.path.join(raw, 'behaviors.jsonl')) if chunk_of.get(b['item_id']) == chunk]
    pos = jsonl(os.path.join(raw, f'{chunk}-positions.jsonl')) or [p for p in jsonl(os.path.join(raw, 'positions.jsonl')) if p.get('chunk') == chunk]
    return {'base': base, 'inv': inv, 'chunk_of': chunk_of, 'beh': beh, 'pos': pos,
            'units': jsonl(functions or os.path.join(raw, 'functions.jsonl')),
            'files': {r['file']: r for r in jsonl(os.path.join(raw, 'files.jsonl'))},
            'udisp': {(u['file'], u['line'], u['symbol']): u for u in jsonl(os.path.join(raw, 'units.jsonl'))},
            'skel': jsonl(os.path.join(raw, f'{chunk}-skeleton.jsonl')),
            'fx': jsonl(os.path.join(base, 'fixtures', f'{chunk}.jsonl')),
            # every other chunk's behavior ids, for check 3 (S3 joins the chunk files into one id space)
            'others': collections.Counter(b['id'] for c in chunks_of(raw, 'behaviors') if c != chunk
                                          for b in chunk_rows(raw, c, 'behaviors'))}


def unit_chunk(d, u):
    """A unit's chunk: its own `chunk` in raw/units.jsonl, else (in editorview.ts) its holding row's, else its file's."""
    own = d['udisp'].get((u['file'], u['line'], u['symbol']), {}).get('chunk')
    if own:
        return own
    fc = d['files'].get(u['file'], {}).get('chunk')
    if u['file'].endswith('/editorview.ts') and u.get('held_by'):
        return d['chunk_of'].get(u['held_by'][0], fc)
    return fc


def scope(d, chunk):
    """The units in scope, and the chunk's units of files kept in part that carry no disposition or reason."""
    disp = {r['id']: r.get('disposition') for r in d['inv']}
    partial = {f for (f, _, _), u in d['udisp'].items() if u.get('disposition')}
    out, missing = [], []
    for u in d['units']:
        if unit_chunk(d, u) != chunk:
            continue
        ud = d['udisp'].get((u['file'], u['line'], u['symbol']), {})
        # every unit of a file kept in part, as raw/functions.jsonl lists them, with or without a line in raw/units.jsonl
        if u['file'] in partial and not (ud.get('disposition') and ud.get('reason')):
            missing.append(u)
        if u['reached_from'] and all(dropped(disp.get(r)) for r in u['reached_from']):
            continue
        if dropped(ud.get('disposition')):
            if ud.get('kept'):
                out.append(kept(u, ud['kept']))
            continue
        out.append(u)
    return out, missing


def kept(u, ranges):
    """A unit disposed DROP whose line in raw/units.jsonl has `kept`: the line ranges (["112-112", "123-133"]) whose
    decisions the core has. In scope with the branch entries of those lines alone, for the skeleton join and the mutants
    (tools/spec_mutants.py); not for the contracts, whose rows name whole units."""
    rs = [tuple(int(x) for x in r.split('-')) for r in ranges]
    inside = [b for b in u['branches'] if any(a <= b['line'] <= z for a, z in rs)]
    for a, z in rs:
        if not (u['line'] <= a <= z <= u['end'] and any(a <= b['line'] <= z for b in inside)):
            sys.exit(f"raw/units.jsonl, {unit_key(u)}: kept {a}-{z} holds no branch entry of the unit")
    return {**u, 'branches': inside, 'kept': [list(x) for x in rs]}


def join(units, behaviors, skel):
    entries = [{'file': u['file'], 'line': b['line'], 'unit': u['symbol'], 'kind': b['kind']} for u in units for b in u['branches']]
    cited = [(b['id'], ranges(b.get('cm6'))) for b in behaviors]
    noted = {(s['file'], s['line']) for s in skel}
    narrow = collections.defaultdict(set)  # entry index -> behaviors naming it within 3 lines
    wide = collections.defaultdict(set)
    for bid, rs in cited:
        for i, e in enumerate(entries):
            for a, z in rs.get(e['file'], ()):
                if a <= e['line'] <= z:
                    (narrow if z - a < 3 else wide)[i].add(bid)
    unnamed = [e for i, e in enumerate(entries) if not narrow[i] and (e['file'], e['line']) not in noted]
    only_wide = [e for i, e in enumerate(entries) if not narrow[i] and wide[i] and (e['file'], e['line']) not in noted]
    bare = [u for u in units if not u['branches']]
    uncited = [u for u in bare if (u['file'], u['line']) not in noted
               and not any(a <= u['end'] and u['line'] <= z for _, rs in cited for a, z in rs.get(u['file'], ()))]
    naming = {bid for s in narrow.values() for bid in s}
    unjoined = [b['id'] for b in behaviors if b['id'] not in naming]
    return entries, unnamed, only_wide, bare, uncited, unjoined


def strings(v):
    if isinstance(v, str):
        yield v
    elif isinstance(v, list):
        for x in v:
            yield from strings(x)
    elif isinstance(v, dict):
        for k, x in v.items():
            yield k
            yield from strings(x)


def numbers(v, into):
    if isinstance(v, bool):
        return into
    if isinstance(v, (int, float)):
        into.add(v)
    elif isinstance(v, list):
        for x in v:
            numbers(x, into)
    elif isinstance(v, dict):
        for x in v.values():
            numbers(x, into)
    return into


def cluster(s):
    for i, c in enumerate(s):
        o = ord(c)
        if i and (unicodedata.category(c).startswith('M') or o == 0x200D or 0xFE00 <= o <= 0xFE0F or 0x1F3FB <= o <= 0x1F3FF):
            return True
        if 0x1F1E6 <= o <= 0x1F1FF and i + 1 < len(s) and 0x1F1E6 <= ord(s[i + 1]) <= 0x1F1FF:
            return True
        if 0x1100 <= o <= 0x115F and i + 1 < len(s) and 0x1160 <= ord(s[i + 1]) <= 0x11A7:
            return True
    return False


def classes(inp):
    ss = list(strings(inp))
    return {'astral': any(ord(c) > 0xFFFF for s in ss for c in s),
            'CRLF': any('\r\n' in s for s in ss),
            'lone CR': any(re.search(r'\r(?!\n)', s) for s in ss),
            'U+2028': any(' ' in s for s in ss),
            'cluster': any(cluster(s) for s in ss)}


def returned(crate, chunk, base, ops):
    """{fixture id: [numbers the ops returned]}, from tools/cm6/replay.ts --ran."""
    pkg = json.load(open(os.path.join(base, 'oracle', 'cm6', 'order.json'), encoding='utf-8'))['package']
    p = subprocess.run(['npx', 'tsx', '--tsconfig', f'.harness/{pkg}/tsconfig.json', 'tools/cm6/replay.ts', crate, '--ran', chunk],
                       cwd=ROOT, capture_output=True, text=True, env={**os.environ, 'REPLAY_WATCH': ','.join(sorted(ops))})
    for l in p.stdout.split('\n'):
        if l.startswith('{'):
            r = json.loads(l)
            if 'error' in r:
                sys.exit(f'replay --ran {chunk}: {r["error"]}')
            return r['numbers']
    sys.exit(f'replay --ran {chunk} printed nothing: {p.stderr[-600:]}')


def text_classes(d, crate, chunk, got=None):
    result_ops = {p['op'] for p in d['pos'] if p.get('where') in ('result', 'callback')}  # callback: Program.passed (M114)
    got = got if got is not None else (returned(crate, chunk, d['base'], result_ops) if result_ops and d['fx'] else {})
    fx = {f['id']: f for f in d['fx']}
    held = {f['id']: numbers(f.get('output'), set()) & set(got.get(f['id'], ())) for f in d['fx']}
    positional = {i for i, n in held.items() if n}
    rows = []
    for b in d['beh']:
        ids = [x.split(':')[-1] for x in b.get('fixtures') or [] if ':' not in x or x.split(':')[0] == chunk]
        if not any(i in positional for i in ids):
            continue
        cls = collections.Counter()
        for i in ids:
            if i in fx:
                cls.update(k for k, v in classes(fx[i]['input']).items() if v)
        rows.append({'behavior': b['id'], 'fixtures': len(ids), **{k: cls[k] for k in ('astral', 'CRLF', 'lone CR', 'U+2028', 'cluster')},
                     'note': b.get('astral_note'), 'nonzero': sorted({x for i in ids for x in held.get(i, ())} - {0})[:3]})
    return result_ops, positional, rows


def write(crate, chunk, name, items):
    d = os.path.join(ROOT, '.scratch', 'chunk-checks')
    os.makedirs(d, exist_ok=True)
    p = os.path.join(d, f'{crate}-{chunk}-{name}.jsonl')
    with open(p, 'w', encoding='utf-8') as f:
        f.writelines(json.dumps(x, ensure_ascii=False) + '\n' for x in items)
    return os.path.relpath(p, ROOT)


def ids_check(d, chunk):
    """Check 3: (duplicated within the chunk, also in another chunk's behaviors file, of an item of another chunk whose
    id lacks the chunk). A behavior id is one in the crate; the runs of a batch cannot see each other's files, so a
    behavior a chunk writes for an item whose inventory `chunk` is another names its own chunk before `B<n>` (Q34)."""
    mine = collections.Counter(b['id'] for b in d['beh'])
    dup = sorted(i for i, n in mine.items() if n > 1)
    held = sorted(i for i in mine if d['others'].get(i))
    alien = sorted(b['id'] for b in d['beh'] if d['chunk_of'].get(b['item_id']) not in (chunk, None)
                   and not re.search(rf'\.{re.escape(chunk)}\.B\d+$', b['id']))
    return dup, held, alien




def unit_key(u):
    return f"{u['file']}:{u['line']} {u['symbol']}"


def contracts_check(d, crate, chunk, units, files):
    """Check 5: the failures. The rows of raw/<chunk>-contracts.jsonl against the units of the scope that reach
    the platform and the chunk's rows disposed CONTRACT."""
    rows = chunk_rows(os.path.join(d['base'], 'raw'), chunk, 'contracts')
    units = [u for u in units if 'kept' not in u]
    ids = {r['id'] for r in d['inv']}
    mine = {unit_key(u) for u in units}
    every = set()  # units in some chunk's scope
    for c in {r.get('chunk') for r in d['inv']} | {f.get('chunk') for f in d['files'].values()} | {u.get('chunk') for u in d['udisp'].values()}:
        if c:
            every |= {unit_key(u) for u in scope(d, c)[0] if 'kept' not in u}
    by = {unit_key(u): u for u in d['units']}
    reach = []
    for u in units:
        via = [c for c in u.get('calls', ()) if c in by and c not in every and (by[c]['dom'] or by[c]['dom_reach'])]
        if u['dom'] or via:
            reach.append((u, via))
    named = {k for r in rows for k in r.get('units') or ()}
    # Q39: a row with kept false names units whose every reach of the platform is through code not ported and whose
    # answer or effect no kept code reads; it asks nothing, so it belongs to no item and S5 reads it apart.
    bad_kept = [r.get('units') for r in rows if 'kept' in r and r['kept'] is not False]
    kept_item = [r.get('item_id') for r in rows if r.get('kept') is False and r.get('item_id') is not None]
    none_kept = named - {k for r in rows if r.get('kept') is not False for k in r.get('units') or ()}
    bad_id = [r.get('item_id') for r in rows if r.get('item_id') is not None and r.get('item_id') not in ids]
    # Q38: a row of this chunk's item may name the unit of another chunk's scope where its question reaches the
    # platform (input's `domEventHandlers` rows and gutter's `SingleGutterView.constructor`); outside every scope fails.
    bad_unit = sorted(k for k in named if k not in every and (not files or k.split(':')[0].split('/')[-1] in files))
    items = {r.get('item_id') for r in rows}
    rowless = [r['id'] for r in d['inv'] if r.get('chunk') == chunk and r.get('disposition') == 'CONTRACT'
               and (not files or r.get('file', '').split('/')[-1] in files) and r['id'] not in items]
    unasked = [{'unit': unit_key(u), 'dom': sorted({x['name'] for x in u['dom']}), 'via': via}
               for u, via in reach if unit_key(u) not in named]
    # tooltip-q10: a reach through a unit of no chunk's scope is given pair by pair, (unit, callee), in the `via` of a
    # row whose `units` names the unit: on a kept row the question asks through it (kept code reads its answer or
    # effect, and the question says what); on a kept false row only code not ported reads it. The callee has no
    # behaviors anywhere, so the row is the one place its answer is joined to the kept code that reads it.
    def via_of(k):
        return {c for c in by[k].get('calls', ()) if c in by and c not in every
                and (by[c]['dom'] or by[c]['dom_reach'])} if k in by else set()
    pairs = {(unit_key(u), c) for u, via in reach for c in via}
    given = {(k, c) for r in rows for k in r.get('units') or () for c in r.get('via') or ()}
    no_via = sorted(pairs - given)
    bad_via = sorted({c for r in rows for c in r.get('via') or ()
                      if not any(c in via_of(k) for k in r.get('units') or ())})
    print(f"{chunk} contracts: rows {len(rows)}, units of the scope that reach the platform {len(reach)} "
          f"({sum(1 for u, _ in reach if u['dom'])} directly), not named by a row {len(unasked)}; rows disposed CONTRACT "
          f"with no row {len(rowless)}; item ids not in the inventory {len(bad_id)}; unit keys in no chunk's scope {len(bad_unit)}; "
          f"units named only by rows with kept false {len(none_kept)}")
    print(f"{chunk} contracts via: reaches through code in no chunk's scope {len(pairs)}, in no row's via {len(no_via)}; "
          f"via entries that are no such reach of a unit their row names {len(bad_via)}")
    bad = []
    if no_via:
        p = write(crate, chunk, 'no-via', [{'unit': k, 'via': c} for k, c in no_via])
        bad.append(f"{len(no_via)} reaches through code in no chunk's scope in no row's via (all in {p}): "
                   + ', '.join(f"{k.split('/')[-1]} -> {c.split('/')[-1]}" for k, c in no_via[:SHOW]))
    if bad_via:
        bad.append(f"{len(bad_via)} via entries that are no call of a unit their row names to code in no chunk's "
                   "scope that reaches the platform: " + ', '.join(bad_via[:SHOW]))
    if unasked:
        p = write(crate, chunk, 'unasked', unasked)
        bad.append(f"{len(unasked)} units that reach the platform named by no contracts row (all in {p}): "
                   + ', '.join(x['unit'].split('/')[-1] for x in unasked[:SHOW]))
    if rowless:
        bad.append(f"{len(rowless)} rows disposed CONTRACT with no contracts row: " + ', '.join(rowless[:SHOW]))
    if bad_id:
        bad.append(f"{len(bad_id)} contracts item ids not in raw/inventory.jsonl: " + ', '.join(map(str, bad_id[:SHOW])))
    if bad_unit:
        bad.append(f"{len(bad_unit)} contracts units in no chunk's scope: " + ', '.join(bad_unit[:SHOW]))
    if bad_kept:
        bad.append(f"{len(bad_kept)} contracts rows whose kept is not false (write it only as false, Q39)")
    if kept_item:
        bad.append(f"{len(kept_item)} contracts rows with kept false and an item id (an item's row asks, Q39): "
                   + ', '.join(map(str, kept_item[:SHOW])))
    return bad


def check(crate, chunk, functions=None, text=True, got=None, data=None, files=None):
    """Prints the five checks for one chunk; returns the list of failures (empty when it passes)."""
    d = data or load(crate, chunk, functions)
    if not d['units']:
        sys.exit(f'{crate}: no units (raw/functions.jsonl, or --functions)')
    units, missing = scope(d, chunk)
    if files:
        units = [u for u in units if u['file'].split('/')[-1] in files]
        missing = [u for u in missing if u['file'].split('/')[-1] in files]
    bad = []
    if missing:
        bad.append(f'{len(missing)} units of files kept in part without a disposition and a reason: '
                   + ', '.join(f"{u['file'].split('/')[-1]}:{u['line']} {u['symbol']}" for u in missing[:SHOW]))
    entries, unnamed, only_wide, bare, uncited, unjoined = join(units, d['beh'], d['skel'])
    print(f"{chunk} skeleton join: units in scope {len(units)} ({len(bare)} with no branch), entries {len(entries)}, "
          f"skeleton notes {len(d['skel'])}, behaviors {len(d['beh'])}; entries not named {len(unnamed)} "
          f"(named only by a range of more than 3 lines {len(only_wide)}), units with no branch not cited {len(uncited)}, "
          f"behaviors naming no entry {len(unjoined)}")
    if unnamed or uncited:
        p = write(crate, chunk, 'unnamed', unnamed + [{'file': u['file'], 'line': u['line'], 'unit': u['symbol'], 'kind': 'unit'} for u in uncited])
        bad.append(f"{len(unnamed)} skeleton entries and {len(uncited)} units not named (all in {p}): "
                   + ', '.join(f"{e['file'].split('/')[-1]}:{e['line']} {e['kind']}" for e in unnamed[:SHOW]))
    ids = ids_check(d, chunk)
    print(f"{chunk} behavior ids: {len(d['beh'])}, duplicated {len(ids[0])}, held by another chunk's file {len(ids[1])}, "
          f"of another chunk's item without .{chunk}.B<n> {len(ids[2])}")
    for name, l in zip(('duplicated in this chunk', "held by another chunk's file too", f"of another chunk's item, not named <...>.{chunk}.B<n>"), ids):
        if l: bad.append(f'{len(l)} behavior ids {name}: ' + ', '.join(l[:SHOW]))
    rows_in = [r for r in d['inv'] if r.get('chunk') == chunk and not dropped(r.get('disposition'))
               and (not files or r.get('file', '').split('/')[-1] in files)]
    cited = {b['item_id'] for b in d['beh']}
    rowless = [r['id'] for r in rows_in if r['id'] not in cited]
    print(f"{chunk} rows: {len(rows_in)} not disposed DROP, with no behavior {len(rowless)}")
    if rowless:
        bad.append(f"{len(rowless)} rows of the chunk with no behavior: " + ', '.join(rowless[:SHOW]))
    bad += contracts_check(d, crate, chunk, units, files)
    if text:
        result_ops, positional, rows = text_classes(d, crate, chunk, got)
        noted = [r for r in rows if not r['astral'] and r['note'] and not r['nonzero']]
        none = [r for r in rows if not r['astral'] and r not in noted]
        print(f"{chunk} text classes: ops with a result position {len(result_ops)}, positional fixtures {len(positional)}, "
              f"behaviors with one {len(rows)}, without an astral input {len(none) + len(noted)}, of them with an "
              f"astral_note and every returned position 0 {len(noted)}")
        for r in rows:
            print('  ' + r['behavior'] + ': ' + ', '.join(f"{k} {r[k]}" for k in ('astral', 'CRLF', 'lone CR', 'U+2028', 'cluster')) + f" of {r['fixtures']}")
        for r in noted:
            print(f"  astral_note {r['behavior']}: {r['note']}")
        if none:
            bad.append(f"{len(none)} behaviors with a positional fixture and none with an astral input: " + ', '.join(
                r['behavior'] + (f" (its astral_note stands only where every returned position is 0; returned {r['nonzero']})" if r['note'] else '')
                for r in none[:SHOW]))
    return bad


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('crate')
    ap.add_argument('chunk')
    ap.add_argument('--scope', action='store_true', help='print the units in scope by file and stop')
    ap.add_argument('--no-text', action='store_true', help='skip the text classes (no replay)')
    ap.add_argument('--functions', help='the units file, when the crate has no raw/functions.jsonl')
    ap.add_argument('--files', help='limit the scope to these files (names under src/, comma-separated)')
    a = ap.parse_args()
    if a.scope:
        d = load(a.crate, a.chunk, a.functions)
        units, missing = scope(d, a.chunk)
        by = collections.defaultdict(list)
        for u in units:
            by[u['file']].append(f"{u['line']} {u['symbol']}")
        for f, us in sorted(by.items()):
            print(f'{f}: {len(us)}: ' + ', '.join(us))
        disp = {r['id']: r.get('disposition') for r in d['inv']}
        other = [u for u in units if u['reached_from']
                 and not any(d['chunk_of'].get(r) == a.chunk and not dropped(disp.get(r)) for r in u['reached_from'])]
        if other:
            # its behaviors are this chunk's to write: the join counts the chunk's own behaviors only (Q31)
            print(f'reached from no row of {a.chunk}, called from other chunks or through a callback: {len(other)}: '
                  + ', '.join(f"{u['file'].split('/')[-1]}:{u['line']} {u['symbol']}" for u in other))
        for u in missing:
            print(f"no disposition or reason: {u['file']}:{u['line']} {u['symbol']}")
        sys.exit(1 if missing else 0)
    bad = check(a.crate, a.chunk, a.functions, not a.no_text, files=set(a.files.split(',')) if a.files else None)
    for b in bad:
        print('FAIL ' + b)
    print('chunk checks ' + ('failed' if bad else 'passed'))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
