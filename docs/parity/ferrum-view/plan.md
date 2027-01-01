# ferrum-view: plan

How `ferrum-view` goes through each stage (`docs/workflow/README.md` §1), written by the consultant from the crate and the ledger; the orchestrator follows it and writes the cards from it. It holds the procedure of the stage that runs or comes next, edited in place when a decision changes it; the standing rules every later stage of the crate follows; and a short summary of each closed stage (M64). Why each choice was made: `docs/decisions/ferrum-view.md`. What each run cost and did: `python3 tools/ledger.py report ferrum-view` and the evidence files. The procedure of a closed stage as it ran: `git show 3b275eec:docs/parity/ferrum-view/plan.md` for the specification. A step, a row, a run or a heading that a tool, a generator, a row, a card or a record cites and that this file does not hold (T1 to T8b, "S2: the chunks", "S4, survivors", "S5: the calls", "Runs ordered") is read there.

## Standing rules for every stage of the crate

### The browser

Everything that observes an `EditorView` needs a document: the update cycle, plugins, the viewport, heights, coordinates, motion, drawing and input. So this crate's fixtures are recorded by running cm6 in headless Chromium: `/usr/bin/chromium` here, Chrome for Testing at `CHROME_PATH` in a cloud session (`mirrors/claude-code-docs/en/cloud-environments.md:502`). A `golden_note` stays only for what no run of the page can produce (an operating system's input method outside the DevTools protocol, a screen reader, a second window), with that reason.

The runner (`tools/cm6/browser.ts`) has these properties, which every regeneration, the fresh seeds of G5 and the improvement delta rest on:
1. **One language.** A chunk's generators and its replay run cm6 in the page through `tools/cm6/program.ts` and the chunk's `interp.ts`, with every key read recorded, exactly as a chunk that runs in Node; `oracle/cm6/order.json` says per chunk which engine runs it, and `tools/spec_check.py` regenerates and replays a browser chunk byte for byte as it does a Node one.
2. **Layout that a small fake can reproduce.** No glyph comes from a font of the machine: the page uses only fonts the harness provides, at a fixed size and line height, in an editor of a fixed size at a device scale of 1, so that what cm6 measures is a function of the text alone. The metrics of each text class are in `oracle/cm6/metrics.json`, which the crate's layout fake is built from.
3. **The engine stamped.** Each browser fixture's input records the browser's product and version, the font files' hashes and the platform cm6 detected, as Node fixtures record `engine.unicode`; regenerating on another browser fails exactly when an output changes, which is a question about the reference (`docs/workflow/README.md` §5 "Versions").
4. **Time is the runner's.** `Date.now`, `performance.now`, `setTimeout` and `requestAnimationFrame` in the page are the runner's, advanced only by an op, so that a program observes cm6's timed behavior (measure cycles, hover delays, the input timing windows of `input.ts` and `domchange.ts`) and two runs give the same output.
5. **Input as the platform delivers it.** An op can deliver trusted input (keys, text, input-method composition, mouse) through the DevTools protocol's `Input` domain, besides the synthetic events cm6's own tests dispatch.
6. **The platform and the page state cm6 detects.** `mirrors/cm6/view/src/browser.ts:1` reads `navigator` once, at module load; a generator can run cm6 under each value of a flag of `browser.ts` that an in-scope branch reads (the operating systems mac, windows, linux, android and ios, and the browsers whose flags a kept branch tests, such as `gecko` and `safari`), one page per platform, set by `Emulation.setUserAgentOverride` and, for what it does not set (`navigator.vendor`, `maxTouchPoints`), by a script run before cm6 loads, as `docs/parity/ferrum-view/oracle/cm6/layer/probe-ios-shim.ts` did; and an op sets the page's visual viewport smaller than its window (the on-screen keyboard `mirrors/cm6/view/src/docview.ts:559` tests), and another resizes the window. A fixture under such a state records what cm6 computes under it in this engine, which is what Ferrum computes from the flag or the geometry its surface gives (D8); a branch whose state a tried run cannot set keeps its `golden_note`, citing that run (`docs/workflow/specification.md` §5 item 3, `docs/decisions/method.md` "2026-12-24 · Q40 and M115").
7. **Coverage.** The browser runs give V8 coverage of cm6's source, merged into `raw/coverage.jsonl` as the Node runs' is.
8. **cm6's tests.** The `webtest-*` files run in the same page setup through `tools/cm6/run_tests.ts`'s output format, so that `tools/oracle_patch.py improve` can run them under a patch.
9. **A fresh realm per program.** Each program runs in a JavaScript realm no earlier program ran in, in the page as under `tsx`, so that cm6's module state (the bidi analysis' arrays, `bidi.ts:43`, `:131`; keymap's pending prefix; plugins and facets defined at module level) starts as a page load leaves it, and a fixture's output depends on its own program alone: the state that Q15, Q16 and Q7 reproduce shows only through what the program itself ran (`docs/decisions/ferrum-view.md` "S2 chunks and figures").
10. **A program that does not end is recorded.** A program still running after a limit is stopped and recorded as `{"timeout": <ms>}`, as `tools/cm6/oracle-lib.ts` `runIsolated` records it under `tsx`, and replayed in the page to the same output; the limit is wall time, since the page's clock is the runner's (property 4), and the program after it runs as it would alone (property 9 gives it a fresh document). Ferrum's result for such a behavior is a deviation of D11's class (a), whose fixtures are not run.

