// Generator of fixtures/heights.jsonl, part 2: viewstate.ts, the EditorView members of the chunk (editorview.ts:96-108,
// :626-681, :821-850) and dom.ts isScrolledToBottom. Run from the repository root (tools/spec_check.py runs it after
// gen-1.ts, in the order of oracle/cm6/order.json):
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-2.ts
// It appends to fixtures/heights.jsonl (fixtureWriter(path, false)) with ids that continue after part 1's last
// (FIRST_ID). Every input is a program of oracle/cm6/heights/interp.ts (its part 2 header: views), built here as data
// and run in the browser runner (tools/cm6/browser.ts) through `b.run`: the recorded input is the one that ran. No
// expected value is written here.
//
// Cases. One function each below, named by `case`; they follow the inputs of the (a) run's page probes
// (oracle/cm6/heights/probe-viewstate-a.ts to probe-viewstate-e.ts, whose case names the behaviors cite), each a
// program in a fresh page. A mounted view measures when the program says so: view.requestMeasure then clock.advance
// 16 (`measure` below), or clock.advance 50 after view.new (`mount`). Whether a measure follows a redraw shows in the
// mustMeasureContent the programs read before it (view.ViewState.measure.B13).
// Variants (descriptive key `variant`): the text class of the documents. A document of lines is `n` lines of one unit:
//   ascii     "x"                      astral    U+1D400 (two code units, one 8 px advance like "x")
//   bmp       "\u00e9"                 cluster   "e" + U+0301 (two code points, the mark of advance 0)
//   crlf, cr  "x", lines joined by CRLF or a lone CR (the editor splits them; each break is one position)
//   u2028sep  "x", lines joined by U+2028 with EditorState.lineSeparator "\u2028"
// Every position a program passes is computed here from the unit's length (`at` and `col`), so that no position falls
// inside a surrogate pair or a cluster (`checkInside` checks the line-gap cases). Line gaps on astral text
// (view.cm6.004.d1, Q14): in the variant astral, cm6 puts a gap end or a visible-range end inside a surrogate pair (it
// counts code units) in the cases gaps.noWrapScrolled, gaps.threshold.over, gaps.maxHoriz, gaps.wrap, gaps.rtl,
// gaps.replaced, gaps.target, gaps.reuse, gaps.blockWidget and gaps.tabs; in the variant cluster, between "e" and
// U+0301, in gaps.noWrapScrolled and gaps.threshold.over. The ends gaps.snap moves to visual line starts
// (moveToLineBoundary) split neither.
// Seed: 20261220 (rng of "@harness/lib", reseeded by ORACLE_SEED_SALT). Random count: RANDOM programs (12): a
// document of 200 to 1500 lines of 1 to 40 units (ascii or astral) in an editor of 150 to 400 px, scrolled to 3 random
// offsets with a measure after each, an edit (an insertion of 0 to 60 line breaks at a random line start, or a
// deletion of up to 30 lines) between them, the viewport, viewports, visible ranges, pixel viewport and 4 line lookups
// read after each step.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty, single, many: the empty document (empty, viewport.deleteAll), one line (gaps.*, big.allCovered), many lines
//     (tall.*, 400000 and 500001 lines in big.*).
//   equal and duplicate elements, the same object reused: the same BlockInfo from lineBlockAt and viewportLineBlocks
//     (short), the viewportLineBlocks array and the viewport object kept by a selection-only update (selViewports), the
//     line-gap objects reused (gaps.reuse), the scaler replaced (big.scaler), LineGap.same on equal lists
//     (lineGap.same).
//   adjacent, overlapping, nested: a block widget beside its line (blockWidget), a selection range over a gap and two
//     avoided positions (gaps.cursor), a block widget inside a long line (gaps.blockWidget), mark, replace and widget
//     side by side (visibleRanges.marks); unsorted input: not applicable (the view sorts nothing the programs give).
//   boundaries: position 0, the document's end, positions past the end and negative (outOfRange.*), heights below 0,
//     past the bottom and NaN, a line boundary height (short), the 7e6 px edge (big.threshold.*), the 4000-unit gap
//     threshold (gaps.threshold.*), the 4 px bottom tolerance (tall.bottom, window.scroll), the 0.005 scale tolerance
//     (scale.nearOne), the 2e6 px horizontal gap (gaps.maxHoriz).
//   consumer and extreme values: every ScrollStrategy "start", "center", "end", "nearest" (scrollTargets.*), heights
//     1e9 and -1e9, 400000 and 500001 lines, a 7.5e6 px block widget, a 300000-unit line, CSS scale 0.5.
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the variants above.
//   one case 100 times the typical size: big.* (400000 lines; 500001 lines detached).
//   dimensions of the package: right to left (gaps.rtl), wrapping on and off (gaps.wrap, gaps.noWrap, wrapToggle),
//     replaced ranges and block widgets (replaced, gaps.replaced, blockWidget, gaps.blockWidget), tabs (gaps.tabs), the
//     scroll parent as the scroller, the window or another element (tall.*, window.scroll, scrollParent.element).
import {rng, fixtureWriter, encode} from "@harness/lib"
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join} from "node:path"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
  .filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk === "heights").map(r => [r.id, r.item_id]))
const SEED = 20261220, RANDOM = 12, FIRST_ID = 282

type V = {$: string}
class P {
  steps: any[] = []
  private i = 0
  /** A step whose value is kept. */
  s(op: string, args: any = {}): V { const as = "v" + this.i++; this.steps.push({op, ...args, as}); return {$: as} }
  /** A step run for its effect. */
  d(op: string, args: any = {}): void { this.steps.push({op, ...args}) }
}

// --- text
const UNIT: Record<string, string> = {ascii: "x", astral: "\u{1D400}", bmp: "\u00e9", cluster: "e\u0301", crlf: "x", cr: "x", u2028sep: "x"}
const SEP: Record<string, string> = {crlf: "\r\n", cr: "\r", u2028sep: "\u2028"}
const sep = (v: string) => SEP[v] ?? "\n"
const ulen = (v: string) => UNIT[v].length
/** The position of the start of line k (0-based) of a document of lines of `per` units each. */
const at = (v: string, k: number, per = 1) => k * (per * ulen(v) + 1)
/** The position `c` units into a line starting at `start`. */
const col = (v: string, start: number, c: number) => start + c * ulen(v)
const LINES = ["ascii", "astral", "crlf", "cr", "u2028sep"]
const TEXT = ["ascii", "astral", "bmp", "cluster", "crlf", "cr", "u2028sep"]
const AA = ["ascii", "astral"]
const GAPS = ["ascii", "astral", "bmp", "cluster"]

/** A document of n lines of `per` units: built in the page (repeat, concat), the input holds no long string. */
function linesDoc(p: P, v: string, n: number, per = 1): V {
  const line = UNIT[v].repeat(per)
  if (n == 1) return p.s("let", {value: line})
  return p.s("concat", {of: [p.s("repeat", {text: line + sep(v), count: n - 1}), line]})
}
/** Text with every "o" replaced by the variant's unit (widths stay: "o" and the units advance 8 px each). */
const sub = (v: string, t: string) => v == "ascii" || !UNIT[v] ? t : t.split("o").join(UNIT[v])
function baseExts(p: P, v: string): V[] { return v == "u2028sep" ? [p.s("ext.lineSeparator", {sep: "\u2028"})] : [] }
function mount(p: P, v: string, doc: V | string, exts: V[] = [], mountIt = true): V {
  const view = p.s("view.new", {doc, extensions: [...baseExts(p, v), ...exts], mount: mountIt})
  if (mountIt) p.d("clock.advance", {ms: 50})
  return view
}
const measure = (p: P, view: V) => { p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16}) }
const tall = (p: P, px = 300) => p.s("ext.height", {px})
const info = (p: P, b: V) => p.s("block.info", {of: b})
const lineAt = (p: P, view: V, pos: any) => info(p, p.s("view.lineBlockAt", {view, pos}))
const lineAtH = (p: P, view: V, height: any) => info(p, p.s("view.lineBlockAtHeight", {view, height}))
const elemAtH = (p: P, view: V, height: any) => info(p, p.s("view.elementAtHeight", {view, height}))
/** A `map` (tools/cm6/program.ts: as a step it stores nothing) held by a `let` step. */
const mapOf = (p: P, m: any) => p.s("let", {value: {op: "map", ...m}})
const capture = (p: P, d: any) => p.s("capture", {do: d})
const blocks = (p: P, view: V) => mapOf(p, {over: p.s("view.viewportLineBlocks", {view}), as: "blk", do: {op: "block.info", of: {$: "blk"}}})
const get = (p: P, view: V, member: string) => p.s("view.get", {view, member})
const vs = (p: P, view: V, field: string) => p.s("vs.get", {view, field})
const vsMany = (p: P, view: V, fields: string[]) => Object.fromEntries(fields.map(f => [f, vs(p, view, f)]))
const viewport = (p: P, view: V) => p.s("view.viewport", {view})
const ranges = (p: P, view: V) => p.s("view.visibleRanges", {view})
const viewports = (p: P, view: V) => p.s("vs.viewports", {view})
const gaps = (p: P, view: V) => p.s("vs.lineGaps", {view})
const scaler = (p: P, view: V) => p.s("vs.scaler", {view})
const oracleFields = (p: P, view: V) => p.s("oracle.fields", {of: p.s("vs.oracle", {view})})
const mapHeight = (p: P, view: V) => p.s("map.info", {of: p.s("vs.heightMap", {view})})
const scroller = (p: P, view: V) => p.s("view.scroller", {view})
const scrollTo = (p: P, view: V, top: any) => p.d("view.scroll", {view, top})
const dispatch = (p: P, view: V, spec: any) => p.d("view.dispatch", {view, ...spec})
const ALL_FIELDS = ["pixelViewport", "inView", "paddingTop", "paddingBottom", "contentDOMWidth", "contentDOMHeight", "editorHeight",
  "editorWidth", "scaleX", "scaleY", "scrollOffset", "scrolledToBottom", "scrollAnchorPos", "scrollAnchorHeight", "printing",
  "mustMeasureContent", "defaultTextDirection", "mustEnforceCursorAssoc", "visibleTop", "visibleBottom", "docHeight", "contentHeight",
  "scrollParent", "scrollTarget"]
