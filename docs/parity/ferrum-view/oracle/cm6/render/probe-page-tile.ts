// Page probe of render (a), part 3 (docs/parity/ferrum-view/cards/spec-auditor.md "render (a), part 3"): the tile tree of
// tile.ts (Tile, CompositeTile, DocTile, BlockWrapperTile, LineTile, MarkTile, TextTile, WidgetTile, TilePointer):
// position arithmetic, predicates, attributes, covers, the block and inline resolution behind coordsAtPos and lineAt,
// the coordinates read from drawn rectangles, and the pointer the update walks the old tree with; in the browser runner's
// page (linux; the runner's clock).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/render/probe-page-tile.ts
// A tree is written as in probe-page-buildtile.ts: "text" a text tile, W(name,length,flags) a widget tile (flags: B
// Before, A After, S IncStart, E IncEnd, K Block; "null:span"/"null:div" NullWidget, "br" the line-end BreakWidget),
// | a widget buffer, L{attrs}[...] a line, M<tag attrs>[...] a mark, R<tag attrs>[...] a block wrapper; # BreakAfter.
// The widget buffers (|) and the trailing BreakWidget (W(br,0,A)) are DROP nodes (decision 2026-12-19 S1 dispositions
// (5), item 2); cases that resolve to them say so.
import {EditorView, Decoration, WidgetType, BlockWrapper} from "@codemirror/view"
import {EditorState, RangeSet} from "@codemirror/state"
import {Tile, TextTile, WidgetTile, LineTile, MarkTile, BlockWrapperTile, WidgetBufferTile, DocTile, TilePointer, CompositeTile}
  from "../../../../../../.harness/view/cm6/view/src/tile"
import browser from "../../../../../../.harness/view/cm6/view/src/browser"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const settle = () => clock().advance(100)
const cap = (f: () => any) => { try { return f() } catch (e: any) { return {error: e.constructor.name, message: e.message} } }

let log: any[] = []
class LW extends WidgetType {
  constructor(readonly name: string, readonly key: string = name, readonly opts: any = {}) { super() }
  eq(o: LW) { return o.key == this.key }
  toDOM() { log.push(["toDOM", this.name]); const s = document.createElement(this.opts.tag || "strong"); s.textContent = this.opts.text ?? this.name; return s }
  destroy(dom: HTMLElement) { log.push(["destroy", this.name, dom.textContent]) }
  get isHidden() { return !!this.opts.hidden }
  get editable() { return !!this.opts.editable }
  coordsAt(dom: HTMLElement, pos: number, side: number) {
    if (this.opts.coords) { log.push(["coordsAt", this.name, pos, side]); return this.opts.coords }
    return null
  }
}
class BW extends LW {
  toDOM() { log.push(["toDOM", this.name]); const s = document.createElement("div"); s.textContent = this.name; s.style.height = "10px"; return s }
}

