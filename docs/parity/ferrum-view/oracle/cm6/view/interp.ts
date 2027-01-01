// Fixture interpreter for chunk `view` (ferrum-view): editorview.ts but the members other chunks own (construction,
// dispatch, update, setState, updatePlugins, docViewUpdate, the measure cycle, requestMeasure, readMeasured, plugin,
// hasFocus, focus, destroy, scrollIntoView, scrollSnapshot, the facets it declares, MaxBidiLine, BadMeasure,
// CachedOrder), dom.ts `Rect`, `flattenRect` and `scrollRectIntoView`, and index.ts (`__test`). Every fixture of
// docs/parity/ferrum-view/fixtures/view.jsonl stores the `input` this module ran; `run(input)` returns the output
// written beside it. The chunk runs in the page of tools/cm6/browser.ts (oracle/cm6/order.json `engines`): the
// generator is docs/parity/ferrum-view/oracle/cm6/view/gen.ts.
//
// An input is a program or a bare expression of the language of tools/cm6/program.ts (its header: steps, variables,
// `if`, `out`, the language's ops, kinds, ops between steps). The chunk has no setup keys. A program mounts its views
// with `view.create` (on the page's <div id="editor"> when `parent` is true) and moves the runner's clock with
// `clock.advance`: a view measures only when the clock moves (the measure is an animation frame, one every 16 ms of the
// clock). A frame callback that throws ends `clock.advance` with that exception (tools/cm6/browser.ts CLOCK: the frames
// and timers after it in the same advance do not run), so a program wraps such an advance in `capture`.
// Microtasks (the focus transaction and DOM change cm6 defers with Promise.resolve, document.fonts.ready, mutation
// records) run when the page is idle: at the end of the program, or at a between op. A program that needs them to run
// in its middle takes a between op that touches no editor: `input.mouse` {type "mouseMoved", x 790, y 590}, a point of
// the 800 x 600 page outside the 600 x 400 <div id="editor">.
// Descriptive keys that no op reads: `engine` (the page's stamp, tools/cm6/browser.ts `stamp`), `case` (the case's
// name in the generator), `variant` (the text class of the case's document), `seed`, `note`.
//
// Arguments. An argument written `arg` is an <expr> (evaluated) or data (used as it is, read whole); every other
// argument is data, except those written `expr`, which are always expressions. A transaction spec given as data
// reaches cm6 as it is (`changes`, `selection` as {anchor, head?}, `scrollIntoView`, `userEvent`); one built with
// `record` holds evaluated members (an effect, a selection).
// Logs. A log is an array the program makes (`list` {of: []}); the callbacks the ops below build push one entry per
// call to it, an array whose first member is the `name` the program gave the callback: like a `label`, a word that
// says which callback ran and shows nothing about cm6. The other members are what cm6 passed or what the callback read.
// `copy` (tools/cm6/program.ts) takes a snapshot of a log; `array.push` with a `label` marks a point in it.
// Positions. (pos) marks an argument or result that is a position, an offset or a length in UTF-16 code units passing
// between the program and cm6, callback arguments and recorded values included; each has its row in
// docs/parity/ferrum-view/raw/positions.jsonl, which names the text it is measured on. Pixels (coordinates,
// heights, scroll offsets, margins), counts, line numbers, levels, flags, sides and directions are not positions.
// A position cm6 passes to a function an op makes (ext.updateListener's "head", plugin.define's docViewUpdate length,
// measure.make's "viewport", ext.scrollHandler's range, ext.decoSet's dynamic viewport) is handed to `Program.passed`
// under that op's name where the function records it (tools/cm6/program.ts; its positions row says `where` "callback").
// Platforms. A fixture's top-level `platform` (tools/cm6/browser.ts `UA`) chooses the page; the S4 cases of gen-s4.ts
// run some programs under android, ios, safari and gecko, where the branch they reach reads it.
//
// Ops of the chunk (result in brackets; kinds in braces).
// The language's browser ops (tools/cm6/page.ts, registered by browserOps): clock.advance {ms} {harness}; input.mouse
//   (between) {harness}, used only as the idle point above; input.touch {type, points?} (between) {harness}, a trusted
//   touch start and cancel in gen-2.ts; input.key, input.text, input.compose, input.wheel (between) {harness}:
//   registered, not used by this chunk's fixtures.
// Values the program builds {harness}
//   repeat {text, count}            [text.repeat(count)]
//   lines {count, text?}            [count copies of text ("x" when absent) joined by "\n"]
//   clock.now {}                    [Date.now() of the runner's clock] {harness}
// The page {harness, callbacks}
//   page.capture {log: expr, what, returns?}   [undefined] installs a recorder: what "onerror" sets window.onerror to
//                                   a function that pushes ["onerror", String(message), source] and returns `returns`
//                                   (true when absent); "console.error" and "console.warn" replace that console method
//                                   with one that pushes [what, ...each argument as String(argument)] (an Error as
//                                   "Error: <message>"). The page is a fresh realm per program, so nothing is restored
//   page.editorStyle {overflow}     [undefined] sets the style.overflow of <div id="editor"> {harness}
//   page.editorScroll {top?: arg}   [<div id="editor">.scrollTop, after setting it to top when top is given] {harness}
//   page.wheelEvent {view: expr}    [undefined] dispatches new WheelEvent("wheel", {bubbles: true, cancelable: true, deltaY: 120})
//                                   on view.contentDOM: an untrusted event, on which cm6's wheel observer runs as
//                                   on a trusted one (input.ts handleEvent reads no isTrusted) and which scrolls nothing {harness}
//   page.windowScroll {top?: arg}   [window.scrollY, after window.scrollTo(0, top) when top is given] {harness}
// Callbacks and extensions
//   ext.updateListener {log: expr, name, show: [field], throws?, dispatchOnce?: arg, effect?: expr, keep?: expr}
//                                   [EditorView.updateListener.of(f)] {api, callbacks, internal}. Each call f(u) pushes
//                                   [name, {field: value}] for each field of show: "tr" u.transactions.length, "flags"
//                                   u.flags (internal), "doc" u.state.doc.toString(), "docChanged", "head"
//                                   u.state.selection.main.head (pos), "focusChanged", "viewportChanged",
//                                   "heightChanged", "geometryChanged", "selectionSet", "viewDoc"
//                                   u.view.state.doc.toString(), "isViewState" u.state === u.view.state, "effects" the
//                                   values of the effects of type `effect` of each transaction (a list per
//                                   transaction); with keep, u is pushed to that array too. Then, with dispatchOnce, on
//                                   its first call with a transaction it calls u.view.dispatch(dispatchOnce); with
//                                   throws "always", "withTransactions" or "withoutTransactions" it throws
//                                   new Error("boom " + name) on every call, on those with u.transactions.length > 0,
//                                   or on those with none
//   ext.exceptionSink {log: expr}   [EditorView.exceptionSink.of(e => log.push(["sink", e.constructor.name,
//                                   String(e.message)]))] {api, callbacks}
//   plugin.define {log: expr, name, create?, update?, destroy?, docViewUpdate?, ask?: expr}   [ViewPlugin.define(c),
//                                   the plugin itself an extension] {api, callbacks, internal}. c(view) pushes
//                                   [name, "create"] (create "logState": [name, "create", view.updateState], internal)
//                                   and returns a value {seen: 0} with update(u): seen += 1, then, when the plugin is
//                                   armed (plugin.arm), the armed action once (it is disarmed first); then, unless
//                                   update is "silent", pushes [name, "update"] (with ask: [name, "update",
//                                   view.plugin(ask)?.seen ?? null], read after the action). create "throw": c throws
//                                   new Error("create " + name) after pushing. destroy pushes [name, "destroy"]
//                                   (destroy "logFocus": [name, "destroy", root.activeElement === contentDOM]; "throw":
//                                   it then throws new Error("destroy " + name)); absent: no destroy method.
//                                   docViewUpdate "log" gives the value docViewUpdate(view), which pushes
//                                   [name, "docViewUpdate", view.state.doc.length (pos)]; "throw" one that throws
//                                   new Error("docViewUpdate " + name); absent: no such method. Actions: "dispatch"
//                                   view.dispatch({changes: {from: 0, insert: "!"}}); "setState"
//                                   view.setState(EditorState.create({doc: "new"})); "throw" throws
//                                   new Error("update " + name); the geometry queries "coords" view.coordsAtPos(0),
//                                   "coordsForChar" view.coordsForChar(0), "elementAtHeight" view.elementAtHeight(0),
//                                   "lineBlockAtHeight" view.lineBlockAtHeight(0), "posAtCoords" view.posAtCoords({x: 0,
//                                   y: 0}), "posAndSideAtCoords" view.posAndSideAtCoords({x: 0, y: 0}),
//                                   "textDirectionAt" view.textDirectionAt(0)
//   plugin.arm {plugin: expr, action}   [undefined] arms the plugin's next update with the action {harness}
//   measure.make {log: expr, name, key?: arg, read, write?, readRequest?: expr, writeRequest?: expr}   [a measure
//                                   request {key, read, write}: key present only when given (undefined, null, 0, NaN,
//                                   a string or an object as data)] {api, callbacks, internal}. read(view): "log" pushes
//                                   [name, "read"] and returns name; "undefined" pushes [name, "read"] and returns
//                                   undefined; "throw" throws new Error("read " + name); "state" pushes [name, "read",
//                                   view.updateState] (internal) and returns name; "coords" pushes [name, "read",
//                                   view.updateState, "rect" or "null" by view.coordsAtPos(0)] and returns 1;
//                                   "viewport" pushes [name, "read", {from, to} of view.viewport (pos)] and returns 0;
//                                   "dispatch" pushes [name, "read"] and calls view.dispatch({}). With readRequest, read
//                                   then calls view.requestMeasure(readRequest). write(value, view), only when write is
//                                   given: "log" pushes [name, "write", value]; "throw" throws new Error("write " +
//                                   name); "requeue" calls view.requestMeasure(the request itself); "dispatch" pushes
//                                   [name, "write"] and calls view.dispatch({}); "coords" pushes [name, "write"] and
//                                   calls view.coordsAtPos(0); with writeRequest it then calls
//                                   view.requestMeasure(writeRequest)
//   fn.dispatchTransactions {log: expr, name, apply?}   [f(trs, view): pushes [name, trs.length]; stores view as the
//                                   function's last view; with apply true calls view.update(trs)] {callbacks}
//   fn.dispatch {log: expr, name, apply?}   [f(tr, view): pushes [name, tr.state.doc.toString()]; stores view; with
//                                   apply true calls view.update([tr])] {callbacks}
//   fn.lastView {of: expr}          [the view the function of fn.dispatchTransactions or fn.dispatch last received]
//                                   {harness, identity}
//   ext.scrollHandler {log: expr, name, returns}   [EditorView.scrollHandler.of(h)] {api, callbacks}: h(view, range,
//                                   options) pushes [name, range.anchor (pos), range.head (pos), {x, y, xMargin,
//                                   yMargin} of options] and returns `returns` (true or false), or throws
//                                   new Error("handler " + name) when returns is "throw"
//   ext.coveredMargins {top?, bottom?, left?, right?, isNull?}   [EditorView.coveredMargins.of(f)] {api}: f(view) gives
//                                   null with isNull true, else {elt: view.scrollDOM} with, for each side given, that
//                                   side of view.scrollDOM.getBoundingClientRect() moved inward by the number (top: rect
//                                   top + top, bottom: rect bottom - bottom, left: rect left + left, right: rect right -
//                                   right)
//   ext.scrollMargins {margins: arg}   [EditorView.scrollMargins.of(() => margins)] {api}
//   ext.focusChangeEffect {effect: expr}   [EditorView.focusChangeEffect.of((state, focusing) => effect.of(focusing))]
//                                   {api, callbacks}
//   ext.cursorScrollMargin {value: arg}   [EditorView.cursorScrollMargin.of(value)] {api}
//   ext.prec {level, ext: arg}      [Prec[level](ext)] {api}
//   ext.phrases {phrases: arg}      [EditorState.phrases.of(phrases)] {api}
//   ext.tabSize {size}              [EditorState.tabSize.of(size)] {api}
//   ext.editorAttributes {attrs}    [EditorView.editorAttributes.of(attrs)] {api}
//   ext.theme {spec}                [EditorView.theme(spec)] {api}
//   ext.perLineTextDirection {}     [EditorView.perLineTextDirection.of(true)] {api}
//   ext.lineDirection {ranges}      [EditorView.decorations.of(Decoration.set(ranges as Decoration.line({attributes:
//                                   {dir}}).range(pos)))] ranges: [[pos (pos), dir]] {api}
//   ext.decoSet {facet, marks?, blocks?, dynamic?: {log: expr, name, throwWhen?}}   [EditorView[facet].of(input)], facet
//                                   "decorations" or "outerDecorations" {api, callbacks}: the set holds
//                                   Decoration.mark({class}).range(from, to) for each [from (pos), to (pos), class] of
//                                   marks and a block widget Decoration.widget({widget, block: true, side: -1})
//                                   .range(pos) for each [pos (pos), height] of blocks (a widget drawing a <div> of that
//                                   height in px, estimatedHeight that height); without dynamic the input is the set,
//                                   with it a function of the view that pushes [name, view.viewport.from (pos),
//                                   view.viewport.to (pos)] and returns the set; with throwWhen (a string) it first
//                                   throws new Error("deco " + name) when the view's document contains that string
//   compartment.make {}             [new Compartment] {api}
//   compartment.of {comp: expr, ext: arg}   [comp.of(ext)] {api}
//   effect.reconfigure {comp: expr, ext: arg}   [comp.reconfigure(ext)] {api}
//   effect.define {}                [StateEffect.define()] {api}
//   effect.of {type: expr, value: arg}   [type.of(value)] {api}
//   effect.scrollIntoView {pos?: arg, range?, options?: arg}   [EditorView.scrollIntoView(p) or
//                                   EditorView.scrollIntoView(p, options), p = pos, or EditorSelection.range(anchor,
//                                   head) for range [anchor, head]] pos (pos), range (pos, both) {api}
//   effect.target {of: expr}        [the ScrollTarget of a scrollIntoView effect: {from, to, anchor, head (pos, each),
//                                   assoc, y, x, yMargin, xMargin, isSnapshot}; null when of is null or undefined]
//                                   {internal}
//   effect.map {of: expr, changes, length: arg}   [of.map(ChangeSet.of(changes, length)), null when it gives undefined]
//                                   changes: from, to (pos), each insert's length; length (pos) {api}
// State {api}
//   selection.cursor {pos, assoc?}  [EditorSelection.create([EditorSelection.cursor(pos, assoc)])] pos (pos)
//   state.create {doc?, selection?, extensions?: [arg]}   [EditorState.create of the keys given; selection as data
//                                   {anchor, head?} (pos)]
//   state.update {of: expr, specs: [arg]}   [of.update(...specs)]: a transaction; specs as for view.dispatch
//   state.facet {of: expr, facet}   [of.facet(EditorView.cursorScrollMargin) for facet "cursorScrollMargin"; for the
//                                   other facet names of EditorView (scrollHandler, exceptionSink, updateListener,
//                                   decorations, outerDecorations, coveredMargins, scrollMargins) the length of the
//                                   facet's value]
//   state.doc {of: expr}            [of.doc.toString()]
//   tr.state {of: expr}             [of.state]
//   update.transactions {of: expr}  [of.transactions] of a ViewUpdate
//   facet.isFacet {name}            [EditorView[name] instanceof Facet]
// Views
//   view.create {config?}           [new EditorView(c)] {api}: without config, new EditorView() with no argument; else c
//                                   holds, for each key given: doc (arg), selection (data {anchor, head?}, pos),
//                                   extensions ([arg]), state (expr), scrollTo (expr), dispatchTransactions (expr),
//                                   dispatch (expr), parent (true: <div id="editor">)
//   view.dispatch {view: expr, args: [arg]}   [view.dispatch(...args); undefined] {api}: args may be one transaction,
//                                   one array of transactions, or specs (changes: from, to (pos), each insert's length;
//                                   selection: anchor, head (pos))
//   view.dispatchUnbound {view: expr, args: [arg]}   [const d = view.dispatch; d(...args); undefined] {api}
//   view.update {view: expr, trs: [expr]}   [view.update(trs); undefined] {api}
//   view.setState {view: expr, state: expr}   [view.setState(state); undefined] {api}
//   view.state {view: expr}         [view.state, the object] {api}
//   view.doc {view: expr}           [view.state.doc.toString()] {api}
//   view.docLength {view: expr}     [view.state.doc.length] (pos) {api}
//   view.selection {view: expr}     [[anchor, head] of each range of view.state.selection] (pos) {api}
//   view.measureState {view: expr}  [{updateState, scheduled: -1, 0, or "frame" when measureScheduled is a frame id
//                                   (> 0), requests: measureRequests.length}] {internal}
//   view.internal {view: expr, field}   {internal}: "destroyed"; "editorHeight" (viewState.editorHeight);
//                                   "scrollAnchor" {pos (pos), height} (viewState.scrollAnchorPos and
//                                   scrollAnchorHeight); "scrollTarget" (viewState.scrollTarget as effect.target gives
//                                   it); "bidiCache" [[from (pos), to (pos), dir, fresh]] of each entry; "bidiCacheArray"
//                                   and "viewStateObject" (the objects, for `same`) {internal, identity};
//                                   "mustMeasureContent"; "scrollParentIsEditor" (viewState.scrollParent is <div
//                                   id="editor">); "pluginCount" (the instance list's length); "inputTimes"
//                                   {lastWheelEvent, lastTouchTime} of view.inputState (Date.now() values, 0 before any)
//   view.plugins {view: expr, plugins: [expr]}   [for each instance of the view's list, in order: [the index of its
//                                   plugin among `plugins`, -1 when none, spec === null (deactivated)]] {internal}
//   view.pluginMapHolds {view: expr, plugin: expr}   ["null", "absent" or "instance": pluginMap.get(plugin)]
//                                   {internal}
//   view.plugin {view: expr, plugin: expr}   [null when view.plugin(plugin) is null, else {seen} of the value] {api}
//   view.pluginValue {view: expr, plugin: expr}   [view.plugin(plugin), the value itself] {api, identity}
//   view.measure {view: expr}       [view.measure(); undefined] {internal}
//   view.requestMeasure {view: expr, request?: expr}   [view.requestMeasure() or view.requestMeasure(request);
//                                   undefined] {api}
//   view.coordsAtPos {view: expr, pos: arg}   [{left, right, top, bottom} of view.coordsAtPos(pos), or null] pos (pos) {api}
//   view.lineBlockAt {view: expr, pos: arg}   [{from, top} of view.lineBlockAt(pos)] pos (pos), from (pos) {api}
//   view.lineBlockAtHeight {view: expr, height: arg}   [{from, top} of view.lineBlockAtHeight(height)] from (pos) {api}
//   view.scrollTo {view: expr, top?: arg, left?: arg}   [undefined] sets view.scrollDOM.scrollTop and scrollLeft {api}
//   view.scrollPos {view: expr}     [{top, left, scrollHeight, clientHeight} of view.scrollDOM] {api}
//   view.contentHeight {view: expr} [view.contentHeight] {api}
//   view.focus {view: expr}         [view.focus(); undefined] {api}
//   view.hasFocus {view: expr}      [view.hasFocus] {api}
//   view.domFocus {view: expr, element}   [undefined] focuses view.contentDOM ("content") or view.scrollDOM
//                                   ("scroller") with element.focus() {api}
//   view.blur {view: expr}          [view.contentDOM.blur(); undefined] {api}
//   view.activeIsContent {view: expr}   [document.activeElement === view.contentDOM] {api}
//   view.destroy {view: expr}       [view.destroy(); undefined] {api}
//   view.connected {view: expr}     [view.dom.isConnected] {api}
//   view.attach {view: expr}        [appends view.dom to <div id="editor">; undefined] {api}
//   view.viewport {view: expr}      [{from, to} of view.viewport] (pos) {api}
//   view.bidiSpans {view: expr, line}   [[from, to, level] of each span of view.bidiSpans(doc.line(line))] from, to
//                                   (pos) {api}
//   view.textDirectionAt {view: expr, pos}   [view.textDirectionAt(pos)] pos (pos) {api}
//   view.lineMarkup {view: expr, index}   [the innerHTML of the index-th .cm-line element of view.contentDOM] {api}
//   view.mutateText {view: expr, index, text}   [undefined] sets the nodeValue of the first text node of the index-th
//                                   .cm-line element to text: a DOM change cm6's observer sees {harness}
//   view.scrollSnapshot {view: expr}   [view.scrollSnapshot()] {api}
// Added by the S4 matcher (gen-s4.ts)
//   add {a: arg, b: arg}            [a + b] {harness}
//   view.domShape {view: expr}      [{tag: view.dom.tagName, children: [[tagName, className] of each child of view.dom],
//                                   announce: {isFirstChild, className, ariaLive}, scroller: {isSecondChild, className,
//                                   tabIndex}, content: {tag, parentIsScroller, childOfScrollerCount}, connected:
//                                   view.dom.isConnected, parentIsEditor: view.dom.parentNode is <div id="editor">}]
//                                   {api}
//   view.rootKind {view: expr}      ["document" when view.root === document, "shadow" when it is a ShadowRoot, else
//                                   "other"] {api}
//   view.observerState {view: expr} [{androidKey: the delayed Android key's key or null, force: its force flag or null,
//                                   delayedFlush: "frame" when observer.delayedFlush > -1, else -1, editContext: whether
//                                   the observer made an EditContext}] {internal}
//   view.appendBlock {view: expr, index, remove?}   [undefined] appends a <div> holding the text "zz" to the index-th
//                                   .cm-line element: a childList mutation adding a block element, as iOS inserts on
//                                   Enter; with remove true it removes it again at once (two records, the text as before)
//                                   {harness}
//   view.scrollOffsetVar {view: expr}   [view.scrollDOM.style.getPropertyValue("--scroll-offset"), "" when unset]
//                                   {internal}
//   view.domClass {view: expr}      [the class list of view.dom, as an array] {api}
//   view.contentAttr {view: expr, name}   [view.contentDOM.getAttribute(name)] {api}
//   view.inputState {view: expr}    [{lastIOSMomentumScroll, lastContextMenu, touchActive} of view.inputState] {internal}
//   view.styleModules {view: expr}  [the view's mounted style module array (styleModules), for `same`] {internal, identity}
//   ext.contentAttributes {attrs, asFunction?}   [EditorView.contentAttributes.of(attrs), or of(() => attrs) with
//                                   asFunction true] {api}
//   ext.lineWrapping {}             [EditorView.lineWrapping] {api}
//   ext.editable {value}            [EditorView.editable.of(value)] {api}
//   ext.readOnly {value}            [EditorState.readOnly.of(value)] {api}
//   ext.keyLog {log: expr}          [EditorView.domEventHandlers({keydown})] {api, callbacks}: each keydown event that
//                                   reaches the handlers pushes ["keydown", event.key, event.keyCode, synthetic] (the
//                                   flag dispatchKey, dom.ts:338, sets on the events it makes) and returns false
//   ext.decoSet also takes replaces: [[from (pos), to (pos)]], each Decoration.replace({}).range(from, to)
//   plugin.define also takes create "logFocus": c(view) pushes [name, "create", view.hasFocus]; and askOnCreate: expr,
//                                   with which c(view) pushes [name, "create", view.plugin(askOnCreate)?.seen ?? null]
//   page.removeFonts {}             [undefined] makes document.fonts undefined (an own property shadowing the
//                                   prototype's getter), as in an engine without the CSS Font Loading API {harness}
//   page.documentFocus {focused}    [undefined] replaces document.hasFocus with a function returning focused: the page
//                                   emulates focus, so document.hasFocus() is otherwise always true {harness}
//   page.contextMenu {view: expr}   [undefined] dispatches new MouseEvent("contextmenu", {bubbles: true, cancelable:
//                                   true}) on view.contentDOM, an untrusted event on which cm6's contextmenu observer runs
//                                   as on a trusted one (input.ts handleEvent reads no isTrusted) {harness}
//   page.editorTransform {scale}    [undefined] sets <div id="editor">'s style.transform to scale(scale), origin 0 0
//                                   {harness}
//   page.visualViewportState {}     [{height, offsetTop, innerHeight} of window.visualViewport and window] {harness}
//   page.capture also takes what "unhandledrejection": a listener that pushes ["unhandledrejection", String(reason)]
//                                   for each promise rejection no handler took, and marks it handled
//   view.create's config also takes parent "shadow" (a <div> inside a shadow root attached to a <div> appended to
//                                   <div id="editor">), "shadowRoot" (that shadow root itself), "detached" (a <div> in no
//                                   document), and root "document" (config.root = document) or "shadow" (config.root =
//                                   the shadow root made for parent "shadow" or "shadowRoot", else a new one on a
//                                   <div> appended to <div id="editor">)
//   dom.scrollWalk {setup, at, side, x, y, xMargin?, yMargin?, ltr?, margins?, scale?, innerPosition?}   [where scrollRectIntoView
//                                   moved things, on a test page built per setup in <div id="editor"> (emptied) or the
//                                   document: the target is an empty <span> placed absolutely at at = [x, y] px inside
//                                   the content (1000 x 1000 px) of a 100 x 100 px scroller (overflow auto), and the
//                                   rectangle passed is {left, right: left + 8, top, bottom: top + 20} from the span's
//                                   client rectangle. setup "shadow": the scroller inside a shadow root of a host <div>;
//                                   "slot": the scroller inside a shadow root, holding a <slot> to which the light-DOM
//                                   content (holding the span) is assigned; "nested": the scroller at top 500 inside an
//                                   outer scroller of 200 x 200 px with content 10 x 2000 px; "scaled": the scroller with
//                                   transform scale(scale), origin 0 0; "window": no scroller, the span at `at` inside a
//                                   static <div> of 10 x 3000 px appended to the body (#editor emptied), so that the
//                                   window scrolls; "outsideBody": the scroller inside a <div> appended to the <html>
//                                   element after the body; "foreignDoc": the scroller in a document made by
//                                   document.implementation.createHTMLDocument (no window). margins: each {left?,
//                                   right?, top?, bottom?, elt} with elt "body" (document.body) or "inner" (the content
//                                   element of the inner scroller). xMargin, yMargin 5 and ltr true when absent. Result
//                                   {scroller: [scrollLeft, scrollTop] of the (inner) scroller, or null for "window",
//                                   outer: [scrollLeft, scrollTop] for "nested", window: [scrollX, scrollY]}] {internal}
// dom.ts and index.ts {internal}
//   flattenRect {rect, toLeft}      [{rect: flattenRect(rect, toLeft), same: the result === rect}] (dom.ts is not
//                                   exported: the module the package loads)
//   dom.scrollRectIntoView {rect?, side, x, y, xMargin?, yMargin?, ltr?, margins?, start?, nested?}   [the scroll
//                                   offsets after scrollRectIntoView ran on a test box: <div id="editor"> is emptied and
//                                   given a scroller of 100 x 100 px (overflow auto, at 0, 0 or, with nested, at top
//                                   500 inside an outer scroller of 200 x 200 px with content 10 x 2000 px) holding
//                                   content of 1000 x 1000 px with an empty <span> as the target; without nested the
//                                   scroller starts at scrollLeft, scrollTop = start ([0, 0] when absent) and rect is
//                                   given in content coordinates (rect minus the start offsets is passed, in client
//                                   coordinates); margins: each {left?, right?, top?, bottom?} with elt document.body;
//                                   xMargin, yMargin 5 and ltr true when absent. Without nested: [scrollLeft,
//                                   scrollTop]; with nested (a position "absolute", "fixed" or "sticky" for the inner
//                                   scroller) there is no rect and no start: the rectangle is {left, right: left + 8,
//                                   top: top + 800, bottom: top + 820} of the inner scroller's client rectangle, and
//                                   the result {inner: [scrollLeft, scrollTop], outer: [scrollLeft, scrollTop]}]
//   testExport.keys {}              [Object.keys(__test)] {api, internal}
//   testExport.flag {clear?}        [__test.getHeightChangeFlag(), after __test.clearHeightChangeFlag() when clear is
//                                   true] {internal}
// Added by the S4 item 4 fix run (gen-fix.ts)
//   error.make {message}            [new Error(message)] {harness}
//   logException {state: expr, exception: arg, context?: arg}   [logException(state, exception), or
//                                   logException(state, exception, context) when context is given (an empty string
//                                   included); undefined] {api}
//   page.capture also takes what "onerror-null": window.onerror = null, as in a page that defines none
//   view.bidiSpansOf {view: expr, text: arg, line}   [[from, to, level] of each span of
//                                   view.bidiSpans(Text.of(text.split("\n")).line(line)): a Line of a document that is
//                                   not the view's] from, to (pos) {api}
// Added by the S4 survivors run of view part 1 (gen-mut.ts)
//   dom.scrollRectIntoView also takes overflow: [x, y], the test scroller's style overflow-x and overflow-y ("auto"
//                                   both when absent), as "hidden" for a scroller whose content overflows on an axis
//                                   it does not scroll (scrollRectIntoView reads the computed style, dom.ts:152-153)
// Added by the S4 survivors run of view part 2 (gen-mut-2.ts)
//   dom.scrollWalk also takes setup "nestedWide": the scroller at left 500, top 500 inside an outer scroller of
//                                   200 x 200 px with content 2000 x 2000 px, so that the outer scrolls on both axes;
//                                   "nestedShadow": the outer scroller of "nested" holding, at top 500, a host <div>
//                                   (position absolute) whose shadow root holds the scroller; "nestedSlot": a host
//                                   <div> whose shadow root holds the outer scroller of "nested", its content holding a
//                                   <slot>, and the scroller (style top 500 px) is the host's light-DOM child assigned
//                                   to that slot. Result as for "nested" ({scroller, outer, window})
//   dom.scrollWalk also takes htmlOverflow: the style overflow-y set on the <html> element before the call ("auto"
//                                   makes it a container scrollRectIntoView's walk would handle, dom.ts:152; absent:
//                                   the page's own style, computed "visible")
// Added by the S4 survivors run of view part 3 (gen-mut-3.ts)
//   plugin.define also takes handler "contextmenu": the plugin spec gets eventHandlers {contextmenu(event, view)},
//                                   which pushes [name, "contextmenu", view.plugin(plugin) === null] (whether the view
//                                   holds the plugin's value: true after the plugin was deactivated) and returns false;
//                                   cm6 calls it bound to the plugin value it held when it computed its handler table
//                                   (input.ts bindHandler) {callbacks}
// Added by the S4 survivors run of view part 4 (gen-mut-4.ts)
//   view.scrollTo also takes fromBottom: n (data, a number of px): scrollTop is set to scrollHeight - clientHeight - n
//                                   of view.scrollDOM (before top and left, which are not given with it)
//   ext.decoSet's blocks also take a third member, [pos (pos), height, estimate]: the widget's estimatedHeight in px (its
//                                   height when absent), the height cm6's height map gives the widget until it is drawn
//                                   and measured
//   ext.decoSet's dynamic also takes toggle: true, with which the function returns the set on its odd-numbered calls
//                                   (the first, the third, ...) and Decoration.none on the others: a decoration source
//                                   that changes at every call
//   page.domSelection {view: expr}  [null when the document's selection has no anchor node or its anchor node is not
//                                   inside view.contentDOM; else [view.posAtDOM(anchorNode, anchorOffset),
//                                   view.posAtDOM(focusNode, focusOffset)] (pos, both) of document.getSelection()]
//                                   {api}
//   page.setDomSelection {view: expr, index, offset}   [undefined] collapses document.getSelection() into the first
//                                   text node of the index-th .cm-line element of view.contentDOM at offset (pos: a
//                                   DOM offset in UTF-16 code units of that node's text), without telling cm6: the
//                                   page's own selection moved, as a click the editor has not yet seen {harness}
// Added by the second sample's fix run of view (gen-fix-s2.ts)
//   ext.coveredMargins also takes relativeTo "editor" (each side given is measured from <div id="editor">'s client
//                                   rectangle in place of view.scrollDOM's, the same arithmetic) and elt "dom" (the
//                                   margin's elt is view.dom in place of view.scrollDOM); "scroller" for either is the
//                                   default
//   dom.scrollRectIntoView also takes transform (without nested): a CSS transform set on the test scroller with origin
//                                   0 0, as "scale(1, 0)", before start is applied; rect is then given in client
//                                   coordinates plus the start offsets, as before (the start offsets are subtracted)
// Added by the combinations run of view (gen-combo.ts; Q188: decorations that follow the document)
//   ext.decoField {facet, marks?, blocks?, replaces?, lines?}   [a StateField whose first value is the set ext.decoSet
//                                   builds from marks, blocks and replaces (the same members, no dynamic) plus, for each
//                                   [pos (pos), spec] of lines, Decoration.line({attributes: {dir: spec.dir} when dir is
//                                   given, class: spec.class when given}).range(pos); each transaction maps the value
//                                   through its changes (value.map(tr.changes)); provided to EditorView[facet], facet
//                                   "decorations" or "outerDecorations"] {api}
// Added by the combination ops run of view (S5 call 1 of docs/decisions/ferrum-view.md, Q189 and Q191; gen-combo.ts)
//   ext.lineSeparator {sep}         [EditorState.lineSeparator.of(sep)] {api}
//   ext.allowMultiple {}            [EditorState.allowMultipleSelections.of(true)] {api}
//   selection.make {ranges, main?}  [EditorSelection.create(ranges as EditorSelection.range(anchor, head), main, 0 when
//                                   absent)] {api} ranges [[anchor (pos), head (pos)]]
//   ext.decoField also takes widgets: [[pos (pos), side, text]], each Decoration.widget({widget, side}).range(pos) of
//                                   an inline widget whose toDOM is a <span> holding text (eq: the same text); and
//                                   replaces take a third member, [from (pos), to (pos), text]: Decoration.replace({widget})
//                                   with an inline widget of that kind holding text (no widget when the member is
//                                   absent, as before)
// Added by the run "what the design's readers found" (gen-fix-3.ts)
//   failure.make {}                 [a switch {left: 0}: how many calls of the functions built on it still throw] {harness}
//   failure.arm {of: expr, times}   [undefined] sets left to the number times, or to every call from now on ("always")
//                                   {harness}
//   ext.failing {of: expr, at}      [an extension whose function throws new Error("boom " + at) while the switch `of` has
//                                   calls left, taking one from it each time] {api, callbacks}. at "decorations":
//                                   EditorView.decorations.of(f), f(view) giving Decoration.none when it does not throw;
//                                   at "estimatedHeight": a StateField provided to EditorView.decorations whose value is
//                                   a block widget (side -1) at 0, made anew by each transaction that changes the
//                                   document and equal to no other (eq gives false), a <div> of 20 px whose
//                                   estimatedHeight is a getter: the function, giving 20
//   view.drawnLines {view: expr}    [the textContent of each .cm-line element of view.contentDOM, in order: the text
//                                   drawn, whatever the state's] {api}
//   view.coordsAtPos takes its pos as an arg (an <expr> or data)
import {EditorView, ViewPlugin, ViewUpdate, Decoration, WidgetType, logException, __test} from "@codemirror/view"
import {EditorState, EditorSelection, Compartment, Prec, StateEffect, StateField, ChangeSet, Facet, Transaction, Text} from "@codemirror/state"
import {flattenRect, scrollRectIntoView} from "../../../../../../.harness/view/cm6/view/src/dom"
import {Language, Program, markRead} from "@harness/program"
import {browserOps} from "@harness/page"

