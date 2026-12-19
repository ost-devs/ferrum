#!/usr/bin/env python3
"""Check an S1 facts run's output against the rows, files and units it owes (docs/parity/ferrum-view/plan.md,
"S1 facts: the groups"). Run by the worker on its own output before it reports, and by the orchestrator before the
merge.

  python3 tools/cm6/s1_check.py <crate> --group <G> --files <file,...> [--all-units]

<file> as tools/cm6/unit_facts.py takes it. Reads docs/parity/<crate>/raw/inventory.jsonl, functions.jsonl,
used_by.jsonl and the run's raw/s1-<G>.jsonl, raw/units-<G>.jsonl and raw/s1-<G>-questions.jsonl (if present).
Fails, listing each finding, when:
- s1-<G>.jsonl lacks a line for an inventory row of those files or for one of the files, has a line for anything
  else, or has a key twice; a row line lacks a non-empty `does` or `platform` (`none` allowed), or `used_by_added`
  (a list, each entry a string or an object with `ref`); a row whose checker list (used_by.jsonl) and
  `used_by_added` are both empty lacks `used_by_note`; a file line lacks `does` or `platform`;
- units-<G>.jsonl lacks a unit it owes (every unit of those files with --all-units; otherwise each unit with a
  direct DOM read and each unit no row reaches), names a unit functions.jsonl does not have at that file, line and
  symbol, or has one twice; a unit line lacks `does` or `logic` (`none` allowed); a unit with a DOM read lacks a
  non-empty `asks`; a unit no row reaches lacks a non-empty `reached_by`;
- a question lacks one of the fields of CLAUDE.md "Raising a question" (id, problem, found, open_because,
  bears_on, blocks, raised_by), or two share an id.
"""
import argparse, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def jsonl(path):
    with open(path, encoding='utf-8') as f:
        out = []
        for n, l in enumerate(f.read().split('\n'), 1):
            if l.strip():
                try:
                    out.append(json.loads(l))
                except ValueError as e:
                    sys.exit(f'{path}:{n}: not JSON ({e})')
        return out


def filled(v):
    return isinstance(v, str) and v.strip() != '' or isinstance(v, (list, dict)) and len(v) > 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('crate')
    ap.add_argument('--group', required=True)
    ap.add_argument('--files', required=True)
    ap.add_argument('--all-units', action='store_true')
    ap.add_argument('--raw', help='read the run files from this directory instead (the inputs stay the crate\'s)')
    a = ap.parse_args()
    raw = os.path.join(ROOT, 'docs/parity', a.crate, 'raw')
    run = a.raw or raw
    inv, units = jsonl(os.path.join(raw, 'inventory.jsonl')), jsonl(os.path.join(raw, 'functions.jsonl'))
    used = {r['id']: r for r in jsonl(os.path.join(raw, 'used_by.jsonl'))}
    pkg_src = os.path.dirname(units[0]['file'])
    files = [f.strip() if f.strip().startswith('mirrors/') else f'{pkg_src}/{f.strip()}' for f in a.files.split(',')]
    bad = []
    s1_path = os.path.join(run, f's1-{a.group}.jsonl')
    s1 = jsonl(s1_path) if os.path.exists(s1_path) else bad.append(f'{s1_path}: missing') or []
    rows = {r['id']: r for r in inv if r['file'] in files}
    seen = set()
    for x in s1:
        key = x.get('id') or x.get('file')
        if key in seen:
            bad.append(f's1-{a.group}: {key} twice')
        seen.add(key)
        if 'id' in x:
            if x['id'] not in rows:
                bad.append(f's1-{a.group}: {x["id"]} is not a row of these files')
                continue
            for k in ('does', 'platform'):
                if not filled(x.get(k)):
                    bad.append(f's1-{a.group}: {x["id"]} lacks {k}')
            ua = x.get('used_by_added')
            if not isinstance(ua, list) or not all(isinstance(e, str) and e.strip() or isinstance(e, dict) and filled(e.get('ref')) for e in ua):
                bad.append(f's1-{a.group}: {x["id"]} used_by_added is not a list of references')
            elif not ua and not used.get(x['id'], {}).get('used_by') and not filled(x.get('used_by_note')):
                bad.append(f's1-{a.group}: {x["id"]} has no reference and no used_by_note saying what was searched')
        elif 'file' in x:
            if x['file'] not in files:
                bad.append(f's1-{a.group}: file {x["file"]} is not one of these files')
            for k in ('does', 'platform'):
                if not filled(x.get(k)):
                    bad.append(f's1-{a.group}: file {x["file"]} lacks {k}')
        else:
            bad.append(f's1-{a.group}: a line with neither id nor file: {json.dumps(x)[:80]}')
    bad += [f's1-{a.group}: no line for row {i}' for i in rows if i not in seen]
    bad += [f's1-{a.group}: no line for file {f}' for f in files if f not in seen and os.path.exists(os.path.join(ROOT, f))]
    mine = {(u['file'], u['line'], u['symbol']): u for u in units if u['file'] in files}
    owed = {k for k, u in mine.items() if a.all_units or u['dom'] or not u['reached_from']}
    un_path = os.path.join(run, f'units-{a.group}.jsonl')
    got = set()
    for x in (jsonl(un_path) if os.path.exists(un_path) else []):
        k = (x.get('file'), x.get('line'), x.get('symbol'))
        if k in got:
            bad.append(f'units-{a.group}: {k} twice')
        got.add(k)
        u = mine.get(k)
        if not u:
            bad.append(f'units-{a.group}: {k[0]}:{k[1]} {k[2]} is not a unit of functions.jsonl')
            continue
        for f in ('does', 'logic'):
            if not filled(x.get(f)):
                bad.append(f'units-{a.group}: {k[1]} {k[2]} lacks {f}')
        if u['dom'] and not filled(x.get('asks')):
            bad.append(f'units-{a.group}: {k[1]} {k[2]} reads the DOM and lacks asks')
        if not u['reached_from'] and not filled(x.get('reached_by')):
            bad.append(f'units-{a.group}: {k[1]} {k[2]} is reached from no row and lacks reached_by')
    bad += [f'units-{a.group}: no line for {k[0]}:{k[1]} {k[2]}' for k in sorted(owed - got)]
    q_path = os.path.join(run, f's1-{a.group}-questions.jsonl')
    qids = set()
    for q in (jsonl(q_path) if os.path.exists(q_path) else []):
        miss = [f for f in ('id', 'problem', 'found', 'open_because', 'bears_on', 'blocks', 'raised_by') if not filled(q.get(f))]
        if miss:
            bad.append(f's1-{a.group}-questions: {q.get("id")} lacks {", ".join(miss)}')
        if q.get('id') in qids:
            bad.append(f's1-{a.group}-questions: {q.get("id")} twice')
        qids.add(q.get('id'))
    print(f'{a.group}: {len(rows)} rows, {len(files)} files, {len(owed)} units owed, {len(got)} unit lines, {len(qids)} questions, {len(bad)} findings')
    for b in bad:
        print('  ' + b)
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
