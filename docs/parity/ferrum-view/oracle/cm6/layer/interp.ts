// Fixture interpreter for chunk `layer` (ferrum-view): layer.ts (layer, LayerView, layerOrder, LayerMarker,
// RectangleMarker with forRange, getBase, wrappedLine and rectanglesForRange), draw-selection.ts (drawSelection,
// getDrawSelectionConfig, selectionConfig, cursorLayer, selectionLayer, setBlinkRate) and scrollpastend.ts
// (scrollPastEnd). Every fixture of docs/parity/ferrum-view/fixtures/layer.jsonl stores the `input` this module ran;
// `run(input)` returns the output written beside it ({"ok": value} or {"error": {name, message}}). The chunk runs in
// the page of tools/cm6/browser.ts (oracle/cm6/order.json `engines`); the generators are
// docs/parity/ferrum-view/oracle/cm6/layer/gen.ts, gen-s4.ts, gen-fix.ts, gen-mut.ts, gen-fix-s2.ts, gen-combo.ts and gen-fix-2.ts
// (run in that order, oracle/cm6/order.json), and they only build inputs.
//
// An input is a program or a bare expression of the language of tools/cm6/program.ts (its header: steps, variables,
// `if`, `out`, the language's ops, kinds, ops between steps). The chunk has no setup keys. A program mounts its views
// with view.mount on the page's <div id="editor"> (600 by 400 px at the page's top left) and moves the runner's clock
// with clock.advance: a mounted view measures, and a layer draws, only when the clock moves (the measure runs in an
// animation frame). A scroll set with view.scroll is measured by view.requestMeasure then clock.advance: the program
// is synchronous, so the browser's scroll event is not delivered while it runs.
// Descriptive keys that no op reads: `engine` (the page's stamp, tools/cm6/browser.ts `stamp`), `case` (the name of
// the generator's case), `variant` (the text class of the case's document: ascii, astral, bmp, cluster, cjk, crlf,
// crlfSep, cr, u2028, u2028sep), `seed`, `note`.
//
// Arguments. An argument written `arg` is an <expr> (evaluated) or data (used as it is, read whole); `of`, `view`,
// `state` and the arguments written `expr` are always expressions; every other argument is data.
// Positions. (pos) marks an argument or result that is a position, an offset or a length in UTF-16 code units passing
// between the program and cm6; each has its row in docs/parity/ferrum-view/raw/positions.jsonl, which names the
// text it is measured on (the document of the state or view the op works on: the doc string given to state.create,
// split as cm6 splits it, \r\n, \r and \n by default, the lineSeparator string when one is set; every line break then
// counts one position whatever its length in the string, and the changes dispatched since count as well). Pixels (left, top, width, height, coordinates, z-index, heights from the document top), sides,
// assoc, bidi levels, line numbers, counts and milliseconds are not positions. Harness ops compute on the numbers they
// are given and are not marked.
//
// Ops of the chunk (result in brackets; kinds in braces).
// The language's browser ops (tools/cm6/page.ts, registered by browserOps): clock.advance {ms} {harness}; input.key,
//   input.text, input.compose, input.mouse (between) {harness}: registered, not used by this chunk's fixtures.
// Values the program builds {harness}
//   repeat {text, count}            [text.repeat(count)]
//   add {of: [arg]}                 [the numeric sum of the values]
//   recorder.make {}                [a new recorder {calls: [], seq: 0}: the log the client callbacks of marker.client
//                                   and layer.config append to]
//   recorder.take {of: expr}        [the calls the recorder holds, which it then drops] {harness, callbacks}
//   box.make {value: arg}           [a new box {value}: the marker list a layer.config's markers returns]
//   box.set {of: expr, value: arg}  [of.value = value; undefined]
//   dom.describe {of: expr}         [{tag: nodeName, cls: className, style: getAttribute("style")} of an element]
//   layer.tag {view: expr, cls}     [each child of the view's layer element of class cls (view.scrollDOM.querySelector
//                                   ("." + cls)) that has no data-el attribute gets data-el "e<n>", n counting from 1
//                                   in the realm; undefined]: names the elements cm6 drew, to see which it reuses
// Client markers and layer configurations {api, callbacks}
//   marker.client {cls, id, upd?, rec: expr}   [a new client LayerMarker: cls "KA" a class whose update returns upd
//                                   (true when absent), "KB" a class whose update returns true, "KN" a class with no
//                                   update method; eq(o) is o.id == this.id. draw() appends ["draw", cls, id] to the
//                                   recorder and returns a new div with textContent id and data-el "k<seq>" (seq the
//                                   recorder's count, from 1); update(dom, old) appends ["update", cls, id,
//                                   old.constructor.name, old.id, dom's data-el], sets dom's textContent to id when it
//                                   returns true, and returns its value]
//   layer.config {above, cls?, source: expr, rec: expr, ret?, updateOnDocViewUpdate?: arg, mount?, destroy?}
//                                   [a new LayerConfig: above as given; class cls when present; markers(view) appends
//                                   ["markers"] to the recorder and returns source.value, or, when source.value is
//                                   {throw: m}, throws new Error(m); update(u, dom) appends ["update", {geometry:
//                                   u.geometryChanged, doc: u.docChanged, sel: u.selectionSet, viewport:
//                                   u.viewportChanged, transactions: u.transactions.length, domIsLayer: dom has class
//                                   cm-layer}] and returns ret (false when absent); updateOnDocViewUpdate set when
//                                   present; mount "record": mount(dom, view) appends ["mount", {domIsLayer,
//                                   children: dom.childElementCount, viewHasDocView: !!view.docView}], mount "stray"
//                                   does the same and then appends a <span class="mine"> to dom, mount "zIndex"
//                                   (added by the second sample fix run, gen-fix-s2.ts) does the same as "record" and
//                                   then sets dom.style.zIndex to "7"; destroy true:
//                                   destroy(dom, view) appends ["destroy", {connected: dom.isConnected, domIsLayer,
//                                   isView: view instanceof EditorView}]] {api, callbacks, internal}: viewHasDocView
//                                   reads the view's internal docView
// RectangleMarker (layer.ts:30-83) {api}
//   marker.rect {cls, left, top, width, height}   [new RectangleMarker(cls, left, top, width, height)]
//   marker.fields {of: expr}        [[className, left, top, width, height] of a RectangleMarker] {api, internal}:
//                                   className is a private field
//   marker.eq {a: expr, b: expr}    [a.eq(b)]
//   marker.draw {of: expr}          [of.draw(): the element]
//   marker.update {of: expr, dom: expr, prev: expr}   [of.update(dom, prev)]
//   marker.forRange {view: expr, cls, range: expr}   [RectangleMarker.forRange(view, cls, range), each marker as
//                                   marker.fields gives it] {api, internal}
// Selections, extensions, state {api}
//   selection.cursor {pos: arg, assoc?}   [EditorSelection.cursor(pos, assoc)] pos (pos)
//   selection.range {anchor: arg, head: arg, assoc?}   [EditorSelection.range(anchor, head, undefined, undefined,
//                                   assoc)] anchor, head (pos)
//   selection.create {ranges: [expr], main?}   [EditorSelection.create(ranges, main)]
//   state.create {doc?, selection?: expr, extensions: [arg]}   [EditorState.create({doc, selection, extensions}),
//                                   doc and selection left out when absent]
//   state.update {state: expr, spec: arg}   [state.update(spec).state] spec as view.dispatch reads it
//   state.nativeSelectionHidden {state: expr}   [state.facet(nativeSelectionHidden)] {internal}: the facet is not
//                                   exported (extension.ts)
//   drawSelection.config {state: expr}   [getDrawSelectionConfig(state)]
//   ext.drawSelection {config?: arg}   [drawSelection() or drawSelection(config)]
//   ext.scrollPastEnd {}            [scrollPastEnd()]
//   ext.layer {config: expr}        [layer(config)]
//   ext.length {of: expr}           [the extension array's length]
//   ext.theme {spec}                [EditorView.theme(spec)]
//   ext.lineWrapping {}             [EditorView.lineWrapping]
//   ext.contentAttributes {attrs}   [EditorView.contentAttributes.of(attrs)]
//   ext.lineSeparator {sep}         [EditorState.lineSeparator.of(sep)]
//   ext.multipleSelections {}       [EditorState.allowMultipleSelections.of(true)]
//   ext.tabSize {size}              [EditorState.tabSize.of(size)]
//   ext.decorations {set: expr}     [EditorView.decorations.of(set)]
//   ext.exceptionSink {log: expr}   [EditorView.exceptionSink.of(e => log.push(String(e)))] {api, callbacks}
//   compartment.make {}             [new Compartment]
//   compartment.of {comp: expr, ext: arg}   [comp.of(ext)]
//   effect.reconfigure {comp: expr, ext: arg}   [comp.reconfigure(ext)]
//   effect.scrollIntoView {pos: arg, y?}   [EditorView.scrollIntoView(pos, {y}) ({} when y is absent)] pos (pos)
//   toggle.make {from, to, cls}     [{field, effect}: a StateField of a DecorationSet, empty at first, that an effect
//                                   of the new StateEffect type sets to a mark of class cls over from-to (value true)
//                                   or empties (false), provided to EditorView.decorations] from, to (pos)
//   toggle.ext {of: expr}           [the toggle's field]
//   toggle.effect {of: expr, on}    [the toggle's effect type .of(on)]
// Decorations and widgets {api}
//   widget.block {height}           [a new client WidgetType drawing a div of class blk and that height in pixels;
//                                   estimatedHeight height; eq compares heights]
//   widget.inline {breaks, br?, hidden?}   [a new client WidgetType drawing a span "W" (an inline-block of height
//                                   (breaks + 1) * 22 px when breaks > 0), or, when br is true, a span holding
//                                   breaks + 1 "W" separated by <br> elements (breaks real visual line breaks);
//                                   when hidden is true the span has display none (no client rects, so cm6
//                                   measures no coordinates in it); lineBreaks breaks; eq compares all three]
//   decoration.widget {spec: arg}   [Decoration.widget(spec)]
//   decoration.replace {spec: arg}  [Decoration.replace(spec)]
//   deco.range {deco: expr, from, to?}   [deco.range(from) or deco.range(from, to)] from, to (pos)
//   decoration.set {of: [expr]}     [Decoration.set(of)]
// Views {api}
//   view.mount {state: expr, detached?}   [new EditorView({state, parent}): parent the page's <div id="editor">, or a
//                                   new div outside the document when detached is true]
//   view.destroy {view: expr}       [view.destroy(); undefined]
//   view.dispatch {view: expr, spec: arg}   [view.dispatch(spec); undefined] spec.changes: from, to (pos), each
//                                   insert's length (pos); spec.selection given as data: anchor, head (pos)
//   view.dispatchAll {view: expr, specs: [arg]}   [one transaction per spec, each built from the state the one
//                                   before produced (view.state.update(spec1), then its .state.update(spec2), ...),
//                                   all dispatched together as view.dispatch([tr1, tr2, ...]): several transactions
//                                   in one update (view.dispatch(...specs) would merge the specs into one
//                                   transaction, mirrors/cm6/view/src/editorview.ts:240-244); undefined] each spec
//                                   as view.dispatch, its positions in the document the transaction before left
//   view.requestMeasure {view: expr}   [view.requestMeasure(); undefined]
//   view.scroll {view: expr, top?: arg, left?: arg}   [view.scrollDOM.scrollTop = top, scrollLeft = left, for the
//                                   ones given; undefined]
//   view.coordsAtPos {view: expr, pos: arg, side?}   [{left, right, top, bottom} of view.coordsAtPos(pos, side), or
//                                   null] pos (pos)
//   view.viewport {view: expr}      [{from, to} of view.viewport] (pos, both)
//   view.visibleRanges {view: expr} [[from, to] of each of view.visibleRanges] (pos, every member)
//   view.bidiSpans {view: expr, line}   [[from, to, level] of each span of view.bidiSpans(doc.line(line))] from, to
//                                   (pos, offsets from the line's start)
//   view.blocks {view: expr}        [for each of view.viewportLineBlocks: [from, to, top, bottom, type,
//                                   widgetLineBreaks], type the BlockType number or, for a line block split by block
//                                   widgets, the list of [from, to, type, top, bottom] of its parts] from, to (pos)
//   view.elementAtHeight {view: expr, height: arg}   [[from, to, type, top, bottom] of view.elementAtHeight(height)]
//                                   from, to (pos)
//   view.geometry {view: expr}      [{scroller: {left, top, right, bottom, clientWidth, clientHeight, scrollTop,
//                                   scrollLeft} of view.scrollDOM, content: {left, top, right, bottom} of
//                                   view.contentDOM's rect, documentTop, documentPadding, scaleX, scaleY,
//                                   textDirection, lineWrapping, defaultLineHeight, defaultCharacterWidth}]
//   view.wrapPoints {view: expr, from: arg, to: arg}   [the positions q with from < q < to, in order, where
//                                   view.coordsAtPos(q, -1) and view.coordsAtPos(q, 1) are both non-null and have
//                                   different tops: the soft-wrap points of a wrapped line] from, to (pos); result
//                                   (pos, every member)
//   view.elementRect {view: expr, selector}   [{left, right, top, bottom} of the first element matching selector in
//                                   view.contentDOM, its getBoundingClientRect()] {api}
//   view.scrollerChildren {view: expr}   [the className of each child element of view.scrollDOM, in order]
//   view.contentAttr {view: expr, name}   [view.contentDOM.getAttribute(name)]
//   view.layer {view: expr, cls}    [the view's layer element of class cls (view.scrollDOM.querySelector("." + cls)):
//                                   {present: false} when there is none, else {present, className, ariaHidden,
//                                   parentIsScroller, zIndex, display, animationName, animationDuration, transform
//                                   (each the element's inline style property), style: its style attribute,
//                                   zIndexes: the inline z-index of every element of class cls under view.scrollDOM,
//                                   in document order}]
//   view.layerKids {view: expr, cls}   [for each child element of that layer element: [data-el or null, className,
//                                   textContent, style attribute]]
//   view.layerElement {view: expr, cls}   [that layer element itself, for `same`] {api, identity}
//   vs.editorHeight {view: expr}    [view.viewState.editorHeight] {internal}
// Plugins
//   scrollPastEnd.value {view: expr, ext: expr}   [{height, attrs} of the value view.plugin(ext[0]) gives (ext a
//                                   scrollPastEnd() extension, whose first member is the plugin), or null] {api,
//                                   internal}: height and attrs are fields of the plugin's class
//   plugin.crash {view: expr, ext: expr}   [replaces the update method of that plugin value with one that throws
//                                   Error("boom"), so that the view's next update deactivates the plugin; undefined]
//                                   {internal}
// Ops of S4 (docs/parity/ferrum-view/oracle/cm6/layer/gen-s4.ts, the matcher's generator)
//   state.styleRules {state: expr}  [for each StyleModule of state.facet(styleModule), in the facet's order, the list
//                                   of its CSS rule strings (StyleModule.rules)] {internal}: the facet is not exported
//                                   (extension.ts) and rules is a field of style-mod's class; the theme's scope class
//                                   (U+037C and a counter) is part of each string
//   view.focus {view: expr}         [view.focus(); undefined] {api}
//   view.hasFocus {view: expr}      [view.hasFocus] {api}
//   view.className {view: expr}     [view.dom.className] {api}
//   view.styleOf {view: expr, selector, props: [name]}   [for each element matching selector under view.dom
//                                   (querySelectorAll, document order), an object holding getComputedStyle(element)
//                                   [name] for each name of props] {api}
// Ops of the survivor run (docs/parity/ferrum-view/oracle/cm6/layer/gen-mut.ts, S4 survivors)
//   marker.client with cls "KC"     [a client LayerMarker of a fourth class: eq(o) is o.id == this.id; draw() as KA's;
//                                   update(dom, old) appends ["update", "KC", id, old's id or null when old is null or
//                                   undefined, dom's data-el or, when it has none, its className], sets dom's
//                                   textContent to id and returns true: it reads nothing else of old] {api, callbacks}
// Ops of the run "what the design's readers found" (docs/parity/ferrum-view/oracle/cm6/layer/gen-fix-2.ts)
//   marker.client with cls "KE"     [a client LayerMarker of a fifth class whose eq returns the argument `eq` whatever it
//                                   is given: eq(o) appends ["eq", id, o.id, o === this]; update(dom, old) appends
//                                   ["update", id, old.id, old === this, dom's data-el] and returns `upd`, and with upd
//                                   null the marker has no update method; draw() as KA's] {api, callbacks}
//   view.layerKidRects {view: expr, cls}   [for each child element of the view's layer element of class cls, the
//                                   {left, right, top, bottom} of its getBoundingClientRect()] {api}
// Ops of the combinations run (docs/parity/ferrum-view/oracle/cm6/layer/gen-combo.ts; Q188: decorations that follow
// the document)
//   ext.decorationsField {of: [expr]}   [a StateField whose first value is Decoration.set(of, true) (the ranges deco.range
//                                   built, sorted by cm6) and which maps its value through each transaction's changes
//                                   (value.map(tr.changes), as mirrors/cm6/language/src/fold.ts:105 and :128 keep their
//                                   sets), provided to EditorView.decorations] {api}: the ranges' from and to (pos) are
//                                   in the document of the state the field is created in
// Ops of the S5 combinations run (gen-combo.ts: a mark or line of a class that follows the document, Q194 of
// docs/decisions/ferrum-view.md "2026-12-30 · S5 call 1")
//   decoration.mark {spec: arg}     [Decoration.mark(spec)] {api}: gen-combo.ts gives {class}, put in
//                                   ext.decorationsField through deco.range
//   decoration.line {spec: arg}     [Decoration.line(spec)] {api}: the same, its range at a line's start
import {EditorView, layer, LayerMarker, RectangleMarker, drawSelection, getDrawSelectionConfig, scrollPastEnd,
  Decoration, WidgetType, DecorationSet, ViewUpdate} from "@codemirror/view"
