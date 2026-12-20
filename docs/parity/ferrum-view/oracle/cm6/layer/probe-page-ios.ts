// Page probe of the layer chunk's S2 (a) run (docs/parity/ferrum-view/cards/spec-auditor.md "layer (a)"): the iOS
// branches of drawSelection (mirrors/cm6/view/src/draw-selection.ts:7, :79, :108, :111-118), with cm6's browser flags
// made to read `ios` by probe-ios-shim.ts (the browser runner has no iOS page: tools/cm6/browser.ts PLATFORMS). The
// rectangles are Chromium's layout; what this probe shows is which markers cm6 builds and with which classes.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/layer/probe-page-ios.ts
import "./probe-ios-shim"
import {EditorView, drawSelection} from "@codemirror/view"
import {EditorSelection, EditorState} from "@codemirror/state"
// the flags cm6 computed, from the same module the bundle holds
import browser from "../../../../../../.harness/view/cm6/view/src/browser"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const r2 = (n: number) => Math.round(n * 1000) / 1000
const layerKids = (v: EditorView, cls: string) => Array.from(v.scrollDOM.querySelector("." + cls)!.children).map(c => {
  const s = (c as HTMLElement).style; return [c.className, r2(parseFloat(s.left)), r2(parseFloat(s.top)), s.width ? r2(parseFloat(s.width)) : null, r2(parseFloat(s.height))] })

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {flags: {ios: browser.ios, safari: browser.safari, mac: browser.mac, webkit: browser.webkit}}
  const run = (sel: EditorSelection, conf: any = {}) => {
    const state = EditorState.create({doc: "abcdef\nghij", selection: sel, extensions: [drawSelection(conf), EditorState.allowMultipleSelections.of(true)]})
    const v = new EditorView({state, parent: parent()}); clock().advance(100)
    const r = {cursor: layerKids(v, "cm-cursorLayer"), selection: layerKids(v, "cm-selectionLayer")}
    v.destroy(); return r
  }
  out["I.cursor"] = run(EditorSelection.single(2))
  out["I.range"] = run(EditorSelection.single(1, 3))
  out["I.rangeBackward"] = run(EditorSelection.single(9, 2))
  out["I.rangeNoHandles"] = run(EditorSelection.single(1, 3), {iosSelectionHandles: false})
  out["I.rangeNoHandlesNoRangeCursor"] = run(EditorSelection.single(1, 3), {iosSelectionHandles: false, drawRangeCursor: false})
  out["I.multi"] = run(EditorSelection.create([EditorSelection.range(1, 3), EditorSelection.range(4, 5), EditorSelection.cursor(8)], 0))
  out["I.multiMainCursor"] = run(EditorSelection.create([EditorSelection.range(1, 3), EditorSelection.cursor(8)], 1))
  return out
}
