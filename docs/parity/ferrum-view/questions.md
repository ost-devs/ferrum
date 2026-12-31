# ferrum-view: questions for the consultant

Open questions only (`docs/workflow/README.md` §3). Ids are stable and never reused. Entries raised before the crate's specification starts are read at its S0.

## Q219. A text typed over a selection that starts before the window leaves the cursor far from the typed text.
- **Found.**
  - mirrors/cm6/view/src/domobserver.ts:593 (EditContextManager.constructor, handlers.textupdate) extends the replaced range to an anchor that lies before the window; :613-614 translates the update's selection by the window's start as it was, without that extension.
  - F1849, F1850 (A.before 'over the selection'): 2000..15000 selected in 29999 units, 'q' typed: the document has 'q' at 2000..2001 and the cursor is at 5001. F0958 and F0960 (T.windowAnchorBefore, trusted input): where that position is past the shorter document, the range is mapped instead and 'q' is left selected.
  - An anchor after the window (A.after) has no such effect: the cursor is after the typed text.
- **Open because.** Behaviors view.EditContextManager.constructor.B16 and B17 state it; raw/decisions.jsonl, raw/improvements.jsonl and docs/parity/ferrum-view/questions.md have no row on it, and no comment or CHANGELOG.md entry says it is meant.
- **Bears on it.**
  - Observable for a person who selects more than 10000 units backward to forward (select from far above, Shift-click below) and types: the next key types 3000 units further down, or replaces the first one.
  - On cm6's own path on a desktop the cursor comes from the page's selection, not from this translation (deduction from the code: the window is used on Android alone, :87); Ferrum has this path on every platform (docs/parity/ferrum-view/design.md §4.8).
  - Not verified: which offset a native text service gives after such a replacement; it knows only the window's copy, so the same one (deduction).
- **Blocks.** The code of the text update's selection (S6), and what conformance compares F0958, F0960 and the A.before fixtures with.
- **Raised by.** spec-auditor, 2026-12-31 (chunk question input-q39, item view.cm6.055).

## Q220. cm6's window is measured in UTF-16 units and may start or end between the two units of a character; docs/parity/ferrum-view/design.md §4.8 counts its margins in Ferrum positions, and no position of a Ferrum document lies inside a character.
- **Found.**
  - mirrors/cm6/view/src/domobserver.ts:735-736 (resetRange) takes head - 10000 and head + 10000 as they are. F1734, F1735 and F1736, F1737: the window's text starts with U+DC00 alone, or ends with U+D835 alone; also F1743, F1744, F1773, F1774, F1775, F1776, F1777, F1778.
  - The recorded window, its text's length, the offsets of every updateText and updateSelection, and the moment the window is written anew (500 units, 30000 units) are all cm6's units. With margins of 10000 bytes the window of the astral variant of W.start (12 bytes a line of ten units) starts and ends elsewhere, and so does every offset after it.
  - Ascii variants give the same numbers in both units.
- **Open because.** design.md §4.8 gives the unit of the margins (D1) and of the offsets (UTF-16) but not the end when head - 10000 falls inside a character, and design.md §4.7 has no item on fixtures whose window differs for the unit alone. raw/decisions.jsonl has no row on either.
- **Bears on it.**
  - Observable for the platform's input method: the text it can read around the cursor (a third of cm6's for Chinese, half for Greek or Cyrillic).
  - Observable in conformance: the astral variants of sections W, S, E, P, A, T and C of docs/parity/ferrum-view/oracle/cm6/input/gen-fix-5.ts whose document is long.
  - Where the count decides what is measured, cm6's other lengths of the input code count UTF-16 units (design.md §4.10, Q115, Q116).
  - A window's text with half a character is no Rust `str` (deduction).
- **Blocks.** The window's code (S6) and how the replayer compares the fixtures of long non-ASCII documents.
- **Raised by.** spec-auditor, 2026-12-31 (chunk question input-q40, item view.cm6.055).

