// S4 survivor generator of chunk `heights` (ferrum-view), part 7 (docs/parity/ferrum-view/cards/spec-auditor.md "heights
// part 7, survivors: ViewState.ensureLineGaps and ViewState.updateLineGaps"): the fixtures the survivor run wrote so
// that a fixture tells apart the forced outcomes of docs/parity/ferrum-view/raw/heights-mutants.jsonl that it settles
// as cases (ViewState.ensureLineGaps and ViewState.updateLineGaps, viewstate.ts:466-556). It appends to
// docs/parity/ferrum-view/fixtures/heights.jsonl after gen-mut-6.ts's F0639 (fixtureWriter(path, false), ids from
// F0640); oracle/cm6/order.json runs it after gen-mut-6.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-mut-7.ts
// (DRY=1 prints each case's output instead of writing it; ONLY=<case prefix> limits a dry run; OUT=<path> writes a
// fresh file there instead.) Each fixture is a program of interp.ts (its header documents every op; this run added
// ext.gapLog), built here as data and run in the page of tools/cm6/browser.ts (linux), each program in a fresh
// document and realm. Case names start with "mut7.". Every case mounts a view on the page's 600 by 400 px editor
// (<div id="editor">, position absolute at the page's top left), 300 px high (ext.height), measured by
// view.requestMeasure then clock.advance 16. No expected value is written here.
//
// Variants (descriptive key `variant`): ascii and astral. The unit of text is "x" or U+1D400 (both advance 8 px in
// tools/cm6/browser/ferrum-test.ttf); a wrapped document's word is "long line " or "l" U+1D400 "ng line " (as
// gen-2.ts's gaps.wrap). ensureLineGaps counts UTF-16 code units at one charWidth each (view.ViewState.ensureLineGaps.B11),
// so an astral line of n units is counted 2n wide and drawn n wide: the cases whose scroll offsets were chosen so that
// a count lands past a drawn width (mut7.offset.laterGap, mut7.offset.nextLine) run in ascii only, and so does a case
// whose scroll offset was read from a dry run of the ascii program (mut7.snap.leadingRow). Positions a program passes
// are computed from the unit's length (unit boundaries), except where noted.
//
// Seed: none: every case is fixed (no draw from rng).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: not exercised (every decision here is on a line of 4000 code units or more);
//   single element / many: one long line (most cases), two long lines (mut7.offset.otherLine, mut7.offset.nextLine);
//   equal and duplicate elements: an empty selection, whose from and to are one position (row 634's equivalent);
//   adjacent, overlapping, nested: a block widget inside a gap of the line (mut7.reuse.block*), a cursor inside an
//     existing gap but outside the new candidate (mut7.reuse.cursorInOld), a collapsed range covering a whole line
//     (mut7.structure.collapsed);
//   boundaries: gap ends within halfMargin (1000 code units) of a candidate's (mut7.reuse.*), a capped gap whose size
//     is 2e6 plus less than one halfMargin of width (mut7.offset.laterGap), a scroll offset just past a line's width
//     (mut7.offset.nextLine);
//   consumer and extreme values: a line of 300000 units (mut7.offset.*), a line height of 2000 px (mut7.wrap.bigGap),
//     a mark styled 3e6 px wide (mut7.offset.nextLine), an inline widget declaring a line break (mut7.snap.noWrapBreaks);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral (the decisions read the line's length and
//     geometry, not its breaks: gen-1.ts and gen-2.ts hold the other classes);
//   100 times the typical size: lines of 20000, 100002 and 300000 units;
//   dimensions of the package: wrapping on and off, block widgets and collapsed ranges, scrolling both axes, a CSS
//     transform (mut7.redraw.scale), the measure loop's passes (ext.gapLog).
import {fixtureWriter} from "@harness/lib"
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join} from "node:path"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
  .filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk === "heights").map(r => [r.id, r.item_id]))
