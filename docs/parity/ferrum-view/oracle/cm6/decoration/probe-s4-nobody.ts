// Page probe of the S4 matcher run (docs/parity/ferrum-view/cards/spec-auditor.md "decoration matcher"):
// supportsTabSize while there is no document.body (mirrors/cm6/view/src/special-chars.ts:59, :63), a page state no op
// sets. The probe hides document.body while cm6 loads (probe-s4-nobody-pre.ts, imported first: the first call of
// supportsTabSize is Facet.define's combine([]) for the facet's default, at module load); with the body still hidden it
// builds a state with highlightSpecialChars() and reads the combined config (`stateWithoutBody`), then restores the
// body and builds another state (`stateWithBody`) and a view (`view`). Case `noBody`. Ferrum takes the tab-size branch
// (view.cm6.187.d1, Q12).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/decoration/probe-s4-nobody.ts
import "./probe-s4-nobody-pre"
import {EditorView, DecorationSet, highlightSpecialChars, ViewPlugin} from "@codemirror/view"
import {EditorState} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const pluginOf = (ext: any): ViewPlugin<any> => Array.isArray(ext) ? ext.find((e: any) => e instanceof ViewPlugin) : ext
const list = (s: DecorationSet) => { const r: any[] = []; for (let c = s.iter(); c.value; c.next()) r.push([c.from, c.to, c.value.widget.constructor.name]); return r }
const view = () => {
  const sc = highlightSpecialChars(), p = pluginOf(sc)
  const v = new EditorView({doc: "a\tb", extensions: [sc], parent: parent()}); clock().advance(100)
  const inst: any = v.plugin(p)
  const r = {source: inst.decorator.regexp.source.slice(0, 4), boundary: inst.decorator.boundary === undefined ? "undefined" : String(inst.decorator.boundary), deco: list(inst.decorations)}
  v.destroy()
  return r
}

;(globalThis as any).__probe = () => {
  const conf = () => { const sc: any = highlightSpecialChars(); const c = EditorState.create({extensions: sc}).facet(sc[0].facet); return {replaceTabs: c.replaceTabs, source: c.specialChars.source.slice(0, 4)} }
  const stateWithoutBody = conf()
  delete (document as any).body
  return {noBody: {stateWithoutBody, stateWithBody: conf(), view: view()}}
}
