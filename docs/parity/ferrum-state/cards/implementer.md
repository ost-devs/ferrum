# ferrum-state: implementer card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/implementer.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/implementer.md`).

## Improvement delta step 3, batch B, run IB: the code of `.016`, `.002`, `.012`, `.021`, `.018`

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 3. It covers the rows `state.imp.016`, `state.imp.002`, `state.imp.012`, `state.imp.021` and `state.imp.018` of `docs/parity/ferrum-state/raw/improvements.jsonl`, in that order.

**The rows.** Read each row:
- `better` is what you implement;
- `note` is what goes with it;
- `reference` is how it was run in cm6.

Each row's exact reference is its patch, `docs/parity/ferrum-state/oracle/improvements/<row id>/patch`: a few lines of cm6, from which every expected value of the checks comes. `.018` has none; its text must equal `serde_json::to_string(&x.to_json())`.

**The domain.** A patch's changed lines run only where every value they read lies in D12's domain (plan step 3 item 1, *The patch's domain*). Ferrum's types hold nothing else, so implement the patched lines and nothing of cm6's fallback.

**The tests are in already** (TB1, TB2). Each row is one commit of its own, holding that row's change and nothing else, so that the gates run per row. The decisions: `docs/decisions/ferrum-state.md` "Q209" to "Q220", and "Two texts of `design.md` §5", and the rows of `docs/parity/ferrum-state/raw/decisions.jsonl` each row's `decisions` lists, which now state cm6's behavior as the floor and the row as what replaces it.

**First,** open each file of `crates/ferrum-state/src/` you change with the Read tool, and change it with Edit, not through the shell. The rules of `crates/**` load only that way, and they bind this work. Two matter most here:
- `.claude/rules/rust-crates.md` "Annotations", the form of a `cm6 deviation:` line and of a `ferrum-only:` line;
- `.claude/rules/decisions.md`: D1 positions, D12 types, D13 panics, D16 improvements.

**The work, one commit per item, in this order.**

0. **The README line of `char`** (M72). `crates/ferrum-state/src/README.md:44` says "UAX #29 at Unicode 17.0" as a fixed fact. Say what the doc comments of `crates/ferrum-state/src/char.rs:1-5` and `:142-146` say: the Unicode version is that of the `unicode-segmentation` the build resolves, 17.0 for the 1.13 the repository's `Cargo.lock` holds. Compare every other line of that README you change in this run with its item's doc comment in the same way. No code changes.

1. **`panics --reach` passes at the base** (M77's review, plan step 3 item 4). `python3 tools/conf_check.py ferrum-state panics --reach` fails at 70b1629 on what the pilot and batch A left:

   ```
   FAIL  every line of panics-unreached.txt is a comment or `<site key> <function> - <reason>`, its function one fn's name: 2 are not
           src/text.rs checked_text_length ChangeSet::iter_changed_ranges - …   (no fn has this name)
           src/text.rs not_a_boundary ChangeSet::iter_changed_ranges - …   (no fn has this name)
   FAIL  every pair panics-unreached.txt lists is an `open` pair: 3 are not
           src/change.rs inserted_text ChangeDesc::compose_desc
           src/change.rs inserted_text ChangeDesc::iter_changed_ranges
           src/change.rs inserted_text EditorState::replace_selection
   FAIL  every `open` pair is listed in docs/parity/ferrum-state/conformance/panics-unreached.txt with its reason (59 listed): 15 are not
           src/char.rs is_control <find_cluster_break, count_column, find_column, try_find_column, EditorState::word_at>   (src/char.rs:48)
           src/char.rs is_uax_boundary <the same five>   (src/char.rs:58)
           src/char.rs cluster_break <the same five>   (src/char.rs:99)
   ```

   - Run it yourself first. Each pair the tool reports for each open site has one path, in `.scratch/conformance/ferrum-state/panics/reach-open.txt`.
   - Make it pass in one commit of its own, before item 2. Each open pair is either stated under the public function's `# Panics`, where an input reaches it, or listed in `docs/parity/ferrum-state/conformance/panics-unreached.txt` with why no input does, in the file's own form (its header). Write a fact about an inner fn once, as its gate.
   - Remove the lines that name a function `.019` removed, and the listed pairs that are no longer open.
   - What you state comes from the code and a run, never from this list.

2. **`state.imp.016`.** The patch changes `PartialTextCursor`'s constructor and `next` (`mirrors/cm6/state/src/text.ts:482-486`, `:507-509`).
   - Its counterparts are `PartialCursor::new` and `PartialCursor::next_inner` (`crates/ferrum-state/src/text.rs:1084`, `:1100`).
   - The constructor clips `from` and `to` to the document's length. `next` clips a negative skip by `pos - to` or `from - pos`, and a positive one by `pos - from` or `to - pos`, by the cursor's direction. Read the patch for the exact bounds.
   - Every distance is then measured on the stretch it is walked over. The panics and other text of `state.cm6.225.d2` and `.d3`, and the walk past the document's end of `.d1`, go on calls where cm6 returns a value. The panic for a skip that ends inside a character stays (the row's `better`).
   - In the doc comment of `TextIterator::next` (`crates/ferrum-state/src/text.rs:1233`):
     - its steps describe the arithmetic: rewrite them to the patched one;
     - its `# Panics` keeps only what still panics, with the `<pos>` of `design.md` §5 (the offset from the start of its line where a walk lands inside a character, from the start of the string read where a cut falls inside one);
     - the two `cm6 deviation:` lines that cite `state.cm6.225.d2` and `state.cm6.225.d3` (`:1231`, `:1232`) are replaced by this row's line or lines.
   - Make the same changes to every comment of `text.rs` that states the old arithmetic (those citing `state.cm6.225.d1` to `.d3` at `:1043`, `:1071`, `:1130`, `:1151`, `:1193`, `:1211`, `:1215`, `:1220`), and to the row of `TextIterator::next` in `crates/ferrum-state/src/README.md` (`:306`).
   - The test of the arithmetic is `docs/parity/ferrum-state/conformance/g3prime/text-next/probe.rs`. Its `Model` is the patched arithmetic. Run `bash docs/parity/ferrum-state/conformance/g3prime/text-next/run.sh HEAD <a scratch dir>` after this item's commit; it must report 0 mismatches and no panic outside a skip that ends inside a character. Its output is not yours to commit: the orchestrator commits `probe.out` at the gates.

3. **`state.imp.002`.** The patch makes cm6's `makeCategorizer` test `wordChars` per code point (`mirrors/cm6/state/src/charcategory.ts:32`). Its counterpart is `make_categorizer` (`crates/ferrum-state/src/charcategory.rs:38`), whose comment at `:39` states the old test.

4. **`state.imp.012`.** The patch makes the `tabSize` facet's combine throw `Invalid tab size 0` (`docs/parity/ferrum-state/oracle/improvements/state.imp.012/patch`).
   - Its counterpart is the combine of `tab_size` in `BUILTINS`'s initializer (`crates/ferrum-state/src/facet.rs:127-128`).
   - It panics with the same message, out of `EditorState::create` or `Transaction::state`, never at a later read (the row's `note`).
   - `count_column`, `find_column` and `try_find_column` keep their panic for a `tab_size` of 0 (`state.cm6.216.d1`, which the row does not replace for a value the caller passes).
   - cm6 refuses a dynamic 0 when the state is built because it computes every dynamic slot in the constructor. Ferrum's `Configuration::get` (`crates/ferrum-state/src/facet.rs:1482`) calls the combine. The `.012` test of TB2 (`a_tab_size_of_zero_is_refused_where_the_state_is_built`) and `row-gate` show whether your change refuses it there.
   - The items that carry this row's line are listed by `g6 --row` after your change; the call graph resolves the facets' `dyn` combine (M77). The orchestrator's run, seeded in the combine, listed 24 public functions: `EditorState::create`, `from_json`, `update`, `replace_selection`, `change_by_range`, `changes`, `to_text`, `slice_doc`, `facet`, `to_json`, `tab_size`, `line_break`, `read_only`, `phrase`, `language_data_at`, `char_categorizer`, `word_at`, `field`, `try_field`; `Transaction::state`, `reconfigured`; `Facet::define`, `Facet::from`, `StateField::define`. Your own run binds; a function whose calls cannot show the refusal goes in `unmarked.txt` with why.

5. **`state.imp.021`.** The patch makes cm6's `fromJSON` throw at once for a field the JSON names whose spec has no `fromJSON` (`mirrors/cm6/state/src/state.ts:225-229`).
   - Its counterpart is `EditorState::from_json` (`crates/ferrum-state/src/state.rs:494`). It panics with `Field "<name>" has no from_json function` before it builds the state.
   - Then remove what the row makes unreachable (the row's `note`): the later panic of the initializer `from_json` adds, and every `# Panics` text and `cm6 deviation:` line that names it. They are at `crates/ferrum-state/src/state.rs:203` and `:211`, `:229-236`, `:424` and `:431`, `:482` and `:491`, and `crates/ferrum-state/src/transaction.rs:438` and `:448`. Keep `to_json`'s (`state.rs:442`, `:446`), which the row does not touch.
   - A text you are unsure the row makes unreachable is kept and named in your report.

6. **`state.imp.018`, the skeleton** (plan step 3 item 3, *A row of kind `adds`*; Q220). `ChangeDesc::as_json(&self)` and `ChangeSet::as_json(&self)`, each with the signature `as_json(&self) -> impl serde::Serialize + '_` (N18). Their text, written by `serde_json::to_string`, will equal that of `to_json()` byte for byte (the row's `note`).
   - Each gets its doc comment, `/// ferrum-only: …, see state.imp.018` and `name: see N18` lines, and a row in `crates/ferrum-state/src/README.md`.
   - Add `serde = "1"`, without `derive`, to `[dependencies]` of `crates/ferrum-state/Cargo.toml`, with a comment naming the row as `unicode-segmentation`'s does (`design.md` §1 already lists it).
   - The body reaches a `todo!()` when the function is used. A bare `todo!()` body does not compile under edition 2024: the hidden type becomes `!`, which implements no `Serialize`. Use a private view type whose `serialize` is `todo!()`, with no `dead_code` warning.
   - Then stop and report: the orchestrator commits the tests that call these functions, and resumes you for item 7.

7. **`state.imp.018`, the body**, when you are resumed after the tests' commit. Write the numbers and arrays straight from the sections, with no intermediate `Value`. The tests that fail at that commit are given to you then (M71).

**The annotation.** Which items carry a row's `/// cm6 deviation: <what differs, as the caller sees it>, see <row id>` line is data:

```
python3 tools/conf_check.py ferrum-state g6 --row <row id> --changed <the commit before your row's commit> --later <the batch's rows after it>
```

It lists every public function whose body reaches a body your diff touches, on the compiler's call graph, which resolves a trait object's calls, a closure in a static included (M77). A line of code your diff touches that no body holds (a const, a field, an attribute) fails, unless `unmarked.txt` lists it as `src/<file>:<line> - <reason>`. Each listed function gets the line, in the doc comment that holds its `cm6:` line, or a line in `docs/parity/ferrum-state/conformance/delta/imp<nnn>/unmarked.txt` (`<Type::name> - <why its calls cannot show the difference>`; `<nnn>` is the row's number, as `imp016`). The verifier reads every reason.

The orchestrator's run of the tool, with a comment placed in the functions the patch changes (a worktree of 38a25f0):
- `.016`: `Text::iter_range`, `Text::iter_lines`, `TextIterator::next`;
- `.002`: `EditorState::char_categorizer`, `EditorState::word_at`;
- `.021`: `EditorState::from_json`.

Your own run on each commit is what binds.

Write each line from runs, as `.claude/agents/implementer.md` says. For each kind of input the line says differs, give one input where plain and patched cm6 differ; for each limit, one input at it where they agree. Run both from one script with `python3 tools/oracle_patch.py ferrum-state run <row id> [--plain] <script.ts>`. Put the script under `.scratch/delta/step3/batch-b/ib/`, and list the inputs with their results in the report.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer`:
- `crates/ferrum-state/src/text.rs`, `charcategory.rs`, `facet.rs`, `state.rs`, `transaction.rs` and `change.rs`, only where the items say, plus the annotation lines;
- `crates/ferrum-state/src/README.md` and `crates/ferrum-state/Cargo.toml`, and `Cargo.lock` if `serde` changes it;
- `docs/parity/ferrum-state/conformance/delta/imp<nnn>/unmarked.txt` of each row, as new files, and `docs/parity/ferrum-state/conformance/panics-unreached.txt`;
- `docs/parity/ferrum-state/questions.md`, for a question you raise, in the shape of `CLAUDE.md` "Raising a question".

A check you find wrong is reported, never edited. Tests, fixtures and the patches are not yours. `docs/parity/ferrum-state/fixtures/no-counterpart.jsonl` is the orchestrator's: it writes the file into each row's commit after you report.

**Check, run by you before each commit:**
- `cargo fmt --all`;
- `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `RUSTDOCFLAGS="-D warnings" cargo doc -p ferrum-state --no-deps` clean.
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`:

   The tests that fail at your base (the floor's replay with batch B's tests and replayer changes in, each test with its row):

   ```
   Run at 70b1629: python3 tools/impl_check.py ferrum-state row-gate --later state.imp.016,state.imp.002,state.imp.012,state.imp.021,state.imp.018 --floor 5e7e822
   tests that fail at 70b1629, with the improvement rows each names: 7
           tests/written_state.rs a_tab_size_of_zero_is_refused_where_the_state_is_built: ['state.imp.012']
           tests/written_state.rs from_json_refuses_at_once_a_field_without_from_json_that_a_higher_init_hides: ['state.imp.021']
           tests/written_state.rs from_json_with_a_field_that_has_no_from_json_panics_with_ferrum_s_message: ['state.imp.021']
           tests/written_state.rs word_chars_matches_an_astral_character_by_character: ['state.imp.002']
           tests/written_text.rs a_partial_cursor_over_a_range_beyond_the_document_reads_the_part_the_document_holds: ['state.imp.016']
           tests/written_text.rs a_partial_cursor_reads_only_its_range_with_a_skip: ['state.imp.016']
           tests/written_text.rs a_partial_cursor_skip_that_ends_inside_a_character_panics: ['state.imp.016']
   tests that name a --later row and pass: 0
   ```

   Without the floor (`cargo test` itself), the replay also mismatches on the improved fixtures of the rows whose code is not in (26 at the base).

  At item 6's commit every test gives what it gave before it (`impl_check tree` fails only on the skeleton's `todo!()`s). After each other row's commit, that row's mismatches in the replay are 0 and its tests pass. Report each remaining failure's message head. A `no-counterpart.jsonl` line of a row you finished is expected; any other is a finding. The replay's report is `target/replay/ferrum-state/report.jsonl`, whose `improved` field names the row.
- `python3 tools/impl_check.py ferrum-state code <unit> --since <the commit before your row's commit>`, for the unit you changed: `text`, `state` or `change`.
- `python3 tools/conf_check.py ferrum-state g6 --row <row id> --changed <the commit before your row's commit> --later <the rows after it>` ends with every listed function annotated or in `unmarked.txt`.
- `python3 tools/conf_check.py ferrum-state panics` lists no function, and `python3 tools/conf_check.py ferrum-state panics --reach` passes (from item 1's commit on).
- `python3 tools/impl_check.py ferrum-state tree` passes.

**Commit** each item alone, with explicit paths, on the current branch, without pushing. Never `git add -A`.
- Item 1: `git commit -m 'docs(ferrum-state): improvement delta step 3 IB, panics --reach at the base (M77)' -- <the paths you changed>`.
- Items 2 to 5 and 7: `git commit -m 'feat(ferrum-state): improvement delta step 3 IB, <what the row does> (<row id>)' -- <the paths you changed>`.
- Item 6: `git commit -m 'feat(ferrum-state): improvement delta step 3 IB, the skeleton of as_json (state.imp.018)' -- <the paths you changed>`.
- Item 0: `docs(ferrum-state): improvement delta step 3 IB, the Unicode version in src/README.md (M72)`.

**Report:**
- the seven commits to item 6, and at the resume the eighth;
- `panics --reach`'s output before and after item 1;
- per row, the checks' output and the replay's counts;
- `run.sh`'s counts after item 2;
- what was removed;
- each `cm6 deviation:`, `ferrum-only:` and `unmarked.txt` line, with the inputs it was written from;
- the questions;
- the two lines of `CLAUDE.md` "Reporting from a card".
