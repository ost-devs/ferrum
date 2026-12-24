// Fixture interpreter for chunk `render` (ferrum-view): theme.ts, attributes.ts and the render model (buildtile.ts,
// tile.ts, docview.ts), with the D7 rows of other files (block wrappers, the attribute and theme facets, the class
// fields of decorations, gutters, layers and dialogs, the widget lifecycle calls). Part 1
// (docs/parity/ferrum-view/cards/spec-auditor.md "render (b), part 1") wrote the ops below; parts 2 to 4 extend this
// file. Every fixture of docs/parity/ferrum-view/fixtures/render.jsonl stores the `input` this module ran; `run(input)`
// returns the output written beside it. The chunk runs in the page of tools/cm6/browser.ts (oracle/cm6/order.json
// `engines`); the generators are docs/parity/ferrum-view/oracle/cm6/render/gen-1.ts (part 1) to gen-4.ts.
//
// An input is a program or a bare expression of the language of tools/cm6/program.ts (its header: steps, variables,
// `if`, `out`, the language's ops, kinds, ops between steps). The chunk has no setup keys. A program mounts its views
// with `view.mount` on the page's <div id="editor"> (600 x 400 px at the page's top left) and moves the runner's clock
// with `clock.advance`: a view measures only when the clock moves (the measure is an animation frame, one every 16 ms
// of the clock). Every program runs in a fresh realm, so style-mod's class name counter (globalThis[Symbol.for("ͼ")])
// and the names cm6 takes at module load (theme.ts:8 baseThemeID, baseLightID, baseDarkID; draw-selection.ts:130
// hideNativeSelection's theme) start as a page load leaves them.
// Descriptive keys that no op reads: `engine` (the page's stamp, tools/cm6/browser.ts `stamp`), `case` (the case's
// name in the generator), `variant` (the text class of the case's document), `seed`, `note`.
//
// Arguments. An argument written `arg` is an <expr> (evaluated) or data (used as it is, read whole); every other
// argument is data, except those written `expr`, which are always expressions. A transaction spec given as data
// reaches cm6 as it is (`changes`, `selection` as {anchor, head?}); one holding effects is built with `record`.
// Logs. A log is an array the program makes (`list` {of: []}); the callbacks the ops below build push one entry per
// call to it, an array whose first member is a word naming the callback (like a `label`, it shows nothing about cm6);
// the other members are what cm6 passed or what the callback read. `log.take` takes a snapshot and empties it.
// Positions. (pos) marks an argument, result or recorded callback argument that is a position, an offset or a length
// in UTF-16 code units passing between the program and cm6; each has its row in
// docs/parity/ferrum-view/raw/render-positions.jsonl, which names the text it is measured on. Pixels (rectangles,
// scroll offsets), counts, ranks, line counts and the indexes of elements are not positions.
// Widgets. A widget made by widget.make is named by its `name`; its element's text is that name (toDOM writes it, an
// accepting updateDOM rewrites it), so a logged element is written as its text.
//
// Ops of the chunk (result in brackets; kinds in braces).
// The language's browser ops (tools/cm6/page.ts, registered by browserOps): clock.advance {ms} {harness}; input.key,
//   input.text, input.compose, input.mouse, input.wheel, input.touch (between) {harness}.
// Values the program builds {harness}
//   lines {count, text?}            [count lines, line i being text + i (text "line " when absent), joined by "\n"]
//   num.add {a: arg, b: arg}        [a + b]; (pos) when a is a position (a document position moved by b units)
//   obj.withProto {proto: arg, own: arg}   [Object.assign(Object.create(proto), own): an object whose prototype holds
//                                   the keys of proto]
//   log.take {of: expr}             [a copy of the log; the log is emptied]
//   dom.make {tag}                  [a new detached element of that tag]
// attributes.ts {internal}: the module's functions, not exported by the package
//   attrs.combine {source: arg, target: arg}   [combineAttrs(source, target): the target, mutated]
//   attrs.eq {a: arg, b: arg, ignore?}   [attrsEq(a, b, ignore)]
//   attrs.noAttrs {}                [the shared noAttrs object] {internal, identity}
//   attrs.shape {of: expr}          [{protoIsNull: Object.getPrototypeOf(of) === null, keys: Object.keys(of), frozen:
//                                   Object.isFrozen(of)}]
//   attrs.update {el: expr, prev: arg, attrs: arg}   [updateAttrs(el, prev, attrs): whether it changed anything]
//   dom.attrs {of: expr}            [{name: value} of the element's attributes in DOM order] {api}
// theme.ts and style-mod {internal}
//   theme.ids {}                    [{baseThemeID, baseLightID, baseDarkID, lightDarkIDs}]
//   theme.counter {}                [globalThis[Symbol.for("ͼ")], style-mod's class name counter]
//   theme.build {main: arg, spec: arg, scopes?: arg}   [buildTheme(main, spec, scopes).rules]; scopes "lightDark" is
//                                   theme.ts's lightDarkIDs, any other value is used as given
//   theme.baseRules {}              [the rules of theme.ts's core base theme module]
//   modules.rules {of: expr}        [for each StyleModule of the list, its rules]
// Facets and extensions
//   facet.same {facet}              [EditorView[facet] === the module's facet: "styleModule", "contentAttributes",
//                                   "editorAttributes", "blockWrappers" (extension.ts), "darkTheme" (theme.ts)]
//                                   {internal, identity}
//   ext.facet {facet, value: arg}   [EditorView[facet].of(value)], facet "styleModule", "contentAttributes",
//                                   "editorAttributes", "blockWrappers", "darkTheme", "decorations" {api}
//   ext.internalFacet {facet, value: arg}   [F.of(value)], facet "theme" (theme.ts) or "nativeSelectionHidden"
//                                   (extension.ts) {internal}
//   state.create {doc?: arg, extensions?: [arg]}   [EditorState.create({doc, extensions})] {api}
//   state.facet {state: expr, facet}   [state.facet(EditorView[facet])], the facets of ext.facet {api}
//   state.internalFacet {state: expr, facet}   [state.facet(F)], the facets of ext.internalFacet {internal}
//   ext.prec {level, ext: arg}      [Prec[level](ext)] {api}
//   ext.theme {spec: arg, options?: arg}   [EditorView.theme(spec, options)] {api}
//   ext.baseTheme {spec: arg}       [EditorView.baseTheme(spec)] {api}
//   ext.lineWrapping {}             [EditorView.lineWrapping] {api}
//   ext.drawSelection {}            [drawSelection()] {api}
//   ext.tooltips {}                 [tooltips()] {api}
//   ext.showTooltipNull {}          [showTooltip.of(null)] {api}
//   ext.readOnly {}                 [EditorState.readOnly.of(true)] {api}
//   ext.editable {value}            [EditorView.editable.of(value)] {api}
//   ext.tabSize {size}              [EditorState.tabSize.of(size)] {api}
//   ext.cspNonce {value}            [EditorView.cspNonce.of(value)] {api}
//   ext.lineSeparator {sep}         [EditorState.lineSeparator.of(sep)] {api}
//   ext.exceptionSink {log: expr}   [EditorView.exceptionSink.of(e => log.push(["sink", e.name, e.message]))]
//                                   {api, callbacks}
//   ext.attrsFn {facet, log: expr, name, returns}   [EditorView[facet].of(f)], facet "contentAttributes" or
//                                   "editorAttributes": f(view) pushes [name] and returns null for returns "null", or
//                                   {"data-lines": String(view.state.doc.lines)} for returns "lines" {api, callbacks}
//   ext.wrappersFn {log: expr, name, set: expr}   [EditorView.blockWrappers.of(f)]: f(view) pushes [name, view is an
//                                   EditorView] and returns set {api, callbacks}
//   compartment.make {}             [new Compartment] {api}
//   compartment.of {comp: expr, ext: arg}   [comp.of(ext)] {api}
//   effect.reconfigure {comp: expr, ext: arg}   [comp.reconfigure(ext)] {api}
// Decorations {api}
//   deco.mark {spec: arg}           [Decoration.mark(spec)]
//   deco.line {spec: arg}           [Decoration.line(spec)]
//   deco.widget {widget: expr, side?, block?}   [Decoration.widget({widget, side, block})]
//   deco.replace {widget?: expr, block?}   [Decoration.replace({widget, block})]
//   deco.range {of: expr, from, to?}   [of.range(from, to)]; from, to (pos)
//   deco.eq {a: expr, b: expr}      [a.eq(b)]
//   deco.fields {of: expr}          [{attrs, tagName} of a mark decoration] {internal}
//   ext.decorations {ranges: [expr], sort?}   [EditorView.decorations.of(Decoration.set(ranges, sort)), sort true
//                                   when absent]
//   decoField.make {init: [expr]}   [a state field of decorations, starting as Decoration.set(init, true), mapped
//                                   through each transaction's changes and replaced by the value of its own effect]
//   decoField.ext {of: expr}        [the field, providing EditorView.decorations]
//   decoField.set {of: expr, ranges: [expr]}   [the field's effect, replacing its value by Decoration.set(ranges, true)]
//   widget.make {log: expr, cls, name, key?, accepts?, coords?: arg}   [a widget] {api, callbacks}: cls "inline" (class
//                                   W), "other" (class W2, a subclass of W), "block" (class B, a subclass of W whose
//                                   toDOM builds an <hr>); eq is true for another widget with the same key (key: name
//                                   when absent); toDOM pushes ["toDOM", name] and returns an element whose text is
//                                   name; updateDOM(dom, view, from) pushes ["updateDOM", name, dom's text, from's
//                                   name], rewrites dom's text to name when accepts is true, and returns accepts
//                                   (false when absent); destroy(dom) pushes ["destroy", name, dom's text];
//                                   coordsAt(dom, pos, side) pushes ["coordsAt", name, dom's text, pos (pos), side]
//                                   and returns coords (null when absent)
// Block wrappers
//   wrapper.create {spec: arg}      [BlockWrapper.create(spec)] {api}
//   wrapper.fields {of: expr}       [{tagName, attributes, rank, startSide, endSide, point, mapMode}] {internal}
//   wrapper.eq {a: expr, b: expr}   [a.eq(b)] {api}
//   wrapper.range {of: expr, from, to?}   [of.range(from, to)]; from, to (pos) {api}
//   wrapper.set {of: [expr], sort?}   [BlockWrapper.set(ranges) or BlockWrapper.set(ranges, sort)] {api}
//   wrapper.list {of: expr}         [[from (pos), to (pos), tagName] of each range of the set in iteration order]
//                                   {api, internal}
//   wrapperField.make {init: expr}  [a state field of block wrappers starting as init, mapped through each
//                                   transaction's changes and replaced by the value of its own effect] {api}
//   wrapperField.ext {of: expr}     [the field, providing EditorView.blockWrappers] {api}
//   wrapperField.set {of: expr, set: expr}   [the field's effect, replacing its value by set] {api}
//   changes.make {doc: arg, spec: arg}   [EditorState.create({doc}).update({changes: spec}).changes]; spec's from,
//                                   to (pos) and each insert's length {api}
//   rangeset.map {of: expr, changes: expr}   [of.map(changes)] {api}
// Views
//   view.mount {doc?: arg, extensions?: [arg], state?: expr}   [new EditorView({state, parent: <div id="editor">}),
//                                   state given, or EditorState.create({doc, extensions})] {api}
//   view.destroy {view: expr}       [view.destroy(); undefined] {api}
//   view.dispatch {view: expr, spec: arg}   [view.dispatch(spec); undefined]; changes from, to (pos), each insert's
//                                   length; selection anchor, head (pos) {api}
//   view.focus {view: expr}         [view.focus(); undefined] {api}
//   view.blur {view: expr}          [view.contentDOM.blur(); undefined] {api}
//   view.hasFocus {view: expr}      [view.hasFocus] {api}
//   view.themeClasses {view: expr}  [view.themeClasses] {api}
//   view.attrs {view: expr, which}  [{name: value} of the attributes of view.dom (which "editor") or view.contentDOM
//                                   (which "content"), in DOM order] {api}
//   view.attrsModel {view: expr}    [{editor: view.editorAttrs, content: view.contentAttrs}] {internal}
//   view.measureScheduled {view: expr}   [view.measureScheduled > -1] {internal}
//   view.mustMeasure {view: expr}   [view.viewState.mustMeasureContent] {internal}
//   view.setState {view: expr, state: expr}   [view.setState(state); undefined] {api}
//   view.setRoot {view: expr}       [view.setRoot(document); undefined] {api}
//   view.scrollTo {view: expr, top}   [view.scrollDOM.scrollTop = top, then view.measure(); undefined] {api}
//   view.viewport {view: expr}      [[view.viewport.from (pos), view.viewport.to (pos)]] {api}
//   view.html {view: expr}          [view.contentDOM.innerHTML, without <img> elements (cm6's widget buffers) and
//                                   without the text ' contenteditable="false"'] {api}
//   view.line {view: expr, index}   [{name: value} of the attributes of the index-th .cm-line element] {api}
//   view.lineTileAttrs {view: expr, index}   [the attrs of the index-th .cm-line element's tile] {internal}
//   view.wrappers {view: expr, tag}   [for each element of that tag inside view.contentDOM, in document order:
//                                   [its className, the class of its tile's domAttrs]] {api, internal}
//   view.find {view: expr, selector}   [the first element inside view.contentDOM matching selector, or null]
//                                   {api, identity}
//   view.widgetEditable {view: expr, selector}   [the contentEditable of the first element inside view.contentDOM
//                                   matching selector] {api}
//   view.coordsAtPos {view: expr, pos, side?}   [view.coordsAtPos(pos, side) as {left, right, top, bottom} with the
//                                   fields the rectangle has, or null]; pos (pos) {api}
//   view.gutters {view: expr}       [for each .cm-gutter element: [className, the className of each child]] {api}
//   view.layers {view: expr}        [the className of each .cm-layer element of view.scrollDOM] {api}
//   view.dialogs {view: expr}       [the className of each .cm-dialog element of view.dom] {api}
// Styles mounted in the document
//   styles.watch {}                 [a log: every later StyleModule.mount call pushes the number of modules it was
//                                   given] {internal, callbacks}
//   styles.rank {keys}              [for each key, its rank (0-based) among the keys present by the place of its first
//                                   occurrence in the text of the document's style elements, or -1 when absent] {api}
//   styles.nonces {}                [the nonce attribute (or null) of each style element of the document] {api}
// Gutters, layers and dialogs {api}
//   ext.gutter {class?: arg, first?, others?, renderEmpty?}   [gutter({class, lineMarker, renderEmptyElements})]: the
//                                   line marker of the first line has elementClass first, every other line's others;
//                                   no lineMarker when both are absent; class absent: the key is left out, class
//                                   {"js_undefined": true}: the key is present with value undefined
//   ext.layer {class: arg}          [layer({above: false, class, markers: () => [], update: () => false})]
//   dialog.show {view: expr, label, class?}   [showDialog(view, {label, class}); undefined]
//   dialog.get {view: expr, name}   [getDialog(view, name)?.dom.className, or null]
import {EditorView, Decoration, WidgetType, BlockWrapper, GutterMarker, gutter, layer, showDialog, getDialog,
  drawSelection, tooltips, showTooltip} from "@codemirror/view"
