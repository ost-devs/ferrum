# spec-auditor card: ferrum-view, S5's runs ordered (@codemirror/view 6.44.3, mirror commit a257380)

Your assignment is the section *The window's rule*, ordered by the call between S5 calls 17 and 18 (`docs/parity/ferrum-view/plan.md`, "S5: the calls", its paragraph "Runs ordered"). The section "Fixtures"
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

## the window's rule: input

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/input/gen-fix-6.ts docs/parity/ferrum-view/raw/input-questions.jsonl -->

**Redoes:** none

**Write:** `docs/parity/ferrum-view/raw/behaviors.jsonl`, `docs/parity/ferrum-view/raw/positions.jsonl`, `docs/parity/ferrum-view/raw/tests.jsonl`, `docs/parity/ferrum-view/raw/input-mutants.jsonl` (your chunk's rows of each), `docs/parity/ferrum-view/fixtures/input.jsonl`, `docs/parity/ferrum-view/oracle/cm6/input/` and the line `input` of `docs/parity/ferrum-view/oracle/cm6/order.json`.

**What it is for.** The platform's input method keeps its own copy of a slice of the document around the cursor (the window), and names every place as an
offset in it. cm6's `EditContextManager` (`mirrors/cm6/view/src/domobserver.ts:552-781`) can leave that copy different from the document, and the next typed text
then lands in a wrong place. Ferrum may not: its rule is `docs/parity/ferrum-view/design.md` §4.8, "The platform's copy is the window" to "The marked text"
(read them first), decided in `docs/decisions/ferrum-view.md` "2026-12-31 · Between S5 calls 17 and 18". Your fixtures hold the cases of the rule that no fixture
reaches yet. Each output is cm6's as it runs, unpatched: what Ferrum gives instead is made from your programs afterwards, by a patch, and is not yours to write.

1. **The fixtures**, by a new generator `docs/parity/ferrum-view/oracle/cm6/input/gen-fix-6.ts`, last on the line `input` of `order.json`, ids from `F1924`, on the `android`
   platform. A program for each property:
   - a text typed over a selection whose anchor lies before the window, and one whose anchor lies after it, both refused, once by a read-only state and once by a filter;
   - in a selection whose anchor lies outside the window, a text update that changes neither text nor selection, and then a text typed over the selection;
   - the period rewritten to a space (`mirrors/cm6/view/src/domobserver.ts:606-609`: the content attribute `autocorrect` is `off`), and then a character;
   - a composition of at least two steps by `input.compose`, four times: a program deletes the marked text whole between two steps; it deletes the marked text's first character together
     with the one before it; it inserts exactly at the marked text's start; it replaces the whole document.

   After every stage a program records, in one record, `context` (`ec.read` with the fields `window`, `text`, `selection` and `pending`) and `selection` (`view.selection`), as
   `docs/parity/ferrum-view/oracle/cm6/input/gen-fix-5.ts` does: `docs/parity/ferrum-view/oracle/ferrum-page/window.py` finds a record by those two names. The ops are in the header of
   `docs/parity/ferrum-view/oracle/cm6/input/interp.ts`. Eight programs with most of these properties, tried on a model of the page and not in Chrome, are in
   `.scratch/consultant/ad523fce213891659/extra.jsonl`, for a start. The text classes of "Fixtures" hold here as everywhere.
2. **Their behaviors**, of item `view.cm6.055`: each case is stated by a behavior of `raw/behaviors.jsonl` that exists, which then names your fixture, or by a new one
   (`view.EditContextManager.<unit>.B<n>`, `n` after the unit's last). A text your fixture shows wrong or narrower than its input class is corrected as "Rows" says. `raw/decisions.jsonl` is not yours.
3. **Four rows of `raw/tests.jsonl`**: `webtest-composition#17`, `webtest-composition#18`, `webtest-composition#19` and `webtest-composition#24`. In the `class_reason` of each, two things no longer hold. The mapping of the drift is not ported because
   a composition does not drift in Ferrum (`raw/decisions.jsonl` `view.cm6.055.d9`), while the manager's units are `CORE` in `raw/units.jsonl`. And a surface names
   offsets of the window, its marked text where the core last ordered it (`design.md` §4.8), not document positions. Correct those two and keep the rest of each text, and every other field.

4. **The selection the platform makes** (a phone's selection handle, a long press, "Select all" of a system menu, a screen reader), `docs/parity/ferrum-view/design.md` §4.11, which you read first: the
   browser moves its own selection, with no pointer event, and cm6 reads it back (`mirrors/cm6/view/src/domchange.ts:38-74`, `DOMChange.constructor`; `:130-131` and `:164-173`, `applyDOMChange`). An op of
   `docs/parity/ferrum-view/oracle/cm6/input/interp.ts`, with its kinds, header line and positions rows, sets the page's selection from one document position to another, anchor and head, both in drawn text, and lets cm6
   read it (`page.collapseIn` and `view.observerFlush`, in the same header, do the two halves for a cursor). Its row of `raw/replay.jsonl` is the consultant's: `spec_check` prints the op without one and does not fail.
   Fixtures, in `gen-fix-6.ts`, with these properties, each reading the state's selection and, of every transaction, the user event and `scrollIntoView`: a range, forward and backward, and a cursor; the main range named again;
   several ranges before; a view that is not editable, with the focus and without; an editable one without the focus; a composition running with several ranges; an end inside an atomic range; a cursor in a wrapped line less than
   100 ms after a touch above it, and after one below it. A behavior `view.applyDOMChange.B<n>` of item `view.cm6.064` states what they show; where `view.handlers.mousedown.B8` already states a rule, the new text points to it. Where
   cm6 gives another result than `design.md` §4.11 says, that is a question: record what cm6 gives.
5. **One character deleted on Android**: on the `android` platform, a text update that deletes exactly one character beside the cursor, before it and after it, with a key binding that takes Backspace and Delete and without:
   an accented letter of one UTF-16 unit, a Chinese character, an emoji of two units. The fixtures are added to `view.applyDOMChangeInner.B3` and `view.applyDOMChangeInner.B4`, whose text then says what is counted (`mirrors/cm6/view/src/domchange.ts:200`, `:203`;
   `raw/decisions.jsonl` `view.cm6.055.d12`).

**Before you report**, each passing: `python3 tools/spec_check.py ferrum-view --chunk input`; then `python3 tools/spec_mutants.py ferrum-view input --ids new --write`, which leaves no
survivor without a reason, and `python3 tools/spec_mutants.py ferrum-view input --check`. A command that may pass ten minutes runs in the background.

**Questions** go in a new file `docs/parity/ferrum-view/raw/input-questions.jsonl`, ids from `input-q45`.

**Final report:** the fixtures of each property and what cm6 gives in it (in item 1, whether the platform's copy equals the document's text of the window at the end of each stage; in item 4, each rule of `design.md` §4.11 it bears out or not); the behaviors written, named or
corrected; the mutants' outcomes; the rows of another chunk you found wrong; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".
