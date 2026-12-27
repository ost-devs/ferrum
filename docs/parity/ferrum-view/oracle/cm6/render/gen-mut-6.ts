// S4 survivor generator of chunk `render` (ferrum-view), part 7 (docs/parity/ferrum-view/cards/spec-auditor.md "render
// part 7, survivors: tile.ts lines 373 to 562"): the cases that kill T8's surviving mutants of
// mirrors/cm6/view/src/tile.ts lines 373 to 562 (raw/render-mutants.jsonl), each shown killed with
// `python3 tools/spec_mutants.py ferrum-view render --ids <id> --cut 30 --min-ms 60000 --write`. The layouts were found
// by docs/parity/ferrum-view/oracle/cm6/render/probe-page-mut-6.ts (single-character ranges with two client rectangles:
// a soft hyphen at a soft wrap; a block widget with no client rectangle).
//   Mut.sameLineNoRectB (rows 779 and 780, tile.ts:373 `posA && posB && posB.top < posA.bottom`): "ab" with a side 1
//     widget at 1 whose element is display: none (L["a" | W(x,0,A) "b"]): resolving 1 for coordinates compares the
//     buffer with the widget, which has no rectangle; onSameLine is falsy and the widget is not taken.
//   Mut.sameLineNoRectA (rows 779 and 781): the same with a hidden widget (isHidden true) whose coordsAt answers a
//     rectangle on its first call and null after, its element display: none: the widget replaces the buffer as the
//     after candidate (its first answer is on the buffer's line), then is measured again against "b", has no rectangle,
//     and onSameLine is falsy.
//   Mut.softHyphenWrap (rows 811, 812, 813, 815, 818 and 820 on linux; 816, 817 and 822 on safari; tile.ts:423-424):
//     "a\u00adb\u00adc\u00adddd…" wrapped at 40px breaks after the third soft hyphen (offset 5); the range [5, 6) has two
//     rectangles, a zero-width one at 30 and the hyphen's box [30, 38], and [6, 7) two, the hyphen's box on the first
//     visual line and the first "d" on the second.
//   Mut.softHyphenTileEdges (rows 814 and 819 on safari, tile.ts:423-424): the same text cut into tiles by marks so that
//     a text tile ends with the soft hyphen at the wrap (line 1: mark on 6 to the end) and one starts with it (line 2:
//     mark on 0 to 5): on Safari the tile's edge positions flatten (flatten 1 at the end, -1 at 0) and measure that
//     two-rectangle character.
//   Mut.blockNoRect (tile.ts:456 `if (block)`): a block replacement of the line "abc" whose element is
//     display: none: coordsAtPos there flattens the element's bounding rectangle, all zeros, where the inline path
//     would find no client rectangle and give null.
//   Rows 840 and 842 (tile.ts:456-457) came back killed by F1015 (gen-mut-4.ts, Mut.coordsAtZeroBlockEnd), written
//     after T8's run; Mut.blockNoRect states the case of an element with no client rectangle, which no fixture had.
// It appends to docs/parity/ferrum-view/fixtures/render.jsonl after gen-mut-5.ts's F1041 (fixtureWriter(path, false),
// ids from F1042); oracle/cm6/order.json runs it after gen-mut-5.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-mut-6.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added widget.make's coordsSeq),
// run in the page of tools/cm6/browser.ts (linux, and safari where a case names it), each program in a fresh document
// and realm.
//
// Seed: none: every case is fixed (no draw from rng). Variants: "ascii" and "astral" (the astral document puts a first
// line holding U+1D400 before the case's lines, moving every position by 3); the soft hyphen cases are "bmp" (U+00AD,
// two bytes in UTF-8) and "astral" (the same with the astral first line). Count: printed at the end of the run (14).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a widget with no rectangle (Mut.sameLineNoRect*, Mut.blockNoRect);
//   single element / many: one widget; one replacement; one line and two lines cut into tiles by marks;
//   equal and duplicate elements: not turned on: each decision reads one tile or one pair of neighbours;
//   adjacent, overlapping, nested: a buffer adjacent to a widget, a text tile adjacent to a mark at a wrap;
//   boundaries: the wrap point (offsets 5 to 7 with sides -1 and 1), the edges of text tiles (0 and the length);
//   consumer and extreme values: side -1 and 1 as EditorView.coordsAtPos passes them (mirrors/cm6/view/src/editorview.ts:788);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the variants; the line breaks are crossed by gen-2.ts
//     (TB.lineBreaks.*), which no decision here turns on;
//   100 times the typical size: not reached: each decision reads one tile's rectangles, whatever the document's size.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"

