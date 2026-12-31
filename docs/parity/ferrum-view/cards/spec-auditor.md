# spec-auditor card: ferrum-view, S5's runs ordered (@codemirror/view 6.44.3, mirror commit a257380)

Your assignment is the section *What a surface reports*, ordered by the interval review between S5 calls 17 and 18 (`docs/parity/ferrum-view/plan.md`, "S5: the calls", its paragraph "Runs ordered"). The section "Fixtures"
and the section "Rows" hold what you write. Everything you need is here; `docs/workflow/specification.md` §5, §6 and §8
is the method behind it, for when this card is not enough.

Run probes from the repository root: `npx tsx --tsconfig .harness/view/tsconfig.json <file>.ts` (a `.mts` file for top-level
`await`). Import cm6 as `"@codemirror/view"` and `"@codemirror/state"`, helpers as `"@harness/lib"` (`rng`, `capture`,
`encode`, `fixtureWriter`: `tools/cm6/oracle-lib.ts`), the language as `"@harness/program"`, the browser runner as
`"@harness/browser"` (`tools/cm6/browser.ts`, its header) and the page's ops as `"@harness/page"` (`tools/cm6/page.ts`).
A probe that needs a document runs in the page with `npx tsx --tsconfig .harness/view/tsconfig.json
tools/cm6/page_probe.ts <probe file> [linux|mac|windows]` (its header says what a page probe is); write no runner of your own.
Your working files go in the directory the session names to you at your start (`.scratch/spec-auditor/<your id>/`).
Every probe behind a value you record is committed under `docs/parity/ferrum-view/oracle/cm6/<chunk>/`, never only in
that directory. No commit: the orchestrator merges.

## Rows: the forms every run writes

**Another chunk's row.** You write only your section's chunks' files. Where a run of cm6 shows a row of another chunk wrong, write nothing about it in any row, yours included (a hazard restating it goes stale when that row is corrected): settle your own work with your fixture and name in your report the row, the fixture or probe case, and what it shows; the orchestrator gives the correction to a run of its own (`docs/workflow/specification.md` §8 item 2).

**Decisions in force**: `.claude/rules/decisions.md` (D1 positions in UTF-8 bytes, D2 the line tree, D6 immutable
`Send + Sync` values, D11 cm6 as the floor, D12 input excluded by type, D13 errors as panics, D14 Rust forms of
JavaScript shapes, D15 `@internal` members, D16 improvements, D17 the integer domain, D7 style, D8 input: confirmed by
the maintainer, what they release in `docs/decisions/ferrum-view.md` "S1 dispositions (5)");
`.claude/rules/rust-naming-decisions.md` for names; `docs/parity/ferrum-state/design.md` for the values the view passes
to the state. D4 (how the core asks a surface for geometry, where bidi order is computed) is
`docs/parity/ferrum-view/design.md` §3; D8's form is its §4.

