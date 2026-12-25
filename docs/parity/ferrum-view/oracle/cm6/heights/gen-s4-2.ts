// S4 generator of chunk `heights` (ferrum-view), part 2 (docs/parity/ferrum-view/cards/spec-auditor.md "heights
// matcher, part 2"): the fixtures the S4 matcher run wrote to settle the entries of
// docs/parity/ferrum-view/raw/heights-blind.jsonl whose `cm6` is in viewstate.ts, dom.ts, decoration.ts and
// editorview.ts (and the docview.ts and @codemirror/state lines the chunk's items reach). It appends to
// docs/parity/ferrum-view/fixtures/heights.jsonl after gen-s4.ts's F0482 (fixtureWriter(path, false), ids from
// F0483); oracle/cm6/order.json runs it after gen-s4.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-s4-2.ts
// (DRY=1 prints each case's output instead of writing it; ONLY=<case prefix> limits a dry run.) Each fixture is a
// program of interp.ts (its part 2 header documents every op), built here as data and run in the page of
// tools/cm6/browser.ts (linux), each program in a fresh document and realm. A mounted view measures when the program
// says so: view.requestMeasure then clock.advance 16 (`measure`), or clock.advance 50 after view.new (`mount`). Case
// names start with "s4.". No expected value is written here.
//
// Variants (descriptive key `variant`), as gen-2.ts: a document of lines is n lines of one unit, "x" (ascii) or
// U+1D400 (astral, two code units, one 8 px advance like "x"); every position a program passes is computed from the
// unit's length (`at`), so none falls inside a surrogate pair. s4.lineBlockAt.separators holds its own document
// (variant "separators": CRLF, a lone CR and U+2028 with the default line separator); s4.textSize.choice holds its
// own short lines (variant "mixed": ASCII, U+00E9, U+1D400, a tab).
//
// Seed: none: every case is fixed (no draw from rng).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty first line (s4.textSize.choice emptyFirst), a padding of 0.6px that truncates to 0
//     (s4.padding.fraction);
//   single element / many: one line (s4.scale subPixel, s4.pixel.clip noOverflow), 1000 and 400000 lines (s4.bias.up,
//     s4.big.queries);
//   equal and duplicate elements: two views of one document, static and function-valued decorations
//     (s4.functionDeco.estimatedHeight);
//   adjacent, overlapping, nested: a mark inside a short line (s4.textSize.choice markSplit), an editor overflowing
//     both window edges (s4.pixel.clip);
//   boundaries: the 20-character line of measureTextSize (len20, len21), the 0.005 scale tolerance (s4.scale
//     smallChange, tiny), the 1 px rect/offset rule (s4.scale subPixel), heights below 0 and past the bottom under a
//     BigScaler (s4.big.queries), every position of a document with three kinds of line break;
//   consumer and extreme values: scale(0.004), rotate(90deg), estimatedHeight 100 of a block widget;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the variants above;
//   100 times the typical size: 400000 lines (s4.big.queries).
import {fixtureWriter} from "@harness/lib"
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join} from "node:path"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
  .filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk === "heights").map(r => [r.id, r.item_id]))
const FIRST_ID = 483

type V = {$: string}
class P {
  steps: any[] = []
  private i = 0
  s(op: string, args: any = {}): V { const as = "v" + this.i++; this.steps.push({op, ...args, as}); return {$: as} }
  d(op: string, args: any = {}): void { this.steps.push({op, ...args}) }
}

