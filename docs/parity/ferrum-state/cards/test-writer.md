# ferrum-state: test-writer card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/test-writer.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/test-writer.md`).

## Improvement delta step 3, batch B, run TB1: the replayer before batch B's tests

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 2. Read it whole, and the rows `state.imp.016` and `state.imp.019` of `docs/parity/ferrum-state/raw/improvements.jsonl`. Two changes to the replayer, each its own commit:

1. **The `Partial` shadow follows `.016`** (Q209, Q210, Q213). `Partial::new` and `Partial::next` (`crates/ferrum-state/tests/replay/text/cursor.rs:127`, `:165`) restate cm6's `PartialTextCursor` constructor and its two lines `text.ts:508-509` (`mirrors/cm6/state/src/text.ts:481-509`), which `.016`'s reference replaces: its patch is `docs/parity/ferrum-state/oracle/improvements/state.imp.016/patch` (RB3's, which clips `from` and `to` to the document in the constructor and the skip in `next`), whose hunks of `FlatPartial` in `docs/parity/ferrum-state/oracle/cm6/text/interp.ts` are the same arithmetic in the oracle's model.
   - When the row `state.imp.016` is `adopted` in the improvements file the run reads (`improvements_file`, `crates/ferrum-state/tests/replay/driver.rs:250`, which `FERRUM_REPLAY_FIXTURES` can replace), the constructor lowers `from` and `to` to the text's length in cm6's unit and `next` clips the skip, both as the patch does. Otherwise it keeps cm6's two lines: `impl_check row-gate`'s floor copy marks the row `scheduled`, and the shadow stays plain there.
   - Add unit tests beside `cursor.rs:365` in their form, one per clause of the patch: a negative skip raised, a positive one lowered, a forward and a reverse cursor, before and after the first `next`; and a bound beyond the document, each with its patched value and the plain one (cm6 under the patch, as the consultant ran it for Q213, `docs/decisions/ferrum-state.md`): on "ab", `iterRange(0, 6)` with skips 0, 2, -2 gives "ab", the end, the end (plain: "ab", the end, "ab"); on "aéb", `iterRange(6, 1).next(-2)` gives "éb" (plain: "aéb"); on "ab", `iterRange(3, 5)` with skips 0, -1 gives the end twice. Each test states its expected value from the patch, and the plain case from cm6's lines.
2. **The branches for the panic "holds no text"** (Q206). `.019`'s code removed that panic: `NO_TEXT`, `unguarded` and the filler branch of `produced` in `crates/ferrum-state/tests/replay/change/set_ops.rs:262-284` exist only for it. Remove them, with what only they use. `left-out-diff` before and after this commit must print nothing.

Neither change touches what a fixture of any other op is compared with.

**Read:**
- the plan's step 3 items 1 and 2, and "Positions";
- `crates/ferrum-state/tests/replay/text/cursor.rs` whole;
- `crates/ferrum-state/tests/replay/driver.rs:170-260`;
- `crates/ferrum-state/tests/replay/change/set_ops.rs:250-300`;
- `crates/ferrum-state/tests/replay/rules.rs` around `:713`;
- the patch of `.016`, and the rows `state.cm6.225.d1` to `.d3` of `docs/parity/ferrum-state/raw/decisions.jsonl`.

Read a file of `crates/` with the Read tool first: the rules of `crates/**` load then, and bind your code (`.claude/rules/rust-crates.md`). `crates/ferrum-state/src/` is not yours to read.

**Write:** the files of `crates/ferrum-state/tests/replay/` the two changes need, and your scratch under `.scratch/delta/step3/batch-b/tb1/`. Nothing else: `docs/parity/ferrum-state/fixtures/` is not yours.

A fact that does not fit this card goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before each commit:**
The tests that fail at your base (the replay's mismatches are the improved fixtures of `.002`, `.016` and `.021`, adopted with their code not written):

```
Run at a4a0797: python3 tools/impl_check.py ferrum-state row-gate
tests that fail at a4a0797, with the improvement rows each names: 1
        tests/replay.rs replay_fixtures: no improvement row
tests that name a --later row and pass: 0
```

- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test`, with zero warnings.
- Before your first edit, run `cargo test -q -p ferrum-state --features __test --test replay` and copy `target/replay/ferrum-state/report.jsonl` to `.scratch/delta/step3/batch-b/tb1/before/report.jsonl`. After each change, copy it to `.scratch/delta/step3/batch-b/tb1/after-<1 or 2>/report.jsonl`. Then run `python3 tools/impl_check.py ferrum-state left-out-diff <before> <after>` between consecutive reports.
  - Before your change, the mismatches are the fixtures of the improved files of the adopted rows whose code is not written. Report the counts after each change.
  - For change 1, trace each result that changed (`FERRUM_REPLAY_TRACE=<chunk>:<id>` writes a case's output to `target/replay/ferrum-state/trace/`) to the clause that moves it. A fixture of `.016`'s improved file can stop matching, since the crate still clips as cm6 does; name each one.
  - For change 2, `left-out-diff` prints nothing.
- `python3 tools/impl_check.py ferrum-state tree` passes.

**Commit** each change alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): improvement delta step 3 TB1, <the change>' -- <the files you changed>`. Never `git add -A`.

**Report:** the checks' output; what you changed, file and lines; the counts and traces; the questions; the two lines of `CLAUDE.md` "Reporting from a card".