const isExpr = (x: any) => !!x && typeof x == "object" && !Array.isArray(x) && ("$" in x || "op" in x)
/** An `arg`: an expression's value, or the data as it is (read whole). */
const A = (p: Program, x: any) => { if (isExpr(x)) return p.ev(x); markRead(x); return x }
const rect = (r: any) => r ? {left: r.left, right: r.right, top: r.top, bottom: r.bottom} : null
const editorParent = () => document.getElementById("editor")!
const target = (t: any) => t == null ? null : {from: t.range.from, to: t.range.to, anchor: t.range.anchor, head: t.range.head,
  assoc: t.range.assoc, y: t.y, x: t.x, yMargin: t.yMargin, xMargin: t.xMargin, isSnapshot: t.isSnapshot}
const show = (x: any) => x instanceof Error ? String(x) : String(x)

class BlockW extends WidgetType {
  constructor(readonly h: number, readonly est: number = h) { super() }
  eq(o: BlockW) { return o.h == this.h && o.est == this.est }
  toDOM() { const d = document.createElement("div"); d.style.height = this.h + "px"; return d }
  get estimatedHeight() { return this.est }
}
/** An inline widget of ext.decoField: a <span> holding its text. */
class TextW extends WidgetType {
  constructor(readonly text: string) { super() }
  eq(o: TextW) { return o.text == this.text }
  toDOM() { const s = document.createElement("span"); s.textContent = this.text; return s }
}

