// Fixture interpreter for chunk `input` (ferrum-view): input.ts, rectangular-selection.ts and dropcursor.ts, with the
// units other chunks reach through them. Part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "input (b), part 1")
// wrote the ops below for InputState's routing, keydown bookkeeping, tab-focus mode, focus changes, the composition
// observers, rectangularSelection, crosshairCursor and dropCursor; parts 2 and 3 extend this file. Every fixture of
// docs/parity/ferrum-view/fixtures/input.jsonl stores the `input` this module ran; `run(input)` returns the output
// written beside it. The chunk runs in the page of tools/cm6/browser.ts (oracle/cm6/order.json `engines`); the
// generators are docs/parity/ferrum-view/oracle/cm6/input/gen-1.ts (part 1), gen-2.ts and gen-3.ts.
//
// An input is a program or a bare expression of the language of tools/cm6/program.ts (its header: steps, variables,
// `if`, `out`, the language's ops, kinds, ops between steps). The chunk has no setup keys. A program mounts its views
// with `view.create` on the page's <div id="editor"> (600 x 400 px at the page's top left) and moves the runner's clock
// with `clock.advance`: a view measures only when the clock moves (the measure is an animation frame, one every 16 ms
// of the clock), and cm6's timers (the 10 ms focus check, the 50 ms composition check) run only then. Microtasks (an
// event deferred while the view updates, the focus transaction cm6 dispatches from an update) run when the page is
// idle: at the end of the program or at a between op. A program that needs them in its middle takes a between op that
// touches no editor: `input.mouse` {type "mouseMoved", x 790, y 590}, a point of the 800 x 600 page outside the editor.
// Descriptive keys that no op reads: `engine` (the page's stamp, tools/cm6/browser.ts `stamp`), `case` (the case's
// name in the generator), `variant` (the text class of the case's document), `seed`, `note`.
//
// Events. Trusted input (keys, text, compositions, mouse, wheel, touch) comes only from the between ops of
// tools/cm6/page.ts; an event they cannot send (drag events, a focus or blur event without a focus change, a key event
// carrying `synthetic`, an event of a type no browser fires, an event dispatched from inside an update) is dispatched
// by `event.fire`, an untrusted DOM event as mirrors/cm6/view/test/webtest-events.ts sends them. cm6 never reads
// `isTrusted`; what differs is what the browser does around a trusted event (a trusted Tab moves the focus, a trusted
// composition changes the DOM). Times (lastKeyTime, lastFocusTime, a timed tabFocusMode, compositionEndedAt, the `at`
// of a listener entry) are Date.now() values of the runner's clock, which starts at 1767225600000
// (2026-01-01T00:00:00Z) and moves only by clock.advance.
//
// Arguments. An argument written `arg` is an <expr> (evaluated) or data (used as it is, read whole); every other
// argument is data, except those written `expr`, which are always expressions. A transaction spec given as data
// reaches cm6 as it is (`changes`, `selection` as {anchor, head?}, `effects` built with `record`, `userEvent`).
// Logs. A log is an array the program makes (`list` {of: []}); the callbacks the ops below build push one entry per
// call to it, an array whose first member is the `name` the program gave the callback: like a `label`, a word that
// says which callback ran and shows nothing about cm6. `copy` takes a snapshot of a log; `array.push` with a `label`
// marks a point in it.
// Positions. (pos) marks an argument or result that is a position, an offset or a length in UTF-16 code units passing
// between the program and cm6, callback arguments and recorded values included; each has its row in
// docs/parity/ferrum-view/raw/positions.jsonl, which names the text it is measured on. Pixels (coordinates,
// heights, scroll offsets), key codes, counts, line numbers, columns of the rectangle's points (they are inputs as
// pixels), times, flags and levels are not positions.
//
// Ops of the chunk (result in brackets; kinds in braces).
// The language's browser ops (tools/cm6/page.ts, registered by browserOps): clock.advance {ms} {harness}; input.key,
//   input.text, input.compose, input.mouse, input.wheel, input.touch (between) {harness}: trusted input; input.mouse
//   {type "mouseMoved", x 790, y 590} is also the idle point above.
// Values the program builds {harness}
//   repeat {text, count}            [text.repeat(count)]
//   lines {count, text?}            [count copies of text ("x" when absent) joined by "\n"]
//   clock.now {}                    [Date.now() of the runner's clock]
// The page {harness}
//   page.style {prop, value}        [undefined] sets style[prop] of <div id="editor"> (transform, transformOrigin, display)
//   page.preventCapture {type}      [undefined] adds a capture listener on <div id="editor"> that calls
//                                   preventDefault on every event of that type, before cm6's listener on contentDOM
//   page.countIn {selector}         [document.querySelectorAll(selector).length]
//   page.watchDefault {type}        [a list, to which a bubbling listener on window (after cm6's listener on
//                                   contentDOM) pushes the defaultPrevented of every event of that type]
// Events {harness}
//   event.fire {view: expr, type, class?, init?: arg, at?: expr, define?, target?, related?}   [the event's
//                                   defaultPrevented after dispatchEvent] dispatches new <class>(type, init) on the
//                                   target: class
//                                   "Event", "KeyboardEvent", "MouseEvent", "WheelEvent", "DragEvent", "CompositionEvent",
//                                   "FocusEvent", "ClipboardEvent" or "InputEvent" (absent: KeyboardEvent for a type
//                                   starting with "key", else Event);
//                                   init as the constructor's dictionary (bubbles, cancelable, isComposing, altKey,
//                                   ctrlKey, shiftKey, metaKey, clientX, clientY in CSS pixels; absent: {}), with the
//                                   clientX and clientY of the point `at` (a value of view.pointAt or
//                                   view.pointInLine) and relatedTarget set from `related`; define: each key (keyCode, synthetic) defined
//                                   on the event object as an own property (the KeyboardEvent constructor ignores
//                                   keyCode). target: "content" (absent) the view's contentDOM, {line: i} its i-th
//                                   .cm-line element (0-based), "body", "document", {selector} the page's first
//                                   element matching it, "underPoint" document.elementFromPoint(init.clientX,
//                                   init.clientY) (contentDOM when none), as a trusted press targets the element
//                                   under the pointer; related: {line: i}, "content", "body" or null. An init made
//                                   with `record` may hold values of ops (dataTransfer or clipboardData: a value of
//                                   clip.data or clip.files)
//   event.fireDuringUpdate {view: expr, when: expr, type, log: expr}   [an extension] a view plugin whose update, for a
//                                   transaction with an effect of type `when`, pushes ["update-start"], fires an
//                                   untrusted Event(type) on view.contentDOM, then pushes ["update-end"] {api,
//                                   callbacks}
// Extensions
//   ext.handlers {log: expr, kind, map}   [EditorView.domEventHandlers(m) for kind "handlers", domEventObservers(m)
//                                   for kind "observers"] {api, callbacks, internal}: for each type of map, in its
//                                   order, a function of (event, view) built from {name, returns?, throws?, show?}
//                                   (or, for {absent: true}, the value undefined under that type):
//                                   it pushes [name, event.type, ...one value per member of show] and returns
//                                   `returns` (absent: undefined), or with throws true throws new Error("boom " +
//                                   name) after pushing. show: "doc" view.state.doc.toString(); "updateState"
//                                   view.updateState (internal); "keyState" [inputState.lastKeyCode,
//                                   inputState.lastKeyTime] (internal); "defaultPrevented" event.defaultPrevented;
//                                   "target" (part 3) the className of event.target, or "text in " + its parent's
//                                   className for a text node; "composition" (gen-fix-3.ts) [view.compositionStarted,
//                                   view.composing] when the function runs
//   plugin.handlers {log: expr, name, types: [type], crash?: expr}   [ViewPlugin.define(create, {eventHandlers})]
//                                   {api, callbacks, identity}: create gives a value {id: name + the count of values
//                                   created, destroyed: false} whose destroy sets destroyed true; its update throws
//                                   new Error("update " + name) for a transaction holding an effect of type crash.
//                                   Each handler of types pushes [name, this.id, this.destroyed, event.type, view is
//                                   an EditorView] (`this` the value cm6 bound) and returns undefined. With
//                                   observers: [type] (part 3) the spec also holds eventObservers: each pushes
//                                   [name + ":observer", this.id, this.destroyed, event.type, view is an EditorView]
//                                   and returns true
//   ext.prec {level, ext: arg}      [Prec[level](ext)] {api}
//   compartment.make {}             [new Compartment] {api}
//   compartment.of {comp: expr, ext: arg}   [comp.of(ext)] {api}
//   effect.reconfigure {comp: expr, ext: arg}   [comp.reconfigure(ext)] {api}
//   effect.appendConfig {ext: arg}  [StateEffect.appendConfig.of(ext)] {api}
//   effect.define {}                [StateEffect.define()] {api}
//   effect.of {type: expr, value: arg}   [type.of(value)] {api}; a value of setDropCursorPos is a position (pos)
//   ext.exceptionSink {log: expr}   [EditorView.exceptionSink.of(e => log.push(["sink", String(e)]))] {api, callbacks}
//   ext.keymap {log: expr, key, name, returns}   [keymap.of([{key, run}])]: run pushes [name] and returns `returns`
//                                   {api, callbacks}
//   ext.updateListener {log: expr, name, show: [field], effect?: expr}   [EditorView.updateListener.of(f)] {api,
//                                   callbacks}: each call pushes [name, {field: value}] for each field of show: "tr"
//                                   u.transactions.length; "at" Date.now(); "doc" u.state.doc.toString();
//                                   "focusChanged"; "hasFocus" u.view.hasFocus; "docChanged"; "effects" the values
//                                   of the effects of type `effect`, a list per transaction; "focusAnn" per transaction
//                                   tr.annotation(isFocusChange) read through the transaction's annotations (true or
//                                   null; isFocusChange is not exported: the annotation whose value is a boolean and
//                                   whose type is not Transaction.userEvent, addToHistory, remote or time) {internal};
//                                   "userEvent" per transaction tr.annotation(Transaction.userEvent) ?? null;
//                                   "changes" per transaction tr.changes.toJSON() (pos: each retained or deleted
//                                   length) or null when empty; "selection" [[anchor, head]] of u.state.selection (pos)
//   ext.focusChangeEffect {effect: expr, name, returnsNull?, showDoc?}   [EditorView.focusChangeEffect.of(f)] {api,
//                                   callbacks}: f(state, focusing) gives null with returnsNull, else
//                                   effect.of(name + ":" + focusing), with showDoc + ":" + state.doc.toString()
//   ext.effectCatcher {cell: expr}  [EditorView.updateListener.of(f)] {api, callbacks, internal}: f stores in
//                                   cell.type the type of the first effect of the first transaction it sees that has
//                                   one, once (the way to the unexported setDropCursorPos)
//   ext.readOnly {}                 [EditorState.readOnly.of(true)] {api}
//   ext.editable {value}            [EditorView.editable.of(value)] {api}
//   ext.allowMultiple {}            [EditorState.allowMultipleSelections.of(true)] {api}
//   ext.tabSize {size}              [EditorState.tabSize.of(size)] {api}
//   ext.lineSeparator {sep}         [EditorState.lineSeparator.of(sep)] {api}
//   ext.replace {from, to}          [EditorView.decorations.of(Decoration.set([Decoration.replace({}).range(from,
//                                   to)]))] from, to (pos) {api}
//   ext.dropCursor {}               [dropCursor()] {api}
//   ext.rectangularSelection {filter?}   [rectangularSelection() or, with filter "shift", rectangularSelection(
//                                   {eventFilter: e => e.shiftKey})] {api}
//   ext.crosshairCursor {key?}      [crosshairCursor() or crosshairCursor({key})] {api}
//   ext.mouseStyle {log: expr, name}   [EditorView.mouseSelectionStyle.of(f)] {api, callbacks}: f(view, event)
//                                   pushes [name, event.altKey, event.button] and returns null
// State and views {api}
//   selection.make {ranges, main?}  [EditorSelection.create(ranges as EditorSelection.range(anchor, head), main)]
//                                   ranges [[anchor (pos), head (pos)]]; a member [x, x, assoc] (three elements,
//                                   anchor equal to head) is EditorSelection.cursor(x (pos), assoc)
//   view.create {doc?: arg, selection?: arg, extensions?: [arg]}   [new EditorView({state: EditorState.create(c),
//                                   parent: <div id="editor">})], c holding the keys given; selection as data {anchor,
//                                   head?} (pos) or an EditorSelection
//   view.dispatch {view: expr, specs: [arg]}   [view.dispatch(...specs); undefined] (changes: from, to (pos), each
//                                   insert's length; selection: anchor, head (pos))
//   view.update {view: expr}        [view.update([]); undefined]
//   view.doc {view: expr}           [view.state.doc.toString()]
//   view.selection {view: expr}     [{main, ranges: [[anchor, head]]} of view.state.selection] (pos)
//   view.focus {view: expr}         [view.focus(); undefined]
//   view.blur {view: expr}          [view.contentDOM.blur(); undefined]
//   view.hasFocus {view: expr}      [view.hasFocus]
//   view.destroy {view: expr}       [view.destroy(); undefined]
//   view.setTabFocusMode {view: expr, to?: arg}   [view.setTabFocusMode() or view.setTabFocusMode(to); undefined]
//   view.composing {view: expr}     [{composing: view.composing, started: view.compositionStarted}]
//   view.viewport {view: expr}      [[from, to] of view.viewport] (pos)
//   view.posAtCoords {view: expr, point: arg, precise?}   [view.posAtCoords({x, y}) or, with precise false,
//                                   view.posAtCoords({x, y}, false)] result (pos)
//   view.pointAt {view: expr, pos: arg, side?, dx?}   [{clientX: c.left + dx, clientY: (c.top + c.bottom) / 2} of
//                                   c = view.coordsAtPos(pos, side ?? 1); dx 0 when absent] pos (pos)
//   view.pointInLine {view: expr, line, dx}   [{clientX, clientY}: clientX = view.coordsAtPos(0, 1).left + dx,
//                                   clientY = view.documentTop + b.top + b.height / 2 of b =
//                                   view.lineBlockAt(doc.line(line).from)] (line is a line number)
//   view.coords {view: expr, pos: arg, side?}   [{left, right, top, bottom} of view.coordsAtPos(pos, side ?? 1), or
//                                   null] pos (pos)
//   view.scrollerBox {view: expr}   [{left, top, scrollLeft, scrollTop}: view.scrollDOM's client rectangle and offsets]
//   view.contentStyle {view: expr}  [view.contentDOM.getAttribute("style")]
//   view.scale {view: expr}         [{scaleX, scaleY} of the view]
//   view.charWidth {view: expr}     [view.defaultCharacterWidth]
//   view.countMeasures {view: expr} [a cell {n: 0}] {internal}: wraps view.requestMeasure so that each request whose
//                                   read is cm6's bound drawDropCursor.readPos (its function name "bound readPos")
//                                   adds 1 to n; `item` {of: cell, index: "n"} reads it
//   view.countUpdates {view: expr} [a cell {n: 0}] {internal}: wraps view.update so that each call with no transaction
//                                   (view.update([]), as a plugin calls it to redraw) adds 1 to n
// InputState {internal}
//   input.read {view: expr, fields: [field]}   [{field: value}] of view.inputState: lastKeyCode, lastKeyTime,
//                                   tabFocusMode, lastSelectionOrigin, lastSelectionTime, composing,
//                                   compositionFirstChange, compositionEndedAt, compositionPendingKey,
//                                   compositionPendingChange, lastFocusTime, notifiedFocused, lastWheelEvent,
//                                   touchActive, lastTouchTime, lastTouchX, lastTouchY, mouseSelection (true when a
//                                   gesture is active), contentOffset (null or {offset, timeout set}),
//                                   draggedContent ([from, to] (pos) or null), editContext (view.observer.editContext
//                                   present), handlerTypes (the keys of the handler table, in order), handlerCounts
//                                   ({type: [observers, handlers]}), draggedRange ({anchor, head, undirectional} of
//                                   draggedContent (anchor, head (pos)), or null)
//   input.set {view: expr, field, value: arg}   [undefined] sets view.inputState[field]: composing, tabFocusMode,
//                                   compositionFirstChange, lastSelectionOrigin, draggedContent ([from, to] (pos) as
//                                   EditorSelection.range(from, to), or null)
//   input.offsetContentBy {view: expr, offset, scroller}   [undefined] view.inputState.offsetContentBy(offset, el), el
//                                   by scroller: "editor" (<div id="editor">), "scrollDOM" (view.scrollDOM) or "none"
//                                   (null): cm6 calls the method only under browser.ios (editorview.ts:503-504), so the
//                                   op calls it directly {internal}
//   input.scheduleContentOffsetClear {view: expr}, input.clearContentOffset {view: expr}   [undefined] the method of
//                                   view.inputState {internal}
//   page.scroll {view: expr}        [{scrollOffset: view.scrollDOM.style.getPropertyValue("--scroll-offset") ("" when
//                                   absent), editorScrollTop: <div id="editor">.scrollTop, windowScrollY}] {harness}
//   input.gesture {log: expr, name} [a stand-in for a MouseSelection: update(u) pushes [name, "update"], destroy()
//                                   pushes [name, "destroy"]] {internal, callbacks}
//   input.startMouseSelection {view: expr, gesture: expr}   [view.inputState.startMouseSelection(gesture);
//                                   undefined] {internal}
// dropCursor
//   dropcursor.pos {view: expr}     [view.state.field(dropCursor()[0])] (pos) {internal}: the field is not exported;
//                                   dropCursor() gives the module's field object
//   dropcursor.element {view: expr} [null when scrollDOM holds no .cm-dropCursor, else {count, left, top, height,
//                                   parentIsScroller} of the first: the inline style values as strings] {api}
// Rectangular selection {api}
//   rect.style {view: expr, event: arg}   [the first non-null result of the functions of the view's
//                                   EditorView.mouseSelectionStyle facet called with (view, event), or null] event a
//                                   plain object {clientX, clientY, altKey, shiftKey?, button}
//   rect.get {style: expr, event: arg, multiple?}   [{main, ranges: [[anchor, head]]} of style.get(event, false,
//                                   multiple ?? false)] (pos)
//   rect.selection {style: expr, event: arg, multiple?}   [style.get(event, false, multiple ?? false), the
//                                   EditorSelection itself, for view.dispatch]
//   rect.dispatchFollow {style: expr, view: expr, specs: [arg]}   [undefined] s0 = view.state, tr =
//                                   s0.update(...specs), view.dispatch(tr), then style.update(u) with u = {docChanged,
//                                   changes, startState: s0, state: view.state, transactions: [tr]}: the ViewUpdate
//                                   fields the style reads, as MouseSelection.update passes them during a drag (specs as
//                                   in view.dispatch: changes from, to (pos), each insert's length; selection anchor, head (pos))
// Part 2 (docs/parity/ferrum-view/cards/spec-auditor.md "input (b), part 2": mouse selection, clipboard, drag and
// drop, input.ts lines 336 to 870). A gesture is a MouseSelection, the value of view.inputState.mouseSelection.
//   ext.trLog {log: expr, show: [field]}   [EditorView.updateListener.of(f)] {api, callbacks}: one entry per
//                                   transaction of each update, an object with the fields of show: "sel" the
//                                   transaction's selection in the form of view.selectionFull, or null when it sets
//                                   none (pos, callback); "userEvent" tr.annotation(Transaction.userEvent) ?? null; "scroll"
//                                   tr.scrollIntoView; "doc" tr.state.doc.toString(); "docChanged"
//   cell.set {cell: expr, key, value: arg}   [undefined] cell[key] = value {harness}
//   view.selectionFull {view: expr} [{main, ranges: [{anchor, head, assoc?, goalColumn?, undirectional?}]} of
//                                   view.state.selection: assoc only when not 0, goalColumn only when set (pixels),
//                                   undirectional only when true] anchor, head (pos) {api}
//   view.moveVertically {view: expr, forward}   [{head, goalColumn} of view.moveVertically(main range, forward):
//                                   head (pos), goalColumn in pixels or null] {api}
//   view.lineTexts {view: expr}     [the text of each line of view.state.doc] {api}
//   view.observerFlush {view: expr} [view.observer.flush(); undefined]: reads the DOM selection into the view now
//                                   {internal}
//   view.gutterRight {view: expr}   [the client rectangle's right of the view's .cm-gutters, or null] {api}
//   view.mousePoint {view: expr, pos: arg, side?, dx?, dy?}   [{clientX, clientY}: clientX = c.left + 2 (side -1:
//                                   c.left + 6) + dx, clientY = (c.top + c.bottom) / 2 + dy of c =
//                                   view.coordsAtPos(pos, 1); throws when c is null] pos (pos) {api}
//   view.scrollerRect {view: expr}  [{left, top, right, bottom} of view.scrollDOM's client rectangle] {api}
//   gesture.read {view: expr, fields: [field]}   [null when no gesture is active, else {field: value} of it:
//                                   dragging, extend, multiple, mustSelect, scrollParents ({x, y}: the className of
//                                   each scroll parent or null), scrollSpeed ({x, y} in pixels per frame), scrolling
//                                   (true while its auto-scroll interval runs)] {internal}
// The page {harness}
//   page.rect {selector}            [{left, top, right, bottom} of the first element matching it, or null]
//   page.detachCapture {type}       [undefined] adds a capture listener on <div id="editor"> that removes the event's
//                                   target from the DOM, before cm6's listener sees the event
//   page.appendMarker {view: expr, line}   [undefined] appends an <i class="probe-marker"> (a node cm6 did not draw)
//                                   to the line-th (0-based) .cm-line
//   page.errors {}                  [a list, to which a window "error" listener pushes {name, message} of each
//                                   uncaught error, calling preventDefault (the runner then does not fail the program)]
//   page.watchTransfer {type}       [a list, to which a bubbling listener on window (after cm6's listener on
//                                   contentDOM) pushes {effectAllowed, dropEffect, types, plain} of the dataTransfer
//                                   of every event of that type (plain: getData("text/plain"), which the browser
//                                   gives only at dragstart and drop), or null when it has none]
//   page.focusInput {}              [undefined] appends an <input> to the body and focuses it
//   page.active {view: expr}        ["content" when document.activeElement is the view's contentDOM, "body", else the
//                                   active element's tag name, or null]
//   page.clearDomSelection {}       [getSelection().rangeCount after removeAllRanges()]
//   page.domRanges {}               [getSelection().rangeCount]
//   page.size {}                    [{innerWidth, innerHeight} of the window]
// Clipboard and drag data {harness}
//   clip.data {data}                [a new DataTransfer with setData(type, text) for each key of data, in its order]
//   clip.files {files: [{name, text}]}   [a new DataTransfer whose items are new File([text], name), in order]
//   clip.read {data: expr}          [{types, plain, html, effectAllowed} of the DataTransfer: its types, getData of
//                                   "text/plain" and "text/html"]
// Extensions {api, callbacks}
//   ext.clipFilter {log: expr, facet, name, transform}   [EditorView.clipboardInputFilter.of(f) for facet "input",
//                                   EditorView.clipboardOutputFilter.of(f) for "output"]: f(text, state) pushes [name,
//                                   text, state.doc.length (pos, callback)] and returns transform(text): "upper" upper case,
//                                   "bang" text + "!", "wrap" "<" + text + ">", "bar" text + "|", "double" text +
//                                   text, "empty" ""
//   ext.predicate {log: expr, facet, name, rule, throws?}   [EditorView.clickAddsSelectionRange.of(f) or
//                                   EditorView.dragMovesSelection.of(f), by facet]: f(event) pushes [name,
//                                   event.type], then with throws true throws new Error("boom " + name), else returns
//                                   by rule: "altKey" event.altKey, "ctrlKey" event.ctrlKey, true, false
//   ext.style {log: expr, name, give?, sels?: [[anchor, head]], again?: expr}   [EditorView.mouseSelectionStyle.of(f)]:
//                                   f(view, event) pushes [name, event.type, event.button]; without give it returns
//                                   null, with give true a style whose get(event, extend, multiple) pushes ["get",
//                                   event.type, extend, multiple] and returns EditorSelection.single(anchor, head)
//                                   of the next member of sels (anchor, head (pos); taken in turn, from the first
//                                   again after the last), and whose update(u) pushes ["update", u.docChanged,
//                                   u.transactions.length] and returns again.value as a boolean (false without
//                                   again; again a cell, set with cell.set)
//   ext.atomic {ranges: [[from, to]]}   [EditorView.atomicRanges.of(() => set), set = RangeSet.of(a
//                                   Decoration.mark({}) over each range)] from, to (pos) {api}
//   ext.widgets {specs: [{from, to?, name, ignore, hidden?, draggable?}]}   [EditorView.decorations.of(set)] {api}:
//                                   for each spec a Decoration.replace({widget}) over from..to, or without to a
//                                   Decoration.widget({widget, side: 1}) at from (from, to (pos)); the widget draws a
//                                   <span class="w-<name>"> holding "[<name>]" (draggable with draggable true), eq
//                                   compares names, ignoreEvent(e) returns true for ignore "all", false for "none",
//                                   e.type != "x" for "notX", and isHidden is hidden; for ignore "inherit" (part 3)
//                                   the widget does not override ignoreEvent (WidgetType's own runs) and is neither
//                                   hidden nor draggable
//   ext.lineNumbers {}              [lineNumbers()] {api}
//   ext.theme {spec}                [EditorView.theme(spec)] {api}
// Part 3 (docs/parity/ferrum-view/cards/spec-auditor.md "input (b), part 3": domchange.ts, domobserver.ts's
// EditContext and the facets and effects of extension.ts the chunk owns). EditContextManager is created only under
// browser.android (mirrors/cm6/view/src/domobserver.ts:87); the runner's pages are desktop Chromium, so the protocol's
// own entry point is reached by internal.applyChange, as part 1's input.offsetContentBy reaches an iOS-only call.
// domchange.ts's unexported functions are imported from the harness's build of the package source.
//   internal.findDiff {a, b, preferredPos, preferredSide}   [findDiff(a, b, preferredPos, preferredSide): {from,
//                                   toA, toB} or null] preferredPos (pos, on a); from, toA (pos, on a); from, toB
//                                   (pos, on b) {internal}
//   internal.sameSelPos {selection: expr, anchor, head}   [sameSelPos(selection, EditorSelection.range(anchor,
//                                   head))] anchor, head (pos) {internal}
//   internal.applyChange {view: expr, from, to, lines, sel: arg}   [applyDOMChangeInner(view, {from, to, insert:
//                                   Text.of(lines)}, sel ? EditorSelection.single(sel[0], sel[1]) : null), cm6's
//                                   boolean] from, to (pos, on the view's document), the inserted text's length
//                                   (pos), sel [anchor, head] (pos, on the document after the change) or null
//                                   {internal}
//   ext.inputHandler {log: expr, name, act}   [EditorView.inputHandler.of(f)] {api, callbacks}: f(view, from, to,
//                                   text, insert) pushes [name, from, to, text, view.composing, typeof insert] (from,
//                                   to (pos, callback)), then by act: "pass" returns false; "take" returns true;
//                                   "truthy" returns "yes"; "upper" dispatches {changes: {from, to, insert:
//                                   text.toUpperCase()}} and returns true; "memo" calls insert() twice, pushes
//                                   ["memo", the two results are the same object] and returns false;
//                                   "prefixThenInsert" dispatches {changes: {from: 0, insert: "X"}}, then
//                                   dispatches insert() and returns true; "stale" calls insert(), dispatches
//                                   {changes: {from: 0, insert: "X"}} and returns false; "throw" throws new
//                                   Error("handler boom")
//   facet.values {view: expr}       [{facet: value} of view.state.facet(EditorView[facet]) for inputHandler,
//                                   clipboardInputFilter, clipboardOutputFilter, focusChangeEffect,
//                                   mouseSelectionStyle, dragMovesSelection, clickAddsSelectionRange and editable:
//                                   {count} for an array, else the value] {api}
//   facet.isModuleFacet {name}      [EditorView[name] === the export of the same name of extension.ts, for a name of
//                                   facet.values] {internal, identity}
//   view.attr {view: expr, name}    [view.contentDOM.getAttribute(name)] {api}
//   effect.announce {text: arg}     [EditorView.announce.of(text)] {api}
//   effect.mapThrough {effect: expr, changes: arg, length}   [{kept: true, value} of effect.map(ChangeSet.of(changes,
//                                   length)), or {kept: false} when map gives undefined] changes (pos: ChangeSet.of's
//                                   positions and lengths), length (pos) {api}
//   view.announcer {view: expr}     [{html, texts, live, insideContent} of the view's .cm-announced element: its
//                                   innerHTML, the textContent of each child node, its aria-live attribute, whether
//                                   contentDOM contains it] {api}
//   plugin.readAtCreate {cell: expr}   [ViewPlugin.define(create)] {api, internal}: create(view) sets cell.seen =
//                                   {inputState: view.inputState exists, composing: view.composing, started:
//                                   view.compositionStarted} and returns {}
//   ext.placeholder {text}          [placeholder(text)] {api}
//   ext.specialChars {tab?}         [highlightSpecialChars(), or with tab true highlightSpecialChars({addSpecialChars:
//                                   /\t/})] {api}
//   ext.lineNumbersHandlers {log: expr, configs: [{name, map}]}   [lineNumbers({domEventHandlers}) for each
//                                   config, an array] {api, callbacks}: for each type of map a handler of (view,
//                                   line, event) that pushes [name, event.type, line.from, line.to, line.top] (from,
//                                   to (pos, callback); top in pixels) and returns map[type]
//   ext.gutterHandlers {log: expr, name, empty?, map?}   [gutter({class: "probe-gutter", renderEmptyElements: empty
//                                   true, domEventHandlers})] {api, callbacks}: domEventHandlers absent from the config
//                                   without map, undefined for map null, else built as in ext.lineNumbersHandlers
//   effect.editContextFormatting {marks: [[from, to, style]]}   [setEditContextFormatting.of(Decoration.set(a
//                                   Decoration.mark({attributes: {style}}) over each from..to))] from, to (pos)
//                                   {internal}: the effect is not exported from the package; extension.ts's is used
//   view.editContextFormatting {view: expr}   [[from, to, style] of each range of view.docView.editContextFormatting]
//                                   from, to (pos) {internal}
//   view.styledText {view: expr}    [[textContent, style attribute] of each element with a style attribute inside a
//                                   .cm-line] {api}
// S4 part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "input matcher, part 1"; generator gen-s4.ts). The runner
// now has android, ios, safari and gecko pages (tools/cm6/browser.ts): under android, view.observer.editContext exists
// (EditContextManager, mirrors/cm6/view/src/domobserver.ts:87) unless page.editContextOff ran before view.create.
// Additions to ops above: ext.handlers show "keyCode" event.keyCode, "mods" [ctrlKey, altKey, metaKey, shiftKey] as
// booleans, "synthetic" whether cm6 marked the event synthetic (dispatchKey, mirrors/cm6/view/src/dom.ts:338), "at"
// Date.now() when the function runs; input.read fields lastScrollTop, lastScrollLeft, lastIOSMomentumScroll,
// pendingIOSKey ({key, keyCode, mods: [ctrlKey, altKey, metaKey, shiftKey]} or null), delayedAndroidKey (of
// view.observer: {key, keyCode, force} or null), delayedFlush (view.observer.delayedFlush >= 0, a frame pending);
// ext.updateListener hands "changes" and "selection" to p.passed (where "callback", M114).
//   ext.lineWrapping {}             [EditorView.lineWrapping] {api}
//   ext.contentAttributes {attrs}   [EditorView.contentAttributes.of(attrs)] {api}
//   page.editContextOff {}          [EditorView.EDIT_CONTEXT = false, undefined]: views created after it use the
//                                   DOM path under android too {internal}
//   page.viewportRead {}            [{height, scale} of window.visualViewport, clientHeight of the document element:
//                                   the terms of iosVirtualKeyboardOpen, mirrors/cm6/view/src/input.ts:280] {harness}
//   view.setScroll {view: expr, top?, left?}   [undefined] sets view.scrollDOM.scrollTop and scrollLeft, each when
//                                   given (pixels; the scroll event the browser fires is handled at its time) {api}
//   input.editContext {view: expr}  [null without view.observer.editContext, else {attached:
//                                   view.contentDOM.editContext is the manager's EditContext, text: its text}] {internal}
//   view.contentAttrsStyle {view: expr}   [view.contentAttrs.style ?? null: the combined style string of the
//                                   contentAttributes facet before the DOM serializes it] {internal}
// S4 part 2 (docs/parity/ferrum-view/cards/spec-auditor.md "input matcher, part 2"; generator gen-s4-2.ts).
// Additions to ops above: ext.trLog hands "sel" and ext.clipFilter hands state.doc.length to p.passed (where
// "callback", M114); ext.widgets takes shadow (true: the widget's <span> also holds an open shadow root with one
// <b class="in-shadow">); event.fire takes target {shadowIn: selector}, the first child of the shadow root of the
// page's first element matching selector.
//   ext.blockWidget {at, name, height?, side?, to?}   [EditorView.decorations.of(Decoration.set([Decoration.widget({widget,
//                                   block: true, side}).range(at)]))] at, to (pos) {api}: the widget draws a <div
//                                   class="w-<name>"> holding "[<name>]", height px tall (30 when absent; its
//                                   estimatedHeight too), whose ignoreEvent returns false (WidgetType's own
//                                   returns true, and cm6 would not handle a press on it); side -1 when absent.
//                                   With `to`: Decoration.replace({widget, block: true}).range(at, to) instead (a
//                                   block widget replacing at..to; side is not used)
//   ext.wordChars {chars}           [EditorState.languageData.of(() => [{wordChars: chars}])] {api}
//   page.fragmentCapture {type}     [undefined] adds a capture listener on <div id="editor"> that moves the event's
//                                   target into a new DocumentFragment, before cm6's listener sees the event {harness}
// S4 part 3 (docs/parity/ferrum-view/cards/spec-auditor.md "input matcher, part 3"; generator gen-s4-3.ts). The ec.* ops
// reach the view's EditContextManager (android pages; mirrors/cm6/view/src/domobserver.ts:559-779) through events
// dispatched on its EditContext, as the browser delivers them; trusted input.text and input.compose reach the same
// handlers on an android page with the view focused. Offsets marked (pos, context) count UTF-16 units of the
// EditContext's text, which is the document from the manager's window start (max(0, main head - 10000) when the
// window was last reset, domobserver.ts:733-737) to its end; in a document shorter than 10000 units they equal
// document offsets. Each op throws when the view has no manager.
// Addition to an op above: ext.lineNumbersHandlers takes, in a config, again: true, which gives that lineNumbers
// config the handlers object of the config before it (one object passed twice; its name and map are not given).
//   ec.textupdate {view: expr, start, end, text: arg, selStart, selEnd?}   [undefined] {internal}: what the browser does at
//                                   an input method's text update: the EditContext's updateText(start, end, text) and
//                                   updateSelection(selStart, selEnd ?? selStart), then a TextUpdateEvent("textupdate",
//                                   {updateRangeStart: start, updateRangeEnd: end, text, selectionStart: selStart,
//                                   selectionEnd}) dispatched on it. start, end, selStart, selEnd (pos, context); the
//                                   text's length (pos)
//   ec.event {view: expr, type}     [undefined] a CompositionEvent(type) ("compositionstart", "compositionend")
//                                   dispatched on the EditContext {internal}
//   ec.bounds {view: expr, start, end}   [{start, rects}: the EditContext's characterBoundsRangeStart and
//                                   characterBounds() as [x, y, width, height] each, after a
//                                   CharacterBoundsUpdateEvent({rangeStart: start, rangeEnd: end}) dispatched on it]
//                                   start, end (pos, context), result start (pos, context); rects in pixels {internal}
//   ec.formats {view: expr, formats: [[start, end, style, thickness]], plain?}   [undefined] {internal}: a
//                                   TextFormatUpdateEvent whose textFormats are new TextFormat({rangeStart: start,
//                                   rangeEnd: end, underlineStyle: style, underlineThickness: thickness}) each
//                                   (Chromium accepts only its lower-case keywords: "none", "solid", "dotted",
//                                   "dashed", "wavy"; "none", "thin", "thick"), or with plain true an Event
//                                   "textformatupdate" whose getTextFormats returns plain objects with those four
//                                   fields, as Chromium before 2025 delivered capitalized values ("Dashed",
//                                   "Squiggle", "Solid", "Thin"; domobserver.ts:646). start, end (pos, context). An
//                                   exception in cm6's listener is the page's (page.errors), not the op's
//   ec.read {view: expr, fields: [field]}   [{field: value}] of the manager {internal}: text (the EditContext's text),
//                                   selection ([selectionStart, selectionEnd] of the EditContext, pos, context), window
//                                   ([from, to] of the manager, pos), composing (null or {contextBase (pos, context),
//                                   editorBase (pos), drifted}), pending (a context change awaiting its transaction),
//                                   handlers ({names: the keys of the handler table in order, protoNull: its prototype
//                                   is null})
//   ec.watch {view: expr, log: expr}   [undefined] {internal, callbacks}: the EditContext's updateSelectionBounds is
//                                   wrapped so that each call pushes ["selectionBounds", x, y, width, height] (pixels)
//                                   before it runs
//
// Item 4 fix, part 1 (docs/parity/ferrum-view/oracle/cm6/input/gen-fix.ts): the built-in beforeinput handler's
// insertReplacementText branch (mirrors/cm6/view/src/input.ts:965-975), reached by event.fire with class "InputEvent"
// and an init made with `record` holding inputType, a dataTransfer (clip.data) and targetRanges (a list of
// dom.textRange values). The InputEvent constructor keeps targetRanges, which getTargetRanges() returns.
//   dom.textRange {view: expr, line, start, end}   [new StaticRange({startContainer: n, startOffset: start,
//                                   endContainer: n, endOffset: end}), n the first child (a text node in every fixture
//                                   of the op: lines without decorations) of the view's line-th .cm-line element
//                                   (0-based)] {harness}: start, end (pos) are offsets in that text node, UTF-16 units
//                                   from the line's start
//
// Item 4 fix, part 2 (docs/parity/ferrum-view/oracle/cm6/input/gen-fix-2.ts): the cases S4 item 3's outcome rows
// raw/verify-drawn-3.jsonl:11, :12, :26, :29, :40 and :52 ran (the verifier's page probes
// .scratch/verifier/a0d6344763ed0dc78/probe-input.ts and probe-input2.ts).
//   page.collapseIn {selector, offset}   [undefined] {harness}: getSelection().collapse(n, offset), n the first child
//                                   (a text node in every fixture of the op: a widget's "[<name>]") of the page's
//                                   first element matching selector; offset (pos) in that text node's UTF-16 units.
//                                   The browser queues its own selectionchange for the change; a program that needs
//                                   cm6 to see it at once fires one with event.fire {type "selectionchange", target
//                                   "document"}
//   dropcursor.countReads {view: expr}   [a cell {n: 0}] {internal}: replaces the read of the drop cursor plugin's
//                                   measure request object (drawDropCursor.measureReq, the one object it passes to
//                                   every requestMeasure) by a function that adds 1 to n and calls the original; the
//                                   function keeps the name "bound readPos", so view.countMeasures still counts the
//                                   requests; `item` {of: cell, index: "n"} reads it
//   view.requestMeasure {view: expr}   [view.requestMeasure(); undefined] {api}
//   ext.crosshairAttrsOnly {key?}   [crosshairCursor() or crosshairCursor({key}), its second member alone: the
//                                   contentAttributes entry without the view plugin it reads] {api}
//
// S4 survivors, input part 1 (docs/parity/ferrum-view/oracle/cm6/input/gen-mut.ts; the card's section "input part 1,
// survivors"): the uncaught report of a rejected promise, and the visual viewport of an open on-screen keyboard.
//   page.rejections {}              [a list, to which a window "unhandledrejection" listener pushes {name, message} of
//                                   the reason of each promise rejected with no handler, calling preventDefault]
//                                   {harness}: an exception thrown in a microtask cm6 queued (the event InputState
//                                   defers while the view updates, mirrors/cm6/view/src/input.ts:112) reaches no
//                                   caller and no window "error" listener (page.errors), only this report; the browser
//                                   dispatches it in a task after the microtask, so a program reads the list after a
//                                   between op
//   page.keyboard {height}          [undefined] {harness}: window.visualViewport.height reads height (CSS pixels) from
//                                   now on, the scale and the layout viewport (document.documentElement.clientHeight)
//                                   staying as they are, as an open on-screen keyboard leaves the visual viewport on
//                                   iOS; the runner's page.visualViewport divides height and scale alike, so the
//                                   ratio iosVirtualKeyboardOpen computes (mirrors/cm6/view/src/input.ts:280-283)
//                                   stays 1 under it (F0878); page.viewportRead reads the value set here
//
// S4 survivors, input part 2 (docs/parity/ferrum-view/oracle/cm6/input/gen-mut-2.ts; the card's section "input part 2,
// survivors"): the window's horizontal scroll, a focus handler that dispatches, and a view inside a shadow root.
//   page.windowScroll {}            [{scrollX, scrollY} of the window] {harness}
//   ext.dispatchOn {type, userEvent}   [EditorView.domEventHandlers({[type]: f})] {api, callbacks}: f(event, view)
//                                   calls view.dispatch({userEvent}) (a transaction with no change, selection or
//                                   effect) and returns false
//   view.createShadow {doc?: arg, extensions?: [arg]}   [new EditorView({state: EditorState.create(c), parent: r,
//                                   root: r}), r the open shadow root of a new <div class="shadow-host"> appended to
//                                   <div id="editor">] {api}: c holding the keys given, as in view.create; the page's
//                                   stylesheet does not reach inside r (the view's own themes do), and focus inside r
//                                   leaves r.activeElement null while an element outside r is focused
//   page.shadowActive {view: expr}  ["content" when view.root.activeElement is the view's contentDOM, null when it is
//                                   null, else its tag name] {harness}
//
// S4 survivors, input part 3 (docs/parity/ferrum-view/oracle/cm6/input/gen-mut-3.ts; the card's section "input part 3,
// survivors: input.ts lines 662 to 796"): an event that arrives during an update at an element that update removes, and
// a DataTransfer without a file list.
// Addition to an op above: event.fireDuringUpdate takes target, class and init as event.fire does (target "content"
//   when absent, class "Event" when absent, init {} when absent; init is evaluated when the op runs, the event built
//   and dispatched in the plugin's update); without them it dispatches new Event(type) on contentDOM as before. The
//   plugin's update runs before the view redraws (mirrors/cm6/view/src/editorview.ts:324-327), so a target the same
//   transaction removes is still in the document when the event is dispatched, and InputState defers the handler to a
//   microtask (mirrors/cm6/view/src/input.ts:112), which runs after the redraw.
//   clip.nullFiles {data}           [a new DataTransfer with setData(type, text) for each key of data, in its order,
//                                   whose files reads null (an own property of the object, over DataTransfer's getter):
//                                   a drop payload with no file list, which handlers.drop tests for truthiness
//                                   (mirrors/cm6/view/src/input.ts:760-761)] {harness}
//
// S4 survivors, input part 7 (docs/parity/ferrum-view/oracle/cm6/input/gen-mut-7.ts; the card's section "input part 7,
// survivors: domobserver.ts EditContextManager.constructor"): the operating-system flags the text update reads, and a
// root that gives no selection.
//   browser.set {mac?, android?}    [sets those flags of cm6's browser module (mirrors/cm6/view/src/browser.ts, an
//                                   object read at each use) for the rest of the program; undefined] {internal}: an
//                                   android page builds the view's EditContextManager when the view is created
//                                   (mirrors/cm6/view/src/domobserver.ts:87-90), and a program that sets the flags
//                                   after that runs the manager's handlers under the operating-system flags it states,
//                                   as a surface gives them to the text-input protocol (D8)
//   page.rootSelectionNull {view: expr}   [undefined] {harness}: the view's root, a shadow root (view.createShadow),
//                                   gets an own getSelection returning null, which cm6's getSelection then calls
//                                   (mirrors/cm6/view/src/dom.ts:11-12): a root whose selection is unavailable, as the
//                                   Selection API gives null for a document without a browsing context
//
// S4 second sample, input fix (docs/parity/ferrum-view/oracle/cm6/input/gen-fix-s2.ts; the card's section "input,
// second sample"): a dropped file whose read fails.
//   page.failingReader {prefix}     [undefined] {harness}: window.FileReader is replaced, for the rest of the program,
//                                   by a subclass whose readAsText(file), for a File whose name starts with prefix,
//                                   reads nothing and dispatches an Event "error" on the reader in a microtask (cm6's
//                                   reader.onerror runs, reader.onload never; reader.result stays null), and reads
//                                   every other file as FileReader does: a file the browser fails to read, which
//                                   handlers.drop counts as finished (mirrors/cm6/view/src/input.ts:763-767)
// Addition to an op above: clip.files takes data ({type: text}): before the files are added, setData(type, text) for
//   each key of data, in its order (a drop that carries files and text together); without data it is as before.
//
// Combinations (docs/parity/ferrum-view/oracle/cm6/input/gen-combo.ts and gen-combo-2.ts; Q188: decorations that
// follow the document).
//   ext.decoField {ranges: [range], provide}   [a StateField whose first value is Decoration.set of the ranges (sorted:
//                                   Decoration.set(ranges, true)), and which maps its value through each transaction's
//                                   changes (value.map(tr.changes), as mirrors/cm6/language/src/fold.ts:105, :128 keep
//                                   their sets); provided to EditorView.decorations (provide "decorations",
//                                   EditorView.decorations.from(field)) or EditorView.atomicRanges (provide
//                                   "atomicRanges", the function of the view returning the field's value)] {api}.
//                                   A range: {kind "mark", from, to} Decoration.mark({}) (as ext.atomic builds);
//                                   {kind "widget", from, to?, name, ignore, hidden?, draggable?} the widget of
//                                   ext.widgets, a Decoration.replace({widget}) over from..to or without to a
//                                   Decoration.widget({widget, side: 1}) at from; {kind "replace", from, to}
//                                   Decoration.replace({}) (as ext.replace); {kind "block", at, name, side, height?}
//                                   the block widget of ext.blockWidget at at. from, to, at (pos)
//   field.read {view: expr, field: expr}   [[from, to] of each range of view.state.field(field), in the set's order]
//                                   from, to (pos) {api}
//
// The text window (docs/parity/ferrum-view/oracle/cm6/input/gen-fix-5.ts; the card's section "the text window: input"):
// the slice of a long document the manager keeps for the platform's input method (docs/parity/ferrum-view/design.md §4.8).
//   doc.numbered {count, pad}       [count lines, the i-th (from 0) i written with five digits followed by pad, joined by
//                                   "\n"] {harness}: with a pad of four UTF-16 units a line and its break are ten units,
//                                   so the unit at p is in line floor(p / 10) and a slice of the text says where it is from
//   ext.transactionFilter {act, also?}   [EditorState.transactionFilter.of(f)] {api}: f returns the transaction as it is
//                                   unless it changes the document with a user event "input"; then by act: "drop" returns
//                                   [] (the transaction does nothing); "upper" returns its changes with each insert in
//                                   upper case, its selection and its user event; "also" returns [the transaction, {changes:
//                                   also}], "instead" {changes: also} alone, also a list of {from, to?, insert?} (from, to
//                                   (pos, on the document before), each insert's length (pos)). "still" returns [] for a
//                                   transaction that sets a selection with a user event "select" and no change of the
//                                   document, and every other as it is
//   ec.calls {view: expr, log: expr}   [undefined] {internal, callbacks}: the EditContext's updateText and updateSelection
//                                   are wrapped so that each call cm6 makes pushes, before it runs, ["updateText", start,
//                                   end, text] (start, end (pos, context, callback); a text of more than 40 units as
//                                   {length, first, last}: its length (pos, callback) and its first and last ten units) or
//                                   ["updateSelection", start, end] (pos, context, callback): what cm6 orders the
//                                   platform to change. The calls ec.textupdate makes for the browser are not logged
// Additions to ops above: ec.read fields textLength (the EditContext's text's length, pos, context), textEnds (its first
//   and last ten units), synced (the text equals view.state.doc.sliceString(from, to) of the manager's window), for a text
//   too long to record; ext.inputHandler act "brackets": dispatches state.changeByRange giving each range r {changes:
//   {from: r.from, to: r.to, insert: text + ")"}, range: a cursor after the text}, with the user event "input.type", and
//   returns true: a pair inserted at every cursor, as mirrors/cm6/autocomplete/src/closebrackets.ts handleOpen does at
//   empty ranges.
//
// A selection the platform makes (docs/parity/ferrum-view/oracle/cm6/input/gen-fix-6.ts; the card's section "the window's
// rule: input", item 4): a selection handle, a long press, "Select all" of a system menu, a screen reader
// (docs/parity/ferrum-view/design.md §4.11).
//   page.select {view: expr, anchor, head, unfocused?}   [undefined] {harness, internal}: getSelection().setBaseAndExtent(a.node, a.offset,
//                                   h.node, h.offset) of a = view.domAtPos(anchor) and h = view.domAtPos(head), the
//                                   browser's selection moved with no key, pointer or touch event, then
//                                   view.observer.flush(), which reads it into the view now, as page.collapseIn and
//                                   view.observerFlush do for a widget's text. anchor, head (pos): both in text the view
//                                   has drawn (the op throws for one outside view.viewport). The browser queues its own
//                                   selectionchange, which finds the selection already read. Chromium gives the focus
//                                   to an editable element its selection enters when the page has the focus; with
//                                   unfocused true the content is blurred before the flush, as in a window without the
//                                   focus, where the browser gives none
//
// What a surface reports (docs/parity/ferrum-view/oracle/cm6/input/gen-fix-7.ts; the card's section "what a surface
// reports: input, heights", items 3 and 4): resizes, scrolls, the content or a gap coming into the window, printing
// (mirrors/cm6/view/src/domobserver.ts:110-169). The browser delivers its reports of a size, a scroll or an intersection
// in a rendering step: a program that changed one takes a between op after it (the idle `input.mouse` above), and the
// clock stands still meanwhile, so that the report comes at the time of the change.
//   view.watchMeasures {view: expr, log: expr}   [undefined] {internal, callbacks}: wraps view.requestMeasure and
//                                   view.measure (own properties over EditorView's methods, which the wrappers call):
//                                   before it runs, a request without an argument pushes ["requestMeasure", Date.now()]
//                                   and a measure ["measure", Date.now()]. A request with one (a measure request's
//                                   object) is not logged, nor one DOMObserver.flush makes (domobserver.ts:413, at the
//                                   start of a scroll report and of a measure): it belongs to the reading of the DOM,
//                                   and the measure it asks for is the one that runs. The frame a request schedules
//                                   calls view.measure
//   observer.read {view: expr}      [{intersecting: whether the last report of the content's intersection with the window
//                                   was above 0, resizeWaiting: resizeTimeout >= 0, the 50 ms timer runs, gaps: the count
//                                   of gap elements watched} of view.observer] {internal}
//   view.measured {view: expr}        [{inView: view.inView, contentHeight: view.contentHeight, editorWidth:
//                                   view.viewState.editorWidth, printing: view.viewState.printing}] {api, internal}
//   view.setState {view: expr, doc: arg, extensions?: [arg]}   [view.setState(EditorState.create({doc, extensions}));
//                                   undefined] {api}
//   page.scrollTo {y}               [undefined] window.scrollTo(0, y) {harness}
//   page.scrollEditor {top}         [undefined] <div id="editor">.scrollTop = top (with page.style overflow, a container
//                                   around the editor that scrolls) {harness}
//   page.matchMedia {form}          [undefined] {harness}: what window.matchMedia is for the views created after it: form
//                                   "none", undefined (a browser without media queries, where cm6 listens for
//                                   "beforeprint": domobserver.ts:459); "legacy", a function whose list has `matches` and
//                                   addListener alone, no addEventListener, and hands each listener the list itself, which has
//                                   no `type` (Safari before 14: domobserver.ts:162, :457)
// Additions to ops above: event.fire takes target "window"; ext.dispatchOn takes changes (from, to?, insert? as
//   view.dispatch reads them (pos)), which its transaction then holds beside the user event.
//
// What the design's readers found (docs/parity/ferrum-view/oracle/cm6/input/gen-fix-9.ts; the card's section "what the
// design's readers found", items 2 to 5).
//   ext.fieldPanel {}               [showPanel.of(c)] {api}: a panel at the bottom whose dom is a <div> holding an
//                                   <input class="in-panel">
//   page.focusSelector {selector}   [undefined] focuses the page's first element matching selector {harness}
//   page.fieldValue {selector}      [the value of the first field matching selector] {harness}
//   page.styleRule {css}            [undefined] appends a <style> holding css to the page's head: the page is laid out
//                                   anew with no DOM change inside the editor {harness}
//   ext.phrases {phrases}           [EditorState.phrases.of(phrases)] {api}
// Additions to ops above: ext.widgets takes field (true: the widget's <span> also holds an <input class="in-<name>">).
import {EditorView, ViewPlugin, Decoration, WidgetType, keymap, dropCursor, rectangularSelection, crosshairCursor, lineNumbers,
  gutter, placeholder, highlightSpecialChars, showPanel} from "@codemirror/view"
