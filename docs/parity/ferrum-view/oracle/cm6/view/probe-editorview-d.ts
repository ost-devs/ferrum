// view (a): scroll targets at positions no SelectionRange check rejects (editorview.ts:319, :920-943): what the
// update and the measure do with them. A page probe (tools/cm6/page_probe.ts header): run from the repository root with
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/view/probe-editorview-d.ts
import {EditorView} from "@codemirror/view"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const cap = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {error: e.constructor.name, message: e.message} } }
const lines = (n: number) => Array.from({length: n}, () => "x").join("\n")

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  for (const [name, pos, n] of [["negativeShort", -3, 3], ["negativeTall", -3, 2000], ["fractionTall", 1500.5, 2000], ["pastEnd", 1e9, 3]] as const) {
    const v = new EditorView({doc: lines(n), parent: parent(), extensions: [EditorView.editorAttributes.of({style: "height: 200px"})]})
    clock().advance(50)
    const d = cap(() => { v.dispatch({effects: EditorView.scrollIntoView(pos)}); return "dispatched" })
    const t = (v as any).viewState.scrollTarget
    const f = cap(() => { clock().advance(50); return "frame" })
    const after = (v as any).viewState.scrollTarget
    v.requestMeasure()
    const again = cap(() => { clock().advance(50); return "frame" })
    const query = cap(() => { v.dispatch({selection: {anchor: 1}}); return v.coordsAtPos(1) ? "coords" : "null" })
    out[name] = {dispatch: d, target: t && [t.range.from, t.range.to], frame: f, targetAfterFrame: after && [after.range.from, after.range.to],
      nextFrame: again, query, scrollTop: v.scrollDOM.scrollTop, viewport: v.viewport,
      updateState: (v as any).updateState, measureScheduled: (v as any).measureScheduled}
    v.destroy()
  }
  return out
}
