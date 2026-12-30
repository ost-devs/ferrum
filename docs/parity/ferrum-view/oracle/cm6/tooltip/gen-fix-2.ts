// Generator of chunk `tooltip` (ferrum-view), run "input fix" (docs/parity/ferrum-view/cards/spec-auditor.md "input fix:
// input, tooltip", items 8 to 10): a tooltip that stands after an astral character of its line, for the three behaviors
// whose fixtures held a position and no astral input. It appends to docs/parity/ferrum-view/fixtures/tooltip.jsonl after
// gen-combo.ts's F0723 (fixtureWriter(path, false), ids from F0724); oracle/cm6/order.json runs it last. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/tooltip/gen-fix-2.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op), run in the linux page of
// tools/cm6/browser.ts, each program in a fresh document and realm.
//
// Seed: none: every case is fixed (no draw from rng). Count: the constant COUNT, checked at the end.
// Cases: the document is U+1D400, then "ne two three" and three more lines; the tooltip is at 6 (UTF-16), after U+1D400
// and "ne t", where the position 5 of gen.ts's place.* cases stands in the ASCII document:
//   astral.getCoordsOutside: getCoords gives a rectangle left of the visible area; clip absent: hidden;
//   astral.getCoordsOutsideNoClip: the same with clip: false: placed (the lint gutter tooltip's shape);
//   astral.outsideSpace: no getCoords, an anchor from coordsAtPos left of the space: hidden.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: not applicable (a position after an astral character needs text); single element / many: one tooltip,
//     the others are gen.ts's; equal and duplicate elements, adjacent, overlapping, nested, unsorted input: not
//     applicable (one tooltip); boundaries: gen.ts's place.* cases;
//   consumer and extreme values: clip: false with getCoords (mirrors/cm6/lint/src/lint.ts:867-870);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: astral; ASCII is gen.ts's cases of the same programs; the
//     others not applicable (the behaviors read the position alone);
//   100 times the typical size: not applicable (one tooltip).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/tooltip.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 724
const COUNT = 3
const DRY = !!process.env.DRY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "tooltip") ITEM[r.id] = r.item_id }

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const DOC = "\u{1D400}ne two three\nfour five six\nseven eight\nnine", POS = 6
const OUTSIDE = {left: -20, right: -4, top: 6, bottom: 24}

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
  const engine = await b.stamp("linux")
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const F = (behaviors: string[], name: string, o: {coords?: any, options?: any, extensions?: any[]}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-fix-2: unknown behavior " + x)
    const steps = [
      st("log", op("list", {of: []})), st("calls", op("list", {of: []})),
      ...(o.coords ? [st("cell", op("cell.make", {value: o.coords}))] : []),
      st("t", op("tooltip.make", {pos: POS, create: op("create.box", {name: "t", width: 100, height: 40, log: $("log"), methods: ["positioned"],
        ...(o.coords ? {getCoords: op("fn.coords", {cell: $("cell"), calls: $("calls")})} : {})}), ...(o.options ? {options: o.options} : {})})),
      st("v", op("view.mount", {doc: DOC, extensions: [op("ext.showTooltip", {tooltip: $("t")}), ...(o.extensions ?? [])]})),
      op("clock.advance", {ms: 100}),
      st("anchor", op("view.coordsAtPos", {view: $("v"), pos: POS})),
      st("s", op("tooltips.styles", {view: $("v")})), st("log2", op("log.take", {of: $("log")})),
    ]
    const input = {steps, out: {anchor: $("anchor"), styles: $("s"), log: $("log2"), calls: $("calls")}, case: name, engine}
    const id = "F" + String(FIRST_ID + n++).padStart(4, "0")
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, JSON.stringify(r))))
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
  }
  F(["view.TooltipView.getCoords.B1", "view.Tooltip.clip.B1", "view.Outside.B1"], "astral.getCoordsOutside", {coords: OUTSIDE})
  F(["view.TooltipView.getCoords.B1", "view.Tooltip.clip.B1"], "astral.getCoordsOutsideNoClip", {coords: OUTSIDE, options: {clip: false}})
  F(["view.Tooltip.clip.B1", "view.Outside.B1"], "astral.outsideSpace", {extensions: [op("ext.tooltips", {config: op("record", {of: {
    tooltipSpace: op("fn.space", {cell: op("cell.make", {value: {left: 300, top: 0, right: 800, bottom: 600}})})}})})]})
  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-fix-2: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