A property the runner loses is a method question, never a weaker fixture. The runner runs a chunk's programs on several pages at once, each program still in its own realm: property 9 makes a program's output independent of which page ran it and when.

### The harness carries the adopted improvements of `ferrum-state`

Ferrum's view runs on Ferrum's state, so the view's fixtures record cm6's view on a state that gives what Ferrum's does (`docs/workflow/README.md` §1). `tools/cm6/setup_harness.py view --patches ferrum-state` loads the patch of every `adopted` row of `docs/parity/ferrum-state/raw/improvements.jsonl` (the hunks that write cm6, never those that write `ferrum-state`'s oracle), lists them in the harness's `harness.json` and in each fixture's `engine.patches`, and can also run a chunk on plain `@codemirror/state`. What `ferrum-view` inherits is the list of fixtures whose output differs between the two harnesses, each attributed to the one row whose patch alone makes the difference; the verdict counts it apart. A row `ferrum-state` adopts later is loaded the same way and the fixtures it changes are given again.

### A change of a row, a fixture, an op or a generator

Its producer makes it, never the consultant: a `spec-auditor` at `high` with the chunk's write paths (`docs/parity/ferrum-view/cards/spec-auditor.md`), 270,000 and 20,000 an item, all the items known at that moment in one run. Where Ferrum reproduces a behavior as its row states it, the row stays as it is. A deviation is a row of `raw/decisions.jsonl`, an improvement a row of `raw/improvements.jsonl` (D16), a Rust form goes in `design.md`. Before such a run reports, `python3 tools/spec_check.py ferrum-view --chunk <c>` passes for its chunks; at its merge also `--no-run`, and the runs below.

### The runs that give the reference again

By the orchestrator, with no other browser run on the machine. What each gives is in `design.md` §4.7, §11.1 and §11.2; each replaces its output, and a second run must give the same bytes.

- *Ferrum's cm6*, after any change of `oracle/ferrum-page/cm6.patch` or `nodes.patch`, or of a fixture. For every chunk but `render`: `python3 tools/oracle_patch.py ferrum-view differ --patch docs/parity/ferrum-view/oracle/ferrum-page/cm6.patch decoration heights layer tooltip view extension gutter motion input --write <dir> --out docs/parity/ferrum-view/oracle/ferrum-page/fixtures.jsonl`. For `render`: the same with `--patch docs/parity/ferrum-view/oracle/ferrum-page/cm6.patch,docs/parity/ferrum-view/oracle/ferrum-page/nodes.patch render` and `--except render:F1426,render:F1427,render:F1428`. Then the first command once more with `--out <dir>/again.jsonl`, whose lines of each chunk must be the committed ones: a fixture that differs between the two is a question (M135). With only some chunks named, the lines of the others stay. `<dir>` is a working directory of the run, emptied before it.
- *The window's rule*, after *Ferrum's cm6* where `input` or the patch changed: `python3 docs/parity/ferrum-view/oracle/ferrum-page/window.py` prints no record that breaks a rule of `design.md` §4.8.
- *Re-entry as Ferrum is*, after a change of the patch: `python3 tools/oracle_patch.py ferrum-view run reentry --patch docs/parity/ferrum-view/oracle/ferrum-page/cm6.patch docs/parity/ferrum-view/oracle/reentry/gen.ts --ferrum`, which writes the rows that differ from `matrix.jsonl`, `oracle/reentry/ferrum.jsonl`. A row that changes is read against `design.md` §4.7. `matrix.jsonl` itself is given by `npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/reentry/gen.ts`.
- *Surface answers*, after a change of a program `oracle/surface/programs.json` names: `npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/surface/gen.ts`, which writes `answers.jsonl`.

