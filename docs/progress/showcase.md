# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 8b of `docs/showcase/plan.md` (all measurements, the selector, the costs).
- **Now:** a `showcase-writer` run of step 8b at `effort` `medium` from section "Step 8b, run S8b" of `docs/showcase/cards/showcase-writer.md`; when it returns, `guard.py paths showcase-writer --commit <rev> --tree` on each commit, `check` with `--data docs/showcase` and `shots` run again, its section out of the card; then step 9's reviewer on the page at 8b's commit with its screenshots.
- **Next, in order:** 9, 10, 11 (the private preview, then the maintainer's judgment, step 12).
- **Waiting on:** nothing.
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
