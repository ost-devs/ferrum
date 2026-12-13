# Open questions about the method

Questions for the consultant about how the work runs (`docs/workflow/README.md` §7), in the shape of `CLAUDE.md` "Raising a question", ids `M<n>` (the next is M73). The orchestrator adds one when an observation calls the method into question or a stop-loss fires; the consultant removes it when it records the decision (`docs/decisions/method.md`).

## M72. A fact changed in a doc comment stays stated the old way in the crate's `src/README.md`, and only a verifier's reading finds it
- **Found.** 4099bc6 (implementer IA, Q200) made the Unicode version of the clusters the one the resolved `unicode-segmentation` carries, in `crates/ferrum-state/src/char.rs:1-5`, `:142-146`; `crates/ferrum-state/src/README.md:44` still says "UAX #29 at Unicode 17.0" as a fixed fact. The verifier VA found it (`docs/parity/ferrum-state/verification.md`, VA-3) by its card's point "the texts beside the code".
- **Open because.** `.claude/rules/writing.md` "Goals and claims" 4 keeps each crate's `src/README.md` as living documentation, one line per item; IA's card named the doc comment to change and not the README line beside it. No tool compares a README line with the doc comment of its item (`tools/README.md`), and the ledger holds earlier escapes of the class `living-file-drift` (a README stating a state the work had passed).
- **Bears on it.** The README is what a reader of the crate meets first; a stale line there states a fact the code no longer holds. Here the line is low in severity and was caught before a release. I did not measure how many README lines restate a doc comment's fact (a version, a unit, a bound) rather than describe the item.
- **Blocks.** Nothing now: batch B's implementer card fixes the line.
- **Raised by.** The orchestrator, 2026-12-13.

