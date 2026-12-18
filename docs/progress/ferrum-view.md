# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step T1 of the "Specification" section of `docs/parity/ferrum-view/plan.md`.
- **Now:** T1 at `high`, by the orchestrator: the reference tool (`used_by`), platform reach and branch skeleton, from the uncommitted draft `tools/cm6/used_by.cjs` if it serves, judged by its three trials as the plan's row T1 names them.
- **Next, in order:** the consultant's T1 review (a call `plan ferrum-view specification`), which rewrites S1, S2 (a) and S4 from T1's outputs; then S1 as that call leaves it, with T2 (the browser runner) beside it; the S1 dispositions; the S2 pilot (`decoration`, `heights`).
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
