#!/usr/bin/env python3
"""Print, for the files an S1 or S2 run covers, what tools/cm6/used_by.cjs wrote about them (docs/parity/ferrum-view/
plan.md, step T1b): the run reads its part of the outputs here instead of the whole files.

  python3 tools/cm6/unit_facts.py <crate> --files <file,...>

<file> is a path under the package's src/ (`docview.ts`) or the full mirror path. Reads docs/parity/<crate>/raw/
inventory.jsonl, functions.jsonl, used_by.jsonl and untyped.jsonl. Prints:
- for each inventory row of those files: its own units (`held_by`) with their DOM reads by name and line; the units
  with a direct DOM read that it reaches through `calls` and `values` (or the earlier row whose set is the same),
  with the first unit on the way from its
  own units, grouped by that unit, six names each (`dom_reach` overreaches through hub units such as `logException` and `browser.ts`'s flags: a judgment,
  not a fact); the count of its used_by entries per package; each place in any package where its member name is read
  through a receiver typed any;
- for each unit of those files: its lines, DOM reads, `untyped`, branches by kind and line, and the count of rows that
  reach it, or `none`.
"""
import argparse, collections, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def jsonl(path):
    with open(path, encoding='utf-8') as f:
        return [json.loads(l) for l in f.read().split('\n') if l.strip()]


def uid(u):
    return f"{u['file']}:{u['line']} {u['symbol']}"


def member(item):
    m = re.search(r'\[[^\]]+\]$', item)
    if m:
        return m.group(0)
    m = re.match(r'.* config \S+\.(\w+)$', item)
    return m.group(1) if m else re.split(r'[.^]', item)[-1]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('crate')
    ap.add_argument('--files', required=True)
    a = ap.parse_args()
    raw = os.path.join(ROOT, 'docs/parity', a.crate, 'raw')
    inv, units = jsonl(os.path.join(raw, 'inventory.jsonl')), jsonl(os.path.join(raw, 'functions.jsonl'))
    used = {r['id']: r for r in jsonl(os.path.join(raw, 'used_by.jsonl'))}
    untyped = collections.defaultdict(list)
    for r in jsonl(os.path.join(raw, 'untyped.jsonl')):
        untyped[r['name']].append(r)
    pkg_src = os.path.dirname(units[0]['file'])
    want = set()
    for f in a.files.split(','):
        f = f.strip()
        full = f if f.startswith('mirrors/') else f'{pkg_src}/{f}'
        if not os.path.exists(os.path.join(ROOT, full)):
            sys.exit(f'{f}: no file {full}')
        want.add(full)
    by_id = {uid(u): u for u in units}
    shown = {}
    out = []
    for r in inv:
        if r['file'] not in want:
            continue
        own = [u for u in units if r['id'] in u['held_by']]
        out.append(f"## {r['id']} {r['item']} ({r['kind']}, {r['file']}:{r['line']})")
        for u in own:
            dom = ', '.join(f"{d['name']}:{d['line']}" for d in u['dom'])
            out.append(f"  own {uid(u)}" + (f" dom {dom}" if dom else ''))
        # breadth-first from the own units, keeping the first unit on the way
        first, todo = {uid(u): None for u in own}, [uid(u) for u in own]
        while todo:
            k = todo.pop(0)
            for t in by_id[k]['calls'] + by_id[k]['values']:
                if t not in first and t in by_id:
                    first[t] = first[k] or t
                    todo.append(t)
        reached = [(t, v) for t, v in first.items() if v and by_id[t]['dom']]
        key = tuple(sorted(reached))
        if reached and key in shown:
            out.append(f"  reaches the same {len(reached)} unit(s) with a direct DOM read as {shown[key]}")
        else:
            shown.setdefault(key, r['id'])
            out.append(f"  reaches {len(reached)} unit(s) with a direct DOM read" + (', by the first unit on the way:' if reached else ''))
            via = collections.defaultdict(list)
            for t, v in reached:
                via[v].append(by_id[t]['symbol'])
            for v, ts in sorted(via.items(), key=lambda kv: -len(kv[1])):
                more = f', +{len(ts) - 6}' if len(ts) > 6 else ''
                out.append(f"    via {v}: {len(ts)} ({', '.join(sorted(ts)[:6])}{more})")
        counts = collections.Counter()
        for s in used.get(r['id'], {}).get('used_by', []):
            p, body = s.split(': ', 1)
            counts[p] += len(re.findall(r'mirrors/\S+?:\d+ \(', body))
        out.append('  used_by: ' + (', '.join(f'{p} {n}' for p, n in counts.items()) or 'none'))
        reads = untyped.get(member(r['item']), [])
        out.append(f"  read through any by member name: {len(reads)}" + (':' if reads else ''))
        for x in reads:
            out.append(f"    {x['file']}:{x['line']} ({x['in']}) {x['receiver']}.{x['name']}")
    out.append('')
    out.append('# units')
    for u in units:
        if u['file'] not in want:
            continue
        br = collections.defaultdict(list)
        for b in u['branches']:
            br[b['kind']].append(str(b['line']))
        out.append(f"{uid(u)} (lines {u['line']}-{u['end']}, {u['kind']}) rows {len(u['reached_from']) or 'none'}")
        if u['dom']:
            out.append('  dom ' + ', '.join(f"{d['name']}:{d['line']}" for d in u['dom']))
        if u['untyped']:
            out.append('  untyped ' + ', '.join(f"{d['name']}:{d['line']}" for d in u['untyped']))
        if br:
            out.append('  branches ' + '; '.join(f"{k} {','.join(v)}" for k, v in br.items()))
    print('\n'.join(out))


if __name__ == '__main__':
    main()
