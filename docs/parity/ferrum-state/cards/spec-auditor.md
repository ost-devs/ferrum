# ferrum-state: spec-auditor card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/spec-auditor.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/spec-auditor.md`).

## Improvement delta step 3, batch A, `state.imp.003`, run RA2: its reference

<!-- refs:planned docs/parity/ferrum-state/oracle/improvements/state.imp.003 docs/parity/ferrum-state/oracle/improvements/state.imp.003/patch docs/parity/ferrum-state/fixtures/improved/state.imp.003.jsonl -->

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 1: read it whole. The row is `state.imp.003` of `docs/parity/ferrum-state/raw/improvements.jsonl`. Batch A's first run wrote its patch (`.scratch/delta/step3/batch-a/state.imp.003/patch`), and `improve` failed on `state:F0450`, `state:F0454` and `state:F0754`, outside the row's `behaviors` then. The consultant decided (`docs/decisions/ferrum-state.md`, "Q202"): the patch is right, and the row's `behaviors`, `better` and `cm6` now hold those fixtures' behaviors and a second clause (a transaction filter that runs after one returning specs no longer sees what extenders added).

1. *The patch:* check `.scratch/delta/step3/batch-a/state.imp.003/patch` against the row's `note` and `reference` as they read now (the inner `resolveTransaction` call from `filterTransaction`, `mirrors/cm6/state/src/transaction.ts:387`, returns its transaction without `extendTransaction`, `:352`), in the form of `docs/parity/ferrum-state/oracle/improvements/state.imp.013/patch`, and copy it to `docs/parity/ferrum-state/oracle/improvements/state.imp.003/patch`.
2. *The improved fixtures:* `python3 tools/oracle_patch.py ferrum-state improve state.imp.003`, ending with no failure (expected: 4 fixtures of chunk `state`, F0450, F0454, F0732, F0754). Report its counts per behavior, the decision rows it lists, and the cm6 tests it lists as changed.
3. *Each clause of `better`* (a case it names, a flag value, a limit) with one improved fixture whose input is a case of it, or "none"; for "none", the smallest program that shows it, run with `python3 tools/oracle_patch.py ferrum-state run state.imp.003 <script.ts>` and with `--plain`, both outputs in your report (the consultant's run of the second clause gave `[1]` plain and `[]` patched). Scripts under `.scratch/delta/step3/batch-a/state.imp.003/`.
4. *The row's status:* `"status": "adopted"` in that row, in the same commit, and no other field or row.

**Write:** `docs/parity/ferrum-state/oracle/improvements/state.imp.003/patch`, `docs/parity/ferrum-state/fixtures/improved/state.imp.003.jsonl` (written by the tool), the `status` of `state.imp.003`, and scratch under `.scratch/delta/step3/batch-a/state.imp.003/`. Nothing under `crates/`.

**Checks before the commit:** `improve` ends with no failure; `python3 tools/spec_check.py ferrum-state` ends with "checks passed"; `python3 tools/check_refs.py docs .claude tools --quiet` reports no finding in the files you wrote.

**Commit** alone, without pushing: `git add -- docs/parity/ferrum-state/oracle/improvements/state.imp.003 docs/parity/ferrum-state/fixtures/improved/state.imp.003.jsonl` then `git commit -m 'spec(ferrum-state): improvement delta step 3 RA2, the reference of state.imp.003' -- docs/parity/ferrum-state/oracle/improvements/state.imp.003 docs/parity/ferrum-state/fixtures/improved/state.imp.003.jsonl docs/parity/ferrum-state/raw/improvements.jsonl`. Never `git add -A`.

**Report:** the commit; the tool's counts; item 3's list, with each "none"'s program and both outputs; questions in the shape of `CLAUDE.md` "Raising a question"; the two lines of `CLAUDE.md` "Reporting from a card".
