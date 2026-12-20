// Page probe of the tooltip chunk's (a) run, cases the other probes do not build: two new tooltips sharing the
// `create` of one old tooltip (mirrors/cm6/view/src/tooltip.ts:50-64), a hover tooltip whose position lies past the
// document when the document changes (tooltip.ts:839, ChangeSet.mapPos), a pointer between two lines
// (tooltip.ts:681-683), and a hover tooltip past the document's end placed by the tooltip plugin (tooltip.ts:305).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/tooltip/probe-page-extra.ts
import {EditorView, showTooltip, hoverTooltip, activateHover, Tooltip} from "@codemirror/view"
import {StateField, StateEffect} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const DOC = "hello world\nsecond line here\nthird"

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  {
    const log: string[] = []
    let n = 0
    const set = StateEffect.define<Tooltip[]>()
    const field = StateField.define<Tooltip[]>({create: () => [], update: (v, tr) => { for (const e of tr.effects) if (e.is(set)) v = e.value; return v },
      provide: f => showTooltip.computeN([f], s => s.field(f))})
    const cB = () => { const name = "B#" + (++n); const dom = document.createElement("div"); dom.textContent = name
      return {dom, mount: () => log.push(name + ".mount"), update: () => log.push(name + ".update"), destroy: () => log.push(name + ".destroy")} }
    const v = new EditorView({doc: DOC, extensions: [field], parent: parent()})
    clock().advance(100)
    v.dispatch({effects: set.of([{pos: 0, create: cB}])}); clock().advance(50)
    log.length = 0
    v.dispatch({effects: set.of([{pos: 1, create: cB}, {pos: 2, create: cB}])}); clock().advance(50)
    const p = (v as any).plugins.map((x: any) => x.value).find((x: any) => x && x.manager && x.measureReq)
    out.sharedCreate = {log: log.slice(), views: p.manager.tooltipViews.map((t: any) => t.dom.textContent),
                        sameView: p.manager.tooltipViews[0] === p.manager.tooltipViews[1],
                        nodes: [...v.dom.querySelectorAll(".cm-tooltip")].map(d => d.textContent), above: p.above.slice()}
    log.length = 0
    v.dispatch({effects: set.of([])}); clock().advance(50)
    out.sharedCreate.cleared = log.slice()
    v.destroy(); parent().innerHTML = ""
  }
  {
    const errors: string[] = []
    const ext = hoverTooltip(() => ({pos: 100, create: () => ({dom: document.createElement("div")})}), {hoverTime: 10})
    const v = new EditorView({doc: DOC, extensions: [ext, EditorView.exceptionSink.of(e => errors.push(String(e)))], parent: parent()})
    clock().advance(100)
    activateHover(v, 2, 1)
    clock().advance(50)
    const hostTop = (v.dom.querySelector(".cm-tooltip-hover") as HTMLElement | null)?.style.top ?? null
    let thrown: string | null = null
    try { v.dispatch({changes: {from: 0, insert: "x"}}) } catch (e) { thrown = String(e) }
    out.pastEndHover = {measureErrors: errors.slice(), hostTop, dispatchThrew: thrown, doc: v.state.doc.length, active: v.state.field(ext.active).map(t => t.pos)}
    v.destroy(); parent().innerHTML = ""
  }
  {
    const calls: any[] = []
    const ext = hoverTooltip((view, pos, side) => { calls.push([pos, side]); return null }, {hoverTime: 10})
    const v = new EditorView({doc: DOC, extensions: [ext], parent: parent()})
    clock().advance(100)
    const c = v.coordsAtPos(14)!, line = v.lineBlockAt(14)
    const r: any[] = []
    for (const dy of [-3, -1, 0, 1]) {
      calls.length = 0
      const y = c.top + dy
      const t = document.elementFromPoint(c.left + 1, y) || document.body
      t.dispatchEvent(new MouseEvent("mousemove", {bubbles: true, clientX: c.left + 1, clientY: y}))
      clock().advance(20)
      r.push([y, v.posAtCoords({x: c.left + 1, y}), calls.slice()])
    }
    out.betweenLines = {coords: [c.left, c.top, c.bottom], lineTop: line.top + v.documentTop, hits: r}
    v.destroy(); parent().innerHTML = ""
  }
  // The side on a right-to-left line that is not the document's first: bidiSpans gives line-relative offsets, the
  // find at tooltip.ts:684 compares them with the absolute position.
  {
    const calls: any[] = []
    const ext = hoverTooltip((view, pos, side) => { calls.push([pos, side]); return null }, {hoverTime: 10})
    const doc = "abc\n\u05d0\u05d1\u05d2\u05d3"
    const v = new EditorView({doc, extensions: [ext], parent: parent()})
    clock().advance(100)
    const r: any[] = []
    for (const pos of [5, 6]) {
      const c = v.coordsAtPos(pos)!
      for (const dx of [-2, 2]) {
        calls.length = 0
        const x = c.left + dx, y = c.top + 2
        const t = document.elementFromPoint(x, y) || document.body
        t.dispatchEvent(new MouseEvent("mousemove", {bubbles: true, clientX: x, clientY: y}))
        clock().advance(20)
        r.push([pos, dx, c.left, calls.slice()])
      }
    }
    const line = v.state.doc.line(2)
    out.rtlSecondLine = {spans: v.bidiSpans(line).map(s => [s.from, s.to, s.dir]), lineFrom: line.from, hits: r}
    v.destroy(); parent().innerHTML = ""
  }
  // What a MouseEvent built with a fractional coordinate reports.
  out.clientYRead = new MouseEvent("mousemove", {clientX: 22.5, clientY: 28.390625}).clientY
  return out
}