import {EditorState, StateEffect, StateField, Compartment, Prec, RangeSet} from "@codemirror/state"
import {combineAttrs, attrsEq, noAttrs, updateAttrs as updateAttrsFn} from "../../../../../../.harness/view/cm6/view/src/attributes"
import {theme, darkTheme, buildTheme, baseThemeID, baseLightID, baseDarkID, lightDarkIDs, baseTheme}
  from "../../../../../../.harness/view/cm6/view/src/theme"
import {nativeSelectionHidden, styleModule, contentAttributes, editorAttributes, blockWrappers}
  from "../../../../../../.harness/view/cm6/view/src/extension"
import {StyleModule} from "../../../../../../.harness/view/node_modules/style-mod/src/style-mod.js"
import {Language, Program, markRead} from "@harness/program"
import {browserOps} from "@harness/page"

export const lang = browserOps(new Language("render", ["engine", "case", "variant", "seed", "note"]))
export const run = lang.run
const o = (name: string, kinds: any[], fn: (a: any, p: Program) => any) => lang.op(name, kinds, fn)

const isExpr = (x: any) => !!x && typeof x == "object" && !Array.isArray(x) && ("$" in x || "op" in x)
/** An `arg`: an expression's value, or the data as it is (read whole). */
const A = (p: Program, x: any) => { if (isExpr(x)) return p.ev(x); markRead(x); return x }
const editorParent = () => document.getElementById("editor")!
const attrsOf = (el: Element) => Object.fromEntries(Array.from(el.attributes).map(x => [x.name, x.value]))

