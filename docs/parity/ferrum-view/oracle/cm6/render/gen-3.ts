// Third generator of chunk `render` (ferrum-view), part 3 (docs/parity/ferrum-view/cards/spec-auditor.md "render (b),
// part 3"): the fixtures of the tile tree of tile.ts, rows 172 to 249 of
// docs/parity/ferrum-view/raw/render-behaviors.jsonl (view.noChildren.render.B1 to view.Tile.coordsIn.render.B1), and of
// rows 9 to 11 of raw/render-throws.jsonl (Tile.posBefore, DocTile.resolveBlock, TilePointer.advance). It appends to
// docs/parity/ferrum-view/fixtures/render.jsonl after gen-2.ts's F0408 (fixtureWriter(path, false), ids from F0409);
// oracle/cm6/order.json runs it after gen-2.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-3.ts
// Each fixture is a program of interp.ts (its header documents every op; part 3's ops are under "Part 3"), run in the
// page of tools/cm6/browser.ts (linux), each program in a fresh document and realm. The inputs are the cases the (a)
// run's probe docs/parity/ferrum-view/oracle/cm6/render/probe-page-tile.ts reached (same case names), written as
// programs, plus the cases named below and the seeded cases. A tile is named by its path of written children from the
// document tile (tile.at: widget buffers and <br> widgets are not counted).
// Variants: most cases run twice, "ascii" and "astral": the astral document is the ASCII one after a first line holding
// U+1D400 ("\u{1D400}\n", 3 code units), every document position moved by 3 and every top-level path index by 1; a case
// whose meaning needs position 0, the document's end or the empty document writes its astral document by hand, and the
// cases on detached tiles put U+1D400 or U+1F600 in their text. Positions inside a surrogate pair are never asked
// (D1: Ferrum's positions fall on character boundaries).
//
// Seed: 20261226 (rng of @harness/lib). Seeded cases: 8 random documents (letters, U+00E9, U+1D400, line breaks) with
// random marks, inline widgets, inline and block replacements and block widgets, each drawn; then resolveBlock at
// every character boundary for sides -2, -1, 1, 2, and a pointer advanced from the start by random distances and sides
// that stay within the document, with a recording walker.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the empty document (resolveBlock, resolveInline, the pointer), an empty line, a line tile with no
//     children, an empty text tile, an empty mark tile (lastChild), a block wrapper tile with no children (covers);
//   single element / many: one block, three blocks with a wrapper, a 3000-line document; one widget and two at one
//     position; a wrapper holding one line and one holding two block replacements;
//   equal and duplicate elements, the same object reused: the shared empty children array of leaf tiles, the attrs
//     object a line, mark or wrapper tile is given (same object), an old line tile that an update drops;
//   adjacent, overlapping, nested: a mark inside a line, a widget at the start of a mark, nested wrappers, block point
//     widgets on both sides of one line break, block widgets around a block replacement;
//   boundaries: positions 0 and the document's end, out of range (-1, length + 1, 99), block widgets at 0 and at the
//     end, mid-line block widgets, a hidden widget at a soft wrap point, the pointer at the end and past it;
//   consumer and extreme values: widget sides -1 and 1, block true, inclusive, inclusiveStart, inclusiveEnd, resolve
//     sides -2, -1, 1, 2 (the ±2 of selection drawing), the browser flags of WebKit and Safari;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the ascii and astral variants, "a\u{1F600}b" lines and text
//     tiles, U+00E9 and U+1D400 in the seeded documents; line breaks other than "\n" do not reach tile.ts (the text
//     stream of buildtile.ts yields them as breaks, gen-2.ts TB.lineBreaks);
//   100 times the typical size: the 3000-line documents of R.gap.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/render.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const SEED = 20261226
const R = rng(SEED)
const FIRST_ID = 409
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "render") ITEM[r.id] = r.item_id }
/** "Tile.posBefore.B1" -> "view.Tile.posBefore.render.B1" */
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
const same = (a: any, b: any) => op("same", {a, b})
const ext = (facet: string, value: any) => op("ext.facet", {facet, value})
const wg = (name: string, extra: any = {}) => op("widget.make", {log: $("log"), cls: "inline", name, ...extra})
const hw = (name: string) => op("widget.make", {log: $("log"), cls: "hidden", name})
const bwg = (name: string) => op("widget.make", {log: $("log"), cls: "block", name})
const dr = (d: any, from: number, to?: number) => op("deco.range", to === undefined ? {of: d, from} : {of: d, from, to})
const mk = (from: number, to: number, spec: any) => dr(op("deco.mark", {spec}), from, to)
const wd = (pos: number, w: any, side = 0) => dr(op("deco.widget", {widget: w, side}), pos)
const bw = (pos: number, name: string, side = -1) => dr(op("deco.widget", {widget: bwg(name), side, block: true}), pos)
const rp = (from: number, to: number, spec: any = {}) => dr(op("deco.replace", spec), from, to)
const ln = (pos: number, spec: any) => dr(op("deco.line", {spec}), pos)
const decos = (ranges: any[]) => op("ext.decorations", {ranges})
const wraps = (ranges: any[]) => ext("blockWrappers", op("wrapper.set", {of: ranges}))
const wrap = (tagName: string, from: number, to: number, extra: any = {}) =>
  op("wrapper.range", {of: op("wrapper.create", {spec: {tagName, ...extra}}), from, to})
const at = (path: number[], view = "v") => op("tile.at", {view: $(view), path})
const show = (of: any) => op("tile.show", {of})
const tpos = (of: any) => op("tile.pos", {of})
const preds = (of: any) => op("tile.preds", {of})
const coordsIn = (of: any, pos: any, side: number, rtl?: boolean) => op("tile.coordsIn", rtl === undefined ? {of, pos, side} : {of, pos, side, rtl})
const tdom = (of: any) => op("tile.dom", {of})
const theme = (spec: any) => op("ext.theme", {spec})
const WRAP60 = [op("ext.lineWrapping"), theme({"&": {width: "60px"}})]
const WRAP80 = [op("ext.lineWrapping"), theme({"&": {width: "80px"}})]

