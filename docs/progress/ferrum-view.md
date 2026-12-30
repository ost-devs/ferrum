# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S5 (the row "S5" and the subsection "S5: the calls" of `docs/parity/ferrum-view/plan.md`).
- **Now:** S5 call 6 (D4 (4): where bidi order is computed; the bidi part of the D4 draft).
- **Next, in order:** the D4 draft (`dev/maintainer/drafts/d4-layout-contract.md`) to the maintainer once call 6 adds its bidi part; S5 calls 7 to 18, one at a time; call 7 reads the compositionend replay's list, `docs/parity/ferrum-view/oracle/q182/fixtures.jsonl` (14 `input` fixtures, with their outputs under `oracle/q182/compositionend.patch`); before call 15, `python3 tools/spec_facts.py ferrum-view`, whose `error-sites.jsonl` the call reads; call 18 after every run ordered; S6.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
