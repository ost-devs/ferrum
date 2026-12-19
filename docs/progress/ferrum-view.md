# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step T1 review of the "Specification" section of `docs/parity/ferrum-view/plan.md`.
- **Now:** the consultant's T1 review (a call `plan ferrum-view specification`), from `tools/cm6/used_by-trial/README.md` and the outputs `docs/parity/ferrum-view/raw/used_by.jsonl` and `raw/functions.jsonl`: it rewrites the rows S1 facts, S2 and S4 and the sections they name.
- **Next, in order:** S1 as that call leaves it, with T2 (the browser runner) beside it; the S1 dispositions; the S2 pilot (`decoration`, `heights`).
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
