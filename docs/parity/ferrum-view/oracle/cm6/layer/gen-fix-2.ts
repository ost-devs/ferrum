// Generator of chunk `layer` (ferrum-view), run "what the design's readers found" (docs/parity/ferrum-view/cards/
// spec-auditor.md, the section of that name, item 6): one marker object whose `eq` is false, given to a layer again
// (mirrors/cm6/view/src/layer.ts:215-217, sameMarker; :270-291, LayerView.draw). It appends to
// docs/parity/ferrum-view/fixtures/layer.jsonl after gen-combo.ts's F0519 (fixtureWriter(path, false), ids from F0520);
// oracle/cm6/order.json runs it last. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/layer/gen-fix-2.ts
// With DRY=1 it prints each case's output and writes nothing (ONLY=<regular expression>: the cases whose name matches).
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts (linux),
// each program in a fresh document and realm: a layer draws the markers of a box, then is measured twice more, the box
// holding the same list, then a new list of the same marker objects. Each stage gives the calls the markers received (eq,
// update, draw, in their order) and the layer's elements.
//
// Cases: O.same.<what the markers answer>: eq false with an update that takes the element, one that refuses it, and none; eq
// true (the other side); several: two markers of which the first is equal and the second is not; the same object twice in
// the list.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the layer starts with no marker drawn (the first stage); single element / many: one marker and two;
//   equal and duplicate elements: the same object twice in one list (O.same.twice), the same list again, a new list;
//   adjacent, overlapping, nested; unsorted input; boundaries: nothing in this code depends on a marker's place;
//   consumer and extreme values: an eq that is never true, an update that returns false, no update;
//   text classes: no position of the document enters this code; the document is "a";
//   100 times the typical size: O.same.many, 200 markers of which the last alone is not equal.
//
// Seed: none: every case is fixed (no draw from rng). Count: 7 fixtures, F0520 to F0526.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/layer.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 520, COUNT = 7
const DRY = !!process.env.DRY, ONLY = process.env.ONLY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "layer") ITEM[r.id] = r.item_id }

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v"), REC = $("rec")

type Marker = {id: string, eq: boolean, upd: boolean | null}
/** `list`: the marker names of the layer's list, in order, each one object however often it is named. */
function program(markers: Marker[], list: string[]) {
  const given = op("list", {of: list.map(id => $(id))})
  const stage = (as: string, ...does: any[]) => [...does, op("view.dispatch", {view: V, spec: {}}), op("clock.advance", {ms: 100}),
    st(as, op("record", {of: {calls: op("recorder.take", {of: REC}), kids: op("view.layerKids", {view: V, cls: "drawn"})}}))]
  const steps = [st("rec", op("recorder.make")), ...markers.map(m => st(m.id, op("marker.client", {cls: "KE", id: m.id, eq: m.eq, upd: m.upd, rec: REC}))),
    st("box", op("box.make", {value: []})),
    st("s", op("state.create", {doc: "a", extensions: [op("ext.layer", {config: op("layer.config", {source: $("box"), rec: REC, above: true, cls: "drawn", ret: true})})]})),
    st("v", op("view.mount", {state: $("s")})), op("clock.advance", {ms: 100}), st("drop", op("recorder.take", {of: REC})),
    ...stage("first", op("box.set", {of: $("box"), value: given})), ...stage("sameList"), ...stage("newList", op("box.set", {of: $("box"), value: given}))]
  return {steps, out: {first: $("first"), sameList: $("sameList"), newList: $("newList")}}
}
const A = (eq: boolean, upd: boolean | null): Marker => ({id: "a", eq, upd})
const cases: [string, Marker[], string[]][] = [
  ["O.same.updateTrue", [A(false, true)], ["a"]],
  ["O.same.updateFalse", [A(false, false)], ["a"]],
  ["O.same.noUpdate", [A(false, null)], ["a"]],
  ["O.same.equal", [A(true, true)], ["a"]],
  ["O.same.several", [A(true, true), {id: "b", eq: false, upd: true}, {id: "c", eq: false, upd: false}], ["a", "b", "c"]],
  ["O.same.twice", [A(false, true)], ["a", "a"]],
  ["O.same.many", [A(true, true), {id: "b", eq: false, upd: true}], [...Array(199).fill("a"), "b"]],
]

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "layer"})
  const engine = await b.stamp("linux")
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  const behaviors = ["view.LayerView.draw.B1", "view.sameMarker.B1", "view.LayerView.draw.B2"]
  const dry: Promise<void>[] = []
  let n = 0
  for (const [name, markers, list] of cases) {
    const input = encode({engine, case: name, ...program(markers, list)})
    const id = `F${String(FIRST_ID + n++).padStart(4, "0")}`
    if (DRY) { if (!ONLY || new RegExp(ONLY).test(name)) dry.push(b.run(input).then((r: any) => console.log(id, name, JSON.stringify(r.ok ?? r)))) }
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(input), id)
  }
  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-fix-2: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
