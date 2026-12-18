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
