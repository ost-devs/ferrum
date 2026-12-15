# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** the improvement delta, step 3 of `docs/parity/ferrum-state/plan.md` "Improvement delta", after the conformance verdict (`docs/parity/ferrum-state/conformance.md`, CONFORMANT).
- **Now:** step 4 of `docs/parity/ferrum-state/plan.md` "Improvement delta", the restated verdict: a consultant call of kind `question ferrum-state` on the round's questions Q228 to Q232 (`docs/parity/ferrum-state/questions.md`; Q232: the round's `FINDING` lines, which the plan's step 4 gives no step) and M90 to M92 (`docs/workflow/questions.md`), which holds the method review now due (`.claude/skills/ferrum-run/SKILL.md` item 8).
- **Next, in order:** what the consultant's answer to Q230 and Q232 makes of the `FINDING` lines; the restated `conformance.md`; a consultant call accepting it; step 5 (the benchmark page M73, 0.2.0 and its CHANGELOG, the report, the end-of-delta review in three parts); then `ferrum-view` S0, in a new session.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/parity/ferrum-state/plan.md` "Improvement delta"; `docs/parity/ferrum-state/raw/improvements.jsonl`; `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing or lacks `node_modules/ist`; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
