# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step T8 of the "Specification" section of `docs/parity/ferrum-view/plan.md` (S4 item 4's runs behind it).
- **Now:** a second whole `spec_check` of the same inputs, for E271's comparison, then T8's run on every chunk, one at a time with nothing else on the machine (`.scratch/t8/production.sh`, 6 to 12 hours of machine time); each chunk's timeouts run again alone with `--ids` before its survivors are read.
- **Next, in order:** the T8 review call (`plan ferrum-view specification`); the survivors; the second sample (the first sample's files moved to `raw/verify-1/` before its draw); S5; S6.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
