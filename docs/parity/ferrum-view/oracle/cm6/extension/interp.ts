// Fixture interpreter for chunk `extension` (ferrum-view): extension.ts (the facets it declares, ScrollTarget and the
// scrollIntoView effect, logException, ViewPlugin, PluginInstance, getIsolatedRanges and resolveIsolates,
// getCoveredMargins, ChangedRange, ViewUpdate), keymap.ts (keymap, runScopeHandlers and through them buildKeymap,
// normalizeKeyName, modifiers, runHandlers, the stored prefix, w3c-keyname's keyName) and browser.ts (the platform
// flags). Every fixture of docs/parity/ferrum-view/fixtures/extension.jsonl stores the `input` this module ran;
// `run(input)` returns the output written beside it. The chunk runs in the page of tools/cm6/browser.ts
// (oracle/cm6/order.json `engines`): the generator is docs/parity/ferrum-view/oracle/cm6/extension/gen.ts.
//
// An input is a program or a bare expression of the language of tools/cm6/program.ts (its header: steps, variables,
// `if`, `out`, the language's ops, kinds, ops between steps). The chunk has no setup keys. The top-level key
// `platform` ("linux", "mac", "windows"; tools/cm6/page.ts) chooses the page: the keymap's results turn on it
// (browser.ts, keymap.ts:79 currentPlatform). A program mounts its views with `view.create` (on the page's
// <div id="editor"> when `parent` is true) and moves the runner's clock with `clock.advance`: a view measures only
// when the clock moves (one animation frame every 16 ms of the clock), and the stored key prefix is cleared by a timer
// of that clock (keymap.ts:180). A frame callback that throws ends `clock.advance` with that exception, so a program
// wraps such an advance in `capture`.
// Descriptive keys that no op reads: `engine` (the page's stamp, tools/cm6/browser.ts `stamp`), `case` (the case's
// name in the generator), `variant` (the text class or the platform of the case), `seed`, `note`.
//
// Arguments. An argument written `arg` is an <expr> (evaluated) or data (used as it is, read whole); one written
// `expr` is always an expression; every other argument is data. A transaction spec given as data reaches cm6 as it is
// (`changes`, `selection` as {anchor, head?}); one built with `record` holds evaluated members (an effect).
// Logs. A log is an array the program makes (`list` {of: []}); the callbacks the ops below build push one entry per
// call to it, an array whose first member is the `name` the program gave the callback: like a `label`, a word that
// says which callback ran and shows nothing about cm6. The other members are what cm6 passed or what the callback read.
// `copy` (tools/cm6/program.ts) takes a snapshot of a log; `array.push` with a `label` marks a point in it.
// An error value in a log or a result is written {error: <constructor name>, message}; any other thrown or passed
// value as it is.
// Positions. (pos) marks an argument or result that is a position, an offset or a length in UTF-16 code units passing
// between the program and cm6, callback arguments and recorded values included; each has its row in
// docs/parity/ferrum-view/raw/extension-positions.jsonl, which names the text it is measured on. Pixels (margins,
// rectangles), counts, flags, key codes, plugin ids, directions and precedence levels are not positions.
//
// Ops of the chunk (result in brackets; kinds in braces).
// The language's browser ops (tools/cm6/page.ts, registered by browserOps): clock.advance {ms} {harness};
//   input.key (between) {harness}, used for the editor's own keydown handler: {key, code?, keyCode?, text?, modifiers?}
//   where keyCode is the event's keyCode (tools/cm6/browser.ts `perform` passes it as windowsVirtualKeyCode and
//   nativeVirtualKeyCode); input.text, input.compose, input.mouse (between) {harness}: registered, not used.
// Values the program builds {harness}
//   error.make {message}            [new Error(message)]
//   fn.const {value: arg}           [a function returning value, whatever it is called with]
//   repeat {text, count}            [text.repeat(count)]
// The page {harness, callbacks}
//   page.capture {log: expr, what, returns?: arg}   [undefined] what "onerror": window.onerror becomes a function
//                                   that pushes ["onerror", message, source, lineno, colno, error] (each argument as
//                                   received, the error as an error value) and returns `returns` (true when absent);
//                                   "onerror-null": window.onerror = null; "console.error": console.error becomes a
//                                   function that pushes ["console.error", ...its arguments]; "console.warn" (added by
//                                   the S4 matcher): the same for console.warn. The page is a fresh realm
//                                   per program, so nothing is restored
//   page.keyLog {log: expr}         [undefined] a keydown listener on window (bubbling, after the editor's) that pushes
//                                   ["keydown", event.key, event.defaultPrevented]
//   page.editorPos {top, left}      [undefined] moves <div id="editor"> to top, left (px)
//   page.window {}                  [[innerWidth, innerHeight]]
// Errors
//   ext.exceptionSink {log: expr, name?}   [EditorView.exceptionSink.of(f)] {api, callbacks}: f(e) pushes
//                                   [name ("sink" when absent), e as an error value]
//   logException {state: expr, exception: arg, context?: arg}   [logException(state, exception) or with context;
//                                   undefined] {api}
// Commands and keymaps
//   cmd {log: expr, name, returns?: arg, throws?}   [a Command f(view, ...rest)] {callbacks}: pushes [name], or
//                                   [name, "+args", rest.length] when it receives more than the view, and
//                                   [name, "noview"] when its first argument is not an EditorView; then throws
//                                   new Error(name) when throws is true, else returns `returns` (true when absent)
//   anyFn {log: expr, name, returns?: arg}   [f(view, event) for a binding's `any`] {callbacks}: pushes [name,
//                                   event.key, view instanceof EditorView] and returns `returns` (false when absent)
//   keymap.binding {key?, mac?, win?, linux?, scope?, preventDefault?, stopPropagation?, run?: expr, shift?: expr,
//                                   any?: expr}   [a KeyBinding object holding exactly the fields given] {harness}
//   keymap.of {of: expr}            [keymap.of(value)] {api}: value is the binding array itself (built with `list`)
//   keymap.run {view: expr, key, keyCode, mods?, scope?}   [{handled, stopped}] {api}: runScopeHandlers(view, e, scope
//                                   ("editor" when absent)) with e a plain object {key, keyCode, altKey, ctrlKey,
//                                   metaKey, shiftKey} (the letters a, c, m, s of mods) whose stopPropagation() counts
//                                   its calls: handled the returned boolean, stopped the count. A throw propagates
// Plugins
//   plugin.define {log: expr, name, create?, update?, destroy?, docViewUpdate?, reads?: expr, show?: [field],
//                                   keep?: expr, fromClass?, provide?, decorations?}   [a ViewPlugin, itself an
//                                   extension] {api, callbacks}. create(view, arg) pushes [name, "create", arg]
//                                   (create "throw": then throws new Error("create " + name)); with reads it then
//                                   pushes [name, "reads", view.plugin(reads) shown as by view.plugin]; it returns a
//                                   value {n: 0} with the methods below. update (absent or "log"): update(u) adds 1 to
//                                   n, pushes [name, "update"] or, with show, [name, "update", the fields of u as by
//                                   viewUpdate.fields]; with keep, pushes u to that array; with reads it then pushes
//                                   [name, "reads", ...] as create does; update "readSelf": update(u) adds 1 to n and
//                                   pushes [name, "update", view.plugin(the plugin itself) === this]; "throw": adds 1
//                                   to n, pushes [name, "update"] and throws new Error("update " + name); "none": the
//                                   value has no update method. destroy "log": destroy() pushes [name, "destroy"];
//                                   "throw": pushes and throws new Error("destroy " + name); absent: no destroy method.
//                                   docViewUpdate "log": docViewUpdate(view) pushes [name, "docViewUpdate",
//                                   view.state.doc.length (pos)]; "throw": throws new Error("docViewUpdate " + name);
//                                   absent: no such method. fromClass true: the plugin is ViewPlugin.fromClass of a
//                                   class whose constructor(view, arg) does what create does, else ViewPlugin.define.
//                                   provide (a string): the spec's provide(plugin) pushes [name, "provide"], keeps
//                                   plugin (plugin.provided) and returns EditorView.editorAttributes.of({"data-provided":
//                                   provide}). decorations [[from (pos), to (pos), class]]: the value holds
//                                   Decoration.set of those marks and the spec's decorations is value => that set
//   plugin.provided {of: expr}      [the plugin the spec's provide received] {harness, identity}
//   plugin.of {plugin: expr, arg: arg}   [plugin.of(arg)] {api}
//   plugin.extension {plugin: expr} [plugin.extension] {api}
//   plugin.idDelta {a: expr, b: expr}   [b.id - a.id] {internal}
//   view.plugin {view: expr, plugin: expr}   [null when view.plugin(plugin) is null, else {n} of the value] {api}
//   view.pluginValue {view: expr, plugin: expr}   [view.plugin(plugin), the value itself] {api, identity}
//   state.viewPlugins {of: expr, plugins: [expr]}   [for each source of of.facet(viewPlugin) (extension.ts:128, not
//                                   exported): [the index of its plugin among plugins (-1 when none), its arg]]
//                                   {internal}
//   state.viewPluginFacet {of: expr}   [of.facet(viewPlugin), the array] {internal, identity}
//   decorations.callLast {view: expr}   [{sameAsNone, marks}: the last value of view.state.facet(EditorView.decorations)
//                                   called with the view; sameAsNone its result === Decoration.none, marks [from
//                                   (pos), to (pos), spec.class] of each range] {api, identity}
//   view.domAttr {view: expr, name} [view.dom.getAttribute(name)] {api}
// ViewUpdate
//   Fields of a ViewUpdate u (the `show` of plugin.define, ext.updateListener and viewUpdate.fields): "flags" u.flags
//   (internal), "empty" u.empty (internal), "tr" u.transactions.length, "docChanged", "selectionSet",
//   "viewportChanged", "viewportMoved", "heightChanged", "geometryChanged", "focusChanged", "isViewState"
//   u.state === u.view.state, "startIsOld" u.startState !== u.state, "changes" u.changes.toJSON() (pos: every length
//   and the inserted text), "changedRanges" [fromA, toA, fromB, toB] (pos, each) of u.changedRanges (internal),
//   "startDoc" u.startState.doc.toString(), "doc" u.state.doc.toString()
//   ext.updateListener {log: expr, name, show?: [field], throws?, keep?: expr}   [EditorView.updateListener.of(f)]
//                                   {api, callbacks, internal}: f(u) pushes [name] or, with show, [name, the fields];
//                                   with keep pushes u to that array; throws "always", "withTransactions" or
//                                   "withoutTransactions": then throws new Error("boom " + name) on every call, on
//                                   those with u.transactions.length > 0, or on those with none
//   viewUpdate.create {startState: expr, state: expr, trs: [expr]}   [ViewUpdate.create(v, state, trs) with v an
//                                   object {state: startState} standing for the view: the constructor reads view.state
//                                   only] {internal}
//   viewUpdate.setFlags {of: expr, flags}   [undefined] u.flags = flags {internal}
//   viewUpdate.fields {of: expr, show: [field]}   [the fields] {api, internal}
//   update.view {of: expr}          [u.view] {api}
//   update.state {of: expr}         [u.state] {api}
//   update.startState {of: expr}    [u.startState] {api}
//   update.changedRangeObjects {of: expr}   [u.changedRanges, the ChangedRange objects] {internal}
// ChangedRange (index.ts __test, @internal) {internal}
//   changedRange.list {of: [[fromA, toA, fromB, toB]]}   [the ChangedRange objects] (pos, each)
//   changedRange.fields {of: expr}  [[fromA, toA, fromB, toB] of a ChangedRange, or of each of an array] (pos, each)
//   changedRange.join {a: expr, b: expr}   [a.join(b)]
//   changedRange.addToSet {range: expr, set: expr}   [range.addToSet(set), the array returned]
//   changedRange.extendWithRanges {diff: expr, ranges}   [ChangedRange.extendWithRanges(diff, ranges), the array
//                                   returned] ranges: flat [fromB, toB, ...] (pos, each)
// ScrollTarget and scrollIntoView
//   scrollTarget.make {range?: [anchor, head], cursor?: [pos, assoc?], y, x, yMargin, xMargin, isSnapshot?}
//                                   [new ScrollTarget(EditorSelection.range(anchor, head) or EditorSelection.cursor(pos,
//                                   assoc), y, x, yMargin, xMargin) or with isSnapshot] anchor, head, pos (pos)
//                                   {internal}
//   scrollTarget.fields {of: expr}  [{from, to, anchor, head (pos, each), assoc, y, x, yMargin, xMargin, isSnapshot}]
//                                   {internal}
//   scrollTarget.map {of: expr, changes, length}   [of.map(ChangeSet.of(changes, length))] changes: from, to (pos),
//                                   each insert's length; length (pos) {internal}
//   scrollTarget.clip {of: expr, state: expr}   [of.clip(state)] {internal}
//   effect.scrollIntoView {pos?: arg, range?: [anchor, head], options?}   [EditorView.scrollIntoView(p) or with
//                                   options; p = pos or EditorSelection.range(anchor, head)] pos, anchor, head (pos)
//                                   {api}
//   effect.ofTarget {target: expr}  [scrollIntoView.of(target)] (the effect type is not exported) {internal}
//   effect.value {of: expr}         [of.value] {api}
//   effect.map {of: expr, changes, length}   [of.map(ChangeSet.of(changes, length)), null when it gives undefined]
//                                   changes: from, to (pos), each insert's length; length (pos) {api}
//   tr.effects {of: expr}           [of.effects, the array] {api}
// Isolates {internal}
//   isolates.get {doc, sets: [[[from, to, kind]]], fnSets?: [index], line}   [getIsolatedRanges(view, view.state.doc
//                                   .line(line)) on a view (not mounted) whose state has doc and one
//                                   EditorView.bidiIsolatedRanges input per set, in order; the set at an index of
//                                   fnSets is given as a function of the view returning it; each isolate as {from, to
//                                   (pos, relative to the line start), direction, inner: [...]}] from, to of the sets
//                                   (pos); kind "ltr", "rtl", "auto" (Decoration.mark({bidiIsolate: Direction.LTR,
//                                   Direction.RTL, null})), "plain" (Decoration.mark({class: "x"})), "replace"
//                                   (Decoration.replace({})), "replace-rtl" (Decoration.replace({bidiIsolate:
//                                   Direction.RTL}))
//   isolates.empty {doc}            [{result, same}: getIsolatedRanges on a view without bidiIsolatedRanges input, and
//                                   whether it is the facet's own value array]
// Facets
//   ext.facet {facet, value: arg}   [EditorView[facet].of(value)] {api}: facet one of decorations, outerDecorations,
//                                   atomicRanges, bidiIsolatedRanges, scrollMargins, coveredMargins, exceptionSink,
//                                   updateListener, scrollHandler, perLineTextDirection
//   state.facetIndexes {of: expr, facet, items: [expr]}   [for each member of of.facet(EditorView[facet]), its index
//                                   among items (-1 when none)] {api, identity}
//   state.perLineTextDirection {of: expr}   [of.facet(EditorView.perLineTextDirection)] {api}
//   deco.set {marks}                [Decoration.set of Decoration.mark({class}).range(from, to) for [from (pos), to
//                                   (pos), class]] {api}
//   ext.scrollHandler {log: expr, name, returns}   [EditorView.scrollHandler.of(h)] {api, callbacks}: h(view, range,
//                                   options) pushes [name, range.anchor (pos), range.head (pos), {x, y, xMargin,
//                                   yMargin}] and returns `returns`, or throws new Error("handler " + name) when
//                                   returns is "throw"
//   ext.coveredMargins {margins}    [EditorView.coveredMargins.of(f)] {api}: f(view) returns null when margins is null,
//                                   else one object, the same at every call, holding the members of margins and elt, a
//                                   <span> the op made
//   ext.scrollMargins {margins}     [EditorView.scrollMargins.of(() => margins)] {api}
//   coveredMargins.get {view: expr} [getCoveredMargins(view) (extension.ts:355, not exported): each margin with elt
//                                   written "view.dom", "client" (the op's <span>) or "other", and same: whether it is
//                                   the object a coveredMargins function returned] {internal}
// Measure requests
//   measure.make {log: expr, name, key?: arg, read, write?}   [a request {key, read, write}: key present only when
//                                   given] {api, callbacks}. read(view): "log" pushes [name, "read"] and returns name;
//                                   "throw" pushes [name, "read"] and throws new Error("read " + name). write(value,
//                                   view), only when write is given: "log" pushes [name, "write", value, view
//                                   instanceof EditorView]; "throw" pushes [name, "write"] and throws
//                                   new Error("write " + name); "requeue" (added by the S4 matcher) pushes [name,
//                                   "write", value] and calls view.requestMeasure with the same request object
//   view.requestMeasure {view: expr, request?: expr}   [view.requestMeasure() or with the request; undefined] {api}
// State {api}
//   state.create {doc?, extensions?: [arg]}   [EditorState.create of the keys given]
//   state.update {of: expr, specs: [arg]}   [of.update(...specs)]: a transaction; changes: from, to (pos)
//   tr.state {of: expr}             [of.state]
//   compartment.make {}             [new Compartment]
//   compartment.of {comp: expr, ext: arg}   [comp.of(ext)]
//   effect.reconfigure {comp: expr, ext: arg}   [comp.reconfigure(ext)]
//   effect.define {}                [StateEffect.define()]
//   effect.of {type: expr, value: arg}   [type.of(value)]
//   ext.prec {level, ext: arg}      [Prec[level](ext)]
//   ext.theme {spec}                [EditorView.theme(spec)]
//   ext.phrases {phrases}           [EditorState.phrases.of(phrases)]
// Views
//   view.create {doc?: arg, extensions?: [arg], parent?}   [new EditorView({doc, extensions}) and, with parent true,
//                                   parent <div id="editor">] {api}
//   view.dispatch {view: expr, args: [arg]}   [view.dispatch(...args); undefined] {api}: specs' changes: from, to
//                                   (pos), each insert's length; selection anchor, head (pos)
//   view.update {view: expr, trs: [expr]}   [view.update(trs); undefined] {api}
//   view.setState {view: expr, state: expr}   [view.setState(state); undefined] {api}
//   view.state {view: expr}         [view.state, the object] {api}
//   view.doc {view: expr}           [view.state.doc.toString()] {api}
//   view.destroy {view: expr}       [view.destroy(); undefined] {api}
//   view.focus {view: expr}         [view.focus(); undefined] {api}
//   view.blur {view: expr}          [view.contentDOM.blur(); undefined] {api}
//   view.style {view: expr, element, prop, value}   [undefined] sets style[prop] = value on view.dom ("dom"),
//                                   view.contentDOM ("content") or view.scrollDOM ("scroller") {harness}
//   view.scroll {view: expr, top}   [undefined] sets view.scrollDOM.scrollTop and dispatches a "scroll" event on it
//                                   {harness}
//   view.scrollerRect {view: expr}  [[left, top, right, bottom] of view.scrollDOM.getBoundingClientRect()] {api}
// Platform
//   browser.flags {}                [{mac, windows, linux, ios, android} of browser.ts's default export, not exported
//                                   by the package] {internal}
// Added by the S4 matcher (docs/parity/ferrum-view/cards/spec-auditor.md "extension matcher"; generator gen-s4.ts)
//   browser.allFlags {}             [a copy of every member of browser.ts's default export: mac, windows, linux, ie,
//                                   ie_version, gecko, gecko_version, chrome, chrome_version, ios, android, webkit,
//                                   webkit_version, safari, safari_version, tabSize] {internal}
// Added by the combination generator (docs/parity/ferrum-view/cards/spec-auditor.md "extension combination generator";
// gen-combo.ts; Q188 of docs/decisions/ferrum-view.md "The combinations pilot review; Q188")
//   ext.decorationsField {ranges: [[from, to, kind]], facet?}   [a StateField starting at Decoration.set of the
//                                   ranges (sorted) and mapping it through each transaction's changes (set.map(
//                                   tr.changes), as mirrors/cm6/language/src/fold.ts:105, :128 keep their sets),
//                                   provided to EditorView[facet]: "decorations" (when absent), "outerDecorations" or
//                                   "bidiIsolatedRanges" (the set itself), "atomicRanges" (a function of the view
//                                   returning the field's value)] {api} from, to (pos); kind as for isolates.get
//                                   ("ltr", "rtl", "auto", "plain", "replace", "replace-rtl"): a set that follows the
//                                   document
//   Callback positions (M114): the docViewUpdate length and the update fields changes and changedRanges a plugin made
//   by plugin.define logs, the same fields an ext.updateListener logs, and the range.anchor and range.head an
//   ext.scrollHandler logs go through Program.passed with that op's name (their positions rows say `where` "callback")
// Added by the combination ops run of extension (S5 call 1 of docs/decisions/ferrum-view.md, Q189, Q191 and Q192;
// gen-combo.ts)
//   ext.lineSeparator {sep}         [EditorState.lineSeparator.of(sep)] {api}
//   ext.allowMultiple {}            [EditorState.allowMultipleSelections.of(true)] {api}
//   selection.make {ranges, main?}  [EditorSelection.create(ranges as EditorSelection.range(anchor, head), main, 0 when
//                                   absent)] {api} ranges [[anchor (pos), head (pos)]]
import {EditorView, ViewPlugin, ViewUpdate, Decoration, Direction, keymap, runScopeHandlers, logException, __test} from "@codemirror/view"
import {EditorState, EditorSelection, Compartment, Prec, StateEffect, StateField, ChangeSet} from "@codemirror/state"
import {viewPlugin, ScrollTarget, scrollIntoView, getIsolatedRanges, getCoveredMargins, ViewUpdate as VU}
  from "../../../../../../.harness/view/cm6/view/src/extension"
