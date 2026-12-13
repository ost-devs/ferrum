// The values of the written tests `a_partial_cursor_reads_only_its_range_with_a_skip` and
// `a_partial_cursor_over_a_range_beyond_the_document_reads_the_part_the_document_holds`
// (crates/ferrum-state/tests/written_text.rs) for the improvement row state.imp.016
// (docs/parity/ferrum-state/raw/improvements.jsonl, its `better`: a negative skip before the first `next` skips no
// text of the range, a skip is bounded by the bounds of its direction, and the range is clipped to the document).
// Run from the repository root, on cm6 with the row's patch:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.016 docs/parity/ferrum-state/written/partial-cursor.ts > docs/parity/ferrum-state/written/partial-cursor.out
// and on plain cm6:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.016 --plain docs/parity/ferrum-state/written/partial-cursor.ts > docs/parity/ferrum-state/written/partial-cursor-plain.out
//
// For each case it prints one line: its label, then as JSON the list of what each `next(skip)` of the case gives,
// `[skip, value, done, lineBreak]`, a value that is not well-formed UTF-16 printed as `{utf16: [units]}`. Positions,
// bounds and skips are UTF-16 offsets.
import {Text} from "@codemirror/state"

function units(s: string) { const r: number[] = []; for (let i = 0; i < s.length; i++) r.push(s.charCodeAt(i)); return r }
function run(label: string, lines: string[], from: number, to: number, skips: number[]) {
  const it = Text.of(lines).iterRange(from, to)
  const steps = skips.map(skip => {
    it.next(skip)
    return [skip, it.value.isWellFormed() ? it.value : {utf16: units(it.value)}, it.done, it.lineBreak]
  })
  console.log(label, JSON.stringify(steps))
}

const three = ["one", "two", "three"]
run("one two three iterRange(10, 2) next(-1) next(0)", three, 10, 2, [-1, 0])
run("one two three iterRange(10, 2) next(-3) next(0)", three, 10, 2, [-3, 0])
run("one two three iterRange(10, 2) next(0) next(5) next(0)", three, 10, 2, [0, 5, 0])
run("one two three iterRange(10, 2) next(0) next(100)", three, 10, 2, [0, 100])
run("ab iterRange(0, 6) next(0) next(2) next(-2)", ["ab"], 0, 6, [0, 2, -2])
run("aéb iterRange(6, 1) next(-2)", ["aéb"], 6, 1, [-2])
run("ab iterRange(3, 5) next(0) next(-1)", ["ab"], 3, 5, [0, -1])
run("é iterRange(1, 6) next(1) next(-2)", ["é"], 1, 6, [1, -2])
run("éa iterRange(3, 1) next(-4)", ["éa"], 3, 1, [-4])
// text:F1500's document: a reverse cursor whose first skip ends inside "𝐁", the last character of line 2
run("F1500 doc iterRange(10, 1) next(2)", ["a😀b", "𝐀𝐁", "", "x y", "c\r"], 10, 1, [2])
