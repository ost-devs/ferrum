# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** the improvement delta, step 3 of `docs/parity/ferrum-state/plan.md` "Improvement delta", after the conformance verdict (`docs/parity/ferrum-state/conformance.md`, CONFORMANT).
- **Now:** step 4a of `docs/parity/ferrum-state/plan.md` "Improvement delta" step 4, the round of findings (Q232, Q228): the gates runner written and tried (M85, `docs/workflow/README.md` §5 "Gates runs"); the cards of TF (`test-writer`) and ID (`implementer`, doc comments only), from `conf_check items`'s output.
- **Next, in order:** `round` at the last commit lists no row for `conformance-change.jsonl:271` (Q231); after TF and ID, the orchestrator's checks and the mutation run through `gates.py`, `round … --close`, and V (`verifier`, two rows); 4b, the re-check (`conf_check recheck --class D` first); the restated `conformance.md`; a consultant call accepting it; step 5; then `ferrum-view` S0, in a new session.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/parity/ferrum-state/plan.md` "Improvement delta"; `docs/parity/ferrum-state/raw/improvements.jsonl`; `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing or lacks `node_modules/ist`; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
