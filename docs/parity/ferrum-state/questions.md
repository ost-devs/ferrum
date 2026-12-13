# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q221.

## Q220. The tests of `state.imp.018`, a row that adds functions, cannot compile before its code commit
- **Found.** TB2's card (items 3 and 4, written by the orchestrator) asked for a written test of `ChangeDesc::as_json` and `ChangeSet::as_json` and for the G8 entry `change_desc.as_json.stringify` before the implementer's run. Neither function exists at c10b097: a test calling them makes the whole `written_change` target and the `g8` bench fail to build, against the card's own checks (`cargo bench --no-run` builds; every test of `written_change` passes but those of unwritten code) and the rule that a test compiles and fails at a `todo!()` (`docs/workflow/implementation.md`). TB2 held both, written and checked, in `.scratch/delta/step3/batch-b/tb2/items-3-4.patch` (`git apply --check` passes at c10b097): `as_json_writes_the_text_of_to_json` over the 9 fixtures of `state.cm6.159` and `state.cm6.144` and each set's `desc()`, a helper test checking the listed ids against `fixtures/change.jsonl` (passes now), and the G8 entry. In a scratch copy with stubs `as_json(&self) -> serde_json::Value`, the test fails at a `todo!()` and passes on a stub returning `to_json()`; clippy is clean and the bench builds. The real signature returns `impl serde::Serialize + '_` (the row's `note`, N18); the test uses it only through `serde_json::to_string`.
- **Open because.** Plan "Improvement delta" step 3 item 2 orders a batch's tests before its code, and item 3 has the implementer add the functions; neither, nor N18, says where an added function's signature comes from before its code commit. The pilot and batch A had no row of kind `adds`, so no earlier card met it.
- **Bears on it.** Until the tests are in, `.018`'s code commit has no test of its text, and its G8 entry, which the row's `note` names as the measure of its time, does not exist. Only the test-writer may write `crates/*/tests/**` and `crates/*/benches/**` (`.claude/hooks/guard.py`); the implementer may not.
- **Blocks.** TB2's items 3 and 4, and batch B's implementer card for `.018`, the last of its five rows.
- **Raised by.** test-writer TB2 (reported), written by the orchestrator, 2026-12-13.
