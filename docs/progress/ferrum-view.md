# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S2 pilot of the "Specification" section of `docs/parity/ferrum-view/plan.md`.
- **Now:** the pilot's (a) runs, `heights` part 2 and `decoration` continued from its stopped run (`docs/parity/ferrum-view/cards/spec-auditor.md`).
- **Next, in order:** `decoration` (b); `heights` (b), parts 1 and 2; the outputs of a second browser build compared with this one's, `spec_check` with `CHROME_PATH` naming it (property 3 of the runner, `tools/README.md` row of `tools/cm6/browser.ts`); the pilot review (consultant), with Q32 and the chunks' questions; the other S2 chunks, `render` and `input` after the drafts.
- **Waiting on:** the maintainer's confirmation of the drafts `dev/maintainer/drafts/d7-estilo.md` (D7, style) and `dev/maintainer/drafts/d8-entrada.md` (D8, input, IME, accessibility), which hold the dispositions of the F6 and F7 files and rows they name, Q26 to Q28, and the chunks `render` and `input` (`docs/decisions/ferrum-view.md` "S1 dispositions (2)").
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
