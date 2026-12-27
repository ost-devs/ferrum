// S4 survivor generator of chunk `heights` (ferrum-view), part 4 (docs/parity/ferrum-view/cards/spec-auditor.md "heights
// part 4, survivors: viewstate.ts from LineGap.same to ViewState.update"): the fixtures the survivor run wrote so that a
// fixture tells apart the forced outcomes of docs/parity/ferrum-view/raw/heights-mutants.jsonl that it settles as cases
// (rows 398, 401, 402, 403, 426, 431, 432, 441, 445, 446, 451, 452, 453, 455, 456, 464, 465, 467, 469), and the case of
// row 457, which it settles as equivalent (mut4.update.targetKept). It
// appends to docs/parity/ferrum-view/fixtures/heights.jsonl after gen-mut-3.ts's F0551 (fixtureWriter(path, false),
// ids from F0552); oracle/cm6/order.json runs it after gen-mut-3.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-mut-4.ts
// (DRY=1 prints each case's output instead of writing it; ONLY=<case prefix> limits a dry run.) Each fixture is a
// program of interp.ts (its header documents every op; this run added ext.drawSelection, view.blur and
// lineGap.drawEq), built here as data and run in the page of tools/cm6/browser.ts (linux), each program in a fresh
// document and realm. Case names start with "mut4.". The view cases mount a view on the page's 600 by 400 px editor,
// measured by view.requestMeasure then clock.advance 16. No expected value is written here.
//
// Variants (descriptive key `variant`): ascii and astral. View cases write each unit as "x" or U+1D400 (both advance
// 8 px in tools/cm6/browser/ferrum-test.ttf, so the geometry is the same and every position doubles in astral, except
// where a case says it counts code units). Every position a program passes is computed from the unit's length, never
// inside a pair. The cases on LineGap values alone (mut4.same.*, mut4.widgetEq.*) build gaps from numbers measured on
// no document and run once (ascii).
//
// Seed: none: every case is fixed (no draw from rng).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: not exercised (every decision here needs a drawn line, a gap or a selection);
//   single element / many: one line gap, one block widget; 1000 lines (viewport cases), five lines (mut4.lines.*);
//   equal and duplicate elements: two gaps equal in from and size, two gap widgets equal in size;
//   adjacent, overlapping, nested: a block replacement covering the whole document, a block widget whose static
//     position the edit shifts by a whole line (mut4.update.staticDeco);
//   boundaries: a line of exactly 4000 code units (LG.Margin << 1), a scroll target on the line after the viewport's
//     end and on the line before its start, a target inside the mapped viewport;
//   consumer and extreme values: a CSS scale other than 1 on each axis (scaleX 2, scaleY 2);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral (the decisions read positions and heights,
//     not line breaks: gen-1.ts and gen-2.ts hold the other classes);
//   100 times the typical size: lines of 4000 to 20000 units (line gaps);
//   dimensions of the package: wrapping on and off (line gaps, cursor assoc), replaced ranges and block widgets
//     (mut4.update.heightOnly, mut4.update.staticDeco), the viewport's edges in a document taller than the editor.
import {fixtureWriter} from "@harness/lib"
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join} from "node:path"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
  .filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk === "heights").map(r => [r.id, r.item_id]))
const FIRST_ID = 552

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
const A1 = ["ascii"]
const UNIT: Record<string, string> = {ascii: "x", astral: "\u{1D400}"}
const ulen = (v: string) => UNIT[v].length
/** The position of the start of line k (0-based) of a document of lines of one unit each. */
const at = (v: string, k: number) => k * (ulen(v) + 1)
/** A document of n lines of one unit: built in the page (repeat, concat). */
const linesDoc = (p: P, v: string, n: number): V =>
  p.s("concat", {of: [p.s("repeat", {text: UNIT[v] + "\n", count: n - 1}), UNIT[v]]})
