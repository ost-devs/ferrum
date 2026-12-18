# ferrum-view: plan

How `ferrum-view` goes through each stage (`docs/workflow/README.md` §1), written by the consultant from the crate and the ledger; the orchestrator follows it and writes the cards from it. It holds the procedure of the stage that runs, edited in place when a decision changes it; the standing rules every later stage of the crate follows; and a short summary of each closed stage (M64). Why each choice was made: `docs/decisions/ferrum-view.md`. What each run cost and did: `python3 tools/ledger.py report ferrum-view` and the evidence files.

<!-- refs:planned docs/parity/ferrum-view/design.md -->

## Specification (in force)

### What the tools show at S0

`@codemirror/view` 6.44.3, read with `@codemirror/state` 6.7.6 (a028596, 9feb085): `raw/inventory.jsonl` 333 rows, `raw/files.jsonl` 35 source files (13,117 lines without the README), `raw/tests.jsonl` 392 cases from 12 files. Of those cases only the 24 of `test-heightmap.ts` run without a browser; the 368 of the eleven `webtest-*` files mount an `EditorView` in a document. Thirteen source files hold no exported row, and some of them hold much of what the exported rows do: the viewport and heights behind `EditorView.viewport` and `lineBlockAt` are `viewstate.ts`, cursor motion is `cursor.ts`. The package is three times the source of `@codemirror/state`, whose specification cost 15 million tokens, 7.66 million of them a sample loop the method no longer runs.

### The browser

Everything that observes an `EditorView` needs a document: the update cycle, plugins, the viewport, heights, coordinates, motion, drawing and input. For this package that is most behaviors, so the rule of `docs/workflow/specification.md` §5 item 3 that gives such a behavior only a `golden_note` and cm6's own test assertions would leave most of the crate without generators, coverage or the fresh cases of conformance G5. This crate records them instead by running cm6 in headless Chromium, which runs without a display: `/usr/bin/chromium` here (Chromium 156.0.8078.129 laid out a page with `--headless=new`, 2026-12-17), Chrome for Testing at `CHROME_PATH` in a cloud session (`mirrors/claude-code-docs/en/cloud-environments.md:502`). A `golden_note` stays only for what no run of the page can produce (an operating system's input method outside the DevTools protocol, a screen reader, a second window), with that reason.

The runner (step T2) must have these properties, each shown by its trial before S2 relies on it:
1. **One language.** A chunk's generators and its replay run cm6 in the page through `tools/cm6/program.ts` and the chunk's `interp.ts`, with every key read recorded, exactly as a chunk that runs in Node; `oracle/cm6/order.json` says per chunk which engine runs it, and `tools/spec_check.py` regenerates and replays a browser chunk byte for byte as it does a Node one.
2. **Layout that a small fake can reproduce.** No glyph comes from a font of the machine: the page uses only fonts the harness provides, at a fixed size and line height, in an editor of a fixed size at a device scale of 1, so that what cm6 measures is a function of the text alone. Shown by a run that lists, for a node of each text class the generators use (ASCII, BMP non-ASCII, astral, CJK, Arabic and Hebrew, combining marks, emoji, tab), the fonts that rendered it, and the advance and height of one character of each. The runner writes those metrics to a committed file of the oracle, which the crate's layout fake is built from at S5.
3. **The engine stamped.** Each browser fixture's input records the browser's product and version, the font files' hashes and the platform cm6 detected, as Node fixtures record `engine.unicode`; regenerating on another browser fails exactly when an output changes, which is a question about the reference (`docs/workflow/README.md` §5 "Versions"). Either the harness pins one browser build and every session uses it, or the trial shows that the build here and one other give the same outputs on the pilot's fixtures; the runner's tools row says which.
4. **Time is the runner's.** `Date.now`, `performance.now`, `setTimeout` and `requestAnimationFrame` in the page are the runner's, advanced only by an op, so that a program observes cm6's timed behavior (measure cycles, hover delays, the input timing windows of `input.ts` and `domchange.ts`) and two runs give the same output.
5. **Input as the platform delivers it.** An op can deliver trusted input (keys, text, input-method composition, mouse) through the DevTools protocol's `Input` domain, besides the synthetic events cm6's own tests dispatch.
6. **The platform cm6 detects.** `mirrors/cm6/view/src/browser.ts:1` reads `navigator` once, at module load; a generator can run cm6 under the operating system an in-scope branch distinguishes (mac, windows, linux), one page per platform.
7. **Coverage.** The browser runs give V8 coverage of cm6's source, merged into `raw/coverage.jsonl` as the Node runs' is.
8. **cm6's tests.** The `webtest-*` files run in the same page setup through `tools/cm6/run_tests.ts`'s output format, so that S2 cites which cases pass here and `tools/oracle_patch.py improve` can run them under a patch.

