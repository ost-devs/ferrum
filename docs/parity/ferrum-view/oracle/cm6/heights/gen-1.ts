// Generator of fixtures/heights.jsonl, part 1: heightmap.ts and the chunk's decoration.ts rows (BlockType,
// WidgetType.estimatedHeight and lineBreaks). Run from the repository root (tools/spec_check.py runs it, in the order
// of oracle/cm6/order.json):
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-1.ts
// It writes fixtures/heights.jsonl afresh; part 2's generator appends to it. Every input is a program of
// oracle/cm6/heights/interp.ts, built here as data and run in the browser runner (tools/cm6/browser.ts) through
// `b.run`: the recorded input is the one that ran. No expected value is written here.
//
// Cases. Hand-built cases (one function each below, named by `case`) follow the inputs of the (a) run's probe
// (oracle/cm6/heights/probe-heightmap-a.ts) and the cm6 tests of mirrors/cm6/view/test/test-heightmap.ts (`test`
// names the case they port); then a seeded random section.
// Variants (descriptive key `variant`): each case whose program holds a document runs once per text class it lists:
//   ascii     lines of "x"
//   astral    a line of n >= 3 code units ends in U+1D400 (two code units), the rest "x": the same UTF-16 lengths
//             as ascii, so every position the program passes is the same number, and none falls inside the pair
//             (checked below: `inside`)
//   cluster   a line of n >= 3 ends in "e" + U+0301 (a cluster of two code points)
//   u2028     a line of n >= 3 ends in U+2028 as a character of the line (no line separator configured)
//   u2028sep  the lines joined by U+2028 with EditorState.lineSeparator "\u2028" (text.doc)
//   crlf, cr  the lines joined by CRLF, by a lone CR, split by the editor's default separator (text.doc)
// Cases whose results are line lookups (heightForGap, the gap's queries, the builder's line entry) run all seven;
// the others run ascii and astral.
// Seed: 20261219 (rng of "@harness/lib", reseeded by ORACLE_SEED_SALT). Random count: RANDOM programs (40), each a
// document of 4 to 40 lines of 0 to 30 code units (ascii or astral), up to 6 decorations (inline widgets of estimated
// height -1, 0, 3, 5, 12 or 27, with 0 to 2 line breaks; block widgets before or after at line boundaries; inline
// replaces over any range; block replaces over whole lines; marks), one measurement from a line start (heights 8 to
// 30, a negative space-above entry in one of four), up to 3 changes (ChangeSet.of, inserts with line breaks), the
// decorations mapped, the map rebuilt by applyChanges and measured again.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty, single, many: the empty document (build.emptyDoc, deleteAll), one line (flag.oneLine, block cases), many
//     lines (balance.64, test #14, #15, large.3000).
//   equal and duplicate elements, the same object reused: the same decoration set as both sides
//     (relevant.same), eq widgets (relevant.eqWidget), two block widgets at one position (test #07, build.twoBlocks),
//     the same query twice (blockinfo.composite: distinct BlockInfo objects, the same children array).
//   adjacent, overlapping, nested: block widgets beside a block replace (test #08, build.block.replace.nonInclusive),
//     two changes on one line (applyChanges.twoChangesOneLine), replaces that join lines (test #11, build.replace.*);
//     unsorted input: Decoration.set sorts (sort true), random decorations are drawn unsorted.
//   boundaries: position 0, the document's end, line ends, a position past the end (pastEnd.*: the throw), heights
//     below 0 and past the bottom (1e9), the Epsilon edge (20 to 20.0005), the 0.3 refresh edge, length differences 9
//     and 10 (replace.text.keep9, reestimate10), estimatedHeight 4 and 5, gap overlap touching and crossing (hasGap).
//   consumer and extreme values: block widget sides -1, 0, 1, 2, -2, 10000 and 20000 (clamped), inlineOrder; the
//     line gaps' isBlockGap replace (viewstate.ts); merge's CollapseWidget estimatedHeight 27 and Spacer heights
//     (0, 3, 13.5); a fractional lineLength (viewstate.ts:341 passes contentWidth / charWidth); query heights 1e9.
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the variants above (BMP non-ASCII: U+2028 and U+0301).
//   one case 100 times the typical size: large.3000 (3000 lines, measured in a window, edited).
import {rng, fixtureWriter} from "@harness/lib"
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join} from "node:path"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
  .filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk === "heights").map(r => [r.id, r.item_id]))
const SEED = 20261219, RANDOM = 40

type V = {$: string}
class P {
  steps: any[] = []
  private i = 0
  s(op: string, args: any = {}): V { const as = "v" + this.i++; this.steps.push({op, ...args, as}); return {$: as} }
}

const ALL = ["ascii", "astral", "crlf", "cr", "u2028sep", "u2028", "cluster"]
const AA = ["ascii", "astral"]
function lineText(n: number, v: string): string {
  if (n >= 3 && v == "astral") return "x".repeat(n - 2) + "\u{1D400}"
  if (n >= 3 && v == "cluster") return "x".repeat(n - 2) + "e\u0301"
  if (n >= 3 && v == "u2028") return "x".repeat(n - 1) + "\u2028"
  return "x".repeat(n)
}
function doc(p: P, lens: number[], v: string): V {
  const lines = lens.map(n => lineText(n, v))
  if (v == "crlf") return p.s("text.doc", {text: lines.join("\r\n")})
  if (v == "cr") return p.s("text.doc", {text: lines.join("\r")})
  if (v == "u2028sep") return p.s("text.doc", {text: lines.join("\u2028"), lineSeparator: "\u2028"})
  return p.s("text.of", {lines})
}
/** The positions inside a surrogate pair of the astral form of a document of these line lengths. */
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

function oracle(p: P, d: V, wrap = false): V {
  return p.s("oracle.setDoc", {of: p.s("oracle.new", {lineWrapping: wrap}), doc: d})
}
type W = {key?: string, h?: number, br?: number}
type DS = {k: "w" | "r" | "m" | "l" | "gap", at: number, to?: number, side?: number, block?: boolean, inlineOrder?: boolean,
           inclusive?: boolean, inclusiveStart?: boolean, inclusiveEnd?: boolean, w?: W}
function widget(p: P, w: W, block?: boolean): V {
  return p.s("widget", {key: w.key ?? "w", ...(w.h !== undefined ? {estimatedHeight: w.h} : {}),
                        ...(w.br !== undefined ? {lineBreaks: w.br} : {}), ...(block ? {block: true} : {})})
}
const pick = (a: any, keys: string[]) => { const o: any = {}; for (const k of keys) if (a[k] !== undefined) o[k] = a[k]; return o }
function decoOf(p: P, d: DS): {deco: V, widget?: V} {
  const w = d.w ? widget(p, d.w, d.block) : undefined
  let deco: V
  if (d.k == "w") deco = p.s("deco.widget", {widget: w ?? widget(p, {}, d.block), ...pick(d, ["side", "block", "inlineOrder"])})
  else if (d.k == "r") deco = p.s("deco.replace", {...(w ? {widget: w} : {}), ...pick(d, ["block", "inclusive", "inclusiveStart", "inclusiveEnd"])})
  else if (d.k == "gap") deco = p.s("deco.blockGap", w ? {widget: w} : {})
  else if (d.k == "m") deco = p.s("deco.mark", {class: "m"})
  else deco = p.s("deco.line", {class: "l"})
  return {deco, widget: w}
}
function range(p: P, d: DS): V {
  const {deco} = decoOf(p, d)
  return p.s("deco.range", {of: deco, from: d.at, ...(d.to !== undefined ? {to: d.to} : {})})
}
const decoSet = (p: P, ds: DS[]): V => p.s("deco.set", {of: ds.map(d => range(p, d)), sort: true})
function fullChange(p: P, d: V): V {
  return p.s("list", {of: [p.s("changedRange", {fromA: 0, toA: 0, fromB: 0, toB: p.s("text.length", {of: d})})]})
}
/** The map of a document from the empty map, as test-heightmap.ts's mk. */
function build(p: P, d: V, or: V, ds: DS[] = []): V {
  const set = decoSet(p, ds)
  return p.s("map.applyChanges", {of: p.s("map.empty"), decorations: [set], oldDoc: p.s("text.empty"), oracle: or, changes: fullChange(p, d)})
}
const q = (op: string, a: any) => ({op, ...a})
const lineAt = (p: P, m: V, or: V, value: number | V, type = "ByPos") =>
  p.s("block.info", {of: q("map.lineAt", {of: m, value, type, oracle: or, top: 0, offset: 0})})
const blockAt = (p: P, m: V, or: V, height: number | V) =>
  p.s("block.info", {of: q("map.blockAt", {of: m, height, oracle: or, top: 0, offset: 0})})
const forEach = (p: P, m: V, or: V, from: number, to: number) =>
  p.s("let", {value: q("map", {over: q("map.forEachLine", {of: m, from, to, oracle: or, top: 0, offset: 0}), as: "b", do: q("block.info", {of: {$: "b"}})})})
const measured = (p: P, from: number | V, heights: number[], gaps?: {from: number, to: number}[]) =>
  p.s("measured.new", {from, heights, ...(gaps ? {gaps} : {})})
const update = (p: P, m: V, or: V, mh?: V, force = false) =>
  p.s("map.updateHeight", mh ? {of: m, oracle: or, offset: 0, force, measured: mh} : force ? {of: m, oracle: or, offset: 0, force} : {of: m, oracle: or})
const snap = (p: P, m: V, tree = true) => ({s: p.s("map.toString", {of: m}), i: p.s("map.info", {of: m}), ...(tree ? {t: p.s("map.tree", {of: m})} : {})})
const flagged = (p: P, f: () => V) => { p.s("flag.clear"); const r = f(); return {r, flag: p.s("flag.get")} }
const rep = (p: P, d: V, from: number, to: number, insert: string[]) => p.s("text.replace", {of: d, from, to, insert})
const cr = (p: P, fromA: number, toA: number, fromB: number, toB: number) => p.s("list", {of: [p.s("changedRange", {fromA, toA, fromB, toB})]})
const apply = (p: P, m: V, sets: V[], oldDoc: V, or: V, changes: V) => p.s("map.applyChanges", {of: m, decorations: sets, oldDoc, oracle: or, changes})

type Case = {name: string, variants?: string[], lens?: number[], test?: string, behaviors: string[], run: (p: P, v: string) => any}
const cases: Case[] = []
const add = (c: Case) => cases.push(c)
const pre = (xs: string[]) => xs.map(x => "view." + x)

