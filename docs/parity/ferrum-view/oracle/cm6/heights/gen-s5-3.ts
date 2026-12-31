// S5 generator of chunk `heights` (ferrum-view), the run *What a surface reports* (docs/parity/ferrum-view/cards/
// spec-auditor.md "what a surface reports: input, heights", items 2 and 5; the decisions: docs/decisions/ferrum-view.md
// "2026-12-31 · Between S5 calls 17 and 18 (4)" and "(5)"). Its fixtures show the two rules cm6 computes over measured
// boxes, getScale (mirrors/cm6/view/src/dom.ts:126-132) and inWindow (mirrors/cm6/view/src/viewstate.ts:39-43), and the
// line blocks kept when a change of decorations exchanges the heights of two lines (viewstate.ts:248-252).
// It appends to docs/parity/ferrum-view/fixtures/heights.jsonl after gen-s5-2.ts's F0945 (fixtureWriter(path, false), ids
// from F0946); oracle/cm6/order.json runs it last. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-s5-3.ts
// (DRY=1 prints each case's output instead of writing it; ONLY=<case prefix> limits a dry run; OUT=<path> writes a
// fresh file there instead.) Each fixture is a program of interp.ts (its header documents every op; this run added
// view.boxes and view.toBlankDocument), built here as data and run in the page of tools/cm6/browser.ts (linux), each program in a fresh document
// and realm. No expected value is written here.
//
// Cases of getScale, s5c.scale.<rule>.<axis>. The content has a set size (its style attribute) and the editor's parent a
// CSS transform scale. ViewState.measure stores a new scale only when it differs from the stored one by more than 0.005
// (viewstate.ts:281-282), so before every ratio the parent is scaled 2 and measured (`primed`): the ratio, or the 1 it is
// taken as, is then always stored, and read (view.scaleX and scaleY). The other axis keeps the scale 2 throughout, so
// that each axis is seen decided alone. `boxes` is what getScale read. Lists `at`, one member per ratio:
//   band      a side of 1000 px, where every ratio differs by more than 1 px: 1.0049, 1.005, 1.0051, 0.9951, 0.995, 0.9949.
//   pixel     a side of 20 px, where every ratio is outside the band: 1.049, 1.05, 1.051 (0.98, 1 and 1.02 px more),
//             0.951, 0.95, 0.949 (as many less).
//   layout    no transform on the axis, and a side with a fraction: 20.4 px (the layout size is 20) and 20.6 px (21).
//   notFinite a side of 0.4 px, whose layout size is 0, scaled 10: the ratio is infinite, the sizes more than 1 px apart.
// s5c.scale.fromOne.<axis>: band's ratios with the parent at scale 1 before each: what a plain editor stores.
//
// Cases of inWindow, s5c.window.<where>. The editor (600 px wide, 300 px high, with a padding of 10 px around the
// scroller, so that the content is out of the window while the editor's edge is in) is moved by a CSS translation of its
// parent and the parent made 500 px wide; then a measure. Where inWindow answers true the measure goes on, stores the
// content's width (`width`) and calls the update listener (`updates`); where it answers false it returns before.
// <where>: top, bottom, left, right with `by` (px of the editor inside that edge): 0 (the box only touches the edge),
// 0.5, and -1 (outside). Also: corner (outside on both axes by touching both), wide (an editor over the whole window's
// height and past both its ends, its content out by its padding: every comparison true), hidden (display none: a box of
// zeros at the window's origin).
//
// s5c.window.noWindow (after exchanged in the file): the editor's element moved into a document that has no window, and a
// measure: the page's window stands in, the box is all zeros, and the measure ends there as when hidden.
//
// Case s5c.exchanged. Two lines and a third; a block replace covers each of the first two, 60 and 90 px high; one
// reconfiguration gives them other widgets, 90 and 60 px high. The map's total height stays. Reads (`read`): every block
// of viewportLineBlocks, lineBlockAt of the second line's start, elementAtHeight 5 px inside the second line as the map
// has it and 5 px inside it as the kept blocks have it, contentHeight, the update log. After the mount's measure
// (`before`), the dispatch (`after`), the next measure (`measured`), and after a unit is inserted at the document's end
// (`edited`). s5c.exchanged.taller is the control: 90 and 61 px.
//
// Variants (descriptive key `variant`): ascii and astral for exchanged (positions double); the others read sizes alone
// and hold one ascii line, but one fixture of s5c.window.bottom.0.5 (the file's last), which holds an astral one.
// Seed: none: every case is fixed (no draw from rng). Count: the constant COUNT, checked at the end.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a box of zeros (hidden); the zero rectangle of the content is measure's (view.ViewState.measure.B21);
//   single element / many: one ratio per measure; equal and duplicate: a ratio of 1 (layout), equal edges (by 0);
//   adjacent, overlapping, nested: two neighbouring replaces; the others do not apply;
//   boundaries: each end of the band, the 1 px, each edge of the window, exact, inside and outside;
//   consumer and extreme values: an infinite ratio; NaN (0 / 0) is out of reach: measure asks no scale of a zero rectangle;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral (only lengths are read of the text);
//   100 times the typical size: does not apply (two boxes, three lines);
//   dimensions of the package: wrapping, right to left, bidi: the rules read none of them.
import {fixtureWriter} from "@harness/lib"
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join} from "node:path"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const FIRST_ID = 946
const COUNT = 31

