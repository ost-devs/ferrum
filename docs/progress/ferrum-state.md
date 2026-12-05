# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** conformance (`docs/workflow/conformance.md`), step 5 (g) of `docs/parity/ferrum-state/plan.md` "Conformance": the lines the round changes, read whole, in the runs of "The runs of (g)".
- **Now:** step (g′), plan step 5 (g′) item 1: the `test-writer` run W9a (`text`, `change`, Q184, Q187; 140,000, stop 210,000; card `cards/test-writer.md` "Conformance step 5 (g′), run W9a") writes in the main checkout; its entry for `implementation.md` waits in `.scratch/conformance/ferrum-state/gprime/W9a-entry.md`. W9b's edits wait uncommitted in the main checkout (copy in `.scratch/conformance/ferrum-state/gprime/W9b/`), with `fixtures/no-counterpart.jsonl`'s F5020 entry, on M51 (`docs/workflow/questions.md`), which goes to the consultant now.
- **Next, in order:**
  1. (g′)'s gates (item 3, the orchestrator: the whole suite, the mutation of the changed functions and of every function an open mutant line names, `panics --reach`, then `round` and `round --close` given the run's name), then its verifier runs (item 4) at `round`'s estimates, through `conf_check line`; then (h) and (i), then the consultant's end-of-stage review (`docs/workflow/README.md` §7).
  2. The improvement delta (`docs/parity/ferrum-state/plan.md` "Improvement delta").
  3. `ferrum-view` S0, in a new session.
- **Waiting on:** no draft waits for the maintainer; W9b's commit waits on the consultant's answer to M51.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/conformance.md`; `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (g) to (i); `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
