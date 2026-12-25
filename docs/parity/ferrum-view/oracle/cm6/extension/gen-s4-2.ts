// S4 row-correction generator of chunk `extension` (ferrum-view): the fixtures behind the corrected text of
// view.getIsolatedRanges.extension.B3 (docs/parity/ferrum-view/raw/extension-behaviors.jsonl), written by the run of
// docs/parity/ferrum-view/cards/spec-auditor.md "extension row correction". They show when a mark of
// EditorView.bidiIsolatedRanges extends the isolate another mark opened (mirrors/cm6/view/src/extension.ts:313-315,
// getIsolatedRanges; the open count of mirrors/cm6/state/src/rangeset.ts:435 and :861-864, the order of the active marks
// of rangeset.ts:792-793) and when not: marks that only touch, overlapping marks of one set and of two sets in each
// order, a mark covering a touching pair, three nested sets, an auto (null) or absent value beside an explicit one, and
// two marks of the same range (which one is outer). It appends to docs/parity/ferrum-view/fixtures/extension.jsonl
// after gen-s4.ts's F0195 (fixtureWriter(path, false), ids from F0196); oracle/cm6/order.json runs it after gen-s4.ts.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/extension/gen-s4-2.ts
// Each fixture is one program of interp.ts (op isolates.get, its header; no op was added), run in the page of
// tools/cm6/browser.ts on linux, in a fresh document and realm. A case's program asks the same sets over three lines
// of eight letters: Latin "abcdefgh", Hebrew U+05D0..U+05D7 (an auto isolate resolves RTL on it) and astral
// U+1D41A..U+1D421 (mathematical bold small a..h, two UTF-16 units each: every position of the case doubled; cm6 reads
// the surrogates as L). The set positions below are letter indexes. Case names start with "s4-2.".
//
// Seed: none: every case is fixed (no draw from rng).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: not reached here (an empty set and no input are F0144 and F0157 of gen.ts);
//   single element / many: two marks per case, three (a covering mark over a touching pair, s4-2.oneSetCover*,
//     s4-2.twoSetsCover*) and three sets (s4-2.threeSets);
//   equal and duplicate elements: two marks of the same range in one set in both input orders and in two sets
//     (s4-2.sameRange*), two marks of equal value (rtl and rtl, auto and auto, absent and auto);
//   adjacent, overlapping, nested: touching marks (s4-2.*Touch*), overlapping marks in one set and in two, each order
//     (s4-2.*Overlap*), a mark inside another ending at its end and before it, a covering mark over a touching pair,
//     three nested sets;
//   boundaries: marks at the line's start (0) and end (8), touching at 4;
//   consumer and extreme values: the three values mirrors/cm6/language/src/isolate.ts:124-128 gives (Direction.RTL,
//     Direction.LTR, null) and an absent bidiIsolate (a plain mark);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: Latin, Hebrew and astral lines in every case; line breaks do
//     not reach the comparison (one line per case; line ends are gen.ts's isolates cases);
//   100 times the typical size: not reached (the comparison is per span and level; size adds nothing).
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"

const FIXTURES = "docs/parity/ferrum-view/fixtures/extension.jsonl"
const FIRST_ID = 196
const ITEM = "view.cm6.071"
const BEHAVIORS = ["view.getIsolatedRanges.extension.B3"]
const TEXTS: [string, string, number][] = [
  ["latin", "abcdefgh", 1],
  ["hebrew", "אבגדהוזח", 1],
  ["astral", Array.from({length: 8}, (_, i) => String.fromCodePoint(0x1D41A + i)).join(""), 2],
]

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})

