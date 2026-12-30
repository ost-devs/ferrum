// Fixture interpreter for chunk `decoration` (ferrum-view): decoration.ts (Decoration, its kinds, WidgetType,
// addRange), matchdecorator.ts (MatchDecorator), special-chars.ts (highlightSpecialChars), highlight-space.ts
// (highlightWhitespace, highlightTrailingWhitespace), active-line.ts (highlightActiveLine) and placeholder.ts
// (placeholder). Every fixture of docs/parity/ferrum-view/fixtures/decoration.jsonl stores the `input` this module ran;
// `run(input)` returns the output written beside it. The chunk runs in the page of tools/cm6/browser.ts
// (oracle/cm6/order.json `engines`): the generator is docs/parity/ferrum-view/oracle/cm6/decoration/gen.ts.
//
// An input is a program or a bare expression of the language of tools/cm6/program.ts (its header: steps, variables,
// `if`, `out`, the language's ops, kinds, ops between steps). The chunk has no setup keys: a program mounts its views
// with `view.mount` on the page's <div id="editor"> (tools/cm6/browser.ts) and moves the runner's clock with
// `clock.advance` (a mounted view measures only when the clock moves: before it, defaultCharacterWidth is 7).
// Descriptive keys that no op reads: `engine` (the page's stamp, tools/cm6/browser.ts `stamp`), `case` (the case's
// name in the generator), `seed`, `note`.
//
// Arguments. An argument written `arg` is an <expr> (evaluated) or data (used as it is, read whole); every other
// argument is data, except those written `expr`, which are always expressions. Objects given as data reach cm6 as they
// are: a spec built with `record` (tools/cm6/program.ts) holds evaluated members (a widget, a regexp, a function).
// Positions. (pos) marks an argument or result that is a position, an offset or a length in UTF-16 code units passing
// between the program and cm6; each has its row in docs/parity/ferrum-view/raw/decoration-positions.jsonl, which names
// the text it is measured on. Startsides, endsides, map modes, block types, code points, column widths in pixels,
// coordinates in pixels and counts are not positions.
//
// Ops of the chunk (result in brackets; kinds in braces).
// The language's browser ops (tools/cm6/page.ts, registered by browserOps): clock.advance {ms} {harness}; page.resize
//   {width, height} (between) {harness}, used by gen-combo.ts; input.key, input.text, input.compose, input.mouse and the
//   other between ops of page.ts {harness}: registered, not used by this chunk's fixtures.
// Values the program builds
//   regexp {source, flags}          [new RegExp(source, flags)] {harness}
//   repeat {text, count}            [text.repeat(count)] {harness}
//   assign {of: expr, key, value: arg}   [of[key] = value; undefined]: changes an object the program built (a spec
//                                   or attributes object after cm6 received it) {harness}
//   dom.element {tag, text?, style?}   [a new element of that tag, its textContent text, each style property of the
//                                   data object `style` set on element.style] {harness}
//   dom.firstChild {of: expr}       [of.firstChild] {harness}
//   dom.node {kind, text?}          [a new node that is not an element: kind "comment" a Comment holding text (""
//                                   when absent), kind "fragment" an empty DocumentFragment] {harness}
//   dom.describe {of: expr}         [the description of an element: {tag: nodeName, text: textContent, cls:
//                                   className, title, aria: getAttribute("aria-label"), hidden:
//                                   getAttribute("aria-hidden"), editable: contentEditable, width: style.width,
//                                   pointerEvents: style.pointerEvents, child: firstChild's nodeName or null}]
//                                   {harness}
//   fn.render {tag?, returnNull?}   [a render function for highlightSpecialChars: each call (code, description,
//                                   placeholder) is appended to its record; it returns null when returnNull is true,
//                                   else a new element of `tag` ("b" when absent) whose textContent is the
//                                   placeholder] {callbacks}
//   fn.content {tag, text}          [a placeholder content function: each call is counted; it returns a new element of
//                                   `tag` with textContent text] {callbacks}
//   fn.calls {of: expr}             [the calls recorded by a function of fn.render (a list of [code, description,
//                                   placeholder]) or the number of calls of a function of fn.content] {callbacks}
//   widget.make {cls, id?, estimatedHeight?, lineBreaks?, className?}   [a new client widget: cls "V" a WidgetType
//                                   subclass that overrides only toDOM (an empty span); cls "E" one that overrides
//                                   toDOM (an empty span) and the internal getter editable (returning true); cls "W"
//                                   one whose eq compares `id` (other.id == this.id) and whose getters estimatedHeight
//                                   and lineBreaks return the given values (-1 and 0 when absent); cls "W2" a subclass
//                                   of W with no member of its own. With className (cls "V" or "E"), toDOM's span gets
//                                   that className, for view.query] {api}
// Decorations (decoration.ts) {api}
//   decoration.mark {spec: arg}     [Decoration.mark(spec)]
//   decoration.widget {spec: arg}   [Decoration.widget(spec)]
//   decoration.replace {spec: arg}  [Decoration.replace(spec)]
//   decoration.line {spec: arg}     [Decoration.line(spec)]
//   decoration.none {}              [Decoration.none]
//   rangeset.empty {}               [RangeSet.empty (state)]
//   decoration.set {of: [arg] | expr, sort?}   [Decoration.set(of), with sort passed when present: `of` given as an
//                                   array is a new array of its members' values; given as an expression, its value
//                                   (one Range) is passed]
//   deco.range {deco: expr, from, to?}   [deco.range(from) or deco.range(from, to)] from, to (pos)
//   range.fields {of: expr}         [[range.from, range.to]] (pos, both)
//   deco.sides {of: expr}           [{startSide, endSide, point, mapMode}]
//   deco.spec {of: expr}            [deco.spec]
//   deco.widget {of: expr}          [deco.widget]
//   deco.eq {a: expr, b: expr}      [a.eq(b)]
//   set.list {of: expr}             [for each range of set.iter(), in order: [from, to, value.startSide,
//                                   value.endSide]] from, to (pos)
//   set.values {of: expr}           [the values of set.iter(), in order]
//   set.size {of: expr}             [set.size]
//   set.map {of: expr, changes, length}   [set.map(ChangeSet.of(changes, length))] changes: the ChangeSpec data
//                                   (from, to (pos), and the length of each `insert` string), length (pos)
//   set.update {of: expr, keep}     [set.update({filter: () => keep})]: the second sample fix run
//                                   (gen-fix-s2.ts) added it
// Decoration internals {internal}
//   deco.point {of: expr}           [{block, isReplace, type, heightRelevant, hasHeight: hasHeight()}; type is
//                                   undefined for a decoration that is not a PointDecoration]
//   deco.markAttrs {of: expr}       [{tagName, attrs: a copy of attrs, keys: Object.keys(attrs), nullProto:
//                                   Object.getPrototypeOf(attrs) === null}] of a MarkDecoration
//   deco.attrsObject {of: expr}     [deco.attrs itself, for `same`] {internal, identity}
//   set.hasNextLayer {of: expr}     [set.nextLayer !== RangeSet.empty]
//   addRange {calls}                [r = []; for each [from, to, margin?] of calls: addRange(from, to, r, margin)
//                                   (margin left out when absent); r] calls: from, to (pos); margin (pos); result
//                                   (pos, every member)
// Widgets
//   widget.get {of: expr, name}     [widget[name]] for name estimatedHeight or lineBreaks (lineBreaks a count of
//                                   line breaks, not a position) {api}
//   widget.call {of: expr, method, other?: expr}   [eq(other), updateDOM(null, null, other), coordsAt(null, 0, 0),
//                                   destroy(null) or ignoreEvent(null), by method] {api}
//   widget.toDOM {of: expr, view: expr}   [dom.describe of widget.toDOM(view)] {api}
//   widget.toDOMElement {of: expr, view: expr}   [widget.toDOM(view): the element itself] {api}
//   widget.internal {of: expr, name}   [isHidden, editable, code (SpecialCharWidget's code point), width (TabWidget's
//                                   width in pixels) or the constructor's name ("class"); "render": the widget's
//                                   options.render, for `same`] {internal}
//   widget.compare {a: expr, b: expr}   [a.compare(b)] {internal}
// Extensions and state {api}
//   ext.specialChars {config?: arg} [highlightSpecialChars() or highlightSpecialChars(config)]
//   ext.whitespace {}               [highlightWhitespace()]
//   ext.trailingWhitespace {}       [highlightTrailingWhitespace()]
//   ext.activeLine {}               [highlightActiveLine()]
//   ext.placeholder {content: arg}  [placeholder(content)]
//   ext.decorations {set: expr}     [EditorView.decorations.of(set)]
//   ext.decorationsFn {set: expr}   [EditorView.decorations.of(() => set): the same set given through a function]
//   ext.decorationsField {set: expr}   [a StateField starting at set and mapping it through each transaction's
//                                   changes, provided to EditorView.decorations: the StateField itself, which
//                                   view.field reads]
//   ext.lineSeparator {sep}         [EditorState.lineSeparator.of(sep)]
//   ext.tabSize {size}              [EditorState.tabSize.of(size)]
//   ext.multipleSelections {}       [EditorState.allowMultipleSelections.of(true)]
//   ext.phrases {phrases}           [EditorState.phrases.of(phrases)]: phrases is read whole when the op runs (cm6
//                                   reads a phrase only when a widget asks for it); the combination run added the read
//   ext.theme {spec}                [EditorView.theme(spec)]
//   ext.contentAttributes {attrs}   [EditorView.contentAttributes.of(attrs)]
//   ext.exceptionSink {log: expr}   [EditorView.exceptionSink.of(e => log.push(String(e.message)))]
//   ext.plugin {of: expr}           [the ViewPlugin of an extension: the value itself, or the first member of an
//                                   array that is a ViewPlugin]
//   ext.isArray {of: expr}          [Array.isArray(value)]
//   ext.length {of: expr}           [the extension array's length]
//   compartment.make {}             [new Compartment]
//   compartment.of {comp: expr, ext: arg}   [comp.of(ext)]
//   effect.reconfigure {comp: expr, ext: arg}   [comp.reconfigure(ext)]
//   effect.appendConfig {ext: arg}  [StateEffect.appendConfig.of(ext)]
//   effect.scrollIntoView {pos, y?} [EditorView.scrollIntoView(pos, {y})] pos (pos)
//   selection.create {ranges, main?}   [EditorSelection.create(ranges as EditorSelection.range(anchor, head), main)]
//                                   ranges: [[anchor, head]] (pos, every member)
//   state.create {doc?, extensions: [arg]}   [EditorState.create({doc, extensions}); doc left out when absent]
//   state.docLength {of: expr}      [state.doc.length] (pos)
// Views {api}
//   view.mount {doc: arg, extensions: [arg]}   [new EditorView({doc, extensions, parent: <div id="editor">})]
//   view.destroy {view: expr}       [view.destroy(); undefined]
//   view.dispatch {view: expr, spec: arg}   [view.dispatch(spec); undefined] spec.changes: from, to (pos), each
//                                   insert's length; spec.selection given as data: anchor, head (pos)
//   view.doc {view: expr}           [view.state.doc.toString()]
//   view.docInfo {view: expr}       [{lines: doc.lines, length: doc.length}] length (pos)
//   view.slice {view: expr, from: arg, to: arg}   [view.state.sliceDoc(from, to)] from, to (pos)
//   view.selection {view: expr}     [[anchor, head] of each range of view.state.selection] (pos)
//   view.viewport {view: expr}      [{from, to} of view.viewport] (pos)
//   view.visibleRanges {view: expr} [[from, to] of each of view.visibleRanges] (pos)
//   view.lineBlockFrom {view: expr, pos}   [view.lineBlockAt(pos).from] pos (pos), result (pos)
//   view.charWidth {view: expr}     [{defaultCharacterWidth, scaleX}]
//   view.coordsAtPos {view: expr, pos}   [{left, right, top, bottom} of view.coordsAtPos(pos), or null] pos (pos)
//   view.contentAttr {view: expr, name}   [view.contentDOM.getAttribute(name)]
//   view.query {view: expr, selector}   [dom.describe of each element of view.contentDOM.querySelectorAll(selector)]
//   view.queryElement {view: expr, selector}   [view.contentDOM.querySelector(selector): the element itself, or null,
//                                   for `same`] {harness, identity}
//   view.lineStyle {view: expr}     [{lineHeight, parsed: parseInt(lineHeight), direction} of the computed style of the
//                                   first .cm-line]
//   view.firstChildRect {view: expr, selector, text?}   [{left, right, top, bottom} of the first element matching
//                                   selector in contentDOM: its first child's getBoundingClientRect(), or, with text
//                                   true, the first client rect of a range over that child's contents] {harness}
//   view.plugin {view: expr, plugin: expr}   [view.plugin(plugin) !== null]
//   view.field {view: expr, field: expr}   [view.state.field(field): the field's value, the DecorationSet a field of
//                                   ext.decorationsField holds, read through set.list]: the combination run of S5
//                                   (gen-combo.ts) added it
//   plugin.decorations {view: expr, plugin: expr}   [view.plugin(plugin).decorations, or null when the view has no
//                                   instance of the plugin] {api, internal}: the field of cm6's own plugin values
//                                   (special-chars.ts:96, highlight-space.ts:8, active-line.ts:15, placeholder.ts:40
//                                   through its getter)
//   plugin.decorator {view: expr, plugin: expr}   [{source, flags, boundary: String(boundary) or undefined} of the
//                                   MatchDecorator of highlightSpecialChars' plugin instance] {internal}
// MatchDecorator (matchdecorator.ts)
//   matcher.make {regexp: expr, mode, deco?: expr, adds?, boundary?: expr, maxLength?, throws?}   [a recorder holding
//                                   new MatchDecorator(config)] {api, callbacks}. config.regexp is the regexp;
//                                   boundary and maxLength are passed when present. mode "fn": config.decoration is a
//                                   function that records each call (m, view, pos) as {pos, match: m[0], index:
//                                   m.index, inputLength: m.input.length, input: m.input when inputLength <= 40} and
//                                   returns `deco` (null when absent). mode "deco": config.decoration is `deco`. mode
//                                   "decorate": config.decorate is a function that records the call {pos: from, to,
//                                   match: m[0], index: m.index} and then calls add(at(s), at(e), deco) for each
//                                   [s, ds, e, de] of `adds`, where at(x) is (x == "from" ? from : to) plus ds or de.
//                                   mode "none": neither is passed. With throws true, the function of mode "fn" or
//                                   "decorate" throws new Error("matcher callback") after recording each call.
//                                   Recorded pos, to (pos); index (pos, in m.input); inputLength (pos); adds: ds, de
//                                   (pos). The numbers cm6 passes the functions (pos, to, index) go through
//                                   p.passed("matcher.make", ...) (tools/cm6/program.ts, M114): positions rows with
//                                   `where` "callback"
//   matcher.plugin {matcher: expr, start?: expr}   [a ViewPlugin whose value runs createDeco(view) at construction
//                                   and updateDeco(update, decorations) at each update, with decorations given to the
//                                   view; with `start` (a set), each update runs updateDeco(update, start) instead,
//                                   keeps its own empty set, and records the result. Each update appends to the
//                                   recorder {docChanged, viewportMoved, same: the result === the set passed}, with,
//                                   when start is given, result: {ok: set.list of the result} or {error: {name,
//                                   message}}] {api, callbacks, identity}
//   matcher.createDeco {matcher: expr, view: expr}   [matcher's MatchDecorator.createDeco(view)] {api}
//   matcher.calls {matcher: expr}   [the calls recorded since the last matcher.calls, then cleared] {callbacks}
//   matcher.updates {matcher: expr} [the updates recorded since the last matcher.updates, then cleared] {api,
//                                   callbacks}; result (pos) in a recorded `result`
//   matcher.lastIndex {matcher: expr}   [the lastIndex of the matcher's regexp] {internal}: (pos) in the string exec
//                                   last ran on
import {Decoration, WidgetType, EditorView, ViewPlugin, ViewUpdate, MatchDecorator, highlightSpecialChars,
  highlightWhitespace, highlightTrailingWhitespace, highlightActiveLine, placeholder, DecorationSet} from "@codemirror/view"
