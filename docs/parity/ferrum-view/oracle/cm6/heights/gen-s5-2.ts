// S5 generator of chunk `heights` (ferrum-view), the run *Standing cases* (docs/parity/ferrum-view/cards/spec-auditor.md
// "standing cases: heights, tooltip", item 1; docs/parity/ferrum-view/plan.md "Runs ordered"; the decision:
// docs/decisions/ferrum-view.md "2026-12-31 · S5 call 16 (4)", Q200). Its fixtures show the lines of the viewport kept
// from before a change of decorations: ViewState.update rebuilds viewportLines only on a change of the viewport, the
// document or the height (mirrors/cm6/view/src/viewstate.ts:248-252), while ensureLineGaps reads the type and length of
// a line from viewportLines and its structure from the new decorations (:492-494, lineStructure :629-640).
// It appends to docs/parity/ferrum-view/fixtures/heights.jsonl after gen-s5.ts's F0937 (fixtureWriter(path, false), ids
// from F0938); oracle/cm6/order.json runs it last. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-s5-2.ts
// (DRY=1 prints each case's output instead of writing it; ONLY=<case prefix> limits a dry run; OUT=<path> writes a
// fresh file there instead.) Each fixture is a program of interp.ts (its header documents every op; this run added
// effect.reconfigureAll), built here as data and run in the page of tools/cm6/browser.ts (linux), each program in a
// fresh document and realm. No expected value is written here.
//
// Every case mounts a view of a long first line and a second line of ten units on the page's 600 by 400 px editor, 300 px
// high by an attribute, measures it, then dispatches StateEffect.reconfigure.of(a whole new configuration) whose only
// difference is the decorations of the first line. Snapshots (`snap`): the viewport, the visible ranges, the line gaps,
// the first block of viewportLineBlocks and their number, the block the height map itself gives at the top
// (map.blockAt at 1 px), contentHeight, and the update log's entries since the last snapshot; no op of a snapshot
// measures. They are read after the mount's measure (`before`), after the dispatch (`after`), after the measure that
// follows it (`measured`), and after a unit is inserted at the end of the last line (`edited`: a document change, which
// rebuilds viewportLines).
//
// The Height flag is set, and viewportLines rebuilt, though no height changes, wherever the changed line gets a new text
// node: NodeBuilder builds it with the height -1 and gives it its height through setHeight, which sets
// heightChangeFlag (mirrors/cm6/view/src/heightmap.ts:174-179, :632, :685, :716; s5b.parts). So the lines are kept
// where the new nodes of the changed lines are block replaces only, and no node of the map changes its class in place
// (:256-260): one block for another (s5b.swapped), or many nodes for one, where the branch is built anew
// (HeightMapBranch.balanced, :570-572; s5b.small, s5b.covered).
//
// Cases (heights in px; LINE is the text line's height as the page measures it, metrics.json defaultLineHeight):
//   s5b.small     one block replace over the whole line, then block replaces of at most 19 code units that cover it, of
//                 the same total height (raw/heights-mutants.jsonl's killing program,
//                 docs/workflow/trials/opus-5-6/opus-5-6/fixtures/heights-671.jsonl): each below the 20 of
//                 lineStructure's RangeSet.spans, so the line's structure counts all of it, and its block is no text.
//                 The first block is a composite of all the pieces once rebuilt: `edited` counts them (`pieces`).
//   s5b.parts     one block replace over the whole line, then one over each of its first two 100 units, 30 px each, the
//                 rest shown as text; the first is as high as the three together (control: rebuilt for the text node).
//   s5b.covered   no decoration, then three block replaces that cover the line, together as high as the text line: the
//                 opposite order, viewportLines keeps a text block the replaces cover whole.
//   s5b.swapped   one block replace, then another of the same range and height with another widget; `kept` says which
//                 widget the block of viewportLineBlocks holds.
//
// Variants (descriptive key `variant`): ascii and astral. Each unit of text is "x" or U+1D400 (both advance 8 px in
// tools/cm6/browser/ferrum-test.ttf); the line holds the same number of units, so every position doubles
// in astral; but in s5b.small it holds the same number of code units, so that the pieces' total height keeps the second
// line in the viewport in both.
//
// Seed: none: every case is fixed (no draw from rng). Count: the constant COUNT, checked at the end.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: no decoration, before (covered); a line shorter than doubleMargin is gen-2.ts's;
//   single element / many: one replace, one then many;
//   equal and duplicate elements: equal heights before and after are the cases' point (gen-2.ts holds unequal ones);
//   adjacent, overlapping, nested: adjacent replaces (small, parts, covered); overlapping and nested: not exercised
//     (which lines are kept turns on the new nodes, not on how they came to be);
//   boundaries: a replace from the line's start to its end; pieces of 19, one below the minimum of 20;
//   consumer and extreme values: none passed by a consumer (a fold's replace is inline, mirrors/cm6/language/src/fold.ts);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral (lengths are the only thing read of the text;
//     gen-2.ts holds the separators);
//   100 times the typical size: a line of 5130 units;
//   dimensions of the package: wrapping off (under wrapping a line is considered from 20000 code units on, above a
//     thousand pieces of 19: not exercised); replaced ranges; right to left: not exercised (no line gaps without
//     wrapping, B2).
import {fixtureWriter} from "@harness/lib"
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join} from "node:path"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
  .filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk === "heights").map(r => [r.id, r.item_id]))
const FIRST_ID = 938
const COUNT = 8
const LINE = 22.390625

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
const block = (key: string, from: number, to: number, px: number) => ({op: "deco.range", from, to,
  of: {op: "deco.replace", block: true, widget: {op: "widget", key, estimatedHeight: px, block: true}}})
