// Fixture interpreter for chunk `gutter` (ferrum-view): gutter.ts (GutterMarker, gutterLineClass, gutterWidgetClass,
// gutter, gutters, the gutter plugin with UpdateContext, SingleGutterView and GutterElement, lineNumbers,
// lineNumberMarkers, lineNumberWidgetMarker, highlightActiveLineGutter), panel.ts (showPanel, panels, getPanel, the
// panel plugin and PanelGroup, syncClasses included) and dialog.ts (showDialog, getDialog, the dialog field,
// createDialog). Every fixture of docs/parity/ferrum-view/fixtures/gutter.jsonl stores the `input` this module ran;
// `run(input)` returns the output written beside it. The chunk runs in the page of tools/cm6/browser.ts
// (oracle/cm6/order.json `engines`): the generators are docs/parity/ferrum-view/oracle/cm6/gutter/gen.ts, gen-s4.ts,
// gen-fix.ts, gen-mut.ts, gen-fix-s2.ts and gen-combo.ts (run in that order, oracle/cm6/order.json).
//
// An input is a program or a bare expression of the language of tools/cm6/program.ts (its header: steps, variables,
// `if`, `out`, the language's ops, kinds, ops between steps). The chunk has no setup keys: a program mounts its views
// with `view.mount` on the page's <div id="editor"> (600 by 400 at the top left of an 800 by 600 page) and moves the
// runner's clock with `clock.advance` (a mounted view measures only when the clock moves; the gutters' first sync
// sees estimated heights). Input reaches the page only by the between ops `input.key` and `input.mouse`
// (tools/cm6/page.ts): their key codes and x and y (CSS pixels of the page) are data of the input; the generator takes
// the points from the rectangles of cm6's own elements in a run of the same program that it does not record, and
// each such fixture's output repeats the rectangle it aimed at. `input.key` passes `keyCode` (data) to the DevTools
// protocol as the event's windowsVirtualKeyCode (tools/cm6/browser.ts `perform`), which is the `keyCode` createDialog
// reads (dialog.ts:113, :117).
// Microtasks (a dialog's result promise and the close check showDialog queues with queueMicrotask) run when the page
// is idle: at the end of the program or at a between op. A program that needs them to run in its middle takes a
// between op that touches no editor: `input.mouse` {type "mouseMoved", x 790, y 590}, a point of the page outside
// <div id="editor"> (the convention of docs/parity/ferrum-view/oracle/cm6/view/interp.ts).
// Descriptive keys that no op reads: `engine` (the page's stamp, tools/cm6/browser.ts `stamp`), `case` (the case's
// name in the generator), `variant` (the text class of the case's document), `aim` (what a between op's point was
// taken from), `seed`, `note`.
//
// Arguments. An argument written `arg` is an <expr> (evaluated) or data (used as it is, read whole); every other
// argument is data, except those written `expr`, which are always expressions.
// Logs. A log is an array the program makes (`list` {of: []}); the callbacks the ops below build push one entry per
// call, an array whose first member is a word naming the callback (like a `label`, it shows nothing about cm6); the
// other members are what cm6 passed or what the callback read. `log.take` takes a snapshot and empties it.
// Positions. (pos) marks an argument, result or recorded callback argument that is a document position in UTF-16 code
// units passing between the program and cm6; each has its row in docs/parity/ferrum-view/raw/positions.jsonl,
// which names the text it is measured on. Pixels (tops, heights, margins, rectangles), line numbers, counts, node
// numbers, block types and directions are not positions.
// Markers. A marker made by marker.dom, marker.identity or the callbacks below that build one is named by its `id`
// (marker.class: by its `cls`); a list of markers is written as the list of their names.
//
// Ops of the chunk (result in brackets; kinds in braces).
// The language's browser ops (tools/cm6/page.ts, registered by browserOps): clock.advance {ms} {harness};
//   input.key and input.mouse (between) {harness}: the dialog's keys, clicks on cm6's elements, the gutter's mouse
//   events, and the idle point above; input.text, input.compose (between) {harness}: registered, not used.
// Values the program builds {harness}
//   cell.make {value: arg}          [a new object {value}]
//   cell.set {cell: expr, value: arg}   [cell.value = value; undefined]
//   log.take {of: expr}             [a copy of the array, which is then emptied]
//   obj.inherit {proto: arg}        [Object.create(proto): an object with no own key whose prototype is proto]
//   lines {count, text?}            [count lines joined by "\n": line i (1-based) is text + i ("line " when text is
//                                   absent)]
// Markers {api, callbacks}
//   marker.dom {id, cls?, log?: expr}   [a GutterMarker of a class D: elementClass cls ("" when absent), eq(o) true when
//                                   o has the same id and cls, toDOM(view) a new <span> holding id, numbered n (a
//                                   counter of the program, from 1) and logged ["toDOM", id, n], destroy(node) logged
//                                   ["destroy", id, the node's number]; without log nothing is logged]
//   marker.identity {id, log?: expr}   [a GutterMarker of a class I: toDOM and destroy as marker.dom, no eq override]
//   marker.class {cls, log?: expr}  [a GutterMarker of a class C: elementClass cls, eq by cls, no toDOM; destroy(node)
//                                   would log ["destroyC", cls]]
//   marker.plain {}                 [a GutterMarker of a subclass that defines nothing]
//   marker.detaching {id}           [a GutterMarker of a class X: toDOM(view) a new <span> holding id, numbered as
//                                   marker.dom's, that removes itself from its parent on a "mousedown" event whose
//                                   target it is (a listener of its own, which runs before the column's); no eq override,
//                                   destroy not overridden]
//   marker.attached {id, log: expr} [a GutterMarker of a class P: toDOM(view) pushes ["toDOM", id, whether view.dom holds
//                                   a .cm-gutters-before element, whether it holds a .cm-gutters-after element] (what a
//                                   toDOM that reads the editor's DOM sees while the gutters are drawn) and returns a new
//                                   <span> holding id, numbered as marker.dom's; eq by id]
//   range.side0 {id}                [a RangeValue that is not a GutterMarker: startSide = endSide = 0, point true, named id
//                                   (for markers.set and markers.iter)] {api}
//   marker.props {of: expr}         [{elementClass, hasToDOM: whether toDOM is truthy, mapMode, startSide, endSide,
//                                   point} of the marker] {api}
//   marker.eq {a: expr, b: expr}    [a.eq(b)] {api, callbacks}
//   marker.compare {a: expr, b: expr}   [a.compare(b), @internal] {internal, callbacks}
//   marker.destroy {of: expr}       [of.destroy(a new empty text node)] {api}
//   markers.set {of: [[from: number | expr, marker: expr] | [from, to: number | expr, marker: expr]]}   [RangeSet.of(the ranges, true): point
//                                   markers at from, or marker.range(from, to)] from, to (pos)
//   markers.iter {of: expr}         [[from, to, name] of each range of the set, in order] from, to (pos, result)
//   markerField.make {init: expr}   [{field, effect}: a StateField of a marker set starting at init; each transaction
//                                   replaces it by the value of its effect when it has one, then maps it through the
//                                   changes]
//   markerField.ext {of: expr}      [the field, the extension]
//   markerField.effect {of: expr, set: expr}   [the effect that replaces the field's value by set]
//   markerField.value {view: expr, of: expr}   [[from, to, name] of each range of the field's value in the view's
//                                   state] from, to (pos, result)
// Gutter configuration callbacks {api, callbacks}
//   fn.markers {set?: expr, sets?: [expr], field?: expr}   [a markers function: view => set, the array of sets, or
//                                   view.state.field(field.field)]
//   fn.lineMarker {log?: expr, result, nullAt?: [pos], marker?: expr, markerLog?: expr}   [a lineMarker function
//                                   (view, line, others): pushes ["lineMarker", line.from (pos), line.to (pos),
//                                   line.top, line.height, the names of others]; returns null when result is "none" or
//                                   line.from is in nullAt, the marker `marker` (the same object at every call) when
//                                   result is "same", else ("new") a new marker.dom with id "L" + n logging to
//                                   markerLog, n the number of the document line holding line.from
//                                   (view.state.doc.lineAt(line.from).number: a line number, not a position)] nullAt
//                                   (pos)
//   fn.widgetMarker {log?: expr, nullFor?: [name], markerLog?: expr}   [a widgetMarker function (view, widget, block):
//                                   pushes ["widgetMarker", the widget's name, block.from (pos), block.to (pos),
//                                   block.top, block.height, block.type (a number) or "composite"]; returns null when
//                                   the widget's name is in nullFor, else a new marker.dom with id "wm-" + name]
//   fn.widgetClass {for?: [name], cls}   [(view, widget, block) => a new marker.class of cls when the widget's name is
//                                   in for (every widget when for is absent), else null]
//   fn.widgetDom {for?: [name], id, markerLog?: expr}   [(view, widget, block) => a new marker.dom of id when the
//                                   widget's name is in for (every widget when absent), else null]
//   fn.lineMarkerChange {log?: expr, answer}   [a lineMarkerChange function (update): pushes ["lineMarkerChange",
//                                   update.docChanged, update.selectionSet]; returns update.selectionSet when answer is
//                                   "selectionSet", else answer (true or false)]
//   fn.initialSpacer {marker: expr}   [view => marker]
//   fn.updateSpacer {log: expr, prefix, markerLog?: expr, equal?}   [an updateSpacer function (spacer, update): pushes
//                                   ["updateSpacer", the spacer marker's name, update.docChanged]; returns, on a document
//                                   change, a new marker.dom with id prefix + k (k counting from 1), or, when equal is
//                                   true, a new marker.dom with the spacer's own id and class (a different object that
//                                   eq calls equal), else the spacer marker it was given]
//   fn.gutterHandler {log: expr, name, returns}   [a domEventHandlers entry (view, line, event): pushes [name,
//                                   line.from (pos), line.to (pos), event.type]; returns `returns`] line.from, line.to
//                                   (pos, callback)
//   fn.throwing {message}           [a function that throws new Error(message) whatever it is called with: a markers,
//                                   lineMarker or other configuration callback that fails]
//   fn.formatNumber {style, prefix?}   [a formatNumber function: style "lines" (n, state) => "#" + n + "/" +
//                                   state.doc.lines; style "prefix" n => prefix + n]
// Extensions {api}
//   ext.gutter {config: arg}        [gutter(config)]
//   ext.gutters {config?: arg}      [gutters(config), or gutters() when absent]
//   ext.lineNumbers {config?: arg}  [lineNumbers(config), or lineNumbers() when absent]
//   ext.highlightActiveLineGutter {}   [highlightActiveLineGutter()]
//   ext.gutterLineClass {set: expr}    [gutterLineClass.of(set)]
//   ext.gutterWidgetClass {fn: expr}   [gutterWidgetClass.of(fn)]
//   ext.lineNumberMarkers {set: expr}  [lineNumberMarkers.of(set)]
//   ext.lineNumberWidgetMarker {fn: expr}   [lineNumberWidgetMarker.of(fn)]
//   ext.blocks {widgets?: [[pos, name, height, side]], replaces?: [[from, to, name, height]], bare?: [[from, to]],
//                                   inline?: [[from, to]]}   [EditorView.decorations.of(a set of block widgets
//                                   Decoration.widget({widget, block: true, side}).range(pos), block replacements
//                                   Decoration.replace({widget, block: true}).range(from, to), block replacements
//                                   without a widget Decoration.replace({block: true}).range(from, to) (bare) and
//                                   inline replacements without a widget Decoration.replace({}).range(from, to)
//                                   (inline)); each widget is named `name` (eq by name) and draws a <div> of that
//                                   height in px (estimatedHeight the same)] pos, from, to (pos)
//   ext.lineWrapping {}             [EditorView.lineWrapping]
//   ext.drawSelection {}            [drawSelection(): its layers append their elements to view.scrollDOM]
//   ext.theme {spec, dark?}         [EditorView.theme(spec, {dark}) when dark is given, else EditorView.theme(spec)]
//   ext.lineSeparator {sep}         [EditorState.lineSeparator.of(sep)]
//   ext.contentAttributes {attrs}   [EditorView.contentAttributes.of(attrs)]
//   ext.editorAttributes {attrs}    [EditorView.editorAttributes.of(attrs)]
//   ext.multipleSelections {}       [EditorState.allowMultipleSelections.of(true)]
//   ext.phrases {phrases}           [EditorState.phrases.of(phrases)]
//   ext.prec {level, ext: arg}      [Prec[level](ext)]
//   ext.exceptionSink {log: expr}   [EditorView.exceptionSink.of(e => log.push(["sink", e.constructor.name, e.name,
//                                   String(e.message)]))] {api, callbacks}
//   ext.updateFlags {log: expr}     [EditorView.updateListener.of(u => push ["update", u.docChanged, u.heightChanged,
//                                   u.viewportChanged, u.geometryChanged])] {api, callbacks}
//   ext.txLog {log: expr}           [EditorView.updateListener.of(u => for each transaction push ["tx", the kinds of
//                                   its effects: "appendConfig", "reconfigure" or "effect", whether it sets the
//                                   selection])] {api, callbacks}
//   compartment.make {}             [new Compartment]
//   compartment.of {comp: expr, ext: arg}   [comp.of(ext)]
//   effect.reconfigure {comp: expr, ext: arg}   [comp.reconfigure(ext)]
//   effect.reconfigureAll {ext: arg}   [StateEffect.reconfigure.of(ext)]
//   effect.appendConfig {ext: arg}  [StateEffect.appendConfig.of(ext)]
//   effect.unit {}                  [StateEffect.define().of(null): an effect no extension reads]
//   effect.carry {value: expr}      [StateEffect.define().of(value): an effect of a new type, which no extension reads,
//                                   carrying value]
//   effect.value {of: expr}         [of.value, the value an effect carries]
// State {api}
//   state.create {doc: arg, extensions: [arg]}   [EditorState.create({doc, extensions})]
// Views {api}
//   view.mount {doc: arg, extensions: [arg], selection?: {anchor, head?} | {cursors: [pos], main}}   [new EditorView
//                                   on <div id="editor"> with EditorState.create({doc, extensions, selection}); a
//                                   selection of cursors is EditorSelection.create(cursors as cursors, main)] anchor,
//                                   head, cursors (pos)
//   view.dispatch {view: expr, spec: arg}   [view.dispatch(spec); undefined] spec.changes: from, to (pos), the length
//                                   of each insert; spec.selection: anchor, head (pos)
//   view.destroy {view: expr}       [view.destroy(); undefined]
//   view.focus {view: expr}         [view.focus(); undefined]
//   view.scrollTop {view: expr, top}   [view.scrollDOM.scrollTop = top; undefined]: the scroll event is delivered at
//                                   the next between op
//   view.requestMeasure {view: expr}   [view.requestMeasure(); undefined]: the measure runs when the clock moves
//   view.element {view: expr}       [view.dom, the editor's outer element] {api, identity}
//   view.viewport {view: expr}      [[from, to] of view.viewport] (pos, both)
//   view.lineBlocks {view: expr}    [[from, to, top, height, type] of each of view.viewportLineBlocks; type a number, or
//                                   for a composite block the list of [from, to, type, top, height] of its parts]
//                                   from, to (pos, result)
//   view.contentHeight {view: expr} [view.contentHeight]
//   view.documentTop {view: expr}   [view.documentTop]
//   view.textDirection {view: expr} ["LTR" or "RTL": Direction[view.textDirection]]
//   view.scale {view: expr}         [[view.scaleX, view.scaleY]]
//   view.themeClasses {view: expr}  [view.themeClasses]
//   view.lineClasses {view: expr}   [[from, to, elementClass] of each range of each gutterLineClass set of the view's
//                                   state, set by set] from, to (pos, result)
//   view.doc {view: expr}           [view.state.doc.toString()]
// The rendered DOM {api}
//   gutters.snap {view: expr}       [for each .cm-gutters element of view.scrollDOM in DOM order: {cls: className, aria:
//                                   aria-hidden, style: the style attribute, cols: for each column {cls, els: for each
//                                   child [className, style attribute, textContent, for each child node the number of a
//                                   node a marker op drew, or "#text"]}}]
//   gutters.column {view: expr, selector}   [the `els` list (as gutters.snap) of the first element of view.scrollDOM
//                                   matching selector, or null]
//   gutters.rects {view: expr}      [[className, left, right] of each .cm-gutters element's client rectangle]
//   gutters.minHeight {view: expr}  [style.minHeight of each .cm-gutters element]
//   scroll.kids {view: expr}        [the className of each child of view.scrollDOM]
//   margins {view: expr}            [for each function of the view's EditorView.coveredMargins facet, f(view): null or
//                                   {top, bottom, left, right (each present when the result has it), elt: its className}]
//   editor.kids {view: expr}        [the className of each child of view.dom]
//   editor.rect {view: expr}        [{left, right, top, bottom} of view.dom.getBoundingClientRect()]
//   panels.layout {view: expr}      [[className, [[data-p, className] of each child]] of each .cm-panels element inside
//                                   view.dom]
//   panels.rects {view: expr}       [[className, top, bottom] of each .cm-panels element inside view.dom]
//   dialogs.html {view: expr}       [[className, [outerHTML of each child]] of each .cm-panels element inside view.dom]
//   dom.find {view: expr, selector, index?}   [the index-th (default 0) element inside view.dom matching selector, or
//                                   null: the object, for `same`, dom.* and as a parent of dom.stray] {api, identity}
//   dom.text {of: expr}             [of.textContent]
//   dom.attr {of: expr, name}       [of.getAttribute(name)]
//   dom.className {of: expr}        [of.className]
//   dom.connected {of: expr}        [of.isConnected]
//   dom.rect {of: expr}             [{left, right, top, bottom} of of.getBoundingClientRect()]
//   dom.value {of: expr}            [of.value]
// The page {harness}
//   page.container {cls}            [a new <div> of that className appended to document.body]
//   page.layout {of: expr}          [[className, [data-p or className of each child]] of each child of the element]
//   page.input {}                   [a new <input> appended to document.body]
//   dom.focus {of: expr}            [of.focus(); undefined]
//   dom.setClass {of: expr, cls}    [of.className = cls; undefined]
//   dom.style {of: expr, prop, value}   [of.style[prop] = value; undefined]
//   scroll.observe {view: expr}     [an observer of the child list of view.scrollDOM (a MutationObserver): each child
//                                   removed or added from then on is kept, in order]
//   scroll.mutations {of: expr}     [the kept list, then emptied: ["removed" or "added", the child's className] per
//                                   child, in the order the DOM changed]
//   dom.stray {parent: expr, first?}   [a new <i class="stray"> inserted into parent, as its first child when first is
//                                   true, else as its last; the element]
//   page.active {}                  [{el: the focused element: "content" when it is a view's content element, else its
//                                   tagName and "." + className when it has one; sel: [selectionStart, selectionEnd]
//                                   when it is an <input>, else null}]
//   page.errors {log: expr}         [undefined] adds a listener of the window's "error" event that pushes ["error",
//                                   String(event.message)] and prevents the default report
//   page.consoleError {log: expr}   [undefined] replaces console.error with a function that pushes ["console.error",
//                                   String of each argument] (the page is a fresh realm per program)
//   page.listen {log: expr, type}   [undefined] adds a listener of that event type on the window (bubbling) that pushes
//                                   [type, event.defaultPrevented]
//   page.noMicrotask {}             [undefined] sets window.queueMicrotask to undefined (showDialog then queues its
//                                   check with view.win.setTimeout(f, 10))
// Panels {api, callbacks}
//   panel.ctor {name, log: expr, top?: arg, topCell?: expr, noHooks?}   [a PanelConstructor: each call (view) pushes
//                                   ["create", name] and returns a Panel whose dom is a new <div> holding name, with
//                                   attribute data-p name, whose `top` is the value top (a getter returning
//                                   topCell.value at each read when topCell is given; undefined when both are absent),
//                                   and, unless noHooks, the hooks mount: ["mount", name, dom.isConnected,
//                                   dom.className, the parent's className], update(u): ["update", name, u.docChanged,
//                                   dom.isConnected], destroy: ["destroy", name, dom.isConnected]]
//   panel.throwing {message}        [a PanelConstructor that throws new Error(message)]
//   ext.showPanel {ctor: expr | null}   [showPanel.of(ctor)]
//   ext.panels {config?: arg}       [panels(config), or panels() when absent]
//   panelList.make {}               [{field, effect}: a StateField of a constructor array, starting empty, that the
//                                   effect replaces, providing showPanel by showPanel.computeN([field], s =>
//                                   s.field(field)) (the shape of dialog.ts:86)]
//   panelList.ext {of: expr}        [the field, the extension]
//   panelList.effect {of: expr, ctors: [expr]}   [the effect that sets the field's value to a new array of ctors]
//   getPanel {view: expr, ctor: expr}   [null when getPanel(view, ctor) is null, else the data-p of its dom (its
//                                   className when it has none)]
// Dialogs {api, callbacks}
//   showDialog {view: expr, config: arg}   [showDialog(view, config): the object {close, result}]
//   fn.dialogContent {mode, cell?: expr}   [a content function (view, close): stores close in cell.value when cell is
//                                   given, then returns, by mode: "form" a <form class="mine"> holding an <input>;
//                                   "formNoFields" an empty <form class="mine">; "null" null; "twoForms" a <div> holding
//                                   <form class="f1"><input></form><form class="f2"><button>b</button></form>;
//                                   "noForm" a <div class="mine"> holding an <input> and no form; "twoFields" a <form
//                                   class="mine"> holding two <input>s and no button (no implicit submission); "foreign"
//                                   a <form class="mine"> holding an <input> and then an element of namespace "urn:x"
//                                   named x with class "fx" (an Element that is neither HTML nor SVG: no focus method)]
//   cell.call {cell: expr}          [cell.value(), the close callback content received; undefined]
//   dialog.watch {of: expr}         [a watcher of of.result: an object whose state ("pending" or "resolved") and value
//                                   (null, or the className of the resolved form, or its tagName when it has none) the
//                                   promise's reaction sets]
//   dialog.state {of: expr}         [{state, value} of the watcher]
//   dialog.onResult {of: expr, view: expr, log: expr, name, close?, selection?}   [undefined] attaches to of.result a
//                                   handler that pushes [name, the form's className or tagName, or null] and, with
//                                   close true, dispatches {effects: of.close} (with selection {anchor} when given)
//                                   selection.anchor (pos)
//   dialog.shape {of: expr}         [{closeIsEffect: of.close instanceof StateEffect, resultIsPromise: of.result
//                                   instanceof Promise}]
//   dialog.close {of: expr}         [of.close, the effect]
//   getDialog {view: expr, className}   [null when getDialog(view, className) is null, else its dom's className]
// Ops of the combinations run (docs/parity/ferrum-view/oracle/cm6/gutter/gen-combo.ts; Q188: decorations that follow
// the document) {api}
//   ext.blocksField {widgets?, replaces?, bare?, inline?, lines?: [[pos, cls]]}   [a StateField whose first value is
//                                   the set ext.blocks builds from widgets, replaces, bare and inline (the same
//                                   decorations, named and sized the same), plus a line decoration
//                                   Decoration.line({class: cls}).range(pos) for each member of lines, built with
//                                   Decoration.set(ranges, true) (cm6 sorts them); each transaction maps it through its
//                                   changes (value.map(tr.changes), as mirrors/cm6/language/src/fold.ts:105 and :128 keep
//                                   their sets); provided to EditorView.decorations] widgets[*][0], replaces[*][0..1],
//                                   bare[*][0..1], inline[*][0..1], lines[*][0] (pos): in the document of the state the
//                                   field is created in
//   selection.make {ranges: [[anchor, head]], main}   [EditorSelection.create(ranges.map(([a, h]) =>
//                                   EditorSelection.range(a, h)), main), for view.mount's selection and a dispatched
//                                   spec's selection] anchor, head (pos)
import {EditorView, GutterMarker, gutter, gutters, lineNumbers, highlightActiveLineGutter, gutterLineClass,
  gutterWidgetClass, lineNumberMarkers, lineNumberWidgetMarker, Decoration, WidgetType, Direction,
  showPanel, getPanel, panels, showDialog, getDialog, drawSelection, DecorationSet} from "@codemirror/view"