export const lang = browserOps(new Language("view", ["engine", "case", "variant", "seed", "note"]))
const o = (name: string, kinds: any[], run: (a: any, p: Program) => any) => lang.op(name, kinds, run)

// values the program builds
o("repeat", ["harness"], a => String(a.text).repeat(a.count))
o("lines", ["harness"], a => Array.from({length: a.count}, () => "text" in a ? a.text : "x").join("\n"))
o("clock.now", ["harness"], () => Date.now())

// the page
o("page.capture", ["harness", "callbacks"], (a, p) => {
  const log = p.ev(a.log), what = a.what
  if (what == "onerror") {
    const ret = "returns" in a ? a.returns : true
    ;(window as any).onerror = (msg: any, source: any) => { log.push(["onerror", String(msg), source]); return ret }
  } else if (what == "console.error" || what == "console.warn") {
    const k = what == "console.error" ? "error" : "warn"
    ;(console as any)[k] = (...args: any[]) => { log.push([what, ...args.map(show)]) }
  } else if (what == "unhandledrejection") {
    window.addEventListener("unhandledrejection", e => { log.push(["unhandledrejection", show(e.reason)]); e.preventDefault() })
  } else if (what == "onerror-null") {
    ;(window as any).onerror = null
  } else throw new Error("page.capture: " + what)
  return undefined
})
o("page.editorStyle", ["harness"], a => { editorParent().style.overflow = a.overflow; return undefined })
o("page.windowScroll", ["harness"], (a, p) => { if ("top" in a) window.scrollTo(0, A(p, a.top)); return window.scrollY })
o("page.editorScroll", ["harness"], (a, p) => { const e = editorParent(); if ("top" in a) e.scrollTop = A(p, a.top); return e.scrollTop })
o("page.wheelEvent", ["harness"], (a, p) => { p.ev(a.view).contentDOM.dispatchEvent(new WheelEvent("wheel", {bubbles: true, cancelable: true, deltaY: 120})); return undefined })

