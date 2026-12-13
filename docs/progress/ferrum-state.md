# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** the improvement delta, step 3 of `docs/parity/ferrum-state/plan.md` "Improvement delta", after the conformance verdict (`docs/parity/ferrum-state/conformance.md`, CONFORMANT).
- **Now:** step 3, batch B: the consultant call after its references (plan step 3 item 1), on Q208 to Q212 of `docs/parity/ferrum-state/questions.md` and the rows `state.cm6.225.d2` and `.d3`; `.012` and `.018` are adopted, `.016`, `.017`, `.002` and `.021` wait on it.
- **Next, in order:** the held references (`.scratch/delta/step3/batch-b/` holds their trial patches and `.017`'s model), as the call decides; batch B's tests, with its replayer card removing the "holds no text" branches; its implementer, whose card also fixes `crates/ferrum-state/src/README.md:44` (M72's line); its gates and verifier; the closing consultant call; step 4 (the restated verdict); the end-of-delta review in three parts; then `ferrum-view` S0, in a new session.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/parity/ferrum-state/plan.md` "Improvement delta"; `docs/parity/ferrum-state/raw/improvements.jsonl`; `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing or lacks `node_modules/ist`; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
