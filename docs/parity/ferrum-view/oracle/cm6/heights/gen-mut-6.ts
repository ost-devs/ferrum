// S4 survivor generator of chunk `heights` (ferrum-view), part 6 (docs/parity/ferrum-view/cards/spec-auditor.md "heights
// part 6, survivors: ViewState.measure from line 335"): the fixtures the survivor run wrote so that a fixture tells
// apart the forced outcomes of docs/parity/ferrum-view/raw/heights-mutants.jsonl that it settles as cases (rows 532,
// 534, 538, 539, 541, 542, 546, 548, 550, 551, 555, 557, 560, 563, 567, 568, 573, 575, 577, 579, 580 of
// ViewState.measure, viewstate.ts:335-376; mut6.assoc.again pins view.ViewState.measure.B19, the golden_note of row
// 586). It appends to docs/parity/ferrum-view/fixtures/heights.jsonl after gen-mut-5.ts's F0603 (fixtureWriter(path,
// false), ids from F0604); oracle/cm6/order.json runs it after gen-mut-5.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-mut-6.ts
// (DRY=1 prints each case's output instead of writing it; ONLY=<case prefix> limits a dry run; OUT=<path> writes a
// fresh file there instead.) Each fixture is a program of interp.ts (its header documents every op; this run added
// view.new's scrollTo), built here as data and run in the page of tools/cm6/browser.ts (linux), each program in a fresh
// document and realm. Case names start with "mut6.". Every case mounts a view on the page's 600 by 400 px editor
// (<div id="editor">, position absolute at the page's top left), measured by view.requestMeasure then clock.advance
// 16. No expected value is written here.
//
// Variants (descriptive key `variant`): ascii and astral. Each unit of text is "x" or U+1D400 (both advance 8 px in
// tools/cm6/browser/ferrum-test.ttf, so the geometry is the same and every position doubles in astral). Every position a
// program passes is computed from the unit's length, never inside a pair.
//
// Seed: none: every case is fixed (no draw from rng).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: not exercised (every decision here is a measure of a drawn document);
//   single element / many: three lines (mut6.lines.subEpsilon), 300 and 1000 lines (viewport, scroll target), 400
//     wrapped words (mut6.assoc.again), lines of 10000 and 20000 units (line gaps);
//   equal and duplicate elements: a measured line height equal to the oracle's (mut6.refresh.sameLineHeight);
//   adjacent, overlapping, nested: the viewport's two edges moving in opposite directions (mut6.bias.*);
//   boundaries: a measured line height of 0 (mut6.textSize.zeroLineHeight), a height change within the height map's
//     Epsilon (mut6.lines.subEpsilon), a viewport of exactly 4000 code units, LG.Margin << 1 (mut6.gaps.exact), a viewport whose from lies past
//     a scroll target's head in print mode (mut6.target.printing);
//   consumer and extreme values: a scroll target given to the constructor (mut6.target.config), a paddingTop of
//     9000 px (mut6.target.printing);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral (the decisions read geometry, not line
//     breaks: gen-1.ts and gen-2.ts hold the other classes);
//   100 times the typical size: a line of 20000 units (mut6.wrapGaps.noWrap), of 10000 (mut6.gaps.scrolledAway);
//   dimensions of the package: wrapping on and off (mut6.textSize.*, mut6.wrapGaps.noWrap, mut6.refresh.rebuild),
//     print mode, focus (mut6.assoc.again), scrolling (mut6.lines.scrollBack, mut6.gaps.scrolledAway).
import {fixtureWriter} from "@harness/lib"
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join} from "node:path"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
  .filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk === "heights").map(r => [r.id, r.item_id]))
const FIRST_ID = 604

type V = {$: string}
class P {
  steps: any[] = []
  private i = 0
  /** A step whose value is kept. */
  s(op: string, args: any = {}): V { const as = "v" + this.i++; this.steps.push({op, ...args, as}); return {$: as} }
  /** A step run for its effect. */
  d(op: string, args: any = {}): void { this.steps.push({op, ...args}) }
}

const AA = ["ascii", "astral"]
const UNIT: Record<string, string> = {ascii: "x", astral: "\u{1D400}"}
const ulen = (v: string) => UNIT[v].length
/** The position of the start of line k (0-based) of a document of lines of one unit each. */
const at = (v: string, k: number) => k * (ulen(v) + 1)
/** A document of n lines of one unit: built in the page (repeat, concat). */
const linesDoc = (p: P, v: string, n: number): V =>
  p.s("concat", {of: [p.s("repeat", {text: UNIT[v] + "\n", count: n - 1}), UNIT[v]]})