// callbacks and extensions
o("ext.updateListener", ["api", "callbacks", "internal"], (a, p) => {
  const log = p.ev(a.log), name = a.name, fields: string[] = a.show, throws = a.throws
  const once = "dispatchOnce" in a ? A(p, a.dispatchOnce) : undefined
  const eff = "effect" in a ? p.ev(a.effect) : null
  const keep = "keep" in a ? p.ev(a.keep) : null
  markRead(fields)
  let dispatched = false
  return EditorView.updateListener.of((u: ViewUpdate) => {
    const rec: any = {}
    for (const f of fields) {
      switch (f) {
        case "tr": rec.tr = u.transactions.length; break
        case "flags": rec.flags = (u as any).flags; break
        case "doc": rec.doc = u.state.doc.toString(); break
        case "docChanged": rec.docChanged = u.docChanged; break
        case "head": rec.head = p.passed("ext.updateListener", u.state.selection.main.head); break
        case "focusChanged": rec.focusChanged = u.focusChanged; break
        case "viewportChanged": rec.viewportChanged = u.viewportChanged; break
        case "heightChanged": rec.heightChanged = u.heightChanged; break
        case "geometryChanged": rec.geometryChanged = u.geometryChanged; break
        case "selectionSet": rec.selectionSet = u.selectionSet; break
        case "viewDoc": rec.viewDoc = u.view.state.doc.toString(); break
        case "isViewState": rec.isViewState = u.state === u.view.state; break
        case "effects": rec.effects = u.transactions.map(t => t.effects.filter(e => e.is(eff!)).map(e => e.value)); break
        default: throw new Error("ext.updateListener: field " + f)
      }
    }
    log.push([name, rec])
    if (keep) keep.push(u)
    if (once !== undefined && !dispatched && u.transactions.length) { dispatched = true; u.view.dispatch(once) }
    if (throws == "always" || throws == "withTransactions" && u.transactions.length || throws == "withoutTransactions" && !u.transactions.length)
      throw new Error("boom " + name)
  })
})
o("ext.exceptionSink", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log)
  return EditorView.exceptionSink.of((e: any) => { log.push(["sink", e?.constructor?.name, String(e && e.message)]) })
})
/** A geometry query of plugin.arm's actions. */
function query(view: EditorView, q: string): any {
  switch (q) {
    case "coords": return view.coordsAtPos(0)
    case "coordsForChar": return view.coordsForChar(0)
    case "elementAtHeight": return view.elementAtHeight(0)
    case "lineBlockAtHeight": return view.lineBlockAtHeight(0)
    case "posAtCoords": return view.posAtCoords({x: 0, y: 0})
    case "posAndSideAtCoords": return (view as any).posAndSideAtCoords({x: 0, y: 0})
    case "textDirectionAt": return view.textDirectionAt(0)
  }
  throw new Error("query: " + q)
}
o("plugin.define", ["api", "callbacks", "internal"], (a, p) => {
  const log = p.ev(a.log), name = a.name, create = a.create, update = a.update, destroy = a.destroy, dvu = a.docViewUpdate
  const ask = "ask" in a ? p.ev(a.ask) : null, askOnCreate = "askOnCreate" in a ? p.ev(a.askOnCreate) : null
  const holder: any = {armed: null}
  const handler = a.handler
  if (handler !== undefined && handler != "contextmenu") throw new Error("plugin.define: handler " + handler)
  const spec: any = handler ? {eventHandlers: {contextmenu(_e: Event, view: EditorView) { log.push([name, "contextmenu", view.plugin(plugin) === null]); return false }}} : undefined
  const plugin: any = ViewPlugin.define(view => {
    log.push(create == "logState" ? [name, "create", (view as any).updateState] : create == "logFocus" ? [name, "create", view.hasFocus]
      : askOnCreate ? [name, "create", (view.plugin(askOnCreate) as any)?.seen ?? null] : [name, "create"])
    if (create == "throw") throw new Error("create " + name)
    const value: any = {
      seen: 0,
      update(u: ViewUpdate) {
        this.seen++
        const act = holder.armed
        holder.armed = null
        if (act == "dispatch") view.dispatch({changes: {from: 0, insert: "!"}})
        else if (act == "setState") view.setState(EditorState.create({doc: "new"}))
        else if (act == "throw") throw new Error("update " + name)
        else if (act) query(view, act)
        if (update != "silent") log.push(ask ? [name, "update", (view.plugin(ask) as any)?.seen ?? null] : [name, "update"])
      },
    }
    if (destroy) value.destroy = () => {
      log.push(destroy == "logFocus" ? [name, "destroy", view.root.activeElement === view.contentDOM] : [name, "destroy"])
      if (destroy == "throw") throw new Error("destroy " + name)
    }
    if (dvu == "log") value.docViewUpdate = (v: EditorView) => { log.push([name, "docViewUpdate", p.passed("plugin.define", v.state.doc.length)]) }
    else if (dvu == "throw") value.docViewUpdate = () => { throw new Error("docViewUpdate " + name) }
    return value
  }, spec)
  plugin.__ferrumHolder = holder
  return plugin
})
o("plugin.arm", ["harness"], (a, p) => { p.ev(a.plugin).__ferrumHolder.armed = a.action; return undefined })
o("measure.make", ["api", "callbacks", "internal"], (a, p) => {
  const log = p.ev(a.log), name = a.name, read = a.read, write = a.write
  const rr = "readRequest" in a ? p.ev(a.readRequest) : null, wr = "writeRequest" in a ? p.ev(a.writeRequest) : null
  const req: any = {}
  if ("key" in a) req.key = A(p, a.key)
  req.read = (view: EditorView) => {
    let r: any
    switch (read) {
      case "log": log.push([name, "read"]); r = name; break
      case "undefined": log.push([name, "read"]); r = undefined; break
      case "throw": throw new Error("read " + name)
      case "state": log.push([name, "read", (view as any).updateState]); r = name; break
      case "coords": { const st = (view as any).updateState; const c = view.coordsAtPos(0); log.push([name, "read", st, c ? "rect" : "null"]); r = 1; break }
      case "viewport": log.push([name, "read", p.passed("measure.make", {from: view.viewport.from, to: view.viewport.to})]); r = 0; break
      case "dispatch": log.push([name, "read"]); view.dispatch({}); break
      default: throw new Error("measure.make: read " + read)
    }
    if (rr) view.requestMeasure(rr)
    return r
  }
  if (write) req.write = (value: any, view: EditorView) => {
    switch (write) {
      case "log": log.push([name, "write", value]); break
      case "throw": throw new Error("write " + name)
      case "requeue": view.requestMeasure(req); break
      case "dispatch": log.push([name, "write"]); view.dispatch({}); break
      case "coords": log.push([name, "write"]); view.coordsAtPos(0); break
      default: throw new Error("measure.make: write " + write)
    }
    if (wr) view.requestMeasure(wr)
  }
  return req
})
o("fn.dispatchTransactions", ["callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, apply = !!a.apply
  const f: any = (trs: readonly Transaction[], view: EditorView) => { log.push([name, trs.length]); f.lastView = view; if (apply) view.update(trs) }
  return f
})
o("fn.dispatch", ["callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, apply = !!a.apply
  const f: any = (tr: Transaction, view: EditorView) => { log.push([name, tr.state.doc.toString()]); f.lastView = view; if (apply) view.update([tr]) }
  return f
})
o("fn.lastView", ["harness", "identity"], (a, p) => p.ev(a.of).lastView)
o("ext.scrollHandler", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, ret = a.returns
  return EditorView.scrollHandler.of((view, range, opts) => {
    log.push([name, ...p.passed("ext.scrollHandler", [range.anchor, range.head]), {x: opts.x, y: opts.y, xMargin: opts.xMargin, yMargin: opts.yMargin}])
    if (ret == "throw") throw new Error("handler " + name)
    return ret
  })
})
o("ext.coveredMargins", ["api"], a => {
  const m = {top: a.top, bottom: a.bottom, left: a.left, right: a.right}, isNull = !!a.isNull
  const from = a.relativeTo || "scroller", eltOf = a.elt || "scroller"
  if (from != "scroller" && from != "editor") throw new Error("ext.coveredMargins: relativeTo " + from)
  if (eltOf != "scroller" && eltOf != "dom") throw new Error("ext.coveredMargins: elt " + eltOf)
  return EditorView.coveredMargins.of(view => {
    if (isNull) return null
    const r = (from == "editor" ? editorParent() : view.scrollDOM).getBoundingClientRect()
    const out: any = {elt: eltOf == "dom" ? view.dom : view.scrollDOM}
    if (m.top != null) out.top = r.top + m.top
    if (m.bottom != null) out.bottom = r.bottom - m.bottom
    if (m.left != null) out.left = r.left + m.left
    if (m.right != null) out.right = r.right - m.right
    return out
  })
})
o("ext.scrollMargins", ["api"], (a, p) => { const m = A(p, a.margins); return EditorView.scrollMargins.of(() => m) })
o("ext.focusChangeEffect", ["api", "callbacks"], (a, p) => { const t = p.ev(a.effect); return EditorView.focusChangeEffect.of((_s, f) => t.of(f)) })
o("ext.cursorScrollMargin", ["api"], (a, p) => EditorView.cursorScrollMargin.of(A(p, a.value)))
o("ext.prec", ["api"], (a, p) => (Prec as any)[a.level](A(p, a.ext)))
o("ext.phrases", ["api"], (a, p) => EditorState.phrases.of(A(p, a.phrases)))
o("ext.tabSize", ["api"], a => EditorState.tabSize.of(a.size))
o("ext.editorAttributes", ["api"], a => { markRead(a.attrs); return EditorView.editorAttributes.of(a.attrs) })
o("ext.theme", ["api"], a => EditorView.theme(a.spec))
o("ext.perLineTextDirection", ["api"], () => EditorView.perLineTextDirection.of(true))
o("ext.lineDirection", ["api"], a => EditorView.decorations.of(Decoration.set(a.ranges.map((r: any[]) => Decoration.line({attributes: {dir: r[1]}}).range(r[0])))))
o("ext.decoSet", ["api", "callbacks"], (a, p) => {
  const ranges: any[] = []
  for (const [from, to, cls] of a.marks ?? []) ranges.push(Decoration.mark({class: cls}).range(from, to))
  for (const [pos, h, est] of a.blocks ?? []) ranges.push(Decoration.widget({widget: new BlockW(h, est ?? h), block: true, side: -1}).range(pos))
  for (const [from, to] of a.replaces ?? []) ranges.push(Decoration.replace({}).range(from, to))
  const set = Decoration.set(ranges, true)
  const facet = a.facet == "decorations" ? EditorView.decorations : a.facet == "outerDecorations" ? EditorView.outerDecorations : null
  if (!facet) throw new Error("ext.decoSet: facet " + a.facet)
  if (!("dynamic" in a)) return facet.of(set)
  const log = p.ev(a.dynamic.log), name = a.dynamic.name, when: string | undefined = a.dynamic.throwWhen
  const toggle = a.dynamic.toggle === true
  let calls = 0
  return facet.of((view: EditorView) => {
    log.push([name, ...p.passed("ext.decoSet", [view.viewport.from, view.viewport.to])])
    if (when != null && view.state.doc.toString().includes(when)) throw new Error("deco " + name)
    calls++
    return toggle && calls % 2 == 0 ? Decoration.none : set
  })
})
o("compartment.make", ["api"], () => new Compartment)
o("compartment.of", ["api"], (a, p) => p.ev(a.comp).of(A(p, a.ext)))
o("effect.reconfigure", ["api"], (a, p) => p.ev(a.comp).reconfigure(A(p, a.ext)))
o("effect.define", ["api"], () => StateEffect.define<any>())
o("effect.of", ["api"], (a, p) => p.ev(a.type).of(A(p, a.value)))
o("effect.scrollIntoView", ["api"], (a, p) => {
  const target = "range" in a ? EditorSelection.range(a.range[0], a.range[1]) : A(p, a.pos)
  return "options" in a ? EditorView.scrollIntoView(target, A(p, a.options)) : EditorView.scrollIntoView(target)
})
o("effect.target", ["internal"], (a, p) => { const e = p.ev(a.of); return e == null ? null : target(e.value) })
o("effect.map", ["api"], (a, p) => p.ev(a.of).map(ChangeSet.of(a.changes, A(p, a.length))) ?? null)

