// heights (a), part 2, third page probe: when the scaler is recomputed, a block taller than 7e6 px inside the
// viewport, the cursor-association flag, the scroll anchor, viewport replacement after large edits, a hidden editor
// and wrapping width changes (viewstate.ts). Run from the repository root with
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/heights/probe-viewstate-c.ts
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

  // --- The scaler after the first measure, and after any update
  {
    const n = Math.floor(7e6 / 22.390625)
    const a = mount(lines(n), [tall(300)]), b = mount(lines(n + 1), [tall(300)])
    const seen: any[] = []
    out.scalerAfterMount = {estimatedHeightAtConstruction: null, heightA: vs(a).heightMap.height, bigA: scalerOf(a).big,
      heightB: vs(b).heightMap.height, bigB: scalerOf(b).big}
    a.dispatch({selection: {anchor: 1}}); b.dispatch({selection: {anchor: 1}})
    out.scalerAfterUpdate = {bigA: scalerOf(a).big, scalerB: scalerOf(b), contentHeightB: b.contentHeight,
      lastB: bi(b.lineBlockAt(b.state.doc.length)), docHeightB: vs(b).docHeight}
    a.destroy(); b.destroy()
    // at construction the map holds estimates at lineHeight 14
    const c = new EditorView({doc: lines(n + 1)})
    out.scalerAtConstruction = {height: vs(c).heightMap.height, big: scalerOf(c).big}
    c.destroy()
    const d = new EditorView({doc: lines(500001)})
    out.scalerAtConstructionTall = {height: vs(d).heightMap.height, scaler: scalerOf(d), contentHeight: d.contentHeight,
      last: bi(d.lineBlockAt(d.state.doc.length)), viewport: d.viewport}
    d.destroy()
  }
  // --- A block taller than 7e6 px in the viewport: negative scale
  {
    const deco = Decoration.set([Decoration.widget({widget: new BW(7.5e6, 7.5e6), block: true}).range(0)])
    const v = mount("a\nb", [tall(300), EditorView.decorations.of(deco)])
    v.dispatch({selection: {anchor: 1}})
    out.bigCovered = {height: vs(v).heightMap.height, scaler: scalerOf(v), viewport: v.viewport,
      contentHeight: v.contentHeight, lines: [0, 1, 2].map(p => bi(v.lineBlockAt(p))), vpLines: v.viewportLineBlocks.map(bi)}
    v.destroy()
  }
  // --- Cursor association flag
  {
    const v = mount("word ".repeat(400), [tall(300), EditorView.lineWrapping])
    v.focus()
    v.dispatch({selection: EditorSelection.create([EditorSelection.cursor(5, -1)])})
    const a = vs(v).mustEnforceCursorAssoc
    v.measure()
    const b = vs(v).mustEnforceCursorAssoc
    v.dispatch({selection: EditorSelection.create([EditorSelection.cursor(10, 0)])})
    const c = vs(v).mustEnforceCursorAssoc
    v.dispatch({selection: EditorSelection.create([EditorSelection.range(5, 10)])})
    const d = vs(v).mustEnforceCursorAssoc
    const w = mount("word ".repeat(400), [tall(300)])
    w.focus()
    w.dispatch({selection: EditorSelection.create([EditorSelection.cursor(5, -1)])})
    out.cursorAssoc = {wrapAssocMinus1: a, afterMeasure: b, assoc0: c, range: d, noWrap: vs(w).mustEnforceCursorAssoc,
      hasFocus: v.hasFocus}
    v.destroy(); w.destroy()
  }
  // --- scrollAnchorAt
  {
    const v = mount(lines(1000), [tall(300)])
    v.scrollDOM.scrollTop = 5000; v.measure()
    const s = vs(v)
    out.scrollAnchorAt = {viewport: v.viewport, firstTop: v.viewportLineBlocks[0].top,
      at: [5000, 4000, 0, 30000].map(o => [o, bi(s.scrollAnchorAt(o))])}
    v.destroy()
  }
  // --- Viewport replaced after a large insertion in it (viewportIsAppropriate's 2 * Margin bound)
  {
    const v = mount(lines(1000), [tall(300)])
    const before = v.viewport
    v.dispatch({changes: {from: 10, insert: "\n".repeat(300)}})
    const afterBig = v.viewport
    v.dispatch({changes: {from: 10, insert: "\n".repeat(20)}})
    out.viewportAfterInsert = {before, afterBig, afterSmall: v.viewport}
    v.dispatch({changes: {from: 0, to: v.state.doc.length}})
    out.viewportAfterDeleteAll = {viewport: v.viewport, lines: v.viewportLineBlocks.map(bi), visibleRanges: v.visibleRanges}
    v.destroy()
  }
  // --- A hidden editor: zero-size content rect
  {
    const v = mount(lines(10))
    v.dom.style.display = "none"; v.measure()
    out.hidden = {inView: v.inView, scaleX: v.scaleX, padding: v.documentPadding, contentHeight: v.contentHeight,
      pixelViewport: vs(v).pixelViewport, viewport: v.viewport}
    v.dom.style.display = ""; v.measure()
    out.shownAgain = {inView: v.inView, contentHeight: v.contentHeight}
    v.destroy()
  }
  // --- Wrapping: narrowing the editor re-measures and re-estimates
  {
    const v = mount(lines(3, "word ".repeat(60)) + "\n" + lines(2000, "word ".repeat(60)), [tall(300), EditorView.lineWrapping])
    const s = vs(v)
    const before = {lineLength: s.heightOracle.lineLength, contentWidth: s.contentDOMWidth, line0: bi(v.lineBlockAt(0)),
      far: bi(v.lineBlockAt(v.state.doc.length)), contentHeight: v.contentHeight}
    parent().style.width = "300px"; v.measure()
    out.wrapNarrow = {before, after: {lineLength: s.heightOracle.lineLength, contentWidth: s.contentDOMWidth,
      line0: bi(v.lineBlockAt(0)), far: bi(v.lineBlockAt(v.state.doc.length)), contentHeight: v.contentHeight}}
    parent().style.width = ""
    v.destroy()
  }
  // --- Turning wrapping on through a reconfiguration
  {
    const v = mount(lines(5, "word ".repeat(60)))
    const before = {lineWrapping: v.lineWrapping, line0: bi(v.lineBlockAt(0))}
    v.dispatch({effects: (await import("@codemirror/state")).StateEffect.appendConfig.of(EditorView.lineWrapping)})
    const mid = {lineWrapping: v.lineWrapping, line0: bi(v.lineBlockAt(0))}
    v.measure()
    out.wrapToggle = {before, mid, after: {lineWrapping: v.lineWrapping, line0: bi(v.lineBlockAt(0)), lineLength: vs(v).heightOracle.lineLength}}
    v.destroy()
  }
  // --- Font-size change through a theme: re-measure of the line height
  {
    const v = mount(lines(5))
    const before = v.defaultLineHeight
    const {StateEffect} = await import("@codemirror/state")
    v.dispatch({effects: StateEffect.appendConfig.of(EditorView.theme({".cm-content": {fontSize: "32px"}}))})
    const mustMeasure = vs(v).mustMeasureContent
    v.measure()
    out.themeFont = {before, mustMeasure, after: v.defaultLineHeight, charWidth: v.defaultCharacterWidth, line0: bi(v.lineBlockAt(0))}
    v.destroy()
  }
  // --- Scroll target "nearest" above and below the viewport
  {
    const res: any = {}
    for (const [name, pos, scrollFirst] of [["below", 1200, 0], ["above", 200, 15000]] as const) {
      const v = mount(lines(1000), [tall(300)])
      v.scrollDOM.scrollTop = scrollFirst; v.measure()
      v.dispatch({effects: EditorView.scrollIntoView(pos)})
      res[name + "Viewport"] = v.viewport
      v.measure()
      res[name] = {scrollTop: v.scrollDOM.scrollTop, viewport: v.viewport, line: bi(v.lineBlockAt(pos))}
      v.destroy()
    }
    out.nearest = res
  }
  return out
}