import {EditorState, EditorSelection, Compartment, StateEffect, StateField, ChangeSet, RangeSet} from "@codemirror/state"
import {addRange, PointDecoration} from "../../../../../../.harness/view/cm6/view/src/decoration"
import {Language, Program, markRead} from "@harness/program"
import {browserOps} from "@harness/page"

const isExpr = (x: any) => !!x && typeof x == "object" && !Array.isArray(x) && ("$" in x || "op" in x)
/** An `arg`: an expression's value, or the data as it is (read whole). */
const A = (p: Program, x: any) => { if (isExpr(x)) return p.ev(x); markRead(x); return x }
const rect = (r: any) => r ? {left: r.left, right: r.right, top: r.top, bottom: r.bottom} : null
const describe = (d: any) => d ? {tag: d.nodeName, text: d.textContent, cls: d.className ?? null, title: d.title ?? null,
  aria: d.getAttribute?.("aria-label") ?? null, hidden: d.getAttribute?.("aria-hidden") ?? null, editable: d.contentEditable ?? null,
  width: d.style?.width ?? null, pointerEvents: d.style?.pointerEvents ?? null, child: d.firstChild ? d.firstChild.nodeName : null} : null
const list = (s: DecorationSet) => { const r: any[] = []; for (let c = s.iter(); c.value; c.next()) r.push([c.from, c.to, c.value.startSide, c.value.endSide]); return r }
const editorParent = () => document.getElementById("editor")!

