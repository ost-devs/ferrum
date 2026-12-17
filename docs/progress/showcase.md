# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 2b of `docs/showcase/plan.md` (the corpus, weighted by source).
- **Now:** a `showcase-writer` run continuing step 2b (`**Continues:** 2b` in `docs/showcase/cards/showcase-writer.md`) from the stopped run's account and its uncommitted edit of `docs/showcase/corpus/measure.py`. When it returns: `guard.py paths showcase-writer --commit <rev> --tree`, `measure.py --offline` again with `git status --porcelain docs/showcase/corpus` empty, remove its section from the card; then write step 3's section with the ids of `documents.json` as committed.
- **Next, in order:** step 3 (the pilot runners); step 4 (the consultant's checkpoint, `question showcase`); steps 5a, 5b, 6; 7 beside 8a; 8b, 9, 10, 11 (the private preview, then the maintainer's judgment, step 12).
- **Waiting on:** nothing.
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
