# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S2 pilot of the "Specification" section of `docs/parity/ferrum-view/plan.md`.
- **Now:** the pilot's (b) runs, `decoration` and `heights` part 1 (`docs/parity/ferrum-view/cards/spec-auditor.md`), cut by the 5-hour usage limit (it resets at 18:50 UTC, 2026-12-19); their files are written and not committed. Next action: resume each run in the session that spawned it; from a new session, a fresh run of the same section reads what they wrote (`fixtures/<chunk>.jsonl`, `oracle/cm6/<chunk>/`) as its start.
- **Next, in order:** `heights` (b) part 2; the outputs of a second browser build compared with this one's, `spec_check` with `CHROME_PATH` naming it (property 3 of the runner, `tools/README.md` row of `tools/cm6/browser.ts`); the pilot review (consultant), with Q32, Q33 and the chunks' questions; the other S2 chunks, `render` and `input` last, in the parts of `plan.md` "S2: the chunks".
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