import browser from "../../../../../../.harness/view/cm6/view/src/browser"
import {Language, Program, markRead} from "@harness/program"
import {browserOps} from "@harness/page"

const isExpr = (x: any) => !!x && typeof x == "object" && !Array.isArray(x) && ("$" in x || "op" in x)
/** An `arg`: an expression's value, or the data as it is (read whole). */
const A = (p: Program, x: any) => { if (isExpr(x)) return p.ev(x); markRead(x); return x }
const editorParent = () => document.getElementById("editor")!
/** An error value: {error, message} for an Error, else the value as it is. */
const errv = (x: any) => x instanceof Error ? {error: x.constructor.name, message: x.message} : x
const {ChangedRange} = __test as any
const crf = (r: any) => [r.fromA, r.toA, r.fromB, r.toB]
const targetFields = (t: any) => ({from: t.range.from, to: t.range.to, anchor: t.range.anchor, head: t.range.head,
  assoc: t.range.assoc, y: t.y, x: t.x, yMargin: t.yMargin, xMargin: t.xMargin, isSnapshot: t.isSnapshot})
const pluginShown = (v: any) => v ? {n: v.n} : null

/** The fields of a ViewUpdate a program asked for (header, "Fields of a ViewUpdate"). `pass`, given by an op whose
 * function cm6 calls with the update, hands the position fields (changes, changedRanges) to Program.passed (M114). */
