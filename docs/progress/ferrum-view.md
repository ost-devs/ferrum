# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S5 (the row "S5" and the subsection "S5: the calls" of `docs/parity/ferrum-view/plan.md`).
- **Now:** *Ferrum's cm6* (`plan.md` "Runs ordered"), the orchestrator's: its commands, in `.scratch/ferrum-page/run.sh`, then `oracle/surface/gen.ts` again, which fails if a program it chose is on the new list.
- **Next, in order:** (`plan.md` "Runs ordered") *The text window*, then *Standing cases*, one `spec-auditor` run each, with *Ferrum's cm6* again after each; *Design facts*, one `verifier` run, whose card waits in `.scratch/design-facts/card.md` for the draw of its sample. None of the browser runs beside another. Q216 to Q218, answered by a consultant call before call 17 relies on `design.md` §1.3; S5 calls 17 and 18, one at a time, call 18 after every run ordered; S6.
- **Waiting on:** nothing; nothing waits on the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.

