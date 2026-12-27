// S4 survivor generator of chunk `render` (ferrum-view), part 2 (docs/parity/ferrum-view/cards/spec-auditor.md "render
// part 2, survivors: buildtile.ts lines 58 to 414"): the cases that kill T8's surviving mutants of
// mirrors/cm6/view/src/buildtile.ts up to line 414 (raw/render-mutants.jsonl), each shown killed with
// `python3 tools/spec_mutants.py ferrum-view render --ids <id> --cut 30 --min-ms 60000 --write`.
//   Mut.textJoin512 (row 56, buildtile.ts:58 `< C.Chunk`): a line of more than 1024 UTF-16 units drawn at once is cut
//     by TextStream into pieces of 512 and addText joins a piece to the previous text tile only while the joined
//     length stays below 512, so the run is three text tiles (view.tilesKept lists one value per text tile).
//   Mut.bufferBetweenReplaced (row 67, buildtile.ts:105 inner `&&`): two adjacent inline replacements get a Before
//     buffer after the first and an After buffer before the second; LineTile.resolveInline at their boundary with side
//     1 returns the After buffer without forCoords and the second widget with it.
//   Mut.gapEndNonGap (row 75, buildtile.ts:126): only a BlockGapWidget moves lastGapEnd, so a wrapper that starts
//     inside a block replacement (not a gap) and opens after it is not partial.
//   Mut.brAfterBuffer (row 104, buildtile.ts:185 inner `||`): an empty line holding only a side -1 widget ends in the
//     Before buffer after it, has no content, and gets the trailing <br>.
//   Mut.brPreserved (row 109, buildtile.ts:186 inner `&&`): a line ending in a side 1 widget and its <br>, preserved
//     after an insertion at its start, ends in the preserved <br> and gets no second one.
//   Mut.brIosNoText (row 110, buildtile.ts:186 `browser.ios && ...`): on iOS a line holding a replaced range and a side
//     1 widget at its end, and no text, gets the trailing <br>.
//   Mut.runNoChanges (row 215, buildtile.ts:414): TileUpdate.run with no changed range preserves the old tree only when
//     it is not empty; over the empty document the new root has no child (DocView never calls run so,
//     docview.ts:123).
// It appends to docs/parity/ferrum-view/fixtures/render.jsonl after gen-fix-2.ts's F0978 (fixtureWriter(path, false),
// ids from F0979); oracle/cm6/order.json runs it after gen-fix-2.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-mut.ts
// Each fixture is a program of interp.ts (its header documents every op; this generator adds none), run in the page of
// tools/cm6/browser.ts (linux, and ios for Mut.brIosNoText), each program in a fresh document and realm.
//
// Seed: none: every case is fixed (no draw from rng). Variants: "ascii", "bmp" (U+00E9) and "astral" (U+1D400) where
// the case's positions or lengths are measured on text. Count: printed at the end of the run.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the empty document and an empty list of changed ranges (Mut.runNoChanges); an empty line
//     (Mut.brAfterBuffer);
//   single element / many: one and two widgets; one wrapper; three text pieces;
//   equal and duplicate elements: two replacements of one widget class side by side;
//   adjacent, overlapping, nested: adjacent replacements (Mut.bufferBetweenReplaced), a wrapper overlapping a block
//     replacement (Mut.gapEndNonGap);
//   boundaries: the 512-unit join limit (Mut.textJoin512), the boundary between two replacements, a line's end;
//   consumer and extreme values: none of these decisions turns on a consumer value (no package of mirrors/cm6 builds
//     block wrappers; replacements and widgets are the decoration ops' own);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii, bmp and astral variants of Mut.textJoin512 (the join
//     limit counts UTF-16 units; the astral line puts a piece boundary inside a surrogate pair, Q150), ascii and astral
//     variants of the positioned cases; the line breaks are crossed by gen-2.ts (TB.lineBreaks.*), which no decision
//     here turns on;
//   100 times the typical size: the 1113-unit line (Mut.textJoin512).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"

