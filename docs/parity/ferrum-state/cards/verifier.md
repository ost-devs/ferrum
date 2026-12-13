# ferrum-state: verifier card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/verifier.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/verifier.md`).

## Improvement delta step 3, batch A, run VA: the diff of four rows against their rows and cm6

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 5, for the four rows of batch A in `docs/parity/ferrum-state/raw/improvements.jsonl`, in their order: `state.imp.013`, `state.imp.019`, `state.imp.015`, `state.imp.003`. Read each row's line: `better` is what Ferrum now does instead of cm6, `behaviors` are the only behaviors the row may move, and `decisions` are the decision rows it rewrites. You wrote none of the commits below. Read their diffs against the rows and cm6, and record what holds and what does not. None of it is yours to fix.

The commits, each under its item of plan step 3:
- **The references** (item 1): 3f395ed (`.013`), c1b0529 (`.019`), c6e813a (`.015`), 2eef42a (`.003`). Each holds `docs/parity/ferrum-state/oracle/improvements/<row>/patch` and `docs/parity/ferrum-state/fixtures/improved/<row>.jsonl`, and sets the row's `status`.
- **The tests** (item 2): 68bc46e (the replayer, for `.015` and `.019`), fed42f2 and 79850fe (the tests of the four rows), 987e789. 987e789 removes the two tests `.019`'s code breaks, as decided by `docs/decisions/ferrum-state.md` "Q206".
- **The code** (item 3): 4099bc6 (a doc comment, Q200), 4f96503 (`.013`), 0d62eec (`.019`), 1f8a0d6 (`.015`), 4a28aa6 (`.003`). Each code commit also rewrites lines of `docs/parity/ferrum-state/fixtures/no-counterpart.jsonl`: `rangeset:F5046` at `.013`, `change:F6090` and `change:F8018` at `.019`.

Read the diffs with `git show <commit>`.

The tests that fail at your base:

```
Run at 12e9b59: python3 tools/impl_check.py ferrum-state row-gate
tests that fail at 12e9b59, with the improvement rows each names: 0
```

**What to establish,** each with its evidence, per row:
1. **The patch writes what `better` says, and nothing else.**
   - Read each patch against the cm6 code it replaces (`mirrors/cm6/state/src/`) and against `better` and `reference`.
   - Run a probe on cm6 patched and unpatched with `python3 tools/oracle_patch.py ferrum-state run <row> <your script.ts>` and with `--plain`.
2. **No fixture or test outside the row's behaviors moved.**
   - Per row, run `python3 tools/oracle_patch.py ferrum-state improve <row> --out .scratch/delta/step3/batch-a/va/<row>.jsonl`. It must end with no failure, and its output must equal the committed improved file line for line. It lists the changed fixtures by behavior, and fails on a behavior outside the row.
   - The tests: `git diff 33e89e7 b38dfd3 -- crates/ferrum-state/tests` adds tests and changes the replayer for `.015` and `.019` (68bc46e). The only existing tests it removes are the two of 987e789. Say whether any other existing assertion changed.
   - `git diff 9a37101 4a28aa6 -- crates/ferrum-state/tests crates/ferrum-state/benches docs/parity/ferrum-state/fixtures` must touch only the three `no-counterpart.jsonl` lines named above. Say whether each of those lines is of a fixture of its row's improved file.
3. **The code does what the patch does.**
   - Read each code commit against its patch: `compare` and the open ends in `crates/ferrum-state/src/rangeset.rs` (`.013`); `invert` and the length in bytes in `crates/ferrum-state/src/change.rs` (`.019`); `EditorState::update` and the mapping of a `sequential` spec's own effects in `crates/ferrum-state/src/state.rs` (`.015`); `resolve_transaction` and `from_filter` in `crates/ferrum-state/src/state.rs` and `crates/ferrum-state/src/extension.rs` (`.003`).
   - The replay and the tests pass. Look for what they cannot show: inputs that no fixture and no test holds (non-ASCII text, empty sets, a document of length 0, several specs in one `update`, a filter that returns specs). Settle each by a probe on the patched cm6 and on the crate, with a scratch Rust example under `.scratch/delta/step3/batch-a/va/` that depends on the crate by path.
4. **Each `cm6 deviation:` line and each `unmarked.txt` entry says what is true.**
   - `python3 tools/conf_check.py ferrum-state g6` lists the lines naming each row. `docs/parity/ferrum-state/conformance/delta/batch-a/<row>-g6.txt` lists, per row (`013`, `019`, `015`, `003`), the public functions that reach its change.
   - `docs/parity/ferrum-state/conformance/delta/imp013/unmarked.txt` and `docs/parity/ferrum-state/conformance/delta/imp019/unmarked.txt` list the functions left unmarked, with a reason.
   - Check each claim with a probe on plain and patched cm6. Record a claim that is false, a reason that does not hold, and a function whose observable result the row changes that carries neither.
5. **The gates, read, not run again** (plan step 3 item 4). Their record is `docs/parity/ferrum-state/conformance/delta/batch-a/` and its rows in `docs/parity/ferrum-state/conformance/README.md`.
   - Per row: `<row>-row-gate.txt` and `<row>-g6.txt` (`run3.sh`).
   - At 4a28aa6: `summary.txt` (`run.sh`) and `summary2.txt` (`run2.sh`).
   - Read the 23 missed mutants and the 43 hangs in `docs/parity/ferrum-state/conformance/delta/batch-a/mutants-missed.md`. Read each one against the row whose `<row>-g6.txt` list holds its function, or as a function no row changed. Those are listed in earlier records: `docs/parity/ferrum-state/conformance/mutants-missed.md`, `docs/parity/ferrum-state/conformance/g2prime/mutants-missed.md`.
   - Each missed mutant in a function a row changed is one of two things. Either it is a behavior no check forbids: a finding, with the input that shows the difference. Or it is a mutant equivalent to the code: say why.
6. **The texts beside the code.** Check `crates/ferrum-state/src/README.md` against what the code now holds, for the items the four rows changed and the doc comment of 4099bc6.

**Write** your findings as a new section at the end of `docs/parity/ferrum-state/verification.md`, `## Improvement delta: batch A (state.imp.013, state.imp.019, state.imp.015, state.imp.003)`. For each point and row, give:
- what you checked, with the command or probe and its output;
- every mismatch as a reproduction: the input, plain cm6, patched cm6, Ferrum.

Probes and their outputs go under `.scratch/delta/step3/batch-a/va/`. A fact that does not fit this card is a question: write it in your report in the shape of `CLAUDE.md` "Raising a question". You may ask `cm6-researcher` for a fact about cm6.

**Check, run by you before you commit:** `python3 tools/check_refs.py docs .claude tools --quiet`, with no finding in `docs/parity/ferrum-state/verification.md`.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'verify(ferrum-state): improvement delta step 3 VA, batch A against its rows and cm6' -- docs/parity/ferrum-state/verification.md`. Never `git add -A`.

**Report:**
- the commit;
- per point and row, agreement, or the mismatches with their reproductions;
- the questions;
- the two lines of `CLAUDE.md` "Reporting from a card".
