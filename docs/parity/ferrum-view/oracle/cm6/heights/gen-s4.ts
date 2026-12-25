// S4 generator of chunk `heights` (ferrum-view), part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "heights
// matcher, part 1"): the fixtures the S4 matcher run wrote to settle the entries of
// docs/parity/ferrum-view/raw/heights-blind.jsonl whose `cm6` is in heightmap.ts and to reach the coverage sites of
// heightmap.ts that gen-1.ts and gen-2.ts left unreached. It appends to docs/parity/ferrum-view/fixtures/heights.jsonl
// after gen-2.ts's F0435 (fixtureWriter(path, false), ids from F0436); oracle/cm6/order.json runs it after gen-2.ts,
// and part 2's gen-s4-2.ts after it. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-s4.ts
// (DRY=1 prints each case's output instead of writing it.) Each fixture is a program of interp.ts (its header documents
// every op), built here as data and run in the page of tools/cm6/browser.ts (linux), each program in a fresh document
// and realm. Case names start with "s4.". No expected value is written here.
//
// Variants (descriptive key `variant`), as gen-1.ts: ascii, astral (a line of n >= 3 code units ends in U+1D400, the
// same UTF-16 lengths, no position inside the pair: checked), cluster, u2028, u2028sep, crlf, cr. The case
// s4.astral.wrapEstimate holds its own mixed document (variant "mixed"); the view cases have none.
//
// Seed: none: every case is fixed (no draw from rng). The input of s4.of.rebalanceNoBreak was found by a search over
// seeded random block-widget documents (rng of "@harness/lib", seed 27) whose result is written here as data
// (oracle/cm6/heights/probe-s4-of-search.ts).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a line of length 0 between block widgets (s4.of.rebalanceNoBreak), an empty decoration set rebuilt
//     into a gap (s4.gap.replace.*);
//   single element / many: one widget on one line of a gap, a 1000-line view document (s4.viewport.*);
//   equal and duplicate elements: two block widgets at one position (s4.of.rebalanceNoBreak: before and after at 0, 1);
//   adjacent, overlapping, nested: a replaced range over two line breaks next to block widgets (s4.lines.joined);
//   boundaries: the first and last line of a gap (s4.gap.replace.first, .last), the viewport's end inside a replaced
//     range and inside a block widget, heights -5 and 1e9;
//   consumer and extreme values: estimatedHeight 0 and 3 with lineBreaks (s4.inline.smallHeightBreaks), a block
//     widget's lineBreaks 3 (s4.block.lineBreaks), a 2000 px block widget;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the variants above; 40 astral characters and 40 combining
//     clusters in one wrapped line (s4.astral.wrapEstimate);
//   100 times the typical size: the 1000-line and 400-line view documents (s4.viewport.*).
import {fixtureWriter} from "@harness/lib"
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join} from "node:path"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
  .filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk === "heights").map(r => [r.id, r.item_id]))
const FIRST_ID = 436

type V = {$: string}
class P {
  steps: any[] = []
  private i = 0
  s(op: string, args: any = {}): V { const as = "v" + this.i++; this.steps.push({op, ...args, as}); return {$: as} }
  do(op: string, args: any = {}) { this.steps.push({op, ...args}) }
}

const ALL = ["ascii", "astral", "crlf", "cr", "u2028sep", "u2028", "cluster"]
const AA = ["ascii", "astral"]
function lineText(n: number, v: string): string {
  if (n >= 3 && v == "astral") return "x".repeat(n - 2) + "\u{1D400}"
  if (n >= 3 && v == "cluster") return "x".repeat(n - 2) + "é"
  if (n >= 3 && v == "u2028") return "x".repeat(n - 1) + " "
  return "x".repeat(n)
}
function doc(p: P, lens: number[], v: string): V {
  const lines = lens.map(n => lineText(n, v))
  if (v == "crlf") return p.s("text.doc", {text: lines.join("\r\n")})
  if (v == "cr") return p.s("text.doc", {text: lines.join("\r")})
  if (v == "u2028sep") return p.s("text.doc", {text: lines.join(" "), lineSeparator: " "})
  return p.s("text.of", {lines})
}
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
const total = (lens: number[]) => lens.reduce((a, b) => a + b, 0) + lens.length - 1

