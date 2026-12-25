// S4 generator of chunk `render` (ferrum-view), part 2 (docs/parity/ferrum-view/cards/spec-auditor.md "render matcher,
// part 2"): the fixtures the matcher added to settle the entries of docs/parity/ferrum-view/raw/render-blind.jsonl that
// the pairing (tools/blind_pair.py) printed with a `cm6` in buildtile.ts, and to reach the coverage sites of
// buildtile.ts that no earlier fixture reached (buildtile.ts:186 under ios, :429 a composition). It appends to
// docs/parity/ferrum-view/fixtures/render.jsonl after gen-s4.ts's F0850 (fixtureWriter(path, false), ids from F0851);
// oracle/cm6/order.json runs it after gen-s4.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-s4-2.ts
// Each fixture is a program of interp.ts (its header documents every op; the ops this part added are under "S4,
// render matcher part 2"), run in the page of tools/cm6/browser.ts, each program in a fresh document and realm, on the
// page of the input's `platform` (linux when absent; ios for buildtile.ts:186, browser.ios read once at module load,
// mirrors/cm6/view/src/browser.ts).
//
// Seed: none: every case is fixed (no draw from rng). Variants: "ascii" and "astral" where an input or output holds a
// position (the astral document puts U+1D400 first in the first line, every position after it moved by 2); the
// composition cases type through the page's input method (input.compose, input.text): S4b.composition in ASCII,
// S4b.compositionMore in the astral document and in the empty document (an empty old range, buildtile.ts:429); the gap
// cases vary the lines' heights ("plain", "tallBlock": a 200 px block widget before line 5, "wrapped": the first 20
// lines 200 characters long under lineWrapping).
// Count: printed at the end of the run (the cases times their variants and platforms).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the deletion of a one-character document, which leaves the empty document (S4b.emptyEmit);
//   single element / many: one widget and two adjacent widgets at one position (S4b.adjacentWidgets);
//   equal and duplicate elements: wrappers of equal rank and equal or different ends, given in both orders
//     (S4b.wrapperEqualRank); the same wrappers in one set and split over two sets (S4b.wrapperSources);
//   adjacent, overlapping, nested: two changes in one transaction around a preserved stretch (S4b.dirPreserve);
//   boundaries: a line ending in a widget and a line holding only a widget (S4b.lineEndWidget);
//   consumer and extreme values: a 300-line document scrolled to its end, with lines taller than the default
//     (S4b.gapHeights);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the ascii and astral variants; the line breaks are crossed
//     by gen-2.ts (TB.lineBreaks.*), which no code these cases reach turns on;
//   100 times the typical size: S4b.gapHeights (300 lines, most outside the viewport).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/render.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 851
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "render") ITEM[r.id] = r.item_id }

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const adv = (ms = 100) => op("clock.advance", {ms})
const take = (log: string) => op("log.take", {of: $(log)})
const vw = $("v")
const dispatch = (spec: any, view: any = vw) => op("view.dispatch", {view, spec})
const wg = (name: string, cls = "inline", extra: any = {}) => op("widget.make", {log: $("log"), cls, name, ...extra})
const wd = (pos: number, w: any, side: number, block?: boolean) =>
  op("deco.range", {of: op("deco.widget", {widget: w, side, ...(block ? {block} : {})}), from: pos})
const wrap = (tagName: string, from: number, to: number, rank?: number) =>
  op("wrapper.range", {of: op("wrapper.create", {spec: {tagName, ...(rank != null ? {rank} : {})}}), from, to})
const wrappers = (...sets: any[][]) => sets.map(s => op("ext.facet", {facet: "blockWrappers", value: op("wrapper.set", {of: s})}))
const tileAt = (path: number[], view: any = vw) => op("tile.at", {view, path})
// a map stores nothing as a step (its `as` names the element), so a step keeps its list through `let`
const kinds = (of: any) => op("let", {value: op("map", {over: op("tile.children", {of}), as: "t", do: op("tile.kind", {of: $("t")})})})
const pre = (v: string) => v == "astral" ? "\u{1D400}" : ""
const sh = (v: string) => (n: number) => v == "astral" && n > 0 ? n + 2 : n