import {EditorState, EditorSelection, Compartment, StateEffect, StateField} from "@codemirror/state"
import {nativeSelectionHidden, styleModule} from "../../../../../../.harness/view/cm6/view/src/extension"
import {Language, Program, markRead} from "@harness/program"
import {browserOps} from "@harness/page"

const isExpr = (x: any) => !!x && typeof x == "object" && !Array.isArray(x) && ("$" in x || "op" in x)
/** An `arg`: an expression's value, or the data as it is (read whole). */
const A = (p: Program, x: any) => { if (isExpr(x)) return p.ev(x); markRead(x); return x }
const rect = (r: any) => r ? {left: r.left, right: r.right, top: r.top, bottom: r.bottom} : null
const editorParent = () => document.getElementById("editor")!
const fields = (m: any) => [m.className, m.left, m.top, m.width, m.height]
const layerOf = (v: EditorView, cls: string) => v.scrollDOM.querySelector("." + cls) as HTMLElement | null

type Rec = {calls: any[], seq: number}
class KA implements LayerMarker {
  constructor(readonly id: any, readonly upd: boolean, readonly rec: Rec) {}
  eq(o: any) { return o.id == this.id }
  draw() { return drawClient(this.rec, "KA", this.id) }
  update(dom: HTMLElement, old: any) { return updateClient(this.rec, "KA", this.id, this.upd, dom, old) }
}
class KB implements LayerMarker {
  constructor(readonly id: any, readonly rec: Rec) {}
  eq(o: any) { return o.id == this.id }
  draw() { return drawClient(this.rec, "KB", this.id) }
  update(dom: HTMLElement, old: any) { return updateClient(this.rec, "KB", this.id, true, dom, old) }
}
class KC implements LayerMarker {
  constructor(readonly id: any, readonly rec: Rec) {}
  eq(o: any) { return o.id == this.id }
  draw() { return drawClient(this.rec, "KC", this.id) }
  update(dom: HTMLElement, old: any) {
    this.rec.calls.push(["update", "KC", this.id, old == null ? null : old.id, dom.dataset.el ?? dom.className])
    dom.textContent = String(this.id)
    return true
  }
}
class KE implements LayerMarker {
  update?: (dom: HTMLElement, old: any) => boolean
  constructor(readonly id: any, readonly same: boolean, upd: boolean | null, readonly rec: Rec) {
    if (upd !== null) this.update = (dom, old) => { rec.calls.push(["update", id, old.id, old === this, dom.dataset.el ?? null]); return upd }
  }
  eq(o: any) { this.rec.calls.push(["eq", this.id, o.id, o === this]); return this.same }
  draw() { return drawClient(this.rec, "KE", this.id) }
}
class KN implements LayerMarker {
  constructor(readonly id: any, readonly rec: Rec) {}
  eq(o: any) { return o.id == this.id }
  draw() { return drawClient(this.rec, "KN", this.id) }
}
function drawClient(rec: Rec, cls: string, id: any) {
  const e = document.createElement("div")
  e.dataset.el = "k" + (++rec.seq); e.textContent = String(id)
  rec.calls.push(["draw", cls, id])
  return e
}
function updateClient(rec: Rec, cls: string, id: any, ret: boolean, dom: HTMLElement, old: any) {
  rec.calls.push(["update", cls, id, old.constructor.name, old.id, dom.dataset.el ?? null])
  if (ret) dom.textContent = String(id)
  return ret
}

