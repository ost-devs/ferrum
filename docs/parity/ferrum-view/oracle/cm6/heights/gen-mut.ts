// S4 survivor generator of chunk `heights` (ferrum-view), part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "heights
// part 1, survivors: heightmap.ts from HeightMap.outdated to HeightMapBranch.lineAt"): the fixtures the survivor run
// wrote so that a fixture tells apart the forced outcomes of docs/parity/ferrum-view/raw/heights-mutants.jsonl that it
// settles as cases (rows 43, 100, 102, 122, 136, 138, 143, 165, 194). It appends to
// docs/parity/ferrum-view/fixtures/heights.jsonl after gen-fix.ts's F0504 (fixtureWriter(path, false), ids from F0505);
// oracle/cm6/order.json runs it after gen-fix.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-mut.ts
// (DRY=1 prints each case's output instead of writing it; ONLY=<case prefix> limits a dry run.) Each fixture is a
// program of interp.ts (its header documents every op), built here as data and run in the page of
// tools/cm6/browser.ts (linux), each program in a fresh document and realm. No view is mounted: every height is an
// oracle estimate or a number the program passes as a measurement. Case names start with "mut.". No expected value is
// written here.
//
// Variants (descriptive key `variant`): ascii and astral. A case's lines are written with "x" (ascii); in astral a
// line's last "x" is U+1D400 (two code units), so the lengths differ and every position a program passes is computed
// from the document built (`starts`), never inside the pair (checked). mut.setHeight.negZero holds the empty map of
// HeightMap.empty() over no text (variant "empty"): every position it passes or reads is 0.
//
// Seed: none: every case is fixed (no draw from rng).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty measured heights list (mut.measured.exhausted.*), an empty first line
//     (mut.gap.metrics.wrapShortLines), the empty map (mut.setHeight.negZero);
//   single element / many: a map that is one leaf (a block, a text line, a gap: mut.measured.*), ten lines in a gap
//     (mut.gap.blockAt.wrapBelowLineHeight);
//   equal and duplicate elements: a measured height equal to the stored one except for its sign (-0 against 0);
//   adjacent, overlapping, nested: a measurement starting inside a block replace (mut.measured.fromInside.block);
//   boundaries: a gap whose length is its line count + 1 (the divisor of heightmap.ts:372 is 0), a query height just
//     below the oracle's lineHeight (13 < 14), a lineHeight changed by the oracle after the estimate (14 to 10 and 20);
//   consumer and extreme values: -0 as a measured height;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral (the line breaks do not reach these
//     decisions: heightForGap and the gap's metrics read line numbers and lengths, gen-1.ts holds the other classes);
//   100 times the typical size: not exercised (every decision here reads one leaf).
import {fixtureWriter} from "@harness/lib"
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join} from "node:path"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
  .filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk === "heights").map(r => [r.id, r.item_id]))
const FIRST_ID = 505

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

// ===== HeightMap.setHeight (row 43, `T` at heightmap.ts:175): a measured height equal to the stored one except for
// its sign. The empty map (a text line of height 0) measured [-0]: `0 != -0` is false, so setHeight stores nothing and
// the line keeps +0; storing the measured value would give -0.
add({name: "mut.setHeight.negZero", variants: ["empty"], behaviors: ["HeightMap.setHeight.B1", "HeightMapBlock.setMeasuredHeight.B1",
  "HeightMapText.updateHeight.B1"], run: p => {
  const d = p.s("text.empty"), or = oracle(p, d)
  const m0 = p.s("map.empty")
  const meas = p.s("measured.new", {from: 0, heights: [-0]})
  const u = update(p, m0, or, {force: false, measured: meas})
  return {...u, index: p.s("measured.index", {of: meas}), info: p.s("map.info", {of: m0}), line: lineAt(p, m0, or, 0)}
}})

// ===== Leaf roots measured without an entry left (rows 100, 122, 165: `L` at the last `&&` of heightmap.ts:301, :339,
// :449) and from inside a block (row 102: `L` at the first `&&` of :301). A map that is one leaf gets the MeasuredHeights
// itself: HeightMapBranch.updateHeight passes it on only while entries remain (:584, :588), so a leaf below a branch
// never sees an exhausted one. The document is one block replace with a widget (a block root), one line with an inline
// replace (a text root; 12 characters, so that HeightMapText.replace re-estimates it, :326-327, rather than carrying
// over the empty map's height 0) or three plain lines (a gap root, measured from its second line's start: the line
// before measured.from is a gap of its own in the materializing arm, :455, so that arm would give two gaps).
function blockRoot(p: P, v: string, lens: number[]) {
  const d = doc(p, lens, v), or = oracle(p, d)
  const w = p.s("widget", {key: "b", estimatedHeight: 30, block: true})
  const set = decoSet(p, [p.s("deco.range", {of: p.s("deco.replace", {widget: w, block: true}), from: 0, to: total(lens)})])
  return {d, or, m: build(p, d, or, set)}
}
add({name: "mut.measured.exhausted.block", lens: [5], behaviors: ["HeightMapBlock.updateHeight.B1"], run: (p, v) => {
  const {or, m} = blockRoot(p, v, [5])
  const before = snap(p, m)
  const meas = p.s("measured.new", {from: 0, heights: []})
  const u = update(p, m, or, {force: false, measured: meas})
  return {before, ...u, after: snap(p, m), index: p.s("measured.index", {of: meas})}
}})
add({name: "mut.measured.fromInside.block", lens: [5], behaviors: ["HeightMapBlock.updateHeight.B1"], run: (p, v) => {
  const {or, m} = blockRoot(p, v, [5])
  const before = snap(p, m)
  const meas = p.s("measured.new", {from: 2, heights: [50]})
  const u = update(p, m, or, {force: false, measured: meas})
  return {before, ...u, after: snap(p, m), index: p.s("measured.index", {of: meas})}
}})
add({name: "mut.measured.exhausted.text", lens: [12], behaviors: ["HeightMapText.updateHeight.B1", "HeightMapText.updateHeight.B3"], run: (p, v) => {
  const d = doc(p, [12], v), or = oracle(p, d)
  const m = build(p, d, or, decoSet(p, [p.s("deco.range", {of: p.s("deco.replace"), from: 1, to: 3})]))
  const before = snap(p, m)
  const meas = p.s("measured.new", {from: 0, heights: []})
  const u = update(p, m, or, {force: false, measured: meas})
  return {before, ...u, after: snap(p, m), index: p.s("measured.index", {of: meas})}
}})
add({name: "mut.measured.exhausted.gap", lens: [3, 4, 2], behaviors: ["HeightMapGap.updateHeight.B1", "HeightMapGap.updateHeight.B3"], run: (p, v) => {
  const lens = [3, 4, 2], st = starts(lens)
  const d = doc(p, lens, v), or = oracle(p, d)
  const m = build(p, d, or, decoSet(p, []))
  const before = snap(p, m)
  const meas = p.s("measured.new", {from: st[1], heights: []})
  const u = update(p, m, or, {force: false, measured: meas})
  return {before, ...u, after: snap(p, m), index: p.s("measured.index", {of: meas})}
}})

