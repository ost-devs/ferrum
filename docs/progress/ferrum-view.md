# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S4 (its items 1 and 2) of the "Specification" section of `docs/parity/ferrum-view/plan.md`.
- **Now:** the cards of S4's blind listers and matchers, and the pairing tool (`plan.md` "S4: what changes for this crate"), each run writing only its chunk's own files.
- **Next, in order:** the join (`plan.md`, its row), once `PRE_Q37` in `tools/chunk_checks.py` is empty and every chunk's `spec_check --chunk` passes; S4 items 3 and 4.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