import {EditorState, EditorSelection, Compartment, Prec, StateEffect, StateField, Transaction, RangeSet, ChangeSet, Text} from "@codemirror/state"
import {Language, Program, markRead} from "@harness/program"
import {browserOps} from "@harness/page"
import {findDiff, sameSelPos, applyDOMChangeInner} from "../../../../../../.harness/view/cm6/view/src/domchange"
import * as extensionModule from "../../../../../../.harness/view/cm6/view/src/extension"
import browser from "../../../../../../.harness/view/cm6/view/src/browser"

const isExpr = (x: any) => !!x && typeof x == "object" && !Array.isArray(x) && ("$" in x || "op" in x)
/** An `arg`: an expression's value, or the data as it is (read whole). */
const A = (p: Program, x: any) => { if (isExpr(x)) return p.ev(x); markRead(x); return x }
const editorParent = () => document.getElementById("editor")!
const sel = (s: EditorSelection) => ({main: s.mainIndex, ranges: s.ranges.map(r => [r.anchor, r.head])})
/** A selection with each range's assoc, goal column and undirectional flag (each only when set). */
const selFull = (s: EditorSelection) => ({main: s.mainIndex, ranges: s.ranges.map(r => {
  const o: any = {anchor: r.anchor, head: r.head}
  if (r.assoc) o.assoc = r.assoc
  if (r.goalColumn != null) o.goalColumn = r.goalColumn
  if (r.undirectional) o.undirectional = true
  return o
})})
const [dropField] = dropCursor() as any[]

