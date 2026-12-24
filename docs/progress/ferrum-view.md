# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S3 of the "Specification" section of `docs/parity/ferrum-view/plan.md`, after the consultant's call that comes before it.
- **Now:** the consultant's call for the chunks' questions, which also holds the review of the method that `ledger.py add step` printed due: decoration-q2 to q5, heights-q1 to q8, those of `raw/<chunk>-questions.jsonl`, Q38 and Q40 of `docs/parity/ferrum-view/questions.md`, M115 of `docs/workflow/questions.md`; it also writes the `behaviors` of the rows of `raw/decisions.jsonl` and `raw/improvements.jsonl` (`plan.md` "Decisions this stage takes, and when").
- **Next, in order:** S3 itself (`plan.md`, its row), by joins of the chunk files.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
