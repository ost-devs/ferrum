// S4 item 4 generator of chunk `heights` (ferrum-view) (docs/parity/ferrum-view/cards/spec-auditor.md "heights, item
// 4"): the fixtures the item 4 fix run wrote for the mismatches of S4 item 3 (raw/verify-drawn-2.jsonl:44, :96, :97)
// whose cases no earlier fixture records. It appends to docs/parity/ferrum-view/fixtures/heights.jsonl after
// gen-s4-2.ts's F0496 (fixtureWriter(path, false), ids from F0497); oracle/cm6/order.json runs it after gen-s4-2.ts.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-fix.ts
// (DRY=1 prints each case's output instead of writing it.) Each fixture is a program of interp.ts (its header documents
// every op), built here as data and run in the page of tools/cm6/browser.ts (linux), each program in a fresh document
// and realm. No view is mounted: every height is the oracle's estimate or a number the program passes as a
// measurement. Case names start with "fix.". No expected value is written here.
//
// Cases:
//   fix.inline.oneLine: an inline point widget of estimatedHeight 4, unknown (-1) or 5 at 5 on a one-line document of
//     10 code units (the document view.NodeBuilder.point.B1's gap(10) holds on; F0031 to F0036 use two lines);
//   fix.replace.inlineWidget: Decoration.replace({widget}) over 2..5 of a one-line document of 10 code units, the
//     widget's estimatedHeight 3, -1 (unknown), -5, 0 or 30, or no widget, with the default oracle (lineHeight 14) and
//     with lineHeight 2 (below the stored value);
//   fix.estimatedHeight.reads: how many times the build reads estimatedHeight (a getter counting its calls,
//     interp.ts widget.counted) for an inline point widget of 20, of 4 without line breaks, of -1 with one line break,
//     a block widget of 20, and an inline replaced range of 3; then after a forced updateHeight;
//   fix.test14.lines: test-heightmap#14 (mirrors/cm6/view/test/test-heightmap.ts:152-160) with the heights of the lines
//     around the second measurement's ends.
//
// Variants (descriptive key `variant`), as gen-s4.ts: ascii, astral (a line of n >= 3 code units ends in U+1D400, the
// same UTF-16 lengths; every position here is before the pair: checked).
//
// Seed: none: every case is fixed (no draw from rng).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a replace decoration with no widget (estimatedHeight read as 0);
//   single element / many: one widget per map; 100 lines (fix.test14.lines);
//   equal and duplicate elements: none: one decoration per map, the case is one widget's value;
//   adjacent, overlapping, nested: none: the mismatches turn on one decoration's value;
//   boundaries: estimatedHeight 4 and 5 (relevantWidgetHeight), 0, -1 and -5 (negative), a stored value above the
//     oracle's lineHeight (2), the first and last line the measurement reaches (lines 6 and 95) and their neighbours;
//   consumer and extreme values: -1, WidgetType's default; 30 above the line height;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral (the values turn on lengths and widgets, not
//     on line breaks: no decoration here crosses a line break);
//   100 times the typical size: 100 lines (fix.test14.lines).
import {fixtureWriter} from "@harness/lib"
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join} from "node:path"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
  .filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk === "heights").map(r => [r.id, r.item_id]))
const FIRST_ID = 497

type V = {$: string}
class P {
  steps: any[] = []
  private i = 0
  s(op: string, args: any = {}): V { const as = "v" + this.i++; this.steps.push({op, ...args, as}); return {$: as} }
}