// ---- values
o("lines", ["harness"], a => { const t = a.text ?? "line "; return Array.from({length: a.count}, (_, i) => t + i).join("\n") })
o("num.add", ["harness"], (a, p) => A(p, a.a) + A(p, a.b))
o("obj.withProto", ["harness"], (a, p) => Object.assign(Object.create(A(p, a.proto)), A(p, a.own)))
o("log.take", ["harness"], (a, p) => { const l = p.ev(a.of), c = l.slice(); l.length = 0; return c })
o("dom.make", ["harness"], a => document.createElement(a.tag))

// ---- attributes.ts
o("attrs.combine", ["internal"], (a, p) => combineAttrs(A(p, a.source), A(p, a.target)))
o("attrs.eq", ["internal"], (a, p) => attrsEq(A(p, a.a), A(p, a.b), a.ignore))
o("attrs.noAttrs", ["internal", "identity"], () => noAttrs)
o("attrs.shape", ["internal"], (a, p) => { const v = p.ev(a.of); return {protoIsNull: Object.getPrototypeOf(v) === null, keys: Object.keys(v), frozen: Object.isFrozen(v)} })
o("attrs.update", ["internal"], (a, p) => updateAttrsFn(p.ev(a.el), A(p, a.prev), A(p, a.attrs)))
o("dom.attrs", ["api"], (a, p) => attrsOf(p.ev(a.of)))