class Block extends WidgetType {
  constructor(readonly h: number) { super() }
  eq(o: Block) { return o.h == this.h }
  toDOM() { const d = document.createElement("div"); d.style.height = this.h + "px"; d.className = "blk"; return d }
  get estimatedHeight() { return this.h }
}
class Inline extends WidgetType {
  constructor(readonly breaks: number, readonly br: boolean, readonly hidden: boolean) { super() }
  eq(o: Inline) { return o.breaks == this.breaks && o.br == this.br && o.hidden == this.hidden }
  toDOM() {
    const s = document.createElement("span"); s.textContent = "W"
    if (this.hidden) s.style.display = "none"
    if (this.br) { for (let i = 0; i < this.breaks; i++) { s.appendChild(document.createElement("br")); s.appendChild(document.createTextNode("W")) } }
    else if (this.breaks) { s.style.display = "inline-block"; s.style.height = (this.breaks + 1) * 22 + "px" }
    return s
  }
  get lineBreaks() { return this.breaks }
}

let tagSeq = 0

export const lang = browserOps(new Language("layer", ["engine", "case", "variant", "seed", "note"]))
const o = (name: string, kinds: any[], run: (a: any, p: Program) => any) => lang.op(name, kinds, run)

// values the program builds
o("repeat", ["harness"], a => String(a.text).repeat(a.count))
o("add", ["harness"], (a, p) => a.of.reduce((s: number, x: any) => s + A(p, x), 0))
o("recorder.make", ["harness"], () => ({calls: [], seq: 0}))
o("recorder.take", ["harness", "callbacks"], (a, p) => (p.ev(a.of) as Rec).calls.splice(0))
o("box.make", ["harness"], (a, p) => ({value: A(p, a.value)}))
o("box.set", ["harness"], (a, p) => { p.ev(a.of).value = A(p, a.value); return undefined })
o("dom.describe", ["harness"], (a, p) => { const d = p.ev(a.of); return {tag: d.nodeName, cls: d.className, style: d.getAttribute("style")} })
o("layer.tag", ["harness"], (a, p) => {
  const dom = layerOf(p.ev(a.view), a.cls)!
  for (const c of Array.from(dom.children) as HTMLElement[]) if (!c.dataset.el) c.dataset.el = "e" + (++tagSeq)
  return undefined
})

