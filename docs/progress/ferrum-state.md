# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** conformance (`docs/workflow/conformance.md`), step 5 (g′) of `docs/parity/ferrum-state/plan.md` "Conformance": the lines the round changes, read whole, in the runs of "The runs of (g)".
- **Now:** step (g′), plan step 5 (g′) item 4 (M54): the `verifier` runs `gprime/T2` (rows `.scratch/conformance/ferrum-state/round/gprime/T2.jsonl`, its replays in `.scratch/conformance/ferrum-state/gprime/T2/`) and `gprime/C4`, the plan's `gprime/C1` (its C1 and C2 rows closed by the coverage with the ignored tests), with the race and `late-read` probes into `conformance/g/race/`; their lines and those of `gprime/T1`, `T3`, `P1` and `P3` are written in `raw/conformance-*.jsonl` and taken into a commit when the last run ends, with the race row of `conformance/README.md`. Then the notes of the runs' reports (`.scratch/conformance/ferrum-state/gprime/item4-notes.md`) to the consultant with Q190 and Q191.
- **Next, in order:**
  1. (h) the `rechecker` and (i) the consultant (`plan.md` step 5), then the consultant's end-of-stage review (`docs/workflow/README.md` §7).
  2. The improvement delta (`docs/parity/ferrum-state/plan.md` "Improvement delta").
  3. `ferrum-view` S0, in a new session.
- **Waiting on:** nothing: no question blocks item 4. No draft waits for the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/conformance.md`; `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (g) to (i); `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
