# ferrum-view: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report ferrum-view` and its evidence file; why: `docs/decisions/`. How this crate goes through the stage: its `plan.md` under `docs/parity/ferrum-view/`, written at the consultant's plan call.

- **Stage:** specification, step S6 (the row "S6" of `docs/parity/ferrum-view/plan.md`; `docs/workflow/README.md` §7 item 2).
- **Now:** S6 (a), a consultant call of kind `method`: the open method questions (M136), the whole ledger, and the expectations whose point is the end of this stage.
- **Next, in order:** S6 (b), three `coherence-reviewer` runs in parallel (`method`, `roles and tools`, `crate`), with `python3 tools/check_refs.py` on the whole tree beside them; S6 (c), a consultant call of kind `coherence` with their three files; the stage report in `dev/maintainer/reports/`. The next stage starts in a new session, after the code delta of `ferrum-state`.
- **Waiting on:** nothing; nothing waits on the maintainer.
- **Read before acting:** `docs/workflow/README.md` whole; `docs/workflow/specification.md`; `docs/foundation/ferrum-foundation.md` §1–§2; `docs/parity/ferrum-view/questions.md`; the rows of `docs/parity/ferrum-state/raw/improvements.jsonl` whose `when` names `ferrum-view`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins.

