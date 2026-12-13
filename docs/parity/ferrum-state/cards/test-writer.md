# ferrum-state: test-writer card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/test-writer.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/test-writer.md`).

## Improvement delta step 3, batch B, run TB3: the second replayer card

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 2, the sentence "A second replayer card, after batch B's last code commit, …". Read it whole, then the rows `state.imp.016` and `state.imp.021` of `docs/parity/ferrum-state/raw/improvements.jsonl` and the rows `state.cm6.225.d2`, `state.cm6.225.d3` and `state.cm6.016.d1` of `docs/parity/ferrum-state/raw/decisions.jsonl`. Batch B's code is all committed. The replayer still holds code that exists only for behavior that code removed, or for a row marked `scheduled`, which no longer happens. Remove it, in one commit:

1. **The conditions of `state.cm6.225.d2` and `.d3`.** `ROW_DOUBLE_SKIP`, `ROW_REVERSE_SKIP`, `double_skip`, `reverse_skip`, `cursor_row` and the private `partial` that only they use (`crates/ferrum-state/tests/replay/text/cursor.rs:223-262`). Their uses go too: `crates/ferrum-state/tests/replay/text/checks.rs:15` and `:134`, `crates/ferrum-state/tests/replay/text/host.rs:439`, and the module `cursor_rows` of `crates/ferrum-state/tests/replay/rules.rs:733`. Neither row states a condition any longer.
2. **The shadow's plain path.** The `Partial` shadow and `FlatPartial`'s check follow `state.imp.016`'s patch when `ROW_CLIP` is adopted (`p.adopted(ROW_CLIP)` at `crates/ferrum-state/tests/replay/text/doc.rs:206`, `:246`, `crates/ferrum-state/tests/replay/text/checks.rs:188`), and otherwise keep cm6's arithmetic. The row is adopted and its code is in. The path for a row that is not adopted goes, together with its flag.
   - The unit tests of `crates/ferrum-state/tests/replay/text/cursor.rs:431-600` that assert the plain steps beside the patched ones keep only what the patch gives. Their patched values and the lines of `docs/parity/ferrum-state/fixtures/improved/state.imp.016.jsonl` they compare with do not change.
3. **The branch on `from_json`'s message.** `crates/ferrum-state/tests/replay/facet/values.rs`: `is_engine_message` names the `to_json` message alone, since `state.cm6.016.d1` keeps cm6's engine `TypeError` only for `to_json`, and `improved_range_error` no longer asks whether `ROW_FROM_JSON` is adopted. Keep the tab size's test of `ROW_TAB_SIZE`, since the plan does not name it. Its test in `crates/ferrum-state/tests/replay/rules.rs:688-720` keeps the cases that still hold.

No fixture changes how it is compared: `impl_check left-out-diff` between the report before and the report after must print nothing.

**Read:**
- the plan's step 3 items 2 and 3, and "Positions";
- `crates/ferrum-state/tests/replay/text/cursor.rs` whole;
- `crates/ferrum-state/tests/replay/text/checks.rs:1-200`;
- `crates/ferrum-state/tests/replay/text/doc.rs:195-250`;
- `crates/ferrum-state/tests/replay/text/host.rs:425-450`;
- `crates/ferrum-state/tests/replay/facet/values.rs:515-580`;
- `crates/ferrum-state/tests/replay/rules.rs:680-800`.

Read a file of `crates/` with the Read tool first: the rules of `crates/**` load then, and bind your code (`.claude/rules/rust-crates.md`). `crates/ferrum-state/src/` is not yours to read.

**Write:** the files of `crates/ferrum-state/tests/replay/` the three removals touch, and your scratch under `.scratch/delta/step3/batch-b/tb3/`. Nothing else: `docs/parity/ferrum-state/fixtures/` and `tools/` are not yours.

A fact that does not fit this card goes in the report as a question in the shape of `CLAUDE.md` "Raising a question". A removal that would change what a fixture is compared with is such a fact: leave the code that the removal would change, and report it.

**Check, run by you before the commit:**
Every test passes at your base:

```
Run at 2ba62f6: python3 tools/impl_check.py ferrum-state row-gate
tests that fail at 2ba62f6, with the improvement rows each names: 0
tests that name a --later row and pass: 0
```

- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test`, with zero warnings.
- Before your first edit, run `cargo test -q -p ferrum-state --features __test --test replay` and copy `target/replay/ferrum-state/report.jsonl` to `.scratch/delta/step3/batch-b/tb3/before/report.jsonl`. After the change, run it again and copy the report to `.scratch/delta/step3/batch-b/tb3/after/report.jsonl`. Then `python3 tools/impl_check.py ferrum-state left-out-diff <before> <after>` prints no entry added, removed or changed, and no result changed.
- `cargo test -p ferrum-state --features __test` passes whole.
- `python3 tools/impl_check.py ferrum-state tree` passes.

**Commit** the change alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): improvement delta step 3 TB3, the replayer code of rows batch B ended' -- <the files you changed>`. Never `git add -A`.

**Report:** the checks' output; what you removed, file and lines; the replay's counts before and after, and the `left-out-diff`; the questions; the two lines of `CLAUDE.md` "Reporting from a card".