class V extends WidgetType {
  constructor(readonly cls?: string) { super() }
  toDOM() { const e = document.createElement("span"); if (this.cls !== undefined) e.className = this.cls; return e }
}
class E extends V { get editable() { return true } }
class W extends WidgetType {
  constructor(readonly id: any, readonly h: number, readonly lb: number) { super() }
  toDOM() { return document.createElement("span") }
  eq(o: W) { return o.id == this.id }
  get estimatedHeight() { return this.h }
  get lineBreaks() { return this.lb }
}
class W2 extends W {}

export const lang = browserOps(new Language("decoration", ["engine", "case", "seed", "note"]))
const o = (name: string, kinds: any[], run: (a: any, p: Program) => any) => lang.op(name, kinds, run)

// values the program builds
o("regexp", ["harness"], a => new RegExp(a.source, a.flags))
o("repeat", ["harness"], a => String(a.text).repeat(a.count))
o("assign", ["harness"], (a, p) => { p.ev(a.of)[a.key] = A(p, a.value); return undefined })
o("dom.element", ["harness"], a => {
  const e = document.createElement(a.tag)
  if ("text" in a) e.textContent = a.text
  if ("style" in a) for (const k of Object.keys(a.style)) (e.style as any)[k] = a.style[k]
  return e
})
o("dom.firstChild", ["harness"], (a, p) => p.ev(a.of).firstChild)
o("dom.node", ["harness"], a => a.kind == "comment" ? document.createComment(a.text ?? "") : a.kind == "fragment" ? document.createDocumentFragment() : (() => { throw new Error("dom.node: " + a.kind) })())
o("dom.describe", ["harness"], (a, p) => describe(p.ev(a.of)))
o("fn.render", ["callbacks"], a => {
  const tag = a.tag ?? "b", nul = !!a.returnNull
  const f: any = (code: number, desc: string, ph: string) => { f.calls.push([code, desc, ph]); if (nul) return null; const e = document.createElement(tag); e.textContent = ph; return e }
  f.calls = []
  return f
})
o("fn.content", ["callbacks"], a => {
  const tag = a.tag, text = a.text
  const f: any = () => { f.count++; const e = document.createElement(tag); e.textContent = text; return e }
  f.count = 0
  return f
})
o("fn.calls", ["callbacks"], (a, p) => { const f = p.ev(a.of); return Array.isArray(f.calls) ? f.calls.slice() : f.count })
o("widget.make", ["api"], a => {
  if (a.cls == "V") return new V(a.className)
  if (a.cls == "E") return new E(a.className)
  const h = "estimatedHeight" in a ? a.estimatedHeight : -1, lb = "lineBreaks" in a ? a.lineBreaks : 0
  if (a.cls == "W") return new W(a.id, h, lb)
  if (a.cls == "W2") return new W2(a.id, h, lb)
  throw new Error("widget.make: unknown class " + a.cls)
})