// state
o("selection.cursor", ["api"], a => EditorSelection.create([EditorSelection.cursor(a.pos, a.assoc)]))
o("state.create", ["api"], (a, p) => {
  const c: any = {}
  if ("doc" in a) c.doc = A(p, a.doc)
  if ("selection" in a) c.selection = a.selection
  if ("extensions" in a) c.extensions = a.extensions.map((x: any) => A(p, x))
  return EditorState.create(c)
})
o("state.update", ["api"], (a, p) => p.ev(a.of).update(...a.specs.map((x: any) => A(p, x))))
o("state.facet", ["api"], (a, p) => {
  const s = p.ev(a.of), f = (EditorView as any)[a.facet]
  if (!(f instanceof Facet)) throw new Error("state.facet: " + a.facet)
  return a.facet == "cursorScrollMargin" ? s.facet(f) : s.facet(f).length
})
o("state.doc", ["api"], (a, p) => p.ev(a.of).doc.toString())
o("tr.state", ["api"], (a, p) => p.ev(a.of).state)
o("update.transactions", ["api"], (a, p) => p.ev(a.of).transactions)
o("facet.isFacet", ["api"], a => (EditorView as any)[a.name] instanceof Facet)

// views
o("view.create", ["api"], (a, p) => {
  if (!("config" in a)) return new EditorView()
  const k = a.config, c: any = {}
  if ("doc" in k) c.doc = A(p, k.doc)
  if ("selection" in k) c.selection = k.selection
  if ("extensions" in k) c.extensions = k.extensions.map((x: any) => A(p, x))
  if ("state" in k) c.state = p.ev(k.state)
  if ("scrollTo" in k) c.scrollTo = p.ev(k.scrollTo)
  if ("dispatchTransactions" in k) c.dispatchTransactions = p.ev(k.dispatchTransactions)
  if ("dispatch" in k) c.dispatch = p.ev(k.dispatch)
  let shadow: ShadowRoot | null = null
  const makeShadow = () => { const host = document.createElement("div"); editorParent().appendChild(host); return shadow = host.attachShadow({mode: "open"}) }
  if ("parent" in k && k.parent) {
    if (k.parent === true) c.parent = editorParent()
    else if (k.parent == "shadow") { const d = document.createElement("div"); makeShadow().appendChild(d); c.parent = d }
    else if (k.parent == "shadowRoot") c.parent = makeShadow()
    else if (k.parent == "detached") c.parent = document.createElement("div")
    else throw new Error("view.create: parent " + k.parent)
  }
  if ("root" in k) {
    if (k.root == "document") c.root = document
    else if (k.root == "shadow") c.root = shadow ?? makeShadow()
    else throw new Error("view.create: root " + k.root)
  }
  return new EditorView(c)
})
o("view.dispatch", ["api"], (a, p) => { p.ev(a.view).dispatch(...a.args.map((x: any) => A(p, x))); return undefined })
o("view.dispatchUnbound", ["api"], (a, p) => { const d = p.ev(a.view).dispatch; d(...a.args.map((x: any) => A(p, x))); return undefined })
o("view.update", ["api"], (a, p) => { p.ev(a.view).update(a.trs.map((x: any) => p.ev(x))); return undefined })
o("view.setState", ["api"], (a, p) => { p.ev(a.view).setState(p.ev(a.state)); return undefined })
o("view.state", ["api"], (a, p) => p.ev(a.view).state)
o("view.doc", ["api"], (a, p) => p.ev(a.view).state.doc.toString())
o("view.docLength", ["api"], (a, p) => p.ev(a.view).state.doc.length)
o("view.selection", ["api"], (a, p) => p.ev(a.view).state.selection.ranges.map((r: any) => [r.anchor, r.head]))
o("view.measureState", ["internal"], (a, p) => {
  const v: any = p.ev(a.view), m = v.measureScheduled
  return {updateState: v.updateState, scheduled: m > 0 ? "frame" : m, requests: v.measureRequests.length}
})
o("view.internal", ["internal"], (a, p) => {
  const v: any = p.ev(a.view)
  switch (a.field) {
    case "destroyed": return v.destroyed
    case "editorHeight": return v.viewState.editorHeight
    case "scrollAnchor": return {pos: v.viewState.scrollAnchorPos, height: v.viewState.scrollAnchorHeight}
    case "scrollTarget": return target(v.viewState.scrollTarget)
    case "bidiCache": return v.bidiCache.map((c: any) => [c.from, c.to, c.dir, c.fresh])
    case "bidiCacheArray": return v.bidiCache
    case "viewStateObject": return v.viewState
    case "mustMeasureContent": return v.viewState.mustMeasureContent
    case "scrollParentIsEditor": return v.viewState.scrollParent === editorParent()
    case "pluginCount": return v.plugins.length
    case "inputTimes": return {lastWheelEvent: v.inputState.lastWheelEvent, lastTouchTime: v.inputState.lastTouchTime}
  }
  throw new Error("view.internal: " + a.field)
})
o("view.plugins", ["internal"], (a, p) => {
  const v: any = p.ev(a.view), ps = a.plugins.map((x: any) => p.ev(x))
  return v.plugins.map((i: any) => [ps.indexOf(i.plugin), i.spec === null])
})
o("view.pluginMapHolds", ["internal"], (a, p) => {
  const g = (p.ev(a.view) as any).pluginMap.get(p.ev(a.plugin))
  return g === null ? "null" : g === undefined ? "absent" : "instance"
})
o("view.plugin", ["api"], (a, p) => { const v = p.ev(a.view).plugin(p.ev(a.plugin)); return v ? {seen: v.seen} : null })
o("view.pluginValue", ["api", "identity"], (a, p) => p.ev(a.view).plugin(p.ev(a.plugin)))
o("view.measure", ["internal"], (a, p) => { (p.ev(a.view) as any).measure(); return undefined })
o("view.requestMeasure", ["api"], (a, p) => { const v = p.ev(a.view); if ("request" in a) v.requestMeasure(p.ev(a.request)); else v.requestMeasure(); return undefined })
o("view.coordsAtPos", ["api"], (a, p) => rect(p.ev(a.view).coordsAtPos(A(p, a.pos))))
o("view.lineBlockAt", ["api"], (a, p) => { const b = p.ev(a.view).lineBlockAt(A(p, a.pos)); return {from: b.from, top: b.top} })
o("view.lineBlockAtHeight", ["api"], (a, p) => { const b = p.ev(a.view).lineBlockAtHeight(A(p, a.height)); return {from: b.from, top: b.top} })
o("view.scrollTo", ["api"], (a, p) => {
  const v = p.ev(a.view)
  if ("fromBottom" in a) v.scrollDOM.scrollTop = v.scrollDOM.scrollHeight - v.scrollDOM.clientHeight - a.fromBottom
  if ("top" in a) v.scrollDOM.scrollTop = A(p, a.top)
  if ("left" in a) v.scrollDOM.scrollLeft = A(p, a.left)
  return undefined
})
o("view.scrollPos", ["api"], (a, p) => { const s = p.ev(a.view).scrollDOM; return {top: s.scrollTop, left: s.scrollLeft, scrollHeight: s.scrollHeight, clientHeight: s.clientHeight} })
o("view.contentHeight", ["api"], (a, p) => p.ev(a.view).contentHeight)
o("view.focus", ["api"], (a, p) => { p.ev(a.view).focus(); return undefined })
o("view.hasFocus", ["api"], (a, p) => p.ev(a.view).hasFocus)
o("view.domFocus", ["api"], (a, p) => {
  const v = p.ev(a.view)
  if (a.element == "content") v.contentDOM.focus(); else if (a.element == "scroller") v.scrollDOM.focus(); else throw new Error("view.domFocus: " + a.element)
  return undefined
})
o("view.blur", ["api"], (a, p) => { p.ev(a.view).contentDOM.blur(); return undefined })
o("view.activeIsContent", ["api"], (a, p) => document.activeElement === p.ev(a.view).contentDOM)
o("view.destroy", ["api"], (a, p) => { p.ev(a.view).destroy(); return undefined })
o("view.connected", ["api"], (a, p) => p.ev(a.view).dom.isConnected)
o("view.attach", ["api"], (a, p) => { editorParent().appendChild(p.ev(a.view).dom); return undefined })
o("view.viewport", ["api"], (a, p) => { const v = p.ev(a.view).viewport; return {from: v.from, to: v.to} })
o("view.bidiSpans", ["api"], (a, p) => { const v = p.ev(a.view); return v.bidiSpans(v.state.doc.line(a.line)).map((s: any) => [s.from, s.to, s.level]) })
o("view.textDirectionAt", ["api"], (a, p) => p.ev(a.view).textDirectionAt(a.pos))
o("view.lineMarkup", ["api"], (a, p) => (p.ev(a.view).contentDOM.querySelectorAll(".cm-line")[a.index] as HTMLElement).innerHTML)
o("view.mutateText", ["harness"], (a, p) => {
  const line = p.ev(a.view).contentDOM.querySelectorAll(".cm-line")[a.index]
  const t = document.createTreeWalker(line, NodeFilter.SHOW_TEXT).nextNode() as Text
  t.nodeValue = a.text
  return undefined
})
o("view.scrollSnapshot", ["api"], (a, p) => p.ev(a.view).scrollSnapshot())

