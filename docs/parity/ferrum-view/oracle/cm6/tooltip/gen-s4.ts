// S4 generator of chunk `tooltip` (ferrum-view): the fixtures the tooltip matcher (docs/parity/ferrum-view/cards/spec-auditor.md
// "tooltip matcher", S4 item 2) added to settle the entries of docs/parity/ferrum-view/raw/tooltip-blind.jsonl that the
// pairing (tools/blind_pair.py) printed, to give fixtures to the branches S2 left to a golden_note (iOS, the window's
// resize, a browser without ResizeObserver or IntersectionObserver), and to reach the coverage sites of the chunk's
// scope. It appends to docs/parity/ferrum-view/fixtures/tooltip.jsonl after gen.ts's F0345 (fixtureWriter(path,
// false), ids from F0346); oracle/cm6/order.json runs it after gen.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/tooltip/gen-s4.ts
// (with DRY=1 it prints the outputs and writes nothing). Each fixture is a program of interp.ts (its header documents
// every op; the ops S4 added are under "Ops of S4"), run in the page of tools/cm6/browser.ts, each program in a fresh
// document and realm, on the page of the input's `platform` (linux when absent; ios and safari for browser.ios and
// browser.safari, read once at module load, mirrors/cm6/view/src/browser.ts). The pointer's x and y are data of the
// input, taken from cm6's coordsAtPos in runs of the same document this generator does not record (`measure`); each
// fixture's output repeats the rectangles it aimed at.
//
// Seed: none: every case is fixed (no draw from rng); the text variants are ascii and astral (U+1D400 before the
// positions) where an input or an output holds a position.
// Count: the cases below times their variants and platforms (the run prints the last id).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input, single element, many: an editor without ResizeObserver or IntersectionObserver (O.*); one tooltip
//     (most cases), two at once (S.parentScaled, T.*), a hover host of two sections (T.sections);
//   equal and duplicate elements, the same object reused: the source's array object kept unchanged while the field
//     holds mapped copies (N.original);
//   adjacent, overlapping, nested: tooltips at the start, inside and end of a replaced range and of a block widget
//     (A.replaced, A.block); a pointer on either half of the character before a soft-wrap point (H.wrap);
//   boundaries: the soft-wrap position as an anchor (A.wrap); a space whose room below is between the default line
//     height and the anchor line's height, and under the default (A.tallLine); a pointer in a line's top padding
//     (H.linePadding); a pointer below the text within and beyond the doubled top padding (H.paddingOverRange);
//   consumer and extreme values: the window resized to 500 by 300 and the editor destroyed before another resize
//     (R.*); a root narrowed to 400 px and centered, with and without `scrollbar-gutter: stable` (G.*); a parent scaled
//     by 2 and an unsized parent in absolute mode (S.*); a tooltip wider than the space in a right-to-left editor
//     (W.rtlWide); a transformed editor under the Safari and Linux pages, before and after the first placement (P.*);
//     iOS with and without a configured position "fixed" (I.*); a tooltip whose create throws (H.crashedPlugin);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the ascii and astral variants; anchors at every position of a
//     combining cluster and of a ZWJ emoji sequence (C.insideCluster); CRLF, lone CR and U+2028 are covered by gen.ts's
//     variants and turn nothing in the code these cases reach;
//   100 times the typical size: none here (gen.ts's large.offViewport and hover.large).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/tooltip.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 346
const DRY = !!process.env.DRY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "tooltip") ITEM[r.id] = r.item_id }
const V = (...xs: string[]) => xs.map(x => "view." + x)

// --- program builders (as gen.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const rec = (o: any) => op("record", {of: o})
const lst = (xs: any[]) => op("list", {of: xs})

class P {
  steps: any[] = []
  out: Record<string, any> = {}
  let(as: string, e: any) { this.steps.push(e.op == "map" ? {op: "let", value: e, as} : {...e, as}); return $(as) }
  o(as: string, e: any) { const r = this.let(as, e); this.out[as] = r; return r }
  do(e: any) { this.steps.push(e) }
  adv(ms = 100) { this.do(op("clock.advance", {ms})) }
  move(x: number, y: number) { this.do(op("input.mouse", {type: "mouseMoved", x, y, button: "none"})) }
  /** page.resize, then a pointer move outside the editor: the browser delivers the resize event at a rendering step,
   * which the settle after one between op does not always reach (probe-s4-resize.mts: without the second between op
   * and without ResizeObserver the listener ran in 1 of 3 runs); the second between op lets it arrive before the clock moves. */
  resize(width: number, height: number, x: number, y: number) { this.do(op("page.resize", {width, height})); this.move(x, y) }
}
const box = (name: string, a: any = {}) => op("create.box", {name, ...a})
const tip = (pos: any, create: any, options?: any) => op("tooltip.make", {pos, create, ...(options ? {options} : {})})
const show = (t: any) => op("ext.showTooltip", {tooltip: t})
const theme = (spec: any, dark?: boolean) => op("ext.theme", {spec, ...(dark !== undefined ? {dark} : {})})
const spaceExt = (cell: any) => op("ext.tooltips", {config: rec({tooltipSpace: op("fn.space", {cell})})})
const V_ = $("v")
const styles = (root?: any) => op("tooltips.styles", {view: V_, ...(root ? {root} : {})})
const coordsAt = (pos: number, side?: number) => op("view.coordsAtPos", {view: V_, pos, ...(side !== undefined ? {side} : {})})
const take = (log: string) => op("log.take", {of: $(log)})
function mount(p: P, doc: string, exts: any[], view = "v") { p.let(view, op("view.mount", {doc, extensions: exts})); p.adv() }

