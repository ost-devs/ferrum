# spec-auditor card: ferrum-view, S2 (@codemirror/view 6.44.3, mirror commit a257380)

Your assignment names your chunk, your part (a) or (b), and, for a chunk cut into parts, the files of your part.
Everything you need is here; `docs/workflow/specification.md` §5–§6 is the method behind it and
`docs/parity/ferrum-view/plan.md` "S2: the chunks" the procedure, for when this card is not enough.

Run probes from the repository root: `npx tsx --tsconfig .harness/view/tsconfig.json <file>.ts` (a `.mts` file for top-level
`await`). Import cm6 as `"@codemirror/view"` and `"@codemirror/state"`, helpers as `"@harness/lib"` (`rng`, `capture`,
`encode`, `fixtureWriter`: `tools/cm6/oracle-lib.ts`), the language as `"@harness/program"`, the browser runner as
`"@harness/browser"` (`tools/cm6/browser.ts`, its header) and the page's ops as `"@harness/page"` (`tools/cm6/page.ts`).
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
  fixtures[], golden_note`. `id` `view.<item>.B<n>` (the inventory `item`); `item_id` the inventory id; `cm6`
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

## decoration (a), continued

**Continues:** S2 pilot, decoration (a)

**Redoes:** none

Files as the stopped run had them: `decoration.ts`, `matchdecorator.ts`, `special-chars.ts`, `highlight-space.ts`,
`active-line.ts`, `placeholder.ts` (36 rows, 70 units, 137 branch entries). No cm6 test file. Decisions:
`view.cm6.214.d1` (Q11), `view.cm6.187.d1` (Q12: `supportsTabSize` and the `TabWidget` units are `DROP`).
`WidgetType`'s `toDOM`, `updateDOM`, `coordsAt` and `destroy` are `CONTRACT` and their Rust form waits on Q29: record
what cm6 calls them with and does with their results.

The stopped run wrote, in `docs/parity/ferrum-view/raw/decoration-behaviors.jsonl`, 80 behaviors for the rows of
`decoration.ts` and `matchdecorator.ts`, and its probes under `docs/parity/ferrum-view/oracle/cm6/decoration/`
(`probe-decoration.ts` under tsx; `probe-page-match.ts` and `probe-page-ext.ts` in the page). They are committed as
written and no check has passed on them: read each against the card's items as your own, keep their ids, and change
what the code does not support. The rows it did not start, from its progress file:

From `docs/parity/ferrum-view/raw/decoration.progress`:
```
remaining: ["view.cm6.187", "view.cm6.189", "view.cm6.190", "view.cm6.270", "view.cm6.271", "view.cm6.303", "view.cm6.304", "view.cm6.305"]
```

Your items, all of the chunk: the behaviors of those 8 rows and of their files' units; every entry of
`decoration.ts` and `matchdecorator.ts` the join does not name (most are cited only through a range wider than 3 lines:
cite the entry's line); `raw/decoration-skeleton.jsonl`, `raw/decoration-throws.jsonl`,
`raw/decoration-contracts.jsonl` and `raw/decoration-questions.jsonl`, none written yet. Start with
`python3 tools/chunk_checks.py ferrum-view decoration --no-text`: its list of unnamed entries
(`.scratch/chunk-checks/ferrum-view-decoration-unnamed.jsonl`) is the join's part of your work. A probe that needs a
document runs with `npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts <probe.ts>`
(`probe-page-ext.ts` covers the four files not started: rerun it rather than writing it again).

## heights (a), part 2

**Redoes:** none

Files: `viewstate.ts`, the `EditorView` members of the viewport, heights and scaling (the rows of `editorview.ts`
whose `chunk` is `heights`), `dom.ts` `isScrolledToBottom`; part 1 wrote `heightmap.ts`'s behaviors: append to its
files and keep their ids, and read its behaviors where your units call `heightmap.ts`. Part 1 also wrote the
behaviors of the chunk's `decoration.ts` rows (`view.cm6.136`, `.137`, `.141` to `.145`: `estimatedHeight`,
`lineBreaks`, `BlockType`). A unit with no inventory row of its own has behaviors `view.<Class>.<member>.B<n>` (part 1:
`view.HeightMapGap.lineAt.B3`) with the `item_id` of the chunk's row that reaches it. Part 1's questions
`heights-q1` to `heights-q5` are in `raw/heights-questions.jsonl`; continue at `heights-q6`. No test file of yours:
part 1 filled `test-heightmap.ts`'s rows. Your check is the whole chunk's: `python3 tools/chunk_checks.py ferrum-view heights
--no-text`. Decisions: `view.cm6.150.d1` (Q13: `BigScaler` above 7e6 px, `viewstate.ts:206-211`, `:698-752`,
reproduced) and `view.cm6.004.d1` (Q14: line gaps as cm6 computes them, in UTF-16 converted to bytes).

## S2 (b): fixtures, every (b) run

Write only, for your chunk `<c>`: `docs/parity/ferrum-view/oracle/cm6/<c>/` (`interp.ts`, your generators, probes),
`fixtures/<c>.jsonl`, `raw/<c>-positions.jsonl`, and in `raw/<c>-behaviors.jsonl` and `raw/<c>-throws.jsonl` only the
fields `fixtures` and `golden_note`. `oracle/cm6/order.json` is the orchestrator's: it names your generators, which
`spec_check` runs in that order. A later part extends the `interp.ts` the earlier part wrote and appends to its files.

**Read first**, in this order: the headers of `tools/cm6/program.ts` (the one language: steps, expressions, `out`,
the language's ops, kinds, ops between steps), `tools/cm6/page.ts` (the browser ops your `interp.ts` registers with
`browserOps(lang)` and names in its header: `clock.advance`, `input.*`) and `tools/cm6/browser.ts` (the page, the clock,
platforms); then your chunk's behaviors file and the (a) run's report the orchestrator gives you. A chunk of
ferrum-state written the same way, for the shape of an `interp.ts` and a generator: `docs/parity/ferrum-state/oracle/cm6/text/`.

**The runner.** Your chunk runs in the page (`order.json` `engines`): a generator opens
`const b = await openBrowser({crate: "ferrum-view", chunk: "<c>"})`, puts `engine: await b.stamp(<platform>)` in
each input, writes `fixtureWriter(...)(item_id, behaviors, input, await b.run(input))`, and ends with `b.close()`.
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

## decoration (b)

**Redoes:** none

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/decoration/gen.ts -->

Files as in "decoration (a)". Your generator is `docs/parity/ferrum-view/oracle/cm6/decoration/gen.ts` (one file:
`order.json` names it). The (a) run's probes under `docs/parity/ferrum-view/oracle/cm6/decoration/` are yours to read
and keep; they are not generators.

## heights (b), part 1

**Redoes:** none

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/heights/interp.ts docs/parity/ferrum-view/oracle/cm6/heights/gen-1.ts -->

Files: `heightmap.ts`, with the chunk's `decoration.ts` rows (`view.cm6.136`, `.137`, `.141` to `.145`); your
behaviors are the ones of `raw/heights-behaviors.jsonl` whose `cm6` cites those files. Your generator is
`docs/parity/ferrum-view/oracle/cm6/heights/gen-1.ts` (`order.json` names it); you write
`docs/parity/ferrum-view/oracle/cm6/heights/interp.ts`, which part 2 extends. The (a) run's probe
`docs/parity/ferrum-view/oracle/cm6/heights/probe-heightmap-a.ts` builds a `HeightOracle` and a height map through cm6's
`__test` exports with no view: read it for the inputs that reach each behavior. A fixture records what cm6 gives, in
UTF-16 positions, whatever `heights-q1` (estimates counting characters) decides for Ferrum. Your check:
`python3 tools/spec_check.py ferrum-view --chunk heights` passes but for the behaviors of part 2's files, which have
no fixtures yet: give its failing lines and the count of those behaviors in each.
