# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S5 (the row "S5" and the subsection "S5: the calls" of `docs/parity/ferrum-view/plan.md`).
- **Now:** S5 call 8 runs (a consultant call, on row 8 of the plan's "S5: the calls"); beside it *Input fix* with *Callback positions* (`plan.md` "Runs ordered"), one `spec-auditor` run on the card `docs/parity/ferrum-view/cards/spec-auditor.md`, section "input fix"; and the whole `python3 tools/spec_check.py ferrum-view`, a chunk at a time, the first since the browser runner waits for a rendering frame (`docs/decisions/method.md` "2026-12-30 · The interval review before S5 call 8"). If the session ends, the call is made again for what `docs/parity/ferrum-view/questions.md` still holds of row 8's questions, and the run's uncommitted rows are read against its card.
- **Next, in order:** the merge of *Input fix*; then *Standing equivalents*, the orchestrator's, with no other browser run on the machine; S5 calls 9 to 18, one at a time, beside them; Q200 goes to the first call after *Standing equivalents*, call 16 at the latest; before call 15, `python3 tools/spec_facts.py ferrum-view`, whose `error-sites.jsonl` the call reads; call 18 after every run ordered; S6.
- **Waiting on:** nothing; nothing waits on the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.

