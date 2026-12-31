// Generator of chunk `view` (ferrum-view), run "input lengths" (docs/parity/ferrum-view/cards/spec-auditor.md "input
// lengths: input, tooltip, view", item 10): one transaction that shortens the document and scrolls to a position of the
// document before it. It appends to docs/parity/ferrum-view/fixtures/view.jsonl after gen-combo.ts's F0613
// (fixtureWriter(path, false), ids from F0614); oracle/cm6/order.json runs it last. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/view/gen-fix-2.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op), run in the linux page of
// tools/cm6/browser.ts, each program in a fresh document and realm.
//
// Seed: none: every case is fixed (no draw from rng). Count: the constant COUNT, checked at the end.
// Cases (the program of probe-editorview-shrink.ts, carried on): the document "0123456789", a transaction that deletes
//   5..10 with EditorView.scrollIntoView(target) in it; then, each captured: a geometry query before the frame, the
//   frame, a query with no measure scheduled, another frame and a query with one, an insertion at 2, the
//   same with a target at 1 in it (the document after them), a change of the selection alone, a new target at 1 without a change, a frame, a query and the insertion
//   again, and the target after each step.
//   Shrink.pastNewEnd: the target 8 (6 and 7 are the same case), past the new end 5; Shrink.atOldEnd: 10;
//   Shrink.pastOldEnd: 99, which clip lowers to 10; Shrink.atNewEnd: 5, the last target that does not fail.
// Variants: "ascii"; "bmp": é in place of 1 (one unit, two bytes); "astral": U+1D400 in place of 1 (two units, four
//   bytes: every later position is one more).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: not applicable (a document that shortens is not empty); single element / many: one transaction, one
//     effect; equal and duplicate elements: the target at the end of either document; adjacent, overlapping, nested,
//     unsorted input: not applicable (one position);
//   boundaries: the target at the new end, at the old end and past it;
//   consumer and extreme values: 99 on a document of 10;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the first three (a position past the end reads no line break);
//   100 times the typical size: not applicable (the length alone is compared).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/view.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 614
const COUNT = 8
const DRY = !!process.env.DRY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "view") ITEM[r.id] = r.item_id }

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const cap = (as: string, e: any) => st(as, op("capture", {do: e}))
const frame = (as: string) => cap(as, op("clock.advance", {ms: 50}))
const target = (as: string) => st(as, op("view.internal", {view: V, field: "scrollTarget"}))
const query = (as: string) => cap(as, op("view.coordsAtPos", {view: V, pos: 0}))
const scroll = (pos: number) => op("effect.scrollIntoView", {pos})
const dispatch = (spec: any) => op("view.dispatch", {view: V, args: [spec]})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "view"})
  const engine = await b.stamp("linux")
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const shrink = (name: string, at: number, variant: string) => {
    const c = {ascii: "1", bmp: "é", astral: "\u{1D400}"}[variant]!, d = c.length - 1
    const insert = dispatch({changes: {from: 2 + d, insert: "x"}})
    const steps = [
      st("v", op("view.create", {config: {doc: `0${c}23456789`, extensions: [], parent: true}})), op("clock.advance", {ms: 50}),
      cap("r0", dispatch(op("record", {of: {changes: {from: 5 + d, to: 10 + d}, effects: scroll(at + d)}}))), target("t0"), st("d0", op("view.doc", {view: V})),
      query("q0"), target("t1"), frame("f1"), query("q1"), op("view.requestMeasure", {view: V}), frame("f2"), op("view.requestMeasure", {view: V}), query("q2"), target("t2"),
      cap("i0", insert), cap("c0", dispatch(op("record", {of: {changes: {from: 2 + d, insert: "x"}, effects: scroll(1)}}))), st("d1", op("view.doc", {view: V})), cap("s0", dispatch({selection: {anchor: 1}})), st("sel", op("view.selection", {view: V})), target("t3"),
      cap("n0", dispatch(op("record", {of: {effects: scroll(1)}}))), target("t4"), frame("f3"), query("q3"), cap("i1", insert), st("d2", op("view.doc", {view: V})), target("t5"),
    ]
    const input = {steps, out: {
      dispatch: $("r0"), target: $("t0"), doc: $("d0"), queryBeforeFrame: $("q0"), targetAfterQuery: $("t1"), frame: $("f1"), queryNoMeasure: $("q1"),
      nextFrame: $("f2"), queryMeasureScheduled: $("q2"), targetAfterFrames: $("t2"), insert: $("i0"), insertWithTarget: $("c0"), docAfterInserts: $("d1"),
      select: $("s0"), selection: $("sel"), targetAfterSelect: $("t3"), newTarget: $("n0"), targetReplaced: $("t4"), frameAfter: $("f3"), queryAfter: $("q3"),
      insertAfter: $("i1"), docAfter: $("d2"), targetAfter: $("t5"),
    }, case: name, variant, engine}
    const id = "F" + String(FIRST_ID + n++).padStart(4, "0"), behaviors = ["view.EditorView.update.B13", "view.EditorView^scrollIntoView.B1"]
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-fix-2: unknown behavior " + x)
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, variant, JSON.stringify(r))))
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
  }
  for (const variant of ["ascii", "bmp", "astral"]) shrink("Shrink.pastNewEnd", 8, variant)
  for (const variant of ["ascii", "astral"]) shrink("Shrink.atOldEnd", 10, variant)
  shrink("Shrink.pastOldEnd", 99, "ascii")
  for (const variant of ["ascii", "astral"]) shrink("Shrink.atNewEnd", 5, variant)
  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-fix-2: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
