// S4 generator of chunk `render` (ferrum-view), part 3 (docs/parity/ferrum-view/cards/spec-auditor.md "render matcher,
// part 3"): the fixtures the matcher added to settle the entries of docs/parity/ferrum-view/raw/render-blind.jsonl that
// the pairing (tools/blind_pair.py) printed with a `cm6` in tile.ts, and to reach the coverage sites of tile.ts that no
// earlier fixture reached (tile.ts:457, the block arm of WidgetTile.coordsInWidget for a zero-length block replacement;
// tile.ts:462, the forward walk over an inline widget's rectangles). It appends to
// docs/parity/ferrum-view/fixtures/render.jsonl after gen-s4-2.ts's F0872 (fixtureWriter(path, false), ids from F0873);
// oracle/cm6/order.json runs it after gen-s4-2.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-s4-3.ts
// Each fixture is a program of interp.ts (its header documents every op; the ops this part added are under "S4,
// render matcher part 3"), run in the page of tools/cm6/browser.ts, each program in a fresh document and realm, on the
// page of the input's `platform` (linux when absent; safari and gecko for the browser branches of TextTile.coordsIn,
// tile.ts:414 and :424, the flags read once at module load, mirrors/cm6/view/src/browser.ts).
//
// Seed: none: every case is fixed (no draw from rng). Variants: "ascii" and "astral" where an input or output holds a
// position (the astral document puts a first line holding U+1D400 before the case's lines, or U+1D400 inside the text
// measured, as each case says); S4c.clusterEdges measures a line of multi-code-point clusters (e + U+0301, U+1F44D
// U+1F3FD); S4c.rtl measures a right-to-left line (Hebrew) beside a left-to-right one.
// Count: printed at the end of the run (the cases times their variants and platforms).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: TilePointer.advance past the end of a one-line document (S4c.pastEndPlus);
//   single element / many: one wrapper, then three nested (S4c.nestedWrappers); one and two widgets on a line (S4c.rtl);
//   equal and duplicate elements: two wrappers without a tag name compared (S4c.missingTag);
//   adjacent, overlapping, nested: wrappers nested three deep starting at one position (S4c.nestedWrappers);
//   boundaries: the text's edges, 0 and its end, on every platform branch (S4c.platformEdges), a zero-length block
//     replacement at a line start (S4c.zeroBlockReplace);
//   consumer and extreme values: an inline widget whose every client rectangle has no height (S4c.flatWidget);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the ascii and astral variants, Hebrew in S4c.rtl, clusters in
//     S4c.clusterEdges; the line breaks are crossed by gen-2.ts (TB.lineBreaks.*), which no code these cases reach
//     turns on;
//   100 times the typical size: not applicable: the units of tile.ts these cases reach walk one tile or one line.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/render.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 873
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "render") ITEM[r.id] = r.item_id }

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const adv = (ms = 100) => op("clock.advance", {ms})
const take = (log: string) => op("log.take", {of: $(log)})
const vw = $("v")
const wg = (name: string, cls = "inline", extra: any = {}) => op("widget.make", {log: $("log"), cls, name, ...extra})
const wd = (pos: number, w: any, side: number) => op("deco.range", {of: op("deco.widget", {widget: w, side}), from: pos})
const wrap = (spec: any, from: number, to: number) => op("wrapper.range", {of: op("wrapper.create", {spec}), from, to})
const wrappers = (set: any[]) => op("ext.facet", {facet: "blockWrappers", value: op("wrapper.set", {of: set})})
const at = (path: number[]) => op("tile.at", {view: vw, path})
const tdom = (of: any) => op("tile.dom", {of})
const coordsIn = (of: any, pos: number, side: number, rtl?: boolean) => op("tile.coordsIn", {of, pos, side, ...(rtl != null ? {rtl} : {})})
const coordsAtPos = (pos: number, side: number) => op("view.coordsAtPos", {view: vw, pos, side})
const cap = (e: any) => op("capture", {do: e})
const A = "\u{1D400}"
// the astral variant's first line: "\u{1D400}" and its line break move every position by 3 and every line by 1
const pre = (v: string) => v == "astral" ? A + "\n" : ""
const sh = (v: string) => (n: number) => v == "astral" ? n + 3 : n
const ln = (v: string) => (i: number) => v == "astral" ? i + 1 : i

