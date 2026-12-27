// S4 survivor generator of chunk `heights` (ferrum-view), part 3 (docs/parity/ferrum-view/cards/spec-auditor.md "heights
// part 3, survivors: the rest of heightmap.ts, and viewstate.ts from ViewState.getViewport to ViewState.mapLineGaps"):
// the fixtures the survivor run wrote so that a fixture tells apart the forced outcomes of
// docs/parity/ferrum-view/raw/heights-mutants.jsonl that it settles as cases (rows 366, 386, 389, 591, 602, 615, 621,
// 623). It appends to docs/parity/ferrum-view/fixtures/heights.jsonl after gen-mut-2.ts's F0537 (fixtureWriter(path,
// false), ids from F0538); oracle/cm6/order.json runs it after gen-mut-2.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-mut-3.ts
// (DRY=1 prints each case's output instead of writing it; ONLY=<case prefix> limits a dry run.) Each fixture is a
// program of interp.ts (its header documents every op), built here as data and run in the page of
// tools/cm6/browser.ts (linux), each program in a fresh document and realm. Case names start with "mut3.". The cases
// "mut3.finish.*" and "mut3.comparePoint.*" mount no view (every height is an oracle estimate); the others mount one
// on the page's 600 by 400 px editor, measured by view.requestMeasure then clock.advance 16. No expected value is
// written here.
//
// Variants (descriptive key `variant`): ascii and astral. Height map cases write lines with "x" and, in astral, a
// line's last "x" as U+1D400 (gen-mut-2.ts's lineText: the lengths stay). View cases write each unit as "x" or U+1D400
// (both advance 8 px in tools/cm6/browser/ferrum-test.ttf, so the geometry is the same and every position doubles in
// astral). Every position a program passes is computed from the unit's length, never inside a pair (checked for the
// height map cases).
//
// Seed: none: every case is fixed (no draw from rng).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty last line holding only a block widget (mut3.finish.blockBeforeAtEnd), a decoration set
//     emptied (mut3.comparePoint.removed);
//   single element / many: one point decoration removed, one replaced by another; 1000 and 400 lines (view cases);
//   equal and duplicate elements: two widgets of one key and different estimatedHeight (both below 5);
//   adjacent, overlapping, nested: a block widget before an empty line at the document's end, a block widget taller
//     than the editor inside the viewport (mut3.appropriate.farTop), two line gaps around an insertion between them
//     (mut3.lineGaps.insertBetween);
//   boundaries: estimatedHeight 4 (below the height-relevant 5), a scroll target inside the margin viewport and one
//     above it, a viewport whose top is more than 2000 px above visibleTop while its bottom is below visibleBottom +
//     2000;
//   consumer and extreme values: ScrollStrategy "end" and "nearest" (the strategies the forced decisions read);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral (the decisions read positions and heights,
//     not line breaks: gen-1.ts and gen-2.ts hold the other classes);
//   100 times the typical size: a line of 20000 units (line gaps); otherwise not exercised;
//   dimensions of the package: block widgets (mut3.finish.*, mut3.appropriate.farTop), wrapping off with line gaps
//     (mut3.lineGaps.insertBetween), the viewport's edges in a document taller than the editor (the view cases).
import {fixtureWriter} from "@harness/lib"
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join} from "node:path"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
  .filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk === "heights").map(r => [r.id, r.item_id]))
const FIRST_ID = 538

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
const q = (op: string, a: any) => ({op, ...a})

// --- height map cases (no view), as gen-mut-2.ts
/** A line of n code units ("x" repeated), whose last "x" is U+1D400 in astral (n >= 2 there: n units, one pair). */
function lineText(n: number, v: string): string {
  if (v == "astral" && n >= 2) return "x".repeat(n - 2) + "\u{1D400}"
  return "x".repeat(n)
}
const doc = (p: P, lens: number[], v: string): V => p.s("text.of", {lines: lens.map(n => lineText(n, v))})
const starts = (lens: number[]) => { const out: number[] = []; let s = 0; for (const n of lens) { out.push(s); s += n + 1 } return out }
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
const mapLineAt = (p: P, m: V, or: V, value: number, type = "ByPos") =>
  p.s("block.info", {of: q("map.lineAt", {of: m, value, type, oracle: or, top: 0, offset: 0})})
const snap = (p: P, m: V) => ({s: p.s("map.toString", {of: m}), i: p.s("map.info", {of: m}), t: p.s("map.tree", {of: m})})

// --- view cases, as gen-2.ts
const UNIT: Record<string, string> = {ascii: "x", astral: "\u{1D400}"}
const ulen = (v: string) => UNIT[v].length
/** The position of the start of line k (0-based) of a document of lines of one unit each. */
const at = (v: string, k: number) => k * (ulen(v) + 1)
/** A document of n lines of one unit: built in the page (repeat, concat). */
const linesDoc = (p: P, v: string, n: number): V =>
  p.s("concat", {of: [p.s("repeat", {text: UNIT[v] + "\n", count: n - 1}), UNIT[v]]})