export const lang = browserOps(new Language("input", ["engine", "case", "variant", "seed", "note"]))
export const run = lang.run.bind(lang)
const o = (name: string, kinds: any[], run: (a: any, p: Program) => any) => lang.op(name, kinds, run)

// values the program builds
o("repeat", ["harness"], a => String(a.text).repeat(a.count))
o("lines", ["harness"], a => Array.from({length: a.count}, () => "text" in a ? a.text : "x").join("\n"))
o("clock.now", ["harness"], () => Date.now())

// the page
o("page.style", ["harness"], a => { (editorParent().style as any)[a.prop] = a.value; return undefined })
o("page.preventCapture", ["harness"], a => { editorParent().addEventListener(a.type, e => e.preventDefault(), true); return undefined })
o("page.countIn", ["harness"], a => document.querySelectorAll(a.selector).length)
o("page.watchDefault", ["harness"], a => { const seen: boolean[] = []; window.addEventListener(a.type, e => { seen.push(e.defaultPrevented) }); return seen })

// events
/** The event classes, read when an op runs (the page's globals; the module is also loaded outside a page). */
const EVENT_CLASSES = (): Record<string, any> => ({Event, KeyboardEvent, MouseEvent, WheelEvent, DragEvent, CompositionEvent, FocusEvent, ClipboardEvent, InputEvent})
function node(view: EditorView, t: any): any {
  if (t === undefined || t == "content") return view.contentDOM
  if (t === null) return null
  if (t == "body") return document.body
  if (t == "document") return document
  if (t == "window") return window
  if (typeof t == "object" && "line" in t) return view.contentDOM.querySelectorAll(".cm-line")[t.line]
  if (typeof t == "object" && "selector" in t) return document.querySelector(t.selector)
  if (typeof t == "object" && "shadowIn" in t) return document.querySelector(t.shadowIn)!.shadowRoot!.firstChild
  throw new Error("event: target " + JSON.stringify(t))
}
o("event.fire", ["harness"], (a, p) => {
  const view = p.ev(a.view)
  const cls = a.class ?? (/^key/.test(a.type) ? "KeyboardEvent" : "Event")
  const init = "init" in a ? {...A(p, a.init)} : {}
  if ("at" in a) { const pt = p.ev(a.at); init.clientX = pt.clientX; init.clientY = pt.clientY }
  if ("related" in a) init.relatedTarget = node(view, a.related)
  const e = new (EVENT_CLASSES()[cls])(a.type, init)
  if ("define" in a) { markRead(a.define); for (const k in a.define) Object.defineProperty(e, k, {value: a.define[k]}) }
  const target = a.target == "underPoint" ? document.elementFromPoint(init.clientX, init.clientY) ?? view.contentDOM : node(view, a.target)
  target.dispatchEvent(e)
  return e.defaultPrevented
})
o("event.fireDuringUpdate", ["api", "callbacks"], (a, p) => {
  const when = p.ev(a.when), log = p.ev(a.log), type = a.type
  // part 3 survivors: target, class and init as in event.fire
  const cls = a.class ?? "Event", init = "init" in a ? {...A(p, a.init)} : null, target = a.target
  markRead(target)
  return ViewPlugin.define(view => ({update(u: any) {
    if (u.transactions.some((t: any) => t.effects.some((e: any) => e.is(when)))) {
      const ev = init ? new (EVENT_CLASSES()[cls])(type, init) : new (EVENT_CLASSES()[cls])(type)
      log.push(["update-start"]); node(view, target).dispatchEvent(ev); log.push(["update-end"])
    }
  }}))
})

