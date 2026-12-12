# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** the improvement delta, step 0 of `docs/parity/ferrum-state/plan.md` "Improvement delta", after the conformance verdict (`docs/parity/ferrum-state/conformance.md`, CONFORMANT).
- **Now:** step 0, the orchestrator's tools, each tried on real data before it is relied on: item 2's counts, `tools/impl_check.py` `handoff` and `tools/oracle_fresh.py` counting per row the fixtures compared against an improved output (the replayer writes the report's `improved` field); item 3, G5 under a patch (`tools/oracle_fresh.py`, in trial). Every card is checked by `python3 tools/card_check.py` before its spawn.
- **Next, in order:** step 1 (a `rust-researcher` and a `cm6-researcher` run on the rows' notes); step 2 (the consultant settles every row); step 3 (`state.imp.001` as the pilot, then the consultant, then each adopted row); step 4 (the restated verdict); then `ferrum-view` S0, in a new session.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/parity/ferrum-state/plan.md` "Improvement delta"; `docs/parity/ferrum-state/raw/improvements.jsonl`; `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing or lacks `node_modules/ist`; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
