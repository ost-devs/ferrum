# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S4, its combinations rollout (the row "S4, combinations rollout" of the "Specification" section of `docs/parity/ferrum-view/plan.md`).
- **Now:** the `spec-auditor` runs of the combination generators of `decoration`, `heights` and `view` (`docs/parity/ferrum-view/cards/spec-auditor.md`); beside them, the removal of `--reach` and `--without` from `tools/spec_mutants.py` and `tools/cm6/mutants.mts`.
- **Next, in order:** the runs of `extension`, `motion`, `layer`, `tooltip`, `gutter`, `input` and `render`, up to three at a time; S5; S6.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