// ---- theme.ts
o("theme.ids", ["internal"], () => ({baseThemeID, baseLightID, baseDarkID, lightDarkIDs}))
o("theme.counter", ["internal"], () => (globalThis as any)[Symbol.for("ͼ")])
o("theme.build", ["internal"], (a, p) => {
  const scopes = "scopes" in a ? (a.scopes === "lightDark" ? lightDarkIDs : A(p, a.scopes)) : undefined
  return (buildTheme(A(p, a.main), A(p, a.spec), scopes) as any).rules
})
o("theme.baseRules", ["internal"], () => (baseTheme as any).rules)
o("modules.rules", ["internal"], (a, p) => p.ev(a.of).map((m: any) => m.rules))

// ---- facets and extensions
const internalFacets: Record<string, any> = {styleModule, contentAttributes, editorAttributes, blockWrappers, darkTheme}
const apiFacet = (name: string) => {
  if (!["styleModule", "contentAttributes", "editorAttributes", "blockWrappers", "darkTheme", "decorations"].includes(name)) throw new Error("render: not a facet of ext.facet: " + name)
  return (EditorView as any)[name]
}
const ownFacet = (name: string) => {
  if (name == "theme") return theme
  if (name == "nativeSelectionHidden") return nativeSelectionHidden
  throw new Error("render: not a facet of ext.internalFacet: " + name)
}
o("facet.same", ["internal", "identity"], a => { if (!(a.facet in internalFacets)) throw new Error("render: facet.same: " + a.facet); return (EditorView as any)[a.facet] === internalFacets[a.facet] })
o("ext.facet", ["api"], (a, p) => apiFacet(a.facet).of(A(p, a.value)))
o("ext.internalFacet", ["internal"], (a, p) => ownFacet(a.facet).of(A(p, a.value)))
o("state.create", ["api"], (a, p) => {
  const c: any = {}
  if ("doc" in a) c.doc = A(p, a.doc)
  if ("extensions" in a) c.extensions = a.extensions.map((x: any) => A(p, x))
  return EditorState.create(c)
})
o("state.facet", ["api"], (a, p) => p.ev(a.state).facet(apiFacet(a.facet)))
o("state.internalFacet", ["internal"], (a, p) => p.ev(a.state).facet(ownFacet(a.facet)))
o("ext.prec", ["api"], (a, p) => (Prec as any)[a.level](A(p, a.ext)))
o("ext.theme", ["api"], (a, p) => "options" in a ? EditorView.theme(A(p, a.spec), A(p, a.options)) : EditorView.theme(A(p, a.spec)))
o("ext.baseTheme", ["api"], (a, p) => EditorView.baseTheme(A(p, a.spec)))
o("ext.lineWrapping", ["api"], () => EditorView.lineWrapping)
o("ext.drawSelection", ["api"], () => drawSelection())
o("ext.tooltips", ["api"], () => tooltips())
o("ext.showTooltipNull", ["api"], () => showTooltip.of(null))
o("ext.readOnly", ["api"], () => EditorState.readOnly.of(true))
o("ext.editable", ["api"], a => EditorView.editable.of(a.value))
o("ext.tabSize", ["api"], a => EditorState.tabSize.of(a.size))
o("ext.cspNonce", ["api"], a => EditorView.cspNonce.of(a.value))
o("ext.lineSeparator", ["api"], a => EditorState.lineSeparator.of(a.sep))
o("ext.exceptionSink", ["api", "callbacks"], (a, p) => { const log = p.ev(a.log); return EditorView.exceptionSink.of((e: any) => { log.push(["sink", e?.name, String(e?.message ?? e)]) }) })
o("ext.attrsFn", ["api", "callbacks"], (a, p) => {
  if (a.facet != "contentAttributes" && a.facet != "editorAttributes") throw new Error("render: ext.attrsFn facet " + a.facet)
  const log = p.ev(a.log), name = a.name, returns = a.returns
  if (returns != "null" && returns != "lines") throw new Error("render: ext.attrsFn returns " + returns)
  return (EditorView as any)[a.facet].of((view: EditorView) => { log.push([name]); return returns == "null" ? null : {"data-lines": String(view.state.doc.lines)} })
})
o("ext.wrappersFn", ["api", "callbacks"], (a, p) => {
  const log = p.ev(a.log), name = a.name, set = p.ev(a.set)
  return EditorView.blockWrappers.of((view: EditorView) => { log.push([name, view instanceof EditorView]); return set })
})
o("compartment.make", ["api"], () => new Compartment)
o("compartment.of", ["api"], (a, p) => p.ev(a.comp).of(A(p, a.ext)))
o("effect.reconfigure", ["api"], (a, p) => p.ev(a.comp).reconfigure(A(p, a.ext)))

