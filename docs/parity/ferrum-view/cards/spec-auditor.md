# spec-auditor card: ferrum-view, S5's runs ordered (@codemirror/view 6.44.3, mirror commit a257380)

Your assignment names your section: *The text window* or *Standing cases*, both ordered by S5 call 16 (`docs/parity/ferrum-view/plan.md`, "S5: the calls", its paragraph "Runs ordered"). The section "Fixtures"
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

## the text window: input

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/input/gen-fix-5.ts docs/parity/ferrum-view/raw/input-questions.jsonl -->

**Redoes:** none

**Write:** `docs/parity/ferrum-view/raw/behaviors.jsonl`, `docs/parity/ferrum-view/raw/contracts.jsonl`, `docs/parity/ferrum-view/raw/positions.jsonl`, `docs/parity/ferrum-view/raw/units.jsonl`, `docs/parity/ferrum-view/raw/input-skeleton.jsonl`, `docs/parity/ferrum-view/raw/input-mutants.jsonl` (your chunk's rows of each), `docs/parity/ferrum-view/fixtures/input.jsonl`, `docs/parity/ferrum-view/oracle/cm6/input/` and the line `input` of `docs/parity/ferrum-view/oracle/cm6/order.json`.

**What it is for.** When a person types into a long note, the platform's input method does not see the note: it sees a slice of
it around the cursor, and every place it names is an offset in that slice. cm6 keeps the slice in `EditContextManager`
(`mirrors/cm6/view/src/domobserver.ts:552-781`). Ferrum's core keeps the same one, on every platform
(`docs/parity/ferrum-view/design.md` §4.8, "The protocol's unit and window"; read §4.8 whole first), and until this run nothing
specified it: its parts were disposed `DROP`, with a reason that section ended. A wrong window puts typed text in a wrong place.
Why: `docs/decisions/ferrum-view.md` "2026-12-31 · S5 call 16 (4)" and "(3)".

**The program's means.** The `android` platform gives the view its manager. The ops are in the header of
`docs/parity/ferrum-view/oracle/cm6/input/interp.ts`: `ec.textupdate`, `ec.event`, `ec.bounds`, `ec.formats`, and `ec.read`, whose fields
`window`, `text`, `selection`, `composing` and `pending` are what this run reads; trusted `input.text` and `input.compose` reach the same
handlers. cm6's sizes are `CxVp` (`mirrors/cm6/view/src/domobserver.ts:552-556`): a program needs a document of more than 10,000 units on
a side of the head to have an edge of the window inside the document.

1. **The units.** In `raw/units.jsonl`, the rows of `mirrors/cm6/view/src/domobserver.ts` at lines 564 (`from`), 565 (`to`), 571
   (`pendingContextChange`), 575 (`composing`), 680 (`applyEdits`), 715 (`update`), 733 (`resetRange`), 739 (`reset`), 745
   (`revertPending`), 753 (`setSelection`), 761 (`rangeIsValid`), 768 (`toEditorPos`) and 773 (`toContextPos`) get `disposition` `CORE` and
   the `reason` `The input window the core keeps for the platform's input method (design.md §4.8)`. The `reason` of line 577 (`constructor`)
   is changed to say that only the missed-`compositionend` work-around (`:623-627`) is not ported, the rest of its text kept where it still holds. The
   consultant ordered these texts; no other `disposition` or `reason` is yours, and line 778 (`destroy`) stays as it is.
2. **The behaviors**, of item `view.cm6.055`, ids `view.EditContextManager.<unit>.B<n>` from `B1` for each unit, and those of the constructor
   after `B13`, by what they do: the window, and when it moves or is written anew; an edit outside it, before it, inside it, across its edge,
   and past its largest size; a change the platform made itself, a change that a filter or a handler altered, and a change refused; the selection
   sent, clipped to the window; a composition while a program changes the window's text, and its end; the two translations, before and after
   such a change. The skeleton notes of `raw/input-skeleton.jsonl` on `domobserver.ts` lines 588, 593, 594, 618, 665 and 668 (nine notes) say that the window is not ported: each is
   removed, and its branch held by a behavior. The notes of lines 624 and 671 stay. A new contracts row, where a unit
   reaches the platform by a question the four rows of the constructor do not hold, goes after the chunk's last row and nowhere else, so that every
   row keeps its key; a row of the constructor whose text calls the window not ported is corrected in place.
3. **Their fixtures**, by a new generator `docs/parity/ferrum-view/oracle/cm6/input/gen-fix-5.ts`, last on the line `input` of `order.json`, ids from `F1714`, on the
   `android` platform, each reading the window, the text and the selection with `ec.read`. For each kind of item 2: a document longer than the
   window, astral characters at the window's edges, several cursors. State in the header, for each unit, the cases and the entries they reach.
4. **`view.cm6.055.d7`**: a fixture with the separator `"\r\n"`, a selection over a line break and a text typed over it. It records what cm6 gives;
   its behavior is `view.EditContextManager.constructor.B1`. Do not write `raw/decisions.jsonl`: name the fixture in your report.
5. **The case of `view.imp.099`**: two cursors, a composition of at least two steps, and between two later steps a program's change of the
   window's text that is no typing (no `input.type`). A fixture of it, and in your report the document under cm6 and under the patch,
   `python3 tools/oracle_patch.py ferrum-view differ --patch docs/parity/ferrum-view/oracle/ferrum-page/cm6.patch input --write .scratch/text-window`, which
   writes the patched output of every fixture that changes. Do not write `raw/improvements.jsonl`.
6. **Two rows of `raw/input-mutants.jsonl`.** Row 635 (`mirrors/cm6/view/src/input.ts:690`) is killed by a fixture of yours; the program S1.F1237 of
   `docs/parity/ferrum-view/oracle/standing/input.jsonl` kills it. Row 293 (`mirrors/cm6/view/src/input.ts:104`) stays `survived` and gets its `equivalent` written
   anew: the output does differ, in the composition of the browser's own path alone, which Ferrum does not have (`design.md` §4.1).
7. **`view.handlers.drop.B3`**: a fixture in which, under a line separator other than `"\n"`, two or more files are dropped at once and the
   program reads the text of each line afterwards (`view.lineTexts`), so that joining the files with another string than the separator
   (`mirrors/cm6/view/src/input.ts:765`) changes the output. F0473 and F0508 read the document as one string, which a wrong join leaves the same.

**Before you report**, in this order, each passing: `python3 tools/spec_check.py ferrum-view --chunk input`; `python3 tools/spec_mutants.py ferrum-view input --ids new --write`;
then `python3 tools/spec_mutants.py ferrum-view input --ids 158,159,160,161,164,165,169,226,227,228,635 --write`. Each row that survives either run is killed by a further
fixture, or gets an `equivalent` that names no unit of item 1 as not ported. Then `python3 tools/spec_mutants.py ferrum-view input --check`, and `spec_check` again if a
fixture was added. A command that may pass ten minutes runs in the background.

**Questions** go in a new file `docs/parity/ferrum-view/raw/input-questions.jsonl`, ids from `input-q39`.

**Final report:** the units and the number of behaviors and fixtures of each; the fixture of item 4 and of item 5 with the two documents; the mutants' outcomes before and
after; the rows of another chunk you found wrong; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## standing cases: heights, tooltip

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/heights/gen-s5-2.ts docs/parity/ferrum-view/oracle/cm6/tooltip/gen-fix-4.ts docs/parity/ferrum-view/raw/heights-questions.jsonl docs/parity/ferrum-view/raw/tooltip-questions.jsonl -->

**Redoes:** none

**Write:** `docs/parity/ferrum-view/raw/behaviors.jsonl`, `docs/parity/ferrum-view/raw/positions.jsonl`, `docs/parity/ferrum-view/raw/heights-mutants.jsonl`, `docs/parity/ferrum-view/raw/tooltip-mutants.jsonl` (your two chunks' rows of each), `docs/parity/ferrum-view/fixtures/heights.jsonl`, `docs/parity/ferrum-view/fixtures/tooltip.jsonl`, `docs/parity/ferrum-view/oracle/cm6/heights/`, `docs/parity/ferrum-view/oracle/cm6/tooltip/` and the lines `heights` and `tooltip` of `docs/parity/ferrum-view/oracle/cm6/order.json`.

**What it is for.** Four changes of cm6's code were judged harmless in `raw/heights-mutants.jsonl` and `raw/tooltip-mutants.jsonl` (`survived`, with an `equivalent`), and
a program then showed each making a difference. A Ferrum with the same fault passes every check until a fixture holds the case. The programs are committed: read their
steps, then write the cases in the two chunks' own words. Why: `docs/decisions/ferrum-view.md` "2026-12-31 · S5 call 16 (4)".

1. **`heights`, rows 671, 672 and 674** (`mirrors/cm6/view/src/viewstate.ts:492`, `ViewState.ensureLineGaps`). A fixture with this property: a reconfiguration changes the block
   replaces of a long line, and neither the viewport, the document nor the height, so that `viewportLines` holds a line the decorations no longer
   give: it is rebuilt only on a change of one of the three (`:248-252`, `ViewState.update`), while `lineStructure` reads the new decorations. The program is
   `docs/workflow/trials/opus-5-6/opus-5-6/fixtures/heights-671.jsonl`. It builds its effect as a `record` of a `StateEffect`'s members, since the chunk's interpreter has no op
   for a reconfiguration of the whole configuration: give it one (`StateEffect.reconfigure.of`), with its kinds and header line. The generator is a new file,
   `docs/parity/ferrum-view/oracle/cm6/heights/gen-s5-2.ts`, last on the line `heights` of `order.json`, ids from `F0938`. The case belongs to `view.ViewState.ensureLineGaps.B8`; where it shows that
   behavior's text, or `view.ViewState.update.B4`'s, narrower than its input class, the text is corrected as "Rows" says.
2. **`tooltip`, row 367** (`mirrors/cm6/view/src/tooltip.ts:831`, `hoverTooltip`). A fixture with this property: two hover sources, one showing a tooltip and one empty with
   `hideOn` or `hideOnChange` (one case each), and a transaction that changes neither. The forced side gives the empty one a new array, so the host tooltip is made again:
   the fixture reads what each client view was told (`mount`, `update`, `positioned`, `destroy`). The programs are `docs/workflow/trials/opus-5-6/opus-5-6/fixtures/tooltip-367.jsonl` and
   `docs/workflow/trials/opus-5-6/opus-5-5/fixtures/tooltip-367.jsonl`. The generator is a new file, `docs/parity/ferrum-view/oracle/cm6/tooltip/gen-fix-4.ts`, last on the line `tooltip` of `order.json`,
   ids from `F0729`. No behavior says what an empty value keeps: one more of item `view.cm6.238`, the next id after `view.hoverTooltip.B9`, holds it.

**Before you report**, each passing: `python3 tools/spec_mutants.py ferrum-view heights --ids 671,672,674 --write --cut 30 --min-ms 60000` and
`python3 tools/spec_mutants.py ferrum-view tooltip --ids 367 --write --cut 30 --min-ms 60000` give `killed` for each; `python3 tools/spec_check.py ferrum-view --chunk heights` and
`python3 tools/spec_check.py ferrum-view --chunk tooltip`. Row 673 of `raw/heights-mutants.jsonl` rests on the same reading as the three: say in your report whether your
fixture leaves its `equivalent` true.

**Questions** go in a new file of the chunk, `docs/parity/ferrum-view/raw/heights-questions.jsonl` (ids from `heights-q18`) or `docs/parity/ferrum-view/raw/tooltip-questions.jsonl` (ids from `tooltip-q15`).

**Final report:** the fixtures of each item and what each shows; the texts corrected; the outcome of each row; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".