/** n - 1 lines of one unit, then a last line of `last` units. */
const longLastDoc = (p: P, v: string, n: number, last: number): V =>
  p.s("concat", {of: [p.s("repeat", {text: UNIT[v] + "\n", count: n - 1}), p.s("repeat", {text: UNIT[v], count: last})]})
function mount(p: P, doc: V | string, exts: V[] = []): V {
  const view = p.s("view.new", {doc, extensions: exts, mount: true})
  p.d("clock.advance", {ms: 50})
  return view
}
const measure = (p: P, view: V) => { p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16}) }
const tall = (p: P, px = 300) => p.s("ext.height", {px})
const viewport = (p: P, view: V) => p.s("view.viewport", {view})
const dispatch = (p: P, view: V, spec: any) => p.d("view.dispatch", {view, ...spec})
const vs = (p: P, view: V, field: string) => p.s("vs.get", {view, field})
const get = (p: P, view: V, member: string) => p.s("view.get", {view, member})
const oracle = (p: P, view: V) => p.s("oracle.fields", {of: p.s("vs.oracle", {view})})
const height = (p: P, view: V) => p.s("item", {of: p.s("map.info", {of: p.s("vs.heightMap", {view})}), index: "height"})
const style = (p: P, prop: string, value: string) => p.d("page.style", {prop, value})
const three = (p: P, v: string) => [UNIT[v], UNIT[v], UNIT[v]].join("\n")
/** The measure's geometry fields and the oracle's line metrics. */
const snap = (p: P, view: V) => ({
  inView: vs(p, view, "inView"), contentDOMWidth: vs(p, view, "contentDOMWidth"), contentDOMHeight: vs(p, view, "contentDOMHeight"),
  editorHeight: vs(p, view, "editorHeight"), pixelViewport: vs(p, view, "pixelViewport"),
  defaultLineHeight: get(p, view, "defaultLineHeight"), defaultCharacterWidth: get(p, view, "defaultCharacterWidth"),
  contentHeight: get(p, view, "contentHeight")})

type Case = {name: string, variants?: string[], behaviors: string[], run: (p: P, v: string) => any}
const cases: Case[] = []
const add = (c: Case) => cases.push(c)
const pre = (xs: string[]) => xs.map(x => "view." + x)

// ===== G1
const textSize = (p: P, view: V) => ({charWidth: get(p, view, "defaultCharacterWidth"), lineHeight: get(p, view, "defaultLineHeight"),
  oracle: oracle(p, view), contentDOMWidth: vs(p, view, "contentDOMWidth")})
/** Insert one unit at the end of the three-line document. */
const insertEnd = (p: P, view: V, v: string) => dispatch(p, view, {changes: {from: 3 * ulen(v) + 2, insert: UNIT[v]}})
for (const [k, wrap, width] of [["noWrap", false, null], ["wrap", true, null], ["noWrapNarrowed", false, "400px"]] as const)
  add({name: "mut6.textSize." + k, behaviors: ["ViewState.measure.B12"], run: (p, v) => {
    const view = mount(p, three(p, v), [tall(p), ...(wrap ? [p.s("ext.lineWrapping")] : [])])
    measure(p, view)
    const before = textSize(p, view)
    style(p, "letterSpacing", "2px")
    if (width) style(p, "width", width)
    insertEnd(p, view, v)
    measure(p, view)
    return {before, after: textSize(p, view)}
  }})
