# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 9 of `docs/showcase/plan.md` (the review).
- **Now:** a `showcase-reviewer` run of step 9 from section "Step 9, run R9" of `docs/showcase/cards/showcase-reviewer.md` on the page at cb4c0a8 with `.scratch/showcase/shots-9/`; beside it the consultant's call `question showcase` on Q15 of `docs/showcase/questions.md`. When both return: step 10's cards (the writer's fix, then the reviewer's re-read), taking Q15's answer into the fix.
- **Next, in order:** 10, 11 (the private preview, then the maintainer's judgment, step 12).
- **Waiting on:** nothing.
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
