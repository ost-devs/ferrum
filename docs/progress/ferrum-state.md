# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** conformance (`docs/workflow/conformance.md`), step 5 (f) of `docs/parity/ferrum-state/plan.md` "Conformance": the gates again on the round's code.
- **Now:** `.scratch/conformance/ferrum-state/f/run4.sh` runs the 13 mutation timeouts left after 300 s that are no hang once more at 3,000 s (M26; into `f/mutation-timeout-2/`); G8's timed run waits for it, alone on the machine.
- **Next, in order:**
  1. When the 3,000 s run ends: `python3 tools/conf_check.py ferrum-state mutants-missed .scratch/conformance/ferrum-state/f/mutation --rerun .scratch/conformance/ferrum-state/f/mutation-timeout --rerun .scratch/conformance/ferrum-state/f/mutation-timeout-2`, its output and the mutation outputs into `docs/parity/ferrum-state/conformance/f/` with their rows.
  2. G8's timed run with the pairs, alone on the machine (plan step 5 (f); `conformance.md` G8).
  3. Plan step 5 (g), its runs as "The runs of (g)" says: `python3 tools/impl_check.py ferrum-state left-out-diff` written and tried as it says (before R's card); the input from `python3 tools/conf_check.py ferrum-state round dbc4530 --coverage docs/parity/ferrum-state/conformance/f/coverage.txt --also <the nine thread lines of plan (g)> <(f)'s mutation dirs as in item 1>` once the 3,000 s run ends; the verifier card's (g) section; P1 first; R after the dbc4530 replay's delta (after G8); then (h) and (i), then the consultant's end-of-stage review (`docs/workflow/README.md` §7).
  4. The improvement delta (`docs/parity/ferrum-state/plan.md` "Improvement delta").
  5. `ferrum-view` S0, in a new session.
- **Waiting on:** `python3 tools/conf_check.py ferrum-state items` fails on the finding lines whose code line moved since their `at` and on the three open findings about the proof, until (g) replaces and judges them (Q176); known, not a defect of (f). No draft waits for the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/conformance.md`; `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (f) to (i); `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
