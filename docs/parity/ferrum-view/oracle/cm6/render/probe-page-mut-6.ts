// Page probe of the S4 survivor run of render, part 7 (docs/parity/ferrum-view/cards/spec-auditor.md "render part 7,
// survivors: tile.ts lines 373 to 562"), in the browser runner's page:
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/render/probe-page-mut-6.ts [linux|safari]
// It found the layouts of gen-mut-6.ts: `plain`, TextTile.coordsIn (mirrors/cm6/view/src/tile.ts:408-426) on
// "a\u00adb\u00adc\u00addddddddddddddd" wrapped at 40px, where [5, 6) and [6, 7) each have two client rectangles
// (`endTileRects`, `startTileRects`: the same text cut by a mark so that a text tile ends, or starts, with the soft
// hyphen at the wrap); `hiddenNone`, the tiles of "ab" with a hidden display: none widget at 1 (text, buffer, widget,
// text); `blockNone`, coordsAtPos on a display: none block replacement (all zeros); `blockZero`, an empty inclusive
// block replacement at the end of "abc\nxyz" (coordsAtPos(7, 1) its right edge, 600). Values recorded in the
// specification come from the fixtures of gen-mut-6.ts, not from this probe.
import {EditorView, Decoration, WidgetType} from "@codemirror/view"
import {EditorState} from "@codemirror/state"
import {TextTile, WidgetTile, LineTile, WidgetBufferTile, MarkTile} from "../../../../../../.harness/view/cm6/view/src/tile"
const clock = () => (globalThis as any).__ferrumClock
class W extends WidgetType {
  constructor(readonly name: string, readonly css: string, readonly tag = "strong") { super() }
  toDOM() { const s = document.createElement(this.tag); s.textContent = this.name; s.style.cssText = this.css; return s }
}
const R = (r: any) => r && [r.left, r.right, r.top, r.bottom]
function texts(t: any, out: any[] = []) { if (t instanceof TextTile) out.push(t); for (const c of t.children || []) texts(c, out); return out }
function mount(doc: string, ext: any[]) {
  const parent = document.getElementById("editor")!; parent.innerHTML = ""
  const v = new EditorView({state: EditorState.create({doc, extensions: ext}), parent}); clock().advance(100); return v
}
;(globalThis as any).__probe = () => {
  const out: any = {}
  const doc = "a\u00adb\u00adc\u00addddddddddddddd"
  const wrap = [EditorView.lineWrapping, EditorView.theme({"&": {width: "40px"}})]
  let v = mount(doc, wrap)
  let t = texts((v as any).docView.tile)[0]
  out.plain = {text: t.text, c5p: R(t.coordsIn(5, 1)), c7m: R(t.coordsIn(7, -1)), c6p: R(t.coordsIn(6, 1)), c6m: R(t.coordsIn(6, -1)),
    r56: Array.from((v as any).docView.tile.dom.ownerDocument.createRange() && []), at5: R(v.coordsAtPos(5, 1)), at7: R(v.coordsAtPos(7, -1))}
  v.destroy()
  v = mount(doc, [...wrap, EditorView.decorations.of(Decoration.set([Decoration.mark({class: "m"}).range(6, doc.length)]))])
  let ts = texts((v as any).docView.tile)
  out.endTile = ts.map((t: any) => [t.text, R(t.coordsIn(t.text.length, 1)), R(t.coordsIn(0, -1))])
  v.destroy()
  v = mount(doc, [...wrap, EditorView.decorations.of(Decoration.set([Decoration.mark({class: "m"}).range(0, 5)]))])
  ts = texts((v as any).docView.tile)
  out.startTile = ts.map((t: any) => [t.text, R(t.coordsIn(t.text.length, 1)), R(t.coordsIn(0, -1))])
  v.destroy()
  // onSameLine
  v = mount("ab", [EditorView.decorations.of(Decoration.set([Decoration.widget({widget: new (class extends W { get isHidden() { return true } })("x", "display:none"), side: 1}).range(1)]))])
  out.hiddenNone = {kids: (v as any).docView.tile.children[0].children.map((c: any) => c.constructor.name), c: R(v.coordsAtPos(1, -1)), c1: R(v.coordsAtPos(1, 1))}
  v.destroy()
  // block
  v = mount("abc\nxyz", [EditorView.decorations.of(Decoration.set([Decoration.replace({widget: new W("B", "display:none", "div"), block: true}).range(0, 3)]))])
  out.blockNone = [R(v.coordsAtPos(0, 1)), R(v.coordsAtPos(0, -1)), R(v.coordsAtPos(3, -1)), R(v.coordsAtPos(2, 1))]
  v.destroy()
  v = mount("abc\nxyz", [EditorView.decorations.of(Decoration.set([Decoration.replace({widget: new W("B", "", "hr"), block: true, inclusive: true}).range(7, 7)]))])
  out.blockZero = {kids: (v as any).docView.tile.children.map((c: any) => c.constructor.name + c.length), c: [R(v.coordsAtPos(7, 1)), R(v.coordsAtPos(7, -1)), R((v as any).docView.coordsAt(7, 1))]}
  v.destroy()
  return out
}
;(globalThis as any).__probe2 = (globalThis as any).__probe
;(globalThis as any).__probe = () => {
  const out: any = (globalThis as any).__probe2()
  const doc = "a\u00adb\u00adc\u00addddddddddddddd"
  const wrap = [EditorView.lineWrapping, EditorView.theme({"&": {width: "40px"}})]
  for (const [name, from, to] of [["endTile", 6, doc.length], ["startTile", 0, 5]] as const) {
    const v = mount(doc, [...wrap, EditorView.decorations.of(Decoration.set([Decoration.mark({class: "m"}).range(from, to)]))])
    out[name + "Rects"] = texts((v as any).docView.tile).map((t: any) => {
      const n = t.dom, L = n.nodeValue.length, f = (a: number, b: number) => { const r = document.createRange(); r.setStart(n, a); r.setEnd(n, b); return Array.from(r.getClientRects()).map(R) }
      return {text: t.text, first: f(0, 1), last: f(L - 1, L)}
    })
    v.destroy()
  }
  return out
}