// decorations
o("decoration.mark", ["api"], (a, p) => Decoration.mark(A(p, a.spec)))
o("decoration.widget", ["api"], (a, p) => Decoration.widget(A(p, a.spec)))
o("decoration.replace", ["api"], (a, p) => Decoration.replace(A(p, a.spec)))
o("decoration.line", ["api"], (a, p) => Decoration.line(A(p, a.spec)))
o("decoration.none", ["api"], () => Decoration.none)
o("rangeset.empty", ["api"], () => RangeSet.empty)
o("decoration.set", ["api"], (a, p) => {
  const of = Array.isArray(a.of) ? a.of.map((x: any) => A(p, x)) : p.ev(a.of)
  return "sort" in a ? Decoration.set(of, a.sort) : Decoration.set(of)
})
o("deco.range", ["api"], (a, p) => { const d = p.ev(a.deco); return "to" in a ? d.range(a.from, a.to) : d.range(a.from) })
o("range.fields", ["api"], (a, p) => { const r = p.ev(a.of); return [r.from, r.to] })
o("deco.sides", ["api"], (a, p) => { const d = p.ev(a.of); return {startSide: d.startSide, endSide: d.endSide, point: d.point, mapMode: d.mapMode} })
o("deco.spec", ["api"], (a, p) => p.ev(a.of).spec)
o("deco.widget", ["api"], (a, p) => p.ev(a.of).widget)
o("deco.eq", ["api"], (a, p) => p.ev(a.a).eq(p.ev(a.b)))
o("set.list", ["api"], (a, p) => list(p.ev(a.of)))
o("set.values", ["api"], (a, p) => { const s = p.ev(a.of), r: any[] = []; for (let c = s.iter(); c.value; c.next()) r.push(c.value); return r })
o("set.size", ["api"], (a, p) => p.ev(a.of).size)
o("set.map", ["api"], (a, p) => p.ev(a.of).map(ChangeSet.of(a.changes, a.length)))
o("set.update", ["api"], (a, p) => { const keep = !!a.keep; return p.ev(a.of).update({filter: () => keep}) })
o("deco.point", ["internal"], (a, p) => {
  const d: any = p.ev(a.of)
  return {block: d.block, isReplace: d.isReplace, type: d instanceof PointDecoration ? d.type : undefined, heightRelevant: d.heightRelevant, hasHeight: d.hasHeight()}
})
o("deco.markAttrs", ["internal"], (a, p) => {
  const d: any = p.ev(a.of)
  return {tagName: d.tagName, attrs: {...d.attrs}, keys: Object.keys(d.attrs), nullProto: Object.getPrototypeOf(d.attrs) === null}
})
o("deco.attrsObject", ["internal", "identity"], (a, p) => (p.ev(a.of) as any).attrs)
o("set.hasNextLayer", ["internal"], (a, p) => (p.ev(a.of) as any).nextLayer !== RangeSet.empty)
o("addRange", ["internal"], a => {
  const r: number[] = []
  for (const c of a.calls) { if (c.length > 2) addRange(c[0], c[1], r, c[2]); else addRange(c[0], c[1], r) }
  return r
})

