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

## Q29. What content that client code builds as a DOM node becomes in a native view
- **Found.** cm6 lets client code draw content as DOM it builds itself: `WidgetType.toDOM`, `updateDOM`, `coordsAt`, `destroy` (`mirrors/cm6/view/src/decoration.ts:108`, `:124`, `:153`, `:163`), `TooltipView.dom` (`mirrors/cm6/view/src/tooltip.ts:497`), `Panel.dom` (`mirrors/cm6/view/src/panel.ts:34`), `GutterMarker.toDOM` (`mirrors/cm6/view/src/gutter.ts:22`), the dialog's content (`dialog.ts`). The view measures that content (a tooltip's size, `tooltip.ts:268-311`; a widget's height, through the drawn line) and places it. The same holds for a layer's markers (`LayerMarker.draw`, `update`, `mirrors/cm6/view/src/layer.ts:18-26`), the drawn content of `highlightSpecialChars`'s `render` option (`mirrors/cm6/view/src/special-chars.ts:7-21`) and the placeholder's content (`mirrors/cm6/view/src/placeholder.ts:38-55`); the layer's container, which the view builds and hands to client code (`layer.ts:228-231`), is Q63's (S4 item 3, `docs/parity/ferrum-view/verification.md` parts `drawn-1`, `drawn-2`, `drawn-3`).
- **Open because.** D4 (geometry) and the draft of D7 (classes, attributes, themes, the render model's lines, marks and widget places) do not say what the content itself is in Ferrum: a type of the surface, a description the core holds, or something else. The dispositions of S1 (`docs/decisions/ferrum-view.md` "S1 dispositions (3)") keep the models around this content (`CONTRACT`: the core asks its size and gives its position) and leave its form open.
- **Bears on it.** It decides the public API of every widget, tooltip, panel, gutter marker and dialog, which the crates above (`language`'s fold widgets, `autocomplete`'s list, `lint`'s and `search`'s panels) and the first consumer's live preview use (its three modes, `docs/foundation/ferrum-foundation.md` §7: in live preview, widgets draw images, tables and embeds, and cm6 keeps a widget whose `eq` holds across a redraw instead of calling `toDOM` again, so that an embed is not rebuilt at each keystroke; the units that decide it are in the render chunk as `CONTRACT`, `docs/decisions/ferrum-view.md` "S1 dispositions (5)"); it decides whether a widget can be tested headless (cm6's `webtest-draw-decoration.ts` tests widgets' DOM); and whether one widget draws on two surfaces. Undoing it after implementation breaks every client.
- **Blocks.** The Rust form of `WidgetType`, `TooltipView`, `Panel`, `GutterMarker`, `LayerMarker`, the dialog, `SpecialCharConfig.render` and the placeholder's content at S5; nothing in S2, whose fixtures record what cm6 does with the content it measures.
- **Raised by.** The consultant, at S1 dispositions (3), 2026-12-19.

## Q42. After highlightSpecialChars is reconfigured, special characters already seen keep the old configuration's rendering.
- **Found.**
  - mirrors/cm6/view/src/special-chars.ts:127-129 (specialCharPlugin update): a changed combined config makes a new MatchDecorator and rebuilds the set, but decorationCache (:97) is kept; :118-119 return the cached Decoration for a code seen before, whose SpecialCharWidget holds the old config (:150-151).
  - mirrors/cm6/view/src/special-chars.ts:153 (SpecialCharWidget.eq): equality compares the code only, so the view does not redraw a widget whose options changed.
  - Observed: U+0000 drawn with render r1, then the facet reconfigured to render r2: the Decoration for U+0000 is the same object, its widget's options.render is r1 and toDOM returns r1's element (I); a U+0001 inserted afterwards gets r2 (docs/parity/ferrum-view/oracle/cm6/decoration/probe-page-ext.ts `scReconfigure`). Behaviors view.specialCharPlugin.B5, view.SpecialCharWidget.eq.B1.
- **Open because.** cm6's code gives this result and no comment or CHANGELOG.md entry says whether it is intended (grep of CHANGELOG.md for special char finds :1620, :2130-2132, :2495, none on reconfiguration). No decision in force covers it; view.cm6.187.d1 covers only the tab branches.
- **Bears on it.**
  - Who: a client that reconfigures highlightSpecialChars (a Compartment holding it, or a facet input that changes) while special characters are in the document; render, specialChars and addSpecialChars all reach the combined config, but only render is read from a cached widget (the regexp is the new decorator's).
  - What is observable: the content of a special character already seen in this view stays the old render's (or the default span when the old config had no render) until the view is recreated; characters first seen after the change follow the new config; the same document can show both at once.
  - Why: the cache exists to share one Decoration per code within a plugin instance (structure); the instance outlives reconfiguration (extension.ts PluginInstance kept while the plugin is in the configuration).
  - Also changed by a reconfiguration: phrases (the description is computed at each toDOM, special-chars.ts:157), so a cached widget that is redrawn picks up a new phrase; but eq keeps it from being redrawn (deduction from :153 and buildtile.ts:336-337, not probed).
- **Blocks.** The fixtures of view.specialCharPlugin.B5 (decoration (b) run) and the implementation of the plugin's cache.
- **Raised by.** spec-auditor (S2 decoration (a), continued), 2026-12-19 (chunk question decoration-q2, item view.cm6.187).

## Q43. A widget decoration's side is any JavaScript number, fractions included, while range sides in ferrum-state are i32.
- **Found.**
  - mirrors/cm6/view/src/decoration.ts:238-241 (Decoration.widget): side = max(-10000, min(10000, spec.side || 0)) is added to a base of ±1e8 or ±3e8/-4e8 without rounding.
  - Observed (docs/parity/ferrum-view/oracle/cm6/decoration/probe-decoration.ts `widget.sHalf`, `widget.sMinusHalf`, `widget.sNaN`): side 0.5 → startSide 100000000.5, -0.5 → -100000000.5, NaN → -1e8 (NaN is falsy and becomes 0). Behaviors view.Decoration^widget.B1, view.WidgetDecorationSpec.side.B1.
  - docs/parity/ferrum-state/design.md:36: range sides (`start_side`, `end_side`) are i32.
- **Open because.** D12 (.claude/rules/decisions.md) excludes by type a fractional or NaN position, length, count or index, and NaN here is read through `||`, which D12 treats as the absent value; a widget side is none of the four kinds D12 names. ferrum-state's i32 sides settle the stored side, not the type of the WidgetDecorationSpec field a client writes, nor what a fraction becomes.
- **Bears on it.**
  - Consumer values: mirrored callers pass -1, 1 or nothing (merge/src/unified.ts:232, :311; merge/src/deco.ts:149-217; lint/src/lint.ts:150; autocomplete/src/snippet.ts:87; placeholder.ts:44 passes 1); none passes a fraction.
  - Observable in cm6: a fractional side orders a widget between integer sides at one position (100000000.5 between 100000000 and 100000001), and its sign decides before/after (side > 0 at decoration.ts:240).
  - The clamp to ±10000 keeps every widget side inside i32 after the base is added (±3e8 + 1e4 < 2^31).
- **Blocks.** The Rust type of WidgetDecorationSpec.side and the fixtures of view.Decoration^widget.B1 with fractional sides (decoration (b) run).
- **Raised by.** spec-auditor (S2 decoration (a), continued), 2026-12-19 (chunk question decoration-q3, item view.cm6.287).

## Q44. The active-line decoration stays on an old line start when decorations alone change which lines are joined.
- **Found.**
  - mirrors/cm6/view/src/active-line.ts:21-22 (activeLineHighlighter.update): the set is recomputed only when update.docChanged or update.selectionSet; getDeco (:25-35) reads view.lineBlockAt(head), which depends on the replaced ranges in force.
  - Observed: "one\ntwo\nthree\nfour", cursor at 12 (block 8, decoration at 8); a reconfiguration adding Decoration.replace 2-10 makes lineBlockAt(12).from 0, but the decoration stays at 8, inside the replaced range, the same set object; the next transaction that sets a selection moves it to 0 (docs/parity/ferrum-view/oracle/cm6/decoration/probe-page-ext2.ts `alBefore`, `alAfterDecoChange`, `alSameSelectionAgain`). Behavior view.highlightActiveLine.B3.
- **Open because.** cm6's code gives this result; no comment at active-line.ts:21-23 and no CHANGELOG.md entry addresses updates that change decorations only (entries :1550, :2379 concern selections). No decision in force covers the update condition.
- **Bears on it.**
  - Who: any editor with highlightActiveLine and a fold or another replace decoration added or removed without moving the selection (language/src/fold.ts folds through effects; a fold command usually also sets the selection, a programmatic fold or an unfold of a range elsewhere may not: deduction, not checked per command).
  - What is observable: the cm-activeLine class is on no drawn line (its position is inside a replaced range) or on a line the cursor has left the block of, until the next document or selection change.
  - Cost side: recomputing on every update would call lineBlockAt per selection range per update (O(ranges × log lines)); cm6 recomputes only on document and selection changes.
- **Blocks.** The fixtures of view.highlightActiveLine.B3 (decoration (b) run) and the update condition of the Ferrum plugin.
- **Raised by.** spec-auditor (S2 decoration (a), continued), 2026-12-19 (chunk question decoration-q4, item view.cm6.189).

## Q45. highlightTrailingWhitespace marks whitespace in the middle of a long line where the scanned part of the line ends.
- **Found.**
  - mirrors/cm6/view/src/highlight-space.ts:35 (trailingHighlighter): regexp /\s+$/g without the m flag.
  - mirrors/cm6/view/src/matchdecorator.ts:8-10 (iterMatches): exec runs on each piece doc.iterRange yields, so `$` matches at a piece's end; matchdecorator.ts:20-21 (matchRanges) ends a piece at min(line end, visible end + maxLength).
  - Observed: "ab "×10000 + "\nend  " without wrapping, visible ranges [0, 2075] and [30000, 30006]: a cm-trailingSpace mark at 3074-3075, a space followed by more text on the same line (docs/parity/ferrum-view/oracle/cm6/decoration/probe-page-ext2.ts `trLongLine`). The same artifact with a fold and maxLength 0 for a client matcher: docs/parity/ferrum-view/oracle/cm6/decoration/probe-page-match.ts `anchorPiece`. Behaviors view.highlightTrailingWhitespace.B2, view.iterMatches.B1.
  - The mark sits 1000 characters past the visible range, in a line gap the view does not draw, so it is not seen while the cut stays there; it is in the plugin's decoration set (read by any code iterating it).
- **Open because.** cm6's code gives this result; the MatchDecorator doc (matchdecorator.ts:64-68) says matching may skip parts of long lines "for speed", but nothing says an anchored regexp sees the cut as a line end. No decision in force covers it; Q14 (view.cm6.004.d1) decides line gaps' positions, not what the matchers do at their edges.
- **Bears on it.**
  - Who: highlightTrailingWhitespace on lines longer than the visible part plus 1000 characters, without line wrapping (line gaps), or with a fold that splits the visible ranges; a client MatchDecorator with `$`, `^`, \b or lookaround anchors.
  - What is observable: a decoration in the set at a position that is not trailing whitespace; if the visible range moves so that the cut point is drawn before the set is rebuilt, the mark is drawn (deduction: updateDeco rebuilds when viewportMoved, matchdecorator.ts:111, which recomputes the cut; not probed for a horizontal scroll inside one viewport).
  - Cost side: the cut is what keeps matching local to the viewport (cost O(visible + 2 × maxLength) per range instead of the whole line).
- **Blocks.** The fixtures of view.highlightTrailingWhitespace.B2 (decoration (b) run).
- **Raised by.** spec-auditor (S2 decoration (a), continued), 2026-12-19 (chunk question decoration-q5, item view.cm6.271).

## Q46. A MatchDecorator regexp that can match the empty string never ends or throws.
- **Found.**
  - mirrors/cm6/view/src/matchdecorator.ts:9 (iterMatches) and mirrors/cm6/view/src/matchdecorator.ts:137-138 (MatchDecorator.updateRange): exec loops with no guard for a match that does not advance lastIndex.
  - F0333 (createDeco, /x*/g on "ab") and F0359, F0360 (update path, widget or null function) record {"timeout": 2000}; F0358 (update path, mark) throws RangeError "Mark decorations may not be empty" (view.MatchDecorator.B2).
- **Open because.** cm6's code gives this result; the constructor doc (matchdecorator.ts:44-47) asks only for the g flag; no decision in force covers a regexp matching the empty string.
- **Bears on it.**
  - Cause: JavaScript exec semantics (an empty match leaves lastIndex unchanged); none found in cm6 or CHANGELOG.md.
  - Who: any client MatchDecorator (no consumer package uses MatchDecorator; highlight-space.ts and special-chars.ts regexps cannot match empty). Observable: the editor thread never returns, or a plugin crash logged to exceptionSink.
  - A fixture that does not end can only be replayed under a time limit.
- **Blocks.** The replay of F0333, F0358-F0360 and the implementation of view.MatchDecorator.B2.
- **Raised by.** spec-auditor (S4 decoration matcher), 2026-12-24 (chunk question decoration-q6, item view.cm6.211).

## Q47. Whether an anchored MatchDecorator pattern matches after an edit depends on whether the edit spans one line or several.
- **Found.**
  - mirrors/cm6/view/src/matchdecorator.ts:136-138 (single-line path: exec on the whole line from lastIndex) and mirrors/cm6/view/src/matchdecorator.ts:141 (multi-line path: iterMatches from start).
  - F0377, F0379: one-line edit, /^\S+/g with boundary /\s/, no match at 3, the old mark removed; F0378, F0380: two-line edit, "bx" matched at 3 in mid-line (view.MatchDecorator.updateDeco.B11).
- **Open because.** cm6's code gives this result; the doc says matching is by line (matchdecorator.ts:44-46, :64-65) and says nothing about anchors; no decision in force covers it.
- **Bears on it.**
  - Who: client patterns with ^, $, \b or lookarounds and a boundary; createDeco after a rebuild gives a third result (line start only).
  - Observable: the same text decorated or not depending on the edit history; a later rebuild (viewportMoved or a change over 1000) changes it again.
  - None found in cm6 on why (no comment or CHANGELOG.md entry).
- **Blocks.** The implementation of view.MatchDecorator.updateDeco.B11.
- **Raised by.** spec-auditor (S4 decoration matcher), 2026-12-24 (chunk question decoration-q7, item view.cm6.214).

## Q48. A MatchDecorator update can leave two identical decorations over the same text.
- **Found.**
  - mirrors/cm6/view/src/matchdecorator.ts:143 (MatchDecorator.updateRange): the filter keeps decorations crossing start or end, and a new match crossing end is added beside them.
  - F0381, F0382: two equal marks 0-5 (2-7 with an astral character first) after inserting "a" at 1 in "aa bb aa" with /a+ b/g, boundary /\s/ (view.MatchDecorator.updateDeco.B12).
- **Open because.** cm6's code gives this result; the boundary doc (matchdecorator.ts:58-61) says a boundary character never occurs in a match, and here it does not ("a+ b" holds a space): the input breaks the documented contract, which cm6 does not check; no decision in force covers it.
- **Bears on it.**
  - Who: client MatchDecorators whose boundary can occur inside a match; consumers that count, compare or draw the set (two mark tiles, deduction from render's mark handling; not run).
  - view.MatchDecorator.updateDeco.B10 is the same filter keeping a stale mark; view.cm6.214.d1 (Q11) decided to reproduce the unmapped set of updateDeco.B4.
- **Blocks.** The implementation of view.MatchDecorator.updateDeco.B12.
- **Raised by.** spec-auditor (S4 decoration matcher), 2026-12-24 (chunk question decoration-q8, item view.cm6.214).

## Q49. Placeholder.coordsAt returns the whole first rectangle when the line's computed line-height is 'normal'.
- **Found.**
  - mirrors/cm6/view/src/placeholder.ts:27-29: lineHeight = parseInt(style.lineHeight); if (rect.bottom - rect.top > lineHeight * 1.5) it returns a rectangle one line high, else the flattened rectangle.
  - parseInt('normal') is NaN, and any comparison with NaN is false, so the clipping never applies.
  - view.Placeholder.coordsAt.B2 (the rows of chunk decoration in raw/behaviors.jsonl) records the case with a pixel line-height ('22.4px').
- **Open because.** B2 records the pixel case; no row says what happens with 'normal', the CSS default, and nothing says whether the full rectangle is cm6's behavior to keep or a limitation.
- **Bears on it.**
  - Deduction, not probed: with a multi-line placeholder and the default line-height, the cursor drawn at the placeholder is as tall as the whole placeholder.
  - Under D4 the line height comes from the surface's metrics, where 'normal' has no counterpart; deduction.
- **Blocks.** S5's design of decoration; the join is not blocked.
- **Raised by.** orchestrator, from the S4 contracts via run of view, heights, decoration and extension, 2026-12-25 (chunk question decoration-q9, item view.cm6.190).

## Q50. The height map's estimates count characters as positions, so under D1 the same non-ASCII text gets different estimated heights than in cm6.
- **Found.**
  - mirrors/cm6/view/src/heightmap.ts:25 (HeightOracle.heightForGap): extra wrapped lines from (to - from), a length in positions, line breaks included.
  - mirrors/cm6/view/src/heightmap.ts:31 (HeightOracle.heightForLine): wrapped lines from a line's length; called with length - collapsed at :347.
  - mirrors/cm6/view/src/heightmap.ts:369-372 (HeightMapGap.heightMetrics): perChar divides by (length - lines - 1); :383 (HeightMapGap.blockAt) guesses a position from the height fraction times length; :384, :401, :403, :415, :417 multiply perChar by lengths and position differences.
  - mirrors/cm6/view/src/heightmap.ts:327 (HeightMapText.replace): an edited line keeps its height when its length changes by less than 10.
  - mirrors/cm6/view/src/viewstate.ts:342: lineLength = max(5, contentWidth / charWidth), a count of characters of the default width.
  - Behaviors view.HeightOracle.heightForGap.B2, view.HeightOracle.heightForLine.B2, view.HeightMapGap.heightMetrics.B2, view.HeightMapText.replace.B1.
- **Open because.** D1 makes positions and lengths UTF-8 bytes; Q14 (view.cm6.004.d1) decides line gaps' ends only. No decision says whether the lengths these estimates divide by lineLength or share heights over are positions (bytes) or character counts; cm6's code uses its position unit because it is its only length.
- **Bears on it.**
  - Observable: lineBlockAt, lineBlockAtHeight, elementAtHeight, viewportLineBlocks and contentHeight of any line not yet measured, under line wrapping (heightForLine and heightForGap differ only when lineWrapping is true), and the 10-unit threshold at :327 with or without wrapping.
  - For ASCII text bytes and UTF-16 units agree and nothing changes. A line of 30 CJK characters is 30 UTF-16 units (one estimated line at lineLength 30) and 90 bytes (four lines, 56 px instead of 14 with the default oracle: probe docs/parity/ferrum-view/oracle/cm6/heights/probe-heightmap-a.ts, case oracle.heightForLine.wrap.30vs90); astral characters are 2 UTF-16 units and 4 bytes.
  - The fixtures of the heights chunk compare estimated heights; a fixture with non-ASCII text under wrapping records cm6's UTF-16-based estimate.
  - Why cm6 does it: none found beyond the code structure; the estimate is a guess replaced by measurement once a line is drawn (heightmap.ts:289-298), and lineLength is itself a character count (viewstate.ts:342), so the editor need is characters per visual line. Deduction: a count of characters, in whatever unit, approximates wrapped lines; UTF-16 is cm6's string unit, not a choice made for the estimate.
  - Not verified: how far estimates for non-ASCII text are from measured heights in either unit.
- **Blocks.** The (b) run's fixtures for estimated heights of non-ASCII text under wrapping (which value Ferrum must reproduce), and S5's design of the oracle.
- **Raised by.** spec-auditor, heights (a) part 1, 2026-12-19 (chunk question heights-q1, item view.cm6.154).

## Q51. In a wrapped gap the per-line height estimates sum above the gap's height, and lineAt, blockAt and forEachLine place the same line at different tops.
- **Found.**
  - mirrors/cm6/view/src/heightmap.ts:371-372 (HeightMapGap.heightMetrics): perChar = (height - totalPerLine) / (length - lines - 1); a gap of `lines` lines holds lines - 1 line breaks, so its characters number length - lines + 1.
  - Probe docs/parity/ferrum-view/oracle/cm6/heights/probe-heightmap-a.ts, case gap.wrap.sumVsHeight: lines of 100, 0 and 10 in an 84 px wrapped gap get 52.89 + 14 + 17.89 = 84.78 px (forEachLine).
  - mirrors/cm6/view/src/heightmap.ts:404 (HeightMapGap.lineAt) clamps a line's top into [top, top + height - lineHeight]; :417-419 (forEachLine) and :385 (blockAt) do not. Probe cases gap.wrap.lineAt.byPos (last line top 66.11) and gap.wrap.forEachLine (66.89).
  - mirrors/cm6/view/src/heightmap.ts:415 (forEachLine) computes the first line's top from the clipped `from`, not the line's start: case gap.wrap.forEachLine.midLine gives top 19.44 for the line lineAt places at 0.
  - Behaviors view.HeightMapGap.heightMetrics.B2, view.HeightMapGap.lineAt.B3, view.HeightMapGap.forEachLine.B1, view.HeightMapGap.blockAt.B1.
- **Open because.** D11 reproduces cm6's results including those that look unintended; no decision or improvement row covers these estimates, and the code has no comment on the divisor. Whether the difference is a defect is not settled by the code.
- **Bears on it.**
  - Observable through EditorView.lineBlockAt (lineAt ByPos) and viewportLineBlocks (forEachLine) only for lines inside an unmeasured gap under wrapping: the same line can have two tops and the bottoms of viewportLineBlocks can pass contentHeight.
  - Only estimates: once lines are drawn and measured the gap is replaced by measured lines (heightmap.ts:449-476). Viewport lines are usually measured, so the mismatch shows for lines in the extra viewports (selection ends far away, viewstate.ts:193-203) and before the first measure (deduction from the callers).
  - The mid-line shift at :415 is not reached through the view: ViewState passes viewport.from, a line start (viewstate.ts:215), and branches pass line starts (heightmap.ts:525-527) (deduction).
  - No cm6 test covers wrapped gaps (test-heightmap.ts builds every oracle with lineWrapping false).
- **Blocks.** Nothing in reproduction (D11 reproduces); an improvement candidate would wait on the consultant.
- **Raised by.** spec-auditor, heights (a) part 1, 2026-12-19 (chunk question heights-q2, item view.cm6.150).

## Q52. After an edit that keeps a line's height, the line keeps its space-above block when the rebuilt node is a gap and loses it when the rebuilt node is a text line.
- **Found.**
  - mirrors/cm6/view/src/heightmap.ts:328 (HeightMapText.replace): a SingleLine gap becomes new HeightMapText(node.length, this.height, this.spaceAbove).
  - mirrors/cm6/view/src/heightmap.ts:329: a text node gets node.height = this.height and keeps its own spaceAbove, 0 from NodeBuilder.
  - Probe docs/parity/ferrum-view/oracle/cm6/heights/probe-heightmap-a.ts, cases replace.text.spaceAbove (line with an inline widget: after the edit lineAt gives a single Text block of 30 px at top 0) and replace.gap.spaceAbove (line without decorations: a 4 px WidgetRange block over a 26 px text block, as before the edit).
  - Behavior view.HeightMapText.replace.B1.
- **Open because.** The code gives no reason for the difference; spaceAbove comes from block wrappers (CHANGELOG 'Add support for block wrappers', docview.ts:404-416), added after this replace logic. No decision covers it; D11 reproduces cm6 by default.
- **Bears on it.**
  - Observable until the next measure: lineBlockAt on a line inside a block wrapper with space above, edited while it has a height-relevant inline decoration, reports one block whose top is the space's top instead of a space block and a text block; the line's total height is the same, so contentHeight and lines below do not move.
  - The next measurement of the line restores spaceAbove (setMeasuredHeight, heightmap.ts:290-297).
- **Blocks.** Nothing in reproduction; whether a fixture pins this result, for the (b) run.
- **Raised by.** spec-auditor, heights (a) part 1, 2026-12-19 (chunk question heights-q3, item view.cm6.154).

## Q53. A gap that receives measured lines always sets the height-change flag, so the condition written to detect a real change has no effect.
- **Found.**
  - mirrors/cm6/view/src/heightmap.ts:473-475 (HeightMapGap.updateHeight): sets heightChangeFlag when the measured lines differ among themselves, the total differs from the gap's, or their height differs from the gap's per-line share.
  - mirrors/cm6/view/src/heightmap.ts:476 then returns replace(this, result), and replace sets the flag when the classes differ (mirrors/cm6/view/src/heightmap.ts:258); result is HeightMap.of of at least one HeightMapText, a text line or a branch, never a gap.
  - Probe docs/parity/ferrum-view/oracle/cm6/heights/probe-heightmap-a.ts, case measure.gap.uniformEstimate: two lines measured at the 14 px estimate set the flag.
  - Behavior view.HeightMapGap.updateHeight.B2.
- **Open because.** D11 reproduces the flag as cm6 sets it; whether the condition is meant to decide is not settled by the code, and no decision covers the flag.
- **Bears on it.**
  - Observable: ViewUpdate.heightChanged (UpdateFlag.Height, viewstate.ts:358) is true after any measure that materializes gap lines, also when no height changed; the view then runs another measure cycle and plugins reading heightChanged react to it.
  - The flag is module-level and cleared by ViewState around each use (viewstate.ts:231, :349).
- **Blocks.** Nothing in reproduction; an improvement candidate would wait on the consultant.
- **Raised by.** spec-auditor, heights (a) part 1, 2026-12-19 (chunk question heights-q4, item view.cm6.150).

## Q54. A query by position past the document's end throws or returns the last line depending on whether the last line is still an unmeasured gap.
- **Found.**
  - mirrors/cm6/view/src/heightmap.ts:397, :401 (HeightMapGap.lineAt) call oracle.doc.lineAt(value), which throws RangeError 'Invalid position 10 in document of length 7' (mirrors/cm6/state/src/text.ts:40) for a position past the end.
  - mirrors/cm6/view/src/heightmap.ts:281-282 (HeightMapBlock.lineAt) ignores the value: a map whose last line is a text node returns that line.
  - Probe docs/parity/ferrum-view/oracle/cm6/heights/probe-heightmap-a.ts, cases pastEnd.gap.lineAt (throws), pastEnd.text.lineAt (returns the line 4-7), pastEnd.gap.forEachLine (clips, no throw).
  - Behavior view.HeightMapGap.lineAt.B2, view.HeightMapGap.lineAt.B3; throws row mirrors/cm6/state/src/text.ts:40.
- **Open because.** D1 leaves a position past the end to the call's own behavior (clip, keep or throw as cm6 does) and D13 makes a cm6 throw a panic at the same condition; here the condition is the map's internal shape (which lines are measured), not the position alone, and no decision says which condition Ferrum's lineBlockAt fails at.
- **Bears on it.**
  - Public entries: EditorView.lineBlockAt(pos) (viewstate.ts:587-591) and every internal caller that maps a position through the height map (viewstate.ts:409, :425-426, :433-434, :707-708).
  - Which lines are text nodes depends on decorations and on what the browser measured (heightmap.ts:449-476), so the same call on the same state can throw before a measure and return after it.
  - A caller can check pos <= state.doc.length first; the mirrored consumers pass positions from the state (commands.ts:259, :424, :427, :638, :646; fold.ts:88, :220, :246) (read at those lines: selection heads, a loop bounded by pos < state.doc.length, and line.from - 1 only when line.from > 0).
  - Reproducing it requires Ferrum's map to have the same node structure as cm6's at the time of the call.
- **Blocks.** The (b) run's fixtures for lineBlockAt past the end, and part 2's throws rows for EditorView.lineBlockAt.
- **Raised by.** spec-auditor, heights (a) part 1, 2026-12-19 (chunk question heights-q5, item view.cm6.150).

## Q55. A measure that raises the document's height above 7e6 px without moving the viewport leaves the block geometry unscaled until the next update or viewport change.
- **Found.**
  - mirrors/cm6/view/src/viewstate.ts:206-211 (ViewState.updateScaler) is called only from updateForViewport (:203) and from measure inside `if (viewportChange)` (:364-367); measure's height update (:349-358) does not call it.
  - Probe docs/parity/ferrum-view/oracle/cm6/heights/probe-viewstate-c.ts, cases scalerAtConstruction, scalerAfterMount, scalerAfterUpdate: 312631 lines of 'x' are estimated at 14 px per line (4376834 px, IdScaler) at construction, measured at 22.390625 px (7000003.484375 px) and keep IdScaler; after a selection-only dispatch a BigScaler of scale 0.9999995021750653 applies and contentHeight becomes 7000008.
  - Probe docs/parity/ferrum-view/oracle/cm6/heights/probe-viewstate-b.ts, case big0: 400000 lines keep IdScaler at 8956250 px (contentHeight 8956258, the scroller's scrollHeight 8956258) until scrolled; case bigMiddle then shows a BigScaler.
  - Behaviors view.ViewState.updateScaler.B1, view.ViewState.updateScaler.B2, view.ViewState.constructor.B1.
- **Open because.** Decision view.cm6.150.d1 (Q13) reproduces BigScaler above 7e6 px 'as cm6 scales it' (viewstate.ts:206-211, :698-752) but does not say whether the timing of the switch, which depends on when measure finds the viewport inappropriate, is part of what is reproduced; nothing in cm6's code comments or CHANGELOG states that the delay is intended.
- **Bears on it.**
  - Observable: EditorView.contentHeight, lineBlockAt(..).top, lineBlockAtHeight, elementAtHeight and viewportLineBlocks give unscaled values above 7e6 px between the first measure and the next update; the DOM content is laid out at full height in that interval, the case VP.MaxDOMHeight's comment says breaks browser layout (viewstate.ts:56-58).
  - Who sees it: merge (deco.ts:158-159, mergeview.ts:283 read lineBlockAt(..).top; deco.ts:207 reads contentHeight) and any client reading block tops right after mounting a document of more than about 312600 lines at the test font's 22.390625 px (or any document whose measured heights exceed its 14 px estimates across the 7e6 threshold).
  - The constructor estimates at lineHeight 14 (heightmap.ts:14), so the switch at construction happens at 500001 lines (probe docs/parity/ferrum-view/oracle/cm6/heights/probe-viewstate-c.ts, case scalerAtConstructionTall) while the measured threshold is near 312631 lines: which documents start scaled depends on the oracle's defaults.
  - Deduction: any update (a selection change, a focus change) recomputes the scaler, so the interval usually ends at the first user interaction; not verified for every update kind.
  - Improvement view.imp.008 (candidate, S5) concerns removing the scaling altogether; this question concerns only when cm6 applies it.
- **Blocks.** The (b) run's fixtures for view.ViewState.updateScaler.B2 (what a fixture expects right after mount for a tall document) and the conformance of the BigScaler values at S3.
- **Raised by.** spec-auditor, heights (a) part 2, 2026-12-19 (chunk question heights-q6, item view.cm6.150).

## Q56. When the viewports alone are taller than 7e6 px and the document extends beyond them, the scale is negative and blocks outside the viewports get negative heights.
- **Found.**
  - mirrors/cm6/view/src/viewstate.ts:712-713 (BigScaler.get): IdScaler only when heightMap.height - vpHeight < 10; else scale = (7e6 - vpHeight) / (height - vpHeight), negative when vpHeight > 7e6.
  - Probe docs/parity/ferrum-view/oracle/cm6/heights/probe-viewstate-c.ts, case bigCovered: 'a\nb' with a 7.5e6 px block widget before 'a' (estimatedHeight 7.5e6): viewport {0, 1} of 7500022.5 px, scale -22223.222222222223, lineBlockAt(2) = {from 2, to 3, top 7500022.5, height -500022.5, bottom 7000000}, contentHeight 7000008.
  - Probe docs/parity/ferrum-view/oracle/cm6/heights/probe-viewstate-e.ts, case bigAllCovered: with nothing outside the viewport (the widget after 'a'), IdScaler and contentHeight 7500030.390625.
  - Behaviors view.BigScaler.get.B2, view.BigScaler.get.B3.
- **Open because.** Decision view.cm6.150.d1 reproduces BigScaler as cm6 computes it; the decision's reason (a browser's fixed-precision layout beyond 7e6 px) does not cover a single viewport taller than the limit, and no cm6 comment, test or CHANGELOG entry addresses a negative scale.
- **Bears on it.**
  - Observable: a negative BlockInfo.height and a bottom above the top for lines after a block taller than 7e6 px; contentHeight smaller than the viewport's own height (7000008 against 7500022.5).
  - Reached only by a block widget (or a run of drawn content) taller than 7e6 px inside the viewport; among the mirrored consumer packages, merge's spacer widget estimates its height as the height it pads (mirrors/cm6/merge/src/deco.ts:110, `return this.height`), which equals the height of a chunk on the other side and so could exceed 7e6 px for a chunk of more than about 312600 lines at 22.390625 px (deduction; not probed); merge deco.ts:264 returns 27.
  - Callers that compute with heights (motion by page, merge alignment at deco.ts:158-159, gutters) receive the negative height as is.
- **Blocks.** The (b) run's fixture for view.BigScaler.get.B3 (it records cm6's value either way) and the conformance verdict on it at S3.
- **Raised by.** spec-auditor, heights (a) part 2, 2026-12-19 (chunk question heights-q7, item view.cm6.150).

## Q57. While printing, the pixel viewport's top is +paddingTop where the visible-range computation gives a top relative to the content's top plus padding.
- **Found.**
  - mirrors/cm6/view/src/viewstate.ts:45-49 (fullPixelRange) returns top: paddingTop, bottom: height - (rect.top + paddingTop) + rect.top; mirrors/cm6/view/src/viewstate.ts:35-36 (visiblePixelRange) returns top: visibleTop - (rect.top + paddingTop), which is -paddingTop at the content's top.
  - Probe docs/parity/ferrum-view/oracle/cm6/heights/probe-viewstate-b.ts, case printing: 1000 lines in a 300 px editor with printing set give pixelViewport {0, 600, 4, 22394.625} and viewport {0, 1999}; case tall0 in docs/parity/ferrum-view/oracle/cm6/heights/probe-viewstate-a.ts gives top -4 at scrollTop 0 without printing.
  - Behavior view.fullPixelRange.B1.
- **Open because.** No comment explains the sign; the CHANGELOG entries on printing (mirrors/cm6/view/CHANGELOG.md:865 'Re-measure the document when print settings are changed on Chrome', :1760 'Make sure the view measures itself before the page is printed') concern when it measures, not the top's value; no decision covers it.
- **Bears on it.**
  - Observable: visibleTop under printing is 8 px (2 x paddingTop) lower than the content's actual top; the viewport is the whole document either way (a 1000 px margin covers the difference).
  - Under wrapping, ensureLineGaps uses visibleTop in its fractions (viewstate.ts:506); the 8 px difference shifts the fraction by 8 / line.height (deduction; not probed under printing).
  - printing is set only by DOMObserver around the browser's print (domobserver.ts:163-166), a browser event; a native surface's equivalent is a question of D4.
- **Blocks.** Nothing in the (b) run beyond the printing fixture's expected values; the D4 design of the whole-content rectangle.
- **Raised by.** spec-auditor, heights (a) part 2, 2026-12-19 (chunk question heights-q8, item view.cm6.005).

## Q58. Under a horizontally overflowing scroller, cm6's visible rectangle extends below the content's bottom
- **Found.**
  - mirrors/cm6/view/src/viewstate.ts:25 (visiblePixelRange): for the content's direct parent the clipped bottom is min(window.innerHeight, parentRect.bottom), replacing the running bottom that already holds min(innerHeight, the content's bottom) (:15); for every other ancestor it is min(bottom, parentRect.bottom).
  - docs/parity/ferrum-view/fixtures/heights.jsonl F0485 (ascii), F0486 (astral), behavior view.ViewState.measure.B20: with .cm-content min-height 0px and three short lines the content is 75.171875 px high; without horizontal overflow the pixel viewport is {0, 600, -4, 71.171875}; with a 200-character first line (scrollWidth 1608 > clientWidth 600) it is {0, 600, -4, 296}, the scroller's bottom less paddingTop.
  - visiblePixelRange is disposed DROP (behavior view.ViewState.measure.B9: the surface gives the visible rectangle).
- **Open because.** The code has no comment on the innerHeight at viewstate.ts:25; mirrors/cm6/view/CHANGELOG.md 6.32.0 says 'Fix a bug where the editor could draw way too big a viewport when not managing its own scrollbar', which may be the change that wrote this line, but the mirror holds no history to tie them. With the base theme (.cm-content min-height 100%, mirrors/cm6/view/src/theme.ts:67) the content is never shorter than the scroller, so the two readings give the same rectangle; the DROP disposition leaves the rectangle to the surface without saying whether the surface's answer must match cm6's in this case.
- **Bears on it.**
  - Observable: ViewState.pixelViewport.bottom and visibleBottom, inView (bottom > top), and through them viewportIsAppropriate, getViewport and the line gaps' vertical span under wrapping (deduction from the code: these read pixelViewport; only pixelViewport, inView and the viewport were run).
  - Only when a theme or the page makes the content shorter than the scroller and the scroller overflows horizontally (a long line without wrapping); the document is then short, so the viewport already spans it and the rectangle's extra height changes no drawn range in F0485/F0486 (viewport {0, 204} ascii, {0, 406} astral, the whole document).
  - Replayers of F0485/F0486 compare pixelViewport against 296 in key shortContentOverflowX.
- **Blocks.** The surface contract for the visible rectangle (contracts row of view.cm6.005) and the replay of F0485/F0486 key shortContentOverflowX, from S5.
- **Raised by.** spec-auditor (heights matcher, part 2), 2026-12-25 (chunk question heights-q9, item view.cm6.005).

## Q59. When the editor is out of view and out of the window, ViewState.measure returns 0 after it has already stored a new scale, padding and editor width, so their update flags are lost.
- **Found.**
  - mirrors/cm6/view/src/viewstate.ts:279-300: before the early return, measure stores scaleX/scaleY with UpdateFlag.Geometry, paddingTop/paddingBottom with Geometry | Height, and editorWidth with Geometry into result.
  - viewstate.ts:324: if (!this.inView && !this.scrollTarget && !inWindow(view.dom)) return 0, which drops result.
  - view.ViewState.measure.B10 (the rows of chunk heights in raw/behaviors.jsonl; fixtures F0387, F0388, F0402, F0403) says measure 'returns 0 at once: no width, height, viewport, line gap or visible-range work'; it does not say that the fields before viewstate.ts:324 are stored.
- **Open because.** B10 records the return and the viewport, which the probes show; no row or decision says whether the flags lost with the stored fields are cm6's behavior to keep or a limitation, nor whether B10 should state the stores.
- **Bears on it.**
  - Deduction, not probed: an editor resized or re-padded while hidden stores the new geometry but reports no Geometry or Height change, so plugins reading update.geometryChanged see none when it is shown again unless another change sets it.
  - Hidden editors are common in tabbed and collapsed layouts of an embedder.
- **Blocks.** S5's design of heights; S4 item 3 if B10 is sampled. The join is not blocked.
- **Raised by.** orchestrator, from the S4 contracts via run of view, heights, decoration and extension, 2026-12-25 (chunk question heights-q10, item view.cm6.005).

## Q60. Whether two consecutive lines' selection pieces are joined at their midpoint depends on a client coordinate that cm6 reads as a document height.
- **Found.**
  - mirrors/cm6/view/src/layer.ts:129-130 (rectanglesForRange): `view.elementAtHeight((top.bottom + bottom.top) / 2)`, where top.bottom and bottom.top come from coordsAtPos, client coordinates (mirrors/cm6/view/src/layer.ts:156-157).
  - mirrors/cm6/view/src/editorview.ts:643-649 (EditorView.elementAtHeight): the height `is interpreted as relative to the top of the document` (documentTop = content rect top + padding top, editorview.ts:625-627).
  - Probe docs/parity/ferrum-view/oracle/cm6/layer/probe-page-rect.ts, case F.range.midpoint: a 300 px editor, a 150 px block widget at the document's top, a selection from line 20 into line 21. Unscrolled, the two pieces have height 20.195 and meet. Scrolled by 538 px, the midpoint is 63.617 in client coordinates; elementAtHeight(63.617) returns the block widget (0-150), so the pieces keep height 18 and leave a 4.39 px gap; the same midpoint as a document height is 597.617, a text line.
  - Behavior view.rectanglesForRange.B9.
- **Open because.** cm6's code is the specification and does what it does; no comment or CHANGELOG entry says the client coordinate is meant (CHANGELOG 0.19.40, mirrors/cm6/view/CHANGELOG.md:1844, `Get rid of gaps between selection elements`, states the intent of the merge). No decision in .claude/rules/decisions.md or docs/decisions/ferrum-view.md covers it; D4 (how the core asks geometry) is open.
- **Bears on it.**
  - Observable: the top and height of the two pieces drawn for a selection crossing from one line to the next (heights 18 with a gap, or 20.195 meeting), in any editor whose content top is not at client y = padding, i.e. any scrolled editor or one placed below the page's top.
  - Which result appears depends on what lies at the document height equal to the client y: usually a text line (merge, as intended), a block widget (gap), or a height past the document (elementAtHeight clamps; deduction, not probed).
  - Under D4 a Ferrum surface answers coordinates in its own space; whether the core passes elementAtHeight a client or a document height is the choice this row turns on. Fixtures from the page record cm6's result at the page's scroll offsets.
  - A deduction: the effect is cosmetic (a 4.39 px gap in the test font between two selection pieces), and cm6's tests do not cover it (no cm6 test file for the chunk).
- **Blocks.** The fixtures of view.rectanglesForRange.B9 in a scrolled editor (S2 (b) of the layer chunk can record cm6's output either way); the implementation of rectanglesForRange at S5.
- **Raised by.** The spec-auditor of the layer chunk, S2 (a), 2026-12-20. (chunk question layer-q1, item view.cm6.210).

## Q61. A selection edge at a block widget is placed by the content's top plus a document height, which leaves out the content's top padding.
- **Found.**
  - mirrors/cm6/view/src/layer.ts:187-189 (rectanglesForRange.drawForWidget): `y = contentRect.top + (top ? block.top : block.bottom)`.
  - Block heights are relative to the document top, which is documentTop = content rect top + viewState.paddingTop (mirrors/cm6/view/src/editorview.ts:625-627).
  - mirrors/cm6/view/src/cursor.ts:191 (posAtCoords) computes the same origin with the padding: `docTop = content.top + view.viewState.paddingTop`.
  - Probe docs/parity/ferrum-view/oracle/cm6/layer/probe-page-rect.ts, case F.range.blockReplace: a block replace widget over 3-8 drawn at client 26.39-86.39 (documentTop 4, block 22.39-82.39). A range starting inside it (4-10) gets a middle piece from 82.391 to 88.391, covering the widget's last 4 px; a range ending inside it (1-5) gets a middle piece from 24 to 22.39, height -1.609. Case F.range.block shows the same offset for block widgets (drawn at 26.39, block.top 22.39).
  - Behaviors view.drawForWidget.B1, view.rectanglesForRange.B8, view.rectanglesForRange.B11.
- **Open because.** cm6's code leaves no comment on the padding; CHANGELOG 6.36.6 and 6.11.3 (mirrors/cm6/view/CHANGELOG.md:545, :1243) changed selections at block widgets without naming it. No decision covers it; D4 is open.
- **Bears on it.**
  - Observable: the top and height of the full-width middle piece of a selection that starts or ends inside a block widget (a block replace, or a range whose start or end block is a widget): off by documentPadding.top (4 px in the base theme), and negative when the range ends inside a widget right after one line.
  - Every editor with the base theme has the 4 px padding; scrollPastEnd and themes change only the bottom padding in the pinned packages (deduction from a grep of `paddingTop` in mirrors/cm6/*/src, not exhaustive).
  - A negative height reaches RectangleMarker unclamped (mirrors/cm6/view/src/layer.ts:134-137); in the browser a negative CSS height is invalid and ignored (deduction from CSS, not probed), so the element keeps no height.
- **Blocks.** The fixtures of view.drawForWidget.B1 (the (b) run records cm6's values); the implementation at S5.
- **Raised by.** The spec-auditor of the layer chunk, S2 (a), 2026-12-20. (chunk question layer-q2, item view.cm6.210).

## Q62. In an editor scaled by a CSS transform, cm6 adds values measured in scaled client pixels to values read in unscaled CSS pixels, in selection drawing and in scrollPastEnd.
- **Found.**
  - mirrors/cm6/view/src/layer.ts:109-111 (rectanglesForRange): leftSide and rightSide add parseInt(computed padding), unscaled CSS pixels, to the content's client rect, scaled.
  - Probe docs/parity/ferrum-view/oracle/cm6/layer/probe-page-rect.ts, case F.range.scaled: scale(1.5); a cursor at 1 sits at left 21 (text starts at 9 = 6 * 1.5), a full-width piece starts at 6 and ends at 898 (900 - 2).
  - mirrors/cm6/view/src/scrollpastend.ts:9-10 (plugin.update): editorHeight is scrollDOM.clientHeight, unscaled (mirrors/cm6/view/src/viewstate.ts:120, :329), defaultLineHeight is measured in client pixels (mirrors/cm6/view/src/docview.ts:457), documentPadding.top is parseInt(padding) * scaleY (viewstate.ts:290).
  - Probe docs/parity/ferrum-view/oracle/cm6/layer/probe-page-draw.ts, case S.scaled: scale(2): 300 - 44.78125 - 7.998331744518589 - 0.5 = 246.7204182554814 written as the padding, an unscaled CSS length.
  - LayerView.scale (mirrors/cm6/view/src/layer.ts:262-268), which cancels the editor's scale on the layer element, is disposed DROP (raw/units.jsonl: `a surface draws markers in its own coordinates`).
  - Behaviors view.rectanglesForRange.B3, view.scrollPastEnd.plugin.update.B1.
- **Open because.** CHANGELOG 6.26.2 (mirrors/cm6/view/CHANGELOG.md:833) `Improve behavior of scrollPastEnd in a scaled editor` shows cm6 attends to scale here, yet the mixture stays. D4 (how the core asks geometry and in which space) is open; the DROP of LayerView.scale says markers are drawn in the surface's coordinates but not which space the core computes them in.
- **Bears on it.**
  - Observable only when the editor is scaled (scaleX or scaleY not 1): the left and right edges of full-width selection pieces (off by padding * (scale - 1)), and the bottom padding scrollPastEnd sets.
  - At scale 1 both spaces agree and nothing differs: every unscaled fixture records the same values either way.
  - The values a Ferrum surface returns for padding, line height and client height decide the result; the page's fixtures record cm6's mixture.
- **Blocks.** D4's answer for scaled surfaces; the fixtures of scaled editors in the (b) run record cm6's output and wait on nothing.
- **Raised by.** The spec-auditor of the layer chunk, S2 (a), 2026-12-20. (chunk question layer-q3, item view.cm6.210).

## Q63. A layer's drawn container is handed to client callbacks, and content they add to it breaks the layer's redraw (new facts for Q29).
- **Found.**
  - mirrors/cm6/view/src/layer.ts:201, :209, :212 (LayerConfig.update, mount, destroy): each receives the layer's HTMLElement.
  - mirrors/cm6/view/src/layer.ts:272-286 (LayerView.draw): the walk takes the container's children as the drawn markers' elements, in order, and removes every child it did not reuse.
  - Probe docs/parity/ferrum-view/oracle/cm6/layer/probe-page-layer.ts, case L.stray.withUpdate: a mount that appends a span, then one marker with an update method: TypeError `Cannot read properties of undefined (reading 'constructor')` logged, nothing drawn; case L.stray.noUpdate: the marker is drawn before the span and the span is removed.
  - cursorLayer writes the container's style (animation name and duration, mirrors/cm6/view/src/draw-selection.ts:89, :101), the only use in the pinned packages.
  - Behaviors view.LayerView.draw.B6, view.LayerView.constructor.B6; throw row at mirrors/cm6/view/src/layer.ts:274.
- **Open because.** Q29 (docs/parity/ferrum-view/questions.md) leaves open what client-drawn content is in Ferrum and lists widgets, tooltips, panels, gutter markers and the dialog, not a layer's container or its markers. The inventory rows view.cm6.308, .311 and .312 name Q29 for the container's Rust form. No decision says whether a client may put content of its own in a layer's container.
- **Bears on it.**
  - In cm6 a client can add children to the container from mount or update; the next redraw either throws (logged, layer frozen) or deletes them, depending on whether the first marker has an update method.
  - The one consumer (drawSelection) only writes the container's style: the blink restart and period (view.cursorLayer.update.B1, view.setBlinkRate.B1).
  - No package in mirrors/cm6 other than view defines a layer (grep of `layer(` in mirrors/cm6/*/src).
- **Blocks.** The Rust form of LayerConfig.update, mount and destroy at S5, with Q29.
- **Raised by.** The spec-auditor of the layer chunk, S2 (a), 2026-12-20. (chunk question layer-q4, item view.cm6.311).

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

## Q65. What a negative or NaN cursorBlinkRate does is decided by the browser's CSS parser, not by cm6's code.
- **Found.**
  - mirrors/cm6/view/src/draw-selection.ts:101 (setBlinkRate): `dom.style.animationDuration = state.facet(selectionConfig).cursorBlinkRate + "ms"`, with no check of the value
  - mirrors/cm6/view/src/draw-selection.ts:29 (selectionConfig.combine): Math.min of the inputs, so one NaN input makes the combined rate NaN and one negative input makes it negative
  - fixture F0267 (D.rateFormat, linux page): after 1e-7 the inline duration reads back `1e-07ms`; reconfigured to NaN it stays `1e-07ms`; F0199 (D.update): -5 after 700 leaves `700ms`; 1e9 reads back `1e+09ms`, 0.1 + 0.2 `0.3ms`
  - behaviors view.setBlinkRate.B1, view.cursorLayer.update.B3 (corrected by this run to name NaN), view.selectionConfig.combine.B2
- **Open because.** cm6 writes JavaScript's string of the number and leaves its validity to the CSS engine; the decisions in force (D12 input excluded by type, D17 the integer domain) do not say whether a blink period is a type that admits NaN or negative values, and no behavior row can state what a surface without a CSS parser keeps.
- **Bears on it.**
  - Observable result in the page: an invalid period keeps the previous period, which depends on the history of reconfigurations (700 then -5 blinks at 700 ms; a fresh editor created with -5 has no inline duration, so the base theme's 1.2s applies: deduction from theme.ts:126 and the rejected declaration, not run)
  - The SelectionConfig documentation says only `Defaults to 1200. Can be set to 0 to disable blinking` (draw-selection.ts:10-11); no consumer package in mirrors/cm6/*/src passes a cursorBlinkRate
  - Why cm6 does it: the period reaches the browser as an inline CSS animation-duration (a limit of its stack: the browser runs the animation); none found beyond the code structure
  - Cases: NaN (a computed rate), negative values, values the browser accepts but serializes differently (1e9 as 1e+09ms)
- **Blocks.** The contracts row of the cursor blink order (the rows of chunk layer in raw/contracts.jsonl, units cursorLayer.update, setBlinkRate) at S5: what the fake surface does with a rejected period.
- **Raised by.** spec-auditor (layer matcher, S4 item 2), 2026-12-24 (chunk question layer-q8, item view.cm6.300).

## Q66. The open edges of every selection piece are placed from the padding and text indent of the first line element in the content, whatever line the piece is on.
- **Found.**
  - mirrors/cm6/view/src/layer.ts:108-111 (rectanglesForRange): `content.querySelector(".cm-line")` and its computed paddingLeft, paddingRight and textIndent give leftSide and rightSide for the whole range
  - fixture F0284 (F.range.firstLinePadding): with `.cm-line:first-child` padded 30/40 px and the other lines 6/2 px, a range over lines 2 to 4 draws its open pieces from 30 to 560, and its last piece, ending one character into line 4 (text from 6 to 14), at left 30 with width 0
  - fixture F0280 (F.range.linePadding): padding 10.7 px and text indent -5.5 px give an open left edge at 5 (parseInt truncates both)
  - fixtures F0288, F0289 (F.range.noLine.twoWidgets): with no .cm-line element the middle piece spans the content rect, 0 to 600
  - behavior view.rectanglesForRange.B3
- **Open because.** The code reads one line's style on purpose or for economy and no comment says which; CHANGELOG.md:1924 (0.19.32) `Properly draw selections when negative text-indent is used for soft wrapping` explains the text-indent term but not the choice of the first line; no decision in force covers per-line padding.
- **Bears on it.**
  - Observable whenever lines carry different padding or indent: a line decoration with a class that pads it, a theme rule matching some lines (the deduction that the merge package's or lsp-client's line paddings are applied to all lines or none is from their theme.ts files, not run)
  - The first .cm-line found is the first line element of the drawn content, which changes with the viewport and with block widgets at the top, so the edges of the same selection can move when the viewport moves (deduction from querySelector over the drawn content, not run)
  - Why cm6 does it: one getComputedStyle per markers call instead of one per line (a cost of reading layout in the browser, deduction from the code structure); none found in comments
  - Who sees it: drawSelection's selection layer (every non-empty range), any client layer using RectangleMarker.forRange
- **Blocks.** The fake of the contracts row view.cm6.210 at S5 (which line's padding the surface reports), and conformance of F0280-F0289.
- **Raised by.** spec-auditor (layer matcher, S4 item 2), 2026-12-24 (chunk question layer-q9, item view.cm6.210).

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

## Q70. The hover side on a right-to-left span is mirrored only on the document's first line.
- **Found.**
  - mirrors/cm6/view/src/tooltip.ts:684-686 (HoverPlugin.startHover): `view.bidiSpans(line).find(s => s.from <= pos && s.to >= pos)` with pos absolute, while BidiSpan from and to are offsets in the line (EditorView.coordsAtPos finds the span with pos - line.from, mirrors/cm6/view/src/editorview.ts:790-791).
  - Probe docs/parity/ferrum-view/oracle/cm6/tooltip/probe-page-hover.ts, cases rtlRight and rtlLeft (Hebrew on line 1): side mirrored, (1, -1) right of the boundary. Probe docs/parity/ferrum-view/oracle/cm6/tooltip/probe-page-extra.ts, case rtlSecondLine (Hebrew on line 2, spans [[0, 4, RTL]], line from 4): (5, -1) left and (5, 1) right of the boundary, not mirrored.
  - Behavior view.HoverPlugin.startHover.B5.
- **Open because.** cm6's code gives the result; the comparison of line offsets with an absolute position reads as a slip, but no comment, CHANGELOG entry or test states the intent, and no decision row covers it. D16 lets only the consultant adopt a difference.
- **Bears on it.**
  - Observable: the side a hover source receives on right-to-left text after the first line, and so which diagnostic lint shows when the pointer is between two (mirrors/cm6/lint/src/lint.ts:257-259 picks by side).
  - On line 1 offsets and positions coincide, and a span can also match by accident on a later line when its line offsets cover the absolute position (a long line; deduction).
  - Under D1 the same comparison mixes line-relative and absolute byte offsets.
- **Blocks.** The (b) run's hover fixtures on right-to-left lines (they record cm6's result); S5's design of the side computation.
- **Raised by.** spec-auditor, tooltip (a), 2026-12-20 (chunk question tooltip-q4, item view.cm6.238).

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

## Q76. On Safari, an editor transformed after its first tooltip was placed keeps that tooltip in fixed positioning at viewport coordinates while it stays the first tooltip.
- **Found.**
  - mirrors/cm6/view/src/tooltip.ts:272-276 (tooltipPlugin.readMeasure): on browser.safari the fallback test runs only while the first node's style is top Outside and left "0px", the state createTooltip gives it before its first placement (tooltip.ts:248-249).
  - Fixture F0358 (P.translatedAfterPlacement, safari page): after a reconfiguration translates the editor by (10px, 20px) and repositionTooltips runs, the tooltip stays position fixed with top "44px" and left "56px" (the anchor's viewport coordinates written in a box offset by the transform); F0359 (linux page) switches to absolute with top "24px" and left "46px". A new tooltip replacing the first is absolute on both pages (F0358, F0359).
  - mirrors/cm6/view/CHANGELOG.md:47 (6.44.0): "Fix an issue where, on Safari, tooltips would switch to absolute (rather than fixed) positioning even if the editor isn't in a transformed element."
- **Open because.** cm6's code and CHANGELOG state why the test is limited to the hidden state (Safari's offsetParent, comment tooltip.ts:268-270) and say nothing about a transform applied after placement; behavior view.tooltipPlugin.readMeasure.B3 records the behavior.
- **Bears on it.**
  - The mechanism exists because of the browser (fixed positioning inside a transformed ancestor; Safari's offsetParent); madeAbsolute is DROP in raw/units.jsonl and position is not ported (inventory view.cm6.236), so no Ferrum output depends on it as disposed (deduction).
  - Observable in cm6 for Safari users only: a tooltip drawn 10 px right and 20 px below its anchor in F0358's case (the rectangle read back is not recorded after repositionTooltips; the offset is deduced from the transform).
- **Blocks.** Nothing in S4; whether view.tooltipPlugin.readMeasure.B3 is a behavior to reproduce or a cm6 limitation, for the consultant's reading of the item's disposition.
- **Raised by.** spec-auditor, tooltip matcher (S4), 2026-12-25 (chunk question tooltip-q11, item view.cm6.217).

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

## Q80. A step of EditorView.update that throws leaves the drawn document behind the stored state, and later changes are drawn onto the stale DOM
- **Found.**
  - Fixture F0040 (view.EditorView.update.B16): a decoration function that throws during dispatch propagates the error; the view returns to Idle with the new state "!abc" stored while the line still shows "abc".
  - A later dispatch deleting "!" is applied to the stale DOM: the state is "abc" and the line shows <span class="m">a</span>c.
- **Open because.** The row's text holds and records cm6's result; no row, decision (view.cm6.062.d1 covers an update listener that panics) or comment says what the view keeps when another step of update throws, and Q3 leaves D13 for this crate to S5.
- **Bears on it.**
  - The person editing sees a line that differs from the document after any extension error during an update, and every later edit is drawn against it. Deduction: cm6 defect, not verified against cm6's issue tracker.
  - Bears on D13 for this crate at S5 (what the view keeps when a panic escapes an entry point).
- **Blocks.** S5's D13 for this crate; the matcher of view.EditorView.update.B16 at S4.
- **Raised by.** The spec-auditor of the view chunk, S2 (b), 2026-12-20, as a candidate in its report (the (b) card names no questions file); written into this file by the orchestrator. (chunk question view-q5, item view.cm6.062).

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

## Q83. An update listener that throws during measure is not caught, while one that throws during update is
- **Found.**
  - mirrors/cm6/view/src/editorview.ts:523-524 (EditorView.measure) calls each updateListener with no try block
  - mirrors/cm6/view/src/editorview.ts:338-341 (EditorView.update) catches each and logs it with the context "update listener"
  - blind entry of view.cm6.062: listener throws during measure
- **Open because.** No comment, doc or CHANGELOG entry found says why the two call sites differ.
- **Bears on it.**
  - From reading: after a throw in measure the remaining listeners are skipped and the exception leaves the animation-frame callback; the update state is already Idle (editorview.ts:518-521), so the view stays usable
  - exceptionSink sees listener errors only through update's catch
- **Blocks.** The behaviors of view.cm6.062 and view.cm6.017 (error contract) at S4's matcher.
- **Raised by.** spec-auditor (view lister, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question view-q9, item view.cm6.062).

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

## Q85. A DOM change read from a delayed flush that applies nothing makes update's microtask throw a TypeError
- **Found.**
  - mirrors/cm6/view/src/editorview.ts:284-290 (EditorView.update): pendingKey is observer.delayedAndroidKey; when it is null and observer.delayedFlush > -1, the DOM change is read with pendingKey still null
  - mirrors/cm6/view/src/editorview.ts:346-347: `if (!applyDOMChange(this, domChange) && pendingKey!.force)` reads `force` of null when applyDOMChange returns false
  - fixture F0299 (ios, case s4.ios.delayedFlushNothing): a block element added to a line and removed again schedules a delayed flush (domobserver.ts:80-82); a dispatch reads the change, applyDOMChange applies nothing, and the page records the unhandled rejection "TypeError: Cannot read properties of null (reading 'force')"; the document stays "abc\ndef"
  - fixture F0298 (ios, case s4.ios.delayedFlush): the same path with a change that applies ("abc\nzz\ndef") throws nothing, because `&&` stops at a true applyDOMChange result
  - behavior view.EditorView.update.B8 (corrected) states the TypeError
- **Open because.** The `!` asserts that pendingKey is set whenever domChange is, which the delayed-flush arm at editorview.ts:288-290 does not ensure; no code comment or CHANGELOG entry found says whether the delayed-flush case was meant to reach the synthetic key. cm6's code throws, and the specification records that; whether Ferrum reproduces an exception inside a deferred task is not settled by D8 (the DOM path is not ported) or by any decision found.
- **Bears on it.**
  - Observable on iOS, on Chrome for Android and on IE 11, the platforms whose mutation paths call flushSoon (mirrors/cm6/view/src/domobserver.ts:76-82, :100, :200; mirrors/cm6/view/src/input.ts:937, :1004)
  - The throw happens after the update has completed: the state, listeners and drawing of the dispatch are unaffected (F0299 log: the listener call of the dispatch, then the rejection); the throw ends the microtask, which has nothing after the synthetic-key check, so nothing else is skipped (deduction from editorview.ts:343-348)
  - The exception is not routed through logException or the exceptionSink facet: it reaches the page as an unhandled promise rejection (F0299)
  - Deduction, not run: an application that treats unhandled rejections as fatal sees an error on these platforms whenever a dispatch meets a pending DOM change that changes nothing
- **Blocks.** The Rust form of view.EditorView.update.B8 at S5 (D8's input path, whether the delayed-flush arm is kept).
- **Raised by.** spec-auditor (view matcher, S4 item 2), 2026-12-25 (chunk question view-q11, item view.cm6.014).

## Q86. A row with kept false says no kept code reads what EditorView.updatePlugins asks of the platform, while the handler table that call stores is read by kept code.
- **Found.**
  - Line 14 of the rows of chunk view in raw/contracts.jsonl (1-based) has kept: false for mirrors/cm6/view/src/editorview.ts:386 EditorView.updatePlugins, and its question says updatePlugins asks nothing of the surface that kept code reads; it reaches the platform only through InputState.ensureHandlers (input.ts:127, disposed DROP in raw/units.jsonl).
  - ensureHandlers ends with this.handlers = handlers (mirrors/cm6/view/src/input.ts:141); InputState.runHandlers reads this.handlers[type] (input.ts:115-118) and is on the kept row of view.cm6.053.
  - The same call is on kept rows for the constructor (editorview.ts:212) and setState (editorview.ts:375); updatePlugins makes it at editorview.ts:407 when the plugin specs changed.
  - The S4 contracts via run appended the fact to the row's question; its card does not let it change kept.
- **Open because.** The rule for kept (tooltip-q10, tools/chunk_checks.py PRE_VIA) and the disposition of ensureHandlers say how a reach is recorded, not whether a reach whose platform part is DROP but which also stores state that kept code reads makes the row kept. No decision settles which of the two the row is.
- **Bears on it.**
  - The three calls of ensureHandlers sit on rows of two kinds: kept for the constructor and setState, kept false for updatePlugins.
  - Deduction: what a test-writer reads from a kept false row is that a fake needs nothing for it; the handler table updatePlugins rebuilds is what runHandlers dispatches to after the plugins change.
  - Not probed.
- **Blocks.** S5's contracts of view (the platform protocol's rows); the join is not blocked.
- **Raised by.** orchestrator, from the S4 contracts via run of view, heights, decoration and extension, 2026-12-25 (chunk question view-q12, item none).

## Q87. Writing the platform's selection is a dropped unit in its dispositions and an order asked of the surface in the contracts rows.
- **Found.**
  - DocView.updateSelection and DocView.enforceCursorAssoc are disposed DROP in raw/units.jsonl with the reason 'A DOM position or selection, for the browser's own selection and events; a surface maps its own nodes (D7, D8)'.
  - The reason for EditorView.focus (editorview.ts:883, CONTRACT) says writing the DOM selection (dom.ts:307-327, docview.ts:162) is a browser's.
  - The contracts row of view.cm6.046 (line 7 of the rows of chunk view in raw/contracts.jsonl) says focus asks the surface to place the native selection from the state's selection.
  - To match it the S4 contracts via run put the calls of updateSelection on the kept rows view.cm6.014, view.cm6.017 and view.cm6.046 of the rows of chunk view in raw/contracts.jsonl, and of enforceCursorAssoc on view.cm6.003 of the rows of chunk heights in raw/contracts.jsonl, each saying kept code reads nothing back.
- **Open because.** The dispositions and the contracts rows were written at different steps (S1, S4); neither D7, D8 nor tooltip-q10 says whether an order the core gives the surface with nothing read back belongs in the contract.
- **Bears on it.**
  - Observable to an embedder: after an update that redrew, or a focus, cm6 sets the native selection; whether a surface is told when to do so is what the rows say and the dispositions do not.
  - The imprecise positions updateSelection records are read only by DOMChange's constructor (domchange.ts:24, DROP), per the run's report; not checked further.
- **Blocks.** S5's contracts and design of view (the platform protocol under D8); the join is not blocked.
- **Raised by.** orchestrator, from the S4 contracts via run of view, heights, decoration and extension, 2026-12-25 (chunk question view-q13, item view.cm6.046).

## Q88. The timer the print handler sets is not released by destroy, and it calls requestMeasure on the view after it.
- **Found.**
  - mirrors/cm6/view/src/domobserver.ts:163-168 (DOMObserver.onPrint): sets viewState.printing, calls view.measure(), and calls setTimeout(() => { printing = false; view.requestMeasure() }, 500) without storing the timer.
  - DOMObserver.destroy releases its other timers and observers (the row of view.cm6.048, line 8 of the rows of chunk view in raw/contracts.jsonl, extended by the S4 contracts via run).
- **Open because.** DOMObserver is disposed DROP (D8); the row of destroy (CONTRACT) says releasing listeners is the surface's. Nothing says whether a measure request after destroy is part of what the core reproduces or a limitation of cm6.
- **Bears on it.**
  - On a destroyed view requestMeasure schedules an animation frame on view.win (editorview.ts:598-599) and EditorView.measure returns at once (editorview.ts:422), so the late request is deduced to change nothing observable but a scheduled frame. Not probed.
  - Bears on whether a surface's print notification can outlive the view it names.
- **Blocks.** Nothing before S5.
- **Raised by.** orchestrator, from the S4 contracts via run of view, heights, decoration and extension, 2026-12-25 (chunk question view-q14, item view.cm6.048).

## Q89. On iOS, cm6's keymap counts the platform as mac while keyName's Cmd+Shift rule does not, and the surface's one answer to which system runs does not tell the two apart
- **Found.**
  - mirrors/cm6/view/src/browser.ts:15 (default export, mac): mac is `ios || /Mac/.test(nav.platform)`; keymap.ts:79 (currentPlatform) compiles the keymap for "mac" when it is true (Mod- is Meta, the `mac` field is read).
  - mirrors/marijn/w3c-keyname/index.js:83 (mac): w3c-keyname has its own test, `/Mac/.test(navigator.platform)`, with no iOS term; keyName (index.js:104) ignores event.key and reads the shift table at keyCode when that test is true and Meta and Shift are held without Ctrl or Alt.
  - Fixtures F0186 (mac page, navigator.platform "MacIntel"), F0190 (safari page, "MacIntel") and F0189 (ios page, "iPhone"), case s4.platformKeymap, bindings Meta-b, Meta-B and Shift-Meta-b: an event {key "b", keyCode 66, Meta+Shift} runs "Meta-B" on mac and safari and "Meta-b" on ios; on every one of these pages the keymap compiles for mac ("y mac" fires for Meta+y, Mod-q for Meta+q). Behaviors view.runHandlers.B1 (states w3c-keyname's own test), view.browser.B1, view.currentPlatform.B1.
  - docs/decisions/ferrum-view.md "S1 dispositions (5)" (line 116): the operating-system flags (`mac`, which cm6 sets on iOS too, `windows`, `linux`, `ios`, `android`) are the surface's answer; "S1 dispositions (3)" point 2 (line 196): keymap.ts is CORE whole, with what it reads of w3c-keyname (keyName's rules), IE branch and Edge legacy names not ported.
- **Open because.** The decisions keep keyName's rules in the core and make `mac` (true on iOS) the surface's answer, but keyName's rule turns on a different test, navigator.platform matching /Mac/, which is false on an iPhone and true on an iPad that reports a desktop platform ("MacIntel"). Neither decision says which answer the core's keyName reads, and the contracts row of browser.ts:14 names only the mac, windows, linux, ios and android flags.
- **Bears on it.**
  - Why cm6 does it: w3c-keyname's comment (index.js:102) says that on macOS keys held with Shift and Cmd do not reflect Shift in `.key`; the package is shared and tests the desktop platform string only. cm6 adds the iOS term to browser.mac for its own rules (iOS keyboards use Cmd as the command modifier). No CHANGELOG entry about the two tests was found.
  - What is observable: on an iPhone page, a binding written "Shift-Mod-b" (Shift-Meta-b) is reached by Cmd+Shift+b only through the fourth lookup (keymap.ts:264-265, name "b" plus Shift) when no "Meta-b" binding exists; with a "Meta-b" binding, Cmd+Shift+b runs it on iOS (F0189) and runs "Meta-B" on macOS (F0186). A core that reads one mac answer for both rules gives macOS's result on iOS, or iOS's on macOS.
  - For whom: the consumer keymaps that bind Shift-Mod names (commands' redo "Mod-Shift-z", search, fold) on iOS and iPadOS hardware keyboards; tests of the keymap under an ios platform.
  - What could not be verified: what a real iOS Safari puts in event.key for Cmd+Shift+letter (the runner's ios page sets only the flags cm6 derives; the engine stays Chromium, tools/cm6/browser.ts UA comment).
- **Blocks.** S5 contracts of browser.ts:14 (top level) and runHandlers (the rows of chunk extension in raw/contracts.jsonl), and the keymap's port: which platform answer the core's keyName reads.
- **Raised by.** spec-auditor (extension matcher, S4 item 2), 2026-12-25 (chunk question extension-q1, item view.cm6.182).

## Q90. The isolate tree getIsolatedRanges builds for one mark depends on the extents, values and input order of the other marks around it: an unbroken mark can come out as several isolates, and two marks as one, and the line's visual order changes with it.
- **Found.**
  - mirrors/cm6/view/src/extension.ts:311-320 (getIsolatedRanges, span) extends a level's last isolate only when the open count is above 0 at that level, the isolate ends at the span start and its unresolved bidiIsolate == the mark's; otherwise it opens a new isolate and every deeper level opens a new one in its empty inner list. The open count is RangeSet.spans' openEnd of the previous span (mirrors/cm6/state/src/rangeset.ts:435, :861-864), counted from the end of the active list, ordered by rank then end (rangeset.ts:792-793).
  - Split: an RTL mark 0-8 in a first bidiIsolatedRanges input under RTL marks 0-4 and 4-8 of a second gives [0,4,rtl,[[0,4,rtl]]], [4,8,rtl,[[4,8,rtl]]] (F0229); under an RTL 0-4 of a second input, [0,4,rtl,[[0,4,rtl]]], [4,8,rtl] (F0223); RTL 0-8, LTR 2-8, RTL 4-8 in three inputs give [0,2,rtl], [2,4,ltr,[[2,4,rtl]]], [4,8,rtl,[[4,8,ltr,[[4,8,rtl]]]]], the 0-8 mark as three isolates (F0232); LTR 4-8 of a first input under RTL 0-6 of a second gives [0,6,rtl,[[4,6,ltr]]], [6,8,ltr] (F0240). The same 0-8 mark with the touching pair in an earlier input stays one isolate holding two (F0230).
  - Merge: an RTL mark 4-8 of a second input over an RTL 0-8 of a first extends the 0-8 mark's isolate, [0,8,rtl,[[4,8,rtl]]] (F0217); with unequal values, [0,4,rtl], [4,8,ltr,[[4,8,rtl]]] (F0218); an auto mark never extends an explicit one even where it resolves to the same direction (F0225-F0228). Behavior view.getIsolatedRanges.extension.B3 (corrected); view.MarkDecorationSpec.bidiIsolate.B2 and fixture F0287 of fixtures/motion.jsonl show the visual order change: RTL then RTL gives spans [4,8,1], [0,4,1], auto then RTL gives [0,4,1], [4,8,1] on a Hebrew line.
  - questions.md motion-q8 (problem: isolates from several sets nest by rank order, which can place an isolate inside one that does not contain it) deduces a non-contained inner isolate; in every case run here the walk keeps each inner isolate inside its parent by splitting the marks instead (F0240, the shape motion-q8 names, an isolate of an earlier input overlapping one of a later input without being inside it: LTR 4-8 then RTL 0-6 gives [0,6,rtl,[[4,6,ltr]]], [6,8,ltr]; F0221: RTL 0-8 then a later RTL 4-6 gives [0,6,rtl,[[4,6,rtl]]], [6,8,rtl]; F0229, F0232). Deduction from the code: an isolate is created or extended only inside a span where every level above it is active, so an inner isolate never reaches past its parent.
- **Open because.** cm6's code fixes the result for every input (the fixtures reproduce it), but nothing in the code, its comments or CHANGELOG.md says whether the dependence on other inputs' marks is wanted; extension.ts has no comment on the open test, and the CHANGELOG entry adding bidiIsolatedRanges (6.17.0) does not speak of several inputs. The decisions in force and motion-q8 do not treat splitting or merging.
- **Bears on it.**
  - Why: the open test exists so that a mark crossing a span boundary keeps one isolate (deduction from the structure: without it every span would open a new isolate); it reads RangeSet.spans' open count, which counts only from the outermost inward, so a mark under one that ends at the boundary is counted closed. No comment or CHANGELOG entry names an editor need for the split or the merge; none found for a stack reason either.
  - What is observable: the visual order of a mixed line (bidiSpans, and through it cursor motion, coordinates and selection drawing). In the motion chunk's F0287 on a Hebrew line, one isolate 0-8 holding an inner 4-8 gives spans [4,8,1], [0,4,1] (4-8 drawn first) and two isolates 0-4, 4-8 give [0,4,1], [4,8,1]; the split cases of this chunk (F0223, F0229, F0232, F0239, F0240) turn one mark's isolate into several the same way (deduction: their spans were not run, the extension interpreter has no bidiSpans op).
  - For whom: the bidiIsolatedRanges inputs of consumer packages: language's isolates (mirrors/cm6/language/src/isolate.ts:79, :124-128, values Direction.RTL, Direction.LTR and null chosen from the syntax tree) together with any other input an application adds; with one input, marks of one set that overlap (one starting inside another and ending later) merge as well (F0201).
  - Cases: two or more marks that overlap or nest across inputs, or overlap in one set; marks that only touch never merge (F0196-F0200, F0214-F0216). Positions are the same on astral text (every case also runs on an astral line, positions doubled). Not verified: how the browser's own bidi rendering of the DOM isolates (the elements cm6 draws for the marks) compares with the split tree.
- **Blocks.** Nothing in S4 waits on it: the behavior row and its fixtures record what cm6 does. It bears on whether Ferrum reproduces the split and the merge as observed (D11), decided before the implementation of getIsolatedRanges (view.cm6.071).
- **Raised by.** spec-auditor, extension row correction (S4 item 2), 2026-12-25 (chunk question extension-q2, item view.cm6.071).

## Q91. cm6 measures the window two ways: the covered margins and the visible range use the layout viewport, scrolling a rectangle into view uses the visual viewport.
- **Found.**
  - mirrors/cm6/view/src/extension.ts:365 (getCoveredMargins): right = win.innerWidth, bottom = win.innerHeight, read only when a scrollMargins function returns a value.
  - mirrors/cm6/view/src/viewstate.ts:14-15, :25, :41-42 (visiblePixelRange, inWindow): innerWidth and innerHeight.
  - mirrors/cm6/view/src/dom.ts:114-121 (windowRect, used by scrollRectIntoView): the visualViewport's size when the window has one, else innerWidth and innerHeight.
  - Line 14 of the rows of chunk extension in raw/contracts.jsonl, extended by the S4 contracts via run, states the first.
- **Open because.** The rows record each read as cm6 does it; no decision says whether a surface gives one window rectangle or two, or whether the difference is cm6's to keep.
- **Bears on it.**
  - Observable where the visual viewport differs from the layout viewport (pinch zoom, an on-screen keyboard on mobile): a margin or a visible range computed against one rectangle and a scroll against the other. Not probed.
  - Deduction: a native surface has one window rectangle unless the contract asks for two.
- **Blocks.** S5's contracts of extension and heights (the window geometry the surface gives under D4).
- **Raised by.** orchestrator, from the S4 contracts via run of view, heights, decoration and extension, 2026-12-25 (chunk question extension-q3, item none).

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

## Q94. With right-to-left content in a left-to-right editor, the gutters' covered margins describe a band that covers nothing, while the gutter still covers the left edge.
- **Found.**
  - mirrors/cm6/view/src/gutter.ts:267-269 (gutterView.provide): the margins are read with `view.textDirection == Direction.LTR`, the content's direction, while the gutters' position follows the editor's direction (the scroller's flex order). Behavior view.gutterView.provide.B2.
  - docs/parity/ferrum-view/oracle/cm6/gutter/probe-page-gutter.ts, case G.rtl (contentAttributes dir rtl, editor left to right): before-container at x 0..21, after-container at 599..600, textDirection RTL, coveredMargins {right: 0, left: 600}; case G.rtlEditor (editorAttributes dir rtl): before-container at 579..600, value {right: 579, left: 1}; case G.ltr: {left: 21, right: 599}.
- **Open because.** No specification row or decision says which direction places the gutters for coveredMargins; cm6 has no comment or CHANGELOG entry on it (searched mirrors/cm6/view/CHANGELOG.md for coveredMargins and gutter direction).
- **Bears on it.**
  - Consumers of the covered bands (getCoveredMargins, mirrors/cm6/view/src/extension.ts:355): scrolling a range into view (mirrors/cm6/view/src/docview.ts:547), mouse-selection autoscroll (mirrors/cm6/view/src/input.ts:416) and tooltip visibility (mirrors/cm6/view/src/tooltip.ts:301); in case G.rtl a cursor scrolled to the left edge can end under the 21 px gutter, and tooltips are not kept clear of it. Deduction from the value, not probed through scrolling or tooltips.
  - Who meets it: documents whose content direction is set right to left (contentAttributes or the dir of the content) in an editor that is left to right, such as Hebrew or Arabic notes in a left-to-right application.
  - Why cm6 does it: none found.
- **Blocks.** The golden note of view.gutterView.provide.B2's right-to-left case.
- **Raised by.** spec-auditor (gutter, part a), 2026-12-20 (chunk question gutter-q3, item view.cm6.260).

## Q95. When an isolate splits a run of left-to-right text inside right-to-left text, the spans the analysis returns put the run's pieces in another visual order than the browser displays, and visual cursor motion on such a line can cycle without reaching the line end.
- **Found.**
  - mirrors/cm6/view/src/bidi.ts:319 and :333-334 (emitSpans, scanning forward) and :363 and :377-378 (scanning backward): a run of the other kind in a section of own type R is not recursed on (`recurse` is null at :301, :346 when ourType is R), so each piece between isolates is emitted as its own span at level + 1 in scanning order, and the isolates' spans between them; nothing reverses the run as a group. Behavior view.BidiSpan.B37.
  - docs/parity/ferrum-view/oracle/cm6/motion/probe-page-bidi.ts, case extra (linux and mac pages): "\u05d0 see code here \u05d1" in an RTL editor with an LTR isolate over "code" (6-10): spans "0-2:1 2-6:2 6-10:2 10-15:2 15-17:1", order left to right by the spans "16-15-10-11-12-13-14-6-7-8-9-2-3-4-5-1-0" (reads "here code see"), by the browser "16-15-2-3-4-5-6-7-8-9-10-11-12-13-14-1-0" ("see code here"); without the isolate the spans are "0-2:1 2-15:2 15-17:1" and both agree; an auto isolate gives the same as the LTR one. "\u05d0abc\u05d1" RTL with an LTR or RTL isolate over 2-3: spans "0-1:1 1-2:2 2-3:2 3-4:2 4-5:1", order "4-3-2-1-0", browser "4-1-2-3-0". "x\u05d0abc\u05d1y" LTR with isolates: spans order "0-5-4-3-2-1-6", browser "0-5-2-3-4-1-6". "abcdef" LTR with an RTL isolate over 1-5 holding an LTR isolate over 2-4: spans "0-1:0 4-5:2 2-4:2 1-2:2 5-6:0", order "0-4-2-3-1-5", browser "0-1-2-3-4-5".
  - docs/parity/ferrum-view/oracle/cm6/motion/probe-bidi-node.ts, case walk.splitRun: moveVisually forward from cursor(0, -1) on the first line visits heads 1, 2, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2, 9, ... and never returns null (capped at 76 steps); backward from the line end it reaches the start in 17 steps. Behavior view.EditorView.moveByChar.B11.
  - docs/parity/ferrum-view/oracle/cm6/motion/probe-page-bidi.ts, case motion: EditorView.moveByChar forward 24 times from cursor(0, -1) in that editor gives heads 1, 2, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2, 9, ... (the same cycle through the view); without the isolate it reaches 17.
  - No cm6 test covers the case: the isolate tests of mirrors/cm6/view/test/webtest-bidi.ts:163-224 (rows webtest-bidi#125-#136) have isolates only in runs of the base direction or in left-to-right sections, where the recursion at :316-317 / :360-361 handles them. mirrors/cm6/view/CHANGELOG.md has no entry naming this: its isolate entries (:49, :75, :933, :937, :1117, :1620) are about auto-direction resolution, nested auto isolates, isolates after the first line, the bidiIsolatedRanges facet and highlightSpecialChars.
- **Open because.** cm6's code is the specification and does what it does; decision view.cm6.044.d4 (Q20) reproduces cm6's reduced UAX #9, which concerns its character tables and bracket list, not the emission of split runs; view.imp.013 (candidate, full UAX #9) names RLM/LRM, embeddings, presentation forms and astral scripts, not this; no decision names the split-run order or the motion cycle.
- **Bears on it.**
  - Why cm6 does it: none found; the code comment at bidi.ts:278-282 says spans are emitted 'in visual order', which the probes show does not hold here. Deduction: a defect of emitSpans, not a limit of cm6's stack.
  - Observable to the person editing: the cursor and selection drawn from these spans (coordsAtPos, layer.ts) disagree with the displayed text on such a line, and cursorCharLeft in an RTL editor (mirrors/cm6/commands/src/commands.ts:39 through moveByChar) traps the cursor in a cycle (deduction from the moveByChar run; the commands package itself was not run).
  - Where it happens: isolates come from EditorView.bidiIsolatedRanges; @codemirror/language's bidiIsolates marks syntax nodes with an `isolate` prop as isolates with a dir attribute (mirrors/cm6/language/src/isolate.ts:125-127), so left-to-right code inside right-to-left prose with an isolated node is the case (deduction: which nodes is the language's choice, not run).
  - Who reads the spans: EditorView.bidiSpans' callers in view (moveByChar, coordsAtPos, posAtCoords' InlineCoordsScan, selection drawing in layer.ts, hover tooltips), and the motion chunk's part 2 behaviors on cursor.ts; a fixture that records cm6's spans for these lines records the cycle.
- **Blocks.** The (b) run of motion: whether its fixtures for these lines are written as reproduced behavior or marked; and S3's approval of view.BidiSpan.B37 and view.EditorView.moveByChar.B11.
- **Raised by.** spec-auditor, motion (a) part 1, 2026-12-20 (chunk question motion-q1, item view.cm6.163).

## Q96. The analysis departs from UAX #9 in rules and in character classes that the full-UAX #9 improvement candidate does not name, and some of these change the display order against the browser's.
- **Found.**
  - W7 within W4: "a1,2\u05d0" LTR gives "0-2:0 2-3:2 3-4:0 4-5:1": the comma between digits after L takes EN and stays at level 2 between level-0 text, because the single pass keeps `prev` as the type before W7 (mirrors/cm6/view/src/bidi.ts:181; view.BidiSpan.B24). The browser displays it in the same order (docs/parity/ferrum-view/oracle/cm6/motion/probe-page-bidi.ts, case extra): the levels differ, the order does not.
  - The shortcut and the full analysis disagree for LTR text: "a1,2 (x) %3" gives "0-11:0" through computeOrder's shortcut (mirrors/cm6/view/src/bidi.ts:398) and "0-2:0 2-3:2 3-11:0" through computeSectionOrder (docs/parity/ferrum-view/oracle/cm6/motion/probe-bidi-node.ts, case table.trivialVsFull; view.BidiSpan.B11).
  - N0 counts only L and R inside a bracket pair (mirrors/cm6/view/src/bidi.ts:220), while the comment at :195-196 says EN and AN are treated as R: "\u05d0 (1) a" LTR gives "3-4:2 0-3:1 4-7:0" (docs/parity/ferrum-view/oracle/cm6/motion/probe-bidi-node.ts, case n0.numbersInside); the browser displays it as "4-3-2-1-0-5-6", the spans give "3-2-1-0-4-5-6" (docs/parity/ferrum-view/oracle/cm6/motion/probe-page-bidi.ts, case extra): the closing bracket is placed on the other side.
  - Character classes (docs/parity/ferrum-view/oracle/cm6/motion/probe-bidi-node.ts, case table.charType.bmp; view.BidiSpan.B2, B4, B6, B7): there is no ES ('+' and '-' are NI, so "1+2" and "1-2" do not join as numbers), '/' is NI (CS in Unicode), no B, S or WS class (tab, space and U+2029 are NI or L; rule L1 is not applied), U+2028 and U+2029 are L, Latin combining marks U+0300-U+036F are L (NSM in Unicode), only Arabic marks are NSM, U+05F5-U+05FF are L, U+08AD-U+08FF are L, Arabic Presentation Forms-B U+FE70-U+FEFC are L, ZWJ U+200D is L.
- **Open because.** Decision view.cm6.044.d4 (Q20) reproduces cm6's reduced UAX #9, and these are part of it; view.imp.013 (candidate) states its `better` as agreement with the native display 'for RLM/LRM, explicit embeddings, presentation forms and astral RTL scripts' (docs/parity/ferrum-view/raw/improvements.jsonl), which does not list the rule-level deviations (W4/W7, N0 numbers, the shortcut) nor ES, '/', U+2028, Latin marks, Presentation Forms-B or the Arabic Extended ranges; the register's 'no silent omission' (docs/foundation/maintainer-intent.md) asks each to be found where the maintainer can see it.
- **Bears on it.**
  - Why cm6 does it: the tables are reduced for bundle size (bidi.ts:44-46 for brackets; the encoded tables at :38-41); the single W4-W7 pass and the N0 test have no comment saying why (none found); the shortcut is a cost bound.
  - Observable: the levels BidiSpan carries (moveVisually's bidiLevel, BidiSpan.find's preference) for the W7 case; the display order and therefore caret placement and visual motion for the N0 case against what the browser shows; number joining across '+', '-' and '/' in mixed-direction lines ("\u05d0 1-2" keeps the '-' neutral).
  - Which text: code and formulas in right-to-left prose (brackets around numbers, signs between digits), Latin text with combining accents beside Hebrew or Arabic (U+0301 is L, so a cluster can straddle two spans: "a\u05d0\u0301" cuts the cluster at the span edge, docs/parity/ferrum-view/oracle/cm6/motion/probe-bidi-node.ts case mv.clusterClamp).
- **Blocks.** Nothing in S2 (the behaviors record what cm6 does); the evaluation of view.imp.013 at S5, whose scope these facts bear on.
- **Raised by.** spec-auditor, motion (a) part 1, 2026-12-20 (chunk question motion-q2, item view.cm6.163).

## Q97. One moveByChar call that crosses into a line of another direction moves over that line with the first line's direction.
- **Found.**
  - mirrors/cm6/view/src/cursor.ts:82 (moveByChar): `direction = view.textDirectionAt(line.from)` is read once, for the start line; :88-89 take the next line and its spans (ordered in that line's own direction, editorview.ts:860) but keep `direction`.
  - Probe docs/parity/ferrum-view/oracle/cm6/motion/probe-page-motion.ts, cases moveByChar.perLine2.oneCall and moveByChar.perLine2.fromLine2Start on "ab\n\u05d0\u05d1 cd\nef" with perLineTextDirection and line 2 styled direction: rtl (spans of line 2 "0-3:1 3-5:2"): one call from 1 whose predicate accepts n texts after "b" gives, for n = 1 to 5, "3 a-1", "5 a1 l1", "4 a1 l1", "3 a1 l1", "7 a-1 l2" (texts "\n", " ", "\u05d1", "\u05d0", "c", "d"); single moveByChar steps from cursor(3, -1) give "4 a-1 l1", "5 a-1 l1", "6 a-1 l1", "7 a1 l2".
  - Behavior view.EditorView.moveByChar.B13.
- **Open because.** cm6's code reads the direction once and no comment or CHANGELOG entry (mirrors/cm6/view/CHANGELOG.md searched for "perLineTextDirection", "moveByChar" and "per-line": only :1742, which introduces the facet) says whether the first line's direction is meant for the lines crossed; the decisions in force do not name it.
- **Bears on it.**
  - Why: none found; the spans are recomputed per line (cursor.ts:89) while the direction is not, which reads as an omission (deduction).
  - Observable only with perLineTextDirection on, a `by` predicate that accepts a line break, and lines of different directions: moveByGroup (byGroup categorizes "\n" as Space and goes on, cursor.ts:107), cursorGroupForwardWin, selectGroupForwardWin and deleteGroupForwardWin (toGroupStart, mirrors/cm6/commands/src/commands.ts:108, :366, :632) and moveBySubword (:144).
  - Single-step motion (cursorCharLeft/Right) reads each line's direction because each call starts on the line it moves in.
  - Fixtures of view.EditorView.moveByChar.B13 record cm6's result; a Ferrum that reads each line's direction would fail them.
- **Blocks.** The (b) run's fixtures for view.EditorView.moveByChar.B13 can be written as cm6 behaves; the implementation of moveByChar waits on whether to reproduce it.
- **Raised by.** spec-auditor, motion (a) part 2, 2026-12-20 (chunk question motion-q4, item view.cm6.028).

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

## Q99. posAtCoords (precise) returns null on a drawn empty line at the viewport's start or end and on the empty document.
- **Found.**
  - mirrors/cm6/view/src/cursor.ts:212 (posAtCoords): `view.viewport.from >= block.to || view.viewport.to <= block.from` counts a zero-length block at a viewport edge as outside; :213 returns null when precise.
  - Probe docs/parity/ferrum-view/oracle/cm6/motion/probe-page-coords.ts: case pos.emptyDoc (viewport 0-0): precise null, imprecise "0>", while coordsAtPos(0) is [6, 6, 6, 24]; case pos.emptyLines on "\nabc\n" (viewport 0-5): line 1 null (imprecise "0>"), line 2 "3<", line 3 null (imprecise "5>"); case pos.emptyMiddleLine on "a\n\nb": "2>".
  - Behavior view.EditorView.posAtCoords.B9.
- **Open because.** The comment at cursor.ts:210-211 says 'If outside the viewport, return null if precise==true'; whether a zero-length block at the edge is meant as outside is not said, and no decision names it.
- **Bears on it.**
  - Why: the test compares positions only (deduction: with from == to == viewport.from the first comparison holds); the empty lines are drawn and have rectangles.
  - Who: the hover tooltip (mirrors/cm6/view/src/tooltip.ts:679-680: no hover on such a line), the drop cursor (mirrors/cm6/view/src/dropcursor.ts:79: no drop position), snippet field clicks (mirrors/cm6/autocomplete/src/snippet.ts:265), the cm6 tests that hit-test with the default precise form (webtest-coords.ts:30 hits the empty middle line only, which is not at an edge). Mouse selection and drops use the imprecise form (mirrors/cm6/view/src/input.ts:671, :681, :739) and get a position.
  - Every document that starts or ends with an empty line has such a line whenever the viewport reaches the document's start or end; the empty document always.
- **Blocks.** The (b) run's fixtures for view.EditorView.posAtCoords.B9 record cm6's null; the implementation of the viewport test waits on whether to reproduce it.
- **Raised by.** spec-auditor, motion (a) part 2, 2026-12-20 (chunk question motion-q6, item view.cm6.035).

## Q100. An auto isolate holding an isolate marked only by CSS gets one direction from cm6's analysis and another from the browser, so the line's spans and its display disagree.
- **Found.**
  - mirrors/cm6/view/src/extension.ts:328-338 (resolveIsolates): an auto isolate (bidiIsolate null) takes the direction of the first strong character of its own text, skipping the text of every inner isolate (`pos = nextInner.to`), whatever the inner isolate's markup. Behavior view.resolveIsolates.extension.B1.
  - mirrors/cm6/view/test/webtest-bidi.ts:220-223 ("resolves auto isolates as a whole") builds the inner isolate with ltrIso (webtest-bidi.ts:136-139: attributes {style: "direction: ltr; unicode-bidi: isolate"}, no dir attribute) inside autoIso (webtest-bidi.ts:140-143: attributes {dir: "auto"}) and expects the spans "4-9:1 1-4:2 0-1:1".
  - Fixture F0103 (docs/parity/ferrum-view/fixtures/motion.jsonl, case autoDirection.view.test, behavior view.EditorView^bidiIsolatedRanges.B1): the same line " abc,\u05d0\u05d7\u05ea." in an LTR editor gives spans [[4,9,1],[1,4,2],[0,1,1]], whose order of characters left to right is 8-7-6-5-4-1-2-3-0; the browser displays 0-1-2-3-4-7-6-5-8 (view.visualOrder).
  - Fixture F0104 (case autoDirection.view.testDirAttr): the same line with the inner isolate marked by the attribute dir="ltr" (the markup of @codemirror/language's bidiIsolates, mirrors/cm6/language/src/isolate.ts:125-127): the same spans, and the browser displays 8-7-6-5-4-1-2-3-0, equal to the spans.
  - Fixture F0107 (case autoDirection.view.astralInRtl): an auto isolate over "\ud83a\udd00\u05d1" (Adlam U+1E900, then Hebrew) in an RTL editor gives spans [[0,2,1],[4,5,3],[2,4,2],[5,7,1]] (the isolate resolved LTR from the surrogates, typed L) while the browser displays 6-5-4-2-1-0 (the isolate right to left); this one is the character table of extension-q1, not the markup.
- **Open because.** cm6's code computes the spans and decision view.cm6.044.d4 (Q20) has Ferrum give cm6's order; extension-q1 covers the character table autoDirection reads, not the markup of inner isolates. The behavior rows record the spans (view.resolveIsolates.extension.B1, view.EditorView^bidiIsolatedRanges.B1); the test row of webtest-bidi.ts:220 in the rows of chunk motion in docs/parity/ferrum-view/raw/tests.jsonl records the browser's order as found. Nothing in force says which of the two orders a fixture that records both is checked against, nor whether a difference that comes from the markup an extension writes is cm6's observable behavior.
- **Bears on it.**
  - Why cm6 does it: resolveIsolates reads only the isolate ranges of the bidiIsolatedRanges facet, never the DOM attributes; the browser decides dir=auto from the rendered markup. Deduction from F0103 and F0104 (not checked against the HTML standard, which is not mirrored): the browser's dir=auto skips the text of descendants that carry a dir attribute, not of those isolated by CSS, so it resolves the outer isolate from "abc" (LTR) while resolveIsolates skips "abc" and finds the Hebrew (RTL). No code comment or mirrors/cm6/view/CHANGELOG.md entry names markup without a dir attribute.
  - Observable in cm6: with the CSS-only inner isolate, cursor motion (moveVisually), coordinates and selection drawing follow the spans while the text is drawn in the browser's order, so they do not match what is on screen; with a dir attribute (the markup @codemirror/language writes) both agree.
  - For whom: an extension that provides bidiIsolatedRanges with marks styled by CSS only, as cm6's own test does; @codemirror/language's bidiIsolates is not affected (F0104).
  - Ferrum has no DOM: what it draws for such a line follows from the spans unless something else decides it (deduction).
- **Blocks.** The reading of fixtures F0103 and F0107 at the pilot review and at conformance, which record a browser order that differs from the spans; no fixture of part 1 waits on it.
- **Raised by.** spec-auditor, motion (b) part 1, 2026-12-20 (chunk question motion-q7, item view.cm6.071).

## Q101. Isolates from several decoration sets nest by the span cursor's rank order, which can place an isolate inside one that does not contain it.
- **Found.**
  - mirrors/cm6/view/src/extension.ts:311-321 (getIsolatedRanges) nests isolates by walking `active` from last to first (view.getIsolatedRanges.extension.B3).
  - mirrors/cm6/state/src/rangeset.ts:790-794 (SpanCursor.addActive) orders `active` by rank first, then by end (its comment: "Organize active marks by rank first, then by size").
  - mirrors/cm6/view/src/bidi.ts:116-117: "Nested isolates don't stick out of their parent"; emitSpans and processNeutrals rely on it (bidi.ts:305-323, :253-256).
  - Run since (S4, extension row correction): docs/parity/ferrum-view/fixtures/extension.jsonl F0240 is the shape this question deduces, [0,6,rtl,[[4,6,ltr]]] beside [6,8,ltr] across two sets; the walk splits the continuing marks into new isolates and keeps every inner isolate inside its parent (view.getIsolatedRanges.extension.B3 as corrected, its case (4); also F0229, F0232, F0239). Its spans (bidiSpans) were not run.
- **Open because.** Within one set the larger range sorts outer; across sets or ranks the rank decides, whatever the extents. No code checks or restores the containment, and no comment or CHANGELOG entry treats several isolate inputs.
- **Bears on it.**
  - Deduction, not run: an inner isolate not contained in the one made its parent breaks the containment emitSpans assumes, which bears on bidiSpans and through it on motion, coordinates and selection drawing.
  - Where: the bidiIsolatedRanges facet with more than one input (language provides one, mirrors/cm6/language/src/isolate.ts:79) holding overlapping isolates.
- **Blocks.** The matcher's behaviors and fixtures of view.cm6.071 and view.cm6.044 with several isolate sets (S4).
- **Raised by.** spec-auditor, motion lister (S4), 2026-12-25 (chunk question motion-q8, item view.cm6.071).

## Q102. On a line whose bidi analysis gives a span of level 7 or more, repeated backward visual motion cycles inside the deepest isolates and never reaches the line start, while forward motion ends.
- **Found.**
  - mirrors/cm6/view/src/bidi.ts:458-460 and :462 (moveVisually) make the result cursor with the span's level; mirrors/cm6/state/src/selection.ts:203 (EditorSelection.cursor) stores min(6, bidiLevel) in a 3-bit field whose 7 means unset (comment selection.ts:3-5, RangeFlag.BidiLevelMask at :13).
  - mirrors/cm6/view/src/bidi.ts:438 (moveVisually) finds the start's span with BidiSpan.find(order, index, start.bidiLevel ?? -1, assoc), which returns the first span holding the index whose level equals the given one (bidi.ts:103) before looking at assoc.
  - Levels above 6 come from isolates nested with alternating directions, one level per isolate (view.BidiSpan.B36) from the outer text's level: level 7 at 7 nested isolates under left-to-right outer text in an LTR editor, 6 under right-to-left outer text, 5 under left-to-right outer text in an RTL editor (fixtures F0247 to F0250).
  - Fixture F0247 case outer_ltr_depth7 ("a\u05d1c\u05d3e\u05d5g\u05d7\u05d7g\u05d5e\u05d3c\u05d1a", LTR editor, isolates nested 7 deep): the backward walk from (16, 1) visits 15, 2, 13, 4, 11, 6, 9, then alternates 8 and 9 with bidi level 6 until the walk's limit of 72 steps (ended false); the forward walk ends after 16 steps. Lines of highest level 6 end both ways (outer_ltr_depth6, outer_rtl_depth5).
  - Fixtures F0253 (LTR editor, depth 7) and F0254 (RTL editor, depths 6 and 7): EditorView.moveByChar from the line end backward reaches the same alternation and repeats it for every later call (behavior view.EditorView.moveByChar.B21).
  - Fixtures F0251 and F0252: at the boundary of the level-6 and level-7 spans, BidiSpan.find with level 6 returns the level-6 span for every assoc and with level 7 the level-7 span; moveVisually from a cursor made with bidi level 7 gives the result of level 6.
- **Open because.** cm6's code has no guard or comment for levels above 6: the comment at bidi.ts:412-426 accepts that strictly visual motion can skip positions, not that it can fail to leave a line, and no CHANGELOG entry of @codemirror/view or @codemirror/state mentions the cap or deep nesting. ferrum-state already reproduces the cap (state.cm6.074.d1: bidi_level stored as min(6, level)); D11 class (a) covers a cm6 call that does not terminate, and here every call returns: it is the sequence of calls that does not end.
- **Bears on it.**
  - Observable for the person editing: in such a line the arrow key against the text direction (Left in an LTR editor, Right in an RTL one, cursorCharLeft and cursorCharRight through moveByChar) stops making progress toward the line start and shuttles between two positions; the line start is still reachable by other motions (line boundary, vertical motion, a click).
  - Why cm6 caps at 6: the level shares SelectionRange's integer flags with assoc, inversion and undirectional bits (selection.ts:3-18), a representation choice; UAX #9 allows explicit depths to 125. Deduction, not run: if the cursor kept levels 7 and more, find at bidi.ts:438 would select the level-7 span at the boundary and the walk would leave the isolates as it does for level 6.
  - Who reaches it: lines with nested isolates from EditorView.bidiIsolatedRanges, for instance @codemirror/language's bidiIsolates marking syntax nodes with an isolate prop (mirrors/cm6/language/src/isolate.ts:126); nesting 6 or 7 deep with alternating directions is uncommon text. Not verified: whether any mirrored language's grammar produces such nesting.
  - The level a cursor carries also travels through @codemirror/commands' extendSel (mirrors/cm6/commands/src/commands.ts:317), which passes head.bidiLevel || undefined to EditorSelection.range, already capped.
  - Tests: no cm6 test nests isolates more than 2 deep (mirrors/cm6/view/test/webtest-bidi.ts testIsolates cases); the cycle is shown only by the fixtures above.
- **Blocks.** The disposition of view.EditorView.moveByChar.B21 for ferrum-view's design (S5) and whether ferrum-state's state.cm6.074.d1 stays the floor for the view's motion; S4 does not wait on it.
- **Raised by.** spec-auditor, motion matcher part 1 (S4), 2026-12-25 (chunk question motion-q9, item view.cm6.028).

## Q103. The DOM composition path and the EditContext composition path set the composition state differently at start and at end, and D8's protocol is shaped on the EditContext path while the units of this chunk hold the DOM path's behaviors.
- **Found.**
  - mirrors/cm6/view/src/input.ts:908-924 (observers.compositionstart, observers.compositionupdate): on the DOM path a start with a multi-line main selection deletes every non-empty range (view.observers.compositionstart.B4; probe docs/parity/ferrum-view/oracle/cm6/input/probe-page-focus.ts, case C.start), sets compositionFirstChange (view.observers.compositionstart.B2) and composing 0 (B3).
  - mirrors/cm6/view/src/input.ts:926-949 (compositionEnd): sets compositionEndedAt, compositionPendingKey (cleared only by Safari's branch, input.ts:239-241) and compositionPendingChange, and schedules the 50 ms DocView check (view.compositionEnd.B2-B3).
  - mirrors/cm6/view/src/domobserver.ts:655-668 (EditContextManager): with an EditContext, compositionstart and compositionend handlers set composing and the end flags themselves, and the observers of input.ts return at once (input.ts:910, :928; view.observers.compositionstart.B1, view.compositionEnd.B1). The cross-line deletion of input.ts:915-919 is not in the EditContext handlers (read of domobserver.ts:655-668).
  - mirrors/cm6/view/src/domobserver.ts:87-92 (DOMObserver.constructor): an EditContext is used only with window.EditContext on Android, unless the view class sets EDIT_CONTEXT false, and not on Chrome before 126.
- **Open because.** D8 (docs/foundation/ferrum-foundation.md §6) shapes the input protocol on EditContext; docs/decisions/ferrum-view.md "S1 dispositions (5)" keeps the composition units of input.ts. Neither says which path's start and end behaviors (the cross-line deletion, compositionFirstChange, compositionEndedAt, compositionPendingKey, compositionPendingChange) Ferrum reproduces.
- **Bears on it.**
  - The cross-line deletion exists because the browser composes inside one DOM text node (mirrors/cm6/view/CHANGELOG.md:1912); on the EditContext path the editor receives the text update with its range instead (deduction from domobserver.ts EditContextManager, not probed: the page has no EditContext).
  - Observable: on desktop browsers a composition started over a selection that spans lines deletes the selection's non-empty ranges in a transaction with userEvent "input" before any composed text arrives; editable false does not prevent it; readOnly does.
  - compositionPendingKey stays true outside Safari after a composition (probe-page-focus.ts case C.end), so the field has no observable effect on the pages Ferrum's oracle runs.
  - The crates above: no package of mirrors/cm6 other than view reads compositionPendingKey, compositionFirstChange or compositionEndedAt (search of mirrors/cm6/*/src); they read view.composing and view.compositionStarted (view.cm6.006, view.cm6.007).
- **Blocks.** The (b) run's fixtures for view.observers.compositionstart.B4 and view.compositionEnd.B2-B3, and the protocol's composition events at the design (S3).
- **Raised by.** spec-auditor, input (a) part 1, 2026-12-20 (chunk question input-q2, item view.cm6.006).

## Q104. After a view plugin crashes, its DOM event handlers keep running, bound to the plugin value that was destroyed, until the set of view plugins changes.
- **Found.**
  - mirrors/cm6/view/src/input.ts:291-296 (bindHandler) captures the plugin value when the table is computed; mirrors/cm6/view/src/input.ts:309 (computeHandlers) skips a plugin whose spec is null only when the table is recomputed; mirrors/cm6/view/src/extension.ts:265-267 (PluginInstance.deactivate) destroys the value and sets spec and value to null at a crash; the table is recomputed at construction and setState only (editorview.ts:212, :375, :407).
  - Probe docs/parity/ferrum-view/oracle/cm6/input/probe-page-events.ts, case E.this: after the plugin's update throws, view.plugin(P) is null and the handler still runs with this.destroyed true (["P1", true, "x", true]); after a reconfiguration it no longer runs. Behaviors view.bindHandler.B3, view.computeHandlers.B2.
- **Open because.** No comment, CHANGELOG.md entry or test in mirrors/cm6/view states whether running handlers of a deactivated plugin is intended; CHANGELOG.md entries on crash handling (logException) do not mention event handlers. The decisions in force (D13 errors as panics) say how a panic is caught, not whether a deactivated plugin's handlers run.
- **Bears on it.**
  - Observable: a handler of a crashed plugin can still handle (and preventDefault) events, using a value whose destroy has run.
  - cm6's stack: the closure keeps the object alive through garbage collection; in Rust a handler holding the value (an Arc) behaves the same, one that looks the plugin up through the view would not run (deduction).
  - No cm6 test covers it (webtest-events.ts has 7 tests, none with a crash).
- **Blocks.** The (b) run's fixture of view.bindHandler.B3 (it reproduces cm6) and the handler design at S3.
- **Raised by.** spec-auditor, input (a) part 1, 2026-12-20 (chunk question input-q3, item view.cm6.053).

## Q105. A rectangle started left of the text on an empty line, or at a line end, gets its column from the distance to the viewport's first position, as an absolute value, so a point left of the text gives a positive column.
- **Found.**
  - mirrors/cm6/view/src/rectangular-selection.ts:39-40 (absoluteColumn): ref = view.coordsAtPos(view.viewport.from); Math.round(Math.abs((ref.left - x) / view.defaultCharacterWidth)); used by mirrors/cm6/view/src/rectangular-selection.ts:46 (getPos) when off == line.length.
  - Probe docs/parity/ferrum-view/oracle/cm6/input/probe-page-rect.ts, case R.absolute on "abcdef\n\nabcdefghijkl": a point three character widths left of the text on the empty line (x = -18, refLeft 6, width 8) gives column 3, so the rectangle to line 3 column 0 is [[7, 7], [8, 11]]. Behavior view.absoluteColumn.B1.
- **Open because.** Decision view.cm6.215.d1 (Q18) covers offset mode only. mirrors/cm6/view/CHANGELOG.md:1502 records columns past a line's end, not points left of the text. Nothing says whether the reference at viewport.from (not the clicked line's start) and the absolute value are intended.
- **Bears on it.**
  - Observable on an empty line (every point is at the line end) and on a line end clicked to the left of the text start, e.g. with a gutter-side padding or an indented line under wrapping (deduction; only the unwrapped probe was run).
  - The reference is the first position of the viewport: with line wrapping, bidi or a first viewport line indented by a widget its left differs from the clicked line's start (deduction, not probed).
  - basic-setup installs rectangularSelection() (mirrors/cm6/basic-setup/src/codemirror.ts:64).
- **Blocks.** The (b) run's fixtures of view.absoluteColumn.B1 (they reproduce cm6).
- **Raised by.** spec-auditor, input (a) part 1, 2026-12-20 (chunk question input-q4, item view.cm6.215).

## Q106. New facts on Q1 (docs/parity/ferrum-view/questions.md): a mouse drag gives the selection a goal column of -1, 0 or 1 px that vertical motion then follows, and undirectional click ranges are not moved out of atomic ranges.
- **Found.**
  - Q1 cites input.ts:623 and :582-594; at the mirror's commit a257380 the call is mirrors/cm6/view/src/input.ts:686 (basicMouseSelection.get) `EditorSelection.range(from, to, range.assoc)` and rangeForClick is input.ts:645-656; EditorSelection.range's third parameter is goalColumn (mirrors/cm6/state/src/selection.ts:208). Behavior view.basicMouseSelection.B3.
  - docs/parity/ferrum-view/oracle/cm6/input/probe-page-mouse.ts, case C.drag (run, Q1 had it as a deduction): a drag from 2 to 8 gives anchor 2 head 8 assoc -1 goalColumn 1; a backward drag goalColumn 1 with assoc 1; a double-click drag goalColumn 0; a triple-click drag goalColumn 0; goal_moveDown: view.moveVertically(main, true) from head 8 of 'abcdefghij' lines goes to 11 (column 0 of line 2), not 19 (column 8).
  - docs/parity/ferrum-view/oracle/cm6/input/probe-page-mouse.ts, case C.style atomWordUndirectional (run, Q1 had it as a deduction): atoms 3..8, a double click at 1 gives the undirectional word 0..5, its end inside the atom (mirrors/cm6/view/src/cursor.ts:149-153, skipAtomsForSelection: `EditorSelection.undirectionalRange(range.from, range.to)` with the original ends). A directed drag range is moved out (atomRange: anchor 3 head 14) and loses the goal column (EditorSelection.range(anchor, head)).
  - CHANGELOG.md:203 (6.44.0) 'Create undirectional selection ranges for double and triple clicks' is the change that made double and triple clicks undirectional, so the atom case is recent; no entry mentions the goal column.
- **Open because.** Q1 is open; cm6's code settles what cm6 does (recorded in view.basicMouseSelection.B3 and view.MouseSelectionStyle.get.B2) but not whether Ferrum reproduces a value no comment, test or changelog entry says is intended. The decisions in force (D11 cm6 as the floor, D16 improvements) do not name these call sites.
- **Bears on it.**
  - Observable for a person: after selecting by drag, Shift+ArrowDown or ArrowDown with the selection's head goes to the start of the next line (goal 1 px or -1 px from the line's left) instead of the head's column; after a click selection (no drag) the column is kept. Measured in the page (C.drag goal_moveDown).
  - Observable for callers: EditorSelection.eq (mirrors/cm6/state/src/selection.ts:92-95) treats a drag selection as different from the same anchor and head without a goal column, so MouseSelection.select dispatches where an equal-position selection without goal exists (input.ts:469).
  - Observable for atomic ranges (folds' placeholders, replace widgets exposed through EditorView.atomicRanges): a double or triple click next to an atom selects into it; a single click or a drag does not.
  - For fixtures: every drag fixture's selection carries the goal column; the (b) run's fixtures of view.basicMouseSelection.B3 record it as cm6 gives it.
- **Blocks.** The (b) run's golden notes of view.basicMouseSelection.B3 and view.MouseSelectionStyle.get.B2 (whether a fixture's goal column is reproduced or noted as a deviation), and S3's port of basicMouseSelection and skipAtomsForSelection.
- **Raised by.** spec-auditor, input (a) part 2, 2026-12-21 (chunk question input-q5, item view.cm6.064).

