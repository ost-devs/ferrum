# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** conformance (`docs/workflow/conformance.md`), step 5 (g′) of `docs/parity/ferrum-state/plan.md` "Conformance": the lines the round changes, read whole, in the runs of "The runs of (g)".
- **Now:** step (g′), plan step 5 (g′) item 3: `.scratch/conformance/ferrum-state/gprime/run1.sh` runs at d45b86c (`T` on the scratchpad of the session of 2026-12-08); its suite, `control all`, `panics`, `panics --reach`, `tests`, `tree` and coverage pass, `handoff` fails two checks (Q188, M52), and its `cargo mutants` (`gprime/mutants-ctl.toml`, then `gprime/mutants.toml`) is running; `gprime/summary.txt` gives each part's exit. When it ends: the evidence into a new directory `gprime` beside `docs/parity/ferrum-state/conformance/f/`, laid out as that one, with its `conformance/README.md` rows, and `conf_check round dbc4530 --coverage <gprime coverage.txt> --close gprime <gprime/mutation> --rerun <gprime/mutation-ctl>`.
- **Next, in order:**
  1. (g′) item 4: verifier runs on what `round` lists, at `round`'s estimates, through `conf_check line`; then (h) and (i), then the consultant's end-of-stage review (`docs/workflow/README.md` §7).
  2. The improvement delta (`docs/parity/ferrum-state/plan.md` "Improvement delta").
  3. `ferrum-view` S0, in a new session.
- **Waiting on:** the consultant, on Q188 (`docs/parity/ferrum-state/questions.md`) and M52 (`docs/workflow/questions.md`): a passing `handoff` in item 3 waits on both. No draft waits for the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/conformance.md`; `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (g) to (i); `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