function fields(u: any, show: string[], pass: (v: any) => any = v => v): any {
  const rec: any = {}
  for (const f of show) {
    switch (f) {
      case "flags": rec.flags = u.flags; break
      case "empty": rec.empty = u.empty; break
      case "tr": rec.tr = u.transactions.length; break
      case "docChanged": rec.docChanged = u.docChanged; break
      case "selectionSet": rec.selectionSet = u.selectionSet; break
      case "viewportChanged": rec.viewportChanged = u.viewportChanged; break
      case "viewportMoved": rec.viewportMoved = u.viewportMoved; break
      case "heightChanged": rec.heightChanged = u.heightChanged; break
      case "geometryChanged": rec.geometryChanged = u.geometryChanged; break
      case "focusChanged": rec.focusChanged = u.focusChanged; break
      case "isViewState": rec.isViewState = u.state === u.view.state; break
      case "startIsOld": rec.startIsOld = u.startState !== u.state; break
      case "changes": rec.changes = pass(u.changes.toJSON()); break
      case "changedRanges": rec.changedRanges = pass(u.changedRanges.map(crf)); break
      case "startDoc": rec.startDoc = u.startState.doc.toString(); break
      case "doc": rec.doc = u.state.doc.toString(); break
      default: throw new Error("update field " + f)
    }
  }
  return rec
}

