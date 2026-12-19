# spec-auditor card: ferrum-view, S1 facts (@codemirror/view 6.44.3, mirror commit a257380)

Your assignment names your group. You write the facts of S1 (`docs/workflow/specification.md` §9 S1) for the
inventory rows, source files and units of your group's files: no disposition, no behaviors, no fixtures. Everything
you need is here; `docs/parity/ferrum-view/plan.md` "S1 facts: the groups" is the procedure behind it.

Write only, for your group `<G>`: `docs/parity/ferrum-view/raw/s1-<G>.jsonl`, `raw/units-<G>.jsonl`,
`raw/s1-<G>-questions.jsonl`, `raw/s1-<G>.progress` (one line per finished row or unit, so a stopped run can be
continued). Nothing else, no commit.

### What the tools already give, and you never write again

- `docs/parity/ferrum-view/raw/used_by.jsonl`: every reference to each row in every `mirrors/cm6/*/src`, resolved by
  the TypeScript checker (`, type` marks a reference in a type, `, declaration` an override's name).
- `docs/parity/ferrum-view/raw/functions.jsonl`: each unit of the package (function, method, accessor, code run at
  module load or in a class property's initializer), with its DOM and browser reads (`dom`, `Date.now()` included),
  members read through `any` (`untyped`), what it calls, whether and through which unit it reaches the DOM, the rows
  that hold it (`held_by`) and that reach it (`reached_from`), and its branch skeleton.
- `docs/parity/ferrum-view/raw/untyped.jsonl`: every member read through a receiver typed `any`, in every package.

Start by running your section's `unit_facts.py` command and read its output before the source. Then read the source
of your files whole. What the checker cannot see (the header of `tools/cm6/used_by.cjs`, "What the checker cannot
see" and the `calls` field) is what you still judge: a read through `any`, a call through a callback parameter, a name
built at run time. Structural uses (`, structural`) and implementations of an interface of the package by a value
that flows where it is expected (`, implementation`: a `PluginValue` returned by `ViewPlugin.define`) the tool lists.

`dom_reach` is an upper bound, never a fact on its own: hub units reach the DOM for nearly everything
(`logException` reads `window.onerror` and `console`, first on the way for 97 units that read nothing themselves;
`browser.ts`'s fields read `navigator` at load, 89; `doc`, 82; `isElt` reads `nodeType`). The printer's "via" names
the first unit on the way; judge whether the item's work needs the read.

### Per inventory row, a line of `raw/s1-<G>.jsonl`

`{"id", "does", "platform", "used_by_added", "used_by_note"}`
- `does`: what the item does, from its code, in one to three sentences. The S1 dispositions call reads it to decide
  what the item is; a vague one sends that call back to the source.
- `platform`: of the DOM and browser reads the printer lists for the row, which the item's work needs (a geometry it
  measures, an event field it reads, a node it builds) and which it reaches only through a unit that reports,
  detects or guards, each with `file:line`; and what it takes from CSS, a theme or the TypeScript type system, which
  the checker does not list. `none` when it takes nothing. A wrong `platform` is a disposition resting on a false
  fact: a `DROP` or a surface disposition removes behavior that nothing later shows missing.
- `used_by_added`: each reference the checker cannot see, as `"<package>: <file>:<line> (<enclosing>), how found"`:
  a read through `any` the printer names (check each by reading its line: the member name alone proves nothing), a
  call through a table, a callback or an interface matched without `implements`. `[]` when there is none.
- `used_by_note`: required when the row's checker list and `used_by_added` are both empty: what you searched (the
  member name in `docs/parity/ferrum-view/raw/untyped.jsonl`, the grep you ran over `mirrors/cm6/*/src` and `test`). In `ferrum-state` a
  `DROP` rested on an empty `used_by` that missed such a read (`docs/parity/ferrum-state/verification.md` "Seed
  4101" V1).

### Per source file of your group, a line of the same file

`{"file", "does", "platform"}`, `file` as `mirrors/cm6/view/src/<name>`: what the file is for in the editor, and
what it takes from the platform as a whole (with `file:line`), `none` when nothing. The dispositions of files rest
on it.

### Per unit, a line of `raw/units-<G>.jsonl`

`{"file", "line", "symbol", "does", "logic", "asks", "reached_by"}`, keyed by `file`, `line` and `symbol` exactly
as `docs/parity/ferrum-view/raw/functions.jsonl` writes them. Your section says which units are owed.
- `does`: one line.
- `logic`: what it computes from the state, the decorations, an event's data or a measured value alone, which a
  native editor computes too, with lines; `none` when it computes nothing of that kind. This is what the render
  model and input dispositions keep: a `logic` left out is behavior Ferrum will not have.
- `asks`: for a unit with a DOM read, what each read answers (`getBoundingClientRect` at :412: the line's top
  in client coordinates), or `none` for a unit without one.
- `reached_by`: for a unit no row reaches (empty `reached_from`): what calls it and how (the `PluginValue` method
  the view calls at `mirrors/cm6/view/src/extension.ts:247`), or `nothing found` with what you searched. `-` for a
  reached unit.

### Decisions in force that bear on your rows

`.claude/rules/decisions.md`: D1 positions count UTF-8 bytes (cm6 counts UTF-16 code units); D2 `Text` is cm6's line
tree; D6 public values are immutable and `Send + Sync`. Open, with no decision yet
(`docs/foundation/ferrum-foundation.md` §6): the layout contract (the trait the view asks a surface for geometry; where bidi order is computed), the style
model (what replaces CSS classes and attributes), input, IME and accessibility (which crate owns the semantics of
text input and composition). Write facts these will rest on; never a disposition or a design.

### Questions

Write each question cm6's code does not settle into `raw/s1-<G>-questions.jsonl`, in the shape of `CLAUDE.md`
"Raising a question": `{"id": "<G>.Q<n>", "item_id", "problem", "found": [...], "open_because", "bears_on": [...],
"blocks", "raised_by": "spec-auditor, <date>"}`. No options, no recommendation.

### Before you report

Run your section's `s1_check.py` command; it fails on a row, file or owed unit with no line, a missing field, a key
that is not your group's, a malformed question. Fix the files until it passes, and give its last line in your report.

### Final report

Counts (rows, files, unit lines, questions), unfinished keys or `none`, the five findings that most bear on the
dispositions with their keys, the `s1_check.py` line; then the two lines of `CLAUDE.md` "Reporting from a card".

## F6: the tile tree, the DOM and the platform

**Redoes:** none
Files (`mirrors/cm6/view/src/`): `docview.ts`, `tile.ts`, `buildtile.ts`, `dom.ts`, `attributes.ts`, `theme.ts`,
`browser.ts`, `index.ts`; and the parts of `mirrors/marijn/style-mod/src/style-mod.js` that `theme.ts` reads. 9 rows,
285 units, every one owed.
- Read first: `python3 tools/cm6/unit_facts.py ferrum-view --files docview.ts,tile.ts,buildtile.ts,dom.ts,attributes.ts,theme.ts,browser.ts,index.ts`
- Check: `python3 tools/cm6/s1_check.py ferrum-view --group F6 --files docview.ts,tile.ts,buildtile.ts,dom.ts,attributes.ts,theme.ts,browser.ts,index.ts --all-units`
- The unit rows say what computes from the state and the decorations alone (which content a line holds, how marks
  nest, where widgets go, which attributes a line or a mark carries) and what builds or reconciles DOM nodes.

## F7: from an event to a transaction

**Redoes:** none
Files (`mirrors/cm6/view/src/`): `input.ts`, `domchange.ts`, `domobserver.ts`, `domreader.ts`, `editcontext.d.ts`.
3 rows, 209 units, every one owed.
- Read first: `python3 tools/cm6/unit_facts.py ferrum-view --files input.ts,domchange.ts,domobserver.ts,domreader.ts,editcontext.d.ts`
- Check: `python3 tools/cm6/s1_check.py ferrum-view --group F7 --files input.ts,domchange.ts,domobserver.ts,domreader.ts,editcontext.d.ts --all-units`
- The unit rows say what each event handler computes from the state, what it reads from the DOM or the event, and
  what the browser delivers (`beforeinput`, composition events, `EditContext`).

## F1: the view

**Redoes:** none
Files: `mirrors/cm6/view/src/editorview.ts`. 92 rows, 104 units; owed: the 11 with a direct DOM read.
- Read first: `python3 tools/cm6/unit_facts.py ferrum-view --files editorview.ts`
- Check: `python3 tools/cm6/s1_check.py ferrum-view --group F1 --files editorview.ts`

## F2: extensions, keymaps, tooltips

**Redoes:** none
Files (`mirrors/cm6/view/src/`): `extension.ts`, `keymap.ts` with the parts of `mirrors/marijn/w3c-keyname/index.js`
it reads, `tooltip.ts`. 73 rows, 152 units; owed: the 30 with a direct DOM read and the 3 no row reaches.
- Read first: `python3 tools/cm6/unit_facts.py ferrum-view --files extension.ts,keymap.ts,tooltip.ts`
- Check: `python3 tools/cm6/s1_check.py ferrum-view --group F2 --files extension.ts,keymap.ts,tooltip.ts`

## F3: decorations, heights, the viewport

**Redoes:** none
Files (`mirrors/cm6/view/src/`): `decoration.ts`, `matchdecorator.ts`, `special-chars.ts`, `highlight-space.ts`,
`active-line.ts`, `placeholder.ts`, `heightmap.ts`, `viewstate.ts`. 71 rows, 253 units; owed: the 12 with a direct DOM
read and the 1 no row reaches.
- Read first: `python3 tools/cm6/unit_facts.py ferrum-view --files decoration.ts,matchdecorator.ts,special-chars.ts,highlight-space.ts,active-line.ts,placeholder.ts,heightmap.ts,viewstate.ts`
- Check: `python3 tools/cm6/s1_check.py ferrum-view --group F3 --files decoration.ts,matchdecorator.ts,special-chars.ts,highlight-space.ts,active-line.ts,placeholder.ts,heightmap.ts,viewstate.ts`

## F4: bidi, cursor motion, layers and selection drawing

**Redoes:** none
Files (`mirrors/cm6/view/src/`): `bidi.ts`, `cursor.ts`, `layer.ts`, `draw-selection.ts`, `rectangular-selection.ts`,
`dropcursor.ts`, `scrollpastend.ts`. 39 rows, 123 units; owed: the 31 with a direct DOM read and the 3 no row reaches.
- Read first: `python3 tools/cm6/unit_facts.py ferrum-view --files bidi.ts,cursor.ts,layer.ts,draw-selection.ts,rectangular-selection.ts,dropcursor.ts,scrollpastend.ts`
- Check: `python3 tools/cm6/s1_check.py ferrum-view --group F4 --files bidi.ts,cursor.ts,layer.ts,draw-selection.ts,rectangular-selection.ts,dropcursor.ts,scrollpastend.ts`

## F5: gutters, panels, dialogs

**Redoes:** none
Files (`mirrors/cm6/view/src/`): `gutter.ts`, `panel.ts`, `dialog.ts`. 46 rows, 88 units; owed: the 22 with a direct
DOM read.
- Read first: `python3 tools/cm6/unit_facts.py ferrum-view --files gutter.ts,panel.ts,dialog.ts`
- Check: `python3 tools/cm6/s1_check.py ferrum-view --group F5 --files gutter.ts,panel.ts,dialog.ts`
