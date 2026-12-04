# ferrum-state: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-state` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: `docs/parity/ferrum-state/plan.md`.

- **Stage:** conformance (`docs/workflow/conformance.md`), step 5 (f) of `docs/parity/ferrum-state/plan.md` "Conformance": the gates again on the round's code.
- **Now:** `.scratch/conformance/ferrum-state/f/run6.sh` runs G5 again on `.scratch/conformance/ferrum-state/fresh` (salts 63 to 124) after `state.cm6.073.d2`'s patch and W8's lineage scope: a replay for notes from the committed rows, `attribute --notes`, then `--replay-only`, into `f/g5-*-2.txt`. Beside it `f/run4.sh` runs the 13 mutation timeouts left after 300 s that are no hang once more at 3,000 s (M26; `f/mutation-timeout-2/`). Q181 (`docs/parity/ferrum-state/questions.md`) waits for the consultant, with G5's result.
- **Next, in order:**
  1. When G5 ends: its outputs into `docs/parity/ferrum-state/conformance/f/g5/` with their row (required: `state.cm6.073.d2` takes `change:S67.F5381`, every other row as in `f/g5/attribute.txt`, 0 mismatch); the exhaustive control run with no altered path passing; the consultant on Q181 with that result.
  2. When the 3,000 s run ends: `python3 tools/conf_check.py ferrum-state mutants-missed .scratch/conformance/ferrum-state/f/mutation --rerun .scratch/conformance/ferrum-state/f/mutation-timeout --rerun .scratch/conformance/ferrum-state/f/mutation-timeout-2`, its output and the mutation outputs into `docs/parity/ferrum-state/conformance/f/` with their rows.
  3. The rest of plan step 5 (f): G2's coverage; G8's timed run, alone on the machine; G6 both ways.
  4. Into `docs/parity/ferrum-state/conformance/`, each with its row: step 1's `mutants-1.toml`, `mutants-2.toml`, `mutants-timeout.toml` (now under `.scratch/conformance/ferrum-state/`).
  5. Plan step 5 (g), (h) and (i), then the consultant's end-of-stage review (`docs/workflow/README.md` §7).
  6. The improvement delta (`docs/parity/ferrum-state/plan.md` "Improvement delta").
  7. `ferrum-view` S0, in a new session.
- **Waiting on:** `python3 tools/conf_check.py ferrum-state items` fails on the finding lines whose code line moved since their `at` and on the three open findings about the proof, until (g) replaces and judges them (Q176); known, not a defect of (f). No draft waits for the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/conformance.md`; `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (f) to (i); `tools/README.md`, the rows of `tools/conf_check.py` and `tools/ledger.py`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; `python3 tools/cm6/setup_harness.py state` if `.harness/state/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names; then `python3 tools/spec_check.py ferrum-state` must end with "checks passed".