A property the runner cannot have is a method question before S2, never a weaker fixture.

### The harness carries the adopted improvements of `ferrum-state`

`docs/workflow/README.md` §1 starts a crate's specification "with the adopted patches loaded in its harness": Ferrum's view runs on Ferrum's state, so the view's fixtures record cm6's view on a state that gives what Ferrum's does. The harness of S0 was built without them, before `tools/cm6/setup_harness.py` could load them; T0 gave it the option `--patches` (01117c2). Step T0 loads the patches of the ten `adopted` rows of `docs/parity/ferrum-state/raw/improvements.jsonl` (the hunks that write `cm6/state/src/` or `node_modules/`, never those that write `ferrum-state`'s oracle), lists them in the harness's `harness.json` and in the browser stamp, and keeps a way to run any chunk on plain `@codemirror/state`. At S4 the tool lists every fixture whose output differs between the two harnesses, each attributed to the one row whose patch alone makes the difference: that list is what `ferrum-view` inherits from `ferrum-state`'s improvements, and the verdict counts it apart. A row S5 adopts before ferrum-view's implementation (`state.imp.004`, `.005`, `.006`, `.020`) is loaded the same way and the fixtures regenerated.

### Steps, in order

| Step | Who, effort | Work | Figure |
|---|---|---|---|
| T0 | orchestrator | the harness with the adopted patches, as above; trial: every patch applies, and a probe of `findClusterBreak` on a cluster where `state.imp.001` changes the result gives the improved result in the harness and cm6's under the plain option. Reopened 2026-12-18 (`docs/decisions/ferrum-view.md` "T0 reopened"): `state.imp.001`'s patch writes `dist/index.cjs` of `@marijn/find-cluster-break`, the file Node's `require` reads, and a bundle for the page reads `src/index.js` (the package's `exports` `import`), which no patch writes. Done when the patch writes every file the package's `exports` names, a probe gives the improved result both under `tsx` and from a bundle made with esbuild `--platform=browser`, and `python3 tools/oracle_patch.py ferrum-state improve state.imp.001` gives the outputs it gave before the change | not measured |
| T1 | orchestrator | the reference tool of `docs/workflow/specification.md` §9 S1 (`used_by` from the TypeScript checker over `mirrors/cm6/*/src`); trial: run on `@codemirror/state`, every difference from `docs/parity/ferrum-state/raw/inventory.jsonl`'s `used_by` read and explained. The same checker also writes, for every function, method and accessor of `mirrors/cm6/view/src` (top-level or in a class, named by file, symbol and line): (i) *platform reach*, each identifier whose declaration is in `lib.dom.d.ts` with its line, and the functions of the package it calls, so that the transitive reach to the DOM and the browser, and `reached_from` (the inventory rows that reach it), are a join; (ii) *the branch skeleton*, each `if`, conditional expression, `&&`/`\|\|`/`??` that chooses a value, `switch` case, loop, early `return` and `throw`, with its line. Trial of (i): the identifiers it lists for `docview.ts` and `heightmap.ts` read against their source, every one a DOM or browser read and none missing from five functions chosen by the orchestrator. Trial of (ii): run on `@codemirror/state`, every skeleton entry of its in-scope functions joined to `docs/parity/ferrum-state/raw/behaviors.jsonl` by `cm6` `file:line`; the output is the count of entries no behavior names and of behaviors no entry names, each list committed beside the tool. A prototype of (i) (2026-12-18, the consultant's scratch, not committed) counted 822 functions in 1.7 seconds, 272 of them with a direct DOM read | not measured |
| T1 review | consultant, a call `plan ferrum-view specification` | from T1's outputs and trials: what the S1 facts runs still write by reading (the plan's guess: `does` and the judgment of mixed functions), what the S2 (a) runs write from the skeleton, and what S4's blind lister reads, with their figures. The rows S1 facts, S2 and S4 of this table and the sections "S1 facts: the groups" and "S4: what changes for this crate" stand until this call rewrites them; no S1 run starts before it | 250,000 |
| T2 | orchestrator, beside S1 | the browser runner with properties 1 to 8 and `spec_check` support for browser chunks; trial on a throwaway chunk of two ops, one that reads geometry, seen to fail when the font size changes; and, in the page, every patch `harness.json` lists is in effect: a probe of each adopted row of `ferrum-state` gives in the page what it gives under `tsx` in the same harness, `state.imp.001`'s probe on the inputs of that row's committed fixtures (which also shows that the page's `Intl.Segmenter` agrees with Node's on them; the stamp of property 3 records the page's Unicode version) | not measured |
| S1 facts | 7 `spec-auditor`s, `high`, at most 4 at a time | the groups below | 150,000 each, 1,050,000 |
| S1 dispositions | consultant | first call: groups F6 and F7 and the drafts of D7 and D8; then the rest by group; the last call writes each in-scope row's `chunk`, the S2 table and its figures | 750,000 in up to 3 calls |
| S2 pilot | 2 chunks, `decoration` and `heights`, each 2 `spec-auditor` runs, `high` | (a) behaviors, test rows, throws, contract questions, questions; (b) the interpreter, generators, fixtures and positions rows | (a) 180,000, (b) 260,000 per chunk |
| pilot review | consultant | the runs' measured sizes, the runner on real chunks, `docs/workflow/specification.md` §5 item 3 for browser chunks, the rest of S2 | 250,000 |
| S2 | the other chunks, as the pilot review leaves them; `input` and `render` last | as the pilot | 440,000 per chunk, about 3,500,000 |
| S3 | orchestrator | `docs/workflow/specification.md` §7, by joins of the chunk files; no agent writes a derived file | not measured |
| S4 | orchestrator (item 1); per chunk a blind `spec-auditor` lister and a matcher (item 2); one `verifier` (item 3); fixers | `docs/workflow/specification.md` §8, with the pairing tool below | 300,000 per chunk, plus 900,000 |
| S5 | consultant, with `cm6-researcher` and `rust-researcher` runs for facts | the decisions below, `design.md`, the "Implementation" section of this plan, the approval | 2,300,000 in calls of one subject each |
| S6 | consultant (a), three `coherence-reviewer`s (b), consultant (c) | `docs/workflow/README.md` §7 item 2 | 1,250,000 |

The figures before the dispositions are a guess from `ferrum-state`'s runs (`python3 tools/ledger.py report ferrum-state`) scaled by lines read; the dispositions call writes S2's figures from the chunks it lists, and the pilot review refits them from the pilot's runs (`tools/ledger.py usage --timeline`). S2's (b) runs edit one `interp.ts` each and stay whole within the largest fixtures run of `ferrum-state` that finished whole, as `docs/workflow/README.md` §5 "Budgets" allows for a run whose item groups edit one module.

After S6, before ferrum-view's implementation: a code delta of `ferrum-state` (`state.imp.026`, `.028`, the candidate `.029`, the rows S5 adopts, and the changes to its API that S5's design asks for, `docs/workflow/README.md` §4 "The public API during the foundation"), planned in `docs/parity/ferrum-state/plan.md` at its own plan call.

