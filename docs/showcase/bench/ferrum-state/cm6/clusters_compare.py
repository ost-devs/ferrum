"""Clusters on real notes: where cm6's findClusterBreak stops inside what Ferrum's find_cluster_break keeps as one
cluster, counted by script (docs/showcase/bench/ferrum-state/method.md, "Clusters on real notes").

    python3 cm6/clusters_compare.py --root <tree> --cm6 <cm6 output> --ferrum <ferrum output> --out <file.json>
                                    [--notes <notes.jsonl>]

Reads the outputs of cm6/clusters.mjs and rust/src/bin/clusters.rs, which walked the same notes, cm6/clusters_notes.py's
(both outputs must name the size of its file and the same counts of notes, lines and positions read), and compares,
line by line,
the code point boundaries inside a line where each side did not stop (`joins`). A position is counted as `cm6_stops_inside_ferrum_cluster` when Ferrum's
walks, forward and backward, both join there and a walk of cm6, forward or backward, stops there: a cursor of cm6
lands there and one of Ferrum cannot. The other way, `ferrum_stops_inside_cm6_cluster` counts the positions where
cm6 joins and Ferrum stops. A position where one side's two walks disagree is counted in `walks_disagree`.

Counted by script two ways, each from the Unicode 17.0.0 files docs/showcase/corpus/sources.json pins (measure.py's
`fetch_ucd`): by the note's dominant script (docs/showcase/corpus/distribution.json, `dominant_script`; `(none)` for a
note with no script but Common, Inherited and Unknown), with the notes, lines and positions read of each, so that a
count can be set against what was read; and by the Script property (Scripts.txt) of the code point after the
position. Each counted position is listed with its note, line, code point offset and the line's text around it.
Nothing in the output depends on the time or the machine. `--notes` reads the notes from a file in
cm6/clusters_notes.py's format: the file the runner `clusters` (side `both`, runners.json) writes once and passes to
both sides and to this script, or the probe's of method.md, on lines written for it. Without it the notes are read
again by clusters_notes.py's own function `notes`.
"""

import json
import os
import sys
from collections import Counter


def arg(name):
    i = sys.argv.index(name)
    return sys.argv[i + 1]


def joins(out):
    return {(j[0], j[1]): (set(j[2]), set(j[3])) for j in out['joins']}


def main():
    root = os.path.abspath(arg('--root'))
    sys.dont_write_bytecode = True
    corpus = os.path.join(root, 'docs', 'showcase', 'corpus')
    sys.path.insert(0, corpus)
    import measure
    cfg = json.load(open(os.path.join(corpus, 'sources.json'), encoding='utf-8'))
    script = measure.Unicode(measure.fetch_ucd(cfg['unicode']['files'], False)).script
    cm6, fer = (json.load(open(arg(k), encoding='utf-8')) for k in ('--cm6', '--ferrum'))
    read = ('notes_bytes', 'notes', 'lines', 'positions_read')
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import clusters_notes
    if '--notes' in sys.argv:
        every = [json.loads(l) for l in open(arg('--notes'), encoding='utf-8') if l.strip()]
    else:
        every = list(clusters_notes.notes(root))
    size = sum(len(clusters_notes.dump(n).encode('utf-8')) for n in every)
    if cm6['notes_bytes'] != size or any(cm6[k] != fer[k] for k in read):
        sys.exit('the two outputs did not read the same notes: ' +
                 ', '.join('%s %s/%s' % (k, cm6[k], fer[k]) for k in read))
    if cm6['stops_inside_code_point']:
        sys.exit('cm6 stopped inside a code point %d times' % cm6['stops_inside_code_point'])
    jc, jf = joins(cm6), joins(fer)

    by_dom = {}
    by_cp = Counter()
    listed = []
    other_way = disagree = 0
    for note in every:
        dom = note['dominant_script'] or '(none)'
        d = by_dom.setdefault(dom, {'notes': 0, 'lines': 0, 'positions_read': 0, 'cm6_stops_inside_ferrum_cluster': 0,
                                    'ferrum_stops_inside_cm6_cluster': 0})
        d['notes'] += 1
        d['lines'] += len(note['lines'])
        for li, line in enumerate(note['lines']):
            cps = list(line)
            d['positions_read'] += max(len(cps) - 1, 0)
            key = (note['i'], li)
            if key not in jc and key not in jf:
                continue
            cf, cb = jc.get(key, (set(), set()))
            ff, fb = jf.get(key, (set(), set()))
            disagree += len(cf ^ cb) + len(ff ^ fb)
            for c in sorted(ff & fb):
                if not (c in cf and c in cb):
                    d['cm6_stops_inside_ferrum_cluster'] += 1
                    by_cp[script(ord(cps[c]))] += 1
                    listed.append({'note': note['i'], 'source': note['source'], 'path': note['path'], 'line': li,
                                   'at': c, 'around': ''.join(cps[max(c - 8, 0):c + 8]),
                                   'script_after': script(ord(cps[c])),
                                   'cm6_stops': [w for w, s in (('forward', cf), ('backward', cb)) if c not in s]})
            for c in sorted(cf & cb):
                if not (c in ff and c in fb):
                    d['ferrum_stops_inside_cm6_cluster'] += 1
                    other_way += 1
    total = sum(d['cm6_stops_inside_ferrum_cluster'] for d in by_dom.values())
    out = {
        'about': 'Positions inside a line where cm6\'s findClusterBreak (@codemirror/state 6.7.6) stops and '
                 'ferrum-state 0.2.0\'s find_cluster_break keeps one cluster, on every corpus note '
                 '(docs/showcase/bench/ferrum-state/method.md, "Clusters on real notes")',
        'position_unit': cm6['position_unit'],
        'notes': cm6['notes'], 'lines': cm6['lines'], 'positions_read': cm6['positions_read'],
        'calls': {'cm6': cm6['calls_forward'] + cm6['calls_backward'],
                  'ferrum': fer['calls_forward'] + fer['calls_backward']},
        'cm6_stops_inside_ferrum_cluster': total,
        'ferrum_stops_inside_cm6_cluster': other_way,
        'walks_disagree': disagree,
        'by_dominant_script': dict(sorted(by_dom.items())),
        'by_script_after': dict(sorted(by_cp.items())),
        'positions': listed,
    }
    with open(arg('--out'), 'w', encoding='utf-8') as w:
        w.write(json.dumps(out, ensure_ascii=False, indent=1) + '\n')


if __name__ == '__main__':
    main()
