// The values of the written test `count_column_and_find_column_are_inverse_around_a_tab`
// (crates/ferrum-state/tests/written_text.rs) for the improvement row state.imp.001
// (docs/parity/ferrum-state/raw/improvements.jsonl; docs/parity/ferrum-state/plan.md "Improvement delta", step 3 item 2).
// Run from the repository root, on cm6 with the row's patch, after
// `python3 tools/oracle_patch.py ferrum-state improve state.imp.001` has built the patched copy:
//   npx --yes tsx --tsconfig .scratch/patches/ferrum-state/state.imp.001.improve/tsconfig.json docs/parity/ferrum-state/written/inverse-tab.ts > docs/parity/ferrum-state/written/inverse-tab.out
// and on plain cm6, for the comparison the test's comment cites:
//   npx --yes tsx --tsconfig .harness/state/tsconfig.json docs/parity/ferrum-state/written/inverse-tab.ts > docs/parity/ferrum-state/written/inverse-tab-plain.out
//
// For each string, a tab beside a mark, a spacing mark, a ZWJ, a conjunct or a flag, it walks the boundaries
// findClusterBreak gives forward from 0 (includeExtending true) and prints, in UTF-16 offsets, one line: the string as
// JSON, then `[boundary, countColumn(s, 4, boundary), findColumn(s, that column, 4)]` for every boundary, then
// `inverse` when findColumn gives every boundary back and `NOT inverse` otherwise.
import {countColumn, findColumn, findClusterBreak} from "@codemirror/state"
const cases = ["\tx", "\t́x", "\t‍x", "a\tb", "\tक्x", "x́\tb", "\u{1F1E6}\u{1F1E7}\tc", "\tिx", "\t\t́"]
for (const s of cases) {
  const bounds = [0]; for (let p = 0; p < s.length;) { p = findClusterBreak(s, p); bounds.push(p) }
  const rows = bounds.map(b => { const c = countColumn(s, 4, b); return [b, c, findColumn(s, c, 4)] })
  console.log(JSON.stringify(s), JSON.stringify(rows), rows.every(r => r[0] == r[2]) ? "inverse" : "NOT inverse")
}
