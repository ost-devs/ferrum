# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S5 (the row "S5" and the subsection "S5: the calls" of `docs/parity/ferrum-view/plan.md`).
- **Now:** the orchestrator's repair of `tools/cm6/browser.ts`: a finger, a mouse button or a key that a program leaves down (one a mutant makes throw, for one) reaches the next program of the same page, and can kill a mutant falsely. Then each `killed` and `timeout` row of the ten `raw/<chunk>-mutants.jsonl` is run again on its own fixture alone.
- **Next, in order:** (`plan.md` "Runs ordered") *Ferrum's cm6* on the chunk `input`, for F2155 to F2172; `npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/surface/gen.ts --scan` and the same without `--scan` (42 programs it chose are on the list of *Ferrum's cm6*; the counts in its header change with them); *Design facts*, one `verifier` run, whose card waits in `.scratch/design-facts/card.md` for the draw of its sample. None of the browser runs beside another. S5 call 18 after every run ordered and the whole `python3 tools/spec_check.py ferrum-view`; S6.
- **Waiting on:** nothing; nothing waits on the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.

