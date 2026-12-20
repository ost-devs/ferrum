// Page probe of the tooltip chunk's (a) run (docs/parity/ferrum-view/cards/spec-auditor.md "tooltip (a)"): the tooltip
// plugin's placement (mirrors/cm6/view/src/tooltip.ts:268-379, tooltipPlugin.readMeasure and writeMeasure) and its
// view manager (tooltip.ts:24-80, TooltipViewManager) in the browser runner's page (800 by 600, the editor in
// #editor at 0,0 600 by 400, the test font). Each case mounts its own view, lets the clock run 100 ms (the measure
// frames), and reads the styles the plugin wrote on each tooltip node, the anchor's coordsAtPos, and the calls the
// tooltip views received.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/tooltip/probe-page-place.ts
import {EditorView, showTooltip, tooltips, Tooltip, TooltipView, getTooltip, repositionTooltips, ViewPlugin} from "@codemirror/view"
import {EditorState, StateField, StateEffect} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
let views: EditorView[] = []
function mount(doc: string, extensions: any[], ms = 100) {
  const v = new EditorView({doc, extensions, parent: parent()})
  views.push(v)
  clock().advance(ms)
  return v
}
function done() { for (const v of views) v.destroy(); views = []; parent().innerHTML = "" }
const log: string[] = []
function box(name: string, w: number, h: number, extra: Partial<TooltipView> = {}): TooltipView {
  const dom = document.createElement("div")
  // The size comes from a child: the plugin clears an inline height on the tooltip node itself (tooltip.ts:353-354).
  const inner = document.createElement("div")
  inner.style.width = w + "px"; inner.style.height = h + "px"
  dom.appendChild(inner)
  dom.setAttribute("data-name", name)
  return {dom, mount: () => log.push(name + ".mount"), update: () => log.push(name + ".update"),
          destroy: () => log.push(name + ".destroy"), positioned: (s: any) => log.push(name + ".positioned " + JSON.stringify(s)), ...extra}
}
const st = (dom: HTMLElement) => ({top: dom.style.top, left: dom.style.left, height: dom.style.height, position: dom.style.position,
  cls: [...dom.classList].join(" "), arrow: (dom.querySelector(".cm-tooltip-arrow") as HTMLElement | null)?.style.left ?? null})
const R = (r: any) => r && {left: r.left, right: r.right, top: r.top, bottom: r.bottom}
const tipOf = (name: string, pos: number, w: number, h: number, opts: Partial<Tooltip> = {}, extra: Partial<TooltipView> = {}): Tooltip =>
  ({pos, create: () => box(name, w, h, extra), ...opts})
const nodes = (v: EditorView) => [...v.dom.querySelectorAll(":scope > .cm-tooltip")].map(d => (d as HTMLElement).getAttribute("data-name"))
const DOC = "one two three\nfour five six\nseven eight\nnine"

