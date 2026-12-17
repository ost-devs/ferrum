# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 6 of `docs/showcase/plan.md` (the data run).
- **Now:** the data run into `docs/showcase/data/ferrum-state/0.2.0` (`--runs 2`, over two hours, alone on the machine; log `.scratch/showcase/step6.log`); when it returns, the same checks as the pilots on every output, then a commit with its `stamp.json`.
- **Next, in order:** 7 beside 8a; 8b, 9, 10, 11 (the private preview, then the maintainer's judgment, step 12).
- **Waiting on:** nothing.
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