const FIXTURES = "docs/parity/ferrum-view/fixtures/render.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1042
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "render") ITEM[r.id] = r.item_id }
/** "TextTile.coordsIn.B5" -> "view.TextTile.coordsIn.render.B5" */
const V = (...xs: string[]) => xs.map(x => { const i = x.lastIndexOf(".B"); return `view.${x.slice(0, i)}.render${x.slice(i)}` })

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const adv = (ms = 100) => op("clock.advance", {ms})
const cap = (e: any) => op("capture", {do: e})
const vw = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const mount = (doc: any, extensions: any[] = []) => [L(), st("v", op("view.mount", {doc, extensions})), adv()]
const dr = (d: any, from: number, to?: number) => op("deco.range", to === undefined ? {of: d, from} : {of: d, from, to})
const decos = (ranges: any[]) => op("ext.decorations", {ranges})
const at = (pos: number, side: number) => cap(op("view.coordsAtPos", {view: vw, pos, side}))
const take = () => op("log.take", {of: $("log")})
const A = "\u{1D400}"
const pre = (v: string) => v == "astral" ? A + "\n" : ""
const sh = (v: string) => (n: number) => v == "astral" ? n + 3 : n
const ln = (v: string) => (n: number) => v == "astral" ? n + 1 : n
const AA = ["ascii", "astral"]
const SHY = "a\u00adb\u00adc\u00addddddddddddddd"
const wrap40 = [op("ext.lineWrapping"), op("ext.theme", {spec: {"&": {width: "40px"}}})]

type Case = {name: string, behaviors: string[], platforms?: string[], variants?: string[], steps: (v: string) => any[]}
export const cases: Case[] = []
const C = (c: Case) => cases.push(c)
const HIDDEN = ["v", "log", "line", "t", "t1", "t2"]
export const outOf = (steps: any[]) => Object.fromEntries(steps.filter(s => s && s.as && !HIDDEN.includes(s.as)).map(s => [s.as, $(s.as)]))

// ---- tile.ts:373: onSameLine with b (the later leaf) without a rectangle. "ab" with a side 1 widget at 1 whose
// element is display: none (L["a" | W(x,0,A) "b"]): resolving 1 for coordinates, the buffer is the after candidate,
// onSameLine(buffer, widget) is falsy (the widget has no rectangle), and the widget is not taken; "b" then replaces the
// buffer (onSameLine(buffer, "b") holds) for side 1, and side -1 gives "a" at 1
C({name: "Mut.sameLineNoRectB", variants: AA, behaviors: V("onSameLine.B1", "LineTile.resolveInline.B4"), steps: v => {
  const p = sh(v), l = ln(v)
  return [
    ...mount(pre(v) + "ab", [decos([dr(op("deco.widget", {widget: op("widget.make", {log: $("log"), cls: "inline", name: "x", style: "display:none"}), side: 1}), p(1))])]),
    st("tiles", op("view.tiles", {view: vw})),
    st("line", op("tile.at", {view: vw, path: [l(0)]})),
    st("resolve", op("list", {of: [-1, 1].map(side => cap(op("line.resolveInline", {of: $("line"), pos: 1, side, forCoords: true})))})),
    st("coords", op("list", {of: [at(p(1), -1), at(p(1), 1)]})),
    st("calls", take()),
  ]
}})

