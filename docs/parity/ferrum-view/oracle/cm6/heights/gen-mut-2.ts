// S4 survivor generator of chunk `heights` (ferrum-view), part 2 (docs/parity/ferrum-view/cards/spec-auditor.md "heights
// part 2, survivors: heightmap.ts from HeightMapBranch.forEachLine to NodeBuilder.enterLine"): the fixtures the survivor
// run wrote so that a fixture tells apart the forced outcomes of docs/parity/ferrum-view/raw/heights-mutants.jsonl that
// it settles as cases (rows 223, 233, 276, 278, 280, 282, 284, 286, 288, 329), and one fixture the run cites for the
// corrected text of view.NodeBuilder.enterLine.B1. It appends to docs/parity/ferrum-view/fixtures/heights.jsonl after
// gen-mut.ts's F0521 (fixtureWriter(path, false), ids from F0522); oracle/cm6/order.json runs it after gen-mut.ts. Run
// from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-mut-2.ts
// (DRY=1 prints each case's output instead of writing it; ONLY=<case prefix> limits a dry run.) Each fixture is a
// program of interp.ts (its header documents every op), built here as data and run in the page of
// tools/cm6/browser.ts (linux), each program in a fresh document and realm. No view is mounted: every height is an
// oracle estimate or a number the program passes as a measurement. Case names start with "mut2.". No expected value is
// written here.
//
// Variants (descriptive key `variant`): ascii and astral, as gen-mut.ts: a case's lines are written with "x"; in astral
// a line's last "x" is U+1D400 (two code units), so the lengths are the same and every position a program passes is
// computed from the document built (`starts`), never inside the pair (checked).
//
// Seed: none: every case is fixed (no draw from rng).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an exhausted measurement (heights []) (mut2.updateHeight.exhausted), an empty line between two
//     decorated lines (mut2.enterLine.emptyLine);
//   single element / many: a branch of two lines and one of four (mut2.updateHeight.*), three point decorations at one
//     position (mut2.point.zeroLengthInLine);
//   equal and duplicate elements: two lines re-estimated by the same sub-Epsilon amount;
//   adjacent, overlapping, nested: a block widget after a line's end (a map line over two leaves, mut2.forEachLine.noBreak),
//     a block widget, an inline widget and an inlineOrder block widget at one position;
//   boundaries: from at the first position after the line spanning a branch's boundary, from five characters into the
//     first line of a gap, a lineHeight changed by 0.0006 (each line's change below Epsilon 1e-3, two lines' above it),
//     measured heights 0.0004 below the stored ones, a measurement starting past the map's end (D1: accepted as cm6
//     accepts it), inline estimatedHeight 3 (below relevantWidgetHeight 5);
//   consumer and extreme values: none beyond the boundaries (no consumer passes these internal values);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral (the decisions read lengths and positions, not
//     line breaks: gen-1.ts holds the other classes);
//   100 times the typical size: not exercised (every decision here reads one branch or one line).
import {fixtureWriter} from "@harness/lib"
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join} from "node:path"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
  .filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk === "heights").map(r => [r.id, r.item_id]))
const FIRST_ID = 522

type V = {$: string}
class P {
  steps: any[] = []
  private i = 0
  s(op: string, args: any = {}): V { const as = "v" + this.i++; this.steps.push({op, ...args, as}); return {$: as} }
}

