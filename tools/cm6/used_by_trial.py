#!/usr/bin/env python3
"""The trials of tools/cm6/used_by.cjs against the facts ferrum-state's specification set down by hand
(docs/parity/ferrum-view/plan.md, step T1). Writes its lists to <out> and prints the counts.

  python3 tools/cm6/used_by_trial.py --out tools/cm6/used_by-trial [--old-cm6 <dir>] [--harness .harness/view]

1. used_by: the tool's reference list for every row of docs/parity/ferrum-state/raw/inventory.jsonl against the
   row's `used_by`, written by hand at ferrum-state's S1. The tool reads the cm6 sources as they stood then
   (`--old-cm6`, default .scratch/used_by-trial-cm6, fetched into that directory when it has no pins.json: each member of mirrors/mirrors.json
   at the commit that last changed the inventory's `used_by`, a pinned member at its ref and a member following a
   branch at its last commit before that date), so that a difference is the tool's or the hand's, never a source
   that moved. Each package of each row is compared as a set of (file, line); a hand entry that summarizes ("31
   call sites in 7 files, e.g. ...") is compared by its count. Each hand-only entry is classified by what the
   checker resolves its name to on that line (used_by.cjs --resolve), each tool-only entry by its tag. Output:
   used_by-diffs.jsonl (one line per difference, with its class), used_by-summaries.jsonl, used_by.md (counts).
2. skeleton: the branch skeleton (used_by.cjs --functions) of every unit of @codemirror/state that a row not
   disposed DROP reaches, joined to docs/parity/ferrum-state/raw/behaviors.jsonl by `cm6` file:line: an entry is
   named when a behavior's `cm6` field cites its line, or a range holding it. Output: skeleton-unnamed.jsonl (the
   entries no behavior names), behaviors-unjoined.jsonl (the behaviors whose `cm6` names no entry), skeleton.md
   (counts). The join is run twice more on defects made on purpose and must see each: one behavior's `cm6` field
   removed (its entries turn unnamed), and every entry of one file moved one line down (the named count falls).
"""
import argparse, collections, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STATE = 'docs/parity/ferrum-state/raw'
SUM = re.compile(r'\d+ (references?|call sites?|uses?)\b')


def jsonl(path):
    with open(path, encoding='utf-8') as f:
        return [json.loads(l) for l in f.read().split('\n') if l.strip()]


def run_tool(args, *extra, stdout=None):
    cmd = ['node', os.path.join(ROOT, 'tools/cm6/used_by.cjs'), '--harness', args.harness, '--package', 'state', *extra]
    with open(stdout, 'w') as out:
        subprocess.run(cmd, check=True, stdout=out, cwd=ROOT)


def fetch_old(dest):
    """Each cm6 member as it stood when the inventory's used_by was last changed."""
    log = subprocess.run(['git', 'log', '--format=%H %cI', '-S"used_by"', '--', f'{STATE}/inventory.jsonl'],
                         capture_output=True, text=True, check=True, cwd=ROOT).stdout.split('\n')
    rev, date = [l for l in log if l][-1].split()
    pins = json.loads(subprocess.run(['git', 'show', f'{rev}:mirrors/mirrors.json'], capture_output=True, text=True,
                                     check=True, cwd=ROOT).stdout)['mirrors']['cm6']
    repos = os.path.join(dest, '.repos')
    os.makedirs(repos, exist_ok=True)
    record = {}
    for m, pin in sorted(pins['members'].items()):
        r = os.path.join(repos, m)
        if not os.path.isdir(r):
            subprocess.run(['git', 'clone', '-q', '--filter=blob:none', '--no-checkout', pins['url'].format(member=m), r], check=True)
        ref = pin['ref']
        if ref.startswith('refs/tags/'):
            at = ref[len('refs/tags/'):]
        else:
            at = subprocess.run(['git', 'rev-list', '-1', f'--before={date}', 'origin/' + ref.split('/')[-1]],
                                capture_output=True, text=True, check=True, cwd=r).stdout.strip()
        subprocess.run(['git', '-c', 'advice.detachedHead=false', 'checkout', '-q', at], check=True, cwd=r)
        os.makedirs(os.path.join(dest, m), exist_ok=True)
        for part in ('src', 'package.json'):
            if os.path.exists(os.path.join(r, part)):
                subprocess.run(['cp', '-r', os.path.join(r, part), os.path.join(dest, m)], check=True)
        record[m] = at
    with open(os.path.join(dest, 'pins.json'), 'w') as f:
        json.dump({'inventory_commit': rev, 'date': date, 'members': record}, f, indent=1)


