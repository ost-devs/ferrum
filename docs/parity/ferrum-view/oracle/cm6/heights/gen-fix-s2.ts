// Second-sample fix generator of chunk `heights` (ferrum-view) (docs/parity/ferrum-view/cards/spec-auditor.md "heights,
// second sample"): the fixtures the fix run wrote for the second sample's mismatches of the chunk
// (docs/parity/ferrum-view/raw/verify-drawn-5.jsonl) and for the items docs/decisions/ferrum-view.md
// "2026-12-27 · Q173, Q175, Q176 and Q180" and "2026-12-27 · Q172, Q174, Q177, Q178 and Q179" give the chunk. It
// appends to docs/parity/ferrum-view/fixtures/heights.jsonl after gen-mut-8.ts's F0700 (fixtureWriter(path, false), ids
// from F0701); oracle/cm6/order.json runs it after gen-mut-8.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-fix-s2.ts
// (DRY=1 prints each case's output instead of writing it; ONLY=<case prefix> limits a dry run; OUT=<path> writes a
// fresh file there instead.) Each fixture is a program of interp.ts (its header documents every op; this run added
// widget.counted's answers), built here as data and run in the page of tools/cm6/browser.ts (linux), each program in
// a fresh document and realm. Case names start with "s2.". A case that mounts a view mounts it on the page's 600 by 400 px editor (<div id="editor">). No
// expected value is written here.
//
// Variants (descriptive key `variant`): ascii and astral. The unit of text is "x" or U+1D400 (both advance 8 px in
// tools/cm6/browser/ferrum-test.ttf); positions a program passes are computed from the unit's length (unit
// boundaries), except where a case says it runs in ascii only.
//
// Seed: none: every case is fixed (no draw from rng).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the empty height map that HeightMap.empty() gives, as the view's constructor starts from it
//     (s2.q174.*);
//   single element / many: a map of one line (s2.leaf.*, s2.q174.*), a view of two lines (s2.stalePadding);
//   equal and duplicate elements: a query whose from equals to (s2.leaf.*);
//   adjacent, overlapping, nested: a query range that touches the line's start or end only (s2.leaf.*);
//   boundaries: query ends one past the line's end and one before its start (s2.leaf.*);
//   consumer and extreme values: a theme that changes the content's padding (s2.stalePadding);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral (gen-1.ts and gen-2.ts hold the other
//     classes; no decision here reads a line break);
//   100 times the typical size: not exercised (no decision here turns on size);
//   dimensions of the package: replaced ranges (s2.q174.*), a view before and after its first measure, a document
//     taller than VP.MaxDOMHeight (s2.staleScaler.scroll, s2.scaleOne);
//   floating-point edges: a scale that rounds to exactly 1 (s2.scaleOne).
import {fixtureWriter} from "@harness/lib"
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join} from "node:path"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
  .filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk === "heights").map(r => [r.id, r.item_id]))
const FIRST_ID = 701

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

/** A height map built from HeightMap.empty() over the whole of doc, as the view's constructor builds it
 *  (viewstate.ts:180): applyChanges(decorations, Text.empty, oracle, [ChangedRange(0, 0, 0, doc.length)]). */
function emptyMapOver(p: P, lines: string[], wrapping: boolean, decos: V[]) {
  const doc = p.s("text.of", {lines})
  const oracle = p.s("oracle.setDoc", {of: p.s("oracle.new", {lineWrapping: wrapping}), doc})
  const changes = p.s("list", {of: [p.s("changedRange", {fromA: 0, toA: 0, fromB: 0, toB: p.s("text.length", {of: doc})})]})
  const map = p.s("map.applyChanges", {of: p.s("map.empty"), decorations: [p.s("deco.set", {of: decos, sort: true})],
    oldDoc: p.s("text.empty"), oracle, changes})
  return {doc, oracle, map}
}
const each = (p: P, map: V, oracle: V, from: number, to: number) =>
  p.s("map.forEachLine", {of: map, from, to, oracle, top: 0, offset: 0})

type Case = {name: string, variants?: string[], behaviors: string[], run: (p: P, v: string) => any}
const cases: Case[] = []
const add = (c: Case) => cases.push(c)
const pre = (xs: string[]) => xs.map(x => "view." + x)