## Q221. When the editor alters what was typed and also changes the text before it, the take-back of the typed text removes other units, and the platform's copy of the window stays different from the document.
- **Found.**
  - mirrors/cm6/view/src/domobserver.ts:745-751 (revertPending) translates pending.from, a position of the document before the transaction, after the earlier changes of the same transaction were written to the platform's text or moved the window (:694, :711).
  - F1828, F1846 (P.brackets 'a cursor before'): 'hello world', cursors at 2 and 5, main 5, '(' typed, a handler that inserts '()' at every cursor and returns true: the document is 'he()llo() world', the platform's text 'he()lo(() world'. One key later: 'he(x))ox((x)) world' for 'he(x))llo(x)) world'.
  - F1820, F1838 (a transaction filter that puts another change before), F1811, F1812 (that change before the window), F1830, F1848 (the document written anew in the same update hides it).
  - Nothing compares the two texts afterwards; they agree again when the window is next written anew (the head within 500 units of an end that is not the document's, a change across an end, the end of a drifted composition).
- **Open because.** Behavior view.EditContextManager.revertPending.B2 states it. No decision, improvement or question names it; mirrors/cm6/view/CHANGELOG.md:747 fixed a neighbouring case (transactions for typed text that are cancelled).
- **Bears on it.**
  - A consumer does it: mirrors/cm6/autocomplete/src/closebrackets.ts:77-87 (inputHandler, insertBracket) inserts a pair at every cursor and returns true, so a bracket typed with several cursors, the main one not the first, meets it (deduction from its code; the fixture's handler does the same).
  - Observable for the person editing: the platform names offsets in its copy, so a later correction, a word replaced by the keyboard or a composition over existing text lands on other letters of the document (deduction; not run beyond the next key).
  - cm6 has this path on Android alone (:87); Ferrum has it on every platform (docs/parity/ferrum-view/design.md §4.8).
- **Blocks.** The code of the take-back (S6) and the outputs P.brackets, P.instead and P.prefix are compared with.
- **Raised by.** spec-auditor, 2026-12-31 (chunk question input-q41, item view.cm6.055).

## Q222. With one cursor too, a composed text is written at a wrong place when a change that did not drift the composition came before the one that did.
- **Found.**
  - mirrors/cm6/view/src/domobserver.ts:588-589 records the composition's start; :717-722 moves it through changes only from the drift on. view.imp.099 (raw/improvements.jsonl) names one such change, the composition's own copy at another cursor.
  - F1889, F1890 (C.stale, trusted compositions, one cursor): 'ka' composed at 15000; a program inserts 'ZZZ' at 100, before the window (the window shifts, no drift), then 'YY' at 16000 (drift): the next step 'kan' replaces 15000..15002, three units before the composed text, which the document keeps beside it; the two characters replaced were the note's.
  - view.EditContextManager.update.B3 lists the changes that leave the composition undrifted and uncounted: before the window, touching the main selection, of user event input.type.
  - The case of view.imp.099 itself is F1897, F1904 (C.twoElsewhere).
- **Open because.** view.imp.099 is a candidate for several cursors, on this run's report; its title, `cm6` and `better` do not cover one cursor, and docs/parity/ferrum-view/design.md §4.8 ("The marked text moves with its text") speaks of window text replaced before the marked text, not of a change before the window.
- **Bears on it.**
  - Observable for a person composing in a note of more than 10000 units before the cursor while another person or a program edits its beginning, then a place nearer: letters of the note are overwritten.
  - The patched cm6 (docs/parity/ferrum-view/oracle/ferrum-page/cm6.patch) moves its own count only for text replaced inside the window (its lines at applyEdits); under it C.stale gives cm6's output unchanged (tools/oracle_patch.py ferrum-view differ on chunk input).
  - Not verified: how often a drift follows such a change in use.
- **Blocks.** The consultant's word on view.imp.099 (S5 call 18), and what C.stale is compared with.
- **Raised by.** spec-auditor, 2026-12-31 (chunk question input-q42, item view.cm6.055).

## Q223. An offset the platform names during a drifted composition may translate to a position outside the document: the update throws, its text is lost, and the change it announced stays pending.
- **Found.**
  - mirrors/cm6/view/src/domobserver.ts:769-771 (toEditorPos) clips the offset, not the translated position. F1900, F1907 (C.wordStart): 'one', 'k' composed at its end, a program deletes 'on', the keyboard then replaces the whole word from offset 0, as a keyboard that takes a word into the composition does: the change starts at -2 and dispatch throws RangeError "Invalid change range -2 to 0 (in doc of length 17)"; the document stays 'ek'.
  - After it pendingContextChange is still set (ec.read pending true), after the compositionend too: the next update takes it for an unanswered change of the platform's and reverts it (:692-695, :711), unless a text update replaces it first. The same is left by the throw of R.separator 'one break, up to the end' (F1911, F1914), which raw/decisions.jsonl view.cm6.055.d7 removes for its own cause.
  - mirrors/cm6/view/CHANGELOG.md:623: 'Work around another crash caused by incorrect composition positions reported by EditContext' (another place).
- **Open because.** D1 has no negative position, so the translation has no form for the result; design.md §4.8 gives an Err for an offset inside a surrogate pair and a clip for one past the window's end, not for this. design.md §1 (D13) says what the view holds after a panic, not what the window's pending change is.
- **Bears on it.**
  - Observable for the person composing: the word typed is lost and the platform shows it (its copy has it) until the composition ends.
  - The caller is the surface, which cannot test for it first: the offset is valid in the window's text it holds.
  - Not verified: which keyboards widen a composition to the left on their own (deduction from Android's setComposingRegion).
- **Blocks.** The code of toEditorPos and the error contract of the protocol's text update (S6).
- **Raised by.** spec-auditor, 2026-12-31 (chunk question input-q43, item view.cm6.055).

## Q224. When the editor refuses a selection the platform's input method made, the platform keeps it, and the two cursors differ without a report.
- **Found.**
  - mirrors/cm6/view/src/domobserver.ts:599-601 (EditContextManager.constructor, handlers.textupdate): a text update that changes no text dispatches its selection and returns, without the comparison :618-621 makes after a refused change of text (revertPending, setSelection); :726 (update) sends the selection only when the update changed the document, set a selection, or began with a platform's change pending.
  - F1920, F1921, F1922, F1923 (S.refused): a transaction filter that drops the platform's selection: cursor at 5 in the state, 2 in the platform's copy, also after an empty transaction; 'q' typed next goes to 2, the platform's caret.
- **Open because.** Behavior view.EditContextManager.update.B7 states it. No comment or mirrors/cm6/view/CHANGELOG.md entry read by this run names it, and docs/parity/ferrum-view/design.md §4.8 orders cm6's moments and values without this case.
- **Bears on it.**
  - Observable for the person editing where an extension keeps the cursor out of a range by dropping the transaction: the drawn cursor and the place where the next text goes differ. A filter that gives another selection instead sets one, so it is sent (deduction from :726 and ViewUpdate.selectionSet, mirrors/cm6/view/src/extension.ts:515).
  - A refused change of text is taken back in the same handler (P.refused, view.EditContextManager.constructor.B12), so the editor does keep the two equal there.
  - On cm6's own path the window is used on Android alone (:87); Ferrum has it on every platform (docs/parity/ferrum-view/design.md §4.8).
  - Not verified: which native input methods move the caret by themselves, without a key the editor handles.
- **Blocks.** The code of the update's selection (S6) and what the S.refused fixtures are compared with.
- **Raised by.** spec-auditor, 2026-12-31 (chunk question input-q44, item view.cm6.055).