// client markers and layer configurations
o("marker.client", ["api", "callbacks"], (a, p) => {
  const rec: Rec = p.ev(a.rec)
  if (a.cls == "KA") return new KA(a.id, "upd" in a ? !!a.upd : true, rec)
  if (a.cls == "KB") return new KB(a.id, rec)
  if (a.cls == "KN") return new KN(a.id, rec)
  if (a.cls == "KC") return new KC(a.id, rec)
  if (a.cls == "KE") return new KE(a.id, a.eq, a.upd, rec)
  throw new Error("marker.client: unknown class " + a.cls)
})
o("layer.config", ["api", "callbacks", "internal"], (a, p) => {
  const box = p.ev(a.source), rec: Rec = p.ev(a.rec), ret = "ret" in a ? a.ret : false
  const cfg: any = {
    above: a.above,
    markers: () => {
      rec.calls.push(["markers"])
      const v = box.value
      if (v && !Array.isArray(v) && typeof v.throw == "string") throw new Error(v.throw)
      return v
    },
    update: (u: ViewUpdate, dom: HTMLElement) => {
      rec.calls.push(["update", {geometry: u.geometryChanged, doc: u.docChanged, sel: u.selectionSet, viewport: u.viewportChanged,
        transactions: u.transactions.length, domIsLayer: dom.classList.contains("cm-layer")}])
      return ret
    },
  }
  if ("cls" in a) cfg.class = a.cls
  if ("updateOnDocViewUpdate" in a) cfg.updateOnDocViewUpdate = A(p, a.updateOnDocViewUpdate)
  if ("mount" in a) {
    const stray = a.mount == "stray", zIndex = a.mount == "zIndex"
    if (!stray && !zIndex && a.mount != "record") throw new Error("layer.config: mount " + a.mount)
    cfg.mount = (dom: HTMLElement, view: EditorView) => {
      rec.calls.push(["mount", {domIsLayer: dom.classList.contains("cm-layer"), children: dom.childElementCount, viewHasDocView: !!(view as any).docView}])
      if (stray) { const s = document.createElement("span"); s.className = "mine"; dom.appendChild(s) }
      if (zIndex) dom.style.zIndex = "7"
    }
  }
  if (a.destroy) cfg.destroy = (dom: HTMLElement, view: EditorView) => {
    rec.calls.push(["destroy", {connected: dom.isConnected, domIsLayer: dom.classList.contains("cm-layer"), isView: view instanceof EditorView}])
  }
  return cfg
})

