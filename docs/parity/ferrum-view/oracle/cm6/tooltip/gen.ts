// Generator of chunk `tooltip` (ferrum-view): every fixture of docs/parity/ferrum-view/fixtures/tooltip.jsonl.
// Run from the repository root (oracle/cm6/order.json names it; tools/spec_check.py runs it in a scratch copy):
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/tooltip/gen.ts
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts
// (linux), each program in a fresh document and realm; the output is what the page gives for that input. The pointer
// moves by the between op input.mouse: its x and y are data of the input, which this generator takes from cm6's own
// coordsAtPos (and the tooltip rectangles) in runs of the same document that it does not record (`measure`); every
// fixture's output repeats the rectangles it aimed at, so a reader sees where each point lies.
//
// Seed: 20261220 (rng of @harness/lib). Cases: the fixed cases below, which give the inputs the (a) run's probes
// (probe-page-place.ts, probe-page-hover.ts, probe-page-extra.ts, probe-page-wide.ts) reached, as programs, in an ASCII
// document and, for every case whose output holds a position, in documents with an astral character before the
// positions (and CRLF, lone CR, U+2028 and a combining mark for the hover side and the mapping), plus seeded cases:
// 12 clipMargins inputs, 16 tooltip placements, 12 pointer points per hover document (ASCII, astral) and 12 field
// mappings (8 ASCII, 4 astral).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: clipMargins with no margin, showTooltip.of(null) alone, an empty tooltip list, a hover source answering
//     null and [], a hover field emptied by every closing path; single element: one tooltip, one hover tooltip; many:
//     three overlapping tooltips, two hover sources in one host, the manager's lists of up to three;
//   equal and duplicate elements, the same object reused: the same Tooltip objects in a new array (the facet keeps its
//     output), two tooltips sharing one `create`, a new tooltip object with an old `create`, one offset object given by
//     two hosted views and two equal but distinct ones, a hover source answering one array object every time (the
//     lock by array identity);
//   adjacent, overlapping, nested: tooltips at one anchor (overlap avoidance, overlap true), boxes moved into a later
//     box that is not re-checked, a pointer just inside and just outside the host box and its arrow, a range tooltip's
//     start, inside and end; unsorted input: the manager's reordered list and a new tooltip at index 0;
//   boundaries: the document's start (pos 0, side -1) and end, a line's end with the pointer 6 and 20 px past it, the
//     gap between two lines, the anchor exactly on the space's edges with the 0.1 px tolerance and zero-height contact,
//     the viewport's bottom edge in a 60 px editor, a tooltip anchored past the document's end (both throws), positions
//     inside a surrogate pair, the editor scrolled out of the window and back;
//   consumer and extreme values: hoverTime 0, NaN, 10 and the default 300; offsets {2, 3}, {5, 3}, {5, 0}, negative and
//     fractional; lint's clip false with getCoords and its range tooltips (from, to), lsp-client's hideOn docChanged,
//     autocomplete's positioned space; clip 0, null and "no"; above "yes"; space rectangles 80, 100 and 600 tall;
//     tooltips wider than the space; a tooltip 700 px tall with resize false;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the hover documents (ASCII, astral, CJK, Hebrew, combining mark,
//     CRLF, lone CR, U+2028) and the field mappings (ASCII and astral, insertions of an astral character);
//   100 times the typical size: a 3,000-line document with a tooltip far outside the viewport, then scrolled to it, and
//     a hover in it.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/tooltip.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const SEED = 20261220
const R = rng(SEED)
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "tooltip") ITEM[r.id] = r.item_id }
const V = (...xs: string[]) => xs.map(x => "view." + x)

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const L = (as: string) => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const move = (x: number, y: number) => op("input.mouse", {type: "mouseMoved", x, y, button: "none"})
const OUTSIDE: [number, number] = [700, 500]  // a point of the page outside #editor (600 by 400) and the view
const leaveTo = () => move(...OUTSIDE)
const mount = (doc: any, extensions: any[], as = "v") => [st(as, op("view.mount", {doc, extensions})), adv(100)]
const box = (name: string, a: any = {}) => op("create.box", {name, ...a})
const tipOp = (pos: any, create: any, options?: any, end?: any) =>
  op("tooltip.make", {pos, create, ...(end !== undefined ? {end} : {}), ...(options ? {options} : {})})
const show = (t: any) => op("ext.showTooltip", {tooltip: t})
const space = (r: any) => op("ext.tooltips", {config: op("record", {of: {tooltipSpace: op("fn.space", {cell: op("cell.make", {value: r})})}})})
const styles = (view = "v") => op("tooltips.styles", {view: $(view)})
const active = (ext = "ext", view = "v") => op("hover.active", {view: $(view), ext: $(ext)})
const coordsOf = (pos: number, view = "v") => op("view.coordsAtPos", {view: $(view), pos})
const take = (log: string) => op("log.take", {of: $(log)})
const rec = (o: any) => op("record", {of: o})
const dispatch = (spec: any, view = "v") => op("view.dispatch", {view: $(view), spec})