import {EditorState, EditorSelection, Compartment, StateField, StateEffect, RangeSet, RangeValue, Prec} from "@codemirror/state"
import {Language, Program, markRead} from "@harness/program"
import {browserOps} from "@harness/page"

const isExpr = (x: any) => !!x && typeof x == "object" && !Array.isArray(x) && ("$" in x || "op" in x)
/** An `arg`: an expression's value, or the data as it is (read whole). */
const A = (p: Program, x: any) => { if (isExpr(x)) return p.ev(x); markRead(x); return x }
const E = (p: Program, a: any, k: string) => k in a ? p.ev(a[k]) : null
const rect = (r: any) => r ? {left: r.left, right: r.right, top: r.top, bottom: r.bottom} : null
const editorParent = () => document.getElementById("editor")!

export const lang = browserOps(new Language("gutter", ["engine", "case", "variant", "aim", "seed", "note"]))
const o = (name: string, kinds: any[], run: (a: any, p: Program) => any) => lang.op(name, kinds, run)

// ---- markers
let nodeSeq = 0
const nodeNo = (n: any) => (n as HTMLElement)?.dataset?.n !== undefined ? Number((n as HTMLElement).dataset.n) : "#text"
class D extends GutterMarker {
  constructor(readonly id: string, readonly cls: string, readonly log: any[] | null) { super() }
  get elementClass() { return this.cls }
  eq(o: any) { return o.id == this.id && o.cls == this.cls }
  toDOM() { const s = document.createElement("span"); s.textContent = this.id; s.dataset.n = String(++nodeSeq); this.log?.push(["toDOM", this.id, nodeSeq]); return s }
  destroy(dom: Node) { this.log?.push(["destroy", this.id, nodeNo(dom)]) }
}
class I extends GutterMarker {
  constructor(readonly id: string, readonly log: any[] | null) { super() }
  toDOM() { const s = document.createElement("span"); s.textContent = this.id; s.dataset.n = String(++nodeSeq); this.log?.push(["toDOM", this.id, nodeSeq]); return s }
  destroy(dom: Node) { this.log?.push(["destroy", this.id, nodeNo(dom)]) }
}
class C extends GutterMarker {
  constructor(readonly cls: string, readonly log: any[] | null) { super() }
  get elementClass() { return this.cls }
  eq(o: any) { return o.cls == this.cls }
  destroy(dom: Node) { this.log?.push(["destroyC", this.cls]) }
}
class Plain extends GutterMarker {}
class P extends GutterMarker {
  constructor(readonly id: string, readonly log: any[]) { super() }
  eq(o: any) { return o instanceof P && o.id == this.id }
  toDOM(view: EditorView) {
    this.log.push(["toDOM", this.id, !!view.dom.querySelector(".cm-gutters-before"), !!view.dom.querySelector(".cm-gutters-after")])
    const s = document.createElement("span"); s.textContent = this.id; s.dataset.n = String(++nodeSeq); return s
  }
}
class X extends GutterMarker {
  constructor(readonly id: string) { super() }
  toDOM() {
    const s = document.createElement("span"); s.textContent = this.id; s.dataset.n = String(++nodeSeq)
    s.addEventListener("mousedown", e => { if (e.target == s) s.remove() })
    return s
  }
}
class Side0 extends RangeValue {
  constructor(readonly id: string) { super() }
}
Side0.prototype.startSide = Side0.prototype.endSide = 0
Side0.prototype.point = true
const nameOf = (m: any) => m instanceof C ? m.cls : m.id ?? m.elementClass ?? null

