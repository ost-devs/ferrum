# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S1 facts of the "Specification" section of `docs/parity/ferrum-view/plan.md`.
- **Now:** S1 dispositions, the consultant's first call (groups F6 and F7, the drafts of D7 and D8), holding the method review due at this step boundary.
- **Next, in order:** the later S1 dispositions calls (the other groups, with Q4 to Q23 of `docs/parity/ferrum-view/questions.md`; the last writes each row's `chunk` and the S2 table); T3 (the two checks of `spec_check --chunk`); the S2 pilot (`decoration`, `heights`), where a second browser build's outputs are compared with this one's (property 3 of the runner, `tools/README.md` row of `tools/cm6/browser.ts`).
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
