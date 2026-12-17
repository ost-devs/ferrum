# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 5c of `docs/showcase/plan.md` (correctness, and memory's five constructions), with step 5b's pilot.
- **Now:** step 5b's pilot into `.scratch/showcase/pilot-5b` (a check of counts and fields; its times are no data); beside it a `showcase-writer` run of step 5c at `effort` `medium` from section "Step 5c, run S5c" of `docs/showcase/cards/showcase-writer.md`; when it returns, `guard.py paths showcase-writer --commit <rev> --tree` on each commit, the pilot of its entries with the memory entries, its section out of the card.
- **Next, in order:** step 5d (cm6's best way on each thread, its pilot `--only parallel-cm6-main,parallel-cm6-changes`); step 6 once 5d's pilot passes; 7 beside 8a; 8b, 9, 10, 11 (the private preview, then the maintainer's judgment, step 12).
- **Waiting on:** nothing.
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
