// S4 item 4 generator of chunk `render` (ferrum-view), part 1's fixer (docs/parity/ferrum-view/cards/spec-auditor.md
// "render part 1, item 4"): the fixtures of the cases S4 item 3's verifier ran and no fixture recorded.
//   Fix.forwardBoundary (docs/parity/ferrum-view/raw/verify-1/verify-contracts-render.jsonl:8, contracts:render:8): which side
//     of the 5-position windows of TileUpdate.forward (mirrors/cm6/view/src/buildtile.ts:578-585) a zero-length widget
//     falls on: a mark added over [15, 15 + L) of 60 "a" with one eq widget A (side 1) at w; the widget keeps its tile
//     when the old one was cached, and is drawn again (toDOM, then destroy of the old one) when it was not.
//   Fix.clusterClasses (verify-contracts-render.jsonl:10 and :16, contracts:render:10 and :16): coordsForChar at every
//     code point start of lines holding one character of each advance class of tools/cm6/browser/font-classes.json
//     between "a" and "b": U+1D400 (astral, box 8), two Arabic letters U+0628 (box 8 each, two clusters), U+4E2D
//     (wide), U+AC00 (a Hangul syllable, wide), U+1100 U+1161 (a Hangul jamo pair: one cluster, wide + zero), U+05D0
//     (Hebrew, box) and U+1F600 (emoji, wide).
// It appends to docs/parity/ferrum-view/fixtures/render.jsonl after gen-s4-4.ts's F0962 (fixtureWriter(path, false),
// ids from F0963); oracle/cm6/order.json runs it after gen-s4-4.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-fix.ts
// Each fixture is a program of interp.ts (its header documents every op; this generator adds none), run in the page of
// tools/cm6/browser.ts (linux), each program in a fresh document and realm. A program of Fix.forwardBoundary mounts one
// view per widget position, one after the other, destroying each before the next.
//
// Seed: none: every case is fixed (no draw from rng). Variants: Fix.forwardBoundary "ascii" and "astral" (the astral
// document puts a first line holding U+1D400 before the 60 "a", moving every position by 3); Fix.clusterClasses is
// one document holding every class. Count: printed at the end of the run (3 lengths times 2 variants, plus 1).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: not applicable (each update changes one range of at least 10 positions; each line holds characters);
//   single element / many: one widget per view; one to two clusters per measured character;
//   equal and duplicate elements: the widget of the update is the same object as the old one (eq true);
//   adjacent, overlapping, nested: a widget at the range's start + 5 and end - 5 and one position on either side;
//     two adjacent Arabic letters of the same class;
//   boundaries: L 10 (the last length cached whole) and 11 (the first split into windows), 20; w at from + 4, + 5,
//     + 6 and to - 6, - 5, - 4;
//   consumer and extreme values: none of the cases turns on a consumer value;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral variants of Fix.forwardBoundary; BMP
//     non-ASCII (Arabic, CJK, Hangul, Hebrew) and astral (U+1D400, U+1F600) in Fix.clusterClasses; the line breaks
//     are crossed by gen-2.ts (TB.lineBreaks.*), which no code these cases reach turns on;
//   100 times the typical size: not applicable (the window is 5 positions whatever the document's size; a cluster's
//     measure is one range).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"

const FIXTURES = "docs/parity/ferrum-view/fixtures/render.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 963
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "render") ITEM[r.id] = r.item_id }
/** "TileUpdate.forward.B1" -> "view.TileUpdate.forward.render.B1" */
const V = (...xs: string[]) => xs.map(x => { const i = x.lastIndexOf(".B"); return `view.${x.slice(0, i)}.render${x.slice(i)}` })

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const adv = (ms = 100) => op("clock.advance", {ms})
const take = (log: string) => op("log.take", {of: $(log)})
const rec = (o: any) => op("record", {of: o})
const vw = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const dispatch = (spec: any) => op("view.dispatch", {view: vw, spec})
const dr = (d: any, from: number, to?: number) => op("deco.range", to === undefined ? {of: d, from} : {of: d, from, to})
const mk = (from: number, to: number, spec: any) => dr(op("deco.mark", {spec}), from, to)
const wd = (pos: number, w: any, side: number) => dr(op("deco.widget", {widget: w, side}), pos)
const A = "\u{1D400}"
const pre = (v: string) => v == "astral" ? A + "\n" : ""
const sh = (v: string) => (n: number) => v == "astral" ? n + 3 : n
const mount = (doc: any, extensions: any[] = []) => [st("v", op("view.mount", {doc, extensions})), adv()]

