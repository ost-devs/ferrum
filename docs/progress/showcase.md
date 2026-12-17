# showcase: progress

Where the work is, and nothing else (`docs/workflow/README.md` §5 "State"): what runs and what remains, never what finished. What each finished run cost and found: its `step` row in `python3 tools/ledger.py report showcase`; why: `docs/decisions/method.md`. How the showcase is built: `docs/showcase/plan.md`.

- **Stage:** first version, `ferrum-state` 0.2.0, step 6 of `docs/showcase/plan.md` (the data run), after step 5d's pilot.
- **Now:** step 5d's pilot into `.scratch/showcase/pilot-5d` (memory figures above zero, `compare.json`'s counts, `found_ok`, `typed_doc_ok`, `replica_ok`); when it passes, step 6 as the plan writes it: the notes pre-check, then the run with `run_in_background`, alone on the machine (over two hours).
- **Next, in order:** 7 beside 8a; 8b, 9, 10, 11 (the private preview, then the maintainer's judgment, step 12).
- **Waiting on:** nothing.
- **Read before acting:** `docs/showcase/README.md`; `docs/showcase/plan.md`; `docs/showcase/questions.md`.
- **Set up a session:** `python3 .claude/skills/mirrors/fetch_mirrors.py` if `mirrors/cm6/` is missing; the Rust of every check is the one `rust-toolchain.toml` pins; `/usr/bin/chromium` for `shots`.
