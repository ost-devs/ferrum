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
its rows, after the behaviors they name. Your context is compacted only at such a point (or at 400,000, where what you
were in the middle of is read again): a run that read and probed for 280,000 tokens before its first row was compacted
in the middle of that read and read about 80,000 again.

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
unchecked, a link too many hides that it is.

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
alone; a state that needs several steps is built by the steps of one program. `spec_check` also imports your `interp.ts` in Node, outside any page (`tools/cm6/replay.ts`): a browser global such as `KeyboardEvent` or `document` is read inside an op when it runs, never at module level. Time moves only by `clock.advance`;
input only by the `input.*` ops; the platform by the input's top-level `platform` (`linux` when absent). Geometry is a
function of the text: `tools/cm6/browser/ferrum-test.ttf` gives advances 0, 8 or 16 px by code point
(`tools/cm6/browser/font-classes.json`), and `docs/parity/ferrum-view/oracle/cm6/metrics.json` the line height and
character width the page measures.

**For every behavior** of your chunk (and your part's files), as `docs/workflow/specification.md` §5 item 3 says:
fixtures that a generator writes by running the program through your `interp.ts`, never by hand; an op per cm6
entry point with its kinds (`api`, `internal`, `identity`, `callbacks`, `harness`) and its arguments as data; every
number that is a position, offset or length passing between the program and cm6, results and callback arguments
included, marked in the op's header line and given its row of `raw/<c>-positions.jsonl` (`chunk, op, where, field,
text, source, evidence, note`: the schema of `docs/workflow/specification.md` §4) when you write the op. A number cm6
passes to a function your op makes (or that the function reads from what cm6 passes it) is `where` "callback", with
that op as `op`; the function records it through `p.passed(op, value)` (`tools/cm6/program.ts`), as
`log?.push(["lineMarker", ...p.passed("fn.lineMarker", [line.from, line.to]), line.top])`, so that the text classes
check sees it (M114). A position reaches the output as a number, never inside a string you build from it. The text
classes of `docs/workflow/specification.md` §5 item 3 for each behavior whose result is measured on text; the dimensions this package turns on (left
to right, right to left and mixed lines; wrapping on and off; replaced ranges, inline and block widgets; tabs; the
viewport's edges in a document taller than the editor; the platform where a branch reads it) where the behavior's
result turns on them; the consumer values the behavior lists. A behavior no program can reach in the page gets
`golden_note` with the reason, and stays without fixtures; one whose fixtures reach some of its branches keeps them, and its
`golden_note` names each branch they leave unreached as `` `<file>:<line>` `` and why no run reaches it. A platform or
a page state cm6 reads is set by the runner, not a reason (`docs/workflow/specification.md` §5 item 3). Each throw of `raw/<c>-throws.jsonl` gets the fixtures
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

## S4 lister, every lister run

You are S4 item 2's lister (`docs/workflow/specification.md` §8 item 2, `docs/parity/ferrum-view/plan.md` "S4: what
changes for this crate"). You write, from cm6's source only, what the skeleton join and coverage cannot show; you have
not seen your chunk's rows and must not: never open `docs/parity/ferrum-view/raw/<c>-behaviors.jsonl`, `-tests`,
`-throws`, `-questions`, `-skeleton`, `-contracts`, `-positions`, `fixtures/`, `oracle/cm6/<c>/`, `questions.md`, or
another chunk's files of those kinds, nor the S2 sections of this card. Your section names your chunk, its files and,
for a part, the units of its part.

**Start** with `python3 tools/cm6/unit_facts.py ferrum-view --files <your files>` (each inventory row of those files
with its units, DOM reads and branches; each unit's lines), its output sent to your working directory; your items are
its rows of your chunk not disposed `DROP` (the printer shows neither: take each row's `chunk` and `disposition` from
`docs/parity/ferrum-view/raw/inventory.jsonl`), your units those `python3 tools/chunk_checks.py ferrum-view <c> --scope`
prints. A unit with no row of its own goes under the item that reaches it. Read every unit of your items, and each helper it calls in this package and in `mirrors/cm6/state/src/`.

**Per item**, one line of `docs/parity/ferrum-view/raw/<c>-blind.jsonl` per entry (`item_id`, `kind`, `text`, `cm6`
`mirrors/cm6/view/src/<file>:<line>` or `:<a>-<b>` of at most 3 lines where you can):
- (i) `kind` `"result"`: each observable result or effect of code where no branch falls: a value returned, a
  transaction or effect dispatched, a measurement requested, a facet read, a DOM node or attribute written, with the
  line that produces it;
- (ii) `kind` `"dimension"`, with `dimension`: each dimension its results turn on, with the line where it turns, in this
  package or in the code of `@codemirror/state` it calls: the text classes (astral, CRLF, lone CR, U+2028,
  multi-code-point clusters) where a result is measured on text; left-to-right, right-to-left and mixed lines; wrapping
  on and off; replaced ranges, inline and block widgets; tabs; the viewport's edges in a document taller than the
  editor; lines whose height differs from the default; the platform where a branch reads `browser.*`; any other the
  code shows;
- (iii) `kind` `"call"`, with `reaches` (`<file>:<line> <symbol>` as the printer names the unit): each call that leads
  to an observable result through a table, a callback, a facet's functions or an interface matched without
  `implements`, with the unit it reaches.

Do not list the result of each branch: the skeleton join holds every branch to a behavior. An item with none of the
three gets one `"result"` entry for what it returns or does.

**Questions**: what cm6's code does not settle and bears on what Ferrum must do goes in your report, in the shape of
`CLAUDE.md` "Raising a question"; the orchestrator appends it to `raw/<c>-questions.jsonl`, which you do not open.

**Before you report**: `python3 tools/blind_pair.py ferrum-view <c> --check` passes (the list's form; it reads no
behavior). **Final report**: entries per kind and per item, the items with none of (ii), and anything in the source you
could not settle by reading, with `file:line`.

## tooltip lister

**Redoes:** none
<!-- refs:planned docs/parity/ferrum-view/raw/tooltip-blind.jsonl -->

Chunk `tooltip`: tooltips and their hover units, `dom.ts` `clipMargins`. Your files, for `--files`: `dom.ts,tooltip.ts`; your items are the printer's rows whose `chunk` is `tooltip`
and your units those `--scope` prints for it. Write `docs/parity/ferrum-view/raw/tooltip-blind.jsonl`.

## extension lister

**Redoes:** none
<!-- refs:planned docs/parity/ferrum-view/raw/extension-blind.jsonl -->

Chunk `extension`: the view's extension points (view plugins, facets of the view), keymaps and the platform flags. Your files, for `--files`: `browser.ts,extension.ts,keymap.ts`; your items are the printer's rows whose `chunk` is `extension`
and your units those `--scope` prints for it. Write `docs/parity/ferrum-view/raw/extension-blind.jsonl`.

## gutter lister

**Redoes:** none
<!-- refs:planned docs/parity/ferrum-view/raw/gutter-blind.jsonl -->

Chunk `gutter`: gutters, panels and dialogs. Your files, for `--files`: `dialog.ts,gutter.ts,panel.ts`; your items are the printer's rows whose `chunk` is `gutter`
and your units those `--scope` prints for it. Write `docs/parity/ferrum-view/raw/gutter-blind.jsonl`.

## motion lister

**Redoes:** none
<!-- refs:planned docs/parity/ferrum-view/raw/motion-blind.jsonl -->

Chunk `motion`: bidi order, cursor motion and the `EditorView` members of motion, coordinates and direction; the units of `editorview.ts` that `--scope` gives `motion`. Your files, for `--files`: `bidi.ts,cursor.ts,editorview.ts`; your items are the printer's rows whose `chunk` is `motion`
and your units those `--scope` prints for it. Write `docs/parity/ferrum-view/raw/motion-blind.jsonl`.

## render lister, part 1

**Redoes:** none
<!-- refs:planned docs/parity/ferrum-view/raw/render-blind.jsonl -->

Chunk `render`, part 1 of 4: `theme.ts`, `attributes.ts`, and the rows and units of other files disposed with D7 (themes, attributes, `styleModule`, the class rows of layers, gutters and dialogs, the widgets' `toDOM`, `updateDOM`, `coordsAt`, `destroy`, base-theme data). Your files, for `--files`: `attributes.ts,decoration.ts,dialog.ts,draw-selection.ts,editorview.ts,extension.ts,gutter.ts,layer.ts,theme.ts,tooltip.ts`; your items are the printer's rows of those files whose `chunk` is `render`, and your units those `--scope` prints in them. You write `docs/parity/ferrum-view/raw/render-blind.jsonl` first; parts 2 to 4 (`buildtile.ts`, `tile.ts`, `docview.ts`) append to it after you.

## render lister, part 2

**Redoes:** none

Chunk `render`, part 2 of 4: `buildtile.ts`, the building of the line and block tiles. Your files, for `--files`: `buildtile.ts`; your items are the printer's rows of those files whose `chunk` is `render`, and your units those `--scope` prints in them. Part 1 wrote `docs/parity/ferrum-view/raw/render-blind.jsonl`: append to it and leave its lines as they are.

## render lister, part 3

**Redoes:** none

Chunk `render`, part 3 of 4: `tile.ts`, the tile tree. Your files, for `--files`: `tile.ts`; your items are the printer's rows of those files whose `chunk` is `render`, and your units those `--scope` prints in them. Parts 1 and 2 wrote `docs/parity/ferrum-view/raw/render-blind.jsonl`: append to it and leave their lines as they are.

## render lister, part 4

**Redoes:** none

Chunk `render`, part 4 of 4: `docview.ts`, the document view. Your files, for `--files`: `docview.ts`; your items are the printer's rows of those files whose `chunk` is `render`, and your units those `--scope` prints in them. Parts 1 to 3 wrote `docs/parity/ferrum-view/raw/render-blind.jsonl`: append to it and leave their lines as they are; you are the chunk's last part.

## input lister, part 1

**Redoes:** none
<!-- refs:planned docs/parity/ferrum-view/raw/input-blind.jsonl -->

Chunk `input`, part 1 of 3: `input.ts` lines 1 to 335 and 871 to 1026 (the input state, keys, focus, composition, touch), `rectangular-selection.ts`, `dropcursor.ts`. Your files, for `--files`: `dropcursor.ts,input.ts,rectangular-selection.ts`; your items are the printer's rows of those files whose `chunk` is `input`, and your units those `--scope` prints in them (in `input.ts`, the units starting at lines 1 to 335 and 871 to 1026). You write `docs/parity/ferrum-view/raw/input-blind.jsonl` first; parts 2 and 3 append to it after you.

## input lister, part 2

**Redoes:** none

Chunk `input`, part 2 of 3: `input.ts` lines 336 to 870 (mouse selection, clipboard, drag and drop). Your files, for `--files`: `input.ts`; your items are the printer's rows of those files whose `chunk` is `input`, and your units those `--scope` prints in them (the units starting at lines 336 to 870). Part 1 wrote `docs/parity/ferrum-view/raw/input-blind.jsonl`: append to it and leave its lines as they are.

## input lister, part 3

**Redoes:** none

Chunk `input`, part 3 of 3: `domchange.ts`, `domobserver.ts` and the rows and units of other files disposed with D8 (`editorview.ts`, `extension.ts`, `WidgetType.ignoreEvent`, the gutters' `domEventHandlers`, the `ignoreEvent` of the placeholder, special-character and tab widgets). Your files, for `--files`: `decoration.ts,domchange.ts,domobserver.ts,editorview.ts,extension.ts,gutter.ts,placeholder.ts,special-chars.ts`; your items are the printer's rows of those files whose `chunk` is `input`, and your units those `--scope` prints in them. Parts 1 and 2 wrote `docs/parity/ferrum-view/raw/input-blind.jsonl`: append to it and leave their lines as they are; you are the chunk's last part.

## S4 matcher, every matcher run

You are S4 item 2's matcher (`docs/workflow/specification.md` §8 item 2, `docs/parity/ferrum-view/plan.md` "S4: what
changes for this crate"): you settle by running cm6 what your chunk's blind list shows that its rows may lack, and
write what is missing. Of the S2 sections read only: (a) its "Decisions in force", "Schemas" and "Questions"; (b) its
write list, "Read first", "The runner" and "For every behavior", which hold for every fixture and positions row you
write.

**Write only**, for your chunk `<c>`: what the S2 (b) write list names, with these widenings. In
`raw/<c>-behaviors.jsonl` and `raw/<c>-throws.jsonl`, new rows (ids after the item's last) and, in a row whose `text`
(of a throws row: `error`, `condition`) a run shows wrong or narrower than its input class, that field with a
`corrected` entry as the (b) list says. In `raw/<c>-tests.jsonl`, the fields your run section names. In
`raw/<c>-contracts.jsonl`, what your run section names. In `raw/<c>-blind.jsonl`, only a `settled` field on the entries
the pairing prints. New fixtures go in a new generator `oracle/cm6/<c>/gen-s4.ts`, which `order.json` already runs last
for your chunk: `fixtureWriter(path, false)`, ids from the one after the file's last, as
`docs/parity/ferrum-view/oracle/cm6/render/gen-4.ts` does. A change to an earlier generator (a fixture removed, an output reshaped) keeps every other fixture's id. Never
`raw/<c>-skeleton.jsonl`, the inventory, or another chunk's files.

**Start** with `python3 tools/blind_pair.py ferrum-view <c>`: (i) results and (iii) calls no behavior cites, and (ii)
each dimension with the item's behaviors and their fixtures' text classes (the full list in
`.scratch/blind-pair/ferrum-view-<c>.txt`). Then `python3 tools/spec_check.py ferrum-view --chunk <c> --no-run`, whose
coverage line names the sites of your scope with no reason (the list: its sites in `docs/parity/ferrum-view/raw/coverage.jsonl` that fall in
the units `python3 tools/chunk_checks.py ferrum-view <c> --scope` prints).

**For every entry the pairing prints**, read its `cm6` line and the behaviors of its item, and settle it by a run: a
fixture through your `interp.ts`, or a committed probe case where no op can reach it. A result or call a behavior
already states under other lines: that behavior and the fixture that shows it. One no behavior states: a new behavior
with its fixtures. A dimension the item's fixtures do not cross where the code turns on it: fixtures that cross it,
and where its result differs, the behavior that says so. Record each in the entry as `settled`: `{"how": "<one line>",
"behaviors": [ids], "fixtures": [ids], "probe": "<file> <case>"}` (`how` and one of `fixtures` or `probe`). An entry
you find wrong (no such result, a line that does not turn) is settled the same way, its `how` saying so.

**Also, for every row of your chunk:**
- each behavior or throws row with only a `golden_note`, and each row with a `corrected` field: read its text against
  cm6's code and correct it where it is wrong, as above;
- each `golden_note` that rests on a platform or a page state the runner now sets (`tools/cm6/browser.ts`, its header:
  the platforms `linux`, `mac`, `windows`, `android`, `ios`, `safari`, `gecko`; `tools/cm6/page.ts`: `page.resize`,
  `page.visualViewport`): give the row fixtures; remove a note they make untrue, and narrow one they leave partial to
  the branches still unreached, each as `` `<file>:<line>` `` with why no run reaches it;
- each coverage site of your scope: a fixture that reaches it, or that note on the behavior that owns its branch; where
  no behavior owns it, a line in your report (`file:line`, why no input reaches it or why it is out of scope), from
  which the orchestrator writes the `verification.md` `## Coverage` entry;
- each position cm6 passes to a function an op makes (M114, the S2 (b) "For every behavior" paragraph): `where`
  "callback", the number through `p.passed(op, value)`, and an astral fixture for each behavior the text classes then
  flag.

**Questions** you find go in `raw/<c>-questions.jsonl` as the S2 (a) "Questions" paragraph says, ids after the file's
last.

**Before you report**: `python3 tools/spec_check.py ferrum-view --chunk <c>` passes (give its last ten lines), and
`python3 tools/blind_pair.py ferrum-view <c> --settled` passes (give its last line). **Final report**: the entries
printed and how many each way settled (already stated, new behavior, new fixtures, wrong entry), the behaviors and
fixtures you added, the rows you corrected with their ids, the notes you removed or narrowed, the coverage sites left
with neither a fixture nor a note and why, the behaviors flagged by the text classes with their fixtures, your
questions' ids; then the two lines of `CLAUDE.md` "Reporting from a card".

## decoration matcher

**Redoes:** none
<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/decoration/gen-s4.ts -->

Chunk `decoration`: the decoration model, `MatchDecorator`, special characters, whitespace highlighting, the active line and the placeholder. Its blind list: `raw/decoration-blind.jsonl`. Coverage sites of your scope with no reason: 5. Your chunk is in `PRE_Q37` (`tools/chunk_checks.py`): give every row of `raw/decoration-contracts.jsonl` its `units` (`<file>:<line> <symbol>` as `tools/cm6/unit_facts.py` prints them), and add a row for each unit of your scope that reaches the platform and no row names (5 now: `python3 tools/chunk_checks.py ferrum-view decoration --no-text`, its contracts line); a unit whose every reach is through code not ported that no kept code reads gets a row with `kept: false` (Q39). Once a row has `units`, check 5 fails your chunk as any other.

## heights matcher, part 1

**Redoes:** none
<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/heights/gen-s4.ts -->

Chunk `heights`, part 1 of 2: `heightmap.ts`. Its blind list: `raw/heights-blind.jsonl`. You settle the entries the pairing prints whose `cm6` is in `heightmap.ts`, and do the row work of the common section for the rows and coverage sites of `heightmap.ts`; part 2 (`viewstate.ts`, `dom.ts`, `decoration.ts`, `editorview.ts`) runs after you, appends to your files and writes `gen-s4-2.ts`. Before you report, `blind_pair --settled` fails only on entries outside `heightmap.ts`: give their count.

## heights matcher, part 2

**Redoes:** none
<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/heights/gen-s4-2.ts -->

Chunk `heights`, part 2 of 2: `viewstate.ts` and the units of `dom.ts`, `decoration.ts` and `editorview.ts` that `--scope` gives `heights`. Part 1 settled the entries of `heightmap.ts` and wrote `oracle/cm6/heights/gen-s4.ts`: your new fixtures go in `docs/parity/ferrum-view/oracle/cm6/heights/gen-s4-2.ts`, which `order.json` runs after it, ids after its last; leave part 1's rows and `settled` fields as they are. Coverage sites of your scope with no reason: 14 for the chunk before part 1. Rows with a `corrected` field: 2. Your chunk is in `PRE_Q37` (`tools/chunk_checks.py`): give every row of `raw/heights-contracts.jsonl` its `units` (`<file>:<line> <symbol>` as `tools/cm6/unit_facts.py` prints them), and add a row for each unit of your scope that reaches the platform and no row names (7 now: `python3 tools/chunk_checks.py ferrum-view heights --no-text`, its contracts line); a unit whose every reach is through code not ported that no kept code reads gets a row with `kept: false` (Q39). Once a row has `units`, check 5 fails your chunk as any other.

## layer matcher

**Redoes:** none
<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/layer/gen-s4.ts -->

Chunk `layer`: layers and their markers, the drawn selection and cursor, scroll past end. Its blind list: `raw/layer-blind.jsonl`. Coverage sites of your scope with no reason: 12. Rows with only a `golden_note`: 3; with a `corrected` field: 4. The iOS, Firefox and Safari branches of `draw-selection.ts` and `layer.ts` that notes leave to a platform get fixtures under `ios`, `gecko` and `safari`. Your chunk is in `PRE_Q37` (`tools/chunk_checks.py`): give every row of `raw/layer-contracts.jsonl` its `units` (`<file>:<line> <symbol>` as `tools/cm6/unit_facts.py` prints them), and add a row for each unit of your scope that reaches the platform and no row names (12 now: `python3 tools/chunk_checks.py ferrum-view layer --no-text`, its contracts line); a unit whose every reach is through code not ported that no kept code reads gets a row with `kept: false` (Q39). Once a row has `units`, check 5 fails your chunk as any other.

## view matcher

**Redoes:** none
<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/view/gen-s4.ts -->

Chunk `view`: `EditorView` construction, `dispatch`, `update`, `setState`, configuration, the facets it declares, `Rect`, `flattenRect`, `scrollRectIntoView`. Its blind list: `raw/view-blind.jsonl`. Coverage sites of your scope with no reason: 26. Rows with only a `golden_note`: 2. Correct the `text` of `view.EditorView.update.B9`, with its `corrected` field, to say that a phrases change drops the pending scroll target (fixtures F0095, F0096; view-q6, `docs/decisions/ferrum-view.md` "2026-12-24 · The chunks' questions before S3"). Five positions rows of yours name a number cm6 passes to a function an op makes, written before M114: bring each to `where` "callback" with `p.passed`, and give an astral fixture to each behavior the text classes then flag. The iOS, Firefox and Safari branches that notes leave to a platform get fixtures under `ios`, `gecko` and `safari`. Your chunk is in `PRE_Q37` (`tools/chunk_checks.py`): give every row of `raw/view-contracts.jsonl` its `units` (`<file>:<line> <symbol>` as `tools/cm6/unit_facts.py` prints them), and add a row for each unit of your scope that reaches the platform and no row names (11 now: `python3 tools/chunk_checks.py ferrum-view view --no-text`, its contracts line); a unit whose every reach is through code not ported that no kept code reads gets a row with `kept: false` (Q39). Once a row has `units`, check 5 fails your chunk as any other.