/** The class attribute of an element target, its parent's for a text node (part 3). */
const targetName = (t: any): string => t && t.nodeType == 3 ? "text in " + (t.parentNode as Element).className : t && t.className != null ? String(t.className) : String(t)
// extensions
o("ext.handlers", ["api", "callbacks", "internal"], (a, p) => {
  const log = p.ev(a.log), m: any = {}
  markRead(a.map)
  for (const type in a.map) {
    const s = a.map[type]
    if (s.absent) { m[type] = undefined; continue }
    m[type] = (e: any, view: any) => {
      const entry: any[] = [s.name, e.type]
      for (const f of s.show ?? []) {
        if (f == "doc") entry.push(view.state.doc.toString())
        else if (f == "updateState") entry.push(view.updateState)
        else if (f == "keyState") entry.push([view.inputState.lastKeyCode, view.inputState.lastKeyTime])
        else if (f == "defaultPrevented") entry.push(e.defaultPrevented)
        else if (f == "target") entry.push(targetName(e.target))
        else if (f == "keyCode") entry.push(e.keyCode)
        else if (f == "mods") entry.push([!!e.ctrlKey, !!e.altKey, !!e.metaKey, !!e.shiftKey])
        else if (f == "synthetic") entry.push(!!e.synthetic)
        else if (f == "at") entry.push(Date.now())
        else if (f == "composition") entry.push([view.compositionStarted, view.composing])
        else throw new Error("ext.handlers: show " + f)
      }
      log.push(entry)
      if (s.throws) throw new Error("boom " + s.name)
      return s.returns
    }
  }
  if (a.kind == "handlers") return EditorView.domEventHandlers(m)
  if (a.kind == "observers") return EditorView.domEventObservers(m)
  throw new Error("ext.handlers: kind " + a.kind)
})
o("plugin.handlers", ["api", "callbacks", "identity"], (a, p) => {
  const log = p.ev(a.log), name = a.name, crash = "crash" in a ? p.ev(a.crash) : null
  markRead(a.types)
  let n = 0
  const handlers: any = {}
  for (const t of a.types) handlers[t] = function (this: any, e: Event, view: any) { log.push([name, this?.id, this?.destroyed, e.type, view instanceof EditorView]) }
  let observers: any = undefined
  if ("observers" in a) {
    markRead(a.observers); observers = {}
    for (const t of a.observers) observers[t] = function (this: any, e: Event, view: any) { log.push([name + ":observer", this?.id, this?.destroyed, e.type, view instanceof EditorView]); return true }
  }
  return ViewPlugin.define(() => ({id: name + (++n), destroyed: false,
    update(u: any) { if (crash && u.transactions.some((t: any) => t.effects.some((e: any) => e.is(crash)))) throw new Error("update " + name) },
    destroy() { (this as any).destroyed = true }}), observers ? {eventHandlers: handlers, eventObservers: observers} : {eventHandlers: handlers})
})
o("ext.prec", ["api"], (a, p) => (Prec as any)[a.level](A(p, a.ext)))
o("compartment.make", ["api"], () => new Compartment)
o("compartment.of", ["api"], (a, p) => p.ev(a.comp).of(A(p, a.ext)))
o("effect.reconfigure", ["api"], (a, p) => p.ev(a.comp).reconfigure(A(p, a.ext)))
o("effect.appendConfig", ["api"], (a, p) => StateEffect.appendConfig.of(A(p, a.ext)))
o("effect.define", ["api"], () => StateEffect.define())
o("effect.of", ["api"], (a, p) => p.ev(a.type).of(A(p, a.value)))
o("ext.exceptionSink", ["api", "callbacks"], (a, p) => { const log = p.ev(a.log); return EditorView.exceptionSink.of((e: any) => { log.push(["sink", String(e)]) }) })
o("ext.keymap", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, returns = a.returns  // read when the op runs: a keymap never called still reads them
  return keymap.of([{key: a.key, run: () => { log.push([name]); return returns }}])
})
const STD_ANN = () => [Transaction.userEvent, Transaction.addToHistory, Transaction.remote, Transaction.time]
o("ext.updateListener", ["api", "callbacks", "internal"], (a, p) => {
  const log = p.ev(a.log), name = a.name, fields: string[] = a.show, eff = "effect" in a ? p.ev(a.effect) : null
  markRead(fields)
  return EditorView.updateListener.of(u => {
    const rec: any = {}
    for (const f of fields) {
      switch (f) {
        case "tr": rec.tr = u.transactions.length; break
        case "at": rec.at = Date.now(); break
        case "doc": rec.doc = u.state.doc.toString(); break
        case "focusChanged": rec.focusChanged = u.focusChanged; break
        case "hasFocus": rec.hasFocus = u.view.hasFocus; break
        case "docChanged": rec.docChanged = u.docChanged; break
        case "effects": rec.effects = u.transactions.map(t => t.effects.filter(e => e.is(eff!)).map(e => e.value)); break
        case "focusAnn": rec.focusAnn = u.transactions.map(t => {
          const std = STD_ANN(), x = (t as any).annotations.find((n: any) => std.indexOf(n.type) < 0 && typeof n.value == "boolean")
          return x ? x.value : null }); break
        case "userEvent": rec.userEvent = u.transactions.map(t => t.annotation(Transaction.userEvent) ?? null); break
        case "changes": rec.changes = p.passed("ext.updateListener", u.transactions.map(t => t.changes.empty ? null : t.changes.toJSON())); break
        case "selection": rec.selection = p.passed("ext.updateListener", u.state.selection.ranges.map(r => [r.anchor, r.head])); break
        default: throw new Error("ext.updateListener: field " + f)
      }
    }
    log.push([name, rec])
  })
})
o("ext.focusChangeEffect", ["api", "callbacks"], (a, p) => {
  const eff = p.ev(a.effect), name = a.name, nul = !!a.returnsNull, doc = !!a.showDoc
  return EditorView.focusChangeEffect.of((state, focusing) => nul ? null : eff.of(name + ":" + focusing + (doc ? ":" + state.doc.toString() : "")))
})
o("ext.effectCatcher", ["api", "callbacks", "internal"], (a, p) => {
  const cell = p.ev(a.cell)
  return EditorView.updateListener.of(u => { if (cell.type) return; for (const t of u.transactions) if (t.effects.length) { cell.type = t.effects[0].type; return } })
})
o("ext.readOnly", ["api"], () => EditorState.readOnly.of(true))
o("ext.editable", ["api"], a => EditorView.editable.of(a.value))
o("ext.allowMultiple", ["api"], () => EditorState.allowMultipleSelections.of(true))
o("ext.tabSize", ["api"], a => EditorState.tabSize.of(a.size))
o("ext.lineSeparator", ["api"], a => EditorState.lineSeparator.of(a.sep))
o("ext.replace", ["api"], a => EditorView.decorations.of(Decoration.set([Decoration.replace({}).range(a.from, a.to)])))
o("ext.dropCursor", ["api"], () => dropCursor())
o("ext.rectangularSelection", ["api"], a => {
  if (!("filter" in a)) return rectangularSelection()
  if (a.filter == "shift") return rectangularSelection({eventFilter: (e: any) => e.shiftKey})
  throw new Error("ext.rectangularSelection: filter " + a.filter)
})
o("ext.crosshairCursor", ["api"], a => "key" in a ? crosshairCursor({key: a.key}) : crosshairCursor())
o("ext.mouseStyle", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log)
  return EditorView.mouseSelectionStyle.of((view, e: any) => { log.push([a.name, e.altKey, e.button]); return null })
})