const MEMBERS = ["inView", "documentTop", "documentPadding", "scaleX", "scaleY", "contentHeight", "defaultCharacterWidth",
  "defaultLineHeight", "lineWrapping", "textDirection"]
const members = (p: P, view: V, ms = MEMBERS) => Object.fromEntries(ms.map(m => [m, get(p, view, m)]))

type Case = {name: string, variants: string[], behaviors: string[], run: (p: P, v: string) => any,
             inside?: (v: string) => Set<number>, seed?: number, note?: string}
const cases: Case[] = []
const add = (c: Case) => cases.push(c)
const pre = (ids: string[]) => ids.map(i => "view." + i)

// --- views before and right after their first measure
add({name: "detached", variants: TEXT, behaviors: ["EditorView.viewport.B1", "EditorView.visibleRanges.B1", "EditorView.inView.B1",
  "EditorView.documentPadding.B1", "EditorView.scaleX.B1", "EditorView.scaleY.B1", "EditorView.contentHeight.B1",
  "EditorView.defaultCharacterWidth.B1", "EditorView.defaultLineHeight.B1", "EditorView.viewportLineBlocks.B1",
  "EditorView.lineWrapping.B1", "ViewState.fields.B1", "ViewState.constructor.B1", "ViewState.updateViewportLines.B1", "IdScaler.B1"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 4), [], false)
    const before = {members: members(p, view), viewport: viewport(p, view), visibleRanges: ranges(p, view), blocks: blocks(p, view),
      fields: vsMany(p, view, ALL_FIELDS), oracle: oracleFields(p, view), scaler: scaler(p, view), viewports: viewports(p, view),
      measurePending: p.s("view.measurePending", {view})}
    p.d("clock.advance", {ms: 50})
    return {before, afterFrame: {lineHeight: get(p, view, "defaultLineHeight"), contentHeight: get(p, view, "contentHeight"),
      inView: get(p, view, "inView"), pixelViewport: vs(p, view, "pixelViewport"), viewport: viewport(p, view)}}
  }})

add({name: "guessWrapping", variants: ["ascii"], behaviors: ["EditorView.lineWrapping.B1", "ViewState.constructor.B1"],
  run: (p, v) => {
    const one = (exts: V[]) => { const view = mount(p, v, "x", exts, false); return {lineWrapping: get(p, view, "lineWrapping"), oracle: oracleFields(p, view)} }
    return {
      extension: one([p.s("ext.lineWrapping")]),
      exactClass: one([p.s("ext.contentAttributes", {attrs: {class: "cm-lineWrapping"}})]),
      twoClasses: one([p.s("ext.contentAttributes", {attrs: {class: "cm-lineWrapping other"}})]),
      functionValue: one([p.s("ext.contentAttributes", {attrs: {class: "cm-lineWrapping"}, asFunction: true})]),
      none: one([])}
  }})

add({name: "short", variants: TEXT, behaviors: ["EditorView.viewport.B1", "EditorView.visibleRanges.B1", "EditorView.inView.B1",
  "EditorView.documentTop.B1", "EditorView.documentPadding.B1", "EditorView.contentHeight.B1", "EditorView.defaultCharacterWidth.B1",
  "EditorView.defaultLineHeight.B1", "EditorView.viewportLineBlocks.B1", "EditorView.lineBlockAt.B1", "ViewState.lineBlockAt.B1",
  "ViewState.lineBlockAt.B2", "EditorView.lineBlockAtHeight.B1", "ViewState.lineBlockAtHeight.B1", "ViewState.lineBlockAtHeight.B2",
  "EditorView.elementAtHeight.B1", "ViewState.measure.B4", "ViewState.measure.B5", "ViewState.measure.B6", "ViewState.measure.B8",
  "ViewState.measure.B9", "ViewState.measure.B11", "ViewState.measure.B12", "isScrolledToBottom.B2", "ViewState.updateViewportLines.B1",
  "ViewState.getScrollOffset.B1"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 4))
    const len = p.s("view.docLength", {view})
    const vpl = p.s("view.viewportLineBlocks", {view})
    const first = p.s("view.lineBlockAt", {view, pos: 0})
    return {members: members(p, view), viewport: viewport(p, view), visibleRanges: ranges(p, view), blocks: blocks(p, view),
      fields: vsMany(p, view, ALL_FIELDS), oracle: oracleFields(p, view), docLength: len, window: p.s("page.window"),
      lineBlockAt: [0, ulen(v), at(v, 1), at(v, 3), at(v, 3) + ulen(v)].map(pos => lineAt(p, view, pos)),
      lineBlockAtHeight: [-100, 0, 22.390625, 30, 89.5625, 1000].map(h => lineAtH(p, view, h)),
      elementAtHeight: [-100, 0, 30, 1000].map(h => elemAtH(p, view, h)),
      firstIsCached: p.s("same", {a: first, b: p.s("item", {of: vpl, index: 0})}),
      sameArray: p.s("same", {a: vpl, b: p.s("view.viewportLineBlocks", {view})}),
      sameRanges: p.s("same", {a: ranges(p, view), b: ranges(p, view)})}
  }})

add({name: "empty", variants: ["ascii"], behaviors: ["EditorView.viewport.B1", "EditorView.visibleRanges.B1", "EditorView.contentHeight.B1",
  "ViewState.computeVisibleRanges.B1", "EditorView.viewportLineBlocks.B1", "EditorView.elementAtHeight.B1", "EditorView.lineBlockAtHeight.B1"],
  run: (p, v) => {
    const view = mount(p, v, "")
    return {contentHeight: get(p, view, "contentHeight"), viewport: viewport(p, view), visibleRanges: ranges(p, view), blocks: blocks(p, view),
      lineBlockAt0: lineAt(p, view, 0), elementAt50: elemAtH(p, view, 50), lineAtHeight50: lineAtH(p, view, 50)}
  }})

// --- a tall document in a 300 px editor
add({name: "tall.scroll", variants: LINES, behaviors: ["ViewState.measure.B6", "ViewState.measure.B7", "ViewState.measure.B9",
  "ViewState.measure.B11", "ViewState.measure.B13", "ViewState.measure.B15", "ViewState.measure.B16", "ViewState.getViewport.B1",
  "ViewState.viewportIsAppropriate.B1", "ViewState.visibleTop.B1", "ViewState.getScrollOffset.B1", "ViewState.lineBlockAt.B2",
  "ViewState.lineBlockAtHeight.B2", "ViewState.updateForViewport.B1", "EditorView.viewport.B1", "EditorView.visibleRanges.B1",
  "EditorView.contentHeight.B1", "EditorView.lineBlockAt.B1", "EditorView.lineBlockAtHeight.B1"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 1000), [tall(p)])
    const vpl = p.s("view.viewportLineBlocks", {view})
    const start = {viewport: viewport(p, view), viewports: viewports(p, view), visibleRanges: ranges(p, view),
      fields: vsMany(p, view, ["pixelViewport", "visibleTop", "visibleBottom", "editorHeight", "contentDOMWidth", "scrollParent",
        "scrolledToBottom", "scrollOffset"]), contentHeight: get(p, view, "contentHeight"), lines: p.s("count", {of: vpl}),
      first: info(p, p.s("item", {of: vpl, index: 0})), last: lineAt(p, view, p.s("view.docLength", {view}))}
    const steps: any[] = []
    for (const top of [3000, 3020, 500, 6000]) {
      const mm = vs(p, view, "mustMeasureContent")
      scrollTo(p, view, top); measure(p, view)
      const vt = vs(p, view, "visibleTop")
      steps.push({mustMeasureContentBefore: mm, viewport: viewport(p, view), viewports: viewports(p, view),
        pixelViewport: vs(p, view, "pixelViewport"), scrollOffset: vs(p, view, "scrollOffset"), visibleTop: vt,
        lineAtTop: lineAtH(p, view, vt), visibleRanges: ranges(p, view)})
    }
    const outside = {lineBlockAt: [0, at(v, 999), at(v, 999) + ulen(v)].map(pos => lineAt(p, view, pos)),
      lineBlockAtHeight: [0, 22000, 1e9, -1e9].map(h => lineAtH(p, view, h))}
    return {start, steps, outside}
  }})