const oracle = (p: P, d: V, wrap = false): V => p.s("oracle.setDoc", {of: p.s("oracle.new", {lineWrapping: wrap}), doc: d})
type W = {key?: string, h?: number, br?: number}
const widget = (p: P, w: W, block?: boolean): V =>
  p.s("widget", {key: w.key ?? "w", ...(w.h !== undefined ? {estimatedHeight: w.h} : {}),
                 ...(w.br !== undefined ? {lineBreaks: w.br} : {}), ...(block ? {block: true} : {})})
/** A block or inline widget decoration range at `at`. */
const wRange = (p: P, at: number, side: number, w: W, block: boolean): V =>
  p.s("deco.range", {of: p.s("deco.widget", {widget: widget(p, w, block), side, ...(block ? {block: true} : {})}), from: at})
const rRange = (p: P, from: number, to: number): V => p.s("deco.range", {of: p.s("deco.replace"), from, to})
const decoSet = (p: P, ranges: V[]): V => p.s("deco.set", {of: ranges, sort: true})
const fullChange = (p: P, d: V): V =>
  p.s("list", {of: [p.s("changedRange", {fromA: 0, toA: 0, fromB: 0, toB: p.s("text.length", {of: d})})]})
const build = (p: P, d: V, or: V, set: V): V =>
  p.s("map.applyChanges", {of: p.s("map.empty"), decorations: [set], oldDoc: p.s("text.empty"), oracle: or, changes: fullChange(p, d)})
const q = (op: string, a: any) => ({op, ...a})
const lineAt = (p: P, m: V, or: V, value: number | V, type = "ByPos") =>
  p.s("block.info", {of: q("map.lineAt", {of: m, value, type, oracle: or, top: 0, offset: 0})})
const blockAt = (p: P, m: V, or: V, height: number | V) =>
  p.s("block.info", {of: q("map.blockAt", {of: m, height, oracle: or, top: 0, offset: 0})})
const forEach = (p: P, m: V, or: V, from: number, to: number) =>
  p.s("let", {value: q("map", {over: q("map.forEachLine", {of: m, from, to, oracle: or, top: 0, offset: 0}), as: "b", do: q("block.info", {of: {$: "b"}})})})
const snap = (p: P, m: V) => ({s: p.s("map.toString", {of: m}), i: p.s("map.info", {of: m}), t: p.s("map.tree", {of: m})})

type Case = {name: string, variants?: string[], lens?: number[], behaviors: string[], run: (p: P, v: string) => any}
const cases: Case[] = []
const add = (c: Case) => cases.push(c)
const pre = (xs: string[]) => xs.map(x => "view." + x)

// ===== HeightMap.of: the right side's split of a branch without a line break (heightmap.ts:231-234, coverage sites
// :233 and :234). Eight lines with block widgets before line starts and after line ends (estimatedHeight 10); deleting
// the line break at 3 rebuilds the map through HeightMapBranch.replace, whose node list holds a no-break subtree on
// its heavy right side.
{
  const lens = [0, 0, 1, 4, 1, 1, 0, 2]
  const ds: [number, number][] = [[0, -1], [0, 1], [1, -1], [1, 1], [2, -1], [3, 1], [4, -1], [8, 1], [9, -1], [12, 1], [13, -1], [14, -1]]
  add({name: "s4.of.rebalanceNoBreak", lens, behaviors: ["HeightMap.of.B3", "HeightMap.of.B2", "HeightMap.of.B4", "HeightMapBranch.replace.B2",
    "HeightMap.applyChanges.B5", "HeightMapBranch.lineAt.B3", "HeightMapBranch.forEachLine.B2"], run: (p, v) => {
    const d = doc(p, lens, v), or = oracle(p, d)
    const set = decoSet(p, ds.map(([at, side], i) => wRange(p, at, side, {key: "b" + i, h: 10}, true)))
    const m0 = build(p, d, or, set)
    const before = {...snap(p, m0), depth: p.s("map.depth", {of: m0})}
    const cs = p.s("changes.of", {changes: [{from: 3, to: 4}], length: p.s("text.length", {of: d})})
    const d1 = p.s("changes.apply", {of: cs, doc: d}), or1 = oracle(p, d1)
    const set1 = p.s("deco.map", {of: set, changes: cs})
    p.s("flag.clear")
    const m1 = p.s("map.applyChanges", {of: m0, decorations: [set1], oldDoc: d, oracle: or1, changes: p.s("changes.ranges", {of: cs})})
    const flag = p.s("flag.get")
    const len1 = total(lens) - 1
    return {before, after: {...snap(p, m1), depth: p.s("map.depth", {of: m1}), flag,
      lines: forEach(p, m1, or1, 0, len1), at3: lineAt(p, m1, or1, 3), atEnd: lineAt(p, m1, or1, len1)}}
  }})
}

