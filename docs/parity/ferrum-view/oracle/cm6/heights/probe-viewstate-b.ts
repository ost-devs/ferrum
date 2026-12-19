// heights (a), part 2, second page probe: BigScaler, line gaps, visible-range flags, CSS scale, a view out of the
// window, printing, text direction and cursor association (viewstate.ts). Run from the repository root with
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/heights/probe-viewstate-b.ts
// Prints one JSON object, one key per labelled case.
import {EditorView, Decoration, WidgetType, ViewUpdate} from "@codemirror/view"
import {EditorSelection} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const tall = (h: number) => EditorView.editorAttributes.of({style: `height: ${h}px`})
const mount = (doc: string, extensions: any[] = []) => {
  const v = new EditorView({doc, extensions, parent: parent()}); clock().advance(50); return v
}
const vs = (v: EditorView) => (v as any).viewState
const bi = (b: any): any => ({from: b.from, to: b.to, top: b.top, height: b.height, bottom: b.bottom,
  type: Array.isArray(b.type) ? b.type.map(bi) : b.type})
const lines = (n: number, s = "x") => Array.from({length: n}, () => s).join("\n")
const gaps = (v: EditorView) => vs(v).lineGaps.map((g: any) => [g.from, g.to, g.size, g.displaySize])
const gapDeco = (v: EditorView) => { const r: any[] = []; for (let c = vs(v).lineGapDeco.iter(); c.value; c.next()) {
  const w = c.value.spec.widget, d = w.toDOM()
  r.push({from: c.from, to: c.to, size: w.size, vertical: w.vertical, estimatedHeight: w.estimatedHeight,
    style: d.getAttribute("style")}) } return r }
const scalerOf = (v: EditorView) => { const s = vs(v).scaler
  return {scale: s.scale, big: !!s.viewports, viewports: s.viewports ? s.viewports.map((p: any) => ({...p})) : null} }
