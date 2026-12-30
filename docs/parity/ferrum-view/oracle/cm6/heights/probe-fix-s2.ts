// Page probe of the second-sample fix run of chunk `heights` (docs/parity/ferrum-view/cards/spec-auditor.md "heights,
// second sample"), evidence for the case of raw/heights-mutants.jsonl row 742 (`R` at the `&&` of
// mirrors/cm6/view/src/viewstate.ts:595, ViewState.lineBlockAtHeight's find predicate).
// Case gap: block widgets whose estimatedHeight is a decimal fraction (a client's estimate, read before the first
// measure) make the height map's sums round. For each list of ESTIMATES, a detached view (no measure) of as many lines
// "x", a block widget before each line with the list's estimates in turn. It returns {tried: the count of lists,
// withPairs: how many lists have a pair of consecutive view.viewportLineBlocks whose bottom and next top differ, gap:
// the first three lists with a pair whose bottom and next top have a number strictly between them}, each {estimates,
// pairs: the count of differing pairs, first: {pair: [to, bottom, next top], h: the pair's midpoint,
// at: lineBlockAtHeight(h) as [from, top, bottom], map: the height map's lineAt(h, ByHeight) as [from, top, bottom]}}.
// Case f0638 (Q177, docs/decisions/ferrum-view.md "2026-12-27 · Q172, Q174, Q177, Q178 and Q179", point 3): F0638's
// program (fixtures/heights.jsonl, case mut6.target.printing) written out, the error of the frame that runs the
// measure caught with its stack: {name, message, stack, linesAfterDispatch: viewState.viewportLines.length after the
// dispatch, viewport: the viewport after it, measures: how many times that frame called viewState.measure (counted by
// a wrapper on the instance), lines: viewportLines.length and viewport when the error was caught}.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/heights/probe-fix-s2.ts
import {EditorView, Decoration, WidgetType, __test} from "@codemirror/view"

const {QueryType} = __test as any
const LINES = 30
// lists of estimates: four fixed, then TRIES lists of LINES drawn by a fixed linear congruential sequence (seed 1),
// each estimate a multiple of 0.01 between 0.01 and 99.99
const TRIES = 200
const ESTIMATES: number[][] = [[0.1, 0.2, 0.3, 0.7, 0.1, 0.2, 0.3, 0.7], [0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1],
  [0.3, 0.6, 0.9, 0.3, 0.6, 0.9, 0.3, 0.6], [1.1, 2.2, 3.3, 4.4, 5.5, 6.6, 7.7, 8.8]]
let seed = 1
const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648)
for (let t = 0; t < TRIES; t++) ESTIMATES.push(Array.from({length: LINES}, () => (next() % 9999 + 1) / 100))
class W extends WidgetType {
  constructor(readonly h: number) { super() }
  get estimatedHeight() { return this.h }
  toDOM() { return document.createElement("div") }
}

;(globalThis as any).__probe = () => {
  const gap = []
  for (const estimates of ESTIMATES) {
    const doc = "x\n".repeat(estimates.length - 1) + "x"
    const decos = estimates.map((h, i) => Decoration.widget({widget: new W(h), block: true, side: -1}).range(2 * i))
    const view = new EditorView({doc, extensions: [EditorView.decorations.of(Decoration.set(decos))]})
    const lines = view.viewportLineBlocks
    const pairs = lines.slice(1).map((b, i) => [lines[i].to, lines[i].bottom, b.top]).filter(([, bottom, top]) => bottom != top)
    let first = null
    const wide = pairs.find(([, bottom, top]) => bottom < (bottom + top) / 2 && (bottom + top) / 2 < top)
    if (wide) {
      const h = (wide[1] + wide[2]) / 2, vs = (view as any).viewState
      const at = view.lineBlockAtHeight(h), m = vs.heightMap.lineAt(h, QueryType.ByHeight, vs.heightOracle, 0, 0)
      first = {pair: wide, h, at: [at.from, at.top, at.bottom], map: [m.from, m.top, m.bottom]}
    }
    if (pairs.length) gap.push({estimates, pairs: pairs.length, first})
    view.destroy()
  }
  let f0638: any = null
  {
    const clock = (globalThis as any).__ferrumClock
    const view = new EditorView({doc: "x\n".repeat(299) + "x", parent: document.getElementById("editor")!, extensions: [
      EditorView.editorAttributes.of({style: "height: 300px"}), EditorView.theme({".cm-content": {paddingTop: "9000px"}})]})
    clock.advance(50); view.requestMeasure(); clock.advance(16)
    ;(view as any).viewState.printing = true
    view.requestMeasure(); clock.advance(16)
    view.dispatch({effects: EditorView.scrollIntoView(100, {y: "end"})})
    const vs = (view as any).viewState, linesAfterDispatch = vs.viewportLines.length, viewport = {...vs.viewport}
    let measures = 0
    const orig = vs.measure
    vs.measure = function () { measures++; return orig.call(this) }
    view.requestMeasure()
    try { clock.advance(16) } catch (e: any) {
      f0638 = {name: e.name, message: e.message, stack: String(e.stack), linesAfterDispatch, viewport, measures,
        lines: vs.viewportLines.length, viewportAtError: {...vs.viewport}}
    }
    view.destroy()
  }
  return {f0638, tried: ESTIMATES.length, gap: gap.filter(g => g.first).slice(0, 3), withPairs: gap.length}
}