**Schemas.** The chunk files are joined: every chunk's rows are in one file under `docs/parity/ferrum-view/raw/`, each
with its `chunk`, and every run of this card edits these files in place, its own chunks' rows only (one run at a time).
One JSON object per line; ids stable once written; a row keeps its place in its file.
- `raw/behaviors.jsonl`: `id, item_id, text, cm6, hazards[], stack[], consumer_values[], cost, fixtures[],
  golden_note, chunk` (no `cm6_tests`: the test rows hold the relation). `id` `view.<item>.B<n>` (the inventory `item`,
  `n` after the item's last), and `view.<item>.<c>.B<n>` for an item whose inventory `chunk` is not `<c>` (a unit of
  your scope that another chunk's item reaches; the check fails an id without it, Q34); `item_id` the inventory id;
  `cm6` `mirrors/cm6/view/src/<file>:<line>[-<line>] (<symbol>)`, several separated by `; `, the line or narrow range
  the join reads; `fixtures` and `golden_note`, one of them filled. A behavior missing here is missing from Ferrum; a
  `cm6` citing too wide a range fails the join. A row whose `text` a run shows wrong or narrower than its input class
  gets that field corrected and `corrected: [{"was": <the old text>, "fixtures": [<ids that show it>], "why": <one
  line>}]` appended to (a row that has one keeps its entries). A text that states, as if it happened, the effect of a
  branch its `golden_note` says no input reaches is corrected to the code's condition, with `fixtures: []` and a `why`
  that names the note's site (Q181).
- `raw/tests.jsonl`: `id, file, line, describe, name, generated, scenario, expected, behaviors[], class, class_reason,
  port_notes, chunk`.
- `raw/throws.jsonl`: `cm6, kind, error, condition, protects, checkable, public_entry, behaviors[], fixtures[],
  tests[], positions, chunk`; a corrected `error` or `condition` takes `corrected` as a behavior does, `was` an object
  of each field changed with its old value.
- `raw/contracts.jsonl`: `item_id` (an inventory id, or null when no single row owns the question), `units`
  (`<file>:<line> <symbol>` as `tools/cm6/unit_facts.py` prints them, for example
  `mirrors/cm6/view/src/dropcursor.ts:42 drawDropCursor.readPos`), `question`, `logic`, `fake`, `chunk`, and on some
  rows `via` (each unit the row's reach passes through in code Ferrum does not port, `<file>:<line> <symbol>`), `kept`
  and `corrected` (as a throws row's). A row's key `contracts:<chunk>:<n>` is its place among its chunk's rows in this
  file, and S4 item 3's outcome rows name rows by it: never add, remove or move a row.
- `raw/positions.jsonl`: `chunk, op, where, field, text, source, evidence, note` (the "Fixtures" section).
- `raw/inventory.jsonl`, your chunks' rows: only `does`, `platform`, `used_by` (S1's additions to the checker's list
  `raw/used_by.jsonl`, each `"<package>: <file>:<line> (<enclosing item>), <how found>"`) and `used_by_note`; never
  `disposition` or `reason`, the consultant's.
- `raw/units.jsonl`: `logic` only, of the units your section names.

**Questions**: each question cm6's code does not settle goes in `raw/<c>-questions.jsonl`, a new file of your chunk,
in the shape of `CLAUDE.md` "Raising a question": `{id, item_id, problem, found[], open_because, bears_on[], blocks,
raised_by}`, `id` `<c>-q<n>` after the chunk's last id (your section gives it); no options, no recommendation. The
crate's open questions are in `docs/parity/ferrum-view/questions.md`: add new facts to one only as a new question citing
it. A disposition or a reason you doubt is a question, not a reading of your own.

## Fixtures: what every fixture and positions row follows

**Read first**, in this order: the headers of `tools/cm6/program.ts` (the one language: steps, expressions, `out`,
the language's ops, kinds, ops between steps), `tools/cm6/page.ts` (the browser ops your `interp.ts` registers with
`browserOps(lang)` and names in its header: `clock.advance`, `input.*`) and `tools/cm6/browser.ts` (the page, the clock,
platforms). A chunk of
ferrum-state written the same way, for the shape of an `interp.ts` and a generator: `docs/parity/ferrum-state/oracle/cm6/text/`.

**The runner.** Your chunk runs in the page (`order.json` `engines`): a generator opens
`const b = await openBrowser({crate: "ferrum-view", chunk: "<c>"})`, puts `engine: await b.stamp(<platform>)` in
each input, writes `fixtureWriter(...)(item_id, behaviors, input, b.run(input))` without `await`, so that its programs
run on several pages at once (the writer keeps the order), and ends with `await b.close()`, which waits for them. A
program that may not end runs as `b.run(input, ms)` and records `{"timeout": ms}` when the page stops it (property 10).
Every program runs in a fresh document and JavaScript realm (property 9): module state (the bidi arrays, plugins
and facets defined at module level) starts as a page load leaves it, so an output depends on its own program
alone; a state that needs several steps is built by the steps of one program. `spec_check` also imports your `interp.ts` in Node, outside any page (`tools/cm6/replay.ts`): a browser global such as `KeyboardEvent` or `document` is read inside an op when it runs, never at module level. Time moves only by `clock.advance`;
input only by the `input.*` ops; the platform by the input's top-level `platform` (`linux` when absent). Geometry is a
function of the text: `tools/cm6/browser/ferrum-test.ttf` gives advances 0, 8 or 16 px by code point
(`tools/cm6/browser/font-classes.json`), and `docs/parity/ferrum-view/oracle/cm6/metrics.json` the line height and
character width the page measures.

**For every behavior** you add or whose fixtures you add, as `docs/workflow/specification.md` §5 item 3 says:
fixtures that a generator writes by running the program through your `interp.ts`, never by hand; an op per cm6
entry point with its kinds (`api`, `internal`, `identity`, `callbacks`, `harness`) and its arguments as data; every
number that is a position, offset or length passing between the program and cm6, results and callback arguments
included, marked in the op's header line and given its row of `raw/positions.jsonl` (`chunk, op, where, field,
text, source, evidence, note`: the schema of `docs/workflow/specification.md` §4) when you write the op. A number cm6
passes to a function your op makes (or that the function reads from what cm6 passes it) is `where` "callback", with
that op as `op`; the function records it through `p.passed(op, value)` (`tools/cm6/program.ts`), as
`log?.push(["lineMarker", ...p.passed("fn.lineMarker", [line.from, line.to]), line.top])`, so that the text classes
check sees it (M114). A position reaches the output as a number, never inside a string you build from it. The text
classes of `docs/workflow/specification.md` §5 item 3 for each behavior whose result is measured on text (a behavior
whose every position is 0, as in an empty document, gets an `astral_note` on its row saying why, never a fixture shaped to
carry an astral character; `spec_check` accepts the note only where every position its fixtures return is 0); the dimensions this package turns on (left
to right, right to left and mixed lines; wrapping on and off; replaced ranges, inline and block widgets; tabs; the
viewport's edges in a document taller than the editor; the platform where a branch reads it) where the behavior's
result turns on them; the consumer values the behavior lists. A behavior no program can reach in the page gets
`golden_note` with the reason, and stays without fixtures; one whose fixtures reach some of its branches keeps them, and its
`golden_note` names each branch they leave unreached as `` `<file>:<line>` `` and why no run reaches it. A platform or
a page state cm6 reads is set by the runner, not a reason (`docs/workflow/specification.md` §5 item 3). Each throw of your chunk in `raw/throws.jsonl` gets the fixtures
that reach it. A key of a program's `input` that the chunk's interpreter does not read (`variant` in `tooltip`) fails the whole `spec_check` and not `--no-run`: a name goes in `case`. Generators draw from `rng` of `"@harness/lib"` (reseeded by `ORACLE_SEED_SALT`) and state in their
header the seed, the count and the checklist of `docs/workflow/specification.md` §5 item 5.

## what a surface reports: input, heights

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/input/gen-fix-7.ts docs/parity/ferrum-view/oracle/cm6/heights/gen-s5-3.ts docs/parity/ferrum-view/raw/input-questions.jsonl docs/parity/ferrum-view/raw/heights-questions.jsonl -->

**Redoes:** none

**Write:** `docs/parity/ferrum-view/raw/units.jsonl`, `docs/parity/ferrum-view/raw/behaviors.jsonl`, `docs/parity/ferrum-view/raw/contracts.jsonl`, `docs/parity/ferrum-view/raw/positions.jsonl`, `docs/parity/ferrum-view/raw/input-skeleton.jsonl`, `docs/parity/ferrum-view/raw/heights-skeleton.jsonl`, `docs/parity/ferrum-view/raw/input-mutants.jsonl`, `docs/parity/ferrum-view/raw/heights-mutants.jsonl`, `docs/parity/ferrum-view/raw/tests.jsonl` (the rows the items name), `docs/parity/ferrum-view/fixtures/input.jsonl`, `docs/parity/ferrum-view/fixtures/heights.jsonl`, `docs/parity/ferrum-view/oracle/cm6/input/`, `docs/parity/ferrum-view/oracle/cm6/heights/` and the lines `input` and `heights` of `docs/parity/ferrum-view/oracle/cm6/order.json`.

**What it is for.** The surface tells the core that the editor or the window changed size, that something scrolled, that the text came into view, that a printing started or ended; the core
decides what follows (`docs/parity/ferrum-view/design.md` §3.2, "What the surface reports without being asked"; read §3.2 first). In cm6 those rules are in `DOMObserver`
(`mirrors/cm6/view/src/domobserver.ts:63-169`), `getScale` (`mirrors/cm6/view/src/dom.ts:126-132`) and `inWindow` (`mirrors/cm6/view/src/viewstate.ts:39-43`), and the specification left them out as a browser's work: no behavior states them and no
fixture holds them. A Ferrum without them passes every check, and does not lay its text out again when its pane changes width. Why: `docs/decisions/ferrum-view.md` "2026-12-31 · Between S5 calls 17 and 18 (5)".

1. **The units**, in `raw/units.jsonl`. `getScale` and `inWindow` go from `DROP` to `CONTRACT` with `chunk` `heights`; `DOMObserver.onScrollChanged`, `DOMObserver.onScroll`, `DOMObserver.onResize` and `DOMObserver.onPrint`
   (`domobserver.ts:139`, `:144`, `:154`, `:161`) to `CONTRACT` with `chunk` `input`. Each `reason` names the answer or the report of `design.md` §3 it depends on. `DOMObserver.constructor` (`:63`) stays `DROP`, and its reason says that the rules of
   `:111-113` and `:120-133` are the core's and names the behaviors that state them. The consultant ordered these; no other `disposition` or `reason` is yours. The behaviors that say one of the six is `DROP`, or that the surface gives the scale, say
   what the core computes from which answer, with `corrected`: `view.ViewState.measure.B10`, `view.ViewState.measure.B21`, `view.EditorView.scaleX.B1`, and what a search of `raw/behaviors.jsonl` for the six names finds.
2. **`getScale` and `inWindow`** (`heights`): behaviors, skeleton lines, and fixtures with these properties: on each axis, a ratio just inside and just outside each end of `(0.995, 1.005)` where the sizes differ by 1 px or more, and sizes that
   differ by just under and just over 1 px where the ratio is outside; an editor whose box only touches each edge of the window, and one that enters it by less than a pixel.
3. **The reports** (`input`), under item `view.cm6.001`, ids `view.EditorView.input.B<n>` from `B1`: behaviors, skeleton lines and fixtures on the runner's clock, each reading whether and when a measure ran and whether the `scroll` handlers did. The scroller's size changed at 74, 75
   and 76 ms after an update with transactions, after an update with none, and the same change made by the window (`page.resize`); a second change while the 50 ms timer waits, and one after it fired; a scroll of the scroller, of a
   container around it and of the window, with the content in the window and out of it, with a `scroll` handler that changes the state; the content leaving the window and coming back, where the view's `inView` already has the new value and
   where it does not; a gap coming into view.
4. **Printing** (`input`, the same item): what `onPrint` does at its start (what the view draws, the measure, a second start before the end) and at its end. The between op `page.media {media}` (`tools/cm6/page.ts`, its header) turns the query of `:109` true with `"print"` and false with `""`. The behavior
   says that the 500 ms are cm6's, and that Ferrum's end is the surface's report (`raw/decisions.jsonl` `view.cm6.001.d1`).
5. **Exchanged heights** (`heights`; `docs/decisions/ferrum-view.md` "2026-12-31 · Between S5 calls 17 and 18 (4)"): two neighbouring lines, each covered whole by a block replace, of unequal heights; a change of decorations exchanges the two heights and changes nothing else; the
   program reads `viewportLineBlocks`, `lineBlockAt` of the second line and `elementAtHeight` inside it after the update, after the measure and after a change of the document. `view.ViewState.update.B4`, whose text says that every height stays, then says that the
   map's total height does and that the Height flag is not set, with its `corrected` field.
6. **The mutants of the six units**: `python3 tools/spec_mutants.py ferrum-view input --ids new --write` and `python3 tools/spec_mutants.py ferrum-view heights --ids new --write`, each mutant killed or with its `equivalent`.
7. **`raw/contracts.jsonl`, the row of `view.cm6.001`** (chunk `view`): it states these rules in its question; it then names the behaviors that state them.
8. **`raw/tests.jsonl`, `webtest-composition#17`**: its `port_notes` still calls the manager's drift state `DROP`; those units are `CORE` in `raw/units.jsonl`, and the drift is not ported by `raw/decisions.jsonl` `view.cm6.055.d9`. Correct that alone.

The generators are two new files: `docs/parity/ferrum-view/oracle/cm6/input/gen-fix-7.ts`, last on the line `input` of `order.json`, ids from `F2072`, and `docs/parity/ferrum-view/oracle/cm6/heights/gen-s5-3.ts`, last on the line `heights`, ids from `F0946`.
An op the fixtures need gets no row in `raw/replay.jsonl`: it is the consultant's, and `spec_check` prints it without failing.

**Before you report**, each passing: `python3 tools/spec_check.py ferrum-view --chunk input`, `python3 tools/spec_check.py ferrum-view --chunk heights`, and item 6's two commands, then `python3 tools/spec_mutants.py ferrum-view input --check` and
`python3 tools/spec_mutants.py ferrum-view heights --check`. A command that may pass ten minutes runs in the background.

**Questions** go in new files, `docs/parity/ferrum-view/raw/input-questions.jsonl` (ids from `input-q47`) and `docs/parity/ferrum-view/raw/heights-questions.jsonl` (ids from `heights-q19`).

**Final report:** for each item the behaviors and fixtures and what each shows; the rules of `design.md` §3.2 that a run shows wrong or narrower than cm6's; a rule no program reaches in the page, and why; the texts corrected; the mutants' outcomes; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".
