# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** conformance (`docs/workflow/conformance.md`), step 5 (i) of `docs/parity/ferrum-state/plan.md` "Conformance": the consultant's verdict.
- **Now:** step (i), item 7 (`plan.md` "Conformance" step 5 (i), "Second call"): the report for the maintainer (`docs/workflow/conformance.md` §4) and the READMEs; then the consultant's end-of-stage review, a separate call.
- **Next, in order:**
  1. The consultant's end-of-stage review (`docs/workflow/README.md` §7) and the stage report.
  2. The improvement delta (`docs/parity/ferrum-state/plan.md` "Improvement delta").
  3. `ferrum-view` S0, in a new session.
- **Waiting on:** the maintainer's reading of `dev/maintainer/drafts/erro-que-se-repete.md` (a sentence for their intent, M63); it blocks no step. The maintainer's confirmation of the `PostToolUse` hook `.claude/hooks/stop_line.py` in `.claude/settings.json` (M62) before any watcher relies on it.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/conformance.md`; `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (i); `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
