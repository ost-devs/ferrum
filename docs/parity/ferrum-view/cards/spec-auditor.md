# spec-auditor card: ferrum-view, S5's runs ordered (@codemirror/view 6.44.3, mirror commit a257380)

Your assignment names your section: one of the *Combination ops* runs that S5 call 1 ordered
(`docs/parity/ferrum-view/plan.md`, "S5: the calls", its paragraph "Runs ordered"; the decision:
`docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 1"). The section "Combination generators: what every run keeps",
the section "Fixtures" and, of the section "Rows", its questions and `raw/positions.jsonl` forms hold what you write.
Everything you need is here; `docs/workflow/specification.md` §5, §6 and §8 is the method behind it, for when this card
is not enough.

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


## Combination generators: what every run keeps

Each of your chunks has a combination generator, `docs/parity/ferrum-view/oracle/cm6/<c>/gen-combo.ts`, named last in
its line of `docs/parity/ferrum-view/oracle/cm6/order.json`, whose programs draw many of the inputs its units read at
once (its header lists the draws, their chances and the conditions between them). Your run adds what call 1 found it
lacks and regenerates its fixtures **in place, under the same ids** (no behavior, mutants or decision row cites them):
the generator keeps its seed, its program count and its ids; the draws you add take their chances in its header.

- **Ops**: each op you add is one call of a cm6 public constructor, facet or method, with its kinds, its header line in
  the chunk's `interp.ts` and its `raw/positions.jsonl` rows, appended to that file in one append (Python
  `open(path, "a")`), never by rewriting it: the other run appends beside you. An op reads every key of its input before
  it returns (`tools/cm6/program.ts`, "Reading every part of an input"): `spec_check` fails on a key read after its op
  returned. Every fixture of the chunk other than the generator's regenerates identical.
- **Decorations that follow the document** (Q188): a set a program draws, when an action changes the document, is held
  in a `StateField` mapped through each transaction's changes and provided to `EditorView.decorations` or
  `EditorView.atomicRanges` (the chunk's mapped op), and a program reads it from that field (`state.field`), never from a
  set mapped beside it.
- **A program shape whose output varies between runs** of one seed (Q193, decided at call 1): do not draw it; name it in
  the generator's header and in your report, with the runs that showed it.
- **A choice of what to record** that the op's output needs is a question in
  `docs/parity/ferrum-view/raw/<c>-questions.jsonl` (the form in "Rows"; ids from the one your section gives).
- **Read** your chunks' `interp.ts` (its header lists every op) and `gen-combo.ts`; the other chunks' interpreters only
  for an op your section names as the form.
- **Checkpoints**: `python3 tools/ledger.py checkpoint '<what is written; the part next>'` after each part (the ops, the
  draws, the generator's run, the check, the seed counts).

**Before you report**, `python3 tools/spec_check.py ferrum-view --chunk <c>` passes for each of your chunks (give the
last ten lines of each).

**Final report:** per chunk, for each pair your section names, the fixture ids at the committed seed whose program holds
it and the count at each of `ORACLE_SEED_SALT` 1 to 5 (with `COMBO_OUT` in your `.scratch/` directory, never
`fixtures/`); the count of actions recorded as an error and of programs an error ended, at the committed seed; the ops
you added (file and line); your questions' ids; then the two lines of `CLAUDE.md` "Reporting from a card".

## combination ops: view and extension

**Redoes:** none

Your chunks: `view` and `extension`. In each chunk's `interp.ts`, add `selection.make` (an `EditorSelection` of several
ranges with a main index) and `ext.allowMultiple` (`EditorState.allowMultipleSelections`), as
`docs/parity/ferrum-view/oracle/cm6/tooltip/interp.ts` has them, and `ext.lineSeparator` (`EditorState.lineSeparator`,
as the tooltip interpreter has it); in `view`'s, inline widgets (`Decoration.widget` without `block`, and
`Decoration.replace` with a widget) among the kinds `ext.decoField` holds. Draw them in each chunk's `gen-combo.ts`.

Pairs to report: for both chunks, a selection of two or more ranges whose main index is not 0, dispatched with
`scrollIntoView: true` (`mirrors/cm6/view/src/editorview.ts:312-315`); for `extension` also a `lineSeparator` of
`"\r\n"` with an inserted text that holds a lone `"\n"` or `"\r"`, read by an update listener.

Question ids: `view-q17` on, `extension-q8` on.

## combination ops: decoration and layer

**Redoes:** none

Your chunks: `decoration` and `layer`. In `decoration`'s `interp.ts`, add an op that reads the value of the field
`ext.decorationsField` installs (`state.field`), and have `gen-combo.ts` record it in place of its `shadow` set, so that
no set is mapped beside the field. In `layer`'s, `Decoration.mark` and `Decoration.line` with a class, through
`deco.range` into `ext.decorationsField`; in `layer`'s `gen-combo.ts`, a theme that gives that class a larger font size,
crossed with changes of the document.

Pairs to report: for `decoration`, the pair of `view.Decoration^replace.B3` (its row in
`docs/parity/ferrum-view/raw/behaviors.jsonl`) read from the field; for `layer`, a line of the class's larger font
moved by a change of the document before the selection layer draws.

Question ids: `decoration-q12` on, `layer-q13` on.
