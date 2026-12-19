// heights (a), part 2: the values the behaviors of raw/heights-behaviors.jsonl state for viewstate.ts, the
// EditorView members of the chunk (editorview.ts:96-108, :626-681, :821-850) and dom.ts isScrolledToBottom.
// A page probe (tools/cm6/page_probe.ts header): run from the repository root with
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/heights/probe-viewstate-a.ts
// Prints one JSON object, one key per labelled case. Internal fields are read through `(view as any).viewState`,
// as the behaviors name them; every public value is read through the public member as well.
import {EditorView, Decoration, WidgetType, ViewPlugin, ViewUpdate} from "@codemirror/view"
import {EditorState, EditorSelection, StateField, StateEffect} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const cap = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {error: e.constructor.name, message: e.message} } }
const tall = (h: number) => EditorView.editorAttributes.of({style: `height: ${h}px`})
const mount = (doc: string, extensions: any[] = [], extra: any = {}) => {
  const v = new EditorView({doc, extensions, parent: parent(), ...extra}); clock().advance(50); return v
}
const vs = (v: EditorView) => (v as any).viewState
const bi = (b: any): any => ({from: b.from, to: b.to, top: b.top, height: b.height, bottom: b.bottom,
  type: Array.isArray(b.type) ? b.type.map(bi) : b.type})
