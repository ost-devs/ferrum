# spec-auditor card: ferrum-view, S5's runs ordered (@codemirror/view 6.44.3, mirror commit a257380)

Your assignment is the section *Kept lines*, ordered in `docs/parity/ferrum-view/plan.md`, "S5: the calls", its paragraph "Runs ordered" (*After Q226 to Q230*). The section "Fixtures"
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

## kept lines: input

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/input/gen-fix-8.ts docs/parity/ferrum-view/raw/input-questions.jsonl -->

**Redoes:** none

**Write:** `docs/parity/ferrum-view/raw/input-mutants.jsonl`, `docs/parity/ferrum-view/raw/behaviors.jsonl`, `docs/parity/ferrum-view/raw/positions.jsonl`, `docs/parity/ferrum-view/raw/input-skeleton.jsonl`, `docs/parity/ferrum-view/fixtures/input.jsonl`, `docs/parity/ferrum-view/oracle/cm6/input/` and the line `input` of `docs/parity/ferrum-view/oracle/cm6/order.json`.

**What it is for.** Three units of cm6 are disposed `DROP` in `raw/units.jsonl` and yet hold lines whose rule Ferrum's core keeps: their field `kept` names the lines. The mutants of those lines ran for the
first time, and ten change cm6's code with no fixture of the chunk seeing it. A Ferrum with the same fault passes every check until a fixture holds the case, or until the row says why both sides give one result.
Why: `docs/decisions/ferrum-view.md` "2026-12-31 · Between S5 calls 17 and 18 (9)".

**The ten rows** of `raw/input-mutants.jsonl` (`outcome` `survived`, `reached` the number of fixtures that ran the entry; what each `op` does: the header of `tools/cm6/mutate.cjs`):

| Rows | Site | Behaviors that state the lines |
|---|---|---|
| 1323 | `mirrors/cm6/view/src/domchange.ts:62` `&&` `L` (`DOMChange.constructor`) | `view.applyDOMChange.B1` |
| 1329, 1334 | `mirrors/cm6/view/src/domchange.ts:64` two `&&`, `L` and `R` | the same |
| 1335 | `mirrors/cm6/view/src/domchange.ts:70` `if` `T` | the same |
| 1343 | `mirrors/cm6/view/src/domchange.ts:130` `\|\|` `L` (`applyDOMChange`) | the same |
| 1350 | `mirrors/cm6/view/src/domchange.ts:164` `&&` `R` | the same |
| 1517, 1519, 1520 | `mirrors/cm6/view/src/domobserver.ts:123` `if` `T`, `&&` `L` and `R` (`DOMObserver.constructor`) | `view.EditorView.input.B5` |
| 1526 | `mirrors/cm6/view/src/domobserver.ts:131` `&&` `R` | `view.EditorView.input.B6` |

For each row, first look for a program on which the two sides differ in something a caller or the person editing sees: read which values of the other operand the 2,112 fixtures of the chunk never gave at that entry.
- **There is one:** a fixture with that property, of the behavior the table names. Where it shows the behavior's text narrower than its input class, the text is corrected as "Rows" says.
- **There is none:** the row's `equivalent`, the reason both sides give one result. One that is an argument names the situation it assumes, and cites a run of the mutant in each of these that lies outside it, or says why the entry
  is not reached there: after a reconfigure, after the whole state is replaced, after the object is destroyed, with a second instance or source of the same extension, with several selection ranges, on a value changed since the last
  measure. Every false `equivalent` found so far in this crate had left one of them out.
- **The difference needs a report the browser never makes** (an empty list of entries, the same value reported twice) while a surface of Ferrum could make it: the `equivalent` says that this is what it rests on, and your report
  lists the row apart, with what each side would do on that report. `docs/parity/ferrum-view/design.md` §3.2 says what a surface reports.

The generator is a new file, `docs/parity/ferrum-view/oracle/cm6/input/gen-fix-8.ts`, last on the line `input` of `order.json`, ids from `F2155`. The ops that make these paths run are in the chunk's `interp.ts` and in `tools/cm6/page.ts`
(their headers): `page.select` for a selection the platform makes, `page.resize`, the touch ops; the two generators that made the behaviors' fixtures are `gen-fix-6.ts` and `gen-fix-7.ts` beside yours. An op you add gets no row in
`raw/replay.jsonl`: it is the consultant's, and `spec_check` prints it without failing.

**Before you report**, each passing: `python3 tools/spec_mutants.py ferrum-view input --ids 1323,1329,1334,1335,1343,1350,1517,1519,1520,1526 --write --cut 30 --min-ms 60000`, then
`python3 tools/spec_mutants.py ferrum-view input --check` and `python3 tools/spec_check.py ferrum-view --chunk input`. The first runs the three rows of `domobserver.ts:123` on nearly every fixture of the chunk (about four minutes each):
while you look for a case, run a row alone on your own programs with `--ids <id> --fixtures <file>`. A command that may pass ten minutes runs in the background, and no other browser run goes beside it.

**Questions** go in a new file, `docs/parity/ferrum-view/raw/input-questions.jsonl` (ids from `input-q50`).

**Final report:** for each row its outcome, with the fixture and what it shows or the reason of its `equivalent`; the rows that rest on what the browser never reports; the texts corrected; the questions; then the two lines of
`CLAUDE.md` "Reporting from a card".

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
