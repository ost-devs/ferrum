# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S4 survivors, past its last run (the row "S4, survivors" of the "Specification" section of `docs/parity/ferrum-view/plan.md`).
- **Now:** the coverage run of `render` (`docs/parity/ferrum-view/cards/spec-auditor.md` "coverage, render, after the survivors"), and the whole `spec_check`'s replay failure of `input` F0374 run again alone.
- **Next, in order:** the coverage run of `input` (`domobserver.ts:624`, `:627`, `input.ts:109`, `:144`); a consultant call, kind `question ferrum-view`, for Q172 to Q180; the second sample (the first sample's files moved to `raw/verify-1/` before its draw); S5; S6.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
