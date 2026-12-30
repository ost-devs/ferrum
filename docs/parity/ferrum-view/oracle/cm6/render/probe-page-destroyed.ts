// Page probe of the render combination generator (docs/parity/ferrum-view/cards/spec-auditor.md "render combination
// generator"; question render-q30, Q196 of ferrum-view, decided in docs/decisions/ferrum-view.md "2026-12-30 · S5 call 2 (3)"), in the browser runner's page
// (linux; the runner's clock):
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/render/probe-page-destroyed.ts
// What EditorView.coordsAtPos (mirrors/cm6/view/src/editorview.ts:788) gives on a destroyed view, at every position
// and sides -1 and 1, for four documents with no block wrapper (`plain`: before destroy, "rect" or null; after it)
// and for four cases (`cases`: a block wrapper over 0..0, one over the whole document, a mark, a Hebrew line) right
// after destroy (`after`) and after a setState storing a longer document (`afterSetState`, positions of the new
// document, side 1). A throw is written [pos, side?, name, message, the first function names of its stack].
import {EditorView, BlockWrapper, Decoration} from "@codemirror/view"
import {EditorState} from "@codemirror/state"
const clock = () => (globalThis as any).__ferrumClock
const names = (e: any) => String(e.stack).split("\n").slice(1, 5).map(s => s.trim().replace(/\s*\(.*\)$/, "").replace(/^at /, ""))
const mount = (doc: string, extensions: any[] = []) => {
  const v = new EditorView({state: EditorState.create({doc, extensions}), parent: document.getElementById("editor")!})
  clock().advance(100)
  return v
}
const read = (v: EditorView, pos: number, side: -1 | 1) => {
  try { const r = v.coordsAtPos(pos, side); return [pos, side, r ? "rect" : null] } catch (e: any) { return [pos, side, e.name, e.message, names(e)] }
}
;(globalThis as any).__probe = () => {
  const plain: any[] = []
  for (const doc of ["ab\ncd", "", "\t\n", "ab"]) {
    const v = mount(doc), before: any[] = [], after: any[] = []
    for (let pos = 0; pos <= doc.length; pos++) for (const side of [-1, 1] as const) before.push(read(v, pos, side))
    v.destroy()
    for (let pos = 0; pos <= doc.length; pos++) for (const side of [-1, 1] as const) after.push(read(v, pos, side))
    plain.push({doc, before, after})
  }
  const w = BlockWrapper.create({tagName: "aside"})
  const cases: any[] = []
  for (const [name, doc, ext] of [
    ["wrapper", "ab\ncd", [EditorView.blockWrappers.of(BlockWrapper.set([w.range(0, 0)]))]],
    ["wrapperAll", "ab\ncd", [EditorView.blockWrappers.of(BlockWrapper.set([w.range(0, 5)]))]],
    ["mark", "ab\ncd", [EditorView.decorations.of(Decoration.set([Decoration.mark({class: "m"}).range(0, 1)]))]],
    ["rtl", "\u05D0\u05D1 ab\ncd", []],
  ] as [string, string, any[]][]) {
    const v = mount(doc, ext), after: any[] = [], afterSetState: any[] = []
    v.destroy()
    for (let pos = 0; pos <= doc.length; pos++) for (const side of [-1, 1] as const) after.push(read(v, pos, side))
    v.setState(EditorState.create({doc: doc + "\u05D0xyz\nq", extensions: ext}))
    for (let pos = 0; pos <= v.state.doc.length; pos++) afterSetState.push(read(v, pos, 1))
    cases.push({name, doc, after, afterSetState})
  }
  return {plain, cases}
}
