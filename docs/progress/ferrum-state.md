# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** the improvement delta, step 3 of `docs/parity/ferrum-state/plan.md` "Improvement delta", after the conformance verdict (`docs/parity/ferrum-state/conformance.md`, CONFORMANT).
- **Now:** step 3, batch B: the spec-auditor run RB3 (`docs/parity/ferrum-state/cards/spec-auditor.md`), `.016`'s patch with the clip of the range (Q213), and its `Model`.
- **Next, in order:** batch B's replayer card TB1 (`docs/parity/ferrum-state/cards/test-writer.md`: the `Partial` shadow follows `.016`, the "holds no text" branches go); batch B's shown list; its tests; its implementer, whose card also fixes `crates/ferrum-state/src/README.md:44` (M72's line); its per-row gates, the second replayer card and the whole-crate gates; its verifier; the closing consultant call (with M72 to M75); step 4 (the restated verdict); the end-of-delta review in three parts, the report and the benchmark report M73 asks for; then `ferrum-view` S0, in a new session.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/parity/ferrum-state/plan.md` "Improvement delta"; `docs/parity/ferrum-state/raw/improvements.jsonl`; `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing or lacks `node_modules/ist`; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
