"""Every corpus note, split into lines, for the cluster runners of both sides (docs/showcase/bench/ferrum-state/
method.md, "Clusters on real notes").

    python3 cm6/clusters_notes.py --root <tree> --out <notes.jsonl>

The notes are the corpus's (docs/showcase/corpus/sources.json, its `note_rule`), read as
docs/showcase/corpus/measure.py reads them, with its own functions: each source at its pinned commit (`fetch_source`,
which fetches it into the tree's .scratch/showcase/corpus/ when it is not there), its notes in measure.py's order
(sources by id lowercased, notes by path as UTF-8 bytes), a note that is not valid UTF-8 skipped as measure.py
skips it. The list is checked against the committed docs/showcase/corpus/distribution.json (`notes`: the same
source and path, in the same order, and the same bytes), whose `dominant_script` each line carries.

Writes one JSON line per note: `i` (its index in that order), `source`, `path`, `dominant_script`, and `lines`, the
note split as cm6 splits a document by default, on /\\r\\n?|\\n/ (measure.py's SPLIT; mirrors/cm6/state/src/change.ts:3,
`DefaultSplit`), without the breaks. A line is what the cursor moves through in an editor: no line holds a break.
"""

import json
import os
import sys


def arg(name):
    i = sys.argv.index(name)
    return sys.argv[i + 1]


def notes(root):
    """Each note in measure.py's order, as the dict a line of the output holds."""
    sys.dont_write_bytecode = True
    corpus = os.path.join(root, 'docs', 'showcase', 'corpus')
    if corpus not in sys.path:
        sys.path.insert(0, corpus)
    import measure
    cfg = json.load(open(os.path.join(corpus, 'sources.json'), encoding='utf-8'))
    rows = json.load(open(os.path.join(corpus, 'distribution.json'), encoding='utf-8'))['notes']
    srcs = sorted(cfg['sources'], key=lambda s: s['id'].lower())
    n = 0
    for src in srcs:
        d = measure.fetch_source(src, False)
        files = measure.tree(d, src['commit'])
        listed = sorted(((p, oid) for p, oid in files if measure.is_note(src, p)),
                        key=lambda x: x[0].encode('utf-8', 'surrogateescape'))
        data = measure.blobs(d, [oid for _, oid in listed])
        for path, oid in listed:
            raw = data[oid]
            try:
                text = raw.decode('utf-8')
            except UnicodeDecodeError:
                continue
            if n >= len(rows):
                sys.exit('more notes than distribution.json lists')
            r = rows[n]
            if (r['source'], r['path'], r['bytes']) != (src['id'], path, len(raw)):
                sys.exit('note %d: %s %s (%d bytes) is not distribution.json\'s %s %s (%d bytes)'
                         % (n, src['id'], path, len(raw), r['source'], r['path'], r['bytes']))
            yield {'i': n, 'source': src['id'], 'path': path, 'dominant_script': r['dominant_script'],
                   'lines': measure.SPLIT.split(text)}
            n += 1
    if n != len(rows):
        sys.exit('%d notes read, distribution.json lists %d' % (n, len(rows)))


def dump(note):
    """A line of the output, its break included."""
    return json.dumps(note, ensure_ascii=False) + '\n'


def main():
    root = os.path.abspath(arg('--root'))
    with open(arg('--out'), 'w', encoding='utf-8') as w:
        for note in notes(root):
            w.write(dump(note))


if __name__ == '__main__':
    main()