add({name: "mut6.textSize.zeroLineHeight", behaviors: ["ViewState.measure.B12"], run: (p, v) => {
  const view = mount(p, three(p, v), [tall(p), p.s("ext.theme", {spec: {".cm-line": {lineHeight: "0"}}})])
  measure(p, view)
  return {lineHeight: get(p, view, "defaultLineHeight"), oracle: oracle(p, view), contentHeight: get(p, view, "contentHeight"),
    line0: p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos: 0})})}
}})
// the units inserted after the first ten: the line then holds 220 units in ascii (4 rows drawn: the widget's row, then 3
// rows of 74 units; heightForLine(220) gives 4) and 100 in astral (3 rows drawn; heightForLine(200) gives 3)
const GROW: Record<string, number> = {ascii: 210, astral: 90}
add({name: "mut6.refresh.sameLineHeight", behaviors: ["ViewState.measure.B12"], run: (p, v) => {
  const log = p.s("list", {of: []})
  const w = p.s("widget", {key: "i", estimatedHeight: 10})
  const set = p.s("deco.set", {of: [p.s("deco.range", {of: p.s("deco.widget", {widget: w, side: 1}), from: 0})]})
  const view = mount(p, p.s("concat", {of: [p.s("repeat", {text: UNIT[v], count: 10}), "\n", UNIT[v], "\n", UNIT[v]]}),
    [tall(p), p.s("ext.lineWrapping"), p.s("ext.decorations", {set}), p.s("ext.updateLog", {log})])
  measure(p, view)
  const before = {oracle: oracle(p, view), updates: p.s("log.take", {of: log}), line0: p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos: 0})})}
  dispatch(p, view, {changes: {from: 10 * ulen(v), insert: UNIT[v].repeat(GROW[v])}})
  const dispatched = {updates: p.s("log.take", {of: log}), line0: p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos: 0})})}
  measure(p, view)
  return {before, dispatched, measured: {updates: p.s("log.take", {of: log}), oracle: oracle(p, view),
    line0: p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos: 0})})}}
}})
// ===== G2: bias
const lastPos = (v: string, n: number) => n * (ulen(v) + 1) - 1
const at1000 = (p: P, view: V, v: string) => dispatch(p, view, {changes: {from: lastPos(v, 1000), insert: UNIT[v]}})
const geo = (p: P, view: V) => ({viewport: viewport(p, view), pixelViewport: vs(p, view, "pixelViewport"), scroller: p.s("view.scroller", {view})})
for (const [k, top0, scroll0, top1, scroll1] of [
  ["upNegative", "0px", 6000, "-250px", 2950],
  ["upPositive", "0px", 0, "-250px", 2800],
  ["downPositive", "-250px", 0, "0px", 3050]] as const)
  add({name: "mut6.bias." + k, behaviors: ["ViewState.measure.B13"], run: (p, v) => {
    style(p, "top", top0)
    const view = mount(p, linesDoc(p, v, 1000), [tall(p)])
    measure(p, view)
    p.d("view.scroll", {view, top: scroll0}); measure(p, view)
    const start = geo(p, view)
    at1000(p, view, v); p.d("view.scroll", {view, top: 3000}); measure(p, view)
    const biased = geo(p, view)
    at1000(p, view, v); style(p, "top", top1); p.d("view.scroll", {view, top: scroll1}); measure(p, view)
    return {start, biased, moved: geo(p, view)}
  }})
// ===== G2: wrap gaps without wrapping
add({name: "mut6.wrapGaps.noWrap", behaviors: ["ViewState.measure.B14"], run: (p, v) => {
  const mark = p.s("deco.range", {of: p.s("deco.mark", {class: "big"}), from: 0, to: 5 * ulen(v)})
  const doc = p.s("concat", {of: [p.s("repeat", {text: UNIT[v], count: 20000}), p.s("repeat", {text: "\n" + UNIT[v], count: 20})]})
  const view = mount(p, doc, [tall(p), p.s("ext.decorations", {set: p.s("deco.set", {of: [mark]})}),
    p.s("ext.theme", {spec: {".big": {fontSize: "40px"}}})])
  measure(p, view)
  const before = {line0: p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos: 0})}), gaps: p.s("count", {of: p.s("vs.lineGaps", {view})})}
  dispatch(p, view, {changes: {from: 20000 * ulen(v) + 20 * (ulen(v) + 1), insert: UNIT[v]}})
  measure(p, view)
  return {before, after: {line0: p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos: 0})}), gaps: p.s("count", {of: p.s("vs.lineGaps", {view})}),
    oracle: oracle(p, view)}}
}})
// ===== G2: a refresh rebuilds the map from empty
add({name: "mut6.refresh.rebuild", behaviors: ["ViewState.measure.B14"], run: (p, v) => {
  const view = mount(p, p.s("concat", {of: [p.s("repeat", {text: UNIT[v].repeat(100) + "\n", count: 299}), UNIT[v].repeat(100)]}),
    [tall(p), p.s("ext.lineWrapping")])
  measure(p, view)
  p.d("view.scroll", {view, top: 3000}); measure(p, view)
  const scrolled = {viewport: viewport(p, view), line0: p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos: 0})}), height: height(p, view)}
  style(p, "fontSize", "20px")
  measure(p, view)
  return {scrolled, refreshed: {viewport: viewport(p, view), oracle: oracle(p, view), height: height(p, view),
    line0: p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos: 0})}),
    line1: p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos: 101 * ulen(v) + 1})})}}
}})
// ===== G3: a scroll target outside the viewport at the first measure
const vpl = (p: P, view: V) => { const l = p.s("view.viewportLineBlocks", {view})
  return {count: p.s("count", {of: l}), first: p.s("block.info", {of: p.s("item", {of: l, index: 0})}),
    last: p.s("block.info", {of: p.s("item", {of: p.s("slice", {of: l, start: -1}), index: 0})})} }
