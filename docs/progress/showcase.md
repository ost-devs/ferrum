# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 10 of `docs/showcase/plan.md` (the fix after the review).
- **Now:** a `showcase-writer` run of step 10 at `effort` `medium` from section "Step 10, run S10" of `docs/showcase/cards/showcase-writer.md` (the Q15 labels, then R1 to R14 of `docs/showcase/reviews/ferrum-state-0.2.0.md`); when it returns, the guard and `check` on its commits, escape rows for the findings it fixed, the consultant on any question it raised, then the reviewer's re-read of the findings (step 10's second half).
- **Next, in order:** 11 (the private preview, then the maintainer's judgment, step 12).
- **Waiting on:** nothing.
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
