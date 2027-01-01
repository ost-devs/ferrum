# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** implementation, not begun (`docs/parity/ferrum-view/plan.md`, "Implementation"); before its step U0 runs the code delta of `ferrum-state`.
- **Now:** nothing runs; the exact next action, in a new session, is the fact the plan call of that delta needs: how many of `ferrum-view`'s fixtures each patch of `state.imp.005`, `.030` and `.031` changes, from `ferrum-view`'s generators run in a copy with the patch (`docs/parity/ferrum-view/plan.md`, the paragraph "The code delta of `ferrum-state` before it").
- **Next, in order:** the consultant call `plan ferrum-state`, which writes the delta's plan in `docs/parity/ferrum-state/plan.md`; the delta, whose first `implementer` run also corrects the count of recorded cm6 fixtures in `crates/ferrum-state/README.md` "Status" (5,120 and 48 language cases, not 5,168: R23 of `docs/workflow/reviews/ferrum-view-specification-crate.md`); the fixtures it changes given again; then `ferrum-view`'s implementation by its "Steps".
- **Waiting on:** nothing; nothing waits on the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/implementation.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/plan.md` "Standing rules for every stage of the crate" and "Implementation"; `docs/parity/ferrum-state/plan.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` the delta holds.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.

