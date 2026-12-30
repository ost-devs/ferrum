# ferrum-view: design

The Rust design of `ferrum-view`, the port of the platform-independent part of `@codemirror/view` (`docs/workflow/specification.md` §7). Written by the consultant at S5, one section per call of `docs/parity/ferrum-view/plan.md` "S5: the calls"; the record of each choice is in `docs/decisions/ferrum-view.md` under the call's entry. What binds beside this file: `.claude/rules/decisions.md` (every row), `.claude/rules/rust-naming-decisions.md`, the decisions about single items in `docs/parity/ferrum-view/raw/decisions.jsonl`, which this file does not repeat, and `docs/parity/ferrum-state/design.md` where this file names it. Where Ferrum can be better than cm6: `raw/improvements.jsonl`.

Sections still to be written by later calls: the module map, the core types and their invariants, the form of each cm6 idiom (call 13); the error contract per precondition, the checks a fixture cannot give, the native opportunities (call 14); D4's contract (calls 3 to 6); D8's form (call 7); D7's form (call 9); the render model (call 10); the replayer's rows (calls 15, 16).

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

Everything else propagates: a decoration or attribute function, a state field, a filter, a built-in event handler, a command run by one, and an update listener called by `measure` (`editorview.ts:523-524`, `view.cm6.062.d1`). The form of an asynchronous source and of its failure is the tooltip call's (call 12); the context and the consequence are the table's.

### 1.2 How a caught panic is reported

`log_exception(state, exception, context)` is cm6's `logException` (`extension.ts:91-97`), public as in cm6. The exception is the payload `catch_unwind` gives, handed on unchanged, as cm6 hands on the exception object. The first value of the `exception_sink` facet receives it; with none, the view writes `<context>: <message>`, or `<message>` with no context, to standard error, as cm6's `console.error`, where `<message>` is the payload's text when it is a `&str` or a `String`, as std's panic hook reads it. `window.onerror` has no counterpart: the global report of a panic is the panic hook, which runs at every panic, caught or not, and which belongs to the application; no foundation crate sets it (D6: no global mutable state). The Rust form of the payload's type is call 13's.

### 1.3 What the view holds after a panic