// widgets
o("widget.get", ["api"], (a, p) => {
  if (a.name != "estimatedHeight" && a.name != "lineBreaks") throw new Error("widget.get: " + a.name)
  return p.ev(a.of)[a.name]
})
o("widget.call", ["api"], (a, p) => {
  const w = p.ev(a.of)
  switch (a.method) {
    case "eq": return w.eq(p.ev(a.other))
    case "updateDOM": return w.updateDOM(null, null, p.ev(a.other))
    case "coordsAt": return w.coordsAt(null, 0, 0)
    case "destroy": return w.destroy(null)
    case "ignoreEvent": return w.ignoreEvent(null)
  }
  throw new Error("widget.call: " + a.method)
})
o("widget.toDOM", ["api"], (a, p) => describe(p.ev(a.of).toDOM(p.ev(a.view))))
o("widget.toDOMElement", ["api"], (a, p) => p.ev(a.of).toDOM(p.ev(a.view)))
o("widget.internal", ["internal"], (a, p) => {
  const w = p.ev(a.of)
  switch (a.name) {
    case "isHidden": case "editable": case "code": case "width": return w[a.name]
    case "class": return w.constructor.name
    case "render": return w.options.render
  }
  throw new Error("widget.internal: " + a.name)
})
o("widget.compare", ["internal"], (a, p) => p.ev(a.a).compare(p.ev(a.b)))