const DOC_P = "one two three\nfour five six\nseven eight\nnine"
const DOC_H = "hello world\nsecond line here\nthird"
const ASTRAL = "\u{1D400}"
const VARIANTS: Record<string, {pre: string, sh: number}> = {ascii: {pre: "", sh: 0}, astral: {pre: ASTRAL, sh: 2}}
const WRAP_BASE = "alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi omicron pi rho sigma tau upsilon phi"

type Ctx = {variant: string, measure: (steps: any[], out: any) => Promise<any>}
type Case = {name: string, behaviors: string[], variants?: string[], platforms?: string[], note?: string,
  build: (p: P, c: Ctx) => void | Promise<void>}
const cases: Case[] = []
const C = (c: Case) => cases.push(c)

// ===================================================================== R: the window's resize (tooltip.ts:185, :257)
C({name: "R.windowResize", behaviors: V("tooltipPlugin.constructor.B2", "tooltipPlugin.measureSoon.B1", "tooltipConfig.combine.B3",
  "windowSpace.B1", "tooltipPlugin.destroy.B1"),
  note: "page.resize to 500 by 300 at t 100: measureSoon's timer at t 150, the measure at the next frame (t 160); after view.destroy a second resize places nothing",
  build: p => {
    p.let("log", lst([]))
    p.let("t", tip(5, box("t", {width: 100, height: 40, log: $("log"), methods: ["positioned", "destroy"]})))
    mount(p, DOC_P, [show($("t"))])
    p.o("log0", take("log"))
    p.resize(500, 300, 490, 290)
    p.adv(40); p.o("log40", take("log"))
    p.adv(10); p.o("log50", take("log"))
    p.adv(16); p.o("log66", take("log"))
    p.o("styles", styles())
    p.do(op("view.destroy", {view: V_}))
    p.o("logDestroy", take("log"))
    p.resize(400, 300, 390, 290)
    p.adv(100); p.o("logAfterDestroyResize", take("log"))
  }})
C({name: "R.windowResizeFlips", behaviors: V("tooltipPlugin.constructor.B2", "windowSpace.B1", "Tooltip.above.B1", "TooltipView.resize.B1"),
  note: "a 200 px tall tooltip below line 2: the window becomes 800 by 150, the space's bottom follows clientHeight",
  build: p => {
    p.let("log", lst([]))
    p.let("t", tip(19, box("t", {width: 100, height: 200, log: $("log"), methods: ["positioned"]})))
    mount(p, DOC_P, [show($("t"))])
    p.o("anchor", coordsAt(19))
    p.o("before", styles()); p.o("log0", take("log"))
    p.resize(800, 150, 700, 140)
    p.adv(100)
    p.o("after", styles()); p.o("log1", take("log"))
  }})

// ===================================================================== O: no ResizeObserver, no IntersectionObserver (tooltip.ts:173, :179)
C({name: "O.noResizeObserver", behaviors: V("tooltipPlugin.constructor.B2", "tooltipPlugin.measureSoon.B1"),
  note: "window.ResizeObserver undefined before the view is built: a tooltip's size change is not observed; a window resize still re-places it",
  build: p => {
    p.do(op("page.removeGlobal", {name: "ResizeObserver"}))
    p.let("log", lst([]))
    p.let("t", tip(5, box("t", {width: 100, height: 40, log: $("log"), methods: ["positioned"]}), {above: true}))
    mount(p, DOC_P, [show($("t"))])
    p.o("placed", styles()); p.o("log0", take("log"))
    p.do(op("tooltips.setSize", {view: V_, index: 0, width: 100, height: 80}))
    p.adv(200)
    p.o("afterSetSize", styles()); p.o("log1", take("log"))
    p.resize(800, 500, 700, 490)
    p.adv(100)
    p.o("afterResize", styles()); p.o("log2", take("log"))
  }})
