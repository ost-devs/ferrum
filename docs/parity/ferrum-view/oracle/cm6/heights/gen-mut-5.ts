// S4 survivor generator of chunk `heights` (ferrum-view), part 5 (docs/parity/ferrum-view/cards/spec-auditor.md "heights
// part 5, survivors: ViewState.measure to line 327, and scaleBlock"): the fixtures the survivor run wrote so that a
// fixture tells apart the forced outcomes of docs/parity/ferrum-view/raw/heights-mutants.jsonl that it settles as cases
// (rows 475, 476, 480, 483, 484, 499, 500, 503, 504, 517, 518, 521, 522, 523, 524, 528 of ViewState.measure,
// viewstate.ts:272-327, and row 813 of scaleBlock, viewstate.ts:751). It appends to
// docs/parity/ferrum-view/fixtures/heights.jsonl after gen-mut-4.ts's F0573 (fixtureWriter(path, false), ids from
// F0574); oracle/cm6/order.json runs it after gen-mut-4.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-mut-5.ts
// (DRY=1 prints each case's output instead of writing it; ONLY=<case prefix> limits a dry run.) Each fixture is a
// program of interp.ts (its header documents every op; this run added none), built here as data and run in the page of
// tools/cm6/browser.ts (linux), each program in a fresh document and realm. Case names start with "mut5.". Every case
// mounts a view on the page's 600 by 400 px editor (<div id="editor">, position absolute at the page's top left),
// measured by view.requestMeasure then clock.advance 16. No expected value is written here.
//
// Variants (descriptive key `variant`): ascii and astral. Each unit of text is "x" or U+1D400 (both advance 8 px in
// tools/cm6/browser/ferrum-test.ttf, so the geometry is the same and every position doubles in astral). Every position a
// program passes is computed from the unit's length, never inside a pair.
//
// Seed: none: every case is fixed (no draw from rng).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: not exercised (every decision here is a measure of a drawn document);
//   single element / many: three short lines (scale, padding, in view), 1000 lines (viewport, wrapping, scroll
//     target), 400000 lines (BigScaler);
//   equal and duplicate elements: a padding changed on one side only; an editor height changed with the content
//     width kept;
//   adjacent, overlapping, nested: block widgets before a line, which the height map joins with the line into a
//     composite BlockInfo (mut5.scaleBlock.composite);
//   boundaries: a content rectangle of zero height and of zero width, an editor of zero height, a clip of zero height
//     on the editor's parent, the editor 5000 px below the window;
//   consumer and extreme values: a CSS scale of 2, 400000 lines (BigScaler);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral (the decisions read geometry, not line
//     breaks: gen-1.ts and gen-2.ts hold the other classes);
//   100 times the typical size: 400000 lines (mut5.scaleBlock.composite);
//   dimensions of the package: wrapping on and off (mut5.refresh.wrapToggle, mut5.width.*), block widgets, the
//     viewport's edges in a document taller than the editor, the window's edge.
import {fixtureWriter} from "@harness/lib"
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join} from "node:path"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
  .filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk === "heights").map(r => [r.id, r.item_id]))
const FIRST_ID = 574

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
/** The position of the start of line k (0-based) of a document of lines of one unit each. */
const at = (v: string, k: number) => k * (ulen(v) + 1)
/** A document of n lines of one unit: built in the page (repeat, concat). */
const linesDoc = (p: P, v: string, n: number): V =>
  p.s("concat", {of: [p.s("repeat", {text: UNIT[v] + "\n", count: n - 1}), UNIT[v]]})
/** n - 1 lines of one unit, then a last line of `last` units. */
const longLastDoc = (p: P, v: string, n: number, last: number): V =>
  p.s("concat", {of: [p.s("repeat", {text: UNIT[v] + "\n", count: n - 1}), p.s("repeat", {text: UNIT[v], count: last})]})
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
const get = (p: P, view: V, member: string) => p.s("view.get", {view, member})
const oracle = (p: P, view: V) => p.s("oracle.fields", {of: p.s("vs.oracle", {view})})
const height = (p: P, view: V) => p.s("item", {of: p.s("map.info", {of: p.s("vs.heightMap", {view})}), index: "height"})
const style = (p: P, prop: string, value: string) => p.d("page.style", {prop, value})
const three = (p: P, v: string) => [UNIT[v], UNIT[v], UNIT[v]].join("\n")
/** The measure's geometry fields and the oracle's line metrics. */
const snap = (p: P, view: V) => ({
  inView: vs(p, view, "inView"), contentDOMWidth: vs(p, view, "contentDOMWidth"), contentDOMHeight: vs(p, view, "contentDOMHeight"),
  editorHeight: vs(p, view, "editorHeight"), pixelViewport: vs(p, view, "pixelViewport"),
  defaultLineHeight: get(p, view, "defaultLineHeight"), defaultCharacterWidth: get(p, view, "defaultCharacterWidth"),
  contentHeight: get(p, view, "contentHeight")})

