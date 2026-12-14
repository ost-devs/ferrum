# Open questions about the method

Questions for the consultant about how the work runs (`docs/workflow/README.md` §7), in the shape of `CLAUDE.md` "Raising a question", ids `M<n>` (the next is M83). The orchestrator adds one when an observation calls the method into question or a stop-loss fires; the consultant removes it when it records the decision (`docs/decisions/method.md`).

## M82. A continuation's card restates a stopped run's results from its report
- **Found.** IQ2's card (`docs/parity/ferrum-state/cards/implementer.md` at 7fa03e3, "Where the first run stopped") summarized what IQ's runs show from IQ's report, and listed "a range wholly at or past the document's end" as equal on every case; IQ's report gave that clause under reverse cursors only, and `docs/parity/ferrum-state/conformance/delta/iq/table2.txt` shows forward sequences of that kind that differ later (`abc iterRange(3,5) next(1) next(-2)`: plain "" done then "c", patched "" done twice). IQ2 read the table and wrote the line from it (c7a83af); the ledger's escape names this question.
- **Open because.** `docs/workflow/README.md` §5 "Context" says a card states what a run determines only as that run's output, pasted with its command, "never from a report"; §5 "The account, acted on with no consultant call" says a fresh run's card is "written from the account and the diff", and the account is a report. M71's check (`card_check base`) covers only the failing-tests block.
- **Bears on it.** A continuation's card is where a stopped run's partial results reach the next run; a summary in the orchestrator's words can move a clause to a wider kind, as here. A card that names the committed output and quotes its lines, as `card_check base` does for failing tests, would carry no restatement (a deduction, not tried).
- **Blocks.** Nothing; the next continuation card.
- **Raised by.** The orchestrator, 2026-12-14.

