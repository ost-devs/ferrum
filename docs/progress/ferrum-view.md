# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S5 (the row "S5" and the subsection "S5: the calls" of `docs/parity/ferrum-view/plan.md`).
- **Now:** a consultant call, kind `question ferrum-view`: Q234 to Q238 of `docs/parity/ferrum-view/questions.md`, and the six ops without a row in `raw/replay.jsonl` (`page.fieldValue`, `page.focusSelector`, `page.styleRule` of `input`; `ext.failing`, `failure.arm`, `failure.make` of `view`).
- **Next, in order:** what that call orders; S6, the end-of-stage review in three parts (its part (a), the consultant's `method` call, takes M136 of `docs/workflow/questions.md`), and the stage report. The next stage starts in a new session, after the code delta of `ferrum-state`.
- **Waiting on:** nothing; nothing waits on the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.

