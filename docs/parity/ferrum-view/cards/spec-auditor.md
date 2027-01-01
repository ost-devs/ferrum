# spec-auditor card: ferrum-view, S5's runs ordered (@codemirror/view 6.44.3, mirror commit a257380)

Your assignment is the section *What the design's readers found*, ordered by S5 call 18 (`docs/parity/ferrum-view/plan.md`, "S5: the calls", its paragraph "Runs ordered"). The section "Fixtures"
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

## what the design's readers found: input, view, layer, render

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/input/gen-fix-9.ts docs/parity/ferrum-view/oracle/cm6/view/gen-fix-3.ts docs/parity/ferrum-view/oracle/cm6/layer/gen-fix-2.ts docs/parity/ferrum-view/oracle/cm6/render/gen-fix-4.ts docs/parity/ferrum-view/raw/input-questions.jsonl docs/parity/ferrum-view/raw/view-questions.jsonl docs/parity/ferrum-view/raw/layer-questions.jsonl docs/parity/ferrum-view/raw/render-questions.jsonl -->

**Redoes:** none

**Write:** `docs/parity/ferrum-view/raw/behaviors.jsonl`, `docs/parity/ferrum-view/raw/positions.jsonl`, `docs/parity/ferrum-view/raw/throws.jsonl`, `docs/parity/ferrum-view/raw/units.jsonl` (`logic` of the units the items name), and for `<c>` each of `input`, `view`, `layer` and `render`: `docs/parity/ferrum-view/raw/<c>-skeleton.jsonl`, `docs/parity/ferrum-view/raw/<c>-mutants.jsonl`, `docs/parity/ferrum-view/fixtures/<c>.jsonl`, `docs/parity/ferrum-view/oracle/cm6/<c>/` and the line `<c>` of `docs/parity/ferrum-view/oracle/cm6/order.json`.

**What it is for.** A reading of 40 units of the design against cm6 found eight that were wrong or stopped short, and the consultant has decided each (`docs/decisions/ferrum-view.md` "2026-12-31 · S5 call 18 (1)" and "(3)"). In five of them the person editing
could lose text, the keyboard or a selection. What cm6 does in these cases stands only in programs of a scratch directory: no fixture holds it, so a Ferrum that gets it wrong passes every check. This run records it. Every output is **cm6's own**, as the pinned cm6
runs it, also where Ferrum will do better on purpose: the comparison with the decided result is made apart, from your fixtures, by the orchestrator. The behavior of each case states what cm6 does.

The verifier's programs are a start, in `.scratch/design-facts/`: `p01.ts` (item 1), `p04.ts` (2), `p05.mts` (3), `p07.mts` (4), `p11.ts` (6). They are page probes; write the cases in the chunks' own words.

1. **`view`: a function of the application that throws while the editor is brought up to date** (items `view.cm6.014`, `EditorView.update`, and `view.cm6.015`, `EditorView.setState`). Two kinds of function: a decoration function, and one more that `docs/parity/ferrum-view/design.md` §1.3 names. Each throws once: while an
   update makes the document longer, while one makes it shorter, while one replaces it; while `setState` gives a longer, a shorter and an equal document. After the throw, in this order: a change at the document's end, a frame, a question about the layout, a change of the whole document; each step is read with the state's text and the
   drawn text, and with what it throws. Then one function that throws at every call, with two changes after it.
2. **`input`: a press that takes the keyboard from a field of the editor** (`view.cm6.064`). A primary press on the text of a view that is not editable, while a field of one of its panels holds the focus, and while a field inside a widget does: the active element before and after, and the transactions. `view.handlers.mousedown.B7` says the
   focus is taken from what holds it "outside the editor", which holds for neither: its text follows cm6, with `corrected`.
