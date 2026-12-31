# ferrum-view: questions for the consultant

Open questions only (`docs/workflow/README.md` §3). Ids are stable and never reused. Entries raised before the crate's specification starts are read at its S0.

## Q226. A selection the platform makes in an editable view without the focus is taken by cm6 in Chromium, with the focus, where design.md §4.11 says the core does nothing.
- **Found.**
  - docs/parity/ferrum-view/design.md §4.11, first rule of two: 'in an editable view without the focus it does nothing (:130)'.
  - S.unfocused 'the browser gives the focus' (F1998 to F2001 of fixtures/input.jsonl, linux and android): an editable view never focused, the page's selection set in its text (getSelection().setBaseAndExtent, op page.select); view.hasFocus is true at once, and one transaction selects 3..8 (user event select, no scroll). Chromium gives the focus to the editable element as the selection enters it, before cm6 reads the selection, so the condition mirrors/cm6/view/src/domchange.ts:130 finds the view focused.
  - S.unfocused 'the focus stays away' (F2002 to F2009): with the content blurred between the two (the op's unfocused argument), the condition holds and nothing is dispatched, with one range and with several.
  - In a view that is not editable the browser gives no focus and the selection is taken (F1992 to F1995).
- **Open because.** The section was written from the code of applyDOMChange, whose condition is as it says; which of the two a surface's select in an unfocused editable view stands for is in no decision, row or design section. design.md §4.4 (the focus at a press) is about presses.
- **Bears on it.**
  - Why cm6 has the condition: none found in a comment or in mirrors/cm6/view/CHANGELOG.md.
  - Observable: a screen reader, a long press or a system menu that selects text in an editor that does not have the focus. With the rule as written the person's selection is dropped and nothing says so; in cm6 on Chromium the editor takes the focus and the selection.
  - Deduction: the focus comes from the browser's own handling of a selection in an editable element, so it comes also when an assistive program sets the selection; not verified with one, nor on a device, nor in Firefox or Safari.
  - The runner's page always has the focus; a page whose window has none gives no focus to the element (deduction, not run).
- **Blocks.** The test of view.applyDOMChange.B1 for an unfocused editable view, and ViewInput::select's documentation (S6).
- **Raised by.** spec-auditor, 2026-12-31 (chunk question input-q45, item view.cm6.064).

## Q227. After "Select all" of a document that is not all drawn, cm6's head stands at the document's start, where design.md §4.11 names the document 0 to its length.
- **Found.**
  - mirrors/cm6/view/src/domchange.ts:51-61 (DOMChange.constructor): head = 0, anchor = view.state.doc.length, whichever way the browser's selection runs.
  - S.drawnEdges (F2048 to F2051, F2056, F2057 of fixtures/input.jsonl; view.applyDOMChange.B2): 300 lines, the drawn part's ends selected in either direction: anchor 2999, head 0.
  - S.all (F1976, F1977; view.applyDOMChange.B1): a document all drawn, selected 0 to its length as a browser's "Select all" does: anchor 0, head 29. So in cm6 the head's place after the same menu item turns on the length of the document.
- **Open because.** design.md §4.11, item "Select all", says the surface names 0 to the document's length and that no surface needs cm6's correction; it does not say which end is the anchor, and states no difference in the result.
- **Bears on it.**
  - Why cm6 does it: a browser cannot select the text outside the viewport (comment :47-50; CHANGELOG.md:905, :925); no comment says why the head is the start.
  - Observable: Shift with an arrow, or a second gesture, moves the head: from 0 in cm6 for a long document, from the document's end for a short one. The transaction has scrollIntoView false in both.
  - cm6's own command, selectAll (mirrors/cm6/commands/src/commands.ts:454-457), gives anchor 0 and head the document's length, with user event "select": the other way than the correction for a long document.
- **Blocks.** The test of a platform's "Select all" (S6); view.applyDOMChange.B2's disposition.
- **Raised by.** spec-auditor, 2026-12-31 (chunk question input-q46, item view.cm6.064).
