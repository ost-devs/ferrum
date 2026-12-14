# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q223.

## Q221. Batch B's gates passed with a false clause in a deviation line, two inputs no check holds and a line no check reaches
- **Found.** VB (`docs/parity/ferrum-state/verification.md` "Improvement delta: batch B", 001d720), on the crate of e4d8261:
  - VB-1: the `cm6 deviation:` line of `TextIterator::next` (`crates/ferrum-state/src/text.rs:1246`) says cm6's reverse cursor "ignores a positive skip before the first `next`"; that holds only where the range's upper bound is the document's end (`Text.of(["aa"]).iterRange(1,0).next(1)`: plain cm6 "aa", patched cm6 and Ferrum "" done; 967 of 1,150 such cases differ from skip 0 in plain cm6, 0 of 857 with the start at the end).
  - VB-2: the mutants `>` to `<` and `>` to `==` at `src/text.rs:1149:24` (`PartialCursor::next`) are missed and not equivalent: `iter_range(1,3)` then `next(isize::MAX)` panics "attempt to add with overflow" on the mutant, where Ferrum and patched cm6 return "" done (the clip is what keeps D17 there).
  - VB-3: the mutant `1 + text.lines()` to `1 * text.lines()` at `src/change.rs:729:63` (`SetPartJson::serialize`, `.018`) is missed and not equivalent: serde_json ignores the length hint, bincode writes it (2 for 3 on the set {1..2, insert "x\ny"}).
  - VB-4: the `Tree::Node` arm of `Text::serialize_lines` (`src/text.rs:744`, `.018`) is reached by no check (an inserted text of more than 32 lines); its output matches on a probe of 100 lines.
- **Open because.** Plan "Improvement delta" step 3 items 2 to 5 name the verifier's findings as its output and no step after it for a batch: the pilot's and batch A's findings went to a consultant call. The fix touches a doc comment (the implementer's) and tests (the test-writer's), after the batch's gates; which runs, and which gates run again on them, no text settles.
- **Bears on it.** All four are low: the code does what patched cm6 does on every probe VB ran. VB-2 and VB-3 are inputs no test holds where a regression would pass every gate (VB-2 a panic on an extreme skip, VB-3 a wrong length prefix only a non-JSON serde format shows). VB-1 is a false statement about cm6 in a line callers read. The restated verdict (step 4) reads these lines and tests.
- **Blocks.** Step 4, the restated verdict.
- **Raised by.** The orchestrator, 2026-12-14.
