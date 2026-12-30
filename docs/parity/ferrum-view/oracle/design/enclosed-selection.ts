// S5 call 14 (state.imp.004): what a selection becomes when a change replaces the text around it (a file read again
// from disk, a formatter, a collaborator), and what the next inputs of the person editing do with it.
// A page probe (tools/cm6/page_probe.ts header): run from the repository root with
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/design/enclosed-selection.ts
import {EditorView, drawSelection, layer, RectangleMarker, runScopeHandlers} from "@codemirror/view"
import {EditorState, EditorSelection} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const cap = (f: () => any) => { try { return f() } catch (e: any) { return `${e.constructor.name}: ${e.message}` } }
const sel = (s: EditorState) => s.selection.ranges.map(r => `from ${r.from} to ${r.to} anchor ${r.anchor} head ${r.head} empty ${r.empty}`).join(" | ")

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  const cases: [string, any, any][] = [
    ["enclosed", EditorSelection.single(2, 5), {from: 0, to: 11, insert: "goodbye moon"}],
    ["enclosedBackward", EditorSelection.single(5, 2), {from: 0, to: 11, insert: "goodbye moon"}],
    ["exact", EditorSelection.single(2, 5), {from: 2, to: 5, insert: "XYZ"}],
    ["deleted", EditorSelection.single(2, 5), {from: 0, to: 11}],
    ["cursor", EditorSelection.single(3), {from: 0, to: 11, insert: "goodbye moon"}],
    ["partial", EditorSelection.single(2, 5), {from: 0, to: 4, insert: "ABCDEF"}],
    ["two", EditorSelection.create([EditorSelection.range(1, 3), EditorSelection.range(6, 8)], 1), {from: 0, to: 11, insert: "goodbye moon"}],
  ]
  for (const [name, selection, change] of cases) {
    const errs: string[] = []
    const make = () => {
      const v = new EditorView({doc: "hello world", selection, parent: document.getElementById("editor")!,
        extensions: [drawSelection(), EditorState.allowMultipleSelections.of(true), EditorView.exceptionSink.of(e => errs.push(String(e)))]})
      clock().advance(50)
      v.dispatch({changes: change}); clock().advance(50)
      return v
    }
    const v = make()
    const r: any = {after: sel(v.state), slice: cap(() => v.state.sliceDoc(v.state.selection.main.from, v.state.selection.main.to))}
    r.rects = [...document.querySelectorAll(".cm-selectionBackground")].length
    r.replaceSelection = cap(() => { v.dispatch(v.state.replaceSelection("x")); return v.state.doc.toString() + " / " + sel(v.state) })
    v.destroy()
    const w = make()
    r.create = cap(() => sel(EditorState.create({doc: w.state.doc, selection: w.state.selection})))
    r.json = cap(() => sel(EditorState.fromJSON(w.state.toJSON())))
    r.nextChangeByRange = cap(() => { w.dispatch(w.state.changeByRange(x => ({changes: {from: x.from, to: x.to}, range: EditorSelection.cursor(x.from)}))); return w.state.doc.toString() })
    w.destroy()
    r.errs = errs
    out[name] = r
  }
  return out
}
