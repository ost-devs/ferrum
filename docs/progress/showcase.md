# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 5b of `docs/showcase/plan.md` (cold start, parallel work).
- **Now:** a `showcase-writer` run of step 5b from section "Step 5b, run S5b" of `docs/showcase/cards/showcase-writer.md`; when it returns, `guard.py paths showcase-writer --commit <rev> --tree` on each commit, the pilot into `.scratch/showcase/pilot-5b`, its section out of the card.
- **Next, in order:** step 5c (correctness and memory's five constructions; after 5b, both write `runners.json`); step 6; 7 beside 8a; 8b, 9, 10, 11 (the private preview, then the maintainer's judgment, step 12).
- **Waiting on:** nothing.
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
