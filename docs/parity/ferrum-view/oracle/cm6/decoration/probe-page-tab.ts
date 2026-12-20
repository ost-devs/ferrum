// Page probe of the S2 fix run (docs/parity/ferrum-view/cards/spec-auditor.md "S2 fix" item 3): TabWidget
// (mirrors/cm6/view/src/special-chars.ts:171-185), which highlightSpecialChars builds for a match whose first code
// point is 9 (special-chars.ts:111-117): its width, eq, compare, Decoration.eq through it, whether the view keeps the
// drawn element when a re-match gives an equal widget, toDOM with a fractional width (a scaled editor).
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/decoration/probe-run.mts docs/parity/ferrum-view/oracle/cm6/decoration/probe-page-tab.ts
import {EditorView, DecorationSet, highlightSpecialChars, ViewPlugin} from "@codemirror/view"
import {EditorState} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const mount = (doc: string, extensions: any[]) => { const v = new EditorView({doc, extensions, parent: parent()}); clock().advance(100); return v }
const pluginOf = (ext: any): ViewPlugin<any> => Array.isArray(ext) ? ext.find((e: any) => e instanceof ViewPlugin) : ext
const vals = (s: DecorationSet) => { const r: any[] = []; for (let c = s.iter(); c.value; c.next()) r.push(c.value); return r }

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  const sc = highlightSpecialChars({addSpecialChars: /\t/})
  const p = pluginOf(sc)
  const v = mount("\tx\n\ty\n\u0000", [sc, EditorState.tabSize.of(4)])
  const d0 = vals((v.plugin(p) as any).decorations)
  const [a, b, c] = d0.map(x => x.widget)
  out.built = d0.map(x => [x.widget.constructor.name, x.widget.width])
  out.eq = {sameWidth: a.eq(b), compare: a.compare(b), decoEq: d0[0].eq(d0[1]), identical: a === b,
    withSpecial: a.eq(c), compareSpecial: a.compare(c), specialCompareTab: c.compare(a)}
  const el0 = v.contentDOM.querySelector(".cm-tab")
  v.dispatch({changes: {from: 0, to: 1, insert: "\t"}})
  const d1 = vals((v.plugin(p) as any).decorations)
  const el1 = v.contentDOM.querySelector(".cm-tab")
  v.dispatch({changes: {from: 0, to: 1, insert: "\t"}})
  const d2 = vals((v.plugin(p) as any).decorations)
  const el2 = v.contentDOM.querySelector(".cm-tab")
  out.redraw = {widths: [d0[0].widget.width, d1[0].widget.width, d2[0].widget.width], eq12: d1[0].widget.eq(d2[0].widget),
    sameWidget12: d1[0].widget === d2[0].widget, elKept01: el0 === el1, elKept12: el1 === el2, styleWidths: [el0?.getAttribute("style"), el1?.getAttribute("style"), el2?.getAttribute("style")]}
  v.destroy()
  // a scaled editor: scaleX after the measure
  const v2 = mount("\tx", [sc, EditorView.theme({"&": {transform: "scale(1.5)", transformOrigin: "0 0"}})])
  v2.dispatch({changes: {from: 0, to: 1, insert: "\t"}})
  const w = vals((v2.plugin(p) as any).decorations)[0].widget
  const dom = w.toDOM(v2)
  out.scaled = {scaleX: v2.scaleX, charWidth: v2.defaultCharacterWidth, width: w.width, styleWidth: dom.style.width, text: dom.textContent, cls: dom.className}
  v2.destroy()
  // other scales: fractional widths
  out.scales = []
  for (const k of [1.3, 0.7, 1.1]) {
    const v4 = mount("\tx", [sc, EditorView.theme({"&": {transform: `scale(${k})`, transformOrigin: "0 0"}})])
    v4.dispatch({changes: {from: 0, to: 1, insert: "\t"}})
    const w4 = vals((v4.plugin(p) as any).decorations)[0].widget
    out.scales.push({scale: k, scaleX: v4.scaleX, charWidth: v4.defaultCharacterWidth, width: w4.width, styleWidth: w4.toDOM(v4).style.width})
    v4.destroy()
  }
  // cluster, CRLF and a tab after a tab
  const v3 = mount("é\tx\r\n\t\ty", [sc])
  out.cols = vals((v3.plugin(p) as any).decorations).map(x => x.widget.width)
  v3.destroy()
  return out
}