// ---- decorations
o("deco.mark", ["api"], (a, p) => Decoration.mark(A(p, a.spec)))
o("deco.line", ["api"], (a, p) => Decoration.line(A(p, a.spec)))
o("deco.widget", ["api"], (a, p) => {
  const spec: any = {widget: p.ev(a.widget)}
  if ("side" in a) spec.side = a.side
  if ("block" in a) spec.block = a.block
  return Decoration.widget(spec)
})
o("deco.replace", ["api"], (a, p) => {
  const spec: any = {}
  if ("widget" in a) spec.widget = p.ev(a.widget)
  if ("block" in a) spec.block = a.block
  return Decoration.replace(spec)
})
o("deco.range", ["api"], (a, p) => "to" in a ? p.ev(a.of).range(A(p, a.from), A(p, a.to)) : p.ev(a.of).range(A(p, a.from)))
o("deco.eq", ["api"], (a, p) => p.ev(a.a).eq(p.ev(a.b)))
o("deco.fields", ["internal"], (a, p) => { const d = p.ev(a.of); return {attrs: d.attrs, tagName: d.tagName} })
o("ext.decorations", ["api"], (a, p) => EditorView.decorations.of(Decoration.set(a.ranges.map((x: any) => p.ev(x)), "sort" in a ? a.sort : true)))
o("decoField.make", ["api"], (a, p) => {
  const init = a.init.map((x: any) => p.ev(x)), effect = StateEffect.define<any>()
  const field = StateField.define<any>({
    create: () => Decoration.set(init, true),
    update(v, tr) { v = v.map(tr.changes); for (const e of tr.effects) if (e.is(effect)) v = e.value; return v },
    provide: f => EditorView.decorations.from(f)
  })
  return {field, effect}
})
o("decoField.ext", ["api"], (a, p) => p.ev(a.of).field)
o("decoField.set", ["api"], (a, p) => p.ev(a.of).effect.of(Decoration.set(a.ranges.map((x: any) => p.ev(x)), true)))