export const lang = browserOps(new Language("extension", ["engine", "case", "variant", "seed", "note"]))
const o = (name: string, kinds: any[], run: (a: any, p: Program) => any) => lang.op(name, kinds, run)

// values the program builds
o("error.make", ["harness"], a => new Error(a.message))
o("fn.const", ["harness"], (a, p) => { const v = A(p, a.value); return () => v })
o("repeat", ["harness"], a => String(a.text).repeat(a.count))

// the page
o("page.capture", ["harness", "callbacks"], (a, p) => {
  const log = p.ev(a.log), what = a.what
  if (what == "onerror") {
    const ret = "returns" in a ? A(p, a.returns) : true
    ;(window as any).onerror = (msg: any, source: any, line: any, col: any, err: any) => { log.push(["onerror", msg, source, line, col, errv(err)]); return ret }
  } else if (what == "onerror-null") {
    ;(window as any).onerror = null
  } else if (what == "console.error") {
    console.error = (...args: any[]) => { log.push(["console.error", ...args.map(errv)]) }
  } else if (what == "console.warn") {
    console.warn = (...args: any[]) => { log.push(["console.warn", ...args.map(errv)]) }
  } else throw new Error("page.capture: " + what)
  return undefined
})
o("page.keyLog", ["harness"], (a, p) => {
  const log = p.ev(a.log)
  window.addEventListener("keydown", e => { log.push(["keydown", e.key, e.defaultPrevented]) })
  return undefined
})
o("page.editorPos", ["harness"], a => { const e = editorParent(); e.style.top = a.top + "px"; e.style.left = a.left + "px"; return undefined })
o("page.window", ["harness"], () => [window.innerWidth, window.innerHeight])

