// Page probe of the view part 2 survivor run (docs/parity/ferrum-view/cards/spec-auditor.md "view part 2, survivors:
// dom.ts lines 216 to 234"): what the forced sides of two survived mutants of scrollRectIntoView
// (mirrors/cm6/view/src/dom.ts) would do in the page, and what cm6 itself gives on the same pages.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/view/probe-mut-2.ts
// Cases:
//   plusZeroLeft: a 100 x 100 px scroller (overflow auto, content 1000 x 1000 px) with transform scale(s) for s 1, 0.7,
//     1.3, scrolled to scrollLeft 333: scrollLeft before and after `scrollLeft += 0 / s` (the write at dom.ts:218 with
//     moveX 0, as raw/view-mutants.jsonl id 85, dom.ts:216 if T, makes it);
//   plusNaNLeft: the same at scale 1 after `scrollLeft += 0 / 0` (moveX 0 over a scale of 0: NaN);
//   scaleZeroX: a scroller with transform scale(0, 1) at scrollLeft 500: getBoundingClientRect width, offsetWidth, and
//     scrollRectIntoView (cm6) with a rectangle below its box, x and y "nearest", margins 0: [scrollLeft, scrollTop]
//     before and after the call;
//   documentNode: the node the walk reaches above <html> (nodeType) and its `host` (dom.ts:234-235 read on it, as
//     id 107, dom.ts:234 if T, makes it).
// Observed (Chrome 156, linux): plusZeroLeft 333 stays 333 at each scale; plusNaNLeft 333 gives 0; scaleZeroX width 0,
// offsetWidth 100, [500, 0] gives [500, 208]; documentNode nodeType 9, host undefined.
import {scrollRectIntoView} from "../../../../../../.harness/view/cm6/view/src/dom"

function box(transform: string) {
  const host = document.getElementById("editor")!
  host.textContent = ""
  const sc = document.createElement("div")
  sc.style.cssText = `position: absolute; left: 0; top: 0; width: 100px; height: 100px; overflow: auto; transform-origin: 0 0; transform: ${transform}`
  const inner = document.createElement("div"); inner.style.cssText = "width: 1000px; height: 1000px"
  sc.appendChild(inner); host.appendChild(sc)
  const span = document.createElement("span"); inner.appendChild(span)
  return {sc, span}
}

;(globalThis as any).__probe = () => {
  const plusZeroLeft: any = {}
  for (const s of [1, 0.7, 1.3]) {
    const {sc} = box(`scale(${s})`)
    sc.scrollLeft = 333
    const before = sc.scrollLeft
    sc.scrollLeft += 0 / s
    plusZeroLeft[s] = [before, sc.scrollLeft]
  }
  const z = box("scale(1)")
  z.sc.scrollLeft = 333
  const nb = z.sc.scrollLeft
  z.sc.scrollLeft += 0 / 0
  const plusNaNLeft = [nb, z.sc.scrollLeft]
  const {sc, span} = box("scale(0, 1)")
  sc.scrollLeft = 500
  const r = sc.getBoundingClientRect(), before = [sc.scrollLeft, sc.scrollTop]
  scrollRectIntoView(span, {left: r.left, right: r.left, top: r.top + 300, bottom: r.top + 308}, [], 1, "nearest", "nearest", 0, 0, true)
  const scaleZeroX = {rectWidth: r.width, offsetWidth: sc.offsetWidth, before, after: [sc.scrollLeft, sc.scrollTop]}
  document.getElementById("editor")!.textContent = ""
  const documentNode = {nodeType: document.documentElement.parentNode!.nodeType, host: String((document.documentElement.parentNode as any).host)}
  return {plusZeroLeft, plusNaNLeft, scaleZeroX, documentNode}
}