type Case = {name: string, behaviors: string[], platforms?: string[], variants?: string[], steps: (v: string) => any[]}
const cases: Case[] = []
const C = (c: Case) => cases.push(c)
const HIDDEN = ["v", "log", "spy", "fld", "c", "w", "_s", "t"]
const outOf = (steps: any[]) => Object.fromEntries(steps.filter(s => s && s.as && !HIDDEN.includes(s.as)).map(s => [s.as, $(s.as)]))

// ---- buildtile.ts:203: the order of opened wrappers at equal combined rank (to, larger first; then the one read
// first outer: of two equal ranges in one set, the one listed second, rangeset.ts:528, :734); the astral
// document's first line is "\u{1D400}a", so every line start after it moves by 2
C({name: "S4b.wrapperEqualRank", variants: ["ascii", "astral"], behaviors: ["view.TileBuilder.updateBlockWrappers.render.B4", "view.BlockWrapperSpec.rank.B1", "view.TileBuilder.updateBlockWrappers.render.B5"], steps: v => {
  const p = sh(v), doc = pre(v) + "a\nb\nc"
  const one = (name: string, set: any[]) => [
    st("v", op("view.mount", {doc, extensions: wrappers(set)})), adv(),
    st(name, op("view.tiles", {view: vw})),
    op("view.destroy", {view: vw}),
  ]
  return [
    ...one("shortFirst", [wrap("x", 0, 0), wrap("y", 0, p(2))]),
    ...one("longFirst", [wrap("y", 0, p(2)), wrap("x", 0, 0)]),
    ...one("equalEndsPQ", [wrap("p", 0, p(2)), wrap("q", 0, p(2))]),
    ...one("equalEndsQP", [wrap("q", 0, p(2)), wrap("p", 0, p(2))]),
  ]
}})

// ---- buildtile.ts:201: the set's index in the facet weighs 102 per step: the same two wrappers nest one way in one
// set and the other way split over two sets
C({name: "S4b.wrapperSources", variants: ["ascii", "astral"], behaviors: ["view.TileBuilder.updateBlockWrappers.render.B4", "view.EditorView^blockWrappers.B3"], steps: v => {
  const p = sh(v), doc = pre(v) + "ab\ncd\nef"
  return [
    st("v", op("view.mount", {doc, extensions: wrappers([wrap("section", 0, p(8)), wrap("nav", p(3), p(5), 0)])})), adv(),
    st("oneSet", op("view.tiles", {view: vw})),
    op("view.destroy", {view: vw}),
    st("v", op("view.mount", {doc, extensions: wrappers([wrap("section", 0, p(8))], [wrap("nav", p(3), p(5), 0)])})), adv(),
    st("twoSets", op("view.tiles", {view: vw})),
  ]
}})

// ---- buildtile.ts:185-188: the <br> of a line with no content, or ending in a widget, made by BreakWidget.toDOM with
// no contentEditable write; :186 under ios (browser.ios) leaves it out of a line that holds text
C({name: "S4b.lineEndWidget", platforms: ["linux", "ios"], variants: ["ascii", "astral"], behaviors: ["view.TileBuilder.endLine.render.B1"], steps: v => {
  const p = sh(v)
  return [
    st("log", op("list", {of: []})),
    st("v", op("view.mount", {doc: pre(v) + "ab\n\ncd", extensions: [op("ext.decorations", {ranges: [wd(p(2), wg("E"), 1), wd(p(3), wg("F"), 1)]})]})), adv(),
    st("html", op("view.html", {view: vw})),
    st("line1", kinds(tileAt([0]))),
    st("line2", kinds(tileAt([1]))),
    st("line3", kinds(tileAt([2]))),
    st("brEditable", op("view.widgetEditable", {view: vw, selector: "br"})),
    st("widgetEditable", op("view.widgetEditable", {view: vw, selector: "strong"})),
  ]
}})

// ---- buildtile.ts:670-675: BlockGapWidget.toDOM builds a div of class cm-gap whose height its updateDOM sets
C({name: "S4b.gapElement", behaviors: ["view.BlockGapWidget.render.B1"], steps: () => [
  st("v", op("view.mount", {doc: op("lines", {count: 3000, text: "line "}), extensions: [op("ext.facet", {facet: "editorAttributes", value: {style: "height: 300px"}})]})), adv(),
  st("attrs", op("dom.attrs", {of: op("view.find", {view: vw, selector: ".cm-gap"})})),
  st("estimatedHeight", op("item", {of: op("widget.fields", {of: op("item", {of: op("view.widgets", {view: vw}), index: 0})}), index: "estimatedHeight"})),
]})