// state and views
o("selection.make", ["api"], a => EditorSelection.create(a.ranges.map(([x, y, assoc]: number[]) => assoc !== undefined && x == y ? EditorSelection.cursor(x, assoc) : EditorSelection.range(x, y)), a.main ?? 0))
o("view.create", ["api"], (a, p) => {
  const c: any = {}
  if ("doc" in a) c.doc = A(p, a.doc)
  if ("selection" in a) c.selection = A(p, a.selection)
  if ("extensions" in a) c.extensions = a.extensions.map((x: any) => A(p, x))
  return new EditorView({state: EditorState.create(c), parent: editorParent()})
})
o("view.dispatch", ["api"], (a, p) => { p.ev(a.view).dispatch(...a.specs.map((x: any) => A(p, x))); return undefined })
o("view.update", ["api"], (a, p) => { p.ev(a.view).update([]); return undefined })
o("view.doc", ["api"], (a, p) => p.ev(a.view).state.doc.toString())
o("view.selection", ["api"], (a, p) => sel(p.ev(a.view).state.selection))
o("view.focus", ["api"], (a, p) => { p.ev(a.view).focus(); return undefined })
o("view.blur", ["api"], (a, p) => { p.ev(a.view).contentDOM.blur(); return undefined })
o("view.hasFocus", ["api"], (a, p) => p.ev(a.view).hasFocus)
o("view.destroy", ["api"], (a, p) => { p.ev(a.view).destroy(); return undefined })
o("view.setTabFocusMode", ["api"], (a, p) => { const v = p.ev(a.view); if ("to" in a) v.setTabFocusMode(A(p, a.to)); else v.setTabFocusMode(); return undefined })
o("view.composing", ["api"], (a, p) => { const v = p.ev(a.view); return {composing: v.composing, started: v.compositionStarted} })
o("view.viewport", ["api"], (a, p) => { const v = p.ev(a.view); return [v.viewport.from, v.viewport.to] })
o("view.posAtCoords", ["api"], (a, p) => {
  const v = p.ev(a.view), pt = A(p, a.point), c = {x: pt.clientX, y: pt.clientY}
  return a.precise === false ? v.posAtCoords(c, false) : v.posAtCoords(c)
})
o("view.pointAt", ["api"], (a, p) => {
  const v = p.ev(a.view), c = v.coordsAtPos(A(p, a.pos), a.side ?? 1)
  if (!c) throw new Error("view.pointAt: no coordinates")
  return {clientX: c.left + (a.dx ?? 0), clientY: (c.top + c.bottom) / 2}
})
o("view.pointInLine", ["api"], (a, p) => {
  const v = p.ev(a.view), b = v.lineBlockAt(v.state.doc.line(a.line).from), c = v.coordsAtPos(0, 1)
  return {clientX: c.left + A(p, a.dx), clientY: v.documentTop + b.top + b.height / 2}
})
o("view.coords", ["api"], (a, p) => { const c = p.ev(a.view).coordsAtPos(A(p, a.pos), a.side ?? 1); return c ? {left: c.left, right: c.right, top: c.top, bottom: c.bottom} : null })
o("view.scrollerBox", ["api"], (a, p) => { const s = p.ev(a.view).scrollDOM, r = s.getBoundingClientRect(); return {left: r.left, top: r.top, scrollLeft: s.scrollLeft, scrollTop: s.scrollTop} })
o("view.contentStyle", ["api"], (a, p) => p.ev(a.view).contentDOM.getAttribute("style"))
o("view.scale", ["api"], (a, p) => { const v = p.ev(a.view); return {scaleX: v.scaleX, scaleY: v.scaleY} })
o("view.charWidth", ["api"], (a, p) => p.ev(a.view).defaultCharacterWidth)
o("view.countMeasures", ["internal"], (a, p) => {
  const v = p.ev(a.view), cell = {n: 0}, m = v.requestMeasure.bind(v)
  v.requestMeasure = (r: any) => { if (r && r.read && r.read.name == "bound readPos") cell.n++; return m(r) }
  return cell
})

