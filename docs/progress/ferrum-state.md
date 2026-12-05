# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** conformance (`docs/workflow/conformance.md`), step 5 (g) of `docs/parity/ferrum-state/plan.md` "Conformance": the lines the round changes, read whole, in the runs of "The runs of (g)".
- **Now:** three `verifier` runs of (g), from `cards/verifier.md` "Step 5 (g)", rows in `.scratch/conformance/ferrum-state/round/<run>.jsonl`: P2 (185,200, stop 277,800; `-change`); P4 (134,300, stop 201,400; `-state`); C1 (163,000, stop 245,000; `-text`). Queued for the consultant: Q186 (`docs/parity/ferrum-state/questions.md`), M49 (`docs/workflow/questions.md`).
- **Next, in order:**
  1. The runs of (g) left, as plan step 5 (g) "After the pilot" sets them, each checked with `conf_check round-check <run>` and `git status` before its lines go in, at most 4 at once and never two writing one conformance file: C2r (rows `round/C2r.jsonl`, about 76,000, stop 114,000, from what C2 left in `round/C2/`; `-change`, after P2); T1 (171,900; `-text`, `-change`, after C1 and P2); T4 (179,200; `-facet`, `-state`, after P4). A rows file is written only with `round --write <run>`.
  2. `conf_check round --close` once every run of (g) has its lines in, with the checks the consultant asked for it (a `CLOSED` mutant line naming a mutant no run caught, or with no `repro` and an id no run generates, fails); C3's line of `src/rangeset.rs:1642` (ref 335) made `CLOSED` by hand with its emulation repro.
  3. Step (g′), then (h) and (i), then the consultant's end-of-stage review (`docs/workflow/README.md` §7).
  4. The improvement delta (`docs/parity/ferrum-state/plan.md` "Improvement delta").
  5. `ferrum-view` S0, in a new session.
- **Waiting on:** `python3 tools/conf_check.py ferrum-state items` fails on the finding lines whose code line moved since their `at` and on the three open findings about the proof, until (g) replaces and judges them (Q176); known, not a defect of (f). No draft waits for the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/conformance.md`; `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (g) to (i); `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