type V = {$: string}
class P {
  steps: any[] = []
  private i = 0
  /** A step whose value is kept. */
  s(op: string, args: any = {}): V { const as = "v" + this.i++; this.steps.push({op, ...args, as}); return {$: as} }
  /** A step run for its effect. */
  d(op: string, args: any = {}): void { this.steps.push({op, ...args}) }
}
const measure = (p: P, view: V) => { p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16}) }
type F = {behaviors: string[], input: any}
const all: F[] = []

// getScale
const SCALE = "view.getScale.B1", STORE = "view.ViewState.measure.B21"
const BAND = [1.0049, 1.005, 1.0051, 0.9951, 0.995, 0.9949]
const PIXEL = [1.049, 1.05, 1.051, 0.951, 0.95, 0.949]
type Side = {px: number, ratio: number}
for (const axis of ["x", "y"]) {
  const rules: [string, Side[], number][] = [
    ["band", BAND.map(ratio => ({px: 1000, ratio})), 2],
    ["pixel", PIXEL.map(ratio => ({px: 20, ratio})), 2],
    ["layout", [{px: 20.4, ratio: 1}, {px: 20.6, ratio: 1}], 2],
    ["notFinite", [{px: 0.4, ratio: 10}], 2],
    ["fromOne", BAND.map(ratio => ({px: 1000, ratio})), 1]]
  for (const [rule, sides, prime] of rules) {
    const p = new P(), out: any[] = []
    let view: V | null = null, px = -1
    for (const side of sides) {
      const scale = (r: number) => p.d("page.style", {prop: "transform", value: axis == "x" ? `scale(${r}, ${prime})` : `scale(${prime}, ${r})`})
      if (side.px != px) {
        if (view) p.d("view.destroy", {view})
        px = side.px
        const style = "min-height: 0; flex: none; padding: 0; " + (axis == "x" ? `width: ${px}px; height: 100px` : `width: 100px; height: ${px}px`)
        p.d("page.style", {prop: "transformOrigin", value: "0 0"})
        view = p.s("view.new", {doc: "x", extensions: [{op: "ext.height", px: 300}, {op: "ext.contentAttributes", attrs: {style}}], mount: true})
        p.d("clock.advance", {ms: 50})
      }
      const read = () => ({scaleX: p.s("view.get", {view, member: "scaleX"}), scaleY: p.s("view.get", {view, member: "scaleY"})})
      scale(prime); measure(p, view!)
      const primed = read()
      scale(side.ratio); measure(p, view!)
      out.push({primed, boxes: p.s("view.boxes", {view}), ...read()})
    }
    all.push({behaviors: [SCALE, STORE], input: {case: `s5c.scale.${rule}.${axis}`, variant: "ascii", steps: p.steps, out: {at: out}}})
  }
}

