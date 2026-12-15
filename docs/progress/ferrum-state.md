# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** the improvement delta, the end-of-stage review that follows step 5 of `docs/parity/ferrum-state/plan.md` "Improvement delta" (`docs/workflow/README.md` §7 item 2), after the restated verdict (CONFORMANT with ten adopted improvements, accepted; release 0.2.0).
- **Now:** the review's part (b): three `coherence-reviewer` runs in parallel (parts `method`, `roles and tools`, `crate`), on the improvement delta from 619f903, each writing its file under `docs/workflow/reviews/`.
- **Next, in order:** part (c), the consultant, kind `coherence`, with the three review files; the stage report in `dev/maintainer/reports/`; then `ferrum-view` S0, in a new session.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/parity/ferrum-state/plan.md` "Improvement delta"; `docs/parity/ferrum-state/raw/improvements.jsonl`; `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing or lacks `node_modules/ist`; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