// added by the S4 matcher
o("add", ["harness"], (a, p) => A(p, a.a) + A(p, a.b))
o("view.domShape", ["api"], (a, p) => {
  const v = p.ev(a.view), d = v.dom, kids = Array.from(d.children) as HTMLElement[]
  return {tag: d.tagName, children: kids.map(k => [k.tagName, k.className]),
    announce: {isFirstChild: kids[0] === v.announceDOM, className: v.announceDOM.className, ariaLive: v.announceDOM.getAttribute("aria-live")},
    scroller: {isSecondChild: kids[1] === v.scrollDOM, className: v.scrollDOM.className, tabIndex: v.scrollDOM.tabIndex},
    content: {tag: v.contentDOM.tagName, parentIsScroller: v.contentDOM.parentNode === v.scrollDOM, childOfScrollerCount: v.scrollDOM.children.length},
    connected: d.isConnected, parentIsEditor: d.parentNode === editorParent()}
})
o("view.rootKind", ["api"], (a, p) => { const r = p.ev(a.view).root; return r === document ? "document" : r instanceof ShadowRoot ? "shadow" : "other" })
o("view.observerState", ["internal"], (a, p) => {
  const ob: any = (p.ev(a.view) as any).observer, k = ob.delayedAndroidKey
  return {androidKey: k ? k.key : null, force: k ? k.force : null, delayedFlush: ob.delayedFlush > -1 ? "frame" : ob.delayedFlush, editContext: !!ob.editContext}
})
o("view.appendBlock", ["harness"], (a, p) => {
  const line = p.ev(a.view).contentDOM.querySelectorAll(".cm-line")[a.index], d = document.createElement("div")
  d.textContent = "zz"; line.appendChild(d); if (a.remove) d.remove(); return undefined
})
o("view.scrollOffsetVar", ["internal"], (a, p) => p.ev(a.view).scrollDOM.style.getPropertyValue("--scroll-offset"))
o("view.domClass", ["api"], (a, p) => Array.from(p.ev(a.view).dom.classList))
o("view.contentAttr", ["api"], (a, p) => p.ev(a.view).contentDOM.getAttribute(a.name))
o("view.inputState", ["internal"], (a, p) => { const i: any = (p.ev(a.view) as any).inputState; return {lastIOSMomentumScroll: i.lastIOSMomentumScroll, lastContextMenu: i.lastContextMenu, touchActive: i.touchActive} })
o("view.styleModules", ["internal", "identity"], (a, p) => (p.ev(a.view) as any).styleModules)
o("ext.contentAttributes", ["api"], a => { const at = a.attrs; markRead(at); return EditorView.contentAttributes.of(a.asFunction ? () => at : at) })
o("ext.lineWrapping", ["api"], () => EditorView.lineWrapping)
o("ext.editable", ["api"], a => EditorView.editable.of(a.value))
o("ext.readOnly", ["api"], a => EditorState.readOnly.of(a.value))
o("ext.keyLog", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log)
  return EditorView.domEventHandlers({keydown(e: KeyboardEvent) { log.push(["keydown", e.key, e.keyCode, !!(e as any).synthetic]); return false }})
})
o("page.removeFonts", ["harness"], () => { Object.defineProperty(document, "fonts", {value: undefined, configurable: true}); return undefined })
o("page.documentFocus", ["harness"], a => { const f = !!a.focused; (document as any).hasFocus = () => f; return undefined })
o("page.contextMenu", ["harness"], (a, p) => { p.ev(a.view).contentDOM.dispatchEvent(new MouseEvent("contextmenu", {bubbles: true, cancelable: true})); return undefined })
o("page.editorTransform", ["harness"], a => { const e = editorParent(); e.style.transformOrigin = "0 0"; e.style.transform = `scale(${a.scale})`; return undefined })
o("page.visualViewportState", ["harness"], () => ({height: window.visualViewport!.height, offsetTop: window.visualViewport!.offsetTop, innerHeight: window.innerHeight}))
o("dom.scrollWalk", ["internal"], a => {
  const host = editorParent()
  host.textContent = ""
  const setup: string = a.setup
  const box = (doc: Document) => {
    const sc = doc.createElement("div")
    sc.style.cssText = "position: absolute; left: 0; top: 0; width: 100px; height: 100px; overflow: auto"
    const inner = doc.createElement("div"); inner.style.cssText = "position: relative; width: 1000px; height: 1000px"
    sc.appendChild(inner)
    return {sc, inner}
  }
  const span = document.createElement("span")
  span.style.cssText = `position: absolute; left: ${a.at[0]}px; top: ${a.at[1]}px`
  let sc: HTMLElement | null = null, inner: HTMLElement | null = null, outer: HTMLElement | null = null, target: HTMLElement = span
  if (setup == "shadow") {
    const h = document.createElement("div"); host.appendChild(h)
    ;({sc, inner} = box(document)); h.attachShadow({mode: "open"}).appendChild(sc); inner.appendChild(span)
  } else if (setup == "slot") {
    const h = document.createElement("div"); host.appendChild(h)
    ;({sc, inner} = box(document)); inner.appendChild(document.createElement("slot")); h.attachShadow({mode: "open"}).appendChild(sc)
    const light = document.createElement("div"); light.style.cssText = "position: absolute; left: 0; top: 0; width: 1000px; height: 1000px"
    light.appendChild(span); h.appendChild(light)
  } else if (setup == "nested") {
    outer = document.createElement("div")
    outer.style.cssText = "position: absolute; left: 0; top: 0; width: 200px; height: 200px; overflow: auto"
    const pad = document.createElement("div"); pad.style.cssText = "height: 2000px; width: 10px; position: relative"
    outer.appendChild(pad); host.appendChild(outer)
    ;({sc, inner} = box(document)); sc.style.top = "500px"; if (a.innerPosition) sc.style.position = a.innerPosition; pad.appendChild(sc); inner.appendChild(span)
  } else if (setup == "nestedWide" || setup == "nestedShadow") {
    outer = document.createElement("div")
    outer.style.cssText = "position: absolute; left: 0; top: 0; width: 200px; height: 200px; overflow: auto"
    const pad = document.createElement("div")
    pad.style.cssText = setup == "nestedWide" ? "height: 2000px; width: 2000px; position: relative" : "height: 2000px; width: 10px; position: relative"
    outer.appendChild(pad); host.appendChild(outer)
    ;({sc, inner} = box(document)); inner.appendChild(span)
    if (setup == "nestedWide") { sc.style.left = "500px"; sc.style.top = "500px"; pad.appendChild(sc) }
    else {
      const h = document.createElement("div"); h.style.cssText = "position: absolute; left: 0; top: 500px; width: 100px; height: 100px"
      pad.appendChild(h); h.attachShadow({mode: "open"}).appendChild(sc)
    }
  } else if (setup == "nestedSlot") {
    const h = document.createElement("div"); host.appendChild(h)
    outer = document.createElement("div")
    outer.style.cssText = "position: absolute; left: 0; top: 0; width: 200px; height: 200px; overflow: auto"
    const pad = document.createElement("div"); pad.style.cssText = "height: 2000px; width: 10px; position: relative"
    pad.appendChild(document.createElement("slot")); outer.appendChild(pad); h.attachShadow({mode: "open"}).appendChild(outer)
    ;({sc, inner} = box(document)); sc.style.top = "500px"; inner.appendChild(span); h.appendChild(sc)
  } else if (setup == "scaled") {
    ;({sc, inner} = box(document)); sc.style.transformOrigin = "0 0"; sc.style.transform = `scale(${a.scale})`; host.appendChild(sc); inner.appendChild(span)
  } else if (setup == "window") {
    const tall = document.createElement("div"); tall.style.cssText = "position: relative; width: 10px; height: 3000px"
    tall.appendChild(span); document.body.appendChild(tall)
  } else if (setup == "outsideBody") {
    const d = document.createElement("div"); d.style.cssText = "position: absolute; left: 0; top: 0"
    ;({sc, inner} = box(document)); d.appendChild(sc); document.documentElement.appendChild(d); inner.appendChild(span)
  } else if (setup == "foreignDoc") {
    const doc = document.implementation.createHTMLDocument("")
    ;({sc, inner} = box(doc)); doc.body.appendChild(sc); target = doc.createElement("span"); inner.appendChild(target)
  } else throw new Error("dom.scrollWalk: setup " + setup)
  if ("htmlOverflow" in a) document.documentElement.style.overflowY = a.htmlOverflow
  const r = target.getBoundingClientRect()
  const xm = "xMargin" in a ? a.xMargin : 5, ym = "yMargin" in a ? a.yMargin : 5, ltr = "ltr" in a ? a.ltr : true
  const margins = ("margins" in a ? a.margins : []).map((m: any) => {
    const {elt, ...rest} = m
    return {...rest, elt: elt == "inner" ? inner : elt == "body" ? document.body : (() => { throw new Error("dom.scrollWalk: elt " + elt) })()}
  })
  scrollRectIntoView(target, {left: r.left, right: r.left + 8, top: r.top, bottom: r.top + 20}, margins, a.side, a.x, a.y, xm, ym, ltr)
  const out: any = {scroller: sc ? [sc.scrollLeft, sc.scrollTop] : null, window: [window.scrollX, window.scrollY]}
  if (outer) out.outer = [outer.scrollLeft, outer.scrollTop]
  return out
})