type Case = {name: string, behaviors: string[], platforms?: string[], variants?: string[], steps: (v: string) => any[]}
const cases: Case[] = []
const C = (c: Case) => cases.push(c)
const HIDDEN = ["v", "log", "t", "w", "wr", "ptr"]
// a name ending in "T" holds a tile (a value with links to its parent and element), never written out
const outOf = (steps: any[]) => Object.fromEntries(steps.filter(s => s && s.as && !HIDDEN.includes(s.as) && !/T$/.test(s.as)).map(s => [s.as, $(s.as)]))

// ---- tile.ts:282-285, :296-299, :383-386, :428-431: the four constructors on a new element and on a given (reused) one;
// the given element carries an attribute of its own (data-old) before the tile is synced, so the result shows whether
// sync rewrites its attributes (AttrsDirty) and, for the text tile, its text (no Synced flag)
C({name: "S4c.reusedElement", variants: ["ascii", "astral"], behaviors: ["view.LineTile.start.render.B1", "view.BlockWrapperTile.of.render.B1", "view.MarkTile.of.render.B2", "view.TextTile.of.render.B1"], steps: v => {
  const x = v == "astral" ? A : ""
  const tiles: [string, any][] = [
    ["lineNew", op("lineTile.start", {attrs: {class: "cm-line l" + x}})],
    ["lineGiven", op("lineTile.start", {attrs: {class: "cm-line l" + x}, dom: "div"})],
    ["lineGivenKeep", op("lineTile.start", {attrs: {class: "cm-line l" + x}, dom: "div", keepAttrs: true})],
    ["wrapperNew", op("wrapperTile.of", {wrapper: $("wr"), partial: false})],
    ["wrapperGiven", op("wrapperTile.of", {wrapper: $("wr"), partial: false, dom: "section"})],
    ["wrapperPartialGiven", op("wrapperTile.of", {wrapper: $("wr"), partial: true, dom: "section"})],
    ["markNew", op("markTile.of", {mark: op("deco.mark", {spec: {class: "m" + x}})})],
    ["markGiven", op("markTile.of", {mark: op("deco.mark", {spec: {class: "m" + x}}), dom: "span"})],
  ]
  return [
    st("wr", op("wrapper.create", {spec: {tagName: "section", attributes: {class: "w" + x}}})),
    ...tiles.map(([n, e]) => st(n + "T", e)),
    st("flags", op("record", {of: Object.fromEntries(tiles.map(([n]) => [n, op("tile.domFlags", {of: $(n + "T")})]))})),
    ...tiles.map(([n]) => op("dom.setAttr", {of: tdom($(n + "T")), name: "data-old", value: "1"})),
    ...tiles.map(([n]) => op("tile.sync", {of: $(n + "T")})),
    st("attrsAfterSync", op("record", {of: Object.fromEntries(tiles.map(([n]) => [n, op("dom.attrs", {of: tdom($(n + "T"))})]))})),
    st("textNewT", op("textTile.of", {text: "xy" + x})),
    st("textGivenT", op("textTile.of", {text: "xy" + x, node: "old"})),
    st("textFlags", op("record", {of: {textNew: op("tile.domFlags", {of: $("textNewT")}), textGiven: op("tile.domFlags", {of: $("textGivenT")})}})),
    st("textNodeBefore", op("dom.text", {of: tdom($("textGivenT"))})),
    op("tile.sync", {of: $("textGivenT")}),
    st("textNodeAfter", op("dom.text", {of: tdom($("textGivenT"))})),
  ]
}})

// ---- tile.ts:283: a wrapper spec without tagName reaches document.createElement(undefined); BlockWrapper.eq compares
// the missing tag names (decoration.ts:415)
C({name: "S4c.missingTag", variants: ["ascii", "astral"], behaviors: ["view.BlockWrapperSpec.tagName.B2"], steps: v => {
  const p = sh(v)
  return [
    st("v", op("view.mount", {doc: pre(v) + "ab\ncd", extensions: [wrappers([wrap({attributes: {class: "t"}}, p(0), p(2))])]})), adv(),
    st("tiles", op("view.tiles", {view: vw})),
    st("html", op("view.html", {view: vw})),
    st("fields", op("wrapper.fields", {of: op("wrapper.create", {spec: {}})})),
    st("eqBothMissing", op("wrapper.eq", {a: op("wrapper.create", {spec: {}}), b: op("wrapper.create", {spec: {}})})),
    st("eqMissingVsUndefinedName", op("wrapper.eq", {a: op("wrapper.create", {spec: {}}), b: op("wrapper.create", {spec: {tagName: "undefined"}})})),
  ]
}})

