# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** the improvement delta, step 4 of `docs/parity/ferrum-state/plan.md` "Improvement delta", after the conformance verdict (`docs/parity/ferrum-state/conformance.md`).
- **Now:** step 4 item 4 (b) of `docs/parity/ferrum-state/plan.md` "Improvement delta": implementer run `delta/IQ233b` (`docs/parity/ferrum-state/cards/implementer.md`), `EditorState::facet`'s `cm6 deviation:` line for `state.imp.012` from `conformance/delta/imp012/tabdep-join.tsv`.
- **Next, in order:** item 4 (d) the gates `delta/accepted`, (e) `conformance.md` again; step 5 (the benchmark page, the release mark 0.2.0, the end-of-stage review); then `ferrum-view` S0, in a new session.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/parity/ferrum-state/plan.md` "Improvement delta"; `docs/parity/ferrum-state/raw/improvements.jsonl`; `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing or lacks `node_modules/ist`; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
