// S4 survivor generator of chunk `render` (ferrum-view), part 5 (docs/parity/ferrum-view/cards/spec-auditor.md "render
// part 5, survivors: docview.ts lines 359 to 559"): the cases that kill T8's surviving mutants of
// mirrors/cm6/view/src/docview.ts lines 359 to 559 (raw/render-mutants.jsonl), each shown killed with
// `python3 tools/spec_mutants.py ferrum-view render --ids <id> --cut 30 --min-ms 60000 --write`.
//   Mut.coordsAtZeroBlockEnd (row 438, docview.ts:359 `return tile.coordsInWidget(offset, side, true)`): an inclusive
//     zero-length block replacement at the document's end is the block coordsAt(end, 1) resolves (no line starts
//     there); measured as a block, its side 1 gives the element's right edge, where WidgetTile.coordsIn (block false)
//     would give its left edge.
//   Mut.coordsAtInlineBlockWidget (row 438): a block replacement whose widget element is a <span> holding two lines of
//     text has several client rectangles; measured as a block, coordsAt gives its bounding rectangle flattened, where
//     WidgetTile.coordsIn would flatten the first line's rectangle.
//   Mut.coordsForCharFlatRects (row 467, docview.ts:388 `rect.top < rect.bottom && rect.left < rect.right`): a line
//     flattened by transform: scaleY(0) gives every rectangle height 0, so a character whose first rectangle has a
//     positive width gives its last one.
//   Mut.textSizeZeroWidthSample (row 515, docview.ts:456 `if (totalWidth)`): a candidate line in font-size 0 has a total
//     width of 0 and is passed over for the next line.
//   Mut.textSizeZeroWidthDummy (rows 523 and 527, docview.ts:474-475 `rect && rect.width`, `rect && rect.height`): with
//     every line in font-size 0 the dummy's text rectangle exists with width and height 0, and charWidth and textHeight
//     fall back to 7 and the line height.
//   Mut.scrollCursorAssocBefore (row 566, docview.ts:542 `!range.empty && (other = ...)`): a cursor with assoc -1 is not
//     measured on its other side.
//   Mut.scrollRangeAnchorAfter (row 568, docview.ts:542 `range.anchor > range.head ? -1 : 1`) and
//     Mut.scrollRangeAnchorBefore (row 567): the anchor's side follows its place, which moves the joined rectangle's
//     right or left edge by a character.
//   Mut.scrollNoVisualViewport (row 576, docview.ts:559 `window.visualViewport && ...`): without window.visualViewport
//     the step is skipped and nothing is thrown.
// It appends to docs/parity/ferrum-view/fixtures/render.jsonl after gen-mut-3.ts's F1014 (fixtureWriter(path, false),
// ids from F1015); oracle/cm6/order.json runs it after gen-mut-3.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-mut-4.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added window.noVisualViewport, under
// "S4 survivors, render part 5"), run in the page of tools/cm6/browser.ts (linux), each program in a fresh document
// and realm.
//
// Seed: none: every case is fixed (no draw from rng). Variants: "ascii" and "astral" (the astral document puts a first
// line holding U+1D400 before the case's lines, moving every position by 3). Count: printed at the end of the run (18).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a zero-length block replacement (Mut.coordsAtZeroBlockEnd); an empty range (a cursor,
//     Mut.scrollCursorAssocBefore); rectangles of width or height 0 (Mut.coordsForCharFlatRects, Mut.textSize*);
//   single element / many: one block replacement per case; one and several client rectangles per element or character;
//     one candidate line before a sample (Mut.textSizeZeroWidthSample);
//   equal and duplicate elements: a joined rectangle equal on one edge to the head's (Mut.scrollRange*);
//   adjacent, overlapping, nested: the replacement at the end of the document's last line; a character at a wrap point;
//   boundaries: the document's end; the anchor before and after the head; the visual viewport absent;
//   consumer and extreme values: a widget element with several client rectangles (Mut.coordsAtInlineBlockWidget);
//     font-size 0, transform: scaleY(0);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the ascii and astral variants, U+00AD in
//     Mut.coordsForCharFlatRects; the line breaks are crossed by gen-2.ts (TB.lineBreaks.*), which no decision here
//     turns on;
//   100 times the typical size: a line of 200 characters and a document of 500 lines (Mut.scroll*).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"