// ---- tile.ts:213-222: blocks inside wrappers nested three deep, visited with positions running across the wrapper
// boundaries; tile.ts:215-216: on leaving a wrapper, the breakAfter read is that of the composite returned to (the
// wrapper's parent), shown by giving BreakAfter (which the builder never gives a composite) to the inner and then to
// the outer wrapper of a fresh draw
C({name: "S4c.nestedWrappers", variants: ["ascii", "astral"], behaviors: ["view.DocTile.blockTiles.render.B1", "view.DocTile.blockTiles.render.B3", "view.DocTile.resolveBlock.render.B1"], steps: v => {
  const p = sh(v)
  // aside over the whole text, section over lines cd and ef, nav over line cd (ranks 90, 50, 10: lower inside)
  const mount = [
    st("v", op("view.mount", {doc: pre(v) + "ab\ncd\nef\ngh", extensions: [wrappers([
      wrap({tagName: "aside", rank: 90}, p(0), p(11)), wrap({tagName: "section", rank: 50}, p(3), p(8)), wrap({tagName: "nav", rank: 10}, p(3), p(5))])]})), adv(),
  ]
  // the paths: the aside is the document's child 0 (1 in the astral variant, after the first line); the section its
  // child 1; the nav the section's child 0
  const aside = v == "astral" ? [1] : [0], section = [...aside, 1], nav = [...section, 0]
  const blocks = (name: string) => [op("doc.blockTiles", {view: vw, log: $("log")}), st(name, take("log"))]
  return [
    st("log", op("list", {of: []})),
    ...mount,
    st("tiles", op("view.tiles", {view: vw})),
    ...blocks("blocks"),
    st("resolve", op("let", {value: op("map", {over: op("list", {of: [3, 5, 6, 8, 9].map(p)}), as: "p", do: op("record", {of: {
      "-1": op("doc.resolveBlock", {view: vw, pos: $("p"), side: -1}), "1": op("doc.resolveBlock", {view: vw, pos: $("p"), side: 1})}})})})),
    st("kinds", op("list", {of: [op("tile.kind", {of: at(aside)}), op("tile.kind", {of: at(section)}), op("tile.kind", {of: at(nav)})]})),
    op("tile.addBreak", {of: at(nav)}),
    ...blocks("blocksNavBreak"),
    op("view.destroy", {view: vw}),
    ...mount,
    op("tile.addBreak", {of: at(section)}),
    ...blocks("blocksSectionBreak"),
    op("view.destroy", {view: vw}),
    ...mount,
    op("tile.addBreak", {of: at(aside)}),
    ...blocks("blocksAsideBreak"),
  ]
}})

// ---- tile.ts:555-557: past the end of the tree with side 1, as with side -1 (view.TilePointer.advance.render.B11)
C({name: "S4c.pastEndPlus", variants: ["ascii", "astral"], behaviors: ["view.TilePointer.advance.render.B11"], steps: v => [
  st("log", op("list", {of: []})),
  st("v", op("view.mount", {doc: v == "astral" ? "a" + A : "ab"})), adv(),
  st("ptr", op("pointer.make", {of: at([])})),
  st("r", cap(op("pointer.advance", {of: $("ptr"), dist: 5, side: 1, log: $("log")}))),
  st("walk", take("log")),
  st("state", op("pointer.state", {of: $("ptr")})),
  st("ptr", op("pointer.make", {of: at([])})),
  st("toEndT", op("pointer.advance", {of: $("ptr"), dist: v == "astral" ? 3 : 2, side: 1, log: $("log")})),
  st("toEndSelf", op("same", {a: $("toEndT"), b: $("ptr")})),
  st("walkToEnd", take("log")),
  st("stateToEnd", op("pointer.state", {of: $("ptr")})),
]})
C({name: "S4c.pastEndPlusThrow", variants: ["ascii", "astral"], behaviors: ["view.TilePointer.advance.render.B11"], steps: v => [
  st("v", op("view.mount", {doc: v == "astral" ? "a" + A : "ab"})), adv(),
  st("r", op("pointer.advance", {of: op("pointer.make", {of: at([])}), dist: 5, side: 1})),
]})