const DOC_P = "one two three\nfour five six\nseven eight\nnine"   // placement
const DOC_H = "hello world\nsecond line here\nthird"              // hover
const ASTRAL = "\u{1D400}"   // an astral letter of advance 8 (tools/cm6/browser/font-classes.json)
const EMOJI = "\u{1F600}"    // an astral emoji of advance 16

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES)
  /** One fixture: a program of `steps` and the `out` template. */
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    const item = ITEM[behaviors[0]]
    if (!item) throw new Error("gen: unknown behavior " + behaviors[0])
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine}
    write(item, behaviors, input, b.run(input))
  }
  const Fx = (behaviors: string[], name: string, expr: any, extra: any = {}) => {
    const input = {...expr, case: name, ...extra, engine}
    write(ITEM[behaviors[0]], behaviors, input, b.run(input))
  }
  /** A run this generator does not record: the values of `out` for a program, to place the pointer. */
  const measure = async (steps: any[], out: any) => {
    const r: any = await b.run({steps, out})
    if (!r || !("ok" in r)) throw new Error("gen: measure failed: " + JSON.stringify(r))
    return r.ok
  }
  const coords = async (doc: string, exts: any[], poss: (number | [number, number])[]) => {
    const steps: any[] = [...mount(doc, exts)], out: any = {}
    poss.forEach((p, i) => {
      const [pos, side] = Array.isArray(p) ? p : [p, undefined]
      steps.push(st("c" + i, op("view.coordsAtPos", {view: $("v"), pos, ...(side !== undefined ? {side} : {})}))); out["c" + i] = $("c" + i)
    })
    const r = await measure(steps, out)
    return poss.map((_, i) => r["c" + i])
  }

  // ===== clipMargins (dom.ts), called as the plugin calls it
  const RECT = {left: 0, right: 600, top: 0, bottom: 400}
  const clipCases: [string, any, any[], string[]][] = [
    ["empty", RECT, [], ["clipMargins.B1"]],
    ["emptyFractional", {left: 0.5, right: 599.25, top: -3, bottom: 75.828125}, [], ["clipMargins.B1"]],
    ["allSides", RECT, [{left: 10, right: 590, top: 20, bottom: 380}], ["clipMargins.B2"]],
    ["topOnly", RECT, [{top: 30}], ["clipMargins.B2"]],
    ["zeroApplies", {left: -20, right: 600, top: -5, bottom: 400}, [{left: 0, top: 0}], ["clipMargins.B2"]],
    ["nullAndUndefinedSkip", RECT, [{left: null, top: {js_undefined: true}, right: 500}], ["clipMargins.B2"]],
    ["twoRights", RECT, [{right: 300}, {right: 200}], ["clipMargins.B2"]],
    ["orderA", RECT, [{left: 50}, {left: 10}], ["clipMargins.B2"]],
    ["orderB", RECT, [{left: 10}, {left: 50}], ["clipMargins.B2"]],
    ["outsideMarginNoEffect", RECT, [{left: -100, right: 900, top: -50, bottom: 1000}], ["clipMargins.B2"]],
    ["nanSide", RECT, [{left: {js_number: "NaN"}}], ["clipMargins.B2"]],
    ["panelAndScrollMargin", RECT, [{top: 30, bottom: 370}, {top: 4.5}], ["clipMargins.B2"]],
    ["beyondOpposite", RECT, [{left: 700}], ["clipMargins.B3"]],
    ["crossedVertical", RECT, [{top: 500, bottom: 100}], ["clipMargins.B3"]],
  ]
  for (const [name, rect, margins, bs] of clipCases) Fx(V(...bs), "clipMargins." + name, op("clipMargins", {rect, margins}))
  for (let i = 0; i < 12; i++) {
    const left = R.int(200) - 50, top = R.int(200) - 50
    const rect = {left, right: left + R.int(700), top, bottom: top + R.int(500)}
    const margins = Array.from({length: R.int(4)}, () => {
      const m: any = {}
      for (const k of ["left", "right", "top", "bottom"]) if (R.chance(0.5)) m[k] = R.int(800) - 100 + (R.chance(0.3) ? 0.5 : 0)
      return m
    })
    Fx(V("clipMargins.B1", "clipMargins.B2", "clipMargins.B3"), "clipMargins.seeded" + i, op("clipMargins", {rect, margins}), {seed: SEED})
  }
  // the plugin's visible area: scroll margins turned into window coordinates (getCoveredMargins), clipped by clipMargins
  for (const [name, margins] of [["top30", {top: 30}], ["top20", {top: 20}], ["left100", {left: 100}], ["bottom594", {bottom: 594}], ["bottom590", {bottom: 590}]] as const)
    F(V("clipMargins.B2", "tooltipPlugin.readMeasure.B1", "tooltipPlugin.writeMeasure.B1"), "clipMargins.scrollMargins." + name,
      [L("log"), st("t", tipOp(5, box("t", {width: 100, height: 20}))), ...mount(DOC_P, [show($("t")), op("ext.scrollMargins", {margins})]),
       st("anchor", coordsOf(5)), st("m", op("view.metrics", {view: $("v")})), st("s", styles())],
      {anchor: $("anchor"), metrics: $("m"), styles: $("s")})

  // ===== placement of one tooltip (probe-page-place.ts, `single`)
  const LOGM = ["mount", "update", "destroy", "positioned"]
  const single = (bs: string[], name: string, doc: string, pos: number, w: number, h: number, options: any, viewExtra: any, exts: any[], pre: any[] = []) =>
    F(V(...bs), "place." + name,
      [L("log"), ...pre, st("t", tipOp(pos, box("t", {width: w, height: h, log: $("log"), methods: LOGM, ...viewExtra}), options)),
       ...mount(doc, [show($("t")), ...exts]),
       st("anchor", op("capture", {do: coordsOf(pos)})), st("m", op("view.metrics", {view: $("v")})), st("s", styles()), st("log2", take("log"))],
      {anchor: $("anchor"), metrics: $("m"), styles: $("s"), log: $("log2")})
  const small = (bottom: number, top = 0) => space({left: 0, top, right: 800, bottom})
  const rtl = op("ext.contentAttributes", {attrs: {dir: "rtl"}})
  single(["tooltipPlugin.writeMeasure.B3", "tooltipPlugin.writeMeasure.B5", "tooltipPlugin.writeMeasure.B6", "tooltipPlugin.writeMeasure.B9",
    "tooltipPlugin.createTooltip.B1", "tooltipPlugin.readMeasure.B1", "tooltipPlugin.readMeasure.B2", "Tooltip.pos.B1", "TooltipView.positioned.B1",
    "TooltipView.mount.B1", "tooltipPlugin.createTooltip.B3", "showTooltip.B1", "tooltipPlugin.constructor.B1", "tooltipConfig.combine.B3",
    "Tooltip.B1", "TooltipView.B1", "tooltipPlugin.maybeMeasure.B2", "Outside.B1"], "below", DOC_P, 5, 100, 40, null, {}, [])
  single(["Tooltip.above.B1", "tooltipPlugin.writeMeasure.B5", "tooltipPlugin.writeMeasure.B9", "tooltipPlugin.writeMeasure.B6"], "aboveFlips", DOC_P, 19, 100, 30, {above: true}, {}, [])
  single(["Tooltip.above.B1", "tooltipPlugin.writeMeasure.B5", "tooltipPlugin.writeMeasure.B6"], "aboveRoom", DOC_P, 33, 100, 20, {above: true}, {}, [])
  single(["Tooltip.arrow.B1", "TooltipView.offset.B1", "tooltipPlugin.writeMeasure.B4", "tooltipPlugin.writeMeasure.B5", "tooltipPlugin.createTooltip.B2"],
    "aboveRoomArrowOffset", DOC_P, 33, 100, 10, {above: true, arrow: true}, {offset: {x: 2, y: 3}}, [])
  F(V("TooltipView.dom.B1", "TooltipView.B1"), "place.inlineHeightCleared",
    [st("t", tipOp(5, box("t", {text: "x", inlineHeight: 30}))), ...mount(DOC_P, [show($("t"))]), st("s", styles())], {styles: $("s")})
  single(["Tooltip.arrow.B1", "tooltipPlugin.createTooltip.B2", "tooltipPlugin.writeMeasure.B4", "tooltipPlugin.writeMeasure.B3"], "arrowBelow", DOC_P, 5, 100, 40, {arrow: true}, {}, [])
  single(["Tooltip.arrow.B1", "Tooltip.above.B1", "tooltipPlugin.writeMeasure.B4"], "arrowAbove", DOC_P, 19, 100, 30, {arrow: true, above: true}, {}, [])
  single(["TooltipView.offset.B1", "tooltipPlugin.writeMeasure.B3", "tooltipPlugin.writeMeasure.B5"], "offsetBelow", DOC_P, 5, 100, 40, null, {offset: {x: 5, y: 3}}, [])
  single(["TooltipView.offset.B1", "Tooltip.arrow.B1", "Tooltip.above.B1"], "offsetAboveArrow", DOC_P, 19, 100, 30, {above: true, arrow: true}, {offset: {x: 5, y: 3}}, [])
  single(["TooltipView.offset.B1", "tooltipPlugin.writeMeasure.B3"], "offsetNegativeFractional", DOC_P, 19, 100, 30, null, {offset: {x: -3.5, y: -2.25}}, [])
  single(["Tooltip.above.B1"], "flipToBelow", DOC_P, 5, 100, 40, {above: true}, {}, [])
  single(["Tooltip.strictSide.B1", "TooltipView.resize.B1", "Outside.B1", "TooltipView.positioned.B1"], "strictAbove", DOC_P, 5, 100, 40, {above: true, strictSide: true}, {}, [])
  single(["TooltipView.resize.B1", "tooltipPlugin.writeMeasure.B2", "tooltipPlugin.writeMeasure.B4", "Tooltip.above.B1"], "resizeBelow", DOC_P, 19, 100, 80, null, {}, [small(100)])
  single(["TooltipView.resize.B1", "TooltipView.B1"], "resizeFalse", DOC_P, 19, 100, 80, null, {resize: false}, [small(100)])
  single(["TooltipView.resize.B1", "Outside.B1", "Tooltip.above.B1"], "tooSmallHidden", DOC_P, 33, 100, 80, null, {}, [small(80)])
  single(["tooltipPlugin.writeMeasure.B3"], "rightClamp", DOC_P, 12, 300, 20, null, {}, [space({left: 0, top: 0, right: 200, bottom: 600})])
  single(["tooltipPlugin.writeMeasure.B3"], "widerThanSpace", DOC_P, 12, 300, 20, null, {}, [space({left: 10, top: 0, right: 200, bottom: 600})])
  single(["tooltipPlugin.writeMeasure.B3"], "rtlWiderThanSpace", DOC_P, 12, 300, 20, null, {}, [space({left: 10, top: 0, right: 200, bottom: 600}), rtl])
  single(["tooltipPlugin.writeMeasure.B1", "tooltipPlugin.writeMeasure.B3", "Tooltip.arrow.B1"], "leftClamp", DOC_P, 0, 50, 20, {arrow: true}, {}, [space({left: 20, top: 0, right: 600, bottom: 600})])
  single(["tooltipPlugin.writeMeasure.B3", "Tooltip.arrow.B1"], "leftClampArrowKept", DOC_P, 2, 50, 20, {arrow: true}, {}, [space({left: 20, top: 0, right: 600, bottom: 600})])
  single(["tooltipPlugin.writeMeasure.B3", "tooltipPlugin.writeMeasure.B6"], "rtl", DOC_P, 5, 100, 40, null, {}, [rtl])
  single(["tooltipPlugin.writeMeasure.B3", "Tooltip.arrow.B1", "TooltipView.offset.B1"], "rtlArrowOffset", DOC_P, 5, 100, 40, {arrow: true}, {offset: {x: 5, y: 0}}, [rtl])
  single(["tooltipPlugin.writeMeasure.B3"], "rtlLineInLtrEditor", "אבג דהו\nabc", 2, 100, 40, null, {}, [])
  single(["Tooltip.clip.B1", "tooltipPlugin.writeMeasure.B1", "Outside.B1"], "outsideSpace", DOC_P, 5, 100, 40, null, {}, [space({left: 300, top: 0, right: 800, bottom: 600})])
  single(["Tooltip.clip.B1"], "outsideSpaceNoClip", DOC_P, 5, 100, 40, {clip: false}, {}, [space({left: 300, top: 0, right: 800, bottom: 600})])
  for (const [name, clip] of [["clipZero", 0], ["clipNull", null], ["clipString", "no"]] as const)
    single(["Tooltip.B1", "Tooltip.clip.B1"], name, DOC_P, 5, 100, 40, {clip}, {}, [space({left: 300, top: 0, right: 800, bottom: 600})])
  single(["Tooltip.B1", "Tooltip.above.B1"], "aboveTruthyString", DOC_P, 33, 100, 20, {above: "yes"}, {}, [])
  single(["Tooltip.B1", "Tooltip.strictSide.B1", "Tooltip.arrow.B1"], "truthyNumbers", DOC_P, 5, 100, 40, {above: 1, strictSide: 1, arrow: "x"}, {}, [])
  // getCoords
  {
    const gc = (name: string, value: any, bs: string[], exts: any[] = [], options: any = null) => F(V(...bs), "place.getCoords." + name,
      [L("log"), L("calls"), st("cell", op("cell.make", {value})),
       st("t", tipOp(5, box("t", {width: 100, height: 40, log: $("log"), methods: ["positioned"], getCoords: op("fn.coords", {cell: $("cell"), calls: $("calls")})}), options)),
       ...mount(DOC_P, [show($("t")), ...exts]), st("s", styles()), st("log2", take("log"))],
      {styles: $("s"), log: $("log2"), calls: $("calls")})
    gc("rect", {left: 200.4, right: 201, top: 40, bottom: 50}, ["TooltipView.getCoords.B1", "tooltipPlugin.readMeasure.B2"])
    gc("null", null, ["TooltipView.getCoords.B1", "tooltipPlugin.readMeasure.B2", "tooltipPlugin.writeMeasure.B1", "Outside.B1"])
    // lint's gutter tooltip: clip false and getCoords (mirrors/cm6/lint/src/lint.ts:867-870), the anchor left of the editor
    gc("lintGutterClipFalse", {left: -20, right: -4, top: 6, bottom: 24}, ["TooltipView.getCoords.B1", "Tooltip.clip.B1"], [], {clip: false})
    gc("lintGutterClipped", {left: -20, right: -4, top: 6, bottom: 24}, ["TooltipView.getCoords.B1", "Tooltip.clip.B1", "tooltipPlugin.writeMeasure.B1"])
    // edges of the visible area and the space (0.1 px horizontally, zero-height contact vertically), in a 400 px editor
    const tall = op("ext.theme", {spec: {"&": {height: "400px"}}})
    const sp = space({left: 100, top: 100, right: 500, bottom: 300})
    for (const [name, r] of [
      ["rightJustInside", {left: 90, right: 99.95, top: 150, bottom: 160}], ["rightJustOutside", {left: 90, right: 99.85, top: 150, bottom: 160}],
      ["leftJustInside", {left: 500.05, right: 510, top: 150, bottom: 160}], ["leftJustOutside", {left: 500.15, right: 510, top: 150, bottom: 160}],
      ["bottomOnTop", {left: 200, right: 201, top: 90, bottom: 100}], ["bottomPastTop", {left: 200, right: 201, top: 90, bottom: 100.01}],
      ["topOnBottom", {left: 200, right: 201, top: 300, bottom: 310}], ["topBeforeBottom", {left: 200, right: 201, top: 299.99, bottom: 310}],
    ] as const) gc("edge." + name, r, ["tooltipPlugin.writeMeasure.B1", "TooltipView.getCoords.B1"], [tall, sp])
  }
  // scrolled out of the visible area: a 60 px editor, line 7 drawn but below the scroller (probe: belowScroller)
  {
    const doc = Array.from({length: 10}, (_, i) => "line " + i).join("\n")
    const fixed = op("ext.theme", {spec: {"&": {height: "60px"}, ".cm-scroller": {overflow: "auto"}}})
    single(["Tooltip.clip.B1", "tooltipPlugin.writeMeasure.B1", "tooltipPlugin.readMeasure.B1"], "belowScroller", doc, 42, 100, 20, null, {}, [fixed])
    single(["Tooltip.clip.B1"], "belowScrollerNoClip", doc, 42, 100, 20, {clip: false}, {}, [fixed])
  }
  // a position past the document: coordsAtPos throws in the read phase, the measure cycle logs it (raw/tooltip-throws.jsonl)
  F(V("tooltipPlugin.readMeasure.B2", "Tooltip.pos.B1"), "place.pastEnd",
    [L("log"), L("errors"), st("t", tipOp(10, box("t", {width: 100, height: 20, log: $("log"), methods: LOGM}))),
     ...mount("abc", [show($("t")), op("ext.exceptionSink", {log: $("errors")})]), st("s", styles()), st("log2", take("log"))],
    {styles: $("s"), log: $("log2"), errors: $("errors")})
  // a second tooltip beside the one past the end: the whole write phase is skipped
  F(V("tooltipPlugin.readMeasure.B2", "Tooltip.pos.B1"), "place.pastEndWithAnother",
    [L("errors"), st("t", tipOp(1, box("ok", {width: 50, height: 20}))), st("u", tipOp(10, box("bad", {width: 50, height: 20}))),
     ...mount("abc", [show($("t")), show($("u")), op("ext.exceptionSink", {log: $("errors")})]), st("s", styles())],
    {styles: $("s"), errors: $("errors")})
  // position modes: tooltips({position: "absolute"}); a CSS-transformed editor (fixed falls back to absolute)
  single(["tooltipConfig.combine.B1", "tooltipPlugin.writeMeasure.B6", "tooltips.B1"], "positionAbsolute", DOC_P, 5, 100, 40, null, {}, [op("ext.tooltips", {config: {position: "absolute"}})])
  single(["tooltipPlugin.writeMeasure.B10", "tooltipPlugin.writeMeasure.B6"], "transformedEditor", DOC_P, 5, 100, 40, null, {},
    [op("ext.theme", {spec: {"&": {transform: "scale(1.5)", transformOrigin: "0 0"}}})])
  single(["tooltipPlugin.writeMeasure.B10", "tooltipPlugin.writeMeasure.B6", "tooltipConfig.combine.B1"], "transformedEditorAbsolute", DOC_P, 5, 100, 40, null, {},
    [op("ext.theme", {spec: {"&": {transform: "scale(0.5)", transformOrigin: "0 0"}}}), op("ext.tooltips", {config: {position: "absolute"}})])
  // configurations combined: the first that sets each field, tooltips() empty
  {
    const out = {styles: $("s"), calls1: $("c1"), calls2: $("c2"), log: $("log2")}
    const cfg = (cells: string) => [st("c1", op("list", {of: []})), st("c2", op("list", {of: []})),
      st("f1", op("fn.space", {cell: op("cell.make", {value: {left: 0, top: 0, right: 800, bottom: 100}}), calls: $("c1")})),
      st("f2", op("fn.space", {cell: op("cell.make", {value: {left: 0, top: 0, right: 800, bottom: 600}}), calls: $("c2")}))]
    F(V("tooltipConfig.combine.B3", "tooltips.B1", "tooltipConfig.combine.B1", "tooltipConfig.combine.B2"), "config.firstWins",
      [L("log"), ...cfg(""), st("t", tipOp(19, box("t", {width: 100, height: 30, log: $("log"), methods: ["positioned"]}), {above: true})),
       ...mount(DOC_P, [show($("t")), op("ext.tooltips"), op("ext.tooltips", {config: rec({tooltipSpace: $("f1"), position: "fixed"})}),
         op("ext.tooltips", {config: rec({tooltipSpace: $("f2"), position: "absolute", parent: null})})]),
       st("s", styles()), st("log2", take("log"))], out)
    F(V("tooltips.B1", "tooltipPlugin.readMeasure.B1", "tooltipConfig.combine.B3"), "config.spaceCalledEachRead",
      [L("log"), ...cfg(""), st("t", tipOp(19, box("t", {width: 100, height: 30, log: $("log"), methods: ["positioned"]}))),
       ...mount(DOC_P, [show($("t")), op("ext.tooltips", {config: rec({tooltipSpace: $("f1")})})]),
       op("repositionTooltips", {view: $("v")}), adv(50), op("repositionTooltips", {view: $("v")}), op("repositionTooltips", {view: $("v")}), adv(50),
       st("s", styles()), st("log2", take("log"))], out)
  }

  // ===== repositioning through repositionTooltips: knownHeight, the flip that persists, setLeftStyle
  {
    const spaceCell = (v: number) => st("sp", op("cell.make", {value: {left: 0, top: 0, right: 800, bottom: v}}))
    const setSpace = (v: any) => op("cell.set", {cell: $("sp"), value: {left: 0, top: v.top ?? 0, right: 800, bottom: v.bottom ?? 600}})
    const rp = [op("repositionTooltips", {view: $("v")}), adv(50)]
    F(V("tooltipPlugin.writeMeasure.B2", "TooltipView.resize.B1", "repositionTooltips.B1", "tooltipPlugin.maybeMeasure.B2"), "reposition.knownHeight",
      [spaceCell(600), st("t", tipOp(19, box("t", {width: 100, height: 80}))),
       ...mount(DOC_P, [show($("t")), op("ext.tooltips", {config: rec({tooltipSpace: op("fn.space", {cell: $("sp")})})})]),
       st("a", coordsOf(19)), st("s0", styles()), setSpace({bottom: 100}), ...rp, st("s1", styles()), st("r1", op("tooltips.rects", {view: $("v")})),
       setSpace({bottom: 600}), ...rp, st("s2", styles()), st("r2", op("tooltips.rects", {view: $("v")}))],
      {anchor: $("a"), s600: $("s0"), s100: $("s1"), r100: $("r1"), s600again: $("s2"), r600again: $("r2")})
    F(V("Tooltip.above.B1", "repositionTooltips.B1"), "reposition.flipPersists",
      [spaceCell(600), st("t", tipOp(19, box("t", {width: 100, height: 20}), {above: true})),
       ...mount(DOC_P, [show($("t")), op("ext.tooltips", {config: rec({tooltipSpace: op("fn.space", {cell: $("sp")})})})]),
       st("a", coordsOf(19)), st("s0", styles()), setSpace({top: 30}), ...rp, st("s1", styles()), setSpace({top: 0}), ...rp, st("s2", styles()),
       st("p", op("tooltipPlugin.state", {view: $("v")}))],
      {anchor: $("a"), top0: $("s0"), top30: $("s1"), top0again: $("s2"), plugin: $("p")})
    const xs = [200.5, 201, 201.5, 202.6, 199.6, 199, 197.9, 0.4, -1]
    const steps: any[] = [st("cell", op("cell.make", {value: {left: 200, right: 200, top: 40, bottom: 50}})),
      st("t", tipOp(5, box("t", {width: 100, height: 20, getCoords: op("fn.coords", {cell: $("cell")})}))), ...mount(DOC_P, [show($("t"))]), st("s0", styles())]
    const out: any = {s0: $("s0")}
    xs.forEach((x, i) => { steps.push(op("cell.set", {cell: $("cell"), value: {left: x, right: x, top: 40, bottom: 50}}), ...rp, st("s" + (i + 1), styles())); out["s" + (i + 1)] = $("s" + (i + 1)) })
    F(V("setLeftStyle.B1", "repositionTooltips.B1"), "reposition.setLeftStyle", steps, out, {note: "anchor left moved through " + xs.join(", ")})
    // the tooltip plugin re-measures on a geometry change (a line inserted above the anchor) and on a changed list only
    F(V("tooltipPlugin.update.B2", "tooltipPlugin.update.B6", "tooltipPlugin.update.B1"), "update.geometryChanged",
      [L("log"), st("t", tipOp(19, box("t", {width: 100, height: 20, log: $("log"), methods: ["positioned", "update"]}))), ...mount(DOC_P, [show($("t"))]),
       st("s0", styles()), st("l0", take("log")), dispatch({changes: {from: 0, insert: "new line\n"}}), adv(50), st("s1", styles()), st("l1", take("log")),
       dispatch({selection: {anchor: 2}}), adv(50), st("s2", styles()), st("l2", take("log"))],
      {s0: $("s0"), l0: $("l0"), afterInsert: $("s1"), logInsert: $("l1"), afterSelection: $("s2"), logSelection: $("l2")})
  }

  // ===== overlapping tooltips
  {
    const many = (name: string, tips: [string, number, number, number, any, any][], bs: string[]) => {
      const steps: any[] = [], exts: any[] = []
      tips.forEach(([n, pos, w, h, options, extra], i) => { steps.push(st("t" + i, tipOp(pos, box(n, {width: w, height: h, ...extra}), options))); exts.push(show($("t" + i))) })
      F(V(...bs), "overlap." + name, [...steps, ...mount(DOC_P, exts), st("s", styles()), st("r", op("tooltips.rects", {view: $("v")})),
        st("a0", coordsOf(0)), st("a10", coordsOf(10)), st("a5", coordsOf(5)), st("a19", coordsOf(19)), st("a33", coordsOf(33))],
        {styles: $("s"), rects: $("r"), anchor0: $("a0"), anchor10: $("a10"), anchor5: $("a5"), anchor19: $("a19"), anchor33: $("a33")})
    }
    many("twoBelow", [["a", 5, 100, 40, null, {}], ["b", 5, 100, 40, null, {}]], ["tooltipPlugin.writeMeasure.B7", "tooltipPlugin.writeMeasure.B8"])
    many("overlapTrue", [["a", 5, 100, 40, null, {}], ["b", 5, 100, 40, null, {overlap: true}]], ["TooltipView.overlap.B1", "tooltipPlugin.writeMeasure.B8"])
    many("overlapTrueFirst", [["a", 5, 100, 40, null, {overlap: true}], ["b", 5, 100, 40, null, {}]], ["TooltipView.overlap.B1", "tooltipPlugin.writeMeasure.B8"])
    many("twoAbove", [["a", 19, 100, 30, {above: true}, {}], ["b", 19, 100, 30, {above: true}, {}]], ["tooltipPlugin.writeMeasure.B7"])
    many("twoAboveRoom", [["a", 33, 100, 20, {above: true}, {}], ["b", 33, 100, 10, {above: true}, {}]], ["tooltipPlugin.writeMeasure.B7"])
    many("chainOfThree", [["a", 5, 100, 40, null, {}], ["b", 33, 100, 40, null, {}], ["c", 19, 100, 20, null, {}]], ["tooltipPlugin.writeMeasure.B7"])
    many("notRechecked", [["b", 33, 100, 40, null, {}], ["a", 5, 100, 40, null, {}], ["c", 19, 100, 20, null, {}]], ["tooltipPlugin.writeMeasure.B7"])
    many("sideBySide", [["a", 0, 30, 40, null, {}], ["b", 10, 30, 40, null, {}]], ["tooltipPlugin.writeMeasure.B7"])
    // a box measures its width plus 2 (the base theme's 1 px border): 38 makes a's right edge (46) b's left edge
    many("touchingEdges", [["a", 0, 38, 40, null, {}], ["b", 5, 38, 40, null, {}]], ["tooltipPlugin.writeMeasure.B7"])
    many("overlapByOne", [["a", 0, 39, 40, null, {}], ["b", 5, 38, 40, null, {}]], ["tooltipPlugin.writeMeasure.B7"])
    many("arrowsTwoBelow", [["a", 5, 100, 40, {arrow: true}, {}], ["b", 5, 100, 40, {arrow: true}, {}]], ["tooltipPlugin.writeMeasure.B7", "Tooltip.arrow.B1"])
  }

  // ===== the view manager over a list the program sets (probe-page-place.ts, case manager)
  {
    const steps: any[] = [L("log"), st("n", op("cell.make", {value: 0})), st("list", op("tooltipList.make")),
      st("cA", box("A", {counter: $("n"), width: 50, height: 20, log: $("log"), methods: LOGM})),
      st("cB", box("B", {counter: $("n"), width: 50, height: 20, log: $("log"), methods: LOGM})),
      st("cC", box("C", {counter: $("n"), width: 50, height: 20, log: $("log"), methods: LOGM})),
      st("A", tipOp(0, $("cA"))), st("B", tipOp(5, $("cB"))), st("C", tipOp(10, $("cC"), {above: true})),
      ...mount(DOC_P, [op("tooltipList.ext", {of: $("list")})])]
    const out: any = {}
    let k = 0
    const step = (label: string, tips: any[] | null) => {
      k++
      steps.push(tips ? dispatch(rec({effects: op("tooltipList.effect", {of: $("list"), tooltips: op("list", {of: tips})})})) : dispatch({}), adv(50),
        st("l" + k, take("log")), st("d" + k, styles()), st("p" + k, op("tooltipPlugin.state", {view: $("v")})),
        st("g" + k, op("getTooltip", {view: $("v"), tooltip: $("A")})))
      out[label] = {log: $("l" + k), nodes: $("d" + k), plugin: $("p" + k), getA: $("g" + k)}
    }
    step("A B", [$("A"), $("B")])
    step("same elements, new array", [$("A"), $("B")])
    step("empty transaction", null)
    step("A null B", [$("A"), null, $("B")])
    step("C A B", [$("C"), $("A"), $("B")])
    step("B A (reordered)", [$("B"), $("A")])
    step("A' (new object, same create)", [tipOp(3, $("cA"))])
    step("A with a new create", [tipOp(3, box("A2", {counter: $("n"), width: 50, height: 20, log: $("log"), methods: LOGM}))])
    step("two with one create", [tipOp(0, $("cB")), tipOp(5, $("cB"))])
    step("one of the two", [tipOp(7, $("cB"))])
    step("none", [])
    step("A C", [$("A"), $("C")])
    steps.push(op("view.destroy", {view: $("v")}), st("ld", take("log")))
    out.destroy = $("ld")
    F(V("TooltipViewManager.update.B1", "TooltipViewManager.update.B2", "TooltipViewManager.update.B3", "TooltipViewManager.update.B4",
      "TooltipViewManager.update.B5", "TooltipViewManager.update.B6", "Tooltip.create.B1", "getTooltip.B2", "tooltipPlugin.update.B2",
      "TooltipView.mount.B1", "TooltipView.update.B1", "TooltipView.destroy.B1", "tooltipPlugin.destroy.B1", "tooltipPlugin.createTooltip.B1",
      "tooltipPlugin.createTooltip.B3", "showTooltip.B1", "TooltipView.positioned.B1", "tooltipPlugin.update.B6"), "manager.steps", steps, out)
  }
  // two new tooltips sharing the create of one old one (probe-page-extra.ts, sharedCreate)
  F(V("TooltipViewManager.update.B4", "TooltipView.destroy.B1", "TooltipView.update.B1"), "manager.sharedCreate",
    [L("log"), st("n", op("cell.make", {value: 0})), st("list", op("tooltipList.make")),
     st("cB", box("B", {counter: $("n"), text: "B", log: $("log"), methods: ["mount", "update", "destroy"]})),
     ...mount(DOC_H, [op("tooltipList.ext", {of: $("list")})]),
     dispatch(rec({effects: op("tooltipList.effect", {of: $("list"), tooltips: op("list", {of: [tipOp(0, $("cB"))]})})})), adv(50), st("l0", take("log")),
     dispatch(rec({effects: op("tooltipList.effect", {of: $("list"), tooltips: op("list", {of: [tipOp(1, $("cB")), tipOp(2, $("cB"))]})})})), adv(50),
     st("l1", take("log")), st("views", op("tooltipPlugin.views", {view: $("v")})), st("same", op("same", {a: op("item", {of: $("views"), index: 0}), b: op("item", {of: $("views"), index: 1})})),
     st("s1", styles()), st("p1", op("tooltipPlugin.state", {view: $("v")})),
     dispatch(rec({effects: op("tooltipList.effect", {of: $("list"), tooltips: op("list", {of: []})})})), adv(50), st("l2", take("log")),
     op("view.destroy", {view: $("v")}), st("l3", take("log"))],
    {first: $("l0"), twoShared: $("l1"), sameView: $("same"), nodes: $("s1"), plugin: $("p1"), cleared: $("l2"), destroyed: $("l3")})
  // tooltips present when the plugin is constructed: views in array order, nodes in reverse, sides from `above`
  F(V("TooltipViewManager.constructor.B1", "tooltipPlugin.constructor.B1", "tooltipPlugin.createTooltip.B3", "TooltipView.mount.B1"), "manager.atConstruction",
    [L("log"), st("n", op("cell.make", {value: 0})),
     st("A", tipOp(0, box("A", {counter: $("n"), width: 50, height: 20, log: $("log"), methods: ["mount"]}))),
     st("B", tipOp(5, box("B", {counter: $("n"), width: 50, height: 20, log: $("log"), methods: ["mount"]}), {above: true})),
     st("C", tipOp(33, box("C", {counter: $("n"), width: 50, height: 20, log: $("log"), methods: ["mount"]}), {above: true})),
     ...mount(DOC_P, [show($("A")), show(null), show($("B")), show($("C"))]), st("l", take("log")), st("s", styles()), st("p", op("tooltipPlugin.state", {view: $("v")}))],
    {log: $("l"), nodes: $("s"), plugin: $("p")})
  // a flipped side survives a list change (TooltipViewManager.update.B5, CHANGELOG 6.21.3)
  F(V("TooltipViewManager.update.B5", "Tooltip.above.B1"), "manager.sideSurvives",
    [st("list", op("tooltipList.make")), st("C", tipOp(5, box("C", {width: 50, height: 20}), {above: true})), st("X", tipOp(33, box("X", {width: 50, height: 20}), {above: true})),
     ...mount(DOC_P, [op("tooltipList.ext", {of: $("list")})]),
     dispatch(rec({effects: op("tooltipList.effect", {of: $("list"), tooltips: op("list", {of: [$("C")]})})})), adv(50), st("p0", op("tooltipPlugin.state", {view: $("v")})), st("s0", styles()),
     dispatch(rec({effects: op("tooltipList.effect", {of: $("list"), tooltips: op("list", {of: [$("X"), $("C")]})})})), st("p1", op("tooltipPlugin.state", {view: $("v")})), adv(50),
     st("p2", op("tooltipPlugin.state", {view: $("v")})), st("s2", styles())],
    {afterFlip: $("p0"), stylesAfterFlip: $("s0"), afterListChange: $("p1"), afterMeasure: $("p2"), styles: $("s2")})
  // an arrow already in the view's dom; showTooltip.of(null) alone; no plugin
  F(V("tooltipPlugin.createTooltip.B2"), "create.arrowPresent",
    [st("t", tipOp(5, box("t", {text: "x", arrowChild: true}), {arrow: true})), ...mount(DOC_P, [show($("t"))]), st("s", styles())], {styles: $("s")})
  F(V("tooltipPlugin.createTooltip.B2", "Tooltip.arrow.B1"), "create.arrowNested",
    [st("t", tipOp(5, op("create.box", {name: "t", width: 60, height: 20}), {arrow: true})), ...mount(DOC_P, [show($("t"))]), st("s", styles())], {styles: $("s")})
  F(V("showTooltip.B1", "tooltipPlugin.maybeMeasure.B1", "repositionTooltips.B1"), "plugin.nullOnly",
    [...mount(DOC_P, [show(null)]), st("p0", op("tooltipPlugin.state", {view: $("v")})), op("repositionTooltips", {view: $("v")}),
     st("p1", op("tooltipPlugin.state", {view: $("v")})), adv(50), st("s", styles())],
    {plugin: $("p0"), afterReposition: $("p1"), styles: $("s")})
  F(V("getTooltip.B1", "repositionTooltips.B1"), "plugin.none",
    [...mount(DOC_P, []), op("repositionTooltips", {view: $("v")}), st("p", op("tooltipPlugin.state", {view: $("v")})),
     st("g", op("getTooltip", {view: $("v"), tooltip: tipOp(0, box("x", {width: 1, height: 1}))}))],
    {plugin: $("p"), getTooltip: $("g")})
  // a configured parent: the container, the theme classes, a change of parent and of position, destroy
  {
    const steps: any[] = [L("log"), st("par", op("page.container")), st("par2", op("page.container")), st("comp", op("compartment.make")), st("comp2", op("compartment.make")),
      st("t", tipOp(5, box("t", {width: 100, height: 40, log: $("log"), methods: ["mount", "destroy"]}))), st("u", tipOp(19, box("u", {width: 50, height: 20}))),
      ...mount(DOC_P, [show($("t")), show($("u")), op("compartment.of", {comp: $("comp"), ext: op("ext.tooltips", {config: rec({parent: $("par")})})}),
        op("compartment.of", {comp: $("comp2"), ext: op("ext.theme", {spec: {}})})]),
      st("c0", op("page.containerClass", {of: $("par")})), st("s0", op("tooltips.styles", {view: $("v"), root: $("par")})), st("e0", styles()),
      dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp2"), ext: op("ext.theme", {spec: {}, dark: true})})})), adv(50),
      st("c1", op("page.containerClass", {of: $("par")})),
      dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.tooltips", {config: rec({parent: $("par2")})})})})), adv(50),
      st("n1", op("page.children", {of: $("par")})), st("s1", op("tooltips.styles", {view: $("v"), root: $("par2")})),
      dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.tooltips", {config: rec({parent: $("par2"), position: "absolute"})})})})), adv(50),
      st("s2", op("tooltips.styles", {view: $("v"), root: $("par2")})),
      dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.tooltips")})})), adv(50),
      st("n3", op("page.children", {of: $("par2")})), st("s3", styles()),
      op("view.destroy", {view: $("v")}), st("ld", take("log"))]
    F(V("tooltipPlugin.update.B4", "tooltipPlugin.update.B5", "tooltipPlugin.update.B3", "tooltipConfig.combine.B2", "tooltipPlugin.update.B6", "tooltipPlugin.destroy.B1"), "config.parent",
      steps, {containerClass: $("c0"), inContainer: $("s0"), inEditor: $("e0"), containerClassDark: $("c1"), oldParentChildren: $("n1"), inNewParent: $("s1"),
        absolute: $("s2"), newParentChildrenAfterNoParent: $("n3"), backInEditor: $("s3"), log: $("ld")})
    F(V("tooltipPlugin.destroy.B2", "tooltipPlugin.destroy.B1"), "config.parentDestroyed",
      [L("log"), st("par", op("page.container")), st("t", tipOp(5, box("t", {width: 100, height: 40, log: $("log"), methods: ["destroy"]}))),
       ...mount(DOC_P, [show($("t")), op("ext.tooltips", {config: rec({parent: $("par")})})]), st("n0", op("page.children", {of: $("par")})),
       op("view.destroy", {view: $("v")}), st("n1", op("page.children", {of: $("par")})), st("ld", take("log"))],
      {before: $("n0"), after: $("n1"), log: $("ld")})
    F(V("tooltipPlugin.update.B3", "tooltipConfig.combine.B1"), "config.positionChange",
      [st("comp", op("compartment.make")), st("t", tipOp(5, box("t", {width: 100, height: 40}))),
       ...mount(DOC_P, [show($("t")), op("compartment.of", {comp: $("comp"), ext: op("ext.tooltips")})]), st("s0", styles()),
       dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.tooltips", {config: {position: "absolute"}})})})), st("s1", styles()), adv(50), st("s2", styles()),
       dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.tooltips", {config: {position: "fixed"}})})})), adv(50), st("s3", styles())],
      {fixed: $("s0"), absoluteBeforeMeasure: $("s1"), absolute: $("s2"), fixedAgain: $("s3")})
  }
  // the editor out of the window's view and back; a scroll of the editor's own scroller
  F(V("tooltipPlugin.maybeMeasure.B3", "tooltipPlugin.eventObservers.scroll.B1", "tooltipPlugin.maybeMeasure.B2"), "inView.windowScroll",
    [L("log"), op("page.spacer", {height: 3000}), st("t", tipOp(5, box("t", {width: 100, height: 20, log: $("log"), methods: ["positioned"]}))),
     ...mount(DOC_P, [show($("t"))]), st("s0", styles()), st("p0", op("tooltipPlugin.state", {view: $("v")})), st("l0", take("log")),
     op("page.scroll", {y: 1000}), leaveTo(), adv(100), st("s1", styles()), st("p1", op("tooltipPlugin.state", {view: $("v")})), st("m1", op("view.metrics", {view: $("v")})), st("l1", take("log")),
     op("page.scroll", {y: 10}), move(OUTSIDE[0], OUTSIDE[1] + 1), adv(100), st("s2", styles()), st("p2", op("tooltipPlugin.state", {view: $("v")})), st("l2", take("log"))],
    {inView: $("s0"), plugin0: $("p0"), log0: $("l0"), scrolledAway: $("s1"), plugin1: $("p1"), metrics1: $("m1"), log1: $("l1"), back: $("s2"), plugin2: $("p2"), log2: $("l2")})
  {
    const doc = Array.from({length: 10}, (_, i) => "line " + i).join("\n")
    F(V("tooltipPlugin.eventObservers.scroll.B1", "Tooltip.clip.B1", "tooltipPlugin.writeMeasure.B1"), "inView.scrollerScroll",
      [st("t", tipOp(42, box("t", {width: 100, height: 20}))),
       ...mount(doc, [show($("t")), op("ext.theme", {spec: {"&": {height: "60px"}, ".cm-scroller": {overflow: "auto"}}})]),
       st("s0", styles()), op("view.scrollTop", {view: $("v"), top: 120}), leaveTo(), adv(100), st("a1", coordsOf(42)), st("s1", styles()),
       op("view.scrollTop", {view: $("v"), top: 0}), move(OUTSIDE[0], OUTSIDE[1] + 1), adv(100), st("s2", styles())],
      {before: $("s0"), anchorScrolled: $("a1"), scrolled: $("s1"), back: $("s2")})
  }
  // the size observer: the client changes its node's size, the plugin re-places it 50 ms after the browser reports it
  F(V("tooltipPlugin.constructor.B2", "tooltipPlugin.measureSoon.B1"), "observer.resize",
    [L("log"), st("t", tipOp(19, box("t", {width: 100, height: 20, log: $("log"), methods: ["positioned"]}), {above: true})), ...mount(DOC_P, [show($("t"))]),
     st("s0", styles()), leaveTo(), adv(100), st("l0", take("log")),
     op("tooltips.setSize", {view: $("v"), index: 0, width: 100, height: 10}), move(OUTSIDE[0], OUTSIDE[1] + 1), adv(49), st("s1", styles()), st("l1", take("log")),
     st("p1", op("tooltipPlugin.state", {view: $("v")})), adv(1), st("s2", styles()), st("l2", take("log")), st("p2", op("tooltipPlugin.state", {view: $("v")})),
     adv(16), st("s3", styles()), st("l3", take("log"))],
    {placed: $("s0"), logFirstTurn: $("l0"), at49: [$("s1"), $("l1"), $("p1")], at50: [$("s2"), $("l2"), $("p2")], at66: [$("s3"), $("l3")]},
    {note: "the size observer's measureSoon timer is set when the browser delivers the observation, during the settle of the between op; the measure it requests runs at the next animation frame"})
  // a tooltip taller than the window (resize false): the intersection observer reports a ratio below 1
  F(V("tooltipPlugin.constructor.B3", "tooltipPlugin.measureSoon.B1", "TooltipView.resize.B1"), "observer.intersection",
    [L("log"), st("t", tipOp(5, box("t", {width: 100, height: 700, log: $("log"), methods: ["positioned"], resize: false}))), ...mount(DOC_P, [show($("t"))]),
     st("s0", styles()), st("l0", take("log")), leaveTo(), adv(49), st("l1", take("log")), adv(1), st("l2", take("log")), adv(16), st("l3", take("log")),
     move(OUTSIDE[0], OUTSIDE[1] + 1), adv(100), st("l4", take("log"))],
    {placed: $("s0"), log0: $("l0"), log49: $("l1"), log50: $("l2"), log66: $("l3"), logAfterSecondTurn: $("l4")})
  // the intersection observer alone: the node moved without a size change (no size observation), partly out of the
  // window (ratio below 1: a measure 50 ms later puts it back), then wholly inside it (ratio 1: no measure)
  F(V("tooltipPlugin.constructor.B3", "tooltipPlugin.measureSoon.B1"), "observer.intersectionOnly",
    [L("log"), st("t", tipOp(5, box("t", {width: 100, height: 20, log: $("log"), methods: ["positioned"]}))), ...mount(DOC_P, [show($("t"))]),
     leaveTo(), adv(100), st("s0", styles()), st("l0", take("log")),
     op("tooltips.setTop", {view: $("v"), index: 0, top: 590}), move(OUTSIDE[0], OUTSIDE[1] + 1), st("r1", op("tooltips.rects", {view: $("v")})),
     adv(49), st("l1", take("log")), adv(1), st("p2", op("tooltipPlugin.state", {view: $("v")})), adv(16), st("l2", take("log")), st("s2", styles()),
     op("tooltips.setTop", {view: $("v"), index: 0, top: 300}), move(OUTSIDE[0], OUTSIDE[1] + 2), adv(100), st("l3", take("log")), st("s3", styles())],
    {placed: $("s0"), logStart: $("l0"), movedOut: $("r1"), log49: $("l1"), at50: $("p2"), log66: $("l2"), back: $("s2"), logMovedIn: $("l3"), movedIn: $("s3")})
  // 100 times the typical size: 3,000 lines, a tooltip far outside the viewport, then the scroller moved to it
  {
    const doc = Array.from({length: 3000}, (_, i) => "line " + i).join("\n")
    const pos = Array.from({length: 2500}, (_, i) => ("line " + i + "\n").length).reduce((a, x) => a + x, 0) + 2
    F(V("tooltipPlugin.readMeasure.B2", "Tooltip.pos.B1", "tooltipPlugin.writeMeasure.B1"), "large.offViewport",
      [st("t", tipOp(pos, box("t", {width: 100, height: 20}))),
       ...mount(doc, [show($("t")), op("ext.theme", {spec: {"&": {height: "300px"}, ".cm-scroller": {overflow: "auto"}}})]),
       st("a0", coordsOf(pos)), st("s0", styles()),
       dispatch(rec({effects: op("effect.scrollIntoView", {pos})})), adv(100), leaveTo(), adv(100), st("a1", coordsOf(pos)), st("s1", styles())],
      {anchor: $("a0"), styles: $("s0"), anchorScrolled: $("a1"), scrolled: $("s1")})
  }

  // ===== hover tooltips
  const H = {options: {hoverTime: 10}}
  /** The common start of a hover program: a call log, a source, its hoverTooltip and a mounted view. */
  const hoverBase = (doc: string, src: any, hover: any = H, exts: any[] = []) => [L("calls"),
    st("src", op("source.make", {calls: $("calls"), ...src})), st("ext", op("ext.hoverTooltip", {source: $("src"), ...hover})), ...mount(doc, [$("ext"), ...exts])]
  const text = (t: string) => box(t, {text: t})
  // documents for the hover cases: `sh` shifts the positions the cases name, past the inserted prefix
  type Doc = {name: string, doc: string, sh: number, ins: string}
  const docs: Doc[] = [
    {name: "ascii", doc: DOC_H, sh: 0, ins: "xy"},
    {name: "astral", doc: ASTRAL + DOC_H, sh: 2, ins: EMOJI},
  ]
  const moreDocs: Doc[] = [
    {name: "crlf", doc: DOC_H.replace(/\n/g, "\r\n"), sh: 0, ins: "xy"},
    {name: "loneCR", doc: DOC_H.replace(/\n/g, "\r"), sh: 0, ins: "xy"},
    {name: "u2028", doc: "hello world\nsecond line here\nthird", sh: 0, ins: "xy"},
    {name: "combining", doc: "héllo world\nsecond line here\nthird", sh: 1, ins: "é"},
    {name: "emoji", doc: EMOJI + DOC_H, sh: 2, ins: EMOJI},
  ]
  const at = (c: any, dx = 1, dy = 1): [number, number] => [c.left + dx, c.top + dy]

  // the hover time, the source's call, the host (probe-page-hover.ts, defaultTime, hoverTimeZero, rearm)
  for (const d of [...docs, ...moreDocs]) {
    const [c] = await coords(d.doc, [], [2 + d.sh])
    F(V("hoverTooltip.B1", "hoverTooltip.B2", "HoverPlugin.mousemove.B1", "HoverPlugin.checkHover.B2", "HoverPlugin.startHover.B3", "HoverPlugin.startHover.B4",
      "HoverPlugin.startHover.B5", "HoverPlugin.startHover.B6", "HoverPlugin.startHover.B7", "HoverPlugin.activateHover.B1", "hasHoverTooltips.B1",
      "HoverTooltipSource.B1", "showHoverTooltip.B1", "showHoverTooltipHost.B2", "HoverTooltipHost.constructor.B1", "HoverTooltipHost.createHostedView.B1",
      "HoverPlugin.constructor.B1", "HoverPlugin.active.B1", "HoverTooltipHost.create.B1"), "hover.defaultTime." + d.name,
      [...hoverBase(d.doc, {answer: "one", range: [0, 100], tips: [{create: text("a")}]}, {}), st("has0", op("hasHoverTooltips", {view: $("v")})),
       st("t0", op("clock.now")), st("c", coordsOf(2 + d.sh)), move(...at(c)), adv(299), st("before", op("copy", {of: $("calls")})), adv(1),
       st("act", active()), st("host", op("hover.host", {view: $("v")})), st("has", op("hasHoverTooltips", {view: $("v")})), st("s", styles()),
       st("info", op("hover.hostInfo", {view: $("v")})), adv(50), st("s2", styles())],
      {start: $("t0"), aimed: $("c"), callsBefore300: $("before"), calls: $("calls"), active: $("act"), host: $("host"), hasBefore: $("has0"), has: $("has"),
        stylesAtCall: $("s"), hostInfo: $("info"), stylesAfterMeasure: $("s2")})
  }
  for (const [name, hoverTime] of [["zero", 0], ["nan", {js_number: "NaN"}], ["ten", 10], ["thousand", 1000]] as const) {
    for (const d of docs) {
      const [c] = await coords(d.doc, [], [2 + d.sh])
      F(V("hoverTooltip.B2", "HoverPlugin.checkHover.B2"), "hover.hoverTime." + name + "." + d.name,
        [...hoverBase(d.doc, {answer: "one", tips: [{create: text("a")}]}, {options: {hoverTime}}), st("c", coordsOf(2 + d.sh)), move(...at(c)),
         adv(9), st("at9", op("copy", {of: $("calls")})), adv(1), st("at10", op("copy", {of: $("calls")})), adv(289), st("at299", op("copy", {of: $("calls")})),
         adv(1), st("at300", op("copy", {of: $("calls")})), adv(700), st("act", active())],
        {aimed: $("c"), at9: $("at9"), at10: $("at10"), at299: $("at299"), at300: $("at300"), calls: $("calls"), active: $("act")})
    }
  }
  for (const d of docs) {
    const [c2, c3] = await coords(d.doc, [], [2 + d.sh, 3 + d.sh])
    F(V("HoverPlugin.checkHover.B2", "HoverPlugin.mousemove.B1"), "hover.rearm." + d.name,
      [...hoverBase(d.doc, {answer: "one", tips: [{create: text("a")}]}, {}), st("c2", coordsOf(2 + d.sh)), st("c3", coordsOf(3 + d.sh)), st("t0", op("clock.now")),
       move(...at(c2)), adv(100), move(...at(c3)), adv(200),
       st("at300", op("copy", {of: $("calls")})), adv(99), st("at399", op("copy", {of: $("calls")})), adv(1), st("act", active())],
      {start: $("t0"), aimed: [$("c2"), $("c3")], at300: $("at300"), at399: $("at399"), calls: $("calls"), active: $("act")}, {})
  }

  // the position and side startHover gives the source (probe-page-hover.ts: side and distance rules)
  const sideCase = async (name: string, d: Doc, pos: number, dx: number, dy: number, bs: string[], exts: any[] = [], note?: string) => {
    const [c] = await coords(d.doc, exts, [pos])
    const x = c.left + dx, y = c.top + dy
    F(V(...bs), "hover.side." + name + "." + d.name,
      [...hoverBase(d.doc, {answer: "one", tips: [{create: text("a")}]}, H, exts), st("c", coordsOf(pos)),
       st("pr", op("view.posAtCoords", {view: $("v"), x, y})), st("cl", op("capture", {do: op("view.coordsForChar", {view: $("v"), pos: Math.max(0, pos - 1)})})),
       st("cr", op("capture", {do: op("view.coordsForChar", {view: $("v"), pos})})), st("m", op("view.metrics", {view: $("v")})),
       move(x, y), adv(20), st("act", active())],
      {aimed: $("c"), posAtPoint: $("pr"), charBefore: $("cl"), charAt: $("cr"), metrics: $("m"), calls: $("calls"), active: $("act")}, note ? {note} : {})
  }
  const SIDE = ["HoverPlugin.startHover.B5", "HoverPlugin.startHover.B3", "HoverPlugin.startHover.B4", "HoverPlugin.startHover.B6", "HoverPlugin.startHover.B7", "HoverTooltipSource.B1"]
  for (const d of [...docs, ...moreDocs]) {
    const end = d.doc.replace(/\r\n/g, "\n").length  // cm6's Text holds a CRLF as one line break
    const lineEnd = d.doc.indexOf(d.name == "loneCR" ? "\r" : d.name == "crlf" ? "\r" : "\n")
    await sideCase("rightOfBoundary", d, 2 + d.sh, 1, 1, SIDE)
    await sideCase("leftOfBoundary", d, 2 + d.sh, -1, 1, SIDE)
    await sideCase("pastLineEndNear", d, lineEnd, 6, 1, SIDE)
    await sideCase("pastLineEndFar", d, lineEnd, 20, 1, SIDE)
    await sideCase("pastLineEndAtWidth", d, lineEnd, 8, 1, SIDE)
    await sideCase("pastLineEndBeyondWidth", d, lineEnd, 9, 1, SIDE)
    await sideCase("atDocStartLeft", d, 0, -3, 1, SIDE)
    await sideCase("atDocStartFarLeft", d, 0, -9, 1, SIDE)
    await sideCase("pastDocEnd", d, end, 6, 1, SIDE)
  }
  // between two lines: the pointer must be within the character box (probe-page-extra.ts, betweenLines); a MouseEvent's
  // clientY is an integer
  for (const d of docs) {
    const pos = 14 + d.sh
    const [c] = await coords(d.doc, [], [pos])
    const steps: any[] = [...hoverBase(d.doc, {answer: "value", value: null}, H), st("c", coordsOf(pos))]
    const out: any = {aimed: $("c")}
    ;[-3, -1, 0, 1, 0.5].forEach((dy, i) => {
      const y = c.top + dy
      steps.push(st("p" + i, op("view.posAtCoords", {view: $("v"), x: c.left + 1, y})), st("q" + i, op("view.posAtCoords", {view: $("v"), x: c.left + 1, y: Math.trunc(y)})),
        move(c.left + 1, y), adv(20), st("k" + i, take("calls")))
      out["dy" + dy] = {pos: $("p" + i), posTruncated: $("q" + i), calls: $("k" + i)}
    })
    F(V("HoverPlugin.startHover.B4", "HoverPlugin.startHover.B3", "HoverPlugin.mousemove.B1"), "hover.betweenLines." + d.name, steps, out,
      {note: "pointer y offsets from line 2's top: -3, -1, 0, 1, 0.5"})
  }
  // a widget: its start and side 1 (probe-page-hover.ts, widget)
  for (const d of docs) {
    const w = op("ext.replaceWidget", {from: 6 + d.sh, to: 9 + d.sh, text: "[WIDGET]"})
    const [l, r] = await coords(d.doc, [w], [[6 + d.sh, 1], [9 + d.sh, -1]])
    for (const [name, x] of [["nearRight", r.left - 2], ["nearLeft", l.left + 2]] as const)
      F(V("HoverPlugin.startHover.B2", "HoverPlugin.startHover.B7"), "hover.widget." + name + "." + d.name,
        [...hoverBase(d.doc, {answer: "one", tips: [{create: text("a")}]}, H, [w]), st("l", op("view.coordsAtPos", {view: $("v"), pos: 6 + d.sh, side: 1})),
         st("r", op("view.coordsAtPos", {view: $("v"), pos: 9 + d.sh, side: -1})), move(x, l.top + 2), adv(20), st("act", active())],
        {widgetStart: $("l"), widgetEnd: $("r"), calls: $("calls"), active: $("act")})
  }
  // right-to-left text: the side is mirrored on the first line, not on a later one (tooltip-q4)
  for (const [name, doc, pos] of [["rtlFirstLine", "אבג abc", 1], ["rtlFirstLineAstral", "א" + ASTRAL + "ב abc", 3]] as const) {
    const [c] = await coords(doc, [], [pos])
    for (const dx of [1, -1])
      F(V("HoverPlugin.startHover.B5"), "hover.rtl." + name + (dx > 0 ? ".right" : ".left"),
        [...hoverBase(doc, {answer: "value", value: null}, H), st("c", coordsOf(pos)), st("bidi", op("view.bidiSpans", {view: $("v"), line: 1})),
         move(c.left + dx, c.top + 1), adv(20)], {aimed: $("c"), bidi: $("bidi"), calls: $("calls")})
  }
  for (const [name, doc] of [["ascii", "abc\nאבגד"], ["astral", ASTRAL + "bc\nאבגד"], ["firstLineRtl", "אבגד\nabc"]] as const) {
    const from = doc.indexOf("\n") + 1
    const poss = name == "firstLineRtl" ? [1, 2] : [from + 1, from + 2]
    const cs = await coords(doc, [], poss)
    const steps: any[] = [...hoverBase(doc, {answer: "value", value: null}, H), st("bidi1", op("view.bidiSpans", {view: $("v"), line: 1})), st("bidi2", op("view.bidiSpans", {view: $("v"), line: 2}))]
    const out: any = {bidi1: $("bidi1"), bidi2: $("bidi2")}
    poss.forEach((pos, i) => {
      for (const dx of [-2, 2]) {
        const k = "h" + i + (dx < 0 ? "l" : "r")
        steps.push(st("c" + k, coordsOf(pos)), move(cs[i].left + dx, cs[i].top + 2), adv(20), st(k, take("calls")))
        out[k] = {aimed: $("c" + k), calls: $(k)}
      }
    })
    F(V("HoverPlugin.startHover.B5"), "hover.rtlSecondLine." + name, steps, out, {note: "for each position, the pointer 2 px left (l) and right (r) of it"})
  }
  // wide and astral characters (probe-page-wide.ts, tooltip-q1): every pointer x from 4 to 44 across the line
  for (const [name, doc] of [["emoji", "a" + EMOJI + "b"], ["cjk", "a中b"], ["astralNarrow", "a" + ASTRAL + "b"], ["combining", "aéb"]] as const) {
    const [c0] = await coords(doc, [], [0])
    const y = c0.top + 2
    const steps: any[] = [...hoverBase(doc, {answer: "value", value: null}, H)]
    const out: any = {coords: [], chars: [], hits: []}
    for (let p = 0; p <= Math.min(4, doc.length); p++) {
      steps.push(st("cp" + p, coordsOf(p)), st("cc" + p, op("capture", {do: op("view.coordsForChar", {view: $("v"), pos: p})})))
      out.coords.push($("cp" + p)); out.chars.push($("cc" + p))
    }
    for (let x = 4; x <= 44; x += 2) {
      steps.push(st("p" + x, op("view.posAtCoords", {view: $("v"), x, y})), move(x, y), adv(20), st("k" + x, take("calls")), leaveTo())
      out.hits.push([$("p" + x), $("k" + x)])
    }
    F(V("HoverPlugin.startHover.B6", "HoverPlugin.startHover.B5", "HoverPlugin.startHover.B3", "HoverPlugin.mouseleave.B1"), "hover.wide." + name, steps, out,
      {note: "hits: for each pointer x from 4 to 44 by 2, the precise posAtCoords and the source's calls"})
  }
  // seeded pointer points over the hover documents
  for (const d of docs) {
    const steps: any[] = [...hoverBase(d.doc, {answer: "value", value: null}, H), st("m", op("view.metrics", {view: $("v")}))]
    const out: any = {metrics: $("m"), hits: []}
    for (let i = 0; i < 12; i++) {
      const x = R.int(200) - 10 + (R.chance(0.3) ? 0.5 : 0), y = R.int(80)
      steps.push(st("p" + i, op("view.posAtCoords", {view: $("v"), x, y})), move(x, y), adv(20), st("k" + i, take("calls")), leaveTo())
      out.hits.push([$("p" + i), $("k" + i)])
    }
    F(V("HoverPlugin.startHover.B3", "HoverPlugin.startHover.B4", "HoverPlugin.startHover.B5", "HoverPlugin.startHover.B6", "HoverPlugin.startHover.B7"),
      "hover.seededPoints." + d.name, steps, out, {seed: SEED})
  }
  // the pointer over another tooltip (not document content): no tile, no call
  for (const d of docs) {
    const [c] = await coords(d.doc, [], [2 + d.sh])
    F(V("HoverPlugin.startHover.B1"), "hover.overOtherTooltip." + d.name,
      [L("calls"), st("src", op("source.make", {calls: $("calls"), answer: "one", tips: [{create: text("a")}]})), st("ext", op("ext.hoverTooltip", {source: $("src"), ...H})),
       st("t", tipOp(2 + d.sh, box("t", {width: 100, height: 40}))), ...mount(d.doc, [$("ext"), show($("t"))]), st("r", op("tooltips.rects", {view: $("v")})),
       move(c.left + 20, c.bottom + 15), adv(20), st("act", active())],
      {tooltipRects: $("r"), calls: $("calls"), active: $("act")})
  }

  // closing by the pointer (probe-page-hover.ts: pointClose, rangeClose, inTooltip, leave)
  for (const d of docs) {
    const [c2, c4] = await coords(d.doc, [], [2 + d.sh, 4 + d.sh])
    F(V("HoverPlugin.mousemove.B2", "HoverPlugin.mousemove.B3", "Tooltip.end.B1", "HoverPlugin.checkHover.B2"), "hover.pointClose." + d.name,
      [...hoverBase(d.doc, {answer: "one", tips: [{create: text("a")}]}), move(...at(c2)), adv(20), st("s0", active()),
       move(...at(c2, 2)), adv(20), st("s1", active()), st("k1", op("copy", {of: $("calls")})), move(...at(c4)), st("s2", active()), adv(20), st("s3", active())],
      {shown: $("s0"), samePos: $("s1"), callsSamePos: $("k1"), movedTo4: $("s2"), afterTimer: $("s3"), calls: $("calls")})
  }
  for (const d of docs) {
    const [c3, c7, c8, c10] = await coords(d.doc, [], [3 + d.sh, 7 + d.sh, 8 + d.sh, 10 + d.sh])
    F(V("HoverPlugin.mousemove.B3", "isOverRange.B2", "Tooltip.end.B1"), "hover.rangeClose." + d.name,
      [...hoverBase(d.doc, {answer: "one", tips: [{pos: 2 + d.sh, end: 8 + d.sh, create: text("r")}]}), move(...at(c3)), adv(20), st("s0", active()),
       move(...at(c7)), st("s1", active()), move(...at(c8, 1)), st("s2", active()), move(...at(c10)), st("s3", active())],
      {shown: $("s0"), inside: $("s1"), atEnd: $("s2"), pastEnd: $("s3")})
  }
  // the pointer below the last line: isOverRange's document bottom (the top padding counted twice)
  for (const d of docs) {
    const tall = op("ext.theme", {spec: {"&": {height: "200px"}}})
    const endPos = d.doc.length
    const [c30, cEnd] = await coords(d.doc, [tall], [endPos - 3, endPos])
    for (const k of [1, 12, 14, 15, 16, 20]) {
      F(V("isOverRange.B1", "isOverRange.B2", "HoverPlugin.mousemove.B3"), "hover.belowDoc." + k + "." + d.name,
        [...hoverBase(d.doc, {answer: "one", tips: [{pos: endPos - 5, end: endPos, create: text("r")}]}, H, [tall]), move(...at(c30)), adv(20), st("s0", active()),
         st("m", op("view.metrics", {view: $("v")})), st("ce", coordsOf(endPos)), st("pi", op("view.posAtCoords", {view: $("v"), x: c30.left + 1, y: cEnd.bottom + k, precise: false})),
         move(c30.left + 1, cEnd.bottom + k), st("s1", active())],
        {shown: $("s0"), metrics: $("m"), lastChar: $("ce"), imprecisePos: $("pi"), afterMove: $("s1")}, {note: "pointer " + k + " px below the last line's bottom"})
    }
  }
  // the host's box with its 4 px margin and its arrow
  for (const d of docs) for (const arrow of [false, true]) {
    const base = hoverBase(d.doc, {answer: "one", tips: [{create: box("h", {width: 60, height: 30}), ...(arrow ? {options: {arrow: true}} : {})}]})
    const [c2] = await coords(d.doc, [], [2 + d.sh])
    const pre = await measure([...base, move(...at(c2)), adv(100), st("r", op("tooltips.rects", {view: $("v")})), st("ar", op("tooltips.arrowRect", {view: $("v"), index: 0}))],
      {r: $("r"), ar: $("ar")})
    const r = pre.r[0], ar = pre.ar
    const pts: [string, number, number][] = [["inside", r.left + 5, r.top + 5], ["right4", r.right + 4, r.top + 5], ["right5", r.right + 5, r.top + 5]]
    // isInTooltip widens the box's vertical span to the arrow's, over the box's whole width: x near the box's right edge,
    // over text far from the anchor, so that isOverRange does not keep the tooltip open
    if (arrow && ar) pts.push(["arrowTop4", r.right - 2, ar.top - 4], ["arrowTop5", r.right - 2, ar.top - 5])
    else pts.push(["top4", r.left + 30, r.top - 4], ["top5", r.left + 30, r.top - 5])
    for (const [pn, x, y] of pts)
      F(V("isInTooltip.B1", "HoverPlugin.mousemove.B2"), "hover.inTooltip." + (arrow ? "arrow." : "") + pn + "." + d.name,
        [...base, move(...at(c2)), adv(100), st("r", op("tooltips.rects", {view: $("v")})), st("ar", op("tooltips.arrowRect", {view: $("v"), index: 0})), st("s0", active()),
         st("p", op("view.posAtCoords", {view: $("v"), x, y})), move(x, y), st("s1", active())],
        {rects: $("r"), arrowRect: $("ar"), shown: $("s0"), posAtPoint: $("p"), afterMove: $("s1")})
  }
  // leaving the editor
  for (const d of docs) {
    const [c2] = await coords(d.doc, [], [2 + d.sh])
    F(V("HoverPlugin.mouseleave.B2", "HoverPlugin.mouseleave.B1"), "hover.leave.toPage." + d.name,
      [...hoverBase(d.doc, {answer: "one", tips: [{create: text("a")}]}), move(...at(c2)), adv(20), st("s0", active()), leaveTo(), st("s1", active())],
      {shown: $("s0"), left: $("s1")})
    F(V("HoverPlugin.mouseleave.B1"), "hover.leave.beforeTimer." + d.name,
      [...hoverBase(d.doc, {answer: "one", tips: [{create: text("a")}]}, {}), move(...at(c2)), adv(100), leaveTo(), adv(400), st("s1", active())],
      {calls: $("calls"), active: $("s1")})
    // into the tooltip: only with tooltips({parent}) is the tooltip outside view.dom, so that leaving the editor for it
    // fires mouseleave (in view.dom, a fixed tooltip is a descendant of the editor and no mouseleave fires)
    const withParent = async (parent: boolean) => {
      const base = [L("calls"), ...(parent ? [st("par", op("page.container"))] : []),
        st("src", op("source.make", {calls: $("calls"), answer: "one", tips: [{create: box("h", {width: 60, height: 30})}]})),
        st("ext", op("ext.hoverTooltip", {source: $("src"), ...H})),
        ...mount(d.doc, [$("ext"), ...(parent ? [op("ext.tooltips", {config: rec({parent: $("par")})})] : [])])]
      const rects = parent ? op("tooltips.rects", {view: $("v"), root: $("par")}) : op("tooltips.rects", {view: $("v")})
      const pre = await measure([...base, move(...at(c2)), adv(100), st("r", rects)], {r: $("r")})
      const r = pre.r[0], tin: [number, number] = [r.left + 10, r.top + 10]
      F(V("HoverPlugin.watchTooltipLeave.B1", "HoverPlugin.mouseleave.B2", "isInTooltip.B1"), "hover.leave.intoTooltip." + (parent ? "parent." : "inEditor.") + d.name,
        [...base, move(...at(c2)), adv(100), st("r", rects), st("s0", active()),
         move(...tin), st("s1", active()), move(...at(c2)), st("s2", active()), move(...tin), st("s3", active()), leaveTo(), st("s4", active())],
        {rects: $("r"), shown: $("s0"), editorToTooltip: $("s1"), tooltipToEditor: $("s2"), editorToTooltipAgain: $("s3"), tooltipToPage: $("s4")})
    }
    await withParent(true)
    await withParent(false)
  }

  // activateHover: locked, one plugin chosen (probe-page-hover.ts: activateLocked, activateOne)
  for (const d of docs) {
    const [c20] = await coords(d.doc, [], [20 + d.sh])
    const two = [L("calls"), L("callsB"), st("srcA", op("source.make", {calls: $("calls"), answer: "one", range: [0, 100], tips: [{create: text("a")}]})),
      st("srcB", op("source.make", {calls: $("callsB"), answer: "one", range: [0, 100], tips: [{create: text("b")}]})),
      st("a", op("ext.hoverTooltip", {source: $("srcA"), ...H})), st("b", op("ext.hoverTooltip", {source: $("srcB"), ...H})), ...mount(d.doc, [$("a"), $("b")])]
    F(V("activateHover.B1", "activateHover.B3", "hoverPlugin.B1", "hoverTooltip.B4", "HoverPlugin.mouseleave.B2", "HoverPlugin.mousemove.B2", "hoverTooltip.B7", "hoverTooltip.B9"),
      "activate.locked." + d.name,
      [...two, op("activateHover", {view: $("v"), pos: 3 + d.sh, side: 1, until: "docChanged"}), st("a0", active("a")), st("b0", active("b")), st("h0", op("hover.host", {view: $("v")})),
       move(...at(c20)), adv(5), st("a1", active("a")), st("b1", active("b")), leaveTo(), st("a2", active("a")), st("b2", active("b")),
       dispatch({selection: {anchor: 5 + d.sh}}), st("a3", active("a")), st("b3", active("b")), dispatch({changes: {from: 0, insert: d.ins}}), st("a4", active("a")), st("b4", active("b"))],
      {activated: [$("a0"), $("b0"), $("h0")], callsA: $("calls"), callsB: $("callsB"), pointerAway: [$("a1"), $("b1")], leave: [$("a2"), $("b2")],
        selection: [$("a3"), $("b3")], docChange: [$("a4"), $("b4")]})
    F(V("activateHover.B2", "activateHover.B3", "closeHoverTooltip.B1", "hoverTooltip.B6", "hoverTooltip.B8", "activateHover.B1"), "activate.one." + d.name,
      [...two, op("activateHover", {view: $("v"), pos: 3 + d.sh, side: -1, tooltip: $("b")}), op("activateHover", {view: $("v"), pos: 4 + d.sh, side: 1, tooltip: op("list", {of: [$("b")]})}),
       st("a0", active("a")), st("b0", active("b")), dispatch({changes: {from: 0, insert: d.ins}}), st("a1", active("a")), st("b1", active("b")),
       dispatch(rec({effects: op("effect.closeHoverTooltip", {ext: $("b")})})), st("a2", active("a")), st("b2", active("b"))],
      {callsA: $("calls"), callsB: $("callsB"), activated: [$("a0"), $("b0")], afterChange: [$("a1"), $("b1")], closeB: [$("a2"), $("b2")]})
    F(V("activateHover.B1", "activateHover.B2"), "activate.noHoverPlugin." + d.name,
      [...mount(d.doc, []), op("activateHover", {view: $("v"), pos: 3 + d.sh, side: 1}), st("has", op("hasHoverTooltips", {view: $("v")}))], {has: $("has")})
    // inside a surrogate pair: the source receives the position and the host is anchored there (tooltip-q1)
    F(V("activateHover.B1", "Tooltip.pos.B1", "showHoverTooltipHost.B2"), "activate.insidePair." + d.name,
      [L("calls"), st("src", op("source.make", {calls: $("calls"), answer: "one", tips: [{create: box("h", {width: 40, height: 20})}]})),
       st("ext", op("ext.hoverTooltip", {source: $("src"), ...H})), ...mount(EMOJI + d.doc, [$("ext")]),
       op("activateHover", {view: $("v"), pos: 1, side: 1}), adv(50), st("act", active()), st("info", op("hover.hostInfo", {view: $("v")})), st("s", styles()),
       st("c1", coordsOf(1)), st("c0", coordsOf(0)), st("c2", coordsOf(2))],
      {calls: $("calls"), active: $("act"), host: $("info"), styles: $("s"), coords: [$("c0"), $("c1"), $("c2")]})
  }

  // the field: hideOnChange, hideOn, mapping, closing (probe-page-hover.ts)
  const fieldRun = (name: string, d: Doc, hover: any, txs: {name: string, spec: any, until?: string}[], bs: string[], hideOnPos?: number | "any") => {
    const s = d.sh
    const steps: any[] = [L("calls"), L("hide"),
      st("src", op("source.make", {calls: $("calls"), answer: "many", tips: [{pos: 2 + s, end: 6 + s, create: text("r")}, {pos: 8 + s, create: text("p")}]})),
      ...(hideOnPos !== undefined ? [st("hideOn", op("fn.hideOn", {calls: $("hide"), ...(hideOnPos == "any" ? {} : {pos: hideOnPos + s})}))] : []),
      st("ext", op("ext.hoverTooltip", {source: $("src"), ...hover, ...(hideOnPos !== undefined ? {hideOn: $("hideOn")} : {})})), ...mount(d.doc, [$("ext")])]
    const out: any = {}
    txs.forEach((tx, i) => {
      steps.push(op("activateHover", {view: $("v"), pos: 3 + s, side: 1, tooltip: $("ext"), ...(tx.until ? {until: tx.until} : {})}), st("o" + i, active()),
        dispatch(tx.spec), st("r" + i, active()), st("pn" + i, op("hover.protoNull", {view: $("v"), ext: $("ext")})),
        dispatch(rec({effects: op("effect.closeHoverTooltips")})), st("c" + i, active()))
      out[tx.name] = {open: $("o" + i), after: $("r" + i), protoNull: $("pn" + i), closed: $("c" + i)}
    })
    if (hideOnPos !== undefined) out.hideOnCalls = $("hide")
    F(V(...bs), "field." + name + "." + d.name, steps, out)
  }
  for (const d of docs) {
    const s = d.sh, ins = d.ins
    fieldRun("hideOnChange", d, {options: {hoverTime: 10, hideOnChange: true}}, [
      {name: "insert", spec: {changes: {from: 0, insert: ins}}}, {name: "selection", spec: {selection: {anchor: 1}}},
      {name: "effects only", spec: rec({effects: op("effect.appendConfig", {ext: []})})},
      {name: "locked, insert", until: "never", spec: {changes: {from: 0, insert: ins}}},
      {name: "locked, selection", until: "never", spec: {selection: {anchor: 1}}}], ["hoverTooltip.B3", "hoverTooltip.B9"])
    fieldRun("hideOnChangeTouch", d, {options: {hoverTime: 10, hideOnChange: "touch"}}, [
      {name: "selection", spec: {selection: {anchor: 1}}}, {name: "insert", spec: {changes: {from: 0, insert: ins}}}], ["hoverTooltip.B3"])
    fieldRun("hideOn", d, H, [{name: "insert at 0", spec: {changes: {from: 0, insert: ins}}}, {name: "selection", spec: {selection: {anchor: 1}}},
      {name: "locked never, insert", until: "never", spec: {changes: {from: 0, insert: ins}}}], ["hoverTooltip.B5", "hoverTooltip.B9", "hoverTooltip.B6"], 2)
    // lsp-client's hideOn: any document change (mirrors/cm6/lsp-client/src/hover.ts:15)
    fieldRun("hideOnAnyChange", d, H, [{name: "insert at end", spec: {changes: {from: d.doc.length, insert: ins}}}], ["hoverTooltip.B5"], "any")
    fieldRun("mapping", d, H, [
      {name: "insert at 0", spec: {changes: {from: 0, insert: ins}}},
      {name: "insert at pos and at end", spec: {changes: [{from: 2 + s, insert: "P"}, {from: 6 + s, insert: "E"}]}},
      {name: "delete around pos", spec: {changes: {from: 1 + s, to: 3 + s}}},
      {name: "delete from pos", spec: {changes: {from: 2 + s, to: 4 + s}}},
      {name: "delete up to pos", spec: {changes: {from: s, to: 2 + s}}},
      {name: "delete around end", spec: {changes: {from: 5 + s, to: 7 + s}}},
      {name: "replace at second pos", spec: {changes: {from: 8 + s, to: 9 + s, insert: "Z"}}},
      {name: "insert after both", spec: {changes: {from: 20 + s, insert: ins}}},
      {name: "delete everything", spec: rec({changes: rec({from: 0, to: op("view.docLength", {view: $("v")})})})}], ["hoverTooltip.B6", "Tooltip.end.B1", "Tooltip.pos.B1"])
    fieldRun("closing", d, H, [
      {name: "closeHoverTooltips", spec: rec({effects: op("effect.closeHoverTooltips")})},
      {name: "closeHoverTooltip(this)", spec: rec({effects: op("effect.closeHoverTooltip", {ext: $("ext")})})},
      {name: "closeHoverTooltip(other)", spec: rec({effects: op("effect.closeHoverTooltip", {ext: op("ext.hoverTooltip", {source: $("src")})})})},
      {name: "other effect carrying the field", spec: rec({effects: op("effect.carrying", {value: op("hover.field", {ext: $("ext")})})})},
      {name: "other effect carrying null", spec: rec({effects: op("effect.carrying", {value: op("let", {value: null})})})},
      {name: "lock false then selection", until: "never", spec: {selection: {anchor: 4}}},
      {name: "lock true on selection", until: "selection", spec: {selection: {anchor: 4}}},
      {name: "lock docChanged, effects only", until: "docChanged", spec: rec({effects: op("effect.appendConfig", {ext: []})})}],
      ["hoverTooltip.B8", "closeHoverTooltips.B1", "closeHoverTooltip.B1", "closeHoverTooltipEffect.B1", "hoverTooltip.B4", "hoverTooltip.B7"])
  }
  for (const d of moreDocs) fieldRun("mapping", d, H, [
    {name: "insert at 0", spec: {changes: {from: 0, insert: d.ins}}},
    {name: "delete around pos", spec: {changes: {from: 1 + d.sh, to: 3 + d.sh}}},
    {name: "insert a line break before", spec: {changes: {from: 1, insert: "\r\n"}}}], ["hoverTooltip.B6"])
  // seeded mappings: two tooltips and a random change set
  for (let i = 0; i < 12; i++) {
    const d = i < 8 ? docs[0] : docs[1], n = d.doc.length
    const p1 = R.int(n + 1), e1 = Math.min(n, p1 + R.int(6)), p2 = R.int(n + 1)
    const changes = Array.from({length: 1 + R.int(3)}, () => { const f = R.int(n + 1), t = Math.min(n, f + R.int(4)); return {from: f, to: t, insert: R.pick(["", "x", d.ins, "\n"])} })
      .sort((a, b) => a.from - b.from).filter((c, j, all) => j == 0 || c.from >= all[j - 1].to)
    F(V("hoverTooltip.B6"), "field.seededMapping." + i,
      [L("calls"), st("src", op("source.make", {calls: $("calls"), answer: "many", tips: [{pos: p1, end: e1, create: text("r")}, {pos: p2, create: text("p")}]})),
       st("ext", op("ext.hoverTooltip", {source: $("src"), ...H})), ...mount(d.doc, [$("ext")]), op("activateHover", {view: $("v"), pos: 0, side: 1}),
       st("o", active()), dispatch({changes}), st("r", active()), st("len", op("view.docLength", {view: $("v")}))],
      {open: $("o"), after: $("r"), length: $("len")}, {seed: SEED})
  }

  // sources answering later (a thenable the program resolves; a resolved Promise), an empty answer, a rejection
  for (const d of docs) {
    const [c2, c9] = await coords(d.doc, [], [2 + d.sh, 9 + d.sh])
    const tipAt2 = tipOp(2 + d.sh, text("late"))
    F(V("HoverPlugin.activateHover.B2", "HoverPlugin.update.B1", "HoverPlugin.mousemove.B3", "HoverPlugin.mousemove.B2"), "hover.deferred." + d.name,
      [L("errors"), ...hoverBase(d.doc, {answer: "deferred"}, H, [op("ext.exceptionSink", {log: $("errors")})]), move(...at(c2)), adv(20),
       st("p0", op("hover.pending", {view: $("v"), ext: $("ext")})), st("k0", op("copy", {of: $("calls")})),
       dispatch({selection: {anchor: 1}}), st("p1", op("hover.pending", {view: $("v"), ext: $("ext")})), adv(19), st("k1", op("copy", {of: $("calls")})),
       adv(1), st("k2", op("copy", {of: $("calls")})), st("p2", op("hover.pending", {view: $("v"), ext: $("ext")})),
       op("deferred.resolve", {source: $("src"), index: 1, value: tipAt2}), st("a3", active()),
       op("deferred.resolve", {source: $("src"), index: 0, value: tipOp(4 + d.sh, text("stale"))}), st("a4", active()),
       dispatch(rec({effects: op("effect.closeHoverTooltips")})), move(...at(c2, 2)), adv(20), st("p5", op("hover.pending", {view: $("v"), ext: $("ext")})),
       move(...at(c9)), st("p6", op("hover.pending", {view: $("v"), ext: $("ext")})), st("a6", active()),
       op("deferred.resolve", {source: $("src"), index: 2, value: tipAt2}), st("a7", active()), adv(20), st("k8", op("copy", {of: $("calls")})),
       op("deferred.reject", {source: $("src"), index: 3, message: "boom"}), st("a9", active())],
      {requested: [$("k0"), $("p0")], updateWhilePending: $("p1"), at19: $("k1"), at20: [$("k2"), $("p2")], latestResolved: $("a3"), staleResolved: $("a4"),
        pendingAgain: $("p5"), movedAway: [$("p6"), $("a6")], resolvedAfterMove: $("a7"), callsBeforeReject: $("k8"), rejected: [$("errors"), $("a9")]})
    F(V("HoverPlugin.activateHover.B2"), "hover.promise." + d.name,
      [...hoverBase(d.doc, {answer: "promise", tips: [{create: text("P")}]}), move(...at(c2)), adv(20), st("p0", op("hover.pending", {view: $("v"), ext: $("ext")})),
       st("a0", active()), move(...at(c2)), st("a1", active()), st("p1", op("hover.pending", {view: $("v"), ext: $("ext")}))],
      {pending: $("p0"), beforeTaskTurn: $("a0"), afterTaskTurn: $("a1"), pendingAfter: $("p1"), calls: $("calls")},
      {note: "the second, identical pointer move is a between op: the page's event loop turns and the promise's reaction runs"})
    for (const [name, src] of [["emptyArray", {answer: "value", value: op("list", {of: []})}], ["null", {answer: "value", value: null}],
      ["undefined", {answer: "value", value: {js_undefined: true}}], ["arrayOfOne", {answer: "many", tips: [{create: text("a")}]}]] as const)
      F(V("HoverPlugin.activateHover.B1"), "hover.answer." + name + "." + d.name,
        [L("upd"), ...hoverBase(d.doc, src, H, [op("ext.updateLog", {log: $("upd")})]), move(...at(c2)), adv(20), st("act", active())],
        {calls: $("calls"), updates: $("upd"), active: $("act")})
  }
  // the host: two sources, its pos, end, above and arrow, passProp, getTooltip, order (probe-page-hover.ts, host, passProp)
  for (const d of docs) {
    const [c4] = await coords(d.doc, [], [4 + d.sh])
    const s = d.sh
    const hostCase = (name: string, first: "a" | "b", bs: string[]) => {
      const srcA = op("source.make", {calls: $("calls"), answer: "one", tips: [{pos: 4 + s, end: 6 + s, options: {above: true}, create: box("A", {text: "A", offset: {x: 1, y: 1}})}]})
      const srcB = op("source.make", {calls: $("calls"), answer: "one", tips: [{pos: 2 + s, options: {arrow: true}, create: box("B", {text: "B", offset: {x: 1, y: 1}})}]})
      F(V(...bs), "host." + name + "." + d.name,
        [L("calls"), st("sa", srcA), st("sb", srcB), st("a", op("ext.hoverTooltip", {source: $("sa"), ...H})), st("b", op("ext.hoverTooltip", {source: $("sb"), ...H})),
         ...mount(d.doc, first == "a" ? [$("a"), $("b")] : [$("b"), $("a")]), move(...at(c4)), adv(100),
         st("html", op("hover.host", {view: $("v")})), st("info", op("hover.hostInfo", {view: $("v")})), st("s", styles()),
         st("g", op("getTooltip", {view: $("v"), tooltip: op("item", {of: op("hover.value", {view: $("v"), ext: $("a")}), index: 0})})),
         st("aa", active("a")), st("ab", active("b"))],
        {html: $("html"), host: $("info"), styles: $("s"), getTooltipOfHover: $("g"), activeA: $("aa"), activeB: $("ab"), calls: $("calls")})
    }
    hostCase("aThenB", "a", ["showHoverTooltipHost.B2", "showHoverTooltipHost.B3", "HoverTooltipHost.passProp.B1", "HoverTooltipHost.getters.B1", "getTooltip.B2",
      "HoverTooltipHost.constructor.B1", "HoverTooltipHost.createHostedView.B1", "showHoverTooltip.B1", "HoverPlugin.tooltip.B1"])
    hostCase("bThenA", "b", ["showHoverTooltipHost.B2", "showHoverTooltipHost.B3", "tooltipPlugin.createTooltip.B2", "showHoverTooltip.B1"])
    // passProp with one offset object, resize false from one view, getCoords shared
    F(V("HoverTooltipHost.passProp.B1", "HoverTooltipHost.getters.B1"), "host.passProp." + d.name,
      [L("calls"), L("gc"), st("o1", op("let", {value: {x: 1, y: 1}})), st("cell", op("cell.make", {value: {left: 100, right: 100, top: 50, bottom: 60}})),
       st("fc", op("fn.coords", {cell: $("cell"), calls: $("gc")})),
       st("sc", op("source.make", {calls: $("calls"), answer: "one", tips: [{pos: 3 + s, create: box("C", {text: "C", offset: $("o1"), resize: false, getCoords: $("fc")})}]})),
       st("sd", op("source.make", {calls: $("calls"), answer: "one", tips: [{pos: 2 + s, create: box("D", {text: "D", offset: $("o1"), getCoords: $("fc"), overlap: true})}]})),
       st("c", op("ext.hoverTooltip", {source: $("sc"), ...H})), st("dd", op("ext.hoverTooltip", {source: $("sd"), ...H})), ...mount(d.doc, [$("c"), $("dd")]),
       move(...at(c4)), adv(100), st("off", op("same", {a: op("hover.hostProp", {view: $("v"), name: "offset"}), b: $("o1")})),
       st("rs", op("hover.hostProp", {view: $("v"), name: "resize"})), st("ov", op("hover.hostProp", {view: $("v"), name: "overlap"})),
       st("gcs", op("same", {a: op("hover.hostProp", {view: $("v"), name: "getCoords"}), b: $("fc")})), st("s", styles())],
      {offsetIsSharedObject: $("off"), resize: $("rs"), overlap: $("ov"), getCoordsIsShared: $("gcs"), getCoordsCalls: $("gc"), styles: $("s"), calls: $("calls")})
    // the host's lifecycle: hosted mount, positioned, update, destroy
    F(V("HoverTooltipHost.mount.B1", "HoverTooltipHost.createHostedView.B2", "HoverTooltipHost.positioned.B1", "HoverTooltipHost.update.B1", "HoverTooltipHost.destroy.B1",
      "showHoverTooltipHost.B1", "TooltipView.mount.B1"), "host.lifecycle." + d.name,
      [L("calls"), L("log"),
       st("sa", op("source.make", {calls: $("calls"), answer: "one", range: [0, 100], tips: [{create: box("A", {text: "A", log: $("log"), methods: LOGM})}]})),
       st("sb", op("source.make", {calls: $("calls"), answer: "one", range: [0, 100], tips: [{create: box("B", {text: "B", log: $("log"), methods: LOGM})}]})),
       st("sc", op("source.make", {calls: $("calls"), answer: "one", range: [0, 100], tips: [{create: box("C", {text: "C", log: $("log"), methods: LOGM})}]})),
       st("a", op("ext.hoverTooltip", {source: $("sa"), ...H})), st("b", op("ext.hoverTooltip", {source: $("sb"), ...H})), st("cc", op("ext.hoverTooltip", {source: $("sc"), ...H})),
       ...mount(d.doc, [$("a"), $("b"), $("cc")]),
       op("activateHover", {view: $("v"), pos: 4 + s, side: 1, tooltip: $("a")}), op("activateHover", {view: $("v"), pos: 4 + s, side: 1, tooltip: $("b")}), adv(50),
       st("l0", take("log")), st("h0", op("hover.host", {view: $("v")})),
       op("activateHover", {view: $("v"), pos: 4 + s, side: 1, tooltip: $("cc")}), adv(50), st("l1", take("log")), st("h1", op("hover.host", {view: $("v")})),
       dispatch(rec({effects: op("effect.closeHoverTooltip", {ext: $("a")})})), adv(50), st("l2", take("log")), st("h2", op("hover.host", {view: $("v")})),
       dispatch({selection: {anchor: 1}}), st("l3", take("log")),
       dispatch(rec({effects: op("effect.closeHoverTooltips")})), adv(50), st("l4", take("log")), st("h4", op("hover.host", {view: $("v")})), st("s4", styles())],
      {twoShown: [$("l0"), $("h0")], thirdAdded: [$("l1"), $("h1")], firstClosed: [$("l2"), $("h2")], selection: $("l3"), allClosed: [$("l4"), $("h4"), $("s4")]})
  }
  // the lock keyed by the array object (activateHover.B4, decision view.cm6.243.d1)
  for (const d of docs) {
    const [c2, c25] = await coords(d.doc, [], [2 + d.sh, 25 + d.sh])
    F(V("activateHover.B4", "hoverTooltip.B4", "hoverTooltip.B9"), "hover.lockByArray." + d.name,
      [L("calls"), st("arr", op("list", {of: [tipOp(2 + d.sh, text("a"))]})), st("src", op("source.make", {calls: $("calls"), answer: "value", value: $("arr")})),
       st("ext", op("ext.hoverTooltip", {source: $("src"), ...H})), ...mount(d.doc, [$("ext")]),
       op("activateHover", {view: $("v"), pos: 2 + d.sh, side: 1, until: "docChanged"}), st("s0", active()),
       dispatch({changes: {from: 20 + d.sh, insert: "x"}}), st("s1", active()), move(...at(c2)), adv(20), st("s2", active()),
       st("same", op("same", {a: op("hover.value", {view: $("v"), ext: $("ext")}), b: $("arr")})), move(...at(c25)), st("s3", active()),
       dispatch({changes: {from: 20 + d.sh, insert: "x"}}), st("s4", active())],
      {activated: $("s0"), docChangeLock: $("s1"), pointerOpened: [$("s2"), $("same")], pointerAway: $("s3"), docChange: $("s4"), calls: $("calls")})
  }
  // the timer firing while the field holds tooltips; the plugin destroyed before the timer
  for (const d of docs) {
    const [c2, c10] = await coords(d.doc, [], [2 + d.sh, 10 + d.sh])
    F(V("HoverPlugin.checkHover.B1"), "hover.timerWithActive." + d.name,
      [...hoverBase(d.doc, {answer: "one", tips: [{create: text("a")}]}), op("activateHover", {view: $("v"), pos: 3 + d.sh, side: 1, until: "never"}),
       move(...at(c10)), adv(20), st("k0", op("copy", {of: $("calls")})), move(...at(c2)), adv(20), st("act", active())],
      {callsAfterTimer: $("k0"), calls: $("calls"), active: $("act")})
    F(V("HoverPlugin.destroy.B1"), "hover.destroyed." + d.name,
      [L("errors"), ...hoverBase(d.doc, {answer: "one", tips: [{create: text("a")}]}, {}, [op("ext.exceptionSink", {log: $("errors")})]),
       move(...at(c2)), op("view.destroy", {view: $("v")}), adv(400)],
      {calls: $("calls"), errors: $("errors")})
  }
  // a hover tooltip past the document's end: logged by the measure, then the field's mapping throws (raw/tooltip-throws.jsonl)
  for (const d of docs) {
    const base = [L("errors"), ...hoverBase(d.doc, {answer: "one", tips: [{pos: 100 + d.sh, create: text("far")}]}, H, [op("ext.exceptionSink", {log: $("errors")})]),
      op("activateHover", {view: $("v"), pos: 2 + d.sh, side: 1}), adv(50), st("s0", styles()), st("e0", op("copy", {of: $("errors")}))]
    F(V("hoverTooltip.B6", "tooltipPlugin.readMeasure.B2", "Tooltip.pos.B1"), "hover.pastEnd.caught." + d.name,
      [...base, st("d", op("capture", {do: dispatch({changes: {from: 0, insert: "x"}})})), st("len", op("view.docLength", {view: $("v")})), st("act", active())],
      {measureErrors: $("e0"), host: $("s0"), dispatch: $("d"), length: $("len"), active: $("act")})
    F(V("hoverTooltip.B6", "tooltipPlugin.readMeasure.B2"), "hover.pastEnd.uncaught." + d.name,
      [...base, dispatch({changes: {from: 0, insert: "x"}})], {measureErrors: $("e0"), host: $("s0")})
    // the end past the document (tooltip.ts:843)
    F(V("hoverTooltip.B6", "Tooltip.end.B1"), "hover.endPastEnd." + d.name,
      [L("errors"), ...hoverBase(d.doc, {answer: "one", tips: [{pos: 2 + d.sh, end: 100 + d.sh, create: text("far")}]}, H, [op("ext.exceptionSink", {log: $("errors")})]),
       op("activateHover", {view: $("v"), pos: 2 + d.sh, side: 1}), adv(50), st("d", op("capture", {do: dispatch({changes: {from: 0, insert: "x"}})})), st("act", active())],
      {dispatch: $("d"), active: $("act"), errors: $("errors")})
  }
  // a hover in a 3,000-line document
  {
    const doc = Array.from({length: 3000}, (_, i) => "line " + i).join("\n")
    const [c] = await coords(doc, [], [2])
    F(V("HoverPlugin.startHover.B3", "HoverPlugin.activateHover.B1"), "hover.large",
      [...hoverBase(doc, {answer: "one", tips: [{create: text("a")}]}), move(...at(c)), adv(20), st("act", active()), st("s", styles())],
      {calls: $("calls"), active: $("act"), styles: $("s")})
  }

  // seeded placements
  for (let i = 0; i < 16; i++) {
    const pos = R.int(DOC_P.length + 1), w = 20 + R.int(400), h = 10 + R.int(120)
    const options: any = {}
    if (R.chance(0.5)) options.above = true
    if (R.chance(0.3)) options.arrow = true
    if (R.chance(0.15)) options.strictSide = true
    const viewExtra: any = R.chance(0.4) ? {offset: {x: R.int(21) - 10, y: R.int(11) - 5}} : {}
    const sp = {left: R.int(100), top: R.int(60), right: 300 + R.int(500), bottom: 60 + R.int(540)}
    single(["tooltipPlugin.writeMeasure.B3", "tooltipPlugin.writeMeasure.B5", "Tooltip.above.B1", "TooltipView.resize.B1", "tooltipPlugin.writeMeasure.B1"],
      "seeded" + i, DOC_P, pos, w, h, Object.keys(options).length ? options : null, viewExtra, [space(sp)], [])
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
