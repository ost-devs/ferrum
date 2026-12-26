// Page probe of the gutter chunk's S4 survivor run (docs/parity/ferrum-view/cards/spec-auditor.md "gutter,
// survivors"), for the two mutants of docs/parity/ferrum-view/raw/gutter-mutants.jsonl that no fixture can settle
// (rows 78 and 158). Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/gutter/probe-mut-unrecorded.ts
// Its Node half is probe-mut-far.mts (RangeSet.spans past 1e9). Cases:
// - minHeight (row 78, gutter.ts:175): the gutters' min-height reaches a program only as the style attribute's text
//   (interp.ts ops gutters.snap and gutters.minHeight), which the page writes with 6 significant digits: 52.78125 and
//   52.78125 + 1e-12 both read 52.7812px, while + 4e-5 reads 52.7813px and + 2e-4 reads 52.7814px.
// - nearFar (row 158, gutter.ts:276): a view over a Text of 100,000 lines of 9,999 characters that share one string
//   (length 999,999,999, one less than RangeSet's sentinel C.Far = 1e9, mirrors/cm6/state/src/rangeset.ts:99) is built
//   and scrolled to its end, and its gutters draw the last line, which starts at 999,990,000. One more character makes
//   the length 1e9, and the view's height map build, RangeSet.spans over [0, length] (mirrors/cm6/view/src/heightmap.ts:730),
//   never returns (probe-mut-far.mts); an earlier version of this probe, which built such a view over 100,001 such
//   lines (length 1,000,009,999), was stopped by its 600 s timeout without a result.
// - cursorEnd (row 158): a RangeSet cursor past its last range has from 1e9 and value null (LayerCursor.next and
//   HeapCursor.next, mirrors/cm6/state/src/rangeset.ts:628-631, :708-711).
import {EditorView, GutterMarker, gutter, lineNumbers} from "@codemirror/view"
import {EditorState, Text, RangeSet} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
class M extends GutterMarker {
  constructor(readonly id: string) { super() }
  eq(o: M) { return o.id == this.id }
  toDOM() { const s = document.createElement("span"); s.textContent = this.id; return s }
}

;(globalThis as any).__probe = () => {
  const out: any = {}
  // minHeight
  const d = document.createElement("div")
  const read = (v: number) => { d.style.minHeight = v + "px"; return [String(v), d.style.minHeight] }
  out.minHeight = {exact: read(52.78125), noise: read(52.78125 + 1e-12), below: read(52.78125 + 4e-5), above: read(52.78125 + 2e-4)}

  // nearFar
  const line = "x".repeat(9999), doc = Text.of(new Array(100000).fill(line))
  const lastFrom = doc.line(doc.lines).from
  const markers = RangeSet.of([new M("first").range(0), new M("last").range(lastFrom)])
  const t0 = Date.now()
  const v = new EditorView({state: EditorState.create({doc, extensions: [
    EditorView.theme({"&": {height: "200px"}}), lineNumbers(), gutter({class: "gm", markers: () => markers})]}), parent: document.getElementById("editor")!})
  clock().advance(100)
  v.dispatch({selection: {anchor: doc.length}, scrollIntoView: true})
  clock().advance(100); clock().advance(100)
  const col = (sel: string) => Array.from(v.scrollDOM.querySelector(sel)!.children).map(e => e.textContent)
  out.nearFar = {length: doc.length, lines: doc.lines, lastFrom, viewport: [v.viewport.from, v.viewport.to],
    markerColumn: col(".gm"), lineNumbers: col(".cm-lineNumbers"), ms: Date.now() - t0}
  v.destroy()

  // cursorEnd
  const empty = RangeSet.iter([] as RangeSet<M>[], 0)
  const one = RangeSet.iter([markers], 0); one.next(); one.next()
  out.cursorEnd = {empty: [empty.from, empty.value], afterLast: [one.from, one.value]}
  return out
}