// ---- tile.ts:410: the clamp is to the length of the text in the tile's node, which differs from the tile's text when
// the node changed after the tile was made (as a composition changes it before the view reads it): a tile "xy" on a
// node holding "other" (astral: "ot" + U+1D400 + "er"), put in the first line of the view
C({name: "S4c.nodeLength", variants: ["ascii", "astral"], behaviors: ["view.TextTile.coordsIn.render.B1"], steps: v => {
  const node = v == "astral" ? "ot" + A + "er" : "other", end = node.length
  return [
    st("v", op("view.mount", {doc: "abc\nxyz"})), adv(),
    st("t", op("textTile.of", {text: "xy", node})),
    op("dom.append", {parent: tdom(at([0])), child: tdom($("t"))}),
    st("tile", op("tile.pos", {of: $("t")})),
    st("rects", op("record", {of: {
      "2,1": coordsIn($("t"), 2, 1), "3,1": coordsIn($("t"), 3, 1), "4,-1": coordsIn($("t"), 4, -1), "end,1": coordsIn($("t"), end, 1),
      "end,-1": coordsIn($("t"), end, -1), "beyond,-1": coordsIn($("t"), end + 4, -1)}})),
  ]
}})

// ---- tile.ts:413-416, :424: the text's edges on the real platform flags: safari (chrome false, safari true) widens
// an empty range and replaces a zero-width rectangle; gecko (gecko true) measures the collapsed range
const TCV: [string, string, number[]][] = [["ascii", "abc", [0, 1, 3, 5]], ["astral", "a" + A + "c", [0, 1, 2, 3, 4, 6]]]
C({name: "S4c.platformEdges", platforms: ["safari", "gecko"], variants: ["ascii", "astral"], behaviors: ["view.TextTile.coordsIn.render.B2", "view.TextTile.coordsIn.render.B3", "view.TextTile.coordsIn.render.B6", "view.TextTile.coordsIn.render.B7"], steps: v => {
  const [, text, offs] = TCV.find(([n]) => n == v)!
  return [
    st("v", op("view.mount", {doc: text + "\nxyz"})), adv(),
    st("t", at([0, 0])),
    st("rects", op("list", {of: offs.flatMap(p => [-1, 1].flatMap(s => [undefined, false, true].map(rtl => coordsIn($("t"), p, s, rtl))))})),
    st("coordsAtPos", op("list", {of: [0, text.length].flatMap(p => [-1, 1].map(s => coordsAtPos(p, s)))})),
  ]
}})

// ---- tile.ts:424: a one-code-unit range whose rectangle has no width (U+200B and U+00AD have advance 0 in the test
// font), on linux and on safari, where cm6 looks for a rectangle of the range with a width
C({name: "S4c.zeroWidthChar", platforms: ["linux", "safari"], variants: ["ascii", "astral"], behaviors: ["view.TextTile.coordsIn.render.B6", "view.TextTile.coordsIn.render.B2"], steps: v => {
  const text = (v == "astral" ? A : "a") + "\u200B\u00ADb", n = text.length
  return [
    st("v", op("view.mount", {doc: text + "\nxyz"})), adv(),
    st("t", at([0, 0])),
    st("rects", op("list", {of: [n - 3, n - 2, n - 1].flatMap(p => [-1, 1].map(s => coordsIn($("t"), p, s)))})),
    st("rectsRtl", op("list", {of: [n - 3, n - 2, n - 1].flatMap(p => [-1, 1].map(s => coordsIn($("t"), p, s, true)))})),
  ]
}})

// ---- tile.ts:419: away from the edges the range is one code unit before or after the position, also inside a
// cluster of several code points: "a" + "e" U+0301 + U+1F44D U+1F3FD + "c" (offsets 0 to 7)
C({name: "S4c.clusterEdges", behaviors: ["view.TextTile.coordsIn.render.B2"], steps: () => {
  const text = "aé\u{1F44D}\u{1F3FD}c"
  return [
    st("v", op("view.mount", {doc: text + "\nxyz"})), adv(),
    st("t", at([0, 0])),
    st("rects", op("list", {of: Array.from({length: text.length + 1}, (_, p) => op("list", {of: [coordsIn($("t"), p, -1), coordsIn($("t"), p, 1)]}))})),
    st("coordsAtPos", op("list", {of: Array.from({length: text.length + 1}, (_, p) => op("list", {of: [coordsAtPos(p, -1), coordsAtPos(p, 1)]}))})),
  ]
}})

