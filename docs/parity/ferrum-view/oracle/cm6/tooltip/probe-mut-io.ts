// Page probe of the tooltip part 1 survivor run (docs/parity/ferrum-view/cards/spec-auditor.md "tooltip part 1,
// survivors"): which IntersectionObserver reports cm6's tooltip plugin receives (mirrors/cm6/view/src/tooltip.ts:179-183)
// for a 60 by 20 tooltip placed inside the window, with ResizeObserver removed. window.IntersectionObserver is wrapped
// before the view is built so that each call of the plugin's callback is logged with its entries' ratios and the
// runner's clock; the probe then waits (real time, 20000 message-channel turns) for the browser to deliver reports.
// Recorded result (2026-12-26): placed "24px"; afterWait [{now: 100, ratios: [1]}, {now: 100, ratios: [1]}]: two
// reports of one entry each, both of ratio 1, delivered at the runner's clock 100 (it did not move while waiting).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/tooltip/probe-mut-io.ts
import {EditorView, showTooltip} from "@codemirror/view"

;(globalThis as any).__probe = async () => {
  const clock = (globalThis as any).__ferrumClock
  const log: any[] = []
  ;(window as any).ResizeObserver = undefined
  const IO = window.IntersectionObserver
  ;(window as any).IntersectionObserver = class extends IO {
    constructor(cb: IntersectionObserverCallback, opts?: IntersectionObserverInit) {
      super((entries, obs) => { log.push({now: Date.now() % 100000, ratios: entries.map(e => e.intersectionRatio)}); cb(entries, obs) }, opts)
    }
  }
  const create = () => { const dom = document.createElement("div"); dom.style.width = "60px"; dom.style.height = "20px"; return {dom} }
  const view = new EditorView({doc: "one two three\nfour", parent: document.getElementById("editor")!,
    extensions: [showTooltip.of({pos: 5, create})]})
  clock.advance(100)
  const placed = (view.dom.querySelector(".cm-tooltip") as HTMLElement).style.top
  const turns = (count: number) => new Promise(r => { const ch = new MessageChannel(); let n = 0
    ch.port1.onmessage = () => { if (++n > count) r(null); else ch.port2.postMessage(0) }; ch.port2.postMessage(0) })
  await turns(20000)
  const afterWait = log.slice()
  clock.advance(100)
  return {placed, afterWait, top: (view.dom.querySelector(".cm-tooltip") as HTMLElement).getBoundingClientRect().top}
}
