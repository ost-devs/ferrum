# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S5 (the row "S5" and the subsection "S5: the calls" of `docs/parity/ferrum-view/plan.md`).
- **Now:** every `survived` row of the ten mutants files run again on the fixtures as they stand (`python3 tools/spec_mutants.py ferrum-view <chunk> --ids <ids>`, alone in the browser): four rows of `input` were found killed by older fixtures.
- **Next, in order:** one `question` call on Q234 to Q238, the six ops without a row in `raw/replay.jsonl` (`page.fieldValue`, `page.focusSelector`, `page.styleRule` of `input`; `ext.failing`, `failure.arm`, `failure.make` of `view`), and what the run on the survivors shows; S6, the end-of-stage review in three parts, and the stage report. The next stage starts in a new session, after the code delta of `ferrum-state`.
- **Waiting on:** nothing; nothing waits on the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.

