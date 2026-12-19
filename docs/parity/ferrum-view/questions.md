# ferrum-view: questions for the consultant

Open questions only (`docs/workflow/README.md` §3). Ids are stable and never reused. Entries raised before the crate's specification starts are read at its S0.

## Q1. Two @codemirror/view call sites pass values to EditorSelection constructors that do not match the parameters' meaning

- **Found.** Item `state.cm6.075`.
  - mirrors/cm6/view/src/input.ts:623 (basicMouseSelection.get) calls `EditorSelection.range(from, to, range.assoc)`; the third parameter of EditorSelection.range is goalColumn (mirrors/cm6/state/src/selection.ts:208). `range` comes from rangeForClick (input.ts:582-594): a cursor with assoc -1 or 1 for a single click, an undirectional range (assoc 0) for double and triple clicks. So a mouse-drag selection that spans two click positions stores goalColumn -1, 0 or 1 (fixtures F0506, F0507 show range(1, 4, 1) and range(1, 4, -1) storing them).
  - mirrors/cm6/view/src/cursor.ts:164-169 (skipAtomsForSelection) computes the skipped `from` and `to` but for an undirectional range builds `EditorSelection.undirectionalRange(range.from, range.to)`, the original ends.
  - SelectionRange.eq compares goalColumn (mirrors/cm6/state/src/selection.ts:93; CHANGELOG 6.5.4); view moveVertically uses `start.goalColumn` as the pixel goal when it is not null (mirrors/cm6/view/src/cursor.ts:115-119).
- **Open because.** These are consumer facts in @codemirror/view, not in the state package; state's items behave as recorded. Nothing in cm6 (comment, test, changelog) says these arguments are intended, and no decision in force says whether Ferrum's view port reproduces apparent consumer mistakes.
- **Bears on it.**
  - Deduction, not run (needs layout): after a mouse drag, Shift+ArrowDown/Up extends from a goal of -1, 0 or 1 pixels instead of the head's x coordinate; EditorSelection.eq treats the drag selection as different from the same range built without a goal column.
  - Deduction, not run: atomic ranges are not skipped for undirectional ranges (double/triple-click and drag selections) because the rebuilt range has the original ends.
  - For ferrum-state these only widen the domain of goalColumn (small integers) recorded in state.SelectionRange.goalColumn.B1 and state.EditorSelection^range.B4.
- **Blocks.** The ferrum-view port of basicMouseSelection and skipAtomsForSelection; nothing in ferrum-state S2.
- **Raised by.** spec-auditor (chunk change, S2), 2026-11-09 (as `change-s2-q3`).
- **Moved.** From `docs/parity/ferrum-state/questions.md` (Q28) by the consultant, 2026-11-13: the facts are about `@codemirror/view` call sites; `ferrum-state` records the domain of `goalColumn` they show (`docs/parity/ferrum-state/raw/decisions.jsonl`, `state.cm6.074.d1`).

## Q2. cm6 comparison methods that users override on view types have no decided Rust form
- **Found.** `WidgetType.eq` defaults to `false` and is compared through the `@internal` `WidgetType.compare`, which checks identity and the constructor first (`mirrors/cm6/view/src/decoration.ts:117`, `:127`); `GutterMarker.eq` defaults to `false` (`mirrors/cm6/view/src/gutter.ts:19`); `LayerMarker.eq` is a required interface member (`mirrors/cm6/view/src/layer.ts:21`); `Decoration.eq` is abstract (`decoration.ts:222`).
- **Open because.** `.claude/rules/rust-naming-decisions.md` N10 covers an overridable `eq` on a value type used as a generic parameter (`RangeValue`), not one on a type used as a trait object, where `PartialEq` cannot be a supertrait.
- **Bears on it.** `Decoration` is the `RangeValue` of the view's range sets, so its equality is what `RangeSet::compare` calls. Separately, the built-in facets of this crate need ids in cm6's definition order after `ferrum-state`'s (`docs/parity/ferrum-state/raw/decisions.jsonl`, `state.cm6.036.d2`).
- **Blocks.** The design of `ferrum-view` (S5).
- **Raised by.** The consultant, from Q6 of `ferrum-state`, 2026-11-13.

## Q3. Contracts of `ferrum-state` that its design left to `ferrum-view`
- **Found.** Points where `ferrum-state`'s design stops at the boundary and names `ferrum-view` (or the facade) as where they are settled:
  - field values, facet inputs and facet outputs are `PartialEq`, and `RangeSet<T>` is not, so a field or facet that holds a decoration set has no form yet (`docs/parity/ferrum-state/design.md` §3);
  - a function given as a facet input is a `ByAddress<T>`; whether the view's function-valued facets (about fifteen) are written often enough to want a shorter constructor (`docs/decisions/ferrum-state.md`, "The skeleton approved with changes", Q63, "Reopens");
  - an effect's or annotation's value is read only through the type that made it (`effect.value(&ty)`); ported view code that must read one without its type reopens Q64 (same entry);
  - through a base reference (`Deref` of a subclass) Rust calls the base's `map_desc` and `to_json`, cm6 the override (Q65, same entry; `design.md` §3);
  - the view-receiving `Command` of D5 (`.claude/rules/decisions.md` D5; `ferrum-foundation.md` §6 D5);
  - modules are public beside the flat exports, two paths per item, decided with the facade (same entry, "Raised by me");
  - the candidates `state.imp.009` (calls that take a position from outside the program, without a panic) and `state.imp.011` (short forms of calls whose cm6 defaults are the common case), whose `when` is this crate's specification or later (`docs/parity/ferrum-state/raw/improvements.jsonl`);
  - D13 as amended on 2026-11-24 (Q128 of `ferrum-state`): where `@codemirror/view` catches exceptions of extension code (`logException`, `mirrors/cm6/view/src/extension.ts:91`; its callers at `extension.ts:238`, `:249`, `:261`, `input.ts:235`, `editorview.ts:336`, `:408`, `:460`, `:478`, `docview.ts:527`, `tooltip.ts:712`) Ferrum catches the panic, and what state the view keeps when a panic escapes an entry point of an event; an application built with `panic = "abort"` gets neither, which the facade's documentation must say.
  - Two failures end the process even where Ferrum catches, as shown by runs under rustc 1.100.1 on 2026-12-16 (each probe wrapped its failure in `catch_unwind`): a destructor that panics while an earlier panic unwinds ("panic in a destructor during cleanup … aborting", exit 134), and an allocation that fails ("memory allocation of 2147483648 bytes failed", exit 134, under `ulimit -v 300000`). No rule in `.claude/rules/` says a destructor must not panic; `ferrum-state` has three `Drop` impls in its sources (`rangeset.rs:545`, `:1251`, `transaction.rs:728`, the last a guard that runs while a panic unwinds), not checked for a path that panics. With these and a stack overflow (D11 (a), `docs/decisions/foundation.md` "D11 (a) widened to an exhausted stack"), the person editing is protected only by what the application saves on its own, which the facade's documentation must say beside the sentence on `panic = "abort"`.
- **Open because.** Each was left to the crate whose callers decide it; none is decided.
- **Bears on it.** Each is read against how `@codemirror/view`'s code calls `@codemirror/state` (`docs/parity/ferrum-state/raw/xc.jsonl`, 184 rows for this crate). A change to `ferrum-state`'s API that one of them needs follows `docs/workflow/README.md` §4 "The public API during the foundation".
- **Blocks.** The design of `ferrum-view` (S5); the skeleton approval of `ferrum-view`.
- **Raised by.** The consultant, from Q121 and Q128 of `ferrum-state`, 2026-11-24; the failures that end the process, the consultant at the maintainer's question, 2026-12-16.

## Q4. An exception thrown by an update listener is logged when update calls it but escapes when measure calls it, so callers of layout queries can receive it.
- **Found.**
  - mirrors/cm6/view/src/editorview.ts:338-341 (EditorView.update): each listener is called in try/catch and an exception goes to logException(state, e, 'update listener').
  - mirrors/cm6/view/src/editorview.ts:523-524 (EditorView.measure): after the loop, `for (let listener of this.state.facet(updateListener)) listener(updated)` with no try/catch; a throwing listener stops the remaining listeners and propagates out of measure.
  - mirrors/cm6/view/src/editorview.ts:585-589 (EditorView.readMeasured): runs measure(false) synchronously when a measure is scheduled; called by elementAtHeight (:647), lineBlockAtHeight (:656), posAtCoords (:765), posAndSideAtCoords (:779), coordsAtPos (:789), coordsForChar (:814), textDirectionAt (:842).
  - mirrors/cm6/view/CHANGELOG.md:977 (6.22.0): 'Exceptions raised by update listeners are now routed to the configured exception sink, if any.'