### S1 facts: the groups

Each run writes `raw/s1-<group>.jsonl`: the facts of `docs/workflow/specification.md` §4 (`does`, `platform`, `used_by`) of each inventory row and each file of its group, starting `used_by` from T1's list and judging each reference, with a grep for members read through `any` (§9 S1). For each top-level function and class of a file that has no inventory row, it writes a row of `raw/internals-<group>.jsonl`: `file, symbol, line, does, reads` (what it reads and writes: the state, decorations, the DOM, the browser, timers, with `file:line`), `reached_from` (the exported rows that reach it). The dispositions of those files and of the render model and input rest on these rows. The orchestrator merges the first file into `raw/inventory.jsonl` and `raw/files.jsonl` by id, a join.

| Group | Files | Rows | Lines |
|---|---|---|---|
| F1 | `editorview.ts` | 92 | 1,290 |
| F2 | `extension.ts`, `keymap.ts` with the parts of `w3c-keyname` it reads, `tooltip.ts` | 73 | 1,721 |
| F3 | `decoration.ts`, `matchdecorator.ts`, `special-chars.ts`, `highlight-space.ts`, `active-line.ts`, `placeholder.ts`, `heightmap.ts`, `viewstate.ts` | 71 | 2,401 |
| F4 | `bidi.ts`, `cursor.ts`, `layer.ts`, `draw-selection.ts`, `rectangular-selection.ts`, `dropcursor.ts`, `scrollpastend.ts` | 39 | 1,574 |
| F5 | `gutter.ts`, `panel.ts`, `dialog.ts` | 46 | 909 |
| F6 | `docview.ts`, `tile.ts`, `buildtile.ts`, `dom.ts`, `attributes.ts`, `theme.ts` with the parts of `style-mod` it reads, `browser.ts`, `index.ts` | 9 | 3,069 |
| F7 | `input.ts`, `domchange.ts`, `domobserver.ts`, `domreader.ts`, `editcontext.d.ts` | 3 | 2,353 |