const FIXTURES = "docs/parity/ferrum-view/fixtures/render.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1015
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "render") ITEM[r.id] = r.item_id }
/** "DocView.coordsAt.B2" -> "view.DocView.coordsAt.render.B2" */
const V = (...xs: string[]) => xs.map(x => { const i = x.lastIndexOf(".B"); return `view.${x.slice(0, i)}.render${x.slice(i)}` })

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const adv = (ms = 100) => op("clock.advance", {ms})
const take = (log: string) => op("log.take", {of: $(log)})
const vw = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const dvo = (name: string, extra: any = {}) => op("docView." + name, {view: vw, ...extra})
const mount = (doc: any, extensions: any[] = []) => [st("v", op("view.mount", {doc, extensions})), adv()]
const A = "\u{1D400}"
const pre = (v: string) => v == "astral" ? A + "\n" : ""
const sh = (v: string) => (n: number) => v == "astral" ? n + 3 : n
const AA = ["ascii", "astral"]

type Case = {name: string, behaviors: string[], platforms?: string[], variants?: string[], steps: (v: string) => any[]}
export const cases: Case[] = []
const C = (c: Case) => cases.push(c)
const HIDDEN = ["v", "log"]
export const outOf = (steps: any[]) => Object.fromEntries(steps.filter(s => s && s.as && !HIDDEN.includes(s.as)).map(s => [s.as, $(s.as)]))

// ---- docview.ts:359: a widget block DocView.coordsAt resolves is measured as a block (WidgetTile.coordsInWidget with
// block true): the element's bounding rectangle, flattened to its left edge at offset 0 of a non-empty widget and for
// side <= 0 of an empty one, to its right edge otherwise

// an inclusive zero-length block replacement at the document's end: coordsAt(end, 1) resolves the widget (no line
// starts there) and gives the element's right edge; coordsAt(end, -1) resolves the line and gives its end
C({name: "Mut.coordsAtZeroBlockEnd", variants: AA, behaviors: V("DocView.coordsAt.B2"), steps: v => {
  const p = sh(v)
  return [
    L(),
    ...mount(pre(v) + "ab", [op("ext.decorations", {ranges: [op("deco.range", {of: op("deco.replace", {
      widget: op("widget.make", {log: $("log"), cls: "block", name: "Z", tag: "div", style: "height: 20px"}), block: true, inclusive: true}),
      from: p(2), to: p(2)})]})]),
    st("tiles", op("view.tiles", {view: vw})),
    st("resolve", op("doc.resolveBlock", {view: vw, pos: p(2), side: 1})),
    st("after", dvo("coordsAt", {pos: p(2), side: 1})),
    st("before", dvo("coordsAt", {pos: p(2), side: -1})),
    st("element", op("dom.rect", {of: op("view.find", {view: vw, selector: "div[style]"})})),
    st("calls", take("log")),
  ]
}})

// a block replacement of 2-9 whose widget element is a <span> holding two lines of text (a line break in the
// content's white-space: pre): the element has two client rectangles, and coordsAt flattens its bounding rectangle
C({name: "Mut.coordsAtInlineBlockWidget", variants: AA, behaviors: V("DocView.coordsAt.B2"), steps: v => {
  const p = sh(v)
  return [
    L(),
    ...mount(pre(v) + "abcdef\nxyz", [op("ext.decorations", {ranges: [op("deco.range", {of: op("deco.replace", {
      widget: op("widget.make", {log: $("log"), cls: "block", name: "AAAA\nBBBBBBBB", tag: "span"}), block: true}),
      from: p(2), to: p(9)})]})]),
    st("rects", op("dom.rects", {of: op("view.find", {view: vw, selector: "span"})})),
    st("element", op("dom.rect", {of: op("view.find", {view: vw, selector: "span"})})),
    st("start", dvo("coordsAt", {pos: p(2), side: 1})),
    st("mid", dvo("coordsAt", {pos: p(5), side: 1})),
    st("end", dvo("coordsAt", {pos: p(9), side: -1})),
    st("calls", take("log")),
  ]
}})