const AA = ["ascii", "astral"]
/** A line of n code units ("x" repeated), whose last "x" is U+1D400 in astral (n >= 2 there: n units, one pair). */
function lineText(n: number, v: string): string {
  if (v == "astral" && n >= 2) return "x".repeat(n - 2) + "\u{1D400}"
  return "x".repeat(n)
}
const doc = (p: P, lens: number[], v: string): V => p.s("text.of", {lines: lens.map(n => lineText(n, v))})
const starts = (lens: number[]) => { const out: number[] = []; let s = 0; for (const n of lens) { out.push(s); s += n + 1 } return out }
const total = (lens: number[]) => lens.reduce((a, b) => a + b, 0) + lens.length - 1
/** The positions inside a surrogate pair of the astral document of `lens`. */
function inside(lens: number[]): Set<number> {
  const out = new Set<number>()
  starts(lens).forEach((s, i) => { if (lens[i] >= 2) out.add(s + lens[i] - 1) })
  return out
}
const POS_KEYS = ["from", "to", "fromA", "toA", "fromB", "toB", "offset"]
function checkPositions(name: string, steps: any, bad: Set<number>) {
  const walk = (x: any) => {
    if (Array.isArray(x)) { x.forEach(walk); return }
    if (!x || typeof x != "object") return
    for (const k of Object.keys(x)) {
      const v = x[k]
      const isPos = POS_KEYS.includes(k) || (k == "value" && x.op == "map.lineAt" && x.type != "ByHeight")
      if (isPos && typeof v == "number" && bad.has(v)) throw new Error(`${name}: position ${v} inside a surrogate pair`)
      walk(v)
    }
  }
  walk(steps)
}

const oracle = (p: P, d: V, wrap = false): V => p.s("oracle.setDoc", {of: p.s("oracle.new", {lineWrapping: wrap}), doc: d})
const decoSet = (p: P, ranges: V[]): V => p.s("deco.set", {of: ranges, sort: true})
const fullChange = (p: P, d: V): V =>
  p.s("list", {of: [p.s("changedRange", {fromA: 0, toA: 0, fromB: 0, toB: p.s("text.length", {of: d})})]})
const build = (p: P, d: V, or: V, set: V): V =>
  p.s("map.applyChanges", {of: p.s("map.empty"), decorations: [set], oldDoc: p.s("text.empty"), oracle: or, changes: fullChange(p, d)})
const q = (op: string, a: any) => ({op, ...a})
const lineAt = (p: P, m: V, or: V, value: number, type = "ByPos") =>
  p.s("block.info", {of: q("map.lineAt", {of: m, value, type, oracle: or, top: 0, offset: 0})})
const blockAt = (p: P, m: V, or: V, height: number) =>
  p.s("block.info", {of: q("map.blockAt", {of: m, height, oracle: or, top: 0, offset: 0})})
const snap = (p: P, m: V) => ({s: p.s("map.toString", {of: m}), i: p.s("map.info", {of: m}), t: p.s("map.tree", {of: m})})
/** map.updateHeight under capture: the map.tree of the map it returns ({ok} or {error}), then heightChangeFlag. */
function update(p: P, m: V, or: V, args: any) {
  p.s("flag.clear")
  const r = p.s("capture", {do: q("map.tree", {of: q("map.updateHeight", {of: m, oracle: or, offset: 0, ...args})})})
  const flag = p.s("flag.get")
  return {r, flag}
}

type Case = {name: string, variants?: string[], lens?: number[], behaviors: string[], run: (p: P, v: string) => any}
const cases: Case[] = []
const add = (c: Case) => cases.push(c)
const pre = (xs: string[]) => xs.map(x => "view." + x)

const lineDecos = (p: P, lens: number[]) => starts(lens).map(s => p.s("deco.range", {of: p.s("deco.replace"), from: s + 1, to: s + 2}))
const lines = (p: P, m: V, or: V, from: number, to: number) => p.s("let", {value: q("map", {over: q("map.forEachLine", {of: m,
  from, to, oracle: or, top: 0, offset: 0}), as: "b", do: q("block.info", {of: {$: "b"}})})})

// ===== HeightMapBranch.forEachLine on a branch with a line break (row 223, `F` at heightmap.ts:520): the right child
// gets `from` as given. Under wrapping a gap of three 40-character lines (84 px: perLine 14, perChar 42/118) follows a
// decorated first line; from five characters into the gap's first line, HeightMapGap.forEachLine tops that line from
// `from` (heightmap.ts:411-415), where the boundary line lineAt(rightOffset) would give would start at the gap's top.
add({name: "mut2.forEachLine.breakGapMidLine", lens: [3, 40, 40, 40], behaviors: ["HeightMapBranch.forEachLine.B1",
  "HeightMapGap.forEachLine.B1"], run: (p, v) => {
  const lens = [3, 40, 40, 40], st = starts(lens)
  const d = doc(p, lens, v), or = oracle(p, d, true)
  const w = p.s("widget", {key: "w", estimatedHeight: 20})
  const m = build(p, d, or, decoSet(p, [p.s("deco.range", {of: p.s("deco.widget", {widget: w}), from: st[0] + 1})]))
  return {map: snap(p, m), mid: lines(p, m, or, st[1] + 5, total(lens)), start: lines(p, m, or, st[1], total(lens))}
}})