o("view.countUpdates", ["internal"], (a, p) => {
  const v = p.ev(a.view), cell = {n: 0}, u = v.update.bind(v)
  v.update = (trs: any) => { if (!trs.length) cell.n++; return u(trs) }
  return cell
})

// InputState
const READ: Record<string, (s: any, v: any) => any> = {
  lastKeyCode: s => s.lastKeyCode, lastKeyTime: s => s.lastKeyTime, tabFocusMode: s => s.tabFocusMode,
  lastSelectionOrigin: s => s.lastSelectionOrigin, lastSelectionTime: s => s.lastSelectionTime, composing: s => s.composing,
  compositionFirstChange: s => s.compositionFirstChange, compositionEndedAt: s => s.compositionEndedAt,
  compositionPendingKey: s => s.compositionPendingKey, compositionPendingChange: s => s.compositionPendingChange,
  lastFocusTime: s => s.lastFocusTime, notifiedFocused: s => s.notifiedFocused, lastWheelEvent: s => s.lastWheelEvent,
  touchActive: s => s.touchActive, lastTouchTime: s => s.lastTouchTime, lastTouchX: s => s.lastTouchX, lastTouchY: s => s.lastTouchY,
  mouseSelection: s => !!s.mouseSelection,
  contentOffset: s => s.contentOffset ? {offset: s.contentOffset.offset, timeout: !!s.contentOffset.timeout} : null,
  draggedContent: s => s.draggedContent ? [s.draggedContent.from, s.draggedContent.to] : null,
  draggedRange: s => s.draggedContent ? {anchor: s.draggedContent.anchor, head: s.draggedContent.head, undirectional: s.draggedContent.undirectional} : null,
  editContext: (s, v) => !!v.observer.editContext,
  handlerTypes: s => Object.keys(s.handlers),
  handlerCounts: s => Object.fromEntries(Object.entries(s.handlers).map(([k, t]: any) => [k, [t.observers.length, t.handlers.length]])),
  lastScrollTop: s => s.lastScrollTop, lastScrollLeft: s => s.lastScrollLeft, lastIOSMomentumScroll: s => s.lastIOSMomentumScroll,
  pendingIOSKey: s => s.pendingIOSKey ? {key: s.pendingIOSKey.key, keyCode: s.pendingIOSKey.keyCode, mods: [s.pendingIOSKey.mods.ctrlKey,
    s.pendingIOSKey.mods.altKey, s.pendingIOSKey.mods.metaKey, s.pendingIOSKey.mods.shiftKey]} : null,
  delayedAndroidKey: (s, v) => v.observer.delayedAndroidKey ? {key: v.observer.delayedAndroidKey.key, keyCode: v.observer.delayedAndroidKey.keyCode,
    force: v.observer.delayedAndroidKey.force} : null,
  delayedFlush: (s, v) => v.observer.delayedFlush >= 0,
}
o("input.read", ["internal"], (a, p) => {
  const v = p.ev(a.view), r: any = {}
  markRead(a.fields)
  for (const f of a.fields) { if (!READ[f]) throw new Error("input.read: field " + f); r[f] = READ[f](v.inputState, v) }
  return r
})
const SETTABLE = ["composing", "tabFocusMode", "compositionFirstChange", "lastSelectionOrigin", "draggedContent"]
o("input.set", ["internal"], (a, p) => {
  const v = p.ev(a.view), val = A(p, a.value)
  if (SETTABLE.indexOf(a.field) < 0) throw new Error("input.set: field " + a.field)
  v.inputState[a.field] = a.field == "draggedContent" && val ? EditorSelection.range(val[0], val[1]) : val
  return undefined
})
const SCROLLERS: Record<string, (v: any) => Element | null> = {editor: () => editorParent(), scrollDOM: v => v.scrollDOM, none: () => null}
o("input.offsetContentBy", ["internal"], (a, p) => {
  const v: any = p.ev(a.view)
  if (!SCROLLERS[a.scroller]) throw new Error("input.offsetContentBy: scroller " + a.scroller)
  v.inputState.offsetContentBy(a.offset, SCROLLERS[a.scroller](v)); return undefined
})
o("input.scheduleContentOffsetClear", ["internal"], (a, p) => { (p.ev(a.view) as any).inputState.scheduleContentOffsetClear(); return undefined })
o("input.clearContentOffset", ["internal"], (a, p) => { (p.ev(a.view) as any).inputState.clearContentOffset(); return undefined })
o("page.scroll", ["harness"], (a, p) => {
  const v: any = p.ev(a.view)
  return {scrollOffset: v.scrollDOM.style.getPropertyValue("--scroll-offset"), editorScrollTop: editorParent().scrollTop, windowScrollY: window.scrollY}
})
o("input.gesture", ["internal", "callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name
  return {update() { log.push([name, "update"]) }, destroy() { log.push([name, "destroy"]) }}
})
o("input.startMouseSelection", ["internal"], (a, p) => { p.ev(a.view).inputState.startMouseSelection(p.ev(a.gesture)); return undefined })

// dropCursor
o("dropcursor.pos", ["internal"], (a, p) => p.ev(a.view).state.field(dropField))
o("dropcursor.element", ["api"], (a, p) => {
  const v = p.ev(a.view), all = v.scrollDOM.querySelectorAll(".cm-dropCursor")
  if (!all.length) return null
  const c = all[0] as HTMLElement
  return {count: all.length, left: c.style.left, top: c.style.top, height: c.style.height, parentIsScroller: c.parentNode == v.scrollDOM}
})

// rectangular selection
const styleFor = (v: EditorView, e: any) => { for (const f of v.state.facet(EditorView.mouseSelectionStyle)) { const s = f(v, e); if (s) return s } return null }
o("rect.style", ["api"], (a, p) => styleFor(p.ev(a.view), A(p, a.event)))
o("rect.get", ["api"], (a, p) => sel(p.ev(a.style).get(A(p, a.event), false, a.multiple ?? false)))
o("rect.selection", ["api"], (a, p) => p.ev(a.style).get(A(p, a.event), false, a.multiple ?? false))
o("rect.dispatchFollow", ["api"], (a, p) => {
  const style = p.ev(a.style), v = p.ev(a.view), s0 = v.state, tr = s0.update(...a.specs.map((x: any) => A(p, x)))
  v.dispatch(tr)
  style.update({docChanged: tr.docChanged, changes: tr.changes, startState: s0, state: v.state, transactions: [tr]})
  return undefined
})

// ===== part 2: mouse selection, clipboard, drag and drop (input.ts lines 336 to 870)
o("ext.trLog", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), fields: string[] = a.show
  markRead(fields)
  return EditorView.updateListener.of(u => {
    for (const t of u.transactions) {
      const rec: any = {}
      for (const f of fields) {
        if (f == "sel") rec.sel = t.selection ? p.passed("ext.trLog", selFull(t.selection)) : null
        else if (f == "userEvent") rec.userEvent = t.annotation(Transaction.userEvent) ?? null
        else if (f == "scroll") rec.scroll = t.scrollIntoView
        else if (f == "doc") rec.doc = t.state.doc.toString()
        else if (f == "docChanged") rec.docChanged = t.docChanged
        else throw new Error("ext.trLog: field " + f)
      }
      log.push(rec)
    }
  })
})
o("cell.set", ["harness"], (a, p) => { p.ev(a.cell)[a.key] = A(p, a.value); return undefined })
o("view.selectionFull", ["api"], (a, p) => selFull(p.ev(a.view).state.selection))
o("view.moveVertically", ["api"], (a, p) => {
  const v = p.ev(a.view), r = v.moveVertically(v.state.selection.main, a.forward)
  return {head: r.head, goalColumn: r.goalColumn ?? null}
})
o("view.lineTexts", ["api"], (a, p) => { const d = p.ev(a.view).state.doc; return Array.from({length: d.lines}, (_, i) => d.line(i + 1).text) })
o("view.observerFlush", ["internal"], (a, p) => { (p.ev(a.view) as any).observer.flush(); return undefined })
o("view.gutterRight", ["api"], (a, p) => { const g = p.ev(a.view).dom.querySelector(".cm-gutters"); return g ? g.getBoundingClientRect().right : null })
o("view.mousePoint", ["api"], (a, p) => {
  const v = p.ev(a.view), c = v.coordsAtPos(A(p, a.pos), 1)
  if (!c) throw new Error("view.mousePoint: no coordinates")
  return {clientX: c.left + (a.side == -1 ? 6 : 2) + (a.dx ?? 0), clientY: (c.top + c.bottom) / 2 + (a.dy ?? 0)}
})
o("view.scrollerRect", ["api"], (a, p) => { const r = p.ev(a.view).scrollDOM.getBoundingClientRect(); return {left: r.left, top: r.top, right: r.right, bottom: r.bottom} })
o("page.rect", ["harness"], a => { const e = document.querySelector(a.selector); if (!e) return null; const r = e.getBoundingClientRect(); return {left: r.left, top: r.top, right: r.right, bottom: r.bottom} })
o("page.detachCapture", ["harness"], a => { editorParent().addEventListener(a.type, e => { (e.target as Element).remove() }, true); return undefined })
o("page.appendMarker", ["harness"], (a, p) => { const i = document.createElement("i"); i.className = "probe-marker"; p.ev(a.view).contentDOM.querySelectorAll(".cm-line")[a.line].appendChild(i); return undefined })
const GESTURE: Record<string, (g: any) => any> = {
  dragging: g => g.dragging, extend: g => g.extend, multiple: g => g.multiple, mustSelect: g => g.mustSelect,
  scrollParents: g => ({x: g.scrollParents.x ? g.scrollParents.x.className : null, y: g.scrollParents.y ? g.scrollParents.y.className : null}),
  scrollSpeed: g => ({x: g.scrollSpeed.x, y: g.scrollSpeed.y}), scrolling: g => g.scrolling >= 0,
}
o("gesture.read", ["internal"], (a, p) => {
  const g = (p.ev(a.view) as any).inputState.mouseSelection
  markRead(a.fields)
  if (!g) return null
  const r: any = {}
  for (const f of a.fields) { if (!GESTURE[f]) throw new Error("gesture.read: field " + f); r[f] = GESTURE[f](g) }
  return r
})
o("page.errors", ["harness"], () => {
  const seen: any[] = []
  window.addEventListener("error", e => { seen.push({name: e.error?.name ?? null, message: e.error?.message ?? e.message}); e.preventDefault() })
  return seen
})
o("page.watchTransfer", ["harness"], a => {
  const seen: any[] = []
  window.addEventListener(a.type, (e: any) => { const d = e.dataTransfer; seen.push(d ? {effectAllowed: d.effectAllowed, dropEffect: d.dropEffect, types: [...d.types], plain: d.getData("text/plain")} : null) })
  return seen
})
o("page.focusInput", ["harness"], () => { const i = document.createElement("input"); document.body.appendChild(i); i.focus(); return undefined })
o("page.active", ["harness"], (a, p) => {
  const v = p.ev(a.view), e = document.activeElement
  return e === v.contentDOM ? "content" : e === document.body ? "body" : e ? e.tagName.toLowerCase() : null
})
o("page.clearDomSelection", ["harness"], () => { const s = getSelection()!; s.removeAllRanges(); return s.rangeCount })
o("page.domRanges", ["harness"], () => getSelection()!.rangeCount)
o("page.size", ["harness"], () => ({innerWidth: window.innerWidth, innerHeight: window.innerHeight}))
o("clip.data", ["harness"], a => { const d = new DataTransfer(); markRead(a.data); for (const k in a.data) d.setData(k, a.data[k]); return d })
o("clip.files", ["harness"], a => {
  const d = new DataTransfer(); markRead(a.files)
  if (a.data) { markRead(a.data); for (const k in a.data) d.setData(k, a.data[k]) }
  for (const f of a.files) d.items.add(new File([f.text], f.name))
  return d
})
o("clip.read", ["harness"], (a, p) => {
  const d = p.ev(a.data)
  return {types: [...d.types], plain: d.getData("text/plain"), html: d.getData("text/html"), effectAllowed: d.effectAllowed}
})
const FILTERS: Record<string, (t: string) => string> = {
  upper: t => t.toUpperCase(), bang: t => t + "!", wrap: t => "<" + t + ">", bar: t => t + "|", double: t => t + t, empty: () => "",
}
o("ext.clipFilter", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, f = FILTERS[a.transform]
  if (!f) throw new Error("ext.clipFilter: transform " + a.transform)
  const facet = a.facet == "input" ? EditorView.clipboardInputFilter : a.facet == "output" ? EditorView.clipboardOutputFilter : null
  if (!facet) throw new Error("ext.clipFilter: facet " + a.facet)
  return facet.of((t: string, s: EditorState) => { log.push([name, t, p.passed("ext.clipFilter", s.doc.length)]); return f(t) })
})
const PREDICATES: Record<string, (e: MouseEvent) => boolean> = {altKey: e => e.altKey, ctrlKey: e => e.ctrlKey, true: () => true, false: () => false}
o("ext.predicate", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, rule = PREDICATES[String(a.rule)], throws = !!a.throws
  if (!rule) throw new Error("ext.predicate: rule " + a.rule)
  const facet = a.facet == "clickAddsSelectionRange" ? EditorView.clickAddsSelectionRange : a.facet == "dragMovesSelection" ? EditorView.dragMovesSelection : null
  if (!facet) throw new Error("ext.predicate: facet " + a.facet)
  return facet.of((e: MouseEvent) => { log.push([name, e.type]); if (throws) throw new Error("boom " + name); return rule(e) })
})
o("ext.style", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, give = !!a.give, sels: number[][] = a.sels ?? [], again = "again" in a ? p.ev(a.again) : null
  markRead(sels)
  let n = 0
  return EditorView.mouseSelectionStyle.of((view, e) => {
    log.push([name, e.type, e.button])
    if (!give) return null
    return {
      get(cur: MouseEvent, extend: boolean, multiple: boolean) {
        log.push(["get", cur.type, extend, multiple])
        const [x, y] = sels[n++ % sels.length]
        return EditorSelection.single(x, y)
      },
      update(u: any) { log.push(["update", u.docChanged, u.transactions.length]); return again ? !!again.value : false },
    }
  })
})
o("ext.atomic", ["api"], a => { markRead(a.ranges); const set = RangeSet.of(a.ranges.map(([f, t]: number[]) => Decoration.mark({}).range(f, t))); return EditorView.atomicRanges.of(() => set) })
class ProbeWidget extends WidgetType {
  constructor(readonly name: string, readonly ignore: string, readonly hidden: boolean, readonly drag: boolean, readonly shadow = false, readonly field = false) { super() }
  eq(o: ProbeWidget) { return o.name == this.name }
  toDOM() {
    const s = document.createElement("span"); s.textContent = "[" + this.name + "]"; s.className = "w-" + this.name; if (this.drag) s.draggable = true
    if (this.shadow) { const b = document.createElement("b"); b.className = "in-shadow"; b.textContent = this.name; s.attachShadow({mode: "open"}).appendChild(b) }
    if (this.field) { const i = document.createElement("input"); i.className = "in-" + this.name; s.appendChild(i) }
    return s
  }
  ignoreEvent(e: Event) { return this.ignore == "all" ? true : this.ignore == "none" ? false : this.ignore == "notX" ? e.type != "x" : (() => { throw new Error("widget: ignore " + this.ignore) })() }
  get isHidden() { return this.hidden }
}
/** A widget that keeps WidgetType's own ignoreEvent (ext.widgets with ignore "inherit", part 3). */
class PlainWidget extends WidgetType {
  constructor(readonly name: string) { super() }
  eq(o: PlainWidget) { return o.name == this.name }
  toDOM() { const s = document.createElement("span"); s.textContent = "[" + this.name + "]"; s.className = "w-" + this.name; return s }
}
o("ext.widgets", ["api"], a => {
  markRead(a.specs)
  return EditorView.decorations.of(RangeSet.of(a.specs.map((s: any) => {
    const widget = s.ignore == "inherit" ? new PlainWidget(s.name) : new ProbeWidget(s.name, s.ignore, !!s.hidden, !!s.draggable, !!s.shadow, !!s.field)
    return "to" in s ? Decoration.replace({widget}).range(s.from, s.to) : Decoration.widget({widget, side: 1}).range(s.from)
  })))
})
o("ext.lineNumbers", ["api"], () => lineNumbers())
o("ext.theme", ["api"], a => { markRead(a.spec); return EditorView.theme(a.spec) })
// S4 part 2 (see the header's "S4 part 2")
class BlockProbe extends WidgetType {
  constructor(readonly name: string, readonly height: number) { super() }
  eq(o: BlockProbe) { return o.name == this.name && o.height == this.height }
  toDOM() { const d = document.createElement("div"); d.className = "w-" + this.name; d.textContent = "[" + this.name + "]"; d.style.height = this.height + "px"; return d }
  get estimatedHeight() { return this.height }
  ignoreEvent() { return false }
}
o("ext.blockWidget", ["api"], a => EditorView.decorations.of(Decoration.set([a.to != null
  ? Decoration.replace({widget: new BlockProbe(a.name, a.height ?? 30), block: true}).range(a.at, a.to)
  : Decoration.widget({widget: new BlockProbe(a.name, a.height ?? 30), block: true, side: a.side ?? -1}).range(a.at)])))
