# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 3 of `docs/showcase/plan.md` (the pilot runners: opening, typing, memory, G8).
- **Now:** step 3 is stopped (the stop-loss, M100 of `docs/workflow/questions.md`); the consultant's call on M100 and Q6 of `docs/showcase/questions.md`. Both runs' files stay uncommitted in the working tree under `docs/showcase/bench/ferrum-state/` until it decides; their accounts are `.scratch/showcase/step3-account.md` and `.scratch/showcase/step3c-account.md`.
- **Next, in order:** what the consultant decides for step 3's remaining items; step 4 (the consultant's checkpoint, `question showcase`); steps 5a, 5b, 6; 7 beside 8a; 8b, 9, 10, 11 (the private preview, then the maintainer's judgment, step 12).
- **Waiting on:** the consultant (M100, Q6).
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