for (const [name, removed] of [["O.noIntersectionObserver", ["IntersectionObserver"]], ["O.noResizeObserverTall", ["ResizeObserver"]],
  ["O.noObservers", ["ResizeObserver", "IntersectionObserver"]]] as const)
  C({name, behaviors: V("tooltipPlugin.constructor.B3", "tooltipPlugin.constructor.B2", "tooltipPlugin.measureSoon.B1"),
    note: "as gen.ts observer.intersection (a 700 px tall tooltip partly outside the window, resize false) with window." + removed.join(" and window.") + " undefined before the view is built",
    build: p => {
      for (const g of removed) p.do(op("page.removeGlobal", {name: g}))
      p.let("log", lst([]))
      p.let("t", tip(5, box("t", {width: 100, height: 700, log: $("log"), methods: ["positioned"], resize: false})))
      mount(p, DOC_P, [show($("t"))])
      p.o("placed", styles()); p.o("log0", take("log"))
      p.move(700, 500)
      p.adv(49); p.o("log49", take("log"))
      p.adv(17); p.o("log66", take("log"))
      p.adv(100); p.o("log166", take("log"))
    }})

// ===================================================================== I: iOS forces absolute (tooltip.ts:143)
for (const [name, cfg] of [["I.default", null], ["I.fixedConfigured", {position: "fixed"}]] as const)
  C({name, platforms: ["ios"], behaviors: V("tooltipConfig.combine.B1", "tooltipPlugin.writeMeasure.B6", "tooltipPlugin.readMeasure.B4"),
    build: p => {
      p.let("t", tip(5, box("t", {width: 100, height: 40})))
      mount(p, DOC_P, [show($("t")), ...(cfg ? [op("ext.tooltips", {config: cfg})] : [])])
      p.o("anchor", coordsAt(5)); p.o("metrics", op("view.metrics", {view: V_})); p.o("styles", styles())
    }})

// ===================================================================== P: fixed positioning's fallback (tooltip.ts:270-284, :314-318)
const TRANSLATE = {"&": {transform: "translate(10px, 20px)"}}
for (const platform of ["safari", "linux"])
  for (const [name, transformed] of [["P.plain", false], ["P.translated", true]] as const)
    C({name, platforms: [platform], behaviors: V("tooltipPlugin.readMeasure.B3", "tooltipPlugin.writeMeasure.B10", "tooltipPlugin.writeMeasure.B6"),
      build: p => {
        p.let("t", tip(5, box("t", {width: 100, height: 40})))
        mount(p, DOC_P, [show($("t")), ...(transformed ? [theme(TRANSLATE)] : [])])
        p.o("anchor", coordsAt(5)); p.o("metrics", op("view.metrics", {view: V_})); p.o("styles", styles())
        p.o("rects", op("tooltips.rects", {view: V_}))
      }})
for (const platform of ["safari", "linux"])
  C({name: "P.translatedAfterPlacement", platforms: [platform],
    behaviors: V("tooltipPlugin.readMeasure.B3", "tooltipPlugin.writeMeasure.B10", "repositionTooltips.B1"),
    note: "the editor is translated by a reconfiguration after the tooltip was placed; then repositionTooltips; then a second tooltip is added and the first removed",
    build: p => {
      p.let("comp", op("compartment.make"))
      p.let("list", op("tooltipList.make"))
      p.let("t", tip(5, box("t", {width: 100, height: 40})))
      p.let("u", tip(19, box("u", {width: 100, height: 40})))
      mount(p, DOC_P, [op("tooltipList.ext", {of: $("list")}), op("compartment.of", {comp: $("comp"), ext: theme({})})])
      p.do(op("view.dispatch", {view: V_, spec: rec({effects: op("tooltipList.effect", {of: $("list"), tooltips: lst([$("t")])})})}))
      p.adv()
      p.o("placed", styles())
      p.do(op("view.dispatch", {view: V_, spec: rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: theme(TRANSLATE)})})}))
      p.adv()
      p.o("afterTransform", styles()); p.o("rectsAfterTransform", op("tooltips.rects", {view: V_}))
      p.do(op("repositionTooltips", {view: V_})); p.adv()
      p.o("afterReposition", styles())
      p.do(op("view.dispatch", {view: V_, spec: rec({effects: op("tooltipList.effect", {of: $("list"), tooltips: lst([$("u")])})})}))
      p.adv()
      p.o("anchorU", coordsAt(19)); p.o("afterNewTooltip", styles()); p.o("rectsAfterNewTooltip", op("tooltips.rects", {view: V_}))
    }})

