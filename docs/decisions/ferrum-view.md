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