type Case = {name: string, variants?: string[], behaviors: string[], run: (p: P, v: string) => any}
const cases: Case[] = []
const add = (c: Case) => cases.push(c)
const pre = (xs: string[]) => xs.map(x => "view." + x)

// ===== refresh from mustMeasureContent "refresh" alone (row 475, `L` at the `||` of viewstate.ts:272): the oracle's
// wrapping matches the content, mustMeasureContent is set to "refresh" (as document.fonts.ready does,
// editorview.ts:220-223) after a letter spacing of 2 px on the editor's parent has widened every character without
// changing a line's height; the measure re-measures the text size, and the character width becomes 10. Without
// "refresh" (control) the same spacing leaves the oracle's character width at 8.
add({name: "mut5.refresh.fontsReady", behaviors: ["ViewState.measure.B2"], run: (p, v) => {
  const view = mount(p, three(p, v))
  measure(p, view)
  const before = {charWidth: get(p, view, "defaultCharacterWidth"), mustMeasureContent: vs(p, view, "mustMeasureContent")}
  style(p, "letterSpacing", "2px")
  measure(p, view)
  const spacedOnly = {charWidth: get(p, view, "defaultCharacterWidth"), lineHeight: get(p, view, "defaultLineHeight")}
  p.d("vs.set", {view, field: "mustMeasureContent", value: "refresh"})
  measure(p, view)
  return {before, spacedOnly, refreshed: {charWidth: get(p, view, "defaultCharacterWidth"), lineHeight: get(p, view, "defaultLineHeight"),
    mustMeasureContent: vs(p, view, "mustMeasureContent"), oracle: oracle(p, view)}}
}})

// ===== refresh and measureContent from the oracle's wrapping alone (rows 476, 480: `R` at the `||` of viewstate.ts:272
// and `R` at the inner `||` of :274): lineWrapping is turned on by a reconfiguration in a view whose drawn lines are
// short, so the content's height does not change and mustMeasureContent is false; the oracle's wrapping differs from
// the content's white-space, so the measure refreshes the oracle (EditorView.lineWrapping reads it) and rebuilds the
// height map, and the gap after the viewport, which holds the last line of 3000 units, is estimated with wrapping
// (HeightOracle.heightForGap, heightmap.ts:21-26). 100 lines: the viewport ends at line 71.
add({name: "mut5.refresh.wrapToggle", behaviors: ["ViewState.measure.B2", "HeightOracle.mustRefreshForWrapping.B1"], run: (p, v) => {
  const view = mount(p, longLastDoc(p, v, 100, 3000), [tall(p)])
  measure(p, view)
  const before = {oracle: oracle(p, view), height: height(p, view), contentDOMHeight: vs(p, view, "contentDOMHeight"),
    mustMeasureContent: vs(p, view, "mustMeasureContent"), viewport: viewport(p, view)}
  dispatch(p, view, {effects: [p.s("effect.appendConfig", {ext: p.s("ext.lineWrapping")})]})
  const dispatched = {lineWrapping: get(p, view, "lineWrapping"), mustMeasureContent: vs(p, view, "mustMeasureContent")}
  measure(p, view)
  return {before, dispatched, measured: {lineWrapping: get(p, view, "lineWrapping"), oracle: oracle(p, view), height: height(p, view), contentDOMHeight: vs(p, view, "contentDOMHeight"),
    last: p.s("block.info", {of: p.s("view.lineBlockAt", {view, pos: at(v, 99)})})}}
}})

// ===== The scale is read only when the content rectangle has both a width and a height (rows 483, 484: `L` and `R` at
// the `&&` of viewstate.ts:279). The editor's parent is scaled 2 on both axes; the editor is 300 px high; a theme gives the content a height of 0
// and no vertical padding (zeroHeight) or a width of 0 (zeroWidth); the stored scale stays 1 and 1.
for (const [k, spec] of [["zeroHeight", {".cm-content": {height: "0px", minHeight: "0px", paddingTop: "0px", paddingBottom: "0px"}}],
                         ["zeroWidth", {".cm-content": {width: "0px", minWidth: "0px", flexGrow: "0", flexBasis: "0px"}}]] as const)
  add({name: "mut5.scale." + k, behaviors: ["ViewState.measure.B3"], run: (p, v) => {
    style(p, "transformOrigin", "0 0")
    style(p, "transform", "scale(2)")
    const view = mount(p, three(p, v), [tall(p), p.s("ext.theme", {spec})])
    measure(p, view)
    return {scaleX: vs(p, view, "scaleX"), scaleY: vs(p, view, "scaleY"), contentDOMWidth: vs(p, view, "contentDOMWidth"),
      contentDOMHeight: vs(p, view, "contentDOMHeight")}
  }})