// ===================================================================== S: absolute mode's scale (tooltip.ts:286-295, :352, :361-363)
const PARENT_CSS = "position:absolute;left:0;top:420px;width:300px;height:100px;transform:scale(2);transform-origin:0 0"
for (const [name, css] of [["S.parentScaled", PARENT_CSS], ["S.parentUnsized", null]] as const)
  C({name, behaviors: V("tooltipPlugin.readMeasure.B4", "tooltipPlugin.writeMeasure.B6", "TooltipView.resize.B1", "tooltipConfig.combine.B2"),
    note: "tooltips({position: 'absolute', parent, tooltipSpace: 0..800 by 0..150}); t fits below line 1, u (300 px tall) is limited below line 2",
    build: p => {
      p.let("par", op("page.container", css ? {style: css} : {}))
      p.let("t", tip(5, box("t", {width: 100, height: 40})))
      p.let("u", tip(19, box("u", {width: 100, height: 300}), {overlap: true}))
      p.let("cell", op("cell.make", {value: {left: 0, top: 0, right: 800, bottom: 150}}))
      mount(p, DOC_P, [show($("t")), show($("u")),
        op("ext.tooltips", {config: rec({position: "absolute", parent: $("par"), tooltipSpace: op("fn.space", {cell: $("cell")})})})])
      p.o("anchorT", coordsAt(5)); p.o("anchorU", coordsAt(19))
      p.o("styles", styles($("par"))); p.o("rects", op("tooltips.rects", {view: V_, root: $("par")}))
    }})
C({name: "S.editorScaledLimited", behaviors: V("tooltipPlugin.readMeasure.B4", "TooltipView.resize.B1", "tooltipPlugin.writeMeasure.B6"),
  note: "tooltips({position: 'absolute'}) in an editor scaled by 1.5 (viewState scaleX, scaleY), a 300 px tall tooltip limited by a space 150 px tall",
  build: p => {
    p.let("t", tip(5, box("t", {width: 100, height: 300})))
    p.let("cell", op("cell.make", {value: {left: 0, top: 0, right: 800, bottom: 150}}))
    mount(p, DOC_P, [show($("t")), theme({"&": {transform: "scale(1.5)", transformOrigin: "0 0"}}),
      op("ext.tooltips", {config: rec({position: "absolute", tooltipSpace: op("fn.space", {cell: $("cell")})})})])
    p.o("anchor", coordsAt(5)); p.o("metrics", op("view.metrics", {view: V_}))
    p.o("styles", styles()); p.o("rects", op("tooltips.rects", {view: V_}))
  }})

// ===================================================================== G: the root's scrollbar gutter (tooltip.ts:124-139, :298)
for (const [name, css] of [
  ["G.stableNarrowCentered", "scrollbar-gutter: stable; width: 400px; margin: 0 auto"],
  ["G.narrowCenteredNoGutter", "width: 400px; margin: 0 auto"],
  ["G.stableMarginLeft", "scrollbar-gutter: stable; margin-left: 30px"],
  ["G.stableBothEdges", "scrollbar-gutter: stable both-edges"],
  ["G.stableScrolledX", "scrollbar-gutter: stable; width: 1600px"],
] as const)
  C({name, behaviors: V("windowSpace.B1", "tooltipConfig.combine.B3", "tooltipPlugin.writeMeasure.B6", "Tooltip.clip.B1"),
    note: "the root's style set before the view is built; a tooltip with clip false at pos 5, positioned logs the default space" +
      (name == "G.stableScrolledX" ? "; then the window scrolled 100 px right (scrollX 100) and repositionTooltips" : ""),
    build: p => {
      p.do(op("page.rootStyle", {css}))
      p.let("log", lst([]))
      p.let("t", tip(5, box("t", {width: 100, height: 40, log: $("log"), methods: ["positioned"]}), {clip: false}))
      mount(p, DOC_P, [show($("t"))])
      p.o("anchor", coordsAt(5)); p.o("styles", styles()); p.o("positioned", take("log"))
      if (name == "G.stableScrolledX") {
        p.do(op("page.scrollX", {x: 100}))
        p.do(op("repositionTooltips", {view: V_})); p.adv()
        p.o("anchorScrolled", coordsAt(5)); p.o("stylesScrolled", styles()); p.o("logScrolled", take("log"))
      }
    }})

// ===================================================================== T: the base theme (tooltip.ts:401-462)
const NODE_PROPS = ["zIndex", "boxSizing", "borderTopWidth", "borderTopStyle", "borderTopColor", "borderLeftWidth", "backgroundColor", "color"]
const ARROW_PROPS = ["height", "width", "position", "zIndex", "overflow", "top", "bottom"]
const PSEUDO_PROPS = ["content", "position", "width", "height", "borderLeftWidth", "borderLeftStyle", "borderLeftColor", "borderRightWidth",
  "borderRightColor", "borderTopWidth", "borderTopColor", "borderBottomWidth", "borderBottomColor", "top", "bottom"]
