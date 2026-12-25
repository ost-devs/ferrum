# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S4 (its items 3 and 4) of the "Specification" section of `docs/parity/ferrum-view/plan.md`.
- **Now:** S4 item 3 on the sample of seed 20261225 (`docs/parity/ferrum-view/raw/verify-sample.json`), card `docs/parity/ferrum-view/cards/verifier.md`: the drawn run 5 (tooltip, view), the last.
- **Next, in order:** at its merge, the rates `python3 tools/spec_verify.py ferrum-view check` prints for every row, in `verification.md`; a consultant call `plan ferrum-view specification` on every high mismatch and item 4's plan section (`plan.md`, the row "S4, items 3 and 4"); item 4, the fixes; S5; S6, the end-of-stage review.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
