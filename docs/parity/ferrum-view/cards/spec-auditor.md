# spec-auditor card: ferrum-view, S4 (@codemirror/view 6.44.3, mirror commit a257380)

Your assignment names your section: a combination generator for one chunk (`docs/parity/ferrum-view/plan.md`, the row
"S4, combinations rollout"); the section "Combination generators: every run", the section "Fixtures" and, of the section
"Rows", its questions and `raw/positions.jsonl` forms hold what you write.
Everything you need is here; `docs/workflow/specification.md` §5, §6 and §8 is the method behind it and
`docs/parity/ferrum-view/plan.md` "S4: what changes for this crate" the procedure, for when this card is not enough.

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

## Rows: the forms every run writes

**Another chunk's row.** You write only your section's chunks' files. Where a run of cm6 shows a row of another chunk wrong, write nothing about it in any row, yours included (a hazard restating it goes stale when that row is corrected): settle your own work with your fixture and name in your report the row, the fixture or probe case, and what it shows; the orchestrator gives the correction to a run of its own (`docs/workflow/specification.md` §8 item 2).

**Decisions in force**: `.claude/rules/decisions.md` (D1 positions in UTF-8 bytes, D2 the line tree, D6 immutable
`Send + Sync` values, D11 cm6 as the floor, D12 input excluded by type, D13 errors as panics, D14 Rust forms of
JavaScript shapes, D15 `@internal` members, D16 improvements, D17 the integer domain, D7 style, D8 input: confirmed by
the maintainer, what they release in `docs/decisions/ferrum-view.md` "S1 dispositions (5)");
`.claude/rules/rust-naming-decisions.md` for names; `docs/parity/ferrum-state/design.md` for the values the view passes
to the state. Open: D4 (how the core asks a surface for geometry, where bidi order is computed): write facts it rests on,
never a design.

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
that reach it. Generators draw from `rng` of `"@harness/lib"` (reseeded by `ORACLE_SEED_SALT`) and state in their
header the seed, the count and the checklist of `docs/workflow/specification.md` §5 item 5.

## Combination generators: every run

The chunk's fixtures cross each input its units read, but mostly one at a time: pairs of inputs a unit reads are each
crossed alone and never together (M131, `docs/decisions/method.md` "2026-12-30 · M131"). You write one generator whose
programs draw many of those inputs at once. The pilot is `docs/parity/ferrum-view/oracle/cm6/input/gen-combo.ts`: read
its header and the shape of a program (the draws, the focal position, the actions each in a `try`, `COMBO_OUT`, the
property ids printed at its end) and write yours the same way for your chunk.

- **The generator**, `docs/parity/ferrum-view/oracle/cm6/<c>/gen-combo.ts`: about 200 programs, each drawing from
  `rng(SEED + its index)` of `"@harness/lib"` (a new seed constant of yours), independently and at a chance each that
  its header lists, several of the features the units of your section's scope read: the extensions and facets your
  chunk's ops install, with values its fixtures use; the line separators and text classes; the platform flags those
  units read; selections of one and of several ranges; decorations and widgets; and, where those units read them, line
  wrapping, text direction, a theme giving a line class a larger font size. Documents short enough that the drawn
  features meet at one position; then 2 to 6 of your chunk's actions (dispatches of changes, selections and effects;
  measures, scrolls and resizes; the events its ops fire), each in a `try` as the pilot's, with a read of their results
  after each. A draw is conditioned on another only to keep a program valid, and the header names each such condition.
  With `COMBO_OUT=<file>` it writes there instead of `fixtures/<c>.jsonl`.
- **Fixtures**: `item_id` null and `behaviors` empty, appended after your chunk's last (`fixtureWriter(path, false)`,
  ids from the one after the file's last). Write no behavior, test, throws, contract, inventory or mutants row. Once the
  generator writes its fixtures, name it last in your chunk's list of `docs/parity/ferrum-view/oracle/cm6/order.json`,
  with one read and write of that file at that moment: runs on other chunks name their own generators beside you.
- **Decorations that follow the document** (Q188): a program that draws decorations or atomic ranges and an action that
  changes the document takes them from an op that holds the set in a `StateField` mapped through each transaction's
  changes (as `mirrors/cm6/language/src/fold.ts:105` and `:128` do) and provides it to `EditorView.decorations` or
  `EditorView.atomicRanges`. Add that op to your chunk's `interp.ts` where it is missing, with its kinds, its header
  line and its `raw/positions.jsonl` rows; append those rows to the file in one append (Python `open(path, "a")`), never
  by rewriting the file: runs on other chunks append beside you.
