# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S4 survivors (the row "S4, survivors" of the "Specification" section of `docs/parity/ferrum-view/plan.md`).
- **Now:** the survivor run of `render`, part 1 of 7 (`docs/parity/ferrum-view/cards/spec-auditor.md` "render part 1, survivors: attributes.ts, decoration.ts, draw-selection.ts, editorview.ts").
- **Next, in order:** the other survivor runs, one at a time, each figure within 200,000 (render parts 2 to 7: `buildtile.ts` to line 414 and from 415, `docview.ts` to `updateInner` and from `coordsAt`, `tile.ts` to line 372 and from 373; parts 2 and 5 correct the skeleton notes at `buildtile.ts:363`, `:407` and `docview.ts:384` that kills contradict; then input, heights, cut by file, then by unit); `spec_mutants all --check` and the whole `spec_check`; the second sample (the first sample's files moved to `raw/verify-1/` before its draw); S5; S6.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
