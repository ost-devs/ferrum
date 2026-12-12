# ferrum-state: implementer card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/implementer.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/implementer.md`).

## Improvement delta step 3, batch A, run IA: the code of `.013`, `.019`, `.015`, `.003`

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 3, for the rows `state.imp.013`, `state.imp.019`, `state.imp.015` and `state.imp.003` of `docs/parity/ferrum-state/raw/improvements.jsonl`, in that order. Read each row: `better` is what you implement, `note` what goes with it, `reference` how it was run in cm6. Each row's exact reference is its patch `docs/parity/ferrum-state/oracle/improvements/<row id>/patch`, a few lines of cm6, and every expected value of the checks comes from it. The tests are in already (TA2, TA3). Each row is one commit of its own, holding that row's change and nothing else, so that the gates run per row. The decisions: `docs/decisions/ferrum-state.md` "Q202" to "Q206".

**First,** open each file of `crates/ferrum-state/src/` you change with the Read tool, and change it with Edit, not through the shell: the rules of `crates/**` load only that way, and they bind this work. Two of them matter most here: `.claude/rules/rust-crates.md` "Annotations" (the form of a `cm6 deviation:` line) and `.claude/rules/decisions.md` (D1 positions, D13 panics, D16 improvements).

**The work, one commit per item, in this order.**
0. **The doc of `find_cluster_break`** (Q200, `docs/parity/ferrum-state/design.md` §1). Where its doc comment and the module comment of `crates/ferrum-state/src/char.rs` say "Unicode 17.0", say that it is the Unicode version of `unicode-segmentation` 1.13, which the repository's `Cargo.lock` holds, and that a build resolving a later 1.x gets that version's clusters. No code changes.
1. **`state.imp.013`.** The patch changes one comparison in cm6's `compare` (`mirrors/cm6/state/src/rangeset.ts:889`, `a.openEnd(end)` becomes `a.openEnd(end - dPos)`). Its counterpart is in `compare` (`crates/ferrum-state/src/rangeset.rs:1786`, the condition at `:1828`). In the doc comment of `RangeSet::compare`, replace the `cm6 deviation:` line that cites `state.cm6.188.d2` (`:887`, the mixed comparison in bytes this row removes) with this row's line (Q205).
2. **`state.imp.019`.** `ChangeSet::invert` (`crates/ferrum-state/src/change.rs:433`) panics when `doc.len() != self.length()`, with `Change set of length <length> cannot be inverted against a document of length <doc length>`, both in bytes (D1; Q203). Then remove what the row makes unreachable: the panic `The change set holds no text for one of its insertions` (`inserted_text`, `:942`), every `# Panics` text that names it (`crates/ferrum-state/src/change.rs:378`, `:460`, `:511`, `:531`, `:560`, `:608`, `:1112`; `crates/ferrum-state/src/state.rs:265`, `:346`; `crates/ferrum-state/src/transaction.rs:382`), and `ChangeSet::iter_changed_ranges` (`crates/ferrum-state/src/change.rs:537`): its callers reach `ChangeDesc::iter_changed_ranges` through `Deref`. Its entry in `crates/ferrum-state/src/README.md` goes too.
3. **`state.imp.015`.** The patch changes one length in cm6's `mergeTransaction` (`mirrors/cm6/state/src/transaction.ts:314`, `ChangeSet.empty(b.changes.newLength)`). Its counterpart is `merge_transaction` (`crates/ferrum-state/src/transaction.rs:783`).
4. **`state.imp.003`.** The patch gives cm6's `resolveTransaction` a flag that the inner call from `filterTransaction` sets, so that the inner resolve does not extend and extenders run once, after every filter (`mirrors/cm6/state/src/transaction.ts:340-392`). Its counterparts are `resolve_transaction` and `filter_transaction` (`crates/ferrum-state/src/transaction.rs:840`, `:866`). In the same commit (Q202), the four lines of `TransactionExtenderOutput` in `crates/ferrum-state/src/extension.rs` that cite `state.cm6.034.d1` (`:70`, `:76`, `:81`, `:85`: its doc comment and three `ferrum-only:` lines), and its row in `crates/ferrum-state/src/README.md` (`:97`), cite `state.cm6.034.d2` instead, the row that decides that form.