class W extends WidgetType {
  constructor(readonly log: any[], readonly name: string, readonly key: string, readonly accepts: boolean, readonly coords: any) { super() }
  eq(other: W) { return other.key == this.key }
  toDOM() { this.log.push(["toDOM", this.name]); const s = document.createElement("strong"); s.textContent = this.name; return s }
  updateDOM(dom: HTMLElement, _view: EditorView, from: any) {
    this.log.push(["updateDOM", this.name, dom.textContent, from?.name ?? null])
    if (this.accepts) dom.textContent = this.name
    return this.accepts
  }
  destroy(dom: HTMLElement) { this.log.push(["destroy", this.name, dom.textContent]) }
  coordsAt(dom: HTMLElement, pos: number, side: number) { this.log.push(["coordsAt", this.name, dom.textContent, pos, side]); return this.coords }
}
class W2 extends W {}
class B extends W {
  toDOM() { this.log.push(["toDOM", this.name]); const s = document.createElement("hr"); s.textContent = this.name; return s }
}
o("widget.make", ["api", "callbacks"], (a, p) => {
  const cls = a.cls == "inline" ? W : a.cls == "other" ? W2 : a.cls == "block" ? B : null
  if (!cls) throw new Error("render: widget.make cls " + a.cls)
  return new cls(p.ev(a.log), a.name, a.key ?? a.name, a.accepts ?? false, "coords" in a ? A(p, a.coords) : null)
})

