// view (a): the values the behaviors of raw/view-behaviors.jsonl state for EditorView's measure cycle, requestMeasure,
// readMeasured, hasFocus, focus, destroy and scrollSnapshot (mirrors/cm6/view/src/editorview.ts:421-610, :873-960).
// A page probe (tools/cm6/page_probe.ts header): run from the repository root with
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/view/probe-editorview-b.ts
// Prints one JSON object, one key per labelled case. Internal fields are read through `(view as any)`.
import {EditorView, ViewPlugin} from "@codemirror/view"
import {EditorState} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const cap = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {error: e.constructor.name, message: e.message} } }
const tall = (h: number) => EditorView.editorAttributes.of({style: `height: ${h}px`})
const scroller = EditorView.theme({".cm-scroller": {overflow: "auto"}})
const mount = (doc: string, extensions: any[] = [], extra: any = {}) => {
  const v = new EditorView({doc, extensions, parent: parent(), ...extra}); clock().advance(50); return v
}
const lines = (n: number, s = "x") => Array.from({length: n}, () => s).join("\n")
const st = (t: any) => t && {from: t.range.from, to: t.range.to, head: t.range.head, y: t.y, x: t.x, yMargin: t.yMargin,
  xMargin: t.xMargin, isSnapshot: t.isSnapshot}

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  const warnings: string[] = []
  const realWarn = console.warn
  console.warn = (...a: any[]) => { warnings.push(a.map(String).join(" ")) }
  const errors: string[] = []
  const sink = EditorView.exceptionSink.of(e => errors.push(String(e && e.message)))

  // --- requestMeasure: scheduling, identity, keys, order of reads and writes (editorview.ts:597-610, :461-486)
  {
    const log: string[] = []
    const v = mount("abc", [sink])
    const sched0 = (v as any).measureScheduled
    const req = (name: string, key?: any) => ({key, read: () => { log.push("read " + name); return name }, write: (m: string) => log.push("write " + m)})
    const r1 = req("r1")
    v.requestMeasure(r1)
    const sched1 = (v as any).measureScheduled
    v.requestMeasure(r1)
    v.requestMeasure()
    const sched2 = (v as any).measureScheduled
    v.requestMeasure(req("k-first", "k"))
    v.requestMeasure(req("plain"))
    v.requestMeasure(req("k-second", "k"))
    v.requestMeasure(req("objkey-1", {}))
    v.requestMeasure(req("objkey-2", {}))
    v.requestMeasure(req("nullkey-1", null))
    v.requestMeasure(req("nullkey-2", null))
    v.requestMeasure(req("zero-1", 0))
    v.requestMeasure(req("zero-2", 0))
    v.requestMeasure(req("nan-1", NaN))
    v.requestMeasure(req("nan-2", NaN))
    v.requestMeasure({read: () => log.push("read nowrite")})
    const queued = (v as any).measureRequests.length
    clock().advance(20)
    out.requestMeasure = {sched0, sched1Positive: sched1 > 0, sameFrame: sched1 == sched2, queued, log,
      after: (v as any).measureScheduled, left: (v as any).measureRequests.length}
    v.destroy()
  }
  // --- a read or write that throws (editorview.ts:465-468, :481-486)
  {
    const log: string[] = []
    errors.length = 0
    const v = mount("abc", [sink])
    v.requestMeasure({read: () => { throw new Error("read fails") }, write: () => log.push("write of failed read")})
    v.requestMeasure({read: () => "ok", write: () => { throw new Error("write fails") }})
    v.requestMeasure({read: () => { log.push("read 3"); return undefined }, write: (m: any) => log.push("write 3 got " + String(m))})
    clock().advance(20)
    const errorsSink = errors.slice()
    v.destroy()
    // without a sink: console.error with no context (logException without context, extension.ts:91-96)
    const logged: any[] = []
    const realError = console.error
    console.error = (...a: any[]) => { logged.push(a.map(x => x instanceof Error ? "Error(" + x.message + ")" : String(x))) }
    const w = mount("abc")
    w.requestMeasure({read: () => { throw new Error("read fails") }})
    clock().advance(20)
    console.error = realError
    w.destroy()
    out.measureThrows = {log, errorsSink, consoleError: logged}
  }
  // --- requests queued during a read or a write run in a later round of the same measure (editorview.ts:454, :488)
  {
    const log: string[] = []
    const v = mount("abc")
    v.requestMeasure({read: () => { log.push("read A"); v.requestMeasure({read: () => log.push("read C (from A's read)")}) },
      write: () => { log.push("write A"); v.requestMeasure({read: () => log.push("read B (from A's write)")}) }})
    const frames = (v as any).measureScheduled
    clock().advance(20)
    out.requestsDuringMeasure = {log, scheduledAfter: (v as any).measureScheduled, left: (v as any).measureRequests.length}
    v.destroy()
  }
  // --- a request that queues itself on every write: six rounds, then a warning; the leftover request waits (editorview.ts:455-460)
  {
    let reads = 0
    warnings.length = 0
    const v = mount("abc")
    const loop: any = {read: () => { reads++ }, write: () => v.requestMeasure(loop)}
    v.requestMeasure(loop)
    clock().advance(20)
    const first = {reads, warnings: warnings.slice(), left: (v as any).measureRequests.length, scheduled: (v as any).measureScheduled}
    clock().advance(200)
    const later = {reads, scheduled: (v as any).measureScheduled}
    v.requestMeasure()
    clock().advance(20)
    out.measureLoop = {first, later, afterAnotherRequest: {reads, warnings: warnings.slice()}}
    v.destroy()
  }
  // --- readMeasured: a query in Idle with a frame pending runs the measure at once; in a read it does not (editorview.ts:585-589)
  {
    const log: string[] = []
    const v = mount(lines(20), [sink])
    v.requestMeasure({read: (view) => { log.push("read: updateState " + (view as any).updateState); const c = view.coordsAtPos(0)
      log.push("coords in read: " + (c ? "rect" : "null")); return 1 }, write: () => log.push("write")})
    log.push("before query, scheduled " + ((v as any).measureScheduled > 0))
    const c = v.coordsAtPos(0)
    log.push("after query, scheduled " + (v as any).measureScheduled + ", rect " + (c ? "yes" : "no"))
    clock().advance(20)
    log.push("after frame")
    out.readMeasured = log
    v.destroy()
  }
  // --- measure after destroy, and a detached view (editorview.ts:422, :489)
  {
    const v = mount("abc")
    v.destroy()
    out.measureDestroyed = cap(() => { v.measure(); return "returned" })
    const d = new EditorView({doc: lines(50)})
    d.dispatch({effects: EditorView.scrollIntoView(40)})
    clock().advance(20)
    out.detachedScrollTarget = {target: st((d as any).viewState.scrollTarget), editorHeight: (d as any).viewState.editorHeight,
      scheduled: (d as any).measureScheduled}
    parent().appendChild(d.dom)
    d.requestMeasure()
    clock().advance(20)
    out.attachedScrollTarget = {target: st((d as any).viewState.scrollTarget), scrollTop: d.scrollDOM.scrollTop}
    d.destroy()
  }
  // --- requests read in a round whose viewport did not change (editorview.ts:463-464)
  {
    const log: any[] = []
    const v = mount(lines(2000), [tall(300), scroller])
    const vp0 = v.viewport
    v.scrollDOM.scrollTop = 20000
    v.requestMeasure({read: view => { log.push({read: view.viewport}); return 0 }})
    clock().advance(20)
    out.viewportRound = {vp0, log, vpAfter: v.viewport}
    v.destroy()
  }
  // --- scroll anchoring: text inserted above the viewport keeps the anchor line in place (editorview.ts:434-451, :495-512)
  {
    const v = mount(lines(2000), [tall(300), scroller])
    v.scrollDOM.scrollTop = 10000
    v.requestMeasure() // the scroll event would run a measure (domobserver.ts:139-142); its delivery is a later task of the page
    clock().advance(20)
    const top0 = v.scrollDOM.scrollTop
    const anchor0 = v.lineBlockAtHeight(top0)
    v.dispatch({changes: {from: 0, insert: lines(11, "yy")}})
    const pending = {pos: (v as any).viewState.scrollAnchorPos, height: (v as any).viewState.scrollAnchorHeight}
    clock().advance(20)
    const top1 = v.scrollDOM.scrollTop
    out.scrollAnchor = {top0, anchor0: {from: anchor0.from, top: anchor0.top}, pending, top1, diff: top1 - top0,
      anchorNow: {from: v.lineBlockAtHeight(top1).from, top: v.lineBlockAtHeight(top1).top}}
    // scrolled to the bottom: pinned to the bottom (pos -1, scrollTop = scrollHeight)
    v.scrollDOM.scrollTop = 1e7
    v.requestMeasure()
    clock().advance(20)
    const bottom0 = {scrollTop: v.scrollDOM.scrollTop, scrollHeight: v.scrollDOM.scrollHeight, clientHeight: v.scrollDOM.clientHeight}
    v.dispatch({changes: {from: 0, insert: lines(11, "zz")}})
    const pendingBottom = {pos: (v as any).viewState.scrollAnchorPos, height: (v as any).viewState.scrollAnchorHeight}
    clock().advance(20)
    out.scrollAnchorBottom = {bottom0, pendingBottom, after: {scrollTop: v.scrollDOM.scrollTop, scrollHeight: v.scrollDOM.scrollHeight,
      clientHeight: v.scrollDOM.clientHeight}}
    v.destroy()
  }
  // --- scroll anchoring when the scroller is an outer element: only with focus or a recent wheel/touch (editorview.ts:499-501)
  {
    const ed = parent()
    ed.style.overflow = "auto"
    const run = (focus: boolean) => {
      const v = mount(lines(2000))
      if (focus) v.contentDOM.focus()
      ed.scrollTop = 10000
      v.requestMeasure()
      clock().advance(20)
      const top0 = ed.scrollTop
      v.dispatch({changes: {from: 0, insert: lines(11, "yy")}})
      clock().advance(20)
      const r = {scrollParentIsOuter: (v as any).viewState.scrollParent === ed, top0, top1: ed.scrollTop, hasFocus: v.hasFocus}
      v.destroy(); ed.scrollTop = 0
      return r
    }
    out.scrollAnchorOuter = {noFocus: run(false), focus: run(true)}
    ed.style.overflow = ""
  }
  // --- hasFocus and focus (editorview.ts:873-888)
  {
    const v = mount(lines(200), [tall(100), scroller])
    const before = v.hasFocus
    v.scrollDOM.scrollTop = 500
    v.requestMeasure()
    clock().advance(20)
    v.dispatch({selection: {anchor: 0}})
    v.focus()
    const afterFocus = {hasFocus: v.hasFocus, active: document.activeElement === v.contentDOM, scrollTop: v.scrollDOM.scrollTop}
    v.contentDOM.blur()
    const afterBlur = v.hasFocus
    v.scrollDOM.focus()
    const scrollerFocused = v.hasFocus
    out.focus = {before, afterFocus, afterBlur, scrollerFocused}
    v.destroy()
  }
  // --- destroy (editorview.ts:904-915)
  {
    const log: string[] = []
    const p = ViewPlugin.define(() => ({destroy() { log.push("destroy p, view focused " + (document.activeElement === v.contentDOM)) }}))
    const q = ViewPlugin.define(() => ({destroy() { log.push("destroy q") }}))
    const v: EditorView = mount("abc", [p, q])
    v.focus()
    v.requestMeasure({read: () => log.push("read after destroy")})
    const scheduled = (v as any).measureScheduled > 0
    v.destroy()
    clock().advance(50)
    const second = cap(() => { v.destroy(); return "returned" })
    out.destroy = {scheduled, log, active: document.activeElement === v.contentDOM, connected: v.dom.isConnected,
      destroyedFlag: (v as any).destroyed, second, plugins: (v as any).plugins.length,
      pluginAfter: v.plugin(p), stateReadable: v.state.doc.toString()}
  }
  // --- scrollSnapshot (editorview.ts:955-960; applied by docview.ts:526-531)
  {
    const v = mount(lines(2000, "x".repeat(10)), [tall(300), scroller])
    v.scrollDOM.scrollTop = 1000.5
    v.requestMeasure()
    clock().advance(20)
    const top = v.scrollDOM.scrollTop
    const snap = v.scrollSnapshot()
    const block = v.lineBlockAtHeight(top)
    v.scrollDOM.scrollTop = 30000
    v.requestMeasure()
    clock().advance(20)
    v.dispatch({effects: snap})
    const pending = st((v as any).viewState.scrollTarget)
    clock().advance(20)
    const restored = v.scrollDOM.scrollTop
    // mapped through an insertion above: the same line comes back
    const mapped = snap.map(v.state.changes({from: 0, insert: "new\n"}))
    v.dispatch({changes: {from: 0, insert: "new\n"}})
    v.scrollDOM.scrollTop = 0
    v.requestMeasure()
    clock().advance(20)
    v.dispatch({effects: mapped!})
    clock().advance(20)
    out.scrollSnapshot = {top, value: st(snap.value), block: {from: block.from, top: block.top}, pending, restored,
      mapped: st(mapped!.value), afterMapped: v.scrollDOM.scrollTop}
    v.destroy()
    const w = mount("abc")
    out.scrollSnapshotShort = st(w.scrollSnapshot().value)
    w.destroy()
  }
  // --- state getter (editorview.ts:89)
  {
    const s = EditorState.create({doc: "q"})
    const v = new EditorView({state: s})
    const same = v.state === s
    v.dispatch({changes: {from: 0, insert: "r"}})
    out.stateGetter = {same, afterDispatch: v.state === s, internal: v.state === (v as any).viewState.state}
    v.destroy()
  }
  console.warn = realWarn
  return out
}
