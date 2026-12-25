// S4 item 4 generator of chunk `tooltip` (ferrum-view): the fixtures the fix run (docs/parity/ferrum-view/cards/spec-auditor.md
// "tooltip, item 4") added for the cases S4 item 3's verifiers ran and no fixture recorded
// (docs/parity/ferrum-view/raw/verify-drawn-5.jsonl:63, :71, :93, :90):
//   A.* an arrow element nested in the tooltip's node, under an element of class cm-tooltip or not (createTooltip's
//       test `querySelector(".cm-tooltip > .cm-tooltip-arrow")`, mirrors/cm6/view/src/tooltip.ts:242);
//   W.* a tooltip anchored in a right-to-left line of a left-to-right editor (perLineTextDirection): the horizontal
//       formula follows view.textDirection, not the line's (tooltip.ts:337-341);
//   F.* the flip at a tie of room above and below, and one pixel to each side of it (tooltip.ts:342-347);
//   L.* the Tooltip lsp-client's hover source returns through a Promise (mirrors/cm6/lsp-client/src/hover.ts:29-45:
//       pos and end from the server's range or both the hovered pos, a create method per result, above true), read
//       by the hover host (tooltip.ts:613-618).
// It appends to docs/parity/ferrum-view/fixtures/tooltip.jsonl after gen-s4-2.ts's F0400 (fixtureWriter(path, false),
// ids from the one after the file's last); oracle/cm6/order.json runs it after gen-s4-2.ts. Run from the repository
// root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/tooltip/gen-fix.ts
// (with DRY=1 it prints the outputs and writes nothing). Each fixture is a program of interp.ts (its header documents
// every op; the ops this run added are under "Ops of S4 item 4"), run in the page of tools/cm6/browser.ts, each program
// in a fresh document and realm, on the linux page. The pointer's x and y of the L.* cases are data of the input, taken
// from cm6's coordsAtPos in runs of the same document this generator does not record; each fixture's output repeats
// the rectangle it aimed at.
//
// Seed: none: every case is fixed (no draw from rng).
// Count: A 4 nestings, W 2 (the line's direction set or not), F 4 rooms, L 2 answers, each times the ascii and astral
//   variants (24 fixtures).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input, single element, many: one tooltip per program; an arrow chain of one and of two nested elements (A.*);
//   equal and duplicate elements, the same object reused: none (no list of values here);
//   adjacent, overlapping, nested: the arrow nested one and two levels deep, its parent of class cm-tooltip or not
//     (A.*); a right-to-left line between two left-to-right ones (W.rtlLine);
//   boundaries: equal room above and below (F.tie*), one pixel more above (F.above51) and one less (F.above49); a
//     point range, pos equal to end (L.point);
//   consumer and extreme values: lsp-client's hover Tooltip, {pos, end, create, above: true} through a Promise (L.*);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the ascii and astral (U+1D400 at the start of the anchor's
//     line, the positions after it shifted by 2; in W.rtlLine a strong left-to-right character in the right-to-left
//     line) variants; line separators turn nothing in the code these cases reach (gen.ts's variants
//     cover them);
//   100 times the typical size: none (the branches turn on the node's structure, the direction and the rooms, not on
//     the document's size).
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
const rec = (o: any) => op("record", {of: o})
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
const box = (name: string, a: any = {}) => op("create.box", {name, ...a})
const tip = (pos: number, create: any, options?: any) => op("tooltip.make", {pos, create, ...(options ? {options} : {})})
const show = (t: any) => op("ext.showTooltip", {tooltip: t})
const styles = () => op("tooltips.styles", {view: V_})
const coordsAt = (pos: number) => op("view.coordsAtPos", {view: V_, pos})
const plugin = () => op("tooltipPlugin.state", {view: V_})

