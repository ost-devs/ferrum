# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 12 of `docs/showcase/plan.md` (the maintainer's judgment).
- **Now:** nothing of the showcase runs: the preview is with the maintainer (`dev/maintainer/reports/showcase/ferrum-state-0.2.0.md`, the private artifact it links).
- **Next, in order:** step 12's round with what the maintainer asks, beside R15 of `docs/showcase/reviews/ferrum-state-0.2.0.md` and the two sentences of `docs/decisions/method.md` "2026-12-17 · Q18" item 2; then the end-of-version review as the plan says.
- **Waiting on:** the maintainer's judgment of the preview.
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