// ===== HeightMapGap.replace with nodes that start or end in a text line (heightmap.ts:428-429, :433-434, coverage
// sites :428, :429, :433, :434): a map built without decorations is one gap; a decoration set that gains an inline
// widget (estimatedHeight 20) is applied over the widget's lines as EditorView.update does for a height-relevant
// decoration change (ChangedRange over the same document).
{
  const lens = [3, 3, 3, 3, 3, 3, 3, 3, 3, 3]
  const st = starts(lens)
  for (const [name, wLine, fromLine, toLine] of [
    ["middle", 4, 4, 4], ["middleTwoLines", 4, 4, 5], ["first", 0, 0, 0], ["last", 9, 9, 9], ["twoLinesWidgetOnSecond", 5, 4, 5],
  ] as [string, number, number, number][]) {
    add({name: "s4.gap.replace." + name, lens, variants: ALL, behaviors: ["HeightMapGap.replace.B1", "HeightMap.applyChanges.B5",
      "HeightMap.applyChanges.B6", "NodeBuilder.blankContent.B1", "NodeBuilder.addLineDeco.B1"], run: (p, v) => {
      const d = doc(p, lens, v), or = oracle(p, d)
      const m0 = build(p, d, or, decoSet(p, []))
      const before = snap(p, m0)
      const set = decoSet(p, [wRange(p, st[wLine] + 1, 1, {key: "w", h: 20}, false)])
      const from = st[fromLine], to = st[toLine] + lens[toLine]
      p.s("flag.clear")
      const m1 = p.s("map.applyChanges", {of: m0, decorations: [set], oldDoc: d, oracle: or,
        changes: p.s("list", {of: [p.s("changedRange", {fromA: from, toA: to, fromB: from, toB: to})]})})
      const flag = p.s("flag.get")
      return {before, after: {...snap(p, m1), flag, lines: forEach(p, m1, or, 0, total(lens)),
        byHeight: [0, 60, 70, 1e9].map(h => lineAt(p, m1, or, h, "ByHeight"))}}
    }})
  }
}