add({name: "mut6.target.config", behaviors: ["ViewState.measure.B15"], run: (p, v) => {
  const view = p.s("view.new", {doc: linesDoc(p, v, 1000), extensions: [tall(p)], mount: true,
    scrollTo: p.s("effect.scrollIntoView", {pos: at(v, 500)})})
  const built = {viewport: viewport(p, view), scrollTarget: vs(p, view, "scrollTarget")}
  p.d("clock.advance", {ms: 50})
  measure(p, view)
  return {built, measured: {viewport: viewport(p, view), scrollTarget: vs(p, view, "scrollTarget"), scroller: p.s("view.scroller", {view})}}
}})
// ===== G3: viewportLines
// three lines, so that the measured heights' total change stays within heightmap.ts's Epsilon (a branch node's
// setHeight sets the flag when its sum moves by more than 1e-3, heightmap.ts:174-178, :575)
const vpl3 = (p: P, view: V) => { const l = p.s("view.viewportLineBlocks", {view})
  return [p.s("count", {of: l}), ...[0, 1, 2].map(index => p.s("block.info", {of: p.s("item", {of: l, index})}))] }
const blocks3 = (p: P, view: V, v: string) => [0, 1, 2].map(k => p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos: at(v, k)})}))
add({name: "mut6.lines.subEpsilon", behaviors: ["ViewState.measure.B16"], run: (p, v) => {
  const log = p.s("list", {of: []})
  const view = mount(p, three(p, v), [tall(p), p.s("ext.updateLog", {log})])
  measure(p, view)
  const before = {lines: vpl3(p, view), blocks: blocks3(p, view, v), updates: p.s("log.take", {of: log})}
  style(p, "transformOrigin", "0 0"); style(p, "transform", "scale(1.00001)")
  measure(p, view)
  return {before, after: {lines: vpl3(p, view),
    blocks: blocks3(p, view, v), contentHeight: get(p, view, "contentHeight"), updates: p.s("log.take", {of: log}), scaleY: vs(p, view, "scaleY"), viewport: viewport(p, view), height: height(p, view)}}
}})
// back to lines measured before: the second round of the measure finds the drawn lines already measured, with their
// heights unchanged, so no round sets the Height flag
add({name: "mut6.lines.scrollBack", behaviors: ["ViewState.measure.B16"], run: (p, v) => {
  const view = mount(p, linesDoc(p, v, 1000), [tall(p)])
  measure(p, view)
  const top = {viewport: viewport(p, view), lines: vpl(p, view)}
  p.d("view.scroll", {view, top: 3000}); measure(p, view)
  const down = {viewport: viewport(p, view), lines: vpl(p, view)}
  p.d("view.scroll", {view, top: 0}); measure(p, view)
  return {top, down, back: {viewport: viewport(p, view), lines: vpl(p, view)}}
}})
// ===== G3: line gaps
const gaps = (p: P, view: V) => p.s("vs.lineGaps", {view})
add({name: "mut6.gaps.exact", behaviors: ["ViewState.measure.B17"], run: (p, v) => {
  const n = 4000 / ulen(v)
  const view = mount(p, UNIT[v], [tall(p)])
  measure(p, view)
  dispatch(p, view, {changes: {from: ulen(v), insert: UNIT[v].repeat(n - 1)}})
  const dispatched = {gaps: gaps(p, view), viewport: viewport(p, view)}
  measure(p, view)
  return {dispatched, measured: {gaps: gaps(p, view), viewport: viewport(p, view), visibleRanges: p.s("view.visibleRanges", {view})}}
}})
add({name: "mut6.gaps.direction", behaviors: ["ViewState.measure.B17"], run: (p, v) => {
  style(p, "direction", "rtl")
  const view = mount(p, p.s("repeat", {text: UNIT[v], count: 10000}), [tall(p)])
  measure(p, view)
  const rtl = {direction: get(p, view, "textDirection"), gaps: gaps(p, view), viewport: viewport(p, view)}
  style(p, "direction", "ltr")
  measure(p, view)
  return {rtl, ltr: {direction: get(p, view, "textDirection"), gaps: gaps(p, view), visibleRanges: p.s("view.visibleRanges", {view})}}
}})
add({name: "mut6.gaps.scrolledAway", behaviors: ["ViewState.measure.B17"], run: (p, v) => {
  const view = mount(p, p.s("concat", {of: [p.s("repeat", {text: UNIT[v], count: 10000}), p.s("repeat", {text: "\n" + UNIT[v], count: 1000})]}), [tall(p)])
  measure(p, view)
  const top = {gaps: gaps(p, view), viewport: viewport(p, view)}
  p.d("view.scroll", {view, top: 11000}); measure(p, view)
  return {top, scrolled: {gaps: gaps(p, view), viewport: viewport(p, view)}}
}})
// ===== G3: cursor assoc enforced once
add({name: "mut6.assoc.again", behaviors: ["ViewState.measure.B19"], run: (p, v) => {
  const word = UNIT[v].repeat(4) + " ", W = 14 * word.length
  const view = mount(p, p.s("repeat", {text: word, count: 400}), [tall(p), p.s("ext.lineWrapping")])
  p.d("view.focus", {view})
  dispatch(p, view, {selection: p.s("selection.create", {ranges: [p.s("selection.cursor", {pos: W, assoc: -1})]})})
  const set = {flag: vs(p, view, "mustEnforceCursorAssoc"), hasFocus: get(p, view, "hasFocus")}
  measure(p, view)
  const enforced = {flag: vs(p, view, "mustEnforceCursorAssoc"), rowEnd: p.s("view.moveToLineBoundary", {view, pos: W - 1, forward: true, includeWrap: true})}
  dispatch(p, view, {changes: {from: 400 * word.length, insert: UNIT[v]}})
  const redrawn = vs(p, view, "mustEnforceCursorAssoc")
  measure(p, view)
  return {set, enforced, redrawn, measured: {flag: vs(p, view, "mustEnforceCursorAssoc"), hasFocus: get(p, view, "hasFocus")}}
}})
// ===== G3: a scroll target before the viewport, in print mode (row 568, the `||` of viewstate.ts:362): with
// printing, fullPixelRange (viewstate.ts:45) gives a viewport of height - 2 * paddingTop, negative under a paddingTop
// of 9000 px, so inView is false (viewportIsAppropriate answers true, :432) and getViewport's target branch for y "end"
// (:415-417) builds a viewport whose from lies past the head and whose to lies at or past it; the measure's frame
// throws, so the frame runs inside `try`
add({name: "mut6.target.printing", behaviors: ["ViewState.measure.B15"], run: (p, v) => {
  const view = mount(p, linesDoc(p, v, 300), [tall(p), p.s("ext.theme", {spec: {".cm-content": {paddingTop: "9000px"}}})])
  measure(p, view)
  p.d("vs.set", {view, field: "printing", value: true}); measure(p, view)
  const printing = {viewport: viewport(p, view), pixelViewport: vs(p, view, "pixelViewport"), inView: vs(p, view, "inView"),
    paddingTop: vs(p, view, "paddingTop")}
  dispatch(p, view, {effects: [p.s("effect.scrollIntoView", {pos: at(v, 50), y: "end"})]})
  const updated = {viewport: viewport(p, view), scrollTarget: vs(p, view, "scrollTarget")}
  p.d("view.requestMeasure", {view})
  const frame = p.s("try", {steps: [{op: "clock.advance", ms: 16}], mode: "okOrError"})
  return {printing, updated, frame, measured: {viewport: viewport(p, view), pixelViewport: vs(p, view, "pixelViewport"),
    inView: vs(p, view, "inView"), scrollTarget: vs(p, view, "scrollTarget")}}
}})
// --- run (a .ts file under tsx is CommonJS: no top-level await)
async function main() {
  const built: {item: string, behaviors: string[], input: any}[] = [], errors: string[] = []
  for (const c of cases) {
    for (const v of c.variants ?? AA) {
      const p = new P()
      const out = c.run(p, v)
      const behaviors = pre(c.behaviors)
      for (const id of behaviors) if (!ITEM.has(id)) errors.push(`${c.name}: no behavior ${id}`)
      built.push({item: ITEM.get(behaviors[0])!, behaviors, input: {case: c.name, variant: v, steps: p.steps, out}})
    }
  }
  if (errors.length) throw new Error(errors.join("\n"))
  const only = process.env.ONLY
  const b = await openBrowser({crate: "ferrum-view", chunk: "heights"})
  const engine = await b.stamp("linux")
  if (process.env.DRY) {
    for (const f of built) if (!only || f.input.case.startsWith(only)) console.log(f.input.case, f.input.variant, JSON.stringify(await b.run({engine, ...f.input})))
  } else {
    const out = process.env.OUT ?? join(BASE, "fixtures", "heights.jsonl")
    const write = fixtureWriter(out, !!process.env.OUT)
    built.forEach((f, n) => {
      const input = {engine, ...f.input}
      write(f.item, f.behaviors, input, b.run(input), `F${String(FIRST_ID + n).padStart(4, "0")}`)
    })
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