const vps = (v: EditorView) => vs(v).viewports.map((p: any) => [p.from, p.to])
const lines = (n: number, s = "x") => Array.from({length: n}, () => s).join("\n")
class BW extends WidgetType {
  constructor(readonly h: number, readonly est = -1) { super() }
  eq(o: BW) { return o.h == this.h && o.est == this.est }
  toDOM() { const d = document.createElement("div"); d.style.height = this.h + "px"; return d }
  get estimatedHeight() { return this.est }
}

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // --- A view never attached to the document: no measure has run.
  {
    const v = new EditorView({doc: "a\nb\nc\nd"})
    out.detached = {lineHeight: v.defaultLineHeight, charWidth: v.defaultCharacterWidth, lineWrapping: v.lineWrapping,
      padding: v.documentPadding, scaleX: v.scaleX, scaleY: v.scaleY, contentHeight: v.contentHeight, viewport: v.viewport,
      visibleRanges: v.visibleRanges, inView: v.inView, lineBlocks: v.viewportLineBlocks.map(bi),
      pixelViewport: vs(v).pixelViewport, scrollParent: vs(v).scrollParent === v.scrollDOM}
    clock().advance(50)
    out.detachedAfterFrame = {lineHeight: v.defaultLineHeight, contentHeight: v.contentHeight, inView: v.inView,
      pixelViewport: vs(v).pixelViewport}
    v.destroy()
  }
  // --- Guess of wrapping from static content attributes (viewstate.ts:177)
  {
    const a = new EditorView({doc: "x", extensions: [EditorView.lineWrapping]})
    const b = new EditorView({doc: "x", extensions: [EditorView.contentAttributes.of({class: "cm-lineWrapping other"})]})
    const c = new EditorView({doc: "x", extensions: [EditorView.contentAttributes.of(() => ({class: "cm-lineWrapping"}))]})
    out.guessWrapping = {lineWrappingExt: a.lineWrapping, twoClasses: b.lineWrapping, functionValue: c.lineWrapping}
    a.destroy(); b.destroy(); c.destroy()
  }
  // --- Short document, mounted and measured
  {
    const v = mount("a\nb\nc\nd")
    out.short = {lineHeight: v.defaultLineHeight, charWidth: v.defaultCharacterWidth, padding: v.documentPadding,
      contentHeight: v.contentHeight, docHeight: vs(v).docHeight, viewport: v.viewport, visibleRanges: v.visibleRanges,
      inView: v.inView, documentTop: v.documentTop, lineBlocks: v.viewportLineBlocks.map(bi),
      scrollParentIsScrollDOM: vs(v).scrollParent === v.scrollDOM, scrollParentNull: vs(v).scrollParent === null,
      scrolledToBottom: vs(v).scrolledToBottom, editorHeight: vs(v).editorHeight, editorWidth: vs(v).editorWidth,
      contentDOMWidth: vs(v).contentDOMWidth, contentDOMHeight: vs(v).contentDOMHeight, pixelViewport: vs(v).pixelViewport,
      lineLength: vs(v).heightOracle.lineLength, textHeight: vs(v).heightOracle.textHeight}
    out.shortQueries = {
      lineBlockAt: [0, 1, 2, 7].map(p => bi(v.lineBlockAt(p))),
      lineBlockAtHeight: [-100, 0, 22.390625, 30, 89.5625, 1000].map(h => bi(v.lineBlockAtHeight(h))),
      elementAtHeight: [-100, 0, 30, 1000].map(h => bi(v.elementAtHeight(h)))}
    v.destroy()
  }
  // --- Empty document
  {
    const v = mount("")
    out.empty = {contentHeight: v.contentHeight, viewport: v.viewport, visibleRanges: v.visibleRanges,
      lineBlocks: v.viewportLineBlocks.map(bi), lineBlockAt0: bi(v.lineBlockAt(0)), elementAt: bi(v.elementAtHeight(50))}
    v.destroy()
  }
  // --- Tall document in a 300px editor: viewport margins, scrolling, bias
  {
    const v = mount(lines(1000), [tall(300)])
    const s = vs(v)
    out.tall0 = {viewport: v.viewport, viewports: vps(v), visibleRanges: v.visibleRanges, pixelViewport: s.pixelViewport,
      visibleTop: s.visibleTop, visibleBottom: s.visibleBottom, editorHeight: s.editorHeight, contentHeight: v.contentHeight,
      scrollParentIsScrollDOM: s.scrollParent === v.scrollDOM, scrolledToBottom: s.scrolledToBottom,
      lineCount: v.viewportLineBlocks.length, first: bi(v.viewportLineBlocks[0]), last: bi(v.viewportLineBlocks[v.viewportLineBlocks.length - 1])}
    // scroll down by 3000px: bias positive
    v.scrollDOM.scrollTop = 3000; v.measure()
    out.tallScroll3000 = {viewport: v.viewport, viewports: vps(v), pixelViewport: s.pixelViewport, scrollOffset: s.scrollOffset,
      lineAtTop: bi(v.lineBlockAtHeight(s.pixelViewport.top)), visibleRanges: v.visibleRanges}
    // scroll down by 20px only: viewport appropriate, unchanged
    const before = v.viewport
    v.scrollDOM.scrollTop = 3020; v.measure()
    out.tallScrollSmall = {before, after: v.viewport, pixelViewport: s.pixelViewport}
    // scroll back up by 2500px: bias negative
    v.scrollDOM.scrollTop = 500; v.measure()
    out.tallScrollUp = {viewport: v.viewport, pixelViewport: s.pixelViewport}
    // lineBlockAt outside the viewport (estimated), and lineBlockAtHeight outside it
    out.tallOutside = {lineBlockAt: [0, 1998, 1999].map(p => bi(v.lineBlockAt(p))),
      lineBlockAtHeight: [0, 22000, 1e9].map(h => bi(v.lineBlockAtHeight(h)))}
    // to bottom
    v.scrollDOM.scrollTop = 1e9; v.measure()
    out.tallBottom = {viewport: v.viewport, scrollTop: v.scrollDOM.scrollTop, scrollHeight: v.scrollDOM.scrollHeight,
      clientHeight: v.scrollDOM.clientHeight, scrolledToBottom: s.scrolledToBottom, scrollAnchorPos: s.scrollAnchorPos}
    // 4px above the bottom: still at bottom? (isScrolledToBottom: scrollTop > max(1, scrollHeight - clientHeight - 4))
    const max = v.scrollDOM.scrollHeight - v.scrollDOM.clientHeight
    const tol: any[] = []
    for (const d of [0, 3, 4, 5]) { v.scrollDOM.scrollTop = max - d; v.measure(); tol.push([d, v.scrollDOM.scrollTop, s.scrolledToBottom]) }
    out.scrolledToBottomTolerance = tol
    // an edit while scrolled to the bottom: scrollAnchorPos -1 and scrollAnchorHeight the previous height
    v.scrollDOM.scrollTop = 1e9; v.measure()
    const prevH = s.heightMap.height
    v.dispatch({changes: {from: 0, insert: "\n\n"}})
    out.anchorAtBottom = {scrollAnchorPos: s.scrollAnchorPos, scrollAnchorHeight: s.scrollAnchorHeight, prevHeight: prevH}
    v.measure()
    out.anchorAtBottomAfter = {scrollTop: v.scrollDOM.scrollTop, max: v.scrollDOM.scrollHeight - v.scrollDOM.clientHeight}
    // an edit while scrolled to the middle: anchored to the block at the top
    v.scrollDOM.scrollTop = 5000; v.measure()
    v.dispatch({changes: {from: 0, insert: "\n\n\n"}})
    out.anchorMiddle = {scrollAnchorPos: s.scrollAnchorPos, scrollAnchorHeight: s.scrollAnchorHeight, scrollOffset: s.scrollOffset}
    v.measure()
    out.anchorMiddleAfter = {scrollTop: v.scrollDOM.scrollTop, anchorTop: v.lineBlockAt(s.scrollAnchorPos < 0 ? 0 : 0).top}
    v.destroy()
  }
  // --- Selection ends outside the viewport get their own viewports
  {
    const v = mount(lines(1000), [tall(300)])
    v.dispatch({selection: EditorSelection.single(1500, 1990)})
    v.measure()
    out.selViewports = {viewport: v.viewport, viewports: vps(v), visibleRanges: v.visibleRanges,
      lineBlocks: v.viewportLineBlocks.length}
    v.dispatch({selection: EditorSelection.single(10, 1990)})
    v.measure()
    out.selViewportsHeadOnly = {viewport: v.viewport, viewports: vps(v)}
    v.destroy()
  }
  // --- scrollIntoView targets: start, center, end, nearest
  {
    const res: any = {}
    for (const y of ["start", "center", "end", "nearest"] as const) {
      const v = mount(lines(1000), [tall(300)])
      v.dispatch({effects: EditorView.scrollIntoView(1200, {y})})
      res[y + "Before"] = {viewport: v.viewport, scrollTarget: !!vs(v).scrollTarget}
      v.measure()
      res[y] = {viewport: v.viewport, scrollTop: v.scrollDOM.scrollTop, scrollTarget: vs(v).scrollTarget}
      v.destroy()
    }
    out.scrollTargets = res
  }
  // --- Replaced range in the viewport: visibleRanges skips it
  {
    const deco = Decoration.set([Decoration.replace({}).range(4, 1004)])
    const v = mount(lines(1000), [tall(300), EditorView.decorations.of(deco)])
    out.replaced = {viewport: v.viewport, visibleRanges: v.visibleRanges, lineBlocks: v.viewportLineBlocks.slice(0, 4).map(bi)}
    const small = Decoration.set([Decoration.replace({}).range(4, 10)])
    const w = mount(lines(1000), [tall(300), EditorView.decorations.of(small)])
    out.replacedSmall = {visibleRanges: w.visibleRanges}
    v.destroy(); w.destroy()
  }
  // --- Block widget: elementAtHeight vs lineBlockAtHeight
  {
    const deco = Decoration.set([Decoration.widget({widget: new BW(50), block: true, side: 1}).range(1)])
    const v = mount("a\nb\nc", [EditorView.decorations.of(deco)])
    out.blockWidget = {lineBlocks: v.viewportLineBlocks.map(bi),
      elementAt: [0, 25, 40, 80].map(h => bi(v.elementAtHeight(h))),
      lineBlockAtHeight: [0, 25, 40, 80].map(h => bi(v.lineBlockAtHeight(h))), lineBlockAt1: bi(v.lineBlockAt(1))}
    v.destroy()
  }
  // --- readMeasured: throws during an update; runs a pending measure
  {
    let caught: any = null
    const plugin = ViewPlugin.define(view => ({update(u: ViewUpdate) {
      if (u.docChanged && !caught) caught = {
        lineBlockAtHeight: cap(() => view.lineBlockAtHeight(0)), elementAtHeight: cap(() => view.elementAtHeight(0)),
        lineBlockAt: cap(() => bi(view.lineBlockAt(0))), contentHeight: cap(() => view.contentHeight),
        viewportLineBlocks: cap(() => view.viewportLineBlocks.length)}
    }}))
    const v = mount("a\nb", [plugin])
    v.dispatch({changes: {from: 0, insert: "x\n"}})
    out.readMeasuredDuringUpdate = caught
    const deco = StateEffect.define<number>()
    const f = StateField.define({create: () => Decoration.none,
      update: (d, tr) => { for (const e of tr.effects) if (e.is(deco)) return Decoration.set([Decoration.widget({widget: new BW(e.value), block: true}).range(0)]); return d },
      provide: fl => EditorView.decorations.from(fl)})
    const w = mount("a\nb", [f])
    w.dispatch({effects: deco.of(100)})
    const pending = (w as any).measureScheduled
    const viaLineBlockAt = bi(w.lineBlockAt(0))
    const viaElementAtHeight = bi(w.elementAtHeight(0))
    out.readMeasuredPending = {measureScheduledBefore: pending > -1, lineBlockAtNoMeasure: viaLineBlockAt,
      elementAtHeightAfterMeasure: viaElementAtHeight, measureScheduledAfter: (w as any).measureScheduled}
    v.destroy(); w.destroy()
  }
  return out
}
