# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** conformance (`docs/workflow/conformance.md`), step 5 (g) of `docs/parity/ferrum-state/plan.md` "Conformance": the lines the round changes, read whole, in the runs of "The runs of (g)".
- **Now:** three `verifier` runs of (g), from `cards/verifier.md` "Step 5 (g)", rows in `.scratch/conformance/ferrum-state/round/<run>.jsonl`: T2 (158,200, stop 237,300; `-rangeset`); P3 (131,000, stop 196,500; `-facet`); R (200,000, stop 300,000; `-state`, `-text`; its delta `conformance/g/left-out-delta.txt`). The assignments of T2 and P3 add that the diff since dbc4530 is read one file at a time (C2's timeline, W67). The consultant runs, after the pilot P1 (`docs/workflow/README.md` §7): M47 and M48 (`docs/workflow/questions.md`), Q184 and Q185 (`docs/parity/ferrum-state/questions.md`); C2's 6 rows without their line wait on M47.
- **Next, in order:**
  1. The other runs of (g) (P1 ended at 1.00 of its estimate: P2 to P4 keep their figures), each checked with `conf_check round-check <run>` before its merge, at most 4 at once and never two writing one conformance file; R on the delta above; then (h) and (i), then the consultant's end-of-stage review (`docs/workflow/README.md` §7).
  2. The improvement delta (`docs/parity/ferrum-state/plan.md` "Improvement delta").
  3. `ferrum-view` S0, in a new session.
- **Waiting on:** `python3 tools/conf_check.py ferrum-state items` fails on the finding lines whose code line moved since their `at` and on the three open findings about the proof, until (g) replaces and judges them (Q176); known, not a defect of (f). No draft waits for the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/conformance.md`; `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (g) to (i); `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
