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
- **Blocks.** `PanelGroup.syncClasses` (chunk `render`), whose answer is in the D7 draft (`dev/maintainer/drafts/d7-estilo.md`) and binds when the maintainer confirms it; the rest of the panel chunk goes on (`docs/decisions/ferrum-view.md` "S1 dispositions (4)").
- **Raised by.** spec-auditor, 2026-12-19 (as `F5.Q3`, item `view.cm6.313`)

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

## Q29. What content that client code builds as a DOM node becomes in a native view
- **Found.** cm6 lets client code draw content as DOM it builds itself: `WidgetType.toDOM`, `updateDOM`, `coordsAt`, `destroy` (`mirrors/cm6/view/src/decoration.ts:108`, `:124`, `:153`, `:163`), `TooltipView.dom` (`mirrors/cm6/view/src/tooltip.ts:497`), `Panel.dom` (`mirrors/cm6/view/src/panel.ts:34`), `GutterMarker.toDOM` (`mirrors/cm6/view/src/gutter.ts:22`), the dialog's content (`dialog.ts`). The view measures that content (a tooltip's size, `tooltip.ts:268-311`; a widget's height, through the drawn line) and places it.
- **Open because.** D4 (geometry) and the draft of D7 (classes, attributes, themes, the render model's lines, marks and widget places) do not say what the content itself is in Ferrum: a type of the surface, a description the core holds, or something else. The dispositions of S1 (`docs/decisions/ferrum-view.md` "S1 dispositions (3)") keep the models around this content (`CONTRACT`: the core asks its size and gives its position) and leave its form open.
- **Bears on it.** It decides the public API of every widget, tooltip, panel, gutter marker and dialog, which the crates above (`language`'s fold widgets, `autocomplete`'s list, `lint`'s and `search`'s panels) and the first consumer's live preview use; it decides whether a widget can be tested headless (cm6's `webtest-draw-decoration.ts` tests widgets' DOM); and whether one widget draws on two surfaces. Undoing it after implementation breaks every client.
- **Blocks.** The Rust form of `WidgetType`, `TooltipView`, `Panel`, `GutterMarker` and the dialog at S5; nothing in S2, whose fixtures record what cm6 does with the content it measures.
- **Raised by.** The consultant, at S1 dispositions (3), 2026-12-19.


## Q32. A fresh realm per program costs the browser runner about a hundred times the time per program that E232 expected to stay under two
- **Found.** T4 (aef8158) gives property 9 in `tools/cm6/browser.ts` (`Page.one`, `Runner.loadDocument`): every program after a page's first navigates to a new document and evaluates the chunk's bundle again. On T4's trial chunk (one op, `computeOrder`), the time per program was 46.6 ms forward and 42.7 ms reverse over 6 programs, and 38.8 ms over 40, against 0.7, 0.5 and 0.4 ms when all of them share one realm (the T4 row of `docs/progress/ledger.jsonl`). Of a reload, 13.1 ms is navigation (`Page.navigate`, `Page.setDocumentContent`) and 27.0 ms is evaluating the bundle, 596,389 bytes for the view package with no chunk; running a trivial expression takes 0.7 ms (mean of 30 reloads, 2026-12-19). `tools/cm6/patch_probe.ts`, which runs ferrum-state's improved inputs in the page, took 79.8 s.
- **Open because.** E232 (`docs/progress/ledger.jsonl`) expects the time per program to rise by less than a factor of 2, and `docs/decisions/ferrum-view.md` "S2 chunks and figures", **Reopens**, says that a larger rise reopens how the realm is made, not the property. The outputs hold: replaying the trial's fixtures in reverse order changes 0 outputs, and with a shared realm the second program gives `0-3@1 3-5@0`, Q15's state. Nothing in the plan says which cost of a reload may be cut, or what time per program the S2 runs can carry.
- **Bears on it.** A chunk's fixtures are run at least three times by `python3 tools/spec_check.py --chunk`: regeneration, replay, and the coverage run of `NODE_V8_COVERAGE`. At about 40 ms that is about 2 minutes for 1,000 fixtures, the size of one of ferrum-state's larger chunks (7,030 fixtures in all). The (b) runs and the matchers run spec_check before they report, so their wall time grows with it. The tokens of a run do not depend on it. The bundle is sent over the DevTools protocol and compiled again at each reload. Not measured: the time with a chunk's `interp.ts` in the bundle, and what Chromium's code cache or a realm other than a new document (an iframe, a worker, which has no DOM) would cost here.
- **Blocks.** Nothing yet: the pilot's (b) runs can run with the runner as it is. E232 is settled at the pilot review with the real chunks' times.
- **Raised by.** The orchestrator, T4, 2026-12-19.
