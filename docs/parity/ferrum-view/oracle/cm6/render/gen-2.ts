// Second generator of chunk `render` (ferrum-view), part 2 (docs/parity/ferrum-view/cards/spec-auditor.md "render (b),
// part 2"): the fixtures of the tile builder of buildtile.ts, rows 87 to 171 of
// docs/parity/ferrum-view/raw/render-behaviors.jsonl (view.TileBuilder.render.B1 to view.BlockGapWidget.render.B4), and of
// rows 6 to 8 of raw/render-throws.jsonl. It appends to docs/parity/ferrum-view/fixtures/render.jsonl after gen-1.ts's
// F0158 (fixtureWriter(path, false), ids from F0159); oracle/cm6/order.json runs it after gen-1.ts. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-2.ts
// Each fixture is a program of interp.ts (its header documents every op; the tile tree is the result of view.tiles),
// run in the page of tools/cm6/browser.ts (linux), each program in a fresh document and realm. The inputs are the cases
// the (a) run's probe docs/parity/ferrum-view/oracle/cm6/render/probe-page-buildtile.ts reached (same case names),
// written as programs, plus the cases named below and the seeded cases.
// Variants: most cases run twice, "ascii" and "astral": the astral document is the ASCII one after a first line holding
// U+1D400 ("\u{1D400}\n", 3 code units), every position moved by 3; a case whose meaning needs position 0 or the
// empty document writes its astral document by hand.
//
// Seed: 20261225 (rng of @harness/lib). Seeded cases: 12 random documents (letters, U+00E9, U+1D400, line breaks)
// with random marks, inline widgets, replacements and line decorations, each drawn, then edited three times at random
// positions and redrawn, and the edited state drawn again in a fresh view (the update path against the fresh path).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the empty document (alone, with a block widget on either side), no decorations, an empty line, an
//     empty tile cache (find, findWidget), a line decoration with no attributes;
//   single element / many: one widget and three at one position, one mark and four nested or outer marks, 8 widgets
//     passed in one update (more than the cache's 6), 1 to 13 tiles added to a cache bucket;
//   equal and duplicate elements, the same object reused: one mark object over two ranges and two equal distinct marks,
//     two equal point wrappers at one position, the same widget object redrawn with another length and inclusivity,
//     an eq widget against an updateDOM candidate, the shared NullWidget instances, a cache tile taken twice;
//   adjacent, overlapping, nested: adjacent equal marks and wrappers, overlapping replacements, a covering replacement,
//     marks split by precedence, nested marks in one set, outer decorations, wrappers from two sets;
//   boundaries: block widgets at 0, at the document's end, mid-line, at a line start on either side; a replacement
//     ending at a line's end and one crossing it; a wrapper ending at a line start and mid-line; a changed range of 9
//     and of 40 positions (forward's 10); text of 511 + 2 + 600 code units (the 512 cut); the viewport's edges in a
//     3000-line document (gaps; a wrapper starting under the gap);
//   consumer and extreme values: widget sides -10000, -1, 0, 1, 2, 10000 and 20000 (clamped), inlineOrder block widgets,
//     inclusive, inclusiveStart and inclusiveEnd replacements, block wrapper rank 0 in a second set, a 12000-line
//     wrapped document (WrapperReset 10000);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the ascii and astral variants; CRLF, lone CR, U+2028 with
//     and without lineSeparator "\n", and a combining cluster for the line breaks the text stream yields; U+00E9 and
//     U+1D400 in the seeded documents; a surrogate pair cut by the 512 limit;
//   100 times the typical size: the 3000-line documents of the gap cases and the 12000-line document of WrapperReset.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/render.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const SEED = 20261225
const R = rng(SEED)
const FIRST_ID = 159
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "render") ITEM[r.id] = r.item_id }
/** "TileBuilder.addText.B1" -> "view.TileBuilder.addText.render.B1" */
const V = (...xs: string[]) => xs.map(x => { const i = x.lastIndexOf(".B"); return `view.${x.slice(0, i)}.render${x.slice(i)}` })
for (const id of Object.keys(ITEM)) void id

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms = 100) => op("clock.advance", {ms})
const rec = (o: any) => op("record", {of: o})
const take = (log = "log") => op("log.take", {of: $(log)})
const cap = (e: any) => op("capture", {do: e})
const dispatch = (spec: any, view = "v") => op("view.dispatch", {view: $(view), spec})
const tiles = (view = "v") => op("view.tiles", {view: $(view)})
const ext = (facet: string, value: any) => op("ext.facet", {facet, value})
const wg = (name: string, extra: any = {}) => op("widget.make", {log: $("log"), cls: "inline", name, ...extra})
const bwg = (name: string, extra: any = {}) => op("widget.make", {log: $("log"), cls: "block", name, ...extra})
const dr = (d: any, from: number | any, to?: number | any) => op("deco.range", to === undefined ? {of: d, from} : {of: d, from, to})
const mk = (from: number, to: number, spec: any) => dr(op("deco.mark", {spec}), from, to)
const wd = (pos: number, w: any, side = 0, extra: any = {}) => dr(op("deco.widget", {widget: w, side, ...extra}), pos)
const bw = (pos: number, w: any, side = -1, extra: any = {}) => dr(op("deco.widget", {widget: w, side, block: true, ...extra}), pos)
const rp = (from: number, to: number, spec: any = {}) => dr(op("deco.replace", spec), from, to)
const ln = (pos: number, spec: any) => dr(op("deco.line", {spec}), pos)
const decos = (ranges: any[]) => op("ext.decorations", {ranges})
const setDecos = (ranges: any[]) => dispatch(rec({effects: op("decoField.set", {of: $("f"), ranges})}))
const lines = (count: number, text?: string) => op("lines", text === undefined ? {count} : {count, text})
const wset = (ranges: any[]) => op("wrapper.set", {of: ranges})
const wrap = (tagName: string, from: number | any, to: number | any, extra: any = {}) =>
  op("wrapper.range", {of: op("wrapper.create", {spec: {tagName, ...extra}}), from, to})

const ASTRAL = "\u{1D400}"
type Var = {variant: string, d: (s: string) => string, p: (n: number) => number}
const ASCII: Var = {variant: "ascii", d: s => s, p: n => n}
const ASTR: Var = {variant: "astral", d: s => ASTRAL + "\n" + s, p: n => n + 3}
const BOTH = [ASCII, ASTR]

/** A drawn case: the document, the ranges of a decoration field (replaced as a whole by setDecos), other extensions,
 * steps before the mount (widgets bound to variables), and updates, each a name and its steps. */