## Specification (closed 2027-01-01)

**Approved** at 8e94b515 for `@codemirror/view` 6.44.3, read with `@codemirror/state` 6.7.6 (`docs/decisions/ferrum-view.md` "2027-01-01 · S5 call 18 (5)"). What existed when it closed (the current counts: `python3 tools/spec_check.py ferrum-view`): 329 inventory rows (210 `CORE`, 108 `CONTRACT`, 11 `DROP`), the files kept in part disposed by unit (`raw/units.jsonl`); 1,785 behaviors; 394 cm6 test cases (207 `LOGIC-ONLY`, 67 `NEEDS LAYOUT`, 120 `DOM-ONLY`); 8,808 fixtures in ten chunks, all programs cm6 ran, 868 of them with another output under the patch of what Ferrum does otherwise; 198 contract rows; 83 decision rows; 108 improvement rows; of cm6's 5,371 mutants 4,970 killed, 71 cut off as hangs and 330 survivors with their reason; the design, `design.md`. The rates of the samples: `verification.md`.

- *S0, T0 to T8b*: the harness with `ferrum-state`'s patches, the TypeScript checker's facts, the browser runner, the checks of a chunk, the mutants of cm6's code, each tried before a step relied on it.
- *S1*: the facts in seven groups of files, then the dispositions; D7 and D8, confirmed by the maintainer on 2026-12-19.
- *S2*: ten chunks, behaviors by one run and fixtures by another; `decoration` and `heights` the pilot, `input` and `render` last, in parts.
- *S4*: a blind list and a matcher per chunk, the contract rows, the join, a measured sample with its fixes, the mutants and their survivors, a second sample with its fixes, a combination generator per chunk.
- *S5*: 18 consultant calls, one subject each (D4, confirmed on 2026-12-30; D5's rest; the design; the replay rows; the implementation's plan; the approval), and the runs they ordered.
- *S6*: the end-of-stage review (`docs/decisions/method.md`, the two entries of 2027-01-01 that name it).

It took 73 million tokens in 313 runs up to its last review: where they went, which step made the defects, and what changes for the next crate are in `docs/decisions/method.md` "2027-01-01 · The end-of-stage review of `ferrum-view`'s specification, part (a)".

## Implementation (not begun)
<!-- refs:planned crates/ferrum-view -->
<!-- refs:planned docs/parity/ferrum-view/implementation.md -->

Record: `docs/decisions/ferrum-view.md` "2026-12-31 · S5 call 17". What binds the code: `design.md`, `.claude/rules/decisions.md`, `.claude/rules/rust-naming-decisions.md`, `raw/decisions.jsonl`. What binds every crate: `docs/workflow/implementation.md` §2, §5, §7. The rules `ferrum-state` proved hold here as they are written there, read with this crate's names (`docs/parity/ferrum-state/plan.md`, "Standing rules for every stage that changes the crate": "A fixture that fails, and a check that is wrong", "The replayer", "Positions", "Ported tests and written tests", "Hand-off"); this section says only what differs.

**It starts when** the code delta of `ferrum-state` has merged, with the fixtures it changes here given again.

**The code delta of `ferrum-state` before it** is planned in `docs/parity/ferrum-state/plan.md`, at its own call `plan ferrum-state`. It holds `state.imp.005`, `.006`, `.026`, `.028`, `.030`, `.031`, the candidate `.029`, and the changes to that crate's API this crate's design asks for (a count of UTF-16 units kept by `Text`, `design.md` §7.3; `PartialEq` by allocation for `RangeSet`, §9.4; `docs/workflow/README.md` §4 "The public API during the foundation"). `.005`, `.030` and `.031` change results of cm6, and an adopted row of `ferrum-state` is a patch of this crate's oracle too; so before that call adopts them it has the number of this crate's fixtures each patch changes, from its generators run in a copy with the patch, and its plan holds the step that gives them again.

### What shapes the stage

