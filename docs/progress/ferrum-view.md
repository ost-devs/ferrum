# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S2 of the "Specification" section of `docs/parity/ferrum-view/plan.md`, the chunks after the pilot.
- **Now:** the (a) run of `render`, part 3, and the (b) run of `input`, part 1 (`docs/parity/ferrum-view/cards/spec-auditor.md`, their sections).
- **Next, in order:** `render` (a) part 4 (`docview.ts`); `input` (b) parts 2 and 3; `render` (b) in its four parts, in the parts of `plan.md` "S2: the chunks"; then S3, after `python3 tools/spec_check.py ferrum-view --no-run` passes T6's join of the test rows with every chunk in `order.json`. A consultant call before S3 for the chunks' questions (decoration-q2 to q5, heights-q1 to q8, those of `raw/<chunk>-questions.jsonl`, and Q38 of `docs/parity/ferrum-view/questions.md`), which also writes the `behaviors` of the rows of `raw/decisions.jsonl` and `raw/improvements.jsonl` (`plan.md` "Decisions this stage takes, and when").
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