F6 and F7 run first: the first dispositions call reads them. F6 records, per function, what computes from the state and the decorations alone (which content a line holds, how marks nest, where widgets go, which attributes a line or a mark carries) and what builds or reconciles DOM nodes. F7 records what each event handler computes from the state and what it reads from the DOM or the event, and what the browser delivers (`beforeinput`, composition events, `EditContext`).

### S2: the chunks

Provisional until the dispositions call, which moves a row whose disposition is `DROP` out of S2 and gives a file whose every item is `DROP` no chunk. Rows of `editorview.ts` go to the chunk whose helpers implement them, so that one reading serves an item and its helpers.

| Chunk | cm6 files | Rows | Test files |
|---|---|---|---|
| decoration (pilot) | `decoration.ts`, `matchdecorator.ts`, `special-chars.ts`, `highlight-space.ts`, `active-line.ts`, `placeholder.ts` | 62 | none |
| heights (pilot) | `heightmap.ts`, `viewstate.ts`; the `EditorView` members of the viewport, heights and scaling | about 26 | `test-heightmap.ts` (24) |
| view | `editorview.ts`, the rest: construction, `dispatch`, `update`, `setState`, configuration, the facets it declares | about 45 | none |
| extension | `extension.ts`, `keymap.ts` | 45 | `webtest-extension.ts` (6) |
| motion | `cursor.ts`, `bidi.ts`; the `EditorView` members of motion, coordinates and direction | about 25 | `webtest-bidi.ts` (134), `webtest-coords.ts` (31), `webtest-motion.ts` (2), `webtest-direction.ts` (2) |
| layer | `layer.ts`, `draw-selection.ts`, `rectangular-selection.ts`, `dropcursor.ts`, `scrollpastend.ts` | 39 | none |
| tooltip | `tooltip.ts` | 28 | `webtest-hover.ts` (4) |
| gutter | `gutter.ts`, `panel.ts`, `dialog.ts` | 46 | none |
| input | `input.ts`, `domchange.ts`, `domobserver.ts`, `domreader.ts` | after D8 | `webtest-composition.ts` (30), `webtest-domchange.ts` (28), `webtest-events.ts` (7) |
| render | what of `docview.ts`, `tile.ts`, `buildtile.ts`, `attributes.ts`, `theme.ts` the dispositions keep | after D7 | `webtest-draw-decoration.ts` (97), `webtest-draw.ts` (27) |

