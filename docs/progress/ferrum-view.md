# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S4 survivors (the row "S4, survivors" of the "Specification" section of `docs/parity/ferrum-view/plan.md`).
- **Now:** the survivor run of `input`, part 2 of 8 (`docs/parity/ferrum-view/cards/spec-auditor.md` "input part 2, survivors: input.ts lines 447 to 653").
- **Next, in order:** the other survivor runs, one at a time, each figure within 200,000: input parts 3 to 8 (`input.ts` lines 662 to 796, 852 to 945; `domchange.ts` `applyDOMChangeInner`, then lines 220 on; `domobserver.ts`; `dropcursor.ts` with `rectangular-selection.ts`), then heights (`heightmap.ts`, `viewstate.ts`, cut by unit; its first run removes the backticks of `view.ViewState.update.B1`'s evidence citation, M125); `spec_mutants all --check` and the whole `spec_check`; the coverage runs, by chunk, for the sites it finds owed (the row "S4, survivors" of `docs/parity/ferrum-view/plan.md`, its last sentence); the second sample (the first sample's files moved to `raw/verify-1/` before its draw); S5; S6.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
