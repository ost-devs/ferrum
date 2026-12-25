# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S4 (its items 1 and 2) of the "Specification" section of `docs/parity/ferrum-view/plan.md`.
- **Now:** a consultant call of kind `method` on M123 (the verifier's sample of S4 item 3), with M120, M121 and M122 (`docs/workflow/questions.md`).
- **Next, in order:** S4 items 3 and 4 (`docs/workflow/specification.md` §8, `plan.md` "Specification"): the verifier's card and run on the sample the call settles, then the fixes; S5; S6, the end-of-stage review.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
