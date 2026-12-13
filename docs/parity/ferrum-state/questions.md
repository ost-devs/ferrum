# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q220.

## Q218. The `reference` text of `state.imp.002` states a test that throws on a `char` that is not a string
- **Found.** The row's `reference` (`docs/parity/ferrum-state/raw/improvements.jsonl`, `state.imp.002`) states `typeof wordChars == "string" && wordChars.isWellFormed() && char.isWellFormed()`. A `char` that is not a string reaches `mirrors/cm6/state/src/charcategory.ts:32`: `/\S/.test` and `hasWordChar` convert it, and a value whose conversion holds a letter or digit is Word at `:31`. With `wordChars` "!" and `char` `["!"]`, plain cm6 returns Word (`["!"].indexOf("!")`), and that expression throws `TypeError: char.isWellFormed is not a function` (`.scratch/delta/step3/batch-b/state.imp.002/rb4/outside.trial.out`). The patch committed at d6c8bc3 adds `typeof char == "string"` and returns Word.
- **Open because.** Plan "Improvement delta" step 3 item 1 says a call with an argument of another type runs cm6's own lines, with `typeof` among the tests; the row's `reference` gives the narrower expression. The spec-auditor may not change the row.
- **Bears on it.** No fixture is affected: the improved file is the same with either expression (byte-equal to the trial's). Ferrum's `char` is `&str` (D12). What is observable is that the row text and the committed patch disagree, which step 3 item 5's verifier reads.
- **Blocks.** The verifier of batch B for `.002`.
- **Raised by.** spec-auditor RB4, 2026-12-13.

## Q219. A patch's domain test reads only the arguments of the function it changes, not those of the call that built the object
- **Found.**
  - `.002`: `charCategorizer(at)` (`mirrors/cm6/state/src/state.ts:373-376`) passes `at` only to `languageDataAt`. With `wordChars` "😀" from a provider that ignores the position, `charCategorizer(-1)`, `(1.5)` and `(NaN)`, each then called on "😃", give 0 plain and 2 patched (`.scratch/delta/step3/batch-b/state.imp.002/rb4/built.ts`, `built.*.out`). On "a😃😃b", `wordAt(1.5)` gives 0.5-6.5 plain and 0.5-1.5 patched (`wordat.ts`, `wordat.*.out`).
  - `.016`: `iterLines(1.5)` (`mirrors/cm6/state/src/text.ts:115-124`) reaches `PartialTextCursor` with integer, non-negative bounds through `line(1.5)`. On "one\ntwo\nthree", `next(-1)`, `next(0)` gives "three", then done, plain, and "two", "three" patched; `iterLines(1.5, 3)` then `next(-1)` gives "" plain and "two" patched (`.scratch/delta/step3/batch-b/state.imp.016/rb4/outside.*.out`).
- **Open because.** `docs/decisions/ferrum-state.md` "2026-12-13 · Q215, Q216 and Q217" says a call on an object that a call outside the domain built runs cm6's own lines. The guards at d6c8bc3 and 91a9b6f test only the arguments of the patched functions (`makeCategorizer`'s closure; `PartialTextCursor`'s constructor and `next`), which the building calls (`charCategorizer`, `wordAt`, `iterLines`) hand only in-domain values.
- **Bears on it.**
  - Ferrum cannot make these calls: `char_categorizer(at: usize)` (`crates/ferrum-state/src/state.rs:739`), `iter_lines(range: Option<(usize, usize)>)` (`crates/ferrum-state/src/text.rs:415`).
  - No committed fixture moves by it: no `state.charCategorizer` fixture has an `at` outside `usize`, and the `text.iterLines` fixtures with negative or fractional line numbers (F1039, F1040, F1041, F6005, F6015, F6025, F6035, F6045) are not among `.016`'s 10. The replay leaves those calls out by type, so the shown list cannot catch it (deduction from the fixture lists, as with Q216's negative bounds).
  - Not verified: other building calls with a position outside the domain reach the same lines.
- **Blocks.** Whether d6c8bc3 and 91a9b6f meet the rule, and so batch B's shown list and everything after it, from step 3 item 1.
- **Raised by.** spec-auditor RB4, 2026-12-13.
