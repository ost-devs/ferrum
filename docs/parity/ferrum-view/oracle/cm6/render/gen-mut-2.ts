// S4 survivor generator of chunk `render` (ferrum-view), part 3 (docs/parity/ferrum-view/cards/spec-auditor.md "render
// part 3, survivors: buildtile.ts lines 415 to 631"): the cases that kill T8's surviving mutants of
// mirrors/cm6/view/src/buildtile.ts from line 415 (raw/render-mutants.jsonl), each shown killed with
// `python3 tools/spec_mutants.py ferrum-view render --ids <id> --cut 30 --min-ms 60000 --write`.
//   Mut.wrapperEnteredMidLine (row 266, buildtile.ts:501 `tile instanceof MarkTile`): a change inside the first line
//     of a block wrapper that covers the document makes the first preserve enter the wrapper tile and then the line;
//     entering the wrapper leaves the active marks empty, so the preserved text before the change is drawn straight
//     in the line, with no mark tile around it.
//   Mut.changeInsideBlockRangeNonIncEnd (row 305, buildtile.ts:574 `!this.openWidget`): an insertion inside a block
//     replacement whose end is not inclusive (`inclusiveEnd: false`, so its widget tile has no IncEnd flag and does
//     not cover the position after it) ends the emitted range inside the replacement; no line is started after the
//     widget, and the preserve that follows lengthens the widget (continueWidget).
// It appends to docs/parity/ferrum-view/fixtures/render.jsonl after gen-mut.ts's F0994 (fixtureWriter(path, false),
// ids from F0995); oracle/cm6/order.json runs it after gen-mut.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-mut-2.ts
// Each fixture is a program of interp.ts (its header documents every op; this generator adds none), run in the page of
// tools/cm6/browser.ts (linux), each program in a fresh document and realm.
//
// Seed: none: every case is fixed (no draw from rng). Variants: "ascii", "bmp" (U+00E9) and "astral" (U+1D400): the
// positions of the wrapper, the replacement and the insertion are measured on the document's text. Count: printed at
// the end of the run (6).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: none of these decisions turns on an empty document or range (an empty range never reaches a preserve
//     of a wrapper or an emit inside a replacement);
//   single element / many: one wrapper over two lines; one block replacement over two lines;
//   equal and duplicate elements: not applicable (one wrapper, one replacement);
//   adjacent, overlapping, nested: the wrapper nests the lines (Mut.wrapperEnteredMidLine); the insertion lies inside
//     the replacement (Mut.changeInsideBlockRangeNonIncEnd);
//   boundaries: the insertion one character after the wrapper's first line start; the replacement's non-inclusive end
//     at a line's end;
//   consumer and extreme values: none of these decisions turns on a consumer value (no package of mirrors/cm6 builds
//     block wrappers; block replacements with inclusiveEnd false are the decoration ops' own);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii, bmp and astral variants; the line breaks are crossed
//     by gen-2.ts (TB.lineBreaks.*), which no decision here turns on;
//   100 times the typical size: not applicable (the decisions are per tile, not per length).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"

const FIXTURES = "docs/parity/ferrum-view/fixtures/render.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 995
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "render") ITEM[r.id] = r.item_id }

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const adv = (ms = 100) => op("clock.advance", {ms})
const mount = (doc: any, extensions: any[] = []) => [st("v", op("view.mount", {doc, extensions})), adv()]
const dispatch = (spec: any) => op("view.dispatch", {view: $("v"), spec})
const wid = (name: string, cls = "inline") => op("widget.make", {log: $("log"), cls, name})
const range = (deco: any, from: number, to?: number) => op("deco.range", {of: deco, from, ...(to !== undefined ? {to} : {})})
const tiles = op("view.tiles", {view: $("v")})
// one character of the variant's text class
const ch = (v: string, c: string) => v == "astral" ? "\u{1D400}" : v == "bmp" ? "é" : c