// RectangleMarker
o("marker.rect", ["api"], a => new RectangleMarker(a.cls, a.left, a.top, a.width, a.height))
o("marker.fields", ["api", "internal"], (a, p) => fields(p.ev(a.of)))
o("marker.eq", ["api"], (a, p) => p.ev(a.a).eq(p.ev(a.b)))
o("marker.draw", ["api"], (a, p) => p.ev(a.of).draw())
o("marker.update", ["api"], (a, p) => p.ev(a.of).update(p.ev(a.dom), p.ev(a.prev)))
o("marker.forRange", ["api", "internal"], (a, p) => RectangleMarker.forRange(p.ev(a.view), a.cls, p.ev(a.range)).map(fields))

// selections, extensions, state
o("selection.cursor", ["api"], (a, p) => "assoc" in a ? EditorSelection.cursor(A(p, a.pos), a.assoc) : EditorSelection.cursor(A(p, a.pos)))
o("selection.range", ["api"], (a, p) => {
  const anchor = A(p, a.anchor), head = A(p, a.head)
  return "assoc" in a ? EditorSelection.range(anchor, head, undefined, undefined, a.assoc) : EditorSelection.range(anchor, head)
})
o("selection.create", ["api"], (a, p) => "main" in a ? EditorSelection.create(p.evs(a.ranges), a.main) : EditorSelection.create(p.evs(a.ranges)))
o("state.create", ["api"], (a, p) => EditorState.create({...("doc" in a ? {doc: a.doc} : {}), ...("selection" in a ? {selection: p.ev(a.selection)} : {}),
  extensions: a.extensions.map((x: any) => A(p, x))}))
