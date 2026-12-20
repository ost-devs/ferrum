// Page probe of the extension chunk's (a) run: ViewPlugin (define, fromClass, of, extension, the spec's provide and
// decorations), PluginInstance (create, update, destroy, deactivate, the eager update of EditorView.plugin), the
// viewPlugin facet's combine, ViewUpdate (fields, flags and getters), logException, MeasureRequest (read, write,
// key) and getCoveredMargins, on real views. Run with tools/cm6/page_probe.ts (linux):
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/extension/probe-page-plugin.ts
import {EditorView, ViewPlugin, ViewUpdate, Decoration, logException} from "@codemirror/view"
import {EditorState, Compartment, Prec, EditorSelection, StateEffect} from "@codemirror/state"
// not exported by the package: the same module files the package loads
import {viewPlugin, getCoveredMargins} from "../../../../../../.harness/view/cm6/view/src/extension"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const mount = (extensions: any, doc = "") => { const v = new EditorView({doc, extensions, parent: parent()}); clock().advance(100); return v }
const cap = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {error: e.constructor.name, message: e.message} } }
let log: string[] = []
let sunk: any[] = []
const sink = EditorView.exceptionSink.of(e => { sunk.push(e && e.message) })
const upd = (u: ViewUpdate) => ({flags: (u as any).flags, docChanged: u.docChanged, selectionSet: u.selectionSet, viewportChanged: u.viewportChanged,
  viewportMoved: u.viewportMoved, heightChanged: u.heightChanged, geometryChanged: u.geometryChanged, focusChanged: u.focusChanged,
  transactions: u.transactions.length, empty: (u as any).empty, sameState: u.state == u.view.state, startIsOld: u.startState != u.state})

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // --- creation order, arguments, the eager creation and update through view.plugin
  {
    log = []
    let bRef: any = null
    const a = ViewPlugin.define((view, arg) => { log.push("create a arg=" + String(arg)); log.push("a sees b: " + JSON.stringify(view.plugin(bRef))); return {
      update(u: ViewUpdate) { log.push("update a"); log.push("a reads b: " + (view.plugin(bRef) as any)?.n) } } })
    const b = bRef = ViewPlugin.define(view => { log.push("create b"); let n = 0; return {
      get n() { return n }, update(u: ViewUpdate) { n++; log.push("update b") } } })
    const v = mount([a, b])
    log.push("--- dispatch")
    v.dispatch({changes: {from: 0, insert: "x"}})
    log.push("--- plugin(b) idle: " + (v.plugin(b) as any).n)
    const other = ViewPlugin.define(() => ({}))
    out.order = {log, unknown: v.plugin(other), valueIdentity: v.plugin(a) === v.plugin(a)}
    v.destroy()
  }
  // --- arguments: of, precedence, duplicates, extension
  {
    log = []
    const p = ViewPlugin.define((view, arg: number) => { log.push("create arg=" + arg); return {arg} })
    const q = ViewPlugin.fromClass(class { constructor(readonly view: EditorView, readonly arg: any) { log.push("class arg=" + String(arg)) } })
    const v1 = mount([p.of(1), p.of(2)]), v2 = mount([p.of(1), Prec.high(p.of(2))]), v3 = mount([q, q])
    const ext = p.of(5), e1 = p.of(5)
    out.args = {
      first: (v1.plugin(p) as any).arg, highWins: (v2.plugin(p) as any).arg, log,
      facetV1: v1.state.facet(viewPlugin).map((s: any) => s.arg), facetV3: v3.state.facet(viewPlugin).length,
      ofNewEachCall: ext !== e1, extensionStable: (q as any).extension === (q as any).extension,
      extensionIsArray: Array.isArray((q as any).extension), extensionLength: (q as any).extension.length,
      ofLength: (ext as any).length,
      argPlugin: {extension: (p as any).extension === null ? "null" : typeof (p as any).extension},
    }
    for (const v of [v1, v2, v3]) v.destroy()
  }
  // --- reconfiguration: the same extension value keeps the instance, a new of() value replaces it
  {
    log = []
    const comp = new Compartment
    let k = 0
    const p = ViewPlugin.define((view, arg: any) => { const id = ++k; log.push("create " + id + " arg=" + String(arg)); return {
      update() { log.push("update " + id) }, destroy() { log.push("destroy " + id) } } })
    const kept = p.of("kept")
    const v = mount([comp.of(kept)])
    v.dispatch({effects: comp.reconfigure(kept)}); log.push("--- same value")
    v.dispatch({effects: comp.reconfigure(p.of("kept"))}); log.push("--- new of() with an equal argument")
    v.dispatch({effects: comp.reconfigure([])}); log.push("--- removed")
    v.dispatch({effects: comp.reconfigure(p.of("back"))}); log.push("--- added back")
    v.setState(v.state); log.push("--- setState")
    v.destroy(); log.push("--- destroy")
    out.reconfigure = log
  }
  // --- provide and decorations of the spec
  {
    log = []
    let provided: any = null
    const mark = Decoration.mark({class: "m"})
    const p = ViewPlugin.define(() => ({deco: Decoration.set([mark.range(0, 1)])}), {
      provide: plugin => { log.push("provide called, same plugin later: pending"); provided = plugin; return EditorView.editorAttributes.of({"data-provided": "yes"}) },
      decorations: v => v.deco })
    log.push("after define, provided === p: " + (provided === p))
    const base = EditorState.create({}).facet(EditorView.decorations).length
    const v = mount([p], "abc")
    const decoFns = v.state.facet(EditorView.decorations)
    const listed = (s: any) => { const r: any[] = []; for (let c = s.iter(); c.value; c.next()) r.push([c.from, c.to, c.value.spec.class]); return r }
    out.spec = {log, provideCalls: log.filter(l => l.startsWith("provide")).length, attr: v.dom.getAttribute("data-provided"),
      decorationsAdded: decoFns.length - base, isFunction: typeof decoFns[decoFns.length - 1],
      fromFunction: listed((decoFns[decoFns.length - 1] as any)(v))}
    // a crashed plugin's decorations function gives Decoration.none
    const bad = ViewPlugin.define(() => { throw new Error("create crash") }, {decorations: () => Decoration.set([mark.range(0, 1)])})
    sunk = []
    const w = mount([sink, bad], "abc")
    const fns = w.state.facet(EditorView.decorations)
    out.spec.crashedDeco = {sameAsNone: (fns[fns.length - 1] as any)(w) === Decoration.none, sunk: sunk.slice(), plugin: w.plugin(bad)}
    v.destroy(); w.destroy()
  }
  // --- crashes: create, update (with destroy throwing too), destroy
  {
    sunk = []; log = []
    let updates = 0
    const c1 = ViewPlugin.define(() => { log.push("c1 create"); throw new Error("create crash") }, {})
    const c2 = ViewPlugin.define(() => ({ update() { updates++; log.push("c2 update"); throw new Error("update crash") },
      destroy() { log.push("c2 destroy"); throw new Error("destroy in update crash") } }))
    const c3 = ViewPlugin.define(() => ({ destroy() { log.push("c3 destroy"); throw new Error("destroy crash") } }))
    const ok = ViewPlugin.define(() => ({ update() { log.push("ok update") } }))
    const v = mount([sink, c1, c2, c3, ok])
    log.push("--- tr 1"); v.dispatch({changes: {from: 0, insert: "a"}})
    log.push("--- tr 2"); v.dispatch({changes: {from: 0, insert: "b"}})
    const plugins = {c1: v.plugin(c1), c2: v.plugin(c2), c3: v.plugin(c3) !== null, ok: v.plugin(ok) !== null}
    log.push("--- destroy"); v.destroy()
    out.crash = {log, sunk, updates, plugins}
    // without a sink: window.onerror receives the context
    const seen: any[] = []
    const prevErr = window.onerror, prevCon = console.error
    window.onerror = (msg, src, line, col, err) => { seen.push({msg, src, line: line === undefined ? "undefined" : line, col: col === undefined ? "undefined" : col, err: (err as any)?.message}); return true }
    const w = mount([c1])
    w.destroy()
    window.onerror = prevErr; console.error = prevCon
    out.crash.onerror = seen
  }
  // --- logException's three targets
  {
    const st0 = EditorState.create({})
    const st2 = EditorState.create({extensions: [EditorView.exceptionSink.of(e => { got.push("first:" + e.message) }), EditorView.exceptionSink.of(e => { got.push("second:" + e.message) })]})
    const got: any[] = []
    logException(st2, new Error("E1"), "ctx")
    const con: any[] = []
    const prevErr = window.onerror, prevCon = console.error
    console.error = (...args: any[]) => { con.push(args.map(a => a instanceof Error ? "Error(" + a.message + ")" : a)) }
    window.onerror = (...args: any[]) => { con.push(["onerror", ...args.map(a => a === undefined ? "undefined" : a instanceof Error ? "Error(" + a.message + ")" : a)]); return true }
    logException(st0, new Error("E2"), "ctx2")
    window.onerror = () => false
    logException(st0, new Error("E3"), "ctx3")
    logException(st0, new Error("E4"))
    logException(st0, new Error("E4b"), "")
    window.onerror = null
    logException(st0, new Error("E5"), "ctx5")
    logException(st0, "a string")
    window.onerror = (() => 0) as any
    logException(st0, 42, "num")
    window.onerror = prevErr; console.error = prevCon
    out.logException = {sinks: got, console: con}
  }
  // --- docViewUpdate
  {
    log = []; sunk = []
    const p = ViewPlugin.define(() => ({ docViewUpdate(view: EditorView) { log.push("docViewUpdate " + view.state.doc.length) } }))
    const bad = ViewPlugin.define(() => ({ docViewUpdate() { throw new Error("dvu crash") } }))
    const v = mount([sink, p, bad])
    log.push("--- constructed")
    v.dispatch({changes: {from: 0, insert: "abc"}})
    log.push("--- selection only")
    v.dispatch({selection: {anchor: 1}})
    log.push("--- end")
    out.docViewUpdate = {log, sunk, stillThere: v.plugin(bad) !== null}
    v.destroy()
    // context reaches window.onerror
    const seen: any[] = []
    const prevErr = window.onerror
    window.onerror = (msg, src) => { seen.push([msg, src]); return true }
    const w = mount([bad]); w.dispatch({changes: {from: 0, insert: "x"}}); w.destroy()
    window.onerror = prevErr
    out.docViewUpdate.context = seen
  }
  // --- ViewUpdate fields and getters
  {
    const recs: any[] = []
    let lastUpdate: ViewUpdate | null = null
    const rec = ViewPlugin.define(() => ({ update(u: ViewUpdate) { lastUpdate = u; recs.push(upd(u)) } }))
    const listener = EditorView.updateListener.of(u => { recs.push({listener: true, ...upd(u)}) })
    const v = mount([rec, listener], "hello\nworld")
    const step = (label: string, f: () => void) => { recs.length = 0; f(); return [label, recs.slice()] }
    const steps: any[] = []
    steps.push(step("doc change", () => v.dispatch({changes: {from: 0, insert: "X"}})))
    const lu: any = lastUpdate
    const fields = {changes: lu.changes.toJSON(), changedRanges: lu.changedRanges.map((r: any) => [r.fromA, r.toA, r.fromB, r.toB]),
      startDoc: lu.startState.doc.toString(), doc: lu.state.doc.toString(), viewIs: lu.view === v}
    steps.push(step("selection set to the same place", () => v.dispatch({selection: v.state.selection})))
    steps.push(step("empty transaction", () => v.dispatch({})))
    steps.push(step("insert of nothing", () => v.dispatch({changes: {from: 1, insert: ""}})))
    steps.push(step("replace a with a", () => v.dispatch({changes: {from: 1, to: 2, insert: v.state.sliceDoc(1, 2)}})))
    steps.push(step("effect only", () => v.dispatch({effects: StateEffect.define<number>().of(1)})))
    // two transactions in one update
    let two: any = null
    steps.push(step("two transactions", () => {
      const t1 = v.state.update({changes: {from: 0, to: 1, insert: "ab"}})
      const t2 = t1.state.update({changes: {from: 5, insert: "--"}, selection: {anchor: 0}})
      v.update([t1, t2])
      const u: any = lastUpdate
      two = {changes: u.changes.toJSON(), changedRanges: u.changedRanges.map((r: any) => [r.fromA, r.toA, r.fromB, r.toB]), transactions: u.transactions.length}
    }))
    steps.push(step("view.update([])", () => v.update([])))
    steps.push(step("focus", () => { v.focus(); clock().advance(100) }))
    steps.push(step("blur", () => { v.contentDOM.blur(); clock().advance(100) }))
    steps.push(step("measure with nothing changed", () => { v.requestMeasure(); clock().advance(100) }))
    steps.push(step("editor width change", () => { v.dom.style.width = "300px"; v.requestMeasure(); clock().advance(100) }))
    v.destroy()
    // a tall document in a scrolling editor: scrolling and heights
    const w = mount([rec, listener, EditorView.theme({"&": {height: "200px"}, ".cm-scroller": {overflow: "auto"}})], "line\n".repeat(2000))
    steps.push(step("scroll to 20000", () => { w.scrollDOM.scrollTop = 20000; w.scrollDOM.dispatchEvent(new Event("scroll")); clock().advance(100) }))
    steps.push(step("insert at the start of a tall doc", () => { w.dispatch({changes: {from: 0, insert: "new\n"}}); clock().advance(100) }))
    steps.push(step("bigger font in the viewport", () => { w.contentDOM.style.fontSize = "30px"; w.requestMeasure(); clock().advance(100) }))
    w.destroy()
    out.viewUpdate = {fields, two, steps}
  }
  // --- MeasureRequest: read, write, key, the same object twice, a throwing read or write
  {
    log = []; sunk = []
    const v = mount([sink])
    const r1 = {read: () => { log.push("r1 read"); return 1 }, write: (m: any, view: any) => { log.push("r1 write " + m + " " + (view === v)) }}
    const k1 = {key: "k", read: () => { log.push("k1 read"); return "a" }, write: (m: any) => { log.push("k1 write " + m) }}
    const k2 = {key: "k", read: () => { log.push("k2 read"); return "b" }, write: (m: any) => { log.push("k2 write " + m) }}
    const kobj = {}
    const o1 = {key: kobj, read: () => { log.push("o1 read") }}
    const o2 = {key: {}, read: () => { log.push("o2 read (other key object)") }}
    const o3 = {key: kobj, read: () => { log.push("o3 read (same key object)") }}
    const bad = {read: () => { log.push("bad read"); throw new Error("read crash") }, write: () => { log.push("bad write (must not run)") }}
    const badW = {read: () => { log.push("badW read"); return 0 }, write: () => { throw new Error("write crash") }}
    const noWrite = {read: () => { log.push("noWrite read"); return 0 }}
    const nullKey = {key: null, read: () => { log.push("nullKey read") }}, nullKey2 = {key: null, read: () => { log.push("nullKey2 read") }}
    const num0 = {key: 0, read: () => { log.push("key 0 read") }}, num0b = {key: 0, read: () => { log.push("key 0 second read") }}
    const order = [r1, k1, bad, r1, k2, o1, o2, o3, badW, noWrite, nullKey, nullKey2, num0, num0b]
    for (const r of order) v.requestMeasure(r as any)
    log.push("--- frame")
    clock().advance(100)
    log.push("--- end")
    out.measureRequest = {log, sunk}
    v.destroy()
  }
  // --- getCoveredMargins
  {
    const tall = "line\n".repeat(200)
    const cm = (m: any) => EditorView.coveredMargins.of(() => m)
    const sm = (m: any) => EditorView.scrollMargins.of(() => m)
    const elt = document.createElement("span")
    const v = mount([cm({top: 5, elt}), cm(null), sm({top: 10, left: 3}), sm(null), sm({bottom: 7, right: 2}), sm({})])
    const desc = (ms: any[]) => ms.map(m => ({...m, elt: m.elt === v.dom ? "view.dom" : m.elt === elt ? "client elt" : String(m.elt)}))
    const a = {scrollParent: (v as any).viewState.scrollParent ? "set" : null, margins: desc(getCoveredMargins(v))}
    v.destroy()
    const w = mount([EditorView.theme({"&": {height: "200px", width: "300px"}, ".cm-scroller": {overflow: "auto"}}), sm({top: 10, left: 3, bottom: 7, right: 2})], tall)
    parent().style.top = "50px"; parent().style.left = "20px"; w.requestMeasure(); clock().advance(100)
    const r = w.scrollDOM.getBoundingClientRect()
    const b = {scrollParent: (w as any).viewState.scrollParent === w.scrollDOM ? "scrollDOM" : String((w as any).viewState.scrollParent),
      scrollRect: [r.left, r.top, r.right, r.bottom], margins: getCoveredMargins(w).map(m => ({...m, elt: m.elt === w.dom ? "view.dom" : "?"}))}
    parent().style.top = "0px"; parent().style.left = "0px"
    w.destroy()
    out.coveredMargins = {noScrollParent: a, scrollParent: b, window: [innerWidth, innerHeight]}
  }
  return out
}