- **Open because.** cm6's code is explicit for each site, and the two sites differ; the CHANGELOG entry states the routing as the behavior without naming the measure site. No test in mirrors/cm6/view/test uses updateListener or exceptionSink (grep). No decision in .claude/rules/decisions.md or docs/decisions covers exception routing in the view.
- **Bears on it.**
  - Observable in cm6: a listener throwing in a measure cycle reached from requestAnimationFrame surfaces as an uncaught error in the window (deduction from the call at :599: the callback has no handler); reached through readMeasured, it is thrown from posAtCoords, coordsAtPos and the other queries listed, to the caller (the commands in mirrors/cm6/commands/src/commands.ts that call coordsAtPos and moveVertically, cursorByPage at :243 among them).
  - After the throw, measure's finally has already set Idle and measureScheduled = -1 (:518-521), so the view stays usable; listeners after the throwing one miss that update.
  - The same listener throwing from an update (dispatch) is reported to EditorView.exceptionSink (view.cm6.061) and the others still run.
  - Why cm6 differs: no code comment at either site; the 6.22.0 entry shows the routing was added later, at update only (deduction from the structure; not verified in history, which the mirror does not include).
- **Blocks.** The S1 disposition of view.cm6.062 and the error contract of the view's update and measure steps in the crate's design.
- **Raised by.** spec-auditor, 2026-12-19 (as `F1.Q1`, item `view.cm6.062`)

## Q5. The line length above which bidiSpans stops computing bidi order is counted in UTF-16 code units, and Ferrum positions count UTF-8 bytes.
- **Found.**
  - mirrors/cm6/view/src/editorview.ts:1256-1257: `// Maximum line length for which we compute accurate bidi info` / `const MaxBidiLine = 4096`.
  - mirrors/cm6/view/src/editorview.ts:859 (EditorView.bidiSpans): `if (line.length > MaxBidiLine) return trivialOrder(line.length)`; line.length is the line's UTF-16 length in @codemirror/state.
  - mirrors/cm6/view/src/bidi.ts:406-408 (trivialOrder): one BidiSpan(0, length, 0), level 0 (LTR) even when the editor or line direction is RTL.
  - .claude/rules/decisions.md D1: positions count UTF-8 bytes.
- **Open because.** cm6 fixes the limit in its own unit; D1 changes the unit of line.length in Ferrum, and no decision says whether thresholds expressed as lengths keep cm6's UTF-16 count or take Ferrum's byte count. The specification rows of ferrum-view do not cover it yet.
- **Bears on it.**
  - The limit exists for cost (code comment :1256): computeOrder is run on the whole line text.
  - Which lines cross it differs by text: a line of 3000 CJK characters is 3000 UTF-16 units (under the limit in cm6, bidi computed) and 9000 UTF-8 bytes; a line of 2500 Arabic letters is 2500 units and 5000 bytes; ASCII lines are equal in both units.
  - Observable for lines that cross it: bidiSpans returns one LTR span, so coordsAtPos (:790-805), moveByChar (mirrors/cm6/view/src/cursor.ts:79-101) and posAtCoords' InlineCoordsScan treat the line as LTR; in an RTL editor, cursor motion over such a line moves in logical order.
  - Callers: the view's own cursor motion and coordinates, and mirrors/cm6/commands through moveByChar and moveByGroup (used_by of view.cm6.028, .029); oracle fixtures of long non-ASCII lines would show the difference.
- **Blocks.** The S1 disposition of view.cm6.044 and the fixtures for bidiSpans on lines near 4096.
- **Raised by.** spec-auditor, 2026-12-19 (as `F1.Q2`, item `view.cm6.044`)

## Q6. EditorView.cursorScrollMargin resolves several inputs to the lowest-precedence one, the reverse of the other single-value facets of the file.
- **Found.**
  - mirrors/cm6/view/src/editorview.ts:1138-1147 (EditorView.cursorScrollMargin combine): starts at x = y = 5 and each input in facet order overwrites both values, so the last input wins.
  - Run: the same combine on @codemirror/state 6.7.6 (the pinned mirror version), inputs [Prec.high(30), 10, 20] give {x: 20, y: 20}; [{x: 1, y: 2}, 7] give {x: 7, y: 7}. Facet inputs are ordered highest precedence first.
  - mirrors/cm6/view/src/editorview.ts:1210 (EditorView.cspNonce) and mirrors/cm6/view/src/extension.ts:99 (editable) take values[0], the highest precedence; exceptionSink, clickAddsSelectionRange and dragMovesSelection use the first input (mirrors/cm6/view/src/extension.ts:92-93, mirrors/cm6/view/src/input.ts:486-492).
