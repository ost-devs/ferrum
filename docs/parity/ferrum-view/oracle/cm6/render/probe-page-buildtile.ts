// Page probe of render (a), part 2 (docs/parity/ferrum-view/cards/spec-auditor.md "render (a), part 2"): what the tile
// builder of buildtile.ts (TileBuilder, TextStream, TileCache, TileUpdate, widgetFlags, addLineDeco, getMarks,
// NullWidget, BlockGapWidget) builds from the document and the decorations, and which drawn widgets an update keeps,
// hands to updateDOM or rebuilds, in the browser runner's page (linux; the runner's clock).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/render/probe-page-buildtile.ts
// A tree is written as: "text" a text tile, W(name,length,flags) a widget tile (flags: B Before, A After, S IncStart,
// E IncEnd, K Block; name "null:span"/"null:div" for NullWidget, "br" for the line-end BreakWidget, "gap:<height>" for
// a BlockGapWidget), | a widget buffer, L{attrs}[...] a line (attrs left out when exactly {class: "cm-line"}),
// M<tag attrs>[...] a mark, R<tag attrs>[...] a block wrapper; # after a tile is its BreakAfter flag.
import {EditorView, Decoration, WidgetType, BlockWrapper, ViewPlugin} from "@codemirror/view"
import {EditorState, StateEffect, StateField, RangeSet, Prec} from "@codemirror/state"
import {TextTile, WidgetTile, LineTile, MarkTile, BlockWrapperTile, WidgetBufferTile, DocTile} from "../../../../../../.harness/view/cm6/view/src/tile"
import {BlockGapWidget, TileUpdate} from "../../../../../../.harness/view/cm6/view/src/buildtile"
import {ChangedRange} from "../../../../../../.harness/view/cm6/view/src/extension"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const settle = () => clock().advance(100)
const cap = (f: () => any) => { try { return f() } catch (e: any) { return {error: e.constructor.name, message: e.message} } }

let log: any[] = []
class LW extends WidgetType {
  constructor(readonly name: string, readonly key: string = name, readonly upd: boolean = false) { super() }
  eq(o: LW) { return o.key == this.key }
  toDOM() { log.push(["toDOM", this.name]); const s = document.createElement("strong"); s.textContent = this.name; return s }
  updateDOM(dom: HTMLElement, _view: EditorView, from: any) { log.push(["updateDOM", this.name, dom.textContent, from.name]); if (this.upd) dom.textContent = this.name; return this.upd }
  destroy(dom: HTMLElement) { log.push(["destroy", this.name, dom.textContent]) }
}
class BW extends LW {
  toDOM() { log.push(["toDOM", this.name]); const s = document.createElement("hr"); s.dataset.name = this.name; return s }
}

const fl = (f: number) => (f & 16 ? "B" : "") + (f & 32 ? "A" : "") + (f & 64 ? "S" : "") + (f & 128 ? "E" : "") + (f & 256 ? "K" : "")
const astr = (a: any) => JSON.stringify(a)
function wname(w: any) {
  if (w instanceof BlockGapWidget) return "gap:" + Math.round(w.height * 100) / 100
  if (typeof w.tag == "string") return "null:" + w.tag
  if (w.name) return w.name
  if (w.isHidden && w.editable) return "br"
  return "?"
}
function dump(t: any): string {
  const brk = t.breakAfter ? "#" : ""
  if (t instanceof TextTile) return JSON.stringify(t.text) + brk
  if (t instanceof WidgetBufferTile) return "|"
  if (t instanceof WidgetTile) return `W(${wname(t.widget)},${t.length}${fl(t.flags) ? "," + fl(t.flags) : ""})` + brk
  const kids = t.children.map(dump).join(" ")
  if (t instanceof LineTile) return `L${t.attrs.class == "cm-line" && Object.keys(t.attrs).length == 1 ? "" : astr(t.attrs)}[${kids}]` + brk
  if (t instanceof MarkTile) return `M<${t.mark.tagName}${Object.keys(t.mark.attrs).length ? astr(t.mark.attrs) : ""}>[${kids}]` + brk
  if (t instanceof BlockWrapperTile) return `R<${t.wrapper.tagName}${Object.keys(t.domAttrs).length ? astr(t.domAttrs) : ""}>[${kids}]` + brk
  if (t instanceof DocTile) return kids
  return "?"
}
const tree = (v: EditorView) => dump((v as any).docView.tile)
const len = (v: EditorView) => ({tile: (v as any).docView.tile.length, doc: v.state.doc.length})