type Case = {name: string, behaviors: string[], variants?: string[], platform?: string, steps: (v: string) => any[]}
export const cases: Case[] = []
const C = (c: Case) => cases.push(c)
const HIDDEN = ["v", "log", "f", "snap"]
export const outOf = (steps: any[]) => Object.fromEntries(steps.filter(s => s && s.as && !HIDDEN.includes(s.as)).map(s => [s.as, $(s.as)]))

// ---- buildtile.ts:496-502: entering a composite tile that is neither a line nor a mark (a block wrapper) caches it
// and leaves activeMarks as it is; the preserve of [0, insertion) enters the wrapper (longer than the stretch), then
// the first line, and adds the text before the insertion with the active marks (none)
C({name: "Mut.wrapperEnteredMidLine", variants: ["ascii", "bmp", "astral"], behaviors: ["view.TileUpdate.preserve.render.B10", "view.TileUpdate.preserve.render.B9"], steps: v => {
  const first = ch(v, "a"), doc = first + ch(v, "b") + "\n" + ch(v, "c") + ch(v, "d")
  const set = op("wrapper.set", {of: [op("wrapper.range", {of: op("wrapper.create", {spec: {tagName: "section"}}), from: 0, to: doc.length})]})
  return [
    op("list", {of: [], as: "log"}),
    ...mount(doc, [op("ext.facet", {facet: "blockWrappers", value: set})]),
    st("tiles", tiles),
    st("snap", op("view.tileSnapshot", {view: $("v")})),
    dispatch({changes: {from: first.length, insert: "?"}}), adv(),
    st("editTiles", tiles),
    st("editKept", op("view.tilesKept", {view: $("v"), since: $("snap")})),
  ]
}})

// ---- buildtile.ts:573-574: an emitted range that ends inside a point decoration sets openWidget and starts no line at
// its end; with inclusiveEnd false the block widget has no IncEnd flag, so blockPosCovered (buildtile.ts:226-229) is
// false after it and only openWidget keeps a line from being started there
C({name: "Mut.changeInsideBlockRangeNonIncEnd", variants: ["ascii", "bmp", "astral"], behaviors: ["view.TileUpdate.emit.render.B13", "view.TileUpdate.emit.render.B12", "view.TileUpdate.emit.render.B4", "view.TileUpdate.preserve.render.B2"], steps: v => {
  const line = (a: string, b: string) => a + b + ch(v, "x")
  const l1 = line("o", "n"), l2 = line("t", "w"), l3 = line("t", "h"), l4 = line("f", "o")
  const doc = [l1, l2, l3, l4].join("\n")
  const from = l1.length + 1, to = from + l2.length + 1 + l3.length, at = from + 2
  return [
    op("list", {of: [], as: "log"}),
    op("decoField.make", {init: [range(op("deco.replace", {widget: wid("A", "block"), block: true, inclusiveEnd: false}), from, to)], as: "f"}),
    ...mount(doc, [op("decoField.ext", {of: $("f")})]),
    st("tiles", tiles),
    st("snap", op("view.tileSnapshot", {view: $("v")})),
    dispatch({changes: {from: at, insert: "ZZ"}}), adv(),
    st("editTiles", tiles),
    st("editKept", op("view.tilesKept", {view: $("v"), since: $("snap")})),
    st("editCalls", op("log.take", {of: $("log")})),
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
  for (const f of built) for (const x of f.behaviors) if (!(x in ITEM)) throw new Error("gen-mut-2: unknown behavior " + x)
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const engines: Record<string, any> = {}
  for (const pl of new Set(built.map(f => f.platform ?? "linux"))) engines[pl] = await b.stamp(pl as any)
  const write = fixtureWriter(FIXTURES, false)
  built.forEach((f, n) => {
    const input = {...f.input, engine: engines[f.platform ?? "linux"]}
    write(ITEM[f.behaviors[0]], f.behaviors, input, b.run(encode(input), 60000), "F" + String(FIRST_ID + n).padStart(4, "0"))
  })
  await b.close()
  console.log(`render gen-mut-2: ${built.length} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + built.length - 1).padStart(4, "0")}`)
}
if (process.argv[1] && fileURLToPath(import.meta.url) == process.argv[1]) main().catch(e => { console.error(e); process.exit(1) })