o("cell.make", ["harness"], (a, p) => ({value: A(p, a.value)}))
o("cell.set", ["harness"], (a, p) => { p.ev(a.cell).value = A(p, a.value); return undefined })
o("log.take", ["harness"], (a, p) => { const l = p.ev(a.of), c = l.slice(); l.length = 0; return c })
o("obj.inherit", ["harness"], (a, p) => Object.create(A(p, a.proto)))
o("lines", ["harness"], a => { const t = a.text ?? "line "; return Array.from({length: a.count}, (_, i) => t + (i + 1)).join("\n") })

o("marker.dom", ["api", "callbacks"], (a, p) => new D(a.id, a.cls ?? "", E(p, a, "log")))
o("marker.identity", ["api", "callbacks"], (a, p) => new I(a.id, E(p, a, "log")))
o("marker.class", ["api", "callbacks"], (a, p) => new C(a.cls, E(p, a, "log")))
o("marker.plain", ["api"], () => new Plain)
o("marker.detaching", ["api", "callbacks"], a => new X(a.id))
o("marker.attached", ["api", "callbacks"], (a, p) => new P(a.id, p.ev(a.log)))
o("range.side0", ["api"], a => new Side0(a.id))
o("marker.props", ["api"], (a, p) => { const m = p.ev(a.of); return {elementClass: m.elementClass, hasToDOM: !!m.toDOM, mapMode: m.mapMode, startSide: m.startSide, endSide: m.endSide, point: m.point} })
o("marker.eq", ["api", "callbacks"], (a, p) => p.ev(a.a).eq(p.ev(a.b)))
o("marker.compare", ["internal", "callbacks"], (a, p) => p.ev(a.a).compare(p.ev(a.b)))
o("marker.destroy", ["api"], (a, p) => p.ev(a.of).destroy(document.createTextNode("")))
const posOf = (p: Program, x: any) => typeof x == "number" ? x : p.ev(x)
const ranges = (p: Program, of: any[]) => of.map((r: any[]) => r.length == 2 ? p.ev(r[1]).range(posOf(p, r[0])) : p.ev(r[2]).range(posOf(p, r[0]), posOf(p, r[1])))
o("markers.set", ["api"], (a, p) => RangeSet.of(ranges(p, a.of), true))
const iter = (s: RangeSet<any>) => { const out: any[] = []; for (const c = s.iter(); c.value; c.next()) out.push([c.from, c.to, nameOf(c.value)]); return out }
o("markers.iter", ["api"], (a, p) => iter(p.ev(a.of)))
o("markerField.make", ["api"], (a, p) => {
  const init = p.ev(a.init), effect = StateEffect.define<RangeSet<GutterMarker>>()
  const field = StateField.define<RangeSet<GutterMarker>>({create: () => init,
    update: (v, tr) => { for (const e of tr.effects) if (e.is(effect)) v = e.value; return v.map(tr.changes) }})
  return {field, effect}
})
o("markerField.ext", ["api"], (a, p) => p.ev(a.of).field)
o("markerField.effect", ["api"], (a, p) => p.ev(a.of).effect.of(p.ev(a.set)))
o("markerField.value", ["api"], (a, p) => iter(p.ev(a.view).state.field(p.ev(a.of).field)))