const ASTRAL = "\u{1D400}"
const DOC_P = "one two three\nfour five six\nseven eight\nnine"
const DOC_H = "hello world\nsecond line here\nthird"
/** DOC_P with `pre` at the start of line 2 (the anchor's line in the W cases). */
const docP2 = (pre: string) => "one two three\n" + pre + "four five six\nseven eight\nnine"
/** DOC_H with `pre` at the start of line 2 (the hovered line in the L cases). */
const docH2 = (pre: string) => "hello world\n" + pre + "second line here\nthird"
/** The variants: the text inserted before the anchor on its line, and the shift it gives the positions after it. */
const VARIANTS = [{name: "ascii", pre: "", sh: 0}, {name: "astral", pre: ASTRAL, sh: 2}]

type Case = {name: string, note: string, behaviors: string[], build: (pre: string, sh: number) => Promise<P>}
const cases: Case[] = []

// A: the arrow nested in the node (tooltip.ts:242)
const NESTINGS: [string, string[], string][] = [
  ["A.underCmTooltip", ["cm-tooltip"], "a child div.cm-tooltip holding div.cm-tooltip-arrow: the selector matches the nested arrow, so no arrow is appended"],
  ["A.underPlain", ["plain"], "a child div.plain holding div.cm-tooltip-arrow: the selector does not match it, so an arrow is appended as the node's last child"],
  ["A.deepUnderCmTooltip", ["plain", "cm-tooltip"], "div.plain > div.cm-tooltip > div.cm-tooltip-arrow, two levels below the node: the selector matches, so no arrow is appended"],
  ["A.grandchildOfCmTooltip", ["cm-tooltip", ""], "div.cm-tooltip > div > div.cm-tooltip-arrow: the arrow's parent has no class cm-tooltip, so the selector does not match and an arrow is appended"],
]
for (const [name, chain, note] of NESTINGS) cases.push({name, note: note + "; tooltip {pos 5, arrow true} on line 1", behaviors: V("tooltipPlugin.createTooltip.B2"),
  build: async (pre, sh) => {
    const p = new P()
    p.let("v", op("view.mount", {doc: pre + DOC_P, extensions: [show(tip(5 + sh, box("t", {width: 60, height: 20, arrowUnder: chain}), {arrow: true}))]})); p.adv()
    p.o("styles", styles())
    p.o("arrowRect", op("tooltips.arrowRect", {view: V_, index: 0}))
    return p
  }})

// W: a right-to-left line in a left-to-right editor (tooltip.ts:337-341)
for (const rtl of [true, false]) cases.push({name: rtl ? "W.rtlLine" : "W.ltrLine",
  note: rtl ? "perLineTextDirection, line 2 styled direction: rtl, a 100 px box anchored at line 2's third position: the view's textDirection is LTR (0) while the line's is RTL (1), and left is the left-to-right formula's"
    : "the contrast: the same program without the line's direction",
  behaviors: V("tooltipPlugin.writeMeasure.B3"),
  build: async (pre, sh) => {
    const p = new P(), lineStart = 14, pos = 16 + sh
    const exts = [show(tip(pos, box("t", {width: 100, height: 20}))), op("ext.perLineTextDirection")]
    if (rtl) exts.push(op("ext.lineAttributes", {at: lineStart, attrs: {style: "direction: rtl"}}))
    p.let("v", op("view.mount", {doc: docP2(pre), extensions: exts})); p.adv()
    p.o("direction", op("view.metrics", {view: V_}))
    p.o("lineDirection", op("view.textDirectionAt", {view: V_, pos}))
    p.o("anchor", coordsAt(pos))
    p.o("styles", styles())
    p.o("rects", op("tooltips.rects", {view: V_}))
    return p
  }})

