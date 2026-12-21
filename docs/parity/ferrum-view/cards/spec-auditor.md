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
wrote and keeps their ids and rows, except that it adds its own behaviors to the `behaviors` of an earlier part's test
row whose assertions check them.

**Write as you read.** For each group of your units (a class, or functions that call one another): read them with
their helpers, probe them (a probe file grows by group and is run again), append their behaviors, skeleton lines,
throws and contract rows, update `raw/<c>.progress`, then mark a checkpoint (`python3 tools/ledger.py checkpoint
'<what is written and where; what comes next>'`), and only then read the next group. Read a test file when you write
its rows, after the behaviors they name. Your context is compacted only at such a point (or at 300,000, where what you
were in the middle of is read again): a run that read and probed for 280,000 tokens before its first row was compacted
there and read about 80,000 again.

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
8. **Contract questions** for every row of the chunk disposed `CONTRACT`, and for every unit of your scope that reads
   the platform (the DOM, the browser, the clock) or calls code that is in no chunk's scope and does (check 5 of
   `tools/chunk_checks.py` lists them; Q37): one row per question, or per order the kept code gives the platform (draw,
   focus, scroll, a clipboard write), naming every unit where it reaches the platform. The question in cm6 terms ("`heightForGap` asks the line
   height and the character width"), what the logic does with each answer, and the smallest fake that reproduces cm6's
   tests. The fake is built from `docs/parity/ferrum-view/oracle/cm6/metrics.json` (advances 0, 8 or 16 px by Unicode
   class, line height and character width as the page measures them).
9. **Throws**: each throw cm6 reaches from your units, with its condition, what it protects, whether a caller can
   check it first, and which interpolated values are positions, offsets or lengths and on what text.

**For every test case of your chunk's test files** (the rows of `raw/tests.jsonl` whose `file` is one of them):
`scenario`, `expected`, `behaviors` (below), `class` with `class_reason` (`LOGIC-ONLY`; `NEEDS LAYOUT` with the
fake's parameters; `DOM-ONLY` with the semantic it pins down), `port_notes` (helpers with their exact parsing and
assertion rules at their first use, values that change under D1, loops and randomness). A test that looks wrong is
recorded as found, with a question. No row for a behavior no cm6 test covers: its fixtures will cover it.
A test row's `behaviors` is the one record of which test covers which behavior: the behaviors, of any chunk, whose
result the case's assertions check, not those it only runs through to set up what it checks. The tools count a
behavior as tested, and list its ported cases at conformance, from it alone: a link left out shows the behavior as
unchecked, a link too many hides that it is. Before writing a test file's rows, run `python3 tools/chunk_checks.py
ferrum-view <c> --claims <test file>`: the behaviors of every chunk whose `cm6_tests` (written before M112) name each
test, as leads; name each the test checks, and give in your report each lead you leave out, with why.

**Decisions in force**: `.claude/rules/decisions.md` (D1 positions in UTF-8 bytes, D2 the line tree, D6 immutable
`Send + Sync` values, D11 cm6 as the floor, D12 input excluded by type, D13 errors as panics, D14 Rust forms of
JavaScript shapes, D15 `@internal` members, D16 improvements, D17 the integer domain, D7 style, D8 input: confirmed by
the maintainer, what they release in `docs/decisions/ferrum-view.md` "S1 dispositions (5)");
`.claude/rules/rust-naming-decisions.md` for names; `docs/parity/ferrum-state/design.md` for the values the view passes
to the state. Open: D4 (how the core asks a surface for geometry, where bidi order is computed): write facts it rests on,
never a design.

**Schemas** (one JSON object per line; ids stable once written):
- `raw/<c>-behaviors.jsonl`: `id, item_id, text, cm6, hazards[], stack[], consumer_values[], cost, fixtures[],
  golden_note` (no `cm6_tests`: the test rows hold the relation). `id` `view.<item>.B<n>` (the inventory `item`), and `view.<item>.<c>.B<n>` for an item whose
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
- `raw/<c>-contracts.jsonl`: `item_id` (an inventory id, or null when no single row owns the question), `units`
  (`<file>:<line> <symbol>` as `tools/cm6/unit_facts.py` prints them, for example
  `mirrors/cm6/view/src/dropcursor.ts:42 drawDropCursor.readPos`), `question`, `logic`, `fake`.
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
behavior), the questions you find as rows appended to `raw/<c>-questions.jsonl` (the (a) run's fields, ids after its
last: M108), and in `raw/<c>-behaviors.jsonl` and `raw/<c>-throws.jsonl` only the fields `fixtures` and `golden_note`,
but for a row whose `text` (of a throws row: `error`, `condition`) your fixtures disprove, or show to leave out a case
the row's input class holds (M108): correct that field to what they show, and add to the row
`corrected: [{"was": <the old text; for a throws row, an object of each field changed with its old value>, "fixtures":
[<ids that show it>], "why": <one line>}]`, listed in your report (S4's matcher reads every corrected row, Q36). Write
the correction yourself: one only reported is copied by hand from your words. `oracle/cm6/order.json` is the orchestrator's: it names your generators, which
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

## render (a), part 4

**Redoes:** none

Files: `docview.ts` (33 units; `python3 tools/chunk_checks.py ferrum-view render --scope` lists them), the chunk's
last (a) part. Parts 1 to 3 wrote the chunk's files for `theme.ts`, `attributes.ts`, the D7 rows, `buildtile.ts` and
`tile.ts` (`raw/render-*.jsonl`, `raw/render.progress`, probes under `docs/parity/ferrum-view/oracle/cm6/render/`,
`probe-page-tile.ts` the page probe of positions and rectangles, which sets the browser flags itself): append to them,
with question ids from `render-q11`, and leave their rows as they are. Behavior ids take the form `view.<Unit>.render.B<n>`.
Your test file: `mirrors/cm6/view/test/webtest-draw.ts` (27 cases), its rows appended to
`docs/parity/ferrum-view/raw/render-tests.jsonl` after the 97 rows of `webtest-draw-decoration.ts`; first run `python3
tools/chunk_checks.py ferrum-view render --claims mirrors/cm6/view/test/webtest-draw.ts` (its leads name `heights`
behaviors too). Add each of your behaviors also to the `behaviors` of every existing row whose assertions check it.
Decisions: `docs/decisions/ferrum-view.md` "2026-12-19 · S1 dispositions (5)", items 2 and 4 (`sed -n 297,326p`:
measured rectangles, sizes, direction and scrolling `CONTRACT`; `DocView.destroy` and `destroyDropped` `CONTRACT`
as units that decide when a client's widget gets `destroy`; DOM links, sync and the DOM selection `DROP`, a skeleton
note for each such branch with its unit's reason), and "2026-12-20 · Q37" (`sed -n 429,450p`): a unit asks the
platform also through a `DROP` unit, as `DocView.measureVisibleLineHeights` does through `clientRectsFor`. The check
now fails on seven units of yours named by no contracts row: `DocView.update` (docview.ts:59), `.updateInner` (:118),
`.coordsForChar` (:369), `.measureVisibleLineHeights` (:399), `.textDirectionAt` (:440), `.measureTextSize` (:445),
`.scrollIntoView` (:526). Open: Q29 on the widget behaviors; Q38 (`docs/parity/ferrum-view/questions.md`) where a
contracts row's platform unit is another chunk's. Your check, which must end "chunk checks passed" for the whole
chunk: `python3 tools/chunk_checks.py ferrum-view render --no-text`.

## input (b), part 1

**Redoes:** none

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/input/interp.ts docs/parity/ferrum-view/oracle/cm6/input/gen-1.ts docs/parity/ferrum-view/fixtures/input.jsonl docs/parity/ferrum-view/raw/input-positions.jsonl docs/parity/ferrum-view/oracle/cm6/view/gen-2.ts -->

Files: `input.ts` lines 1 to 335 and 871 to 1026, `rectangular-selection.ts`, `dropcursor.ts`; your behaviors are the
87 of `docs/parity/ferrum-view/raw/input-behaviors.jsonl` whose `cm6` cites them (the (a) run's part 1). Your generator is
`docs/parity/ferrum-view/oracle/cm6/input/gen-1.ts` (`order.json` names it); you write
`docs/parity/ferrum-view/oracle/cm6/input/interp.ts`, which parts 2 and 3 extend. The (a) run's page probes
`probe-page-events.ts`, `probe-page-focus.ts`, `probe-page-dropcursor.ts` and `probe-page-rect.ts` under
`docs/parity/ferrum-view/oracle/cm6/input/` give the inputs that reach each behavior; they are not generators. The page
sends trusted keys, text, compositions, mouse, wheel and touch events (`tools/cm6/page.ts`, its header: `input.wheel`
and `input.touch` are new); an event it has no op for (drag, focus and blur, clipboard) is dispatched by an op of your
`interp.ts`, kind `harness`, as the (a) probes did, and a behavior whose result turns on the event being trusted says
so. Throws: the offset-mode rectangle past the document's end (the first row of `docs/parity/ferrum-view/raw/input-throws.jsonl`,
`view.rectangleFor.B2`). Decision `view.cm6.215.d1` (Q18, rectangular selection's offset mode reproduced); register
row `view.imp.011` (scheduled): its behaviors get fixtures of lines shorter and longer than the offset limit.

Also yours (M108, `docs/decisions/method.md` "2026-12-20 · M108" item 3): `view.EditorView.measure.B18` of
`docs/parity/ferrum-view/raw/view-behaviors.jsonl` has no fixtures for its arm of a wheel or touch event less than 100 ms old, its
`golden_note` saying the page had no such op. Give that arm fixtures (within and past the 100 ms, by
`clock.advance`) in a generator of `view`, `docs/parity/ferrum-view/oracle/cm6/view/gen-2.ts` (`order.json` runs it
after `gen.ts`), with `view`'s `interp.ts` (it registers `browserOps`, so the new ops are in it; extend it only as
an op needs), appending to `docs/parity/ferrum-view/fixtures/view.jsonl` with `fixtureWriter(path, false)` and ids
after F0277; in that one row write its `fixtures` and replace its `golden_note` with what still stands, or remove it.
These paths of `view` are yours for this alone. Your checks: `python3 tools/spec_check.py ferrum-view --chunk view`
passes; `python3 tools/spec_check.py ferrum-view --chunk input` passes but for parts 2 and 3: give its failing lines
and the count of their behaviors (162 have no fixtures yet; `gen-2.ts` and `gen-3.ts` do not exist).

