# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S5 (the row "S5" and the subsection "S5: the calls" of `docs/parity/ferrum-view/plan.md`).
- **Now:** S5 call 15 (row 15 of the plan's "S5: the calls"; Q198, Q206, Q207), which reads `.scratch/s5/ferrum-view/`; beside it, the rest of *Standing equivalents*, the orchestrator's (`plan.md` "Runs ordered"): `render` and `input`, then `tooltip` rows 367 and 418 alone, then the steadiness replays of every chunk's fresh programs, no other browser run beside them; each killed row is added to Q200.
- **Next, in order:** S5 calls 16 to 18, one at a time, Q200 to the first call after *Standing equivalents*, call 16 at the latest; *Theme resolution*, one `spec-auditor` run on `render` and `layer`, on the card `docs/parity/ferrum-view/cards/spec-auditor.md`, after *Standing equivalents* and before call 16, never beside another run that writes `raw/behaviors.jsonl`; *Beside the fixtures*, one `spec-auditor` run on its section of the same card, before call 17, beside no other browser run; the two *Pointers* runs, the orchestrator's, after *Theme resolution* and before call 17; *Design facts*, one `verifier` run, after call 16 has committed and before call 18, beside no other browser run; call 18 after every run ordered; S6.
- **Waiting on:** nothing; nothing waits on the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.

