# Open questions about the method

Questions for the consultant about how the work runs (`docs/workflow/README.md` §7), in the shape of `CLAUDE.md` "Raising a question", ids `M<n>` (the next is M50). The orchestrator adds one when an observation calls the method into question or a stop-loss fires; the consultant removes it when it records the decision (`docs/decisions/method.md`).

## M49. A verifier of step 5 (g) can hold every line it judges until its last requests
- **Found.** C3 wrote all 43 of its lines at request 65 of 68 (`docs/workflow/learnings.md` W68); P3, cut by the usage limit, had written none and judged its rows again after the reset (ledger row `5 (g) P3`). C2, stopped at its line, had written 14 of 20, so what is kept depends on how each worker writes.
- **Open because.** `cards/verifier.md` "Step 5 (g)" asks for each line as its row is judged, and nothing checks it while a run runs: `conf_check round-check` reads the files at the end. `.claude/skills/ferrum-run/notes.md` keeps each assignment's rows appended as it goes for a run cut by the usage limit, without a means to see it.
- **Bears on it.** A stopped run's unjudged rows go to a fresh run (plan step 5 (g) "After the pilot"), so lines held in a worker's context are paid twice. Runs still to start: C2r, T1, T4, and (g′)'s verifier.
- **Blocks.** Nothing waits; it bears on the cards of the runs still to start.
- **Raised by.** The orchestrator, from the consultant's report, 2026-12-05.