const UNIT: Record<string, string> = {ascii: "x", astral: "\u{1D400}"}
const AA = ["ascii", "astral"]
const ulen = (v: string) => UNIT[v].length
/** The position of the start of line k (0-based) of a document of lines of one unit. */
const at = (v: string, k: number) => k * (ulen(v) + 1)
function linesDoc(p: P, v: string, n: number): V {
  return p.s("concat", {of: [p.s("repeat", {text: UNIT[v] + "\n", count: n - 1}), UNIT[v]]})
}
function mount(p: P, doc: V | string, exts: V[] = [], mountIt = true): V {
  const view = p.s("view.new", {doc, extensions: exts, mount: mountIt})
  if (mountIt) p.d("clock.advance", {ms: 50})
  return view
}
const measure = (p: P, view: V) => { p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16}) }
const tall = (p: P, px = 300) => p.s("ext.height", {px})
const info = (p: P, b: any) => p.s("block.info", {of: b})
const lineAt = (p: P, view: V, pos: any) => info(p, p.s("view.lineBlockAt", {view, pos}))
const lineAtH = (p: P, view: V, height: any) => info(p, p.s("view.lineBlockAtHeight", {view, height}))
const elemAtH = (p: P, view: V, height: any) => info(p, p.s("view.elementAtHeight", {view, height}))
const capture = (p: P, d: any) => p.s("capture", {do: d})
const capLineAtH = (p: P, view: V, height: any) => capture(p, {op: "block.info", of: {op: "view.lineBlockAtHeight", view, height}})
const capElemAtH = (p: P, view: V, height: any) => capture(p, {op: "block.info", of: {op: "view.elementAtHeight", view, height}})
const get = (p: P, view: V, member: string) => p.s("view.get", {view, member})
const vs = (p: P, view: V, field: string) => p.s("vs.get", {view, field})
const vsMany = (p: P, view: V, fields: string[]) => Object.fromEntries(fields.map(f => [f, vs(p, view, f)]))
const members = (p: P, view: V, ms: string[]) => Object.fromEntries(ms.map(m => [m, get(p, view, m)]))
const viewport = (p: P, view: V) => p.s("view.viewport", {view})
const oracleFields = (p: P, view: V) => p.s("oracle.fields", {of: p.s("vs.oracle", {view})})
const style = (p: P, prop: string, value: string) => p.d("page.style", {prop, value})
const destroy = (p: P, view: V) => p.d("view.destroy", {view})

type Case = {name: string, variants: string[], item: string, behaviors: string[], run: (p: P, v: string) => any}
const cases: Case[] = []
const add = (c: Case) => cases.push(c)
const pre = (xs: string[]) => xs.map(x => "view." + x)

// ===== The bias of a measure that scrolls up while the content must be measured (viewstate.ts:346-347, the
// branch dTop < 0 && dBottom < 0). A document change inside the viewport redraws it, so the next measure measures
// the content (mustMeasureContent true) and computes the bias; without the change the same scroll has bias 0.
add({name: "s4.bias.up", variants: AA, item: "view.cm6.003", behaviors: ["ViewState.measure.B13", "ViewState.getViewport.B1",
  "ViewState.measure.B15", "EditorView.viewport.B1"], run: (p, v) => {
  const out: any = {}
  for (const redraw of [true, false]) {
    const view = mount(p, linesDoc(p, v, 1000), [tall(p)])
    p.d("view.scroll", {view, top: 6000}); measure(p, view)
    const down = {viewport: viewport(p, view), pixelViewport: vs(p, view, "pixelViewport")}
    if (redraw) p.d("view.dispatch", {view, changes: {from: at(v, 300), insert: UNIT[v]}})
    const mm = vs(p, view, "mustMeasureContent")
    p.d("view.scroll", {view, top: 3000}); measure(p, view)
    out[redraw ? "redrawn" : "plain"] = {down, mustMeasureContentBefore: mm, viewport: viewport(p, view),
      fields: vsMany(p, view, ["pixelViewport", "visibleTop", "visibleBottom"]),
      fromLine: lineAt(p, view, p.s("item", {of: viewport(p, view), index: "from"})),
      toLine: lineAt(p, view, p.s("item", {of: viewport(p, view), index: "to"}))}
    destroy(p, view)
  }
  return out
}})

