// Page probe of the extension chunk's (a) run, edge cases: keyName's Shift+Cmd rule on mac, a plugin that reads itself
// through EditorView.plugin in its create or update function, a plugin value without update, a plugin that crashes in
// create when added by reconfiguration. Run with tools/cm6/page_probe.ts, on mac and on linux:
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/extension/probe-page-extra.ts mac|linux
import {EditorView, ViewPlugin, keymap, runScopeHandlers} from "@codemirror/view"
import {Compartment} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const mount = (extensions: any, doc = "") => { const v = new EditorView({doc, extensions, parent: parent()}); clock().advance(100); return v }
const cap = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {error: e.constructor.name, message: String(e.message).slice(0, 80)} } }

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {platform: navigator.platform}
  // keyName: on mac, Shift+Cmd without Ctrl or Alt ignores `key` and takes the shift table's name for keyCode
  {
    let calls: string[] = []
    const c = (l: string) => () => { calls.push(l); return false }
    const v = mount([keymap.of([{key: "Meta-a", run: c("Meta-a")}, {key: "Meta-A", run: c("Meta-A")}, {key: "Shift-Meta-a", run: c("Shift-Meta-a")},
                                {key: "Shift-Meta-A", run: c("Shift-Meta-A")}, {key: "Shift-Meta-2", run: c("Shift-Meta-2")}, {key: "Meta-@", run: c("Meta-@")}])])
    const ev = (key: string, keyCode: number, mods: string) => ({key, keyCode, altKey: mods.includes("a"), ctrlKey: mods.includes("c"), metaKey: mods.includes("m"), shiftKey: mods.includes("s"), stopPropagation() {}})
    const press = (e: any) => { calls = []; const h = runScopeHandlers(v, e, "editor"); return {handled: h, calls} }
    out.macShiftCmd = {"a meta shift": press(ev("a", 65, "ms")), "2 meta shift": press(ev("2", 50, "ms")), "a meta shift alt": press(ev("a", 65, "msa"))}
    v.destroy()
  }
  // a plugin reading itself in its own create function
  {
    const errs: any[] = []
    let creates = 0
    const self: any = ViewPlugin.define(view => { creates++; if (creates > 3) return {n: creates}; const inner = view.plugin(self); return {n: creates, inner: inner && (inner as any).n} })
    const r = cap(() => { const v = mount([EditorView.exceptionSink.of(e => errs.push(String(e?.message).slice(0, 60))), self]); const val = v.plugin(self); v.destroy(); return val })
    out.selfInCreate = {r, creates, errs}
  }
  // a plugin reading itself in its update, and a plugin value without update
  {
    const log: string[] = []
    const self: any = ViewPlugin.define(view => ({ update() { log.push("update"); log.push("self is value: " + (view.plugin(self) === this)) } }))
    const plain = ViewPlugin.define(() => ({}))
    const v = mount([self, plain])
    log.length = 0
    v.dispatch({changes: {from: 0, insert: "x"}})
    out.selfInUpdate = {log, plain: v.plugin(plain) !== null}
    v.destroy()
  }
  // a plugin added by reconfiguration that crashes in create; the update it was added in
  {
    const errs: any[] = [], log: string[] = []
    const comp = new Compartment
    const bad = ViewPlugin.define(() => { log.push("bad create"); throw new Error("late crash") })
    const late = ViewPlugin.define(() => { log.push("late create"); return { update() { log.push("late update") } } })
    const v = mount([EditorView.exceptionSink.of(e => errs.push(e.message)), comp.of([])])
    v.dispatch({effects: comp.reconfigure([bad, late])})
    log.push("--- next")
    v.dispatch({changes: {from: 0, insert: "x"}})
    out.lateCrash = {log, errs, bad: v.plugin(bad), late: v.plugin(late) !== null}
    v.destroy()
  }
  return out
}
