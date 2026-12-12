// The values of the written test `invert_against_a_wrong_document_of_the_set_s_length_is_not_refused`
// (crates/ferrum-state/tests/written_change.rs) for the improvement row state.imp.019
// (docs/parity/ferrum-state/raw/improvements.jsonl, its `better` and the limit its note states: `invert` refuses a
// document whose length is not the set's, and a wrong document of the set's length passes the check). Run from the
// repository root, on cm6 with the row's patch:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.019 docs/parity/ferrum-state/written/invert-wrong-document.ts > docs/parity/ferrum-state/written/invert-wrong-document.out
// and on plain cm6:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.019 --plain docs/parity/ferrum-state/written/invert-wrong-document.ts > docs/parity/ferrum-state/written/invert-wrong-document-plain.out
//
// The set `{from: 1, to: 3, insert: "Z"}` of length 4, built for "abcd", inverted against "wxyz". It prints one line:
// the label, then as JSON `{inverse, applied}` (the inverse's `toJSON`, and the inverse applied to the set's own
// output, "abcd" changed by the set) or `{error}` (the thrown error's class and message). The texts are ASCII, so
// their UTF-16 offsets are their bytes.
import {ChangeSet, Text} from "@codemirror/state"

const set = ChangeSet.of([{from: 1, to: 3, insert: "Z"}], 4)
try {
  const inverse = set.invert(Text.of(["wxyz"]))
  const applied = inverse.apply(set.apply(Text.of(["abcd"]))).toString()
  console.log("invert against wxyz", JSON.stringify({inverse: inverse.toJSON(), applied}))
} catch (e: any) {
  console.log("invert against wxyz", JSON.stringify({error: [e.name, e.message]}))
}
