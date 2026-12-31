# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S5 (the row "S5" and the subsection "S5: the calls" of `docs/parity/ferrum-view/plan.md`).
- **Now:** a consultant call on Q219 to Q224, which opens no browser; beside it *Standing cases* (`plan.md` "Runs ordered"), one `spec-auditor` run at `high` from its section of `docs/parity/ferrum-view/cards/spec-auditor.md`, estimate 195,000.
- **Next, in order:** a consultant call on the maintainer's directive about mobile (`dev/maintainer/instructions/2026-12-31-celular.md`: the foundation's wording, and the choices that rest on it), before call 18; (`plan.md` "Runs ordered") what the call on Q219 to Q224 orders; *Ferrum's cm6* once more; then `npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/surface/gen.ts --scan` and the same without `--scan` (42 programs it chose are on the list of *Ferrum's cm6*; the counts in its header change with them); *Design facts*, one `verifier` run, whose card waits in `.scratch/design-facts/card.md` for the draw of its sample. None of the browser runs beside another. S5 call 18 after every run ordered and the whole `python3 tools/spec_check.py ferrum-view`; S6.
- **Waiting on:** nothing; nothing waits on the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.

