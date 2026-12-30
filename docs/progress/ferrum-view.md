# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S5 (the row "S5" and the subsection "S5: the calls" of `docs/parity/ferrum-view/plan.md`).
- **Now:** nothing runs; the next session runs on Opus 5.6.
- **Next, in order:** the model trial (`docs/decisions/method.md` "2026-12-30 · Opus 5.6 and mathematics", point 3; read by point 2 of "2026-12-30 · No level above `high`; the Opus 5.6 trial without its `xhigh` arm", which replaces that entry's point 4; its outputs under `docs/workflow/trials/opus-5-6/`), before S5 call 8; then S5 call 8 (its prompt: row 8 of the plan's "S5: the calls", with `design.md` §4 binding), and beside it the runs call 7 ordered (`plan.md` "Runs ordered"): *DOM composition*, *Focus order* and *Engine flags*, the orchestrator's, before call 16, and *Input fix*, a `spec-auditor` run, after *DOM composition*; S5 calls 9 to 18, one at a time; before call 15, `python3 tools/spec_facts.py ferrum-view`, whose `error-sites.jsonl` the call reads; call 18 after every run ordered; S6.
- **Waiting on:** the maintainer's confirmation of the D4 draft, `dev/maintainer/drafts/d4-layout-contract.md`, which holds only the implementation units that read geometry through `design.md` §3 (S5 goes on).
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.

<!-- refs:planned docs/workflow/trials/opus-5-6 -->