// ---- tile.ts:373: onSameLine with a (the hidden after candidate) without a rectangle. A hidden widget at 1 (side 1)
// whose coordsAt answers {left 14, right 14, top -1000, bottom 1000} on its first call and null after, its element
// display: none: coordsAtPos(1, -1) resolves 1 for coordinates; the widget, measured against the buffer with its first
// answer, replaces it as the after candidate; measured again against "b" it has no rectangle (null, then no client
// rectangle), onSameLine is falsy, and "a" at 1 is measured (side -1)
C({name: "Mut.sameLineNoRectA", variants: AA, behaviors: V("onSameLine.B1", "LineTile.resolveInline.B4"), steps: v => {
  const p = sh(v)
  return [
    ...mount(pre(v) + "ab", [decos([dr(op("deco.widget", {widget: op("widget.make", {log: $("log"), cls: "hidden", name: "h", style: "display:none",
      coordsSeq: [{left: 14, right: 14, top: -1000, bottom: 1000}, null]}), side: 1}), p(1))])]),
    st("tiles", op("view.tiles", {view: vw})),
    st("before", take()),
    st("coords", at(p(1), -1)),
    st("calls", take()),
  ]
}})

// ---- tile.ts:423-424: ranges of one character with two client rectangles. SHY wrapped at 40px breaks after the soft
// hyphen at offset 5: [5, 6) gives a zero-width rectangle at 30 and the hyphen's box [30, 38]; [6, 7) the hyphen's box
// and "d" on the second visual line. coordsIn(5, 1) takes the first ([30, 30]; on Safari, zero-width without flatten,
// it is replaced by the first with a width, [30, 38]); coordsIn(7, -1) the last ("d"); coordsIn(6, ±1) and the rtl
// forms for the edges of the flattening
const shyRects = [[5, 1], [5, -1], [6, 1], [6, -1], [7, 1], [7, -1]]
C({name: "Mut.softHyphenWrap", platforms: ["linux", "safari"], variants: ["bmp", "astral"],
  behaviors: V("TextTile.coordsIn.B5", "TextTile.coordsIn.B6", "TextTile.coordsIn.B2", "TextTile.coordsIn.B7"), steps: v => {
  const p = sh(v), l = ln(v)
  return [
    ...mount(pre(v) + SHY, wrap40),
    st("tiles", op("view.tiles", {view: vw})),
    st("t", op("tile.at", {view: vw, path: [l(0), 0]})),
    st("raw", op("list", {of: shyRects.map(([pos, side]) => op("tile.coordsIn", {of: $("t"), pos, side}))})),
    st("rtl", op("list", {of: shyRects.map(([pos, side]) => op("record", {of: {
      ltr: op("tile.coordsIn", {of: $("t"), pos, side, rtl: false}), rtl: op("tile.coordsIn", {of: $("t"), pos, side, rtl: true})}}))})),
    st("coords", op("list", {of: shyRects.map(([pos, side]) => at(p(pos), side))})),
  ]
}})