o("state.update", ["api"], (a, p) => p.ev(a.state).update(A(p, a.spec)).state)
o("state.nativeSelectionHidden", ["internal"], (a, p) => p.ev(a.state).facet(nativeSelectionHidden))
o("drawSelection.config", ["api"], (a, p) => getDrawSelectionConfig(p.ev(a.state)))
o("ext.drawSelection", ["api"], (a, p) => "config" in a ? drawSelection(A(p, a.config)) : drawSelection())
o("ext.scrollPastEnd", ["api"], () => scrollPastEnd())
o("ext.layer", ["api"], (a, p) => layer(p.ev(a.config)))
o("ext.length", ["api"], (a, p) => p.ev(a.of).length)
o("ext.theme", ["api"], a => { markRead(a.spec); return EditorView.theme(a.spec) })
o("ext.lineWrapping", ["api"], () => EditorView.lineWrapping)
o("ext.contentAttributes", ["api"], a => { markRead(a.attrs); return EditorView.contentAttributes.of(a.attrs) })
o("ext.lineSeparator", ["api"], a => EditorState.lineSeparator.of(a.sep))
o("ext.multipleSelections", ["api"], () => EditorState.allowMultipleSelections.of(true))
o("ext.tabSize", ["api"], a => EditorState.tabSize.of(a.size))
o("ext.decorations", ["api"], (a, p) => EditorView.decorations.of(p.ev(a.set)))
o("ext.exceptionSink", ["api", "callbacks"], (a, p) => { const log = p.ev(a.log); return EditorView.exceptionSink.of((e: any) => { log.push(String(e)) }) })
o("compartment.make", ["api"], () => new Compartment)
o("compartment.of", ["api"], (a, p) => p.ev(a.comp).of(A(p, a.ext)))
o("effect.reconfigure", ["api"], (a, p) => p.ev(a.comp).reconfigure(A(p, a.ext)))
o("effect.scrollIntoView", ["api"], (a, p) => EditorView.scrollIntoView(A(p, a.pos), "y" in a ? {y: a.y} : {}))
o("toggle.make", ["api"], a => {
  const effect = StateEffect.define<boolean>(), from = a.from, to = a.to, cls = a.cls
  const field = StateField.define<DecorationSet>({
    create: () => Decoration.none,
    update: (d, tr) => { for (const e of tr.effects) if (e.is(effect)) d = e.value ? Decoration.set([Decoration.mark({class: cls}).range(from, to)]) : Decoration.none; return d },
    provide: f => EditorView.decorations.from(f)})
  return {field, effect}
})
o("toggle.ext", ["api"], (a, p) => p.ev(a.of).field)
o("toggle.effect", ["api"], (a, p) => p.ev(a.of).effect.of(a.on))