const themeOut = (p: P, i: number, tag: string) => {
  p.o(tag + "Node", op("tooltips.computed", {view: V_, index: i, props: NODE_PROPS}))
  p.o(tag + "Arrow", op("tooltips.computed", {view: V_, index: i, selector: ".cm-tooltip-arrow", props: ARROW_PROPS}))
  p.o(tag + "Before", op("tooltips.computed", {view: V_, index: i, selector: ".cm-tooltip-arrow", pseudo: "::before", props: PSEUDO_PROPS}))
  p.o(tag + "After", op("tooltips.computed", {view: V_, index: i, selector: ".cm-tooltip-arrow", pseudo: "::after", props: PSEUDO_PROPS}))
}
for (const dark of [false, true])
  C({name: dark ? "T.dark" : "T.light", behaviors: V("tooltipPlugin.writeMeasure.B9", "tooltipPlugin.createTooltip.B2", "Tooltip.arrow.B1"),
    note: "two tooltips with arrows: t below line 1, u above line 3; the computed styles of each node, its arrow and the arrow's ::before and ::after",
    build: p => {
      p.let("t", tip(5, box("t", {width: 100, height: 20}), {arrow: true}))
      p.let("u", tip(33, box("u", {width: 100, height: 20}), {arrow: true, above: true}))
      mount(p, DOC_P, [show($("t")), show($("u")), ...(dark ? [theme({}, true)] : [])])
      p.o("styles", styles())
      themeOut(p, 0, "first"); themeOut(p, 1, "second")
    }})
C({name: "T.sections", behaviors: V("HoverTooltipHost.createHostedView.B1", "tooltipPlugin.writeMeasure.B9"),
  note: "activateHover with a source answering two tooltips: the host's two sections, light theme",
  build: p => {
    p.let("calls", lst([]))
    p.let("src", op("source.make", {calls: $("calls"), answer: "many", tips: [{create: box("a", {text: "a"})}, {create: box("b", {text: "b"})}]}))
    p.let("ext", op("ext.hoverTooltip", {source: $("src")}))
    mount(p, DOC_H, [$("ext")])
    p.do(op("activateHover", {view: V_, pos: 2, side: 1})); p.adv()
    p.o("host", op("hover.host", {view: V_}))
    const SEC = ["borderTopWidth", "borderTopStyle", "borderTopColor"]
    p.o("section1", op("tooltips.computed", {view: V_, index: 0, selector: ".cm-tooltip-section:nth-child(1)", props: SEC}))
    p.o("section2", op("tooltips.computed", {view: V_, index: 0, selector: ".cm-tooltip-section:nth-child(2)", props: SEC}))
  }})

// ===================================================================== A: anchors on a wrap point, a replaced range, a tall line (tooltip.ts:305, :350)
async function wrapPos(c: Ctx, doc: string, exts: any[]) {
  // the first position whose coordsAtPos(pos, 1) lies on a lower visual line than position 0's
  const steps: any[] = [{...op("view.mount", {doc, extensions: exts}), as: "v"}, op("clock.advance", {ms: 100})]
  const out: any = {}
  for (let i = 0; i <= doc.length; i++) { steps.push({...coordsAt(i, 1), as: "c" + i}); out["c" + i] = $("c" + i) }
  const r = await c.measure(steps, out)
  for (let i = 1; i <= doc.length; i++) if (r["c" + i] && r["c" + i].top > r.c0.top + 1) return {pos: i, rects: r}
  throw new Error("no wrap point")
}
C({name: "A.wrap", variants: ["ascii", "astral"], behaviors: V("tooltipPlugin.readMeasure.B2", "Tooltip.pos.B1"),
  note: "a tooltip at the soft-wrap position of a wrapped line (EditorView.lineWrapping), and one at the position before it",
  build: async (p, c) => {
    const doc = VARIANTS[c.variant].pre + WRAP_BASE
    const {pos} = await wrapPos(c, doc, [op("ext.lineWrapping")])
    p.let("t", tip(pos, box("t", {width: 100, height: 20})))
    p.let("u", tip(pos - 1, box("u", {width: 100, height: 20}), {above: true}))
    mount(p, doc, [show($("t")), show($("u")), op("ext.lineWrapping")])
    p.o("wrapAfter", coordsAt(pos, 1)); p.o("wrapBefore", coordsAt(pos, -1)); p.o("beforeWrap", coordsAt(pos - 1, 1))
    p.o("styles", styles())
  }})
C({name: "A.replaced", variants: ["ascii", "astral"], behaviors: V("tooltipPlugin.readMeasure.B2", "Tooltip.pos.B1"),
  note: "an inline replace widget over 6..9 of 'hello world' (shifted in the astral variant); tooltips at 6, 7 and 9, overlap true",
  build: (p, c) => {
    const {pre, sh} = VARIANTS[c.variant], doc = pre + DOC_H
    const ps = [6 + sh, 7 + sh, 9 + sh]
    ps.forEach((x, i) => p.let("t" + i, tip(x, box("t" + i, {width: 30, height: 10, overlap: true}))))
    mount(p, doc, [...ps.map((_, i) => show($("t" + i))), op("ext.replaceWidget", {from: 6 + sh, to: 9 + sh, text: "[WIDGET]"})])
    ps.forEach((x, i) => p.o("anchor" + i, coordsAt(x)))
    p.o("styles", styles())
  }})
