# ferrum-view: questions for the consultant

Open questions only (`docs/workflow/README.md` §3). Ids are stable and never reused. Entries raised before the crate's specification starts are read at its S0.

## Q231. Four patched outputs of `input` are outside what the plan expected of the new `cm6.patch`, and two of them hold an error cm6's own output does not
- **Found.** *Ferrum's cm6* was run on `input` with the patch of 0c359ed2 (`docs/parity/ferrum-view/plan.md`, *After Q226 to Q230* (i), and *The window's rule, checked* (ii)). F1956 to F1959, F2048 to F2051, F2056 and F2057 of `docs/parity/ferrum-view/fixtures/input.jsonl` differ as expected, and `docs/parity/ferrum-view/oracle/ferrum-page/window.py` prints no record that breaks a rule. Besides them:
  - F2058 and F2059 (`S.drawnEdges`, "from 0 to the drawn end, in a browser that is neither Chrome nor on iOS") leave the list: the selection is again the one named, anchor 0 and head 359, as in cm6's own output. Under the patch before, which gives every page Chrome's flags, it was anchor 2999 and head 0.
  - F1591 (`combo2`, android, an input handler that dispatches a stale transaction): three entries of `errors` in both outputs. cm6's second is "Invalid change range 1 to 5 (in doc of length 3)"; the patched one is the stale transaction's message, as the other two. The document ends as `XXX` and two line breaks, `XX` in cm6.
  - F1596 (`combo2`, linux, an input handler that throws): four entries "handler boom", three in cm6. The document stays `.` and a line break, and is empty in cm6.
- **Open because.** The plan names the fixtures expected to change and calls any other a question, and an `errors` entry that cm6's own output does not have.
- **Bears on it.** F2058 and F2059: `mirrors/cm6/view/src/domchange.ts:51-61`, which the patch takes out, is the only code that gave them another selection (deduction from the values; the section was not run alone). F1591: in cm6 the platform's copy is not taken back after the refused change, so the next offsets lie past the document's end (deduction from the message and `view.EditContextManager.revertPending.B3`). F1596: cm6 on linux reads typed text from the page, and Ferrum's cm6 receives it as text updates on every platform, each of which runs the handler (deduction). Both outputs of F1591 and F1596 were the same under the patch before that call.
- **Blocks.** The approval (S5 call 18).
- **Raised by.** orchestrator, 2026-12-31.