- **Open because.** The code is explicit and the doc comment (:1134-1137) says nothing about several inputs; no test in mirrors/cm6/view/test covers cursorScrollMargin (grep); CHANGELOG.md:257 only announces the facet. Nothing in cm6 shows whether the order is intended.
- **Bears on it.**
  - Observable only with two or more inputs: an extension adding a margin with Prec.high is overridden by a default-precedence one added later.
  - Used by EditorView.update for transactions with scrollIntoView (mirrors/cm6/view/src/editorview.ts:313-316), so it decides the margin of every scroll-cursor-into-view after typing and cursor motion.
  - used_by: view only (raw/used_by.jsonl view.cm6.072); no other cm6 package provides the facet (grep over mirrors/cm6/*/src).
- **Blocks.** The S1 disposition of view.cm6.072 and its fixtures.
- **Raised by.** spec-auditor, 2026-12-19 (as `F1.Q3`, item `view.cm6.072`)

## Q7. The pending multi-stroke key prefix is one slot shared by every view of the JavaScript realm, not state of a view
- **Found.**
  - mirrors/cm6/view/src/keymap.ts:152 (storedPrefix): one module-level variable `{view, prefix, scope} | null`
  - mirrors/cm6/view/src/keymap.ts:178-182 (buildKeymap, prefix command): pressing a prefix in any view overwrites the slot and arms a 4000 ms setTimeout that clears it only if it still holds that object
  - mirrors/cm6/view/src/keymap.ts:222-227 (runHandlers): the stored prefix applies only when its view and scope equal the dispatching ones; any non-modifier key in that view and scope consumes it
  - mirrors/cm6/view/src/keymap.ts:215, :218, :273 (currentKeyEvent): the event handed to `any` handlers is also a module-level variable
  - mirrors/cm6/view/src/keymap.ts:134 (Keymaps): the compiled keymaps are cached in a module-level WeakMap keyed by the facet value's array identity
- **Open because.** cm6's code fixes the observable result (one slot), but the slot's home is a property of cm6's stack: module variables in one JavaScript thread. `.claude/rules/decisions.md` D6 (public values immutable, Send + Sync) and the `ferrum-state` design (no global or thread-local state besides the id counter, docs/parity/ferrum-state/design.md row on `combine`) do not say whether a process-wide mutable slot shared by editors, possibly on several threads, may exist in `ferrum-view`; no decision of docs/decisions/ferrum-view.md covers it.
- **Bears on it.**
  - Observable with two views: a prefix pressed in view A, then a prefix pressed in view B, drops A's prefix, so A's next stroke is dispatched as a first stroke (keymap.ts:179, :222). With per-view state A would keep its prefix. Within one view the two forms give the same result.
  - The expiry is a wall-clock timer of 4000 ms (keymap.ts:154, :180); a replayed program needs a clock it controls to reproduce it (docs/decisions/ferrum-view.md item 1 puts the page's clocks in the runner's hands).
  - currentKeyEvent is read only during the synchronous dispatch (keymap.ts:203, :218-273); it is not cleared when a command throws (the reset at :273 is skipped), which no later dispatch observes because :218 overwrites it.
  - The Keymaps cache is not observable except through repeated work: a keymap whose build throws is not cached (keymap.ts:141) and throws again on every keydown, reported through logException by the handler wrapper (mirrors/cm6/view/src/input.ts:290-296).
- **Blocks.** The extension chunk's behaviors of multi-stroke bindings (S2 `extension`, docs/parity/ferrum-view/plan.md "S2: the chunks") and the design of the keymap state at S5.
- **Raised by.** spec-auditor, 2026-12-19 (as `F2.Q1`, item `view.cm6.172`)

## Q8. The lock of hover tooltips opened by activateHover is attached to the field's array value by object identity, outside the state
- **Found.**
  - mirrors/cm6/view/src/tooltip.ts:822-825 (hoverTooltip): comment "This would be better stored in the state field, but we've set down the type of the field in our interface, so it's indirectly stored by array identity"; `locked` is a WeakMap from the field's array to the `until` callback
  - mirrors/cm6/view/src/tooltip.ts:701 (HoverPlugin.activateHover): the array dispatched with setHover is put in the map
  - mirrors/cm6/view/src/tooltip.ts:830-853 (hoverState.update): the lock is looked up by the old value, a true lock clears, a setHover effect drops the lock, and the lock is re-attached to the new array when the value survives (filtering and mapping make new arrays)
  - mirrors/cm6/view/src/tooltip.ts:728, :742, :756 (HoverPlugin.mousemove, mouseleave, watchTooltipLeave): `locked.has(active)` exempts locked tooltips from closing by the pointer
  - view.cm6.238 returns the field as `active: StateField<readonly Tooltip[]>` (tooltip.ts:820), the public type the comment refers to
- **Open because.** D11 (b) (`.claude/rules/decisions.md`) names results that need JavaScript object identity of something that is a value in Rust; here the identity carries state (the lock) beside a public field whose value type cm6 fixed. Whether Ferrum keeps the lock beside the value or inside the field's value is a choice the code leaves: cm6's own comment says it would store it in the field were the type not public. No row or decision settles the field's Rust value type.
- **Bears on it.**
  - Observable results: a tooltip opened by activateHover stays open under pointer movement and leaving until `until(tr)` returns true (default never, tooltip.ts:892) or a close effect or setHover arrives; a tooltip opened by hovering closes by the pointer.
  - Callers read the field: `active` is public (tooltip.ts:863); lint and lsp-client use hoverTooltip (used_by of view.cm6.238), lint calls activateHover (used_by of view.cm6.243).
  - In Rust, two equal Vec values are not distinguishable by identity unless held behind a shared pointer (the ferrum-state design keeps field values behind Arc and compares unchanged slots by address, docs/parity/ferrum-state/design.md row "facet values"); whether a lock keyed that way survives each update the way cm6's re-attachment at :853 does was not verified.
- **Blocks.** The tooltip chunk's behaviors of activateHover and of the hover field (S2 `tooltip`), and the hover field's value type at S5.
- **Raised by.** spec-auditor, 2026-12-19 (as `F2.Q2`, item `view.cm6.243`)

## Q9. Whether a tooltip keeps its view across updates is decided by identity of its create function
- **Found.**
  - mirrors/cm6/view/src/tooltip.ts:53-56 (TooltipViewManager.update): an old tooltip is matched to a new one when `other.create == tip.create`; with several matches the last old index wins, and two new tooltips with the same create both get the same old view
  - mirrors/cm6/view/src/tooltip.ts:57-64: a match keeps the view and calls its update; no match creates a new view, and unmatched old views are removed and destroyed (:66-69)
  - mirrors/cm6/view/src/tooltip.ts:547-550 (HoverTooltipHost.create): comment "Needs to be static so that host tooltip instances always match"
  - mirrors/cm6/view/src/tooltip.ts:720 (HoverPlugin.tooltip): the host is found by `t.create == HoverTooltipHost.create`
  - mirrors/cm6/view/src/tooltip.ts:899 (getTooltip): a tooltip is found by object identity (indexOf)
- **Open because.** The result rests on JavaScript function and object identity, which D11 (b) (`.claude/rules/decisions.md`) names as a class of deviation when the thing is a value in Rust; the ferrum-state design compares function-valued facet inputs by pointer (`ByAddress`, docs/parity/ferrum-state/design.md row "facet values"), but no row says how a Tooltip's create is represented or compared in ferrum-view.
- **Bears on it.**
  - Observable: a kept view receives update calls and keeps its DOM and internal state (the completion list of autocomplete keeps its node and selection; autocomplete's create is made once per field, mirrors/cm6/autocomplete/src/tooltip.ts:317); a recreated view is destroyed and built again, with mount called again (tooltip.ts:251).
  - Callers that build a new create closure on every state update get a new view each time in cm6; callers that reuse one function keep the view.
  - getTooltip returns null for a tooltip object that is equal in content but not the same object (tooltip.ts:899); autocomplete calls getTooltip twice (used_by of view.cm6.237).
- **Blocks.** The tooltip chunk's behaviors of view reuse and getTooltip (S2 `tooltip`), and the Rust form of Tooltip at S5.
- **Raised by.** spec-auditor, 2026-12-19 (as `F2.Q3`, item `view.cm6.221`)

## Q10. A hover field clears on any effect whose value is that field, whatever the effect's type
- **Found.**
  - mirrors/cm6/view/src/tooltip.ts:851 (hoverTooltip, hoverState.update): `if (effect.is(closeHoverTooltipEffect) && !effect.value || effect.value == hoverState) value = []`; by operator precedence the second operand does not test the effect's type
  - mirrors/cm6/view/src/tooltip.ts:908, :911, :914-916: closeHoverTooltipEffect carries null (closeHoverTooltips) or a field (closeHoverTooltip), so for this package's own effects the two readings agree
- **Open because.** D11 (`.claude/rules/decisions.md`) reproduces results that look unintended for every input Ferrum's types can express. In the ferrum-state design an effect's value is read only through the type that made it (`effect.value(&ty) -> Option<&T>`, docs/parity/ferrum-state/design.md row on `StateEffect<any>`), so reading the value of an effect of another type, which cm6's clause does, needs that type; whether an effect of another type carrying the field as its value is an input Ferrum's types express is not settled by that row or by any ferrum-view decision.
- **Bears on it.**
  - Observable only when some extension defines its own effect type whose value is the StateField returned as `active` and dispatches it: cm6 then closes that hover tooltip. No package in mirrors/cm6/*/src does so: grep of `StateEffect.define<...StateField` finds only closeHoverTooltipEffect (tooltip.ts:908), and the `.active` reads of the field are tooltip.ts:888-889 (activateHover).
  - With the type test applied to both operands, such an effect would not close the tooltip; for closeHoverTooltip and closeHoverTooltips both readings give the same result.
- **Blocks.** The tooltip chunk's behavior of closing effects (S2 `tooltip`).
- **Raised by.** spec-auditor, 2026-12-19 (as `F2.Q4`, item `view.cm6.238`)

## Q11. MatchDecorator keeps its decorations at their old positions after a document change that touches no part of the new viewport
- **Found.**
  - mirrors/cm6/view/src/matchdecorator.ts:104-110 (MatchDecorator.updateDeco): changeFrom/changeTo collect only changes whose new range overlaps update.view.viewport
  - mirrors/cm6/view/src/matchdecorator.ts:111-115: with viewportMoved false and no change counted, the method returns `deco` itself, neither mapped through update.changes nor rebuilt
  - A probe run with cm6 (view package; a stub update {docChanged: true, viewportMoved: false} whose view has viewport and visibleRanges [52, 58] after inserting "ZZ" at 0 of "aaaa\n" × 10 + "x b x\n"; MatchDecorator /x/g with a mark): updateDeco returned the same set object with ranges [50,51] and [54,55], which in the new document cover "a" and "b", while the two x are now at 52 and 56
  - mirrors/cm6/view/src/viewstate.ts:570-582 (computeVisibleRanges): ViewportMoved is set only when the number of visible ranges changes or a range differs from the old one mapped through the changes
- **Open because.** cm6's code fixes the result; nothing in the code, its comments or mirrors/cm6/view/CHANGELOG.md says whether it is intended (the MatchDecorator entries at CHANGELOG.md:531, :589, :597 fix other updateDeco cases). D16 (.claude/rules/decisions.md) has Ferrum record what cm6 does and leaves adopting an improvement to the consultant; no row or decision of docs/decisions/ferrum-view.md covers this.
- **Bears on it.**
  - Deduction, not run in a real view: a change entirely before the viewport maps the old visible ranges onto the new ones, so computeVisibleRanges sets Viewport but not ViewportMoved (viewstate.ts:574-579) and updateDeco takes the unmapped branch.
  - Observable in every plugin built on MatchDecorator: highlightSpecialChars (special-chars.ts:131), highlightWhitespace and highlightTrailingWhitespace (highlight-space.ts:10), and client plugins: their marks and widgets sit at old positions until the next rebuild (viewport move, config change or a change over 1000 long).
  - Edits at the cursor normally fall inside the viewport; changes outside it come from programmatic dispatches, collaborative editing and replays of remote transactions.
  - A fixture of updateDeco needs an update whose change lies outside the viewport to show the difference; the stub probe above is the only run made.
- **Blocks.** The disposition and behaviors of view.cm6.214 and of the plugins built on it (view.cm6.187, view.cm6.270, view.cm6.271), from the S1 dispositions call.
- **Raised by.** spec-auditor, 2026-12-19 (as `F3.Q1`, item `view.cm6.214`)

## Q12. Whether highlightSpecialChars replaces tabs with widgets depends on a probe of the browser's CSS support
- **Found.**
  - mirrors/cm6/view/src/special-chars.ts:58-64 (supportsTabSize): true when document.body.style.tabSize or MozTabSize is not null, cached once a body exists
  - mirrors/cm6/view/src/special-chars.ts:74-75 (specialCharConfig.combine): when the probe is false, replaceTabs is set and "\t|" is prefixed to the regexp
  - mirrors/cm6/view/src/special-chars.ts:111-117: a tab then becomes Decoration.replace with a TabWidget of width (tabSize - column % tabSize) × defaultCharacterWidth / scaleX
  - mirrors/cm6/view/src/special-chars.ts:121: the MatchDecorator boundary is /[^]/ without replaceTabs and none with it
  - mirrors/cm6/view/src/editorview.ts:546: with support, the content element gets the CSS `tab-size` property (browser.tabSize, mirrors/cm6/view/src/browser.ts:30) and tabs are drawn by the browser
- **Open because.** The branch taken is decided by the host's CSS engine, a property a native surface does not have; cm6's code settles each branch but not which one a non-browser host is. The style model and the layout contract are open (docs/foundation/ferrum-foundation.md §6); no decision in .claude/rules/decisions.md or docs/decisions/ferrum-view.md covers tab drawing.
- **Bears on it.**
  - Observable in the decorations the plugin provides: with replaceTabs every tab is a replace decoration carrying a TabWidget (its width a measured value), without it tabs carry no decoration.
  - Observable in incremental updates: the boundary decides how far updateRange re-matches around a change (matchdecorator.ts:124-133).
  - The probe result is not re-checked once cached, and returns false (uncached) when highlightSpecialChars' facet is combined before document.body exists.
  - Not verified: which browsers lack tab-size today; the Chromium used by the harness was not probed.
- **Blocks.** The disposition and behaviors of view.cm6.187 and its config rows view.cm6.303-305, from the S1 dispositions call.
- **Raised by.** spec-auditor, 2026-12-19 (as `F3.Q2`, item `view.cm6.187`)

## Q13. The block geometry the view reports is compressed for documents taller than 7e6 px because of a browser layout limit
- **Found.**
  - mirrors/cm6/view/src/viewstate.ts:56-58 (VP.MaxDOMHeight): comment "Beyond this size, DOM layout starts to break down in browsers because they use fixed-precision numbers to store dimensions"
  - mirrors/cm6/view/src/viewstate.ts:206-211 (updateScaler): BigScaler when heightMap.height > 7e6, returning UpdateFlag.Height when the scaler changes
  - mirrors/cm6/view/src/viewstate.ts:698-745 (BigScaler): heights outside the viewports scaled by (7e6 - viewport height) / (document height - viewport height), viewports kept at full size and shifted
  - mirrors/cm6/view/src/viewstate.ts:587-620: lineBlockAt, lineBlockAtHeight, elementAtHeight, viewportLines (scaleBlock, :747-752) and docHeight pass through the scaler
  - Readers of BlockInfo.top and height: mirrors/cm6/view/src/gutter.ts:291, mirrors/cm6/view/src/cursor.ts:125, :208, :220, mirrors/cm6/view/src/layer.ts:188, mirrors/cm6/merge/src/deco.ts:158-159, mirrors/cm6/merge/src/mergeview.ts:283
- **Open because.** cm6's code fixes the values; the reason is a property of browser layout, and whether Ferrum's surface has such a limit depends on the layout contract, open (docs/foundation/ferrum-foundation.md §6). No decision covers it.
- **Bears on it.**
  - Observable through the public API: EditorView.lineBlockAt(pos).top, lineBlockAtHeight, elementAtHeight, viewportLineBlocks and contentHeight return DOM-scaled values once the height map passes 7e6 px; posAtCoords and moveVertically work in those values.
  - Deduction from HeightOracle's default lineHeight 14 (heightmap.ts:15): an unwrapped document passes 7e6 px at about 500,000 lines; with measured line heights the count differs.
  - Merge's spacer alignment reads BlockInfo.top of two editors (merge/src/deco.ts:158-159); with one editor scaled and the other not, the numbers it compares are in different scales (deduction, not run).
  - Fixtures of large documents carry the scaling whether or not Ferrum keeps it.
- **Blocks.** The dispositions of view.cm6.150-157 and of the ViewState geometry they rest on, from the S1 dispositions call and the layout contract.
- **Raised by.** spec-auditor, 2026-12-19 (as `F3.Q3`, item `view.cm6.150`)

## Q14. Which parts of an overlong line count as visible comes from line gaps, a mechanism cm6 describes as a kludge for DOM responsiveness
- **Found.**
  - mirrors/cm6/view/src/viewstate.ts:62-64 (LineGap): comment "placeholder widgets used to hide pieces of overlong lines within the viewport, as a kludge to keep the editor responsive when a ridiculously long line is loaded into it"
  - mirrors/cm6/view/src/viewstate.ts:105-109 (LG): margins 2000 characters unwrapped, 10000 wrapped; :457-544 (ensureLineGaps): gaps by character counting, none in a non-LTR unwrapped editor (:461), ends snapped with moveToLineBoundary when wrapping (:479-483), horizontal size capped at 2e6 px (:485, VP.MaxHorizGap)
  - mirrors/cm6/view/src/viewstate.ts:562-585 (computeVisibleRanges): the line-gap decorations are added to the decorations whose replaced ranges are cut out of visibleRanges
  - mirrors/cm6/view/src/matchdecorator.ts:14-26, :119: MatchDecorator matches only visibleRanges, extended by maxLength (default 1000)
- **Open because.** cm6's code fixes the gaps; their reason is the cost of DOM layout of very long lines, and whether a native surface hides parts of lines depends on the layout contract, open (docs/foundation/ferrum-foundation.md §6). No decision covers it.
- **Bears on it.**
  - Observable through EditorView.visibleRanges and every consumer of it: MatchDecorator-based plugins (special characters, whitespace) leave matches inside a gap undecorated, beyond maxLength from the visible part (matchdecorator.ts:20-21).
  - Observable in the update flags: gap changes alter visibleRanges and set Viewport/ViewportMoved (viewstate.ts:570-582).
  - The gaps depend on measured values (pixelViewport, charWidth, lineHeight) and, when wrapping, on moveToLineBoundary, which measures the DOM (viewstate.ts:481).
  - Only lines of at least 4000 (unwrapped) or 20000 (wrapped) positions get gaps (doubleMargin, :459, :492).
- **Blocks.** The dispositions of the visible-range behavior of view.cm6.211-214 and of ViewState's line gaps, from the S1 dispositions call and the layout contract.
- **Raised by.** spec-auditor, 2026-12-19 (as `F3.Q4`, item `view.cm6.211`)

## Q15. After one line with 63 simultaneously open brackets is analysed, bracket pairing (UAX #9 rule N0) is off for every later bidi analysis in the JavaScript realm
- **Found.**
  - mirrors/cm6/view/src/bidi.ts:43 (BracketStack): a module-level array reused by every processBracketPairs call; the logical top is the local `sI`, the array is never truncated
  - mirrors/cm6/view/src/bidi.ts:213-214 (processBracketPairs): `else if (BracketStack.length == Bracketed.MaxDepth) break`, with MaxDepth = 3 * 63 (bidi.ts:57), tests the array's length, not sI, and the break leaves the bracket loop for the rest of that segment
  - Run 2026-12-19 with tsx in the patched view harness and in the plain one (same output; __test.computeOrder from mirrors/cm6/view/src/index.ts:30): computeOrder('\u05d0(\u05d1)a', LTR, []) gives spans 0-4@1 4-5@0 before, and still after analysing '\u05d0' + 62 '(', but 0-3@1 3-5@0 after analysing '\u05d0' + 63 '('; the closing bracket is no longer paired with the opening one
- **Open because.** cm6's code fixes the observable result (history-dependent and shared by every editor of the realm), but whether that is behavior to reproduce or a defect of module-level scratch state is not settled by the code, by the tests (mirrors/cm6/view/test/webtest-bidi.ts has no case with 63 nested brackets) or by a decision in force: D6 (`.claude/rules/decisions.md`) bears on process-wide mutable state, and no decision for ferrum-view covers module-level state (the same kind of state is raised for keymap's stored prefix in Q7).
- **Bears on it.**
  - Why it exists: the arrays are reused to avoid allocation per call (`// Reused array of character types`, bidi.ts:130, for the sibling `types`); the length test looks like it was meant to bound depth per call (deduction: no comment or CHANGELOG entry covers MaxDepth).
  - Observable for anyone reading bidiSpans (cursor motion via moveVisually, coordsAtPos, drawSelection rectangles, mirrors/cm6/view/src/layer.ts:171): after any editor in the page analyses such a line, mixed-direction lines with brackets get different spans, so the cursor moves and selections draw differently.
  - Only lines that reach the analysis are concerned: LTR lines without isolates and without characters in BidiRE skip it (bidi.ts:398), and lines over 4096 code units are not analysed (mirrors/cm6/view/src/editorview.ts:859).
  - A fixture that replays a program reproduces the effect only if it replays the earlier analyses in the same process order; the bidi cache (editorview.ts:861-864) makes when a line is analysed depend on cache state too.
