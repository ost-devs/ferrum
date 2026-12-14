# ferrum-state: verifier card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/verifier.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/verifier.md`).

## Improvement delta step 3, batch B, run VB: the diff of five rows against their rows and cm6

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 5, for the five adopted rows of batch B in `docs/parity/ferrum-state/raw/improvements.jsonl`, in their order: `state.imp.016`, `state.imp.002`, `state.imp.012`, `state.imp.021`, `state.imp.018`. `state.imp.017` is declined: `.016` makes it (`docs/decisions/ferrum-state.md` "Q209"). Read each row's line: `better` is what Ferrum now does instead of cm6, `behaviors` are the only behaviors the row may move, `decisions` are the decision rows it rewrites, and `reference` names the patch's domain where Q215 to Q219 narrowed it (`.016`, `.002`). You wrote none of the commits below. Read their diffs against the rows and cm6, and record what holds and what does not. None of it is yours to fix.

The commits, each under its item of plan step 3:
- **The references** (item 1): 9ab3cc3 (`.012`), cc68d5d (`.018`), then d9ca2da, 7b21fb4 and 91a9b6f (`.016`), 6a61b30 and d6c8bc3 (`.002`), 72ea403 (`.021`). Each row's last one holds `docs/parity/ferrum-state/oracle/improvements/<row>/patch` and `docs/parity/ferrum-state/fixtures/improved/<row>.jsonl`, and sets the row's `status`. The decisions that shaped them: `docs/decisions/ferrum-state.md` "Q209" to "Q219".
- **The tests** (item 2): 4b4a00a and dc57b7a (the replayer, TB1), e399457 and c10b097 (the written tests, TB2), 3f62b02 (the replayer's error classes of the throws `.012` and `.021` add), ca9da3a (the tests of `.018`'s new function, after its skeleton, Q220), e4d8261 (the replayer code the rows ended, TB3).
- **The code** (item 3): f3bda1e (the Unicode version in `crates/ferrum-state/src/README.md`, M72), 888f2ee (`panics --reach` at the base, M77), 7a8a0e5 (`.016`), e4125e3 (`.002`), 69033f2 (`.012`), 6b91075 (`.021`), 2abe0a3 and 275b88a (`.018`, its skeleton and body). Two code commits rewrite lines of `docs/parity/ferrum-state/fixtures/no-counterpart.jsonl`: `text:F6034` at `.016`; `facet:F0186`, `state:F1408` and `state:F1412` removed at `.021`.

Read the diffs with `git show <commit>`.

The tests that fail at your base:

```
Run at 6ec3e78: python3 tools/impl_check.py ferrum-state row-gate
tests that fail at 6ec3e78, with the improvement rows each names: 0
```

**What to establish,** each with its evidence, per row:
1. **The patch writes what `better` says, and nothing else.**
   - Read each patch against the cm6 code it replaces (`mirrors/cm6/state/src/`) and against `better` and `reference`. For `.016` and `.002` the patch holds only on the domain `reference` states: an input outside it is no finding.
   - Run a probe on cm6 patched and unpatched with `python3 tools/oracle_patch.py ferrum-state run <row> <your script.ts>` and with `--plain`. `python3 tools/oracle_patch.py ferrum-state throws <row>` lists the throws a patch changes.
2. **No fixture or test outside the row's behaviors moved.**
   - Per row, run `python3 tools/oracle_patch.py ferrum-state improve <row> --out .scratch/delta/step3/batch-b/vb/<row>.jsonl`. It must end with no failure, and its output must equal the committed improved file line for line. It lists the changed fixtures by behavior, and fails on a behavior outside the row.
   - The tests: `git diff 4b4a00a^ e4d8261 -- crates/ferrum-state/tests` adds tests, changes the replayer, and removes some. Name each existing test or assertion it removes or changes, and say whether a row's behavior or a decision of `docs/decisions/ferrum-state.md` accounts for it.
   - `git diff 888f2ee 275b88a -- crates/ferrum-state/tests crates/ferrum-state/benches docs/parity/ferrum-state/fixtures` must touch only `docs/parity/ferrum-state/fixtures/no-counterpart.jsonl`, the lines named above, and `crates/ferrum-state/tests` only at ca9da3a. Say whether each of those lines is of a fixture of its row's improved file.
