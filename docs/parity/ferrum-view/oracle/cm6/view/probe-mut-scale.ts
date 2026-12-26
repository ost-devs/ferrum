// Page probe of the view part 1 survivor run (docs/parity/ferrum-view/cards/spec-auditor.md "view part 1, survivors:
// dom.ts lines 141 to 215"): what an element's scroll offset does when scrollRectIntoView's write at
// mirrors/cm6/view/src/dom.ts:213 (`cur.scrollTop += moveY / scaleY`) runs with moveY 0, as the mutant of
// raw/view-mutants.jsonl id 83 (dom.ts:211 if T) makes it, and what cm6 itself gives on the scrollers involved.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/view/probe-mut-scale.ts
// Cases:
//   plusZero: a 100 x 100 px scroller (overflow auto, content 1000 x 1000 px) with transform scale(s) for s 1, 0.7,
//     1.3, scrolled to scrollTop 333: scrollTop before and after `scrollTop += 0 / s`;
//   plusNaN: the same at scale 1 after `scrollTop += 0 / 0` (moveY 0 over a scale of 0: NaN);
//   scaleZero: a scroller with transform scale(1, 0) at scrollTop 500: getBoundingClientRect height, offsetHeight,
//     and scrollRectIntoView (cm6) with a rectangle right of its box, x and y "nearest", margins 0: [scrollLeft,
//     scrollTop] after the call.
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
  const plusZero: any = {}
  for (const s of [1, 0.7, 1.3]) {
    const {sc} = box(`scale(${s})`)
    sc.scrollTop = 333
    const before = sc.scrollTop
    sc.scrollTop += 0 / s
    plusZero[s] = [before, sc.scrollTop]
  }
  const z = box("scale(1)")
  z.sc.scrollTop = 333
  const nb = z.sc.scrollTop
  z.sc.scrollTop += 0 / 0
  const plusNaN = [nb, z.sc.scrollTop]
  const {sc, span} = box("scale(1, 0)")
  sc.scrollTop = 500
  const r = sc.getBoundingClientRect(), before = [sc.scrollLeft, sc.scrollTop]
  scrollRectIntoView(span, {left: r.left + 300, right: r.left + 308, top: r.top, bottom: r.top}, [], 1, "nearest", "nearest", 0, 0, true)
  return {plusZero, plusNaN, scaleZero: {rectHeight: r.height, offsetHeight: sc.offsetHeight, before, after: [sc.scrollLeft, sc.scrollTop]}}
}
