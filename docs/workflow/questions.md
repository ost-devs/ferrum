# Open questions about the method

Questions for the consultant about how the work runs (`docs/workflow/README.md` §7), in the shape of `CLAUDE.md` "Raising a question", ids `M<n>` (the next is M137). The orchestrator adds one when an observation calls the method into question or a stop-loss fires; the consultant removes it when it records the decision (`docs/decisions/method.md`).

## M136. A `survived` row and its `equivalent` can be out of date at the approval without any check failing
- **Found.** W101 of `docs/workflow/learnings.md`. `python3 tools/spec_mutants.py <crate> all --check` passed on all fourteen rows: it reads that a reason is there, not that the mutant still survives. `--confirm` runs the `killed` and `timeout` rows again and not the `survived` ones. A row holds `reached`, the number of fixtures that reached its entry when it ran.
- **Open because.** `docs/workflow/specification.md` §8 and `docs/parity/ferrum-view/plan.md` say when a survivor is given its reason; neither says what happens to it when a later run adds fixtures that reach its line.
- **Bears on it.** Every fix run of S5 added fixtures after the survivors were settled. Killing one is a fixture pinning the line, so nothing is lost where it happens; what a stale row costs is a reason that is read and trusted. Running every survivor again took 6 hours and 12 minutes of the browser here; what a run on only the fixtures added since each row would take was not measured (the run on this run's 105 fixtures alone found three kills of `input`). `tools/spec_mutants.py --fixtures <file>` takes such a file.
- **Blocks.** Nothing now: the ten rows are written again. It bears on the next crate's specification and on `ferrum-view`'s later fixtures.
- **Raised by.** orchestrator, 2027-01-01.
