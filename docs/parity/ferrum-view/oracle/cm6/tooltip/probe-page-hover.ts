// Page probe of the tooltip chunk's (a) run (docs/parity/ferrum-view/cards/spec-auditor.md "tooltip (a)"): hover
// tooltips (mirrors/cm6/view/src/tooltip.ts:538-925: hoverTooltip's field, HoverPlugin, the host, activateHover,
// closeHoverTooltip(s), hasHoverTooltips, getTooltip) in the browser runner's page. Pointer events are dispatched as
// MouseEvent objects on the element under the point (document.elementFromPoint), as cm6's webtest-hover.ts does; the
// handlers read clientX, clientY, target and relatedTarget only. Time moves by the runner's clock.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/tooltip/probe-page-hover.ts
import {EditorView, hoverTooltip, activateHover, closeHoverTooltips, closeHoverTooltip, hasHoverTooltips, getTooltip,
        Tooltip, Decoration, WidgetType} from "@codemirror/view"
import {EditorState, StateEffect, EditorSelection} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
let views: EditorView[] = []
const now = () => Date.now() - 1767225600000
function mount(doc: string, extensions: any[]) {
  const v = new EditorView({doc, extensions, parent: parent()})
  views.push(v)
  clock().advance(100)
  return v
}
function done() { for (const v of views) v.destroy(); views = []; parent().innerHTML = "" }
function move(x: number, y: number) {
  const t = document.elementFromPoint(x, y) || document.body
  t.dispatchEvent(new MouseEvent("mousemove", {bubbles: true, clientX: x, clientY: y}))
}
const at = (v: EditorView, pos: number, dx = 1, dy = 1) => { const c = v.coordsAtPos(pos)!; return [c.left + dx, c.top + dy] as const }
function leave(el: Element, related: Element | null) { el.dispatchEvent(new MouseEvent("mouseleave", {relatedTarget: related})) }
const calls: any[] = []
function src(name: string, from: number, to: number, extra: Partial<Tooltip> = {}, viewExtra: any = {}) {
  return (view: EditorView, pos: number, side: -1 | 1) => {
    calls.push([name, pos, side, now()])
    if (pos < from || pos > to) return null
    return {pos, create: () => { const dom = document.createElement("div"); dom.textContent = name; return {dom, ...viewExtra} }, ...extra}
  }
}
const act = (v: EditorView, ext: any) => v.state.field(ext.active).map((t: Tooltip) => [t.pos, t.end ?? null])
const host = (v: EditorView) => { const h = v.dom.querySelector(".cm-tooltip-hover"); return h ? h.innerHTML : null }
const DOC = "hello world\nsecond line here\nthird"

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // Default hover time, and the timer re-armed for the remainder.
  {
    calls.length = 0
    const ext = hoverTooltip(src("a", 0, 100))
    const v = mount(DOC, [ext])
    const t0 = now()
    move(...at(v, 2))
    clock().advance(299); const before = calls.length
    clock().advance(1)
    out.defaultTime = {start: t0, callsBefore300: before, calls: calls.slice(), active: act(v, ext), host: host(v), hasHover: hasHoverTooltips(v.state)}
    done()
    calls.length = 0
    const ext2 = hoverTooltip(src("a", 0, 100), {hoverTime: 0})
    const v2 = mount(DOC, [ext2])
    const t1 = now(); move(...at(v2, 2)); clock().advance(299); const b2 = calls.length; clock().advance(1)
    out.hoverTimeZero = {start: t1, callsBefore300: b2, calls: calls.slice()}
    done()
    calls.length = 0
    const v3 = mount(DOC, [hoverTooltip(src("a", 0, 100))])
    const t2 = now(); move(...at(v3, 2)); clock().advance(100); move(...at(v3, 3)); clock().advance(200)
    const b3 = calls.length; clock().advance(99); const b4 = calls.length; clock().advance(1)
    out.rearm = {start: t2, at300: b3, at399: b4, calls: calls.slice()}
    done()
  }

  // Side and the distance rules of startHover.
  {
    const ext = hoverTooltip(src("a", -1, 1000), {hoverTime: 10})
    const probe = (name: string, x: number, y: number) => {
      calls.length = 0
      const v = mount(DOC, [ext])
      move(x, y); clock().advance(20)
      const r = {point: [x, y], calls: calls.map(c => c.slice(0, 3)), active: act(v, ext)}
      done()
      return r
    }
    const v = mount(DOC, [])
    const c2 = v.coordsAtPos(2)!, c11 = v.coordsAtPos(11)!, c0 = v.coordsAtPos(0)!, last = v.coordsAtPos(DOC.length)!
    out.coords = {c0: [c0.left, c0.top, c0.bottom], c2: [c2.left, c2.top, c2.bottom], c11: [c11.left, c11.right, c11.top], last: [last.left, last.bottom],
                  editor: [v.dom.getBoundingClientRect().bottom], charWidth: v.defaultCharacterWidth}
    done()
    out.rightOfBoundary = probe("right", c2.left + 1, c2.top + 1)
    out.leftOfBoundary = probe("left", c2.left - 1, c2.top + 1)
    out.pastLineEndNear = probe("near", c11.left + 6, c11.top + 1)
    out.pastLineEndFar = probe("far", c11.left + 20, c11.top + 1)
    out.atDocStartLeft = probe("start", c0.left - 3, c0.top + 1)
  }

  // RTL text: side flips.
  {
    const ext = hoverTooltip(src("a", -1, 1000), {hoverTime: 10})
    calls.length = 0
    const v = mount("אבג abc", [ext])
    const c = v.coordsAtPos(1)!
    move(c.left + 1, c.top + 1); clock().advance(20)
    out.rtlRight = {coords: [c.left, c.top], calls: calls.map(x => x.slice(0, 3))}
    done()
    calls.length = 0
    const v2 = mount("אבג abc", [ext])
    move(c.left - 1, c.top + 1); clock().advance(20)
    out.rtlLeft = {calls: calls.map(x => x.slice(0, 3))}
    done()
  }

  // A widget: its start, side 1.
  {
    class W extends WidgetType { toDOM() { const s = document.createElement("span"); s.textContent = "[WIDGET]"; return s } }
    const ext = hoverTooltip(src("a", -1, 1000), {hoverTime: 10})
    calls.length = 0
    const v = mount(DOC, [ext, EditorView.decorations.of(Decoration.set(Decoration.replace({widget: new W}).range(6, 9)))])
    const w = v.contentDOM.querySelector("span:not([class])") as HTMLElement
    const r = w.getBoundingClientRect()
    move(r.right - 2, r.top + 2); clock().advance(20)
    out.widget = {rect: [r.left, r.right], calls: calls.map(x => x.slice(0, 3))}
    done()
  }

  // Closing by the pointer: a point tooltip, a range tooltip, inside the tooltip, mouseleave.
  {
    const ext = hoverTooltip(src("a", 0, 100), {hoverTime: 10})
    calls.length = 0
    const v = mount(DOC, [ext])
    move(...at(v, 2)); clock().advance(20)
    const s: any[] = [["shown", act(v, ext)]]
    move(...at(v, 2, 2)); clock().advance(20); s.push(["moved, same pos", act(v, ext), calls.length])
    move(...at(v, 4)); s.push(["moved to pos 4", act(v, ext)])
    clock().advance(20); s.push(["after the timer", act(v, ext), calls.map(c => c.slice(0, 3))])
    out.pointClose = s
    done()

    const extR = hoverTooltip((view, pos) => ({pos: 2, end: 8, create: () => ({dom: document.createElement("div")})}), {hoverTime: 10})
    const v2 = mount(DOC, [extR])
    move(...at(v2, 3)); clock().advance(20)
    const r: any[] = [["shown", act(v2, extR)]]
    move(...at(v2, 7)); r.push(["inside range", act(v2, extR)])
    move(...at(v2, 8, 1)); r.push(["at end", act(v2, extR)])
    move(...at(v2, 10)); r.push(["past end", act(v2, extR)])
    out.rangeClose = r
    done()

    const extT = hoverTooltip((view, pos) => ({pos, create: () => { const d = document.createElement("div"); d.style.height = "30px"; d.style.width = "60px"; return {dom: d} }}), {hoverTime: 10})
    const v3 = mount(DOC, [extT])
    move(...at(v3, 2)); clock().advance(100)
    const tip = v3.dom.querySelector(".cm-tooltip-hover") as HTMLElement, tr = tip.getBoundingClientRect()
    const t: any[] = [["shown", act(v3, extT), [tr.left, tr.right, tr.top, tr.bottom]]]
    move(tr.left + 5, tr.top + 5); t.push(["in tooltip", act(v3, extT)])
    move(tr.right + 4, tr.top + 5); t.push(["4px right of tooltip", act(v3, extT)])
    move(tr.right + 5, tr.top + 5); t.push(["5px right of tooltip", act(v3, extT)])
    out.inTooltip = t
    done()

    const v4 = mount(DOC, [extT])
    move(...at(v4, 2)); clock().advance(100)
    const l: any[] = []
    const tip4 = v4.dom.querySelector(".cm-tooltip-hover") as HTMLElement
    leave(v4.dom, tip4); l.push(["leave editor into tooltip", act(v4, extT)])
    leave(tip4, v4.contentDOM); l.push(["leave tooltip into editor", act(v4, extT)])
    leave(tip4, document.body); l.push(["leave tooltip again (listener was one-shot)", act(v4, extT)])
    leave(v4.dom, tip4); leave(tip4, document.body); l.push(["leave editor into tooltip, then tooltip to body", act(v4, extT)])
    move(...at(v4, 2)); clock().advance(100)
    leave(v4.dom, document.body); l.push(["leave editor to body", act(v4, extT)])
    out.leave = l
    done()
  }

  // activateHover: locked until `until`; the plugin chosen by options.tooltip.
  {
    calls.length = 0
    const a = hoverTooltip(src("a", 0, 100), {hoverTime: 10}), b = hoverTooltip(src("b", 0, 100), {hoverTime: 10})
    const v = mount(DOC, [a, b])
    activateHover(v, 3, 1, {until: tr => tr.docChanged})
    const s: any[] = [["activated", act(v, a), act(v, b), host(v), calls.map(c => c.slice(0, 3))]]
    move(...at(v, 20)); clock().advance(5); s.push(["pointer away", act(v, a), act(v, b)])
    leave(v.dom, document.body); s.push(["leave", act(v, a), act(v, b)])
    v.dispatch({selection: {anchor: 5}}); s.push(["selection", act(v, a), act(v, b)])
    v.dispatch({changes: {from: 0, insert: "x"}}); s.push(["doc change (until true)", act(v, a), act(v, b)])
    out.activateLocked = s
    done()
    calls.length = 0
    const v2 = mount(DOC, [a, b])
    activateHover(v2, 3, -1, {tooltip: b})
    activateHover(v2, 4, 1, {tooltip: [b] as any})
    out.activateOne = {calls: calls.map(c => c.slice(0, 3)), a: act(v2, a), b: act(v2, b)}
    v2.dispatch({changes: {from: 0, insert: "xx"}})
    out.activateOne.afterChange = [act(v2, a), act(v2, b)]
    v2.dispatch({effects: closeHoverTooltip(b)})
    out.activateOne.closeB = [act(v2, a), act(v2, b)]
    done()
  }

  // The field: hideOnChange, hideOn, mapping, closing effects, an effect of another type carrying the field.
  {
    const mk = (opts: any) => hoverTooltip((view, pos) => [{pos: 2, end: 6, create: () => ({dom: document.createElement("div")})},
                                                           {pos: 8, create: () => ({dom: document.createElement("div")})}], {hoverTime: 10, ...opts})
    const run = (opts: any, txs: any[]) => {
      const ext = mk(opts)
      const v = mount(DOC, [ext])
      const r: any[] = []
      for (const tx of txs) {
        activateHover(v, 3, 1, {tooltip: ext, until: tx.until})
        r.push(["open", act(v, ext)])
        v.dispatch(typeof tx.spec == "function" ? tx.spec(ext) : tx.spec)
        const val = v.state.field(ext.active)
        r.push([tx.name, act(v, ext), val.length ? Object.getPrototypeOf(val[0]) === null : null])
        v.dispatch({effects: closeHoverTooltips})
      }
      done()
      return r
    }
    out.hideOnChange = run({hideOnChange: true}, [{name: "insert", spec: {changes: {from: 0, insert: "x"}}},
      {name: "selection", spec: {selection: {anchor: 1}}}, {name: "effects only", spec: {effects: StateEffect.appendConfig.of([])}},
      {name: "locked, insert", until: () => false, spec: {changes: {from: 0, insert: "x"}}}])
    out.hideOnChangeTouch = run({hideOnChange: "touch"}, [{name: "selection", spec: {selection: {anchor: 1}}}])
    out.hideOn = run({hideOn: (tr: any, t: Tooltip) => tr.docChanged && t.pos == 2}, [{name: "insert at 0", spec: {changes: {from: 0, insert: "x"}}},
      {name: "selection", spec: {selection: {anchor: 1}}}])
    out.mapping = run({}, [{name: "insert at 0", spec: {changes: {from: 0, insert: "xy"}}},
      {name: "insert at 2 (pos) and at 6 (end)", spec: {changes: [{from: 2, insert: "P"}, {from: 6, insert: "E"}]}},
      {name: "delete 1..3 (covers pos 2)", spec: {changes: {from: 1, to: 3}}},
      {name: "delete 2..4 (starts at pos 2)", spec: {changes: {from: 2, to: 4}}},
      {name: "delete 0..2 (ends at pos 2)", spec: {changes: {from: 0, to: 2}}},
      {name: "delete 5..7 (covers end 6)", spec: {changes: {from: 5, to: 7}}},
      {name: "replace 8..9 (pos of the second)", spec: {changes: {from: 8, to: 9, insert: "Z"}}}])
    out.closing = run({}, [{name: "closeHoverTooltips", spec: {effects: closeHoverTooltips}},
      {name: "closeHoverTooltip(this)", spec: (ext: any) => ({effects: closeHoverTooltip(ext)})},
      {name: "closeHoverTooltip(other)", spec: () => ({effects: closeHoverTooltip(mk({}))})},
      {name: "other effect type carrying the field", spec: (ext: any) => ({effects: StateEffect.define<any>().of(ext.active)})},
      {name: "lock false then selection", until: (tr: any) => false, spec: {selection: {anchor: 4}}},
      {name: "lock true on selection", until: (tr: any) => !!tr.selection, spec: {selection: {anchor: 4}}}])
  }

  // Sources answering later, an empty answer, a rejection.
  {
    const errors: string[] = []
    let resolve: any, reject: any
    calls.length = 0
    const ext = hoverTooltip((view, pos, side) => { calls.push(["p", pos, side, now()]); return new Promise<any>((res, rej) => { resolve = res; reject = rej }) }, {hoverTime: 10})
    const v = mount(DOC, [ext, EditorView.exceptionSink.of(e => errors.push(String(e)))])
    move(...at(v, 2)); clock().advance(20)
    const pend = (v as any).plugins.map((p: any) => p.value).find((x: any) => x && "pending" in x && x.source)
    const s: any[] = [["requested", calls.map(c => c.slice(0, 3)), pend.pending]]
    v.dispatch({selection: {anchor: 1}})
    s.push(["update while pending", pend.pending])
    clock().advance(19); s.push(["19ms", calls.length]); clock().advance(1); s.push(["20ms", calls.map(c => c.slice(0, 3)), pend.pending])
    const first = resolve
    resolve({pos: 2, create: () => ({dom: document.createElement("div")})}); await Promise.resolve(); await Promise.resolve()
    s.push(["latest resolved", act(v, ext)])
    v.dispatch({effects: closeHoverTooltips})
    move(...at(v, 2)); clock().advance(20)
    move(...at(v, 9)); s.push(["pointer moved away while pending", pend.pending, act(v, ext)])
    resolve({pos: 2, create: () => ({dom: document.createElement("div")})}); await Promise.resolve(); await Promise.resolve()
    s.push(["stale resolved", act(v, ext)])
    clock().advance(20)
    reject(new Error("boom")); await Promise.resolve(); await Promise.resolve()
    s.push(["rejected", errors.slice()])
    out.promise = s
    done()
    calls.length = 0
    const e2 = hoverTooltip((view, pos) => { calls.push(["e", pos]); return [] }, {hoverTime: 10})
    const v2 = mount(DOC, [e2])
    let dispatched = 0
    const orig = v2.dispatch.bind(v2); (v2 as any).dispatch = (...a: any[]) => { dispatched++; return (orig as any)(...a) }
    move(...at(v2, 2)); clock().advance(20)
    out.emptyArray = {calls: calls.slice(), dispatched, active: act(v2, e2)}
    done()
  }

  // The host: two sources, the host's pos, end, above, arrow; passProp; getTooltip; DOM order.
  {
    const a = hoverTooltip((view, pos) => ({pos: 4, end: 6, above: true, create: () => { const d = document.createElement("div"); d.textContent = "A"; return {dom: d, offset: {x: 1, y: 1}} }}), {hoverTime: 10})
    const b = hoverTooltip((view, pos) => ({pos: 2, arrow: true, create: () => { const d = document.createElement("div"); d.textContent = "B"; return {dom: d, offset: {x: 1, y: 1}} }}), {hoverTime: 10})
    const v = mount(DOC, [a, b])
    move(...at(v, 4)); clock().advance(100)
    const tp = (v as any).plugins.map((p: any) => p.value).find((x: any) => x && x.manager && x.measureReq)
    const ht = tp.manager.tooltips[0], hv = tp.manager.tooltipViews[0]
    out.host = {html: host(v), hostTooltip: {pos: ht.pos, end: ht.end, above: ht.above, arrow: ht.arrow}, offset: hv.offset,
                sameOffsetObject: hv.offset === undefined, getTooltipOfHover: getTooltip(v, v.state.field(a.active)[0]), cls: hv.dom.className,
                arrowChild: !!hv.dom.querySelector(":scope > .cm-tooltip-arrow")}
    done()
    const o1 = {x: 1, y: 1}
    const c = hoverTooltip((view, pos) => ({pos: 2, create: () => ({dom: document.createElement("div"), offset: o1, resize: false})}), {hoverTime: 10})
    const d = hoverTooltip((view, pos) => ({pos: 2, create: () => ({dom: document.createElement("div"), offset: o1})}), {hoverTime: 10})
    const v2 = mount(DOC, [c, d])
    move(...at(v2, 2)); clock().advance(100)
    const tp2 = (v2 as any).plugins.map((p: any) => p.value).find((x: any) => x && x.manager && x.measureReq)
    const hv2 = tp2.manager.tooltipViews[0]
    out.passProp = {offsetSameObject: hv2.offset === o1, resize: hv2.resize, overlap: hv2.overlap, getCoords: hv2.getCoords ?? null}
    done()
  }

  // The lock keyed by the array object (decision view.cm6.243.d1): a source returning one array object.
  {
    const ARR = [{pos: 2, create: () => ({dom: document.createElement("div")})}]
    const ext = hoverTooltip(() => ARR, {hoverTime: 10})
    const v = mount(DOC, [ext])
    activateHover(v, 2, 1, {until: tr => tr.docChanged})
    const s: any[] = [["activated", act(v, ext)]]
    v.dispatch({changes: {from: 20, insert: "x"}}); s.push(["doc change: lock true", act(v, ext)])
    move(...at(v, 2)); clock().advance(20); s.push(["pointer opened", act(v, ext), v.state.field(ext.active) === ARR])
    move(...at(v, 25)); s.push(["pointer away", act(v, ext)])
    v.dispatch({changes: {from: 20, insert: "x"}}); s.push(["doc change", act(v, ext)])
    out.lockByArray = s
    done()
  }

  // Destroyed before the timer: nothing runs.
  {
    calls.length = 0
    const errors: string[] = []
    const v = mount(DOC, [hoverTooltip(src("a", 0, 100)), EditorView.exceptionSink.of(e => errors.push(String(e)))])
    move(...at(v, 2)); v.destroy(); views = []; clock().advance(400)
    out.destroyed = {calls: calls.length, errors}
    parent().innerHTML = ""
  }
  return out
}
