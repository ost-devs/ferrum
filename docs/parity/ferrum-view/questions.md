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

## Q228. The reason of EditorView.scaleX in raw/units.jsonl still says that the scale is the surface's answer and that getScale is disposed DROP.
- **Found.**
  - raw/units.jsonl, mirrors/cm6/view/src/editorview.ts:638 (EditorView.scaleX): "the surface's answer (D4). cm6 measures it from a CSS transform (`getScale`, disposed DROP in `dom.ts`)".
  - raw/units.jsonl, mirrors/cm6/view/src/dom.ts:126 (getScale): CONTRACT in chunk heights since the interval review; the core computes the scale from the content's rectangle and layout size (docs/parity/ferrum-view/design.md §3.2, question 1; view.getScale.B1, fixtures F0946 to F0955).
- **Open because.** docs/decisions/ferrum-view.md "2026-12-31 · Between S5 calls 17 and 18 (5)" ordered the change of the six units and of the reason of DOMObserver.constructor; the card says that no other disposition or reason is the run's.
- **Bears on it.**
  - A reader of the row alone would have the surface give a scale, and the two snapping rules would be in neither place.
  - The behaviors that said the same are corrected (view.EditorView.scaleX.B1, view.ViewState.measure.B21).
- **Blocks.** Nothing; the text of one reason.
- **Raised by.** spec-auditor (What a surface reports), 2026-12-31 (chunk question heights-q19, item view.cm6.021).

## Q229. No contracts row of chunk input asks for a scroll, a resize or a printing, and the join wants one for DOMObserver.onScroll, onResize and onPrint now that they are in scope.
- **Found.**
  - raw/units.jsonl: DOMObserver.onScroll (mirrors/cm6/view/src/domobserver.ts:144), onResize (:154) and onPrint (:161) are CONTRACT in chunk input; onResize and onPrint ask the platform's one-shot timer (:155, :165), onScroll reads the DOM's pending records through DOMObserver.pendingRecords and flush (:145).
  - tools/chunk_checks.py ferrum-view input failed before the row was changed: three units that reach the platform named by no contracts row of their chunk, and two reaches through code in no chunk's scope in no `via`.
  - The row that asks for these reports whole is that of view.cm6.001, chunk view (row 1 of its chunk); it names view.EditorView.input.B1 to B9.
  - What was written: the three units, and the two `via` entries, stand in row contracts:input:1 (view.cm6.053, event delivery), whose question, logic and `corrected` say so.
- **Open because.** The card's rule for raw/contracts.jsonl is never to add, remove or move a row (S4 item 3's outcomes name rows by their place), and no rule says which row takes a unit that comes into a chunk's scope afterwards. The form was chosen so that the check passes.
- **Bears on it.**
  - contracts:input:1 was about DOM events that the handlers' table takes; it now also holds three reports that are not events of that table (the scroll alone ends in InputState.runHandlers).
  - Whoever reads the outcomes or the coverage of contracts:input:1 reads them for the event question alone: they were made before the three units came in.
  - Deduction: a new row written after the last row of chunk input would change no key contracts:input:<n> in use.
- **Blocks.** Nothing of this run; the interval review's edit of the contracts before Design facts.
- **Raised by.** spec-auditor (What a surface reports), 2026-12-31 (chunk question input-q47, item view.cm6.001).

## Q230. Four rules of design.md §3.2, "What the surface reports without being asked", are wider or narrower than what cm6 does in the runs of What a surface reports.
- **Found.**
  - "The last update with transactions": only a transaction that makes DocView draw something again starts the 75 ms; a selection-only or an empty transaction does not (F2080 to F2083 of fixtures/input.jsonl), and a new view and setState do (F2086 to F2090); view.EditorView.input.B1.
  - With a text window for the input method, a scroll also asks for that window's measure request, which brings a measure at the next frame even with the content out of the window (F2151 to F2154, view.EditorView.input.B9; mirrors/cm6/view/src/domobserver.ts:146). design.md §3.2 does not name it; design.md §4.8 has the core keep that window on every platform.
  - Before the first report that the content meets the window, a scroll runs the scroll handlers and measures nothing (F2123).
  - Content that leaves the window with no scroll keeps the view's in_view true until some measure (F2126; view.EditorView.input.B5). After a printing that ends while the editor is out of the window, the whole document stays drawn until the editor is back in it (F2142, F2147; view.EditorView.input.B8).
- **Open because.** The behaviors state what cm6 does and design.md §3.2 states the core's rule in other words; the run writes no design, and which text holds is in no decision.
- **Bears on it.**
  - The implementer writes the core's reports from design.md §3.2 (docs/parity/ferrum-view/plan.md, Implementation).
  - A gap in view and the content coming into the window in one frame: the browser gives the two reports in either order, and one program gave two results; no fixture records it, view.EditorView.input.B6 states both from the code.
- **Blocks.** The approval (S5 call 18) and Design facts, whose sample may draw design.md §3.2.
- **Raised by.** orchestrator, from the report of What a surface reports, 2026-12-31 (chunk question input-q48, item view.cm6.001).