- **The interpreter**: fix a defect of an existing op only where every earlier fixture regenerates identical
  (`spec_check --chunk` prints `regenerated <c>: identical`), and name the fix in your report. An op that hands cm6 a
  spec or data cm6 reads only on demand (a phrases object, a callback's characters) and does not `markRead` it when it
  builds it is such a defect (`tools/cm6/program.ts`, "Reading every part of an input"): `spec_check` reports its key
  unread in a program that leaves the trigger out. A feature the list above names whose op your interpreter lacks (a
  selection of several ranges with its main index, a line separator, an inline widget, a facet's value) gets its op when
  the op is one call of a cm6 public constructor, facet or method: write it with its kinds, its header line and its
  `raw/positions.jsonl` rows (one append, as for the mapped op), every earlier fixture regenerating identical; otherwise your
  generator would leave the feature out, and the pairs it forms with your units stay uncrossed. A set a program records
  from the mapped op is read from the field that op installs (`state.field`), never from a set mapped beside it:
  a replayer that maps a copy shows nothing of how the view maps its field. An op whose output needs a choice of what
  to record is a question in `docs/parity/ferrum-view/raw/<c>-questions.jsonl` (the form in "Rows"; ids from the one
  your section gives).
- **Read** your chunk's `interp.ts` (its header lists every op) and its generators for their patterns; not the behaviors'
  texts, except the one your section names for its known pair.
- **Checkpoints**: `python3 tools/ledger.py checkpoint '<what is written; the part next>'` after each part (the draws,
  the actions, the generator's run, the check, the seed counts).

**Before you report**, `python3 tools/spec_check.py ferrum-view --chunk <c>` passes (give its last ten lines).

**Final report:** for your section's known pair, the fixture ids at the committed seed whose program has it (the
generator prints them at its end, read from each program's input and output) and the count at each of five fresh seeds
(`ORACLE_SEED_SALT` 1 to 5, with `COMBO_OUT` in your `.scratch/` directory, never `fixtures/`); the count of actions
recorded as an error and of programs an error ended; the machine time of one generator run; any op you added or fixed;
your questions' ids; then the two lines of `CLAUDE.md` "Reporting from a card".

## motion combination generator

**Redoes:** none

Chunk `motion`. Scope: the units of `mirrors/cm6/view/src/bidi.ts` and `cursor.ts`, and the `EditorView` members of
motion, coordinates and direction your chunk's ops call. Fixtures from F0320; questions from `motion-q12`. No known
pair is named for this chunk: the report gives its other items.

## tooltip combination generator

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/tooltip/gen-combo.ts docs/parity/ferrum-view/raw/tooltip-questions.jsonl -->

**Redoes:** none

Chunk `tooltip`. Scope: the units of `mirrors/cm6/view/src/tooltip.ts`. Fixtures from F0524; questions from
`tooltip-q15`. No known pair is named for this chunk: the report gives its other items.

## gutter combination generator

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/gutter/gen-combo.ts docs/parity/ferrum-view/raw/gutter-questions.jsonl -->

**Redoes:** none

Chunk `gutter`. Scope: the units of `mirrors/cm6/view/src/dialog.ts`, `gutter.ts` and `panel.ts`. Fixtures from F0273;
questions from `gutter-q7`. Known pair: a block widget of side -1 at a line start, and a gutter marker there, as
`view.advanceCursor.B1` in `docs/parity/ferrum-view/raw/behaviors.jsonl` states it.

## input combination generators

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/input/gen-combo-2.ts -->

**Redoes:** none

Chunk `input`; your generator is `docs/parity/ferrum-view/oracle/cm6/input/gen-combo-2.ts` (where the section "Combination
generators: every run" says `gen-combo.ts`). Scope: the units of `mirrors/cm6/view/src/input.ts` outside lines 336 to
870 (keys, focus, composition, touch) and of `domchange.ts`, `domobserver.ts` and `domreader.ts` (text input, the
`EditContext` path included); lines 336 to 870 are the pilot's, `oracle/cm6/input/gen-combo.ts`. Fixtures from F1431;
questions from `input-q35`. No known pair is named for this chunk: the report gives its other items.

Before your generator, change the pilot's `gen-combo.ts`: its decoration and atomic-range draws take their sets from the
mapped op (the section's bullet "Decorations that follow the document"), and its exclusion of document-changing actions
in a program with a block widget is dropped (Q188), its header saying so. Then regenerate its fixtures in place: cut
`fixtures/input.jsonl` back to F1230 and run `gen-combo.ts`, which writes F1231 to F1430 again under the same ids;
`gen-combo-2.ts` follows it in `order.json`. Your report gives, for `gen-combo.ts` after the change, the count at the
committed seed of the pilot's three properties it prints, and its errors as for your generator.

## render combination generator

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/render/gen-combo.ts docs/parity/ferrum-view/raw/render-questions.jsonl -->

**Redoes:** none

Chunk `render`. Scope: the units of `mirrors/cm6/view/src/buildtile.ts`, `docview.ts` and `tile.ts` (the tile
pipeline), with the attributes and classes of `attributes.ts` and `theme.ts` among the drawn features. Fixtures from
F1070; questions from `render-q30`. Known pair: a destroyed view, and an update after it, as
`view.EditorView.updateAttrs.B5` in `docs/parity/ferrum-view/raw/behaviors.jsonl` states it.

Two more items, before the generator:
- `docs/parity/ferrum-view/oracle/cm6/render/probe-page-mut-5.ts` line 116 copies `onSameLine` with a condition
  (`posB.bottom > posA.top`) that `mirrors/cm6/view/src/tile.ts:371-374` lacks: bring it to cm6's code and run the probe
  again; rows 661 and 745 of `docs/parity/ferrum-view/raw/render-mutants.jsonl` keep or correct their sentence on that
  probe by the new output (`equivalent` only).
- the `hazards` of `view.LineTile.resolveInline.render.B4` in `docs/parity/ferrum-view/raw/behaviors.jsonl` cite
  `oracle/cm6/render/probe-step-319.ts` (cm6's `onSameLine`, 1,504 leaves examined with a candidate set, 0 violations) in
  place of `probe-page-mut-5.ts`; its text stays.
Your report gives each item's outcome. **Write**, beyond the section "Combination generators: every run": those two
rows' fields and the probe.
