"""The many-cursors word of G8's largest document, for the parallel-work runners of both sides
(docs/showcase/bench/ferrum-state/method.md, "Parallel work").

    python3 cm6/g8_word.py --root <tree> --out <g8-word.json>

G8's largest document is no corpus note: it is built by rule, line i being `line <i> of the document` for i from 0
to 999,999 (crates/ferrum-state/benches/g8.rs, `fn lines` and `fn doc`, 100 times the base `L`; the same rule as
docs/parity/ferrum-state/bench/g8.ts), the lines joined by line breaks. Its word is the one the Latin rule gives,
computed by docs/showcase/corpus/measure.py's own function `word`, with the Unicode files measure.py pins
(`fetch_ucd`, which fetches them into the tree's .scratch/showcase/corpus/ when they are not there and checks each
file's sha256 against docs/showcase/corpus/sources.json). The output names the text's size in each side's unit, so
that each runner checks it built the same text.
"""

import json
import os
import sys


def arg(name):
    i = sys.argv.index(name)
    return sys.argv[i + 1]


def main():
    root = os.path.abspath(arg('--root'))
    sys.dont_write_bytecode = True
    sys.path.insert(0, os.path.join(root, 'docs', 'showcase', 'corpus'))
    import measure
    cfg = json.load(open(os.path.join(root, 'docs', 'showcase', 'corpus', 'sources.json'), encoding='utf-8'))
    uni = measure.Unicode(measure.fetch_ucd(cfg['unicode']['files'], False))
    lines = 1_000_000
    text = '\n'.join('line %d of the document' % i for i in range(lines))
    w = measure.word(uni, text, 'Latin')
    out = {
        'document': 'g8-100n',
        'rule': 'line i is "line <i> of the document" for i from 0 to %d, joined by line breaks '
                '(crates/ferrum-state/benches/g8.rs, fn lines and fn doc)' % (lines - 1),
        'lines': lines,
        'code_points': len(text),
        'utf8_bytes': len(text.encode('utf-8')),
        'utf16_units': len(text.encode('utf-16-le')) // 2,
        'word': {'text': w['text'], 'rule': w['rule'], 'code_points': w['code_points'], 'count': w['count'],
                 'computed_by': 'docs/showcase/corpus/measure.py word(uni, text, "Latin")'},
    }
    with open(arg('--out'), 'w', encoding='utf-8') as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
        f.write('\n')


if __name__ == '__main__':
    main()
