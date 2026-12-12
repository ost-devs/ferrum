# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q207.

## Q206. `state.imp.019`'s code makes two older written tests panic, and no step names them
- **Found.** `b3_set` (`crates/ferrum-state/tests/written_change.rs:658`) inverts a set of length 6 against `Text::of(&["ab"])`, of length 2. Under `.019`, `invert` panics there with `Change set of length 6 cannot be inverted against a document of length 2`. Two tests call `b3_set()` outside `panics`: `iter_changed_ranges_on_a_set_that_holds_no_text_for_an_insertion_panics` (`:674`, `// covers: state.ChangeDesc.iterChangedRanges.B4`), which also expects `NO_TEXT` from `ChangeSet::iter_changed_ranges`; and `of_given_a_set_that_holds_no_text_for_an_insertion_panics_where_cm6_reads_the_text` (`:733`, `// covers: D13`), which asserts `NO_TEXT`. Plan.md "Improvement delta" step 3 item 3 removes, for `.019`, the panic "holds no text", its `# Panics` texts and `ChangeSet::iter_changed_ranges`; after that removal the call at `:674` resolves through `Deref` to `ChangeDesc::iter_changed_ranges`.
- **Open because.** TA2's card (plan step 3 item 2) named the tests of the row's clauses and nothing else; items 2 and 3 name nothing for tests the code breaks; `.claude/rules/rust-crates.md` Tests 6 bars the implementer from editing them.
- **Bears on it.** Once every set holds its texts, `state.ChangeDesc.iterChangedRanges.B4` has no input that reaches it; the row's `note` calls the panic's site unreachable. The rest of each test (the `desc()` calls, `of` with a set that holds its texts) does not depend on the removed panic. The `NO_TEXT` constant and the module doc's sentence on Q166 and Q167 (`written_change.rs:10-11`) go stale too. Whether `impl_check tree` then still finds a check naming `state.ChangeDesc.iterChangedRanges.B4` was not verified. The same can hold for any row whose code removes a panic or a method: no step runs the existing tests against the row's behavior before its code.
- **Blocks.** `.019`'s code commit (plan step 3 item 3) and its gates; the implementer's card of batch A.
- **Raised by.** test-writer (batch A, run TA2), 2026-12-12; the card escape is the last `escape` row of `docs/progress/ledger.jsonl`.
