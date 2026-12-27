// S4 survivor generator of chunk `heights` (ferrum-view), part 8 (docs/parity/ferrum-view/cards/spec-auditor.md "heights
// part 8, survivors: viewstate.ts from ViewState.computeVisibleRanges to BigScaler.eq"): the fixtures the survivor run
// wrote so that a fixture tells apart the forced outcomes of docs/parity/ferrum-view/raw/heights-mutants.jsonl that it
// settles as cases (viewstate.ts:564-743). It appends to docs/parity/ferrum-view/fixtures/heights.jsonl after
// gen-mut-7.ts's F0668 (fixtureWriter(path, false), ids from F0669); oracle/cm6/order.json runs it after gen-mut-7.ts.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-mut-8.ts
// (DRY=1 prints each case's output instead of writing it; ONLY=<case prefix> limits a dry run; OUT=<path> writes a
// fresh file there instead.) Each fixture is a program of interp.ts (its header documents every op; this run added
// none), built here as data and run in the page of tools/cm6/browser.ts (linux), each program in a fresh document and
// realm. Case names start with "mut8.". Every case mounts a view on the page's 600 by 400 px editor (<div id="editor">,
// position absolute at the page's top left), 300 px high (ext.height). No expected value is written here.
//
// Variants (descriptive key `variant`): ascii and astral. The unit of text is "x" or U+1D400 (both advance 8 px in
// tools/cm6/browser/ferrum-test.ttf); positions a program passes are computed from the unit's length (unit
// boundaries), except where a case says it runs in ascii only.
//
// Seed: none: every case is fixed (no draw from rng).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: not exercised (every decision here is on a document with a replaced range or a measured viewport);
//   single element / many: one replaced range then two overlapping ones (mut8.visible.*);
//   equal and duplicate elements: a visible range whose from or to stays equal while the other moves
//     (mut8.visible.*);
//   adjacent, overlapping, nested: an appended replaced range overlapping the first one and sharing one end with it
//     (mut8.visible.*);
//   boundaries: replaced ranges of 25 to 37 code units, over MinPointSize 20 (viewstate.ts:568);
//   consumer and extreme values: a decoration set appended by StateEffect.appendConfig, as a fold or a merge view's
//     collapsed range reaches the view;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral (the decisions read positions of replaced
//     ranges, not line breaks: gen-1.ts and gen-2.ts hold the other classes);
//   100 times the typical size: not exercised (no decision here turns on size);
//   dimensions of the package: replaced ranges, the update path of ViewState (a dispatch) with the flags each update
//     hands its listeners (ext.updateLog).
import {fixtureWriter} from "@harness/lib"
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join} from "node:path"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
  .filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk === "heights").map(r => [r.id, r.item_id]))
const FIRST_ID = 669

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
/** The position of the start of unit k of a document made of units. */
const u = (v: string, k: number) => k * ulen(v)
function mount(p: P, doc: V | string, exts: V[] = []): V {
  const view = p.s("view.new", {doc, extensions: [p.s("ext.height", {px: 300}), ...exts], mount: true})
  p.d("clock.advance", {ms: 50})
  return view
}
const dispatch = (p: P, view: V, spec: any) => p.d("view.dispatch", {view, ...spec})
const ranges = (p: P, view: V) => p.s("view.visibleRanges", {view})
const take = (p: P, log: V) => p.s("log.take", {of: log})
const replace = (p: P, from: number, to: number) => p.s("deco.range", {of: p.s("deco.replace", {}), from, to})
const decoExt = (p: P, of: V[]) => p.s("ext.decorations", {set: p.s("deco.set", {of, sort: true})})

type Case = {name: string, variants?: string[], behaviors: string[], run: (p: P, v: string) => any}
const cases: Case[] = []
const add = (c: Case) => cases.push(c)
const pre = (xs: string[]) => xs.map(x => "view." + x)

