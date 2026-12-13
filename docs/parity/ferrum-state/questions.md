# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q215.

## Q214. `state.imp.002`'s `better` names "rare ideographs", which its reference does not change
- **Found.** Under `.002`'s patch (`docs/parity/ferrum-state/oracle/improvements/state.imp.002/patch`), U+20000 with `wordChars` "😀", and U+20001 with `wordChars` U+20000, are `"Word"` both patched and plain (`.scratch/delta/step3/batch-b/state.imp.002/rb2/clauses.ts.out`, `.plain.out`); "😃" with `wordChars` "😀" moves from Word to Other, and U+1FA00 is Other patched and Word plain.
- **Open because.** The row's `better` says word motion and selection "do not treat unrelated emoji or rare ideographs as letters". The plan's step 5 writes the CHANGELOG entry from what each row changes for the person editing.
- **Bears on it.** `hasWordChar` makes every character with `\p{Alphabetic}` a Word before `wordChars` is read (`mirrors/cm6/state/src/charcategory.ts:17-19`, `:31`); every astral ideograph is Alphabetic, so the `wordChars` loop never decides an ideograph; an unlisted character that shares a surrogate with a listed one moves only when it is not Alphabetic (emoji, symbols). Deduction, not verified: the fallback without `\p` support (`charcategory.ts:20-25`) could differ; the harness's engine has `\p` support. Word motion lives in `@codemirror/commands`, not in the harness.
- **Blocks.** The row's text, before step 5's CHANGELOG entry; nothing of the code.
- **Raised by.** spec-auditor RB2, 2026-12-13.