- **Most fixtures need a drawn editor.** Of 8,808 fixtures, about 1,250 create no view. The rest run only once the state of a view, its drawing and the fake surface all exist. So the work starts with what runs alone, then takes the shortest way to the first drawn editor, and the features come after it, each with all its fixtures running from its first line of code.
- **The proof is the fixtures**, as for `ferrum-state`: whole programs whose output cm6 gave, or gave with the patch of what Ferrum does otherwise (`design.md` §4.7). Three things can make a replay pass or fail for a wrong reason here: the fake (kept honest by `design.md` §11.1), what is left out (the approved file), and the outputs that replace a recorded one (a list a run makes).
- **An op belongs to its chunk.** 171 names are used by more than one chunk, and in 113 of the 144 whose code can be compared the code differs. So an op is written per chunk; what the chunks share is the functions under it (mounting, an extension, a widget, a page action), in one module that each later test-writer extends.

### Units

In this order, one at a time: a unit's checks, then its code. `tools/impl_check.py` reads the table (`units`, with change 1 of "The tools first").

| Unit | cm6 files | Items | Behaviors | Chunk, fixtures | cm6 tests | Modules | Ops begun here |
|---|---|---|---|---|---|---|---|
| U1 heights (pilot) | `decoration.ts`, `heightmap.ts` | 59 | 187 | `heights`, 976 | `test-heightmap.ts` | `decoration`, `heightmap`, `pattern`, `error` | |
| U2 style | `theme.ts`, `attributes.ts` | 0 | 37 | none | none | `style`, `theme`, `attributes`, `element` | `render` |
| U3 view | `extension.ts`, `keymap.ts`, `dom.ts`, `viewstate.ts`, `editorview.ts` | 142 | 428 | `extension`, 451; `view`, 643 | `webtest-extension.ts` | `extension`, `keymap`, `dom`, `viewstate`, `editorview`, `event`, `surface` | |
| U4 render | `tile.ts`, `buildtile.ts`, `docview.ts` | 0 | 257 | `render`, 1,675 | `webtest-draw.ts`, `webtest-draw-decoration.ts` | `tile`, `buildtile`, `docview`, `drawn` | |
| U5 motion | `bidi.ts`, `cursor.ts` | 8 | 141 | `motion`, 519 | `webtest-bidi.ts`, `webtest-coords.ts`, `webtest-direction.ts`, `webtest-motion.ts` | `bidi`, `cursor` | |
| U6 input | `input.ts`, `domchange.ts`, `domobserver.ts`, `dropcursor.ts`, `rectangular-selection.ts` | 6 | 274 | `input`, 2,206 | `webtest-composition.ts`, `webtest-domchange.ts`, `webtest-events.ts` | `input`, `domchange`, `textinput`, `dropcursor`, `rectangularselection` | |
| U7 decoration | `matchdecorator.ts`, `special-chars.ts`, `placeholder.ts`, `highlight-space.ts`, `active-line.ts` | 12 | 67 | `decoration`, 608 | none | `matchdecorator`, `specialchars`, `placeholder`, `highlightspace`, `activeline` | |
| U8 gutter | `gutter.ts`, `panel.ts`, `dialog.ts` | 46 | 131 | `gutter`, 472 | none | `gutter`, `panel`, `dialog` | |
| U9 layer | `layer.ts`, `draw-selection.ts`, `scrollpastend.ts` | 28 | 117 | `layer`, 526 | none | `layer`, `drawselection`, `scrollpastend` | |
| U10 tooltip | `tooltip.ts` | 28 | 130 | `tooltip`, 732 | `webtest-hover.ts` | `tooltip` | |

Counts of 2027-01-01, by the cm6 file of a behavior's first citation; the code delta of `ferrum-state` can change the fixtures', which the orchestrator then corrects.

Why this order:
- **U1 first** because the height map runs with no view: 390 of the fixtures of `heights` and the 24 cases of `test-heightmap.ts`. `decoration.ts` goes with it, since the height map reads decorations.
- **U2 before U3** because mounting a view resolves its looks, and the fake lays lines out by them (`design.md` §5.6).
- **U3 before U4**: the state of a view decides what is drawn. At the end of U3 most programs stop where the drawing begins; at the end of U4 they run.
- **U5 before U6**, since a press asks for the position under the pointer. **U6 before the features**: 196 fixtures of `gutter` and 383 of `tooltip` press a key or move the pointer, and only 45 of `input` draw a gutter.
- U7 to U10 depend on little of each other. A program that reaches a later unit waits, and says which.