// ===== G1: the flags of computeVisibleRanges (viewstate.ts:571-580)
// a line of 100 units under a replaced range [5, 30] (in units): visibleRanges [0, 5], [30, 100]. A dispatch whose
// only effect appends a second decoration set (no document change: update.changes is an empty ChangeSet) moves one
// end of one visible range while the count of ranges stays 2:
// - appending [5, 40] moves the second range's from (30 to 40) and keeps its to: the old from does not map onto the
//   new one (viewstate.ts:576, :578)
// - appending [3, 30] moves the first range's to (5 to 3) and keeps its from: the old to does not map onto the new
//   one (viewstate.ts:578)
const VISIBLE: Record<string, [number, number]> = {fromMoves: [5, 40], toMoves: [3, 30]}
for (const [name, [from, to]] of Object.entries(VISIBLE)) add({name: "mut8.visible." + name,
  behaviors: ["ViewState.computeVisibleRanges.B2"], run: (p, v) => {
    const log = p.s("list", {of: []})
    const view = mount(p, p.s("repeat", {text: UNIT[v], count: 100}),
      [p.s("ext.updateLog", {log}), decoExt(p, [replace(p, u(v, 5), u(v, 30))])])
    take(p, log)
    const before = ranges(p, view)
    dispatch(p, view, {effects: [p.s("effect.appendConfig", {ext: decoExt(p, [replace(p, u(v, from), u(v, to))])})]})
    return {before, updates: take(p, log), after: ranges(p, view)}
  }})

// ===== G2: the viewport test of lineBlockAt (viewstate.ts:588-589)
// 1000 lines of 50 units. In ViewState.update, updateForViewport (viewstate.ts:251) calls lineBlockAt for a selection
// end outside the new viewport before updateViewportLines (:252) replaces viewportLines, which still hold the lines
// of the previous viewport, at positions of the document before the update. One dispatch inserts 25 units at 0
// (positions after it move by 25 units), puts the cursor at a position that lies in one of those old lines and outside
// the new viewport, and scrolls (scrollIntoView, y "start") so that the new viewport is elsewhere:
// - below: mounted at the top; the cursor at line 3's old start + 10 units, the scroll to line 800: the cursor lies
//   before the new viewport (pos < viewport.from)
// - above: first scrolled to line 800 and measured; the cursor at line 800's old start + 10 units, the scroll to 0:
//   the cursor lies after the new viewport (pos > viewport.to)
const LINE = 50
const lineStart = (v: string, k: number) => k * (LINE * ulen(v) + 1)
const linesDoc = (p: P, v: string) => p.s("concat", {of: [p.s("repeat", {text: UNIT[v].repeat(LINE) + "\n", count: 999}), UNIT[v].repeat(LINE)]})
const scrollTo = (p: P, pos: number) => p.s("effect.scrollIntoView", {pos, y: "start"})
const viewports = (p: P, view: V) => ({viewport: p.s("view.viewport", {view}), viewports: p.s("vs.viewports", {view})})
add({name: "mut8.lineBlockAt.below", behaviors: ["ViewState.lineBlockAt.B1"], run: (p, v) => {
  const view = mount(p, linesDoc(p, v))
  const before = viewports(p, view)
  dispatch(p, view, {changes: {from: 0, insert: UNIT[v].repeat(25)}, selection: p.s("selection.cursor", {pos: lineStart(v, 3) + u(v, 10)}),
    effects: [scrollTo(p, lineStart(v, 800) + u(v, 25))]})
  return {before, after: viewports(p, view)}
}})
add({name: "mut8.lineBlockAt.above", behaviors: ["ViewState.lineBlockAt.B1"], run: (p, v) => {
  const view = mount(p, linesDoc(p, v))
  dispatch(p, view, {effects: [scrollTo(p, lineStart(v, 800))]})
  p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16})
  const before = viewports(p, view)
  dispatch(p, view, {changes: {from: 0, insert: UNIT[v].repeat(25)}, selection: p.s("selection.cursor", {pos: lineStart(v, 800) + u(v, 10)}),
    effects: [scrollTo(p, 0)]})
  return {before, after: viewports(p, view)}
}})

