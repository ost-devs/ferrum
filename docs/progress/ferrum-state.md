# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** conformance (`docs/workflow/conformance.md`), step 5 (f) of `docs/parity/ferrum-state/plan.md` "Conformance": the gates again on the round's code.
- **Now:** `.scratch/conformance/ferrum-state/f/run3.sh` re-runs the 78 timeouts of the mutation pass at 300 s under `CARGO_PROFILE_TEST_OPT_LEVEL=1`, with `TMPDIR` under the session's scratchpad, writing `.scratch/conformance/ferrum-state/f/mutation-timeout/`; nothing else writes under `f/` while it runs. When it ends, the exact next action: `python3 tools/conf_check.py ferrum-state mutants-missed .scratch/conformance/ferrum-state/f/mutation --rerun .scratch/conformance/ferrum-state/f/mutation-timeout`.
- **Next, in order:**
  1. The rest of plan step 5 (f), as that step says: `python3 tools/conf_check.py ferrum-state mutants-missed` over the pass and the timeout re-run; G2's coverage; G5 with fresh salts from 63 (salts 1 to 62 are spent: the round worked on their mismatches); G8's timed run, alone on the machine; G6 both ways.
  2. Into `docs/parity/ferrum-state/conformance/`, each with its row (`conformance.md` §1 "Record", E71): the outputs of step 5 (f)'s gates now under `.scratch/conformance/ferrum-state/f/`, and the mutation configs written under `.scratch/` beside their outputs (`f/opt1-50.toml`, `f/mutants-timeout-f.toml`; step 1's `mutants-1.toml`, `mutants-2.toml`, `mutants-timeout.toml`).
  3. Plan step 5 (g), (h) and (i), then the consultant's end-of-stage review (`docs/workflow/README.md` §7).
  4. The improvement delta (`docs/parity/ferrum-state/plan.md` "Improvement delta").
  5. `ferrum-view` S0, in a new session.
- **Waiting on:** `python3 tools/conf_check.py ferrum-state items` fails on the finding lines whose code line moved since their `at` and on the three open findings about the proof, until (g) replaces and judges them (Q176); known, not a defect of (f). No draft waits for the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/conformance.md`; `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (f) to (i); `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