**A chunk whose ops are written in two parts.** `heights`: U1's checks write the 68 ops its 390 fixtures without a view use, U3's the other 68. `render`: U2's checks write the 77 ops of its 111 fixtures that mount no view, U4's the other 186. The part left is registered with a body of `todo!("U3")` (or `"U4"`), so that the list of ops is complete from the first step and the fixtures are `pending`.

### The combination fixtures

2,200 fixtures carry no behavior: 200 of each chunk, 400 of `input`. By call 1's rule:
1. They run like any other from the step that writes their chunk's ops. One that reaches a unit not yet written stops at its `todo!()` and is `pending`; one that does not is gated at once. The replayer so finds, fixture by fixture, the earliest step at which every unit the program reaches exists. At hand-off none is pending.
2. `tools/impl_check.py` prints them apart, per chunk and result. At the first replay of each code step the orchestrator copies the two lines (with behaviors, without) into the step's ledger row, before anything is fixed: E313 is measured from these.
3. One that fails is traced to its first differing op and to the unit that op reaches. If every fixture of that unit with a behavior passes, the unit lacks a behavior: it gets a row marked `added` and a fixture through the chunk's generator ("What the unit found"). Repairing the code until the combination passes is not enough.
4. An error thrown by the interpreter's own code is compared by name (`design.md` §13.5).

### The tools first

The orchestrator changes the tools before U0. Each change is accepted when it has been seen to fail on a defect made on purpose in a scratch copy, named in its ledger row, and when `python3 tools/impl_check.py ferrum-state tree` still passes. In `tools/impl_check.py`:
1. `units`: `webtest-*.ts` count as cm6 tests; the modules come from the column "Modules" where the table has it; a unit without a chunk stays for `checks` and `code`, and is not given to `tools/conf_check.py`.
2. `case_name` and `stem` take `webtest-` files; the name is that of `.claude/rules/rust-crates.md` Tests 3.
3. `ported` asks for the 274 cases of class `LOGIC-ONLY` and `NEEDS LAYOUT`. A `DOM-ONLY` case (120) is not ported: 101 name behaviors that all have fixtures, which the tool verifies at `handoff` against the replay; the other 19 it prints with their reason, and the consultant reads them there.
4. `annotation_scan` and `ferrum_pub.py`'s reader count `CONTRACT` items as in scope (108 beside the 210 `CORE`).
5. An op whose body is `todo!("U<n>")` is pending for that unit. `checks` and `code` of a unit fail on an op left for it or for an earlier one, and `registry` reads the column "Ops begun here" as chunks of the unit's checks.
6. `code` looks at the pending fixtures of every chunk begun so far, not of the unit's alone. With `--modules <names>` it checks one code step of a unit: no `todo!()` in those modules, 0 mismatches, and pending only at the modules left.
7. Fixtures with no behavior are counted apart, in `checks`, `code` and `handoff`.
8. An adopted row whose reference is `oracle/ferrum-page/` is counted from that list, not from `fixtures/improved/`. `tools/cm6/setup_harness.py --patches ferrum-view` loads `cm6.patch` for it, before the harness of `ferrum-language` is built.
9. `skeleton`: `raw/throws.jsonl` has no `implicit` kind here; the approval call reads the `# Panics` texts against `design.md` §1.6.
10. `core`: the language may live in another crate's `tests/replay/` ("The replayer").
11. `handoff --since` takes a commit for the fake and one for the shared modules of the replayer, written after U1.

`tools/trace_diff.py` and `error_entries` trace a fixture of `oracle/ferrum-page/fixtures.jsonl` on cm6 with the patch (`oracle_patch.patched`, `REPLAY_HARNESS`; `nodes.patch` too for `render`): against plain cm6 the first difference would be the patch's own.

### Steps

All at effort `high`: no deterministic check shows every error of any of them. One worker at a time, because a half-written module stops the build and the replay of whoever else works in the tree, and a worktree has no harness and no mirrors. The orchestrator's tools and cards run beside a worker.

**The design, read whole.** The sample of the design found a high mismatch in 8 of its 35 units with a statement (`docs/decisions/method.md` "2026-12-31 · The interval review at the approval of `ferrum-view`'s specification"). So each section is read before code is written from it, by one `verifier` a set ("How a set is read" below). The orchestrator draws each set when its turn comes, `python3 tools/spec_verify.py ferrum-view design-draw --sections <sections> --set <name>`, and commits it; the run passes `design-check --set <name>` before it reports.