// ===== G3: the span test of lineBlockAtHeight (viewstate.ts:594-595)
// A block widget of 7.5e6 px (estimatedHeight and drawn height) before line 0 ("a"), holding the cursor, makes the
// selection's viewport taller than VP.MaxDOMHeight, so BigScaler.get gives a negative scale (view.BigScaler.get.B3).
// When a measure then changes heights without a viewport change, the scaler is not recomputed (view.ViewState.updateScaler.B2)
// and updateViewportLines scales the new heights with it: viewport lines outside the scaler's main viewport get DOM
// tops and bottoms out of order. Lines of one unit; the query height is read from viewportLineBlocks by the program.
const giant = (p: P) => p.s("deco.range", {of: p.s("deco.widget", {widget: p.s("widget", {key: "g", estimatedHeight: 7.5e6, block: true, domHeight: 7.5e6}), block: true, side: -1}), from: 0})
const grow = (p: P, at: number) => p.s("deco.range", {of: p.s("deco.widget", {widget: p.s("widget", {key: "s" + at, estimatedHeight: 5, block: true, domHeight: 40}), block: true, side: -1}), from: at})
const unitLines = (p: P, v: string, n: number, last: string) => p.s("concat", {of: [p.s("repeat", {text: UNIT[v] + "\n", count: n}), last]})
const vlBlocks = (p: P, view: V) => p.s("view.viewportLineBlocks", {view})
const infos = (p: P, view: V) => p.s("copy", {of: {op: "map", over: vlBlocks(p, view), as: "line", do: {op: "block.info", of: {$: "line"}}}})
const bottomOf = (p: P, view: V, index: number) =>
  p.s("item", {of: p.s("block.info", {of: p.s("item", {of: vlBlocks(p, view), index})}), index: "bottom"})
const geometry = (p: P, view: V) => ({viewport: p.s("view.viewport", {view}), scaler: p.s("vs.scaler", {view}), lines: infos(p, view)})
const atHeight = (p: P, view: V, height: V) => p.s("block.info", {of: p.s("view.lineBlockAtHeight", {view, height})})
// "a", then 200 lines of one unit, then "zzz"; a scroll target at the last line's start (y "end") puts the main
// viewport near the end, apart from the widget's line; the measure finds that line 0.109375 px shorter than its
// estimate, so the first viewport line's heights start before the scaler's main viewport: its DOM top lies below the
// second line's DOM bottom. The query is that bottom: lower than the first line's top, inside the span's other end.
add({name: "mut8.atHeight.belowFirst", behaviors: ["ViewState.lineBlockAtHeight.B1"], run: (p, v) => {
  const lu = ulen(v) + 1
  const view = mount(p, p.s("concat", {of: ["a\n", unitLines(p, v, 200, "zzz")]}), [p.s("ext.decorations", {set: p.s("deco.set", {of: [giant(p)]})})])
  dispatch(p, view, {effects: [p.s("effect.scrollIntoView", {pos: 2 + 200 * lu, y: "end"})]})
  p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16})
  const height = bottomOf(p, view, 1)
  return {geometry: geometry(p, view), height, block: atHeight(p, view, height)}
}})
// 3000 lines of one unit, the widget before line 2000 and the cursor there; the main viewport at the top. A dispatch
// appends block widgets estimated at 5 px and drawn 40 px high before every third line from 3 to 30: the update
// computes the scaler from the estimates, and the measure that follows grows the lines without moving the viewport,
// so lines past the scaler's main viewport (its bottom 856.0625 px in ascii) get descending DOM tops and the last
// viewport line's bottom falls below the first line's. The query is the first line's bottom. Ascii only: in a dry run
// of the astral program (lines of U+1D400 measure 22 px) the measure after the dispatch also moved the viewport, which
// recomputes the scaler, and the lines kept their order.
add({name: "mut8.atHeight.pastLast", variants: ["ascii"], behaviors: ["ViewState.lineBlockAtHeight.B1"], run: (p, v) => {
  const lu = ulen(v) + 1
  const view = mount(p, unitLines(p, v, 3000, "z"), [p.s("ext.decorations", {set: p.s("deco.set", {of: [p.s("deco.range", {
    of: p.s("deco.widget", {widget: p.s("widget", {key: "g", estimatedHeight: 7.5e6, block: true, domHeight: 7.5e6}), block: true, side: -1}), from: 2000 * lu})]})})])
  dispatch(p, view, {selection: {anchor: 2000 * lu}})
  p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16})
  const before = {viewport: p.s("view.viewport", {view}), scaler: p.s("vs.scaler", {view})}
  const ws: V[] = []
  for (let k = 3; k <= 30; k += 3) ws.push(grow(p, k * lu))
  dispatch(p, view, {effects: [p.s("effect.appendConfig", {ext: decoExt(p, ws)})]})
  p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16})
  const height = bottomOf(p, view, 0)
  return {before, geometry: geometry(p, view), height, block: atHeight(p, view, height)}
}})

