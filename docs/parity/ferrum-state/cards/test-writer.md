# ferrum-state: test-writer card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/test-writer.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/test-writer.md`).

## Improvement delta step 3, batch A, run TA1: the replayer for `state.imp.015` and `state.imp.019`

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", step 0 item 2 ("The replay") and step 3 item 2: batch A's changes to the replayer are a card of their own, before the card of its tests. Two rules of the plan's "Positions" section changed with the decisions of 2026-12-12 (`docs/decisions/ferrum-state.md`, "Q203" and "Q204"); the replayer implements them. Read rules 10 and 14 whole, and the rows `state.imp.015` and `state.imp.019` of `docs/parity/ferrum-state/raw/improvements.jsonl`.

1. **Rule 14, a sequential spec's own effects** (`.015`). The mapping cm6 passes for them is now `ChangeSet.empty(b.changes.newLength)` (`docs/parity/ferrum-state/oracle/improvements/state.imp.015/patch`): its two documents are the one the spec's own changes produce from the document the earlier specs produce. `update_specs` (`crates/ferrum-state/tests/replay/state/specs.rs:143`) pushes the earlier document for them today (`known.push((a.clone(), a))`, `:178`): push the pair rule 14 now names, and change nothing else of the pairs.
2. **Rule 10, the fifth message** (`.019`): `Change set of length L cannot be inverted against a document of length D`, both numbers converted back through the `doc` argument of `set.invert` or `set.invertMapCompose` (`crates/ferrum-state/tests/replay/change/set_ops.rs`), on which the set is measured, L beyond its end as rule 7 converts it. The four messages of the table are converted in `crates/ferrum-state/tests/replay/change/shared.rs:172-225` (`thrown`) and `crates/ferrum-state/tests/replay/state/ops.rs:159-200`: add the fifth where an `invert` of those two ops can panic, with a unit test beside `shared.rs:384-398` in their form (a non-ASCII document, so that the numbers change).

Neither change touches what a fixture of any other op is compared with.

**Read:** the plan's step 0 item 2, step 3 item 2, and "Positions" rules 7, 10 and 14; `crates/ferrum-state/tests/replay/state/specs.rs:130-200`; `crates/ferrum-state/tests/replay/change/shared.rs:80-230` and `:370-400`; `crates/ferrum-state/tests/replay/change/set_ops.rs` around `set.invert` and `set.invertMapCompose`; `crates/ferrum-state/tests/replay/state/ops.rs:155-200`. Read a file of `crates/` with the Read tool first: the rules of `crates/**` load then, and bind your code (`.claude/rules/rust-crates.md`). `crates/ferrum-state/src/` is not yours to read.

**Write:** the files of `crates/ferrum-state/tests/replay/` the two rules need; your scratch under `.scratch/delta/step3/batch-a/ta1/`. Nothing else: `docs/parity/ferrum-state/fixtures/` is not yours.

A fact that does not fit this card goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test`, with zero warnings;
- before your first edit, `cargo test -q -p ferrum-state --features __test --test replay` and copy `target/replay/ferrum-state/report.jsonl` to `.scratch/delta/step3/batch-a/ta1/before/report.jsonl`; after your change, the same into `.scratch/delta/step3/batch-a/ta1/after/report.jsonl`, then `python3 tools/impl_check.py ferrum-state left-out-diff .scratch/delta/step3/batch-a/ta1/before/report.jsonl .scratch/delta/step3/batch-a/ta1/after/report.jsonl`. The report before your change (the orchestrator ran it at e1c4db5) has 15 mismatches, all fixtures of the improved files of `state.imp.013` (8) and `state.imp.019` (7), whose code is not yet written: report the counts after, and trace each entry `left-out-diff` prints, and each result that changed, to the rule that moves it (`FERRUM_REPLAY_TRACE=<chunk>:<id>` writes a case's output to `target/replay/ferrum-state/trace/`). The crate's code still maps a sequential spec's own effects over the earlier document, so a fixture rule 14 reaches can stop matching: name each one;
- `python3 tools/impl_check.py ferrum-state tree`: it fails until batch A's test card rewrites the six comments that name a `.scratch/` path (M68) and on nothing else: report what it fails on.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): improvement delta step 3 TA1, the replayer for state.imp.015 and state.imp.019' -- <the files you changed>`. Never `git add -A`.

**Report:** the checks' output; what you changed, file and lines; the counts and traces of `left-out-diff`; the questions; the two lines of `CLAUDE.md` "Reporting from a card".
