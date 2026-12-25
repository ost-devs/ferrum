# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S4 (its items 1 and 2) of the "Specification" section of `docs/parity/ferrum-view/plan.md`.
- **Now:** S4 item 2 per chunk (`plan.md` "S4: what changes for this crate"): the blind lister, then the matcher, which starts from `tools/blind_pair.py`; `render` and `input` by the parts of their (a), each run writing only its chunk's own files.
- **Next, in order:** after the last matcher, the whole `python3 tools/spec_check.py ferrum-view`, then the four "S4, contracts via" runs (`plan.md`, its row) beside the coverage runs that whole run's unreasoned sites give (`plan.md` "S4: what changes for this crate", M119); the join (`plan.md`, its row), once `PRE_Q37` and `PRE_VIA` in `tools/chunk_checks.py` are empty and every chunk's `spec_check --chunk` passes; S4 items 3 and 4.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