// ---- gutter configuration callbacks
o("fn.markers", ["api", "callbacks"], (a, p) => {
  if ("field" in a) { const f = p.ev(a.field).field; return (view: EditorView) => view.state.field(f) }
  const v = "sets" in a ? a.sets.map((x: any) => p.ev(x)) : p.ev(a.set)
  return () => v
})
o("fn.lineMarker", ["api", "callbacks"], (a, p) => {
  const log = E(p, a, "log"), mlog = E(p, a, "markerLog"), marker = E(p, a, "marker"), nullAt: number[] = a.nullAt ?? [], result = a.result
  markRead(nullAt)
  return (view: EditorView, line: any, others: readonly GutterMarker[]) => {
    log?.push(["lineMarker", ...p.passed("fn.lineMarker", [line.from, line.to]), line.top, line.height, others.map(nameOf)])
    if (result == "none" || nullAt.includes(line.from)) return null
    if (result == "same") return marker
    return new D("L" + view.state.doc.lineAt(line.from).number, "", mlog)
  }
})
o("fn.widgetMarker", ["api", "callbacks"], (a, p) => {
  const log = E(p, a, "log"), mlog = E(p, a, "markerLog"), nullFor: string[] = a.nullFor ?? []
  markRead(nullFor)
  return (view: EditorView, w: any, b: any) => {
    log?.push(["widgetMarker", w.name, ...p.passed("fn.widgetMarker", [b.from, b.to]), b.top, b.height, Array.isArray(b.type) ? "composite" : b.type])
    return nullFor.includes(w.name) ? null : new D("wm-" + w.name, "", mlog)
  }
})
o("fn.widgetClass", ["api", "callbacks"], (a, p) => {
  const only: string[] | null = a.for ?? null, cls = a.cls
  markRead(only)
  return (view: EditorView, w: any) => !only || only.includes(w.name) ? new C(cls, null) : null
})
o("fn.widgetDom", ["api", "callbacks"], (a, p) => {
  const only: string[] | null = a.for ?? null, id = a.id, mlog = E(p, a, "markerLog")
  markRead(only)
  return (view: EditorView, w: any) => !only || only.includes(w.name) ? new D(id, "", mlog) : null
})
o("fn.lineMarkerChange", ["api", "callbacks"], (a, p) => {
  const log = E(p, a, "log"), answer = a.answer
  return (u: any) => { log?.push(["lineMarkerChange", u.docChanged, u.selectionSet]); return answer == "selectionSet" ? u.selectionSet : answer }
})
o("fn.initialSpacer", ["api", "callbacks"], (a, p) => { const m = p.ev(a.marker); return () => m })
o("fn.updateSpacer", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), mlog = E(p, a, "markerLog"), prefix = a.prefix
  let k = 0
  const equal = !!a.equal
  return (s: any, u: any) => {
    log.push(["updateSpacer", nameOf(s), u.docChanged])
    return !u.docChanged ? s : equal ? new D(s.id, s.cls, mlog) : new D(prefix + (++k), "", mlog)
  }
})
o("fn.gutterHandler", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, returns = a.returns
  return (view: EditorView, line: any, event: Event) => { log.push([name, ...p.passed("fn.gutterHandler", [line.from, line.to]), event.type]); return returns }
})
o("fn.throwing", ["api", "callbacks"], a => { const m = a.message; return () => { throw new Error(m) } })
o("fn.formatNumber", ["api", "callbacks"], a => {
  if (a.style == "lines") return (n: number, s: EditorState) => "#" + n + "/" + s.doc.lines
  if (a.style == "prefix") { const pre = a.prefix; return (n: number) => pre + n }
  throw new Error("fn.formatNumber: unknown style " + a.style)
})