// ---- tile.ts:423-424: the edges of text tiles that hold the two-rectangle character. Line 1, SHY with a mark on 6 to
// its end: the text tile "a\u00adb\u00adc\u00ad" ends with the soft hyphen at the wrap; line 2, SHY with a mark on 0
// to 5: the text tile "\u00addddd…" starts with it. On Safari coordsIn(length, 1) of the first measures [5, 6) with
// flatten 1 and takes the last rectangle ([30, 38]); coordsIn(0, -1) of the second measures [0, 1) with flatten -1,
// takes the first ([30, 30]) and keeps it, zero-width (no replacement under flatten)
C({name: "Mut.softHyphenTileEdges", platforms: ["linux", "safari"], variants: ["bmp", "astral"],
  behaviors: V("TextTile.coordsIn.B5", "TextTile.coordsIn.B6", "TextTile.coordsIn.B3", "TextTile.coordsIn.B7"), steps: v => {
  const p = sh(v), l = ln(v), n = SHY.length, mark = op("deco.mark", {spec: {class: "m"}})
  return [
    ...mount(pre(v) + SHY + "\n" + SHY, [...wrap40, decos([dr(mark, p(6), p(n)), dr(mark, p(n + 1), p(n + 6))])]),
    st("tiles", op("view.tiles", {view: vw})),
    st("t1", op("tile.at", {view: vw, path: [l(0), 0]})),
    st("t2", op("tile.at", {view: vw, path: [l(1), 1]})),
    st("endTile", op("list", {of: [[6, 1], [6, -1], [5, 1]].map(([pos, side]) => op("record", {of: {
      raw: op("tile.coordsIn", {of: $("t1"), pos, side}), ltr: op("tile.coordsIn", {of: $("t1"), pos, side, rtl: false}),
      rtl: op("tile.coordsIn", {of: $("t1"), pos, side, rtl: true})}}))})),
    st("startTile", op("list", {of: [[0, -1], [0, 1], [1, -1]].map(([pos, side]) => op("record", {of: {
      raw: op("tile.coordsIn", {of: $("t2"), pos, side}), ltr: op("tile.coordsIn", {of: $("t2"), pos, side, rtl: false}),
      rtl: op("tile.coordsIn", {of: $("t2"), pos, side, rtl: true})}}))})),
    st("coords", op("list", {of: [[6, 1], [6, -1], [n + 6, -1], [n + 6, 1]].map(([pos, side]) => at(p(pos), side))})),
  ]
}})

// ---- tile.ts:456: a block widget is measured by its bounding rectangle. A block replacement of "abc" whose element
// is display: none: coordsAtPos(0, ±1), (2, 1) and (3, -1) give the flattened bounding rectangle, all zeros; the
// client rectangles the inline path reads are none
C({name: "Mut.blockNoRect", variants: AA, behaviors: ["view.WidgetType.coordsAt.B2"], steps: v => {
  const p = sh(v)
  return [
    ...mount(pre(v) + "abc\nxyz", [decos([dr(op("deco.replace", {widget: op("widget.make", {log: $("log"), cls: "block", name: "B", style: "display:none"}), block: true}), p(0), p(3))])]),
    st("tiles", op("view.tiles", {view: vw})),
    st("coords", op("list", {of: [[0, 1], [0, -1], [2, 1], [3, -1]].map(([pos, side]) => at(p(pos), side))})),
    st("calls", take()),
  ]
}})

export function inputs() {
  const built: {behaviors: string[], platform: string, input: any}[] = []
  for (const c of cases) for (const platform of c.platforms ?? ["linux"]) for (const v of c.variants ?? [""]) {
    const steps = c.steps(v)
    const input: any = {case: c.name, ...(v ? {variant: v} : {}), ...(platform != "linux" ? {platform} : {}), steps, out: outOf(steps)}
    built.push({behaviors: c.behaviors, platform, input})
  }
  return built
}

async function main() {
  const built = inputs()
  for (const f of built) for (const x of f.behaviors) if (!(x in ITEM)) throw new Error("gen-mut-6: unknown behavior " + x)
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const engines: Record<string, any> = {}
  for (const pl of new Set(built.map(f => f.platform))) engines[pl] = await b.stamp(pl as any)
  const write = fixtureWriter(FIXTURES, false)
  built.forEach((f, n) => {
    const input = {...f.input, engine: engines[f.platform]}
    write(ITEM[f.behaviors[0]], f.behaviors, input, b.run(encode(input), 60000), "F" + String(FIRST_ID + n).padStart(4, "0"))
  })
  await b.close()
  console.log(`render gen-mut-6: ${built.length} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + built.length - 1).padStart(4, "0")}`)
}
if (process.argv[1] && fileURLToPath(import.meta.url) == process.argv[1]) main().catch(e => { console.error(e); process.exit(1) })
