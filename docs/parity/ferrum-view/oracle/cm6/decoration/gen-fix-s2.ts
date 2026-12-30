// S4 second sample fix generator of chunk `decoration` (ferrum-view): the fixtures the second sample fix run
// (docs/parity/ferrum-view/cards/spec-auditor.md "decoration, layer and motion, second sample") wrote for the cases of
// the second sample's mismatches (raw/verify-drawn-4.jsonl:28) that no earlier fixture recorded. It appends to
// docs/parity/ferrum-view/fixtures/decoration.jsonl after F0407 (fixtureWriter(path, false), ids from F0408);
// oracle/cm6/order.json runs it last for the chunk. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/decoration/gen-fix-s2.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added `set.update`), run in the page
// of tools/cm6/browser.ts (linux), each program in a fresh document and realm. Case names start with "fix2.".
//
// Seed: none: every case is fixed (no draw from rng); the cases are the verifier's probe
// (.scratch/verifier/a955963583b2fea7a/p130.ts: mapAllDeleted, updateFilterAll, noneMap, noneUpdateAddEmpty), with
// the contrasts that keep a range.
// Count: 1 fixture.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: Decoration.none mapped and updated; a set every range of which a deletion or a filter removes;
//   single element / many: a set of two ranges (a widget and a mark) in one chunk;
//   equal and duplicate elements: not reached: the identity of the empty result does not turn on duplicates;
//   adjacent, overlapping, nested: a deletion covering both ranges, and one covering only the widget;
//   boundaries: a deletion 2-7 covering the widget at 3 and the mark 4-6; a deletion 2-4 leaving the mark;
//   consumer and extreme values: Decoration.none as placeholder.ts:45, :50 return it;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: a deletion of every range that inserts an astral character
//     (the result is still the empty set); the other kinds are not reached: the sets hold no text;
//   100 times the typical size: not reached: the result's identity does not turn on the set's size.
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"

const FIXTURES = "docs/parity/ferrum-view/fixtures/decoration.jsonl"
const FIRST_ID = 408
const A = "\u{1F600}"

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const let_ = (v: any) => op("let", {value: v})
const rec = (o: any) => op("record", {of: o})
const range = (deco: any, from: number, to?: number) => op("deco.range", {deco, from, ...(to !== undefined ? {to} : {})})
const same = (a: any) => op("same", {a, b: op("decoration.none")})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "decoration"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = 0
  const F = (item: string, behaviors: string[], name: string, steps: any[], out: any) => {
    const input = {steps, out, case: name, engine}
    write(item, behaviors, input, b.run(input), `F${String(FIRST_ID + n).padStart(4, "0")}`); n++
  }

  // ===== Decoration.none (decoration.ts:274) as the result of state RangeSet.map and RangeSet.update: a set of a widget
  // at 3 and a mark 4-6 in a document of length 10 (raw/verify-drawn-4.jsonl:28).
  {
    const map = (changes: any) => op("set.map", {of: $("s"), changes, length: 10})
    const steps = [
      st("s", op("decoration.set", {of: [
        range(op("decoration.widget", {spec: rec({widget: op("widget.make", {cls: "V"})})}), 3),
        range(op("decoration.mark", {spec: let_({class: "x"})}), 4, 6)], sort: true})),
      st("mapAll", map({from: 2, to: 7})),
      st("mapAllAstral", map({from: 2, to: 7, insert: A})),
      st("mapPart", map({from: 2, to: 4})),
      st("filterAll", op("set.update", {of: $("s"), keep: false})),
      st("filterNone", op("set.update", {of: $("s"), keep: true})),
    ]
    const outs: [string, any][] = [
      ["mapAllIsNone", same($("mapAll"))], ["mapAllSize", op("set.size", {of: $("mapAll")})],
      ["mapAllAstralIsNone", same($("mapAllAstral"))],
      ["mapPartIsNone", same($("mapPart"))], ["mapPart", op("set.list", {of: $("mapPart")})],
      ["filterAllIsNone", same($("filterAll"))], ["filterAllSize", op("set.size", {of: $("filterAll")})],
      ["filterNoneIsNone", same($("filterNone"))], ["filterNoneSize", op("set.size", {of: $("filterNone")})],
      ["noneMapIsNone", same(op("set.map", {of: op("decoration.none"), changes: {from: 0, insert: "x"}, length: 10}))],
      ["noneFilterIsNone", same(op("set.update", {of: op("decoration.none"), keep: false}))],
    ]
    for (const [k, e] of outs) steps.push(st(k, e))
    const out = Object.fromEntries(outs.map(([k]) => [k, $(k)]))
    F("view.cm6.130", ["view.Decoration^none.B1"], "fix2.none.emptyResults", steps, out)
  }

  await b.close()
  console.log(`wrote ${n} fixtures from F${FIRST_ID}`)
}
main().catch(e => { console.error(e); process.exit(1) })
