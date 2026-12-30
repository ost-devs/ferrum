// S4 item 4 generator of chunk `layer` (ferrum-view), the fixer's (docs/parity/ferrum-view/cards/spec-auditor.md
// "layer, item 4"): the fixtures of the case S4 item 3's verifier ran and no fixture recorded
// (docs/parity/ferrum-view/raw/verify-1/verify-contracts-4.jsonl:1, contracts:layer:1): a cursor, and coordsAtPos, at every
// position of lines holding a combining mark, two combining marks, a surrogate pair and a ZWJ emoji sequence, the
// positions inside a grapheme cluster and inside a surrogate pair included, with assoc -1 and 1. It appends to
// docs/parity/ferrum-view/fixtures/layer.jsonl after gen-s4.ts's F0293 (fixtureWriter(path, false), ids from F0294);
// oracle/cm6/order.json runs it after gen-s4.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/layer/gen-fix.ts
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts
// (linux), each program in a fresh document and realm.
//
// Seed: none: every case is fixed (no draw from rng). Count: 2 fixtures, F0294 and F0295 (one case times its two
// variants).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input, single element, many: one cursor per call, every position of each line;
//   equal and duplicate elements, the same object reused: not applicable (one marker per call, nothing reused);
//   adjacent, overlapping, nested: positions inside a cluster next to its two edges; a cluster of three code units
//     (e + two combining marks) with two inner positions; a ZWJ sequence of two astral emoji (five code units, four
//     inner positions);
//   boundaries: each line's start and end, each cluster's edges and its inner positions;
//   consumer and extreme values: none of the cases turns on a consumer value;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the cluster variant (combining marks after ASCII letters)
//     and the astral variant (a surrogate pair, and the ZWJ sequence of astral emoji); line breaks turn nothing in the
//     code these cases reach (gen.ts's variants cover CRLF, lone CR and U+2028);
//   100 times the typical size: not applicable (a cursor's measure is one coordsAtPos at one position).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/layer.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 294
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "layer") ITEM[r.id] = r.item_id }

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

type Case = {name: string, behaviors: string[], variants: string[], build: (p: P, v: string) => void}
const cases: Case[] = []

// ===================================================================== a cursor inside a grapheme cluster or a pair
// RectangleMarker.forRange measures coordsAtPos(head, assoc || 1) (mirrors/cm6/view/src/layer.ts:75); TextTile.coordsIn
// measures the one code unit before (side < 0) or after (side > 0) the position (mirrors/cm6/view/src/tile.ts:409-424),
// and the browser gives the rectangle of the whole cluster for a part of it.
const CLUSTER_DOCS: Record<string, string[]> = {
  cluster: ["áb", "é̂f"],
  astral: ["\u{1D400}z", "\u{1F469}‍\u{1F467}q"],
}
cases.push({name: "F.cursor.insideCluster", variants: ["cluster", "astral"],
  behaviors: ["view.RectangleMarker.forRange.B3", "view.RectangleMarker.forRange.B1"], build: (p, v) => {
    const lines = CLUSTER_DOCS[v], text = lines.join("\n")
    p.let("s_v", op("state.create", {doc: text, extensions: []}))
    p.let("v", op("view.mount", {state: $("s_v")}))
    p.do(op("clock.advance", {ms: 100}))
    for (let pos = 0; pos <= text.length; pos++) {
      for (const assoc of [-1, 1]) {
        const k = (assoc < 0 ? "m" : "p") + pos
        p.o("cursor_" + k, op("marker.forRange", {view: V, cls: "c", range: op("selection.cursor", {pos, assoc})}))
        p.o("coords_" + k, op("view.coordsAtPos", {view: V, pos, side: assoc}))
      }
    }
  }})

async function main() {
  const errors: string[] = []
  const built: {item: string, behaviors: string[], input: any}[] = []
  for (const c of cases) for (const v of c.variants) {
    const p = new P()
    c.build(p, v)
    for (const id of c.behaviors) if (!ITEM[id]) errors.push(`${c.name}: no behavior ${id}`)
    built.push({item: ITEM[c.behaviors[0]], behaviors: c.behaviors, input: {case: c.name, variant: v, steps: p.steps, out: p.out}})
  }
  if (errors.length) throw new Error(errors.join("\n"))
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