// extensions and state
o("ext.specialChars", ["api"], (a, p) => "config" in a ? highlightSpecialChars(A(p, a.config)) : highlightSpecialChars())
o("ext.whitespace", ["api"], () => highlightWhitespace())
o("ext.trailingWhitespace", ["api"], () => highlightTrailingWhitespace())
o("ext.activeLine", ["api"], () => highlightActiveLine())
o("ext.placeholder", ["api"], (a, p) => placeholder(A(p, a.content)))
o("ext.decorations", ["api"], (a, p) => EditorView.decorations.of(p.ev(a.set)))
o("ext.decorationsFn", ["api"], (a, p) => { const set = p.ev(a.set); return EditorView.decorations.of(() => set) })
o("ext.decorationsField", ["api"], (a, p) => { const set = p.ev(a.set)
  return StateField.define<any>({create: () => set, update: (s, tr) => s.map(tr.changes), provide: f => EditorView.decorations.from(f)}) })
o("ext.lineSeparator", ["api"], a => EditorState.lineSeparator.of(a.sep))
o("ext.tabSize", ["api"], a => EditorState.tabSize.of(a.size))
o("ext.multipleSelections", ["api"], () => EditorState.allowMultipleSelections.of(true))
o("ext.phrases", ["api"], a => { markRead(a.phrases); return EditorState.phrases.of(a.phrases) })
o("ext.theme", ["api"], a => EditorView.theme(a.spec))
o("ext.contentAttributes", ["api"], a => { markRead(a.attrs); return EditorView.contentAttributes.of(a.attrs) })
o("ext.exceptionSink", ["api"], (a, p) => { const log = p.ev(a.log); return EditorView.exceptionSink.of((e: any) => { log.push(String(e && e.message)) }) })
o("ext.plugin", ["api"], (a, p) => { const e = p.ev(a.of); return Array.isArray(e) ? e.find((x: any) => x instanceof ViewPlugin) : e })
o("ext.isArray", ["api"], (a, p) => Array.isArray(p.ev(a.of)))
o("ext.length", ["api"], (a, p) => p.ev(a.of).length)
o("compartment.make", ["api"], () => new Compartment)
o("compartment.of", ["api"], (a, p) => p.ev(a.comp).of(A(p, a.ext)))
o("effect.reconfigure", ["api"], (a, p) => p.ev(a.comp).reconfigure(A(p, a.ext)))
o("effect.appendConfig", ["api"], (a, p) => StateEffect.appendConfig.of(A(p, a.ext)))
o("effect.scrollIntoView", ["api"], a => "y" in a ? EditorView.scrollIntoView(a.pos, {y: a.y}) : EditorView.scrollIntoView(a.pos))
o("selection.create", ["api"], a => EditorSelection.create(a.ranges.map((r: number[]) => EditorSelection.range(r[0], r[1])), a.main))
o("state.create", ["api"], (a, p) => EditorState.create({...("doc" in a ? {doc: a.doc} : {}), extensions: a.extensions.map((x: any) => A(p, x))}))
o("state.docLength", ["api"], (a, p) => p.ev(a.of).doc.length)