const FIRST_ID = 640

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
const WORD: Record<string, string> = {ascii: "long line ", astral: "l\u{1D400}ng line "}
const ulen = (v: string) => UNIT[v].length
/** "one\ntwo\n?" + n units + "!\nfour" (gen-2.ts's gaps.noWrap): the long line runs from 8 to 9 + n units + 1. */
const longDoc = (p: P, v: string, n = 20000): V => p.s("concat", {of: ["one\ntwo\n?", p.s("repeat", {text: UNIT[v], count: n}), "!\nfour"]})
/** The position of the start of unit k of longDoc's line. */
const u = (v: string, k: number) => 9 + k * ulen(v)
/** "<" + 10000 words + ">": one wrapped line (gen-2.ts's gaps.wrap). */
const wrapDoc = (p: P, v: string): V => p.s("concat", {of: ["<", p.s("repeat", {text: WORD[v], count: 10000}), ">"]})
/** The position of the start of word k of wrapDoc. */
const w = (v: string, k: number) => 1 + k * WORD[v].length
function mount(p: P, doc: V | string, exts: V[] = []): V {
  const view = p.s("view.new", {doc, extensions: [p.s("ext.height", {px: 300}), ...exts], mount: true})
  p.d("clock.advance", {ms: 50})
  return view
}
const measure = (p: P, view: V) => { p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16}) }
const dispatch = (p: P, view: V, spec: any) => p.d("view.dispatch", {view, ...spec})
const gaps = (p: P, view: V) => p.s("vs.lineGaps", {view})
const ranges = (p: P, view: V) => p.s("view.visibleRanges", {view})
const state = (p: P, view: V) => ({gaps: gaps(p, view), visibleRanges: ranges(p, view)})
const scrollLeft = (p: P, view: V, left: number) => { p.d("view.scroll", {view, left}); measure(p, view) }
const scrollTop = (p: P, view: V, top: number | V) => { p.d("view.scroll", {view, top}); measure(p, view) }
const addDeco = (p: P, view: V, ranges: V[]) =>
  dispatch(p, view, {effects: [p.s("effect.appendConfig", {ext: p.s("ext.decorations", {set: p.s("deco.set", {of: ranges, sort: true})})})]})
const blockWidget = (p: P, at: number) =>
  p.s("deco.range", {of: p.s("deco.widget", {widget: p.s("widget", {key: "b", estimatedHeight: 20, block: true, domHeight: 20}), block: true, side: 1}), from: at})
const take = (p: P, log: V) => p.s("log.take", {of: log})

type Case = {name: string, variants?: string[], behaviors: string[], run: (p: P, v: string) => any}
const cases: Case[] = []
const add = (c: Case) => cases.push(c)
const pre = (xs: string[]) => xs.map(x => "view." + x)

