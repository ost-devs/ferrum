# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step T8a and then S4 item 4 of the "Specification" section of `docs/parity/ferrum-view/plan.md`.
- **Now:** T8a (i): why `tools/cm6/used_by.cjs` misses `mirrors/cm6/lsp-client/src/hover.ts:43`, the fix, `raw/used_by.jsonl` re-run.
- **Next, in order:** T8a (ii), the second-sample draw of `tools/spec_verify.py`; S4 item 4, 11 `spec-auditor` runs one at a time (`decoration`; `view` with `extension`; `gutter`; `heights`; `input` in two parts; `layer`; `motion`; `render` in two parts; `tooltip`), its card section and the rewritten "Rows" and "Fixtures" of `docs/parity/ferrum-view/cards/spec-auditor.md`; T8, the mutation tool, and its review call; the survivors; the second sample; S5; S6.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