// ===== visiblePixelRange's clipping (viewstate.ts:11-36): the window's edges and a scrolling ancestor. The scroller
// is the content's parentNode, whose bottom clip takes window.innerHeight instead of the running bottom
// (viewstate.ts:25): a scroller that overflows only horizontally clips the pixel viewport to its own bottom, below
// the content's. <div id="editor"> is position: absolute (tools/cm6/browser.ts PAGE), so the walk jumps from it to
// its offsetParent, the body (viewstate.ts:27), in every program.
add({name: "s4.pixel.clip", variants: AA, item: "view.cm6.005", behaviors: ["ViewState.measure.B9", "ViewState.measure.B20", "EditorView.inView.B1",
  "ViewState.getViewport.B1", "EditorView.viewport.B1"], run: (p, v) => {
  const snap = (view: V) => ({pixelViewport: vs(p, view, "pixelViewport"), inView: get(p, view, "inView"), viewport: viewport(p, view),
    fields: vsMany(p, view, ["contentDOMHeight", "editorHeight", "scrollParent"]),
    scroller: p.s("view.scroller", {view})})
  const out: any = {}
  const three = p.s("concat", {of: [UNIT[v], "\n", UNIT[v], "\n", UNIT[v]]})
  let view = mount(p, three, [tall(p)])
  out.noOverflow = snap(view); destroy(p, view)
  const wide = p.s("concat", {of: [p.s("repeat", {text: UNIT[v], count: 200}), "\n", UNIT[v], "\n", UNIT[v]]})
  view = mount(p, wide, [tall(p)])
  out.overflowX = snap(view); destroy(p, view)
  // The content shorter than the scroller (min-height 0): without horizontal overflow the content's own bottom
  // clips the range; with it, the scroller's branch replaces the bottom by min(innerHeight, scroller bottom)
  // (viewstate.ts:25), which drops the content's bottom.
  const short = () => p.s("ext.theme", {spec: {".cm-content": {minHeight: "0px"}}})
  view = mount(p, three, [tall(p), short()])
  out.shortContent = snap(view); destroy(p, view)
  view = mount(p, wide, [tall(p), short()])
  out.shortContentOverflowX = snap(view); destroy(p, view)
  style(p, "top", "500px")
  view = mount(p, linesDoc(p, v, 1000), [tall(p)])
  out.belowWindowEdge = snap(view); destroy(p, view)
  style(p, "top", "0px"); style(p, "left", "700px")
  view = mount(p, linesDoc(p, v, 1000), [tall(p)])
  out.rightWindowEdge = snap(view); destroy(p, view)
  style(p, "left", "0px"); style(p, "top", "-200px")
  view = mount(p, linesDoc(p, v, 1000), [tall(p)])
  out.aboveWindowEdge = snap(view)
  return out
}})

// ===== Padding from the computed style, parseInt'ed then multiplied by scaleY (viewstate.ts:290-291).
add({name: "s4.padding.fraction", variants: ["ascii"], item: "view.cm6.020", behaviors: ["ViewState.measure.B4",
  "EditorView.documentPadding.B1", "EditorView.documentTop.B1", "EditorView.contentHeight.B1"], run: (p, v) => {
  const ms = ["documentPadding", "documentTop", "contentHeight", "scaleY", "defaultLineHeight"]
  const one = (padding: string) => {
    const view = mount(p, linesDoc(p, v, 4), [p.s("ext.theme", {spec: {".cm-content": {padding}}})])
    const r = {members: members(p, view, ms), fields: vsMany(p, view, ["paddingTop", "paddingBottom", "pixelViewport"])}
    destroy(p, view)
    return r
  }
  const out: any = {fraction: one("4.7px 0 10.9px"), belowOne: one("0.6px 0 0.6px")}
  style(p, "transform", "scale(0.5)"); style(p, "transformOrigin", "0 0")
  out.fractionScaled = one("4.7px 0 10.9px")
  return out
}})

// ===== getScale (dom.ts:126-131) and measure's 0.005 tolerance (viewstate.ts:279-286): a 1 px difference between
// the transformed rectangle and the integer offset size snaps a ratio to 1; a rotation gives the bounding box's ratios;
// a change of at most 0.005, or a scale not above 0.005, is not stored; a zero-size rectangle keeps the stored scale.
add({name: "s4.scale", variants: ["ascii"], item: "view.cm6.021", behaviors: ["ViewState.measure.B3", "ViewState.measure.B21", "EditorView.scaleX.B1",
  "EditorView.scaleY.B1", "ViewState.measure.B4", "EditorView.defaultLineHeight.B1", "EditorView.inView.B1"], run: (p, v) => {
  const ms = ["scaleX", "scaleY", "inView", "defaultLineHeight", "defaultCharacterWidth", "documentPadding"]
  const snap = (view: V) => ({members: members(p, view, ms), fields: vsMany(p, view, ["contentDOMWidth", "contentDOMHeight", "pixelViewport"])})
  const out: any = {}
  style(p, "transformOrigin", "0 0")
  for (const [k, t, n] of [["subPixelOneLine", "scale(1.01)", 1], ["subPixelTen", "scale(1.01)", 10], ["scale103", "scale(1.03)", 1],
                            ["rotate90", "rotate(90deg)", 4], ["tiny", "scale(0.004)", 4]] as [string, string, number][]) {
    style(p, "transform", t)
    const view = mount(p, linesDoc(p, v, n))
    out[k] = snap(view)
    destroy(p, view)
  }
  style(p, "transform", "scale(0.5)")
  const view = mount(p, linesDoc(p, v, 4))
  const half = snap(view)
  style(p, "transform", "scale(0.503)"); measure(p, view)
  const small = snap(view)
  style(p, "transform", "scale(0.51)"); measure(p, view)
  const larger = snap(view)
  style(p, "display", "none"); measure(p, view)
  const hidden = snap(view)
  style(p, "display", ""); measure(p, view)
  out.changes = {half, small, larger, hidden, shown: snap(view)}
  return out
}})

