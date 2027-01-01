// A page probe (npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts <this file>): where in cm6's code
// the steps after an application's exception throw, for the cases of gen-fix-3.ts whose next steps fail: the first lines of
// each exception's stack, by function name. `decorations`: a decoration function threw while an insertion was drawn;
// `estimatedHeight`: a block widget's estimate threw while a deletion's heights were computed.
// `setStateAfter`: what another setState after them gives and draws.
import {EditorView, Decoration, WidgetType} from "@codemirror/view"
import {EditorState, StateField} from "@codemirror/state"
const clock = () => (globalThis as any).__ferrumClock
const site = (f: () => any) => { try { f(); return "no error" } catch (e: any) { return [e.constructor.name + ": " + e.message, ...String(e.stack).split("\n").slice(1, 9).map(l => l.trim().split(" ").slice(1, 3).join(" ").replace(/\(.*/, ""))] } }
;(globalThis as any).__probe = () => {
  const out: any = {}
  let boom = false
  const call = () => { if (boom) { boom = false; throw new Error("boom") } }
  class W extends WidgetType { eq() { return false } toDOM() { return document.createElement("div") } get estimatedHeight() { call(); return 20 } }
  const make = () => Decoration.set(Decoration.widget({widget: new W, block: true, side: -1}).range(0))
  const ext: any = {
    decorations: EditorView.decorations.of(() => { call(); return Decoration.none }),
    estimatedHeight: StateField.define<any>({create: make, update: (v, tr) => tr.docChanged ? make() : v, provide: f => EditorView.decorations.from(f)}),
  }
  for (const at of ["decorations", "estimatedHeight"]) for (const [kind, ch] of [["longer", {from: 1, insert: "QQ"}], ["shorter", {from: 2, to: 15}]] as any[]) {
    const v = new EditorView({doc: "abcdef\nghijkl\nmnopqr", parent: document.getElementById("editor")!, extensions: ext[at]})
    clock().advance(50)
    boom = true
    out[at + " " + kind] = {
      throws: site(() => v.dispatch({changes: ch})), insertAtEnd: site(() => v.dispatch({changes: {from: v.state.doc.length, insert: "Z"}})),
      frame: site(() => clock().advance(50)), coords: site(() => v.coordsAtPos(v.state.doc.length)),
      whole: site(() => v.dispatch({changes: {from: 0, to: v.state.doc.length, insert: "whole\ntext"}})),
      setStateAfter: [site(() => v.setState(EditorState.create({doc: "other\ntext", extensions: ext[at]}))), Array.from(v.contentDOM.querySelectorAll(".cm-line"), e => e.textContent)],
    }
    v.dom.remove()
  }
  return out
}