// errors
o("ext.exceptionSink", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), name = "name" in a ? a.name : "sink"
  return EditorView.exceptionSink.of((e: any) => { log.push([name, errv(e)]) })
})
o("logException", ["api"], (a, p) => {
  const st = p.ev(a.state), e = A(p, a.exception)
  if ("context" in a) logException(st, e, A(p, a.context)); else logException(st, e)
  return undefined
})

// commands and keymaps
o("cmd", ["callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, ret = "returns" in a ? A(p, a.returns) : true, throws = !!a.throws
  return (view: any, ...rest: any[]) => {
    log.push(!(view instanceof EditorView) ? [name, "noview"] : rest.length ? [name, "+args", rest.length] : [name])
    if (throws) throw new Error(name)
    return ret
  }
})
o("anyFn", ["callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, ret = "returns" in a ? A(p, a.returns) : false
  return (view: any, e: any) => { log.push([name, e.key, view instanceof EditorView]); return ret }
})
o("keymap.binding", ["harness"], (a, p) => {
  const b: any = {}
  for (const k of ["key", "mac", "win", "linux", "scope", "preventDefault", "stopPropagation"]) if (k in a) b[k] = A(p, a[k])
  for (const k of ["run", "shift", "any"]) if (k in a) b[k] = p.ev(a[k])
  return b
})
o("keymap.of", ["api"], (a, p) => keymap.of(p.ev(a.of)))
o("keymap.run", ["api"], (a, p) => {
  const view = p.ev(a.view), mods: string = "mods" in a ? a.mods : "", scope = "scope" in a ? a.scope : "editor"
  let stopped = 0
  const e: any = {key: a.key, keyCode: a.keyCode, altKey: mods.includes("a"), ctrlKey: mods.includes("c"),
    metaKey: mods.includes("m"), shiftKey: mods.includes("s"), stopPropagation() { stopped++ }}
  const handled = runScopeHandlers(view, e, scope)
  return {handled, stopped}
})