const AA = ["ascii", "astral"]
function lineText(n: number, v: string): string {
  if (n >= 3 && v == "astral") return "x".repeat(n - 2) + "\u{1D400}"
  return "x".repeat(n)
}
const doc = (p: P, lens: number[], v: string): V => p.s("text.of", {lines: lens.map(n => lineText(n, v))})
/** Positions inside a surrogate pair of the astral variant (the low half of each line's last pair). */
function inside(lens: number[]): Set<number> {
  const out = new Set<number>()
  let start = 0
  for (const n of lens) { if (n >= 3) out.add(start + n - 1); start += n + 1 }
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
const starts = (lens: number[]) => { const out: number[] = []; let s = 0; for (const n of lens) { out.push(s); s += n + 1 } return out }

const oracle = (p: P, d: V, wrap = false): V => p.s("oracle.setDoc", {of: p.s("oracle.new", {lineWrapping: wrap}), doc: d})
type W = {key?: string, h?: number, br?: number}
const widget = (p: P, w: W, block?: boolean): V =>
  p.s("widget", {key: w.key ?? "w", ...(w.h !== undefined ? {estimatedHeight: w.h} : {}),
                 ...(w.br !== undefined ? {lineBreaks: w.br} : {}), ...(block ? {block: true} : {})})
const decoSet = (p: P, ranges: V[]): V => p.s("deco.set", {of: ranges, sort: true})
const fullChange = (p: P, d: V): V =>
  p.s("list", {of: [p.s("changedRange", {fromA: 0, toA: 0, fromB: 0, toB: p.s("text.length", {of: d})})]})
const build = (p: P, d: V, or: V, set: V): V =>
  p.s("map.applyChanges", {of: p.s("map.empty"), decorations: [set], oldDoc: p.s("text.empty"), oracle: or, changes: fullChange(p, d)})
const q = (op: string, a: any) => ({op, ...a})
const lineAt = (p: P, m: V, or: V, value: number | V) =>
  p.s("block.info", {of: q("map.lineAt", {of: m, value, type: "ByPos", oracle: or, top: 0, offset: 0})})
const snap = (p: P, m: V) => ({s: p.s("map.toString", {of: m}), i: p.s("map.info", {of: m}), t: p.s("map.tree", {of: m})})

type Case = {name: string, variants: string[], lens: number[], test?: string, behaviors: string[], run: (p: P, v: string) => any}
const cases: Case[] = []
const add = (c: Case) => cases.push(c)
const pre = (xs: string[]) => xs.map(x => "view." + x)

// ===== An inline point widget on a one-line document (raw/verify-drawn-2.jsonl:96): below 5 and not height-relevant,
// NodeBuilder.point stores nothing and the line stays in a gap (heightmap.ts:644, :651); at 5 the line becomes a text
// line with widgetHeight 5. On the two-line document of F0031 to F0036 the gap is gap(14).
add({name: "fix.inline.oneLine", variants: AA, lens: [10], behaviors: ["NodeBuilder.point.B1", "WidgetType.estimatedHeight.B1"], run: (p, v) => {
  const out: any = {}
  for (const [k, w] of [["height4", {h: 4}], ["unknownHeight", {}], ["height5", {h: 5}]] as [string, W][]) {
    const d = doc(p, [10], v), or = oracle(p, d)
    const set = decoSet(p, [p.s("deco.range", {of: p.s("deco.widget", {widget: widget(p, w)}), from: 5})])
    const m = build(p, d, or, set)
    out[k] = {...snap(p, m), line0: lineAt(p, m, or, 0)}
  }
  return out
}})

// ===== An inline replaced range with a widget (raw/verify-drawn-2.jsonl:97): from < to takes NodeBuilder.point's
// first branch whatever heightRelevant says (heightmap.ts:644), a negative estimate becomes oracle.lineHeight (:647)
// and len > 0 stores the value through addLineDeco (:651). The line's height is max(widgetHeight, heightForLine)
// (:347): with lineHeight 2 a stored 3 shows in the height.
add({name: "fix.replace.inlineWidget", variants: AA, lens: [10], behaviors: ["NodeBuilder.point.B1", "WidgetType.estimatedHeight.B1",
  "NodeBuilder.addLineDeco.B1", "HeightMapText.updateHeight.B4", "HeightMapText.toString.B1"], run: (p, v) => {
  const out: any = {}
  for (const lineHeight of [14, 2]) {
    const r: any = {}
    for (const [k, w] of [["height3", {h: 3}], ["unknownHeight", {}], ["heightMinus5", {h: -5}], ["height0", {h: 0}], ["height30", {h: 30}],
                          ["noWidget", null]] as [string, W | null][]) {
      const d = doc(p, [10], v), or = oracle(p, d)
      if (lineHeight != 14) p.s("oracle.set", {of: or, field: "lineHeight", value: lineHeight})
      const deco = p.s("deco.replace", w ? {widget: widget(p, w)} : {})
      const m = build(p, d, or, decoSet(p, [p.s("deco.range", {of: deco, from: 2, to: 5})]))
      r[k] = {...snap(p, m), line0: lineAt(p, m, or, 0)}
    }
    out["lineHeight" + lineHeight] = r
  }
  return out
}})

// ===== How many times the build reads estimatedHeight (raw/verify-drawn-2.jsonl:97, mismatch 2): heightRelevant
// (decoration.ts:342-343) reads it for an inline point widget, then NodeBuilder.point (heightmap.ts:645) reads it
// again when the decoration is height-relevant; a block short-circuits heightRelevant; a non-empty range
// short-circuits `from < to || deco.heightRelevant` (heightmap.ts:644). A forced updateHeight reads nothing.
add({name: "fix.estimatedHeight.reads", variants: AA, lens: [10, 10], behaviors: ["WidgetType.estimatedHeight.B1", "NodeBuilder.point.B1",
  "HeightMapBlock.updateHeight.B1"], run: (p, v) => {
  const st = starts([10, 10])
  const out: any = {}
  const kinds: [string, any, (w: V) => V][] = [
    ["inlinePoint20", {estimatedHeight: 20}, w => p.s("deco.range", {of: p.s("deco.widget", {widget: w}), from: st[0] + 5})],
    ["inlinePoint4", {estimatedHeight: 4}, w => p.s("deco.range", {of: p.s("deco.widget", {widget: w}), from: st[0] + 5})],
    ["inlinePointMinus1Breaks1", {estimatedHeight: -1, lineBreaks: 1}, w => p.s("deco.range", {of: p.s("deco.widget", {widget: w}), from: st[0] + 5})],
    ["block20", {estimatedHeight: 20, block: true}, w => p.s("deco.range", {of: p.s("deco.widget", {widget: w, block: true}), from: st[0]})],
    ["inlineReplace3", {estimatedHeight: 3}, w => p.s("deco.range", {of: p.s("deco.replace", {widget: w}), from: st[0] + 2, to: st[0] + 5})],
  ]
  for (const [k, spec, range] of kinds) {
    const d = doc(p, [10, 10], v), or = oracle(p, d)
    const w = p.s("widget.counted", {key: k, ...spec})
    const created = p.s("widget.reads", {of: w})
    const set = decoSet(p, [range(w)])
    const afterSet = p.s("widget.reads", {of: w})
    const m = build(p, d, or, set)
    const afterBuild = p.s("widget.reads", {of: w})
    const m2 = p.s("map.updateHeight", {of: m, oracle: or, offset: 0, force: true})
    out[k] = {created, afterSet, afterBuild, afterForcedUpdate: p.s("widget.reads", {of: w}), s: p.s("map.toString", {of: m}),
      forced: p.s("map.toString", {of: m2}), height: p.s("map.info", {of: m2})}
  }
  return out
}})

// ===== test-heightmap#14 (raw/verify-drawn-2.jsonl:44): 100 lines measured 12, then 90 entries of 10 from the sixth
// line: lines 6 to 95 take them, lines 1 to 5 and 96 to 100 keep 12.
add({name: "fix.test14.lines", variants: AA, lens: new Array(100).fill(10), test: "test-heightmap#14", behaviors: ["HeightMapBranch.updateHeight.B1",
  "HeightMapText.updateHeight.B1", "MeasuredHeights.B1"], run: (p, v) => {
  const lens = new Array(100).fill(10), st = starts(lens)
  const d = doc(p, lens, v), or = oracle(p, d)
  const m0 = build(p, d, or, decoSet(p, []))
  const m1 = p.s("map.updateHeight", {of: m0, oracle: or, offset: 0, force: false, measured: p.s("measured.new", {from: 0, heights: new Array(100).fill(12)})})
  const i1 = p.s("map.info", {of: m1})
  const m2 = p.s("map.updateHeight", {of: m1, oracle: or, offset: 0, force: false, measured: p.s("measured.new", {from: st[5], heights: new Array(90).fill(10)})})
  const lines: any = {}
  for (const n of [1, 5, 6, 95, 96, 100]) lines["line" + n] = lineAt(p, m2, or, st[n - 1])
  return {i1, i2: p.s("map.info", {of: m2}), lines}
}})

// --- run (a .ts file under tsx is CommonJS: no top-level await)
async function main() {
  const built: {item: string, behaviors: string[], input: any}[] = [], errors: string[] = []
  for (const c of cases) {
    for (const v of c.variants) {
      const p = new P()
      const out = c.run(p, v)
      if (v == "astral") checkPositions(c.name, p.steps, inside(c.lens))
      const behaviors = pre(c.behaviors)
      for (const id of behaviors) if (!ITEM.has(id)) errors.push(`${c.name}: no behavior ${id}`)
      built.push({item: ITEM.get(behaviors[0])!, behaviors, input: {case: c.name, variant: v, ...(c.test ? {test: c.test} : {}), steps: p.steps, out}})
    }
  }
  if (errors.length) throw new Error(errors.join("\n"))
  const b = await openBrowser({crate: "ferrum-view", chunk: "heights"})
  const engine = await b.stamp("linux")
  if (process.env.DRY) {
    for (const f of built) console.log(f.input.case, f.input.variant, JSON.stringify(await b.run({engine, ...f.input})))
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