add({name: "tall.bottom", variants: AA, behaviors: ["isScrolledToBottom.B1", "ViewState.measure.B8", "ViewState.update.B2",
  "ViewState.measure.B7"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 1000), [tall(p)])
    scrollTo(p, view, 1e9); measure(p, view)
    const sc = scroller(p, view)
    const bottom = {viewport: viewport(p, view), scroller: sc, scrolledToBottom: vs(p, view, "scrolledToBottom"),
      scrollAnchorPos: vs(p, view, "scrollAnchorPos")}
    const max = p.s("item", {of: sc, index: "scrollTop"})
    const tolerance: any[] = []
    for (const d of [0, 3, 4, 5]) {
      scrollTo(p, view, p.s("add", {of: [max, -d]})); measure(p, view)
      tolerance.push({scrollTop: p.s("item", {of: scroller(p, view), index: "scrollTop"}), scrolledToBottom: vs(p, view, "scrolledToBottom")})
    }
    scrollTo(p, view, 1e9); measure(p, view)
    const prevHeight = mapHeight(p, view)
    dispatch(p, view, {changes: {from: 0, insert: sep(v).repeat(2)}})
    const anchor = {prevMap: prevHeight, scrollAnchorPos: vs(p, view, "scrollAnchorPos"), scrollAnchorHeight: vs(p, view, "scrollAnchorHeight"),
      scrolledToBottom: vs(p, view, "scrolledToBottom")}
    measure(p, view)
    return {bottom, tolerance, anchor, after: scroller(p, view)}
  }})

add({name: "tall.anchorMiddle", variants: AA, behaviors: ["ViewState.update.B2", "ViewState.scrollAnchorAt.B1"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 1000), [tall(p)])
    scrollTo(p, view, 5000); measure(p, view)
    const vpl = p.s("view.viewportLineBlocks", {view})
    const anchorAt = [5000, 4000, 0, 30000, 4300, 4400, 4470].map(o => info(p, p.s("vs.scrollAnchorAt", {view, offset: o})))
    const at0 = {viewport: viewport(p, view), firstTop: info(p, p.s("item", {of: vpl, index: 0})), anchorAt,
      scrollOffset: vs(p, view, "scrollOffset"), paddingTop: vs(p, view, "paddingTop")}
    dispatch(p, view, {changes: {from: 0, insert: sep(v).repeat(3)}})
    const anchor = {scrollAnchorPos: vs(p, view, "scrollAnchorPos"), scrollAnchorHeight: vs(p, view, "scrollAnchorHeight"),
      scrollOffset: vs(p, view, "scrollOffset")}
    measure(p, view)
    return {at0, anchor, after: scroller(p, view), viewport: viewport(p, view)}
  }})

add({name: "selViewports", variants: LINES, behaviors: ["ViewState.updateForViewport.B1", "EditorView.viewport.B1",
  "ViewState.updateViewportLines.B1", "ViewState.update.B4", "EditorView.viewportLineBlocks.B1"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 1000), [tall(p)])
    const vp0 = p.s("view.viewportObject", {view}), vpl0 = p.s("view.viewportLineBlocks", {view})
    dispatch(p, view, {selection: {anchor: at(v, 5)}})
    const selOnly = {sameViewport: p.s("same", {a: vp0, b: p.s("view.viewportObject", {view})}),
      sameLines: p.s("same", {a: vpl0, b: p.s("view.viewportLineBlocks", {view})}), viewports: viewports(p, view)}
    dispatch(p, view, {selection: p.s("selection.create", {ranges: [p.s("selection.range", {anchor: at(v, 750), head: at(v, 995)})]})})
    const beforeMeasure = viewports(p, view)
    measure(p, view)
    const both = {viewport: viewport(p, view), viewports: viewports(p, view), visibleRanges: ranges(p, view),
      lines: p.s("count", {of: p.s("view.viewportLineBlocks", {view})}),
      anchorLine: lineAt(p, view, at(v, 750)), headLine: lineAt(p, view, at(v, 995))}
    dispatch(p, view, {selection: p.s("selection.create", {ranges: [p.s("selection.range", {anchor: at(v, 5), head: at(v, 995)})]})})
    measure(p, view)
    const headOnly = {viewport: viewport(p, view), viewports: viewports(p, view)}
    dispatch(p, view, {selection: p.s("selection.create", {ranges: [p.s("selection.range", {anchor: at(v, 995), head: at(v, 750)})]})})
    const reversed = viewports(p, view)
    return {selOnly, beforeMeasure, both, headOnly, reversed}
  }})

for (const y of ["start", "center", "end", "nearest"]) add({name: "scrollTargets." + y, variants: AA,
  behaviors: ["ViewState.getViewport.B2", "ViewState.update.B3", "ViewState.update.B6", "ViewState.measure.B15"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 1000), [tall(p)])
    dispatch(p, view, {effects: [p.s("effect.scrollIntoView", {pos: at(v, 600), y})]})
    const before = {viewport: viewport(p, view), scrollTarget: vs(p, view, "scrollTarget")}
    measure(p, view)
    return {before, after: {viewport: viewport(p, view), scrollTop: p.s("item", {of: scroller(p, view), index: "scrollTop"}),
      scrollTarget: vs(p, view, "scrollTarget"), line: lineAt(p, view, at(v, 600))}}
  }})

add({name: "scrollTargets.nearestAbove", variants: AA, behaviors: ["ViewState.getViewport.B2", "ViewState.update.B3"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 1000), [tall(p)])
    scrollTo(p, view, 15000); measure(p, view)
    const vp = viewport(p, view)
    dispatch(p, view, {effects: [p.s("effect.scrollIntoView", {pos: at(v, 100)})]})
    const before = viewport(p, view)
    measure(p, view)
    return {start: vp, before, after: {viewport: viewport(p, view), scrollTop: p.s("item", {of: scroller(p, view), index: "scrollTop"}),
      line: lineAt(p, view, at(v, 100))}}
  }})

// --- decorations and visible ranges
add({name: "replaced", variants: AA, behaviors: ["ViewState.computeVisibleRanges.B1", "staticDeco.B1", "EditorView.visibleRanges.B1"],
  run: (p, v) => {
    const one = (from: number, to: number) => {
      const set = p.s("deco.set", {of: [p.s("deco.range", {of: p.s("deco.replace"), from, to})]})
      const view = mount(p, v, linesDoc(p, v, 1000), [tall(p), p.s("ext.decorations", {set})])
      const vpl = p.s("view.viewportLineBlocks", {view})
      const r = {viewport: viewport(p, view), visibleRanges: ranges(p, view),
        firstLines: mapOf(p, {over: p.s("slice", {of: vpl, start: 0, end: 4}), as: "blk", do: {op: "block.info", of: {$: "blk"}}})}
      p.d("view.destroy", {view})
      return r
    }
    return {big: one(at(v, 2), at(v, 502)), small: one(at(v, 2), at(v, 5)), justUnder: one(at(v, 2), at(v, 2) + 19), atSize: one(at(v, 2), at(v, 2) + 20)}
  }})

add({name: "visibleRanges.marks", variants: AA, behaviors: ["ViewState.computeVisibleRanges.B1", "staticDeco.B1"],
  run: (p, v) => {
    const pre = v == "astral" ? UNIT.astral : "", o = pre.length
    const doc1 = pre + "0123456789\nabcdefghij"
    const rg = (deco: V, from: number, to?: number) => p.s("deco.range", {of: deco, from: from + o, ...(to !== undefined ? {to: to + o} : {})})
    const marks = p.s("deco.set", {of: [rg(p.s("deco.mark", {class: "m"}), 2, 5), rg(p.s("deco.replace"), 8, 12),
      rg(p.s("deco.widget", {widget: p.s("widget", {key: "w", domHeight: 10})}), 14)]})
    const a = mount(p, v, doc1, [p.s("ext.decorations", {set: marks})])
    const r: any = {marks: ranges(p, a)}
    p.d("view.destroy", {view: a})
    const fnSet = p.s("deco.set", {of: [rg(p.s("deco.replace"), 1, 8)]})
    const b = mount(p, v, doc1, [p.s("ext.decorations", {set: fnSet, asFunction: true})])
    r.functionDeco = {visibleRanges: ranges(p, b), line0: lineAt(p, b, 0)}
    p.d("view.destroy", {view: b})
    const doc2 = pre + "0123456789\n" + "y".repeat(40) + "\nabc"
    const big = p.s("deco.set", {of: [rg(p.s("deco.replace"), 2, 30)]})
    const c = mount(p, v, doc2, [p.s("ext.decorations", {set: big})])
    r.replace28 = ranges(p, c)
    p.d("view.destroy", {view: c})
    const outer = p.s("deco.set", {of: [rg(p.s("deco.replace"), 2, 30)]})
    const d = mount(p, v, pre + "0123456789\n" + "y".repeat(40), [p.s("ext.outerDecorations", {set: outer})])
    r.outer = {visibleRanges: ranges(p, d), line0: lineAt(p, d, 0)}
    return r
  }})