// ---- extensions
class Blk extends WidgetType {
  constructor(readonly name: string, readonly h: number) { super() }
  eq(o: Blk) { return o.name == this.name }
  toDOM() { const d = document.createElement("div"); d.style.height = this.h + "px"; d.textContent = this.name; return d }
  get estimatedHeight() { return this.h }
}
o("ext.gutter", ["api"], (a, p) => gutter(A(p, a.config)))
o("ext.gutters", ["api"], (a, p) => "config" in a ? gutters(A(p, a.config)) : gutters())
o("ext.lineNumbers", ["api"], (a, p) => "config" in a ? lineNumbers(A(p, a.config)) : lineNumbers())
o("ext.highlightActiveLineGutter", ["api"], () => highlightActiveLineGutter())
o("ext.gutterLineClass", ["api"], (a, p) => gutterLineClass.of(p.ev(a.set)))
o("ext.gutterWidgetClass", ["api"], (a, p) => gutterWidgetClass.of(p.ev(a.fn)))
o("ext.lineNumberMarkers", ["api"], (a, p) => lineNumberMarkers.of(p.ev(a.set)))
o("ext.lineNumberWidgetMarker", ["api"], (a, p) => lineNumberWidgetMarker.of(p.ev(a.fn)))
const blockRanges = (a: any) => {
  const rs: any[] = []
  for (const [pos, name, h, side] of a.widgets ?? []) rs.push(Decoration.widget({widget: new Blk(name, h), block: true, side}).range(pos))
  for (const [from, to, name, h] of a.replaces ?? []) rs.push(Decoration.replace({widget: new Blk(name, h), block: true}).range(from, to))
  for (const [from, to] of a.bare ?? []) rs.push(Decoration.replace({block: true}).range(from, to))
  for (const [from, to] of a.inline ?? []) rs.push(Decoration.replace({}).range(from, to))
  return rs
}
o("ext.blocks", ["api"], a => EditorView.decorations.of(Decoration.set(blockRanges(a), true)))
o("ext.blocksField", ["api"], a => {
  const rs = blockRanges(a)
  for (const [pos, cls] of a.lines ?? []) rs.push(Decoration.line({class: cls}).range(pos))
  const set = Decoration.set(rs, true)
  return StateField.define<DecorationSet>({create: () => set, update: (v, tr) => v.map(tr.changes), provide: f => EditorView.decorations.from(f)})
})
o("selection.make", ["api"], a => EditorSelection.create(a.ranges.map(([x, y]: number[]) => EditorSelection.range(x, y)), a.main))
o("ext.lineWrapping", ["api"], () => EditorView.lineWrapping)
o("ext.drawSelection", ["api"], () => drawSelection())
o("ext.theme", ["api"], a => { markRead(a.spec); return "dark" in a ? EditorView.theme(a.spec, {dark: a.dark}) : EditorView.theme(a.spec) })
o("ext.lineSeparator", ["api"], a => EditorState.lineSeparator.of(a.sep))
o("ext.contentAttributes", ["api"], a => { markRead(a.attrs); return EditorView.contentAttributes.of(a.attrs) })
o("ext.editorAttributes", ["api"], a => { markRead(a.attrs); return EditorView.editorAttributes.of(a.attrs) })
o("ext.multipleSelections", ["api"], () => EditorState.allowMultipleSelections.of(true))
o("ext.phrases", ["api"], a => { markRead(a.phrases); return EditorState.phrases.of(a.phrases) })
o("ext.prec", ["api"], (a, p) => (Prec as any)[a.level](A(p, a.ext)))
o("ext.exceptionSink", ["api", "callbacks"], (a, p) => { const log = p.ev(a.log); return EditorView.exceptionSink.of((e: any) => log.push(["sink", e?.constructor?.name, e?.name, String(e?.message)])) })
o("ext.txLog", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log)
  return EditorView.updateListener.of(u => { for (const tr of u.transactions) log.push(["tx", tr.effects.map(e => e.is(StateEffect.appendConfig) ? "appendConfig" : e.is(StateEffect.reconfigure) ? "reconfigure" : "effect"), !!tr.selection]) })
})
o("ext.updateFlags", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log)
  return EditorView.updateListener.of(u => { log.push(["update", u.docChanged, u.heightChanged, u.viewportChanged, u.geometryChanged]) })
})
o("compartment.make", ["api"], () => new Compartment)
o("compartment.of", ["api"], (a, p) => p.ev(a.comp).of(A(p, a.ext)))
o("effect.reconfigure", ["api"], (a, p) => p.ev(a.comp).reconfigure(A(p, a.ext)))
o("effect.reconfigureAll", ["api"], (a, p) => StateEffect.reconfigure.of(A(p, a.ext)))
o("effect.appendConfig", ["api"], (a, p) => StateEffect.appendConfig.of(A(p, a.ext)))
o("effect.unit", ["api"], () => StateEffect.define<null>().of(null))
o("effect.carry", ["api"], (a, p) => StateEffect.define<any>().of(p.ev(a.value)))
o("effect.value", ["api"], (a, p) => p.ev(a.of).value)
o("state.create", ["api"], (a, p) => EditorState.create({doc: A(p, a.doc), extensions: a.extensions.map((x: any) => A(p, x))}))

