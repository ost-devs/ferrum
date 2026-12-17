# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 10 of `docs/showcase/plan.md` (the fix after the review).
- **Now:** step 10's third round under the stop-loss M102 (`docs/showcase/plan.md` step 10, item 2): a `showcase-writer` run at `effort` `medium` from section "Step 10, run S10b" of `docs/showcase/cards/showcase-writer.md` (Q16, Q17 and the findings that stand). When it returns: guard and `check`, then the last `showcase-reviewer` run (item 3, 80,000).
- **Next, in order:** 11 (the private preview, its message listing any finding the last reading leaves standing; then the maintainer's judgment, step 12).
- **Waiting on:** nothing.
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