3. **The code does what the patch does.**
   - Read each code commit against its patch: the partial cursor in `crates/ferrum-state/src/text.rs` (`.016`); the match of `wordChars` in `crates/ferrum-state/src/charcategory.rs` and `crates/ferrum-state/src/state.rs` (`.002`); the refusal of a tab size of 0 in `crates/ferrum-state/src/facet.rs`, `crates/ferrum-state/src/state.rs` and `crates/ferrum-state/src/transaction.rs` (`.012`); `EditorState::from_json` and the field's erased `from_json` in `crates/ferrum-state/src/facet.rs`, `crates/ferrum-state/src/state.rs` and `crates/ferrum-state/src/transaction.rs` (`.021`); `as_json` in `crates/ferrum-state/src/change.rs`, and what it uses in `crates/ferrum-state/src/text.rs` (`.018`).
   - The replay and the tests pass. Look for what they cannot show: inputs that no fixture and no test holds (non-ASCII text and characters of several UTF-16 units, an empty document, a range past the end, a reverse cursor, a `wordChars` of several characters, a tab size set by several extensions, a field whose `from_json` a higher precedence hides, an empty change set). Settle each by a probe on the patched cm6 and on the crate, with a scratch Rust example under `.scratch/delta/step3/batch-b/vb/` that depends on the crate by path.
4. **Each `cm6 deviation:` line, each `ferrum-only:` line and each `unmarked.txt` entry says what is true.**
   - `python3 tools/conf_check.py ferrum-state g6` lists the lines naming each row. `docs/parity/ferrum-state/conformance/delta/batch-b/<row>-g6.txt` lists, per row (`016`, `002`, `012`, `021`, `018`), the public functions that reach its change.
   - `docs/parity/ferrum-state/conformance/delta/imp016/unmarked.txt`, `docs/parity/ferrum-state/conformance/delta/imp012/unmarked.txt`, `docs/parity/ferrum-state/conformance/delta/imp021/unmarked.txt` and `docs/parity/ferrum-state/conformance/delta/imp018/unmarked.txt` list the functions and lines left unmarked, with a reason.
   - Check each claim with a probe on plain and patched cm6. Record a claim that is false, a reason that does not hold, and a function whose observable result the row changes that carries neither.
5. **The gates, read, not run again** (plan step 3 item 4). Their record is `docs/parity/ferrum-state/conformance/delta/batch-b/` and its rows in `docs/parity/ferrum-state/conformance/README.md`.
   - Per row: `<row>-row-gate.txt`, `<row>-g6.txt`, `<row>-panics-reach.txt` (`run.sh`), and `016-probe.txt` with `docs/parity/ferrum-state/conformance/g3prime/text-next/probe.out`.
   - At e4d8261: `docs/parity/ferrum-state/conformance/delta/batch-b/end/`, by `end.sh` and `run2.sh` (their rows in `docs/parity/ferrum-state/conformance/README.md`): `summary.txt`, `summary2.txt`, and the files they name. `handoff` failed both times only on `check_refs` clean, on records of these gates not yet written; `python3 tools/check_refs.py docs .claude tools --quiet` is clean at 6ec3e78. G8: `g8-growth.txt`.
   - Read each missed mutant and each hang in `docs/parity/ferrum-state/conformance/delta/batch-b/end/mutants-missed.md` (24 missed, 20 hangs) against the row whose `<row>-g6.txt` list holds its function, or as a function no row changed. Those are listed in earlier records: `docs/parity/ferrum-state/conformance/delta/batch-a/mutants-missed.md`, `docs/parity/ferrum-state/conformance/mutants-missed.md`, `docs/parity/ferrum-state/conformance/g2prime/mutants-missed.md`.
   - Each missed mutant in a function a row changed is one of two things. Either it is a behavior no check forbids: a finding, with the input that shows the difference. Or it is a mutant equivalent to the code: say why.
6. **The texts beside the code.** Check `crates/ferrum-state/src/README.md` against what the code now holds, for the items the five rows changed and the Unicode version of f3bda1e.

**Write** your findings as a new section at the end of `docs/parity/ferrum-state/verification.md`, `## Improvement delta: batch B (state.imp.016, state.imp.002, state.imp.012, state.imp.021, state.imp.018)`. For each point and row, give:
- what you checked, with the command or probe and its output;
- every mismatch as a reproduction: the input, plain cm6, patched cm6, Ferrum.

Probes and their outputs go under `.scratch/delta/step3/batch-b/vb/`. A fact that does not fit this card is a question: write it in your report in the shape of `CLAUDE.md` "Raising a question". You may ask `cm6-researcher` for a fact about cm6.

**Check, run by you before you commit:** `python3 tools/check_refs.py docs .claude tools --quiet`, with no finding in `docs/parity/ferrum-state/verification.md`.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'verify(ferrum-state): improvement delta step 3 VB, batch B against its rows and cm6' -- docs/parity/ferrum-state/verification.md`. Never `git add -A`.

**Report:**
- the commit;
- per point and row, agreement, or the mismatches with their reproductions;
- the questions;
- the two lines of `CLAUDE.md` "Reporting from a card".