// ---- views
o("view.mount", ["api"], (a, p) => {
  let selection: any = undefined
  if ("selection" in a) {
    const s = a.selection
    selection = "cursors" in s ? EditorSelection.create(s.cursors.map((c: number) => EditorSelection.cursor(c)), s.main) : A(p, s)
  }
  const state = EditorState.create({doc: A(p, a.doc), extensions: a.extensions.map((x: any) => A(p, x)), selection})
  return new EditorView({state, parent: editorParent()})
})
o("view.dispatch", ["api"], (a, p) => { p.ev(a.view).dispatch(A(p, a.spec)); return undefined })
o("view.destroy", ["api"], (a, p) => { p.ev(a.view).destroy(); return undefined })
o("view.focus", ["api"], (a, p) => { p.ev(a.view).focus(); return undefined })
o("view.scrollTop", ["api"], (a, p) => { p.ev(a.view).scrollDOM.scrollTop = a.top; return undefined })
o("view.requestMeasure", ["api"], (a, p) => { p.ev(a.view).requestMeasure(); return undefined })
o("view.element", ["api", "identity"], (a, p) => p.ev(a.view).dom)
o("view.viewport", ["api"], (a, p) => { const v = p.ev(a.view).viewport; return [v.from, v.to] })
o("view.lineBlocks", ["api"], (a, p) => p.ev(a.view).viewportLineBlocks.map((b: any) =>
  [b.from, b.to, b.top, b.height, Array.isArray(b.type) ? b.type.map((x: any) => [x.from, x.to, x.type, x.top, x.height]) : b.type]))