const FIXTURES = "docs/parity/ferrum-view/fixtures/render.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 979
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "render") ITEM[r.id] = r.item_id }

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const adv = (ms = 100) => op("clock.advance", {ms})
const A = "\u{1D400}"
const mount = (doc: any, extensions: any[] = []) => [st("v", op("view.mount", {doc, extensions})), adv()]
const dispatch = (spec: any) => op("view.dispatch", {view: $("v"), spec})
const wid = (name: string, cls = "inline") => op("widget.make", {log: $("log"), cls, name})
const range = (deco: any, from: number, to?: number) => op("deco.range", {of: deco, from, ...(to !== undefined ? {to} : {})})
const decos = (...ranges: any[]) => op("ext.decorations", {ranges})
const html = op("view.html", {view: $("v")})
const tiles = op("view.tiles", {view: $("v")})

type Case = {name: string, behaviors: string[], variants?: string[], platform?: string, steps: (v: string) => any[]}
export const cases: Case[] = []
const C = (c: Case) => cases.push(c)
const HIDDEN = ["v", "log", "line", "snap", "f"]
export const outOf = (steps: any[]) => Object.fromEntries(steps.filter(s => s && s.as && !HIDDEN.includes(s.as)).map(s => [s.as, $(s.as)]))

// ---- buildtile.ts:58: the join limit (prev.length + text.length < C.Chunk); TextStream cuts the line into pieces of at
// most 512 UTF-16 units (buildtile.ts:558), so 512 + 512 and 512 + 89 stay apart
C({name: "Mut.textJoin512", variants: ["ascii", "bmp", "astral"], behaviors: ["view.TileBuilder.addText.render.B2"], steps: v => {
  const doc = v == "astral" ? A.repeat(557) : (v == "bmp" ? "é" : "x").repeat(1113)
  return [
    op("list", {of: [], as: "log"}), ...mount(doc),
    st("snap", op("view.tileSnapshot", {view: $("v")})),
    st("tiles", tiles),
    st("kept", op("view.tilesKept", {view: $("v"), since: $("snap")})),
  ]
}})

// ---- buildtile.ts:105-109: buffers between two widgets unless both are point widgets of one side; two replacements
// are not point widgets, so the second gets a Before buffer after the first (flushBuffer) and an After buffer
C({name: "Mut.bufferBetweenReplaced", variants: ["ascii", "astral"], behaviors: ["view.TileBuilder.addInlineWidget.render.B2"], steps: v => {
  const doc = v == "astral" ? A + A + A : "abcd", end = v == "astral" ? 6 : 4
  const at = (side: number, forCoords: boolean) => op("line.resolveInline", {of: $("line"), pos: 2, side, ...(forCoords ? {forCoords: true} : {})})
  return [
    op("list", {of: [], as: "log"}),
    ...mount(doc, [decos(range(op("deco.replace", {widget: wid("P")}), 0, 2), range(op("deco.replace", {widget: wid("Q")}), 2, end))]),
    st("tiles", tiles),
    st("line", op("tile.at", {view: $("v"), path: [0]})),
    st("dom1", at(1, false)), st("domMinus1", at(-1, false)),
    st("coords1", at(1, true)), st("coordsMinus1", at(-1, true)),
  ]
}})

// ---- buildtile.ts:126: lastGapEnd moves only for a BlockGapWidget; getBlockPos (buildtile.ts:217) marks a wrapper
// partial when it starts before lastGapEnd
C({name: "Mut.gapEndNonGap", variants: ["ascii", "astral"], behaviors: ["view.TileBuilder.addBlockWidget.render.B2"], steps: v => {
  const p = (n: number) => v == "astral" ? n + 3 : n, pre = v == "astral" ? A + "\n" : ""
  const set = op("wrapper.set", {of: [op("wrapper.range", {of: op("wrapper.create", {spec: {tagName: "div"}}), from: p(1), to: p(7)})]})
  return [
    op("list", {of: [], as: "log"}),
    ...mount(pre + "abc\ndef\nghi", [op("ext.facet", {facet: "blockWrappers", value: set}),
      decos(range(op("deco.replace", {widget: wid("X", "block"), block: true}), p(0), p(3)))]),
    st("tiles", tiles),
    st("wrappers", op("view.wrappers", {view: $("v"), tag: "div"})),
  ]
}})