type Mark = [number, number, string]
// [case name, sets (letter indexes), what the case shows]
const CASES: [string, Mark[][], string][] = [
  // one set: marks that only touch
  ["s4-2.oneSetTouch rtl rtl", [[[1, 4, "rtl"], [4, 7, "rtl"]]], "touching, equal explicit values"],
  ["s4-2.oneSetTouch auto auto", [[[1, 4, "auto"], [4, 7, "auto"]]], "touching, both null"],
  ["s4-2.oneSetTouch absent auto", [[[1, 4, "plain"], [4, 7, "auto"]]], "touching, undefined then null (==)"],
  ["s4-2.oneSetTouch auto ltr", [[[1, 4, "auto"], [4, 7, "ltr"]]], "touching, null then LTR"],
  ["s4-2.oneSetTouch auto rtl", [[[1, 4, "auto"], [4, 7, "rtl"]]], "touching, null then RTL"],
  // one set: overlapping marks, the later-starting one ending later (sorted after the first in active)
  ["s4-2.oneSetOverlapEndsLater rtl rtl", [[[0, 6, "rtl"], [4, 8, "rtl"]]], "overlapping, second ends later, equal"],
  ["s4-2.oneSetOverlapEndsLater rtl ltr", [[[0, 6, "rtl"], [4, 8, "ltr"]]], "overlapping, second ends later, different"],
  ["s4-2.oneSetOverlapEndsLater auto auto", [[[0, 6, "auto"], [4, 8, "auto"]]], "overlapping, second ends later, null null"],
  ["s4-2.oneSetOverlapEndsLater absent auto", [[[0, 6, "plain"], [4, 8, "auto"]]], "overlapping, second ends later, undefined null"],
  ["s4-2.oneSetOverlapEndsLater auto ltr", [[[0, 6, "auto"], [4, 8, "ltr"]]], "overlapping, second ends later, null LTR"],
  ["s4-2.oneSetOverlapEndsLater auto rtl", [[[0, 6, "auto"], [4, 8, "rtl"]]], "overlapping, second ends later, null RTL"],
  // one set: a mark inside another, ending first or at the same end (sorted before the first in active)
  ["s4-2.oneSetInside rtl rtl", [[[0, 8, "rtl"], [4, 6, "rtl"]]], "inside, ends first, equal"],
  ["s4-2.oneSetInside rtl ltr", [[[0, 8, "rtl"], [4, 6, "ltr"]]], "inside, ends first, different"],
  ["s4-2.oneSetInsideSameEnd rtl rtl", [[[0, 8, "rtl"], [4, 8, "rtl"]]], "inside, same end, equal"],
  ["s4-2.oneSetInsideSameEnd rtl ltr", [[[0, 8, "rtl"], [4, 8, "ltr"]]], "inside, same end, different"],
  // one set: a touching pair under a covering mark
  ["s4-2.oneSetCover same end", [[[0, 4, "rtl"], [0, 8, "rtl"], [4, 8, "rtl"]]], "covering 0-8 over touching 0-4, 4-8"],
  ["s4-2.oneSetCover ends first", [[[0, 4, "rtl"], [0, 6, "rtl"], [4, 8, "rtl"]]], "covering 0-6 over touching 0-4, 4-8"],
  ["s4-2.oneSetCover ends first, different", [[[0, 4, "rtl"], [0, 6, "rtl"], [4, 8, "ltr"]]], "covering 0-6 rtl over 0-4 rtl, 4-8 ltr"],
  // two sets: marks that only touch, each order
  ["s4-2.twoSetsTouch earlier first", [[[1, 4, "rtl"]], [[4, 7, "rtl"]]], "touching, the first mark in the first set"],
  ["s4-2.twoSetsTouch later first", [[[4, 7, "rtl"]], [[1, 4, "rtl"]]], "touching, the first mark in the second set"],
  ["s4-2.twoSetsTouch auto ltr", [[[1, 4, "auto"]], [[4, 7, "ltr"]]], "touching, null then LTR"],
  // two sets: a mark inside another, each order
  ["s4-2.twoSetsInside later set inside, same end, rtl rtl", [[[0, 8, "rtl"]], [[4, 8, "rtl"]]], "second set's 4-8 inside first set's 0-8"],
  ["s4-2.twoSetsInside later set inside, same end, rtl ltr", [[[0, 8, "rtl"]], [[4, 8, "ltr"]]], "the same, different values"],
  ["s4-2.twoSetsInside earlier set inside, same end, rtl rtl", [[[4, 8, "rtl"]], [[0, 8, "rtl"]]], "first set's 4-8 inside second set's 0-8"],
  ["s4-2.twoSetsInside earlier set inside, same end, ltr rtl", [[[4, 8, "ltr"]], [[0, 8, "rtl"]]], "the same, different values"],
  ["s4-2.twoSetsInside later set inside, ends first, rtl rtl", [[[0, 8, "rtl"]], [[4, 6, "rtl"]]], "second set's 4-6 inside first set's 0-8"],
  ["s4-2.twoSetsInside earlier set inside, ends first, rtl rtl", [[[4, 6, "rtl"]], [[0, 8, "rtl"]]], "first set's 4-6 inside second set's 0-8"],
  ["s4-2.twoSetsInside later set at the start, ends first", [[[0, 8, "rtl"]], [[0, 4, "rtl"]]], "second set's 0-4 inside first set's 0-8"],
  ["s4-2.twoSetsInside auto then absent", [[[0, 8, "auto"]], [[4, 8, "plain"]]], "null 0-8, then undefined 4-8"],
  ["s4-2.twoSetsInside auto then ltr", [[[0, 8, "auto"]], [[4, 8, "ltr"]]], "null 0-8, then LTR 4-8"],
  ["s4-2.twoSetsInside auto then rtl", [[[0, 8, "auto"]], [[4, 8, "rtl"]]], "null 0-8, then RTL 4-8"],
  ["s4-2.twoSetsInside ltr then auto", [[[0, 8, "ltr"]], [[4, 8, "auto"]]], "LTR 0-8, then null 4-8"],
  ["s4-2.twoSetsInside rtl then auto", [[[0, 8, "rtl"]], [[4, 8, "auto"]]], "RTL 0-8, then null 4-8"],
  // two sets: a touching pair and a covering mark, each order
  ["s4-2.twoSetsCover pair in later set", [[[0, 8, "rtl"]], [[0, 4, "rtl"], [4, 8, "rtl"]]], "covering 0-8 in the first set, pair in the second"],
  ["s4-2.twoSetsCover pair in earlier set", [[[0, 4, "rtl"], [4, 8, "rtl"]], [[0, 8, "rtl"]]], "pair in the first set, covering 0-8 in the second"],
  // three sets, each mark starting inside the previous set's
  ["s4-2.threeSets rtl rtl rtl", [[[0, 8, "rtl"]], [[2, 8, "rtl"]], [[4, 8, "rtl"]]], "0-8, 2-8, 4-8 in three sets"],
  ["s4-2.threeSets rtl ltr rtl", [[[0, 8, "rtl"]], [[2, 8, "ltr"]], [[4, 8, "rtl"]]], "0-8 rtl, 2-8 ltr, 4-8 rtl"],
  // two marks of one range: which is outer
  ["s4-2.sameRange one set auto first", [[[0, 4, "auto"], [0, 4, "ltr"]]], "auto 0-4 given before ltr 0-4"],
  ["s4-2.sameRange one set ltr first", [[[0, 4, "ltr"], [0, 4, "auto"]]], "ltr 0-4 given before auto 0-4"],
  ["s4-2.sameRange one set auto first, rtl", [[[0, 2, "auto"], [0, 2, "rtl"]]], "auto 0-2 given before rtl 0-2 (gen.ts \"auto all text in inner\")"],
  ["s4-2.sameRange two sets auto then ltr", [[[0, 4, "auto"]], [[0, 4, "ltr"]]], "auto 0-4 in the first set, ltr 0-4 in the second"],
  ["s4-2.sameRange two sets ltr then auto", [[[0, 4, "ltr"]], [[0, 4, "auto"]]], "ltr 0-4 in the first set, auto 0-4 in the second"],
  // two sets: overlapping marks, neither inside the other, each order
  ["s4-2.twoSetsOverlap later set ends later, rtl rtl", [[[0, 6, "rtl"]], [[4, 8, "rtl"]]], "0-6 in the first set, 4-8 in the second"],
  ["s4-2.twoSetsOverlap earlier set ends later, rtl rtl", [[[4, 8, "rtl"]], [[0, 6, "rtl"]]], "4-8 in the first set, 0-6 in the second"],
  ["s4-2.twoSetsOverlap earlier set ends later, ltr rtl", [[[4, 8, "ltr"]], [[0, 6, "rtl"]]], "the same, different values"],
]

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "extension"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = 0
  for (const [name, sets, note] of CASES) {
    const steps: any[] = [], out: any = {}
    for (const [variant, doc, k] of TEXTS) {
      const scaled = sets.map(s => s.map(([f, t, kind]) => [f * k, t * k, kind]))
      steps.push(st(variant, op("isolates.get", {doc, sets: scaled, line: 1})))
      out[variant] = $(variant)
    }
    const input = {steps, out, case: name, note, engine}
    write(ITEM, BEHAVIORS, input, b.run(input, 20000), `F${String(FIRST_ID + n).padStart(4, "0")}`); n++
  }
  await b.close()
  console.log(`extension gen-s4-2: ${n} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + n - 1).padStart(4, "0")}`)
}

main().catch(e => { console.error(e); process.exit(1) })