// ===== Queries under a BigScaler (viewstate.ts:208-209, :217, :590, :596, :611, :748-750): 400000 lines scrolled to
// 3.5e6 px, where the measure's viewport change switches to a BigScaler (view.ViewState.updateScaler.B2).
add({name: "s4.big.queries", variants: AA, item: "view.cm6.150", behaviors: ["scaleBlock.B1", "ViewState.lineBlockAtHeight.B1",
  "ViewState.lineBlockAtHeight.B2", "EditorView.elementAtHeight.B1", "ViewState.lineBlockAt.B1", "ViewState.lineBlockAt.B2",
  "ViewState.updateViewportLines.B1", "ViewState.visibleTop.B1", "BigScaler.toDOM.B1", "EditorView.contentHeight.B1"], run: (p, v) => {
  const view = mount(p, linesDoc(p, v, 400000), [tall(p)])
  p.d("view.scroll", {view, top: 3.5e6}); measure(p, view)
  const vpl = p.s("view.viewportLineBlocks", {view})
  const n = p.s("count", {of: vpl})
  const top = p.s("item", {of: vs(p, view, "pixelViewport"), index: "top"})
  const heights = [-50, 100, 1e6, top, p.s("add", {of: [top, 150]}), 6.99e6, 7.1e6]
  return {scaler: p.s("vs.scaler", {view}), viewport: viewport(p, view),
    fields: vsMany(p, view, ["pixelViewport", "visibleTop", "visibleBottom", "docHeight", "contentHeight"]),
    viewportLines: {count: n, first: capture(p, {op: "block.info", of: {op: "item", of: vpl, index: 0}}),
      last: capture(p, {op: "block.info", of: {op: "item", of: {op: "slice", of: vpl, start: -1}, index: 0}})},
    lineBlockAtHeight: heights.map(h => capLineAtH(p, view, h)),
    elementAtHeight: heights.map(h => capElemAtH(p, view, h)),
    lineBlockAt: [0, at(v, 1), at(v, 1000), p.s("add", {of: [p.s("item", {of: viewport(p, view), index: "from"}), at(v, 2)]}), at(v, 399999)].map(pos => capture(p, {op: "block.info", of: {op: "view.lineBlockAt", view, pos}}))}
}})

// ===== Line breaks of the document with the default separator (state change.ts:3, text.ts): CRLF and a lone CR split
// lines and count one position; U+2028 is a character of its line.
add({name: "s4.lineBlockAt.separators", variants: ["separators"], item: "view.cm6.026", behaviors: ["ViewState.lineBlockAt.B1",
  "EditorView.lineBlockAt.B1", "EditorView.viewportLineBlocks.B1"], run: p => {
  const view = mount(p, "ab\r\ncd\ref\u2028gh\nij")
  const len = 14 // "ab\ncd\nef\u2028gh\nij" as the editor splits it
  return {docLength: p.s("view.docLength", {view}),
    lines: Array.from({length: len + 1}, (_, pos) => lineAt(p, view, pos)),
    count: p.s("count", {of: p.s("view.viewportLineBlocks", {view})})}
}})

