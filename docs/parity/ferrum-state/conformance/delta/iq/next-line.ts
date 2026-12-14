// Ferrum improvement delta step 3, run IQ (Q221, VB-1): the cases the `cm6 deviation:` line of `TextIterator::next`
// (crates/ferrum-state/src/text.rs, row state.imp.016) is read from.
// Run from the repository root, on cm6 under the row's patch and on plain cm6:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.016 .scratch/delta/step3/iq/next-line.ts > .scratch/delta/step3/iq/patched.out
//   python3 tools/oracle_patch.py ferrum-state run state.imp.016 --plain .scratch/delta/step3/iq/next-line.ts > .scratch/delta/step3/iq/plain.out
// Each line is a JSON object: `c` the cursor (`range` for iterRange(a, b), `lines` for iterLines(a, b), `iter` for
// iter(a); iterLines() for `lines` with a = 0), `d` the document's lines, `a`, `b` its arguments, `s` the skips given to `next` in turn, and `r` per call
// `[pos before the call, value, done, lineBreak]` (pos is the partial cursor's field, null for other cursors).
// Named cases carry `n`. Positions and skips are UTF-16 offsets; the documents are ASCII.
import {Text} from "@codemirror/state"

function inner(it: any): any { return it.inner ? it.inner : it }
function run(c: string, d: string[], a: number, b: number, s: number[], n?: string) {
  const doc = Text.of(d)
  const it: any = c == "range" ? doc.iterRange(a, b) : c == "lines" ? (a == 0 ? doc.iterLines() : doc.iterLines(a, b)) : doc.iter(a as 1 | -1)
  const r = s.map(k => {
    const pc = inner(it)
    const pos = typeof pc.pos == "number" ? pc.pos : null
    it.next(k)
    return [pos, it.value, it.done, it.lineBreak]
  })
  const o: any = {c, d, a, b, s, r}
  if (n) o.n = n
  console.log(JSON.stringify(o))
}

// Named cases: VB-1's inputs and their next(0)
const F0870 = ["one", "two", "", "three", "four"]
run("range", ["aa"], 1, 0, [1], "VB-1 aa iterRange(1, 0) next(1)")
run("range", ["aa"], 1, 0, [0], "aa iterRange(1, 0) next(0)")
run("range", F0870, 12, 2, [2], "VB-1 F0870 iterRange(12, 2) next(2)")
run("range", F0870, 12, 2, [0], "F0870 iterRange(12, 2) next(0)")
run("range", ["aa"], 2, 0, [1], "aa iterRange(2, 0) next(1), to = length")
run("range", ["aa"], 2, 0, [0], "aa iterRange(2, 0) next(0)")
run("range", ["abc"], 3, 1, [-1, 0], "abc iterRange(3, 1) next(-1) next(0), to = length")
run("range", ["abc"], 3, 1, [0, 0], "abc iterRange(3, 1) next(0) next(0)")
run("range", ["ab", "cd"], 5, 1, [-2, 0, 0, 0], "ab|cd iterRange(5, 1) next(-2) then next(0), to = length")
run("range", ["ab", "cd"], 5, 1, [0, 0, 0, 0], "ab|cd iterRange(5, 1) next(0) x4")
run("range", ["ab"], 1, 0, [-1], "ab iterRange(1, 0) next(-1)")
run("range", ["abcdef"], 2, 6, [-1, 0], "abcdef iterRange(2, 6) next(-1) next(0), forward, from > 0")
run("range", ["abcdef"], 0, 6, [-1, 0], "abcdef iterRange(0, 6) next(-1) next(0), forward, from = 0")
run("range", ["abcdef"], 6, 1, [0, 2, 0], "abcdef iterRange(6, 1) next(0) next(2) next(0), reverse after first next")
run("range", ["abcdef"], 4, 1, [0, 2, 0], "abcdef iterRange(4, 1) next(0) next(2) next(0), reverse after first next, to < length")
run("range", ["abcdef"], 4, 1, [0, -2, 0], "abcdef iterRange(4, 1) next(0) next(-2) next(0), reverse after first next")
run("range", ["ab"], 0, 6, [0, 2, -2], "ab iterRange(0, 6) next(0) next(2) next(-2), to beyond the document")
run("range", ["ab"], 0, 6, [0, -2], "ab iterRange(0, 6) next(0) next(-2), to beyond the document")
run("range", ["ab"], 0, 2, [0, -2], "ab iterRange(0, 2) next(0) next(-2), to = length")
run("lines", ["a", "b", "c"], 2, 4, [-1, 0, 0], "a|b|c iterLines(2, 4) next(-1) next(0) next(0)")
run("lines", ["a", "b", "c"], 1, 4, [-1, 0, 0], "a|b|c iterLines(1, 4) next(-1) next(0) next(0)")
run("lines", ["ab", "cd", "ef"], 2, 4, [1, -1, 0], "ab|cd|ef iterLines(2, 4) next(1) next(-1) next(0)")

// The enumeration: every pair of bounds from 0 to two past the document's end, every sequence of three skips from
// SKIPS, then two next(0)
const docs = [["abc"], ["ab", "cd"], ["a", "", "bc"], ["ab", ""], [""], ["ab", "cd", "ef"], ["a", "bc", "", "d"]]
const SKIPS = [-9, -3, -2, -1, 0, 1, 2, 3, 9]
const seqs: number[][] = []
for (const x of SKIPS) for (const y of SKIPS) for (const z of SKIPS) seqs.push([x, y, z, 0, 0])
for (const d of docs) {
  const len = Text.of(d).length, lines = d.length
  for (let a = 0; a <= len + 2; a++) for (let b = 0; b <= len + 2; b++) for (const s of seqs) run("range", d, a, b, s)
  for (let a = 1; a <= lines; a++) for (let b = 0; b <= lines + 1; b++) for (const s of seqs) run("lines", d, a, b, s)
  for (const a of [1, -1]) for (const s of seqs) run("iter", d, a, 0, s)
  run("lines", d, 0, 0, [0, 0, 0, 0, 0])
}