The pilot is `decoration` and `heights`, run side by side as a batch of two: the decoration model reaches every later chunk, `heights` is the first whose values come from measured layout (property 2), and the two share ops and inputs (block widgets, replaced ranges), which shows what two chunks of one batch do to each other. `input` and `render` run last, after the maintainer's answer on D8 and D7. Each chunk's (a) run writes `raw/<chunk>-behaviors.jsonl`, `-tests.jsonl`, `-throws.jsonl` (with `positions`), `-questions.jsonl` and the contract questions on its behaviors; its (b) run writes `oracle/cm6/<chunk>/`, `fixtures/<chunk>.jsonl` and `raw/<chunk>-positions.jsonl`, and runs `python3 tools/spec_check.py ferrum-view --chunk <chunk>` on its output before it reports. No two runs of a batch write one file.

What the card adds to `docs/workflow/specification.md` Appendix A for this crate: the runner's command and how a program asks for time, input, the platform and geometry; the dimensions this package's code turns on besides the text classes (left-to-right, right-to-left and mixed lines, per-line direction; line wrapping on and off; replaced ranges, inline and block widgets; tabs; the platform where a branch reads it; the viewport's edges in a document taller than the editor); the decisions in force: D1, D11 to D17, N1 onward, and `ferrum-state`'s design for the values the view passes to the state. A disposition question a chunk meets is a question, not a reading of its own.

### S4: what changes for this crate

Item 2's lister writes `raw/<chunk>-blind.jsonl` (`item_id`, input class, observable result, `cm6` `file:line`) without seeing the chunk's rows. Before the first matcher runs, the orchestrator adds to the tools the pairing of a blind list with `raw/behaviors.jsonl` by item and `file:line`, tried on the pilot chunk's list: it prints the pairs that state one result, the pairs that state two, and each entry found on one side only. The matcher judges only the last two kinds, each settled by running cm6. Item 3 draws its sample as `docs/workflow/specification.md` §8 says; its every-`DROP` part is read against the premise the dispositions record verified, not re-derived.

### Decisions this stage takes, and when

- **D7 and D8, what they decide for the person editing**: who owns styling (whether the core carries a theme and what a decoration's class and attributes become) and who owns the semantics of text input and composition. At the first dispositions call, from F6's and F7's facts, as the drafts for the maintainer that their first iteration requires (`docs/workflow/README.md` §3). They block only the chunks `render` and `input` of S2 and the dispositions of their rows. Their Rust forms are design, at S5.
- **D4**, the contract through which the core asks a surface about geometry, and where bidi order is computed: at S5, from `raw/contracts.jsonl` and the layout metrics of property 2, as a draft for the maintainer. It blocks the contract part of `design.md` and the implementation units that use it, not the rest of S5.
- **D5's rest**, the Rust form of the view-receiving `Command`: at S5, in the design; D5's first iteration was confirmed with this part left to this crate.
- **D13 for this crate**: where `@codemirror/view` catches exceptions of extension code and what the view keeps when a panic escapes an entry point of an event: at S5 (Q3).
- **Q1 to Q3**: at S5, Q1 with the `input` and `motion` chunks' facts.
- **`ferrum-state`'s register**: `state.imp.004`, `.005`, `.006`, `.020` and the candidate `.009` are settled at S5 from the values S2 records the view passing to the state; `.010` waits for this crate's G8; `.011` for its count of call sites.
- **M96** blocks nothing here: S5's call plans its trial, and S6 (a) decides it before the implementation's first `# Panics` text.

### Expectations settled in this stage

At the first S5 call, from `verification.md` and S4's runs: E1, E2, E11, E13, E33. At S5: E16, E17, E38. At S6 (a): E44, E145, E185, E186, E194, E205.
