# spec-auditor card: ferrum-view, S2 (@codemirror/view 6.44.3, mirror commit a257380)

Your assignment names your chunk, your part (a) or (b), and, for a chunk cut into parts, the files of your part.
Everything you need is here; `docs/workflow/specification.md` §5–§6 is the method behind it and
`docs/parity/ferrum-view/plan.md` "S2: the chunks" the procedure, for when this card is not enough.

Run probes from the repository root: `npx tsx --tsconfig .harness/view/tsconfig.json <file>.ts` (a `.mts` file for top-level
`await`). Import cm6 as `"@codemirror/view"` and `"@codemirror/state"`, helpers as `"@harness/lib"` (`rng`, `capture`,
`encode`, `fixtureWriter`: `tools/cm6/oracle-lib.ts`), the language as `"@harness/program"`, the browser runner as
`"@harness/browser"` (`tools/cm6/browser.ts`, its header) and the page's ops as `"@harness/page"` (`tools/cm6/page.ts`).
A probe that needs a document runs in the page with `npx tsx --tsconfig .harness/view/tsconfig.json
tools/cm6/page_probe.ts <probe file> [linux|mac|windows]` (its header says what a page probe is); write no runner of your own.
Consumer packages to grep for values: every `mirrors/cm6/*/src/` that uses the item (`language`, `commands`, `search`,
`autocomplete`, `lint`, `merge` first).
Your working files go in the directory the session names to you at your start (`.scratch/spec-auditor/<your id>/`).
Every probe behind a value you record is committed under `docs/parity/ferrum-view/oracle/cm6/<chunk>/`, never only in
that directory. No commit: the orchestrator merges.

## S2 (a): behaviors, every (a) run

Write only, for your chunk `<c>`: `docs/parity/ferrum-view/raw/<c>-behaviors.jsonl`, `raw/<c>-tests.jsonl`,
`raw/<c>-throws.jsonl`, `raw/<c>-contracts.jsonl`, `raw/<c>-skeleton.jsonl`, `raw/<c>-questions.jsonl`,
`raw/<c>.progress`, and probes under `oracle/cm6/<c>/probe-*.ts`. A later part appends to the files the earlier part
wrote and keeps their ids.

**Start** with the two printers, their output sent to your working directory, and read them before the source:
- `python3 tools/chunk_checks.py ferrum-view <c> --scope`: your units by file, then the units no row of your chunk
  reaches (called from another chunk or through a callback); their behaviors are yours too.
- `python3 tools/cm6/unit_facts.py ferrum-view --files <your files>`: per row its own units and DOM reads, per unit its
  lines, DOM reads and branch skeleton (kind and line).