// ===== HeightMapBranch.forEachLine on a branch without a line break (row 233, `R` at the `&&` of heightmap.ts:526):
// the line spanning the boundary is reported only when it ends at or after `from`. A block widget after the second
// line's end makes the root a branch without a break (gap(3) line(3) | block(0) gap(3)); from the third line's start
// only the third line is reported.
add({name: "mut2.forEachLine.noBreakAfterMid", lens: [3, 3, 3], behaviors: ["HeightMapBranch.forEachLine.B2"], run: (p, v) => {
  const lens = [3, 3, 3], st = starts(lens)
  const d = doc(p, lens, v), or = oracle(p, d)
  const w = p.s("widget", {key: "b", estimatedHeight: 10, block: true})
  const m = build(p, d, or, decoSet(p, [p.s("deco.range", {of: p.s("deco.widget", {widget: w, block: true, side: 1}), from: st[1] + 3})]))
  return {map: snap(p, m), after: lines(p, m, or, st[2], total(lens)), all: lines(p, m, or, 0, total(lens))}
}})

// ===== HeightMapBranch.updateHeight without a measurement reaching either child (rows 276, 282, 288: `T` at
// heightmap.ts:584, :588, :592; rows 278, 284: `L` at the outer `&&` of :584, :588; rows 280, 286: `L` at the inner `&&`
// of :584, :588): the branch stores the sum of its children's heights by assignment (:593), with no flag, where
// balanced() would store it through setHeight (:575), which sets heightChangeFlag when it moves by more than 1e-3.
// Lines of 4 with an inline replace over their second character are text lines (14 px); the oracle's lineHeight then
// becomes 14.0006 and a forced update re-estimates each line by 0.0006 (no flag, :176), the branch by 0.0012.
function textMap(p: P, v: string, lens: number[]) {
  const d = doc(p, lens, v), or = oracle(p, d)
  const m = build(p, d, or, decoSet(p, lineDecos(p, lens)))
  const before = snap(p, m)
  p.s("oracle.set", {of: or, field: "lineHeight", value: 14.0006})
  return {d, or, m, before}
}
add({name: "mut2.updateHeight.noMeasure", lens: [4, 4], behaviors: ["HeightMapBranch.updateHeight.B2", "HeightMap.setHeight.B2"],
  run: (p, v) => {
  const {or, m, before} = textMap(p, v, [4, 4])
  const u = update(p, m, or, {force: true})
  return {before, ...u, after: snap(p, m)}
}})
add({name: "mut2.updateHeight.exhausted", lens: [4, 4], behaviors: ["HeightMapBranch.updateHeight.B2", "HeightMap.setHeight.B2"],
  run: (p, v) => {
  const {or, m, before} = textMap(p, v, [4, 4])
  const meas = p.s("measured.new", {from: 0, heights: []})
  const u = update(p, m, or, {force: true, measured: meas})
  return {before, ...u, after: snap(p, m), index: p.s("measured.index", {of: meas})}
}})
// four lines: (line line) | (line line); measured from the third line with 13.9996 twice (each 0.0004 below 14): the
// right half is measured (its total moves 0.0008, the root's 0.0004: no flag), the left half is not reached.
add({name: "mut2.updateHeight.leftUnreached", lens: [4, 4, 4, 4], behaviors: ["HeightMapBranch.updateHeight.B1",
  "HeightMapBranch.updateHeight.B2", "HeightMap.setHeight.B2"], run: (p, v) => {
  const lens = [4, 4, 4, 4], st = starts(lens)
  const {or, m, before} = textMap(p, v, lens)
  const meas = p.s("measured.new", {from: st[2], heights: [13.9996, 13.9996]})
  const u = update(p, m, or, {force: true, measured: meas})
  return {before, ...u, after: snap(p, m), index: p.s("measured.index", {of: meas})}
}})
// a measurement starting one position past the map's end reaches neither child
add({name: "mut2.updateHeight.pastEnd", lens: [4, 4], behaviors: ["HeightMapBranch.updateHeight.B2", "HeightMap.setHeight.B2"],
  run: (p, v) => {
  const lens = [4, 4]
  const {or, m, before} = textMap(p, v, lens)
  const meas = p.s("measured.new", {from: total(lens) + 1, heights: [14]})
  const u = update(p, m, or, {force: true, measured: meas})
  return {before, ...u, after: snap(p, m), index: p.s("measured.index", {of: meas})}
}})