def item_name(row):
    it = row['item']
    if re.search(r'\[[^\]]+\]$', it):
        return 'iterator'
    m = re.match(r'.* config \S+\.(\w+)$', it)  # a config field row: "StateField^define config StateFieldSpec.create"
    return m.group(1) if m else re.split(r'[.^]', it)[-1]


def parse_hand(entries):
    """{package: set of (file, line)}, {package: summary text}, from the hand-made used_by strings."""
    refs, summ = {}, {}
    for s in entries:
        m = re.match(r'(@codemirror/)?([\w-]+): (.*)$', s, re.S)
        if not m:
            summ.setdefault('?', s)
            continue
        p, body = m.group(2), m.group(3)
        if SUM.search(body.split(' e.g.')[0]):
            summ[p] = body
            refs.setdefault(p, set())
            continue
        cur, got = None, refs.setdefault(p, set())
        for tok in re.finditer(r'((?:mirrors/cm6/[\w-]+/src/)?[\w/-]+\.ts)?:(\d+)(?:-\d+)?', body):
            f = tok.group(1)
            if f:
                cur = f if f.startswith('mirrors/') else f'mirrors/cm6/{p}/src/{f}'
            if cur:
                got.add((cur, int(tok.group(2))))
    return refs, summ


def parse_tool(entries):
    """{package: {(file, line): tag}}; the tag is the text after the enclosing item (`type`, `declaration`, '')."""
    out = {}
    for s in entries:
        p, body = s.split(': ', 1)
        for m in re.finditer(r'(mirrors/\S+?):(\d+) \(([^)]*)\)', body):
            tag = m.group(3).rsplit(', ', 1)[1] if ', ' in m.group(3) else ''
            out.setdefault(p, {})[(m.group(1), int(m.group(2)))] = tag
    return out


def hand_class(q, decl_tags):
    """The class of a hand-only entry from what its name resolves to on its line."""
    found = q['found']
    if not found:
        return 'not named on the line: a value passing through (a destructured local, a whole config object, an ' \
               'element of an array), a helper that calls the item, or an implicit call (`+` on a Text calls toString)'
    if all(x['decl'] is None for x in found):
        return 'the receiver is typed any or unknown: the checker cannot tell what is read (used_by.cjs `untyped`)'
    decls = {x['decl'] for x in found if x['decl']}
    if decls & decl_tags:
        return 'a use through a subclass or an implementing class whose own member the checker resolves it to; ' \
               'the tool lists that member as `, declaration`'
    if any(d == f"{q['file']}:{q['line']}" for d in decls):
        return 'a property of an object literal or a declaration of its own that the checker types by another ' \
               'type (the return of a changeByRange callback, a class that matches an interface without `implements`)'
    return 'the name of another declaration: a namesake member of another type (`ViewState.update` read as ' \
           '`EditorState.update`), or a member of a class that matches the item\'s interface without `implements` ' \
           '(`LayerCursor.next` for `RangeCursor.next`), which the checker does not tie to the item'


def tool_class(tag):
    return {'declaration': 'the name of an override or an implementation of the item, which findReferences returns',
            'type': 'a reference inside a type'}.get(tag, 'a reference the checker resolves to the item that the hand list omits')