function mount(p: P, doc: V, exts: V[] = []): V {
  const view = p.s("view.new", {doc, extensions: exts, mount: true})
  p.d("clock.advance", {ms: 50})
  return view
}
const measure = (p: P, view: V) => { p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16}) }
const tall = (p: P, px = 300) => p.s("ext.height", {px})
const viewport = (p: P, view: V) => p.s("view.viewport", {view})
const scrollTop = (p: P, view: V) => p.s("item", {of: p.s("view.scroller", {view}), index: "scrollTop"})
const scrollTo = (p: P, view: V, top: number) => p.d("view.scroll", {view, top})
const dispatch = (p: P, view: V, spec: any) => p.d("view.dispatch", {view, ...spec})
const vs = (p: P, view: V, field: string) => p.s("vs.get", {view, field})
const lineAt = (p: P, view: V, pos: number) => p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos})})

type Case = {name: string, variants?: string[], lens?: number[], behaviors: string[], run: (p: P, v: string) => any}
const cases: Case[] = []
const add = (c: Case) => cases.push(c)
const pre = (xs: string[]) => xs.map(x => "view." + x)

// ===== NodeBuilder.finish inside a line whose last node is a block that does not cover it (row 366, `F` at
// heightmap.ts:710): an empty text line is pushed after the block. A block widget before (side -1) alone on the empty
// last line gives gap(3) block(0) line(0); a non-inclusive block replace over the whole last line (endSide <= 0, so it
// is not the covering block) gives an empty text line after it too.
add({name: "mut3.finish.blockBeforeAtEnd", lens: [3, 0], behaviors: ["NodeBuilder.finish.B1", "NodeBuilder.addBlock.B1"], run: (p, v) => {
  const lens = [3, 0], st = starts(lens)
  const d = doc(p, lens, v), or = oracle(p, d)
  const w = p.s("widget", {key: "b", estimatedHeight: 10, block: true})
  const m = build(p, d, or, decoSet(p, [p.s("deco.range", {of: p.s("deco.widget", {widget: w, block: true, side: -1}), from: st[1]})]))
  return {map: snap(p, m), last: mapLineAt(p, m, or, st[1])}
}})
add({name: "mut3.finish.replaceLastLine", lens: [3, 3], behaviors: ["NodeBuilder.finish.B1", "NodeBuilder.addBlock.B1"], run: (p, v) => {
  const lens = [3, 3], st = starts(lens)
  const d = doc(p, lens, v), or = oracle(p, d)
  const w = p.s("widget", {key: "r", estimatedHeight: 10, block: true})
  const m = build(p, d, or, decoSet(p, [p.s("deco.range", {of: p.s("deco.replace", {widget: w, block: true, inclusive: false}),
    from: st[1], to: st[1] + 3})]))
  return {map: snap(p, m), last: mapLineAt(p, m, or, st[1] + 3)}
}})

// ===== DecorationComparator.comparePoint for a zero-length point that is not height-relevant on either side (rows
// 386 and 389: `L` and `R` at the two `&&` of heightmap.ts:747): no range is reported when such a point is removed
// (b null) or replaced by another such point; a removed or added height-relevant one is reported. The empty replace is
// inclusive (Decoration.replace throws "Invalid range for replacement decoration" for an empty non-inclusive one).
add({name: "mut3.comparePoint.removed", lens: [10, 10], behaviors: ["heightRelevantDecoChanges.B1"], run: (p, v) => {
  const lens = [10, 10], st = starts(lens)
  const d = doc(p, lens, v)
  const diff = p.s("changes.empty", {length: p.s("text.length", {of: d})})
  const w4 = p.s("widget", {key: "w", estimatedHeight: 4}), w3 = p.s("widget", {key: "w", estimatedHeight: 3})
  const w5 = p.s("widget", {key: "w", estimatedHeight: 5})
  const one = (w: V, at: number) => decoSet(p, [p.s("deco.range", {of: p.s("deco.widget", {widget: w}), from: at})])
  const none = () => decoSet(p, [])
  const cmp = (a: V, b: V) => p.s("capture", {do: q("heightRelevantDecoChanges", {a: [a], b: [b], diff})})
  const emptyReplace = decoSet(p, [p.s("deco.range", {of: p.s("deco.replace", {inclusive: true}), from: st[1] + 2, to: st[1] + 2})])
  return {
    removed4: cmp(one(w4, 3), none()),
    replaced4by3: cmp(one(w4, 3), one(w3, 3)),
    removedEmptyReplace: cmp(emptyReplace, none()),
    removed5: cmp(one(w5, st[1] + 3), none()),
  }
}})