o("view.contentHeight", ["api"], (a, p) => p.ev(a.view).contentHeight)
o("view.documentTop", ["api"], (a, p) => p.ev(a.view).documentTop)
o("view.textDirection", ["api"], (a, p) => Direction[p.ev(a.view).textDirection])
o("view.scale", ["api"], (a, p) => { const v: EditorView = p.ev(a.view); return [v.scaleX, v.scaleY] })
o("view.themeClasses", ["api"], (a, p) => p.ev(a.view).themeClasses)
o("view.lineClasses", ["api"], (a, p) => { const out: any[] = []; for (const s of p.ev(a.view).state.facet(gutterLineClass)) for (const c = s.iter(); c.value; c.next()) out.push([c.from, c.to, c.value.elementClass]); return out })
o("view.doc", ["api"], (a, p) => p.ev(a.view).state.doc.toString())

// ---- the rendered DOM
const els = (col: Element) => Array.from(col.children).map(e => [e.className, e.getAttribute("style"), e.textContent, Array.from(e.childNodes).map(nodeNo)])
o("gutters.snap", ["api"], (a, p) => Array.from((p.ev(a.view) as EditorView).scrollDOM.querySelectorAll(".cm-gutters")).map(g => ({
  cls: g.className, aria: g.getAttribute("aria-hidden"), style: g.getAttribute("style"),
  cols: Array.from(g.children).map(c => ({cls: c.className, els: els(c)}))})))
o("gutters.column", ["api"], (a, p) => { const c = (p.ev(a.view) as EditorView).scrollDOM.querySelector(a.selector); return c ? els(c) : null })
o("gutters.rects", ["api"], (a, p) => Array.from((p.ev(a.view) as EditorView).scrollDOM.querySelectorAll(".cm-gutters")).map(g => { const r = g.getBoundingClientRect(); return [g.className, r.left, r.right] }))
o("gutters.minHeight", ["api"], (a, p) => Array.from((p.ev(a.view) as EditorView).scrollDOM.querySelectorAll(".cm-gutters")).map(g => (g as HTMLElement).style.minHeight))
o("scroll.kids", ["api"], (a, p) => Array.from((p.ev(a.view) as EditorView).scrollDOM.children).map(c => c.className))
o("margins", ["api"], (a, p) => { const v: EditorView = p.ev(a.view); return v.state.facet(EditorView.coveredMargins).map(f => { const m: any = f(v); return m ? {...m, elt: (m.elt as HTMLElement).className} : m }) })
o("editor.rect", ["api"], (a, p) => rect((p.ev(a.view) as EditorView).dom.getBoundingClientRect()))
o("editor.kids", ["api"], (a, p) => Array.from((p.ev(a.view) as EditorView).dom.children).map(c => c.className))
o("panels.layout", ["api"], (a, p) => Array.from((p.ev(a.view) as EditorView).dom.querySelectorAll(".cm-panels")).map(g =>
  [g.className, Array.from(g.children).map(c => [(c as HTMLElement).dataset.p ?? null, c.className])]))
o("panels.rects", ["api"], (a, p) => Array.from((p.ev(a.view) as EditorView).dom.querySelectorAll(".cm-panels")).map(g => { const r = g.getBoundingClientRect(); return [g.className, r.top, r.bottom] }))
o("dialogs.html", ["api"], (a, p) => Array.from((p.ev(a.view) as EditorView).dom.querySelectorAll(".cm-panels")).map(g =>
  [g.className, Array.from(g.children).map(c => c.outerHTML)]))
o("dom.find", ["api", "identity"], (a, p) => (p.ev(a.view) as EditorView).dom.querySelectorAll(a.selector)[a.index ?? 0] ?? null)
o("dom.text", ["api"], (a, p) => p.ev(a.of).textContent)
o("dom.attr", ["api"], (a, p) => p.ev(a.of).getAttribute(a.name))
o("dom.className", ["api"], (a, p) => p.ev(a.of).className)
o("dom.connected", ["api"], (a, p) => p.ev(a.of).isConnected)
o("dom.rect", ["api"], (a, p) => rect(p.ev(a.of).getBoundingClientRect()))
o("dom.value", ["api"], (a, p) => p.ev(a.of).value)