- **Blocks.** The S1 disposition of the bidi analysis (bidi.ts, reached through view.cm6.044 bidiSpans) and, at S2, the bidi behaviors and fixtures.
- **Raised by.** spec-auditor, 2026-12-19 (as `F4.Q1`, item `view.cm6.163`)

## Q16. With isolates, computeOrder's result for a line depends on the text of the line analysed before it
- **Found.**
  - mirrors/cm6/view/src/bidi.ts:131 (types): a module-level array of character types reused across calls; computeOrder fills gaps with NI only up to the line's length and only when there are isolates (bidi.ts:400)
  - mirrors/cm6/view/src/bidi.ts:173-175 (computeCharTypes, rule W5): for a run of ET ending at a segment end `to` that is an isolate's start, `end < rTo && types[end] == T.EN` reads types[isolate.from], which this call has not computed yet (isolates are typed later, in the recursive computeSectionOrder from emitSpans, bidi.ts:321, :365)
  - Run 2026-12-19 with tsx in the patched view harness and in the plain one (same output; __test.computeOrder): computeOrder('\u05d0$12', LTR, [{from: 2, to: 4, direction: LTR, inner: []}]) gives 1-2@2 0-1@1 2-4@0 right after computeOrder('\u05d012', RTL, []) and 0-1@1 1-2@0 2-4@0 right after computeOrder('\u05d0ab', RTL, []); in an RTL editor 0-1@1 1-2@2 2-4@2 and 0-2@1 2-4@2
