# Open questions about the method

Questions for the consultant about how the work runs (`docs/workflow/README.md` §7), in the shape of `CLAUDE.md` "Raising a question", ids `M<n>` (the next is M72). The orchestrator adds one when an observation calls the method into question or a stop-loss fires; the consultant removes it when it records the decision (`docs/decisions/method.md`).

## M71. A card states which tests fail at the worker's base by hand, and got it wrong twice in two cards
- **Found.** TA3's card (82e23cf) said both `.019` tests of TA2 fail until the code; one passes by design. IA's card (9a37101) said the only failures at its base were one written test and the replay; two more written tests (`written_state.rs`, TA2's for `.015` and `.003`) failed there. Each worker found it and went on. The two `escape` rows are the last two of class `card` in `docs/progress/ledger.jsonl`; the first was recorded `fix=cause` with nothing changed, and the defect came back.
- **Open because.** The orchestrator's skill item 3 says what data determine, a tool gives; `tools/card_check.py` checks a card's paths and its `.scratch/` names, not the claims it makes about a run. No tool or rule has the base's failing tests taken from a run when a card is written.
- **Bears on it.** A worker reads the list of expected failures to tell a failure its change causes from one that was there. A wrong list either sends it after a failure that is not its own, or, the other way, lets a failure it caused pass as expected (neither happened here: both workers checked). `cargo test -q -p <crate> --features __test --no-fail-fast` at the base gives the list in a few minutes; the replay's report gives its mismatches per improved row. Batch B has five rows, so its test-writer, implementer and verifier cards will each state a base again.
- **Blocks.** Nothing now; batch B's cards.
- **Raised by.** orchestrator, 2026-12-13.