// --- HeightOracle
add({name: "oracle.defaults", lens: [5, 10], behaviors: ["HeightOracle.B1", "HeightOracle.B2", "HeightOracle.setDoc.B1"], run: (p, v) => {
  const d = doc(p, [5, 10], v)
  const o0 = p.s("oracle.new", {lineWrapping: false}), ow = p.s("oracle.new", {lineWrapping: true})
  const before = p.s("oracle.fields", {of: o0}), docBefore = p.s("text.length", {of: p.s("oracle.doc", {of: o0})})
  const r = p.s("oracle.setDoc", {of: o0, doc: d})
  return {before, wrapped: p.s("oracle.fields", {of: ow}), docBefore, returnsItself: p.s("same", {a: r, b: o0}),
          docIsArg: p.s("same", {a: p.s("oracle.doc", {of: o0}), b: d}), after: p.s("oracle.fields", {of: o0})}
}})
add({name: "oracle.heightForLine", variants: ["none"], behaviors: ["HeightOracle.heightForLine.B1", "HeightOracle.heightForLine.B2"], run: p => {
  const n = p.s("oracle.new", {lineWrapping: false}), w = p.s("oracle.new", {lineWrapping: true})
  const hs = (o: V, ls: number[]) => ls.map(length => p.s("oracle.heightForLine", {of: o, length}))
  const out: any = {nowrap: hs(n, [0, 30, 1000]), wrap: hs(w, [0, 30, 31, 55, 56, 1000])}
  for (const [ll, ls] of [[5, [0, 5, 6, 7]], [3, [0, 3, 4, 5]], [0, [0, 1, 2]], [7.5, [0, 7, 8, 10, 11]], [50, [50, 51, 95, 96]]] as [number, number[]][]) {
    p.s("oracle.set", {of: w, field: "lineLength", value: ll}); out["lineLength" + String(ll).replace(".", "_")] = hs(w, ls)
  }
  p.s("oracle.set", {of: w, field: "lineHeight", value: 22.4}); out.lineHeight22_4 = hs(w, [10, 100])
  p.s("oracle.set", {of: n, field: "lineHeight", value: 22.4}); out.nowrapLineHeight22_4 = hs(n, [10, 100])
  return out
}})
add({name: "oracle.heightForGap", variants: ALL, lens: [100, 0, 5], behaviors: ["HeightOracle.heightForGap.B1", "HeightOracle.heightForGap.B2"], run: (p, v) => {
  const d = doc(p, [100, 0, 5], v)
  const n = oracle(p, d), w = oracle(p, d, true)
  const g = (o: V, ps: number[][]) => ps.map(([from, to]) => p.s("oracle.heightForGap", {of: o, from, to}))
  const out: any = {nowrap: g(n, [[0, 0], [0, 107], [101, 101], [0, 100], [102, 107], [50, 102]]),
                    wrap: g(w, [[0, 0], [0, 107], [101, 101], [0, 100], [0, 30], [102, 107], [50, 102]])}
  p.s("oracle.set", {of: w, field: "lineLength", value: 5}); out.wrap5 = g(w, [[0, 107], [102, 107], [0, 0]])
  return out
}})
add({name: "oracle.mustRefreshForWrapping", variants: ["none"], behaviors: ["HeightOracle.mustRefreshForWrapping.B1"], run: p => {
  const n = p.s("oracle.new", {lineWrapping: false}), w = p.s("oracle.new", {lineWrapping: true})
  const ws = ["pre", "pre-wrap", "normal", "pre-line", "break-spaces", "nowrap", "", "PRE-WRAP", "-webkit-nowrap"]
  return ws.map(whiteSpace => [p.s("oracle.mustRefreshForWrapping", {of: n, whiteSpace}), p.s("oracle.mustRefreshForWrapping", {of: w, whiteSpace})])
}})
add({name: "oracle.mustRefreshForHeights", variants: ["none"], behaviors: ["HeightOracle.mustRefreshForHeights.B1", "HeightOracle.mustRefreshForHeights.B2"], run: p => {
  const o = p.s("oracle.new", {lineWrapping: false})
  const m = (heights: number[]) => ({r: p.s("oracle.mustRefreshForHeights", {of: o, heights}), f: p.s("oracle.fields", {of: o})})
  return {first: m([14, 14.05, 14.1]), again: m([14.09, 14.15]), negativeSkipsNext: m([-3, 99]), negativeLast: m([-3]),
          empty: m([]), zeroAndFraction: m([0, 0.05, 0.1, 22.39999]), negativeThenNew: m([-1, 14, 31])}
}})
add({name: "oracle.refresh", variants: ["none"], behaviors: ["HeightOracle.refresh.B1", "HeightOracle.refresh.B2", "HeightOracle.refresh.B3"], run: p => {
  const o = p.s("oracle.new", {lineWrapping: false})
  const r = (whiteSpace: string, lineHeight: number, charWidth: number, textHeight: number, lineLength: number, knownHeights: number[]) =>
    ({r: p.s("oracle.refresh", {of: o, whiteSpace, lineHeight, charWidth, textHeight, lineLength, knownHeights}), f: p.s("oracle.fields", {of: o})})
  const seed = p.s("oracle.mustRefreshForHeights", {of: o, heights: [14, 30]})
  return {seed, small: r("pre", 14.2, 8, 12, 50, [20, -2, 40]), lineHeight: r("pre", 14.6, 8, 12, 50, [20, -2, 40, 22.39]),
          wrapping: r("break-spaces", 14.6, 8, 12, 50, []), exactly0_3: r("break-spaces", 14.9, 8, 12, 50, [1]),
          down0_3: r("break-spaces", 14.6, 9, 13, 60, [5]), negativeLast: r("pre", 20, 9, 13, 60, [33, -4]),
          unwrapSameHeight: r("normal", 20, 9.5, 13, 61.5, [7])}
}})
// --- MeasuredHeights
add({name: "measured", variants: ["none"], behaviors: ["MeasuredHeights.B1", "MeasuredHeights.hasGap.B1"], run: p => {
  const m = measured(p, 5, [1, 2])
  const more0 = p.s("measured.more", {of: m}), index0 = p.s("measured.index", {of: m})
  p.s("measured.setIndex", {of: m, index: 2})
  const more2 = p.s("measured.more", {of: m})
  const g = measured(p, 0, [], [{from: 10, to: 20}, {from: 40, to: 50}])
  const n = measured(p, 0, [])
  return {more0, index0, more2, moreEmpty: p.s("measured.more", {of: n}),
          hasGap: [[0, 10], [10, 11], [19, 30], [20, 30], [0, 100], [20, 40], [45, 45], [10, 10], [15, 15]].map(([from, to]) => p.s("measured.hasGap", {of: g, from, to})),
          hasGapNull: p.s("measured.hasGap", {of: n, from: 0, to: 1e9})}
}})
add({name: "measured.consumed", lens: [3, 3, 3], behaviors: ["MeasuredHeights.B1", "HeightMapText.updateHeight.B1", "HeightMapGap.updateHeight.B1"], run: (p, v) => {
  const d = doc(p, [3, 3, 3], v), or = oracle(p, d), m = build(p, d, or)
  const mh = measured(p, 0, [10, -2, 12, 14, 99, 98])
  const m2 = update(p, m, or, mh)
  const m3 = update(p, m2, or, mh)
  return {index: p.s("measured.index", {of: mh}), more: p.s("measured.more", {of: mh}), map: snap(p, m2), again: snap(p, m3)}
}})

// --- BlockInfo, BlockType, decoration sides
add({name: "blockinfo.composite", lens: [3, 3], behaviors: ["BlockInfo.B1", "BlockInfo.type.B2", "BlockInfo.from.B1", "BlockInfo.length.B1", "BlockInfo.to.B1",
  "BlockInfo.top.B1", "BlockInfo.height.B1", "BlockInfo.bottom.B1", "BlockInfo.widget.B1", "BlockInfo.widgetLineBreaks.B1", "BlockInfo.type.B3",
  "BlockType.WidgetBefore.B1", "HeightMapBranch.lineAt.B3"], run: (p, v) => {
  const d = doc(p, [3, 3], v), or = oracle(p, d)
  const w = widget(p, {h: 10}, true)
  const dv = p.s("deco.widget", {widget: w, block: true, side: -1})
  const set = p.s("deco.set", {of: [p.s("deco.range", {of: dv, from: 4})], sort: true})
  const m = p.s("map.applyChanges", {of: p.s("map.empty"), decorations: [set], oldDoc: p.s("text.empty"), oracle: or, changes: fullChange(p, d)})
  const l1 = p.s("map.lineAt", {of: m, value: 4, type: "ByPos", oracle: or, top: 0, offset: 0})
  const l2 = p.s("map.lineAt", {of: m, value: 4, type: "ByPos", oracle: or, top: 0, offset: 0})
  const t1 = p.s("block.type", {of: l1}), t2 = p.s("block.type", {of: l1})
  const child = p.s("item", {of: t1, index: 0})
  return {info: p.s("block.info", {of: l1}), sameBlock: p.s("same", {a: l1, b: l2}), sameChildren: p.s("same", {a: t1, b: t2}),
          compositeWidget: p.s("block.widget", {of: l1}), childWidgetIsWidget: p.s("same", {a: p.s("block.widget", {of: child}), b: w}),
          equalInfo: p.s("jsonEqual", {a: p.s("block.info", {of: l1}), b: p.s("block.info", {of: l2})})}
}})
add({name: "blockinfo.new", variants: ["none"], behaviors: ["BlockInfo.join.B1", "BlockInfo.widgetLineBreaks.B1", "BlockInfo.type.B1", "BlockInfo.type.B3",
  "BlockInfo.widget.B1", "BlockType.WidgetAfter.B1", "BlockType.WidgetRange.B1", "BlockType.WidgetBefore.B1", "BlockInfo.to.B1", "BlockInfo.bottom.B1"], run: p => {
  const a = p.s("block.new", {from: 0, length: 3, top: 0, height: 14, content: {count: 0}})
  const b = p.s("block.new", {from: 3, length: 0, top: 14, height: 10, content: {count: 2}})
  const j = p.s("block.join", {a, b}), jj = p.s("block.join", {a: j, b: j}), ja = p.s("block.join", {a: b, b: a})
  const rep = p.s("deco.replace", {}), w = widget(p, {h: 7}, true)
  const after = p.s("deco.widget", {widget: w, block: true, side: 1}), before = p.s("deco.widget", {widget: w, block: true, side: -1})
  const br = p.s("deco.replace", {widget: w, block: true})
  const nb = (deco: V) => p.s("block.new", {from: 5, length: 0, top: 1.5, height: 2.25, content: {deco}})
  const bAfter = nb(after)
  return {j: p.s("block.info", {of: j}), jj: p.s("block.info", {of: jj}), jjChildren: p.s("count", {of: p.s("block.type", {of: jj})}),
          reversed: p.s("block.info", {of: ja}), count3: p.s("block.info", {of: p.s("block.new", {from: 0, length: 0, top: 0, height: 0, content: {count: 3}})}),
          replaceNoWidget: p.s("block.info", {of: nb(rep)}), after: p.s("block.info", {of: bAfter}), before: p.s("block.info", {of: nb(before)}),
          blockReplace: p.s("block.info", {of: nb(br)}), afterWidgetSame: p.s("same", {a: p.s("block.widget", {of: bAfter}), b: w}),
          compositeOfComposite: p.s("block.widget", {of: jj})}
}})
add({name: "decoration.sides", variants: ["none"], behaviors: ["BlockType.B1", "BlockType.Text.B1", "BlockType.WidgetBefore.B1", "BlockType.WidgetAfter.B1",
  "BlockType.WidgetRange.B1", "BlockInfo.type.B3", "SpaceDeco.B1", "WidgetType.estimatedHeight.B1", "WidgetType.lineBreaks.B1"], run: p => {
  const types = ["Text", "WidgetBefore", "WidgetAfter", "WidgetRange"].map(name => p.s("blockType", {name}))
  const specs: DS[] = [
    {k: "w", at: 0, block: true, side: -1, w: {h: 1}}, {k: "w", at: 0, block: true, side: 1, w: {h: 1}}, {k: "w", at: 0, block: true, w: {h: 1}},
    {k: "w", at: 0, block: true, side: 2}, {k: "w", at: 0, block: true, side: -2}, {k: "w", at: 0, block: true, side: 10000},
    {k: "w", at: 0, block: true, side: 20000}, {k: "w", at: 0, block: true, side: -20000}, {k: "w", at: 0, block: true, side: 1, inlineOrder: true},
    {k: "w", at: 0, block: true, side: -1, inlineOrder: true},
    {k: "r", at: 0, block: true}, {k: "r", at: 0}, {k: "r", at: 0, block: true, inclusive: false}, {k: "r", at: 0, block: true, inclusiveStart: false},
    {k: "r", at: 0, block: true, inclusiveEnd: false}, {k: "r", at: 0, inclusive: true}, {k: "gap", at: 0},
    {k: "w", at: 0, w: {}}, {k: "w", at: 0, w: {h: 4}}, {k: "w", at: 0, w: {h: 5}}, {k: "w", at: 0, w: {h: -1}}, {k: "w", at: 0, w: {h: 27}},
    {k: "w", at: 0, w: {br: 1}}, {k: "w", at: 0, w: {h: 0, br: 0}}, {k: "w", at: 0, side: 1, w: {h: 30}}, {k: "r", at: 0, w: {h: 3}},
    {k: "w", at: 0, block: true, w: {h: 0}}, {k: "w", at: 0, block: true, w: {h: 13.5}},
  ]
  return {types, decos: specs.map(s => { const {deco} = decoOf(p, s); return {sides: p.s("deco.sides", {of: deco}), point: p.s("deco.point", {of: deco})} })}
}})