C({name: "A.block", variants: ["ascii", "astral"], behaviors: V("tooltipPlugin.readMeasure.B2", "Tooltip.pos.B1"),
  note: "a block replace widget over line 2 (12..28, shifted in the astral variant); tooltips at its start, inside and end, overlap true",
  build: (p, c) => {
    const {pre, sh} = VARIANTS[c.variant], doc = pre + DOC_H
    const ps = [12 + sh, 20 + sh, 28 + sh]
    ps.forEach((x, i) => p.let("t" + i, tip(x, box("t" + i, {width: 30, height: 10, overlap: true}))))
    mount(p, doc, [...ps.map((_, i) => show($("t" + i))), op("ext.replaceWidget", {from: 12 + sh, to: 28 + sh, text: "BLOCK", block: true})])
    ps.forEach((x, i) => p.o("anchor" + i, coordsAt(x)))
    p.o("styles", styles())
  }})
C({name: "A.tallLine", behaviors: V("TooltipView.resize.B1", "tooltipPlugin.writeMeasure.B4"),
  note: "line 2 at font-size 40px; a 100 px tall tooltip at pos 16 (line 2); the space from 5 px above the anchor to 30 px, then 20 px, below it (the default line height is 22.39)",
  build: async (p, c) => {
    const exts = [theme({".cm-line:nth-child(2)": {fontSize: "40px"}})]
    const r = await c.measure([{...op("view.mount", {doc: DOC_P, extensions: exts}), as: "v"}, op("clock.advance", {ms: 100}), {...coordsAt(16), as: "a"}], {a: $("a")})
    p.let("cell", op("cell.make", {value: {left: 0, top: r.a.top - 5, right: 800, bottom: r.a.bottom + 30}}))
    p.let("t", tip(16, box("t", {width: 100, height: 100})))
    mount(p, DOC_P, [show($("t")), spaceExt($("cell")), ...exts])
    p.o("anchor", coordsAt(16)); p.o("metrics", op("view.metrics", {view: V_}))
    p.o("room30", styles())
    p.do(op("cell.set", {cell: $("cell"), value: {left: 0, top: r.a.top - 5, right: 800, bottom: r.a.bottom + 20}}))
    p.do(op("repositionTooltips", {view: V_})); p.adv()
    p.o("room20", styles())
  }})

// ===================================================================== W: a tooltip wider than the space, right to left (tooltip.ts:338-339)
for (const [name, rtl] of [["W.rtlWide", true], ["W.ltrWide", false]] as const)
  C({name, behaviors: V("tooltipPlugin.writeMeasure.B3"),
    note: "a 300 px wide tooltip in a space 400..600 wide 200" + (rtl ? " in a right-to-left editor" : ", clip false (the anchor is left of the space)"),
    build: p => {
      p.let("t", tip(12, box("t", {width: 300, height: 20}), rtl ? undefined : {clip: false}))
      mount(p, DOC_P, [show($("t")), spaceExt(op("cell.make", {value: {left: 400, top: 0, right: 600, bottom: 600}})),
        ...(rtl ? [op("ext.contentAttributes", {attrs: {dir: "rtl"}})] : [])])
      p.o("anchor", coordsAt(12)); p.o("metrics", op("view.metrics", {view: V_}))
      p.o("styles", styles()); p.o("rects", op("tooltips.rects", {view: V_}))
    }})

// ===================================================================== H: hover cases
const H = {options: {hoverTime: 10}}
function hoverBase(p: P, doc: string, src: any, exts: any[] = [], hover: any = H) {
  p.let("calls", lst([]))
  p.let("src", op("source.make", {calls: $("calls"), ...src}))
  p.let("ext", op("ext.hoverTooltip", {source: $("src"), ...hover}))
  mount(p, doc, [$("ext"), ...exts])
}
const active = () => op("hover.active", {view: V_, ext: $("ext")})
C({name: "H.wrap", variants: ["ascii", "astral"], behaviors: V("HoverPlugin.startHover.B4", "HoverPlugin.startHover.B3", "HoverPlugin.startHover.B8"),
  note: "a pointer on the right half, then on the left half, of the last character of the first visual line of a wrapped line",
  build: async (p, c) => {
    const doc = VARIANTS[c.variant].pre + WRAP_BASE
    const {pos, rects} = await wrapPos(c, doc, [op("ext.lineWrapping")])
    const last = rects["c" + (pos - 1)], end = await c.measure([{...op("view.mount", {doc, extensions: [op("ext.lineWrapping")]}), as: "v"},
      op("clock.advance", {ms: 100}), {...coordsAt(pos, -1), as: "e"}], {e: $("e")})
    const y = (last.top + last.bottom) / 2, right = end.e.left - 2, left = last.left + 2
    hoverBase(p, doc, {answer: "value", value: null}, [op("ext.lineWrapping")])
    p.o("charStart", coordsAt(pos - 1)); p.o("wrapBefore", coordsAt(pos, -1)); p.o("wrapAfter", coordsAt(pos))
    p.o("posRight", op("view.posAtCoords", {view: V_, x: right, y}))
    p.move(right, y); p.adv(30); p.o("callsRight", take("calls"))
    p.move(700, 500); p.adv(30)
    p.o("posLeft", op("view.posAtCoords", {view: V_, x: left, y}))
    p.move(left, y); p.adv(30); p.o("callsLeft", take("calls"))
  }})
