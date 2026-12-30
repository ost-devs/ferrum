# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S5 (the row "S5" and the subsection "S5: the calls" of `docs/parity/ferrum-view/plan.md`).
- **Now:** the interval review of the method runs (a consultant call, kind `method`). If the session ends, call it again for what `docs/workflow/questions.md` still holds of M133 and M134, with the last entry of `docs/decisions/method.md` read first.
- **Next, in order:** S5 call 8 (its prompt: first the maintainer's confirmation of D4, `dev/maintainer/instructions/2026-12-30-d4-confirmacao.md`, integrated as the draft says; then Q201; then row 8 of the plan's "S5: the calls", with `design.md` §4 binding); after the answer to Q201, *Input fix* (`plan.md` "Runs ordered"), a `spec-auditor` run, beside the calls; S5 calls 9 to 18, one at a time; before call 15, `python3 tools/spec_facts.py ferrum-view`, whose `error-sites.jsonl` the call reads; call 18 after every run ordered and after Q200; S6.
- **Waiting on:** Q201 holds *Input fix*, whose report needs `python3 tools/spec_check.py ferrum-view --chunk input` to pass; nothing waits on the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.

