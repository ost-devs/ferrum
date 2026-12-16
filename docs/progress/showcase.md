# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 1 and step 2 of `docs/showcase/plan.md`, side by side.
- **Now:** two `showcase-writer` runs from `docs/showcase/cards/showcase-writer.md`: step 1 (the check tool and run driver) and step 2 (the corpus). When each returns: check its commit's paths with `guard.py paths showcase-writer --commit <rev> --tree`, run its card's checks, merge step 1's questions from `.scratch/showcase/step1-questions.md` into `docs/showcase/questions.md`, remove its section from the card.
- **Next, in order:** step 3 (the pilot runners), after both; step 4 (the consultant's checkpoint, `question showcase`); steps 5a, 5b, 6; 7 beside 8a; 8b, 9, 10, 11 (the private preview, then the maintainer's judgment, step 12).
- **Waiting on:** nothing.
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