def trial_used_by(args, out):
    inv = jsonl(os.path.join(ROOT, STATE, 'inventory.jsonl'))
    tool_path = os.path.join(out, '.used_by-state.jsonl')
    run_tool(args, '--inventory', os.path.join(ROOT, STATE, 'inventory.jsonl'), '--cm6', args.old_cm6, stdout=tool_path)
    tool = {r['id']: r for r in jsonl(tool_path)}
    diffs, summaries, counts, queries, decl_tags = [], [], collections.Counter(), [], {}
    for r in inv:
        hand, summ = parse_hand(r['used_by'])
        t = parse_tool(tool[r['id']]['used_by'])
        decl_tags[r['id']] = {f'{f}:{l}' for tp in t.values() for (f, l), tag in tp.items() if tag == 'declaration'}
        for p in sorted(set(hand) | set(t)):
            side = 'state' if p == 'state' else 'other'
            tp = t.get(p, {})
            if p in summ:
                n = int(re.match(r'\s*(\d+)', summ[p]).group(1))
                non_type = sum(1 for g in tp.values() if g != 'type')
                summaries.append({'id': r['id'], 'package': p, 'hand': summ[p][:160], 'tool': len(tp), 'tool_not_type': non_type})
                counts[(side, 'summary')] += 1
                continue
            if p not in hand:
                for (f, l), tag in sorted(tp.items()):
                    diffs.append({'id': r['id'], 'package': p, 'side': 'tool only', 'file': f, 'line': l, 'tag': tag,
                                  'class': 'a package the hand list does not name: ' + tool_class(tag)})
                    counts[(side, 'tool only')] += 1
                continue
            counts[(side, 'same')] += len(hand[p] & set(tp))
            for f, l in sorted(hand[p] - set(tp)):
                queries.append({'id': r['id'], 'package': p, 'file': f, 'line': l, 'name': item_name(r)})
            for (f, l), tag in sorted(tp.items()):
                if (f, l) not in hand[p]:
                    diffs.append({'id': r['id'], 'package': p, 'side': 'tool only', 'file': f, 'line': l, 'tag': tag, 'class': tool_class(tag)})
                    counts[(side, 'tool only')] += 1
    qpath, rpath = os.path.join(out, '.resolve-in.jsonl'), os.path.join(out, '.resolve-out.jsonl')
    with open(qpath, 'w') as f:
        f.writelines(json.dumps(q) + '\n' for q in queries)
    run_tool(args, '--resolve', qpath, '--cm6', args.old_cm6, stdout=rpath)
    for q in jsonl(rpath):
        diffs.append({'id': q['id'], 'package': q['package'], 'side': 'hand only', 'file': q['file'], 'line': q['line'],
                      'resolves_to': sorted({f"{x['decl']} ({x['symbol']})" for x in q['found'] if x['decl']}),
                      'class': hand_class(q, decl_tags.get(q['id'], set()))})
        counts[('state' if q['package'] == 'state' else 'other', 'hand only')] += 1
    for p in (qpath, rpath, tool_path):
        os.remove(p)
    diffs.sort(key=lambda d: (d['id'], d['package'], d['side'], d['file'], d['line']))
    with open(os.path.join(out, 'used_by-diffs.jsonl'), 'w') as f:
        f.writelines(json.dumps(d, ensure_ascii=False) + '\n' for d in diffs)
    with open(os.path.join(out, 'used_by-summaries.jsonl'), 'w') as f:
        f.writelines(json.dumps(s, ensure_ascii=False) + '\n' for s in summaries)
    by_class = collections.Counter((d['side'], d['class']) for d in diffs)
    return counts, by_class, summaries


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


def join(entries, behaviors):
    """The entries no behavior names, the behaviors that name no entry, and for each entry {behavior: width of the
    narrowest range of it that holds the entry}."""
    cited = [(b['id'], ranges(b.get('cm6'))) for b in behaviors]
    by = [{} for _ in entries]
    for bid, rs in cited:
        for i, e in enumerate(entries):
            w = [b - a + 1 for a, b in rs.get(e['file'], ()) if a <= e['line'] <= b]
            if w:
                by[i][bid] = min(w)
    named = {bid for d in by for bid in d}
    unnamed = [e for e, d in zip(entries, by) if not d]
    unjoined = [b for b in behaviors if b['id'] not in named]
    return unnamed, unjoined, by


