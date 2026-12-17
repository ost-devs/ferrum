# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 5d of `docs/showcase/plan.md` (cm6's best way on each thread in parallel work), with the pilots of steps 5b and 5c.
- **Now:** step 5b's pilot into `.scratch/showcase/pilot-5b` (a check of counts and fields); beside it a `showcase-writer` run of step 5d at `effort` `medium` from section "Step 5d, run S5d" of `docs/showcase/cards/showcase-writer.md`, told when the pilot ends so that it may edit the parallel-work runners; when it returns, `guard.py paths showcase-writer --commit <rev> --tree` on each commit, its pilot `--only memory-ferrum,memory-cm6,clusters,parallel-cm6-main,parallel-cm6-changes` into `.scratch/showcase/pilot-5d`, its section out of the card.
- **Next, in order:** step 6 once 5d's pilot passes (the notes pre-check first, as the plan says); 7 beside 8a; 8b, 9, 10, 11 (the private preview, then the maintainer's judgment, step 12).
- **Waiting on:** nothing.
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