type Case = {name: string, behaviors: string[], platforms?: string[], variants?: string[], steps: (v: string) => any[]}
export const cases: Case[] = []
const C = (c: Case) => cases.push(c)
const HIDDEN = ["v", "log", "fld", "snap", "wA", "dA", "positions"]
export const outOf = (steps: any[]) => Object.fromEntries(steps.filter(s => s && s.as && !HIDDEN.includes(s.as)).map(s => [s.as, $(s.as)]))
const AA = ["ascii", "astral"]

// ---- buildtile.ts:578-585: forward(from, to) over a mark added at [15, 15 + L); for L <= 10 every tile passed is
// cached (:580); otherwise advance(5, -1) caches the first 5 positions without the zero-length tiles at from + 5
// (:582), the middle is passed uncached with side -1 (:583), and advance(5, side) caches the last 5 positions from
// to - 5, the zero-length tiles there included (:584)
const FROM = 15
const forwardCase = (len: number, ws: number[], behaviors: string[]) => C({name: `Fix.forwardBoundary.L${len}`, variants: AA, behaviors, steps: v => {
  const p = sh(v)
  return ws.flatMap(w => [
    L(),
    st("wA", op("widget.make", {log: $("log"), cls: "inline", name: "A"})),
    st("dA", wd(p(w), $("wA"), 1)),
    st("fld", op("decoField.make", {init: [$("dA")]})),
    ...mount(pre(v) + "a".repeat(60), [op("decoField.ext", {of: $("fld")})]),
    st(`w${w}Drawn`, take("log")),
    st("snap", op("view.tileSnapshot", {view: vw})),
    dispatch(rec({effects: op("decoField.set", {of: $("fld"), ranges: [$("dA"), mk(p(FROM), p(FROM + len), {class: "m"})]})})), adv(),
    st(`w${w}Calls`, take("log")),
    st(`w${w}Kept`, op("view.tilesKept", {view: vw, since: $("snap")})),
    op("view.destroy", {view: vw}),
    st(`w${w}Destroyed`, take("log")),
  ])
}})
forwardCase(10, [19, 20, 21], V("TileUpdate.forward.B1"))
forwardCase(11, [19, 20, 21, 22], V("TileUpdate.forward.B2"))
forwardCase(20, [19, 20, 21, 29, 30, 31], V("TileUpdate.forward.B2"))

// ---- docview.ts:382-389: coordsForChar measures the cluster [offset, findClusterBreak(text, offset)); the box the
// test font gives each class (tools/cm6/browser/font-classes.json: zero 0, box 8, wide 16 px per code point)
const CLASS_LINES = ["a" + A + "b", "aببb", "a中b", "a가b", "a가b", "aאb", "a\u{1F600}b"]
C({name: "Fix.clusterClasses", variants: ["astral"], behaviors: V("DocView.coordsForChar.B3"), steps: () => {
  const starts: number[] = []
  let at = 0
  for (const line of CLASS_LINES) {
    for (let i = 0; i < line.length; i += line.codePointAt(i)! > 0xffff ? 2 : 1) starts.push(at + i)
    at += line.length + 1
  }
  return [
    ...mount(CLASS_LINES.join("\n")),
    st("positions", op("let", {value: starts})),
    st("rects", op("let", {value: op("map", {over: $("positions"), as: "pos", do: op("docView.coordsForChar", {view: vw, pos: $("pos")})})})),
  ]
}})

export function inputs() {
  const built: {behaviors: string[], input: any, platform: string}[] = []
  for (const c of cases) for (const platform of c.platforms ?? ["linux"]) for (const v of c.variants ?? [""]) {
    const steps = c.steps(v)
    const input: any = {case: c.name, ...(v ? {variant: v} : {}), ...(platform != "linux" ? {platform} : {}), steps, out: outOf(steps)}
    built.push({behaviors: c.behaviors, input, platform})
  }
  return built
}

async function main() {
  const built = inputs()
  for (const f of built) for (const x of f.behaviors) if (!(x in ITEM)) throw new Error("gen-fix: unknown behavior " + x)
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const engines: Record<string, any> = {}
  for (const pl of new Set(built.map(f => f.platform))) engines[pl] = await b.stamp(pl as any)
  const write = fixtureWriter(FIXTURES, false)
  built.forEach((f, n) => {
    const input = {...f.input, engine: engines[f.platform]}
    write(ITEM[f.behaviors[0]], f.behaviors, input, b.run(encode(input), 60000), "F" + String(FIRST_ID + n).padStart(4, "0"))
  })
  await b.close()
  console.log(`render gen-fix: ${built.length} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + built.length - 1).padStart(4, "0")}`)
}
if (process.argv[1] && fileURLToPath(import.meta.url) == process.argv[1]) main().catch(e => { console.error(e); process.exit(1) })