// ---- docview.ts:487-489 (computeBlockGapDeco), the gap's height when the lines it stands for are taller than the default: a 200 px block
// widget before line 5, or the first 20 lines wrapped; the view scrolled to the end so that the top lines are a gap
C({name: "S4b.gapHeights", variants: ["plain", "tallBlock", "wrapped"], behaviors: ["view.DocView.computeBlockGapDeco.render.B2"], steps: v => {
  const long = "x".repeat(200)
  const doc = v == "wrapped"
    ? op("concat", {of: [op("lines", {count: 20, text: long}), "\n", op("lines", {count: 280, text: "line "})]})
    : op("lines", {count: 300, text: "line "})
  const ext: any[] = [op("ext.facet", {facet: "editorAttributes", value: {style: "height: 300px"}})]
  // the block widget sits before line 5 (position 35), inside the stretch the top gap stands for once scrolled
  if (v == "tallBlock") ext.push(op("ext.decorations", {ranges: [wd(35, wg("T", "block", {style: "height: 200px; margin: 0"}), -1, true)]}))
  if (v == "wrapped") ext.push(op("ext.lineWrapping"))
  return [
    st("log", op("list", {of: []})),
    st("v", op("view.mount", {doc, extensions: ext})), adv(),
    op("view.scrollTo", {view: vw, top: 100000}), adv(), adv(),
    st("gaps", op("docView.blockGaps", {view: vw})),
    st("estimatedHeights", op("let", {value: op("map", {over: op("view.widgets", {view: vw}), as: "t", do: op("item", {of: op("widget.fields", {of: $("t")}), index: "estimatedHeight"})})})),
  ]
}})

// ---- buildtile.ts:427-436: a change covering the composition's range draws around the composition node, clearing the
// tile cache first (:432, TileCache.clear :362-365); the spy records each TileUpdate.run with its composition range
const composing = (v: string) => [
  st("spy", op("list", {of: []})),
  st("v", op("view.mount", {doc: v == "emptyDoc" ? "" : pre(v) + "abc def"})), adv(),
  op("tileUpdate.spy", {log: $("spy")}),
  op("view.focus", {view: vw}),
  dispatch({selection: {anchor: v == "emptyDoc" ? 0 : sh(v)(3)}}), adv(),
  st("select", take("spy")),
  op("input.compose", {text: "x", start: 1, end: 1}), adv(),
  st("compose1", take("spy")),
  op("input.compose", {text: "xy", start: 2, end: 2}), adv(),
  st("compose2", take("spy")),
  st("tilesComposing", op("view.tiles", {view: vw})),
  op("input.text", {text: "xy"}), adv(),
  st("commit", take("spy")),
  st("tilesAfter", op("view.tiles", {view: vw})),
]
C({name: "S4b.composition", behaviors: ["view.TileUpdate.run.render.B1", "view.TileCache.clear.render.B1"], steps: () => composing("ascii")})

// ---- TileCache.clear on a filled cache (buildtile.ts:363-364)
C({name: "S4b.cacheClear", behaviors: ["view.TileCache.clear.render.B1"], steps: () => [
  st("log", op("list", {of: []})),
  st("v", op("view.mount", {doc: "ab"})), adv(),
  st("c", op("cache.make", {view: vw})),
  op("cache.add", {cache: $("c"), tiles: op("cache.textTiles", {count: 8})}),
  op("cache.add", {cache: $("c"), tiles: op("list", {of: [op("widgetTile.make", {widget: wg("A"), length: 0, flags: "B"})]})}),
  st("before", op("cache.state", {cache: $("c")})),
  op("cache.clear", {cache: $("c")}),
  st("after", op("cache.state", {cache: $("c")})),
  st("findAfter", op("cache.findText", {cache: $("c")})),
]})