## Q107. With the line separator \r\n, a paste can put a \n inside a document line, and a line-wise copy is never pasted line-wise.
- **Found.**
  - mirrors/cm6/view/src/input.ts:550 (doPaste) `state.toText(input)`: EditorState.toText splits on the lineSeparator string alone when one is set (mirrors/cm6/state/src/state.ts:184-186), and Text.of does not check its lines. Behavior view.doPaste.B6.
  - mirrors/cm6/view/src/input.ts:552 compares lastLinewiseCopy with `text.toString()`, which joins lines with \n, while copiedRange joined the copy with state.lineBreak (input.ts:837).
  - docs/parity/ferrum-view/oracle/cm6/input/probe-page-clipboard.ts, case C.linewise: crlfPasteLf: pasting 'a\nb' at 0 into 'p\r\nq\r\nr' (EditorState.lineSeparator.of("\r\n")) leaves doc.lines 4 with line 1 text 'a\nbp'; crlfCopy gives 'p\r\nq' and crlfPasteSame pastes it as plain text, not line-wise.
  - dropText inserts through state.changes (input.ts:745), whose ChangeSet.of splits by the separator the same way (mirrors/cm6/state/src/change.ts:335, ChangeSet.of: `insert.split(lineSep || DefaultSplit)`); a dropped file's texts are joined with state.lineBreak (input.ts:765). Not probed for a \n inside a dropped text with the \r\n separator.