// chars is read when the op runs (tools/cm6/program.ts "Reading every part of an input"): cm6 calls the function only
// when it reads the language data (a double click's groupAt), and a program with none would leave the key unread
o("ext.wordChars", ["api"], a => { const chars = a.chars; return EditorState.languageData.of(() => [{wordChars: chars}]) })
o("page.fragmentCapture", ["harness"], a => {
  editorParent().addEventListener(a.type, e => { document.createDocumentFragment().appendChild(e.target as Node) }, true); return undefined
})

// ===== part 3: domchange.ts, domobserver.ts and the D8 rows of other files
o("internal.findDiff", ["internal"], a => findDiff(a.a, a.b, a.preferredPos, a.preferredSide))
o("internal.sameSelPos", ["internal"], (a, p) => sameSelPos(p.ev(a.selection), EditorSelection.range(a.anchor, a.head)))
o("internal.applyChange", ["internal"], (a, p) => {
  const v = p.ev(a.view), s = A(p, a.sel)
  markRead(a.lines)
  return applyDOMChangeInner(v, {from: a.from, to: a.to, insert: Text.of(a.lines)}, s ? EditorSelection.single(s[0], s[1]) : null)
})
o("ext.inputHandler", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, act = a.act
  return EditorView.inputHandler.of((view, from, to, text, insert) => {
    log.push([name, ...p.passed("ext.inputHandler", [from, to]), text, view.composing, typeof insert])
    switch (act) {
      case "pass": return false
      case "take": return true
      case "truthy": return "yes" as any
      case "upper": view.dispatch({changes: {from, to, insert: text.toUpperCase()}}); return true
      case "memo": { const x = insert(), y = insert(); log.push(["memo", x === y]); return false }
      case "prefixThenInsert": view.dispatch({changes: {from: 0, insert: "X"}}); view.dispatch(insert()); return true
      case "stale": insert(); view.dispatch({changes: {from: 0, insert: "X"}}); return false
      case "brackets":
        view.dispatch(view.state.update(view.state.changeByRange(r => ({changes: {from: r.from, to: r.to, insert: text + ")"},
          range: EditorSelection.cursor(r.from + text.length)})), {userEvent: "input.type", scrollIntoView: true}))
        return true
      case "throw": throw new Error("handler boom")
      default: throw new Error("ext.inputHandler: act " + act)
    }
  })
})
const FACETS = ["inputHandler", "clipboardInputFilter", "clipboardOutputFilter", "focusChangeEffect", "mouseSelectionStyle",
  "dragMovesSelection", "clickAddsSelectionRange", "editable"]
o("facet.values", ["api"], (a, p) => {
  const v = p.ev(a.view), r: any = {}
  for (const f of FACETS) { const x = v.state.facet((EditorView as any)[f]); r[f] = Array.isArray(x) ? {count: x.length} : x }
  return r
})
o("facet.isModuleFacet", ["internal", "identity"], a => {
  if (FACETS.indexOf(a.name) < 0) throw new Error("facet.isModuleFacet: name " + a.name)
  return (EditorView as any)[a.name] === (extensionModule as any)[a.name]
})
o("view.attr", ["api"], (a, p) => p.ev(a.view).contentDOM.getAttribute(a.name))
o("effect.announce", ["api"], (a, p) => EditorView.announce.of(A(p, a.text)))
o("effect.mapThrough", ["api"], (a, p) => {
  const e = p.ev(a.effect), m = e.map(ChangeSet.of(A(p, a.changes), a.length))
  return m ? {kept: true, value: m.value} : {kept: false}
})
o("view.announcer", ["api"], (a, p) => {
  const d = p.ev(a.view).dom.querySelector(".cm-announced") as HTMLElement
  return {html: d.innerHTML, texts: Array.from(d.childNodes, n => n.textContent), live: d.getAttribute("aria-live"), insideContent: p.ev(a.view).contentDOM.contains(d)}
})
o("plugin.readAtCreate", ["api", "internal"], (a, p) => {
  const cell = p.ev(a.cell)
  return ViewPlugin.define(view => { cell.seen = {inputState: !!(view as any).inputState, composing: view.composing, started: view.compositionStarted}; return {} })
})
o("ext.placeholder", ["api"], a => placeholder(a.text))
o("ext.specialChars", ["api"], a => a.tab ? highlightSpecialChars({addSpecialChars: /\t/}) : highlightSpecialChars())
const gutterHandlers = (p: Program, op: string, log: any[], name: string, map: any) => {
  markRead(map)
  const h: any = {}
  for (const type in map) h[type] = (view: EditorView, line: any, e: Event) => { log.push([name, e.type, ...p.passed(op, [line.from, line.to]), line.top]); return map[type] }
  return h
}
o("ext.lineNumbersHandlers", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log)
  markRead(a.configs)
  let prev: any = null
  return a.configs.map((c: any) => lineNumbers({domEventHandlers: prev = c.again ? prev : gutterHandlers(p, "ext.lineNumbersHandlers", log, c.name, c.map)}))
})
o("ext.gutterHandlers", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log)
  const config: any = {class: "probe-gutter", renderEmptyElements: !!a.empty}
  if ("map" in a) config.domEventHandlers = a.map === null ? undefined : gutterHandlers(p, "ext.gutterHandlers", log, a.name, a.map)
  return gutter(config)
})
o("effect.editContextFormatting", ["internal"], a => {
  markRead(a.marks)
  return extensionModule.setEditContextFormatting.of(Decoration.set(a.marks.map(([f, t, style]: any[]) => Decoration.mark({attributes: {style}}).range(f, t))))
})
o("view.editContextFormatting", ["internal"], (a, p) => {
  const r: any[] = []
  ;(p.ev(a.view) as any).docView.editContextFormatting.between(0, 1e9, (f: number, t: number, d: any) => { r.push([f, t, d.spec.attributes.style]) })
  return r
})
o("view.styledText", ["api"], (a, p) => Array.from(p.ev(a.view).contentDOM.querySelectorAll(".cm-line [style]"), (e: any) => [e.textContent, e.getAttribute("style")]))

// S4, part 1 (the header's "S4 part 1")
o("ext.lineWrapping", ["api"], () => EditorView.lineWrapping)
o("ext.contentAttributes", ["api"], a => { markRead(a.attrs); return EditorView.contentAttributes.of(a.attrs) })
o("page.editContextOff", ["internal"], () => { (EditorView as any).EDIT_CONTEXT = false; return undefined })
o("page.viewportRead", ["harness"], () => ({height: window.visualViewport!.height, scale: window.visualViewport!.scale,
  clientHeight: document.documentElement.clientHeight}))
o("view.setScroll", ["api"], (a, p) => {
  const v = p.ev(a.view)
  if ("top" in a) v.scrollDOM.scrollTop = a.top
  if ("left" in a) v.scrollDOM.scrollLeft = a.left
  return undefined
})
o("input.editContext", ["internal"], (a, p) => {
  const v: any = p.ev(a.view), m = v.observer.editContext
  if (!m) return null
  return {attached: v.contentDOM.editContext === m.editContext, text: m.editContext.text}
})
o("view.contentAttrsStyle", ["internal"], (a, p) => (p.ev(a.view) as any).contentAttrs.style ?? null)

