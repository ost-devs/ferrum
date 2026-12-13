# ferrum-state: spec-auditor card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/spec-auditor.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/spec-auditor.md`).

## Improvement delta step 3, batch B (`state.imp.016`, `.002`, `.021`), run RB2: the references held by Q209 to Q212

<!-- refs:planned docs/parity/ferrum-state/oracle/improvements/state.imp.016 docs/parity/ferrum-state/oracle/improvements/state.imp.016/patch docs/parity/ferrum-state/fixtures/improved/state.imp.016.jsonl docs/parity/ferrum-state/oracle/improvements/state.imp.002 docs/parity/ferrum-state/oracle/improvements/state.imp.002/patch docs/parity/ferrum-state/fixtures/improved/state.imp.002.jsonl docs/parity/ferrum-state/oracle/improvements/state.imp.021 docs/parity/ferrum-state/oracle/improvements/state.imp.021/patch docs/parity/ferrum-state/fixtures/improved/state.imp.021.jsonl -->

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 1, and the paragraph "What shows each improvement" before step 0: read both whole. Your three rows are in `docs/parity/ferrum-state/raw/improvements.jsonl`, in this order: `state.imp.016`, `state.imp.002`, `state.imp.021`. For each row:
- its `better` says what Ferrum will do;
- its `reference` and its `note` say what your patch makes cm6 do;
- its `behaviors` are the only behaviors whose fixtures and tests may change.

The consultant rewrote the three rows on 2026-12-13 (`docs/decisions/ferrum-state.md`, Q209 to Q212). `state.imp.017` is declined, made by `.016`. Run RB held these rows and left its work under `.scratch/delta/step3/batch-b/<row id>/`. Start from it, and check it against the rows as they are now.

What you commit is the expected value of everything that follows. A value your patch gets wrong becomes Ferrum's behavior. A value it changes outside a row's `behaviors` goes to the consultant as a question, never into the row.

Each row is done whole, item 1 to item 4, and committed before the next starts.

1. *The patch,* `docs/parity/ferrum-state/oracle/improvements/<row id>/patch`.
   - It is a unified diff with the header form of `docs/parity/ferrum-state/oracle/patches/state.cm6.040.d1.patch`. Write it with `diff -u --label <path> --label <path> <the original> <your copy>`, and keep your copies under `.scratch/delta/step3/batch-b/<row id>/`.
   - A hunk of cm6 names `cm6/state/src/<file>.ts`; its original is `.harness/state/cm6/state/src/<file>.ts`.
   - A hunk of the oracle's interpreter names `oracle/cm6/<chunk>/<file>.ts`; its original is `docs/parity/ferrum-state/oracle/cm6/<chunk>/<file>.ts`. `tools/oracle_patch.py` applies it to a copy that the replay reads in place of the committed file (its docstring).
   - It writes the row's `reference` and nothing else:
     - `.016`: `mirrors/cm6/state/src/text.ts:508-509`, as in the consultant's trial `.scratch/delta/step3/batch-b/state.imp.016/narrow.patch`. Add the hunk of `FlatPartial.next` in `docs/parity/ferrum-state/oracle/cm6/text/interp.ts` from `.scratch/delta/step3/batch-b/state.imp.016/narrow-interp.diff`, its header paths rewritten to the oracle form above.
     - `.002`: `mirrors/cm6/state/src/charcategory.ts:32`. Match by code point for a `wordChars` that is a string, and keep cm6's loop for any other value.
     - `.021`: RB's `.scratch/delta/step3/batch-b/state.imp.021/patch`, unchanged.
2. *The improved fixtures:* `python3 tools/oracle_patch.py ferrum-state improve <row id>`. It must end with no failure.
   - **Expected for each row:**
     - `.016`: the 10 fixtures of `.scratch/delta/step3/batch-b/state.imp.016/narrow.improve.txt`, and `text:F7168` unchanged.
     - `.002`: F0299 and fixtures of `state.CharCategory.Word.B5` and `.B6`, and none whose `wordChars` is not a string (F7223, F7225, F7226 unchanged).
     - `.021`: RB's five fixtures, `facet:F0186` among them.
   - **If it fails on a fixture outside the row's behaviors:**
     - When a changed fixture is cited by id in the row's own text, add its behaviors to the row's `behaviors` in the same commit, and name them in your report (`docs/workflow/README.md` §1, Q211).
     - The same holds for a changed fixture that a row of the improvement's `decisions` lists in its `fixtures` (Q202).
     - Any other change outside the row's behaviors is a question in your report, with the fixture, its behaviors and the two outputs. Commit nothing of that row, and go on to the next.
   - **Report:**
     - its counts per behavior and per chunk;
     - the decision rows it lists;
     - the cm6 tests it lists as changed;
     - per script of `docs/parity/ferrum-state/written/`, the labels whose line changes, the first label not reached, and the tests citing each.
