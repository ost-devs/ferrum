"""The text of three rows that Q206 and Q207 settle (docs/decisions/ferrum-view.md "2026-12-31 · S5 call 15 (1)"): two of
raw/throws.jsonl and view.handlers.mousedown.B8 of raw/behaviors.jsonl, the throws rows with their `corrected` entries.
Run once, by the orchestrator (docs/parity/ferrum-view/plan.md, "Runs ordered", *Rows of Q206 and Q207*), from the root:
    python3 docs/parity/ferrum-view/oracle/q207/rows.py docs/parity/ferrum-view/raw
The argument is the directory that holds both files, rewritten in place. A second run fails: the phrases are gone."""
import json, os, sys
raw = sys.argv[1]
def change(name, pick, old, new, corrected):
    p = os.path.join(raw, name)
    lines = open(p, encoding='utf-8').read().split('\n')
    at = [i for i, l in enumerate(lines) if l and pick(json.loads(l))]
    assert len(at) == 1, (name, at)
    row = json.loads(lines[at[0]])
    field = 'condition' if 'condition' in row else 'text'
    was = row[field]
    assert was.count(old) == 1, (name, was.count(old))
    row[field] = was.replace(old, new)
    if corrected:
        row['corrected'] = row.get('corrected', []) + [{'was': {field: was}, **corrected}]
    lines[at[0]] = json.dumps(row, ensure_ascii='\\u' in lines[at[0]])
    open(p, 'w', encoding='utf-8').write('\n'.join(lines))
change('throws.jsonl', lambda r: r['chunk'] == 'extension' and 'change.ts:140' in r['cm6'],
    "Not reached when the target is not mapped: EditorView.update clips a target past the end (ScrollTarget.clip, editorview.ts:316) before it maps the pending target through later transactions (editorview.ts:306).",
    "A target that reaches the view is clipped to the document the update starts from (ScrollTarget.clip, editorview.ts:319), so one past that document's end is not mapped past it; one that a transaction shortening the document leaves past its new end is, by the next transaction with changes (the row of chunk view on this function, view.EditorView.update.B13).",
    {'fixtures': [], 'why': "Q207: view:F0614 to view:F0619 record a pending target past the end that the next change maps, which throws"})
change('throws.jsonl', lambda r: r['chunk'] == 'input' and 'selection.ts:241' in r['cm6'] and 'mouseSelectionStyle' in r['condition'],
    "With a trusted press the browser's default, not prevented, places the DOM caret at the point, which cm6's observer reads as a transaction with user event \"select\" (C.styleThrow: cursor 2, astral variant cursor 3).",
    "What a trusted press then does to the selection is view.handlers.mousedown.B8's (C.styleThrow: cursor 2, astral variant cursor 3).",
    {'fixtures': [], 'why': "Q207: what a press left unprevented does is one behavior, view.handlers.mousedown.B8 (docs/parity/ferrum-view/design.md §4.5)"})
change('behaviors.jsonl', lambda r: r['id'] == 'view.handlers.mousedown.B8',
    "the ends of the same clicks with no touch before, F1702; whether it is undirectional as rangeForClick's is question input-q38)",
    "the ends of the same clicks with no touch before, F1702; a range from the first end to the second that is not undirectional, where rangeForClick's is: the observer makes it with EditorSelection.single, domchange.ts:73)",
    None)