// Logs are copied when a case records them: the entries after it (the view's destroy) are not in it.
// identity: number every tile and node seen
let ids = new WeakMap<object, number>(), next = 1
const id = (o: object) => { if (!ids.has(o)) ids.set(o, next++); return ids.get(o)! }
function ident(t: any): any {
  const r: any = {t: id(t), d: id(t.dom)}
  if (t.children && t.children.length) r.c = t.children.map(ident)
  return r
}
const idents = (v: EditorView) => ident((v as any).docView.tile).c

const addDeco = StateEffect.define<any[]>(), filterDeco = StateEffect.define<(from: number, to: number, d: any) => boolean>()
const decoField = (init: any[]) => StateField.define<any>({
  create: () => Decoration.set(init, true),
  update(v, tr) {
    v = v.map(tr.changes)
    for (const e of tr.effects) {
      if (e.is(addDeco)) v = v.update({add: e.value, sort: true})
      else if (e.is(filterDeco)) v = v.update({filter: e.value})
    }
    return v
  },
  provide: f => EditorView.decorations.from(f)
})
const mount = (doc: string, extensions: any[] = []) => { const v = new EditorView({doc, extensions, parent: parent()}); settle(); return v }
const decoView = (doc: string, ds: any[], extra: any[] = []) => mount(doc, [decoField(ds), ...extra])
const deco = (ds: any[]) => EditorView.decorations.of(Decoration.set(ds, true))
const mk = (from: number, to: number, spec: any) => Decoration.mark(spec).range(from, to)
const wd = (pos: number, w: WidgetType, side = 0, extra: any = {}) => Decoration.widget({widget: w, side, ...extra}).range(pos)
const bw = (pos: number, name: string, side = -1, extra: any = {}) => Decoration.widget({widget: new BW(name), side, block: true, ...extra}).range(pos)
const rp = (from: number, to: number, spec: any = {}) => Decoration.replace(spec).range(from, to)
const ln = (pos: number, spec: any) => Decoration.line(spec).range(pos)
const build = (doc: string, ds: any[], extra: any[] = []) => { const v = decoView(doc, ds, extra); const r = {tree: tree(v), len: len(v)}; v.destroy(); return r }

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // TB: plain text, lines, text tiles
  out["TB.empty"] = build("", [])
  out["TB.lines"] = build("ab\n\ncd", [])
  out["TB.lastEmpty"] = build("ab\n", [])
  out["TB.astral"] = build("a😀b\n", [])
  {
    const doc = "x".repeat(511) + "😀" + "y".repeat(600)
    const v = decoView(doc, [])
    const texts = (v as any).docView.tile.children[0].children.filter((c: any) => c instanceof TextTile).map((c: any) => c.text)
    out["TB.chunk"] = {lengths: texts.map((t: string) => t.length), firstEndsInHighSurrogate: /[\ud800-\udbff]$/.test(texts[0]),
      secondStartsWithLowSurrogate: /^[\udc00-\udfff]/.test(texts[1]), len: len(v)}
    v.destroy()
    const v2 = decoView(doc, [mk(0, doc.length, {class: "m"})])
    out["TB.chunkMark"] = {tree: tree(v2).replace(/"x+"/g, s => `x*${s.length - 2}`).replace(/"y+"/g, s => `y*${s.length - 2}`).replace(/"x*\ud83d"/, "..."), marks: v2.contentDOM.querySelectorAll(".m").length}
    v2.destroy()
  }

  // M: marks
  out["M.nest"] = build("abcdef", [], [deco([mk(2, 6, {class: "b"})]), deco([mk(0, 4, {class: "a"})])])
  {
    const m = Decoration.mark({tagName: "em"})
    out["M.adjacentEqual"] = build("aaabbb", [m.range(0, 3), m.range(3, 6)])
    out["M.adjacentEqualDistinct"] = build("aaabbb", [mk(0, 3, {tagName: "em"}), mk(3, 6, {tagName: "em"})])
  }
  out["M.split"] = build("abc", [], [deco([mk(1, 3, {class: "b"})]), deco([mk(0, 2, {class: "a"})])])
  out["M.acrossLine"] = build("one\ntwo", [mk(1, 6, {class: "a"})])
  out["M.sameSetNest"] = build("abcdef", [mk(0, 6, {class: "o"}), mk(2, 4, {class: "i"})])
  out["M.widgetInside"] = build("abcd", [mk(0, 4, {class: "a"}), wd(2, new LW("X"))])
  out["M.widgetEnds"] = build("abcd", [mk(1, 3, {class: "a"}), wd(1, new LW("S0"), -1), wd(1, new LW("S1"), 1), wd(3, new LW("E0"), -1), wd(3, new LW("E1"), 1)])
  out["M.widgetEndsInclusive"] = build("abcd", [mk(1, 3, {class: "a", inclusive: true}), wd(1, new LW("S0"), -1), wd(1, new LW("S1"), 1), wd(3, new LW("E0"), -1), wd(3, new LW("E1"), 1)])
  out["M.outer"] = build("abcde", [mk(1, 2, {class: "a"}), mk(3, 4, {class: "a"})], [
    EditorView.outerDecorations.of(Decoration.set(mk(1, 4, {tagName: "strong"}))),
    EditorView.outerDecorations.of(Decoration.set(mk(0, 5, {tagName: "var"})))])
  log = []

  // W: inline widgets and replacements
  out["W.sides"] = build("abc", [wd(1, new LW("m1"), -1), wd(1, new LW("z0"), 0), wd(1, new LW("p1"), 1)])
  out["W.replaceFlags"] = {
    nonInc: build("abcd", [rp(1, 2, {widget: new LW("R")})]),
    inc: build("abcd", [rp(1, 2, {widget: new LW("R"), inclusive: true})]),
    incStart: build("abcd", [rp(1, 2, {widget: new LW("R"), inclusiveStart: true})]),
    incEnd: build("abcd", [rp(1, 2, {widget: new LW("R"), inclusiveEnd: true})]),
    noWidget: build("abcd", [rp(1, 2)]),
    empty: build("abcd", [rp(2, 2, {widget: new LW("R"), inclusive: true})]),
  }
  out["W.replaceLines"] = build("ab\ncd\nef", [rp(1, 7, {widget: new LW("R")})])
  out["W.replaceWholeDoc"] = build("ab\ncd", [rp(0, 5)])
  out["W.overlap"] = build("foo\nbar\nbaz\nbug", [rp(1, 6), rp(6, 9), rp(8, 14)])
  out["W.shadow"] = build("one\ntwo\nthree\nfour", [rp(5, 12, {widget: new LW("IN")}), rp(1, 17, {widget: new LW("OUT")})])

  // K: block widgets and block replacements
  out["K.sides"] = build("foo\nbar", [bw(0, "A", -1), bw(3, "B", 1), bw(3, "C", 2), bw(4, "D", -2), bw(4, "E", -1), bw(7, "F", 1)])
  out["K.afterAt0"] = build("foo", [bw(0, "A", 1)])
  out["K.beforeAtEnd"] = build("foo", [bw(3, "A", -1)])
  out["K.midLineAfter"] = build("hello", [bw(2, "X", 1)])
  out["K.midLineBefore"] = build("hello", [bw(2, "X", -1)])
  out["K.emptyDocAfter"] = build("", [bw(0, "A", 1)])
  out["K.emptyDocBefore"] = build("", [bw(0, "A", -1)])
  out["K.range"] = build("one\ntwo\nthr\nfou", [rp(4, 11, {widget: new BW("A"), block: true})])
  out["K.rangeNoWidget"] = build("one\ntwo\nthr", [rp(4, 7, {block: true})])
  out["K.rangeNonInc"] = build("1\n23\n4", [rp(0, 1, {widget: new BW("X"), block: true, inclusive: false}),
    rp(2, 4, {widget: new BW("Y"), block: true, inclusive: false}), rp(5, 6, {widget: new BW("Z"), block: true, inclusive: false})])
  out["K.rangeMidLine"] = build("hello", [rp(2, 3, {widget: new BW("X"), block: true})])
  out["K.rangeEmptyLine"] = build("one\n\ntwo", [rp(4, 4, {widget: new BW("A"), block: true})])
  out["K.inlineOrderAfter"] = build("xy", [wd(1, new LW("A"), 1), bw(1, "B", 2, {inlineOrder: true}), wd(1, new LW("C"), 3)])
  out["K.inlineOrderBefore"] = build("xy", [wd(1, new LW("A"), -3), bw(1, "B", -2, {inlineOrder: true}), wd(1, new LW("C"), -2)])
  out["K.coverInline"] = build("1\n2\n3", [rp(2, 3, {widget: new BW("X"), block: true}), wd(2, new LW("I1"), -1), wd(3, new LW("I2"), 1),
    bw(2, "B1", -1), bw(3, "B2", 1)])
  log = []

  // L: line decorations as the builder meets them
  out["L.midLine"] = build("abc\ndef\nghi", [ln(0, {class: "a"}), ln(0, {class: "b"}), ln(1, {class: "c"}), ln(8, {class: "d"})])
  out["L.emptyLastLine"] = build("ab\n", [ln(3, {class: "z"})])
  out["L.emptyAttrs"] = build("ab", [ln(0, {})])
  out["L.attrsThenClass"] = build("ab", [ln(0, {class: "x", attributes: {class: "y", style: "color: red"}})])
  out["L.blockBeforeInlineOrder"] = build("ab\ncd", [ln(3, {class: "x"}), bw(3, "B", -2, {inlineOrder: true})])
  out["L.blockBefore"] = build("ab\ncd", [ln(3, {class: "x"}), bw(3, "B", -1)])
  out["L.blockAfterAtLineStart"] = build("ab\ncd", [ln(3, {class: "x"}), bw(3, "B", 1)])
  out["L.inlineWidgetFirst"] = build("ab\ncd", [ln(3, {class: "x"}), wd(3, new LW("I"), -1)])
  out["L.replacedLine"] = build("1\n234\n5", [rp(2, 5, {widget: new BW("X"), block: true}), ln(2, {class: "line"})])
  out["L.inlineReplaceAcrossStart"] = build("ab\ncd", [rp(1, 4, {widget: new LW("R")}), ln(3, {class: "x"})])
  log = []

  // T: throws for decorations from functions (plugins)
  const plugin = (ds: () => any) => ViewPlugin.fromClass(class { deco = ds() }, {decorations: o => o.deco})
  out["T.pluginBlock"] = cap(() => { const v = mount("abc", [plugin(() => Decoration.set(rp(1, 2, {widget: new BW("oh"), block: true})))]); v.destroy(); return "no throw" })
  out["T.pluginBlockWidget"] = cap(() => { const v = mount("abc", [plugin(() => Decoration.set(bw(0, "oh")))]); v.destroy(); return "no throw" })
  out["T.pluginCrossLine"] = cap(() => { const v = mount("one\ntwo", [plugin(() => Decoration.set(rp(2, 5, {widget: new LW("ay")})))]); v.destroy(); return "no throw" })
  out["T.pluginReplaceToLineEnd"] = cap(() => { const v = mount("one\ntwo", [plugin(() => Decoration.set(rp(2, 3, {widget: new LW("ay")})))]); const t = tree(v); v.destroy(); return t })
  out["T.functionFacetBlock"] = cap(() => { const v = mount("abc", [EditorView.decorations.of(() => Decoration.set(bw(0, "oh")))]); v.destroy(); return "no throw" })
  out["T.functionFacetLineBreakNoWidget"] = cap(() => { const v = mount("ab\ncd", [EditorView.decorations.of(() => Decoration.set(rp(1, 4)))]); v.destroy(); return "no throw" })
  out["T.outerStaticBesideFunction"] = cap(() => { const v = mount("abc", [EditorView.outerDecorations.of(Decoration.set(bw(0, "oh"))),
    EditorView.outerDecorations.of(() => Decoration.none)]); v.destroy(); return "no throw" })
  out["T.outerStaticAlone"] = cap(() => { const v = mount("abc", [EditorView.outerDecorations.of(Decoration.set(bw(0, "ok")))]); const t = tree(v); v.destroy(); return t })
  {
    const doc = Array.from({length: 3000}, (_, i) => "line " + i).join("\n")
    const far = doc.length - 3
    out["T.pluginBlockOutsideViewport"] = cap(() => {
      const v = mount(doc, [EditorView.editorAttributes.of({style: "height: 300px"}), plugin(() => Decoration.set(bw(far, "far")))])
      const r: any = {mounted: "no throw"}
      r.scroll = cap(() => { v.scrollDOM.scrollTop = 1e7; v.measure(); settle(); return "no throw" })
      v.destroy(); return r
    })
  }
  log = []

  // U: updates: what the new tree keeps of the old
  {
    const v = decoView("ab\ncd\nef", [ln(3, {class: "x"})])
    const before = idents(v)
    v.dispatch({changes: {from: 4, insert: "Z"}})
    out["U.editLine"] = {before, after: idents(v), tree: tree(v)}
    v.destroy()
  }
  {
    log = []
    const v = decoView("ab\ncd", [wd(1, new LW("P")), rp(4, 5, {widget: new LW("R")})])
    const before = idents(v)
    v.dispatch({changes: {from: 3, insert: "Z"}})
    const mid = idents(v)
    v.dispatch({changes: {from: 0, insert: "Y"}})
    out["U.preserveWidgets"] = {before, afterEditLine2: mid, afterEditLine1: idents(v), tree: tree(v), log: [...log]}
    v.destroy()
  }
  {
    log = []
    const v = decoView("1234567890", [rp(1, 9, {widget: new LW("R")})])
    const before = idents(v)
    v.dispatch({changes: {from: 4, to: 6, insert: "n"}})
    out["U.changeInsideReplace"] = {before, after: idents(v), tree: tree(v), len: len(v), log: [...log]}
    v.destroy()
  }
  {
    log = []
    const v = decoView("x".repeat(40), [wd(2, new LW("W2")), wd(20, new LW("W20")), wd(38, new LW("W38"))])
    const before = idents(v)
    v.dispatch({effects: addDeco.of([mk(0, 40, {class: "m"})])})
    out["U.forwardFar"] = {tree: tree(v), log: [...log], before, after: idents(v)}
    v.destroy()
  }
  {
    log = []
    const v = decoView("x".repeat(40), [wd(2, new LW("W2")), wd(20, new LW("W20")), wd(38, new LW("W38"))])
    v.dispatch({effects: addDeco.of([mk(16, 25, {class: "m"})])})
    out["U.forwardNear"] = {tree: tree(v), log: [...log]}
    v.destroy()
  }
  {
    log = []
    const ws = [1, 2, 3, 4, 5, 6, 7, 8].map(i => wd(i, new LW("W" + i, "W" + i, true)))
    const v = decoView("0123456789", ws)
    log = []
    v.dispatch({effects: addDeco.of([mk(0, 10, {class: "m"})])})
    out["U.cacheEvict"] = {tree: tree(v), log: [...log], dom: Array.from(v.contentDOM.querySelectorAll("strong")).map(e => e.textContent)}
    v.destroy()
  }
  {
    // pass 0 (an eq widget) wins over an earlier updateDOM candidate
    log = []
    const v = decoView("abcdef", [wd(1, new LW("A", "a", true)), wd(3, new LW("B", "b", true))])
    log = []
    v.dispatch({effects: [filterDeco.of(() => false), addDeco.of([wd(1, new LW("B2", "b", true))])]})
    out["U.findPassOrder"] = {tree: tree(v), log: [...log]}
    v.destroy()
  }
  {
    // updateDOM tried on each same-class candidate in bucket order, until one answers true
    log = []
    const v = decoView("abcdef", [wd(1, new LW("A", "a", false)), wd(3, new LW("B", "b", false)), wd(5, new LW("C", "c", false))])
    log = []
    v.dispatch({effects: [filterDeco.of(() => false), addDeco.of([wd(3, new LW("N", "n", false))])]})
    out["U.updateDOMAll"] = {tree: tree(v), log: [...log]}
    v.destroy()
  }
  {
    // a widget changing length or side keeps its element (Reused.DOM) but gets a new tile
    log = []
    const W = new LW("S")
    const v = decoView("abcdef", [rp(1, 3, {widget: W})])
    const before = idents(v)
    log = []
    v.dispatch({effects: [filterDeco.of(() => false), addDeco.of([rp(1, 4, {widget: W})])]})
    const afterLen = {ids: idents(v), tree: tree(v), log: [...log]}
    log = []
    v.dispatch({effects: [filterDeco.of(() => false), addDeco.of([rp(1, 4, {widget: W, inclusive: true})])]})
    out["U.widgetReshape"] = {before, afterLen, afterSide: {ids: idents(v), tree: tree(v), log: [...log]}}
    v.destroy()
  }
  {
    log = []
    const v = decoView("abc", [wd(2, new LW("W"))])
    const before = idents(v)
    v.dispatch({changes: {from: 2, insert: "Q"}})
    out["U.insertAtWidget"] = {before, after: idents(v), tree: tree(v), log: [...log]}
    v.destroy()
  }
  {
    log = []
    const v = decoView("abc", [wd(3, new LW("E"), 1)])
    const before = idents(v)
    v.dispatch({changes: {from: 0, insert: "Q"}})
    out["U.widgetAtDocEnd"] = {before, after: idents(v), tree: tree(v), log: [...log]}
    v.destroy()
  }
  {
    const v = decoView("abcdef", [mk(0, 6, {class: "a"})])
    v.dispatch({changes: {from: 3, insert: "Z"}})
    const t1 = tree(v)
    v.dispatch({changes: {from: 2, to: 5}})
    out["U.markKept"] = {afterInsert: t1, afterDelete: tree(v)}
    v.destroy()
  }
  {
    const v = mount("a\nb\nc", [EditorView.blockWrappers.of(BlockWrapper.set(BlockWrapper.create({tagName: "section"}).range(0, 5)))])
    const before = idents(v)
    v.dispatch({changes: {from: 2, insert: "?"}})
    out["U.wrapper"] = {before, after: idents(v), tree: tree(v)}
    v.destroy()
  }
  {
    // block widgets followed by a line break: never reused whole (the BreakAfter flag), element kept
    log = []
    const v = decoView("foo\nbar", [bw(4, "B", -1), bw(3, "A", 1)])
    const before = idents(v)
    v.dispatch({effects: addDeco.of([mk(0, 7, {class: "m"})])})
    out["U.blockBreakAfter"] = {before, after: idents(v), tree: tree(v), log: [...log]}
    v.destroy()
  }
  {
    // line attributes kept for a preserved line that is entered (edit inside it)
    const v = decoView("ab\ncd", [ln(3, {class: "x"})])
    v.dispatch({changes: {from: 4, insert: "Z"}})
    out["U.lineAttrsEntered"] = tree(v)
    v.destroy()
  }
  {
    // the gap widgets of a document taller than the editor
    log = []
    const doc = Array.from({length: 3000}, (_, i) => "line " + i).join("\n")
    const v = mount(doc, [EditorView.editorAttributes.of({style: "height: 300px"})])
    const t0 = tree(v).replace(/L\["line \d+"\]#? ?/g, "").trim()
    const gap0 = (v as any).docView.tile.children.find((c: any) => c instanceof WidgetTile)
    const g = gap0.widget
    const gapInfo = {estimatedHeight: g.estimatedHeight, editable: g.editable, ignoreEvent: g.ignoreEvent(new Event("x")), eqSame: g.eq(new BlockGapWidget(g.height)),
      eqOther: g.eq(new BlockGapWidget(g.height + 1)), contentEditable: gap0.dom.contentEditable, className: gap0.dom.className, style: gap0.dom.style.height}
    const gapDom = gap0.dom
    v.scrollDOM.scrollTop = 20000; v.measure(); settle()
    const t1 = tree(v).replace(/L\["line \d+"\]#? ?/g, "").trim()
    const gaps1 = (v as any).docView.tile.children.filter((c: any) => c instanceof WidgetTile).map((c: any) => c.dom == gapDom)
    out["U.gaps"] = {top: t0, gapInfo, scrolled: t1, firstGapElementReused: gaps1}
    v.destroy()
  }

  // C: the tile cache, driven directly (its class read from a TileUpdate)
  {
    const v = mount("abc")
    const dv = (v as any).docView
    const tu: any = new TileUpdate(v, dv.tile, [], dv.decorations, dv.dynamicDecorationMap)
    const Cache = tu.cache.constructor
    const texts = (n: number) => Array.from({length: n}, (_, i) => new TextTile(document.createTextNode("t" + (i + 1)), "t" + (i + 1)))
    const state = (c: any) => ({bucket: c.buckets[2].map((t: any) => t.text), index: c.index[2]})
    const r: any = {}
    for (const n of [3, 6, 7, 8, 12, 13]) {
      const c = new Cache(v); texts(n).forEach(t => c.add(t))
      const s = state(c)
      c.dir = 1; const f1 = c.find(TextTile)?.text
      const c2 = new Cache(v); texts(n).forEach(t => c2.add(t)); c2.dir = -1; const f2 = c2.find(TextTile)?.text
      r["add" + n] = {...s, findForward: f1, findBackward: f2}
    }
    {
      const c = new Cache(v); texts(3).forEach(t => c.add(t))
      const a = c.find(TextTile, (t: any) => t.text != "t1")?.text, b = c.find(TextTile)?.text, d = c.find(TextTile)?.text, e = c.find(TextTile)
      r.findSequence = {a, b, d, e, reused: Array.from(c.reused.values())}
    }
    {
      const c = new Cache(v); const ts = texts(2); ts.forEach(t => c.add(t))
      const m1 = c.maybeReuse(ts[0]) === ts[0].dom, m2 = c.maybeReuse(ts[0]), rs = c.reuse(ts[1]) === ts[1]
      r.maybeReuse = {first: m1, second: m2 === undefined ? "undefined" : m2, reuseReturnsTile: rs, types: Array.from(c.reused.values()), findAfter: c.find(TextTile)}
    }
    {
      const c = new Cache(v)
      r.emptyFindWidget = String(c.findWidget(new LW("Q"), 0, 16))
      r.emptyFind = c.find(TextTile)
      const ts = texts(4); ts.forEach(t => c.add(t)); c.clear()
      r.clear = {buckets: c.buckets.map((b: any) => b.length), index: c.index}
    }
    {
      // findWidget on real widget tiles: same object and same length and flags: the tile itself; else a new tile on its element
      const c = new Cache(v); const A = new LW("A"), A2 = new LW("A2", "A")
      const tA = new WidgetTile(document.createElement("b"), 0, A, 16 | 1)
      c.add(tA)
      const got = c.findWidget(A, 0, 16)
      const c2 = new Cache(v); const tB = new WidgetTile(document.createElement("b"), 0, A, 16); c2.add(tB)
      const got2 = c2.findWidget(A, 0, 16)
      const c3 = new Cache(v); const tC = new WidgetTile(document.createElement("b"), 0, A, 16); c3.add(tC)
      const got3 = c3.findWidget(A2, 0, 16)
      r.findWidget = {breakAfterTile: {same: got === tA, sameDom: got.dom === tA.dom, flags: got.flags, oldFlags: tA.flags, reused: c.reused.get(tA)},
        exact: {same: got2 === tB, reused: c2.reused.get(tB)}, eqOtherObject: {same: got3 === tC, sameDom: got3.dom === tC.dom, widget: got3.widget.name, reused: c3.reused.get(tC)}}
    }
    out["C.cache"] = r
    v.destroy()
  }
  {
    // both candidates already passed by the update: the eq widget (pass 0) wins over an earlier updateDOM candidate
    log = []
    const v = decoView("abcdef", [wd(1, new LW("A", "a", true)), wd(3, new LW("B", "b", true))])
    log = []
    v.dispatch({effects: [filterDeco.of(() => false), addDeco.of([wd(3, new LW("B2", "b", true), 1)])]})
    out["U.findPassOrder2"] = {tree: tree(v), log: [...log]}
    v.destroy()
  }
  {
    // an edit inside a block replacement: the emitted part continues the block widget the preserved part added (lastBlock)
    log = []
    const v = decoView("one\ntwo\nthr\nfou", [rp(4, 11, {widget: new BW("A"), block: true})])
    const before = idents(v)
    v.dispatch({changes: {from: 6, insert: "ZZ"}})
    out["K.changeInsideBlockRange"] = {before, after: idents(v), tree: tree(v), len: len(v), log: [...log]}
    v.destroy()
  }
  // R: block wrappers met by the builder
  {
    const sec = (from: number, to: number, attrs?: any) => BlockWrapper.create({tagName: "section", attributes: attrs}).range(from, to)
    const wrap = (doc: string, ws: any[], extra: any[] = []) => { const v = mount(doc, [EditorView.blockWrappers.of(BlockWrapper.set(ws, true)), ...extra]); const t = tree(v); v.destroy(); return t }
    out["R.adjacentEqual"] = wrap("a\nb\nc", [sec(0, 2), sec(2, 4)])
    out["R.adjacentPoints"] = wrap("a\nb\nc", [sec(0, 0), sec(2, 2)])
    out["R.sameRangeTwice"] = wrap("a\nb", [sec(0, 0), sec(0, 0)])
    out["R.blockWidget"] = wrap("a\nb", [sec(2, 2)], [deco([bw(2, "B", -1)])])
    out["R.blockWidgetAfter"] = wrap("a\nb", [sec(0, 0)], [deco([bw(1, "B", 1)])])
    out["R.endsMidLine"] = wrap("ab\ncd", [sec(0, 1)])
    out["R.twoSets"] = (() => { const v = mount("ab\ncd\nef", [EditorView.blockWrappers.of(BlockWrapper.set(sec(0, 8))),
      EditorView.blockWrappers.of(BlockWrapper.set(BlockWrapper.create({tagName: "nav", rank: 0}).range(3, 5)))]); const t = tree(v); v.destroy(); return t })()
  }
  // C2: the wrapper cursor's reset (buildtile.ts:194) and the text stream's throw, driven through a TileUpdate
  {
    const doc = "-\n".repeat(12000)
    const v = mount(doc, [EditorView.blockWrappers.of(RangeSet.of(BlockWrapper.create({tagName: "section"}).range(0, 24000))),
      EditorView.decorations.of(RangeSet.of(Decoration.replace({}).range(1, 24000 - 1)))])
    const dv = (v as any).docView
    const tu: any = new TileUpdate(v, dv.tile, dv.blockWrappers, dv.decorations, dv.dynamicDecorationMap)
    let gotos = 0, maxGap = 0
    const cur = tu.builder.blockWrappers, g = cur.goto
    cur.goto = function (...a: any[]) { gotos++; return g.apply(this, a) }
    const ubw = tu.builder.updateBlockWrappers
    tu.builder.updateBlockWrappers = function () { maxGap = Math.max(maxGap, this.pos - this.wrapperPos); return ubw.call(this) }
    const root = tu.run([new ChangedRange(0, doc.length, 0, doc.length)], null)
    out["C2.wrapperReset"] = {gotos, maxPosMinusWrapperPos: maxGap, tree: dump(root)}
    const tu2: any = new TileUpdate(v, dv.tile, dv.blockWrappers, [], [false])
    out["C2.textStreamThrow"] = cap(() => { tu2.run([new ChangedRange(0, doc.length, 0, doc.length + 5)], null); return "no throw" })
    v.destroy()
  }
  return out
}
