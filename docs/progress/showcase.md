# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 10 of `docs/showcase/plan.md` (the fix after the review).
- **Now:** step 10's second half, a `showcase-reviewer` run from section "Step 10, run R10" of `docs/showcase/cards/showcase-reviewer.md` (the findings read again); beside it the consultant's call `question showcase` on Q16 and Q17 of `docs/showcase/questions.md`, which step 11 waits on. A finding that still stands after the re-read is the plan's third round, a stop-loss.
- **Next, in order:** 11 (the private preview, then the maintainer's judgment, step 12).
- **Waiting on:** nothing.
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