**The annotation.** Which items carry a row's `/// cm6 deviation: <what differs, as the caller sees it>, see <row id>` line is data: `python3 tools/conf_check.py ferrum-state g6 --row <row id> --changed <the commit before your row's commit>` lists every public function whose body reaches, on the compiler's call graph, a function your diff touches. Each listed function gets the line, in the doc comment that holds its `cm6:` line, or a line in `docs/parity/ferrum-state/conformance/delta/imp<nnn>/unmarked.txt` (`<Type::name> - <why its calls cannot show the difference>`; `<nnn>` is the row's number, as `imp013`). The verifier reads every reason. The tool's list, run with a comment line placed in the functions the patch changes (the run of 2026-12-12 at 82e23cf):
- `.013` (seeded in `compare`): `RangeSet::compare`, `RangeSet::map`, `ChangeDesc::iter_gaps`;
- `.019` (seeded in `ChangeSet::invert` and `inserted_text`): `ChangeSet::invert`, `apply`, `compose`, `iter_changes`, `iter_changed_ranges`, `to_json`, `of`; `ChangeDesc::iter_changed_ranges`, `compose_desc`; `EditorState::update`, `replace_selection`, `change_by_range`, `changes`; `Transaction::new_doc`, `state`, `reconfigured`. Seeded in `invert` alone, it lists `ChangeSet::invert` only. Your own diff decides the list;
- `.015` and `.003`: `EditorState::update`.

Your own run of the tool on each commit is what binds. Write each line from runs, as `.claude/agents/implementer.md` says: for each kind of input the line says differs, one input where plain and patched cm6 differ, and for each limit one input at it where they agree. Run both from one script with `python3 tools/oracle_patch.py ferrum-state run <row id> [--plain] <script.ts>`. Put the script under `.scratch/delta/step3/batch-a/ia/`, and list the inputs with their results in the report.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer`:
- `crates/ferrum-state/src/char.rs`, `crates/ferrum-state/src/rangeset.rs`, `crates/ferrum-state/src/change.rs`, `crates/ferrum-state/src/state.rs`, `crates/ferrum-state/src/transaction.rs` and `crates/ferrum-state/src/extension.rs`, only where the items say, plus the `cm6 deviation:` lines;
- `crates/ferrum-state/src/README.md`;
- `docs/parity/ferrum-state/conformance/delta/imp<nnn>/unmarked.txt` of each row (`imp013`, `imp019`, `imp015`, `imp003`), new files;
- `docs/parity/ferrum-state/questions.md`, for a question you raise, in the shape of `CLAUDE.md` "Raising a question".

A check you find wrong is reported, never edited. Tests, fixtures and the patches are not yours. `docs/parity/ferrum-state/fixtures/no-counterpart.jsonl` is the orchestrator's: it writes the file into each row's commit after you report.

**Check, run by you before each commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings; `RUSTDOCFLAGS="-D warnings" cargo doc -p ferrum-state --no-deps` clean.
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`. At your base the only failures are these:
  - the written test `invert_compares_the_byte_lengths_of_the_set_and_the_document` (`crates/ferrum-state/tests/written_change.rs`), until item 2;
  - the replay (`--test replay`), with 20 mismatches, every one a fixture of an improved file: `.013` 8, plus `rangeset:F5046`, which `state.cm6.188.d2` no longer leaves out (Q205); `.019` 7; `.003` 4. Its report is `target/replay/ferrum-state/report.jsonl`, whose `improved` field names the row.
  - The replay also stops on three lines of `no-counterpart.jsonl` that differ from the run: `change:F6090` and `F8018` (`.019`), and `rangeset:F5046` (`.013`).

  After each row's commit, that row's mismatches are 0, and its tests pass (`.015` and `.003`: the written tests TA2 put in `crates/ferrum-state/tests/written_state.rs`). Report each remaining failure's message head. A `no-counterpart.jsonl` line of a row you finished is expected; any other is a finding.
- `python3 tools/impl_check.py ferrum-state code <unit> --since <the commit before your row's commit>`, for the unit you changed: `rangeset`, `change` or `state`.
- `python3 tools/conf_check.py ferrum-state g6 --row <row id> --changed <the commit before your row's commit>` ends with every listed function annotated or in `unmarked.txt`. Its line "every adopted improvement row of kind `replaces` is named" fails for the rows not yet made, and passes for each row you made.
- `python3 tools/conf_check.py ferrum-state panics` lists no function.
- `python3 tools/impl_check.py ferrum-state tree` passes.

**Commit** each item alone, with explicit paths, on the current branch, without pushing: `git commit -m 'feat(ferrum-state): improvement delta step 3 IA, <what the row does> (<row id>)' -- <the paths you changed>`; for item 0, `docs(ferrum-state): improvement delta step 3 IA, the Unicode version of find_cluster_break (Q200)`. Never `git add -A`.

**Report:**
- the five commits;
- per row, the checks' output and the replay's counts;
- what was removed;
- each `cm6 deviation:` line, each `unmarked.txt` line, and the inputs it was written from;
- the questions;
- the two lines of `CLAUDE.md` "Reporting from a card".
