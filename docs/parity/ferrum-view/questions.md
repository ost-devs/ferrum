# ferrum-view: questions for the consultant

Open questions only (`docs/workflow/README.md` §3). Ids are stable and never reused. Entries raised before the crate's specification starts are read at its S0.

## Q234. After a `setState` whose new heights could not be computed, the view keeps the old state with plugins that were already destroyed, and they go on receiving updates.
- **Found.**
  - `EditorView.setState` destroys every plugin before it makes the new view state (mirrors/cm6/view/src/editorview.ts:367-370). When a block widget's `estimatedHeight` throws in `new ViewState(this, newState)` (:369), the exception leaves with the old state, its heights and its drawing in place, and `this.plugins` still holds the destroyed instances (view.EditorView.setState.B7).
  - Fixtures F0636 to F0638 and F0640, F0642: each plugin's `destroy` ran once, and each later transaction calls `update` on the same destroyed instances; nothing makes them anew. The plugins' queued measure requests were dropped (:368).
- **Open because.** docs/parity/ferrum-view/design.md §1.3 ("A structure behind the state is made anew from it") says for this case "a panic in that computation leaves the old state and its drawing; the old plugins are destroyed, as in cm6", and for what is made anew later "The plugins are kept". Neither says what a view that kept its old state has for plugins after it: no plugin, the destroyed values called again, or values made again. No row of raw/decisions.jsonl or raw/improvements.jsonl was found on it by this run (searched for "old plugins" and "destroy").
- **Bears on it.**
  - A plugin's `destroy` ends what it holds (elements, listeners, timers: `PluginValue.destroy`); in cm6 the instance is then called with `update`; that its decorations, handlers and attributes stay in force is deduced from the facets of the old state, which still read it, not run.
  - No comment or CHANGELOG.md entry says this order is meant for the failing case (none found).
  - The other order of failure, a decoration function that throws while `setState` draws, leaves the new state with the new state's plugins (view.EditorView.setState.B6), so the question does not arise there.
  - Deduction, not run: the same holds for any function of the application that `new ViewState` calls and that throws.
- **Blocks.** What the implementation and its tests of `set_state` after a panic in the heights assert about the plugins; the comparison with F0636 to F0638, F0640 and F0642.
- **Raised by.** spec-auditor (S5, "what the design's readers found: input, view, layer, render"), 2027-01-01 (chunk question view-q18, item view.cm6.015).

## Q235. A view that becomes not editable by `setState` goes on taking typed text in cm6, where the design says cm6 detaches the text input.
- **Found.**
  - Fixtures F2197 and F2206: 'ka' composed in an editable view, `setState` with the same text and `EditorView.editable.of(false)`, then the steps 'kan' and 'kanj', the commit and a typed '!' each change the document ('one twokanji! three') (view.EditContextManager.update.B9).
  - `contentDOM.editContext` is set or taken away by `DOMObserver.update` alone, when an update changes `editable` (mirrors/cm6/view/src/domobserver.ts:480-481); `setState` makes no update (mirrors/cm6/view/src/editorview.ts:357-384), and the text update does not read `editable` (domobserver.ts:611).
- **Open because.** docs/parity/ferrum-view/design.md §4.3 (Q122) has the core ignore the protocol while `editable` is false "as cm6 detaches its `EditContext`". The fixtures show a case in which cm6 does not. They are the new evidence on a decided question: the rule's stated reason does not hold for `setState`, and the decision does not name the case.
- **Bears on it.**
  - On Android only, and here with the keyboard open: the focus and a running composition before `setState`.
  - An update that changes `phrases` and `editable` at once goes through `setState` as well (editorview.ts:300-301); deduced, not run.
  - Whether text typed after such a `setState` without a composition running is taken too was seen only after the composition's commit (the '!' of both fixtures).
- **Blocks.** The comparison of F2197 and F2206 with Ferrum's output.
- **Raised by.** spec-auditor (S5, "what the design's readers found: input, view, layer, render"), 2027-01-01 (chunk question input-q51, item view.cm6.055).

## Q236. The design has a measure asked for at each press and each paste; cm6 asks for none when an application's handler takes the event.
- **Found.**
  - With a handler of `mousedown`, or of `paste`, that returns true, no measure runs in the next two frames and the view keeps the old heights (F2238, F2247); without it a measure runs (F2235 to F2237, F2245, F2246) (view.EditorView.input.B10). A `keydown` an application's handler takes still asks for one (F2241).
  - The editor's `mousedown` and `paste` are handlers, run after the application's and not at all when one of those returns true (mirrors/cm6/view/src/input.ts:116-125, :617-618, :787-789); the key's reading runs in `InputState.keydown`, before every handler (:111, :184).
  - The Tab key while it moves the focus (`tabFocusMode`) returns before the reading, so it asks for none either (F2244, input.ts:151-152).