// inWindow
const UNIT: Record<string, string> = {ascii: "x", astral: "\u{1D400}"}
const WINDOW = "view.inWindow.B1", OUT = "view.ViewState.measure.B10"
const W = 800, H = 600, w = 500, h = 300
const place = (name: string, x: number, y: number, style: [string, string][] = [], px = h, blank = false, v = "ascii") => {
  const p = new P(), log = p.s("list", {of: []})
  const view = p.s("view.new", {doc: UNIT[v], extensions: [{op: "ext.height", px}, {op: "ext.updateLog", log},
    {op: "ext.theme", spec: {"&": {padding: "10px"}}}], mount: true})
  p.d("clock.advance", {ms: 50})
  measure(p, view)
  const read = () => ({boxes: p.s("view.boxes", {view}), inView: p.s("view.get", {view, member: "inView"}),
    width: p.s("vs.get", {view, field: "contentDOMWidth"}), updates: p.s("log.take", {of: log})})
  const before = read()
  p.d("page.style", {prop: "transform", value: `translate(${x}px, ${y}px)`})
  p.d("page.style", {prop: "width", value: w + "px"})
  for (const [prop, value] of style) p.d("page.style", {prop, value})
  if (blank) p.d("view.toBlankDocument", {view})
  measure(p, view)
  all.push({behaviors: [WINDOW, OUT], input: {case: "s5c.window." + name, variant: v, steps: p.steps, out: {before, moved: read()}}})
}
for (const by of [0, 0.5, -1]) {
  place(`top.${by}`, 0, by - h)
  place(`bottom.${by}`, 0, H - by)
  place(`left.${by}`, by - w, 0)
  place(`right.${by}`, W - by, 0)
}
place("corner", W, H)
place("wide", W - 5, -100, [], 900)
place("hidden", 0, 0, [["display", "none"]])

// exchanged heights
const LINES = "view.ViewState.update.B4", API = "view.EditorView.viewportLineBlocks.B1"
const block = (key: string, from: number, to: number, px: number) => ({op: "deco.range", from, to,
  of: {op: "deco.replace", block: true, widget: {op: "widget", key, estimatedHeight: px, block: true}}})
for (const [name, second] of [["s5c.exchanged", 60], ["s5c.exchanged.taller", 61]] as [string, number][]) for (const v of ["ascii", "astral"]) {
  const p = new P(), n = 10 * UNIT[v].length, log = p.s("list", {of: []}), line = UNIT[v].repeat(10)
  const config = (a: any, b: any) => [{op: "ext.height", px: 300}, {op: "ext.updateLog", log},
    {op: "ext.decorations", set: {op: "deco.set", of: [a, b]}}]
  const view = p.s("view.new", {doc: [line, line, line].join("\n"), mount: true,
    extensions: config(block("a", 0, n, 60), block("b", n + 1, 2 * n + 1, 90))})
  p.d("clock.advance", {ms: 50})
  measure(p, view)
  const read = () => ({
    blocks: [0, 1, 2].map(index => p.s("block.info", {of: {op: "item", of: {op: "view.viewportLineBlocks", view}, index}})),
    lineBlockAt: p.s("block.info", {of: {op: "view.lineBlockAt", view, pos: n + 1}}),
    elementAt65: p.s("block.info", {of: {op: "view.elementAtHeight", view, height: 65}}),
    elementAt95: p.s("block.info", {of: {op: "view.elementAtHeight", view, height: 95}}),
    contentHeight: p.s("view.get", {view, member: "contentHeight"}), updates: p.s("log.take", {of: log})})
  const out: any = {before: read()}
  p.d("view.dispatch", {view, effects: [{op: "effect.reconfigureAll", ext: {op: "list", of: config(block("c", 0, n, 90), block("d", n + 1, 2 * n + 1, second))}}]})
  out.after = read()
  measure(p, view)
  out.measured = read()
  p.d("view.dispatch", {view, changes: {from: 3 * n + 2, insert: UNIT[v]}})
  out.edited = read()
  all.push({behaviors: name == "s5c.exchanged" ? [LINES, API] : [LINES], input: {case: name, variant: v, steps: p.steps, out}})
}

place("noWindow", 0, 0, [], h, true)
place("bottom.0.5", 0, H - 0.5, [], h, false, "astral")

async function main() {
  const only = process.env.ONLY
  if (all.length != COUNT) throw new Error(`gen-s5-3: ${all.length} fixtures, COUNT says ${COUNT}`)
  const b = await openBrowser({crate: "ferrum-view", chunk: "heights"})
  const engine = await b.stamp("linux")
  if (process.env.DRY) {
    for (const f of all) if (!only || f.input.case.startsWith(only)) console.log(f.input.case, f.input.variant, JSON.stringify(await b.run({engine, ...f.input})))
  } else {
    const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
      .filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk === "heights").map(r => [r.id, r.item_id]))
    for (const f of all) for (const id of f.behaviors) if (!ITEM.has(id)) throw new Error(`${f.input.case}: no behavior ${id}`)
    const out = process.env.OUT ?? join(BASE, "fixtures", "heights.jsonl")
    const write = fixtureWriter(out, !!process.env.OUT)
    all.forEach((f, n) => {
      const input = {engine, ...f.input}
      write(ITEM.get(f.behaviors[0])!, f.behaviors, input, b.run(input), `F${String(FIRST_ID + n).padStart(4, "0")}`)
    })
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