function single(doc: string, tip: Tooltip, exts: any[] = []) {
  log.length = 0
  const v = mount(doc, [showTooltip.of(tip), ...exts])
  const dom = v.dom.querySelector(".cm-tooltip") as HTMLElement
  let anchor: any
  try { anchor = R(v.coordsAtPos(tip.pos)) } catch (e) { anchor = String(e) }
  const r = {anchor, scroller: R(v.scrollDOM.getBoundingClientRect()), style: st(dom), log: log.slice(),
             lineHeight: v.defaultLineHeight}
  done()
  return r
}

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  const small = (bottom: number, top = 0) => tooltips({tooltipSpace: () => ({left: 0, top, right: 800, bottom})})
  out.below = single(DOC, tipOf("t", 5, 100, 40))
  out.above = single(DOC, tipOf("t", 19, 100, 30, {above: true}))
  out.aboveRoom = single(DOC, tipOf("t", 33, 100, 20, {above: true}))
  out.aboveRoomArrowOffset = single(DOC, tipOf("t", 33, 100, 10, {above: true, arrow: true}, {offset: {x: 2, y: 3}}))
  out.inlineHeightCleared = (() => { const r = single(DOC, {pos: 5, create: () => { const dom = document.createElement("div"); dom.style.height = "30px"; return {dom} }}); return r })()
  out.arrowBelow = single(DOC, tipOf("t", 5, 100, 40, {arrow: true}))
  out.arrowAbove = single(DOC, tipOf("t", 19, 100, 30, {arrow: true, above: true}))
  out.offsetBelow = single(DOC, tipOf("t", 5, 100, 40, {}, {offset: {x: 5, y: 3}}))
  out.offsetAboveArrow = single(DOC, tipOf("t", 19, 100, 30, {above: true, arrow: true}, {offset: {x: 5, y: 3}}))
  // Above at line 1: no room above (space top 0), more below: flips.
  out.flipToBelow = single(DOC, tipOf("t", 5, 100, 40, {above: true}))
  out.strictAbove = single(DOC, tipOf("t", 5, 100, 40, {above: true, strictSide: true}))
  // Space 0..100: below line 2 there are about 100 - 49 px; a 80 px tooltip does not fit below and has less room above.
  out.noFlipLessRoom = single(DOC, tipOf("t", 19, 100, 80), [small(100)])
  out.resizeBelow = single(DOC, tipOf("t", 19, 100, 80), [small(100)])
  out.resizeFalse = single(DOC, tipOf("t", 19, 100, 80, {}, {resize: false}), [small(100)])
  out.tooSmallHidden = single(DOC, tipOf("t", 33, 100, 80), [small(80)])
  out.rightClamp = single(DOC, tipOf("t", 12, 300, 20), [tooltips({tooltipSpace: () => ({left: 0, top: 0, right: 200, bottom: 600})})])
  out.wider = single(DOC, tipOf("t", 12, 300, 20), [tooltips({tooltipSpace: () => ({left: 10, top: 0, right: 200, bottom: 600})})])
  out.leftClamp = single(DOC, tipOf("t", 0, 50, 20, {arrow: true}), [tooltips({tooltipSpace: () => ({left: 20, top: 0, right: 600, bottom: 600})})])
  out.rtl = single(DOC, tipOf("t", 5, 100, 40), [EditorView.contentAttributes.of({dir: "rtl"})])
  out.rtlArrowOffset = single(DOC, tipOf("t", 5, 100, 40, {arrow: true}, {offset: {x: 5, y: 0}}), [EditorView.contentAttributes.of({dir: "rtl"})])
  out.outsideSpace = single(DOC, tipOf("t", 5, 100, 40), [tooltips({tooltipSpace: () => ({left: 300, top: 0, right: 800, bottom: 600})})])
  out.outsideSpaceNoClip = single(DOC, tipOf("t", 5, 100, 40, {clip: false}), [tooltips({tooltipSpace: () => ({left: 300, top: 0, right: 800, bottom: 600})})])
  out.getCoords = single(DOC, tipOf("t", 5, 100, 40, {}, {getCoords: (pos: number) => ({left: 200.4, right: 201, top: 40, bottom: 50})}))
  out.getCoordsNull = single(DOC, tipOf("t", 5, 100, 40, {}, {getCoords: (pos: number) => null as any}))

  // Scrolled out of the visible area: a 60 px tall editor, line 6 of 10 is drawn but below the scroller.
  {
    const doc = Array.from({length: 10}, (_, i) => "line " + i).join("\n")
    const fixed = EditorView.theme({"&": {height: "60px"}, ".cm-scroller": {overflow: "auto"}})
    out.belowScroller = single(doc, tipOf("t", 6 * 7, 100, 20), [fixed])
    out.belowScrollerNoClip = single(doc, tipOf("t", 6 * 7, 100, 20, {clip: false}), [fixed])
  }

  // A position past the document: coordsAtPos throws in the read phase.
  {
    const errors: string[] = []
    out.pastEnd = single("abc", tipOf("t", 10, 100, 20), [EditorView.exceptionSink.of(e => errors.push(String(e)))])
    out.pastEnd.errors = errors
  }

  // Overlap: two tooltips at one position, both below.
  {
    log.length = 0
    const v = mount(DOC, [showTooltip.of(tipOf("a", 5, 100, 40)), showTooltip.of(tipOf("b", 5, 100, 40))])
    const d = [...v.dom.querySelectorAll(".cm-tooltip")] as HTMLElement[]
    out.overlap = {anchor: R(v.coordsAtPos(5)), dom: nodes(v), styles: d.map(e => [e.getAttribute("data-name"), st(e)])}
    done()
    const v2 = mount(DOC, [showTooltip.of(tipOf("a", 5, 100, 40)), showTooltip.of(tipOf("b", 5, 100, 40, {}, {overlap: true}))])
    out.overlapTrue = {styles: ([...v2.dom.querySelectorAll(".cm-tooltip")] as HTMLElement[]).map(e => [e.getAttribute("data-name"), st(e)])}
    done()
    const v3 = mount(DOC, [showTooltip.of(tipOf("a", 19, 100, 30, {above: true})), showTooltip.of(tipOf("b", 19, 100, 30, {above: true}))])
    out.overlapAbove = {anchor: R(v3.coordsAtPos(19)), styles: ([...v3.dom.querySelectorAll(".cm-tooltip")] as HTMLElement[]).map(e => [e.getAttribute("data-name"), st(e)])}
    done()
  }

  // The flip persists, and knownHeight: a field drives the space and the tooltip list.
  {
    const setSpace = StateEffect.define<number>()
    let space = 600
    const tip = tipOf("t", 19, 100, 80)
    const v = mount(DOC, [showTooltip.of(tip), tooltips({tooltipSpace: () => ({left: 0, top: 0, right: 800, bottom: space})})])
    const dom = v.dom.querySelector(".cm-tooltip") as HTMLElement
    const steps: any[] = [["600", st(dom)]]
    space = 100; repositionTooltips(v); clock().advance(50); steps.push(["100", st(dom), dom.getBoundingClientRect().height])
    space = 600; repositionTooltips(v); clock().advance(50); steps.push(["600 again", st(dom), dom.getBoundingClientRect().height])
    out.knownHeight = {anchor: R(v.coordsAtPos(19)), steps}
    done()
    // Flip that persists: above at line 2 with room, then space top moved down so above lacks room, then back.
    let top = 0
    const v2 = mount(DOC, [showTooltip.of(tipOf("t", 19, 100, 20, {above: true})), tooltips({tooltipSpace: () => ({left: 0, top, right: 800, bottom: 600})})])
    const d2 = v2.dom.querySelector(".cm-tooltip") as HTMLElement
    const s2: any[] = [["top 0", st(d2)]]
    top = 30; repositionTooltips(v2); clock().advance(50); s2.push(["top 30", st(d2)])
    top = 0; repositionTooltips(v2); clock().advance(50); s2.push(["top 0 again", st(d2)])
    out.flipPersists = {anchor: R(v2.coordsAtPos(19)), steps: s2}
    done()
  }

  // setLeftStyle: an anchor moved by half a pixel, then by 1.5 px.
  {
    let x = 200
    const v = mount(DOC, [showTooltip.of(tipOf("t", 5, 100, 20, {}, {getCoords: () => ({left: x, right: x, top: 40, bottom: 50})}))])
    const dom = v.dom.querySelector(".cm-tooltip") as HTMLElement
    const s: any[] = [[x, dom.style.left]]
    for (const nx of [200.5, 201, 201.5, 202.6, 199.6]) { x = nx; repositionTooltips(v); clock().advance(50); s.push([x, dom.style.left]) }
    out.setLeftStyle = s
    done()
  }

  // The manager: create identity, order, update/destroy calls, the DOM order, getTooltip.
  {
    const set = StateEffect.define<(Tooltip | null)[]>()
    const field = StateField.define<(Tooltip | null)[]>({create: () => [], update: (v, tr) => { for (const e of tr.effects) if (e.is(set)) v = e.value; return v },
      provide: f => showTooltip.computeN([f], s => s.field(f))})
    log.length = 0
    let n = 0
    const mk = (name: string, pos: number) => () => box(name + "#" + (++n), 50, 20)
    const cA = mk("A", 0), cB = mk("B", 5), cC = mk("C", 10)
    const A: Tooltip = {pos: 0, create: cA}, B: Tooltip = {pos: 5, create: cB}, C: Tooltip = {pos: 10, create: cC, above: true}
    const v = mount(DOC, [field])
    const steps: any[] = []
    const step = (name: string, tips: (Tooltip | null)[] | null) => {
      log.length = 0
      if (tips) v.dispatch({effects: set.of(tips)}); else v.dispatch({})
      clock().advance(50)
      const p = (v as any).plugins.map((x: any) => x.value).find((x: any) => x && x.manager && x.measureReq)
      steps.push({name, log: log.filter(l => !l.includes("positioned")), positioned: log.filter(l => l.includes("positioned")).length,
                  dom: nodes(v), above: p ? p.above.slice() : null,
                  getA: getTooltip(v, A) ? (getTooltip(v, A)!.dom.getAttribute("data-name")) : null})
    }
    step("A B", [A, B])
    step("same list again (new array, same elements)", [A, B])
    step("empty transaction", null)
    step("A null B", [A, null, B])
    step("C A B", [C, A, B])
    step("B A (reordered)", [B, A])
    step("A' (new object, same create)", [{pos: 3, create: cA}])
    step("A with new create", [{pos: 3, create: mk("A2", 3)}])
    step("two with one create", [{pos: 0, create: cB}, {pos: 5, create: cB}])
    step("one of the two (the create both share)", [{pos: 7, create: cB}])
    step("none", [])
    log.length = 0
    v.dispatch({effects: set.of([A, C])}); clock().advance(50)
    v.destroy(); views = []
    steps.push({name: "destroy", log: log.slice()})
    out.manager = steps
    parent().innerHTML = ""
  }

  // Initial side at construction, and tooltips present at construction are mounted with the editor in the document.
  {
    log.length = 0
    let attached: boolean[] = []
    const tip: Tooltip = {pos: 5, above: true, create: (view) => ({dom: document.createElement("div"), mount: (v: EditorView) => attached.push(v.dom.isConnected)})}
    const v = mount(DOC, [showTooltip.of(tip)])
    const dom = v.dom.querySelector(".cm-tooltip") as HTMLElement
    out.initialAbove = {style: st(dom), mountedAttached: attached, children: [...dom.children].map(c => c.className)}
    done()
  }

  // An arrow already present in the view's dom is not added twice.
  {
    const tip: Tooltip = {pos: 5, arrow: true, create: () => { const dom = document.createElement("div"); const a = document.createElement("div"); a.className = "cm-tooltip-arrow"; dom.appendChild(a); return {dom} }}
    const v = mount(DOC, [showTooltip.of(tip)])
    out.arrowPresent = [...(v.dom.querySelector(".cm-tooltip") as HTMLElement).children].map(c => c.className)
    done()
  }

  // No tooltips: no measure request is made by the plugin (the plugin exists only when the facet has a provider).
  {
    const v = mount(DOC, [showTooltip.of(null)])
    const p = (v as any).plugins.map((x: any) => x.value).find((x: any) => x && x.manager && x.measureReq)
    out.nullOnly = {plugin: !!p, tooltips: p ? p.manager.tooltips.length : null, reqs: (v as any).measureRequests.length}
    repositionTooltips(v)
    out.nullOnly.reqsAfterReposition = (v as any).measureRequests.length
    done()
    const v2 = mount(DOC, [])
    repositionTooltips(v2)
    out.noPlugin = {getTooltip: getTooltip(v2, {pos: 0, create: () => box("x", 1, 1)})}
    done()
  }
  return out
}