Your items: the rows of `docs/parity/ferrum-view/raw/inventory.jsonl` with your `chunk` whose `disposition` is not
`DROP` (in your part's files when you have a part), each with its `does`, `platform` and `reason`; your units are the
scope's. A unit of a file kept in part carries its own `disposition` and `reason` in `raw/units.jsonl`: `DROP` units are
out of scope, and their branches are nobody's. The rows of `raw/decisions.jsonl` and `raw/improvements.jsonl` whose
`items` or `item_id` are yours bind your behaviors: a `reproduce` row means cm6's result is the behavior, whatever it
looks like.

**For every item and unit you own:**
1. **Read** the whole function and every helper it calls, transitively, in this package and in `@codemirror/state`.
   The code wins over any comment.
2. **Behaviors** `B1…Bn`, one per branch, guard, early return, edge case and side effect: the input class, the
   observable result (a value returned, a decoration set, a transaction or effect dispatched, a measurement requested
   and what is done with its answer, a DOM node built where the item's disposition keeps it), cm6 `file:line` with the
   symbol, the cm6 tests that cover it or `none`. Consider: the return value, including "did nothing"; the resulting
   decorations (ranges, sides, `inclusive`, `block`, `point`, widget identity and `eq`); heights and the viewport;
   the configuration consulted; boundaries (empty document, document start and end, empty line, last line without a
   break, the viewport's edges in a document taller than the editor); text semantics (position unit, surrogate pairs,
   grapheme clusters, CRLF, lone CR, U+2028, tabs, RTL and mixed lines); line wrapping on and off; replaced ranges,
   inline and block widgets; the platform where a branch reads it; identity (does a caller compare with `===`?).
   An example in a row (a value, a count of updates, a scroll that reaches a branch) is the output of a probe that sets
   up only what the example states, cited by its file and case; what one probe collects across several steps is not
   one step's result (Q36).
3. **Every branch entry the printer lists for a unit in scope** is named by one of your behaviors whose `cm6` cites the
   entry's line or a range of at most 3 lines holding it, or by a line of `raw/<c>-skeleton.jsonl` that says why the
   entry chooses no observable result of its own (both sides give one result; one side is reached only by input D12
   excludes; the entry only guards a DOM read the disposition drops). Every unit in scope with no branch is cited by a
   behavior or by that file. A `cm6` citing a whole function names no branch in it. This join is how you know a
   behavior is missing.
4. **Consumer values**: the constants and ranges the consumer packages pass to the item (decoration sides ±1e8…±6e8,
   precedence levels, `estimatedHeight` values, large positions), in the behaviors.
5. **Cost class** as cm6 implements it: O(1), O(log n), local to a line, range or viewport, or linear in the document;
   and what cm6 avoids (materializing the document, measuring off-screen lines).
6. **Hazards**, with `file:line`: object identity (`===`, `Map`/`WeakMap` keys) for equality or change detection;
   lazily cached values; re-entrant access during an update or a measure; mutation of shared objects; exceptions and
   their messages; `undefined`, `null`, `NaN`; JS numbers (fractional pixels, `-1` sentinels, `1e9` sides);
   iteration order and sort stability; UTF-16 string operations and regexes; module-level state and `Date.now()`;
   prototype dispatch, `instanceof`, duck typing, optional fields with defaults; closures capturing mutable state.
7. **Stack notes**: each mechanism that exists because of cm6's stack (one JavaScript thread, garbage collection, UTF-16
   strings, the browser owning layout, CSS, input and accessibility, DOM size limits, bundle size, backward
   compatibility) rather than the editor's need: the mechanism, the evidence (a code comment,
   `mirrors/cm6/view/CHANGELOG.md`, the code's structure), the editor need underneath. `none found` when there is none.
8. **Contract questions** for a `CONTRACT` item or unit: the question in cm6 terms ("`heightForGap` asks the line
   height and the character width"), what the logic does with each answer, and the smallest fake that reproduces cm6's
   tests. The fake is built from `docs/parity/ferrum-view/oracle/cm6/metrics.json` (advances 0, 8 or 16 px by Unicode
   class, line height and character width as the page measures them).
9. **Throws**: each throw cm6 reaches from your units, with its condition, what it protects, whether a caller can
   check it first, and which interpolated values are positions, offsets or lengths and on what text.

**For every test case of your chunk's test files** (the rows of `raw/tests.jsonl` whose `file` is one of them):
`scenario`, `expected`, `behaviors` it covers, `class` with `class_reason` (`LOGIC-ONLY`; `NEEDS LAYOUT` with the
fake's parameters; `DOM-ONLY` with the semantic it pins down), `port_notes` (helpers with their exact parsing and
assertion rules at their first use, values that change under D1, loops and randomness). A test that looks wrong is
recorded as found, with a question. No row for a behavior no cm6 test covers: its fixtures will cover it.

**Decisions in force**: `.claude/rules/decisions.md` (D1 positions in UTF-8 bytes, D2 the line tree, D6 immutable
`Send + Sync` values, D11 cm6 as the floor, D12 input excluded by type, D13 errors as panics, D14 Rust forms of
JavaScript shapes, D15 `@internal` members, D16 improvements, D17 the integer domain, D7 style, D8 input: confirmed by
the maintainer, what they release in `docs/decisions/ferrum-view.md` "S1 dispositions (5)");
`.claude/rules/rust-naming-decisions.md` for names; `docs/parity/ferrum-state/design.md` for the values the view passes
to the state. Open: D4 (how the core asks a surface for geometry, where bidi order is computed): write facts it rests on,
never a design.

**Schemas** (one JSON object per line; ids stable once written):
- `raw/<c>-behaviors.jsonl`: `id, item_id, text, cm6, hazards[], stack[], consumer_values[], cost, cm6_tests[],
  fixtures[], golden_note`. `id` `view.<item>.B<n>` (the inventory `item`), and `view.<item>.<c>.B<n>` for an item whose
  inventory `chunk` is not `<c>` (a unit of your scope that another chunk's item reaches: ids are one space across the
  crate, and the other chunk's run cannot see yours; the check fails an id without it, Q34); `item_id` the inventory id; `cm6`
  `mirrors/cm6/view/src/<file>:<line>[-<line>] (<symbol>)`, several separated by `; `, the line or narrow range the
  join reads; `fixtures` `[]` and `golden_note` `null` (the (b) run fills one of them). A behavior missing here is
  missing from Ferrum; a `cm6` citing too wide a range fails the join.
- `raw/<c>-skeleton.jsonl`: `file, line, kind, note`, `kind` as the printer gives it.
- `raw/<c>-tests.jsonl`: the rows of `raw/tests.jsonl` for your test files, same `id, file, line, describe, name,
  generated`, with `scenario, expected, behaviors[], class, class_reason, port_notes` filled.
- `raw/<c>-throws.jsonl`: `cm6, kind, error, condition, protects, checkable, public_entry, behaviors[], fixtures[],
  tests[], positions` (`fixtures` `[]` for the (b) run).
- `raw/<c>-contracts.jsonl`: `item_id, question, logic, fake`.
- `raw/<c>.progress`: `done: [ids]`, `remaining: [ids]`, after each item.

**Questions**: each question cm6's code does not settle goes in `raw/<c>-questions.jsonl` in the shape of `CLAUDE.md`
"Raising a question": `{id, item_id, problem, found[], open_because, bears_on[], blocks, raised_by}`, `id`
`<c>-q<n>`; no options, no recommendation. The crate's open questions are in `docs/parity/ferrum-view/questions.md`:
add new facts to one only as a new question citing it. A disposition you doubt is a question, not a reading of your own.

**Before you report**: `python3 tools/chunk_checks.py ferrum-view <c> --no-text` (with `--files <your part's files>`
for a part that is not the last) passes. Give its first line.

**Final report**: counts per file (behaviors, skeleton lines, test rows, throws, contract rows, questions),
unfinished ids or `none`, the five findings that most bear on the (b) run or the design, with ids, the check's line;
then the two lines of `CLAUDE.md` "Reporting from a card".

## S2 (b): fixtures, every (b) run

Write only, for your chunk `<c>`: `docs/parity/ferrum-view/oracle/cm6/<c>/` (`interp.ts`, your generators, probes),
`fixtures/<c>.jsonl`, `raw/<c>-positions.jsonl`, `raw/<c>.progress` (`done`, `remaining` behavior ids, after each
behavior), and in `raw/<c>-behaviors.jsonl` and `raw/<c>-throws.jsonl` only the fields `fixtures` and `golden_note`, but
for a row whose `text` your fixtures disprove: correct its `text` to what they show, and add to the row
`corrected: [{"was": <the old text>, "fixtures": [<ids that show it>], "why": <one line>}]`, listed in your report (S4's
matcher reads every corrected row, Q36). `oracle/cm6/order.json` is the orchestrator's: it names your generators, which
`spec_check` runs in that order. A later part extends the `interp.ts` the earlier part wrote and appends to its files.

**Read first**, in this order: the headers of `tools/cm6/program.ts` (the one language: steps, expressions, `out`,
the language's ops, kinds, ops between steps), `tools/cm6/page.ts` (the browser ops your `interp.ts` registers with
`browserOps(lang)` and names in its header: `clock.advance`, `input.*`) and `tools/cm6/browser.ts` (the page, the clock,
platforms); then your chunk's behaviors file and the (a) run's report the orchestrator gives you. A chunk of
ferrum-state written the same way, for the shape of an `interp.ts` and a generator: `docs/parity/ferrum-state/oracle/cm6/text/`.

**The runner.** Your chunk runs in the page (`order.json` `engines`): a generator opens
`const b = await openBrowser({crate: "ferrum-view", chunk: "<c>"})`, puts `engine: await b.stamp(<platform>)` in
each input, writes `fixtureWriter(...)(item_id, behaviors, input, b.run(input))` without `await`, so that its programs
run on several pages at once (the writer keeps the order), and ends with `await b.close()`, which waits for them. A
program that may not end runs as `b.run(input, ms)` and records `{"timeout": ms}` when the page stops it (property 10).
Every program runs in a fresh document and JavaScript realm (property 9): module state (the bidi arrays, plugins
and facets defined at module level) starts as a page load leaves it, so an output depends on its own program
alone; a state that needs several steps is built by the steps of one program. Time moves only by `clock.advance`;
input only by the `input.*` ops; the platform by the input's top-level `platform` (`linux` when absent). Geometry is a
function of the text: `tools/cm6/browser/ferrum-test.ttf` gives advances 0, 8 or 16 px by code point
(`tools/cm6/browser/font-classes.json`), and `docs/parity/ferrum-view/oracle/cm6/metrics.json` the line height and
character width the page measures.

**For every behavior** of your chunk (and your part's files), as `docs/workflow/specification.md` §5 item 3 says:
fixtures that a generator writes by running the program through your `interp.ts`, never by hand; an op per cm6
entry point with its kinds (`api`, `internal`, `identity`, `callbacks`, `harness`) and its arguments as data; every
number that is a position, offset or length passing between the program and cm6, results and callback arguments
included, marked in the op's header line and given its row of `raw/<c>-positions.jsonl` (`chunk, op, where, field,
text, source, evidence, note`: the schema of `docs/workflow/specification.md` §4) when you write the op; the text
classes of `docs/workflow/specification.md` §5 item 3 for each behavior whose result is measured on text; the dimensions this package turns on (left
to right, right to left and mixed lines; wrapping on and off; replaced ranges, inline and block widgets; tabs; the
viewport's edges in a document taller than the editor; the platform where a branch reads it) where the behavior's
result turns on them; the consumer values the behavior lists. A behavior no program can reach in the page gets
`golden_note` with the reason, and stays without fixtures. Each throw of `raw/<c>-throws.jsonl` gets the fixtures
that reach it. Generators draw from `rng` of `"@harness/lib"` (reseeded by `ORACLE_SEED_SALT`) and state in their
header the seed, the count and the checklist of `docs/workflow/specification.md` §5 item 5.

**Before you report**: `python3 tools/spec_check.py ferrum-view --chunk <c>` passes (it regenerates your fixtures
byte for byte, replays them with every key read recorded, runs the skeleton join and the text classes). The text
classes check matches numbers by value: a behavior it flags gets an astral fixture even when you judge the match a
coincidence (a count equal to a position); list those behaviors with the fixtures you added for them (Q30). Give the
check's last ten lines.

**Final report**: counts (ops by kind, generators, fixtures, behaviors with fixtures, with `golden_note`, positions
rows), the behaviors flagged by coincidence with their fixtures, the time per program the check printed, the five
findings that most bear on the design or the pilot review, with ids; then the two lines of `CLAUDE.md` "Reporting
from a card".

## view (a)

**Redoes:** none

Files: `editorview.ts` but the members other chunks own (construction, `dispatch`, `update`, `setState`,
configuration, the facets it declares, `Rect`), `dom.ts` `flattenRect` and `scrollRectIntoView`, `index.ts` (31 rows,
39 units, 217 branch entries). No cm6 test file. Decisions: `view.cm6.062.d1` (Q4, an update listener that panics in
`update`), `view.cm6.072.d1` (Q6, `cursorScrollMargin`). Register rows on your items: `view.imp.003`, `view.imp.005`
(candidates), `view.imp.002` (in part).

## layer (b)

**Redoes:** none

<!-- refs:planned docs/parity/ferrum-view/fixtures/layer.jsonl docs/parity/ferrum-view/raw/layer-positions.jsonl -->

Files: `layer.ts`, `draw-selection.ts`, `scrollpastend.ts`. Your interpreter is
`docs/parity/ferrum-view/oracle/cm6/layer/interp.ts` and your generator
`docs/parity/ferrum-view/oracle/cm6/layer/gen.ts` (`order.json` names it). The (a) run's page probes under
`docs/parity/ferrum-view/oracle/cm6/layer/` give the inputs that reach each behavior; they are not generators. Its iOS
branches were probed through `probe-ios-shim.ts`, which makes cm6's `browser.ts` read `ios`: the runner has no iOS page,
so a behavior reached only there gets a `golden_note` that names that probe and its case. Pieces of width 0 and of
negative height are cm6's output (`view.rectanglesForRange.B8`, `B11`; layer-q2): record them as they come. Results in
a scrolled editor turn on layer-q1 (`view.rectanglesForRange.B9`), and in a CSS-scaled editor on layer-q3: give each
its fixtures, scrolled and unscrolled, scaled and not.

## tooltip (b)

**Redoes:** none

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/tooltip/gen.ts docs/parity/ferrum-view/fixtures/tooltip.jsonl docs/parity/ferrum-view/raw/tooltip-positions.jsonl -->

Files: `tooltip.ts` with its hover units, `dom.ts` `clipMargins`. Your interpreter is
`docs/parity/ferrum-view/oracle/cm6/tooltip/interp.ts` and your generator
`docs/parity/ferrum-view/oracle/cm6/tooltip/gen.ts` (`order.json` names it). The (a) run's page probes under
`docs/parity/ferrum-view/oracle/cm6/tooltip/` give the inputs that reach each behavior; they are not generators. Hover
runs on the `input.*` ops and time on `clock.advance` (`tools/cm6/page.ts`). A hover position past the document's end
throws in the hover field's update and is caught in the measure (`view.hoverTooltip.B6`, `view.tooltipPlugin.readMeasure.B2`):
each gets its fixtures. The hover side on astral text (tooltip-q1) and on a right-to-left line after the first
(tooltip-q4) get fixtures of each.

## view (b)

**Redoes:** none

<!-- refs:planned docs/parity/ferrum-view/raw/view-positions.jsonl -->

Files: `editorview.ts` but the members other chunks own, `dom.ts` `flattenRect` and `scrollRectIntoView`, `index.ts`.
Your interpreter is `docs/parity/ferrum-view/oracle/cm6/view/interp.ts` and your generator
`docs/parity/ferrum-view/oracle/cm6/view/gen.ts` (`order.json` names it). The (a) run's page probes
`probe-editorview-a.ts` to `-d.ts` under `docs/parity/ferrum-view/oracle/cm6/view/` give the inputs that reach each
behavior; they are not generators. A negative scroll target breaks the view for good (`docs/parity/ferrum-view/raw/view-throws.jsonl`, the
`mirrors/cm6/view/src/tile.ts:259` row): a program that reaches it ends there, and the next program runs in a fresh document (property 9).
The measure's round limit (`view.EditorView.measure.B9`, view-q3) and the phrases change handled by `setState`
(`view.EditorView.update.B9`) get fixtures of each.

## extension (b)

**Redoes:** none

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/extension/gen.ts docs/parity/ferrum-view/oracle/cm6/extension/interp.ts docs/parity/ferrum-view/fixtures/extension.jsonl docs/parity/ferrum-view/raw/extension-positions.jsonl -->

Files: `extension.ts`, `keymap.ts`, `browser.ts`. Your interpreter is
`docs/parity/ferrum-view/oracle/cm6/extension/interp.ts` and your generator
`docs/parity/ferrum-view/oracle/cm6/extension/gen.ts` (`order.json` names it). The (a) runs' probes under
`docs/parity/ferrum-view/oracle/cm6/extension/` give the inputs that reach each behavior; they are not generators. The
keymap's results turn on the platform (`probe-page-keymap.ts` ran on linux, mac and windows): each behavior whose
result turns on it gets a fixture on each platform where it differs. A crash in a plugin or listener is observed through
an `exceptionSink` the program installs (`view.logException.B1` to `B3`).

## motion (a), part 1

**Redoes:** none

Files: `bidi.ts` (26 units); part 2 (`cursor.ts`, the `EditorView` members of motion, coordinates and direction) runs
after you and appends to your files. Test file: `mirrors/cm6/view/test/webtest-bidi.ts` (136 cases, most generated by
loops: its rows in `docs/parity/ferrum-view/raw/tests.jsonl` say `generated`; record each loop's rule in `port_notes`).
Your check: `python3 tools/chunk_checks.py ferrum-view motion --no-text --files bidi.ts`. Decisions:
`view.cm6.044.d1` (Q5, the trivial order), `view.cm6.044.d2` (Q15, the analysis's state between analyses),
`view.cm6.044.d3` (Q16, rule W5 across an isolate's start), `view.cm6.044.d4` (Q20, cm6's reduced UAX #9). Register
rows: `view.imp.004`, `view.imp.013` (candidates), `view.imp.009` (scheduled). The `extension` chunk's
`raw/extension-questions.jsonl` extension-q1 reads isolates with the same `charType` table.

## motion (a), part 2

**Redoes:** none

Files: `cursor.ts` (22 units), the `EditorView` members of motion, coordinates and direction (15 units of
`editorview.ts`); part 1 wrote `bidi.ts`'s behaviors: append to its files and keep their ids, and read its behaviors
where your units call `bidi.ts`. Test files: `mirrors/cm6/view/test/webtest-coords.ts` (31 cases),
`mirrors/cm6/view/test/webtest-motion.ts` (2), `mirrors/cm6/view/test/webtest-direction.ts` (2). Your check:
`python3 tools/chunk_checks.py ferrum-view motion --no-text`, on the whole chunk. Decision: `view.cm6.035.d1` (Q17,
`posAtCoords`' estimate outside the viewport). Register row: `view.imp.010` (scheduled).

## gutter (a)

**Redoes:** none

Files: `gutter.ts`, `panel.ts`, `dialog.ts`, and `PanelGroup.syncClasses` (41 rows, 88 units, 197 branch entries). No
cm6 test file. Decisions: `view.cm6.245.d1` (Q23, `PanelGroup.syncClasses` on a caller's panel container),
`view.cm6.251.d1` (Q21, a panel's lifecycle), `view.cm6.265.d1` (Q22, the spacer's last marker gets no `destroy`).
Register rows: `view.imp.014`, `view.imp.015`, `view.imp.016` (candidates). The class rows of gutters and dialogs are
`render`'s (D7): not yours.