| Set | Sections | Read before |
|---|---|---|
| `errors` | 1, 1.1, 1.2, 1.3, 1.4, 1.6, 2 | U0 |
| `core` | 9, 9.2, 9.3, 9.4, 9.6, 9.7 | U0 |
| `geometry` | 3, 3.1, 3.2, 3.3, 10, 10.1, 10.2, 10.3, 10.4 | U0 |
| `drawn` | 5, 5.1, 5.4, 5.5, 6, 6.1, 6.2, 6.3, 7, 7.1, 7.2, 7.3, 7.4 | U1 |
| `content` | 3.5, 3.6, 6.4, 6.5, 6.6, 6.7 | U3 |
| `rest` | unnamed (the decision rows no section names) | U3 |
| `press` | 4, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7 | U6 |
| `text` | 4.8, 4.10, 4.11, 4.12 | U6 |
| `parts` | 3.4, 8, 8.1, 8.2, 8.3, and every section of the sets before it, of which the tool leaves only the text written since | U8 |

- *How a set is read* (the verifier's card holds this; `docs/workflow/specification.md` §8 item 7). For each unit drawn, the run lists each statement it makes of what cm6, a browser or a mirrored package does (an order to Ferrum is no such statement, unless it says that this is what cm6 does), and checks it against the source or by a run of its own on cm6, for every case the statement covers: a rule stated for a class (every button, any press, each method, nothing reads) is run on a case of each kind the code tells apart, and an equality with a function's result compares every field of that result. The unit's own citation is read, and does not settle it. A statement a replayed fixture shows is `shown`, with the fixture, and gets no probe. An order to the core or to a surface that holds under a condition or for a class is read too: the run lists the kinds of case it can meet, from cm6's code and from the contract (a change before, inside, across, at an edge of and over the whole of the range the order speaks of; an update refused; a panic; each source of the event: key, press, touch, system menu, assistive program; a view not editable or without the focus), and says which the unit, or the section it points to, leaves without an answer or answers wrongly: one row for the order, a mismatch where one is left, high where the person editing would lose text, a selection or a way in. One row a statement in the set's `outcomes.jsonl` under `raw/verify-design/`, its evidence the run's command and output or the `file:line` read. It writes no other committed file and fixes nothing; a probe worth keeping is named in its report.
- *Not read:* 5.2, 5.3 and 5.6, whose results the browser gave in generated fixtures (`view.EditorView.mountStyles.B7` on); 11.1, whose rules the target `surface` compares with 861 programs of the page; 1.5, 4.9, 9.1, 9.5, 11.2 to 11.4, 12 and 13, which say how Ferrum's own work is done, or replace a mechanism whose result the fixtures compare.
- *Figure:* 420,000 a set, the factor of Opus 5.6 included: 180,000, and 5,400 for each statement probed, which the sample's 57 give; 1,500 for one shown by a fixture, a guess the first set tests. The nine come to 3.8 million.
- *What was found* goes to one consultant call a set, before the step the table names. A correction that a fixture can show also gets one, through the chunk's generator.
- *When it stops being worth it:* after `errors`, `core` and `geometry` the consultant reads the rate. Below one unit with a high mismatch in 20 read, the sets that remain are sampled, 15 units each, and read whole only where that finds one.

**U0, the skeleton.** An `implementer`, two runs in sequence. (a) the crate and the workspace member; the modules cm6 has no file for (`error`, `pattern`, `surface`, `event`, `element`, `drawn`, `style`) and the values (`attributes`, `decoration`, `heightmap`, `bidi`, `dom`). (b) every other module of `design.md` §9.1, `__test` with what the `test` and `identity` rows of `raw/replay.jsonl` need, and `docs/parity/ferrum-view/implementation.md`. Every public item has its signature, doc comment, annotations and `# Panics` text; every body is `todo!()`. The facets are defined in the order of `design.md` §9.6. Each method of `Surface` lists the cm6 call sites it replaces. Check: `impl_check skeleton`. Then a consultant call approves the signatures against `design.md` §1.6, §9 and §10.

**R, the replayer's core.** A `test-writer`. It reads `ferrum-state`'s replayer where it is, and copies none of it: the test target of this crate declares `#[path = "../../ferrum-state/tests/replay"] mod replay { … }` with the modules it uses, whose own paths (`crate::replay::…`) then hold as written, and its own modules sit beside it. So `ferrum-state`'s language, conversions, driver and ops have one text. Its items:
1. `crates/ferrum-state/tests/replay/driver.rs` takes the crate's name and its list of chunks from the target that runs it. Nothing else changes there: the report of `ferrum-state` is byte for byte the same before and after, which the orchestrator compares, and the change is listed in its `implementation.md`.
2. The driver of this crate: one page to a program (`design.md` §13.1), the ops of `tools/cm6/page.ts`, the list of `oracle/ferrum-page/`, the rules of `design.md` §13.3 to §13.6, each with a literal test.

Check: `impl_check core`.

**F, the fake**, after U2's code. A `test-writer` writes `ferrum-view-fake` (`design.md` §11.1); before its card the orchestrator commits the empty package, its place in the workspace and the dev-dependency, which the role cannot write. What can be tested with no view has tests of its own: advances, rows and rectangles from `oracle/cm6/metrics.json`, the order in a row from the reads of `oracle/design/bidi-order.rs`. The comparison with the rows of `oracle/surface/answers.jsonl` is written now as a test target `surface` of this crate, runs its programs through the replayer, and is pending until U4.

**Each unit.**
1. *Checks*, by a `test-writer` that has not seen the unit's code: the chunk's ops, the unit's ported cases, its written tests ("Written tests" below). Committed before the unit's code. Check: `impl_check checks <unit>`.
2. *Code*, by an `implementer`: whole functions ported from cm6's source, not from the rows. It lists in `implementation.md` each mechanism of `design.md` §12.1 it replaced, each case of cm6 with no behavior row, each check it believes wrong. Check: `impl_check code <unit> --since <commit>`, with `--modules` for a step that is not the unit's last.
3. *What the unit found*, only when the consultant names a case (as `ferrum-state` ran it: `git show a512703:docs/parity/ferrum-state/plan.md`, "Each unit", step 3). All the unit's cases go to one run, since most of such a run is its fixed part. At its merge: `spec_check ferrum-view --chunk <c>` for its chunks, `spec_check ferrum-view --no-run` (seconds, every chunk's rows and contracts), and *Ferrum's cm6* ("The runs that give the reference again") with its chunks alone, which keeps the other chunks' lines. The whole `spec_check` (32 minutes) and *Ferrum's cm6* on every chunk (17) run once, before `handoff`, and no `survived` mutant is run again for a fixture added (`docs/workflow/specification.md` §8 item 6).