// ---- block wrappers
o("wrapper.create", ["api"], (a, p) => BlockWrapper.create(A(p, a.spec)))
o("wrapper.fields", ["internal"], (a, p) => { const w = p.ev(a.of); return {tagName: w.tagName, attributes: w.attributes, rank: w.rank, startSide: w.startSide, endSide: w.endSide, point: w.point, mapMode: w.mapMode} })
o("wrapper.eq", ["api"], (a, p) => p.ev(a.a).eq(p.ev(a.b)))
o("wrapper.range", ["api"], (a, p) => "to" in a ? p.ev(a.of).range(A(p, a.from), A(p, a.to)) : p.ev(a.of).range(A(p, a.from)))
o("wrapper.set", ["api"], (a, p) => { const r = a.of.map((x: any) => p.ev(x)); return "sort" in a ? BlockWrapper.set(r, a.sort) : BlockWrapper.set(r) })
o("wrapper.list", ["api", "internal"], (a, p) => { const out: any[] = []; for (let c = p.ev(a.of).iter(); c.value; c.next()) out.push([c.from, c.to, c.value.tagName]); return out })
o("wrapperField.make", ["api"], (a, p) => {
  const init = p.ev(a.init), effect = StateEffect.define<any>()
  const field = StateField.define<any>({
    create: () => init,
    update(v, tr) { v = v.map(tr.changes); for (const e of tr.effects) if (e.is(effect)) v = e.value; return v },
    provide: f => EditorView.blockWrappers.from(f)
  })
  return {field, effect}
})
o("wrapperField.ext", ["api"], (a, p) => p.ev(a.of).field)
o("wrapperField.set", ["api"], (a, p) => p.ev(a.of).effect.of(p.ev(a.set)))
o("changes.make", ["api"], (a, p) => EditorState.create({doc: A(p, a.doc)}).update({changes: A(p, a.spec)}).changes)
o("rangeset.map", ["api"], (a, p) => (p.ev(a.of) as RangeSet<any>).map(p.ev(a.changes)))