// views
o("view.mount", ["api"], (a, p) => new EditorView({doc: A(p, a.doc), extensions: a.extensions.map((x: any) => A(p, x)), parent: editorParent()}))
o("view.destroy", ["api"], (a, p) => { p.ev(a.view).destroy(); return undefined })
o("view.dispatch", ["api"], (a, p) => { p.ev(a.view).dispatch(A(p, a.spec)); return undefined })
o("view.doc", ["api"], (a, p) => p.ev(a.view).state.doc.toString())
o("view.docInfo", ["api"], (a, p) => { const d = p.ev(a.view).state.doc; return {lines: d.lines, length: d.length} })
o("view.slice", ["api"], (a, p) => p.ev(a.view).state.sliceDoc(A(p, a.from), A(p, a.to)))
o("view.selection", ["api"], (a, p) => p.ev(a.view).state.selection.ranges.map((r: any) => [r.anchor, r.head]))
o("view.viewport", ["api"], (a, p) => { const v = p.ev(a.view).viewport; return {from: v.from, to: v.to} })
o("view.visibleRanges", ["api"], (a, p) => p.ev(a.view).visibleRanges.map((r: any) => [r.from, r.to]))
o("view.lineBlockFrom", ["api"], (a, p) => p.ev(a.view).lineBlockAt(a.pos).from)
o("view.charWidth", ["api"], (a, p) => { const v = p.ev(a.view); return {defaultCharacterWidth: v.defaultCharacterWidth, scaleX: v.scaleX} })
o("view.coordsAtPos", ["api"], (a, p) => rect(p.ev(a.view).coordsAtPos(a.pos)))
o("view.contentAttr", ["api"], (a, p) => p.ev(a.view).contentDOM.getAttribute(a.name))
o("view.query", ["api"], (a, p) => [...p.ev(a.view).contentDOM.querySelectorAll(a.selector)].map(describe))
o("view.queryElement", ["harness", "identity"], (a, p) => p.ev(a.view).contentDOM.querySelector(a.selector))
o("view.lineStyle", ["api"], (a, p) => {
  const s = getComputedStyle(p.ev(a.view).contentDOM.querySelector(".cm-line"))
  return {lineHeight: s.lineHeight, parsed: parseInt(s.lineHeight), direction: s.direction}
})
o("view.firstChildRect", ["harness"], (a, p) => {
  const child = p.ev(a.view).contentDOM.querySelector(a.selector).firstChild
  if (a.text) { const r = document.createRange(); r.selectNodeContents(child); return rect(r.getClientRects()[0]) }
  return rect(child.getBoundingClientRect())
})
o("view.plugin", ["api"], (a, p) => p.ev(a.view).plugin(p.ev(a.plugin)) !== null)
o("view.field", ["api"], (a, p) => p.ev(a.view).state.field(p.ev(a.field)))
o("plugin.decorations", ["api", "internal"], (a, p) => { const v = p.ev(a.view).plugin(p.ev(a.plugin)); return v ? v.decorations : null })
o("plugin.decorator", ["internal"], (a, p) => {
  const d = p.ev(a.view).plugin(p.ev(a.plugin)).decorator
  return {source: d.regexp.source, flags: d.regexp.flags, boundary: d.boundary ? String(d.boundary) : undefined}
})