A question blocks only what it names. The consultant is called once per unit, after its code, with everything the unit raised, and before that only for a question that stops the code step.

**The steps of a unit with more than one run.**
- U3 checks: the 68 ops left of `heights`; chunk `extension`; chunk `view`. U3 code: `extension`, `keymap`, `dom`, `event`; then `viewstate`; then `editorview`, with what mounting and every update reach of files whose unit comes later: the construction of the input state; the reports of `design.md` §3.2 (`domobserver.ts:112`, `:123-133`, `:139-170`), which the fake gives from the first program; and of `textinput` the window and what an update does to it (`domobserver.ts:558-576`, `:680-779`). Their fixtures are in `input`, so U6's checks are the first to test them whole. What an input method's own events do stays with U6.
- U4 checks: the 186 ops left of `render`, in two runs; then two runs of written tests (below). U4 code: `tile`; `buildtile`; `docview` and `drawn`, whose run ends with every fixture that was waiting for a drawing. This last step is the first at which the core and the fake meet. With the drawn tree equal, a difference in the target `surface` is the fake's, and is repaired by its author with a run of the page beside it. That target passes whole before U5.
- U5: `bidi.ts` with `webtest-bidi.ts`, then `cursor.ts` with the rest, for checks and for code.
- U6 checks: the ops in two runs: those of keys, focus, touch and composition (`input.ts` lines 1 to 335 and 871 to 1026, `domchange.ts`, `domobserver.ts`), then those of the mouse, the clipboard and drops (lines 336 to 870, `rectangular-selection.ts`, `dropcursor.ts`). U6 code: `input.ts`; then the other four files.
- U8 code: `gutter.ts`; then `panel.ts` and `dialog.ts`.

### Written tests

`design.md` §11.2 says what each shows and where its values come from. When each is written:

| With | Tests |
|---|---|
| U4's checks, first run | the 4,050 pairs and 90 throws of `oracle/reentry/matrix.jsonl`, with the 17 rows of `ferrum.jsonl` (9 pairs, 8 throws) in place of theirs, by one driver that reads the files, pending like fixtures where they reach a later unit |
| U4's checks, second run | a view closed from inside; nothing keeps a dropped view alive; the messages of Ferrum's own; depth; work bounded by what is drawn |
| U6's checks, second run | the marked text when another change replaces it; a selection the platform makes in an editable view without the focus; the text input switched off and on |
| U8's checks | the target of a press that has left the column |
| U10's checks | later work (a waker, a `poll()` with nothing to do, a late answer) |
| the unit of the row | the deviation rows with no fixture; the behaviors with a `golden_note` that Ferrum can express |

They come with U4 and not at the end because the rule they test, that no cell of the view is held while the application's code runs (`design.md` §9.2), shapes all the code of the core: a breach found after ten units would be repaired in all of them.

### The pilot, and what is read after it

U1 is the pilot, with U0 and R before it. The consultant's review reads: the cost of each step against its figure; the rounds of wrong checks; the questions; what each card lacked or carried unused; and whether two runs of one chunk's checks cost less as one (the fixed part below is half of most). It refits the figures. Two later points measure what U1 cannot, and the interval review nearest to each reads it: the first ops that go through the fake (U3's checks), and the first drawing (U4's code).

### Budgets

Tokens, as `docs/workflow/README.md` §5 counts them; the price is the figure times 1.8 for Opus 5.6. Checks: 270,000 for a run, 2,700 for an op whose name is new, 1,350 for one whose name an earlier chunk wrote, 1,700 for a ported case. The three constants are fitted on the five checks steps of `ferrum-state`, which they give within 13%; the figure for a name already written is a guess the pilot cannot test and U3 does. Code: 490 for each line of cm6 that is neither blank, a comment nor in a dropped unit, which gives `ferrum-state`'s four code steps within 14%.

| Step | Runs, in thousands | Price of the step |
|---|---|---|
| U0 skeleton | 350, 400 | 1,350 |
| R | 250 | 450 |
| U1 heights | checks 490; code 110 (`decoration`), 300 (`heightmap`) | 1,620 |
| U2 style | checks 480; code 300 | 1,400 |
| F the fake | 350 | 630 |
| U3 view | checks 450, 520, 550; code 320, 280, 400 | 4,540 |
| U4 render | checks 500, 500; written 300, 300; code 170, 240, 320 | 4,190 |
| U5 motion | checks 620, 450; code 160, 160 | 2,500 |
| U6 input | checks 500, 500; code 300, 280 | 2,840 |
| U7 decoration | checks 490; code 170 | 1,190 |
| U8 gutter | checks 580; code 210, 140 | 1,670 |
| U9 layer | checks 440; code 170 | 1,100 |
| U10 tooltip | checks 520; code 340 | 1,550 |
| a round of a check that is wrong | 60 | 110 each, counted apart |
| what a unit found | 270, and 20 for each case | as written: a figure of Opus 5.6 (`docs/workflow/README.md` §5) |

The 39 runs come to about 25 million, and the nine readings of the design to 3.8. With some 20 rounds, a run for what each of the ten units found and some 30 consultant calls at 480,000, the stage is expected at about 48 million, against 71.0 for the specification.

No run is cut further (`docs/workflow/README.md` §5 "Budgets"). It marks a checkpoint at each group of ops or each file.

### The end

In order: the orchestrator writes `fixtures/no-counterpart.jsonl` from the replayer and lists the lines of `src/` no check reaches; the consultant, in one call, approves the file by reason, judges the lines, and makes the end-of-stage review; the rounds it names; `handoff` passes whole. To `ferrum-state`'s hand-off list this crate adds:
- the ten chunks at 0 mismatches and 0 pending, the combination fixtures included, and those of `oracle/ferrum-page/fixtures.jsonl` compared with their output there; the target `surface` and the tests of `oracle/reentry/` passing whole;
- every change to the fake after its first commit names the run of the page it rests on (`design.md` §11.1);
- the `Send` and `Sync` list of `design.md` §9.5 compiled both ways;
- `THIRD-PARTY-NOTICES.md` holds the notice of each `@marijn` or cm6 dependency whose code was ported.