const units = (p: P, v: string, n: number): V => p.s("repeat", {text: UNIT[v], count: n})
function mount(p: P, doc: V | string, exts: V[] = []): V {
  const view = p.s("view.new", {doc, extensions: exts, mount: true})
  p.d("clock.advance", {ms: 50})
  return view
}
const measure = (p: P, view: V) => { p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16}) }
const tall = (p: P, px = 300) => p.s("ext.height", {px})
const viewport = (p: P, view: V) => p.s("view.viewport", {view})
const dispatch = (p: P, view: V, spec: any) => p.d("view.dispatch", {view, ...spec})
const vs = (p: P, view: V, field: string) => p.s("vs.get", {view, field})
const lineAt = (p: P, view: V, pos: number) => p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos})})
const height = (p: P, view: V) => p.s("item", {of: p.s("map.info", {of: p.s("vs.heightMap", {view})}), index: "height"})
const blocks = (p: P, view: V) =>
  p.s("let", {value: {op: "map", over: p.s("view.viewportLineBlocks", {view}), as: "b", do: {op: "block.info", of: {$: "b"}}}})
const gaps = (p: P, view: V) => p.s("vs.lineGaps", {view})

type Case = {name: string, variants?: string[], behaviors: string[], run: (p: P, v: string) => any}
const cases: Case[] = []
const add = (c: Case) => cases.push(c)
const pre = (xs: string[]) => xs.map(x => "view." + x)

// ===== LineGap.same with two gaps of equal from and size and different to (row 398, `L` at the inner `||` of
// viewstate.ts:72): not the same.
add({name: "mut4.same.to", variants: A1, behaviors: ["LineGap.B1"], run: p => ({
  to: p.s("lineGap.same", {a: [[2083, 20010, 143416, 143416]], b: [[2083, 20000, 143416, 143416]]}),
  toAndSize: p.s("lineGap.same", {a: [[2083, 20010, 143416, 143416]], b: [[2083, 20000, 143336, 143336]]}),
})})

// ===== LineGap.draw under a CSS scale (rows 401, 402: `T` and `F` at viewstate.ts:79): without wrapping the widget's
// size is displaySize x scaleX, with wrapping displaySize x scaleY. The editor is scaled by a transform on <div
// id="editor"> (origin at its top left); the measure takes scaleX and scaleY from it (viewstate.ts:279-286), and an
// insertion at the line's end, which touches the last gap, makes update draw the gaps again with that scale.
function scaled(p: P, v: string, transform: string, wrap: boolean) {
  p.d("page.style", {prop: "transformOrigin", value: "0 0"})
  p.d("page.style", {prop: "transform", value: transform})
  const n = wrap ? 30000 : 20000
  const view = mount(p, units(p, v, n), wrap ? [tall(p), p.s("ext.lineWrapping")] : [tall(p)])
  measure(p, view)
  const measured = {scaleX: vs(p, view, "scaleX"), scaleY: vs(p, view, "scaleY"), lineWrapping: p.s("view.get", {view, member: "lineWrapping"}),
    gaps: gaps(p, view), deco: p.s("vs.lineGapDeco", {view})}
  dispatch(p, view, {changes: {from: n * ulen(v), insert: UNIT[v] + UNIT[v]}})
  return {measured, edited: {gaps: gaps(p, view), deco: p.s("vs.lineGapDeco", {view})}}
}
add({name: "mut4.draw.scaleX", variants: AA, behaviors: ["LineGap.draw.B1", "LineGapWidget.B1"], run: (p, v) => scaled(p, v, "scale(2, 1)", false)})
add({name: "mut4.draw.scaleY", variants: AA, behaviors: ["LineGap.draw.B1", "LineGapWidget.B1"], run: (p, v) => scaled(p, v, "scale(1, 2)", true)})

// ===== LineGapWidget.eq through Decoration.eq of two drawn gaps (row 403, `L` at viewstate.ts:88): equal sizes and
// different orientation are not equal. The view only supplies scaleX and scaleY (1 here).
add({name: "mut4.widgetEq.vertical", variants: A1, behaviors: ["LineGapWidget.B1"], run: p => {
  const view = mount(p, "x")
  return {
    sizeEqualVerticalDiffers: p.s("lineGap.drawEq", {view, a: [0, 2000, 100, 100, false], b: [0, 2000, 100, 100, true]}),
    sizeZeroVerticalDiffers: p.s("lineGap.drawEq", {view, a: [0, 2000, 0, 0, false], b: [0, 2000, 0, 0, true]}),
    same: p.s("lineGap.drawEq", {view, a: [0, 2000, 100, 100, true], b: [0, 2000, 100, 100, true]}),
    sizeDiffers: p.s("lineGap.drawEq", {view, a: [0, 2000, 100, 100, true], b: [0, 2000, 101, 101, true]}),
  }
}})

