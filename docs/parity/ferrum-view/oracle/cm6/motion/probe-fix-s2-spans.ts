// motion, S4 second sample fix run: the step that the `equivalent` of row 589 of raw/motion-mutants.jsonl
// (mirrors/cm6/view/src/cursor.ts:257, InlineCoordsScan.bidiIn, `&&` forced R) rested on as a deduction: that
// computeOrder (mirrors/cm6/view/src/bidi.ts:396-403) never returns an empty order for a non-empty line, with or
// without isolates. bidi.ts runs without a DOM, so the probe runs in Node. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/motion/probe-fix-s2-spans.ts [case]
// Without an argument every case runs in its own child process (runIsolated, a fresh realm, 60 s limit: a case that
// does not end prints {"timeout": ms}). Prints one JSON line per case: {case, value}.
//
// Cases: `random.<seed>` for seeds 1 to 8: 4000 lines each, drawn with rng(seed) of "@harness/lib": a length 1 to 40,
// each unit drawn from ALPHABET (one bidi class per member: L, R, AL, EN, AN, NSM, ES, ET, CS, WS, S, ON brackets,
// RLM, an astral L and an astral R), direction left to right or right to left, and with chance 1/2 a list of isolates
// built as getIsolatedRanges (mirrors/cm6/view/src/extension.ts:301-326) gives them: non-empty ranges inside the line,
// siblings ordered and not overlapping, each holding its inner isolates inside it, direction ltr or rtl. Each value
// gives the lines run, how many orders came back empty, the fewest spans of an order, and how many orders do not cover
// [0, length) (the spans' lengths do not sum to the line's length, or a span is empty). `edges`: fixed lines, among
// them a line that is one isolate, a line of isolates only, a line of one NSM, of one astral character, of one
// bracket, in both directions.
import {isolatedMain, runIsolated, rng} from "@harness/lib"
import {Direction} from "@codemirror/view"
import * as bidi from "../../../../../../.harness/view/cm6/view/src/bidi"
import {fileURLToPath} from "node:url"

const HERE = fileURLToPath(import.meta.url)
const {computeOrder} = bidi as any
const ALPHABET = ["a", "\u05d0", "\u0627", "1", "\u0663", "\u0301", "+", "%", ",", " ", "\t", "(", ")", "[", "]",
  "\u200f", "\u{1D400}", "\u{10800}"]
type Iso = {from: number, to: number, direction: Direction, inner: Iso[]}

function isolatesIn(r: ReturnType<typeof rng>, from: number, to: number, depth: number): Iso[] {
  const out: Iso[] = []
  let pos = from
  while (pos < to && r.chance(0.5)) {
    const start = pos + r.int(to - pos)
    if (start >= to) break
    const end = start + 1 + r.int(to - start)
    out.push({from: start, to: end, direction: r.chance(0.5) ? Direction.LTR : Direction.RTL,
      inner: depth < 3 ? isolatesIn(r, start, end, depth + 1) : []})
    pos = end
  }
  return out
}

function check(text: string, dir: Direction, isolates: Iso[], acc: any) {
  const order = computeOrder(text, dir, isolates)
  acc.lines++
  if (order.length == 0) { acc.empty++; if (acc.examples.length < 3) acc.examples.push({text, dir, isolates}) }
  acc.minSpans = Math.min(acc.minSpans, order.length)
  let sum = 0, bad = false
  for (const s of order) { sum += s.to - s.from; if (s.to <= s.from) bad = true }
  if (bad || sum != text.length) acc.notCovering++
}

function runCase(name: string): any {
  const acc = {lines: 0, empty: 0, minSpans: Infinity, notCovering: 0, examples: [] as any[]}
  if (name.startsWith("random.")) {
    const r = rng(Number(name.slice(7)))
    for (let i = 0; i < 4000; i++) {
      let text = ""
      const len = 1 + r.int(40)
      while (text.length < len) text += r.pick(ALPHABET)
      const dir = r.chance(0.5) ? Direction.LTR : Direction.RTL
      const isolates = r.chance(0.5) ? isolatesIn(r, 0, text.length, 0) : []
      check(text, dir, isolates, acc)
    }
  } else if (name == "edges") {
    const one = (from: number, to: number, d: Direction, inner: Iso[] = []): Iso => ({from, to, direction: d, inner})
    for (const dir of [Direction.LTR, Direction.RTL]) for (const d of [Direction.LTR, Direction.RTL]) {
      check("ab", dir, [one(0, 2, d)], acc)
      check("\u05d0b", dir, [one(0, 1, d), one(1, 2, d)], acc)
      check("\u05d0\u05d1", dir, [one(0, 2, d, [one(0, 1, d === Direction.LTR ? Direction.RTL : Direction.LTR)])], acc)
      check("1", dir, [one(0, 1, d)], acc)
      check("\u0663", dir, [one(0, 1, d)], acc)
    }
    for (const dir of [Direction.LTR, Direction.RTL])
      for (const t of ["\u0301", "\u{1D400}", "\u{10800}", "(", " ", "\t", "\u200f", "1", "\u0663", "%"]) check(t, dir, [], acc)
  } else throw new Error("no case " + name)
  return acc
}

const CASES = [...[1, 2, 3, 4, 5, 6, 7, 8].map(s => "random." + s), "edges"]
if (process.argv[2]) isolatedMain(runCase)
else for (const c of CASES) console.log(JSON.stringify({case: c, value: runIsolated(HERE, c, 60000)}))