// ===== Line blocks joined by block widgets and by an inline replace over line breaks, partly measured (blind entries
// of view.cm6.023, 024, 025, 155: heightmap.ts:282, :379-391, :410, :510-515, :524-526).
{
  const lens = [5, 5, 5, 5, 5, 5, 5]
  const st = starts(lens)
  add({name: "s4.lines.joined", lens, behaviors: ["HeightMapBranch.lineAt.B3", "HeightMapBranch.forEachLine.B2", "HeightMapBranch.forEachLine.B1",
    "HeightMapBlock.lineAt.B1", "HeightMapBranch.blockAt.B1", "HeightMapBlock.blockAt.B1", "HeightMapGap.blockAt.B2", "HeightMapGap.forEachLine.B1",
    "BlockInfo.type.B2", "BlockInfo.type.B3", "NodeBuilder.span.B1", "HeightMapText.updateHeight.B1"], run: (p, v) => {
    const d = doc(p, lens, v), or = oracle(p, d)
    // a replace from 2 into line 2 to 2 into line 4 (two line breaks), block widgets before and after line 6
    const set = decoSet(p, [rRange(p, st[1] + 2, st[3] + 2), wRange(p, st[5], -1, {key: "a", h: 30}, true),
                            wRange(p, st[5] + lens[5], 1, {key: "b", h: 20}, true)])
    const m0 = build(p, d, or, set)
    const built = {...snap(p, m0), lines: forEach(p, m0, or, 0, total(lens))}
    // measured: line 1 (16 px), the joined line 2-4 (space above 4, then 18 px); the rest stays estimated
    const m1 = p.s("map.updateHeight", {of: m0, oracle: or, offset: 0, force: false, measured: p.s("measured.new", {from: 0, heights: [16, -4, 18]})})
    const hs = [-5, 0, 15, 17, 19, 33, 40, 50, 80, 100, 1e9]
    return {built, measured: {...snap(p, m1), lines: forEach(p, m1, or, 0, total(lens)),
      part: forEach(p, m1, or, st[2] + 1, st[5] + 1),
      byHeight: hs.map(h => lineAt(p, m1, or, h, "ByHeight")), blocks: hs.map(h => blockAt(p, m1, or, h)),
      byPos: [st[1] + 3, st[2] + 1, st[3] + 3, st[5], st[5] + 5].map(x => lineAt(p, m1, or, x))}}
  }})
}

// ===== A block widget's lineBreaks is not read; an inline one's is (view.cm6.137, heightmap.ts:649-651)
{
  const lens = [10, 10, 10]
  const st = starts(lens)
  add({name: "s4.block.lineBreaks", lens, behaviors: ["WidgetType.lineBreaks.B1", "NodeBuilder.point.B2", "NodeBuilder.point.B1",
    "NodeBuilder.addBlock.B1", "BlockInfo.widgetLineBreaks.B1"], run: (p, v) => {
    const d = doc(p, lens, v), or = oracle(p, d)
    const set = decoSet(p, [wRange(p, st[0] + lens[0], 1, {key: "block", h: 20, br: 3}, true),
                            wRange(p, st[1] + 4, 1, {key: "inline", h: 20, br: 3}, false)])
    const m = build(p, d, or, set)
    return {...snap(p, m), lines: forEach(p, m, or, 0, total(lens)), byPos: [0, st[1], st[2]].map(x => lineAt(p, m, or, x)),
      element: blockAt(p, m, or, 20)}
  }})
}

// ===== Zero-length inline widgets with a small height: lineBreaks makes them height-relevant (view.cm6.136, 137,
// heightmap.ts:609, :644-652; decoration.ts:342-343)
{
  const lens = [10, 10, 10, 10, 10]
  const st = starts(lens)
  add({name: "s4.inline.smallHeightBreaks", lens, behaviors: ["NodeBuilder.point.B1", "NodeBuilder.point.B2", "WidgetType.lineBreaks.B1",
    "WidgetType.estimatedHeight.B1", "NodeBuilder.addLineDeco.B1", "HeightMapText.updateHeight.B4", "BlockInfo.widgetLineBreaks.B1"], run: (p, v) => {
    const d = doc(p, lens, v), or = oracle(p, d)
    const set = decoSet(p, [wRange(p, st[0] + 4, 1, {key: "a", h: 0, br: 1}, false), wRange(p, st[1] + 4, 1, {key: "b", h: 3, br: 2}, false),
                            wRange(p, st[2] + 4, 1, {key: "c", h: 3, br: 0}, false), wRange(p, st[3] + 4, 1, {key: "d", h: -1, br: 1}, false)])
    const relevant = ["a", "b", "c", "d"].map((k, i) => p.s("deco.point", {of: p.s("deco.widget", {widget: widget(p, {key: k, h: [0, 3, 3, -1][i], br: [1, 2, 0, 1][i]}), side: 1})}))
    const m = build(p, d, or, set)
    return {relevant, ...snap(p, m), lines: forEach(p, m, or, 0, total(lens))}
  }})
}