// ---- docview.ts:388: of a character's client rectangles the first with positive height and positive width is taken,
// else the last. A line flattened by transform: scaleY(0) gives every rectangle height 0, so in "aaaa­bbbb" wrapped at
// the soft hyphen in a 70 px editor the "b" at 5, whose first rectangle is the hyphen's box at the end of the first
// visual line, gives its last rectangle, the "b"'s own box on the second visual line
C({name: "Mut.coordsForCharFlatRects", variants: AA, behaviors: V("DocView.coordsForChar.B4", "DocView.coordsForChar.B7"), steps: v => {
  const p = sh(v)
  return [
    ...mount(pre(v) + "aaaa­bbbb", [op("ext.lineWrapping"), op("ext.theme", {spec: {"&": {width: "70px"}}}),
      op("ext.decorations", {ranges: [op("deco.range", {of: op("deco.line", {spec: {attributes: {style: "transform: scaleY(0)"}}}), from: p(0)})]})]),
    st("rangeRects", op("list", {of: [op("view.rangeRects", {view: vw, from: p(4), to: p(5)}), op("view.rangeRects", {view: vw, from: p(5), to: p(6)})]})),
    st("coordsForChar", op("list", {of: [dvo("coordsForChar", {pos: p(4)}), dvo("coordsForChar", {pos: p(5)})]})),
  ]
}})

// ---- docview.ts:456: a candidate line whose text rectangles have a total width of 0 (its text in font-size 0) is no
// sample; the next qualifying line is
C({name: "Mut.textSizeZeroWidthSample", variants: AA, behaviors: V("DocView.measureTextSize.B2", "DocView.measureTextSize.B1"), steps: v => {
  const p = sh(v)
  return [
    ...mount(pre(v) + "abc\ndef", [op("ext.decorations", {ranges: [op("deco.range", {of: op("deco.line", {spec: {attributes: {style: "font-size: 0"}}}), from: p(0)})]})]),
    st("zeroText", op("view.rangeRects", {view: vw, from: p(0), to: p(3)})),
    st("size", dvo("measureTextSize")),
  ]
}})

// ---- docview.ts:474-475: with every line in font-size 0 and line-height 30px no line is a sample, and the dummy's
// text rectangle exists with width 0 and height 0: charWidth falls back to 7 and textHeight to the dummy's line height
C({name: "Mut.textSizeZeroWidthDummy", variants: AA, behaviors: V("DocView.measureTextSize.B4", "DocView.measureTextSize.B3"), steps: v => [
  ...mount(pre(v) + "abc", [op("ext.theme", {spec: {".cm-line": {fontSize: "0", lineHeight: "30px"}}})]),
  st("textRects", op("view.rangeRects", {view: vw, from: sh(v)(0), to: sh(v)(3)})),
  st("size", dvo("measureTextSize")),
]})

// ---- docview.ts:542: the anchor is measured, and joined to the head's rectangle, only for a non-empty range, with
// side -1 when the anchor is after the head and 1 otherwise. A line of 200 "a" in the 600 px editor scrolls
// horizontally; DocView.coordsAt with no rtl gives the character's box on the side asked (view.DocView.coordsAt.render.B3)
const LONG = "a".repeat(200)
const target = (t: any) => op("scrollTarget.make", {y: "nearest", yMargin: 5, xMargin: 5, ...t})
const boxes = (p: (n: number) => number, at: number[]) =>
  op("list", {of: at.flatMap(n => [dvo("coordsAt", {pos: p(n), side: -1}), dvo("coordsAt", {pos: p(n), side: 1})])})

