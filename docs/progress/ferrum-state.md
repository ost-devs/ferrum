# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** the improvement delta, step 3 of `docs/parity/ferrum-state/plan.md` "Improvement delta", after the conformance verdict (`docs/parity/ferrum-state/conformance.md`, CONFORMANT).
- **Now:** step 3, the pilot `state.imp.001`: item 1, the `spec-auditor` writing its reference (its card's section in `docs/parity/ferrum-state/cards/spec-auditor.md`); before the pilot's gates, the orchestrator's change of `conf_check g6` (plan step 3 item 4). Every card is checked by `python3 tools/card_check.py` before its spawn.
- **Next, in order:** the pilot's items 2 to 5 (test-writer, implementer, gates, verifier), then the pilot review by the consultant; batch A (`.013`, `.019`, `.015`, `.003`); batch B (`.016` with `.017`, `.002`, `.012`, `.021`, `.018`); the closing consultant call; step 4 (the restated verdict); the end-of-delta review in three parts; then `ferrum-view` S0, in a new session.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/parity/ferrum-state/plan.md` "Improvement delta"; `docs/parity/ferrum-state/raw/improvements.jsonl`; `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing or lacks `node_modules/ist`; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