// ---- tile.ts:425 and :466 in right-to-left text: a Hebrew line and a Latin one, each with a widget N (side -1) and a
// widget P (side 1) at offset 2; coordsAtPos passes rtl from the bidi span (editorview.ts:805), which reaches
// TextTile.coordsIn and not WidgetTile.coordsIn
C({name: "S4c.rtl", variants: ["ascii", "astral"], behaviors: ["view.TextTile.coordsIn.render.B7", "view.WidgetTile.coordsInWidget.render.B4", "view.WidgetTile.coordsIn.render.B1"], steps: v => {
  const p = sh(v), l = ln(v)
  return [
    st("log", op("list", {of: []})),
    st("v", op("view.mount", {doc: pre(v) + "אבגד\nabcd", extensions: [op("ext.decorations", {ranges: [
      wd(p(2), wg("N"), -1), wd(p(2), wg("P"), 1), wd(p(7), wg("N2"), -1), wd(p(7), wg("P2"), 1)]})]})), adv(),
    st("tiles", op("view.tiles", {view: vw})),
    st("rtlLine", op("list", {of: [0, 1, 2, 3, 4].map(p).flatMap(q => [-1, 1].map(s => coordsAtPos(q, s)))})),
    st("ltrLine", op("list", {of: [5, 6, 7, 8, 9].map(p).flatMap(q => [-1, 1].map(s => coordsAtPos(q, s)))})),
    st("widgetsRtlArg", op("list", {of: [[l(0), 1], [l(0), 2], [l(1), 1], [l(1), 2]].flatMap(path => [false, true].map(rtl => coordsIn(at(path), 0, -1, rtl)))})),
    st("calls", take("log")),
  ]
}})

// ---- tile.ts:457: the block arm for a zero-length block replacement (inclusive), which resolveBlock returns for side
// -1 at the start of the line after it (view.DocTile.resolveBlock.render.B4)
C({name: "S4c.zeroBlockReplace", variants: ["ascii", "astral"], behaviors: ["view.WidgetType.coordsAt.B2", "view.DocTile.resolveBlock.render.B4"], steps: v => {
  const p = sh(v)
  return [
    st("log", op("list", {of: []})),
    st("v", op("view.mount", {doc: pre(v) + "ab\ncd", extensions: [op("ext.decorations", {ranges: [
      op("deco.range", {of: op("deco.replace", {widget: wg("Z", "block"), block: true, inclusive: true}), from: p(3), to: p(3)})]})]})), adv(),
    st("tiles", op("view.tiles", {view: vw})),
    st("draw", take("log")),
    st("resolve", op("list", {of: [-1, 1].map(s => op("doc.resolveBlock", {view: vw, pos: p(3), side: s}))})),
    st("coords", op("list", {of: [-1, 1].map(s => coordsAtPos(p(3), s))})),
    st("element", op("dom.rect", {of: op("view.find", {view: vw, selector: "hr"})})),
    st("calls", take("log")),
  ]
}})

// ---- tile.ts:461-464: the forward walk over an inline widget's rectangles when none has a height: a side 1 widget
// whose element has font-size 0 (no height) and letter spacing (a width), wrapped over two visual lines
C({name: "S4c.flatWidget", variants: ["ascii", "astral"], behaviors: ["view.WidgetTile.coordsInWidget.render.B3", "view.WidgetTile.coordsInWidget.render.B2"], steps: v => {
  const p = sh(v), l = ln(v)
  return [
    st("log", op("list", {of: []})),
    st("v", op("view.mount", {doc: pre(v) + "ab\ncd", extensions: [op("ext.lineWrapping"), op("ext.decorations", {ranges: [
      wd(p(1), wg("aaaa aaaa", "inline", {style: "font-size: 0; letter-spacing: 40px; padding-left: 300px"}), 1)]})]})), adv(),
    st("tiles", op("view.tiles", {view: vw})),
    st("rects", op("dom.rects", {of: tdom(at([l(0), 1]))})),
    st("coords", op("record", {of: {"0,1": coordsIn(at([l(0), 1]), 0, 1), "0,-1": coordsIn(at([l(0), 1]), 0, -1)}})),
  ]
}})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const built: {behaviors: string[], input: any, platform: string}[] = []
  for (const c of cases) for (const platform of c.platforms ?? ["linux"]) for (const v of c.variants ?? [""]) {
    for (const x of c.behaviors) if (!(x in ITEM)) throw new Error("gen-s4-3: unknown behavior " + x)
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
  console.log(`render gen-s4-3: ${built.length} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + built.length - 1).padStart(4, "0")}`)
}
main().catch(e => { console.error(e); process.exit(1) })
