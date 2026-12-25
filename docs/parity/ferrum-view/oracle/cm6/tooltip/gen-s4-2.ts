// S4 coverage generator of chunk `tooltip` (ferrum-view): the fixtures of the coverage run "coverage, tooltip"
// (docs/parity/ferrum-view/cards/spec-auditor.md), for the site mirrors/cm6/view/src/tooltip.ts:680 (`if (pos == null)
// return` in HoverPlugin.startHover). EditorView.posAtCoords with precise true answers null only for a block outside the
// viewport (mirrors/cm6/view/src/cursor.ts:212-213, posAtCoords): `view.viewport.from >= block.to ||
// view.viewport.to <= block.from`, which an empty line at the viewport's edge also meets (block.from == block.to ==
// viewport.from, or == viewport.to). Each case hovers the empty line of a document: the empty document, an empty first
// line, an empty last line, and, as the contrast, an empty line inside the viewport. It appends to
// docs/parity/ferrum-view/fixtures/tooltip.jsonl after gen-s4.ts's last fixture (fixtureWriter(path, false), ids from
// the one after the file's last); oracle/cm6/order.json runs it after gen-s4.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/tooltip/gen-s4-2.ts
// (with DRY=1 it prints the outputs and writes nothing). Each fixture is a program of interp.ts (its header documents
// every op), run in the page of tools/cm6/browser.ts, each program in a fresh document and realm, on the linux page.
// The pointer's x and y are data of the input, taken from cm6's coordsAtPos in runs of the same document this
// generator does not record (`measure`); each fixture's output repeats the rectangle it aimed at.
//
// Seed: none: every case is fixed (no draw from rng).
// Count: 4 documents times 2 variants (8 fixtures).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input, single element, many: the empty document (E.empty); a one-line and a three-line document;
//   equal and duplicate elements, the same object reused: none (no element here is a list of values);
//   adjacent, overlapping, nested: none (one hover source, one pointer position per program);
//   boundaries: the empty line at the viewport's start (E.firstLine, position 0) and at its end (E.lastLine, position
//     doc.length), and the empty line inside it (E.middleLine);
//   consumer and extreme values: none (a hover source that records its calls and answers no tooltip);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the ascii and astral (U+1D400 on the line next to the empty
//     one) variants; the empty document has no text to vary and its astral variant puts U+1D400 nowhere (the same
//     program twice is not written: E.empty runs once); line separators turn nothing in the code these cases reach;
//   100 times the typical size: none (the branch turns on the viewport's edge, not the document's size).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/tooltip.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const DRY = !!process.env.DRY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "tooltip") ITEM[r.id] = r.item_id }
let lastId = 0
for (const l of readFileSync(FIXTURES, "utf8").split("\n")) if (l.trim()) lastId = Math.max(lastId, +JSON.parse(l).id.slice(1))
const FIRST_ID = lastId + 1
const V = (...xs: string[]) => xs.map(x => "view." + x)

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const lst = (xs: any[]) => op("list", {of: xs})
class P {
  steps: any[] = []
  out: Record<string, any> = {}
  let(as: string, e: any) { this.steps.push({...e, as}); return $(as) }
  o(as: string, e: any) { const r = this.let(as, e); this.out[as] = r; return r }
  do(e: any) { this.steps.push(e) }
  adv(ms = 100) { this.do(op("clock.advance", {ms})) }
  move(x: number, y: number) { this.do(op("input.mouse", {type: "mouseMoved", x, y, button: "none"})) }
}
const V_ = $("v")
const coordsAt = (pos: number, side?: number) => op("view.coordsAtPos", {view: V_, pos, ...(side !== undefined ? {side} : {})})
const take = (log: string) => op("log.take", {of: $(log)})
const active = () => op("hover.active", {view: V_, ext: $("ext")})