// ===== Padding: a change on one side alone is stored (rows 499, 500: `L` and `R` at the `||` of viewstate.ts:292). A
// theme gives the content a padding of 0 on one side and 20 px on the other; the stored paddings start at 0, so the
// first measure changes only the 20 px side.
for (const [k, top, bottom] of [["bottomOnly", "0px", "20px"], ["topOnly", "20px", "0px"]] as const)
  add({name: "mut5.padding." + k, behaviors: ["ViewState.measure.B4"], run: (p, v) => {
    const view = mount(p, three(p, v), [p.s("ext.theme", {spec: {".cm-content": {paddingTop: top, paddingBottom: bottom}}})])
    measure(p, view)
    return {paddingTop: vs(p, view, "paddingTop"), paddingBottom: vs(p, view, "paddingBottom"), documentPadding: get(p, view, "documentPadding"),
      contentHeight: get(p, view, "contentHeight")}
  }})

// ===== Editor width without wrapping does not measure the content (row 503, `T` at viewstate.ts:298): 1000 lines in a
// 300 px editor scrolled to 3000 px while the editor's parent narrows to 500 px, in one measure. The content's height
// is unchanged and mustMeasureContent is false, so measureContent stays false and the bias is 0 (view.ViewState.measure.B13);
// the viewport is recomputed around the scroll position with even margins. The control scrolls alone.
for (const k of ["narrowed", "control"])
  add({name: "mut5.width.noWrap." + k, behaviors: ["ViewState.measure.B5", "ViewState.measure.B13"], run: (p, v) => {
    const view = mount(p, linesDoc(p, v, 1000), [tall(p)])
    measure(p, view)
    const before = {viewport: viewport(p, view), editorWidth: vs(p, view, "editorWidth")}
    p.d("view.scroll", {view, top: 3000})
    if (k == "narrowed") style(p, "width", "500px")
    measure(p, view)
    return {before, after: {viewport: viewport(p, view), editorWidth: vs(p, view, "editorWidth"), contentDOMWidth: vs(p, view, "contentDOMWidth"),
      pixelViewport: vs(p, view, "pixelViewport")}}
  }})

// ===== Editor width with wrapping measures the content (row 504, `F` at viewstate.ts:298): 1000 lines in a wrapping
// 300 px editor, every drawn line one unit long, the last line 200 units long and outside the viewport; the editor's
// parent narrows to 400 px. The content's height is unchanged, so only the wrapping makes the measure read the text
// size (viewstate.ts:337-338); the oracle's line length follows the new content width (75 to 50), while the oracle's
// refresh reports no change (the line height and wrapping are the same) and the height map keeps its heights.
add({name: "mut5.width.wrap", behaviors: ["ViewState.measure.B5", "ViewState.measure.B12"], run: (p, v) => {
  const view = mount(p, longLastDoc(p, v, 1000, 200), [tall(p), p.s("ext.lineWrapping")])
  measure(p, view)
  const before = {oracle: oracle(p, view), height: height(p, view), contentDOMHeight: vs(p, view, "contentDOMHeight")}
  style(p, "width", "400px")
  measure(p, view)
  return {before, narrowed: {oracle: oracle(p, view), height: height(p, view), contentDOMHeight: vs(p, view, "contentDOMHeight"),
    editorWidth: vs(p, view, "editorWidth"), contentDOMWidth: vs(p, view, "contentDOMWidth")}}
}})

// ===== Becoming visible measures the content, becoming hidden does not (rows 517, 518: `T` and `F` at viewstate.ts:322),
// and a hidden editor inside the window is still measured (row 521, `L` at the outer `&&` of :324). Three lines in a 300
// px editor: the base theme's min-height keeps the content 300 px high, so a font size of 20 px on the editor's parent
// changes the line height without changing the content's height. The editor's parent clipped to a height of 0
// (overflow hidden) leaves the content no visible rectangle (inView false) while the editor stays inside the window.
// shown: mounted unclipped, then clipped together with the font change; clipped: mounted clipped, then unclipped
// together with the font change.
add({name: "mut5.inView.hide", behaviors: ["ViewState.measure.B9", "ViewState.measure.B10"], run: (p, v) => {
  const view = mount(p, three(p, v), [tall(p)])
  measure(p, view)
  const before = snap(p, view)
  style(p, "height", "0px"); style(p, "overflow", "hidden"); style(p, "fontSize", "20px")
  measure(p, view)
  return {before, hidden: snap(p, view)}
}})
add({name: "mut5.inView.show", behaviors: ["ViewState.measure.B9", "ViewState.measure.B10"], run: (p, v) => {
  style(p, "height", "0px"); style(p, "overflow", "hidden")
  const view = mount(p, three(p, v), [tall(p)])
  measure(p, view)
  const hidden = snap(p, view)
  style(p, "height", "400px"); style(p, "overflow", "visible"); style(p, "fontSize", "20px")
  measure(p, view)
  return {hidden, shown: snap(p, view)}
}})