// MatchDecorator
type Rec = {md: MatchDecorator, re: RegExp, calls: any[], updates: any[]}
o("matcher.make", ["api", "callbacks"], (a, p) => {
  const re = p.ev(a.regexp), deco = "deco" in a ? p.ev(a.deco) : null
  const rec: any = {re, calls: [], updates: []}
  const conf: any = {regexp: re}
  const throws = !!a.throws
  if (a.mode == "fn") conf.decoration = (m: RegExpExecArray, _v: EditorView, pos: number) => {
    const [ps, ix] = p.passed("matcher.make", [pos, m.index])
    rec.calls.push({pos: ps, match: m[0], index: ix, inputLength: m.input.length, ...(m.input.length <= 40 ? {input: m.input} : {})})
    if (throws) throw new Error("matcher callback")
    return deco
  }
  else if (a.mode == "deco") conf.decoration = deco
  else if (a.mode == "decorate") {
    const adds = a.adds
    markRead(adds)
    conf.decorate = (add: any, from: number, to: number, m: RegExpExecArray) => {
      const [pf, pt, ix] = p.passed("matcher.make", [from, to, m.index])
      rec.calls.push({pos: pf, to: pt, match: m[0], index: ix})
      if (throws) throw new Error("matcher callback")
      const at = (x: string) => x == "from" ? from : to
      for (const [s, ds, e, de] of adds) add(at(s) + ds, at(e) + de, deco)
    }
  } else if (a.mode != "none") throw new Error("matcher.make: mode " + a.mode)
  if ("boundary" in a) conf.boundary = p.ev(a.boundary)
  if ("maxLength" in a) conf.maxLength = a.maxLength
  rec.md = new MatchDecorator(conf)
  return rec
})
o("matcher.plugin", ["api", "callbacks", "identity"], (a, p) => {
  const rec: Rec = p.ev(a.matcher), start: DecorationSet | undefined = "start" in a ? p.ev(a.start) : undefined
  return ViewPlugin.define(view => ({
    decorations: start ? Decoration.none : rec.md.createDeco(view),
    update(u: ViewUpdate) {
      if (start) {
        let result: any
        try { const s = rec.md.updateDeco(u, start); result = {ok: list(s)}; rec.updates.push({docChanged: u.docChanged, viewportMoved: u.viewportMoved, same: s === start, result}) }
        catch (e: any) { rec.updates.push({docChanged: u.docChanged, viewportMoved: u.viewportMoved, result: {error: {name: e.name, message: e.message}}}) }
        return
      }
      const before = this.decorations
      this.decorations = rec.md.updateDeco(u, before)
      rec.updates.push({docChanged: u.docChanged, viewportMoved: u.viewportMoved, same: this.decorations === before})
    }
  }), {decorations: v => v.decorations})
})
o("matcher.createDeco", ["api"], (a, p) => (p.ev(a.matcher) as Rec).md.createDeco(p.ev(a.view)))
o("matcher.calls", ["callbacks"], (a, p) => { const r: Rec = p.ev(a.matcher); return r.calls.splice(0) })
o("matcher.updates", ["api", "callbacks"], (a, p) => { const r: Rec = p.ev(a.matcher); return r.updates.splice(0) })
o("matcher.lastIndex", ["internal"], (a, p) => (p.ev(a.matcher) as Rec).re.lastIndex)

export const run = lang.run
