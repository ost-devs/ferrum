// S4 survivor generator of chunk `render` (ferrum-view), part 6 (docs/parity/ferrum-view/cards/spec-auditor.md "render
// part 6, survivors: tile.ts lines 243 to 368"): the cases that kill T8's surviving mutants of
// mirrors/cm6/view/src/tile.ts lines 243 to 368 (raw/render-mutants.jsonl), each shown killed with
// `python3 tools/spec_mutants.py ferrum-view render --ids <id> --cut 30 --min-ms 60000 --write`. The trees and the
// cases were found by docs/parity/ferrum-view/oracle/cm6/render/probe-page-mut-5.ts, which runs resolveBlock with each
// forced outcome over a set of decorated documents.
//   Mut.blockMidReplaceNonInc (rows 672 and 686, tile.ts:247 `off < pos || pos == end && ...` and tile.ts:252
//     `end > pos || pos == off && ...`): a non-inclusive block replacement of 2-4 inside the line "abcdef" (tree
//     L["ab"] W(X,2,K) L["ef"]# L["xyz"]) is the block before 4 with side -1, because it starts before 4, though it
//     does not cover its end; and the block after 2 with sides 1 and 0, because it ends after 2, though it does not
//     cover its start.
//   Mut.blockEmptyLineAfterLine (row 679, tile.ts:248 `!tile.isWidget() && before.isWidget()`): a side -1 block widget
//     at the end of "ab" in "ab\ncd" leaves an empty line at 2 (tree L["ab"] W(K,0,BK) L[]# L["cd"]); with side 2 the
//     empty line ends at 2 and covers its end, and does not replace the line "ab" found before it.
//   Mut.blockZeroIncEndAfterReplace (row 680, tile.ts:248): an inclusive block replacement of 3-5 followed by a
//     zero-length block replacement at 5 inclusive at its end only (tree L["ab"]# W(X,2,SEK) W(Z,0,EK)# L["ef"]): the
//     zero-length one covers its end at 5 and does not replace the replacement found before it.
//   Mut.blockZeroIncStartBeforeReplace (row 694, tile.ts:253 `!tile.isWidget() && after.isWidget()`): a zero-length
//     block replacement at 3 inclusive at its start only, then an inclusive block replacement of 3-5 (tree
//     L["ab"]# W(Z,0,SK) W(X,2,SEK)# L["ef"]): the zero-length one, first, is the block after 3, and the replacement
//     does not replace it.
//   Mut.wrapperCoversEdges (rows 711 and 712, tile.ts:277 `side < 0 ? ... : ...`): block wrapper tiles whose first
//     child's covers(-1) differs from their last child's covers(1): one child with IncStart only gives [true, false],
//     a child without inclusivity then one with IncEnd only gives [false, true].
// It appends to docs/parity/ferrum-view/fixtures/render.jsonl after gen-mut-4.ts's F1032 (fixtureWriter(path, false),
// ids from F1033); oracle/cm6/order.json runs it after gen-mut-4.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-mut-5.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added none), run in the page of
// tools/cm6/browser.ts (linux), each program in a fresh document and realm.
//
// Seed: none: every case is fixed (no draw from rng). Variants: "ascii" and "astral" (the astral document puts a first
// line holding U+1D400 before the case's lines, moving every position by 3); Mut.wrapperCoversEdges builds detached
// tiles on no text and has no variant. Count: printed at the end of the run (9).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: zero-length block replacements (Mut.blockZero*); an empty line (Mut.blockEmptyLineAfterLine);
//   single element / many: one replacement (Mut.blockMidReplaceNonInc), two adjacent replacements (Mut.blockZero*);
//     wrappers of one and of two children (Mut.wrapperCoversEdges);
//   equal and duplicate elements: two block widgets at one position (Mut.blockZero*);
//   adjacent, overlapping, nested: adjacent replacements meeting at one position; a replacement inside a line;
//   boundaries: every character boundary of each document with sides -2, -1, 1 and 2, and side 0 at the decisive
//     position; the end of a line (Mut.blockEmptyLineAfterLine);
//   consumer and extreme values: sides 2 and -2 that selection drawing passes (mirrors/cm6/view/src/layer.ts:92);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the ascii and astral variants; the line breaks are crossed by
//     gen-2.ts (TB.lineBreaks.*), which no decision here turns on;
//   100 times the typical size: not reached: each decision reads one block and its neighbours, whatever the
//     document's size (gen-3.ts covers resolveBlock on large documents through the viewport cases).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"