// ===== ViewState.update's Height flag from the height-change flag alone and from the height alone (rows 431, 432:
// `L` and `R` at the `||` of viewstate.ts:234). flagOnly: twenty units inserted into a one-line document whose line
// was measured replace its text node by a gap (HeightMapText.replace, heightmap.ts:326-333; replace sets the flag at
// heightmap.ts:258) of the same height. heightOnly: a block replacement over the whole one-line document, its widget
// estimated at 50 px and drawn 80 px high, is the height map's only node; replacing the line's text rebuilds it at
// the estimate with no node that sets the flag.
add({name: "mut4.update.heightFlag", variants: AA, behaviors: ["ViewState.update.B1"], run: (p, v) => {
  const u = ulen(v)
  const log1 = p.s("list", {of: []})
  const view1 = mount(p, units(p, v, 3), [p.s("ext.updateLog", {log: log1})])
  measure(p, view1)
  p.d("log.take", {of: log1})
  const before1 = height(p, view1)
  dispatch(p, view1, {changes: {from: 0, insert: UNIT[v].repeat(20)}})
  const flagOnly = {heightBefore: before1, heightAfter: height(p, view1), updates: p.s("log.take", {of: log1})}
  p.d("view.destroy", {view: view1})
  const log2 = p.s("list", {of: []})
  const w = p.s("widget", {key: "b", estimatedHeight: 50, domHeight: 80, block: true})
  const set = p.s("deco.set", {of: [p.s("deco.range", {of: p.s("deco.replace", {widget: w, block: true, inclusive: true}), from: 0, to: 6 * u})]})
  const view2 = mount(p, units(p, v, 6), [p.s("ext.decorations", {set}), p.s("ext.updateLog", {log: log2})])
  measure(p, view2)
  p.d("log.take", {of: log2})
  const before2 = height(p, view2)
  dispatch(p, view2, {changes: {from: 0, to: 6 * u, insert: UNIT[v].repeat(6)}})
  return {flagOnly, heightOnly: {heightBefore: before2, heightAfter: height(p, view2), updates: p.s("log.take", {of: log2})}}
}})

// ===== ViewState.update compares the decorations with the transaction's changes (row 426, `F` at viewstate.ts:228): a
// static decoration set does not move with the text, so after a line inserted above it its block widget, still at the
// old position, is now at the start of the line before the one it was on; the comparison through the changes reports
// both places and the height map is rebuilt there. Lines of four units; the widget is before line 5.
add({name: "mut4.update.staticDeco", variants: AA, behaviors: ["ViewState.update.B1"], run: (p, v) => {
  const L = 4 * ulen(v) + 1, line = UNIT[v].repeat(4)
  const w = p.s("widget", {key: "s", estimatedHeight: 30, domHeight: 30, block: true})
  const set = p.s("deco.set", {of: [p.s("deco.range", {of: p.s("deco.widget", {widget: w, block: true, side: -1}), from: 5 * L})]})
  const view = mount(p, p.s("concat", {of: [p.s("repeat", {text: line + "\n", count: 9}), line]}), [p.s("ext.decorations", {set})])
  measure(p, view)
  const before = {at5: lineAt(p, view, 5 * L), at6: lineAt(p, view, 6 * L)}
  dispatch(p, view, {changes: {from: 0, insert: line + "\n"}})
  return {before, after: {at5: lineAt(p, view, 5 * L), at6: lineAt(p, view, 6 * L)}}
}})

// ===== ViewState.update keeps a mapped viewport that holds the scroll target's head (row 441, `L` at the `&&` of
// viewstate.ts:245): 20 line breaks inserted at line 10 of 1000 lines in a 300 px editor keep the mapped viewport
// (view.ViewState.update.B3); a scroll target at line 2, inside it, does not replace it.
add({name: "mut4.update.targetInside", variants: AA, behaviors: ["ViewState.update.B3"], run: (p, v) => {
  const view = mount(p, linesDoc(p, v, 1000), [tall(p)])
  const start = viewport(p, view)
  dispatch(p, view, {changes: {from: at(v, 10), insert: "\n".repeat(20)}})
  const mapped = viewport(p, view)
  p.d("view.destroy", {view})
  const view2 = mount(p, linesDoc(p, v, 1000), [tall(p)])
  dispatch(p, view2, {changes: {from: at(v, 10), insert: "\n".repeat(20)}, effects: [p.s("effect.scrollIntoView", {pos: at(v, 2)})]})
  return {start, mapped, withTarget: viewport(p, view2)}
}})

