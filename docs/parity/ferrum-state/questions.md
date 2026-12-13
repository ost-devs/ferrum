# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q217.

## Q215. Line 28 of the crate's plan, step 3 item 1 of the improvement delta, is above the size `check_refs` allows a plan line
- **Found.** After 160379e (Q213), `python3 tools/check_refs.py docs .claude tools` reports `PLAN docs/parity/ferrum-state/plan.md:28 a line of 6069 bytes, above 6000`; every commit's check now fails on it.
- **Open because.** The plan's text is the consultant's to write (`docs/workflow/README.md` §3); the check's message says a decision rewrites the text it changes and its reasons go to its record.
- **Bears on it.** Item 1 holds the rules of a reference, the Q205, Q209, Q210 and Q213 sentences and the Model's; workers of batch B read it whole from their cards (RB3, TB1).
- **Blocks.** Nothing: the orchestrator commits with this one finding until the consultant's next call.
- **Raised by.** The orchestrator, 2026-12-13.

## Q216. The clip of `state.imp.016`'s constructor changes patched cm6's output on a call Ferrum cannot express
- **Found.** On `Text.of(["abcdef"])`, `iterRange(7, -2)` then `next(1.2)` gives "abcdef" under `.016`'s patch (7b21fb4) and "abcde" under plain cm6 (`.scratch/delta/step3/batch-b/state.imp.016/rb3/beyond.ts.out`, `.plain.out`, last line); the call is one of `text:F7168`'s `check.partialCursor` cases (`rb3/beyondfx.ts.out`). Seven other F7168 calls with integer bounds beyond the document and fractional skips differ only in the internal `pos`. No fixture moves: F7168 compares patched cm6 with the patched `FlatPartial`, which still agree; `improve` reports 0 cm6 tests changed.
- **Open because.** Plan "Improvement delta" step 3 item 1 says the patch changes cm6 only on input Ferrum's types can express (D12) and keeps cm6's path on any other, a fractional number among them; the row's `reference` says that for any other value cm6's lines run unchanged. That holds for the lines of `next` (patched `text.ts:513-514`), which then run on the `from` and `to` the constructor already clipped; the constructor's test of its input (`text.ts:488`) cannot know a later skip will be fractional. Q213's record does not address this case.
- **Bears on it.** Observable only through a fractional skip, which Ferrum's `isize` skip cannot express, so no Ferrum caller sees it. Plain cm6's "abcde" is the `.d3` arithmetic (a skip clipped by `to - pos = 1`, then raised by `pos - to`, negative, so 0 added); the patched "abcdef" is the whole range. RB3's deduction: no constructor clip alone can meet the rule that the patch writes nothing outside D12's inputs.
- **Blocks.** Nothing of batch B's fixtures, tests or code (the replayer's shadow is fed Ferrum's integer skips); possibly the wording of the row's `reference` and of the plan's D12 sentence.
- **Raised by.** spec-auditor RB3, 2026-12-13.