const FIXTURES = "docs/parity/ferrum-view/fixtures/render.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1033
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "render") ITEM[r.id] = r.item_id }
/** "DocTile.resolveBlock.B4" -> "view.DocTile.resolveBlock.render.B4" */
const V = (...xs: string[]) => xs.map(x => { const i = x.lastIndexOf(".B"); return `view.${x.slice(0, i)}.render${x.slice(i)}` })

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const adv = (ms = 100) => op("clock.advance", {ms})
const rec = (o: any) => op("record", {of: o})
const cap = (e: any) => op("capture", {do: e})
const vw = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const mount = (doc: any, extensions: any[] = []) => [L(), st("v", op("view.mount", {doc, extensions})), adv()]
const bwg = (name: string) => op("widget.make", {log: $("log"), cls: "block", name})
const dr = (d: any, from: number, to?: number) => op("deco.range", to === undefined ? {of: d, from} : {of: d, from, to})
const bw = (pos: number, name: string, side: number) => dr(op("deco.widget", {widget: bwg(name), side, block: true}), pos)
const rp = (from: number, to: number, spec: any) => dr(op("deco.replace", {widget: bwg(spec.name), block: true, ...spec.opts}), from, to)
const decos = (ranges: any[]) => op("ext.decorations", {ranges})
const resolve = (pos: number, side: number) => cap(op("doc.resolveBlock", {view: vw, pos, side}))
const SIDES = [-2, -1, 1, 2]
/** resolveBlock at each position of the list with each side of SIDES */
const table = (positions: number[]) => op("map", {over: op("list", {of: positions}), as: "p",
  do: rec(Object.fromEntries(SIDES.map(s => [String(s), cap(op("doc.resolveBlock", {view: vw, pos: $("p"), side: s}))])))})
const A = "\u{1D400}"
const pre = (v: string) => v == "astral" ? A + "\n" : ""
const sh = (v: string) => (n: number) => v == "astral" ? n + 3 : n
const AA = ["ascii", "astral"]
/** The character boundaries of a string (positions not inside a surrogate pair). */
const bounds = (s: string) => { const b: number[] = []; for (let k = 0; k <= s.length; k++) if (!(k > 0 && k < s.length && /[\udc00-\udfff]/.test(s[k]))) b.push(k); return b }

type Case = {name: string, behaviors: string[], variants?: string[], steps: (v: string) => any[]}
export const cases: Case[] = []
const C = (c: Case) => cases.push(c)
const HIDDEN = ["v", "log", "incStartOnly", "noneThenIncEnd"]
export const outOf = (steps: any[]) => Object.fromEntries(steps.filter(s => s && s.as && !HIDDEN.includes(s.as)).map(s => [s.as, $(s.as)]))

/** A case of resolveBlock: the tile tree, the table over every boundary, and resolveBlock at the decisive points
 * (`decisive`: one result per [pos, side] of points, in order; side 0 appears only there). */
const blockCase = (name: string, behaviors: string[], doc: string, ranges: (p: (n: number) => number) => any[],
                   points: [number, number][]) =>
  C({name, variants: AA, behaviors: V(...behaviors), steps: v => {
    const p = sh(v), d = pre(v) + doc
    return [
      ...mount(d, [decos(ranges(p))]),
      st("tiles", op("view.tiles", {view: vw})),
      st("resolve", table(bounds(d))),
      st("decisive", op("list", {of: points.map(([pos, side]) => resolve(p(pos), side))})),
    ]
  }})

// ---- tile.ts:247 and :252: a candidate that starts before pos is a block before pos, and one that ends after pos a
// block after it, whatever it covers. A non-inclusive block replacement of 2-4 inside "abcdef" splits the line
// (L["ab"] W(X,2,K) L["ef"]# L["xyz"]): resolveBlock(4, -1) gives the replacement at 2, and resolveBlock(2, 1) and
// (2, 0) the replacement at 0; were covers asked instead, 4 with side -1 would give the line "ef" at 0 and 2 with side 1
// the line "ab" at 2
blockCase("Mut.blockMidReplaceNonInc", ["DocTile.resolveBlock.B4", "DocTile.resolveBlock.B5"], "abcdef\nxyz",
  p => [rp(p(2), p(4), {name: "X", opts: {inclusive: false}})], [[4, -1], [2, 0], [2, 1]])