- **Open because.** docs/parity/ferrum-view/design.md §3.5 ("A measure after an event", Q128) says "at each pointer press, at each paste into a state that is not read-only, and at each key down whose key code is not 229", and that this is what cm6 does on every such event. It names neither the event an application's handler takes nor the Tab key, where cm6 does something else.
- **Bears on it.**
  - What is observable: a height the page changed behind the view's back is seen a frame after the event or not until something else asks for a measure.
  - A measure asked for with nothing changed has no other observable result in these fixtures.
  - For a primary press the measure runs inside the press, since the position under the pointer is read with a measure waiting (`readMeasured`, mirrors/cm6/view/src/editorview.ts:585-589): the press is placed by the new heights.
- **Blocks.** What the core does at a press or a paste an application's handler took, and at Tab in that mode: the comparison of F2238, F2244 and F2247.
- **Raised by.** spec-auditor (S5, "what the design's readers found: input, view, layer, render"), 2027-01-01 (chunk question input-q52, item view.cm6.001).

## Q237. A spelling correction writes into a view that is not editable, where the core ignores the rest of the platform's text.
- **Found.**
  - In cm6 on Android the correction is written and the event prevented with `EditorView.editable.of(false)` (F2212, and F2219 with an astral letter; `view.applyDOMChangeInner.B10`). On linux cm6's handler does nothing (F2226, F2231).
  - Under `docs/parity/ferrum-view/oracle/ferrum-page/cm6.patch` the correction is written in a view not editable on both: F2212 is unchanged, and F2226 and F2231 enter `oracle/ferrum-page/fixtures.jsonl` with the document changed. In a read-only state nothing is written (F2210, F2213, F2217, F2220, F2224, F2227, F2229, F2232).
- **Open because.** `docs/parity/ferrum-view/design.md` §4.3 (Q122) has the core ignore what the protocol delivers while `editable` is false and lists text updates, the start and end of a composition, format updates and character-bounds requests; it does not name the replacement of a range. `design.md` §4.8 and `view.cm6.055.d13` say what a read-only state does with it, and nothing of a view not editable.
- **Bears on it.**
  - `design.md` §4.3 also has the core tell the surface that text input is off, so whether a platform still offers a correction there is the platform's; not verified for any.
  - `mirrors/cm6/view/src/input.ts:965-975` tests neither `readOnly` nor `editable`.
  - A correction on linux has its effect in cm6 by the browser's default, which an event made by a program does not have; what a browser does with one in a `contenteditable="false"` element was not run.
- **Blocks.** The comparison of F2212, F2219, F2226 and F2231, and what `replace_text` does in such a view.
- **Raised by.** orchestrator, 2027-01-01.

## Q238. Sentences of S5 call 18 and of two rows say less, or other, than what the new fixtures record of cm6.
- **Found.**
  - `docs/decisions/ferrum-view.md` "2026-12-31 · S5 call 18 (1)" point 4, "In cm6 the next keys fail and are lost": so for a shorter or an empty document (F2191, F2195). With an equal or a longer one nothing fails, and the next step overwrites two letters of the new document (F2192, F2193; `view.EditContextManager.update.B9`). With `phrases` changed together with an insertion before the word, letters are overwritten and the composed word stays beside it (F2199, `view.EditContextManager.update.B10`).
  - The same entry, point 1, tells the case of a longer document. After a shorter one the drawing is wrong with no error (F0623, `view.EditorView.update.B20`), and a height function that throws then makes each later change throw in the heights (F0634, `view.EditorView.update.B21`).
  - The same entry, point 5, "cm6 on a desktop does not": the handler does nothing there; the browser's own default was not observed (`view.applyDOMChangeInner.B10`).
  - `raw/units.jsonl`, `TileBuilder.addInlineWidget`: its `reason` calls the widget buffers not ported, and the last sentence of `view.TileBuilder.addInlineWidget.render.B2` calls them disposed `DROP`; the core keeps them as leaves of no length (the row of `TileBuilder.flushBuffer`, its `kept`).
- **Open because.** The entries, and the `reason` of a unit, are the consultant's text.
- **Bears on it.** Under the patch the drawing is the text at the first step at which the function no longer throws, in every fixture of the list (F0622 to F0626, F0628 to F0631, F0633 to F0635, F0639, F0641), and a word composed while another document arrives goes on at the new cursor, or where it stood when the text is the same (F2191 to F2196, F2200 to F2205): the decided results hold in all these cases, so what is open is the text. No fixture that was on the list before changed.
- **Blocks.** Nothing of the code; the reader of the design in sets reads these rows.
- **Raised by.** orchestrator and spec-auditor, 2027-01-01.
