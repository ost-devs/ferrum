// S4 second sample fix generator of chunk `layer` (ferrum-view): the fixtures the second sample fix run
// (docs/parity/ferrum-view/cards/spec-auditor.md "decoration, layer and motion, second sample") wrote for the case of
// the second sample's mismatch on mutant row 203 (raw/verify-drawn-3.jsonl:72): a z-index a client's mount writes on
// the layer's container, through updates that leave layerOrder unchanged and through one that changes it. It appends
// to docs/parity/ferrum-view/fixtures/layer.jsonl after F0318 (fixtureWriter(path, false), ids from F0319);
// oracle/cm6/order.json runs it last for the chunk. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/layer/gen-fix-s2.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added layer.config's mount
// "zIndex"), run in the page of tools/cm6/browser.ts (linux), each program in a fresh document and realm. Case names
// start with "fix2.".
//
// Seed: none: every case is fixed (no draw from rng). Count: 1 fixture.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a reconfiguration back to no other layer;
//   single element / many: one layer, then three (two added before it);
//   equal and duplicate elements: not reached: the z-index does not turn on equal configs;
//   adjacent, overlapping, nested: not applicable (no ranges);
//   boundaries: the first update after the mount (a document change), a selection-only update, an empty transaction,
//     the update that changes layerOrder;
//   consumer and extreme values: cursorLayer's mount writes the container's style (draw-selection.ts:94-96), the
//     only mount in the pinned packages; this case writes the z-index instead;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: an astral insertion in the document change; the z-index does
//     not turn on the text;
//   100 times the typical size: not applicable (the z-index is one write per layer).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"

const FIXTURES = "docs/parity/ferrum-view/fixtures/layer.jsonl"
const FIRST_ID = 319

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const V = $("v")

class P {
  steps: any[] = []
  out: Record<string, any> = {}
  let(as: string, e: any) { this.steps.push({...e, as}); return $(as) }
  o(as: string, e: any) { const r = this.let(as, e); this.out[as] = r; return r }
  do(e: any) { this.steps.push(e) }
}

async function main() {
  const built: {item: string, behaviors: string[], input: any}[] = []

  // ===== LayerView.update (layer.ts:240-241) calls setOrder only when layerOrder's value changed; the constructor
  // writes the z-index (layer.ts:234) before mount runs (:236).
  {
    const p = new P()
    p.let("rec", op("recorder.make"))
    p.let("box", op("box.make", {value: []}))
    p.let("comp", op("compartment.make"))
    const cfg = (cls: string, extra: any = {}) => op("layer.config", {source: $("box"), rec: $("rec"), above: true, cls, ...extra})
    p.let("s", op("state.create", {doc: "ab", extensions: [op("compartment.of", {comp: $("comp"), ext: []}),
      op("ext.layer", {config: cfg("keep", {mount: "zIndex"})})]}))
    p.let("v", op("view.mount", {state: $("s")}))
    p.do(op("clock.advance", {ms: 100}))
    p.o("afterMount", op("view.layer", {view: V, cls: "keep"}))
    p.do(op("view.dispatch", {view: V, spec: {changes: {from: 1, insert: "\u{1F600}"}}}))
    p.do(op("clock.advance", {ms: 100}))
    p.o("afterDocChange", op("view.layer", {view: V, cls: "keep"}))
    p.do(op("view.dispatch", {view: V, spec: {selection: {anchor: 0, head: 1}}}))
    p.do(op("view.dispatch", {view: V, spec: {}}))
    p.do(op("clock.advance", {ms: 100}))
    p.o("afterSelectionAndEmpty", op("view.layer", {view: V, cls: "keep"}))
    p.do(op("view.dispatch", {view: V, spec: op("record", {of: {effects: op("effect.reconfigure", {comp: $("comp"),
      ext: op("list", {of: [op("ext.layer", {config: cfg("new1")}), op("ext.layer", {config: cfg("new2")})]})})}})}))
    p.o("afterOrderChange", op("view.layer", {view: V, cls: "keep"}))
    p.do(op("view.dispatch", {view: V, spec: op("record", {of: {effects: op("effect.reconfigure", {comp: $("comp"),
      ext: op("list", {of: []})})}})}))
    p.o("afterRemove", op("view.layer", {view: V, cls: "keep"}))
    p.o("calls", op("recorder.take", {of: $("rec")}))
    built.push({item: "view.cm6.196", behaviors: ["view.LayerView.update.B1", "view.LayerView.constructor.B6"],
      input: {steps: p.steps, out: p.out, case: "fix2.order.clientZIndex"}})
  }

  const b = await openBrowser({crate: "ferrum-view", chunk: "layer"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = FIRST_ID
  for (const f of built) {
    const input = encode({engine, ...f.input})
    write(f.item, f.behaviors, input, b.run(input), `F${String(n++).padStart(4, "0")}`)
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
