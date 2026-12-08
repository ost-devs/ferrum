# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** conformance (`docs/workflow/conformance.md`), step 5 (g′) of `docs/parity/ferrum-state/plan.md` "Conformance": the lines the round changes, read whole, in the runs of "The runs of (g)".
- **Now:** step (g′), plan step 5 (g′) item 3: W9d runs (`docs/parity/ferrum-state/cards/test-writer.md` "Conformance step 5 (g′), run W9d"; plan "*Q189*"); `.scratch/conformance/ferrum-state/gprime/run2.sh` runs the 41 timeouts of the pass again at 450 s (`gprime/mutants-timeout.toml`, M26), with any left after it once more at 4,500 s. The gates' outputs that stand are in `docs/parity/ferrum-state/conformance/gprime/` with their rows. Then: W9d's merge with its `implementation.md` entry; `handoff` alone at its commit, in place of `gprime/handoff.txt`; `conf_check mutants-missed` on `gprime/mutation` with each re-run, into `gprime/mutation.txt` and `gprime/mutants-missed.md`; `conf_check round dbc4530 --coverage docs/parity/ferrum-state/conformance/gprime/coverage.txt --close gprime <gprime/mutation> --rerun <gprime/mutation-ctl> --rerun <each timeout re-run>`.
- **Next, in order:**
  1. (g′) item 4: verifier runs on what `round` lists, at `round`'s estimates, through `conf_check line`; then (h) and (i), then the consultant's end-of-stage review (`docs/workflow/README.md` §7).
  2. The improvement delta (`docs/parity/ferrum-state/plan.md` "Improvement delta").
  3. `ferrum-view` S0, in a new session.
- **Waiting on:** no question blocks item 3 or 4. No draft waits for the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/conformance.md`; `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (g) to (i); `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