add({name: "blockWidget", variants: AA, behaviors: ["EditorView.elementAtHeight.B1", "EditorView.lineBlockAtHeight.B1",
  "ViewState.updateViewportLines.B1", "ViewState.lineBlockAtHeight.B1"],
  run: (p, v) => {
    const set = p.s("deco.set", {of: [p.s("deco.range", {of: p.s("deco.widget", {widget: p.s("widget", {key: "b", block: true, domHeight: 50}),
      block: true, side: 1}), from: ulen(v)})]})
    const view = mount(p, v, linesDoc(p, v, 3), [p.s("ext.decorations", {set})])
    return {blocks: blocks(p, view), elementAt: [0, 25, 40, 80].map(h => elemAtH(p, view, h)),
      lineBlockAtHeight: [0, 25, 40, 80].map(h => lineAtH(p, view, h)), lineBlockAt: lineAt(p, view, ulen(v)),
      widgetOfElement: p.s("not", {of: p.s("not", {of: p.s("block.widget", {of: p.s("view.elementAtHeight", {view, height: 40})})})})}
  }})

// --- readMeasured
add({name: "readMeasured.duringUpdate", variants: AA, behaviors: ["EditorView.elementAtHeight.B2", "EditorView.lineBlockAt.B1",
  "EditorView.viewportLineBlocks.B1", "EditorView.contentHeight.B1", "EditorView.lineBlockAtHeight.B1"],
  run: (p, v) => {
    const log = p.s("list", {of: []})
    const view = mount(p, v, linesDoc(p, v, 2), [p.s("ext.readProbe", {log, height: 0, pos: 0})])
    dispatch(p, view, {changes: {from: 0, insert: UNIT[v] + sep(v)}})
    return {log, after: blocks(p, view)}
  }})

add({name: "readMeasured.pending", variants: AA, behaviors: ["EditorView.elementAtHeight.B3", "EditorView.lineBlockAt.B1",
  "EditorView.lineBlockAtHeight.B1"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 2))
    const set = p.s("deco.set", {of: [p.s("deco.range", {of: p.s("deco.widget", {widget: p.s("widget", {key: "p", block: true, domHeight: 100}),
      block: true}), from: 0})]})
    dispatch(p, view, {effects: [p.s("effect.appendConfig", {ext: p.s("ext.decorations", {set})})]})
    const pendingBefore = p.s("view.measurePending", {view})
    const viaLineBlockAt = lineAt(p, view, 0)
    const viaElement = elemAtH(p, view, 0)
    const pendingAfter = p.s("view.measurePending", {view})
    const viaLineBlockAtAfter = lineAt(p, view, 0)
    return {pendingBefore, viaLineBlockAt, viaElement, pendingAfter, viaLineBlockAtAfter, viaLineAtHeight: lineAtH(p, view, 120)}
  }})

// --- the scaler
add({name: "big.scaler", variants: AA, behaviors: ["ViewState.updateScaler.B1", "ViewState.updateScaler.B2", "BigScaler.get.B1",
  "BigScaler.toDOM.B1", "BigScaler.eq.B1", "scaleBlock.B1", "ViewState.visibleTop.B1", "EditorView.contentHeight.B1", "IdScaler.B1",
  "EditorView.elementAtHeight.B1"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 400000), [tall(p)])
    const start = {map: mapHeight(p, view), docHeight: vs(p, view, "docHeight"), contentHeight: get(p, view, "contentHeight"),
      scaler: scaler(p, view), viewport: viewport(p, view), last: lineAt(p, view, p.s("view.docLength", {view})),
      mid: lineAt(p, view, at(v, 200000)), inViewport: lineAt(p, view, at(v, 10)),
      lineBlockAtHeight: [100, 3.5e6, 6.99e6].map(h => lineAtH(p, view, h)), elementAtHeight: elemAtH(p, view, 3.5e6),
      scrollHeight: p.s("item", {of: scroller(p, view), index: "scrollHeight"})}
    scrollTo(p, view, 3.5e6); measure(p, view)
    const vpl = p.s("view.viewportLineBlocks", {view})
    const middle = {viewport: viewport(p, view), viewports: viewports(p, view), scaler: scaler(p, view),
      fields: vsMany(p, view, ["pixelViewport", "visibleTop", "visibleBottom", "docHeight"]), firstLine: info(p, p.s("item", {of: vpl, index: 0})),
      contentHeight: get(p, view, "contentHeight"), last: lineAt(p, view, p.s("view.docLength", {view})),
      maps: [0, 1e6, 3.5e6, 6.9e6, 7e6].map(n => {
        const from = p.s("vs.scalerMap", {view, fn: "fromDOM", n})
        return {fromDOM: from, back: p.s("vs.scalerMap", {view, fn: "toDOM", n: from}), toDOM: p.s("vs.scalerMap", {view, fn: "toDOM", n})}
      })}
    const before = p.s("vs.scalerObject", {view})
    dispatch(p, view, {changes: {from: at(v, 312600), insert: UNIT[v]}})
    const edited = {sameScaler: p.s("same", {a: before, b: p.s("vs.scalerObject", {view})}), scaler: scaler(p, view)}
    const before2 = p.s("vs.scalerObject", {view})
    dispatch(p, view, {selection: {anchor: at(v, 312601)}})
    const selected = {sameScaler: p.s("same", {a: before2, b: p.s("vs.scalerObject", {view})}), viewports: viewports(p, view)}
    return {start, middle, edited, selected}
  }})

for (const [nm, n] of [["below", 312630], ["above", 312631]] as const) add({name: "big.threshold." + nm, variants: AA,
  behaviors: ["ViewState.updateScaler.B1", "ViewState.updateScaler.B2", "scaleBlock.B1", "BigScaler.get.B1", "IdScaler.B1",
    "BigScaler.eq.B1"],
  run: (p, v) => {
    const log = p.s("list", {of: []})
    const view = mount(p, v, linesDoc(p, v, n), [tall(p), p.s("ext.updateLog", {log})])
    const mounted = {updates: p.s("log.take", {of: log}), map: mapHeight(p, view), scaler: scaler(p, view), contentHeight: get(p, view, "contentHeight"),
      scrollHeight: p.s("item", {of: scroller(p, view), index: "scrollHeight"})}
    dispatch(p, view, {selection: {anchor: 1 * ulen(v)}})
    const updated = {updates: p.s("log.take", {of: log}), scaler: scaler(p, view), contentHeight: get(p, view, "contentHeight"), docHeight: vs(p, view, "docHeight"),
      last: lineAt(p, view, p.s("view.docLength", {view}))}
    // deleting the first two lines: 312629 or 312628 lines, under 7e6 px
    dispatch(p, view, {changes: {from: 0, to: at(v, 2)}})
    return {mounted, updated, deleted: {updates: p.s("log.take", {of: log}), scaler: scaler(p, view), docHeight: vs(p, view, "docHeight")}}
  }})

add({name: "big.construction", variants: AA, behaviors: ["ViewState.constructor.B1", "ViewState.updateScaler.B1", "BigScaler.get.B1"],
  run: (p, v) => {
    const a = mount(p, v, linesDoc(p, v, 312631), [], false)
    const r: any = {at312631: {map: mapHeight(p, a), scaler: scaler(p, a), viewport: viewport(p, a)}}
    const b = mount(p, v, linesDoc(p, v, 500001), [], false)
    r.at500001 = {map: mapHeight(p, b), scaler: scaler(p, b), contentHeight: get(p, b, "contentHeight"),
      last: lineAt(p, b, p.s("view.docLength", {view: b})), viewport: viewport(p, b), viewports: viewports(p, b)}
    return r
  }})

add({name: "big.covered", variants: AA, behaviors: ["BigScaler.get.B3", "scaleBlock.B1", "ViewState.updateScaler.B1"],
  run: (p, v) => {
    const set = p.s("deco.set", {of: [p.s("deco.range", {of: p.s("deco.widget", {widget: p.s("widget", {key: "c", block: true,
      estimatedHeight: 7.5e6, domHeight: 7.5e6}), block: true}), from: 0})]})
    const view = mount(p, v, linesDoc(p, v, 2), [tall(p), p.s("ext.decorations", {set})])
    const mounted = {map: mapHeight(p, view), scaler: scaler(p, view), viewport: viewport(p, view)}
    dispatch(p, view, {selection: {anchor: ulen(v)}})
    return {mounted, updated: {map: mapHeight(p, view), scaler: scaler(p, view), viewport: viewport(p, view),
      contentHeight: get(p, view, "contentHeight"), lines: [0, ulen(v), at(v, 1)].map(pos => lineAt(p, view, pos)), blocks: blocks(p, view)}}
  }})

add({name: "big.allCovered", variants: AA, behaviors: ["BigScaler.get.B2", "ViewState.updateScaler.B1"],
  run: (p, v) => {
    const set = p.s("deco.set", {of: [p.s("deco.range", {of: p.s("deco.widget", {widget: p.s("widget", {key: "c", block: true,
      estimatedHeight: 7.5e6, domHeight: 7.5e6}), block: true, side: 1}), from: ulen(v)})]})
    const view = mount(p, v, UNIT[v], [tall(p), p.s("ext.decorations", {set})])
    dispatch(p, view, {selection: {anchor: ulen(v)}})
    return {map: mapHeight(p, view), scaler: scaler(p, view), viewport: viewport(p, view), contentHeight: get(p, view, "contentHeight")}
  }})

// --- line gaps
/** "one\ntwo\n?" + n units + "!\nfour": the long line is line 2; its first unit is at 9. */
const longDoc = (p: P, v: string, n: number) => p.s("concat", {of: ["one\ntwo\n?", p.s("repeat", {text: UNIT[v], count: n}), "!\nfour"]})
const LONG0 = 9
const gapView = (p: P, view: V) => ({gaps: gaps(p, view), visibleRanges: ranges(p, view)})

