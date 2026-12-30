# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S5 (the row "S5" and the subsection "S5: the calls" of `docs/parity/ferrum-view/plan.md`).
- **Now:** S5 call 4 (D4 (2): layers, tooltips, gutters); the merge of the two *Combination ops* `spec-auditor` runs of "Runs ordered", whose chunks `decoration` and `layer` the orchestrator checks.
- **Next, in order:** the *Hidden geometry* `spec-auditor` run of "Runs ordered", its card section written once the *Combination ops* runs leave the card; S5 calls 5 to 18, one at a time; before call 7, the compositionend replay its row names; before call 15, `python3 tools/spec_facts.py ferrum-view`, whose `error-sites.jsonl` the call reads; call 18 after every run ordered; S6.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