C({name: "H.linePadding", variants: ["ascii", "astral"], behaviors: V("HoverPlugin.startHover.B4", "HoverPlugin.startHover.B3"),
  note: "lines with a 12 px top padding: a pointer in line 1's padding above 'e', then on the text",
  build: async (p, c) => {
    const {pre, sh} = VARIANTS[c.variant], doc = pre + DOC_H, exts = [theme({".cm-line": {paddingTop: "12px"}})]
    const r = await c.measure([{...op("view.mount", {doc, extensions: exts}), as: "v"}, op("clock.advance", {ms: 100}), {...coordsAt(1 + sh), as: "a"}], {a: $("a")})
    const x = r.a.left + 2
    hoverBase(p, doc, {answer: "value", value: null}, exts)
    p.o("aimed", coordsAt(1 + sh))
    p.o("posPadding", op("view.posAtCoords", {view: V_, x, y: r.a.top - 6}))
    p.move(x, r.a.top - 6); p.adv(30); p.o("callsPadding", take("calls"))
    p.move(700, 500); p.adv(30)
    p.o("posText", op("view.posAtCoords", {view: V_, x, y: r.a.top + 2}))
    p.move(x, r.a.top + 2); p.adv(30); p.o("callsText", take("calls"))
  }})
for (const [name, pad] of [["H.paddingOverRange.top40", "40px"], ["H.paddingOverRange.default", null]] as const)
  C({name, variants: ["ascii", "astral"], behaviors: V("isOverRange.B1", "isOverRange.B2", "HoverPlugin.mousemove.B3"),
    note: "an editor 300 px tall; a range tooltip over line 2 to the document's end, shown above; the pointer at x 500, 30 px then 90 px below the text's bottom",
    build: async (p, c) => {
      const {pre, sh} = VARIANTS[c.variant], doc = pre + DOC_H
      const exts = [theme({"&": {height: "300px"}, ...(pad ? {".cm-content": {paddingTop: pad}} : {})})]
      const r = await c.measure([{...op("view.mount", {doc, extensions: exts}), as: "v"}, op("clock.advance", {ms: 100}),
        {...coordsAt(14 + sh), as: "a"}, {...op("view.docGeometry", {view: V_}), as: "g"}], {a: $("a"), g: $("g")})
      const bottom = r.g.documentTop + r.g.contentHeight - r.g.paddingTop - r.g.paddingBottom
      hoverBase(p, doc, {answer: "one", range: [12 + sh, doc.length], tips: [{pos: 12 + sh, end: doc.length, create: box("r", {text: "range"}), options: {above: true}}]}, exts)
      p.o("geometry", op("view.docGeometry", {view: V_})); p.o("scroller", op("view.metrics", {view: V_}))
      p.move(r.a.left + 2, r.a.top + 2); p.adv(30); p.o("opened", active())
      p.move(500, bottom + 30); p.adv(10); p.o("below30", active())
      p.move(500, bottom + 90); p.adv(10); p.o("below90", active())
      p.o("calls", take("calls"))
    }})
C({name: "H.crashedPlugin", variants: ["ascii", "astral"], behaviors: V("HoverPlugin.tooltip.B1", "HoverPlugin.mousemove.B2"),
  note: "a showTooltip tooltip whose create throws: the tooltip plugin crashes at construction; a pointer-opened hover tooltip then stays open when the pointer moves to another word",
  build: async (p, c) => {
    const {pre, sh} = VARIANTS[c.variant], doc = pre + DOC_H
    const r = await c.measure([{...op("view.mount", {doc, extensions: []}), as: "v"}, op("clock.advance", {ms: 100}),
      {...coordsAt(1 + sh), as: "a"}, {...coordsAt(14 + sh), as: "b"}], {a: $("a"), b: $("b")})
    p.let("errors", lst([]))
    p.let("bad", tip(0, op("create.throwing", {message: "boom"})))
    hoverBase(p, doc, {answer: "one", range: [0, 5 + sh], tips: [{end: 5 + sh, create: box("h", {text: "hover"})}]},
      [show($("bad")), op("ext.exceptionSink", {log: $("errors")})])
    p.o("plugin", op("tooltipPlugin.state", {view: V_}))
    p.move(r.a.left + 2, r.a.top + 2); p.adv(30); p.o("opened", active())
    p.move(r.b.left + 2, r.b.top + 2); p.adv(30); p.o("afterMove", active())
    p.o("host", op("hover.host", {view: V_}))
    p.o("calls", take("calls")); p.o("errors", take("errors"))
  }})