// --- building (NodeBuilder through applyChanges from the empty map)
type BuildCase = {name: string, lens: number[], ds: DS[], behaviors: string[], variants?: string[], wrap?: boolean, lines?: number[], blocks?: number[], test?: string}
const B_BUILD = ["NodeBuilder.B1", "HeightMap.applyChanges.B6", "NodeBuilder.finish.B2"]
function buildCase(c: BuildCase) {
  add({name: c.name, lens: c.lens, variants: c.variants, test: c.test, behaviors: [...B_BUILD, ...c.behaviors], run: (p, v) => {
    const d = doc(p, c.lens, v), or = oracle(p, d, !!c.wrap)
    const {r: m, flag} = flagged(p, () => build(p, d, or, c.ds))
    return {...snap(p, m), flag, lines: (c.lines ?? []).map(x => lineAt(p, m, or, x)), blocks: (c.blocks ?? []).map(h => blockAt(p, m, or, h))}
  }})
}
buildCase({name: "build.emptyDoc", lens: [0], variants: ["ascii"], ds: [], lines: [0], behaviors: ["NodeBuilder.finish.B1", "HeightMapText.updateHeight.B4",
  "HeightMap.of.B1", "HeightMapText.replace.B1", "HeightMap.empty.B1", "HeightMapText.toString.B1", "HeightMapText.mainBlock.B1"]})
buildCase({name: "build.noDeco", lens: [3, 4], variants: ALL, ds: [], lines: [0, 4], behaviors: ["NodeBuilder.span.B1", "NodeBuilder.finish.B1",
  "NodeBuilder.blankContent.B1", "HeightMapGap.updateHeight.B3", "HeightMapGap.toString.B1", "replace.B2", "HeightMapGap.B1", "heightChangeFlag.B1"]})
buildCase({name: "build.noDeco.oneLine", lens: [7], ds: [], lines: [0, 7], behaviors: ["NodeBuilder.blankContent.B1", "HeightMapGap.toString.B1", "HeightMapGap.updateHeight.B3", "heightChangeFlag.B1"]})
for (const [n, w] of [["unknownHeight", {}], ["height4", {h: 4}], ["height5", {h: 5}], ["heightMinus5", {h: -5}], ["height27", {h: 27}], ["lineBreaks2", {h: 0, br: 2}],
                      ["heightAndBreaks", {h: 30, br: 1}], ["fraction", {h: 13.5}]] as [string, W][])
  buildCase({name: "build.inline." + n, lens: [10, 3], ds: [{k: "w", at: 5, w}], lines: [0, 11], behaviors: ["NodeBuilder.point.B1", "NodeBuilder.point.B2",
    "WidgetType.estimatedHeight.B1", "WidgetType.lineBreaks.B1", "NodeBuilder.addLineDeco.B1", "NodeBuilder.ensureLine.B1", "NodeBuilder.enterLine.B1",
    "HeightMapText.updateHeight.B4", "HeightMapText.toString.B1", "BlockInfo.widgetLineBreaks.B1", "HeightMapText.B1"]})
buildCase({name: "build.inline.twoOnLine", lens: [10], ds: [{k: "w", at: 2, w: {h: 20, br: 1}}, {k: "w", at: 6, w: {h: 9, br: 2}}], lines: [0],
  behaviors: ["NodeBuilder.addLineDeco.B1", "NodeBuilder.ensureLine.B1", "NodeBuilder.span.B1", "HeightMapText.updateHeight.B4", "WidgetType.lineBreaks.B1"]})
buildCase({name: "build.replace.inline", lens: [10, 10], variants: ALL, ds: [{k: "r", at: 5, to: 15}], lines: [0, 15], behaviors: ["NodeBuilder.point.B3",
  "NodeBuilder.addLineDeco.B1", "NodeBuilder.span.B1", "NodeBuilder.point.B2", "HeightMapText.toString.B1"]})
buildCase({name: "build.replace.inline.wrap", lens: [100], wrap: true, ds: [{k: "r", at: 10, to: 90}], lines: [0], behaviors: ["HeightMapText.updateHeight.B4",
  "HeightOracle.heightForLine.B2", "NodeBuilder.addLineDeco.B1"]})
buildCase({name: "build.gap.wrap", lens: [100], wrap: true, ds: [], lines: [0], behaviors: ["HeightMapGap.updateHeight.B3", "HeightOracle.heightForGap.B2"]})
buildCase({name: "build.replace.empty.noWidget", lens: [10], ds: [{k: "r", at: 5, to: 5, inclusive: true}], behaviors: ["NodeBuilder.point.B1", "NodeBuilder.span.B1"]})
buildCase({name: "build.replace.empty.widget30", lens: [10], ds: [{k: "r", at: 5, to: 5, inclusive: true, w: {h: 30}}], lines: [0], behaviors: ["NodeBuilder.point.B1", "NodeBuilder.point.B2", "NodeBuilder.addLineDeco.B1"]})
buildCase({name: "build.block.unknownHeight", lens: [3], ds: [{k: "w", at: 0, block: true, side: -1, w: {}}], lines: [0], behaviors: ["NodeBuilder.point.B1",
  "WidgetType.estimatedHeight.B1", "NodeBuilder.addBlock.B1", "NodeBuilder.finish.B1", "HeightMapBlock.toString.B1", "HeightMapBlock.B1"]})
buildCase({name: "build.block.noWidget", lens: [3, 3], ds: [{k: "r", at: 0, to: 3, block: true}], lines: [0], blocks: [0], behaviors: ["NodeBuilder.point.B2",
  "NodeBuilder.addBlock.B1", "HeightMapBlock.mainBlock.B1", "BlockType.WidgetRange.B1", "BlockInfo.widget.B1"]})
buildCase({name: "build.block.after.lastLine", lens: [3], ds: [{k: "w", at: 3, block: true, side: 1, w: {h: 9}}], lines: [0], behaviors: ["NodeBuilder.addBlock.B1",
  "NodeBuilder.ensureLine.B1", "NodeBuilder.isCovered.B1", "NodeBuilder.finish.B1", "BlockType.WidgetAfter.B1"]})
buildCase({name: "build.block.before.midLine", lens: [6], ds: [{k: "w", at: 3, block: true, side: -1, w: {h: 9}}], lines: [0], behaviors: ["NodeBuilder.enterLine.B1", "NodeBuilder.addBlock.B1", "NodeBuilder.span.B1"]})
buildCase({name: "build.block.after.midLine", lens: [6], ds: [{k: "w", at: 3, block: true, side: 1, w: {h: 9}}], lines: [0], behaviors: ["NodeBuilder.enterLine.B1", "NodeBuilder.addBlock.B1", "NodeBuilder.span.B1", "NodeBuilder.isCovered.B1"]})
buildCase({name: "build.block.replace.wholeDoc", lens: [3, 3], ds: [{k: "r", at: 0, to: 7, block: true, w: {h: 20}}], lines: [0, 7], behaviors: ["NodeBuilder.addBlock.B1", "NodeBuilder.isCovered.B1", "NodeBuilder.finish.B1"]})
buildCase({name: "build.block.replace.nonInclusive", lens: [3, 3, 3], ds: [{k: "w", at: 4, block: true, side: 1, w: {h: 7}},
  {k: "r", at: 4, to: 7, block: true, inclusive: false, w: {h: 20}}, {k: "w", at: 7, block: true, side: -1, w: {h: 8}}], lines: [4], blocks: [0, 14, 20, 30, 40],
  behaviors: ["NodeBuilder.addBlock.B1", "NodeBuilder.ensureLine.B1", "NodeBuilder.isCovered.B1", "NodeBuilder.finish.B1", "HeightMapBranch.lineAt.B3"]})
buildCase({name: "build.block.replace.consumer27", lens: [4, 4, 4, 4], ds: [{k: "r", at: 5, to: 14, block: true, w: {h: 27}}], lines: [5, 0], blocks: [20],
  behaviors: ["NodeBuilder.addBlock.B1", "WidgetType.estimatedHeight.B1", "BlockType.WidgetRange.B1"]})
buildCase({name: "build.block.spacers", lens: [4, 4, 4], ds: [{k: "w", at: 5, block: true, side: -1, w: {h: 13.5}}, {k: "w", at: 5, block: true, side: -1, w: {key: "z", h: 0}},
  {k: "w", at: 9, block: true, side: 1, w: {h: 3}}], lines: [5], behaviors: ["NodeBuilder.point.B1", "NodeBuilder.point.B2", "WidgetType.estimatedHeight.B1", "NodeBuilder.addBlock.B1"]})
buildCase({name: "build.block.sides", lens: [4, 4, 4], ds: [{k: "w", at: 5, block: true, side: -2, w: {h: 11}}, {k: "w", at: 5, block: true, side: 10000, w: {h: 12}},
  {k: "w", at: 9, block: true, side: 1, inlineOrder: true, w: {h: 13}}, {k: "w", at: 10, block: true, side: 0, w: {h: 14}}], lines: [5, 10],
  behaviors: ["NodeBuilder.addBlock.B1", "NodeBuilder.isCovered.B1", "BlockType.WidgetBefore.B1", "BlockType.WidgetAfter.B1"]})