const ASTRAL = "\u{1D400}"
type Doc = {doc: string, empty: number}
/** The document of each case and the position of its empty line, by variant. */
const DOCS: Record<string, Record<string, Doc>> = {
  "E.empty": {ascii: {doc: "", empty: 0}},
  "E.firstLine": {ascii: {doc: "\nabc", empty: 0}, astral: {doc: "\n" + ASTRAL + "bc", empty: 0}},
  "E.lastLine": {ascii: {doc: "abc\n", empty: 4}, astral: {doc: ASTRAL + "bc\n", empty: 5}},
  "E.middleLine": {ascii: {doc: "abc\n\ndef", empty: 4}, astral: {doc: ASTRAL + "bc\n\ndef", empty: 5}},
}
const NOTE: Record<string, string> = {
  "E.empty": "the empty document: viewport 0..0 and the line's block 0..0, so posAtCoords (precise) answers null over it and the source is not called",
  "E.firstLine": "an empty first line: its block ends at the viewport's start (0), so posAtCoords (precise) answers null over it and the source is not called",
  "E.lastLine": "an empty last line: its block starts at the viewport's end (the document's length), so posAtCoords (precise) answers null over it and the source is not called",
  "E.middleLine": "the contrast: an empty line inside the viewport, over which posAtCoords answers its position and the source is called",
}
const BEH: Record<string, string[]> = {
  "E.empty": V("HoverPlugin.startHover.B3"),
  "E.firstLine": V("HoverPlugin.startHover.B3"),
  "E.lastLine": V("HoverPlugin.startHover.B3"),
  "E.middleLine": V("HoverPlugin.startHover.B3", "HoverPlugin.startHover.B4", "HoverPlugin.activateHover.B1"),
}

async function main() {
  const errors: string[] = []
  const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
  const engine = await b.stamp("linux")
  const built: {item: string, behaviors: string[], input: any}[] = []
  for (const [name, variants] of Object.entries(DOCS)) for (const [v, {doc, empty}] of Object.entries(variants)) {
    const mountOp = op("view.mount", {doc, extensions: [$("ext")]})
    const base = [{...op("list", {of: []}), as: "calls"},
      {...op("source.make", {calls: $("calls"), answer: "value", value: null}), as: "src"},
      {...op("ext.hoverTooltip", {source: $("src"), options: {hoverTime: 10}}), as: "ext"},
      {...mountOp, as: "v"}, op("clock.advance", {ms: 100})]
    const r: any = await b.run(encode({steps: [...base, {...coordsAt(empty), as: "a"}], out: {a: $("a")}, engine}))
    if (!r || !("ok" in r)) throw new Error(`gen-s4-2: measure failed in ${name}: ${JSON.stringify(r)}`)
    const a = r.ok.a, x = a.left + 4, y = (a.top + a.bottom) / 2
    const p = new P()
    p.let("calls", lst([]))
    p.let("src", op("source.make", {calls: $("calls"), answer: "value", value: null}))
    p.let("ext", op("ext.hoverTooltip", {source: $("src"), options: {hoverTime: 10}}))
    p.let("v", mountOp); p.adv()
    p.o("aimed", coordsAt(empty))
    p.o("pos", op("view.posAtCoords", {view: V_, x, y}))
    p.move(x, y); p.adv(30)
    p.o("calls", take("calls")); p.o("active", active())
    for (const id of BEH[name]) if (!ITEM[id]) errors.push(`${name}: no behavior ${id}`)
    const input: any = {case: name + "." + v, note: NOTE[name], steps: p.steps, out: p.out}
    built.push({item: ITEM[BEH[name][0]], behaviors: BEH[name], input: encode({engine, ...input})})
  }
  if (errors.length && !DRY) throw new Error(errors.join("\n"))
  let n = FIRST_ID
  if (DRY) {
    for (const f of built) console.log(`F${String(n++).padStart(4, "0")}`, f.input.case, JSON.stringify(await b.run(f.input)))
  } else {
    const write = fixtureWriter(FIXTURES, false)
    for (const f of built) write(f.item, f.behaviors, f.input, b.run(f.input), `F${String(n++).padStart(4, "0")}`)
    console.log("last id", `F${String(n - 1).padStart(4, "0")}`)
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