3. *Each clause of `better`*, as RB did. Split the row's `better` into its clauses, and give for each one improved fixture of item 2 whose input is a case of it, or "none".
   - For a clause with "none", give the smallest program that shows it. Run it with `python3 tools/oracle_patch.py ferrum-state run <row id> <script.ts>` and again with `--plain`, and give both outputs.
   - `.016` now holds `.017`'s clauses too. The consultant's trial did not move F0871, the reverse cursor's positive skip after its first `next`, so that clause may need a program; RB's `.scratch/delta/step3/batch-b/state.imp.017/clauses.ts` has one.
   - Your scripts stay under `.scratch/delta/step3/batch-b/<row id>/`.
4. *The row's status:* in the same commit, `"status": "adopted"` in that row of `docs/parity/ferrum-state/raw/improvements.jsonl`, and no other field or row, except the `behaviors` of item 2.
5. *`.016`'s model,* committed with its reference.
   - Replace `Model` in `docs/parity/ferrum-state/conformance/g3prime/text-next/probe.rs` by RB's `.scratch/delta/step3/batch-b/state.imp.017/probe.rs`, checked against `.016`'s patch as RB checked it (`.scratch/delta/step3/batch-b/state.imp.017/modelcheck/`). Give the count of cases and of differences, under `oracle_patch run state.imp.016`.
   - Its header cites `.016`'s patch.
   - The `case(...)` labels of its `main` describe the patched arithmetic, not plain cm6's "d2"/"d3".
   - Do not run its `run.sh`: it runs at the implementer's commit.
6. *What each patch makes false,* in your report. You do not edit any decision row.
   - Give the rows of `docs/parity/ferrum-state/raw/decisions.jsonl` the tool lists, and the row's own `decisions` as the consultant rewrote them. For each, say whether its text still holds under the patch, and quote any sentence that does not.

**Read:**
- the plan's two paragraphs, the three rows, and their decision rows;
- `docs/decisions/ferrum-state.md`, Q209 to Q212;
- `tools/oracle_patch.py`: the docstring, `patched`, `improve`, `run_script`;
- RB's files under `.scratch/delta/step3/batch-b/`.

**Write:**
- the three rows' `docs/parity/ferrum-state/oracle/improvements/<row id>/patch`;
- `docs/parity/ferrum-state/fixtures/improved/<row id>.jsonl`, written by the tool and never by hand;
- the `status` and `behaviors` of the three rows in `docs/parity/ferrum-state/raw/improvements.jsonl`;
- `docs/parity/ferrum-state/conformance/g3prime/text-next/probe.rs`;
- scratch files under `.scratch/delta/step3/batch-b/`.

Nothing under `crates/`, and no committed fixture.

**Checks before each commit:** `python3 tools/oracle_patch.py ferrum-state improve <row id>` ends with no failure; `python3 tools/spec_check.py ferrum-state` ends with "checks passed"; `python3 tools/check_refs.py docs .claude tools --quiet` reports no finding in the files you wrote.

**Commit** each row alone, with explicit paths, on the current branch, without pushing:
- `git add -- docs/parity/ferrum-state/oracle/improvements/<row id> docs/parity/ferrum-state/fixtures/improved/<row id>.jsonl`;
- then `git commit -m 'spec(ferrum-state): improvement delta step 3 RB2, the reference of <row id>' -- docs/parity/ferrum-state/oracle/improvements/<row id> docs/parity/ferrum-state/fixtures/improved/<row id>.jsonl docs/parity/ferrum-state/raw/improvements.jsonl`, with `docs/parity/ferrum-state/conformance/g3prime/text-next/probe.rs` added for `.016`.

Never `git add -A`.

**Report,** per row:
- the commit;
- item 2's counts and lists;
- item 3's clauses, with a fixture or "none", and for each "none" its program and the two outputs;
- for `.016`, item 5's count;
- item 6's list.

Then questions in the shape of `CLAUDE.md` "Raising a question", and the two lines of `CLAUDE.md` "Reporting from a card".
