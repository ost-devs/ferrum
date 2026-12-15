// The values of the written test `a_partial_cursor_at_the_end_of_a_document_longer_than_half_isize_max_needs_7_gb`
// (crates/ferrum-state/tests/written_text.rs), improvement delta step 4a, run TF (the card's item 5): a partial
// cursor over a range at the end of a document longer than `isize::MAX / 2`. The test builds that document by
// sharing: `["", "x" * 2^31, ""]` appended to itself until it is longer, so it ends in a long line of "x", a line
// break and an empty last line. cm6 holds no such document; the values here are those of a short document built the
// same way, `["", "xxxx", ""]` appended to itself, whose last three positions hold the same text ("xx", the line
// break, then the empty last line), with every range measured from the document's end (`len` is the document's
// length) and the forward skip `len - 3`, which lands at the same place. The cursor's steps read only those last
// positions.
// The adopted row state.imp.016 (docs/parity/ferrum-state/raw/improvements.jsonl) changes the partial cursor, so its
// patched cm6 is the reference. Run from the repository root, on cm6 with the row's patch:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.016 docs/parity/ferrum-state/written/partial-cursor-long.ts > docs/parity/ferrum-state/written/partial-cursor-long.out
// and on plain cm6:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.016 --plain docs/parity/ferrum-state/written/partial-cursor-long.ts > docs/parity/ferrum-state/written/partial-cursor-long-plain.out
//
// For each case it prints one line: its label, then as JSON the list of what each `next(skip)` of the case gives,
// `[skip, value, done, lineBreak]`. Positions, bounds and skips are UTF-16 offsets; the document is ASCII. A bound
// beyond the end is written three ways, `len + 1`, `2^63` and `2^64` (Rust's `isize::MAX as usize + 1` and
// `usize::MAX` stand for the last two, D17).
import {Text} from "@codemirror/state"

const base = Text.of(["", "xxxx", ""])
const doc = base.append(base)
const len = doc.length
console.log("document", JSON.stringify({lines: doc.toJSON(), len, last3: doc.sliceString(len - 3, len)}))

function run(label: string, from: number, to: number, skips: number[]) {
  const it = doc.iterRange(from, to)
  const steps = skips.map(skip => {
    it.next(skip)
    return [skip, it.value, it.done, it.lineBreak]
  })
  console.log(label, JSON.stringify(steps))
}

run("iterRange(len, len - 3) next(1) next(0) next(0)", len, len - 3, [1, 0, 0])
for (const [name, beyond] of [["len + 1", len + 1], ["2^63", 2 ** 63], ["2^64", 2 ** 64]] as const)
  run(`iterRange(${name}, len - 3) next(2) next(0) next(0)`, beyond, len - 3, [2, 0, 0])
run("iterRange(0, len) next(len - 3) next(1) next(1)", 0, len, [len - 3, 1, 1])