// dom.ts and index.ts
o("flattenRect", ["internal"], a => { const r = a.rect; const f = flattenRect(r, a.toLeft); return {rect: rect(f), same: f === r} })
o("dom.scrollRectIntoView", ["internal"], a => {
  const host = editorParent()
  host.textContent = ""
  const nested = "nested" in a ? a.nested : null
  let outer: HTMLElement | null = null, into: HTMLElement = host
  if (nested) {
    outer = document.createElement("div")
    outer.style.cssText = "position: absolute; left: 0; top: 0; width: 200px; height: 200px; overflow: auto"
    const pad = document.createElement("div"); pad.style.cssText = "height: 2000px; width: 10px; position: relative"
    outer.appendChild(pad); host.appendChild(outer); into = pad
  }
  const sc = document.createElement("div")
  sc.style.cssText = `position: ${nested || "absolute"}; left: 0; top: ${nested ? 500 : 0}px; width: 100px; height: 100px; overflow: auto`
  if ("overflow" in a) { sc.style.overflowX = a.overflow[0]; sc.style.overflowY = a.overflow[1] }
  if ("transform" in a) { sc.style.transformOrigin = "0 0"; sc.style.transform = a.transform }
  const inner = document.createElement("div"); inner.style.cssText = "width: 1000px; height: 1000px"
  sc.appendChild(inner); into.appendChild(sc)
  const span = document.createElement("span"); inner.appendChild(span)
  const xm = "xMargin" in a ? a.xMargin : 5, ym = "yMargin" in a ? a.yMargin : 5, ltr = "ltr" in a ? a.ltr : true
  const margins = ("margins" in a ? a.margins : []).map((m: any) => ({...m, elt: document.body}))
  if (nested) {
    const r = sc.getBoundingClientRect()
    scrollRectIntoView(span, {left: r.left, right: r.left + 8, top: r.top + 800, bottom: r.top + 820}, margins, a.side, a.x, a.y, xm, ym, ltr)
    return {inner: [sc.scrollLeft, sc.scrollTop], outer: [outer!.scrollLeft, outer!.scrollTop]}
  }
  const start = "start" in a ? a.start : [0, 0]
  sc.scrollLeft = start[0]; sc.scrollTop = start[1]
  const r = a.rect
  scrollRectIntoView(span, {left: r.left - sc.scrollLeft, right: r.right - sc.scrollLeft, top: r.top - sc.scrollTop, bottom: r.bottom - sc.scrollTop},
    margins, a.side, a.x, a.y, xm, ym, ltr)
  return [sc.scrollLeft, sc.scrollTop]
})
o("testExport.keys", ["api", "internal"], () => Object.keys(__test))
o("testExport.flag", ["internal"], a => { if (a.clear) (__test as any).clearHeightChangeFlag(); return (__test as any).getHeightChangeFlag() })