buildCase({name: "build.blockGap", lens: [10, 10, 10], ds: [{k: "gap", at: 11, to: 21, w: {h: 40}}], lines: [11, 0], blocks: [20],
  behaviors: ["NodeBuilder.addBlock.B1", "NodeBuilder.isCovered.B1", "BlockType.WidgetRange.B1"]})
buildCase({name: "build.blockGap.noWidget", lens: [10, 10, 10], ds: [{k: "gap", at: 11, to: 21}], lines: [11], behaviors: ["NodeBuilder.point.B1", "NodeBuilder.addBlock.B1"]})
buildCase({name: "build.lineDeco.ignored", lens: [3, 3], ds: [{k: "l", at: 4}], behaviors: ["NodeBuilder.point.B1"]})
buildCase({name: "build.mark.ignored", lens: [3, 3], ds: [{k: "m", at: 1, to: 5}], behaviors: []})
buildCase({name: "build.replace.multiLine.atEnd", lens: [3, 3, 3], ds: [{k: "r", at: 5, to: 11}], lines: [4], behaviors: ["NodeBuilder.point.B3", "NodeBuilder.finish.B1"]})
buildCase({name: "build.replace.wholeLine.lineBreak", lens: [3, 3, 3], ds: [{k: "r", at: 3, to: 4}], lines: [0], behaviors: ["NodeBuilder.point.B3", "NodeBuilder.enterLine.B1"]})
buildCase({name: "build.twoBlocks.sameLine", lens: [3], ds: [{k: "w", at: 0, block: true, side: -1, w: {h: 9}}, {k: "w", at: 0, block: true, side: 1, w: {key: "b", h: 9}}],
  lines: [0], behaviors: ["NodeBuilder.addBlock.B1", "NodeBuilder.ensureLine.B1", "NodeBuilder.isCovered.B1"]})
buildCase({name: "build.emptyLines.widgets", lens: [4, 0, 0, 0, 4], variants: ALL, ds: [{k: "w", at: 6, w: {h: 9}}], lines: [5, 6, 7], behaviors: ["NodeBuilder.enterLine.B1",
  "NodeBuilder.blankContent.B1", "NodeBuilder.span.B1"]})
buildCase({name: "build.emptyLine.widgetAtDocEnd", lens: [4, 0], ds: [{k: "w", at: 5, w: {h: 9}}], lines: [5], behaviors: ["NodeBuilder.enterLine.B1", "NodeBuilder.finish.B1"]})
buildCase({name: "build.widgetAtLineStarts", lens: [4, 4, 4, 4], variants: ALL, ds: [{k: "w", at: 5, w: {h: 9}}, {k: "w", at: 10, w: {h: 9}}, {k: "w", at: 19, w: {h: 9}}],
  lines: [5, 10, 15, 19], behaviors: ["NodeBuilder.enterLine.B1", "NodeBuilder.span.B1", "NodeBuilder.blankContent.B1"]})

// --- the gap's queries
add({name: "gap.nowrap", variants: ALL, lens: [3, 3, 3, 3, 3], behaviors: ["HeightMapGap.heightMetrics.B1", "HeightMapGap.blockAt.B2", "HeightMapGap.lineAt.B1",
  "HeightMapGap.lineAt.B2", "HeightMapGap.lineAt.B3", "HeightMapGap.forEachLine.B1", "BlockInfo.type.B1", "BlockType.Text.B1", "BlockInfo.from.B1", "BlockInfo.to.B1",
  "BlockInfo.bottom.B1", "BlockInfo.top.B1", "BlockInfo.height.B1", "BlockInfo.length.B1"], run: (p, v) => {
  const d = doc(p, [3, 3, 3, 3, 3], v), or = oracle(p, d), m = build(p, d, or)
  return {map: snap(p, m), blockAt: [-50, 0, 13.9, 14, 69, 70, 1e9].map(h => blockAt(p, m, or, h)),
          byPos: [0, 3, 4, 19].map(x => lineAt(p, m, or, x)), byHeight: [-1, 0, 15, 1e9].map(x => lineAt(p, m, or, x, "ByHeight")),
          noHeight: [5, 19].map(x => lineAt(p, m, or, x, "ByPosNoHeight")), forEach: forEach(p, m, or, 5, 13), wide: forEach(p, m, or, -10, 1e9),
          point: forEach(p, m, or, 8, 8)}
}})
add({name: "gap.wrap", variants: ALL, lens: [100, 0, 10], behaviors: ["HeightMapGap.heightMetrics.B2", "HeightMapGap.blockAt.B1", "HeightMapGap.lineAt.B3",
  "HeightMapGap.forEachLine.B1", "HeightMapGap.lineAt.B1", "BlockInfo.top.B1"], run: (p, v) => {
  const d = doc(p, [100, 0, 10], v), or = oracle(p, d, true), m = build(p, d, or)
  return {map: snap(p, m), blockAt: [0, 13, 14, 30, 60, 90, 1e9, -20].map(h => blockAt(p, m, or, h)),
          byPos: [0, 50, 101, 102, 112].map(x => lineAt(p, m, or, x)), byHeight: [0, 40].map(x => lineAt(p, m, or, x, "ByHeight")),
          all: forEach(p, m, or, 0, 112), from0: forEach(p, m, or, 0, 0), from50: forEach(p, m, or, 50, 50), from105: forEach(p, m, or, 105, 112)}
}})
add({name: "gap.wrap.shortLines", variants: ALL, lens: [3, 3, 3], behaviors: ["HeightMapGap.heightMetrics.B2", "HeightMapGap.lineAt.B3", "HeightMapGap.forEachLine.B1"], run: (p, v) => {
  const d = doc(p, [3, 3, 3], v), or = oracle(p, d, true), m = build(p, d, or)
  return {map: snap(p, m), byPos: [0, 4, 11].map(x => lineAt(p, m, or, x)), all: forEach(p, m, or, 0, 11), blockAt: [0, 20, 41].map(h => blockAt(p, m, or, h))}
}})
add({name: "gap.wrap.blockAt.belowLineHeight", lens: [3, 100, 100, 100], behaviors: ["HeightMapGap.blockAt.B1", "HeightMapBranch.blockAt.B1"], run: (p, v) => {
  const d = doc(p, [3, 100, 100, 100], v), or = oracle(p, d, true), m = update(p, build(p, d, or), or, measured(p, 0, [5]))
  return {map: snap(p, m), blocks: [0, 4, 10, 13.99, 14, 20, 200].map(h => blockAt(p, m, or, h))}
}})
add({name: "gap.offsetTop", lens: [3, 3, 3, 3], behaviors: ["HeightMapGap.lineAt.B3", "HeightMapGap.blockAt.B2", "HeightMapGap.forEachLine.B1", "HeightMapBranch.lineAt.B1"], run: (p, v) => {
  // a measured first line before the gap: the gap's queries receive a non-zero top and offset
  const d = doc(p, [3, 3, 3, 3], v), or = oracle(p, d), m = update(p, build(p, d, or), or, measured(p, 0, [30]))
  return {map: snap(p, m), byPos: [4, 8, 15].map(x => lineAt(p, m, or, x)), blocks: [29, 30, 44, 45, 100].map(h => blockAt(p, m, or, h)), each: forEach(p, m, or, 5, 12)}
}})
add({name: "pastEnd", lens: [3, 3], behaviors: ["HeightMapGap.lineAt.B2", "HeightMapGap.lineAt.B3", "HeightOracle.heightForGap.B1", "HeightMapGap.forEachLine.B1"], run: (p, v) => {
  const d = doc(p, [3, 3], v), or = oracle(p, d), gap = build(p, d, or)
  const lines = update(p, build(p, d, or), or, measured(p, 0, [10, 10]))
  const cap = (x: any) => p.s("capture", {do: x})
  return {gapByPos: cap(q("block.info", {of: q("map.lineAt", {of: gap, value: 10, type: "ByPos", oracle: or, top: 0, offset: 0})})),
          gapNoHeight: cap(q("block.info", {of: q("map.lineAt", {of: gap, value: 10, type: "ByPosNoHeight", oracle: or, top: 0, offset: 0})})),
          linesByPos: cap(q("block.info", {of: q("map.lineAt", {of: lines, value: 10, type: "ByPos", oracle: or, top: 0, offset: 0})})),
          gapForEach: cap(q("map", {over: q("map.forEachLine", {of: gap, from: 5, to: 100, oracle: or, top: 0, offset: 0}), as: "b", do: q("block.info", {of: {$: "b"}})})),
          heightForGap: cap(q("oracle.heightForGap", {of: or, from: 0, to: 100})), negative: cap(q("oracle.heightForGap", {of: or, from: -1, to: 3}))}
}})
add({name: "pastEnd.uncaught", lens: [3, 3], behaviors: ["HeightMapGap.lineAt.B3"], run: (p, v) => {
  const d = doc(p, [3, 3], v), or = oracle(p, d), gap = build(p, d, or)
  return {line: lineAt(p, gap, or, 8)}
}})

// --- branches: lines joined with block widgets
add({name: "branch.joined", lens: [3, 3], behaviors: ["HeightMapBranch.blockAt.B1", "HeightMapBranch.lineAt.B1", "HeightMapBranch.lineAt.B2", "HeightMapBranch.lineAt.B3",
  "HeightMapBranch.forEachLine.B2", "HeightMapBlock.lineAt.B1", "HeightMapBlock.forEachLine.B1", "HeightMapBranch.toString.B1", "HeightMapBlock.blockAt.B1",
  "BlockType.WidgetAfter.B1", "BlockType.WidgetBefore.B1", "HeightMap.of.B4", "HeightMapBranch.B1"], run: (p, v) => {
  const d = doc(p, [3, 3], v), or = oracle(p, d)
  const m = build(p, d, or, [{k: "w", at: 3, block: true, side: 1, w: {h: 10}}, {k: "w", at: 4, block: true, side: -1, w: {h: 20}}])
  return {map: snap(p, m), byPos: [0, 3, 4, 7].map(x => lineAt(p, m, or, x)), byHeight: [0, 15, 30, 40, 1e9, -5].map(x => lineAt(p, m, or, x, "ByHeight")),
          noHeight: [0, 4].map(x => lineAt(p, m, or, x, "ByPosNoHeight")), blocks: [0, 15, 30, 40, 1e9, -5].map(h => blockAt(p, m, or, h)),
          each: forEach(p, m, or, 0, 7), point: forEach(p, m, or, 4, 4), first: forEach(p, m, or, 0, 3), left: forEach(p, m, or, 0, 1)}
}})
add({name: "branch.lines", lens: [3, 3, 3, 3], behaviors: ["HeightMapBranch.forEachLine.B1", "HeightMapBranch.lineAt.B2", "HeightMapBlock.forEachLine.B1", "HeightMapBranch.blockAt.B1"], run: (p, v) => {
  const d = doc(p, [3, 3, 3, 3], v), or = oracle(p, d), m = update(p, build(p, d, or), or, measured(p, 0, [10, 11, 12, 13]))
  return {map: snap(p, m), a: forEach(p, m, or, 4, 11), b: forEach(p, m, or, 0, 0), c: forEach(p, m, or, 5, 5), d: forEach(p, m, or, 3, 4), e: forEach(p, m, or, 15, 15),
          lines: [0, 3, 4, 15].map(x => lineAt(p, m, or, x)), blocks: [-1, 9.99, 10, 45, 46].map(h => blockAt(p, m, or, h))}
}})

