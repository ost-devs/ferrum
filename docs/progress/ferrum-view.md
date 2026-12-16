# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S0 of `docs/workflow/specification.md` (setup), not started; the crate has no `plan.md` yet.
- **Now:** nothing runs. Before S0, two method items left by the end-of-delta review of `ferrum-state`: the 14 rows of `tools/README.md` that `tools/check_refs.py` `TRIAL` reports (E194: 0 findings, the file at most 70,000 bytes; the commit hook blocks any commit of the file until then), and `docs/workflow/README.md` §8 checked against `claude --version` 2.1.339.
- **Next, in order:** the showcase's first version, with `ferrum-state` (`docs/showcase/README.md`; the maintainer asked for it before `ferrum-view`, 2026-12-16): the consultant's call `plan showcase` writes its plan beside that file, then its steps run; S0 as `docs/workflow/specification.md` says (pin `@codemirror/view` and the packages it reads, build the harness); the consultant's call `plan ferrum-view specification` for the stage's plan; then the steps it writes.
- **Waiting on:** nothing.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`; M96 in `docs/workflow/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.