// ===================================================================== N: the source's tooltip objects are not changed (tooltip.ts:839-844)
C({name: "N.original", variants: ["ascii", "astral"], behaviors: V("hoverTooltip.B6", "Tooltip.B1"),
  note: "activateHover with a source answering one array object; an insertion before the tooltip maps the field's copy while the array and its tooltip keep pos",
  build: (p, c) => {
    const {pre, sh} = VARIANTS[c.variant], doc = pre + DOC_H
    p.let("arr", lst([tip(6 + sh, box("o", {text: "o"}), {above: false})]))
    hoverBase(p, doc, {answer: "value", value: $("arr")})
    p.do(op("activateHover", {view: V_, pos: 6 + sh, side: 1, until: "never"})); p.adv()
    p.o("sameBefore", op("same", {a: $("arr"), b: op("hover.value", {view: V_, ext: $("ext")})}))
    p.do(op("view.dispatch", {view: V_, spec: {changes: {from: 0, insert: c.variant == "astral" ? ASTRAL : "XY"}}}))
    p.o("active", active())
    p.o("sameAfter", op("same", {a: $("arr"), b: op("hover.value", {view: V_, ext: $("ext")})}))
    p.o("original", op("let", {value: $("arr")}))
  }})

// ===================================================================== C: anchors inside a multi-code-point cluster (tooltip.ts:305)
const CLUSTERS: Record<string, string> = {combining: "é̂", zwj: "\u{1F468}‍\u{1F469}‍\u{1F467}"}
C({name: "C.insideCluster", variants: ["combining", "zwj"], behaviors: V("Tooltip.pos.B1", "tooltipPlugin.readMeasure.B2"),
  note: "a document 'ab' + a cluster + 'cd' (combining: e U+0301 U+0302; zwj: man ZWJ woman ZWJ girl); a tooltip (10 by 10, overlap true) at every position from the cluster's start to its end, and coordsAtPos of each",
  build: (p, c) => {
    const cl = CLUSTERS[c.variant], doc = "ab" + cl + "cd"
    const ps: number[] = []
    for (let x = 2; x <= 2 + cl.length; x++) ps.push(x)
    ps.forEach((x, i) => p.let("t" + i, tip(x, box("t" + i, {width: 10, height: 10, overlap: true}))))
    mount(p, doc, ps.map((_, i) => show($("t" + i))))
    p.o("anchors", lst(ps.map(x => coordsAt(x))))
    p.o("styles", styles())
  }})

// ===================================================================== run
async function main() {
  const errors: string[] = []
  const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
  const engines: Record<string, any> = {}
  for (const pl of new Set(cases.flatMap(c => c.platforms ?? ["linux"]))) engines[pl] = await b.stamp(pl as any)
  const built: {item: string, behaviors: string[], input: any}[] = []
  for (const c of cases) for (const platform of c.platforms ?? ["linux"]) for (const v of c.variants ?? [""]) {
    const measure = async (steps: any[], out: any) => {
      const r: any = await b.run(encode({steps, out, ...(platform != "linux" ? {platform} : {}), engine: engines[platform]}))
      if (!r || !("ok" in r)) throw new Error(`gen-s4: measure failed in ${c.name}: ${JSON.stringify(r)}`)
      return r.ok
    }
    const p = new P()
    await c.build(p, {variant: v || "ascii", measure})
    for (const id of c.behaviors) if (!ITEM[id]) errors.push(`${c.name}: no behavior ${id}`)
    const input: any = {case: c.name + (v ? "." + v : ""), ...(c.note ? {note: c.note} : {}), ...(platform != "linux" ? {platform} : {}),
      steps: p.steps, out: p.out}
    built.push({item: ITEM[c.behaviors[0]], behaviors: c.behaviors, input: encode({engine: engines[platform], ...input})})
  }
  if (errors.length && !DRY) throw new Error(errors.join("\n"))
  let n = FIRST_ID
  if (DRY) {
    for (const f of built) console.log(`F${String(n++).padStart(4, "0")}`, f.input.case, f.input.platform ?? "", JSON.stringify(await b.run(f.input)))
  } else {
    const write = fixtureWriter(FIXTURES, false)
    for (const f of built) write(f.item, f.behaviors, f.input, b.run(f.input), `F${String(n++).padStart(4, "0")}`)
    console.log("last id", `F${String(n - 1).padStart(4, "0")}`)
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