// ===== Estimates count UTF-16 code units (view.cm6.026, 152: heightmap.ts:31, :144, :368-375): under wrapping, a line
// of 40 astral characters (80 code units), 40 ASCII characters, 80 ASCII characters and 40 clusters "e" + U+0301 (80
// code units), as text lines (an inline widget of estimatedHeight 5 at each line start) and as one gap.
add({name: "s4.astral.wrapEstimate", variants: ["mixed"], behaviors: ["HeightOracle.heightForLine.B2", "HeightOracle.heightForGap.B2",
  "HeightMapGap.heightMetrics.B2", "HeightMapText.updateHeight.B4", "HeightMapGap.lineAt.B3", "HeightMapGap.forEachLine.B1", "BlockInfo.join.B1",
  "BlockInfo.length.B1", "HeightMapBranch.lineAt.B3"], run: p => {
  const lines = ["\u{1D400}".repeat(40), "x".repeat(40), "x".repeat(80), "é".repeat(40)]
  const lens = [80, 40, 80, 80], st = starts(lens)
  const d = p.s("text.of", {lines})
  const out: any = {}
  for (const wrap of [true, false]) {
    const or = oracle(p, d, wrap)
    const lined = build(p, d, or, decoSet(p, [...st.map((s, i) => wRange(p, s, 1, {key: "i" + i, h: 5}, false)),
                                              wRange(p, st[0] + lens[0], 1, {key: "after", h: 10}, true)]))
    const gap = build(p, d, or, decoSet(p, []))
    out[wrap ? "wrap" : "nowrap"] = {
      lined: {...snap(p, lined), lines: forEach(p, lined, or, 0, total(lens)), first: lineAt(p, lined, or, 0)},
      gap: {...snap(p, gap), lines: forEach(p, gap, or, 0, total(lens)), byPos: st.map(s => lineAt(p, gap, or, s)),
            heightForLine: lens.map(length => p.s("oracle.heightForLine", {of: or, length})),
            heightForGap: [p.s("oracle.heightForGap", {of: or, from: 0, to: lens[0]}), p.s("oracle.heightForGap", {of: or, from: st[1], to: st[1] + lens[1]}),
                           p.s("oracle.heightForGap", {of: or, from: st[3], to: st[3] + lens[3]})]}}
  }
  return out
}})