add({name: "gaps.noWrap", variants: GAPS, behaviors: ["LineGap.B1", "LineGap.draw.B1", "LineGapWidget.B1", "ViewState.ensureLineGaps.B1",
  "ViewState.ensureLineGaps.B3", "ViewState.ensureLineGaps.B7", "ViewState.ensureLineGaps.B8", "ViewState.ensureLineGaps.B11",
  "ViewState.ensureLineGaps.B12", "ViewState.gapSize.B1", "ViewState.computeVisibleRanges.B1", "findPosition.B1", "lineStructure.B1",
  "ViewState.updateLineGaps.B1"],
  run: (p, v) => {
    const view = mount(p, v, longDoc(p, v, 20000), [tall(p)])
    return {viewport: viewport(p, view), ...gapView(p, view), deco: p.s("vs.lineGapDeco", {view}), charWidth: get(p, view, "defaultCharacterWidth"),
      pixelViewport: vs(p, view, "pixelViewport"), scrollWidth: p.s("item", {of: scroller(p, view), index: "scrollWidth"})}
  }})

add({name: "gaps.noWrapScrolled", variants: GAPS, behaviors: ["ViewState.measure.B17", "ViewState.measure.B18", "ViewState.update.B5",
  "ViewState.mapLineGaps.B1", "ViewState.computeVisibleRanges.B2", "ViewState.ensureLineGaps.B11", "ViewState.updateLineGaps.B1"],
  run: (p, v) => {
    const log = p.s("list", {of: []})
    const view = mount(p, v, longDoc(p, v, 20000), [tall(p), p.s("ext.updateLog", {log})])
    const mounted = p.s("log.take", {of: log})
    p.d("view.scroll", {view, left: 80000}); measure(p, view)
    const scrolled = {scrollLeft: p.s("item", {of: scroller(p, view), index: "scrollLeft"}), ...gapView(p, view),
      pixelViewport: vs(p, view, "pixelViewport"), updates: p.s("log.take", {of: log})}
    dispatch(p, view, {changes: {from: 0, insert: "zz"}})
    const mapped = {...gapView(p, view), updates: p.s("log.take", {of: log})}
    dispatch(p, view, {changes: {from: col(v, LONG0 + 2, 14991), insert: "zz"}})
    const touched = {...gapView(p, view), updates: p.s("log.take", {of: log})}
    measure(p, view)
    return {mounted, scrolled, mapped, touched, measured: {...gapView(p, view), updates: p.s("log.take", {of: log})}}
  }})

add({name: "gaps.cursor", variants: GAPS, behaviors: ["ViewState.ensureLineGaps.B4"],
  run: (p, v) => {
    const view = mount(p, v, longDoc(p, v, 20000), [tall(p)])
    dispatch(p, view, {selection: {anchor: col(v, LONG0, 14991)}})
    const cursor = gapView(p, view)
    dispatch(p, view, {selection: {anchor: col(v, LONG0, 11991), head: col(v, LONG0, 15991)}})
    const range = gapView(p, view)
    dispatch(p, view, {selection: {anchor: col(v, LONG0, 2075)}})
    const nearEdge = gapView(p, view)
    return {cursor, range, nearEdge}
  }})

for (const [nm, cu] of [["under", 3999], ["over", 4001]] as const) add({name: "gaps.threshold." + nm, variants: GAPS,
  behaviors: ["ViewState.ensureLineGaps.B8", "ViewState.ensureLineGaps.B3"],
  run: (p, v) => {
    const n = nm == "under" ? Math.floor(cu / ulen(v)) : Math.ceil(cu / ulen(v))
    const view = mount(p, v, p.s("concat", {of: [p.s("repeat", {text: UNIT[v], count: n}), "\nyyyyyyyyyy"]}))
    return {length: lineAt(p, view, 0), ...gapView(p, view)}
  }})

add({name: "gaps.maxHoriz", variants: AA, behaviors: ["ViewState.ensureLineGaps.B7", "ViewState.ensureLineGaps.B11", "LineGap.draw.B1"],
  run: (p, v) => {
    const view = mount(p, v, p.s("repeat", {text: UNIT[v], count: 300000}), [tall(p)])
    const start = {...gapView(p, view), deco: p.s("vs.lineGapDeco", {view}), scrollWidth: p.s("item", {of: scroller(p, view), index: "scrollWidth"})}
    p.d("view.scroll", {view, left: 1e6}); measure(p, view)
    return {start, scrolled: {scrollLeft: p.s("item", {of: scroller(p, view), index: "scrollLeft"}), ...gapView(p, view),
      pixelViewport: vs(p, view, "pixelViewport")}}
  }})

/** "<" + 10000 times "long line " + ">", with "o" replaced by the variant's unit. */
const wrapText = (v: string) => sub(v, "long line ")
const wrapDoc = (p: P, v: string) => p.s("concat", {of: ["<", p.s("repeat", {text: wrapText(v), count: 10000}), ">"]})
add({name: "gaps.wrap", variants: AA, behaviors: ["ViewState.ensureLineGaps.B10", "ViewState.ensureLineGaps.B9", "LineGapWidget.B1",
  "ViewState.gapSize.B1", "ViewState.measure.B17", "LineGap.draw.B1"],
  run: (p, v) => {
    const view = mount(p, v, wrapDoc(p, v), [tall(p), p.s("ext.lineWrapping")])
    const start = {viewport: viewport(p, view), ...gapView(p, view), deco: p.s("vs.lineGapDeco", {view}), oracle: oracleFields(p, view),
      line: lineAt(p, view, 0), contentHeight: get(p, view, "contentHeight")}
    scrollTo(p, view, p.s("div", {a: p.s("item", {of: scroller(p, view), index: "scrollHeight"}), b: 2})); measure(p, view)
    const middle = {...gapView(p, view), pixelViewport: vs(p, view, "pixelViewport")}
    dispatch(p, view, {effects: [p.s("effect.scrollIntoView", {pos: 1 + 8999 * wrapText(v).length, y: "center"})]})
    const targeted = gapView(p, view)
    measure(p, view)
    return {start, middle, targeted, after: {...gapView(p, view), scrollTop: p.s("item", {of: scroller(p, view), index: "scrollTop"})}}
  }})

add({name: "gaps.snap", variants: AA, behaviors: ["ViewState.ensureLineGaps.B6"],
  run: (p, v) => {
    const view = mount(p, v, wrapDoc(p, v), [tall(p), p.s("ext.lineWrapping")])
    // a new gap is snapped only when its end lies in a visible range from before the measure (viewstate.ts:479-480):
    // scrolls of 3000 px move the start gap's end into the range the previous measure left visible
    const steps = [10000, 13000, 16000].map(top => {
      scrollTo(p, view, top); measure(p, view)
      const g = p.s("copy", {of: gaps(p, view)})
      return {gaps: g, visibleRanges: ranges(p, view),
        starts: mapOf(p, {over: g, as: "gap", do: {op: "view.moveToLineBoundary", view, pos: {op: "item", of: {$: "gap"}, index: "to"}, forward: false, includeWrap: true}})}
    })
    return steps
  }})

add({name: "gaps.rtl", variants: AA, behaviors: ["ViewState.ensureLineGaps.B2", "ViewState.measure.B1"],
  run: (p, v) => {
    const rtl = () => p.s("ext.contentAttributes", {attrs: {style: "direction: rtl"}})
    const a = mount(p, v, p.s("repeat", {text: UNIT[v], count: 20000}), [tall(p), rtl()])
    const noWrap = {textDirection: get(p, a, "textDirection"), ...gapView(p, a)}
    p.d("view.destroy", {view: a})
    const b = mount(p, v, p.s("repeat", {text: UNIT[v], count: 20000}), [tall(p), p.s("ext.lineWrapping"), rtl()])
    return {noWrap, wrap: {textDirection: get(p, b, "textDirection"), ...gapView(p, b)}}
  }})

add({name: "gaps.replaced", variants: AA, behaviors: ["lineStructure.B1", "ViewState.gapSize.B1", "findPosition.B1", "ViewState.ensureLineGaps.B8"],
  run: (p, v) => {
    const set = p.s("deco.set", {of: [p.s("deco.range", {of: p.s("deco.replace"), from: col(v, 0, 5000), to: col(v, 0, 15000)})]})
    const view = mount(p, v, p.s("repeat", {text: UNIT[v], count: 20000}), [tall(p), p.s("ext.decorations", {set})])
    const r = gapView(p, view)
    p.d("view.destroy", {view})
    // a line of 20000 units of which 18000 are collapsed: its structure's total, 2000 units, is under doubleMargin
    const set2 = p.s("deco.set", {of: [p.s("deco.range", {of: p.s("deco.replace"), from: col(v, 0, 1000), to: col(v, 0, 19000)})]})
    const b = mount(p, v, p.s("repeat", {text: UNIT[v], count: 20000}), [tall(p), p.s("ext.decorations", {set: set2})])
    return {...r, mostlyCollapsed: {...gapView(p, b), line: lineAt(p, b, 0)}}
  }})