// ---- buildtile.ts:185-188: the trailing <br>; view.html keeps <br> elements and drops the buffers' <img>
C({name: "Mut.brAfterBuffer", variants: ["ascii", "astral"], behaviors: ["view.TileBuilder.endLine.render.B2"], steps: v => {
  const first = v == "astral" ? A : "ab", at = first.length + 1
  return [
    op("list", {of: [], as: "log"}),
    ...mount(first + "\n\ncd", [decos(range(op("deco.widget", {widget: wid("W"), side: -1}), at))]),
    st("tiles", tiles),
    st("html", html),
  ]
}})
C({name: "Mut.brPreserved", variants: ["ascii", "astral"], behaviors: ["view.TileBuilder.endLine.render.B2"], steps: v => {
  const doc = v == "astral" ? A : "ab"
  return [
    op("list", {of: [], as: "log"}),
    op("decoField.make", {init: [range(op("deco.widget", {widget: wid("W"), side: 1}), doc.length)], as: "f"}),
    ...mount(doc, [op("decoField.ext", {of: $("f")})]),
    st("htmlBefore", html),
    dispatch({changes: {from: 0, insert: "x"}}), adv(),
    st("tiles", tiles),
    st("html", html),
  ]
}})
C({name: "Mut.brIosNoText", variants: ["ascii", "astral"], platform: "ios", behaviors: ["view.TileBuilder.endLine.render.B2"], steps: v => {
  const doc = v == "astral" ? A + A : "abc"
  return [
    op("list", {of: [], as: "log"}),
    ...mount(doc, [decos(range(op("deco.replace", {widget: wid("R")}), 0, doc.length), range(op("deco.widget", {widget: wid("P"), side: 1}), doc.length))]),
    st("tiles", tiles),
    st("html", html),
  ]
}})

// ---- buildtile.ts:414: a stretch is preserved only when skipA > posA; with no changed range over the empty document
// skipA and posA are both 0
C({name: "Mut.runNoChanges", variants: ["empty", "ascii", "astral"], behaviors: ["view.TileUpdate.run.render.B2"], steps: v => {
  const doc = v == "empty" ? "" : v == "astral" ? A : "ab"
  return [
    ...mount(doc),
    st("tiles", tiles),
    st("run", op("tileUpdate.run", {view: $("v"), changes: [], decorations: "view"})),
  ]
}})

export function inputs() {
  const built: {behaviors: string[], platform?: string, input: any}[] = []
  for (const c of cases) for (const v of c.variants ?? [""]) {
    const steps = c.steps(v)
    const input: any = {case: c.name, ...(v ? {variant: v} : {}), ...(c.platform ? {platform: c.platform} : {}), steps, out: outOf(steps)}
    built.push({behaviors: c.behaviors, platform: c.platform, input})
  }
  return built
}

async function main() {
  const built = inputs()
  for (const f of built) for (const x of f.behaviors) if (!(x in ITEM)) throw new Error("gen-mut: unknown behavior " + x)
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const engines: Record<string, any> = {}
  for (const pl of new Set(built.map(f => f.platform ?? "linux"))) engines[pl] = await b.stamp(pl as any)
  const write = fixtureWriter(FIXTURES, false)
  built.forEach((f, n) => {
    const input = {...f.input, engine: engines[f.platform ?? "linux"]}
    write(ITEM[f.behaviors[0]], f.behaviors, input, b.run(encode(input), 60000), "F" + String(FIRST_ID + n).padStart(4, "0"))
  })
  await b.close()
  console.log(`render gen-mut: ${built.length} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + built.length - 1).padStart(4, "0")}`)
}
if (process.argv[1] && fileURLToPath(import.meta.url) == process.argv[1]) main().catch(e => { console.error(e); process.exit(1) })