// ===== NodeBuilder.point with a zero-length decoration that is not height-relevant (row 329, `T` at heightmap.ts:654):
// it adds no node, also inside a line the builder has entered. At the first line's start: a block widget before (side
// -1), an inline widget of estimatedHeight 3 (side -1) and a block widget with inlineOrder (side 0), sorted in that order
// (decoration.ts:239-242); the two blocks are adjacent, where span(from, from) would push an empty text line between
// them (heightmap.ts:631-632).
add({name: "mut2.point.zeroLengthInLine", lens: [3, 3], behaviors: ["NodeBuilder.point.B1", "NodeBuilder.addBlock.B1"], run: (p, v) => {
  const lens = [3, 3]
  const d = doc(p, lens, v), or = oracle(p, d)
  const b1 = p.s("widget", {key: "b1", estimatedHeight: 10, block: true})
  const i = p.s("widget", {key: "i", estimatedHeight: 3})
  const b2 = p.s("widget", {key: "b2", estimatedHeight: 12, block: true})
  const set = decoSet(p, [
    p.s("deco.range", {of: p.s("deco.widget", {widget: b1, block: true, side: -1}), from: 0}),
    p.s("deco.range", {of: p.s("deco.widget", {widget: i, side: -1}), from: 0}),
    p.s("deco.range", {of: p.s("deco.widget", {widget: b2, block: true, inlineOrder: true}), from: 0})])
  const m = build(p, d, or, set)
  return {map: snap(p, m), line0: lineAt(p, m, or, 0)}
}})

// ===== NodeBuilder.enterLine after an empty line (view.NodeBuilder.enterLine.B1's corrected text; rows 340 and 343 are
// equivalent): the line written before ends with a line break, so writtenTo == from - 1 still gives gap(0) before the
// next decorated line.
add({name: "mut2.enterLine.emptyLine", lens: [3, 0, 3], behaviors: ["NodeBuilder.enterLine.B1", "NodeBuilder.blankContent.B1"], run: (p, v) => {
  const lens = [3, 0, 3], st = starts(lens)
  const d = doc(p, lens, v), or = oracle(p, d)
  const w = p.s("widget", {key: "w", estimatedHeight: 20})
  const set = decoSet(p, [p.s("deco.range", {of: p.s("deco.widget", {widget: w}), from: st[0] + 3}),
    p.s("deco.range", {of: p.s("deco.widget", {widget: w}), from: st[2]})])
  const m = build(p, d, or, set)
  return {map: snap(p, m)}
}})

// --- run (a .ts file under tsx is CommonJS: no top-level await)
async function main() {
  const built: {item: string, behaviors: string[], input: any}[] = [], errors: string[] = []
  for (const c of cases) {
    for (const v of c.variants ?? AA) {
      const p = new P()
      const out = c.run(p, v)
      if (v == "astral" && c.lens) try { checkPositions(c.name, p.steps, inside(c.lens)) } catch (e: any) { errors.push(e.message) }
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
    const write = fixtureWriter(join(BASE, "fixtures", "heights.jsonl"), false)
    built.forEach((f, n) => {
      const input = {engine, ...f.input}
      write(f.item, f.behaviors, input, b.run(input), `F${String(FIRST_ID + n).padStart(4, "0")}`)
    })
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