// --- measurements
add({name: "measure.spaceAbove", lens: [3, 3, 3], behaviors: ["HeightMapBlock.setMeasuredHeight.B1", "HeightMapBlock.blockAt.B1", "HeightMapBlock.lineAt.B1",
  "HeightMapText.mainBlock.B1", "HeightMap.setHeight.B1", "HeightMap.setHeight.B2", "heightChangeFlag.B1", "SpaceDeco.B1", "BlockType.WidgetRange.B1",
  "HeightMapText.updateHeight.B1", "HeightMapGap.updateHeight.B1", "HeightMapGap.updateHeight.B2", "BlockInfo.widget.B1", "HeightMapBranch.updateHeight.B1"], run: (p, v) => {
  const d = doc(p, [3, 3, 3], v), or = oracle(p, d), base = build(p, d, or)
  const a = flagged(p, () => update(p, base, or, measured(p, 0, [10, -4, 20, 12])))
  const out: any = {a: {...snap(p, a.r), flag: a.flag, line1: lineAt(p, a.r, or, 4), above: blockAt(p, a.r, or, 11), below: blockAt(p, a.r, or, 15),
    each: forEach(p, a.r, or, 0, 11), byHeight: lineAt(p, a.r, or, 11, "ByHeight")}}
  const b = flagged(p, () => update(p, a.r, or, measured(p, 0, [10, 20, 12])))
  out.cleared = {i: p.s("map.info", {of: b.r}), flag: b.flag, line1: lineAt(p, b.r, or, 4)}
  const c = flagged(p, () => update(p, b.r, or, measured(p, 0, [10, 20, 12])))
  out.same = {flag: c.flag, i: p.s("map.info", {of: c.r})}
  const e = flagged(p, () => update(p, c.r, or, measured(p, 0, [10, 20.0005, 12])))
  out.subEpsilon = {flag: e.flag, i: p.s("map.info", {of: e.r}), line1: lineAt(p, e.r, or, 4)}
  const f = flagged(p, () => update(p, e.r, or, measured(p, 0, [10, 20.002, 12])))
  out.overEpsilon = {flag: f.flag, i: p.s("map.info", {of: f.r})}
  return out
}})
add({name: "measure.gap", lens: [3, 3, 3, 3], behaviors: ["HeightMapGap.updateHeight.B1", "HeightMapGap.updateHeight.B2", "heightChangeFlag.B1", "HeightMap.of.B2"], run: (p, v) => {
  const out: any = {}
  for (const [n, from, hs] of [["uniformEstimate", 4, [14, 14]], ["nonUniform", 4, [14, 15]], ["uniformOther", 4, [20, 20]], ["extra", 0, [10, 10, 10, 10, 10, 10]],
                                ["spaceAbove", 4, [-5, 25]], ["midLine", 5, [20]], ["fromEnd", 15, [20]], ["all", 0, [14, 14, 14, 14]], ["subEpsilon", 4, [14, 14.0005]]] as [string, number, number[]][]) {
    const d = doc(p, [3, 3, 3, 3], v), or = oracle(p, d), m = build(p, d, or)
    const r = flagged(p, () => update(p, m, or, measured(p, from, hs)))
    out[n] = {...snap(p, r.r), flag: r.flag, line: lineAt(p, r.r, or, 4)}
  }
  return out
}})
add({name: "measure.hasGap", lens: [100, 100], behaviors: ["HeightMapText.updateHeight.B2", "MeasuredHeights.hasGap.B1", "HeightMapGap.updateHeight.B1"], run: (p, v) => {
  const d = doc(p, [100, 100], v), or = oracle(p, d, true)
  const m1 = update(p, build(p, d, or), or, measured(p, 0, [50, 50], [{from: 10, to: 20}]))
  const s1 = snap(p, m1), l1 = [0, 101].map(x => lineAt(p, m1, or, x))
  const m2 = update(p, m1, or, measured(p, 0, [50, -3, 50], [{from: 10, to: 20}]))
  return {first: {...s1, lines: l1}, second: {...snap(p, m2), lines: [0, 101].map(x => lineAt(p, m2, or, x))}}
}})
add({name: "measure.force", lens: [3, 3, 3, 3], behaviors: ["HeightMapText.updateHeight.B3", "HeightMapBranch.updateHeight.B2", "HeightMapGap.updateHeight.B3"], run: (p, v) => {
  const d = doc(p, [3, 3, 3, 3], v), or = oracle(p, d)
  const m = update(p, build(p, d, or), or, measured(p, 4, [20, 20]))
  const pre = snap(p, m)
  const nf = flagged(p, () => update(p, m, or))
  const nfi = p.s("map.info", {of: nf.r})
  const f = flagged(p, () => update(p, m, or, undefined, true))
  return {pre, noForce: {i: nfi, flag: nf.flag}, force: {...snap(p, f.r), flag: f.flag}}
}})
add({name: "measure.fromPastEnd", lens: [3, 3, 3, 3], behaviors: ["HeightMapGap.updateHeight.B3", "HeightMapBranch.updateHeight.B1"], run: (p, v) => {
  const d = doc(p, [3, 3, 3, 3], v), or = oracle(p, d), m = update(p, build(p, d, or), or, measured(p, 100, [20]))
  return snap(p, m)
}})
add({name: "measure.block", lens: [3], behaviors: ["HeightMapBlock.setMeasuredHeight.B1", "HeightMapBlock.updateHeight.B1", "HeightMapBlock.blockAt.B1",
  "HeightMapBlock.lineAt.B1", "SpaceDeco.B1", "BlockInfo.widget.B1"], run: (p, v) => {
  const d = doc(p, [3], v), or = oracle(p, d), m = build(p, d, or, [{k: "w", at: 0, block: true, side: -1, w: {h: 10}}])
  const r = flagged(p, () => update(p, m, or, measured(p, 0, [-3, 13, 14])))
  const forced = p.s("map.info", {of: update(p, r.r, or, undefined, true)})
  const noM = p.s("map.info", {of: update(p, r.r, or, measured(p, 1, [99]))})
  return {...snap(p, r.r), flag: r.flag, line: lineAt(p, r.r, or, 0), blocks: [0, 1, 2.99, 3, 15].map(h => blockAt(p, r.r, or, h)), forced, measuredAfter: noM}
}})
add({name: "measure.blockForce", lens: [3], behaviors: ["HeightMapBlock.updateHeight.B1"], run: (p, v) => {
  const d = doc(p, [3], v), or = oracle(p, d), m = build(p, d, or, [{k: "w", at: 0, block: true, side: -1, w: {h: 10}}])
  const a = update(p, m, or, measured(p, 0, [40, 14]))
  const before = p.s("map.info", {of: a})
  return {before, after: p.s("map.info", {of: update(p, a, or, undefined, true)})}
}})

