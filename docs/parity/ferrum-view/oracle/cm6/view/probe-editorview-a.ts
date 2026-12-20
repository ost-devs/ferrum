// view (a): the values the behaviors of raw/view-behaviors.jsonl state for EditorView's dispatch, update, setState,
// updatePlugins, docViewUpdate, plugin, destroy and the constructor (mirrors/cm6/view/src/editorview.ts:180-418,
// :616-621, :904-915). A page probe (tools/cm6/page_probe.ts header): run from the repository root with
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/view/probe-editorview-a.ts
// Prints one JSON object, one key per labelled case. Internal fields are read through `(view as any)`, as the
// behaviors name them.
import {EditorView, ViewPlugin, ViewUpdate} from "@codemirror/view"
import {EditorState, EditorSelection, Compartment, Prec, Transaction, StateEffect, Annotation} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const cap = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {error: e.constructor.name, message: e.message} } }
const mount = (doc: string, extensions: any[] = [], extra: any = {}) => {
  const v = new EditorView({doc, extensions, parent: parent(), ...extra}); clock().advance(50); return v
}
const st = (t: any) => t && {from: t.range.from, to: t.range.to, anchor: t.range.anchor, head: t.range.head, assoc: t.range.assoc,
  y: t.y, x: t.x, yMargin: t.yMargin, xMargin: t.xMargin, isSnapshot: t.isSnapshot}
