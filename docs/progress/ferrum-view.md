# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S5 (the row "S5" and the subsection "S5: the calls" of `docs/parity/ferrum-view/plan.md`).
- **Now:** S5 call 16 (row 16 of the plan's "S5: the calls"), its last part, M135 (`docs/workflow/questions.md`), with a change of `tools/cm6/browser.ts`.
- **Next, in order:** (`plan.md` "Runs ordered") the orchestrator's script runs, the two *Pointers* and *Notes of the resolver*; *Ferrum's cm6*, the orchestrator's, after which `oracle/surface/gen.ts` is run again: it fails if a program it chose is on the new list; *The text window*, then *Standing cases*, one `spec-auditor` run each; *Design facts*, one `verifier` run. None of the browser runs beside another. S5 calls 17 and 18, one at a time, Q216 to Q218 answered before call 18, and call 18 after every run ordered; S6.
- **Waiting on:** nothing; nothing waits on the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.