// ===== viewportChange from either end alone (rows 445, 446, 452: `L` and `R` at the `||` of viewstate.ts:249, `R` at
// the inner `||` of :252): an update with no change and no Height flag rebuilds viewportLines when the viewport moved.
// toOnly: ten lines deleted at line 10 of 1000 lines in a 300 px editor at scrollTop 0 leave the mapped viewport, which
// ends ten lines before the margin viewport would (view.ViewState.update.B3); a scroll target on the line after its
// end lies inside the margin viewport, which getViewport returns, from 0 again with a later end. fromOnly: scrolled to
// the bottom, a target on the line before the viewport's start with y "start" gives a viewport ending at the
// document's end with an earlier start.
add({name: "mut4.update.viewportEnds", variants: AA, behaviors: ["ViewState.update.B3", "ViewState.update.B4"], run: (p, v) => {
  const view = mount(p, linesDoc(p, v, 1000), [tall(p)])
  measure(p, view)
  const start = viewport(p, view)
  dispatch(p, view, {changes: {from: at(v, 10), to: at(v, 20)}})
  const mapped = {viewport: viewport(p, view), blocks: p.s("count", {of: p.s("view.viewportLineBlocks", {view})})}
  const next = p.s("add", {of: [p.s("item", {of: p.s("view.viewport", {view}), index: "to"}), 1]})
  dispatch(p, view, {effects: [p.s("effect.scrollIntoView", {pos: next})]})
  const toOnly = {viewport: viewport(p, view), blocks: p.s("count", {of: p.s("view.viewportLineBlocks", {view})})}
  p.d("view.destroy", {view})
  const view2 = mount(p, linesDoc(p, v, 1000), [tall(p)])
  p.d("view.scroll", {view: view2, top: 100000})
  measure(p, view2)
  const start2 = {viewport: viewport(p, view2), blocks: p.s("count", {of: p.s("view.viewportLineBlocks", {view: view2})})}
  const before = p.s("add", {of: [p.s("item", {of: p.s("view.viewport", {view: view2}), index: "from"}), -(ulen(v) + 1)]})
  dispatch(p, view2, {effects: [p.s("effect.scrollIntoView", {pos: before, y: "start"})]})
  return {start, mapped, toOnly, start2, fromOnly: {viewport: viewport(p, view2), blocks: p.s("count", {of: p.s("view.viewportLineBlocks", {view: view2})})}}
}})

// ===== A change that leaves the viewport's ends where they were and sets no Height flag still rebuilds viewportLines
// (row 451, `L` at the inner `||` of viewstate.ts:252): in five lines of four units, one unit inserted into line 1 and
// one deleted from line 3 keep the document's length and every height.
add({name: "mut4.update.linesKept", variants: AA, behaviors: ["ViewState.update.B4"], run: (p, v) => {
  const u = ulen(v), L = 4 * u + 1, line = UNIT[v].repeat(4)
  const view = mount(p, p.s("concat", {of: [p.s("repeat", {text: line + "\n", count: 4}), line]}))
  measure(p, view)
  const start = {viewport: viewport(p, view), blocks: blocks(p, view)}
  dispatch(p, view, {changes: [{from: L, insert: UNIT[v]}, {from: 3 * L, to: 3 * L + u}]})
  return {start, after: {viewport: viewport(p, view), blocks: blocks(p, view)}}
}})

// ===== Line gaps in update by either operand of viewstate.ts:254 (rows 453, 455, 456: `T` at the `if`, `L` and `R`
// at the `||`): a line of exactly 4000 code units (not more than LG.Margin << 1) gets no gaps; grown to 6000 it gets
// them in the update; cut to 3500, its gaps are dropped in the update. Counts in code units (astral: half the units).
add({name: "mut4.update.gapCondition", variants: AA, behaviors: ["ViewState.update.B5"], run: (p, v) => {
  const u = ulen(v)
  const view = mount(p, units(p, v, 3998 / u), [tall(p)])
  measure(p, view)
  const start = gaps(p, view)
  dispatch(p, view, {changes: {from: 3998, insert: UNIT[v].repeat(2 / u)}})
  const at4000 = {viewport: viewport(p, view), gaps: gaps(p, view)}
  dispatch(p, view, {changes: {from: 4000, insert: UNIT[v].repeat(2000 / u)}})
  const at6000 = {viewport: viewport(p, view), gaps: gaps(p, view), visibleRanges: p.s("view.visibleRanges", {view})}
  dispatch(p, view, {changes: {from: 3500, to: 6000}})
  return {start, at4000, at6000, at3500: {viewport: viewport(p, view), gaps: gaps(p, view), visibleRanges: p.s("view.visibleRanges", {view})}}
}})

