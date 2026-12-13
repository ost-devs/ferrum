// The values of the written test `word_chars_matches_an_astral_character_by_character`
// (crates/ferrum-state/tests/written_state.rs) for the improvement row state.imp.002
// (docs/parity/ferrum-state/raw/improvements.jsonl, its `better`: a character is a word character when it is listed,
// and only then; a character cm6 already counts as a letter or a digit is one with or without the row; Q214).
// Run from the repository root, on cm6 with the row's patch:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.002 docs/parity/ferrum-state/written/word-chars-astral.ts > docs/parity/ferrum-state/written/word-chars-astral.out
// and on plain cm6:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.002 --plain docs/parity/ferrum-state/written/word-chars-astral.ts > docs/parity/ferrum-state/written/word-chars-astral-plain.out
//
// Every state has one language-data provider giving `wordChars` "😀" (U+1F600). For each case it prints one line:
// its label, then as JSON `wordAt(pos)` as `[from, to]` or `null`, or the category `charCategorizer(0)` gives
// (`Word`, `Space`, `Other`). Positions are UTF-16 offsets.
import {EditorState, CharCategory} from "@codemirror/state"

const state = (doc: string) => EditorState.create({doc, extensions: EditorState.languageData.of(() => [{wordChars: "😀"}])})
const wordAt = (doc: string, pos: number) => {
  const r = state(doc).wordAt(pos)
  return r ? [r.from, r.to] : null
}
const category = (char: string) => CharCategory[state("").charCategorizer(0)(char)]

console.log("wordAt 😃😃 x 0", JSON.stringify(wordAt("😃😃 x", 0)))
console.log("wordAt 😃😃 x 2", JSON.stringify(wordAt("😃😃 x", 2)))
console.log("wordAt 😀😀 x 0", JSON.stringify(wordAt("😀😀 x", 0)))
console.log("wordAt 😀😀 x 2", JSON.stringify(wordAt("😀😀 x", 2)))
console.log("categorize U+1FA00", JSON.stringify(category("\u{1FA00}")))
console.log("categorize U+20000", JSON.stringify(category("\u{20000}")))