// ===== ViewState.getViewport with a scroll target whose head is inside the margin viewport (row 591, `T` at
// viewstate.ts:407): the margin viewport is kept. An insertion of 300 line breaks at line 10 maps the viewport past
// visibleBottom + 2000, so update calls getViewport(0, target) with the target at line 2, inside {0, line 35}.
add({name: "mut3.viewport.targetInside", variants: AA, behaviors: ["ViewState.getViewport.B1", "ViewState.getViewport.B2",
  "ViewState.viewportIsAppropriate.B1"], run: (p, v) => {
  const view = mount(p, linesDoc(p, v, 1000), [tall(p)])
  const start = viewport(p, view)
  dispatch(p, view, {changes: {from: at(v, 10), insert: "\n".repeat(300)},
    effects: [p.s("effect.scrollIntoView", {pos: at(v, 2)})]})
  const before = viewport(p, view)
  measure(p, view)
  return {start, before, after: {viewport: viewport(p, view), scrollTop: scrollTop(p, view)}}
}})

// ===== ViewState.getViewport with y "end" and the head above the margin viewport (row 602, `R` at the `&&` of
// viewstate.ts:412): "end" places the target's bottom at the viewport's bottom (topPos = block.bottom - viewHeight),
// only "nearest" places its top there when the head is above.
add({name: "mut3.viewport.endAbove", variants: AA, behaviors: ["ViewState.getViewport.B2"], run: (p, v) => {
  const view = mount(p, linesDoc(p, v, 1000), [tall(p)])
  scrollTo(p, view, 15000); measure(p, view)
  const start = viewport(p, view)
  dispatch(p, view, {effects: [p.s("effect.scrollIntoView", {pos: at(v, 100), y: "end"})]})
  const before = viewport(p, view)
  measure(p, view)
  return {start, before, after: {viewport: viewport(p, view), scrollTop: scrollTop(p, view), line: lineAt(p, view, at(v, 100))}}
}})

// ===== ViewState.viewportIsAppropriate with the viewport's top more than 2000 px above visibleTop (row 615, `R` at the
// `&&` of viewstate.ts:439): not appropriate, also when its bottom is below visibleBottom + 2000 and the other two
// conditions hold. A 3000 px block widget before line 168 ends the viewport measured at scrollTop 3000; scrolled to
// 4800, the viewport's top (2500 px and less) is more than 2000 px above, its bottom (in the widget's line) more than
// 250 px below visibleBottom and less than 2000 px.
add({name: "mut3.appropriate.farTop", variants: AA, behaviors: ["ViewState.viewportIsAppropriate.B1", "ViewState.getViewport.B1"],
  run: (p, v) => {
  const w = p.s("widget", {key: "t", block: true, estimatedHeight: 3000, domHeight: 3000})
  const set = p.s("deco.set", {of: [p.s("deco.range", {of: p.s("deco.widget", {widget: w, block: true, side: -1}), from: at(v, 168)})]})
  const view = mount(p, linesDoc(p, v, 400), [tall(p), p.s("ext.decorations", {set})])
  scrollTo(p, view, 3000); measure(p, view)
  const start = {viewport: viewport(p, view), visibleTop: vs(p, view, "visibleTop"), visibleBottom: vs(p, view, "visibleBottom")}
  scrollTo(p, view, 4800); measure(p, view)
  return {start, after: {viewport: viewport(p, view), scrollTop: scrollTop(p, view), visibleTop: vs(p, view, "visibleTop"),
    visibleBottom: vs(p, view, "visibleBottom"), widgetLine: lineAt(p, view, at(v, 168))}}
}})

// ===== ViewState.mapLineGaps with gaps the changes do not touch (rows 621, 623: `Z` and `F` at viewstate.ts:445): the
// mapped gaps are passed to ensureLineGaps, which keeps a gap whose ends stay within halfMargin of the new candidate's.
// The 20000-unit line of gen-2.ts's gaps.noWrapScrolled, scrolled to 80000 px: gaps [8, 8008] and [12083, 20010]; "zz"
// inserted 10000 units into the line, between them, maps the second to [12085, 20012] and keeps it, where a candidate
// built again would start at 12083 (in astral the units are pairs: the gaps' ends count code units).
add({name: "mut3.lineGaps.insertBetween", variants: AA, behaviors: ["ViewState.mapLineGaps.B1", "ViewState.ensureLineGaps.B5"],
  run: (p, v) => {
  const long = p.s("repeat", {text: UNIT[v], count: 20000})
  const view = mount(p, p.s("concat", {of: ["one\ntwo\n?", long, "!\nfour"]}), [tall(p)])
  p.d("view.scroll", {view, left: 80000}); measure(p, view)
  const scrolled = {gaps: p.s("vs.lineGaps", {view}), visibleRanges: p.s("view.visibleRanges", {view})}
  // 10001: 9992 code units past the units' start at 9, between the gaps in both variants (cm6 counts code units at one
  // charWidth each, view.ViewState.ensureLineGaps.B11) and on a pair boundary in astral
  dispatch(p, view, {changes: {from: 9 + 9992, insert: "zz"}})
  const mapped = {gaps: p.s("vs.lineGaps", {view}), visibleRanges: p.s("view.visibleRanges", {view})}
  measure(p, view)
  return {scrolled, mapped, measured: {gaps: p.s("vs.lineGaps", {view}), visibleRanges: p.s("view.visibleRanges", {view})}}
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
