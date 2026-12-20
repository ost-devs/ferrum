// Page probe of the layer chunk's S2 (a) run (docs/parity/ferrum-view/cards/spec-auditor.md "layer (a)"):
// drawSelection (mirrors/cm6/view/src/draw-selection.ts: selectionConfig, getDrawSelectionConfig, cursorLayer,
// selectionLayer, setBlinkRate) and scrollPastEnd (mirrors/cm6/view/src/scrollpastend.ts), in the browser runner's
// page (linux: browser.ios false, browser.webkit true).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/layer/probe-page-draw.ts
import {EditorView, drawSelection, getDrawSelectionConfig, scrollPastEnd, ViewPlugin} from "@codemirror/view"
import {EditorSelection, EditorState, Compartment} from "@codemirror/state"
// not exported by the package: the same module the bundle holds, by its path in the harness copy
import {nativeSelectionHidden} from "../../../../../../.harness/view/cm6/view/src/extension"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const mount = (state: EditorState | {doc: string, extensions: any[]}) => {
  const v = new EditorView(state instanceof EditorState ? {state, parent: parent()} : {...state, parent: parent()}); clock().advance(100); return v }
const r2 = (n: number) => Math.round(n * 1000) / 1000
const layerKids = (v: EditorView, cls: string) => Array.from(v.scrollDOM.querySelector("." + cls)!.children).map(c => {
  const s = (c as HTMLElement).style; return [c.className, r2(parseFloat(s.left)), r2(parseFloat(s.top)), s.width ? r2(parseFloat(s.width)) : null, r2(parseFloat(s.height))] })