// ===== G1: reuse of an existing gap (viewstate.ts:474-476)
// a block widget 400 units before the line's end: the line's first child ends there, and its trailing candidate
// [2083, W] has both ends within halfMargin of the existing gap [2083, line end], which extends past the child
add({name: "mut7.reuse.blockEnd", behaviors: ["ViewState.ensureLineGaps.B5"], run: (p, v) => {
  const view = mount(p, longDoc(p, v))
  const before = state(p, view)
  addDeco(p, view, [blockWidget(p, u(v, 20000 - 400))])
  const updated = state(p, view)
  measure(p, view)
  return {before, updated, measured: state(p, view)}
}})
// scrolled to 80000 px (gaps [8, 8008] and [12083, line end] in ascii), then a block widget 417 code units after the
// trailing gap's from: the second child's candidate [W, line end] has both ends within halfMargin of that gap, which
// starts before the child
// (astral: scrolled to 160000 px, the gaps [8, 18008] and [22083, line end]; the widget at 22501, 418 code units after)
const BLOCK_START: Record<string, [number, number]> = {ascii: [80000, 12500], astral: [160000, 22501]}
add({name: "mut7.reuse.blockStart", behaviors: ["ViewState.ensureLineGaps.B5"], run: (p, v) => {
  const view = mount(p, longDoc(p, v))
  scrollLeft(p, view, BLOCK_START[v][0])
  const scrolled = state(p, view)
  addDeco(p, view, [blockWidget(p, BLOCK_START[v][1])])
  return {scrolled, updated: state(p, view)}
}})
// a cursor 18 code units into the existing gap [2083, line end]: the candidate [2111, line end] (split around the
// cursor) is within halfMargin of the gap, which holds the cursor
add({name: "mut7.reuse.cursorInOld", behaviors: ["ViewState.ensureLineGaps.B5"], run: (p, v) => {
  const view = mount(p, longDoc(p, v))
  const before = state(p, view)
  dispatch(p, view, {selection: {anchor: 2083 + 18}})
  return {before, cursor: state(p, view)}
}})
// the cursor at the document's end, after the gap: a scroll of 400 px moves the candidate's from by 50 code units,
// and the existing gap, which does not hold the cursor, is reused
add({name: "mut7.reuse.cursorAfter", behaviors: ["ViewState.ensureLineGaps.B5"], run: (p, v) => {
  const view = mount(p, longDoc(p, v))
  dispatch(p, view, {selection: {anchor: u(v, 20000) + 6}})
  const before = state(p, view)
  scrollLeft(p, view, 400)
  return {before, scrolled: state(p, view)}
}})

// ===== G2: snapping a new gap's end to a visual line start (viewstate.ts:479-482) and displaySize (:485)
// no wrapping, an inline widget declaring one line break at the line's first unit (block.widgetLineBreaks 1, so
// moveToLineBoundary reads coordinates, cursor.ts:67): the scroll from 0 to 28000 px gives a leading gap whose end
// lies in the visible range before the scroll
add({name: "mut7.snap.noWrapBreaks", behaviors: ["ViewState.ensureLineGaps.B6"], run: (p, v) => {
  const view = mount(p, longDoc(p, v), [p.s("ext.decorations", {set: p.s("deco.set", {of: [
    p.s("deco.range", {of: p.s("deco.widget", {widget: p.s("widget", {key: "br", lineBreaks: 1})}), from: u(v, 0)})]})})])
  const before = state(p, view)
  scrollLeft(p, view, 28000)
  return {before, scrolled: state(p, view), line: p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos: u(v, 0)})})}
}})
// wrapping, scrolled to the middle; a cursor dispatched inside the leading gap splits it: update makes the new gap
// [0, cursor - 10] without a view to measure (mayMeasure undefined)
add({name: "mut7.snap.updateSplit", behaviors: ["ViewState.ensureLineGaps.B6"], run: (p, v) => {
  const view = mount(p, wrapDoc(p, v), [p.s("ext.lineWrapping")])
  scrollTop(p, view, p.s("div", {a: p.s("item", {of: p.s("view.scroller", {view}), index: "scrollHeight"}), b: 2}))
  const middle = state(p, view)
  const dispatched = p.s("try", {steps: [{op: "view.dispatch", view, selection: {anchor: w(v, 3000)}}], mode: "okOrError"})
  return {middle, dispatched, cursor: state(p, view)}
}})
// wrapping, scrolled to the bottom, then up to 26000 px: the new trailing gap ends at the line's end, which lies in
// the visible range before the scroll
add({name: "mut7.snap.trailing", behaviors: ["ViewState.ensureLineGaps.B6"], run: (p, v) => {
  const view = mount(p, wrapDoc(p, v), [p.s("ext.lineWrapping")])
  scrollTop(p, view, p.s("item", {of: p.s("view.scroller", {view}), index: "scrollHeight"}))
  const bottom = state(p, view)
  scrollTop(p, view, 26000)
  return {bottom, up: state(p, view)}
}})
// wrapping, an inline replace decoration over [40003, 46003] (6000 code units inside a row) and the cursor at
// 40053, inside it; scrolled to 14000 px, then to 15788 px (an offset read from a dry run, the first whose leading
// gap ends past the collapsed range): the candidate [0, 46008] is split around the cursor into [0, 40043] and
// [40063, 46008], whose end 46008 lies in the visible range of the scroll before and on the row that holds the start
// of the collapsed range, which starts before the gap's from (rowStart, read before the second scroll)
add({name: "mut7.snap.leadingRow", variants: ["ascii"], behaviors: ["ViewState.ensureLineGaps.B6"], run: (p, v) => {
  const view = mount(p, wrapDoc(p, v), [p.s("ext.lineWrapping"), p.s("ext.decorations", {set: p.s("deco.set", {of: [
    p.s("deco.range", {of: p.s("deco.replace", {}), from: 40003, to: 46003})]})})])
  dispatch(p, view, {selection: {anchor: 40053}})
  scrollTop(p, view, 14000)
  const before = state(p, view)
  // the start of the visual line holding 46008 in the layout drawn for 14000 px, which the measure after the next
  // scroll reads before it redraws
  const rowStart = p.s("view.moveToLineBoundary", {view, pos: 46008, forward: false, includeWrap: true})
  scrollTop(p, view, 15788)
  return {before, rowStart, after: state(p, view)}
}})
// wrapping with a line height of 2000 px: the trailing gap's height passes 2e6 px, and its displaySize stays its size
add({name: "mut7.wrap.bigGap", behaviors: ["ViewState.ensureLineGaps.B7"], run: (p, v) => {
  const view = mount(p, wrapDoc(p, v), [p.s("ext.lineWrapping"), p.s("ext.theme", {spec: {".cm-line": {lineHeight: "2000px"}}})])
  measure(p, view)
  return {gaps: gaps(p, view), deco: p.s("vs.lineGapDeco", {view}), lineHeight: p.s("view.get", {view, member: "defaultLineHeight"})}
}})

