# ferrum-view: design

The Rust design of `ferrum-view`, the port of the platform-independent part of `@codemirror/view` (`docs/workflow/specification.md` §7). Written by the consultant at S5, one section per call of `docs/parity/ferrum-view/plan.md` "S5: the calls"; the record of each choice is in `docs/decisions/ferrum-view.md` under the call's entry. What binds beside this file: `.claude/rules/decisions.md` (every row), `.claude/rules/rust-naming-decisions.md`, the decisions about single items in `docs/parity/ferrum-view/raw/decisions.jsonl`, which this file does not repeat, and `docs/parity/ferrum-state/design.md` where this file names it. Where Ferrum can be better than cm6: `raw/improvements.jsonl`.

## 1. Errors and panics (D13)

D13 (`.claude/rules/decisions.md`) holds for this crate as for `ferrum-state`: a broken precondition panics with cm6's message (`docs/parity/ferrum-state/design.md` §5 gives the form, the `Error` enum and the `# Panics` texts). This section is what D13 leaves to this crate's design: where the view catches a panic, how it reports it, what the view holds after a panic wherever it is caught, and what an entry point of an event does with a panic that escapes it. Record: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 2 (1)".

### 1.1 Where the view catches

Ferrum catches the unwinding panic (`std::panic::catch_unwind`) at each place cm6 catches an exception of code an application supplies, and nowhere else in the view. The places, at the pinned mirror:

| Place | What panics | What follows the catch | Context reported |
|---|---|---|---|
| `PluginInstance.update`, creating (`mirrors/cm6/view/src/extension.ts:235-239`) | a plugin's `create` | the plugin is deactivated: its spec and value are cleared, `plugin()` gives `None` for it | `CodeMirror plugin crashed` |
| `PluginInstance.update`, updating (`extension.ts:243-252`) | a plugin value's `update` | the value's `destroy` is called, a panic of that `destroy` is caught and reported nowhere (`:250`), the plugin is deactivated | `CodeMirror plugin crashed`, with the update's new state |
| `PluginInstance.destroy` (`extension.ts:258-262`) | a plugin value's `destroy` | nothing more | `CodeMirror plugin crashed` |
| `bindHandler` (`mirrors/cm6/view/src/input.ts:290-297`) | a plugin's DOM event handler or observer, the keymap's among them (`view.cm6.182.d1`) | the handler counts as having returned nothing (the event not handled by it) | none |
| `EditorView.update`, update listeners (`mirrors/cm6/view/src/editorview.ts:338-341`) | an update listener | the next listener is called | `update listener` |
| `EditorView.docViewUpdate` (`editorview.ts:410-417`) | a plugin value's `docViewUpdate` | the next plugin's is called | `doc view update listener` |
| `EditorView.measure`, reads (`editorview.ts:466-468`) | a measure request's `read` | its `write` is skipped (`BadMeasure`) | none |
| `EditorView.measure`, writes (`editorview.ts:482-486`) | a measure request's `write` | the next write runs | none |
| `DocView.scrollIntoView` (`mirrors/cm6/view/src/docview.ts:535-536`) | a scroll handler | the next handler, then the default scroll | `scroll handler` |
| the hover tooltip's source (`mirrors/cm6/view/src/tooltip.ts:712`) | an asynchronous hover source that fails | the request ends with no tooltip | `hover tooltip` |

Everything else propagates: a decoration or attribute function, a state field, a filter, a built-in event handler, a command run by one, and an update listener called by `measure` (`editorview.ts:523-524`, `view.cm6.062.d1`). The form of an asynchronous source and of its failure is §8.2's; the context and the consequence are the table's.

### 1.2 How a caught panic is reported