// ===== HeightMapGap.heightMetrics without wrapping (row 136, `T` at heightmap.ts:368): a gap estimated at the oracle's
// lineHeight 14 keeps its height when the oracle's lineHeight becomes 10 (as the view keeps its map when a measure moves
// lineHeight by 0.3 px or less: HeightOracle.refresh returns false, heightmap.ts:57, viewstate.ts:337-338, :353-355);
// its lines keep height / lines = 14, perChar 0. The wrapping arm would share min(height, 10 * lines) per line and the
// rest per character.
add({name: "mut.gap.metrics.staleLineHeight", lens: [4, 6, 3, 5, 2], behaviors: ["HeightMapGap.heightMetrics.B1", "HeightMapGap.lineAt.B3",
  "HeightMapGap.blockAt.B2", "HeightMapGap.forEachLine.B1"], run: (p, v) => {
  const lens = [4, 6, 3, 5, 2], st = starts(lens)
  const d = doc(p, lens, v), or = oracle(p, d)
  const m = build(p, d, or, decoSet(p, []))
  const before = snap(p, m)
  p.s("oracle.set", {of: or, field: "lineHeight", value: 10})
  return {before, line3: lineAt(p, m, or, st[3]), line4: lineAt(p, m, or, st[4]), at45: blockAt(p, m, or, 45),
    lines: p.s("let", {value: q("map", {over: q("map.forEachLine", {of: m, from: 0, to: total(lens), oracle: or, top: 0, offset: 0}),
      as: "b", do: q("block.info", {of: {$: "b"}})})})}
}})

// ===== HeightMapGap.heightMetrics under wrapping (row 138, `T` at heightmap.ts:371): a gap of two lines whose length
// is 3 (lines + 1): perChar stays 0, where the per-character division would divide 0 by 0.
add({name: "mut.gap.metrics.wrapShortLines", lens: [0, 2], behaviors: ["HeightMapGap.heightMetrics.B2", "HeightMapGap.lineAt.B3"], run: (p, v) => {
  const lens = [0, 2], st = starts(lens)
  const d = doc(p, lens, v), or = oracle(p, d, true)
  const m = build(p, d, or, decoSet(p, []))
  return {map: snap(p, m), line0: lineAt(p, m, or, st[0]), line1: lineAt(p, m, or, st[1]), at20: blockAt(p, m, or, 20)}
}})

// ===== HeightMapGap.blockAt under wrapping (row 143, `F` at heightmap.ts:382): a query height below the oracle's
// lineHeight (13 < 14) guesses the gap's first position, whatever (height - top) / gapHeight would round to; ten short
// lines, so that the ratio's guess falls in the second line.
add({name: "mut.gap.blockAt.wrapBelowLineHeight", lens: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2], behaviors: ["HeightMapGap.blockAt.B1"], run: (p, v) => {
  const lens = [2, 2, 2, 2, 2, 2, 2, 2, 2, 2]
  const d = doc(p, lens, v), or = oracle(p, d, true)
  const m = build(p, d, or, decoSet(p, []))
  return {map: snap(p, m), at13: blockAt(p, m, or, 13), at14: blockAt(p, m, or, 14), at0: blockAt(p, m, or, 0)}
}})

// ===== HeightMapGap.updateHeight forced (row 194, `R` at the `||` of heightmap.ts:477): a gap that is not outdated,
// updated with force after the oracle's lineHeight became 20, takes heightForGap again.
add({name: "mut.gap.force.notOutdated", lens: [3, 4, 2], behaviors: ["HeightMapGap.updateHeight.B3"], run: (p, v) => {
  const d = doc(p, [3, 4, 2], v), or = oracle(p, d)
  const m = build(p, d, or, decoSet(p, []))
  const before = snap(p, m)
  p.s("oracle.set", {of: or, field: "lineHeight", value: 20})
  const noForce = update(p, m, or, {force: false})
  const mid = p.s("map.info", {of: m})
  const force = update(p, m, or, {force: true})
  return {before, noForce, mid, force, after: snap(p, m)}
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
