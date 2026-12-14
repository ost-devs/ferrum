# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q225.

## Q223. The input Q221 gives for "a node of nodes" builds one node of leaves
- **Found.** `docs/parity/ferrum-state/plan.md` "Improvement delta", "After the batches", item 1 (*VB-4*), and `docs/decisions/ferrum-state.md` "2026-12-14 · Q221" take an inserted text of 1,100 lines as "a node of nodes". cm6's `TextNode.from` (`mirrors/cm6/state/src/text.ts:333-368`, `chunk = Math.max(Tree.Branch, lines >> Tree.BranchShift)`) and `TextLeaf.split` (`:231-243`) build 1,100 lines as one node of 35 leaves; a node with a node child starts at 2,048 lines. `docs/parity/ferrum-state/written/inserted-text-shape.out` (TQ, df0103f): "1100 lines" `{"node":true,"nodeOfNodes":false,"children":35}`, "2047 lines" `nodeOfNodes:false`, "2048 lines" `nodeOfNodes:true, children:32`; `Text::of` gives the same shapes (asserted in `as_json_writes_the_lengths_and_values_of_to_json`, `crates/ferrum-state/tests/written_change.rs:1149`).
- **Open because.** TQ kept the 1,100-line set the card named and added a 2,048-line one, so its test reaches both shapes; the plan's text and E172 still name 1,100 as the node of nodes.
- **Bears on it.** VB-4's arm (`src/text.rs:744`) is reached either way (74 hits under `written_change`, TQ's coverage run); only a node of nodes reaches it through another node. Step 4's coverage reading of E172 reads the plan's input.
- **Blocks.** Nothing before step 4; E172's reading there.
- **Raised by.** The test-writer (TQ), 2026-12-14, written here by the orchestrator.

## Q224. VB's record states an equality its own probe outputs contradict
- **Found.** `docs/parity/ferrum-state/verification.md:1040` (VB, 001d720), on `TextIterator::next`'s line, says a reverse cursor whose start is the document's end gives equal results on plain and patched cm6 for a positive first skip, citing the probe `p016d` case S5. S5's outputs differ: plain `[[1,"aa",false]]`, patched `[[1,"a",false]]` (the probe's `.scratch/` outputs, read by IQ; `docs/parity/ferrum-state/conformance/delta/iq/table2.txt` counts 34,344 sequences of that kind, each differing at the call). For a negative first skip, N2 (`ab|cd iterRange(5, 1) next(-2)`) and N5 (`abc iterRange(3, 1) next(-1)`) are equal only at the first value or not at all.
- **Open because.** The record is the verifier's; no step rewrites a verifier's section after its merge, and step 4's verifier reads IQ's line, not VB's text.
- **Bears on it.** The restated verdict (step 4) cites `verification.md`; the false sentence supported VB's agreement on every clause of the line but VB-1. Where a verifier's sentence states an equality, the only check is its probe output, which is not committed.
- **Blocks.** Step 4's citation of VB's section.
- **Raised by.** The implementer (IQ), 2026-12-14, written here by the orchestrator.