// ===== G3: checkLine's early returns (viewstate.ts:492-494)
// a line of 20000 units under one inline replace decoration: its length passes doubleMargin and its structure's
// total is 0
add({name: "mut7.structure.collapsed", behaviors: ["ViewState.ensureLineGaps.B8"], run: (p, v) => {
  const doc = p.s("concat", {of: ["one\n", p.s("repeat", {text: UNIT[v], count: 20000}), "\nend"]})
  const view = mount(p, doc, [p.s("ext.decorations", {set: p.s("deco.set", {of: [
    p.s("deco.range", {of: p.s("deco.replace", {}), from: 4, to: 4 + 20000 * ulen(v)})]})})])
  return {gaps: gaps(p, view), visibleRanges: ranges(p, view), viewport: p.s("view.viewport", {view})}
}})

// ===== G4: horizOffset (viewstate.ts:515-518), read pass by pass through ext.gapLog
const xLine = (p: P, v: string, n: number) => p.s("repeat", {text: UNIT[v], count: n})
// a line of 300000 units scrolled from 0 to 1e6 px: the measure's first pass reads the capped gap [2075, 300000]
add({name: "mut7.offset.firstPass", behaviors: ["ViewState.ensureLineGaps.B11"], run: (p, v) => {
  const log = p.s("list", {of: []})
  const view = mount(p, xLine(p, v, 300000), [p.s("ext.gapLog", {log})])
  const mounted = take(p, log)
  scrollLeft(p, view, 1000000)
  return {mounted, passes: take(p, log), gaps: gaps(p, view)}
}})
// the same line, with a replace decoration over its middle third dispatched at scroll 0 (the line's counted width
// drops to 1.6e6 px, under VP.MaxHorizGap, and the capped gap is reused), then a scroll to 20000 px
add({name: "mut7.offset.narrowed", behaviors: ["ViewState.ensureLineGaps.B11"], run: (p, v) => {
  const log = p.s("list", {of: []})
  const view = mount(p, xLine(p, v, 300000), [p.s("ext.gapLog", {log})])
  addDeco(p, view, [p.s("deco.range", {of: p.s("deco.replace", {}), from: 100000 * ulen(v), to: 200000 * ulen(v)})])
  const narrowed = {passes: take(p, log), gaps: gaps(p, view)}
  scrollLeft(p, view, 20000)
  return {narrowed, scrolled: {passes: take(p, log), gaps: gaps(p, view)}}
}})
// two lines of 300000 units scrolled from 0 to 1e6 px: the second line's pass reads the first line's capped gap
add({name: "mut7.offset.otherLine", behaviors: ["ViewState.ensureLineGaps.B11"], run: (p, v) => {
  const log = p.s("list", {of: []})
  const doc = p.s("concat", {of: [xLine(p, v, 300000), "\n", xLine(p, v, 300000)]})
  const view = mount(p, doc, [p.s("ext.gapLog", {log})])
  const mounted = take(p, log)
  scrollLeft(p, view, 1000000)
  return {mounted, passes: take(p, log), gaps: gaps(p, view)}
}})
// one line of 300000 units: scrolled to 1.7e6 px (the passes end with uncapped gaps), then to 2023000 px (a capped
// leading gap [0, 250875] of size 2007000 and an uncapped trailing gap, kept by reuse), then to 2050000 px, where the
// trailing gap's from x charWidth plus the leading gap's excess lies left of the viewport
add({name: "mut7.offset.laterGap", variants: ["ascii"], behaviors: ["ViewState.ensureLineGaps.B11"], run: (p, v) => {
  const log = p.s("list", {of: []})
  const view = mount(p, xLine(p, v, 300000), [p.s("ext.gapLog", {log})])
  scrollLeft(p, view, 1700000)
  const first = gaps(p, view)
  scrollLeft(p, view, 2023000)
  const second = gaps(p, view)
  take(p, log)
  scrollLeft(p, view, 2050000)
  return {first, second, passes: take(p, log), gaps: gaps(p, view)}
}})
// a line of 250100 units, a line of 300000 and a line "w" whose mark is styled 3e6 px wide (so that the editor
// scrolls that far): scrolled to 2.1e6 px, each long line gets one gap over all of it; then to 2002000 px, where the
// second line's gap's from x charWidth plus the first line's gap's excess lies left of the viewport
add({name: "mut7.offset.nextLine", variants: ["ascii"], behaviors: ["ViewState.ensureLineGaps.B11"], run: (p, v) => {
  const log = p.s("list", {of: []})
  const doc = p.s("concat", {of: [xLine(p, v, 250100), "\n", xLine(p, v, 300000), "\nw"]})
  const wide = p.s("deco.range", {of: p.s("deco.mark", {class: "cm-wide"}), from: 550102, to: 550103})
  const view = mount(p, doc, [p.s("ext.gapLog", {log}), p.s("ext.theme", {spec: {".cm-wide": {paddingLeft: "3000000px"}}}),
    p.s("ext.decorations", {set: p.s("deco.set", {of: [wide]})})])
  scrollLeft(p, view, 2100000)
  const first = gaps(p, view)
  take(p, log)
  scrollLeft(p, view, 2002000)
  return {first, passes: take(p, log), gaps: gaps(p, view)}
}})

// ===== G5: updateLineGaps (viewstate.ts:556)
// a CSS transform scale(2, 1) applied after the mount: the measure finds the same gaps (LineGap.same), so the
// decorations drawn at scale 1 stay
add({name: "mut7.redraw.scale", behaviors: ["ViewState.updateLineGaps.B1"], run: (p, v) => {
  const view = mount(p, longDoc(p, v))
  const before = {gaps: gaps(p, view), deco: p.s("vs.lineGapDeco", {view})}
  p.d("page.style", {prop: "transformOrigin", value: "0 0"})
  p.d("page.style", {prop: "transform", value: "scale(2, 1)"})
  measure(p, view)
  return {before, scaled: {scaleX: p.s("vs.get", {view, field: "scaleX"}), gaps: gaps(p, view), deco: p.s("vs.lineGapDeco", {view})}}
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
