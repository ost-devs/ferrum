// The values of the written test `word_chars_is_read_at_the_position_with_side_minus_one`
// (crates/ferrum-state/tests/written_state.rs), improvement delta step 4a, run TF (the card's item 3): the `wordChars`
// language data that `charCategorizer` and `wordAt` read is the one at the position with side -1
// (`mirrors/cm6/state/src/state.ts`, `charCategorizer` calls `languageDataAt("wordChars", at)`, whose `side` defaults
// to -1). The provider gives a `wordChars` that differs by the side it is given: "~" for -1, "%" for 0, "^" for 1.
// The adopted row state.imp.002 (docs/parity/ferrum-state/raw/improvements.jsonl) changes `charCategorizer`, so its
// patched cm6 is the reference; state.imp.001 changes the clusters `wordAt` steps by, the same for this ASCII document.
// Run from the repository root, on cm6 with the row's patch:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.002 docs/parity/ferrum-state/written/word-chars-side.ts > docs/parity/ferrum-state/written/word-chars-side.out
// on cm6 with state.imp.001's patch:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.001 docs/parity/ferrum-state/written/word-chars-side.ts > docs/parity/ferrum-state/written/word-chars-side-imp001.out
// and on plain cm6:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.002 --plain docs/parity/ferrum-state/written/word-chars-side.ts > docs/parity/ferrum-state/written/word-chars-side-plain.out
//
// For each case it prints one line: its label, then as JSON the result and the calls of the provider the case made,
// each `[pos, side]`. `wordAt` gives `[anchor, head]` or `null`; a category is its name. Positions are UTF-16 offsets;
// the document is ASCII.
import {CharCategory, EditorState} from "@codemirror/state"

const doc = "a~b^c%d"
let calls: number[][] = []
const state = EditorState.create({
  doc,
  extensions: EditorState.languageData.of((_s, pos, side) => {
    calls.push([pos, side])
    return [{wordChars: side < 0 ? "~" : side > 0 ? "^" : "%"}]
  })
})
function run(label: string, f: () => any) {
  calls = []
  const result = f()
  console.log(label, JSON.stringify({result, calls}))
}

for (const at of [0, 3, 7]) {
  run(`charCategorizer(${at})`, () => {
    const cat = state.charCategorizer(at)
    return ["~", "%", "^", "a"].map(ch => [ch, CharCategory[cat(ch)]])
  })
}
for (const pos of [0, 2, 3, 4, 5, 6, 7]) {
  run(`wordAt(${pos})`, () => {
    const r = state.wordAt(pos)
    return r ? [r.anchor, r.head] : null
  })
}