// decorations and widgets
o("widget.block", ["api"], a => new Block(a.height))
o("widget.inline", ["api"], a => new Inline(a.breaks, a.br === true, a.hidden === true))
o("decoration.widget", ["api"], (a, p) => Decoration.widget(A(p, a.spec)))
o("decoration.replace", ["api"], (a, p) => Decoration.replace(A(p, a.spec)))
o("deco.range", ["api"], (a, p) => { const d = p.ev(a.deco); return "to" in a ? d.range(a.from, a.to) : d.range(a.from) })
o("decoration.set", ["api"], (a, p) => Decoration.set(p.evs(a.of)))

// views
o("view.mount", ["api"], (a, p) => new EditorView({state: p.ev(a.state), parent: a.detached ? document.createElement("div") : editorParent()}))
o("view.destroy", ["api"], (a, p) => { p.ev(a.view).destroy(); return undefined })
o("view.dispatch", ["api"], (a, p) => { p.ev(a.view).dispatch(A(p, a.spec)); return undefined })
o("view.dispatchAll", ["api"], (a, p) => {
  const v = p.ev(a.view), trs: any[] = []
  let st = v.state
  for (const x of a.specs) { const tr = st.update(A(p, x)); trs.push(tr); st = tr.state }
  v.dispatch(trs); return undefined
})
o("view.requestMeasure", ["api"], (a, p) => { p.ev(a.view).requestMeasure(); return undefined })
o("view.scroll", ["api"], (a, p) => {
  const d = p.ev(a.view).scrollDOM
  if ("top" in a) d.scrollTop = A(p, a.top)
  if ("left" in a) d.scrollLeft = A(p, a.left)
  return undefined
})
o("view.coordsAtPos", ["api"], (a, p) => rect("side" in a ? p.ev(a.view).coordsAtPos(A(p, a.pos), a.side) : p.ev(a.view).coordsAtPos(A(p, a.pos))))
o("view.viewport", ["api"], (a, p) => { const v = p.ev(a.view).viewport; return {from: v.from, to: v.to} })
o("view.visibleRanges", ["api"], (a, p) => p.ev(a.view).visibleRanges.map((r: any) => [r.from, r.to]))
o("view.bidiSpans", ["api"], (a, p) => { const v = p.ev(a.view); return v.bidiSpans(v.state.doc.line(a.line)).map((s: any) => [s.from, s.to, s.level]) })
o("view.blocks", ["api"], (a, p) => p.ev(a.view).viewportLineBlocks.map((b: any) => [b.from, b.to, b.top, b.bottom,
  Array.isArray(b.type) ? b.type.map((t: any) => [t.from, t.to, t.type, t.top, t.bottom]) : b.type, b.widgetLineBreaks]))