// S4, part 3 (the header's "S4 part 3")
/** The view's EditContextManager (android pages only); throws when the view has none. */
const ecm = (p: Program, a: any): any => {
  const m = (p.ev(a.view) as any).observer.editContext
  if (!m) throw new Error("ec: the view has no EditContextManager (the page is not android, or page.editContextOff ran)")
  return m
}
o("ec.textupdate", ["internal"], (a, p) => {
  const ctx = ecm(p, a).editContext, selEnd = "selEnd" in a ? a.selEnd : a.selStart, text = A(p, a.text)
  // the browser's own calls: past the wrappers of ec.calls
  const own = Object.getPrototypeOf(ctx)
  own.updateText.call(ctx, a.start, a.end, text)
  own.updateSelection.call(ctx, a.selStart, selEnd)
  ctx.dispatchEvent(new (window as any).TextUpdateEvent("textupdate", {updateRangeStart: a.start, updateRangeEnd: a.end, text,
    selectionStart: a.selStart, selectionEnd: selEnd}))
  return undefined
})
o("ec.event", ["internal"], (a, p) => { ecm(p, a).editContext.dispatchEvent(new CompositionEvent(a.type)); return undefined })
o("ec.bounds", ["internal"], (a, p) => {
  const ctx = ecm(p, a).editContext
  ctx.dispatchEvent(new (window as any).CharacterBoundsUpdateEvent("characterboundsupdate", {rangeStart: a.start, rangeEnd: a.end}))
  return {start: ctx.characterBoundsRangeStart, rects: ctx.characterBounds().map((r: DOMRect) => [r.x, r.y, r.width, r.height])}
})
o("ec.formats", ["internal"], (a, p) => {
  const ctx = ecm(p, a).editContext
  markRead(a.formats)
  const fs = a.formats.map(([rangeStart, rangeEnd, underlineStyle, underlineThickness]: any[]) => ({rangeStart, rangeEnd, underlineStyle, underlineThickness}))
  let e: any
  if (a.plain) { e = new Event("textformatupdate"); Object.defineProperty(e, "getTextFormats", {value: () => fs}) }
  else e = new (window as any).TextFormatUpdateEvent("textformatupdate", {textFormats: fs.map((f: any) => new (window as any).TextFormat(f))})
  ctx.dispatchEvent(e)
  return undefined
})
const EC_READ: Record<string, (m: any, v: EditorView) => any> = {
  text: m => m.editContext.text, selection: m => [m.editContext.selectionStart, m.editContext.selectionEnd],
  window: m => [m.from, m.to], composing: m => m.composing ? {...m.composing} : null, pending: m => !!m.pendingContextChange,
  textLength: m => m.editContext.text.length, textEnds: m => [m.editContext.text.slice(0, 10), m.editContext.text.slice(-10)],
  synced: (m, v) => m.editContext.text === v.state.doc.sliceString(m.from, m.to),
  handlers: m => ({names: Object.keys(m.handlers), protoNull: Object.getPrototypeOf(m.handlers) === null}),
}
o("ec.read", ["internal"], (a, p) => {
  const m = ecm(p, a), r: any = {}
  markRead(a.fields)
  for (const f of a.fields) { if (!EC_READ[f]) throw new Error("ec.read: field " + f); r[f] = EC_READ[f](m, p.ev(a.view)) }
  return r
})
o("ec.watch", ["internal", "callbacks"], (a, p) => {
  const ctx = ecm(p, a).editContext, log = p.ev(a.log), orig = ctx.updateSelectionBounds.bind(ctx)
  ctx.updateSelectionBounds = (r: DOMRect) => { log.push(["selectionBounds", r.x, r.y, r.width, r.height]); return orig(r) }
  return undefined
})

// item 4 fix, part 1
o("dom.textRange", ["harness"], (a, p) => {
  const n = (p.ev(a.view) as EditorView).contentDOM.querySelectorAll(".cm-line")[a.line].firstChild!
  return new StaticRange({startContainer: n, startOffset: a.start, endContainer: n, endOffset: a.end})
})

// item 4 fix, part 2
o("page.collapseIn", ["harness"], a => { getSelection()!.collapse(document.querySelector(a.selector)!.firstChild!, a.offset); return undefined })
o("page.select", ["harness", "internal"], (a, p) => {
  const v = p.ev(a.view) as EditorView, {from, to} = v.viewport
  for (const pos of [a.anchor, a.head]) if (pos < from || pos > to) throw new Error(`page.select: ${pos} is not drawn (${from}..${to})`)
  const anchor = v.domAtPos(a.anchor), head = v.domAtPos(a.head)
  getSelection()!.setBaseAndExtent(anchor.node, anchor.offset, head.node, head.offset)
  if (a.unfocused) v.contentDOM.blur()
  ;(v as any).observer.flush()
  return undefined
})
o("dropcursor.countReads", ["internal"], (a, p) => {
  const v = p.ev(a.view) as EditorView, inst = v.plugin((dropCursor() as any[])[1]) as any, cell = {n: 0}, orig = inst.measureReq.read
  const read = (...args: any[]) => { cell.n++; return orig(...args) }
  Object.defineProperty(read, "name", {value: "bound readPos"})
  inst.measureReq.read = read
  return cell
})
o("view.requestMeasure", ["api"], (a, p) => { p.ev(a.view).requestMeasure(); return undefined })
o("ext.crosshairAttrsOnly", ["api"], a => ("key" in a ? crosshairCursor({key: a.key}) : crosshairCursor() as any)[1])

// S4 survivors, input part 1 (gen-mut.ts)
o("page.rejections", ["harness"], () => {
  const seen: any[] = []
  window.addEventListener("unhandledrejection", e => { const r: any = e.reason; seen.push({name: r?.name ?? null, message: r?.message ?? String(r)}); e.preventDefault() })
  return seen
})
o("page.keyboard", ["harness"], a => {
  if (!(typeof a.height == "number" && a.height > 0)) throw new Error("page.keyboard: height must be a number > 0")
  Object.defineProperty(window.visualViewport!, "height", {get: () => a.height, configurable: true})
  return undefined
})

// S4 survivors, input part 2 (gen-mut-2.ts)
o("page.windowScroll", ["harness"], () => ({scrollX: window.scrollX, scrollY: window.scrollY}))
o("ext.dispatchOn", ["api", "callbacks"], a => {
  const userEvent = a.userEvent
  if (typeof userEvent != "string") throw new Error("ext.dispatchOn: userEvent must be a string")
  const spec: any = {userEvent}
  if ("changes" in a) { markRead(a.changes); spec.changes = a.changes }
  return EditorView.domEventHandlers({[a.type]: (_e: Event, view: EditorView) => { view.dispatch(spec); return false }})
})
o("view.createShadow", ["api"], (a, p) => {
  const c: any = {}
  if ("doc" in a) c.doc = A(p, a.doc)
  if ("extensions" in a) c.extensions = a.extensions.map((x: any) => A(p, x))
  const host = document.createElement("div")
  host.className = "shadow-host"
  editorParent().appendChild(host)
  const root = host.attachShadow({mode: "open"})
  return new EditorView({state: EditorState.create(c), parent: root, root})
})
o("page.shadowActive", ["harness"], (a, p) => {
  const v = p.ev(a.view) as EditorView, act = v.root.activeElement
  return act == v.contentDOM ? "content" : act ? act.tagName : null
})

// S4 survivors, input part 3 (gen-mut-3.ts)
o("clip.nullFiles", ["harness"], a => {
  const d = new DataTransfer(); markRead(a.data)
  for (const k in a.data) d.setData(k, a.data[k])
  Object.defineProperty(d, "files", {value: null})
  return d
})

// S4 survivors, input part 7 (gen-mut-7.ts)
const BROWSER_FLAGS = ["mac", "android"]
o("browser.set", ["internal"], a => {
  for (const k of Object.keys(a)) if (k != "op" && k != "as" && k != "if" && !BROWSER_FLAGS.includes(k)) throw new Error("input: browser.set " + k)
  for (const k of BROWSER_FLAGS) if (k in a) {
    if (typeof a[k] != "boolean") throw new Error("input: browser.set " + k + " must be a boolean")
    ;(browser as any)[k] = a[k]
  }
  return undefined
})
o("page.rootSelectionNull", ["harness"], (a, p) => {
  const root: any = (p.ev(a.view) as EditorView).root
  if (root.nodeType != 11) throw new Error("page.rootSelectionNull: the view's root is not a shadow root")
  Object.defineProperty(root, "getSelection", {value: () => null, configurable: true})
  return undefined
})

// S4 second sample, input fix (gen-fix-s2.ts)
o("page.failingReader", ["harness"], a => {
  const prefix = String(a.prefix), Real = (window as any).FileReader
  class FailingReader extends Real {
    readAsText(file: File, enc?: string) {
      if (file.name.startsWith(prefix)) queueMicrotask(() => (this as any).dispatchEvent(new Event("error")))
      else super.readAsText(file, enc)
    }
  }
  ;(window as any).FileReader = FailingReader
  return undefined
})

// Combinations (gen-combo.ts, gen-combo-2.ts; Q188)
const fieldRange = (r: any) => {
  if (r.kind == "mark") return Decoration.mark({}).range(r.from, r.to)
  if (r.kind == "widget") {
    const widget = r.ignore == "inherit" ? new PlainWidget(r.name) : new ProbeWidget(r.name, r.ignore, !!r.hidden, !!r.draggable)
    return "to" in r ? Decoration.replace({widget}).range(r.from, r.to) : Decoration.widget({widget, side: 1}).range(r.from)
  }
  if (r.kind == "replace") return Decoration.replace({}).range(r.from, r.to)
  if (r.kind == "block") return Decoration.widget({widget: new BlockProbe(r.name, r.height ?? 30), block: true, side: r.side}).range(r.at)
  throw new Error("ext.decoField: unknown kind " + r.kind)
}
o("ext.decoField", ["api"], a => {
  markRead(a.ranges)
  const set = Decoration.set(a.ranges.map(fieldRange), true)
  return StateField.define<any>({
    create: () => set,
    update: (v, tr) => v.map(tr.changes),
    provide: f => a.provide == "decorations" ? EditorView.decorations.from(f)
      : a.provide == "atomicRanges" ? EditorView.atomicRanges.from(f, v => () => v)
      : (() => { throw new Error("ext.decoField: unknown facet " + a.provide) })(),
  })
})
o("field.read", ["api"], (a, p) => {
  const out: number[][] = []
  for (let c = (p.ev(a.view) as EditorView).state.field(p.ev(a.field)).iter(); c.value; c.next()) out.push([c.from, c.to])
  return out
})

// The text window (gen-fix-5.ts)
o("doc.numbered", ["harness"], a => Array.from({length: a.count}, (_, i) => String(i).padStart(5, "0") + a.pad).join("\n"))
o("ext.transactionFilter", ["api"], a => {
  const act = a.act, also = a.also
  markRead(also)
  if (["drop", "upper", "also", "instead", "still"].indexOf(act) < 0) throw new Error("ext.transactionFilter: act " + act)
  return EditorState.transactionFilter.of(tr => {
    if (act == "still") return !tr.docChanged && tr.selection && tr.isUserEvent("select") ? [] : tr
    if (!tr.docChanged || !tr.isUserEvent("input")) return tr
    if (act == "drop") return []
    if (act == "also") return [tr, {changes: also}]
    if (act == "instead") return {changes: also}
    const changes: any[] = []
    tr.changes.iterChanges((from, to, _fB, _tB, insert) => { changes.push({from, to, insert: insert.toString().toUpperCase()}) })
    return {changes, selection: tr.selection, userEvent: tr.annotation(Transaction.userEvent)}
  })
})
o("ec.calls", ["internal", "callbacks"], (a, p) => {
  const ctx = ecm(p, a).editContext, log = p.ev(a.log), text = ctx.updateText.bind(ctx), selection = ctx.updateSelection.bind(ctx)
  ctx.updateText = (from: number, to: number, t: string) => {
    log.push(["updateText", ...p.passed("ec.calls", [from, to]), t.length > 40 ? {length: p.passed("ec.calls", t.length), first: t.slice(0, 10), last: t.slice(-10)} : t])
    return text(from, to, t)
  }
  ctx.updateSelection = (from: number, to: number) => { log.push(["updateSelection", ...p.passed("ec.calls", [from, to])]); return selection(from, to) }
  return undefined
})

// What a surface reports (gen-fix-7.ts)
o("view.watchMeasures", ["internal", "callbacks"], (a, p) => {
  const v = p.ev(a.view) as any, log = p.ev(a.log), request = v.requestMeasure, measure = v.measure, flush = v.observer.flush
  let reading = false
  v.observer.flush = function (...args: any[]) { reading = true; try { return flush.apply(this, args) } finally { reading = false } }
  v.requestMeasure = function (r?: any) { if (!r && !reading) log.push(["requestMeasure", Date.now()]); return request.call(this, r) }
  v.measure = function (...args: any[]) { log.push(["measure", Date.now()]); return measure.apply(this, args) }
  return undefined
})
o("observer.read", ["internal"], (a, p) => {
  const ob = (p.ev(a.view) as any).observer
  return {intersecting: ob.intersecting, resizeWaiting: ob.resizeTimeout >= 0, gaps: ob.gaps.length}
})
o("view.measured", ["api", "internal"], (a, p) => {
  const v = p.ev(a.view) as any
  return {inView: v.inView, contentHeight: v.contentHeight, editorWidth: v.viewState.editorWidth, printing: v.viewState.printing}
})
o("view.setState", ["api"], (a, p) => {
  const c: any = {doc: A(p, a.doc)}
  if ("extensions" in a) c.extensions = a.extensions.map((x: any) => A(p, x))
  p.ev(a.view).setState(EditorState.create(c))
  return undefined
})
o("page.scrollTo", ["harness"], a => { window.scrollTo(0, a.y); return undefined })
o("page.scrollEditor", ["harness"], a => { editorParent().scrollTop = a.top; return undefined })
o("page.matchMedia", ["harness"], a => {
  const real = window.matchMedia.bind(window)
  if (a.form == "none") { (window as any).matchMedia = undefined; return undefined }
  if (a.form != "legacy") throw new Error("page.matchMedia: form " + a.form)
  ;(window as any).matchMedia = (query: string) => {
    const list = real(query), old = {get matches() { return list.matches }, addListener(f: any) { list.addEventListener("change", () => f(old)) }, removeListener() {}}
    return old
  }
  return undefined
})

// What the design's readers found (gen-fix-9.ts)
o("ext.fieldPanel", ["api"], () => showPanel.of(() => {
  const dom = document.createElement("div"), i = document.createElement("input")
  i.className = "in-panel"; dom.appendChild(i)
  return {dom}
}))
o("page.focusSelector", ["harness"], a => { (document.querySelector(a.selector) as HTMLElement).focus(); return undefined })
o("page.fieldValue", ["harness"], a => (document.querySelector(a.selector) as HTMLInputElement).value)
o("page.styleRule", ["harness"], a => { const s = document.createElement("style"); s.textContent = a.css; document.head.appendChild(s); return undefined })
o("ext.phrases", ["api"], a => { markRead(a.phrases); return EditorState.phrases.of(a.phrases) })
