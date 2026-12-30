# ferrum-view: questions for the consultant

Open questions only (`docs/workflow/README.md` §3). Ids are stable and never reused. Entries raised before the crate's specification starts are read at its S0.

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
  - through a base reference (`Deref` of a subclass) Rust calls the base's `map_desc` and `to_json`, cm6 the override (Q65, same entry; `docs/parity/ferrum-state/design.md` §3);
  - the view-receiving `Command` of D5 (`.claude/rules/decisions.md` D5; `ferrum-foundation.md` §6 D5);
  - modules are public beside the flat exports, two paths per item, decided with the facade (same entry, "Raised by me");
  - the candidates `state.imp.009` (calls that take a position from outside the program, without a panic) and `state.imp.011` (short forms of calls whose cm6 defaults are the common case), whose `when` is this crate's specification or later (`docs/parity/ferrum-state/raw/improvements.jsonl`);
- **Open because.** Each was left to the crate whose callers decide it; none is decided. D13 for the view and the failures that end the process were decided at S5 call 2 (`docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 2 (1)"); the rest is call 13's.
- **Bears on it.** Each is read against how `@codemirror/view`'s code calls `@codemirror/state` (`docs/parity/ferrum-state/raw/xc.jsonl`, 184 rows for this crate). A change to `ferrum-state`'s API that one of them needs follows `docs/workflow/README.md` §4 "The public API during the foundation".
- **Blocks.** The design of `ferrum-view` (S5); the skeleton approval of `ferrum-view`.
- **Raised by.** The consultant, from Q121 and Q128 of `ferrum-state`, 2026-11-24; the failures that end the process, the consultant at the maintainer's question, 2026-12-16.

## Q64. The reason recorded for scrollPastEnd names a height its code does not use
- **Found.**
  - docs/parity/ferrum-view/raw/inventory.jsonl, row view.cm6.188, reason: "Pads the content's bottom so its last line can scroll to the top, from the editor's measured height and the last line's (scrollpastend.ts:4-28, D4)"
  - mirrors/cm6/view/src/scrollpastend.ts:10-11 subtracts view.defaultLineHeight, not the last line's height
  - F0268 (S4 layer matcher, oracle/cm6/layer/gen-s4.ts): a 100 px block widget on the last line leaves the scrollPastEnd padding at 273.109375, the same as without it
- **Open because.** The reason is the consultant's field (S1 dispositions); a reading of the code does not settle what the disposition meant by it.
- **Bears on it.**
  - The verifier of S4 item 3 reads reason texts against the code; S5 and the design read the reason as the item's premise
  - Where the last line is taller than the default (a block widget, wrapping), the two heights give different padding
- **Blocks.** Nothing at S4's matcher (the behaviors cite the code); the reason text at S5.
- **Raised by.** spec-auditor (layer lister, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question layer-q7, item view.cm6.188).

## Q67. startHover measures 'the character before the position' as the position minus one, which under D1 is one byte back, inside any multi-byte character.
- **Found.**
  - mirrors/cm6/view/src/tooltip.ts:687 (HoverPlugin.startHover): `side < 0 ? (pos ? view.coordsForChar(pos - 1) : null)`; the character's width (at least defaultCharacterWidth) bounds how far the pointer may be from the position (:689-690). Behavior view.HoverPlugin.startHover.B6.
  - In cm6 `pos - 1` is one UTF-16 unit back: for an astral character it is the middle of its surrogate pair, and coordsForChar there returns the whole character's box: probe docs/parity/ferrum-view/oracle/cm6/tooltip/probe-page-wide.ts, case 'astral emoji' ('a\u{1F600}b': coordsForChar(1) and coordsForChar(2) both [14, 30]).
  - DocView.coordsForChar resolves the position to a text tile and measures from the offset to the next cluster break (mirrors/cm6/view/src/docview.ts:369-394), so a position inside a character measures from there to the cluster's end.
  - A consumer does the same arithmetic on the source's pos: lint searches pos - (side < 0 ? 1 : 0) (mirrors/cm6/lint/src/lint.ts:257).
- **Open because.** D1 makes positions UTF-8 bytes. No decision in .claude/rules/decisions.md, the ferrum-view rows (raw/decisions.jsonl) or questions.md says what a '- 1' on a position becomes where cm6 means the previous character; CHANGELOG 6.44.0 ('hovering over the middle of wide characters would sometimes not trigger the hover tooltip') shows the line exists for wide characters, which are the multi-byte ones under D1.
- **Bears on it.**
  - Observable: whether a hover source is called at all when the pointer is left of a position whose previous character is not ASCII, and with which side; for ASCII text bytes and UTF-16 units agree.
  - In bytes, pos - 1 after a 3-byte CJK character or a 2-byte Latin letter lands inside it; after a 4-byte astral character it lands inside it as cm6's lands inside the surrogate pair. What coordsForChar answers for a position inside a character in Ferrum is the heights or render chunk's, not settled here.
  - The (b) run's fixtures for hover on non-ASCII text record cm6's results (probe-page-wide.ts: every x across 'a\u4e2db' and 'a\u{1F600}b' reaches the source; 8 px astral characters stop at 8 px past the line end).
  - Why cm6 does it: none found beyond the code; deduction: 'the character before' in UTF-16 units is one unit back for every BMP character, and the astral case works because coordsForChar extends to the cluster's end.
- **Blocks.** The (b) run's hover fixtures on multi-byte text (which positions Ferrum's replayer passes to the measurement), and S5's design of the hover geometry questions.
- **Raised by.** spec-auditor, tooltip (a), 2026-12-20 (chunk question tooltip-q1, item view.cm6.238).

## Q68. The time test that gates a re-measure on an intersection report holds on every call as written.
- **Found.**
  - mirrors/cm6/view/src/tooltip.ts:180-182 (tooltipPlugin.constructor, the IntersectionObserver callback): measureSoon when `Date.now() > this.lastTransaction - 50` and the last entry's intersectionRatio < 1.
  - lastTransaction is set to Date.now() at each update with transactions (tooltip.ts:216), so the test is false only when Date.now() is at or before lastTransaction - 50, that is when the clock goes back by 50 ms or more (S4 item 4's `tooltip` run).
  - Behavior view.tooltipPlugin.constructor.B3.
- **Open because.** cm6's code gives the result (a measure after every partial-visibility report); no comment or CHANGELOG entry states the intent of the 50 ms term. The disposition (S1 dispositions (3) point 3) makes visibility the surface's report under D4; it does not say whether the report is filtered by time.
- **Bears on it.**
  - Observable in cm6: a tooltip whose node becomes partly hidden is re-measured 50 ms later whatever the time since the last transaction (measureSoon coalesces).
  - Deduction, not verified: a form such as `Date.now() > this.lastTransaction + 50` would skip reports within 50 ms after a transaction (reports caused by the transaction's own re-placement); the code as written does not.
  - The page's IntersectionObserver is not driven by the runner's clock, so the (b) run's fixtures cannot easily reach the callback; what a surface reports in Ferrum is D4's.
- **Blocks.** S5's design of the surface's visibility report for tooltips (D4); no S2 fixture waits on it.
- **Raised by.** spec-auditor, tooltip (a), 2026-12-20 (chunk question tooltip-q2, item view.cm6.217).

## Q69. A hover tooltip asking for an arrow gets none when the hover host's view already exists.
- **Found.**
  - mirrors/cm6/view/src/tooltip.ts:618 (showHoverTooltipHost): the host's arrow is true when any hover tooltip has arrow.
  - mirrors/cm6/view/src/tooltip.ts:242-245 (tooltipPlugin.createTooltip): the arrow element is added only when the view is created; the host's view is kept across hover changes because create is the static HoverTooltipHost.create (:547-548, :55).
  - mirrors/cm6/view/src/tooltip.ts:334 (writeMeasure): the arrow's 7 px and 14 px apply only when the node holds a .cm-tooltip-arrow element.
  - Probe docs/parity/ferrum-view/oracle/cm6/tooltip/probe-page-hover.ts, case host: a first source without arrow, a second with arrow: the host Tooltip has arrow true, its node has no arrow child. Behavior view.showHoverTooltipHost.B3.
- **Open because.** cm6's code settles the result (no arrow until the host's view is rebuilt); whether it is intended is not stated in a comment or CHANGELOG entry, and no decision row covers it.
- **Bears on it.**
  - Observable: the host's placement (no arrow reserve or shift) and drawing (no arrow) depend on which hover source answered first; an arrow appears only when the host is recreated (all hover tooltips closed, then reopened with an arrow among the first).
  - Callers: no mirrored package sets arrow on a hover tooltip (grep of `arrow` over mirrors/cm6/{lint,autocomplete,lsp-client,language,search,merge}/src finds none); lint's and lsp-client's hover tooltips have none.
  - Top-level tooltips have the same rule: a kept view whose new tooltip turns arrow on gets no arrow (tooltip.ts:242, :61-63; deduction from the code, not probed).
- **Blocks.** Nothing in S2 (the fixtures record cm6's result); S5's design of the host, where it reproduces or not.
- **Raised by.** spec-auditor, tooltip (a), 2026-12-20 (chunk question tooltip-q3, item view.cm6.238).

## Q71. isOverRange takes a distance margin it never reads, and adds the document's top padding twice to its bottom limit.
- **Found.**
  - mirrors/cm6/view/src/tooltip.ts:783 (isOverRange): parameter `margin`, passed Hover.MaxDist 6 at :731, is not used in the body (:784-788).
  - mirrors/cm6/view/src/tooltip.ts:785: docBottom = view.documentTop + view.documentPadding.top + view.contentHeight, and documentTop already adds viewState.paddingTop (mirrors/cm6/view/src/editorview.ts:627).
  - Behavior view.isOverRange.B1.
- **Open because.** The code gives the results; whether contentHeight includes the paddings (then the bottom limit is past the document by one top padding) is the heights chunk's fact, not verified here; no comment or CHANGELOG entry explains either.
- **Bears on it.**
  - Observable: a range hover tooltip stays open while the pointer is below the last line within the extra padding (deduction); the 6 px distance the caller passes has no effect.
  - Not probed: the size of the extra band in the page (the content's top padding, 4 px under the base theme; deduction from the line box positions in probe-page-hover.ts, case coords).
- **Blocks.** Nothing in S2 (the fixtures record cm6's result); S5's design of the range test.
- **Raised by.** spec-auditor, tooltip (a), 2026-12-20 (chunk question tooltip-q5, item view.cm6.238).

## Q72. A hover field empties on an effect of any type whose value is the field.
- **Found.**
  - mirrors/cm6/view/src/tooltip.ts:851 (hoverTooltip's field update): `if (effect.is(closeHoverTooltipEffect) && !effect.value || effect.value == hoverState) value = []`; `&&` binds tighter than `||`, so `effect.value == hoverState` is tested on effects of every type.
  - view.hoverTooltip.B8 records the result as cm6 gives it.
- **Open because.** The doc comments of closeHoverTooltips (tooltip.ts:910) and closeHoverTooltip (tooltip.ts:913) do not describe it, and mirrors/cm6/view/CHANGELOG.md has no entry on it: whether the reach to foreign effect types is meant is not shown.
- **Bears on it.**
  - Observable: a caller's own effect type whose value is a hover field's `active` field clears that field's tooltips; setHover effects carry arrays and never match; for closeHoverTooltip(field) both readings give the same result.
  - Not run in cm6 for a foreign effect type (the lister writes from source).
- **Blocks.** Nothing in S4 (the behavior row records cm6's result); S5's design of the hover field's effects.
- **Raised by.** spec-auditor, tooltip lister (S4), 2026-12-25 (chunk question tooltip-q6, item view.cm6.238).

## Q73. hoverTooltip's hideOnChange option offers "touch", which no code tells apart from true.
- **Found.**
  - mirrors/cm6/view/src/tooltip.ts:815 types the option `boolean | "touch"`; its only read, tooltip.ts:832, tests truthiness: `options.hideOnChange && (tr.docChanged || tr.selection)`.
  - No other read of "touch" in mirrors/cm6/view/src/, and no package under mirrors/cm6/ passes hideOnChange (the lister's grep).
  - view.hoverTooltip.B3 records that "touch" acts as true.
- **Open because.** Neither the option's doc comment nor mirrors/cm6/view/CHANGELOG.md says what "touch" was meant to do.
- **Bears on it.**
  - An API that keeps three values makes two of them act alike to match cm6.
- **Blocks.** Nothing in S4; S5's Rust form of hoverTooltip's options.
- **Raised by.** spec-auditor, tooltip lister (S4), 2026-12-25 (chunk question tooltip-q7, item view.cm6.238).

## Q74. Two tooltips with one create function share one view after an update and have two at construction.
- **Found.**
  - mirrors/cm6/view/src/tooltip.ts:53-56 (TooltipViewManager.update): the scan of the old tooltips does not stop, so `known` is the last old index with the same create; line 61 gives that view to every new tooltip that matches it, so one view can stand at two indices, and its update runs once per index (line 63).
  - tooltip.ts:35-38 (the constructor) creates one view per tooltip with no matching.
  - The hover host's manager (tooltip.ts:555) is the same class.
  - Q9 of docs/parity/ferrum-view/questions.md is the create-identity question the inventory reason of view.cm6.217 cites.
- **Open because.** The code gives both outcomes; Q9 does not reach duplicate create values within one facet value, and no comment or CHANGELOG entry treats them.
- **Bears on it.**
  - Deduction, not run: in the shared case writeMeasure (tooltip.ts:322-378) places one DOM node twice, the second placement holding, and pushes the first index's rectangle into `others` (line 374); whether it happens depends on the tooltips being present at construction or arriving in an update.
- **Blocks.** The matcher's rows of view reuse in TooltipViewManager (S4).
- **Raised by.** spec-auditor, tooltip lister (S4), 2026-12-25 (chunk question tooltip-q8, item view.cm6.217).

## Q75. Tooltips' DOM order is reversed at creation and follows the facet's order after a change of parent.
- **Found.**
  - mirrors/cm6/view/src/tooltip.ts:240 and :250 (tooltipPlugin.createTooltip): each new node is inserted before the previous view's node; the constructor creates views in facet order (tooltip.ts:38), so the nodes stand in reverse order.
  - tooltip.ts:230 (tooltipPlugin.update): a changed parent appends every node in tooltipViews order.
  - tooltip.ts:561: hosted hover sections go after the previous one.
  - mirrors/cm6/view/CHANGELOG.md:907: "Make sure tooltips are ordered by extension precedence in the DOM."
- **Open because.** The CHANGELOG entry does not say which direction is the precedence order, and the two paths give opposite orders.
- **Bears on it.**
  - Every tooltip has z-index 500 (tooltip.ts:403), so DOM order decides which of two overlapping tooltips paints on top (overlap when a view's `overlap` is true, or after the one-pass avoidance at tooltip.ts:358-360): the stacking a surface reproduces (D4). Deduction, not run.
- **Blocks.** The matcher's rows of tooltip DOM placement (S4); the stacking order the core gives a surface.
- **Raised by.** spec-auditor, tooltip lister (S4), 2026-12-25 (chunk question tooltip-q9, item view.cm6.217).

## Q77. A scroll target set by a transaction is clipped to the document before the transaction and takes its margin from the configuration before the transaction, while it targets the selection after it.
- **Found.**
  - mirrors/cm6/view/src/editorview.ts:319 (EditorView.update): `if (e.is(scrollIntoView)) scrollTarget = e.value.clip(this.state)`; `this.state` is still the start state, since `viewState.update` runs after the loop (:321). mirrors/cm6/view/src/extension.ts:71-74 (ScrollTarget.clip) replaces a target whose `range.to` exceeds that document's length by a cursor at that length (assoc 0).
  - mirrors/cm6/view/src/editorview.ts:313 (EditorView.update): `this.state.facet(EditorView.cursorScrollMargin)`, the start state's margin, for a target built from `tr.state.selection` (:312), the new state's.
  - Probe docs/parity/ferrum-view/oracle/cm6/view/probe-editorview-a.ts, case scrollEffectClipOld: on "ab", one transaction inserting 8 characters at 0 with `EditorView.scrollIntoView(9)` gives a target at 2 although the new document has length 10 and position 9 exists in it.
  - Probe docs/parity/ferrum-view/oracle/cm6/view/probe-editorview-a.ts, case cursorScrollMargin.reconfiguredInSameTr: a transaction that reconfigures cursorScrollMargin from 9 to 40 and sets `scrollIntoView` gets margins 9.
  - Behaviors view.EditorView.update.B12, view.EditorView.update.B13.
- **Open because.** cm6's code is the specification; no code comment or CHANGELOG entry says the start state is meant (CHANGELOG 6.22.0, mirrors/cm6/view/CHANGELOG.md:985, introduces `scrollTo` and its clipping at the constructor, where the state is the one the target refers to). The effect's own position is mapped by the transaction's changes when the effect is mapped (StateEffect.map), but the effect inside the transaction that creates it refers to the new document by the doc comment of EditorView.scrollIntoView (editorview.ts:916-919, 'Returns an effect that can be added to a transaction to cause it to scroll the given position or range into view'). No decision in .claude/rules/decisions.md or docs/decisions/ferrum-view.md covers it.
- **Bears on it.**
  - Observable for a caller that inserts text and scrolls to a position in the inserted text in one transaction: the editor scrolls to the old end of the document instead. In the mirrors the callers place the effect with a change in the same transaction in search (mirrors/cm6/search/src/search.ts:69, the match range with a replacement selection) and goto-line (mirrors/cm6/search/src/goto-line.ts:48, selection only); deduction: those pass positions of an unchanged document, so they are not affected; a caller that pairs an insertion with a scroll to its end is.
  - The stale margin is observable only when the same transaction reconfigures cursorScrollMargin; no mirrored package provides the facet (used_by view 1).
  - Ferrum's positions are UTF-8 bytes (D1); the clip compares with the start document's length in the unit in force.
  - Not verified: whether any cm6 test depends on the clipping (no test of the chunk's files; webtest-draw#21 uses `y: "start"` on an unchanged document).
- **Blocks.** The (b) run's fixtures for view.EditorView.update.B12-B13 record cm6's values; the design of update's scroll-target step (S5) waits on whether the start state or the new state is the reference.
- **Raised by.** spec-auditor (view (a) run), 2026-12-20 (chunk question view-q1, item view.cm6.014).

## Q78. A focus change whose focusChangeEffect transaction is dropped is never delivered to the state.
- **Found.**
  - mirrors/cm6/view/src/editorview.ts:274-279 (EditorView.update): when the focus differs from `inputState.notifiedFocused`, `notifiedFocused` is set at once and the effect transaction is built from the new state, to be dispatched later.
  - mirrors/cm6/view/src/editorview.ts:343-344 (EditorView.update): the microtask dispatches it only when `this.state == dispatchFocus.startState`; otherwise it is dropped without retry.
  - mirrors/cm6/view/src/input.ts:881-890 (updateForFocusChange): the focus and blur handlers' 10 ms check dispatches only when `focus != notifiedFocused`, already equal by then.
  - Probe docs/parity/ferrum-view/oracle/cm6/view/probe-editorview-a.ts, case focusTransactionStale: with a focusChangeEffect registered, after focusing the content two dispatches run before the microtask; neither update has `focusChanged`, no update follows after the microtasks or the timers, and the effect is never applied. Case focusTransaction: with one dispatch the microtask's update carries the effect (true) and `focusChanged` true.
  - Behaviors view.EditorView.update.B5, view.EditorView.update.B6.
- **Open because.** cm6's code is the specification; no comment or CHANGELOG entry addresses a second update before the microtask. The view.cm6.014 reason assigns these branches to D8's input chunk, whose run has not happened; item view.cm6.059 (EditorView^focusChangeEffect, chunk input) is where the effect is consumed. No decision covers it.
- **Bears on it.**
  - Observable for an extension that keeps focus state in the editor state through focusChangeEffect: its field keeps the old focus value until the next focus change. No mirrored package outside view registers focusChangeEffect (grep of mirrors/cm6/*/src).
  - Happens when two updates run in the same task after a focus change: a focus event followed by a dispatch from a key handler or a plugin in the same task (deduction: the focus is noticed by the first update of that task, not by the focus event, editorview.ts:268).
  - cm6's reason for deferring is that the focus transaction must not run inside the update (UpdateState is Updating); the stale check prevents applying a transaction built on an outdated state (editorview.ts:344).
- **Blocks.** The input chunk's specification of view.cm6.059 and D8's focus path; the (b) run records cm6's values for view.EditorView.update.B6.
- **Raised by.** spec-auditor (view (a) run), 2026-12-20 (chunk question view-q2, item view.cm6.014).

## Q79. A measure request still queued when the measure loop reaches its round limit runs only when something else requests a measure.
- **Found.**
  - mirrors/cm6/view/src/editorview.ts:455-459 (EditorView.measure): at the seventh round the loop warns "Measure loop restarted more than 5 times" and breaks, leaving `measureRequests` as it is.
  - mirrors/cm6/view/src/editorview.ts:429 (EditorView.measure) sets `measureScheduled = 0`, so a requestMeasure during the measure schedules no frame (:598); the `finally` at :520 resets it to -1 without scheduling one.
  - Probe docs/parity/ferrum-view/oracle/cm6/view/probe-editorview-b.ts, case measureLoop: a request that re-queues itself in its write is read 6 times; afterwards 1 request is queued and `measureScheduled` is -1; 200 ms later it still has 6 reads; after an unrelated `requestMeasure()` it is read 6 more times (12) with a second warning.
  - Behavior view.EditorView.measure.B9.
- **Open because.** cm6's code is the specification; CHANGELOG 6.22.0 (mirrors/cm6/view/CHANGELOG.md:979) adds the termination for large scroll margins and says nothing of the requests left queued. No decision covers it.
- **Bears on it.**
  - Observable for a plugin whose measure request queues another request on each write (a layout that does not settle, for example tooltips that move each other): its last request waits for an unrelated update, so its write lands late.
  - The limit exists because the loop's termination depends on the browser's layout answers (stack note of view.EditorView.measure.B9); with a deterministic layout contract (D4, open) the number of rounds a layout needs is a property of the contract.
  - Not verified: whether a mirrored plugin reaches the limit in practice; the mirrored callers with keys (tooltip.ts:172, autocomplete tooltip.ts:74, lint.ts:637) request from update and docViewUpdate, not from their writes (deduction from those call sites).
- **Blocks.** The design of the measure cycle (S5, D4); the (b) run records cm6's values for view.EditorView.measure.B9.
- **Raised by.** spec-auditor (view (a) run), 2026-12-20 (chunk question view-q3, item view.cm6.017).

## Q81. A scroll request in a transaction is resolved against the state before the transaction
- **Found.**
  - mirrors/cm6/view/src/editorview.ts:319 (EditorView.update) runs e.value.clip(this.state) while this.state is still the old state; viewState.update runs at :321
  - mirrors/cm6/view/src/extension.ts:71-74 (ScrollTarget.clip) turns a range past that document's length into a cursor at its end
  - mirrors/cm6/view/src/editorview.ts:313 reads EditorView.cursorScrollMargin from the old state
  - blind entries of view.cm6.014: scrollIntoView effect past the start state's document end; cursorScrollMargin read on the start state
- **Open because.** Neither the code nor the doc comments (editorview.ts:917-943, :1134-1137) say whether the old state is meant; the constructor path clips against the state shown (editorview.ts:207).
- **Bears on it.**
  - Deduction, not run: an effect given in a transaction spec refers to positions in the new document (mirrors/cm6/state/src/state.ts:84-90), so a transaction that adds text and scrolls into it gets its target moved to the old document's end
  - A margin reconfigured in the same transaction is not used for its scroll
  - Callers of EditorView.scrollIntoView in search, commands and merge that also append text
- **Blocks.** The behaviors and fixtures of view.cm6.014 and view.cm6.049 at S4's matcher.
- **Raised by.** spec-auditor (view lister, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question view-q7, item view.cm6.014).

## Q82. With several cursorScrollMargin values the lowest-precedence one wins
- **Found.**
  - mirrors/cm6/view/src/editorview.ts:1139-1146 (cursorScrollMargin.combine) overwrites x and y with each input in facet order, so the last, lowest-precedence input is the result
  - blind entry of view.cm6.072: several values provided
- **Open because.** Other first-value facets of the package take the highest-precedence value (editable, extension.ts:99; cspNonce, editorview.ts:1210); the doc comment (editorview.ts:1134-1137) says nothing about several values.
- **Bears on it.**
  - An extension that sets the margin with Prec.high loses to a default-precedence value
  - The value is read for every transaction with scrollIntoView (editorview.ts:313-316)
- **Blocks.** The behaviors of view.cm6.072 at S4's matcher.
- **Raised by.** spec-auditor (view lister, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question view-q8, item view.cm6.072).

## Q84. A transaction that changes the phrases skips update listeners and the transaction's scroll and announce effects
- **Found.**
  - mirrors/cm6/view/src/editorview.ts:300-301 returns this.setState(state) before the update is created (:303)
  - setState (editorview.ts:357-384) creates no update, re-creates the plugins, clears measure requests and starts a view state with no scroll target
  - blind entries: view.cm6.014 phrases facet changed; view.cm6.062 phrases change
  - Decided in part: view-q6 (docs/decisions/ferrum-view.md "2026-12-24 · The chunks' questions before S3") has view.EditorView.update.B9 say that a phrases change drops the pending scroll target; the listeners and the announce effects are new facts
- **Open because.** The comment at editorview.ts:299 ("When the phrases change, redraw the editor") explains the redraw, not whether skipping listeners, scroll effects and announcements is intended.
- **Bears on it.**
  - Deduction, not run: listeners such as those of merge and lint miss a transaction that also changes the document; its scrollIntoView and announce effects do not apply
  - The focus check of editorview.ts:269-280 has already run before the return
- **Blocks.** The behaviors of view.cm6.014 and view.cm6.062 at S4's matcher.
- **Raised by.** spec-auditor (view lister, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question view-q10, item view.cm6.014).

## Q92. After the showPanel value changes once, the panel plugin treats every later update as a change of panels, which the lifecycle decided under Q21 does not describe.
- **Found.**
  - mirrors/cm6/view/src/panel.ts:64 (panelPlugin.constructor) is the only assignment of `this.input`; mirrors/cm6/view/src/panel.ts:91 (panelPlugin.update) compares `input != this.input` and assigns `this.specs` and `this.panels` (:106-107) but never `this.input`. Behavior view.panelPlugin.update.B4.
  - docs/parity/ferrum-view/oracle/cm6/gutter/probe-page-panel.ts, case P.stale: after one change of the showPanel value, a selection-only update removes a stray child put in the bottom group (only PanelGroup.syncDOM removes it), and a later one again; with a static showPanel input the stray is kept (staticUpdate); after a reconfiguration adds a second panel and removes it, the value is again unequal to the stored one and updates keep re-syncing (afterBack).
  - docs/parity/ferrum-view/oracle/cm6/gutter/probe-page-panel.ts, case P.top: a panel whose `top` changes moves to the other group, and gets destroy from the group it left, only in an update that takes the changed branch; with a showPanel value unchanged since the plugin's construction the change is never seen (view.panelPlugin.update.B6).
  - docs/parity/ferrum-view/oracle/cm6/gutter/probe-page-panel.ts, case P.container.static (the run decision view.cm6.251.d1 asks for): with a static showPanel value, reconfiguring panels() with an open panel destroys it and hides it (no group shows it), it keeps receiving update with dom disconnected, getPanel still returns it, and the editor's destroy calls no destroy on it; case P.container (value changed before): the panels are placed again in the same update, after destroy and update, without mount (view.panelPlugin.update.B1).
- **Open because.** Decision view.cm6.251.d1 (docs/parity/ferrum-view/raw/decisions.jsonl; docs/decisions/ferrum-view.md "S1 dispositions (4)" item 11) reproduces cm6's lifecycle as "a container change empties the group and destroys its panels, which keep receiving `update` until the next change of the `showPanel` value places them again without a new mount, and a panel whose `top` changes is destroyed by its old group while the new one shows it". That wording holds for a value never changed since construction; it does not say that after the first change every update (selection, focus, geometry) re-reads `top`, re-syncs both groups and calls update on every panel through the changed branch, so "the next change" is any update. cm6's code and CHANGELOG (mirrors/cm6/view/CHANGELOG.md has no entry on it) do not say whether the missing assignment is intended.
- **Bears on it.**
  - Observable: whether a panel's `top` change, a container change, or DOM put into a group by client code is acted on at the next update depends on the history of the showPanel value since the plugin was created, not on the update itself.
  - Callers: search, lint and lsp-client provide showPanel.from(field, ...) (mirrors/cm6/search/src/search.ts:378, mirrors/cm6/lint/src/lint.ts:242, mirrors/cm6/lsp-client/src/references.ts:58) and dialogs showPanel.computeN (mirrors/cm6/view/src/dialog.ts:86); each opening of a search panel or a dialog changes the value, so in real editors the changed branch is the normal state after the first panel opens. Deduction: a Ferrum port that assigns the input would differ from cm6 only in histories where the value changed and then an update without a value change re-places panels.
  - Cost: the changed branch runs indexOf over specs and syncs both groups at every update: O(panels^2) per update (view.panelPlugin.update.B3).
  - Why cm6 does it: none found (no code comment; the structure compares identity to skip work, which the missing assignment defeats). Not verified whether later cm6 versions changed it: the pinned mirror is the only source read.
- **Blocks.** The fixtures and the (b) run's golden notes for view.panelPlugin.update.B1, B4 and B6 (which history to record as the case), and the S5 evaluation of view.imp.014.
- **Raised by.** spec-auditor (gutter, part a), 2026-12-20 (chunk question gutter-q1, item view.cm6.251).

## Q93. A caller that includes the dialog's close effect in the transaction it dispatches from the result's handler, as showDialog's documentation asks, still gets showDialog's own close transaction first, unless the window lacks queueMicrotask.
- **Found.**
  - mirrors/cm6/view/src/dialog.ts:39-42 (showDialog doc comment): "You are encouraged, if your handling of the result of the promise dispatches a transaction, to include the `close` effect in it. If you don't, this function will automatically dispatch a separate transaction right after."
  - mirrors/cm6/view/src/dialog.ts:56-62 (showDialog): `result` is `promise.then(form => { queue(check); return form })`; the check (:59-60) is queued with view.win.queueMicrotask before `result` resolves, so it runs before any handler the caller attached to `result`; with the setTimeout(f, 10) fallback (:57) it runs after. Behavior view.showDialog.B2.
  - docs/parity/ferrum-view/oracle/cm6/gutter/probe-page-dialog.ts, case D.submit: callerCloses (queueMicrotask present) transactions with effects in order [auto, caller]; callerClosesFallback (queueMicrotask removed) [caller]. Case D.fallback: the automatic close at 10 ms of the runner's clock, not at 9.
  - mirrors/cm6/view/CHANGELOG.md:77: "Fix an issue where the promise returned by `showDialog` might not resolve if you close the dialog programatically." (the only dialog entry found).
- **Open because.** The code and its documentation disagree for the queueMicrotask path, which every current browser takes; no specification row or decision covers the order of the two transactions.
- **Bears on it.**
  - Observable: one extra transaction (with the close effect, which then changes nothing in the dialog field) on every dialog result whose handler closes the dialog itself; update listeners and history see two transactions where the documentation describes one.
  - Callers: goto-line dispatches the close with its selection change in the result's handler (mirrors/cm6/search/src/goto-line.ts:28, :31, :48) and lsp rename likewise (mirrors/cm6/lsp-client/src/rename.ts:39-40); both get the automatic transaction first. Deduction from the code, not probed with those packages.
  - Why cm6 does it: the deferral exists so the caller's promise code can add the effect itself (doc comment); microtasks and Promise ordering are cm6's stack (one JavaScript thread). The editor need: the dialog closes once its result is delivered.
- **Blocks.** The fixture of view.showDialog.B2 (which order the replayer expects) and the form of Ferrum's result delivery at the design.
- **Raised by.** spec-auditor (gutter, part a), 2026-12-20 (chunk question gutter-q2, item view.cm6.255).

## Q98. Moving up from a line below the viewport lands on the viewport's last line, not on the line above the start.
- **Found.**
  - mirrors/cm6/view/src/cursor.ts:202 (posAtCoords): under a vertical scan a text block is used at once only when it lies beyond the viewport in the scan direction (moving up: block.to < viewport.from; moving down: block.from > viewport.to); :204-205 then need docView.coordsAt, which is null for a line not drawn; :207-208 step half a text height past the block and repeat.
  - Probe docs/parity/ferrum-view/oracle/cm6/motion/probe-page-motion.ts, case vertical.outsideViewport (600 lines "line i" plus i % 40 "x", editor 200 px high, viewport 0-943 at scrollTop 0, start at line 500 offset 3, start rectangle null): down gives "14469 a-1 g24" (line 501, at its end through the estimate of decision view.cm6.035.d1); up gives "902 a1 g24", on line 36, the last line of the viewport.
  - Behaviors view.EditorView.moveVertically.B11, view.EditorView.posAtCoords.B6, .B8.
- **Open because.** The decision view.cm6.035.d1 (docs/decisions/ferrum-view.md:237, Q17) reproduces posAtCoordsImprecise's estimate outside the viewport; this result comes from the scan loop before the estimate is reached, which that decision does not name. The code's comment (cursor.ts:193-195) gives the scan's purpose (skip widgets and line padding), not the asymmetry.
- **Bears on it.**
  - Why: none found in comments or mirrors/cm6/view/CHANGELOG.md; the test at :202 covers only the side of the viewport the motion moves away from (deduction).
  - Cost: one elementAtHeight and one coordsAt per line between the start and the viewport (about 460 lines in the probe, from line 499 up to line 37), inside one keypress.
  - Who: cursorLineUp and selectLineUp (mirrors/cm6/commands/src/commands.ts:207, :390), cursorPageUp/selectPageUp (:237, :399) and addCursorVertically (:497) with a selection head outside the viewport (after a programmatic selection, or scrolled away without moving it).
  - In a browser the selection is usually scrolled into view before such a motion; whether a head can sit below the viewport when the command runs depends on the caller (not verified).
- **Blocks.** The (b) run's fixture of moveVertically past the viewport (the card's decision line) records this case as cm6 behaves; the implementation of the vertical scan waits on whether to reproduce it.
- **Raised by.** spec-auditor, motion (a) part 2, 2026-12-20 (chunk question motion-q5, item view.cm6.032).

## Q162. No cm6 run gives the view's result for a document of 1e9 or more UTF-16 units, so the gutters' walk of markers past position 1e9 has no reference value
- **Found.**
  - `HeightMap.build` (`mirrors/cm6/view/src/heightmap.ts:727-731`) calls `RangeSet.spans(decorations, from, to, builder, 0)` over the changed range, `[0, length]` when a view is created. `RangeSet.spans` (`mirrors/cm6/state/src/rangeset.ts:415-441`) leaves its loop only when `cursor.to > to` (`:437`), and past the last range the cursor's `to` is `C.Far` = 1e9 (`:817-818`, `:99`).
  - `docs/parity/ferrum-view/oracle/cm6/gutter/probe-mut-far.mts` (Node): `RangeSet.spans([], 0, to)` returns for `to` = 999,999,999 and does not return within 20 s for 1e9 and 1,000,009,999.
  - `oracle/cm6/gutter/probe-mut-unrecorded.ts` (page): a view over 100,000 lines of 9,999 characters (length 999,999,999) builds in about 300 ms and draws line 100,000's marker and number; over 100,001 such lines (1,000,009,999) it was stopped by its 600 s timeout.
  - `advanceCursor` (`mirrors/cm6/view/src/gutter.ts:276`) tests `cursor.value` before `cursor.from <= pos`. Past its last range a cursor's `from` is 1e9 and its value null (probe-mut-unrecorded.ts case cursorEnd), so the order of the two tests decides whether the walk ends for a line block whose `from` is 1e9 or more. Row 158 of `raw/gutter-mutants.jsonl` (op R, the right side read also when value is null) survived: no fixture reaches such a line block. It is settled as an unrecorded difference on `view.advanceCursor.B1`'s `golden_note`, which names this question.
- **Open because.** D17 (`.claude/rules/decisions.md`) holds positions up to `isize::MAX` and asks, where cm6 combines a held value with its ±1e9 sentinel, for cm6's result for every held value; here cm6 gives none. `ferrum-state` decided the state's side: `RangeSet::spans` and `RangeSet::eq` return where cm6 does not, with a patch of cm6 as the reference (`docs/parity/ferrum-state/raw/decisions.jsonl` `state.cm6.190.d2`, `state.cm6.189.d2`); an ended cursor reports from and to 1e9 (`state.cm6.187.d1`); improvement `state.imp.006` is scheduled for this crate's specification. No decision of `ferrum-view` says what the view gives for such a document or which reference its conformance uses, and the gutter rows (`view.advanceCursor.B1`, `view.cm6.260`) state results only below 1e9.
- **Bears on it.**
  - `C.Far` is commented "A large (fixnum) value to use for max/min values" (`mirrors/cm6/state/src/rangeset.ts:98-99`): a limit of cm6's stack (a small integer of the JavaScript engine), not of the editor's need. Neither `CHANGELOG.md` of state or view mentions `1e9` or `C.Far`.
  - Under D1 positions are UTF-8 bytes, so the length at which Ferrum's own sentinel is met differs from cm6's for non-ASCII text (about 333 million CJK characters reach 1e9 bytes; `state.imp.006`'s note). Deduction.
  - If Ferrum's view is built for such a document (as `state.cm6.190.d2` makes `spans` return), the walk ends only by testing the value first, as `gutter.ts:276` does; comparing the ended cursor's `from` (1e9) with the line block's would not end it. Deduction from the code; no run can show it.
  - Observable for an application opening a text of about 1 GB (ASCII), or less in bytes for non-ASCII text. No mirrored consumer was searched for documents of that size.
  - The gutter fixtures cannot carry such a case: the page cannot build the view, and a replayer would need a document of 1e9 or more units per fixture.
- **Blocks.** The disposition of mutant row 158 and the reference of the gutters' conformance for documents of 1e9 or more UTF-16 units, from S5 (design) on.
- **Raised by.** The spec-auditor of the S4 survivor run of `gutter` (its `gutter-q4`), 2026-12-26; moved here by the orchestrator.

## Q167. An update that moves the scroll anchor's line is compensated by the next measure only when that measure sees a change of its own, so the visible text shifts after some edits above the viewport and not after others
- **Found.**
  - `mirrors/cm6/view/src/editorview.ts:454` (`EditorView.measure`): the loop breaks when `ViewState.measure` returns 0, no request is queued and there is no scroll target, before the drift check and compensation at `:488-515`; the anchor the update stored (`mirrors/cm6/view/src/viewstate.ts:230-242`, `ViewState.update`) is then dropped (`:437`).
  - F0384 (case `mut4.measure.quietRoundAnchorMoved`, `view.EditorView.measure.B8`): in a 300 px editor of 2000 lines scrolled to 10000 px, a 100 px block widget added before line 1 by reconfiguring a compartment moves the anchor's line down by 100 px in the update; the frame's measure calls no update listener and `scrollTop` stays 10000, so the text in view moves down by 100 px. Mutant row 263 of `raw/view-mutants.jsonl` (`:454` forced false) gives another output there.
  - `view.EditorView.measure.B19` (probe `oracle/cm6/view/probe-editorview-b.ts`, case `scrollAnchor`): inserting 11 lines at 0 in the same editor moves `scrollTop` to 10224, and the anchor's line keeps its place.
  - Probe `oracle/cm6/view/probe-mut-4-anchor.ts`: after the update, `ViewState.measure` returns 2 (Height) for a line break inserted at 0 and for positions 0-10 deleted, and 0 for the 100 px widget added at 0, though the anchor's line moved by +22.39, -111.95 and +100 px in the three cases.
- **Open because.** cm6's code gives the behavior and the fixture records it; neither the comments at `:454` and `:488-515`, nor `CHANGELOG.md`, nor the rows of `view.cm6.017` say whether the compensation is meant to depend on the measure seeing its own change. Which edits get the Height flag depends on how the height map re-estimates the nodes the update marked outdated (the run's deduction from the probe's flags, not traced to the line that sets `heightChangeFlag`).
- **Bears on it.**
  - The editor's need behind the anchor: the text the person reads does not jump when heights above it change (stack note of `view.EditorView.measure.B18`; `mirrors/cm6/view/CHANGELOG.md:287`, 6.39.16).
  - Observable to an embedder and the person: a block widget, a decoration change, or any update whose height change the next measure does not flag, moves the visible text; a text insertion above the viewport does not.
  - A Ferrum that compensates every drift the update made differs from cm6 on F0384 and on every case where the measure finds nothing changed; one that reproduces `:454` reproduces the shift.
  - The page's own scroll anchoring does not hide it: the scroller has `overflow-anchor: none` (`mirrors/cm6/view/src/theme.ts:52`).
- **Blocks.** Nothing in S4; the design of the measure cycle at S5 (D4), and whether F0384 is a deviation row.
- **Raised by.** The spec-auditor of the S4 survivor run of `view`, part 4 (its `view-q15`), 2026-12-26; moved here by the orchestrator.

## Q185. Whether a gutter sync detaches turns on the unit positions are counted in
- **Found.**
  - mirrors/cm6/view/src/gutter.ts:171-173 (gutterView.update): detach = overlap of the previous and the new viewport < 0.8 x the new viewport's length, both in document positions (UTF-16 code units in cm6)
  - Fixtures F0254-F0257 (case G.detach.edge): ascii, an overlap of 252 of 315 does not detach and 251 of 314 does; astral, [0, 469] then [25, 580] (444 = 0.8 x 555) does not, [0, 469] then [25, 582] (444 of 557) does. In UTF-8 bytes (D1) the astral viewports are [0, 902] then [47, 1103] (855 of 1056, 0.8097) and [0, 902] then [47, 1107] (855 of 1060, 0.8066): F0257's scroll, which detaches in cm6, gives a ratio above 0.8 in bytes (computed from the fixtures' documents, not run)
  - Detaching is observable: view.gutterView.syncGutters.B2 (a marker's toDOM that reads the editor's DOM finds neither container during a detaching sync, fixture F0250; the after-container moves after the elements other extensions appended to the scroller, fixture F0234); scroll.mutations of F0255 and F0257 list the removals and additions
- **Open because.** D1 fixes positions in UTF-8 bytes; the ratio is a heuristic over positions and cm6's code gives no unit of its own for it. The hazard of view.gutterView.update.B1 used to say the detach changes no result, which syncGutters.B2's fixtures contradict. No decision in .claude/rules/decisions.md or docs/decisions/ferrum-view.md says whether a heuristic computed on positions keeps cm6's UTF-16 counts or takes D1's bytes, and view.cm6.260 is disposed CONTRACT with the drawn columns the surface's.
- **Bears on it.**
  - Why cm6 does it: the comment at gutter.ts:168-170 ("Detach during sync when the viewport changed significantly (such as during scrolling), since for large updates that is faster"): a cost of the browser DOM, not an editor need. The 0.8 and the unit are tuning, with no CHANGELOG entry (searched mirrors/cm6/view/CHANGELOG.md for detach and gutter).
  - Observable to: a client GutterMarker whose toDOM reads the editor's DOM, and anything that reads the order of the scroller's children after a scroll (drawSelection's layers, F0234). For ASCII text bytes and UTF-16 units agree, so only documents with non-ASCII text in the viewports can differ, and only near the threshold.
  - Whether Ferrum's gutter surface removes and reinserts anything at all is the surface's (D4 open); if it does not, the difference has no reader.
- **Blocks.** The hazard of view.gutterView.update.B1 and the replay of F0254-F0257 at S5.
- **Raised by.** spec-auditor, second sample fix run of gutter, 2026-12-30 (chunk question gutter-q6, item view.cm6.260).

## Q198. Under EditorState.lineSeparator, the document reads the view and extension fixtures record cannot tell a line break from a lone "\n" inside a line
- **Found.**
  - The extension combination programs with ext.lineSeparator "\r\n" (docs/parity/ferrum-view/oracle/cm6/extension/gen-combo.ts, P5; fixtures/extension.jsonl F0255, F0267, F0302, F0310, F0344, F0417, F0425 at the committed seed) record the update listener Ls's fields changes, changedRanges and doc. Its doc field is u.state.doc.toString() (docs/parity/ferrum-view/oracle/cm6/extension/interp.ts, fields "doc"), which is Text.sliceString(0) with lineSep "\n" (mirrors/cm6/state/src/text.ts:132, :211), whatever the state's separator: an inserted "p\nq", which the separator keeps as one line holding a "\n" character (mirrors/cm6/state/src/state.ts:185 toText; ChangeSet.of with the separator, :178), and an inserted "p\r\nq", which it splits into two lines, give the same doc string.
  - The same holds for view.doc and the listener field doc of docs/parity/ferrum-view/oracle/cm6/view/interp.ts (view.state.doc.toString(), u.state.doc.toString()), read after every action of view's gen-combo.ts, whose programs install ext.lineSeparator "\r\n" with chance 0.5 of those whose breaks are "\r\n".
  - The changes field (u.changes.toJSON(), mirrors/cm6/state/src/change.ts:299-305) writes each inserted text as its lines, so [1, [1, "\r"]] in F0255 shows a one-line insert of a lone "\r"; no field of either interpreter reads state.sliceDoc() (state.ts:190, joined by state.lineBreak, :286) or doc.lines.
- **Open because.** The decision of S5 call 1 (docs/decisions/ferrum-view.md "2026-12-30 · S5 call 1", Q189 and Q192) asks for the pair read by an update listener and does not say which of the listener's reads must show the line structure; the interpreters' fields are those of the combinations run, and no rule of the card says whether a separator pair must be visible in the document read itself.
- **Bears on it.**
  - What a replayer compares: a Ferrum document that splits a lone "\n" or "\r" into a line under the separator "\r\n" gives the same doc string as cm6 (same length, same characters once joined by "\n"); only the changes field (the inserted lines) and the positions of later reads (line-based ones: bidiSpans of a line number in view, isolates are not drawn under the separator in extension) show the difference.
  - Text.toString joining by "\n" is cm6's own behavior (text.ts:132), and the fixtures record it faithfully; the limit is in which reads carry the line structure, a deduction from the fields listed, not a run comparing a split document.
  - Not verified: whether a later op that reads doc.lines or sliceDoc would change any other fixture of the two chunks (none was added).
- **Blocks.** Nothing of this run; the replay rows of ext.updateListener and view.doc (S5 calls 15 and 16) if a document read under a separator is to show its lines.
- **Raised by.** spec-auditor (combination ops: view and extension, S5 call 1), 2026-12-30 (chunk question extension-q8, item none).

## Q200. Survivor rows whose `equivalent` was read as holding are killed by programs of the Opus 5.6 trial (`heights` 671, 672 and 674, `tooltip` 367)
- **Found.** These two rows are `survived` with an `equivalent` at 1d25c8cc, and `python3 tools/spec_mutants.py ferrum-view <chunk> --ids <id> --cut 30 --min-ms 60000 --fixtures <file>` prints `killed 1` for each in the main tree:
  - `raw/heights-mutants.jsonl` row 671 (`mirrors/cm6/view/src/viewstate.ts:492`, `ViewState.ensureLineGaps`, F), by `docs/workflow/trials/opus-5-6/opus-5-6/fixtures/heights-671.jsonl`: a reconfigure swaps one block replace of 5,000 for 264 adjacent ones of at most 19 with the same total height. `viewportLines` is refreshed only on a viewport, document or height change (`viewstate.ts:248`), so it still holds the old line, while `lineStructure` reads the new `stateDeco`. cm6 returns no gap and the mutant computes gaps. The row's `equivalent` says the two read one list, and its probe's 22 views hold no reconfigure.
  - `raw/tooltip-mutants.jsonl` row 367 (`mirrors/cm6/view/src/tooltip.ts:831`, `hoverTooltip`, T), by `docs/workflow/trials/opus-5-6/opus-5-6/fixtures/tooltip-367.jsonl` and, found apart, `docs/workflow/trials/opus-5-6/opus-5-5/fixtures/tooltip-367.jsonl`: with two hover sources, one showing a tooltip and one empty with `hideOn` or `hideOnChange`, the forced side gives the empty one a new array, and the host tooltip is made again. Opus 5.5's run reports one more `positioned` call on the shown tooltip's client view. The row's `equivalent` follows the new array only where every hover tooltip is empty.
- **Open because.** No run ordered in `docs/parity/ferrum-view/plan.md` "Runs ordered" writes these cases, and the row "S4, survivors" (b) no longer covers either row: a case is known.
- **Bears on it.** Without a fixture, a Ferrum that computes line gaps over a stale block line, or that calls `positioned` again while a hover tooltip is open, passes every check. The program of row 671 builds its effect as a `record` of a `StateEffect`'s members with the type `StateEffect.reconfigure`, since the chunk's interpreter has no op for a reconfigure of the whole configuration. The same program also kills rows 672 and 674 of `raw/heights-mutants.jsonl`, whose survival the same probe supports, and not row 673 (run in the main tree at 1d25c8cc). A deduction of both runs, not run: row 158 (`mirrors/cm6/view/src/tooltip.ts:338`) holds only where a rectangle's width is its right less its left; `design.md` was not in their tree.
- **Also** (the consultant, the method review before S5 call 8, 2026-12-30). `raw/view-mutants.jsonl` row 226 (`mirrors/cm6/view/src/editorview.ts:388`, `EditorView.updatePlugins`, T) is killed by the program F0434 that `oracle/cm6/view/gen-combo.ts` writes at `ORACLE_SEED_SALT` 1: a change dispatched after `destroy`, which leaves `this.plugins` empty, so that the forced side reads `this.plugins[found]` of a missing instance. The row's `equivalent` follows a live view. The run *Standing equivalents* of `docs/parity/ferrum-view/plan.md` "Runs ordered" adds the rows it kills here.
- **Blocks.** The approval (S5 call 18), which needs the cases merged; decided by the first call after *Standing equivalents*, call 16 at the latest.
- **Raised by.** The orchestrator, from the trial's two runs, 2026-12-30.

## Q202. The events an extension listens for are wider than those the core's own handlers name, and the entry points of `design.md` §4.8 carry only the latter
- **Found.** `design.md` §4.8 gives one entry point per event type of the handlers and observers `raw/units.jsonl` keeps in `mirrors/cm6/view/src/input.ts`, and an event carries "the fields kept code reads of it". In cm6 an extension may name any DOM event type (`computeHandlers`, `input.ts:300-322`) and reads any field of the event. Mirrored packages do: `beforeinput` with `inputType` `historyUndo` and `historyRedo` (`mirrors/cm6/commands/src/history.ts:99-107`, by which a platform's own Undo and Redo reach the editor's history), and a `blur`'s `relatedTarget` (`mirrors/cm6/autocomplete/src/view.ts:207-213`, which keeps the completion list open when the focus moves into its dialog). `handlers.beforeinput` of `input.ts:956` is `DROP`.
- **Open because.** `design.md` §4.8 decides the form of an event from kept code of `@codemirror/view` alone. `raw/decisions.jsonl` `view.cm6.053.d2` settles the three composition types only.
- **Bears on it.** `ferrum-commands` ports `history` with that handler. An application may listen for a type no package names (`auxclick`, `pointerenter`). The core already tells the surface, per type, whether a handler exists (`design.md` §4.8), so a surface can know which types to deliver. Not verified: the full list of fields the handlers of the mirrored packages read, of which the gutters' (`mirrors/cm6/view/src/gutter.ts:343-354`, `mirrors/cm6/language/src/fold.ts:439-445`) and `mirrors/cm6/lang-markdown/src/index.ts:125` are others.
- **Blocks.** The Rust form of an event (S5 call 13).
- **Raised by.** The consultant, S5 call 8, 2026-12-30.

## Q203. design.md §4.5 counts three cases in which cm6 leaves a press's default to the browser, and the fixtures show three more.
- **Found.**
  - A mouse selection style whose selection throws: the exception leaves the handler, the press is not prevented, and the browser's default gives a cursor at the point with user event select (F0253: cursor 2, F0313: cursor 3). C.predicateThrow, a clickAddsSelectionRange function that throws, does the same (F0319: cursor 6).
  - A focus handler whose transaction ends the gesture (view.MouseSelection.update.B1): handlers.mousedown finds no gesture and returns false (mirrors/cm6/view/src/input.ts:634-642); the press then gives a cursor with user event select (F1095: 2, F1096: 3).
  - A press on a widget whose events the editor ignores: cm6's handlers never receive it (view.eventBelongsToEditor.B4), it is not prevented, and the editor's selection moves (F0371: cursor 1, user event select).
  - In each of them the rule of `design.md` §4.5 gives the recorded selection and user event (docs/parity/ferrum-view/oracle/cm6/input/probe-press-default.mts, its trusted presses: 34 unprevented, 34 as the rule gives).
- **Open because.** `design.md` §4.5 says 'After a press whose default the handlers leave unprevented', which covers the first two by its words but not by its list of three cases. For a press the handlers never receive, neither `design.md` §4.5 nor view.eventBelongsToEditor.B4 says whether the core sets the selection.
- **Bears on it.**
  - view.handlers.mousedown.B8 names F0253, F0313, F1095 and F1096; it does not name F0319 (its record also holds transactions of the browser's drag that no rule gives) nor F0371.
  - F0371's output holds a transaction, so the replay of that fixture fails if the core does nothing at such a press.
  - Deduction: a widget that keeps its events (a button, an input) would then move the editor's selection when pressed, as in cm6 on Chrome; not run for a widget with its own focusable element.
- **Blocks.** The replay of F0371 and F0319, from the implementation of input's mouse unit.
- **Raised by.** spec-auditor (input fix: input, tooltip), 2026-12-30 (chunk question input-q35, item view.cm6.064).

## Q204. Fixtures whose press is made by event.fire record no transaction at the press where the rule of design.md §4.5 gives one, and nothing in their input tells the core the press is of another kind.
- **Found.**
  - event.fire dispatches an untrusted event, which has no browser default; input.mouse sends a trusted one. docs/parity/ferrum-view/oracle/cm6/input/probe-press-default.mts runs both: of the 51 unprevented untrusted presses, 16 lines differ from the rule.
  - Rule's result against the record (none in every case): F0320 6..6 select; F1091 23..23 select; F1092 24..24 select; F1232 (click count 3) 2..2 select; F1252 (Shift, click count 2) from the shown anchor to 5, select; F1301 2..2 select; F1307 (count 3) 1..1 select; F1309 (Shift) from the shown anchor to 0, select; F1315 3..3 select; F1359 3..3 select; F1362 (Shift, count 3) from the shown anchor to 0, select; F1370 (count 3) 0..0 select; F1394 9..9 select; F1398 (count 3) 0..0 select; F1421 0..0 select; F1424 (count 3) 3..3 select.
- **Open because.** `design.md` §4.5 is about the browser's default and gives no word on a press that has none; docs/parity/ferrum-view/design.md §4.7 lists what the replay does not take from cm6's record, and I found no entry there for it.
- **Bears on it.**
  - In these fixtures the steps after the press start from a selection the rule would have changed, so a core that applies the rule gives other values in the rest of the output too.
  - F1091 and F1092 are named by view.handlers.mousedown.B7 (the focus after the press), the others by combination cases; none is named by view.handlers.mousedown.B8.
  - The input itself holds the difference: the op is event.fire with type mousedown, not input.mouse.
- **Blocks.** The replay of the 16 fixtures, from the tests of input's mouse unit.
- **Raised by.** spec-auditor (input fix: input, tooltip), 2026-12-30 (chunk question input-q36, item view.cm6.064).

## Q205. On a selection the platform shows, Chrome's default for the middle and the secondary button, and for Shift with the primary button, is not what design.md §4.5 gives.
- **Found.**
  - Probe docs/parity/ferrum-view/oracle/cm6/input/probe-press-shown.mts (Chrome on linux, trusted presses at position 5 on a focused view with the selection 2..9 or 9..2 shown; every press unprevented).
  - Secondary button, single or double, and middle button: the rule gives a cursor 5 with user event select.pointer; the record has no transaction.
  - Shift and the primary button, a single click: `design.md` §4.5's exception ('a single click of the primary button on it') gives no transaction; the record has 2..5 (from 2..9) and 9..5 (from 9..2), user event select.
  - Shift and the secondary button: the rule and the record agree (2..5 and 9..5, select.pointer).
  - The primary button without Shift: the rule and the record agree (no transaction).
- **Open because.** `design.md` §4.5's exception names the primary button only and does not mention Shift; its evidence is case C.inSelection of docs/parity/ferrum-view/oracle/cm6/input/probe-page-mouse.ts, a primary press without Shift, and the fixtures of the other buttons (F0315 to F0318) show no selection at the press. No fixture holds the cases found here.
- **Bears on it.**
  - A press of the secondary button on a selection opens a context menu: in cm6 on Chrome the selection stays, so Cut and Copy act on it; under the rule as written it becomes a cursor.
  - A press of the middle button on linux pastes the primary selection: in cm6 the shown selection stays as it was at the press.
  - Not verified: other platforms and browsers; the text of the paste after a middle press on the selection.
  - No fixture was written for these cases, since view.handlers.mousedown.B8 states the rule as decided.
- **Blocks.** The text and the fixtures of view.handlers.mousedown.B8 for a press on a shown selection, from the tests of input's mouse unit.
- **Raised by.** spec-auditor (input fix: input, tooltip), 2026-12-30 (chunk question input-q37, item view.cm6.064).
