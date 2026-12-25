# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S4 (its items 1 and 2) of the "Specification" section of `docs/parity/ferrum-view/plan.md`.
- **Now:** the join (`plan.md`, its row): `tools/spec_join.py`, its trial and the tools reading joined rows by `chunk`; `PRE_Q37` and `PRE_VIA` in `tools/chunk_checks.py` are emptied first and every chunk's `spec_check --chunk` and the whole run, with 0 unreasoned sites, run before it.
- **Next, in order:** `raw/xc.jsonl` and `raw/names.jsonl` (the join row's part (iii)); S4 items 3 and 4.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