const measure = (p: P, view: V) => { p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16}) }

function snap(p: P, view: V, log: V, count = false) {
  const blocks = p.s("view.viewportLineBlocks", {view})
  return {viewport: p.s("view.viewport", {view}), visible: p.s("copy", {of: {op: "view.visibleRanges", view}}),
    gaps: p.s("copy", {of: {op: "vs.lineGaps", view}}),
    ...(count ? {pieces: p.s("count", {of: {op: "block.type", of: {op: "item", of: blocks, index: 0}}})}
      : {first: p.s("block.info", {of: {op: "item", of: blocks, index: 0}})}),
    lines: p.s("count", {of: blocks}),
    atTop: p.s("block.info", {of: {op: "map.blockAt", of: {op: "vs.heightMap", view}, height: 1, oracle: {op: "vs.oracle", view}, top: 0, offset: 0}}),
    contentHeight: p.s("view.get", {view, member: "contentHeight"}), updates: p.s("log.take", {of: log})}
}

type Case = {name: string, behaviors: string[], units?: Record<string, number>,
             /** The rebuilt first block has hundreds of children: they are counted. */
             pieces?: boolean,
             /** The ranges of the first line's decorations before and after, for its length in code units. */
             before: (len: number, v: string) => any[], after: (len: number, v: string) => any[]}
const cases: Case[] = []
const add = (c: Case) => cases.push(c)
const GAPS = "view.ViewState.ensureLineGaps.B8", LINES = "view.ViewState.update.B4", API = "view.EditorView.viewportLineBlocks.B1"

/** Pieces of 19 code units (18 in astral, where 19 would split a character), 1 px each. */
const pieces = (len: number, v: string) => {
  const step = v == "astral" ? 18 : 19, out: any[] = []
  for (let from = 0; from < len; from += step) out.push(block("s" + out.length, from, Math.min(len, from + step), 1))
  return out
}
/** Two block replaces over the line's first two hundreds of units; the rest is text. */
const parts = (_len: number, v: string) => { const u = 100 * UNIT[v].length; return [block("p", 0, u, 30), block("q", u, 2 * u, 30)] }
add({name: "s5b.small", behaviors: [GAPS, LINES], units: {ascii: 5130, astral: 2565}, pieces: true,
  before: (len, v) => [block("a", 0, len, pieces(len, v).length)], after: pieces})
add({name: "s5b.parts", behaviors: [GAPS, LINES, API], before: len => [block("a", 0, len, 60 + LINE)], after: parts})
add({name: "s5b.covered", behaviors: [GAPS, LINES, API], before: () => [],
  after: (len, v) => { const u = 100 * UNIT[v].length; return [block("p", 0, u, 8), block("q", u, 2 * u, 8), block("r", 2 * u, len, LINE - 16)] }})
add({name: "s5b.swapped", behaviors: [LINES, API], before: len => [block("a", 0, len, 60)], after: len => [block("b", 0, len, 60)]})

function build(c: Case, v: string) {
  const p = new P(), units = c.units?.[v] ?? 5130, len = units * UNIT[v].length
  const log = p.s("list", {of: []})
  const text = p.s("concat", {of: [{op: "repeat", text: UNIT[v], count: units}, "\n" + UNIT[v].repeat(10)]})
  const swapped = c.name == "s5b.swapped"
  const config = (ranges: any[]) => [{op: "ext.height", px: 300},
    {op: "ext.updateLog", log}, ...(ranges.length ? [{op: "ext.decorations", set: {op: "deco.set", of: ranges}}] : [])]
  // in s5b.swapped the two widgets are variables, for `kept` to compare with
  const hold = (ranges: any[]): V[] => swapped ? ranges.map(r => { const w = p.s("widget", {key: r.of.widget.key, estimatedHeight: r.of.widget.estimatedHeight, block: true}); r.of.widget = w; return w }) : []
  const before = c.before(len, v), after = c.after(len, v), [a] = hold(before), [b] = hold(after)
  const kept = () => {
    const w = p.s("block.widget", {of: {op: "item", of: {op: "view.viewportLineBlocks", view}, index: 0}})
    return {first: p.s("same", {a: w, b: a}), second: p.s("same", {a: w, b})}
  }
  const view = p.s("view.new", {doc: text, extensions: config(before), mount: true})
  p.d("clock.advance", {ms: 50})
  measure(p, view)
  const out: any = {before: snap(p, view, log)}
  p.d("view.dispatch", {view, effects: [{op: "effect.reconfigureAll", ext: {op: "list", of: config(after)}}]})
  out.after = snap(p, view, log)
  if (swapped) out.after.kept = kept()
  measure(p, view)
  out.measured = snap(p, view, log)
  if (swapped) out.measured.kept = kept()
  p.d("view.dispatch", {view, changes: {from: len + 1 + 10 * UNIT[v].length, insert: UNIT[v]}})
  out.edited = snap(p, view, log, c.pieces)
  if (swapped) out.edited.kept = kept()
  return {case: c.name, variant: v, steps: p.steps, out}
}

async function main() {
  const built = cases.flatMap(c => AA.map(v => ({behaviors: c.behaviors, input: build(c, v)})))
  for (const f of built) for (const id of f.behaviors) if (!ITEM.has(id)) throw new Error(`${f.input.case}: no behavior ${id}`)
  if (built.length != COUNT) throw new Error(`gen-s5-2: ${built.length} fixtures, COUNT says ${COUNT}`)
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
      write(ITEM.get(f.behaviors[0])!, f.behaviors, input, b.run(input), `F${String(FIRST_ID + n).padStart(4, "0")}`)
    })
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
