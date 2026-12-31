# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S5 (the row "S5" and the subsection "S5: the calls" of `docs/parity/ferrum-view/plan.md`).
- **Now:** *The page Ferrum has*, the orchestrator's (`plan.md` "Runs ordered"), one `tools/oracle_patch.py` command over the ten chunks, no other browser run beside it.
- **Next, in order:** before S5 call 16: *Theme resolution*, one `spec-auditor` run on `render` and `layer`, on the card `docs/parity/ferrum-view/cards/spec-auditor.md`, never beside another run that writes `raw/behaviors.jsonl`; *Rows of Q206 and Q207*, the orchestrator's script, after it. S5 calls 16 to 18, one at a time, call 16 with Q200 and M135 (`docs/workflow/questions.md`), whose run of cases also takes the item *Files dropped under a separator*. Before call 17: *Beside the fixtures*, one `spec-auditor` run on its section of the same card, beside no other browser run, and the two *Pointers* runs, the orchestrator's. *Design facts*, one `verifier` run, after call 16 and before call 18, beside no other browser run. Call 18 after every run ordered; S6.
- **Waiting on:** nothing; nothing waits on the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.