// ===== A scroll target lets the measure go on while the editor is outside the window (rows 522, 523: `R` at the outer
// and `L` at the inner `&&` of viewstate.ts:324): the editor's parent 5000 px below the top of the 600 px window, 1000
// lines in a 300 px editor; scrollIntoView of line 500 is dispatched; the measure records the editor's height, and
// EditorView.measure scrolls the target into view (the window scrolls).
add({name: "mut5.inWindow.target", behaviors: ["ViewState.measure.B10", "ViewState.measure.B11"], run: (p, v) => {
  style(p, "top", "5000px")
  const view = mount(p, linesDoc(p, v, 1000), [tall(p)])
  measure(p, view)
  const before = {inView: vs(p, view, "inView"), editorHeight: vs(p, view, "editorHeight"), viewport: viewport(p, view), window: p.s("page.window")}
  dispatch(p, view, {effects: [p.s("effect.scrollIntoView", {pos: at(v, 500)})]})
  measure(p, view)
  return {before, after: {inView: vs(p, view, "inView"), editorHeight: vs(p, view, "editorHeight"), scrollTarget: vs(p, view, "scrollTarget"),
    viewport: viewport(p, view), window: p.s("page.window"), scroller: p.s("view.scroller", {view})}}
}})

// ===== An editor of zero height whose content overflows visibly is in view while its outer element is outside the
// window (row 524, `R` at the inner `&&` of viewstate.ts:324): the editor's own height is 0 and a theme makes the
// scroller's overflow visible, so the content's rectangle lies in the window (inView true) and the editor's rectangle,
// 0 px high at the window's top, does not intersect it; the measure goes on.
add({name: "mut5.inWindow.zeroHeight", behaviors: ["ViewState.measure.B10", "ViewState.measure.B11"], run: (p, v) => {
  const view = mount(p, three(p, v), [tall(p, 0), p.s("ext.theme", {spec: {".cm-scroller": {overflow: "visible"}}})])
  measure(p, view)
  return snap(p, view)
}})

// ===== The editor's height is stored when it changes alone (row 528, `L` at the `||` of viewstate.ts:327): a theme
// makes the editor fill its parent's height (400 px), and the parent then becomes 200 px high; the content's width is
// unchanged.
add({name: "mut5.editorHeight.only", behaviors: ["ViewState.measure.B11"], run: (p, v) => {
  const view = mount(p, linesDoc(p, v, 1000), [p.s("ext.theme", {spec: {"&": {height: "100%"}}})])
  measure(p, view)
  const before = {editorHeight: vs(p, view, "editorHeight"), contentDOMWidth: vs(p, view, "contentDOMWidth")}
  style(p, "height", "200px")
  measure(p, view)
  return {before, after: {editorHeight: vs(p, view, "editorHeight"), contentDOMWidth: vs(p, view, "contentDOMWidth"),
    scroller: p.s("view.scroller", {view})}}
}})

// ===== scaleBlock scales a composite's children (row 813, `F` at viewstate.ts:751): 400000 lines in a 300 px editor
// scrolled to 3.5e6 px, where the measure's viewport change switches to a BigScaler (view.ViewState.updateScaler.B2);
// a block widget (side -1, estimated and drawn 30 px high) before each of the lines from LO to HI, which hold the
// viewport, makes each viewport line a composite of the widget and the line; the composites' children get the
// scaled tops.
const LO = 155400, HI = 156300
add({name: "mut5.scaleBlock.composite", behaviors: ["scaleBlock.B1"], run: (p, v) => {
  const w = p.s("widget", {key: "b", estimatedHeight: 30, domHeight: 30, block: true})
  const deco = p.s("deco.widget", {widget: w, block: true, side: -1})
  const ranges = []
  for (let k = LO; k <= HI; k++) ranges.push(p.s("deco.range", {of: deco, from: at(v, k)}))
  const view = mount(p, linesDoc(p, v, 400000), [tall(p), p.s("ext.decorations", {set: p.s("deco.set", {of: ranges})})])
  p.d("view.scroll", {view, top: 3.5e6}); measure(p, view)
  const vpl = p.s("view.viewportLineBlocks", {view})
  return {scaler: p.s("vs.scaler", {view}), viewport: viewport(p, view), count: p.s("count", {of: vpl}),
    first: p.s("block.info", {of: p.s("item", {of: vpl, index: 0})}),
    last: p.s("block.info", {of: p.s("item", {of: p.s("slice", {of: vpl, start: -1}), index: 0})})}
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