// ===== G4: getScrollOffset (viewstate.ts:600-602)
// the scroller scrolls: a theme gives .cm-scroller a top padding of 10 px, so the content's top lies 10 px below the
// scroller's padding edge, and the scroller is scrolled to 100 px
add({name: "mut8.scrollOffset.scrollerPadding", behaviors: ["ViewState.getScrollOffset.B1"], run: (p, v) => {
  const view = mount(p, unitLines(p, v, 1000, "z"), [p.s("ext.theme", {spec: {".cm-scroller": {paddingTop: "10px"}}})])
  p.d("view.scroll", {view, top: 100}); p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16})
  return {scroller: p.s("view.scroller", {view}), scrollParent: p.s("vs.get", {view, field: "scrollParent"}),
    scrollOffset: p.s("vs.get", {view, field: "scrollOffset"}), pixelViewport: p.s("vs.get", {view, field: "pixelViewport"})}
}})
// the editor grows with its content inside <div id="editor">, which scrolls (overflow auto, 300 px high) and is
// placed 50 px below the page's top (gen-2.ts's scrollParent.element puts it at 0); scrolled to 3000 px
add({name: "mut8.scrollOffset.parentBelowTop", behaviors: ["ViewState.getScrollOffset.B1"], run: (p, v) => {
  p.d("page.style", {prop: "overflow", value: "auto"}); p.d("page.style", {prop: "height", value: "300px"})
  p.d("page.style", {prop: "top", value: "50px"})
  const view = p.s("view.new", {doc: unitLines(p, v, 1000, "z"), extensions: [], mount: true})
  p.d("clock.advance", {ms: 50})
  p.d("page.scrollEditor", {top: 3000}); p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16})
  return {parent: p.s("page.editorScroll"), scrollParent: p.s("vs.get", {view, field: "scrollParent"}),
    scrollOffset: p.s("vs.get", {view, field: "scrollOffset"}), pixelViewport: p.s("vs.get", {view, field: "pixelViewport"}),
    viewport: p.s("view.viewport", {view})}
}})

// ===== G5: lineStructure's parts (viewstate.ts:634, :638) and findPosition's ratio <= 0 (:643)
// "one\n" + a line of 20000 units + "\nend", no wrapping, the editor 300 px high; an inline replace decoration of 2000
// units (over LG.Margin >> 1, 1000 code units) at one end of the long line, which starts at 4
const structDoc = (p: P, v: string) => p.s("concat", {of: ["one\n", p.s("repeat", {text: UNIT[v], count: 20000}), "\nend"]})
// at the line's start, at scroll 0: the line's first part starts after the replaced range, and the left edge's ratio
// is below 0
add({name: "mut8.structure.leading", behaviors: ["lineStructure.B1", "findPosition.B1", "findFraction.B1"], run: (p, v) => {
  const view = mount(p, structDoc(p, v), [decoExt(p, [replace(p, 4, 4 + u(v, 2000))])])
  return {gaps: p.s("vs.lineGaps", {view}), visibleRanges: ranges(p, view),
    scrollWidth: p.s("item", {of: p.s("view.scroller", {view}), index: "scrollWidth"})}
}})
// at the line's end, scrolled to the right end (scrollLeft 1e7, clamped by the browser): the line's last part ends
// where the replaced range starts, and the right edge's ratio is 1 or more
add({name: "mut8.structure.trailing", behaviors: ["lineStructure.B1", "findPosition.B1", "findFraction.B1"], run: (p, v) => {
  const view = mount(p, structDoc(p, v), [decoExt(p, [replace(p, 4 + u(v, 18000), 4 + u(v, 20000))])])
  const start = p.s("vs.lineGaps", {view})
  p.d("view.scroll", {view, left: 1e7}); p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16})
  return {start, scrollLeft: p.s("item", {of: p.s("view.scroller", {view}), index: "scrollLeft"}),
    pixelViewport: p.s("vs.get", {view, field: "pixelViewport"}), gaps: p.s("vs.lineGaps", {view}), visibleRanges: ranges(p, view),
    scrollWidth: p.s("item", {of: p.s("view.scroller", {view}), index: "scrollWidth"})}
}})