Wherever the panic is caught (at a place of 1.1, at an entry point of 1.4, or by an application that called `dispatch`, `set_state` or a query and caught it), the view is usable, and holds what cm6's view holds after the same throw:
- Ferrum's view code keeps cm6's order of statements at every point a panic can cross (a call of an application's code; a precondition panic of the view or of `ferrum-state`): each field cm6 assigns before that point holds its new value, each it assigns after holds its old one.
- What a cm6 `finally` block does runs while the panic unwinds, through a guard: `update` and `set_state` set the update state back to idle (`editorview.ts:332`, `:381`), `measure` also clears the scheduled measure (`editorview.ts:518-521`). Such a guard only sets fields of the view: it calls no application code and has no panic site (D13).
- A structure the panicking step was rebuilding (the drawn document, the height map, the viewport): where cm6 calls the application's code before it changes the structure, the structure is the one before the step, as in cm6. Where an application's code runs in the middle of an in-place change (a widget's `eq` or estimated height while lines are rebuilt), the port computes the change and stores it once it is whole, so that a panic there leaves the structure as before the step and every later step goes on from a structure its code can read; a fixture that records cm6's half-changed result is reproduced instead, and is the only case that asks for it. The fixtures that read a view after a panic are the check, `view.EditorView.update.B16` (F0040 of `fixtures/view.jsonl`) among them. Redrawing from the state after such a panic is `view.imp.026`, scheduled for the improvement delta.
- A crashed plugin's value is handed to its own `destroy`, as cm6 does (`extension.ts:250`): the state of a value of the application's type after its own panic is the application's to know, and D13's rule against reusing a value the panicking call was mutating covers values Ferrum's code goes on from.

An application that calls the view directly gets the panic, as cm6's caller gets the exception (F0040's `try` records it); it catches it with `catch_unwind` over `AssertUnwindSafe`, since the view holds `dyn` values, and goes on with the view.

### 1.4 A panic that escapes an entry point of an event

Every entry point through which a surface hands the view an event (D8: a key, a pointer event, text input and composition, focus, clipboard and drop, a frame, a timer the view asked for) catches a panic that escapes the view's handling of it. The view then holds what 1.3 says. The entry point returns to the surface what the handling had asked before the panic (whether the event's default is prevented, what the surface was asked to do), together with the panic's payload, which the surface reports as its platform reports an uncaught error. The exception sink is not called: cm6 leaves such an exception to the browser's report of uncaught errors (`view.MouseSelection.constructor.B1`, F0320 of `fixtures/input.jsonl`: the window's error event, the sink empty). The form of that return is D8's (call 7).

What ends the process even so: an application built with `panic = "abort"`; a panic in a destructor while another unwinds; a failed allocation; an exhausted stack (D11 (a)). The facade's documentation says so (`docs/foundation/ferrum-foundation.md` §7, the row "Facade").

### 1.5 The replayer

An error a fixture records in the exception sink's log is compared as `docs/parity/ferrum-state/design.md` §10 "Engine errors" compares a thrown one: an engine `TypeError` by its name, any other by its name and its message. The harness op `page.errors` of `oracle/cm6/tooltip/interp.ts` (the names of the errors the page reports as uncaught) has as counterpart the panics the entry points of 1.4 returned during the program, each named by the same rule; F0463 and F0464 of `fixtures/tooltip.jsonl` compare it (Q166). Its replay row is call 15's.

## 2. A destroyed view

Record: `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 2 (3)"; `raw/decisions.jsonl` `view.cm6.048.d1`.

- `EditorView::destroy` takes the view by value. No call reaches a destroyed view: cm6's results for one (`update` and `set_state` storing the state and returning, `mirrors/cm6/view/src/editorview.ts:264-267`, `:360-363`; `measure` returning at once, `:422`; `plugin()` giving a destroyed plugin's value, `:617-620`; `coords_at_pos` reading the tree `destroy` left, with null, a `TypeError`, a `RangeError` or "No tile at position", Q196) have no Ferrum counterpart.
- `destroy` does what cm6's does, in its order (`editorview.ts:904-915`): the content loses the focus if it has it; each plugin value's `destroy` is called, a panic of one caught and reported (§1.1); the input state ends its gesture and its listeners; the drawn document is destroyed, which calls each drawn widget's `destroy`; the surface is asked to remove the editor's elements; the view's pending requests to the surface (a measure, the clearing of an announcement, the observer's timers) are cancelled. Which of these are requests to the surface, and in what form, is D8's and D4's (calls 3 to 7).
- Deferred work that names the view (a plugin's or a tooltip's timer, an asynchronous source, a surface's late event, the print handler's timer of Q88) reaches the view only through what the view or the surface holds for it; whatever handle the design gives such work (call 13) finds no view after `destroy` and does nothing. That is cm6's intent for it ("Make interacting with a destroyed editor view do nothing, rather than crash, to avoid tripping people up with pending timeouts and such", `mirrors/cm6/view/CHANGELOG.md` 0.19.8).
- A view dropped without `destroy` calls no application code (D13: no `Drop` runs it), as a cm6 view that is garbage collected without `destroy` calls none.
- Whether `destroy` returns the view's last state, which a cm6 application can still read from a destroyed view, is call 13's form.
- The replayer: an op whose receiver is a view the program destroyed is left out with the reason `type`, found from the program (`docs/parity/ferrum-state/design.md` §10: an input excluded by type is listed by no row). An op that reads what `destroy` did to the platform (whether the editor's elements are still in the document, where the focus is) is compared through what `destroy` asked the replayer's fake surface; its replay row is call 15's or 16's.