// plugins
o("plugin.define", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, create = a.create, update = "update" in a ? a.update : "log"
  const destroy = a.destroy, dvu = a.docViewUpdate
  const reads = "reads" in a ? p.ev(a.reads) : null
  const show: string[] | null = "show" in a ? a.show : null
  if (show) markRead(show)
  const keep = "keep" in a ? p.ev(a.keep) : null
  const marks: any[] | null = "decorations" in a ? a.decorations : null
  if (marks) markRead(marks)
  const provide = a.provide
  let self: any = null
  const make = (view: EditorView, arg: any) => {
    log.push([name, "create", arg])
    if (create == "throw") throw new Error("create " + name)
    if (reads) log.push([name, "reads", pluginShown(view.plugin(reads))])
    const value: any = {n: 0}
    if (update == "log") value.update = (u: ViewUpdate) => {
      value.n++
      log.push(show ? [name, "update", fields(u, show, v => p.passed("plugin.define", v))] : [name, "update"])
      if (keep) keep.push(u)
      if (reads) log.push([name, "reads", pluginShown(view.plugin(reads))])
    }
    else if (update == "readSelf") value.update = (u: ViewUpdate) => { value.n++; log.push([name, "update", view.plugin(self) === value]) }
    else if (update == "throw") value.update = (u: ViewUpdate) => { value.n++; log.push([name, "update"]); throw new Error("update " + name) }
    else if (update != "none") throw new Error("plugin.define: update " + update)
    if (destroy == "log" || destroy == "throw") value.destroy = () => {
      log.push([name, "destroy"])
      if (destroy == "throw") throw new Error("destroy " + name)
    }
    if (dvu == "log") value.docViewUpdate = (v: EditorView) => { log.push([name, "docViewUpdate", p.passed("plugin.define", v.state.doc.length)]) }
    else if (dvu == "throw") value.docViewUpdate = () => { throw new Error("docViewUpdate " + name) }
    if (marks) value.deco = Decoration.set(marks.map(([f, t, c]) => Decoration.mark({class: c}).range(f, t)), true)
    return value
  }
  const spec: any = {}
  if (provide !== undefined) spec.provide = (plugin: any) => {
    log.push([name, "provide"]); spec.received = plugin
    return EditorView.editorAttributes.of({"data-provided": provide})
  }
  if (marks) spec.decorations = (v: any) => v.deco
  const hasSpec = provide !== undefined || !!marks
  if (a.fromClass) {
    class C { constructor(view: EditorView, arg: any) { return make(view, arg) } }
    self = hasSpec ? ViewPlugin.fromClass(C as any, spec) : ViewPlugin.fromClass(C as any)
  } else self = hasSpec ? ViewPlugin.define(make, spec) : ViewPlugin.define(make)
  self.__ferrumSpec = spec
  return self
})
o("plugin.provided", ["harness", "identity"], (a, p) => p.ev(a.of).__ferrumSpec.received)
o("plugin.of", ["api"], (a, p) => p.ev(a.plugin).of(A(p, a.arg)))
o("plugin.extension", ["api"], (a, p) => p.ev(a.plugin).extension)
o("plugin.idDelta", ["internal"], (a, p) => p.ev(a.b).id - p.ev(a.a).id)
o("view.plugin", ["api"], (a, p) => pluginShown(p.ev(a.view).plugin(p.ev(a.plugin))))
o("view.pluginValue", ["api", "identity"], (a, p) => p.ev(a.view).plugin(p.ev(a.plugin)))
o("state.viewPlugins", ["internal"], (a, p) => {
  const ps = a.plugins.map((x: any) => p.ev(x))
  return p.ev(a.of).facet(viewPlugin).map((s: any) => [ps.indexOf(s.plugin), s.arg])
})
o("state.viewPluginFacet", ["internal", "identity"], (a, p) => p.ev(a.of).facet(viewPlugin))
o("decorations.callLast", ["api", "identity"], (a, p) => {
  const v = p.ev(a.view), fns = v.state.facet(EditorView.decorations), f = fns[fns.length - 1]
  const set = typeof f == "function" ? f(v) : f
  const marks: any[] = []
  for (let c = set.iter(); c.value; c.next()) marks.push([c.from, c.to, c.value.spec.class])
  return {sameAsNone: set === Decoration.none, marks}
})
o("view.domAttr", ["api"], (a, p) => p.ev(a.view).dom.getAttribute(a.name))

// ViewUpdate
o("ext.updateListener", ["api", "callbacks", "internal"], (a, p) => {
  const log = p.ev(a.log), name = a.name, show: string[] | null = "show" in a ? a.show : null, throws = a.throws
  if (show) markRead(show)
  const keep = "keep" in a ? p.ev(a.keep) : null
  return EditorView.updateListener.of((u: ViewUpdate) => {
    log.push(show ? [name, fields(u, show, v => p.passed("ext.updateListener", v))] : [name])
    if (keep) keep.push(u)
    if (throws == "always" || throws == "withTransactions" && u.transactions.length || throws == "withoutTransactions" && !u.transactions.length)
      throw new Error("boom " + name)
  })
})
o("viewUpdate.create", ["internal"], (a, p) => (VU as any).create({state: p.ev(a.startState)}, p.ev(a.state), a.trs.map((x: any) => p.ev(x))))
o("viewUpdate.setFlags", ["internal"], (a, p) => { p.ev(a.of).flags = a.flags; return undefined })
o("viewUpdate.fields", ["api", "internal"], (a, p) => { markRead(a.show); return fields(p.ev(a.of), a.show) })
o("update.view", ["api"], (a, p) => p.ev(a.of).view)
o("update.state", ["api"], (a, p) => p.ev(a.of).state)
o("update.startState", ["api"], (a, p) => p.ev(a.of).startState)
o("update.changedRangeObjects", ["internal"], (a, p) => p.ev(a.of).changedRanges)

