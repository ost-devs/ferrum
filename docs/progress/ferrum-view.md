# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S4 survivors, past its last run (the row "S4, survivors" of the "Specification" section of `docs/parity/ferrum-view/plan.md`).
- **Now:** the second sample's six drawn runs (`docs/parity/ferrum-view/cards/verifier.md`, sections "drawn-1" to "drawn-6"), at most four at a time, and beside them five replays of `input` (`tools/cm6/replay.ts ferrum-view input`, M130).
- **Next, in order:** the second sample's fix runs (`heights`, `render`, `input`, with the items the row names); S5; S6.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