// --- applyChanges and replace
add({name: "replace.text.keep", lens: [20], behaviors: ["HeightMapText.replace.B1", "HeightMapText.replace.B2", "replace.B2", "HeightMap.applyChanges.B5", "heightChangeFlag.B1"], run: (p, v) => {
  const out: any = {}
  for (const [n, ins] of [["keep9", "123456789"], ["reestimate10", "1234567890"], ["delete9", null], ["delete10", null]] as [string, string | null][]) {
    const d = doc(p, [20], v), or = oracle(p, d), m = update(p, build(p, d, or), or, measured(p, 0, [33]))
    const del = n == "delete9" ? 9 : n == "delete10" ? 10 : 0
    const d2 = rep(p, d, 5, 5 + del, ins ? [ins] : [])
    const r = flagged(p, () => apply(p, m, [], d, oracle(p, d2), cr(p, 5, 5 + del, 5, 5 + (ins ? ins.length : 0))))
    out[n] = {...snap(p, r.r), flag: r.flag}
  }
  return out
}})
add({name: "replace.gap.inside", variants: ALL, lens: [3, 3, 3], behaviors: ["HeightMapGap.replace.B1", "HeightMap.applyChanges.B2", "HeightMap.applyChanges.B3", "HeightMap.applyChanges.B5"], run: (p, v) => {
  const d = doc(p, [3, 3, 3], v), or = oracle(p, d), m = build(p, d, or)
  const d2 = rep(p, d, 5, 5, ["ab"])
  const r = apply(p, m, [], d, oracle(p, d2), cr(p, 5, 5, 5, 7))
  const d3 = rep(p, d, 0, 0, ["ab", ""])
  const r3 = apply(p, build(p, d, or), [], d, oracle(p, d3), cr(p, 0, 0, 0, 3))
  return {mid: snap(p, r), start: snap(p, r3)}
}})
add({name: "replace.gap.partMeasured", lens: [3, 3, 3, 3, 3], behaviors: ["HeightMapGap.replace.B1", "HeightMapBranch.replace.B1", "HeightMapBranch.replace.B2",
  "HeightMapBranch.decomposeLeft.B1", "HeightMapBranch.decomposeRight.B1", "mergeGaps.B1", "HeightMapGap.decompose.B1", "HeightMap.replace.B1"], run: (p, v) => {
  // a measured middle line between two gaps; edits in the first gap, across the measured line, and in the last gap
  const out: any = {}
  for (const [n, from, to, ins] of [["inFirst", 0, 0, "q"], ["across", 0, 13, "q"], ["inLast", 16, 17, ""], ["lineOnly", 8, 11, "qqq"], ["joinGaps", 7, 12, ""]] as [string, number, number, string][]) {
    const d = doc(p, [3, 3, 3, 3, 3], v), or = oracle(p, d), m = update(p, build(p, d, or), or, measured(p, 8, [20]))
    const pre = p.s("map.toString", {of: m})
    const d2 = rep(p, d, from, to, [ins])
    out[n] = {pre, ...snap(p, apply(p, m, [], d, oracle(p, d2), cr(p, from, to, from, from + ins.length)))}
  }
  return out
}})
add({name: "applyChanges.twoChangesOneLine", lens: [10, 10, 10], behaviors: ["HeightMap.applyChanges.B4", "HeightMap.applyChanges.B1", "HeightMap.applyChanges.B5"], run: (p, v) => {
  const d0 = doc(p, [10, 10, 10], v), or = oracle(p, d0), m = update(p, build(p, d0, or), or, measured(p, 0, [10, 20, 30]))
  const cs = p.s("changes.of", {changes: [{from: 12, to: 13, insert: "ab"}, {from: 15, to: 16}], length: p.s("text.length", {of: d0})})
  const d1 = p.s("changes.apply", {of: cs, doc: d0}), ranges = p.s("changes.ranges", {of: cs})
  const or1 = oracle(p, d1)
  const r = apply(p, m, [], d0, or1, ranges)
  return {...snap(p, r), n: p.s("count", {of: ranges}), oracleDocAfter: p.s("same", {a: p.s("oracle.doc", {of: or1}), b: d1})}
}})
add({name: "applyChanges.threeLines", lens: [10, 10, 10, 10], behaviors: ["HeightMap.applyChanges.B4", "HeightMap.applyChanges.B2", "HeightMap.applyChanges.B3"], run: (p, v) => {
  // changes on lines 1, 2 and 4 of a measured map: the first two merge only when the earlier one reaches the start line
  const d0 = doc(p, [10, 10, 10, 10], v), or = oracle(p, d0), m = update(p, build(p, d0, or), or, measured(p, 0, [10, 20, 30, 40]))
  const cs = p.s("changes.of", {changes: [{from: 2, to: 11, insert: "a"}, {from: 14, insert: "b"}, {from: 35, insert: "c\nd"}], length: p.s("text.length", {of: d0})})
  const d1 = p.s("changes.apply", {of: cs, doc: d0}), ranges = p.s("changes.ranges", {of: cs})
  return {...snap(p, apply(p, m, [], d0, oracle(p, d1), ranges)), n: p.s("count", {of: ranges})}
}})
add({name: "applyChanges.deleteAll", lens: [3, 3], behaviors: ["HeightMap.applyChanges.B6", "NodeBuilder.finish.B1"], run: (p, v) => {
  const d = doc(p, [3, 3], v), or = oracle(p, d), m = build(p, d, or)
  const e = p.s("text.empty")
  return snap(p, apply(p, m, [], d, oracle(p, e), cr(p, 0, 7, 0, 0)))
}})
add({name: "applyChanges.noChanges", lens: [3], behaviors: ["HeightMap.applyChanges.B1", "replace.B1"], run: (p, v) => {
  const d = doc(p, [3], v), or = oracle(p, d), m = build(p, d, or)
  const r = flagged(p, () => apply(p, m, [], d, or, p.s("list", {of: []})))
  return {same: p.s("map.same", {a: r.r, b: m}), flag: r.flag}
}})
add({name: "replace.text.spaceAbove", lens: [20, 3], behaviors: ["HeightMapText.replace.B1", "HeightMapBranch.balanced.B1", "replace.B1"], run: (p, v) => {
  const d = doc(p, [20, 3], v), or = oracle(p, d)
  const ws: DS[] = [{k: "w", at: 5, w: {h: 9}}]
  const m = update(p, build(p, d, or, ws), or, measured(p, 0, [-4, 30, 14]))
  const before = lineAt(p, m, or, 0)
  const d2 = rep(p, d, 6, 6, ["ab"]), or2 = oracle(p, d2)
  const set = decoSet(p, ws)
  const r = flagged(p, () => apply(p, m, [set], d, or2, cr(p, 6, 6, 6, 8)))
  const fresh = update(p, build(p, d, or), or, measured(p, 0, [-4, 30, 14]))
  const r3 = apply(p, fresh, [], d, or2, cr(p, 6, 6, 6, 8))
  return {before, text: {...snap(p, r.r), flag: r.flag, after: lineAt(p, r.r, or2, 0)}, receiverSame: p.s("map.same", {a: r.r, b: m}),
          receiverAfter: p.s("map.toString", {of: m}), gap: {...snap(p, r3), after: lineAt(p, r3, or2, 0)}}
}})
add({name: "replace.blockLeaf", lens: [3, 3], behaviors: ["HeightMap.replace.B1", "HeightMap.applyChanges.B2", "HeightMap.applyChanges.B5", "replace.B2"], run: (p, v) => {
  // the whole map is one block replace (a HeightMapBlock leaf): an edit inside it goes through the base replace
  const d = doc(p, [3, 3], v), or = oracle(p, d)
  const m = build(p, d, or, [{k: "r", at: 0, to: 7, block: true, w: {h: 20}}])
  const pre = p.s("map.tree", {of: m})
  const d2 = rep(p, d, 4, 4, ["q"])
  const r = flagged(p, () => apply(p, m, [decoSet(p, [{k: "r", at: 0, to: 8, block: true, w: {h: 20}}])], d, oracle(p, d2), cr(p, 4, 4, 4, 5)))
  const r2 = flagged(p, () => apply(p, r.r, [], d2, oracle(p, d2), cr(p, 0, 8, 0, 8)))
  return {pre, kept: {...snap(p, r.r), flag: r.flag}, dropped: {...snap(p, r2.r), flag: r2.flag}}
}})
add({name: "replace.joinedLine", lens: [10, 10, 10], behaviors: ["HeightMap.applyChanges.B2", "HeightMap.applyChanges.B3", "HeightMap.applyChanges.B5", "NodeBuilder.point.B3"], run: (p, v) => {
  // a change inside a line joined by an inline replace: the change's range grows to the joined line's extent
  const d = doc(p, [10, 10, 10], v), or = oracle(p, d), ds: DS[] = [{k: "r", at: 2, to: 15}]
  const m = build(p, d, or, ds)
  const d2 = rep(p, d, 17, 17, ["q"])
  const set = p.s("deco.map", {of: decoSet(p, ds), changes: p.s("changes.of", {changes: [{from: 17, insert: "q"}], length: p.s("text.length", {of: d})})})
  return {pre: p.s("map.toString", {of: m}), ...snap(p, apply(p, m, [set], d, oracle(p, d2), cr(p, 17, 17, 17, 18))), line: lineAt(p, m, oracle(p, d2), 0)}
}})
add({name: "flag.build", lens: [3, 3], behaviors: ["heightChangeFlag.B1", "replace.B2", "HeightMap.setHeight.B2"], run: (p, v) => {
  const d = doc(p, [3, 3], v), d1 = doc(p, [3], v)
  const a = flagged(p, () => build(p, d, oracle(p, d)))
  const b = flagged(p, () => build(p, d1, oracle(p, d1)))
  return {two: {s: p.s("map.toString", {of: a.r}), flag: a.flag}, one: {...snap(p, b.r), flag: b.flag}}
}})

// --- heightRelevantDecoChanges
add({name: "relevant", lens: [10, 10, 10], behaviors: ["heightRelevantDecoChanges.B1", "WidgetType.estimatedHeight.B1", "WidgetType.lineBreaks.B1"], run: (p, v) => {
  const d = doc(p, [10, 10, 10], v)
  const empty = p.s("changes.empty", {length: p.s("text.length", {of: d})})
  const r = (a: DS[] | V, b: DS[] | V, diff: V = empty) => p.s("heightRelevantDecoChanges", {a: [Array.isArray(a) ? decoSet(p, a) : a], b: [Array.isArray(b) ? decoSet(p, b) : b], diff})
  const w = (h: number | undefined, at: number, br?: number): DS => ({k: "w", at, w: {h, br}})
  const same = decoSet(p, [w(5, 3)])
  const ins = p.s("changes.of", {changes: [{from: 0, insert: "ab"}], length: p.s("text.length", {of: d})})
  const moved = p.s("deco.map", {of: same, changes: ins})
  return {addWidget5: r([], [w(5, 3)]), addWidget4: r([], [w(4, 3)]), addReplace: r([], [{k: "r", at: 2, to: 4}]),
          addEmptyReplace: r([], [{k: "r", at: 2, to: 2, inclusive: true}]), mark: r([], [{k: "m", at: 2, to: 4}]),
          margin5: r([], [w(5, 3), w(5, 8), w(5, 14)]), margin6: r([], [w(5, 2), w(5, 8)]), block: r([], [{k: "w", at: 11, block: true, w: {}}]),
          lineBreaks: r([], [w(0, 11, 1)]), removed: r([w(5, 3)], []), unknownHeight: r([], [w(undefined, 3)]), same: r(same, same), eqWidget: r([w(5, 3)], [w(5, 3)]),
          otherKey: r([w(5, 3)], [{k: "w", at: 3, w: {key: "k", h: 5}}]), heightChanged: r([w(5, 3)], [w(6, 3)]),
          mappedSame: r(same, moved, ins), mappedChanged: r(same, [w(5, 8)], ins), lineDeco: r([], [{k: "l", at: 11}])}
}})

// --- balance and size
add({name: "balance.64", lens: new Array(64).fill(4), behaviors: ["HeightMap.of.B2", "HeightMap.of.B3", "HeightMap.of.B4", "HeightMapBranch.B1", "HeightMapBranch.balanced.B1"], run: (p, v) => {
  const lens = new Array(64).fill(4), d = doc(p, lens, v), or = oracle(p, d)
  const m = update(p, build(p, d, or), or, measured(p, 0, new Array(64).fill(10)))
  const m2 = update(p, m, or, measured(p, 100, new Array(10).fill(12)))
  return {i: p.s("map.info", {of: m}), depth: p.s("map.depth", {of: m}), s: p.s("map.toString", {of: m}), t: p.s("map.tree", {of: m}),
          again: {i: p.s("map.info", {of: m2}), depth: p.s("map.depth", {of: m2}), same: p.s("map.same", {a: m, b: m2})}}
}})
add({name: "large.3000", lens: new Array(3000).fill(12), behaviors: ["HeightMap.of.B3", "HeightMapGap.updateHeight.B1", "HeightMapBranch.updateHeight.B1", "HeightMapBranch.replace.B2",
  "HeightMapGap.lineAt.B3", "HeightMapBranch.lineAt.B1"], run: (p, v) => {
  const lens = new Array(3000).fill(12), d = doc(p, lens, v), or = oracle(p, d)
  const m = update(p, build(p, d, or, [{k: "w", at: 13 * 1500, block: true, side: -1, w: {h: 50}}]), or, measured(p, 13 * 1400, new Array(60).fill(15)))
  const d2 = rep(p, d, 13 * 1405 + 2, 13 * 1600, ["zz", "zz"])
  const or2 = oracle(p, d2)
  const m2 = update(p, apply(p, m, [], d, or2, cr(p, 13 * 1405 + 2, 13 * 1600, 13 * 1405 + 2, 13 * 1405 + 7)), or2, measured(p, 13 * 1400, new Array(20).fill(16)))
  return {i: p.s("map.info", {of: m}), depth: p.s("map.depth", {of: m}), lines: [0, 13 * 1400, 13 * 1500, 13 * 2999].map(x => lineAt(p, m, or, x)),
          after: {i: p.s("map.info", {of: m2}), depth: p.s("map.depth", {of: m2}), s: p.s("map.toString", {of: m2}), lines: [13 * 1405, 13 * 1406].map(x => lineAt(p, m2, or2, x))},
          blocks: [0, 20000, 30000, 1e9].map(h => blockAt(p, m, or, h))}
}})

// --- ports of mirrors/cm6/view/test/test-heightmap.ts (every case, its values recorded rather than asserted)
const T = (id: string, behaviors: string[], lens: number[], run: (p: P, v: string) => any, variants?: string[]) =>
  add({name: "test." + id, test: "test-heightmap#" + id, lens, variants, behaviors, run})