const cfg = (exts: any[]) => { try { return getDrawSelectionConfig(EditorState.create({extensions: exts})) } catch (e) { return {throws: String(e)} } }

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // C: the combined configuration
  out["C.none"] = cfg([])
  out["C.empty"] = cfg([drawSelection()])
  out["C.rate"] = cfg([drawSelection({cursorBlinkRate: 500})])
  out["C.rateMin"] = cfg([drawSelection({cursorBlinkRate: 800}), drawSelection({cursorBlinkRate: 500}), drawSelection()])
  out["C.rateZero"] = cfg([drawSelection({cursorBlinkRate: 0}), drawSelection({cursorBlinkRate: 500})])
  out["C.rangeCursorFalse"] = cfg([drawSelection({drawRangeCursor: false})])
  out["C.rangeCursorMixed"] = cfg([drawSelection({drawRangeCursor: false}), drawSelection({drawRangeCursor: true})])
  out["C.rangeCursorBothFalse"] = cfg([drawSelection({drawRangeCursor: false}), drawSelection({drawRangeCursor: false})])
  out["C.iosSame"] = cfg([drawSelection({iosSelectionHandles: false}), drawSelection({iosSelectionHandles: false})])
  out["C.iosConflict"] = cfg([drawSelection({iosSelectionHandles: false}), drawSelection({iosSelectionHandles: true})])
  out["C.iosOneSet"] = cfg([drawSelection({iosSelectionHandles: false}), drawSelection()])
  out["C.undefinedValue"] = cfg([drawSelection({cursorBlinkRate: undefined}), drawSelection({cursorBlinkRate: 300})])
  {
    const ext = drawSelection() as any[]
    const s = EditorState.create({extensions: ext})
    out["C.extension"] = {length: ext.length, nativeSelectionHidden: s.facet(nativeSelectionHidden), without: EditorState.create({}).facet(nativeSelectionHidden)}
    // identity of the combined value across transactions and reconfigurations
    const comp = new Compartment, other = new Compartment
    const s0 = EditorState.create({extensions: [comp.of(drawSelection()), other.of([])]})
    const s1 = s0.update({selection: {anchor: 0}}).state
    const s2 = s1.update({effects: other.reconfigure(EditorState.tabSize.of(3))}).state
    const s3 = s2.update({effects: comp.reconfigure(drawSelection())}).state
    out["C.identity"] = {afterTransaction: getDrawSelectionConfig(s0) === getDrawSelectionConfig(s1), afterOtherReconfigure: getDrawSelectionConfig(s1) === getDrawSelectionConfig(s2),
      afterSameContentReconfigure: getDrawSelectionConfig(s2) === getDrawSelectionConfig(s3)}
  }

  // D.cursor: cursor markers
  {
    const st = (sel: EditorSelection, conf: any = {}) => EditorState.create({doc: "abcdef\nghij", selection: sel, extensions: [drawSelection(conf), EditorState.allowMultipleSelections.of(true)]})
    const run = (s: EditorState) => { const v = mount(s); const r = {cursor: layerKids(v, "cm-cursorLayer"), selection: layerKids(v, "cm-selectionLayer")}; v.destroy(); return r }
    out["D.single"] = run(st(EditorSelection.single(2)))
    out["D.range"] = run(st(EditorSelection.single(1, 3)))
    out["D.rangeBackward"] = run(st(EditorSelection.single(3, 1)))
    out["D.rangeNoCursor"] = run(st(EditorSelection.single(1, 3), {drawRangeCursor: false}))
    out["D.multi"] = run(st(EditorSelection.create([EditorSelection.cursor(1), EditorSelection.range(3, 5), EditorSelection.range(9, 7)], 1)))
    out["D.multiNoRangeCursor"] = run(st(EditorSelection.create([EditorSelection.cursor(1), EditorSelection.range(3, 5)], 1), {drawRangeCursor: false}))
    out["D.rangeAcrossLines"] = run(st(EditorSelection.single(2, 9)))
    out["D.headAssoc"] = run(st(EditorSelection.create([EditorSelection.range(1, 3, undefined, undefined, -1)])))
  }

  // D.update: what the cursor layer's update does to the layer element, and the redraws
  {
    const comp = new Compartment
    const v = mount({doc: "abc\ndef", extensions: [comp.of(drawSelection())]})
    const dom = v.scrollDOM.querySelector(".cm-cursorLayer") as HTMLElement
    const sdom = v.scrollDOM.querySelector(".cm-selectionLayer") as HTMLElement
    const r: any = {mounted: {name: dom.style.animationName, duration: dom.style.animationDuration, selectionLayerStyle: sdom.getAttribute("style")}}
    v.dispatch({selection: {anchor: 1}}); r.sel1 = dom.style.animationName
    v.dispatch({selection: {anchor: 1}}); r.sameSelAgain = dom.style.animationName
    v.dispatch({changes: {from: 0, insert: "x"}}); r.docChangeNoSel = dom.style.animationName
    v.dispatch({}); r.emptyTr = dom.style.animationName
    v.dispatch({selection: {anchor: 2}}, {selection: {anchor: 3}}); r.twoTrs = dom.style.animationName
    v.dispatch({effects: comp.reconfigure(drawSelection({cursorBlinkRate: 0}))}); r.reconfigured = {name: dom.style.animationName, duration: dom.style.animationDuration, sameElement: dom.isConnected}
    v.dispatch({effects: comp.reconfigure(drawSelection({cursorBlinkRate: 700}))}); r.reconfigured2 = {duration: dom.style.animationDuration}
    out["D.update"] = r
    v.destroy()
  }
  {
    // the selection layer redraws on a viewport change; the cursor layer's markers count per update kind
    const doc = Array.from({length: 400}, (_, i) => "l" + i).join("\n")
    let cursorMarkers = 0
    const v = mount({doc, extensions: [drawSelection(), EditorView.theme({"&": {height: "200px"}})]})
    const dom = v.scrollDOM.querySelector(".cm-selectionLayer") as HTMLElement
    v.dispatch({selection: {anchor: 0, head: v.state.doc.length}}); clock().advance(100)
    const before = dom.childElementCount, vp0 = [v.viewport.from, v.viewport.to]
    v.dispatch({effects: EditorView.scrollIntoView(v.state.doc.line(300).from, {y: "start"})}); clock().advance(200)
    out["D.viewport"] = {vp0, vp1: [v.viewport.from, v.viewport.to], before, after: layerKids(v, "cm-selectionLayer")}
    v.destroy()
  }

  // S: scrollPastEnd
  {
    const pluginVal = (v: EditorView) => { const p = (v as any).plugins.find((p: any) => p.value && "attrs" in p.value); return p && {height: p.value.height, attrs: p.value.attrs} }
    const v = new EditorView({doc: "a\nb", extensions: [scrollPastEnd()], parent: parent()})
    const r: any = {beforeMeasure: {plugin: pluginVal(v), style: v.contentDOM.getAttribute("style")}}
    clock().advance(100)
    r.afterMeasure = {plugin: pluginVal(v), style: v.contentDOM.getAttribute("style"), editorHeight: v.viewState.editorHeight, lineHeight: v.defaultLineHeight, paddingTop: v.documentPadding.top,
      paddingBottom: v.documentPadding.bottom, scrollerClientHeight: v.scrollDOM.clientHeight, contentHeight: v.contentHeight}
    const warns: string[] = [], warn = console.warn
    console.warn = (...a: any[]) => { warns.push(a.join(" ")) }
    r.later = []
    for (let i = 0; i < 3; i++) { v.dispatch({selection: {anchor: i % 2}}); clock().advance(100); r.later.push({height: pluginVal(v).height, editorHeight: v.viewState.editorHeight}) }
    console.warn = warn
    r.warnings = warns
    v.destroy()
    out["S.autoHeight"] = r
    const v2 = new EditorView({doc: "a\nb", extensions: [scrollPastEnd(), EditorView.theme({"&": {height: "300px"}})], parent: parent()})
    clock().advance(100)
    out["S.fixed300"] = {plugin: pluginVal(v2), style: v2.contentDOM.getAttribute("style"), editorHeight: v2.viewState.editorHeight, lineHeight: v2.defaultLineHeight, paddingTop: v2.documentPadding.top, paddingBottom: v2.documentPadding.bottom}
    v2.destroy()
    const v3 = new EditorView({doc: "a\nb", extensions: [scrollPastEnd(), EditorView.theme({"&": {height: "10px"}})], parent: parent()})
    clock().advance(100)
    out["S.tiny"] = {plugin: pluginVal(v3), style: v3.contentDOM.getAttribute("style"), editorHeight: v3.viewState.editorHeight}
    v3.destroy()
    const v4 = new EditorView({doc: "a\nb", extensions: [scrollPastEnd(), EditorView.theme({"&": {height: "300px", transform: "scale(2)", transformOrigin: "0 0"}})], parent: parent()})
    clock().advance(100)
    out["S.scaled"] = {plugin: pluginVal(v4), editorHeight: v4.viewState.editorHeight, lineHeight: v4.defaultLineHeight, paddingTop: v4.documentPadding.top, scaleY: v4.scaleY}
    v4.destroy()
    // not in the document: nothing measured
    const host = document.createElement("div")
    const v5 = new EditorView({doc: "a", extensions: [scrollPastEnd()], parent: host})
    clock().advance(100)
    out["S.detached"] = {plugin: pluginVal(v5), style: v5.contentDOM.getAttribute("style"), editorHeight: v5.viewState.editorHeight}
    v5.destroy()
    // a crashed plugin: the attribute source gives null
    const errs: string[] = []
    const v6 = new EditorView({doc: "a", extensions: [scrollPastEnd(), EditorView.exceptionSink.of(e => errs.push(String(e))), EditorView.theme({"&": {height: "300px"}})], parent: parent()})
    clock().advance(100)
    const inst = (v6 as any).plugins.find((p: any) => p.value && "attrs" in p.value)
    inst.value.update = () => { throw new Error("boom") }
    v6.dispatch({selection: {anchor: 1}}); clock().advance(100)
    out["S.crashed"] = {errors: errs, style: v6.contentDOM.getAttribute("style")}
    v6.destroy()
    // with other style contributions
    const v7 = new EditorView({doc: "a", extensions: [scrollPastEnd(), EditorView.contentAttributes.of({style: "color: red"}), EditorView.theme({"&": {height: "300px"}})], parent: parent()})
    clock().advance(100)
    out["S.combined"] = {style: v7.contentDOM.getAttribute("style")}
    v7.destroy()
  }
  return out
}