// added by the S4 item 4 fix run
o("error.make", ["harness"], a => new Error(a.message))
o("logException", ["api"], (a, p) => {
  const st = p.ev(a.state), e = A(p, a.exception)
  if ("context" in a) logException(st, e, A(p, a.context)); else logException(st, e)
  return undefined
})
o("view.bidiSpansOf", ["api"], (a, p) => {
  const v = p.ev(a.view), text = String(A(p, a.text))
  return v.bidiSpans(Text.of(text.split("\n")).line(a.line)).map((s: any) => [s.from, s.to, s.level])
})

// Added by the S4 survivors run of view part 4 (gen-mut-4.ts)
o("page.domSelection", ["api"], (a, p) => {
  const v = p.ev(a.view), sel = document.getSelection()
  if (!sel || !sel.anchorNode || !v.contentDOM.contains(sel.anchorNode)) return null
  return [v.posAtDOM(sel.anchorNode, sel.anchorOffset), v.posAtDOM(sel.focusNode!, sel.focusOffset)]
})
o("page.setDomSelection", ["harness"], (a, p) => {
  const line = p.ev(a.view).contentDOM.querySelectorAll(".cm-line")[a.index]
  const t = document.createTreeWalker(line, NodeFilter.SHOW_TEXT).nextNode() as Text
  document.getSelection()!.collapse(t, a.offset)
  return undefined
})

// Added by the combinations run of view (gen-combo.ts)
o("ext.decoField", ["api"], a => {
  const ranges: any[] = []
  for (const [from, to, cls] of a.marks ?? []) ranges.push(Decoration.mark({class: cls}).range(from, to))
  for (const [pos, h, est] of a.blocks ?? []) ranges.push(Decoration.widget({widget: new BlockW(h, est ?? h), block: true, side: -1}).range(pos))
  for (const [from, to, text] of a.replaces ?? []) ranges.push(Decoration.replace(text === undefined ? {} : {widget: new TextW(text)}).range(from, to))
  for (const [pos, side, text] of a.widgets ?? []) ranges.push(Decoration.widget({widget: new TextW(text), side}).range(pos))
  for (const [pos, spec] of a.lines ?? []) {
    markRead(spec)
    const d: any = {}
    if ("dir" in spec) d.attributes = {dir: spec.dir}
    if ("class" in spec) d.class = spec.class
    ranges.push(Decoration.line(d).range(pos))
  }
  const set = Decoration.set(ranges, true)
  const facet = a.facet == "decorations" ? EditorView.decorations : a.facet == "outerDecorations" ? EditorView.outerDecorations : null
  if (!facet) throw new Error("ext.decoField: facet " + a.facet)
  return StateField.define<any>({create: () => set, update: (v, tr) => v.map(tr.changes), provide: f => facet.from(f)})
})

// Added by the combination ops run of view (S5 call 1)
o("ext.lineSeparator", ["api"], a => EditorState.lineSeparator.of(a.sep))
o("ext.allowMultiple", ["api"], () => EditorState.allowMultipleSelections.of(true))
o("selection.make", ["api"], a => EditorSelection.create(a.ranges.map(([x, y]: number[]) => EditorSelection.range(x, y)), a.main ?? 0))

// Added by the run "what the design's readers found" (gen-fix-3.ts)
o("failure.make", ["harness"], () => ({left: 0}))
o("failure.arm", ["harness"], (a, p) => { p.ev(a.of).left = a.times == "always" ? Infinity : a.times; return undefined })
/** The block widget of ext.failing: its estimate is a call of the function that may throw. */
class FailingW extends WidgetType {
  constructor(readonly call: () => void) { super() }
  eq() { return false }
  toDOM() { const d = document.createElement("div"); d.style.height = "20px"; return d }
  get estimatedHeight() { this.call(); return 20 }
}
o("ext.failing", ["api", "callbacks"], (a, p) => {
  const sw = p.ev(a.of), at = a.at
  const call = () => { if (sw.left > 0) { sw.left--; throw new Error("boom " + at) } }
  if (at == "decorations") return EditorView.decorations.of(() => { call(); return Decoration.none })
  if (at != "estimatedHeight") throw new Error("ext.failing: at " + at)
  const make = () => Decoration.set(Decoration.widget({widget: new FailingW(call), block: true, side: -1}).range(0))
  return StateField.define<any>({create: make, update: (v, tr) => tr.docChanged ? make() : v, provide: f => EditorView.decorations.from(f)})
})
o("view.drawnLines", ["api"], (a, p) => Array.from((p.ev(a.view) as EditorView).contentDOM.querySelectorAll(".cm-line"), e => e.textContent))

export const run = lang.run