add({name: "empty.thenText", lens: [3, 3], behaviors: ["HeightMap.empty.B1", "HeightMap.B1"], run: (p, v) => {
  // the empty map, then the same node replaced by a document's lines: outdated until updateHeight estimates them
  const d = doc(p, [3, 3], v), or = oracle(p, d), e = p.s("map.empty")
  const before = {i: p.s("map.info", {of: e}), t: p.s("map.tree", {of: e})}
  const m = p.s("map.applyChanges", {of: e, decorations: [decoSet(p, [])], oldDoc: p.s("text.empty"), oracle: or, changes: fullChange(p, d)})
  const built = {i: p.s("map.info", {of: m}), t: p.s("map.tree", {of: m})}
  const u = update(p, m, or)
  return {before, built, updated: {i: p.s("map.info", {of: u}), t: p.s("map.tree", {of: u})}}
}})
T("01", ["HeightMap.empty.B1", "HeightMap.B1"], [], p => ({i: p.s("map.info", {of: p.s("map.empty")}), t: p.s("map.tree", {of: p.s("map.empty")})}), ["none"])
T("02", ["HeightMap.applyChanges.B1", "HeightMap.applyChanges.B6", "HeightMapGap.B1", "HeightMap.of.B1"], [10, 10, 8], (p, v) => {
  const d = doc(p, [10, 10, 8], v); return snap(p, build(p, d, oracle(p, d)))
})
T("03", ["NodeBuilder.B1", "NodeBuilder.point.B1", "NodeBuilder.point.B2", "NodeBuilder.point.B3", "NodeBuilder.addLineDeco.B1", "NodeBuilder.span.B1",
  "HeightMapText.toString.B1", "HeightMapText.B1"], [10, 10, 20, 5], (p, v) => {
  const d = doc(p, [10, 10, 20, 5], v); return snap(p, build(p, d, oracle(p, d), [{k: "w", at: 5, w: {h: 20}}, {k: "r", at: 25, to: 46}]))
})
T("04", ["NodeBuilder.B1", "NodeBuilder.point.B1", "NodeBuilder.finish.B1"], [10, 10, 20, 5], (p, v) => {
  const d = doc(p, [10, 10, 20, 5], v); return snap(p, build(p, d, oracle(p, d), [{k: "w", at: 5, w: {}}, {k: "m", at: 25, to: 46}]))
})
T("05", ["HeightMapText.replace.B1", "HeightMap.applyChanges.B5"], [20], (p, v) => {
  const d = doc(p, [20], v), or = oracle(p, d), m = build(p, d, or, [{k: "w", at: 5, w: {h: 20}}])
  const pre = p.s("map.toString", {of: m})
  return {pre, ...snap(p, apply(p, m, [], d, oracle(p, d), cr(p, 5, 5, 5, 5)))}
})
T("06", ["HeightMapText.replace.B1", "HeightMap.applyChanges.B2", "NodeBuilder.addLineDeco.B1"], [20], (p, v) => {
  const d = doc(p, [20], v), or = oracle(p, d), m = build(p, d, or, [{k: "r", at: 5, to: 15}])
  const d2 = rep(p, d, 7, 12, [])
  return snap(p, apply(p, m, [decoSet(p, [{k: "r", at: 5, to: 10}])], d, oracle(p, d2), cr(p, 7, 12, 7, 7)))
})
T("07", ["NodeBuilder.addBlock.B1", "HeightMapBlock.B1", "HeightMapBranch.lineAt.B3", "BlockInfo.type.B2", "HeightMapBlock.setMeasuredHeight.B1", "HeightMapBlock.updateHeight.B1",
  "HeightMapBranch.toString.B1", "HeightMapBlock.toString.B1", "NodeBuilder.ensureLine.B1"], [3, 3, 3], (p, v) => {
  const d = doc(p, [3, 3, 3], v), or = oracle(p, d)
  const m = build(p, d, or, [{k: "w", at: 0, block: true, side: -1, w: {key: "a", h: 10}}, {k: "w", at: 0, block: true, side: -1, w: {key: "b", h: 13}},
                             {k: "w", at: 3, block: true, side: 1, w: {key: "c", h: 5}}])
  const pre = snap(p, m), line0 = lineAt(p, m, or, 0), line4 = lineAt(p, m, or, 4)
  return {pre, line0, line4, after: snap(p, update(p, m, or, measured(p, 0, [8, 12, 10, 20, 40, 20])))}
})
T("08", ["NodeBuilder.addBlock.B1", "NodeBuilder.isCovered.B1", "HeightMapBlock.setMeasuredHeight.B1", "HeightMapBlock.updateHeight.B1", "HeightMapBlock.toString.B1"], [3, 3, 3, 3, 3, 3], (p, v) => {
  const d = doc(p, [3, 3, 3, 3, 3, 3], v), or = oracle(p, d)
  const m = build(p, d, or, [{k: "w", at: 4, block: true, side: -1, w: {key: "a", h: 10}}, {k: "r", at: 4, to: 11, block: true, w: {key: "b", h: 40}},
    {k: "w", at: 11, block: true, side: 1, w: {key: "c", h: 15}}, {k: "w", at: 16, block: true, side: 1, w: {key: "d", h: 20}},
    {k: "r", at: 16, to: 19, block: true, w: {key: "e", h: 50}}, {k: "w", at: 19, block: true, side: -1, w: {key: "f", h: 10}}])
  return {pre: snap(p, m), after: snap(p, update(p, m, or, measured(p, 4, [5, 5, 5, 5, 10, 5])))}
})
T("09", ["NodeBuilder.enterLine.B1", "NodeBuilder.ensureLine.B1", "NodeBuilder.addBlock.B1", "NodeBuilder.finish.B1", "HeightMapGap.toString.B1", "HeightMapBranch.replace.B2"], [0, 0, 0, 0, 0], (p, v) => {
  const d = doc(p, [0, 0, 0, 0, 0], v), or = oracle(p, d)
  const m = build(p, d, or, [{k: "w", at: 1, block: true, side: -1, w: {key: "a", h: 10}}, {k: "r", at: 2, to: 2, block: true, w: {key: "b", h: 20}},
                             {k: "w", at: 3, block: true, side: 1, w: {key: "c", h: 30}}])
  const pre = snap(p, m)
  return {pre, ...snap(p, apply(p, m, [], d, oracle(p, rep(p, d, 1, 3, ["y"])), cr(p, 1, 3, 1, 2)))}
}, ["ascii"])
T("10", ["HeightMapBranch.replace.B2", "mergeGaps.B1", "HeightMapGap.decompose.B1", "HeightMap.applyChanges.B5"], [10, 10, 10, 10], (p, v) => {
  const d = doc(p, [10, 10, 10, 10], v), or = oracle(p, d), m = build(p, d, or, [{k: "r", at: 16, to: 27}])
  const pre = p.s("map.toString", {of: m})
  return {pre, ...snap(p, apply(p, m, [], d, oracle(p, rep(p, d, 5, 38, ["yyy"])), cr(p, 5, 38, 5, 8)))}
})
T("11", ["HeightMap.applyChanges.B2", "HeightMap.applyChanges.B3", "HeightMapBranch.replace.B2", "NodeBuilder.point.B3", "HeightMapText.toString.B1"], [10, 10, 10], (p, v) => {
  const d = doc(p, [10, 10, 10], v), or = oracle(p, d), m = build(p, d, or, [{k: "r", at: 2, to: 5}, {k: "w", at: 24, w: {h: 20}}])
  const pre = p.s("map.toString", {of: m})
  return {pre, ...snap(p, apply(p, m, [decoSet(p, [{k: "r", at: 2, to: 5}, {k: "w", at: 12, w: {h: 20}}])], d, oracle(p, rep(p, d, 10, 22, [])), cr(p, 10, 22, 10, 10)))}
})
T("12", ["HeightMapGap.updateHeight.B1", "HeightMapGap.updateHeight.B2"], [10, 10, 10, 10], (p, v) => {
  const d = doc(p, [10, 10, 10, 10], v), or = oracle(p, d)
  const r = flagged(p, () => update(p, build(p, d, or), or, measured(p, 11, [28, 14, 5])))
  return {...snap(p, r.r), flag: r.flag}
})
T("13", ["HeightMapText.replace.B1", "NodeBuilder.blankContent.B1", "HeightMap.setHeight.B1", "replace.B1", "heightChangeFlag.B1"], [10, 10, 10], (p, v) => {
  const d = doc(p, [10, 10, 10], v), or = oracle(p, d)
  const m = update(p, build(p, d, or), or, measured(p, 0, [12, 12, 12]))
  const d2 = rep(p, d, 21, 21, ["!"])
  const m2 = apply(p, m, [], d, p.s("oracle.setDoc", {of: or, doc: d2}), cr(p, 21, 21, 21, 22))
  const mid = snap(p, m2)
  const r = flagged(p, () => update(p, m2, or, measured(p, 0, [12, 12, 12])))
  return {mid, ...snap(p, r.r), flag: r.flag}
})
T("14", ["HeightMapBranch.updateHeight.B1", "HeightMapBranch.balanced.B1", "HeightMapBranch.replace.B1"], new Array(100).fill(10), (p, v) => {
  const d = doc(p, new Array(100).fill(10), v), or = oracle(p, d)
  const m = update(p, build(p, d, or), or, measured(p, 0, new Array(100).fill(12)))
  const i1 = p.s("map.info", {of: m})
  const m2 = update(p, m, or, measured(p, 55, new Array(90).fill(10)))
  return {i1, i2: p.s("map.info", {of: m2}), depth: p.s("map.depth", {of: m2})}
})
T("15", ["HeightMap.of.B2", "HeightMap.of.B3", "HeightMapBranch.replace.B2"], new Array(100).fill(30), (p, v) => {
  const d = doc(p, new Array(100).fill(30), v), or = oracle(p, d)
  const m = update(p, build(p, d, or), or, measured(p, 0, new Array(100).fill(15)))
  const a = {i: p.s("map.info", {of: m}), depth: p.s("map.depth", {of: m})}
  const d2 = rep(p, d, 0, 31 * 80, [])
  const m2 = apply(p, m, [], d, oracle(p, d2), cr(p, 0, 31 * 80, 0, 0))
  const b = {i: p.s("map.info", {of: m2}), depth: p.s("map.depth", {of: m2})}
  const len = 31 * 20 - 1
  const d3 = rep(p, d2, len, len, "\nfoo".repeat(200).split("\n"))
  const m3 = apply(p, m2, [], d2, oracle(p, d3), cr(p, len, len, len, len + 800))
  const m4 = update(p, m3, p.s("oracle.setDoc", {of: or, doc: d3}), measured(p, len + 1, new Array(200).fill(10)))
  return {a, b, c: {i: p.s("map.info", {of: m4}), depth: p.s("map.depth", {of: m4})}}
})
T("16", ["HeightMap.applyChanges.B5", "HeightMapBranch.replace.B2", "HeightMapBranch.decomposeLeft.B1", "HeightMapBranch.decomposeRight.B1"], [3, 3, 3], (p, v) => {
  const d = doc(p, [3, 3, 3], v), or = oracle(p, d), m = update(p, build(p, d, or), or, measured(p, 0, [10, 10, 10]))
  const i1 = p.s("map.info", {of: m})
  const d2 = rep(p, d, 3, 3, ["", ""])
  const m2 = apply(p, m, [], d, p.s("oracle.setDoc", {of: or, doc: d2}), cr(p, 3, 3, 3, 4))
  const mid = snap(p, m2)
  return {i1, mid, ...snap(p, update(p, m2, or, measured(p, 0, [10, 10, 10, 10])))}
})
T("17", ["HeightMap.applyChanges.B5", "HeightMapBranch.replace.B2", "HeightMapBranch.decomposeLeft.B1", "HeightMapBranch.decomposeRight.B1"], [3, 3, 3], (p, v) => {
  const d = doc(p, [3, 3, 3], v), or = oracle(p, d), m = update(p, build(p, d, or), or, measured(p, 0, [10, 10, 10]))
  const d2 = rep(p, d, 5, 5, ["foo", "bar", "baz", "bug"]), or2 = oracle(p, d2)
  const m2 = apply(p, m, [], d, or2, cr(p, 5, 5, 5, 20))
  const mid = snap(p, m2)
  return {mid, ...snap(p, update(p, m2, or2, measured(p, 0, [10, 10, 10, 10, 10, 10])))}
})
T("18", ["HeightMapGap.updateHeight.B1", "HeightMapBranch.replace.B2", "mergeGaps.B1", "HeightMapGap.decompose.B1", "HeightMapGap.replace.B1", "HeightMapBranch.toString.B1"], [9, 9, 9, 9, 9, 9, 9], (p, v) => {
  const d = doc(p, [9, 9, 9, 9, 9, 9, 9], v), or = oracle(p, d), m = update(p, build(p, d, or), or, measured(p, 20, [10, 10, 10]))
  const pre = p.s("map.toString", {of: m})
  return {pre, ...snap(p, apply(p, m, [decoSet(p, [{k: "r", at: 15, to: 55}])], d, oracle(p, d), cr(p, 15, 55, 15, 55)))}
})
T("19", ["HeightMapGap.blockAt.B2", "BlockInfo.type.B1", "BlockInfo.bottom.B1"], [3, 3, 3, 3, 3], (p, v) => {
  const d = doc(p, [3, 3, 3, 3, 3], v), or = oracle(p, d), m = build(p, d, or)
  const b1 = p.s("map.blockAt", {of: m, height: 0, oracle: or, top: 0, offset: 0})
  const h2 = p.s("add", {of: [p.s("item", {of: p.s("block.info", {of: b1}), index: "bottom"}), 1]})
  return {b1: p.s("block.info", {of: b1}), b2: blockAt(p, m, or, h2), b3: blockAt(p, m, or, 1e9), i: p.s("map.info", {of: m})}
})
T("20", ["HeightMapBranch.blockAt.B1", "HeightMapText.mainBlock.B1", "HeightMapBlock.blockAt.B1"], [3, 3, 3, 3], (p, v) => {
  const d = doc(p, [3, 3, 3, 3], v), or = oracle(p, d), m = update(p, build(p, d, or), or, measured(p, 0, [10, 20, 10, 30]))
  return [-100, 39, 77].map(h => blockAt(p, m, or, h))
})
T("21", ["HeightMapBranch.blockAt.B1", "BlockType.WidgetBefore.B1", "BlockType.WidgetRange.B1", "BlockType.WidgetAfter.B1", "HeightMapBlock.mainBlock.B1"], [3, 3, 3, 3], (p, v) => {
  const d = doc(p, [3, 3, 3, 3], v), or = oracle(p, d)
  const m = build(p, d, or, [{k: "w", at: 4, block: true, side: -1, w: {key: "a", h: 100}}, {k: "r", at: 8, to: 11, block: true, w: {key: "b", h: 30}},
                             {k: "w", at: 15, block: true, side: 1, w: {key: "c", h: 0}}])
  return {s: p.s("map.toString", {of: m}), blocks: [0, 15, 100, 114, 115, 129, 130, 143, 160, 168, 1e9].map(h => blockAt(p, m, or, h))}
})
T("22", ["HeightMapGap.lineAt.B1", "HeightMapGap.lineAt.B3", "HeightMapGap.blockAt.B2"], [3, 3, 3, 3], (p, v) => {
  const d = doc(p, [3, 3, 3, 3], v), or = oracle(p, d), m = build(p, d, or)
  return {byPos: [0, 4, 15].map(x => lineAt(p, m, or, x)), byHeight: [0, 15, 1e9].map(x => lineAt(p, m, or, x, "ByHeight")), i: p.s("map.info", {of: m})}
})
T("23", ["HeightMapBranch.lineAt.B1", "HeightMapBranch.lineAt.B2", "HeightMapText.mainBlock.B1", "HeightMapBlock.lineAt.B1"], [3, 3, 3, 3], (p, v) => {
  const d = doc(p, [3, 3, 3, 3], v), or = oracle(p, d), m = update(p, build(p, d, or), or, measured(p, 0, [10, 10, 20, 10]))
  return {byPos: [0, 9].map(x => lineAt(p, m, or, x)), byHeight: [9, 39].map(x => lineAt(p, m, or, x, "ByHeight"))}
})
T("24", ["HeightMapBranch.lineAt.B3", "BlockInfo.type.B2", "BlockInfo.join.B1", "HeightMap.of.B4", "HeightMapBlock.lineAt.B1"], [3, 3, 3, 3], (p, v) => {
  const d = doc(p, [3, 3, 3, 3], v), or = oracle(p, d)
  const m = build(p, d, or, [{k: "w", at: 4, block: true, side: -1, w: {key: "a", h: 100}}, {k: "r", at: 7, to: 8, block: true, w: {key: "b", h: 30}},
                             {k: "w", at: 15, block: true, side: 1, w: {key: "c", h: 0}}])
  return {s: p.s("map.toString", {of: m}), byPos: [4, 5, 7, 11, 12].map(x => lineAt(p, m, or, x)),
          byHeight: [15, 16, 100, 158, 1e9].map(x => lineAt(p, m, or, x, "ByHeight")), i: p.s("map.info", {of: m})}
})

