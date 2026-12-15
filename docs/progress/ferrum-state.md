# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** the improvement delta, step 3 of `docs/parity/ferrum-state/plan.md` "Improvement delta", after the conformance verdict (`docs/parity/ferrum-state/conformance.md`, CONFORMANT).
- **Now:** step 4 of `docs/parity/ferrum-state/plan.md` "Improvement delta", the restated verdict: the verifier runs of the round's 11 runs (rows in `.scratch/conformance/ferrum-state/round/delta/`, written by the command of the `delta/step4/round.txt` row of `conformance/README.md`, which a new session runs again if they are missing), their cards as plan step 4 says (T1 and T4 write the `removed-test` and `cites-removed` rows, Q227), four at a time.
- **Next, in order:** `conf_check tests`, `src_readme --check`, `conf_check items`; the restated `conformance.md`; a consultant call accepting it; step 5 (the benchmark page M73, 0.2.0 and its CHANGELOG, the report, the end-of-delta review in three parts); then `ferrum-view` S0, in a new session.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/parity/ferrum-state/plan.md` "Improvement delta"; `docs/parity/ferrum-state/raw/improvements.jsonl`; `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing or lacks `node_modules/ist`; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