add({name: "gaps.target", variants: AA, behaviors: ["ViewState.ensureLineGaps.B9", "findFraction.B1", "ViewState.ensureLineGaps.B11",
  "ViewState.update.B6", "ViewState.ensureLineGaps.B5"],
  run: (p, v) => {
    const set = p.s("deco.set", {of: [p.s("deco.range", {of: p.s("deco.replace"), from: col(v, 0, 5000), to: col(v, 0, 15000)})]})
    const a = mount(p, v, p.s("repeat", {text: UNIT[v], count: 20000}), [tall(p)])
    dispatch(p, a, {effects: [p.s("effect.scrollIntoView", {pos: col(v, 0, 15000), y: "center"})]})
    const plain = gapView(p, a)
    measure(p, a)
    const plainAfter = {...gapView(p, a), scrollLeft: p.s("item", {of: scroller(p, a), index: "scrollLeft"})}
    p.d("view.destroy", {view: a})
    const b = mount(p, v, p.s("repeat", {text: UNIT[v], count: 20000}), [tall(p), p.s("ext.decorations", {set})])
    p.d("view.scroll", {view: b, left: 60000}); measure(p, b)
    const scrolled = gapView(p, b)
    // an update computes its gaps before it stores its own target (viewstate.ts:255, :258): the second dispatch's
    // gaps are placed around the first one's target, 10000, inside the collapsed range 5000..15000
    dispatch(p, b, {effects: [p.s("effect.scrollIntoView", {pos: col(v, 0, 10000)})]})
    const collapsed = {...gapView(p, b), scrollTarget: vs(p, b, "scrollTarget")}
    dispatch(p, b, {effects: [p.s("effect.scrollIntoView", {pos: col(v, 0, 17000)})]})
    const afterCollapsed = gapView(p, b)
    measure(p, b)
    return {plain, plainAfter, scrolled, collapsed, afterCollapsed, measured: {...gapView(p, b), scrollTarget: vs(p, b, "scrollTarget"),
      scrollLeft: p.s("item", {of: scroller(p, b), index: "scrollLeft"})}}
  }})

add({name: "gaps.reuse", variants: AA, behaviors: ["ViewState.ensureLineGaps.B5", "find.B1", "ViewState.updateLineGaps.B1", "LineGap.B1", "findPosition.B1",
  "ViewState.ensureLineGaps.B12"],
  run: (p, v) => {
    const view = mount(p, v, p.s("repeat", {text: UNIT[v], count: 20000}), [tall(p)])
    p.d("view.scroll", {view, left: 40000}); measure(p, view)
    const a = p.s("copy", {of: gaps(p, view)})
    p.d("view.scroll", {view, left: 40400}); measure(p, view)
    const b = gaps(p, view)
    const kept = {a, b, sameObjects: p.s("sameItems", {a, b}), visibleRanges: ranges(p, view)}
    p.d("view.scroll", {view, left: 60000}); measure(p, view)
    const c = gaps(p, view)
    const moved = {gaps: c, sameObjects: p.s("sameItems", {a: b, b: c}), visibleRanges: ranges(p, view)}
    p.d("view.scroll", {view, left: 1e9}); measure(p, view)
    return {kept, moved, end: {scrollLeft: p.s("item", {of: scroller(p, view), index: "scrollLeft"}), ...gapView(p, view)}}
  }})

add({name: "gaps.blockWidget", variants: AA, behaviors: ["ViewState.ensureLineGaps.B12"],
  run: (p, v) => {
    const set = p.s("deco.set", {of: [p.s("deco.range", {of: p.s("deco.widget", {widget: p.s("widget", {key: "g", block: true, domHeight: 30}),
      block: true}), from: col(v, 0, 10000)})]})
    const view = mount(p, v, p.s("repeat", {text: UNIT[v], count: 20000}), [tall(p), p.s("ext.decorations", {set})])
    return {...gapView(p, view), blocks: blocks(p, view)}
  }})

add({name: "lineGap.same", variants: ["ascii"], behaviors: ["LineGap.B1"],
  run: (p) => {
    const g = [[2083, 20010, 143416, 143416]], two = [[8, 8008, 64000, 64000], [12083, 20010, 63416, 63416]]
    return {equal: p.s("lineGap.same", {a: two, b: two.map(x => x.slice())}),
      displayOnly: p.s("lineGap.same", {a: g, b: [[2083, 20010, 143416, 2e6]]}),
      size: p.s("lineGap.same", {a: g, b: [[2083, 20010, 143417, 143416]]}),
      from: p.s("lineGap.same", {a: g, b: [[2084, 20010, 143416, 143416]]}),
      length: p.s("lineGap.same", {a: g, b: two}),
      empty: p.s("lineGap.same", {a: [], b: []})}
  }})

// --- update flags, geometry and the measure's inputs
add({name: "flags", variants: AA, behaviors: ["ViewState.computeVisibleRanges.B2", "ViewState.update.B1", "ViewState.update.B4"],
  run: (p, v) => {
    const log = p.s("list", {of: []})
    const view = mount(p, v, linesDoc(p, v, 1000), [tall(p), p.s("ext.updateLog", {log})])
    const mounted = p.s("log.take", {of: log})
    const vpl0 = p.s("view.viewportLineBlocks", {view})
    dispatch(p, view, {changes: {from: 0, insert: UNIT[v]}})
    const editTop = {visibleRanges: ranges(p, view), updates: p.s("log.take", {of: log}),
      linesRebuilt: p.s("not", {of: p.s("same", {a: vpl0, b: p.s("view.viewportLineBlocks", {view})})})}
    dispatch(p, view, {changes: {from: at(v, 5) + ulen(v), insert: "\n"}})
    const newline = {visibleRanges: ranges(p, view), updates: p.s("log.take", {of: log})}
    scrollTo(p, view, 5000); measure(p, view)
    const scrolled = {visibleRanges: ranges(p, view), updates: p.s("log.take", {of: log})}
    dispatch(p, view, {selection: {anchor: ulen(v)}})
    return {mounted, editTop, newline, scrolled, selection: p.s("log.take", {of: log})}
  }})

for (const [nm, t] of [["half", "scale(0.5)"], ["nearOne", "scale(1.004)"]] as const) add({name: "scale." + nm, variants: AA,
  behaviors: ["EditorView.scaleX.B1", "EditorView.scaleY.B1", "ViewState.measure.B3", "ViewState.measure.B4", "EditorView.documentTop.B1",
    "EditorView.documentPadding.B1", "EditorView.defaultLineHeight.B1", "EditorView.defaultCharacterWidth.B1"],
  run: (p, v) => {
    p.d("page.style", {prop: "transform", value: t}); p.d("page.style", {prop: "transformOrigin", value: "0 0"})
    const view = mount(p, v, linesDoc(p, v, 10))
    return {members: members(p, view), line2: lineAt(p, view, at(v, 2)), fields: vsMany(p, view, ["paddingTop", "paddingBottom", "pixelViewport"])}
  }})

add({name: "outOfWindow", variants: AA, behaviors: ["ViewState.measure.B10", "EditorView.inView.B1", "ViewState.mapViewport.B1",
  "ViewState.viewportIsAppropriate.B1", "ViewState.measure.B9"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 1000), [tall(p)])
    const vp = viewport(p, view)
    p.d("page.style", {prop: "top", value: "5000px"}); measure(p, view)
    const out = {inView: get(p, view, "inView"), viewport: viewport(p, view), pixelViewport: vs(p, view, "pixelViewport")}
    dispatch(p, view, {changes: {from: 0, insert: sep(v).repeat(50)}}); measure(p, view)
    const edited = {inView: get(p, view, "inView"), viewport: viewport(p, view)}
    p.d("page.style", {prop: "top", value: "0px"}); measure(p, view)
    return {viewportBefore: vp, out, edited, back: {inView: get(p, view, "inView"), viewport: viewport(p, view)}}
  }})

add({name: "printing", variants: AA, behaviors: ["fullPixelRange.B1"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 1000), [tall(p)])
    p.d("vs.set", {view, field: "printing", value: true}); measure(p, view)
    const printing = {viewport: viewport(p, view), pixelViewport: vs(p, view, "pixelViewport"),
      lines: p.s("count", {of: p.s("view.viewportLineBlocks", {view})})}
    p.d("vs.set", {view, field: "printing", value: false}); measure(p, view)
    return {printing, after: {viewport: viewport(p, view), pixelViewport: vs(p, view, "pixelViewport")}}
  }})

/** "word " repeated, with "o" replaced by the variant's unit; positions in words of wl units. */
const words = (v: string, n: number) => sub(v, "word ").repeat(n)
add({name: "cursorAssoc", variants: AA, behaviors: ["ViewState.update.B7", "ViewState.measure.B19"],
  run: (p, v) => {
    const wl = sub(v, "word ").length
    const flag = (view: V) => vs(p, view, "mustEnforceCursorAssoc")
    const sel = (pos: number, assoc?: number) => p.s("selection.create", {ranges: [p.s("selection.cursor", {pos, ...(assoc !== undefined ? {assoc} : {})})]})
    const a = mount(p, v, words(v, 400), [tall(p), p.s("ext.lineWrapping")])
    p.d("view.focus", {view: a})
    dispatch(p, a, {selection: sel(wl, -1)})
    const r: any = {wrapAssocMinus1: flag(a), hasFocus: get(p, a, "hasFocus")}
    measure(p, a)
    r.afterMeasure = flag(a)
    dispatch(p, a, {selection: sel(2 * wl, 0)})
    r.assoc0 = flag(a)
    dispatch(p, a, {selection: p.s("selection.create", {ranges: [p.s("selection.range", {anchor: wl, head: 2 * wl})]})})
    r.range = flag(a)
    dispatch(p, a, {selection: sel(wl, 1)})
    r.assocPlus1 = flag(a)
    p.d("view.destroy", {view: a})
    const b = mount(p, v, words(v, 400), [tall(p)])
    p.d("view.focus", {view: b})
    dispatch(p, b, {selection: sel(wl, -1)})
    r.noWrap = flag(b)
    p.d("view.destroy", {view: b})
    const c = mount(p, v, words(v, 400), [tall(p), p.s("ext.lineWrapping")])
    dispatch(p, c, {selection: sel(wl, -1)})
    r.noFocus = {flag: flag(c), hasFocus: get(p, c, "hasFocus")}
    measure(p, c)
    r.noFocusAfterMeasure = flag(c)
    return r
  }})

