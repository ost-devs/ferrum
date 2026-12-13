# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q218.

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

## Q217. Eight improved fixtures of `state.imp.002` change only on a `char` that is not well-formed UTF-16, which the replay leaves out for `type`, so they show nothing and are not left out whole
- **Found.** `python3 tools/impl_check.py ferrum-state shown batch-b state.imp.016,state.imp.002,state.imp.012,state.imp.021,state.imp.018` at dc57b7a (after TB1, the rows adopted and their code not in) fails on `state.imp.002: 12 shown, 1 left out whole for type or char, of 21`: `text:F3504`, `F3510`, `F3516`, `F3546`, `F3576`, `F3582`, `F3612`, `F3618` are compared in part and do not mismatch. In each, `wordChars` is "😀" (U+D83D U+DE00) and every call whose output the patch changes (Word to Other) has a `char` holding a lone surrogate (`{"utf16": [56832]}`, `[55357]`, and longer strings with one), e.g. F3510 index 18, `{"utf16": [56832]}`; the replay leaves each such `categorize` out with reason `type`, argument `char` (`target/replay/ferrum-state/report.jsonl`), and compares the rest, which the patch does not change. The other 9 of `.002`'s 21 fixtures: 12 shown, 1 left out whole (`.scratch/delta/step3/batch-b/shown-batch-b.txt`).
- **Open because.** Q208 accepts an improved fixture that shows nothing only when the replay leaves it out whole, its first reason `type` or `char`; a fixture left out in part is not covered. Plan "Improvement delta" step 3 item 1 (3fda9b3) says a reference patch changes cm6 only on input Ferrum's types can express (D12) and keeps cm6's path on any other; `.002`'s reference (6a61b30) tests only `typeof wordChars == "string"`, so on a `char` that is not well-formed it takes the patched path, and these eight changes are of that kind.
- **Bears on it.** Ferrum's `char` argument is a `&str`, well-formed by its type; no Ferrum caller can pass a lone surrogate, so no Ferrum output can show these changes. `improve` passed at RB2 because these fixtures name `.002`'s behaviors (`state.CharCategory.Word.B5`, `.B6`). The shown list was written (`docs/parity/ferrum-state/conformance/delta/batch-b/shown.jsonl`, uncommitted) though the check failed. I did not check whether other adopted rows' patches change a call on input Ferrum's types cannot express inside a fixture compared in part.
- **Blocks.** Batch B's shown list, its per-row gate of `.002`, and so its tests' card (the improved file of `.002` may change).
- **Raised by.** The orchestrator, 2026-12-13.

