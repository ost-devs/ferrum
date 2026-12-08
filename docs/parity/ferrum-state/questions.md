# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q190.

## Q189. Two behaviors a decision leaves out whole are named by a test that does not assert their input class
- **Found.** By W9c's report (step 5 (g′) item 3, f16f62d), read again at that commit: `state.ChangeDesc.length.B2` ("negative or fractional entries are summed as numbers (sections [-5,-1,1.5,2] give length -3.5)") and `state.ChangeDesc.newLength.B2` ("Any negative ins, not only -1, counts as an unchanged span ([2,-3,1,-1] gives newLength 3)") (`raw/behaviors.jsonl`) have every fixture left out by `state.cm6.160.d1` (F0015, F0016, F0019 by W9c's report; not counted again by the orchestrator). Their one `// covers:` line is `crates/ferrum-state/tests/written_change.rs:458`, on `json_readers_return_err_for_a_total_beyond_isize_max`, which asserts totals above `isize::MAX`. The negative and fractional sections and the negative `ins` other than -1 are asserted, one case each, by `readers_return_err_for_numbers_outside_the_domain` (`:145`), whose covers line names only `state.cm6.160.d1`.
- **Open because.** `docs/workflow/implementation.md` §2 item 5 as amended by M52 says the decision's written test that names such a behavior asserts the decided result on every part of its input class that Ferrum's types can hold; `impl_check tree` and `handoff` count the two as named and pass, since they read the `// covers:` line, not what the test asserts. W9c's card (`cards/test-writer.md` "Conformance step 5 (g′), run W9c") listed only Q188's four, and W9c changed neither line.
- **Bears on it.** Item 4's T run reads the tests the round lists, and a `WEAKER` line on `:458` would be the same finding as Q188's. Not verified by the orchestrator: whether other behaviors that a decision leaves out whole are named only by a test that asserts another part of their class; no tool counts that.
- **Blocks.** Nothing before item 4; item 4's T run on `written_change.rs`.
- **Raised by.** Orchestrator, from W9c's report, 2026-12-08.