class BW extends WidgetType {
  constructor(readonly h: number, readonly est = -1) { super() }
  eq(o: BW) { return o.h == this.h && o.est == this.est }
  toDOM() { const d = document.createElement("div"); d.style.height = this.h + "px"; return d }
  get estimatedHeight() { return this.est }
}

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // --- BigScaler: 400000 lines at 22.390625 px is 8956250 px > 7e6
  {
    const v = mount(lines(400000), [tall(300)])
    const s = vs(v)
    out.big0 = {height: s.heightMap.height, docHeight: s.docHeight, contentHeight: v.contentHeight, scaler: scalerOf(v),
      viewport: v.viewport, lastLine: bi(v.lineBlockAt(v.state.doc.length)), midLine: bi(v.lineBlockAt(400000)),
      inViewportLine: bi(v.lineBlockAt(20)), lineBlockAtHeight: [100, 3.5e6, 6.99e6].map(h => bi(v.lineBlockAtHeight(h))),
      elementAtHeight: bi(v.elementAtHeight(3.5e6)), scrollHeight: v.scrollDOM.scrollHeight}
    v.scrollDOM.scrollTop = 3.5e6; v.measure()
    out.bigMiddle = {viewport: v.viewport, viewports: s.viewports.map((p: any) => [p.from, p.to]), scaler: scalerOf(v),
      pixelViewport: s.pixelViewport, visibleTop: s.visibleTop, visibleBottom: s.visibleBottom,
      firstVpLine: bi(v.viewportLineBlocks[0]), contentHeight: v.contentHeight,
      toDOMfromDOM: [0, 1e6, 3.5e6, 6.9e6].map(h => [h, s.scaler.toDOM(s.scaler.fromDOM(h)), s.scaler.fromDOM(h)])}
    // editing changes the viewports' positions: is the scaler replaced (eq compares scale and from/to)?
    const before = s.scaler
    v.dispatch({changes: {from: v.viewport.from, insert: "y"}})
    out.bigEdit = {sameScaler: before === s.scaler, scaler: scalerOf(v)}
    v.destroy()
  }
  // --- Just below and above 7e6
  {
    const n = Math.floor(7e6 / 22.390625) // lines whose total height is <= 7e6
    const a = mount(lines(n), [tall(300)]), b = mount(lines(n + 1), [tall(300)])
    out.bigThreshold = {n, heightA: vs(a).heightMap.height, scalerA: scalerOf(a).big, heightB: vs(b).heightMap.height,
      scalerB: scalerOf(b), contentHeightB: b.contentHeight}
    a.destroy(); b.destroy()
  }
  // --- BigScaler.get returns IdScaler when the viewports cover all but < 10 px of a tall document
  {
    const deco = Decoration.set([Decoration.widget({widget: new BW(7.5e6, 7.5e6), block: true}).range(0)])
    const v = mount("a\nb", [tall(300), EditorView.decorations.of(deco)])
    out.bigCovered = {height: vs(v).heightMap.height, scaler: scalerOf(v), viewport: v.viewport}
    v.destroy()
  }
  // --- Line gaps without wrapping: one line of 20000 characters
  {
    const v = mount("one\ntwo\n?" + "x".repeat(20000) + "!\nfour", [tall(300)])
    out.gapsNoWrap = {viewport: v.viewport, gaps: gaps(v), deco: gapDeco(v), visibleRanges: v.visibleRanges,
      charWidth: v.defaultCharacterWidth, pixelViewport: vs(v).pixelViewport}
    const seen: any[] = []
    const v2 = mount("one\ntwo\n?" + "x".repeat(20000) + "!\nfour", [tall(300),
      EditorView.updateListener.of((u: ViewUpdate) => seen.push({changed: u.viewportChanged, moved: u.viewportMoved, height: u.heightChanged, doc: u.docChanged}))])
    v2.scrollDOM.scrollLeft = 80000; v2.measure()
    out.gapsNoWrapScrolled = {scrollLeft: v2.scrollDOM.scrollLeft, gaps: gaps(v2), visibleRanges: v2.visibleRanges,
      pixelViewport: vs(v2).pixelViewport, updates: seen.splice(0)}
    v2.dispatch({changes: {from: 0, insert: "zz"}})
    out.gapsMappedEdit = {gaps: gaps(v2), visibleRanges: v2.visibleRanges, updates: seen.splice(0)}
    v2.dispatch({changes: {from: 15000, insert: "zz"}})
    out.gapsTouchedEdit = {gaps: gaps(v2), visibleRanges: v2.visibleRanges, updates: seen.splice(0)}
    // a cursor inside a would-be gap splits it around the cursor
    v.dispatch({selection: {anchor: 15000}})
    out.gapsAroundCursor = {gaps: gaps(v), visibleRanges: v.visibleRanges}
    v.dispatch({selection: EditorSelection.single(12000, 16000)})
    out.gapsAroundSelection = {gaps: gaps(v), visibleRanges: v.visibleRanges}
    v.destroy(); v2.destroy()
  }
  // --- Short of the threshold: a line of 3999 characters gets no gap (line.length < doubleMargin 4000)
  {
    const a = mount("x".repeat(3999) + "\n" + "y".repeat(10)), b = mount("x".repeat(4001))
    out.gapsThreshold = {len3999: gaps(a), len4001: gaps(b), visible4001: b.visibleRanges}
    a.destroy(); b.destroy()
  }
  // --- MaxHorizGap: a line of 300000 characters is 2.4e6 px wide
  {
    const v = mount("x".repeat(300000), [tall(300)])
    out.gapsMaxHoriz = {gaps: gaps(v), visibleRanges: v.visibleRanges, scrollWidth: v.scrollDOM.scrollWidth}
    v.scrollDOM.scrollLeft = 1e6; v.measure()
    out.gapsMaxHorizScrolled = {scrollLeft: v.scrollDOM.scrollLeft, gaps: gaps(v), visibleRanges: v.visibleRanges,
      pixelViewport: vs(v).pixelViewport}
    v.destroy()
  }
  // --- Astral text: gap ends are UTF-16 offsets
  {
    const v = mount("\u{1D400}".repeat(10000), [tall(300)])
    out.gapsAstral = {gaps: gaps(v), visibleRanges: v.visibleRanges}
    const w = mount("é".repeat(9000), [tall(300)])
    out.gapsBmp = {gaps: gaps(w), visibleRanges: w.visibleRanges}
    v.destroy(); w.destroy()
  }
  // --- Line gaps with wrapping
  {
    const v = mount("<" + "long line ".repeat(10e3) + ">", [tall(300), EditorView.lineWrapping])
    const s = vs(v)
    out.gapsWrap = {viewport: v.viewport, gaps: gaps(v), deco: gapDeco(v), visibleRanges: v.visibleRanges,
      lineLength: s.heightOracle.lineLength, lineHeight: s.heightOracle.lineHeight, line: bi(v.lineBlockAt(0)),
      contentHeight: v.contentHeight}
    v.scrollDOM.scrollTop = v.scrollDOM.scrollHeight / 2; v.measure()
    out.gapsWrapMiddle = {gaps: gaps(v), visibleRanges: v.visibleRanges, pixelViewport: s.pixelViewport}
    v.dispatch({effects: EditorView.scrollIntoView(90000, {y: "center"})}); v.measure()
    out.gapsWrapTarget = {gaps: gaps(v), visibleRanges: v.visibleRanges, scrollTop: v.scrollDOM.scrollTop}
    v.destroy()
  }
  // --- Right-to-left without wrapping: no line gaps
  {
    const v = mount("x".repeat(20000), [tall(300), EditorView.contentAttributes.of({style: "direction: rtl"})])
    out.gapsRtl = {textDirection: v.textDirection, gaps: gaps(v), visibleRanges: v.visibleRanges}
    const w = mount("x".repeat(20000), [tall(300), EditorView.lineWrapping, EditorView.contentAttributes.of({style: "direction: rtl"})])
    out.gapsRtlWrap = {textDirection: w.textDirection, gaps: gaps(w), visibleRanges: w.visibleRanges}
    v.destroy(); w.destroy()
  }
  // --- Gaps skip a large replaced range in the line (lineStructure)
  {
    const deco = Decoration.set([Decoration.replace({}).range(5000, 15000)])
    const v = mount("x".repeat(20000), [tall(300), EditorView.decorations.of(deco)])
    out.gapsReplaced = {gaps: gaps(v), visibleRanges: v.visibleRanges}
    v.destroy()
  }
  // --- Visible-range flags on scrolling and edits (computeVisibleRanges)
  {
    const seen: any[] = []
    const v = mount(lines(1000), [tall(300), EditorView.updateListener.of((u: ViewUpdate) =>
      seen.push({changed: u.viewportChanged, moved: u.viewportMoved, height: u.heightChanged, geometry: u.geometryChanged}))])
    seen.splice(0)
    v.dispatch({changes: {from: 0, insert: "a"}})
    out.flagsEditTop = {visibleRanges: v.visibleRanges, updates: seen.splice(0)}
    v.dispatch({changes: {from: 10, insert: "\n"}})
    out.flagsEditNewline = {visibleRanges: v.visibleRanges, updates: seen.splice(0)}
    v.scrollDOM.scrollTop = 5000; v.measure()
    out.flagsScroll = {visibleRanges: v.visibleRanges, updates: seen.splice(0)}
    v.dispatch({selection: {anchor: 1}})
    out.flagsSelection = {updates: seen.splice(0)}
    v.destroy()
  }
  // --- CSS scale on the editor's parent
  {
    parent().style.transform = "scale(0.5)"; parent().style.transformOrigin = "0 0"
    const v = mount(lines(10))
    out.scaled = {scaleX: v.scaleX, scaleY: v.scaleY, padding: v.documentPadding, contentHeight: v.contentHeight,
      lineBlock: bi(v.lineBlockAt(2)), documentTop: v.documentTop, lineHeight: v.defaultLineHeight, charWidth: v.defaultCharacterWidth}
    v.destroy()
    parent().style.transform = "scale(1.004)"
    const w = mount(lines(10))
    out.scaledNearOne = {scaleX: w.scaleX, scaleY: w.scaleY, padding: w.documentPadding}
    w.destroy()
    parent().style.transform = ""; parent().style.transformOrigin = ""
  }
  // --- A view moved out of the window: inView false, viewport kept
  {
    const v = mount(lines(1000), [tall(300)])
    const vp = v.viewport
    parent().style.top = "5000px"; v.measure()
    out.outOfWindow = {inView: v.inView, viewportBefore: vp, viewport: v.viewport, pixelViewport: vs(v).pixelViewport}
    v.dispatch({changes: {from: 0, insert: "\n".repeat(50)}}); v.measure()
    out.outOfWindowEdit = {inView: v.inView, viewport: v.viewport}
    parent().style.top = "0px"; v.measure()
    out.backInWindow = {inView: v.inView, viewport: v.viewport}
    v.destroy()
  }
  // --- Printing: the pixel viewport is the whole content
  {
    const v = mount(lines(1000), [tall(300)])
    vs(v).printing = true; v.measure()
    out.printing = {viewport: v.viewport, pixelViewport: vs(v).pixelViewport, lineBlocks: v.viewportLineBlocks.length}
    vs(v).printing = false; v.measure()
    out.printingAfter = {viewport: v.viewport}
    v.destroy()
  }
  // --- Cursor association flag (viewstate.ts:260-263, :376-383)
  {
    const v = mount("word ".repeat(400), [tall(300), EditorView.lineWrapping])
    v.focus()
    v.dispatch({selection: EditorSelection.cursor(5, -1)})
    const a = vs(v).mustEnforceCursorAssoc
    v.measure()
    const b = vs(v).mustEnforceCursorAssoc
    v.dispatch({selection: EditorSelection.cursor(5)})
    const c = vs(v).mustEnforceCursorAssoc
    const w = mount("word ".repeat(400), [tall(300)])
    w.focus()
    w.dispatch({selection: EditorSelection.cursor(5, -1)})
    out.cursorAssoc = {wrapAssocMinus1: a, afterMeasure: b, assoc0: c, noWrap: vs(w).mustEnforceCursorAssoc}
    v.destroy(); w.destroy()
  }
  // --- documentTop follows scrolling of the scroller, without a measure
  {
    const v = mount(lines(1000), [tall(300)])
    const t0 = v.documentTop
    v.scrollDOM.scrollTop = 1000
    out.documentTop = {before: t0, afterScrollNoMeasure: v.documentTop}
    v.destroy()
  }
  return out
}
