# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 3 of `docs/showcase/plan.md` (the pilot runners: opening, typing, memory, G8).
- **Now:** a `showcase-writer` run continuing step 3 (`**Continues:** 3` in `docs/showcase/cards/showcase-writer.md`) from the stopped run's account and its uncommitted files under `docs/showcase/bench/ferrum-state/`. When it returns: `guard.py paths showcase-writer --commit <rev> --tree` for each of its commits, read the pilot's `stamp.json` (its `runners` a commit, its tree the tag's), remove its section from the card. If it ends with items not committed, that is the stop-loss (`docs/workflow/README.md` §5): a method question and the consultant.
- **Next, in order:** step 4 (the consultant's checkpoint, `question showcase`: the corpus, `method.md`, the pilot's data, the questions, the Han word, the figures of steps 5 to 10 from the timelines of steps 1 to 3); steps 5a, 5b, 6; 7 beside 8a; 8b, 9, 10, 11 (the private preview, then the maintainer's judgment, step 12).
- **Waiting on:** nothing.
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
