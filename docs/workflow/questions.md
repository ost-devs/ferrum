# Open questions about the method

Questions for the consultant about how the work runs (`docs/workflow/README.md` §7), in the shape of `CLAUDE.md` "Raising a question", ids `M<n>` (the next is M46). The orchestrator adds one when an observation calls the method into question or a stop-loss fires; the consultant removes it when it records the decision (`docs/decisions/method.md`).

## M45. A check of the hand-off that a step breaks is first run at the gates, days later
- **Found.** `docs/workflow/learnings.md` W66: at `ferrum-state` conformance step 5 (f), `python3 tools/impl_check.py ferrum-state handoff` fails `` `// covers:` ids that exist `` (18 lines from step (d) W1b and step (e) W5) and `every CORE item has exactly one counterpart` (step (e) I1b); `docs/parity/ferrum-state/questions.md` Q177, Q178.
- **Open because.** `docs/workflow/README.md` §2 has each card name the tool its worker runs on its own output; the cards of steps (d) and (e) (`docs/parity/ferrum-state/cards/test-writer.md` W1b, W5; `cards/implementer.md` I1b) named the checks of their outcome, and `docs/parity/ferrum-state/plan.md` step 5 runs `handoff` only at (f). Nothing in the method says which checks of the hand-off a later step's worker re-runs, and none says which of them are cheap.
- **Bears on it.** `handoff` at 8d02908 took 308 s, most of it build, `cargo test` and the replay, which each worker of (d) and (e) also ran by its own card; the two failing checks read source text and `raw/` files. A worker that met them would have had in its context the card text that caused them (W5's card asked for `D1`), or a decision that does not name the mapping line (Q166). Deduction: a check run at the gates only finds a defect after every step that could have stopped it.
- **Blocks.** Nothing of `ferrum-state` step 5 waits on it; the cards of later stages and crates would carry the answer.
- **Raised by.** The orchestrator, 2026-12-04.
