# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 2 of `docs/showcase/plan.md` (the corpus).
- **Now:** a `showcase-writer` run of step 2 from `docs/showcase/cards/showcase-writer.md`. When it returns: check its commit's paths with `guard.py paths showcase-writer --commit <rev> --tree`, run its card's checks, move step 1's question from `.scratch/showcase/step1-questions.md` into `docs/showcase/questions.md` at the next id, remove step 2's section from the card.
- **Next, in order:** step 3 (the pilot runners); step 4 (the consultant's checkpoint, `question showcase`, which also takes the questions of steps 1 to 3); steps 5a, 5b, 6; 7 beside 8a; 8b, 9, 10, 11 (the private preview, then the maintainer's judgment, step 12).
- **Waiting on:** nothing.
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
