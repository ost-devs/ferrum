# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S1 facts of the "Specification" section of `docs/parity/ferrum-view/plan.md`.
- **Now:** S1 facts, the `spec-auditor` runs at `high` over the groups of "S1 facts: the groups" still open: F1 (continuing a stopped run), F3 and F4, each reading `tools/cm6/unit_facts.py`'s output for its files (`docs/parity/ferrum-view/cards/spec-auditor.md`); T2 (the browser runner) beside them: the font metrics run, the platforms mac and windows, cm6's `webtest-*` files, the probes of the adopted `ferrum-state` patches and its tools rows.
- **Next, in order:** the merge of `raw/s1-<group>.jsonl` and `raw/units-<group>.jsonl`; the S1 dispositions; T3 (the two checks of `spec_check --chunk`); the S2 pilot (`decoration`, `heights`).
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