// ---- buildtile.ts:417-419: the cache is read last-in first-out while a stretch is preserved: the part of line 2's
// text tile kept before the insertion takes that tile's own text node, not line 1's, cached first by the deletion
C({name: "S4b.dirPreserve", variants: ["ascii", "astral"], behaviors: ["view.TileUpdate.run.render.B2", "view.TileCache.find.render.B2"], steps: v => {
  const p = sh(v)
  return [
    st("v", op("view.mount", {doc: pre(v) + "pq\nrstuvw"})), adv(),
    st("_s", op("record", {of: {line1: op("tile.dom", {of: tileAt([0, 0])}), line2: op("tile.dom", {of: tileAt([1, 0])})}})),
    dispatch({changes: [{from: 0, to: p(2)}, {from: p(5), insert: "Z"}]}), adv(),
    st("tiles", op("view.tiles", {view: vw})),
    st("keptLine2Node", op("same", {a: op("tile.dom", {of: tileAt([1, 0])}), b: op("item", {of: $("_s"), index: "line2"})})),
    st("tookLine1Node", op("same", {a: op("tile.dom", {of: tileAt([1, 0])}), b: op("item", {of: $("_s"), index: "line1"})})),
  ]
}})

// ---- buildtile.ts:105-107: two adjacent point widgets facing the same side get no buffer between them; facing
// different sides they get one after the first (Before) and one before the second (After)
C({name: "S4b.adjacentWidgets", variants: ["ascii", "astral"], behaviors: ["view.TileBuilder.addInlineWidget.render.B1"], steps: v => {
  const p = sh(v)
  const one = (name: string, s1: number, s2: number) => [
    st("v", op("view.mount", {doc: pre(v) + "abc", extensions: [op("ext.decorations", {ranges: [wd(p(1), wg("P"), s1), wd(p(1), wg("Q"), s2)]})]})), adv(),
    st(name, kinds(tileAt([0]))),
    st(name + "Tiles", op("view.tiles", {view: vw})),
    op("view.destroy", {view: vw}),
  ]
  return [st("log", op("list", {of: []})), ...one("sameSide", 1, 2), ...one("bothBefore", -2, -1), ...one("otherSides", -1, 1)]
}})

// ---- buildtile.ts:573: an emit whose range meets no point and no span (a deletion with no decoration around it)
// leaves openWidget as it was; at the document's start it still starts the line (:574)
C({name: "S4b.emptyEmit", variants: ["ascii", "astral"], behaviors: ["view.TileUpdate.emit.render.B12", "view.TileUpdate.emit.render.B13"], steps: v => {
  const p = sh(v)
  return [
    st("spy", op("list", {of: []})),
    st("v", op("view.mount", {doc: pre(v) + "abc"})), adv(),
    op("tileUpdate.spy", {log: $("spy")}),
    dispatch({changes: {from: p(1), to: p(2)}}), adv(),
    st("midRuns", take("spy")),
    st("midTiles", op("view.tiles", {view: vw})),
    op("view.destroy", {view: vw}),
    st("v", op("view.mount", {doc: pre(v) || "a"})), adv(),
    dispatch({changes: {from: 0, to: v == "astral" ? 2 : 1}}), adv(),
    st("emptyRuns", take("spy")),
    st("emptyTiles", op("view.tiles", {view: vw})),
  ]
}})

// ---- buildtile.ts:429, the composition branch again: in the astral document (positions moved by 2), and in the empty
// document, where the composed text node is new and the composition's old range is empty (fromA == toA, so forward
// is called with side -1)
C({name: "S4b.compositionMore", variants: ["astral", "emptyDoc"], behaviors: ["view.TileUpdate.run.render.B1", "view.TileCache.clear.render.B1"], steps: v => composing(v)})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const built: {behaviors: string[], input: any, platform: string}[] = []
  for (const c of cases) for (const platform of c.platforms ?? ["linux"]) for (const v of c.variants ?? [""]) {
    for (const x of c.behaviors) if (!(x in ITEM)) throw new Error("gen-s4-2: unknown behavior " + x)
    const steps = c.steps(v)
    const input: any = {case: c.name, ...(v ? {variant: v} : {}), ...(platform != "linux" ? {platform} : {}), steps, out: outOf(steps)}
    built.push({behaviors: c.behaviors, input, platform})
  }
  const engines: Record<string, any> = {}
  for (const pl of new Set(built.map(f => f.platform))) engines[pl] = await b.stamp(pl as any)
  const write = fixtureWriter(FIXTURES, false)
  built.forEach((f, n) => {
    const input = {...f.input, engine: engines[f.platform]}
    write(ITEM[f.behaviors[0]], f.behaviors, input, b.run(encode(input), 60000), "F" + String(FIRST_ID + n).padStart(4, "0"))
  })
  await b.close()
  console.log(`render gen-s4-2: ${built.length} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + built.length - 1).padStart(4, "0")}`)
}
main().catch(e => { console.error(e); process.exit(1) })