def trial_skeleton(args, out):
    inv = jsonl(os.path.join(ROOT, STATE, 'inventory.jsonl'))
    keep = {r['id'] for r in inv if r['disposition'] != 'DROP'}
    fpath = os.path.join(out, '.functions-state.jsonl')
    run_tool(args, '--inventory', os.path.join(ROOT, STATE, 'inventory.jsonl'), '--functions', fpath, stdout=os.devnull)
    units = jsonl(fpath)
    os.remove(fpath)
    scope = [u for u in units if set(u['reached_from']) & keep]
    entries = [{'file': u['file'], 'line': b['line'], 'unit': u['symbol'], 'kind': b['kind'],
                **({k: True for k in ('else', 'cond') if b.get(k)})} for u in scope for b in u['branches']]
    behaviors = jsonl(os.path.join(ROOT, STATE, 'behaviors.jsonl'))
    unnamed, unjoined, by = join(entries, behaviors)
    # the defects made on purpose: the behavior that alone names the most entries loses its `cm6` field
    sole = collections.Counter(next(iter(d)) for d in by if len(d) == 1)
    victim, alone = sole.most_common(1)[0]
    u2, _, _ = join(entries, [dict(b, cm6=None) if b['id'] == victim else b for b in behaviors])
    file0 = collections.Counter(e['file'] for e in entries).most_common(1)[0][0]
    u3, _, _ = join([dict(e, line=e['line'] + 1) if e['file'] == file0 else e for e in entries], behaviors)
    defects = {'cm6 of one behavior removed': {'behavior': victim, 'unnamed before': len(unnamed), 'unnamed after': len(u2),
                                               'entries only it names': alone, 'seen': len(u2) == len(unnamed) + alone},
               'one file moved a line down': {'file': file0, 'unnamed before': len(unnamed), 'unnamed after': len(u3), 'seen': len(u3) > len(unnamed)}}
    with open(os.path.join(out, 'skeleton-unnamed.jsonl'), 'w') as f:
        f.writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in unnamed)
    def why(b):
        rs = ranges(b.get('cm6'))
        if not any(f.startswith('mirrors/cm6/state/') for f in rs):
            return 'cites no line of @codemirror/state'
        hit = [u for u in units for a, z in rs.get(u['file'], ()) if a <= u['end'] and u['line'] <= z]
        if not hit:
            return 'cites only lines outside any unit (a declaration, a type, a field without initializer)'
        if not any(set(u['reached_from']) & keep for u in hit):
            return 'cites only units no row outside DROP reaches'
        return 'cites lines of units where no branch falls (straight-line code, or a branch outside the lines cited)'
    unjoined_rows = [{'id': b['id'], 'item_id': b['item_id'], 'cm6': b.get('cm6'), 'class': why(b)} for b in unjoined]
    with open(os.path.join(out, 'behaviors-unjoined.jsonl'), 'w') as f:
        f.writelines(json.dumps(r, ensure_ascii=False) + '\n' for r in unjoined_rows)
    return {'units': len(units), 'units in scope': len(scope), 'entries': len(entries), 'unnamed entries': len(unnamed),
            'unnamed by kind': dict(collections.Counter(e['kind'] for e in unnamed).most_common()),
            'named only by a range of more than 10 lines': sum(1 for d in by if d and min(d.values()) > 10),
            'named by a cited line or a range of at most 3 lines': sum(1 for d in by if d and min(d.values()) <= 3),
            'behaviors': len(behaviors), 'behaviors naming no entry': len(unjoined),
            'behaviors naming no entry, by class': dict(collections.Counter(r['class'] for r in unjoined_rows).most_common())}, defects


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--out', required=True)
    ap.add_argument('--old-cm6', help='the cm6 sources as they stood at the inventory (fetched there when missing)')
    ap.add_argument('--harness', default='.harness/view')
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    args.old_cm6 = os.path.abspath(args.old_cm6 or os.path.join(ROOT, '.scratch/used_by-trial-cm6'))
    if not os.path.exists(os.path.join(args.old_cm6, 'pins.json')):
        fetch_old(args.old_cm6)
    pins = json.load(open(os.path.join(args.old_cm6, 'pins.json')))
    counts, by_class, summaries = trial_used_by(args, args.out)
    with open(os.path.join(args.out, 'used_by.md'), 'w') as f:
        f.write('# used_by against ferrum-state\'s hand-made list\n\nWritten by `tools/cm6/used_by_trial.py`; the sources '
                f"read are cm6 as it stood at {pins['date']} (inventory commit {pins['inventory_commit'][:7]}).\n\n"
                '| package | same | hand only | tool only | summarized by hand |\n|---|---|---|---|---|\n')
        for side in ('state', 'other'):
            f.write(f"| {side} | {counts[(side, 'same')]} | {counts[(side, 'hand only')]} | {counts[(side, 'tool only')]} | {counts[(side, 'summary')]} |\n")
        f.write('\n| side | class | entries |\n|---|---|---|\n')
        for (side, cls), n in sorted(by_class.items(), key=lambda kv: (kv[0][0], -kv[1])):
            f.write(f'| {side} | {cls} | {n} |\n')
        off = [s for s in summaries if not re.search(r'\((\d+) (type-only|in type positions)\)', s['hand']) and int(re.match(r'\s*(\d+)', s['hand']).group(1)) != s['tool']]
        f.write(f'\nSummaries whose count differs from the tool\'s: {len(off)} of {len(summaries)} (`used_by-summaries.jsonl`).\n')
    skel, defects = trial_skeleton(args, args.out)
    with open(os.path.join(args.out, 'skeleton.md'), 'w') as f:
        f.write('# The branch skeleton of @codemirror/state against its behaviors\n\nWritten by `tools/cm6/used_by_trial.py`.\n\n')
        for k, v in skel.items():
            f.write(f'- {k}: {v}\n')
        f.write('\nDefects made on purpose:\n\n')
        for k, v in defects.items():
            f.write(f'- {k}: {json.dumps(v)}\n')
    print(json.dumps({'used_by': {f'{a} {b}': n for (a, b), n in sorted(counts.items())}, 'skeleton': skel, 'defects': defects}, indent=1))
    if not all(v['seen'] for v in defects.values()):
        sys.exit('a defect made on purpose went unseen')


if __name__ == '__main__':
    main()