// ChangedRange
o("changedRange.list", ["internal"], a => a.of.map((r: number[]) => new ChangedRange(r[0], r[1], r[2], r[3])))
o("changedRange.fields", ["internal"], (a, p) => { const v = p.ev(a.of); return Array.isArray(v) ? v.map(crf) : crf(v) })
o("changedRange.join", ["internal"], (a, p) => p.ev(a.a).join(p.ev(a.b)))
o("changedRange.addToSet", ["internal"], (a, p) => p.ev(a.range).addToSet(p.ev(a.set)))
o("changedRange.extendWithRanges", ["internal"], (a, p) => ChangedRange.extendWithRanges(p.ev(a.diff), a.ranges.slice()))

// ScrollTarget and scrollIntoView
o("scrollTarget.make", ["internal"], a => {
  const range = "range" in a ? EditorSelection.range(a.range[0], a.range[1])
    : a.cursor.length > 1 ? EditorSelection.cursor(a.cursor[0], a.cursor[1]) : EditorSelection.cursor(a.cursor[0])
  return "isSnapshot" in a ? new ScrollTarget(range, a.y, a.x, a.yMargin, a.xMargin, a.isSnapshot) : new ScrollTarget(range, a.y, a.x, a.yMargin, a.xMargin)
})
o("scrollTarget.fields", ["internal"], (a, p) => targetFields(p.ev(a.of)))
o("scrollTarget.map", ["internal"], (a, p) => p.ev(a.of).map(ChangeSet.of(a.changes, a.length)))
o("scrollTarget.clip", ["internal"], (a, p) => p.ev(a.of).clip(p.ev(a.state)))
o("effect.scrollIntoView", ["api"], (a, p) => {
  const t = "range" in a ? EditorSelection.range(a.range[0], a.range[1]) : A(p, a.pos)
  if (!("options" in a)) return EditorView.scrollIntoView(t)
  markRead(a.options)
  return EditorView.scrollIntoView(t, a.options)
})
o("effect.ofTarget", ["internal"], (a, p) => scrollIntoView.of(p.ev(a.target)))
o("effect.value", ["api"], (a, p) => p.ev(a.of).value)
o("effect.map", ["api"], (a, p) => p.ev(a.of).map(ChangeSet.of(a.changes, a.length)) ?? null)
o("tr.effects", ["api"], (a, p) => p.ev(a.of).effects)

// isolates
const isoDeco = (kind: string) => {
  switch (kind) {
    case "ltr": return Decoration.mark({bidiIsolate: Direction.LTR})
    case "rtl": return Decoration.mark({bidiIsolate: Direction.RTL})
    case "auto": return Decoration.mark({bidiIsolate: null})
    case "plain": return Decoration.mark({class: "x"})
    case "replace": return Decoration.replace({})
    case "replace-rtl": return Decoration.replace({bidiIsolate: Direction.RTL})
  }
  throw new Error("isolates: kind " + kind)
}
const isoOut = (list: any[]): any[] => list.map(i => ({from: i.from, to: i.to, direction: i.direction, inner: isoOut(i.inner)}))
o("isolates.get", ["internal"], a => {
  markRead(a.sets)
  const fn: number[] = "fnSets" in a ? a.fnSets : []
  const exts = a.sets.map((s: any[], i: number) => {
    const set = Decoration.set(s.map(([f, t, k]) => isoDeco(k).range(f, t)), true)
    return EditorView.bidiIsolatedRanges.of(fn.includes(i) ? (() => set) : set)
  })
  const view = new EditorView({state: EditorState.create({doc: a.doc, extensions: exts})})
  const r = isoOut(getIsolatedRanges(view, view.state.doc.line(a.line)) as any[])
  view.destroy()
  return r
})
o("isolates.empty", ["internal"], a => {
  const view = new EditorView({state: EditorState.create({doc: a.doc})})
  const r = getIsolatedRanges(view, view.state.doc.line(1))
  const out = {result: r.slice(), same: r === view.state.facet(EditorView.bidiIsolatedRanges)}
  view.destroy()
  return out
})

// facets
const FACETS = ["decorations", "outerDecorations", "atomicRanges", "bidiIsolatedRanges", "scrollMargins", "coveredMargins",
  "exceptionSink", "updateListener", "scrollHandler", "perLineTextDirection"]
const facetOf = (name: string) => { if (!FACETS.includes(name)) throw new Error("facet " + name); return (EditorView as any)[name] }
o("ext.facet", ["api"], (a, p) => facetOf(a.facet).of(A(p, a.value)))
o("state.facetIndexes", ["api", "identity"], (a, p) => {
  const items = a.items.map((x: any) => p.ev(x))
  return p.ev(a.of).facet(facetOf(a.facet)).map((v: any) => items.indexOf(v))
})
o("state.perLineTextDirection", ["api"], (a, p) => p.ev(a.of).facet(EditorView.perLineTextDirection))
o("deco.set", ["api"], a => Decoration.set(a.marks.map(([f, t, c]: any[]) => Decoration.mark({class: c}).range(f, t)), true))
o("ext.scrollHandler", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, ret = a.returns
  return EditorView.scrollHandler.of((view, range, opts) => {
    log.push([name, p.passed("ext.scrollHandler", range.anchor), p.passed("ext.scrollHandler", range.head), {x: opts.x, y: opts.y, xMargin: opts.xMargin, yMargin: opts.yMargin}])
    if (ret == "throw") throw new Error("handler " + name)
    return ret
  })
})
const clientElts = new Set<Element>()
const madeMargins = new Set<any>()
o("ext.coveredMargins", ["api"], a => {
  const m = a.margins
  markRead(m)
  const elt = document.createElement("span")
  clientElts.add(elt)
  const obj = m == null ? null : {...m, elt}
  if (obj) madeMargins.add(obj)
  return EditorView.coveredMargins.of(() => obj)
})
o("ext.scrollMargins", ["api"], a => { const m = a.margins; markRead(m); return EditorView.scrollMargins.of(() => m) })
o("coveredMargins.get", ["internal"], (a, p) => {
  const v = p.ev(a.view)
  return getCoveredMargins(v).map((m: any) => ({...m, elt: m.elt === v.dom ? "view.dom" : clientElts.has(m.elt) ? "client" : "other", same: madeMargins.has(m)}))
})

