// Page probe of the gutter chunk's S2 (a) run (docs/parity/ferrum-view/cards/spec-auditor.md "gutter (a)"): panels
// (mirrors/cm6/view/src/panel.ts: showPanel, panelPlugin, PanelGroup, getPanel, panels) with client panels that log
// their hooks, in the browser runner's page (linux, the editor at the page's top left, 600 by 400).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/gutter/probe-page-panel.ts
import {EditorView, showPanel, getPanel, panels, Panel, ViewUpdate} from "@codemirror/view"
import {EditorState, Compartment, StateEffect, StateField} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const mount = (extensions: any[] = [], doc = "a\nb") => { const v = new EditorView({doc, extensions, parent: parent()}); clock().advance(100); return v }

let log: any[] = []
// A panel constructor named `name`; `top` its side; hooks log their calls with the panel's DOM state.
const ctors: Record<string, any> = {}
function ctor(name: string, top?: boolean | (() => boolean), opts: {noHooks?: boolean} = {}) {
  if (ctors[name]) return ctors[name]
  const f = (view: EditorView): Panel => {
    const dom = document.createElement("div")
    dom.textContent = name
    dom.dataset.p = name
    log.push(["create", name])
    const p: any = {dom}
    Object.defineProperty(p, "top", {get: () => typeof top == "function" ? top() : top, enumerable: true})
    if (!opts.noHooks) {
      p.mount = () => log.push(["mount", name, dom.isConnected, dom.className, (dom.parentNode as HTMLElement)?.className])
      p.update = (u: ViewUpdate) => log.push(["update", name, u.docChanged, dom.isConnected])
      p.destroy = () => log.push(["destroy", name, dom.isConnected])
    }
    return p
  }
  return ctors[name] = f
}
const layout = (root: Element) => Array.from(root.children).map(c => [c.className, Array.from(c.children).map(p => (p as HTMLElement).dataset.p ?? p.className)])
const panelsOf = (v: EditorView) => Array.from(v.dom.querySelectorAll(".cm-panels")).map(g => [g.className, Array.from(g.children).map(p => [(p as HTMLElement).dataset.p, p.className])])
const margins = (v: EditorView) => v.state.facet(EditorView.coveredMargins).map(f => { const m = f(v); return m ? {...m, elt: (m.elt as HTMLElement).className} : m })
const setPanels = StateEffect.define<any[]>()
const panelField = StateField.define<any[]>({create: () => [], update: (v, tr) => { for (const e of tr.effects) if (e.is(setPanels)) v = e.value; return v },
  provide: f => showPanel.computeN([f], s => s.field(f))})

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // P.struct: two top, one bottom, a null; the editor's children, the order, the class, the mount order
  {
    log = []
    const v = mount([showPanel.of(ctor("T1", true)), showPanel.of(null), showPanel.of(ctor("B1")), showPanel.of(ctor("T2", true))])
    out["P.struct"] = {log: [...log], editorKids: layout(v.dom).map(x => x[0]), panels: panelsOf(v), margins: margins(v),
      rects: Array.from(v.dom.querySelectorAll(".cm-panels")).map(g => { const r = g.getBoundingClientRect(); return [g.className, r.top, r.bottom] }),
      getPanel: [getPanel(v, ctor("T1"))?.dom.dataset.p ?? null, getPanel(v, ctor("B1"))?.dom.dataset.p ?? null, getPanel(v, ctor("never"))]}
    log = []
    v.dispatch({changes: {from: 0, insert: "x"}})
    out["P.struct"].sameInputUpdate = [...log]
    log = []
    v.destroy()
    out["P.struct"].destroyLog = [...log]
  }

  // P.getPanel without the panel plugin
  {
    const v = mount([])
    out["P.getPanel.noPlugin"] = getPanel(v, ctor("T1"))
    v.destroy()
  }

  // P.change: the showPanel value changes: kept, new and removed panels, and their order
  {
    log = []
    const errs: string[] = []
    const v = mount([panelField, EditorView.exceptionSink.of(e => errs.push(String(e) + " | " + String((e as Error).stack).split("\n")[1]?.trim()))])
    v.dispatch({effects: setPanels.of([ctor("T1", true), ctor("B1"), ctor("B2")])})
    out["P.change"] = {open: {log: [...log], panels: panelsOf(v)}}
    log = []
    v.dispatch({effects: setPanels.of([ctor("B2"), ctor("B3"), ctor("B1")])})
    out["P.change"].reorder = {log: [...log], panels: panelsOf(v), editorKids: layout(v.dom).map(x => x[0])}
    log = []
    v.dispatch({effects: setPanels.of([])})
    out["P.change"].none = {log: [...log], panels: panelsOf(v), editorKids: layout(v.dom).map(x => x[0]), margins: margins(v)}
    // the same constructor twice in the value
    log = []
    v.dispatch({effects: setPanels.of([ctor("B1"), ctor("B1")])})
    out["P.change"].twice = {log: [...log], panels: panelsOf(v)}
    log = []
    v.dispatch({changes: {from: 0, insert: "y"}})
    out["P.change"].twiceNextUpdate = {log: [...log], panels: panelsOf(v), errs: [...errs]}
    v.destroy()
  }

  // P.stale: the plugin compares the showPanel value with the one it was constructed with (panel.ts:64, :91); a
  // stray child put in the bottom group before an update is removed only when the update takes the changed branch
  // (PanelGroup.syncDOM runs there alone)
  {
    const stray = (v: EditorView) => { const g = v.dom.querySelector(".cm-panels-bottom"); if (!g) return () => "no group"; const e = document.createElement("i"); g.appendChild(e); return () => e.isConnected ? "kept" : "removed" }
    log = []
    const v = mount([panelField])
    v.dispatch({effects: setPanels.of([ctor("B1")])})
    log = []
    let chk = stray(v)
    v.dispatch({selection: {anchor: 1}})
    out["P.stale"] = {afterChange: {log: [...log], stray: chk()}}
    v.dispatch({effects: setPanels.of([])})
    v.dispatch({effects: setPanels.of([ctor("B1")])})
    log = []
    chk = stray(v)
    v.dispatch({selection: {anchor: 0}})
    out["P.stale"].againLater = {log: [...log], stray: chk()}
    v.destroy()
    // static values: never changed since construction
    log = []
    const comp = new Compartment
    const v2 = mount([comp.of([]), showPanel.of(ctor("B1"))])
    log = []
    chk = stray(v2)
    v2.dispatch({selection: {anchor: 1}})
    out["P.stale"].staticUpdate = {log: [...log], stray: chk()}
    log = []
    v2.dispatch({effects: comp.reconfigure(showPanel.of(ctor("T1", true)))})
    out["P.stale"].reconfAdds = {log: [...log], panels: panelsOf(v2)}
    log = []
    v2.dispatch({effects: comp.reconfigure([])})
    out["P.stale"].reconfBack = {log: [...log], panels: panelsOf(v2)}
    log = []
    chk = stray(v2)
    v2.dispatch({selection: {anchor: 0}})
    out["P.stale"].afterBack = {log: [...log], panels: panelsOf(v2), stray: chk()}
    v2.destroy()
  }

  // P.top: a panel whose `top` changes; seen only when the showPanel value changes
  {
    log = []
    let side = false
    const v = mount([panelField])
    v.dispatch({effects: setPanels.of([ctor("S", () => side)])})
    side = true
    log = []
    v.dispatch({changes: {from: 0, insert: "x"}})
    out["P.top"] = {sameValue: {log: [...log], panels: panelsOf(v)}}
    log = []
    v.dispatch({effects: setPanels.of([ctor("S"), ctor("B1")])})
    out["P.top"].valueChanged = {log: [...log], panels: panelsOf(v)}
    log = []
    v.destroy()
    out["P.top"].destroyLog = [...log]
  }

  // P.container: panels({topContainer, bottomContainer}); theme classes; coveredMargins; a change of container (Q21)
  {
    log = []
    const outerTop = document.createElement("div"); outerTop.className = "outer-top"; document.body.appendChild(outerTop)
    const outerBot = document.createElement("div"); outerBot.className = "outer-bot own"; document.body.appendChild(outerBot)
    const conf = new Compartment, theme = new Compartment
    const v = mount([conf.of(panels({topContainer: outerTop, bottomContainer: outerBot})), theme.of([]), panelField])
    v.dispatch({effects: setPanels.of([ctor("T1", true), ctor("B1")])})
    out["P.container"] = {open: {log: [...log], top: outerTop.className, bot: outerBot.className, topKids: layout(outerTop), botKids: layout(outerBot),
      editorKids: layout(v.dom).map(x => x[0]), margins: margins(v), themeClasses: v.themeClasses}}
    log = []
    v.dispatch({effects: theme.reconfigure(EditorView.theme({".x": {color: "red"}}))})
    out["P.container"].themed = {log: [...log], top: outerTop.className, bot: outerBot.className, themeClasses: v.themeClasses}
    log = []
    v.dispatch({effects: conf.reconfigure([])})
    out["P.container"].moved = {log: [...log], top: outerTop.className, bot: outerBot.className, topKids: layout(outerTop), botKids: layout(outerBot), panels: panelsOf(v), margins: margins(v)}
    log = []
    v.dispatch({changes: {from: 0, insert: "x"}})
    out["P.container"].nextUpdate = {log: [...log], panels: panelsOf(v)}
    log = []
    v.dispatch({effects: setPanels.of([ctor("T1", true), ctor("B1")])})
    out["P.container"].sameCtorsNewArray = {log: [...log], panels: panelsOf(v), margins: margins(v)}
    log = []
    v.destroy()
    out["P.container"].destroyLog = [...log]
    out["P.container"].afterDestroy = {top: outerTop.className, bot: outerBot.className, topKids: layout(outerTop), botKids: layout(outerBot)}
    outerTop.remove(); outerBot.remove()
  }

  // P.container.static: a container change while the showPanel value is still the one the plugin was built with
  {
    log = []
    const outerBot = document.createElement("div"); outerBot.className = "outer-bot"; document.body.appendChild(outerBot)
    const conf = new Compartment
    const v = mount([conf.of(panels({bottomContainer: outerBot})), showPanel.of(ctor("B1"))])
    out["P.container.static"] = {open: {log: [...log], botKids: layout(outerBot), panels: panelsOf(v)}}
    log = []
    v.dispatch({effects: conf.reconfigure([])})
    out["P.container.static"].moved = {log: [...log], botKids: layout(outerBot), panels: panelsOf(v), margins: margins(v), getPanel: getPanel(v, ctor("B1"))?.dom.dataset.p ?? null}
    log = []
    v.dispatch({changes: {from: 0, insert: "x"}})
    out["P.container.static"].nextUpdate = {log: [...log], panels: panelsOf(v)}
    log = []
    v.destroy()
    out["P.container.static"].destroyLog = [...log]
    outerBot.remove()
  }

  // P.combine: the first truthy container in facet order
  {
    const a = document.createElement("div"); a.className = "a"; const b = document.createElement("div"); b.className = "b"
    document.body.appendChild(a); document.body.appendChild(b)
    const v = mount([panels(), panels({bottomContainer: undefined}), panels({topContainer: a}), panels({topContainer: b, bottomContainer: b}), showPanel.of(ctor("T1", true)), showPanel.of(ctor("B1"))])
    out["P.combine"] = {a: layout(a), b: layout(b), panelsExt: [panels().length ?? null, (panels({}) as any[]).length]}
    v.destroy(); a.remove(); b.remove()
  }

  // P.foreign: an element inside a group that no panel owns is removed at the next sync
  {
    log = []
    const v = mount([panelField])
    v.dispatch({effects: setPanels.of([ctor("B1"), ctor("B2")])})
    const g = v.dom.querySelector(".cm-panels-bottom")!
    const stray = document.createElement("span"); stray.className = "stray"; g.insertBefore(stray, g.firstChild)
    v.dispatch({effects: setPanels.of([ctor("B2"), ctor("B1")])})
    out["P.foreign"] = {kids: Array.from(g.children).map(c => (c as HTMLElement).dataset.p ?? c.className), strayConnected: stray.isConnected}
    v.destroy()
  }

  // P.noHooks: a panel without mount/update/destroy
  {
    const v = mount([panelField])
    v.dispatch({effects: setPanels.of([ctor("N", false, {noHooks: true})])})
    v.dispatch({changes: {from: 0, insert: "x"}})
    v.dispatch({effects: setPanels.of([])})
    out["P.noHooks"] = {panels: panelsOf(v), ok: true}
    v.destroy()
  }

  // P.throw: a constructor that throws, at creation and at an update
  {
    const errs: any[] = []
    const sink = EditorView.exceptionSink.of(e => errs.push(String(e)))
    const bad = (view: EditorView): Panel => { throw new Error("bad panel") }
    log = []
    const v = mount([sink, panelField])
    v.dispatch({effects: setPanels.of([ctor("B1")])})
    log = []
    v.dispatch({effects: setPanels.of([ctor("B1"), bad])})
    out["P.throw.update"] = {errs: [...errs], log: [...log], panels: panelsOf(v), plugin: getPanel(v, ctor("B1")) ? "alive" : "gone"}
    log = []
    v.dispatch({effects: setPanels.of([ctor("B2")])})
    out["P.throw.after"] = {log: [...log], panels: panelsOf(v)}
    v.destroy()
    errs.length = 0
    const v2 = mount([sink, showPanel.of(ctor("B1")), showPanel.of(bad)])
    out["P.throw.create"] = {errs: [...errs], panels: panelsOf(v2)}
    v2.destroy()
  }

  return out
}