// ---- views
o("view.mount", ["api"], (a, p) => {
  let state
  if ("state" in a) state = p.ev(a.state)
  else {
    const c: any = {}
    if ("doc" in a) c.doc = A(p, a.doc)
    if ("extensions" in a) c.extensions = a.extensions.map((x: any) => A(p, x))
    state = EditorState.create(c)
  }
  return new EditorView({state, parent: editorParent()})
})
o("view.destroy", ["api"], (a, p) => { p.ev(a.view).destroy(); return undefined })
o("view.dispatch", ["api"], (a, p) => { p.ev(a.view).dispatch(A(p, a.spec)); return undefined })
o("view.focus", ["api"], (a, p) => { p.ev(a.view).focus(); return undefined })
o("view.blur", ["api"], (a, p) => { p.ev(a.view).contentDOM.blur(); return undefined })
o("view.hasFocus", ["api"], (a, p) => p.ev(a.view).hasFocus)
o("view.themeClasses", ["api"], (a, p) => p.ev(a.view).themeClasses)
o("view.attrs", ["api"], (a, p) => {
  const v = p.ev(a.view)
  if (a.which != "editor" && a.which != "content") throw new Error("render: view.attrs which " + a.which)
  return attrsOf(a.which == "editor" ? v.dom : v.contentDOM)
})
o("view.attrsModel", ["internal"], (a, p) => { const v = p.ev(a.view); return {editor: v.editorAttrs, content: v.contentAttrs} })
o("view.measureScheduled", ["internal"], (a, p) => p.ev(a.view).measureScheduled > -1)
o("view.mustMeasure", ["internal"], (a, p) => p.ev(a.view).viewState.mustMeasureContent)
o("view.setState", ["api"], (a, p) => { p.ev(a.view).setState(p.ev(a.state)); return undefined })
o("view.setRoot", ["api"], (a, p) => { p.ev(a.view).setRoot(document); return undefined })
o("view.scrollTo", ["api"], (a, p) => { const v = p.ev(a.view); v.scrollDOM.scrollTop = a.top; v.measure(); return undefined })
o("view.viewport", ["api"], (a, p) => { const v = p.ev(a.view); return [v.viewport.from, v.viewport.to] })
o("view.html", ["api"], (a, p) => p.ev(a.view).contentDOM.innerHTML.replace(/<img[^>]*>/g, "").replace(/ contenteditable="false"/g, ""))
o("view.line", ["api"], (a, p) => attrsOf(p.ev(a.view).contentDOM.querySelectorAll(".cm-line")[a.index]))
o("view.lineTileAttrs", ["internal"], (a, p) => (p.ev(a.view).contentDOM.querySelectorAll(".cm-line")[a.index] as any).cmTile.attrs)
o("view.wrappers", ["api", "internal"], (a, p) => Array.from(p.ev(a.view).contentDOM.querySelectorAll(a.tag)).map((el: any) => [el.className, el.cmTile?.domAttrs?.class ?? null]))
o("view.find", ["api", "identity"], (a, p) => p.ev(a.view).contentDOM.querySelector(a.selector))
o("view.widgetEditable", ["api"], (a, p) => (p.ev(a.view).contentDOM.querySelector(a.selector) as HTMLElement).contentEditable)
o("view.coordsAtPos", ["api"], (a, p) => {
  const r = "side" in a ? p.ev(a.view).coordsAtPos(A(p, a.pos), a.side) : p.ev(a.view).coordsAtPos(A(p, a.pos))
  return r ? Object.fromEntries(["left", "right", "top", "bottom"].filter(k => k in r).map(k => [k, (r as any)[k]])) : null
})
o("view.gutters", ["api"], (a, p) => Array.from(p.ev(a.view).dom.querySelectorAll(".cm-gutter")).map((g: any) => [g.className, Array.from(g.children).map((c: any) => c.className)]))
o("view.layers", ["api"], (a, p) => Array.from(p.ev(a.view).scrollDOM.querySelectorAll(".cm-layer")).map((l: any) => l.className))
o("view.dialogs", ["api"], (a, p) => Array.from(p.ev(a.view).dom.querySelectorAll(".cm-dialog")).map((d: any) => d.className))

// ---- styles in the document
o("styles.watch", ["internal", "callbacks"], () => {
  const log: number[] = [], orig = (StyleModule as any).mount
  ;(StyleModule as any).mount = function (root: any, modules: any, options: any) {
    log.push(Array.isArray(modules) ? modules.length : 1)
    return orig.call(this, root, modules, options)
  }
  return log
})
o("styles.rank", ["api"], a => {
  const text = Array.from(document.querySelectorAll("style")).map(s => s.textContent).join("\n")
  const at = a.keys.map((k: string) => text.indexOf(k))
  const present = at.filter((i: number) => i >= 0).sort((x: number, y: number) => x - y)
  return at.map((i: number) => i < 0 ? -1 : present.indexOf(i))
})
o("styles.nonces", ["api"], () => Array.from(document.querySelectorAll("style")).map(s => s.getAttribute("nonce")))

// ---- gutters, layers, dialogs
class M extends GutterMarker { constructor(readonly c: string) { super(); this.elementClass = c } }
o("ext.gutter", ["api"], (a, p) => {
  const config: any = {}
  if ("class" in a) config.class = A(p, a.class)
  if ("first" in a || "others" in a) { const first = a.first ?? "", others = a.others ?? ""; config.lineMarker = (_v: any, line: any) => new M(line.from == 0 ? first : others) }
  if ("renderEmpty" in a) config.renderEmptyElements = a.renderEmpty
  return gutter(config)
})
o("ext.layer", ["api"], (a, p) => layer({above: false, class: A(p, a.class), markers: () => [], update: () => false}))
o("dialog.show", ["api"], (a, p) => {
  const c: any = {label: a.label}
  if ("class" in a) c.class = a.class
  showDialog(p.ev(a.view), c); return undefined
})
o("dialog.get", ["api"], (a, p) => getDialog(p.ev(a.view), a.name)?.dom.className ?? null)