// ===== verify-drawn-5.jsonl:7: EditorView.documentTop with a padding changed since the last measure
// (editorview.ts:626-628). A theme appended by a dispatch sets .cm-content's padding-top to 20px; the dispatch mounts
// the theme's styles at once, but viewState.paddingTop changes only at the next measure.
add({name: "s2.stalePadding", variants: ["ascii"], behaviors: ["EditorView.documentTop.B1", "EditorView.documentPadding.B1"], run: (p, v) => {
  const view = p.s("view.new", {doc: "a\nb", extensions: [], mount: true})
  p.d("clock.advance", {ms: 50})
  const measured = p.s("view.get", {view, member: "documentTop"})
  p.d("view.dispatch", {view, effects: [p.s("effect.appendConfig", {ext: p.s("ext.theme", {spec: {".cm-content": {paddingTop: "20px"}}})})]})
  const stale = p.s("view.get", {view, member: "documentTop"})
  const stalePadding = p.s("view.get", {view, member: "documentPadding"})
  const pending = p.s("view.measurePending", {view})
  p.d("view.requestMeasure", {view})
  p.d("clock.advance", {ms: 16})
  const after = p.s("view.get", {view, member: "documentTop"})
  const afterPadding = p.s("view.get", {view, member: "documentPadding"})
  return {measured, stale, stalePadding, pending, after, afterPadding}
}})

// ===== verify-drawn-5.jsonl:14: HeightMapBlock.forEachLine on a leaf (heightmap.ts:286-288): a map of one measured
// line of 3 units (height 10), queried past its end, before its start, and touching each end.
add({name: "s2.leaf.forEachLine", behaviors: ["HeightMapBlock.forEachLine.B1"], run: (p, v) => {
  const n = u(v, 3)
  const {oracle, map: m0} = emptyMapOver(p, [UNIT[v].repeat(3)], false, [])
  const map = p.s("map.updateHeight", {of: m0, oracle, offset: 0, force: false,
    measured: p.s("measured.new", {from: 0, heights: [10]})})
  return {tree: p.s("map.tree", {of: map}),
    pastEnd: each(p, map, oracle, n + 1, n + 6), atEnd: each(p, map, oracle, n, n + 6), atEndOnly: each(p, map, oracle, n, n),
    beforeStart: each(p, map, oracle, -5, -1), atStart: each(p, map, oracle, -5, 0), atStartOnly: each(p, map, oracle, 0, 0)}
}})

// ===== raw/heights-mutants.jsonl row 323 (NodeBuilder.point, heightmap.ts:651): an inline widget whose estimatedHeight
// answers 10 at its first read (deco.heightRelevant, decoration.ts:342-343, so point enters its branch) and 2 at its
// second (heightmap.ts:645): len 0, breaks 0, height 2 < 5, so the inline condition is false and nothing is stored.
// A control widget answers 10 at both reads. One line of 10 units, the widget at unit 5.
for (const [tag, answers] of [["disagree", [10, 2]], ["agree", [10, 10]]] as const)
  add({name: `s2.point.reads.${tag}`, behaviors: ["NodeBuilder.point.B2", "NodeBuilder.point.B1", "WidgetType.estimatedHeight.B1"], run: (p, v) => {
    const w = p.s("widget.counted", {key: "w", estimatedHeight: 0, answers: [...answers]})
    const {map} = emptyMapOver(p, [UNIT[v].repeat(10)], false, [p.s("deco.range", {of: p.s("deco.widget", {widget: w}), from: u(v, 5)})])
    return {s: p.s("map.toString", {of: map}), tree: p.s("map.tree", {of: map}), reads: p.s("widget.reads", {of: w})}
  }})

// ===== raw/heights-mutants.jsonl row 571 (ViewState.measure, viewstate.ts:365): a measure that moves heights without
// moving the viewport does not recompute the scaler (viewstate.ts:361-369 run only on a viewport change), so a later
// measure that moves the viewport with UpdateFlag.Height unset computes getViewport's visibleTop and visibleBottom
// through the scaler of the earlier heights. 3000 lines of one unit; a block widget before line 30 estimated 5e6 px and
// drawn 10 px high (inside the first viewport, below the visible part), and one before line 2000 estimated and drawn
// 8e6 px (outside every viewport), so the document is higher than VP.MaxDOMHeight before and after the first measure.
// The first measure shrinks the first widget; then the scroller's scrollTop is set to 20000 and the view measures.
const unitLines = (p: P, v: string, n: number, last: string) => p.s("concat", {of: [p.s("repeat", {text: UNIT[v] + "\n", count: n}), last]})
const blockAt = (p: P, key: string, at: number, est: number, dom: number) => p.s("deco.range", {of: p.s("deco.widget", {
  widget: p.s("widget", {key, estimatedHeight: est, block: true, domHeight: dom}), block: true, side: -1}), from: at})
