// view (a): the values the behaviors of raw/view-behaviors.jsonl state for scrolling into view (scrollHandler,
// coveredMargins, scrollMargins, dom.ts scrollRectIntoView and flattenRect), the bidi cache (CachedOrder,
// MaxBidiLine) and index.ts __test (mirrors/cm6/view/src/editorview.ts:1033-1167, :1256-1282; dom.ts:96-240).
// A page probe (tools/cm6/page_probe.ts header): run from the repository root with
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/view/probe-editorview-c.ts
// flattenRect and scrollRectIntoView are not exported by the package: imported from the module file the package loads.
import {EditorView, Decoration, Direction, __test} from "@codemirror/view"
import {EditorState, EditorSelection, Facet} from "@codemirror/state"
import {flattenRect, scrollRectIntoView} from "../../../../../../.harness/view/cm6/view/src/dom"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const cap = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {error: e.constructor.name, message: e.message} } }
const tall = (h: number) => EditorView.editorAttributes.of({style: `height: ${h}px`})
const mount = (doc: string, extensions: any[] = []) => {
  const v = new EditorView({doc, extensions, parent: parent()}); clock().advance(50); return v
}
const lines = (n: number, s = "x") => Array.from({length: n}, () => s).join("\n")

// A scroller of 100 x 100 px at (0, 0) with content of 1000 x 1000 px, for scrollRectIntoView alone.
function box(opts: {position?: string, outer?: boolean} = {}) {
  const host = parent()
  host.textContent = ""
  let outer: HTMLElement | null = null
  let into: HTMLElement = host
  if (opts.outer) {
    outer = document.createElement("div")
    outer.style.cssText = "position: absolute; left: 0; top: 0; width: 200px; height: 200px; overflow: auto"
    const pad = document.createElement("div"); pad.style.cssText = "height: 2000px; width: 10px; position: relative"
    outer.appendChild(pad); host.appendChild(outer); into = pad
  }
  const sc = document.createElement("div")
  sc.style.cssText = `position: ${opts.position || "absolute"}; left: 0; top: ${opts.outer ? 500 : 0}px; width: 100px; height: 100px; overflow: auto`
  const inner = document.createElement("div"); inner.style.cssText = "width: 1000px; height: 1000px"
  sc.appendChild(inner); into.appendChild(sc)
  const target = document.createElement("span"); inner.appendChild(target)
  return {sc, target, outer}
}
type S = "nearest" | "start" | "end" | "center"
// Scrolls the box so that the rectangle (content coordinates) is in view; returns the scroll offsets after.
function scrollCase(r: {left: number, right: number, top: number, bottom: number}, side: -1 | 1, x: S, y: S,
                    xMargin = 5, yMargin = 5, ltr = true, margins: any[] = [], start = [0, 0]) {
  const {sc, target} = box()
  sc.scrollLeft = start[0]; sc.scrollTop = start[1]
  const rect = {left: r.left - sc.scrollLeft, right: r.right - sc.scrollLeft, top: r.top - sc.scrollTop, bottom: r.bottom - sc.scrollTop}
  scrollRectIntoView(target, rect, margins.map(m => ({...m, elt: document.body})), side, x, y, xMargin, yMargin, ltr)
  return [sc.scrollLeft, sc.scrollTop]
}

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // --- flattenRect (dom.ts:96-101)
  {
    const wide = {left: 10, right: 30, top: 1, bottom: 5}, flat = {left: 7, right: 7, top: 2, bottom: 9}, neg = {left: 30, right: 10, top: 0, bottom: 1}
    out.flattenRect = {toLeft: flattenRect(wide, true), toRight: flattenRect(wide, false), zeroSame: flattenRect(flat, true) === flat,
      zeroSameRight: flattenRect(flat, false) === flat, negToLeft: flattenRect(neg, true), negToRight: flattenRect(neg, false),
      fraction: flattenRect({left: 0.25, right: 8.75, top: 0, bottom: 22.390625}, false)}
  }
  // --- scrollRectIntoView distances on one scroller (dom.ts:165-224)
  {
    out.scrollY = {
      nearestInside: scrollCase({left: 0, right: 8, top: 40, bottom: 60}, 1, "nearest", "nearest"),
      nearestBelow: scrollCase({left: 0, right: 8, top: 300, bottom: 320}, 1, "nearest", "nearest"),
      nearestAbove: scrollCase({left: 0, right: 8, top: 300, bottom: 320}, 1, "nearest", "nearest", 5, 5, true, [], [0, 500]),
      nearestWithinMarginTop: scrollCase({left: 0, right: 8, top: 503, bottom: 520}, 1, "nearest", "nearest", 5, 5, true, [], [0, 500]),
      nearestTallSideForward: scrollCase({left: 0, right: 8, top: 300, bottom: 600}, 1, "nearest", "nearest"),
      nearestTallSideBackward: scrollCase({left: 0, right: 8, top: 300, bottom: 600}, -1, "nearest", "nearest"),
      nearestTallAboveForward: scrollCase({left: 0, right: 8, top: 100, bottom: 400}, 1, "nearest", "nearest", 5, 5, true, [], [0, 500]),
      nearestTallAboveBackward: scrollCase({left: 0, right: 8, top: 100, bottom: 400}, -1, "nearest", "nearest", 5, 5, true, [], [0, 500]),
      start: scrollCase({left: 0, right: 8, top: 300, bottom: 320}, 1, "nearest", "start"),
      end: scrollCase({left: 0, right: 8, top: 300, bottom: 320}, 1, "nearest", "end"),
      center: scrollCase({left: 0, right: 8, top: 300, bottom: 320}, 1, "nearest", "center"),
      centerTallForward: scrollCase({left: 0, right: 8, top: 300, bottom: 600}, 1, "nearest", "center"),
      centerTallBackward: scrollCase({left: 0, right: 8, top: 300, bottom: 600}, -1, "nearest", "center"),
      marginZero: scrollCase({left: 0, right: 8, top: 300, bottom: 320}, 1, "nearest", "nearest", 0, 0),
      marginNegative: scrollCase({left: 0, right: 8, top: 300, bottom: 320}, 1, "nearest", "nearest", 0, -10),
      fraction: scrollCase({left: 0, right: 8, top: 300.25, bottom: 322.640625}, 1, "nearest", "nearest", 5, 2.5),
      pastEnd: scrollCase({left: 0, right: 8, top: 980, bottom: 1000}, 1, "nearest", "start"),
      coveredTop: scrollCase({left: 0, right: 8, top: 300, bottom: 320}, 1, "nearest", "start", 5, 5, true, [{top: 30}]),
      coveredBottom: scrollCase({left: 0, right: 8, top: 300, bottom: 320}, 1, "nearest", "nearest", 5, 5, true, [{bottom: 70}]),
    }
    out.scrollX = {
      nearestRight: scrollCase({left: 300, right: 308, top: 0, bottom: 10}, 1, "nearest", "nearest"),
      nearestLeft: scrollCase({left: 300, right: 308, top: 0, bottom: 10}, 1, "nearest", "nearest", 5, 5, true, [], [500, 0]),
      wideForward: scrollCase({left: 300, right: 600, top: 0, bottom: 10}, 1, "nearest", "nearest"),
      wideBackward: scrollCase({left: 300, right: 600, top: 0, bottom: 10}, -1, "nearest", "nearest"),
      startLtr: scrollCase({left: 300, right: 308, top: 0, bottom: 10}, 1, "start", "nearest"),
      startRtl: scrollCase({left: 300, right: 308, top: 0, bottom: 10}, 1, "start", "nearest", 5, 5, false),
      endLtr: scrollCase({left: 300, right: 308, top: 0, bottom: 10}, 1, "end", "nearest"),
      endRtl: scrollCase({left: 300, right: 308, top: 0, bottom: 10}, 1, "end", "nearest", 5, 5, false),
      center: scrollCase({left: 300, right: 308, top: 0, bottom: 10}, 1, "center", "nearest"),
      centerWide: scrollCase({left: 300, right: 600, top: 0, bottom: 10}, -1, "center", "nearest"),
      coveredLeft: scrollCase({left: 300, right: 308, top: 0, bottom: 10}, 1, "start", "nearest", 5, 5, true, [{left: 40}]),
    }
  }
  // --- nested scrollers: the rect moves by what the inner one scrolled; a fixed or sticky scroller stops the walk (dom.ts:143-155, :207-235)
  {
    const nested = (position?: string) => {
      const {sc, target, outer} = box({outer: true, position})
      const r = sc.getBoundingClientRect()
      const rect = {left: r.left, right: r.left + 8, top: r.top + 800, bottom: r.top + 820}
      scrollRectIntoView(target, rect, [], 1, "nearest", "nearest", 5, 5, true)
      return {inner: [sc.scrollLeft, sc.scrollTop], outer: [outer!.scrollLeft, outer!.scrollTop]}
    }
    out.nested = {absolute: nested(), fixed: nested("fixed"), sticky: nested("sticky")}
    parent().textContent = ""
  }
  // --- scrollHandler (docview.ts:533-536), coveredMargins and scrollMargins (extension.ts:355-379) through a view
  {
    const errors: string[] = []
    const sink = EditorView.exceptionSink.of(e => errors.push(String(e && e.message)))
    const calls: any[] = []
    const run = (exts: any[], effect: any) => {
      const v = mount(lines(500), [tall(200), sink, ...exts])
      v.dispatch({effects: effect})
      clock().advance(50)
      const r = v.scrollDOM.scrollTop
      v.destroy()
      return r
    }
    const fx = () => EditorView.scrollIntoView(200, {y: "start"})
    out.scrollHandler = {
      none: run([], fx()),
      handled: run([EditorView.scrollHandler.of((view, range, options) => { calls.push({range: [range.anchor, range.head],
        options: {x: options.x, y: options.y, xMargin: options.xMargin, yMargin: options.yMargin}}); return true })], fx()),
      declined: run([EditorView.scrollHandler.of(() => false)], fx()),
      throws: run([EditorView.scrollHandler.of(() => { throw new Error("handler fails") })], fx()),
      order: (() => { const seen: string[] = []
        run([EditorView.scrollHandler.of(() => { seen.push("first"); return false }), EditorView.scrollHandler.of(() => { seen.push("second"); return true }),
          EditorView.scrollHandler.of(() => { seen.push("third"); return true })], fx()); return seen })(),
      snapshotBypasses: (() => { let called = 0
        const v = mount(lines(500), [tall(200), EditorView.scrollHandler.of(() => { called++; return true })])
        v.scrollDOM.scrollTop = 1000; v.requestMeasure(); clock().advance(50)
        const snap = v.scrollSnapshot(); v.scrollDOM.scrollTop = 0; v.requestMeasure(); clock().advance(50)
        v.dispatch({effects: snap}); clock().advance(50); const r = {called, scrollTop: v.scrollDOM.scrollTop}; v.destroy(); return r })(),
      calls, errors,
    }
    const coverTop = (px: number) => EditorView.coveredMargins.of(view => ({top: view.scrollDOM.getBoundingClientRect().top + px, elt: view.scrollDOM}))
    out.margins = {
      none: run([], fx()),
      coveredTop40: run([coverTop(40)], fx()),
      coveredNull: run([EditorView.coveredMargins.of(() => null)], fx()),
      scrollMarginsTop40: run([EditorView.scrollMargins.of(() => ({top: 40}))], fx()),
      scrollMarginsNull: run([EditorView.scrollMargins.of(() => null)], fx()),
      nearestCoveredBottom: run([EditorView.coveredMargins.of(view => ({bottom: view.scrollDOM.getBoundingClientRect().bottom - 50, elt: view.scrollDOM}))],
        EditorView.scrollIntoView(200)),
      nearestNone: run([], EditorView.scrollIntoView(200)),
    }
  }
  // --- CachedOrder.update through bidiSpans and updates (editorview.ts:1271-1281, :322, :380)
  {
    const v = mount(lines(14, "abc"))
    const cache = () => (v as any).bidiCache.map((c: any) => [c.from, c.to, c.dir, c.fresh])
    for (let i = 1; i <= 12; i++) v.bidiSpans(v.state.doc.line(i))
    const before = cache()
    const arr0 = (v as any).bidiCache
    v.dispatch({selection: {anchor: 1}})
    const afterEmpty = {cache: cache(), sameArray: (v as any).bidiCache === arr0}
    const arr1 = (v as any).bidiCache
    v.dispatch({selection: {anchor: 2}})
    const afterEmptyNoFresh = {sameArray: (v as any).bidiCache === arr1}
    v.bidiSpans(v.state.doc.line(13))
    v.dispatch({changes: {from: v.state.doc.line(12).from + 1, insert: "ZZ"}})
    const afterChange = cache()
    v.dispatch({changes: {from: 0, insert: "\n"}})
    const afterInsertAbove = cache()
    v.setState(EditorState.create({doc: "q"}))
    out.cachedOrder = {before, afterEmpty, afterEmptyNoFresh, afterChange, afterInsertAbove, afterSetState: cache()}
    v.destroy()
  }
  // --- the direction filter: entries of another direction than the last are dropped (editorview.ts:1273, :1276)
  {
    const v = mount("abc\nאבג\nxyz", [EditorView.perLineTextDirection.of(true),
      EditorView.decorations.of(Decoration.set(Decoration.line({attributes: {dir: "rtl"}}).range(4)))])
    const cache = () => (v as any).bidiCache.map((c: any) => [c.from, c.to, c.dir, c.fresh])
    v.bidiSpans(v.state.doc.line(1)); v.bidiSpans(v.state.doc.line(2))
    const rtlLast = cache()
    v.dispatch({changes: {from: 0, insert: ""}, selection: {anchor: 0}})
    const afterRtlLast = cache()
    v.bidiSpans(v.state.doc.line(2)); v.bidiSpans(v.state.doc.line(3))
    const ltrLast = cache()
    v.dispatch({selection: {anchor: 1}})
    out.cachedOrderDir = {dirs: [v.textDirectionAt(0), v.textDirectionAt(4)], rtlLast, afterRtlLast, ltrLast, afterLtrLast: cache(), LTR: Direction.LTR, RTL: Direction.RTL}
    v.destroy()
  }
  // --- MaxBidiLine: lines longer than 4096 UTF-16 code units get the trivial order (editorview.ts:859, :1257)
  {
    const span = (s: string) => { const v = mount(s); const r = v.bidiSpans(v.state.doc.line(1)).map(b => [b.from, b.to, b.level])
      const cached = (v as any).bidiCache.length; v.destroy(); return {spans: r, cached} }
    const heb = "א"
    out.maxBidiLine = {
      at4096: span(heb.repeat(4096)),
      at4097: span(heb.repeat(4097)),
      astral2048: span("\u{1F600}".repeat(2048)),
      astral2049: span(heb + "\u{1F600}".repeat(2048)),
    }
  }
  // --- __test (index.ts:30-31)
  {
    __test.clearHeightChangeFlag()
    const a = __test.getHeightChangeFlag()
    out.__test = {keys: Object.keys(__test), afterClear: a}
  }
  // --- the facets EditorView re-exports (editorview.ts:1033-1167)
  {
    out.facets = {
      allFacets: ["scrollHandler", "exceptionSink", "updateListener", "decorations", "outerDecorations", "cursorScrollMargin",
        "coveredMargins", "scrollMargins"].map(k => [k, (EditorView as any)[k] instanceof Facet]),
      cursorScrollMarginDefault: EditorState.create().facet(EditorView.cursorScrollMargin),
      emptyInputs: ["scrollHandler", "exceptionSink", "updateListener", "decorations", "outerDecorations", "coveredMargins", "scrollMargins"]
        .map(k => [k, EditorState.create().facet((EditorView as any)[k]).length]),
    }
  }
  return out
}
