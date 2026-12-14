// The shape of the text tree a change set holds for an inserted text of n lines, for the written test
// `as_json_writes_the_lengths_and_values_of_to_json` (crates/ferrum-state/tests/written_change.rs) of the improvement
// row state.imp.018: which inserted texts reach the arm of the text's serialization for a node of the tree, and for a
// node whose children are nodes (docs/decisions/ferrum-state.md "2026-12-14 · Q221", VB-4 of
// docs/parity/ferrum-state/verification.md). The tree is cm6's (D2); no improvement row changes it.
// Run from the repository root, on plain cm6:
//   npx tsx --tsconfig .harness/state/tsconfig.json docs/parity/ferrum-state/written/inserted-text-shape.ts > docs/parity/ferrum-state/written/inserted-text-shape.out
//
// The inserted text is the lines "0" to "<n - 1>" joined with "\n", inserted at 5 in a document of length 10; the
// set's inserted text (`ChangeSet.inserted`) is `Text.of` of those lines (mirrors/cm6/state/src/change.ts:335). For each
// n it prints one line: `<n> lines => ` then as JSON whether the text is a node (`children` not null), whether one of
// its children is a node, and its number of children.
import {ChangeSet} from "@codemirror/state"

for (const n of [3, 32, 33, 100, 1100, 2047, 2048]) {
  const insert = Array.from({length: n}, (_, i) => String(i)).join("\n")
  const set = ChangeSet.of({from: 5, insert}, 10) as any
  const text = set.inserted[set.inserted.length - 1]
  const children: any[] | null = text.children
  console.log(`${n} lines =>`, JSON.stringify({
    node: children != null,
    nodeOfNodes: children != null && children.some(c => c.children != null),
    children: children ? children.length : 0,
  }))
}