const microtasks = () => new Promise(r => Promise.resolve().then(() => Promise.resolve().then(r)))

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // --- dispatch: the argument forms (editorview.ts:240-245)
  {
    const seen: any[] = []
    const v = mount("abc", [EditorView.updateListener.of(u => seen.push({n: u.transactions.length, doc: u.state.doc.toString(),
      docChanged: u.docChanged, sel: u.state.selection.main.head}))])
    const d = v.dispatch
    d({changes: {from: 0, insert: "x"}})
    const tr = v.state.update({changes: {from: 0, insert: "y"}})
    v.dispatch(tr)
    const t1 = v.state.update({changes: {from: 0, insert: "1"}}), t2 = t1.state.update({changes: {from: 0, insert: "2"}})
    v.dispatch([t1, t2])
    v.dispatch({changes: {from: 0, insert: "a"}}, {changes: {from: 0, insert: "b"}}, {selection: {anchor: 1}})
    v.dispatch()
    v.dispatch([])
    out.dispatchForms = {seen, doc: v.state.doc.toString(),
      trIdentity: (() => { let got: any = null; const v2 = mount("q", [EditorView.updateListener.of(u => got = u.transactions[0])])
        const t = v2.state.update({}); v2.dispatch(t); const r = got === t; v2.destroy(); return r })()}
    v.destroy()
  }
  // --- dispatchTransactions / dispatch config (editorview.ts:198-201)
  {
    const calls: any[] = []
    const v = mount("abc", [], {dispatchTransactions: (trs: readonly Transaction[], view: EditorView) => {
      calls.push({n: trs.length, sameView: view === v}) }})
    v.dispatch({changes: {from: 0, insert: "x"}})
    const t1 = v.state.update({changes: {from: 0, insert: "1"}}), t2 = t1.state.update({changes: {from: 0, insert: "2"}})
    v.dispatch([t1, t2])
    out.dispatchTransactionsConfig = {calls, doc: v.state.doc.toString()}
    v.destroy()
    const single: any[] = []
    const w: EditorView = mount("abc", [], {dispatch: (tr: Transaction, view: EditorView) => { single.push({doc: tr.state.doc.toString(), sameView: view === w}); view.update([tr]) }})
    const s1 = w.state.update({changes: {from: 0, insert: "1"}}), s2 = s1.state.update({changes: {from: 0, insert: "2"}})
    w.dispatch([s1, s2])
    out.dispatchConfig = {single, doc: w.state.doc.toString()}
    w.destroy()
    const both: string[] = []
    const z = mount("abc", [], {dispatch: () => both.push("dispatch"), dispatchTransactions: () => both.push("dispatchTransactions")})
    z.dispatch({})
    out.dispatchBoth = both
    z.destroy()
  }
  // --- update: throws (editorview.ts:254-262)
  {
    const errors: string[] = []
    const sink = EditorView.exceptionSink.of(e => errors.push(`${e.constructor.name}: ${e.message}`))
    const v = mount("abc", [sink])
    const t1 = v.state.update({changes: {from: 0, insert: "1"}})
    const stale = v.state.update({changes: {from: 0, insert: "2"}})
    v.dispatch(t1)
    out.updateStale = {r: cap(() => v.dispatch(stale)), doc: v.state.doc.toString()}
    const a = v.state.update({changes: {from: 0, insert: "a"}}), b = v.state.update({changes: {from: 0, insert: "b"}})
    out.updateChainBroken = {r: cap(() => v.update([a, b])), doc: v.state.doc.toString()}
    // a plugin that dispatches, sets state or reads layout during its update
    let mode = ""
    const p = ViewPlugin.define(view => ({update(u: ViewUpdate) {
      if (mode == "dispatch") { mode = ""; view.dispatch({changes: {from: 0, insert: "!"}}) }
      if (mode == "setState") { mode = ""; view.setState(EditorState.create({doc: "new"})) }
      if (mode == "coords") { mode = ""; view.coordsAtPos(0) }
    }}))
    const w = mount("abc", [sink, p])
    mode = "dispatch"; w.dispatch({selection: {anchor: 1}})
    const afterDispatch = {errors: errors.slice(), pluginLive: w.plugin(p) !== null, doc: w.state.doc.toString()}
    errors.length = 0
    const w2 = mount("abc", [sink, p]); mode = "setState"; w2.dispatch({selection: {anchor: 1}})
    const afterSetState = {errors: errors.slice(), pluginLive: w2.plugin(p) !== null, doc: w2.state.doc.toString()}
    errors.length = 0
    const w3 = mount("abc", [sink, p]); mode = "coords"; w3.dispatch({selection: {anchor: 1}})
    const afterCoords = {errors: errors.slice(), pluginLive: w3.plugin(p) !== null}
    errors.length = 0
    out.updateReentrant = {afterDispatch, afterSetState, afterCoords}
    // a listener that dispatches: allowed (updateState is Idle when listeners run, editorview.ts:332, :338)
    const order: string[] = []
    let once = true
    const x = mount("abc", [sink, EditorView.updateListener.of(u => { order.push("L1:" + u.state.doc.toString())
      if (once) { once = false; u.view.dispatch({changes: {from: 0, insert: "z"}}) } }),
      EditorView.updateListener.of(u => order.push("L2:" + u.state.doc.toString()))])
    x.dispatch({changes: {from: 0, insert: "y"}})
    out.listenerDispatches = {order, errors: errors.slice(), doc: x.state.doc.toString()}
    errors.length = 0
    // a listener that throws: reported with context, later listeners still run (editorview.ts:338-341)
    const ran: string[] = []
    const ctx: any[] = []
    const y = mount("abc", [EditorView.updateListener.of(u => { ran.push("L1"); if (u.transactions.length) throw new Error("boom") }),
      EditorView.updateListener.of(() => ran.push("L2"))])
    ran.length = 0
    const oldOnError = window.onerror
    window.onerror = (msg, source) => { ctx.push([String(msg), source]); return true }
    y.dispatch({selection: {anchor: 1}})
    window.onerror = oldOnError
    out.listenerThrows = {ran, ctx}
    const ran2: string[] = []
    const y2 = mount("abc", [sink, EditorView.updateListener.of(u => { ran2.push("L1"); if (u.transactions.length) throw new Error("boom2") }),
      EditorView.updateListener.of(() => ran2.push("L2"))])
    ran2.length = 0
    y2.dispatch({selection: {anchor: 1}})
    out.listenerThrowsSink = {ran: ran2, errors: errors.slice()}
    errors.length = 0
    // the same listener when measure calls it (editorview.ts:523-524): no catch
    const ran3: string[] = []
    const y3 = new EditorView({doc: "abc", parent: parent(), extensions: [sink,
      EditorView.updateListener.of(u => { ran3.push("L1 tr=" + u.transactions.length); if (!u.transactions.length) throw new Error("boom3") }),
      EditorView.updateListener.of(u => ran3.push("L2 tr=" + u.transactions.length))]})
    const frame = cap(() => clock().advance(50))
    const stateAfter = {updateState: (y3 as any).updateState, measureScheduled: (y3 as any).measureScheduled}
    y3.dispatch({changes: {from: 0, insert: "q\nr\ns"}})
    const viaQuery = cap(() => y3.coordsAtPos(0) && "coords")
    const stateAfterQuery = {updateState: (y3 as any).updateState, measureScheduled: (y3 as any).measureScheduled}
    out.listenerThrowsInMeasure = {ran: ran3, frame, stateAfter, viaQuery, stateAfterQuery, errors: errors.slice()}
    errors.length = 0
    y3.destroy()
    for (const e of [v, w, w2, w3, x, y, y2]) e.destroy()
  }
  // --- update and setState after destroy (editorview.ts:264-267, :360-363)
  {
    const log: string[] = []
    const p = ViewPlugin.define(() => ({update() { log.push("plugin update") }, destroy() { log.push("plugin destroy") }}))
    const v = mount("abc", [p, EditorView.updateListener.of(() => log.push("listener"))])
    v.destroy()
    log.push("destroyed")
    v.dispatch({changes: {from: 0, insert: "x"}})
    const afterDispatch = v.state.doc.toString()
    v.setState(EditorState.create({doc: "other"}))
    const stale = EditorState.create({doc: "s"}).update({changes: {from: 0, insert: "t"}})
    out.destroyed = {log, afterDispatch, afterSetState: v.state.doc.toString(), staleThrows: cap(() => v.dispatch(stale)),
      measureScheduled: (v as any).measureScheduled, plugins: (v as any).plugins.length, domAttached: v.dom.isConnected}
  }
  // --- update: scroll targets (editorview.ts:306-321)
  {
    const v = mount("ab")
    const vs = () => (v as any).viewState
    v.dispatch({changes: {from: 0, insert: "xxxxxxxx"}, effects: EditorView.scrollIntoView(9)})
    out.scrollEffectClipOld = {docLength: v.state.doc.length, target: st(vs().scrollTarget)}
    clock().advance(50)
    out.scrollEffectAfterMeasure = st(vs().scrollTarget)
    v.dispatch({effects: EditorView.scrollIntoView(100)})
    out.scrollEffectClip = st(vs().scrollTarget)
    clock().advance(50)
    v.dispatch({selection: {anchor: 2}, scrollIntoView: true})
    out.scrollFlagEmpty = st(vs().scrollTarget)
    clock().advance(50)
    v.dispatch({selection: {anchor: 1, head: 4}, scrollIntoView: true})
    out.scrollFlagForward = st(vs().scrollTarget)
    clock().advance(50)
    v.dispatch({selection: {anchor: 4, head: 1}, scrollIntoView: true})
    out.scrollFlagBackward = st(vs().scrollTarget)
    clock().advance(50)
    v.dispatch({selection: EditorSelection.single(3).main.extend(3, 3) as any, scrollIntoView: true})
    v.dispatch({selection: EditorSelection.create([EditorSelection.cursor(3, 1)]), scrollIntoView: true})
    out.scrollFlagAssoc = st(vs().scrollTarget)
    clock().advance(50)
    v.dispatch({selection: {anchor: 2}, scrollIntoView: true, effects: EditorView.scrollIntoView(5, {y: "start"})})
    out.scrollFlagAndEffect = st(vs().scrollTarget)
    clock().advance(50)
    // a pending target mapped through a later transaction of the same update and of a later update
    const t1 = v.state.update({effects: EditorView.scrollIntoView(4)})
    const t2 = t1.state.update({changes: {from: 0, insert: "123"}})
    v.dispatch([t1, t2])
    out.scrollMappedInUpdate = st(vs().scrollTarget)
    v.dispatch({changes: {from: 0, insert: "45"}})
    out.scrollMappedLaterUpdate = st(vs().scrollTarget)
    clock().advance(50)
    out.scrollAfterFrame = st(vs().scrollTarget)
    v.destroy()
  }
  // --- cursorScrollMargin, read from the start state (editorview.ts:313, :1138-1147)
  {
    const target = (exts: any[], spec: any = {}) => { const v = mount("abcdef", exts)
      v.dispatch({selection: {anchor: 2}, scrollIntoView: true, ...spec}); const t = st((v as any).viewState.scrollTarget)
      const margin = v.state.facet(EditorView.cursorScrollMargin); v.destroy(); return {yMargin: t.yMargin, xMargin: t.xMargin, facet: margin} }
    const comp = new Compartment
    out.cursorScrollMargin = {
      none: target([]),
      number: target([EditorView.cursorScrollMargin.of(12)]),
      object: target([EditorView.cursorScrollMargin.of({x: 3, y: 7})]),
      twoInputs: target([EditorView.cursorScrollMargin.of(20), EditorView.cursorScrollMargin.of({x: 1, y: 2})]),
      twoInputsHighest: target([Prec.highest(EditorView.cursorScrollMargin.of(20)), EditorView.cursorScrollMargin.of(30)]),
      twoInputsLowest: target([Prec.lowest(EditorView.cursorScrollMargin.of(20)), EditorView.cursorScrollMargin.of(30)]),
      fractional: target([EditorView.cursorScrollMargin.of(2.5)]),
      negative: target([EditorView.cursorScrollMargin.of(-4)]),
      reconfiguredInSameTr: target([comp.of(EditorView.cursorScrollMargin.of(9))],
        {effects: comp.reconfigure(EditorView.cursorScrollMargin.of(40))}),
    }
  }
  // --- static scrollIntoView (editorview.ts:920-943)
  {
    const val = (e: StateEffect<any>) => st(e.value)
    out.staticScrollIntoView = {
      number: val(EditorView.scrollIntoView(7)),
      range: val(EditorView.scrollIntoView(EditorSelection.range(9, 3))),
      options: val(EditorView.scrollIntoView(1, {y: "center", x: "end", yMargin: 0, xMargin: 20})),
      undefinedOptions: val(EditorView.scrollIntoView(1, {y: undefined, yMargin: undefined})),
      nullMargin: val(EditorView.scrollIntoView(1, {yMargin: null as any})),
      negative: val(EditorView.scrollIntoView(-3)),
      fraction: val(EditorView.scrollIntoView(2.5)),
      mapped: (() => { const e = EditorView.scrollIntoView(EditorSelection.range(2, 4))
        const m = e.map(EditorState.create({doc: "abcdef"}).changes({from: 0, insert: "xx"})); return st(m!.value) })(),
      mappedDeleted: (() => { const e = EditorView.scrollIntoView(3)
        const m = e.map(EditorState.create({doc: "abcdef"}).changes({from: 1, to: 5})); return m ? st(m.value) : null })(),
    }
  }
  // --- config.scrollTo (editorview.ts:206-207)
  {
    const a = new EditorView({doc: "abc", scrollTo: EditorView.scrollIntoView(10)})
    const other = StateEffect.define<number>()
    const b = new EditorView({doc: "abc", scrollTo: other.of(1)})
    const c = new EditorView({doc: "abc", scrollTo: EditorView.scrollIntoView(EditorSelection.range(1, 2))})
    out.configScrollTo = {clipped: st((a as any).viewState.scrollTarget), otherEffect: st((b as any).viewState.scrollTarget),
      inRange: st((c as any).viewState.scrollTarget)}
    a.destroy(); b.destroy(); c.destroy()
  }
  // --- constructor: state, plugins created and updated in order, Idle, a frame requested (editorview.ts:180-224)
  {
    const log: string[] = []
    const p1 = ViewPlugin.define(v => { log.push("create p1:" + (v as any).updateState); return {} })
    const p2 = ViewPlugin.define(v => { log.push("create p2"); return {} })
    const given = EditorState.create({doc: "given", extensions: [p2, p1]})
    const v = new EditorView({state: given, doc: "ignored"} as any)
    const created = new EditorView({doc: "made", selection: {anchor: 2}})
    out.constructor = {log, sameState: v.state === given, doc: v.state.doc.toString(), updateState: (v as any).updateState,
      measureScheduled: (v as any).measureScheduled > 0, createdDoc: created.state.doc.toString(), createdSel: created.state.selection.main.head,
      noConfig: (() => { const e = new EditorView(); const r = {doc: e.state.doc.toString(), len: e.state.doc.length}; e.destroy(); return r })(),
      root: v.root === document, rootFromParent: (() => { const e = new EditorView({parent: parent()}); const r = e.root === document; e.destroy(); return r })()}
    v.destroy(); created.destroy()
  }
  // --- phrases change: setState instead of an update (editorview.ts:300-301)
  {
    const log: string[] = []
    const lang = new Compartment
    const p = ViewPlugin.define(() => { log.push("create"); return {update() { log.push("update") }, destroy() { log.push("destroy") }} })
    const v = mount("one", [p, lang.of([]), EditorView.updateListener.of(u => log.push("listener:" + u.transactions.length))])
    log.push("--")
    v.dispatch({effects: lang.reconfigure(EditorState.phrases.of({Hello: "Bonjour"})), changes: {from: 0, insert: "x"}})
    log.push("-- other phrases")
    const ph = {Hello: "Hallo"}
    v.dispatch({effects: lang.reconfigure(EditorState.phrases.of(ph))})
    log.push("-- the same phrases object, another extension beside it")
    v.dispatch({effects: lang.reconfigure([EditorState.phrases.of(ph), EditorState.tabSize.of(8)])})
    log.push("-- a new phrases object with equal content")
    v.dispatch({effects: lang.reconfigure([EditorState.phrases.of({Hello: "Hallo"}), EditorState.tabSize.of(8)])})
    out.phrasesChange = {log, doc: v.state.doc.toString(), measureRequests: (v as any).measureRequests.length}
    v.destroy()
  }
  // --- setState (editorview.ts:357-384)
  {
    const log: string[] = []
    const p = ViewPlugin.define(() => { log.push("create"); return {update() { log.push("update") }, destroy() { log.push("destroy") }} })
    const v = mount("one", [p, EditorView.updateListener.of(() => log.push("listener"))])
    v.requestMeasure({read: () => log.push("read"), write: () => log.push("write")})
    const before = (v as any).measureRequests.length
    const vsBefore = (v as any).viewState
    v.setState(EditorState.create({doc: "two", extensions: [p, EditorView.updateListener.of(() => log.push("listener2"))]}))
    const after = {measureRequests: (v as any).measureRequests.length, newViewState: (v as any).viewState !== vsBefore,
      bidiCache: (v as any).bidiCache.length, scheduled: (v as any).measureScheduled > 0}
    clock().advance(50)
    out.setState = {log, before, after, doc: v.state.doc.toString()}
    v.destroy()
  }
  // --- updatePlugins: identity of specs, order, destroy of dropped plugins (editorview.ts:386-408)
  {
    const log: string[] = []
    const mk = (name: string) => ViewPlugin.define(() => { log.push("create " + name)
      return {update(u: ViewUpdate) { log.push("update " + name) }, destroy() { log.push("destroy " + name) }} })
    const a = mk("a"), b = mk("b"), c = mk("c")
    const comp = new Compartment
    const v = mount("x", [a, comp.of([b])])
    log.push("-- add c, drop b")
    v.dispatch({effects: comp.reconfigure([c])})
    log.push("-- no reconfigure")
    v.dispatch({selection: {anchor: 1}})
    log.push("-- same extensions recomputed")
    v.dispatch({effects: comp.reconfigure([c])})
    log.push("-- setState with a and c")
    v.setState(EditorState.create({doc: "x", extensions: [a, comp.of([c])]}))
    log.push("-- reorder: Prec.highest(c) puts c before a")
    v.dispatch({effects: comp.reconfigure([Prec.highest(c)])})
    out.updatePlugins = {log, order: (v as any).plugins.map((p: any) => p.plugin === a ? "a" : p.plugin === c ? "c" : p.plugin === b ? "b" : "?")}
    v.destroy()
  }
  // --- a crashed plugin: deactivated, plugin() gives null, kept in the list (extension.ts:233-262, editorview.ts:616-621)
  {
    const errors: string[] = []
    const sink = EditorView.exceptionSink.of(e => errors.push(e.message))
    let crash = false
    const p = ViewPlugin.define(() => ({value: 1, update() { if (crash) throw new Error("crash in update") }, destroy() { errors.push("destroy called") }}))
    const q = ViewPlugin.define(() => { throw new Error("crash in create") })
    const r = ViewPlugin.define(() => ({value: 3}))
    const v = mount("x", [sink, p, q, r])
    const first = {p: v.plugin(p) && (v.plugin(p) as any).value, q: v.plugin(q), r: v.plugin(r) && (v.plugin(r) as any).value, errors: errors.slice()}
    crash = true
    v.dispatch({selection: {anchor: 1}})
    const second = {p: v.plugin(p), r: v.plugin(r) && (v.plugin(r) as any).value, errors: errors.slice(), count: (v as any).plugins.length,
      deactivated: (v as any).plugins.map((i: any) => i.spec === null)}
    const notRegistered = ViewPlugin.define(() => ({}))
    out.crashedPlugin = {first, second, notRegistered: v.plugin(notRegistered), mapHasNull: (v as any).pluginMap.get(notRegistered) === null}
    v.destroy()
  }
  // --- plugin(): forces a pending update of the plugin asked for (editorview.ts:616-621)
  {
    const log: string[] = []
    let other: any
    const a = ViewPlugin.define(view => ({update(u: ViewUpdate) { log.push("a update, b says " + JSON.stringify((view.plugin(other) as any)?.seen)) }}))
    const b = other = ViewPlugin.define(() => ({seen: 0, update(u: ViewUpdate) { this.seen++; log.push("b update") }}))
    const v = mount("x", [a, b])
    v.dispatch({selection: {anchor: 1}})
    out.pluginForcesUpdate = log
    v.destroy()
  }
  // --- docViewUpdate (editorview.ts:410-418)
  {
    const log: string[] = []
    const errors: string[] = []
    const sink = EditorView.exceptionSink.of(e => errors.push(e.message))
    const p = ViewPlugin.define(() => ({docViewUpdate(view: EditorView) { log.push("dvu " + view.state.doc.length) }}))
    const bad = ViewPlugin.define(() => ({docViewUpdate() { throw new Error("dvu crash") }}))
    const v = mount("x", [sink, bad, p])
    log.push("-- mounted")
    v.dispatch({selection: {anchor: 1}})
    log.push("-- selection only")
    v.dispatch({changes: {from: 0, insert: "y"}})
    log.push("-- doc change")
    clock().advance(50)
    out.docViewUpdate = {log, errors, pluginLive: v.plugin(bad) !== null}
    v.destroy()
  }
  // --- update listeners: when they run, and with what (editorview.ts:338, :523-524)
  {
    const log: any[] = []
    const v = mount("x", [EditorView.updateListener.of(u => log.push({tr: u.transactions.length, flags: (u as any).flags,
      focusChanged: u.focusChanged, viewportChanged: u.viewportChanged, heightChanged: u.heightChanged, geometryChanged: u.geometryChanged}))])
    log.push("-- dispatch([])")
    v.update([])
    log.push("-- empty transaction")
    v.dispatch({})
    log.push("-- frame")
    clock().advance(50)
    log.push("-- text that changes the height")
    v.dispatch({changes: {from: 0, insert: "a\nb\nc"}})
    log.push("-- frame")
    clock().advance(50)
    out.listenerTiming = log
    v.destroy()
  }
  // --- focus: flag or separate transaction (editorview.ts:269-280, :343-344)
  {
    const log: any[] = []
    const v = mount("abc", [EditorView.updateListener.of(u => log.push({tr: u.transactions.length, focusChanged: u.focusChanged,
      focusAnn: u.transactions.some(t => t.annotation(Transaction.userEvent) !== undefined)}))])
    v.contentDOM.focus()
    const hasFocus = v.hasFocus
    v.dispatch({selection: {anchor: 1}})
    log.push("-- microtasks")
    await microtasks()
    log.push("-- timers")
    clock().advance(50)
    out.focusFlag = {hasFocus, log}
    v.destroy()
    const log2: any[] = []
    const eff = StateEffect.define<boolean>()
    const w = mount("abc", [EditorView.focusChangeEffect.of((s, f) => eff.of(f)),
      EditorView.updateListener.of(u => log2.push({tr: u.transactions.length, focusChanged: u.focusChanged,
        effects: u.transactions.map(t => t.effects.filter(e => e.is(eff)).map(e => e.value))}))])
    w.contentDOM.focus()
    w.dispatch({selection: {anchor: 1}})
    log2.push("-- microtasks")
    await microtasks()
    log2.push("-- timers")
    clock().advance(50)
    out.focusTransaction = log2
    // the separate transaction is dropped when the state moved on before the microtask (editorview.ts:344)
    const log3: any[] = []
    const x = mount("abc", [EditorView.focusChangeEffect.of((s, f) => eff.of(f)),
      EditorView.updateListener.of(u => log3.push({tr: u.transactions.length, focusChanged: u.focusChanged,
        effects: u.transactions.map(t => t.effects.filter(e => e.is(eff)).map(e => e.value))}))])
    w.destroy()
    x.contentDOM.focus()
    x.dispatch({selection: {anchor: 1}})
    x.dispatch({selection: {anchor: 2}})
    log3.push("-- microtasks")
    await microtasks()
    log3.push("-- timers")
    clock().advance(50)
    out.focusTransactionStale = log3
    x.destroy()
  }
  return out
}