const ASTRAL = "\u{1D400}", EMOJI = "\u{1F600}"
type Var = {variant: string, d: (s: string) => string, p: (n: number) => number, t: (i: number) => number}
const ASCII: Var = {variant: "ascii", d: s => s, p: n => n, t: i => i}
const ASTR: Var = {variant: "astral", d: s => ASTRAL + "\n" + s, p: n => n + 3, t: i => i + 1}
const BOTH = [ASCII, ASTR]
/** The character boundaries of a string (positions not inside a surrogate pair). */
const bounds = (s: string) => { const b: number[] = []; for (let k = 0; k <= s.length; k++) if (!(k > 0 && k < s.length && /[\udc00-\udfff]/.test(s[k]))) b.push(k); return b }
const SIDES = [-2, -1, 1, 2]

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = 0
  const F = (behaviors: string[], name: string, steps: any, out?: any, extra: any = {}) => {
    for (const x of behaviors) if (!(x in ITEM)) throw new Error("gen-3: unknown behavior " + x)
    const input = out === undefined ? {...steps, case: name, ...extra, engine} : {steps, out, case: name, ...extra, engine}
    write(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), "F" + String(FIRST_ID + n).padStart(4, "0"))
    n++
  }
  const mount = (doc: any, extensions: any[] = []) => [L(), st("v", op("view.mount", {doc, extensions})), adv()]
  const tree = st("tiles", op("view.tiles", {view: $("v")}))

  // ======== A: position arithmetic over a drawn tree
  for (const v of BOTH) {
    const ex = [decos([mk(v.p(0), v.p(1), {class: "m"}), wd(v.p(4), wg("I"), 1), bw(v.p(3), "K", -1)])]
    F(V("Tile.posAtStart.B1", "Tile.posAtEnd.B1", "Tile.breakAfter.B1", "Tile.root.B1", "CompositeTile.constructor.B1", "Tile.constructor.B1",
      "CompositeTile.children.B1"), `A.walk.${v.variant}`,
      [...mount(v.d("ab\ncd\n"), ex), tree, st("all", op("tile.list", {of: at([])})),
       st("walk", op("map", {over: $("all"), as: "t", do: rec({tile: show($("t")), pos: tpos($("t")), root: show(op("tile.root", {of: $("t")}))})}))],
      {tiles: $("tiles"), walk: $("walk")}, {variant: v.variant})
    F(V("Tile.posBefore.B1", "Tile.posBefore.B2", "Tile.posAfter.B1"), `A.arith.${v.variant}`,
      [...mount(v.d("ab\ncd\n"), ex), tree,
       st("before100", op("tile.posBefore", {of: at([]), child: at([v.t(1)]), start: 100})),
       st("before", op("tile.posBefore", {of: at([]), child: at([v.t(1)])})),
       st("after", op("tile.posAfter", {of: at([]), child: at([v.t(1)])})),
       st("nonChild", cap(op("tile.posBefore", {of: at([]), child: at([v.t(0), 1])}))),
       st("detached", cap(op("tile.posBefore", {of: at([]), child: op("textTile.of", {text: "x"})}))),
       st("leaf", cap(op("tile.posBefore", {of: op("textTile.of", {text: "x"}), child: op("textTile.of", {text: "y"})}))),
       st("afterNonChild", cap(op("tile.posAfter", {of: at([]), child: at([v.t(0), 1])})))],
      {tiles: $("tiles"), before100: $("before100"), before: $("before"), after: $("after"), nonChild: $("nonChild"), detached: $("detached"),
       leaf: $("leaf"), afterNonChild: $("afterNonChild")}, {variant: v.variant})
    F(V("noChildren.B1", "CompositeTile.lastChild.B1"), `A.children.${v.variant}`,
      [...mount(v.d("ab\ncd\n"), ex), tree,
       st("shared", same(op("tile.children", {of: at([v.t(0), 1])}), op("tile.children", {of: op("textTile.of", {text: "z" + ASTRAL})}))),
       st("textChildren", op("count", {of: op("tile.children", {of: at([v.t(0), 1])})})),
       st("widgetChildren", op("count", {of: op("tile.children", {of: at([v.t(1)])})})),
       st("compositeShared", same(op("tile.children", {of: at([v.t(0)])}), op("tile.children", {of: at([])}))),
       st("lastOfLine", show(op("tile.lastChild", {of: at([v.t(0)])}))),
       st("lastOfEmptyMark", op("tile.lastChild", {of: op("markTile.of", {mark: op("deco.mark", {spec: {class: "e"}})})}))],
      {tiles: $("tiles"), shared: $("shared"), textChildren: $("textChildren"), widgetChildren: $("widgetChildren"), compositeShared: $("compositeShared"),
       lastOfLine: $("lastOfLine"), lastOfEmptyMark: $("lastOfEmptyMark")}, {variant: v.variant})
  }
  F(V("Tile.posBefore.B2"), "A.posBeforeThrow", [...mount("ab\ncd"), op("tile.posBefore", {of: at([]), child: at([0, 0])})], {})
  F(V("Tile.posBefore.B2"), "A.posBeforeThrow.astral", [...mount("a" + ASTRAL + "\ncd"), op("tile.posAfter", {of: at([1]), child: at([0, 0])})], {}, {variant: "astral"})
  // A2: a detached tile, and a tile of the old tree an update drops
  F(V("Tile.constructor.B1", "Tile.parent.B1", "Tile.root.B1", "TextTile.of.B1"), "A2.detached",
    [st("t", op("textTile.of", {text: "a" + EMOJI + "c"})), st("pos", tpos($("t"))), st("root", op("tile.root", {of: $("t")})),
     st("parent", op("tile.parent", {of: $("t")})), st("flags", op("tile.flags", {of: $("t")})), st("show", show($("t")))],
    {pos: $("pos"), root: $("root"), parent: $("parent"), flags: $("flags"), show: $("show")}, {variant: "astral"})
  for (const v of BOTH)
    F(V("Tile.parent.B1"), `A2.afterUpdate.${v.variant}`,
      [...mount(v.d("ab\ncd")), st("old", at([v.t(1)])), st("oldText", at([v.t(1), 0])), st("oldRoot", at([])),
       op("view.dispatch", {view: $("v"), spec: {changes: {from: v.p(3), to: v.p(5), insert: "zz"}}}), adv(), tree,
       st("inTree", op("countOf", {of: op("tile.list", {of: at([])}), value: $("old")})),
       st("parent", show(op("tile.parent", {of: $("old")}))),
       st("parentIsRoot", same(op("tile.parent", {of: $("old")}), at([]))),
       st("rootKept", same($("oldRoot"), at([]))),
       st("root", show(op("tile.root", {of: $("old")}))),
       st("textParentSame", same(op("tile.parent", {of: $("oldText")}), $("old"))),
       st("posAtStart", cap(tpos($("old")))),
       op("view.destroy", {view: $("v")}),
       st("parentAfterDestroy", show(op("tile.parent", {of: $("old")})))],
      {tiles: $("tiles"), inTree: $("inTree"), parent: $("parent"), parentIsRoot: $("parentIsRoot"), rootKept: $("rootKept"), root: $("root"),
       textParentSame: $("textParentSame"), posAtStart: $("posAtStart"), parentAfterDestroy: $("parentAfterDestroy")}, {variant: v.variant})
  // A3: roots and breaks
  for (const v of BOTH)
    F(V("Tile.root.B1", "Tile.breakAfter.B1"), `A3.root.${v.variant}`,
      [...mount(v.d("a\nb")), st("docRoot", same(op("tile.root", {of: at([])}), at([]))),
       st("lineRoot", same(op("tile.root", {of: at([v.t(0)])}), at([]))), st("textRoot", same(op("tile.root", {of: at([v.t(0), 0])}), at([]))),
       st("first", tpos(at([v.t(0)]))), st("last", tpos(at([v.t(1)])))],
      {docRoot: $("docRoot"), lineRoot: $("lineRoot"), textRoot: $("textRoot"), first: $("first"), last: $("last")}, {variant: v.variant})

  // ======== P: predicates, attributes and covers per class
  for (const v of BOTH) {
    const ex = [decos([mk(v.p(0), v.p(1), {class: "m", attributes: {title: "t"}}), wd(v.p(1), wg("P"), 1), wd(v.p(1), hw("H"), -1),
      rp(v.p(4), v.p(5), {widget: wg("R")}), rp(v.p(5), v.p(6), {widget: wg("RI"), inclusive: true}), rp(v.p(6), v.p(7), {widget: bwg("KB"), block: true}),
      rp(v.p(7), v.p(8)), ln(v.p(3), {class: "ln"})]),
      wraps([wrap("section", v.p(0), v.p(2), {attributes: {class: "w"}})])]
    F(V("Tile.isWidget.B1", "Tile.isHidden.B1", "Tile.isComposite.B1", "Tile.isLine.B1", "Tile.isText.B1", "Tile.isBlock.B1", "Tile.domAttrs.B1",
      "Tile.covers.B1", "WidgetTile.covers.B1", "WidgetTile.covers.B2"), `P.rows.${v.variant}`,
      [...mount(v.d("ab\ncd\nefg"), ex), tree, st("all", op("tile.list", {of: at([])})),
       st("rows", op("map", {over: $("all"), as: "t", do: rec({kind: op("tile.kind", {of: $("t")}), preds: preds($("t")), domAttrs: op("tile.domAttrs", {of: $("t")})})}))],
      {tiles: $("tiles"), rows: $("rows")}, {variant: v.variant})
    F(V("CompositeTile.constructor.B1"), `P.wrapperLength.${v.variant}`,
      [...mount(v.d("ab\ncd\nef"), [wraps([wrap("section", v.p(0), v.p(3))])]), tree, st("all", op("tile.list", {of: at([])})),
       st("walk", op("map", {over: $("all"), as: "t", do: rec({kind: op("tile.kind", {of: $("t")}), pos: tpos($("t"))})}))],
      {tiles: $("tiles"), walk: $("walk")}, {variant: v.variant})
  }
  {
    const flags = ["", "B", "A", "S", "E", "SE", "BS", "AE", "K", "SEK", "BK"]
    F(V("WidgetTile.covers.B1", "WidgetTile.covers.B2"), "P2.widgetCovers",
      [L(), ...flags.map((f, i) => st("w" + i, op("widgetTile.make", {widget: wg("c" + ASTRAL), length: 2, flags: f}))),
       st("covers", op("list", {of: flags.map((_, i) => op("item", {of: preds($("w" + i)), index: "covers"}))}))],
      {covers: $("covers")}, {variant: "astral"})
    const wt = (f: string) => op("widgetTile.make", {widget: wg("c"), length: 1, flags: f})
    const wr = () => op("wrapperTile.of", {wrapper: op("wrapper.create", {spec: {tagName: "div"}}), partial: false})
    F(V("BlockWrapperTile.covers.B1", "BlockWrapperTile.covers.B2"), "P2.wrapperCovers",
      [L(), st("empty", wr()), st("lineOnly", wr()), op("tile.append", {of: $("lineOnly"), child: op("lineTile.start", {attrs: {class: "cm-line"}})}),
       st("incStartThenIncEnd", wr()), op("tile.append", {of: $("incStartThenIncEnd"), child: wt("SK")}), op("tile.append", {of: $("incStartThenIncEnd"), child: wt("EK")}),
       st("incEndThenIncStart", wr()), op("tile.append", {of: $("incEndThenIncStart"), child: wt("EK")}), op("tile.append", {of: $("incEndThenIncStart"), child: wt("SK")}),
       st("nested", wr()), op("tile.append", {of: $("nested"), child: wr()}),
       ...["empty", "lineOnly", "incStartThenIncEnd", "incEndThenIncStart", "nested"].map(k => st(k + "C", op("item", {of: preds($(k)), index: "covers"})))],
      Object.fromEntries(["empty", "lineOnly", "incStartThenIncEnd", "incEndThenIncStart", "nested"].map(k => [k, $(k + "C")])))
    for (const v of BOTH)
      F(V("BlockWrapperTile.covers.B2", "Tile.covers.B1"), `P2.wrapperCoversDrawn.${v.variant}`,
        [...mount(v.d("ab\ncd\nef"), [wraps([wrap("section", v.p(3), v.p(8))]), decos([rp(v.p(6), v.p(8), {widget: bwg("X"), block: true, inclusiveStart: true, inclusiveEnd: false})])]),
         tree, st("wrapper", preds(at([v.t(1)]))), st("first", preds(at([v.t(1), 0]))), st("last", preds(at([v.t(1), 1])))],
        {tiles: $("tiles"), wrapper: $("wrapper"), first: $("first"), last: $("last")}, {variant: v.variant})
  }

  // ======== F: the factories
  F(V("LineTile.start.B1", "Tile.domAttrs.B1"), "F.lineStart",
    [st("attrs", op("record", {of: {class: "cm-line x", "data-k": ASTRAL}})), st("l1", op("lineTile.start", {attrs: $("attrs")})),
     st("l2", op("lineTile.start", {attrs: $("attrs"), dom: "p"})), st("l3", op("lineTile.start", {attrs: $("attrs"), dom: "p", keepAttrs: true})),
     st("sameAttrs", same(op("tile.domAttrs", {of: $("l1")}), $("attrs"))), st("sameAttrs3", same(op("tile.domAttrs", {of: $("l3")}), $("attrs"))),
     st("pos", tpos($("l1"))), st("children", op("count", {of: op("tile.children", {of: $("l1")})})),
     st("tags", op("list", {of: ["l1", "l2"].map(k => op("dom.nodeName", {of: tdom($(k))}))})), st("flags", op("list", {of: ["l1", "l2", "l3"].map(k => op("tile.flags", {of: $(k)}))}))],
    {sameAttrs: $("sameAttrs"), sameAttrs3: $("sameAttrs3"), pos: $("pos"), children: $("children"), tags: $("tags"), flags: $("flags")}, {variant: "astral"})
  F(V("MarkTile.of.B1", "Tile.domAttrs.B1"), "F.markOf",
    [st("m", op("deco.mark", {spec: {tagName: "em", attributes: {title: "t" + ASTRAL}, class: "c"}})), st("m1", op("markTile.of", {mark: $("m")})),
     st("m2", op("markTile.of", {mark: $("m"), dom: "b"})), st("domAttrs", op("tile.domAttrs", {of: $("m1")})),
     st("sameAsMark", same(op("tile.domAttrs", {of: $("m1")}), op("item", {of: op("deco.fields", {of: $("m")}), index: "attrs"}))),
     st("tags", op("list", {of: ["m1", "m2"].map(k => op("dom.nodeName", {of: tdom($(k))}))})), st("pos", tpos($("m1"))), st("show", show($("m1")))],
    {domAttrs: $("domAttrs"), sameAsMark: $("sameAsMark"), tags: $("tags"), pos: $("pos"), show: $("show")}, {variant: "astral"})
  F(V("TextTile.of.B1", "Tile.constructor.B1"), "F.textOf",
    [st("t1", op("textTile.of", {text: "a" + EMOJI + "b"})), st("t2", op("textTile.of", {text: "xy", node: "other"})),
     st("show1", show($("t1"))), st("pos1", tpos($("t1"))), st("show2", show($("t2"))), st("pos2", tpos($("t2"))), st("node2", op("dom.text", {of: tdom($("t2"))}))],
    {show1: $("show1"), pos1: $("pos1"), show2: $("show2"), pos2: $("pos2"), node2: $("node2")}, {variant: "astral"})
  F(V("BlockWrapperTile.of.B1", "Tile.domAttrs.B1", "Tile.isBlock.B1"), "F.wrapperOf",
    [st("wr", op("wrapper.create", {spec: {tagName: "section", attributes: {class: "w", "data-k": ASTRAL}}})),
     st("b1", op("wrapperTile.of", {wrapper: $("wr"), partial: false})), st("b2", op("wrapperTile.of", {wrapper: $("wr"), partial: true})),
     st("b3", op("wrapperTile.of", {wrapper: $("wr"), partial: true, dom: "aside"})),
     st("b4", op("wrapperTile.of", {wrapper: op("wrapper.create", {spec: {tagName: "nav", attributes: {id: "n"}}}), partial: true})),
     st("attrs", op("list", {of: ["b1", "b2", "b3", "b4"].map(k => op("tile.domAttrs", {of: $(k)}))})),
     st("sameAsWrapper", same(op("tile.domAttrs", {of: $("b1")}), op("item", {of: op("wrapper.fields", {of: $("wr")}), index: "attributes"}))),
     st("wrapperAttrsAfter", op("item", {of: op("wrapper.fields", {of: $("wr")}), index: "attributes"})),
     st("tags", op("list", {of: ["b1", "b3"].map(k => op("dom.nodeName", {of: tdom($(k))}))})), st("preds", preds($("b1"))), st("pos", tpos($("b1")))],
    {attrs: $("attrs"), sameAsWrapper: $("sameAsWrapper"), wrapperAttrsAfter: $("wrapperAttrsAfter"), tags: $("tags"), preds: $("preds"), pos: $("pos")}, {variant: "astral"})
  F(V("WidgetTile.constructor.B1", "Tile.constructor.B1"), "F.widgetTile",
    [L(), st("w", op("widgetTile.make", {widget: wg("G"), length: 3, flags: "S"})), st("pos", tpos($("w"))), st("flags", op("tile.flags", {of: $("w")})),
     ...mount("a" + ASTRAL + "b\nc", [decos([rp(1, 3, {widget: wg("R")}), wd(4, wg("P"), 1)])]), tree,
     st("replaced", tpos(at([0, 1]))), st("point", tpos(at([0, 3])))],
    {pos: $("pos"), flags: $("flags"), tiles: $("tiles"), replaced: $("replaced"), point: $("point")}, {variant: "astral"})

  // ======== D: destroy
  F(V("Tile.destroy.B1", "Tile.parent.B1", "CompositeTile.children.B1"), "D.destroy",
    [L(), st("line", op("lineTile.start", {attrs: {class: "cm-line"}})),
     st("t", op("widgetTile.make", {widget: op("widget.make", {log: $("log"), cls: "watch", name: "D"}), length: 0, flags: ""})),
     st("t2", op("widgetTile.make", {widget: op("widget.make", {log: $("log"), cls: "watch", name: "D2" + ASTRAL}), length: 0, flags: ""})),
     st("txt", op("textTile.of", {text: "x"})),
     op("tile.append", {of: $("line"), child: $("t")}), op("tile.append", {of: $("line"), child: $("t2")}), op("tile.append", {of: $("line"), child: $("txt")}),
     st("parentsBefore", op("list", {of: ["t", "t2", "txt"].map(k => op("tile.kind", {of: op("tile.parent", {of: $(k)})}))})),
     st("order", op("map", {over: op("tile.children", {of: $("line")}), as: "c", do: show($("c"))})),
     op("tile.destroy", {of: $("t")}), op("tile.destroy", {of: $("t2")}), op("tile.destroy", {of: $("txt")}),
     st("parentsAfter", op("list", {of: ["t", "t2", "txt"].map(k => op("tile.parent", {of: $(k)}))})),
     st("lineHolds", op("count", {of: op("tile.children", {of: $("line")})})), st("calls", take())],
    {parentsBefore: $("parentsBefore"), order: $("order"), parentsAfter: $("parentsAfter"), lineHolds: $("lineHolds"), calls: $("calls")}, {variant: "astral"})

  // ======== R: DocTile.blockTiles and DocTile.resolveBlock
  const table = (positions: number[]) => op("map", {over: op("list", {of: positions}), as: "p",
    do: rec(Object.fromEntries(SIDES.map(s => [String(s), cap(op("doc.resolveBlock", {view: $("v"), pos: $("p"), side: s}))])))})
  const caseR = (bs: string[], name: string, doc: string, ex: any[], variant: string, positions?: number[]) =>
    F(V(...bs), name, [...mount(doc, ex), tree, op("doc.blockTiles", {view: $("v"), log: $("log")}), st("blocks", take()),
      st("resolve", table(positions ?? bounds(doc)))],
      {tiles: $("tiles"), blocks: $("blocks"), resolve: $("resolve")}, {variant})
  const R2 = (bs: string[], name: string, doc: string, mkEx: (v: Var) => any[]) => { for (const v of BOTH) caseR(bs, `${name}.${v.variant}`, v.d(doc), mkEx(v), v.variant) }
  R2(["DocTile.resolveBlock.B1", "DocTile.resolveBlock.B7", "DocTile.blockTiles.B1", "DocTile.resolveBlock.B4", "DocTile.resolveBlock.B5"], "R.plain", "ab\ncd", () => [])
  caseR(["DocTile.resolveBlock.B7"], "R.empty", "", [], "ascii")
  caseR(["DocTile.resolveBlock.B7"], "R.empty.astral", ASTRAL, [], "astral")
  R2(["DocTile.resolveBlock.B7", "DocTile.blockTiles.B1"], "R.emptyLines", "\n\n", () => [])
  R2(["DocTile.resolveBlock.B6", "DocTile.resolveBlock.B3", "DocTile.blockTiles.B1"], "R.blockBefore", "ab\ncd", v => [decos([bw(v.p(3), "K", -1)])])
  R2(["DocTile.resolveBlock.B6", "DocTile.resolveBlock.B2"], "R.blockAfter", "ab\ncd", v => [decos([bw(v.p(2), "K", 1)])])
  caseR(["DocTile.resolveBlock.B6", "DocTile.resolveBlock.B3"], "R.blockBeforeAt0", "ab", [decos([bw(0, "K", -1)])], "ascii")
  caseR(["DocTile.resolveBlock.B6", "DocTile.resolveBlock.B3"], "R.blockBeforeAt0.astral", ASTRAL + "b", [decos([bw(0, "K", -1)])], "astral")
  caseR(["DocTile.resolveBlock.B6", "DocTile.resolveBlock.B2"], "R.blockAfterAtEnd", "ab", [decos([bw(2, "K", 1)])], "ascii")
  caseR(["DocTile.resolveBlock.B6", "DocTile.resolveBlock.B2"], "R.blockAfterAtEnd.astral", "a" + ASTRAL, [decos([bw(3, "K", 1)])], "astral")
  R2(["DocTile.resolveBlock.B6", "DocTile.resolveBlock.B2", "DocTile.resolveBlock.B3"], "R.blockBothSides", "ab\ncd", v => [decos([bw(v.p(2), "K1", 1), bw(v.p(3), "K2", -1)])])
  R2(["DocTile.resolveBlock.B4", "DocTile.resolveBlock.B5", "DocTile.resolveBlock.B7"], "R.replaceInc", "ab\ncd\nef", v => [decos([rp(v.p(3), v.p(5), {widget: bwg("X"), block: true})])])
  R2(["DocTile.resolveBlock.B5", "DocTile.resolveBlock.B4"], "R.replaceNonInc", "ab\ncd\nef", v => [decos([rp(v.p(3), v.p(5), {widget: bwg("X"), block: true, inclusive: false})])])
  R2(["DocTile.resolveBlock.B4", "DocTile.resolveBlock.B5"], "R.replaceIncStart", "ab\ncd\nef", v => [decos([rp(v.p(3), v.p(5), {widget: bwg("X"), block: true, inclusiveStart: true, inclusiveEnd: false})])])
  R2(["DocTile.resolveBlock.B4", "DocTile.resolveBlock.B5"], "R.replaceIncEnd", "ab\ncd\nef", v => [decos([rp(v.p(3), v.p(5), {widget: bwg("X"), block: true, inclusiveStart: false, inclusiveEnd: true})])])
  R2(["DocTile.resolveBlock.B5", "DocTile.resolveBlock.B7"], "R.replaceEmptyLine", "one\n\ntwo", v => [decos([rp(v.p(4), v.p(4), {widget: bwg("E"), block: true})])])
  R2(["DocTile.resolveBlock.B7"], "R.replaceMidLine", "hello", v => [decos([rp(v.p(2), v.p(3), {widget: bwg("X"), block: true})])])
  caseR(["DocTile.resolveBlock.B7"], "R.replaceWhole", "ab\ncd", [decos([rp(0, 5, {widget: bwg("X"), block: true})])], "ascii")
  caseR(["DocTile.resolveBlock.B7"], "R.replaceWhole.astral", "a" + ASTRAL + "\ncd", [decos([rp(0, 6, {widget: bwg("X"), block: true})])], "astral")
  R2(["DocTile.resolveBlock.B2", "DocTile.resolveBlock.B3", "DocTile.resolveBlock.B4"], "R.replaceWithBlockPoints", "ab\ncd\nef",
    v => [decos([rp(v.p(3), v.p(5), {widget: bwg("X"), block: true}), bw(v.p(3), "P1", -1), bw(v.p(5), "P2", 1)])])
  R2(["DocTile.blockTiles.B1", "DocTile.resolveBlock.B1"], "R.wrapper", "ab\ncd\nef", v => [wraps([wrap("section", v.p(3), v.p(5))])])
  R2(["DocTile.blockTiles.B1"], "R.wrapperNested", "ab\ncd", v => [wraps([wrap("section", v.p(0), v.p(5)), wrap("nav", v.p(0), v.p(5), {rank: 10})])])
  caseR(["DocTile.resolveBlock.B1"], "R.astral", "a" + EMOJI + "\nb", [], "astral")
  caseR(["DocTile.resolveBlock.B8"], "R.outOfRange", "ab", [], "ascii", [3, 99, -1])
  caseR(["DocTile.resolveBlock.B8"], "R.outOfRange.astral", "a" + ASTRAL, [], "astral", [4, 99, -1])
  R2(["DocTile.resolveBlock.B2"], "R.blockAfterMidLine", "hello", v => [decos([bw(v.p(2), "K", 1)])])
  R2(["DocTile.resolveBlock.B3"], "R.blockBeforeMidLine", "hello", v => [decos([bw(v.p(2), "K", -1)])])
  R2(["DocTile.resolveBlock.B5", "DocTile.resolveBlock.B6"], "R.zeroReplaceMidLine", "hello", v => [decos([rp(v.p(2), v.p(2), {widget: bwg("Z"), block: true})])])
  F(V("DocTile.resolveBlock.B8"), "R.outOfRangeThrow", [...mount("ab"), op("doc.resolveBlock", {view: $("v"), pos: 3, side: 1})], {})
  F(V("DocTile.resolveBlock.B8"), "R.outOfRangeThrow.astral", [...mount("a" + ASTRAL), op("doc.resolveBlock", {view: $("v"), pos: 4, side: -1})], {}, {variant: "astral"})
  for (const [variant, doc, p] of [["ascii", "ab", 3], ["astral", "a" + ASTRAL, 4]] as const)
    F(V("DocTile.resolveBlock.B8"), `R.coordsAtPosOutOfRange.${variant}`,
      [...mount(doc), st("over", cap(op("view.coordsAtPos", {view: $("v"), pos: p}))), st("under", cap(op("view.coordsAtPos", {view: $("v"), pos: -1})))],
      {over: $("over"), under: $("under")}, {variant})
  for (const v of BOTH) {
    const text = v.variant == "ascii" ? "line " : ASTRAL
    const doc = Array.from({length: 3000}, (_, i) => text + i).join("\n"), far = doc.length - 3
    F(V("DocTile.blockTiles.B1", "DocTile.resolveBlock.B1"), `R.gap.${v.variant}`,
      [L(), st("v", op("view.mount", {doc: op("lines", {count: 3000, text}), extensions: [ext("editorAttributes", {style: "height: 300px"}),
        theme({"&": {height: "300px"}, ".cm-scroller": {overflow: "auto"}})]})), adv(),
       st("viewport", op("view.viewport", {view: $("v")})), op("doc.blockTiles", {view: $("v"), log: $("log")}), st("blocks", take()),
       st("far", op("doc.resolveBlock", {view: $("v"), pos: far, side: 1})), st("farCoords", op("view.coordsAtPos", {view: $("v"), pos: far})),
       st("lastVisible", op("doc.resolveBlock", {view: $("v"), pos: op("item", {of: $("viewport"), index: 1}), side: -1})),
       st("lastPos", op("doc.resolveBlock", {view: $("v"), pos: doc.length, side: 1}))],
      {viewport: $("viewport"), blocks: $("blocks"), far: $("far"), farCoords: $("farCoords"), lastVisible: $("lastVisible"), lastPos: $("lastPos")}, {variant: v.variant})
  }
  for (const v of BOTH)
    F(V("DocTile.blockTiles.B2"), `R2.stop.${v.variant}`,
      [...mount(v.d("ab\ncd\nef"), [wraps([wrap("section", v.p(0), v.p(3))])]),
       st("result", op("doc.blockTiles", {view: $("v"), log: $("log"), stopAt: v.p(3), returns: "pos"})), st("seen", take()),
       st("nullResult", op("doc.blockTiles", {view: $("v"), log: $("log"), returns: "null"})), st("seenNull", take()),
       st("none", op("doc.blockTiles", {view: $("v"), log: $("log")})), st("seenNone", take())],
      {result: $("result"), seen: $("seen"), nullResult: $("nullResult"), seenNull: $("seenNull"), none: $("none"), seenNone: $("seenNone")}, {variant: v.variant})
  for (const v of BOTH) {
    const pairs: [number, number][] = [[0, -1], [0, 2], [3, 1], [5, -1], [6, -1], [6, -2], [2, 2]]
    F(V("DocTile.resolveBlock.B6"), `R3.lineAt.${v.variant}`,
      [...mount(v.d("ab\ncd\nef"), [decos([rp(v.p(3), v.p(5), {widget: bwg("X"), block: true}), bw(v.p(0), "K", -1)])]), tree,
       st("lineAt", op("list", {of: pairs.map(([p, s]) => op("docView.lineAt", {view: $("v"), pos: v.p(p), side: s}))}))],
      {tiles: $("tiles"), lineAt: $("lineAt")}, {variant: v.variant})
  }

  // ======== I: LineTile.resolveInline (forCoords false and true), LineTile.coordsIn through coordsAtPos
  const caseI = (bs: string[], name: string, v: Var, line: string, ex: (v: Var) => any[], lineIndex = 0, offsets?: number[], extraSteps: any[] = [], extraOut: any = {}) => {
    const doc = v.d(line)
    const lineText = line.split("\n")[lineIndex]
    const offs = offsets ?? bounds(lineText)
    const lineStart = v.p(line.split("\n").slice(0, lineIndex).reduce((a, s) => a + s.length + 1, 0))
    F(V(...bs), name, [...mount(doc, ex(v)), tree, st("line", at([v.t(lineIndex)])),
      st("inline", op("list", {of: offs.map(o => rec(Object.fromEntries(SIDES.map(s => [String(s), rec({
        dom: op("line.resolveInline", {of: $("line"), pos: o, side: s}),
        coords: op("line.resolveInline", {of: $("line"), pos: o, side: s, forCoords: true}),
        rect: cap(op("view.coordsAtPos", {view: $("v"), pos: lineStart + o, side: s}))})]))))})),
      ...extraSteps],
      {tiles: $("tiles"), inline: $("inline"), ...extraOut}, {variant: v.variant})
  }
  const I2 = (bs: string[], name: string, line: string, ex: (v: Var) => any[], lineIndex = 0, offsets?: number[], extraSteps: any[] = [], extraOut: any = {}) => {
    for (const v of BOTH) caseI(bs, `${name}.${v.variant}`, v, line, ex, lineIndex, offsets, extraSteps, extraOut)
  }
  I2(["LineTile.resolveInline.B1", "LineTile.resolveInline.B6", "LineTile.coordsIn.B2", "TextTile.coordsIn.B2"], "I.text", "abc", () => [])
  I2(["LineTile.resolveInline.B2"], "I.mark", "abc", v => [decos([mk(v.p(1), v.p(2), {class: "m"})])])
  I2(["LineTile.resolveInline.B3", "LineTile.coordsIn.B2"], "I.widgetAfter", "ab", v => [decos([wd(v.p(1), wg("P"), 1)])])
  I2(["LineTile.resolveInline.B5", "LineTile.coordsIn.B2"], "I.widgetBefore", "ab", v => [decos([wd(v.p(1), wg("N"), -1)])])
  I2(["LineTile.resolveInline.B4", "Tile.isHidden.B1"], "I.widgetHiddenAfter", "ab", v => [decos([wd(v.p(1), hw("H"), 1)])])
  I2(["LineTile.resolveInline.B5", "Tile.isHidden.B1"], "I.widgetHiddenBefore", "ab", v => [decos([wd(v.p(1), hw("H"), -1)])])
  I2(["LineTile.resolveInline.B3", "LineTile.resolveInline.B5"], "I.widgetsBoth", "ab", v => [decos([wd(v.p(1), wg("N"), -1), wd(v.p(1), wg("P"), 1)])])
  I2(["LineTile.resolveInline.B6", "WidgetTile.coordsIn.B1", "WidgetTile.coordsInWidget.B2", "WidgetTile.coordsInWidget.B4"], "I.replace", "abc", v => [decos([rp(v.p(1), v.p(2), {widget: wg("R")})])])
  I2(["LineTile.resolveInline.B6"], "I.replaceInc", "abc", v => [decos([rp(v.p(1), v.p(2), {widget: wg("R"), inclusive: true})])])
  I2(["LineTile.resolveInline.B4", "Tile.isHidden.B1"], "I.replaceNoWidget", "abc", v => [decos([rp(v.p(1), v.p(2))])])
  I2(["LineTile.resolveInline.B3", "LineTile.resolveInline.B6"], "I.emptyLine", "a\n\nb", () => [], 1, [0])
  I2(["LineTile.resolveInline.B6"], "I.empty", "", () => [])
  I2(["LineTile.resolveInline.B3"], "I.lineEndWidget", "ab", v => [decos([wd(v.p(2), wg("E"), 1)])])
  I2(["LineTile.resolveInline.B5"], "I.lineStartWidget", "ab", v => [decos([wd(v.p(0), wg("S"), -1)])])
  caseI(["LineTile.resolveInline.B1", "TextTile.coordsIn.B2"], "I.astral", ASCII, "a" + EMOJI + "b", () => [])
  I2(["LineTile.resolveInline.B2", "LineTile.resolveInline.B3"], "I.widgetAtStartOfMark", "abc", v => [decos([mk(v.p(1), v.p(3), {class: "m"}), wd(v.p(1), wg("P"), 1)])])
  I2(["LineTile.resolveInline.B4", "onSameLine.B1"], "I.wrapHidden", "aaaa bbbb", v => [...WRAP60, decos([wd(v.p(5), hw("x"), 1)])], 0, [4, 5, 6],
    [st("rects", op("dom.rects", {of: op("view.find", {view: $("v"), selector: ".cm-line strong"})}))], {rects: $("rects")})
  for (const v of BOTH)
    F(V("LineTile.resolveInline.B4", "onSameLine.B1"), `I.wrapHiddenNoBuffers.${v.variant}`,
      [...mount(v.d("aaaa bbbb"), [...WRAP60, decos([wd(v.p(5), hw("x"), 1)])]), tree, st("line", at([v.t(0)])),
       st("withBuffers", rec({inline: op("line.resolveInline", {of: $("line"), pos: 5, side: 1, forCoords: true}), rect: coordsIn($("line"), 5, 1, false)})),
       op("line.dropBuffers", {of: $("line")}),
       st("withoutBuffers", rec({inline: op("line.resolveInline", {of: $("line"), pos: 5, side: 1, forCoords: true}), rect: coordsIn($("line"), 5, 1, false)}))],
      {tiles: $("tiles"), withBuffers: $("withBuffers"), withoutBuffers: $("withoutBuffers")}, {variant: v.variant})
  I2(["LineTile.resolveInline.B5"], "I.wrapHiddenBefore", "aaaa bbbb", v => [...WRAP60, decos([wd(v.p(5), hw("x"), -1)])], 0, [4, 5, 6])
  I2(["LineTile.resolveInline.B1", "TextTile.coordsIn.B5"], "I.wrapPlain", "aaaa bbbb", () => WRAP60, 0, [4, 5, 6])
  // I2: resolveInline returning null, and LineTile.coordsIn's fallback
  for (const v of BOTH) {
    F(V("LineTile.resolveInline.B6", "LineTile.coordsIn.B1", "fallbackRect.B2"), `I2.emptyLineSide2.${v.variant}`,
      [...mount(v.d("a\n\nb")), tree, st("line", at([v.t(1)])),
       st("inline", op("line.resolveInline", {of: $("line"), pos: 0, side: 2, forCoords: true})), st("coords", coordsIn($("line"), 0, 2)),
       st("coordsAtPos2", op("view.coordsAtPos", {view: $("v"), pos: v.p(2), side: 2})), st("coordsAtPos1", op("view.coordsAtPos", {view: $("v"), pos: v.p(2), side: 1}))],
      {tiles: $("tiles"), inline: $("inline"), coords: $("coords"), coordsAtPos2: $("coordsAtPos2"), coordsAtPos1: $("coordsAtPos1")}, {variant: v.variant})
    F(V("fallbackRect.B1", "fallbackRect.B2", "LineTile.resolveInline.B6", "LineTile.coordsIn.B1"), `I2.noChildren.${v.variant}`,
      [...mount(v.d("ab")), st("l2", op("lineTile.start", {attrs: {class: "cm-line"}})), op("dom.append", {parent: op("view.contentDOM", {view: $("v")}), child: tdom($("l2"))}),
       st("inline", op("line.resolveInline", {of: $("l2"), pos: 0, side: 1, forCoords: true})), st("coords", coordsIn($("l2"), 0, 1)), st("elementRect", op("dom.rect", {of: tdom($("l2"))})),
       st("l3", op("lineTile.start", {attrs: {class: "cm-line"}})), op("dom.append", {parent: tdom($("l3")), child: op("dom.textNode", {text: ""})}),
       op("dom.append", {parent: op("view.contentDOM", {view: $("v")}), child: tdom($("l3"))}), st("lastChildNoRects", coordsIn($("l3"), 0, 1))],
      {inline: $("inline"), coords: $("coords"), elementRect: $("elementRect"), lastChildNoRects: $("lastChildNoRects")}, {variant: v.variant})
  }

  // ======== TC: TextTile.coordsIn by side and rtl; WebKit and Safari through the platform flags
  const TCV: [string, string, number[]][] = [["ascii", "abc", [0, 1, 3, 5]], ["astral", "a" + EMOJI + "c", [0, 1, 3, 4, 6]]]
  const tcRun = (offs: number[]) => op("list", {of: offs.flatMap(p => [-1, 0, 1].flatMap(s => [undefined, false, true].map(rtl =>
    coordsIn($("t"), p, s, rtl))))})
  for (const [variant, text, offs] of TCV) {
    const base = [...mount(text + "\nxyz"), st("t", at([0, 0]))]
    F(V("TextTile.coordsIn.B1", "TextTile.coordsIn.B2", "TextTile.coordsIn.B5", "TextTile.coordsIn.B7"), `TC.chrome.${variant}`, [...base, st("r", tcRun(offs))], {rects: $("r")}, {variant})
    F(V("TextTile.coordsIn.B3", "TextTile.coordsIn.B1", "TextTile.coordsIn.B7"), `TC.webkit.${variant}`, [...base, op("browser.set", {chrome: false}), st("r", tcRun(offs))], {rects: $("r")}, {variant})
    F(V("TextTile.coordsIn.B6", "TextTile.coordsIn.B3"), `TC.safari.${variant}`, [...base, op("browser.set", {chrome: false, safari: true}), st("r", tcRun(offs))], {rects: $("r")}, {variant})
    F(V("TextTile.coordsIn.B4", "TextTile.coordsIn.B3"), `TC.emptyText.${variant}`,
      [...base, st("e", op("textTile.of", {text: ""})), op("dom.append", {parent: tdom(at([0])), child: tdom($("e"))}),
       st("chrome", op("list", {of: [coordsIn($("e"), 0, 1), coordsIn($("e"), 0, -1)]})), op("browser.set", {chrome: false}),
       st("webkit", op("list", {of: [coordsIn($("e"), 0, 1), coordsIn($("e"), 0, -1)]})),
       st("detached", coordsIn(op("textTile.of", {text}), 1, 1, false))],
      {chrome: $("chrome"), webkit: $("webkit"), detached: $("detached")}, {variant})
  }
  for (const v of BOTH)
    F(V("TextTile.coordsIn.B5", "TextTile.coordsIn.B2"), `TC2.wrap.${v.variant}`,
      [...mount(v.d("aaaa bbbb"), WRAP60), st("t", at([v.t(0), 0])),
       ...([[5, -1], [5, 1], [4, 1], [4, -1]] as const).map(([p, s]) => st(`t${p}${s < 0 ? "m" : "p"}`, coordsIn($("t"), p, s))),
       st("c5m", op("view.coordsAtPos", {view: $("v"), pos: v.p(5), side: -1})), st("c5p", op("view.coordsAtPos", {view: $("v"), pos: v.p(5), side: 1}))],
      {"5,-1": $("t5m"), "5,1": $("t5p"), "4,1": $("t4p"), "4,-1": $("t4m"), coords5m: $("c5m"), coords5p: $("c5p")}, {variant: v.variant})

  // ======== WC: WidgetTile.coordsIn / coordsInWidget, inline
  const wc = (paths: number[][]) => op("list", {of: paths.map(path => rec({tile: show(at(path)), rects: op("dom.rects", {of: tdom(at(path))}),
    "0,-1": coordsIn(at(path), 0, -1), "0,1": coordsIn(at(path), 0, 1), "1,-1": coordsIn(at(path), 1, -1), "1,1": coordsIn(at(path), 1, 1)}))})
  for (const v of BOTH) {
    F(V("WidgetTile.coordsIn.B1", "WidgetTile.coordsInWidget.B2", "WidgetTile.coordsInWidget.B3", "WidgetTile.coordsInWidget.B4"), `WC.inline.${v.variant}`,
      [...mount(v.d("ab\ncd"), [...WRAP80, decos([wd(v.p(1), wg("pp"), 1), wd(v.p(1), wg("nn"), -1), rp(v.p(4), v.p(5), {widget: wg("rr")}), wd(v.p(3), wg("wwww wwww wwww"), 1)])]), tree,
       st("tiles2", wc([[v.t(0), 1], [v.t(0), 2], [v.t(1), 0], [v.t(1), 2]]))],
      {tiles: $("tiles"), widgets: $("tiles2")}, {variant: v.variant})
    F(V("WidgetTile.coordsInWidget.B3", "WidgetTile.coordsInWidget.B2", "WidgetTile.coordsInWidget.B4"), `WC2.wrapped.${v.variant}`,
      [...mount(v.d("ab\ncd\nef"), [...WRAP80, decos([rp(v.p(1), v.p(2), {widget: wg("rrrr rrrr rrrr")}), wd(v.p(4), wg("bbbb bbbb bbbb"), -1), wd(v.p(7), wg("aaaa aaaa aaaa"), 1)])]), tree,
       st("tiles2", wc([[v.t(0), 1], [v.t(1), 1], [v.t(2), 1]])),
       st("coordsAtPos", op("list", {of: ([[1, 1], [2, -1], [4, -1], [4, 1], [7, 1], [7, -1]] as const).map(([p, s]) =>
         op("view.coordsAtPos", {view: $("v"), pos: v.p(p), side: s}))}))],
      {tiles: $("tiles"), widgets: $("tiles2"), coordsAtPos: $("coordsAtPos")}, {variant: v.variant})
  }
  F(V("WidgetTile.coordsInWidget.B1"), "WC.noRects",
    [L(), st("w", op("widgetTile.make", {widget: wg("Z" + ASTRAL), length: 2, flags: ""})), st("r", coordsIn($("w"), 0, 1)), st("r2", coordsIn($("w"), 2, -1))],
    {detached: $("r"), detachedEnd: $("r2")}, {variant: "astral"})
  for (const v of BOTH)
    F(V("WidgetTile.coordsIn.B1"), `WC.custom.${v.variant}`,
      [...mount(v.d("abc"), [decos([rp(v.p(1), v.p(2), {widget: wg("C", {coords: {left: 1, right: 2, top: 3, bottom: 4}})})])]), tree, st("init", take()),
       st("r", coordsIn(at([v.t(0), 1]), 1, -1, true)), st("c", op("view.coordsAtPos", {view: $("v"), pos: v.p(1), side: 1})), st("calls", take())],
      {tiles: $("tiles"), r: $("r"), c: $("c"), calls: $("calls")}, {variant: v.variant})

  // ======== TB: the base Tile.coordsIn of tiles with no override
  for (const [variant, doc, end] of [["ascii", "abc", 3], ["astral", "a" + ASTRAL + "c", 4]] as const)
    F(V("Tile.coordsIn.B1"), `TB.baseCoordsIn.${variant}`,
      [...mount(doc, [decos([mk(0, end - 1, {class: "m"})]), wraps([wrap("section", 0, end)])]), tree,
       st("mark", coordsIn(at([0, 0, 0]), 0, 1)), st("wrapper", coordsIn(at([0]), 0, 1)), st("doc", coordsIn(at([]), 0, 1))],
      {tiles: $("tiles"), mark: $("mark"), wrapper: $("wrapper"), doc: $("doc")}, {variant})

  // ======== TP: TilePointer.advance with a recording walker; the state after each call
  const caseTP = (bs: string[], name: string, doc: string, ex: any[], steps: [number, -1 | 1][], variant: string, opts: {skip?: string, noWalker?: boolean, pre?: [number, -1 | 1], seed?: number} = {}) => {
    const ss: any[] = [...mount(doc, ex), tree, st("drawCalls", take()), st("ptr", op("pointer.make", {of: at([])})), st("initial", op("pointer.state", {of: $("ptr")}))]
    const out: any = {tiles: $("tiles"), drawCalls: $("drawCalls"), initial: $("initial")}
    const all = opts.pre ? [opts.pre, ...steps] : steps
    all.forEach(([dist, side], i) => {
      const a: any = {of: $("ptr"), dist, side}
      if (!opts.noWalker) a.log = $("log")
      if (opts.skip) a.skip = opts.skip
      ss.push(st("ret" + i, op("pointer.advance", a)), st("log" + i, take()), st("state" + i, op("pointer.state", {of: $("ptr")})), st("self" + i, same($("ret" + i), $("ptr"))))
      out["step" + i] = {log: $("log" + i), state: $("state" + i), self: $("self" + i)}
    })
    ss.push(st("root", same(op("pointer.root", {of: $("ptr")}), at([]))))
    out.root = $("root")
    F(V(...bs), name, ss, out, opts.seed === undefined ? {variant} : {seed: opts.seed, variant})
  }
  const TP2 = (bs: string[], name: string, doc: string, mkEx: (v: Var) => any[], steps: [number, -1 | 1][], opts: {skip?: string, noWalker?: boolean} = {}) => {
    caseTP(bs, `${name}.ascii`, doc, mkEx(ASCII), steps, "ascii", opts)
    caseTP(bs, `${name}.astral`, ASTR.d(doc), mkEx(ASTR), steps, "astral", {...opts, pre: [3, -1]})
  }
  TP2(["TilePointer.constructor.B1", "TilePointer.root.B1", "TilePointer.advance.B2", "TilePointer.advance.B3", "TilePointer.advance.B4", "TilePointer.advance.B5"],
    "TP.plainMinus", "ab\ncd", () => [], [[1, -1], [1, -1], [1, -1], [2, -1]])
  TP2(["TilePointer.advance.B7", "TilePointer.advance.B9", "TilePointer.advance.B5"], "TP.plainPlus", "ab\ncd", () => [], [[1, 1], [1, 1], [1, 1], [2, 1]])
  TP2(["TilePointer.advance.B1", "TilePointer.advance.B9"], "TP.zero", "ab\ncd", () => [], [[0, -1], [0, 1]])
  TP2(["TilePointer.advance.B7", "TilePointer.advance.B5"], "TP.wholeLine", "ab\ncd", () => [], [[3, -1], [2, 1], [0, 1]])
  TP2(["TilePointer.advance.B5", "TilePointer.advance.B7"], "TP.wholeLinePlus", "ab\ncd", () => [], [[2, 1]])
  TP2(["TilePointer.advance.B3", "TilePointer.advance.B7"], "TP.wholeLineMinus", "ab\ncd", () => [], [[2, -1]])
  TP2(["TilePointer.advance.B6", "TilePointer.advance.B9"], "TP.mark", "abc", v => [decos([mk(v.p(1), v.p(2), {class: "m"})])], [[1, -1], [0, 1], [1, -1], [1, 1]])
  TP2(["TilePointer.advance.B9"], "TP.markPlus", "abc", v => [decos([mk(v.p(1), v.p(2), {class: "m"})])], [[1, 1]])
  TP2(["TilePointer.advance.B7"], "TP.widget", "ab", v => [decos([wd(v.p(1), wg("P"), 1)])], [[1, -1], [0, 1], [1, 1]])
  TP2(["TilePointer.advance.B7"], "TP.widgetPlus", "ab", v => [decos([wd(v.p(1), wg("P"), 1)])], [[1, 1]])
  TP2(["TilePointer.advance.B2"], "TP.replace", "abcd", v => [decos([rp(v.p(1), v.p(3), {widget: wg("R")})])], [[2, -1], [2, -1]])
  TP2(["TilePointer.advance.B7", "TilePointer.advance.B9"], "TP.block", "ab\ncd", v => [decos([bw(v.p(3), "K", -1)])], [[3, -1], [0, 1], [2, 1]])
  TP2(["TilePointer.advance.B6", "TilePointer.advance.B9"], "TP.wrapper", "ab\ncd\nef", v => [wraps([wrap("section", v.p(3), v.p(5))])], [[4, -1], [4, 1]])
  TP2(["TilePointer.advance.B6", "TilePointer.advance.B1"], "TP.toEnd", "ab\ncd", () => [], [[5, 1], [0, 1]])
  TP2(["TilePointer.advance.B6", "TilePointer.advance.B3"], "TP.toEndMinus", "ab\ncd", () => [], [[5, -1]])
  caseTP(["TilePointer.advance.B1", "TilePointer.advance.B7"], "TP.emptyDoc", "", [], [[0, 1], [0, -1]], "ascii")
  caseTP(["TilePointer.advance.B1", "TilePointer.advance.B7"], "TP.emptyDoc.astral", ASTRAL + "\n", [], [[0, 1], [0, -1]], "astral", {pre: [3, -1]})
  TP2(["TilePointer.advance.B10"], "TP.noWalker", "ab\ncd", v => [decos([mk(v.p(0), v.p(1), {class: "m"})])], [[4, -1]], {noWalker: true})
  TP2(["TilePointer.advance.B8", "TilePointer.advance.B10"], "TP.skipFalseComposite", "ab\ncd", v => [decos([mk(v.p(0), v.p(1), {class: "m"})])], [[4, -1]], {skip: "composite"})
  TP2(["TilePointer.advance.B8"], "TP.skipFalseAll", "ab\ncd", () => [], [[4, -1]], {skip: "all"})
  caseTP(["TilePointer.advance.B2"], "TP.astral", "a" + EMOJI + "b", [], [[1, -1], [2, -1], [1, -1]], "astral")
  for (const [variant, doc, dist] of [["ascii", "ab", 5], ["astral", "a" + ASTRAL, 6]] as const) {
    F(V("TilePointer.advance.B11"), `TP.pastEnd.${variant}`,
      [...mount(doc), st("ptr", op("pointer.make", {of: at([])})), st("r", cap(op("pointer.advance", {of: $("ptr"), dist, side: -1, log: $("log")}))),
       st("log0", take()), st("state", op("pointer.state", {of: $("ptr")}))], {r: $("r"), log: $("log0"), state: $("state")}, {variant})
    F(V("TilePointer.advance.B11"), `TP.pastEndThrow.${variant}`,
      [...mount(doc), st("ptr", op("pointer.make", {of: at([])})), op("pointer.advance", {of: $("ptr"), dist, side: -1})], {}, {variant})
  }

  // ======== seeded: random documents and decorations; resolveBlock at every boundary, a pointer walk
  const CH = ["a", "b", "é", ASTRAL, " ", "\n", "\n"]
  for (let i = 0; i < 8; i++) {
    let doc = ""
    const len = 4 + R.int(16)
    while (doc.length < len) doc += R.pick(CH)
    const bs = bounds(doc)
    const pos = () => R.pick(bs)
    const lineStarts = [0, ...bs.filter(k => k > 0 && doc[k - 1] == "\n")]
    const ds: any[] = []
    const nd = 1 + R.int(4)
    for (let k = 0; k < nd; k++) {
      const kind = R.int(5)
      let a = pos(), z = pos(); if (z < a) [a, z] = [z, a]
      if (kind == 0 && z > a) ds.push(mk(a, z, R.pick([{class: "m1"}, {tagName: "em"}])))
      else if (kind == 1) ds.push(wd(a, wg("S" + k), R.pick([-1, 1])))
      else if (kind == 2 && z > a) ds.push(rp(a, z, {widget: wg("R" + k), ...R.pick([{}, {inclusive: true}])}))
      else if (kind == 3) ds.push(bw(R.pick(lineStarts), "K" + k, R.pick([-1, 1])))
      else if (kind == 4 && z > a) { const s = R.pick(lineStarts); const e = doc.indexOf("\n", Math.max(s, z)); ds.push(rp(s, e < 0 ? doc.length : e, {widget: bwg("X" + k), block: true})) }
    }
    const steps: [number, -1 | 1][] = []
    let left = doc.length
    while (left > 0 && steps.length < 6) { const d = R.int(Math.min(left, 4) + 1); steps.push([d, R.pick([-1, 1]) as -1 | 1]); left -= d }
    if (/[\ud800-\udbff]/.test(doc)) {
      // keep the walk's stops off the inside of a surrogate pair
      let at0 = 0
      for (const s of steps) { at0 += s[0]; if (at0 > 0 && at0 < doc.length && /[\udc00-\udfff]/.test(doc[at0])) { s[0]++; at0++ } }
      while (steps.reduce((a, s) => a + s[0], 0) > doc.length) steps.pop()
    }
    const ex = [decos(ds)]
    F(V("DocTile.resolveBlock.B1", "DocTile.resolveBlock.B4", "DocTile.resolveBlock.B5", "DocTile.resolveBlock.B7", "DocTile.blockTiles.B1"), `S.resolve.${i}`,
      [...mount(doc, ex), tree, st("resolve", table(bs))],
      {tiles: $("tiles"), resolve: $("resolve")}, {seed: SEED, variant: /[\ud800-\udbff]/.test(doc) ? "astral" : "bmp"})
    caseTP(["TilePointer.advance.B2", "TilePointer.advance.B5", "TilePointer.advance.B6", "TilePointer.advance.B7", "TilePointer.advance.B9"], `S.pointer.${i}`, doc, ex, steps,
      /[\ud800-\udbff]/.test(doc) ? "astral" : "bmp", {seed: SEED})
  }

  await b.close()
  console.log(`render gen-3: ${n} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + n - 1).padStart(4, "0")}`)
}
main().catch(e => { console.error(e); process.exit(1) })