// ===== A stored scroll target survives an update without one (row 457, `T` at viewstate.ts:258): EditorView.update
// passes the stored target as the parameter (editorview.ts:306-321), so the forced assignment stores the same value and
// the row is equivalent; the case pins view.ViewState.update.B6.
add({name: "mut4.update.targetKept", variants: AA, behaviors: ["ViewState.update.B6"], run: (p, v) => {
  const view = mount(p, linesDoc(p, v, 1000), [tall(p)])
  dispatch(p, view, {effects: [p.s("effect.scrollIntoView", {pos: at(v, 500)})]})
  const stored = vs(p, view, "scrollTarget")
  dispatch(p, view, {selection: {anchor: at(v, 1)}})
  return {stored, afterSelection: vs(p, view, "scrollTarget")}
}})

// ===== mustEnforceCursorAssoc and the operands of viewstate.ts:260-262 (rows 464, 465: `R` and `L` at the first two
// `&&`; 467: `L` at the `||`; 469: `L` at the last `&&`). docOnly: a cursor with assoc -1 set while the view does not
// wrap, wrapping turned on and measured, then a change that maps the cursor (neither selectionSet nor focusChanged):
// the flag stays false. blur: wrapping and focused, the flag set by the selection is cleared by a measure; the blur's
// focus change (after 10 ms of the clock) sets it again. drawSelection: nativeSelectionHidden keeps it false.
const words = (p: P, v: string) => p.s("repeat", {text: UNIT[v].repeat(4) + " ", count: 300})
add({name: "mut4.update.cursorAssoc", variants: AA, behaviors: ["ViewState.update.B7"], run: (p, v) => {
  const W = 4 * ulen(v) + 1
  const cursor = () => p.s("selection.create", {ranges: [p.s("selection.cursor", {pos: W, assoc: -1})]})
  const view = mount(p, words(p, v), [tall(p)])
  measure(p, view)
  dispatch(p, view, {selection: cursor()})
  const noWrap = vs(p, view, "mustEnforceCursorAssoc")
  dispatch(p, view, {effects: [p.s("effect.appendConfig", {ext: p.s("ext.lineWrapping")})]})
  measure(p, view)
  const wrapped = {lineWrapping: p.s("view.get", {view, member: "lineWrapping"}), flag: vs(p, view, "mustEnforceCursorAssoc")}
  dispatch(p, view, {changes: {from: 0, insert: UNIT[v]}})
  const docOnly = vs(p, view, "mustEnforceCursorAssoc")
  p.d("view.destroy", {view})

  const log = p.s("list", {of: []})
  const view2 = mount(p, words(p, v), [tall(p), p.s("ext.lineWrapping"), p.s("ext.updateLog", {log})])
  p.d("view.focus", {view: view2})
  p.d("clock.advance", {ms: 50})
  dispatch(p, view2, {selection: cursor()})
  const set = vs(p, view2, "mustEnforceCursorAssoc")
  measure(p, view2)
  const cleared = vs(p, view2, "mustEnforceCursorAssoc")
  p.d("log.take", {of: log})
  p.d("view.blur", {view: view2})
  p.d("clock.advance", {ms: 50})
  const blur = {hasFocus: p.s("view.get", {view: view2, member: "hasFocus"}), flag: vs(p, view2, "mustEnforceCursorAssoc"), updates: p.s("log.take", {of: log})}
  p.d("view.destroy", {view: view2})

  const view3 = mount(p, words(p, v), [tall(p), p.s("ext.lineWrapping"), p.s("ext.drawSelection")])
  dispatch(p, view3, {selection: cursor()})
  return {noWrap, wrapped, docOnly, focused: {set, cleared}, blur, drawSelection: vs(p, view3, "mustEnforceCursorAssoc")}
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
    const write = fixtureWriter(join(BASE, "fixtures", "heights.jsonl"), false)
    built.forEach((f, n) => {
      const input = {engine, ...f.input}
      write(f.item, f.behaviors, input, b.run(input), `F${String(FIRST_ID + n).padStart(4, "0")}`)
    })
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
