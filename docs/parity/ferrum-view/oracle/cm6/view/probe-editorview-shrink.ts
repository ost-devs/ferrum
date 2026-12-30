// S5 call 14: a transaction that shortens the document and scrolls to a position between the new length and the old
// one. `update` clips the target to the document before the transaction (editorview.ts:319), so it is kept past the
// new end. A page probe (tools/cm6/page_probe.ts header): run from the repository root with
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/view/probe-editorview-shrink.ts
import {EditorView} from "@codemirror/view"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const cap = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {error: e.constructor.name, message: e.message} } }

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  for (const [name, target] of [["inside", 3], ["atNewEnd", 5], ["pastNewEnd", 8], ["atOldEnd", 10], ["pastOldEnd", 99]] as const) {
    const v = new EditorView({doc: "0123456789", parent: parent()})
    clock().advance(50)
    const read = () => { const t = (v as any).viewState.scrollTarget; return t && [t.range.from, t.range.to] }
    const dispatch = cap(() => { v.dispatch({changes: {from: 5, to: 10}, effects: EditorView.scrollIntoView(target)}); return "dispatched" })
    const kept = read()
    const frame = cap(() => { clock().advance(50); return "frame" }), afterFrame = read()
    v.requestMeasure()
    const nextFrame = cap(() => { clock().advance(50); return "frame" })
    const query = cap(() => { v.requestMeasure(); return v.coordsAtPos(1) ? "coords" : "null" })
    const typed = cap(() => { v.dispatch({changes: {from: 5, insert: "x"}}); return "dispatched" })
    const mapped = read()
    const frameAfterTyping = cap(() => { clock().advance(50); return "frame" })
    out[name] = {dispatch, kept, frame, afterFrame, nextFrame, query, typed, mapped, frameAfterTyping}
    cap(() => v.destroy())
  }
  return out
}
