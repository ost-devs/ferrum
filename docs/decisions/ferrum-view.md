# Decisions: ferrum-view

Decisions about `ferrum-view` (`docs/decisions/README.md`).

## 2026-12-17 · The specification stage's plan
Decided by the consultant, at the plan call of `ferrum-view`'s specification.

**Question.** How `ferrum-view` goes through its specification, from what S0 left (a028596, 9feb085): 333 rows, 35 files, 392 test cases of which 368 need a browser.

**Decision.** The "Specification" section of `docs/parity/ferrum-view/plan.md`. Its load-bearing choices:
1. Behaviors that need a document are recorded by running cm6 in headless Chromium, through the same program language, under a layout that depends on the text alone (fonts the harness provides, fixed sizes), with the page's clocks and input in the runner's hands, the engine stamped in each fixture. Alternatives: the brief's `golden_note` with cm6's test assertions only (most of the package would have no generators, no coverage, no G5: thinner evidence where errors are silent); a DOM without layout in Node (jsdom): values no real browser gives; a browser with the machine's fonts: fixtures that differ per machine and no fake that reproduces them.
2. The harness carries `ferrum-state`'s adopted patches, as `docs/workflow/README.md` §1 requires and S0 had not done, with a plain run kept so that what the view inherits from those improvements is listed and attributed at S4. The cause was the S0 row of `docs/workflow/specification.md` §9, which did not name the step; it now does.
3. S1 facts in seven groups by file, F6 and F7 first, with rows for the internal functions of files that have no exported row, because the dispositions of the render model and of input (D7, D8) rest on what those functions read.
4. Chunks regrouped by function (rows of `editorview.ts` go with the helpers that implement them), fixed at the dispositions call; pilot batch `decoration` and `heights`; `input` and `render` last, after the drafts of D8 and D7.
5. D7 and D8 are drafted at the first dispositions call (their substance decides scope), D4 at S5; D5's rest and D13's view part decided at S5 without a draft, being parts of decisions whose first iteration was confirmed.

**Confidence.** High on 1 to 3 (the alternatives lose evidence or reproducibility); medium on the figures, which are guesses until the dispositions list the chunks and the pilot is measured.

**Reopens.** A property of the runner that its trial cannot show (a method question before S2); the pilot's runs far from the figures; the maintainer changing D7 or D8.

**Binding text.** `docs/parity/ferrum-view/plan.md` "Specification (in force)"; `docs/workflow/specification.md` §9, the S0 row.

**Checked against.** `tools/cm6/setup_harness.py` (no option loads a patch; the harness's `harness.json` lists state 6.7.6 and no patch); `docs/parity/ferrum-state/oracle/improvements/` (the files each adopted patch writes, from its `+++` lines); `tools/spec_check.py:373` and `:417` (generators and coverage run through `tsx` in Node); `docs/parity/ferrum-view/raw/tests.jsonl` and `raw/inventory.jsonl` (cases per file, rows per file, counted by a run); `mirrors/cm6/view/src/browser.ts:1`; `mirrors/cm6/view/test/webtest-bidi.ts:5`; `mirrors/claude-code-docs/en/cloud-environments.md:502`; `/usr/bin/chromium --headless=new --dump-dom` on a page that measures a node, run 2026-12-17 (Chromium 156.0.8078.129); `python3 .claude/hooks/guard.py paths spec-auditor` on every path the plan has a spec-auditor write, and `paths verifier` on the crate's `verification.md`: 0 outside.

## 2026-12-18 · T0 reopened; how far the work of the orchestrator at medium effort holds
Decided by the consultant, in conversation with the maintainer.

**Question.** From 2026-12-17 02:53 UTC the orchestrator's session ran at medium effort, which the maintainer had asked for the showcase and which carried over when the same session started `ferrum-view` (the maintainer, 2026-12-18: not a concern; its transcript's requests carry `"effort":"medium"` from that point; the consultant calls it made stayed at `high`). `ferrum-view`'s S0 (a028596, 9feb085, 3d6f243), T0 (01117c2) and the start of T1 (`tools/cm6/used_by.cjs`, uncommitted, stopped by a usage limit while it was being debugged) were done at medium. Which of it holds, and what is redone.

**Decision.**
1. S0 and T0 stand; nothing is reverted to an earlier commit. The pins, `raw/inventory.jsonl` and `raw/files.jsonl` are written by tools (`tools/cm6/inventory.cjs`, the mirrors skill), and the chunks of S0 are rewritten at the dispositions call. Two defects were found, and the orchestrator fixes each in its product:
   - `raw/tests.jsonl` misses 2 of the 136 cases of `mirrors/cm6/view/test/webtest-bidi.ts`. `it("handles extending characters")` (line 103) and `it("handles a misplaced non-joiner …")` (line 114) are inside `tests(dir)`, which runs once per direction (lines 160-161), and each is one row with the `describe` left as the source expression `Direction[dir] + " motion"`. The fix is four rows, under `LTR motion` and `RTL motion`. The totals become 394 cases, 370 of them in a browser. The plan's "What the tools show at S0" is updated with them. Every other test file has as many rows as `it(` calls (counted 2026-12-18).
   - `state.imp.001`'s patch is not in effect in a browser bundle (T0 is reopened in the plan). Under `tsx` the view harness gives `findClusterBreak("क्ष", 0)` = 3, the improved result, and the plain harness gives 2. A bundle of the same probe made with esbuild `--platform=browser` and `.harness/view/tsconfig.json` reads `node_modules/@marijn/find-cluster-break/src/index.js` and gives 2. This is the class of error the method weighs highest: every motion fixture of the page would record cm6's cluster rule where Ferrum's is UAX #29, and S4's plain-versus-patched list would show no difference to attribute.
2. T1 starts again at `high`. The uncommitted `tools/cm6/used_by.cjs` may be its starting point: whether it is right is shown by T1's trial (every difference from `ferrum-state`'s committed `used_by` read and explained), not by how it was written.
3. T0's ledger row says `effort: high` and the run was at medium. It is corrected, and S0, which had no step row, gets one. The maintainer named this record as the one real problem of the window; its cause is removed in `docs/decisions/method.md` "M103".

**Why.** A step whose output a tool produces, or which a deterministic trial gates, does not depend on the effort it ran at: the trial is the proof. What medium effort risks is judgment, and the judgment in S0 and T0 was small: the hand expansion of generated tests, and the scope of T0's trial. Each has a defect, and each defect is fixed here. Reverting would discard tool output that is equal either way, and would not catch the browser-bundle gap, which the plan itself left open: the plan's trial for T0 named only a Node probe. That gap was found by asking where T0's patch would be read next, not by redoing T0.

**Alternatives.** Revert to e52247b, before S0: the same tool outputs would come back, at the cost of a session, and the gap would remain unless the trial changed. Keep everything as it was: leaves two missing cases, which S4's coverage might catch, and a reference that silently drops `state.imp.001` in the page, which nothing planned would catch before S4.

**Confidence.** High on 1 and 2: each fact comes from a run cited here. Medium that nothing else of the medium-effort window is wrong. What was checked: test rows per file, the T0 diff, `harness.json` of both harnesses, and the patch targets. The showcase steps of the same window (from step 5 to 11) were not re-read here; the maintainer's judgment of the preview and the showcase's own reviews cover them.

**Reopens.** A browser-side difference found in another adopted patch, or S4 listing a fixture that differs between the plain and patched harness and that no row explains.

**Binding text.** `docs/parity/ferrum-view/plan.md`, rows T0 and T2 of "Steps, in order".

**Checked against.** `tools/cm6/setup_harness.py` `--patches` (01117c2): it loads the sections whose target is under `cm6/<package>/src/` or `node_modules/`, by `patch -p0`. `.harness/view/harness.json`: patches are 001, 002, 003, 012, 013, 015, 016, 019 and 021 (018 writes only the oracle), and `patched_node_modules` is `@marijn/find-cluster-break`. `.harness/view/node_modules/@marijn/find-cluster-break/package.json` `exports`: `import` is `./src/index.js`, `require` is `./dist/index.cjs`. The `+++` line of `docs/parity/ferrum-state/oracle/improvements/state.imp.001/patch` is `dist/index.cjs` only. Runs of 2026-12-18 on the probe `findClusterBreak("क्ष", 0)`: `npx tsx --tsconfig .harness/view/tsconfig.json` printed 3, and `.harness/view-plain` printed 2. The esbuild bundle's metafile listed `.harness/view/node_modules/@marijn/find-cluster-break/src/index.js` as its input, and `node` on the bundle printed 2. Rows of `docs/parity/ferrum-view/raw/tests.jsonl` per test file, against `grep -c '\bit('` per file: only `webtest-bidi` differs, with 134 rows for 136 cases (lines 72, 80, 103, 114 inside `tests(dir)`, called at 160-161).

## 2026-12-18 · What of S1, S2 (a) and S4 the TypeScript checker gives before any agent reads
Decided by the consultant, in conversation with the maintainer.

**Question.** The maintainer read the stage's plan as modelled on `ferrum-state`'s specification, with agents reading code where the tools built since could give the facts. Is that so, and what changes?

**Decision.** T1, which already runs the TypeScript checker over `mirrors/cm6/*/src` for `used_by`, also writes two facts for every function of `@codemirror/view`: its platform reach (each identifier declared in `lib.dom.d.ts`, and the package functions it calls, so that the transitive reach and `reached_from` are joins) and its branch skeleton (each place where the code chooses, loops, returns early or throws). Each has a trial on data that exists: the reach read against `docview.ts` and `heightmap.ts`, the skeleton joined to `ferrum-state`'s `raw/behaviors.jsonl`. A consultant call after T1 then rewrites S1, S2 (a) and S4 from those outputs, and no S1 run starts before it.

**Why.** For this package the first question of every item is which part of it reads the DOM or the browser, and the checker answers it for every function in seconds: a prototype counted 822 functions in 1.7 seconds, 272 of them with a direct DOM read (`node` on a scratch script with the harness's TypeScript 5.6.3; not committed, T1 builds the tool). The plan gave that fact, as `platform` and the `reads` and `reached_from` of the internal rows, to seven `spec-auditor` runs reading 13,117 lines (1,050,000 tokens planned), a fact a writer of prose gets less completely than a run. The same holds in part for S2 (a)'s "one behavior per branch, guard, early return": where the branches are is determined by the code; what input reaches each and what it observably gives is judgment. A skeleton written first makes a missed branch a join instead of a second reading, which is most of what S4's blind lister (about 3,900,000 tokens planned) is for. The plan did ask which parts were determined (T1's `used_by`, S4's pairing tool), but asked it of each step as `ferrum-state` had shaped it, not of what this package's code makes computable. That is the friction of `docs/workflow/evolution.md` §3, "a reader recovering what a writer knew", with the code itself as the writer.

**What does not change.** The fixtures stay programs of `tools/cm6/program.ts` written by agents and proven by replay; the language removes the typed-value errors, not the judgment of which inputs to try. The blind reading keeps whatever the skeleton cannot show (an input class missing on a line that runs, W41), and the T1 review sizes it from the trial's numbers.

**Alternatives.** Run the plan as written and measure at the pilot review: it spends S1's 1,050,000 tokens before the measurement, on facts a tool gives better. Drop S1 for a tool alone: `does` and the judgment of a function that mixes logic and DOM stay a reader's, and the dispositions rest on them.

**Confidence.** High that the platform reach is a tool's: shown by the prototype. Medium on how much of S2 (a) and S4 the skeleton replaces. A branch in a helper of another package, or a choice made through a table or a callback, has no skeleton entry; the trial on `ferrum-state` measures it.

**Reopens.** The trial of (ii) shows most of `ferrum-state`'s behaviors with no skeleton entry, or the trial of (i) shows the reach missing DOM reads that go through values typed `any`.

**Binding text.** `docs/parity/ferrum-view/plan.md`, rows T1 and T1 review of "Steps, in order"; `docs/progress/ferrum-view.md` "Next".

**Checked against.** `tools/cm6/used_by.cjs` (uncommitted draft, lines 1-40: a language service over the mirrors with `lib.dom.d.ts`, the program T1 extends). The prototype's output, per file and in total, printed in this call. `python3 .claude/hooks/guard.py paths consultant docs/parity/ferrum-view/plan.md docs/decisions/ferrum-view.md docs/progress/ferrum-view.md`: 0 outside. No gate tool reads T1's outputs yet; the T1 review names the one that will.

## 2026-12-19 · The T1 review: what S1, S2 (a) and S4 write by reading now that the checker gives the rest
Decided by the consultant, at the call `plan ferrum-view specification` that the plan's row "T1 review" names.

**Question.** T1 gave, from the TypeScript checker, every row's references (`raw/used_by.jsonl`) and, for each of the 1,214 units of `@codemirror/view`, its DOM and browser reads, its calls, its reach and the rows that reach it, and its branch skeleton (`raw/functions.jsonl`). Which part of S1, S2 (a) and S4 does a reader still have to write, and at what price? The orchestrator also brought four facts from the trials (the comparison ran on cm6 as it stood in November; the skeleton join on `state` names entries through ranges of more than 10 lines; what the checker cannot see; an escape in `ferrum-state`'s hand-made `used_by`) and a check finding in `docs/progress/showcase.md`.

**Decision.**
1. *T1b, before any S1 run.* The checker's reach is completed for the four kinds of call the trial left unseen and that a rule decides: a unit written inside a top-level initializer (plugin classes, facet callbacks), a function stored in a top-level object read by a computed key (the `handlers` table of `input.ts`), a member of another package overridden in this one (`RangeValue.range` by `MarkDecoration.range`), and an instance passed where a parameter's interface matches its class without `implements` (`NodeBuilder` to `RangeSet.spans`). `untyped` covers every package, `Date.now` counts as a platform read, and a printer (`unit_facts.py` of `tools/cm6/`) gives each S1 and S2 run its part of the outputs.
2. *S1 facts.* Seven runs, at `high`, write what no run gives: `does` per row and file; `platform` as a judgment over the printer's DOM reads (which ones the item's work needs, which it reaches only through a unit that reports, detects or guards, and what CSS or the type system give that the checker does not list); `used_by` only as the references the checker cannot see, with how each was found, the checker's list staying in `raw/used_by.jsonl`; and a line per unit (`does`, `logic`, `asks`, `reached_by`) for every unit of the DOM-machinery and input files, for every unit with a direct DOM read elsewhere, and for every unit no row reaches. Figures by group, 1,060,000 in all.
3. *S2 (a) and T3.* Each (a) run starts from the chunk's units and their skeleton. A check of `spec_check --chunk` (T3, built after the dispositions write the chunks) fails while a skeleton entry of a unit in scope is named by no behavior through a cite of its line or of at most 3 lines, and is not explained in `raw/<chunk>-skeleton.jsonl`; a unit no row reaches stays in scope until the dispositions record it as code nothing calls. A second check fails while a behavior whose output holds a position has no fixture with an astral character.
4. *S4 item 2.* The blind lister no longer restates the result of each branch: the join and coverage show those. It writes, per item, results of code where no branch falls, the dimensions the results turn on, and calls the checker cannot see. A tool pairs that list with the behaviors; one matcher per chunk settles each printed entry by running cm6 and writes what is missing. Per chunk 275,000, about 2,750,000; the verifier 600,000. `docs/workflow/specification.md` §8 item 2 says that a crate with such a skeleton narrows the lister so.
5. *`ferrum-state`'s escape.* No disposition of `ferrum-state` rested on a wrong or missing reference, and nothing is reopened.
6. *E223* is settled as revised and replaced by E225 to E228.

**Why.**
- *What a reader still gives.* The trials show the checker's `used_by` more complete than reading: on `ferrum-state` it found 240 references the hand list missed, 30 read at random and all real, while 56 hand entries named another declaration (`tools/cm6/used_by-trial/README.md` §1). So copying or re-searching that list is waste, and the reader's part is the references the header of `used_by.cjs` says the checker cannot see. `platform` is not the same as the DOM reads the tool lists: run on `raw/functions.jsonl` in this call, `logException` (`extension.ts:91`, reading `window.onerror` and `console`) is the first direct-DOM unit reached by 97 units that read nothing themselves, `browser.ts`'s `nav` by 89, `doc` by 82. Through such units, `ViewPlugin.fromClass` reaches the DOM (`ViewPlugin.define` → `EditorView.plugin` → `PluginInstance.update` → `logException`). A transitive "reaches the DOM" is thus an upper bound that says nothing of whether an item needs a platform. Telling the two apart is the judgment a disposition rests on, and it is what S1 is kept for.
- *Why T1b before S1.* The 224 units reached from no row are behavior, not dead code. A classification of them in this call (by where each unit sits, a reading of the list, not a run of the rules) found 86 written inside a reached top-level initializer (the classes of `ViewPlugin.fromClass`, facet callbacks), 17 in `input.ts`'s handler tables, 64 class members called by protocol or through another package's base (`NodeBuilder.point`, which builds the height map from decorations; `DecorationComparator.comparePoint`; `MarkDecoration.range`), 45 top-level functions reached only from those, 6 `toString` and 6 inside unreached initializers. Each kind but the implicit calls is decided by a rule over the checker's types, so it is a tool's, and the rule serves `ferrum-language` and `ferrum-commands` too, whose code calls through Lezer's interfaces. Unfixed, every such unit either costs a reader's attribution in S1 or falls out of the S4 join's scope, which is the silent direction. The scope rule of point 3 keeps the safe direction for whatever T1b still leaves unseen.
- *Why the narrow cite.* The join of trial 3 named an entry when any cited range held it, and 182 of `state`'s 1,026 entries were named only by ranges of more than 10 lines (`tools/cm6/used_by-trial/skeleton.md`). A behavior citing a whole function says nothing about each branch, so "one behavior per branch" stays unchecked. Citing the branch's line costs the producer nothing: it is reading the branch when it writes the behavior. A note file keeps the entries that choose nothing observable without forcing a behavior onto them.
- *Why the lister narrows.* What item 2 is for is "a behavior the first reading missed or stated wrongly, which nothing later shows". With the join, a missed branch fails a check. With coverage, an unreached branch fails a check. A wrongly stated branch result meets fixtures whose values are cm6's, so it shows at implementation as a failing replay. What still shows nowhere is a result of straight-line code, an input class on a line that runs (W41), and a call the checker cannot see. That is what the lister reads, for every item, as the brief requires. Behaviors with only a `golden_note` have no fixture to catch a wrong text, so the matcher reads each against the code. A separate fixer run would repeat the matcher's reading of the chunk's interpreter, so the matcher writes what it finds.
- *Figures.* Priced by the rule of `docs/workflow/README.md` §5 "Budgets" from what each run reads: source at about 2.3 bytes a token, the printer's output, 30,000 of lookups, and a fixed part of about 38,000. F6 (200,000) and F7 (175,000) are above 140,000 and stay whole. Each is one model a cut would read twice, and each stays within the largest S1 run of `ferrum-state` that finished whole (232,355). The S4 figures are the old per-chunk figure split by the two runs that now do the work. They are guesses until the pilot, and the dispositions call rewrites them per chunk.
- *`ferrum-state`.* Its inventory has 261 `CORE` rows and 3 `DROP` (`Facet.tag`, `FacetReader.tag`, `fromCodePoint`), read in this call from `docs/parity/ferrum-state/raw/inventory.jsonl`, and none of the three has an entry in `used_by-diffs.jsonl`. A `CORE` disposition does not depend on who calls the item. The missing references could have hidden consumer values. Read in this call, every tool-only entry in another package whose line holds a negative number, an exponent or a number of three digits or more passes `assoc` -1 or 1 to `EditorSelection.cursor`, a value already in that row's domain. The values `ferrum-view` passes to the state are recorded by its own S2 (plan "Decisions this stage takes": `state.imp.004` to `.020`).
- *E223* expected S1 and S4 to cost at most half of 4,950,000. The figure was written before T1's outputs existed. Priced from them, they come to about 4,410,000: S1 stops searching for `used_by` and `platform`, but the reading of every line for `does` remains, and S4 moves its reading to what tools cannot show. The saving the change does make is in what errors can pass silently, so the replacing expectations measure that: E226 (no missed branch found by S4), E227 (no false platform, reference or reach found after the dispositions), and E228 (the lister costs at most 0.6 of an (a) run of the same chunk). E225 measures T1b's reach.

**Alternatives.**
- *Keep S1 as the plan had it*, with `platform` and `reads` written by readers: they would re-derive, less completely, what the tool lists in seconds.
- *Drop S1 and let the dispositions call read the code*: the consultant would write its own facts, and the decider deriving from facts it produced loses the check that a producer's facts give. The token cost is about the same.
- *No T1b, readers attributing the 224 units*: about the same tokens, but the attribution would be prose and the join's scope would rest on it. It would also be redone at each crate.
- *S4 item 2 as the brief had it*, with a result per branch restated blind and compared pair by pair: it reads again what fixtures already fix, and it misses nothing the narrowed lister finds.
- *No S4 item 2 at all*, trusting the checks: W41's class (an input class missing on a line that runs) has no tool here except the astral clause, and the dimensions of this package (direction, wrapping, widgets, platform) have none.

**Confidence.** High on S1's split between tool and reader, and on T1b's kinds: each fact is from the trial files or a run in this call. Medium on the narrowed lister. It rests on coverage and fixtures showing wrong branch results, which held on `ferrum-state` (no run-produced value was wrong in six samples, W33) but has not been seen on browser chunks. Low on the figures, which the pilot refits.

**Reopens.** T1b's trial leaving more than 50 units unreached (E225). S4's matchers adding a behavior at a skeleton entry of a unit in scope (E226). A wrong platform or reference under a disposition found after S1 (E227). The lister costing as much as an (a) run (E228).

**Binding text.** `docs/parity/ferrum-view/plan.md`: rows T1 review, T1b, S1 facts, T3, S2 pilot and S4 of "Steps, in order", the paragraph under the table, the sections "S1 facts: the groups", "S2: the chunks" (its paragraph on the skeleton and the two checks), "S4: what changes for this crate" and "Expectations settled in this stage"; `docs/workflow/specification.md` §8 item 2, its last sentence; `docs/progress/ferrum-view.md`.

**Checked against.** `tools/cm6/used_by.cjs` header (lines 1-50): the fields `dom`, `untyped`, `calls`, `values`, `dom_reach`, `dom_via`, `reached_from`, `branches`, and what it does not list (a call through a table, a callback parameter or an interface matched without `implements`; reads through `any`). `tools/cm6/used_by_trial.py` `ranges` and `join` (lines 190-216): an entry is named by any cited range holding it, the width recorded; T3's narrow cite is a filter on that width. `tools/spec_check.py` `main` (line 237 on): it reads `raw/inventory.jsonl` for ids only, and nothing in `tools/` reads `raw/s1-*.jsonl`, `raw/units-*.jsonl` or an inventory row's `used_by` (grep of `tools/*.py` for `internals`, `s1-`, `does`, `platform`, `used_by`: only `spec_synth.py`'s rendering). So S1's new files gate nothing, and T3's checks are new code that the T3 row's trial must show failing on purpose. Runs in this call on `docs/parity/ferrum-view/raw/functions.jsonl` at 74f119c: units, direct DOM reads and units reached from no row per file (the group table's figures; totals 1,214, 252 and 224); the direct-DOM units reached by the most units without a read of their own (`logException` 97, `nav` 89, `doc` 82); the classification of the 224 by where each sits; the chain from `ViewPlugin.fromClass` to `logException`. `docs/parity/ferrum-view/raw/used_by.jsonl`: 333 rows, 709 entries; the bytes per file (`editorview.ts` 98,856), which is why the printer gives counts per package. `docs/parity/ferrum-state/raw/inventory.jsonl` dispositions, joined to `tools/cm6/used_by-trial/used_by-diffs.jsonl` by id. `.harness/view/node_modules/typescript` 5.6.3: `TypeChecker.isTypeAssignableTo` is public (`lib/typescript.d.ts:6274`), so T1b's fourth kind is a rule the checker can apply. `python3 .claude/hooks/guard.py paths consultant` on every path this entry's commit holds: 0 outside.

## 2026-12-19 · S1 dispositions (1): what of F6 and F7 rests on no draft; Q24 and Q25
Decided by the consultant, at the first call of step "S1 dispositions" of `docs/parity/ferrum-view/plan.md`.

**Question.** Of the eight rows and thirteen files of groups F6 and F7 (S1 facts merged at b9224b6), which dispositions can be taken before the maintainer answers the drafts of D7 (style) and D8 (input, composition, accessibility), and what of Q24 (a reused block wrapper's stale partial class) and Q25 (three conditions of the tile update that are constant as written)?

**Decision.**
1. *In force now* (`raw/inventory.jsonl`, `raw/files.jsonl`, and for the two split files `raw/units.jsonl`):
   - `Rect` and its four fields (view.cm6.191 to .195): `CORE`. The type of every rectangle the public API returns or takes; no logic; its coordinate space and unit are D4's at S5.
   - `index.ts`: `CORE`, the crate's public root, `__test` under D15.
   - `browser.ts`: `CONTRACT`, split by unit. The operating-system flags (`mac`, which cm6 sets on iOS too, `windows`, `linux`, `ios`, `android`) are the surface's answer to which system runs, and the core keeps cm6's rules over them (keymap's `Mod`, `addsSelectionRange`, `dragMovesSelection`). The engine flags, their versions and `tabSize` are `DROP`.
   - `dom.ts`: `CONTRACT`, split by unit. Kept: `Rect` and the logic over measured rectangles and scroll values (`flattenRect`, `clipMargins`, the per-axis distance of `scrollRectIntoView`, the tolerance of `isScrolledToBottom`). The other 35 units, DOM node and selection arithmetic, ancestor scroll walks, focus, synthetic key events, CSS scale and root lookup, are `DROP`.
   - `editcontext.d.ts`: `DROP`, declarations with no run-time code.
   A file whose disposition keeps only part of it carries a `disposition` and a `reason` on each of its units. T3's scope rule reads them (plan row T3, changed in this call's commit).
2. *Waiting on the drafts*: the three `MouseSelectionStyle` rows (view.cm6.160 to .162) and the files `input.ts`, `domchange.ts`, `domobserver.ts` and `domreader.ts` wait on D8. `docview.ts`, `tile.ts`, `buildtile.ts`, `attributes.ts` and `theme.ts` wait on D7. Q26, Q27 and Q28 wait on D8. Each draft holds the exact text that will be written when it is confirmed.
3. *Q24*: what cm6 does is recorded by a run of cm6 in the chunk that holds the render model. Whether Ferrum draws the wrapper's class as its tile computes it is the candidate `view.imp.001` (`raw/improvements.jsonl`), evaluated with that run at the render chunk's S2, its reference a patch of cm6 that marks the reused element's attributes dirty.
4. *Q25*: no decision row. The floor is cm6's result, not the shape of its conditions (D11). By the S1 deduction, none of the three conditions changes what is drawn. If the render model is the core's, the render chunk's (a) run cites each one in `raw/render-skeleton.jsonl` with that reason, or writes a behavior where a run of cm6 shows a result. For condition (2), its fixtures of a wholly preserved widget record the widget's callbacks (`toDOM`, `updateDOM`, `destroy`, `eq`) as D14 has them called, so that the run shows whatever the condition does to them.
5. `view.imp.002` is registered with the D8 draft: assistive technology reading the whole document where cm6's DOM holds only the viewport, a candidate at S5.

**Why.**
- *Why these can be taken now.* Each holds under every answer the maintainer could give to D7 or D8. `Rect` is the value of a geometry query whatever form the layout contract takes. Which system runs is a fact the keymap needs (chunk `extension`, not blocked), and only a surface knows it in a native editor. `navigator` is a browser's. `dom.ts`'s kept units compute from rectangles and scroll values that any surface has, and its other units handle a node tree no surface has. Taking them now lets the chunks that are not blocked (`extension`, `heights`, `motion`) start with their helper files disposed.
- *Why unit dispositions.* T3's scope rule keeps in scope every unit that a non-`DROP` row reaches. `EditorView` reaches every unit of `browser.ts` and `dom.ts`, and of `input.ts` and `docview.ts` too: `logException`, `nav` and `doc` are reached by 97, 89 and 82 units (T1 review). Without a disposition per unit of a split file, the (a) run of a chunk would have to explain every branch of a Firefox or IE workaround in its skeleton notes. That is reading spent on code that is not ported, and the note would hide the one place where the split itself is wrong. A disposition per unit is a fact a check can join, and it stays where the verifier of S4 samples it.
- *Q24.* The facts are a deduction (the S1 run wrote no fixture). A result that looks wrong is no evidence (D11). But what the tile computes is right, and only the drawn element is stale, so cm6's own model shows the better result. That makes it an improvement, recorded as a candidate, not a silent difference.
- *Q25.* A condition that chooses nothing observable is the implementer's to write. What D11 binds is cm6's result on every input, and the render chunk's fixtures record that result.

**Alternatives.** Dispose every F6 and F7 file now from the answers drafted for D7 and D8: that would put a draft's answer into binding rows (the precedent "design before the foundational drafts are confirmed"), and it would save nothing, since `input` and `render` run last. Dispose files only, with no unit dispositions: it pushes per-branch notes on code that is not ported into every chunk that reads these files. Leave Q24 open until the render chunk: it would keep an improvement in a question file, not in the register the verdict reads.

**Confidence.** High on `Rect`, `index.ts` and `editcontext.d.ts`. High on the split of `browser.ts` (read whole, 31 lines). Medium-high on the split of `dom.ts`: `getScale` is disposed `DROP` on the premise that a surface gives its scale exactly, which D4 still has to confirm. If D4 makes the scale a measured value, `getScale` comes back as `CONTRACT`.

**Reopens.** D4 measuring the scale or scroll position a different way. A kept unit of `dom.ts` that no row of a chunk reaches. A run of the render chunk that shows a condition of Q25 changing a result.

**Binding text.** `docs/parity/ferrum-view/raw/inventory.jsonl` (view.cm6.191 to .195), `raw/files.jsonl` (`index.ts`, `browser.ts`, `dom.ts`, `editcontext.d.ts`), `raw/units.jsonl` (the 51 units of `browser.ts` and `dom.ts`), `raw/improvements.jsonl` (`view.imp.001`, `view.imp.002`); `docs/parity/ferrum-view/plan.md`, row T3.

**Checked against.** `mirrors/cm6/view/src/browser.ts:1-31` read whole. The callers of the kept `dom.ts` units, from a grep over `mirrors/cm6/*/src`: `flattenRect` (tile.ts:425, :457, :466, :511; placeholder.ts:26), `clipMargins` (input.ts:416; tooltip.ts:301), `getScale` (viewstate.ts:280), `isScrolledToBottom` (viewstate.ts:313; editorview.ts:442). The OS flags read in each file (`grep browser.(mac|windows|linux|ios|android)`: keymap.ts 3, input.ts 11, domobserver.ts 7, domchange.ts 5, draw-selection.ts 3, and one or two in buildtile, docview, editorview and tooltip). `tools/spec_check.py:308`: the scope is every row whose disposition does not start with `DROP`, and no tool reads a file's or a unit's disposition yet (`grep -rn units.jsonl tools/`: only `s1_merge.py`, which writes it). That is why T3 gets the unit rule. The fields of every changed unit line were counted by the script that wrote them: 51 of 51, none left in either file. The S1 facts each disposition rests on are `raw/files.jsonl` and `raw/units.jsonl` at b9224b6.

## 2026-12-19 · S1 dispositions (2): the drafts of D7 and D8
Decided by the consultant, at the first call of step "S1 dispositions"; first iterations of foundational decisions, so drafted for the maintainer (`dev/maintainer/drafts/d7-estilo.md`, `dev/maintainer/drafts/d8-entrada.md`, in Portuguese, each with the exact English text it will write). Nothing below is in force until the maintainer confirms it.

**Question.** D7: cm6's decorations and themes carry CSS classes and attributes; what replaces them, and who applies a look? D8: which crate owns what a key, a pointer gesture, a clipboard action, a drop, a focus change and a text-input or composition update do to the editor, by which path a surface delivers them, and what the core exposes for accessibility?

**Answer drafted.**
- *D7.* Classes and attributes stay cm6's strings, combined (`combineAttrs`) and compared (`attrsEq`) by the core, never interpreted by it. A theme stays an extension value (`EditorView.theme`, `baseTheme`, `darkTheme`) whose rules map cm6's scoped selectors to typed, surface-neutral style properties that every surface applies. The core never reads a look back: line heights, character width, wrapping and direction are answers of D4. For each drawn line the core gives the surface what cm6's tile tree holds. DOM reuse is the surface's.
- *D8.* `ferrum-view` owns the semantics, as cm6 computes them from the state and the event's data. Surfaces deliver through entry points the core defines. Text input and composition enter through one protocol shaped as cm6's `EditContextManager` receives them (domobserver.ts:558): a replaced range with its text and new selection, composition start and end, character-bounds requests, format ranges. The DOM path is not ported (`MutationObserver`, `DOMReader`, `applyDOMChange`'s corrections, synthetic keys, textarea fallbacks, engine hacks). Accessibility: the core exposes role and state as content attributes, text, selection and `EditorView.announce` as state, facets and effects, with geometry through D4.
- With D8: Q26 `DROP` (a workaround for a browser that misses `compositionend`, `CHANGELOG.md` 6.44.0, domobserver.ts:623). Q27 moot (`domreader.ts` `DROP`). Q28: `findDiff` kept, its ends moved to `char` boundaries (`from` down, `toA` and `toB` up), equal to cm6 wherever cm6's ends are on boundaries, the rest listed under D1.

**Why.**
- *D7.* The class is the contract between whoever marks text and whoever gives it a look, which any editor needs (a dark theme without remarking, an extension's default look overridable by the application). The CSS is the browser's. A theme as typed data written once keeps cm6's runtime switching and extensions' default looks on every surface; a theme per surface would lose both. The `wgpu` surface is planned (foundation §4.1), so that loss is real, not hypothetical.
- *D8.* What a gesture does is editor logic that cm6 computes from state and event data: click count, line-wise copy, paste by line, composition across cursors. If surfaces owned it, behavior could differ between GPUI and `wgpu`, and cm6's composition and clipboard tests could not run headless. The DOM path exists because a contenteditable element owns the text in a browser. A native surface owns no such copy, and porting the path would cost a copy and a diff per keystroke for nothing observable. `EditContext` is the browser API that delivers input as replacement calls, the form native text-input protocols use as far as I know (not verified in this call; `rust-researcher` at S5).
- *Q28.* D1 makes a position inside a character a violated precondition. Moving the diff's ends outward to the enclosing boundaries yields the same final document as cm6's change (both strings share the prefix and suffix the diff skipped), so the text the person sees is equal and only the change's extent differs where cm6 split a pair.

**Alternatives.**
- *D7.* Typed style on decorations with no classes loses the marker/stylist split and cm6's API. All of a theme in the surface loses portable defaults and runtime switching. A CSS engine in the core is large, invents behavior cm6 does not have, and still needs a surface to measure.
- *D8.* Surface-owned semantics loses the headless proof and one behavior across surfaces. Porting the DOM model costs latency and carries browser hacks.

**Confidence.** D7 high on classes and on the look applied by the surface; medium-high on the typed theme format, whose property set is measured at S5. D8 high on ownership and on dropping the DOM path; medium-high on the protocol's shape until the native IME APIs are read; medium on accessibility until D4 and `view.imp.002` are evaluated.

**Reopens.** For D7: a theme of a mirrored package whose selectors no simple format expresses (found at S5). For D8: a native IME protocol that does not fit replacement calls (S5), or a cm6 composition test whose result depends on the DOM path rather than on what the change does.

**Blocks until confirmed.** The dispositions of `docview.ts`, `tile.ts`, `buildtile.ts`, `attributes.ts` and `theme.ts` (D7), and of `input.ts`, `domchange.ts`, `domobserver.ts` and `domreader.ts` and the three `MouseSelectionStyle` rows (D8), with their units. The rows of other files that configure themes, attributes or input. Q26, Q27, Q28. The S2 chunks `render` and `input`, which the plan already runs last. Nothing else waits.

**Binding text.** None until confirmed. Then `.claude/rules/decisions.md` D7 and D8, `docs/foundation/ferrum-foundation.md` §6, `raw/files.jsonl` and `raw/units.jsonl`, and for Q28 a row of `raw/decisions.jsonl`, as each draft writes them out.

## 2026-12-19 · S1 dispositions (3): groups F1 and F2; Q4 to Q10
Decided by the consultant, at the second call of step "S1 dispositions" of `docs/parity/ferrum-view/plan.md`.

**Question.** The dispositions of the 92 rows of `editorview.ts` (F1) and the 73 rows of `extension.ts`, `keymap.ts` and `tooltip.ts` (F2), from the S1 facts merged at b9224b6, with their files and, for a file kept in part, every unit; and Q4 to Q10 of `docs/parity/ferrum-view/questions.md`.

**Decision, F1.**
1. *The rule used for every row.* `CORE` when what the item gives depends only on the state, its configuration and the decorations; `CONTRACT` when it depends on an answer of the surface, through the layout contract (D4: rectangles, heights, the visible rectangle, scale, font metrics, direction, wrapping) or otherwise (focus, a frame to measure at), because its tests then run against the layout fake (`ferrum-foundation.md` §2); `DROP` when it is a DOM node, a browser document or window, or a browser policy. A getter that only returns a measured value the view holds is `CONTRACT` by this rule, since its value is the fake's.
2. `editorview.ts` is `CONTRACT`, kept in part: 65 rows disposed (18 `CORE`, 38 `CONTRACT`, 9 `DROP`: `root`, `dom`, `scrollDOM`, `contentDOM`, `setRoot`, `cspNonce`, `findFromDOM`, `EditorViewConfig.parent` and `.root`), and 72 of its 104 units, each with its reason (`raw/units.jsonl`). The units no S1 run wrote a line for got one holding only `file`, `line`, `symbol`, `disposition` and `reason`.
3. *Waiting on D7* (10 rows): `themeClasses`, `domAtPos`, `styleModule`, `blockWrappers`, `theme`, `darkTheme`, `baseTheme`, `contentAttributes`, `editorAttributes`, the static `lineWrapping`; with the units `editorAttrs`, `contentAttrs`, `updateAttrs`, `mountStyles`, `attrsFromFacet`. *Waiting on D8* (17 rows): `composing`, `compositionStarted`, `posAtDOM`, `setTabFocusMode`, `domEventHandlers`, `domEventObservers`, `inputHandler`, `clipboardInputFilter`, `clipboardOutputFilter`, `focusChangeEffect`, `editable`, `mouseSelectionStyle`, `dragMovesSelection`, `clickAddsSelectionRange`, `announce`, `DOMEventMap`, `DOMEventHandlers`; with the units `clearAnnouncement` and `showAnnouncements`. The branches of `update` that read or apply a pending DOM change and dispatch the focus transaction (`editorview.ts:271-293`, `:343-347`) are input's, specified with D8's chunk, though the unit is `CONTRACT` now.
4. *Q4* (`raw/decisions.jsonl` `view.cm6.062.d1`): cm6's two sites are reproduced. A listener's panic is caught at `update` and not at `measure`, where it leaves `measure` after the state reset. Catching it at `measure` too is the candidate `view.imp.003`, evaluated at S5 with D13's view part.
5. *Q5* (`view.cm6.044.d1`): the limit of `bidiSpans` is compared on the line's UTF-16 length, as cm6 compares it. Computing the order of longer lines is the candidate `view.imp.004`, evaluated at the improvement delta with a benchmark.
6. *Q6* (`view.cm6.072.d1`): `cursorScrollMargin` combines as cm6 does, the last input winning. The highest precedence winning is the candidate `view.imp.005`, at the improvement delta.

**Why, F1.**
- *Why a geometry-dependent getter is `CONTRACT`.* The disposition tells S2 which runs need the layout fake and tells the verdict which results stand on it. `viewport`, `lineBlockAt` or `defaultCharacterWidth` read no DOM themselves, but every value they return comes from a measurement, so their fixtures are values of the fake.
- *Why the DOM elements are `DROP` now, and the attributes on them wait.* Under every answer to D7 and D8 the core holds no DOM element, no document and no window. A surface needs its own equivalents (its widget, its scroller, its content node), and the reasons name them. What cm6 puts on those elements (classes, attributes, `contenteditable`, ARIA roles, announcements) is what the drafts decide, so those rows wait. `cspNonce` is `DROP` now because no alternative of D7 mounts style elements under a browser's security policy. `hasFocus` and `focus` are `CONTRACT` now: only the surface knows or gives keyboard focus under every answer to D8. What a focus change does (`focusChangeEffect`) waits.
- *Q4.* D13 already says what to do: Ferrum catches where cm6 catches, and a panic that leaves an entry point goes where D13 sends it. The difference between the two sites has no comment and contradicts the 6.22.0 entry's description, so the uncaught site looks like an omission. Under D11 that is no evidence, but it is a way to be better for the person editing, and D16 makes it a register row. It waits for S5 because where the view catches is decided there (Q3).
- *Q5.* D1 makes positions bytes because a position indexes strings. A limit that bounds the work of one computation indexes nothing, so D1's reason does not reach it ("a rule's reach is its reason's"). Counting it in bytes would change which lines get bidi order: a paragraph of 2,500 Arabic letters is 2,500 UTF-16 units and 5,000 bytes, so it would lose its right-to-left order in Ferrum and keep it in cm6. That makes Ferrum worse than the floor, for exactly the readers bidi exists for. Raising the limit, or giving the trivial order the paragraph's direction, would be better than cm6, and how far the limit can rise is a measurement, so the row waits for the delta. Call 3 meets the same question in `viewstate.ts`'s line-gap sizes (Q14). There the counts produce positions, not only a comparison, so this decision is not that one.
- *Q6.* The order is explicit and runs as described (Q6's run on state 6.7.6). D11 keeps it. Precedence that wins everywhere else is the better contract for an application, and it is a one-line change, so it is a candidate rather than a design change.

**Alternatives, F1.** *Dispose the draft-dependent rows from the drafts' answers*: that would put an unconfirmed answer into binding rows (precedent of call 1). *Keep getters of measured values `CORE`*: that hides from S2 and the verdict which fixtures are the fake's. *Count the bidi limit in bytes (D1's letter)*: Arabic and CJK lines between the two counts lose their order, a regression no ASCII fixture shows. *Count it in characters*: equal to UTF-16 except for astral characters, and so still not cm6's result on emoji-heavy lines.

**Confidence, F1.** High on the `DROP` rows: each is a DOM object or a browser policy, with no caller in the mirrors outside the DOM path. High on the rule of point 1. Medium-high on `requestMeasure` as `CONTRACT`: the read-then-write cycle exists for a browser's layout cost, but the ported plugins (layers, tooltips) rely on its order, and whether a native surface needs a frame to run it at is D4's to show. High on Q4 to Q6 as decided. Medium on the candidates' worth until they are measured.

**Reopens, F1.** D4 giving the scale, padding or direction a form that is not a surface's answer. A run of the `view` chunk showing a result of `update` that depends on a DOM change outside the branches named in point 3. A mirrored package that relies on `cursorScrollMargin`'s order.

**Decision, F2.**
1. `extension.ts` is `CORE`, kept in part: 71 of the group's 73 rows are disposed, 30 of this file's 32 (`CORE` but for the five `ViewUpdate` flags that come from measurement or focus and `MeasureRequest.read`, `CONTRACT`), and 49 of its 65 units. *Waiting on D8*: `PluginSpec.eventHandlers` and `.eventObservers` (rows 104, 105) and the units `clickAddsSelectionRange`, `dragMovesSelection`, `mouseSelectionStyle`, `inputHandler`, `focusChangeEffect`, the clipboard filters, `setEditContextFormatting`, `editable`. *Waiting on D7*: `nativeSelectionHidden`, `editorAttributes`, `contentAttributes`, `blockWrappers`, `styleModule`.
2. `keymap.ts` is `CORE`, whole, and so is what it reads of `w3c-keyname` (named in the file's reason): the key-code tables and `keyName`'s rules. Its IE branch and Edge's legacy key names are not ported. Row 181 (`stopPropagation`) is `CONTRACT`: the core reports it, the surface stops the event.
3. `tooltip.ts` is `CONTRACT`, kept in part. Which tooltips show, their views, their placement from measured rectangles, the hover field and host and `activateHover` are the core's over D4. Building and observing DOM elements, the CSS position modes (`tooltips({position, parent})`, `madeAbsolute`, `fixedRange`) and the window's default space are `DROP`. The pointer tracking of `HoverPlugin` waits on D8 (13 units), and the base theme on D7.
4. *Q7* (`raw/decisions.jsonl` `view.cm6.182.d1`): one pending key prefix per thread, shared by the views dispatched on it, as cm6 has one per realm. Its Rust home is the design's at S5, which amends D6 for it.
5. *Q8* (`view.cm6.243.d1`, deviation (b)): the lock is held with the field's value. One result differs from cm6's, the one that needs array identity.
6. *Q9* (`view.cm6.221.d1`): `create` and `Tooltip` are compared by address (D14), with every result as cm6's.
7. *Q10*: improvement `view.imp.006`, `scheduled` for the design at S5, with no row in `decisions.jsonl`. Only the closing effects close a hover tooltip.
8. *Q29*, raised here: what content that client code builds as DOM (widgets, tooltip views, panels, gutter markers, dialogs) becomes in Ferrum. It is decided at S5 and blocks Rust forms, no disposition.

**Why, F2.**
- *Keymap.* Binding, normalizing and dispatching keys is what every editor command reaches the person through, and it reads only fields of the key event and the platform flag. Which fields D8's entry point delivers is D8's, but the dispatch over them is the same under every answer, so nothing here waits. The key-code tables are kept because cm6 falls back on them for Shift and for non-ASCII layouts (keymap.ts:244-262), which is observable on any keyboard that is not US.
- *Q7.* cm6's slot is module state, so a chord begun in one view and finished in another does nothing, and a second chord cancels the first. Per-view slots would let two views each hold a half-typed chord. That is not observably better for the one person typing at a time, it is different from the floor, and it is not a hang, an identity or a NaN (D11). Per thread is what keeps the reproduction exact without letting parallel tests share a slot. D6 forbids the global, so the design must amend it. It is not done here, because Q15 and Q16 (call 3) are the same kind of module state and the amendment should cover all of them at once.
- *Q8.* cm6's comment says the lock belongs in the field's value and is kept out only to keep a public type. Rust has no `WeakMap` keyed by an array's identity, and keying by a pointer would make the result depend on the allocator. The one case that differs is a stale entry reached by a source returning an old array, class (b) of D11.
- *Q9.* D14 already says identity compares by address. The question was whether a value-equal `create` should match. It should not, because a client that rebuilds its function each update gets a new view in cm6, and a fixture can show it.
- *Q10.* The clause reads as an operator-precedence slip: its first operand tests the type and the second does not. Showing cm6's result would mean `ferrum-state` exposes an effect's value without its type, a public API made only to reproduce the slip and then left behind, which is D16's exception. The tooltip chunk keeps the cases where both readings agree and runs the patched cm6 as the improvement's reference.
- *Q29.* Seen while disposing rows 226 and 227. No decision in force says what client-built content is, and the answer shapes the public API of five families of types and every crate above. It is the most expensive of the open forms to undo.

**Alternatives, F2.** *`tooltip.ts` `CORE` with a geometry interface*: its placement is all measured rectangles, so its fixtures are the fake's (rule of point 1, F1). *Per-view key prefix (Q7)*: rejected above. *Process-wide prefix*: parallel tests would share it, so fixtures would depend on scheduling. *Pointer-keyed lock map (Q8)*: results that depend on the allocator, and a map that grows. *Value equality of tooltips (Q9)*: it changes when a view is kept, which is observable through `TooltipView.update` and `destroy`. *Reproduce Q10 first*: the API cost above.

**Confidence, F2.** High on the keymap and on Q7's behavior. Medium on where Q7's slot lives, which is S5's. High on Q8 and Q9. Medium-high on Q10: the slip reading rests on the clause's form and the absence of any user of the other reading in the mirrors, not on a statement by cm6.

**Reopens, F2.** A mirrored package that dispatches an effect carrying a hover field, of another type, and relies on it closing (Q10). D8 delivering keys without `keyCode`, which would drop the tables' role. A design at S5 that cannot keep the per-thread slot under D6, which reopens Q7's scope.

**Binding text.** `docs/parity/ferrum-view/raw/inventory.jsonl` (`disposition`, `reason` of the rows), `raw/files.jsonl` (the four files), `raw/units.jsonl` (each unit of `editorview.ts`, `extension.ts` and `tooltip.ts`), `raw/decisions.jsonl` (`view.cm6.062.d1`, `.044.d1`, `.072.d1`, `.182.d1`, `.243.d1`, `.221.d1`), `raw/improvements.jsonl` (`view.imp.003` to `view.imp.006`), Q29 in `docs/parity/ferrum-view/questions.md`.

**Checked against.** `tools/chunk_checks.py` `scope`, read before writing the units. A file with any unit disposition is kept in part, and its `missing` check walks only the units that have a line in `raw/units.jsonl`. So every unit of `raw/functions.jsonl` of the three partial files was given a line: 104 of `editorview.ts`, 65 of `extension.ts` and 72 of `tooltip.ts`, as the table script counted them (`rows 65 files 1 units written 72 waiting 32`; `rows 71 files 3 units written 107 waiting 30`). `python3 .claude/hooks/guard.py paths consultant` on every path written: none outside. The code each question's decision cites was read at the line given (`keymap.ts:134-182`, `:214-275`; `tooltip.ts:41-79`, `:640-925`; `editorview.ts:336-341`, `:514-525`, `:1136-1148`, `:1256-1281`; `bidi.ts:404-409`; `w3c-keyname/index.js:80-125`).

## 2026-12-19 · S1 dispositions (4): groups F3, F4 and F5; Q11 to Q23; Q31; every row's chunk
Decided by the consultant, at the third and last call of step "S1 dispositions" of `docs/parity/ferrum-view/plan.md`.

**Question.** The dispositions of the rows of groups F3 (`decoration.ts`, `matchdecorator.ts`, `special-chars.ts`, `highlight-space.ts`, `active-line.ts`, `placeholder.ts`, `heightmap.ts`, `viewstate.ts`), F4 (`bidi.ts`, `cursor.ts`, `layer.ts`, `draw-selection.ts`, `rectangular-selection.ts`, `dropcursor.ts`, `scrollpastend.ts`) and F5 (`gutter.ts`, `panel.ts`, `dialog.ts`), with their files and units; Q11 to Q23 of `docs/parity/ferrum-view/questions.md`; Q31 (whether a chunk's skeleton join counts other chunks' behaviors); and the S2 `chunk` of every row, file and unit.

**Decision, dispositions.** The rule of "S1 dispositions (3)" point 1 is applied unchanged: `CORE` when a result depends only on the state, its configuration and the decorations; `CONTRACT` when it depends on a surface's answer; `DROP` for a DOM object, a browser document or window, or a browser policy.
1. *F3.* `decoration.ts`, `matchdecorator.ts`, `highlight-space.ts`, `active-line.ts`: `CORE`. `WidgetType` and its `toDOM`, `updateDOM`, `coordsAt`, `destroy` are `CONTRACT` (their Rust form is Q29's); `eq`, `estimatedHeight`, `lineBreaks` are `CORE`. `placeholder.ts` is `CONTRACT`. `heightmap.ts` is `CONTRACT`; in `BlockInfo`, the range fields are `CORE` and `top`, `height`, `bottom` are `CONTRACT`. `viewstate.ts` is `CONTRACT`, kept in part: `visiblePixelRange` and `inWindow` are `DROP` (a surface gives the visible rectangle and whether the editor is shown, D4), the other 69 units `CONTRACT`. `special-chars.ts` is `CORE`, kept in part, as Q12 decides.
2. *F4.* `bidi.ts`: `CORE`. `cursor.ts`: `CONTRACT`. `layer.ts`: `CONTRACT`, kept in part; `LayerView.scale` is `DROP` (it inverts a CSS transform on the layer's element; the scale itself stays a surface's answer). `draw-selection.ts` and `scrollpastend.ts`: `CONTRACT`, the cursor's blink rate and `drawRangeCursor` `CORE`.
3. *F5.* `gutter.ts`, `panel.ts`, `dialog.ts`: `CONTRACT`; marker and panel equality, ordering and configuration `CORE`. The handlers in the gutter's constructor and the key handling in `createDialog`'s content are specified as cm6's results by the gutter chunk, and revisited if D8 changes them.
4. *Waiting on a draft, with no disposition* (precedent of call 1): on D7, the class, attribute and tag rows of marks and line decorations, `BlockWrapper` (rows 146 to 149, 297 to 299), `LayerConfig.class`, `GutterMarker.elementClass`, `GutterConfig.class`, `DialogConfig.class`, and the units `hideNativeSelection`, `selectionBg`, `PanelGroup.syncClasses`; on D8, `WidgetType.ignoreEvent` (and the units of `SpecialCharWidget` and `Placeholder`), `dropCursor`, `rectangularSelection`, `crosshairCursor`, and the two gutter `domEventHandlers`. Each draft now names them with the disposition it gives them once confirmed.
5. *Q11* (`raw/decisions.jsonl` `view.cm6.214.d1`): reproduced; mapping the set is `view.imp.007`, scheduled for the improvement delta.
6. *Q12* (`view.cm6.187.d1`): `supportsTabSize` is `DROP`; Ferrum takes the branch of a host that lays tabs out at the tab size, which D4 will require, and the `TabWidget` units are `DROP`.
7. *Q13* (`view.cm6.150.d1`): the scaling above 7e6 px is reproduced; `view.imp.008` is a candidate evaluated with D4.
8. *Q14* (`view.cm6.004.d1`): line gaps kept, counted in UTF-16 units of the line as cm6 counts them and converted to bytes, an end inside a surrogate pair moved outward to the character boundary, as Q28's draft does for positions. No improvement row; the reason is in the Why.
9. *Q15, Q16* (`view.cm6.044.d2`, `.d3`): the bidi analysis keeps cm6's state between analyses, per thread, as Q7; D6's amendment for module state reproduced per thread is written at S5 for Q7, Q15 and Q16 together. `view.imp.009`, scheduled for the improvement delta. A new property of the browser runner, a fresh JavaScript realm per program, is decided in the entry that follows.
10. *Q17* (`view.cm6.035.d1`), *Q18* (`view.cm6.215.d1`): reproduced; `view.imp.010` and `view.imp.011`, scheduled for the improvement delta. Q18's error at the document's end is a panic at the event's entry point (D13).
11. *Q19* (`view.cm6.200.d1`), *Q21* (`view.cm6.251.d1`), *Q22* (`view.cm6.265.d1`): reproduced; `view.imp.012`, `.014`, `.015` are candidates evaluated with Q29 at S5.
12. *Q20* (`view.cm6.044.d4`): cm6's reduced UAX #9 is the floor; the full algorithm is `view.imp.013`, a candidate evaluated with D4 at S5.
13. *Q23*: answered in the D7 draft, which it waits on: the core gives the caller's container the scope classes as cm6 does and asks no removal; removing them is a candidate improvement, written when the draft is confirmed.
14. *Q31.* A chunk's skeleton join counts that chunk's own behaviors only. A unit belongs to one chunk, the one whose run specifies it, and its entries are that run's to name. `python3 tools/chunk_checks.py <crate> <chunk> --scope` now also lists the units of the chunk that no row of the chunk reaches (called from items of other chunks, or through a callback such as a widget's `toDOM`), so the card can tell the run they are its own.
15. *Chunks.* Every row, file and waiting unit has its S2 `chunk` (`raw/inventory.jsonl`, `raw/files.jsonl`, `raw/units.jsonl`): `view`, `decoration`, `heights`, `motion`, `extension`, `layer`, `tooltip`, `gutter`, and `render` and `input` for what waits on D7 and D8. The rows of `editorview.ts` go to the chunk whose files compute them (geometry queries to `heights`, coordinates and motion to `motion`). A unit of a file kept in part takes its own `chunk` where its row is another chunk's.

**Why.**
- *Q11.* The unmapped return leaves marks on characters that no longer match, which is worse for the person editing; but the floor is shown first and the fix is one line, so it is a delta, not a deviation (D16).
- *Q12.* The probe asks whether the browser implements CSS `tab-size`. A native surface draws text itself, and a surface that cannot honour a tab size cannot honour cm6's columns either, so D4 must require it; then the widget branch never runs in Ferrum, and the harness's Chromium takes the same branch, so the fixtures are Ferrum's results. Not porting dead branches removes code with no observable result.
- *Q13.* The reason is a precision limit of browser layout. Native surfaces have one too: GPUI lays out in 32-bit floats, which stop representing whole pixels past 16,777,216, a document of about 1.2 million lines at 14 px (deduction from the float format; not measured on a surface). So the reason may hold, at another threshold, and only D4 knows the coordinate type. Reproducing now keeps cm6's values for a document of more than about 500,000 lines and costs nothing below that.
- *Q14.* Laying out a line of millions of characters is expensive natively too, so the gaps serve the person editing on every surface. Counting in UTF-16 is what keeps the gap ends, and so `visibleRanges` and the decorations of `MatchDecorator`, equal to cm6's on Chinese or Arabic lines; counting in bytes would put the ends elsewhere for any non-ASCII line, as Q5 found for the bidi limit. Unlike Q5, the counts here become positions, so they are converted, and an end can fall inside an astral character only where cm6 would split a surrogate pair: moving it outward hides one character less, which nobody sees in a line over 4,000 characters. No improvement row, because what changes is only where an invisible boundary lies.
- *Q15, Q16.* Q7's reasoning holds: the state is a realm's in cm6, the results are observable through cursor motion and selection drawing, and none is a hang, an identity or NaN arithmetic (D11). Per thread keeps the reproduction exact and keeps parallel tests apart. A class (c) deviation for Q16 alone would leave Q15's identical mechanism reproduced; one improvement for both is the coherent unit.
- *Q17, Q18.* Both read as slips of cm6 (a multiplication where a division is meant; a condition opposite to its comment), both observable, both cheap to fix with a reference patch. D16 makes them deltas so the floor is shown first.
- *Q19, Q21, Q22.* Each improvement changes a client contract (which old marker an update gets, how often a panel is destroyed, a spacer's destroy). Their worth depends on the Rust form of markers and panels, Q29, so they wait for S5.
- *Q20.* The reduction exists for bundle size, which does not hold natively; but a native surface's display order comes from its own text stack, and only D4 settles which order cursor motion must agree with. D2 took the same path for segmentation.
- *Q31.* Counting other chunks' behaviors would make a run's result depend on which chunks ran before it, and a batch of parallel runs cannot see each other's files. A branch described by two chunks costs one behavior more; on `ferrum-state` that was 21 entries in 1,031. The listing tells a run which of its units its rows do not reach. A failure for such units was considered and rejected: static reach misses callbacks, so it would fail units whose chunk is right (`SpecialCharWidget.toDOM` is reached by no row of `decoration`, though its glyph is `highlightSpecialChars`' result).

**Alternatives.** *Dispose the waiting rows from the drafts' answers*: an unconfirmed answer in binding rows (call 1's precedent). *A class (c) deviation for Q11, Q15 to Q18*: Ferrum would differ from cm6 before conformance shows the floor, against D16's order. *Drop the BigScaler (Q13) or the line gaps (Q14)*: both rest on a precision or cost reason that may hold natively, decided before D4 is. *Count line gaps in bytes*: different `visibleRanges` from cm6's on every non-ASCII long line. *Fail a chunk on units its rows do not reach (Q31)*: false failures on callbacks.

**Confidence.** High on the dispositions by the rule, on Q11, Q12, Q15 to Q19, Q21, Q22 and Q31. Medium-high on Q13 and Q14, which rest on D4's future coordinate type and on Q28's draft for the surrogate rule. Medium on the candidates' worth until they are measured or Q29 is answered.

**Reopens.** D4 not requiring a tab size (Q12). D4's coordinate type making the 7e6 threshold meaningless or too high (Q13). A maintainer's change to the D8 draft's rule on positions inside a character (Q14). A run showing a `MatchDecorator` fixture where cm6's unmapped return is not reached in a real view (Q11).

**Binding text.** `docs/parity/ferrum-view/raw/inventory.jsonl` (`disposition`, `reason` and `chunk` of each row), `raw/files.jsonl` (the 16 files of F3 to F5 and every file's `chunk`), `raw/units.jsonl` (the units of `special-chars.ts`, `viewstate.ts` and `layer.ts`, and the `chunk` of each waiting or moved unit), `raw/decisions.jsonl` (`view.cm6.214.d1`, `.187.d1`, `.150.d1`, `.004.d1`, `.044.d2`, `.044.d3`, `.035.d1`, `.215.d1`, `.200.d1`, `.044.d4`, `.251.d1`, `.265.d1`), `raw/improvements.jsonl` (`view.imp.007` to `view.imp.015`), `tools/chunk_checks.py` (the `--scope` listing), the two drafts (`dev/maintainer/drafts/d7-estilo.md`, `d8-entrada.md`).

**Checked against.** `tools/chunk_checks.py` `scope` and `unit_chunk`, read before the chunks were written: a unit's own `chunk` comes first, so a unit of a waiting row carries `render` or `input`, and a unit of a kept-in-part file needs a disposition unless it waits. After the assignment, `python3 tools/chunk_checks.py ferrum-view <chunk> --scope` exits 0 for `view`, `decoration`, `heights`, `motion`, `extension`, `layer`, `tooltip` and `gutter`, listing 18 units of `decoration` and 26 of `extension` that no row of their chunk reaches; `render` and `input` still have 22 and 41 units without a disposition, the drafts'. The code each question's decision cites was read at the line given (`matchdecorator.ts:104-115`, `special-chars.ts:57-81`, `bidi.ts:213-219`, `cursor.ts:39`, `:215`, `rectangular-selection.ts:15-21`, `gutter.ts:340-379`, `panel.ts:39-41`, `placeholder.ts:53`). `python3 .claude/hooks/guard.py paths consultant` on every path written.

## 2026-12-19 · S2 chunks and figures; the runner's property 9; Q30
Decided by the consultant, at the third and last call of step "S1 dispositions" of `docs/parity/ferrum-view/plan.md`.

**Question.** The S2 table with each chunk's figures, each with a term per written line beside its reading term (the step's row); how the S2 runs reproduce the module state Q15 and Q16 keep; and Q30 (the text-class check cannot tell a position in an output from a number equal to one).

**Decision.**
1. *The S2 table* (`plan.md` "S2: the chunks"): eight chunks run before the drafts, `decoration` and `heights` as the pilot, with each chunk's rows, units and branch entries as `chunk_checks.py --scope` gives them and an (a) and a (b) figure: 465,000 for `decoration`, 1,217,000 for `heights`, 3,823,000 for the other six, `render` and `input` figured at the call that disposes them. `heights` and `motion` run each kind of run in two parts, at a file boundary, one after the other. S4's figures are rewritten from the same terms (about 3,950,000 for the eight chunks).
2. *Property 9 of the runner*: every program runs in a fresh JavaScript realm, in the page and under `tsx`. Step T4, before the pilot's (b) runs, gives it with a trial (`plan.md` steps table).
3. *Q30*: the check keeps matching by value. A behavior flagged by a coincidental number gets an astral fixture like any other, and the (b) run lists the behaviors it judges flagged by coincidence, with the fixtures it added for them; the pilot review weighs that list (E233). The T3 paragraph of `plan.md` now says what the check does.

**Why.**
- *Figures.* The step's row asks for a term per written line beside the reading term, because S1's runs priced on reading alone came in about 900 tokens a written row over (method review at S1 dispositions). An (a) run writes behaviors, so its term is per behavior; a (b) run reads every behavior and writes fixtures for each, so it carries the behaviors in its reading term and a smaller term for its own. Behaviors are taken as 0.8 of the branch entries: `ferrum-state` had 0.94, and much of the view's skeleton is in units that forward a measured value, where one behavior covers several entries; this is the least certain term, and E234 measures it. The figures come out above the plan's earlier guess (440,000 a chunk), because they now count what each chunk holds: `heights` and `motion` have three times the entries of `layer`.
- *The cut at 270,000.* `docs/workflow/README.md` §5 "Budgets" keeps a run whose parts share one reading whole within the largest run of its kind that finished whole. For a run that reads cm6's code and writes rows, that is S1's F3 at 235,342; 1.15 times it is the edge of the measured spread (M62). `heights` and `motion` above it are cut where their files are each one model (the height map; the bidi analysis), so no part reads the other's file; a finer cut would read one model twice. `view` at 269,000 stays whole.
- *Property 9.* Q15 and Q16 keep module state between analyses, so a fixture's output depends on what ran before it in its realm. The runner keeps one page per platform (`tools/cm6/browser.ts` `newPage`, reused across programs), so today a fixture's output would depend on the order programs run in, and a replay of one fixture alone could differ from its generation. A fresh realm per program makes each fixture its own program's result, while a program that wants to show the carried state runs the earlier analysis itself. This is the only way the reproduction of Q15 and Q16 is testable at all.
- *Q30.* Matching by value never misses a position: every number an op returned as a result is looked for. A machine path in each positions row would remove the coincidences, but a wrong or stale path would silently drop a real position from the check, the hidden kind of error, to save a fixture whose only cost is its size. The pilot measures that cost.

**Alternatives.** *Keep 440,000 a chunk*: it prices the chunks alike when their entries differ threefold. *Cut every (a) run above 140,000 by item group*: the fixed part (card, lookups, the shared model file) is most of each part, read again in every cut. *Reset only the known module state between programs, instead of property 9*: it needs the list of module state to be complete, which is the error that would go unseen. *A field path per positions row (Q30)*: above.

**Confidence.** Medium on the figures, which rest on 0.8 and the per-behavior terms, both measured first by the pilot (E234). High on property 9 and on Q30.

**Reopens.** The pilot review's refit (E233, E234, E235). A trial of T4 in which a fresh realm per program costs more than twice the time per program (E232), which reopens how the realm is made, not the property.

**Binding text.** `docs/parity/ferrum-view/plan.md`: property 9 under "The browser", step T4 and the figures of steps S2 pilot, S2 and S4, "S2: the chunks", the T3 paragraph; the ledger's E232 to E235.

**Checked against.** The figures' terms: `python3 tools/chunk_checks.py ferrum-view <chunk> --scope` for units and branch entries per chunk and part (run after "S1 dispositions (4)" was committed); `python3 tools/cm6/unit_facts.py ferrum-view --files <files>` for the printer's bytes; `wc -c` of the source and test files. The cut's reference, 235,342, is F3's `step` row in `python3 tools/ledger.py report ferrum-view`. `tools/cm6/browser.ts` `newPage` and the `pages` map, read for property 9: one page per platform, reused. The T3 paragraph against `tools/chunk_checks.py` `text_classes` and `returned`.

## 2026-12-19 · S1 dispositions (5): what D7 and D8 release; Q23, Q26 to Q28; the chunks `render` and `input`
Decided by the consultant, after the maintainer confirmed the drafts of D7 and D8 (`docs/decisions/foundation.md` "D7 and D8 confirmed").

**Question.** With D7 and D8 in force: the dispositions the drafts held for the files of F6 and F7, their units and the rows of other files that waited on them; every waiting unit and row the drafts did not name one by one (27 rows of `editorview.ts`, the units of `extension.ts`, `tooltip.ts`, `draw-selection.ts`, `panel.ts`); Q23 and Q26 to Q28; and the S2 figures of `render` and `input`, while the pilot's (a) runs of `decoration` and `heights` run elsewhere with the scope they read at 28c3675.

**Decision.**
1. *Files* (`raw/files.jsonl`): `attributes.ts`, `buildtile.ts`, `tile.ts`, `docview.ts`, `input.ts`, `domchange.ts`, `domobserver.ts` `CORE`, kept in part; `theme.ts` `CORE` whole; `domreader.ts` `DROP`; `dropcursor.ts` and `rectangular-selection.ts` `CONTRACT` whole.
2. *Units* (`raw/units.jsonl`): every unit of the seven files kept in part (414) and of `domreader.ts` (15) has a disposition and a reason, by the rules of the drafts' texts: the render model, the tree's arithmetic, which ranges are redrawn and the precedence of decoration sources `CORE`; measured rectangles, sizes, direction, scrolling and the blocks outside the viewport `CONTRACT` (D4); DOM links, sync, creation, the DOM selection, widget buffers, the trailing `<br>`, the composition node `DROP`; in input, what each event does `CORE`, what reads pointer positions through `posAtCoords` or measured rectangles `CONTRACT`, listener registration, `beforeinput`, the textarea fallbacks and the iOS, Android-selection, Safari, IE and Firefox workarounds `DROP`; of `EditContextManager`, its constructor (the handlers) `CORE`, its text window and syncing `DROP`. The other waiting units of files kept in part (63, in `editorview.ts`, `extension.ts`, `tooltip.ts`, `special-chars.ts`) are disposed the same way.
3. *Rows* (`raw/inventory.jsonl`): the 54 waiting rows, as the drafts named them and, for the rest, by the same rules. `domAtPos` and `posAtDOM` `DROP`; `dropCursor`, `rectangularSelection` and the two gutter `domEventHandlers` `CONTRACT`; the others `CORE`.
4. *Five places where this call departs from the drafts' text, each a fact read after the drafts were written:*
   - `updateAttrs` (attributes.ts:39) is `CORE`, not `DROP`: it returns whether the editor's or content's attributes changed, and `EditorView.update` requests a measure on it (editorview.ts:329, :335). Only its writes to the element are the surface's.
   - The units that decide which drawn widgets are kept, updated or rebuilt (`TileCache` and its fields, `TileUpdate.constructor`, `preserve`, `forward`, `openWidget`, `openMarks`, `Tile.destroy`, `WidgetTile.of`, `WidgetTile.destroy`, `DocView.destroy`, `destroyDropped`) are `CONTRACT`, where the draft's `buildtile.ts` text dropped "DOM reuse" whole. Which of a surface's own nodes are reused is the surface's (D7's last sentence), but these units also decide when a client's widget gets `toDOM`, `updateDOM` and `destroy`, which the client observes, and which Q25's decision already has the render chunk record. The first consumer's live preview rests on it (its embeds and images are widgets that must not be rebuilt at each keystroke). Their Rust form is Q29's.
   - `dropCursor` draws its own element in the scroller (dropcursor.ts:33-36, :55-63), not a layer marker as the draft said: the reason says the cursor's rectangle from `coordsAtPos`, which the surface draws.
   - The context window of `EditContextManager` is the head ±10,000 code units (domobserver.ts:733-736), not 30,000 as the draft said; it is `DROP` either way.
   - `theme.ts` is whole, not split: every one of its ten units is kept; the CSS text and its mounting the draft dropped are style-mod's and `EditorView.mountStyles`'s, not units of this file.
5. *Where the answers of whole-file units live.* A disposition on any unit makes its file kept in part (`tools/chunk_checks.py` `scope`, `partial`), and every other unit of that file then fails the chunk until it has one. So `WidgetType.ignoreEvent` and `BlockWrapper`'s units (decoration.ts), `Placeholder.ignoreEvent`, `selectionBg`, `hideNativeSelection` and `PanelGroup.syncClasses` carry no unit disposition: their rows (`view.cm6.138`, `.146` to `.149`) and their files' dispositions hold them, and Q23's answer is the row `view.cm6.245.d1` of `raw/decisions.jsonl`. Q26's answer is in the reason of `EditContextManager.constructor`, the unit its branch is in.
6. *Chunks.* Rows and units disposed here stay in `render` and `input`, as `plan.md` already had them, where the D7 draft had put the class rows in their files' chunks: the class, attribute and wrapper rows of `decoration.ts` would have entered `decoration`'s scope while its pilot (a) run works from the scope of 28c3675, and its merged output would then fail the join for units it was never given; and these rows are observable only through what is drawn, which `render` specifies with `webtest-draw-decoration.ts`. Two moves: the 13 hover units of `tooltip.ts` to `tooltip`, with `webtest-hover.ts`, and `PanelGroup.syncClasses` to `gutter`, the chunk of its file. Neither chunk has run.
7. *Q23* (`raw/decisions.jsonl` `view.cm6.245.d1`): the scope classes are given to a caller's container as cm6 gives them, and not removed; removing them is `view.imp.016`, a candidate at S5. *Q26*: the missed-`compositionend` workaround (domobserver.ts:623-627) is not ported, as drafted. *Q27*: without effect, `domreader.ts` is `DROP`. *Q28* (`view.cm6.055.d1`): `findDiff` kept, its ends moved to `char` boundaries, as drafted; the row is keyed on `inputHandler` (`view.cm6.055`), the item whose arguments are `findDiff`'s output.
8. *Figures* (`plan.md` "S2: the chunks", steps S2 and S4): `render` 205 units (508 entries) in four parts at its files, (a) 827,000 and (b) 947,000 in all; `input` 148 units (463 entries) in three parts, cut inside `input.ts` at line 336, (a) 713,000 and (b) 779,000; `tooltip` and `gutter` refigured for the units they gain (`tooltip` at 293,000 is above the cut line, and the pilot review decides its cut with the refit factors). S4 for `render` and `input` about 2,490,000.
9. *What the S2 card adds* (`plan.md`): lines whose height a theme changes (a heading), and for `input` each composition and DOM-change test of cm6 recorded as a protocol case or as not ported, with the DOM-path step it rests on.

**Why.**
- *The rules.* They are the drafts', which the maintainer confirmed; each unit was read against its S1 facts (`logic`, `asks`, `raw/functions.jsonl` `dom` and `branches`), and a unit that mixes kept and dropped work takes the disposition of what it decides, its reason naming what of it is not ported, so that the (a) run writes a skeleton note for those branches with that reason.
- *`beforeinput` `DROP`.* Its only branch that is not a browser workaround applies a spell-check replacement in EditContext mode (input.ts:965-975); under D8 a native input method delivers that replacement through the protocol, which reaches `applyDOMChangeInner` as the handler does.
- *The scroll correction during wheel and touch scrolling* (`InputState.contentOffset` and its three methods, `lastWheelEvent`) is `CONTRACT`, not dropped with the browser workarounds: correcting heights above the viewport while momentum scrolling runs is a problem a native scroller has too (deduction, not measured), and the core decides the correction.
- *Keeping the pilot's scope.* A chunk's scope after this call was compared with its scope at 28c3675 for `decoration` and `heights`: unchanged. A disposition can only take a unit out of another chunk's scope (a unit leaves scope when every row reaching it is `DROP`), and no row reaching a unit of those two chunks became `DROP`.

**Alternatives.** *Follow the drafts' text where facts contradict it* (`updateAttrs`, DOM reuse): a `DROP` resting on a false premise is the hidden error, and the confirmation was of the decisions, not of a line count read before the units were. *Move the class rows into `decoration` now and let the pilot's merge re-run its join*: a re-run of an (a) run for rows only the drawn output shows. *One `render` run and one `input` run*: each more than twice the line of 270,000 that the largest whole run sets. *Cut `input` only at files*: `input.ts` alone is 312,000.

**Confidence.** High on the file dispositions and on the rules, which are the confirmed drafts'. Medium-high on the unit dispositions of `input.ts` and `domobserver.ts`, where several units mix semantics and browser workarounds; S4's verifier samples them. Medium on the figures, as all S2 figures before the pilot's refit (E234).

**Reopens.** S5's answer to Q29 (a surface that owns the widget lifecycle moves the `CONTRACT` units to the surface's contract). A cm6 composition test whose result depends on the DOM path (D8's reopen). The pilot review's refit.

**Binding text.** `docs/parity/ferrum-view/raw/files.jsonl` (11 files, and the reasons of `decoration.ts`, `editorview.ts`, `extension.ts`, `gutter.ts`, `panel.ts`, `tooltip.ts` that said "waits on D7" or "D8"), `raw/inventory.jsonl` (54 rows; the reasons of `view.cm6.103`, `.238`), `raw/units.jsonl` (492 unit dispositions, 14 `chunk`s, the reason of `hoverTooltip`), `raw/decisions.jsonl` (`view.cm6.055.d1`, `view.cm6.245.d1`, the text of `view.cm6.215.d1`), `raw/improvements.jsonl` (`view.imp.016`); `docs/parity/ferrum-view/plan.md` ("S2: the chunks", steps S2 and S4, the card paragraph, the files kept in part, "Decisions this stage takes"); `docs/parity/ferrum-view/questions.md` (Q23, Q26 to Q28 removed; Q29's bearing).

**Checked against.** `tools/chunk_checks.py` `scope` and `unit_chunk`, read before writing: a file any unit of which has a disposition is kept in part, which is why the whole-file units of point 5 carry none, and a unit's file disposition is not read, which is why `domreader.ts`'s units carry `DROP` each (before they did, `--scope input` listed its 15 units). After the writes, `python3 tools/chunk_checks.py ferrum-view <chunk> --scope` exits 0 for all ten chunks, and its output for `decoration` and `heights` is identical to the output at 28c3675 (`git stash`, run, `git stash pop`, `diff`). The figures are the plan's formula over `scope`'s units (`end - line + 1` lines, `branches` entries), the bytes of `python3 tools/cm6/unit_facts.py ferrum-view --files <files>` and of the test files; the same script gives 212,977 and 198,056 for `decoration` and `layer`, against the plan's 215,000 and 198,000. Code read at: attributes.ts:1-61, editorview.ts:150-175, :520-590 (`updateAttrs`, `showAnnouncements`, `mountStyles`), :495-505, buildtile.ts:181-191, docview.ts:501-524, input.ts:956-1012, domobserver.ts:477-484, :556-680, dropcursor.ts (S1 facts). `python3 .claude/hooks/guard.py paths consultant` on every path written: none outside.

## 2026-12-19 · The S2 pilot review (1): Q34, Q36, M106, decoration-q1; the fix run
Decided by the consultant, at the pilot review of `docs/parity/ferrum-view/plan.md` (call `plan ferrum-view specification`). These four bind the other decisions of the review: they say what the pilot's files must still become before the other chunks run.

**Question.** Q34 (two chunks' files define the same behavior id); Q36 (two rows state examples their fixtures disprove, and a (b) run may not touch a row's text); M106 (a (b) run's progress file, which its card left out); decoration-q1 (the tab branch of `highlightSpecialChars`, whose `TabWidget` units were disposed `DROP` as never reached, is reached whenever a client's regexp matches a tab).

**Decision.**
1. *Q34.* A behavior id is one in the crate. A behavior a chunk writes for an item whose inventory `chunk` is another chunk is named `view.<item>.<chunk>.B<n>`; the item's own chunk keeps `view.<item>.B<n>`. `tools/chunk_checks.py` gains check 3, which `spec_check --chunk` runs: it fails an id held twice in the chunk, an id another chunk's behaviors file holds, and an id of another chunk's item without the chunk before `B<n>`. Decoration's five such behaviors are renamed by the fix run; both rows Q34 named are kept.
2. *Q36.* A (b) run corrects a row's `text` that its fixtures disprove, to what they show, and records the old text, the fixtures and why in the row's `corrected` field, listed in its report; S4's matcher reads every corrected row against cm6's code. The (a) card adds: an example in a row is the output of a probe that sets up only what the example states, cited by file and case. B18 and B6 are corrected by the fix run.
3. *M106.* A (b) run keeps `raw/<chunk>.progress`, as its definition (`.claude/agents/spec-auditor.md`) and `docs/workflow/specification.md` §10 already ask; the card's write list and the plan's chunk paragraph now name it.
4. *decoration-q1.* `TabWidget.constructor` and `.eq` are `CORE` in `decoration`, `.toDOM` `CONTRACT` (Q29), as `SpecialCharWidget.toDOM`, and `.ignoreEvent` `CORE` in `input` under D8, as `SpecialCharWidget.ignoreEvent`. The text of `view.cm6.187.d1` is corrected in place, with a dated pointer: only the `replaceTabs` branches are unreached in Ferrum's host.
5. *The fix run* (`plan.md`, step S2 fix): one `spec-auditor` on the pilot's files, after this review and before the other chunks, for points 1, 2 and 4; figure 120,000.

**Why.**
- *Q34.* The two runs of a batch cannot see each other's files, so no rule a run applies by looking at the other chunk can prevent the collision; a name that carries the writer's chunk cannot collide with the owner's, nor with a third chunk's. The owner keeps the plain form because the owner's behaviors are the item's and every later reader (the S3 join, the replayer, `tools/impl_check.py`) reports per id without parsing it: no tool reads the item from the id (grep of `tools/` for patterns ending `.B\d+`: `card_check.py:245`, `conf_check.py:1194, :1415, :2124, :2990`, all of which accept a further dotted segment). The rule is a check at the write and not a card sentence alone, because two runs following the card wrote the duplicate (M46). The check, run on the pilot's files, names Q34's two ids and three more of `decoration` (`updateDOM`, `coordsAt`, `destroy` of `WidgetType`, items of `render`) that `render`'s run would have duplicated later.
- *Q36.* The fixtures hold what cm6 does; a row that says otherwise misleads S3's review, the test-writer and a reader, while the replay passes, an error nobody would see. The (b) run is the one that has the evidence, so it corrects with it; the record of the old text keeps the correction checkable, and S4's matcher, which reads code for exactly the rows no fixture checks, takes these too, since the text was written twice. The cause was the (a) run's probe collecting a mount's updates with a scroll's: the card rule removes that cause where it is produced.
- *decoration-q1.* The premise of the `DROP` was false: `special-chars.ts:111` builds a `TabWidget` for any match whose first code point is 9, whatever `replaceTabs` is, and `TabWidget.constructor`'s `reached_from` in `raw/functions.jsonl` already named `view.cm6.187`. The first consumer meets it (a client that shows tabs with `addSpecialChars: /\t/`), and a `DROP` resting on a false premise is the hidden error. The dispositions follow the rules already in force for the special-character widget, so nothing new is decided about widgets.
- *Sweep.* Every unit of `raw/units.jsonl` disposed `DROP` was joined with its `reached_from` in `raw/functions.jsonl` (239 units, 231 reached from a row not disposed `DROP`, which is expected of DOM work); the reasons that claim the unit is not reached, on those 231, are two: `TabWidget.constructor` and `InputState.scrollHandlers`, a field declared and never read (`input.ts:50`, its only occurrence in `mirrors/cm6/view/src/`). No other `DROP` rests on that premise.

**Alternatives.** *Q34: one chunk owns every behavior of an item, the other's rows moved or dropped*: the two rows state different behaviors (a default and what the height map does with it), and a unit's entries are its chunk's run's (Q31), so moving one drops a branch from the join that named it. *Q34: number the ids apart (B100 on)*: two parallel runs cannot know each other's numbers. *Q36: a verifier run at S4 rewrites the texts*: it reads what the (b) run already measured, for more tokens, and leaves the text wrong until then. *Q36: leave the text and annotate it*: two statements of one behavior, one false. *M106: drop the progress file for (b), resume from the files*: both resumptions worked from the files, but a fresh run from another session cannot tell a behavior it finished from one it had not reached without a list.

**Confidence.** High on all four: each rests on a run (the check's output on the pilot's files, the fixtures F0348-F0351, F0368, F0369 named in Q36) or on the code read (`special-chars.ts:66-121`, `:171-185`).

**Reopens.** A collision the check does not catch (an id collision between two chunks neither of whose items is the other's). A corrected row S4's matcher finds wrong again.

**Binding text.** `tools/chunk_checks.py` check 3 and its row in `tools/README.md`; `docs/workflow/specification.md` §2 "Ids"; `docs/parity/ferrum-view/cards/spec-auditor.md` (the (a) id rule and example rule, the (b) write list); `docs/parity/ferrum-view/plan.md` (step S2 fix, the chunk paragraph, S4's matcher); `raw/units.jsonl` (the four `TabWidget` units); `raw/decisions.jsonl` (`view.cm6.187.d1`); `docs/parity/ferrum-view/questions.md` (Q34, Q36 removed); `raw/decoration-questions.jsonl` (decoration-q1 removed); `docs/workflow/questions.md` (M106 removed). Ledger: the escape of `view.cm6.187.d1`; E236.

**Checked against.** `python3 tools/chunk_checks.py ferrum-view decoration --no-text` and `… heights --no-text` after check 3 was written: decoration "behavior ids: 111, duplicated 0, held by another chunk's file 2, of another chunk's item without .decoration.B<n> 5", heights "212, 0, 2, 0"; and after the `TabWidget` dispositions, decoration's join "0 skeleton entries and 3 units not named" (the three units the fix run cites). `python3 .claude/hooks/guard.py paths spec-auditor` on the fix run's ten paths (`raw/decoration-behaviors.jsonl`, `raw/heights-behaviors.jsonl`, `raw/decoration-tests.jsonl`, `raw/decoration-skeleton.jsonl`, `oracle/cm6/decoration/`, `fixtures/decoration.jsonl`, `raw/decoration-positions.jsonl`, `raw/decoration.progress`, `raw/decoration-throws.jsonl`, `raw/decoration-contracts.jsonl`): 0 outside. `tools/spec_check.py` lines 280-360 (the per-chunk files and `mine`), read for where `corrected` and the ids are read: neither field is validated, so the new field passes.

## 2026-12-19 · The S2 pilot review (2): Q33; the fixtures of `view.cm6.004.d1`
Decided by the consultant, at the pilot review.

**Question.** Q33 (the getter `EditorView.lineWrapping` is a row of `heights` and a unit of `render`), and the D1 fact the `heights` (b) part 2 run reported for `view.cm6.004.d1` (Q14): line-gap ends that fall inside a surrogate pair, or between a base and a combining mark.

**Decision.**
1. *Q33.* The getter's unit (`editorview.ts:850`) carries no `chunk` of its own, so its chunk is its row's, `heights`, as every other getter of `editorview.ts`. The static facet of the same name (`view.cm6.081`, `editorview.ts:1222`) stays in `render`.
2. *`view.cm6.004.d1`.* Its `fixtures` list the ten `heights` fixtures whose gap or visible-range ends fall inside a surrogate pair, and its text says which way such an end moves: to the side that leaves the split character visible (a gap's `from` to the character's end, its `to` to the character's start; a visible range's ends with them). An end between a base and its combining mark is a character boundary and is kept.

**Why.**
- *Q33.* The getter returns `heightOracle.lineWrapping` (`editorview.ts:850`), which `viewstate.ts:177` and the measure set: `heights` specifies it, and its (a) run wrote its behavior. The unit got `render` in 0963d19 because the D7 list named "the static `lineWrapping`" by symbol, which both units share. A join of every unit of `raw/units.jsonl` with the row declared at its file and line finds no other unit whose own `chunk` differs from its row's among rows not disposed `DROP` (28 pairs differ only through the file's default chunk, which `editorview.ts` units do not use: `held_by` gives the row's).
- *`view.cm6.004.d1`.* Q14's text said "moves outward to the character boundary", which reads two ways for a gap (outward from the gap hides more; outward from the visible range hides less); its reasoning, "moving it outward hides one character less", fixes the reading, now written as the rule. Listing the fixtures is what the row's `fixtures` field is for: the replayer converts these ends through the rule and the verdict counts them under D1. Ends between "e" and U+0301 (F0351, F0363) fall on a code point boundary, which D1 converts exactly; D1 positions are code point boundaries, not grapheme boundaries, as in `ferrum-state`.

**Alternatives.** *Q33: move the unit to `render` and the row with it*: the value is the height oracle's, and `render`'s run would describe a value it does not compute. *D1: move ends inward (hide the whole split character)*: hides a character cm6 shows half of, where outward shows it whole; Q14 chose the side that hides less.

**Confidence.** High on both. The D1 fixtures are the (b) run's report as the orchestrator relayed it; F0379's committed output was read here (a line of 20,000 U+1D400, 40,000 code units: gap `from` 2075 and visible `to` 2075, odd, inside a pair); the other nine were not re-derived.

**Reopens.** A fixture where the rule leaves a gap empty or inverted (a gap shorter than one character).

**Binding text.** `raw/units.jsonl` (`EditorView.lineWrapping`, line 850); `raw/decisions.jsonl` (`view.cm6.004.d1`); `docs/parity/ferrum-view/questions.md` (Q33 removed).

**Checked against.** `python3 tools/chunk_checks.py ferrum-view heights --scope` lists `850 EditorView.lineWrapping` after the change and `… render --scope` does not; `… heights --no-text`: "units in scope 184 (101 with no branch) … units with no branch not cited 0". `python3 tools/spec_check.py ferrum-view --no-run` reports no fixture of `raw/decisions.jsonl` missing (its one failure is Q34's duplicate, which the fix run removes). `tools/spec_check.py:559-565`, read for how the `fixtures` field is checked (each id must exist in its chunk's file). `fixtures/heights.jsonl` F0379, read.

## 2026-12-19 · The S2 pilot review (3): Q32 and Q35, the runner on real chunks
Decided by the consultant, at the pilot review, which the plan gives "the runner on real chunks".

**Question.** Q32 (a fresh realm per program costs about a hundred times the time per program that E232 expected to stay under two) and Q35 (the browser runner cannot record a program that does not end).

**Decision.**
1. *Q32.* Property 9 stays. Wall time is cut by running a chunk's programs on up to 4 pages at once, each program in its own realm, for generation, replay and coverage (step T5, `plan.md`). Outside the coverage run a realm may reuse the bundle's compiled code, if the outputs stay byte-identical: property 9 is about state, and compiled code carries none.
2. *Q35.* Property 10: a program still running after a wall-time limit is stopped and recorded as `{"timeout": ms}`, as under `tsx`, and replayed to the same output; the next program runs as it would alone. Ferrum's result for the empty match of `iterMatches` (`matchdecorator.ts:6-12`) is a D11 class (a) deviation, written at S5 with its fixture, which is not run. The fix run records that fixture after T5.

**Why.**
- *Q32.* The time is wall time, not tokens: a run's tokens do not depend on it. It matters in two places: a (b) run and a matcher wait on `spec_check` before they report, and Bash cuts a command at 10 minutes. On the pilot, `spec_check --chunk heights` took 4m57s for 435 fixtures (about 105 ms a program, the `heights` (b) part 2 report), `--chunk decoration` 1m51s; `render` and `input` hold more ops per program. The time per program is the reload (13.1 ms navigation, 27.0 ms evaluating the bundle, Q32's measures), not cm6, so cutting it means sharing a realm, which is what property 9 forbids for a reason that holds (Q15, Q16 and Q7 carry module state between programs; a shared realm makes an output depend on order). Pages are independent and the machine has 4 cores, so parallel pages divide the wall time without touching what a program observes.
- *Q35.* A non-terminating cm6 is class (a) of D11: Ferrum does not reproduce a hang. But the fixture is still the evidence that cm6 hangs there, which the deviation row cites; without it the row would rest on a probe outside the specification. The wall-time limit cannot be the page's clock, which only ops move.

**Alternatives.** *Share one realm per page and reset known module state*: needs the list of module state to be complete, the error nobody would see ("S2 chunks and figures"). *An iframe or worker per program*: a worker has no DOM, an iframe shares the page's process and its bundle compile; not measured, and parallel pages give the cut without a new realm model. *Accept the time*: `render` and `input` would approach the Bash limit inside a worker's check. *Q35: a `golden_note` for the empty match*: a behavior a page run can produce gets fixtures (`plan.md` "The browser").

**Confidence.** High on keeping property 9 and on property 10's need. Medium on the size of the cut, which T5 measures (E237); the timeout mechanism in the page is not verified here (Q35 names `Runtime.evaluate`'s `timeout` as untried), and T5's trial shows it.

**Reopens.** T5's trial failing to stop a synchronous loop in the page and leave the next program unaffected. Parallel pages changing any output.

**Binding text.** `docs/parity/ferrum-view/plan.md`: property 10 and the paragraph after the properties under "The browser"; steps T5 and S2 fix (iv). Ledger: E232 settled, E237, E238. `docs/parity/ferrum-view/questions.md` (Q32, Q35 removed).

**Checked against.** `tools/cm6/oracle-lib.ts:91-100` (`runIsolated` returns `{timeout: ms}`); `tools/cm6/replay.ts:99-106`, `:140-141` (a `{timeout}` output refused in the page at :101, run in a child under `tsx`); `tools/cm6/browser.ts:81-100` (the runner's clock, which property 10's limit must not use). The times: Q32's measures (the T4 ledger row), the (b) reports' times per program as the orchestrator relayed them. `python3 .claude/hooks/guard.py paths` is not needed for T5: its writer is the orchestrator.

## 2026-12-19 · The S2 pilot review (4): the refit of the S2 figures, `tooltip` whole
Decided by the consultant, at the pilot review ("the runs' measured sizes", "the rest of S2", "the refit of the figures of `render` and `input`").

**Question.** What the pilot's seven runs say about the S2 figures, the 0.8 behaviors per branch entry, the line above which an (a) run is cut, and `tooltip`'s cut.

**Decision.**
1. *(b) figures* of the chunks after the pilot: the plan's terms times 1.2, the median of the three (b) runs against their figures. `render`'s and `input`'s included: S2 now 4,348,000 for the six chunks, 1,963,000 for `render`, 1,648,000 for `input`.
2. *(a) figures*: kept. The 0.8 stays as the count the per-behavior term multiplies; it is not a prediction of the behaviors a chunk will write.
3. *The cut line for an (a) run*: 304,000, 1.15 times the largest S2 (a) run of this crate that finished whole (`heights` part 2, 264,646), by the rule `docs/workflow/README.md` §5 "Budgets" already states. `tooltip` (293,000) runs whole; every other cut stands.

**Why.**
- *The runs* (each run's `tokens` from its ledger row; the figures are the plan's at 4f30820): decoration (a) 346,064 on 215,000 (1.61, stopped at its report line) and its continuation 229,543 on 160,000 (1.43), 575,607 for the chunk (2.68); heights (a) part 1 253,780 on 285,000 (0.89), part 2 264,646 on 277,000 (0.96); decoration (b) 331,302 on 250,000 (1.33); heights (b) part 1 323,445 on 320,000 (1.01), part 2 401,825 on 335,000 (1.20).
- *(b).* Three runs, one role, one kind of work; the median 1.20 is outside 0.9 to 1.1, which is where the rule refits (M62). Each (b) run's ratio has no one-off cause in its transcript, so the factor is a property of the work: the runner, the coverage loop and the regenerations cost more than "400 a behavior" priced.
- *(a).* Of the chunk parts, two came in at 0.89 and 0.96 and one at 2.68: the median is 0.96, inside the band. Decoration's overrun is traced in its transcripts (`ledger.py usage --timeline`, read in this call): about 20,000 reading the runner's files and 45,000 building its own page runner, which no card gave it (W88; `tools/cm6/page_probe.ts` now does it), about 70,000 the continuation spent reading again what the stopped run had read, and about 150,000 across both runs on page probes. The first two do not recur; the third recurs only when a run stops. Removing them leaves about 2.05 of the figure on the probes and on decoration's long rows, which one chunk cannot separate from the chunk's nature. The rule refits on the median so that one run does not move a figure (M62), and the cost of an (a) run above its figure is a continuation, which the stop-loss already bounds. What the next chunks measure decides it: E239.
- *0.8.* Decoration wrote 111 behaviors for 137 entries (0.81), `heights` 212 for 453 (0.47): one behavior covers several entries in the height map's long functions. `heights` still came in under its figure, because each behavior cost more than 900; the product of count and term held, so neither is refit alone.
- *The line.* The rule is "within the largest run of its kind that finished whole, times 1.15". The plan took the kind as S1's reading runs, since no S2 (a) run had finished; now three have. Four of the seven pilot runs reached the worker context's automatic compaction, at about 256,000 to 266,000 tokens of context (decoration (a) at request 72, decoration (b) at 48, heights (b) part 1 at 63, part 2 at 60, from their timelines), and each finished with its checks passing: compaction is not a reason for a lower line here. Keeping `tooltip` whole saves the fixed part a cut repeats (about 38,000 and the lookups).

**Alternatives.** *Refit (a) by decoration's adjusted ratio*: about doubles every (a) figure on one chunk whose overrun is two-thirds traced to causes now removed. *A page-probe term per behavior* (about 1,350, decoration's probe tokens over its behaviors): `heights` part 2, whose units also need a mounted view, ran six probes and came in under its figure; whether a run probes is the work's, and one chunk does not give the term. *Cut `tooltip` at `HoverPlugin` (`tooltip.ts:630`)*: parts of about 214,000 and 163,000 from the plan's terms (43 units and 142 entries; 25 and 93 with `webtest-hover.ts`), 84,000 more than whole.

**Confidence.** Medium-high on the (b) factor (three runs agree within 1.0 to 1.33). Medium on keeping (a): a fair reading of the rule, with a real risk that chunks probing in the page as decoration did come in near 1.5; E239 measures it at the end of S2.

**Reopens.** The S2 (a) runs of chunks that probe in the page coming in at a median above 1.15 with `page_probe.ts` in use.

**Binding text.** `docs/parity/ferrum-view/plan.md`: the S2 row's figures, the (b) column of "S2: the chunks", the paragraph under the table (the factor, the line, `tooltip`). Ledger: E230, E233, E234, E235 settled; E239.

**Checked against.** `python3 tools/ledger.py report ferrum-view` and the S2 step rows of `docs/progress/ledger.jsonl` (tokens and notes); `python3 tools/ledger.py usage <transcript> --timeline` for the seven pilot transcripts (the compactions and decoration's split); `wc -l` of `raw/decoration-behaviors.jsonl` (111) and `raw/heights-behaviors.jsonl` (212) against `python3 tools/chunk_checks.py ferrum-view <chunk> --scope`'s entries (137, 453); for `tooltip`'s parts, `--scope tooltip` joined with `raw/functions.jsonl` (`line`, `end`, `branches`) split at line 630. The (b) figures are the plan's (b) column times 1.2, rounded to thousands.

## 2026-12-20 · Q37: what a contracts row is keyed by, and the check that joins them
Decided by the consultant, at a call `question ferrum-view` before the (a) runs of `render` and `input`.

**Question.** Q37: 246 units are disposed `CONTRACT` with no inventory row, so they have no key in a chunk's `raw/<chunk>-contracts.jsonl`, whose schema names only `item_id`; `extension`'s (a) run keyed seven rows by a string of its own (`unit:<file>:<line> <symbol>`), the other chunks folded their units into an item's row or left them out, and nothing counts which questions are recorded. `render` and `input`, the chunks that hold most of the boundary with the platform, still have their (a) runs to make.

**Decision.**
1. *The key.* A contracts row is one question the kept code asks of the platform, or one order it gives it (draw, focus, scroll, a clipboard write). It is keyed by `item_id`, the inventory row it belongs to, or null when no single row owns it, and by `units`, the units at which the question reaches the platform, each written `<file>:<line> <symbol>` as `raw/functions.jsonl` gives them and `tools/cm6/unit_facts.py` prints them. One row may name several units; `question`, `logic` and `fake` stay as they are.
2. *What must have a row.* Not every unit disposed `CONTRACT`, but every unit of the chunk's scope that reaches the platform: one that reads it directly (`dom` of `raw/functions.jsonl`: the DOM, the browser, the clock) or calls a unit that is in no chunk's scope and reads or reaches it. Every inventory row of the chunk disposed `CONTRACT` keeps its row by `item_id`, as every chunk already has one.
3. *The check.* `tools/chunk_checks.py` check 5, which `spec_check --chunk` runs: it fails on a unit of rule 2 that no row's `units` names, on a `CONTRACT` row of the chunk that no row names, on an `item_id` not in the inventory and on a `units` entry outside the scope; with `--files` on a part's files only.
4. *The chunks written before it.* The eight chunks whose (a) run already wrote its contracts file (`PRE_Q37` in the tool) are printed, not failed, while their file has no row with `units`; each one's S4 matcher gives every row its `units`, adds rows for the units the check prints, and turns `extension`'s seven `unit:` keys into `item_id` null with the unit in `units`. At the end of S4 the orchestrator empties `PRE_Q37`, so that a chunk whose matcher left it out fails then and not never.

**Why.**
- *What the file is for.* The contracts file is the input of D4 (geometry), D8's entry points and D7's render model at S5 (`plan.md` "Decisions this stage takes"; `docs/workflow/specification.md` §7: "input to D3, D4 and D8"). What S5 needs from it is every place where kept code meets the platform, each with what is asked and what the logic does with the answer. A question missing from the list is a method missing from the layout contract or an entry point missing from D8, which the implementation finds late, after the maintainer has confirmed D4's draft.
- *Why not one row per `CONTRACT` unit.* The unit disposition is coarse: 69 of `heights`' 85 `CONTRACT` units carry one reason ("the viewport, visible ranges, line gaps, scaling and measuring over geometry the surface answers"), and of the `CONTRACT` units of the ten chunks' scopes, 139 neither read the DOM nor reach it (the output under "Checked against"): they compute over an answer some other unit obtained. A row per such unit would restate the question of the unit that asks, and their behaviors are already joined by check 1. Rule 2 is where a question is asked, which is the count D4 needs.
- *Why also through code not ported.* A kept unit can ask through a unit disposed `DROP`: `DocView.measureVisibleLineHeights` measures line heights through `clientRectsFor` (`dom.ts:35`), which is DOM machinery and in no scope. Rule 2's direct reads alone would miss exactly these, and `render` holds 21 such units, `input` 20.
- *Why a key of units and not a key of items only.* A unit is the one key every fact of S1 already uses (`raw/functions.jsonl`, `raw/units.jsonl`), so the join is data and the S5 call reads a list instead of mapping 155 units to prose by reading them; and many questions belong to no inventory row (`browser.ts`'s flags, `InputState`'s handlers), which `item_id` alone cannot hold without a string a run makes up, which is what Q37 found.
- *Why a check and not a card sentence.* Runs that followed the card wrote the file two ways; a rule that must bind a running worker is a check at the write (M46). It costs `render` and `input` about 10 to 25 rows each, small beside their figures, which are not refit.
- *Why the retrofit at S4.* The matcher of each chunk already reads its source and the printer's output and has its write paths; the 91 units the check prints for the eight chunks (5 to 23 a chunk) are a small part of that work. A run of its own now would read the same sources again. Exempting by the absence of `units`, with the set emptied at the end of S4, keeps the running (b) runs of `motion` passing and leaves no chunk that can pass without the key.
- *Check 4 is unaffected.* It reads inventory rows only, and the units of rule 2 have their behaviors through check 1.

**Alternatives.** *A row per unit disposed `CONTRACT`* (Q37's universe, 246): rows that repeat another unit's question for 139 units that ask nothing, and it misses the units disposed `CORE` that read event fields (31 in `input`), which D8's entry points need. *Keep `item_id` only, fold units into prose*: no count is possible, which is what Q37 found. *Key the row by unit only*: loses the item a question belongs to, which the design reads to place a trait method on the type cm6 places it. *Direct reads only*: misses the 66 units of the ten scopes that ask through code not ported (counted by the script under "Checked against"). *A separate retrofit run now*: reads eight chunks' sources again, for no gain over the matcher, which reads them at S4 before S5 needs the file.

**Confidence.** High on the key and on rule 2 as the place a question is asked. Medium that rule 2 is complete: it follows the calls the checker resolves, so a question reached through a callback or a read through `any` (the S1 facts' `used_by_added`) escapes it, as it escapes check 1; S4's lister (iii) reads exactly those calls.

**Reopens.** The S5 call for D4 finding a question asked of the platform that no contracts row holds (E246). A chunk's (a) run spending more than about 30,000 tokens on its contracts rows.

**Binding text.** `tools/chunk_checks.py` check 5 (`contracts_check`, `PRE_Q37`) and its row in `tools/README.md`; `docs/parity/ferrum-view/plan.md` (the chunk paragraph of "S2: the chunks", S4's matcher); `docs/workflow/specification.md` §3, §5 item 9, §7 (the contracts file keyed by item and units); `docs/parity/ferrum-view/questions.md` (Q37 removed). The card's (a) schema and item 8 are the orchestrator's to bring to it. Ledger: E246.

**Checked against.** `tools/chunk_checks.py` (`contracts_check`, `scope`, `check`, read and run): `python3 tools/chunk_checks.py ferrum-view <chunk> --no-text` for the ten chunks after check 5 was written: units of the scope that reach the platform (directly) and not named, decoration 5 (4) 5, heights 7 (7) 7, view 11 (7) 11, extension 5 (5) 5 with 7 item ids not in the inventory, motion 6 (6) 6, layer 12 (11) 12, tooltip 23 (21) 23, gutter 22 (22) 22, each "not enforced" and the chunk passing; render 28 (18) with 4 `CONTRACT` rows without a row (`view.cm6.133`, `.135`, `.139`, `.140`) and input 57 (54) with 4 (`view.cm6.186`, `.215`, `.323`, `.332`), both failing as they should before their (a) runs; `… input --no-text --files input.ts,rectangular-selection.ts,dropcursor.ts`: 52 (50) and 2 rows, the part's files only. A defect made on purpose, in memory (decoration's first row given `units` with `special-chars.ts:175 TabWidget.toDOM`, one line off, and a unit of no file): enforced, the 5 units and both keys reported. The counts of the "Why": a script over `raw/functions.jsonl`, `raw/units.jsonl` and `chunk_checks.scope` per chunk (`CONTRACT` units of each scope by whether `dom` and `dom_reach` hold: 139 with neither; units of a scope calling a unit of no scope that reaches the DOM: render 21, input 20, view 9, tooltip 7, 66 in all; units with a direct read in no scope: 106, all disposed `DROP`); `raw/units.jsonl` reasons of `heights`' `CONTRACT` units (69 share one). `python3 .claude/hooks/guard.py paths consultant` on the five paths written: 0 outside. The writers of the contracts rows (the (a) runs and S4's matchers) are `spec-auditor`s whose write paths already hold `raw/<chunk>-contracts.jsonl` (the card's write list).

## 2026-12-24 · Q39: a unit that reaches the platform only through code not ported, and whose answer nothing kept reads
Decided by the consultant, at the fourth interval review of the method in S2 (kind `method`), since the same row shape had been made up by three runs to pass a check (`docs/decisions/method.md` "2026-12-24 · The fourth interval review of `ferrum-view`'s S2").

**Question.** Q39: Q37's rule 2 requires a contracts row for every unit of a chunk's scope that reaches the platform, also through code not ported. Some of `render`'s units reach it only through code whose answer or effect nothing kept reads: `TextTile.of`, `MarkTile.of`, `LineTile.start` and `BlockWrapperTile.of` create DOM nodes (`mirrors/cm6/view/src/tile.ts:282`, `:296`, `:383`, `:428`), `DocView.update` stores `Date.now()` for the DOM observer (`docview.ts:111`, read at `domobserver.ts:112`), `TileBuilder.addText` and its neighbours reach it through text-node reuse and widget buffers (`buildtile.ts:54`, `:103`, `:115`, `:181`, `:405`). A row is "one question the kept code asks of the platform, or one order it gives it", and these units ask none. `render (a)` parts 2, 3 and 4 each wrote for them a row with `item_id` null whose `question` begins "None kept" (`raw/render-contracts.jsonl` rows 7, 12, 13, 14). Only part 4 reported it.

**Decision.**
1. Such a unit is named by a contracts row marked `kept: false`, with `item_id` null, whose `question` says each reach and why no kept code reads its answer or effect, `logic` what the kept unit computes without it. Q37's rule 2 is unchanged: every unit that reaches the platform is named, so that the absence of a row still fails.
2. `tools/chunk_checks.py` check 5 fails a row whose `kept` is anything but `false`, and a `kept: false` row with an `item_id` (an inventory item disposed `CONTRACT` asks the platform by its disposition), and prints the units named only by such rows. A `kept: false` row cannot stand for an item's row, since the item's row is counted by `item_id`.
3. The four rows of `render` get `kept: false`, mechanically, from the runs' own "None kept" (this commit; the check prints 10 units named only by them). The `PRE_Q37` chunks' S4 matchers write the same form.
4. The S5 call for D4 and D8 reads every `kept: false` row against its units' code before it counts the questions.

**Why a flag in the contracts file.** A row a run made up to pass a check is the friction of `docs/workflow/evolution.md` §3 "the same thing settled more than once": three runs settled it, one said so. What the file is for is S5's list of places where kept code meets the platform (Q37 "Why"). These units are not such places, but rule 2 is right to make each be looked at, since a unit that asks through code not ported (`DocView.measureVisibleLineHeights` through `clientRectsFor`) looks the same in the data as one that does not. Whether a dropped reach feeds kept code is a reading of the code, which the run that reads the unit already does, so the run writes the fact and a field makes it data: the check counts it, S5 filters it, and a prose prefix is no longer what tells a question from a non-question.

**Alternatives.**
- *Leave such units out of rule 2 in the tool* (exempt a unit whose every reach goes through `DROP` units): the tool cannot tell an answer no kept code reads from one it reads, and the second kind is the one Q37 added rule 2 for. It would hide questions silently.
- *Record them in `raw/<c>-skeleton.jsonl`*: that file is keyed by branch entry, these are units; check 5 would have to read a second file for one rule.
- *Keep the "None kept" prefix as the convention*: a reader matching prose, and nothing stops the prefix on a row that does ask.

**The risk this leaves.** A unit wrongly marked `kept: false` hides a question from D4 or D8, and no check can tell it from a right one. Item 4 is the reader: 10 units today, read in the call that would otherwise miscount them.

**Confidence.** High on the form. Medium that the 10 units are right: written by the runs that read them, not yet read by anyone else.

**Reopens.** The S5 call finding a `kept: false` unit whose answer kept code reads.

**Binding text.** `tools/chunk_checks.py` `contracts_check`; `tools/README.md`, the row of `tools/chunk_checks.py`; `docs/workflow/specification.md` §5 item 9 and §7; `docs/parity/ferrum-view/plan.md` "S2: the chunks", S4's matcher and "Decisions this stage takes" (D4); `docs/parity/ferrum-view/raw/render-contracts.jsonl` (four rows given `kept: false`); `docs/parity/ferrum-view/questions.md` (Q39 removed). The card's schema of `raw/<c>-contracts.jsonl` is the orchestrator's to bring to it in the S4 matchers' sections.

**Checked against.** `tools/chunk_checks.py` `contracts_check` (read and changed), then `python3 tools/chunk_checks.py ferrum-view render --no-text`: before the four rows were marked, "units named only by rows with kept false 0", after, 10, and "chunk checks passed"; with two defects made on purpose (a `kept: false` row given `item_id` `view.cm6.037`, another given `kept: "no"`) both failures printed, and the file restored. `input`, `gutter` and `decoration` run after the change: their lines unchanged but for the new count, 0. `grep -n 'None kept' docs/parity/ferrum-view/raw/*-contracts.jsonl`: the four rows of `render`, all with `item_id` null. Q37's entry above (rule 2 and "Why also through code not ported"). `python3 .claude/hooks/guard.py paths consultant` on each path written: 0 outside.

## 2026-12-24 · The behaviors of the decision and improvement rows; extension-q1, render-q1, render-q13, render-q14
Decided by the consultant, at the call for the chunks' questions before S3 (kind `question ferrum-view`), which `docs/parity/ferrum-view/plan.md` "Decisions this stage takes, and when" gives the rows' `behaviors`. These come first because S3 joins them and E249 reads them there.

**Question.** The 38 rows of `raw/decisions.jsonl` and `raw/improvements.jsonl` were written at S1 with `behaviors` empty. extension-q1: the auto direction of a bidi isolate reads the reduced tables the analysis reads, and neither `view.cm6.044.d4` nor `view.imp.013` names the isolates' row. render-q1: the (a) runs did not produce the stale `cm-wrapper-partial-top` class that `view.imp.001` describes. render-q13: the (b) run produced it (a reused wrapper element keeps the class while its tile computes `w`). render-q14: whether a wrapper is partial depends on the update that built it.

**Decision.**
1. *The lists.* Each row names the behaviors whose code its decision keeps or its improvement replaces, found by joining the `file:line` ranges each row cites with the `cm6` of every behavior (a script over the ten behaviors files) and read row by row: a behavior the join found that states another mechanism at the same lines was left out (`view.currentKeyEvent.B1`, a second module variable beside `storedPrefix`; `view.bindHandler.*` under `input.ts:290-296`), and behaviors of the same mechanism at lines the row does not cite were added (`view.EditorView.bidiSpans.B2`, `view.BigScaler.*`, every line-gap behavior, `view.activateHover.B3`/`B4`). 185 entries over 40 rows, every id checked to exist.
2. *What a patch's list holds* (`docs/workflow/README.md` §1, the reference of an adopted improvement). `tools/oracle_patch.py improve` fails a changed fixture that names none of the row's behaviors, and a fixture of a behavior computed through a replaced one (a `moveByChar` fixture under the full UAX #9) names only its own. So before a patch first runs, its row gets, from the specification, every behavior whose text states a result computed through a listed one, by the test rows' chain rule (`docs/workflow/specification.md` §4). Not now: of 19 rows, most are candidates that may be declined, and the chain is read best when the patch's lines are known.
3. *extension-q1.* `view.cm6.044.d4` keeps the tables for the isolates' auto direction too, and `view.imp.013` gains the item `view.cm6.071` and both `resolveIsolates` behaviors: one table, one decision, one improvement.
4. *render-q13* (`view.cm6.297.d1`, class `form`). Ferrum's render model gives each wrapper the attributes its tile computes, in every update. The class a reused DOM element keeps is a state of the node, which D7 leaves to the surface: the `className` the fixtures read from a reused element is a part with no counterpart (`raw/replay.jsonl`, S5), the tile's attributes they record are compared, and the S5 design states that a surface applies a tile's attributes also on a node it reuses.
5. *render-q1* is answered by render-q13's fixtures (render:F0118, F0120, F0124, F0126). `view.imp.001` is declined: with point 4 there is nothing in the core to change, and the person editing gets its `better` from the design.
6. *render-q14* (`view.cm6.297.d2`, reproduce): `lastGapEnd` as the build leaves it, as cm6 (D11). `view.imp.019`, a candidate at the improvement delta, makes the flag a function of the state and viewport.

**Why.** The lists are what the delta's check and conformance's per-item verdicts read; written by a join and a reading now, before any patch, they cannot be fitted to a patch's output (the reason of the plan's item). A list too wide hides an improvement that changes more than its row says, one too narrow fails loudly, so where the join was ambiguous I kept the narrower list. render-q13 turns on whom the stale class belongs to: D7 says the core gives a surface what the tile tree holds and node reuse is the surface's, and the tile holds `w`; reproducing the stale class would mean modelling DOM node reuse in the core, which D7 rejected. render-q14 is the tile's own state, so D11 applies: the floor is kept and the better rule is a row.

**Alternatives.** *Write the chain lists now for every row*: work for rows that may be declined, read before the patch's lines exist. *Leave the lists to each patch's author*: the plan's reason, a list fitted to an output, would then hold. *render-q13: reproduce the stale class in the render model*: it puts DOM reuse in the core, against D7, to keep a look the person editing would see as a bug. *render-q13: adopt `view.imp.001` with a patch*: a patch of cm6 to show a difference no Ferrum value has.

**Confidence.** High on the method of the lists and on extension-q1; medium-high on each list's exact extent, read from texts at 150 characters with the citations; high on render-q13 and q14 (both rest on the fixtures named and on D7's text).

**Reopens.** A delta's `improve` failing on a fixture whose behavior is of the row's own mechanism and was left out here. The S5 design making the core decide node reuse.

**Binding text.** `raw/decisions.jsonl` (every row's `behaviors`; `view.cm6.044.d4` amended; `view.cm6.297.d1`, `.d2`); `raw/improvements.jsonl` (every row's `behaviors`; `view.imp.013` items; `view.imp.001` declined; `view.imp.019`); `docs/workflow/README.md` §1 (the list before a patch's first run); `docs/parity/ferrum-view/plan.md` "Decisions this stage takes, and when"; `raw/extension-questions.jsonl`, `raw/render-questions.jsonl` (four rows removed).

**Checked against.** `tools/oracle_patch.py` `improve` (lines 262-310: `outside` is a changed fixture naming no behavior of `want`). The join script over `raw/*-behaviors.jsonl` with the rows' citations (this call's scratch directory), and an id check of every listed behavior (0 missing). `python3 tools/spec_check.py ferrum-view --no-run` after the write: "checks passed". The fixtures cited in points 4 to 6 as render-q13 and render-q14 state them, not rerun by me.

## 2026-12-24 · Q38: a contracts row whose question reaches the platform in another chunk's unit names that unit
The consultant, kind `question ferrum-view`, at the call before S3. Q38, raised by the orchestrator from `input (a)` part 3's account.

**The question.** `view.cm6.332` (`GutterConfig.domEventHandlers`) and `view.cm6.323` (`LineNumberConfig.domEventHandlers`) are `CONTRACT` rows of `input`; where their events reach the platform is `SingleGutterView.constructor` (`mirrors/cm6/view/src/gutter.ts:340`, in `gutter`'s scope). Check 5 of `tools/chunk_checks.py` failed a `units` entry outside the chunk's scope, so `input (a)` wrote both rows with `units: []`, and nothing joined them to the unit.

**Decided.** Check 5 accepts a `units` entry of any chunk's scope and fails only one in no chunk's scope (`tools/chunk_checks.py` `contracts_check`, its `bad_unit` now against `every`, the union of the scopes it already computed). `input`'s S4 matcher writes the unit in both rows; `gutter`'s matcher writes its own row for that unit, as Q37 asks of every unit that reaches the platform; S5 reads the rows that name one unit together.

**Why.** A contracts row exists so that S5 builds the contract traits from the questions the kept code asks of the platform, keyed by where it asks them (Q37). The two questions differ (what a handler of the config receives, an `input` matter; how the gutter column wires DOM events, a `gutter` matter) but meet at one unit, and only the unit key makes that a join instead of a reading. `units: []` keeps the fact in prose, where no tool and no later reader is sure to see it.

**Alternatives.** *An empty `units` with the unit named in `question`*: the link is prose, unjoined. *Moving the two rows to `gutter`*: their item is `input`'s by the S1 dispositions, and the chunk owns its item's contracts. *One row shared by both chunks*: no file both chunks write (no two runs write one file, `plan.md` S2).

**Trial.** On `raw/input-contracts.jsonl`, with row 34 (`view.cm6.332`) given `units` `["mirrors/cm6/view/src/gutter.ts:340 SingleGutterView.constructor"]`, check 5 printed "unit keys in no chunk's scope 0" and passed; with the key changed to `gutter.ts:999 Nothing.here`, it printed 1 and failed "1 contracts units in no chunk's scope". The file was restored (`git diff` empty). `gutter` and `render` print 0 as before.

**Confidence.** High: the change widens what check 5 accepts to keys that exist in the crate's scope, and the trial shows a key outside every scope still fails. **Reopens.** A row at S4 naming another chunk's unit whose question is in fact that chunk's (it would be a misfiled row, which the matcher of the owning chunk sees).

**Binding text.** `tools/chunk_checks.py` (`contracts_check`, messages); `tools/README.md` (its row, check 5); `docs/parity/ferrum-view/plan.md` "S4: what changes for this crate" (the matcher).

**Checked against.** `tools/chunk_checks.py:277-325` (`contracts_check`: `mine`, `every`, `bad_unit`, `PRE_Q37`), read and run before and after the change on `input`, `gutter`, `render` (`--no-text`); `raw/functions.jsonl` line 624 for the unit's key (`gutter.ts`, `SingleGutterView.constructor`, line 340).

## 2026-12-24 · The chunks' questions before S3: which are answered now, and nine of them
The consultant, kind `question ferrum-view`, at the call before S3. The chunks' runs left 66 questions in `raw/<chunk>-questions.jsonl` after the behaviors entry of this day.

**Which are answered now.** A question is answered at this call when S3 or S4 does something different by its answer: a disposition (it changes the scope the S4 lister, pairing and matcher read and the `DROP` premises the verifier samples), a row a matcher must correct, a test row whose port it decides, or a reading that would otherwise drop observable behavior in silence. The other 57 bear on the Rust design (types, error contracts, D4's geometry contract, D8's form, D13, whether a quirk gets an improvement row) and on nothing S3 or S4 writes: their fixtures already record cm6, and each question's own `blocks` names the (b) run, done, or the design. Answering them now, before `design.md` exists and before S3 joins the facts they rest on (contracts, throws, names), would decide each apart from the design it shapes. S3 gathers them into `questions.md` (`docs/workflow/specification.md` §7) and S5 answers them, D11 and D16 applied: each quirk reproduced unless D11's classes say otherwise, and an improvement row for each that leaves the person editing worse off than it could.

**Decided.**
- *render-q12, `DocView.lineHasWidget`: `DROP`.* Its one caller, `applyDOMChange` (`mirrors/cm6/view/src/domchange.ts:142`), is `DROP`; nothing kept reads it, and `DocView` is not public. A `CORE` unit no kept code calls is dead code in Ferrum, and its result on an empty line comes from the `BreakWidget` tile, itself `DROP`. `raw/units.jsonl` changed; `render`'s matcher removes the behavior and its fixtures. Confidence high.
- *view-q4, `BadMeasure`: `CORE`, reason corrected.* It is `{}`, the marker of a measure read that threw (`editorview.ts:1259`, read at :467 and :481), and reaches no surface; the round limit the old reason described is the literal 5 at :455, part of `view.EditorView.measure.B9`. Its Rust form, with D13, is S5's. Confidence high.
- *layer-q5: reproduce, and `view.imp.020` (candidate).* The 5e8 px piece comes from drawForLine's minimum and maximum seeds read as coordinates by the join when no read replaced them (`layer.ts:147`, :129-130, :153-155; layer:F0098-F0102). D11 reproduces it (a value, not a hang, identity or NaN). It reaches every replace widget that draws nothing, folds included, which the first consumer uses, so an improvement row records the better result, decided with the other candidates at the improvement delta. `view.cm6.210.d1`. Confidence high on reproducing; the candidate's timing is the delta's.
- *layer-q6: the drawn size of a reused element is the surface's.* The browser's CSS validation rejects a negative or NaN size and the reused element keeps its old one (layer:F0030, F0031, F0200, F0201); with render-q13's reasoning (D7: the core gives a tile's or marker's values, node reuse is the surface's), that drawn size has no counterpart and the marker's values are compared. Whether a negative height should reach a marker is layer-q2, at S5. `view.cm6.207.d1`. Confidence high.
- *input-q1: the content-offset units stay `CONTRACT`.* `raw/units.jsonl` already disposes them `CONTRACT` ("how a scroll correction is applied while the person scrolls by wheel or touch; the surface scrolls (D4)"). That is right: the editor's need is the scroll correction, which `EditorView.measure` computes on every platform (`editorview.ts:501-508`); deferring it through a CSS offset because setting `scrollTop` aborts iOS Safari's momentum scroll (`input.ts:197-199`) is how one platform applies it, which D4's contract leaves to the surface. Their fixtures (`F0171`, by direct call) are the reference for a web surface; under T7 (Q40) the matcher may reach the iOS branch of `measure` through a scroll event, as the page runs cm6 whatever the disposition. input-q12, the value the offset shows when two corrections overlap, stays for D4 at S5. Confidence medium-high: the surface split follows D4's draft, not yet written.
- *input-q13: the effects of an unprevented press are in scope.* `input`'s fixtures record, after a press cm6 leaves unprevented, a `select` transaction at the press that the browser's default selection produces before cm6's `select.pointer` (F0240, F0204, F0221), and the browser's drag of a selection (F0245). Parity is of what the person editing sees and what update listeners receive, and both see these: reading them as "the browser's, not cm6's" would drop them in silence, the hidden error D8's DOM-path boundary invites. So D8's form at S5 says whether the core or the surface gives them, never whether they exist; the drag threshold (4 px in this Chromium on linux) and the primary-selection paste are platform conventions, a surface's. Written into `plan.md`'s D8 item. Confidence high on scope; the split is S5's.
- *view-q6: the matcher corrects the text.* A text its fixtures show to leave out a case is already within the `corrected` rule (`plan.md` S2: "or show to leave out a case the row's input class holds"); `view`'s matcher adds the dropped scroll target to `view.EditorView.update.B9`.
- *input-q11: a fixture for the case the test names.* webtest-composition#28 holds one cursor (`state.ts:123` reduces the selection without `allowMultipleSelections`), so it passes whether or not the branch it names works. The port keeps the test as written; `input`'s matcher gives the case a fixture with `allowMultipleSelections` on, which its probe ran (case C28), so the branch has a golden value.
- *motion-q3: the port runs the walk the test names.* webtest-bidi's loops at `:114-128` never run (their condition `count++` is 0 at the first test; the probe's case test.nonJoiner.asWritten). A port that copies them asserts nothing, which conformance would count as coverage; the port runs the walks to their end, as the probe's case test.nonJoiner.walks did, and `motion`'s matcher writes that in the two test rows. Confidence high.

**Alternatives.** *Answer all 66 now*: decisions taken apart from the design they shape, in a call already holding the method review, which M67 warns against; nothing S3 or S4 does waits on them. *Leave the nine to S5*: S4 would read scope, rows and test rows that S5 then changes, and the matchers would be called again.

**Binding text.** `raw/units.jsonl` (`DocView.lineHasWidget`, `BadMeasure`); `raw/decisions.jsonl` (`view.cm6.210.d1`, `view.cm6.207.d1`); `raw/improvements.jsonl` (`view.imp.020`); `plan.md` "S4: what changes for this crate" (the matchers' work from these questions) and "Decisions this stage takes, and when" (D8, input-q13); the nine rows removed from `raw/layer-`, `input-`, `render-`, `motion-`, `view-questions.jsonl`.

**Checked against.** `python3 tools/chunk_checks.py ferrum-view <c> --no-text` for `render`, `view`, `layer` after the `raw/units.jsonl` change (each "chunk checks passed": a behavior on a `DROP` unit fails no check, so the removal is the matcher's step, not a gate's); `python3 tools/spec_check.py ferrum-view --no-run` ("checks passed", every behavior id the new rows cite exists); `python3 .claude/hooks/guard.py paths spec-auditor` on the matchers' paths under `docs/parity/ferrum-view/` (inside); the questions' cited lines and probe cases as the questions give them, the `units.jsonl` rows read at lines 145, 409, 534-536.

## 2026-12-24 · Q41: the joins of the chunk files come after S4's matchers, not at S3
The consultant, kind `question ferrum-view`, at the start of S3. Q41, raised by the orchestrator at 1b08c82.

**The question.** The plan had S3 join the chunk files (`raw/<chunk>-behaviors.jsonl`, `-throws`, `-contracts`, `-tests`, `-positions`, `-questions`) into the files of `docs/workflow/specification.md` §7 before S4, while S4's checks read a chunk's own files (`tools/chunk_checks.py` `load`, check 5) and S4's matchers, several at once, write behaviors, fixtures, positions, contracts `units`, test rows and questions for their chunk. Removing the chunk files at the join leaves the checks with no rows; keeping them beside the joined files makes `tools/spec_check.py` read each behavior twice and fail on duplicate ids.

**Decided.**
1. S3 keeps only what M112 left to it, which S4 needs done before it reads the rows: `cm6_tests` removed from every chunk's behaviors file and the `--claims` mode removed from `tools/chunk_checks.py`, its header and `tools/README.md`.
2. The joins, with every deliverable of §7 (`raw/contracts.jsonl`, `raw/throws.jsonl`, `raw/xc.jsonl`, `raw/names.jsonl`, `questions.md`), move to a step of their own, *the join*, after the last matcher of S4 (with `PRE_Q37` emptied and `spec_check --chunk` passing on every chunk) and before the verifier of S4's item 3. A tool, `tools/spec_join.py`, does it. Each joined row of behaviors, throws and contracts carries a `chunk` field naming the file it came from. `chunk_checks.py` and `spec_check.py` read a joined file's rows by that field, and every tool that resolves an unprefixed fixture id through the row's item reads `chunk` first. The skeleton and blind files stay per chunk. The chunks' questions become `## Q<n>.` entries naming their chunk id. The step and its trial are in the plan's table.
3. The generic brief says the same for any crate whose S2 writes a file per chunk (`docs/workflow/specification.md` §9 S3, §8 item 2).

**Why.** A join is worth taking once, from rows that will not change before the readers that need one file per kind: S5 (`spec_synth`, `contracts.jsonl` for D4, `questions.md`, `names.jsonl`), the verifier, and the implementation's tools (`impl_check`, `conf_check`, `spec_facts`). S4 changes the rows: `render`'s matcher removes a behavior, `view`'s corrects one, each matcher writes contracts `units` and may add questions. A join taken at S3 would either be taken again after S4, with the same relation kept in two places in between, or make S4's parallel matchers write shared files, which the operating note on two workers changing one file warns against. Nothing S4 does reads a joined file: the lister, the pairing, the matcher and T3's checks are per chunk. The verifier and the fixes come after the join, because the verifier samples across chunks and checks the questions, and a fix of a class runs on every row of one file.

The `chunk` field is needed because the joined rows lose the one fact the file name held. 209 of the 1,638 behaviors in the chunk files belong to an item that another chunk owns, the five `view.<item>.decoration.B<n>` of the S2 fix among them, and their unprefixed fixture ids point into the file's chunk. `chunk_checks.load` now falls back to the item's chunk once a joined file exists, which would assign those 209 rows to the wrong skeleton join, and `spec_check` resolves their fixtures the same way. Eight contracts rows have a null `item_id` and no other way to their chunk.

Dropping `cm6_tests` stays at S3 because a matcher that reads it would read a second, stale record of test coverage (M112). M112 item 4 already decided that the one-sided claims go without a reading. The leads `--claims` gave `input (a)` part 3 are on its test rows (`webtest-composition#25`, `webtest-domchange#21`, read in this call).

**Alternatives.**
- *Join at S3 and remove the chunk files*: every chunk check reads no rows, and S4's matchers write one shared file at a time.
- *Join at S3 and keep the chunk files, the chunk's row winning by id as `raw/<chunk>-tests.jsonl` does*: one relation in two places for all of S4, and a row a matcher removes still stands in the joined file.
- *Never join, every reader globbing the chunk files*: it changes the readers of every later stage (`impl_check`, `conf_check`, `spec_synth`, `spec_facts`, `patch_probe`) and the §4 schema, for a crate whose later steps do not write in parallel by chunk. It is a larger change than the problem asks for, and its benefit, parallel writers in a later stage, has not been seen.
- *The join after item 4*: the verifier would read ten files per kind across chunks and the fixes would run per chunk file. Nothing is gained, since the chunk checks read the joined rows by `chunk` after the join anyway.

**Confidence.** High on the order, which follows from who reads and writes what. Medium on the trial's reach: the readers outside the two checkers that resolve a fixture through the item's chunk are found by the orchestrator when it writes the tool, and the trial compares the two checkers only.

**Reopens.** A later stage of this crate that writes rows in parallel by chunk and meets write conflicts on the joined files. Or the trial showing a difference before and after that a `chunk` field cannot explain.

**Binding text.** `docs/parity/ferrum-view/plan.md`: the steps table (rows S3, T6's last sentence, "S4, items 1 and 2", "Join", "S4, items 3 and 4"), "S2: the chunks" (the test-row sentence without `--claims`), "S4: what changes for this crate" (`PRE_Q37` before the join; the questions at the join), "Expectations settled in this stage" (E260). `docs/workflow/specification.md` §9 (S3), §8 item 2. Q41 removed from `docs/parity/ferrum-view/questions.md`. Ledger: E260.

**Checked against.** `tools/chunk_checks.py:97-114` (`load`: the chunk's behaviors with the fallback by item, positions by `chunk`, `others` from the chunk files), `:270-331` (`PRE_Q37`, `contracts_check` reading `raw/<chunk>-contracts.jsonl` only), `:389-406` (`--claims`). `tools/spec_check.py:331-343` (behaviors and tests joined with the chunk files, `owner`, `per_chunk`), `:355-358` (`dup`), `:372-388` (fixture ids resolved through `owner` or the item's chunk), `:490-496` (throws). Readers of the joined files only, by grep: `tools/spec_synth.py:20`, `:47`; `tools/impl_check.py:464`, `:630`, `:858`; `tools/spec_facts.py:78`; `tools/card_check.py:236-246`, which already reads both; `tools/cm6/patch_probe.ts:18`. The pattern of a merge that removes its sources: `tools/README.md`, the row of `tools/cm6/s1_merge.py`. Counts run in this call over `docs/parity/ferrum-view/raw/*-<kind>.jsonl` at 1b08c82, with a chunk taken from the file name against `raw/inventory.jsonl`'s `chunk`: behaviors 1,638 (209 of another chunk's item, 1 with a null item), throws 54, contracts 170 (18 of another chunk's item, 8 null), questions 57, tests 394 (`raw/tests.jsonl` 394), positions 397 (all with `chunk`), skeleton 175. `python3 tools/chunk_checks.py ferrum-view input --claims webtest-composition.ts` and `webtest-domchange.ts`, with `raw/input-tests.jsonl` rows `webtest-composition#25` and `webtest-domchange#21`, each naming its leads. `docs/parity/ferrum-state/raw/xc.jsonl`: 184 rows with `direction` "offers" and `crate` "ferrum-view". `python3 .claude/hooks/guard.py paths spec-auditor` on `raw/input-{behaviors,tests,contracts,questions,throws,positions,blind}.jsonl`: 0 outside.

## 2026-12-25 · tooltip-q10: a unit's reach through code not ported is given, call by call, in the `via` of a contracts row
The consultant, kind `method`, at the fifth interval review of `ferrum-view`'s S4, where the orchestrator brought it because it concerns the form check 5 asks of every chunk still to run. Raised by the `tooltip` matcher (S4) in `raw/tooltip-questions.jsonl`.

**Question.** A contracts row names whole units (Q37). Some units reach the platform both for what Ferrum keeps and for code it does not port: `tooltipPlugin.readMeasure` (`mirrors/cm6/view/src/tooltip.ts:268`) reads the scroll element's rectangle and each node's for placement, and reads `offsetParent`, the style it wrote back and the configured parent's rectangle and offset size for the fallback to absolute positioning (`:271-291`; `tooltipPlugin.madeAbsolute` `DROP` in `raw/units.jsonl`, the position and the parent not ported per `view.cm6.236`), and calls `fixedRange` (`:298`, `DROP`). No field of a row says which reach the row asks, and a reader of the rows alone would read a named unit as asked whole.

**Decision.**
1. A row's `units` say where its question reaches the platform, not that every reach of each unit is that question.
2. Each call of a unit of a chunk's scope to a unit of no chunk's scope that reaches the platform (the pair check 5 already computes as the unit's `via`) is named in the `via` field of a row whose `units` names the unit: a row that asks, whose `question` then says what the kept code reads of the call's answer or effect; or a `kept: false` row naming the unit, whose `question` says what only code not ported reads. One unit may be named by both kinds. Q39's `kept: false` row for a unit whose every reach is through code not ported is the case where no row of the first kind names it.
3. A unit's own reads of the platform are not given per read. Each lies on a branch the skeleton join holds to a behavior that states its result, which S5 reads with the row; whether such a branch serves an item not ported (the fallback of `readMeasure`, behaviors `view.tooltipPlugin.readMeasure.B3` and `B4`) is a disposition, which tooltip-q11 brings to S5.
4. `tools/chunk_checks.py` check 5 fails a `via` entry that is no such callee of a unit its row names, and, for a chunk not in `PRE_VIA`, each pair in no row's `via`. `PRE_VIA` holds the ten chunks now, so no running matcher fails on it.
5. Four `spec-auditor` runs after the last matcher write the `via` of every chunk's pairs, 118 at this commit, and extend a row's `question` where it does not say what the kept code reads (`docs/parity/ferrum-view/plan.md`, the row "S4, contracts via"). The orchestrator then empties `PRE_VIA` with `PRE_Q37`, before the join.
6. The S5 call for D4 and D8 reads together the rows that name one unit, with their `via`.

**Why.**
- *What the file is for.* The contracts rows are S5's list of what the kept code asks of the platform, for D4, D8 and D7's render model (Q37). A reach of kept code through code not ported is the one place where nothing else in the specification shows the question: the callee is in no chunk's scope, so it has no behavior, and its answer reaches the kept logic only through the row. The tooltip case shows the gap is real, not hypothetical. `readMeasure` reads `fixedRange(this.view).left` (`tooltip.ts:298`) as the origin from which `writeMeasure` writes a tooltip's left in fixed mode (`:366`, `setLeftStyle(dom, (left - measured.fixedLeft) / scaleX)`). The row of `view.cm6.217` that names both units asks for the anchor rectangles, the sizes, the visible area and the tooltip space, but not that origin (read in `raw/tooltip-contracts.jsonl` at this commit). The D4 call would have drafted the layout contract without it, and the implementation of tooltip placement would have found it after the maintainer confirmed the draft.
- *Why per call, as data.* A pair (unit, callee) is the fact the S1 data already hold (`raw/functions.jsonl` `calls`, the scopes), so which pairs need an answer is a computation and only the answer is judgment. Written as a field, check 5 counts what is left and the S5 call reads a join instead of reading the code of 57 units that rows of the first kind name while they also call code not ported (counted by the script under "Checked against"). A rule in the card alone would be read by the two matchers left and none of the eight chunks already matched; a rule that must bind workers is a check at the write (M46).
- *Why not per read.* The units' own reads are 589 distinct lines in 155 units (the same script). Giving each one a row field would cost several times the work for a fact the skeleton join already holds to behaviors. The asymmetry is the reason for point 3: a unit's own reads have behaviors, a callee in no scope has none.
- *Why runs after the matchers, not the matchers.* Four matchers are running with cards read at their start, and two are left. One kind of run for every chunk reads the rule once, groups the pairs by callee (`EditorView.win` and the `DOMObserver` members recur across chunks), and writes when no other run writes the contracts files.

**Alternatives.**
- *Leave the form and let S5 read each unit whole*: the status quo, which hides the `fixedRange` case, and puts a reading of 118 call sites, facts a producer should write, into the consultant's largest call.
- *Fold the dropped reaches into prose in the row's `question`*: a convention no check can count. It is the Q37 friction again.
- *Account for every read of the platform per line*: complete in form, several times the cost, for reads whose branches already have behaviors.
- *Exempt in the tool the callees disposed `DROP`*: the tool cannot tell an answer kept code reads from one it does not. `fixedRange` is `DROP`, and its answer is read.
- *Have the two remaining matchers do their parts' pairs*: about 12 pairs saved from the later runs, at the cost of a second kind of writer and a card change. The tool would still print what is left, so it was not needed.

**Confidence.** High on the form and the check: the check computes exactly the pairs Q37's rule 2 already counts as reaching the platform, and its trial below fails on both defects. Medium-high that the runs' cost, about 700,000 tokens, buys more than it costs. One gap was found in 11 tooltip pairs. The other 107 pairs are not read yet, and a D4 method missed is a re-iteration of a draft the maintainer confirms.

**Reopens.** The contracts via runs finding no row's `question` to extend outside `tooltip` (the gap was then rarer than one case suggests: E268). The S5 call for D4 finding a question asked through a unit's own read that no row holds (point 3 would then be wrong).

**Binding text.** `tools/chunk_checks.py` (check 5: `via_of`, `PRE_VIA`, the docstring's item 5) and its row in `tools/README.md`; `docs/workflow/specification.md` §4 (the contracts file) and §5 item 9; `docs/parity/ferrum-view/plan.md` (the rows "S4, contracts via" and "Join", "S4: what changes for this crate" on `PRE_VIA`, "Decisions this stage takes" D4); `raw/tooltip-questions.jsonl` (tooltip-q10 removed). The card section of the contracts via runs is the orchestrator's to write from the plan's row. Ledger: E268 (the yield of the runs; E246 still reads at S5 whether a question escaped every row).

**Checked against.** `tools/chunk_checks.py` `contracts_check` (the `reach` list and its `via`, read before the change), `check` (the `--files` filter on `units`). A script of mine over every chunk's scope (this call's scratch directory, `via.py`, computing the pairs in its own loop) gave 2, 6, 24, 1, 3, 2, 11, 1, 35 and 33 pairs for `decoration`, `heights`, `view`, `extension`, `motion`, `layer`, `tooltip`, `gutter`, `render` and `input`, 118 in all, with 57 units also named by a kept row; `python3 tools/chunk_checks.py ferrum-view <c> --no-text` after the change printed the same counts per chunk, every chunk passing (not enforced). Trial with rows injected in memory (`trial.py`): `via` `[fixedRange]` on the row naming `readMeasure` took `tooltip`'s count from 11 to 10; a `via` of `dom.ts:35 clientRectsFor`, which `readMeasure` does not call, failed "1 via entries that are no call …"; with `PRE_VIA` emptied, `tooltip` failed on its 11 pairs. `python3 tools/spec_check.py ferrum-view --chunk layer --no-run` passed. The units' own reads: 155 units, 858 reads, 589 distinct lines (`dom.py`). `mirrors/cm6/view/src/tooltip.ts:268-311` and `:313-370` read for the `fixedLeft` case. `python3 .claude/hooks/guard.py paths consultant` on the paths written and `paths spec-auditor` on three chunks' contracts files: 0 outside.

## 2026-12-25 · S4 item 3's findings on the consultant's fields: `BlockGapWidget.estimatedHeight`, seven reasons, Q29's reach; Q152

The consultant, kind `plan ferrum-view specification`, at the call the row "S4, items 3 and 4" of `docs/parity/ferrum-view/plan.md` asks for at the last drawn run's merge (35c21c5). This entry covers the findings that fall on fields only the consultant writes, the disposition and reason of a row or unit, and the question they raise. The rest of the call (the second sample, the class of uncrossed claims, item 4) is the next entry.

**Question.** Which dispositions S4 item 3 found resting on a false fact, and what is done with the low mismatches on reason texts, which item 4's fixers may not edit (`docs/workflow/specification.md` §8 item 1: the consultant's fields).

**Decision.**
1. *`BlockGapWidget.estimatedHeight`* (`mirrors/cm6/view/src/buildtile.ts:686`, `raw/units.jsonl`) goes from `CONTRACT` to `DROP`: nothing reads it. Its `CONTRACT` rested on `contracts:render:9`'s claim, repeated in `view.BlockGapWidget.render.B3`, that the height map reads it. The other units of the gap stay `CONTRACT` (its constructor and `eq` carry the gap's height into the render model). What this leaves to item 4's `render` run is in the next entry.
2. *Reasons rewritten* where the drawn runs found them untrue for a row that carries them:
   - `view.cm6.136`: the uses of `estimatedHeight` were incomplete; it now names the block leaf, the non-empty inline replaced range, the inline point widget from 5 up, and `heightRelevant`.
   - `view.cm6.191` to `.195`: the parenthesis on `Rect`'s unit now says that `EditorView.scrollMargins` holds distances from the scroller's sides, where the other rectangles are in client coordinates. The D4 call reads it as cm6's fact.
   - `view.cm6.307`, `.324`: the shared "carried, combined and compared" is untrue for the layer's and the gutter's class, which are only added to an element's class.
   - `view.cm6.207`: a `RectangleMarker` is cm6's own marker, drawn by a surface from its class and rectangle; the trait it implements is Q29's with `LayerMarker`'s.
   - `view.cm6.308`, `.311`, `.312`: the layer's container is an element the view builds and hands to client code, so it is Q63's ("new facts for Q29"), answered with Q29.
   - The units `EditorView.announce` (`editorview.ts:1230`), which carried the label of what an input does, now carry D8's accessibility reason; `SpecialCharWidget.ignoreEvent` and `TabWidget.ignoreEvent` (`special-chars.ts:168`, `:184`) said that one of them takes no events, while both return false and let events through to the editor.
3. *`view.cm6.235` (`TooltipView.resize`)* goes from `CONTRACT` to `CORE`, as its siblings `above`, `clip`, `strictSide` and `arrow` are: the item is a value the client sets; the limit it switches on is computed in the plugin's measure, whose units stay `CONTRACT`.
4. *Q29* names, in its **Found** and **Blocks**, the client-drawn content its reason sentence was already pointing at: `LayerMarker.draw` and `update`, `SpecialCharConfig.render` and the placeholder's content, and points the layer's container to Q63. The 25 rows' sentence "its Rust form is Q29 (S5)" is then true of each row that carries it.
5. *Q152* is raised for S5: what a view gives to calls made after `destroy`. Two of item 3's high mismatches (`view.EditorView.updateAttrs.B5`, `view.EditorView.plugin.B2`) are cases of a destroyed view that their rows' texts stated wrongly, and whether such calls exist in Ferrum is the Rust form of `destroy`.

**Why.**
- *Point 1.* The height map is built from `ViewState.stateDeco`, the static sets of the `decorations` and `outerDecorations` facets (`viewstate.ts:179-180`, `:224-232`, `staticDeco` at `:686-690`). Block gaps are made by `DocView.computeBlockGapDeco` (`docview.ts:481-499`) and exist only in `DocView.decorations` (`:516-521`). `PointDecoration.heightRelevant` returns at `this.block` before it reads the widget (`decoration.ts:342-343`), and a gap is a block. `Decoration.hasHeight` (`decoration.ts:277`) is the one other reader, and a grep of `hasHeight` over `mirrors/cm6/*/src` finds no caller. The verifier's read counter gave 0 reads over mount, two scrolls and an edit; the code path holds for any decoration set, since no facet holds a gap. A `DROP` loses nothing a caller observes: the gap's widget is reachable only through internals. The gap's height is observable, and stays, in the constructor and in the block a surface draws.
- *Points 2 and 3.* A reason is the line a reader of the disposition takes as cm6's fact (the D4 call reads the `Rect` parenthesis, the D8 design reads which widgets let events through). An untrue one is a false fact under a later decision, even where the disposition itself stands. A disposition changes only where its rule (`docs/decisions/ferrum-view.md` "S1 dispositions (3)", F1 point 1) gives siblings with the same dependence two classes. For `resize` it did.
- *Point 4.* The sentence's purpose is to send each row's Rust form to the one question S5 answers for drawn content. Extending the question to the rows that fit its title keeps that one place. Rewriting 25 reasons would scatter the same pointer. The layer's container does not fit the title, since cm6 builds it, and Q63 holds its facts already.

**Alternatives.**
- *Keep `BlockGapWidget.estimatedHeight` `CONTRACT` and correct only the row's text*: the disposition would still claim a contract no code exercises, and the implementation would build a getter whose value nothing reads.
- *Leave the low reason mismatches to the end-of-stage review*: they are read by S5's calls, which come first.
- *Make every config field of the tooltip `CONTRACT`*: it reverses the majority for a distinction the rule draws on what the item gives, a value carried.

**Confidence.** High on point 1, from the code read above and the verifier's run. High on the reasons, each read against the code its new text cites. Medium-high on `resize`'s class, whose only consequence is how its verdict is labelled.

**Reopens.** A public path that hands an application a block gap's widget. A fixture of item 4 or of the mutation step showing a read of `BlockGapWidget.estimatedHeight`.

**Binding text.** `docs/parity/ferrum-view/raw/units.jsonl` (`buildtile.ts:686`, `editorview.ts:1230`, `special-chars.ts:168`, `:184`); `docs/parity/ferrum-view/raw/inventory.jsonl` (`view.cm6.136`, `.191` to `.195`, `.207`, `.235`, `.307`, `.308`, `.311`, `.312`, `.324`); `docs/parity/ferrum-view/questions.md` (Q29, Q152).

**Checked against.** `raw/verify-contracts-render.jsonl` (`contracts:render:9`), `raw/verify-drawn-1.jsonl` (`view.cm6.132` reason), `raw/verify-drawn-2.jsonl` (`view.cm6.315`, `view.cm6.136`), `raw/verify-drawn-3.jsonl` (`view.cm6.138`, `view.cm6.199`), `raw/verify-drawn-4.jsonl` (`view.cm6.147`), `raw/verify-drawn-5.jsonl` (`view.cm6.195`, `view.cm6.235`), read whole. `mirrors/cm6/view/src/viewstate.ts:176-182`, `:222-234`, `:686-692`, `docview.ts:478-522`, `decoration.ts:135`, `:277`, `:342-343`, `buildtile.ts:686`, `special-chars.ts:160-186`, `editorview.ts:1218-1232`, and `grep -rn "hasHeight\|heightRelevant" mirrors/cm6/*/src`. F0042 and F0043 of `fixtures/view.jsonl`, their behaviors and inputs, for Q152.

## 2026-12-25 · S4 items 3 and 4: the second sample, the uncrossed claims, item 4

The consultant, kind `plan ferrum-view specification`, at the call the row "S4, items 3 and 4" of `docs/parity/ferrum-view/plan.md` asked for at the last drawn run's merge (35c21c5). The fields only the consultant writes are the previous entry.

**Question.** S4 item 3 found 13 high mismatches and 98 low ones in 648 subjects (`python3 tools/spec_verify.py ferrum-view check`). The row asked for four things: which of the highs item 2 should have caught (a second sample, `docs/workflow/specification.md` §8 item 5); what is done with the claims a behavior's text states for a case no fixture or probe crosses, which E270 bounded at 2 high and the sample found at 6 high and 24 low in 203 behaviors; each disposition left resting on a false fact; and item 4's section, with its write paths and figures.

**Decision.**
1. *A second sample: yes.* Item 2 should have caught `view.WidgetType.estimatedHeight.B1`. The matcher of `heights` settled the dimension that turns at `heightmap.ts:644`-`:651` as "Already stated", but the fixtures it cited cross no non-empty inline replaced range (`raw/heights-blind.jsonl`, the verifier's run in `raw/verify-drawn-2.jsonl`). The sample is drawn after the gap is closed (point 2): drawn kind only, a new seed, from items the first sample did not draw. Contract rows, `DROP` rows and coverage sites were a census in item 3 and are not drawn again. Its mismatches are fixed as item 4's before S5's approval. The tool change it needs is T8a (ii).
2. *The uncrossed claims are taken at their cause, by a tool.* The risk for parity is not the wording. It is a result of cm6 that no fixture pins: a text that states it wrongly misleads the implementer, a port that differs from it passes every gate, and nobody sees either. T8 is a mutation tool over cm6. It changes the outcome of each branch entry of every unit in scope, runs the fixtures that reach that line, and lists the mutants no fixture kills. Each survivor is then either equivalent, with its reason, or a case that gets a fixture, with its behavior stated from it. It is tried first on item 3's six high cases (E280). A review call after the trial sets the survivor runs and their figures. If the trial fails, the same call prices the fallback, an agent reading of every behavior's stated cases.
3. *Dispositions on a false fact.* Two mismatches touch a disposition:
   - `contracts:render:9` made `BlockGapWidget.estimatedHeight` `DROP` (previous entry). Item 4's `render` run removes the behavior and the `units` entry that rested on it.
   - `contracts:input:38`: the `DROP` of `handlers.beforeinput` stands, because its reason does not rest on the handler returning false. The row and the unit's `logic` are corrected. The one thing the handler does that the core must still give, a replacement applied with no selection for a spelling correction in EditContext mode (`input.ts:965-975`), goes into D8's text-input protocol (plan.md "Decisions this stage takes").
   - No other high leaves a disposition on a false fact: the other contract highs correct a `question`, `logic` or `fake` whose units keep their class.
4. *Item 4* runs one `spec-auditor` at a time, because every chunk shares the joined files. There are 11 runs, by chunk, `input` and `render` in two parts each. Each fixes every mismatch of its chunks, gives a fixture to each uncrossed case, and does the chunk's share of what this call and the previous entry settled. Its figure is 100,000 a run plus 10,000 a mismatch, times 1.3 for `render` and `input`: 2,380,000 at 2026-12-25. That is above 1,000,000, and this call approves it (E279). Before the first run, T8a (i) fixes the reference checker's miss of `lsp-client/src/hover.ts:43`, so that item 4 reads its consumer values whole.
5. *S5.* Its calls may start at item 4's last merge, since the decisions S5 takes read contract rows and dispositions that item 4 leaves final. Its approval waits for the survivors and the second sample, and re-reads each decision whose behaviors their fixes corrected. Q152 is answered there. D8's protocol carries the replacement of point 3.

**Why.**
- *Point 2, against fixing only the rows sampled.* Six high uncrossed claims in 203 behaviors is about 3%. Across 1,692 behaviors that projects to about 50, and each is an error no gate shows (`docs/workflow/README.md` §1: a case of cm6 nobody ran). Fixing the six sampled rows leaves the rest.
- *Point 2, against an agent sweep of every behavior.* Which result no fixture pins follows from data: cm6's code, the branch skeleton (`raw/functions.jsonl` `branches`: 3,827 entries over the package, 893 of them in units disposed `DROP` in `raw/units.jsonl`, counted in this call; the rest are in a chunk's scope or out of it by the scope rule of `tools/chunk_checks.py`) and the fixtures. That makes it a tool's job (`docs/foundation/maintainer-intent.md` "How it is reached"). An agent keeps only what needs judgment: whether a survivor is equivalent, and what the case's behavior is.
- *Point 2, against a filter on the texts.* A filter on quantifier words would have picked 43% of the behaviors and caught 5 of the 6 highs (counted in this call over the 203 sampled). That costs as much as a sweep and still misses cases.
- *Point 2, what the tool reaches.* Mutation finds a missing fixture whatever the text says. A wrong text on a case a fixture does pin already fails at implementation. Paired with the Ferrum-side mutation of conformance (`tools/conf_check.py mutants`), the case is covered from both sides.
- *Point 1.* §8 item 5 asks for the second sample once the gap is closed. T8 is what closes the gap, so the sample measures whether it worked (E281). Drawing from items not already drawn keeps item 4's fixes from flattering the rate.
- *Point 4, its figure.* The term per mismatch is `docs/workflow/README.md` §5's per-row term (E276): each mismatch is a row read and a fix written, and most of them a fixture generated. 10,000 sits at the drawn verifier runs' measured cost per item (E273, 1.00 over five runs). The base is a matcher's. The ×1.3 for the browser chunks is E239's.
- *Point 4, `extension`.* It has one mismatch, so it goes with `view` in one run instead of paying a run's base for a single fix.
- *Consumer values, not swept.* The verifier found three items whose behaviors list no consumer value while a mirrored package passes one (`view.cm6.212`, `.222`, `.287`), all low. 34 consumer values cite no `file:line`, and most are summaries of key names or statements that no package passes the item. A tool cannot tell an item whose consumers pass values from one whose consumers only read it: of the 167 items in scope with a reference outside `view`, 68 list no value, and most of those are reads (`EditorView.state`, `BlockInfo.from`). Values that change a branch are found by T8. The class is fixed where the sample found it, and reopens if the second sample finds a high one.

**Alternatives.**
- *No second sample, T8 alone*: §8 item 5 asks for one, and only a sample shows whether the gap closed.
- *The second sample before T8*: it would measure a gap still open.
- *Item 4 runs side by side*: two runs writing the same joined file lose rows.
- *Fixing the citation form of the consumer values as a class*: about 180,000 tokens of rewording, with no fixture added.

**Confidence.** High on points 1, 3 and 4. Medium-high on point 2: the tool's premise (that each run of a mutant gives the per-line coverage and compares outputs as `spec_check` does) is reasoned from `tools/oracle_patch.py` and `tools/spec_check.py`, which already patch a copy of the harness and run c8 coverage, not tried. E280 measures it before anything relies on it.

**Reopens.** E280 refuted (the tool misses most of the cases it is tried on). E281 refuted (the second sample still finds uncrossed highs). A high consumer-value mismatch in the second sample. An item 4 run whose mismatches show a disposition this entry kept resting on a false fact.

**Binding text.** `docs/parity/ferrum-view/plan.md`: the rows "S4, item 3", "T8a", "S4, item 4", "T8", "T8 review", "S4, survivors", "S4, second sample" and "S5"; "Decisions this stage takes" (D8's protocol, Q152); "Expectations settled in this stage". Ledger: E279, E280, E281, and E276's partial result.

**Checked against.** `tools/spec_verify.py` read whole: `draw` overwrites `raw/verify-sample.json` and draws every contract, `DROP` and coverage subject; `check` reads every `raw/verify-*.jsonl` under `raw/`. That is why T8a (ii) adds `--drawn-only` and `--exclude` and moves the first sample's files. `tools/spec_check.py` around `:424`: after the join, `--chunk` reads a chunk's rows from the joined files by their `chunk` field, so item 4's runs pass `spec_check --chunk`. `python3 .claude/hooks/guard.py paths spec-auditor` on item 4's write paths and `raw/render-mutants.jsonl`, and `paths verifier` on `raw/verify-drawn-6.jsonl`: 0 outside. The mismatches per chunk (decoration 7, extension 1, gutter 16, heights 8, input 21, layer 6, motion 6, render 19, tooltip 11, view 9; 104 without `reason`) come from a script over `raw/verify-*.jsonl`, each subject's chunk taken from `raw/behaviors.jsonl`, the contract key or `raw/verify-sample.json`. Its totals per check equal `check`'s. The branch entries and consumer-value counts come from scripts over `raw/functions.jsonl`, `raw/units.jsonl`, `raw/used_by.jsonl` and `raw/behaviors.jsonl` in this call. The row of `view.BlockGapWidget.render.B3` was read with its fixtures (F0372, F0373, F0860 to F0862). Code read: `mirrors/cm6/view/src/heightmap.ts:643-659`, `input.ts:955-980` and `mirrors/cm6/lsp-client/src/hover.ts:30-45`. The six highs' notes in `raw/verify-drawn-*.jsonl` were read whole.

## 2026-12-25 · Q154: the text classes of a behavior whose every position is 0
**Question.** `tools/chunk_checks.py` asks every behavior with a positional fixture for a fixture with an astral input. `view.Placeholder.ignoreEvent.B1` has only one position, the selection at 0 of an empty document; the placeholder is drawn only while the document is empty (`mirrors/cm6/view/src/placeholder.ts:50`). S4 item 4's `input` part 2 run then wrote F1067, with U+1D400 in the placeholder's text, so that the check would pass. It raised `input-q30` to say so, as `.claude/agents/spec-auditor.md` asks of a row shaped to pass a check.

**Decision.** A behavior whose every position is one that no position unit or text model moves gets no fixture shaped to carry an astral character. Each such position is 0, as in an empty document. The behavior gets an `astral_note` on its row instead, saying why. The check accepts the note only where every number the behavior's positional fixtures return is 0. Otherwise it fails and names the numbers returned. It prints each accepted note. The specification's approval (S6) reads each one, since the tool sees only the returned positions and not the input ones. F1067 stays. Its output is cm6's for a real input, a press on astral glyphs of widget text, and the generator's header says its positions do not move. `view.Placeholder.ignoreEvent.B1` keeps it and needs no note.

**Why.** The rule's reason (`docs/workflow/specification.md` §5 item 3) is that an astral character before or inside a position is where another unit gives another answer. Nothing comes before 0, and nothing is inside a range that runs from 0 to 0. So for these behaviors the class has nothing to test, and a fixture written to satisfy it is shaped output. The tool can verify half of the condition, the returned positions, so it does. The other half, the input positions, needs a reader, so the note carries the reason to one. This is the precedent of the fourth interval review of S2: a judgment the check cannot make becomes a field that the writing run fills and that the check counts apart, with a later reader named.

**Alternatives.**
- *Drop 0 from what makes a fixture positional, with no note.* This was tried over all ten chunks with the committed fixtures, and about thirty behaviors would have left the check. Among them were `render`'s `TileBuilder.addBreak.render.B1`, `ensureMarks.render.B1` and `getBlockPos.render.B1`, whose texts turn on line breaks. They pass now because they carry astral and CRLF fixtures, but a later crate's behavior like them would leave the check unseen. That is the silent direction.
- *Detect an empty document from the fixtures' inputs.* The interpreters name a document in several ways (`doc` on `view.create`, `text.of` lines, references), so a predicate over them would be a dialect list that goes stale.
- *Remove F1067.* It costs an edit of the generator, the fixture file and the row, for no gain: the fixture is cm6's true output.

**Confidence.** High. The rule is narrow, and both of its sides were tried.

**Reopens.** A note accepted at S6 whose behavior's input positions do move with the unit. A behavior returning only 0 whose text turns on text classes and that carries a note instead of fixtures.

**Binding text.** `tools/chunk_checks.py` `text_classes` and `check`, with its docstring; `docs/workflow/specification.md` §4 (`raw/behaviors.jsonl`) and §5 item 3; the row of `tools/chunk_checks.py` in `tools/README.md`. The spec-auditor card's fixtures section gets the field when the orchestrator next writes it.

**Checked against.** `tools/chunk_checks.py` `text_classes`, `numbers`, `classes` and `check`, read before the change. The zero rule was run through `text_classes`' own data on every chunk (`.scratch/consultant/` trial, `returned` once per chunk): the behaviors leaving it were `heights` 3, `input` 7, `view` 8, `render` more than 10, `tooltip` and the others 0, each listed with its astral fixtures. The note rule was run on `input` with `check(got=…, data=…)` on edited copies of the rows: as committed it passes with 0 without an astral input; with F1067 dropped it fails on `view.Placeholder.ignoreEvent.B1`; with F1067 dropped and a note it passes and prints the note; and a note on `view.InputState.B1`, with its astral fixtures dropped, fails and names the returned positions -1, 30 and 60. F1067's row in `docs/parity/ferrum-view/fixtures/input.jsonl` line 1067 was read.

## 2026-12-26 · The T8 review: the survivors, not the fallback

The consultant, kind `plan ferrum-view specification`, at the row "T8 review" of `docs/parity/ferrum-view/plan.md`, after T8's trial and its run on every chunk (93d891f).

**Question.** T8's trial (2) failed: of item 3's six high claims on an uncrossed case, one had a mutant that survived 35c21c5's fixtures and was killed by item 4's (E280 refuted, `.scratch/t8/trial2-reading.md`). The row asked for two things. If the trial held, the survivor runs, with their write paths and figures. If it failed, the price of the fallback, an agent reading of the cases every behavior states against its fixtures and probes. The run on every chunk left 767 survivors at 576 entries, 246 timeouts and four kills at entries noted unreachable (`.scratch/t8/production-summary.md`). In `input` and `tooltip`, one mutant run alone gave different outcomes on different runs.

**Decision.**
1. *The survivors are settled, and the fallback is not run.* Each surviving entry gets one of three answers. It becomes a case, with a fixture the tool shows kills the mutant. Or it is equivalent, with the reason in its row. Or it is unrecorded, with a `golden_note` that names the site. This happens in `spec-auditor` runs, one at a time, priced at 100,000 a run plus 4,000 a surviving entry plus 1,500 a noted one: about 3,700,000 in about 16 runs at T8's counts. The first run is a pilot, and a `verifier` reads its equivalences before the next run. A kill it shows stops the step.
2. *T8b first.* The tool gets a cut factor, a write mode for given ids and a check that every survivor is settled. Every timeout runs again at 30 times its plain time and at least a minute. A mutant still cut off there is a hang. A mutant that survived in any run alone is a survivor. `spec_verify` gets a draw of the equivalences.
3. *The second sample also reads equivalences.* It draws ⌈10%⌉ of each chunk's `equivalent` rows, and a wrong one is high when the verifier shows a program that kills the mutant. Its uncrossed `claims` mismatches say which fixture of the chunk pins the case, or that none does. E281 is read through that.
4. *The skeleton notes a fixture contradicts* (`docview.ts:384` by F0680, `buildtile.ts:363` by F0864) are corrected by `render`'s survivor parts. The other two kills at noted entries (`buildtile.ts:407` behind the constant `LOG_builder`, `tooltip.ts:52` behind a filter) force a side that no input reaches, which is what their notes say. They need nothing.

**Why.**
- *What failed.* E280 tested whether T8 rediscovers item 3's class. Trial (2), read case by case, shows that class splits four ways:
  - *A branch outcome no fixture of the chunk pins:* `view.EditorView.plugin.B2`. T8 finds it.
  - *A case some fixture already pins, with the row's text wrong:* `updateAttrs.B5` (F0042 of another row), `estimatedHeight.B1` (its own F0031, F0035, F0041) and, deduced from names only, `WidgetType.B2`.
  - *A decision in `@codemirror/state`, outside the crate's code:* `Decoration^replace.B3`, at `mirrors/cm6/state/src/rangeset.ts:314-328`.
  - *A value that no outcome operator changes:* `createTooltip.B2`'s selector at `tooltip.ts:242`.
  
  The refutation is of the claim that the tool replaces the reading for that class. It does not say what a survivor is.
- *What each class costs if missed.* The question that matters is which error passes every gate unseen.
  - A wrong text on a case a fixture pins shows at implementation. The replayer runs every fixture, so a port that follows the text fails one.
  - A decision in `@codemirror/state` runs in `ferrum-state`, conformant with its own fixtures and mutation. `ferrum-view` passes it values and does not reimplement it.
  - An unpinned outcome is the hidden case. A port that gets it wrong passes, and a port that leaves out one side of the branch passes too. Ferrum's mutation at conformance (`cargo-mutants`, `docs/workflow/conformance.md`) sees a branch Ferrum has whose outcome no test pins. It cannot see a branch Ferrum never wrote. Only mutation on cm6's side sees that, and the 576 surviving entries are its list, for every decision in scope, whether or not a text states the case.
  - A value no outcome operator changes stays partly open. Ferrum's operator mutation reaches it where the port computes it, and the second sample measures whether such a case is still unpinned (point 3).
- *The fallback, priced.* Item 3's drawn rule (70,000 a run, 8,000 a chunk, 10,000 an item, 2,000 a behavior, ×1.3 for `render` and `input`) over the 318 items and 1,691 behaviors in scope gives 7,900,000 of reading terms. Runs within 250,000 add about 1,700,000 of bases. Item 3's rate (30 uncrossed claims in 203 behaviors) gives about 250 mismatches to fix at item 4's refit, about 1,000,000 more plus bases. That is about 7 to 11 million, the lower end if the reading checks claims alone. It would add the texts of pinned cases, which show anyway, and it reads only what a text states. An unpinned outcome no text mentions, the class T8 lists, would stay hidden. The survivors cost about a third as much and cover the hidden class completely for decisions. Evidence is not thinned: the classes the survivors leave are either seen later by a check that runs or measured by the second sample.
- *The figures.* Item 4's eleven runs refit to about 98,000 a run plus 4,000 a row fixed, with no browser factor on the `input` and `render` runs (E279). A surviving entry is the same work: read the decision, judge it, and usually run a program. A noted entry's judgment is already written, and the run confirms that the note covers the forced side. The 250,000 limit keeps every run uncompacted, as item 4's were (M109). The 90 noted and 486 other entries give about 2,080,000 of entries. T8b's rerun adds the timeouts that turn out to survive, priced by the same rule.
- *The timeouts.* The cut at ten times a fixture's plain time was reached under load (trial (2), mutant 149). In `input` and `tooltip` it was also reached alone: 25 mutants survived in some run alone and timed out in another. A cut of 30 times and at least a minute is conformance's practice for its own mutants (`docs/workflow/conformance.md`, M26). Seconds of jitter do not reach it, so one run decides, and a second run on `input`'s and `tooltip`'s shows whether that holds (E286). Taking any mutant that survived in some run alone as a survivor keeps the error on the visible side.
- *The pilot verifier and the equivalent draw.* A wrong `equivalent` leaves an unpinned case behind a written reason, the same silent error as a wrong `DROP`. The pilot check costs about 150,000 against a 3,700,000 step, and it measures the judgment before fifteen more runs repeat it. The second sample measures it across all chunks (E285).

**Alternatives.**
- *The fallback, as the row's letter says.* About 7 to 11 million, and blind to the unpinned outcomes no text states.
- *Both the survivors and the fallback.* About 11 to 15 million, to correct texts whose errors already show at implementation.
- *Neither, leaving it to Ferrum's mutation at conformance.* That cannot see a branch the port left out, which is the missing-behavior class (6 high escapes in `ferrum-state`).
- *Settling the noted survivors by their notes, with no reading.* Two notes are untrue on T8's evidence (point 4), so a note is not proof. Confirming one costs 1,500.
- *Value operators in T8 now* (relational bounds, arithmetic ±1). They would add survivors, and so agent work, for a class whose size is not measured. They are the reopening path if the second sample finds an unpinned high of that class.
- *Survivor runs side by side.* Two runs writing one joined file lose rows, as item 4 found.

**Confidence.** High that the survivors are the right instrument for the hidden class, and that the fallback buys less per token. Medium on the figures: the per-entry term is item 4's, and survivors that turn out equivalent may cost less. The pilot refits it. Medium on the equivalence judgments until the pilot verifier reads them.

**Reopens.** The pilot verifier or the second sample shows a wrong `equivalent` (E285). The second sample finds a high on an uncrossed case that no fixture of its chunk pins (E281). Value operators come next if that case is a value, and an agent reading of that class if not. The survivor runs total above 1.25 times their refit figure (E284).

**Binding text.** `docs/parity/ferrum-view/plan.md`: the rows "T8" (done), "T8 review" (done), "T8b", "S4, survivors", "S4, second sample", and "Expectations settled in this stage". Ledger: E284, E285, E286. The cards of T8b's tool work and of the survivor runs are the orchestrator's to write from those rows.

**Checked against.** `tools/spec_mutants.py` read whole (its `report`; the cut at ten times, at least 1000 ms, in its docstring; the `UNREACHED` pattern that flags the four kills). `tools/spec_verify.py` `CHECKS`, `want_all`, `check` and `mismatches`: no kind for a mutant exists, and an unknown check fails a row, which is why T8b (iii) adds one. `tools/spec_check.py:329-330` (`` `<file>:<line>` `` in a `golden_note`), which `--check` reads in the same form. The counts come from a script over `raw/<chunk>-mutants.jsonl` and `raw/<chunk>-skeleton.jsonl` in this call: survivors 22, 28, 33, 208, 147, 29, 63, 134, 34 and 69, at 20, 19, 33, 150, 101, 23, 54, 101, 25 and 50 entries, for `decoration`, `extension`, `gutter`, `heights`, `input`, `layer`, `motion`, `render`, `tooltip` and `view`, of which 1, 8, 0, 2, 29, 0, 1, 31, 4 and 14 are noted. Timeouts per chunk are in `production-summary.md` and `timeouts-summary.txt`. The fallback's items and behaviors per chunk come from `raw/inventory.jsonl` (not `DROP`, 318) and `raw/behaviors.jsonl` (1,691). The step rows of item 4 come from the ledger (`render` parts 131,534 and 154,773; E279's partial result). `mirrors/cm6/view/src/decoration.ts:250-257` was read for a survivor's shape (`spec.widget || null`). `python3 .claude/hooks/guard.py paths spec-auditor` on the survivor runs' paths (`raw/<chunk>-mutants.jsonl`, `-skeleton.jsonl`, the joined files, `oracle/cm6/<chunk>/`, `fixtures/<chunk>.jsonl`, `.scratch/patches/…`, `.scratch/mutants/…`) and `paths verifier` on `raw/verify-drawn-6.jsonl`: 0 outside.

## 2026-12-26 · Q157: the survivors' pilot is two runs, and its verifier reads both

The consultant, kind `question ferrum-view`, on Q157, raised by the orchestrator before the pilot verifier's card.

**Question.** The row "S4, survivors" named the pilot as one run, `decoration` with `extension`, and set a limit of 250,000 a run. At T8b's counts the pair comes to 296,500 (at T8's, which the row itself cites, 269,500). `decoration` alone, 185,500, is running now. What was open: does the pilot `verifier` read `decoration`'s `equivalent` rows after its merge, or wait for an `extension` run?

**Decision.** The pilot is the first two runs, `decoration` and then `extension`, each alone. The pilot verifier runs after `extension`'s merge, before the third run. It reads every `equivalent` row of both chunks. The refit of the term per entry compares the two runs' tokens, summed, with their figures, summed (396,500). "Two chunks share a run" now applies only where the pair's figure is within the limit.

**Why.**
- *The limit stands.* It exists so that no run compacts (M109): rows written after a compaction may carry more errors, and that question stays open until the end of S4. A run figured at 296,500 would be expected to pass 250,000, where the hook allows a compaction at a safe point (M113). The pilot is the run whose judgment the verifier measures for the fourteen or so runs after it. A compacted pilot would mix that measure with the compaction's effect. So the pair is not one run.
- *What the pilot is for.* The T8 review gave it two jobs: measure the equivalence judgment, and the figures, before the other runs repeat them. A wrong `equivalent` is a silent error, like a wrong `DROP`. One judgment carries its own risk: an `equivalent` written by citing a skeleton note, which the row allows "when the note's reason covers the forced side". Two notes were already found untrue at T8. `decoration` has 1 noted entry out of 21. `extension` has 10 out of 24. Across the step, 108 of 685 entries are noted (T8b's step row). With `decoration` alone, this judgment would be measured on one entry before every other run, and the 1,500 noted term could not be refit at all. With both chunks it is measured on 11.
- *What waiting costs.* Only in the case the verifier finds a systematic error: `extension`'s run (211,000) would then have repeated it, and part of that run is redone. Nothing stays hidden, because the verifier reads `extension`'s rows too. A verifier after each chunk would see `decoration`'s errors one run sooner. It costs a second base of 70,000 against at most part of one 211,000 run, so it pays only if a systematic error is likely, and nothing measured says it is.
- *The verifier fits.* The two chunks have 50 surviving rows (22 and 28). At 70,000 plus 3,000 a row, a verifier reading all of them as `equivalent` is 220,000, within the limit.

**Alternatives.**
- *The verifier after `decoration` alone, with `extension` an ordinary run.* This gives the earliest signal. It measures the noted-entry judgment on one entry and leaves it unmeasured until the second sample, which comes after every run. Lost: it saves at most part of one run, in a case nothing shows to be likely, and gives up the pilot's measure of a judgment that 16% of entries rest on.
- *One verifier after each pilot run.* This gives a sooner signal on `decoration` for a second base of 70,000. Lost, by the cost weighed above.
- *The pair as one run, past the limit, compacting at a safe point.* This breaks the limit on the very run that measures the rest, while M109 is open.
- *Another chunk with `decoration`.* Moot, because `decoration` is already running alone.

**Confidence.** High. The counts were run in this call, and the costs on each side are small and one-sided. It would reopen if the verifier's run on both chunks goes past 250,000 (it cannot at its figure), or if `decoration`'s run shows a systematic fault so plain that the orchestrator would stop before `extension` anyway. That is a stop-loss already in its hands.

**The escape.** The T8 review priced each chunk and never added up the pair it named. Its own counts gave 269,500. Ledger: an escape of class `plan`, low, fixed at its cause (the row rewritten).

**Binding text.** `docs/parity/ferrum-view/plan.md`, the row "S4, survivors": its pilot, its verifier and its refit, the rule for sharing a run, and the verifier's ceiling.

**Checked against.** A script over `raw/decoration-mutants.jsonl` and `raw/extension-mutants.jsonl` at HEAD (909465c), with entries counted by `entry` and noted ones by `raw/<chunk>-skeleton.jsonl` (same file, line and kind, as `tools/spec_mutants.py` `report` counts them). It gave 22 rows at 21 entries (1 noted) for `decoration`, and 28 at 24 (10) for `extension`. That makes 185,500, 211,000 and 296,500 together by the row's rule, matching T8b's step row. The verifier's trial runs through `tools/spec_mutants.py <crate> <chunk> --ids … --fixtures <file>`, one chunk per call (its docstring, lines 4-18), so reading two chunks needs no tool change. No write path changes.

## 2026-12-26 · Q158: a `MatchDecorator` `maxLength` below 0 is outside Ferrum's domain, and the `equivalent` of mutants 131 and 136 holds

The consultant, kind `question ferrum-view`, on Q158, raised by the orchestrator from the S4 survivors run of `decoration` (its question `decoration-q10`), before the pilot verifier's card.

**Question.** `MatchDecorator`'s option `maxLength` is typed `number` in cm6 (`mirrors/cm6/view/src/matchdecorator.ts:69`), defaults to 1000 (`:71`), and is checked for nothing. `matchRanges` returns the visible ranges unchanged when the one visible range is the viewport (`:16-17`). Otherwise it widens each range by `maxLength` within its line (`:20-21`), so a negative value narrows it. The probes showed this: with no fold, -3 decorates every digit; with a fold, it decorates fewer than 0 does (`docs/parity/ferrum-view/oracle/cm6/decoration/probe-mut-maxlength.ts`). T8's mutants 131 (`:16 if F`) and 136 (`:17 return S`) survive every committed fixture, and the trial on -3 kills both (`probe-mut-maxlength-trial.ts`). Their rows in `raw/decoration-mutants.jsonl` are written `equivalent` "for every maxLength >= 0". What was open: can this option hold a value below 0, and does that `equivalent` hold?

**Decision.**
1. `maxLength` takes D12's domain: a non-negative integer, with cm6's default of 1000 (D14). A negative, fractional, `NaN` or infinite value has no Ferrum form, and neither has `null`. The Rust form is S5's.
2. The `equivalent` of rows 131 and 136 holds as written: on every value of that domain, both sides give one result. The pilot verifier reads them as the row "S4, survivors" asks for every `equivalent`, under D12's domain. A program that kills them with a value outside that domain is not a kill.
3. Four fixtures pass `maxLength: null`: F0163, F0164, F0323 and F0324 (`docs/parity/ferrum-view/oracle/cm6/decoration/gen.ts:375`, `:683`, `splitMaxLengthNull` and its astral variant). They have no Ferrum counterpart. The replayer leaves them out with the reason `type`. Their behaviors keep other fixtures. Nothing changes at S4.
4. Whether `maxLength` counts bytes or something else is a separate question, which nobody had asked. I raised it as Q159, at S5, together with the 20 of `computeVisibleRanges`.

**Why.**
- *D12 reaches it by its predicate and by its reason.* D12 excludes "a position, length, count or index that is negative, fractional, NaN or infinite". `maxLength` is a length: an amount of text added to or subtracted from positions (`:20-21`), described by the doc comment as "how much additional invisible content" to include (`:62-67`). By the precedent that a rule reaches as far as its reason, the reason must hold too. It does. cm6 guards the value only through TypeScript's `number`. No mirrored caller passes the option at all: `highlight-space.ts:20`, `:34` and `special-chars.ts:106` take the default. What a negative value does is not a capability anyone could rely on. It narrows the matched ranges only when a fold of 20 or more units splits the visible ranges, and it is ignored when nothing is folded, so the same configuration decorates differently depending on folding. The need recorded in the `CHANGELOG.md` (`mirrors/cm6/view/CHANGELOG.md:1950`, "control how far it scans into hidden parts of viewport lines") is an amount of 0 or more.
- *`null` is excluded too.* The destructuring default applies to `undefined` only (`:71`). `null` stays `null` and enters arithmetic at `:20-21`, where it acts as 0, not as the absent value 1000 (`view.MatchDecorator.constructor.B6`). D12 excludes "a value of the wrong type (… a string for a number)" unless cm6 treats it exactly as the absent value, reads it only for truthiness, or reads it only through conversion to a string. Arithmetic is none of those.
- *The `equivalent` holds on that domain.* I read the code the rows cite and checked the one premise they rest on: every viewport's edges are document line edges.
  - Every viewport is built from `HeightMap.lineAt(...).from` and `.to` (`viewstate.ts:402-403`, `:416-417`, `mapViewport` `:425-426`). Line 250 keeps an earlier viewport, which was built the same way.
  - `HeightMapGap.lineAt` gives a document line (`heightmap.ts:384-390`, `:397`).
  - `HeightMapBranch.lineAt` joins the nodes on either side of a boundary that holds no line break (`heightmap.ts:505-515`).
  - The case that could break the premise is a block decoration that starts or ends inside a line. `NodeBuilder` puts such a block next to the line's text with no break between them: `enterLine` pushes the text before it, `addBlock` the block, and `point` moves `lineEnd` to the line the block ends in (`heightmap.ts:643-659`, `:661-673`, `:690-697`). So the joined block runs from the first line's start to the last line's end.
  - With `from` a line start, `max(lineAt(from).from, from - maxLength)` is `from` for every `maxLength >= 0`, and likewise `to`. The loop then gives the one range `{from: viewport.from, to: viewport.to}`.
  - `createDeco`, the function's only caller, reads only `from` and `to` (`matchdecorator.ts:95-96`). Returning `visibleRanges` itself instead of a new array differs only in object identity, which is D11 (b).
  - This qualifies as the row's reason (b), "both sides give one result", with the lines where they meet named.
- *The verifier still reads them.* My reading is of code, not a run. The premise reaches the height map, where a wrong claim hides, and checking it independently is what the plan's verifier step is for. It costs about 6,000 tokens of the verifier's figure. If the verifier finds a viewport edge that is not a line edge and a domain value that kills the mutant, the row's stop-loss applies: a consultant call.

**Alternatives.**
- *A signed `max_length`, reproducing the narrowing.* This would widen the API to take input whose only use is an inconsistency between folded and unfolded views, which D12 rules out ("No API is widened to accept such input"). It would also make mutants 131 and 136 real cases for a behavior that no caller wants.
- *Clamp a negative value to 0, as an improvement row.* There is nothing to improve for a caller: a Rust caller cannot write a negative `usize`. The row would describe an input that does not exist.
- *Leave the rows open until S5 writes the Rust form.* The domain follows from D12 now, and S5's form cannot widen it. Waiting would only stop the pilot verifier.

**Confidence.** High on points 1 and 3, which apply D12's text, with its reason checked against the code and the consumers. Medium-high on point 2. It is a reading of the height map that covers the block decoration inside a line, but no run shows it. **Reopens** if a run shows a viewport edge that is not a document line edge: a block decoration whose height-map node sits between breaks with an edge inside a line, or a viewport built elsewhere than the four places read here.

**Binding text.** D12 (`.claude/rules/decisions.md`) binds the signature. `docs/parity/ferrum-view/plan.md`, "Decisions this stage takes, and when", the bullet on `MatchDecorator`'s `maxLength`, carries the domain and the four fixtures to S5's design and to the replayer. Q159 is in `docs/parity/ferrum-view/questions.md`.

**Checked against.** Rows 131 and 136 of `raw/decoration-mutants.jsonl` at HEAD (09af2dd), read whole. The four fixtures with `"maxLength":null` were found by a grep of `fixtures/decoration.jsonl` (lines 163, 164, 323, 324), and traced to `gen.ts:375` and `:683-686`, whose `mdSetup` passes the value when it is not `undefined` (`gen.ts:319`), and to `interp.ts:410`, which sets `conf.maxLength` whenever the key is present. The leaving-out by type is the replayer's reason `type`, which `tools/impl_check.py` reads at `handoff` from `fixtures/no-counterpart.jsonl` (`tools/README.md`, its row). No plan step's output or gate changes.

## 2026-12-26 · Q161: `Decoration`'s kinds are closed in Ferrum, and the pilot verifier's two lows do not reopen the step

The consultant, kind `question ferrum-view`, on Q161, raised by the orchestrator from the pilot verifier's report (`raw/verify-mutants-pilot.jsonl`, `mutant:decoration:57` and `:83`), in the same call as the method review the ledger had made due.

**Question.** The pilot verifier read the 34 `equivalent` rows of the survivors' pilot. It judged 32 `ok` and two low mismatches, and showed no kill. Rows 57 (`MarkDecoration.eq`, `decoration.ts:295`, op R) and 83 (`PointDecoration.eq`, `:347`, op R) are equivalent only if an `other` that is not of the tested class is one of the other two classes `decoration.ts` declares. Row 57 grounded this on D15. cm6 does not close the set: `Decoration` has a `protected` constructor (`mirrors/cm6/view/src/decoration.ts:204`), and the verifier's probe built a subclass under which mutant 57 gives true where cm6 gives false. What was open: whether a client subclass of `Decoration` is an input Ferrum reproduces, whether the lows reopen the step (E285), what rows 57 and 83 then say, and what a survivor run may count as equivalent from now on.

**Decision.**
1. *`Decoration`'s kinds are closed in Ferrum.* They are mark, line, and point (`widget`, `replace`), the three classes of `decoration.ts`. A client subclass of `Decoration` has no Ferrum form. This is a design decision of the crate. It does not come from D12 or D15. The Rust form is S5's, and it keeps open what cm6 documents for clients: `spec`'s metadata and `WidgetType`.
2. *The pilot's outcome does not reopen the step.* The stop condition is a kill shown, and none was. The only program that tells the sides apart uses an input Ferrum does not express. The two lows were wrong grounds under right conclusions. The next survivor run (`gutter`) starts after this commit.
3. *Rows 57 and 83 now rest on point 1.* I rewrote one clause of each `equivalent` and kept every fact the run wrote. Row 57's D15 ground became Q161's closure. Row 83 names the closure, and its line for `LineDecoration`'s null widget is now `:308`, which the verifier had read; it had cited `:310`. `spec_mutants --check decoration` passes.
4. *A survivor run gets a fifth qualifying reason, closed to argument.* The difference needs a client subclass of a class whose kinds are closed in Ferrum. That is `Decoration`, a class its package's `src/index.ts` does not export, or a class whose constructor is `private`. A class set closed on any other ground is no reason. A class cm6 exports for clients to extend, such as `WidgetType` or `GutterMarker`, is open. A run that would lean on a closed set of any other class raises a question.
5. *The second sample's verifier reads the same reasons.* A kill counts as high only when the program's inputs are ones Ferrum's types express: D12's domain (Q158) and the classes this decision closes.

**Why.**
- *Who a subclass serves.* The person editing never meets one. The question is whether an application loses a capability, and the evidence says it does not.
  - cm6 presents `Decoration` as a class built through its static constructors. The doc tag `@nonabstract` (`decoration.ts:202`) appears in cm6 only here and on `Text` (`mirrors/cm6/state/src/text.ts:30`). `Text` is the same pattern: an abstract base whose subclasses are made only by cm6. `ferrum-state` ported it closed, and no consumer missed it.
  - The parameters that make a kind (`startSide`, `endSide`, `widget`) are `@internal` in the published declarations of 6.44.3 (`dist/index.d.ts`, packed from npm in this call). `point`, which the range set and the drawing read, is missing from those declarations entirely.
  - cm6's own code reads every decoration as one of the three kinds by shape. In `ContentBuilder.emit`, a point that is not a `PointDecoration` goes to `addLineDeco`, typed `LineDecoration`, which reads `spec.class` and `spec.attributes` (`mirrors/cm6/view/src/buildtile.ts:526-551`, `:627-633`). A non-point is one of the `active` marks, typed `MarkDecoration[]` (`:526`). So a client subclass is drawn as a mark or a line decoration. The only thing it can add is its own `eq`, which decides only whether a range is redrawn.
  - Two routes stay open: what cm6 documents for a client's data on a decoration ("additional properties … to store metadata", `decoration.ts:211-213`), and its extension point for drawn content (`WidgetType`).
  - No mirrored package subclasses `Decoration`: grep `extends Decoration` over `mirrors/` finds only `decoration.ts:280`, `:306`, `:326`. Nothing in `mirrors/cm6/view/CHANGELOG.md` mentions subclassing it.
- *Why not D12 or D15.* TypeScript does let a subclass call a `protected` constructor, and the published declarations show its parameters, so the subclass is not "input that exists only because JavaScript is untyped". D15 says what Ferrum exposes of an `@internal` member, not who may extend a class. Row 57's ground was wrong, and the verifier was right to say so. The closure is a choice about Ferrum's public types, made from cm6's contract and its code, and it belongs with the crate's design.
- *Why the other closed classes are listed, and every other class is not.* `private` constructors (`ViewUpdate`, `ViewPlugin`, `BlockWrapper`) and classes not exported from the package's index are closed by cm6's typed contract itself: a subclass of them exists only through reflection or untyped code, which is D12's reason. Every other class needs a decision like this one, because some exported classes are made to be extended. `GutterMarker`'s doc comment says "Your own custom markers have to extend this class" (`mirrors/cm6/view/src/gutter.ts:8-10`), and `WidgetType` is cm6's widget extension point. An equivalence that assumed a closed set there would hide a case a client's marker or widget reaches. That is the silent error the pilot verifier exists to catch. So the list is closed, and anything outside it goes to a question, not to the run's judgment.
- *Why the step goes on.* A wrong `equivalent` matters because it leaves a case Ferrum reproduces unpinned. Here the conclusion holds for every input Ferrum's types express, and the verifier confirmed the facts the rows give for the three classes. What was wrong is the cause, and it is fixed at its source: the qualifying list had no reason for a closed class set, so the run stretched D15 to supply one (point 4). The escape row the orchestrator wrote (class `row`, low, cause "no qualifying reason covers a closed class set") records exactly that.
- *Why I rewrote the clauses myself.* The text replaced is the ground of the equivalence, and that ground is now this decision. Every fact the run stated stays as written. A `spec-auditor` run for two clauses would cost a base of about 100,000 to copy a sentence. The verifier's facts, and `spec_mutants --check`, stand behind the rows as they now read.

**Alternatives.**
- *Open `Decoration` to client implementations (a trait object).* This would carry cm6's accidental openness into a public type. It would give clients a custom `eq` that only changes redraws, and it would make every equality and drawing path handle kinds the engine cannot draw except as a mark or a line. No consumer asks for it. Lost: nothing a caller uses, against a wider API and mutants 57 and 83 turned into cases of a behavior nobody relies on.
- *Leave rows 57 and 83 open until S5 writes `design.md`.* The closure does not depend on the Rust form: an enum and a struct with a kind field are both closed. Waiting would stop the `gutter` run for nothing.
- *Let each run judge whether a class is closed.* That judgment is what went wrong here, and for `GutterMarker` and `WidgetType` the opposite answer is the right one. A closed list costs nothing, and a question per new class costs a call only when one comes up.
- *Treat the lows as a reopening under E285.* E285's measure is a program that kills the mutant. None exists in Ferrum's domain, so reopening would redo correct work.

**Confidence.** High on points 1 to 3. The evidence is cm6's contract (tags, published declarations), its code (drawing by shape), and the mirrored consumers, all read in this call. I did not search the wider ecosystem (npm packages outside `mirrors/`, cm6's issues and forum) for a subclass. High on points 4 and 5.

**Reopens.** A published cm6 extension that subclasses `Decoration` for a capability the three kinds cannot give, found at S5 or later. A survivor run's question on another class.

**Binding text.** `docs/parity/ferrum-view/plan.md`: the row "S4, survivors" (b), the row "S4, second sample" (the reasons and the domain of a kill), and "Decisions this stage takes, and when" (the bullet on `Decoration`'s kinds, for S5). `docs/parity/ferrum-view/cards/spec-auditor.md` "Survivors: every run" (b). `docs/parity/ferrum-view/raw/decoration-mutants.jsonl` rows 57 and 83 (`equivalent`). Ledger: E285's partial result.

**Checked against.** `tools/spec_mutants.py ferrum-view decoration --check` after the rewrite: "survived 13: equivalent 13, golden_note 0, not settled 0". `--check` reads only whether `equivalent` or `golden_note` is set (its docstring), so the new reason changes no gate. `tools/spec_verify.py ferrum-view check` exit 0, and the pilot's rows stay as the verifier wrote them. `tools/check_refs.py`: 0 findings. `python3 .claude/hooks/guard.py paths consultant` on the plan, the card and `raw/decoration-mutants.jsonl`: 0 outside. The published declaration of `Decoration` comes from `npm pack @codemirror/view@6.44.3` (`dist/index.d.ts:295-321`). Mirror pin `refs/tags/6.44.3`.

## 2026-12-26 · Q166, for the survivor runs: a difference only the browser's error report shows is a case

The consultant, at the interval review after `view` part 3 (`docs/decisions/method.md` "2026-12-26 · The interval review after `view` part 3; M124"). The orchestrator asked only whether Q166 bears on how the coming survivor runs settle such a difference. It does: `input` holds most of the view's event handlers, and any of its mutants may differ only by an exception that escapes a listener. The rest of Q166, what Ferrum's replayer compares for the op, stays open for S5.

**The question.** Row 324 of `raw/tooltip-mutants.jsonl` differs from cm6 only by a `TypeError` thrown inside `HoverPlugin`'s `mousemove` listener after its effects. No cm6 caller receives it; only the browser's report of uncaught errors sees it. The run killed the row with a fixture (F0463) that reads that report through a new harness op, `page.errors`. The card listed no form for such a difference.

**The decision.** For the survivor runs, such a difference is a case (a). It is recorded through an op of the chunk's interpreter that reads the page's uncaught errors as `page.errors` does in `oracle/cm6/tooltip/interp.ts`, kind `harness`. The behavior that names the entry states what escapes, or that nothing does. Row 324's settlement by F0463 stands.

**Why.**
- D13 makes this observable. It says that a panic escaping an entry point through which a surface hands the engine an event does not end the application, and that the engine goes on "as cm6 goes on after an uncaught exception in an event handler". Whether a failure escapes the handler, and what the state is after it, is therefore cm6's behavior at an entry point Ferrum will have (D8). An `equivalent` says no input gives a result Ferrum reproduces, and D13 says Ferrum reproduces this one.
- The runner records it, so it is not a `golden_note`. `spec_check --chunk tooltip` regenerated F0463 identically at the merge of part 3.
- What the fixture pins on cm6's side does not depend on S5's answer. It pins that the handler does nothing, and that nothing escapes. The forced side's `TypeError` is only how the mutant shows. How the replayer maps the error's JavaScript class, which D13 does not port, is the open part of Q166. A record made now serves any of its answers.

**Alternatives that lost.**
- *`equivalent`, the throw being cm6's engine at work.* D11 (c) covers results that come from reading past an end or from computing with `undefined`. Here the original side gives no error and the forced side does, so the difference is whether a failure escapes at all. D13 keeps that.
- *Wait for S5's replay design before the `input` runs.* The cases cost the same either way, and leaving the form unsaid would let each run choose, as M124 showed for `DROP` code.
- *A shared op in `tools/cm6/page.ts`.* Each chunk's interpreter holds its own page ops (`page.scroll` differs between `tooltip` and `input`). One more copy of a five-line op costs less than a change to the shared runner in mid-step.

**Confidence.** High. It follows D13's text and changes only the form of a record the runner already makes.

**Reopens.** S5 finding that Ferrum's entry points cannot tell whether a failure escaped. The fixtures would then be left out of the replay with that reason, and nothing else changes.

**Binding text.** `docs/parity/ferrum-view/plan.md`, the row "S4, survivors" (a). `docs/parity/ferrum-view/cards/spec-auditor.md` "Survivors: every run" (a). `docs/parity/ferrum-view/questions.md` Q166 "Blocks", which keeps the replay row open.

**Checked against.** Q166 as raised, and the op's header and code at `docs/parity/ferrum-view/oracle/cm6/tooltip/interp.ts:208-212` and `:244-248`. D13 in `.claude/rules/decisions.md`. The ledger's step row of `tooltip` part 3 (row 324 killed by F0463, and `spec_check --chunk tooltip` passing on 492 fixtures). `grep` of `page.scroll` across the chunks' interpreters (`tooltip` and `input` define different ops under that name).

## 2026-12-27 · Q173, Q175, Q176 and Q180: which inputs a survivor's case may use

The consultant, kind `question ferrum-view`, on four questions raised by the S4 survivor runs of `heights` (parts 1, 2, 6 and 8, the chunk's questions `heights-q11`, `-q12`, `-q13`, `-q17`). Each asks the domain of an input on which an `equivalent` rests. They are decided first, since the other questions of this call and the second sample's reading of `equivalent` rows read them.

**Question.** Four rows of `raw/heights-mutants.jsonl` are `equivalent` only on a domain nothing states: row 49 and row 53 (`mirrors/cm6/view/src/heightmap.ts:198`, `:204`, `HeightMap.applyChanges`) only for lists of changed ranges in order and disjoint; row 323 (`heightmap.ts:651`, `NodeBuilder.point`) only for a widget whose `estimatedHeight` and `lineBreaks` give the same answer at their two reads; row 571 (`mirrors/cm6/view/src/viewstate.ts:365`) only if no measured height moves by 1e-3 or less, the height map's `Epsilon` (`heightmap.ts:153`); row 742 (`viewstate.ts:595`, `lineBlockAtHeight`) only if a line's top always equals the previous line's bottom, which holds where heights add without rounding.

**Decision.**
1. *An internal's domain is what cm6's own code gives it* (Q173). `HeightMap` and `ChangedRange` are `@internal`, reached outside the package only through `__test` (`mirrors/cm6/view/src/index.ts:30`). Their inputs are those of cm6's callers: `viewstate.ts:180`, `:232`, `:354` and `mirrors/cm6/view/test/test-heightmap.ts` pass one range or the ranges `ChangedRange.extendWithRanges` builds in order and merged (`mirrors/cm6/view/src/extension.ts:412-440`). Rows 49 and 53 hold as written. The rule reaches every internal of every crate, so it is a clause of D15: a fixture passing an internal a value cm6's code never gives it is listed and not replayed, a difference only there is no case, and the Rust form may assume the domain.
2. *A client's widget may answer differently at each read* (Q175). `WidgetType` is open to clients (Q161), and its getters are code they write. A widget that reports its last drawn height (an image of the first consumer's live preview, whose height is known once loaded) is natural, and in Rust it reads a field behind interior mutability, which D6 allows in a `Send + Sync` value. Ferrum calls `estimated_height` and `line_breaks` at cm6's read sites, as often as cm6 reads them, as D14 says of a callback; F0501 and F0502 already pin that count. So two reads that disagree are input Ferrum's types express. Row 323 takes a case: a widget whose two reads disagree, through the generator's counted widget.
3. *A surface's numbers have no granularity* (Q176, Q180). The card already says that what the runner's Chromium measures is no reason; its 1/64 px layout unit is one engine's. A native text system gives any finite number (a fractional display scale, a shaper's advances), so a height can move by less than `Epsilon` and line heights can sum with rounding. Rows 571 and 742 take a case or, where the page cannot produce the numbers, are written as unrecorded (the row "S4, survivors" (c)), with the run that tried. Sums that round can come from numbers a client gives rather than ones Chromium measures (a block widget's `estimatedHeight` before the first measure); that is my deduction, and the producer chooses the input. Negative, NaN and infinite numbers stay Q171's, at D4.
4. The card's list of reasons and the row "S4, second sample" now say these three things, so that the fix runs and the second sample's verifiers read the same domain.

**Why.**
- *Point 1.* D12's reason is that a Rust signature cannot express what JavaScript's types let through. An internal's reason is another: no application can call it, and `__test` exists only so that the same tests as cm6's run outside the crate (D15). A list no caller builds is a state no caller meets. My precedent on forged `__test` seams says the same thing for guards: a test of a state no caller builds tests nothing a user sees. Writing it into D15 keeps the next crate from asking it again.
- *Point 2.* Reading the getter once and caching it would change what a client observes (the read count of F0501 and F0502) and would break a widget whose estimate improves after it is drawn. That is a feature the first consumer wants, so the getter stays a method. Since Ferrum reads where cm6 reads, it reproduces cm6 for every sequence of answers, and the case is the only evidence that the second read decides.
- *Point 3.* A wrong `equivalent` here is the hidden kind of error: a viewport chosen one line off at a boundary, or `lineBlockAtHeight` returning a block that does not hold the height asked for, would pass every fixture. Under D4 a surface's heights reach exactly this code, and GPUI or `cosmic-text` will not give powers of two. The cost is a case per row, or a recorded reason why the page cannot make one.
- *No improvement row for the staleness itself* (Q176). After a measure that moves every height by at most 1e-3, `lineBlockAt` and `viewportLineBlocks` disagree with `contentHeight` by at most that much until the next flag (F0626, F0627). No person can see a thousandth of a pixel, and an application comparing positions as floats needs a tolerance in any case. There is nothing Ferrum could do better for anyone, so there is no opportunity to record.

**Alternatives.**
- *For Q173, a domain stated for `applyChanges` alone in its specification row.* That would leave the other internals to the same question, crate by crate.
- *For Q173, accepting any list and specifying cm6's result on it.* That would replay states that only a forged call builds, and it would require a Ferrum implementation to match cm6 outside cm6's own invariants.
- *For Q175, making `estimated_height` a value fixed when the widget is built.* That would make the rows equivalent by construction. It would also take from clients the estimate that improves after drawing, and change the read count cm6's fixtures record.
- *For Q176 and Q180, leaving the precision to D4.* D4 defines the contract's types. No form of it would promise a granularity a native shaper does not have, and if D4 quantized heights, a case recorded now would still be a valid cm6 behavior. Deciding now loses nothing whichever way D4 goes, while waiting would leave the second sample reading two rows on an unsettled premise.

**Confidence.** High on points 1 and 2: point 1 applies D15's reason, and point 2 rests on Q161's open `WidgetType` and on D14. High on point 3 as a domain. Whether the page can make the cases for rows 571 and 742 is unknown: the producer tries, and an unrecorded row says why.

**Reopens.** A mirrored package that calls an internal with values its own package never gives it (that caller's values join the domain). A D4 design that fixes a granularity for every surface, which would make rows 571 and 742's cases moot but not wrong.

**Binding text.** `.claude/rules/decisions.md` D15 (the domain clause), with its entry in `docs/decisions/foundation.md`. `docs/parity/ferrum-view/cards/spec-auditor.md`, the reasons for an `equivalent` (the clauses on a client's method, an internal's values and a number's precision). `docs/parity/ferrum-view/plan.md`, the row "S4, second sample" (the fix runs' work and the domain the verifiers read). Q173, Q175, Q176 and Q180 removed from `docs/parity/ferrum-view/questions.md`.

**Checked against.** Rows 49, 53, 323, 571 and 742 of `raw/heights-mutants.jsonl` at 8151bdf5. `heightmap.ts:153`, `:192-213`, `:644-651`. The callers of `applyChanges` by grep over `mirrors/cm6/*/src` and `mirrors/cm6/*/test`: `viewstate.ts:180`, `:232`, `:354`, and `test-heightmap.ts:21`, `:63`, `:70`, `:110`, `:118`, `:130`, `:146`, `:174`, `:179`, `:190`, each one range. The card's paragraph on measured values (`cards/spec-auditor.md`), read before the edit. `python3 .claude/hooks/guard.py paths consultant` on each path written.

**Corrected 2026-12-30.** Row 571's difference is not confined to heights that move by `Epsilon` or less: F0709 kills it with a measure that moves heights without moving the viewport, which keeps a stale `BigScaler`. A D4 granularity therefore leaves row 571's case in force; only row 742's could become moot. See "2026-12-30 · Equivalents resting on a step not run".

## 2026-12-27 · Q172, Q174, Q177, Q178 and Q179: three cases owed, four improvements recorded

The consultant, kind `question ferrum-view`, on five questions raised by the S4 survivor runs (`input` part 6 through the orchestrator; `heights` part 1 through the orchestrator; `heights` parts 6 and 7, the chunk's questions `heights-q14` to `-q16`). Each shows cm6 doing something no row pins, or doing something worse than it could.

**Question.**
- Q172: render row 364 (`mirrors/cm6/view/src/docview.ts:79`, `T`) is `equivalent` on the ground that its forced side differs only in DROP code. The forced side calls `findCompositionNode`, which writes `DocView.lastCompositionAfterCursor` (`docview.ts:611`). `input` part 6 showed, with F1164, that a later composition at several cursors reads that field through the CORE `applyDefaultInsert` (`mirrors/cm6/view/src/domchange.ts:244`). Q109 and Q121 still hold that DROP open.
- Q174: a one-line height map built from the empty map, whose short line holds an inline replace, keeps height 0. The view's constructor builds its map this way (`mirrors/cm6/view/src/viewstate.ts:180`). No row states it, and no fixture holds it.
- Q177: in print mode, with a top padding above half the content's height, a scroll target leaves a viewport whose `from` lies past its `to`, and the frame that runs the measure throws (F0638, F0639).
- Q178 and Q179: in lines too long for the 2e6 px cap on a drawn gap, `ensureLineGaps` reads the gap's place from its document position rather than from its line's start (F0663, F0664, F0666). Scrolled past the cap, the leading gap grows at every measure pass until the loop's limit (F0665).

**Decision.**
1. *Q172: row 364 takes a case.* The review after `render` part 4 judged the row correct under M124. That reading held for the code as written, where `docview.ts:73` reads a composition only without an EditContext. It did not follow the forced side into `findCompositionNode`'s write. A case exists, of the kind F1164 shows. M124's rule applies: a DROP an open question holds open is no reason. `render`'s fix run after the second sample writes a fixture of it, from F1164's program: an update that runs the forced read with the observer's focus in a text node, then a composition at several cursors. It shows the kill with `spec_mutants --ids 364 --write`. Rows 386, 403 and 404 stand: each rests on both sides giving one result, which their texts show line by line, and not on that field. Whether Ferrum replays F1164 and the new fixture is Q109's and Q121's, at S5. An escape is recorded against my review (class `decision`, low).
2. *Q174: the case is owed, and it is a candidate improvement.* My probe confirms the height and corrects the cause the question gave (program `probe-q174.ts`, run under `tsx` in the harness of `@codemirror/view`). It builds `HeightMap.empty().applyChanges(…)` over one line with `Decoration.replace({}).range(1, 3)`, and over the same line without it:

   ```
   6 replace: line(6-2) 0 | plain: line(6) 14 | lineHeight 14
   9 replace: line(9-2) 0 | plain: line(9) 14 | lineHeight 14
   10 replace: line(10-2) 14 | plain: gap(10) 14 | lineHeight 14
   12 replace: line(12-2) 14 | plain: gap(12) 14 | lineHeight 14
   ```

   The cause the question named does not hold as written. `HeightMap.empty()` is outdated by the constructor's default flag (`mirrors/cm6/view/src/heightmap.ts:158`), so `:329` clears nothing. Since the plain line is estimated and the replaced one is not, the node `NodeBuilder` makes for the replaced line is the one not outdated; that is my deduction, not traced. `heights`' fix run records the case as fixtures, in a bare map and in a view before its first measure. It traces the cause in the code, and states it in `view.HeightMapText.replace.B1` and `view.ViewState.constructor.B1`, whose text says every line of a new view is estimated, each with its `corrected` field. Ferrum reproduces the 0 as the floor. `view.imp.021`, a candidate at the improvement delta, records estimating such a line as any other.
3. *Q177: the floor is reproduced, and the improvement recorded.* Ferrum gives the inverted viewport cm6 gives. Where cm6's frame fails with an engine `TypeError`, Ferrum panics at the same condition with a message of its own, caught where D13's design for this crate (S5) says a measure's failure is caught. That needs the throwing site, which nobody has located. `heights`' fix run finds it from the page's stack for F0638 and states it in `view.ViewState.measure.B15`. Printing a note with a large top padding should not invert anything: `view.imp.022`, a candidate at the improvement delta.
4. *Q178 and Q179: the floor is reproduced, two candidates recorded.* F0663 to F0666 record cm6's passes, and Ferrum gives them. `view.imp.023` (a gap's place read from its line's start) and `view.imp.024` (a capped gap that settles) are candidates at the improvement delta, to be evaluated together, since one function holds both. Q179's further claim, that the drawn text moves by 4250 positions a pass, is a deduction. The reference patch's run reads it, and Q178's unverified case of a later line with the same.

**Why.**
- *The floor first* (D11, D16). Each of Q174, Q177, Q178 and Q179 is cm6 doing something worse than it could. The floor is what cm6 does, and the fixtures record it. An improvement that replaces a behavior is made as a delta on code shown equal to cm6, so that the delta's run shows it changed what its row says and nothing else. None of these needs the public API changed to be made later.
- *Why candidates, not scheduled.* Each fix is local, but none is designed. Each reference is a patch the delta writes and runs against the chunk's fixtures. Q178's and Q179's fixes share a function and may interact. Q174's waits on its cause being traced. A candidate keeps each visible with its point of evaluation, and its row says what the person editing would gain.
- *Q172 by a case, not by deciding Q109 and Q121 now.* Those two ask which range Ferrum uses for a composition copied to other cursors when no DOM node exists, a design question of D8's text-input protocol, which is S5's. A case costs one fixture and is valid whatever S5 decides.
- *Q174's case is owed even though its effect is short-lived.* Without a fixture, a Ferrum that estimates such a line would differ from cm6 with nothing showing it, which is exactly the silent difference the floor forbids, here in the direction of an improvement nobody recorded. The text of `view.ViewState.constructor.B1` is wrong for this case, so the fix run's correction also makes an escape row (class `row`) at its merge.

**Alternatives.**
- *Q172: write the row as unrecorded, or leave it equivalent until S5.* The page records the case (F1164 did), so (c) does not apply. Leaving it would rest a row on a premise known to fail.
- *Q177: decline reproducing the throw, as D11 (c), reading past an array's end.* The site is not located, so the class cannot be read from it. D13 already says what Ferrum does with an engine `TypeError` on input its types express. If the site shows a read past an array's end that cm6 turns into a value rather than a throw, D11 (c) applies at the row, at S5.
- *Q178 and Q179: one improvement row.* Two defects, and either can be fixed without the other. Two rows evaluated together keep each one's evidence apart.
- *Q174: no improvement row, the 0 lasting only until the first measure.* An application that sizes an editor to its content reads it before that measure, and the first consumer has one-line fields. Not recording it would be the silent omission the maintainer's intent rules out.

**Confidence.** High on points 1 and 4. High on point 2's facts, which are a run's output; its cause is to be traced. Medium-high on point 3, until the site is located.

**Reopens.** Point 1: S5's answer to Q109 and Q121 (if the DROP becomes final, row 364's case stays valid and its replay follows that answer). Point 3: a throwing site that is a read past an array's end with a value cm6 uses.

**Binding text.** `docs/parity/ferrum-view/raw/improvements.jsonl` (`view.imp.021` to `.024`). `docs/parity/ferrum-view/plan.md`, the row "S4, second sample" (the fix runs' items). Q172, Q174, Q177, Q178 and Q179 removed from `docs/parity/ferrum-view/questions.md`. Ledger: the escape of class `decision`.

**Checked against.** Rows 364, 386, 403 and 404 of `raw/render-mutants.jsonl` at 8151bdf5, read whole. `docview.ts:60-95`, `:590-620`. `heightmap.ts:140-213`, `:266-362`. The behaviors `view.HeightMapText.replace.B1`, `.B2`, `view.ViewState.constructor.B1` and their fixtures' ids. F0638's output in `fixtures/heights.jsonl`: the frame's `TypeError` is caught by the op, so no row of `raw/throws.jsonl` lists it. The units of `printing` and `fullPixelRange` in `raw/units.jsonl`: `CONTRACT`; `DOMObserver.onPrint`: `DROP`. The rows of `raw/improvements.jsonl` for their fields. `python3 .claude/hooks/guard.py paths consultant` on each path written.

## 2026-12-27 · Q181 and Q182: a text on a branch no input reaches; the missed-compositionend work-around stays not ported
Decided by the consultant, at the S4 boundary after the survivors and the coverage runs (call `question ferrum-view`).

**Question.** Q181: `view.TileUpdate.preserve.render.B11` says "Leaving a line drops all active marks and the open count", while `mirrors/cm6/view/src/buildtile.ts:507` resets both only when active marks remain, and its `golden_note` says no run reaches that true side. The card's form for correcting a text asks for the fixtures that show it wrong, and none can. Q182: the work-around's character test at `domobserver.ts:625` is a literal without the `u` flag, so it matches eighteen ASCII characters and no Unicode property. Q26 decided not to port the work-around without this fact. Does Q26 stand, and what does Ferrum's proof do with the fixtures F1191 to F1218?

**Decision.**
1. *Q181.* A text that states, as if it happened, the effect of a branch its `golden_note` says no input reaches is corrected to the code's condition, with a `corrected` entry whose `fixtures` is empty and whose `why` names the note's site. B11 is corrected this way by `render`'s fix run of the second sample. No separate sweep: the fix runs of `render`, `heights` and `input` read their chunks' 21 behaviors whose `golden_note` names a site in backticks, and I read the other 13 at S5's approval.
2. *Q182.* Q26 stands: the work-around (`domobserver.ts:623-627`) is not ported. `view.EditContextManager.constructor.B13` keeps cm6's result, and its text is marked not ported, as the unit's reason already says, by `input`'s fix run. At S5, `design.md`'s list of what has no counterpart takes the `input` fixtures the work-around changes. That list comes from a replay of `input` on the harness copy of cm6 with lines 623-627 removed, and that run is those fixtures' reference. They are never listed by reading.

**Why.**
- *Q181, what the text is for.* A test-writer and an implementer port from the text. An unconditional reset gives the same output as cm6 only if the note's reading is right, and the reading is a deduction. A text that keeps cm6's condition is right either way. The card's form asked for fixtures because a correction must show its evidence. Here the evidence is the note's site, which `tools/spec_check.py` `golden_stale` already checks: GOLDEN_STALE fails the run as soon as any fixture reaches a site the note names in backticks. So an empty `fixtures` list does not leave the correction unchecked.
- *Q181, why no sweep of its own.* A text of this kind costs nothing while the note holds, and a note that stops holding fails `golden_stale`. The 34 behaviors with such a note are counted by a run over `raw/behaviors.jsonl` (render 7, heights 6, input 8, decoration 3, tooltip 3, motion 3, gutter 2, layer 1, extension 1). The three chunks whose producers run anyway in the second sample read their own. A run per chunk for the other 13 would cost about 100,000 each, while reading them at S5's approval costs a few thousand.
- *Q182, does Q26's reason still hold?* The work-around exists because a browser's EditContext can fail to fire `compositionend` (the comment at `domobserver.ts:623`, CHANGELOG.md 6.44.0). That is a limit of the browser owning input. Under D8, Ferrum's composition ends when the surface's input method says so, through the protocol. The new fact is what the literal test matches, run in node over every UTF-16 unit: 18 characters, `AN\_abcehilmprtu{}`. It changes how often the work-around fires, not why it exists. In cm6, on the only page that has an EditContextManager (Android with `window.EditContext`, `domobserver.ts:87-90`), a deletion during a composition ends that composition next to most letters, every digit and every non-ASCII character, while the input method is still composing. The next update then reads as `input.type`, not `input.type.compose` (F1191 against F1193). Ferrum follows the input method's own end. For the person editing, that is the state the input method actually holds. D11 does not apply: D11 governs ported behavior, and this branch's disposition is Q26's, under the rule for browser work-arounds in "S1 dispositions (5)".
- *Q182, the fixtures.* They record cm6 as it runs, and they stay as cm6's record. The precedent of `ferrum-state` ("S5, second part") applies: the fixtures a deviation leaves out are found by writing it into the harness copy and replaying. There, reading found 1 fixture where the replay found 170.

**Alternatives.**
- *Q181: leave B11's text as it is.* It gives the same output under the note's reading, but it states an effect cm6's code does not have. A port written from it rests on a deduction nobody checks.
- *Q181: a sweep of all 34 rows by one run now.* It would cost about 100,000 for rows whose error cannot pass silently.
- *Q182: port the work-around with the literal class (D11's floor).* That would end compositions that the input method is still running, for a browser defect a native surface does not have. It would also make a cm6 defect inside a browser work-around Ferrum's behavior.
- *Q182: port the work-around with the class cm6's pattern names (`\p{Alphabetic}`, `\p{Number}`, `_`, the `u` flag as at `mirrors/cm6/state/src/charcategory.ts:16`).* A native surface has no missed `compositionend` to work around.

**Confidence.** High on both.

**Reopens.**
- Q181: a fixture that reaches a site a `golden_note` names, which GOLDEN_STALE shows.
- Q182: a surface whose platform drops the end of a composition. A web surface on Android's EditContext would meet cm6's browser defect, and under D8 the work-around would then be that surface's, with the class its pattern names. Not for the maintainer to decide, only to know: the literal class looks like a defect of cm6 that could be reported upstream. Whether to report it is theirs.

**Binding text.** `docs/parity/ferrum-view/cards/spec-auditor.md` (the `corrected` form, Q181). `docs/parity/ferrum-view/plan.md`: the row "S4, second sample" (the items of the fix runs of `render` and `input`, and the `golden_note` reading of the three runs) and the row S5 (the other 13 rows, and the replay for the list of what has no counterpart). Q181 and Q182 removed from `docs/parity/ferrum-view/questions.md`.

**Checked against.**
- `tools/spec_check.py` `golden_stale` and GOLDEN_STALE, read whole: a backticked `mirrors/...:<line>` that the run reaches fails the run.
- No tool reads `corrected` fields' `fixtures` (`grep` over `tools/`: only `spec_synth.py` prints the field). So the empty list is a card rule, and S5's re-reading of corrected rows is what reads it.
- `buildtile.ts:505-511` read.
- The count of 34 is from a run over `raw/behaviors.jsonl` at 2a77b9ea.
- The 18 characters are from `node` over 0..0xFFFF on the literal at `domobserver.ts:625`, read at :623-627.
- The record "S1 dispositions (5)", item 7, and the reason of `EditContextManager.constructor` in `raw/units.jsonl`.
- `python3 .claude/hooks/guard.py paths consultant` on each path written: none outside.

## 2026-12-30 · The second sample's three `reason` mismatches
Decided by the consultant, at the second sample's last merge (call `question ferrum-view`, with M131 and M132).

**Question.** Three verifiers of the second sample found a reason of mine untrue for one row, each low: `view.cm6.140`'s shared sentence "its Rust form is Q29 (S5)" is wrong for `view.cm6.311` and `.312`, whose container Q29 hands to Q63 (`raw/verify-drawn-3.jsonl` line 23); "Carried, combined and compared as cm6 does" is wrong in "compared" for `view.cm6.264`, `GutterMarker.elementClass` (line 36); `view.cm6.115`'s "moved other than by mapping, as view.cm6.114" leaves out the visible ranges, which move the flag with the viewport unchanged (`raw/verify-drawn-4.jsonl` line 80).

**Decision.** Each note holds (read at `mirrors/cm6/view/src/viewstate.ts:570-581`, `gutter.ts:395-412`, `docs/parity/ferrum-view/questions.md` Q63). Fixed as a class, by the condition "each clause of a shared reason is what cm6 does with that row's field": every row carrying either sentence was read against it, which found two more under the second, the tag names `view.cm6.284` and `.297` (compared by `MarkDecoration.eq` and `BlockWrapper.eq`, `decoration.ts:295`, `:415`, never combined), and one near it, `view.cm6.319` (`DialogConfig.class`, joined with `cm-dialog`, found by `getDialog`, never compared for a change). Seven reasons rewritten: 115, 264, 284, 297, 311, 312 (now as `view.cm6.308`'s: Q63's, answered with Q29), 319. The other 23 rows of the two sentences hold as the verifiers read them. No disposition changes: none rested on the false word. `view.cm6.115`'s `does`, an S1 fact with the same gap, is the producer's: the fix run of `view` and `extension` corrects it, from a line added to its card section.

**Confidence.** High: each clause read at its line.

**Reopens.** A reason a later reader finds untrue for a row its shared sentence covers.

**Binding text.** `docs/parity/ferrum-view/raw/inventory.jsonl` (the seven `reason` fields); `docs/parity/ferrum-view/cards/spec-auditor.md`, section "view and extension, second sample".

**Checked against.** The three outcome rows whole; every inventory row whose `reason` holds "Q29", "compared as cm6" or "as view.cm6.114", listed by a run over `raw/inventory.jsonl`; `decoration.ts:283-296`, `:415`, `buildtile.ts:626-632`, `tile.ts:270`, `dialog.ts:23-24`, `:66-72`, `:131-132` read; the card's rule for `reason` mismatches ("a mismatch on a `disposition` or a `reason`: the consultant's (the list leaves them out)"), which is why the `does` needed a line of its own. `python3 .claude/hooks/guard.py paths consultant` on each path written: none outside.

## 2026-12-30 · The second sample's `DROP` equivalents

The consultant, kind `question ferrum-view`, at the second sample's last merge.

**Question.** Three high mismatches of the second sample are `equivalent` rows that rest on "the difference is only in code disposed `DROP`": `mutant:view:24` and `:28` (`raw/verify-drawn-5.jsonl` lines 76 and 77) and `mutant:tooltip:116` (`raw/verify-drawn-6.jsonl` line 26). Each verifier killed its mutant with a program of its own through `spec_mutants --fixtures`. The fix runs of `view` and `tooltip` have them in their lists. What remains open is how many other rows rest on the same ground.

**Facts.** The `view` rows (`dom.ts:153`, `:154`, in container finding) were written at 5db82a27 and the `tooltip` row (`tooltip.ts:278`) at de03f49e. Both commits came before M124 (eb571a30, `docs/decisions/method.md` "2026-12-26 · The interval review after `view` part 3; M124"). That review swept the merged `DROP` equivalents and judged rows 7, 10, 20, 24 and 28 to qualify, because container finding's `DROP` is in force. It also judged `tooltip`'s rows to lie in the CSS position modes, with their `DROP` in force. Both judgments were wrong:
- In `view`, the forced side changes which containers the walk visits. What the walk computes between containers (`dom.ts:221-232`) is what D4 holds open, so the difference reaches it. The mutated line was judged, not the place its difference is read.
- In `tooltip`, lines 272 to 289 are Q76's Safari test. The sweep searched the `## Q` headings for a `DROP` in question, and Q76's heading names no `DROP`.

A script over every `raw/*-mutants.jsonl` row whose `equivalent` cites `DROP` lists the rows at a line that an open question's Found cites, a range included:
- `input`: 19 rows (Q103, Q128, Q170).
- `render`: 6 rows (Q143, Q144, Q150, Q168).
- `tooltip`: 7 rows (Q29, Q76).
- `view`: 2 rows (Q85, Q152).

It also lists the eight `view` rows in `scrollRectIntoView`. A citation of a line in a Found does not by itself put the code's disposition in question, so the list holds candidates, not findings.

**Decision.** Each candidate row is read again by M124's rule. A row that fails becomes a case or takes another reason. A row that holds gets one sentence naming the questions read and why they leave its `DROP` in force. The work is assigned as follows:
- The rows of `render`, `tooltip` and `view` go to their fix runs, through bullets in the card's sections, since those runs read those row files now.
- `input`'s 19 rows go to a second `input` run after the one now running, the card's "input, second sample: `DROP` rows", priced at 60,000. That run started before this section existed.

E285 is refuted for `view`: two of its three drawn equivalents were shown wrong. The reopening that E285 provided for is this re-read, narrowed to the shared ground. `view`'s other equivalents do not rest on `DROP`, and the one drawn among them held.

**Why.** An `equivalent` that is wrong hides a behavior no fixture pins. Conformance then passes against the hidden gap, which is the worst kind of error this stage can leave. Three of the 41 drawn equivalents fell on one ground, and the sweep that should have caught them was mine. A re-read of the 42 candidates costs far less than leaving the class to be found at conformance.

**Alternatives.**
- Reopen every equivalent of `view` and `tooltip` (E285's letter). That re-reads rows whose ground was never in doubt.
- Fix only the three drawn rows. That leaves a ground shown wrong three times in a sample of 41.

**Confidence.** High that the three are wrong, since a program kills each. Medium on how many of the 42 candidates fail, which the runs will show.

**Reopens.** A candidate judged to hold that a later program kills.

**Binding text.** `docs/parity/ferrum-view/cards/spec-auditor.md`: the bullets in the sections for `render`, `tooltip`, and `view` and `extension`, and the section "input, second sample: `DROP` rows". `docs/parity/ferrum-view/plan.md`: the row "S4, second sample".

**Checked against.** `raw/verify-drawn-5.jsonl` lines 76 and 77 and `raw/verify-drawn-6.jsonl` lines 26 and 27, read. `raw/view-mutants.jsonl` rows 24 and 28 and `raw/tooltip-mutants.jsonl` row 116, read. `git log -S` on their texts for their commits. M124's entry in `docs/decisions/method.md`, read for rows 7 to 28 and for how it searched the questions. The headings of Q76, Q29 and Q91 in `questions.md`. The candidate list comes from a script run on 2026-12-30 over `raw/*-mutants.jsonl` (`equivalent` containing `DROP`) and the `<file>:<a>(-<b>)` citations of each `## Q` block. Its output is the list above. `.claude/hooks/guard.py paths spec-auditor` does not apply, since the runs write the files their sections already name.

## 2026-12-30 · Equivalents resting on a step not run

The consultant, kind `method`, in the interval review after the second sample's `heights` fix run (`docs/decisions/method.md` "2026-12-30 · The interval review after the second sample's `heights` fix").

**Question.** The `heights` fix run killed row 571 of `raw/heights-mutants.jsonl` (`mirrors/cm6/view/src/viewstate.ts:365`, `ViewState.measure`) with F0709: a measure that moves heights without moving the viewport keeps a stale `BigScaler`. Row 571's old `equivalent`, written by the S4 survivors' `heights` part 6 (19e0cf7c), said its difference needed heights that move by less than `Epsilon`, and named the step under a `BigScaler` "deduction from class BigScaler, viewstate.ts:698, fromDOM at :731; not probed". My entry "2026-12-27 · Q173, Q175, Q176 and Q180" took that domain as the row's and wrote, under **Reopens**, that a D4 granularity would make the row's case moot. Two things are open. The first is my record. The second is what other `equivalent` rows rest on a step their own text says was not run.

**Facts.** I ran a script on 2026-12-30 over every `raw/*-mutants.jsonl` row with an `equivalent`, 367 rows. It searched for the words "not probed", "not run", "deduction", "deduced", "unprobed" and "not tried", and found 20. I read each match. Three are code words about cm6 (`heights` 245, 505, 507: "has not run", "cannot run"). Four were already read again: `view` 83 and 85 are in the `view` fix run's `DROP` rows, `render` 260 held at the `DROP` re-read, and `render` 403 was settled by the `render` fix run. The other 13 rest on a deduction their text names: `heights` 671 to 674 and 801, 802; `render` 737, 741, 743; `tooltip` 85, 86, 158; `motion` 589. The two such rows a later reader has examined both failed: 403's reason was false (a low mismatch of `drawn-3`), and 571 was killed.

**Decision.**
1. Each of the 13 rows is run at the step its deduction names, by its chunk's producer. A case that tells the sides apart becomes a fixture and the row is shown `killed`. Otherwise the `equivalent` cites the case run in place of the deduction, and says what was run.
   - The rows of `tooltip` and `motion` go to those chunks' fix runs, which are still to come.
   - The rows of `heights` and `render` go to one run after the last fix run, priced at 136,000.
2. My 2026-12-27 entry gains a line, **Corrected 2026-12-30**: a D4 granularity leaves row 571's case in force.
3. Row 571 is an escape of class `row`, high, made in the survivors' `heights` part 6. My use of its domain is an escape of class `fact under a decision`, low, made in my call of 2026-12-27.
4. The card's reasons for an `equivalent` (section "Survivors: every run" (b)) now say that a step the cited lines do not show by themselves is run before the row is written. The fix runs still write `equivalent` rows, and this keeps the class from coming back in them. For the next crates, the rule goes with T8 into the brief at the end-of-stage review.

**Why.** An `equivalent` is the claim that no input tells the two sides apart. When a step of that claim was deduced and not run, the claim is only as good as the deduction. A wrong `equivalent` hides a behavior no fixture pins, which conformance cannot see. Running at the deduction's point is a probe of one case per row. It costs about one mismatch's work each, and the runs read these chunks already. The filter is data: the producer's own words. It needs no reader to find the rows.

My record's clause mattered because S5's D4 call reads the **Reopens** clauses of the decisions that cite D4. A granularity chosen there would have closed row 571's case on a domain that F0709 shows is wrong.

**Alternatives.**
- *Read every `equivalent` again.* The second sample drew 41 and found three high mismatches, all on the `DROP` ground, which is already being read again. Outside that ground, 0 of 34 drawn rows were high. A full re-read buys little for its cost.
- *Leave the 13 rows to conformance.* The oracle compares Ferrum with cm6, not with a mutant. A behavior that no fixture pins and no generator draws stays unseen there.
- *A check in `spec_mutants --check` that fails on those words.* It would teach a producer to drop the words, and the words are what found these rows. The card's rule asks for the run instead.
- *Only the rows of chunks whose fix runs are still to come.* This would leave nine rows, in two core chunks, on the same ground that failed in row 571.

**Confidence.** High that the 13 rows are the ones whose producer says a step was not run, since I read each match. The script's words can miss a row that deduces without saying so. Those rows are the population the second sample measured, and their rate is the one quoted above. I do not know how many of the 13 will fail. Their runs will show it.

**Reopens.** A row of the 13 that holds by a run and is later killed. Or another `equivalent` killed whose text names an unrun step my script's words missed: that calls for a sweep of the words, not of the rows.

**Binding text.** `docs/parity/ferrum-view/cards/spec-auditor.md`: the paragraph on steps not shown by the cited lines in "Survivors: every run" (b), the bullets in "tooltip, second sample" and "decoration, layer and motion, second sample", and the section "heights and render: equivalents resting on a step not run, second sample". `docs/parity/ferrum-view/plan.md`: the row "S4, second sample". The line **Corrected 2026-12-30** in the entry of 2026-12-27.

**Checked against.** `tools/spec_mutants.py`: `check`, read whole. It counts a `survived` row with any `equivalent` text as settled, so the words of a deduction are invisible to it. Also its docstring for `--ids`, `--write` and `--fixtures`, the commands the card's sections name, which Survivors (a) already uses. `docs/parity/ferrum-view/raw/heights-mutants.jsonl` row 571 at af8749ce and its old `equivalent` at 19e0cf7c (`git log -S`). `view.ViewState.updateScaler.B2` in `raw/behaviors.jsonl`. The script's output of 20 rows, each matched sentence read: the list above. The card sections, run through `python3 tools/card_check.py docs/parity/ferrum-view/cards/spec-auditor.md --section` on each changed section, with every check passing. `python3 .claude/hooks/guard.py paths consultant` on each path written.


## 2026-12-30 · The combinations pilot review; Q188

The consultant, at the pilot review of the plan row "S4, combinations" (iii) of `docs/parity/ferrum-view/plan.md`, a call `plan ferrum-view specification`. The pilot is `oracle/cm6/input/gen-combo.ts`, F1231 to F1430 (e54f6b08, agent a032fa1bddb9d311d). The tool it was counted with is `tools/spec_mutants.py --reach` (7e744fff). M131 (`docs/decisions/method.md` "2026-12-30 · M131") set the step up, and E310 is its expectation.

**Question.** Does every chunk get a combination generator before the specification is approved, and in how many runs? What changes in `docs/workflow/specification.md` §5 item 5 for the crates after this one? What becomes of Q188 (no op gives decorations that follow the document's changes)? And what becomes of two facts that the last fix run found outside its rows: `render/probe-page-mut-5.ts` copies `onSameLine` with a condition cm6 lacks, and `view.LineTile.resolveInline.render.B4` states a clause that a probe shows never true?

**What the pilot measured** (its step row, and its fixtures read by me):
- *The three known conditions.* The second sample's verifiers found these uncrossed in `input`. The pilot holds each at the committed seed and at four of five fresh seeds:
  - a `clipboardInputFilter` with a drop whose every file is binary: F1384, F1395, F1410, F1423, then 2, 3, 0, 2, 4 at salts 1 to 5;
  - a line-wise copy of one line under a `\r\n` separator, then a paste: F1246, F1296, F1421, then 3, 2, 2, 2, 0;
  - a line-wise copy of an empty line, then an empty paste: F1246, F1296, then 0, 1, 1, 2, 1.

  Its draws are independent, each with its chance, as its header lists them. The conditions came out of those draws; no draw forces them together. F1246 and F1384 record, after each action, the selection, the document, the DataTransfer and the log of the filters' calls. A port that follows a wrong text on these cases therefore fails a replay.
- *The entry-pair count.* With the pilot, 3,101 of `input`'s 3,516 pairs of one unit's entries are reached by some fixture together. Without it, 3,059 are. Only it reaches 42, all from two calls in one program. Before the pilot, the count stood at 87% of the pairs, while the three conditions were crossed by no fixture of the chunk: the verifiers' notes say so, and the pilot's report finds them first in its own fixtures. The count measures entries reached in one program. It does not measure inputs crossed, so it cannot tell a generator that crosses the pairs that matter from one that does not.
- *Cost.* The run came in at 189,217 tokens against its 180,000 (1.05). A run of the generator takes 25 to 38 seconds, and `spec_check --chunk input` 626 seconds. The 200 fixtures are 1.14 MB of `fixtures/input.jsonl`'s 3.68 MB.
- *What the pilot met.* About 20 of its 770 actions record a cm6 `RangeError` from a position drawn on the starting document. The run also fixed an op whose key was read lazily (`ext.wordChars`), off its card, with every fixture regenerating identical: an escape, recorded.

**Decision.**
1. *Every chunk gets a combination generator before the approval, in ten runs.* One run per chunk, and one more run for `input`, whose parts 1 and 3 hold the typing path (keys, focus, composition, text input through the `EditContext` path). In each `spec-auditor` run at `high`, the generator draws as the pilot's does. The plan row "S4, combinations rollout" holds the scope of each run, its figure (180,000; `input`'s and `render`'s 200,000 with their extra items; about 1,840,000 in all) and what its report gives. The specification is approved after the last of these runs merges.
2. *Each run is judged on what it crosses, not on the entry-pair count.* Where the samples found a pair in its chunk, the run reports that pair's programs at the committed seed and at five fresh seeds. The pairs are: `decoration`, `view.Decoration^replace.B3`; `heights`, `view.WidgetType.estimatedHeight.B1`; `view`, `view.EditorView.plugin.B2`; `gutter`, `view.advanceCursor.B1`; `render`, `view.EditorView.updateAttrs.B5`. The card names each pair as the condition M131's list gives it. A pair missed at the seed, or at more than one fresh seed, is a fact for my S5 call, with the run's account of why. `--reach` and `--without` leave the tool, with their `tools/README.md` text: no step reads them any more.
3. *Q188: decorations that follow the document.* Each run whose generator draws decorations or atomic ranges in a program that changes the document adds one op to its chunk's interpreter. The op installs the set in a `StateField` that maps it through each transaction's changes and provides it to `EditorView.decorations` (or `atomicRanges`). It is added with its kinds, its header line and its `raw/positions.jsonl` rows. This is how the mirrored packages give decorations that live across edits: `mirrors/cm6/language/src/fold.ts:105` maps the folded set and `:128` provides it, and `lint`, `merge` and `autocomplete`'s snippets do the same. It is also how live preview's widgets will be given. The static ops stay for the fixtures that use them. A combination generator draws them only in programs with no action that changes the document. `input`'s run moves `gen-combo.ts`'s decoration and atomic draws to the new op and drops its exclusion of document changes beside a block widget. F1231 to F1430 are then regenerated: no behavior reads them. What cm6 does with a set its provider left past the document's end (Q188's probe: a block widget at 5 in a document cut to length 3 makes a later step throw `RangeError: Position 5 is out of range for changeset of length 3`, while an inline widget, a replaced range or an atomic range there gives no error) is a caller's error. Ferrum reproduces it by porting the same code (D11, D13). A clearer outcome for the person editing is the candidate `view.imp.025`, evaluated at S5 with the view's design of D13.
4. *The interpreter in a combination run.* A run may fix a defect of an existing op where every earlier fixture regenerates identical, and names it in its report. Any other op it lacks is a question. That is what the pilot did with `ext.wordChars`, and it is the case the card's "no new op" left out.
5. *The two facts go to `render`'s run.* `probe-page-mut-5.ts`'s `onSameLine` (line 116) adds `posB.bottom > posA.top`, which `mirrors/cm6/view/src/tile.ts:371-374` lacks. Its results were guarded by its `SELF` comparison with cm6's own `resolveInline` (line 172), but its `viol` count was computed in the copy. Row 745's `equivalent` rests on the short circuit at `tile.ts:319`, which I read, and cites the probe only as a run. `render`'s run brings the copy to cm6's lines, runs the probe again, and keeps or corrects row 745's sentence and row 661's (whose `block` part `onSameLine` does not touch) by what the new output shows. `view.LineTile.resolveInline.render.B4` is not a defect. Its text states cm6's condition at `tile.ts:320` as the code writes it, which is the form Q181 asks for. Its hazard already says that one clause is never true where it is evaluated, and marks that as a deduction. That hazard cites the defective probe, and it is to cite `probe-step-319.ts` (cm6's `onSameLine`, 1,504 leaves examined with a candidate set, 0 violations) in its place. Both are low.
6. *`docs/workflow/specification.md` §5 item 5* now asks every later crate for one combination generator per chunk, written after the chunk's matcher, and says how its draws are made. It also says that each pair a sample found uncrossed is counted in that generator's programs.

**Why.**
- *For the rollout.* The pilot shows that a generator drawing a chunk's features independently, on short documents, crosses pairs nobody named to it. It did so at a cost close to its figure and in seconds of machine time. Of the twelve high mismatches of the two samples, eight were such pairs, in five chunks (M131). Mutating cm6's branches killed every mutant at them, so nothing else in the method crosses them. A pair no run crosses is silent twice: a wrong text, and a port error on the pair, which no replay and no fresh seed of G5 meets. Conformance's G5 runs every generator again at fresh seeds, at least 5,000 cases per item group (`docs/workflow/conformance.md` §2), so each generator keeps drawing new crossings at no token cost. The person editing meets these pairs in ordinary use: a paste in a CRLF note, a fold or lint marker beside a live-preview embed, a composition beside a widget. 1.84 million tokens is under 4% of this stage's 50.3 million so far.
- *Why every chunk, and not only the five with a known pair.* The samples drew 10% of each chunk's items. A chunk without a found pair is a chunk the samples did not hit, not one shown clean. The core chunks (`render`, `heights`, `motion`) are where features meet most.
- *Why not the entry-pair count.* It was meant as the measure for chunks with no known pair (M131, its **Reopens**). The pilot shows it near saturation while known pairs stood uncrossed. Keeping it would cost about four minutes of machine time a chunk and give a number nobody can act on. M131's clause "the count growing by little against the run's cost" was written on that measure, so it reopens nothing. The known pairs' counts take its place, with E313 at implementation.
- *Q188.* A static set whose positions go stale under the program's own edits is not how any mirrored package gives decorations. Drawn in combination programs, it records cm6's internal errors in place of the crossings the generators exist for. The mapped field is the realistic case, and it crosses decorations with edits, which is live preview's whole subject.

**Alternatives.**
- *Only the five chunks with a known pair* (about 920,000 tokens). This leaves `motion`, `layer`, `tooltip`, `extension` and `input`'s typing path uncrossed on the strength of a 10% sample.
- *Two chunks to a run.* The pilot alone came to 189,217 tokens. Two together would pass the 200,000 cut (`docs/workflow/README.md` §5 "Budgets").
- *More programs per generator* (400). This halves the chance of missing a pair at the committed seed, but G5's fresh seeds already draw thousands. It would only add committed fixtures (1.1 MB a chunk at 200).
- *A per-call pair count* (hits snapshot per program step). The known `drop` pair spans an asynchronous file read finished at a later step, and the `doPaste` pairs span a copy and a later paste. A per-call count would miss all three. It would also need a change to the runner.
- *Recording stale static sets in the combinations, with their errors.* Each program would end at cm6's internal error. Such programs show what Ferrum must reproduce for a caller's error, which D13 already settles by porting the code, and they cross no input the person editing meets.

**Confidence.** High that the rollout is worth its cost, from the pilot's crossings and M131's twelve. Medium on each generator's quality until its known pair is counted. The five chunks without one have only spec_check and the header's draws to show it. High on Q188 and on the two facts (code read, probes read).

**Reopens.** A rollout run whose generator misses its chunk's known pair at the committed seed or at more than one of five fresh seeds (E312). No implementation defect first shown by a combination fixture in the whole of `ferrum-view`'s implementation (E313). A high uncrossed `claims` case at conformance's re-check in a chunk with such a generator.

**Expectations.** E310 settled (partial: the conditions confirmed, the count refuted as a measure). E312, E313.

**Binding text.** `docs/parity/ferrum-view/plan.md`: the rows "S4, combinations", "S4, combinations rollout" and S5, and "Expectations settled in this stage". `docs/workflow/specification.md` §5 item 5. `docs/parity/ferrum-view/raw/improvements.jsonl` `view.imp.025`. Q188 removed from `docs/parity/ferrum-view/questions.md`.

**Checked against.** The pilot's step row (`docs/progress/ledger.jsonl`, 'S4 combinations (ii): the pilot on input') and its card section at 6688e239. The header of `gen-combo.ts` lines 1 to 80. F1246 and F1384 in `fixtures/input.jsonl`, read for what each action records. `python3 tools/ledger.py usage` of agent a032fa1bddb9d311d (`--breakdown`: 80 requests, 61,571 own output). The sizes of every chunk's `interp.ts`, generators and fixtures (a `wc` run), for the figures. `tools/cm6/mutants.mts` lines 21 to 61 and `tools/spec_mutants.py` `pairs` and `reach_report`: the count is per fixture, from `__fh` read after the whole program (`tools/cm6/browser.ts:300`). `docs/workflow/conformance.md` §2 G5. Q188's text and `oracle/cm6/input/probe-combo-static-decorations.mts` (committed). `mirrors/cm6/language/src/fold.ts:102-128` and a grep of `EditorView.decorations.from` over `mirrors/cm6/*/src`. `mirrors/cm6/view/src/tile.ts:319-320` and `:371-374`; `oracle/cm6/render/probe-page-mut-5.ts` lines 114 to 117 and 160 to 178; the header of `probe-step-319.ts`; rows 661 and 745 of `raw/render-mutants.jsonl`; `view.LineTile.resolveInline.render.B4` whole. The five known pairs' behaviors and their `chunk` in `raw/behaviors.jsonl`. `python3 .claude/hooks/guard.py paths spec-auditor` on the rollout's write paths (`oracle/cm6/<c>/gen-combo.ts`, `oracle/cm6/input/gen-combo-2.ts`, `interp.ts`, `fixtures/<c>.jsonl`, `order.json`, `raw/positions.jsonl`, `raw/<c>-questions.jsonl`, `raw/behaviors.jsonl`, `raw/render-mutants.jsonl`, `oracle/cm6/render/probe-page-mut-5.ts`): none outside. The same with `consultant` on each path I write.

## 2026-12-30 · S5 (1): how S5 is split into calls

The consultant, at S5's first call (`question ferrum-view`), asked by the orchestrator to settle how S5 is split into calls of one subject each, in which order, what each reads and its figure.

**Question.** The plan's row S5 held one list of what the step must decide and one figure, 2,300,000 "in calls of one subject each". What are the calls?

**What the step must decide, listed** (2026-12-30, at f9fb2fbb):
- 143 open questions in `questions.md` (335,344 bytes).
- D4, a first iteration of a foundational decision, so a draft for the maintainer (`docs/foundation/ferrum-foundation.md` §6). Its inputs are the 196 rows of `raw/contracts.jsonl` (314,097 bytes) and the contract outcome rows of the first sample (151,601 bytes in `raw/verify-1/verify-contracts-*.jsonl`).
- The Rust forms of D7, D8, D5's rest and D13 for this crate.
- `design.md`, which draws on 54 rows of `raw/names.jsonl` and 57 of `raw/throws.jsonl`. Of the 182 needs of `raw/xc.jsonl`, the one marked not offered.
- `raw/replay.jsonl`: 699 ops whose kinds are not only `api`. By chunk: `render` 163, `input` 103, `heights` 81, `view` 65, `gutter` 59, `extension` 58, `motion` 50, `tooltip` 47, `decoration` 42, `layer` 31. The count is a script's, over `raw/fixture-ops.jsonl`.
- The "Implementation" section of the plan, and the approval.

**Decision.** S5 is the 18 calls of the plan's subsection "S5: the calls", in its order, one at a time. Two calls at once would both write this file, `questions.md` and `design.md`.

The order puts first what binds the later calls:
- the runs S4 still owes (call 1), so that they run beside the rest;
- D13 for the view (call 2), which binds every question about a throw;
- D4 in four calls (3 to 6), which bind the questions about geometry and bidi;
- D8's form (7) before `input`'s questions (8), and D7's form (9) before the render model (10);
- the chunk questions no form binds (11, 12);
- the design (13, 14) before the replay rows (15, 16), whose `how` values the design defines;
- the "Implementation" section (17), then the approval (18).

Every question is assigned to exactly one call; a script compared the table's lists with the 143 ids.

Each call reads the subsection's common list and its row's reads. For these calls, that replaces the plan's whole specification section (93,696 bytes, mostly S2 and S4 procedure that no S5 decision acts on) and the stage brief. `.claude/agents/consultant.md` "What to read for the call" now says so for any plan that splits a step this way.

Each call's figure is the median size of this crate's consultant calls (about 210,000 over 47 calls, `docs/progress/ledger.jsonl`), adjusted for its reading. The D4 calls are sized by the contract rows each reads: about 47,000, 40,000 and 49,000 tokens at 2.3 bytes a token. The total is 3,940,000, plus 150,000 for the `rust-researcher` run of call 7. The runs a call orders are priced in "Runs ordered".

**Why.**
- *One subject a call, sized to stay below the compaction point.* A call that decides a batch records it before it takes up the next ("Record as you decide"), so a compaction would lose little. But a call past 250,000 is compacted, and it then reads again what its summary dropped. `ferrum-state`'s S5 ran in three calls of 315,062, 343,886 and 228,928 tokens, for fewer questions and no contract layer.
- *Why the figure rises from 2,300,000.* That figure was written at the plan call of 2026-12-17, before S1 to S4 listed the input. The step's questions then were Q1 to Q3 and the decisions D4, D7, D8, D13. S2 to S4's runs raised the other 140. A figure written before its input could be listed was a guess, and the plan is corrected from the listed input (`docs/workflow/README.md` §5 "Budgets").
- *Why D4 takes four calls.* Its first iteration goes to the maintainer as a draft. Its evidence is the contract rows with their verification, which no tool reads against cm6. Those rows and the questions on geometry and bidi do not fit one call below 250,000.
- *The common reading list.* A call deciding a theme property set acts on nothing in the S2 and S4 procedure. What it acts on is the stage's decisions list, the S5 decisions taken before it and `design.md`. Reading the procedure whole in 18 calls would cost about 40,000 tokens each, about 720,000 in all, for no decision it informs.

**Alternatives.**
- *Six to eight larger calls,* as `ferrum-state` ran three. Each would pass 250,000 and compact, and so read again what its summary dropped. The base each call saves would be spent on re-reading.
- *Calls by chunk alone.* D4, D7, D8 and D13 each bind questions of several chunks. A chunk call taken before them would decide under a form not yet written, and the form's call would reopen it.
- *Two consultant calls side by side.* Both would write this file and `questions.md`. One-at-a-time ordering is the cheap guard.

**Confidence.** High on the order and on the assignment of each question. Medium on each figure: they rest on the crate's median call size, not on a pilot of S5 calls. The first three calls' sizes are the refit's data.

**Reopens.** A call that passes 1.5 times its figure. Its subject is then cut for the calls of the same kind still to come.

**Expectations.** E319.

**Binding text.** `docs/parity/ferrum-view/plan.md`: the row S5 and the subsection "S5: the calls". `.claude/agents/consultant.md` "What to read for the call", the `question` kind.

**Checked against.** The headings of `questions.md` and the size of each question (a script over the file, 2026-12-30). `raw/fixture-ops.jsonl` read for kinds by a script: the 699 ops and the counts by chunk above. The sizes of `raw/contracts.jsonl` by chunk (a script): `decoration` 9,864, `heights` 28,869, `layer` 29,116, `tooltip` 20,176, `view` 32,842, `extension` 23,375, `gutter` 43,731, `motion` 13,410, `input` 64,968, `render` 47,730 bytes. `raw/xc.jsonl` read by a script: 182 needs, 181 offered. `python3 tools/ledger.py report ferrum-state`: its three S5 calls. The consultant rows of `ferrum-view` in `docs/progress/ledger.jsonl`, by a script. `python3 .claude/hooks/guard.py paths spec-auditor` on the paths the combination runs write: none outside.

## 2026-12-30 · S5 call 1: S4's outcomes and the combination fixtures; Q189 to Q194

**Question.** Six questions the combination rollout raised (Q189 to Q194): four ops some chunks' interpreters lack, one value recorded beside the field it stands for, and one source of variance between runs of the browser runner. With them: what the combination fixtures are at implementation (no behavior names them, so no unit's tests run them by the usual path), and the expectations S4 owed (E1, E2, E11, E13, E33, E312, E317).

**Decision.**
- **Q189 and Q191 (the view and extension interpreters lack a selection of several ranges).** Both interpreters get `selection.make` and `ext.allowMultiple`, in the form `oracle/cm6/tooltip/interp.ts` has them, and their `gen-combo.ts` draws selections of two or three ranges with a main index drawn over them. The pair each run reports is the one a defect would hide behind: a selection whose main index is not 0, dispatched with `scrollIntoView: true`, so that `EditorView.update` takes the scroll target from `main` (`mirrors/cm6/view/src/editorview.ts:310-315`), not from `ranges[0]`.
- **Q189 and Q192 (no `EditorState.lineSeparator`).** Both interpreters get `ext.lineSeparator`. For `extension` the run also reports the pair a separator of `"\r\n"` makes with an inserted text holding a lone `"\n"` or `"\r"`, read by an update listener: the inserted length differs from the default split's (`mirrors/cm6/state/src/state.ts:178`).
- **Q189 (no inline widget in `view`).** `ext.decoField` in `view`'s interpreter also builds `Decoration.widget` without `block` and `Decoration.replace` with a widget.
- **Q190 (`shadow` beside the field).** `decoration`'s interpreter gets an op that reads the value of the field `ext.decorationsField` installs (`state.field`), and `gen-combo.ts` records that value in place of its `shadow` set, as E317's rule asks of every combination generator. The pair it reports is `view.Decoration^replace.B3`'s, read from the field.
- **Q194 (no mark or line of a class that follows the document in `layer`).** `layer`'s interpreter builds `Decoration.mark` and `Decoration.line` with a class, through `deco.range` into `ext.decorationsField`; `gen-combo.ts` draws a theme giving that class a larger font size, crossed with changes of the document. The pair: a line of the larger font moved by a change before the selection layer draws.
- These are the two runs of "Runs ordered", *Combination ops*, in `docs/parity/ferrum-view/plan.md`. Each `gen-combo.ts` is regenerated in place under the same ids, as the render-merge review allowed for `input`.
- **Q193 (a program with a between op can vary between runs).** The committed fixtures that draw between ops (`view`'s, `input`'s two generators) are admitted as they are, and no change is made to the runner. The variance the extension run saw came from drafts of its own generator, which it did not commit. Every committed chunk replayed alone on the machine gave 0 differing outputs in four runs (the step row "S4 the lazy-read check (i)"), and `spec_check`'s byte-for-byte regeneration stays the gate that would show it. The rule for a generator: a shape of program it finds varying between runs is not drawn, and is named in its header and its report, as the `input` run did for accelerators (M133). Real keys with a keymap are already crossed by `input/gen-combo-2.ts`, which draws keymap entries; the `extension` chunk does not need its own.
- **M133** (trusted keys reaching Chromium accelerators; two taps within the double-tap interval) is a method question and goes to S6 (a). It blocks nothing: the `input` run removed both shapes from its generator.
- **The combination fixtures at implementation** (call 17 writes it into the "Implementation" section):
  - (a) The crate's replayer runs them like any fixture. A chunk's combination fixtures are gated from the earliest step at which every unit their ops reach is implemented, and at the latest at hand-off. Until then they run without a gate, and their count of passing fixtures is reported: E313 needs that count.
  - (b) A failing combination fixture is traced with `tools/trace_diff.py` to its first differing op and to the unit that op reaches. If every fixture of that unit passes, the unit lacks a behavior: a row marked `added`, with a fixture made through the chunk's per-behavior generator. Fixing the code until the combination passes is not enough, because the specification would still not name what it does.
  - (c) An error record whose throw comes from the interpreter's own code, not from cm6's, is no behavior of cm6. `tooltip`'s 15 action errors and its `parentStyles` reads that record a `TypeError` are of this kind. The op's replay row (calls 15 and 16) says that Ferrum's counterpart gives an error of the same name at the same precondition, with the message not compared. This is the engine-error rule of `docs/parity/ferrum-state/design.md` §10, and nothing is regenerated. The site of each record comes from *Error sites* in "Runs ordered".
- **The expectations.** E1 confirmed; E2 refuted; E11 partial; E13 refuted on its budget and confirmed on its artifact part; E33 confirmed; E312 refuted on cost, confirmed on its pairs; E317 confirmed (the ledger's result rows).

**Why.**
- A program that crosses features is useful where a defect in one unit hides behind what another unit hands it. For the selection, the defect is that `ranges[0]` gets used where `main` is meant. A script run on 2026-12-30 over `fixtures/tooltip.jsonl`, `input.jsonl` and `gutter.jsonl` (the chunks that have `selection.make`) counted the fixtures holding both a `selection.make` of two or more ranges with `main` above 0 and `"scrollIntoView":true`: 0, 0 and 0. Tooltip's 12 programs with such a selection scroll through `effect.scrollIntoView` with a position, which does not read `main`. That defect would pass every fixture we have, and the view's scroll target is what keeps the cursor in sight for the person editing.
- A line separator changes positions only through the state. Of the three features, it is the one that reaches the extension chunk's units through what update listeners record, so it is crossed there and in `view`.
- Recording `shadow` beside the field tests the replayer's `RangeSet::map`, not the view's field. A defect in how the view maps a field's decorations would show only in DOM reads, which a surface-free replayer reads through the layout fake. E317's rule already says a mapped set is recorded from its field.
- Q194's theme on `.cm-line:nth-child(k)` follows the DOM's children, not a line of the document. A class follows the line, so only a class shows whether the layer's rectangles follow a moved line of another height.
- Q193: the evidence that would justify a change to the runner, a committed fixture that varies, does not exist after four replays of every chunk. A runner that waited for a rendering step would cost every between op, and fixing something that has not happened is not worth that. The gate stays, so a fixture that does vary fails at the next regeneration.
- The rule at implementation: no behavior names a combination fixture, so `implementation.md`'s per-unit replay never runs one. Gating them only at hand-off would push every cross-unit defect to the end of the stage. Gating them at the earliest step where all their units exist catches each defect as soon as the code exists to catch it. Case (b) keeps the specification true: a defect that only a combination finds is a behavior the rows lack.

**Alternatives.**
- Leave Q189 to Q194 for the implementation's tests. Lost: the oracle is cm6, and a test written later would carry the writer's reading of what cm6 does rather than cm6's output.
- For Q193, settle the runner after a between op by waiting for two animation frames. Lost: it costs every between op of every chunk, and no committed fixture has shown the variance.
- For the combination fixtures, gate them at hand-off only. Lost: a cross-unit defect found at the end of the stage is traced through every unit at once.
- Write the expectations' results without re-counting. Lost: the counts below were re-read from the ledger and from `spec_verify`.

**Confidence.** High on Q189 to Q192 and Q194: these ops are single calls of a public constructor or facet, and the reasons are in the code. High on Q190, which is E317's rule. Medium-high on Q193: the four replays are evidence about the committed fixtures, but how often a later regeneration could differ is not measured. High on the rule at implementation.

**Reopens.** A regeneration or replay of any committed chunk that differs (Q193). A combination run that finds a pair it reports held in fewer than four of the five salts (the pair is then drawn too rarely, and the generator's weights need changing).

**Expectations.** No new one. The two runs report their pairs at the committed seed and at salts 1 to 5, read at call 18.

**Binding text.** `docs/parity/ferrum-view/plan.md` "S5: the calls", "Runs ordered" (the two *Combination ops* runs; *Error sites*). The rule at implementation is this entry until call 17 writes it into the plan's "Implementation" section.

**Checked against.**
- The fixture counts above: a script over `docs/parity/ferrum-view/fixtures/*.jsonl`, 2026-12-30. `selection.make` is present in `gutter` (200 lines), `input` (719) and `tooltip` (200) only. `"scrollIntoView":true` is present in `extension` 35, `gutter` 2, `input` 8, `render` 14 and `view` 76.
- `mirrors/cm6/view/src/editorview.ts:305-316` read.
- `oracle/cm6/tooltip/interp.ts:524` (`selection.make`) read.
- The S4 step rows in `docs/progress/ledger.jsonl`: 141 rows, 29,712,505 tokens, which is 93,436 per in-scope item over 318.
- The coverage rows: extension 96,801, tooltip 88,626, render 55,731 and input 132,108 tokens.
- The input rollout row: 364,603 tokens against 200,000.
- `python3 tools/spec_verify.py ferrum-view check`: 428 rows, high 9, low 60.
- `docs/parity/ferrum-view/verification.md:69`.

## 2026-12-30 · S5 call 2 (2): the throws D13 for the view settles; Q85, Q104, Q113, Q124, Q129, Q135, Q184, `view.imp.025`

**Question.** Seven questions about a throw, each asking whether Ferrum reproduces it once D13 for the view is written (entry "S5 call 2 (1)"), and the candidate `view.imp.025`, evaluated with that design. They fall in three groups: throws that come from cm6's own code (Q104, Q113, Q124, Q135); throws that come from the DOM or from JavaScript's argument conventions on a value the core only passes through (Q129, Q184); and a throw on a path D8 does not port (Q85).

**Decision.**
- *cm6's own throws are reproduced, and the better behavior is recorded.*
  - Q104: a crashed plugin's handlers keep running until the handler table is computed again (`view.cm6.053.d1`). Stopping them at the crash is `view.imp.027`, scheduled.
  - Q113: a gesture whose `clickAddsSelectionRange` panics keeps listening to the pointer (`view.cm6.064.d1`). The core keeps a gesture's pointer listeners apart from `InputState.mouseSelection`, as the document keeps cm6's. Registering them only after the predicate is `view.imp.028`, scheduled.
  - Q124: formats out of order panic in the format update, the entry point catches it, and nothing is dispatched (`view.cm6.055.d2`). Sorting them is `view.imp.029`, scheduled.
  - Q135: a block decoration from a plugin is rejected where it is drawn, as cm6. Rejecting it where it is provided is `view.imp.030`, declined for its cost.
- *What the DOM or `crelt` rejects is not the core's.*
  - Q129: the attribute maps accept every name, and the view never fails on one (`view.cm6.079.d1`, four fixtures of `render` left out). A layer's class is the same (`view.cm6.307.d1`, F0138 of `render`).
  - Q184: a dialog's input attributes are a string map in which `nodeType` is an attribute like any other (`view.cm6.317.d1`, F0186 and F0272 of `gutter`).
  - The dialog's focus selector, which the DOM's `querySelector` also rejects (F0179, F0185), depends on where the dialog's form puts the lookup. It is raised as Q197 for call 4.
- *Q85.* The delayed-flush arm of `update` and its `TypeError` belong to the DOM observer, which D8 does not port (`view.cm6.014.d1`, F0298 and F0299 of `view` left out). The arm of a delayed Android key is D8's form, call 7.
- *`view.imp.025`* stays a candidate. Its point of evaluation moves to the improvement delta, once the behaviors that read a provided set's positions are named and cm6's result past the end is recorded for each kind.

**Why.**
- *Reproduce, then improve, for cm6's own code.* D11 makes cm6's result the floor for every input Ferrum's types can express, and each of these inputs is expressible: a predicate that panics, formats in another order, a plugin's block widget. Each result is worse for the person editing or the application than it could be: a ghost drag, no underline, a handler running on a destroyed value. So each is an improvement row and not a silent fix. D16 makes a replacing improvement as a delta on code shown equal to cm6. None of the four changes the API, so all wait for the delta.
- *Why Q113 is reproducible at all.* cm6's leftover gesture lives in the document's listener list, which a browser owns. In Ferrum, the core receives the pointer through D8's entry points and must route each move somewhere. Routing it to the gestures that registered, as a list of the core's own, is the port of that registry. It costs one list, and it is what makes F0320's moves give `select.pointer` 6..10 as cm6 does.
- *Why `view.imp.030` is declined.* An earlier check reads every range of every plugin-provided set at each update. cm6 reads only the drawn ranges, so the check is whole-document work on every keystroke, which the performance goal rules out. The present error already fails at a definite place with a message that names its cause.
- *Why the DOM's rejections are not the core's.* D7 makes attribute names and classes strings the core combines and never interprets, and the surface applies them. A native platform has no rule of its own for a name: an accessibility tree or a GPUI element takes any string. To reproduce the DOM's rule, the core would have to validate names against XML's Name production for no platform that asks it, and an application that passes such a name would get a view that fails to construct, which no native surface would cause.
- *Why `crelt`'s case is not the core's.* `crelt`'s test for `nodeType` tells a DOM node from a map of attributes in a language with no types. Rust's types make that distinction, so a map with that key is a map.
- *Q85* is on the DOM path by its own code. Both arms call `observer.readChange()`, which reads the DOM; the `TypeError` needs the delayed flush, which only mutation records and two iOS and Android work-arounds schedule.
- *`view.imp.025` waits.* What it would change is not yet known per kind. Q188's probe shows a throw for a block widget and silence for the other kinds, but not what an inline mark or a replaced range draws past the end. An improvement defined before that is known could change a result cm6 gives correctly.

**Alternatives.**
- *Fix Q104, Q113 and Q124 in the floor.* Lost: the floor shown equal to cm6 that D16's delta builds on. The fixtures of the floor (F0319, F0320, the probe of Q104) would no longer be reproduced.
- *For Q129, have the core validate names with the DOM's rule and panic.* Lost: a view that fails to construct for a name no native platform rejects. It would also be a second copy of a browser's rule inside the core.
- *For `view.imp.030`, check only in debug builds.* Lost: the same program would behave differently in the build an application tests and the build it ships, which no fixture or test could compare.

**Confidence.** High on the groups and on Q85. Medium-high on Q113's registry: it reproduces F0320, but what follows the release in F0319 depends on the pointer defaults, which call 7 decides. High on declining `view.imp.030`.

**Reopens.** A native platform that rejects attribute names or class tokens: the surface's rule would then become a question of D7. A set builder that can record the kinds it holds at no cost per read, for `view.imp.030`.

**Expectations.** None new. The scheduled rows are measured by their patches at the improvement delta.

**Binding text.** `docs/parity/ferrum-view/raw/decisions.jsonl`: `view.cm6.014.d1`, `.053.d1`, `.064.d1`, `.055.d2`, `.079.d1`, `.307.d1`, `.317.d1`. `raw/improvements.jsonl`: `view.imp.025` (its `when`), `.027`, `.028`, `.029`, `.030`. `questions.md`: Q85, Q104, Q113, Q124, Q129, Q135 and Q184 removed, Q197 added.

**Checked against.**
- `mirrors/cm6/view/src/input.ts:385-398`, read: the listeners at `:393-394`, the predicate at `:397`. `input.ts:628` and `editorview.ts:212`, `:375`, `:407`.
- `domobserver.ts:640-654`; `buildtile.ts:528-531`; `decoration.ts:269`; `attributes.ts:49`; `editorview.ts:285-290`, `:346-347`, `:612-615`.
- The fixtures, by a script over `docs/parity/ferrum-view/fixtures/*.jsonl` for `InvalidCharacterError` and `DOMException`:
  - `render` F0040, F0041, F0042 and F0970 (`view.cm6.079`), and F0138 (`view.cm6.307`).
  - `gutter` F0179 (`view.cm6.320`), F0185 and F0186 (`view.cm6.255`).
  - `gutter` F0272 (`view.cm6.317`) and `view` F0298, F0299 (`view.cm6.014`), by id.
- Each fixture's id and item were read from its file. Fixture ids are per chunk.
- `tools/spec_check.py:844-850` checks that every fixture a row of `raw/decisions.jsonl` lists exists and is listed once. Its logic was run by a script over the rows and the fixture files, 2026-12-30: no finding.

## 2026-12-30 · S5 call 2 (3): a view after `destroy`; Q152, Q196, Q88

**Question.** cm6's `destroy` leaves the view callable. Calls after it give results that no editor needs:
- `update` and `setState` store the state and return, and `measure` returns at once.
- `plugin()` gives a destroyed plugin's value (Q152).
- `coordsAtPos` reads the tile tree `destroy` left. It gives null, a JavaScript `TypeError`, a `RangeError` or "No tile at position", depending on block wrappers and on the state stored afterwards (Q196).
- The print handler's timer calls `requestMeasure` on the view after `destroy` (Q88).

What does a Ferrum view give after `destroy`?

**Decision.** `EditorView::destroy` takes the view by value, so no call reaches a destroyed view (`design.md` §2; `raw/decisions.jsonl` `view.cm6.048.d1`).
- `destroy` does what cm6's does, in cm6's order.
- Deferred work finds no view and does nothing, whatever handle call 13 gives it.
- A view dropped without `destroy` runs no application code.
- The replayer leaves out an op whose receiver is a destroyed view, with the reason `type`, found from the program, so the row lists no fixture. An op that reads what `destroy` did to the platform is compared through what `destroy` asked the fake surface.
- Whether `destroy` returns the last state is call 13's form.

**Why.**
- *The reason cm6 keeps a destroyed view callable does not hold in Rust.* cm6's own doc comment says the view "can no longer be used after calling this" (`mirrors/cm6/view/src/editorview.ts:900-903`). Its guards exist because JavaScript cannot stop a pending timeout or a stored reference from reaching the object: "Make interacting with a destroyed editor view do nothing, rather than crash, to avoid tripping people up with pending timeouts and such" (`mirrors/cm6/view/CHANGELOG.md:2154`, 0.19.8). That is garbage collection and object identity, a limit of cm6's stack. In Rust, the owner of a value that `destroy` consumes cannot call it again, and deferred work reaches the view only through what the view or the surface holds, which goes with it.
- *Nothing the person editing or the application can use is lost.*
  - A state stored after `destroy` is drawn by nobody, and the application can read the state only from the destroyed view itself.
  - A destroyed plugin's value is one whose `destroy` has run.
  - `coordsAtPos` gives crashes that cm6's own 0.19.8 entry calls the thing to avoid.
  - The single read an application may want from a destroyed view, its last state, it takes before `destroy`, or from `destroy`'s return if call 13 gives it one.
- *Why not reproduce cm6 with a `&mut self` destroy.* A faithful port would give Q196's crashes: a missing parent is a panic, and `BidiSpan.find` and `resolveBlock` throw explicitly. But every application would then carry a view that compiles for every call and panics for some, with no reason an editor needs. D11's floor is what cm6 gives for every input Ferrum's types can express. The form of `destroy` is a decision about which inputs are expressible, and this one is taken for the person editing and the application, not to dodge a fixture.
- *The form must be decided now.* D16 delays a replacing change to the delta only when making it later breaks no API. Changing `&mut self` to `self` later would break every caller of `destroy`.

**Alternatives.**
- *`destroy(&mut self)` with cm6's results.* Lost: an API that lets a dead view be called, to reproduce crashes. Kept by it: about 211 fixtures compared after their `destroy` (a script over the committed fixtures, below), which record nothing an editor needs.
- *`destroy(&mut self)` with every call after it doing nothing and every query giving `None`.* This is an improvement over Q196's crashes. Lost: the guarantee comes from code rather than from the type. It also still needs a decision per query of what "nothing" returns, for calls nobody should make.
- *A `Drop` that runs `destroy`.* Lost: application code runs while a panic unwinds (D13, entry "S5 call 2 (1)").

**Confidence.** High on the observable decision. Medium-high on the form "by value". Call 13's ownership model could give deferred work handles that outlive the view, and then `destroy` consumes the owner while the handles find nothing. The rule "no call reaches a destroyed view, and deferred work does nothing" holds either way.

**Reopens.** An application that needs a destroyed view's state or plugins after `destroy` and cannot take them before. An ownership model in call 13 in which the view cannot be consumed: the observable rule above then binds the form that model gives.

**Expectations.** None.

**Binding text.** `docs/parity/ferrum-view/design.md` §2. `raw/decisions.jsonl` `view.cm6.048.d1`. Q88, Q152 and Q196 removed from `questions.md`.

**Checked against.**
- `mirrors/cm6/view/src/editorview.ts`, read: `:163` (`destroyed` is private: no mirrored package reads it, by a grep of `mirrors/cm6/*/src`), `:264-267`, `:360-363`, `:422`, `:617-620`, `:900-915`.
- `mirrors/cm6/view/CHANGELOG.md:2154`.
- The behaviors of the row, each found in `raw/behaviors.jsonl`.
- The count of fixtures with an op on a view after its `destroy`, by a script over the committed `fixtures/*.jsonl` (2026-12-30, before the *Combination ops* runs merged): 211, of which `render` 97, `view` 51, `tooltip` 25, `layer` 16, `extension` 13, `gutter` 5, `input` 4. Among those ops, `view.dispatch` occurs 118 times, `view.connected` 48 and `view.plugin` 11.

## 2026-12-30 · S5 call 3: D4 (1), the view's size, the window, line heights and coordinates; Q49, Q57, Q58, Q59, Q91, Q99, Q171

The consultant, at S5 call 3 (`question ferrum-view`).

**Question.** D4's first part: what the core asks a surface about the view's size, the window, line heights and coordinates, in which unit and with which numbers, and when. With it, seven questions the rows of `view`, `heights`, `decoration`, `extension` and `motion` left open:
- Q49: `Placeholder.coordsAt` returns the whole rectangle when the line height is `normal`.
- Q57: under printing, the pixel viewport's top is `+paddingTop`.
- Q58: for the editor's own scroller, the visible rectangle's bottom restarts from the window's height.
- Q59: a hidden editor's `measure` stores a new scale, padding and width, then drops their flags.
- Q91: cm6 uses two window rectangles.
- Q99: precise `posAtCoords` returns null on an empty line at the viewport's edge.
- Q171: which numbers a surface's answers may hold.

**Decision.** The contract's part 1 is `design.md` §3 (§3.1 what the contract is, §3.2 its fifteen questions, §3.3 the fake). D4 is the first iteration of a foundational decision, so it goes to the maintainer in the draft call 5 writes and call 6 completes. The decisions on the seven questions hold whatever shape the contract takes.
- *The contract.*
  - The core asks and the surface answers, synchronously, for what is drawn at the moment of the question.
  - The core keeps every piece of cm6 logic that reads geometry; the surface gives boxes, rectangles, sizes, scroll offsets and the few computed styles cm6 reads.
  - The unit is `f64` logical pixels in window coordinates.
  - Where cm6 `parseInt`s a computed style, the surface gives the number and the core truncates it.
  - Geometry notifications (resize, scroll, visibility, print, fonts) come from the surface. The core applies cm6's `DOMObserver` timing to them; their form is D8's (call 7).
- *Q171.* Every answer is finite. A size is at least 0, and 0 is valid. A coordinate or scroll offset has any sign. A rectangle has `right >= left` and `bottom >= top`. A value outside this domain is a broken precondition of the surface: the core panics with its own message where it first reads it. Such a value is no input a survivor's case may use. The scale is computed in the core by `getScale`. The survivor rows that rest on this answer keep their `equivalent`: row 202 of `raw/input-mutants.jsonl` (a rectangle never has a negative width or height) and row 97 of `raw/view-mutants.jsonl` (finite sides). Rows 7, 10 and 77 of `raw/view-mutants.jsonl` name Q171 as read and do not rest on it.
- *Q91.* The surface gives two window rectangles, the layout one and the visual one. A platform with no visual viewport gives the layout one twice. Each is used where cm6 uses it.
- *Q58.* The visible rectangle is the surface's answer, defined as cm6's `visiblePixelRange` gives it, including the rule for the editor's own scroller. The fake gives 296 for heights F0485 and F0486. No improvement row is opened, because nothing observable changes (see Why).
- *Q49.* The line height is a number the surface gives, truncated as `parseInt` truncates. cm6's `normal` case, which compares with NaN, has no counterpart: Ferrum cuts the rectangle there too. This is deviation `view.cm6.190.d1`, class (c); no fixture records the case.
- *Q57.* Reproduced: printing gives the pixel viewport a top of `+paddingTop`. The sign is also the cause of `view.imp.022`'s inverted viewport, so that row now names it, takes the patch "top `-paddingTop`" as its reference, and moves from candidate to scheduled for the improvement delta.
- *Q59.* Reproduced: the values are stored before the early return and the flags are dropped. Reporting them when the editor is shown is `view.imp.031`, scheduled. `view.ViewState.measure.B10` does not yet say the values are stored. The run *Hidden geometry* (plan, "Runs ordered") adds that to it, with a fixture that also shows whether the flags are lost.
- *Q99.* Reproduced: null on a zero-length block at the viewport's edge. Counting such a block as inside is `view.imp.032`, scheduled.
- *Other register rows.*
  - `view.imp.008` (compressing very tall documents): the core's coordinates are now `f64`, so the limit is the surface's. Its point of evaluation moves to the first surface crate's plan.
  - `view.imp.033` is a new candidate: estimating lines not yet drawn from the heights of drawn lines of the same style.

**Why.**
- *Why the core keeps the logic.* What makes Ferrum cm6's equal here is the logic that turns geometry into a viewport, a height map or a position: the 6-round measure, the scroll anchor, the scans of `posAtCoords`. If each surface answered "which position is at this point" with its own hit-testing, the results would depend on the surface, and the ported tests and fixtures could check only the fake's copy. Asking only what cm6 asks the browser keeps one implementation, the core's, under test. The cost falls on the surface: it answers rectangles of text ranges, which every text system computes (GPUI and `cosmic-text` both expose per-glyph positions; deduction from what those systems are for, not checked against their APIs, which call 7's `rust-researcher` run reads for input).
- *Why answers are synchronous.* cm6 converges in one frame by reading layout after each write. If answers arrived later, each of up to 6 rounds would be its own frame: lines appearing late and the scroll position jumping. The person editing would see that.
- *Why `f64` in logical pixels.* cm6's arithmetic is JavaScript's double. The fixtures hold fractions such as 22.390625 and 31.999998608885324, and parity of results needs the same arithmetic. Logical pixels are the unit of a theme's lengths (D7) and of every native toolkit's layout. Window coordinates are cm6's client coordinates, which the public API (`posAtCoords`, `coordsAtPos`) already speaks.
- *Q171.*
  - A browser's layout gives finite numbers and boxes of non-negative size. cm6's code compares these numbers, so a NaN takes whichever branch a false comparison takes. In Ferrum the numbers come from a surface written in Rust, and a NaN there is the surface's bug. If it were accepted silently it would spread through the height map and leave the person editing with an editor that draws nothing, with no message.
  - A panic at the first read names the bad answer. The entry point catches it (`design.md` §1.4), and the view keeps its state from before. Checking a number costs one comparison, and a measure reads tens of them.
  - The method review of 2026-12-27 already admitted 0, a scale other than 1 and a negative coordinate. This decision adds only what is excluded.
  - The `-1` and `-2` sentinels beside measured heights (`heightmap.ts:464-465`) cannot meet a measured height, because measured heights are at least 0.
- *Q91.*
  - cm6 takes the visual viewport for scrolling into view (`dom.ts:114-122`) and the layout viewport for the rest. Its CHANGELOG gives no reason (searched for `visualViewport` and `innerHeight`); the reason is an unverified deduction. On a mobile browser the visual viewport excludes what pinch zoom or an on-screen keyboard hides, so the cursor is scrolled into the part the person can see.
  - A single rectangle would lose that on a mobile surface (`ferrum-foundation.md` §7) and gain nothing on a desktop one, where the two are equal.
- *Q58.*
  - The rule applies only when the content is shorter than its scroller, so the whole document fits and the viewport covers every line. The difference shows only in `pixelViewport`, which is `@internal` (`editorview.ts:151-152`) and read by no mirrored package outside `view` (grep of `mirrors/cm6`), and in the fixtures that record it. `inView` is the same for both readings (296 or 71, against -4).
  - Defining the answer as cm6 gives it costs a surface one rule for its own scroller and keeps F0485 and F0486 as recorded.
  - Nobody would be served by a different number, so there is no improvement to record. No reason for the line could be tied to it: the CHANGELOG entry 6.32.0 is about the viewport's size, but the mirror holds no history linking it to this line.
- *Q49.* The `normal` case exists because a browser serializes a computed style as text, and `parseInt` of that text gives NaN. A native surface always has a line height as a number. D11 (c) admits a difference where cm6's result comes from computing with NaN. The difference is better for the person editing: the caret beside a tall placeholder is one line high, not as tall as the whole placeholder (probe `phNormal`: bottom 104). The truncation is kept because B2's fixtures record it (`phTall`: 4 + 22).
- *Q57 and `view.imp.022`.*
  - `visiblePixelRange` gives the content's top at `-paddingTop` (`viewstate.ts:35-36`). `fullPixelRange` gives `+paddingTop` in the same frame (`:45-49`), shifting the rectangle down by twice the padding and shortening it by the same amount.
  - With a large top padding, that shortened rectangle has negative height, which is `view.imp.022`'s inverted viewport and `TypeError` (F0638, F0639). One sign gives a rectangle as tall as the content in every case.
  - The floor is reproduced first, under D16, and the fix is local to print mode, so scheduling it at the delta carries little risk.
- *Q59.*
  - No class of D11 applies, so cm6's drop is the floor. The values are not lost; only their report is.
  - An application whose editors sit in tabs is the case where it shows. Plugins and layers redraw on `geometryChanged` (`extension.ts:494-502`), so they would stay drawn for the old padding when the tab comes back. That is worth an improvement.
  - The behavior's text must say the values are stored. Otherwise an implementer could check visibility first, and the result would pass every fixture while differing from cm6. That is a hidden error, and the improvement's reference run would then show no difference.
- *Q99.* The comparison at `cursor.ts:212` counts a zero-length block at an edge as outside by its arithmetic; the comment's aim is a block outside the viewport. The precise form is what the drop cursor calls (`dropcursor.ts:79`). Dragging text into an empty note shows no drop position in cm6, which a person writing notes meets. The change is local and breaks no API, so it waits for the delta (D16).
- *`view.imp.008`.* With the core in `f64`, the browser's fixed-point limit that `BigScaler` works around is gone from the core. A surface that draws in `f32` has a limit of its own (a deduction from `f32`'s 24-bit significand, not measured). The question can be added to the contract later with cm6's threshold as its default, which changes no caller.
- *`view.imp.033`.* The live preview of the first consumer draws headings larger. An estimate that ignores style makes the scrollbar move as lines are first drawn. The register keeps the opportunity. Its cost depends on what `ferrum-language` can say about a line's style, which is not known yet.

**Alternatives.**
- *The surface answers hit-tests and caret positions itself.* Lost: one tested implementation of cm6's scans. Every surface would carry its own `posAtCoords`, checked against nothing but its own tests.
- *The surface pushes a layout snapshot once per frame instead of answering questions.* Lost: cm6's rounds within a frame. The snapshot cannot hold the answers for what the core draws in the next round, so convergence would take several frames.
- *`f32` coordinates, as GPUI uses.* Lost: cm6's arithmetic. Fixtures record values `f32` cannot hold (22.390625 holds, 31.999998608885324 does not).
- *Q171, NaN admitted and computed as cm6 would.* Lost: a surface's bug would become an editor that draws nothing, with no message. No browser gives NaN, so no fixture shows such a case.
- *Q171, the domain stated but not checked.* Lost: the same silent failure, now in Ferrum's code.
- *Q91, one window rectangle.* Lost: scrolling the cursor clear of what an on-screen keyboard covers, on a mobile surface.
- *Q58, the plain geometric intersection.* Lost: F0485 and F0486 as recorded, for no gain anyone sees.
- *Q49, reproduce `normal` as an absent line height.* Lost: a caret as tall as the placeholder, kept only to imitate a browser's serialization.
- *Q57, Q59, Q99, fixed in the floor.* Lost: the floor shown equal to cm6, which D16's delta builds on.

**Confidence.** High on keeping the logic in the core, on synchronous answers and on `f64`; these follow from parity, and the fixtures depend on them. High on Q49, Q57, Q99 and Q171. Medium-high on Q91: the reason for the visual viewport is a deduction. Medium-high on Q58: no reason for cm6's line could be found, and the decision rests on its having no observable effect. Medium on Q59's loss of flags at the next measure, until the run's fixture shows it.

**Reopens.**
- The maintainer's answer to the D4 draft.
- A surface whose text system cannot give rectangles of a text range synchronously; call 7's `rust-researcher` run reads the native toolkits.
- *Hidden geometry*'s fixture, if it shows `geometryChanged` after the editor is shown: `view.imp.031` is then declined.
- For Q58, a consumer that reads the pixel viewport.

**Expectations.** None new. The scheduled rows are measured by their patches at the improvement delta.

**Binding text.**
- `docs/parity/ferrum-view/design.md` §3, which binds the implementation once the maintainer confirms D4.
- `raw/decisions.jsonl`: `view.cm6.190.d1`.
- `raw/improvements.jsonl`: `view.imp.008` (`when`, `note`), `view.imp.022` (`cm6`, `basis`, `behaviors`, `status`, `when`, `reference`, `note`), and `view.imp.031`, `view.imp.032`, `view.imp.033`.
- `docs/parity/ferrum-view/plan.md` "Runs ordered": *Hidden geometry*.
- `questions.md`: Q49, Q57, Q58, Q59, Q91, Q99 and Q171 removed.

**Checked against.**
- The rows of `raw/contracts.jsonl` of the five chunks, read whole (75 rows, four with `kept: false`). Each row's `corrected` field was checked against the mismatch rows of `raw/verify-1/verify-contracts-3.jsonl` and of `verify-contracts-4.jsonl` for `motion` (six rows). The four `contract` mismatches (`contracts:heights:1`, `contracts:view:1`, `contracts:extension:1`, `contracts:motion:3`) are corrected in the rows as read. The two `drop` mismatches are notes that leave their premises standing.
- `docs/parity/ferrum-view/oracle/cm6/metrics.json`.
- `mirrors/cm6/view/src/viewstate.ts`, read: `:11-49`, `:110-113`, `:266-386`, `:600-603`. `docview.ts:399-479`; `heightmap.ts:455-480`; `placeholder.ts:20-31`; `cursor.ts:205-215`; `dom.ts:110-133`, `:385-390`; `dropcursor.ts:76-81`; `tooltip.ts:677-681`; `extension.ts:494-502`; `editorview.ts:148-153`, `:220`, `:505-508`, `:626-628`.
- `mirrors/cm6/view/CHANGELOG.md`, by a grep for `visualViewport`, `innerHeight`, `print` and the 6.32.0 entry.
- The behaviors the rows name, each found in `raw/behaviors.jsonl` by a script.
- The fixtures, by a grep of `fixtures/*.jsonl` for a computed line height of `normal`: none.
- The run *Hidden geometry* follows the per-behavior generator rule of the card's "Fixtures" section (`cards/spec-auditor.md`). Its gate is `tools/spec_check.py` `main` with `--chunk heights`, the gate of call 1's runs. `python3 .claude/hooks/guard.py paths spec-auditor` on `raw/behaviors.jsonl`, `fixtures/heights.jsonl`, an `oracle/cm6/heights/` generator and `raw/positions.jsonl`: 0 outside.

## 2026-12-30 · S5 call 4 (1): D4 (2), layers, tooltips, panels, dialogs and gutters; Q76, Q153, Q197; Q198 placed

The consultant, at S5 call 4 (`question ferrum-view`).

**Question.** D4's second part: what the core asks a surface, and asks it to draw, for layers (the selection and the cursor among them), tooltips, panels, dialogs and gutters. With it, three questions:
- Q76: on Safari, an editor transformed after its first tooltip was placed keeps that tooltip fixed in viewport coordinates.
- Q153: nine contract fakes of `gutter` give the editor's size as the page slot's.
- Q197: a dialog's focus target is a CSS selector, and the DOM's rejection of one crashes the panel plugin.

Q60, Q61, Q62, Q66, Q94 and Q163, the six places where cm6's geometry in these extensions is worse than it could be, are the entry "S5 call 4 (2)". Q198, raised after the plan's table by the *Combination ops* run on `view` and `extension`, is about what a document read under a line separator shows, so it is placed with the replay rows of those ops, call 15, by the plan's rule for a later question.

**Decision.**
- *The contract's part 2* is `design.md` §3.4: nine more questions (16 to 24), what the core asks the surface to draw, what the surface reports, and when. It follows §3.1. The core keeps all the logic of markers, layer redraws, tooltip placement and hover, panels, dialogs, gutters and covered margins. The surface gives boxes, scroll offsets, a line's padding, the window's client area, and which drawn piece holds an event's target.
- *Layer coordinates.* Markers are drawn from the scroller's padding-box corner, scrolling with the content, in window pixels with the editor's scale applied. The surface does not scale them again; cm6's `LayerView.scale` does the same and is `DROP`.
- *Values a drawing property rejects* (a negative marker height or blink period) are the surface's to draw. WebKit's hiding of an empty layer is not the core's. The replayer's fake applies the browser's rules to what it records, so the fixtures stay whole.
- *The iOS flag* is a platform flag the surface gives. The core keeps `drawSelection`'s iOS branches.
- *Q76.* Every tooltip is placed by cm6's fixed path in window coordinates. The absolute path has no counterpart, and neither does its fallback for a transformed editor nor Safari's partial detection of it (`raw/decisions.jsonl` `view.cm6.217.d1`). The replay rows of call 15 compare where a tooltip is drawn, converting a recorded absolute placement back to window coordinates.
- *Q153.* The page's 600 by 400 slot does not size the editor. The editor is 600 px wide and as tall as its panels, content and padding unless a program sets its height. `design.md` §3.3's sentence, which call 3 wrote from the same phrase, is corrected; §3.1 and §3.2 are untouched. The orchestrator corrects the 24 contract rows that carry the phrase ("Runs ordered", *Editor size in the fakes*).
- *Q197.* The surface finds the focus target in the content it drew, with the selector language D7's form fixes (call 9). A selector that language does not accept, or that matches nothing, gives no target, and the dialog shows. cm6 instead crashes the panel plugin, which closes every panel; F0179, F0185 and F0187 of `gutter` are left out (`view.cm6.320.d1`).

**Why.**
- *Keeping the logic in the core* is the reason of `design.md` §3.1 again. Tooltip placement, the hover tests and the markers are where an editor's behavior lives: whether a tooltip flips, where a selection's edge falls. Each surface computing them would leave the ported fixtures checking only the fake.
- *Layer coordinates as cm6 draws them.* The markers' numbers are public: `RectangleMarker`'s getters, and the markers a client layer receives. They must equal cm6's, and `design.md` §3.1 already fixes their frame. What remains is where the surface puts the layer, and cm6's `.cm-layer` sits at the scroller's padding-box corner and scrolls with the content (`mirrors/cm6/view/src/theme.ts:98-102`, `layer.ts:228`). Saying so keeps Q163's result as recorded (F0297 to F0300). Fixing it is an improvement row, not a silent change of frame.
- *Rejected values.* A CSS engine drops a declaration whose length is negative and keeps the earlier one (F0031: a moved marker of height -1.5 keeps its height of 4 px). That is the browser's rule for an invalid style, not cm6's logic: cm6 sends the number. Call 2 decided the same for names a platform rejects. Making a native surface keep a stale height would copy a browser's error handling into every surface. Having the fake apply it keeps F0030 and F0031 compared whole, and that evidence is cm6's code: which writes it makes, with which values, and when it redraws. The same holds for WebKit's `display: none` on an empty layer (`layer.ts:288`, "Issue #1600, 1627, 1686", a rendering bug of one engine): no native surface draws anything for an empty layer.
- *The iOS flag.* An operating-system flag is a fact about the platform, which a surface knows, and D8 already gives the core the other operating-system flags. cm6's iOS branches leave the main selection to the platform's own selection handles. A native iOS surface that uses the platform's text interaction is the case they are for.
- *Q76.* The absolute path exists because a browser positions a fixed element against a transformed or containing ancestor rather than the window (`tooltip.ts:268-283`, the comments). iOS forces it because fixed positioning there is unreliable. A native surface draws tooltips in a layer of its window, where window coordinates are what the core computes. Nothing the person editing sees is lost: an absolute placement and a fixed one put the tooltip at the same place, which is why cm6 switches. Ferrum also drops Safari's error, where a tooltip stays drawn off its anchor. The inventory had already left `position` and `parent` out (`view.cm6.236`). What remained open was the fallback's behaviors, and they go with the path.
- *Comparing tooltip placements in window coordinates* keeps the evidence of about ninety tooltip fixtures that record an absolute placement (a script's count of tooltip fixtures whose output holds the word "absolute", 91, combination fixtures among them). Listing them all would drop that evidence for want of a coordinate conversion.
- *Q153.* The run of S4 item 4 measured it: the editor root was 0..108.78125 tall for "a\nb" with three panels (F0218), and the top group 0..19 for "a" with one panel (F0219). The `editorHeight` values the `heights` fixtures record without a theme run up to 4262 (a script over `fixtures/heights.jsonl`, 2026-12-30). A test writer who built a 600 by 400 editor from the old phrase would lay out gutters and panels in a box cm6 does not give. That is the hidden kind of error, and the fix is one sentence per row.
- *Q197, why the surface.* Under the contract rows already decided (`contracts:gutter:15`), the surface finds the forms inside an application's content. The content is the application's or the surface's drawn tree (Q29, call 10), not a structure the core reads. Finding the focus target in the same tree is the same kind of question. One selector language for themes and dialogs means every surface finds the same element, so the person editing gets one behavior.
- *Q197, why not reproduce the crash.* cm6's crash comes from the DOM's `querySelector`, on a value the core passes through. Reproducing it would cost every panel of the view for a malformed selector, and no mirrored caller passes a selector at all (Q197's grep: `focus: true` or none).

**Alternatives.**
- *The surface answers placement itself* (a tooltip "anchored to a position"). Lost: the tested placement rules (flip, clamp, overlap, height limit) and their fixtures.
- *Reproduce the absolute path, with a surface that reports a transformed ancestor.* Lost: nothing a native surface has, since it has no containing-block problem. It would be code kept for a browser's rule.
- *Leave out every fixture that records an absolute placement.* Lost: about ninety fixtures' evidence of placement, for a conversion the replayer can make.
- *Q197, the core matches the selector over a model of the content.* This needs the content to be a tree the core reads, which is call 10's decision. If call 10 makes it one, the lookup can move to the core with the same observable rule and no change to the API: `focus` stays a string or a boolean (D14).
- *Q197, reproduce the crash through a surface that reports a rejected selector.* Lost: every panel of the view, for a typo.
- *Q153, a fix run of the `gutter` and `heights` producers.* A `spec-auditor` would cost about 136,000 tokens for a text replacement the orchestrator, who writes `raw/contracts.jsonl` (`docs/workflow/specification.md` §7), makes exactly.

**Confidence.** High on keeping the logic in the core, on the layer frame and on Q153, which is measured. High on Q76: the path exists for a browser rule. Medium-high on comparing placements in window coordinates, until call 15 writes the conversion and finds whether every absolute record carries its frame. Medium-high on Q197: the surface placement is sound, but the selector language is call 9's, which may accept less than CSS.

**Reopens.**
- The maintainer's answer to the D4 draft.
- Call 10, if it makes an application's content a tree the core reads: Q197's lookup then moves to the core.
- Call 9, if the selector language it fixes cannot match the tags and attributes a dialog selector names (`input`, `[name=…]`). That is a capability below cm6's for an application that passes one; call 9 records it.
- A native platform whose text interaction on iOS draws no selection handles of its own: the iOS branches then need a surface flag apart from the platform.

**Expectations.** None new.

**Binding text.**
- `docs/parity/ferrum-view/design.md` §3.4, and the sentence on the slot in `design.md` §3.3.
- `raw/decisions.jsonl`: `view.cm6.217.d1`, `view.cm6.320.d1`.
- `docs/parity/ferrum-view/plan.md`: "Runs ordered", *Editor size in the fakes*; call 15's row (Q198).
- `questions.md`: Q76, Q153 and Q197 removed.

**Checked against.**
- The rows of `raw/contracts.jsonl` of `layer`, `tooltip` and `gutter`, read whole: 57 rows, two `kept: false`. The mismatch rows of `raw/verify-1/verify-contracts-4.jsonl` for those chunks were checked against each row's `corrected` field: `layer` 1, 4, 5, 10 and 23, `tooltip` 1, `gutter` 1 and 3 to 6 are corrected in the rows as read.
- `mirrors/cm6/view/src/layer.ts:43-61`, `:70-191`, `:218-300`; `draw-selection.ts:70-125`; `tooltip.ts:120-146`, `:166-252`, `:266-379`, `:400-404`; `dialog.ts` whole; `panel.ts:85-140`; `gutter.ts:132-175`, `:255-270`, `:340-360`; `theme.ts:45-53`, `:194-200`, `:245-250`.
- `tools/cm6/browser.ts:60-90`, the slot.
- The fixtures, by scripts over `fixtures/*.jsonl` (2026-12-30):
  - `layer` F0030 and F0031, the drawn styles of negative heights.
  - `gutter`'s string `focus` values: F0175, F0177, F0179, F0185, F0187, F0230. F0179, F0185 and F0187 record the `SyntaxError`.
  - `tooltip`: 91 fixtures whose output holds "absolute".
  - `heights`' `editorHeight` values without a theme.
- The exact phrases of the 24 contract rows, located by a script: each occurs once in each row named.
- `view.cm6.217.d1` and `view.cm6.320.d1` were checked by a script: their behaviors exist in `raw/behaviors.jsonl` and their fixtures in `fixtures/gutter.jsonl`. `tools/spec_check.py:861-867` reads the decision rows this way; `spec_check` itself was not run, since the orchestrator is running it on the chunks being merged.
- `tools/spec_check.py` was searched for a check of `raw/improvements.jsonl`: none.

## 2026-12-30 · S5 call 4 (2): where cm6's geometry in layers and gutters is worse than it could be; Q60, Q61, Q62, Q66, Q94, Q163

The consultant, at S5 call 4 (`question ferrum-view`), after the entry "S5 call 4 (1)", which binds these.

**Question.** Six places where the geometry of the selection layer, `scrollPastEnd` or the gutters gives a result worse than cm6 intends, each recorded by its behavior with fixtures or probes:
- Q60: the merge of two lines' pieces passes a client coordinate as a document height (`view.rectanglesForRange.B9`).
- Q61: a selection's edge at a block widget leaves out the top padding (`view.drawForWidget.B1`).
- Q62: a scaled editor mixes scaled and unscaled pixels (`view.rectanglesForRange.B3`, `view.scrollPastEnd.plugin.update.B1`).
- Q66: every piece's open edges use the first drawn line's padding (`view.rectanglesForRange.B3`).
- Q94: the gutters' covered margins follow the content's direction, not the gutters' side (`view.gutterView.provide.B2`).
- Q163: markers are measured from the scroller's border box and drawn inside its border (`view.getBase.B1`, `B2`).

Does Ferrum reproduce each one, and is the better result recorded?

**Decision.** Each is reproduced as its behavior states it. Under `design.md` §3.4 the surface's answers (questions 16 and 17, the layer frame) make the core's arithmetic give cm6's numbers, so no row changes. Each better result is a row of `raw/improvements.jsonl`:
- `view.imp.034` (Q60), `view.imp.035` (Q61), `view.imp.036` (Q62), `view.imp.038` (Q94) and `view.imp.039` (Q163): scheduled for the improvement delta, each with the patch of cm6 that is its reference.
- `view.imp.037` (Q66): a candidate, evaluated at the improvement delta once a rule for the full-width middle piece over lines of different padding is chosen.

**Why.**
- *Reproduce first.* None of the six falls in a class of D11. Each is cm6's arithmetic on numbers a browser gives, and Ferrum's types express every input. D16 makes a replacing improvement a delta on code shown equal to cm6. None of the six breaks an API when made later: four change one expression of cm6's code, and two (Q94, Q163) add an answer to the contract that a surface can default.
- *Why each is worth an improvement.* Each harms the person editing in a case the first consumer meets, or in a case cm6 itself says it intends to handle:
  - Q60: cm6's CHANGELOG states the merge's intent ("Get rid of gaps between selection elements", 0.19.40). The wrong unit defeats it in any scrolled editor where a block widget lies at the wrong height, and live preview's images and embeds are block widgets.
  - Q61: the same block widgets, with a band over the widget's last pixels and a piece of negative height.
  - Q62: an application that zooms its editor. cm6's 6.26.2 entry shows that it cares about the scaled case.
  - Q94: Hebrew or Arabic notes in a left-to-right application. The cursor can be scrolled under the gutter.
  - Q163: any theme with a border on the scroller. The selection is drawn beside its text.
- *Why Q66 is only a candidate.* The middle piece of a range is one rectangle over every line between the first and the last. Per-line padding has no single value for it, so the improvement needs a rule of its own: one piece per line, which changes how many markers a client layer receives, or the widest edges. That choice is not local and should be measured on real notes, which the first consumer's live preview gives.
- *The references run.* Each scheduled row names a patch of cm6 and the fixtures or probe cases it runs on, so the delta shows what changed and that nothing else did (D16).

**Alternatives.**
- *Fix them in the floor.* Lost: the floor shown equal to cm6, and with it the evidence that each improvement changed only what its row says.
- *Decline the rows whose cases are rare* (a scroller border, a scaled editor). Lost: the maintainer's rule that a better result is never passed over for imitation. Each costs one expression, and the delta measures it.
- *Make Q66 scheduled with "one piece per line".* Lost: a client layer's marker count would change on a guess about which rule reads best.

**Confidence.** High that each is reproduced as stated and that each row names a real harm. Medium-high on each reference patch. Two steps are deductions not yet run: the top border for Q163, and the unscaled sum for Q62. The reference runs show them, and a row whose run shows another result is corrected then.

**Reopens.** A reference run that changes a fixture outside its row's behaviors. The first consumer's line styles, for `view.imp.037`.

**Expectations.** None new. The scheduled rows are measured by their patches at the improvement delta.

**Binding text.** `raw/improvements.jsonl`: `view.imp.034` to `view.imp.039`. `questions.md`: Q60, Q61, Q62, Q66, Q94 and Q163 removed.

**Checked against.**
- The questions' sources, as each cites them and as read for the entry "S5 call 4 (1)":
  - `mirrors/cm6/view/src/layer.ts:85-191`; `gutter.ts:255-270`.
  - `editorview.ts:625-627`, `:643-649`; `cursor.ts:191`.
  - `scrollpastend.ts:8-16`; `viewstate.ts:120`, `:290`, `:329`.
  - `theme.ts:98-102`.
- The behaviors' texts: `view.rectanglesForRange.B3`, `B8`, `B9`, `B11`; `view.drawForWidget.B1`; `view.getBase.B1`, `B2`; `view.gutterView.provide.B2`; `view.scrollPastEnd.plugin.update.B1`. Each was read in `raw/behaviors.jsonl` and states cm6's result with the question's case.
- The fixtures `layer` F0103, F0104, F0303 and F0304, by a script: the piece of height -1.609375.
- The six rows were checked by a script: their behaviors exist in `raw/behaviors.jsonl`.

## 2026-12-30 · S5 call 5 (1): D4 (3), what the contract carries, the walk of `scrollRectIntoView`, character bounds; Q86, Q87, Q123, Q127, Q128

The consultant, at S5 call 5 (`question ferrum-view`).

**Question.** D4's third part: what the core asks a surface, and asks it to do, for drawing and input. With it:
- Q86, Q87 and Q128: what a contract row lists. A row marked `kept: false` for a reach whose dropped code stores data kept code reads (Q86, `InputState.ensureHandlers`); an order to the surface with nothing read back (Q87, the platform's selection); a measure that a dropped flush requests at every press, paste and key down (Q128), with three rows naming calls Ferrum does not make.
- Whether the core computes `scrollRectIntoView`'s walk between the containers a surface reports (`mirrors/cm6/view/src/dom.ts:221-232`), or each surface does; the plan's stage decisions hold finding the containers to be a surface's (M124).
- Q123 and Q127: how many rectangles a character-bounds answer has and in which unit, and what it gives for positions not drawn.
- E246 and E256, which this call reads.

**Decision.** The contract's part 3 is `design.md` §3.5: questions 25 to 31, what the core asks the surface to do, the walk, the character bounds.
- *What a row lists (Q86).* A row lists what kept code asks and every order whose effect someone can observe, also when nothing is read back. `kept: false` marks a reach whose every effect is the DOM path's own. A value that dropped code stores and kept code reads is computed by the core as cm6 computes it and specified by behaviors, not asked: the handler table `ensureHandlers` stores (`view.computeHandlers.B2`), the lengths and synced flag `CompositeTile.sync` writes. `contracts:view:14` stays as it is. Whether D8's entry points tell a surface, per event type, that the core can prevent its default (what a passive listener tells a browser) is call 7's form; an observer of a type with no handler cannot prevent the default, as under cm6's passive listener.
- *The platform's selection (Q87).* An order of the contract: the surface shows the state's main selection, with the head's association, as its platform's selection, where cm6's kept code calls `DocView.updateSelection` and would write, and puts the caret on the associated side at a wrap where `ViewState.measure` calls `enforceCursorAssoc`. The DOM mapping and the browser workarounds stay `DROP` in `raw/units.jsonl`, with their reasons; the rows of `view.cm6.014`, `.017`, `.046` and of `view.cm6.003` hold the order as they are.
- *A measure after an event (Q128).* The core requests a measure at each pointer press, each paste into a state that is not read-only, and each key down whose key code is not 229. The three rows that name pending-key and flush calls get a sentence saying the core asks none of them (*Contracts after call 5*, the plan's "Runs ordered").
- *The walk.* The core computes it: over the containers the surface reports from the content outward (question 25), each move, the rectangle moved by the scroll made and clipped to the container, `nearest` after a move made in full, the margins inside a container dropped, the end after a fixed or sticky container or the window. Finding the containers stays the surface's. `raw/units.jsonl`'s reason for `dom.ts:134` now says so.
- *Q123.* One rectangle per unit of the input method's request, in the unit its protocol counts (UTF-16 for `EditContext`, TSF and `NSTextInputClient`). Each unit gets the rectangle of the character it belongs to, so both units of an astral character get the character's.
- *Q127.* Reproduced: a position with no rectangle repeats the previous one or gives `(0, 0, 0, 0)`. A better answer for positions not drawn is `view.imp.042`, a candidate evaluated at the first surface crate's plan.
- *E246* (the S5 part): no question asked of the platform was found outside `raw/contracts.jsonl` in the rows of `render` and `input`. *E256* (the S5 part): of the `kept: false` rows of `render` and `input` and `contracts:view:14`, four reach code whose result kept code reads (`view:14` the handler table; `render:7` and `:22` the widget buffers; `render:14` and `:22` the lengths and synced flag); each such read is held by a kept row (`contracts:render:10`, `:11`, the row of `view.cm6.014` naming `DocView.updateInner`) or a behavior, so no question was hidden; the rule above says what such a row is.

**Why.**
- *Q86.* The contracts file is the input of what a surface must do (`docs/workflow/specification.md` §7). A test writer reads `kept: false` as "the fake needs nothing". That is true of a handler table: the core computes it and runs it, and a fake has nothing to answer. Making the row kept would ask a fake for a table it cannot give. The data is behavior, and its behaviors exist with fixtures.
- *Q87.* Without `drawSelection`, the selection and caret the person editing sees are the platform's own, written by `updateSelection`; an input method and a screen reader read the platform's selection too (D8). A surface not told when to place it shows a stale caret. That is observable with nothing read back, so the order belongs in the contract. Which nodes represent the position, and the equivalence test that avoids rewriting it, exist for the DOM (`forceSelection` is set for Chrome and IE quirks, `docview.ts:96`); a surface has its own.
- *Q128.* With no DOM change found, `DOMObserver.flush` requests a measure (`mirrors/cm6/view/src/domobserver.ts:412-414`). cm6's own EditContext mode, which D8's protocol is shaped after, takes that branch at every such event, since typing there mutates no DOM. The fixtures were recorded with it. Leaving it out would change when measure plugins run after a press with no transaction, for no gain; a measure that finds nothing changed costs one read of the geometry, and a press or key that changes something measures anyway.
- *The walk.* What it computes is an editor's behavior: an editor inside an application's scrolling pane (an outliner, notes embedded in a note) keeps the cursor in view and does not realign the outer pane once the inner one has shown it (`view.scrollRectIntoView.B9`, fixtures F0328 to F0330, F0338, F0339, F0358 to F0365). Each surface coding it would make that behavior depend on the surface and leave those fixtures checking only the fake. What each container is, and whether it can scroll, a browser computes from CSS; a native toolkit knows its own views, so that part is the surface's, and the fake keeps cm6's browser rules (B8) for the fixtures.
- *Q123.* An input method indexes the rectangles by its own unit; a list of another length would misplace every rectangle after the first multi-unit character. The three platform protocols the D8 decision names count UTF-16 units (`EditContext` by specification; TSF's ACP offsets and `NSRange` are UTF-16; a deduction from those APIs' documented units, which call 7's `rust-researcher` run reads). A position between two units of one character has no counterpart under D1, so cm6's value there is no floor; giving the character's rectangle is what an input method expects for each of its units. No fixture records a request over the second unit of an astral character (F1025's astral character lies outside its requests).
- *Q127.* No class of D11 covers it, and the result depends on what the person sees only when a composition runs across or outside the viewport, where cm6 scrolls the selection into view on most edits. What a native input method asks for off-screen text is not known, so the better answer waits for a surface where it can be observed.

**Alternatives.**
- *Q86, make such rows kept.* Lost: the meaning of `kept: false` as "the fake needs nothing"; a fake asked for data the core computes.
- *Q87, leave the platform's selection to each surface's own reading of the state.* Lost: the moments cm6 places it (after a redraw, at focus), which a caret shown by the platform needs.
- *Q128, request no measure.* Lost: cm6's timing on its EditContext path and the fixtures as recorded.
- *The walk, each surface's.* Lost: one tested implementation of B9's rules for nested scrolling.
- *Q123, one rectangle per byte or per character.* Lost: the platform's indexing; the reader D8 gives positions is for positions, while a list's length is what the platform counts.

**Confidence.** High on Q86's rule, Q87 and the walk. High on Q128, which keeps the recorded timing. Medium-high on Q123: the unit of each native protocol is a deduction until call 7's run reads them. High on Q127's floor.

**Reopens.** Call 7's run showing a native protocol that counts bounds in another unit (Q123). A surface toolkit that cannot report its scroll containers or set their offsets synchronously (the walk). A fixture in which the measure of Q128 changes an output when no change was dispatched.

**Expectations.** None new. E246 and E256 take partial results (the ledger).

**Binding text.** `docs/parity/ferrum-view/design.md` §3.5. `raw/units.jsonl`: the reason of `mirrors/cm6/view/src/dom.ts:134 scrollRectIntoView`. `raw/improvements.jsonl`: `view.imp.042`. `plan.md` "Runs ordered": *Contracts after call 5*. `questions.md`: Q86, Q87, Q123, Q127 and Q128 removed.

**Checked against.**
- The rows of `raw/contracts.jsonl` of `render` (22) and `input` (42), read whole, with `contracts:view:7` and `:14`. The mismatch rows of `raw/verify-1/verify-contracts-render.jsonl` (rows 3, 6, 8, 9, 10, 11, 13, 16, 22) and `verify-contracts-input.jsonl` (1, 3, 5, 6, 8, 19, 21, 28, 33, 37, 38), each corrected in its row as read.
- `mirrors/cm6/view/src/input.ts:95-145`, `:385-399`; `domobserver.ts:403-425`; `dom.ts:105-238`; `extension.ts:344-372`; `docview.ts:526-570`.
- `raw/units.jsonl`: the rows of `dom.ts:134`, `InputState.ensureHandlers`, `DocView.updateSelection`, `DocView.enforceCursorAssoc`, read by a script. `raw/behaviors.jsonl`: `view.scrollRectIntoView.B1` to `B9`, `view.computeHandlers.B2`, `view.InputState.runHandlers.B1`, `view.EditorView.measure.B15`, `view.ViewState.measure.B19`, `view.EditorView.focus.B1`, `view.EditContextManager.constructor.B6`, by a script.
- F1025 of `fixtures/input.jsonl`: its requests are 103..113 and 601..604, and its astral character is at 0..2.
- `tools/spec_check.py` has no check of `raw/improvements.jsonl` (call 4's search). *Contracts after call 5* edits `raw/contracts.jsonl`, which the orchestrator writes (`docs/workflow/specification.md` §7).

## 2026-12-30 · S5 call 5 (2): coordinates beside widgets, and a block wrapper's spacing; Q136, Q137, Q145, Q146, Q148

The consultant, at S5 call 5, after "(1)", which binds these.

**Question.**
- Q136, Q145: an inline replacement whose element wraps gives, at any offset after its start, its first client rectangle.
- Q137, Q146: coordinate resolution chooses among widget buffers and the line-end break, which Ferrum does not draw, and measures them.
- Q148: `measureVisibleLineHeights` gives a wrapper's top space to the first measured block when the wrapper starts before the viewport, and drops its bottom space when the viewport ends inside it.

**Decision.**
- *Q136, Q145.* Reproduced as `view.WidgetTile.coordsInWidget.render.B3` states. The caret at the element's end is `view.imp.040`, scheduled for the improvement delta.
- *Q137, Q146.* The core resolves over cm6's tree with its buffers and line-end break as zero-length leaves that are not drawn, so `resolveInline`'s and `onSameLine`'s choices are cm6's; where cm6 measures a buffer or a break, the core asks the surface for a caret box (questions 26 and 27 of `design.md` §3.5). The fake gives what the page gave. Passing over buffers for coordinates is `view.imp.041`, a candidate at the improvement delta.
- *Q148.* Reproduced: `view.DocView.measureVisibleLineHeights.render.B4` already states it with fixtures (`MV.fromInsideWrapper`, `MV.wrapperAtEnd`). Attributing the space at the viewport's edges otherwise is `view.imp.043`, a candidate whose reference run decides whether any line top differs.

**Why.**
- *Reproduce first.* None falls in a class of D11: each is cm6's logic on numbers a browser gives, for inputs Ferrum's types express. D16 makes a replacing improvement a delta on code shown equal to cm6, and none of these changes an API.
- *Why buffers stay as leaves.* They are zero-length children of cm6's tree, and their flags decide which leaf a position resolves to (`tile.ts:318-324`). Removing them changes which tile answers, beyond the measured box (case `I.wrapHiddenNoBuffers` gives another visual line). Kept as undrawn leaves, they cost the core a leaf kind and a surface one question, which any text system answers: a caret box at a widget's edge. The fake applies the page's box, as call 4's fake applies the browser's rules (`design.md` §3.4).
- *Why `view.imp.041` is a candidate.* The buffers exist so a browser's native caret has a place beside uneditable content (`tile.ts:492-494`); a surface that draws the caret from the core's coordinates does not need it, and live preview puts hidden replacements at wrap points often. But skipping them also changes `onSameLine` and the after-widget case, which no run has listed, so the reference run comes before the choice.
- *Why `view.imp.040` is scheduled.* For an offset after the start, the loop walks from the back and its stop condition ignores the height test the offset-0 arm has, so it always ends at the first rectangle (a deduction from the code's structure; no comment or CHANGELOG entry says it is meant). The harm is concrete for the first consumer: a long rendered link that wraps puts the caret on the wrong visual line.
- *Why `view.imp.043` is only a candidate.* The space is attributed to the next measured block; the total over the measured range looks right, and the lines above are measured when they enter the viewport (a deduction, not run). Whether a line's top moves while scrolling through a wrapper needs the run its reference names.

**Alternatives.**
- *Draw no buffers and resolve without them in the floor.* Lost: the floor equal to cm6 on `view.LineTile.resolveInline.render.B4`'s fixtures (F1042 to F1045 among them), with no evidence yet of every case it changes.
- *Ask the surface for a buffer element.* Lost: a browser workaround copied into every surface; a caret box at a widget's edge is the same answer in native terms.
- *Fix Q136 in the floor.* Lost: the floor shown equal to cm6, which D16's delta builds on.

**Confidence.** High on reproducing each. Medium-high on `view.imp.040`'s reference patch. Medium on whether `view.imp.041` and `.043` will be adopted, until their runs.

**Reopens.** A reference run that changes a fixture outside its row's behaviors. A surface that cannot give a caret box at a widget's edge.

**Expectations.** None new.

**Binding text.** `docs/parity/ferrum-view/design.md` §3.5 ("Coordinates beside widgets", questions 26, 27). `raw/improvements.jsonl`: `view.imp.040`, `.041`, `.043`. `questions.md`: Q136, Q137, Q145, Q146 and Q148 removed.

**Checked against.**
- `mirrors/cm6/view/src/tile.ts:300-345`, `:360-375`, `:450-468`; `buildtile.ts:103-110`, `:231-241`; `theme.ts:290-295`; `mirrors/cm6/view/CHANGELOG.md` 6.4.1.
- `raw/behaviors.jsonl`: `view.LineTile.resolveInline.render.B1` to `B6`, `view.WidgetTile.coordsInWidget.render.B1` to `B4`, `view.DocView.measureVisibleLineHeights.render.B1` to `B5`, read by a script with their fixtures; each row's behaviors exist with the item named.

## 2026-12-30 · S5 call 5 (3): the figures of calls 6 to 18, and what every call reads of this file

The consultant, at S5 call 5, as E319 asks once a call passes 1.3 of its figure.

**Question.** Call 4 came in at 1.38 of its figure (276,943 against 200,000, its ledger row), above the 1.3 of E319. Calls 1 to 3 came in at 1.20, 1.19 and 1.12. What figures calls 6 to 18 carry, and whether a cause of the overrun is one the plan can remove.

**Decision.**
- The figures of calls 6 to 18 are multiplied by 1.19, the median ratio of calls 1 to 4, and rounded to 10,000. S5's row now reads 4,660,000: calls 1 to 4 as measured (1,058,778), call 5 at its 250,000, calls 6 to 18 at their refit figures (3,350,000).
- The common list reads, of the S5 entries of this file, each heading with its **Decision.** and **Reopens.** paragraphs, by a command the plan gives, and an entry whole only where a question of the call bears on it.

**Why.**
- *The median, not the mean.* The rule refits on the median so that one run does not move a figure (M62). Call 4 compacted once at 271,072 tokens and read again what it had read, which a call with less to read does not repeat. The mean, 1.22, would price that into every later call.
- *A cause that grows.* The common list read every S5 entry whole. Those entries were 77,644 bytes after this call's three, growing about 15,000 bytes a call; at that rate call 18 would read about 270,000 bytes, about 117,000 tokens at 2.3 bytes a token, before its own subject. What binds a later call is already in `design.md`, in the rows of `raw/`, and in each entry's decision; the reasons and alternatives are read when the call's question touches the entry. The command printed 22,839 bytes for the nine entries at this call, measured in this call.
- *The cut and the factor together.* The cut removes growth that calls 1 to 4 had only partly paid, so the factor is not lowered for it: calls 1 to 3 read a short list and still came in near 1.17.

**Alternatives.**
- *The mean, 1.22.* Lost: a compaction priced into every call.
- *No cut.* Lost: a reading that grows with every call, to about 117,000 tokens at call 18 (a projection at the rate above).
- *A tool option in place of the command.* Equivalent; a command in the plan is enough for one stage's calls.

**Confidence.** Medium on the figures, as any refit on four calls. High that the cut loses no binding text.

**Reopens.** A later call above 1.3 of its refit figure. A decision of a later S5 call reopened for a reason written only in an earlier entry's **Why.** that the call did not read (E319's second clause).

**Expectations.** E319, partial result.

**Binding text.** `docs/parity/ferrum-view/plan.md`, "S5: the calls": "What every call reads", the figures of rows 6 to 18, the row "S5".

**Checked against.** The ledger rows of S5 calls 1 to 4 (`docs/progress/ledger.jsonl`, tokens 298,801, 237,602, 245,432 and 276,943). The plan's figures of rows 6 to 18, read before refitting. The command, run in this call on this file after the entries "(1)" and "(2)": 22,839 bytes and nine headings with a **Decision.** paragraph; the entries whole from "S5 (1)" on, 77,644 bytes (`wc -c`).

## 2026-12-30 · S5 call 6 (1): D4 (4), where bidi order is computed; Q96, Q100, Q165; `view.imp.013`

The consultant, at S5 call 6 (`question ferrum-view`).

**Question.** D4's last part (`docs/foundation/ferrum-foundation.md` §6): cm6 computes a line's bidi order itself (`mirrors/cm6/view/src/bidi.ts`) while the browser computes the order it displays; in Ferrum a surface's text system also computes one. Where is each order computed, and from what? With it: Q96 (the analysis departs from UAX #9 in rules and classes the candidate `view.imp.013` did not name), Q100 (an `auto` isolate holding one marked by CSS alone gets one direction from the analysis and another from the browser), Q165 (whether a span level below 0 is an input), and `view.imp.013` itself, a candidate whose point was this call.

**Decision.** `design.md` §3.6.
- *The core computes the order its logic reads*: `bidiSpans`, cm6's `computeOrder` with the facet's isolates and `textDirectionAt`, read by visual motion, `coordsAtPos`, `posAtCoords`, the selection layer and the hover side. The surface is never asked for an order or a level.
- *The surface computes the order it displays*, with its text system's UAX #9, per visual row after wrapping, from the text, the base direction it answers (question 3), and the isolates its drawn marks make as HTML and CSS make them (`dir`, `unicode-bidi: isolate`), with HTML's rule for `dir=auto`. D7's form (call 9) carries the `dir` attribute and the `direction` and `unicode-bidi` properties this needs.
- *Q96, Q100.* Reproduced: where cm6's analysis and the browser's display differ, the cursor disagrees with the text as in cm6. Q96's rules and classes are now named in `view.imp.013`. Q100: each order a fixture records is checked against its own producer, the spans against the core and `view.visualOrder` against the fake's display, which follows Chromium's rules, so F0103 is checked whole. One source for both is `view.imp.048`, a candidate at the first surface crate's plan.
- *`view.imp.013`* (the full UAX #9 in the analysis) goes from candidate to scheduled for the improvement delta, with the standard's test data and Chromium's displayed order as its reference.
- *Q165.* A level is unsigned and the level a cursor gives `find` is an `Option`: no span cm6 builds has a negative level, and the constructor is internal (D15). Mutant row 311 of `raw/motion-mutants.jsonl` is equivalent, as its text says it would be under this answer.

**Why.**
- *The core's order.* Cursor motion, caret placement and selection drawing are behavior the person editing meets on every surface; the foundation classes bidi ordering as behavioral parity (`ferrum-foundation.md` §2). Asking a surface would make them depend on its text system and its Unicode version, and the 35 fixtures of `view.EditorView.moveByChar.B11` and the rest of `motion` could only check the fake.
- *The surface's order.* What is displayed is laid out by the text system, which reorders after it wraps lines (UAX #9 L1, L2) and shapes each run; a native text system does both from the text, as the browser does for cm6. Driving the display from the core's levels would put cm6's reduced classes into what the person reads: Latin accents, Arabic presentation forms and astral right-to-left scripts typed as left-to-right (Q96, F0107). That is worse than cm6, whose display is the browser's full UAX #9. A text system that takes only a string can still be given isolates, by the characters U+2066 to U+2069 that UAX #9 defines them by (a fact of the standard, which is not mirrored).
- *The isolates of the display.* In cm6 they come from the drawn marks' markup, not from the facet; `@codemirror/language` gives the same marks to both, with `dir` and the class `cm-iso` (`mirrors/cm6/language/src/isolate.ts:125-127`, `mirrors/cm6/view/src/theme.ts:175-177`), and cm6 documents that an application must (`mirrors/cm6/view/src/editorview.ts:1125-1131`). Taking them from the facet instead would have the core evaluate the facet's function inputs for every drawn line at every redraw, more often than cm6 calls them (D14), and would change cm6's display for an application that marks an isolate in one place only. That is a change of the render model, weighed with the first surface (`view.imp.048`).
- *HTML's `dir=auto` rule over UAX #9's FSI rule.* It is what Chromium displayed in all 23 `view.visualOrder` reads, F0103 among them, so the fake can be checked whole. FSI's rule (skip every nested isolate) agrees with the analysis and is the better candidate, in `view.imp.048`.
- *`view.imp.013` scheduled.* With the display following UAX #9, the analysis is the side that differs, and every difference is a place where the caret is drawn away from the character it is at. Its reason in cm6 is bundle size (`bidi.ts:44-46`), which does not hold natively. It does not change the public API (spans keep `from`, `to`, `level`), so D16 places it in the delta on a floor shown equal, as D2's cluster rule was. Its reference runs: the standard's test data for plain lines, and isolates as UAX #9 defines them.

**Alternatives.**
- *The surface computes the order the core reads* (a contract question). Lost: motion the same on every surface, and the fixtures' check of it.
- *The surface displays in the core's order.* Lost: a display at cm6's level until the delta, for every line Q96 lists; and each surface would need to shape run by run.
- *The display isolates from the facet now.* Lost: D14's call counts, and cm6's display for applications that mark one place only; it stays possible through `view.imp.048`.
- *`view.imp.013` adopted in the design.* Lost: a floor shown equal before the change, which D16 asks for when the API does not depend on it.

**Confidence.** High on the split. High on the display's isolates following cm6's markup, which the 23 reads can show. Medium-high that native text systems display isolates marked by U+2066 to U+2069 and give rectangles across them; call 7's `rust-researcher` run reads it. High on Q165.

**Reopens.**
- The maintainer's answer to the D4 draft.
- Call 7's run showing a text system of the first surfaces that cannot display such isolates or report rectangles of a range across them.
- A fixture's `view.visualOrder` read that the fake cannot give by the rules of `design.md` §3.6.
- `view.imp.013`'s reference run changing a fixture outside its behaviors.

**Expectations.** None new.

**Binding text.** `docs/parity/ferrum-view/design.md` §3.6, and the pointers to it in §3 and §3.2. `raw/improvements.jsonl`: `view.imp.013` (scheduled, its `cm6`, `better`, `basis`, `when`, `reference`), `view.imp.048`. `plan.md`, the row of call 7: the text systems its run reads. The D4 draft, part 4. `questions.md`: Q96, Q100 and Q165 removed.

**Checked against.** `mirrors/cm6/view/src/bidi.ts` read whole; `extension.ts:297-340` (`getIsolatedRanges`, `resolveIsolates`); `editorview.ts:790-796`, `:839-870`, `:1125-1132`; `decoration.ts:20-34`; `theme.ts:175-177`; `mirrors/cm6/language/src/isolate.ts:79`, `:124-128`; `cursor.ts:60-100`; `layer.ts:171`; `tooltip.ts:684`. The 23 fixtures holding `view.visualOrder`, counted by a script over `fixtures/*.jsonl` (all in `motion`: F0042, F0045, F0069 to F0084, F0103 to F0107), and the op's header in `oracle/cm6/motion/interp.ts:89-92`. The rows `view.imp.004`, `.009`, `.013` and `view.cm6.044.d1` to `.d4`, read whole.

## 2026-12-30 · S5 call 6 (2): motion and isolates on mixed-direction lines; Q70, Q90, Q95, Q97, Q101, Q102, Q164, Q195

The consultant, at S5 call 6 (`question ferrum-view`).

**Question.** What Ferrum does where cm6's bidi motion and isolates give results that look unintended: visual motion that shuttles or cycles without reaching the line's end (Q95, Q102, Q195), and `moveByChar` with a predicate that never returns there (F0157 of `fixtures/motion.jsonl`, Q195's probe for `moveByGroup`); one call reading the first line's direction for the lines it crosses (Q97); the hover side compared across two units (Q70); isolate trees that depend on other inputs' marks (Q90, Q101); and a write of `processNeutrals` into an earlier isolate (Q164).

**Decision.** Every single call that returns gives cm6's result; each better result is a row of `raw/improvements.jsonl`.
- *Q95, Q102, Q195.* The shuttles and cycles are reproduced. Where cm6's `moveByChar` with a predicate does not return, the floor runs cm6's loop and F0157 is not run (`raw/decisions.jsonl` `view.cm6.028.d1`, D11 (a)). `view.imp.044`, scheduled for the improvement delta, makes every walk reach the line's end; the crate's first release tag waits for it. Q102: `ferrum-state`'s cap of a cursor's level at 6 (`state.cm6.074.d1`) stays the floor, and the improvement works in the view's lookup. Q95's out-of-order spans are `view.imp.013`'s.
- *Q97.* Reproduced; reading each line's direction is `view.imp.046`, scheduled.
- *Q70.* Reproduced; comparing in line offsets is `view.imp.045`, scheduled.
- *Q90, Q101.* `getIsolatedRanges` is cm6's, splits and merges included. Q101's deduction is refuted by its fixtures: the walk keeps each inner isolate inside its parent by splitting (F0221, F0229, F0232, F0240 of `fixtures/extension.jsonl`), which is the containment `emitSpans` relies on (`bidi.ts:116-117`). Isolates from each mark's own range is `view.imp.047`, a candidate at the delta.
- *Q164.* Reproduced, with `view.cm6.044.d3`'s state between analyses. `view.BidiSpan.B30` joins `view.imp.009`'s behaviors, whose bound on W5's read is expected to make the write unobservable.

**Why.**
- *The cycles.* `moveVisually` returns a cursor that `BidiSpan.find` places back in the span before it when two spans hold the index at the cursor's level (`bidi.ts:103`, `:438`, `:462`; Q195's probe, cases `order.*`), or when the cursor's level was capped (Q102, F0251, F0252). cm6's comment accepts unreachable positions (`bidi.ts:412-426`), not a walk that never ends. The person editing meets it on a line with two adjacent isolated nodes of one direction, which `@codemirror/language`'s isolates can make, where group motion freezes the editor (Q195).
- *Why the floor keeps the loop.* No rule can stop the loop only where cm6 never returns: a predicate is the application's code with state of its own (`moveBySubword`'s counters, `mirrors/cm6/commands/src/commands.ts:114-139`). A predicate that rejects after any number of laps returns in cm6, and a cut at any number would differ from it. The fix is in the walk, which changes results of calls that return (the shuttle), so it is an improvement and D16 places it after a floor shown equal. No person editing runs `ferrum-view` before its delta: no surface or application starts before the foundation is complete (`ferrum-foundation.md` §5). The release tag waits so that none is published with the loop.
- *Q97, Q70.* Each is a value read from the wrong place, with no reason in cm6's code or `CHANGELOG.md`, and each patch is one line that the harness can run.
- *Q90.* The split follows the nesting order of `RangeSet.spans`, the same order in which cm6's drawing splits marks into elements (`decoration.ts:22-26`), so in cm6 the display's isolates probably split alike (a deduction, not run). Whether a mark should be one isolate needs a rule for marks that cross, so it waits for a reference.

**Alternatives.**
- *A deviation that stops `moveByChar` after the walk revisits a cursor.* Lost: cm6's result for every predicate that rejects on a later lap, a difference no class of D11 allows.
- *`view.imp.044` adopted in the design.* Lost: the floor shown equal first; the shuttle's fixtures (`view.EditorView.moveByChar.B21`, F0247 to F0254) would need their reference before the code.
- *Reading each line's direction, or the hover in line offsets, now.* Lost: the same order of floor then delta, for a one-line change.

**Confidence.** High on reproducing each single call. Medium-high that one patch of the lookup makes every walk progress: Q95's cycle comes from spans out of visual order, and its reference run may need `view.imp.013`'s ordering with it, which its `when` allows. High on Q101's refutation for the shapes run; the containment for every input is a deduction from the code.

**Reopens.** `view.imp.044`'s reference run showing a walk that still does not reach the line's end. A consumer that runs `ferrum-view` before its improvement delta. A predicate in a mirrored package that a lap rule would have settled exactly.

**Expectations.** None new.

**Binding text.** `raw/decisions.jsonl` `view.cm6.028.d1`. `raw/improvements.jsonl`: `view.imp.009` (`behaviors`, `note`), `view.imp.044` to `view.imp.047`. `questions.md`: Q70, Q90, Q95, Q97, Q101, Q102, Q164 and Q195 removed.

**Checked against.** `mirrors/cm6/view/src/cursor.ts:76-110` (`moveByChar`, `byGroup`); `mirrors/cm6/commands/src/commands.ts:90-160` (`toGroupStart`, `moveBySubword`); `bidi.ts:98-113`, `:238-277`, `:427-463`; `extension.ts:300-321`. Fixture F0157 of `fixtures/motion.jsonl` read whole (`{"timeout": 3000}`, `moveByChar` with `fn.by` on Q95's line). The behaviors named, with their fixtures, from `raw/behaviors.jsonl`. `python3 tools/check_refs.py`: 0 findings. `tools/spec_check.py:864-870`, which reads the fixtures of a decision row as `<chunk>:<id>`.

## 2026-12-30 · S5 call 7 (1): a drag's goal column, click ranges in atoms, the `_any` key name, the tab-focus duration; Q1, Q106, Q118, Q160, Q169
Decided by the consultant, at S5 call 7.

**Question.** Four results of cm6 that look unintended or rest on JavaScript: a drag selection carries the range's assoc as its goal column (Q1, Q106, Q118; `mirrors/cm6/view/src/input.ts:686`); an undirectional click range moved out of atomic ranges is rebuilt with its original ends (Q1, Q106; `mirrors/cm6/view/src/cursor.ts:164-165`); a binding whose key is `_any` meets the slot of the `any` bindings (Q160; `mirrors/cm6/view/src/keymap.ts:116-118`); and the duration `setTabFocusMode` takes is a number D12 does not name (Q169; `mirrors/cm6/view/src/editorview.ts:976-977`).

**Decision.**
- *Q1, Q106, Q118.* Both call sites are reproduced (`raw/decisions.jsonl` `view.cm6.064.d2`, `view.cm6.070.d1`). Leaving the goal column out of a drag range is `view.imp.049`, and moving a click range's ends out of atoms is `view.imp.050`, both scheduled for the improvement delta.
- *Q160.* Reproduced: the `any` slot sits under the key name `_any` (`view.cm6.182.d2`). Keeping it apart is `view.imp.051`, declined.
- *Q169.* The duration is a `std::time::Duration`; a negative, NaN or infinite one has no Ferrum form, and a duration past the clock's range gives cm6's `Infinity` result (`view.cm6.051.d1`). Mutant row 328 of `raw/input-mutants.jsonl` keeps its `equivalent`.

**Why.**
- *The goal column.* The third parameter of `EditorSelection.range` is the goal column (`mirrors/cm6/state/src/selection.ts:208`); the argument is the range's assoc. Its effect is run, not deduced: after a drag ending at 8, ArrowDown goes to column 0 of the next line (probe `docs/parity/ferrum-view/oracle/cm6/input/probe-page-mouse.ts` case C.drag). D11 keeps it: it is a result for an input Ferrum's types express, and no class of D11 covers it. It is worse than cm6 means for the person editing, so the delta changes it on a floor shown equal. The row's reference only drops the argument; whether the range should take the pointer's assoc is not shown better and is not in it.
- *The atoms.* The function computes both moved ends and discards them only for undirectional ranges, which double and triple clicks make since `CHANGELOG.md` 6.44.0. Run: a double click beside an atom selects into it (C.style atomWordUndirectional). A live preview's hidden syntax and a note's hidden id are atomic ranges (`ferrum-foundation.md` §7), so the first consumer meets it.
- *`_any`.* Reproducing costs nothing: the slot is a map entry with that name. The improvement was weighed: only an application that writes key names from data meets it, no key event carries the name, and its better result is a binding that never runs. Nobody editing gains from it, so it is declined on that ground, not on fidelity.
- *The duration.* D12's reason reaches it though its list names positions and lengths: TypeScript is cm6's only guard, no mirrored caller passes such a number (`mirrors/cm6/commands/src/commands.ts:949`, `:957`), and its results are artifacts (`-Date.now()` gives the permanent mode by the absolute clock). A fractional duration is not an artifact, and `Duration` holds it. The row says how the deadline avoids an overflow, which D17's rule asks of arithmetic at a bound.

**Alternatives.**
- *A deviation fixing the drag or the atoms now.* Lost: D11 allows none for these, and D16 puts a replacement after a floor shown equal.
- *`f64` milliseconds for the duration, as cm6.* Lost: it would make NaN and negative durations inputs that the floor must reproduce, for no caller.
- *Extending D12's text to durations.* Not taken: one item has a duration parameter of this kind in this call; the row binds it, and D12 is widened when a second crate meets the case.

**Confidence.** High on reproducing and on the two improvements' direction; their reference runs decide which fixtures change. High on the duration.

**Reopens.** An application or mirrored package that binds `_any`. A second duration parameter in the foundation (D12's text then). A reference run of `view.imp.049` or `.050` that changes a fixture outside its behaviors.

**Expectations.** None new.

**Binding text.** `raw/decisions.jsonl` `view.cm6.064.d2`, `view.cm6.070.d1`, `view.cm6.182.d2`, `view.cm6.051.d1`. `raw/improvements.jsonl` `view.imp.049`, `view.imp.050`, `view.imp.051`. `questions.md`: Q1, Q106, Q118, Q160 and Q169 removed.

**Checked against.** `mirrors/cm6/view/src/input.ts:640-700` (`rangeForClick`, `getClickType`, `basicMouseSelection`); `mirrors/cm6/state/src/selection.ts:195-220`; `mirrors/cm6/view/src/cursor.ts:140-175`. The behaviors named, from `raw/behaviors.jsonl`. `tools/spec_check.py:864-870`: a decision row's `fixtures` are `<chunk>:<id>` that exist; these rows list none (reproduce and form).

## 2026-12-30 · S5 call 7 (2): composition, the text of an update, `editable`, the focus at a press; Q103, Q109, Q111, Q121, Q122, Q170, Q183
Decided by the consultant, at S5 call 7.

**Question.** Which of cm6's two composition paths Ferrum reproduces, the DOM path's observers or the `EditContext` handlers D8 shapes the protocol on (Q103), and with it the Chrome-on-Android branch of the DOM path's end (Q183); which range keeps a composition from being copied onto other cursors without a DOM composition node (Q109, Q121); whether a carriage return a text update sends stays inside a line (Q111); who stops text input while `editable` is false (Q122); what the surface does with another element's focus at a press on an editor that cannot take it (Q170).

**Decision.** `design.md` §4.1 to §4.4.
- *Q103, Q183.* The composition state follows the protocol's start and end as `EditContextManager`'s handlers set it. The DOM path's composition observers and the end by a key are `DROP` (`raw/units.jsonl`, five units; `raw/decisions.jsonl` `view.cm6.006.d1`). Q183's branch is in a `DROP` unit, so mutant row 776's `equivalent` holds.
- *Q109, Q121.* The line of the main head, cm6's EditContext result (`view.cm6.055.d3`). Narrowing to the marked text is `view.imp.052`, a candidate at the first surface crate's plan.
- *Q111.* Reproduced (`view.cm6.055.d4`). Splitting by the state's rule is `view.imp.053`, scheduled. webtest-domchange #23 is ported with the cursor at the insertion; #24 at the delta with the improvement's values.
- *Q122.* The core ignores the protocol while `editable` is false and tells the surface text input is off (`view.cm6.063.d1`).
- *Q170.* The core asks the surface to take the focus from what holds it outside the editor; the shadow-root case has no Ferrum form (`view.cm6.064.d3`).
- Runs ordered: *DOM composition*, *Input fix* and *Focus order* (`plan.md` "Runs ordered").

**Why.**
- *Q103.* D8 chose the `EditContext` shape because native input methods deliver replacements, and on that path cm6 itself skips the DOM observers (`input.ts:910`, `:928`). Each piece of the DOM path serves the browser's DOM: the cross-line deletion keeps a browser composing inside one text node from being interrupted (`CHANGELOG.md` at :1910-1912); the end time, pending flags, flushes and 50 ms check serve the DOM observer. Nothing is lost for the person editing: a native input method replaces the selection with its marked text itself, in one transaction. Keeping the DOM path's units `CORE` would have specified behaviors no surface can trigger. The fixtures that ran the DOM path get their list from a run, as Q182's did: reading found 1 fixture where a replay found 170 in `ferrum-state`.
- *Q109, Q121.* The line is what cm6's EditContext path gives (probe C28, focused and unfocused). The exclusion exists for the browser (the comment at `domchange.ts:257-260`), so a narrower range may be better on a native surface, but whether changes in the line keep a native composition alive is unknown until a surface runs, hence a candidate.
- *Q111.* D11: the protocol path's result is cm6's for an input Ferrum expresses. cm6's own DOM-path tests state the intended result for typed CRLF, which is the improvement's evidence; the change replaces a behavior, so it waits for the delta (D16).
- *Q122.* In cm6 the browser stops input, so the core never needed to. Under D8 the core owns semantics, and a surface that kept delivering would let typing change a non-editable document. Telling the surface keeps the platform's input method off, as detaching the `EditContext` does.
- *Q170.* The CHANGELOG entry states one intent for every editor that cannot take the focus; the shadow-root result is the DOM's retargeting. A native surface has no shadow roots, and `view.createShadow` has no Ferrum form.

**Alternatives.**
- *Q103: the DOM path's start and end, through the protocol.* Lost: a deletion transaction before every composition over lines that no native input method asks for, and timers for an observer that does not exist.
- *Q109: the marked range now.* Lost: a guess about native input methods' tolerance before any surface shows it.
- *Q122: the surface alone stops input.* Lost: one behavior on every surface, shown headlessly (D8's reason).
- *Q170: the surface decides.* Lost: an observable order cm6's code gives, specified nowhere.

**Confidence.** High on Q103, Q122 and Q170. High on reproducing Q109 and Q111; medium that `view.imp.052` will hold on native input methods.

**Reopens.** A cm6 composition test whose result depends on the DOM path rather than on what the change does (D8's reopen). The *DOM composition* run listing a fixture whose output a kept behavior alone explains. A native input method that changes text outside its marked range during a composition.

**Expectations.** None new.

**Binding text.** `design.md` §4.1 to §4.4. `raw/units.jsonl`: `input.ts:908`, `:926`, `:68`, `:72`, `:75` `DROP`; the reasons of `input.ts:143` and `:617`. `raw/decisions.jsonl` `view.cm6.006.d1`, `view.cm6.055.d3`, `view.cm6.055.d4`, `view.cm6.063.d1`, `view.cm6.064.d3`. `raw/improvements.jsonl` `view.imp.052`, `view.imp.053`. `plan.md` "Runs ordered": *DOM composition*, *Input fix*, *Focus order*. `questions.md`: Q103, Q109, Q111, Q121, Q122, Q170 and Q183 removed.

**Checked against.** `mirrors/cm6/view/src/input.ts:140-160`, `:905-990`; `mirrors/cm6/view/src/domobserver.ts:550-760`; `mirrors/cm6/view/src/domchange.ts:179-290`; `mirrors/cm6/view/src/docview.ts:590-616`. `tools/chunk_checks.py` docstring (lines 12-60): a unit disposed `DROP` leaves the chunk's scope, and a behavior that then names no entry is printed, not failed, which is why *Input fix* removes those behaviors. `tools/oracle_patch.py` `differ` (its `tools/README.md` row): a patch of `cm6/<package>/src/…`, the fixtures whose output changes printed and written with `--write`. The `contracts:input:19` index computed by a script over `raw/contracts.jsonl` in file order. Fixtures F1093, F1094 named from Q170's text; the test rows of webtest-domchange #23 and #24 read from `raw/tests.jsonl`.

## 2026-12-30 · S5 call 7 (3): what a press cm6 leaves unprevented does; input-q13
Decided by the consultant, at S5 call 7.

**Question.** S4 decided that the effects the browser gives a press cm6 leaves unprevented are in scope (input-q13, entry "S4 matchers" of this file): a `select` transaction at the press before cm6's `select.pointer`, the drag of a selection, the primary-selection paste. Who gives each, the core or the surface?

**Decision.** `design.md` §4.5. The selection at the press is the core's, with one rule for every platform: a cursor at `posAtCoords` of the press, with Shift a range from the shown selection's anchor or from 0 when none is shown, user event the selection origin or `select`, except for a single primary click on a shown selection. The drag's session and threshold are the surface's, its events the core's handlers. The primary selection and its paste at a middle press are the surface's. The focus is asked by the core (§4.4). `raw/decisions.jsonl` `view.cm6.064.d4`. Transient extension from position 0 is reproduced and its removal is `view.imp.054`, scheduled for the improvement delta. *Input fix* gets a fourth item: the rule written as a behavior of `handlers.mousedown`, checked against each fixture.

**Why.**
- In cm6 the browser holds a selection of its own, which moves on a press and which cm6 reads back. A native surface holds none: it shows the state's selection (§3.5, Q87) and its platform does not move it on a press. So the result exists only if the core computes it; a surface could only do so by emulating Chrome, once per platform.
- The rule is stated in terms Ferrum has: whether the platform shows a selection (question 29, which the fake answers "none" without focus), the press's point and modifiers, the selection origin. The fixtures were read for this: F0204, F0205, F0264, F0265 (Shift, `select` from 0), F0221, F0234, F0281, F0294 (an add-range press on a single range, `select` cursor), F0240, F0300 (no selection shown, `select` cursor), F0315 to F0318 (buttons 1 and 2, `select.pointer` cursor), F0322 (a press within 2000 ms of a touch, `select` cursor); and case `C.inSelection` (a press on a shown selection: no transaction). That every recorded output follows from the rule is not yet shown by a run: *Input fix* item (iv) checks each fixture, and the replayer checks it again.
- The drag goes to the surface because its session is the platform's (it can leave the application) and its threshold a platform convention; what it does to the document is cm6's handlers, already `CORE`.
- The primary selection is a convention of X11 and Wayland that Chrome gives, outside cm6 (F0316's note).
- `view.imp.054`: the range from 0 is the browser's choice on a page with no selection, visible for the length of a press and delivered to listeners; cm6's own gesture discards it at the release. Removing it changes a behavior, so it waits for the delta (D16).

**Alternatives.**
- *The surface gives the selection at the press.* Lost: every surface emulates Chrome, with no fixture to hold it to, since the replayer drives the core.
- *No counterpart: the browser's, not cm6's.* Lost: a transaction the person editing sees and listeners receive, dropped in silence, which S4's decision ruled out.
- *Fix the improvement now.* Lost: D16's order (floor first, improvements at the delta with reference values).

**Confidence.** High on the split. Medium that the rule as written gives every recorded output: the press's position comes from the core's hit test, Chrome's from its own, and a fixture where they differ is a finding of *Input fix* or of the replayer.

**Reopens.** A fixture the rule does not give. A platform whose native text views move a selection on a press in a way its users expect from every editor (a surface's run shows it).

**Expectations.** None new.

**Binding text.** `design.md` §4.5. `raw/decisions.jsonl` `view.cm6.064.d4`. `raw/improvements.jsonl` `view.imp.054`. `plan.md` "Runs ordered", *Input fix* item (iv).

**Checked against.** `mirrors/cm6/view/src/input.ts:375-509` (`MouseSelection`, `isInPrimarySelection`), `:612-641` (`handlers.mousedown`). The outputs of F0204, F0205, F0221, F0234, F0240, F0264, F0265, F0281, F0294, F0300, F0315 to F0318 and F0322 printed from `fixtures/input.jsonl` by a script reading `case`, `note` and the log of each `C.extend`, `C.multiple`, `C.inSelection.noDomRange`, `C.buttons` and `C.touch` fixture. The behaviors `view.isInPrimarySelection.B2`, `view.handlers.mousedown.B1`, `B4`, `view.handlers.dragstart.B2` read from `raw/behaviors.jsonl`. `spec_check.py --chunk input` is the gate of *Input fix*, which runs it before it reports.

## 2026-12-30 · S5 call 7 (4): the flags of `browser.ts`, the Mac rule of key names, the list from the `compositionend` replay; Q89, Q182
Decided by the consultant, at S5 call 7.

**Question.** How Ferrum's replayer gives the flags `browser.set` sets in `render` (engine flags, before the view exists) and in `input` (`mac` and `android`, after it exists), and which value kept code reads for a dropped engine flag. On iOS, which answer the core's `keyName` reads, since cm6's keymap counts iOS as `mac` and w3c-keyname's own test does not (Q89). Where the 14 fixtures of the `compositionend` replay go (Q182).

**Decision.** `design.md` §4.6 and §4.7.
- Kept code reads every dropped engine flag at Chrome's value; `TextTile.coordsIn` takes the empty-range branch.
- The surface gives the operating system once, at the view's creation; the core derives cm6's flags and its module-load values from it.
- *Q89.* The same answer says whether key names follow w3c-keyname's Mac rule: true on macOS and iPadOS, false on an iPhone and elsewhere (`raw/decisions.jsonl` `view.cm6.182.d3`).
- The replay of `browser.set`: in `render`, the op is ignored and the fixtures it changes come from the *Engine flags* run (ordered, `plan.md` "Runs ordered"); in `input`, the platform is given at creation, which holds for F1171 to F1174.
- *Q182.* `design.md` §4.7 opens the list of what the replay does not take from cm6's record, with the 14 fixtures replayed against `oracle/q182/fixtures.jsonl`.

**Why.**
- *Engine flags.* Question 14 of the contract is Chrome's `getClientRects`, and the oracle is Chrome, so Chrome's branch is the one whose answers the contract defines and the fixtures check. The other engines' branches exist because their DOM ranges gave no rectangle for an empty range (the comment at `tile.ts:414`); a native text system gives a caret position for one (the `rust-researcher` run of this call: Apple's documentation of `firstRectForCharacterRange:actualRange:`, `cosmic-text` 0.19.0's `cursor_position`, GPUI's `position_for_index`).
- *Operating system at creation.* The flags in `input` are read at an event (`mirrors/cm6/view/src/domobserver.ts:606`), so giving them earlier changes nothing when no step reads one before the op; the four fixtures' programs were read for this. Allowing a change after creation would describe no platform.
- *Q89.* w3c-keyname's rule compensates key values that ignore Shift while Cmd is held (its comment at `index.js:102`), and cm6 applies it exactly where `navigator.platform` holds `Mac`: macOS and iPadOS, not an iPhone. Giving it as part of the device's answer reproduces F0186, F0189 and F0190 and cm6 on iPads. Reading `mac` instead would apply the rule on iPhones; reading "macOS" alone would drop it on iPads, where hardware keyboards are common. What iOS really puts in `event.key` for Cmd+Shift+letter is not verified (Q89's text), so the floor is cm6's split.
- *Q182.* The decision of 2026-12-27 (entry "Q181 and Q182") placed the list in `design.md` from a replay; the replay gives the outputs cm6 has without the work-around, so the fixtures stay in the replay against those outputs, which tests more than leaving them out.

**Alternatives.**
- *Engine flags: the surface says which branch.* Lost: a choice that changes geometry per surface, checked by no fixture.
- *Engine flags: list every `browser.set` fixture as having no counterpart.* Lost: the fixtures with `gecko` true take Chrome's branch in `coordsIn` and may give Chrome's output; the run tells which.
- *Q89: `keyName` reads `mac`.* Lost: F0189's result on iPhones.
- *Q89: the surface declares whether its own key values ignore Shift.* Lost: cm6's result depends on the device, not on how the surface translates keys; a surface translating correctly would still get cm6's shift-table result on macOS.
- *Q182: list the 14 as having no counterpart.* Lost: a check of what Ferrum gives on those inputs, whose reference already exists.

**Confidence.** High on the engine flags and the replay rules. Medium-high on Q89: the split is cm6's, but which devices a surface counts as following the Mac rule is defined by Safari's platform string, which a later iPadOS could change.

**Reopens.** A kept read of an engine flag whose Chrome branch needs an answer the contract lacks. The *Engine flags* run changing a fixture of `gecko` that names a behavior of `coordsIn`'s branch (the reasoning would then be wrong about where `gecko` is read). A real iOS or iPadOS run showing `event.key` values that make cm6's split give a binding the person editing did not press.

**Expectations.** None new.

**Binding text.** `design.md` §4.6, §4.7. `raw/decisions.jsonl` `view.cm6.182.d3`. `plan.md` "Runs ordered", *Engine flags*. `questions.md`: Q89 removed.

**Checked against.** `mirrors/cm6/view/src/tile.ts:409-426`; `mirrors/cm6/view/src/browser.ts` units in `raw/units.jsonl` (lines 7 to 18 of the file: the engine flags `DROP`, `ios` and the top level `CONTRACT`); `mirrors/cm6/view/src/keymap.ts:79`; `mirrors/cm6/view/src/draw-selection.ts:7`; `mirrors/marijn/w3c-keyname/index.js:83`; `mirrors/cm6/view/src/domobserver.ts:600-612`. The `browser.set` ops of `fixtures/render.jsonl` and `fixtures/input.jsonl` counted by a script: in `render` 4 with `chrome` false, 24 with `safari` true, 22 with `gecko` true, all before `view.create`; in `input` 4, after it (F1171 to F1174), whose step lists were printed. `tools/oracle_patch.py` docstring (lines 12-17, 109-111, 127-128): `differ` patches `oracle/cm6/<chunk>/` files and writes outputs with `--write`. The handler of `browser.set` at `oracle/cm6/render/interp.ts:1094`. `oracle/q182/fixtures.jsonl` read for its 14 ids and their behaviors.

## 2026-12-30 · S5 call 7 (5): D8's Rust form: entry points, events, the text-input protocol; `view.imp.002`; §3.6 against the first surfaces
Decided by the consultant, at S5 call 7.

**Question.** D8's Rust form: the entry points through which a surface hands the core its events and what they return, the form of an event, and the text-input protocol checked against the native input-method interfaces of macOS, Windows and Linux. Whether the core tells a surface which defaults it may prevent (call 5's question under Q86). The evaluation of `view.imp.002`. Whether §3.6 holds against the text systems of the first surfaces (call 6's **Reopens**).

**Decision.** `design.md` §4.8 and §4.9.
- One entry point per kept event type and per protocol call, returning whether the default is prevented and §1.4's panic payload; orders go through §3's.
- The core tells the surface which event types have handlers, and tells it again when the table is recomputed.
- Events carry the fields kept code reads, in a browser's values: W3C `key` and `keyCode` for keys, the click count from the platform.
- The protocol keeps cm6's window around the head, with offsets in UTF-16 code units of the window's text, read through D13's reader.
- What the surface delivers: updates, replacements with no selection, composition start and end, format ranges, bounds requests. What the core asks: the window's text, selection and bounds, at cm6's moments.
- `view.imp.002` stays a candidate and becomes the first surface crate's, decided there on a measurement (`raw/improvements.jsonl`).
- §3.6 holds. What GPUI lacks is listed for the first surface crate (§4.9).

**Why.**
- *The protocol's shape.* The `rust-researcher` run read the platforms (its notes are this call's working files; the sources it cites are public). Every platform delivers what `EditContext` delivers: a replacement and a marked range (`NSTextInputClient` `insertText:replacementRange:` and `setMarkedText:selectedRange:replacementRange:`; TSF `SetText`; IMM32 `WM_IME_COMPOSITION`; Wayland `preedit_string`, `commit_string`, `delete_surrounding_text`; Android `setComposingText`, `commitText`, `replaceText`). Each needs the editor to answer or push text and geometry (macOS and TSF query synchronously; Wayland and Android take pushed state). So D8's choice holds, and each platform's difference is a translation the surface does within the window.
- *UTF-16 offsets.* macOS, TSF, IMM32, Android, iOS and GPUI's `InputHandler` count UTF-16 code units; only Wayland and winit count bytes. One conversion in the core, through the reader D13 already requires for "an input method's UTF-16 range", is safer than one in each surface. The window bounds the conversion's cost: at most cm6's 30,000 positions.
- *cm6's window.* `EditContextManager` keeps it because a platform's input context need not hold a large document (the comment at `domobserver.ts:561-563`). Wayland caps surrounding text at 4000 bytes, so the reason holds natively. Its moves are observable to input methods, so they are cm6's.
- *W3C key values.* Every keymap written for cm6 (`Mod-Shift-z`) and `keyName`'s rules read them, so a keymap means the same on every surface. Native toolkits give other forms (GPUI's `Keystroke` the printed key with no code; winit's `logical_key`), so the translation, which a browser does on each platform, becomes the surface's. A shared translation helper is a candidate for the surfaces' plans, not the core's.
- *Passive types.* cm6 registers a type with no handler as passive so the browser can scroll at once (`input.ts:128-139`). A native surface gains the same: it need not hold a touch scroll for the core.
- *`view.imp.002`.* AccessKit answers every query from the tree pushed to it, with text as `TextRun` nodes (consumer `text.rs`; macOS and Windows adapters). So the whole document reaches a screen reader only as nodes the surface pushes, and the core already exposes what that needs (D8: the state's document and selection). Whether pushing a whole large document costs too much is unmeasured: adding a run resends its parent's children, and a query by position walks the runs before it. The decision belongs where the measurement can be made.
- *§3.6.* Its reopening condition was a first surface whose text system does not display an isolate marked by U+2066 to U+2069 or cannot give a range's rectangles across one. cosmic-text 0.19.0 does both. The run's probe shows the isolate reordered and drawn invisibly, levels 0, 2, 1, per-row reordering after wrapping, and disjoint spans per row from `LayoutRun::highlight`. GPUI's own wrapping, after shaping and without per-row reordering, does not meet §3.6's requirement. That is a gap of the toolkit for the surface to close, the same work a browser does for cm6, not a reason to move the display order into the core. CoreText's and DirectWrite's handling of isolates is not verified.

**Alternatives.**
- *Byte offsets in the protocol.* Lost: a conversion in the surface of every platform the run read but Wayland, each a place for an error inside a surrogate pair.
- *The whole document as the protocol's text.* Lost: cm6's window, observable to input methods, and a cost per keystroke on large documents.
- *Physical key codes, with the core mapping layouts.* Lost: the platform's layout knowledge, and the meaning of every cm6 keymap.
- *`view.imp.002` scheduled now.* Lost: a cost to the native-performance goal that no one has measured.

**Confidence.** High on the protocol's shape and unit. Several platform details are the researcher's recall, not documents: macOS's use of `replacementRange` outside the marked text, TSF's composition sink and display attributes, and iOS. A surface's run can correct them without changing the core's form. Medium on `view.imp.002`'s placement until the measurement.

**Reopens.** A platform whose input method needs text outside cm6's window to work (a surface's run). A platform whose events cannot be translated to W3C key values without losing a binding the person can press. AccessKit gaining text fetched by range on demand, which would make `view.imp.002` cheap.

**Expectations.** None new.

**Binding text.** `design.md` §4.8, §4.9, and its header (D8's form no longer listed as to be written). `raw/improvements.jsonl` `view.imp.002`.

**Checked against.** `mirrors/cm6/view/src/domobserver.ts:552-760` (`CxVp`, `EditContextManager`: the window, `textupdate`, `textformatupdate`, `compositionstart`, `compositionend`, `updateSelectionBounds` at :676; no `updateControlBounds` call exists); `mirrors/cm6/view/src/input.ts:128-139` (`ensureHandlers`), `:661-668` (`getClickType`), `:956-976` (`beforeinput`), the handler and observer names at :578-956. `.claude/rules/decisions.md` D1, D8, D13, as read. The `rust-researcher` report of this call (GPUI at rev `ae352876787d`: `platform.rs:2591`, `window.rs:3917-4031`, `events.rs:780-826`, `linux/wayland/client.rs:715-750`, `text_system/line_layout.rs:489-491`; cosmic-text probe output; AccessKit `lib.rs:2357`, `:3212-3233`; the wayland-protocols XML; the Apple, Microsoft and Android pages it cites).

## 2026-12-30 · Q193 reopened: the browser runner waits for two rendering frames after each input

The consultant, at the interval review of the method before S5 call 8.

**Question.** S5 (1) decided for Q193 that the runner stays as it is, since no committed fixture had varied. Three programs of `tooltip`'s and `gutter`'s combination generators at a fresh seed do vary.

**Decision.** The runner waits two of the browser's rendering frames after each input or resize before the program goes on. Every committed program with such an op (1,602) gives its recorded output, so no fixture changes. S5 (1)'s rule for a generator stands: a shape of program found varying is not drawn. The reasons, the runs and the cost are in `docs/decisions/method.md` "2026-12-30 · The interval review before S5 call 8", point 12.

**Alternatives.** S5 (1)'s, to leave the runner alone: it lost to the evidence it named, and to conformance's fresh seeds, which would meet such programs by the tens.

**Confidence.** High.

**Reopens.** A program that varies with the wait in place.

**Binding text.** `tools/cm6/browser.ts` (`Page.perform`).

## 2026-12-30 · D4 confirmed

*Decided by the consultant, confirmed by the maintainer without remarks (their words, as the orchestrator recorded them: `dev/maintainer/instructions/2026-12-30-d4-confirmacao.md`, 683d9cdf). Written at S5 call 8.*

**Question.** The first iteration of D4: who computes what the editor derives from geometry, what a surface must answer, and where bidi order is computed. It was drafted at S5 calls 5 and 6 for the maintainer (`dev/maintainer/drafts/d4-layout-contract.md`, in git at 3a7bf87e).

**Decision.** `docs/parity/ferrum-view/design.md` §3.1 to §3.6, as the draft presented them, now bind the implementation.
- The core keeps all of cm6's logic that reads geometry. A surface answers the 31 questions, synchronously, in `f64` logical pixels in window coordinates, and carries out the orders §3 lists.
- The core computes the bidi order its logic reads, with cm6's analysis until `view.imp.013`. The surface orders the text it displays with its text system's UAX #9.

**Why.** The reasoning is in the entries of the calls that wrote each part: "S5 call 3", "S5 call 4 (1)", "S5 call 5 (1)" and "S5 call 6 (1)". The draft gave it to the maintainer in terms of their goals: parity shown once and equal on every surface, an API that surfaces can rely on, and a frame that converges before it is shown.

**What the approval covers.** The text of §3 at 3a7bf87e. A comparison of that section at 3a7bf87e and at this commit's parent finds no difference in its text. a71afbaf (call 7 (5)), whose subject names §3.6, checked §3.6 against the first surfaces' text systems and changed no line of it: what GPUI lacks is `design.md` §4.9. Its run also settled the one point the draft left to call 7, the unit an input method counts character bounds in: UTF-16 on macOS, TSF, IMM32, Android and iOS, bytes only on Wayland and in winit (call 7 (5)). So the answer the maintainer read holds.

**Alternatives.** As the draft gave them, none asked for by the maintainer: each surface computing the logic itself; asynchronous answers; `f32`; the surface computing the cursor's bidi order; the display following the core's order; a CSS engine in the core (kept as a later possibility, `ferrum-foundation.md` §7).

**Confidence.** As the draft: high on the division, on synchronous answers in `f64` and on the split of bidi; high now on the input method's unit. Medium-high that every native text system takes isolates as the core gives them: cosmic-text does by a run, CoreText and DirectWrite are not verified.

**Reopens.** A real surface that cannot answer synchronously without missing a frame. A platform that does not report its scroll containers. The **Reopens** of the four entries named above, except the maintainer's answer, which this is.

**Binding text.** `design.md` §3, its opening sentence as the draft wrote it. `.claude/rules/decisions.md` D4, which the draft did not announce: a short row that names the contract and points to §3, since the rows D7 and D8 and later annotations cite the id there. `ferrum-foundation.md` §6 D4. `plan.md` "Decisions this stage takes, and when". The draft is deleted.

**Checked against.** `docs/parity/ferrum-view/design.md` at 3a7bf87e and at ee99d71d, the text from "## 3." to "## 4." extracted and compared with `diff`: one trailing blank line differs. `git show a71afbaf -- docs/parity/ferrum-view/design.md`: hunks in the header, §4.8 and §4.9 only. The plan's paragraph changed here records the decision and writes no step.

## 2026-12-30 · S5 call 8 (1): the contract rows and mutant rows call 7's `DROP`s left behind; what extensions hear of a composition; Q201

Decided by the consultant, at S5 call 8. Q202 is raised, for call 13.

**Question.** Call 7 disposed cm6's DOM composition observers `DROP` (Q103). Four contract rows of `input` still treat them as kept code, and 37 mutant rows name as their killer a fixture that goes with them. What do those rows say now, and is anything a kept reader needs lost with the observers?

**Decision.**
- *Contract rows.* `contracts:input:4` asks the protocol for a composition's start and end and each event for its type. `contracts:input:41`, whose only unit was a dropped observer, becomes the `kept: false` row of the kept units that reach the dropped observers (`InputState.keydown`, `computeHandlers`). Rows 3 and 37 no longer say that a key ends a composition. The text is a script the orchestrator runs (*Composition contracts*, `plan.md` "Runs ordered").
- *Mutant rows.* The rows of the two dropped units leave `raw/input-mutants.jsonl`. The rows on kept units whose fixture goes are run again, and each survivor is settled by the survivor rules (*Input fix*, (v)).
- *`view.cm6.006.d1`* names the kept behaviors that state the composition's state, in place of the eight that go.
- *Extensions hear a composition.* Observers and handlers an extension gives for `compositionstart`, `compositionupdate` and `compositionend` run from the protocol on every surface (`design.md` §4.1, `view.cm6.053.d2`). *Input fix* (vi) writes the behavior.
- *`tools/spec_mutants.py`.* A row's id now names its site, not its place in the generated list.

**Why.**
- *Row 41 keeps its place.* Verification outcomes and other rows name contract rows by position, so none is removed. The two reaches the check misses are both the dropped observers', and one `kept: false` row says what they do and which of their values kept code reads.
- *Extensions.* Q103 followed cm6's EditContext path, where cm6's own observers return at once. A probe shows that on that path no extension hears a composition either, while on the DOM path, which every desktop browser uses, each one does. `@codemirror/autocomplete` relies on it: it holds back while a composition runs and opens its list 20 ms after the end if the cursor moved. A desktop Ferrum that copied the EditContext path here would give the person typing Japanese or Chinese less than cm6 gives on the desktop, which is below the floor. The protocol already carries the start and the end, so the cost is one call each. `compositionupdate` has no reader in the mirrored packages, but an application may have one, and the text update during a composition is the same moment.
- *Mutant rows.* A `killed` row says that a check forbids the defect. With its fixture gone it says so falsely, and nothing checked that. Rows on dropped units describe code Ferrum does not have.
- *The tool.* Ids were positions in the list generated from the chunk's scope. With two units out of scope, 55 of the 805 mutants generated for `input` stood at another site than the committed row of the same id. `--ids … --write` would have written outcomes onto wrong rows, and `--standing`, about to run, would have tried wrong mutants, without a word. The other nine chunks are aligned.

**Alternatives.**
- *Remove row 41.* Lost: it renumbers row 42 and leaves the two reaches to be added to rows 37 and 38, whose subjects are others.
- *Keep the 37 `killed` rows with a note.* Lost: 16 are on code Ferrum ports, and their proof would rest on nothing.
- *Follow the EditContext path for extensions too.* Lost: autocompletion during a composition falls below cm6's desktop.
- *Let an extension read `EditorView::composing` instead of the events.* Lost: it cannot see the end without an update, and none comes at the end of a composition.

**Confidence.** High on the rows and the tool (each run). High that the start and the end must be heard. Medium-high on `compositionupdate`'s moment, before the update applies: that is the probe's order on Chrome.

**Reopens.** A mutant row on kept code that survives and whose defect changes a composition the protocol can deliver: its case is then owed. A surface whose input method reports no end to a composition.

**Binding text.** `design.md` §4.1. `raw/decisions.jsonl` `view.cm6.006.d1` (`behaviors`), `view.cm6.053.d2`. `docs/parity/ferrum-view/oracle/q201/rows.py`. `plan.md` "Runs ordered" (*Composition contracts*; *Input fix* (v), (vi)), row 13 of "S5: the calls" (Q202). `tools/spec_mutants.py` and its row of `tools/README.md`. `questions.md`: Q201 removed, Q202 added.

**Checked against.** `tools/chunk_checks.py` `contracts_check`, run on the script's output in a copy: no failure for `input`, 33 reaches, none without a `via`. `tools/spec_mutants.py` `check`, run on the committed rows (no row's fixture gone, every chunk) and on a copy without the 42 fixtures (37 rows listed). The ids of all ten chunks compared with the generated mutants by `file`, `line`, `symbol`, `kind`, `op`. `docs/parity/ferrum-view/oracle/cm6/input/probe-composition-handlers.mts`, run on 2026-12-30: linux logs `compositionstart`, `compositionupdate` before each update and `compositionend`, android logs none. `mirrors/cm6/view/src/input.ts:108-149`, `:230-246`, `:300-322`, `:908-949`; `mirrors/cm6/view/src/domobserver.ts:656-671`; `mirrors/cm6/autocomplete/src/view.ts:114-118`, `:215-226`. Run after the commit: the 18 mutants on kept units, on the fixtures that stay (1,588 run). 17 are killed by another fixture. The last, 292 (`mirrors/cm6/view/src/input.ts:104`, the Safari branch taken: an empty listener), ran past its limit at F0280 while another run rebuilt its copy; alone on F0280 and its eight neighbours it survives, which its skeleton note expects ("No observable editor result"). Its committed kill was by F0077, one of the fixtures that go; why was not traced. *Input fix* (v) runs it again and settles it. `spec_mutants.py --rescope` on a copy removes 32 rows, and `--ids 837` after it runs the site the committed row 837 names.

## 2026-12-30 · S5 call 8 (2): `input`'s behaviors: the default insert, paste, the rectangle, a drop onto itself; the unit of compared lengths; values a thread shares

Decided by the consultant, at S5 call 8. Settles Q105, Q107, Q108, Q110, Q112, Q114, Q115, Q116, Q117, Q119, Q120 and Q126.

**Question.** In twelve places the input code of cm6 gives a result that looks unintended, or one that depends on the unit lengths are counted in or on state shared by a whole page. What does Ferrum do in each, now and later?

**Decision.** The floor is cm6's result in every one, and each place where the person editing can be served better has a row in the register.
- *Q110, the other cursors after a correction.* Reproduced: they keep their old offsets, counted in cm6's unit, and one left past the end makes the update fail (`view.cm6.055.d6`). Mapping them is `view.imp.055`, scheduled.
- *Q114, text at an atomic range's edge.* Reproduced as `view.applyDefaultInsert.B1` states it: the cursor has no side, given in Rust as `SelectionSpec::Single`, whose documentation already says that the side is dropped. The probe showed more: the other cursors disappear. `view.imp.056`, scheduled, keeps them and the side.
- *Q115 and Q116, lengths compared.* The two comparisons of `applyDefaultInsert`, and the limit of 2000 with the offset mode of the rectangular selection, count UTF-16 code units (`design.md` §4.10, `view.cm6.055.d5`, `view.cm6.215.d2`). What the offset mode selects was decided in Q18 (`view.cm6.215.d1`; `view.imp.011` replaces it), and Q116 brings no new evidence against it.
- *Q105, a point past a line's end.* Reproduced. `view.imp.060`, scheduled, counts the column from the line's end.
- *Q107 and Q119, paste under a line separator.* Reproduced: D2 already holds a line with a line feed in it as given. `view.imp.057`, scheduled, makes a copy of several lines paste line-wise under any separator. Splitting pasted text at every kind of line break is `view.imp.058`, a candidate.
- *Q108 and Q120, the last line-wise copy.* One value per thread, held as the pending key prefix is (`design.md` §4.10, `view.cm6.057.d1`); D6's row now names both. A mark on the clipboard is `view.imp.059`, a candidate.
- *Q126, a drop onto itself.* Reproduced; it comes from the change set's mapping. `view.imp.061`, scheduled, keeps the text selected.
- *Q112 and Q117, the iOS scroll correction.* The core orders a correction alike on every platform. A surface that must defer it draws the sum of what is pending (`design.md` §3.2, question 11; `view.cm6.054.d1`).

**Why.**
- *Compared lengths.* D1 counts bytes because a position indexes a string. A length compared with a limit or with another length indexes nothing: it chooses a result, and a person writing Chinese would get another result than cm6's from the same gesture. A Chinese paragraph of 700 characters is 2100 bytes long, so an Alt-drag over it would leave the column mode, which works, for the offset mode, which selects wrong lines. Q5 decided the 4096 limit of bidi lines the same way.
- *Stale offsets.* Keeping the old byte offset would be worse than cm6 in a common case. When an accent menu replaces "e" by "é" the UTF-16 length does not change, so in cm6 the second cursor stays right (probe); the byte length does change, so in Ferrum it would move, or fall inside a character and fail.
- *Why not map them now.* D16 makes an improvement on code already shown equal to cm6, and mapping later breaks no caller. The floor costs a few lines that the delta removes.
- *Per thread.* cm6 has one value per page, which has one thread. Two panes of one window share it, as they must for a line copied in one to be pasted as a line in the other.
- *The scroll correction.* The person's need is that the text does not move while heights above it are corrected. cm6's slip shows only when two corrections meet within 300 ms in iOS Safari, in code that works around that browser; asking a native surface to copy it would ask for a jump.

**Alternatives.**
- *Count the compared lengths in bytes, one unit everywhere.* Lost: simpler to state, but results differ from cm6's on all text that is not ASCII, silently.
- *Adopt `view.imp.055` in the design.* Lost by D16's order, narrowly: its patch is one line and the floor it replaces is a defect.
- *One line-wise copy per process, as the clipboard is.* Lost: views of two threads, and tests that run at once, would change each other's.
- *One per view.* Lost: copying a line in one pane and pasting it in another stops working.
- *Split pasted text at every line break now.* Lost for the moment: the separator's documentation promises that only the exact one is used, and the case for the person depends on whether the first consumer sets a separator at all.

**Confidence.** High on what cm6 does (fixtures and probes). High on the unit of compared lengths. High on the per-thread values. Medium-high on the scroll correction's sum: it is derived from the need, and no iOS page was run.

**Reopens.** A surface that runs views of one window on several threads. A first consumer that sets a line separator (`view.imp.058` is then decided at once). A platform where a surface cannot draw the content displaced.

**Not asked by the questions.** The loss of the other cursors at an atomic edge and the lost correction when a cursor stands at the document's end are findings of this call's probe. No fixture that names `view.applyDefaultInsert.B10` records the throw, and of the comparisons of lengths only F0606 and F0660 are known to part bytes from UTF-16 units (Q115; the other fixtures were not searched for it). *Input lengths* (`plan.md` "Runs ordered") writes a fixture for each.

**Binding text.** `design.md` §3.2 (question 11) and §4.10. `.claude/rules/decisions.md` D6. `raw/decisions.jsonl` `view.cm6.054.d1`, `view.cm6.055.d5`, `view.cm6.055.d6`, `view.cm6.057.d1`, `view.cm6.215.d2`. `raw/improvements.jsonl` `view.imp.055` to `view.imp.061`. `plan.md` "Runs ordered" (*Input lengths*). `questions.md`: the twelve removed.

**Checked against.** `docs/parity/ferrum-view/oracle/cm6/input/probe-call8.ts`, run on 2026-12-30: "teh" replaced by "the best" with cursors 3 and 6 gives 8 and 6; "tehh" by "the" with a cursor at the end gives `RangeError: Selection points outside of document` and an unchanged document; "e" by "é" leaves the second cursor at 7; the atomic insert leaves one cursor of two; the drag between two wrapped line ends gives columns 26. The outputs of F0424, F0436, F0606, F0916 in `docs/parity/ferrum-view/fixtures/input.jsonl`. `crates/ferrum-state/src/selection.rs` `SelectionSpec`. `mirrors/cm6/view/src/domchange.ts:217-287`, `mirrors/cm6/view/src/input.ts:197-230`, `:540-575`, `:737-757`, `:817-870`, `mirrors/cm6/view/src/rectangular-selection.ts:8-50`. The run's items use the chunk's generators under `docs/parity/ferrum-view/oracle/cm6/input/` and pass `python3 tools/spec_check.py ferrum-view --chunk input`.

## 2026-12-30 · S5 call 9 (1): D7's Rust form: what a theme can say, which rule wins, who works out a look

Decided by the consultant, at S5 call 9. Carries out D7, confirmed by the maintainer on 2026-12-19.

**Question.** D7 makes a theme a list of rules from selectors to properties in a typed form, applied by every surface. Which properties, which selectors, which rule wins when two set the same property, and does each surface work that out or does `ferrum-view`?

**Decision.** `design.md` §5.
- *A theme* keeps cm6's shape: selectors with `&`, `&light` and `&dark`, nested rules, `!important`. A theme written for cm6 is copied rule by rule.
- *The properties* are 88, one per single property of CSS under its CSS name, with typed values. The shorthands (`padding`, `border`) are functions that expand to them.
- *The selectors* are classes, element names, attributes, the pointer and focus states, the place among siblings, `:not` and `:is`, `::before`, `::after` and `::selection`, joined by a space or `>`.
- *Which rule wins* is CSS's order: `!important`, then the more specific selector, then the later rule.
- *One function of `ferrum-view`* works out a piece's look from the rules, and every surface calls it. The core's own logic never does.
- *A `style` attribute* stays a string, and one public reader turns it into the same typed declarations.
- *Element names* (`strong`, `del`, `code` as a mark's `tagName`) have the look HTML gives them, below every theme.
- *What a theme cannot say*: its own animations, CSS variables, `:has`, style sheets as text.

**Why.**
- *The set comes from use.* A command lists the 19 places where cm6's packages define styles, and a check compares them, the fixtures' themes and the `style` attributes with the tables of §5.2: nothing they write is outside both. The few things left out arrange a browser (a hint for its layout, a scroll it must not move).
- *Order alone would be wrong for cm6's own themes.* style-mod emits a nested rule before its parent, so a pressed button's rule comes before the plain button's and wins only because it is more specific. On random trees built from the selectors of cm6's themes, "the later rule wins" gave a wrong result for 77 to 91 values of about 15,000 (three seeds): the pressed button, a selection match inside a search match, the selected line of the lint panel. With the three keys, none differed from Chromium, and none did on 7,758 to 9,590 values of random selectors.
- *One function.* If each surface resolved rules, two surfaces would show one theme differently, and each would be written and tested again. In the crate it has one implementation and one reference, and the replayer's fake uses it, which the fixtures need: hundreds of them give a line a larger font through a theme.
- *Singles, not shorthands.* `border` and `border-left-color` overlap; expanded, a rule is resolved property by property, as CSS defines it.
- *The reader.* Themes are typed, but cm6's API gives `style` attributes as text, and cm6's own code writes them: the crosshair's cursor, the space after the last line, the wavy underline an input method asks for. Without one reader each surface would write its own.
- *Element names.* `Decoration.mark({tagName: "strong"})` is bold in cm6 because the browser makes it so. Without the default look, an extension that relies on it would show nothing.

**Where this departs from what the maintainer confirmed.** The draft of D7 rejected "a CSS engine in the core" and named three things in it: which rule wins, how specific a selector is, and the computed style. Its point 4 left to this call where the function that applies the rules lives, and said that the winner would be recorded from cm6 in the browser. That recording is the run above, and it shows that the first two are needed: without them cm6's own themes come out wrong. So `ferrum-view` now has a small part of what the draft rejected: the order of rules, the inheritance of text properties, and sizes in pixels. The draft's three reasons do not hold against this part. It is not large (three keys and one selector language, not a style sheet reader, a layout or animations); its behavior is the browser's and not an invention of Ferrum's, since each result is compared with Chromium; and the surface still measures. It stays out of the core's logic, as D7 requires. The draft's condition for going back to the maintainer (themes that need selectors no simple format expresses) did not occur, so this is decided here, and the maintainer is told. The draft also expected every rule that only arranges boxes to be dropped, `display: flex` of the scroller among them. Those rules stay as data, because §3.4 rests on them (the stacking of layers under the gutters) and because themes change them; only what no surface can use is dropped. A CSS reader for theme files stays possible later (`docs/foundation/ferrum-foundation.md` §7), built on these parts.

**Alternatives.**
- *Each surface interprets the rules.* Lost: the same theme would look different on each, and nothing would check any of them.
- *Order alone, or themes flattened to one level.* Lost: wrong for cm6's own themes, by the run above, and every ported theme would need its rules rewritten.
- *Named slots (`selection`, `gutter`, `keyword`) in place of selectors.* Simpler to write. Lost: extensions style their own classes, and one places a rule by context (`&.cm-focused > …`); D7 keeps classes open.
- *Properties as strings, as in cm6.* Lost: D7 chose a typed form, and a misspelled property would be found by eye.
- *Panic on a selector outside the language.* Lost: a browser never fails on one. The module lists what it dropped, which the author can see and a browser does not show.
- *A property set of what a text editor strictly needs.* Lost: panels, tooltips and gutters are styled by the same themes, and `theme-one-dark` could not be ported whole.

**Confidence.** High on which rule wins and on the selectors: measured against Chromium. High on the set for cm6's packages. Medium-high on the computed values (inheritance, `em`, the reader), which rest on CSS's rules and on the facts read by `facts.html`, until *Theme resolution* gives them fixtures. Medium on `caret-animation` as the name for the blink: CSS has it, no theme of cm6 writes it.

**Reopens.** A question of the *Theme resolution* run. The first consumer needing a property or selector left out (added without breaking a caller). A measurement showing that resolving a look costs a frame its time (call 14 decides what is kept).

**Not asked by the question.** In a browser a selector that is no CSS drops its whole rule; Ferrum drops the selector and lists it, since it cannot tell such a selector from one it does not support. The winner for `::selection` was read for one case only; the run's first item covers it.

**Binding text.** `design.md` §5 and its opening paragraph. `docs/foundation/ferrum-foundation.md` §6 (D7) and §7, which named cascade and specificity as part of what is not adopted. `plan.md` "Runs ordered" (*Theme resolution*), and rows 10 and 14 of "S5: the calls". Evidence: `docs/parity/ferrum-view/oracle/d7/`.

**Checked against.** `docs/parity/ferrum-view/oracle/d7/runs.txt`, the outputs of `cascade.mjs` (seeds 1 to 3), `coverage.py` and `facts.html` on 2026-12-30: "differing from Chromium: 0" on 14,794, 15,598 and 15,039 values of the themes and on 7,758, 8,502 and 9,590 of random selectors; "order alone differs" 85, 77 and 91; "in neither table: none". The op the run extends is `view.computed` of `docs/parity/ferrum-view/oracle/cm6/render/interp.ts`; `python3 .claude/hooks/guard.py paths spec-auditor` found none of the paths it writes outside; its item is `view.cm6.052`, which owns `view.EditorView.mountStyles.B1` to `B6`; `rng` is `tools/cm6/oracle-lib.ts`'s, which `spec_check --chunk render` regenerates.

## 2026-12-30 · S5 call 9 (2): the blink period, a layer's classes and stacking, theme names, and whose themes an editor shows

Decided by the consultant, at S5 call 9, on the form of "· S5 call 9 (1)". Settles Q65, Q125, Q130, Q141, Q142, Q149, Q186 and Q187.

**Question.** In eight places what cm6 does with styles is decided by the page around it: the browser's CSS parser, a style sheet the whole document shares, a counter the whole page shares, a DOM node a client can write to. Ferrum has none of these. What does it do in each?

**Decision.**
- *Q65, a negative or NaN blink period.* The period is a `Duration`, so neither can be written (`view.cm6.300.d1`). Zero stops the blinking, as in cm6.
- *Q125, the crosshair's style given twice.* The attribute holds the combined string, repeats included, as in cm6. The reader of `style` text makes one declaration of the two (`view.cm6.216.d1`).
- *Q130, `&` under `@media`.* The floor is cm6's result: the rule is kept and never applies. `StyleModule::unsupported()` lists it, so its author sees it. `view.imp.062`, scheduled, makes `&` mean the editor there too.
- *Q141, several classes for a layer.* They work, as for a gutter or a dialog (`view.cm6.307.d1`, extended).
- *Q142, theme class names.* cm6's form, unique in the process; the number is not promised (`view.cm6.016.d1`).
- *Q149, a base theme that reaches other editors.* It does not. Each editor shows the themes of its own configuration, and one taken out stops applying (`view.cm6.077.d1`).
- *Q186, a tooltip container with stale theme classes.* A slip of cm6 that only the `parent` option reaches. That option is `DROP`, so Ferrum has nothing to reproduce or improve.
- *Q187, a client's z-index on a layer.* No client writes it. The core computes the stacking (`view.cm6.196.d1`). What a client may do with the container's children is Q63's, at call 10.

**Why.**
- *Who the rule serves.* In a window with two panes, one with a search extension and one without, a person expects each to look as it is configured. In cm6 the second pane takes the first one's default look, and keeps it after the extension is gone. No comment or changelog entry presents this as wanted: it follows from a sheet that style-mod only adds to. Every base theme of the mirrored packages is included by the extension that uses it, so none relies on reaching another editor.
- *Why these are not improvement rows.* D16 schedules a change to cm6's logic after the floor is proven. Q149's effect is not in cm6's logic: the facet, its order and the classes are the editor's own, and the page's sheet, which is not ported, does the rest. Reproducing it would mean building a list shared by all editors for the sake of the defect. Q130 differs: the rule comes from `buildTheme`, which is ported, so it waits for its row.
- *Types over checks.* A period that cannot be negative needs no rule for what happens when it is. Q169 decided the same for the tab focus mode.
- *Stacking.* cm6 itself overwrites a client's value when the set of layers changes, without telling the client. An application would see its layer move for no reason it can find.

**Alternatives.**
- *A number of milliseconds, with a panic when negative.* Lost: a caller would find at run time what the type can say.
- *Keep the last valid period, as the browser does.* Lost: the result would depend on the history of configurations.
- *Remove repeated declarations in the core.* Lost: the core would have to read a string D7 says it does not read, for no visible difference.
- *Make `&` under `@media` work now.* Lost by D16's order: no mirrored theme writes it, and making it work later breaks no caller.
- *Reproduce cm6's exact theme names.* Lost: in cm6 they change with the order in which modules load.
- *One list of rules for all the editors of a process.* It would match F0850. Lost: it keeps a defect a person sees, and themes would never be freed.
- *Give clients a way to set a layer's stacking.* Lost: no mirrored package writes it, and `above` with precedence already orders layers. It can be added later without breaking a caller.

**Confidence.** High on Q65, Q125, Q141, Q142, Q186 and Q187. High on Q149 for the packages mirrored; medium-high for applications, since one could rely on the leak without knowing it, and would then see an editor without a look it never configured. High on Q130's floor.

**Reopens.** A consumer that needs one theme for several editors without configuring each. A client that must place a layer between two others where precedence cannot. For Q130, a first consumer that prints or exports through `@media print` before the delta.

**Binding text.** `raw/decisions.jsonl` `view.cm6.016.d1`, `view.cm6.077.d1`, `view.cm6.196.d1`, `view.cm6.216.d1`, `view.cm6.300.d1`, `view.cm6.307.d1`. `raw/improvements.jsonl` `view.imp.062`. `design.md` §3.4 (the blink period; the values a drawing property rejects) and §5.1 (declarations under an at-rule). `plan.md` "S5: the calls", row 10. `questions.md`: the eight removed.

**Checked against.** The fixtures each row lists, found by reading the ops of every chunk's fixtures at 9ff0c1d5: a rate that is negative, NaN or below a nanosecond occurs in four of `layer`, a `mount` of `"zIndex"` in fifteen of `layer` (Q187 named one), `theme.counter` in four of `render`, and of the six fixtures of `render` that read the sheets or a computed style, F0055, F0056 and F0057 read what one view's configuration holds, the nonce and the mount calls. The outputs of F0836 (`afterRemoval` and `afterDestroy` `[0, 1]`) and F0850 (`otherView` `3px`). `docs/parity/ferrum-view/oracle/d7/runs.txt`, "sheet kept: @media all { }" for `@media all {color: red;}`. A Rust probe of `Duration::try_from_secs_f64`: 0.1 + 0.2 ms gives 300 µs, 1e-7 ms gives 0 ns, 1e21 ms is in range, -5 and NaN are errors. A grep of `baseTheme` in `mirrors/cm6/*/src`: each definition is in its own package's extension list. The rows are read by `tools/spec_check.py`, the block that reads `raw/decisions.jsonl` (a listed fixture exists, none twice); the conditions follow `docs/workflow/specification.md` §4.

## 2026-12-30 · S5 call 10 (1): the render model, and what an application's own content is; Q29

Decided by the consultant, at S5 call 10 of `docs/parity/ferrum-view/plan.md`.

**Question.** In cm6 an extension draws by building DOM nodes: a widget, a tooltip, a panel, a gutter marker, a dialog. Ferrum has no DOM. What does an extension build (Q29)? And what does the core hand a surface for each line of text (D7's last clause)?

**Decision.** `design.md` §6.
- *Lines.* The core gives a tree of immutable nodes: lines with their marks nested, texts, widgets, gaps, block wrappers. A line that an update leaves alone is the same node, so a surface keeps its shaped text.
- *Everything else is made of elements.* An element has a name, classes, attributes, a style, children and listeners, as an HTML element has. An extension builds them with a small set of calls that mirror the ones cm6's packages make. The editor's own panels, gutters, layers and tooltips are built the same way.
- *Native content.* An element may carry something only one surface can draw (a picture, a table laid out by the toolkit, another editor), with ordinary children as the fallback for the others.
- *Events.* The surface says which element was hit. The core runs the listeners, so a button behaves the same everywhere and is tested without a window.
- *Widgets are kept as cm6 keeps them*, call for call: one whose comparison holds is not rebuilt.
- *Q197's lookup* (a dialog's focus target) moves from the surface to the core, as call 4 foresaw (`view.cm6.320.d1`); its results do not change.

**Why.**
- *Who builds content.* Besides applications, the crates above do: the fold placeholder, the completion list, the lint and search panels, the collapsed part of a merge. If content were a type of the surface, each of them would be written once per surface, or would depend on one. The foundation may depend on none (`docs/foundation/ferrum-foundation.md` §4.1).
- *What they build is small.* A search of the mirrored packages finds fourteen element names (`div`, `span`, `button`, `input`, `ul`, `label`, …), ten event types on them, and simple calls on nodes: append, text, attribute, class, focus, value, box. That is the size of the element type, not the size of the DOM.
- *What the first consumer builds is not small.* Live preview shows pictures, tables and embeds. No neutral form covers them today, and waiting for one would block the application. Native content gives them now, and the fallback keeps the widget readable elsewhere.
- *Why an element changes in place.* cm6 asks a widget to update the element already drawn, a panel changes its own list, a listener writes to a field. The order of these calls is recorded in the fixtures, and the focus and the scroll position live in the element that stays. A handle keeps all of that, and a cm6 developer recognizes it.
- *Why the editor's own parts are elements too.* D7's rules match elements by class and place (`&.cm-focused > .cm-scroller > .cm-cursorLayer`), so every part needs a path of elements whether or not the design has one. With one kind, a surface has one thing to draw outside the lines, and the fixtures that record the structure of gutters, panels and tooltips are compared as they are.
- *Why lines are not elements.* D7 already says the core gives the tile tree. A line is laid out as text, not as boxes; it has positions; and it must be immutable for a surface to know by its address that nothing changed.

**Alternatives.**
- *A type of the surface, opaque to the core.* Simplest, and full native power. Lost: every extension crate per surface, no headless test of any widget, and D7's themes would not reach the content. It survives as the native content of an element.
- *An immutable description, returned again at each update and compared by the core* (the way of most Rust interface libraries). It avoids handles and shared mutation. Lost: cm6's update calls would have no counterpart, the fixtures that record them no comparison, and a field's focus and text would depend on matching old and new descriptions. An application can build this on top of elements; the reverse is not possible.
- *Elements in an arena owned by the view, named by numbers.* No cycles to leak. Lost: content could not be built or changed without the view in hand, and a stale number names another element without anyone noticing.
- *Lines as elements too, one tree for all.* Lost for the reasons above.
- *HTML text as content.* Lost: it needs a parser and a sanitizer, and a string says nothing about listeners.

**Confidence.** High that content must be neutral with a native escape: the crates above and the first consumer need one each. High on the lines. Medium-high on the handle that changes in place: it is the least idiomatic part in Rust, and its cost is a cycle an author can make with a listener. Medium on the list of element names a surface must give behavior to, which the first surface will test. This is hard to undo once extensions exist: it is the API every one of them draws with.

**Reopens.** The first surface unable to draw a panel or a completion list from elements at a frame's cost. A mirrored package whose content needs a call §6.3 lacks and cannot be added without changing the type. A platform that must run a listener itself, before the core returns.

**Not asked by the question.**
- D6 is worded for shared values and did not say that a view and its drawn content are outside it. It does now (`docs/decisions/foundation.md`, same date).
- A theme's `:first-child` in a line counts cm6's hidden widget buffers. §6.6 counts them, so a theme written for cm6 matches the same pieces.
- An unchanged widget inside a range that gets a new mark is rebuilt in cm6, so an embed under a long highlight would lose its state. `view.imp.063` (entry (2)).

**Binding text.** `design.md` §6; its §3.2, §3.4, §3.5 and §5.4 where they waited for this call. `.claude/rules/decisions.md` D6. `raw/decisions.jsonl` `view.cm6.320.d1`. `questions.md`: Q29 removed.

**Checked against.** `mirrors/cm6/view/src/tile.ts`, `buildtile.ts` and `decoration.ts` read whole; `docview.ts:50-140`, `:481-524`, `:581-587`; the constructor of `editorview.ts` and the lines of `gutter.ts`, `panel.ts`, `layer.ts`, `tooltip.ts` that create or insert an element, for §6.6. A search of the `src` of `autocomplete`, `language`, `lint`, `search`, `merge`, `lsp-client`, `view` and `commands` for `createElement`, `elt` and `crelt` with a name (14 names), and of the first six for listeners and DOM members. The behaviors §6 names, read at HEAD. Not run: no surface has drawn an element yet.

## 2026-12-30 · S5 call 10 (2): widgets that are kept or rebuilt, lines and wrappers that lose their look, and what a client may put in a layer

Decided by the consultant, at S5 call 10, on the form of "· S5 call 10 (1)". Settles Q63, Q131 to Q134, Q138 to Q140, Q143, Q144, Q147, Q150, Q151, Q155, Q156 and Q168. Settles `view.imp.012`, `.014`, `.015` and `.016`, which waited for the form.

**Question.** cm6 redraws a changed part of the document from old pieces. In several places the result surprises: an unchanged embed is rebuilt, a heading loses its style, a nested callout keeps its old nesting. In others the code has a branch that never runs or a comment that says something else. Which of these does Ferrum reproduce, and which does it improve, and when?

**Decision.**
- *Reproduced now, improved at the delta.* Each has a row in `raw/improvements.jsonl`:

| Question | What a person sees in cm6 | Row |
|---|---|---|
| Q132 | an embed in the middle of a newly highlighted passage is rebuilt and loses its state | `view.imp.063` |
| Q133, Q134 | a line loses its class, or an empty line takes it, when a block widget stands at the line's start | `view.imp.064` |
| Q138, Q139, Q147 | two nested wrappers whose ranks change keep the old nesting until another edit | `view.imp.065` |

- *Q156, a tooltip's own arrow.* The core runs cm6's two queries on the element tree. One arrow in every case is `view.imp.068`, a candidate until something builds its own arrow.
- *Q63, a layer's container.* A client reads and writes its classes, attributes and style, and reaches no children (`view.cm6.311.d1`). The element an application gives answers no parent, so the same holds for panels and lines.
- *Q140, a wrapper and the block that starts at its end.* The block is wrapped, as cm6's code does. Ferrum's documentation says so; cm6's says the opposite.
- *Q131, the branch that never runs.* Not written in Ferrum. No result depends on it.
- *Q143, the length of a line or a wrapper.* Computed when the node is complete (`design.md` §6.2).
- *Q144, Q168, the function that is not called.* Ferrum enters every piece a walker refuses, as cm6's code does when it runs.
- *Q150, the cut of text at 512 units.* Not ported: it serves the browser's text nodes.
- *Q151, a line break after a wrapper.* Cannot be expressed (`view.cm6.037.d1`).
- *Q155, a gap's estimated height.* The replayer answers with the gap's height.
- *The four rows that waited.* `view.imp.012` (a marker is updated only from a marker of its own type) is adopted in the design. `view.imp.014`, `.015` and `.016` are scheduled for the delta: a panel mounted once, a gutter's spacer destroyed, a caller's container given back clean.
- *Two improvements nobody asked for.* `view.imp.066`, scheduled: a widget that changes its size is measured without the application asking. `view.imp.067`, a candidate: an embed the person scrolls past keeps its state.

**Why.**
- *Why reproduce first.* The four results of the table are in cm6's logic, which is ported and compared fixture by fixture. D16 improves such a result after the floor is proven, unless waiting would break callers. None of the four changes a signature.
- *Why `view.imp.012` does not wait.* In cm6 a marker's `update` may receive a marker of another kind. In Rust the parameter then has to be any marker, and each author must test it. Narrowing it later would break every marker written by then. The run also shows what the author who forgets the test gets: in F0409 a marker is left with the class and the place of a rectangle.
- *Why the wrapper covers the block at its end.* Two of cm6's own tests need it: `section.range(2)` wraps the line that starts at 2, and `section.range(0, 2)` wraps the lines at 0 and at 2 ("can wrap a line" and "can wrap multiple lines"). Under the comment's rule the first would wrap nothing. When code and tests agree against a comment, the comment is wrong.
- *Which old element is reused.* For lines, marks and texts the choice changes nothing a person or an extension sees, and in Ferrum it is the surface's (D7). For widgets it is not: the element holds the person's state, so the core keeps cm6's order of candidates exactly.
- *Why replays and not lists read by eye.* The rule is `design.md` §4.7's. For the cut of text, reading named two fixtures, and the replay found three others.

**Alternatives.**
- *Fix the table's three now, in the design.* They would be right sooner. Lost: the widget calls, the classes and the nesting would differ from cm6 in the same fixtures that prove the port, and a mistake of ours would look like the improvement.
- *Follow the comment on wrappers.* Lost to cm6's tests, and an empty last line could not be wrapped.
- *Give a layer's client the children too.* Lost: the next redraw removes them or fails. A client that wants more on a layer returns markers.
- *Drop the behaviors of `TileCache.find`.* It would shorten the specification. Lost: the same fixtures hold the widget calls, and comparing them with the patched outputs keeps these at no cost.
- *Keep the 512 cut, in characters.* Lost: a surface would have to join the pieces before shaping them, for no one's gain.

**Confidence.** High on Q63, Q131, Q140, Q143, Q144, Q150, Q151, Q155, Q156 and Q168. High that the table's three are worth improving, medium on the exact reference of `view.imp.064`, whose row says what is left to settle. Medium on `view.imp.066`: its cost, a measure at each change of a widget, is not measured. The adoption of `view.imp.012` is hard to undo, and its confidence is high.

**Reopens.** A client that needs an element of its own in a layer without a marker. A first consumer whose embeds are rebuilt often enough by `view.imp.063`'s case to need it before the delta. A walker, in the port, that refuses a text or a widget with a length (Q144).

**Not asked by the question.** A replay with the reuse of elements removed changes 101 fixtures of `render`. Fifteen of them compose text in the DOM, and four more read or write what Ferrum does not have. Call 16 sorts those nineteen; the other eighty-two are settled.

**Binding text.** `design.md` §4.7 (four items), §6.2 to §6.4. `raw/decisions.jsonl` `view.cm6.311.d1`, `view.cm6.037.d1`, `view.cm6.200.d1`, `view.cm6.196.d1`, `view.cm6.245.d1`, `view.cm6.251.d1`, `view.cm6.265.d1`. `raw/improvements.jsonl` `view.imp.012`, `.014` to `.016`, `.063` to `.068`. `oracle/element-reuse/`, `oracle/text-cut/`, `oracle/marker-kind/`. `plan.md` "S5: the calls": rows 11, 12, 15 and 16; "Runs ordered": *Theme resolution* items (vi) and (vii), *Pointers to Q29 and Q63*. `questions.md`: the sixteen removed.

**Checked against.** `python3 tools/oracle_patch.py ferrum-view differ` (its function `differ`), run on 2026-12-30 with each patch: `oracle/element-reuse/render.patch`, 101 fixtures; `oracle/text-cut/render.patch`, F0979 to F0981; `oracle/marker-kind/layer.patch`, seven fixtures of `layer`. The differences of the 101 were grouped by a script: outside the nineteen named, only `kept` values that go from an old element to a new node, `same` reads of an element, the results of `cache.findText` with the states of the cache read after it, and the class of a wrapper drawn on an old element, where the patched output is what `view.cm6.297.d1` gives. The fixtures of the improvement rows, read in their outputs: F0151 and F0152, F0261, F0263 and F0265, F0298, F0965 and F0967 of `render`; F0403 and F0407 of `tooltip`. `mirrors/cm6/view/test/webtest-draw-decoration.ts:917-925`. The texts of items (vi) and (vii), read in `raw/behaviors.jsonl`; `tools/spec_check.py` runs on `layer` with them. `mount` of `"stray"`: three fixtures of `layer`, by a search. Not run: the references of the rows scheduled for the delta.

## 2026-12-30 · S5 call 11 (1): what the matchers find, and with which engine; special characters, the active line, a widget's side

Decided by the consultant, at S5 call 11. Settles Q42 to Q48 and Q159, and `view.imp.017`, whose point of evaluation had passed.

**Question.** Extensions that decorate text by a pattern (invisible characters, trailing whitespace, an application's `[[links]]`) have small faults in cm6: a mark in the middle of a line, a mark twice, an editor that freezes. Which does Ferrum reproduce? And cm6 takes JavaScript's `RegExp`, which Rust does not have: what does Ferrum take? No document said.

**Decision.**
- *The engine (asked by nobody).* A pattern is a small trait, `MatchPattern`, that the `regex` crate's `Regex` implements (`design.md` §7.1). Patterns match whole characters (`view.cm6.212.d1`, `.d2`).
- *Q46, a pattern that matches nothing at all.* cm6 freezes. Ferrum goes on one character further, now (`view.cm6.211.d1`).
- *Q43, a widget's side.* A whole number, `i32` (`view.cm6.287.d1`).
- *Q159, amounts.* They count UTF-16 units, as a clause of D1 (`docs/decisions/foundation.md` "2026-12-30 · D1: amounts, which are no positions"); the list and the way to count are `design.md` §7.2.
- *Reproduced now, improved at the delta:*

| Question | What a person sees in cm6 | Row |
|---|---|---|
| Q42 | after a change of settings, some invisible characters keep the old look | `view.imp.069` |
| Q44 | the active line's highlight stays behind when a fold is made elsewhere than by the cursor | `view.imp.070` |
| Q45, Q47 | trailing-space marks inside a long line; the same text marked or not by how it was edited | `view.imp.071` |
| Q48 | the same mark twice, or a mark on text that no longer matches | `view.imp.072` |
| `view.imp.017` | a tab shown as a special character does not line up with other tabs | scheduled, was a candidate |

**Why.**
- *`regex`, and a trait over it.* The search runs at each key press. `regex` takes time in proportion to the text, whatever the pattern. The engine that imitates JavaScript (`regress`) needed 73 s for a line of 30 letters with a bad pattern, and Node 19 s: in cm6 such a pattern freezes the editor. `regex` lacks look-around, which cm6's users have, so accepting only it would put Ferrum below the floor. The trait gives it back to whoever needs it, and keeps an engine that is not at 1.0 out of the public API.
- *Q46 now.* A hang is no behavior anyone relies on (D11), and a test cannot compare with it. Handing on the empty matches, instead of skipping them, lets an application put a widget at each line's end with `$`.
- *The four at the delta.* Each is a result of ported logic compared fixture by fixture, and none changes a signature (D16).
- *Q43.* No mirrored caller passes a fraction. Two widgets between two whole sides have the order of their sets.

**Alternatives.**
- *`regex` alone.* Simpler by one trait. Lost to the look-around above.
- *`regress`, for JavaScript's exact syntax.* A cm6 pattern could be pasted. Lost: it can freeze the editor and offers no limit, and its API is at 0.12.
- *`fancy-regex` as the engine.* It has look-around and a limit, but that limit counts steps and not time (18 s in one run), and its API is at 0.22. It stays the natural choice for an application that implements the trait.
- *Skipping empty matches.* Lost: `$` and `^` would never match.
- *Fixing Q45 and Q47 now, since `regex` sees the whole line anyway.* It would be less code. Lost: a dozen fixtures would differ from cm6 before the port is shown equal.

**Confidence.** High on Q42 to Q48. High on `regex`; medium on the trait's exact shape, which call 13 may adjust with the rest of the types: it is cheap to change before the implementation and costly after a release. Medium on the reference of `view.imp.070`: whether `heightChanged` is set in each case is for its run to show.

**Reopens.** A second place that takes patterns (search, completion) for which the trait does not serve. An application whose pattern spends its time in the list of groups.

**Binding text.** `design.md` §7. `.claude/rules/decisions.md` D1. `raw/decisions.jsonl` `view.cm6.211.d1`, `view.cm6.212.d1`, `view.cm6.212.d2`, `view.cm6.287.d1`. `raw/improvements.jsonl` `view.imp.017`, `view.imp.069` to `.072`. `oracle/patches/view.cm6.211.d1.patch`, `view.cm6.212.d1.patch`. `questions.md`: the eight removed.

**Checked against.** `python3 tools/oracle_patch.py ferrum-view differ` on `decoration`, 2026-12-30: the first patch changes F0333, F0359 and F0360, which end with one decoration at each place, and leaves F0358's throw; the second changes F0373 and F0374. The fixtures of the two form rows were listed by a script over the ops and outputs of every chunk's fixtures. The engines: a `rust-researcher` run of the same day compared `regex` 1.13.2, `fancy-regex` 0.22.0 and `regress` 0.12.0 with Node 24 on 48 cases, with licences, time and worst cases, on a loaded machine. Deduced from the code, not run: that taking short points out of the sets gives what `spans` gives with cm6's 20. Not run: the references of the rows for the delta.

## 2026-12-30 · S5 call 11 (2): heights that are guessed, very tall documents, and an editor changed while hidden

Decided by the consultant, at S5 call 11. Settles Q50 to Q56 and Q199.

**Question.** The editor knows the height of a line only after drawing it. For the rest it guesses, and the guess decides the scroll bar and where a jump lands. cm6's guess counts characters in its own unit, and has four small faults. What does Ferrum count, and which faults does it keep?

**Decision.**
- *Q50.* The guess counts UTF-16 units, as D1 now says of amounts. `ferrum-state`'s `Text` keeps that count in its tree, so that no guess scans the document (`design.md` §7.3).
- *Reproduced now, improved at the delta:*

| Question | What happens in cm6 | Row |
|---|---|---|
| Q51 | a line far from the visible part has two guessed places | `view.imp.073` |
| Q52 | an edited line inside a callout loses the space above it for one frame | `view.imp.074` |
| Q53 | "a height changed" is announced when none did | `view.imp.075` |
| Q54 | the line of a position past the end is an error or an answer, by what has been drawn | `view.imp.076` |
| Q55, Q56 | documents above 7,000,000 px: compressed late, or with negative heights | joined to `view.imp.008` |

- *Q199.* `view.imp.031` stays scheduled. Its text now says which reports are lost, by fixture.

**Why.**
- *Q50.* A wrapped line of 30 Russian letters is one line on the screen; counted in bytes it would be guessed at three, and a long Russian note would have a scroll bar for about twice its height. cm6's unit gives the right guess for Russian, Greek, Arabic and Hebrew. For Chinese it guesses too few lines, since each character is twice as wide; bytes would guess too many. A better guess for Chinese needs widths, which only measured lines give.
- *Why the tree keeps the count.* `Text` already keeps bytes and lines per node, and the count is a third number. Two other needs wait for it: the positions an input method and a language server speak in.
- *Q51 to Q54 later.* All four are in ported arithmetic, compared fixture by fixture, and none changes a signature. Q54 goes from a panic to a value, which breaks no caller.
- *Q55 and Q56 with `view.imp.008`.* Both exist only because heights are compressed for a browser's limit. The row decides whether any compression stays; mending the parts before that would be work on code that may go.
- *Q199.* Call 3 wrote that the row would be declined if the editor, once shown, reported the change. The condition meant the report that was dropped. The one report seen comes from another line of cm6, for the content's width, and two programs show no report at all.

**Alternatives.**
- *Bytes for the guess, listed as a difference.* No change to `ferrum-state`. Lost to the Russian note.
- *Counting the text at each guess.* Lost: every question about a line outside the drawn part would read the whole gap.
- *Keeping the count in the height map's nodes.* It would serve the guess alone, and the position from a count would still need the text.
- *Fixing Q54 as an error in every case.* It would show a caller's mistake sooner. Lost: it breaks calls that work today once the end was drawn, and serves nobody who edits.

**Confidence.** High on Q50, Q52, Q54, Q55, Q56 and Q199. High on Q51, whose divisor is arithmetic. Medium on `view.imp.075`: something may rest on the flag at a first measure, and its run covers every chunk to find out.

**Reopens.** A measurement in `ferrum-state`'s delta that shows the third number costs typing time. A first surface whose coordinates need the compression (`view.imp.008`).

**Not asked by the questions.** A guess that knows how wide a script is would serve people who write Chinese, Japanese or Korean: `view.imp.077`, a candidate.

**Binding text.** `design.md` §7.2 (one row) and §7.3. `raw/decisions.jsonl` `view.cm6.150.d1`. `raw/improvements.jsonl` `view.imp.008`, `.031`, `.073` to `.077`. `plan.md` "After S6". `questions.md`: the eight removed.

**Checked against.** `mirrors/cm6/view/src/heightmap.ts:250-480` and `viewstate.ts:200-215`, `:279-370`, `:695-752`, read. The gap's count of characters, by hand from its definition: a gap of `lines` lines holds `lines - 1` breaks. The values of the *Hidden geometry* fixtures (F0928 to F0937), as Q199 gives them. Not run: the references of the new rows; the cost of the count in `Text`.

## 2026-12-30 · S5 call 11 (3): panels that were shown before, a dialog's answer, gutters while scrolling, documents of a billion characters

Decided by the consultant, at S5 call 11. Settles Q64, Q92, Q93, Q162 and Q185.

**Question.** Four corners of panels and gutters where cm6's code does something its comments do not say, or something nobody can record. Which does Ferrum take over?

**Decision.**
- *Q92, panels.* cm6 forgets to store the value it compares with, so after the first panel opens, every update rebuilds the panel groups. Reproduced; the row that decided the lifecycle now says so (`view.cm6.251.d1`). `view.imp.014` mends it at the delta.
- *Q93, a dialog's answer.* cm6 closes the dialog first and calls the application second. Reproduced. The order its documentation promises, one transaction for both, is `view.imp.078`, at the delta.
- *Q185, gutters taken out of the page while scrolling.* Not ported (`design.md` §4.7).
- *Q162, a document of 1,000,000,000 positions or more.* The view is built and the gutters are drawn (`design.md` §7.4). `state.imp.006`, which lifts the bound itself, goes to `ferrum-state`'s next delta.
- *Q64.* The reason recorded for `scrollPastEnd` now names the default line height, which the code uses.

**Why.**
- *Q92.* What a person sees is almost the same in both cases; what an extension sees is when a panel is destroyed. The new lifecycle replaces it as a whole, so mending one line of the old one first would be proved twice.
- *Q93.* Both orders leave the same document, cursor and closed dialog. The better one saves an update between them. It changes no signature, if call 13 gives the handler the view and the result.
- *Q185.* cm6's comment gives the reason: for large updates detached elements are faster in a browser. A native surface draws from a list and has nothing to detach. With the mechanism gone, the question of its unit has no reader.
- *Q162.* cm6 gives no result to reproduce, and D17 holds such positions. The result just below the bound is the natural one above it.

**Alternatives.**
- *Port the detaching for fidelity.* A marker that looks for its own gutter in the page would find nothing during some scrolls and find it during others. No one asked for that.
- *Refuse documents of 1e9 bytes.* About 333 million Chinese characters would be refused where cm6 opens them. Lost (D17).
- *Correct the order of Q93 now.* The result's delivery is designed in Rust anyway. Lost: the fixtures of the dialog record cm6's order, and they prove the port first.

**Confidence.** High on Q64, Q92, Q162 and Q185; high on the order of Q93, medium that call 13 keeps the form the row assumes.

**Reopens.** A surface that draws gutters with elements of its own and finds detaching faster: that is its choice, unseen by the core. An application that opens files near a gigabyte before `ferrum-state`'s delta.

**Binding text.** `design.md` §4.7 (one item), §7.4. `raw/decisions.jsonl` `view.cm6.251.d1`. `raw/improvements.jsonl` `view.imp.014`, `view.imp.078`; `docs/parity/ferrum-state/raw/improvements.jsonl` `state.imp.006`. `raw/inventory.jsonl` `view.cm6.188`. `oracle/gutter-detach/`. `plan.md`: "After S6"; "Runs ordered": *Pointers to decided questions*. `questions.md`: the five removed.

**Checked against.** `python3 tools/oracle_patch.py ferrum-view differ` on `gutter` with `oracle/gutter-detach/gutter.patch`, 2026-12-30: five fixtures, whose differences were printed field by field and are the three that `design.md` §4.7 names. The probes Q92, Q93 and Q162 cite, read as the questions give them and not run again; `mirrors/cm6/view/src/panel.ts`, `dialog.ts` and `gutter.ts`, read. For the item *Pointers to decided questions*, the count of 76 by a search; its script is the orchestrator's to write, and whether each number is found in the history is not tried. Not run: the references of `view.imp.014` and `view.imp.078`.

## 2026-12-30 · S5 call 12 (1): tooltips: arrows, boxes that are shared, stacking, and a hover source that answers later

Decided by the consultant, at S5 call 12. Settles Q67, Q68, Q69, Q71, Q72, Q73, Q74 and Q75, and the form of an asynchronous hover source, which call 2 left to this one.

**Question.** Eight places in cm6's tooltip code where the result looks unintended, or where a number, a clock or an option has no plain Rust form. Which are kept, and how does a source that asks a server answer?

**Decision.**
- *Reproduced now, improved at the delta:*

| Question | What a person sees in cm6 | Row |
|---|---|---|
| Q69 | a hover tooltip that asks for an arrow gets none when another extension answered first | `view.imp.079` |
| Q74 | two tooltips made by one function show as one box | `view.imp.080` |
| Q75 | after a reorder, the less important of two overlapping tooltips may be on top | `view.imp.081` |
| (asked by nobody) | a hover source that failed is asked again at every keystroke | `view.imp.083` |

- *Q72, an effect that closes a tooltip by accident.* Mended now, in the design: only the two closing effects close it (`view.cm6.238.d2`, `view.imp.006`).
- *Q67, the character before the pointer.* Measured from its start (`view.cm6.238.d1`). The result is cm6's.
- *Q68, the test of the time.* Left out (`view.cm6.217.d2`): it is always true on a clock that does not go back.
- *Q71, the band under the last line.* Reproduced. Closing the tooltip a few pixels sooner is `view.imp.082`, declined: it serves no one.
- *Q73, `"touch"`.* The option is a `bool`.
- *A source that answers later* gives a future. The core keeps it, and the surface polls it from its event loop (`design.md` §8.2). `view.imp.084`, a candidate, cancels a request nobody waits for.

**Why.**
- *Q72 now and not at the delta.* To show cm6's result first, `ferrum-state` would have to publish the value of an effect without its type. That function would lose its only use at the delta and stay in the public API. The reference has run: two fixtures change, both in the step that sends an effect of the program's own type.
- *Q67.* D1 would send `pos - 1` to the character's start. A cluster of several characters asked for more: the probe shows that cm6 gives the whole cluster's box from any unit in it. Asking from the cluster's start gives that box without asking a surface for part of a drawn cluster.
- *Q74, Q75, Q69.* Each has a basis in cm6 itself: what the same list gives at construction, a line of its changelog, its documentation. None breaks a caller by coming later, so the port is proved on cm6's results first (D16).
- *The future.* cm6's source returns a promise, which JavaScript's event loop runs. Rust has no loop of its own: GPUI has an executor, winit has none. A future with an entry point to poll it works with both, and completion and code lens sources will need the same thing. The alternative that serves the core's tests best is also this one: the replayer completes a future at the step the fixture says.

**Alternatives.**
- *A handle through which the source answers, in place of a future.* A source written with `async` would need glue to use it, and a source that drops the handle would leave the request open. Lost.
- *The surface runs the future on its executor and returns the result.* Each surface would then hold the rule for what is pending. Lost.
- *Keep one owned box per tooltip and call it a deviation (Q74).* It is the improvement, without its reference. Lost to the order of D16.

**Confidence.** High on every result, which cm6's code and fixtures give. High on the future's form, medium that no surface needs a second way in.

**Reopens.** A surface whose loop cannot be woken by a `Waker`. A reference run of `view.imp.079` to `.081` or `.083` that changes a fixture outside its row's behaviors.

**Binding text.** `design.md` §8, §1.1, §3.4 (*Tooltips*), §4.7 (one item). `raw/decisions.jsonl` `view.cm6.217.d2`, `view.cm6.238.d1`, `.d2`. `raw/improvements.jsonl` `view.imp.006`, `view.imp.079` to `.084`. `oracle/close-effect/`. `plan.md` "Runs ordered", *Input lengths* (vi). `questions.md`: the eight removed.

**Checked against.** `python3 tools/oracle_patch.py ferrum-view differ` on `tooltip` with `oracle/close-effect/tooltip.patch`, 2026-12-30: F0273 and F0279 change, each only in the step named above, printed field by field. `docs/parity/ferrum-view/oracle/cm6/tooltip/probe-call12.mts`, run 2026-12-30: after a rejection the request is still pending and the next selection asks the source again; `coordsForChar` at 1 and at 8 of `a`, three joined emoji, `b` gives 14 to 62. F0099 and F0310, printed. `mirrors/cm6/view/src/tooltip.ts`, read whole. For the plan step: `spec_check.py --chunk tooltip`, which the run ends with, checks each behavior's fixtures both ways and runs each generator again. Not run: the references of `view.imp.079` to `.081` and `.083`; a surface polling a future.

## 2026-12-30 · S5 call 12 (2): scrolling to new text, a cursor off screen, text that jumps while it is read, and updates that reach no one

Decided by the consultant, at S5 call 12. Settles Q77, Q78, Q79, Q81, Q82, Q84, Q98 and Q167.

**Question.** Seven places where the view does less than its documentation says, for the person editing or for the application. Which does Ferrum take over, and when does it do better?

**Decision.** The floor is cm6's result in each. What a person or an application gets later:

| Question | What happens in cm6 | Row |
|---|---|---|
| Q77, Q81 | text is added at the end with a scroll to it, and the editor stops where the old text ended | `view.imp.085`, at the delta |
| Q78 | a change of focus followed at once by another update is never told to the state | `view.imp.086`, at the delta |
| Q79 | a measure that does not settle in six rounds waits for the next edit | `view.imp.087`, a candidate |
| Q82 | of two scroll margins, the less important wins | `view.imp.005`, from candidate to the delta |
| Q84 | an edit made together with a change of language reaches no listener | `view.imp.088`, at the delta |
| Q98 | after scrolling away, the Up key jumps from line 500 to line 36 | `view.imp.089`, at the delta |
| Q167 | a widget added above pushes the text down while it is read | `view.imp.090`, at the delta |

Two forms go with them:
- *The clip of a scroll target* is counted in cm6's unit until the delta (`view.cm6.014.d2`).
- *What cm6 leaves to a microtask* is a queue the view empties at the end of an entry point (`design.md` §4.8).

**Why.**
- *Not now.* Each changes a result that fixtures record, none breaks a caller by coming later, and the port is proved on those fixtures (D16).
- *Which matter most.* Q98 and Q167 meet anyone who reads a long note: scroll, then press an arrow; or an embed that loads above. Q84 is rare and costs an application an edit it never saw. Their patches were run where they are short: Q77's changes five fixtures, Q98's six, Q167's one, each only in what the row says.
- *Q79 waits.* No extension of the mirrored packages reaches the limit. Asking for a frame each time would keep an extension that never settles running at every frame, so the change needs a real case to be shaped on.
- *The clip's unit.* The old length and the target belong to two texts. In bytes, a scroll to the second of eight Chinese characters added to `ab` would be past the old length of 2 and be cut to a place inside a character. In UTF-16 units it is cm6's result.
- *The queue.* The order matters: a focus transaction runs before the browser moves the selection at a press. A native surface has no microtasks, so the design says when.

**Alternatives.**
- *Adopt Q77's and Q98's improvements in the design.* They are small and their references ran. Lost: nothing public changes by waiting, and the fixtures of the row would leave the proof of the port.
- *Clip in bytes and move to a boundary.* Shorter, and wrong on text that is not ASCII, silently, until the delta. Lost.

**Confidence.** High.

**Reopens.** A first consumer that appends text and scrolls before the delta is made. A reference run that changes a fixture outside its row's behaviors.

**Binding text.** `design.md` §1.2, §4.8. `raw/decisions.jsonl` `view.cm6.014.d2`. `raw/improvements.jsonl` `view.imp.005`, `view.imp.085` to `.090`. `oracle/improvements/view.imp.085`, `.089` and `.090`. `questions.md`: the eight removed.

**Checked against.** `python3 tools/oracle_patch.py ferrum-view differ`, 2026-12-30, with the three patches named: on `view` for `.085` and `.090`, on `motion` for `.089`; the changed values printed field by field. `mirrors/cm6/view/src/editorview.ts:195-525`, `cursor.ts:187-226`, `viewstate.ts:221-392`, read. Not run: the references of `view.imp.086`, `.087` and `.088`; `.085`, `.089` and `.090` on the other chunks, which `improve` runs at the delta.

## 2026-12-30 · S5 call 12 (3): what a press does when cm6 leaves it to the browser: on the selection, on a widget, after a touch

Decided by the consultant, at S5 call 12. Settles Q203, Q204 and Q205. Replaces a part of "2026-12-30 · S5 call 7 (3)", whose rule was incomplete.

**Question.** Call 7 gave the core a rule for the selection after a press cm6 does not handle, from the cases the fixtures held. The run that wrote it as a behavior found presses the rule does not cover, or gets wrong. What is the whole rule?

**Decision.** `design.md` §4.5, now a table.
- *A right click on selected text keeps the selection* (Q205), so that Cut and Copy in its menu act on it. Call 7's rule would have replaced it by a cursor. A middle click on it also changes nothing until its release, which places the cursor where the paste then goes.
- *With Shift*, a press always extends, on the selection too.
- *The list of cases is open* (Q203): the rule holds for every press left unprevented, a failure of an application's code included.
- *A press on a widget that keeps its events* changes no selection (Q203).
- *Soon after a touch*, a double click selects the word, a triple click the line, and a drag selects, as after no touch.
- *A press made by an untrusted event* (Q204) runs the handlers alone in the replay. No fixture is recorded again.
- Two rows for later: the word a right click selects on a Mac (`view.imp.091`), and a Shift-click that takes a widget in (`view.imp.092`).

**Why.**
- *Q205.* The probe shows it for each button, and Chromium's source gives the reason: a press on a selection may start a drag of it, whichever button it is, unless Shift is held; the release then places the cursor, but not for the secondary button. My rule had named the primary button alone, from the only case I had read.
- *The widget.* The question had one fixture, in which the selection moves. The new probe shows that fixture to be the exception. Over a picture, a button, a checkbox, a field or a link nothing moves; over text, only within half a character of the widget's end, where Chrome's hit test falls between two places. A rule taken from F0371 would have moved the cursor at every click on a checkbox of a task list.
- *Q204.* The difference is in the fixture's op, so the replayer can follow it. Running the handlers alone is what an untrusted event does in cm6, and the handlers are the first half of what every press runs. The other half has more than fifty fixtures of its own.
- *After a touch.* On a screen that sends both a touch and a press, this is the only path a tap takes in cm6, so its second and third click matter.

**Alternatives.**
- *Record the sixteen programs again with trusted presses.* F0320 exists to show the handlers without the browser, beside its trusted twin F0319, and the other fifteen compare whole once the replayer follows the op. Lost: a run for no better evidence.
- *A press on a widget sets the cursor beside it.* cm6 does not, and an application that wants it answers the press itself. Lost.
- *Leave the presses after a touch to the surface.* Each would write its own selection by words and lines, untested. Lost.

**Confidence.** High on the shown selection and the widget, which were run. High on the clicks after a touch. Medium on a double click with Shift after a touch, which was not run and follows the row "with Shift".

**Reopens.** A fixture of *Input lengths* (vii) that the table does not give. A platform where a press on a widget must move the cursor.

**Binding text.** `design.md` §4.5, §4.7 (two items). `raw/decisions.jsonl` `view.cm6.064.d4`. `raw/improvements.jsonl` `view.imp.091`, `.092`. `plan.md` "Runs ordered", *Input lengths* (vii), (viii) and its price. `questions.md`: the three removed.

**Checked against.** `probe-press-shown.mts` and `probe-press-rest.mts` of `docs/parity/ferrum-view/oracle/cm6/input/`, run 2026-12-30 on Chrome (linux): on the selection, press then release give nothing then a cursor (primary, middle), nothing then nothing (secondary); after a touch, 5..6 at the second click, 0..12 at the third, 5..7 and 5..10 while moving; in a widget of text from 30 to 78 px, a cursor at x 31, 33, 75 and 77 and nothing at 35, 36, 70 and 73. Chromium's `selection_controller.cc` (`HandleSingleClick`, `HandleDoubleClick`, `HandleMouseReleaseEvent`, `UpdateSelectionForContextMenuEvent`) and `editing_behavior.h`, read at its main branch the same day. F0319, F0320 and F0371, printed. For the plan step: `spec_check.py --chunk input` (the run's gate) and the mousedown rows of `raw/behaviors.jsonl`, read. Not run: any of it on macOS or Windows.

## 2026-12-30 · S5 call 13 (1): the view, who holds it, and what happens when it closes from inside
**Question.** cm6's view is one object that everything reaches: a key handler dispatches a transaction, which updates the plugin whose handler is running, which reads the view again. Rust forbids two parts of a program from changing one thing at once. What is a Ferrum view, so that an extension can do what it does in cm6?

**Decision.** `design.md` §9.2, §9.5.
- *Every method takes `&self`*, and what changes is kept in cells inside the view. A callback receives `&EditorView` and calls anything.
- *No cell is borrowed while an application's code or the surface runs.* That rule keeps such a call from failing for a reason cm6 does not have.
- *One owner.* The view is not `Clone`. Later work (a timer, a server's answer) holds a `WeakEditorView`, which finds nothing once the view is gone.
- *`destroy(self)` returns the last state*, so closing and saving is one step.
- *A view closed by its own command.* The call still running ends quietly: it can read the last state, and nothing it does reaches the surface.
- *A plugin that asks for itself while it is made* gets nothing (`view.cm6.018.d1`).

**Why.**
- The pattern is not rare: a handler that dispatches is how most extensions act, and the update it causes calls the plugin whose handler is running. cm6 states the inner case itself: `view.plugin(self)` inside `update` returns the value (`view.PluginInstance.update.B3`).
- A weak handle keeps call 2's rule for a destroyed view. It also means that no extension can keep a closed editor's memory by storing the view.
- Call 2 left one case open: the owner destroys the view while one of its calls is on the stack. The type cannot prevent it, and an application meets it (a shortcut that closes the tab). cm6 stores the state and returns at that point, so Ferrum does too.
- A plugin asking for itself makes cm6 call its `create` over a thousand times, until the engine's stack ends and one error is logged (`oracle/design/plugin-self.mts`). The same in Rust ends the process, and the person editing loses the session.

**Alternatives.**
- *`&mut EditorView` in every callback*, with a plugin's value taken out while it runs. Rust's usual form, and the compiler would check it. Lost: a handler that dispatches could not have its own plugin updated, and a plugin asked for during its own update would be missing. Both work in cm6.
- *Changes queued until the callback ends*, as some Rust toolkits do. Lost: after `dispatch`, a cm6 handler reads the new state on the next line.
- *A `Clone` view.* Lost: any copy would keep the editor alive, and `destroy` would mean nothing.

**Confidence.** High on `&self` and on the weak handle: the probe runs a handler that dispatches, a plugin that reads itself in `update`, a plugin that asks for itself, and a view destroyed by its own callback (`oracle/design/forms.rs`). Medium-high on what a running call sees after `destroy`, which no fixture shows.

**Reopens.** A method of the view that cannot be written without holding a borrow over foreign code. A measurement showing that cloning the state at each `state()` costs a keystroke its time.

**Checked against.** `oracle/design/forms.rs` prints `ok` under rustc 1.97.0; `oracle/design/plugin-self.mts` prints `createsOver1000: true`, one `RangeError: Maximum call stack size exceeded`; `mirrors/cm6/view/src/extension.ts:234-256`, `editorview.ts:264-267`, `:360-363`, `:617-620`, `:904-915`. No plan step is written.

Decided by the consultant, at S5 call 13.

## 2026-12-30 · S5 call 13 (2): what an application implements, how things are compared, and names; Q2, Q3
**Question.** cm6's extension authors subclass `WidgetType` and `GutterMarker`, override `eq`, and fill in objects with optional methods. What do they write in Rust (Q2)? And what did `ferrum-state`'s design leave to this crate (Q3)?

**Decision.** `design.md` §9.1, §9.3, §9.4, §9.6; N3, N6, N7, N10 and N13 extended, N19 to N22 new.
- *Widgets and markers* are traits. Their equality is Rust's own, `PartialEq`, which an author usually derives. Values of different kinds travel in one handle (`AnyWidget`), which compares two of them only when they are of one type.
- *cm6's default, "never equal"*, is not given. An author who wants it writes it.
- *Plugins, panels and tooltips* are traits whose methods take `&self`. A field that changes is a `Cell` or a `RefCell`. Shorter forms are `view.imp.093`, a candidate.
- *`Decoration`* is closed to cm6's three kinds, and carries an application's own data in a field.
- *Modules* follow cm6's files, with six more for what the browser gave cm6.
- *Q3, point by point:*
  - A set of decorations compares by identity, as cm6's `===` does, so a field holds one directly. `ferrum-state`'s next delta adds it.
  - A function given to a facet needs no shorter constructor: `UpdateListener::new(Arc::new(|update| …))`, with the types inferred.
  - No code of `@codemirror/view` reads an effect without its type, other than the slip `view.imp.006` mends, so Q64 of `ferrum-state` stands.
  - None calls `mapDesc`, `composeDesc` or `toJSON`, so Q65 has no case here.
  - Two paths per item stay until the facade, as in `ferrum-state`.
  - `state.imp.009` is call 14's. `state.imp.011` stays with `ferrum-commands`: no call form reaches a hundred sites in this package.
- *Ids* of the built-in facets follow the order cm6's modules define them.

**Why.**
- *Equality.* A widget that is never equal is drawn again at every update, and an embed then loses its state. In cm6 forgetting `eq` is an easy mistake that nothing reports. If Ferrum had an `eq` of its own beside `PartialEq`, a widget that derives `PartialEq` would still be redrawn each time, in silence. With one equality, the short way to write it is the right one.
- *`&self`.* It follows from entry (1): a handler of a plugin may cause that plugin's update.
- *A set by identity.* cm6 asks whether a field holds the same set, not whether two sets look alike. Comparing contents would keep an old set whose widgets merely claim to be equal, and would walk both sets at each update.
- *`fromClass`* calls `new`, which a Rust constructor does not need.

**Alternatives.**
- *`eq` as a method with cm6's default.* Nearer to cm6's text; lost for the silent redraw above.
- *`&mut self` for `update`.* What a Rust author expects; it would panic in code that works in cm6. It can be offered beside, where no re-entry happens (`view.imp.093`).
- *Panels as structs of closures.* Shorter for a small panel; lost because the caller could not get its own type back from `get_panel`, as cm6's callers do.
- *A wrapper around each set in a field.* No change to `ferrum-state`; lost because every extension with decorations would write it.

**Confidence.** High on the handles, on identity for sets and on the order of ids, each run. Medium on the comfort of `&self` with cells, which the first extensions written outside this crate will show.

**Reopens.** The plugins of `ferrum-language`, if cells make them hard to write. An application that compares two range sets with `==` and expects their contents.

**Checked against.** `oracle/design/forms.rs` (the handle's equality, the inferred closures, `define(C::new)`); the pointer `PartialEq` beside the associated function `RangeSet::eq` compiles and answers for equal, different and empty sets (a scratch test under rustc 1.97.0); `oracle/design/definition-order.mts` prints 47 definitions; `grep -rnP 'mapDesc|toJSON|composeDesc' mirrors/cm6/view/src` finds nothing. `tools/ferrum_pub.py` collects a `cm6 impl:` line from any item's documentation, so N22's line on `define` counts. No plan step is written; the row "After S6" names the change to `RangeSet`.

Decided by the consultant, at S5 call 13.

## 2026-12-30 · S5 call 13 (3): commands and events; Q202, D5
**Question.** An extension of cm6 may listen for any event a browser has and read any field of it. A native surface has no such list. Which events exist in Ferrum, what do they carry, and who produces them (Q202)? D5's part about commands is recorded in `docs/decisions/foundation.md`.

**Decision.** `design.md` §9.7.
- *An event type is an open value*: a name and the type of its data. The core names the 37 that its own code and the mirrored packages use. An application or a surface adds others.
- *An event carries what cm6's packages read*, with the browser's names and values. The structs can grow without breaking anyone.
- *A platform's Undo and Redo* reach the history as they do in a browser, through `beforeinput`.
- *The core derives* the entering, leaving and focus events from two simple reports: where the pointer is, and what holds the focus.

**Why.**
- The person editing needs the menu's Undo to act on the editor's history, and a completion list that stays open when the focus moves into it. Both rest on events the core's own code never reads.
- A closed list would make every new event a release of `ferrum-view`. An open one costs nothing at run time.
- If each surface worked out which element the pointer left and entered, each would do it a little differently. The order is a rule, so it is written once. It was read from Chromium.

**Alternatives.**
- *An enum of events.* The compiler would show a surface every case. Lost: a handler would match on all of them, and an application could add none.
- *Events by name with untyped fields*, as in JavaScript. Lost: a wrong field would show only when it runs.
- *The core's events alone.* Lost for the two cases above.

**Confidence.** High on the open type and on the list. Medium-high on what the core derives: it was run in Chromium, and no surface has used it yet.

**Reopens.** An event whose data differs between platforms under one name. A surface whose toolkit gives entering and leaving but no moves.

**Checked against.** `oracle/design/event-order.mjs` prints the order of entering, leaving, focus and click; `oracle/design/forms.rs` runs two typed events through one entry point. The list comes from a search of `mirrors/cm6/*/src` for `addEventListener`, `on…` properties and the keys of each handler object. No plan step is written.

Decided by the consultant, at S5 call 13.

## 2026-12-30 · S5 call 13 (4): the surface in Rust
**Question.** Calls 3 to 12 decided what the core asks of a surface, in words. What does the author of a surface implement and call?

**Decision.** `design.md` §10.
- *One trait*, `Surface`: 24 questions and 20 orders, each tied to what it answers in §3.
- *One object of entry points*, `view.input()`, through which the surface reports what happens. Each returns an `Outcome`: whether the platform's default is prevented, whether the event stops there, and a panic if one escaped.
- *One mechanism for later work*: the core wakes the surface, and the surface polls.
- *`EditorView` has no type parameter*. Every extension works with every surface.

**Why.**
- Extensions receive `&EditorView`. If the surface's type were part of it, each extension would have to be written for any surface, and the compiler's messages would name it.
- Two gaps showed when the methods were set beside cm6's code. §3 never named the layout size of the scroller and of the containers, which cm6 divides by to find the scale and uses to limit a scroll's margins. And a key binding's `stopPropagation` had no way back to the application. Both are now in the types.
- The clock is a count, not Rust's `Instant`, because a web surface cannot make one. A clock that starts at zero makes cm6's "never happened" value, 0, look recent: a new editor would take its first press for one that follows a touch. So those times are `None` until they happen.

**Alternatives.**
- *One method per event.* Clearer in a list; lost because an application's own events would have none.
- *A set of small traits* (layout, focus, text input). A test could implement one alone; lost because every surface needs all of them, and one fake already serves the tests.
- *`EditorView<S>`.* It saves an indirect call per question; lost for the reason above. A question costs the text system far more than that call.
- *Answers given in advance by the surface.* Lost in call 3: they would be a frame late.

**Confidence.** High on the shape. Medium on single methods until a surface exists: the fake is the first implementer, and the first crate of a surface the second. Changing one costs little before the release and breaks surfaces after it.

**Reopens.** A toolkit that cannot answer while the core asks. A question of §3 that the skeleton finds no method for.

**Checked against.** The `question` of each kept row of `raw/contracts.jsonl` (its opening sentences, not its `logic`) and §3's questions 1 to 31, read beside the methods; every number of §3 appears in a table of §10 or, for 7, 11 and 23, in an entry point, an order and the event's target; `mirrors/cm6/view/src/dom.ts:126-132`, `docview.ts:546-551`, `keymap.ts:272`, `input.ts:108-114`, `:619`; `oracle/design/forms.rs` runs the trait as an object, an event delivered from inside `focus`, and an answer that another thread wakes. No plan step is written.

Decided by the consultant, at S5 call 13.

## 2026-12-30 · S5 call 14 (1): what fails, how, and with which message
**Question.** cm6 throws in 57 recorded places. What does the caller of a Rust method see in each, and which can a caller avoid by testing first?

**Decision.** `design.md` §1.6. Fifteen conditions panic with cm6's message and are variants of this crate's `Error`; those `ferrum-state` raises pass through as they are; six are Ferrum's own, with their messages written there; one is an `Err` (an input method's offset inside a surrogate pair); the rest have no Rust input or are reached by no public call. `view.imp.094` and `view.imp.095` are new rows. The need `raw/xc.jsonl` marks as not offered is `MapMode`, and nothing is missing: `ferrum-state` has the type with cm6's four modes (`crates/ferrum-state/src/change.rs`, `MapMode`), and its own list offers three of them to this crate one by one.

**Why.**
- D13 settles the form. What was left was which condition reaches a caller, from which method, and what Ferrum says where cm6 gives an engine error.
- `ferrum-state`'s failures get no variant here: a second name for one failure would make a caller match two.
- The messages of Ferrum's own are fixed in one table because no comparison with cm6 can catch a bad one.
- Three conditions cannot be tested first, in cm6 or here: whether an update is running. Their documentation says what to do in place of the call. A public test is a candidate and not made now: code that skips its work when the answer is no fails in silence, where the panic shows the mistake.

**Found on the way.** `raw/throws.jsonl` says that only a negative scroll target reaches `No tile at position`. A run shows an ordinary way: one transaction that deletes text and scrolls to a place past the new end. Every frame then fails, and so does the next edit, until a transaction that leaves the document alone scrolls somewhere else (read in `ScrollTarget.map` and `update`, not run). The caller's position was wrong, so the failure stays, as in cm6; that it goes on failing is cm6's clip to the old document, which `view.imp.085` already replaces. *Input lengths* records it.

**Alternatives.**
- *`Result` from the methods that take a position.* Lost in D13: every caller would handle a failure that is its own mistake.
- *Clearing the scroll target when its frame fails.* It stops the repeated failure, and shows the application nothing after the first; lost because `view.imp.085` removes the cause.

**Confidence.** High on the groups. Medium on the list of what no public call reaches: it rests on the audits' reading, and a caller found later adds a row to the first table.

**Reopens.** A public call that reaches one of the internal throws. A consumer that needs to know whether an update runs.

**Checked against.** Every row of `raw/throws.jsonl`; `BidiSpan.find` is `@internal` (`mirrors/cm6/view/src/bidi.ts:97`); `Text::is_char_boundary` exists and is false past the end (`crates/ferrum-state/src/text.rs:495`); `oracle/cm6/view/probe-editorview-shrink.ts`, run on 2026-12-30: targets 8, 10 and 99 on a document cut from 10 to 5 give `No tile at position 8`, `10` and `10` in two frames and a query, then `Position 8 is out of range for changeset of length 5` (10 for the others) at the next edit; targets 3 and 5 work. The step it writes, item (ix) of *Input lengths*, goes through `tools/spec_check.py --chunk view`.

Decided by the consultant, at S5 call 14.

## 2026-12-30 · S5 call 14 (2): what the view shows about five open rows of `ferrum-state`
**Question.** Five possible improvements of `ferrum-state` waited for the values the view passes. Which are worth making, and when?

**Decision.** Rows of `docs/parity/ferrum-state/raw/improvements.jsonl`.

| Row | Outcome |
|---|---|
| `state.imp.004`, inputs accepted unchecked | declined as one row; what shows a wrong result is now three |
| `state.imp.030`, new: a selection whose surroundings are replaced | scheduled, `ferrum-state`'s code delta: it becomes a cursor |
| `state.imp.031`, new: protected ranges out of order | scheduled, the same delta: ordered before use |
| `state.imp.032`, new: change sets of different lengths | candidate, `ferrum-collab`'s specification |
| `state.imp.005`, decorations in a replaced region | scheduled, the same delta: always removed |
| `state.imp.006`, documents above 1,000,000,000 positions | unchanged: the same delta (call 11) |
| `state.imp.009`, calls that fail without a panic | candidate, at `ferrum-collab` or `ferrum-lsp` |
| `state.imp.020`, the message after a failed build | declined: nobody reads that state |

**Why.** I asked of each case who meets it and what they see, and ran those that could show something.
- *The selection is the one that matters.* Select a word, and let the file be read again from disk or a formatter run. In cm6 the selection turns inside out: nothing is drawn as selected, and the next key fails with `Invalid change range 12 to 0`. An editor of notes that sync meets this often.
- *A block that hides text.* An embed inside a replaced paragraph is removed when it is the only decoration near it, and otherwise stretches over all the new text. Which one happens depends on how the set is stored.
- *Protected text that is not protected.* Ranges given in another order leave all but the last ones open to edits, in silence.
- The others fail loudly, or are reached by nobody the view serves.

**Alternatives.**
- *After the replacement, select all the new text.* cm6 gives that when the state is saved and loaded. Lost: one key would erase the document.
- *Mapping the decorations of a covered chunk* (what `.005` first asked). Lost: it makes the wrong outcome the constant one, and gives up what keeps large sets cheap.
- *A panic for ranges out of order.* Lost: the ranges mean the same in any order.
- *Making the three after `ferrum-view` is shown equal to cm6.* The usual order, since a delta stands on a proven floor. Here the floor is `ferrum-state`'s, already proven; and later the view would be written and tested against selections that turn inside out, and corrected after.

**Confidence.** High on the selection and the protected ranges. Medium on the time: each changes some of `ferrum-view`'s fixtures, and the number is not known. The delta's plan has it before it adopts them.

**Reopens.** A count of changed fixtures that makes the step dearer than doing it after the view. A caller that relies on a decoration that survives the replacement of its surroundings.

**Checked against.** `oracle/design/enclosed-selection.ts` and `oracle/design/state-rows.mts`, run on 2026-12-30, whose outputs the rows quote; a search of `mirrors/cm6/view/src` for what it maps, composes and filters (it gives no change filter); `F0090`'s `engine.patches`, which lists `ferrum-state`'s adopted rows. For `.020`: cm6 stores the state before it computes its slots (`mirrors/cm6/state/src/state.ts:58`) and a second read gives `Cyclic dependency` (run); Ferrum's `Transaction::state` builds again (its documentation in `crates/ferrum-state/src/transaction.rs`, `state.cm6.036.d1`).

Decided by the consultant, at S5 call 14.

## 2026-12-30 · S5 call 14 (3): what stands in for a screen in the tests, and what the fixtures cannot show
**Question.** The core is shown equal to cm6 by 7,728 recorded programs, but Ferrum has no browser to lay out text. What answers the core in the tests, how do we know its answers are right, and what is still not shown?

**Decision.** `design.md` §11.
- *One fake surface*, in a crate of its own inside `ferrum-view`'s tests, used by the replay, by this crate's tests and by the crates above. It uses the public API alone.
- *The fake is compared with Chromium directly*, apart from the core: a run records the page's own boxes for programs of the fixtures. A rule of the fake changes only with a run of the page beside it.
- *It watches the core while it answers*: ranges on character boundaries, drawn lengths that sum to the document's, one parent for each element, no question after the view closed, no cell left borrowed.
- *`unicode-bidi`* gives the displayed order of mixed text. It is a dependency of the fake alone.
- *Nine groups of written tests* (§11.2). For calls from inside a callback and for panics there, cm6 gives the expected values, one row per pair, from one run.
- *Benchmarks* of the whole path (§11.4), with no ratio against cm6's time, which holds the browser's layout.

**Why.**
- When a replay fails, the fault is in the core or in the fake. Without a check of the fake alone, whoever repairs it can bend either, and bending the fake hides a fault of the core for good. No fixture and no mutant would show it.
- The rule that no cell is borrowed during a callback protects every extension author, and one missed place is a crash in somebody's application. A test of a few calls would not show it. The pairs are computable, so a program writes them.
- `unicode-bidi` gave Chromium's order in all 23 recorded lines, isolates included.

**Alternatives.**
- *The fake as a feature of `ferrum-view`.* One crate fewer; lost because the library would carry test code and `unicode-bidi` in its manifest.
- *A module that each crate's tests include by path.* No manifest; lost because each crate compiles its own copy, and nothing says it uses the public API alone.
- *Publishing the fake*, so that authors of extensions test without a window. A real gain over cm6, where they need a browser: `view.imp.096`, evaluated once its rules have settled.
- *A real text system in the tests.* Lost: its numbers are not the recorded ones, and vary by machine.
- *The order of mixed text from the core's own analysis.* No dependency; lost because that analysis differs from the browser's in known cases (Q95, Q96, Q100), which the fake exists to show.

**Confidence.** High on the crate, on the comparison with Chromium and on `unicode-bidi`. Medium on the price of the run, the first that records a page's answers apart from an op.

**Reopens.** A box the page gives that no rule of §11.1's table produces. A public API that the fake cannot be written on: that is a gap of §10, not of the fake.

**Checked against.** `oracle/design/bidi-order.rs` (23 of 23) and `oracle/design/nested-fake.sh` (tests pass, the package leaves the fake out), run on 2026-12-30; `python3 .claude/hooks/guard.py paths` for the `test-writer` and the `implementer` on `crates/ferrum-view/tests/fake/` and for the `spec-auditor` on `oracle/surface/` and `oracle/reentry/`; the `fake` of the rows of `render`, `heights` and `motion` in `raw/contracts.jsonl` beside §10.1's methods. The run it orders writes under `docs/parity/ferrum-view/oracle/` files no gate reads; `answers.jsonl` and `matrix.jsonl` are read first by the tests.

Decided by the consultant, at S5 call 14.

## 2026-12-30 · S5 call 14 (4): what cm6 does only because of the browser, and who keeps a resolved look
**Question.** Which of cm6's mechanisms exist only because of JavaScript or the browser, and would another serve Ferrum better? And does the core or the surface keep the look it resolved for each drawn piece?

**Decision.** `design.md` §12.
- Five mechanisms are replaced with the same result, each with what shows it.
- Three stay, because their reason is the editor's and not the browser's.
- The surface keeps resolved looks. The section says exactly when a kept look is still good.
- The view uses no other thread. Measuring lines before they are drawn is a new candidate, `view.imp.097`.

**Why.**
- Most of the 370 distinct notes describe the DOM path, which D7 and D8 already left out. What remained was small: results passed in module variables, a cache by identity, arrays reused to spare the garbage collector.
- Module variables are the one with a risk. If a widget's function updates another editor in the middle of an update, both editors write the same variable.
- The surface already keeps the shaped line that a look went into. Keeping the look elsewhere would mean two things to drop at the same moment, and the core does not know that moment.
- "The same node and the same rules" is not enough to keep a look, though it seems so: when the editor gains the focus no line changes, and a rule on `cm-focused` changes how lines look. So the whole condition is written.

**Alternatives.**
- *A table of looks in the core.* One implementation for every surface; lost for the reasons above. If resolving proves slow, the table goes inside `StyleRules`, where it depends on the rules alone.
- *A parallel search for matches, or a height map on another thread.* Lost for now: the work follows what is drawn, no measurement asks for it, and it changes when a result is visible.
- *Dropping the update and measure phases.* Lost: extensions observe the order.

**Confidence.** High. The limit of 0.8 ms is a judgment, a tenth of a frame, and is checked when the crate is measured.

**Reopens.** A surface that cannot keep a value per node. A benchmark of §11.4 above its target whose time is in the view.

**Checked against.** The `stack` field of every row of `raw/behaviors.jsonl` (each distinct text read to its first 230 characters); the lines of `heightmap.ts`, `bidi.ts`, `keymap.ts` and `tile.ts` that §12.1 cites; the titles of the 96 rows of `raw/improvements.jsonl`, to give no opportunity two rows. No plan step is written.

Decided by the consultant, at S5 call 14.

## 2026-12-31 · S5 call 15 (1): a line break the tests could not see, a double click after a touch, two rows out of date; Q198, Q206, Q207
**Question.** Under a separator other than `"\n"`, a document read as one string looks the same whether a line feed ends a line or sits inside one: does any test show the difference (Q198)? Soon after a touch, does a double click select a word that grows on both sides, as elsewhere, or one with a fixed start (Q206)? And two rows of `raw/throws.jsonl` say what later fixtures contradict (Q207).

**Decision.**
- *Q198.* Nothing is added to `view` or `extension`. In `input` one case is owed: files dropped together under a separator (*Files dropped under a separator*, `plan.md` "Runs ordered").
- *Q206.* Reproduced: the range is directed (`design.md` §4.5, `view.cm6.064.d4`). `view.imp.098`, scheduled, makes it grow on both sides, as the same clicks do without a touch.
- *Q207.* Both rows get their text by a script the orchestrator runs (*Rows of Q206 and Q207*). `view.handlers.mousedown.B8` loses its open question in the same run.

**Why.**
- *Q198.* The question is where this crate could get it wrong. The view turns text into lines at nine places, all in the code of `input` and of composition; in `view` and `extension` the splitting is `ferrum-state`'s, shown by its own fixtures (`state.EditorState.toText.B2`, `state.EditorState^lineSeparator.B3`). So those two chunks' reads hide nothing of theirs. In `input`, every behavior with a separator has a fixture that reads each line, except the drop of several files: a Ferrum that joined them with a plain line feed would pass both of its fixtures and leave the person with one long line.
- *Q206.* cm6 is the floor, and six fixtures record it. The mark is missing because the browser owns that selection, so the better result is an improvement, made on code already shown equal. The table named the function for its ends; the evidence it was written from printed only the ends.

**Alternatives.**
- *Q198: a new field for the lines in every listener.* Lost: it regenerates two chunks to show what another crate's fixtures show.
- *Q206: undirectional now.* It is what the person editing wants, and simpler by one word. Lost to the order of the work: six fixtures would leave the comparison with cm6, and the delta adds it with its own reference.

**Confidence.** High on all three.

**Reopens.** A place of the view outside `input` that makes a `Text` from a string.

**Checked against.** A search of `mirrors/cm6/view/src/` for `toText`, `Text.of` and `lineBreak`; a count over `fixtures/input.jsonl` of the fixtures with `ext.lineSeparator` by behavior and by whether a line's text is read (`view.handlers.drop.B3`: 2 blind, 0 visible; each other behavior at least 2 visible); the outputs of F1696, F1700 and F1702; `mirrors/cm6/view/src/editorview.ts:306-320`; the script run on a copy of both files (two rows and one row changed).

Decided by the consultant, at S5 call 15.

## 2026-12-31 · S5 call 15 (2): what the tests do with each recorded program; another browser's results
**Question.** The specification holds 7,793 recorded programs of cm6. Ferrum's tests run each of them again on Ferrum. For each operation a program uses, what does the test call, what does it compare, and what has nothing in Ferrum to compare with?

**Decision.**
- *The rules* are `design.md` §13, on top of `ferrum-state`'s. The rows of eight chunks are in `raw/replay.jsonl` (477; `input` and `render` are call 16's). A new value, `fake`, marks an operation that only sets the test's page or reads what the page alone decides.
- *Another browser's results* (nobody asked). 1,137 programs name a platform, and 521 of them name Safari, Firefox or iOS, where the browser is Safari's. cm6 ran those with that browser's own work-arounds, which `design.md` §4.6 leaves out. They are compared with what cm6 gives when it believes it is in Chrome, on the operating system the program names. A run finds them (*The page Ferrum has*, `plan.md` "Runs ordered"), with a patch of cm6 kept in `oracle/ferrum-page/`.
- *Tooltips* inside a scaled or moved container are compared the same way, in window coordinates. This replaces call 4's plan of converting the recorded places by arithmetic (`view.cm6.217.d1`).
- *Three forms* the rows needed: the special-character function may return nothing (§6.4); `then` on a dialog's result can be called more than once (§9.4); `bidi_spans` gives the cache's own shared list (§9.4).
- *Decision rows.* `view.cm6.004.d1` and `view.cm6.064.d4` now say what is left out of their fixtures and what is still compared; `view.cm6.182.d3` leaves out nothing; `view.cm6.014.d1` also leaves out F0301 of `view`, a wait for a key that Android sends late.
- *What stops a program*: a text or a selection the page changes by itself (`view`), a gutter marker that removes itself, and a page without a microtask queue (`gutter`). A written test takes the place of the second (§11.2).

**Why.**
- *Only what the page decides is no evidence.* A box or a scroll offset read from the fake follows from what the core drew. Counting such a read as nothing would hide that a fixture does show a behavior; counting the page's own clock as something would claim evidence there is not.
- *Another browser.* Left alone, these fixtures would fail in the implementation with no error in the code, or lead an implementer to port a Safari work-around the design leaves out. Reading cannot find them: of the programs that name a browser, only those that reach a work-around change.
- *The arithmetic for tooltips* fails in a scaled editor. cm6 measures the tooltip there at its scaled size, so its choice of side can differ, and not only its place.
- *`window.onerror`.* Ferrum has none, and my first rows stopped the 51 programs that install it. In 36 of them it is never called, and in the others it receives the error and its context, which Ferrum's error writer receives too. So they run whole.
- *A panel group given a stray element*: only the element has nothing to compare with. The order of the panels' calls in the same programs is compared.
- *Two height maps.* cm6 changes a map in place where it can, and a program can still read the old one. The editor never does: it keeps the result. So the row says which of the two a later read means.

**Alternatives.**
- *Leave out every fixture recorded for another browser.* Simple, but it drops most of what is shown of iOS and Android, whose operating system Ferrum does support.
- *Port the work-arounds.* They answer defects of browsers Ferrum does not run in.
- *Rows only where the gate asks for one.* The gate asks nothing of an operation that is public API. 44 of those read the page or need a conversion before they are compared, and without a row the author of the tests would have to guess.

**Confidence.** High on the rules and on the rows whose operations have a direct counterpart. Medium on the list of the changed fixtures until the run gives it, since it was tried on 18 of them only.

**Reopens.** A fixture the run changes for a reason that is neither an engine flag nor the place of a tooltip. A call of the test's author that a row does not settle.

**Checked against.** `tools/oracle_patch.py` `differ`, which writes each changed fixture's output; the patch tried on 18 `tooltip` fixtures (`position`, a transformed ancestor, a scaled editor): places in window coordinates, the boxes as recorded except those of a scaled editor and one rounding of 1/64 px (F0504). `tools/spec_check.py`, which accepts the seven values of `how`. A count of `input.platform` over the ten fixture files. The `onerror` entries of `view` and `extension` (all from `logException`: 11 programs of `extension` and 4 of `view` hold one, 36 none). The `view.walk` results of `motion`: a walk by character or by group ends in the 36 programs that hold one where the range returned equals the one given, and a vertical one never. Every op of the eight chunks was matched to a row by a script that names what is missing.

Decided by the consultant, at S5 call 15.

## 2026-12-31 · S5 call 16 (1): eight looks a browser computes in another way than the design said; Q208 to Q215
**Question.** `design.md` §5 says how a theme's text becomes the look of a piece of text. The run *Theme resolution* asked Chromium for 408 looks, and eight points came out different or were not said. Which does Ferrum follow?

**Decision.** The browser's, in all eight. The text is `design.md` §5.1, §5.2, §5.4 and §5.5.
- *Line height in percent* (Q208): a length, worked out where it is declared and inherited so.
- *`currentColor` inherited* (Q209): each piece takes its own color.
- *Collapsing spaces in an editable text* (Q210): they do not collapse, whatever a theme says. In a text that is not editable, and in a widget, the theme's value stands.
- *Widths under the style `none`* (Q211): a border's width is inherited as declared and takes no room; an outline keeps its width and is not drawn.
- *Border and outline widths* (Q212): whole device pixels, rounded down, at least one. The function that resolves a look is told how many device pixels a logical one has.
- *Negative numbers* (Q213): the list of the properties that refuse one is now complete.
- *A `style` text cut short* (Q214): what is open is closed at the end, and the declaration counts.
- *Block elements* (Q215): their text is isolated from the text around it, also when a theme draws them in the line.

**Why.**
- *Q210 is the one a person editing would notice.* Were spaces to collapse, two spaces typed in a row would show as one, and the cursor would have two positions at one place. cm6 gives no reason for its rule, but its result is what an editor needs. The rule is Chrome's; other browsers were not run.
- *Q212.* cm6 writes its cursor as 1.2 px wide and lets the browser make it one sharp pixel on an ordinary screen. Left at 1.2, a surface would draw a blurred edge, and each surface its own. The width also moves the text after it, so it belongs in the one function all surfaces call.
- *Q209, Q211.* A resolved look that forgets the declared value cannot give a child what a browser gives it. So the look keeps the declared value, and two functions give the color and the width that are drawn.
- *Q208, Q213 to Q215* cost nothing to follow, and each difference would be a theme that looks one way in cm6 and another in Ferrum, with nobody told.

**Alternatives.**
- *Leave the rounding of borders to each surface.* It knows its screen. But then the place of the text after a border depends on the surface, and the tests on the fake would show nothing of it.
- *Refuse a `style` text cut short*, since it is a mistake. A browser hides it, and an application moved from cm6 would lose a color with no message.
- *Never collapse spaces in a text that is not editable either.* There cm6 obeys the theme, and an application that shows a note for reading may want it.

**Confidence.** High. Each rule was read from a run on this Chromium. Low cost to undo before the module `style` is written.

**Reopens.** A surface whose text system cannot draw a border on whole device pixels. A look read in Firefox or Safari that differs on Q210.

**Checked against.** `docs/parity/ferrum-view/oracle/d7/computed.html`, run at one, one and a half and two device pixels to a logical one, output in `computed.txt`: the properties that refuse a negative length, percentage and number; `letter-spacing` and `text-indent` in percent inherited as percentages, unlike `line-height`; `white-space` under `-webkit-user-modify` with that property alone, which the question had deduced; the eight block names; eleven texts cut short. The outputs of F1390, F1392, F1412, F1414, F1415, F1427, F1428, F1430, F1443 to F1445, F1447, F1448, F1462, F1652 and F1653 of `fixtures/render.jsonl`, read against the new text. `tools/spec_check.py:574`, by which a behavior with fixtures needs no `golden_note`.

Decided by the consultant, at S5 call 16.

## 2026-12-31 · S5 call 16 (2): what the tests do with each recorded program of `input` and `render`
Decided by the consultant, at S5 call 16.

**Question.** The 266 operations of the recorded programs of these two chunks that are more than a plain call, and those that only look plain: which of them does Ferrum's test run, which does it act out on the fake surface, and which have no counterpart?

**Decision.** 295 rows in `raw/replay.jsonl`, in the terms of `design.md` §13.2 as call 15 set them. `input`: 113. `render`: 182. §13 needs no new rule.
- *What a person does* (a key, a pointer, typed text, a composition, a file dropped) is done by the fake through the entry points of §10.3. A composition is its start, one update for each step in place of the marked text, and its end.
- *What the browser alone has* (its tree of nodes, the edit context that can be turned off, a flush of its observer) has no counterpart, and a program that needs a view in a shadow root stops there.
- *Fields of cm6's own input state that only the browser's path writes* are left out by name, and the others are compared.

**Why.** A row says what is compared, so an operation wrongly left out hides a difference for good. Each row marked as having no counterpart rests on a decision that says so (§2, §4, §6), and each one read in part names the parts.

**Alternatives.** *Leave out every fixture that types on a desktop page*, since Ferrum does not have that path. It was the plan until this call, and it would have left 132 programs of composition compared with nothing: entry (3).

**Confidence.** High on the counts, which a script checks against the operations; medium on single rows of `render`, whose drawn elements no code reads yet.

**Reopens.** The replayer meets an operation whose row does not say what to compare.

**Binding text.** `raw/replay.jsonl`; `design.md` §5.6 (a declaration with no form is left out of both sides and listed), and its header, which says no longer that §13 waits for this call.

**Checked against.** `python3 tools/spec_facts.py ferrum-view`'s files in `.scratch/s5/ferrum-view/`; `raw/units.jsonl` for each field and function named; the script that wrote the rows finds no operation without one and none that does not exist.

## 2026-12-31 · S5 call 16 (3): one reference for "cm6 as Ferrum is"; text typed under `\r\n`; two cursors and an input method
Decided by the consultant, at S5 call 16. Nobody had asked the first and the last.

**Question.** Nine lists held the recorded programs whose result Ferrum changes on purpose, one list for each mechanism, each made by a patch of cm6 with that mechanism alone. Which output does a program on two lists take? And what do the programs that type text on a desktop page compare with, when Ferrum takes the path cm6 takes on Android?

**Decision.**
- *One patch.* `oracle/ferrum-page/cm6.patch` makes cm6 what Ferrum is, all at once, and a second part, `nodes.patch`, is for `render` alone. A fixture whose output it changes is compared with the output under the patch. The eight other lists and their patches are gone. `design.md` §4.7 says what the patch writes, and *Ferrum's cm6* in the plan makes the list.
- *`view.cm6.055.d7`.* The text a person replaces is compared as the editor holds it, not joined with the document's line separator.
- *The marked text moves with its text* (§4.8), a duty of each surface.
- *A key does what a binding does* (§4.8): in a view with no keymap, Enter and Backspace change nothing.
- The three groups of the element list: the compositions take their output from the new patch; the two that read a tile no longer drawn leave those reads out; the two in which the program writes into a drawn element have no counterpart.

**Why.**
- *The lists were wrong in ways no reading had shown.* Under the whole patch the outputs of `input` that change are 169. Sixty-nine of them were on no list: Ferrum would have failed on each, and somebody would have had to find out why one at a time. `view` has 172 more, `heights` 59. One measure explains nearly all of the last: cm6's text protocol asks for one after each change, to tell the platform where the cursor is. Thirty-seven names on the composition list no longer existed. The eight programs on two lists had their right output on neither.
- *And 132 programs of composition had nothing to be compared with.* They were to be left out, as another path's. With cm6 made to take Ferrum's path on the same page, each gives an answer.
- *Text under `\r\n`.* The new outputs showed two programs that lost what was typed. cm6's protocol path reads the replaced text joined with the document's separator, so with `\r\n` each line break counts double. Typing over a selection of two lines then fails, or takes a character after it. cm6 on a desktop does not do this. Ferrum took the protocol path for everybody, so a fault that in cm6 is met on some phones would have been met by everyone who keeps Windows line endings. The floor is what cm6 gives a person at a desk, and that is what Ferrum gives.
- *Two cursors.* The new outputs showed a third fault. With two cursors and an input method that composes in steps, Chrome keeps the composed text's place as a number and does not move it when the editor writes the copy at the first cursor. The next step replaces whatever stands at the old place: "é" and a line break, in F1533. Dead keys are such an input method, so on a system that sends them this way, anyone who types "é" with two cursors would meet it. The place belongs to the surface, so the rule is written where surfaces are told what to deliver, and the patch does the same, so that the tests expect the right text.

**Alternatives.**
- *Keep one list for each mechanism and run the shared programs twice.* Lost: eight programs would be repaired, and the 69 and the 172 would stay unknown.
- *Reproduce the `\r\n` fault and schedule its repair.* Lost: the rule that keeps cm6's oddities protects what a cm6 user has, and at a desk no cm6 user has this one.
- *Have the core treat a second cursor's copy as cm6 treats a program's change during a composition* (stop telling the platform until the composition ends). It would protect a surface that forgets. Lost for now: it makes the platform's copy of the text wrong for the length of every composition with two cursors, which a native input method reads. A first surface that cannot move its marked text reopens it.
- *Leave out the measure the protocol asks for.* Lost: the platform must learn where the cursor went, to place its list of candidates.

**Confidence.** High on the one reference and on `\r\n`: both are runs. High that the marked text must move, medium that every native system lets a surface do it: macOS asks the application for the marked range, and what Windows does was not read here; no surface has run.

**Reopens.** A second run of the patch that gives another output for a fixture. A surface whose platform does not let the marked range move. A fixture whose output under the patch no section of the design explains.

**Binding text.** `design.md` §4.6, §4.7, §4.8. `raw/decisions.jsonl` `view.cm6.055.d7`. `raw/improvements.jsonl` `view.imp.099`, and the references of `view.imp.006` and `view.imp.012`. `plan.md` "Runs ordered", *Ferrum's cm6*. `tools/oracle_patch.py` `differ` (several patches as one, `--out`, `--except`).

**Checked against.** `python3 tools/oracle_patch.py ferrum-view differ` with the patch on every chunk, as it stood before the marked text was made to move, so that the ordered run's counts may differ by the programs with two cursors (the first run of `tooltip` was cut by a change of the runner, and its outputs are the ordered run's to give); fixtures whose output changes: `input` 169, `view` 174, `render` 157, `heights` 59, `layer` 24, `gutter` 15, `extension` 5, `motion` 2. The outputs of the eight old lists: equal under the whole patch for the compositionend, engine-flag, text-cut, marker and gutter lists, and for 82 of the 101 of the element list, the other 19 being compositions and programs whose viewport moved. The measure request taken out of the patch: eleven of twelve fixtures of six chunks give their recorded output again. F1433 and F1537 recorded, under the patch without `d7`, and with it; F1471 and F1591 with it. The 99 fixtures of `input` that compose, with the marked text left and moved: F1533 alone differs, and each cursor then has the composed text. F1426 to F1428 of `render`. `mirrors/cm6/view/src/domobserver.ts:585-628`, `:680-776`.

## 2026-12-31 · S5 call 16 (4): the programs that kill a survivor (Q200), and thirteen parts of cm6 that nothing specified
Decided by the consultant, at S5 call 16. Nobody had asked the second part.

**Question.** *Standing equivalents* ran new programs against the changes of cm6's code that no recorded program notices and that a person had judged harmless. Twenty-four such judgments were contradicted. Which of them hide something Ferrum must do?

**Decision.**
- *Five are real and get a fixture:* `heights` 671, 672 and 674, `tooltip` 367, `input` 635.
- *Ten rows of `input` (158 to 161, 164, 165, 169, 226 to 228; 165 was not among the killed ones) were judged by a premise that is no longer true.* They say "only in code Ferrum does not have": the window of text the platform's input method sees. Since call 7 the core has that window (§4.8), and nobody had changed the list of what is ported. So thirteen parts of `EditContextManager` had no behavior, no fixture and no test planned. They become part of the specification: *The text window* in the plan.
- *The rest hold for Ferrum, whatever a cm6 page shows.* `input` 3, 34, 194, 196, 198 and 199 act only in code that is not ported (keys on iOS, a last key only the browser's path passes, the work-around for a missed end of a composition). `tooltip` 75 and 80 act only on a tooltip's `position` and `parent`, which Ferrum does not have (§4.7). `view` 226 needs a change sent to a destroyed view, which Ferrum's types refuse (§2). `input` 293 holds with another reason than its row gives, and the run writes it.

**Why.** The thirteen parts are the finding that matters. The window decides where text lands when a person types into a long note, and what an input method reads. It would have been written from the design's one paragraph, and conformance would have found nothing to compare it with. The cause: call 7 wrote in the design that the core keeps the window and did not read the list where, eleven days before, the same parts had been left out with the opposite reason. The later question about the killed rows is what led there.

**Alternatives.**
- *Let the surface keep the window, as the old reason says.* Lost: call 7's reasons stand (one behavior on every platform, shown by tests without a window), and the edit context's text, its limits and its moves are what an input method sees.
- *Write the fixtures of the window with the implementation.* Lost: they are recorded from cm6 and need no code, and the approval would pass a specification with a hole.
- *One run for everything.* Lost: `heights` and `tooltip` share nothing with the window, and the run would pass the size at which a worker's context is cut.

**Confidence.** High on the five and on the window. High on the rest: each rests on a decision that already stands, not on the killing program.

**Reopens.** A further row of the ten chunks whose reason names a unit that a section of the design has since taken in: *Design facts* and call 18 read for it.

**Binding text.** `plan.md` "Runs ordered", *The text window*, *Standing cases* (which take *Files dropped under a separator*). `questions.md`: Q200 removed. `tools/spec_mutants.py` `--ids new`.

**Checked against.** `docs/parity/ferrum-view/raw/units.jsonl`, the fourteen rows of `domobserver.ts` from line 564 on disposed `DROP` (the fourteenth, `destroy`, stays); `docs/parity/ferrum-view/raw/behaviors.jsonl`, whose rows of `EditContextManager` are the constructor's thirteen and the handler table's; `docs/parity/ferrum-view/raw/input-mutants.jsonl`, `heights-`, `tooltip-` and `view-mutants.jsonl`, the rows named; `docs/parity/ferrum-view/oracle/standing/input.jsonl` and the other files there. `tools/spec_mutants.py ferrum-view motion --ids new --write` on a copy of `raw/` with four rows taken out: the four are run and written back. `python3 .claude/hooks/guard.py paths spec-auditor` on the paths of both runs: none outside. The programs of `heights` and `tooltip` were not run again here; the orchestrator's runs of them are in Q200.

## 2026-12-31 · Between S5 calls 16 and 17 (1): an update made while another prepares; Q216
Decided by the consultant. The second moment (a function asked about focus) nobody had asked about.

**Question.** When the view receives a change, it first computes the new state, and only then marks itself as busy. A function of the application called in between can change the view. cm6 accepts that inner change, and the outer one then draws over a document it was not made for. What does Ferrum do?

**Decision.** The inner change stands. The outer one is refused with cm6's own message, "Trying to update state with a transaction that doesn't start from the previous state", before it touches anything. The view compares the state it holds with the one it started from, after computing the states and again after asking the `focus_change_effect` functions. It is an improvement, `view.imp.100`, made with the design and not later.

**Why.**
- *What cm6 leaves is broken.* The state says "aone two" and the screen "Xone two". Every later keystroke is drawn on the wrong text. When the inner call was `set_state`, the next frame fails too, with an error of the JavaScript engine for which Ferrum has no words.
- *cm6 already refuses the same thing at another moment.* An application that computes the state itself, in `dispatchTransactions`, and calls `update` with a transaction made before another change gets exactly this message. The only difference is who computed the state, which the application cannot see.
- *It costs one comparison of two handles for each update.*
- *It waits for nothing.* An improvement normally follows a proven floor. This floor would be code and tests for a view the design promises never to leave (§1.3, D13), so D16 now says that such a result is not built first.

**Alternatives.**
- *Reproduce cm6.* Lost: no message for the engine's error, a view whose text and drawing differ, and in a text with accents a panic whose place depends on the letters.
- *Refuse the inner call, by marking the view busy earlier.* Lost: calls that cm6 answers would fail, and the same function would be refused or not depending on whether somebody had read the state before.
- *Keep both changes, by computing the outer one again on the new state.* Lost: a transaction's positions belong to the document it was made for, and the application is the one that knows whether it still wants it.

**Confidence.** High. **Reopens.** A public package of cm6 whose field changes the view from inside its own update and relies on what follows.

**Binding text.** `design.md` §1.6, §4.7, §9.2, §11.2; `raw/improvements.jsonl` `view.imp.100`; `raw/decisions.jsonl` `view.cm6.014.d3`; `.claude/rules/decisions.md` D16; `plan.md` "Runs ordered", *Re-entry as Ferrum is*; `oracle/reentry/gen.ts` (`--ferrum`) and `interp.ts` (the new kind); `tools/oracle_patch.py` `run`.

**Checked against.** `docs/parity/ferrum-view/oracle/reentry/matrix.jsonl`, the six pairs. `mirrors/cm6/view/src/editorview.ts:253-308`. `python3 tools/oracle_patch.py ferrum-view run … --patch` with the section joined to `cm6.patch`: it applies, and the module a script loads holds the comparison. `tools/oracle_patch.py` `run_script` gave a script that opens a page the plain cm6, because it did not name the patched copy to the page; it does now, and no recorded result came from such a run. `gen.ts --ferrum` without a patched copy refuses to start. No page was opened, since another run had the browser: what the six pairs and the new kind give under the patch is a prediction, which the ordered run settles.

## 2026-12-31 · Between S5 calls 16 and 17 (2): a position kept while the application's code runs; Q217
Decided by the consultant.

**Question.** A person drags text and drops it. cm6 notes where, then asks the application whether this moves or copies, then uses the note. If the application changed the document while answering, the note is about the old one and the text lands in the wrong place. Does Ferrum keep that?

**Decision.** Yes, until the improvement delta, where it is repaired (`view.imp.101`, scheduled). The same happens to typed text when an input handler changes the document and lets the normal insert go on; that one is `view.imp.102`, a candidate for the delta.

**Why.**
- *The floor can be built and proven.* The view stays whole, its drawing agrees with its document, and cm6's result is a plain text that a test can compare. It is a wrong place, not a broken view, so the usual order holds: first cm6's result, then the better one.
- *In a text with accents the old place can fall inside a letter.* Ferrum then reports a broken precondition and that drop does nothing. cm6 has no such case, and it is the reason to schedule the repair and not only to list it.
- *The repair of the drop is a change of order:* ask first, read the places after. The view already moves the dragged range through every change.
- *The typed text is less clear.* A handler can be counting on the old offsets, through the default insert it is given. That is weighed at the delta, with the result shown.

**Alternatives.** *Repair both now.* Lost: nothing forces it, and the two results are the floor that shows the repair changes nothing else. *Move the old place to a letter's edge.* Lost: it hides a wrong place behind another wrong place.

**Confidence.** High on the order; medium that `view.imp.102` will be adopted as written. **Reopens.** An extension of the first consumer that changes the document in one of these functions before the delta.

**Binding text.** `design.md` §9.2; `raw/improvements.jsonl` `view.imp.101`, `view.imp.102`. The pairs keep the values of `matrix.jsonl`.

**Checked against.** `matrix.jsonl`, kinds `EditorView^dragMovesSelection` and `EditorView^inputHandler` with `dispatch`, `update` and `setState`; `mirrors/cm6/view/src/input.ts:735-752`; `mirrors/cm6/view/src/domchange.ts:207-214`. The case inside a letter is deduced from D1, not run.

## 2026-12-31 · Between S5 calls 16 and 17 (3): what is drawn after a widget's clean-up fails; Q218
Decided by the consultant.

**Question.** After an extension's function fails, what is on the screen at the next change? The design and the recorded table seemed to disagree for six functions.

**Decision.** The design's rule stands, and the six are two cases.
- *Five functions* (decorations of a plugin and of either facet, block wrappers, a placeholder's content) fail before the drawing is touched. The old drawing stays, whole and out of date, and the next change is applied to it. Ferrum gives cm6's text, the table's, until `view.imp.026` draws again from the state.
- *A widget's `destroy`* fails after the new drawing is in place. In Ferrum that drawing is complete, and the next change gives the document. cm6 shows one line, "a". The test takes the row's document as the expected drawing.
- *Repair of the cause:* `view.imp.103`, scheduled for the delta: such a failure is caught and reported like a plugin's, and the update goes on.
- `ferrum-view` has no release tag before `view.imp.026` is made.

**Why.** cm6 measures the pieces of a new drawing in a later step, which the failure skips; the next change then finds pieces of length zero and keeps nothing. Ferrum knows a piece's length when it makes it (§6.2), because its pieces never change afterwards. To show cm6's "a" it would have to forget lengths on purpose. The five others need no such thing: the same steps in the same order give the same text. They get worse in Ferrum in one respect: in a text with accents, an edit applied to an old drawing can cut a letter in two and fail again at each keystroke. That is why the release waits for the repair.

**Alternatives.** *Reproduce "a".* Lost: an emptied editor, for a widget's faulty clean-up, bought with code that exists only to lose it. *Bring `view.imp.026` into the design, as `view.imp.100`.* Lost, and it is the closer call: here the floor is a text a fixture already holds (F0040), it does not fail again by itself, and the repair touches every way out of an update, which is better seen on proven code. *Leave the recorded table to win everywhere.* Lost: the table is evidence of cm6, not a list of what Ferrum must do.

**Confidence.** High on `destroy`; high on the four decoration and wrapper rows and on the placeholder, whose text under the port was traced by hand. **Reopens.** A first run of the test in which one of the five gives another text than the table.

**Binding text.** `design.md` §1.3, §11.2; `raw/improvements.jsonl` `view.imp.026` (note), `view.imp.103`.

**Checked against.** `matrix.jsonl`, the "throw" rows of the six kinds; `mirrors/cm6/view/src/docview.ts:127-130`, `:581-587`; `mirrors/cm6/view/src/tile.ts:478-481`; `fixtures/view.jsonl` F0040. The table was recorded on cm6's desktop path, whose page types into its own text before cm6 reads it: the "throw" row of `EditorView^inputHandler` shows a "z" the document never had. So both tests take a row from `ferrum.jsonl`, cm6 on Ferrum's path, where that run gives another one.

## 2026-12-31 · S5 call 17: how the implementation runs
Decided by the consultant.

**Question.** In what order is `ferrum-view` built, who writes what, how is each step checked, and what will it cost?

**Decision.** Ten units, one at a time, each with its checks written before its code by somebody who has not seen that code. The order is the shortest way to a drawn editor, and then the features: heights (the pilot), style, the view, the drawing, cursor motion, input, decorations, gutters, layers, tooltips. Before them come the changes to the checking tool, the skeleton and the program that replays the fixtures; the fake surface comes after the styles. About 39 million tokens are expected, in 39 worker runs, some 20 repairs of checks and some 25 consultant calls.

**Why.**
- *`ferrum-state`'s order does not carry over.* There each group of fixtures ran as soon as its own unit existed. Here only 1,244 of 8,302 fixtures run without a mounted view. Until a view can be drawn, most of the evidence is silent, so whatever is not needed for the first drawing waits.
- *Heights are the pilot* because they are the one large part that runs alone: 390 fixtures and 24 cases of cm6's own tests, over code dense enough to price the rest.
- *Two groups of fixtures are begun before they can end.* The programs that need no view are used at once; the operations left are marked with the unit that will write them. So nothing is forgotten, and the pilot does not wait for the fake surface.
- *Input comes before gutters and tooltips*, although a person would call it the last piece: 579 of their programs press a key or move the pointer, and only 45 of `input`'s draw a gutter.
- *The tests of re-entry come with the first drawing.* They show that an application's function may call the view while the view is calling it. In Rust, a wrong answer there is a crash, and the rule shapes all the code of the core. Found at the end, it would be repaired ten times.
- *One replayer, read from where it is.* `ferrum-view`'s tests include `ferrum-state`'s modules by path. A copy would be repaired in one place and not in the other.
- *Combination fixtures* (call 1's rule) need no list of what each one reaches: a program that arrives at a part not yet written says so by itself, and every other one counts from that moment.
- *The cost* is computed from what `ferrum-state`'s steps really cost. Half of most test-writing runs is reading that does not depend on their size, so runs are not cut small.

**Alternatives.**
- *One unit per group of fixtures, in the specification's order.* Lost: the first four units would be written without a program that runs.
- *Everything the drawing needs as one unit.* Lost: about 3,000 lines of cm6 before the first check of any of them; the heights, the styles and the state of the view can each be shown first.
- *The fake surface first of all.* Lost: nothing could test it, and the pilot does not need it. It comes when the styles it lays out by exist.
- *A crate for the shared replayer.* Lost for now: it would move files that several tools and `ferrum-state`'s gates name, to save compiling them once more. It is the better form if a third crate finds the shared path in its way.
- *Several workers at a time on gutters, layers and tooltips.* Lost: they share one build, which a half-written module stops, and a separate copy of the tree lacks the harness and cm6's source.

**Confidence.** High on the order and on the combination rule. Medium on the figures: three constants fitted on five steps, and a guess for operations whose name an earlier group already has. Medium on the first meeting of core and fake, where two new things are debugged together; the 871 recorded layouts of Chromium are there to tell one's fault from the other's.

**Reopens.** The pilot review, which refits the figures and may join two runs of one group. A unit whose fixtures wait, in number, for a unit placed after it. *Design facts* or call 18 finding the design wrong at the rate that orders more reading.

**Binding text.** `docs/parity/ferrum-view/plan.md` "Implementation".

**Checked against.** `tools/impl_check.py`: `units` (run on the new table: it reads nine of the ten units, drops U2, which has no chunk, and finds no `webtest-` file and cm6's file names for modules, which are changes 1 and 2), `ported`, `annotation_scan`, `registry`, `checks`, `code`, `skeleton`, `core`, `improved_counts`, `error_entries`, `tests_unchanged`, `handoff`, each read for the change that names it; `units`' callers in `tools/conf_check.py`. `tools/trace_diff.py` `main`, which runs plain cm6. `python3 .claude/hooks/guard.py paths`: a `test-writer` may write the fake and `ferrum-state`'s driver, an `implementer` may not write the fake. Counts by scripts over `fixtures/*.jsonl` (the operations each program names), `raw/fixture-ops.jsonl` (887 names, 171 shared), the interpreters' code, `raw/tests.jsonl` (207, 67 and 120 cases by class; 101 of the 120 name behaviors that all have fixtures), `raw/inventory.jsonl`, `raw/behaviors.jsonl`, and the lines of `mirrors/cm6/view/src/` outside the spans of dropped units, with *The text window* still changing `input`'s. The inclusion by path was tried on two small crates: a module of the first, reached through `crate::replay::…` from the second's test, ran with the first's `__test` feature. The rates: `python3 tools/ledger.py report ferrum-state`, five checks steps and four code steps. No browser was opened and no tool was changed.

## 2026-12-31 · Between S5 calls 17 and 18: the platform's copy of the text is always the document's; Q219 to Q224, `view.imp.099`
Decided by the consultant. It takes back one point of "2026-12-31 · S5 call 16 (3)": who moves the marked text.

**Question.** An input method (Japanese typing, a phone-like keyboard, the correction of a word) does not see the note. It sees a copy of the text around the cursor, and names places in that copy. cm6 keeps such a copy on Android alone; Ferrum keeps it on every platform. The first recorded run of that code found six ways for the copy, or the cursor, to come apart from the note. Which does Ferrum reproduce?

**Decision.** None. One rule settles them: when the editor has finished with an input, the platform's copy is the note's text there, and its cursor is the editor's.
- *Q221.* A bracket typed with two cursors, or any typed text the editor alters, is taken back from the copy before anything else is written to it.
- *Q224.* A cursor the platform moved and the editor did not accept goes back to where the editor has it.
- *Q223.* A failure in the middle of a typed text leaves nothing waiting: the copy is put right as the failure is reported. Without the drift (next item) no place named by the platform can fall outside the note.
- *Q222, `view.imp.099`.* The text being composed is a range the core knows and moves with every change of the note, and the core tells the surface where it stands. cm6 instead stops updating the copy when something else changes ("drift") and counts from the place where the composition began. That count is what put a composed word over other letters. The improvement row is closed: its fault has no place in this design.
- *Q219.* After typing over a selection longer than the copy, the cursor stands after the typed text, not thousands of characters below it.
- *Q220.* The size of the copy counts as cm6 counts it, in UTF-16 units, so that a person writing Chinese does not get a third of the context. Where an end would cut a character in two, the copy takes the whole character.

**Why.**
- *The floor is what cm6 gives a person at a desk*, as in `view.cm6.055.d7`. There cm6 reads the document back after each input and restores a selection that was not taken; none of the six exists. Its own tests of that path ask that a change elsewhere leave a composition in place (`webtest-composition#17`, `#18`, `#19`, `#24`).
- *The drift is a work-around*, and its comment says so: Chrome's `EditContext` "does not respond well to having its content updated during a composition". The changelog names the case it came from: autocompletion while composing on Samsung's phone keyboard (6.36.3). Whether Chrome or that keyboard is at fault, nothing read here says. Either way it belongs to one platform: the surface there delays what it tells the keyboard and maps the places the keyboard names meanwhile (§4.8, §4.9), while the core and every other platform keep a right copy. Android is a platform Ferrum will have (`dev/maintainer/instructions/2026-12-31-celular.md`), so this duty is written for its surface now.
- *Why the core moves the marked text now.* Call 16 made it each surface's duty, to be done from the replaced text it is told of. When the whole copy is written anew, nothing in that order says where the marked text went, and a change before the copy reaches no surface at all. Only the core sees every change.
- *Every one of these errors is silent.* The person sees a letter in another word, minutes later. A rule that a test surface checks after every input finds the seventh case too, without anybody thinking of it.

**Found beyond the questions, and settled by the rule.** A refused text over a selection longer than the copy left the copy thousands of characters wrong. An empty message of the platform cut such a selection short. The rewrite of a period into a space (macOS, with correction off) left a period in the copy.

**Alternatives.**
- *Keep the drift and repair its count* (the reference `view.imp.099` named). Lost: it repairs one of the ways to a wrong place and keeps a copy that is wrong for the length of every composition with a change beside it.
- *Reproduce cm6 now and repair at the improvement delta.* Lost: the floor is not Android's; and an order to the surface added later would change the contract every surface implements.
- *Leave the marked text to the surface.* Lost, above.
- *End the composition when something else changes.* Lost: cm6's tests ask for the opposite, and a person composing while a colleague edits would lose the word at each of the colleague's keys.
- *Count the copy in bytes.* Lost to D1's rule on amounts, which postdates the sentence of §4.8 that said bytes.

**Confidence.** High on the rule and on five of the six. Medium-high on the marked text: the composed text ends where it should in every recorded program, but on a model of Chrome, and no native surface has run. A platform that cannot be told of a change while it composes is provided for in §4.8, by delay.

**Reopens.** *The window's rule, checked* printing a record that breaks the rule on Chrome. The first surface showing a platform that ends the composition when its copy changes: then that surface delays, and if most must, the order is thought over.

**Binding text.** `design.md` §4.1, §4.7, §4.8, §4.9, §10.2, §11.1; `raw/decisions.jsonl` `view.cm6.055.d8` to `.d11`; `raw/improvements.jsonl` `view.imp.099` (declined), notes of `.026` and `.052`; `raw/replay.jsonl` `ec.calls`, `ec.read`, `input.compose`; `oracle/ferrum-page/cm6.patch`, the section of `domobserver.ts`; `oracle/ferrum-page/window.py`; `plan.md` "Runs ordered", *The window's rule* and *The window's rule, checked*.

**Checked against.** No browser was opened: another run had it. The new section was tried in Node on jsdom with a model of Chrome's `EditContext`, written for this call. The model gave the recorded output of F1714 to F1923 for all but four programs, which read rectangles (F1867, F1868, F1901, F1908), with cm6 plain and with the patch as it stood. With the new section 50 of the 205 android programs change, all of the cases above; `window.py` prints 72 records that break the rule in the committed outputs and none in the model's. Eight programs for what no fixture holds: with the old section six break the rule, one cuts the selection short and one is right already; with the new one all are right. The older programs of `input` are weaker evidence: the model agrees with Chrome less often and fails on about half of those of Linux and macOS; of those it runs, six change (F0958, F0960, F1487, F1558, F1590, F1591). In F1900 the program names places of a copy the platform no longer holds, so its text lands on the next line: defined, but nothing a surface does. The patch file applies to the harness's cm6 and gives the tree the model ran. `tools/oracle_patch.py` `patched` and `differ`, `tools/spec_check.py`'s reading of `raw/decisions.jsonl` and `raw/replay.jsonl`, `python3 .claude/hooks/guard.py paths spec-auditor` on the ordered run's files (0 outside). `mirrors/cm6/view/src/domobserver.ts:402-425`, `:552-781`; `mirrors/cm6/view/test/webtest-composition.ts:6`. Not verified: what each native system does with a change of the text during a composition.

## 2026-12-31 · Between S5 calls 17 and 18 (2): what was let through about phones; a selection the platform makes
Decided by the consultant, on the maintainer's directive that a phone is not a remote possibility (`docs/decisions/foundation.md` "2026-12-31 · Phones are a platform Ferrum will have", D18).

**Question.** Did the choices already made for this crate dismiss something because it serves a phone only?

**Found.** The sixteen units left out with Android, iOS or touch in their reason were read again, and the phone branches inside other units. All sixteen hold: they guess, from what a browser lets a page see, which key a phone's keyboard meant or which end of a selection a finger drags, or work around momentum scrolling, or keep a page's nodes from being touched while composing, and a native surface is told these things (D8; `view.cm6.054.d1` for the scroll). What was wrong was elsewhere, in two rows whose reason names no phone:
- *`DOMChange` and `applyDOMChange` were left out whole.* They read typed text back from the page, which Ferrum does not do; but half of them reads a selection the browser made by itself. That half is how a selection handle, a long press, the system's "Select all" and a screen reader reach cm6. S5 found it for a mouse press (`view.handlers.mousedown.B8`) and for nothing else. As the design stood, a finger could not select text in a note opened for reading, on any platform, since the text-input protocol is silent there.
- *One character on Android.* cm6 takes the deletion of one unit beside the cursor for Backspace. Nothing said how Ferrum counts it, and no fixture deletes a single letter that is not ASCII: a count in bytes would have passed every test and lost Backspace's bindings at each `ã`.
- *Which shortcuts Android has* rested on a deduction in a behavior row and was missing from the design: `linux` is true there.

**Decision.** (1) An entry point `ViewInput::select(anchor, head)`, giving what cm6 gives: `design.md` §4.11. (2) The character is one UTF-16 unit, `view.cm6.055.d12`; an emoji counting as one is an improvement, `view.imp.104`, at the delta. (3) Android has the `linux` bindings: §4.6. (4) Fixtures of (1) and (2) are ordered with *The window's rule*.

**Why.** (1) Each surface could dispatch a selection itself, and each would have to derive the same rules, some from values only the core holds (the last touch, the origin of a selection, the composition). The entry point serves the desktop as much: "Select all" of a system menu and assistive programs exist there. So it is no phone's shape in the core. (2) cm6 is the floor, and D1 already counts amounts in its unit when the count decides what a person gets. (3) cm6's result, by its code.

**Alternatives.** *Let the protocol carry it, also in a view not editable.* Lost: its offsets are of a window of the text around the cursor, and a handle can be dragged past it; and turning it on in a note opened for reading would raise the keyboard. *A pointer event for each move of a handle.* Lost: a press starts a new selection and has a click count; a handle moves one end. *Positions outside the document as a panic.* Lost: an assistive program may name a text that has changed since. *Count one character or cluster now* (2). Lost to D16: a change on a floor not yet shown.

**Confidence.** High on the gap and on the entry point; the rules are read from cm6's code and partly recorded by B8's fixtures, and the ordered run shows the rest. No Android or iOS device ran anything. **Reopens.** That run giving another result than §4.11 says; the first surface with handles needing more than two positions.

**Binding text.** `design.md` §4.6, §4.10, §4.11, §10.3; D8; `raw/decisions.jsonl` `view.cm6.055.d12`; `raw/improvements.jsonl` `view.imp.104`; `raw/units.jsonl`, the reasons of `DOMChange.constructor` and `applyDOMChange`; `plan.md` "Runs ordered", *The window's rule* (iii), (iv).

**Checked against.** `mirrors/cm6/view/src/domchange.ts` and `domobserver.ts:590-625` read, nothing run on cm6: another run had the browser. A search of the android programs of `fixtures/input.jsonl` for a text update that deletes exactly one character that is not ASCII beside the cursor found none. `tools/spec_check.py ferrum-view --chunk input --no-run` passes with the new rows. `.claude/hooks/guard.py paths spec-auditor`: the chunk's oracle directory, `raw/behaviors.jsonl` and `raw/tests.jsonl` are inside; the replay row of the new op is the consultant's, at call 18 (`spec_check` prints an op without one and does not fail).

## 2026-12-31 · Between S5 calls 17 and 18 (3): the contract read against Android and iOS
Decided by the consultant, from a `rust-researcher` run on the two platforms' text interfaces, ordered by this call (documentation and sources read; Rust probes type-checked for both; nothing run on a device).

**Question.** Does a person editing on a phone need something of the core that cm6 leaves to the browser and the contract does not have?

**Decision.** One thing was missing, and it is in the design since part (2): a selection the platform makes, in a view that is not editable too. The run came to the same gap by itself, from iOS's side. For the rest the contract serves both platforms, and `design.md` §4.12 says how, so that the surface's author does not have to find it again. Two lines of §4 change: Android's `replaceText` carries a cursor and so is a text update, and `Platform` can take a new field without breaking a surface.

**Why the contract is enough.**
- *The platform reads the surface's copy of the text, not the core.* So iOS, which wants to hear before a change and after it, hears both in order though the core's order comes after its own update.
- *Selection gestures are not bound to the window*, because `select` takes positions of the document.
- *The keyboard's options* are attributes cm6 already has, with its defaults off. An application for notes will want them on; that is its configuration, and the phone's surface obeys it.
- *The cursor under the keyboard* is the browser's work in cm6. The surface has what it needs (the report of the size, the visual rectangle, the effect that scrolls), and the core would have nothing of its own to add.

**Alternatives.** *A flag now, saying the platform places the cursor at a tap* (iOS puts it at a word's edge). Not taken: whether two selections in a row are seen by anybody is known only on a device, and the field can be added later. *An order before each change of the text* for iOS. Lost: the surface's own copy gives it. *Each keyboard call as an entry point* (deletion on both sides, batch, action). Lost: each is made of what the protocol has, and would shape the core by one platform.

**Confidence.** High that nothing large is missing, medium on the details of each platform: how iOS orders its calls, which one carries a correction, and what the common Android keyboards do when the cursor leaves the composed word are not documented and need a device. **Reopens.** The first surface on a device showing a need that §4.11 and §4.12 cannot give.

**Binding text.** `design.md` §4.8 (one line), §4.12, §10.1 (`Platform`), and §4.9, whose Android item moved to §4.12; `docs/foundation/ferrum-foundation.md` §7, the row of the phone's surface.

## 2026-12-31 · Between S5 calls 17 and 18 (4): line blocks kept past a change of decorations (Q225)
Decided by the consultant.

**Question.** When one block (a table, an image) takes the place of another and the text's total height stays the same, cm6 keeps the list of line blocks it had. The gutter beside the block goes on showing the mark of the one that is gone, and an application that asks for the blocks gets the old ones. Does Ferrum do the same?

**Decision.** For now, yes: the core ports cm6's condition as it is. It is an improvement, `view.imp.105`, scheduled for this crate's improvement delta: a change of decorations that touches a block always counts as a change of height, as it already does in cm6 whenever the changed lines hold text. The patch of cm6 that gives its values is written.

**Found beyond the question.** It is not only the widget. The question says that every height must stay; the code asks only that the total does. Two neighbouring blocks that exchange their heights keep their old tops and heights too, so the gutter's elements stand beside the wrong place, and `line_block_at` gives a wrong top. A run shows it for the update; that the measure after it changes nothing where the drawn heights are the estimated ones is read from the code.

**Why.**
- *cm6 means the list to be current.* Its changelog corrects the same fault twice for other changes. So nobody relies on the old list, and the improvement goes where cm6 was going.
- *The first consumer meets it.* Live preview puts blocks in the place of lines, and a gutter with marks for them is ordinary. The case is rare: no text line among the changed ones and the same total height.
- *Why not now.* D16 brings an improvement forward when a later change would break the API or stored data, or when cm6's result is a view that fails again at its next frame. Here nothing fails: the positions of the old blocks are valid, since the document is the same, and the next key corrects them. That the reference page is made again after the next run, so that a change of it now costs no pass of its own, is no reason of D16's.
- *Why the flag, and not only the list.* A gutter redraws when it is told of a change. With the list alone rebuilt it would keep the old mark until something else moved.

**Q176 stands.** It declined a row for heights that differ by at most a thousandth of a pixel, which nobody can see. Its reason does not reach another widget or a block 60 pixels off.

**Alternatives.** *Rebuild the list and have the gutter compare it.* Lost: every other extension that listens for a change of height would still miss it. *Set the flag only when a block really differs.* Lost: it needs a comparison of the lines at each change to spare 37 needless redraws in 40,000 changes. *Decline, the case being rare.* Lost: the fault is silent, and the correction is one condition.

**Confidence.** High on the floor and on the patch for the blocks; medium-high on the gutter, whose redraw under the patch is read from `gutter.ts:226` and runs at the delta. **Reopens.** The delta's run changing a fixture of another chunk in a way a person would notice; an extension found that swaps blocks at each key, for which a redraw each time would cost.

**Binding text.** `raw/improvements.jsonl` `view.imp.105`; `docs/parity/ferrum-view/oracle/improvements/view.imp.105/`; `plan.md` "Runs ordered", *Exchanged heights*. Q225 removed from `questions.md`.

**Checked against.** `mirrors/cm6/view/src/viewstate.ts:222-268`, `:345-375`, `heightmap.ts:170-262`, `:540-583`, `:625-740`, `gutter.ts:160-245`, `extension.ts:492-502` read. `lines.mts` of the directory above, run in Node with no page: cm6 keeps old blocks for another widget, for exchanged heights and for one block in the place of two, and rebuilds them where a text line lies between; over 40,000 random pairs, the counts its row gives. The outputs of F0938 to F0945 and of the gutter probe are taken from the question; no page was opened.

## 2026-12-31 · Between S5 calls 17 and 18 (5): what a surface reports, left out of the specification
Decided by the consultant, in the interval review of the method (`docs/decisions/method.md` "2026-12-31 · The interval review before *Design facts*", its point 4). Nobody had asked.

**Question.** The design gives the core some work that the specification says no part of Ferrum does. Which work, and what is right?

**Found.** The design was compared with the units left out of the port, by a tool written for it: 53 of them are named in the design or in a decision. 46 agree (a question the surface answers, a browser's work-around said to be left out, code already covered by other behaviors). Six do not, nor does a part of a seventh, `DOMObserver`'s constructor:
- the scale of a zoomed editor (`getScale`), and whether the editor is in the window at all (`inWindow`), which §3.2 has the core compute from the surface's answers;
- what follows when the editor or the window changes size, when something scrolls, when the text comes into view, and when the editor is printed (`onResize`, `onScroll`, `onScrollChanged`, `onPrint`, and the constructor's part that calls them), whose rules §3.2 gives the core.

For the second group no behavior states the rules and no mutant tries them. The specification could have been approved, the core written without them, and every check would have passed: an editor that does not lay its text out again when its pane changes width.

**Decision.**
1. *The six are the core's*, each depending on what a surface answers or reports: `CONTRACT`. One run, *What a surface reports*, writes their behaviors, fixtures and mutants. It takes the case of the exchanged heights (Q225) with it.
2. *The window's resize and the scroller's are two reports.* The design had one, held to cm6's rule that a resize within 75 ms of an update is ignored. That rule is only the scroller's. With one report, a window resized while the person types could keep the old layout.
3. *The surface says when a printing ends* (`view.cm6.001.d1`). cm6 ends it by itself after half a second. In a browser that is probably safe because `print()` holds the page's script while the dialog is open (a deduction, not run). A native surface prints while the core goes on, so after half a second a long note would go back to the part on the screen while its pages were still being made.
4. *A resize that cm6 ignores is an improvement to weigh*, `view.imp.106`: a side pane opened by a command that also changes the state falls inside the 75 ms, and nothing measures the text again until something else asks. Kept as cm6 has it for now.

**Why they were left out.** The first dispositions left out the whole class `DOMObserver` for one reason, written for the class: a surface reports sizes and scrolls. That is true of the report and says nothing of what follows from it. The scale was left out "on the premise that a surface gives its scale exactly", and the record said that it would come back if D4 decided otherwise. D4 did, and nobody read the condition again.

**Alternatives.** *Leave the six out and trust the design's text.* Lost: that is how thirteen units of the text input were missed (Q200), and a rule with no fixture is written from reading alone. *Keep the timer for the end of a printing.* Lost: it cannot be right for a surface that prints for longer. *A `printing` with no end, the timer kept for a surface that never reports one.* Lost: two ways to end one state. *Correct the 75 ms now.* Lost: no API depends on it, so D16 leaves it to the delta.

**Confidence.** High on the six and on the two reports. High that a native surface must end a printing; medium on why cm6's timer is enough in a browser. **Reopens.** The run finding that one of the rules cannot be reached in the page, or that a scroll does more than §3.2 says.

**Binding text.** `docs/parity/ferrum-view/design.md` §2, §3.2, §10.3; `raw/decisions.jsonl` `view.cm6.001.d1`; `raw/improvements.jsonl` `view.imp.106`; `docs/parity/ferrum-view/plan.md`, the row of call 18 and "Runs ordered", *What a surface reports*, which replaces *Exchanged heights*.

**Checked against.** `python3 tools/spec_facts.py ferrum-view --dropped`: 53 units, each read against its reason. `mirrors/cm6/view/src/domobserver.ts:100-169`, `:448-462`, `dom.ts:126-132`, `viewstate.ts:39-43`, `docview.ts:111` read; no page opened. A search of `raw/behaviors.jsonl` for the names and numbers of those rules finds none that states them; `raw/contracts.jsonl` `view.cm6.001` does, in its question. `tools/chunk_checks.py` (`scope`): a unit is in a chunk's scope, and so gets its skeleton, its coverage and its mutants, when it is not disposed `DROP`. `tools/spec_mutants.py` `--ids new --write`, for units that come into the scope. `.claude/hooks/guard.py paths spec-auditor`: the run's paths are inside.

## 2026-12-31 · Between S5 calls 17 and 18 (6): where a composed word goes when its text was replaced
Decided by the consultant, from the programs that *The window's rule* recorded (F1944 to F1959). It completes "2026-12-31 · Between S5 calls 17 and 18".

**Question.** A person is composing a word (Japanese, or any word on a phone's keyboard), and something else changes the text under it: a colleague, a completion, the note read again from the disk. Where does the next letter go? In cm6 it can take two characters nobody touched (`one two`, the word deleted by a program, becomes `onekanwo`). The check of the rule looks only at whether the platform's copy equals the note, and it did at every stage.

**Decision.**
1. *Ferrum loses no such character, and did not before this call.* The core moves the marked text with the note, so the same program gives `onekan two`.
2. *The rule was wrong in another case, and is corrected.* When the marked text is replaced whole, or something is inserted where it stands empty, it is empty at the cursor if the cursor is in what was put there, else after it. Before, it stood after a whole document written anew, while the cursor was at its start: the person saw the cursor at the top and the word came at the bottom. And a completion put exactly in the word's place was taken for the word: the next key wrote over it.
3. *The check reads the words too.* `window.py` now also asks that each step of a composition replace the composed text and nothing else.

**Why.** The rule I wrote said that a range deleted whole is "empty at the place it had". When something else is put there, that place is two places, and I had the case of a deletion in mind. The cursor is what the person sees, and what a new word would follow if the platform started again. A completion stays because nobody but the person may take it back.

**The kinds of case.** A change before the word, after it, at either end; over a part of it (the input method writes over that part at its next step, since it owns the word); over it and past one end; exactly over it; over the whole document; an insertion where it is empty; the cursor in what was put there, at its edge, or elsewhere. Each has a program in the fixtures or in `oracle/design/marked-text.jsonl`.

**Alternatives.** *Always at the cursor.* Lost: a selection moved elsewhere by a script would take the word along, out of the place it was written in. *Always after what was put there.* Lost, above. *End the composition when its text is replaced.* Lost for the core: whether a platform can is its surface's, which sees that the marked text has become empty (`update_marked_text`) and may end it.

**Confidence.** High on the rule; high on the runs, on a model that gives what Chrome gave with the patch before. **Reopens.** *After Q226 to Q230* giving another text for F1956 to F1959; a platform that goes wrong when its marked text becomes empty.

**Binding text.** `docs/parity/ferrum-view/design.md` §4.7, §4.8, §11.2; `raw/decisions.jsonl` `view.cm6.055.d9`; `oracle/ferrum-page/window.py`; `oracle/design/marked-text.jsonl`; `oracle/ferrum-page/cm6.patch`, which the orchestrator replaces when the run that reads it has ended (`plan.md` "Runs ordered", *After Q226 to Q230*).

**Checked against.** The outputs of the *Ferrum's cm6* that ran beside this call, on Chrome with the patch as committed (`.scratch/ferrum-page/input.jsonl`): F1944 gives `onekanji! two`, F1956 to F1959 `newkanji!` with the cursor at 0 before the step; `window.py` prints none of 731 records and 44 steps, and with cm6 plain it prints the steps of F1944. The model of `EditContext` of the first entry, whose events now name the range unclipped, gives that run's outputs for 237 of the 241 android programs of F1714 to F1959 (the other four read rectangles). On it the new patch changes F1956 to F1959, to `kanji!new`, and no other. The completion: `onekana two` then the step `kan` gives `onekan two` before and `onekanakan two` now. That `window.py` does not see a word written away from the cursor is why the four programs are named in the order. No browser was opened.

## 2026-12-31 · Between S5 calls 17 and 18 (7): text selected in an editor without the focus; "Select all" of a long note; Q226, Q227
Decided by the consultant.

**Question.** A screen reader, a long press or a system menu selects text. (Q226) The editor does not have the keyboard: is the selection taken? (Q227) The person chooses "Select all" in a note longer than the screen: at which end is the moving end of the selection?

**Decision.**
- *Q226.* It is taken, and the editor asks for the keyboard first. The design said the opposite, from one line of cm6's code. In Chrome that line never stops a person: the browser gives the focus to the editor as the selection enters it. The eight programs that take the focus away in between show a case only a browser has, and are not compared.
- *Q227.* At the end, in a note of any length: anchor 0, head the length. cm6 gives that for a short note and by its own command. For a long one it leaves the head at the start, a trace of the correction it makes because a browser cannot select what is not drawn.

**Why.** Both are results of the browser, one that helps the person and one that does not. The first is part of what they get with cm6, so it is the floor. The second makes Shift with an arrow work from the other end only because the note is long; nothing in cm6 says it is meant, and its own command does the other thing.

**Alternatives.** *Q226: do nothing, as the line of code says.* Lost: the selection would be dropped with no sign. *Take the selection and leave the focus.* Lost: the person's next key would go elsewhere, and Chrome does not do it. *Q227: the head at 0 for a long note.* Lost, above. *Drop only the direction and keep the correction.* Lost: a selection of just the drawn part, which a program of assistance may mean, would become the whole note.

**Confidence.** High on both for Chrome on a desktop and its Android form; not tried with a screen reader, Firefox, Safari or a device. That the focus is asked for when the same selection is named again is a deduction. **Reopens.** A surface's platform where selecting by an assistive program must not move the keyboard.

**Binding text.** `docs/parity/ferrum-view/design.md` §4.7, §4.11, §11.2; `raw/decisions.jsonl` `view.cm6.064.d5`, `.d6`; `oracle/ferrum-page/cm6.patch`, the section of `domchange.ts` (the same replacement as (6)).

**Checked against.** Outputs of F1976, F1977, F1998, F2002, F2048 of `fixtures/input.jsonl` and the text of `view.applyDOMChange.B1`, `.B2` for the others; `mirrors/cm6/view/src/domchange.ts:38-74`, `:130-173`; `domobserver.ts:180-240`; the op `page.select` (`oracle/cm6/input/interp.ts`). The patched `domchange.ts` has not run in a page.

## 2026-12-31 · Between S5 calls 17 and 18 (8): what a surface reports, as the runs show it; Q228, Q229, Q230
Decided by the consultant.

**Question.** The first runs of the rules on sizes, scrolls and printing show `design.md` §3.2 inexact in four places (Q230). Which text holds?

**Decision.** The runs. §3.2 now says each rule as recorded, one item per report: which updates start the 75 ms; the request a scroll makes for the input method; that a new view counts as out of the window until the surface's first report; that content which leaves without a scroll is not measured. Three points beyond them:
- *Two reports in one frame.* Where a browser gives "the content is in the window" and "a gap came in" in either order, a surface gives the first one first. The end is the same and the text is measured once.
- *After a printing that ends while the editor is out of its page's window*, the whole note stays drawn until the person comes back to it. Kept as cm6 has it, and recorded as an improvement to weigh, `view.imp.107`: it costs memory and work, nothing the person sees.
- *Q228, Q229.* The reason of `EditorView.scaleX` says that the core computes the scale. The three reports get a contract row of their own, after the last of their chunk, so that the row about events is about events again.

**Why.** §3.2 was written by reading and is what the code will be written from; none of the four differences is a fault of cm6's that a person meets, so there is nothing to depart for.

**Alternatives.** *Leave §3.2 short and point to the behaviors.* Lost: the order "report first, measure after" and what a surface owes at its first frame are in no behavior, and a surface's author reads the design. *Q229: leave the reports in the event row.* Lost: its outcomes were made for the event question alone.

**Confidence.** High. **Reopens.** *Design facts* finding one of the items wrong; the first surface that cannot order its two reports.

**Binding text.** `docs/parity/ferrum-view/design.md` §3.2; `raw/improvements.jsonl` `view.imp.107`; `raw/units.jsonl`; `plan.md` "Runs ordered", *After Q226 to Q230* (iii).

**Checked against.** `view.EditorView.input.B1` to `.B9`, `view.getScale.B1`, `view.inWindow.B1`; `mirrors/cm6/view/src/docview.ts:60-115`, `domobserver.ts:100-180`, `:448-505`, `editorview.ts:218-224` read. `tools/chunk_checks.py` `contracts_check`: a unit has to be named by a row of its own chunk, whatever the row's item.

## 2026-12-31 · Between S5 calls 17 and 18 (9): lines the core keeps of a unit that is left out
Decided by the consultant, raised by the orchestrator: no mutant tries the hundred fixtures of a selection the platform makes, since the two functions that hold its rules are left out of the port.

**Question.** A mutant is a small error put in cm6 on purpose: if no fixture notices it, no fixture pins that rule. The mutants skip whatever is disposed `DROP`. Three functions are left out for the half that reads a page and kept, in the design, for the other half. What tries that half?

**Decision.** `raw/units.jsonl` can say which lines of a left-out unit the core keeps (`kept`). Those lines' decisions then need a behavior that names them, and get mutants, as any other. Three units have it: `DOMChange.constructor` (:62-73), `applyDOMChange` (:130, :164-170) and `DOMObserver.constructor` (:112, :123-133, the rules of a resize and of what comes into view). That is 25 decisions and 49 mutants. The orchestrator writes `kept` and the lines the four behaviors name, together, by the script of this call, and runs the mutants (`plan.md` "Runs ordered", *After Q226 to Q230*, (iv)).

**Why.** It is the same error as in the interval review: `DROP` takes a whole unit out of every later check, and a reason that says "half of it is kept" is read by nobody's tool. The last review brought whole units back; these three cannot come back whole, since their other half would ask for behaviors of reading a page.

**Alternatives.** *Bring the three back whole and mark the other half's survivors.* Lost: dozens of marks for code that has no counterpart. *Leave it to conformance's mutants, which are put in Ferrum's own code.* Lost: they come after the approval, when a missing fixture costs a run in another stage. *A trial by hand of these lines.* Lost: `ferrum-language` and `ferrum-commands` will have such halves too.

**Confidence.** High. **Reopens.** A half-kept unit found later with no `kept`: then the reasons are to be searched for the words that say so by a tool.

**Binding text.** `tools/chunk_checks.py` (`kept`), `tools/spec_mutants.py`, `tools/cm6/mutate.cjs`, `tools/README.md`; `plan.md` "Runs ordered".

**Checked against.** `tools/chunk_checks.py` (`scope`, `join`) with the three `kept` and the behaviors' new lines in memory: 164 units, no entry unnamed, where without the lines 21 are. `tools/cm6/mutate.cjs`, given what `tools/spec_mutants.py` gives it, on a copy of cm6: 944 mutants, 49 at sites no committed row holds, all in the three units' lines, and no node without its entry. `python3 tools/chunk_checks.py ferrum-view input --no-text` and `heights` pass as the tree stands. No mutant has run.

## 2026-12-31 · S5 call 18 (1): eight sentences of the design that were wrong or stopped short; Q233
Decided by the consultant, from the reading of 40 units of the design against cm6 (`raw/verify-design/outcomes.jsonl`).

**Question.** In eight of the 35 units read that say something, the design is not what cm6 does, or says nothing for a case a person can meet. What does Ferrum do in each?

**Decision.**
1. *After an extension's error, the text on the screen is the document again at the next step* (`view.imp.026`, planned for the improvements, now part of the design). In cm6, when the step that failed made the note longer, typing at its end fails again at every key: the letters enter the note and never the screen. Ferrum draws the note from its state. If the extension fails each time, the drawing stays old, the error is reported each time, and the text typed is kept. After a step that made the note shorter cm6 draws the next changes at wrong places with no error, and when it was the heights that failed every later change fails too (added 2027-01-01, Q238: F0623, F0634 of `view`).
2. *A click on the text of an editor that is not editable takes the keyboard from any field*, one of the editor's own panels included. The design said "outside the editor", so the search field would have gone on receiving what the person types.
3. *Only the primary button without Shift drags the selected text.* With Shift the click extends the selection, as in cm6.
4. *A person composing a word while the application loads another note goes on composing at the new cursor.* If the note is the same (only the editor's language changed), the word stays where it was. In cm6 the next keys fail and are lost when the new note is shorter or empty; when it is as long or longer nothing fails, and they overwrite two letters of it (corrected 2027-01-01, Q238: F2191 to F2196 of `input`).
5. *A spelling correction does not write into a read-only note.* The line of cm6 the design named does; cm6's handler on a desktop does nothing, and its desktop path refuses what the browser would then write (`domchange.ts:25-27`; what the browser itself writes was not observed: Q238, 2027-01-01).
6. *The gutter on the right keeps its place in the drawing* after a jump, where cm6 puts it behind the cursor's layer as a trace of how it saves the browser's time.
7. *A pattern of special characters keeps the flags its author wrote.* cm6 drops them when it joins two patterns, so the same pattern without its flags gives cm6's result.
8. *A layer's marker that says "I am never equal" is drawn again also when the same one is given twice*, as in cm6.

The ten low findings are corrected in the same places: the limit of the bidi analysis, an empty block, the time of all matches in a long line, two patterns of the core that `regex` refuses, a listener that is taken off (`Element::off`), and four sentences wider than what holds.

**Why.** 1: D13 says that no error of an extension ends the editor, and D16 takes an improvement into the design when cm6's result is a view that fails again at its next step. It is also less to write: Ferrum's code need not be able to go on from a drawing of another document, whose places can fall inside a character. 2 to 5 are what cm6 gives the person, on the platform nearest to a native one. 6 to 8 follow cm6's intent where a surface has nothing of the browser's to save.

**The kinds of case.** 1: a panic while the state is computed (nothing changed); while the heights are; in a plugin (caught); in a decoration or block wrapper function, a widget's `eq`, `updateDOM`, `toDOM`; after the drawing is stored; in `update`, `set_state`, a frame; the function failing once or always; next an update, `set_state`, a frame, a question about the layout. 2: the focus in another element, in a panel, a dialog, a widget, on the scroller, nowhere; the content taking it or not. 3: each button, Shift, Ctrl, Alt, a finger. 4: the same document, a document changed by an update that changes `phrases`, another document; the head anywhere; a platform's change still kept. 5: editable, read-only, not editable, while composing, an empty text.

**Alternatives.** *1: keep it for the improvements, and say that a change past the end of the drawing panics until then.* Lost: the first code would be written to reproduce a wrong drawing, then written again. *1: draw again at once, when the panic is caught.* Lost: it calls the function that just failed, inside the cleanup. *1: draw before the next change is stored.* Lost: with a function that always fails, the person could not type at all; in cm6 the text at least is kept. *4: end the composition.* Lost: the core cannot end one on every platform, and a word written into the new note is what replacing the whole document gives already. *6: reproduce the new order.* Lost: it depends on how far the last scroll went.

**Confidence.** High on 2, 3, 5, 7 and 8, which rest on runs of cm6; medium-high on 1 and 4, new behavior whose reference is the patch of "S5 call 18 (2)"; high on 6. **Reopens.** The reference run giving a drawing that is not the document after any "throw" row; a theme found in use that rests on the order of 6.

**Binding text.** `docs/parity/ferrum-view/design.md` §1.3, §3.4, §3.6, §4.4, §4.5, §4.7, §4.8, §6.2, §6.6, §7.1, §9.3, §9.7, §10.2, §11.2, §12.1, §13.5; `raw/decisions.jsonl` `view.cm6.055.d13`, `view.cm6.260.d1`, `view.cm6.305.d1`, and the texts of `view.cm6.064.d3`, `.d4`, `view.cm6.055.d4`, `.d9`, `view.cm6.214.d1`; `raw/improvements.jsonl` `view.imp.026`.

**Checked against.** The verifier's rows and their programs (`.scratch/design-facts/`); `mirrors/cm6/view/src/editorview.ts:254-416`, `:421-530`, `:585-589`, `docview.ts:60-150`, `:572-592`, `viewstate.ts:176-264`, `input.ts:616-640`, `:955-975`, `domchange.ts:20-30`, `:179-290`, `special-chars.ts:66-80` read. The "throw" rows of `oracle/reentry/matrix.jsonl`: of 90 kinds, six leave a drawing that is not the document (four decoration and wrapper functions, a placeholder's content, a widget's `destroy`), none with an error at the next change, which is why the case of a longer document had not been seen (their change is at position 0). F0234 of `fixtures/gutter.jsonl` already held the order of 6, and `view.gutterView.syncGutters.B2` its rule: the design's sentence cited three fixtures with no layer.

## 2026-12-31 · S5 call 18 (2): what an input handler hears, and the first pixels of a tall note; Q231, Q232
Decided by the consultant.

**Question.** (Q231) Under "cm6 as Ferrum is", two programs whose input handler fails show errors that cm6 itself does not, and two fixtures left the list. Is the reference right? (Q232) A browser does not tell at once that the first thin strip of a very tall note has come into the window. What does a surface of Ferrum's tell?

**Decision.**
- *Q231.* The reference is right in all four, and they are compared with it. F1591: a handler answers each of three typed letters with a transaction that no longer fits. Each gives cm6's error for that. In cm6 the second error is another one, because the letter refused before was left in the browser's copy, so the next letter names a place past the end of the note. In Ferrum the letter is taken back (`design.md` §4.8). F1596: on a desktop cm6 reads what was typed from the page, two letters at once; Ferrum hears each letter, so the handler that fails is called for each. F2058 and F2059: the selection is the one named, which is Q227's decision.
- *Q232.* A surface says that the note is in the window as soon as any part of it is, however thin. The browser's delay is of its own observer, for 22 pixels of a note of 22,000, and only when the note had stopped exactly at the window's edge. Nothing in cm6 says that the delay is meant. The tests' surface repeats the browser's rule, so F2169 to F2172 are compared whole.

**Why.** Q231: an error that is a consequence of an earlier letter left behind is not a result to keep. Q232: what waits for the report is a measure, and one made earlier is never wrong. The fake already applies a browser's rules where a fixture recorded them (§3.4).

**Alternatives.** *Q232: the surface waits as the browser does.* Lost: every surface would copy a rule nobody wants. *Leave steps 4 and 5 of the two fixtures out.* Lost: the core's part in them (which report changes what) is worth comparing, and the rule of the fake is one line.

**Confidence.** High on Q232 and on F1591, F2058, F2059; medium-high on F1596, whose reason (two letters read at once) is a deduction from the counts, as the question says. **Reopens.** A fixture of `ec.read` whose errors differ for a reason that is not a letter taken back.

**Binding text.** `docs/parity/ferrum-view/design.md` §3.2, §3.3; `oracle/ferrum-page/fixtures.jsonl` as it stands.

**Checked against.** Q231's and Q232's facts; `mirrors/cm6/view/src/domobserver.ts:120-133` through `view.EditorView.input.B5`; the patch's sections of `domobserver.ts` and `domchange.ts` read. No program was run for these two.

## 2026-12-31 · S5 call 18 (3): the units left out that the design names

**Question.** Row 18 of the plan: `python3 tools/spec_facts.py ferrum-view --dropped` lists 48 units of cm6 disposed `DROP` that the design or a decision names. A rule may give the core what a `DROP` says no part of Ferrum does. And twelve ops written since call 17 had no row in `raw/replay.jsonl`.

**Decision.** Forty-two of the 48 agree: the surface answers the question the unit asked the browser, or the design names the unit to say it has no part, or its kept lines are already named. Six had a reason that said less than the design does, and `raw/units.jsonl` now says it:
- the widget buffers and the line-end break (four of the six, and `WidgetBufferTile.constructor`, which the tool does not print). The elements are the browser's, but the core keeps them as leaves of no length, over which it resolves the position beside a widget. Where a buffer goes is specified (`view.TileBuilder.addInlineWidget.render.B2`), and the line that decides it for the end of a run (`mirrors/cm6/view/src/buildtile.ts:239-240`) is now `kept`, so that it gets mutants. The sentence of `view.TileBuilder.addInlineWidget.render.B1` that calls the buffers "not ported" is wrong and goes to the producer's run;
- `DOMObserver.flush`: the measure asked for when nothing changed (`mirrors/cm6/view/src/domobserver.ts:413`) is the core's at a press, a paste and a key (`design.md` §3.5). No behavior said it and no fixture shows it: `kept`, a behavior and its fixtures, in the producer's run;
- `DOMObserver.update`: turning the text input off and on with `editable`. A browser detaches a context there, so a fixture shows only that nothing is delivered; that the surface is told is a written test (`design.md` §11.2).

The twelve rows of `raw/replay.jsonl` are written: six are the page's own (`fake`), three run, three read a private field (`test`).

**Reasons.** A unit marked as left out has no mutant and no test. A rule of the core hidden in one is what conformance cannot see: the person would find the cursor on the wrong side of an image, and every check would pass.

**Alternatives.** *Dispose the six `CORE`.* Lost: most of their lines build elements, which nothing in Ferrum does; `kept` names the lines that matter.

**Confidence.** High for the six, read in cm6's code and the design. The other 42 were read by their reason and the design's line, not run.

**Reopens.** An implementation unit that needs a rule of a unit disposed `DROP` which no behavior states.

**Where.** `raw/units.jsonl`, `raw/replay.jsonl`, `design.md` §11.2. **Decided by** the consultant.

## 2026-12-31 · S5 call 18 (4): decisions read again against behaviors corrected since, and which unit writes what call 17 did not know of

**Question.** Row 18 of the plan: do the decisions of S4 and S5 still hold where a later run corrected a behavior they name; do 13 behaviors claim as fact what no input reaches; which unit of the implementation takes each unit of cm6 whose disposition changed after call 17.

**Decision.**
- *Corrected behaviors.* 46 decision rows name one or more of them, 77 pairs. In each, the reasons of the corrections add a case, a value or a unit the text left out, or replace a text by what the decision itself says. None contradicts its decision.
- *The 13 `golden_note`s.* Each names its site and says what was run or that it is a deduction, and no text states the unreached side as something that happens (Q181's form). They stay.
- *Lists left empty.* `view.cm6.001.d1` names `view.EditorView.input.B1`, `.B2` and `.B8`; `view.imp.106` names `.B1`.
- *Units.* 24 units of cm6 changed, or keep lines they did not. `getScale` and `inWindow` fall in U3 by their files, `TileBuilder.flushBuffer` in U4, and what is kept of `domchange.ts` in U6. The other units, of `domobserver.ts`, are U6's by the table, and part of them cannot wait for it: the fake reports from the first program, and every update of a view moves the text window. So U3's last code step writes the reports and the window, and U6 what an input method's events do. U3's code goes up by 80,000 (145 lines at the plan's 490).

**Reasons.** With the window left to U6, every program that updates a view would stop there, and U4 could not show the drawing it was written to show.

**Alternatives.** *Move all of `domobserver.ts` to U3.* Lost: the handlers of a text update need `domchange.ts` and the input state, which are U6's.

**Confidence.** High for the units. Medium for the corrected behaviors: I read each correction's reason beside the start of its decision, and the behavior whole only where the reason touched the rule.

**Reopens.** U3's checks, if a program needs more of `textinput` than the window.

**Checked against.** `raw/units.jsonl` at 5e022425 (call 17) and now, compared by a script; the lines counted without blank lines and comments; `tools/impl_check.py`'s use of the table is the plan's "The tools first", item 6: `code --modules` looks at the modules it is given, so `textinput` in two parts leaves its `todo!("U6")` for U6.

**Where.** `plan.md` "Implementation", `raw/decisions.jsonl`, `raw/improvements.jsonl`. **Decided by** the consultant.

## 2027-01-01 · S5 call 18 (5): the specification of `ferrum-view` approved, with one producer run before S6
Decided by the consultant.

**Question.** Is the specification of `ferrum-view` ready for code to be written from it?

**Decision.** Yes, with two conditions and no open question of the crate left.
1. *One run adds fixtures for what the readers of the design found* (`plan.md` "Runs ordered", *What the design's readers found*), and a check of the reference follows it (*The reference again*). S6 starts when both have ended with nothing unexpected. They add evidence to rules already decided; no rule waits on them.
2. *The design is read whole, in sets, each before the code written from it* (`plan.md` "Implementation", `docs/decisions/method.md` "2026-12-31 · The interval review at the approval of `ferrum-view`'s specification"). This is the specification's residual risk, and it is not small: a sentence of the design in every four read was wrong or stopped short.

**What the approval rests on.**
- *Fixtures.* 8,703, replayed and regenerated with 0 outputs differing in all ten chunks, twice. The second time the whole check stopped after that, in its coverage part, on a line range I had written in `raw/units.jsonl` without reading what the tool accepts. The range is corrected, `tools/spec_check.py` now refuses such a range at its start, also with `--no-run`, and its parts without a browser pass. The coverage part has not run on the corrected file: *The reference again* runs the whole.
- *The rows of the specification, sampled.* High mismatches in 6 of 203 claims of the first sample and 6 of 163 of the second, on cases no fixture crossed: 3.3 in 100, and each one found is corrected. 3 of 43 arguments for leaving a mutant alive were wrong in the second; the rest were run again on new programs by tool.
- *The design, sampled.* 8 of 35 units with a high mismatch; all eight decided in "S5 call 18 (1)".
- *cm6 as Ferrum is*, with the sections written for those decisions. Of the nine chunks run without a second patch, one output changed and one entered the list, both as decided: after a decoration function failed once, the line is the document's `abc` where cm6 draws `ac` (F0040 of `view`); a spelling correction with an empty text deletes the word (F1051 of `input`). `render`, with its second patch, gives its 154 committed outputs again. The list holds 810 fixtures. After an error in each of 90 kinds of function of an application, a change and a frame raise nothing more and the drawing is the document; in cm6 six kinds left another drawing. A composition goes on after `setState` with an equal, a longer and a shorter document.

**Reasons.** Waiting for the whole design to be read would hold the first code for 3.8 million tokens of reading, most of it about sections no code touches for a long time, and what the first units teach would come too late to guide it. Approving without the run of fixtures would leave rules whose only proof is a program in a scratch directory.

**Alternatives.** *Hold the approval until the run has merged.* Lost: nothing it can return changes a rule, and one that did would come as a question. *Approve with no reading of the design.* Lost: half of its wrong sentences are orders to a surface, which no fixture shows.

**Confidence.** High that the rows and fixtures are ready; medium on the design, which is why it is read before each use. Point 1 of "S5 call 18 (1)" goes from medium-high to high, since its reference ran.

**Reopens.** An output that changes in *The reference again* outside the new fixtures; the first three sets finding more than one unit in four wrong.

**Where.** `plan.md` "Runs ordered"; `oracle/ferrum-page/cm6.patch`, `fixtures.jsonl`; `oracle/reentry/ferrum.jsonl`; `tools/spec_check.py`.

**Checked against.** `tools/oracle_patch.py` `differ` on the ten chunks and `run` with `docs/parity/ferrum-view/oracle/reentry/gen.ts --ferrum`, both under the new patch, compared by a script with the committed files; the programs p01, p05 and p07 of *Design facts* and one of three `setState`s under it. `tools/spec_check.py` `--no-run` with the range right and wrong. `python3 tools/spec_verify.py ferrum-view check` and `design-check`. `python3 .claude/hooks/guard.py paths spec-auditor` on the run's files: none outside. The programs of `oracle/surface/programs.json` hold neither fixture that changed.

## 2027-01-01 · Between S5 and S6 (1): a view that stops being editable, a note that fails to open, what asks for a measure; Q234 to Q238
Decided by the consultant.

**Question.** The programs written for the readers of the design showed five things the design did not say, or said wrongly. What does Ferrum do when opening a note fails (Q234), when the application makes an editor not editable by `set_state` (Q235), when a spelling correction reaches one (Q237), and at a press or a paste the application took for itself (Q236)? And which sentences are wrong (Q238)?

**Decision.**
1. *A note that fails to open leaves the editor as it was* (Q234). If an extension fails while `set_state` computes the new note's heights, the old note stays, with its gutters, its panels and everything else its plugins give, all working. cm6 destroys the plugins before it finds out, and goes on calling the destroyed ones. Ferrum computes the heights first. Part of `view.imp.026`.
2. *An editor that is not editable takes no typed text, however it came to be so* (Q235). cm6 forgets one way, `setState`, and only on Android. Ferrum tells the surface each time, both ways.
3. *A word being composed when the editor stops being editable stays as it is, and its composition ends there.* Nobody asked this, and the design left `composing` true for ever: the core stopped listening before it could hear the end. Chrome ends one when cm6 detaches its context.
4. *A spelling correction writes nothing into an editor that is not editable* (Q237), as into a read-only one.
5. *A press or a paste the application takes for itself asks for no measure* (Q236), and neither does Tab while it moves the focus: cm6's rule, now written whole. A key asks for one also when the application takes it.
6. *The sentences of Q238* are corrected where they stand.
7. *The six ops* have their rows in `raw/replay.jsonl`. `page.fieldValue` is evidence (`run`): which field got the letter depends on the focus the core asked for.

**The kinds of case.** 1: the function fails in the heights (nothing of the view touched), in a plugin (caught), in the drawing (the new note, its drawing made anew), after it; an update that goes through `set_state`. In that last one the update's own change is not taken, as in cm6: nothing was done, and the application hears the panic. 2 and 3: made not editable, by an update, by `set_state`; back by each; with a composition and without; what a platform sends all the same: a text, a selection, a correction, a start, an end, formats, bounds. Keys, pastes and drops are not text input: in cm6 they work in such an editor, and `read_only` is what forbids them. 5: a key, of code 229, Tab in that mode, one a composition takes; a press of each button, after a touch; a paste, read-only; the application's handler returning true, returning nothing, panicking; a widget that keeps its events; an event during an update.

**Reasons.** 1: the destroyed plugins are the line numbers and the search panel of the person who goes on reading the old note. A rule that made them anew afterwards would be more code for less. 2: the application said "not editable" and the person's desktop obeys; that one call of cm6 forgets it on one platform is an oversight, and no comment says otherwise. In the other direction the cost is worse: cm6 on Android, made editable by `setState`, writes `kka` for a composed `ka`.

**Alternatives.** *1: make the plugins anew from the old state at the next step.* Lost: between the two the screen shows what dead plugins drew, and each loses what it held. *1: keep cm6's order, calling the destroyed ones.* Lost: a plugin whose `update` then fails is removed for the rest of the session. *2: reproduce cm6.* Lost: the floor is what cm6 gives on a desktop too, and it is nothing typed. *3: let the surface deliver the end.* Lost: the end would be the one call to accept from a text input that is off, and a surface that forgets it leaves the editor composing. *5: ask for a measure always.* It would do no harm, and would differ from cm6 in every fixture that counts measures, for nothing a person sees.

**Raised here.** After such a failure nothing asks for a frame, so a new note whose drawing failed once is not shown until the person does something: `view.imp.108`, scheduled.

**Confidence.** High on 2, 4, 5 and 7, which rest on runs; high on 1, whose order no extension can see but by writing down both calls; medium-high on 3, where the moment the extensions hear the end (after the update, from the queue) is Ferrum's own rule for events during an update, and not Chrome's.

**Reopens.** A surface whose platform, told that text input is off, cannot end its composition; an extension that needs its `destroy` before the new note's heights are asked.

**Binding text.** `docs/parity/ferrum-view/design.md` §1.3, §3.5, §4.3, §4.7, §4.8, §11.2; `raw/decisions.jsonl` `view.cm6.063.d1`, `view.cm6.055.d13`; `raw/improvements.jsonl` `view.imp.026`, `view.imp.108`; `raw/replay.jsonl`; `oracle/ferrum-page/cm6.patch`.

**Checked against.** The probe `oracle/cm6/input/probe-editable-switch.mts`, run on cm6 and on cm6 as Ferrum is, linux and android, four programs each, on the patch as committed. In cm6 on android an update that takes `editable` away leaves `composing` at -1 when it returns; on linux it stays at 2, and after `setState` it stays so through three more texts and a second `setState`. Under the patch it is -1 in all four, no text enters while the view is not editable, and a composed `ka` enters once. *Ferrum's cm6* (its three commands, `tools/oracle_patch.py` `differ`): 868 fixtures. Eight entered (F0636, F0637, F0638, F0640, F0642 of `view`: the plugin is no longer destroyed; F1562, F2212, F2219 of `input`: text or a correction at a view not editable), four changed (F2197, F2206, F2226, F2231 of `input`, the same two kinds), none left, and the second pass gave the same lines for the nine chunks it runs. Each of the twelve was printed field by field. `oracle/reentry/gen.ts --ferrum` gave the same file. `oracle/ferrum-page/window.py` first printed six steps that broke its rule, all in F2197 and F2206 after the view stopped being editable. The rule was written for a composition that goes on, so it now ends with the record that says the composition ended, and a refused step must leave the text as it was: 102 steps, 4 refused, none breaks it, and a refused text put into the file by hand is printed. None of the twelve is a program of `oracle/surface/answers.jsonl`. No fixture of `fixtures/` changed, so the run of the whole `tools/spec_check.py` of 2027-01-01 stands for them; `--no-run` passed on the rows written here. The plan's line on this run closes it and prescribes no step.

## 2027-01-01 · S6 (c): the specification closed; the plan reduced, four improvements adopted
The consultant, in part (c) of the end-of-stage review (kind `coherence`), on `docs/workflow/reviews/ferrum-view-specification-crate.md` (23 findings, line numbers at 25dc2849).

**Question.** Which of the findings are defects, what of the specification's procedure is still used, and where does it go?

**Decision.**
1. *All 23 are defects.* R1 (`docs/progress/ferrum-state.md`) is the orchestrator's file and R23 (`crates/ferrum-state/README.md`) a file of the crate: both go to the orchestrator. The others are corrected.
2. *The plan keeps what a later stage runs.* Of its 170,916 bytes, the closed stage leaves a summary, and a section of standing rules holds what stays in use: the properties of the browser runner, the harness with `ferrum-state`'s improvements, how a row or a fixture is changed, and the four runs that give the reference again. How a set of the design is read, and the code delta of `ferrum-state` that comes first, are now in "Implementation". A step or a run that a tool or a generator cites is read at 3b275eec, as the plan's first paragraph says.
3. *`view.imp.006`, `.012`, `.026` and `.100` are `adopted` now.* The design holds them, and their reference ran at the last *Ferrum's cm6*. Without this the units would write code under rows that D16 does not admit.
4. *The design points to its sections, not to calls.* Nine places sent the implementer to a call of S5 whose answer a section holds.
5. *The errors of §1.6 cover the eight later rows of `raw/throws.jsonl`.* Taken as the last eight of the file, five repeat a case the section had, and one, the panic of a function the application gave, is added. Two do not happen in Ferrum: the walk past an old drawing, and a composition step counted on the text before `set_state`. In the outputs under the patch of the nine fixtures read, neither message occurs. The count is out of the sentence, since it dates with each row.
6. *The 47 implicit throws of `ferrum-state` are 49 rows.* The two left out are `change.ts:416` and `:563`, which the same paragraph treats at its end. Nothing was undecided.
7. *The unit table has today's counts*: `input` 2,206 fixtures against 1,671, `heights` 68 and 68 ops. The three tests added to `design.md` §11.2 after the plan was written have a place, with U6's checks.
8. *Whether the decisions reached the design was sampled here.* No reader had compared the bodies of this file's S5 entries with what they bind. Of the 38 entries whose binding text names the design I took 28 from S5 calls 5 to 18, without those on panics, and drew six (seed 20270101: calls 8 (1), 12 (2) and 18 (2), and between calls 17 and 18 the entries on the platform's copy, (7) and (8)), and read each decision against the sections, rows and register lines it names. None differs. Six say that the error is not common, not that there is none; the reading of the design by sets, before code is written from it, stays the check.

**Alternatives.** *Keep the runs ordered in the plan, as history.* Lost: git holds them, and an implementer's card would be written from a file ten times its use. *Move the browser's properties to the runner's header.* Lost: they are what the crate's evidence needs of the runner, and the next crate's plan reads them as such.

**Confidence.** High; medium on point 8.

**Reopens.** A set's reading that finds a decision of S5 the design does not hold. A later stage that needs a passage of the closed section and has to find it in git twice.

**Binding text.** `docs/parity/ferrum-view/plan.md`; `docs/parity/ferrum-view/design.md` §1, §2, §3, §4.7, §5.6, §9.4, §11.1; `raw/improvements.jsonl` of both crates; `docs/parity/ferrum-view/cards/`; `docs/parity/ferrum-state/design.md` §3, §5, §9, §10; `docs/parity/ferrum-state/plan.md`; `docs/parity/ferrum-state/conformance.md` (one pointer).

**Checked against.** `tools/check_refs.py`, `PLAN` and `SECTION`: 0 findings. `tools/spec_check.py ferrum-view --no-run` after the change of the register: passes. Counts of `raw/*.jsonl`, `fixtures/*.jsonl` and the mutants' outcomes by a script; `fixture-ops.jsonl` against the 390 fixtures of `heights` that make no view. `oracle/ferrum-page/fixtures.jsonl`, the outputs of F0622, F0625, F0628, F0633 and F0641 of `view` and F2191, F2195, F2200 and F2204 of `input`. `tools/conf_check.py:640`, which reads the status.
