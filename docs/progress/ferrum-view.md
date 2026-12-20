# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S2 of the "Specification" section of `docs/parity/ferrum-view/plan.md`, the chunks after the pilot.
- **Now:** the merge of `extension` (b), held by a check that reads uncaught throw lines of a patched harness file as mirror lines (`tools/cm6/program.ts` `throwSite`); the (a) run of `motion`, part 1, stopped by the usage limit and resumed when it resets; next to start, `gutter` (a) (`docs/parity/ferrum-view/cards/spec-auditor.md`, their sections).
- **Next, in order:** `motion` (a) part 2, then the (b) runs of `motion` and `gutter`; wheel and touch input in the page (`tools/cm6/browser.ts` sends no wheel deltas and has no touch op), before `input`; `render` and `input` last, in the parts of `plan.md` "S2: the chunks"; then S3. A consultant call for the chunks' questions (decoration-q2 to q5, heights-q1 to q8, Q37, and those of `raw/<chunk>-questions.jsonl`) before S3, and Q37 before the (a) runs of `render` and `input`.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