- **Open because.** cm6's code settles the result (recorded); whether Ferrum's document may hold a line containing \n is a property of ferrum-state's Text and of the D2 line tree, which the view's paste feeds; no decision in force and no row of docs/parity/ferrum-state/design.md read for this question names text with foreign line breaks under a set separator. Not checked: whether ferrum-state already decided Text.of's input validation (I did not read its decisions for this).
- **Bears on it.**
  - Observable for a person: in an editor configured with \r\n line breaks (Windows files kept as is), pasting text copied from an LF source puts the whole pasted text on one document line whose text contains line feeds; how it is drawn and measured then depends on the renderer (not run).
  - Line-wise copy and paste (copy with no selection, paste above the line) never works in such an editor: the paste is plain.
  - Consumers: EditorState.lineSeparator is a state facet any caller can set; mirrors/cm6/merge and lsp-client pass documents through state.toText too (not verified per call site).
- **Blocks.** The (b) run's golden note of view.doPaste.B6; S3's port of doPaste (what the view passes to ferrum-state's text constructor).
- **Raised by.** spec-auditor, input (a) part 2, 2026-12-21 (chunk question input-q6, item view.cm6.056).

## Q108. The text of the last line-wise copy is one module variable that every editor of the page reads and writes.
- **Found.**
  - mirrors/cm6/view/src/input.ts:840 `let lastLinewiseCopy: string | null = null`, written by every copy and cut that reaches handlers.copy (input.ts:852), read by doPaste (input.ts:552). Behaviors view.handlers.copy.B3, view.doPaste.B1.
  - docs/parity/ferrum-view/oracle/cm6/input/probe-page-clipboard.ts, case C.linewise crossView: a line-wise copy in one view makes a paste of the same text in another view line-wise ('x\nalpha\ny'); afterRangeCopy: a range copy in the first view resets it for both.
  - The decision view.cm6.182.d1 (docs/parity/ferrum-view/raw/decisions.jsonl, Q7) chose one slot per thread for keymap's module variable storedPrefix and left where the slot lives to the design at S5, amending D6 'for it and for any other module-level state of the package a decision keeps'.
- **Open because.** view.cm6.182.d1 is about storedPrefix (keymap.ts:152) and names no other variable; lastLinewiseCopy is another module-level state of the package, which that decision says needs its own decision to be kept. D6 (immutable Send + Sync values, no global mutable state but id counters) does not settle it alone.
- **Bears on it.**
  - Why cm6 has it: one JavaScript realm per page; a paste receives only the clipboard's text, and comparing it with the last line-wise copy is how cm6 recognizes its own line-wise copy (deduction from structure; no comment).
  - Observable for a person: copy a line with no selection in one editor, paste in another editor of the same page: the line is inserted above the cursor's line, not at the cursor; two editors of a split view behave as one.
  - Observable for tests: views on different threads would not share it; the value survives a view's destroy.
  - The text compared is after clipboardOutputFilter (input.ts:837) and before nothing else: a paste filter changing the text makes it miss (view.doPaste.B1).
- **Blocks.** S3's port of handlers.copy and doPaste (where the value lives); the (b) run's fixtures that copy in one view and paste in another.
- **Raised by.** spec-auditor, input (a) part 2, 2026-12-21 (chunk question input-q7, item view.cm6.057).

## Q109. The range that keeps a composition from being copied onto other cursors comes from the DOM text node holding the composition, which no surface has under D8.
- **Found.**
  - mirrors/cm6/view/src/domchange.ts:244-249 (applyDefaultInsert): in the branch that copies a composition change to the other selection ranges, compositionRange is the range of findCompositionNode(view, newSel.main.head) corrected by the change's length difference, else view.state.doc.lineAt(sel.head) (behavior view.applyDefaultInsert.B6).
  - findCompositionNode (mirrors/cm6/view/src/docview.ts:595) reads the DOM selection's text node; raw/units.jsonl disposes it DROP ("The browser's composition node kept in the DOM; under D8 composition enters through the text-input protocol and no surface has such a node").
  - A secondary range is left as it is when it lies inside compositionRange or the text before it differs (view.applyDefaultInsert.B8). With the line as the range, a secondary cursor on the main cursor's line is never given the composition: docs/parity/ferrum-view/oracle/cm6/input/probe-page-webtests.ts case C28 singleNode (cursors 3 and 6 in "onetwo": doc "oneXYtwo", the cursor at 6 untouched), focused and unfocused alike.
  - mirrors/cm6/view/test/webtest-composition.ts:348-375 (#26, #27, #28) run the DOM path (EDIT_CONTEXT = false, :6), where the node is the composed text node; the protocol replays (C26, C27) give the tests' documents with the line as the range.
- **Open because.** D8 (docs/foundation/ferrum-foundation.md §6) keeps the protocol and drops the DOM path; docs/decisions/ferrum-view.md "2026-12-19 · S1 dispositions (5)" keeps findDiff (Q28) but does not name the composition range; applyDefaultInsert is CORE, its helper findCompositionNode DROP, so what the copy branch uses as the range under the protocol is not settled by the rows.
- **Bears on it.**
  - The copy branch exists for the editor (multi-cursor IME input; comment at mirrors/cm6/view/src/domchange.ts:240, "Try to apply a composition change to all cursors"). The exclusion of cursors inside the composition range exists because of the browser: mirrors/cm6/view/CHANGELOG.md:1836, "Make composition input properly appear at secondary cursors (except when those are in the DOM node with the composition, in which case the browser won't allow us to intervene without aborting the composition)"; later fixes at CHANGELOG.md:433 and :445.
  - Observable with several cursors on one line during a composition: with the line as the range, cursors on the main cursor's line do not get the composed text; with the node, they do when outside the node. Probe runs used unfocused and focused views; in neither did findCompositionNode return a node under EditContext (deduction: the composed text is not in the DOM under EditContext, so the DOM path's node does not exist there either).
  - The protocol's composition range (the replaced range of a text update during a composition) is known to the editor without the DOM; whether it is the same span as the DOM node's was not verified.
- **Blocks.** The (b) run's fixtures of view.applyDefaultInsert.B6 and B8, and the design of the copy branch at S3.
- **Raised by.** spec-auditor, input (a) part 3, 2026-12-21 (chunk question input-q8, item view.cm6.055).

## Q110. Outside the composition-copy conditions, a text change with several selection ranges keeps the other ranges at their old offsets, not mapped through the change.
- **Found.**
  - mirrors/cm6/view/src/domchange.ts:271-273 (applyDefaultInsert): tr = {changes, selection: mainSel && startState.selection.replaceRange(mainSel)}; the start selection's other ranges are in start-document coordinates (behavior view.applyDefaultInsert.B10).
  - docs/parity/ferrum-view/oracle/cm6/input/probe-page-protocol.ts case T.multi far: "Z" inserted at 0 with a second cursor at 18: the cursor stays 18 while its text moved to 19; farSecondaryRange: the range 18..20 over "yz" stays 18..20, now over "xy".
  - When mainSel is undefined (the protocol's range past the new document, B4) the selection is mapped normally (no selection in the spec).
- **Open because.** No decision or specification row says whether the protocol path must keep this; webtest-composition.ts and webtest-domchange.ts have no test with a secondary range outside the copy conditions; the code has no comment on it.
- **Bears on it.**
  - Observable with several cursors when text arrives through the protocol (or the DOM path) away from the composition-copy branch: e.g. a change before a secondary cursor leaves it on shifted text.
  - The transaction's selection is applied as given (Transaction resolves a given selection without mapping), so the next state holds those offsets; they stay inside the document unless the change shortened it below them, which would throw RangeError "Selection points outside of document" (mirrors/cm6/state/src/selection.ts:241, checkSelection) — deduction, not probed.
  - No CHANGELOG entry or comment found that gives a reason (none found).
- **Blocks.** The (b) run's fixtures of view.applyDefaultInsert.B10.
- **Raised by.** spec-auditor, input (a) part 3, 2026-12-21 (chunk question input-q9, item view.cm6.055).

## Q111. A protocol text update can put a carriage return inside a line, where the DOM path gives a line break.
- **Found.**
  - mirrors/cm6/view/src/domobserver.ts:604-605 (EditContextManager.constructor): insert: Text.of(e.text.slice(diff.from, diff.toB).split("\n")): split at "\n" only (behavior view.EditContextManager.constructor.B3).
  - The selection-replacement branch (mirrors/cm6/view/src/domchange.ts:230-236) re-splits through view.state.toText(... sliceString(0, undefined, lineBreak) ...): with the default line separator "\r\n" becomes one break; with lineSeparator "\r\n" the text "\r" + "\r\n" splits to ["\r", ""].
  - docs/parity/ferrum-view/oracle/cm6/input/probe-page-webtests.ts: D23 crlf cursorAt2 ("ab\r\nc" at the cursor): doc "ab\nc", head 3, as webtest-domchange#23 (mirrors/cm6/view/test/webtest-domchange.ts:205); D23 crlf cursorAt0 (tempView's default cursor 0): doc lines ["ab\r", "c"], head 4; D24 crlfSeparator cursorAt0 and cursorAt2: sliceDoc "ab\r\r\nc", head 4, where webtest-domchange#24 (:215) expects "ab\r\nc" and head 3.
  - docs/parity/ferrum-view/oracle/cm6/input/probe-page-protocol.ts cases T.crlf: crlfElsewhere (lines ['abc\r', '']), loneCRElsewhere (['abcx\ry']), u2028AtCursor (['abcx\u2028y']).
- **Open because.** D8 keeps the protocol; webtest-domchange#23 and #24 test the DOM path, where the DOM reader normalizes breaks when it reads the text (domreader.ts, DROP, Q27); no decision says which normalization the protocol path must give, and the tests' results are what a user sees after typing a CRLF.
- **Bears on it.**
  - The DOM path normalizes because the browser can put "\r\n" in a text node (the tests' scenarios); an IME or a paste through the protocol can send "\r" or "\r\n".
  - Observable: a document line holding "\r" (Text lines are split at "\n" only here), its length and the cursor's position after it (head 4 instead of 3); under D1 the offsets are bytes, the same for these ASCII cases.
  - The two tests are recorded as protocol cases whose results the protocol gives only with the cursor at the insertion and the default separator.
- **Blocks.** The (b) run's fixtures of view.EditContextManager.constructor.B3, and whether webtest-domchange#23 and #24 are ported as protocol cases with the tests' expected values.
- **Raised by.** spec-auditor, input (a) part 3, 2026-12-21 (chunk question input-q10, item view.cm6.055).

## Q112. While a content offset is active, a second offsetContentBy writes the CSS offset from its own argument, not from the accumulated offset that the clear later scrolls by.
- **Found.**
  - mirrors/cm6/view/src/input.ts:204-210 (InputState.offsetContentBy): `this.contentOffset.offset += offset` when an offset is active, then `this.view.scrollDOM.style.setProperty("--scroll-offset", -offset + "px")` with `offset` the argument; mirrors/cm6/view/src/input.ts:219-227 (InputState.clearContentOffset) scrolls by contentOffset.offset, the sum. Behavior view.InputState.offsetContentBy.input.B1 (text corrected in this run to say so).
  - Fixture F0171 (case Z.contentOffset of docs/parity/ferrum-view/fixtures/input.jsonl, the methods called directly): offsetContentBy(10) then, 200 ms later, offsetContentBy(5.5) leave contentOffset.offset 15.5 and --scroll-offset "-5.5px"; 300 ms after the second call the property is removed and <div id="editor">.scrollTop goes from 0 to 16 (the browser's rounding of 15.5).
  - mirrors/cm6/view/src/theme.ts:53-55: the content is drawn translated by translateY(var(--scroll-offset)) while the offset is active.
  - Its one caller in cm6 is the iOS branch of the measure loop (mirrors/cm6/view/src/editorview.ts:503-504); question input-q1 records that nothing in the ported scope reaches it.
- **Open because.** cm6's code is the specification and does exactly this; no comment at input.ts:197-210 says whether the translation should follow the sum, and mirrors/cm6/view/CHANGELOG.md:179 ('Don't abort momentum scrolling on iOS by stabilizing the scroll position.'), the only entry my search for scroll-offset, offsetContentBy and momentum found, introduces the mechanism without saying it. Whether the content offset is kept at all is open in input-q1; this question is the value it shows if kept.
- **Bears on it.**
  - Observable during the 300 ms after a second correction: the content is translated by the last correction alone while the pending scroll is the sum, so after the first call the text drawn is off by the earlier corrections until the clear scrolls (F0171: drawn 5.5 px, scrolled 15.5 px at the clear). Deduction: with one correction per 300 ms window the two agree.
  - Only iOS Safari with momentum scrolling reaches it in cm6 (input.ts:197-199 comment: iOS aborts momentum scrolling when scrollTop is set); on the runner's Chromium pages it is reached only by calling the method directly.
  - Not verified: how iOS Safari draws the content in this window; no iOS page was run.
- **Blocks.** Nothing in part 1's fixtures (F0171 records what cm6 does); the behavior's disposition with input-q1 at S3.
- **Raised by.** spec-auditor, input (b) part 1, 2026-12-24 (chunk question input-q12, item view.cm6.017).

## Q113. A clickAddsSelectionRange function that throws leaves the mouse gesture's document listeners attached to a gesture InputState never registered, which then selects on the next moves and release.
- **Found.**
  - mirrors/cm6/view/src/input.ts:393-398 (MouseSelection constructor): `doc.addEventListener("mousemove", ...)` and `doc.addEventListener("mouseup", ...)` run before `this.multiple = ... && addsSelectionRange(view, startEvent)` and before `this.dragging` is assigned; mirrors/cm6/view/src/input.ts:628 registers the gesture only after the constructor returns. move (input.ts:409) and up (input.ts:430) test `this.dragging == null`, which holds for the unassigned value.
  - Fixture F0320 (C.predicateThrow, untrusted events, unfocused view): the mousedown's listener throws Error "boom boom" (window error, exceptionSink empty), no gesture is registered; a move 32 px right gives select.pointer anchor 6 head 10; the release is prevented; a later move does nothing (the up removed the listeners).
  - Fixture F0319 (the same with trusted input): the move gives the same select.pointer 6..10, then the browser starts a drag and no mouseup is delivered, so the listeners are not removed by a release.
  - Behavior view.MouseSelection.constructor.B1 (text corrected in this run).
- **Open because.** cm6's code does this; no comment or CHANGELOG.md entry mentions an exception inside the constructor, and built-in handlers are not wrapped by bindHandler (computeHandlers, input.ts:319-320), so nothing catches it. Whether Ferrum reproduces the leftover gesture, which no caller can see or end, is not settled by the specification rows or the decisions in force.
- **Bears on it.**
  - Observable: after the throw, the editor still follows the pointer and changes the selection, and prevents the release's default, though InputState.mouseSelection is null, so a new press, setState or the view's destroy do not end it (destroy at input.ts:435-441 is reached only through the leftover listeners' own move with no button or up).
  - Who reaches it: an extension whose clickAddsSelectionRange throws, with allowMultipleSelections on (the predicate is not called otherwise, F0225 C.multiple predicateNotCalled).
  - Stack: the listeners are DOM listeners on the content's document; a native core receives pointer events through D8's entry points, so the leftover state would be one the core keeps itself (deduction).
  - Not verified: how long the leftover listeners stay in the trusted case after the browser's drag; F0319 records the state up to one move after the release.
- **Blocks.** The error contract of the mouse gesture's construction (crate design) and view.cm6.064's disposition at S3.
- **Raised by.** spec-auditor, input (b) part 2, 2026-12-24 (chunk question input-q14, item view.cm6.064).

## Q114. The cursor that the default text insert places at an atomic range's edge is built with assoc -1, and the transaction drops the assoc, so the editor's cursor has assoc 0.
- **Found.**
  - mirrors/cm6/view/src/domchange.ts:225-229 (applyDefaultInsert): when the change touches the edge that skipAtomicRanges moves the selection to, the spec is `{changes: change, selection: EditorSelection.cursor(change.from + change.insert.length, -1)}`. EditorSelection.cursor returns a SelectionRange (mirrors/cm6/state/src/selection.ts:200-204), not an EditorSelection.
  - mirrors/cm6/state/src/transaction.ts:336 (resolveTransactionInner): `selection: sel && (sel instanceof EditorSelection ? sel : EditorSelection.single(sel.anchor, sel.head))`: a SelectionRange is rebuilt from its anchor and head, so the flags holding assoc are not carried over.
  - Fixtures F0574, F0575, F0576 (T.atomic.before, .after, .afterReplace, internal.applyChange), F0628, F0629, F0630 (the same on variant astral-prefix), F0713, F0723 (M.atomicWidget, a trusted input.text beside a replaced, atomic range on the DOM path): the resulting cursor has no assoc in view.selectionFull nor in the transaction's selection (ext.trLog), which the op writes only when it is not 0. The branch's other results (the cursor position, the protocol's selection ignored) are as the code reads.
  - Behavior view.applyDefaultInsert.B1, its text corrected in this run (`corrected`) from "cursor(change.from + insert length, assoc -1)" to what the fixtures show.
- **Open because.** cm6's code writes assoc -1 and its state package drops it; no comment says which is meant. The 6.38.3 entry of mirrors/cm6/view/CHANGELOG.md, "Move the cursor out of atomic ranges when text input happens.", reads as this branch (deduction from its wording) and does not mention assoc. The specification rows record what runs; whether Ferrum reproduces the dropped assoc or the written one is not settled by the rows or the decisions in force.
- **Bears on it.**
  - What assoc does: SelectionRange.assoc (mirrors/cm6/state/src/selection.ts:53) is read by the view when it draws and moves the cursor (the side of a position next to a widget or a line wrap); SelectionRange.map takes its own assoc argument, not the range's (selection.ts:73-82). Which drawing or motion would differ at an atomic range's edge was not run (deduction from where assoc is read, not verified).
  - Who reaches it: every text input (typing, composition, a protocol text update under D8) next to an atomic range while the cursor is inside it, for example a cursor placed inside a replaced widget that EditorView.atomicRanges covers.
  - Stack: none found; the drop comes from the TransactionSpec type accepting a SelectionRange where the resolver tests for an EditorSelection, not from the browser.
  - Other callers that pass a SelectionRange as a spec selection get the same drop at transaction.ts:336; this run did not search for them.
- **Blocks.** The test of view.applyDefaultInsert.B1 (S4/S5 for ferrum-view), which asserts the cursor's assoc.
- **Raised by.** spec-auditor (input (b), part 3), 2026-12-24 (chunk question input-q15, item view.cm6.055).

## Q115. The default insert's choice to replace the whole selection compares the change's length with a third of the selection's length in UTF-16 units, and under D1 the same lengths in bytes give another choice when the selection holds non-ASCII text.
- **Found.**
  - mirrors/cm6/view/src/domchange.ts:230-232 (applyDefaultInsert): the selection-replacement branch is taken when the change lies inside the main selection, `change.to - change.from >= (sel.to - sel.from) / 3`, the protocol's selection is absent or an empty cursor right after the inserted text, and no composition runs. It then replaces the whole selection (in every range, startState.replaceSelection) with the text before the change, the insert and the text after it.
  - Fixture F0606 (T.replaceSel.thirdOfAstralSelection): document "abc😀😀😀", selection 0..9, change 0..3 replaced by "X", protocol cursor 1. In UTF-16, 3 >= 9 / 3, the branch is taken: document "X😀😀😀", cursor 7 with assoc -1. F0660 is the same case after an astral prefix.
  - Fixtures F0582 (T.replaceSel.exactThird, "abcdef", selection 0..6, change 1..3: taken, cursor 5) and F0583 (T.replaceSel.justUnderThird, "abcdefghi", selection 0..7, change 1..3: not taken, the protocol's cursor 2 kept) hold the threshold on ASCII text, where both units count alike.
  - D1 (.claude/rules/decisions.md): a position, length or offset counts UTF-8 bytes. In bytes, F0606's selection is 15 bytes and the change 3 bytes: 3 >= 15 / 3 does not hold (deduction, computed from the document's text, not run).
- **Open because.** D1 converts recorded positions through the text they refer to, which makes each position agree, but this comparison is between two lengths and its outcome changes with the unit. The behavior rows view.applyDefaultInsert.B2 and B3 state the rule in cm6's terms; no decision in force says which unit a ratio of lengths keeps.
- **Bears on it.**
  - Observable: with the branch taken, the cursor ends after the whole replaced selection (F0606: 7, after the three emoji) and every range of a multiple selection gets the same text (F0594, T.replaceSel.multi); not taken, the change applies alone and the protocol's cursor is kept (F0583's shape), here after the "X" at 1.
  - Why cm6 has the rule: none found in a comment; the 0.18.8 entry of mirrors/cm6/view/CHANGELOG.md says "Handle selection replacements where the inserted text matches the start/end of the replaced text better". The ratio tells an input method that retypes part of a selected text from one that replaces the selection (deduction from the code's shape).
  - Who reaches it: typing or composing over a selection of non-ASCII text (CJK takes 1 UTF-16 unit and 3 bytes, an emoji 2 and 4, Latin with diacritics 1 and 2), through D8's text-update entry and the DOM path alike. Text with mixed widths gives a different outcome for change and selection lengths near the threshold; ASCII-only text never does.
  - Fixtures whose outcome would change under a byte count: F0606 and F0660; the other replaceSel fixtures are on ASCII text or keep the same outcome (not checked one by one under bytes).
- **Blocks.** The replay of F0606 and F0660 and the tests of view.applyDefaultInsert.B2 and B3 (S4/S5 for ferrum-view).
- **Raised by.** spec-auditor (input (b), part 3), 2026-12-24 (chunk question input-q16, item view.cm6.055).

## Q116. The rectangular selection's fallback for long lines selects the wrong lines and can give a selection past the document's end
- **Found.**
  - mirrors/cm6/view/src/rectangular-selection.ts:15-21 (rectangleFor): when an end is more than MaxOff (2000) code units into its line, or a column is -1, a line is kept only when line.length <= endOff, with range(line.from + startOff, line.to + endOff)
  - probe docs/parity/ferrum-view/oracle/cm6/input/lister1-rectangle-maxoff-probe.ts (a stand-in view whose posAtCoords returns x as the offset; run again by the orchestrator, 2026-12-24): a 2,500-character line plus "bb", drag from 2100 to 2502 gives the range 2502-4603 in a 2,503-long document, and state.update throws RangeError: Selection points outside of document; both ends on long lines give no ranges and the start selection
- **Open because.** Neither the code nor CHANGELOG.md says what the branch is meant to do; the comment at rectangular-selection.ts:8-9 says that above MaxOff the code should assume offset==column, which the filter and head as written do not.
- **Bears on it.**
  - Reachable through basic-setup (rectangularSelection() on by default) by an Alt-drag on a line longer than 2,000 characters, or past a line's end when coordsAtPos(viewport.from) is null
  - Deduction: through MouseSelection.select (input.ts:468-472) the dispatch would throw inside a mousemove listener; the probe shows the throw at state.update, not in a page
- **Blocks.** The behaviors of view.cm6.215 at S4's matcher, and the implementation of rectangleFor.
- **Raised by.** spec-auditor (input lister part 1, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question input-q17, item view.cm6.215).

## Q117. The iOS scroll-correction offset shows only the last correction while the later scroll applies their sum
- **Found.**
  - mirrors/cm6/view/src/input.ts:204-208 (offsetContentBy) adds offset to contentOffset.offset but sets --scroll-offset to -offset px, the current call's only
  - clearContentOffset (input.ts:225-226) scrolls by the accumulated sum
- **Open because.** No comment or CHANGELOG.md entry says whether the property should hold the sum; the unit is disposed CONTRACT, so what a surface must show depends on it.
- **Bears on it.**
  - Happens only when two or more height corrections fall within 300 ms during iOS momentum scrolling (editorview.ts:502)
  - Deduction, not run: the content shows shifted by the last correction, then jumps by the full sum when the timer fires
- **Blocks.** The contract text of the scroll correction (view.cm6.054 and the CONTRACT units at input.ts:201-228).
- **Raised by.** spec-auditor (input lister part 1, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question input-q18, item view.cm6.054).

## Q118. A drag selection made by the built-in mouse style carries a goal column equal to the range's assoc
- **Found.**
  - mirrors/cm6/view/src/input.ts:686 (basicMouseSelection.get) calls EditorSelection.range(from, to, range.assoc)
  - the third parameter of EditorSelection.range is goalColumn and assoc is the fifth (mirrors/cm6/state/src/selection.ts:208, read again by the orchestrator)
  - so every range made when start.pos != cur.pos && !extend has goalColumn -1, 0 or 1
- **Open because.** No comment or CHANGELOG.md entry says a goal column is meant here; no branch turns on it, so no S2 run read it.
- **Bears on it.**
  - SelectionRange.eq compares goalColumn (selection.ts:92-94), so the comparison in MouseSelection.select (input.ts:469) sees it
  - moveVertically takes a non-null goalColumn as a pixel offset from the content's left (mirrors/cm6/view/src/cursor.ts:115-120); selectLineDown and selectLineUp pass the range to it (mirrors/cm6/commands/src/commands.ts:389-390)
  - Deduction, not run: Shift+ArrowDown after a drag selection moves the head near the next line's start, and the goal stays for later presses
  - Observable to any caller reading selection.main.goalColumn after a pointer selection
- **Blocks.** The behavior and fixture of input.ts:686 at S4's matcher (drag, read goalColumn, Shift+Down).
- **Raised by.** spec-auditor (input lister part 2, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question input-q19, item view.cm6.161).

## Q119. After a copy with no selected text, the paste is not line-wise when the line separator is not "\n" and two or more lines were copied
- **Found.**
  - copiedRange joins the copied lines with state.lineBreak (mirrors/cm6/view/src/input.ts:837) and lastLinewiseCopy stores that text (:852)
  - doPaste compares it with text.toString() (:552), which joins with "\n" (mirrors/cm6/state/src/text.ts:132)
- **Open because.** Neither the code nor CHANGELOG.md (its entries on line-wise copy and paste) mentions the line separator.
- **Bears on it.**
  - Deduction, not run: with lineSeparator "\r\n", copying two cursor lines and pasting inserts the text at the cursor, or one line per range when the counts match (:551, :563), not before each line
  - A single copied line still compares equal
  - clipboardInputFilter and clipboardOutputFilter run before the comparison and the store
- **Blocks.** The matcher's fixture for a line-wise paste under a lineSeparator; D8's design of paste at S5.
- **Raised by.** spec-auditor (input lister part 2, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question input-q20, item view.cm6.056).

## Q120. The remembered line-wise copy is one value for the whole JavaScript realm, not per editor
- **Found.**
  - let lastLinewiseCopy is a module-level variable (mirrors/cm6/view/src/input.ts:840): every copy or cut in any editor writes it (:852) and every paste in any editor reads it (:552)
- **Open because.** No comment or CHANGELOG.md entry gives the scope; D6 does not say where such mutable input state lives, and the CORE disposition of the unit at input.ts:840 does not name its scope.
- **Bears on it.**
  - A line-wise copy in editor A then a paste of the same text in editor B pastes line-wise in B; text copied outside the editor that equals the last line-wise copy does too
  - Deduction from the code's structure: the scope comes from JavaScript modules (one realm per page), not from a need the code states
  - In the page runner each program runs in a fresh realm (property 9): a fixture sees the value only within its program
- **Blocks.** D8's design of the clipboard state at S5; whether the matcher needs a fixture with two views.
- **Raised by.** spec-auditor (input lister part 2, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question input-q21, item view.cm6.057).

## Q121. With several cursors during a composition, the range whose cursors are left out comes from the DOM
- **Found.**
  - mirrors/cm6/view/src/domchange.ts:244-250 (applyDefaultInsert) takes the composition range from findCompositionNode (docview.ts:595-616), which reads view.observer.selectionRange and the DOM text node at the selection's focus, falling back to the line at the main head only when there is no such node
  - cursors whose span touches this range get no change (domchange.ts:256-262)
  - the textupdate path always passes newSel, so it reaches this call too
- **Open because.** D8 keeps applyDefaultInsert and drops reading the DOM; findCompositionNode reads only the DOM selection and tile links, which no kept unit provides.
- **Bears on it.**
  - The code comment at domchange.ts:257-260 gives the reason, a limit of the browser stack: "no way to make multiple changes in the same node work without aborting composition"
  - Which other cursors receive the composed text depends on this range: the fallback (the whole line) leaves out every cursor on the main cursor's line; the text node, when there is one, is usually narrower (deduction)
- **Blocks.** The behaviors and fixtures of multi-cursor composition in the input chunk (S4 matcher).
- **Raised by.** spec-auditor (input lister part 3, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question input-q22, item view.cm6.055).

## Q122. Nothing in the kept text path stops input when editable is false
- **Found.**
  - In cm6, editable false sets contenteditable="false" (mirrors/cm6/view/src/editorview.ts:544) and detaches the EditContext (domobserver.ts:480-481), which is how input stops
  - applyDOMChangeInner, applyDefaultInsert and the textupdate handler never read editable; textupdate checks only state.readOnly (domobserver.ts:611)
- **Open because.** D8 has the surface deliver events through entry points the core defines, and does not say whether the core or the surface drops text input while editable is false.
- **Bears on it.**
  - A surface that keeps delivering text updates would let typing change the document with editable false; cm6 never shows the case, because the browser stops delivering input
  - readOnly blocks text updates only (domobserver.ts:611), not the Android key mapping, which runs inside applyDOMChangeInner
- **Blocks.** The text-input entry point's behavior when editable is false (S4 matcher; S5 design).
- **Raised by.** spec-auditor (input lister part 3, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question input-q23, item view.cm6.063).

## Q123. cm6 answers a character-bounds request with one rectangle per UTF-16 code unit
- **Found.**
  - mirrors/cm6/view/src/domobserver.ts:631-637: the handler loops over every editor position from rangeStart to rangeEnd, calls coordsForChar(i) for each and returns updateCharacterBounds(e.rangeStart, rects); an astral character gets two rectangles, the second from coordsForChar between its two halves
  - a null result repeats the previous rectangle, or gives an empty one (:633-634)
- **Open because.** D1 makes positions UTF-8 bytes and D8 gives a reader for positions arriving in another unit; neither says how many rectangles the answer has, or in which unit.
- **Bears on it.**
  - An input method that indexes rectangles by its own unit receives a list whose length depends on the unit cm6 uses: non-ASCII text (astral characters, every multi-byte character under D1) gets a different count in each unit
  - What coordsForChar returns at a position between surrogate halves was not verified
- **Blocks.** The shape of the character-bounds answer in the protocol (S5 design) and its fixtures (S4 matcher).
- **Raised by.** spec-auditor (input lister part 3, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question input-q24, item view.cm6.055).

## Q124. Text formats that are not sorted make the format handler throw
- **Found.**
  - mirrors/cm6/view/src/domobserver.ts:650-654 passes the formats to Decoration.set(deco) without sorting (sort false, decoration.ts:269)
  - RangeSetBuilder.add throws "Ranges must be added sorted by `from` position and `startSide`" (mirrors/cm6/state/src/rangeset.ts:527) when getTextFormats() returns ranges out of order
- **Open because.** cm6 does not sort the formats; whether the EditContext specification promises ordered formats could not be checked from the mirrors; under D13 this would be a panic caused by platform input.
- **Bears on it.**
  - In cm6 the exception escapes from a DOM event listener and nothing is dispatched
  - Under D8 format ranges arrive through Ferrum's protocol from any input method
- **Blocks.** The format-update entry point and its throws row (S4 matcher; S5).
- **Raised by.** spec-auditor (input lister part 3, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question input-q25, item view.cm6.055).

## Q125. The content attributes hold the crosshair declaration once per crosshairCursor extension, where the browser's style attribute shows it once
- **Found.**
  - Each crosshairCursor call builds its own ViewPlugin and contentAttributes provider (mirrors/cm6/view/src/rectangular-selection.ts:107-132, view.crosshairCursor.B7)
  - combineAttrs joins style values with ";" without removing repeats (mirrors/cm6/view/src/attributes.ts:6)
  - Case X.twice F0858: two default calls with Alt held give view.contentAttrs.style "tab-size: 4;cursor: crosshair;cursor: crosshair" and the content element's style attribute "tab-size: 4; cursor: crosshair;"; X.altAndShift F0859: Alt and Shift held give the repeated string as well
- **Open because.** cm6 has no rule here: the repeat disappears only because the browser parses and serializes the style attribute. The specification rows, the decisions in force and the crate's design do not say whether what Ferrum exposes as content attributes is the combined facet value or the value a style parser would give.
- **Bears on it.**
  - Observable in cm6 through view.contentAttrs (internal) and not through the DOM attribute, the only public reading (deduction from the two values of F0858)
  - The same repeat arises for any two contentAttributes providers that give the same style declaration, not only crosshairCursor (deduction from combineAttrs)
  - A fixture replayer comparing content attributes reads one value or the other: F0858 records both
- **Blocks.** The expected value of the content style in Ferrum's replay of F0858 and F0859 (S5 for crosshairCursor's rows).
- **Raised by.** spec-auditor (input matcher part 1, S4 item 2), 2026-12-25 (chunk question input-q26, item view.cm6.216).

## Q126. A move-drop of the dragged text onto its own start leaves a collapsed cursor, while the same drop onto its own end leaves the text selected
- **Found.**
  - dropText builds changes = state.changes([del, ins]) with del the dragged range and ins an insertion at the drop position, both in start-document positions, and selects anchor changes.mapPos(dropPos, -1), head changes.mapPos(dropPos, 1) (mirrors/cm6/view/src/input.ts:742-751, dropText; view.dropText.B3, view.dropText.B4)
  - D.drop 'drop at the dragged range's end' F0915 (ascii) and F0933 (astral-crlf): dragged range 1..3 of "one\ntwo\nthree\nfour" dropped at 3: document unchanged, selection anchor 1 head 3, user event move.drop
  - D.drop 'drop at the dragged range's start' F0916 and F0934: the same range dropped at 1: document unchanged, selection a cursor at 1 (anchor 1, head 1), user event move.drop
  - Blind-list entry view.cm6.065 'drop position relative to dragged range' (docs/parity/ferrum-view/raw/input-blind.jsonl, cm6 input.ts:745) names the overlap; no comment at input.ts:742-751 and no CHANGELOG.md entry speaks of a drop at the dragged range's edges (searched mirrors/cm6/view/CHANGELOG.md for 'drop')
- **Open because.** cm6's code decides the result through ChangeSet mapping and leaves Ferrum no choice; the question is whether the asymmetry is meant. Neither the code, its comments, CHANGELOG.md, the specification rows nor the decisions in force say that the dropped text is meant to be selected only when the drop is not at the dragged range's start.
- **Bears on it.**
  - Deduction from the code: at the end the insertion (at 3) and the deletion (1..3) stay two sections, so mapPos(3, -1) gives 1 and mapPos(3, 1) gives 3; at the start the insertion at 1 and the deletion 1..3 touch at 1, and both mapPos(1, -1) and mapPos(1, 1) give 1 (observed in F0916; the section merging is a deduction, not traced in mirrors/cm6/state/src/change.ts)
  - Observable to a user who drags a selection and releases it on its own first character: the selection disappears into a cursor; released on its last character, it stays selected
  - The behavior lives in @codemirror/state's ChangeSet.mapPos, which Ferrum's state crate reproduces, so a port of dropText gives the same result without code of its own (deduction)
  - Not verified: whether a trusted native drag in a browser can end with a drop at the dragged range's start (the fixtures fire untrusted drop events at cm6's own coordinates)
- **Blocks.** Nothing in S4: F0915, F0916, F0933 and F0934 record cm6's result. The S5 approval of view.dropText.B3 and view.dropText.B4 as written.
- **Raised by.** spec-auditor (S4 input matcher, part 2), 2026-12-25 (chunk question input-q27, item view.cm6.065).

## Q127. cm6 answers a character-bounds request for positions outside the rendered viewport with the rectangle of the last rendered position before them, as if it were theirs
- **Found.**
  - mirrors/cm6/view/src/domobserver.ts:629-637 (EditContextManager.constructor, handlers.characterboundsupdate): each position's rectangle is view.coordsForChar(i); a null result repeats the previous position's rectangle (prev), or gives new DOMRect (0, 0, 0, 0) when no earlier position in the request had one
  - coordsForChar is null for a position outside the drawn viewport, so the repetition is not limited to line breaks and empty lines: fixture F0990 (case E.boundsViewport, gen-s4-3.ts; 2000 lines of 'ab', viewport 0..107): the request 102..112 gives the rectangles of 102..106 and then the rectangle of 106, [14, 789, 8, 19], for each of 107..111; the request 600..603 gives three rectangles (0, 0, 0, 0). F1025 is the astral variant
  - behavior view.EditContextManager.constructor.B6 (corrected in this run to name the case); question input-q24 covers the number of rectangles and the unit, not the values for unrendered positions
- **Open because.** D8 (.claude/rules/decisions.md) lists requests for character bounds among what the text-input protocol receives and does not say what an answer holds for a position the engine has not laid out; the window that bounds the request in cm6 is disposed DROP (raw/units.jsonl EditContextManager.resetRange), so under D8 a request can name any position of the document.
- **Bears on it.**
  - Why cm6 does it: the code's fallback is written for a null coordsForChar in general (no comment, no CHANGELOG entry found for the viewport case); null outside the viewport comes from the browser-drawn DOM existing only for the viewport, a limit of cm6's rendering, while the fallback itself is the editor's way to give the input method one rectangle per position (deduction from the code structure)
  - Observable for the platform's input method, which places its candidate window from these rectangles: a request crossing the viewport's edge receives, for the unrendered positions, a repeated rectangle on the last rendered line, and a request wholly outside receives empty rectangles at (0, 0)
  - Cases: large documents (anything longer than the viewport), a composition or selection near the viewport's edge, scrolling during a composition; what a platform input method asks for when the selection is outside the viewport was not verified
  - Fixtures F0990 and F1025 hold cm6's values; a Ferrum answer that lays out the asked positions would differ from them for positions 107..111 and 600..602
- **Blocks.** The values of the character-bounds answer for unrendered positions in the protocol's design (S5) and the conformance of F0990 and F1025.
- **Raised by.** spec-auditor (input matcher part 3, S4 item 2), 2026-12-25 (chunk question input-q28, item view.cm6.055).

## Q128. A flush of the DOM observer, disposed DROP, schedules the kept measure loop at every press, every paste of a state that is not read-only and every keydown other than 229, and three contracts rows of input still name calls that are not ported.
- **Found.**
  - mirrors/cm6/view/src/domobserver.ts:412-414 (DOMObserver.flush, DROP): when it finds no DOM change it calls view.requestMeasure(); EditorView.requestMeasure and measure are disposed CONTRACT.
  - It is reached from InputState.keydown through DOMObserver.forceFlush (input.ts:184), from handlers.mousedown (input.ts:618) and from handlers.paste (input.ts:789); the S4 contracts via run of input put these pairs on the kept rows 2, 18 and 20 of the rows of chunk input in raw/contracts.jsonl (0-based lines), not on kept: false rows.
  - The skeleton note at input.ts:184 says the flush has no result of its own beyond the DOM-change reader's.
  - The questions of rows 2, 3 and 24 of the rows of chunk input in raw/contracts.jsonl name calls the skeleton notes mark not ported: InputState.flushIOSKey (domchange.ts:185), the Android and iOS pending-key delay and timer (input.ts:161-182; the iOS timer at input.ts:181 is the global setTimeout, not view.win's), DOMObserver.flushSoon and the microtask flush (input.ts:934, :938); the via run added kept: false rows for those pairs but could only extend a question, not narrow it.
- **Open because.** D8 (docs/decisions/ferrum-view.md "S1 dispositions (5)") drops the DOM path, and no decision or row says whether the measure request the dropped flush makes is part of what the kept code must reproduce. The card of the via run let it write only via, question extensions and kept: false rows.
- **Bears on it.**
  - Observable for an embedder: a measure cycle (the measure plugins' read and write phases, the viewport and heights) runs after each press, paste and non-229 keydown in cm6 even when nothing changed in the DOM. Not probed whether the extra measure changes any recorded output.
  - The three rows' questions, as written, ask a fake for calls Ferrum does not make, which the test-writer would read.
- **Blocks.** S5's contracts and design of input (the shape of the platform protocol under D8); the join is not blocked.
- **Raised by.** orchestrator, from the S4 contracts via run of input, 2026-12-25 (chunk question input-q29, item view.cm6.051).

## Q129. An attribute name the platform rejects, once in editorAttributes or contentAttributes, makes the view's construction and every later update throw, with the state already updated.
- **Found.**
  - mirrors/cm6/view/src/attributes.ts:49 (updateAttrs): setAttribute with the source's names, unchecked.
  - mirrors/cm6/view/src/editorview.ts:553-559 (EditorView.updateAttrs): editorAttrs and contentAttrs are stored only after both writes; a throw leaves the old maps, so the next update diffs against them and writes the bad name again.
  - Probe docs/parity/ferrum-view/oracle/cm6/render/probe-page-render.ts, case A.invalidName: name "a b": the constructor throws DOMException; a reconfiguration adding it throws, then a selection-only dispatch throws the same; afterwards the state holds the facet value (facetAfter 1), editorAttrs is unchanged ({class: "cm-editor ͼ5 ͼ6 "}) and updateState is 0 (Idle). "1x" is accepted by the page's Chromium.
- **Open because.** cm6 passes names through and the throw is the DOM's; D7 (.claude/rules/decisions.md) fixes the attribute model, not which names are valid; the surface that applies the maps is not decided (D4 open).
- **Bears on it.**
  - Callers: consumers pass fixed ASCII names (aria-*, data-language, class, role; mirrors/cm6/autocomplete/src/state.ts:186-200, mirrors/cm6/language/src/language.ts:666-669); no code between the facet and the write checks a name (mirrors/cm6/view/src/editorview.ts:534-551, attributes.ts:46-49).
  - In EditorView.update the throw comes after viewState.update, the plugins' update and docView.update (editorview.ts:321-327) and skips showAnnouncements, updateSelection (:330-331), the measure request (:335-336), docViewUpdate (:337) and the update listeners (:338-341); the finally resets updateState to Idle (:332). So the drawn document is updated while the selection drawing, listeners and measure of that update do not run (deduction from the code order; the probe checked updateState and the stored maps only).
  - Which names fail depends on the platform's name rule (the message is Chromium's); a native surface has no such rule of its own.
- **Blocks.** The contracts row of view.cm6.079 (the rows of chunk render in raw/contracts.jsonl) and the error contract of the attribute model in the crate's design.
- **Raised by.** spec-auditor (render (a), part 1), 2026-12-20 (chunk question render-q2, item view.cm6.079).

## Q130. A theme spec with an `&` key nested inside an at-rule produces declarations placed directly in the at-rule, which is not a valid CSS rule.
- **Found.**
  - mirrors/marijn/style-mod/src/style-mod.js:30-32 and :41-43 (StyleModule.constructor render): the `&` key is substituted with the parent selector, here the at-rule's text, and its declarations are emitted with that text as selector; finish is skipped for at-rule selectors.
  - Probe docs/parity/ferrum-view/oracle/cm6/render/probe-render-node.ts, case buildTheme.media: {"@media print": {"&": {color: "red"}, ".x": {display: "none"}}} gives ["@media print {color: red;}", "@media print {.M .x {display: none;}}"].
- **Open because.** cm6 does not check the shape; D7 keeps themes as typed rules from selectors over class names to properties, and no decision says what a rule whose selector is an at-rule with no inner selector is in that form; the only at-rule keys found in theme specs of mirrors/cm6/*/src (grep of "@media" and "@keyframes") are the core base theme's "@media print" holding the regular selector ".cm-announced" (mirrors/cm6/view/src/theme.ts:182-184, giving "@media print {.ͼ1 .cm-announced {display: none;}}", probe docs/parity/ferrum-view/oracle/cm6/render/probe-render-node.ts case baseTheme.rules) and its two @keyframes (theme.ts:132-133); none writes `&` under an at-rule.
- **Bears on it.**
  - The browser drops a declaration that is not inside a style rule (CSS syntax: declarations at the top of @media are invalid; not verified in the page here), so in cm6 the rule has no effect (deduction).
  - Observable only in the style module's rule text (StyleModule.getRules) and in what styles apply; a typed representation that cannot hold this rule changes the first, not the second (deduction).
- **Blocks.** The typed theme model's rule shape (D7) in the crate's design, for the at-rule case; the (b) run's fixtures for view.buildTheme.B6.
- **Raised by.** spec-auditor (render (a), part 1), 2026-12-20 (chunk question render-q3, item view.cm6.075).

## Q131. The block-wrapper cursor's reset branch in TileBuilder.updateBlockWrappers is never taken.
- **Found.**
  - mirrors/cm6/view/src/buildtile.ts:194-196 (TileBuilder.updateBlockWrappers): goto and clear when wrapperPos > pos + 10000.
  - mirrors/cm6/view/src/buildtile.ts:206 (TileBuilder.updateBlockWrappers): wrapperPos is set only to pos; pos only grows (buildtile.ts:65, :111, :119, :125, :134, :145, :153).
  - Probe docs/parity/ferrum-view/oracle/cm6/render/probe-page-buildtile.ts, case C2.wrapperReset: 12000 wrapped lines, one replacement 1-23999: gotos 0, maxPosMinusWrapperPos 24000. Behavior view.TileBuilder.updateBlockWrappers.render.B1.
- **Open because.** cm6's code as written never takes the branch; no comment or CHANGELOG entry found in this run says what it was meant to compare (not searched beyond buildtile.ts). The specification records cm6's result; whether Ferrum carries the dead branch is not settled by D11 or the dispositions.
- **Bears on it.**
  - Observable result is the same with or without the branch (deduction: it is never entered).
  - The comparison may have been meant the other way (pos > wrapperPos + 10000, a jump forward after a long preserved stretch); that is a deduction from the constant's name WrapperReset, not verified.
- **Blocks.** The (b) run's fixtures for view.TileBuilder.updateBlockWrappers.render.B1, and the implementation of updateBlockWrappers.
- **Raised by.** spec-auditor, 2026-12-21 (chunk question render-q4, item view.cm6.068).

## Q132. Which drawn widgets can be reused depends on TileCache.add's ring overwrite, which drops the second-oldest entry, and on find's scan order after wrap-around, which differs from its comment.
- **Found.**
  - mirrors/cm6/view/src/buildtile.ts:304-305 (TileCache.add): when full, index advances first, so the first overwrite hits slot 1.
  - mirrors/cm6/view/src/buildtile.ts:311-316 (TileCache.find): comment says first-in-first-out while building, last-in-first-out while preserving.
  - Probe docs/parity/ferrum-view/oracle/cm6/render/probe-page-buildtile.ts, case C.cache: add7 [t1, t7, t3, t4, t5, t6], findForward t7, findBackward t1; add8 findForward t8.
  - Probe docs/parity/ferrum-view/oracle/cm6/render/probe-page-buildtile.ts, case U.cacheEvict: W2 drawn on W7's element through updateDOM, W3 on W8's, toDOM W7 and W8, destroy W2 and W3. Behaviors view.TileCache.add.render.B1, view.TileCache.find.render.B2.
- **Open because.** The decision (2026-12-19 S1 dispositions (5) item 2, Q25) records the reuse units as cm6 does them; neither says whether the eviction order and the scan order after wrap-around, which the comment contradicts, are part of what is reproduced.
- **Bears on it.**
  - Client-visible: which widget receives updateDOM, toDOM and destroy changes with more than 6 widgets passed in one update (U.cacheEvict).
  - find's order (text, line, mark, wrapper elements) is a surface matter under item 4; findWidget scans in array order, not from the ring index, so for widgets only add's overwrite order matters (deduction from buildtile.ts:329-334).
- **Blocks.** The (b) run's fixtures of view.TileCache.add.render.B1 and the widget-reuse tests of the implementation.
- **Raised by.** spec-auditor, 2026-12-21 (chunk question render-q5, item view.cm6.133).

## Q133. A line decoration's attributes are lost when a block widget with inlineOrder and a negative side sits at the same line start.
- **Found.**
  - mirrors/cm6/view/src/buildtile.ts:549 (TileUpdate.emit): pendingLineAttrs = null after any point decoration, used or not.
  - mirrors/cm6/view/src/decoration.ts:237-242 (Decoration.widget): with inlineOrder a block widget's side is InlineBefore + side (-1e8-2 for side -2), which sorts after Line (-2e8).
  - Probe docs/parity/ferrum-view/oracle/cm6/render/probe-page-buildtile.ts, cases L.blockBeforeInlineOrder (L["ab"]# W(B,0,BK) L["cd"]) and L.blockBefore (L["ab"]# W(B,0,BK) L{"class":"cm-line x"}["cd"]). Behavior view.TileUpdate.emit.render.B8.
- **Open because.** No comment, test or CHANGELOG entry read in this run says whether the drop is intended; the decisions in force record cm6's result but do not say whether this looks like a bug to be raised under D16.
- **Bears on it.**
  - Observable: the line decoration's class is missing from the line "cd" only when such a widget is present.
  - Same drop for any point sorted between a line decoration and the line's first text (deduction from :549).
- **Blocks.** The (b) run's fixtures of view.TileUpdate.emit.render.B8.
- **Raised by.** spec-auditor, 2026-12-21 (chunk question render-q6, item view.cm6.295).

## Q134. A block widget with a positive side at a line's start is drawn after an empty line at the same position, and that empty line takes the line's decorations.
- **Found.**
  - mirrors/cm6/view/src/buildtile.ts:542 (TileUpdate.emit) and :157 (addLineStartIfNotCovered): a line is started before a block point with startSide > 0 when the position is not covered.
  - Probe docs/parity/ferrum-view/oracle/cm6/render/probe-page-buildtile.ts, cases K.afterAt0 (L[W(br,0,A)] W(A,0,AK) L["foo"]), L.blockAfterAtLineStart (L["ab"]# L{"class":"cm-line x"}[W(br,0,A)] W(B,0,AK) L["cd"]). Behaviors view.TileBuilder.addLineStartIfNotCovered.render.B1, view.TileUpdate.emit.render.B6.
- **Open because.** The model holds two line tiles at the same document position; what positions, line lookups and the height map do with the empty one belongs to other chunks (tile.ts, heights) not read in this run.
- **Bears on it.**
  - Observable: the line decoration's attributes go to the empty line, not to the text line "cd".
  - A block widget with startSide > 0 is BlockType.WidgetAfter, "A block widget associated with the position before it" (mirrors/cm6/view/src/decoration.ts:193-194, :339); at a line start the position before it is the end of the previous line (deduction).
- **Blocks.** The (b) run's fixtures of view.TileUpdate.emit.render.B6 and the render model's line list.
- **Raised by.** spec-auditor, 2026-12-21 (chunk question render-q7, item view.cm6.126).

## Q135. A block decoration from a plugin or function value is rejected only when it is drawn, which can be long after the plugin returned it.
- **Found.**
  - mirrors/cm6/view/src/buildtile.ts:528-530 (TileUpdate.emit).
  - Probe docs/parity/ferrum-view/oracle/cm6/render/probe-page-buildtile.ts, case T.pluginBlockOutsideViewport: mounted without throw; throws RangeError "Block decorations may not be specified via plugins" when scrolled to it, from the measure. Behavior view.TileUpdate.emit.render.B2.
- **Open because.** D13 makes errors panics; the decisions do not say when Ferrum's check runs relative to the update that introduced the decoration.
- **Bears on it.**
  - The throw leaves a scroll or measure, not the update that introduced the decoration; the state was already set.
  - Callers can check it first (the decoration is theirs).
- **Blocks.** The design of the error contract for emit (S3).
- **Raised by.** spec-auditor, 2026-12-21 (chunk question render-q8, item view.cm6.067).

## Q136. For an inline widget whose drawn element spans several visual lines, the coordinates cm6 gives at an offset after the widget's start are on the first visual line, at its right edge.
- **Found.**
  - mirrors/cm6/view/src/tile.ts:461-466 (WidgetTile.coordsInWidget): for a widget without side flags (a replacement) fromBack is pos > 0; the loop's stop test `pos > 0 ? i == 0 : i == rects.length - 1 || rect.top < rect.bottom` makes a walk from the back go down to index 0, so for pos > 0 the first rectangle is always taken, then flattened to its right edge.
  - Probe docs/parity/ferrum-view/oracle/cm6/render/probe-page-tile.ts, cases WC2.tiles and WC2.coordsAtPos: a replacement of 1-2 whose element wraps over two visual lines (rects [14, 54, 6, 24] and [6, 78, 28.39, 46.39]) gives coordsAtPos(2, -1) = [54, 54, 6, 24]; the element ends at x 78 on the second visual line.
  - Behavior view.WidgetTile.coordsInWidget.render.B3; part 1's view.WidgetType.coordsAt.B3 describes the same path.
- **Open because.** cm6's code is the specification and gives this result; no comment, test or CHANGELOG entry says whether the first rectangle is intended for pos > 0 (searched mirrors/cm6/view/CHANGELOG.md for widget coordinates, and mirrors/cm6/view/test for coordsAtPos on wrapped widgets: none found). The pos-0 arm, from the back, takes the last rectangle, so the back walk is used for Before widgets and discarded for pos > 0 (deduction from the structure).
- **Bears on it.**
  - Observable as the caret and selection-end rectangle at the end of (or inside) a replacement whose widget wraps, in a line-wrapped editor: coordsAtPos, drawSelection's cursor (mirrors/cm6/view/src/layer.ts:75) and vertical motion read it.
  - Only inline replacements reach pos > 0 here: point widgets are resolved at offset 0 (view.LineTile.resolveInline.render.B3, B5); block widgets take the block arm at tile.ts:456-457.
  - A widget's own coordsAt overrides it (view.WidgetType.coordsAt.B1).
  - Whether this is intended is not verified; the result is what a fixture of cm6 records (D11).
- **Blocks.** The (b) run's fixtures for view.WidgetTile.coordsInWidget.render.B3 (they record cm6's value either way); an improvement row, if any, at S5.
- **Raised by.** spec-auditor (render (a), part 3), 2026-12-21 (chunk question render-q9, item view.cm6.037).

## Q137. Where a hidden widget sits at a wrap point, cm6's caret coordinates come from a widget buffer, an element Ferrum does not draw.
- **Found.**
  - mirrors/cm6/view/src/tile.ts:319-321 (LineTile.resolveInline): a hidden after candidate is replaced only when side > 0 and it has no After, or when onSameLine holds; the buffer placed before a positive-side widget has After (mirrors/cm6/view/src/buildtile.ts:109, :231-235).
  - Probe docs/parity/ferrum-view/oracle/cm6/render/probe-page-tile.ts, case I.wrapHidden: "aaaa bbbb" wrapped after the space with a hidden side 1 widget at 5: coordsAtPos(5, 1) = [46, 46, 4, 20], the buffer image's box at the end of the first visual line (top 4, bottom 20, where text boxes are 6 to 24).
  - Case I.wrapHiddenNoBuffers: the same logic on the same drawn line, with the buffer tiles removed from the tile tree, resolves to "bbbb" at 0 and gives [14, 14, 28.39, 46.39] on the second visual line.
  - Widget buffers are DROP (decision 2026-12-19 S1 dispositions (5), item 2; unit reasons of WidgetBufferTile).
- **Open because.** The dispositions drop the buffers and keep LineTile.resolveInline CORE and the coordinates CONTRACT; neither says what the core resolves where cm6's result is a buffer. The cases found here are a hidden after candidate not replaced because the next leaf is on another visual line; a side -1 counterpart (buffer with Before after a widget) is skipped for coordinates when hidden (tile.ts:324), so it was not found to reach a buffer (I.wrapHiddenBefore).
- **Bears on it.**
  - Observable as the caret rectangle (coordsAtPos, drawn cursor) at a hidden widget placed at a soft wrap point with side 1: cm6 draws it at the end of the first visual line (in the buffer's vertical extent), the logic without buffers at the start of the next one.
  - Hidden widgets come from replacements without widget (NullWidget) and widgets whose isHidden is true (decoration.ts WidgetType.isHidden).
  - The buffer's box height (4 to 20) is the image's, not the line's (deduction from the values; not verified against CSS).
- **Blocks.** The (b) run's fixtures for view.LineTile.resolveInline.render.B4 and the contract's fake for coordinates beside hidden widgets.
- **Raised by.** spec-auditor (render (a), part 3), 2026-12-21 (chunk question render-q10, item view.cm6.037).

## Q138. A block wrapper change of rank alone is not redrawn, so the drawn nesting after the update differs from a fresh draw of the same state.
- **Found.**
  - mirrors/cm6/view/src/decoration.ts:413-416 (BlockWrapper.eq) compares tagName and attributes only; rank (decoration.ts:394, clamped to 0-100 at :421) is left out.
  - mirrors/cm6/view/src/docview.ts:102-103 (DocView.update) and :653 (WrapperComparator.compareRange) take wrapper differences from RangeSet.compare, which treats eq values as equal.
  - mirrors/cm6/view/src/buildtile.ts:201-203 (TileBuilder.updateBlockWrappers) orders open wrappers by (set rank * 102) + value rank, which decides which wrapper is drawn outside the other.
  - Probe docs/parity/ferrum-view/oracle/cm6/render/probe-page-docview.ts, case U3.rankSwap: "ab\ncd\nef" with section 0-8 rank 10 and aside 3-5 rank 90, replaced through a state field by section rank 90 and aside rank 10: DocView.update returns false; the DOM stays <section>ab</section><aside><section>cd</section></aside><section>ef</section>, where a fresh view of the new state draws <section>ab<aside>cd</aside>ef</section>.
  - Probe docs/parity/ferrum-view/oracle/cm6/render/probe-page-docview.ts, case U.wrapperRankOnly: a single wrapper whose rank changes is not redrawn either (no visible difference there).
  - mirrors/cm6/view/CHANGELOG.md:219: "Block wrappers can now be given a rank to set a specific nesting order for wrappers coming from the same source."
- **Open because.** cm6's code gives the stale nesting until something else redraws the range; no comment or test says whether this is intended. view.cm6.299 (BlockWrapperSpec.rank) and view.cm6.147 (BlockWrapper.eq) are CORE and no row of raw/decisions.jsonl covers them; the decisions in force do not say whether Ferrum reproduces a draw that depends on the update history.
- **Bears on it.**
  - Observable by a client that changes only the rank of overlapping wrappers from the same source: the nesting of the wrapper elements, hence their CSS (padding, borders) and the heights measured, differs between the incremental update and a fresh draw (setState, or a later edit that redraws the range).
  - A Ferrum render model that compares wrappers with the same equality reproduces the stale nesting; one that compares rank too redraws (deduction).
  - No consumer package in mirrors/cm6 passes a rank (grep of mirrors/cm6/*/src for 'rank:' in BlockWrapper.create calls found none; deduction from that grep, the first consumer's use not checked).
  - The fixtures of view.WrapperComparator.compareRange.render.B1 record cm6's result either way.
- **Blocks.** The (b) run's fixture of view.WrapperComparator.compareRange.render.B1 for the rank swap, and S4's verdict on it.
- **Raised by.** spec-auditor (render (a), part 4), 2026-12-24 (chunk question render-q11, item view.cm6.299).

## Q139. A block wrapper whose rank changes compares equal to the old one
- **Found.**
  - mirrors/cm6/view/src/decoration.ts:413-415 (BlockWrapper.eq) compares tagName and attrsEq(attributes), not rank
  - rank decides nesting at mirrors/cm6/view/src/buildtile.ts:201-204
  - findChangedWrappers (docview.ts:658-661) goes through RangeSet.compare, which uses eq (mirrors/cm6/state/src/rangeset.ts:38-39); the continuation test (buildtile.ts:214) and cache reuse (buildtile.ts:218) use eq too
  - blind entries: view.cm6.147, view.cm6.299
- **Open because.** Neither the code, the doc comment (decoration.ts:390-394) nor D7 says whether a rank-only change must redraw.
- **Bears on it.**
  - Deduction, not run: a wrapper set differing only in rank reports no changed range, so lines not redrawn for another reason keep the old nesting
  - No package in mirrors/cm6 provides blockWrappers: only applications see it
- **Blocks.** The render behaviors of wrapper nesting under update at S4's matcher (view.cm6.068, view.cm6.147).
- **Raised by.** spec-auditor (render lister part 1, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question render-q15, item view.cm6.147).

## Q140. Code and doc comment disagree on whether a block wrapper covers a block starting at its to
- **Found.**
  - mirrors/cm6/view/src/decoration.ts:397-400: "including blocks starting directly at from but not including to"
  - mirrors/cm6/view/src/buildtile.ts:199-200 drops an open wrapper only when to < pos and opens one when from <= pos && to >= pos
  - blind entry: view.cm6.068 dimension range end
  - probe docs/parity/ferrum-view/oracle/cm6/render/lister2-wrap-probe.ts (render lister part 2; run again by the orchestrator, 2026-12-24), document "abcde\nfgh\nij" with one wrapper: range(0, 5) gives SECTION:abcde, DIV:fgh, DIV:ij; range(0, 6) gives SECTION:abcdefgh, DIV:ij, so the line starting at the wrapper's to is inside it
- **Open because.** The code is what cm6 does and the probe shows it; its public doc comment says the opposite at the boundary, and nothing found says which one is meant.
- **Bears on it.**
  - Whether a wrapper ending exactly at the next line's start wraps that line, at every wrapper's end
- **Blocks.** The fixtures of view.cm6.068 and view.cm6.146 at the range end, at S4's matcher.
- **Raised by.** spec-auditor (render lister part 1, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question render-q16, item view.cm6.068).

## Q141. Callers cannot give a layer several classes, though they can for a gutter or a dialog
- **Found.**
  - mirrors/cm6/view/src/layer.ts:231 uses classList.add(layer.class), which throws for a token with whitespace (DOM standard; not run)
  - gutter.ts:342 concatenates into className and dialog.ts:131 assigns className: both accept a space-separated list
  - blind entries: view.cm6.307, view.cm6.319, view.cm6.324
- **Open because.** D7 says classes are strings the core combines and never interprets; it does not say whether a layer class holding several classes is an error.
- **Bears on it.**
  - In cm6 the throw happens when the layer view is built, inside plugin construction
  - In-package layers (draw-selection.ts:124 and the cursor layer) pass single classes
  - A limit of the browser's DOMTokenList, not a need of the editor
- **Blocks.** The contract row and fixtures of view.cm6.307.
- **Raised by.** spec-auditor (render lister part 1, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question render-q17, item view.cm6.307).

## Q142. Generated theme class names depend on a process-wide counter
- **Found.**
  - mirrors/cm6/view/src/theme.ts:8 and editorview.ts:1186 use StyleModule.newName(): U+037C plus a base-36 counter on globalThis[Symbol.for("ͼ")] (mirrors/marijn/style-mod/src/style-mod.js:56-60)
  - the names appear in themeClasses, the editor's class attribute and the tooltip and panel containers (tooltip.ts:193, panel.ts:186)
  - blind entries: view.cm6.016, view.cm6.075
- **Open because.** D7 leaves selectors and their resolution to ferrum-view's design; whether the exact generated names are output Ferrum reproduces is not settled.
- **Bears on it.**
  - In cm6 the names depend on module load order and on any other style-mod user; two EditorView.theme calls with the same spec give different classes
  - Fixtures recording class strings capture whatever the counter held when they ran
- **Blocks.** Fixtures recording editor class strings (view.cm6.016, view.cm6.080).
- **Raised by.** spec-auditor (render lister part 1, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question render-q18, item view.cm6.016).

## Q143. A composite tile's length is computed only by a unit disposed DROP
- **Found.**
  - mirrors/cm6/view/src/tile.ts:142-143 (CompositeTile.constructor) passes length 0, and tile.ts:152-155 (CompositeTile.append) does not update it
  - the length is written only at tile.ts:162-178 (CompositeTile.sync), the sum of the children's lengths plus breakAfter; raw/units.jsonl disposes CompositeTile.sync DROP
  - the CORE units Tile.posAtStart, Tile.posBefore (tile.ts:89-104), DocTile.blockTiles and TilePointer.advance read composite lengths, and TileUpdate.run reads this.old.root.length (buildtile.ts:413)
  - blind entries: view.cm6.295 at tile.ts:142-143
- **Open because.** The unit dispositions drop sync whole, and the reason text of the CORE tree units ("lengths, flags and position arithmetic") does not say which unit gives a composite its length in the render model.
- **Bears on it.**
  - In cm6, DocView.updateInner builds the new tree and then syncs it (docview.ts:125-141), so lengths exist once the DOM is written; a preserved line is appended whole and keeps the length of its earlier sync (buildtile.ts:145-147)
  - Deduction: a port of the CORE units alone leaves every new composite at length 0, so every position computed through it is wrong
  - No reader was found between run and sync in docview.ts:118-141 (TileBuilder counts positions with its own pos); every other reader was not traced
- **Blocks.** The render model's tree in the design and the tile unit's implementation, from S4 onward.
- **Raised by.** spec-auditor (render lister part 3, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question render-q19, item view.cm6.295).

## Q144. TilePointer.advance negates a method reference instead of calling it
- **Found.**
  - mirrors/cm6/view/src/tile.ts:562 (TilePointer.advance) tests `!next.isComposite`, a function negated, always false; tile.ts:570 calls next.isComposite()
- **Open because.** cm6's code runs as written; no comment or test states the intent; CHANGELOG.md was not searched for it.
- **Bears on it.**
  - As written, any child whose walker.skip returns false is entered, leaf or composite
  - Deduction from the package's two walkers: the reuse walker (buildtile.ts:396-398) returns false only for composites, and preserve's walker (buildtile.ts:456-497) only in its final else, reached by BlockWrapperTile and DocTile, both composite; no leaf receives false today, so the difference is not observable through cm6's callers
  - A walker returning false for a leaf would be entered rather than skipped
- **Blocks.** The port of TilePointer.advance (the tile unit's implementation step).
- **Raised by.** spec-auditor (render lister part 3, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question render-q20, item view.cm6.295).

## Q145. An inline widget's rectangle at pos > 0 is always its first client rectangle
- **Found.**
  - mirrors/cm6/view/src/tile.ts:461-466 (WidgetTile.coordsInWidget): for a widget without Before or After, fromBack is pos > 0, and the loop's stop condition `pos > 0 ? i == 0 : ...` runs it from the last rectangle down to index 0, returning rects[0] flattened to its right edge
  - for a Before widget at pos 0 it stops at the last rectangle at once
  - blind entries: view.cm6.139 at tile.ts:461, :462-464, :466
- **Open because.** The loop reads "from the back", but its stop condition makes the direction irrelevant when pos > 0, and no comment explains it; CHANGELOG.md:1488 ("Fix an issue where coordinates next to replaced widgets were returned incorrectly") may be related, not verified.
- **Bears on it.**
  - Observable when an inline widget's element has several client rectangles, as when it wraps across visual lines with wrapping on
  - Deduction, not run: the caret after such a replace widget is reported at the right edge of its first fragment, not its last
  - It reaches coordsAtPos through DocView.coordsAt, LineTile.coordsIn and WidgetTile.coordsIn (docview.ts:355-361, tile.ts:340, :451); D4 (geometry from the surface) is open
- **Blocks.** The fixtures of view.cm6.139's wrapping dimension (S4 matcher) and the coordinate contract (D4).
- **Raised by.** spec-auditor (render lister part 3, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question render-q21, item view.cm6.139).

## Q146. Coordinate resolution chooses among tiles disposed DROP and depends on a measurement
- **Found.**
  - mirrors/cm6/view/src/tile.ts:319-324 (LineTile.resolveInline, forCoords): a hidden after candidate is replaced by a later leaf only when side > 0 and the candidate is not flagged After, or when onSameLine (tile.ts:371-374) measures both on one visual line
  - widget buffers (WidgetBufferTile, tile.ts:495-513, disposed DROP under D7) are in the tree, flagged After before a non-Before inline widget (buildtile.ts:109) and Before after one (buildtile.ts:240); onSameLine measures a buffer through WidgetBufferTile.coordsIn (tile.ts:509-512, DROP), and when the buffer stays the target LineTile.coordsIn (CONTRACT, tile.ts:340) returns its rectangle
  - the BR endLine appends to an empty line (buildtile.ts:186-188, BreakWidget: hidden, zero length, flagged After) is the leaf resolveInline returns for coordinates on an empty line
- **Open because.** The CONTRACT coordinate units are specified as cm6 runs them, and those runs pass through buffer tiles that have no Ferrum counterpart under the DROP disposition; no row says what replaces them in the choice.
- **Bears on it.**
  - Deduction, not run: where onSameLine is true, a tree without buffers picks the widget directly, with the same result
  - Where the widget's first rectangle is on another visual line (wrapping on), cm6 returns the buffer img's rectangle; observable through coordsAtPos next to inline widgets in wrapped lines
- **Blocks.** view.cm6.139's specification rows and fixtures (S4 matcher) and D4.
- **Raised by.** spec-auditor (render lister part 3, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question render-q22, item view.cm6.139).

## Q147. A block wrapper whose rank alone changes is not redrawn with its new nesting
- **Found.**
  - mirrors/cm6/view/src/decoration.ts:413-416 (BlockWrapper.eq) compares tagName and attributes, not rank
  - mirrors/cm6/view/src/docview.ts:658-661 (findChangedWrappers) runs RangeSet.compare, which compares active values with sameValues/cmpVal (mirrors/cm6/state/src/rangeset.ts:38-40, :888); DocView.update redraws only the changed ranges (docview.ts:102-103, :107)
  - blind entry: view.cm6.068, dimension "wrapper rank"
- **Open because.** cm6's code fixes the result (no changed range), and no comment or CHANGELOG entry read says whether leaving rank out of eq is meant to hide a rank change from redraws; the rank doc comment (decoration.ts:390-394) says rank decides nesting.
- **Bears on it.**
  - Observable: after an update that only changes a wrapper's rank, the wrapper elements keep the old nesting until another change redraws those blocks, when the builder nests by rank and set index (buildtile.ts:201-204); for the same state, the DOM depends on the history of updates
  - Deduction from reading; not run
- **Blocks.** The matcher's fixture for view.cm6.068's rank dimension, and how Ferrum's wrapper comparison is specified (S5 design).
- **Raised by.** spec-auditor (render lister part 4, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question render-q23, item view.cm6.068).

## Q148. measureVisibleLineHeights gives a wrapper's top space to the first measured block when the wrapper starts before viewport.from
- **Found.**
  - mirrors/cm6/view/src/docview.ts:410 adds childRect.top - measureBounds.top to spaceAbove for a wrapper's first child whatever its position; :413-416 pushes spaceAbove only for a block at or after from; :407 breaks before :432 adds the wrapper's bottom space when the scan passes to
  - the heights reach the height map through mirrors/cm6/view/src/viewstate.ts:334, :351 (MeasuredHeights)
  - blind entry: view.cm6.139, dimension "the viewport's edges in a document taller than the editor"
- **Open because.** No comment explains the case; the function's comment (docview.ts:396-398) says only that a negative number gives the extra space above the line.
- **Bears on it.**
  - When a block wrapper with padding or a border starts before the viewport's top, the space above its first child is reported as extra space above the first line in the viewport, so the height map gets an offset there; when the viewport ends inside a wrapper, its bottom space is not reported
  - It turns on documents taller than the editor with blockWrappers (any extension using EditorView.blockWrappers)
  - Deduction from reading; not run
- **Blocks.** The matcher's fixtures for measureVisibleLineHeights with wrappers at the viewport's edge, and the heights the core takes from the surface (D4, open).
- **Raised by.** spec-auditor (render lister part 4, S4 item 2), 2026-12-24; appended by the orchestrator (chunk question render-q24, item view.cm6.139).

## Q149. A base theme included by one editor styles every editor of the same document and keeps doing so after it is removed
- **Found.**
  - mirrors/cm6/view/src/editorview.ts:1204 (EditorView.baseTheme) scopes every base theme by the one module-level class baseThemeID (mirrors/cm6/view/src/theme.ts:8), which every editor carries (mirrors/cm6/view/src/editorview.ts:529-531, EditorView.themeClasses).
  - mirrors/marijn/style-mod/src/style-mod.js:136-150 (StyleSet.mount) only adds or reorders modules in a root; nothing unmounts one (view.EditorView.mountStyles.B5, fixture F0836: a removed EditorView.theme stays in the document's style element, also after view.destroy).
  - Fixture F0850 (behavior view.EditorView.mountStyles.B6): EditorView.baseTheme({".cm-content": {letterSpacing: "3px"}}) in one view's configuration gives letter-spacing 3px to that view's content and to a second view of the page that never included it, and both keep 3px after a reconfiguration removes it from the first view.
- **Open because.** D7 (.claude/rules/decisions.md) makes a theme an extension value with cm6's & / &light / &dark scoping and leaves its typed form, selectors and resolution to ferrum-view's design, not yet written; it does not say whether the set of rules a surface applies is derived from each editor's configuration or accumulated per document as style-mod does. EditorView.baseTheme's doc comment (editorview.ts:1197-1201) and CHANGELOG.md say nothing on reach across editors or on removal. No specification row before this one stated it.
- **Bears on it.**
  - Why cm6 does it: styles are document-level CSS mounted by style-mod per root (style-mod.js:78-80) and base themes share one scope class so that extensions give default looks that any theme overrides; the persistence after removal follows from style-mod keeping an append-only module list per root (style-mod.js:128). No comment presents either effect as intended (deduction from structure).
  - Observable: an application with two editors in one window, one of them configured with an extension that brings a base theme (autocomplete, lint, search, fold, matchbrackets, merge, lsp-client and the view's own tooltip base theme, consumer values of view.EditorView^baseTheme.B1), gets that extension's default look in the other editor too, and keeps it after reconfiguring the extension away; an EditorView.theme does not leak, being scoped by its own class (F0836 themeClassesAfter "ͼ1 ͼ2 ").
  - In a shadow root the modules go into one constructed sheet shared by every shadow root of the document (view.EditorView.mountStyles.B4, F0835), so the same reach holds across shadow roots of one document.
  - Not verified: whether any consumer package relies on a base theme reaching editors that do not include it; a grep of mirrors/cm6/*/src for such reliance was not made.
- **Blocks.** ferrum-view's design of themes under D7 (how the rules a surface applies are gathered: per editor or per document) and the fixtures F0836 and F0850 a replayer checks against; from S3 (the crate's design).
- **Raised by.** spec-auditor (render matcher, part 1), 2026-12-25 (chunk question render-q25, item view.cm6.077).

## Q150. Fixtures assert TextStream's 512-unit cut, including a cut inside a surrogate pair, while the unit's disposition says the cut is not ported
- **Found.**
  - mirrors/cm6/view/src/buildtile.ts:275 and :278 (TextStream.next) slice the document's text by UTF-16 code units at maxLen; mirrors/cm6/view/src/buildtile.ts:558 (TileUpdate.emit, span callback) calls next(Math.min(C.Chunk, to - pos)) with C.Chunk = 512 (buildtile.ts:19).
  - docs/parity/ferrum-view/raw/units.jsonl, units TextStream.skipCount to TextStream.next (buildtile.ts:249-268), disposition CORE with the reason: "its cut into pieces of at most 512 UTF-16 units is for the browser's text nodes and is not ported"; the TextStream.next unit's logic says a cut may fall inside a surrogate pair.
  - Behaviors view.TextStream.next.render.B1 ("a text piece returns its first min(maxLen, length) code units") and view.TextStream.next.render.B2 ("up to maxLen further code units") have fixture F0173 (TS.chunk512): over a line of 511 'x', U+1F600 and 'y's, the op textStream.run (interp.ts, kinds internal) reads a piece of 512 units ending in 0xD83D and a piece of 512 units starting with 0xDE00, both written as {"utf16": [...]} (docs/workflow/specification.md:88, lone surrogate encoding); F0175 (TS.ops.astral) reads next(1) and next(5) at U+1D400 at the start of "\u{1D400}\nabcdef..." and records {"utf16": [55349]} then {"utf16": [56320]}; the positions row of textStream.run (the rows of chunk render in raw/positions.jsonl) notes the lone surrogates.
  - Blind entry raw/render-blind.jsonl line 218 (view.cm6.295, dimension astral, buildtile.ts:558) states the 512 limit, the merge limit and pos count UTF-16 units and a piece boundary can fall inside a surrogate pair; view.TileBuilder.addText.render.B1 says the join of text below 512 units is not ported, and F0171 (TB.chunk) shows the drawn line as one text run whatever the cut.
- **Open because.** D1 (.claude/rules/decisions.md) counts positions in UTF-8 bytes on char boundaries and says a cm6 fixture whose position falls inside a character has no Ferrum counterpart; it does not say what becomes of a fixture whose output strings hold half a character, or of behavior rows whose text states a cut the disposition leaves out. The disposition (units.jsonl) says the cut is not ported, while the rows B1 and B2 still name F0173, so conformance would accept the pieces F0173 records; neither the rows nor the disposition reconciles the two, and ferrum-view has no design.md yet.
- **Bears on it.**
  - Why cm6 cuts: addText (buildtile.ts:58-60) joins text into the previous text tile's node only while the joined length is under C.Chunk, and the reason at units.jsonl names the browser's text nodes (the stack: the browser owns layout and the DOM); no code comment or CHANGELOG.md entry giving another reason was found, and none for the split inside a character.
  - Observable for whom: the pieces only through the internal op textStream.run (F0173-F0176); the drawn line through view.tiles for lines over 512 units, where the text reads as one run whatever the cut (F0171 TB.chunk; F0172 TB.chunkMark: one mark over a 1113-unit line stays one element).
  - In which cases: lines longer than 512 UTF-16 units; the split inside a character only when an astral character (or any surrogate pair) straddles a multiple of the remaining length; a Rust str cannot hold either half (deduction from D1's char boundary rule; not run on the Rust side).
  - Fixtures that hold a cut inside a character: F0173 (TS.chunk512, maxLen 512) and F0175 (TS.ops.astral, maxLen 1); F0174 and F0176 hold cuts on character boundaries; which of them a Ferrum replayer can run was not checked.
- **Blocks.** The test-writer's replayer for the TextStream fixtures (F0173-F0176) and the conformance verdicts of view.TextStream.next.render.B1 and B2, from the test step of ferrum-view.
- **Raised by.** spec-auditor (render matcher, part 2), 2026-12-25 (chunk question render-q26, item view.cm6.295).

## Q151. DocTile.blockTiles reads the breakAfter of the composite it returns to, not of the block wrapper it leaves
- **Found.**
  - mirrors/cm6/view/src/tile.ts:215-216 (DocTile.blockTiles): at the end of a wrapper's children `cur = cur.parent!` runs before `if (cur.breakAfter) pos++`, so the flag tested is the parent's (the document tile or an outer wrapper)
  - mirrors/cm6/view/src/buildtile.ts:151 (TileBuilder.addBreak) sets BreakAfter on lastBlock, which is assigned only lines and widgets (buildtile.ts:127, :140, :146); no other code sets the flag on a tile
  - Fixtures F0877, F0878 (case S4c.nestedWrappers, behavior view.DocTile.blockTiles.render.B3): blocks of three nested wrappers aside > section > nav at 0, 3, 6, 9; with BreakAfter set by hand (op tile.addBreak) on nav nothing changes, on section ef moves to 7 and gh to 10, on aside gh moves to 10
  - Blind entry raw/render-blind.jsonl (view.cm6.139, dimension block wrappers, tile.ts:215-216) read it as the wrapper's own breakAfter
- **Open because.** cm6's code runs as written; no comment, test or CHANGELOG.md entry was found for the line (CHANGELOG.md of the view was searched for blockTiles and breakAfter: no entry); the unit's specification rows (view.DocTile.blockTiles.render.B1-B3) state what it does, not what a port keeps.
- **Bears on it.**
  - In every tree cm6's builder draws, no wrapper or document tile carries BreakAfter, so the test never adds a position and the positions blockTiles gives (and resolveBlock, measureTextSize, inlineDOMNearPos through it) do not depend on which tile is tested (deduction from buildtile.ts:127-151, confirmed on the drawn trees of F0877, F0878 and the wrapper fixtures F0468-F0471)
  - A composite length includes its children's breaks (view.CompositeTile.constructor.render.B1: a wrapper over two lines has length 6 in "ab\ncd\nef"), so a break counted for a wrapper would be counted on top of the one its last line carries (deduction)
  - Observable only through a tree whose composites carry BreakAfter, which only a hand-set flag gives (F0877 blocksSectionBreak, blocksAsideBreak)
- **Blocks.** The port of DocTile.blockTiles (the tile unit's implementation step) and the replay of F0877, F0878.
- **Raised by.** spec-auditor (render matcher part 3, S4 item 2), 2026-12-25 (chunk question render-q27, item view.cm6.037).

## Q152. What a view gives to calls made after `destroy`
- **Found.** `EditorView.destroy` (`mirrors/cm6/view/src/editorview.ts:904-915`) destroys every plugin value and sets `this.plugins = []`, and leaves the view callable. `update` and `setState` then store the new state and return before drawing, updating plugins or calling the attribute functions (`editorview.ts:264-267`, `:360-363`; F0042 and F0043 of `fixtures/view.jsonl`; the destroyed case of `view.EditorView.updateAttrs.B5`, S4 item 3 part `drawn-4`). `plugin()` returns a destroyed plugin's value from `pluginMap` when it was looked up before `destroy`, and null otherwise (`editorview.ts:617-620`; `view.EditorView.plugin.B2`, part `drawn-5`, its page probe). The doc comment says the view "can no longer be used after calling" `destroy` (`editorview.ts:899-902`).
- **Open because.** D11 reproduces cm6 for every input Ferrum's types can express, and whether a destroyed view is a value Ferrum's types express is the Rust form of `destroy`, which the crate's design has not given. D12 excludes only input that exists because JavaScript is untyped, which a call on a destroyed object is not.
- **Bears on it.** Who can call a destroyed view: a plugin's or a tooltip's deferred work (a hover timer, `tooltip.ts`; an async source), an application holding a handle, a surface delivering a late event (D8's entry points; D13's places that catch). Observable: a plugin value still returned after `destroy`, a state still followed by `update`, no attribute function called. Deduction, not tried: a `destroy` that consumes the view leaves the item 4 fixtures of these cases with no Ferrum counterpart, and they are then listed as such, as a D12 exclusion is.
- **Blocks.** The Rust form of `EditorView::destroy` at S5; the replay of the after-`destroy` fixtures S4 item 4 adds.
- **Raised by.** The consultant, at the S4 item 4 call, 2026-12-25.

## Q153. Nine contract fakes of `gutter` give the editor's size as the page slot's, which S4 item 4 measured as not the editor root's
- **Found.** The `fake` of `contracts:gutter:9` to `:14` and `:20` to `:22` (`docs/parity/ferrum-view/raw/contracts.jsonl`) ends "the editor 600 x 400". 600 by 400 is the size of the page's `#editor` slot (`tools/cm6/browser.ts:73`), where a chunk's setup mounts its view. S4 item 4's `gutter` run measured the editor root in two panel cases: it is as tall as its content (F0218: `0..108.78125` for document "a\nb" with two top panels and one bottom panel; F0219: top group `0..19` for document "a" and one top panel). It corrected the fakes of `contracts:gutter:1` and `:3` to `:6` from them. The nine rows above were not in its list of mismatches.
- **Open because.** Item 4 fixes the mismatches `tools/spec_verify.py ferrum-view mismatches` lists, and these nine rows were not drawn by item 3 (contract rows were a census of the three `contracts` parts, and their verifier did not report these fakes). No gutter case that measures the editor root without panels has been run, so whether each of these fakes misleads depends on what the fake is read for, which the run did not check.
- **Bears on it.** A `fake` describes the surface a Ferrum test builds for the contract (`docs/workflow/specification.md`). A test writer who builds an editor root of 600 by 400 from it, where cm6's root is as tall as its content, gets heights and positions of gutter elements (`contracts:gutter:13`'s `toDOM`, `:20` to `:22`'s DOM writes) laid out in a box cm6 does not give. Deduction: a gutter's column is laid out by the content's height (`gutter.ts`, `cm-gutters` beside `cm-content`), so the root's height bears on what a fake measures only where it reads the root or the scroller; not verified per row.
- **Blocks.** Nothing of item 4. The test steps that build these nine fakes, at the implementation stage.
- **Raised by.** The orchestrator, from S4 item 4's `gutter` run, 2026-12-25.

## Q155. Six fixtures of `render` record a gap widget's `estimatedHeight`, a `DROP` member no behavior states
- **Found.** S4 item 4's `render` part 2 run removed `view.BlockGapWidget.render.B3` from `docs/parity/ferrum-view/raw/behaviors.jsonl`, as `docs/decisions/ferrum-view.md` "2026-12-25 · S4 items 3 and 4: the second sample, the uncrossed claims, item 4" point 3 directs: its unit, `mirrors/cm6/view/src/buildtile.ts:686` `BlockGapWidget.estimatedHeight`, is `DROP` in `raw/units.jsonl` (nothing reads it). Six fixtures of `docs/parity/ferrum-view/fixtures/render.jsonl` still output that value: F0372 and F0373 (`gen-2.ts`, case `U.gaps`, op `widget.fields`: `estimatedHeight: 66365.8125` beside the widget's other fields), F0859 (`gen-s4-2.ts`, case `S4b.gapElement`) and F0860 to F0862 (case `S4b.gapHeights`, `estimatedHeights` equal to the same gaps' `height`). The run named `view.DocView.computeBlockGapDeco.render.B2` (the gap's height, `docview.ts:487-489`) in place of the removed behavior in F0372, F0373 and F0860 to F0862; F0859 names `view.BlockGapWidget.render.B1` only. The run's question: `render-q28`.
- **Open because.** The decision and the card say to remove the behavior and name another in its fixtures and test rows; neither says what becomes of fixture outputs that hold the `DROP` member's value. `tools/cm6/replay.ts` and the crate's replayer compare every output whole.
- **Bears on it.** `WidgetType.estimatedHeight` is a public getter (`decoration.ts:135`, default -1) read by the height map for client widgets (`heightmap.ts:645`); `BlockGapWidget` overrides it with its height, and no reader reaches a gap's (block gaps exist only in `DocView.decorations`, `docview.ts:481-499`; `BlockGapWidget` is not exported). In every fixture recorded the value equals the gap's height, which `view.DocView.computeBlockGapDeco.render.B2` states. Deduction, not run: a Ferrum replayer whose gap value has no `estimatedHeight` cannot reproduce these outputs, and the six fixtures then fail on a value no behavior requires.
- **Blocks.** The test-writer's port of F0372, F0373 and F0859 to F0862, at the implementation stage; nothing of S4.
- **Raised by.** The orchestrator, from S4 item 4's `render` part 2 run (`render-q28`), 2026-12-25.

## Q156. Whether a tooltip view already has an arrow, and which arrow the measure places, are read from the structure of the node the client built
- **Found.** `mirrors/cm6/view/src/tooltip.ts:242-245` (`tooltipPlugin.createTooltip`) appends an arrow element unless `tooltipView.dom.querySelector(".cm-tooltip > .cm-tooltip-arrow")` finds one; the node got class `cm-tooltip` at `:241`, so the selector also matches an arrow under any nested element of class `cm-tooltip`, at any depth. `tooltip.ts:334` (`writeMeasure`) places `tView.dom.querySelector(".cm-tooltip-arrow")`, the first arrow in document order whatever its parent. F0401 to F0408 (`docs/parity/ferrum-view/oracle/cm6/tooltip/gen-fix.ts`, S4 item 4's `tooltip` run): an arrow under `div.cm-tooltip`, directly or under a plain `div`, suppresses the appended arrow; one under a plain `div`, or two levels under `div.cm-tooltip`, does not; in all four the nested arrow is the one whose left is written. Behavior `view.tooltipPlugin.createTooltip.B2`; `contracts:tooltip:10`. The run's question: `tooltip-q12`.
- **Open because.** `createTooltip` is `CONTRACT` and the arrow is the core's (`raw/units.jsonl`, `tooltip.ts:238`; `docs/decisions/ferrum-view.md` "S1 dispositions (3)", Decision F2 point 3), but both answers come from the structure of content the client builds, whose Rust form waits on Q29, which does not name these two queries. No decision in force says what the core asks a view about an arrow it built itself; cm6 gives no comment on the nested match.
- **Bears on it.** A view may draw its own arrow (the base theme styles `.cm-tooltip-arrow`, `tooltip.ts:417-461`), and the selector lets the plugin skip a second; the nested match follows from a CSS selector over the subtree (deduction from the code; no comment or `CHANGELOG.md` entry). Observable: whether a second arrow exists, and which arrow gets the computed left; when the client's arrow does not match the selector, two arrows exist and the client's is placed (F0403, F0407). No mirrored package builds an arrow inside a tooltip view (deduction from a grep of `cm-tooltip-arrow` over `mirrors/cm6/*/src`: `view/src/tooltip.ts` and the theme rules of `theme-one-dark/src/one-dark.ts:98`, `:102`); the hover host never has its own (`tooltip.ts:551-555`). Edge: an application nesting `cm-tooltip` elements in a tooltip view.
- **Blocks.** The Rust form of `TooltipView`'s arrow and of `createTooltip`'s arrow test, at S5; nothing of S4.
- **Raised by.** The orchestrator, from S4 item 4's `tooltip` run (`tooltip-q12`), 2026-12-25.

## Q159. `MatchDecorator`'s `maxLength`, and the 20 of `computeVisibleRanges`, are amounts cm6 counts in UTF-16 units and combines with positions
- **Found.** `mirrors/cm6/view/src/matchdecorator.ts:20-21` (`matchRanges`) computes `from - maxLength` and `to + maxLength` from a visible range's edges, then clips them to the line. `mirrors/cm6/view/src/viewstate.ts:566-569` (`computeVisibleRanges`) passes 20 as `RangeSet.spans`'s `minPointSize`, so only a replaced range of 20 or more units splits the visible ranges (`view.matchRanges.B2`). Both numbers are lengths in cm6's unit, the UTF-16 code unit. D1 counts every position and length in UTF-8 bytes.
- **Open because.** D1 says how a length is counted and how a recorded position is converted ("through the text they refer to"). Neither number refers to one place in a text: each is an amount added to or subtracted from positions, or compared with a range's length. No decision says whether such an amount keeps its value in bytes, is converted, or is counted in another way. Raised from Q158's call, which settled only the option's domain (`docs/decisions/ferrum-view.md` "2026-12-26 · Q158").
- **Bears on it.**
  - The option's need is a scanning budget: `mirrors/cm6/view/CHANGELOG.md:1950`, "control how far it scans into hidden parts of viewport lines", and the doc comment at `matchdecorator.ts:62-67` ("for speed"). The 20 keeps short replaced ranges from splitting the matched region (deduction from `viewstate.ts:566-569`; no comment there).
  - Counted in bytes, an amount covers fewer characters of non-ASCII text than cm6's: a CJK character is 1 unit and 3 bytes, an astral one 2 units and 4 bytes. So a match that starts in hidden text within 1000 units of the visible edge, but more than 1000 bytes from it, gets a decoration in cm6 and would not in Ferrum (deduction from `:20-21`, not run). A replaced range of 7 CJK characters is 7 units and 21 bytes, so it would split the visible ranges in Ferrum and not in cm6 (deduction, not run).
  - In bytes, `from - maxLength` can fall inside a character. `iterMatches` starts `doc.iterRange` there (`matchdecorator.ts:8`). D1 makes a position inside a character a violated precondition (D13), so the code would need to move such a position to a character boundary (deduction from D1, not run against `ferrum-state`'s `Text::iter_range`).
  - The committed fixtures with an explicit `maxLength` (0 or 3) and astral text (`docs/parity/ferrum-view/oracle/cm6/decoration/gen.ts:374`, `splitAstral`) have only ASCII text within their margins, so both units give one result on them (deduction from the inputs, not run). Every mirrored consumer uses the default 1000 (`highlight-space.ts:20`, `:34`, `special-chars.ts:106`).
  - Other amounts of `@codemirror/view` that are added to positions or compared with lengths (the line gaps' margins and sizes in `viewstate.ts`, among others) were not swept.
- **Blocks.** The Rust form of `MatchDecorator`'s config and of `computeVisibleRanges`' threshold, at S5. Then the replay of any fixture whose margin or replaced range holds non-ASCII text. Nothing of S4.
- **Raised by.** The consultant, at Q158's call, 2026-12-26.

## Q160. A key binding named `_any`, or a chord whose first stroke is `_any`, reaches the slot cm6 keeps for `any` bindings, and what it does there depends on the order of the bindings
- **Found.**
  - The compiled keymap of a scope is one object keyed by normalized key name (`mirrors/cm6/view/src/keymap.ts:157`, `:170`). Its `any` slot is the property `_any` (`:116-118`, `:199-201`), and `normalizeKeyName` leaves the name `_any` as it is (`:81-100`).
  - `buildKeymap` makes a prefix entry only when `scopeObj[prefix]` is absent (`:175`), and a full entry only when `scopeObj[full]` is absent, with its run list copied from `scopeObj._any`'s (`:187-190`).
  - `runHandlers` runs `scopeObj._any` for every key that no lookup handled (`:268`).
  - Fixtures of `view.buildKeymap.B10`:
    - F0246: the only binding is `{key: "_any"}`, and its command runs for q and for Enter.
    - F0244: an `any` binding, then `"_any x"`. q and x each run `any`, and the chord never runs.
    - F0245: `"_any x"`, then an `any` binding. q and x are each swallowed as a pending prefix, `any` is never called, and the chord never runs.
  - T8's mutant 196 of `raw/extension-mutants.jsonl` (`:175 if T`) is killed only through this collision (F0244).
- **Open because.** cm6's code fixes the result for each order, and the fixtures record it. But neither the code nor its comment at `keymap.ts:116-117`, the `KeyBinding` documentation (`:9-75`) or `CHANGELOG.md` says whether `_any` is a reserved key name or a collision, and no decision covers key names. A port that keeps `any` bindings apart from key names gives none of the three results above.
- **Bears on it.**
  - The slot's name sits in the key names' namespace because the compiled keymap is a null-prototype JavaScript object used as a map (`:157`, `:170`, `:200`). That is a deduction from the code's structure. The `CHANGELOG.md` entry that added `any` (`mirrors/cm6/view/CHANGELOG.md:1536`) says nothing of the slot's name.
  - It shows in the keydown result, in `preventDefault`, and in which commands run.
  - It reaches only an application that writes key names from data. No real key event is named `_any` (`mirrors/marijn/w3c-keyname/index.js:101-118`), and no mirrored package binds it.
  - Not run: a binding named `_any` after an `any` binding, and `_any` under a `scope`.
- **Blocks.** Nothing of S4. It decides the keymap's port (`view.cm6.182`) before `buildKeymap` is implemented, at S5.
- **Raised by.** The orchestrator, from the S4 survivors run of `extension` (`extension-q4`), 2026-12-26.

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

## Q163. Selection and cursor markers are drawn offset from their text by the width of a border on the scroller
- **Found.**
  - `getBase` (`mirrors/cm6/view/src/layer.ts:85-89`) takes the origin's left as `view.scrollDOM.getBoundingClientRect().left` in a left-to-right editor (the scroller's border-box edge) and `rect.right - scrollDOM.clientWidth * scaleX` in a right-to-left one; `clientWidth` excludes borders and a scrollbar.
  - The layer element is absolutely positioned at left 0, top 0 inside the scroller (`layer.ts:228-229` appends it to `scrollDOM`; base theme `mirrors/cm6/view/src/theme.ts:98-102` `.cm-layer`, `:43-50` `.cm-scroller` position relative), so its origin is the scroller's padding-box corner, inside the border.
  - Fixture `M.base.border.ltr` (F0297, F0298): a scroller with a 7 px left and a 3 px right border, `a?c` with its second character selected; `coordsAtPos` gives left 21 to 29, the marker is `[21, 6, 8, 18]`, and the drawn element's client rect is 28 to 36: 7 px right of the text.
  - Fixture `M.base.border.rtl` (F0299, F0300): the same in a right-to-left editor; `coordsAtPos` gives 579 to 587, the marker is `[569, 6, 8, 18]`, and the drawn element is at 576 to 584: 3 px left of the text.
  - Behaviors `view.getBase.B1`, `view.getBase.B2`; mutant rows 73 and 74 of `raw/layer-mutants.jsonl` (`layer.ts:87` forced either way) are killed by these fixtures.
- **Open because.** cm6's code fixes what is drawn, and the fixtures record it. No code comment or `CHANGELOG.md` entry mentions borders on the scroller (`mirrors/cm6/view/CHANGELOG.md:2453`, 0.17.10, introduced the `clientWidth` term for right-to-left scrollbars). No decision in `.claude/rules/decisions.md` or `docs/decisions/ferrum-view.md` covers it, and D4 (how the core asks a surface for geometry) is open.
- **Bears on it.**
  - Neither formula subtracts a border; that borders on `.cm-scroller` were not considered, the base theme setting none, is a deduction from the code.
  - Observable: in an editor whose theme gives `.cm-scroller` a border, every drawn selection piece and cursor is shifted horizontally from its text, by the left border's width to the right in a left-to-right editor and by the right border's width to the left in a right-to-left one (both fixtures). A border on `.cm-editor` or `.cm-content` does not enter `getBase` (deduction from `layer.ts:86`, not probed).
  - The marker values cm6 returns (`RectangleMarker.forRange`, the markers a client layer receives) carry the offset; a client drawing its own layer with them inherits it.
  - Under D4 a Ferrum surface reports geometry in its own space; whether a border-like inset exists there between the scroller's edge and the layer's origin is not settled by anything read.
  - Not verified: a vertical scrollbar that takes space (the runner's Chromium has overlay scrollbars: `clientWidth` 590 = 600 - 7 - 3), where the right-to-left formula's scrollbar term applies.
- **Blocks.** Nothing in S4 (the fixtures record cm6's values either way); the implementation of `getBase` and the geometry contract (D4), at S5.
- **Raised by.** The spec-auditor of the S4 survivor run of `layer` (its `layer-q10`), 2026-12-26; moved here by the orchestrator.

## Q164. With two touching isolates in an N1 run, `processNeutrals` writes the run's type into the earlier isolate, and the write changes a line's order through W5's read of module state
- **Found.**
  - `processNeutrals` (`mirrors/cm6/view/src/bidi.ts:266-268`): the backward write jumps at `j == fromJ` to the isolate's start and writes `types[--j]` in the same step. When the isolate before ends at that start, its end is written before the next test, its `fromJ` is passed, and every offset down to the run's start is written, the earlier isolate's text included.
  - Fixture F0291 (`oracle/cm6/motion/gen-mut.ts`, case `mut.n1.runOverTwoIsolates`): after `"ששש12345"` LTR, `"x $c d y"` LTR with isolates `[2, 4, RTL, inner [3, 4, LTR]]` and `[5, 6, LTR]` gives the `$` level 2; `"x $cd y"` with `[4, 5, LTR]`, touching the first, gives level 1, as both do in a fresh realm.
  - Behaviors `view.BidiSpan.B30` (corrected by the run), `view.BidiSpan.B22`; mutant row 176 of `raw/motion-mutants.jsonl` (`bidi.ts:267` `?:` F), killed by F0291.
- **Open because.** Decision `view.cm6.044.d3` (Q16, `docs/decisions/ferrum-view.md` "S1 dispositions" item 9) has Ferrum keep the bidi analysis's state between analyses per thread, and `view.imp.009` (`raw/improvements.jsonl`, scheduled for the improvement delta) bounds the W5 read by the segment end; neither names this write, and cm6's code gives no sign that writing inside an isolate is intended (the jump at `:267` exists to skip isolates).
- **Bears on it.**
  - Each isolate's own analysis rewrites the offsets written (`computeCharTypes`, `bidi.ts:150-157`), so the only reader that sees the write is W5's read at an inner isolate's first offset (`bidi.ts:175`), which `view.BidiSpan.B22` records as a read of state left by earlier analyses.
  - Observable: the level of an ET run that ends at an inner isolate's start inside the earlier of two touching isolates, when an earlier analysis in the same realm (per thread in Ferrum) left EN at that offset. For `EditorView.bidiSpans` callers: cursor motion (`cursor.ts:81`, `:89`, `:238`), selection drawing (`layer.ts:171`), hover (`tooltip.ts:684`). Touching isolates arise from `@codemirror/language`'s `bidiIsolates` on adjacent syntax nodes (`mirrors/cm6/language/src/isolate.ts:125-127`; deduction, not run).
  - With `view.imp.009`'s patch the read at `:175` no longer reaches an isolate's offsets, so this write would have no observable effect (deduction from the improvement's `reference`, not run).
  - Why cm6 does it: no comment at `bidi.ts:266-268` explains the write, and the `CHANGELOG.md` entries on isolates (`mirrors/cm6/view/CHANGELOG.md:49`, `:75`, `:933`, `:937`, `:1117`) are about direction resolution and isolate ranges.
- **Blocks.** Nothing in S4 (F0291 records cm6's output either way); the implementation of the backward write and `view.imp.009`'s evaluation.
- **Raised by.** The spec-auditor of the S4 survivor run of `motion`, part 1 (its `motion-q10`), 2026-12-26; moved here by the orchestrator.

## Q165. Whether a `BidiSpan` level below 0 is an input of Ferrum's internal bidi functions is not settled, and one mutant's equivalence rests on it
- **Found.**
  - `moveVisually` (`mirrors/cm6/view/src/bidi.ts:438`) passes `start.bidiLevel ?? -1` to `BidiSpan.find`, which returns at once a span whose `level == level` (`:103`): -1 stands for "no level" because no span the analysis builds has it (levels 0 and up: `:397`, `:401`, `:302`, `:321`, `:347`, `:365`; `trivialOrder` 0, `:407`).
  - Mutant row 311 of `raw/motion-mutants.jsonl` (`:438` `??` L: null passed instead of -1) gives another result only for an order holding a span of level -1, built through `BidiSpan`'s `@internal` constructor (`:78-89`), which the interpreter exposes as `span.make` (`oracle/cm6/motion/interp.ts` header). Fixtures F0087-F0093 build spans of levels 0 to 4 only. The row's `equivalent` is written conditional on this question.
  - F0098 (case `span.find.throw.emptyOrder`) and the run's F0294, F0295 pass orders the analysis never builds (an empty order, another line's order) to the internal functions.
- **Open because.** D12 excludes a negative position, length, count or index; a bidi level is a span's embedding depth, which the rule does not name. D15 exposes `@internal` members in a `__test` module and does not say what values their parameters range over. `design.md` does not exist yet.
- **Bears on it.**
  - No caller of cm6 builds a span of negative level: the constructor is `@internal` (`bidi.ts:77`), and every span reaching a client comes from `computeOrder` or `trivialOrder` (`EditorView.bidiSpans`, `editorview.ts:859`, `:867`).
  - A `SelectionRange`'s bidi level is stored in 3 bits, 0 to 6, 7 meaning none (`mirrors/cm6/state/src/selection.ts:3-5`, `:13`, `:203`), so `start.bidiLevel` is null or 0 to 6.
  - If a level below 0 is outside the domain, the forced side of row 311 gives the same result for every input; if inside, a fixture with a level -1 span kills it, and the replayer must build such a span.
- **Blocks.** The settlement of mutant row 311; the type of `BidiSpan`'s level and of `find`'s level parameter in the design.
- **Raised by.** The spec-auditor of the S4 survivor run of `motion`, part 1 (its `motion-q11`), 2026-12-26; moved here by the orchestrator.

## Q166. An exception thrown by `HoverPlugin`'s pointer handlers reaches no cm6 caller, and one fixture records it through a harness op with no defined counterpart in Ferrum's replayer
- **Found.**
  - Mutant row 324 of `raw/tooltip-mutants.jsonl` (`R` at `mirrors/cm6/view/src/tooltip.ts:728`, the `&&` of `active.length && !this.locked.has(active)`) differs from cm6 only by an exception. With this plugin's field empty, no pending request and another `hoverTooltip`'s tooltip in the shared host, a move outside the host makes the forced side destructure `active[0] || this.pending`, null, at `:729` (a `TypeError`), after every effect of the handler (`lastMove` and the timer, `:725-726`).
  - `HoverPlugin` registers `mousemove` and `mouseleave` with `view.dom.addEventListener` (`:644-645`) and `watchTooltipLeave`'s listener on the tooltip node (`:759`). A throw there reaches the browser's report of uncaught errors (the window's `error` event), not `logException` or `EditorView.exceptionSink`, which the handlers never call (the hover code's only `logException` is the promise rejection at `:712`).
  - The run added the harness op `page.errors` to `oracle/cm6/tooltip/interp.ts` (header, "Ops of the S4 survivor run, part 3"): the constructor name of each error the page reports as uncaught. F0463 (case `P.otherHost`, behavior `view.HoverPlugin.mousemove.B2`) records `pageErrors: []` for cm6; the forced side gives `["TypeError"]`, and `tools/spec_mutants.py --write` reported row 324 killed by F0463, nothing else in that fixture's output differing.
- **Open because.** D13 (`.claude/rules/decisions.md`) makes errors panics, and D8 leaves the entry point of pointer events open; neither says what Ferrum's replayer compares for an error cm6 raises inside an event listener with no caller, nor what replaces the page's uncaught-error report when no browser runs. What the replayer does with an op that is not only `api` is the design's (`docs/workflow/specification.md` §5, op kinds), and `design.md` does not exist yet. The card's survivor rules list no form for a difference only the browser's error report shows.
- **Bears on it.**
  - What F0463 pins for cm6: the handler of a plugin whose field is empty and that has no pending request does nothing on a move, also while another extension's tooltip is shown (`view.HoverPlugin.mousemove.B2`).
  - Under the forced side the handler fails after its effects; in a Rust port the same slip would be a panic inside the pointer handler (D13), which a replayer catching panics could record as the page records the `TypeError` (deduction; no Ferrum code exists).
  - No other fixture of the chunk reads `page.errors`; every other row the run settled is killed by a difference in the field, the calls, the update listener or a thrown API call.
  - No reason for the throw found in cm6: the destructuring relies on the condition at `:728`, which only the mutant breaks.
- **Blocks.** The replay row of `page.errors` (S5, or the implementation stage when the replayer is written) and the comparison of F0463 and F0464; row 324's settlement stands on F0463 meanwhile. How the survivor runs settle such a difference is decided (`docs/decisions/ferrum-view.md` "2026-12-26 · Q166, for the survivor runs"); what stays open is what the replayer compares.
- **Raised by.** The spec-auditor of the S4 survivor run of `tooltip`, part 3 (its `tooltip-q13`), 2026-12-26; moved here by the orchestrator.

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

## Q168. `TilePointer.advance`'s test for a tile a walker refuses to skip reads the method `isComposite` instead of calling it, so the test's non-composite side is never taken
- **Found.**
  - `mirrors/cm6/view/src/tile.ts:561-562` (`TilePointer.advance`): `(!walker || walker.skip(next, 0, next.length) !== false || !next.isComposite)`. `isComposite` is a method (`tile.ts:59` `Tile.isComposite`, `:146` `CompositeTile.isComposite`), so `!next.isComposite` is false for every tile, and a tile whose `skip` returns false is entered (`tile.ts:567-570`) whether it is composite or not.
  - In cm6's own walkers `skip` returns false only for composite tiles: the reuse walker for a composite (`mirrors/cm6/view/src/buildtile.ts:395-397`) and `preserve`'s `skip` at its final else (`buildtile.ts:491-492`), reached by a block wrapper only. T8's row 260 of `raw/render-mutants.jsonl` (`buildtile.ts:484` forced false) is the one run that makes `skip` return false for a leaf (a widget buffer); entering the zero-length leaf then leaves it at once with the state the skip gives (`tile.ts:541-544`), and the row survived on its 43 fixtures.
- **Open because.** No cm6 code comment or `CHANGELOG.md` entry says whether the method reference is meant. With cm6's walkers no input reaches the side the expression appears to guard, so no fixture can tell the written expression from a call. `TilePointer.advance` is `CORE` (`raw/units.jsonl`); its survivor rows are a later part's of this step.
- **Bears on it.**
  - Observable: nothing with cm6's walkers. A Rust port that calls the method (a leaf refused by `skip` passed instead of entered) gives the same result for a zero-length leaf and differs only for a leaf with a length that a walker refuses, which no cm6 walker does (the run's deduction from the two return-false sites).
  - Why it exists: none found (no comment at `tile.ts:561-562`; the condition reads as a guard so that a refused leaf is still passed).
- **Blocks.** Nothing in the specification stage; the implementer's reading of `TilePointer.advance` (S5 and the code step of `tile.ts`).
- **Raised by.** The spec-auditor of the S4 survivor run of `render`, part 3 (its `render-q29`), 2026-12-27; moved here by the orchestrator.

## Q169. The duration `EditorView.setTabFocusMode` takes is a number D12 does not name, so whether NaN, a negative, a fractional or an infinite duration is input Ferrum's types can express is not settled
- **Found.** (item `view.cm6.051`)
  - mirrors/cm6/view/src/editorview.ts:976-977 (EditorView.setTabFocusMode): given a number `to` while the mode is not permanent (tabFocusMode != 0), it stores Date.now() + to in inputState.tabFocusMode, with no check of `to`.
  - mirrors/cm6/view/src/input.ts:151 (InputState.keydown): a Tab is left to the browser when `tabFocusMode > -1 && (!tabFocusMode || Date.now() <= tabFocusMode)`; :153-154 end a timed mode (`tabFocusMode > 0`) at a key other than Escape or a modifier; editorview.ts:973 toggles with `tabFocusMode < 0 ? 0 : -1`.
  - Deductions from those lines (not run): setTabFocusMode(NaN) stores NaN, after which a Tab goes to the handlers (NaN > -1 is false), no key ends the mode (NaN > 0 is false) and a toggle turns it off (NaN < 0 is false, so -1); a negative `to` stores a time in the past, and `to` = -Date.now() stores 0, the permanent mode; `to` = Infinity stores Infinity, a timed mode that never expires and ends at the next key other than Escape or a modifier; a fractional `to` stores a fractional time compared as it is.
  - T8 row 328 of docs/parity/ferrum-view/raw/input-mutants.jsonl (`L` at the inner `&&` of input.ts:151): the forced side gives another result only for tabFocusMode NaN; its equivalent rests on that value being outside Ferrum's input.
- **Open because.** D12 (.claude/rules/decisions.md) excludes by type a position, length, count or index that is negative, fractional, NaN or infinite, and D17 bounds lengths and positions; neither names a duration. D11 (c) makes computing with NaN a deviation class, which needs a deviation recorded for the item, and none is (docs/parity/ferrum-view/raw/decisions.jsonl has no row for view.cm6.051 that I found). The inventory row view.cm6.051 (CORE) says tab-focus mode runs on the runner's clock but not which values its argument takes.
- **Bears on it.**
  - Callers in the mirrors pass no argument or 2000 (mirrors/cm6/commands/src/commands.ts:949 toggleTabFocusMode, :957 temporarilySetTabFocusMode); no mirrored caller passes a negative, fractional, NaN or infinite number.
  - cm6's documentation of setTabFocusMode (editorview.ts:962-970) says a number "temporarily enables the mode until that number of milliseconds have passed or another non-Tab key is pressed"; a negative or NaN number has no stated meaning there.
  - Observable where such a value is passed: whether a Tab is the editor's or the browser's, and whether the next key ends the mode (the deductions in found). The clock the runner gives starts at 1767225600000, so Date.now() + to is positive for every to above -1767225600000.
  - Row 328's forced side differs from cm6 only for NaN: if NaN is input Ferrum's types can express, the row needs a case instead of its equivalent.
- **Blocks.** The equivalent of T8 row 328 (S4 survivors, input part 1) rests on the answer; the S5 signature of setTabFocusMode (view.cm6.051) and its conformance fixtures.
- **Raised by.** The spec-auditor of the S4 survivor run of `input`, part 1 (its `input-q31`), 2026-12-27; moved here by the orchestrator.

## Q170. A press on an editor that cannot take the focus removes another element's focus when the editor's root is the document, and leaves it when the root is a shadow root and the focused element is outside it
- **Found.** (item `view.cm6.064`)
  - mirrors/cm6/view/src/input.ts:629-633 (handlers.mousedown): after focusPreventScroll(view.contentDOM), `let active = view.root.activeElement; if (active && !active.contains(view.contentDOM)) (active as HTMLElement).blur()`.
  - F0904 and F0922 (C.focusFails, behavior view.handlers.mousedown.B7): root the document, editable false, an <input> focused: after the press the active element is the body, the view unfocused, a select.pointer transaction at the press.
  - F1093 and F1094 (M.shadowNullActive, behavior view.handlers.mousedown.B7): the same editor mounted with view.createShadow (parent and root an open shadow root), an <input> of the page focused: after the press the shadow root's activeElement is null, the page's active element is still the <input>, a select.pointer transaction at the press, no error.
  - mirrors/cm6/view/CHANGELOG.md:815 (6.26.4): 'Make sure that clicking an unfocusable editor still remove focus from any other focused elements.'
- **Open because.** cm6's code gives both results as recorded; the CHANGELOG entry that introduced the blur states the intent for every unfocusable editor, and a shadow root's activeElement is null whenever the focused element is outside that root (the DOM's retargeting), so the `active &&` guard skips the blur in exactly the case the entry names. The unit's reason (raw/units.jsonl handlers.mousedown: 'blurring another focused DOM element is not ported') and the skeleton note of input.ts:632 leave the blur out of Ferrum, but say nothing about whether the surface contract of D8 carries the intent (another element loses the focus) or cm6's result, which differs by root kind.
- **Bears on it.**
  - The difference exists because of the browser's focus model (a shadow root reports no active element for focus outside it), not because of an editor need: the CHANGELOG entry describes one intent for both cases (deduction from the entry and the code).
  - Observable to a page: which element has the keyboard focus after a click on a read-only or non-editable editor (editable false), and so where the next keys go.
  - Who meets it: editors embedded in web components (EditorView's `root` option, getRoot in mirrors/cm6/view/src/dom.ts); a native surface has no shadow roots, so for Ferrum the question is only which of the two results the D8 surface contract states, if any.
  - Not verified: browsers other than Chromium 156 (the runner's); Firefox's ShadowRoot has no getSelection but has activeElement with the same retargeting (not run).
- **Blocks.** The D8 surface contract of handlers.mousedown's focus handling (what a surface does with another element's focus when the editor cannot take it), at S3's design of the input contract.
- **Raised by.** The spec-auditor of the S4 survivor run of `input`, part 2 (its `input-q32`), 2026-12-27; moved here by the orchestrator.

## Q171. Which numbers a surface's geometry answers can carry is not settled before D4, and survivor rows at guards on measured values rest on it
- **Found.**
  - `raw/heights-mutants.jsonl` holds `survived` rows not yet settled at guards that read measured values: `mirrors/cm6/view/src/viewstate.ts:279` (`if (domRect.width && domRect.height)`, `ViewState.measure`), `:281` (`scaleX > .005`), `:338` (`lineHeight > 0`), `:346-347` (the signs of `dTop` and `dBottom`), and `mirrors/cm6/view/src/heightmap.ts:464-465`, `:473` (`HeightMapGap.updateHeight`, where -1 and -2 are sentinels beside measured heights).
  - `view.TextTile.coordsIn.render.B6` (the high row escape of 2026-12-27, made by S2 `render` (a) part 3, 43297966) said Chromium's one-character ranges never give a zero-width rectangle, so `tile.ts:424`'s replacement changed no value; a soft hyphen at a soft wrap gives one (F1048, F1049, F1052, F1053).
  - Row 97 of `raw/view-mutants.jsonl` (`dom.ts:228`) settles its `equivalent` partly on the bounding box's sides being finite.
- **Open because.** D12 excludes a negative, fractional, NaN or infinite position, length, count or index, and names no geometry number (a size, a height, a scale, a coordinate). D4, the layout contract, is decided at S5. The method review after `input` part 2 (`docs/decisions/method.md`, 2026-12-27) settled for the survivor runs that a size or height of 0, a scale other than 1 and a negative coordinate are answers a surface can give; it left negative, NaN and infinite sizes, heights and scales to D4.
- **Bears on it.**
  - In Ferrum these numbers are a surface's answers, computed by its text system (GPUI's, `cosmic-text`), not a browser's layout. cm6's code compares them, and every comparison with NaN is false, so a NaN height takes the branch a comparison's false side gives (deduction from the lines above).
  - A browser's layout gives finite numbers and boxes of non-negative size (deduction; not verified against CSSOM for every reader cm6 calls).
  - Observable where such a value is given: which lines the height map measures, the scale the view applies, whether a measure is skipped.
- **Blocks.** The `equivalent` of any survivor row of `heights` or of `input`'s later parts that rests on it (the card's "Survivors: every run" names Q171); row 97 of `raw/view-mutants.jsonl` if NaN or an infinite side is admitted; D4's types at S5.
- **Raised by.** The consultant, at the method review after `input` part 2, 2026-12-27.

## Q183. Which branch of the composition end Ferrum's `android` platform takes on the DOM path is pinned only for Chrome
- **Found.** `compositionEnd.observers.compositionend` (`mirrors/cm6/view/src/input.ts:926`, disposed CORE) branches at `input.ts:934` on `browser.chrome && browser.android` (a delayed flush, "Android ... will often fire a bunch of contradictory changes in a row at end of composition"); `browser.chrome` is disposed `DROP`. The runner's `android` page is Chrome (`tools/cm6/browser.ts:67`), so the fixtures pin only the Chrome-on-Android branch. Found by the S4 second sample's `DROP`-rows run on `input` (agent-a995e0d4c93d80a71), at its settling of `raw/input-mutants.jsonl` row 776.
- **Open because.** Row 776's `equivalent` holds today because `input-skeleton.jsonl` places this branch on the DOM composition path, which is not ported, and Ferrum's platform answer names five system flags, none of them a browser engine (`browser.ts:14`, CONTRACT). Q103 holds open whether the DOM path's end behaviors come into Ferrum; its text names the Chrome version only where an EditContext is used (`domobserver.ts:87-92`). Neither says which branch an Android surface that is not Chrome takes.
- **Bears on it.** If Q103 brings the DOM path's end into Ferrum, its `android` platform reaches a branch whose condition reads an engine Ferrum does not model: the delayed flush is cm6's answer to Chrome on Android's event bursts (the code comment), and a surface on Android with another text system may send other bursts or none. Observable: when the document change of a finished composition is applied (at once, or after the delay). Not verified: what a non-Chrome Android browser does under cm6.
- **Blocks.** Nothing now; the answer to Q103, if it ports the DOM path's end.
- **Raised by.** The orchestrator, 2026-12-30, from the `DROP`-rows run's report (Q103's open text, `raw/input-mutants.jsonl` row 776).

## Q184. A dialog input whose attribute map has the key nodeType draws no dialog and leaves its result pending
- **Found.**
  - mirrors/marijn/crelt/index.js:5 (crelt) takes its second argument as attributes only when `next.nodeType == null`; otherwise :13 and :21-22 (add) append it as a child, and appendChild rejects a plain object with `TypeError: Failed to execute 'appendChild' on 'Node': parameter 1 is not of type 'Node'.`
  - mirrors/cm6/view/src/dialog.ts:97 (createDialog) passes config.input to crelt as is: `elt("input", config.input)`
  - Fixture F0272 (docs/parity/ferrum-view/fixtures/gutter.jsonl, case D.input.nodeType): showDialog(view, {label: "N", input: {nodeType: "x", value: "v"}}) throws nothing to its caller, the exception sink receives the TypeError, no panel is drawn and the result is still pending after the page is idle; behaviors view.createDialog.B2, view.createDialog.B9; throws row of raw/throws.jsonl for crelt/index.js:5
  - Verifier note raw/verify-drawn-2.jsonl:67
- **Open because.** cm6's code gives this result for any attribute map with that key, and nothing in dialog.ts or crelt names the case; DialogConfig.input is typed `{[attr: string]: string}` (mirrors/cm6/view/src/dialog.ts:17-19), so Ferrum's string-to-string map expresses the input (D12). D13 has Ferrum fail where cm6 fails, and D16 covers a result cm6's own types or documentation show to be a limitation; neither says whether a failure that comes from a dependency's duck test rather than from the view's own code is one Ferrum reproduces. No decision in docs/decisions/ferrum-view.md names crelt.
- **Bears on it.**
  - Why cm6 does it: crelt's argument convention (an object that is not a node is attributes) is a JavaScript duck test, a limit of the stack, not an editor need; no comment or CHANGELOG entry of view or crelt mentions nodeType (searched mirrors/cm6/view/CHANGELOG.md, mirrors/marijn/crelt).
  - Observable: no dialog where an attribute map without that key draws one; the exception sink receives a TypeError; the result promise never resolves, so a caller awaiting it (goto-line.ts:28, rename.ts:39) waits forever.
  - For whom: no mirrored caller passes nodeType (goto-line.ts:24 passes type, name, value; rename.ts:34 passes name, value), so the case reaches only a client that names an attribute nodeType; `nodeType` is no HTML attribute of <input>, so setting it as an attribute would add an unknown attribute.
  - Any value other than null or undefined triggers it, the empty string included (deduction from index.js:5: `"" == null` is false); not run.
- **Blocks.** The text of view.createDialog.B2 and the throws row's place in Ferrum's error contract at S5 (the replay of F0272).
- **Raised by.** spec-auditor, second sample fix run of gutter, 2026-12-30 (chunk question gutter-q5, item view.cm6.317).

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

## Q186. A custom tooltip container built during a theme change keeps the theme classes of that moment when the theme later returns to the classes the plugin recorded before.
- **Found.**
  - mirrors/cm6/view/src/tooltip.ts:226-233 (tooltipPlugin.update): a changed parent rebuilds the container through createContainer, which writes view.themeClasses on it (tooltip.ts:193), and takes the `if` branch, so the `else if` that records the classes (this.classes, :232-233) does not run in that update.
  - Fixture F0499 (K.containerStale, docs/parity/ferrum-view/oracle/cm6/tooltip/gen-fix-s2.ts): one transaction moves the tooltips to a second parent and turns the theme dark; a second brings back the same light theme extension: the editor's class is "cm-editor ͼ1 ͼ2 ͼ5" and the second container's "ͼ1 ͼ3 ͼ6" (the dark classes), while the tooltip node sits in that container.
  - Behavior view.tooltipPlugin.update.B5 states it; row 85 of docs/parity/ferrum-view/raw/tooltip-mutants.jsonl is killed by F0499.
- **Open because.** cm6's code has no comment on the record; mirrors/cm6/view/CHANGELOG.md has no entry on the container's classes after a parent change; nothing in cm6's tests (mirrors/cm6/view/test/) changes the parent and the theme together. The `parent` configuration is DROP (docs/decisions/ferrum-view.md, S1 dispositions (3) point 3; inventory view.cm6.236), which settles Ferrum's port, but not whether the stale classes are cm6's intent.
- **Bears on it.**
  - The mechanism exists because of the browser: the container sits outside the editor element and carries the theme classes so that the theme's CSS rules (scoped by those classes) reach the tooltips (deduction from tooltip.ts:193 and :232-233 and the scoped rules of mirrors/cm6/view/src/theme.ts).
  - Observable in cm6 only with tooltips({parent}) and a parent and a theme changed in one transaction, then the theme returned to the classes recorded before: the tooltips in that container are styled by the theme that is no longer active (a dark background on a light editor), until another theme change differs from the record.
  - No mirrored package calls tooltips() (row view.cm6.236 used_by_note), so no consumer reaches it; with `parent` DROP no Ferrum output depends on it (deduction from the disposition).
- **Blocks.** Nothing in S4; the consultant's reading of whether the record is a cm6 defect to note for the `parent` configuration's DROP.
- **Raised by.** spec-auditor, tooltip second sample fix run (S4), 2026-12-30 (chunk question tooltip-q14, item view.cm6.217).

## Q187. A z-index a client writes on a layer's container lasts until the next change of layerOrder, which cm6 then overwrites (new facts for Q63).
- **Found.**
  - mirrors/cm6/view/src/layer.ts:234, :236 (LayerView.constructor): setOrder writes the container's z-index before mount receives the container.
  - mirrors/cm6/view/src/layer.ts:240-241 (LayerView.update): setOrder runs again only when update.startState.facet(layerOrder) != update.state.facet(layerOrder); layerOrder keeps its identity while its configs compare equal (mirrors/cm6/state/src/facet.ts:73, sameArray).
  - Fixture F0319 (docs/parity/ferrum-view/oracle/cm6/layer/gen-fix-s2.ts, case fix2.order.clientZIndex): a mount that writes z-index 7 keeps 7 through a document change, a selection change and an empty transaction; a reconfiguration adding two layers before it writes 148, removing them 150. Behavior view.LayerView.update.B1; mutant row 203 of raw/layer-mutants.jsonl (layer.ts:240 forced true) killed by F0319.
  - Q63 (docs/parity/ferrum-view/questions.md) covers children a client adds to the container; cursorLayer writes the container's animation style (mirrors/cm6/view/src/draw-selection.ts:89, :94-96, :101), not its z-index.
- **Open because.** Q63 and Q29 leave open what a client may do with a layer's container in Ferrum and name its children, not its style; no decision in .claude/rules/decisions.md or docs/decisions/ferrum-view.md says whether the container's stacking order is a client-writable value.
- **Bears on it.**
  - What is observable in cm6: the client's z-index decides the layer's stacking until some later reconfiguration changes the set or order of layers, at which point cm6's (above ? 150 : -1) - index replaces it without telling the client.
  - Why cm6 does it: none found (no comment or CHANGELOG.md entry); that the skip saves a style write per update, and that the client's value surviving is a consequence rather than a stated feature, are deductions from the structure of LayerView.update.
  - No package in mirrors/cm6 writes a layer container's z-index (grep of zIndex in mirrors/cm6/*/src finds only layer.ts:255 for layers).
  - If Ferrum gives clients no handle on the container, F0319's mount has no Ferrum form and the mutant's difference is not reachable; if it does, the replayer must reproduce the client's value surviving until layerOrder changes.
- **Blocks.** The Rust form of LayerConfig.mount and update at S5 (with Q63, Q29), and how S5 replays F0319.
- **Raised by.** spec-auditor, second sample fix run of decoration, layer and motion, 2026-12-30 (chunk question layer-q11, item view.cm6.196).

## Q189. The view chunk's interpreter has no op that gives a state a selection of several ranges, an inline widget, or a line separator, so the view combination generator draws none of them
- **Found.**
  - docs/parity/ferrum-view/cards/spec-auditor.md "Combination generators: every run" lists, among the features a program draws, selections of one and of several ranges, decorations and widgets, and the line separators.
  - docs/parity/ferrum-view/oracle/cm6/view/interp.ts: the only ops that make a selection are view.create's and state.create's `selection` (data {anchor, head?}, one range), view.dispatch's and state.update's specs as data (selection {anchor, head?}, one range) and selection.cursor (EditorSelection.create of one cursor); no op installs EditorState.allowMultipleSelections. The decorations the interpreter builds are marks, block widgets (BlockW, block: true), replaces without a widget (ext.decoSet, ext.decoField) and line decorations (ext.lineDirection, ext.decoField); no op builds an inline widget (Decoration.widget without block, or Decoration.replace with a widget). No op installs EditorState.lineSeparator.
  - mirrors/cm6/view/src/editorview.ts:312-315 (EditorView.update): a transaction with scrollIntoView makes the scroll target from tr.state.selection.main (its head and anchor), the range at the selection's main index, which is not the first range when the selection has several ranges and a main index other than 0.
  - grep of mirrors/cm6/view/src/editorview.ts, dom.ts and index.ts finds no read of EditorState.lineSeparator or allowMultipleSelections, and no read of an inline widget: coordsAtPos, posAtCoords, lineBlockAt and the rest delegate to docView and viewState (the render and heights chunks), whose interpreters build those features.
  - docs/parity/ferrum-view/oracle/cm6/view/gen-combo.ts (F0414-F0613): every selection drawn has one range; documents use cm6's default splitting of "\n", "\r\n" and "\r"; decorations are marks, replaced ranges without a widget, block widgets and line decorations.
- **Open because.** The card lets this run add only the op that holds decorations in a StateField mapped through changes (Q188: ext.decoField was added) and says every other op the interpreter lacks is a question. Neither the specification rows of the chunk nor the decisions in force say whether the chunk's combinations must cross these features with the units of editorview.ts.
- **Bears on it.**
  - Of the three, only the main range of a multi-range selection reaches a unit of the chunk's scope directly (editorview.ts:312-315, the cursor-scroll target of a transaction with scrollIntoView); a test of it would need a selection whose main index is not 0, so that main differs from ranges[0].
  - Line separators and inline widgets reach the chunk's units only through the document and the doc view they pass to (deduction from the grep: editorview.ts reads neither); the render, motion and input chunks' interpreters build them (input/gen-combo.ts draws ext.lineSeparator, ext.allowMultiple and ext.widgets), so the pairs these features form with editorview.ts's own branches (a crashing plugin, a destroyed view, the measure loop) are crossed in no fixture of any chunk (not verified across every chunk's fixtures).
  - Adding the ops would leave every earlier fixture of the chunk as it is (they are new ops; no existing op changes).
- **Blocks.** Nothing of the view combination generator's run: its fixtures are written without these features. A later run that is to cross them with the view chunk's units waits on it.
- **Raised by.** spec-auditor (view combination generator), 2026-12-30 (chunk question view-q16, item none).

## Q190. The decoration chunk's interpreter has no op that reads the value a StateField holds, so the combination fixtures show the mapped decoration set of ext.decorationsField only through a separate set.map of the same changes and through the DOM
- **Found.**
  - docs/parity/ferrum-view/oracle/cm6/decoration/interp.ts: ext.decorationsField builds a StateField whose update is s.map(tr.changes) and provides it to EditorView.decorations; no op of the header reads a field's value (state.field) or the sources of EditorView.decorations as the view holds them.
  - docs/parity/ferrum-view/oracle/cm6/decoration/gen-combo.ts (header, "Decorations that follow the document"): each program keeps the field's starting set in a variable `shadow` and replaces it after each dispatched change by set.map {of: shadow, changes, length} (ChangeSet.of(changes, length), interp.ts set.map), with the changes the program dispatched and the document's length before them, and records set.list of it after each action (F0409 to F0608, record key `shadow`).
  - The field's update receives tr.changes, which EditorState.changes builds with the state's lineSeparator (mirrors/cm6/state/src/state.ts:176-178 (EditorState.changes): ChangeSet.of(spec, length, lineSep)); interp.ts set.map calls ChangeSet.of(changes, length) without it. The programs set lineSeparator only to "\r\n", and every inserted text the generator draws ("x", "", " ", "\t", "\n", "p\r\nq", "a\rb", "\u2028", U+1F600, "é", "\u0000", "  \n", U+05D0) has the same length split by "\r\n" as by the default /\r\n?|\n/ (deduction from the split rule, not run as a separate probe).
  - The generator's P1 count (view.Decoration^replace.B3's pair: F0468 F0477 F0483 F0508 F0532 F0553 F0585 F0596 F0603) reads the starting set from `init.shadow` and the removal of the replace from the action's `shadow`; the DOM read (`drawn`, view.query of class "rw") shows the field's set as the view draws it.
- **Open because.** The card (docs/parity/ferrum-view/cards/spec-auditor.md "Combination generators: every run") lets a run add only the op that holds the set in a mapped StateField (present: ext.decorationsField) and makes any other missing op a question; the specification rows say nothing about how a replayer observes a field's value, and nothing settles whether a value recorded through set.map stands for what the view's field held.
- **Bears on it.**
  - A replayer that runs these programs computes `shadow` through Ferrum's RangeSet map of a ChangeSet built from the recorded changes and length, not through the view: a defect in how Ferrum's view or state maps a field's decorations on a transaction shows only in the DOM reads (`drawn`, `coords`), not in `shadow`.
  - For a lineSeparator other than "\r\n" with inserted text holding "\r\n", ChangeSet.of with and without the separator give different inserted lengths ("\r\n".split("\n") has two parts), so a later generator that draws such a separator could record a `shadow` that differs from the field; none of F0409 to F0608 draws one.
  - The pair P1 depends on the RangeSet chunk layout, which no op shows (set.list iterates every layer merged); the generator computes the layering from set.list's order with RangeSetBuilder.addInner's rule (mirrors/cm6/state/src/rangeset.ts:524-528), which equals the built layering unless two ranges share from and startSide (deduction; not verified against the set's layers).
- **Blocks.** Nothing of the generator's run; the reading of `shadow` in F0409 to F0608 by the crate's replayer and by any check that treats it as the field's value (S5 tests).
- **Raised by.** spec-auditor (S4 decoration combination generator), 2026-12-30 (chunk question decoration-q11, item none).

## Q191. The extension chunk's interpreter has no op that gives a state or a transaction a selection of several ranges, so the extension combination generator draws only one-range selections
- **Found.**
  - docs/parity/ferrum-view/cards/spec-auditor.md "Combination generators: every run" lists selections of one and of several ranges among the features a program draws.
  - docs/parity/ferrum-view/oracle/cm6/extension/interp.ts: the only ops that set a selection are view.dispatch and state.update, whose specs given as data reach cm6 as they are, `selection` as {anchor, head?} (header, "Arguments"); no op builds an EditorSelection of several ranges, and ext.facet's list (FACETS) has no EditorState.allowMultipleSelections, without which cm6 keeps the main range only.
  - mirrors/cm6/view/src/editorview.ts:311-315 (EditorView.update): a transaction with scrollIntoView makes the ScrollTarget (mirrors/cm6/view/src/extension.ts:51, ScrollTarget.constructor) from tr.state.selection.main, so which range is main and its direction decide the target's range and assoc; mirrors/cm6/view/src/extension.ts:515 (ViewUpdate.selectionSet) reads tr.selection.
  - docs/parity/ferrum-view/oracle/cm6/extension/gen-combo.ts (header, the action select) draws one-range selections only; fixtures F0252 to F0451.
- **Open because.** The card lets a combination run add only the op of decorations that follow the document (Q188) and fix defects; any other missing op is a question. No decision in force names an op for several ranges in this chunk.
- **Bears on it.**
  - In cm6 the scroll target of a transaction with scrollIntoView is the main range alone (editorview.ts:311-315); with several ranges the main index and its anchor-head order decide it, a crossing no fixture of the chunk has.
  - The same lack in the view chunk is view-q16 (Q189); the input and decoration chunks' interpreters have such ops (input: selection.make; decoration: ext.multipleSelections), so the lack is this interpreter's, not the runner's.
  - Deduction: the keymap units (mirrors/cm6/view/src/keymap.ts:217 runHandlers) do not read the selection; the units of this chunk that do are the scroll target made in EditorView.update and ViewUpdate.selectionSet.
- **Blocks.** Nothing of S4 waits on it: the generator's fixtures are written without several ranges; a combination of several ranges with this chunk's units waits on the answer.
- **Raised by.** spec-auditor (extension combination generator, S4 combinations rollout), 2026-12-30 (chunk question extension-q5, item view.cm6.120).

## Q192. The extension chunk's interpreter has no op that installs EditorState.lineSeparator, so the extension combination generator draws documents split by cm6's default separators only
- **Found.**
  - docs/parity/ferrum-view/cards/spec-auditor.md "Combination generators: every run" lists the line separators among the features a program draws.
  - docs/parity/ferrum-view/oracle/cm6/extension/interp.ts: ext.facet accepts the facets of its FACETS list only (decorations, outerDecorations, atomicRanges, bidiIsolatedRanges, scrollMargins, coveredMargins, exceptionSink, updateListener, scrollHandler, perLineTextDirection); no op installs EditorState.lineSeparator.
  - docs/parity/ferrum-view/oracle/cm6/extension/gen-combo.ts (header, the separator) writes "\n", "\r\n" or a lone "\r" between lines and in inserted text, which cm6's default splitting reads as one break of one position each; fixtures F0252 to F0451.
- **Open because.** The card lets a combination run add only the op of decorations that follow the document (Q188) and fix defects; any other missing op is a question. No decision in force names a separator op for this chunk.
- **Bears on it.**
  - Deduction from the code: no unit of mirrors/cm6/view/src/extension.ts, keymap.ts or browser.ts reads EditorState.lineSeparator itself; the positions they receive (ScrollTarget.map through a transaction's changes, extension.ts:66; ViewUpdate.changes and changedRanges, extension.ts:456; a plugin's docViewUpdate) are measured on documents the state splits, so a separator changes them only through the state.
  - With EditorState.lineSeparator "\r\n", a lone "\n" or "\r" in inserted text is no break: the state splits text on the facet's value in place of DefaultSplit (mirrors/cm6/state/src/state.ts:178 EditorState.changes, :185 EditorState.toText, :246 EditorState.create), so the inserted lengths the update listeners record differ from the default's: a crossing no fixture of this chunk has.
  - The same lack in the view chunk is view-q16 (Q189); the input and decoration chunks' interpreters have the op (ext.lineSeparator).
- **Blocks.** Nothing of S4 waits on it: the generator's fixtures are written with cm6's default splitting; a combination of a custom separator with this chunk's units waits on the answer.
- **Raised by.** spec-auditor (extension combination generator, S4 combinations rollout), 2026-12-30 (chunk question extension-q6, item none).

## Q193. A program with a between op can give a different output from one run of the browser runner to the next, so a combination generator that draws real key events or idle points does not regenerate byte for byte
- **Found.**
  - A version of docs/parity/ferrum-view/oracle/cm6/extension/gen-combo.ts that drew real key events (input.key with text "", each after an idle point input.mouse mouseMoved at 790, 590) and two idle points after each focus or blur, run four times with COMBO_OUT into the run's .scratch directory on 2026-12-30: outputs of 6 of the 200 programs differed between runs (ids F0266, F0287, F0299, F0320, F0329, F0386 at seed 20261250); with one more idle point right after view.create, 16 of 200 differed (among them F0283, F0292, F0294, F0314, F0434).
  - What differed: a plugin's update count (plugin.define's n) and an update listener's entries after a later clock.advance (an extra update in one run: F0266 has one more ["L0", ...] entry after "act 4 advance"), and, in F0434, whether the editor's keydown handler ran on a real key (one run's log has ["sink", {error: "Error", message: "Unrecognized modifier name: Hyper"}] after "act 0 key", the other's has none).
  - Seven of those programs run 20 times each on one page set (a probe of the run's .scratch directory, not committed) gave one output each: the difference did not reproduce in isolation.
  - The version that draws no between op (the committed gen-combo.ts: focus and blur inside a `try` followed by 20 ms of clock, no input.key, no idle point) gave four identical files in four runs.
  - tools/cm6/browser.ts:257: after a between op the runner waits two MessageChannel turns of the real clock before the next step; tools/cm6/page.ts `serve` evaluates a program as a generator that yields only at between ops, so everything else a program does runs in one task.
- **Open because.** cm6's code does not decide how the runner settles the page; the card and docs/parity/ferrum-view/plan.md "The browser" say a program's output depends on its own program alone (property 9) and that the runner lets the page settle after a between op, and spec_check compares a regenerated chunk byte for byte (tools/spec_check.py:786); nothing in force says what a generator does about a between op whose effect depends on when the browser renders.
- **Bears on it.**
  - Deduction, not verified per program: cm6 registers callbacks the browser delivers at its rendering steps, in real time: DOMObserver's ResizeObserver (mirrors/cm6/view/src/domobserver.ts:111-113, which calls onResize only when the runner's clock is more than 75 ms past the last update, and onResize sets a 50 ms timer that requests a measure, :154-159) and its two IntersectionObservers (:121-133, which may call view.measure through onScrollChanged, :139-142). A settle of two task turns may or may not contain a rendering step, so the clock time at which such a callback runs, and whether a later clock.advance runs an extra measure, can differ between runs; a program with no between op never yields, so such callbacks run only after its output is taken.
  - The chunk's earlier fixtures with real keys (docs/parity/ferrum-view/oracle/cm6/extension/gen.ts, case domKeydown, K14) regenerated identical in the runs of this chunk's spec_check (a fact of the runs; how often they could differ is not measured).
  - Other chunks' combination generators draw between ops (docs/parity/ferrum-view/oracle/cm6/input/gen-combo.ts: idle points after focus and after a file drop; docs/parity/ferrum-view/oracle/cm6/view/gen-combo.ts: page.resize and idle points, per its header), so the same variance may reach their byte-for-byte regeneration; not checked by this run.
  - Consequence for this chunk: the extension combination generator crosses keymap.ts's runHandlers through runScopeHandlers (keymap.run) only; the editor's own keydown handler (mirrors/cm6/view/src/keymap.ts:120 handleKeyEvents) with a real KeyboardEvent is not crossed with the other drawn features.
- **Blocks.** Nothing of this run: the committed generator draws no between op. A combination generator that needs real input events (a key, a mouse point, a resize) in its programs waits on the answer.
- **Raised by.** spec-auditor (extension combination generator, S4 combinations rollout), 2026-12-30 (chunk question extension-q7, item none).

## Q194. The layer interpreter has no op for a mark or line decoration carrying a class whose set follows the document, so a combination program cannot cross a line given a larger font by a class with a change of the document
- **Found.**
  - docs/parity/ferrum-view/oracle/cm6/layer/interp.ts:386-388 (decoration.widget, decoration.replace, deco.range): the only decorations a program builds are widgets and replaced ranges; no op calls Decoration.mark (mirrors/cm6/view/src/decoration.ts:231) or Decoration.line (mirrors/cm6/view/src/decoration.ts:262)
  - docs/parity/ferrum-view/oracle/cm6/layer/interp.ts:372 (toggle.make): the one op that installs a mark of a class keeps it in a StateField whose update rebuilds the set from the effect and otherwise returns it unchanged, not mapped through the transaction's changes
  - docs/parity/ferrum-view/oracle/cm6/layer/gen-combo.ts (header, 'a toggle' and 'the actions'): a program that draws the toggle draws no action that changes the document, and the larger font of a line is otherwise given by a theme on '.cm-line:nth-child(k)', which targets the k-th child element of the content (a block widget's element counts among them), not a line class
- **Open because.** The card (docs/parity/ferrum-view/cards/spec-auditor.md 'Combination generators: every run') lists 'a theme giving a line class a larger font size' among the draws, and allows adding only the op that holds decorations in a StateField mapped through changes; it makes every other missing op a question. ext.decorationsField (added by this run) maps what deco.range builds, but no op builds a mark or line decoration to put in it.
- **Bears on it.**
  - rectanglesForRange (mirrors/cm6/view/src/layer.ts:102) and RectangleMarker.forRange (layer.ts:73) read coordsAtPos and the line blocks' heights, which a mark or line of larger font changes; the fixtures F0320-F0519 cross a larger font with document changes only through the nth-child theme, whose element moves with the DOM's children rather than with a line of the document (deduction from the selector's meaning, not run against a line class)
  - the toggle's mark (toggle.make) is crossed with selections, scrolls, reconfigurations and measures but never with a change of the document in F0320-F0519
  - the view chunk's interpreter has such an op (docs/parity/ferrum-view/oracle/cm6/view/interp.ts, ext.decoField with marks and lines), which the layer chunk's programs cannot use (each chunk's programs run their own interpreter)
- **Blocks.** nothing of S4's combinations rollout: the generator runs without it; a later run that crosses a line class with changes in layer programs waits on it
- **Raised by.** spec-auditor (layer combination generator), 2026-12-30 (chunk question layer-q12, item none).

## Q195. On a line whose bidi analysis gives two adjacent spans of one level, from two adjacent isolates of one direction or from an isolate that starts where its enclosing isolate starts, visual motion forward shuttles between the line start and the boundary of the two spans, and EditorView.moveByGroup forward from the line start never returns
- **Found.**
  - docs/parity/ferrum-view/oracle/cm6/motion/probe-combo-isolate-cycle.mts (linux page, each program limited to 5000 ms), cases order.* (computeOrder and moveVisually through bidi.order and bidi.walk): "ßß中ßa" (bidi type L) in an RTL editor with isolates [0,1] ltr and [1,2] ltr (adjacentL), or [0,2] rtl holding [0,1] ltr (nestedL), gives spans [0,1,2] [1,2,2] [2,5,2]; "אבגדה" (type R) in an LTR editor with isolates [0,1] rtl and [1,2] rtl (adjacentR), or [0,2] ltr holding [0,1] rtl (nestedR), gives [0,1,1] [1,2,1] [2,5,1]. In all four, moveVisually forward from cursor(0, -1) returns heads 0, 1, 0, 1, ... (assoc 1, the span's level) for all 8 calls (ended false); backward from cursor(5, 1) it returns 3, 4, 5, 2, 0 and then null (offset 1 is never visited).
  - same probe, cases order.*: BidiSpan.find(order, 1, level, assoc) gives span 0 for assoc 1 and for assoc -1: mirrors/cm6/view/src/bidi.ts:103 (BidiSpan.find) returns the first span holding the index whose level equals the given one before assoc is looked at (bidi.ts:107), so the cursor (1, assoc 1, level of both spans) that moveVisually returns at mirrors/cm6/view/src/bidi.ts:462 is placed back in span [0,1], whose forward side is 0 again (bidi.ts:438, :442-451). The same lookup is the mechanism of Q102 (docs/parity/ferrum-view/questions.md), whose spans are at levels 6 and 7; here no level exceeds 2 and the selection's cap of 6 (mirrors/cm6/state/src/selection.ts:203) is not involved.
  - same probe, cases view.* (the isolates as ext.isolates marks given to EditorView.decorations and EditorView.bidiIsolatedRanges): isolates.of returns the isolates as given (two adjacent ones are not merged: getIsolatedRanges merges a span only into the isolate of the same decoration still open, mirrors/cm6/view/src/extension.ts:313-314), view.bidiSpans the same spans, and view.walk of moveByChar forward from cursor(0, -1) the heads 0, 1, 0, 1, ... for 8 steps (same false); backward from cursor(5, 1) it reaches 0 and then returns the range it was given (same true).
  - same probe, cases view.*.group.forward: EditorView.moveByGroup forward from cursor(0, -1) gives {"timeout": 5000} in all four editors; backward from cursor(5, 1) it returns cursor 0 (assoc -1). The loop is mirrors/cm6/view/src/cursor.ts:83-99 (moveByChar with a `by` predicate): byGroup (cursor.ts:102-109) keeps accepting characters of one category, and the shuttle moves only over word characters, so the loop never meets a category change or a line end.
  - docs/parity/ferrum-view/oracle/cm6/motion/gen-combo.ts run with ORACLE_SEED_SALT=1 (COMBO_OUT outside fixtures/; not a committed fixture): its program F0481 ("\nßß中ßa", RTL editor, perLineTextDirection, isolates [0,3] rtl and [1,2] ltr) gave {"timeout": 60000} at its first action, moveByGroup forward from cursor(0, assoc -1); getIsolatedRanges clips the isolate [0,3] to the second line (from 1), so there it starts where the nested [1,2] starts (the nestedL shape). The committed seed's 200 programs (F0320 to F0519) hold no such line.
  - Q95 (docs/parity/ferrum-view/questions.md) shows a forward cycle of visual motion from another cause (an isolate splitting a left-to-right run in right-to-left text, spans emitted out of visual order); in this question's lines the spans are in the order the bidi algorithm gives (deduction: in nestedL the RTL isolate's content, an inner LTR isolate then an L letter, reads right to left as [0,1] then [1,2], and the isolate precedes [2,5] on the right). Q102 states that every call there returns; here a single call does not.
- **Open because.** cm6's code is the specification and does what it does. The comment at mirrors/cm6/view/src/bidi.ts:412-426 (above moveVisually) accepts that "multiple isolates with the same level next to each other will make some positions unreachable", which the backward walks show (offset 1 skipped); it does not say that the forward motion stops progressing, nor that moveByChar with a predicate does not terminate. mirrors/cm6/view/CHANGELOG.md has no entry on it (its isolate entries, :49, :75, :933, :1117, :1620, are about auto-direction resolution, nested auto isolates, isolates after the first line, the bidiIsolatedRanges facet and highlightSpecialChars). D11 (.claude/rules/decisions.md) makes cm6 the floor; no decision in force (Q95, Q102 are open) names a call of the view that does not return.
- **Bears on it.**
  - Why cm6 does it: none found beyond the comment at bidi.ts:412-426, which names the representation choice (each visible cursor position maps to the lower-level span touching it). Deduction: a defect of the boundary lookup (find at bidi.ts:103 ignores assoc when the level matches), not a limit of cm6's stack.
  - Observable to the person editing: in such a line, the arrow key in the text's forward visual direction (cursorCharLeft in an RTL editor, cursorCharRight in an LTR one, mirrors/cm6/commands/src/commands.ts:39 through moveByChar) shuttles between the line start and the first boundary; cursorGroupForward and selectGroupForward (commands.ts:79, :349 through moveByGroup) and the other callers of moveByChar with a predicate (commands.ts:108, :144, :366) freeze the editor's thread (deduction from the view runs; the commands package itself was not run).
  - Where such lines come from: any EditorView.bidiIsolatedRanges provider; @codemirror/language's bidiIsolates marks each syntax node with an isolate prop by a mark of dir ltr, rtl or auto (mirrors/cm6/language/src/isolate.ts:125-127), so two adjacent isolated nodes of one direction, or nested ones starting at one position, give this shape (deduction: which nodes a grammar isolates is the language's choice, not run). An isolate crossing a line break gives it after clipping (F0481 at ORACLE_SEED_SALT=1).
  - Fixtures: a fixture that records moveByGroup or moveByChar with a predicate on such a line can only be replayed under a time limit (the generator records {"timeout": ms}, tools/cm6/browser.ts property 10); the committed gen-combo.ts fixtures do not reach it.
  - Not verified: whether the browser's own caret motion on such a line differs; whether an inner isolate ending where its outer one ends gives the backward mirror of the cycle (not run).
- **Blocks.** The disposition of view.EditorView.moveByChar and view.EditorView.moveByGroup's behaviors for ferrum-view's design (S5) and whether a fixture of a call that does not return is written for them; S4's combinations rollout does not wait on it.
- **Raised by.** spec-auditor, motion combination generator (S4 combinations rollout), 2026-12-30 (chunk question motion-q12, item view.cm6.029).

## Q196. A destroyed view answers EditorView.coordsAtPos from the tile tree and bidi cache destroy left behind, with null, a JavaScript TypeError, a RangeError or "No tile at position" depending on block wrappers and on the state stored after destroy
- **Found.**
  - EditorView.destroy calls docView.destroy (mirrors/cm6/view/src/editorview.ts:909), which runs destroyDropped over the tile tree (mirrors/cm6/view/src/docview.ts:576-587); Tile.destroy sets parent to null (mirrors/cm6/view/src/tile.ts:82). update and setState on a destroyed view store the state and return (editorview.ts:264-267, :360-363), so the tile tree and this.bidiCache stay those of the state before destroy.
  - With a block wrapper in the tree, DocTile.blockTiles climbs out of the BlockWrapperTile through cur.parent (tile.ts:215), now null, and reads its breakAfter (tile.ts:216): coordsAtPos throws TypeError "Cannot read properties of null (reading 'breakAfter')" at every position, with or without a state change after destroy (page probe docs/parity/ferrum-view/oracle/cm6/render/probe-page-destroyed.ts, cases wrapper and wrapperAll: every position and side, the stack DocTile.blockTiles, DocTile.resolveBlock; fixtures F1115, F1127, F1143, F1154 of docs/parity/ferrum-view/fixtures/render.jsonl among 20 such reads of gen-combo.ts at seed 20261280; F1127 has no change after destroy: a wrapper over 0..0 of "\t\r\n", destroy, coordsAtPos(0, -1)).
  - Without a block wrapper and with no change after destroy, coordsAtPos returns null at each position of the old tree, where the live view gave a rectangle (the same probe, `plain`: documents "ab\ncd", "", "\t\n", "ab", every position, sides -1 and 1; cases mark and rtl, `after`).
  - After a state with other text is stored (a dispatch or setState after destroy), coordsAtPos reads the new state's line (editorview.ts:790) and the bidi order cached for the old line at the same from (editorview.ts:861-864): a position past the old line's spans throws RangeError "Index out of range" (mirrors/cm6/view/src/bidi.ts:111, BidiSpan.find); a position past the old tree's end throws Error "No tile at position <pos>" (tile.ts:259, DocTile.resolveBlock). The same probe, `afterSetState` of the four cases (a setState storing the document followed by "\u05D0xyz\nq"): RangeError at the positions past the old first line, "No tile at position" past the old tree's end where no wrapper is drawn. Fixtures F1079, F1098, F1113, F1203, F1227 (RangeError) and F1181, F1247 (No tile at position 21, 8).
- **Open because.** Q152 of docs/parity/ferrum-view/questions.md asks what a view gives to calls made after destroy and names update, setState and plugin(); it does not name the geometric queries that read the tile tree (coordsAtPos through DocView.coordsAt and DocTile.resolveBlock), whose outcome depends on the tree destroy left and is not decided by the Rust form of destroy alone. The doc comment of destroy says the view "can no longer be used" (editorview.ts:899-902), while mirrors/cm6/view/CHANGELOG.md 0.19.8 (line 2154) says "Make interacting with a destroyed editor view do nothing, rather than crash, to avoid tripping people up with pending timeouts and such": the TypeError and RangeError are crashes of the kind that entry describes, and neither text says whether a query is meant to return a value, null or throw.
- **Bears on it.**
  - Why cm6 does it: none found for the editor. destroy releases the DOM and notifies plugins and leaves the object callable (a JavaScript object stays reachable while referenced, and pending timeouts can still call it: CHANGELOG 0.19.8, line 2154; 6.39.9, line 351, a hover tooltip's timeout after destroy); Tile.destroy's parent = null detaches tiles (deduction from tile.ts:82 and docview.ts:581-587, no comment says why). The guards CHANGELOG 0.19.8 added cover update, setState and measure (editorview.ts:264-267, :360-363, :422), not coordsAtPos (deduction from the code; the 0.19.8 diff was not read).
  - Observable: the TypeError's message is V8's text for a null property read; a replayer of these fixtures in Rust has no such error, so the recorded outputs of the coordsAtPos reads after destroy in F1079, F1098, F1113, F1115, F1127, F1143, F1154, F1181, F1203, F1227, F1247 (and the other gen-combo.ts programs that read coordinates after destroy) carry values Ferrum can reproduce only by matching an engine message or by listing them as excluded.
  - Who calls it: a tooltip's or a plugin's deferred work that measures positions (tooltip.ts reads coordsAtPos in its measure), an application holding the view; the same tree is read by EditorView.coordsForChar, DocView.lineAt and every other caller of DocTile.resolveBlock (deduction, only coordsAtPos was run).
  - Text classes: the RangeError depends on the cached order's span lengths, so it turns on line lengths in UTF-16 units; the run had RTL and astral lines among F1079's (a Hebrew and U+1F600 document).
- **Blocks.** The replay of gen-combo.ts's coordsAtPos reads after destroy (the fixtures named in found) at the fixture replayer's step; the Rust form of EditorView::destroy at S5 (Q152).
- **Raised by.** spec-auditor (render combination generator, S4 combinations rollout), 2026-12-30 (chunk question render-q30, item view.cm6.037).
