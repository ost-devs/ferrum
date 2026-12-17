# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 5d of `docs/showcase/plan.md` (cm6's best way on each thread in parallel work), with the pilots of steps 5b and 5c.
- **Now:** step 5b's pilot into `.scratch/showcase/pilot-5b`; then step 5c's (`--only memory-ferrum,memory-cm6,clusters-ferrum,clusters-cm6`, into `.scratch/showcase/pilot-5c`). Beside them the consultant's call `question showcase` on Q11, Q12 and Q13 of `docs/showcase/questions.md`. When it returns: step 5d's card, its worker at `effort` `medium`.
- **Next, in order:** step 5d and its pilot; step 6 once it passes; 7 beside 8a; 8b, 9, 10, 11 (the private preview, then the maintainer's judgment, step 12).
- **Waiting on:** nothing.
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