add({name: "documentTop.scroll", variants: AA, behaviors: ["EditorView.documentTop.B1"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 1000), [tall(p)])
    const before = get(p, view, "documentTop")
    scrollTo(p, view, 1000)
    const noMeasure = get(p, view, "documentTop")
    measure(p, view)
    return {before, noMeasure, measured: get(p, view, "documentTop"), viewport: viewport(p, view)}
  }})

add({name: "viewport.insert", variants: LINES, behaviors: ["ViewState.update.B3", "ViewState.mapViewport.B1", "ViewState.viewportIsAppropriate.B1"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 1000), [tall(p)])
    const before = viewport(p, view)
    dispatch(p, view, {changes: {from: at(v, 5), insert: sep(v).repeat(300)}})
    const afterBig = viewport(p, view)
    dispatch(p, view, {changes: {from: at(v, 5), insert: sep(v).repeat(20)}})
    const afterSmall = viewport(p, view)
    dispatch(p, view, {changes: {from: 0, insert: sep(v).repeat(50)}})
    return {before, afterBig, afterSmall, atStart: viewport(p, view)}
  }})

add({name: "viewport.deleteAll", variants: AA, behaviors: ["ViewState.update.B3", "EditorView.viewport.B1", "EditorView.visibleRanges.B1"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 1000), [tall(p)])
    dispatch(p, view, {changes: p.s("record", {of: {from: 0, to: p.s("view.docLength", {view})}})})
    return {viewport: viewport(p, view), blocks: blocks(p, view), visibleRanges: ranges(p, view), contentHeight: get(p, view, "contentHeight")}
  }})

add({name: "hidden", variants: AA, behaviors: ["ViewState.measure.B10", "ViewState.measure.B3", "EditorView.inView.B1",
  "ViewState.viewportIsAppropriate.B1", "ViewState.mapViewport.B1"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 1000), [tall(p)])
    scrollTo(p, view, 3000); measure(p, view)
    const vp = viewport(p, view)
    p.d("page.style", {prop: "display", value: "none"}); measure(p, view)
    const hidden = {...members(p, view, ["inView", "scaleX", "scaleY", "documentPadding", "contentHeight", "documentTop"]),
      pixelViewport: vs(p, view, "pixelViewport"), viewport: viewport(p, view)}
    dispatch(p, view, {changes: {from: 0, insert: sep(v).repeat(10)}}); measure(p, view)
    const edited = {inView: get(p, view, "inView"), viewport: viewport(p, view), contentHeight: get(p, view, "contentHeight")}
    p.d("page.style", {prop: "display", value: ""}); measure(p, view)
    return {viewportBefore: vp, hidden, edited, shown: {inView: get(p, view, "inView"), viewport: viewport(p, view),
      pixelViewport: vs(p, view, "pixelViewport")}}
  }})

add({name: "wrapNarrow", variants: AA, behaviors: ["ViewState.measure.B12", "ViewState.measure.B5", "ViewState.measure.B11"],
  run: (p, v) => {
    const line = words(v, 60)
    const doc = p.s("concat", {of: [p.s("repeat", {text: line + "\n", count: 2003}), line]})
    const view = mount(p, v, doc, [tall(p), p.s("ext.lineWrapping")])
    const snap = () => ({oracle: oracleFields(p, view), fields: vsMany(p, view, ["contentDOMWidth", "editorWidth"]), line0: lineAt(p, view, 0),
      far: lineAt(p, view, p.s("view.docLength", {view})), contentHeight: get(p, view, "contentHeight")})
    const before = snap()
    p.d("page.style", {prop: "width", value: "300px"}); measure(p, view)
    return {before, after: snap()}
  }})

add({name: "wrapToggle", variants: AA, behaviors: ["EditorView.lineWrapping.B1", "ViewState.measure.B2"],
  run: (p, v) => {
    const line = words(v, 60)
    const view = mount(p, v, p.s("concat", {of: [p.s("repeat", {text: line + "\n", count: 4}), line]}))
    const snap = () => ({lineWrapping: get(p, view, "lineWrapping"), line0: lineAt(p, view, 0), oracle: oracleFields(p, view)})
    const before = snap()
    dispatch(p, view, {effects: [p.s("effect.appendConfig", {ext: p.s("ext.lineWrapping")})]})
    const mid = snap()
    measure(p, view)
    return {before, mid, after: snap()}
  }})

add({name: "themeFont", variants: AA, behaviors: ["EditorView.defaultLineHeight.B1", "EditorView.defaultCharacterWidth.B1",
  "ViewState.setMustMeasure.B1", "ViewState.measure.B12"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 5))
    const before = {lineHeight: get(p, view, "defaultLineHeight"), mustMeasure: vs(p, view, "mustMeasureContent")}
    dispatch(p, view, {effects: [p.s("effect.appendConfig", {ext: p.s("ext.theme", {spec: {".cm-content": {fontSize: "32px"}}})})]})
    const mustMeasure = vs(p, view, "mustMeasureContent")
    measure(p, view)
    return {before, mustMeasure, after: {lineHeight: get(p, view, "defaultLineHeight"), charWidth: get(p, view, "defaultCharacterWidth"),
      oracle: oracleFields(p, view), line0: lineAt(p, view, 0), mustMeasure: vs(p, view, "mustMeasureContent")}}
  }})

add({name: "setMustMeasure.refresh", variants: AA, behaviors: ["ViewState.setMustMeasure.B1", "ViewState.measure.B2", "ViewState.measure.B14"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 5))
    p.d("vs.set", {view, field: "mustMeasureContent", value: "refresh"})
    dispatch(p, view, {effects: [p.s("effect.appendConfig", {ext: p.s("ext.theme", {spec: {".cm-line": {color: "red"}}})})]})
    const kept = vs(p, view, "mustMeasureContent")
    const before = oracleFields(p, view)
    measure(p, view)
    return {kept, before, after: {mustMeasure: vs(p, view, "mustMeasureContent"), oracle: oracleFields(p, view), line0: lineAt(p, view, 0)}}
  }})

add({name: "refreshTwoViewports", variants: AA, behaviors: ["ViewState.measure.B14", "EditorView.defaultLineHeight.B1"],
  run: (p, v) => {
    const view = mount(p, v, linesDoc(p, v, 1000), [tall(p)])
    dispatch(p, view, {selection: {anchor: at(v, 750)}}); measure(p, view)
    const before = {viewports: viewports(p, view), l5: lineAt(p, view, at(v, 5)), l750: lineAt(p, view, at(v, 750))}
    dispatch(p, view, {effects: [p.s("effect.appendConfig", {ext: p.s("ext.theme", {spec: {".cm-line:nth-child(odd)": {lineHeight: "40px"}}})})]})
    measure(p, view)
    const vpl = p.s("view.viewportLineBlocks", {view})
    return {before, after: {viewports: viewports(p, view), lineHeight: get(p, view, "defaultLineHeight"), l5: lineAt(p, view, at(v, 5)),
      l6: lineAt(p, view, at(v, 6)), l750: lineAt(p, view, at(v, 750)), l751: lineAt(p, view, at(v, 751)), l900: lineAt(p, view, at(v, 900)),
      first: mapOf(p, {over: p.s("slice", {of: vpl, start: 0, end: 4}), as: "blk", do: {op: "block.info", of: {$: "blk"}}})}}
  }})

add({name: "window.scroll", variants: AA, behaviors: ["isScrolledToBottom.B2", "ViewState.measure.B6", "ViewState.measure.B7",
  "ViewState.measure.B8", "ViewState.getScrollOffset.B1", "EditorView.documentTop.B1"],
  run: (p, v) => {
    p.d("page.style", {prop: "height", value: "auto"})
    const view = mount(p, v, linesDoc(p, v, 200))
    const start = {fields: vsMany(p, view, ["scrollParent", "scrolledToBottom", "pixelViewport", "scrollOffset"]), viewport: viewport(p, view),
      window: p.s("page.window")}
    p.d("page.scrollTo", {y: 1e9})
    const max = p.s("item", {of: p.s("page.window"), index: "pageYOffset"})
    const tolerance: any[] = []
    for (const d of [0, 3, 4, 5]) {
      p.d("page.scrollTo", {y: p.s("add", {of: [max, -d]})}); measure(p, view)
      tolerance.push({window: p.s("page.window"), fields: vsMany(p, view, ["scrolledToBottom", "scrollOffset"])})
    }
    return {start, tolerance, end: {viewport: viewport(p, view), pixelViewport: vs(p, view, "pixelViewport"), documentTop: get(p, view, "documentTop")}}
  }})

