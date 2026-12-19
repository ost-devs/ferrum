// heights (a), part 2, fourth page probe: a hidden editor, the window as the scroll parent (isScrolledToBottom on a
// window), and the scroll anchor's fallback to the viewport's first line (viewstate.ts:605-608). Run from the
// repository root with
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/heights/probe-viewstate-d.ts
// Prints one JSON object, one key per labelled case.
import {EditorView} from "@codemirror/view"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const tall = (h: number) => EditorView.editorAttributes.of({style: `height: ${h}px`})
const mount = (doc: string, extensions: any[] = []) => {
  const v = new EditorView({doc, extensions, parent: parent()}); clock().advance(50); return v
}
const vs = (v: EditorView) => (v as any).viewState
const bi = (b: any): any => ({from: b.from, to: b.to, top: b.top, height: b.height, bottom: b.bottom})
const lines = (n: number, s = "x") => Array.from({length: n}, () => s).join("\n")

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  // --- A hidden editor (its parent display: none)
  {
    const v = mount(lines(1000), [tall(300)])
    v.scrollDOM.scrollTop = 3000; v.measure()
    const vp = v.viewport
    parent().style.display = "none"; v.measure()
    out.hidden = {inView: v.inView, scaleX: v.scaleX, padding: v.documentPadding, contentHeight: v.contentHeight,
      pixelViewport: vs(v).pixelViewport, viewportBefore: vp, viewport: v.viewport, documentTop: v.documentTop}
    v.dispatch({changes: {from: 0, insert: "\n".repeat(10)}}); v.measure()
    out.hiddenEdit = {inView: v.inView, viewport: v.viewport, contentHeight: v.contentHeight}
    parent().style.display = ""; v.measure()
    out.shownAgain = {inView: v.inView, viewport: v.viewport, pixelViewport: vs(v).pixelViewport}
    v.destroy()
  }
  // --- The window as scroll parent: the editor grows with its content inside a page taller than the window
  {
    parent().style.height = "auto"
    const v = mount(lines(200))
    const s = vs(v)
    out.windowScroll0 = {scrollParentNull: s.scrollParent === null, scrolledToBottom: s.scrolledToBottom,
      viewport: v.viewport, pixelViewport: s.pixelViewport, scrollOffset: s.scrollOffset,
      pageHeight: document.documentElement.scrollHeight, innerHeight: window.innerHeight}
    const max = document.documentElement.scrollHeight - window.innerHeight
    const tol: any[] = []
    for (const d of [0, 3, 4, 5]) { window.scrollTo(0, max - d); v.measure(); tol.push([d, window.pageYOffset, s.scrolledToBottom, s.scrollOffset]) }
    out.windowTolerance = tol
    out.windowViewport = {viewport: v.viewport, pixelViewport: s.pixelViewport, documentTop: v.documentTop}
    window.scrollTo(0, 0)
    v.destroy()
    parent().style.height = ""
  }
  // --- scrollAnchorAt: a block above the viewport within 200 px of its first line gives that first line
  {
    const v = mount(lines(1000), [tall(300)])
    v.scrollDOM.scrollTop = 5000; v.measure()
    const s = vs(v)
    out.scrollAnchorFallback = {viewport: v.viewport, firstTop: v.viewportLineBlocks[0].top,
      at: [4300, 4400, 4470].map(o => [o, bi(s.scrollAnchorAt(o))])}
    v.destroy()
  }
  return out
}
