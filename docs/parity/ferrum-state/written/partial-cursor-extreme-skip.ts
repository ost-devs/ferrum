// The values of the written test `a_partial_cursor_given_an_extreme_skip_reads_to_its_bound`
// (crates/ferrum-state/tests/written_text.rs) for the improvement row state.imp.016
// (docs/parity/ferrum-state/raw/improvements.jsonl, its `better`: a skip is bounded by the bounds of its direction),
// on the skips Rust writes as `isize::MAX` and `isize::MIN` (docs/decisions/ferrum-state.md "2026-12-14 · Q221", VB-2
// of docs/parity/ferrum-state/verification.md).
// Run from the repository root, on cm6 with the row's patch:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.016 docs/parity/ferrum-state/written/partial-cursor-extreme-skip.ts > docs/parity/ferrum-state/written/partial-cursor-extreme-skip.out
// and on plain cm6:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.016 --plain docs/parity/ferrum-state/written/partial-cursor-extreme-skip.ts > docs/parity/ferrum-state/written/partial-cursor-extreme-skip-plain.out
//
// cm6 cannot hold `isize::MAX` exactly (D17), so each extreme skip is given twice: as `Number.MAX_SAFE_INTEGER` (or
// its negative), and as one past the value the row's patch clips a skip of its sign to at that call (`next` in the
// patch: a positive skip is lowered to `dir < 0 ? pos - from : to - pos`, a negative one raised to
// `Math.min(0, dir < 0 ? pos - to : from - pos)`), read from the cursor's fields before the call. The patch clips
// every skip at or past that value to it, so both stand for Rust's extreme; the line `<label> stand-ins agree` prints
// whether the two runs give the same steps, the skips aside.
//
// For each run it prints one line: its label, then as JSON the list of what each `next(skip)` of the case gives,
// `[skip, value, done, lineBreak]`. Positions, bounds and skips are UTF-16 offsets; the document is ASCII.
import {Text} from "@codemirror/state"

// "X" is the extreme skip of the run; "max" and "min" are 2^53-1 and its negative; "past max" and "past min" are one
// past the patch's clip of a skip of that sign at the call
type Skip = number | "X" | "max" | "min" | "past max" | "past min"

function skipOf(it: any, skip: Skip): number {
  if (typeof skip == "number") return skip
  if (skip == "max") return Number.MAX_SAFE_INTEGER
  if (skip == "min") return -Number.MAX_SAFE_INTEGER
  const dir = it.cursor.dir
  if (skip == "past max") return (dir < 0 ? it.pos - it.from : it.to - it.pos) + 1
  return Math.min(0, dir < 0 ? it.pos - it.to : it.from - it.pos) - 1
}

function steps(lines: string[], from: number, to: number, skips: Skip[]) {
  const it = Text.of(lines).iterRange(from, to)
  return skips.map(s => {
    const skip = skipOf(it, s)
    it.next(skip)
    return [skip, it.value, it.done, it.lineBreak]
  })
}

// `label` names the extreme skip `X`, which is `isize::MAX` (extreme "max") or `isize::MIN` (extreme "min") in the
// test; it runs once with `X` as 2^53-1 or its negative, and once as one past the clip
function run(label: string, lines: string[], from: number, to: number, skips: Skip[], extreme: "max" | "min") {
  const safe = steps(lines, from, to, skips.map(s => s == "X" ? extreme : s))
  const past = steps(lines, from, to, skips.map(s => s == "X" ? (extreme == "max" ? "past max" : "past min") : s))
  console.log(label.replace("X", extreme == "max" ? "2^53-1" : "-(2^53-1)"), JSON.stringify(safe))
  console.log(label.replace("X", extreme == "max" ? "clip+1" : "clip-1"), JSON.stringify(past))
  const bare = (s: any[][]) => JSON.stringify(s.map(step => step.slice(1)))
  console.log(label.replace("X", extreme == "max" ? "MAX" : "MIN"), "stand-ins agree", bare(safe) == bare(past))
}

const abc = ["abc"]
for (const extreme of ["max", "min"] as const) {
  run("abc iterRange(1, 3) next(X) next(0)", abc, 1, 3, ["X", 0], extreme)
  run("abc iterRange(1, 3) next(0) next(X) next(0)", abc, 1, 3, [0, "X", 0], extreme)
  run("abc iterRange(2, 0) next(X) next(0)", abc, 2, 0, ["X", 0], extreme)
  run("abc iterRange(2, 0) next(0) next(X) next(0)", abc, 2, 0, [0, "X", 0], extreme)
}