// ===== DocView.measureTextSize's choice of line (docview.ts:445-466): the first drawn line of at most 20 positions
// whose every child is a text of printable ASCII, else a dummy line. Line 0 carries a line decoration whose class
// sets line-height 40px, so the line height shows which line was measured.
add({name: "s4.textSize.choice", variants: ["mixed"], item: "view.cm6.040", behaviors: ["ViewState.measure.B12",
  "EditorView.defaultLineHeight.B1", "EditorView.defaultCharacterWidth.B1"], run: p => {
  const out: any = {}
  const theme = () => p.s("ext.theme", {spec: {".big": {lineHeight: "40px"}}})
  const lineDeco = () => p.s("deco.range", {of: p.s("deco.line", {class: "big"}), from: 0})
  const docs: [string, string, boolean][] = [["asciiFirst", "xxx\nyyy", false], ["bmpFirst", "x\u00e9x\nyyy", false],
    ["astralFirst", "x\u{1D400}x\nyyy", false], ["tabFirst", "x\tx\nyyy", false], ["len21", "x".repeat(21) + "\nyyy", false],
    ["len20", "x".repeat(20) + "\nyyy", false], ["emptyFirst", "\nyyy", false], ["markSplit", "xxx\nyyy", true],
    ["noneQualifies", "\u00e9\u00e9\n\u00e9", false]]
  for (const [k, doc, mark] of docs) {
    // noneQualifies: both lines carry the class, so a measured line gives 40 and only the dummy line gives less.
    const ranges = [lineDeco(), ...(mark ? [p.s("deco.range", {of: p.s("deco.mark", {class: "m"}), from: 1, to: 2})] : []),
      ...(k == "noneQualifies" ? [p.s("deco.range", {of: p.s("deco.line", {class: "big"}), from: 3})] : [])]
    const view = mount(p, doc, [theme(), p.s("ext.decorations", {set: p.s("deco.set", {of: ranges, sort: true})})])
    out[k] = {lineHeight: get(p, view, "defaultLineHeight"), charWidth: get(p, view, "defaultCharacterWidth"),
      oracle: oracleFields(p, view), line0: lineAt(p, view, 0)}
    destroy(p, view)
  }
  return out
}})

// ===== A width change without wrapping does not re-measure the text size (viewstate.ts:336: only
// oracle.lineWrapping makes a content width change of more than charWidth refresh); gen-2.ts's wrapNarrow is the
// wrapping side.
add({name: "s4.widthChange.noWrap", variants: AA, item: "view.cm6.039", behaviors: ["ViewState.measure.B12", "ViewState.measure.B5",
  "ViewState.measure.B11", "EditorView.defaultCharacterWidth.B1"], run: (p, v) => {
  const line = p.s("repeat", {text: UNIT[v] + UNIT[v] + UNIT[v] + " ", count: 60})
  const view = mount(p, p.s("concat", {of: [line, "\n", line, "\n", line]}), [tall(p)])
  const snap = () => ({oracle: oracleFields(p, view), fields: vsMany(p, view, ["contentDOMWidth", "editorWidth"]),
    line0: lineAt(p, view, 0), contentHeight: get(p, view, "contentHeight")})
  const before = snap()
  style(p, "width", "300px"); measure(p, view)
  return {before, after: snap()}
}})

// ===== Function-valued decorations do not reach the height map (viewstate.ts:689, staticDeco): an inline widget's
// estimatedHeight (100, height-relevant) counts only from a decoration set given directly. Detached views keep the
// estimates (no measure). A block widget cannot be given through a function at all: the view's tile builder throws
// RangeError("Block decorations may not be specified via plugins") (buildtile.ts:530, raw/render-throws.jsonl).
add({name: "s4.functionDeco.estimatedHeight", variants: ["ascii"], item: "view.cm6.136", behaviors: ["staticDeco.B1",
  "WidgetType.estimatedHeight.B1", "EditorView.contentHeight.B1", "ViewState.constructor.B1"], run: p => {
  const out: any = {}
  for (const asFunction of [false, true]) {
    const set = p.s("deco.set", {of: [p.s("deco.range", {of: p.s("deco.widget", {widget: p.s("widget", {key: "f", estimatedHeight: 100}),
      side: 1}), from: 0})]})
    const view = mount(p, "a\nb", [p.s("ext.decorations", {set, asFunction})], false)
    out[asFunction ? "function" : "static"] = {contentHeight: get(p, view, "contentHeight"), line0: lineAt(p, view, 0),
      map: p.s("map.info", {of: p.s("vs.heightMap", {view})})}
    destroy(p, view)
  }
  return out
}})

// ===== s4.scale over astral lines, added after the cases above were written so that their ids stay: the scales do not
// depend on the lines' text; defaultLineHeight and defaultCharacterWidth come from the dummy line, astral lines being
// no sample (docview.ts:450).
add({...cases.find(c => c.name == "s4.scale")!, variants: ["astral"]})

// --- run (a .ts file under tsx is CommonJS: no top-level await)
async function main() {
  const built: {item: string, behaviors: string[], input: any}[] = [], errors: string[] = []
  for (const c of cases) {
    for (const v of c.variants) {
      const p = new P()
      const out = c.run(p, v)
      const behaviors = pre(c.behaviors)
      for (const id of behaviors) if (!ITEM.has(id)) errors.push(`${c.name}: no behavior ${id}`)
      built.push({item: c.item, behaviors, input: {case: c.name, variant: v, steps: p.steps, out}})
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