// ---- the page
o("page.container", ["harness"], a => { const d = document.createElement("div"); d.className = a.cls; document.body.appendChild(d); return d })
o("page.layout", ["harness"], (a, p) => Array.from((p.ev(a.of) as Element).children).map(c => [c.className, Array.from(c.children).map(x => (x as HTMLElement).dataset.p ?? x.className)]))
o("page.input", ["harness"], () => { const i = document.createElement("input"); document.body.appendChild(i); return i })
o("dom.focus", ["harness"], (a, p) => { p.ev(a.of).focus(); return undefined })
o("dom.setClass", ["harness"], (a, p) => { p.ev(a.of).className = a.cls; return undefined })
o("dom.style", ["harness"], (a, p) => { p.ev(a.of).style[a.prop] = a.value; return undefined })
o("scroll.observe", ["harness"], (a, p) => {
  const kept: any[] = []
  const keep = (rs: MutationRecord[]) => { for (const r of rs) {
    for (const n of Array.from(r.removedNodes)) kept.push(["removed", (n as HTMLElement).className ?? null])
    for (const n of Array.from(r.addedNodes)) kept.push(["added", (n as HTMLElement).className ?? null])
  } }
  const mo = new MutationObserver(keep)
  mo.observe((p.ev(a.view) as EditorView).scrollDOM, {childList: true})
  return {mo, kept, keep}
})
o("scroll.mutations", ["harness"], (a, p) => { const o = p.ev(a.of); o.keep(o.mo.takeRecords()); return o.kept.splice(0) })
o("dom.stray", ["harness"], (a, p) => { const par = p.ev(a.parent), e = document.createElement("i"); e.className = "stray"; if (a.first) par.insertBefore(e, par.firstChild); else par.appendChild(e); return e })
o("page.active", ["harness"], () => {
  const el = document.activeElement as HTMLElement | null
  const name = !el ? null : el.classList.contains("cm-content") ? "content" : el.tagName + (el.className ? "." + el.className : "")
  return {el: name, sel: el instanceof HTMLInputElement ? [el.selectionStart, el.selectionEnd] : null}
})
o("page.errors", ["harness"], (a, p) => { const log = p.ev(a.log); window.addEventListener("error", e => { log.push(["error", String(e.message)]); e.preventDefault() }); return undefined })
o("page.consoleError", ["harness"], (a, p) => { const log = p.ev(a.log); console.error = (...xs: any[]) => { log.push(["console.error", ...xs.map(x => String(x))]) }; return undefined })
o("page.listen", ["harness"], (a, p) => { const log = p.ev(a.log), type = a.type; window.addEventListener(type, e => { log.push([type, e.defaultPrevented]) }); return undefined })
o("page.noMicrotask", ["harness"], () => { (window as any).queueMicrotask = undefined; return undefined })

// ---- panels
o("panel.ctor", ["api", "callbacks"], (a, p) => {
  const name = a.name, log = p.ev(a.log), cell = E(p, a, "topCell"), top = "top" in a ? A(p, a.top) : undefined, noHooks = !!a.noHooks
  return (view: EditorView) => {
    const dom = document.createElement("div")
    dom.textContent = name
    dom.dataset.p = name
    log.push(["create", name])
    const panel: any = {dom}
    if (cell) Object.defineProperty(panel, "top", {get: () => cell.value, enumerable: true})
    else if (top !== undefined) panel.top = top
    if (!noHooks) {
      panel.mount = () => log.push(["mount", name, dom.isConnected, dom.className, (dom.parentNode as HTMLElement | null)?.className ?? null])
      panel.update = (u: any) => log.push(["update", name, u.docChanged, dom.isConnected])
      panel.destroy = () => log.push(["destroy", name, dom.isConnected])
    }
    return panel
  }
})
o("panel.throwing", ["api", "callbacks"], a => { const m = a.message; return () => { throw new Error(m) } })
o("ext.showPanel", ["api"], (a, p) => showPanel.of(a.ctor === null ? null : p.ev(a.ctor)))
o("ext.panels", ["api"], (a, p) => "config" in a ? panels(A(p, a.config)) : panels())
o("panelList.make", ["api"], () => {
  const effect = StateEffect.define<any[]>()
  const field = StateField.define<any[]>({create: () => [], update: (v, tr) => { for (const e of tr.effects) if (e.is(effect)) v = e.value; return v },
    provide: f => showPanel.computeN([f], s => s.field(f))})
  return {field, effect}
})
o("panelList.ext", ["api"], (a, p) => p.ev(a.of).field)
o("panelList.effect", ["api"], (a, p) => p.ev(a.of).effect.of(a.ctors.map((x: any) => p.ev(x))))
o("getPanel", ["api"], (a, p) => { const r = getPanel(p.ev(a.view), p.ev(a.ctor)); return r ? (r.dom.dataset.p ?? r.dom.className) : null })

// ---- dialogs
o("showDialog", ["api"], (a, p) => showDialog(p.ev(a.view), A(p, a.config)))
o("fn.dialogContent", ["api", "callbacks"], (a, p) => {
  const mode = a.mode, cell = E(p, a, "cell")
  return (view: EditorView, close: () => void) => {
    if (cell) cell.value = close
    if (mode == "null") return null
    if (mode == "noForm") { const d = document.createElement("div"); d.className = "mine"; d.appendChild(document.createElement("input")); return d }
    if (mode == "twoFields") { const f = document.createElement("form"); f.className = "mine"; f.append(document.createElement("input"), document.createElement("input")); return f }
    if (mode == "foreign") {
      const f = document.createElement("form"), x = document.createElementNS("urn:x", "x"); f.className = "mine"; x.setAttribute("class", "fx")
      f.append(document.createElement("input"), x); return f
    }
    if (mode == "twoForms") { const d = document.createElement("div"); d.innerHTML = "<form class=\"f1\"><input></form><form class=\"f2\"><button>b</button></form>"; return d }
    const f = document.createElement("form"); f.className = "mine"
    if (mode == "form") f.appendChild(document.createElement("input"))
    else if (mode != "formNoFields") throw new Error("fn.dialogContent: unknown mode " + mode)
    return f
  }
})
o("cell.call", ["api"], (a, p) => { p.ev(a.cell).value(); return undefined })
const formName = (x: any) => x === null ? null : (x.className || x.tagName)
o("dialog.watch", ["api"], (a, p) => { const w: any = {state: "pending", value: null}; p.ev(a.of).result.then((x: any) => { w.state = "resolved"; w.value = formName(x) }); return w })
o("dialog.state", ["api"], (a, p) => { const w = p.ev(a.of); return {state: w.state, value: w.value} })
o("dialog.onResult", ["api", "callbacks"], (a, p) => {
  const d = p.ev(a.of), view: EditorView = p.ev(a.view), log = p.ev(a.log), name = a.name, close = !!a.close, sel = "selection" in a ? A(p, a.selection) : null
  d.result.then((x: any) => { log.push([name, formName(x)]); if (close) view.dispatch(sel ? {effects: d.close, selection: sel} : {effects: d.close}) })
  return undefined
})
o("dialog.shape", ["api"], (a, p) => { const d = p.ev(a.of); return {closeIsEffect: d.close instanceof StateEffect, resultIsPromise: d.result instanceof Promise} })
o("dialog.close", ["api"], (a, p) => p.ev(a.of).close)
o("getDialog", ["api"], (a, p) => { const r = getDialog(p.ev(a.view), a.className); return r ? r.dom.className : null })

export const run = lang.run
