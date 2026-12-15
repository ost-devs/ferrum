# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** the improvement delta, step 5 of `docs/parity/ferrum-state/plan.md` "Improvement delta", after the restated verdict (`docs/parity/ferrum-state/conformance.md`, CONFORMANT with ten adopted improvements, accepted).
- **Now:** step 5 item 1 of `docs/parity/ferrum-state/plan.md` "Improvement delta": the benchmark runs under `conformance/delta/bench/` (cm6 twice, Ferrum at 619f903 once, at the delta's code twice), alone on the machine.
- **Next, in order:** step 5 items 2 and 3 (`tools/bench_report.py`, the page and its artifact), the release mark 0.2.0, the end-of-stage review in three parts, the stage report; then `ferrum-view` S0, in a new session.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/parity/ferrum-state/plan.md` "Improvement delta"; `docs/parity/ferrum-state/raw/improvements.jsonl`; `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing or lacks `node_modules/ist`; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
