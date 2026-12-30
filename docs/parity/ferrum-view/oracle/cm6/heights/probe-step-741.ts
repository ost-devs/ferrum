// heights, run after the second sample's fix runs ("heights and render: equivalents resting on a step not run",
// docs/parity/ferrum-view/cards/spec-auditor.md): the step of the `equivalent` of raw/heights-mutants.jsonl rows 801
// and 802 (BigScaler.eq, mirrors/cm6/view/src/viewstate.ts:741) that was deduced and not run, "a correctly rounded
// quotient of distinct doubles is not 1". The quotient at viewstate.ts:713 is of two rounded differences,
// 7e6 - vpHeight and height - vpHeight, which can round to one double. With s = 2^-30 (the spacing of doubles in
// [2^22, 2^23)), vpHeight = 504 + s/2 and height = 7e6 + s put both differences halfway between 6999496 and a
// neighbour, and ties to even round both to 6999496. The probe builds detached views (no measure: 14 px a line) of 200
// lines of one unit ("x" or U+1D400) with block widgets of estimatedHeight s/2 before line 1 and before line l2, and
// one of E before line 190, over l2 and E = 6997200 + k s, and reports the BigScalers of scale exactly 1 it finds
// (`search`). Case `deleted`: for l2 = 61 and k = 0 in both units, the scaler, then a dispatch deleting lines 195 to
// 200 (the height drops below 7e6, the new scaler is IdScaler, and updateScaler calls the old scaler's eq with it,
// viewstate.ts:210), the dispatch's outcome and the scaler after it. Run from the repository root with
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/heights/probe-step-741.ts
// Prints one JSON object.
import {EditorView, Decoration, WidgetType} from "@codemirror/view"

class W extends WidgetType {
  constructor(readonly h: number) { super() }
  eq(o: W) { return o.h == this.h }
  toDOM() { return document.createElement("div") }
  get estimatedHeight() { return this.h }
}
const s = 2 ** -30
const scalerOf = (v: EditorView) => { const sc = (v as any).viewState.scaler
  return {scale: sc.scale, big: !!sc.viewports, viewports: sc.viewports ? sc.viewports.map((p: any) => ({...p})) : null} }

function build(unit: string, l2: number, E: number) {
  const lu = unit.length + 1
  const doc = Array.from({length: 200}, () => unit).join("\n")
  const set = Decoration.set([Decoration.widget({widget: new W(s / 2), block: true, side: -1}).range(0),
    Decoration.widget({widget: new W(s / 2), block: true, side: -1}).range((l2 - 1) * lu),
    Decoration.widget({widget: new W(E), block: true, side: -1}).range(189 * lu)], true)
  return new EditorView({doc, extensions: [EditorView.decorations.of(set)]})
}

;(globalThis as any).__probe = () => {
  const out: any = {search: [], deleted: {}}
  for (const unit of ["x", "\u{1D400}"]) {
    let tried = 0
    const ones: any[] = []
    for (let l2 = 61; l2 < 189; l2 += 8) for (let k = -3; k <= 3; k++) {
      const v = build(unit, l2, 6997200 + k * s); tried++
      const sc = scalerOf(v)
      if (sc.scale === 1 && sc.big) ones.push({l2, k, height: (v as any).viewState.heightMap.height})
      v.destroy()
    }
    out.search.push({unit, tried, scaleOne: ones.length, first: ones.slice(0, 3)})
    const lu = unit.length + 1
    const v = build(unit, 61, 6997200)
    const before = {scaler: scalerOf(v), height: (v as any).viewState.heightMap.height, viewport: {...v.viewport}}
    let dispatch: any = "ok"
    try { v.dispatch({changes: {from: 194 * lu - 1, to: 200 * lu - 1}}) } catch (e: any) { dispatch = {error: e.constructor.name, message: e.message} }
    out.deleted[unit == "x" ? "ascii" : "astral"] = {before, dispatch, after: {scaler: scalerOf(v), height: (v as any).viewState.heightMap.height}}
    v.destroy()
  }
  return out
}
