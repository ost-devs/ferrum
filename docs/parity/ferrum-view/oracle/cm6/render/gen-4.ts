// Fourth generator of chunk `render` (ferrum-view), part 4 (docs/parity/ferrum-view/cards/spec-auditor.md "render (b),
// part 4"): the fixtures of the document view of docview.ts, rows 250 to 307 of
// docs/parity/ferrum-view/raw/render-behaviors.jsonl (view.DocView.updateDeco.render.B1 to
// view.DocView.scrollIntoView.render.B6), and of row 12 of raw/render-throws.jsonl (EditorView.coordsForChar outside
// the document). It appends to docs/parity/ferrum-view/fixtures/render.jsonl after gen-3.ts's F0611
// (fixtureWriter(path, false), ids from F0612); oracle/cm6/order.json runs it after gen-3.ts. Run from the repository
// root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-4.ts
// Each fixture is a program of interp.ts (its header documents every op; part 4's ops are under "Part 4"), run in the
// page of tools/cm6/browser.ts (linux), each program in a fresh document and realm. The inputs are the cases the (a)
// run's probe docs/parity/ferrum-view/oracle/cm6/render/probe-page-docview.ts reached (same case names, a group of the
// probe's sequential cases kept in one program where each step needs the state the one before left), written as
// programs, plus the seeded cases.
// Variants: a case whose output holds positions runs twice, "ascii" and "astral": the astral document is the ASCII
// one after a first line holding U+1D400 ("\u{1D400}\n", 3 code units), every document position moved by 3; the
// cases of coordsForChar, measureTextSize and textDirectionAt put astral characters, clusters, CJK, tabs and Hebrew
// in the measured line itself. Positions inside a surrogate pair are asked only where the (a) run's behavior names
// one (CF.astral at 2: D1 positions do not express it, D12).
//
// Count: 223 fixtures, F0612 to F0834.
// Seed: 20261227 (rng of @harness/lib). Seeded cases: 6 random documents (letters, U+00E9, U+1D400, line breaks) with
// a decoration field replaced at random by marks, widgets and replacements while random changes are applied, each
// step recording what DocView.update redrew and the drawn tree; and 6 random coordsForChar sweeps over every
// character boundary of a random line.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the empty document (constructor), no decoration source (D.none), no gap (G.fullyVisible), an empty
//     decoration set replacing marks (U.bounds), an empty line (CF.emptyLine, LH, MT.emptyOnly);
//   single element / many: one source and five (D.order), one wrapper and two (U.wrappers), a 1000-line document;
//   equal and duplicate elements, the same object reused: eq widgets and marks (U.points, U.marks), a function source
//     returning equal decorations (U.fnEqual), equal wrappers with another rank (U.wrappers, U3.rankSwap), the
//     formatting and line gap sets kept by identity (D.order);
//   adjacent, overlapping, nested: adjacent mark changes merged (U.marks), a mark over a replacement (U2), nested
//     wrappers (U3), a widget in a mark on a dropped line (X.nested), wrapper padding around lines (MV);
//   boundaries: positions 0 and the document's end, out of range (-1, length + 1), the viewport's edges (G, CA.gap,
//     S.headInGap), changes touching minWidthFrom and minWidthTo (W2), a line of exactly 20 characters (MT);
//   consumer and extreme values: margins ±1e6 (S.marginClamped*), scroll strategies nearest, start, center, end,
//     assoc -1, 0, 1, widget sides -1 and 1, block true, gap sides -5e8 and 4e8 (G.middle);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the ascii and astral variants, U+00E9, CJK, Hebrew, a ZWJ
//     cluster and a combining mark in the measured lines; CRLF and lone CR do not reach docview.ts as text (the state
//     splits lines on them) and U+2028 is a character of its line (CF.lineBreaks: coordsForChar on a document built from the three);
//   100 times the typical size: the 1000-line documents of G, U.viewportMove, CA.gap, MV.viewportSubset.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/render.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/render-behaviors.jsonl"
const SEED = 20261227
const R = rng(SEED)
const FIRST_ID = 612
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); ITEM[r.id] = r.item_id }
/** "DocView.update.B1" -> "view.DocView.update.render.B1" */
const V = (...xs: string[]) => xs.map(x => { const i = x.lastIndexOf(".B"); return `view.${x.slice(0, i)}.render${x.slice(i)}` })

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms = 100) => op("clock.advance", {ms})
const rec = (o: any) => op("record", {of: o})
const take = (log = "log") => op("log.take", {of: $(log)})
const cap = (e: any) => op("capture", {do: e})
const ext = (facet: string, value: any) => op("ext.facet", {facet, value})
const wg = (name: string, extra: any = {}) => op("widget.make", {log: $("log"), cls: "inline", name, ...extra})
const dr = (d: any, from: number, to?: number) => op("deco.range", to === undefined ? {of: d, from} : {of: d, from, to})
const mk = (from: number, to: number, spec: any) => dr(op("deco.mark", {spec}), from, to)
const wd = (pos: number, w: any, side = 0, block = false) => dr(op("deco.widget", block ? {widget: w, side, block} : {widget: w, side}), pos)
const rp = (from: number, to: number, spec: any = {}) => dr(op("deco.replace", spec), from, to)
const ln = (pos: number, spec: any) => dr(op("deco.line", {spec}), pos)
const decos = (ranges: any[]) => op("ext.decorations", {ranges})
const wraps = (ranges: any[]) => ext("blockWrappers", op("wrapper.set", {of: ranges, sort: true}))
const wrap = (tagName: string, from: number, to: number, extra: any = {}) =>
  op("wrapper.range", {of: op("wrapper.create", {spec: {tagName, ...extra}}), from, to})
const theme = (spec: any) => op("ext.theme", {spec})
const scroller = (h: number) => theme({"&": {height: h + "px"}, ".cm-scroller": {overflow: "auto"}})
const W300 = [scroller(200), theme({"&": {width: "300px"}})]
const vw = $("v")
const dispatch = (spec: any, view: any = vw) => op("view.dispatch", {view, spec})
const sel = (anchor: number) => dispatch({selection: {anchor}})
const measure = (view: any = vw) => [op("view.requestMeasure", {view}), adv()]
const scrollTo = (top: number, view: any = vw) => [op("view.setScroll", {view, top}), ...measure(view)]
const tiles = (view: any = vw) => op("view.tiles", {view})
const html = (view: any = vw) => op("view.html", {view})
const fieldSet = (field: string, ranges: any[]) => op("decoField.set", {of: $(field), ranges})
const wrapSet = (field: string, ranges: any[]) => op("wrapperField.set", {of: $(field), set: op("wrapper.set", {of: ranges, sort: true})})
const effects = (e: any) => rec({effects: e})
const dvo = (name: string, extra: any = {}, view: any = vw) => op("docView." + name, {view, ...extra})
const item = (of: any, index: any) => op("item", {of, index})
const add = (a: any, b: any) => op("num.add", {a, b})
const blockW = (name: string, height: string, extra: any = {}) =>
  op("widget.make", {log: $("log"), cls: "block", name, tag: "div", style: `height: ${height}; display: block`, ...extra})