3. **`input`, `android`: another state given while a word is being composed** (`view.cm6.055`). A composition of at least two steps between which `setState` gives a shorter document, an equal one and a longer one, and one between which an update changes `phrases`. Each is read as sections R, U, D and C of
   `docs/parity/ferrum-view/oracle/cm6/input/gen-fix-6.ts` read theirs (its header: the context by `ec.read`, the state's selection, the calls made on the EditContext, each update), with the document's text and what each step throws.
4. **`input`, `android` and `linux`: a spelling correction** (`view.cm6.055`; `mirrors/cm6/view/src/input.ts:965-975`). A `beforeinput` of type `insertReplacementText`: in a read-only state; with an empty text; in a view that is not editable; while a composition runs (`android`). On each platform, the document after it and whether the event's default was prevented.
5. **`input`: the measure asked for when nothing was found changed** (`mirrors/cm6/view/src/domobserver.ts:412-413`, `DOMObserver.flush`, the lines its row of `raw/units.jsonl` names in `kept`; `docs/parity/ferrum-view/design.md` §3.5, "A measure after an event"). At a press, at a paste and at a key, whether a measure runs at the next
   frame, seen by something that only a measure changes: a line whose height the program changed behind the view's back. Beside each, the same change with no event. A behavior states the rule and a skeleton line names it.
6. **`layer`: one marker object whose `eq` is false, given twice** (`view.sameMarker.B1`, `view.LayerView.draw.B1`; `mirrors/cm6/view/src/layer.ts:216`): read with the calls of `eq`, `update` and `draw` the marker received.
7. **`render`: where a widget buffer goes at the end of a run** (`mirrors/cm6/view/src/buildtile.ts:239-240`, `TileBuilder.flushBuffer`, `kept`). Its mutants, each killed or with its `equivalent`. And the sentence of `view.TileBuilder.addInlineWidget.render.B1` that calls the buffers "not ported": the core keeps them as leaves of no length,
   and what is not ported is their element (the reasons in `raw/units.jsonl`); the text says so, with `corrected`.
8. **The mutants no committed row holds**: `python3 tools/spec_mutants.py ferrum-view <c> --ids new --write` for `input` and `render`, whose units have new `kept` lines, and a row of the four chunks at a line your fixtures reach for the first time (`reached` 0 in `raw/<c>-mutants.jsonl`) run again with `--ids <ids> --write`. Each is killed
   or has its `equivalent`: the reason both sides give one result, which names the situation it assumes and cites a run of the mutant in each of these that lies outside it, or says why the entry is not reached there: after a reconfigure, after the whole state is replaced, after the object is destroyed, with a second instance or source of
   the same extension, with several selection ranges, on a value changed since the last measure.

The generators are new files, each last on its chunk's line of `order.json`: `docs/parity/ferrum-view/oracle/cm6/input/gen-fix-9.ts` (ids from `F2173`), `docs/parity/ferrum-view/oracle/cm6/view/gen-fix-3.ts` (from `F0622`), `docs/parity/ferrum-view/oracle/cm6/layer/gen-fix-2.ts` (from `F0520`), and, if a mutant of item 7 needs a case,
`docs/parity/ferrum-view/oracle/cm6/render/gen-fix-4.ts` (from `F1678`). A new behavior takes the next number of its item. An op you add gets no row in `raw/replay.jsonl`: name it in your report with what it does; it is the consultant's.

Settle the items in this order, and finish one (fixtures, behavior, rows) before the next. Trial a case with `DRY=1` in your generator, as `gen-fix-6.ts` does, before you write it. A program that leaves a finger or a mouse button down no longer reaches the next one (`tools/cm6/browser.ts`), and a program that fails on purpose still ends with its own release.

**Before you report**, each passing: for each of the four chunks `python3 tools/spec_mutants.py ferrum-view <c> --check` and `python3 tools/spec_check.py ferrum-view --chunk <c>`. A command that may pass ten minutes runs in the background, one browser run at a time; no other run uses the browser beside you.

**Questions** go in a new file of the chunk, `docs/parity/ferrum-view/raw/<c>-questions.jsonl` (ids from `input-q51`, `view-q18`, `layer-q14`, `render-q39`).

**Final report:** for each item the behaviors and fixtures and what cm6 does in each case; where cm6 does something else than the decision entry says it does; the ops added; the texts corrected; the mutants' outcomes; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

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