o("view.elementAtHeight", ["api"], (a, p) => { const e = p.ev(a.view).elementAtHeight(A(p, a.height)); return [e.from, e.to, e.type, e.top, e.bottom] })
o("view.geometry", ["api"], (a, p) => {
  const v: EditorView = p.ev(a.view), s = v.scrollDOM, sr = s.getBoundingClientRect(), c = v.contentDOM.getBoundingClientRect()
  return {scroller: {left: sr.left, top: sr.top, right: sr.right, bottom: sr.bottom, clientWidth: s.clientWidth, clientHeight: s.clientHeight,
    scrollTop: s.scrollTop, scrollLeft: s.scrollLeft}, content: {left: c.left, top: c.top, right: c.right, bottom: c.bottom},
    documentTop: v.documentTop, documentPadding: {top: v.documentPadding.top, bottom: v.documentPadding.bottom}, scaleX: v.scaleX, scaleY: v.scaleY,
    textDirection: v.textDirection, lineWrapping: v.lineWrapping, defaultLineHeight: v.defaultLineHeight, defaultCharacterWidth: v.defaultCharacterWidth}
})
o("view.wrapPoints", ["api"], (a, p) => {
  const v: EditorView = p.ev(a.view), from = A(p, a.from), to = A(p, a.to), out: number[] = []
  for (let q = from + 1; q < to; q++) { const b = v.coordsAtPos(q, -1), f = v.coordsAtPos(q, 1); if (b && f && b.top != f.top) out.push(q) }
  return out
})
o("view.elementRect", ["api"], (a, p) => rect(p.ev(a.view).contentDOM.querySelector(a.selector)!.getBoundingClientRect()))
o("view.scrollerChildren", ["api"], (a, p) => Array.from(p.ev(a.view).scrollDOM.children).map((c: any) => c.className))
o("view.contentAttr", ["api"], (a, p) => p.ev(a.view).contentDOM.getAttribute(a.name))
o("view.layer", ["api"], (a, p) => {
  const v: EditorView = p.ev(a.view), d = layerOf(v, a.cls)
  if (!d) return {present: false}
  return {present: true, className: d.className, ariaHidden: d.getAttribute("aria-hidden"), parentIsScroller: d.parentNode === v.scrollDOM,
    zIndex: d.style.zIndex, display: d.style.display, animationName: d.style.animationName, animationDuration: d.style.animationDuration,
    transform: d.style.transform, style: d.getAttribute("style"),
    zIndexes: Array.from(v.scrollDOM.querySelectorAll("." + a.cls)).map((e: any) => e.style.zIndex)}
})
o("view.layerKids", ["api"], (a, p) => Array.from(layerOf(p.ev(a.view), a.cls)!.children).map((c: any) =>
  [c.dataset.el ?? null, c.className, c.textContent, c.getAttribute("style")]))
o("view.layerKidRects", ["api"], (a, p) => Array.from(layerOf(p.ev(a.view), a.cls)!.children).map((c: any) => rect(c.getBoundingClientRect())))
o("view.layerElement", ["api", "identity"], (a, p) => layerOf(p.ev(a.view), a.cls))
o("vs.editorHeight", ["internal"], (a, p) => (p.ev(a.view) as any).viewState.editorHeight)

// plugins
o("scrollPastEnd.value", ["api", "internal"], (a, p) => {
  const v = p.ev(a.view).plugin(p.ev(a.ext)[0])
  return v ? {height: v.height, attrs: {...v.attrs}} : null
})
o("plugin.crash", ["internal"], (a, p) => {
  const v = p.ev(a.view).plugin(p.ev(a.ext)[0])
  v.update = () => { throw new Error("boom") }
  return undefined
})

// S4 ops
o("state.styleRules", ["internal"], (a, p) => (p.ev(a.state) as EditorState).facet(styleModule).map((m: any) => [...m.rules]))
o("view.focus", ["api"], (a, p) => { p.ev(a.view).focus(); return undefined })
o("view.hasFocus", ["api"], (a, p) => p.ev(a.view).hasFocus)
o("view.className", ["api"], (a, p) => p.ev(a.view).dom.className)
o("view.styleOf", ["api"], (a, p) => {
  markRead(a.props)
  return Array.from((p.ev(a.view) as EditorView).dom.querySelectorAll(a.selector)).map((e: any) => {
    const cs = getComputedStyle(e), r: any = {}
    for (const n of a.props) r[n] = (cs as any)[n]
    return r
  })
})

// ops of the combinations run
o("ext.decorationsField", ["api"], (a, p) => {
  const set = Decoration.set(p.evs(a.of), true)
  return StateField.define<DecorationSet>({create: () => set, update: (v, tr) => v.map(tr.changes), provide: f => EditorView.decorations.from(f)})
})
o("decoration.mark", ["api"], (a, p) => Decoration.mark(A(p, a.spec)))
o("decoration.line", ["api"], (a, p) => Decoration.line(A(p, a.spec)))

export const run = lang.run
