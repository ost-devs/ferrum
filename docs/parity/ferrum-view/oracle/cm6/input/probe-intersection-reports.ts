// Page probe (tools/cm6/page_probe.ts), run "Kept lines" (docs/parity/ferrum-view/cards/spec-auditor.md "kept lines: input"):
// whether the browser ever calls an IntersectionObserver's callback with no entry, the only report on which the mutants 1520
// and 1526 of docs/parity/ferrum-view/raw/input-mutants.jsonl differ from cm6 (mirrors/cm6/view/src/domobserver.ts:123, :131:
// `entries.length > 0`).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/input/probe-intersection-reports.ts
// `raw`: the lengths each callback of two observers of one element got, the element moved out of the window and
// back, where the callback that runs first empties its queue (takeRecords), stops it (disconnect), stops it watching
// the element (unobserve), removes the element, or does nothing. `tall`: the pixels of a content of 22398 px in
// the window, as each report's ratio gives them, at each place its top moves to (the fixtures I.tall, I.tallEdge of
// gen-fix-8.ts). `cm6`: the lengths the callbacks of the observers cm6 made
// got (content, gaps) over a view's life: mounted, moved out and in with no scroll, a gap brought into the window, the state
// replaced, a second view, both destroyed while the browser has a report to give.
// Printed on Chromium of the runner, 2026-12-31: no call with 0 entries.
import {EditorView} from "@codemirror/view"
import {EditorState} from "@codemirror/state"

/** ms of real time: the runner's clock replaces setTimeout, and an event's timeStamp and a message channel's turns are real. */
const now = () => new Event("x").timeStamp
const frame = () => new Promise<void>(done => {
  const c = new MessageChannel, t0 = now()
  c.port1.onmessage = () => { if (now() - t0 >= 60) done(); else c.port2.postMessage(0) }
  c.port2.postMessage(0)
})

;(globalThis as any).__probe = async () => {
  const slot = document.getElementById("editor")!, out: any = {raw: {}, cm6: {}}
  for (const act of ["nothing", "takeRecords", "disconnect", "unobserve", "remove"]) {
    const el = slot.appendChild(document.createElement("div")); el.style.cssText = "position: absolute; top: 0; width: 10px; height: 10px"
    const calls: any[] = []
    // whichever callback runs first acts on the other observer, whose own report is due in the same step
    const pair: IntersectionObserver[] = []
    let armed = false, acted = false
    const make = (i: number) => new IntersectionObserver(es => {
      calls.push([i, es.length])
      if (!armed || acted) return
      acted = true
      const other = pair[1 - i]
      if (act == "takeRecords") calls.push(["taken", other.takeRecords().length])
      else if (act == "disconnect") other.disconnect()
      else if (act == "unobserve") other.unobserve(el)
      else if (act == "remove") el.remove()
    }, {threshold: [0, .001]})
    pair.push(make(0), make(1))
    for (const o of pair) o.observe(el)
    await frame(); armed = true
    el.style.top = "3000px"; await frame(); acted = false; calls.push("back"); el.style.top = "0"; await frame()
    for (const o of pair) o.disconnect()
    el.remove()
    out.raw[act] = calls
  }
  const tall = slot.appendChild(document.createElement("div")); tall.style.cssText = "position: absolute; width: 600px; height: 22398px"
  let got: any[] = []
  const watch = new IntersectionObserver(es => { for (const e of es) got.push(+(e.intersectionRatio * 22398).toFixed(1)) }, {threshold: [0, .001]})
  tall.style.top = "3000px"; watch.observe(tall); await frame()
  out.tall = {start: got}
  for (const y of [590, 500, 590, 3000, 600, 590, 500, 590, 600, 3000, 577, 578, 3000]) { got = []; tall.style.top = y + "px"; await frame(); out.tall[Object.keys(out.tall).length + " top " + y] = got }
  watch.disconnect(); tall.remove()
  const Real = window.IntersectionObserver, lengths: number[] = []
  let stage = ""
  const count: Record<string, number[]> = {}
  window.IntersectionObserver = class extends Real { constructor(f: any, o?: any) { super((es, ob) => { lengths.push(es.length); (count[stage] ??= []).push(es.length); f(es, ob) }, o) } } as any
  const doc = Array.from({length: 1000}, () => "x").join("\n"), clock = (globalThis as any).__ferrumClock
  const at = async (name: string, f: () => void) => { stage = name; f(); await frame(); clock.advance(100); await frame() }
  let a!: EditorView, b!: EditorView
  await at("mounted", () => { a = new EditorView({doc, parent: slot}) })
  await at("moved out", () => { slot.style.top = "3000px" })
  await at("moved in", () => { slot.style.top = "0" })
  await at("a gap in", () => { slot.style.top = "-3000px" })
  await at("the state replaced", () => { a.setState(EditorState.create({doc: doc + "\ny"})); slot.style.top = "-1000px" })
  await at("a second view", () => { b = new EditorView({doc, parent: slot}); slot.style.top = "0" })
  await at("moved up", () => { slot.style.top = "-3000px" })
  await at("destroyed with a report due", () => { slot.style.top = "3000px"; a.destroy(); b.destroy() })
  window.IntersectionObserver = Real
  out.cm6 = {count, calls: lengths.length, least: Math.min(...lengths)}
  return out
}