// measure requests
o("measure.make", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, read = a.read, write = a.write
  const req: any = {}
  if ("key" in a) req.key = A(p, a.key)
  req.read = (view: EditorView) => {
    log.push([name, "read"])
    if (read == "throw") throw new Error("read " + name)
    if (read != "log") throw new Error("measure.make: read " + read)
    return name
  }
  if (write !== undefined) req.write = (value: any, view: EditorView) => {
    if (write == "log") log.push([name, "write", value, view instanceof EditorView])
    else if (write == "requeue") { log.push([name, "write", value]); view.requestMeasure(req) }
    else if (write == "throw") { log.push([name, "write"]); throw new Error("write " + name) }
    else throw new Error("measure.make: write " + write)
  }
  return req
})
o("view.requestMeasure", ["api"], (a, p) => { const v = p.ev(a.view); if ("request" in a) v.requestMeasure(p.ev(a.request)); else v.requestMeasure(); return undefined })

// state
o("state.create", ["api"], (a, p) => {
  const c: any = {}
  if ("doc" in a) c.doc = A(p, a.doc)
  if ("extensions" in a) c.extensions = a.extensions.map((x: any) => A(p, x))
  return EditorState.create(c)
})
o("state.update", ["api"], (a, p) => p.ev(a.of).update(...a.specs.map((x: any) => A(p, x))))
o("tr.state", ["api"], (a, p) => p.ev(a.of).state)
o("compartment.make", ["api"], () => new Compartment)
o("compartment.of", ["api"], (a, p) => p.ev(a.comp).of(A(p, a.ext)))
o("effect.reconfigure", ["api"], (a, p) => p.ev(a.comp).reconfigure(A(p, a.ext)))
o("effect.define", ["api"], () => StateEffect.define<any>())
o("effect.of", ["api"], (a, p) => p.ev(a.type).of(A(p, a.value)))
o("ext.prec", ["api"], (a, p) => (Prec as any)[a.level](A(p, a.ext)))
o("ext.theme", ["api"], a => { markRead(a.spec); return EditorView.theme(a.spec) })
o("ext.phrases", ["api"], a => { markRead(a.phrases); return EditorState.phrases.of(a.phrases) })

// views
o("view.create", ["api"], (a, p) => {
  const c: any = {}
  if ("doc" in a) c.doc = A(p, a.doc)
  if ("extensions" in a) c.extensions = a.extensions.map((x: any) => A(p, x))
  if (a.parent) c.parent = editorParent()
  return new EditorView(c)
})
o("view.dispatch", ["api"], (a, p) => { p.ev(a.view).dispatch(...a.args.map((x: any) => A(p, x))); return undefined })
o("view.update", ["api"], (a, p) => { p.ev(a.view).update(a.trs.map((x: any) => p.ev(x))); return undefined })
o("view.setState", ["api"], (a, p) => { p.ev(a.view).setState(p.ev(a.state)); return undefined })
o("view.state", ["api"], (a, p) => p.ev(a.view).state)
o("view.doc", ["api"], (a, p) => p.ev(a.view).state.doc.toString())
o("view.destroy", ["api"], (a, p) => { p.ev(a.view).destroy(); return undefined })
o("view.focus", ["api"], (a, p) => { p.ev(a.view).focus(); return undefined })
o("view.blur", ["api"], (a, p) => { p.ev(a.view).contentDOM.blur(); return undefined })
o("view.style", ["harness"], (a, p) => {
  const v = p.ev(a.view)
  const el = a.element == "dom" ? v.dom : a.element == "content" ? v.contentDOM : a.element == "scroller" ? v.scrollDOM : null
  if (!el) throw new Error("view.style: " + a.element)
  el.style[a.prop] = a.value
  return undefined
})
o("view.scroll", ["harness"], (a, p) => { const v = p.ev(a.view); v.scrollDOM.scrollTop = a.top; v.scrollDOM.dispatchEvent(new Event("scroll")); return undefined })
o("view.scrollerRect", ["api"], (a, p) => { const r = p.ev(a.view).scrollDOM.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom] })

// platform
o("browser.flags", ["internal"], () => ({mac: browser.mac, windows: browser.windows, linux: browser.linux, ios: browser.ios, android: browser.android}))

// added by the S4 matcher
o("browser.allFlags", ["internal"], () => ({...browser}))

// added by the combination generator
o("ext.decorationsField", ["api"], a => {
  markRead(a.ranges)
  const facet = "facet" in a ? a.facet : "decorations"
  const set = Decoration.set(a.ranges.map(([f, t, k]: any[]) => isoDeco(k).range(f, t)), true)
  return StateField.define<any>({create: () => set, update: (s, tr) => s.map(tr.changes), provide: f =>
    facet == "atomicRanges" ? EditorView.atomicRanges.of(view => view.state.field(f))
      : facet == "decorations" || facet == "outerDecorations" || facet == "bidiIsolatedRanges" ? (EditorView as any)[facet].from(f)
      : (() => { throw new Error("ext.decorationsField: facet " + facet) })()})
})

// added by the combination ops run (S5 call 1)
o("ext.lineSeparator", ["api"], a => EditorState.lineSeparator.of(a.sep))
o("ext.allowMultiple", ["api"], () => EditorState.allowMultipleSelections.of(true))
o("selection.make", ["api"], a => EditorSelection.create(a.ranges.map(([x, y]: number[]) => EditorSelection.range(x, y)), a.main ?? 0))

export const run = lang.run