const settle = (p: P, view: V) => { p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16}) }
add({name: "s2.staleScaler.scroll", behaviors: ["ViewState.measure.B15", "ViewState.updateScaler.B2"], run: (p, v) => {
  const lu = ulen(v) + 1, log = p.s("list", {of: []})
  const view = p.s("view.new", {doc: unitLines(p, v, 3000, "z"), extensions: [p.s("ext.height", {px: 300}),
    p.s("ext.decorations", {set: p.s("deco.set", {of: [blockAt(p, "a", 30 * lu, 5e6, 10), blockAt(p, "b", 2000 * lu, 8e6, 8e6)], sort: true})}),
    p.s("ext.updateLog", {log})], mount: true})
  const scaler0 = p.s("vs.scaler", {view}), viewport0 = p.s("view.viewport", {view})
  p.d("clock.advance", {ms: 50})
  const scaler1 = p.s("vs.scaler", {view}), viewport1 = p.s("view.viewport", {view}), height1 = p.s("vs.get", {view, field: "docHeight"})
  const log1 = p.s("log.take", {of: log})
  p.d("view.scroll", {view, top: 20000})
  settle(p, view)
  return {scaler0, viewport0, scaler1, viewport1, height1, log1, log2: p.s("log.take", {of: log}), scaler2: p.s("vs.scaler", {view}),
    viewport2: p.s("view.viewport", {view}), visibleTop: p.s("vs.get", {view, field: "visibleTop"}), scroller: p.s("view.scroller", {view})}
}})

// ===== raw/heights-mutants.jsonl row 742 (ViewState.lineBlockAtHeight, viewstate.ts:594-597): estimates that are
// decimal fractions make the height map's sums round, so a viewport line's top can lie more than one ulp above the
// previous line's bottom. 30 lines of one unit, a block widget before each line with the estimates of
// probe-fix-s2.ts's case gap (the first list it found with such a pair: lines 14 and 15, the first at line 7's end
// bottom 451.9699999999999, the next top 451.97), read in a detached view before any measure: lineBlockAtHeight at the
// number between them, at the bottom and at the top.
const GAP_ESTIMATES = [75.16, 54.99, 3.61, 47.68, 79.8, 7.18, 9.65, 61.9, 78.25, 90.23, 38.8, 91.93, 51.48, 90.37, 22.98,
  32.6, 16.01, 11.36, 62.8, 40.07, 81.82, 21.61, 26.84, 26.97, 12.49, 68.5, 70.6, 75.45, 99.6, 2.28]
add({name: "s2.lineBlockAtHeight.roundedGap", behaviors: ["ViewState.lineBlockAtHeight.B2", "ViewState.lineBlockAtHeight.B1"], run: (p, v) => {
  const lu = ulen(v) + 1
  const decos = GAP_ESTIMATES.map((h, i) => blockAt(p, "g" + i, i * lu, h, 0))
  const view = p.s("view.new", {doc: unitLines(p, v, GAP_ESTIMATES.length - 1, UNIT[v]), extensions: [
    p.s("ext.decorations", {set: p.s("deco.set", {of: decos, sort: true})})], mount: false})
  const at = (height: number) => p.s("block.info", {of: p.s("view.lineBlockAtHeight", {view, height})})
  return {between: at(451.96999999999997), bottom: at(451.9699999999999), top: at(451.97),
    line7: p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos: 7 * lu})}),
    line8: p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos: 8 * lu})})}
}})

// ===== Q174 (docs/decisions/ferrum-view.md "2026-12-27 · Q172, Q174, Q177, Q178 and Q179", point 2): a one-line
// document whose line the builder makes a HeightMapText (an inline replace, or an inline widget of estimatedHeight 20)
// keeps height 0 when the map is built from HeightMap.empty(), when the line's length differs from 0 by less than 10:
// NodeBuilder.finish estimates the node and clears its outdated flag (heightmap.ts:719-721, :350), then
// HeightMapText.replace on the empty line copies the empty line's height 0 into it (:326-328) and, the empty line
// being outdated, leaves the node's flag cleared (:329), so applyChanges' final updateHeight (:212) does not estimate
// it again. A plain line is a SingleLine gap, which replace turns into a new, outdated HeightMapText (:327), estimated
// at :212. The difference of less than 10 is in UTF-16 code units: 4 astral units (8) qualify, 6 (12) do not. In a bare
// map, lines of 4, 6, 9 and 10 units with a replace over units 1..3, a plain one, and one of 3 units with
// an inline widget of estimatedHeight 20 at unit 1; in a view (the constructor builds its map so, viewstate.ts:180),
// a one-line document of 6 units with the replace, detached and before its first measure, then mounted and measured.
// (each variant its own case entry, so that a fixture names HeightMapText.replace.B2 only when its line has 10 code
// units or more and takes HeightMap.of)
for (const n of [4, 6, 9, 10]) for (const variant of AA)
  add({name: `s2.q174.map.replace${n}`, variants: [variant], behaviors: ["HeightMapText.replace.B1", ...(n * ulen(variant) >= 10 ? ["HeightMapText.replace.B2"] : []), "NodeBuilder.finish.B2"], run: (p, v) => {
    const rep = p.s("deco.range", {of: p.s("deco.replace", {}), from: u(v, 1), to: u(v, 3)})
    const a = emptyMapOver(p, [UNIT[v].repeat(n)], false, [rep]).map
    const b = emptyMapOver(p, [UNIT[v].repeat(n)], false, []).map
    return {replaced: {s: p.s("map.toString", {of: a}), tree: p.s("map.tree", {of: a})}, plain: {s: p.s("map.toString", {of: b}), tree: p.s("map.tree", {of: b})}}
  }})
