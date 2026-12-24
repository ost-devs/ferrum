// Page probe of the S4 matcher run (docs/parity/ferrum-view/cards/spec-auditor.md "decoration matcher"): the branch of
// specialCharConfig.combine where the browser has no CSS tab-size (mirrors/cm6/view/src/special-chars.ts:58-64, :74-75,
// :121), which Ferrum does not take (view.cm6.187.d1, Q12) and no op reaches: the page's Chromium has tab-size, so the
// probe hides `tabSize` from CSSStyleDeclaration.prototype before cm6 loads (probe-s4-tabsize-pre.ts, imported first:
// the first call of supportsTabSize is Facet.define's combine([]) at module load, and its answer is cached). Cases: `noTabSize` (default config on "a\tb\u0001"), `noTabSizeFlags` (a specialChars
// with flags "y" and a source valid only without the u flag), `noTabSizeAdd` (addSpecialChars after the rebuild).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/decoration/probe-s4-tabsize.ts
import "./probe-s4-tabsize-pre"
import {EditorView, DecorationSet, highlightSpecialChars, ViewPlugin} from "@codemirror/view"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const pluginOf = (ext: any): ViewPlugin<any> => Array.isArray(ext) ? ext.find((e: any) => e instanceof ViewPlugin) : ext
const list = (s: DecorationSet) => { const r: any[] = []; for (let c = s.iter(); c.value; c.next()) r.push([c.from, c.to, c.value.widget.constructor.name, c.value.widget.code ?? c.value.widget.width]); return r }
const run = (doc: string, config: any) => {
  const sc = highlightSpecialChars(config), p = pluginOf(sc)
  try {
    const v = new EditorView({doc, extensions: [sc], parent: parent()}); clock().advance(100)
    const inst: any = v.plugin(p)
    const d = inst.decorator
    const r = {source: d.regexp.source, flags: d.regexp.flags, boundary: d.boundary === undefined ? "undefined" : String(d.boundary), deco: list(inst.decorations)}
    v.destroy()
    return r
  } catch (e: any) { return {error: e.constructor.name, message: e.message} }
}

;(globalThis as any).__probe = () => {
  return {
    bodyStyleTabSize: String((document.body.style as any).tabSize),
    noTabSize: run("a\tb\u0001", {}),
    noTabSizeFlags: run("a-b\u0001", {specialChars: /\-/y}),
    noTabSizeAdd: run("a\tb\u0001x", {addSpecialChars: /x/}),
  }
}
