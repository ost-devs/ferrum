# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** conformance (`docs/workflow/conformance.md`), step 5 (h) of `docs/parity/ferrum-state/plan.md` "Conformance": the `rechecker` on a drawn sample of the closing verdicts.
- **Now:** step (h), the `rechecker` (`plan.md` "Conformance" step 5 (h); `cards/verifier.md` "Step 5 (h)") on 43 of the 281 closing lines the verifier runs wrote, drawn by `conf_check recheck --seed 20261209 --class H`, rows in `raw/recheck-round.jsonl`. Q193 (`docs/parity/ferrum-state/questions.md`) and M59 (`docs/workflow/questions.md`) wait for the consultant's next call, with (i).
- **Next, in order:**
  1. (i) the consultant (`plan.md` step 5), then the consultant's end-of-stage review (`docs/workflow/README.md` §7).
  2. The improvement delta (`docs/parity/ferrum-state/plan.md` "Improvement delta").
  3. `ferrum-view` S0, in a new session.
- **Waiting on:** nothing. No draft waits for the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/conformance.md`; `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (h) and (i); `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
