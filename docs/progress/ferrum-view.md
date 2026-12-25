# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S4 item 4 of the "Specification" section of `docs/parity/ferrum-view/plan.md`.
- **Now:** item 4's card: the "Rows" and "Fixtures" of `docs/parity/ferrum-view/cards/spec-auditor.md` rewritten to the joined files, and the section of its first run, `decoration`.
- **Next, in order:** the 11 item 4 runs one at a time (`decoration`; `view` with `extension`; `gutter`; `heights`; `input` in two parts; `layer`; `motion`; `render` in two parts; `tooltip`, with `hover.ts:35`, `:36`, `:37`, `:43` added to `view.cm6.219` to `.222` in `raw/used_by.jsonl`), then the whole `spec_check`; T8, the mutation tool, and its review call; the survivors; the second sample (the first sample's files moved to `raw/verify-1/` before its draw); S5; S6.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
