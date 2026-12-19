// heights (a), part 2, fifth page probe: a refresh with several viewports, line-gap reuse, mark decorations in
// visibleRanges, BigScaler.get's IdScaler return, queries out of range, and the bias of a pure scroll
// (viewstate.ts). Run from the repository root with
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/heights/probe-viewstate-e.ts
// Prints one JSON object, one key per labelled case.
import {EditorView, Decoration, WidgetType} from "@codemirror/view"
import {EditorSelection, StateEffect} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const tall = (h: number) => EditorView.editorAttributes.of({style: `height: ${h}px`})
const mount = (doc: string, extensions: any[] = []) => {
  const v = new EditorView({doc, extensions, parent: parent()}); clock().advance(50); return v
}
const vs = (v: EditorView) => (v as any).viewState
const cap = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {error: e.constructor.name, message: e.message} } }
const bi = (b: any): any => ({from: b.from, to: b.to, top: b.top, height: b.height, bottom: b.bottom})
const lines = (n: number, s = "x") => Array.from({length: n}, () => s).join("\n")
const scalerOf = (v: EditorView) => { const s = vs(v).scaler; return {scale: s.scale, big: !!s.viewports} }
class BW extends WidgetType {
  constructor(readonly h: number, readonly est = -1) { super() }
  eq(o: BW) { return o.h == this.h && o.est == this.est }
  toDOM() { const d = document.createElement("div"); d.style.height = this.h + "px"; return d }
  get estimatedHeight() { return this.est }
}

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  // --- A refresh (line height change) while the selection keeps a second viewport
  {
    const v = mount(lines(1000), [tall(300)])
    v.dispatch({selection: {anchor: 1500}}); v.measure()
    const before = {viewports: vs(v).viewports.map((p: any) => [p.from, p.to]), l10: bi(v.lineBlockAt(10)), l1500: bi(v.lineBlockAt(1500))}
    v.dispatch({effects: StateEffect.appendConfig.of(EditorView.theme({".cm-line:nth-child(odd)": {lineHeight: "40px"}}))})
    v.measure()
    out.refreshTwoViewports = {before, viewports: vs(v).viewports.map((p: any) => [p.from, p.to]),
      lineHeight: v.defaultLineHeight, l10: bi(v.lineBlockAt(10)), l12: bi(v.lineBlockAt(12)), l1500: bi(v.lineBlockAt(1500)),
      vpLines: v.viewportLineBlocks.slice(0, 4).map(bi)}
    v.destroy()
  }
  // --- Line-gap reuse on a small horizontal scroll
  {
    const v = mount("x".repeat(20000), [tall(300)])
    v.scrollDOM.scrollLeft = 40000; v.measure()
    const a = vs(v).lineGaps.slice()
    v.scrollDOM.scrollLeft = 40400; v.measure()
    const b = vs(v).lineGaps
    out.gapReuse = {a: a.map((g: any) => [g.from, g.to, g.size]), b: b.map((g: any) => [g.from, g.to, g.size]),
      sameObjects: a.map((g: any, i: number) => g === b[i]), visibleRanges: v.visibleRanges}
    v.scrollDOM.scrollLeft = 60000; v.measure()
    out.gapMoved = {gaps: vs(v).lineGaps.map((g: any) => [g.from, g.to, g.size]), visibleRanges: v.visibleRanges}
    v.destroy()
  }
  // --- Mark and small replace decorations in visibleRanges
  {
    const deco = Decoration.set([Decoration.mark({class: "m"}).range(2, 5), Decoration.replace({}).range(8, 12),
      Decoration.widget({widget: new BW(10)}).range(14)])
    const v = mount("0123456789\nabcdefghij", [EditorView.decorations.of(deco)])
    out.visibleRangesMarks = v.visibleRanges
    const fn = mount("0123456789\nabcdefghij", [EditorView.decorations.of(() => Decoration.set([Decoration.replace({}).range(1, 8)]))])
    out.visibleRangesFunctionDeco = {visibleRanges: fn.visibleRanges, line0: bi(fn.lineBlockAt(0))}
    const big = mount("0123456789\n" + "y".repeat(40) + "\nabc", [EditorView.decorations.of(Decoration.set([Decoration.replace({}).range(2, 30)]))])
    out.visibleRangesReplace28 = big.visibleRanges
    const outer = mount("0123456789\n" + "y".repeat(40), [EditorView.outerDecorations.of(Decoration.set([Decoration.replace({}).range(2, 30)]))])
    out.visibleRangesOuter = outer.visibleRanges
    v.destroy(); fn.destroy(); big.destroy(); outer.destroy()
  }
  // --- BigScaler.get: viewports covering all but less than 10 px
  {
    const deco = Decoration.set([Decoration.widget({widget: new BW(7.5e6, 7.5e6), block: true, side: 1}).range(1)])
    const v = mount("a", [tall(300), EditorView.decorations.of(deco)])
    v.dispatch({selection: {anchor: 1}})
    out.bigAllCovered = {height: vs(v).heightMap.height, scaler: scalerOf(v), viewport: v.viewport, contentHeight: v.contentHeight}
    v.destroy()
  }
  // --- Queries out of range
  {
    const v = mount("a\nb\nc\nd")
    out.outOfRangeShort = {lineBlockAtNeg: cap(() => bi(v.lineBlockAt(-1))), lineBlockAtPast: cap(() => bi(v.lineBlockAt(20))),
      lineBlockAtHeightNaN: cap(() => bi(v.lineBlockAtHeight(NaN))), elementAtHeightNaN: cap(() => bi(v.elementAtHeight(NaN))),
      lineBlockAtNaN: cap(() => bi(v.lineBlockAt(NaN)))}
    const w = mount(lines(1000), [tall(300)])
    out.outOfRangeTall = {lineBlockAtPast: cap(() => bi(w.lineBlockAt(5000))), lineBlockAtNeg: cap(() => bi(w.lineBlockAt(-5))),
      lineBlockAtHeightNeg: cap(() => bi(w.lineBlockAtHeight(-1e9)))}
    v.destroy(); w.destroy()
  }
  // --- The bias of a scroll: mustMeasureContent before each measure
  {
    const v = mount(lines(1000), [tall(300)])
    const s = vs(v), log: any[] = []
    for (const top of [3000, 3020, 500, 6000]) {
      const mm = s.mustMeasureContent
      v.scrollDOM.scrollTop = top; v.measure()
      log.push({top, mustMeasureContentBefore: mm, viewport: v.viewport, pixelViewport: [s.pixelViewport.top, s.pixelViewport.bottom]})
    }
    out.scrollBias = log
    v.destroy()
  }
  // --- A block widget's lines in viewportLineBlocks and line gaps: a long line split by a block widget
  {
    const deco = Decoration.set([Decoration.widget({widget: new BW(30), block: true}).range(10000)])
    const v = mount("x".repeat(20000), [tall(300), EditorView.decorations.of(deco)])
    out.gapsBlockWidget = {gaps: vs(v).lineGaps.map((g: any) => [g.from, g.to, g.size]), visibleRanges: v.visibleRanges,
      vpLines: v.viewportLineBlocks.map((b: any) => ({from: b.from, to: b.to, composite: Array.isArray(b.type)}))}
    v.destroy()
  }
  // --- Snapping a gap end to a visual line start under wrapping (ensureLineGaps with mayMeasure)
  {
    const v = mount("<" + "long line ".repeat(10e3) + ">", [tall(300), EditorView.lineWrapping])
    v.scrollDOM.scrollTop = 10000; v.measure()
    const gaps = vs(v).lineGaps.map((g: any) => [g.from, g.to])
    out.gapSnap = {gaps, starts: gaps.map(([f, t]: number[]) => [t, v.moveToLineBoundary(EditorSelection.cursor(t), false, true).head]),
      visibleRanges: v.visibleRanges}
    v.destroy()
  }
  return out
}
