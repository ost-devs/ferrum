# ferrum-state: implementer card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/implementer.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/implementer.md`).

## Improvement delta step 3, the pilot `state.imp.001`, run I1: its code

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 3, for the row `state.imp.001` of `docs/parity/ferrum-state/raw/improvements.jsonl`. Read its line: `better` is the rule you implement, and `reference` describes how the rule was run in cm6. The crate conforms to cm6 and is now made better than cm6, one row at a time. Each change is made behind an annotation and nothing else changes. This row moves grapheme clusters from the ported table of `@marijn/find-cluster-break` 1.0.4 to UAX #29 extended grapheme clusters at Unicode 17.0, with the row's tailoring of the ZWJ and its rule for `include_extending == false`. The exact reference is the patch `docs/parity/ferrum-state/oracle/improvements/state.imp.001/patch`: cm6 with the rule written in. Every expected value of the checks comes from it.

**First,** open `crates/ferrum-state/src/char.rs` with the Read tool, and change the crate's files with Edit, not through the shell: the rules of `crates/**` load only that way, and they bind this work. Two of them matter most here: `.claude/rules/rust-crates.md` "Annotations" (the form of a `cm6 deviation:` line) and `.claude/rules/decisions.md` (D1 positions, D2 clusters).

**The work.**
1. **The rule.** `cluster_break` (`src/char.rs:123`) is the one private function through which every caller reaches the rule: `find_cluster_break` (`:196`), `count_column` and `find_column` (`src/column.rs:41`, `:67`), and `EditorState::word_at` (`src/state.rs:766`, `:773`). Rewrite it, and only it, on `unicode_segmentation::GraphemeCursor::new(pos, s.len(), true)` over the whole string, as `docs/parity/ferrum-state/design.md` §1 and §4 ("Grapheme clusters") say. Keep cm6's results where the patch keeps them:
   - the tailoring of a ZWJ;
   - the rule for `include_extending == false`;
   - the first boundary strictly after or strictly before `pos`;
   - `pos` itself when there is none.

   Read the patch for the exact rule. How the cursor answers is in `.scratch/rust-researcher/delta-step1/facts.md` section 5 (`GraphemeCursor`, `next_boundary`, `prev_boundary`, `is_boundary`, the context it asks for), and the crate's own source is in cargo's registry. For the property Control, CR or LF that the tailoring reads, the patch has a 17-range table from `GraphemeBreakProperty.txt` 17.0.0. If the crate exposes the property, use that; otherwise ask `rust-researcher` for what it exposes before writing a table of your own.

   Unchanged:
   - A `pos` beyond the end still panics (`state.cm6.212.d1`, the existing `cm6 deviation:` line at `:195`; `crates/ferrum-state/tests/written_text.rs:60`). Positions are UTF-8 byte offsets (D1).
   - No call becomes whole-string work. cm6 examines O(k²) code points backward through a cluster of k (`state.findClusterBreak.B13` in `docs/parity/ferrum-state/conformance/costs.jsonl`). G8's entries `char.find_cluster_break.back_cluster` and `back_regional` (`crates/ferrum-state/benches/g8.rs`) time it.
2. **What the row makes unreachable goes.** Remove the ported table and `is_extending_char` (`src/char.rs:8-93`), and every other helper that only they used.
3. **The annotation.** Add a line `/// cm6 deviation: <what differs, as the person editing sees it>, see state.imp.001`, in the doc comment that holds the `cm6:` line, on:
   - `find_cluster_break` (`src/char.rs:194`);
   - `count_column` (`src/column.rs:24`);
   - `find_column` (`src/column.rs:79`);
   - `EditorState::word_at` (`src/state.rs:759`).

   A doc text that describes the 1.0.4 rule is rewritten for the new one. This covers the module comment `src/char.rs:1-6`, `cluster_break`'s comment, and the `char` entry of `crates/ferrum-state/src/README.md` (`:43-49`).
4. **The dependency.** Move `unicode-segmentation = "1.13.3"` from `[dev-dependencies]` to `[dependencies]` in `crates/ferrum-state/Cargo.toml`, with a comment naming `design.md` §1 and the row. Do not run `cargo update`. This checkout's lock holds 1.13.3. How the version is held in a clone is Q200, which is not yours.
5. **The notices.** In `THIRD-PARTY-NOTICES.md`:
   - Reword the first paragraph of the section "@marijn/find-cluster-break" (`:39`) so that it says the crate no longer ports the package, and that `docs/parity/ferrum-state/oracle/improvements/state.imp.001/patch` carries its code under its license. The license text stays.
   - In "Unicode data" (`:69`), replace the clause on the table ported from the package with what holds now. The copy of `GraphemeBreakTest.txt` stays. Read `unicode-segmentation`'s own license files in cargo's registry: if they ask for a notice, that is a question, not a line you write.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer`:
- `crates/ferrum-state/src/char.rs`, `src/column.rs` and `src/state.rs`, only where items 1 and 3 say;
- `crates/ferrum-state/src/README.md`;
- `crates/ferrum-state/Cargo.toml`;
- `THIRD-PARTY-NOTICES.md`;
- `docs/parity/ferrum-state/questions.md`, for a question you raise, in the shape of `CLAUDE.md` "Raising a question".

A check you find wrong is reported, never edited. Tests, fixtures and the patch are not yours.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings; `RUSTDOCFLAGS="-D warnings" cargo doc -p ferrum-state --no-deps` clean.
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: every test passes. This includes:
  - `grapheme_break_test_of_the_unicode_version` and `count_column_and_find_column_are_inverse_around_a_tab` (`crates/ferrum-state/tests/written_text.rs`), which fail on the 1.0.4 port;
  - the replay, which at your base fails with 101 mismatches, all fixtures of `docs/parity/ferrum-state/fixtures/improved/state.imp.001.jsonl`. Its report is `target/replay/ferrum-state/report.jsonl`; report its count of lines carrying `"improved": "state.imp.001"` (133).
- `python3 tools/impl_check.py ferrum-state code text --since 6aaba4a`.
- `python3 tools/conf_check.py ferrum-state g6`: every `cm6 deviation:` names a row, and the adopted row of kind `replaces` is named.
- `python3 tools/conf_check.py ferrum-state panics` lists no function.
- `python3 tools/impl_check.py ferrum-state tree` passes.
- `cargo bench -p ferrum-state --bench g8 -- --entry char.find_cluster_break`: report the times at the three sizes beside those at your base, which the test-writer measured. Per operation, at n, 10n and 100n:

  | entry | n | 10n | 100n |
  |---|---|---|---|
  | `back_cluster` | 46 µs | 4.6 ms | 466 ms |
  | `back_regional` | 496 ns | 4.5 µs | 45 µs |

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'feat(ferrum-state): improvement delta step 3 I1, grapheme clusters by UAX #29 (state.imp.001)' -- <the paths you changed>`. Never `git add -A`.

**Report:**
- the commit;
- the checks' output;
- the rule as written (file and lines), with how it gives the tailoring and the `include_extending == false` rule;
- what was removed;
- each `cm6 deviation:` line;
- the G8 times;
- the questions;
- the two lines of `CLAUDE.md` "Reporting from a card".
