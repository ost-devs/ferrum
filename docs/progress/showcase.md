# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 4 of `docs/showcase/plan.md` (the consultant's checkpoint).
- **Now:** two runs side by side. The continuation of step 5a (`showcase-writer`, section "Step 5a, run S5a-c" of `docs/showcase/cards/showcase-writer.md`); when it returns, `guard.py paths showcase-writer --commit <rev> --tree` on each commit, the pilot into `.scratch/showcase/pilot-5a` with the typing check on the many-cursors outputs and each side's cursor count against `documents.json` `word`, its section out of the card; if it ends with an item of its card not committed, the stop-loss. And the consultant's call on M101 of `docs/workflow/questions.md` (the step 4 stop-loss) with Q7 and Q8 of `docs/showcase/questions.md`, Q235 of `docs/parity/ferrum-state/questions.md`, the pilot's noise.
- **Next, in order:** step 5b, then 5c (both write `runners.json`); step 6, which waits on Q7, Q235 and the noise; 7 beside 8a; 8b, 9, 10, 11 (the private preview, then the maintainer's judgment, step 12).
- **Waiting on:** nothing.
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