// F: the flip at a tie of room (tooltip.ts:342-347). The anchor comes from getCoords, the space from tooltipSpace.
const ROOMS: [string, boolean, number, string][] = [
  ["F.tieFromBelow", false, 50, "anchor {top 50, bottom 60}, space 0..110, room 50 above and 50 below, the node does not fit below: starting below it flips above"],
  ["F.tieFromAbove", true, 50, "the same rooms, starting above: it does not fit above and stays above"],
  ["F.above51", false, 51, "anchor {top 51, bottom 61}, space 0..111: 51 above, 50 below; starting below it flips above"],
  ["F.above49", false, 49, "anchor {top 49, bottom 59}, space 0..109: 49 above, 50 below; starting below it stays below"],
]
for (const [name, above, top, note] of ROOMS) cases.push({name, note: note + " (a box of 100 by 60 inside the node's 1 px border)",
  behaviors: V("Tooltip.above.B1"),
  build: async (pre, sh) => {
    const p = new P()
    p.let("anchor", op("cell.make", {value: {left: 100, right: 100, top, bottom: top + 10}}))
    p.let("space", op("cell.make", {value: {left: 0, top: 0, right: 800, bottom: top + 10 + 50}}))
    p.let("calls", op("list", {of: []}))
    const create = box("t", {width: 100, height: 60, getCoords: op("fn.coords", {cell: $("anchor"), calls: $("calls")})})
    p.let("v", op("view.mount", {doc: pre + DOC_P, extensions: [show(tip(5 + sh, create, {above})),
      op("ext.tooltips", {config: rec({tooltipSpace: op("fn.space", {cell: $("space")})})})]})); p.adv()
    p.o("styles", styles())
    p.o("plugin", plugin())
    p.o("calls", op("log.take", {of: $("calls")}))
    return p
  }})

// L: lsp-client's hover Tooltip through a Promise (lsp-client hover.ts:29-45)
async function aim(b: any, engine: any, doc: string, pos: number) {
  const r: any = await b.run(encode({steps: [{...op("view.mount", {doc, extensions: []}), as: "v"}, op("clock.advance", {ms: 100}), {...coordsAt(pos), as: "a"}],
    out: {a: $("a")}, engine}))
  if (!r || !("ok" in r)) throw new Error(`gen-fix: aim failed: ${JSON.stringify(r)}`)
  return r.ok.a
}
let B: any, ENGINE: any
for (const point of [false, true]) cases.push({name: point ? "L.point" : "L.range",
  note: point ? "the server gives no range: pos and end are both the hovered position (line 2, its fifth position)"
    : "the server's range runs from line 2's start to the end of its word \"second\", the pointer over the word's fifth position",
  behaviors: V("Tooltip.above.B1", "Tooltip.pos.B1", "Tooltip.end.B1", "Tooltip.create.B1", "showHoverTooltipHost.B2"),
  build: async (pre, sh) => {
    const hovered = 16 + sh, from = point ? hovered : 12, to = point ? hovered : 18 + sh
    const a = await aim(B, ENGINE, docH2(pre), hovered)
    const x = a.left + 2, y = (a.top + a.bottom) / 2
    const p = new P()
    p.let("calls", op("list", {of: []}))
    p.let("src", op("source.make", {calls: $("calls"), answer: "promise",
      tips: [{pos: from, end: to, create: box("lsp", {width: 60, height: 10}), options: {above: true}}]}))
    p.let("ext", op("ext.hoverTooltip", {source: $("src"), options: {hoverTime: 10}}))
    p.let("v", op("view.mount", {doc: docH2(pre), extensions: [$("ext")]})); p.adv()
    p.o("aimed", coordsAt(hovered))
    p.move(x, y); p.adv(20); p.move(x, y); p.adv(100)
    p.o("calls", op("log.take", {of: $("calls")}))
    p.o("active", op("hover.active", {view: V_, ext: $("ext")}))
    p.o("host", op("hover.hostInfo", {view: V_}))
    p.o("styles", styles())
    p.o("plugin", plugin())
    return p
  }})

async function main() {
  const errors: string[] = []
  const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
  const engine = await b.stamp("linux")
  B = b; ENGINE = engine
  const built: {item: string, behaviors: string[], input: any}[] = []
  for (const c of cases) for (const v of VARIANTS) {
    const p = await c.build(v.pre, v.sh)
    for (const id of c.behaviors) if (!ITEM[id]) errors.push(`${c.name}: no behavior ${id}`)
    const input: any = {case: c.name + "." + v.name, note: c.note + (v.sh ? "; astral variant: U+1D400 before the anchor on its line (line 1 in A and F, line 2 in W and L), the positions after it shifted by 2" : ""), steps: p.steps, out: p.out}
    built.push({item: ITEM[c.behaviors[0]], behaviors: c.behaviors, input: encode({engine, ...input})})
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