// --- the seeded random section
function randomCase(k: number): Case {
  const r = rng(SEED + k)
  const nLines = 4 + r.int(37), lens = Array.from({length: nLines}, () => r.int(31))
  const variant = r.chance(0.5) ? "astral" : "ascii"
  const starts: number[] = []
  let at = 0
  for (const n of lens) { starts.push(at); at += n + 1 }
  const len = at - 1
  const bad = variant == "astral" ? inside(lens) : new Set<number>()
  const ok = (x: number) => !bad.has(x)
  const pos = () => { let x: number; do x = r.int(len + 1); while (!ok(x)); return x }
  const ds: DS[] = []
  for (let i = r.int(7); i > 0; i--) {
    const kind = r.int(5), li = r.int(nLines)
    if (kind == 0) ds.push({k: "w", at: pos(), side: r.pick([-1, 1]), w: {key: "k" + i, h: r.pick([-1, 0, 3, 5, 12, 27]), br: r.pick([0, 0, 1, 2])}})
    else if (kind == 1) ds.push(r.chance(0.5) ? {k: "w", at: starts[li], block: true, side: -1, w: {key: "k" + i, h: r.pick([-1, 0, 13.5, 30])}}
                                              : {k: "w", at: starts[li] + lens[li], block: true, side: 1, w: {key: "k" + i, h: r.pick([-1, 3, 20])}})
    else if (kind == 2) { const a = pos(), b = pos(); ds.push({k: "r", at: Math.min(a, b), to: Math.max(a, b)}) }
    else if (kind == 3) { const lj = Math.min(nLines - 1, li + r.int(3)); ds.push({k: "r", at: starts[li], to: starts[lj] + lens[lj], block: true, ...(r.chance(0.5) ? {w: {key: "k" + i, h: 27}} : {})}) }
    else { const a = pos(), b = pos(); if (a != b) ds.push({k: "m", at: Math.min(a, b), to: Math.max(a, b)}) }
  }
  const mFrom = starts[r.int(nLines)], mHeights = Array.from({length: 1 + r.int(12)}, () => r.chance(0.25) ? -(1 + r.int(5)) : 8 + r.int(23))
  if (mHeights[mHeights.length - 1] < 0) mHeights.push(14)
  const changes: any[] = []
  for (let i = r.int(4), last = -1; i > 0; i--) {
    const a = pos(); if (a <= last) continue
    const b = Math.min(len, a + r.int(8)); if (!ok(b)) continue
    changes.push({from: a, to: b, insert: r.pick(["", "q", "ab\ncd", "\n", "zzzzzzzzzzzz"])}); last = b
  }
  return {name: "random." + k, variants: [variant], lens, seed: SEED + k, behaviors: ["HeightMap.applyChanges.B1", "HeightMap.applyChanges.B5", "HeightMap.applyChanges.B6",
    "NodeBuilder.B1", "HeightMapBranch.replace.B2", "HeightMapBranch.updateHeight.B1", "HeightMapGap.updateHeight.B1", "HeightMapBranch.lineAt.B1", "HeightMapBranch.forEachLine.B1"],
    run: (p, v) => {
      const d = doc(p, lens, v), or = oracle(p, d)
      const set = decoSet(p, ds)
      const m0 = p.s("map.applyChanges", {of: p.s("map.empty"), decorations: [set], oldDoc: p.s("text.empty"), oracle: or, changes: fullChange(p, d)})
      const m = update(p, m0, or, measured(p, mFrom, mHeights))
      const first = {...snap(p, m), each: forEach(p, m, or, 0, len)}
      const cs = p.s("changes.of", {changes, length: p.s("text.length", {of: d})})
      const d1 = p.s("changes.apply", {of: cs, doc: d}), or1 = oracle(p, d1)
      const set1 = p.s("deco.map", {of: set, changes: cs})
      const f = flagged(p, () => apply(p, m, [set1], d, or1, p.s("changes.ranges", {of: cs})))
      const m2 = update(p, f.r, or1, measured(p, 0, [16, 16, 16]))
      return {first, edited: {...snap(p, f.r), flag: f.flag}, measured: {...snap(p, m2), blocks: [0, 30, 100, 1e9].map(h => blockAt(p, m2, or1, h))}}
    }} as Case & {seed: number}
}
for (let k = 0; k < RANDOM; k++) add(randomCase(k))

// --- run (a .ts file under tsx is CommonJS: no top-level await)
async function main() {
  // every program is built and checked before the browser opens
  const built: {item: string, behaviors: string[], input: any}[] = [], errors: string[] = []
  for (const c of cases) {
    for (const v of c.variants ?? AA) {
      const p = new P()
      const out = c.run(p, v)
      if (v == "astral" && c.lens) try { checkPositions(c.name, p.steps, inside(c.lens)) } catch (e: any) { errors.push(e.message) }
      const input: any = {case: c.name, ...(v != "none" ? {variant: v} : {}), ...(c.test ? {test: c.test} : {}),
                          ...((c as any).seed !== undefined ? {seed: (c as any).seed} : {}), steps: p.steps, out}
      const behaviors = pre(c.behaviors)
      for (const id of behaviors) if (!ITEM.has(id)) errors.push(`${c.name}: no behavior ${id}`)
      built.push({item: ITEM.get(behaviors[0])!, behaviors, input})
    }
  }
  if (errors.length) throw new Error(errors.join("\n"))
  const b = await openBrowser({crate: "ferrum-view", chunk: "heights"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(join(BASE, "fixtures", "heights.jsonl"))
  for (const f of built) {
    const input = {engine, ...f.input}
    write(f.item, f.behaviors, input, b.run(input))
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