const fl = (f: number) => (f & 16 ? "B" : "") + (f & 32 ? "A" : "") + (f & 64 ? "S" : "") + (f & 128 ? "E" : "") + (f & 256 ? "K" : "")
const astr = (a: any) => JSON.stringify(a)
function wname(w: any) {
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
const short = (t: any) => t == null ? null : (t instanceof DocTile ? "Doc" : dump(t))
const doc = (v: EditorView) => (v as any).docView.tile as DocTile
const tree = (v: EditorView) => dump(doc(v))
const kind = (t: any) => t instanceof DocTile ? "Doc" : t instanceof BlockWrapperTile ? "Wrapper" : t instanceof LineTile ? "Line"
  : t instanceof MarkTile ? "Mark" : t instanceof TextTile ? "Text" : t instanceof WidgetBufferTile ? "Buffer" : t instanceof WidgetTile ? "Widget" : "?"

const mount = (d: string, extensions: any[] = []) => { const v = new EditorView({doc: d, extensions, parent: parent()}); settle(); return v }
const deco = (ds: any[]) => EditorView.decorations.of(Decoration.set(ds, true))
const mk = (from: number, to: number, spec: any) => Decoration.mark(spec).range(from, to)
const wd = (pos: number, w: WidgetType, side = 0, extra: any = {}) => Decoration.widget({widget: w, side, ...extra}).range(pos)
const bw = (pos: number, name: string, side = -1, extra: any = {}) => Decoration.widget({widget: new BW(name), side, block: true, ...extra}).range(pos)
const rp = (from: number, to: number, spec: any = {}) => Decoration.replace(spec).range(from, to)
const wraps = (ws: any[]) => EditorView.blockWrappers.of(RangeSet.of(ws, true))
const rect = (r: any) => r == null ? null : {left: r.left, right: r.right, top: r.top, bottom: r.bottom}

// Every tile of a tree, depth first, with the arithmetic tile.ts gives it.
function walk(t: any, out: any[] = []) {
  out.push({tile: short(t), kind: kind(t), length: t.length, breakAfter: t.breakAfter, posAtStart: t.posAtStart, posAtEnd: t.posAtEnd,
    root: t.root === null ? null : t.root instanceof DocTile ? "Doc" : "?"})
  for (const c of t.children) walk(c, out)
  // R: DocTile.blockTiles and DocTile.resolveBlock
  const res = (v: EditorView, pos: number, side: number) => cap(() => { const r = doc(v).resolveBlock(pos, side); return short(r.tile) + " @" + r.offset })
  const table = (v: EditorView, positions: number[], sides = [-2, -1, 1, 2]) => {
    const t: Record<string, any> = {}
    for (const p of positions) t[p] = Object.fromEntries(sides.map(s => [s, res(v, p, s)]))
    return t
  }
  const blocks = (v: EditorView) => { const r: any[] = []; doc(v).blockTiles((t, off) => { r.push([short(t), off]) }); return r }
  const caseR = (name: string, d: string, ext: any[], positions?: number[]) => {
    const v = mount(d, ext)
    out[name] = {tree: tree(v), blocks: blocks(v), resolve: table(v, positions ?? Array.from({length: d.length + 1}, (_, i) => i))}
    v.destroy()
  }
  caseR("R.plain", "ab\ncd", [])
  caseR("R.empty", "", [])
  caseR("R.emptyLines", "\n\n", [])
  caseR("R.blockBefore", "ab\ncd", [deco([bw(3, "K", -1)])])
  caseR("R.blockAfter", "ab\ncd", [deco([bw(2, "K", 1)])])
  caseR("R.blockBeforeAt0", "ab", [deco([bw(0, "K", -1)])])
  caseR("R.blockAfterAtEnd", "ab", [deco([bw(2, "K", 1)])])
  caseR("R.blockBothSides", "ab\ncd", [deco([bw(2, "K1", 1), bw(3, "K2", -1)])])
  caseR("R.replaceInc", "ab\ncd\nef", [deco([rp(3, 5, {widget: new BW("X"), block: true})])])
  caseR("R.replaceNonInc", "ab\ncd\nef", [deco([rp(3, 5, {widget: new BW("X"), block: true, inclusive: false})])])
  caseR("R.replaceIncStart", "ab\ncd\nef", [deco([rp(3, 5, {widget: new BW("X"), block: true, inclusiveStart: true, inclusiveEnd: false})])])
  caseR("R.replaceIncEnd", "ab\ncd\nef", [deco([rp(3, 5, {widget: new BW("X"), block: true, inclusiveStart: false, inclusiveEnd: true})])])
  caseR("R.replaceEmptyLine", "one\n\ntwo", [deco([rp(4, 4, {widget: new BW("E"), block: true})])])
  caseR("R.replaceMidLine", "hello", [deco([rp(2, 3, {widget: new BW("X"), block: true})])])
  caseR("R.replaceWhole", "ab\ncd", [deco([rp(0, 5, {widget: new BW("X"), block: true})])])
  caseR("R.replaceWithBlockPoints", "ab\ncd\nef", [deco([rp(3, 5, {widget: new BW("X"), block: true}), bw(3, "P1", -1), bw(5, "P2", 1)])])
  caseR("R.wrapper", "ab\ncd\nef", [wraps([BlockWrapper.create({tagName: "section"}).range(3, 5)])])
  caseR("R.wrapperNested", "ab\ncd", [wraps([BlockWrapper.create({tagName: "section"}).range(0, 5), BlockWrapper.create({tagName: "nav", rank: 10}).range(0, 5)])])
  caseR("R.astral", "a😀\nb", [])
  caseR("R.outOfRange", "ab", [], [3, 99, -1])
  caseR("R.blockAfterMidLine", "hello", [deco([bw(2, "K", 1)])])
  caseR("R.blockBeforeMidLine", "hello", [deco([bw(2, "K", -1)])])
  caseR("R.zeroReplaceMidLine", "hello", [deco([rp(2, 2, {widget: new BW("Z"), block: true})])])
  {
    const v = mount("ab")
    out["R.coordsAtPosOutOfRange"] = {p3: cap(() => v.coordsAtPos(3)), m1: cap(() => v.coordsAtPos(-1))}
    v.destroy()
  }
  {
    const d = Array.from({length: 3000}, (_, i) => "line " + i).join("\n")
    const v = mount(d, [EditorView.editorAttributes.of({style: "height: 300px"}), EditorView.theme({"&": {height: "300px"}, ".cm-scroller": {overflow: "auto"}})])
    const far = d.length - 3
    out["R.gap"] = {viewport: v.viewport, blocks: blocks(v).map(([t, o]) => [t.length > 60 ? t.slice(0, 60) : t, o]).filter((_: any, i: number, a: any[]) => i < 2 || i >= a.length - 2),
      far: res(v, far, 1), farCoords: v.coordsAtPos(far), lastVisible: res(v, v.viewport.to, -1)}
    v.destroy()
  }
  // R2: blockTiles stops at the first answer that is not undefined, and passes wrapper breaks
  {
    const v = mount("ab\ncd\nef", [wraps([BlockWrapper.create({tagName: "section"}).range(0, 3)])])
    const seen: any[] = []
    const r = doc(v).blockTiles((t, off) => { seen.push(off); return off >= 3 ? "stop@" + off : undefined })
    const seenNull: any[] = []
    const r2 = doc(v).blockTiles((t, off) => { seenNull.push(off); return null as any })
    out["R2.stop"] = {result: r, seen, nullResult: r2, seenNull, none: doc(v).blockTiles(() => undefined)}
    v.destroy()
  }
  // R3: what the callers of resolveBlock see: coordsAtPos, lineAt (DocView), textDirectionAt
  {
    const v = mount("ab\ncd\nef", [deco([rp(3, 5, {widget: new BW("X"), block: true}), bw(0, "K", -1)])])
    const la = (p: number, s: number) => { const l = (v as any).docView.lineAt(p, s); return l ? short(l) : null }
    out["R3.lineAt"] = {tree: tree(v), "0,-1": la(0, -1), "0,2": la(0, 2), "3,1": la(3, 1), "5,-1": la(5, -1), "6,-1": la(6, -1), "6,-2": la(6, -2), "2,2": la(2, 2)}
    v.destroy()
  }

  // I: LineTile.resolveInline (forCoords false and true) and LineTile.coordsIn, through the line holding pos
  const lineOf = (v: EditorView, pos: number) => { const r = doc(v).resolveBlock(pos, 1); return {line: r.tile as any, off: r.offset} }
  const inl = (v: EditorView, pos: number, side: number, fc: boolean) => {
    const {line, off} = lineOf(v, pos)
    if (!(line instanceof LineTile)) return "not a line"
    const r = line.resolveInline(off, side, fc)
    return r ? short(r.tile) + " @" + r.offset : null
  }
  const R1 = (r: any) => r == null ? null : [r.left, r.right, r.top, r.bottom].map((x: number) => Math.round(x * 100) / 100)
  const caseI = (name: string, d: string, ext: any[], positions?: number[], extra?: (v: EditorView) => any) => {
    const v = mount(d, ext)
    const t: Record<string, any> = {}
    for (const p of positions ?? Array.from({length: d.length + 1}, (_, i) => i)) {
      t[p] = {}
      for (const s of [-2, -1, 1, 2]) t[p][s] = {dom: inl(v, p, s, false), coords: inl(v, p, s, true), rect: R1(cap(() => v.coordsAtPos(p, s as any)))}
    }
    out[name] = {tree: tree(v), inline: t, ...(extra ? {extra: extra(v)} : {})}
    v.destroy()
  }
  caseI("I.text", "abc", [])
  caseI("I.mark", "abc", [deco([mk(1, 2, {class: "m"})])])
  caseI("I.widgetAfter", "ab", [deco([wd(1, new LW("P"), 1)])])
  caseI("I.widgetBefore", "ab", [deco([wd(1, new LW("N"), -1)])])
  caseI("I.widgetHiddenAfter", "ab", [deco([wd(1, new LW("H", "H", {hidden: true}), 1)])])
  caseI("I.widgetHiddenBefore", "ab", [deco([wd(1, new LW("H", "H", {hidden: true}), -1)])])
  caseI("I.widgetsBoth", "ab", [deco([wd(1, new LW("N"), -1), wd(1, new LW("P"), 1)])])
  caseI("I.replace", "abc", [deco([rp(1, 2, {widget: new LW("R")})])])
  caseI("I.replaceInc", "abc", [deco([rp(1, 2, {widget: new LW("R"), inclusive: true})])])
  caseI("I.replaceNoWidget", "abc", [deco([rp(1, 2)])])
  caseI("I.emptyLine", "a\n\nb", [], [2])
  caseI("I.empty", "", [], [0])
  caseI("I.lineEndWidget", "ab", [deco([wd(2, new LW("E"), 1)])])
  caseI("I.lineStartWidget", "ab", [deco([wd(0, new LW("S"), -1)])])
  caseI("I.astral", "a😀b", [])
  caseI("I.widgetAtStartOfMark", "abc", [deco([mk(1, 3, {class: "m"}), wd(1, new LW("P"), 1)])])
  // I.wrap: a hidden widget at the end of a visual line, text after it wrapped to the next one (onSameLine)
  caseI("I.wrapHidden", "aaaa bbbb", [EditorView.lineWrapping, EditorView.theme({"&": {width: "60px"}}), deco([wd(5, new LW("H", "H", {hidden: true, text: "x"}), 1)])], [4, 5, 6],
    v => ({rects: Array.from(v.contentDOM.querySelectorAll(".cm-line strong")).map((e: any) => R1(e.getBoundingClientRect()))}))
  {
    // the same logic on the same drawn line with the widget buffer tiles taken out of the tile tree (their elements stay drawn)
    const v = mount("aaaa bbbb", [EditorView.lineWrapping, EditorView.theme({"&": {width: "60px"}}), deco([wd(5, new LW("H", "H", {hidden: true, text: "x"}), 1)])])
    const line = doc(v).children[0] as any
    const withBuffers = {inline: (r => r && short(r.tile) + " @" + r.offset)(line.resolveInline(5, 1, true)), rect: R1(line.coordsIn(5, 1, false))}
    line._children = line._children.filter((c: any) => !(c instanceof WidgetBufferTile))
    out["I.wrapHiddenNoBuffers"] = {withBuffers, tree: dump(line), inline: (r => r && short(r.tile) + " @" + r.offset)(line.resolveInline(5, 1, true)),
      rect: R1(line.coordsIn(5, 1, false))}
    v.destroy()
  }
  caseI("I.wrapHiddenBefore", "aaaa bbbb", [EditorView.lineWrapping, EditorView.theme({"&": {width: "60px"}}), deco([wd(5, new LW("H", "H", {hidden: true, text: "x"}), -1)])], [4, 5, 6])
  caseI("I.wrapPlain", "aaaa bbbb", [EditorView.lineWrapping, EditorView.theme({"&": {width: "60px"}})], [4, 5, 6])
  // I2: resolveInline returning null, and LineTile.coordsIn's fallback
  {
    const v = mount("a\n\nb")
    const {line} = lineOf(v, 2)
    out["I2.emptyLineSide2"] = {inline: line.resolveInline(0, 2, true), coords: R1(line.coordsIn(0, 2 as any)), fallback: R1((line.dom.lastChild as any).getBoundingClientRect()),
      lastChild: line.dom.lastChild!.nodeName, coordsAtPos2: R1(v.coordsAtPos(2, 2 as any)), coordsAtPos1: R1(v.coordsAtPos(2, 1))}
    const l2 = LineTile.start({class: "cm-line"})
    v.contentDOM.appendChild(l2.dom)
    out["I2.noChildren"] = {inline: l2.resolveInline(0, 1, true), coords: R1(l2.coordsIn(0, 1)), elementRect: R1(l2.dom.getBoundingClientRect())}
    const l3 = LineTile.start({class: "cm-line"}); const tn = document.createTextNode(""); l3.dom.appendChild(tn); v.contentDOM.appendChild(l3.dom)
    out["I2.lastChildNoRects"] = {coords: l3.coordsIn(0, 1)}
    v.destroy()
  }
  // TC: TextTile.coordsIn: which range and rectangle, by side and rtl; the non-Chrome/Gecko and Safari branches by toggling the platform flags
  {
    const v = mount("abc\nxyz")
    const t = (doc(v).children[0] as LineTile).children[0] as TextTile
    const run = () => {
      const r: any = {}
      for (const p of [0, 1, 3, 5]) for (const s of [-1, 0, 1]) for (const rtl of [undefined, false, true])
        r[`${p},${s},${rtl}`] = R1(t.coordsIn(p, s, rtl))
      return r
    }
    out["TC.chrome"] = run()
    const save = {chrome: browser.chrome, gecko: browser.gecko, safari: browser.safari}
    ;(browser as any).chrome = false
    out["TC.webkit"] = run()
    ;(browser as any).safari = true
    out["TC.safari"] = run()
    Object.assign(browser, save)
    const empty = TextTile.of("")
    v.contentDOM.firstChild!.appendChild(empty.dom)
    out["TC.emptyText"] = {chrome: [R1(empty.coordsIn(0, 1)), R1(empty.coordsIn(0, -1))]}
    ;(browser as any).chrome = false
    out["TC.emptyText"].webkit = [R1(empty.coordsIn(0, 1)), R1(empty.coordsIn(0, -1))]
    Object.assign(browser, save)
    const detached = TextTile.of("abc")
    out["TC.detached"] = R1(detached.coordsIn(1, 1, false))
    out["TC.lineRect"] = R1((doc(v).children[0] as any).dom.getBoundingClientRect())
    v.destroy()
  }
  // TC2: a text tile split across visual lines (wrapping): first or last rectangle
  {
    const v = mount("aaaa bbbb", [EditorView.lineWrapping, EditorView.theme({"&": {width: "60px"}})])
    const t = (doc(v).children[0] as LineTile).children[0] as TextTile
    out["TC2.wrap"] = {rects5: Array.from(t.dom.ownerDocument.createRange().getClientRects()).length,
      "5,-1": R1(t.coordsIn(5, -1)), "5,1": R1(t.coordsIn(5, 1)), "4,1": R1(t.coordsIn(4, 1)), "4,-1": R1(t.coordsIn(4, -1)),
      coords5m: R1(v.coordsAtPos(5, -1)), coords5p: R1(v.coordsAtPos(5, 1))}
    v.destroy()
  }
  // WC: WidgetTile.coordsInWidget, inline, with no coordsAt: rectangle choice by flags and pos
  {
    log = []
    const v = mount("ab\ncd", [EditorView.lineWrapping, EditorView.theme({"&": {width: "80px"}}), deco([
      wd(1, new LW("P", "P", {text: "pp"}), 1), wd(1, new LW("N", "N", {text: "nn"}), -1), rp(4, 5, {widget: new LW("R", "R", {text: "rr"})}),
      wd(3, new LW("W", "W", {text: "wwww wwww wwww"}), 1)])])
    const tiles: any[] = []
    const visit = (t: any) => { if (t instanceof WidgetTile && (t.widget as any).name != undefined && !(t instanceof WidgetBufferTile)) tiles.push(t); t.children.forEach(visit) }
    visit(doc(v))
    out["WC.tree"] = tree(v)
    out["WC.inline"] = tiles.map(t => ({tile: short(t), rects: Array.from(t.dom.getClientRects()).map(R1),
      "0,-1": R1(t.coordsIn(0, -1)), "0,1": R1(t.coordsIn(0, 1)), "1,-1": R1(t.coordsIn(1, -1)), "1,1": R1(t.coordsIn(1, 1))}))
    v.destroy()
  }
  {
    // WC2: a replacement and side widgets whose element wraps over three visual lines: which rectangle each (pos, side) takes
    log = []
    const long = "wwww wwww wwww"
    const v = mount("ab\ncd\nef", [EditorView.lineWrapping, EditorView.theme({"&": {width: "80px"}}), deco([
      rp(1, 2, {widget: new LW("R", "R", {text: long})}), wd(4, new LW("B", "B", {text: long}), -1), wd(7, new LW("A", "A", {text: long}), 1)])])
    const tiles: any[] = []
    const visit = (t: any) => { if (t instanceof WidgetTile && (t.widget as any).name != undefined) tiles.push(t); t.children.forEach(visit) }
    visit(doc(v))
    out["WC2.tree"] = tree(v)
    out["WC2.tiles"] = tiles.map(t => ({tile: short(t), rects: Array.from(t.dom.getClientRects()).map(R1),
      "0,-1": R1(t.coordsIn(0, -1)), "0,1": R1(t.coordsIn(0, 1)), "1,-1": R1(t.coordsIn(1, -1)), "1,1": R1(t.coordsIn(1, 1))}))
    out["WC2.coordsAtPos"] = {"1,1": R1(v.coordsAtPos(1, 1)), "2,-1": R1(v.coordsAtPos(2, -1)), "4,-1": R1(v.coordsAtPos(4, -1)), "4,1": R1(v.coordsAtPos(4, 1)),
      "7,1": R1(v.coordsAtPos(7, 1)), "7,-1": R1(v.coordsAtPos(7, -1))}
    const hiddenEl = new WidgetTile(document.createElement("span"), 0, new LW("Z"), 0)
    out["WC.noRects"] = hiddenEl.coordsIn(0, 1)
    v.destroy()
  }

  // TB: the base Tile.coordsIn of tiles with no override (mark, wrapper, document)
  {
    const v = mount("abc", [deco([mk(0, 2, {class: "m"})]), wraps([BlockWrapper.create({tagName: "section"}).range(0, 3)])])
    const wr = doc(v).children[0] as any, mark = wr.children[0].children[0]
    out["TB.baseCoordsIn"] = {tree: tree(v), mark: mark.coordsIn(0, 1), wrapper: wr.coordsIn(0, 1), doc: doc(v).coordsIn(0, 1)}
    v.destroy()
  }
  // TP: TilePointer.advance over drawn trees, with a recording walker; the state after each call
  const ptrState = (p: any) => ({tile: short(p.tile), index: p.index, beforeBreak: p.beforeBreak, depth: p.parents.length, root: p.root instanceof DocTile})
  const recorder = (log: any[], skipAnswer?: (t: any) => any) => ({
    skip: (t: any, from: number, to: number) => { log.push(["skip", short(t), from, to]); return skipAnswer ? skipAnswer(t) : undefined },
    enter: (t: any) => log.push(["enter", short(t)]), leave: (t: any) => log.push(["leave", short(t)]), break: () => log.push(["break"])})
  const caseTP = (name: string, d: string, ext: any[], steps: [number, -1 | 1][], skipAnswer?: (t: any) => any, noWalker = false) => {
    const v = mount(d, ext)
    const p = new TilePointer(doc(v))
    const r: any[] = []
    for (const [dist, side] of steps) {
      const log: any[] = []
      const ret = p.advance(dist, side, noWalker ? undefined : recorder(log, skipAnswer))
      r.push({dist, side, log, state: ptrState(p), returnsSelf: ret === p})
    }
    out[name] = {tree: tree(v), initial: ptrState(new TilePointer(doc(v))), steps: r}
    v.destroy()
  }
  caseTP("TP.plainMinus", "ab\ncd", [], [[1, -1], [1, -1], [1, -1], [2, -1]])
  caseTP("TP.plainPlus", "ab\ncd", [], [[1, 1], [1, 1], [1, 1], [2, 1]])
  caseTP("TP.zero", "ab\ncd", [], [[0, -1], [0, 1]])
  caseTP("TP.wholeLine", "ab\ncd", [], [[3, -1], [2, 1], [0, 1]])
  caseTP("TP.wholeLinePlus", "ab\ncd", [], [[2, 1]])
  caseTP("TP.wholeLineMinus", "ab\ncd", [], [[2, -1]])
  caseTP("TP.mark", "abc", [deco([mk(1, 2, {class: "m"})])], [[1, -1], [0, 1], [1, -1], [1, 1]])
  caseTP("TP.markPlus", "abc", [deco([mk(1, 2, {class: "m"})])], [[1, 1]])
  caseTP("TP.widget", "ab", [deco([wd(1, new LW("P"), 1)])], [[1, -1], [0, 1], [1, 1]])
  caseTP("TP.widgetPlus", "ab", [deco([wd(1, new LW("P"), 1)])], [[1, 1]])
  caseTP("TP.replace", "abcd", [deco([rp(1, 3, {widget: new LW("R")})])], [[2, -1], [2, -1]])
  caseTP("TP.block", "ab\ncd", [deco([bw(3, "K", -1)])], [[3, -1], [0, 1], [2, 1]])
  caseTP("TP.wrapper", "ab\ncd\nef", [wraps([BlockWrapper.create({tagName: "section"}).range(3, 5)])], [[4, -1], [4, 1]])
  caseTP("TP.toEnd", "ab\ncd", [], [[5, 1], [0, 1]])
  caseTP("TP.toEndMinus", "ab\ncd", [], [[5, -1]])
  caseTP("TP.emptyDoc", "", [], [[0, 1], [0, -1]])
  caseTP("TP.noWalker", "ab\ncd", [deco([mk(0, 1, {class: "m"})])], [[4, -1]], undefined, true)
  caseTP("TP.skipFalseComposite", "ab\ncd", [deco([mk(0, 1, {class: "m"})])], [[4, -1]], t => t.isComposite() ? false : undefined)
  caseTP("TP.skipFalseAll", "ab\ncd", [], [[4, -1]], () => false)
  caseTP("TP.astral", "a😀b", [], [[2, -1], [2, -1]])
  {
    const v = mount("ab")
    const p = new TilePointer(doc(v))
    out["TP.pastEnd"] = cap(() => { p.advance(5, -1); return ptrState(p) })
    v.destroy()
  }

  return out
}

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // A: position arithmetic over a drawn tree
  {
    const v = mount("ab\ncd\n", [deco([mk(0, 1, {class: "m"}), wd(4, new LW("I"), 1), bw(3, "K", -1)])])
    out["A.tree"] = tree(v)
    out["A.walk"] = walk(doc(v)).filter(r => r.kind != "Buffer")
    const d = doc(v), line1 = d.children[0] as LineTile
    out["A.docPosAtStart"] = d.posAtStart
    out["A.docLength"] = {tile: d.length, doc: v.state.doc.length}
    out["A.posBeforeStart"] = d.posBefore(d.children[1], 100)
    out["A.posAfter"] = d.posAfter(d.children[1])
    out["A.posBeforeNonChild"] = cap(() => d.posBefore(line1.children[0]))
    out["A.posBeforeDetached"] = cap(() => d.posBefore(TextTile.of("x")))
    out["A.posBeforeEmptyNonComposite"] = cap(() => TextTile.of("x").posBefore(TextTile.of("y")))
    out["A.posAfterNonChild"] = cap(() => d.posAfter(line1.children[0]))
    const textB = line1.children[1]
    out["A.sharedNoChildren"] = {tile: short(textB), textChildren: textB.children.length,
      sameArray: textB.children === (TextTile.of("z").children), compositeOwn: line1.children !== d.children}
    out["A.lastChild"] = {line: short(line1.lastChild), emptyMark: (MarkTile.of(Decoration.mark({class: "e"}) as any) as any).lastChild}
    v.destroy()
  }
  // A2: a detached tile and a tile whose parent was dropped
  {
    const t = TextTile.of("abc")
    out["A2.detached"] = {posAtStart: t.posAtStart, posAtEnd: t.posAtEnd, root: t.root, length: t.length, flags: t.flags, breakAfter: t.breakAfter}
    const v = mount("ab\ncd")
    const oldLine = doc(v).children[1] as LineTile, oldText = oldLine.children[0]
    v.dispatch({changes: {from: 3, to: 5, insert: "zz"}})
    out["A2.afterUpdate"] = {tree: tree(v), oldLineInTree: doc(v).children.includes(oldLine), oldLineParent: oldLine.parent ? kind(oldLine.parent) : null,
      oldLineRoot: oldLine.root ? "Doc" : null, oldTextParentSame: oldText.parent === oldLine}
    v.destroy()
    out["A2.destroyClearsParent"] = {lineParentAfterViewDestroy: oldLine.parent ? kind(oldLine.parent) : null}
  }
  // A3: the root of a pointer and of a tile, and a tile with a BreakAfter
  {
    const v = mount("a\nb")
    const d = doc(v)
    out["A3.root"] = {doc: d.root === d, line: d.children[0].root === d, text: (d.children[0] as any).children[0].root === d}
    out["A3.breakAfter"] = d.children.map((c: any) => ({tile: short(c), breakAfter: c.breakAfter, flags: c.flags & 1}))
    v.destroy()
  }

  // P: predicates, attributes and covers per class
  {
    const v = mount("ab\ncd\nef", [
      deco([mk(0, 1, {class: "m", attributes: {title: "t"}}), wd(1, new LW("P"), 1), wd(1, new LW("H", "H", {hidden: true}), -1),
        rp(4, 5, {widget: new LW("R")}), rp(5, 6, {widget: new LW("RI"), inclusive: true}), rp(6, 7, {widget: new BW("KB"), block: true}),
        Decoration.line({class: "ln"}).range(3)]),
      wraps([BlockWrapper.create({tagName: "section", attributes: {class: "w"}}).range(0, 2)])])
    out["P.tree"] = tree(v)
    const rows: any[] = []
    const visit = (t: any) => {
      rows.push({tile: short(t), kind: kind(t), isWidget: t.isWidget(), isHidden: t.isHidden, isComposite: t.isComposite(), isLine: t.isLine(),
        isText: t.isText(), isBlock: t.isBlock(), domAttrs: t.domAttrs, coversStart: t.covers(-1), coversEnd: t.covers(1)})
      for (const c of t.children) visit(c)
    }
    visit(doc(v))
    out["P.rows"] = rows
    v.destroy()
    const v2 = mount("ab\ncd\nef", [wraps([BlockWrapper.create({tagName: "section"}).range(0, 3)])])
    out["P.wrapperLength"] = {tree: tree(v2), wrapper: doc(v2).children[0].length, wrapperBreakAfter: doc(v2).children[0].breakAfter,
      doc: doc(v2).length, walk: walk(doc(v2)).map(r => [r.kind, r.posAtStart, r.posAtEnd])}
    v2.destroy()
  }
  // P2: covers of widget flag combinations, built directly
  {
    const w = new LW("c")
    const fls: [string, number][] = [["none", 0], ["Before", 16], ["After", 32], ["IncStart", 64], ["IncEnd", 128], ["IncStart|IncEnd", 192],
      ["Before|IncStart", 80], ["After|IncEnd", 160], ["Block", 256], ["Block|IncStart|IncEnd", 448], ["Block|Before", 272]]
    out["P2.widgetCovers"] = fls.map(([n, f]) => { const t = new WidgetTile(document.createElement("span"), 2, w, f); return {flags: n, start: t.covers(-1), end: t.covers(1)} })
    const wr = BlockWrapper.create({tagName: "div"})
    const empty = BlockWrapperTile.of(wr, false)
    const withKids = (a: number, b: number) => { const t = BlockWrapperTile.of(wr, false); t.append(new WidgetTile(document.createElement("div"), 1, w, a)); t.append(new WidgetTile(document.createElement("div"), 1, w, b)); return t }
    out["P2.wrapperCovers"] = {empty: [empty.covers(-1), empty.covers(1)],
      lineOnly: (() => { const t = BlockWrapperTile.of(wr, false); t.append(LineTile.start({class: "cm-line"})); return [t.covers(-1), t.covers(1)] })(),
      incStartThenIncEnd: (() => { const t = withKids(64 | 256, 128 | 256); return [t.covers(-1), t.covers(1)] })(),
      incEndThenIncStart: (() => { const t = withKids(128 | 256, 64 | 256); return [t.covers(-1), t.covers(1)] })(),
      nested: (() => { const t = BlockWrapperTile.of(wr, false); t.append(BlockWrapperTile.of(wr, false)); return [t.covers(-1), t.covers(1)] })()}
  }
  // F: the factories
  {
    log = []
    const ed = document.createElement("i")
    const given = WidgetTile.of(new LW("G"), null as any, 0, 16, ed)
    const built = WidgetTile.of(new LW("N"), null as any, 3, 64)
    const editable = WidgetTile.of(new LW("E", "E", {editable: true}), null as any, 0, 32)
    out["F.widgetOf"] = {log, givenSame: given.dom === ed, givenCE: ed.contentEditable, builtCE: built.dom.contentEditable, builtLength: built.length,
      builtFlags: fl(built.flags), editableCE: editable.dom.contentEditable, nullDom: (() => { log = []; const t = WidgetTile.of(new LW("Z"), null as any, 0, 0, null); return {log, ce: t.dom.contentEditable} })()}
    const attrs = {class: "cm-line x"}
    const l1 = LineTile.start(attrs), l2 = LineTile.start(attrs, document.createElement("div")), l3 = LineTile.start(attrs, document.createElement("div"), true)
    out["F.lineStart"] = {sameAttrs: l1.attrs === attrs, domAttrs: l1.domAttrs, flags: [l1.flags, l2.flags, l3.flags], tag: l1.dom.nodeName, length: l1.length}
    const m = Decoration.mark({tagName: "em", attributes: {title: "t"}, class: "c"}) as any
    const m1 = MarkTile.of(m), m2 = MarkTile.of(m, document.createElement("b"))
    out["F.markOf"] = {domAttrs: m1.domAttrs, sameAsMark: m1.domAttrs === m.attrs, tag: m1.dom.nodeName, givenTag: m2.dom.nodeName, flags: [m1.flags, m2.flags]}
    const t1 = TextTile.of("a😀b"), t2 = TextTile.of("xy", document.createTextNode("other"))
    out["F.textOf"] = {length: t1.length, text: t1.text, flags: [t1.flags, t2.flags], givenNode: t2.dom.nodeValue, givenText: t2.text, givenLength: t2.length}
    const wr = BlockWrapper.create({tagName: "section", attributes: {class: "w", "data-k": "1"}})
    const b1 = BlockWrapperTile.of(wr, false), b2 = BlockWrapperTile.of(wr, true), b3 = BlockWrapperTile.of(wr, true, document.createElement("aside"))
    const wrNoClass = BlockWrapper.create({tagName: "nav", attributes: {id: "n"}})
    out["F.wrapperOf"] = {attrs: [b1.domAttrs, b2.domAttrs, b3.domAttrs, BlockWrapperTile.of(wrNoClass, true).domAttrs], sameAsWrapper: b1.domAttrs === wr.attributes,
      partialMutatesWrapper: wr.attributes, flags: [b1.flags, b2.flags, b3.flags], tags: [b1.dom.nodeName, b3.dom.nodeName], isBlock: b1.isBlock(), length: b1.length}
  }
  // D: destroy
  {
    log = []
    const w = new LW("D")
    const t = WidgetTile.of(w, null as any, 0, 0)
    const line = LineTile.start({class: "cm-line"})
    line.append(t)
    let parentAtDestroy: any = "unset"
    const w2 = new (class extends LW { destroy(dom: HTMLElement) { parentAtDestroy = t2.parent; super.destroy(dom) } })("D2")
    const t2 = WidgetTile.of(w2, null as any, 0, 0)
    line.append(t2)
    t.destroy(); t2.destroy()
    const txt = TextTile.of("x"); line.append(txt); txt.destroy()
    out["D.destroy"] = {log, parentAfter: [t.parent, t2.parent, txt.parent].map(p => p ? kind(p) : null), parentSeenByWidgetDestroy: parentAtDestroy ? kind(parentAtDestroy) : parentAtDestroy,
      lineStillHolds: line.children.length}
  }

  // R: DocTile.blockTiles and DocTile.resolveBlock
  const res = (v: EditorView, pos: number, side: number) => cap(() => { const r = doc(v).resolveBlock(pos, side); return short(r.tile) + " @" + r.offset })
  const table = (v: EditorView, positions: number[], sides = [-2, -1, 1, 2]) => {
    const t: Record<string, any> = {}
    for (const p of positions) t[p] = Object.fromEntries(sides.map(s => [s, res(v, p, s)]))
    return t
  }
  const blocks = (v: EditorView) => { const r: any[] = []; doc(v).blockTiles((t, off) => { r.push([short(t), off]) }); return r }
  const caseR = (name: string, d: string, ext: any[], positions?: number[]) => {
    const v = mount(d, ext)
    out[name] = {tree: tree(v), blocks: blocks(v), resolve: table(v, positions ?? Array.from({length: d.length + 1}, (_, i) => i))}
    v.destroy()
  }
  caseR("R.plain", "ab\ncd", [])
  caseR("R.empty", "", [])
  caseR("R.emptyLines", "\n\n", [])
  caseR("R.blockBefore", "ab\ncd", [deco([bw(3, "K", -1)])])
  caseR("R.blockAfter", "ab\ncd", [deco([bw(2, "K", 1)])])
  caseR("R.blockBeforeAt0", "ab", [deco([bw(0, "K", -1)])])
  caseR("R.blockAfterAtEnd", "ab", [deco([bw(2, "K", 1)])])
  caseR("R.blockBothSides", "ab\ncd", [deco([bw(2, "K1", 1), bw(3, "K2", -1)])])
  caseR("R.replaceInc", "ab\ncd\nef", [deco([rp(3, 5, {widget: new BW("X"), block: true})])])
  caseR("R.replaceNonInc", "ab\ncd\nef", [deco([rp(3, 5, {widget: new BW("X"), block: true, inclusive: false})])])
  caseR("R.replaceIncStart", "ab\ncd\nef", [deco([rp(3, 5, {widget: new BW("X"), block: true, inclusiveStart: true, inclusiveEnd: false})])])
  caseR("R.replaceIncEnd", "ab\ncd\nef", [deco([rp(3, 5, {widget: new BW("X"), block: true, inclusiveStart: false, inclusiveEnd: true})])])
  caseR("R.replaceEmptyLine", "one\n\ntwo", [deco([rp(4, 4, {widget: new BW("E"), block: true})])])
  caseR("R.replaceMidLine", "hello", [deco([rp(2, 3, {widget: new BW("X"), block: true})])])
  caseR("R.replaceWhole", "ab\ncd", [deco([rp(0, 5, {widget: new BW("X"), block: true})])])
  caseR("R.replaceWithBlockPoints", "ab\ncd\nef", [deco([rp(3, 5, {widget: new BW("X"), block: true}), bw(3, "P1", -1), bw(5, "P2", 1)])])
  caseR("R.wrapper", "ab\ncd\nef", [wraps([BlockWrapper.create({tagName: "section"}).range(3, 5)])])
  caseR("R.wrapperNested", "ab\ncd", [wraps([BlockWrapper.create({tagName: "section"}).range(0, 5), BlockWrapper.create({tagName: "nav", rank: 10}).range(0, 5)])])
  caseR("R.astral", "a😀\nb", [])
  caseR("R.outOfRange", "ab", [], [3, 99, -1])
  caseR("R.blockAfterMidLine", "hello", [deco([bw(2, "K", 1)])])
  caseR("R.blockBeforeMidLine", "hello", [deco([bw(2, "K", -1)])])
  caseR("R.zeroReplaceMidLine", "hello", [deco([rp(2, 2, {widget: new BW("Z"), block: true})])])
  {
    const v = mount("ab")
    out["R.coordsAtPosOutOfRange"] = {p3: cap(() => v.coordsAtPos(3)), m1: cap(() => v.coordsAtPos(-1))}
    v.destroy()
  }
  {
    const d = Array.from({length: 3000}, (_, i) => "line " + i).join("\n")
    const v = mount(d, [EditorView.editorAttributes.of({style: "height: 300px"}), EditorView.theme({"&": {height: "300px"}, ".cm-scroller": {overflow: "auto"}})])
    const far = d.length - 3
    out["R.gap"] = {viewport: v.viewport, blocks: blocks(v).map(([t, o]) => [t.length > 60 ? t.slice(0, 60) : t, o]).filter((_: any, i: number, a: any[]) => i < 2 || i >= a.length - 2),
      far: res(v, far, 1), farCoords: v.coordsAtPos(far), lastVisible: res(v, v.viewport.to, -1)}
    v.destroy()
  }
  // R2: blockTiles stops at the first answer that is not undefined, and passes wrapper breaks
  {
    const v = mount("ab\ncd\nef", [wraps([BlockWrapper.create({tagName: "section"}).range(0, 3)])])
    const seen: any[] = []
    const r = doc(v).blockTiles((t, off) => { seen.push(off); return off >= 3 ? "stop@" + off : undefined })
    const seenNull: any[] = []
    const r2 = doc(v).blockTiles((t, off) => { seenNull.push(off); return null as any })
    out["R2.stop"] = {result: r, seen, nullResult: r2, seenNull, none: doc(v).blockTiles(() => undefined)}
    v.destroy()
  }
  // R3: what the callers of resolveBlock see: coordsAtPos, lineAt (DocView), textDirectionAt
  {
    const v = mount("ab\ncd\nef", [deco([rp(3, 5, {widget: new BW("X"), block: true}), bw(0, "K", -1)])])
    const la = (p: number, s: number) => { const l = (v as any).docView.lineAt(p, s); return l ? short(l) : null }
    out["R3.lineAt"] = {tree: tree(v), "0,-1": la(0, -1), "0,2": la(0, 2), "3,1": la(3, 1), "5,-1": la(5, -1), "6,-1": la(6, -1), "6,-2": la(6, -2), "2,2": la(2, 2)}
    v.destroy()
  }

  // I: LineTile.resolveInline (forCoords false and true) and LineTile.coordsIn, through the line holding pos
  const lineOf = (v: EditorView, pos: number) => { const r = doc(v).resolveBlock(pos, 1); return {line: r.tile as any, off: r.offset} }
  const inl = (v: EditorView, pos: number, side: number, fc: boolean) => {
    const {line, off} = lineOf(v, pos)
    if (!(line instanceof LineTile)) return "not a line"
    const r = line.resolveInline(off, side, fc)
    return r ? short(r.tile) + " @" + r.offset : null
  }
  const R1 = (r: any) => r == null ? null : [r.left, r.right, r.top, r.bottom].map((x: number) => Math.round(x * 100) / 100)
  const caseI = (name: string, d: string, ext: any[], positions?: number[], extra?: (v: EditorView) => any) => {
    const v = mount(d, ext)
    const t: Record<string, any> = {}
    for (const p of positions ?? Array.from({length: d.length + 1}, (_, i) => i)) {
      t[p] = {}
      for (const s of [-2, -1, 1, 2]) t[p][s] = {dom: inl(v, p, s, false), coords: inl(v, p, s, true), rect: R1(cap(() => v.coordsAtPos(p, s as any)))}
    }
    out[name] = {tree: tree(v), inline: t, ...(extra ? {extra: extra(v)} : {})}
    v.destroy()
  }
  caseI("I.text", "abc", [])
  caseI("I.mark", "abc", [deco([mk(1, 2, {class: "m"})])])
  caseI("I.widgetAfter", "ab", [deco([wd(1, new LW("P"), 1)])])
  caseI("I.widgetBefore", "ab", [deco([wd(1, new LW("N"), -1)])])
  caseI("I.widgetHiddenAfter", "ab", [deco([wd(1, new LW("H", "H", {hidden: true}), 1)])])
  caseI("I.widgetHiddenBefore", "ab", [deco([wd(1, new LW("H", "H", {hidden: true}), -1)])])
  caseI("I.widgetsBoth", "ab", [deco([wd(1, new LW("N"), -1), wd(1, new LW("P"), 1)])])
  caseI("I.replace", "abc", [deco([rp(1, 2, {widget: new LW("R")})])])
  caseI("I.replaceInc", "abc", [deco([rp(1, 2, {widget: new LW("R"), inclusive: true})])])
  caseI("I.replaceNoWidget", "abc", [deco([rp(1, 2)])])
  caseI("I.emptyLine", "a\n\nb", [], [2])
  caseI("I.empty", "", [], [0])
  caseI("I.lineEndWidget", "ab", [deco([wd(2, new LW("E"), 1)])])
  caseI("I.lineStartWidget", "ab", [deco([wd(0, new LW("S"), -1)])])
  caseI("I.astral", "a😀b", [])
  caseI("I.widgetAtStartOfMark", "abc", [deco([mk(1, 3, {class: "m"}), wd(1, new LW("P"), 1)])])
  // I.wrap: a hidden widget at the end of a visual line, text after it wrapped to the next one (onSameLine)
  caseI("I.wrapHidden", "aaaa bbbb", [EditorView.lineWrapping, EditorView.theme({"&": {width: "60px"}}), deco([wd(5, new LW("H", "H", {hidden: true, text: "x"}), 1)])], [4, 5, 6],
    v => ({rects: Array.from(v.contentDOM.querySelectorAll(".cm-line strong")).map((e: any) => R1(e.getBoundingClientRect()))}))
  {
    // the same logic on the same drawn line with the widget buffer tiles taken out of the tile tree (their elements stay drawn)
    const v = mount("aaaa bbbb", [EditorView.lineWrapping, EditorView.theme({"&": {width: "60px"}}), deco([wd(5, new LW("H", "H", {hidden: true, text: "x"}), 1)])])
    const line = doc(v).children[0] as any
    const withBuffers = {inline: (r => r && short(r.tile) + " @" + r.offset)(line.resolveInline(5, 1, true)), rect: R1(line.coordsIn(5, 1, false))}
    line._children = line._children.filter((c: any) => !(c instanceof WidgetBufferTile))
    out["I.wrapHiddenNoBuffers"] = {withBuffers, tree: dump(line), inline: (r => r && short(r.tile) + " @" + r.offset)(line.resolveInline(5, 1, true)),
      rect: R1(line.coordsIn(5, 1, false))}
    v.destroy()
  }
  caseI("I.wrapHiddenBefore", "aaaa bbbb", [EditorView.lineWrapping, EditorView.theme({"&": {width: "60px"}}), deco([wd(5, new LW("H", "H", {hidden: true, text: "x"}), -1)])], [4, 5, 6])
  caseI("I.wrapPlain", "aaaa bbbb", [EditorView.lineWrapping, EditorView.theme({"&": {width: "60px"}})], [4, 5, 6])
  // I2: resolveInline returning null, and LineTile.coordsIn's fallback
  {
    const v = mount("a\n\nb")
    const {line} = lineOf(v, 2)
    out["I2.emptyLineSide2"] = {inline: line.resolveInline(0, 2, true), coords: R1(line.coordsIn(0, 2 as any)), fallback: R1((line.dom.lastChild as any).getBoundingClientRect()),
      lastChild: line.dom.lastChild!.nodeName, coordsAtPos2: R1(v.coordsAtPos(2, 2 as any)), coordsAtPos1: R1(v.coordsAtPos(2, 1))}
    const l2 = LineTile.start({class: "cm-line"})
    v.contentDOM.appendChild(l2.dom)
    out["I2.noChildren"] = {inline: l2.resolveInline(0, 1, true), coords: R1(l2.coordsIn(0, 1)), elementRect: R1(l2.dom.getBoundingClientRect())}
    const l3 = LineTile.start({class: "cm-line"}); const tn = document.createTextNode(""); l3.dom.appendChild(tn); v.contentDOM.appendChild(l3.dom)
    out["I2.lastChildNoRects"] = {coords: l3.coordsIn(0, 1)}
    v.destroy()
  }
  // TC: TextTile.coordsIn: which range and rectangle, by side and rtl; the non-Chrome/Gecko and Safari branches by toggling the platform flags
  {
    const v = mount("abc\nxyz")
    const t = (doc(v).children[0] as LineTile).children[0] as TextTile
    const run = () => {
      const r: any = {}
      for (const p of [0, 1, 3, 5]) for (const s of [-1, 0, 1]) for (const rtl of [undefined, false, true])
        r[`${p},${s},${rtl}`] = R1(t.coordsIn(p, s, rtl))
      return r
    }
    out["TC.chrome"] = run()
    const save = {chrome: browser.chrome, gecko: browser.gecko, safari: browser.safari}
    ;(browser as any).chrome = false
    out["TC.webkit"] = run()
    ;(browser as any).safari = true
    out["TC.safari"] = run()
    Object.assign(browser, save)
    const empty = TextTile.of("")
    v.contentDOM.firstChild!.appendChild(empty.dom)
    out["TC.emptyText"] = {chrome: [R1(empty.coordsIn(0, 1)), R1(empty.coordsIn(0, -1))]}
    ;(browser as any).chrome = false
    out["TC.emptyText"].webkit = [R1(empty.coordsIn(0, 1)), R1(empty.coordsIn(0, -1))]
    Object.assign(browser, save)
    const detached = TextTile.of("abc")
    out["TC.detached"] = R1(detached.coordsIn(1, 1, false))
    out["TC.lineRect"] = R1((doc(v).children[0] as any).dom.getBoundingClientRect())
    v.destroy()
  }
  // TC2: a text tile split across visual lines (wrapping): first or last rectangle
  {
    const v = mount("aaaa bbbb", [EditorView.lineWrapping, EditorView.theme({"&": {width: "60px"}})])
    const t = (doc(v).children[0] as LineTile).children[0] as TextTile
    out["TC2.wrap"] = {rects5: Array.from(t.dom.ownerDocument.createRange().getClientRects()).length,
      "5,-1": R1(t.coordsIn(5, -1)), "5,1": R1(t.coordsIn(5, 1)), "4,1": R1(t.coordsIn(4, 1)), "4,-1": R1(t.coordsIn(4, -1)),
      coords5m: R1(v.coordsAtPos(5, -1)), coords5p: R1(v.coordsAtPos(5, 1))}
    v.destroy()
  }
  // WC: WidgetTile.coordsInWidget, inline, with no coordsAt: rectangle choice by flags and pos
  {
    log = []
    const v = mount("ab\ncd", [EditorView.lineWrapping, EditorView.theme({"&": {width: "80px"}}), deco([
      wd(1, new LW("P", "P", {text: "pp"}), 1), wd(1, new LW("N", "N", {text: "nn"}), -1), rp(4, 5, {widget: new LW("R", "R", {text: "rr"})}),
      wd(3, new LW("W", "W", {text: "wwww wwww wwww"}), 1)])])
    const tiles: any[] = []
    const visit = (t: any) => { if (t instanceof WidgetTile && (t.widget as any).name != undefined && !(t instanceof WidgetBufferTile)) tiles.push(t); t.children.forEach(visit) }
    visit(doc(v))
    out["WC.tree"] = tree(v)
    out["WC.inline"] = tiles.map(t => ({tile: short(t), rects: Array.from(t.dom.getClientRects()).map(R1),
      "0,-1": R1(t.coordsIn(0, -1)), "0,1": R1(t.coordsIn(0, 1)), "1,-1": R1(t.coordsIn(1, -1)), "1,1": R1(t.coordsIn(1, 1))}))
    v.destroy()
  }
  {
    // WC2: a replacement and side widgets whose element wraps over three visual lines: which rectangle each (pos, side) takes
    log = []
    const long = "wwww wwww wwww"
    const v = mount("ab\ncd\nef", [EditorView.lineWrapping, EditorView.theme({"&": {width: "80px"}}), deco([
      rp(1, 2, {widget: new LW("R", "R", {text: long})}), wd(4, new LW("B", "B", {text: long}), -1), wd(7, new LW("A", "A", {text: long}), 1)])])
    const tiles: any[] = []
    const visit = (t: any) => { if (t instanceof WidgetTile && (t.widget as any).name != undefined) tiles.push(t); t.children.forEach(visit) }
    visit(doc(v))
    out["WC2.tree"] = tree(v)
    out["WC2.tiles"] = tiles.map(t => ({tile: short(t), rects: Array.from(t.dom.getClientRects()).map(R1),
      "0,-1": R1(t.coordsIn(0, -1)), "0,1": R1(t.coordsIn(0, 1)), "1,-1": R1(t.coordsIn(1, -1)), "1,1": R1(t.coordsIn(1, 1))}))
    out["WC2.coordsAtPos"] = {"1,1": R1(v.coordsAtPos(1, 1)), "2,-1": R1(v.coordsAtPos(2, -1)), "4,-1": R1(v.coordsAtPos(4, -1)), "4,1": R1(v.coordsAtPos(4, 1)),
      "7,1": R1(v.coordsAtPos(7, 1)), "7,-1": R1(v.coordsAtPos(7, -1))}
    const hiddenEl = new WidgetTile(document.createElement("span"), 0, new LW("Z"), 0)
    out["WC.noRects"] = hiddenEl.coordsIn(0, 1)
    v.destroy()
  }

  // TB: the base Tile.coordsIn of tiles with no override (mark, wrapper, document)
  {
    const v = mount("abc", [deco([mk(0, 2, {class: "m"})]), wraps([BlockWrapper.create({tagName: "section"}).range(0, 3)])])
    const wr = doc(v).children[0] as any, mark = wr.children[0].children[0]
    out["TB.baseCoordsIn"] = {tree: tree(v), mark: mark.coordsIn(0, 1), wrapper: wr.coordsIn(0, 1), doc: doc(v).coordsIn(0, 1)}
    v.destroy()
  }
  // TP: TilePointer.advance over drawn trees, with a recording walker; the state after each call
  const ptrState = (p: any) => ({tile: short(p.tile), index: p.index, beforeBreak: p.beforeBreak, depth: p.parents.length, root: p.root instanceof DocTile})
  const recorder = (log: any[], skipAnswer?: (t: any) => any) => ({
    skip: (t: any, from: number, to: number) => { log.push(["skip", short(t), from, to]); return skipAnswer ? skipAnswer(t) : undefined },
    enter: (t: any) => log.push(["enter", short(t)]), leave: (t: any) => log.push(["leave", short(t)]), break: () => log.push(["break"])})
  const caseTP = (name: string, d: string, ext: any[], steps: [number, -1 | 1][], skipAnswer?: (t: any) => any, noWalker = false) => {
    const v = mount(d, ext)
    const p = new TilePointer(doc(v))
    const r: any[] = []
    for (const [dist, side] of steps) {
      const log: any[] = []
      const ret = p.advance(dist, side, noWalker ? undefined : recorder(log, skipAnswer))
      r.push({dist, side, log, state: ptrState(p), returnsSelf: ret === p})
    }
    out[name] = {tree: tree(v), initial: ptrState(new TilePointer(doc(v))), steps: r}
    v.destroy()
  }
  caseTP("TP.plainMinus", "ab\ncd", [], [[1, -1], [1, -1], [1, -1], [2, -1]])
  caseTP("TP.plainPlus", "ab\ncd", [], [[1, 1], [1, 1], [1, 1], [2, 1]])
  caseTP("TP.zero", "ab\ncd", [], [[0, -1], [0, 1]])
  caseTP("TP.wholeLine", "ab\ncd", [], [[3, -1], [2, 1], [0, 1]])
  caseTP("TP.wholeLinePlus", "ab\ncd", [], [[2, 1]])
  caseTP("TP.wholeLineMinus", "ab\ncd", [], [[2, -1]])
  caseTP("TP.mark", "abc", [deco([mk(1, 2, {class: "m"})])], [[1, -1], [0, 1], [1, -1], [1, 1]])
  caseTP("TP.markPlus", "abc", [deco([mk(1, 2, {class: "m"})])], [[1, 1]])
  caseTP("TP.widget", "ab", [deco([wd(1, new LW("P"), 1)])], [[1, -1], [0, 1], [1, 1]])
  caseTP("TP.widgetPlus", "ab", [deco([wd(1, new LW("P"), 1)])], [[1, 1]])
  caseTP("TP.replace", "abcd", [deco([rp(1, 3, {widget: new LW("R")})])], [[2, -1], [2, -1]])
  caseTP("TP.block", "ab\ncd", [deco([bw(3, "K", -1)])], [[3, -1], [0, 1], [2, 1]])
  caseTP("TP.wrapper", "ab\ncd\nef", [wraps([BlockWrapper.create({tagName: "section"}).range(3, 5)])], [[4, -1], [4, 1]])
  caseTP("TP.toEnd", "ab\ncd", [], [[5, 1], [0, 1]])
  caseTP("TP.toEndMinus", "ab\ncd", [], [[5, -1]])
  caseTP("TP.emptyDoc", "", [], [[0, 1], [0, -1]])
  caseTP("TP.noWalker", "ab\ncd", [deco([mk(0, 1, {class: "m"})])], [[4, -1]], undefined, true)
  caseTP("TP.skipFalseComposite", "ab\ncd", [deco([mk(0, 1, {class: "m"})])], [[4, -1]], t => t.isComposite() ? false : undefined)
  caseTP("TP.skipFalseAll", "ab\ncd", [], [[4, -1]], () => false)
  caseTP("TP.astral", "a😀b", [], [[2, -1], [2, -1]])
  {
    const v = mount("ab")
    const p = new TilePointer(doc(v))
    out["TP.pastEnd"] = cap(() => { p.advance(5, -1); return ptrState(p) })
    v.destroy()
  }

  return out
}
