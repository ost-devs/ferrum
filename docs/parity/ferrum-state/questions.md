# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q175.

## Q174. I3c's check `panics` cannot pass while `EditorState::update`'s D1 pair is left to the next run
- **Found.** After I3c's item 2 (`ChangeSet::of`'s text without the link to `compose`), `python3 tools/conf_check.py ferrum-state panics` fails with one function: `src/state.rs:246 update: 'Position <pos> is not on a character boundary of the document'`. The panic is raised by W5's test `update_with_a_sequential_spec_that_cuts_a_character_an_earlier_spec_inserts_panics` (`crates/ferrum-state/tests/written_state.rs:1146`). `update`'s `# Panics` (`crates/ferrum-state/src/state.rs:231-243`) quoted that message only through its link to [`ChangeSet::of`], whose text quoted it only through its link to `compose`.
- **Open because.** The card's section "Conformance step 5 (e), run I3c" (`docs/parity/ferrum-state/cards/implementer.md`) asks, among the checks before the commit, that `panics` list no function, and in item 2 that the pairs of `EditorState::changes`, `change_by_range` and `update` at the D1 site be left open for the next run; its commit paths do not include `src/state.rs`. The decision "Q172 and Q173" (`docs/decisions/ferrum-state.md`, part "Q172. Decision") says `update` with a `sequential` spec states the cut, which is a change to `update`'s text. Neither text says which of the two gives way in this run.
- **Bears on it.** `panics --reach` marks the pair (`src/text.rs not_a_boundary`, `EditorState::update`) `open`, as the card expects; `panics`, which runs the tests, sees the same message raised through `update` and finds no text that quotes it. The fix is one clause of `update`'s `# Panics` (the `sequential` case of Q173: `<pos>` in the spec's own coordinates), in a file outside this run's paths. `EditorState::changes` and `change_by_range` raise no such panic in the tests, so `panics` does not list them.
- **Blocks.** Nothing of I3c's own items; `panics` stays failing on `update` until the run that writes `state`'s texts.
- **Raised by.** Implementer of conformance step 5 (e) I3c, 2026-12-03.