// ===== Views: the viewport's ends are line block ends from the height map (blind entries of view.cm6.003,
// heightmap.ts:22-33, :381-390, :510-515)
type VC = {name: string, behaviors: string[], item: string, run: (p: P) => any}
const views: VC[] = []
const lines1000 = (p: P) => p.s("concat", {of: [p.s("repeat", {text: "x\n", count: 999}), "x"]})
const lastBlock = (p: P, view: V) => {
  const ls = p.s("view.viewportLineBlocks", {view})
  return {count: p.s("count", {of: ls}), last: p.s("block.info", {of: p.s("item", {of: p.s("slice", {of: ls, start: -1}), index: 0})})}
}
const measure = (p: P, view: V, top?: number) => {
  if (top !== undefined) p.do("view.scroll", {view, top})
  p.do("view.requestMeasure", {view}); p.do("clock.advance", {ms: 16})
}
views.push({name: "s4.viewport.replacedEnd", item: "view.cm6.003", behaviors: ["ViewState.getViewport.B1", "EditorView.viewport.B1",
  "HeightMapBranch.lineAt.B1", "NodeBuilder.span.B1", "ViewState.updateViewportLines.B1"], run: p => {
  const out: any = {}
  for (const [k, from, to] of [["plain", -1, -1], ["replacedAtEnd", 71, 401], ["replacedBefore", 61, 401]] as [string, number, number][]) {
    const exts: V[] = [p.s("ext.height", {px: 300})]
    if (from >= 0) exts.push(p.s("ext.decorations", {set: decoSet(p, [rRange(p, from, to)])}))
    const view = p.s("view.new", {doc: lines1000(p), extensions: exts, mount: true})
    p.do("clock.advance", {ms: 50})
    out[k] = {viewport: p.s("view.viewport", {view}), visibleBottom: p.s("vs.get", {view, field: "visibleBottom"}), ...lastBlock(p, view)}
    p.do("view.destroy", {view})
  }
  return out
}})
views.push({name: "s4.viewport.blockWidgetEdges", item: "view.cm6.003", behaviors: ["ViewState.getViewport.B1", "EditorView.viewport.B1",
  "HeightMapBranch.lineAt.B3", "HeightMapBranch.blockAt.B1", "ViewState.updateViewportLines.B1"], run: p => {
  const w = (key: string, h: number) => p.s("widget", {key, estimatedHeight: h, domHeight: h, block: true})
  const set = decoSet(p, [p.s("deco.range", {of: p.s("deco.widget", {widget: w("a", 300), block: true, side: -1}), from: 68}),
                          p.s("deco.range", {of: p.s("deco.widget", {widget: w("b", 2000), block: true, side: -1}), from: 600})])
  const view = p.s("view.new", {doc: lines1000(p), extensions: [p.s("ext.height", {px: 300}), p.s("ext.decorations", {set})], mount: true})
  p.do("clock.advance", {ms: 50})
  const top = {viewport: p.s("view.viewport", {view}), visibleBottom: p.s("vs.get", {view, field: "visibleBottom"}), ...lastBlock(p, view)}
  const wTop = p.s("item", {of: p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos: 600})}), index: "top"})
  measure(p, view, 8000)
  const scrolled = {viewport: p.s("view.viewport", {view}), visibleTop: p.s("vs.get", {view, field: "visibleTop"}),
    first: p.s("block.info", {of: p.s("item", {of: p.s("view.viewportLineBlocks", {view}), index: 0})})}
  return {top, widgetLineTop: wTop, scrolled}
}})
views.push({name: "s4.viewport.wrapGap", item: "view.cm6.003", behaviors: ["ViewState.getViewport.B1", "EditorView.viewport.B1",
  "HeightMapGap.blockAt.B1", "HeightMapGap.blockAt.B2", "HeightMapGap.heightMetrics.B1", "HeightMapGap.heightMetrics.B2",
  "HeightMapGap.updateHeight.B1", "HeightMapText.updateHeight.B1"], run: p => {
  const out: any = {}
  for (const wrap of [false, true]) {
    const text = p.s("concat", {of: [p.s("repeat", {text: "x".repeat(150) + "\n", count: 399}), "x".repeat(150)]})
    const exts = [p.s("ext.height", {px: 300}), ...(wrap ? [p.s("ext.lineWrapping")] : [])]
    const view = p.s("view.new", {doc: text, extensions: exts, mount: true})
    p.do("clock.advance", {ms: 50})
    const start = {viewport: p.s("view.viewport", {view}), contentHeight: p.s("view.get", {view, member: "contentHeight"}),
                   oracle: p.s("oracle.fields", {of: p.s("vs.oracle", {view})})}
    measure(p, view, 6000)
    const vt = p.s("vs.get", {view, field: "visibleTop"})
    out[wrap ? "wrap" : "nowrap"] = {start, scrolled: {viewport: p.s("view.viewport", {view}), visibleTop: vt,
      contentHeight: p.s("view.get", {view, member: "contentHeight"}),
      first: p.s("block.info", {of: p.s("item", {of: p.s("view.viewportLineBlocks", {view}), index: 0})}),
      atTop: p.s("block.info", {of: p.s("view.lineBlockAtHeight", {view, height: vt})})}}
    p.do("view.destroy", {view})
  }
  return out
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
  for (const c of views) {
    const p = new P()
    const out = c.run(p)
    const behaviors = pre(c.behaviors)
    for (const id of behaviors) if (!ITEM.has(id)) errors.push(`${c.name}: no behavior ${id}`)
    built.push({item: c.item, behaviors, input: {case: c.name, steps: p.steps, out}})
  }
  if (errors.length) throw new Error(errors.join("\n"))
  const only = process.env.ONLY
  const b = await openBrowser({crate: "ferrum-view", chunk: "heights"})
  const engine = await b.stamp("linux")
  if (process.env.DRY) {
    for (const f of built) if (!only || f.input.case.startsWith(only)) console.log(f.input.case, f.input.variant ?? "", JSON.stringify(await b.run({engine, ...f.input})))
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
