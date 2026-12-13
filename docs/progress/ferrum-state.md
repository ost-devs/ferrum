# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** the improvement delta, step 3 of `docs/parity/ferrum-state/plan.md` "Improvement delta", after the conformance verdict (`docs/parity/ferrum-state/conformance.md`, CONFORMANT).
- **Now:** step 3, batch B: the consultant's call on M78 (`g6 --row` and bodies only code outside the crate calls) and M79; then the orchestrator rebuilds batch B's commits (the replayer's error classes before the code commits, `fixtures/no-counterpart.jsonl` in each row's commit, `.012`'s doc line in its code commit) and runs the per-row gates (`docs/parity/ferrum-state/conformance/delta/batch-b/run.sh`).
- **Next, in order:** the second replayer card and the whole-crate gates; batch B's verifier; the closing consultant call (with M72, M73, M75 and M76); step 4 (the restated verdict); the end-of-delta review in three parts, the report and the benchmark report M73 asks for; then `ferrum-view` S0, in a new session.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/parity/ferrum-state/plan.md` "Improvement delta"; `docs/parity/ferrum-state/raw/improvements.jsonl`; `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing or lacks `node_modules/ist`; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
