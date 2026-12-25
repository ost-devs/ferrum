// Page probe of the layer chunk's S4 item 4 run (docs/parity/ferrum-view/cards/spec-auditor.md "layer, item 4"): the
// page's answers that the fake of contracts:layer:1 and contracts:layer:10 (docs/parity/ferrum-view/raw/contracts.jsonl)
// states, beyond unwrapped ASCII lines: (1) coordsAtPos at every position and side of lines holding a combining
// mark, a surrogate pair and a CJK character, positions inside a grapheme cluster and inside a pair included;
// (2) under EditorView.lineWrapping, the visual lines of a wrapped line (coordsAtPos tops at each wrap point) and
// posAtCoords at the editor's left + 1 and right - 1 at each visual line's middle (what wrappedLine asks,
// mirrors/cm6/view/src/layer.ts:91-100); (3) an inline widget with lineBreaks and a block widget: the line blocks
// (top, bottom, widgetLineBreaks), elementAtHeight in and between them, coordsAtPos with sides 2 and -2 at the
// widget's edges. Linux page, the test font (docs/parity/ferrum-view/oracle/cm6/metrics.json).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/layer/probe-page-fake.ts
import {EditorView, Decoration, WidgetType} from "@codemirror/view"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const mount = (doc: string, extensions: any[] = []) => { const v = new EditorView({doc, extensions, parent: parent()}); clock().advance(100); return v }
const r3 = (n: number) => Math.round(n * 1000) / 1000
const c4 = (x: any) => x ? [r3(x.left), r3(x.right), r3(x.top), r3(x.bottom)] : null

class Block extends WidgetType {
  constructor(readonly h: number) { super() }
  eq(o: Block) { return o.h == this.h }
  toDOM() { const d = document.createElement("div"); d.style.height = this.h + "px"; d.className = "blk"; return d }
  get estimatedHeight() { return this.h }
}
class Inline extends WidgetType {
  constructor(readonly breaks = 0) { super() }
  eq(o: Inline) { return o.breaks == this.breaks }
  toDOM() { const s = document.createElement("span"); s.textContent = "W"; if (this.breaks) s.style.display = "inline-block", s.style.height = (this.breaks + 1) * 22 + "px"; return s }
  get lineBreaks() { return this.breaks }
}

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  // (1) every position and side of lines with clusters, pairs and CJK
  {
    const lines = ["áb", "\u{1D400}z", "x中y", "é̂f", "\u{1F469}‍\u{1F467}q"]
    const v = mount(lines.join("\n"))
    const doc = v.state.doc, res: any[] = []
    for (let n = 1; n <= doc.lines; n++) {
      const l = doc.line(n)
      for (let p = l.from; p <= l.to; p++)
        res.push({line: n - 1, col: p - l.from, m1: c4(v.coordsAtPos(p, -1)), p1: c4(v.coordsAtPos(p, 1)),
          m2: c4(v.coordsAtPos(p, -2 as any)), p2: c4(v.coordsAtPos(p, 2 as any))})
    }
    out.clusters = {lines, res}
    v.destroy()
  }
  // (2) a wrapped line
  {
    const text = "abcx ".repeat(40)
    const v = mount(text + "\nend", [EditorView.lineWrapping])
    const d = v.dom.getBoundingClientRect(), wraps: number[] = []
    for (let p = 1; p < text.length; p++) { const a = v.coordsAtPos(p, -1), b = v.coordsAtPos(p, 1); if (a && b && a.top != b.top) wraps.push(p) }
    const starts = [0, ...wraps], visual: any[] = []
    for (let i = 0; i < starts.length; i++) {
      const c = v.coordsAtPos(starts[i], 1)!, y = (c.top + c.bottom) / 2
      visual.push({start: starts[i], startCoords: c4(c), endCoords: c4(v.coordsAtPos(i + 1 < starts.length ? starts[i + 1] : text.length, -1)),
        y: r3(y), left: v.posAtCoords({x: d.left + 1, y}), right: v.posAtCoords({x: d.right - 1, y}),
        m2: c4(v.coordsAtPos(starts[i], -2 as any)), p2: c4(v.coordsAtPos(starts[i], 2 as any))})
    }
    out.wrapped = {editor: [d.left, d.right], wraps, visual,
      blocks: v.viewportLineBlocks.map(b => [b.from, b.to, r3(b.top), r3(b.bottom), b.type, b.widgetLineBreaks]),
      endLine: c4(v.coordsAtPos(text.length + 1, 1)), content: c4(v.contentDOM.getBoundingClientRect()),
      line: c4(v.contentDOM.querySelector(".cm-line")!.getBoundingClientRect()), scrollerClientWidth: v.scrollDOM.clientWidth}
    v.destroy()
  }
  // (2b) a wrapped line with no break opportunity: 100 x
  {
    const text = "x".repeat(100)
    const v = mount(text, [EditorView.lineWrapping])
    const wraps: number[] = []
    for (let p = 1; p < text.length; p++) { const a = v.coordsAtPos(p, -1), b = v.coordsAtPos(p, 1); if (a && b && a.top != b.top) wraps.push(p) }
    out.wrappedNoSpace = {wraps, firstEnd: c4(v.coordsAtPos(wraps[0], -1))}
    v.destroy()
  }
  // (3) an inline widget with two line breaks, and a block widget of 60 px
  {
    const doc = "ab\ncd\nef\ngh"
    const deco = Decoration.set([
      Decoration.widget({widget: new Inline(2), side: 1}).range(4),
      Decoration.widget({widget: new Block(60), block: true, side: 1}).range(8),
    ])
    const v = mount(doc, [EditorView.decorations.of(deco)])
    const blocks = v.viewportLineBlocks.map(b => [b.from, b.to, r3(b.top), r3(b.bottom),
      Array.isArray(b.type) ? b.type.map(t => [t.from, t.to, t.type, r3(t.top), r3(t.bottom)]) : b.type, b.widgetLineBreaks])
    const docTop = v.documentTop, heights: any[] = []
    for (const h of [0, 10, 23, 30, 50, 70, 90, 100, 120, 150, 170, 200]) { const e = v.elementAtHeight(h); heights.push([h, e.from, e.to, e.type, r3(e.top), r3(e.bottom)]) }
    const coords: any[] = []
    for (let p = 0; p <= doc.length; p++) coords.push([p, c4(v.coordsAtPos(p, -1)), c4(v.coordsAtPos(p, 1)), c4(v.coordsAtPos(p, -2 as any)), c4(v.coordsAtPos(p, 2 as any))])
    const c = v.contentDOM.getBoundingClientRect()
    out.widgets = {docTop, contentTop: c.top, blocks, heights, coords}
    v.destroy()
  }
  return out
}