type Case = {doc: any, decos?: any[], exts?: any[], pre?: any[], updates?: [string, any[]][], after?: [string, any][], noField?: boolean}

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = 0
  const F = (behaviors: string[], name: string, steps: any, out?: any, extra: any = {}) => {
    for (const x of behaviors) if (!(x in ITEM)) throw new Error("gen-2: unknown behavior " + x)
    const input = out === undefined ? {...steps, case: name, ...extra, engine} : {steps, out, case: name, ...extra, engine}
    write(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), "F" + String(FIRST_ID + n).padStart(4, "0"))
    n++
  }
  /** The program of a drawn case: tiles after the mount, then per update the tiles, what was kept, the widget calls. */
  const T = (bs: string[], name: string, c: Case, extra: any = {}) => {
    const extensions = [...(c.noField ? [] : [op("decoField.ext", {of: $("f")})]), ...(c.exts ?? [])]
    const steps: any[] = [L(), ...(c.pre ?? []), ...(c.noField ? [] : [st("f", op("decoField.make", {init: c.decos ?? []}))]),
      st("v", op("view.mount", {doc: c.doc, extensions})), adv(), st("tiles", tiles()), st("init", take())]
    const out: any = {tiles: $("tiles"), calls: $("init")}
    for (const [u, us] of c.updates ?? []) {
      steps.push(st("_snap" + u, op("view.tileSnapshot", {view: $("v")})), ...us, adv(), st(u + "Tiles", tiles()),
        st(u + "Kept", op("view.tilesKept", {view: $("v"), since: $("_snap" + u)})), st(u + "Calls", take()))
      out[u] = {tiles: $(u + "Tiles"), kept: $(u + "Kept"), calls: $(u + "Calls")}
    }
    for (const [k, e] of c.after ?? []) { steps.push(st(k, e)); out[k] = $(k) }
    F(bs, name, steps, out, extra)
  }
  const T2 = (bs: string[], name: string, mkCase: (v: Var) => Case) => { for (const v of BOTH) T(bs, `${name}.${v.variant}`, mkCase(v), {variant: v.variant}) }

  // ======== TB: plain text, lines, the text stream
  T(V("TileBuilder.B1", "TileUpdate.run.B3", "TileBuilder.endLine.B1", "TileUpdate.emit.B13"), "TB.empty", {doc: ""})
  T(V("TileBuilder.addLineStartIfNotCovered.B1", "TileUpdate.emit.B13"), "TB.empty.astralDoc", {doc: ASTRAL}, {variant: "astral"})
  T2(V("TileBuilder.B1", "TileUpdate.run.B3", "TextStream.B1", "TileBuilder.endLine.B1", "TileBuilder.addBreak.B1", "TileUpdate.emit.B10"), "TB.lines",
    v => ({doc: v.d("ab\n\ncd")}))
  T2(V("TileUpdate.emit.B13", "TileBuilder.endLine.B1"), "TB.lastEmpty", v => ({doc: v.d("ab\n")}))
  for (const [variant, doc, exts] of [["CRLF", "ab\r\n\r\ncd", []], ["loneCR", "ab\r\rcd", []], ["U+2028", "ab  cd", []],
    ["U+2028.lineSeparatorLF", "ab  cd\ne", [op("ext.lineSeparator", {sep: "\n"})]], ["cluster", "éb\n\ncd", []],
    ["astralCRLF", ASTRAL + "b\r\n\r\ncd", []]] as const)
    T(V("TileUpdate.emit.B10", "TextStream.next.B1", "TileBuilder.addBreak.B1"), `TB.lineBreaks.${variant}`, {doc, exts: [...exts]}, {variant})
  {
    const doc = "x".repeat(511) + "\u{1F600}" + "y".repeat(600)
    T(V("TextStream.next.B1", "TileUpdate.emit.B10", "TileUpdate.emit.B11", "TileBuilder.addText.B1"), "TB.chunk", {doc}, {variant: "astral"})
    T(V("TileBuilder.ensureMarks.B1", "TileUpdate.emit.B11"), "TB.chunkMark", {doc, decos: [mk(0, doc.length, {class: "m"})]}, {variant: "astral"})
    F(V("TextStream.next.B1", "TextStream.next.B2"), "TS.chunk512",
      [st("v", op("view.mount", {doc})), st("r", op("textStream.run", {view: $("v"), ops: [["next", 512], ["next", 512], ["next", 512]]}))],
      {pieces: $("r")}, {variant: "astral"})
  }
  for (const v of BOTH) {
    // next: a line, part of a line, the break; skip within a piece and past it
    F(V("TextStream.B1", "TextStream.next.B1", "TextStream.next.B2", "TextStream.skip.B1"), `TS.ops.${v.variant}`,
      [st("v", op("view.mount", {doc: v.d("abcdef\nghij\n\nkl")})),
       st("r", op("textStream.run", {view: $("v"), ops: v.variant == "ascii"
         ? [["next", 3], ["next", 10], ["next", 5], ["next", 5], ["skip", 2], ["next", 10]]
         : [["next", 1], ["next", 5], ["next", 5], ["next", 4], ["next", 4], ["next", 9], ["skip", 4], ["next", 10], ["next", 10], ["next", 10]]}))],
      {pieces: $("r")}, {variant: v.variant})
  }
  F(V("TextStream.skip.B1", "TextStream.next.B1"), "TS.skipAcrossLines",
    [st("v", op("view.mount", {doc: "ab\r\ncd\ref" + ASTRAL + "g"})), st("r", op("textStream.run", {view: $("v"), ops: [["next", 1], ["skip", 4], ["next", 9], ["skip", 2], ["next", 2], ["next", 3]]}))],
    {pieces: $("r")}, {variant: "astral"})
  F(V("TextStream.next.B3"), "TS.runOut",
    [st("v", op("view.mount", {doc: ASTRAL + "c\nd"})), st("r", op("textStream.run", {view: $("v"), ops: [["next", 9], ["next", 9], ["next", 9], ["next", 9]]}))],
    {pieces: $("r")}, {variant: "astral"})

  // ======== M: marks
  T2(V("TileBuilder.ensureMarks.B2"), "M.nest", v => ({doc: v.d("abcdef"), exts: [decos([mk(v.p(2), v.p(6), {class: "b"})]), decos([mk(v.p(0), v.p(4), {class: "a"})])]}))
  T2(V("TileBuilder.ensureMarks.B2"), "M.adjacentEqual", v => ({doc: v.d("aaabbb"), pre: [st("m", op("deco.mark", {spec: {tagName: "em"}}))],
    decos: [dr($("m"), v.p(0), v.p(3)), dr($("m"), v.p(3), v.p(6))]}))
  T2(V("TileBuilder.ensureMarks.B2", "TileBuilder.ensureMarks.B1"), "M.adjacentEqualDistinct", v => ({doc: v.d("aaabbb"), decos: [mk(v.p(0), v.p(3), {tagName: "em"}), mk(v.p(3), v.p(6), {tagName: "em"})]}))
  T2(V("TileBuilder.ensureMarks.B2"), "M.split", v => ({doc: v.d("abc"), exts: [decos([mk(v.p(1), v.p(3), {class: "b"})]), decos([mk(v.p(0), v.p(2), {class: "a"})])]}))
  T2(V("TileBuilder.ensureMarks.B2"), "M.acrossLine", v => ({doc: v.d("one\ntwo"), decos: [mk(v.p(1), v.p(6), {class: "a"})]}))
  T2(V("TileBuilder.ensureMarks.B2", "TileBuilder.ensureMarks.B1"), "M.sameSetNest", v => ({doc: v.d("abcdef"), decos: [mk(v.p(0), v.p(6), {class: "o"}), mk(v.p(2), v.p(4), {class: "i"})]}))
  T2(V("TileBuilder.addInlineWidget.B1", "TileBuilder.ensureMarks.B1"), "M.widgetInside", v => ({doc: v.d("abcd"), decos: [mk(v.p(0), v.p(4), {class: "a"}), wd(v.p(2), wg("X"))]}))
  T2(V("TileUpdate.emit.B7"), "M.widgetEnds", v => ({doc: v.d("abcd"), decos: [mk(v.p(1), v.p(3), {class: "a"}), wd(v.p(1), wg("S0"), -1), wd(v.p(1), wg("S1"), 1),
    wd(v.p(3), wg("E0"), -1), wd(v.p(3), wg("E1"), 1)]}))
  T2(V("TileUpdate.emit.B7"), "M.widgetEndsInclusive", v => ({doc: v.d("abcd"), decos: [mk(v.p(1), v.p(3), {class: "a", inclusive: true}), wd(v.p(1), wg("S0"), -1),
    wd(v.p(1), wg("S1"), 1), wd(v.p(3), wg("E0"), -1), wd(v.p(3), wg("E1"), 1)]}))
  T2(V("TileBuilder.ensureMarks.B2"), "M.outer", v => ({doc: v.d("abcde"), decos: [mk(v.p(1), v.p(2), {class: "a"}), mk(v.p(3), v.p(4), {class: "a"})],
    exts: [op("ext.outerDecorations", {ranges: [mk(v.p(1), v.p(4), {tagName: "strong"})]}), op("ext.outerDecorations", {ranges: [mk(v.p(0), v.p(5), {tagName: "var"})]})]}))

  // ======== W: inline widgets and replacements
  T2(V("TileUpdate.emit.B7", "widgetFlags.B2"), "W.sides", v => ({doc: v.d("abc"), decos: [wd(v.p(1), wg("m1"), -1), wd(v.p(1), wg("z0"), 0), wd(v.p(1), wg("p1"), 1)]}))
  T2(V("TileUpdate.emit.B7", "widgetFlags.B2"), "W.sidesConsumer", v => ({doc: v.d("abc"), decos: [wd(v.p(1), wg("m10000"), -10000), wd(v.p(1), wg("p10000"), 10000),
    wd(v.p(1), wg("p20000"), 20000), wd(v.p(1), wg("p2"), 2), wd(v.p(1), wg("m1"), -1), wd(v.p(2), wg("z0"), 0)]}))
  for (const [k, spec] of [["nonInc", {}], ["inc", {inclusive: true}], ["incStart", {inclusiveStart: true}], ["incEnd", {inclusiveEnd: true}]] as const)
    T2(V("widgetFlags.B1", "TileUpdate.emit.B5"), `W.replaceFlags.${k}`, v => ({doc: v.d("abcd"), decos: [rp(v.p(1), v.p(2), {widget: wg("R"), ...spec})]}))
  T2(V("TileUpdate.emit.B5", "NullWidget.B1"), "W.replaceFlags.noWidget", v => ({doc: v.d("abcd"), decos: [rp(v.p(1), v.p(2))]}))
  T2(V("widgetFlags.B1"), "W.replaceFlags.empty", v => ({doc: v.d("abcd"), decos: [rp(v.p(2), v.p(2), {widget: wg("R"), inclusive: true})]}))
  T2(V("TileUpdate.emit.B7", "TileUpdate.emit.B9"), "W.replaceLines", v => ({doc: v.d("ab\ncd\nef"), decos: [rp(v.p(1), v.p(7), {widget: wg("R")})]}))
  T(V("TileUpdate.emit.B9", "TileUpdate.emit.B13"), "W.replaceWholeDoc.ascii", {doc: "ab\ncd", decos: [rp(0, 5)]}, {variant: "ascii"})
  T(V("TileUpdate.emit.B9", "TileUpdate.emit.B13"), "W.replaceWholeDoc.astral", {doc: ASTRAL + "b\ncd", decos: [rp(0, 6)]}, {variant: "astral"})
  T2(V("TileUpdate.emit.B9", "TileUpdate.emit.B7"), "W.overlap", v => ({doc: v.d("foo\nbar\nbaz\nbug"), decos: [rp(v.p(1), v.p(6)), rp(v.p(6), v.p(9)), rp(v.p(8), v.p(14))]}))
  T2(V("TileUpdate.emit.B7", "TileUpdate.emit.B9"), "W.shadow", v => ({doc: v.d("one\ntwo\nthree\nfour"), decos: [rp(v.p(5), v.p(12), {widget: wg("IN")}), rp(v.p(1), v.p(17), {widget: wg("OUT")})]}))
  T(V("TileUpdate.emit.B9"), "W.replaceInsideAstral", {doc: "a" + ASTRAL + ASTRAL + "b", decos: [rp(1, 5, {widget: wg("R")})]}, {variant: "astral"})

  // ======== K: block widgets and block replacements
  T2(V("TileBuilder.addBreak.B1", "widgetFlags.B3", "TileBuilder.blockPosCovered.B1"), "K.sides", v => ({doc: v.d("foo\nbar"), decos: [bw(v.p(0), bwg("A"), -1), bw(v.p(3), bwg("B"), 1),
    bw(v.p(3), bwg("C"), 2), bw(v.p(4), bwg("D"), -2), bw(v.p(4), bwg("E"), -1), bw(v.p(7), bwg("F"), 1)]}))
  T(V("TileBuilder.addLineStartIfNotCovered.B1", "TileBuilder.blockPosCovered.B1"), "K.afterAt0.ascii", {doc: "foo", decos: [bw(0, bwg("A"), 1)]}, {variant: "ascii"})
  T(V("TileBuilder.addLineStartIfNotCovered.B1", "TileBuilder.blockPosCovered.B1"), "K.afterAt0.astral", {doc: ASTRAL + "o", decos: [bw(0, bwg("A"), 1)]}, {variant: "astral"})
  T(V("TileBuilder.addLineStartIfNotCovered.B1", "TileBuilder.blockPosCovered.B1"), "K.beforeAtEnd.ascii", {doc: "foo", decos: [bw(3, bwg("A"), -1)]}, {variant: "ascii"})
  T(V("TileBuilder.addLineStartIfNotCovered.B1", "TileBuilder.blockPosCovered.B1"), "K.beforeAtEnd.astral", {doc: "f" + ASTRAL, decos: [bw(3, bwg("A"), -1)]}, {variant: "astral"})
  T2(V("TileBuilder.addBlockWidget.B1"), "K.midLineAfter", v => ({doc: v.d("hello"), decos: [bw(v.p(2), bwg("X"), 1)]}))
  T2(V("TileBuilder.addBlockWidget.B1"), "K.midLineBefore", v => ({doc: v.d("hello"), decos: [bw(v.p(2), bwg("X"), -1)]}))
  T(V("TileBuilder.addLineStartIfNotCovered.B1"), "K.emptyDocAfter", {doc: "", decos: [bw(0, bwg("A"), 1)]})
  T(V("TileBuilder.addLineStartIfNotCovered.B1", "TileBuilder.blockPosCovered.B1"), "K.emptyDocBefore", {doc: "", decos: [bw(0, bwg("A"), -1)]})
  T2(V("widgetFlags.B3", "TileUpdate.emit.B9"), "K.range", v => ({doc: v.d("one\ntwo\nthr\nfou"), decos: [rp(v.p(4), v.p(11), {widget: bwg("A"), block: true})]}))
  T2(V("TileUpdate.emit.B5", "NullWidget.B1"), "K.rangeNoWidget", v => ({doc: v.d("one\ntwo\nthr"), decos: [rp(v.p(4), v.p(7), {block: true})]}))
  T2(V("TileBuilder.addLineStartIfNotCovered.B1", "widgetFlags.B3", "TileBuilder.blockPosCovered.B1", "TileUpdate.emit.B6"), "K.rangeNonInc", v => ({doc: v.d("1\n23\n4"),
    decos: [rp(v.p(0), v.p(1), {widget: bwg("X"), block: true, inclusive: false}), rp(v.p(2), v.p(4), {widget: bwg("Y"), block: true, inclusive: false}),
      rp(v.p(5), v.p(6), {widget: bwg("Z"), block: true, inclusive: false})]}))
  T2(V("TileBuilder.addBlockWidget.B1"), "K.rangeMidLine", v => ({doc: v.d("hello"), decos: [rp(v.p(2), v.p(3), {widget: bwg("X"), block: true})]}))
  T2(V("TileBuilder.blockPosCovered.B1"), "K.rangeEmptyLine", v => ({doc: v.d("one\n\ntwo"), decos: [rp(v.p(4), v.p(4), {widget: bwg("A"), block: true})]}))
  T2(V("TileBuilder.blockPosCovered.B1", "TileUpdate.emit.B6"), "K.inlineOrderAfter", v => ({doc: v.d("xy"), decos: [wd(v.p(1), wg("A"), 1),
    bw(v.p(1), bwg("B"), 2, {inlineOrder: true}), wd(v.p(1), wg("C"), 3)]}))
  T2(V("TileBuilder.blockPosCovered.B1"), "K.inlineOrderBefore", v => ({doc: v.d("xy"), decos: [wd(v.p(1), wg("A"), -3),
    bw(v.p(1), bwg("B"), -2, {inlineOrder: true}), wd(v.p(1), wg("C"), -2)]}))
  T2(V("TileBuilder.blockPosCovered.B1", "TileUpdate.emit.B7"), "K.coverInline", v => ({doc: v.d("1\n2\n3"), decos: [rp(v.p(2), v.p(3), {widget: bwg("X"), block: true}),
    wd(v.p(2), wg("I1"), -1), wd(v.p(3), wg("I2"), 1), bw(v.p(2), bwg("B1"), -1), bw(v.p(3), bwg("B2"), 1)]}))

  // ======== L: line decorations
  T2(V("TileBuilder.ensureLine.B1", "TileUpdate.emit.B1", "addLineDeco.B2"), "L.midLine", v => ({doc: v.d("abc\ndef\nghi"),
    decos: [ln(v.p(0), {class: "a"}), ln(v.p(0), {class: "b"}), ln(v.p(1), {class: "c"}), ln(v.p(8), {class: "d"})]}))
  T2(V("TileUpdate.emit.B13", "TileUpdate.emit.B1"), "L.emptyLastLine", v => ({doc: v.d("ab\n"), decos: [ln(v.p(3), {class: "z"})]}))
  T2(V("addLineDeco.B1"), "L.emptyAttrs", v => ({doc: v.d("ab"), decos: [ln(v.p(0), {})]}))
  T2(V("addLineDeco.B3", "addLineDeco.B2"), "L.attrsThenClass", v => ({doc: v.d("ab"), decos: [ln(v.p(0), {class: "x", attributes: {class: "y", style: "color: red"}})]}))
  T2(V("addLineDeco.B3"), "L.attrsOnly", v => ({doc: v.d("ab"), decos: [ln(v.p(0), {attributes: {title: "t", class: "y"}}), ln(v.p(0), {attributes: {title: "u", style: "top: 0"}})]}))
  T2(V("TileUpdate.emit.B8"), "L.blockBeforeInlineOrder", v => ({doc: v.d("ab\ncd"), decos: [ln(v.p(3), {class: "x"}), bw(v.p(3), bwg("B"), -2, {inlineOrder: true})]}))
  T2(V("TileUpdate.emit.B8"), "L.blockBefore", v => ({doc: v.d("ab\ncd"), decos: [ln(v.p(3), {class: "x"}), bw(v.p(3), bwg("B"), -1)]}))
  T2(V("TileUpdate.emit.B6", "TileBuilder.addLineStartIfNotCovered.B1"), "L.blockAfterAtLineStart", v => ({doc: v.d("ab\ncd"), decos: [ln(v.p(3), {class: "x"}), bw(v.p(3), bwg("B"), 1)]}))
  T2(V("TileUpdate.emit.B8"), "L.inlineWidgetFirst", v => ({doc: v.d("ab\ncd"), decos: [ln(v.p(3), {class: "x"}), wd(v.p(3), wg("I"), -1)]}))
  T2(V("TileUpdate.emit.B8"), "L.replacedLine", v => ({doc: v.d("1\n234\n5"), decos: [rp(v.p(2), v.p(5), {widget: bwg("X"), block: true}), ln(v.p(2), {class: "line"})]}))
  T2(V("TileUpdate.emit.B8"), "L.inlineReplaceAcrossStart", v => ({doc: v.d("ab\ncd"), decos: [rp(v.p(1), v.p(4), {widget: wg("R")}), ln(v.p(3), {class: "x"})]}))
  // lineBaseAttrs: lines without line attributes share one attrs object; a line decoration's line has its own
  for (const v of BOTH)
    F(V("lineBaseAttrs.B1", "TileBuilder.addLineStart.B1"), `L.baseAttrsShared.${v.variant}`,
      [st("f", op("decoField.make", {init: [ln(v.p(3), {class: "x"})]})), st("v", op("view.mount", {doc: v.d("ab\ncd\nef"), extensions: [op("decoField.ext", {of: $("f")})]})), adv(),
       st("a0", op("view.lineTileAttrs", {view: $("v"), index: v.variant == "ascii" ? 0 : 1})), st("a2", op("view.lineTileAttrs", {view: $("v"), index: v.variant == "ascii" ? 2 : 3})),
       st("a1", op("view.lineTileAttrs", {view: $("v"), index: v.variant == "ascii" ? 1 : 2})),
       st("plainShared", op("same", {a: $("a0"), b: $("a2")})), st("decoratedShared", op("same", {a: $("a0"), b: $("a1")}))],
      {plain: $("a0"), decorated: $("a1"), plainShared: $("plainShared"), decoratedShared: $("decoratedShared")}, {variant: v.variant})

  // ======== T: decorations from functions (plugins)
  F(V("TileUpdate.emit.B2"), "T.pluginBlock", [L(), st("v", op("view.mount", {doc: "abc", extensions: [op("ext.pluginDecorations", {ranges: [rp(1, 2, {widget: bwg("oh"), block: true})]})]}))], {v: $("v")})
  F(V("TileUpdate.emit.B2"), "T.pluginBlockWidget", [L(), st("r", cap(op("view.mount", {doc: "abc", extensions: [op("ext.pluginDecorations", {ranges: [bw(0, bwg("oh"))]})]})))], {r: $("r")})
  F(V("TileUpdate.emit.B2"), "T.functionFacetBlock", [L(), st("r", cap(op("view.mount", {doc: "abc", extensions: [op("ext.decorationsFn", {ranges: [bw(0, bwg("oh"))]})]})))], {r: $("r")})
  F(V("TileUpdate.emit.B2"), "T.outerStaticBesideFunction", [L(), st("r", cap(op("view.mount", {doc: "abc", extensions: [op("ext.outerDecorations", {ranges: [bw(0, bwg("oh"))]}),
    op("ext.outerDecorations", {ranges: [], fn: true})]})))], {r: $("r")})
  T(V("TileUpdate.emit.B2"), "T.outerStaticAlone", {doc: "abc", noField: true, exts: [op("ext.outerDecorations", {ranges: [bw(0, bwg("ok"))]})]})
  for (const v of BOTH) {
    const doc = Array.from({length: 3000}, (_, i) => (v.variant == "ascii" ? "line " : ASTRAL + " ") + i).join("\n"), far = doc.length - 3
    F(V("TileUpdate.emit.B2"), `T.pluginBlockOutsideViewport.${v.variant}`,
      [L(), st("v", op("view.mount", {doc: lines(3000, v.variant == "ascii" ? "line " : ASTRAL + " "), extensions: [ext("editorAttributes", {style: "height: 300px"}),
        op("ext.pluginDecorations", {ranges: [bw(far, bwg("far"))]})]})), adv(), st("mounted", op("view.viewport", {view: $("v")})),
       st("scroll", cap(op("view.scrollTo", {view: $("v"), top: 10000000})))], {mounted: $("mounted"), scroll: $("scroll")}, {variant: v.variant})
  }
  for (const v of BOTH)
    F(V("TileUpdate.emit.B3"), `T.pluginCrossLine.${v.variant}`, [L(), st("v", op("view.mount", {doc: v.d("one\ntwo"), extensions: [op("ext.pluginDecorations", {ranges: [rp(v.p(2), v.p(5), {widget: wg("ay")})]})]}))], {v: $("v")}, {variant: v.variant})
  for (const v of BOTH)
    F(V("TileUpdate.emit.B3"), `T.functionFacetLineBreakNoWidget.${v.variant}`, [L(), st("r", cap(op("view.mount", {doc: v.d("ab\ncd"), extensions: [op("ext.decorationsFn", {ranges: [rp(v.p(1), v.p(4))]})]})))], {r: $("r")}, {variant: v.variant})
  T2(V("TileUpdate.emit.B3"), "T.pluginReplaceToLineEnd", v => ({doc: v.d("one\ntwo"), noField: true, exts: [op("ext.pluginDecorations", {ranges: [rp(v.p(2), v.p(3), {widget: wg("ay")})]})]}))
  T2(V("TileUpdate.emit.B3"), "T.pluginReplaceInsideLine", v => ({doc: v.d("one\ntwo"), noField: true, exts: [op("ext.pluginDecorations", {ranges: [rp(v.p(5), v.p(7), {widget: wg("ay")}),
    wd(v.p(1), wg("pw"), 1)]})]}))

  // ======== U: updates
  T2(V("TileBuilder.addLine.B1", "TileUpdate.preserve.B7", "TileUpdate.preserve.B10", "TileUpdate.run.B1", "TileUpdate.preserve.B11"), "U.editLine",
    v => ({doc: v.d("ab\ncd\nef"), decos: [ln(v.p(3), {class: "x"})], updates: [["edit", [dispatch({changes: {from: v.p(4), insert: "Z"}})]]]}))
  T2(V("TileUpdate.preserve.B3", "TileUpdate.preserve.B5"), "U.preserveWidgets", v => ({doc: v.d("ab\ncd"), decos: [wd(v.p(1), wg("P")), rp(v.p(4), v.p(5), {widget: wg("R")})],
    updates: [["editLine2", [dispatch({changes: {from: v.p(3), insert: "Z"}})]], ["editLine1", [dispatch({changes: {from: v.p(0), insert: "Y"}})]]]}))
  T2(V("TileBuilder.continueWidget.B1", "TileUpdate.preserve.B2", "TileUpdate.emit.B4", "TileUpdate.emit.B12"), "U.changeInsideReplace",
    v => ({doc: v.d("1234567890"), decos: [rp(v.p(1), v.p(9), {widget: wg("R")})], updates: [["edit", [dispatch({changes: {from: v.p(4), to: v.p(6), insert: "n"}})]]]}))
  T2(V("TileBuilder.continueWidget.B1", "TileUpdate.preserve.B2", "TileUpdate.emit.B12"), "K.changeInsideBlockRange",
    v => ({doc: v.d("one\ntwo\nthr\nfou"), decos: [rp(v.p(4), v.p(11), {widget: bwg("A"), block: true})], updates: [["edit", [dispatch({changes: {from: v.p(6), insert: "ZZ"}})]]]}))
  {
    const ws = (v: Var) => [st("d2", wd(v.p(2), wg("W2"))), st("d20", wd(v.p(20), wg("W20"))), st("d38", wd(v.p(38), wg("W38")))]
    T2(V("TileUpdate.forward.B2", "TileCache.findWidget.B2"), "U.forwardFar", v => ({doc: v.d("x".repeat(40)), pre: ws(v), decos: [$("d2"), $("d20"), $("d38")],
      updates: [["mark", [setDecos([$("d2"), $("d20"), $("d38"), mk(v.p(0), v.p(40), {class: "m"})])]]]}))
    T2(V("TileUpdate.forward.B1", "TileUpdate.constructor.B2", "TileCache.findWidget.B4"), "U.forwardNear", v => ({doc: v.d("x".repeat(40)), pre: ws(v), decos: [$("d2"), $("d20"), $("d38")],
      updates: [["mark", [setDecos([$("d2"), $("d20"), $("d38"), mk(v.p(16), v.p(25), {class: "m"})])]]]}))
    T2(V("TileUpdate.forward.B1"), "U.forwardTen", v => ({doc: v.d("x".repeat(40)), pre: ws(v), decos: [$("d2"), $("d20"), $("d38")],
      updates: [["mark10", [setDecos([$("d2"), $("d20"), $("d38"), mk(v.p(15), v.p(25), {class: "m"})])]], ["mark11", [setDecos([$("d2"), $("d20"), $("d38"), mk(v.p(15), v.p(26), {class: "n"})])]]]}))
  }
  T2(V("TileCache.add.B1", "TileCache.findWidget.B2", "TileUpdate.constructor.B2"), "U.cacheEvict", v => ({doc: v.d("0123456789"),
    pre: [1, 2, 3, 4, 5, 6, 7, 8].map(i => st("d" + i, wd(v.p(i), wg("W" + i, {accepts: true})))), decos: [1, 2, 3, 4, 5, 6, 7, 8].map(i => $("d" + i)),
    updates: [["mark", [setDecos([...[1, 2, 3, 4, 5, 6, 7, 8].map(i => $("d" + i)), mk(v.p(0), v.p(10), {class: "m"})])]]]}))
  T2(V("TileCache.findWidget.B2", "TileCache.findWidget.B5"), "U.findPassOrder", v => ({doc: v.d("abcdef"),
    decos: [wd(v.p(1), wg("A", {key: "a", accepts: true})), wd(v.p(3), wg("B", {key: "b", accepts: true}))],
    updates: [["swap", [setDecos([wd(v.p(1), wg("B2", {key: "b", accepts: true}))])]]]}))
  T2(V("TileCache.findWidget.B2", "TileCache.findWidget.B5"), "U.findPassOrder2", v => ({doc: v.d("abcdef"),
    decos: [wd(v.p(1), wg("A", {key: "a", accepts: true})), wd(v.p(3), wg("B", {key: "b", accepts: true}))],
    updates: [["swap", [setDecos([wd(v.p(3), wg("B2", {key: "b", accepts: true}), 1)])]]]}))
  T2(V("TileCache.findWidget.B2"), "U.updateDOMAll", v => ({doc: v.d("abcdef"),
    decos: [wd(v.p(1), wg("A", {key: "a"})), wd(v.p(3), wg("B", {key: "b"})), wd(v.p(5), wg("C", {key: "c"}))],
    updates: [["swap", [setDecos([wd(v.p(3), wg("N", {key: "n"}))])]]]}))
  T2(V("TileCache.findWidget.B2"), "U.updateDOMOtherClass", v => ({doc: v.d("abcdef"),
    decos: [wd(v.p(1), wg("A", {key: "a", accepts: true}))],
    updates: [["swap", [setDecos([wd(v.p(1), op("widget.make", {log: $("log"), cls: "other", name: "O", key: "o", accepts: true}))])]]]}))
  T2(V("TileCache.findWidget.B5"), "U.widgetReshape", v => ({doc: v.d("abcdef"), pre: [st("wS", wg("S"))], decos: [rp(v.p(1), v.p(3), {widget: $("wS")})],
    updates: [["longer", [setDecos([rp(v.p(1), v.p(4), {widget: $("wS")})])]], ["inclusive", [setDecos([rp(v.p(1), v.p(4), {widget: $("wS"), inclusive: true})])]]]}))
  T2(V("TileUpdate.run.B2", "TileUpdate.preserve.B3"), "U.insertAtWidget", v => ({doc: v.d("abc"), decos: [wd(v.p(2), wg("W"))], updates: [["insert", [dispatch({changes: {from: v.p(2), insert: "Q"}})]]]}))
  T(V("TileUpdate.run.B2"), "U.widgetAtDocEnd.ascii", {doc: "abc", decos: [wd(3, wg("E"), 1)], updates: [["insert", [dispatch({changes: {from: 0, insert: "Q"}})]]]}, {variant: "ascii"})
  T(V("TileUpdate.run.B2"), "U.widgetAtDocEnd.astral", {doc: ASTRAL + "c", decos: [wd(3, wg("E"), 1)], updates: [["insert", [dispatch({changes: {from: 0, insert: ASTRAL}})]]]}, {variant: "astral"})
  T2(V("TileBuilder.addText.B1", "TileUpdate.preserve.B1", "TileUpdate.preserve.B10", "TileBuilder.ensureMarks.B1"), "U.markKept", v => ({doc: v.d("abcdef"), decos: [mk(v.p(0), v.p(6), {class: "a"})],
    updates: [["insert", [dispatch({changes: {from: v.p(3), insert: "Z"}})]], ["delete", [dispatch({changes: {from: v.p(2), to: v.p(5)}})]]]}))
  T2(V("TileBuilder.addMark.B1", "TileUpdate.preserve.B8"), "U.markPreserved", v => ({doc: v.d("abcdef"), decos: [mk(v.p(0), v.p(2), {class: "a"}), mk(v.p(4), v.p(6), {class: "b"})],
    updates: [["edit", [dispatch({changes: {from: v.p(3), insert: "Z"}})]]]}))
  T2(V("TileUpdate.preserve.B11", "TileUpdate.preserve.B10"), "U.markLines", v => ({doc: v.d("ab\ncd"), decos: [mk(v.p(0), v.p(5), {class: "a"})],
    updates: [["edit", [dispatch({changes: {from: v.p(4), insert: "Z"}})]]]}))
  T2(V("getMarks.B1", "TileUpdate.preserve.B1", "TileUpdate.preserve.B11"), "U.nestedMarkEdit", v => ({doc: v.d("abcdef"), decos: [mk(v.p(0), v.p(6), {class: "o"}), mk(v.p(2), v.p(4), {class: "i"})],
    updates: [["edit", [dispatch({changes: {from: v.p(3), insert: "Z"}})]], ["editAfter", [dispatch({changes: {from: v.p(6), insert: "Y"}})]]]}))
  T2(V("TileUpdate.preserve.B6"), "U.textKept", v => ({doc: v.d("ab\ncdef"), decos: [wd(v.p(5), wg("P"))],
    updates: [["edit", [dispatch({changes: {from: v.p(6), insert: "Z"}})]]]}))
  T2(V("TileUpdate.preserve.B9"), "U.wrapper", v => ({doc: v.d("a\nb\nc"), noField: true, exts: [ext("blockWrappers", wset([wrap("section", v.p(0), v.p(5))]))],
    updates: [["edit", [dispatch({changes: {from: v.p(2), insert: "?"}})]]]}))
  {
    const bb = (v: Var) => [st("dB", bw(v.p(4), bwg("B"), -1)), st("dA", bw(v.p(3), bwg("A"), 1))]
    T2(V("TileCache.findWidget.B5", "TileUpdate.preserve.B4"), "U.blockBreakAfter", v => ({doc: v.d("foo\nbar"), pre: bb(v), decos: [$("dB"), $("dA")],
      updates: [["mark", [setDecos([$("dB"), $("dA"), mk(v.p(0), v.p(7), {class: "m"})])]]]}))
    T2(V("TileUpdate.preserve.B4"), "U.blockPreserved", v => ({doc: v.d("foo\nbar"), pre: bb(v), decos: [$("dB"), $("dA")],
      updates: [["edit", [dispatch({changes: {from: v.p(6), insert: "Z"}})]]]}))
  }
  T2(V("TileBuilder.addLineStart.B1", "TileUpdate.preserve.B10"), "U.lineAttrsEntered", v => ({doc: v.d("ab\ncd"), decos: [ln(v.p(3), {class: "x"})],
    updates: [["edit", [dispatch({changes: {from: v.p(4), insert: "Z"}})]]]}))
  T2(V("TileUpdate.preserve.B5"), "U.preserveAfterBlock", v => ({doc: v.d("hello"), decos: [bw(v.p(2), bwg("X"), 1), wd(v.p(4), wg("P"))],
    updates: [["edit", [dispatch({changes: {from: v.p(1), to: v.p(2), insert: "E"}})]]]}))
  T2(V("TileUpdate.preserve.B5"), "U.preserveAfterChangeAtWidget", v => ({doc: v.d("hello\nab"), decos: [bw(v.p(2), bwg("X"), 1), wd(v.p(2), wg("Q"), 1), wd(v.p(4), wg("P"))],
    updates: [["insert", [dispatch({changes: {from: v.p(2), insert: "Z"}})]], ["replace", [dispatch({changes: {from: v.p(1), to: v.p(3), insert: "E"}})]]]}))
  T2(V("NullWidget.B1", "TileCache.findWidget.B4"), "U.nullWidgetRedraw", v => ({doc: v.d("abcdef"), pre: [st("dR", rp(v.p(1), v.p(3)))], decos: [$("dR")],
    updates: [["mark", [setDecos([$("dR"), mk(v.p(0), v.p(6), {class: "m"})])]]]}))

  // ======== R: block wrappers
  const W2 = (bs: string[], name: string, mkC: (v: Var) => {doc: string, sets: any[][], exts?: any[]}) =>
    T2(bs, name, v => { const c = mkC(v); return {doc: c.doc, noField: true, exts: [...c.sets.map(s => ext("blockWrappers", wset(s))), ...(c.exts ?? [])]} })
  W2(V("TileBuilder.getBlockPos.B2"), "R.adjacentEqual", v => ({doc: v.d("a\nb\nc"), sets: [[wrap("section", v.p(0), v.p(2)), wrap("section", v.p(2), v.p(4))]]}))
  W2(V("TileBuilder.getBlockPos.B2"), "R.adjacentPoints", v => ({doc: v.d("a\nb\nc"), sets: [[wrap("section", v.p(0), v.p(0)), wrap("section", v.p(2), v.p(2))]]}))
  W2(V("TileBuilder.updateBlockWrappers.B4"), "R.sameRangeTwice", v => ({doc: v.d("a\nb"), sets: [[wrap("section", v.p(0), v.p(0)), wrap("section", v.p(0), v.p(0))]]}))
  W2(V("TileBuilder.getBlockPos.B2"), "R.blockWidget", v => ({doc: v.d("a\nb"), sets: [[wrap("section", v.p(2), v.p(2))]], exts: [decos([bw(v.p(2), bwg("B"), -1)])]}))
  W2(V("TileBuilder.getBlockPos.B1"), "R.blockWidgetAfter", v => ({doc: v.d("a\nb"), sets: [[wrap("section", v.p(0), v.p(0))]], exts: [decos([bw(v.p(1), bwg("B"), 1)])]}))
  W2(V("TileBuilder.updateBlockWrappers.B3"), "R.endsMidLine", v => ({doc: v.d("ab\ncd"), sets: [[wrap("section", v.p(0), v.p(1))]]}))
  W2(V("TileBuilder.updateBlockWrappers.B3"), "R.noBlockStart", v => ({doc: v.d("ab\ncd"), sets: [[wrap("section", v.p(1), v.p(2))]]}))
  W2(V("TileBuilder.updateBlockWrappers.B2"), "R.toEqualsPos", v => ({doc: v.d("a\nb\nc"), sets: [[wrap("section", v.p(0), v.p(2))]]}))
  W2(V("TileBuilder.getBlockPos.B1"), "R.continue", v => ({doc: v.d("a\nb\nc"), sets: [[wrap("section", v.p(0), v.p(4), {attributes: {class: "w"}})]]}))
  W2(V("TileBuilder.getBlockPos.B1", "TileBuilder.updateBlockWrappers.B4"), "R.eqOtherRank", v => ({doc: v.d("a\nb\nc"),
    sets: [[wrap("section", v.p(0), v.p(2), {rank: 10}), wrap("section", v.p(0), v.p(4), {rank: 90})]]}))
  W2(V("TileBuilder.updateBlockWrappers.B4"), "R.twoSets", v => ({doc: v.d("ab\ncd\nef"), sets: [[wrap("section", v.p(0), v.p(8))], [wrap("nav", v.p(3), v.p(5), {rank: 0})]]}))
  W2(V("TileBuilder.updateBlockWrappers.B4"), "R.twoSetsRank100", v => ({doc: v.d("ab\ncd\nef"), sets: [[wrap("section", v.p(0), v.p(8), {rank: 100})], [wrap("nav", v.p(3), v.p(5), {rank: 0})]]}))
  // a wrapper starting under the gap above the viewport (render-q14): drawn by a scroll, and set by a dispatch after it
  for (const v of BOTH) {
    const text = v.variant == "ascii" ? "line " : ASTRAL + " "
    const doc = Array.from({length: 3000}, (_, i) => text + i).join("\n"), at100 = doc.indexOf("\n" + text + "100\n") + 1
    F(V("TileBuilder.addBlockWidget.B2", "TileBuilder.getBlockPos.B2"), `R.underGap.scroll.${v.variant}`,
      [st("v", op("view.mount", {doc: lines(3000, text), extensions: [ext("editorAttributes", {style: "height: 300px"}),
        ext("blockWrappers", wset([wrap("section", at100, doc.length, {attributes: {class: "w"}})]))]})), adv(),
       op("view.scrollTo", {view: $("v"), top: 30000}), adv(), st("vp", op("view.viewport", {view: $("v")})), st("scrolled", tiles())],
      {viewport: $("vp"), scrolled: $("scrolled")}, {variant: v.variant})
    F(V("TileBuilder.addBlockWidget.B2", "TileBuilder.getBlockPos.B2"), `R.underGap.dispatch.${v.variant}`,
      [st("f", op("wrapperField.make", {init: wset([])})),
       st("v", op("view.mount", {doc: lines(3000, text), extensions: [ext("editorAttributes", {style: "height: 300px"}), op("wrapperField.ext", {of: $("f")})]})), adv(),
       op("view.scrollTo", {view: $("v"), top: 30000}), adv(), st("vp", op("view.viewport", {view: $("v")})),
       st("from", op("num.add", {a: op("item", {of: $("vp"), index: 0}), b: -4})),
       dispatch(rec({effects: op("wrapperField.set", {of: $("f"), set: wset([wrap("section", $("from"), doc.length, {attributes: {class: "w"}})])})})), adv(),
       st("dispatched", op("view.wrappers", {view: $("v"), tag: "section"})),
       op("view.scrollTo", {view: $("v"), top: 0}), adv(), op("view.scrollTo", {view: $("v"), top: 30000}), adv(),
       st("vp2", op("view.viewport", {view: $("v")})), st("rescrolled", op("view.wrappers", {view: $("v"), tag: "section"}))],
      {viewport: $("vp"), dispatched: $("dispatched"), viewportAgain: $("vp2"), rescrolled: $("rescrolled")}, {variant: v.variant})
  }

  // ======== gaps: BlockGapWidget
  for (const v of BOTH) {
    const text = v.variant == "ascii" ? "line " : ASTRAL + " "
    F(V("BlockGapWidget.B1", "BlockGapWidget.B2", "DocView.computeBlockGapDeco.B2", "BlockGapWidget.B4"), `U.gaps.${v.variant}`,
      [st("v", op("view.mount", {doc: lines(3000, text), extensions: [ext("editorAttributes", {style: "height: 300px"})]})), adv(),
       st("top", tiles()), st("g", op("item", {of: op("view.widgets", {view: $("v")}), index: 0})), st("fields", op("widget.fields", {of: $("g")})),
       st("h", op("item", {of: $("fields"), index: "estimatedHeight"})),
       st("eqSame", op("widget.compare", {a: $("g"), b: op("widget.newLike", {of: $("g"), arg: $("h")})})),
       st("eqOther", op("widget.compare", {a: $("g"), b: op("widget.newLike", {of: $("g"), arg: op("num.add", {a: $("h"), b: 1})})})),
       st("editable", op("view.widgetEditable", {view: $("v"), selector: ".cm-gap"})),
       st("_snap", op("view.tileSnapshot", {view: $("v")})),
       op("view.scrollTo", {view: $("v"), top: 20000}), adv(), st("scrolled", tiles()), st("kept", op("view.tilesKept", {view: $("v"), since: $("_snap")})),
       st("heights", op("map", {over: op("view.widgets", {view: $("v")}), as: "w", do: op("item", {of: op("widget.fields", {of: $("w")}), index: "estimatedHeight"})}))],
      {top: $("top"), fields: $("fields"), eqSame: $("eqSame"), eqOther: $("eqOther"), contentEditable: $("editable"), scrolled: $("scrolled"), kept: $("kept"), heights: $("heights")},
      {variant: v.variant})
  }

  // ======== NullWidget
  for (const v of BOTH)
    F(V("NullWidget.B1", "NullWidget.B2"), `N.nullWidgets.${v.variant}`,
      [st("v", op("view.mount", {doc: v.d("ab\ncd\nef\ngh"), extensions: [decos([rp(v.p(0), v.p(1)), rp(v.p(3), v.p(5), {block: true}), rp(v.p(7), v.p(8))])]})), adv(),
       st("tiles", tiles()), st("ws", op("view.widgets", {view: $("v")})),
       st("i0", op("item", {of: $("ws"), index: 0})), st("b1", op("item", {of: $("ws"), index: 1})), st("i2", op("item", {of: $("ws"), index: 2})),
       st("inlineShared", op("same", {a: $("i0"), b: $("i2")})), st("fieldsInline", op("widget.fields", {of: $("i0")})), st("fieldsBlock", op("widget.fields", {of: $("b1")})),
       st("eqNewSpan", op("widget.compare", {a: $("i0"), b: op("widget.newLike", {of: $("i0"), arg: "span"})})),
       st("eqBlock", op("widget.compare", {a: $("i0"), b: $("b1")})),
       st("c0", op("view.coordsAtPos", {view: $("v"), pos: v.p(0), side: 1})), st("c1", op("view.coordsAtPos", {view: $("v"), pos: v.p(1), side: -1}))],
      {tiles: $("tiles"), inlineShared: $("inlineShared"), fieldsInline: $("fieldsInline"), fieldsBlock: $("fieldsBlock"), eqNewSpan: $("eqNewSpan"), eqBlock: $("eqBlock"),
       coords0: $("c0"), coords1: $("c1")}, {variant: v.variant})

  // ======== C: the tile cache, driven directly
  F(V("buckets.B1"), "C.buckets", op("tiles.buckets"))
  F(V("TileCache.B1"), "C.fresh", [st("v", op("view.mount", {doc: "abc"})), st("c", op("cache.make", {view: $("v")})), st("s", op("cache.state", {cache: $("c")})),
    st("r", op("cache.reused", {cache: $("c")}))], {state: $("s"), reused: $("r")})
  for (const count of [3, 6, 7, 8, 12, 13]) {
    const fw = (dir: number, as: string) => [st("c" + as, op("cache.make", {view: $("v")})), op("cache.add", {cache: $("c" + as), tiles: op("cache.textTiles", {count})}),
      op("cache.setDir", {cache: $("c" + as), dir}), st("s" + as, op("cache.state", {cache: $("c" + as)})), st("f" + as, op("tile.describe", {of: op("cache.findText", {cache: $("c" + as)})})),
      st("t" + as, op("cache.state", {cache: $("c" + as)}))]
    F(V("TileCache.add.B1", "TileCache.find.B2"), `C.add${count}`, [st("v", op("view.mount", {doc: "abc"})), ...fw(1, "F"), ...fw(-1, "B")],
      {added: $("sF"), findForward: $("fF"), afterForward: $("tF"), findBackward: $("fB"), afterBackward: $("tB")})
  }
  F(V("TileCache.find.B3", "TileCache.find.B1"), "C.findSequence", [st("v", op("view.mount", {doc: "abc"})), st("c", op("cache.make", {view: $("v")})),
    st("ts", op("cache.textTiles", {count: 3})), op("cache.add", {cache: $("c"), tiles: $("ts")}),
    st("a", op("tile.describe", {of: op("cache.findText", {cache: $("c"), notText: "t1"})})), st("b", op("tile.describe", {of: op("cache.findText", {cache: $("c")})})),
    st("d", op("tile.describe", {of: op("cache.findText", {cache: $("c")})})), st("e", op("tile.describe", {of: op("cache.findText", {cache: $("c")})})),
    st("r", op("cache.reused", {cache: $("c")}))], {first: $("a"), second: $("b"), third: $("d"), fourth: $("e"), reused: $("r")})
  F(V("TileCache.find.B3"), "C.findAfterWrap", [st("v", op("view.mount", {doc: "abc"})), st("c", op("cache.make", {view: $("v")})),
    op("cache.add", {cache: $("c"), tiles: op("cache.textTiles", {count: 8})}), st("s0", op("cache.state", {cache: $("c")})),
    st("a", op("tile.describe", {of: op("cache.findText", {cache: $("c"), notText: "t8"})})), st("s1", op("cache.state", {cache: $("c")})),
    st("b", op("tile.describe", {of: op("cache.findText", {cache: $("c")})})), st("s2", op("cache.state", {cache: $("c")}))],
    {before: $("s0"), first: $("a"), afterFirst: $("s1"), second: $("b"), afterSecond: $("s2")})
  F(V("TileCache.reuse.B1", "TileCache.maybeReuse.B1"), "C.maybeReuse", [st("v", op("view.mount", {doc: "abc"})), st("c", op("cache.make", {view: $("v")})),
    st("ts", op("cache.textTiles", {count: 2})), op("cache.add", {cache: $("c"), tiles: $("ts")}), st("t0", op("item", {of: $("ts"), index: 0})), st("t1", op("item", {of: $("ts"), index: 1})),
    st("first", op("same", {a: op("cache.maybeReuse", {cache: $("c"), tile: $("t0")}), b: op("tile.dom", {of: $("t0")})})),
    st("second", op("cache.maybeReuse", {cache: $("c"), tile: $("t0")})),
    st("reuseReturnsTile", op("same", {a: op("cache.reuse", {cache: $("c"), tile: $("t1")}), b: $("t1")})),
    st("types", op("cache.reused", {cache: $("c")})), st("findAfter", op("cache.findText", {cache: $("c")}))],
    {first: $("first"), second: $("second"), reuseReturnsTile: $("reuseReturnsTile"), types: $("types"), findAfter: $("findAfter")})
  F(V("TileCache.findWidget.B1"), "C.emptyFindWidget", [L(), st("v", op("view.mount", {doc: "abc"})), st("c", op("cache.make", {view: $("v")})),
    st("r", op("cache.findWidget", {cache: $("c"), widget: wg("Q"), length: 0, flags: "B"})), st("calls", take())], {result: $("r"), calls: $("calls")})
  {
    // findWidget on widget tiles made directly: same object, length and flags; BreakAfter; another eq object; another length
    const one = (name: string, tileW: string, tileLen: number, tileFlags: string, askW: string, askLen: number, askFlags: string) => [
      st("c" + name, op("cache.make", {view: $("v")})), st("t" + name, op("widgetTile.make", {widget: $(tileW), length: tileLen, flags: tileFlags})),
      op("cache.add", {cache: $("c" + name), tiles: op("list", {of: [$("t" + name)]})}),
      st("g" + name, op("cache.findWidget", {cache: $("c" + name), widget: $(askW), length: askLen, flags: askFlags})),
      st(name, rec({same: op("same", {a: $("g" + name), b: $("t" + name)}), sameDom: op("same", {a: op("tile.dom", {of: $("g" + name)}), b: op("tile.dom", {of: $("t" + name)})}),
        tile: op("tile.describe", {of: $("g" + name)}), flags: op("tile.flags", {of: $("g" + name)}), oldFlags: op("tile.flags", {of: $("t" + name)}),
        reused: op("cache.reusedOf", {cache: $("c" + name), tile: $("t" + name)}), state: op("cache.state", {cache: $("c" + name)})}))]
    F(V("TileCache.findWidget.B4", "TileCache.findWidget.B5", "TileCache.findWidget.B3"), "C.findWidget",
      [L(), st("v", op("view.mount", {doc: "abc"})), st("A", wg("A")), st("A2", wg("A2", {key: "A"})),
       ...one("exact", "A", 0, "B", "A", 0, "B"), ...one("breakAfterTile", "A", 0, "B#", "A", 0, "B"), ...one("eqOtherObject", "A", 0, "B", "A2", 0, "B"),
       ...one("otherLength", "A", 2, "", "A", 3, ""), ...one("otherFlags", "A", 2, "", "A", 2, "SE"), st("calls", take())],
      {exact: $("exact"), breakAfterTile: $("breakAfterTile"), eqOtherObject: $("eqOtherObject"), otherLength: $("otherLength"), otherFlags: $("otherFlags"), calls: $("calls")})
    // the ring index after a widget is taken from before it
    F(V("TileCache.findWidget.B3", "TileCache.findWidget.B2"), "C.findWidgetIndex",
      [L(), st("v", op("view.mount", {doc: "abc"})), st("c", op("cache.make", {view: $("v")})),
       ...[1, 2, 3, 4, 5, 6, 7].map(i => st("t" + i, op("widgetTile.make", {widget: wg("K" + i), length: 0, flags: "B"}))),
       op("cache.add", {cache: $("c"), tiles: op("list", {of: [1, 2, 3, 4, 5, 6, 7].map(i => $("t" + i))})}), st("s0", op("cache.state", {cache: $("c")})),
       st("g", op("tile.describe", {of: op("cache.findWidget", {cache: $("c"), widget: wg("K1"), length: 0, flags: "B"})})), st("s1", op("cache.state", {cache: $("c")})),
       st("g2", op("tile.describe", {of: op("cache.findWidget", {cache: $("c"), widget: op("widget.make", {log: $("log"), cls: "other", name: "Z", accepts: true}), length: 0, flags: "B"})})),
       st("s2", op("cache.state", {cache: $("c")})), st("calls", take())],
      {before: $("s0"), found: $("g"), after: $("s1"), otherClass: $("g2"), afterOther: $("s2"), calls: $("calls")})
  }
  for (const v of BOTH)
    F(V("TileUpdate.constructor.B1", "TileBuilder.B1"), `C.freshUpdate.${v.variant}`, [st("v", op("view.mount", {doc: v.d("ab\ncd")})), adv(), st("r", op("tileUpdate.fresh", {view: $("v")}))],
      {fresh: $("r")}, {variant: v.variant})

  // ======== C2: the wrapper cursor's reset branch and the text stream's throw, through a TileUpdate
  for (const v of BOTH) {
    const text = v.variant == "ascii" ? "-" : ASTRAL
    const doc = Array.from({length: 12000}, (_, i) => text + i).join("\n"), len = doc.length, lastStart = doc.lastIndexOf("\n") + 1
    F(V("TileBuilder.updateBlockWrappers.B1"), `C2.wrapperReset.${v.variant}`,
      [st("v", op("view.mount", {doc: lines(12000, text), extensions: [ext("blockWrappers", wset([wrap("section", 0, len)])), decos([rp(v.variant == "ascii" ? 1 : 2, lastStart - 1)])]})), adv(),
       st("r", op("tileUpdate.run", {view: $("v"), changes: [[0, len, 0, len]], decorations: "view"}))], {run: $("r")}, {variant: v.variant})
  }
  F(V("TextStream.next.B3"), "C2.textStreamThrow", [st("v", op("view.mount", {doc: ASTRAL + "c\ndef"})), adv(),
    st("r", op("tileUpdate.run", {view: $("v"), changes: [[0, 7, 0, 12]], decorations: "none"}))], {run: $("r")}, {variant: "astral"})
  F(V("TextStream.next.B3", "TileUpdate.run.B1"), "C2.textStreamExact", [st("v", op("view.mount", {doc: ASTRAL + "c\ndef"})), adv(),
    st("r", op("tileUpdate.run", {view: $("v"), changes: [[0, 7, 0, 7]], decorations: "none"}))], {run: $("r")}, {variant: "astral"})

  // ======== seeded: random documents and decorations, edited; the update path against a fresh draw
  const CH = ["a", "b", "c", "é", ASTRAL, " ", "\n"]
  const seededBs = V("TileUpdate.run.B1", "TileUpdate.preserve.B6", "TileUpdate.emit.B7", "TileBuilder.ensureMarks.B2", "TileUpdate.emit.B1")
  for (let i = 0; i < 12; i++) {
    let doc = ""
    const len = 6 + R.int(20)
    while (doc.length < len) doc += R.pick(CH)
    const bounds: number[] = []
    for (let k = 0; k <= doc.length; k++) if (!(k > 0 && k < doc.length && /[\udc00-\udfff]/.test(doc[k]))) bounds.push(k)
    const pos = () => R.pick(bounds)
    const lineStarts = [0, ...bounds.filter(k => k > 0 && doc[k - 1] == "\n")]
    const ds: any[] = []
    const nd = 2 + R.int(5)
    for (let k = 0; k < nd; k++) {
      const kind = R.int(4)
      let a = pos(), z = pos(); if (z < a) [a, z] = [z, a]
      if (kind == 0 && z > a) ds.push(mk(a, z, R.pick([{class: "m1"}, {class: "m2"}, {tagName: "em"}, {class: "m1", inclusive: true}])))
      else if (kind == 1) ds.push(wd(a, wg("S" + k), R.pick([-1, 0, 1])))
      else if (kind == 2 && z > a) ds.push(rp(a, z, R.chance(0.5) ? {widget: wg("R" + k)} : {}))
      else ds.push(ln(R.pick(lineStarts), {class: "l" + k}))
    }
    const steps: any[] = [L(), st("f", op("decoField.make", {init: ds})), st("v", op("view.mount", {doc, extensions: [op("decoField.ext", {of: $("f")})]})), adv(), st("t0", tiles())]
    let cur = doc
    for (let e = 1; e <= 3; e++) {
      const cb: number[] = []
      for (let k = 0; k <= cur.length; k++) if (!(k > 0 && k < cur.length && /[\udc00-\udfff]/.test(cur[k]))) cb.push(k)
      let a = R.pick(cb), z = R.pick(cb); if (z < a) [a, z] = [z, a]
      if (z - a > 3) z = a
      const ins = R.chance(0.7) ? R.pick(["x", "\n", ASTRAL, "yz", ""]) : ""
      steps.push(dispatch({changes: {from: a, to: z, insert: ins}}), adv(), st("t" + e, tiles()))
      cur = cur.slice(0, a) + ins + cur.slice(z)
    }
    // the fresh draw: the edited state (decorations mapped through the same changes) in a new view
    steps.push(op("view.destroy", {view: $("v")}), st("w", op("view.mount", {state: op("view.state", {view: $("v")})})), adv(), st("fresh", tiles("w")), st("calls", take()))
    F(seededBs, `S.seeded.${i}`, steps, {initial: $("t0"), edit1: $("t1"), edit2: $("t2"), edit3: $("t3"), fresh: $("fresh"), calls: $("calls")},
      {seed: SEED, variant: /[\ud800-\udbff]/.test(doc) ? "astral" : "bmp"})
  }

  // ======== the ring-index case C.findWidgetIndex again over a document holding U+1D400, with widget tiles of the
  // astral character's length 2 (the text classes check matches findWidget's length argument as a position; the
  // removal from the bucket does not read the document). Written last so that the ids before it stay as they were.
  F(V("TileCache.findWidget.B3", "TileCache.findWidget.B2"), "C.findWidgetIndex.astral",
    [L(), st("v", op("view.mount", {doc: ASTRAL + "abc"})), st("c", op("cache.make", {view: $("v")})),
     ...[1, 2, 3, 4, 5, 6, 7].map(i => st("t" + i, op("widgetTile.make", {widget: wg("K" + i), length: 2, flags: "B"}))),
     op("cache.add", {cache: $("c"), tiles: op("list", {of: [1, 2, 3, 4, 5, 6, 7].map(i => $("t" + i))})}), st("s0", op("cache.state", {cache: $("c")})),
     st("g", op("tile.describe", {of: op("cache.findWidget", {cache: $("c"), widget: wg("K1"), length: 2, flags: "B"})})), st("s1", op("cache.state", {cache: $("c")})),
     st("g2", op("tile.describe", {of: op("cache.findWidget", {cache: $("c"), widget: op("widget.make", {log: $("log"), cls: "other", name: "Z", accepts: true}), length: 2, flags: "B"})})),
     st("s2", op("cache.state", {cache: $("c")})), st("calls", take())],
    {before: $("s0"), found: $("g"), after: $("s1"), otherClass: $("g2"), afterOther: $("s2"), calls: $("calls")}, {variant: "astral"})

  await b.close()
  console.log(`render gen-2: ${n} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + n - 1).padStart(4, "0")}`)
}
main().catch(e => { console.error(e); process.exit(1) })