// a cursor at 150 with assoc -1 is measured on its side -1 only (the box of 149, right edge 1206), so x "end" aligns
// 1206 + xMargin with the scroller's right edge
C({name: "Mut.scrollCursorAssocBefore", variants: AA, behaviors: V("DocView.scrollIntoView.B4", "DocView.scrollIntoView.B3"), steps: v => {
  const p = sh(v)
  return [
    ...mount(pre(v) + LONG),
    st("boxes", boxes(p, [150])),
    dvo("scrollIntoView", {target: target({head: p(150), assoc: -1, x: "end"})}),
    st("scroll", op("view.scrollPos", {view: vw})),
  ]
}})

// a range from anchor 150 to head 100: the anchor is measured with side -1 (the box of 149), so the joined rectangle
// is [806, 1206] and x "end" aligns 1206 + xMargin with the scroller's right edge
C({name: "Mut.scrollRangeAnchorAfter", variants: AA, behaviors: V("DocView.scrollIntoView.B4"), steps: v => {
  const p = sh(v)
  return [
    ...mount(pre(v) + LONG),
    st("boxes", boxes(p, [100, 150])),
    dvo("scrollIntoView", {target: target({head: p(100), anchor: p(150), x: "end"})}),
    st("scroll", op("view.scrollPos", {view: vw})),
  ]
}})

// a range from anchor 100 to head 150: the anchor is measured with side 1 (the box of 100), so the joined rectangle
// is [806, 1206] and x "start" aligns 806 - xMargin with the scroller's left edge
C({name: "Mut.scrollRangeAnchorBefore", variants: AA, behaviors: V("DocView.scrollIntoView.B4"), steps: v => {
  const p = sh(v)
  return [
    ...mount(pre(v) + LONG),
    st("boxes", boxes(p, [100, 150])),
    dvo("scrollIntoView", {target: target({head: p(150), anchor: p(100), x: "start"})}),
    st("scroll", op("view.scrollPos", {view: vw})),
  ]
}})

// ---- docview.ts:559: in a page without window.visualViewport the visual viewport step is skipped and nothing is
// thrown; the scroll itself is done (a cursor at 100 of 500 lines in a 150 px editor)
C({name: "Mut.scrollNoVisualViewport", variants: AA, behaviors: V("DocView.scrollIntoView.B6", "DocView.scrollIntoView.B5"), steps: v => [
  op("editor.style", {prop: "height", value: "150px"}),
  ...mount(pre(v) + Array.from({length: 500}, (_, i) => "line " + i).join("\n"), [op("ext.theme", {spec: {"&": {height: "150px"}, ".cm-scroller": {overflow: "auto"}}})]),
  op("window.noVisualViewport"),
  st("viewport", op("window.viewport")),
  dvo("scrollIntoView", {target: target({head: sh(v)(100), x: "nearest"})}),
  st("scroll", op("view.scrollPos", {view: vw})),
]})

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
  for (const f of built) for (const x of f.behaviors) if (!(x in ITEM)) throw new Error("gen-mut-4: unknown behavior " + x)
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const engines: Record<string, any> = {}
  for (const pl of new Set(built.map(f => f.platform))) engines[pl] = await b.stamp(pl as any)
  const write = fixtureWriter(FIXTURES, false)
  built.forEach((f, n) => {
    const input = {...f.input, engine: engines[f.platform]}
    write(ITEM[f.behaviors[0]], f.behaviors, input, b.run(encode(input), 60000), "F" + String(FIRST_ID + n).padStart(4, "0"))
  })
  await b.close()
  console.log(`render gen-mut-4: ${built.length} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + built.length - 1).padStart(4, "0")}`)
}
if (process.argv[1] && fileURLToPath(import.meta.url) == process.argv[1]) main().catch(e => { console.error(e); process.exit(1) })
