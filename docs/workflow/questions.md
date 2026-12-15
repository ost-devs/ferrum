# Open questions about the method

Questions for the consultant about how the work runs (`docs/workflow/README.md` §7), in the shape of `CLAUDE.md` "Raising a question", ids `M<n>` (the next is M95). The orchestrator adds one when an observation calls the method into question or a stop-loss fires; the consultant removes it when it records the decision (`docs/decisions/method.md`).

## M94. A gates run in the main tree names one commit while the tree it tests can change under it
- **Found.** `tools/gates.py` runs at HEAD in the repository root when no `--at` is given (`tools/gates.py` `Run.__init__`, `self.tree`), and its header names the commit HEAD was at when it started. cargo mutants copies the tree per job as the job starts (`.scratch/conformance/ferrum-state/gates/delta/step4a/mutation/mutants.out/debug.log`: copies at 0.5 s and 241 s, a third attempted at 2,469 s). At `ferrum-state` delta step 4a, the mutation gate started at 1684bfc (11:09) and ID2's merge changed `src/state.rs` in the same tree at 11:30 while the gate ran (`docs/workflow/learnings.md` W85).
- **Open because.** `docs/workflow/README.md` §5 "Gates runs" says a run goes "at HEAD, or at a commit in a tree of `tools/at_commit.py`", and nothing says whether the main tree may take merges while a gate runs there; the orchestrator's own merges are what moves it.
- **Bears on it.** Outcomes from a later copy would be of code the header does not name; `round`'s `<dir>@<rev>` (`tools/conf_check.py` `at_rev`) carries names from one commit, so a pass of mixed copies has no right `<rev>`. Here no outcome came from a later copy, and only a doc comment changed. A gates run of the mutation kind lasts 40 minutes to several hours, the same span in which workers' runs are merged.
- **Blocks.** Nothing now; every later mutation gate of steps 4a and 5.
- **Raised by.** The orchestrator, 2026-12-15.

