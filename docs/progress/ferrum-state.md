# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** the improvement delta, step 3 of `docs/parity/ferrum-state/plan.md` "Improvement delta", after the conformance verdict (`docs/parity/ferrum-state/conformance.md`, CONFORMANT).
- **Now:** step 4a of `docs/parity/ferrum-state/plan.md` "Improvement delta" step 4, the round of findings (Q232, Q228): the orchestrator's mutation run through `tools/gates.py ferrum-state delta/step4a` (the open-mutant config of `conf_check mutants - --open-mutants`, and `PartialCursor::next`'s mutants in release with the `#[ignore]`d tests), then `timeouts` and `mutants-missed`.
- **Next, in order:** `round … --close delta/step4a` on the mutation run; then `tree`, `g6`, `g9`, `tests`, `handoff` through `tools/gates.py`; 4b: `RECHECK_DELTA_AT` set to the commit of 4a's lines, then `conf_check recheck --class D`; the restated `conformance.md`, with Q233; a consultant call accepting it; step 5; then `ferrum-view` S0, in a new session.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/parity/ferrum-state/plan.md` "Improvement delta"; `docs/parity/ferrum-state/raw/improvements.jsonl`; `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing or lacks `node_modules/ist`; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