const ASTRAL = "\u{1D400}", EMOJI = "\u{1F600}"
type Var = {variant: string, d: (s: string) => string, p: (n: number) => number, pre: string}
const ASCII: Var = {variant: "ascii", d: s => s, p: n => n, pre: ""}
const ASTR: Var = {variant: "astral", d: s => ASTRAL + "\n" + s, p: n => n + 3, pre: ASTRAL + "\n"}
const BOTH = [ASCII, ASTR]
/** The 1000-line document of the probe ("line\n" x 999 + "end"), after the variant's first line, built in the page. */
const bigDoc = (v: Var, lines = 999) => op("concat", {of: [v.pre, op("str.repeat", {text: "line\n", count: lines}), "end"]})
const emptyLines = (v: Var) => op("concat", {of: [v.pre, op("str.repeat", {text: "\n", count: 1000})]})
/** The character boundaries of a string (positions not inside a surrogate pair). */
const bounds = (s: string) => { const b: number[] = []; for (let k = 0; k <= s.length; k++) if (!(k > 0 && k < s.length && /[\udc00-\udfff]/.test(s[k]))) b.push(k); return b }

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = 0
  const F = (behaviors: string[], name: string, steps: any, out?: any, extra: any = {}) => {
    for (const x of behaviors) if (!(x in ITEM)) throw new Error("gen-4: unknown behavior " + x)
    const input = out === undefined ? {...steps, case: name, ...extra, engine} : {steps, out, case: name, ...extra, engine}
    write(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), "F" + String(FIRST_ID + n).padStart(4, "0"))
    n++
  }
  /** Steps that mount view v (with log `log`) and let it measure. */
  const mount = (doc: any, extensions: any[] = [], as = "v") => [st(as, op("view.mount", {doc, extensions})), adv()]
  /** Variables named by the steps' "as", in order, as the out template. */
  const outOf = (steps: any[]) => Object.fromEntries(steps.filter(s => s && s.as && !["v", "log", "calls", "spy", "fld", "f2", "f3", "c", "snap", "fresh", "fresh2", "t"].includes(s.as)).map(s => [s.as, $(s.as)]))
  const P = (behaviors: string[], name: string, steps: any[], extra: any = {}) => F(behaviors, name, steps, outOf(steps), extra)

  // ======== D: updateDeco, the decoration sources in precedence order
  for (const v of BOTH) {
    const p = v.p
    P(V("DocView.updateDeco.B1", "DocView.updateDeco.B2", "DocView.updateDeco.B3", "DocView.updateDeco.B4"), `D.order.${v.variant}`, [
      L(), L("calls"),
      ...mount(v.d("abc\ndef"), [decos([mk(p(1), p(2), {class: "s1"})]),
        op("ext.decorationsFnLog", {log: $("calls"), name: "fn", ranges: [mk(p(0), p(1), {class: "fn"})]}),
        op("ext.outerDecorations", {ranges: [mk(p(2), p(3), {class: "o1"})]}),
        op("ext.outerDecorations", {ranges: [mk(p(0), p(3), {class: "o2"})]})]),
      st("sets", dvo("decorations")), st("dynamic", dvo("dynamicMap")), st("identity", dvo("decoIdentity")),
      st("callsAfterMount", op("count", {of: $("calls")})),
      sel(p(1)), st("callsAfterSelection", op("count", {of: $("calls")})),
      ...measure(), st("callsAfterMeasure", op("count", {of: $("calls")}))], {variant: v.variant})
  }
  P(V("DocView.updateDeco.B4"), "D.outerDynamic", [
    L(), ...mount("abc", [op("ext.outerDecorations", {ranges: [], fn: true}), decos([])]),
    st("count", op("count", {of: dvo("decorations")})), st("dynamic", dvo("dynamicMap"))])
  P(V("DocView.updateDeco.B1", "DocView.updateDeco.B4", "DocView.updateDeco.B5"), "D.none", [
    L(), ...mount("abc"), st("sets", dvo("decorations")), st("dynamic", dvo("dynamicMap")), st("identity", dvo("decoIdentity"))])
  P(V("DocView.updateDeco.B5", "DocView.updateDeco.B2"), "D.shrink", [
    L(), L("calls"), st("c", op("compartment.make")),
    ...mount("abc", [op("compartment.of", {comp: $("c"), ext: op("list", {of: [1, 2, 3].map(i => op("ext.decorationsFnLog", {log: $("calls"), name: "fn" + i, ranges: []}))})})]),
    st("before", dvo("dynamicMap")), st("callsBefore", take("calls")),
    dispatch(effects(op("effect.reconfigure", {comp: $("c"), ext: op("list", {of: []})}))),
    st("after", dvo("dynamicMap")), st("count", op("count", {of: dvo("decorations")})), st("callsAfter", take("calls"))])
  for (const v of BOTH) {
    const p = v.p
    P(V("DocView.updateDeco.B6"), `D.wrappers.${v.variant}`, [
      L(), L("calls"),
      ...mount(v.d("ab\ncd"), [op("ext.wrappersFn", {log: $("calls"), name: "fn", set: op("wrapper.set", {of: [wrap("section", p(0), p(2))]})}),
        wraps([wrap("aside", p(3), p(5))])]),
      st("wrapperSets", dvo("wrapperSets")), st("callsAfterMount", op("count", {of: $("calls")})),
      sel(p(1)), st("callsAfterSelection", op("count", {of: $("calls")}))], {variant: v.variant})
  }

  // ======== G: computeBlockGapDeco
  for (const v of BOTH) {
    const p = v.p
    P(V("DocView.computeBlockGapDeco.B1"), `G.fullyVisible.${v.variant}`, [
      L(), ...mount(v.d("ab\ncd")), st("viewports", op("view.viewports", {view: vw})), st("gaps", dvo("blockGaps"))], {variant: v.variant})
    P(V("DocView.computeBlockGapDeco.B1", "DocView.computeBlockGapDeco.B2"), `G.middle.${v.variant}`, [
      L(), ...mount(bigDoc(v), [scroller(200)]), ...scrollTo(6000),
      st("viewport", op("view.viewport", {view: vw})), st("viewports", op("view.viewports", {view: vw})), st("gaps", dvo("blockGaps")),
      st("spans", op("map", {over: $("gaps"), as: "g", do: rec({
        top: item(op("view.lineBlockAt", {view: vw, pos: item($("g"), "from")}), "top"),
        bottom: item(op("view.lineBlockAt", {view: vw, pos: item($("g"), "to")}), "bottom")})})),
      st("scaleY", op("view.scaleY", {view: vw})),
      st("listGapSet", op("slice", {of: dvo("decorations"), start: -2, end: -1})),
      sel(p(2)), adv(),
      st("viewportsWithSelection", op("view.viewports", {view: vw})), st("gapsWithSelection", dvo("blockGaps"))], {variant: v.variant})
    P(V("DocView.computeBlockGapDeco.B3", "DocView.computeBlockGapDeco.B1"), `G.emptyLines.${v.variant}`, [
      L(), ...mount(emptyLines(v), [scroller(200)]), ...scrollTo(8000), sel(p(1)), adv(),
      st("viewportsAt1", op("view.viewports", {view: vw})), st("gapsAt1", dvo("blockGaps")), st("firstBlocksAt1", op("slice", {of: tiles(), start: 0, end: v.pre ? 4 : 3})),
      sel(p(3)), adv(),
      st("viewportsAt3", op("view.viewports", {view: vw})), st("gapsAt3", dvo("blockGaps")), st("firstBlocksAt3", op("slice", {of: tiles(), start: 0, end: v.pre ? 5 : 4}))],
      {variant: v.variant})
    P(V("DocView.computeBlockGapDeco.B3"), `G2.oneLineBetween.${v.variant}`, [
      L(), ...mount(emptyLines(v), [scroller(200)]), ...scrollTo(8000),
      st("viewportBefore", op("view.viewport", {view: vw})),
      dispatch(rec({selection: rec({anchor: add(item($("viewportBefore"), 0), -2)})})), adv(),
      st("viewports", op("view.viewports", {view: vw})), st("gaps", dvo("blockGaps")), st("firstBlocks", op("slice", {of: tiles(), start: 0, end: v.pre ? 6 : 5}))],
      {variant: v.variant})
    P(V("DocView.computeBlockGapDeco.B2"), `G.scaled.${v.variant}`, [
      L(), op("editor.style", {prop: "transform", value: "scale(0.5)"}), op("editor.style", {prop: "transformOrigin", value: "0 0"}),
      ...mount(bigDoc(v), [scroller(200)]), ...scrollTo(6000),
      st("scaleY", op("view.scaleY", {view: vw})), st("gaps", dvo("blockGaps")),
      st("spans", op("map", {over: $("gaps"), as: "g", do: rec({
        top: item(op("view.lineBlockAt", {view: vw, pos: item($("g"), "from")}), "top"),
        bottom: item(op("view.lineBlockAt", {view: vw, pos: item($("g"), "to")}), "bottom")})}))], {variant: v.variant})
  }

  // ======== E: updateEditContextFormatting
  for (const v of BOTH) {
    const p = v.p
    const ecf = (ranges: any[]) => op("effect.editContextFormatting", {ranges})
    P(V("DocView.updateEditContextFormatting.B1", "DocView.updateEditContextFormatting.B2", "DocView.updateDeco.B1"), `E.sequence.${v.variant}`, [
      L(), ...mount(v.d("abcdef")),
      st("initial", dvo("editContextFormatting")),
      dispatch(effects(ecf([mk(p(1), p(3), {class: "u1"})]))),
      st("set", dvo("editContextFormatting")), st("firstSet", item(dvo("decorations"), 0)),
      dispatch({changes: {from: p(0), insert: "XY"}}),
      st("mapped", dvo("editContextFormatting")),
      dispatch(effects(op("list", {of: [ecf([mk(p(0), p(1), {class: "a"})]), ecf([mk(p(4), p(5), {class: "b"})])]}))),
      st("lastWins", dvo("editContextFormatting")),
      dispatch(rec({changes: {from: p(4), to: p(5)}, effects: ecf([mk(p(4), p(6), {class: "c"})])})),
      st("mapThenReplace", dvo("editContextFormatting")),
      L("spy"), dvo("spy", {log: $("spy")}),
      dispatch(effects(ecf([mk(p(1), p(2), {class: "d"})]))),
      st("redraws", take("spy"))], {variant: v.variant})
  }

  // ======== C: the constructor, updateInner's measure flag
  for (const [variant, doc] of [["ascii", ""], ["ascii", "ab"], ["astral", ASTRAL]] as const) {
    P(V("DocView.constructor.B1", "DocView.updateInner.B1"), `C.first.${JSON.stringify(doc).length - 2}.${variant}`, [
      L(), st("v", op("view.mount", {doc})), st("mustMeasureBeforeFrame", op("view.mustMeasure", {view: vw})),
      st("tiles", tiles()), st("root", op("tile.pos", {of: op("tile.at", {view: vw, path: []})})),
      adv(), st("mustMeasureAfterFrame", op("view.mustMeasure", {view: vw})),
      dispatch({changes: {from: 0, insert: "z"}}), st("mustMeasureAfterChange", op("view.mustMeasure", {view: vw})),
      adv(), sel(1), st("mustMeasureAfterSelection", op("view.mustMeasure", {view: vw}))], {variant})
  }

  // ======== U: DocView.update: what is redrawn
  for (const v of BOTH) {
    const p = v.p
    P(V("DocView.update.B1", "DocView.update.B2", "DocView.updateInner.B2"), `U.basic.${v.variant}`, [
      L(), L("spy"), ...mount(v.d("one\ntwo\nthree")), dvo("spy", {log: $("spy")}),
      st("snap", op("view.tileSnapshot", {view: vw})),
      sel(p(2)), st("selectionOnly", take("spy")),
      dispatch({changes: {from: p(5), insert: "x"}}), st("insert", take("spy")),
      st("keptAfterInsert", op("view.tilesKept", {view: vw, since: $("snap")})), st("tilesAfterInsert", tiles()),
      dispatch({changes: [{from: p(0), to: p(1)}, {from: p(8), insert: "\n"}]}), st("twoChanges", take("spy")),
      dispatch({changes: {from: p(0), to: p(0), insert: ""}}), st("emptyChange", take("spy")),
      ...measure(), st("measureCycle", take("spy"))], {variant: v.variant})
    const field = (init: any[] = []) => [st("fld", op("decoField.make", {init}))]
    const deco8 = (init: any[] = []) => [L(), L("spy"), ...field(init), ...mount(v.d("abcdefgh"), [op("decoField.ext", {of: $("fld")})]), dvo("spy", {log: $("spy")})]
    const step = (name: string, ranges: any[], changes?: any) =>
      [dispatch(changes ? rec({changes, effects: fieldSet("fld", ranges)}) : effects(fieldSet("fld", ranges))), st(name, take("spy"))]
    P(V("DecorationComparator.compareRange.B1", "findChangedDeco.B1", "DocView.update.B5", "DocView.update.B1"), `U.marks.${v.variant}`, [
      ...deco8(),
      ...step("markAdded", [mk(p(1), p(3), {class: "a"})]),
      ...step("markEqual", [mk(p(1), p(3), {class: "a"})]),
      ...step("markClassChanged", [mk(p(1), p(3), {class: "b"})]),
      ...step("adjacentAdded", [mk(p(1), p(3), {class: "b"}), mk(p(3), p(4), {class: "c"})]),
      ...step("adjacentMerged", [mk(p(1), p(2), {class: "x"}), mk(p(2), p(3), {class: "y"}), mk(p(3), p(4), {class: "c"})]),
      ...step("separate", [mk(p(1), p(2), {class: "x"}), mk(p(2), p(3), {class: "y"}), mk(p(3), p(4), {class: "c"}), mk(p(6), p(7), {class: "z"})]),
      ...step("bigChange", [mk(p(0), p(8), {class: "x"})])], {variant: v.variant})
    P(V("DecorationComparator.boundChange.B1", "findChangedDeco.B1"), `U.bounds.${v.variant}`, [
      ...deco8([mk(p(0), p(8), {class: "x"})]),
      ...step("boundSplit", [mk(p(0), p(4), {class: "x"}), mk(p(4), p(8), {class: "x"})]),
      ...step("boundJoin", [mk(p(0), p(8), {class: "x"})]),
      ...step("removeAll", [])], {variant: v.variant})
    P(V("DecorationComparator.comparePoint.B1", "findChangedDeco.B1"), `U.points.${v.variant}`, [
      ...deco8(),
      ...step("pointAdded", [wd(p(2), wg("P"))]),
      ...step("pointEqual", [wd(p(2), wg("P"))]),
      ...step("pointChanged", [wd(p(2), wg("Q"))]),
      ...step("replaceAdded", [rp(p(1), p(3), {widget: wg("R")})]),
      ...step("markUnderReplace", [rp(p(1), p(3), {widget: wg("R")}), mk(p(1), p(3), {class: "inside"})]),
      st("widgetCalls", take())], {variant: v.variant})
    P(V("DocView.update.B5", "DocView.update.B2", "findChangedDeco.B1"), `U.docAndDeco.${v.variant}`, [
      ...deco8([rp(p(1), p(3), {widget: wg("R")}), mk(p(1), p(3), {class: "inside"})]),
      ...step("docAndDeco", [mk(p(6), p(7), {class: "m"})], {from: p(0), insert: "XY"}),
      ...step("docAndDecoBefore", [mk(p(0), p(2), {class: "m"})], {from: p(9), insert: "Z"}),
      ...step("docAndDecoOverlap", [mk(p(2), p(4), {class: "m"})], {from: p(3), to: p(5)}),
      st("tiles", tiles())], {variant: v.variant})
    // wrappers
    const sec = (from: number, to: number, a: any = {}) => wrap("section", from, to, a)
    const wstep = (name: string, ranges: any[]) => [dispatch(effects(wrapSet("fld", ranges))), st(name, take("spy"))]
    P(V("WrapperComparator.compareRange.B1", "WrapperComparator.boundChange.B1", "WrapperComparator.comparePoint.B1", "findChangedWrappers.B1", "DocView.update.B6"),
      `U.wrappers.${v.variant}`, [
      L(), L("spy"), st("fld", op("wrapperField.make", {init: op("wrapper.set", {of: []})})),
      ...mount(v.d("ab\ncd\nef\ngh"), [op("wrapperField.ext", {of: $("fld")})]), dvo("spy", {log: $("spy")}),
      ...wstep("wrapperAdded", [sec(p(3), p(5))]),
      ...wstep("wrapperEqual", [sec(p(3), p(5))]),
      ...wstep("wrapperRankOnly", [sec(p(3), p(5), {rank: 90})]),
      ...wstep("wrapperAttrs", [sec(p(3), p(5), {attributes: {class: "k"}})]),
      ...wstep("wrapperTwo", [sec(p(0), p(5)), sec(p(6), p(8))]),
      ...wstep("wrapperSplitSame", [sec(p(0), p(3)), sec(p(3), p(8))]), st("splitTiles", tiles()),
      ...wstep("wrapperJoinSame", [sec(p(0), p(8))]), st("joinTiles", tiles()),
      ...wstep("wrapperEmpty", [sec(p(4), p(4))]), st("emptyTiles", tiles())], {variant: v.variant})
    // the split of U.wrappers drawn incrementally and by a fresh view of the same state
    P(V("WrapperComparator.boundChange.B1", "findChangedWrappers.B1"), `U.wrapperSplitFresh.${v.variant}`, [
      L(), L("spy"), st("fld", op("wrapperField.make", {init: op("wrapper.set", {of: [sec(p(0), p(5)), sec(p(6), p(8))], sort: true})})),
      ...mount(v.d("ab\ncd\nef\ngh"), [op("wrapperField.ext", {of: $("fld")})]), dvo("spy", {log: $("spy")}),
      st("before", tiles()),
      ...wstep("split", [sec(p(0), p(3)), sec(p(3), p(8))]), st("incremental", tiles()), st("incrementalHtml", html()),
      st("f2", op("wrapperField.make", {init: op("wrapper.set", {of: [sec(p(0), p(3)), sec(p(3), p(8))], sort: true})})),
      st("fresh", op("view.mount", {doc: v.d("ab\ncd\nef\ngh"), extensions: [op("wrapperField.ext", {of: $("f2")})]})), adv(),
      st("freshTiles", tiles($("fresh"))), st("freshHtml", html($("fresh")))], {variant: v.variant})
    P(V("DecorationComparator.compareRange.B1", "DocView.update.B1"), `U.fnEqual.${v.variant}`, [
      L(), L("spy"), L("calls"),
      ...mount(v.d("abcdef"), [op("ext.decorationsFnLog", {log: $("calls"), name: "fn", fresh: true, ranges: [mk(p(1), p(3), {class: "a"}), wd(p(4), wg("P"))]})]),
      dvo("spy", {log: $("spy")}), st("callsBefore", take("calls")),
      sel(p(1)), st("fnEqual", take("spy")), st("callsAfter", take("calls")), st("widgetCalls", take())], {variant: v.variant})
    P(V("DocView.update.B7", "DocView.computeBlockGapDeco.B1"), `U.viewportMove.${v.variant}`, [
      L(), L("spy"), ...mount(bigDoc(v), [scroller(200)]), dvo("spy", {log: $("spy")}),
      ...scrollTo(6000), st("viewportMove", take("spy")), st("viewport", op("view.viewport", {view: vw}))], {variant: v.variant})
    // U2: a mark over exactly a replaced range, against a fresh view
    P(V("DecorationComparator.comparePoint.B1"), `U2.markOverReplace.${v.variant}`, [
      ...deco8([rp(p(1), p(3), {widget: wg("R")})]),
      ...step("markOverReplace", [rp(p(1), p(3), {widget: wg("R")}), mk(p(1), p(3), {class: "inside"})]),
      st("incremental", html()),
      st("f2", op("decoField.make", {init: [rp(p(1), p(3), {widget: wg("R")}), mk(p(1), p(3), {class: "inside"})]})),
      st("fresh", op("view.mount", {doc: v.d("abcdefgh"), extensions: [op("decoField.ext", {of: $("f2")})]})), adv(),
      st("freshHtml", html($("fresh"))), op("view.destroy", {view: $("fresh")}),
      ...step("markAroundReplace", [rp(p(1), p(3), {widget: wg("R")}), mk(p(0), p(4), {class: "around"})]),
      st("incrementalAround", html()),
      st("f3", op("decoField.make", {init: [rp(p(1), p(3), {widget: wg("R")}), mk(p(0), p(4), {class: "around"})]})),
      st("fresh2", op("view.mount", {doc: v.d("abcdefgh"), extensions: [op("decoField.ext", {of: $("f3")})]})), adv(),
      st("freshAroundHtml", html($("fresh2"))), op("view.destroy", {view: $("fresh2")})], {variant: v.variant})
    // U3: two overlapping wrappers whose ranks are swapped (render-q11)
    const A = (r: number) => wrap("section", p(0), p(8), {rank: r}), B = (r: number) => wrap("aside", p(3), p(5), {rank: r})
    P(V("WrapperComparator.compareRange.B1"), `U3.rankSwap.${v.variant}`, [
      L(), L("spy"), st("fld", op("wrapperField.make", {init: op("wrapper.set", {of: [A(10), B(90)], sort: true})})),
      ...mount(v.d("ab\ncd\nef"), [op("wrapperField.ext", {of: $("fld")})]), dvo("spy", {log: $("spy")}),
      st("before", html()),
      ...wstep("rankSwap", [A(90), B(10)]),
      st("incremental", html()),
      st("f2", op("wrapperField.make", {init: op("wrapper.set", {of: [A(90), B(10)], sort: true})})),
      st("fresh", op("view.mount", {doc: v.d("ab\ncd\nef"), extensions: [op("wrapperField.ext", {of: $("f2")})]})), adv(),
      st("freshHtml", html($("fresh")))], {variant: v.variant})
  }

  // ======== W: minWidth
  for (const v of BOTH) {
    const p = v.p
    const mw = () => dvo("minWidth")
    const mwAt = (k: string) => item(dvo("minWidth"), k)
    P(V("DocView.update.B3", "DocView.update.B4", "DocView.updateInner.B3", "DocView.measureVisibleLineHeights.B5"), `W.sequence.${v.variant}`, [
      L(), ...mount(v.d("a\n" + "x".repeat(200) + "\nb"), W300),
      st("measured", mw()), st("sizes", op("view.sizes", {view: vw})),
      dispatch({changes: {from: p(0), insert: "zz"}}), st("changeBefore", mw()),
      dispatch({changes: {from: p(1), to: p(2)}}), st("changeBeforeAgain", mw()),
      dispatch(rec({changes: rec({from: op("view.docLength", {view: vw}), insert: "Q"})})), st("changeAfter", mw()),
      dispatch(rec({changes: rec({from: mwAt("to"), insert: "!"})})), st("insertAtTo", mw()),
      ...measure(), st("remeasured", mw()),
      dispatch(rec({changes: rec({from: add(mwAt("from"), -1), to: mwAt("from")})})), st("deleteEndingAtFrom", mw()),
      ...measure(), st("remeasured2", mw()),
      dispatch(rec({changes: rec({from: add(mwAt("from"), 5), insert: "y"})})), st("changeInside", mw()),
      sel(p(0)), st("noChange", mw())], {variant: v.variant})
    const grow = () => [
      {...dispatch(rec({changes: rec({from: op("view.docLength", {view: vw}), insert: "."})})), if: op("not", {of: mwAt("minWidth")})},
      {...op("view.requestMeasure", {view: vw}), if: op("not", {of: mwAt("minWidth")})}, adv()]
    P(V("DocView.update.B3", "DocView.update.B4", "DocView.updateInner.B3", "DocView.measureVisibleLineHeights.B5"), `W2.sequence.${v.variant}`, [
      L(), ...mount(v.d("a\n" + "x".repeat(200) + "\nb"), W300),
      ...grow(), ...grow(), ...grow(),
      st("set", mw()),
      dispatch({changes: {from: p(0), insert: "zz"}}), st("changeBefore", mw()),
      dispatch(rec({changes: rec({from: op("view.docLength", {view: vw}), insert: "Q"})})), st("changeAfter", mw()),
      dispatch(rec({changes: rec({from: add(mwAt("from"), -1), to: add(mwAt("from"), -1), insert: "k"})})), st("insertJustBeforeFrom", mw()),
      dispatch(rec({changes: rec({from: mwAt("from"), insert: "k"})})), st("insertAtFrom", mw()),
      ...measure(), st("reset", mw()),
      dispatch(rec({changes: rec({from: add(mwAt("to"), 1), to: add(mwAt("to"), 2)})})), st("deleteAfterTo", mw()),
      dispatch(rec({changes: rec({from: mwAt("to"), insert: "k"})})), st("insertAtTo", mw()),
      ...measure(), st("remeasured", mw())], {variant: v.variant})
  }
  P(V("DocView.measureVisibleLineHeights.B5"), "W.narrow", [L(), ...mount("abc\ndef", [scroller(200)]), st("minWidth", dvo("minWidth"))])

  // ======== X: destroy and destroyDropped
  for (const v of BOTH) {
    const p = v.p
    P(V("destroyDropped.B2"), `X.viewDestroy.${v.variant}`, [
      L(), ...mount(v.d("ab\ncd"), [decos([wd(p(1), wg("A")), wd(p(4), wg("B")), rp(p(3), p(4), {widget: wg("C")})])]),
      st("draw", take()), op("view.destroy", {view: vw}), st("destroyed", take())], {variant: v.variant})
    P(V("destroyDropped.B1", "destroyDropped.B2", "DocView.updateInner.B2"), `X.edits.${v.variant}`, [
      L(), st("fld", op("decoField.make", {init: [wd(p(1), wg("A")), wd(p(4), wg("B"))]})),
      ...mount(v.d("ab\ncd\nef"), [op("decoField.ext", {of: $("fld")})]), st("draw", take()),
      dispatch({changes: {from: p(7), insert: "z"}}), st("editOtherLine", take()),
      dispatch({changes: {from: p(2), insert: "y"}}), st("editSameLine", take()),
      dispatch({changes: {from: p(0), to: p(2)}}), st("deleteWidget", take()),
      dispatch(effects(fieldSet("fld", [wd(p(2), wg("B2", {key: "B"}))]))), st("eqWidgetMoved", take()),
      op("view.setState", {view: vw, state: op("state.create", {doc: "x"})}), st("setState", take()),
      op("view.destroy", {view: vw}), st("afterSetStateDestroy", take())], {variant: v.variant})
    P(V("destroyDropped.B1"), `X.nested.${v.variant}`, [
      L(), ...mount(v.d("ab\ncd"), [decos([mk(p(0), p(2), {class: "m"}), wd(p(1), wg("In"))])]), st("draw", take()),
      dispatch({changes: {from: p(0), to: p(3)}}), st("nested", take())], {variant: v.variant})
    P(V("destroyDropped.B1"), `X2.nested.${v.variant}`, [
      L(), st("fld", op("decoField.make", {init: [mk(p(0), p(2), {class: "m"}), wd(p(1), wg("In"))]})),
      ...mount(v.d("ab\ncd"), [op("decoField.ext", {of: $("fld")})]), st("draw", take()),
      dispatch({changes: {from: p(0), to: p(3)}}), st("nested", take())], {variant: v.variant})
  }

  // ======== CA: DocView.coordsAt and DocView.lineAt
  for (const v of BOTH) {
    const p = v.p
    const ca = (pos: number, side: number, rtl?: boolean) => dvo("coordsAt", rtl === undefined ? {pos: p(pos), side} : {pos: p(pos), side, rtl})
    const la = (pos: number, side: number) => op("docView.lineAt", {view: vw, pos: p(pos), side})
    P(V("DocView.coordsAt.B3", "DocView.coordsAt.B1", "DocView.lineAt.B1"), `CA.line.${v.variant}`, [
      L(), ...mount(v.d("abc\ndef"), [decos([wd(p(4), blockW("K", "10px"), -1, true),
        wd(p(4), blockW("KC", "10px", {coords: {left: 1, right: 2, top: 3, bottom: 4}}), 1, true)])]),
      st("draw", take()),
      st("side1", ca(1, 1)), st("sideMinus", ca(1, -1)), st("rtlFalse", ca(1, 1, false)), st("rtlTrue", ca(1, 1, true)),
      st("rtlTrueMinus", ca(1, -1, true)), st("lineEnd", ca(3, 1)), st("lineEndMinus", ca(3, -1)),
      st("blockBefore", ca(4, -1)), st("blockAfter", ca(4, 1)), st("widgetCalls", take()),
      st("lineAtMinus", la(4, -1)), st("lineAtPlus", la(4, 1)), st("lineAtMinus2", la(4, -2)), st("lineAt2", la(4, 2)), st("lineAt0", la(0, 1)),
      st("viewCoordsAtPos", op("view.coordsAtPos", {view: vw, pos: p(1), side: 1}))], {variant: v.variant})
    P(V("DocView.coordsAt.B2", "DocView.lineAt.B1"), `CA.blockReplace.${v.variant}`, [
      L(), ...mount(v.d("abcdef\nxyz"), [decos([rp(p(2), p(9), {widget: blockW("RB", "20px"), block: true})])]), st("draw", take()),
      st("start", ca(2, 1)), st("mid", ca(5, 1)), st("end", ca(9, -1)), st("widgetCalls", take()), st("lineAt5", la(5, 1))], {variant: v.variant})
    P(V("DocView.coordsAt.B2"), `CA.blockReplaceCoords.${v.variant}`, [
      L(), ...mount(v.d("abcdef\nxyz"), [decos([rp(p(2), p(9), {widget: blockW("RB", "20px", {coords: {left: 1, right: 2, top: 3, bottom: 4}}), block: true})])]),
      st("draw", take()), st("mid", ca(5, 1)), st("widgetCalls", take())], {variant: v.variant})
    P(V("DocView.coordsAt.B1", "DocView.lineAt.B1", "DocView.coordsForChar.B1", "DocView.coordsForChar.B5", "DocView.lineHasWidget.B1"), `CA.gap.${v.variant}`, [
      L(), ...mount(bigDoc(v), [scroller(200)]), ...scrollTo(6000),
      st("viewport", op("view.viewport", {view: vw})),
      st("inGap", ca(3000, 1)), st("gapStart", ca(5, 1)), st("lineAtGap", la(3000, 1)),
      st("coordsForCharGap", dvo("coordsForChar", {pos: p(3000)})), st("hasWidgetGap", dvo("lineHasWidget", {pos: p(3000)})),
      st("inView", dvo("coordsAt", {pos: item($("viewport"), 0), side: 1})),
      st("pastEnd", cap(dvo("coordsAt", {pos: add(op("view.docLength", {view: vw}), 1), side: 1}))),
      st("viewCoordsForCharPastEnd", cap(op("view.coordsForChar", {view: vw, pos: add(op("view.docLength", {view: vw}), 1)}))),
      st("viewCoordsForCharNegative", cap(op("view.coordsForChar", {view: vw, pos: -1})))], {variant: v.variant})
  }
  // the throw of raw/render-throws.jsonl row 12, uncaught
  F(V("DocView.coordsForChar.B5"), "CA.viewCoordsForCharPastEnd", [L(), ...mount("ab\ncd"), op("view.coordsForChar", {view: vw, pos: 6})], {})
  F(V("DocView.coordsForChar.B5"), "CA.viewCoordsForCharPastEnd.astral", [L(), ...mount(ASTRAL + "\ncd"), op("view.coordsForChar", {view: vw, pos: 6})], {}, {variant: "astral"})
  F(V("DocView.coordsForChar.B5"), "CA.viewCoordsForCharNegative", [L(), ...mount("ab\ncd"), op("view.coordsForChar", {view: vw, pos: -1})], {})

  // ======== CF: DocView.coordsForChar
  const cf = (behaviors: string[], name: string, doc: string, exts: any[], poss: number[], variant: string, viaView = false) =>
    P(V(...behaviors), "CF." + name, [
      L(), ...mount(doc, exts),
      st("rects", op("map", {over: op("let", {value: poss}), as: "pos", do: viaView ? op("view.coordsForChar", {view: vw, pos: $("pos")}) : dvo("coordsForChar", {pos: $("pos")})}))],
      {variant})
  cf(["DocView.coordsForChar.B2", "DocView.coordsForChar.B1"], "plain", "abc\ndef", [], [0, 1, 2, 3, 4, 7], "ascii")
  cf(["DocView.coordsForChar.B2", "DocView.coordsForChar.B1"], "plain.astral", ASTRAL + "\nabc\ndef", [], [3, 4, 5, 6, 7, 10], "astral")
  cf(["DocView.coordsForChar.B2"], "plain.viewApi", "abc\ndef", [], [0, 3, 4], "ascii", true)
  cf(["DocView.coordsForChar.B3"], "astral", "a" + EMOJI + "b", [], [0, 1, 2, 3], "astral")
  cf(["DocView.coordsForChar.B3"], "combining", "éx", [], [0, 1, 2], "cluster")
  cf(["DocView.coordsForChar.B3"], "zwj", "\u{1F468}‍\u{1F469}‍\u{1F467}z", [], [0, 2, 3, 8], "cluster")
  cf(["DocView.coordsForChar.B3"], "cjk", "中文", [], [0, 1], "bmp")
  cf(["DocView.coordsForChar.B3"], "tab", "\tx", [], [0, 1], "ascii")
  cf(["DocView.coordsForChar.B3"], "rtl", "אב ab", [], [0, 1, 2, 3], "bmp")
  cf(["DocView.coordsForChar.B3"], "regional", "\u{1F1EB}\u{1F1F7}x", [], [0, 4], "cluster")
  cf(["DocView.coordsForChar.B2"], "emptyLine", "a\n\nb", [], [1, 2, 3], "ascii")
  cf(["DocView.coordsForChar.B2"], "emptyLine.astral", ASTRAL + "\n\n" + ASTRAL, [], [2, 3, 4], "astral")
  cf(["DocView.coordsForChar.B2"], "widget", "ab", [decos([wd(1, wg("W"))])], [0, 1], "ascii")
  cf(["DocView.coordsForChar.B2"], "widget.astral", ASTRAL + "b", [decos([wd(2, wg("W"))])], [0, 2], "astral")
  cf(["DocView.coordsForChar.B2"], "replace", "abcd", [decos([rp(1, 3, {widget: wg("R")})])], [0, 1, 2, 3], "ascii")
  cf(["DocView.coordsForChar.B2"], "replaceHidden", "abcd", [decos([rp(1, 3)])], [1, 2, 3], "ascii")
  cf(["DocView.coordsForChar.B2"], "replace.astral", "a" + ASTRAL + "d", [decos([rp(1, 3, {widget: wg("R")})])], [0, 1, 3], "astral")
  cf(["DocView.coordsForChar.B2"], "mark", "abcd", [decos([mk(1, 3, {class: "m"})])], [0, 1, 2, 3], "ascii")
  cf(["DocView.coordsForChar.B2"], "mark.astral", "a" + ASTRAL + "cd", [decos([mk(1, 4, {class: "m"})])], [0, 1, 3, 4], "astral")
  cf(["DocView.coordsForChar.B2"], "blockWidget", "ab\ncd", [decos([wd(3, blockW("K", "10px"), -1, true)])], [2, 3], "ascii")
  cf(["DocView.coordsForChar.B2"], "chunks", "a".repeat(800), [decos([mk(0, 800, {class: "x"})])], [511, 512, 513, 799, 800], "ascii")
  cf(["DocView.coordsForChar.B4"], "wrapSpace", "aaaa bbbb", [op("ext.lineWrapping"), theme({"&": {width: "70px"}})], [3, 4, 5], "ascii")
  cf(["DocView.coordsForChar.B4"], "wrapSpace.astral", ASTRAL + "aaa bbbb", [op("ext.lineWrapping"), theme({"&": {width: "70px"}})], [4, 5, 6], "astral")
  cf(["DocView.coordsForChar.B2"], "lineBreaks", "ab\r\ncd\ref gh", [], [0, 2, 3, 5, 6, 8, 9], "ascii")
  // seeded sweeps: every character boundary of a random line
  {
    const CH = ["a", "b", " ", "é", ASTRAL, "中", "é", "\t"]
    for (let i = 0; i < 6; i++) {
      let doc = ""
      const len = 3 + R.int(10)
      while (doc.length < len) doc += R.pick(CH)
      const variant = /[\ud800-\udbff]/.test(doc) ? "astral" : "bmp"
      P(V("DocView.coordsForChar.B2", "DocView.coordsForChar.B3"), `CF.seeded.${i}`, [
        L(), ...mount(doc),
        st("rects", op("map", {over: op("let", {value: bounds(doc)}), as: "pos", do: dvo("coordsForChar", {pos: $("pos")})}))], {variant, seed: SEED})
    }
  }

  // ======== LH: DocView.lineHasWidget
  for (const v of BOTH) {
    const p = v.p, o = v.pre ? 1 : 0
    const lh = (pos: number) => dvo("lineHasWidget", {pos: p(pos)})
    const kids = (i: number) => op("map", {over: op("tile.children", {of: op("tile.at", {view: vw, path: [i + o]})}), as: "c", do: op("tile.show", {of: $("c")})})
    P(V("DocView.lineHasWidget.B1"), `LH.${v.variant}`, [
      L(), ...mount(v.d("ab\n\ncd\nef\ngh\nij"), [decos([rp(p(4), p(5)), mk(p(7), p(9), {class: "m"}), wd(p(8), wg("In")),
        rp(p(10), p(12), {widget: blockW("RB", "20px"), block: true}), wd(p(15), wg("End"))])]),
      st("plain", lh(0)), st("plainEnd", lh(2)), st("emptyLine", lh(3)), st("emptyLineChildren", kids(1)),
      st("hiddenReplace", lh(4)), st("hiddenReplaceChildren", kids(2)), st("inMark", lh(7)), st("blockReplace", lh(11)),
      st("widgetAtEnd", lh(15)), st("endLineChildren", kids(5))], {variant: v.variant})
  }

  // ======== TD: DocView.textDirectionAt
  for (const v of BOTH) {
    const p = v.p
    P(V("DocView.textDirectionAt.B1"), `TD.line.${v.variant}`, [
      L(), ...mount(v.d("ab\ncd\nef"), [decos([ln(p(3), {attributes: {dir: "rtl"}})]), op("ext.perLineTextDirection")]),
      st("ltrLine", dvo("textDirectionAt", {pos: p(0)})), st("rtlLine", dvo("textDirectionAt", {pos: p(4)})),
      st("rtlLineEnd", dvo("textDirectionAt", {pos: p(5)})), st("lineStartAfterRtl", dvo("textDirectionAt", {pos: p(6)})),
      st("viewApiLtr", op("view.textDirectionAt", {view: vw, pos: p(0)})), st("viewApiRtl", op("view.textDirectionAt", {view: vw, pos: p(4)}))],
      {variant: v.variant})
  }
  P(V("DocView.textDirectionAt.B1"), "TD.themeRtl", [
    L(), ...mount("ab", [theme({".cm-content": {direction: "rtl"}})]),
    st("docView", dvo("textDirectionAt", {pos: 0})), st("view", op("view.textDirectionAt", {view: vw, pos: 0})), st("textDirection", op("view.textDirection", {view: vw}))])
  P(V("DocView.textDirectionAt.B1"), "TD.hebrewText", [
    L(), ...mount("אב\nab", [op("ext.perLineTextDirection")]),
    st("hebrewLine", dvo("textDirectionAt", {pos: 0})), st("latinLine", dvo("textDirectionAt", {pos: 3}))], {variant: "bmp"})

  // ======== MV: DocView.measureVisibleLineHeights
  {
    const mv = (behaviors: string[], name: string, doc: any, exts: any[], vp: [number, number] | null, docLen: number, variant = "ascii", after: any[] = []) =>
      P(V(...behaviors), "MV." + name, [
        L(), ...mount(doc, exts),
        st("heights", dvo("measureLines", vp ? {from: vp[0], to: vp[1]} : {from: 0, to: docLen})),
        st("minWidth", dvo("minWidth")), ...after], {variant})
    const pad = (pv: string, from: number, to: number) => wrap("div", from, to, {attributes: {style: "padding: " + pv}})
    const big = (pos: number) => decos([ln(pos, {attributes: {style: "font-size: 200%"}})])
    mv(["DocView.measureVisibleLineHeights.B1", "DocView.measureVisibleLineHeights.B5"], "plain", "a\nb\nc", [], null, 5)
    mv(["DocView.measureVisibleLineHeights.B1"], "plain.astral", ASTRAL + "\nb\nc", [], null, 6, "astral")
    mv(["DocView.measureVisibleLineHeights.B1"], "bigLine", "a\nb\nc", [big(2)], null, 5)
    mv(["DocView.measureVisibleLineHeights.B1"], "blockWidget", "a\nb", [decos([wd(2, blockW("K", "10px"), -1, true)])], null, 3)
    mv(["DocView.measureVisibleLineHeights.B2"], "wrapperPadding", "a\nb\nc", [wraps([pad("2px", 2, 3)])], null, 5)
    mv(["DocView.measureVisibleLineHeights.B2"], "wrapperTopOnly", "a\nb\nc", [wraps([pad("3px 0 0 0", 2, 3)])], null, 5)
    mv(["DocView.measureVisibleLineHeights.B2"], "wrapperBottomOnly", "a\nb\nc", [wraps([pad("0 0 3px 0", 2, 3)])], null, 5)
    mv(["DocView.measureVisibleLineHeights.B4"], "wrapperAtEnd", "a\nb\nc", [wraps([pad("0 0 4px 0", 4, 5)])], null, 5)
    mv(["DocView.measureVisibleLineHeights.B2"], "wrapperTwoLines", "a\nb\nc\nd", [wraps([pad("3px", 2, 5)])], null, 7)
    mv(["DocView.measureVisibleLineHeights.B4"], "fromInsideWrapper", "a\nb\nc\nd", [wraps([pad("3px", 2, 5)])], [4, 7], 7)
    mv(["DocView.measureVisibleLineHeights.B4"], "wrapperBeforeFrom", "a\nb\nc\nd", [wraps([pad("3px", 0, 1)])], [4, 7], 7)
    mv(["DocView.measureVisibleLineHeights.B2", "DocView.measureVisibleLineHeights.B4"], "nestedWrappers", "a\nb\nc\nd",
      [wraps([pad("3px", 2, 5), wrap("div", 2, 3, {attributes: {style: "padding: 1px"}, rank: 60})])], null, 7)
    mv(["DocView.measureVisibleLineHeights.B1"], "toBoundary", "a\nb\nc\nd", [], [2, 4], 7)
    mv(["DocView.measureVisibleLineHeights.B1"], "toInsideLine", "aa\nbb\ncc", [], [0, 4], 8)
    mv(["DocView.measureVisibleLineHeights.B1"], "toInsideLine.astral", ASTRAL + "\nbb\ncc", [], [0, 4], 8, "astral")
    mv(["DocView.measureVisibleLineHeights.B3"], "negativeMargin", "a\nb\nc", [wraps([pad("5px", 2, 3)]), decos([ln(2, {attributes: {style: "margin-top: -8px"}})])], null, 5)
    // astral variants of the wrapper cases (prefix ASTRAL + "\n", positions +3)
    mv(["DocView.measureVisibleLineHeights.B2"], "wrapperPadding.astral", ASTRAL + "\na\nb\nc", [wraps([pad("2px", 5, 6)])], null, 8, "astral")
    mv(["DocView.measureVisibleLineHeights.B4"], "fromInsideWrapper.astral", ASTRAL + "\na\nb\nc\nd", [wraps([pad("3px", 5, 8)])], [7, 10], 10, "astral")
    mv(["DocView.measureVisibleLineHeights.B3"], "negativeMargin.astral", ASTRAL + "\na\nb\nc", [wraps([pad("5px", 5, 6)]), decos([ln(5, {attributes: {style: "margin-top: -8px"}})])], null, 8, "astral")
    mv(["DocView.measureVisibleLineHeights.B1"], "wrapping", "aaaa bbbb cccc\nd", [op("ext.lineWrapping"), theme({"&": {width: "60px"}})], null, 16)
    mv(["DocView.measureVisibleLineHeights.B1"], "emptyDoc", "", [], null, 0)
    for (const v of BOTH) {
      const p = v.p, d = v.d, L0 = v.pre.length
      mv(["DocView.measureVisibleLineHeights.B5"], `wider.${v.variant}`, d("a\n" + "x".repeat(200) + "\n" + "y".repeat(150)), W300, null, L0 + 353, v.variant)
      mv(["DocView.measureVisibleLineHeights.B5"], `widerTie.${v.variant}`, d("x".repeat(100) + "\n" + "y".repeat(100)), W300, null, L0 + 201, v.variant)
      mv(["DocView.measureVisibleLineHeights.B5"], `widerSecond.${v.variant}`, d("x".repeat(100) + "\n" + "y".repeat(150)), W300, null, L0 + 251, v.variant)
      mv(["DocView.measureVisibleLineHeights.B5"], `widerRtl.${v.variant}`, d("a\n" + "x".repeat(200)), W300.concat([theme({".cm-content": {direction: "rtl"}})]), null, L0 + 202, v.variant,
        [st("textDirection", op("view.textDirection", {view: vw}))])
      mv(["DocView.measureVisibleLineHeights.B5"], `widerWidgetLast.${v.variant}`, d("a\n" + "x".repeat(100)), W300.concat([decos([wd(p(102), wg("W".repeat(50)))])]), null, L0 + 102, v.variant)
      mv(["DocView.measureVisibleLineHeights.B5"], `widerEmptyLast.${v.variant}`, d("x".repeat(150) + "\n"), W300, null, L0 + 151, v.variant, [
        dvo("setMinWidth", {minWidth: 0}),
        st("heightsFromEmpty", dvo("measureLines", {from: p(151), to: p(151)})), st("minWidthFromEmpty", dvo("minWidth"))])
      mv(["DocView.measureVisibleLineHeights.B5"], `widerAgain.${v.variant}`, d("a\n" + "x".repeat(200)), W300, null, L0 + 202, v.variant, [
        dvo("setMinWidth", {from: p(99)}),
        st("heightsAgain", dvo("measureLines", {from: 0, to: L0 + 202})), st("minWidthAgain", dvo("minWidth")), st("sizes", op("view.sizes", {view: vw}))])
      P(V("DocView.measureVisibleLineHeights.B1"), `MV.viewportSubset.${v.variant}`, [
        L(), ...mount(bigDoc(v), [scroller(200)]),
        st("heights", dvo("measureLines", {from: 0, to: op("view.docLength", {view: vw})})),
        ...scrollTo(6000), st("viewport", op("view.viewport", {view: vw})),
        st("viewportHeights", dvo("measureLines", {from: item($("viewport"), 0), to: item($("viewport"), 1)}))], {variant: v.variant})
    }
  }

  // ======== MT: DocView.measureTextSize
  {
    const mt = (behaviors: string[], name: string, doc: string, exts: any[] = [], pre: any[] = [], variant = "ascii") =>
      P(V(...behaviors), "MT." + name, [L(), ...pre, ...mount(doc, exts), st("size", dvo("measureTextSize"))], {variant})
    const big = (pos: number) => decos([ln(pos, {attributes: {style: "font-size: 200%"}})])
    const hide = [op("editor.style", {prop: "display", value: "none"})]
    mt(["DocView.measureTextSize.B2", "DocView.measureTextSize.B1"], "sample", "abc\ndef")
    mt(["DocView.measureTextSize.B1", "DocView.measureTextSize.B3"], "longOnly", "x".repeat(30), [big(0)])
    mt(["DocView.measureTextSize.B1", "DocView.measureTextSize.B3"], "nonAsciiOnly", "été", [big(0)], [], "bmp")
    mt(["DocView.measureTextSize.B1", "DocView.measureTextSize.B3"], "astralOnly", "a" + ASTRAL, [big(0)], [], "astral")
    mt(["DocView.measureTextSize.B1", "DocView.measureTextSize.B3"], "tabOnly", "\tab", [big(0)])
    mt(["DocView.measureTextSize.B1", "DocView.measureTextSize.B3"], "markOnly", "ab", [decos([mk(0, 1, {class: "m"}), ln(0, {attributes: {style: "font-size: 200%"}})])])
    mt(["DocView.measureTextSize.B1", "DocView.measureTextSize.B3"], "emptyOnly", "", [big(0)])
    mt(["DocView.measureTextSize.B1"], "firstQualifying", "中\nab\ncd", [big(2)], [], "bmp")
    mt(["DocView.measureTextSize.B1"], "bigSecond", "ab\ncd", [big(3)])
    mt(["DocView.measureTextSize.B1"], "length20", "a".repeat(20), [big(0)])
    mt(["DocView.measureTextSize.B1", "DocView.measureTextSize.B3"], "length21", "a".repeat(21), [big(0)])
    mt(["DocView.measureTextSize.B1"], "spaces", "   ", [big(0)])
    mt(["DocView.measureTextSize.B1", "DocView.measureTextSize.B3"], "wrappedShort", "abcd efgh", [big(0), op("ext.lineWrapping"), theme({"&": {width: "50px"}})])
    mt(["DocView.measureTextSize.B1", "DocView.measureTextSize.B3"], "widgetLine", "ab", [decos([wd(1, wg("W")), ln(0, {attributes: {style: "font-size: 200%"}})])])
    mt(["DocView.measureTextSize.B2"], "lineHeightTheme", "ab", [theme({".cm-line": {lineHeight: "30px"}})])
    mt(["DocView.measureTextSize.B3"], "dummyLineHeightTheme", "é", [theme({".cm-line": {lineHeight: "30px"}})], [], "bmp")
    mt(["DocView.measureTextSize.B4"], "hidden", "abc", [], hide)
    mt(["DocView.measureTextSize.B4"], "hiddenNoSample", "é", [], hide, "bmp")
  }

  // ======== S: DocView.scrollIntoView
  for (const v of BOTH) {
    const p = v.p
    const text = v.d("line\n".repeat(499) + "end")
    type T = {head: number, anchor?: number, assoc?: number, y: string, x: string, yMargin: number, xMargin: number, isSnapshot?: boolean}
    const tgt = (t: T) => op("scrollTarget.make", {...t, head: p(t.head), ...(t.anchor !== undefined ? {anchor: p(t.anchor)} : {})})
    const sv = (behaviors: string[], name: string, target: any[], exts: any[] = [], pre: any[] = [], head?: number) => P(V(...behaviors), `S.${name}.${v.variant}`, [
      L(), L("calls"), ...mount(text, [scroller(150), theme({"&": {width: "200px"}}), ...exts]), ...scrollTo(0), ...pre,
      ...target, st("before", op("view.scrollPos", {view: vw})),
      st("returned", cap(dvo("scrollIntoView", {target: $("t")}))),
      st("after", op("view.scrollPos", {view: vw})), st("handlerCalls", take("calls")), st("sizes", op("view.sizes", {view: vw})),
      ...(head === undefined ? [] : [st("headLineTop", item(op("view.lineBlockAt", {view: vw, pos: p(head)}), "top")),
        st("headRects", rec({minus: dvo("coordsAt", {pos: p(head), side: -1}), plus: dvo("coordsAt", {pos: p(head), side: 1})}))])],
      {variant: v.variant})
    const T1 = (t: T) => [st("t", tgt(t))]
    const B = (k: string) => "DocView.scrollIntoView." + k
    sv([B("B1")], "snapshot", T1({head: 500, y: "start", x: "start", yMargin: 10, xMargin: 5, isSnapshot: true}), [], [], 500)
    sv([B("B1")], "snapshotNegative", T1({head: 500, y: "start", x: "start", yMargin: -30, xMargin: 0, isSnapshot: true}), [], [], 500)
    sv([B("B1")], "snapshotFromView", [...scrollTo(777), st("t", op("view.scrollSnapshot", {view: vw})), st("fields", op("scrollTarget.fields", {of: $("t")})), ...scrollTo(0)])
    sv([B("B1"), B("B2")], "snapshotSkipsHandlers", T1({head: 500, y: "start", x: "start", yMargin: 0, xMargin: 0, isSnapshot: true}),
      [op("ext.scrollHandler", {log: $("calls"), name: "h", returns: "true"})])
    sv([B("B5"), B("B3")], "nearestBelow", T1({head: 100, y: "nearest", x: "nearest", yMargin: 5, xMargin: 5}), [], [], 100)
    sv([B("B5")], "nearestBelowNoMargin", T1({head: 100, y: "nearest", x: "nearest", yMargin: 0, xMargin: 0}), [], [], 100)
    sv([B("B5")], "start", T1({head: 100, y: "start", x: "nearest", yMargin: 5, xMargin: 5}), [], [], 100)
    sv([B("B5")], "center", T1({head: 100, y: "center", x: "nearest", yMargin: 5, xMargin: 5}), [], [], 100)
    sv([B("B5")], "end", T1({head: 100, y: "end", x: "nearest", yMargin: 5, xMargin: 5}), [], [], 100)
    sv([B("B5")], "marginClamped", T1({head: 100, y: "start", x: "nearest", yMargin: 1e6, xMargin: 0}), [], [], 100)
    sv([B("B5")], "marginClampedNeg", T1({head: 100, y: "start", x: "nearest", yMargin: -1e6, xMargin: 0}), [], [], 100)
    sv([B("B5")], "alreadyVisible", T1({head: 10, y: "nearest", x: "nearest", yMargin: 5, xMargin: 5}), [], [], 10)
    sv([B("B5"), B("B4")], "rangeDown", T1({anchor: 70, head: 110, y: "nearest", x: "nearest", yMargin: 5, xMargin: 5}), [], [], 110)
    sv([B("B5"), B("B4")], "rangeUp", T1({anchor: 110, head: 70, y: "nearest", x: "nearest", yMargin: 5, xMargin: 5}), [], [], 70)
    sv([B("B3")], "rangeTall", T1({anchor: 5, head: 200, y: "nearest", x: "nearest", yMargin: 5, xMargin: 5}))
    sv([B("B4")], "rangeTallUp", T1({anchor: 200, head: 5, y: "nearest", x: "nearest", yMargin: 5, xMargin: 5}))
    sv([B("B3")], "headInGap", T1({head: 2000, y: "nearest", x: "nearest", yMargin: 5, xMargin: 5}))
    sv([B("B4")], "rangeAnchorInGap", T1({anchor: 2000, head: 100, y: "nearest", x: "nearest", yMargin: 5, xMargin: 5}), [], [], 100)
    sv([B("B2")], "handlerTrue", T1({head: 100, y: "nearest", x: "nearest", yMargin: 5, xMargin: 5}),
      [op("ext.scrollHandler", {log: $("calls"), name: "h1", returns: "true"}), op("ext.scrollHandler", {log: $("calls"), name: "h2", returns: "true"})])
    sv([B("B2")], "handlerFalse", T1({head: 100, y: "nearest", x: "nearest", yMargin: 5, xMargin: 5}),
      [op("ext.scrollHandler", {log: $("calls"), name: "h", returns: "false"})])
    sv([B("B2")], "handlerThrows", T1({head: 100, y: "nearest", x: "nearest", yMargin: 5, xMargin: 5}),
      [op("ext.exceptionSink", {log: $("calls")}), op("ext.scrollHandler", {log: $("calls"), name: "h1", returns: "throw"}),
       op("ext.scrollHandler", {log: $("calls"), name: "h2", returns: "false"})])
    const longLine = [dispatch({changes: {from: p(30), insert: "x".repeat(100)}})]
    sv([B("B5")], "horizontal", T1({head: 33, y: "nearest", x: "nearest", yMargin: 5, xMargin: 5}), [], longLine)
    sv([B("B5")], "horizontalStartX", T1({head: 110, y: "nearest", x: "start", yMargin: 0, xMargin: 0}), [], longLine)
    sv([B("B5")], "xMarginClamped", T1({head: 110, y: "nearest", x: "start", yMargin: 0, xMargin: 1e6}), [], longLine)
    sv([B("B5")], "horizontalRtl", T1({head: 110, y: "nearest", x: "start", yMargin: 0, xMargin: 0}), [theme({".cm-content": {direction: "rtl"}})], longLine)
    const wrapped = [dispatch({changes: {from: p(30), insert: "xxxxxxxxxx ".repeat(10)}})]
    sv([B("B3")], "assocMinus", T1({head: 52, assoc: -1, y: "start", x: "nearest", yMargin: 0, xMargin: 0}), [op("ext.lineWrapping")], wrapped, 52)
    sv([B("B3")], "assocPlus", T1({head: 52, assoc: 1, y: "start", x: "nearest", yMargin: 0, xMargin: 0}), [op("ext.lineWrapping")], wrapped, 52)
    sv([B("B3")], "assocNone", T1({head: 52, y: "start", x: "nearest", yMargin: 0, xMargin: 0}), [op("ext.lineWrapping")], wrapped, 52)
    sv([B("B6"), B("B5")], "visualViewport", [st("vv", op("window.viewport")), ...T1({head: 100, y: "nearest", x: "nearest", yMargin: 5, xMargin: 5})], [], [], 100)
  }

  // ======== seeded: a decoration field replaced at random while random changes apply
  {
    const CH = ["a", "b", "é", ASTRAL, "\n", "\n"]
    for (let i = 0; i < 6; i++) {
      let doc = ""
      const len = 6 + R.int(14)
      while (doc.length < len) doc += R.pick(CH)
      let cur = doc
      const steps: any[] = [L(), L("spy"), st("fld", op("decoField.make", {init: []})), ...mount(doc, [op("decoField.ext", {of: $("fld")})]), dvo("spy", {log: $("spy")})]
      for (let k = 0; k < 4; k++) {
        const bs = bounds(cur)
        const pos = () => R.pick(bs)
        const ranges: any[] = []
        const nd = R.int(4)
        for (let j = 0; j < nd; j++) {
          let a = pos(), z = pos(); if (z < a) [a, z] = [z, a]
          const kind = R.int(3)
          if (kind == 0 && z > a) ranges.push(mk(a, z, {class: R.pick(["m1", "m2"])}))
          else if (kind == 1) ranges.push(wd(a, wg(R.pick(["P", "Q"])), R.pick([-1, 1])))
          else if (kind == 2 && z > a && !cur.slice(a, z).includes("\n")) ranges.push(rp(a, z, {widget: wg(R.pick(["R", "S"]))}))
        }
        let changes: any = undefined
        if (R.int(2)) {
          let a = pos(), z = pos(); if (z < a) [a, z] = [z, a]
          const ins = R.pick(["", "x", ASTRAL, "\n"])
          changes = {from: a, to: z, insert: ins}
          cur = cur.slice(0, a) + ins + cur.slice(z)
        }
        // decorations are given in the new document's coordinates; draw them from the new text's boundaries
        if (changes) { ranges.length = 0; const nb = bounds(cur); for (let j = 0; j < R.int(3); j++) { const a = R.pick(nb); const z = R.pick(nb.filter(x => x >= a)); if (z > a) ranges.push(mk(a, z, {class: "n"})); else ranges.push(wd(a, wg("N"), 1)) } }
        steps.push(dispatch(changes ? rec({changes, effects: fieldSet("fld", ranges)}) : effects(fieldSet("fld", ranges))), st("redraw" + k, take("spy")), st("tiles" + k, tiles()))
      }
      P(V("DocView.update.B5", "findChangedDeco.B1", "DecorationComparator.compareRange.B1", "DecorationComparator.comparePoint.B1"), `U.seeded.${i}`, steps,
        {seed: SEED, variant: /[\ud800-\udbff]/.test(doc + JSON.stringify(steps)) ? "astral" : "bmp"})
    }
  }

  await b.close()
  console.log(`render gen-4: ${n} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + n - 1).padStart(4, "0")}`)
}
main().catch(e => { console.error(e); process.exit(1) })