add({name: "s2.q174.map.widget", behaviors: ["HeightMapText.replace.B1", "NodeBuilder.finish.B2"], run: (p, v) => {
  const w = p.s("deco.range", {of: p.s("deco.widget", {widget: p.s("widget", {key: "w", estimatedHeight: 20})}), from: u(v, 1)})
  const a = emptyMapOver(p, [UNIT[v].repeat(3)], false, [w]).map
  return {s: p.s("map.toString", {of: a}), tree: p.s("map.tree", {of: a})}
}})
for (const mounted of [false, true])
  add({name: `s2.q174.view.${mounted ? "mounted" : "detached"}`, behaviors: ["ViewState.constructor.B1", "HeightMapText.replace.B1"], run: (p, v) => {
    const rep = p.s("deco.range", {of: p.s("deco.replace", {}), from: u(v, 1), to: u(v, 3)})
    const view = p.s("view.new", {doc: UNIT[v].repeat(6), extensions: [p.s("ext.decorations", {set: p.s("deco.set", {of: [rep]})})], mount: mounted})
    const read = () => ({contentHeight: p.s("view.get", {view, member: "contentHeight"}), tree: p.s("map.tree", {of: p.s("vs.heightMap", {view})}),
      line: p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos: 0})}), viewport: p.s("view.viewport", {view})})
    const before = read()
    if (!mounted) return {before}
    p.d("clock.advance", {ms: 50})
    return {before, after: read()}
  }})

// ===== raw/heights-mutants.jsonl rows 801 and 802 (BigScaler.eq, viewstate.ts:741), run after the second sample's fix
// runs (docs/decisions/ferrum-view.md "2026-12-30 · Equivalents resting on a step not run"): BigScaler.get's scale
// (7e6 - vpHeight) / (height - vpHeight) (viewstate.ts:713) is exactly 1 when both differences round to one double.
// Found by the search of probe-step-741.ts (case `search`): with s = 2^-30 (the spacing of doubles in [2^22, 2^23)), a
// viewport height of 504 + s/2 and a document height of 7e6 + s give 7e6 - vpHeight and height - vpHeight both
// halfway between 6999496 and its neighbour, each rounded to 6999496 (ties to even). A detached view (estimates only:
// 14 px a line before any measure) of 200 lines of one unit, block widgets of estimatedHeight s/2 before line 1 (in
// the viewport) and before line 61 (outside it), and one of 6997200 before line 190, holds a BigScaler of scale 1.
// A dispatch then deletes lines 195 to 200, so the height drops below 7e6 and updateScaler computes IdScaler, calling
// the old BigScaler's eq with it (viewstate.ts:210): eq returns false at the instanceof test, and the dispatch
// completes (inside a `try`, so that a throw would be recorded).
const HALF_ULP = 2 ** -31
add({name: "s2.scaleOne", behaviors: ["BigScaler.eq.B2", "BigScaler.get.B4", "BigScaler.eq.B1", "ViewState.updateScaler.B1"], run: (p, v) => {
  const lu = ulen(v) + 1
  const decos = [blockAt(p, "h1", 0, HALF_ULP, 0), blockAt(p, "h2", 60 * lu, HALF_ULP, 0), blockAt(p, "big", 189 * lu, 6997200, 0)]
  const view = p.s("view.new", {doc: unitLines(p, v, 199, UNIT[v]), extensions: [
    p.s("ext.decorations", {set: p.s("deco.set", {of: decos, sort: true})})], mount: false})
  const before = {scaler: p.s("vs.scaler", {view}), docHeight: p.s("vs.get", {view, field: "docHeight"}),
    map: p.s("map.info", {of: p.s("vs.heightMap", {view})}), viewport: p.s("view.viewport", {view})}
  const dispatch = p.s("try", {steps: [{op: "view.dispatch", view, changes: {from: 194 * lu - 1, to: 200 * lu - 1}}], mode: "okOrError"})
  return {before, dispatch, after: {scaler: p.s("vs.scaler", {view}), docHeight: p.s("vs.get", {view, field: "docHeight"}),
    map: p.s("map.info", {of: p.s("vs.heightMap", {view})}), viewport: p.s("view.viewport", {view})}}
}})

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