add({name: "scrollParent.element", variants: AA, behaviors: ["ViewState.measure.B6", "ViewState.measure.B7", "ViewState.getScrollOffset.B1",
  "ViewState.measure.B8", "isScrolledToBottom.B1", "ViewState.measure.B9"],
  run: (p, v) => {
    // the editor grows with its content inside <div id="editor">, which scrolls: the scroll parent is that element
    p.d("page.style", {prop: "overflow", value: "auto"}); p.d("page.style", {prop: "height", value: "300px"})
    const view = mount(p, v, linesDoc(p, v, 1000))
    const start = {fields: vsMany(p, view, ["scrollParent", "scrollOffset", "scrolledToBottom", "pixelViewport"]), viewport: viewport(p, view),
      parent: p.s("page.editorScroll")}
    p.d("page.scrollEditor", {top: 3000}); measure(p, view)
    const scrolled = {fields: vsMany(p, view, ["scrollOffset", "scrolledToBottom", "pixelViewport", "visibleTop"]), viewport: viewport(p, view),
      documentTop: get(p, view, "documentTop")}
    p.d("page.scrollEditor", {top: 1e9}); measure(p, view)
    return {start, scrolled, bottom: {parent: p.s("page.editorScroll"), fields: vsMany(p, view, ["scrollOffset", "scrolledToBottom"]),
      viewport: viewport(p, view)}}
  }})

add({name: "gaps.tabs", variants: AA, behaviors: ["ViewState.ensureLineGaps.B11", "ViewState.gapSize.B1", "ViewState.computeVisibleRanges.B1"],
  run: (p, v) => {
    // a tab is drawn 32 px wide (tab-size 4 of 8 px), while the estimate counts charWidth (8 px) per position
    const unit = v == "astral" ? "\t\u{1D400}" : "\t", n = v == "astral" ? 10000 : 20000
    const view = mount(p, v, p.s("repeat", {text: unit, count: n}), [tall(p)])
    const start = {...gapView(p, view), deco: p.s("vs.lineGapDeco", {view}), scrollWidth: p.s("item", {of: scroller(p, view), index: "scrollWidth"})}
    p.d("view.scroll", {view, left: 80000}); measure(p, view)
    return {start, scrolled: {scrollLeft: p.s("item", {of: scroller(p, view), index: "scrollLeft"}), ...gapView(p, view),
      pixelViewport: vs(p, view, "pixelViewport"), scrollWidth: p.s("item", {of: scroller(p, view), index: "scrollWidth"})}}
  }})

add({name: "outOfRange", variants: AA, behaviors: ["ViewState.lineBlockAt.B2", "ViewState.lineBlockAtHeight.B2"],
  run: (p, v) => {
    const a = mount(p, v, linesDoc(p, v, 4))
    const shortQ = {neg: capture(p, {op: "block.info", of: {op: "view.lineBlockAt", view: a, pos: -1}}),
      past: capture(p, {op: "block.info", of: {op: "view.lineBlockAt", view: a, pos: at(v, 3) + ulen(v) + 13}}),
      nan: capture(p, {op: "block.info", of: {op: "view.lineBlockAt", view: a, pos: NaN}}),
      heightNaN: capture(p, {op: "block.info", of: {op: "view.lineBlockAtHeight", view: a, height: NaN}}),
      elementNaN: capture(p, {op: "block.info", of: {op: "view.elementAtHeight", view: a, height: NaN}})}
    p.d("view.destroy", {view: a})
    const b = mount(p, v, linesDoc(p, v, 1000), [tall(p)])
    const tallQ = {past: capture(p, {op: "block.info", of: {op: "view.lineBlockAt", view: b, pos: at(v, 2500)}}),
      neg: capture(p, {op: "block.info", of: {op: "view.lineBlockAt", view: b, pos: -5}}),
      heightNeg: capture(p, {op: "block.info", of: {op: "view.lineBlockAtHeight", view: b, height: -1e9}})}
    return {shortQ, tallQ}
  }})

add({name: "outOfRange.uncaught", variants: AA, behaviors: ["ViewState.lineBlockAt.B2"],
  run: (p, v) => {
    const b = mount(p, v, linesDoc(p, v, 1000), [tall(p)])
    const r = lineAt(p, b, at(v, 2500))
    return {r}
  }})

// --- random: scrolls and edits in tall documents
function randomCase(k: number): Case {
  const r = rng(SEED + k)
  const variant = r.chance(0.5) ? "ascii" : "astral"
  const n = 200 + r.int(1301), per = 1 + r.int(40), px = 150 + r.int(251)
  const tops = [0, 0, 0].map(() => r.int(Math.ceil(n * 22.4)))
  const edit = r.chance(0.5) ? {kind: "insert", line: r.int(n), count: r.int(61)} : {kind: "delete", line: r.int(Math.max(1, n - 30)), count: 1 + r.int(30)}
  const queries = [0, 1, 2, 3].map(() => r.int(n))
  return {name: "random." + k, variants: [variant], seed: SEED + k, behaviors: ["ViewState.measure.B9", "ViewState.measure.B15",
    "ViewState.getViewport.B1", "ViewState.viewportIsAppropriate.B1", "ViewState.update.B3", "ViewState.mapViewport.B1",
    "ViewState.computeVisibleRanges.B1", "ViewState.lineBlockAt.B1", "ViewState.lineBlockAt.B2"],
    run: (p, v) => {
      const view = mount(p, v, linesDoc(p, v, n, per), [tall(p, px)])
      const snap = (lines: number) => ({viewport: viewport(p, view), viewports: viewports(p, view), visibleRanges: ranges(p, view),
        pixelViewport: vs(p, view, "pixelViewport"), lines: queries.map(q => lineAt(p, view, at(v, Math.min(q, lines - 1), per)))})
      const out: any[] = [snap(n)]
      let lines = n
      tops.forEach((top, i) => {
        if (i == 1) {
          if (edit.kind == "insert") { dispatch(p, view, {changes: {from: at(v, Math.min(edit.line, lines - 1), per), insert: "\n".repeat(edit.count)}}); lines += edit.count }
          else { const from = at(v, edit.line, per), to = at(v, Math.min(lines - 1, edit.line + edit.count), per)
                 dispatch(p, view, {changes: {from, to}}); lines -= Math.min(lines - 1, edit.line + edit.count) - edit.line }
          out.push(snap(lines))
        }
        scrollTo(p, view, top); measure(p, view)
        out.push(snap(lines))
      })
      return out
    }}
}
for (let k = 0; k < RANDOM; k++) add(randomCase(k))

// --- run (a .ts file under tsx is CommonJS: no top-level await)
/** Positions inside a surrogate pair or a cluster in the programs of the variants whose unit has two code units. */
function checkInside(name: string, v: string, steps: any) {
  if (ulen(v) < 2) return
  const POS = ["pos", "from", "to", "anchor", "head"]
  const walk = (x: any) => {
    if (Array.isArray(x)) { x.forEach(walk); return }
    if (!x || typeof x != "object") return
    for (const k of Object.keys(x)) {
      const val = x[k]
      if (POS.includes(k) && typeof val == "number" && Number.isInteger(val) && val > 0 && x.op != "page.scrollTo") {
        // every position the generator computes is a line start, a unit boundary past "one\ntwo\n?" (9) or a "word"
        // boundary; a position is checked against the unit grid of its document when the case says so
        if (name.startsWith("gaps.") && name != "gaps.wrap" && name != "gaps.snap" && !name.startsWith("gaps.threshold")) {
          const base = name == "gaps.noWrap" || name == "gaps.noWrapScrolled" || name == "gaps.cursor" ? LONG0 : 0
          if (val > base && (val - base) % ulen(v) != 0 && !(name == "gaps.noWrapScrolled" && (val - base - 2) % ulen(v) == 0))
            throw new Error(`${name} ${v}: position ${val} inside a unit`)
        }
      }
      walk(val)
    }
  }
  walk(steps)
}

async function main() {
  const built: {item: string, behaviors: string[], input: any}[] = [], errors: string[] = []
  for (const c of cases) {
    for (const v of c.variants) {
      const p = new P()
      const out = c.run(p, v)
      try { checkInside(c.name, v, p.steps) } catch (e: any) { errors.push(e.message) }
      const input: any = {case: c.name, variant: v, ...(c.seed !== undefined ? {seed: c.seed} : {}), steps: p.steps, out}
      const behaviors = pre(c.behaviors)
      for (const id of behaviors) if (!ITEM.has(id)) errors.push(`${c.name}: no behavior ${id}`)
      built.push({item: ITEM.get(behaviors[0])!, behaviors, input})
    }
  }
  if (errors.length) throw new Error(errors.join("\n"))
  const b = await openBrowser({crate: "ferrum-view", chunk: "heights"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(join(BASE, "fixtures", "heights.jsonl"), false)
  let id = FIRST_ID
  for (const f of built) {
    // the run gets the encoded input, as a replay does (NaN and the like reach the page as the interpreter decodes them)
    const input = encode({engine, ...f.input})
    write(f.item, f.behaviors, input, b.run(input), "F" + String(id++).padStart(4, "0"))
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