`log_exception(state, exception, context)` is cm6's `logException` (`extension.ts:91-97`), public as in cm6. The exception is the payload `catch_unwind` gives, handed on unchanged, as cm6 hands on the exception object. The first value of the `exception_sink` facet receives it; with none, the view writes `<context>: <message>`, or `<message>` with no context, to standard error, as cm6's `console.error`, where `<message>` is the payload's text when it is a `&str` or a `String`, as std's panic hook reads it (an empty context is none, as cm6's truth test takes it). `window.onerror` has no counterpart: the global report of a panic is the panic hook, which runs at every panic, caught or not, and which belongs to the application; no foundation crate sets it (D6: no global mutable state). The payload's type is §9.4's. The two warnings of the measure loop (`editorview.ts:456-458`), which cm6 gives to `console.warn`, go to standard error too. A member of `__test` replaces the writer: it receives the context and the payload, or a warning's text, before they are made one line, so the replayer writes from them what a program's `console.error`, `console.warn` and `window.onerror` received (§13.2).

### 1.3 What the view holds after a panic

Wherever the panic is caught (at a place of 1.1, at an entry point of 1.4, or by an application that called `dispatch`, `set_state` or a query and caught it), the view is usable, and holds what cm6's view holds after the same throw:
- Ferrum's view code keeps cm6's order of statements at every point a panic can cross (a call of an application's code; a precondition panic of the view or of `ferrum-state`): each field cm6 assigns before that point holds its new value, each it assigns after holds its old one.
- What a cm6 `finally` block does runs while the panic unwinds, through a guard: `update` and `set_state` set the update state back to idle (`editorview.ts:332`, `:381`), `measure` also clears the scheduled measure (`editorview.ts:518-521`). Such a guard only sets fields of the view: it calls no application code and has no panic site (D13).
- A structure the panicking step was rebuilding (the drawn document, the height map, the viewport): where cm6 calls the application's code before it changes the structure, the structure is the one before the step, as in cm6. Where an application's code runs in the middle of an in-place change (a widget's `eq` or estimated height while lines are rebuilt), the port computes the change and stores it once it is whole, so that a panic there leaves the structure as before the step and every later step goes on from a structure its code can read; a fixture that records cm6's half-changed result is reproduced instead, and is the only case that asks for it (the file of §11.2's test of panics is no fixture). Whole is not up to date: a structure kept from before the step is behind the state, and the next change is applied to it as it stands, as in cm6 (`view.EditorView.update.B16`, F0040 of `fixtures/view.jsonl`; a decoration or block wrapper function, a placeholder's content). Redrawing from the state after such a panic is `view.imp.026`, scheduled for the improvement delta. A panic in a widget's `destroy` comes when the new drawing is stored: here it is whole, since a node's length is known when the node is complete (§6.2), and the next change is drawn right; cm6 computes the lengths later, in the step the exception skips (`mirrors/cm6/view/src/tile.ts` `CompositeTile.sync`), and loses the drawing. The rest of that update does not run (`view.imp.103`).
- A crashed plugin's value is handed to its own `destroy`, as cm6 does (`extension.ts:250`): the state of a value of the application's type after its own panic is the application's to know, and D13's rule against reusing a value the panicking call was mutating covers values Ferrum's code goes on from.

An application that calls the view directly gets the panic, as cm6's caller gets the exception (F0040's `try` records it); it catches it with `catch_unwind` over `AssertUnwindSafe`, since the view holds `dyn` values, and goes on with the view.

### 1.4 A panic that escapes an entry point of an event

Every entry point through which a surface hands the view an event (D8: a key, a pointer event, text input and composition, focus, clipboard and drop, a frame, a timer the view asked for) catches a panic that escapes the view's handling of it. The view then holds what 1.3 says. The entry point returns to the surface what the handling had asked before the panic (whether the event's default is prevented, what the surface was asked to do), together with the panic's payload, which the surface reports as its platform reports an uncaught error. The exception sink is not called: cm6 leaves such an exception to the browser's report of uncaught errors (`view.MouseSelection.constructor.B1`, F0320 of `fixtures/input.jsonl`: the window's error event, the sink empty). That return is `Outcome` (§10.3).

What ends the process even so: an application built with `panic = "abort"`; a panic in a destructor while another unwinds; a failed allocation; an exhausted stack (D11 (a)). The facade's documentation says so (`docs/foundation/ferrum-foundation.md` §7, the row "Facade").

### 1.5 The replayer

An error a fixture records in the exception sink's log is compared as `docs/parity/ferrum-state/design.md` §10 "Engine errors" compares a thrown one: an engine `TypeError` by its name, any other by its name and its message. The harness op `page.errors` of `oracle/cm6/tooltip/interp.ts` (the names of the errors the page reports as uncaught) has as counterpart the panics the entry points of 1.4 returned during the program, each named by the same rule; F0463 and F0464 of `fixtures/tooltip.jsonl` compare it (Q166). Its replay row is call 15's.

### 1.6 The error contract per precondition

Record: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 14 (1)". `raw/throws.jsonl` holds 57 rows. Each falls in one of the groups below; the behaviors a row names say when it fires, and §1.1, §1.3 and §1.4 say what happens after it.

**A panic with cm6's message, a variant of this crate's `Error`** (`#[non_exhaustive]`, `Display` cm6's message; the form is `docs/parity/ferrum-state/design.md` §5's):

| Variant | Message | Fires in |
|---|---|---|
| `EmptyMark` | `Mark decorations may not be empty` | `range` of a mark |
| `LineRangeNotEmpty` | `Line decoration ranges must be zero-length` | `range` of a line decoration |
| `InvalidReplaceRange` | `Invalid range for replacement decoration` | `range` of a replacement |
| `WidgetRangeNotEmpty` | `Widget decorations can only have zero-length ranges` | `range` of a widget |
| `UnknownModifier { modifier }` | `Unrecognized modifier name: <modifier>` | the first key after the keymap changed: `run_scope_handlers`, and the entry point of a key |
| `KeyBindingConflict { name }` | `Key binding <name> is used both as a regular binding and as a multi-stroke prefix` | the same |
| `UpdateInProgress` | `Calls to EditorView.update are not allowed while an update is in progress` | `update`, `dispatch` |
| `SetStateInProgress` | `Calls to EditorView.setState are not allowed while an update is in progress` | `set_state` |
| `StaleTransaction` | `Trying to update state with a transaction that doesn't start from the previous state.` | `update`, `dispatch`; also when a function they call while the transactions' states are computed, or a `focus_change_effect` function they ask, changed the view (`view.imp.100`, §9.2), which their `# Panics` text says |
| `LayoutReadInUpdate` | `Reading the editor layout isn't allowed during an update` | every method that reads geometry (`readMeasured`'s callers) |
| `BlockDecorationFromPlugin` | `Block decorations may not be specified via plugins` | `EditorView::new`, `update`, `dispatch`, `set_state`, a frame |
| `LineBreakReplacedFromPlugin` | `Decorations that replace line breaks may not be specified via plugins` | the same |
| `NoTileAtPosition { pos }` | `No tile at position <pos>` | `coords_for_char` past the document's end; a frame, and each method that measures, while a scroll target lies past the end. `update` clips the target of an effect to the document before the transaction, so a transaction that shortens the document leaves one there when it scrolls to a place past its own end; until the target goes, a transaction that changes the document fails too, as `ferrum-state`'s position past the end (`docs/parity/ferrum-view/oracle/cm6/view/probe-editorview-shrink.ts`). `view.imp.085` removes the case |
| `UnsupportedSelector { selector }` | `Unsupported selector: <selector>` | `EditorView::theme`, `base_theme` |
| `NestedRuleWithoutParent { selector }` | `The value of a property (<selector>) should be a primitive value.` | `EditorView::theme`, `base_theme`, a `StyleModule` |

**A panic of `ferrum-state`, which passes through unchanged**: a position past the end (`Text::line_at`, `ChangeDesc::map_pos`), two configurations that differ (`combine_config`), ranges out of order (`RangeSetBuilder`, `RangeSet::of`), a selection outside the document, an invalid spec given to `dispatch`, and the dialog field a reconfiguration removed while the dialog's result was pending (`EditorState::field`, in the queue of §4.8, so §1.4 catches it). `Error` has no variant for them; the public function that reaches one links the callee's `# Panics` or states the condition on its own inputs.

**A panic with a message of Ferrum's own**, whole here and compared by a written test. A new one is added here by a decision, not by the code.

| Panic | Message | Where |
|---|---|---|
| a position that is not on a `char` boundary (D1) | `ferrum-state`'s: `Position <pos> is not on a character boundary of the document` | every method of the view that takes a position, before anything else it does with the document; a position the view received with no document (a decoration's range, a tooltip's `pos`, a scroll target) where it is first used with one: where the line is built, or in `coords_at_pos` |
| a surface's number outside §3.1's domain | `The surface answered <method> with <value>, which is not <domain>`; `<method>` is §10.1's name, `<domain>` one of `finite`, `a size`, `a rectangle` | where the core first reads the answer |
| a pattern's range outside its text or inside a character (§9.4) | `A pattern matched <start>..<end>, which is not a range of characters of its text` | `MatchDecorator::create_deco`, `update_deco`, before the client's function runs |
| an element inserted into itself or into one it holds (§6.3) | `An element cannot be inserted into itself or into an element it holds` | the calls of `Element` that insert |
| one panel constructor given twice, at the next update that takes the changed branch (`view.panelPlugin.update.B7`, an engine `TypeError`), until `view.imp.094` | `A panel constructor is given twice` | the panel plugin's update: §1.1 reports it and closes every panel, as in cm6 |
| no line in the viewport (`view.ViewState.measure.B15`, an engine `TypeError`), until `view.imp.022` | `The viewport holds no line` | `line_block_at_height`, a frame |

**An `Err`, never a panic**: an offset of the text-input protocol inside a surrogate pair (§10.3), `Error::OffsetInsideSurrogatePair { offset }`, `Offset <offset> is inside a surrogate pair of the input window`.

**No counterpart.** By type or form, each with its decision: the `g` flag and a `MatchDecorator` with nothing to make (`view.cm6.212.d2`, §7.1), the joined expression V8 refuses (§7.1), a modifier name `crosshair_cursor` does not know (an enum, D12), an attribute name or a class the DOM refuses (`view.cm6.079.d1`, `view.cm6.307.d1`, `view.cm6.317.d1`), a dialog's selector (`view.cm6.320.d1`), a child a client put in a layer (`view.cm6.311.d1`), `window` missing (§1.2), a negative scroll target (D12). Reached by no public call, and so stated by no `# Panics` text: `BidiSpan.find`'s `Index out of range`, `TextStream.next`'s `Ran out of text content when drawing inline views`, `Tile.posBefore`'s `Invalid child in posBefore`, `TilePointer.advance` past the tree, and `ViewUpdate`'s composition of a transaction from another document. The private code keeps cm6's message as a literal where cm6 has one, since fixtures read these members through `__test`.

**What a caller cannot test first.** D13 rests on a caller that can. Three conditions have no public test, in cm6 or here: whether an update is running (`UpdateInProgress`, `SetStateInProgress`, `LayoutReadInUpdate`). The documentation of each names what to do in its place: a measure request to read the layout, `weak()` with a timer or §4.8's queue to dispatch. A public test is `view.imp.095`. Whether a position can be given to the document at all is one test, `Text::is_char_boundary`, which `ferrum-state` has and which answers false past the end.

## 2. A destroyed view

Record: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 2 (3)"; `raw/decisions.jsonl` `view.cm6.048.d1`.

- `EditorView::destroy` takes the view by value and returns its last state. No call its owner makes reaches a destroyed view, and one still running when the view's own callback destroys it goes on as §9.2 says: cm6's results for one (`update` and `set_state` storing the state and returning, `mirrors/cm6/view/src/editorview.ts:264-267`, `:360-363`; `measure` returning at once, `:422`; `plugin()` giving a destroyed plugin's value, `:617-620`; `coords_at_pos` reading the tree `destroy` left, with null, a `TypeError`, a `RangeError` or "No tile at position", Q196) have no Ferrum counterpart.
- `destroy` does what cm6's does, in its order (`editorview.ts:904-915`): the content loses the focus if it has it; each plugin value's `destroy` is called, a panic of one caught and reported (§1.1); the input state ends its gesture and its listeners; the drawn document is destroyed, which calls each drawn widget's `destroy`; the surface is asked to remove the editor's elements; the view's pending requests to the surface (a measure, the clearing of an announcement, the observer's timers) are cancelled. Which of these are requests to the surface, and in what form, is D8's and D4's (calls 3 to 7).
- Deferred work that names the view (a plugin's or a tooltip's timer, an asynchronous source, a surface's late event, the end of a printing, Q88) reaches the view only through what the view or the surface holds for it; that handle (`WeakEditorView`, §9.2) finds no view after `destroy`, and the work does nothing. That is cm6's intent for it ("Make interacting with a destroyed editor view do nothing, rather than crash, to avoid tripping people up with pending timeouts and such", `mirrors/cm6/view/CHANGELOG.md` 0.19.8).
- A view dropped without `destroy` calls no application code (D13: no `Drop` runs it), as a cm6 view that is garbage collected without `destroy` calls none.
- The replayer: an op whose receiver is a view the program destroyed is left out with the reason `type`, found from the program (`docs/parity/ferrum-state/design.md` §10: an input excluded by type is listed by no row). An op that reads what `destroy` did to the platform (whether the editor's elements are still in the document, where the focus is) is compared through what `destroy` asked the replayer's fake surface; its replay row is call 15's or 16's.

## 3. The layout contract (D4)

D4 is the first iteration of a foundational decision (`docs/foundation/ferrum-foundation.md` §6), confirmed by the maintainer on 2026-12-30 (`docs/decisions/ferrum-view.md` "2026-12-30 · D4 confirmed"); it binds the implementation. Part 1, the view's size, the window, line heights and coordinates (§3.1 to §3.3): record `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 3". Part 2, layers, tooltips, panels, dialogs and gutters (§3.4): record "2026-12-30 · S5 call 4 (1)" and "(2)". Part 3, drawing and input (§3.5): record "2026-12-30 · S5 call 5 (1)" and "(2)". Part 4, where bidi order is computed (§3.6): record "2026-12-30 · S5 call 6 (1)" and "(2)". The Rust form of the contract: `docs/parity/ferrum-view/design.md` §10.

### 3.1 What the contract is

- **The core asks, the surface answers.** cm6's logic that reads geometry runs in the core on the surface's answers (contract parity, `ferrum-foundation.md` §2): `ViewState.measure`, the height map, `posAtCoords`, `coordsAtPos`, `coordsForChar`, `moveVertically`, `moveToLineBoundary`, `getCoveredMargins`, the scroll anchor, the distances of `scrollRectIntoView`. The surface computes only what cm6 asks the browser: boxes and rectangles of what it drew, sizes, scroll offsets, and the few computed styles that logic reads.
- **Answers are synchronous and current.** A question asked during the measure cycle is answered for what is drawn at that moment, including what the core changed earlier in the same cycle, as a browser lays out again when a script reads geometry after a change. cm6's measure runs up to 6 rounds of reads and writes in one frame (`mirrors/cm6/view/src/editorview.ts:421-525`) and draws once it has converged; answers that arrived a frame late would show the person editing each round as a frame of its own (lines appearing late, a scroll anchor jumping).
- **When the core asks.** In the read phase of the measure cycle, and at call time where cm6 reads the DOM at call time (`documentTop`, `coordsAtPos`, `coordsForChar`, `posAtCoords`, a plugin's measure request). The core does not cache an answer that cm6 reads at call time.
- **Unit.** Every length and coordinate is an `f64` in logical pixels: the surface's device-independent unit, the unit of a theme's `px` lengths (D7). Coordinates are window coordinates, cm6's client coordinates (`getBoundingClientRect`, `clientX`): the origin is the top-left corner of the window's content area and y grows downward. `f64` because cm6 computes in JavaScript numbers and the fixtures record their fractions (line height 22.390625, a tab 31.999998608885324 px wide); a surface whose text system computes in `f32` (GPUI's) converts at its edge.
- **The numbers an answer may hold (Q171).** Every number is finite. A size (a width, a height, a line height, a character width, a text height, a padding, a client size, a scroll size) is at least 0, and 0 is a valid answer (an editor not displayed). A coordinate or a scroll offset has any sign. A rectangle has `right >= left` and `bottom >= top`. A value outside this domain is a broken precondition of the surface: the core panics where it first reads it, with a message of its own naming the question (D13), and such a value is no input of cm6's code to reproduce (a survivor's case cannot use one). The scale is not an answer: the core computes `getScale` (`mirrors/cm6/view/src/dom.ts:126-132`) from the content's drawn rectangle and its layout size, keeping its rule that a non-finite ratio is 1.
- **Computed styles cm6 parses.** Where cm6 reads a computed style with `parseInt` (the content's padding, `mirrors/cm6/view/src/viewstate.ts:290-291`; a line's line height, `mirrors/cm6/view/src/placeholder.ts:28`), the surface gives the number and the core truncates it toward zero, as `parseInt` does for a non-negative pixel value.

### 3.2 The questions of part 1

| # | The surface answers | cm6 | The core uses it for |
|---|---|---|---|
| 1 | The content's box: its rectangle in window coordinates, its layout size (`offsetWidth`, `offsetHeight`) and its client width | `viewstate.ts:273-275`, `:279-280`, `:326`; `docview.ts:401` | the scale, the content's width and height, `documentTop` at call time (`editorview.ts:626`), `posAtCoords`, `moveVertically` |
| 2 | The content's top and bottom padding | `viewstate.ts:290-291` | `documentPadding`, the visible rectangle's origin |
| 3 | Whether the content wraps lines; the content's direction, and a line's under `perLineTextDirection` | `viewstate.ts:269-272`; `docview.ts:440-443` | the height oracle, `textDirection`, `textDirectionAt`; what the core computes from a direction is §3.6 |
| 4 | The editor's own scroller: its client width and height | `viewstate.ts:297`, `:327-328` | `editorWidth`, `editorHeight` |
| 5 | The editor's box | `viewstate.ts:39-43`; `cursor.ts:70` | whether the editor is in the window (asked only when the content is not in view and there is no scroll target); `moveToLineBoundary` |
| 6 | The visible rectangle of the content: its box clipped to the window's layout rectangle and to each enclosing container that clips (one that overflows with an overflow other than visible), given relative to the content's left and to its top plus the top padding, with cm6's rule for the editor's own scroller (the content's parent): the scroller's bottom, clipped to the window, replaces the content's bottom (Q58). Finding the containers is the surface's | `viewstate.ts:11-37`; `view.ViewState.measure.B20` | the pixel viewport, `inView`, the viewport's bias, the line gaps |
| 7 | That it is printing the editor (an entry point of D8, call 7) | `domobserver.ts:161-169` | the whole content as the pixel viewport, computed in the core from question 1 with cm6's top of `+paddingTop` (`viewstate.ts:45-49`, Q57) |
| 8 | The nearest vertical scroller around the content, as an identity the core compares with the one it holds, or the window; for it, whether it is the editor's own, its scroll offset, its scroll height and client height, or its box; for the window, its scroll offset and its document's scroll height | `viewstate.ts:302-313`, `:600-603`; `dom.ts:242-260`, `:387-390` | the scroll anchor, whether the scroller is at the bottom; the arithmetic of `getScrollOffset` and `isScrolledToBottom` stays in the core |
| 9 | The window's layout rectangle (`innerWidth` by `innerHeight`) and its visual rectangle (the visual viewport's size); a surface whose platform has no visual viewport gives the layout one twice (Q91) | `viewstate.ts:14-15`, `:25`, `:41-42`, `:113`; `extension.ts:362-365`; `dom.ts:114-122` | the layout rectangle: the visible rectangle, whether the editor is in the window, covered margins, the pixel viewport before the first measure; the visual one: scrolling a rectangle into view at the window, at the end of the walk of §3.5 |
| 10 | The scroll parent's box | `extension.ts:366-367` | covered margins from `scrollMargins` |
| 11 | The scroll offset a scroller (or the window) holds after the core set it: the surface clamps and rounds as its platform does; one whose platform aborts a scroll in progress when the offset is set may draw the content displaced and set it later, and then draws the sum of the corrections not yet applied and answers the offset as if they were (Q112, Q117) | `editorview.ts:505-508`; `view.cm6.050`'s contract row (1000.5 written, 1001 read) | the scroll anchor's correction, `scrollSnapshot`, `scrollRectIntoView`'s move read back |
| 12 | The box of each drawn block and of each drawn block wrapper of a viewport, in document order | `docview.ts:399-437` | the measured heights, the space above a block inside a wrapper (computed in the core from the boxes), per line: a heading of a live preview reports its own height |
| 13 | For the text size, when the core refreshes the height oracle: the box of the line the core chooses as cm6 does (the first drawn line of at most 20 positions whose text pieces are all printable ASCII and each drawn as one rectangle; at that length and in ASCII a byte and a UTF-16 unit count alike) and the rectangle of each of its text pieces; with no such line, the box and the first text rectangle of the sample `abc def ghi jkl mno pqr stu` laid out as a line of the content's default style | `docview.ts:445-479` | `lineHeight`, `charWidth` (the width over the length, over 27 for the sample, 7 when it has no width) and `textHeight`, computed in the core |
| 14 | The rectangles of a range of a drawn text piece (one per visual row the range covers, as `getClientRects` of a DOM range gives them); the rectangles and the box of a drawn widget's or element's content; the box of a drawn block | `dom.ts:331` (`textRange`), `:35-42` (`clientRectsFor`); `cursor.ts:358-392`; `tile.ts:425`, `:453-468`, `:511` | caret rectangles (`flattenRect`, the tiles' `coordsIn`), `coordsForChar`, `posAtCoords`' scan, `moveVertically`, `moveToLineBoundary`, `Placeholder.coordsAt`; how a drawn piece is named: §6.7 |
| 15 | A drawn line's line height | `placeholder.ts:27-29` | `Placeholder.coordsAt`'s cut, truncated toward zero (Q49) |

The widest drawn line, which `measureVisibleLineHeights` records for the content's minimum width (`docview.ts:402-430`), is question 28 of §3.5 (`contracts:render:17`).

**What the surface reports without being asked** (the calls: §10.3), and what the core does, as cm6's `DOMObserver` (`domobserver.ts:110-169`; `view.EditorView.input.B1` to `.B9` hold the values):

- *The editor's scroller changed size.* Acted on only when the last redraw by a transaction is more than 75 ms old, else dropped. That time is the view's construction or `set_state`, then each update that holds at least one transaction and in which `DocView.update` draws something again (the text, the decorations or the block wrappers changed, or an earlier update left the drawing behind: `mirrors/cm6/view/src/docview.ts:107-111`). An update that only selects or changes nothing, and a measure that draws other lines, do not count.
- *The window changed size.* Always acted on (`:454`). It is a report of its own, given beside the scroller's when both changed.
- *A resize acted on* starts a timer of 50 ms unless one waits; when it fires, the view asks for a measure.
- *Something scrolled*: the content, a container around it, or the window. The core asks for the measure request of the text window (§4.8, on every platform), runs the `scroll` observers and handlers, then measures at once if the content meets the window. With the content out of the window only that request is left, which brings a measure at the next frame.
- *Whether the content meets the window changed* (`in_view`). The core keeps the last report. A new view counts as not meeting it, so a surface reports `in_view(true)` when the content is first drawn in the window; until then a scroll measures nothing. When the new value also differs from the view's own `in_view`, which the last measure stored, the core runs the `scroll` handlers, and measures if the content now meets the window. So content that leaves without a scroll is not measured, and the view's `in_view` stays true until some measure.
- *A block-gap placeholder came into the window* (`docview.ts:148-151`). Always the `scroll` handlers, then a measure if the content meets the window. A surface that has this and `in_view` to report for one frame gives `in_view` first: a browser gives them in either order, and that one measures once.
- *Printing.* `printing(true)` takes the whole content as the viewport and measures at once, whether or not the content meets the window; a second one does the same again. `printing(false)` ends it and asks for a measure. The end is not cm6's, which ends a printing itself by a 500 ms timer (`domobserver.ts:165-168`; `docs/decisions/ferrum-view.md` "2026-12-31 · Between S5 calls 17 and 18 (5)"): a native surface prints while the core goes on, and knows when it has done. A surface in a browser gives `printing(false)` 500 ms after `printing(true)`. If the editor is out of the window at the end, that measure stops early, and the whole document stays drawn until the editor is back in it, as in cm6 (`view.imp.107`).
- *Fonts have loaded*: the text size is measured again at a measure the core asks for (`editorview.ts:220-223`).

### 3.3 The fake

Tests and the replayer answer through a deterministic fake built from `docs/parity/ferrum-view/oracle/cm6/metrics.json`: line height 22.390625, advances of 0, 8 or 16 px by Unicode class, text height 18; the base theme's content padding of 4 px and line padding of 6 px left and 2 px right; the runner's slot of 600 by 400 px (`#editor`, `tools/cm6/browser.ts:73`), in which the editor is 600 px wide and as tall as its panels, content and padding unless a program sets its height (a theme, or a style in `editorAttributes`), in a window of 800 by 600 (`raw/contracts.jsonl`, the rows of `view.cm6.003` and of `getCoveredMargins`; the slot does not size the editor: F0218 and F0219 of `fixtures/gutter.jsonl`, Q153); a scroller that reads back a written offset as the page rounds it; the visible rectangle of question 6. A line that holds text of a larger font (a class a theme sizes larger: `layer`'s combination fixtures; `webtest-coords.ts:248`, `:255`) gets a box and rectangles the fake derives from that font size; the test-writer derives that rule and checks it against the fixtures that record such lines. What the fake is, where it lives and how it is kept honest: §11.1.

### 3.4 Part 2: layers, tooltips, panels, dialogs and gutters

Record: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 4 (1)", and "· S5 call 4 (2)" for the six results worse than cm6 intends. §3.1 holds here: the core keeps every piece of cm6 logic these extensions run, and asks the surface only what cm6 asks the browser, in window coordinates and `f64` logical pixels, with the numbers of Q171. What the core keeps: the markers of a range and a cursor (`RectangleMarker.forRange`, `rectanglesForRange`, `getBase`, `wrappedLine`, `mirrors/cm6/view/src/layer.ts:73-191`), which markers a layer draws again (`LayerView.draw`, `:270-291`), the cursor's blink orders (`mirrors/cm6/view/src/draw-selection.ts:87-102`), every rule of tooltip placement (`mirrors/cm6/view/src/tooltip.ts:313-379`: hiding, side and flip, clamp, height limit, overlap, arrow) and of the hover tooltip (timers, the position and distance tests, `:630-789`), the panels' groups, order and hooks (`mirrors/cm6/view/src/panel.ts`), the dialog's structure, result and focus rule (`mirrors/cm6/view/src/dialog.ts`), the gutters' elements, heights, gaps, classes, markers and spacer (`mirrors/cm6/view/src/gutter.ts`), and the arithmetic of every covered margin. Where cm6 computes with a client coordinate where a document height was meant (Q60), leaves the content's padding out (Q61), mixes scaled and unscaled pixels (Q62), reads one line's padding for every line (Q66), places gutters' margins by the content's direction (Q94) or measures markers from the scroller's border box (Q163), the core computes as cm6 does: the surface's answers below make those results come out as in the browser, and each is an improvement row of `raw/improvements.jsonl`.

**The questions of part 2** (numbered after §3.2's):

| # | The surface answers | cm6 | The core uses it for |
|---|---|---|---|
| 16 | The editor's own scroller: its box (border box) and its horizontal and vertical scroll offsets | `layer.ts:86-88`; `tooltip.ts:300` | the markers' origin (`getBase`: the box's left, or its right minus question 4's client width times the scale in a right-to-left editor, minus the scroll offsets times the scale); the visible area of tooltips |
| 17 | The padding-left, padding-right and text-indent of the first drawn line of the content, in document order of what is drawn, or that no line is drawn | `layer.ts:108-111` | `leftSide` and `rightSide` of a range's open edges, each number truncated toward zero as `parseInt` does (F0280: 10.7 and -5.5 give 10 and -5); with no line, both paddings 0 (F0288, F0289). The paddings are sizes, the text indent has any sign |
| 18 | Each tooltip's drawn box, its content laid out at the height the core last imposed or at its natural height; the box of its arrow when it has one; the hover host's box and its arrow's | `tooltip.ts:307`, `:772-781` | placement (size, flip, height limit), the hover pointer's test |
| 19 | The default tooltip space: the window's client area (the window without its own scrollbars), from the left edge after a scrollbar gutter the window reserves to the right edge before one, top 0 to the client height; a platform that reserves none gives `{0, 0, width, height}` of question 9's layout rectangle | `tooltip.ts:124-139` (`fixedRange`, `windowSpace`) | the space when `tooltipSpace` is not configured; the origin of the left the core writes (`fixedRange.left`) |
| 20 | The box of the top panel group's container and of the bottom one's, when they sit in the editor | `panel.ts:128-133` | covered margins |
| 21 | The box of the gutters' before-container and, when it exists, of the after-container | `gutter.ts:264-265` | covered margins, by the content's direction (Q94) |
| 22 | With an event on a gutter column (D8's form, call 7): its target's ancestor that is a child of the column, and that child's box, or that the target is the column itself or outside it | `gutter.ts:343-352` | the line block passed to the handler (the child's middle, else the event's y, less `documentTop`) |
| 23 | With a pointer event (D8): which drawn piece holds its target, named by §6.7: a piece of the content, a widget, the content itself, or nothing of the content (a gutter, a panel, a tooltip, the editor's outer element) | `tooltip.ts:673-679` (`DocTile.nearest`, `mirrors/cm6/view/src/tile.ts:202-209`) | whether the hover source is called, and at which position and side |
| 24 | Whether the focus is inside a dialog's panel | `dialog.ts:137-141` (`done`) | giving the focus back to the editor when the dialog closes |

**What the core asks the surface to draw.** Each is a request the core makes at the moment cm6 writes the DOM, with cm6's values; its Rust form is §10.2's, and how a drawn piece is named is §6.7.
- *A layer* (`layer.ts:226-296`): a container in the editor's scroller, with the classes `cm-layer`, `cm-layer-above` when the layer is above the text and the layer's class, hidden from assistive technology, stacked at `(above ? 150 : -1) - its place in layerOrder` in the scroller (`layer.ts:252-256`), whose stacking context the base theme opens (`mirrors/cm6/view/src/theme.ts:51`): below the text for a negative number, above it otherwise, and below the gutters, which the base theme stacks at 200 (`theme.ts:198`). Its markers are drawn in layer coordinates: from the scroller's padding-box corner (inside its border), moved by the scroll offsets so that they scroll with the content, in window pixels with the editor's scale already applied, so that the surface does not scale them again (cm6's `LayerView.scale` gives that, disposed `DROP`). Markers are computed from the border box (question 16), so a border on the scroller shifts them as in cm6 (Q163). A rectangle marker is drawn or moved as `RectangleMarker.draw` and `adjust` write it: a class, a left, a top, a width that a move leaves as it was when the marker's width is none, and a height. A client marker draws its own content (§6.4). Which markers are drawn again, moved or kept is the core's (`LayerView.draw`).
- *Values a drawing property rejects.* A negative width or height of a marker: the core sends cm6's numbers, and what a surface draws for them is the surface's, as for an attribute name the platform rejects (`view.cm6.079.d1`). WebKit's workaround of hiding an empty layer (`layer.ts:288-289`, `view.LayerView.draw.B5`) is not the core's either: a layer with no marker draws nothing on every surface. The replayer's fake applies the browser's rules to what it records (a CSS declaration with a negative length is dropped and the earlier value kept, as F0031's `styleNegativeHeight` records; the display WebKit's rule gives after each redraw the core asked), so that the fixtures recorded in the page compare whole; those rules bind the fake, not a surface.
- *The cursor's blink* (`draw-selection.ts:87-102`): an order to restart the blink at each update holding a transaction that sets a selection, and the period, a `Duration` (the combined `cursorBlinkRate`, zero for none, `view.cm6.300.d1`) at mount and when the configuration changes. The alternation of `cm-blink` and `cm-blink2` is how a page restarts a CSS animation; the fake turns each restart into that alternation for the fixtures. Whether a blink shows (only while the editor has focus) is the theme's (D7).
- *The platform's iOS flag* is a flag the surface gives, as the other operating-system flags (D8's form, call 7): the core keeps `drawSelection`'s iOS branches (`draw-selection.ts:7`, `:79`, `:108-117`), the main range left to the platform's selection and the handles drawn at its ends.
- *Tooltips* (`tooltip.ts:166-266`, `:313-379`): one layer of tooltips above the editor's drawing, in window coordinates. Each tooltip's content (built by the application, §6.4) is shown with the class `cm-tooltip`, hidden until its first placement, with an arrow appended as cm6's `createTooltip` decides; the core places it at the top and left `writeMeasure` computes on the fixed path (the left from question 19's left edge), with the height it limits and the side classes; they are stacked in the order of their nodes, under one stacking order (`tooltip.ts:403`), as cm6 inserts them: a new one under the one before it in the list, the first of the list on top, a kept one where it was (§8.1). The absolute path does not exist in Ferrum: `position` and `parent` of `tooltips()` are not ported (`raw/inventory.jsonl` `view.cm6.236`), and neither is the fallback from fixed to absolute positioning for a transformed editor (`raw/decisions.jsonl` `view.cm6.217.d1`, Q76). The hover host's sections are shown in its node in `showHoverTooltip`'s order.
- *Panels* (`panel.ts`): a container for the top group, first in the editor's outer element, and one for the bottom group, last in it, each made when its group first has a panel and removed when it has none; or, with `panels({topContainer, bottomContainer})`, inside a place the application gives (§9.4), which gets the editor's theme classes. Each panel's content is the application's (§6.4), given the class `cm-panel` before its `mount`. The surface lays the groups out; the core reads question 20.
- *Dialogs* (`dialog.ts:92-174`): the default form as cm6 builds it (a label with the input and its attributes, `cm-textfield` for the text types, the name `input` when it has none, the submit button) or the application's content, the close button with the phrase `close` as its accessible name, the panel's classes. The surface reports Enter, Escape and submit on each form in the content and the close button's activation (D8). The core finds the focus target in the dialog's content (§6.4) when the dialog mounts, and asks the surface to focus it: with a selector, the first element of the content it matches; with `true`, the content's first input, else its first button; an input or a text area is selected, any other element focused (`dialog.ts:133-135`, `:145-150`). A selector is matched by §5.3; one that §5.3 does not accept, or that matches nothing, gives no target, and the dialog shows (`raw/decisions.jsonl` `view.cm6.320.d1`, Q197).
- *Gutters* (`gutter.ts`): a before-container in the scroller before the content and, on the first gutter of side `after`, an after-container after it, each with its classes, hidden from assistive technology, kept at the editor's left (sticky) when the gutters are fixed, at a minimum height of `contentHeight / scaleY`; in each, the columns in the order of the active gutters, each with its class; in each column the spacer first and the elements the core computes, each with its height, its top margin and its classes, holding its markers' content (the application's, §6.4) in order. cm6 detaches the containers during a sync whose viewport moved by more than a fifth (`gutter.ts:168-173`) only for the browser's speed ("for large updates that is faster"), and the order it leaves is the same (F0093 to F0095 of `fixtures/gutter.jsonl`): it is not asked of a surface.

**What the surface reports without being asked**, besides §3.2's (the form of each is D8's, call 7): a tooltip's drawn size changed (cm6's `ResizeObserver`, `tooltip.ts:173`); a tooltip's box is no longer wholly inside the window (cm6's `IntersectionObserver` at threshold 1, `:179-183`); a pointer moving over the editor or leaving it or a hover tooltip, with the element entered (`:724-759`). The core applies cm6's timing to each (`measureSoon`'s 50 ms, `:208-213`; the hover timers).

**When the core asks.** A layer's markers and the tooltips' read are measure requests, asked in the read phase of the measure cycle (§3.1); the hover tooltip asks at its timer and at each pointer move; a gutter column at the event; covered margins whenever cm6 calls `getCoveredMargins` (scrolling into view, the tooltips' read, the mouse selection's autoscroll).

**The fake** adds to §3.3, as `raw/contracts.jsonl` describes it for `layer`, `tooltip` and `gutter`: the scroller at the window's origin with no border and scroll offsets 0; the first line's padding 6 and 2 and text indent 0; a tooltip's box its content plus the base theme's 1 px border on each side; the window space `{0, 0, 800, 600}`; a gutter's before-container 21 px wide and its after-container 1 px wide; and the browser rules of "Values a drawing property rejects".

### 3.5 Part 3: drawing and input

Record: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 5 (1)" for what the contract carries and the walk of `scrollRectIntoView`, and "· S5 call 5 (2)" for coordinates beside widgets and the heights of block wrappers. §3.1 holds here. What the core keeps besides §3.1's and §3.4's: the choice of the drawn tile a position resolves to for coordinates (`LineTile.resolveInline`, `onSameLine`, `fallbackRect`, `WidgetTile.coordsInWidget`, `TextTile.coordsIn`, `DocView.coordsForChar`, `mirrors/cm6/view/src/tile.ts:308-345`, `:364-374`, `:409-468`; `mirrors/cm6/view/src/docview.ts:369-390`), the heights and widths of `measureVisibleLineHeights` and the minimum width (`docview.ts:399-437`, `:61-67`), the walk of `scrollRectIntoView` between containers (`mirrors/cm6/view/src/dom.ts:141-238` without finding the containers), the drop cursor's place, the pointer gesture's auto-scroll (`mirrors/cm6/view/src/input.ts:407-466`) and the character and selection bounds of the text-input protocol (`mirrors/cm6/view/src/domobserver.ts:629-637`, `:673-677`), whose form is D8's (call 7).

**What a contract row lists.** A row of `raw/contracts.jsonl` lists what kept code asks the platform and every order kept code gives it whose effect the person editing, the application, an input method or assistive technology can observe, also when nothing is read back (the platform's selection, the minimum width, a scroll). `kept: false` marks a reach whose every effect is the DOM path's own: no native surface does anything for it and no kept code reads its result. A value that code not ported stores and kept code reads (the handler table `InputState.ensureHandlers` stores, `mirrors/cm6/view/src/input.ts:141`; the lengths and the synced flag `CompositeTile.sync` writes, `tile.ts:157-178`) is not an answer of the platform: the core computes it as cm6 does, its behaviors specify it (`view.computeHandlers.B2`, `view.CompositeTile.constructor.render.B1`), and the row of the reach stays `kept: false` naming them (Q86).

**The questions of part 3** (numbered after §3.4's):

| # | The surface answers | cm6 | The core uses it for |
|---|---|---|---|
| 25 | The scroll containers around the content, from the content outward, ending with the window: for each, an identity, whether it scrolls each axis (its content overflows that axis and the platform lets it scroll there), its box and its client width and height, whether it ends the walk (it is fixed or sticky to the window), and, for each covered margin, whether the margin's source piece (named by §6.7) lies inside it; for the window, question 9's visual rectangle. Finding the containers is the surface's (`view.scrollRectIntoView.B8`'s browser rules bind the fake, not a surface) | `dom.ts:141-162`, `:232-238`; `input.ts:390`, `dom.ts:242-259` | the walk of `scrollRectIntoView` (below); at a pointer press, the first container per axis, kept for the gesture (`MouseSelection`), whose box bounds the auto-scroll |
| 26 | The caret box of an empty drawn line: a box of zero width at the line's start, as tall as the text (cm6 measures the line's `<br>`, `fallbackRect`, or the line-end `BreakWidget`'s rectangles) | `tile.ts:364-369`; `buildtile.ts:186-188` | coordinates on an empty line (`view.LineTile.resolveInline.render.B3`, `view.fallbackRect.render.B1`) |
| 27 | The caret box at an inline widget's edge where cm6 places a widget buffer: before a widget that has no `Before` flag, after one that has no `After` flag (`buildtile.ts:103-110`, `:231-240`), at the edge on the side of the text it touches, with no width; with no direction given, the whole box. The fake gives what the page gave for the base theme's buffer (`theme.ts:290-295`; case `I.wrapHidden` of `oracle/cm6/render/probe-page-tile.ts`: `[46, 46, 4, 20]`) | `tile.ts:509-512` | coordinates where `resolveInline` chooses a buffer, and `onSameLine` (Q137, Q146) |
| 28 | For each measured line of the content, the right edge of its last drawn piece (the left edge in a right-to-left editor), asked only when the content's client width exceeds the larger of the scroller's client width and the minimum width by more than 1 | `docview.ts:417-427` | the widest line and the minimum width (`view.DocView.measureVisibleLineHeights.render.B5`) |
| 29 | The rectangles of the platform's selection (the range the surface shows for the state's main selection, below), or that it shows none; whether that selection lies inside the content | `input.ts:495-509`; `domobserver.ts:673-677`; `dom.ts:23` (`hasSelection`) | whether a press falls on the main selection (`isInPrimarySelection`); the selection bounds the text-input protocol reports, the bounding box of those rectangles; whether a copy or cut handles the event |
| 30 | The visual rectangle's vertical offset in the window (the visual viewport's `offsetTop`), with question 9's sizes | `docview.ts:559-561` | whether the head's line is brought into the visual area after a scroll into view |
| 31 | For the drop cursor and for each character the input method asks bounds for: the answers of questions 14 and 16 | `dropcursor.ts:42-55`; `domobserver.ts:629-637` | the drop cursor's place; the character bounds |

**The walk of `scrollRectIntoView`.** The core computes, over question 25's containers, what cm6 computes between one container and the next (`dom.ts:141-238`; `view.scrollRectIntoView.B1` to `B9`): for each container that scrolls an axis, the move by the strategy, the margins and the side (`:165-205`); the move written as a scroll offset divided by the container's scale and read back (question 11), the rectangle moved by the scroll made; strategy `nearest` on an axis after a non-zero move made within 1 px (`:221-224`); the rectangle clipped to the container's box (`:228-231`); the margins whose source lies inside the container dropped (`:232`); the walk ended after a container that ends it and after the window (`:151`, `:227`). A surface whose platform gives a container no programmatic scroll reports it as not scrolling.

**What the core asks the surface to do,** besides §3.4's; each at the moment cm6 writes the DOM, with cm6's values, its Rust form §10.2's:
- *The platform's selection* (Q87). The surface shows the state's main selection (anchor, head and the head's association) as its platform's selection, which the platform's caret, its input method and assistive technology read. The core gives it where cm6 calls `DocView.updateSelection` from kept code and would write (the view focused, or a pointer action's dispatch): after a redraw in an update or a measure round (`view.EditorView.measure.B15`), at `focus` (`view.EditorView.focus.B1`). Where `ViewState.measure` calls `enforceCursorAssoc` (`view.ViewState.measure.B19`), the core asks the surface to put the caret on the side the association names at a soft wrap. Which of its own positions represent the selection, whether it already shows it (cm6's equivalence test), and its browsers' workarounds (`forceSelection`, `Selection.modify`) are the surface's; their units stay `DROP`.
- *A measure after an event* (Q128). The core requests a measure at each pointer press, at each paste into a state that is not read-only, and at each key down whose key code is not 229, as `DOMObserver.flush` does when it finds no change in the DOM (`mirrors/cm6/view/src/domobserver.ts:412-414`; called at `input.ts:618`, `:789`, `:184`), which is what cm6's EditContext path does on every such event. The pending-key paths of iOS and Android and the DOM observer's flushes are not asked (`contracts:input:36`, `:37`, `:41`).
- *The content's minimum width* at each redraw (`docview.ts:137`; `contracts:render:15`): a width in pixels, or none.
- *A block for each gap* of the document outside the viewport, of the height the height map gives (`contracts:render:9`); the attribute maps of the editor's outer element and the content (`contracts:render:5`), whose form is §5.1's and §6.3's.
- *The scroll of a snapshot* (`docview.ts:526-531`): the editor's scroller set to the given offsets, read back through question 11.
- *The head's line into the visual area* (`docview.ts:552-569`): when question 9's visual rectangle is shorter than the layout one by more than 1 px and the target rectangle lies outside it (question 30), the surface brings the drawn line of the head into the visual area by the least move, leaving every container's horizontal scroll as it was. cm6 does it through an element's `scrollIntoView` because a script cannot move the visual viewport; a native surface moves it as its platform allows.
- *The drop cursor* (`dropcursor.ts:25-70`): an element in the editor's scroller, with the class `cm-dropCursor`, at the left, top and height `readPos` computes (scroller pixels divided by the scale, `-100000px` left when the position has no rectangle), made, moved and removed as cm6 does.
- *Auto-scroll during a drag* (`input.ts:443-466`): a 50 ms repeating timer while a speed is not zero, and at each tick a scroll by the computed amounts of the gesture's containers, or of the window for an axis with none.

**Coordinates beside widgets** (Q136, Q137, Q145, Q146). The core resolves positions for coordinates over the tree cm6 builds, with its widget buffers and the line-end `BreakWidget` as zero-length leaves that are not drawn: `resolveInline`'s and `onSameLine`'s choices among leaves are cm6's, and where cm6 measures a buffer or a line's break the core asks question 27 or 26. The drawn model the surface receives has no buffer and no break (`contracts:render:6`). An inline widget's rectangle at an offset after its start is its first client rectangle, flattened to its right edge (`view.WidgetTile.coordsInWidget.render.B3`); `view.imp.040` and `view.imp.041` record the better results.

**Character bounds** (Q123, Q127). The answer to an input method's request has one rectangle per unit of the request, in the unit the platform's protocol counts (UTF-16 code units for an `EditContext`, for TSF and for `NSTextInputClient`); each unit's rectangle is that of the character it belongs to, as `coordsForChar` gives it at the character's start, so both units of an astral character get the character's rectangle. A unit whose character has no rectangle (a line break, an empty line, a position outside the drawn viewport) gets the previous unit's, or `(0, 0, 0, 0)` with none before it, as cm6 gives (`view.EditContextManager.constructor.B6`; F0990, F1025 of `fixtures/input.jsonl`). `view.imp.042` records a better answer for positions not drawn.

**The fake** adds to §3.3 and §3.4, as `raw/contracts.jsonl` describes it for `render` and `input`: the text layout of `contracts:render:10` and `:16` (advances by the classes of `oracle/cm6/metrics.json`); an empty line's caret box of the text height, 18 px, at the line's start; a buffer's box as the page gave it; a scroller and containers that read back a written offset as the page rounds it; the platform's selection drawn as the state's main range, and none when the view has no focus (`contracts:input:17`).

### 3.6 Part 4: where bidi order is computed

Record: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 6 (1)" for the split between the core and the surface, and "· S5 call 6 (2)" for the motion and isolate questions it settles. Two orders exist, as in cm6, and each has one producer.

- **The core computes the order its logic reads.** `bidiSpans` is cm6's `computeOrder` (`mirrors/cm6/view/src/bidi.ts:396-404`) over the line's text, with the line's direction from `textDirectionAt` and the isolates `getIsolatedRanges` builds from the `bidiIsolatedRanges` facet (`mirrors/cm6/view/src/extension.ts:300-340`), cached as cm6 caches it (`mirrors/cm6/view/src/editorview.ts:858-870`). Every reader of a line's order uses it: visual motion (`moveVisually`, `moveByChar`, `moveByGroup`), `coordsAtPos`, `posAtCoords`' scan, the selection layer's rectangles (`mirrors/cm6/view/src/layer.ts:171`), the hover side. The surface is never asked for an order or a level: the motion of the person editing is the same on every surface and is shown by the fixtures headlessly. The analysis is cm6's reduced UAX #9 (`raw/decisions.jsonl` `view.cm6.044.d4`), with its state between analyses (`view.cm6.044.d2`, `.d3`), until `view.imp.013` replaces it in the improvement delta.
- **The surface computes the order it displays.** It lays out each drawn line with its text system's implementation of UAX #9 and reorders each visual row after wrapping (rules L1 and L2), as the browser does for cm6. Its inputs: the line's text; the base direction it answers for the content and for a line (question 3 of §3.2); and the isolates of the drawn content as HTML and CSS make them: a mark whose attributes hold `dir` (`ltr`, `rtl`, `auto`) and a mark whose class a theme rule gives `unicode-bidi: isolate` (the base theme's `.cm-iso`, `mirrors/cm6/view/src/theme.ts:175-177`), with the direction its rule gives, nested as the render model nests the marks (D7). An isolate's `auto` direction is resolved by HTML's rule for `dir=auto`: the first strong character of the mark's text, skipping the text of nested marks that carry a `dir` attribute. A text system that takes only a string marks an isolate with U+2066 to U+2069 around its range, by which UAX #9 defines an isolate. D7's form (call 9) carries what this needs: the `dir` attribute read by surfaces, and `direction` and `unicode-bidi` (with the values `normal` and `isolate`, the ones cm6 supports, `mirrors/cm6/view/src/editorview.ts:1125-1131`) among a theme's properties.
- **Where the two meet.** The display enters the core's logic only through the surface's answers about drawn text (questions 14, 26, 27 and 31: rectangles of a range, caret boxes), as in cm6, where the browser's rectangles are of what it displayed. The two orders agree wherever cm6's analysis and the browser agree; where they differ (an isolate splitting a left-to-right run inside right-to-left text, Q95; the rules and classes of Q96; an `auto` isolate holding one marked by CSS alone, Q100), the cursor and the selection disagree with the text displayed, as in cm6, until `view.imp.013`. That an application gives the same isolates to the `bidiIsolatedRanges` facet and to its drawn marks is its part, as cm6 documents it (`editorview.ts:1125-1131`); `@codemirror/language`'s isolates carry both (`mirrors/cm6/language/src/isolate.ts:125-127`). One source for both is `view.imp.048`.
- **A span's level** is an unsigned integer: every span the analysis builds has a level of 0 or more (`bidi.ts:397`, `:401`, `:407`, the levels of `emitSpans`), one more for each nested isolate with no bound in cm6, so its width holds any depth (`usize`, §9.4). The level `find` and `moveVisually` take from a cursor is an `Option`: cm6's `-1` (`bidi.ts:438`) is no level (Q165). `BidiSpan`'s constructor is internal (D15), so a negative level is no input.
- **The fake** displays as Chromium displayed the fixtures: a UAX #9 implementation (`unicode-bidi`, §11.1) applied with the base direction, the isolates and the `auto` rule above, and per visual row; the fixtures' `view.visualOrder` reads (23, `fixtures/motion.jsonl`) are its check, F0103, F0104 and F0107 among them.

## 4. Input (D8)

D8 (`.claude/rules/decisions.md`) holds: the core owns what an input does, a surface delivers its platform's events through entry points the core defines, and text input and composition enter through one protocol shaped as cm6's `EditContextManager` receives them (`mirrors/cm6/view/src/domobserver.ts:558-680`). This section is D8's Rust form. Record: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 7 (2)" for the composition, the text of an update, `editable` and the focus at a press, and the later parts of call 7 for the rest.

### 4.1 Composition

- **The state follows the protocol.** A composition starts and ends when the surface's input method says so through the protocol, and the state changes as `EditContextManager`'s handlers change it (`domobserver.ts:655-668`): at a start while none runs, `composing` 0 and `compositionFirstChange` true; at the end, `composing` -1, `compositionFirstChange` none, and the marked text's range (§4.8) cleared. Each text update during a composition counts in `composing` (`mirrors/cm6/view/src/domchange.ts:208`), and `EditorView::composing` and `composition_started` read it as cm6's getters (`mirrors/cm6/view/src/editorview.ts:113`, `:119`). The user event of a change is `input.type`, `input.type.compose` while composing, `input.type.compose.start` for the first change (`domchange.ts:276-286`).
- **The DOM path's start and end have no counterpart** (Q103, Q183): the observers `compositionstart`, `compositionupdate` and `compositionend` (`mirrors/cm6/view/src/input.ts:908-949`), from which cm6's own EditContext path returns at once (`:910`, `:928`): the deletion of a selection that spans lines at the start, the end time, the pending key and pending change, the flushes and the 50 ms check; and the end of a composition by a key whose `isComposing` is false (`input.ts:149`), which reaches only that observer. `compositionPendingChange` is never true, so `applyDefaultInsert`'s reads of it take the false side (`domchange.ts:241`, `:279`). `raw/units.jsonl` disposes these units `DROP`.
- **Extensions hear a composition** (Q201). The observers and handlers an extension gives for `compositionstart`, `compositionupdate` and `compositionend` run from the protocol, on every surface: at the start and the end, the observers, then the core's change of the composition state, then the handlers; and `compositionupdate` at each text update delivered while a composition runs, before the update is applied. That is what cm6's DOM path gives an extension on every desktop; its EditContext path gives nothing (`docs/parity/ferrum-view/oracle/cm6/input/probe-composition-handlers.mts`). `@codemirror/autocomplete` reads the start and the end to open its list once the composition is over (`mirrors/cm6/autocomplete/src/view.ts:215-225`). `raw/decisions.jsonl` `view.cm6.053.d2`.
- **Several cursors** (Q109, Q121). When a change during a composition is copied to the other cursors (`domchange.ts:240-273`), the range whose cursors are left out is the line of the main selection's head, `view.state.doc.lineAt(sel.head)`, the branch cm6 takes when it finds no DOM composition node, which is the one its EditContext path takes (`docs/parity/ferrum-view/oracle/cm6/input/probe-page-webtests.ts` case C28 singleNode, focused and unfocused). `findCompositionNode` (`mirrors/cm6/view/src/docview.ts:595`) stays `DROP`. Narrowing the range to the input method's marked text is `view.imp.052`.

### 4.2 The text of an update (Q111)

A text update's inserted text is split at `"\n"` only, as `EditContextManager` splits it (`domobserver.ts:604-605`, `view.EditContextManager.constructor.B3`): a `"\r"` the input method sends stays inside a line unless the change takes `applyDefaultInsert`'s selection-replacement branch, which splits by the state's line break (`domchange.ts:230-236`). A `Text` holds such a line as given (D2). Splitting every update by the state's rule, as cm6's DOM reader does, is `view.imp.053`. `webtest-domchange.ts` #23 is ported as a protocol case with the cursor at the insertion, where the floor gives the test's values (probe `probe-page-webtests.ts` key D23 crlf cursorAt2); #24 is ported at the improvement delta, with `view.imp.053`'s reference values.

### 4.3 Text input while the view is not editable (Q122)

While `EditorView.editable` is false, the core ignores what the protocol delivers (text updates, composition start and end, format updates, character-bounds requests), as cm6 detaches its `EditContext` (`domobserver.ts:477-484`) and the browser delivers nothing to a `contenteditable="false"` element; and it tells the surface that text input is off, so that the platform's input method is not active for the editor, and on again when `editable` becomes true. Key events still reach the keymap and the handlers, as in cm6. `readOnly` blocks only the change of a text update (`domobserver.ts:611`), as in cm6.

### 4.4 The focus at a press (Q170)

At a press where cm6 blurs another element (`input.ts:629-633`: after the content was asked to take the focus, the active element does not contain the content), the core asks the surface to take the keyboard focus from whatever holds it outside the editor, which is what `mirrors/cm6/view/CHANGELOG.md` 6.26.4 states for every editor that cannot take the focus. cm6's result in a shadow root, where the guard skips the blur, comes from the DOM's retargeting of `activeElement` and has no counterpart: a view mounted in a shadow root (`view.createShadow` of the `input` interpreter) is no input Ferrum's types express, and its fixtures (F1093, F1094 of `fixtures/input.jsonl`) are left out by type.

### 4.5 What a press cm6 leaves unprevented does (input-q13)

cm6 leaves a press's default to the browser whenever its handler does not prevent it. The fixtures show these cases, and the rule holds for any other: a single click on the main selection, which may become a drag of it (`view.MouseSelection.constructor.B2`, `view.handlers.mousedown.B6`), and every press when the platform shows no selection and the main selection is not empty (`view.isInPrimarySelection.B2`); a press of the middle or the secondary button (`view.handlers.mousedown.B4`); a press less than 2000 ms after a touch (`view.handlers.mousedown.B1`); a panic of an application's code during the handler (a selection style, F0253; `clickAddsSelectionRange`, F0319); a gesture that a focus handler's transaction ended (F1095). What the browser then does is observable to the person editing and to update listeners, and `fixtures/input.jsonl` records it on Chrome. Here is who gives each part.

- **The selection: the core.** A native surface has no selection of its own that moves on a press: the state's selection is the only one, shown by the surface (§3.5, Q87), so no surface could give this, and the core keeps one rule for every platform. It does the following after the handlers have run or panicked, and after §4.8's queue, inside the same entry point.

| The press left unprevented | At the press | Until the release |
|---|---|---|
| with Shift, any button | a range from the anchor of the selection the platform shows to the press's position; from position 0 when it shows none (F0204, F0205, F0264, F0265) | |
| without Shift, a single click on the selection the platform shows, any button | nothing | released where it was pressed: a cursor there for the primary and the middle button, when no gesture is registered to do it; nothing for the secondary button, so that a context menu acts on the selection |
| without Shift, anywhere else | a cursor at the press's position; for the second and the third click of the primary button, a range from the start to the end of the one `rangeForClick` gives (`mirrors/cm6/view/src/input.ts:645`), made by `EditorSelection::range` and so not undirectional (F1696 to F1701, Q206), until `view.imp.098` | the primary button moved, when no gesture is registered: a range from the press's position to the pointer's, at each move |

  A position is the one `posAtCoords` gives, not precise. The user event is the selection origin when one is set within its window (`select.pointer`, F0315 to F0318), else `select` (F0221, F0234, F0240, F0281, F0294, F0300, F0322). `view.handlers.mousedown.B8` states the transaction. Where a gesture is registered, its moves and its release do what cm6's do. The probes: `oracle/cm6/input/probe-press-shown.mts`, `probe-press-rest.mts`. Where the core's position and a fixture's differ, the fixture is a finding of the replayer, not a reason to change the rule. A Shift-press that selects from position 0 before its release gives the range the gesture computes is `view.imp.054`; the word a secondary click selects on macOS is `view.imp.091`.
- **A press on a widget whose events the editor ignores** (`view.eventBelongsToEditor.B4`) is the widget's: the core leaves the selection alone, with Shift too. So does Chrome over a picture, a button, a field, a checkbox or a link in the widget. Over a widget's own text it puts a cursor beside the widget within half a character of the widget's end, and with Shift extends to the widget's start: that is where its hit test falls in a text the document does not hold, and has no counterpart (F0371; §4.7). `view.imp.092` is a Shift-press that takes the widget in.
- **The drag of the selection: the surface starts it, the core handles it.** When a press the core left unprevented lies on the platform's selection (question 29) and the pointer moves past the platform's drag threshold before the release, the surface starts its platform's drag session and delivers its start, its moves over the editor, its drop and its end to the core's entry points (`handlers.dragstart`, `dragover`, `drop`, `dragend`), which give the transfer's text and effect and move or insert the text as cm6 does (F0245). The threshold (4 px on the oracle's Chromium on linux) and the session, which can carry the text to other applications, are the platform's conventions.
- **The primary selection: the surface.** On a platform with a primary selection (X11 and Wayland), the surface owns it as the platform's convention says (it holds the text of the platform's selection), and after the release of a press of the middle button the core left unprevented it delivers a paste of the primary selection's text to the core, which handles it as any paste (`view.handlers.paste.B2`; F0316 and F0318 record the paste event and prevent it).
- **The focus.** A press the core left unprevented focuses the content, as the browser's default does: the core asks the surface to take the keyboard focus, with §4.4's order where something outside the editor holds it. It asks so too for a press on a widget whose events the editor ignores, unless the element pressed takes the focus itself (a button, a field, a checkbox, a link).

### 4.6 The flags of `browser.ts`

- **Engine flags.** `chrome`, `gecko`, `safari`, `webkit`, `ie` and their versions are `DROP` (`raw/units.jsonl`, `browser.ts:4-11`). Kept code that reads one takes the value it has on the oracle's engine, Chrome (`chrome` true, the others false), because the contract's answers are Chrome's: question 14 gives the rectangles of a range as Chrome's `getClientRects` gives them, a zero-width rectangle for an empty range, which a native text system gives too (a caret position, or `firstRectForCharacterRange:` with an empty range on macOS). So `TextTile.coordsIn` (`mirrors/cm6/view/src/tile.ts:409-426`) asks for the empty range at a piece's edge and never takes the widening and flattening of other engines or Safari's substitute for a zero-width rectangle. A kept read where Chrome's branch needs an answer the contract does not give is a question.
- **Operating-system flags.** The surface gives the operating system once, when the view is created: macOS, Windows, Linux, iOS or Android, from which the core derives cm6's `mac` (macOS or iOS, `browser.ts:15`), `windows`, `linux` (Linux or Android), `ios` and `android`. On Android both `linux` and `android` are true, since cm6 reads `linux` from a platform string that names Linux there too (`browser.ts:17`, `view.browser.B2`): a phone or tablet with a keyboard gets a binding's `linux` key (`keymap.ts:79`). A process does not change its operating system, so the answer never changes for a view. Values cm6 derives at module load (`currentPlatform`, `mirrors/cm6/view/src/keymap.ts:79`; `drawMainRange`, `mirrors/cm6/view/src/draw-selection.ts:7`) are derived from the view's answer.
- **The Mac rule of key names** (Q89). The answer also says whether key names follow w3c-keyname's Mac rule, its own `mac` test (`mirrors/marijn/w3c-keyname/index.js:83`, `/Mac/` on `navigator.platform`): true on macOS and on iPadOS, which Safari reports as `MacIntel`, false on an iPhone and elsewhere. `keyName`'s rule that reads the shift table at the key code while Meta and Shift are held without Ctrl or Alt (`index.js:104`) turns on it, and every other rule of the keymap on `mac`. F0186 and F0190 (Meta-B) and F0189 (Meta-b) of `fixtures/extension.jsonl` are cm6's results on the three devices. The Rust form of the answer is `Platform` (§10.1).
- **The replay of `browser.set`.** In `render`, every `browser.set` sets engine flags before the view exists (50 fixtures); the replayer ignores the op, and `oracle/ferrum-page/nodes.patch` makes it do nothing in cm6 (§4.7). In `input`, `browser.set` sets `mac` and `android` after the view exists (F1171 to F1174, `view.EditContextManager.constructor.B4`); the replayer gives the operating system they name (`mac` true and `android` false: macOS; both false: the page's Linux) at the view's creation, which holds because no step between the creation and the op reads a flag (each program runs `clock.advance` between them) and no step after it reads a value derived at module load (each runs one text update, then reads the document and the selection).

### 4.7 What the replay does not take from cm6's record

The fixtures record cm6 as it runs in a desktop Chrome. Where Ferrum leaves a cm6 mechanism out, takes another path of cm6's, or has adopted an improvement, one patch of cm6 holds all of it at once, `oracle/ferrum-page/cm6.patch`: cm6 as Ferrum is. Every fixture whose output it changes is in `oracle/ferrum-page/fixtures.jsonl` with its `chunk` and its output under the patch, and Ferrum's replayer compares the fixture with that output in place of the recorded one. The list is a run's, never a reading's (Q182). The run, again after any change of the patch or of a fixture: *Ferrum's cm6* of `plan.md` "Runs ordered". One patch, because the mechanisms meet: the list of one alone gives an output that is neither cm6's nor Ferrum's.

What the patch writes:

- *Text enters through the protocol on every platform* (§4.8, D8). cm6 makes its `EditContextManager` on Android alone (`mirrors/cm6/view/src/domobserver.ts:87-89`); here every view has one, the DOM path's composition observers and the keys delayed for Android and iOS are gone (§4.1, Q103), and an extension hears a composition from the protocol (`view.cm6.053.d2`). This changes more than typed text: the manager's measure request makes one more measure after a change, so the count of requests, and in a long document the viewport the measures settle on, are its (with that request alone taken out, eleven of the twelve fixtures tried of six chunks give their recorded output again). Ferrum's core has that request (§4.8).
- *The missed-`compositionend` work-around* is not ported (`domobserver.ts:623-627`; Q26, Q182).
- *The replaced range is compared as the window holds it* (`view.cm6.055.d7`), and *the platform's copy is always the window* (§4.8; `view.cm6.055.d8` to `.d11`): no drift, a marked text the core places, a change or a selection the editor does not take taken back whole, the window's ends on character boundaries. Chrome has no call that moves its marked text, so the patch corrects Chrome's copy after a step written at the old place, past the wrappers of `ec.calls`: that log holds what the core orders. `ec.read`'s `composing` keeps its three fields: both bases are the marked text's start (`contextBase` in the window, `editorBase` in the document), `drifted` is false. The behaviors of `EditContextManager` that speak of a drift, of the take-back or of a selection not taken back keep cm6's text; what they say of those has no counterpart, and their fixtures are compared with the patched output. `python3 docs/parity/ferrum-view/oracle/ferrum-page/window.py` checks the rule on every output of `input` that reads the window beside the selection, and that each step of a composition with one cursor replaces the composed text and nothing else. The text alone would not show a word written in the wrong place: cm6's copy equals the document in F1944 to F1947 and F1956 to F1959, where a step takes two characters nobody touched, or lands at the document's end with the cursor at its start (`view.EditContextManager.update.B8`).
- *Another engine* (§4.6). A fixture whose input names a `platform` ran with that browser's flags; Ferrum gives the operating system the platform names and takes Chrome's value of every engine flag.
- *A selection of the drawn part is not taken for the whole document* (`domchange.ts:51-61`; §4.11, `view.cm6.064.d6`). `view.applyDOMChange.B2` keeps cm6's text; its fixtures are compared with the patched output, in which each selection is the one named.
- *Tooltips placed in the frame of an ancestor* (§3.4, `view.cm6.217.d1`): each tooltip is drawn in window coordinates at its own size, `position` of `tooltips()` is not read, there is no fallback to absolute, and the frame of a transformed ancestor is undone. A program that gives `tooltips()` a `parent` has no counterpart, by type.
- *Gutters detached during a sync* (`mirrors/cm6/view/src/gutter.ts:168-173`, `:188-193`, `:218-221`; Q185): a surface has nothing to detach (§3.4), so the core computes no overlap of viewports. `view.gutterView.update.B1` and `view.gutterView.syncGutters.B2` keep cm6's text; what they say of a sync that detaches has no counterpart.
- *A layer marker updated from a marker of another kind* (`layer.ts:274`, `view.imp.012`, adopted) and *a hover field closed by an effect of another type* (`tooltip.ts:851`, `view.imp.006`, adopted).
- *An update whose preparation changed the view* (`editorview.ts:264-280`, `view.imp.100`, adopted; §9.2).

`oracle/ferrum-page/nodes.patch` is applied with it for `render` alone, whose programs read the page's nodes one by one. In the other chunks it would change what the browser does with a node (a drag whose first line is drawn anew ends with no `dragend`: F0245, F0246, F0305 and F0306 of `input`), which is no result of Ferrum's.

- *Which old element a line, a mark, a text or a wrapper is drawn on* (`TileCache.find` and the element `enter` hands to a line, `mirrors/cm6/view/src/buildtile.ts:308-325`, `:498`; Q132) is the surface's (§6.2): the core's cache holds widgets only. A line, mark, text or wrapper is the same node or a new one, never a new node on an old element; the widgets' `kept` values and calls are cm6's. In the fixtures of the `cache` ops, `cache.textTiles` makes widget entries of those names, so that the ring of `view.TileCache.add.render.B1` is compared, and `cache.findText` answers `null`, as in the patched outputs.
- *The cut of text at 512 units* (`buildtile.ts:19`, `:58`, `:558`; Q150): one text node where cm6 has several. F0173 and F0175 of `render` call `TextStream.next` with a limit inside a character, which is no position (D1): no counterpart. F0174 and F0176 run whole.
- *Engine flags set by `browser.set`*: the op sets none.

Compared with their recorded output although the patch changes it: F1426 to F1428 of `render`. Chrome keeps the spaces of an editable element whatever its theme says of `white-space`, and stops doing so once an `EditContext` is attached. Ferrum keeps them (§5.4).

What no output of cm6 answers:

- *Text written into a drawn element by the program, not by a person* (F0915, F0916 of `render`): a document element of Ferrum's has no such call, and the program stops there. *The parent and the position of a tile no longer drawn* (F0418, F0419): a node of §6.2 has neither, and `raw/replay.jsonl` leaves those reads out.
- *A press the program makes by `event.fire`* (Q204): an untrusted event has no default in a browser, so cm6's handlers run and nothing follows. The replayer runs the press's handlers alone, through `run_press_handlers` of the `__test` module (D15), the first half of the entry point, and §4.5's rule does not follow. A press made by `input.mouse` goes through the entry point whole.
- *What Chrome does over a widget's text, and its drag session after a gesture that failed* (§4.5, Q203): F0371 of `fixtures/input.jsonl` is compared without its transaction (`log` is empty), and F0319 up to its release, since the last move of its program finds Chrome still in a drag.
- *A gap's estimated height* (Q155): six fixtures of `fixtures/render.jsonl` (F0372, F0373, F0859 to F0862) output it, equal to the gap's height, and the replayer answers with the gap's height (§6.2).
- *A view in a shadow root* (§4.4): F1093 and F1094 of `fixtures/input.jsonl`, left out by type.
- *The focus lost between the platform's selection and its notice* (F2002 to F2009, the op `page.select` with `unfocused`): a browser tells of a selection after it was made, and the program takes the focus away in between. `select` is one call (§4.11), so the case does not arise (`view.cm6.064.d5`).

### 4.8 Entry points, events and the text-input protocol

Record: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 7 (5)". The Rust names are in §9.7 (events) and §10 (the entry points, `ViewInput`, and the orders).

- **Entry points.** One, `deliver`, for the events of every type (§9.7: those of the handlers and observers `raw/units.jsonl` keeps in `mirrors/cm6/view/src/input.ts`, and those only an extension listens for), one for each call of the protocol below, §1.4's frame and timers, and the reports of §3 (§10.3). An entry point runs what cm6 runs for the event (`InputState.runHandlers`, the handlers, the observers) and returns whether the event's default is prevented, with §1.4's panic payload when one escaped; what the core asks the surface to do goes through §3's orders.
- **Which defaults the core may prevent.** The core tells the surface, for each event type, whether a handler of that type exists (a type with observers only cannot have its default prevented, as cm6 registers it `passive`, `input.ts:128-139`), and tells it again whenever the handler table is computed again (`view.computeHandlers.B2`). For such a type the surface may carry out the platform's default (a scroll by the wheel or by touch) without waiting for the entry point's return.
- **Work cm6 leaves to a microtask** (`mirrors/cm6/view/src/editorview.ts:343-350`, the focus transaction; `mirrors/cm6/view/src/input.ts:112`, an event that came during an update; `mirrors/cm6/view/src/dialog.ts:57`, closing after a result; §8.2, an answer) is kept by the view in a queue. It is done, in order, when the entry point that is running has run its handlers, before it does what §4.5 says of a press. Work asked by a call an application makes outside an entry point is done at the polling entry point of §8.2, for which the view then asks the surface, or at the start of the next entry point, whichever comes first. A panic there is §1.4's.
- **An event's form.** An event carries the fields kept code and the mirrored packages read of it (§9.7), in the values a browser gives them, since cm6's logic and every keymap written for it test those values: for a key, the W3C `key` value, the legacy `keyCode`, the modifiers and `repeat`; for a pointer event, the point in the layout contract's coordinates (D4), the button, the modifiers, the click count (`detail`, which cm6 reads on Chrome: `getClickType`, `input.ts:661-668`); for the clipboard and a drop, the transfer's items by type; for touch, its points. It carries no time: the core reads the clock (§10.1) where cm6 reads `Date.now()`. The click count, the double-click interval and distance and the drag threshold are the platform's conventions, which the surface applies. Translating its platform's key events into W3C key values and key codes, as a browser on that platform does, is each surface's; neither GPUI's `Keystroke` nor winit's `KeyEvent` gives a key code.
- **The protocol's unit and window.** The core keeps the window cm6's `EditContextManager` keeps (`mirrors/cm6/view/src/domobserver.ts:558-575`, `:715-760`): a slice of the document around the main head, with cm6's margins and limits (`CxVp`, `:552-556`: 10000, 500 and 30000). They are amounts (D1): they count UTF-16 units of the text they cover, and an end of the window that would fall inside a character moves outward, beyond it (`view.cm6.055.d11`). The window is reset and updated as cm6 resets and updates it, but for what the next items say. Every offset the protocol carries counts UTF-16 code units of the window's text, cm6's `EditContext` unit and the unit of `NSTextInputClient`, TSF, IMM32, Android's `InputConnection`, `UITextInput` and GPUI's `InputHandler`; a surface whose platform counts UTF-8 bytes (Wayland's `zwp_text_input_v3`, winit) converts within the window. The core reads each offset through D13's reader: one inside a surrogate pair is an `Err` and the call changes nothing; one past the window's end is clipped as `toEditorPos` clips it.
- **The replaced range is read as the window holds it**, one unit for each line break, whatever the state's line separator (`raw/decisions.jsonl` `view.cm6.055.d7`).
- **The platform's copy is the window** (`view.cm6.055.d8`). When an entry point returns, and when an update made outside one ends, the text the surface keeps is the document's text of the window, and the selection it keeps is the state's main selection, each end clipped to the window. Nothing the platform wrote is left there that the document does not have. The one exception is an update a panic cut before it reached the window (§1.3; `view.imp.026`). From it follow:
  - *The platform's change.* The core keeps the change a text update made in the platform's copy, as the platform wrote it (before the rewrite of a period, `domobserver.ts:606-609`), until an update answers it. An update that holds a change equal to it writes nothing for it. Any other update first takes it back, with the text of the state it was made on, and then writes its own changes in order.
  - *When taking it back is not enough.* If the replaced range was extended to an anchor outside the window (`:593-594`), or the document is no longer the one the change was made on, the window is written anew.
  - *After a refusal or a panic.* When the handling of a text update ends, by its return or by a panic the entry point catches (§1.4), a change still kept is taken back and the state's selection sent.
  - *A selection the platform made* (an update that changes no text): after its dispatch, or a panic in it, the state's selection is sent if the platform's differs. An offset equal to the one an end of the state's selection is clipped to stands for that end, so a selection longer than the window is not cut to it.
- **The cursor after a replacement longer than the window** (`view.cm6.055.d10`). When the replaced range is extended to an anchor before the window, the update's selection offsets count from the extended start: the cursor stands where the platform put it, after the typed text.
- **The marked text** (`view.cm6.055.d9`). While a composition runs, from its first text update, the core keeps the marked text as a range of the document: after each text update of the composition, the range that update replaced, holding its new text. Every change of the document maps it. What the input method's own step puts at an end of the range belongs to it. Of any other change: what it inserts at an end, or puts in place of a text that reaches past an end, does not belong to it; what it puts in place of a part of the range does, and the input method writes over it at its next step. A change that takes the marked text away whole, puts another text in its place (a completion accepted, a line or the whole document written anew), or inserts where it is empty leaves it empty: at the main head, when the head then stands in what that change put there or at its edge, else after it. So the next step writes where the person sees the cursor, and takes nothing that another change wrote (`docs/parity/ferrum-view/oracle/design/marked-text.jsonl`: seven programs, with cm6 as Ferrum is on a model of the page). The window's text is kept up to date during a composition as outside one: cm6's drift (`composing`, `drifted`, `:573-575`, `:717-722`) exists because Chrome's `EditContext` takes badly a change of its text while it composes, and is not ported.
  - The surface takes the range a composition's text update wrote as its marked text. Whenever the core's range in the window differs from the one the surface holds, the core orders `update_marked_text` (§10.2), after the orders of text and before the selection's. The next step of the composition replaces that range.
  - While the main head stands outside the marked text, the window stands around the marked text's end in place of the head, by the same margins; the selection sent is clipped.
  - A platform that takes text already in the document into a composition (Android's `setComposingRegion`) delivers it as a text update that replaces the range with the same text.
  - A surface whose platform, or a keyboard on it, takes badly a change of its text while it composes holds that notification back until the composition ends. What the surface keeps, and the offsets it delivers to the core, are always the window's as the core last ordered it: a place the platform names meanwhile is one of the text it was last told of, and the surface maps it through the orders it holds back, with the marked text always at the core's range. The core never holds an order back for a platform.
- **A key does what a binding does, and nothing more.** The surface sends no text update for Enter, Backspace, Delete, Tab or a movement key: in a view with no keymap they change nothing, as on cm6's EditContext path (F0708 and F1573 of `input`, under the patch of §4.7).
- **What the surface delivers.** A text update: the replaced range, its text, the new selection (`textupdate`). A replacement of a range with no selection given (a spelling correction or a platform's replacement outside the marked text: macOS `insertText:replacementRange:`, TSF `SetText` with `TS_ST_CORRECTION`, `UITextInput`'s `replace(_:withText:)`), applied as cm6 applies one (`mirrors/cm6/view/src/input.ts:965-975`). The start and the end of a composition: explicit on Windows, derived elsewhere from the marked text (it appears; it is committed or unmarked). Format ranges of the marked text, each with an underline style and thickness (`textformatupdate`, `domobserver.ts:639-656`), from the platform's attributes (macOS marked-text attributes, TSF display attributes, IMM32 `GCS_COMPATTR`, Wayland's `preedit_hint`). A request for character bounds (§3.5).
- **What the core asks the surface.** At cm6's moments and with its values: the window's text replaced (`updateText`), the marked text moved (`update_marked_text`, Ferrum's own), the selection (`updateSelection`), the selection's bounds (`updateSelectionBounds`, `domobserver.ts:676`), read in a measure the core requests after each change of geometry, document or selection (`:730`), the character bounds answered. The surface keeps the window's text and selection, as an `EditContext` keeps them, answers its platform's synchronous queries from them (the text of a range, the selected and marked ranges, the first rectangle of a range, the index at a point through `posAtCoords`), and turns each order into its platform's notification (macOS `invalidateCharacterCoordinates`, TSF `OnTextChange`, `OnSelectionChange` and `OnLayoutChange`, Wayland `set_surrounding_text` trimmed to the protocol's 4000 bytes and `set_cursor_rectangle`, Android `updateSelection`).

### 4.9 What the first surfaces' toolkits do not give

Facts from the `rust-researcher` run of call 7 (GPUI at rev `ae352876787d`, winit 0.30.13 and 0.31.0-beta.5, cosmic-text 0.19.0, AccessKit 0.25.2), for the first surface crate's plan. Each is work that crate does, or a change it proposes upstream; none changes §3 or §4.
- GPUI's `InputHandler` carries no composition start or end and no marked-text formatting; its macOS backend strips the attributes, its Windows backend uses IMM32 only (no TSF) and reads `GCS_COMPATTR` only for the cursor, its Wayland backend ignores `delete_surrounding_text` and sends no surrounding text, and its X11 backend ignores XIM's caret and feedback.
- GPUI wraps a line after shaping, over glyphs in visual order (`gpui/src/text_system/line_layout.rs:489-491`), so a wrapped mixed-direction line is not reordered per visual row as §3.6 requires; cosmic-text, its Linux text system, does reorder per row and display isolates marked by U+2066 to U+2069, and gives rectangles of a range per row (`LayoutRun::highlight`). CoreText's and DirectWrite's handling of the isolate characters was not verified.
- GPUI has no range-to-rectangles call (a surface builds question 14's answers from its glyphs), no key code and no W3C key value, and emits no text nodes to AccessKit.

### 4.10 Lengths the input code compares, and values the editors of a thread share

- **Lengths compared count UTF-16 code units** (Q115, Q116), where the comparison chooses what the person editing gets: the change against a third of the selection and the change's end within 10 of the selection's end, in `applyDefaultInsert` (`mirrors/cm6/view/src/domchange.ts:230`, `:242`); the limit of 2000 and the whole offset mode of `rectangularSelection` (`mirrors/cm6/view/src/rectangular-selection.ts:10-21`). A count in bytes would give a person writing Chinese or Portuguese another result than cm6's on the same text: a paragraph of 700 Chinese characters is 2100 bytes long, past the limit. The count reads only the text between the two ends, and a change that covers the whole selection, or inserts into a selection that is not empty, needs none. Positions, and every value the code returns, stay D1's.
- **A deletion taken for a key on Android** (`view.applyDOMChangeInner.B3`, `.B4`) is of one UTF-16 code unit beside the main selection, as cm6 counts (`mirrors/cm6/view/src/domchange.ts:200`, `:203`): `ã` and `中` are one unit, whatever their bytes, and deleting one is Backspace or Delete; an emoji of two units is not, and is deleted as text (`raw/decisions.jsonl` `view.cm6.055.d12`), until `view.imp.104`. A test for one byte would take Backspace from a person writing Portuguese or Chinese on a phone at each accented letter.
- **The other cursors' offsets after a correction** (Q110) are cm6's in cm6's unit: `raw/decisions.jsonl` `view.cm6.055.d6`, until `view.imp.055` maps them.
- **Two values are shared by the editors of a thread** (Q7, Q108, Q120): the pending prefix of a multi-stroke key (`mirrors/cm6/view/src/keymap.ts:152`) and the text of the last line-wise copy (`mirrors/cm6/view/src/input.ts:840`). Each is a private `thread_local!` of the module that uses it, no part of the public API: cm6 has one of each per JavaScript realm, which has one thread, and a view stays on the thread that builds it. One per view would lose the line copied in one pane and pasted in the other; one per process would let views of two threads, and tests that run at once, change each other's. The replayer runs each program on a thread of its own, as each ran in a fresh page.

### 4.11 A selection the platform makes

A platform can select in the text with no press the core could read: a selection handle dragged by a finger, a long press on a word, "Select all" of the system's edit menu, a screen reader or another assistive program. In cm6 the browser moves its own selection and the editor reads it back (`DOMChange.constructor`, `mirrors/cm6/view/src/domchange.ts:38-74`; `applyDOMChange`, `:130-131`, `:164-173`), on every platform, and also in a view that is not editable, where §4.3's protocol is silent. The core has one entry point for it, `ViewInput::select(anchor, head)` (§10.3), in positions of the document.

- **It gives the transaction of `view.handlers.mousedown.B8`**, items (1) to (6): none when both ends are the main range's already; the user event and the scroll from the selection's origin within its window, else `select` with no scroll; the atomic ranges skipped only with the origin `select.pointer`; the side of a cursor from the last touch where lines wrap. Two rules of the same cm6 code do not arise at a press:
  - in an editable view without the focus, the core first asks the surface for the keyboard focus, as for a press (§4.5, with §4.4's order), and then takes the selection, whether or not the focus comes (a window that is not active); it asks also when the selection is the main range already. Chrome gives an editable element the focus as a selection enters it, before cm6 reads that selection (F1998 to F2001), so cm6's condition (`:130`) meets only a browser's selection that nobody means for the editor. In a view that is not editable the focus is not asked for (F1992 to F1995);
  - while a composition runs with several ranges, it replaces the main range and the others stay (`:62`); else the new selection is the only range.
- **"Select all" names the whole document**, `select(0, length)`, never the drawn part: the anchor at the start and the head at the end, as cm6's own command `selectAll` (`mirrors/cm6/commands/src/commands.ts:454-457`) and Chrome in a document all drawn (F1976, F1977) give it. A Shift with an arrow then moves the end, in a short document and in a long one. cm6's correction of a selection that ends at the drawn part's edges (`:47-61`) repairs what a browser can select, and no surface needs it; the head it leaves at 0 in a longer document, whichever way the browser's selection ran (F2048 to F2051, F2056, F2057), goes with it, and a selection of exactly the drawn part stays as named (`raw/decisions.jsonl` `view.cm6.064.d6`).
- **An end outside the document, or inside a character, is an `Err`** and nothing changes (D13): an assistive program names positions of a text it read before.
- **What goes by the protocol instead.** The selection an input method sets in its own copy of the text (the keyboard's cursor drag; `setSelection` of Android's `InputConnection`) is a text update that changes no text (§4.8), as `EditContext` delivers it.
- A surface that draws handles sends each move of a handle, so that listeners and drawn layers follow the finger, and scrolls the editor itself when the finger is at its edge, by the same call an application has (`EditorView::scroll_into_view`).

### 4.12 What a phone's surface gives

Nothing of this is built with this crate. It is what §3 and §4 were read against, so that they serve Android and iOS (`docs/foundation/ferrum-foundation.md` §4.4). The platforms' facts are of 2026-12-31, from their documentation and sources; no device ran anything (record: `docs/decisions/ferrum-view.md` "2026-12-31 · Between S5 calls 17 and 18 (3)").

- **Selecting.** Handles, the magnifier, the edit menu, a long press and the keyboard's floating cursor are the platform's: iOS gives them to a view that implements `UITextInput` (`UITextInteraction`, also for a view that is not editable); on Android a view draws its own handles and opens the system's menu. Each ends in `select` (§4.11), its position from `EditorView::pos_at_coords`. A surface that has the platform's handles does not draw the core's (`cm-selectionHandle`, which cm6 draws on iOS because hiding the browser's cursor hides its handles).
- **A tap** is delivered as a browser delivers it: the touch, then a pointer move, a press and a release at its point, so that a widget, a gutter and a hover tooltip answer a finger. The core puts the cursor where the finger was (§4.5). A platform that puts it elsewhere (iOS, at a word's edge) sends its own `select` after it, which wins. Leaving out the first of the two would be a field of `Platform`, added if that surface shows the need.
- **Two sets of positions.** The keyboard sees the window (§4.8); a selection gesture sees the document. On iOS one object serves both, so its positions are of the document, read from the state, and the surface converts to the window's for the protocol. Offsets the platform counts in code points (`deleteSurroundingTextInCodePoints`) are converted too.
- **The keyboard's keys.** A software keyboard has no key event to give for certain. On iOS, `insertText("\n")` and `deleteBackward()` are Enter and Backspace, with no modifier; on Android a key event, or the keyboard's action, is that key, and a text that only looks like it is delivered as text and taken by the core (`view.applyDOMChangeInner.B2` to `.B4`). A Shift the keyboard holds by itself at the start of a sentence is not a modifier of Enter or Backspace (`mirrors/cm6/view/src/input.ts:175-179`). A deletion on both sides of the cursor is two text updates. A keyboard's replacement that carries a cursor (`replaceText`) is a text update, not a `replace_text`.
- **The system's commands** (its menu, `performContextMenuAction`): cut, copy and paste are clipboard events, an image the keyboard inserts is a paste with a file, and "Select all" is `select` over the whole document.
- **The keyboard's help.** Correction, capitals at a sentence's start, spelling, predictions, the kind of keyboard and the label of its action key are read from the content's attributes (`autocorrect`, `autocapitalize`, `spellcheck`, `writingsuggestions`, `inputmode`, `enterkeyhint`), as a browser reads them, smart quotes and dashes with `spellcheck`. cm6 turns the first four off (`mirrors/cm6/view/src/editorview.ts:539-542`), which suits code; an application for notes turns them on through `EditorView::content_attributes`. The surface applies a change of them to a keyboard already open.
- **A composition and a change from elsewhere** (a colleague, a completion). The surface tells the platform before and after it applies an order to its own copy of the text, which is all the platform reads, so a platform that wants to hear before a change (iOS) does. On iOS the selection cannot leave the marked text: when the core's does, the surface ends the composition. On Android, cm6 met a keyboard, Samsung's, that goes wrong when the text changes while it composes (`mirrors/cm6/view/CHANGELOG.md`, 6.36.3: autocompletion during a composition, on Chrome), and others that break a series of edits when their text is touched (the comment at `mirrors/cm6/view/src/domobserver.ts:566-570`). So the core writes nothing for a change it takes as the platform made it, the surface may hold its notices back (§4.8), and it is tried with those keyboards first.
- **The keyboard over the text.** Neither platform scrolls inside a view that draws itself. The surface makes the editor smaller (§3.2's report) or gives a visual rectangle shorter than the layout one (questions 9 and 30), and when the keyboard opens it brings the cursor into view with the effect an application has, `EditorView::scroll_into_view`. No keyboard is shown while `text_input(false)` holds.
- **Scrolling with momentum**: `raw/decisions.jsonl` `view.cm6.054.d1`.

## 5. Style (D7)

The typed form of a theme, the selectors it may use, which rule wins, and the one function by which every surface reads a look. Record: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 9 (1)"; the questions that rest on it, "· S5 call 9 (2)". The types are in the module `style` (§9.1); the skeleton gives their names, and the forms bind. The evidence, run again by any later change of this section, is in `docs/parity/ferrum-view/oracle/d7/`: `specs.cjs` lists every theme of `mirrors/cm6/*/src`, `coverage.py` checks that list, the fixtures' themes and their `style` attributes against the tables below, `cascade.mjs` compares §5.3 and §5.4 with Chromium, and `facts.html` reads the browser facts they rest on; `runs.txt` holds their outputs. `computed.html` reads those of Q208 to Q215, at three device scales, into `computed.txt`.

### 5.1 A theme

- **A spec** is an ordered list of (selector, style). A *style* holds a list of declarations and a list of nested (selector, style) pairs, both public fields with `Default` (D14). cm6's object mixes the two in one order, which nothing reads: a nested rule is emitted where it is met and the declarations of its parent last (`mirrors/marijn/style-mod/src/style-mod.js:28-44`; `view.buildTheme.B8`). A declaration is a property with its value and whether it is `!important`; a later declaration of a property in one style replaces an earlier one.
- **`EditorView::theme(spec, options)`** (`options.dark`) and **`EditorView::base_theme(spec)`** give the extensions of `view.EditorView^theme.B1` and `view.EditorView^baseTheme.B1`. The selectors are expanded as text exactly as `StyleModule` and `buildTheme` expand them (`view.buildTheme.B1` to `B6`, `B8`), quirks included (only the first `&word` of a selector is replaced; `&light` nested under `.x` gives `.xlight`), and a broken spec panics with cm6's messages, `Unsupported selector: <&word>` and `The value of a property (<key>) should be a primitive value.` (D13). `view.buildTheme.B7`, the spelling of property names, has no counterpart: a property is a variant.
- **`StyleModule`** is what the `style_module` facet holds: a shared, immutable list of rules, each its selectors as text after the expansion, its declarations, and the at-rule it stands in, if any. `Clone` gives the same module and `==` compares by pointer, as cm6 compares the object. A module made without a scope is public, since `@codemirror/language`'s highlight styles and `@codemirror/merge`'s `externalTheme` make one (`mirrors/cm6/language/src/highlight.ts:49`, `mirrors/cm6/merge/src/theme.ts:4`), and so is `StyleModule::new_name()`.
- **At-rules.** `@media` with exactly `print`, `screen` or `all` holds its rules for that medium; the caller of §5.4 says which medium it draws for. Every other at-rule is kept in the module and never applies, and so are declarations directly under an at-rule, which is what a key holding `&` there gives (Q130; `view.imp.062` changes it).
- **What Ferrum does not accept never panics.** A selector outside §5.3 is dropped alone, and the others of its comma list apply, as in a browser that knows it (for a selector that is no CSS at all a browser drops the whole rule; Ferrum does not tell the two apart, and lists both). An at-rule outside the three above, declarations directly under an at-rule, and a number its property does not allow (not finite; negative for `width`, `height` and their `min-` and `max-` forms, a padding, a border or outline width, a corner's radius, `font-size`, `line-height`, `tab-size`, `background-size`, `flex-basis` or a flex factor, and for no other property; an opacity outside 0 to 1 is clamped; a font weight outside 1 to 1000), are dropped as a browser drops them. `StyleModule::unsupported()` lists what was dropped, as text, so that a theme's author sees it, which a browser does not tell.
- **A theme class name** (`StyleModule::new_name()`) is `ͼ` (U+037C) and a counter in base 36, as cm6's. The counter is one per process, an id counter in the sense of D6. The base theme's three names are the constants `ͼ1`, `ͼ2` and `ͼ3`, and the counter starts after them. Beyond that a name promises only that no other theme of the process has it (Q142).

### 5.2 The properties

An enum, `#[non_exhaustive]`, one variant per **longhand** property of CSS, named after it. A shorthand (`padding`, `border`, `background`, …) is a function that gives the declarations CSS expands it to, the members it does not name at their initial values, so a rule is resolved property by property with nothing overlapping. Every value also takes `inherit` and `initial`. `(i)`: inherited, as in Chromium (`user-select`, which CSS computes from the parent's, among them). The initial value is CSS's; that of `color`, `font-family` and `font-size`, and the colors named by the system, are the surface's.

| Group | Properties and their values |
|---|---|
| Text | `color` (i): a color. `caret-color` (i): `auto` or a color. `caret-animation` (i): `auto` or `manual`. `font-family` (i): a list of names and of the generic `monospace`, `serif`, `sans-serif`, `system-ui`. `font-size` (i): a length, `em` and percentages of the parent's size. `font-weight` (i): `normal`, `bold`, `bolder`, `lighter`, 1 to 1000. `font-style` (i): `normal`, `italic`, `oblique`. `line-height` (i): `normal`, a factor, a length. `letter-spacing` (i): `normal` or a length. `tab-size` (i): a number of spaces or a length. `text-align` (i): `start`, `end`, `left`, `right`, `center`, `justify`. `text-indent` (i): a length, `hanging` or not. `white-space` (i): `normal`, `nowrap`, `pre`, `pre-wrap`, `pre-line`, `break-spaces`. `word-break` (i): `normal`, `break-all`, `keep-all`, `break-word`. `overflow-wrap` (i): `normal`, `break-word`, `anywhere`. `direction` (i): `ltr`, `rtl`. `unicode-bidi`: `normal`, `isolate`. `text-decoration-line`: any of `underline`, `overline`, `line-through`. `text-decoration-style`: `solid`, `double`, `dotted`, `dashed`, `wavy`. `text-decoration-color`: a color. `text-decoration-thickness`: `auto` or a length. `text-overflow`: `clip`, `ellipsis`. `vertical-align`: `baseline`, `sub`, `super`, `top`, `text-top`, `middle`, `bottom`, `text-bottom`, a length |
| Box | `display`: `none`, `block`, `inline`, `inline-block`, `flex`, `inline-flex`. `box-sizing`: `content-box`, `border-box`. `width`, `height`, `min-width`, `min-height`: `auto`, `max-content`, a length. `max-width`, `max-height`: `none`, `max-content`, a length. `padding-top`, `padding-right`, `padding-bottom`, `padding-left`: a length. `margin-top`, `margin-right`, `margin-bottom`, `margin-left`, `margin-inline-start`, `margin-inline-end`: `auto` or a length. `overflow-x`, `overflow-y`: `visible`, `hidden`, `clip`, `auto`, `scroll` |
| Border | `border-top-width`, `border-right-width`, `border-bottom-width`, `border-left-width`: a length (§5.4 says what a side of style `none` gives). `border-top-style`, `border-right-style`, `border-bottom-style`, `border-left-style`: `none`, `solid`, `dotted`, `dashed`, `double`. `border-top-color`, `border-right-color`, `border-bottom-color`, `border-left-color`: a color. `border-top-left-radius`, `border-top-right-radius`, `border-bottom-right-radius`, `border-bottom-left-radius`: one length. `outline-width`, `outline-style`, `outline-color`: as a border's |
| Background | `background-color`: a color. `background-image`: a list of `none` and images. `background-position`: a list of pairs of lengths. `background-size`: a list of pairs of `auto` and lengths. `background-repeat`: a list of `repeat` or `no-repeat` per axis. `opacity`: 0 to 1 |
| Place | `position`: `static`, `relative`, `absolute`, `fixed`, `sticky`. `top`, `right`, `bottom`, `left`, `inset-inline-start`, `inset-inline-end`: `auto` or a length. `z-index`: `auto` or an integer. `flex-direction`: `row`, `column`. `flex-grow`, `flex-shrink`: a factor. `flex-basis`: `auto` or a length. `align-items`: `stretch`, `flex-start`, `flex-end`, `center`, `baseline`. `transform`: a list of translations and scalings. `transform-origin`: a pair of lengths |
| Behavior | `cursor` (i): CSS's keywords. `pointer-events` (i): `auto`, `none`. `user-select` (i): `auto`, `text`, `none`, `all`. `visibility` (i): `visible`, `hidden`. `content`: `none`, a text or an image: what `::before` and `::after` show, or an image in place of an element's content |

- **A length** is pixels (logical, §3.1), `em`, a percentage, `vw`, `vh`, or the least of several (`min()`). **A color** is red, green, blue and alpha, `currentColor`, or a color of the system (`Highlight`, `HighlightText`). **An image** is a linear or a radial gradient, or an SVG document as text. Each of the three enums is `#[non_exhaustive]`.
- **The rule of the set.** Every longhand that a theme of the mirrored packages, a theme or a `style` attribute of the fixtures, or cm6's own code writes to an element Ferrum's surfaces draw, with the longhands a shorthand among those sets to a value it names. A property is added when a consumer needs it, which breaks no caller. `caret-animation` is CSS's name for what cm6 builds from an animation (CSS Basic User Interface level 4).
- **Left out, because they arrange a browser:**

| Property | Where cm6 uses it | Why a surface needs none |
|---|---|---|
| `animation`, `@keyframes` | the cursor layer's blink (`mirrors/cm6/view/src/theme.ts:125-133`) | the core gives the period and the restarts (§3.4); whether the cursor blinks is `caret-animation`: the base theme gives `.cm-cursorLayer` `manual` and `&.cm-focused > .cm-scroller > .cm-cursorLayer` `auto` |
| `--*`, `var()` | `--scroll-offset` and the `transform` that reads it (`theme.ts:53-56`) | the surface applies a deferred scroll itself (§3.2, question 11); a Rust theme names its colors with Rust constants |
| `overflow-anchor`, `contain`, `-webkit-user-modify` | `theme.ts:52`, `:103`, `:73` | they stop a browser from moving the scroll, hint its layout, and set what its editing accepts. What the last one does to `white-space` is a rule of §5.4 |
| `list-style` | the completion list | no surface draws list markers; `display: list-item` is read as `block` |
| `word-wrap` | `theme.ts:65` | the old name of `overflow-wrap`; the reader (§5.5) takes it as that |

- **The base theme** (`view.baseTheme.B1`, `B2`; `view.tooltipBaseTheme.render.B1`; `hideNativeSelection`) is cm6's, rule by rule and in its order, less the declarations of the table above and four rules: `.cm-scroller > *` (only the variable), `.cm-content[contenteditable=true]` (only `-webkit-user-modify`), `.cm-widgetBuffer` (the drawn model has none, §3.5), and `.cm-announced` with its `@media print` form (announcements go to assistive technology, not into the drawing). A `_fallback` declaration is left out: the one after it always applies. The rules that place the editor's own parts (the flex rows, the sticky gutters, the stacking) stay: §3.4 rests on them, and a theme overrides them as in cm6 (`.cm-scroller` with `overflow: auto`, `&` with a `height`). A surface may arrange those parts by its own means where the result is the one these rules give.

### 5.3 The selectors

A comma list of complex selectors: compound selectors joined by a descendant (space) or child (`>`) combinator. A compound holds an element name or `*`, then any of: `.class`; `[attribute]` and `[attribute=value]`, the value quoted or a name; `:hover`, `:active`, `:focus`; `:first-child`, `:last-child`, `:nth-child()` with a number, `odd`, `even` or `an+b`; `:not()` and `:is()` with a list; and at the end of the last compound one of `::before`, `::after` (also with one colon) and `::selection`. Names take CSS's escapes and any non-ASCII character. Element and attribute names ignore ASCII case; classes and values do not.

It accepts every selector of the mirrored packages' themes and of the fixtures' (`cascade.mjs`, `coverage.py`). Left out until a theme needs one: `#id`, `+`, `~`, `:has()`, `:where()`, the other attribute operators, other pseudo-classes. The parser and the match of a selector against an element are public: a dialog's focus target is found with them (§3.4).

### 5.4 Which rule wins, and what a surface gets

One pure function of `ferrum-view` resolves a look; every surface and the replayer's fake call it, and the core's logic never does (D7).

- **The rules of an editor** (`StyleRules`): the default look of elements (below), the core's base theme, then the modules of the `style_module` facet from the lowest precedence to the highest (`view.EditorView.mountStyles.B1`). It is a value of the view, made again when `mountStyles` would mount (`view.EditorView.mountStyles.B3`), and compares by pointer, so a surface knows when to drop what it kept. It holds what this editor's configuration holds and nothing of another editor or of an earlier configuration (Q149). A list of modules gives one too, for elements an application draws outside an editor (`externalTheme`).
- **What it is asked with**: the element's path from the editor's outer element down, each step with its name, its class string (split at whitespace), its attributes, which of hover, active and focus it is in, and its place among its parent's children; the pseudo-element, if any; the medium; the window's size and the number of device pixels to a logical one; and the resolved style of the parent (for `::selection`, the parent's `::selection`). Which steps the drawn pieces give: §6.6.
- **Which declaration wins**, property by property: an `!important` one over any other; among equals, one of the element's `style` attribute over a rule's; then the more specific selector (the count of classes, attributes and pseudo-classes, then that of element names and pseudo-elements; `:is()` and `:not()` count as the most specific of their list; a rule counts with the most specific of its selectors that match); then the later rule. The two `inline` properties are written to the side the element's `direction` names, and compete with that side's own.
- **What it gives**: a struct with a field per property. A property no declaration sets is the parent's when inherited, else initial. Font sizes, every `em` and a percentage of `line-height` are in pixels, counted on the element that declares them and inherited so (Q208); `bolder` is resolved, `vw` and `vh` are taken from the window's size. Any other percentage, `auto`, and a color of the system stay as they are: their value is the layout's and the surface's. Four values need more:
  - *`currentColor` stays the keyword* (Q209), so that an element that inherits it takes its own `color`; for `color` itself it is `inherit`. The struct has a function that gives a color property's color, and a surface reads colors through it.
  - *A border side's width is the declared one, and is inherited so* (Q211); while the side's own style is `none` it takes no room and nothing is drawn. The struct has a function that gives the width a side takes, 0 for such a side, and the surface and the replayer read it. An outline of style `none` keeps its width and is not drawn.
  - *A border's and an outline's width are whole device pixels* (Q212): rounded down, and one device pixel when it is above 0 and below one. cm6's caret of 1.2 px is 1 px at one and at two device pixels to a logical one. The thickness of a text decoration is not rounded.
  - *White space does not collapse in an editable content* (Q210): on the content, and on what is inside it down to an element with a `contenteditable` attribute of its own, while the content's `contenteditable` is `true`, `normal` and `pre-line` are `pre-wrap`, and `nowrap` is `pre`. Every space of the document then has its place. Elsewhere (a content that is not editable, a widget) the declared value stands.
- **A text decoration** is drawn by the element that declares it, under all the text inside it, though no element inside inherits it (CSS Text Decoration).
- **The surface's own caret and selection** are drawn with `caret-color` (`auto`: the text's color) and with the `::selection` style's `background-color` and `color` (none: the system's). `drawSelection`'s theme makes both transparent in the lines and gives them back inside a focused widget, as in cm6.
- **The default look of elements**, below every theme, for the names a mark's or a wrapper's `tagName` gives, by HTML's rendering section: `b`, `strong` `font-weight: bolder`; `i`, `em`, `cite`, `var`, `dfn` italic; `u`, `ins` underlined; `s`, `strike`, `del` struck through; `code`, `kbd`, `samp`, `tt` `monospace`; `small`, `sub`, `sup` a font size of 1/1.2 of the parent's, and `big` of 1.2, `sub` and `sup` with that `vertical-align`; `mark` black on yellow; `div`, `section`, `article`, `aside`, `header`, `footer`, `nav`, `main` `display: block` and `unicode-bidi: isolate`, which stays when a theme draws one of them `inline` (Q215). Any other name is an inline element with no look of its own. An element with a `dir` attribute (`ltr`, `rtl` or `auto`, in any case) has `unicode-bidi: isolate`, and that `direction`; the surface resolves `auto` (§3.6). The smaller size browsers give the generic `monospace` alone is not followed.
- **What it costs** is a lookup per drawn element, among the rules indexed by the class or name of their last compound; the surface keeps what it resolved, by the rule of §12.3.

### 5.5 A `style` attribute

The attributes stay strings (D7). One public reader turns the text of a `style` attribute into the declarations of §5.2, so that every surface reads it alike: declarations separated by `;` outside quotes and parentheses, comments skipped, `!important`, the properties and shorthands of §5.2 in CSS's spelling; colors as `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`, `hsl()`, `hsla()` and CSS's names; of `font` only `inherit` and `initial`. A function, a string or a comment still open where the text ends is closed there, as CSS closes it, and the declaration counts (Q214). A declaration it does not know is dropped alone, as a browser drops it. cm6's own code writes such text: `tab-size` on the content, the crosshair's `cursor`, `scrollPastEnd`'s `padding-bottom`, and the underlines an input method asks for (`text-decoration: underline wavy 2px`, `mirrors/cm6/view/src/domobserver.ts:640-652`). It reads declarations, never a style sheet: a CSS front end, a later possibility (`docs/foundation/ferrum-foundation.md` §7), would be built on it and on §5.3.

### 5.6 The replay

- A theme op's spec becomes a typed spec through §5.5's reader (`lineHeight: 1.4` read as `line-height: 1.4`). Rules recorded as text (`modules.rules`, `theme.build`) are compared rule by rule: at-rule, selectors as text, and declarations read by the same reader. A property outside §5.2 in a spec, and `null` under an at-rule, have no form: those declarations are left out of both sides, and the replayer lists each with its fixture.
- Class names made by `new_name` are compared up to a renaming, one to one within a program; the reads of cm6's counter have no counterpart (Q142).
- A computed style read from the page (`view.computed`, and the fixtures of *Theme resolution*, `plan.md` "Runs ordered") is compared with §5.4's.
- The fake answers the layout questions with the look §5.4 gives: a theme's font size, line height, padding and display reach the fixtures of every chunk that way.

## 6. What is drawn: the render model and client content

What the core gives a surface to draw, what an application's own content is, and how both are named. Record: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 10 (1)" for the form, "· S5 call 10 (2)" for the questions that rest on it. The Rust names are §9.1's and §10.2's.

### 6.1 Two trees

- **The document as drawn** (§6.2): cm6's tile tree, an immutable value the core builds from the document and the decorations. It holds the lines, which a surface draws with its text system.
- **Elements** (§6.3): everything else. The editor's outer element, its scroller and content, panels, gutters, layers, tooltips, dialogs, and whatever an application draws in a widget, a marker, a panel or a tooltip. An element is what `HTMLElement` is for cm6's code: a name, classes, attributes, inline style and children, held by a handle.
- The core builds the editor's own elements as cm6 builds them, in its structure and order (§6.6), and gives a surface typed access to each part (the scroller, the content, the gutters of each side, each panel group, each layer, each tooltip), so that no surface finds a part by its class. §3.4's requests to draw are changes to these elements; the numbers in them (a left, a top, a width, a height, a top margin) are inline style declarations of §5.2's properties. The content element's children are §6.2's tree and nothing else.

### 6.2 The document as drawn

- **A block** is a line, a block widget, a gap, or a wrapper that holds blocks. **A piece** of a line is a mark that holds pieces, a text, an inline widget, or an empty replacement. Marks and wrappers nest as cm6 nests them.

| Node | It holds |
|---|---|
| Line | its attributes (`cm-line` and the line decorations', combined), its pieces, its length |
| Mark | its element name, its attributes, its pieces, its length |
| Text | its string |
| Widget (inline or block) | the application's widget, the element drawn for it, its length, and cm6's side flags (before, after, inclusive start, inclusive end) |
| Empty replacement (cm6's `NullWidget`) | its length. It has the box of an empty `span` (inline) or `div` (block) at its place, and draws nothing |
| Gap | its height, as the height map gives it divided by the scale (`mirrors/cm6/view/src/docview.ts:487-489`), and its length |
| Wrapper | its element name, its attributes with `cm-wrapper-partial-top` where cm6 puts it, its blocks, its length |

- **Whether a line break follows** a block is kept beside the block in its parent's list, and only for a line or a widget, never for a wrapper (Q151): cm6's builder sets the flag on nothing else (`mirrors/cm6/view/src/buildtile.ts:127`, `:140`, `:146`, `:151`).
- **Lengths** (Q143). A line's, a mark's or a wrapper's length is the sum of its children's and of the breaks between and after them, computed when the node is complete, before anything reads it. That is the value cm6's `CompositeTile.sync` writes (`view.CompositeTile.constructor.render.B1`).
- **Positions** are never stored in a node. A reader gets them by walking from the start of the document (`DocTile.blockTiles`), so a line below an edit is the same node with another position.
- **Text under the same marks is one text node**, however the builder read it (Q150). cm6 cuts and joins text at 512 units for the browser's text nodes.
- **Nodes are reference counted and compared by pointer.** A line or a widget that cm6 keeps whole (`Reused.Full`) is the same node after the update. A surface keeps what it computed for a node (a shaped line) for as long as it meets the same node.
- **Leaves that are not drawn.** cm6's widget buffers and the break at a line's end stay in the core's tree as leaves of no length (§3.5). A surface's reading of the tree passes over them; §6.6 counts them.
- **No recursion on data.** Marks and wrappers nest as deep as the decorations make them, so building, walking and dropping this tree is iterative (D11 (a)). So is dropping a tree of elements, which an application may build from a document.

### 6.3 An element

- **A node** of an application's content is an element or a text. A handle to it is cheap to clone, compares by identity, and changes the node it names, as a DOM reference does. It belongs to the thread of its view: it is neither `Send` nor `Sync` (D6). No state, decoration, widget or marker holds one.
- **What an element holds**: a name in ASCII lower case; attributes, strings under a name, `class` among them; an inline style, kept as §5.2's declarations, set one by one or read from a `style` attribute by §5.5; its children in order; listeners (§6.5); and, for `input` and `textarea`, the current `value` and `checked`, which the surface writes as the person edits the field, before it delivers the event.
- **What it offers**: what cm6's packages call on a DOM node. Append, insert before, remove, replace the children, set the text; parent and children; read, set and remove an attribute, a class or a style declaration; the first descendant that matches a selector of §5.3; whether it contains another. A node has one parent at most: inserting it elsewhere moves it. The outermost element an application gives answers no parent, since what holds it is the core's: so no client puts a child in a layer, a panel group or a line. Inserting a node into itself or into its own descendant panics (the DOM throws there).
- **What needs the surface** is asked through the view, for an element that is drawn: its box and its rectangles (question 14 of §3.2), the scroll offset of an element that scrolls, read and set (question 11), the keyboard focus, and selecting a field's text.
- **What the names mean.** A surface gives `button`, `input` (`text` and its relatives, `checkbox`, `radio`), `textarea`, `label` and `form` the behavior they have in a browser: activation by the pointer and the keyboard, editing by its platform's text field, a label acting on its field, Enter submitting a form. `br` breaks a line. Every other name is a box with §5.4's default look. `title`, `role` and the `aria-` attributes reach the platform's hints and its accessibility tree.
- **Native content.** An element may carry a value of a type one surface defines (a GPUI element's builder, a texture, another editor). That surface draws it in place of the element's children, inside the element's box, and measures it; the core never looks at it. A surface that does not know the type draws the children, which are the fallback. Images, tables laid out by a toolkit and embeds that are views of their own are given this way until a neutral form is added, which breaks no caller. There is no reading of HTML text.
- **Changes reach the surface by themselves.** An element counts its changes and those of its descendants, so a surface sees which subtrees to lay out again. The first change of a drawn element since the last frame tells the surface that a frame is needed, as a browser repaints without being asked. As in cm6, the editor's own geometry follows only at the next measure, which an application asks for (`mirrors/cm6/view/src/decoration.ts`, the comment of `WidgetDecorationSpec.block`), until `view.imp.066`.
- **A listener that holds its own element keeps it alive**, since handles are counted and nothing collects cycles. The listener receives the element it is on, and a weak handle exists for the rest; the documentation says so.

### 6.4 What an application gives (Q29)

Each cm6 member that takes or returns a DOM node takes or returns an element. When and how often each is called is cm6's.

| cm6 | In Ferrum |
|---|---|
| `WidgetType` (`mirrors/cm6/view/src/decoration.ts:98-164`) | a trait, `Send + Sync` since a decoration set holds it. It makes its element for a view; compares itself with another widget of its own type by `PartialEq`, which has no default (§9.3); updates an element drawn for another widget of its own type (the default: it cannot); gives its estimated height, its line breaks, which events the editor ignores, and its own coordinates or none; and is told when its element is dropped. A widget of another type never reaches its comparison or its update, as cm6's `constructor` tests ensure (`decoration.ts:127-129`, `buildtile.ts:337`) |
| `GutterMarker.toDOM`, `destroy` (`gutter.ts:22-30`) | the same, giving an element or a text, or nothing for a marker that only adds a class |
| `TooltipView.dom`, `Panel.dom` (`tooltip.ts:497`, `panel.ts:34`) | the element the value made once and holds for its life; its `update` changes it |
| `LayerMarker.draw`, `update` (`layer.ts:18-26`) | makes its element, placed by its own inline style; updates it from a marker of its own type (`view.imp.012`). `RectangleMarker` is one of them |
| `LayerConfig.update`, `mount`, `destroy` (`layer.ts:201-212`) | receive the layer's container as a handle that reads and writes its classes, attributes and inline style, except `z-index`, and offers no children (Q63) |
| `SpecialCharConfig.render`, the content of `placeholder` | a function that makes an element; `render` gives an `Option`, and `None` takes the default drawing, as a function that returns nothing gets in cm6 (`mirrors/cm6/view/src/special-chars.ts:158`). `placeholder` also takes a text; a ready-made element, which cm6 clones for each view (`placeholder.ts:14-17`), is written as the function that makes it, since a state cannot hold one |
| the dialog's `content`, and the forms its result gives | a function that makes the element; the result is the `form` element, whose fields are read from it |

- **When a widget is drawn again** (Q132) is cm6's, call for call: which old widgets are candidates and in which order, the comparison before the update, and the drop (`view.WidgetType.toDOM.B1` to `B3`, `updateDOM.B1`, `destroy.B1`, `view.TileCache.findWidget.render.B1` to `B5`). An embed whose comparison holds is not rebuilt at a keystroke. Where an unchanged widget is rebuilt all the same is `view.imp.063`.
- **A widget's element** gets the attribute `contenteditable` with the value `false` when it is made (`view.WidgetType.toDOM.B4`): the text in it is not the document's.
- **The core reads this content where cm6 does**, by §5.3's selectors, so every surface agrees and headless tests see it: a tooltip's arrow (Q156, `view.tooltipPlugin.createTooltip.B2`, `tooltip.ts:242`, `:334`), a dialog's focus target (§3.4), `getDialog`'s class.

### 6.5 Events in content

- With an event that has a place, the surface gives its **target**: the innermost element that holds it, or the node of §6.2's tree, or nothing of the editor. Questions 22 and 23 of §3.4 are then read by the core from the target, by walking up; the surface gives the box. In the same way the surface names the element that holds the focus, and the core answers question 24.
- **The core delivers the event** from the target outward: to each element's listeners for its type, in the order they were added, then, when it comes from the document, to the editor's own handlers, unless a listener stopped it or prevented its default, or the widget it came through ignores it (`eventBelongsToEditor`, `mirrors/cm6/view/src/input.ts:511-519`). The surface runs no listener, so a button in a panel does the same on every surface and in a headless test.
- A listener receives the event, the element it is on and the view, which it may update. The event types are §9.7's. A panic of a listener is §1.4's: cm6 leaves it to the browser.
- An event inside native content goes to that content first, by the surface's own means. What it does not take arrives here with the element that carries it as the target.

### 6.6 The path of a drawn piece

§5.4 is asked with the path from the editor's outer element to the piece. Every element gives its own step (name, classes, attributes, place among its parent's children). The core gives this structure:

- the outer element, a `div` with `cm-editor`, the theme classes and the editor's attributes. Its children, in order: the top panels' `div`; the announcements' `div` (`cm-announced`, `aria-live`), which is not drawn and goes to assistive technology; the scroller; then the bottom panels' `div` (`panel.ts:168`) and the tooltips (`tooltip.ts:250`), in the order cm6 inserts them;
- the scroller, a `div` with `cm-scroller`. Its children: the gutters before, the content, then the gutters after, the layers and the drop cursor in the order cm6 appended them;
- the content, a `div` with `cm-content` and the content's attributes. Its children are §6.2's blocks;
- a line is a `div`, a gap a `div` with `cm-gap`, a mark or a wrapper its own element name with its attributes, a widget its element, and an empty replacement a `span` or a `div`. A text is no step.

**Places are counted over the core's tree**, with cm6's widget buffers (`img`) and the break at a line's end (`br`) where cm6 has them. So `:first-child`, `:last-child` and `:nth-child()` match what they match in cm6: a widget with a buffer before it is not its line's first child. A text counts for nothing, as in CSS.

### 6.7 How a piece is named

Wherever §3 names a drawn piece, the name is the node itself: an element's handle, or a node of §6.2's tree. A question about a node is asked only while it is drawn. A node a surface gives back that is no longer drawn (an event that crossed an update) counts as nothing of the editor, as a DOM node cm6's tree does not own does (`mirrors/cm6/view/src/tile.ts:195-209`). The source of a covered margin (question 25) is the element it was measured on.

## 7. Text searched and measured by amounts

Written at S5 call 11. Record: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 11 (1)".

### 7.1 A pattern

`MatchDecorator` and `highlightSpecialChars` take patterns where cm6 takes a `RegExp`:

```rust
/// What a `MatchDecorator` looks for in a text.
pub trait MatchPattern: Send + Sync {
    /// The first match that starts at `from` (a byte offset on a character boundary) or after it. What stands
    /// before `from` in `text` is seen by anchors and word boundaries.
    fn find_at(&self, text: &str, from: usize) -> Option<PatternMatch>;
}

/// Where a pattern matched: the whole match, then each group, `None` for a group that took no part.
pub struct PatternMatch { pub range: Range<usize>, pub groups: Vec<Option<Range<usize>>> }

impl MatchPattern for regex::Regex { /* captures_at */ }
```

- **`regex` is the engine** (1.x, MIT or Apache-2.0), a dependency of this crate, used by the core's own patterns too. Its search takes time in proportion to the text, so a pattern an application writes carelessly slows typing and never stops it. It has no look-around and no back-reference; an application that needs them implements the trait over another engine (`fancy-regex`), or decorates one group of the match with `decorate`.
- **What a client's function receives** is the searched text, the `PatternMatch` in it and the match's position in the document: cm6's `match.input`, `match.index` and `pos`. Which text that is, a whole line or a piece of one, is cm6's in each path until `view.imp.071`.
- **What makes the decorations** is one sum with three cases: a decoration, a function that returns an `Option`, or `decorate`. `boundary` is a function from a `char` to a `bool`.
- **`highlightSpecialChars`** takes `Arc<dyn MatchPattern>` for `special_chars` and `add_special_chars`. Given both, the match that starts first wins, and `special_chars` where both start at one place: what cm6's joined expression `a|b` finds. Two configurations conflict when they give different `Arc`s (`Arc::ptr_eq`), as cm6 compares the objects.
- **The core's own patterns** keep JavaScript's classes: `\s` is `[\s\u{FEFF}--\u{85}]` in `regex`'s syntax. The replayer writes the fixtures' expressions the same way (`\d` is `[0-9]`, `\w` is `[0-9A-Za-z_]`, `\b` is `(?-u:\b)`).

### 7.2 Amounts

D1's clause on amounts holds for every number of cm6's code that is added to a position or compared with a length. In this crate they are:

| Amount | Where |
|---|---|
| `maxLength`, 1000 unless given | `matchRanges`, `mirrors/cm6/view/src/matchdecorator.ts:20-21` |
| 1000, the changed span that rebuilds | `updateDeco`, `matchdecorator.ts:111` |
| 20, the replaced range that splits a line or the visible ranges | `mirrors/cm6/view/src/viewstate.ts:569`, `:637` |
| the margins and lengths of line gaps | `viewstate.ts:457-535` (`view.cm6.004.d1`) |
| 4096, the line whose bidi order is computed | `mirrors/cm6/view/src/editorview.ts:1256` (`view.cm6.044.d1`) |
| the lengths compared in input code | §4.10 |
| the lengths the height estimates divide, share and compare: a line's, a gap's, the collapsed part's, the 10 under which an edited line keeps its height | `mirrors/cm6/view/src/heightmap.ts:25`, `:31`, `:327`, `:347`, `:369-372`, `:383-384`, `:401-403`, `:415-417` |

- A text of `n` bytes holds at least `n / 3` and at most `n` UTF-16 units, so most comparisons are settled without counting; the rest read only the text between the two ends.
- The 20 is passed to `RangeSet::spans`, which has no text and counts bytes. Points of at least 20 bytes and fewer than 20 units are first taken out of the sets passed (`RangeSet::update` with a filter over the viewport). With a minimum size `spans` skips smaller points and every mark (`mirrors/cm6/state/src/rangeset.ts:640`), so taking them out gives what cm6 gives. A document without such a point pays one look at each set's largest point.

### 7.3 Counting for the height estimates (Q50)

- An unmeasured gap can be the whole document, and a query in it counts its characters at each call, so the count has to come without a scan. `ferrum-state`'s `Text` keeps, in each node of its tree, the UTF-16 units under it, as it keeps lines and bytes, and answers in the time of `line_at`: the units between two positions, and the position a number of units after another (a unit inside a pair gives the boundary before it). This is asked of `ferrum-state`'s code delta (`plan.md` "After S6"), which names the two methods. The readers of D13 for a platform's or a language server's UTF-16 positions use them too.
- A measured or estimated line's node keeps the units of its text and of its collapsed part beside its length in bytes, which `replace` compares with the new node's.
- Offsets in the map, and every `BlockInfo`, stay in D1's bytes. `block_at`'s guess (`heightmap.ts:383`) is a number of units turned into a position; only the line it falls in is used.
- `line_block_at` past the document's end panics while the last line is unmeasured, as cm6 throws, with cm6's message (`Invalid position <pos> in document of length <n>`), and otherwise returns the last line (Q54); its `# Panics` says so until `view.imp.076`.

### 7.4 Documents of 1,000,000,000 positions or more (Q162)

- cm6 cannot open one: building its height map does not end. Ferrum's view is built, since `RangeSet::spans` returns for such a bound (`docs/parity/ferrum-state/raw/decisions.jsonl` `state.cm6.190.d2`).
- A walk over a cursor of a range set asks for its value first and reads its position only when there is one, as cm6 does in the gutters (`mirrors/cm6/view/src/gutter.ts:276`) and the block wrappers (`mirrors/cm6/view/src/buildtile.ts:200`). An ended cursor's position, 1e9, is compared with nothing. That is what ends the walk on a line beyond it, and what lets `state.imp.006` raise the bound without a change here.
- No fixture can show it. The reference is the result just below the bound, where cm6 draws the last line's marker and number (`docs/parity/ferrum-view/oracle/cm6/gutter/probe-mut-unrecorded.ts`, case `nearFar`); the rows that survive because of it (`gutter` 158, `render` 121) stay as recorded.

## 8. Tooltips and hover

Written at S5 call 12. Record: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 12 (1)". Placement is §3.4's.

### 8.1 Which box shows which tooltip

- **One function, one box.** A tooltip keeps its box across updates when its `create` is the same shared function (`raw/decisions.jsonl` `view.cm6.221.d1`). Two tooltips of an update that share one function share one box, which is updated and destroyed once for each, as in cm6, until `view.imp.080`. So the core holds boxes by shared handles, not one owned value per tooltip.
- **Stacking.** A new box goes directly under the box of the tooltip before it in the list, and on top of all when it is the first. A kept box does not move (`view.TooltipViewManager.update.B3`, `B4`), until `view.imp.081`.
- **The arrow** is decided when a box is made (`view.showHoverTooltipHost.B3`), until `view.imp.079`.

### 8.2 A hover source that answers later

- **What a source gives.** Nothing, tooltips, or a future of tooltips. The source itself is `Send + Sync`, since the configuration holds it; the future is not, since it runs on the view's thread. A source that asks another thread or a server awaits its channel.
- **Who runs the future.** The core starts no thread and has no executor (D6). It keeps the future and asks the surface to poll it: an entry point of §1.4, which the surface calls once after the request and again each time the future's waker fires, on its own event loop. The core never polls inside the call that made the request, so an answer that is ready at once arrives after that call, as a promise's does. The entry point serves any later answer the view waits for, not the hover's alone; it is `poll()` (§10.4).
- **When the answer comes**, it is shown only if the request is still the one pending (`view.HoverPlugin.activateHover.B2`). A request that was replaced is polled to its end and its answer ignored, as cm6's promise runs on (`view.imp.084`). `destroy` drops every future.
- **Failure.** The future's output is a `Result`, and its error takes the place of the promise's rejection: reported with `log_exception` and the context `hover tooltip`. A panic while it is polled is caught and reported the same way. The failed request stays pending, so the next update asks the source again 20 ms later, as in cm6, until `view.imp.083`.

### 8.3 Options

- `hide_on_change` is a `bool`: cm6's third value, `"touch"`, is read only for being true (D12, Q73; `view.hoverTooltip.B3`). The fixtures that pass it pass `true`.
- `hover_time` is a `Duration`, by the reason of `raw/decisions.jsonl` `view.cm6.051.d1`; zero gives cm6's default of 300 ms, as `options.hoverTime || 300` does (`tooltip.ts:867`).

## 9. The crate: modules, core types, the form of each cm6 idiom

Written at S5 call 13. Record: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 13 (1)" for the view and who holds it, "(2)" for the types an application implements, the names and Q2 and Q3, "(3)" for commands and events (Q202), "(4)" for the surface. The forms that rest on the compiler are compiled and run in `docs/parity/ferrum-view/oracle/design/forms.rs`, whose header says how. The skeleton writes every signature from here; the consultant approves it. `docs/parity/ferrum-state/design.md` §3 holds here too, and this section gives only what this crate adds.

### 9.1 Modules

One module per cm6 source file that has something in scope; each public item is also exported at the crate root, as in `ferrum-state`. Everything cm6 marks `@internal` or does not export is `pub(crate)`.

| Module | cm6 file | Public | `pub(crate)` |
|---|---|---|---|
| `editorview` | `editorview.ts` | `EditorView`, `WeakEditorView`, `EditorViewConfig`, `DispatchSpec`, `TabFocusMode`, `ScrollPosition`, `ScrollIntoViewOptions` and the types of its fields | the update and measure cycle, `mount_styles`, `update_attrs` |
| `extension` | `extension.ts` | `Command`, `command_from_state`, `ViewPlugin`, `PluginValue`, `PluginSpec`, `ViewUpdate`, `MeasureRequest`, `MeasureKey`, `log_exception`, the function and source types of the facets (§9.4) | `PluginInstance`, `ScrollTarget`, `ChangedRange`, `UpdateFlag`, `get_isolated_ranges`, `get_covered_margins`, the facet statics |
| `decoration` | `decoration.ts` | `Decoration`, `DecorationSet`, `DecorationSpec` and its four specs, `WidgetType`, `AnyWidget`, `BlockType`, `BlockWrapper`, `BlockWrapperSpec` | the side constants, `add_range` |
| `attributes` | `attributes.ts` | `Attributes` | `combine_attrs`, `attrs_eq` |
| `heightmap` | `heightmap.ts` | `BlockInfo`, `BlockInfoType` | the height map and its oracle |
| `viewstate` | `viewstate.ts` | | `ViewState`, `Viewport`, `LineGap`, the scaler |
| `docview` | `docview.ts` | | `DocView`, `BlockGapWidget`, the measures of drawn lines |
| `tile`, `buildtile` | `tile.ts`, `buildtile.ts` | | the tree of §6.2 as the core uses it, with buffers and breaks; `TileBuilder`, `TileCache` (widgets only) |
| `cursor` | `cursor.ts` | | motion, `pos_at_coords`, `skip_atoms` |
| `bidi` | `bidi.ts` | `BidiSpan`, `Direction` | `compute_order`, `move_visually` |
| `input` | `input.ts` | `MouseSelectionStyle` | `InputState`, the handlers, `MouseSelection` |
| `domchange` | `domchange.ts` | | `apply_default_insert`, `find_diff` |
| `textinput` | `domobserver.ts` (`EditContextManager`) | `TextUpdate`, `TextFormat` | the window of §4.8 |
| `keymap` | `keymap.ts` | `KeyBinding`, `KeyBindings`, `KEYMAP`, `run_scope_handlers` | the compiled map |
| `dom` | `dom.ts` | `Rect` | `get_scale`, the walk of §3.5 |
| `drawselection`, `dropcursor`, `specialchars`, `scrollpastend`, `activeline`, `placeholder`, `layer`, `matchdecorator`, `rectangularselection`, `tooltip`, `panel`, `dialog`, `gutter`, `highlightspace` | `draw-selection.ts`, … | what each exports, its config structs, and the traits and handles of §9.3 | the rest of the file |
| `theme` | `theme.ts` | | the base theme, the `theme` facet, `build_theme` |
| `style` | `@marijn/style-mod` and §5 | the types of §5: the spec, the properties and their values, `StyleModule`, `StyleRules`, the selector, the reader of a `style` attribute | the parser's parts |
| `element` | (§6.3) | `Element`, `WeakElement`, `Node` | |
| `drawn` | (§6.2) | `DrawnEditor` and the nodes of §6.2 | |
| `event` | the DOM's events | `Event`, `AnyEvent`, `EventType`, the data of each kind and the constants (§9.7), `DomEventHandlers` | |
| `surface` | the DOM (§3) | `Surface`, `ViewInput`, `Outcome` and the types of the answers (§10) | |
| `pattern` | JavaScript's `RegExp` (§7.1) | `MatchPattern`, `PatternMatch` | the core's own patterns |
| `error` | the throws of every file | `Error` | |
| `__test` | cm6's `@internal` members that tests read, and `run_press_handlers` (§4.7, Q204): the first half of the entry point of a press | under the feature `__test` only (D15) | |

`browser.ts`, `domreader.ts` and the rest of `domobserver.ts` have no module: what is kept of them is `Platform` (§4.6) and the reports of §10.3. The public items that cm6 does not export (`style`, `element`, `drawn`, `event`, `surface`, `pattern`) are `/// ferrum-only`, citing D4, D7 or D8, or `/// cm6 contract:` where each stands for one DOM API.

Dependencies: `ferrum-state`, `regex` 1 (§7.1). No other. Of the tests alone: the fake of §11.1, whose own are this crate, `ferrum-state` and `unicode-bidi` 0.3 (MIT or Apache-2.0).

### 9.2 The view, and who holds it

- **`EditorView` is one owner's.** It is not `Clone`. Every method takes `&self`, and what changes is held in cells inside: `dispatch`, `update`, `set_state`, `request_measure`, `focus` among them. A callback receives `&EditorView` and may call any of them, as in cm6, where a key handler dispatches and goes on reading the view it changed. A getter returns a value (`state()` a clone of the handle), never a guard.
- **No cell is borrowed while foreign code runs.** The view holds no borrow of any of its cells while it calls application code or a method of the surface. So no call an application makes from a callback fails for a reason cm6 does not have. Each re-entry cm6 refuses panics with cm6's message (`Calls to EditorView.update are not allowed while an update is in progress`). The table of §11.2 holds what each public method gives when each kind of callback calls it.
- **An update from inside an update's preparation.** `update` refuses a call from inside only once it has begun to change the view. Before that it computes the transactions' states and asks the `focus_change_effect` functions, and a function called there (`hide_on`, `until`, a field that holds the view) may update the view, as in cm6. The inner call stands. The outer one then holds a transaction of a state the view no longer has, and panics with `StaleTransaction`, having changed nothing: `update` compares the view's state with the one it started from after each of the two steps, by identity (`raw/decisions.jsonl` `view.cm6.014.d3`, `view.imp.100`).
- **A position the core holds across an application's call** is used after it as cm6 uses it, against the document the view then has: a drop whose `drag_moves_selection` function changes the document (`mirrors/cm6/view/src/input.ts:735-752`), a typed text whose handler does and returns `false`. The text can land at another place, the change can be out of range (`ferrum-state`'s panic), and a byte offset can fall inside a character (D1's panic); the entry point returns either (§1.4) and that input is lost. `view.imp.101` and `view.imp.102` end it.
- **Later work goes through a weak handle.** `view.weak()` gives a `WeakEditorView` (`Clone`, of the view's thread). `weak.with(|view| …)` runs its function with the view and returns `Some`, or returns `None` once the view was destroyed or dropped. It is what a timer, an answer from a server or a surface's late event holds, and the only way to keep a view beyond a call: a plugin cannot keep the view alive by storing it.
- **`destroy(self)` returns the view's last `EditorState`**, which a cm6 application still reads from the destroyed view. An application that saves on close needs no call before it.
- **A view destroyed by its own callback** (a command that closes the tab). The owner takes the view and destroys it while one of its calls is still running, and that call's `&EditorView` stays valid until it returns. `destroy` does its work at once, as in cm6. After it, that reference gives: the last state; no plugin; from `update`, `dispatch` and `set_state` the state stored and nothing else (`mirrors/cm6/view/src/editorview.ts:264-267`, `:360-363`); from `request_measure` nothing; from a question about what is drawn, the answer for a view with nothing drawn (`None`, or the numbers the view last held). It asks the surface nothing more, and no such call panics.
- **A plugin that asks for itself while it is being made** (`view.plugin(&p)` inside `p`'s `create`, directly or through another plugin's) gets `None` (`raw/decisions.jsonl` `view.cm6.018.d1`).

### 9.3 What an application implements

| cm6 | In Ferrum | What holds |
|---|---|---|
| `PluginValue`, `TooltipView`, `Panel`, `MouseSelectionStyle` (objects of a view, with state of their own) | a trait with cm6's name and members, each optional one a method with cm6's default; **every method takes `&self`**, and the implementer keeps what changes in a `Cell` or a `RefCell`. The view holds `Rc`s: `view.plugin(&plugin) -> Option<Rc<V>>`, `get_tooltip` and `get_panel` an `Option<Rc<dyn …>>` that the caller reads as its own type through `Any` (a supertrait) | cm6 calls such an object while one of its methods runs: a handler that dispatches updates its own plugin, and `view.plugin(self)` inside `update` returns the value (`view.PluginInstance.update.B3`). `&mut self` would make the first impossible and the second a panic. Shorter forms are `view.imp.093` |
| `WidgetType`, `GutterMarker`, `LayerMarker` (values cm6 compares with their own kind) | a trait with cm6's name and the supertraits `PartialEq + Send + Sync + 'static`, whose `update_dom` and `update` receive the older value as `&Self`, and a handle `AnyWidget`, `AnyGutterMarker`, `AnyLayerMarker`, `From` every implementer (N19) | cm6's `a.eq(b)` is `a == b` between handles: the same allocation, or the same type and equal by the type's `PartialEq` (`mirrors/cm6/view/src/decoration.ts:127-129`). A value of another type never reaches the implementer's code. `handle.downcast_ref::<W>()` is cm6's `instanceof` |
| `WidgetType.eq`, `GutterMarker.eq`, whose default says "never equal" | no default: the implementer writes `PartialEq` or derives it (N10) | a widget that must always be drawn again returns `false` from `eq`. Deriving it gives the comparison cm6 asks each author to write by hand; a second method beside `PartialEq` would leave a widget that derives it redrawn at each update with nobody told |
| `GutterMarker` as the value of a range set | `AnyGutterMarker: RangeValue` with cm6's `point` and side | |
| `Decoration` | a closed type: a shared, immutable value of one of cm6's three kinds, made by `mark`, `widget`, `replace` and `line`; `RangeValue`; `==` compares what cm6's `eq` compares for the kind | nobody adds a kind (Q161). `spec()` gives a `DecorationSpec`, an enum of the four specs |
| the metadata cm6 lets a client add to a decoration's `spec` | the field `data: Option<Arc<dyn Any + Send + Sync>>` of each spec, read with `decoration.data::<T>() -> Option<&T>` | never compared, as in cm6 |
| a view plugin's class (`ViewPlugin.fromClass(C, spec)`) | `ViewPlugin::define(C::new, spec)`: a constructor is a function in Rust (N22, `view.cm6.098.d1`) | |

`ViewPlugin<V, Arg = ()>` is a definition with identity (`ferrum-state`'s §3): `of(arg)` gives an extension, and a plugin without argument converts into one, with `extension()`. `create` is `Fn(&EditorView, &Arg) -> V`.

### 9.4 Functions, unions and objects

- **A function a state or a decoration holds** (a facet's input, a widget's field, a config of an extension) is `Fn + Send + Sync + 'static`. One that only a view or what it draws holds (`dispatch_transactions`, a listener on an element, a measure request, the handler of a dialog's result) is `'static` alone, `FnOnce` when it is called once (D14).
- **A function given as a facet input** is a public alias of `ByAddress<dyn Fn(…)>` named after the facet (`UpdateListener`, `InputHandler`, `ScrollHandler`, …), written `EditorView::UPDATE_LISTENER.of(UpdateListener::new(Arc::new(|update| …)))`: the compiler infers the arguments. No shorter constructor is added. A list or an object cm6 compares by identity is a `ByAddress` too: `KeyBindings` is `ByAddress<[KeyBinding]>`, a tooltip in `SHOW_TOOLTIP` is a `ByAddress<Tooltip>` (`view.cm6.221.d1`).
- **A set or a function that gives one** is an enum named `<Value>Source` with the variants `Set` and `Function`: `DecorationSource` (`decorations`, `outer_decorations`, `bidi_isolated_ranges`), `BlockWrapperSource`; for attributes `AttributeSource`, `Attributes` and `Function`. `CursorScrollMargin` is `Both(f64)` or `Axes { x, y }`.
- **`Attributes`** is `BTreeMap<String, String>`: no result depends on the order of names.
- **`RangeSet<T>` is `PartialEq` by allocation**: two sets are equal when one is a clone of the other or both are empty. That is cm6's `===`, which its facets and fields apply to a set, so a field or a facet holds a `DecorationSet` directly. `RangeSet::eq(…)` stays the comparison of contents. It is asked of `ferrum-state`'s code delta (`plan.md` "After S6"), and its documentation says that `==` answers "is it the same set", not "does it hold the same ranges".
- **`dispatch(input: impl Into<DispatchSpec>)`**: one transaction, a list of transactions, one spec, or several (cm6's rest parameter), by `From`.
- **`EditorViewConfig`** has the fields of `EditorStateConfig` beside `state`, `scroll_to`, `dispatch_transactions` and `dispatch`, as cm6's interface extends the other; with `state`, the others of the state are not read. `EditorView::new(config, surface)`.
- **`set_tab_focus_mode(to: Option<TabFocusMode>)`**: `None` toggles; `True`, `False`, `For(Duration)` (`view.cm6.051.d1`).
- **A position and a side** cm6 types `-1 | 1` is `Side::{Before, After}` (N20): `coords_at_pos(pos, side)`, a hover source's side, the `assoc` of `pos_and_side_at_coords`. Where cm6 types it `number` (a widget's `coordsAt`), it is an `i32`.
- **`pos_at_coords(coords) -> usize`** is cm6's call with `precise` false, and `try_pos_at_coords(coords) -> Option<usize>` the one without it; the same for `pos_and_side_at_coords` (N13).
- **A `{from, to}`** (`viewport`, `visible_ranges`) is a `std::ops::Range<usize>`, which slices a text; `Rect`, `BlockInfo`, `BidiSpan` keep cm6's names, and what cm6 declares `readonly` on a class is a getter, as `Line`'s is.
- **`BlockInfo::block_type()`** returns `BlockInfoType`: `Type(BlockType)`, or `Blocks(&[BlockInfo])` for a composite line.
- **`BidiSpan::level`** is a `usize`: one level per nested isolate, with no bound. `bidi_spans(&line)` gives the `Rc<[BidiSpan]>` the view's cache holds, so asking again for a line that did not change copies nothing (`view.EditorView.bidiSpans`, F0101 and F0244 of `fixtures/motion.jsonl`).
- **`MeasureRequest<T>`** is `MeasureRequest::new(read)` with the public fields `write` and `key`; `read` and `write` are `FnOnce`, and `write` receives the `T` `read` gave. cm6 drops a request already queued by the object's identity or by an equal `key`, which it replaces: in Ferrum the key does both, since a request is consumed. `MeasureKey` is a value with identity (`MeasureKey::new()`, kept by the object that asks, as cm6 passes `this`), or a name (`From<&'static str>`).
- **An exception** (§1.2) is `Box<dyn Any + Send>`, what `catch_unwind` gives; the sink receives `&(dyn Any + Send)`. The error of a hover source's future is `Box<dyn std::error::Error + Send + Sync>`, handed on inside such a box, and `log_exception` writes its `Display`.
- **`hover_tooltip`** returns a `HoverTooltip`, an extension with the public field `active: StateField<…>`; `close_hover_tooltip(&hover)` takes it. A source returns `HoverAnswer`: `None`, `Tooltips(Vec<…>)`, or `Later` with the future of §8.2.
- **`show_dialog(view, config)`** returns `Dialog { close: StateEffect, result: DialogResult }`. `result.then(|view, form| …)` gives the handler, an `FnOnce(&EditorView, Option<Element>)`, which can hold `close`, as cm6's callers write it. The view keeps the handler, so it may hold elements. It runs from §4.8's queue after the check that closes the dialog (`view.showDialog.B2`), until `view.imp.078` turns the two round; a result nobody asked for is dropped, and `destroy` drops a handler that has not run. `then` takes `&self`: called again it adds a handler, and they run in the order given (F0164 of `fixtures/gutter.jsonl`).
- **A panel's container** (`panels({topContainer, bottomContainer})`) is an `Element` the application places in content of its own. A state holds no element, so the config holds a shared function that gives it, and cm6's test of whether the container changed (`mirrors/cm6/view/src/panel.ts:80`) compares the functions by address.
- **`PatternMatch`** (§7.1) is `#[non_exhaustive]`, made with `PatternMatch::new(range, groups)`, so that named groups can be added. The trait stays as written. A pattern whose ranges are not in the text or not on character boundaries panics where the text is sliced.

### 9.5 Ownership and threads (D6)

- **`Send + Sync`**: every value a state, a facet, a decoration, a theme or a keymap holds; every definition (`ViewPlugin`, `EventType`, the facets).
- **On the view's thread, neither `Send` nor `Sync`**, each for what it holds: `EditorView`, `WeakEditorView`, `ViewUpdate`, `ViewInput`, `DrawnEditor` and the nodes of §6.2, `Element`, `WeakElement`, `Node`, `Event<E>`, `AnyEvent`, `Rc<dyn TooltipView>`, `Rc<dyn Panel>`, a plugin's value, `Box<dyn MouseSelectionStyle>`, `HoverAnswer` (its future), `Dialog` (its result); and those that only carry a function into one call: `EditorViewConfig`, `MeasureRequest`, `PluginSpec` (its `provide`). G1's check accepts these and no other.
- **`ViewUpdate`** is passed by reference and is not `Clone`; `update.view()` gives the view.
- The crate starts no thread. Its state beyond a view: the id counters (plugins, theme classes) and the two values of §4.10.

### 9.6 Definition order

The built-in facets and fields take their ids in the order cm6's modules define them, after `ferrum-state`'s, all of them when the first one is used (`state.cm6.036.d2`). `docs/parity/ferrum-view/oracle/design/definition-order.mts` prints the order: the 24 of `extension.ts`, then `theme.ts`, `editorview.ts` (`cursorScrollMargin`; `cspNonce` is `DROP`), `keymap.ts`, `layer.ts`, `draw-selection.ts`, `dropcursor.ts`, `special-chars.ts`, `tooltip.ts`, `panel.ts`, `dialog.ts`, `gutter.ts`, each in its file's order.

### 9.7 Commands and events

**Commands** (D5). `pub type Command = dyn Fn(&EditorView) -> bool + Send + Sync`; a function item and a closure are both commands. A `KeyBinding` holds `run` and `shift` as `Option<Arc<Command>>`, and `any` as a shared function of the view and the key event. `command_from_state(command) -> Arc<Command>` makes a `Command` of a `StateCommand`: it calls it with the view's state and a `dispatch` that goes to the view, which is what every `StateCommand` receives in cm6 when a key runs it. A command that needs a view is tested on a real `EditorView` over the fake surface (§3.3), without a window.

**An event type** is a value, not a variant (Q202): `EventType<E>`, a name and the type of its data. Two are the same when both agree. `EventType::new(name)` is public, so an application or a surface adds a type the core does not know (`auxclick`, a pen's), and `EventType::non_bubbling(name)` makes one that reaches its target only, as the DOM's `bubbles` false. The constants of `event`, by the data they carry:

| Data | Constants (N21) |
|---|---|
| `KeyEvent`: `key`, `key_code`, `modifiers`, `repeat` | `KEYDOWN`, `KEYUP` |
| `MouseEvent`: `client_x`, `client_y`, `button`, `buttons`, `detail`, `modifiers`, `related_target` | `MOUSEDOWN`, `MOUSEUP`, `MOUSEMOVE`, `MOUSEOVER`, `MOUSEOUT`, `MOUSEENTER`*, `MOUSELEAVE`*, `CLICK`, `DBLCLICK`, `CONTEXTMENU` |
| `WheelEvent`: `mouse`, `delta_x`, `delta_y` in pixels | `WHEEL` |
| `DragEvent`: `mouse`, `data_transfer` | `DRAGSTART`, `DRAGOVER`, `DRAGLEAVE`, `DROP`, `DRAGEND` |
| `ClipboardEvent`: `clipboard_data` | `COPY`, `CUT`, `PASTE` |
| `TouchEvent`: `target_touches` | `TOUCHSTART`, `TOUCHMOVE`, `TOUCHEND`, `TOUCHCANCEL` |
| `FocusEvent`: `related_target` | `FOCUS`*, `BLUR`*, `FOCUSIN`, `FOCUSOUT` |
| `InputEvent`: `input_type`, `data` | `BEFOREINPUT`, `INPUT` |
| `CompositionEvent`: `data` | `COMPOSITIONSTART`, `COMPOSITIONUPDATE`, `COMPOSITIONEND` (§4.1) |
| `()` | `CHANGE`, `SUBMIT`, `SCROLL`* |

`*` does not bubble. These are every type a kept handler or observer of the core names, and every type a mirrored package listens for. Each data struct is `#[non_exhaustive]`, with public fields and `Default`: a field a consumer needs later breaks nobody.

- **`Event<E>`** gives its data by `Deref` (`event.key_code`), and `target()`, `prevent_default()`, `default_prevented()`, `stop_propagation()`. **`AnyEvent`** is the same event with its type unknown, for `WidgetType::ignore_event`: `name()`, `is(&event::MOUSEDOWN)`, `get(&event::KEYDOWN) -> Option<&KeyEvent>`.
- **Handlers.** `DomEventHandlers<This>::new().on(event::KEYDOWN, |this, event, view| …)`, returning whether it handled the event, for `EditorView::dom_event_handlers` (`This` is `()`) and for `PluginSpec` (`This` is the plugin's value). `DomEventObservers<This>` is the same with no return. `GutterEventHandlers` calls with cm6's `|view, line, event|`. A type given twice calls both functions, in order, until one returns `true`.
- **A listener of an element**: `element.on(event::CLICK, |event, element, view| …)`, with no return; it calls `prevent_default` itself.
- **`DataTransfer`** is a handle: `get(type)`, `set(type, text)`, `clear()`, `files()`, `effect_allowed`, `drop_effect`. A handler of `COPY` writes into it, and the surface puts what it holds on the clipboard when the default was prevented. A dropped file gives its name and its text as a future, which the core runs as §8.2's.
- **A platform's editing command that is no change of text** reaches the core as `BEFOREINPUT` with the browser's `input_type`: the menu's Undo and Redo as `historyUndo` and `historyRedo`, which `@codemirror/commands` handles (`mirrors/cm6/commands/src/history.ts:99-107`).
- **What the core derives, so that no surface does.** From each pointer move and its target: `MOUSEOUT`, `MOUSELEAVE` (from the innermost element outward), `MOUSEOVER`, `MOUSEENTER` (from the outermost inward), then `MOUSEMOVE`; when the pointer leaves the editor, the first two. From a change of focus: `BLUR`, `FOCUSOUT`, `FOCUS`, `FOCUSIN`. Each with the other element as `related_target`, when it is one of the editor's. That is Chromium's order (`docs/parity/ferrum-view/oracle/design/event-order.mjs`). A click, a double click and a form's `SUBMIT` are the surface's to give, since the keyboard and the platform's fields make them too.

## 10. The surface in Rust

The form of §3's contract. Record: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 13 (4)". `Surface` is a trait whose methods take `&self`; `EditorView::new(config, surface)` takes any implementer and keeps it behind `dyn Surface`, so `EditorView` has no type parameter. The tables bind which method answers which question; the skeleton writes the exact signatures. Three questions of §3 are no method of §10.1: 7 is the report `printing`, 11 is what `scroll_by` returns, and 23 is an event's target. A method added after the first release has a default.

A surface may deliver an event from inside one of these methods (a platform that reports the focus while it is being moved). The view takes it as cm6 takes one that comes during an update (`mirrors/cm6/view/src/input.ts:108-114`): §4.8's queue, or at once when no update runs.

### 10.1 What the core asks

| Method | Answers questions |
|---|---|
| `content_box() -> ContentBox`: rectangle, layout size, client width, top and bottom padding | 1, 2 |
| `line_wrapping() -> bool`, `direction(line: Option<&DrawnLine>) -> Direction` | 3 |
| `scroll_metrics(&Scroller) -> ScrollMetrics`: rectangle, layout size, client size, scroll offsets, scroll size | 4, 8, 10, 16, 25's boxes |
| `scroll_parent() -> Scroller` | 8, 10 |
| `scroll_containers(sources: &[Element]) -> Vec<ScrollContainer>`: the scroller, whether it scrolls each axis, whether it ends the walk, which sources it holds | 25 |
| `visible_rect() -> Rect` | 6 |
| `window() -> WindowMetrics`: layout size, visual size, the visual rectangle's vertical offset | 9, 30 |
| `tooltip_space() -> Rect`; the default is the whole window | 19 |
| `block_rect(&DrawnBlock) -> Rect` | 12, 13, 14 |
| `text_rects(&DrawnText, Range<usize>) -> Vec<Rect>`, the range in bytes of the text | 13, 14, 31 |
| `element_rect(&Element) -> Rect`, `element_rects(&Element) -> Vec<Rect>` | 5, 14, 18, 20, 21, 22 |
| `sample_line(&str) -> SampleLine`: the box and the first text rectangle | 13 |
| `line_height(&DrawnLine) -> f64` | 15 |
| `line_insets(&DrawnLine) -> LineInsets`: both paddings and the text indent | 17 |
| `empty_line_rect(&DrawnLine) -> Rect` | 26 |
| `widget_edge_rect(&DrawnWidget, Option<Side>) -> Rect` | 27 |
| `line_end(&DrawnLine) -> f64` | 28 |
| `selection_rects() -> Option<Vec<Rect>>`, `None` when the platform's selection is not in the content | 29 |
| `focus_state() -> FocusState`: the element of the editor that holds the keyboard focus, and whether the window is active | 24, `has_focus` |
| `platform() -> Platform`, asked once, when the view is made | §4.6 |
| `now() -> Duration` | the clock |
| `waker() -> std::task::Waker` | §10.4 |

- **`Scroller`** is `Editor`, `Container(u64)` (a number the surface gives to each container around the editor), `Window`, or `Element(Element)` (§6.3). That says which one is the editor's own, and the core compares two of them. The layout size of each, which `getScale` divides by and the margins of a scroll are held to (`mirrors/cm6/view/src/dom.ts:126-132`, `mirrors/cm6/view/src/docview.ts:546-551`), is part of `ScrollMetrics`; §3's tables do not name it.
- **`Platform`**, `#[non_exhaustive]`, is `os: OperatingSystem` (`MacOs`, `Windows`, `Linux`, `Ios`, `Android`) and `mac_key_names: bool`. `Platform::new(os)` sets the second to whether `os` is macOS; a surface on an iPad sets it to true (§4.6).
- **`now()`** counts from a moment the surface chooses once, and never goes back. It is not a `std::time::Instant`, which a web surface cannot make. Since it may start at zero, a time cm6 starts at 0 (the last wheel event, the last touch) is an `Option`, `None` until it happens: compared as cm6 does it, a new editor would ignore its first press as one that follows a touch.

### 10.2 What the core tells the surface to do

| Method | From |
|---|---|
| `mount(&DrawnEditor, WeakEditorView)`, `unmount()` | the view made and destroyed (§2) |
| `request_frame()` | a measure, or a drawn element that changed (§6.3). At each frame it paints, the surface first calls `input().frame()`, which runs the measure if one was asked |
| `set_timer(TimerId, Duration)`, `clear_timer(TimerId)` | every `setTimeout` of kept code; a timer that repeats is set again at each tick |
| `scroll_to(&Scroller, x: Option<f64>, y: Option<f64>)`, `scroll_by(&Scroller, x: f64, y: f64) -> (f64, f64)`, the movement made | question 11, the snapshot, the walk of §3.5, the auto-scroll |
| `reveal_line(&DrawnLine)` | the head's line into the visual area (§3.5) |
| `show_selection(&SelectionRange)`, `caret_at_wrap(&SelectionRange)` | the platform's selection (§3.5) |
| `cursor_blink(Duration)`, `restart_cursor_blink()` | §3.4 |
| `focus(&Element)`, `select_field(&Element)`, `blur()`, which takes the focus from whatever holds it | `EditorView::focus`, dialogs, §4.4, `destroy` |
| `handled_events(&[HandledEvent])`: each type the editor handles, and whether its default can be prevented | §4.8. An element's own listeners are asked with `element.listens_to(name)` |
| `text_input(bool)`; `update_text(Range<usize>, &str)`, `update_text_selection(anchor, head)`, `update_marked_text(Range<usize>)`, `update_selection_bounds(Rect)`, in UTF-16 units of the window | §4.3, §4.8. The window starts empty |

The rest of §3's requests to draw are changes to `DrawnEditor`, the content's minimum width among them (its inline `flex-basis`, as in cm6).

- **`DrawnEditor`** is a handle, cheap to clone, on the drawn editor: `outer()`, `scroller()`, `content()`, `announcements()`, `panels(side)`, `gutters(side)`, `layers()`, `tooltips()`, `drop_cursor()` (elements, or lists of them), `document()` (§6.2's blocks) and `style_rules()` (§5.4). It holds no view. The surface reaches the view through the `WeakEditorView` it got at `mount`.
- **The nodes of §6.2** are `DrawnBlock` (`Line`, `Widget`, `Gap`, `Wrapper`) and `DrawnPiece` (`Mark`, `Text`, `Widget`, `Empty`), over `DrawnLine`, `DrawnText`, `DrawnWidget` and the others, each a counted handle compared by pointer.

### 10.3 What the surface tells the core

`view.input()` gives a `ViewInput<'_>`, which holds every entry point, so that an extension's completion on `EditorView` does not show them.

| Method | It is |
|---|---|
| `deliver(&EventType<E>, E, EventTarget) -> Outcome` | any event (§9.7). One generic entry point in place of one for each type (§4.8) |
| `pointer_moved(MouseEvent, EventTarget)`, `pointer_left()` | a move, from which the core derives the rest (§9.7). After a press, the surface goes on delivering moves and the release until the button is up, wherever the pointer is: cm6's gesture listens on the whole document |
| `select(anchor: usize, head: usize)` | a selection the platform made (§4.11). A `Result`, as the protocol's |
| `focus_changed()` | the focus moved, or the window became active or inactive; the core asks `focus_state` |
| `frame()`, `timer(TimerId)`, `poll()` | §10.2, §10.4 |
| `resized()` (the scroller's size), `window_resized()`, `scrolled(&Scroller)`, `in_view(bool)`, `gap_in_view()`, `printing(bool)`, `fonts_loaded()` | §3.2's reports |
| `tooltip_resized(&Element)`, `tooltip_left_window(&Element)` | §3.4's |
| `update_text(TextUpdate)`, `replace_text(Range<usize>, &str)`, `character_bounds(Range<usize>)` | the protocol of §4.8. Each returns a `Result`: an offset inside a surrogate pair is an `Err` (D13) |
| `composition_start()`, `composition_end()`, `text_formats(&[TextFormat])` | the same |

- **`EventTarget`** is `Element`, `Block`, `Piece`, or `Outside` (nothing of the editor): §6.5's target.
- **`Outcome`** is `#[must_use]` and `#[non_exhaustive]`: `default_prevented`; `propagation_stopped`, which cm6's keymap sets for a binding with `stopPropagation` (`mirrors/cm6/view/src/keymap.ts:272`), so that the application's own shortcuts do not run too; and `panic`, §1.4's payload. Every entry point returns one, the character bounds beside theirs.
- **`__test::run_press_handlers(view, MouseEvent, EventTarget)`** is the first half of `deliver` for a press (§4.7).

### 10.4 Later work

One mechanism serves an answer that comes later (§8.2) and the queue of work an application asked for outside an entry point (§4.8). The core wakes the surface's `waker()`; the surface, on its own event loop, calls `input().poll()`, which does the queued work and polls each future with that same waker. A `Waker` is `Send + Sync`, so a server's thread may wake it. A `poll()` that finds nothing to do does nothing. In a test the fake counts the wakes and calls `poll()`.

## 11. The checks a fixture cannot give

Record: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 14 (3)".

### 11.1 The fake surface

<!-- refs:planned crates/ferrum-view/tests/fake -->

**What it is.** One implementation of `Surface` (§10) that lays out the drawn editor (§6.2) with fixed measures, in a window of 800 by 600, and keeps a list of what it was asked and told. The replayer, the tests of this crate, and those of the crates above (D5: a command is tested on a view over it) use the same one.

**Where it lives.** A crate of its own, `ferrum-view-fake`, in `crates/ferrum-view/tests/fake/`: a member of the workspace, `publish = false`, a dev-dependency of `ferrum-view` and of each crate above that tests with a view. It uses the public API of `ferrum-view` alone, never `__test`: it is the first surface, and what it cannot do from outside no surface can. The test-writer writes it, and the implementer cannot (`.claude/hooks/guard.py`). `oracle/design/nested-fake.sh` runs the arrangement on small crates: a crate may be a dev-dependency of the one it depends on, a crate above uses it, and `cargo package` leaves it out.

**What it answers.** A rule per kind of content; the numbers are in the sections named, and come from `oracle/cm6/metrics.json` and `raw/contracts.jsonl`.

| Rule | Gives | Numbers |
|---|---|---|
| Looks | what §5.4 resolves for each piece, before any box is computed | §5.6 |
| Blocks stack | `block_rect`, `content_box`, `line_insets`: lines, block widgets at the size they state, gaps at theirs, a wrapper around its blocks with its own padding | §3.3; `contracts:render:17` |
| Text in a line | `text_rects`, `sample_line`, `line_height`, `line_end`: an advance for each cluster, tab stops, rows cut at the width where lines wrap, one rectangle per row and direction | `contracts:render:10`, `:16`, `:19`; `oracle/cm6/metrics.json` |
| Order in a row | `unicode-bidi` 0.3 over the row, each isolate written as U+2066 or U+2067 and U+2069 | §3.6 |
| A line of another size | the same with the font size the look gives; the test-writer derives the rule and shows it with the fixtures that record such lines | §3.3 |
| Empty lines and widget edges | `empty_line_rect`, `widget_edge_rect` | §3.5 |
| Scrolling | `scroll_metrics`, `scroll_parent`, `scroll_containers`, `visible_rect`, `scroll_to`, `scroll_by`: a written offset is held to the content and rounded as the page rounds it | §3.3, §3.5 |
| Around the content | `element_rect`, `element_rects`, `tooltip_space`: gutters, panels, tooltips, an application's elements at the size their look or their attributes give | §3.4 |
| The platform | `window`, `focus_state`, `selection_rects`, `platform`, `now`, timers, frames, the waker: values the program sets, and a clock it moves | §3.5, §10.2 |

**What keeps it honest.** A fault of the fake and a fault of the core look the same in a replay, and the easy cure for both is to bend the fake. So:
1. A rule or a number of the fake changes only with a run of the page beside it (a fixture's own reading of the page, or a probe under `docs/parity/ferrum-view/oracle/`), named in the commit. It is never changed because a replay fails.
2. It is compared with Chromium directly: `docs/parity/ferrum-view/oracle/surface/answers.jsonl` (*Beside the fixtures*, `plan.md` "Runs ordered") holds, for programs of the fixtures, the page's boxes of every drawn line, cluster, widget and wrapper after the last step, and the scroller's metrics. A test replays each program and compares the fake's answers with them. A difference there with the drawn tree equal is the fake's.
3. `unicode-bidi` 0.3.18 gives Chromium's order in the 23 reads of `view.visualOrder` (`oracle/design/bidi-order.rs`, run at call 14). Its tables are of Unicode 16.0, the browser's later; a difference on a character newer than those tables is that, and is shown with the character.

**What it checks of the core at every call**, in every replay and test, and panics on:
- each range it is asked for lies in its text, on character boundaries;
- the lengths of the drawn blocks and breaks sum to the document's, and each drawn text is the document's there;
- an element has one parent, and none it was not given;
- no method is called after `unmount`;
- when an entry point returns, and after each `dispatch`, `update` or `set_state` made outside one, the text it keeps from `update_text` is the document's text of the window, its selection is the state's main selection clipped to the window, and its marked range, while a composition has one, is the core's (§4.8; the window and the range are read through `__test`). After a panic inside an update it does not check this until the window is next written anew;
- while the core asks, no cell of the view is borrowed: once mounted, the fake reads the state, the viewport and a plugin through its `WeakEditorView` inside each method.

### 11.2 Written tests

"From" says where the expected value comes from; none is written from the Rust code.

| What is shown | Why no fixture shows it | From |
|---|---|---|
| **Re-entry.** Every public method of `EditorView` called from every kind of function an application gives (§9.3, §9.4): the result, or cm6's message | a program of the generators calls from few of them, and §9.2's rule on borrowed cells has to hold for all | cm6: `docs/parity/ferrum-view/oracle/reentry/matrix.jsonl` (*Beside the fixtures*), one row per pair; where `ferrum.jsonl` beside it has the row, that one (cm6 as Ferrum is, §4.7) |
| **A panic in each of those functions**: who receives it (§1.1, §1.4), and after it a change, a frame and a read of the drawn text work | the fixtures hold some of the places | the same two files, whose "throw" rows throw in each. One exception, `WidgetType.destroy`: `after.drawn` is the lines of the row's `after.doc`, by §1.3 |
| **A view closed from inside** each of them | cm6's destroyed view differs by design (§2, §9.2) | §9.2's list |
| **Nothing keeps a dropped view alive.** Plugins, widgets, elements, tooltips, panels and a queued dialog handler are dropped with the view, each having used every handle it is given; `weak()` then gives `None` | JavaScript collects cycles; Rust leaks them | §9.2, §9.5 |
| **The messages of Ferrum's own** | cm6 has none | §1.6's third table and its `Err` |
| **The target of a press has left the column**: a listener in a gutter marker removes the child that was pressed, and the column's handler takes the line at the pointer's height (`mirrors/cm6/view/src/gutter.ts:345-351`) | the two fixtures of it remove the marker's own element, which no client can (§6.3) | F0241 and F0242 of `fixtures/gutter.jsonl`, `calls` |
| **Depth.** 100,000 marks nested on one character, elements nested, wrappers nested: made, drawn, compared, updated and dropped | at such a depth cm6's result, if it has one, is its engine's | D11 (a): what a depth of 100 gives |
| **The marked text when another change replaces it** (§4.8): a completion in its place, the line or the document written anew with the cursor in what was put there and past it, an insertion where it is empty, a part of it replaced | the fixtures delete it whole, delete its start, insert at its start and replace the document | `oracle/design/marked-text.jsonl`, the document and the selection of each stage |
| **A selection the platform makes in an editable view without the focus**: the focus asked for, then the transaction; the same with a surface that gives no focus, and with the main range named again | a browser gives the focus by itself | §4.11 |
| **Later work.** A waker used from another thread, a `poll()` with nothing to do, an answer that arrives after its request was replaced or the view dropped | cm6 has promises | §8.2, §10.4 |
| **Work bounded by what is drawn.** In documents of 1,000, 10,000 and 100,000 lines, a typed character, a cursor motion and a scroll by one line ask the surface the same number of questions and draw the same pieces | a fixture holds results, not work | equality among the three |
| **The deviation rows with no fixture**, and the behaviors with a `golden_note` that Ferrum can express | that is what the mark says | the row's text |

G1 compiles the checks of §9.5 (`Send`, `Sync`, and what is neither).

### 11.3 Drivers of the oracle

- Every generator under fresh seeds (`tools/oracle_fresh.py`), as for `ferrum-state`.
- *Beside the fixtures*: the two files of §11.1 and §11.2, with their generators.
- `docs/parity/ferrum-view/oracle/design/`: the runs this design rests on. None is replayed.

### 11.4 Benchmarks

What a person waits for, on the whole path: the state's update, the view's, the frame's measure and the drawn tree. The scenarios: a typed character in the middle of a document; the same with 200 cursors; the same with 10,000 decorations, and with a `MatchDecorator` over the viewport; a scroll by a line and by a page; a jump to the end; opening the document; pasting 1 MB. Each in documents of three sizes a factor of 10 apart, with short lines, and with one line of 1 MB. The time spent inside the surface is added up by the fake and reported apart, since a real surface has its own.

Two things are claimed from them: the time of a keystroke against the target `state.imp.010` waits for, and how it grows with the document. cm6's time for the same program in Chromium holds the browser's style and layout, which Ferrum leaves to a surface: it is printed beside, with those words, and no ratio is made of the two.

## 12. Native opportunities

Record: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 14 (4)". From the notes on cm6's stack in `raw/behaviors.jsonl` (`stack`). What §3 to §8 already replace (the DOM read back, JavaScript's regular expressions, CSS as text, the engine workarounds) is not repeated.

### 12.1 Replaced, with the same result

No choice is left to the implementer in these; the fixtures of the functions named show the result, and the last column what else does.

| cm6 | In Ferrum | For | Shown also by |
|---|---|---|---|
| Results handed over in a module variable: `heightChangeFlag` (`mirrors/cm6/view/src/heightmap.ts:7`), `movedOver` (`bidi.ts:410`), `currentKeyEvent` (`keymap.ts:203`) | a value returned, or an argument | an application's function that runs in the middle and updates another editor cannot mix the two | a second view updated from a widget's `estimated_height` and from a key's `any` handler |
| Arrays reused by every bidi analysis (`bidi.ts:130`) | buffers of the call | D6: no state shared between views | §11.4: a cursor motion |
| Compiled keymaps in a map keyed by the identity of the facet's value, held weakly (`keymap.ts`, `getKeymap`) | compiled on the first key and kept beside the facet's value (`OnceLock`); a compilation that panics keeps nothing, so the next key fails too, as in cm6 | nothing to look up at each key, and nothing outlives the state | the two errors of §1.6 at two keys in a row |
| The old tree walked piece by piece to keep DOM nodes (`tile.ts:14-16`) | whole lines and widgets kept, by pointer; what lies between is made again (§4.7, §6.2) | an update costs what changed, and a surface sees what did not | the pointers of the lines a one-character change leaves alone |
| Attributes compared to write only what changed (`attributes.ts`, `updateAttrs`) | compared first by pointer, then by content | a decoration's attributes are shared | |

### 12.2 Kept, because the reason holds in a native editor

- *An update writes, a frame measures* (`editorview.ts:69-81`). A text system lays out what changed once a frame too, and an extension is written against this order.
- *Only the viewport is drawn*, with estimated heights outside it; line gaps (`view.cm6.004.d1`); the limit of 4096 on the bidi analysis (`view.imp.004` measures it); the content's minimum width, which keeps the horizontal extent when the widest line leaves the viewport.
- *Tall documents are compressed* (`view.cm6.150.d1`), until a surface says what its coordinates hold (`view.imp.008`).

### 12.3 Resolved looks

The surface keeps them; the core keeps the rules and their index (`StyleRules`), and the function of §5.4 stays pure. The surface already keeps a shaped line for each node of §6.2, and the look is part of what it shaped the line with. The core reads no look (D7), so a table of its own would hold results nobody told it to drop.

A kept look holds while all of these are the same: the node; the `StyleRules`, by pointer; the look of its parent; its place among its siblings; and the classes, the attributes and the hover, active and focus of every element above it, since `&.cm-focused .cm-x` depends on them; and the window's size and the device pixels to a logical one. A surface that does not follow that list clears everything when anything outside the document's lines changes class.

**Measured in G8**: every piece of a full window (60 lines of 20 marks) resolved with nothing kept, under the base theme and `theme-one-dark`'s rules. Above 0.8 ms, a tenth of a frame at 120 Hz, `StyleRules` keeps the rules each class string matches, inside itself and with no change of API.

### 12.4 Another thread

The view starts none (D6). Its own work is bounded by what is drawn, so no part of it is worth a thread before §11.4 says otherwise. One thing cm6 cannot do on its thread is worth doing: measuring lines before they are drawn (`view.imp.097`).

## 13. The fixture replayer
<!-- refs:planned crates/ferrum-view/tests -->

What the replayer of `crates/ferrum-view/tests/` does with the fixtures of the ten chunks. Record: `docs/decisions/ferrum-view.md` "2026-12-31 · S5 call 15 (2)". `docs/parity/ferrum-state/design.md` §10 holds here whole (one evaluator in cm6's unit, values, key order, no counterpart and its consequences, engine errors, the file of what is left out); this section says what the view adds and what differs. A case neither settles is a question.

### 13.1 What a program runs on

- A program mounts its views on the fake surface (§11.1), one page to a program: the window of 800 by 600, the runner's slot, a clock at rest. The clock moves only by `clock.advance` and by the ops between steps that move it on the page; timers, frames, polls and the queue of §4.8 run as they fall due, in cm6's order.
- What a program does to the page (a size, a scroll, a style on a container, a key, a pointer, the focus, a font) it does to the fake, which reports it through the entry points of §10.3. What a program reads of the page is read from the drawn editor (§6) when it is a class, a text, an attribute, a style or an order, and from the fake's answers when it is a number of pixels.
- `ferrum-state`'s own ops (states, selections, change sets, facets) run as in its replayer, one implementation for both crates.

### 13.2 `raw/replay.jsonl`

One row for each chunk and op whose kinds are not only `api`, and for an op only `api` that does not simply run. `how`:

| `how` | The replayer |
|---|---|
| `run` | calls the public API of `ferrum-view` or `ferrum-state`, or computes with the language (`let`, `map`, `try`), and compares the result whole |
| `test` | the same through a member of `__test` (D15), of this crate unless the note names `ferrum-state`'s |
| `part` | the same, but what `parts` names has no counterpart |
| `identity` | compares two values by §13.3 |
| `fake` | sets the fake surface, or reads from it what the page alone decides (a clock, the size of the window). A result is compared, and is no evidence of a behavior: a fixture whose compared positions all come from `fake` ops and the language counts for no behavior. An op that reads from the fake what the core drew or asked for (a box, a scroll offset, the focus, the selection shown) is `run` |
| `none` | evaluates the op's arguments; the result has no counterpart |
| `skip` | stops the program when it reaches the op |

### 13.3 Identity

Besides `ferrum-state`'s table:

| Ferrum value | Identity |
|---|---|
| `Element`, a node of §6.2 | the handle's `==` |
| `AnyWidget`, `AnyGutterMarker`, `AnyLayerMarker`, `Decoration` | the shared allocation, read through `__test`: their `==` compares contents (§9.3), and a program that compares objects asks whether a cached value was made again |
| `ViewPlugin`, a plugin's value, a `TooltipView`, a `Panel` | `==` of the definition; `Rc::ptr_eq` |
| `EditorView` | its address (`std::ptr::eq`) |
| what `bidi_spans` gives | `Rc::ptr_eq` (§9.4) |
| `DecorationSet`, any `RangeSet` | its `==` (§9.4) |
| a function or a tooltip in a facet | its `ByAddress` |

`Attributes`, a specification struct, a rectangle, a `Range`, a `BlockInfo`, a `BidiSpan`, a `ScrollTarget`, a `ChangedRange` and a list have none.

### 13.4 Styles and numbers read from the page

- **An inline style** a fixture records as text (`style`, one property) is read by §5.5's reader on both sides and compared as declarations, in order. Chrome writes a number of a declaration with six significant digits (`0.3px` for 0.30000000000000004, `273.109px` for 273.109375: F0275, F0242 of `fixtures/layer.jsonl`); the replayer writes Ferrum's the same way before it compares, and a number no style holds is compared whole.
- **A computed style** is §5.4's for the element, written as Chrome writes it.
- **Page coordinates** (a rectangle, an offset) are compared exactly: the fake computes them as the page does (§11.1, its rules).

### 13.5 Errors

- An error in the exception sink's log is compared by §1.5. An op that writes it as `String(e)` gives the name, a colon and the message.
- **An error of the interpreter's own code** (a `TypeError` of `interp.ts` reading a member of nothing; `.scratch/s5/ferrum-view/error-sites.jsonl` gives the site of each record, `python3 tools/spec_facts.py ferrum-view` writes it again) is no behavior of cm6: the op fails at the same condition with an error of the same name, whose message is not compared (S5 call 1, (c)).
- An error the program makes with `error.make` is a panic with that payload where a program's function throws it, and a value otherwise.

### 13.6 What a row of `raw/decisions.jsonl` lists

As `ferrum-state`'s design says, with one difference: a row of class `reproduce` leaves out only what its "Condition for the replayer" names, and nothing when it states none (`view.cm6.055.d5`: its fixtures are compared whole).