- **Open because.** The code produces this, and no test in mirrors/cm6/view/test/webtest-bidi.ts covers an ET run ending at an isolate; in UAX #9 an isolate's initiator is a neutral in the outer run, so the character W5 looks at across it is that neutral, not the isolate's content (deduction from the standard's isolating run sequences; cm6 models isolates as ranges, not initiator characters), and the value cm6 reads belongs to no position of this line's analysis; no decision covers it.
- **Bears on it.**
  - Why: the reuse of `types` avoids allocation (comment bidi.ts:130); the read across the isolate boundary has no comment or CHANGELOG entry; the bound tested is `end < rTo` (the whole section) while the ET scan stops at `to` (the segment) (bidi.ts:174-175).
  - Observable: the visual order of a '$'/'%'-style terminator just before an isolate (language's bidi isolates, mirrors/cm6/language/src/isolate.ts; EditorView.bidiIsolatedRanges) changes with whichever line was analysed last in the realm, so cursor motion and selection drawing on that line vary.
  - Ferrum computing the value from the line alone gives one of the observed results for each history; which history a fixture replays decides what conformance accepts.
  - Not verified: how often bidiCache (mirrors/cm6/view/src/editorview.ts:858-869) hides the effect in an editor session.
- **Blocks.** The S1 disposition of the bidi analysis and, at S2, bidi fixtures with isolates.
- **Raised by.** spec-auditor, 2026-12-19 (as `F4.Q2`, item `view.cm6.163`)

## Q17. posAtCoords' estimate for a point outside the viewport multiplies the x offset by the character width and mixes a client y with a document-relative block top
- **Found.**
  - mirrors/cm6/view/src/cursor.ts:39 (posAtCoordsImprecise): `into = Math.round((x - contentRect.left) * view.defaultCharacterWidth)`, a pixel offset times pixels per character, used as a column for findColumn (cursor.ts:46)
  - mirrors/cm6/view/src/cursor.ts:42: `(y - block.top - ...) / textHeight`, where y is a client coordinate (the caller's point) and block.top is a height in the document (BlockInfo from elementAtHeight at cursor.ts:199, whose y was converted with `yOffset = y - docTop`, cursor.ts:192)
  - Reached when precise is false and the block lies outside the viewport (cursor.ts:212-216): moveVertically (cursor.ts:131), rectangularSelection's getPos (mirrors/cm6/view/src/rectangular-selection.ts:44), drop handling (mirrors/cm6/view/src/input.ts:739), hover tooltips (mirrors/cm6/view/src/tooltip.ts:787) and client calls of EditorView.posAtCoords(coords, false)
- **Open because.** The doc comment of EditorView.posAtCoords (mirrors/cm6/view/src/editorview.ts:757-761) promises 'an estimated position that would be near the coordinates if it were rendered'; with a character width of about 7 px the formula gives a column about 49 times too large, which findColumn clamps to the line's end (deduction from the code; not run, the harness has no layout for it). No test in mirrors/cm6/view/test covers the imprecise path with a column; no decision covers it.
- **Bears on it.**
  - cm6 reaches this only for content not rendered, so the browser's layout cannot answer; Ferrum's layout contract (open, docs/foundation/ferrum-foundation.md §6) decides whether a native surface also has unrendered content to estimate.
  - Observable: vertical motion that lands outside the viewport (page down in a long document when the target is not yet rendered) and rectangular selection dragged past the viewport get an estimated position; with the formula as written the estimate in a short line is its end.
  - mirrors/cm6/view/CHANGELOG.md:2232 introduced the imprecise mode; no later entry mentions this formula.
- **Blocks.** The S1 disposition and S2 behaviors of posAtCoords' imprecise mode (view.cm6.035) and of moveVertically (view.cm6.032).
- **Raised by.** spec-auditor, 2026-12-19 (as `F4.Q3`, item `view.cm6.035`)

## Q18. rectangularSelection's offset mode selects from lines that are too short and ends their ranges past the line's end
- **Found.**
  - mirrors/cm6/view/src/rectangular-selection.ts:15-21 (rectangleFor): when an offset exceeds MaxOff = 2000 or a column is negative, each line of the rectangle with `line.length <= endOff` gets `EditorSelection.range(line.from + startOff, line.to + endOff)`; lines longer than endOff get no range
  - The column mode beside it (rectangular-selection.ts:22-34) selects in every line and puts a cursor at the end of a line too short to reach the rectangle (mirrors/cm6/view/CHANGELOG.md:1502)
  - A column is negative when the offset exceeds 2000 or when absoluteColumn finds no coordinates for viewport.from (rectangular-selection.ts:38-41, :46)
  - A range whose end passes the document's length makes transaction creation throw RangeError 'Selection points outside of document' (mirrors/cm6/state/src/transaction.ts:185, mirrors/cm6/state/src/selection.ts:239-241)
- **Open because.** The code is the behavior, and the comment at rectangular-selection.ts:8-9 says only that columns are not computed above 2000 and offset equals column there; the condition and the `line.to + endOff` end are the opposite of that intent read literally (deduction), and no test in mirrors/cm6/view/test covers rectangular selection; no decision covers it. Not run: the path needs posAtCoords on a laid-out editor.
- **Bears on it.**
  - Why the mode exists: computing columns on very long lines 'could get expensive' (rectangular-selection.ts:8-9), a cost concern for the editor, not a browser limit.
  - Observable when Alt-dragging in lines longer than 2000 characters: as written, lines shorter than the far offset get ranges reaching into following lines (or a thrown error at the document's end), and the long lines get none.
  - The selection reaches the user through the view's MouseSelection (mirrors/cm6/view/src/input.ts:468) on each mouse move.
- **Blocks.** The S1 disposition of rectangularSelection (view.cm6.215) and, at S2, its behaviors on long lines.
- **Raised by.** spec-auditor, 2026-12-19 (as `F4.Q4`, item `view.cm6.215`)

## Q19. A layer can hand a marker's update an old marker of another class, although LayerMarker.update is documented for markers of its own type
- **Found.**
  - mirrors/cm6/view/src/layer.ts:274-275 (LayerView.draw): `marker.update && old && marker.constructor && this.drawn[oldI].constructor && marker.update(old, this.drawn[oldI])` tests both constructors for truthiness, not equality
  - mirrors/cm6/view/src/layer.ts:24-25 (LayerMarker.update doc): 'Update an existing marker of this type to this marker'
  - mirrors/cm6/view/src/layer.ts:216 (sameMarker) compares `a.constructor == b.constructor`, the equality the update guard lacks
  - mirrors/cm6/view/src/layer.ts:50-51 (RectangleMarker.update) compares prev.className, so with a foreign old marker it returns false unless that marker has an equal className
- **Open because.** cm6's code fixes what happens (update is called), but the documented contract and the guard disagree; no test covers a layer with markers of several classes, and the only implementation in mirrors/cm6 is RectangleMarker; no decision covers it.
- **Bears on it.**
  - Observable only for a client layer that mixes marker classes in one markers() result: its update receives a marker of another class and may reuse that element for a different kind of marker, or fail on missing fields.
  - The reuse exists so cursor elements persist and can animate (mirrors/cm6/view/CHANGELOG.md:2493: cursor DOM nodes reused when the number of cursors stays the same).
  - In Rust, marker types behind a trait object have no constructor identity; how the diff identifies a marker's kind follows from the style model and render model (open, docs/foundation/ferrum-foundation.md §6).
- **Blocks.** The S1 dispositions of LayerMarker.update (view.cm6.200) and layer (view.cm6.196), and the render model's marker diff.
- **Raised by.** spec-auditor, 2026-12-19 (as `F4.Q5`, item `view.cm6.200`)

## Q20. cm6's bidi analysis is a reduced UAX #9, so lines with some characters get a visual order the Unicode algorithm would not give
- **Found.**
  - mirrors/cm6/view/src/bidi.ts:60-67 (charType): types from a table only for code points up to 0xF7 (bidi.ts:38) and 0x600-0x6F9 (bidi.ts:41); R for 0x590-0x5F4, AL for 0x6EE-0x8AC and 0xFB50-0xFDFF, NI for 0x2000-0x200C; L for every other code unit, including U+200E/U+200F (LRM/RLM), U+202A-202E and U+2066-2069 (explicit embeddings, overrides, isolates), Arabic presentation forms-B (U+FE70-FEFF) and surrogate halves of astral RTL scripts
  - mirrors/cm6/view/src/bidi.ts:43-50: only (), [] and {} are paired, 'There's a lot more in BidiBrackets.txt, which are left out to keep code size down' (comment :44-46)
  - Run 2026-12-19 with tsx in the patched view harness and in the plain one (same output; __test.computeOrder): computeOrder('a\u200fb', RTL, []) gives one span 0-3@2 (RLM typed L); computeOrder('\u{10900}\u{10901}', LTR, []) gives 0-4@0 (Phoenician, an RTL script, typed L)
- **Open because.** The improvement rule (D16, `.claude/rules/decisions.md`) has the consultant decide whether Ferrum follows UAX #9 where cm6 reduces it; cm6's code settles only what cm6 does. Where bidi order is computed is part of the open layout contract (docs/foundation/ferrum-foundation.md §6).
- **Bears on it.**
  - Why cm6 reduces it: code size of the JavaScript bundle shipped to browsers (bidi.ts:44-46), a limit of its stack; the browser lays out the text with its own full bidi implementation, so cm6's order is used only for cursor motion, hit testing and selection drawing, and can disagree with what the browser displays for these characters.
  - Source: Unicode Standard Annex #9 (https://www.unicode.org/reports/tr9/) and BidiBrackets.txt, which the code's comment names.
  - Observable: cursor motion (moveVisually), coordsAtPos side choice and selection rectangles on lines with RLM/LRM marks, explicit embeddings, presentation forms-B or astral RTL text; also with brackets other than the three pairs. A native surface laying out text itself would show the Unicode order, so a reduced order would make cursor motion disagree with the display.
  - Fixtures produced by cm6 encode the reduced order; following UAX #9 makes those cases differ from the oracle.
- **Blocks.** The S1 disposition of the bidi analysis and the layout contract's question of where bidi order is computed.
- **Raised by.** spec-auditor, 2026-12-19 (as `F4.Q6`, item `view.cm6.163`)

## Q21. A panel can have its destroy hook called while it stays open, or before it is shown again, and a container change hides the open panels.
- **Found.**
  - mirrors/cm6/view/src/panel.ts:80-87 (panelPlugin.update): when panelConfig's topContainer (bottomContainer) differs from the group's, the plugin calls `this.top.sync([])` and replaces the group with a new, empty PanelGroup.
  - mirrors/cm6/view/src/panel.ts:149-153 (PanelGroup.sync): every panel of the group not in the new list gets destroy(); syncDOM (:155-162) then removes the group container with the panel elements in it.
  - mirrors/cm6/view/src/panel.ts:90-116: when the showPanel value is unchanged, only `p.update(update)` runs for `this.panels` (:115); nothing syncs them into the new group. When the value changes later, a kept panel is taken from `this.panels[known]` (:100) and synced into its group (:108-109), without a new mount (mount only for newly built panels, :110-113).
  - mirrors/cm6/view/src/panel.ts:104, :108-109: panels are sorted into groups by `panel.top` at updates where the showPanel value changed; a panel whose `top` changed is in the old group's panels but not in its new list, so that group's sync destroys it (:150) while the other group's sync inserts it. mirrors/cm6/search/src/search.ts:760 (SearchPanel.top) is a getter over searchConfigFacet, so its value can change.
  - mirrors/cm6/view/src/dialog.ts:151: a dialog's destroy resolves its promise with null; mirrors/cm6/lsp-client/src/references.ts:175: the reference panel's destroy destroys its position mapping.
- **Open because.** cm6's code settles the sequence (destroy, then continued update calls and possible re-insertion); no code comment, no CHANGELOG entry (grep `panel` in mirrors/cm6/view/CHANGELOG.md) and no cm6 test (no test in mirrors/cm6/*/test uses showPanel or panels()) says whether a destroyed panel staying in `this.panels` or a container change hiding panels is intended. No specification row or decision covers it.
- **Bears on it.**
  - Deduction, not run: after panels({topContainer: A}) is reconfigured to another element B while a top panel is open and showPanel is unchanged, the panel's element is gone from the document, its destroy has run, and it keeps receiving update calls; it reappears in B only at the next update where the showPanel value changes.
  - Deduction, not run: a dialog in that situation has already resolved its result with null (dialog.ts:151) while its constructor stays in dialogField; the deferred close (dialog.ts:58-61) then removes it.
  - Deduction, not run: a search panel whose `top` config changes at an update that also changes the showPanel value has its destroy called (SearchPanel defines none, so nothing observable for it); a panel type with a destroy and a dynamic `top` would be cleaned up while still displayed.
  - Observable to panel authors (lint, search, lsp-client, dialog) as the order and number of mount/update/destroy calls, and to users as panels vanishing after a container change. A native port that keeps a panel's lifecycle (created, mounted, destroyed once) differs from cm6 in these sequences.
  - Could not verify by running cm6: S1 writes no fixtures; a browser run reconfiguring panels() with an open panel would show it.
- **Blocks.** The panel chunk's specification of panel lifecycle and containers (S2), after the dispositions call for view.cm6.245-254, view.cm6.313-314.
- **Raised by.** spec-auditor, 2026-12-19 (as `F5.Q1`, item `view.cm6.251`)

## Q22. The marker shown in a gutter's spacer element never receives destroy when the gutter goes away.
- **Found.**
  - mirrors/cm6/view/src/gutter.ts:358-362 (SingleGutterView.constructor): the spacer is a GutterElement holding `config.initialSpacer(view)`, appended to the column.
  - mirrors/cm6/view/src/gutter.ts:377-379 (SingleGutterView.destroy): destroys only `this.elements`, not `this.spacer`; GutterElement.destroy (:436-438) is what calls marker destroy through setMarkers (:418-419).
  - mirrors/cm6/view/src/gutter.ts:368-371 (SingleGutterView.update): a spacer marker replaced through updateSpacer does get destroy, through spacer.update → setMarkers (:401, :418-419), when the old marker has toDOM.
  - Callers: gutterView.destroy (:257) and updateGutters for a removed config (:245) call SingleGutterView.destroy.
- **Open because.** The code settles it (no destroy for the last spacer marker); GutterMarker's doc comment (gutter.ts:28-29) says destroy is called when the marker's representation was removed from a gutter, and the column holding the spacer's node is removed (gutter.ts:244, :258). No CHANGELOG entry or test covers spacers. No specification row or decision covers it.
- **Bears on it.**
  - cm6's own spacers are NumberMarker (gutter.ts:504-506, no destroy override) and language's fold gutter spacer (mirrors/cm6/language/src/fold.ts:436); grep `destroy(` in mirrors/cm6/language/src/fold.ts, mirrors/cm6/lint/src/lint.ts and mirrors/cm6/merge/src finds no GutterMarker.destroy override, so no cm6 package observes the difference.
  - Observable to a caller-defined marker with toDOM and destroy given as initialSpacer: its destroy runs when updateSpacer replaces it but not when the gutter or the editor is destroyed.
  - Could not verify by running cm6: S1 writes no fixtures.
- **Blocks.** The gutter chunk's specification of marker lifecycle (S2), after the dispositions call for view.cm6.261-265, view.cm6.330-331.
- **Raised by.** spec-auditor, 2026-12-19 (as `F5.Q2`, item `view.cm6.265`)

## Q23. Theme classes copied onto a caller's panel container stay on it after the editor stops using that container.
- **Found.**
  - mirrors/cm6/view/src/panel.ts:183-187 (PanelGroup.syncClasses): with a custom container, adds `view.themeClasses` to it and removes only the classes it applied before when the theme classes change.
  - mirrors/cm6/view/src/panel.ts:80-87 (panelPlugin.update) drops the old group on a container change and :119-122 (panelPlugin.destroy) syncs both groups to empty; neither path removes the classes (no other classList.remove in panel.ts).
  - mirrors/cm6/view/src/editorview.ts:528-532 (themeClasses): the base theme id, the light or dark base id and the facet's theme classes.
- **Open because.** The code settles that the classes stay; no comment, CHANGELOG entry or test says whether that is intended. No specification row or decision covers it.
- **Bears on it.**
  - Deduction, not run: after an editor with panels({topContainer: el}) is destroyed or reconfigured to another container, `el` keeps the editor's theme scope classes, so theme rules scoped to them (for example `.cm-panels` colors, theme.ts:244-266) keep matching inside `el` if it holds other content.
  - Observable only to callers that pass topContainer or bottomContainer; no cm6 package does (grep `topContainer\|bottomContainer` over mirrors/cm6 finds only panel.ts).
  - Bears on the open style model (what replaces CSS classes and theme scoping; docs/foundation/ferrum-foundation.md §6).
- **Blocks.** The panel chunk's specification of custom containers (S2), after the dispositions call for view.cm6.254, view.cm6.313-314.
- **Raised by.** spec-auditor, 2026-12-19 (as `F5.Q3`, item `view.cm6.313`)

## Q24. A block wrapper element reused from the tile cache keeps its old `cm-wrapper-partial-top` class state when the new wrapper tile's partial state differs.
- **Found.**
  - mirrors/cm6/view/src/tile.ts:270 (BlockWrapperTile.constructor): the tile's attributes are the wrapper's plus class `cm-wrapper-partial-top` when `partial`.
  - mirrors/cm6/view/src/tile.ts:282-286 (BlockWrapperTile.of): AttrsDirty is set only when no element is given; Tile.sync (tile.ts:69-76) writes attributes only when AttrsDirty is set.
  - mirrors/cm6/view/src/buildtile.ts:217-218 (TileBuilder.getBlockPos): partial = wrap.from < lastGapEnd; the element comes from cache.find(BlockWrapperTile, t => t.wrapper.eq(wrap.wrapper)), and BlockWrapper.eq (decoration.ts:413-416) compares tag and attributes only, not the partial state.
  - Wrapper tiles enter the cache when the update walks past them (buildtile.ts:399 reuseWalker.enter, :500 preserve's enter).
- **Open because.** cm6's code settles what happens (the element keeps its previous attributes); it does not say whether that is intended. No comment or CHANGELOG entry mentions the partial class with reuse (grep `partial` in mirrors/cm6/view/CHANGELOG.md). No specification row or decision covers it.
- **Bears on it.**
  - Deduction, not run: when a wrapper's start moves into or out of a block gap between two updates (scrolling across the wrapper's start), and the changed range reuses the cached wrapper element, the element shows or lacks `cm-wrapper-partial-top` (base theme: top border width and top padding forced to 0, theme.ts:93-96) contrary to the new tile's domAttrs. The tile's domAttrs are right; only the element's class is stale until something marks its attributes dirty (a DOM mutation seen by DOMObserver, domobserver.ts:429-431).
  - Observable to users as a missing or extra top border/padding of a wrapper; to Ferrum's render model, as whether a reused wrapper's attributes are re-derived from the tile.
  - Could not verify by running cm6: S1 writes no fixtures; a browser run with a BlockWrapper and a viewport crossing its start would show it.
- **Blocks.** The render chunk's specification of block wrappers (S2 `render`), after the dispositions call.
- **Raised by.** spec-auditor, 2026-12-19 (as `F6.Q1`, item `mirrors/cm6/view/src/tile.ts:282 BlockWrapperTile.of`)

## Q25. Three conditions in the tile update path are, as written, always false or always true, so the branches they guard do not run as their structure suggests.
- **Found.**
  - mirrors/cm6/view/src/tile.ts:562 (TilePointer.advance): `!next.isComposite` reads the method without calling it, so it is always false; the skip-whole test reduces to `!walker || walker.skip(...) !== false`.
  - mirrors/cm6/view/src/buildtile.ts:459 (TileUpdate.preserve): `to > 0 || from < tile.length` is true for every widget with non-zero length, partly or wholly covered; only zero-length widgets reach `this.cache.reuse(tile)` at :461.
  - mirrors/cm6/view/src/buildtile.ts:194 (TileBuilder.updateBlockWrappers): `this.wrapperPos > this.pos + C.WrapperReset` cannot hold, since wrapperPos is set to pos at :206 and pos never decreases during one build (it only grows at :65, :111, :119, :125, :134, :145, :153, and is set to composition.range.toB at :99).
- **Open because.** cm6's code settles what runs; whether Ferrum reproduces the conditions as written or as their structure suggests is not settled by the code, the specification or a decision in force. No comment or CHANGELOG entry explains them.
- **Bears on it.**
  - Deduction, not run, for each: (1) both walkers return false from skip only for composite tiles (buildtile.ts:397 reuseWalker; :491-492 preserve's fallback reached only by BlockWrapperTile), so the result is the same either way. (2) a wholly preserved replacing widget gets a new WidgetTile on the same element (maybeReuse marks it Reused.DOM, so destroyDropped does not destroy it, docview.ts:581-587) instead of keeping the tile; the new tile's flags keep only the widget bits (Synced dropped), so it is synced again, with no attribute write; the element and widget are the same. (3) when pos jumps far, the wrapper cursor is walked forward instead of reset with goto; the open wrappers are the same, the cost is a walk over the wrappers in between.
  - None of the three changes the DOM by this deduction; they bear on cost and on whether Ferrum's render model mirrors cm6's structure.
- **Blocks.** The render chunk's specification of the tile update (S2 `render`), after the dispositions call.
- **Raised by.** spec-auditor, 2026-12-19 (as `F6.Q2`, item `mirrors/cm6/view/src/buildtile.ts:373 TileUpdate`)

## Q26. The missed-compositionend workaround in the EditContext `textupdate` handler tests neighbouring characters with a regex that does not match letters and digits as its names say.
- **Found.**
  - mirrors/cm6/view/src/domobserver.ts:624-627 (EditContextManager.constructor, handlers.textupdate): after a deletion during composition, `!/[\\p{Alphabetic}\\p{Number}_]/.test(context.text.slice(updateRangeStart - 1, updateRangeStart + 1))` calls `handlers.compositionend`.
  - The literal has doubled backslashes and no `u` flag, so it is a character class of the literal characters `\\ p { A l h a b e t i c } N u m r _`. Run in node (the regex copied from the source line): "a" true, "A" true, "p" true, "\\" true, "{" true; "x" false, "z" false, "q" false, "1" false, "5" false, "é" false, " " false.
  - The same class is built from a string with `new RegExp("[\\p{Alphabetic}\\p{Number}_]", "u")` at mirrors/cm6/state/src/charcategory.ts:16, mirrors/cm6/merge/src/diff.ts:379 and mirrors/cm6/autocomplete/src/word.ts:9, where the string escape turns `\\p` into `\p` and the class means letters, numbers and `_`.
  - mirrors/cm6/view/CHANGELOG.md 6.44.0: "Don't get stuck in composing state when the browser fails to fire a compositionend event."; the code comment cites https://discuss.codemirror.net/t/a/9514.
- **Open because.** Reproducing the code as written and reproducing the evident intent give different composition-end behaviour; cm6's code, the specification rows and the decisions in force (`.claude/rules/decisions.md`) do not say which one Ferrum's input layer follows, and input/IME ownership is open (docs/foundation/ferrum-foundation.md §6).
- **Bears on it.**
  - Observable on Android with EditContext only (domobserver.ts:87-93): during a composition, a deletion next to a character outside that literal set (most letters, all digits, non-ASCII letters) ends the composition (`inputState.composing = -1`, `compositionFirstChange = null`), so later changes of the same IME session are no longer tagged `input.type.compose` (mirrors/cm6/view/src/domchange.ts:277-286) and a drifted composition is reset (domobserver.ts:665-669); next to one of `a A b c e h i l m p r t u N _ { } \\` it does not.
  - Deduction: the reading with `\p{…}` classes would end the composition only next to non-word characters (spaces, punctuation), which matches the forum workaround's comment; not verified in a browser.
  - No cm6 test covers this path (grep `compositionend` over mirrors/cm6/view/test finds the composition tests in webtest-composition.ts, which do not use EditContext; not checked further).
- **Blocks.** The S1 dispositions call for `EditContextManager.constructor` and the input contract question of docs/foundation/ferrum-foundation.md §6, and any later fixture of EditContext text updates.
- **Raised by.** spec-auditor, 2026-12-19 (as `F7.Q1`, item `mirrors/cm6/view/src/domobserver.ts:577 EditContextManager.constructor`)

## Q27. `isEmptyToEnd` loops over the siblings after `node` but tests `node` itself on each step, so the line-break decision it feeds does not depend on those siblings.
- **Found.**
  - mirrors/cm6/view/src/domreader.ts:130-133 (isEmptyToEnd): `for (let cur = node.nextSibling; cur && node != end; cur = cur.nextSibling) { let tile = Tile.get(node); if (!tile?.isWidget()) return false; ... }` reads `node` and compares `node != end`, never `cur`.
  - As written: false when `node` has a next sibling, `node != end`, and `node` has no widget tile; for a widget tile, false when its `overrideDOMText` is non-empty (:135-137); true when `node` has no next sibling.
  - Callers: mirrors/cm6/view/src/domreader.ts:36 (DOMReader.readRange, climbing out of a parent whose tile has `breakAfter`, or a block element without tile) and :65 (an empty block element without tile) add a U+FFFF line break only when `isEmptyToEnd` is false.
  - The function's name, its `widgets` collection and its `overrideDOMText` check describe 'only widgets without DOM text follow up to `end`'; no code comment or CHANGELOG entry mentions it (grep `isEmptyToEnd` over mirrors/cm6/view).
- **Open because.** The text `DOMChange` reads (mirrors/cm6/view/src/domchange.ts:30-35) is diffed against the document, so its line breaks decide the change dispatched; the code as written and the reading its structure suggests differ when a line tile with `breakAfter` is followed only by widget tiles before `end`. cm6's code is the only source and it is self-inconsistent here; no decision in force covers it.
- **Bears on it.**
  - Deduction from the code, not run: with the code as written, leaving a line whose tile has `breakAfter` adds a break whenever the line's DOM has any next sibling; with the `cur` reading, no break is added when only widgets without override text follow up to `end`.
  - Observable only through DOM-change reading (typing, IME, spell-check in the browser), so a native surface that does not read text back from a DOM does not meet it; whether Ferrum keeps a DOM reader at all is the open input contract (docs/foundation/ferrum-foundation.md §6).
  - Not verified: whether the tile tree ever puts a widget tile as a DOM sibling after a line with `breakAfter` within one reading range (mirrors/cm6/view/src/tile.ts not read for this).
- **Blocks.** The S1 dispositions call for `DOMReader.readRange` and `isEmptyToEnd`, and any S2 fixture of DOM-change reading.
- **Raised by.** spec-auditor, 2026-12-19 (as `F7.Q2`, item `mirrors/cm6/view/src/domreader.ts:128 isEmptyToEnd`)

## Q28. The diff that turns read DOM text (and EditContext text) into a change compares UTF-16 code units and can place a change boundary inside a character, a position D1 positions cannot express.
- **Found.**
  - mirrors/cm6/view/src/domchange.ts:292-297 (findDiff): common prefix and suffix by `charCodeAt`; the overlap shift (:303-313) moves `from` by code units.
  - Run in .harness/view (cm6 6.44.3 source): `findDiff("a\u{1F600}b", "a\u{1F601}b", 0, null)` = {"from":2,"toA":3,"toB":3}: the change replaces only the low surrogate (offsets 2..3) of the emoji at 1..3.
  - Callers: mirrors/cm6/view/src/domchange.ts:120 (applyDOMChange, text read from the DOM) and mirrors/cm6/view/src/domobserver.ts:596 (EditContextManager textupdate, whose offsets `updateRangeStart`/`selectionStart` are the platform's UTF-16 offsets into the context text).
  - D1 (`.claude/rules/decisions.md`): positions count UTF-8 bytes.
- **Open because.** D1 fixes the unit of positions but not how a diff boundary that falls inside a character in one encoding is expressed; a byte-wise prefix splits multi-byte UTF-8 characters too (é U+00E9 and è U+00E8 share the first byte 0xC3, deduction). cm6's code works on code units only and does not settle it.
- **Bears on it.**
  - In cm6 the split change is valid: the document ends up with a well-formed pair, and `findDiff` is exported for `EditContextManager` (domobserver.ts:7).
  - Observable in the change set: a fixture recording the change of an emoji or accented-letter replacement (IME, autocorrect, spell-check) would show from/to inside the character in cm6 and cannot be reproduced position-for-position under D1; the inserted text is a lone surrogate.
  - Applies to every text the DOM reader or an IME hands back where old and new characters share leading code units (surrogate pairs share the high surrogate for nearby emoji) or leading UTF-8 bytes.
- **Blocks.** The S1 dispositions call for `findDiff`, `applyDOMChange` and `EditContextManager`, and the position mapping of any later DOM-change or IME fixture.
- **Raised by.** spec-auditor, 2026-12-19 (as `F7.Q3`, item `mirrors/cm6/view/src/domchange.ts:290 findDiff`)
