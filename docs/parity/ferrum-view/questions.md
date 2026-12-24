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

## Q38. A `CONTRACT` row whose platform code is a unit of another chunk's scope has no unit its chunk's contracts row can name
- **Found.** `input (a)` part 3 (2026-12-21) wrote the contracts rows of `view.cm6.332` (`GutterConfig.domEventHandlers`) and `view.cm6.323` (`LineNumberConfig.domEventHandlers`), both `CONTRACT` rows of `input`, with `units: []`: the unit where their events reach the platform is `SingleGutterView.constructor` (`mirrors/cm6/view/src/gutter.ts:343-355`), in `gutter`'s scope, and `tools/chunk_checks.py` check 5 fails a `units` entry outside the chunk's scope (its report; `tools/chunk_checks.py:277-304`).
- **Open because.** Q37's decision (`docs/decisions/ferrum-view.md` "2026-12-20 · Q37") keys a row by `item_id` and the `units` where the question reaches the platform, requires a row for every `CONTRACT` row of the chunk, and rejects units outside the scope; it does not say what `units` holds when the only such unit is another chunk's. `gutter` is in `PRE_Q37`: its S4 matcher adds a row for each of its units check 5 prints, `SingleGutterView.constructor` among them if it reaches the platform, so the same question may then have one row in each chunk.
- **Bears on it.** S4's matchers read the contracts rows by chunk; the design at S5 builds the contract traits from them. Whether a row with no unit is the same question as the other chunk's row is not checked by any tool (deduction from check 5's code, not run on a defect).
- **Blocks.** Nothing now; S4's matcher of `gutter` and of `input`.
- **Raised by.** The orchestrator, from `input (a)` part 3's account, 2026-12-21.

## Q29. What content that client code builds as a DOM node becomes in a native view
- **Found.** cm6 lets client code draw content as DOM it builds itself: `WidgetType.toDOM`, `updateDOM`, `coordsAt`, `destroy` (`mirrors/cm6/view/src/decoration.ts:108`, `:124`, `:153`, `:163`), `TooltipView.dom` (`mirrors/cm6/view/src/tooltip.ts:497`), `Panel.dom` (`mirrors/cm6/view/src/panel.ts:34`), `GutterMarker.toDOM` (`mirrors/cm6/view/src/gutter.ts:22`), the dialog's content (`dialog.ts`). The view measures that content (a tooltip's size, `tooltip.ts:268-311`; a widget's height, through the drawn line) and places it.
- **Open because.** D4 (geometry) and the draft of D7 (classes, attributes, themes, the render model's lines, marks and widget places) do not say what the content itself is in Ferrum: a type of the surface, a description the core holds, or something else. The dispositions of S1 (`docs/decisions/ferrum-view.md` "S1 dispositions (3)") keep the models around this content (`CONTRACT`: the core asks its size and gives its position) and leave its form open.
- **Bears on it.** It decides the public API of every widget, tooltip, panel, gutter marker and dialog, which the crates above (`language`'s fold widgets, `autocomplete`'s list, `lint`'s and `search`'s panels) and the first consumer's live preview use (its three modes, `docs/foundation/ferrum-foundation.md` §7: in live preview, widgets draw images, tables and embeds, and cm6 keeps a widget whose `eq` holds across a redraw instead of calling `toDOM` again, so that an embed is not rebuilt at each keystroke; the units that decide it are in the render chunk as `CONTRACT`, `docs/decisions/ferrum-view.md` "S1 dispositions (5)"); it decides whether a widget can be tested headless (cm6's `webtest-draw-decoration.ts` tests widgets' DOM); and whether one widget draws on two surfaces. Undoing it after implementation breaks every client.
- **Blocks.** The Rust form of `WidgetType`, `TooltipView`, `Panel`, `GutterMarker` and the dialog at S5; nothing in S2, whose fixtures record what cm6 does with the content it measures.
- **Raised by.** The consultant, at S1 dispositions (3), 2026-12-19.

## Q40. Branches cm6 takes on Android or under a shrunk visual viewport get no golden value, though a page in the runner's browser may reach them
- **Found.**
  - `input` (b) part 3 wrote a `golden_note` with no fixtures on 19 rows of `docs/parity/ferrum-view/raw/input-behaviors.jsonl` that it reports as Android-only: `view.applyDOMChangeInner.B1` to `B4` (the branch under `browser.android`, `mirrors/cm6/view/src/domchange.ts:193`), `view.EditContextManager.handlers.B1` and `constructor.B1` to `B11`, `view.observers.compositionstart.B1`, `view.compositionEnd.B1` and `view.InputState.update.B1`. All of these go through `EditContextManager`, built only when `window.EditContext && browser.android` (`mirrors/cm6/view/src/domobserver.ts:87`). Partly reached rows (`view.DOMObserver.editContext.B1`, `view.EditorView.composing.B1`) keep the Android side in a note. Throws row 4 of `raw/input-throws.jsonl` (`rangeset.ts:527`, reached only from `EditContextManager`'s `textformatupdate`) got a `golden_note` for the same reason.
  - `render` (b) part 4 reports that the true side of `view.DocView.scrollIntoView.render.B6` (`mirrors/cm6/view/src/docview.ts:559-561`: `window.innerHeight - window.visualViewport.height > 1`, the on-screen-keyboard path) runs in no fixture. F0799 and F0828 record the condition false, with innerHeight 600 and visualViewport.height 600. The row has fixtures, so it has no `golden_note`, and its true side has no golden value of any kind.
- **Open because.**
  - `docs/workflow/specification.md` §5 says a DOM behavior "gets `golden_note` only for what no run of the page can produce (an operating system's input method outside the DevTools protocol, a screen reader, a second window)".
  - `docs/parity/ferrum-view/plan.md` "The browser" item 6 has a generator run cm6 "under the operating system an in-scope branch distinguishes (mac, windows, linux)". `tools/cm6/browser.ts:48-55` (`PLATFORMS`, `UA`) offers those three, passed to `Emulation.setUserAgentOverride` (`browser.ts:354`).
  - `tools/cm6/page.ts` has no op that changes the visual viewport.
  - Neither text says whether a platform or a viewport state cm6 branches on, but the runner does not offer, counts as something no run of the page can produce.
- **Bears on it.**
  - **The facts I checked.**
    - `mirrors/cm6/view/src/browser.ts:1` reads `navigator` at module load. On 2026-12-24, the headless Chromium here (`/usr/bin/chromium`, HeadlessChrome/156) gave `typeof window.EditContext` "function" and `typeof window.visualViewport` "object" on a plain page.
  - **Deductions, not run with cm6:**
    - a page whose user agent names Android would make `browser.android` true. With `window.EditContext` present, it would build `EditContextManager`.
    - a DevTools emulation that sets the visual viewport smaller than the window may make `docview.ts:559` true.
    - I did not check which `Emulation` method does that.
  - **What cm6 covers, and the D8 boundary.**
    - These paths are cm6's handling of Android's input (the EditContext manager, the Android branch of `applyDOMChangeInner`) and of an on-screen keyboard that covers part of the window.
    - The behaviors are in scope: the S1 dispositions kept them.
    - How far a DOM input path carries over to native input is D8's question (`docs/decisions/`), which I did not reopen. With a `golden_note`, a row's expected values come from cm6 test assertions (`specification.md` §5). I did not check whether cm6's tests assert these paths.
  - **Who meets it.** S3's test rows for these behaviors, and the conformance verdicts for them. A `golden_note` row without assertions leaves them with no expected value.
- **Blocks.** Nothing in S2: both chunks' checks pass. S3 rows for these behaviors, from S3.
- **Raised by.** The orchestrator, from the reports of `input` (b) part 3 and `render` (b) part 4, 2026-12-24.
