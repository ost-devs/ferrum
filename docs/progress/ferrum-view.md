# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S0 of `docs/workflow/specification.md` (setup): the pins, the harness, `raw/inventory.jsonl` (333 rows, 16 chunks), `raw/files.jsonl` and `raw/tests.jsonl` (392 cases, the generated ones expanded) are in place; the crate has no `plan.md` yet.
- **Now:** the consultant's call `plan ferrum-view specification`, which writes the "Specification" section of the crate's `plan.md` (under `docs/parity/ferrum-view/`) from the package as the tools show it.
- **Next, in order:** the cards from that section, then its steps (S1 onward).
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