// ---- tile.ts:248: a line found as the block before pos is not replaced by another line. A side -1 block widget at the
// end of "ab" leaves an empty line at 2 after it (L["ab"] W(K,0,BK) L[]# L["cd"]); with side 2 the flag test is
// skipped, the empty line ends at 2 and covers its end, and resolveBlock(2, 2) keeps the line "ab" at 2
blockCase("Mut.blockEmptyLineAfterLine", ["DocTile.resolveBlock.B4"], "ab\ncd",
  p => [bw(p(2), "K", -1)], [[2, 2]])

// ---- tile.ts:248: a widget found as the block before pos is not replaced by another widget. An inclusive block
// replacement of 3-5 then a zero-length block replacement at 5 inclusive at its end only (L["ab"]# W(X,2,SEK) W(Z,0,EK)#
// L["ef"]): resolveBlock(5, -1) keeps the replacement X at 2, though Z ends at 5 and covers its end
blockCase("Mut.blockZeroIncEndAfterReplace", ["DocTile.resolveBlock.B4"], "ab\ncd\nef",
  p => [rp(p(3), p(5), {name: "X", opts: {inclusive: true}}), rp(p(5), p(5), {name: "Z", opts: {inclusiveStart: false, inclusiveEnd: true}})],
  [[5, -1], [5, 1]])

// ---- tile.ts:253: a widget found as the block after pos is not replaced by another widget. A zero-length block
// replacement at 3 inclusive at its start only, then an inclusive block replacement of 3-5 (L["ab"]# W(Z,0,SK)
// W(X,2,SEK)# L["ef"]): resolveBlock(3, 1) keeps Z at 0, though X ends after 3
blockCase("Mut.blockZeroIncStartBeforeReplace", ["DocTile.resolveBlock.B5"], "ab\ncd\nef",
  p => [rp(p(3), p(3), {name: "Z", opts: {inclusiveStart: true, inclusiveEnd: false}}), rp(p(3), p(5), {name: "X", opts: {inclusive: true}})],
  [[3, 1], [3, -1]])

// ---- tile.ts:277: covers(-1) reads the first child and covers(1) the last; detached block wrapper tiles whose edge
// children differ: one child with IncStart only, and a child without inclusivity followed by one with IncEnd only
const wt = (name: string, flags: string) => op("widgetTile.make", {widget: op("widget.make", {log: $("log"), cls: "inline", name}), length: 1, flags})
const wrapperTile = (as: string) => st(as, op("wrapperTile.of", {wrapper: op("wrapper.create", {spec: {tagName: "div"}}), partial: false}))
C({name: "Mut.wrapperCoversEdges", behaviors: V("BlockWrapperTile.covers.B2"), steps: () => [
  L(),
  wrapperTile("incStartOnly"),
  op("tile.append", {of: $("incStartOnly"), child: wt("s", "SK")}),
  wrapperTile("noneThenIncEnd"),
  op("tile.append", {of: $("noneThenIncEnd"), child: wt("n", "K")}),
  op("tile.append", {of: $("noneThenIncEnd"), child: wt("e", "EK")}),
  st("incStartOnlyPreds", op("tile.preds", {of: $("incStartOnly")})),
  st("noneThenIncEndPreds", op("tile.preds", {of: $("noneThenIncEnd")})),
  st("children", op("list", {of: [op("tile.preds", {of: op("tile.lastChild", {of: $("incStartOnly")})}),
    op("tile.preds", {of: op("tile.lastChild", {of: $("noneThenIncEnd")})})]})),
]})

export function inputs() {
  const built: {behaviors: string[], platform: string, input: any}[] = []
  for (const c of cases) for (const v of c.variants ?? [""]) {
    const steps = c.steps(v)
    const input: any = {case: c.name, ...(v ? {variant: v} : {}), steps, out: outOf(steps)}
    built.push({behaviors: c.behaviors, platform: "linux", input})
  }
  return built
}

async function main() {
  const built = inputs()
  for (const f of built) for (const x of f.behaviors) if (!(x in ITEM)) throw new Error("gen-mut-5: unknown behavior " + x)
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  built.forEach((f, n) => {
    const input = {...f.input, engine}
    write(ITEM[f.behaviors[0]], f.behaviors, input, b.run(encode(input), 60000), "F" + String(FIRST_ID + n).padStart(4, "0"))
  })
  await b.close()
  console.log(`render gen-mut-5: ${built.length} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + built.length - 1).padStart(4, "0")}`)
}
if (process.argv[1] && fileURLToPath(import.meta.url) == process.argv[1]) main().catch(e => { console.error(e); process.exit(1) })