// ===== G6: BigScaler.eq (viewstate.ts:740-744), read through updateScaler's flag (:206-210) in the update's
// heightChanged. 3000 lines of one unit; a block widget estimated and drawn 7.5e6 px high before line 1000 makes the
// document higher than VP.MaxDOMHeight while staying outside every viewport; the main viewport at the top. Each case
// takes the update log of its last dispatch, the scalers before and after it, and the viewport's lines.
const bigBase = (p: P, v: string, decos: V[] = []) => {
  const lu = ulen(v) + 1, log = p.s("list", {of: []})
  const view = mount(p, unitLines(p, v, 3000, "z"), [decoExt(p, [p.s("deco.range", {
    of: p.s("deco.widget", {widget: p.s("widget", {key: "g", estimatedHeight: 7.5e6, block: true, domHeight: 7.5e6}), block: true, side: -1}), from: 1000 * lu}), ...decos]),
    p.s("ext.updateLog", {log})])
  return {lu, log, view}
}
const settle = (p: P, view: V) => { p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16}) }
const eqOut = (p: P, view: V, log: V, before: V) =>
  ({before, log: take(p, log), after: p.s("vs.scaler", {view}), viewport: p.s("view.viewport", {view}), lines: infos(p, view)})
// the cursor at line 2000's start, then at its end: the viewports keep their ends and the scale
add({name: "mut8.scalerEq.sameViewports", behaviors: ["BigScaler.eq.B1"], run: (p, v) => {
  const {lu, log, view} = bigBase(p, v)
  dispatch(p, view, {selection: {anchor: 2000 * lu}}); settle(p, view); take(p, log)
  const before = p.s("vs.scaler", {view})
  dispatch(p, view, {selection: {anchor: 2000 * lu + ulen(v)}})
  return eqOut(p, view, log, before)
}})
// the cursor from line 2000 to line 2500, two lines of one height outside the main viewport: one scale, other ends
add({name: "mut8.scalerEq.otherLine", behaviors: ["BigScaler.eq.B1"], run: (p, v) => {
  const {lu, log, view} = bigBase(p, v)
  dispatch(p, view, {selection: {anchor: 2000 * lu}}); settle(p, view); take(p, log)
  const before = p.s("vs.scaler", {view})
  dispatch(p, view, {selection: {anchor: 2500 * lu}})
  return eqOut(p, view, log, before)
}})
// after a selection inside the main viewport has computed the scaler from measured heights, the cursor moves from the
// main viewport onto line 2500, replaced by a block widget estimated and drawn 0 px high: one more
// viewport of height 0, so one scale and a longer list whose first entry keeps its ends
add({name: "mut8.scalerEq.zeroHeightViewport", behaviors: ["BigScaler.eq.B1"], run: (p, v) => {
  const lu = ulen(v) + 1
  const zero = p.s("deco.range", {of: p.s("deco.replace", {widget: p.s("widget", {key: "z", estimatedHeight: 0, block: true, domHeight: 0}), block: true}),
    from: 2500 * lu, to: 2500 * lu + ulen(v)})
  const {log, view} = bigBase(p, v, [zero])
  settle(p, view); dispatch(p, view, {selection: {anchor: ulen(v)}}); settle(p, view); take(p, log)
  const before = p.s("vs.scaler", {view})
  dispatch(p, view, {selection: {anchor: 2500 * lu}})
  return eqOut(p, view, log, before)
}})
// the cursor at line 2000's start; a unit typed at that line's end: the cursor line's viewport keeps its start and ends
// one unit later (in a dry run of a unit typed into the main viewport, the scale changed with the document's height)
add({name: "mut8.scalerEq.typeAtLineEnd", behaviors: ["BigScaler.eq.B1"], run: (p, v) => {
  const {lu, log, view} = bigBase(p, v)
  dispatch(p, view, {selection: {anchor: 2000 * lu}}); settle(p, view); take(p, log)
  const before = p.s("vs.scaler", {view})
  dispatch(p, view, {changes: {from: 2000 * lu + ulen(v), insert: UNIT[v]}})
  return eqOut(p, view, log, before)
}})
// the cursor at line 2000's start; one dispatch deletes line 1999's unit and inserts a unit at line 2000's start: the
// cursor line's viewport starts one unit earlier and ends where it ended
add({name: "mut8.scalerEq.shiftStart", behaviors: ["BigScaler.eq.B1"], run: (p, v) => {
  const {lu, log, view} = bigBase(p, v)
  dispatch(p, view, {selection: {anchor: 2000 * lu}}); settle(p, view); take(p, log)
  const before = p.s("vs.scaler", {view})
  dispatch(p, view, {changes: [{from: 1999 * lu, to: 1999 * lu + ulen(v)}, {from: 2000 * lu, insert: UNIT[v]}]})
  return eqOut(p, view, log, before)
}})
// mut8.atHeight.pastLast's program (its scaler computed from widget estimates the measure then grew), then the cursor
// set again at the same place: the viewports keep their ends, the scale is computed from the grown heights
add({name: "mut8.scalerEq.staleScale", variants: ["ascii"], behaviors: ["BigScaler.eq.B1"], run: (p, v) => {
  const lu = ulen(v) + 1, log = p.s("list", {of: []})
  const view = mount(p, unitLines(p, v, 3000, "z"), [p.s("ext.decorations", {set: p.s("deco.set", {of: [p.s("deco.range", {
    of: p.s("deco.widget", {widget: p.s("widget", {key: "g", estimatedHeight: 7.5e6, block: true, domHeight: 7.5e6}), block: true, side: -1}), from: 2000 * lu})]})}),
    p.s("ext.updateLog", {log})])
  dispatch(p, view, {selection: {anchor: 2000 * lu}}); settle(p, view)
  const ws: V[] = []
  for (let k = 3; k <= 30; k += 3) ws.push(grow(p, k * lu))
  dispatch(p, view, {effects: [p.s("effect.appendConfig", {ext: decoExt(p, ws)})]}); settle(p, view); take(p, log)
  const before = p.s("vs.scaler", {view})
  dispatch(p, view, {selection: {anchor: 2000 * lu}})
  return eqOut(p, view, log, before)
}})

// as mut8.scalerEq.shiftStart, after the cursor has been on line 1999 and its measure has made that line a measured
// text line of the height map: the deletion falls in a measured line, the insertion in another
add({name: "mut8.scalerEq.shiftStartMeasured", behaviors: ["BigScaler.eq.B1"], run: (p, v) => {
  const {lu, log, view} = bigBase(p, v)
  dispatch(p, view, {selection: {anchor: 1999 * lu}}); settle(p, view)
  dispatch(p, view, {selection: {anchor: 2000 * lu}}); settle(p, view); take(p, log)
  const before = p.s("vs.scaler", {view})
  dispatch(p, view, {changes: [{from: 1999 * lu, to: 1999 * lu + ulen(v)}, {from: 2000 * lu, insert: UNIT[v]}]})
  return eqOut(p, view, log, before)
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
