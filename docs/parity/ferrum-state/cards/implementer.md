# ferrum-state: implementer card


Written by the orchestrator from `docs/parity/ferrum-state/plan.md` "Implementation". Your assignment (the spawn prompt) names the step. Reference: `@codemirror/state` 6.7.6 in `mirrors/cm6/state/`, with `@marijn/find-cluster-break` 1.0.4 in `mirrors/marijn/find-cluster-break/`.

## Step U0: the skeleton

**What it is for.** Every later step stands on it. The `test-writer` writes the fixture replayer and the tests against these signatures without seeing any code, so a signature that cannot express what cm6's callers pass, or that expresses what the decisions exclude, becomes a wrong check or a fixture left out. The consultant approves the skeleton by reading the signatures against `design.md`, so nothing in it may be a choice of yours that the design and the decisions do not make: such a case is a question in your report (shape: `CLAUDE.md` "Raising a question"), and the item is written as cm6's declaration suggests with a `// QUESTION <n>` comment beside it so the consultant finds it.

**What binds.** Read these whole before writing:
- `docs/parity/ferrum-state/design.md` (every section binds: its modules, number types, the Rust form of each cm6 idiom, core types, errors, threading, `StateCommand`, and under "The fixture replayer" the paragraph "Identity" for what `__test` must offer);
- `.claude/rules/decisions.md` (D1, D2, D5, D6, D11 to D16), `.claude/rules/rust-naming-decisions.md` (N1 to N11) and `.claude/rules/rust-crates.md`: they load when you touch `crates/`;
- `docs/parity/ferrum-state/raw/decisions.jsonl`: 44 rows keyed by inventory id; the rows of class `form` say the Rust form of their item, the others what the code will do;
- `docs/parity/ferrum-state/raw/inventory.jsonl`: the 261 rows whose `disposition` is `CORE` are the public items to write; the 3 `DROP` rows get no Rust item;
- `docs/parity/ferrum-state/raw/names.jsonl`: the 77 items whose name is not the mechanical conversion, each with the entry (`N<n>`) that names it;
- `docs/parity/ferrum-state/raw/replay.jsonl`: the rows whose `how` is `test` or `identity` say what the replayer must read that the public API does not give; those members go in `__test`;
- `docs/parity/ferrum-state/raw/throws.jsonl`: 27 explicit throws (the variants of `Error`) and 47 implicit ones (the table of `implementation.md`).
For a type or a parameter, read cm6's declaration at the row's `file` and `line`.

**What you write.**
- `Cargo.toml` (the workspace) and `crates/ferrum-state/`: license `MIT` (D9); one dependency, `serde_json`; the feature `__test`, off by default, which `cargo test` with no flags turns on (a dev-dependency of the crate on itself with the feature does it).
- Every module of `design.md` §1, one file per module (`src/<module>.rs`). The file name is what later checks use to tell a unit's code: `text`, `char`, `column`, `charcategory` are unit U1; `change`, `selection` U2; `rangeset` U3; `facet`, `config`, `extension`, `transaction`, `state` U4.
- Every public item of the 261 `CORE` rows, with its signature, a doc comment sufficient to use it (what it does, `# Panics` with cm6's message where D13 gives one), and its annotations (`.claude/rules/rust-crates.md` "Annotations"). The annotation scan joins the mapping lines with the inventory: write the cm6 name as the row's `item` spells it (`Text.length`, `EditorState^create`; `.` in place of `^` is read as the same name). Every public item needs exactly one mapping line, enum variants and public fields included; modules, re-exports and the methods of a trait implementation need none. A public item with no cm6 row is `/// ferrum-only: <reason>, see <decision>` and exists only where a decision or the design names it.
- `Error` (`design.md` §5) with its `Display`.
- `#[doc(hidden)] pub mod __test` under the feature (D15), with the members the `test` and `identity` rows of `raw/replay.jsonl` and the identity table of `design.md` §10 need.
- `todo!()` as the whole body of every function. The only bodies that may hold code are constructors of plain data (a struct literal of the arguments, a `Default`): the check lists every function whose body is not `todo!()` and the consultant reads the list. Trait implementations whose body would be behavior (`PartialEq`, `Display`, `Debug` of `ChangeDesc`) are `todo!()` too: a test must fail against the skeleton.
- One crate-level `#![allow(unused_variables, dead_code)]` in `src/lib.rs`, and no other `allow`.
- `docs/parity/ferrum-state/implementation.md`: a heading per later use ("Implicit throws", "Native mechanisms", "Cases of cm6 with no behavior row", "Checks believed wrong", "Changes to checks after their code"; leave the last four empty) and, under "Implicit throws", the table `design.md` §5 asks for: each of the 47 implicit rows of `raw/throws.jsonl` named by its `<file>:<line>` as the row's `cm6` field writes it (`text.ts:177`), with which of the three it is (excluded by type, with the decision or signature that excludes it; does not compile; a panic with Ferrum's message, with the message) . The check looks for each `<file>:<line>`.

**What you do not write.** Nothing under `crates/ferrum-state/tests/` (a hook blocks it) and no behavior.

**Check, run by you before you report:** `python3 tools/impl_check.py ferrum-state skeleton`. It runs `cargo build`, `cargo test --no-run` and `cargo clippy --all-targets` for the workspace (zero warnings), checks that `__test` is on in the test build, runs the annotation scan, lists the functions whose body is not `todo!()`, and looks for the 47 throw sites in `implementation.md`. Put its whole output in your report. A failure you cannot remove without making a choice the decisions leave open stays, with its question.

**Budget.** 350,000 tokens. If you pass 500,000, stop and report where you are.

**Commit** with explicit paths, on the current branch, without pushing: `git commit -m 'feat(ferrum-state): skeleton' -- Cargo.toml crates/ferrum-state docs/parity/ferrum-state/implementation.md` (add new files with `git add <path>` first; never `git add -A`).

**Report:** the output of the check; the questions; the public items whose signature you derived from a rule rather than read from `design.md` or a decision row, by rule; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U0, second part: the changes the skeleton's approval asks for

**What it is for.** The consultant approved the skeleton of commit 5eebfec with changes (record: `docs/decisions/ferrum-state.md`, "The skeleton approved with changes"). Until they are made, the signatures the `test-writer` reads are not the approved ones. Read again, because they changed: `docs/parity/ferrum-state/design.md` "Rust forms of cm6's idioms" with its table "Types cm6 does not name", D14 (`.claude/rules/decisions.md`), N8 and N12 to N17 (`.claude/rules/rust-naming-decisions.md`), and "Annotations" of `.claude/rules/rust-crates.md` (`cm6 impl:`). Then make exactly these changes; everything not listed stays (public modules, `Deref` for `ChangeSet` and `Facet`, `Slot`, `TouchesRange`, `ChangeSpec`, `TextSpec`, `user_event: String`, the three panic messages, the table of 47 implicit throws).

1. **Effects and annotations.** `StateEffect` and `Annotation` have no type parameter. `StateEffectType<T>::of(value) -> StateEffect` and `AnnotationType<T>::of(value) -> Annotation`. `StateEffect::value<T>(&self, ty: &StateEffectType<T>) -> Option<&T>` (`cm6: StateEffect.value`) and `StateEffect::is<T>(&self, ty: &StateEffectType<T>) -> bool`. `Annotation::value<T>(&self, ty: &AnnotationType<T>) -> Option<&T>` (`cm6: Annotation.value`). `Annotation::is<T>(&self, ty: &AnnotationType<T>) -> bool`, annotated `cm6: Annotation.type` and `name: see N12`. `StateEffectType<T>` and `AnnotationType<T>` take `T` sized, with `PartialEq` for the same `T` only. Remove the `From<…<T>>` conversions into the erased forms and `__test::effect_type`. Lists are `Vec<StateEffect>`, `Vec<Annotation>`, `&[StateEffect]`.
2. **Callbacks called only during the call (D14).** No `Send`, `Sync` or `'static`: `impl FnMut` for `iter_gaps`, `iter_changed_ranges`, `iter_changes`, `RangeSet::between` and `change_by_range`; `RangeSetUpdate<'a, T>` with `filter: Option<&'a mut dyn FnMut(usize, usize, &T) -> bool>`; `FacetEnables::Function(Box<dyn FnOnce(&Facet<I, O>) -> Extension>)`; `StateFieldSpec.provide: Option<Box<dyn FnOnce(&StateField<T>) -> Extension>>`. The `&mut self` receivers of `RangeComparator` and `SpanIterator` stay.
3. **Results that can be absent (N13).** `ChangeDesc::map_pos(pos, assoc) -> usize` and `try_map_pos(pos, assoc, mode) -> Option<usize>`; `find_column(string, col, tab_size) -> usize` and `try_find_column(string, col, tab_size) -> Option<usize>`. The `try_` ones carry `ferrum-only: cm6's overload …, see N13`. `min_point_size: Option<usize>` stays.
4. **Facets.** Add the bound `I: Clone`. `FacetConfig<I, O = Vec<I>>` with `combine` not an `Option`; `impl<I: Clone> Default for FacetConfig<I, Vec<I>>` only; `FacetConfig::new(combine: impl Fn(&[I]) -> O + Send + Sync + 'static)`, annotated ferrum-only, see N17 and `design.md`. The field `r#static` becomes `is_static` (`name: see N12`). Every parameter named `r#type` becomes `ty`; no raw identifier stays in a public item.
5. **`Callback` becomes `ByAddress<T: ?Sized>`**, in module `facet`, with the same members. In `extension`, make these aliases public (ferrum-only, see N17): `ChangeFilter`, `TransactionFilter`, `TransactionExtender`, `LanguageDataProvider`.
6. **Renames (N17).** `ChangeFilterResult` to `ChangeFilterOutput`; `TransactionFilterResult` to `TransactionFilterOutput`; `TransactionExtension` to `TransactionExtenderOutput` (the extender still returns `Option` of it, and its doc says what `None` and `Some(empty)` each mean, as the table of `design.md` gives it); `SelectionSpec::Range` to `SelectionSpec::Single`. The variant and type names not listed here stay.
7. **Add:** `impl From<&Transaction> for TransactionSpec`, fields as the table of `design.md` gives them; `RangeChange::new(range)`; `From<&StateField<T>> for StateField<dyn Any + Send + Sync>`; `Compartment::new()` with a `Default` that calls it (N15).
8. **`Text::iter_lines(&self, range: Option<(usize, usize)>)`.**
9. **`EditorState::char_categorizer(&self, at: usize) -> impl Fn(&str) -> CharCategory + Send + Sync + 'static`.** The skeleton body is `let f: fn(&str) -> CharCategory = |_| todo!(); f`; it is the one entry on the check's list of bodies that are not `todo!()`.
10. **`Error`:** remove `UnrecognizedExtension` and `UnrecognizedExtensionInstances`. In `docs/parity/ferrum-state/implementation.md`, add one line under a heading "Explicit throws excluded by type" naming `facet.ts:550` and `facet.ts:551`.
11. **Trait implementations.** `/// cm6 impl: Text.eq, see N3` on `impl PartialEq for Text`; `/// cm6 impl: Text.toString, see N2` on `impl Display for Text`; `/// cm6 impl: Text.[Symbol.iterator], see N8` on `impl IntoIterator for &Text`; `/// cm6 impl: RangeValue.eq, see N10` as a second line on the trait `RangeValue`. `TextIntoIter` becomes `ferrum-only: …, see N8`.
12. **Annotations.** Replace `see D14` with `see N17` on the types of that table. `RangeSet::iter_sets` carries `name: see N14`; `Prec` cites N16. Remove every `// QUESTION` comment.

**Check, run by you before you report:** `python3 tools/impl_check.py ferrum-state skeleton` must pass whole; its list of bodies that are not `todo!()` holds `char_categorizer` and nothing else. **Budget.** 150,000 tokens. **Commit:** `git commit -m 'feat(ferrum-state): the skeleton as approved' -- Cargo.toml crates/ferrum-state docs/parity/ferrum-state/implementation.md`, without pushing. **Report:** the output of the check; anything in the list you could not make as written, with why; the two lines of `CLAUDE.md` "Reporting from a card".

## Step U1 code: the unit `text`

**What it is for.** The first unit of code: `Text` and what stands beside it (cm6's `text.ts`, `char.ts` with `@marijn/find-cluster-break`, `column.ts`, `charcategory.ts`; 39 items, 153 behaviors). Its checks exist already and you cannot change them: 1,662 fixtures of chunk `text` that the replayer runs against your code, 32 ported cm6 tests, the written tests. This unit is the pilot: your token count, the checks you report as wrong and what this card lacked set the plan of the three units after it.

**How the code is written.** Port cm6's source whole function by whole function, every case of it, including those no check names: the checks show a wrong case, nothing mechanical shows a missing one, and conformance lists every line of the crate no check reaches. The behavior rows say what each case must give; they are not the work list, cm6's code is. Positions and lengths are UTF-8 bytes (D1), line separators as D2 says; every other rule is in what binds.

**What binds.** Read whole before writing: `docs/parity/ferrum-state/design.md` (sections 1 to 9; section 10 is the replayer's, read "Identity" for what `__test` must give for `Text`); `.claude/rules/decisions.md`, `.claude/rules/rust-naming-decisions.md`, `.claude/rules/rust-crates.md` (they load when you touch `crates/`); the rows of `docs/parity/ferrum-state/raw/decisions.jsonl` of this unit's items (`state.cm6.166.d1`, `.167.d1`, `.212.d1`, `.216.d1`, `.225.d1`, `.229.d1`, `.236.d1`, `.239.d1`); `docs/parity/ferrum-state/implementation.md` "Implicit throws" (what each implicit throw of your files is in Ferrum). Then: `mirrors/cm6/state/src/text.ts`, `char.ts`, `column.ts`, `charcategory.ts` and `mirrors/marijn/find-cluster-break/src/index.js`; the rows of `docs/parity/ferrum-state/raw/behaviors.jsonl` whose item is of those files (153; their `cm6`, `hazards`, `stack` and `cost` fields); the tests (`crates/ferrum-state/tests/cm6_text.rs`, `cm6_charcategory.rs`, `written_text.rs`), which you read and never edit.

**Cost** (`.claude/rules/rust-crates.md` Code 2; `docs/parity/ferrum-state/plan.md` "Ported tests and written tests", "Cost"). No check of this stage measures cost, so it is on you: the `cost` field of each behavior row is what cm6 pays, and Ferrum may not pay a higher order. Of the 113 behaviors of `text.ts`, only these are work on the whole document: `Text.toString.B1`, `Text.toJSON.B1`, `Text.sliceString.B5`, `Text^of.B3` to `B5` (the lines given), `Text.eq.B3` and `B4` (documents that share no structure), `Text.lineAt.B7` and `Text.line.B4` (a walk of the root's children before the throw). Every other one is constant, logarithmic, or linear in what it returns: `lineAt`, `line`, `replace`, `slice`, `append`, the creation of an iterator and each step of it never visit the whole document, and `replace`, `slice` and `append` share the nodes they do not cut. The layout that makes it so (leaves of lines, nodes, the branch factor, what is shared) is cm6's, and the identity and layout fixtures compare it through `__test`.

**What you write.** `crates/ferrum-state/src/text.rs`, `char.rs`, `column.rs`, `charcategory.rs` (and `__test`, `error.rs`, `lib.rs` only where one of these needs it): no `todo!()` left in the four modules. A public signature does not change: one that cannot hold what the code needs is a question. One change is decided and is yours to make (Q81, `docs/parity/ferrum-state/design.md` "Other forms the skeleton fixed"): in `crates/ferrum-state/src/state.rs`, `char_categorizer` returns `impl Fn(&str) -> CharCategory + Send + Sync + 'static + use<>`, so that the function does not borrow the state; its skeleton body stays as it is. `THIRD-PARTY-NOTICES.md`: the copyright and permission notice of `@marijn/find-cluster-break` (MIT), in the commit that adds its port. And in `docs/parity/ferrum-state/implementation.md`:
- "Native mechanisms": every mechanism of cm6 you replaced by a native one, with the cm6 lines;
- "Cases of cm6 with no behavior row": every case of cm6's code you ported for which you found no row, with `file:line` (a `spec-auditor` gives each its row and a fixture afterwards);
- "Checks believed wrong": every check you believe wrong, with the fixture or test, the output of the trace tool, and your reasoning.
A way for Ferrum to do better than cm6 is a question in your report, and you write what cm6 does (D16).

**What you do not write.** Nothing under `crates/ferrum-state/tests/` or `docs/parity/ferrum-state/fixtures/` (a hook blocks it), no code of a later unit's modules, and no test that carries `// covers:` (unit tests in `src/` are for private helpers only).

**A fixture that fails.** Before you read code, the trace: `FERRUM_REPLAY_CHUNKS=text FERRUM_REPLAY_TRACE=text:<id> cargo test -p ferrum-state --test replay` writes `target/replay/ferrum-state/trace/text-<id>.jsonl`, and `python3 tools/trace_diff.py ferrum-state text <id> target/replay/ferrum-state/trace/text-<id>.jsonl` names the first evaluation at which your run and cm6's differ. A first difference at an op that calls the crate is yours to look at first, in your code and then in the op as the header of `docs/parity/ferrum-state/oracle/cm6/text/interp.ts` and `docs/parity/ferrum-state/raw/positions.jsonl` state it; one at an op that touches no cm6 value is the replayer's. A check you conclude is wrong goes in "Checks believed wrong" and in your report; you go on with the rest, and its author fixes it. The result of every fixture is in `target/replay/ferrum-state/report.jsonl` (the docstring of `tools/impl_check.py` gives its fields and the environment variables of the replayer).

**Check, run by you before you report:** `python3 tools/impl_check.py ferrum-state code text --since <the checks commit your assignment names>`. It requires: `cargo build`, `cargo test` and `cargo clippy` with zero warnings; no `todo!()` in the unit's modules; 0 `mismatch` in every chunk; 0 `pending` in chunk `text` except fixtures that reach a `todo!()` of a later unit; the control run with none passing; the tests unchanged since that commit. Put its whole output in your report. You never script a check of your own; a failure you believe is the tool's is reported with its output.

**Budget.** 600,000 tokens. If you pass 900,000, stop and report where you are.

**Commit** with explicit paths, on the current branch, without pushing: `git commit -m 'feat(ferrum-state): unit text' -- crates/ferrum-state/src THIRD-PARTY-NOTICES.md docs/parity/ferrum-state/implementation.md`.

**Report:** the output of the check; the counts of the report for chunk `text` by result; each round on a failing fixture (the id, the evaluation `tools/trace_diff.py` named, whether the cause was there); the three lists of `implementation.md`; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U2 code: the unit `change`

**What it is for.** Change sets, change descriptions and selections (cm6's `change.ts` and `selection.ts`; 62 items, 183 behaviors). Its checks exist already and you cannot change them: 1,255 fixtures of chunk `change` that the replayer runs against your code, the 44 ported cases of `test-change.ts` and `test-selection.ts`, the written tests of `written_change.rs`, and the fixtures of chunk `text` that build a change set (they wait for this unit).

**How the code is written.** Port cm6's source whole function by whole function, every case of it, including those no check names: the checks show a wrong case, nothing mechanical shows a missing one, and conformance lists every line of the crate no check reaches. The behavior rows say what each case must give; cm6's code is the work list. Positions and lengths are UTF-8 bytes (D1); every other rule is in what binds. Unit `text` is done (`crates/ferrum-state/src/text.rs`): use its API, and change it only where this unit's code needs it, saying where in your report.

**What binds.** Read whole before writing: `docs/parity/ferrum-state/design.md` (sections 1 to 9; section 5 holds "Panics of Ferrum's own", whose messages are written exactly as the table gives them and are compared whole by the written tests; among them, decided by Q90, `EditorSelection::create`'s panic when `main_index` is not below the number of ranges, `Main index <main_index> is beyond the <n> ranges of the selection`, which you write in its `# Panics`, after the check for an empty list); `.claude/rules/decisions.md`, `.claude/rules/rust-naming-decisions.md`, `.claude/rules/rust-crates.md` (they load when you touch `crates/`); the rows of `docs/parity/ferrum-state/raw/decisions.jsonl` of this unit's items (`state.cm6.073.d1`, `.073.d2`, `.074.d1`, `.076.d1`, `.087.d1`, `.135.d1`, `.140.d1`, `.156.d1`, `.156.d2`, `.160.d1`); `docs/parity/ferrum-state/implementation.md` "Implicit throws", the rows of `change.ts` and `selection.ts`. Then: `mirrors/cm6/state/src/change.ts` and `selection.ts`; the rows of `docs/parity/ferrum-state/raw/behaviors.jsonl` whose item is of those files (183; their `cm6`, `hazards`, `stack` and `cost` fields); the tests (`crates/ferrum-state/tests/cm6_change.rs`, `cm6_selection.rs`, `written_change.rs`), which you read and never edit.

**Which tests are the unit's.** `tools/impl_check.py code change` requires every test of the unit's cm6 test files (the "Units" table of `docs/parity/ferrum-state/plan.md`: `test-change.ts`, `test-selection.ts`), of its written tests, of units done and of the replayer to pass; a cm6 test file whose cases need a later unit's code belongs to that unit (Q84), so none of yours waits for U3 or U4.

**Cost** (`.claude/rules/rust-crates.md` Code 2). No check of this stage measures cost, so it is on you: the `cost` field of each behavior row is what cm6 pays, and Ferrum may not pay a higher order. Every operation of a change set or description is linear in its sections, never in the document: `apply` makes one `Text::replace` per merged run and never builds the document as a string (`state.ChangeSet.apply.B2`); `invert`, `compose` and `iterChanges` slice and append texts per piece, never the whole text; `mapPos` and `touchesRange` stop at the section that passes the position. `ChangeSet.of` with specs out of order flushes with a map and a compose (`state.ChangeSet^of.B4`, quadratic in cm6 for many such specs): reproduce that order, not a better one, which would be an improvement and a question. A selection's operations are linear or `n log n` in its ranges (`EditorSelection.create` sorts and merges).

**What you write.** `crates/ferrum-state/src/change.rs` and `selection.rs` (and `__test`, `error.rs`, `lib.rs`, `text.rs` only where one of these needs it): no `todo!()` left in the two modules. A public signature does not change: one that cannot hold what the code needs is a question. In `docs/parity/ferrum-state/implementation.md`, under a heading "Unit change" in each of: "Native mechanisms" (every mechanism of cm6 you replaced by a native one, with the cm6 lines); "Cases of cm6 with no behavior row" (every case of cm6's code you ported for which you found no row, with `file:line`); "Checks believed wrong" (every check you believe wrong, with the fixture or test, the output of the trace tool, and your reasoning). A way for Ferrum to do better than cm6 is a question in your report, and you write what cm6 does (D16).

**What you do not write.** Nothing under `crates/ferrum-state/tests/` or `docs/parity/ferrum-state/fixtures/` (a hook blocks it), no code of a later unit's modules, and no test that carries `// covers:` (unit tests in `src/` are for private helpers only and are your own aid).

**A fixture that fails.** Before you read code, the trace: `FERRUM_REPLAY_CHUNKS=change FERRUM_REPLAY_TRACE=change:<id> cargo test -p ferrum-state --test replay` writes `target/replay/ferrum-state/trace/change-<id>.jsonl`, and `python3 tools/trace_diff.py ferrum-state change <id> target/replay/ferrum-state/trace/change-<id>.jsonl` names the first evaluation at which your run and cm6's differ. A first difference at an op that calls the crate is yours to look at first, in your code and then in the op as the header of `docs/parity/ferrum-state/oracle/cm6/change/interp.ts` and `docs/parity/ferrum-state/raw/positions.jsonl` state it; one at an op that touches no cm6 value is the replayer's. A check you conclude is wrong goes in "Checks believed wrong" and in your report, with the trace; you go on with the rest, and its author fixes it. The result of every fixture is in `target/replay/ferrum-state/report.jsonl` (the docstring of `tools/impl_check.py` gives its fields and the environment variables of the replayer).

**Check, run by you before you report:** `cargo fmt --all` (`rustfmt.toml`), then `python3 tools/impl_check.py ferrum-state code change --since <the checks commit your assignment names>`. It requires: `cargo build`, `cargo test` and `cargo clippy` with zero warnings, `cargo fmt --check` clean; no `todo!()` in the unit's modules; 0 `mismatch` in every chunk; 0 `pending` in chunks `text` and `change` except fixtures that reach a `todo!()` of a later unit; the control run with none passing; every behavior of the units done named by a check or excluded as the tool prints; the tests unchanged since that commit but for the changes listed in `implementation.md`. Put its whole output in your report. You never script a check of your own; a failure you believe is the tool's is reported with its output.

**Budget.** 300,000 tokens. If you pass 450,000, stop and report where you are.

**Commit** with explicit paths, on the current branch, without pushing: `git commit -m 'feat(ferrum-state): unit change' -- crates/ferrum-state/src docs/parity/ferrum-state/implementation.md`.

**Report:** the output of the check; the counts of the report for chunks `text` and `change` by result; each round on a failing fixture (the id, the evaluation `tools/trace_diff.py` named, whether the cause was there); the three lists of `implementation.md`; anything of `text.rs` you changed; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U3 code: the unit `rangeset`

**What it is for.** Range sets, their builder, cursors and comparison (cm6's `rangeset.ts`: 47 items, 169 behaviors). Its checks exist already and you cannot change them: 394 fixtures of chunk `rangeset` that the replayer runs against your code (13 of its ops read the set's layout through `__test`), the 47 ported cases of `test-rangeset.ts`, and the written tests of `written_rangeset.rs`.

**How the code is written.** Port cm6's source whole function by whole function, every case of it, including those no check names: the checks show a wrong case, nothing mechanical shows a missing one, and conformance lists every line of the crate no check reaches. The behavior rows say what each case must give; cm6's code is the work list. Positions and lengths are UTF-8 bytes (D1); every other rule is in what binds. Units `text` and `change` are done (`crates/ferrum-state/src/text.rs`, `change.rs`, `selection.rs`): use their API, and change them only where this unit's code needs it, saying where in your report. A constant of cm6 is kept as cm6 has it: `design.md` section 2 says which `1e9` stays (`C.Far`, which an ended cursor reports and side bounds use, `state.cm6.187.d1`) and which means "to the end" and is no bound; a constant you would replace otherwise is a question.

**What binds.** Read whole before writing: `docs/parity/ferrum-state/design.md` (sections 1 to 9); `.claude/rules/decisions.md`, `.claude/rules/rust-naming-decisions.md`, `.claude/rules/rust-crates.md` (they load when you touch `crates/`); the rows of `docs/parity/ferrum-state/raw/decisions.jsonl` of this unit's items (`state.cm6.183.d1`, `.184.d1`, `.184.d2`, `.186.d1`, `.187.d1`, `.188.d1`, `.189.d1`, `.190.d1`, `.201.d1`, `.171.d1`): `184.d1` keeps cm6's layout (layers of chunks of at most 250 ranges) because the fixtures compare it, `186.d1` keeps the order cm6's heap gives to ties, `188.d1` and `189.d1` keep the order of `compare`'s and `eq`'s calls; `docs/parity/ferrum-state/implementation.md` "Implicit throws", the rows of `rangeset.ts`. Then: `mirrors/cm6/state/src/rangeset.ts`; the rows of `docs/parity/ferrum-state/raw/behaviors.jsonl` whose item is of that file (169; their `cm6`, `hazards`, `stack` and `cost` fields); the tests (`crates/ferrum-state/tests/cm6_rangeset.rs`, `written_rangeset.rs`), which you read and never edit.

**Decided after the checks** (`docs/decisions/ferrum-state.md`, "Q96 to Q99"). `RangeCursor::rank` returns `Option<usize>`, as `design.md` section 2 says, and the skeleton already has that signature: `None` only for a cursor over sets none of which holds a range, where cm6's heap is empty and cm6 gives -1 (`rangeset.ts:712`); every other value is cm6's, including after the end. `state.cm6.171.d1` (form) names `state.RangeValue.eq.B1`: cm6's default `eq` is identity, which has no Rust form (N10). Replace the doc comment of `__test::range_set_next_layer` (`crates/ferrum-state/src/__test.rs`) by: "`None` for the empty set, whose `nextLayer` in cm6 is the empty set itself (`rangeset.ts:482`), a cycle Ferrum's sets do not have.", keeping its first sentence and its `ferrum-only` line; no other doc comment of the skeleton changes.

**Which tests are the unit's.** `tools/impl_check.py code rangeset` requires every test of `test-rangeset.ts`'s file, of the unit's written tests, of the units done and of the replayer to pass.

**Cost** (`.claude/rules/rust-crates.md` Code 2). No check of this stage measures cost, so it is on you: the `cost` field of each behavior row is what cm6 pays, and Ferrum may not pay a higher order. What makes a range set's operations local is its sharing: `map` leaves an untouched chunk as it is, at O(changes) per chunk (`state.RangeSet.map.B2`), and maps ranges only in chunks a change touches; `compare` and `eq` find shared chunks from the top layer and walk only unshared ones (`state.RangeSet^compare.B2`, `state.RangeSet^eq.B7`); a positioned cursor skips chunks by `maxPoint` (`state.RangeValue.point.B3`, `state.RangeSet^spans.B7`); a cursor over several layers steps in O(log L) through its heap (`state.RangeSet.iter.B1`, `state.RangeCursor.next.B1`); `between` costs O(chunks + log r + reported) per layer (`state.RangeSet.between.B2`). Sorting is O(k log k) (`state.RangeSet.update.B2`, `state.RangeSetUpdate.sort.B1`, `state.RangeSet^of.B3`). Where cm6 is worse than that, reproduce it, not a better order, which would be an improvement and a question: `map`'s backward scan is O(r) per range in the worst case (`state.RangeSet.map.B6`).

**What you write.** `crates/ferrum-state/src/rangeset.rs` (and `__test`, `error.rs`, `lib.rs`, `change.rs` only where it needs them): no `todo!()` left in the module. A public signature does not change: one that cannot hold what the code needs is a question. In `docs/parity/ferrum-state/implementation.md`, under a heading "Unit rangeset" in each of: "Native mechanisms" (every mechanism of cm6 you replaced by a native one, with the cm6 lines); "Cases of cm6 with no behavior row" (every case of cm6's code you ported for which you found no row, with `file:line`; the consultant reads the list before any `spec-auditor` runs); "Checks believed wrong" (every check you believe wrong, with the fixture or test, the output of the trace tool, and your reasoning). A way for Ferrum to do better than cm6 is a question in your report, and you write what cm6 does (D16).

**What you do not write.** Nothing under `crates/ferrum-state/tests/` or `docs/parity/ferrum-state/fixtures/` (a hook blocks it), no code of a later unit's modules, and no test that carries `// covers:` (unit tests in `src/` are for private helpers only and are your own aid).

**A fixture that fails.** Before you read code, the trace: `FERRUM_REPLAY_CHUNKS=rangeset FERRUM_REPLAY_TRACE=rangeset:<id> cargo test -p ferrum-state --test replay` writes `target/replay/ferrum-state/trace/rangeset-<id>.jsonl`, and `python3 tools/trace_diff.py ferrum-state rangeset <id> target/replay/ferrum-state/trace/rangeset-<id>.jsonl` names the first evaluation at which your run and cm6's differ. A first difference at an op that calls the crate is yours to look at first, in your code and then in the op as the header of `docs/parity/ferrum-state/oracle/cm6/rangeset/interp.ts` and `docs/parity/ferrum-state/raw/positions.jsonl` state it; one at an op that touches no cm6 value is the replayer's. A check you conclude is wrong goes in "Checks believed wrong" and in your report, with the trace; you go on with the rest, and its author fixes it. The result of every fixture is in `target/replay/ferrum-state/report.jsonl` (the docstring of `tools/impl_check.py` gives its fields and the environment variables of the replayer).

**Check, run by you before you report:** `cargo fmt --all` (`rustfmt.toml`), then `python3 tools/impl_check.py ferrum-state code rangeset --since <the checks commit your assignment names>`. It requires: `cargo build`, `cargo test` and `cargo clippy` with zero warnings, `cargo fmt --check` clean; no `todo!()` in the unit's modules; 0 `mismatch` in every chunk; 0 `pending` in chunks `text`, `change` and `rangeset` except fixtures that reach a `todo!()` of a later unit; the control run with none passing; every behavior of the units done named by a check or excluded as the tool prints; the ops registered and the literals of ported cases as at the checks step; the tests unchanged since that commit but for the changes listed in `implementation.md`. Put its whole output in your report. You never script a check of your own; a failure you believe is the tool's is reported with its output.

**Budget.** 350,000 tokens. If you pass 525,000, stop and report where you are.

**Commit** with explicit paths, on the current branch, without pushing: `git commit -m 'feat(ferrum-state): unit rangeset' -- crates/ferrum-state/src docs/parity/ferrum-state/implementation.md`.

**Report:** the output of the check; the counts of the report for chunks `text`, `change` and `rangeset` by result; each round on a failing fixture (the id, the evaluation `tools/trace_diff.py` named, whether the cause was there); the three lists of `implementation.md`; anything of `text.rs`, `change.rs` or `selection.rs` you changed; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".


## Step U3 code, a round after Q100 to Q104: signed chunk offsets

The consultant decided Q100 (`docs/decisions/ferrum-state.md`, "Q100 to Q104"; `design.md` §2, chunk offsets): a chunk's offsets relative to its start are signed, as cm6's are negative for a range stored with `from > to` and for a range added after one (`rangeset.ts:531-532`, `state.cm6.201.d1`, `state.RangeSetBuilder.add.B6`). The work, in the code of 3aaf7f6:

1. `crate::rangeset::Chunk`'s `from` and `to`, and the builder's `from` and `to` arrays, hold `isize`; remove `store` and `rel` (`crates/ferrum-state/src/rangeset.rs:30`, `:35`) and the conversions at their uses.
2. `__test::Chunk::from()` and `to()` (`crates/ferrum-state/src/__test.rs:142`, `:149`) return `&[isize]`; their doc comments say the offsets are negative for a range stored with `from > to` and for a range added after one, citing `state.cm6.201.d1` and `state.RangeSetBuilder.add.B6`.
3. Rewrite the item "Signed offsets in `usize`" of `docs/parity/ferrum-state/implementation.md` ("Native mechanisms", unit rangeset) to say what the code then does.

Nothing else changes; the public API does not.

**Check, run by you before you report:** `cargo fmt --all`, then `cargo build -p ferrum-state`, `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings except in the `replay` target, `cargo fmt --all -- --check`, and `cargo test -p ferrum-state --features __test --test cm6_rangeset --test written_rangeset`. The `replay` target does not compile until the test-writer's round that follows (it reads `&[usize]`): say so in the report with the compiler's error, and do not run `tools/impl_check.py`.

**Budget.** 40,000 tokens (a round, counted apart). If you pass 60,000, stop and report where you are.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'feat(ferrum-state): unit rangeset, signed chunk offsets (Q100)' -- crates/ferrum-state/src docs/parity/ferrum-state/implementation.md`.

**Report:** the output of each check; the replay target's error; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U4 code: the unit `state`

**What it is for.** Facets, fields, compartments, extensions, configuration, transactions and the editor state (cm6's `facet.ts`, `config.ts`, `extension.ts`, `transaction.ts` and `state.ts`: 113 items, 447 behaviors). This is the crate's last unit. Its checks exist already and you cannot change them: 527 fixtures of chunk `facet` and 1,128 of chunk `state` that the replayer runs against your code, the fixtures of chunk `text` that wait for a state (387 `pending` now), the 52 ported cases of `test-facet.ts`, `test-state.ts` and `test-charcategory.ts`, and the written tests of `written_state.rs`. The checks commit is efdebd2.

**How the code is written.** Port cm6's source whole function by whole function, every case of it, including those no check names: the checks show a wrong case, nothing mechanical shows a missing one, and conformance lists every line of the crate no check reaches. The behavior rows say what each case must give; cm6's code is the work list, in the order the plan gives (`docs/parity/ferrum-state/plan.md` "Units": facet, transaction, state; `config` and `extension` where they are needed). Positions and lengths are UTF-8 bytes (D1); every other rule is in what binds. Units `text`, `change` and `rangeset` are done (`crates/ferrum-state/src/text.rs`, `char.rs`, `column.rs`, `charcategory.rs`, `change.rs`, `selection.rs`, `rangeset.rs`): use their API, and change them only where this unit's code needs it or this card says so, saying where in your report.

**What binds.** Read whole before writing: `docs/parity/ferrum-state/design.md` (sections 1 to 9; section 3 for facets, fields, compartments, extensions and the slots of a state, its `Extension` row giving a wrapper's identity (Q105); section 5 "Panics of Ferrum's own", whose messages are written exactly as the table gives them and are compared whole by the written tests); `.claude/rules/decisions.md` (D12 as amended on 2026-11-19), `.claude/rules/rust-naming-decisions.md`, `.claude/rules/rust-crates.md` (they load when you touch `crates/`); the rows of `docs/parity/ferrum-state/raw/decisions.jsonl` of this unit's items (`state.cm6.007.d1`, `.008.d1`, `.016.d1`, `.017.d1`, `.026.d1`, `.029.d1`, `.032.d1`, `.032.d2`, `.032.d3`, `.034.d1`, `.034.d2`, `.036.d1`, `.036.d2`, `.046.d1`, `.047.d1`, `.048.d1`, `.059.d1`, `.098.d1`, `.100.d1`, `.105.d1`, `.134.d1`, `.134.d2`); `docs/parity/ferrum-state/implementation.md` "Implicit throws", the rows of the five files. Then: `mirrors/cm6/state/src/facet.ts`, `config.ts`, `extension.ts`, `transaction.ts`, `state.ts`; the rows of `docs/parity/ferrum-state/raw/behaviors.jsonl` whose item is of those files (447; their `cm6`, `hazards`, `stack` and `cost` fields); the tests (`crates/ferrum-state/tests/cm6_facet.rs`, `cm6_state.rs`, `cm6_charcategory.rs`, `written_state.rs`), which you read and never edit.

**Decided after the checks** (`docs/decisions/ferrum-state.md`: "Q95", "Q105 to Q110", "Q111 to Q115"; each line below is written as given):
- `ChangeSet::filter` keeps every change after the last pair with no bound on the position: remove `FAR` from `crates/ferrum-state/src/change.rs` (`:598`, used at `:615`) and cite `state.cm6.032.d3` where the bound was.
- `EditorState::CHANGE_FILTER` carries the `/// cm6 deviation:` line `state.cm6.032.d3` gives (a change set longer than 1e9 positions, not 1e9 or more; Q95).
- `combine_config` stays as the skeleton has it; its doc comment gains `/// cm6 deviation: where configs conflict in more than one field, the panic names the first of them in the caller's field order, where cm6 names the first conflict in config order, see state.cm6.134.d2`.
- `Transaction::TIME` holds whole milliseconds since the Unix epoch, truncated (`state.cm6.105.d1`).
- `EditorState::from_json` returns the error of `EditorSelection::from_json` unchanged, as cm6's throw propagates (`state.cm6.160.d1`); for F1413 to F1421 that is `InvalidEditorSelectionJson`.
- A sequential spec's own effects are mapped through `ChangeSet::empty` of that spec's changes' `length()`, as cm6 does (`mirrors/cm6/state/src/transaction.ts:314`); `state.imp.015` is not adopted.
- Remove the test of `make_categorizer` in `crates/ferrum-state/src/charcategory.rs` (`make_categorizer_gives_cm6s_categories`): the fixtures reach its inputs once this unit exists (`plan.md` "Ported tests and written tests").

**Which tests are the unit's.** `tools/impl_check.py code state` requires every test of `test-facet.ts`, `test-state.ts` and `test-charcategory.ts`, of `written_state.rs`, of the units done and of the replayer to pass.

**Cost** (`.claude/rules/rust-crates.md` Code 2). No check of this stage measures cost, so it is on you: the `cost` field of each behavior row is what cm6 pays, and Ferrum may not pay a higher order. What keeps a state's update cheap in cm6 is its slots: a configuration is resolved once per reconfiguration, not per transaction; on a transaction a dynamic slot recomputes only when one of its dependencies changed, and a facet's combined value is kept when `compare` says its inputs are equal; a field's `update` runs once per transaction; a state reuses its configuration when no effect reconfigures it. Reproduce that structure, not a cheaper or a dearer one; where cm6 is worse than you would write it, reproduce cm6 and raise the better order as a question.

**What you write.** `crates/ferrum-state/src/facet.rs`, `config.rs`, `extension.rs`, `transaction.rs`, `state.rs` (and `__test`, `error.rs`, `lib.rs`, and the done units' modules only where needed or as "Decided after the checks" says): no `todo!()` left in the crate. A public signature does not change: one that cannot hold what the code needs is a question. In `docs/parity/ferrum-state/implementation.md`, under a heading "Unit state" in each of: "Native mechanisms" (every mechanism of cm6 you replaced by a native one, with the cm6 lines); "Cases of cm6 with no behavior row" (every case of cm6's code you ported for which you found no row, with `file:line`; the consultant reads the list before any `spec-auditor` runs); "Checks believed wrong" (every check you believe wrong, with the fixture or test, the output of the trace tool, and your reasoning). A way for Ferrum to do better than cm6 is a question in your report, and you write what cm6 does (D16).

**What you do not write.** Nothing under `crates/ferrum-state/tests/` or `docs/parity/ferrum-state/fixtures/` (a hook blocks it), and no test that carries `// covers:` (unit tests in `src/` are for private helpers only and are your own aid).

**A fixture that fails.** Before you read code, the trace: `FERRUM_REPLAY_CHUNKS=<chunk> FERRUM_REPLAY_TRACE=<chunk>:<id> cargo test -p ferrum-state --test replay` writes `target/replay/ferrum-state/trace/<chunk>-<id>.jsonl`, and `python3 tools/trace_diff.py ferrum-state <chunk> <id> target/replay/ferrum-state/trace/<chunk>-<id>.jsonl` names the first evaluation at which your run and cm6's differ. A first difference at an op that calls the crate is yours to look at first, in your code and then in the op as the header of `docs/parity/ferrum-state/oracle/cm6/<chunk>/interp.ts` and `docs/parity/ferrum-state/raw/positions.jsonl` state it; one at an op that touches no cm6 value is the replayer's. A fixture the replayer fails as its own failure (rules 8, 13, 14 and 15 of `plan.md` "Positions") is the replayer's. A check you conclude is wrong goes in "Checks believed wrong" and in your report, with the trace; you go on with the rest, and its author fixes it. The result of every fixture is in `target/replay/ferrum-state/report.jsonl` (the docstring of `tools/impl_check.py` gives its fields and the environment variables of the replayer).

**Check, run by you before you report:** `cargo fmt --all` (`rustfmt.toml`), then `python3 tools/impl_check.py ferrum-state code state --since efdebd2`. It requires: `cargo build`, `cargo test` and `cargo clippy` with zero warnings, `cargo fmt --check` clean; no `todo!()` in the unit's modules; 0 `mismatch` and 0 `pending` in every chunk; the control run with none passing; every behavior of the units named by a check or excluded as the tool prints; the ops registered and the literals of ported cases as at the checks step; the tests unchanged since efdebd2 but for the changes listed in `implementation.md`. Expected among the rest: F0448 and F0511 `equal` (ledger E34). Put its whole output in your report. You never script a check of your own; a failure you believe is the tool's is reported with its output.

**Budget.** 750,000 tokens. If you pass 1,125,000, stop and report where you are.

**Commit** with explicit paths, on the current branch, without pushing: `git commit -m 'feat(ferrum-state): unit state' -- crates/ferrum-state/src docs/parity/ferrum-state/implementation.md`. A long step may be committed in parts with the same paths, each part compiling (`feat(ferrum-state): unit state, <part>`).

**Report:** the output of the check; the counts of the report for every chunk by result; each round on a failing fixture (the id, the evaluation `tools/trace_diff.py` named, whether the cause was there); the three lists of `implementation.md`; anything of the done units' modules you changed; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U4 code, a round after Q116 to Q118

The consultant decided Q116 to Q118 and the checks your code found wrong (`docs/decisions/ferrum-state.md`, "Q116 to Q118 and the checks the code of unit state found wrong", "What it requires", item 2; read the entry whole). The work, in the code of 9ee7049:

1. **Q118** (`design.md` §3): `FacetOps::same_output` compares an output only by `Arc` when the facet has no `combine`, and otherwise by `Arc` or `O`'s `==`, whatever `O` is; it no longer tests whether `O` is a `Vec<I>`. Field values stay as they are (one `Arc`, or `T`'s `==`).
2. **Q116** (`design.md` §5): the `# Panics` of `EditorState::language_data_at` says the message names the field and the type asked for; the message stays `Language data field "<name>" holds a value that is not a <T>`, `<T>` from `std::any::type_name::<T>()`.
3. In `docs/parity/ferrum-state/implementation.md`, unit state: the "Native mechanisms" line on `===` and `==` as now decided, and, among the implicit throws, `charcategory.ts:32` as the one Ferrum does not reach (`state.cm6.029.d1`: `char_categorizer` panics first).

Nothing else changes; no public signature does. The test-writer's round that follows carries a test of item 1, which fails until this round is in.

**Check, run by you before you report:** `cargo fmt --all`, then `python3 tools/impl_check.py ferrum-state code state --since efdebd2`. It still fails on the replayer's mismatches until the test-writer's round; say which checks fail, and that no test of the unit fails.

**Budget.** 40,000 tokens (a round, counted apart). If you pass 60,000, stop and report where you are.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'feat(ferrum-state): unit state after Q116 to Q118' -- crates/ferrum-state/src docs/parity/ferrum-state/implementation.md`.

**Report:** the output of the check; what you changed; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U4 code, a round after Q119: no hidden per-call state

The consultant decided Q119 (`docs/decisions/ferrum-state.md`, "Q119 and what remains after U4", "What it requires", item 1; read the entry whole, and `design.md` §3, its new row; `.claude/rules/rust-naming-decisions.md` N17, the pattern `<Member>Fn`). D6 stays as written: `crates/ferrum-state/src/facet.rs` holds no `thread_local!` and no `Cell` flag. The work, in the code of b5b36df:

1. `FacetConfig.combine` becomes `Box<dyn CombineFn<I, O>>`, `CombineFn` a public trait (`Fn(&[I]) -> O + Any + Send + Sync`) implemented for every such closure, with its doc comment and annotation; `Facet::define` recognises the default `combine` by the `TypeId` of the boxed closure, and removes the flag the default `combine` set.
2. `IN_BUILTINS` is replaced by a private function that hands the built-in facets their ids in cm6's order (`state.cm6.036.d2`).
3. `docs/parity/ferrum-state/implementation.md` "Native mechanisms", unit state: the line on the built-in facets and the line on `===` and `==` say how each is now done.

No test changes; no other public signature changes.

**Check, run by you before you report:** `cargo fmt --all`, then `python3 tools/impl_check.py ferrum-state code state --since efdebd2`, which must pass whole, and `grep -rn thread_local crates/`, which must find nothing.

**Budget.** 30,000 tokens (a round, counted apart). If you pass 45,000, stop and report where you are.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'feat(ferrum-state): unit state, no hidden per-call state (Q119)' -- crates/ferrum-state/src docs/parity/ferrum-state/implementation.md`.

**Report:** the output of the check and of the `grep`; what you changed; then the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (e), run I1a: modules `change` and `selection`

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (e), run I1a. The units were implemented and handed off at the end of the implementation stage; conformance found what they still get wrong, and the checks of step 5 (c) and (d) now fail on it. You change the code until the checks named below pass. You never change a test or a fixture.

**First,** open `crates/ferrum-state/src/change.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` (`.claude/rules/decisions.md`, `rust-naming-decisions.md`, `rust-crates.md`) load only that way, and they bind this work.

**What binds.** `.claude/rules/decisions.md` D1, D13 and D17 (the integer domain); `docs/parity/ferrum-state/design.md` §1, §2 and §5 (the messages of Ferrum's own panics, "Which functions document a panic"); `docs/decisions/ferrum-state.md` "Step 5 (c) after F1: Q152, Q153 …" (Q152) and "Q157 to Q161" (Q157, Q160); the rows `state.cm6.160.d1` and `state.cm6.156.d2` of `docs/parity/ferrum-state/raw/decisions.jsonl`; for each `# Panics` condition, the `condition` of the throw it ports in `docs/parity/ferrum-state/raw/throws.jsonl`.

**The work** (the items of plan step 5 (e) that lie in modules `change` and `selection`):
1. D17 in `src/change.rs`: the totals of a change description, `ChangeSet::of` (`:514`) and `ChangeSet::empty` panic, with Ferrum's message, for a length above `isize::MAX`; the change filter's bounds (`:617`, `:643`; `conformance-change.jsonl:130`, `:131`, reached through `src/transaction.rs:749-763`) take every `usize` and give cm6's result.
2. The readers of both modules (`ChangeDesc::from_json`, `ChangeSet::from_json`, `SelectionRange::from_json`, and any other `from_json` of the two modules): `serde_json`'s feature `float_roundtrip` in `crates/ferrum-state/Cargo.toml`; `json_length` reading an integer literal above 2^53 as the double `JSON.parse` gives (`design.md` §1); `state.cm6.160.d1`'s reading of a number (an integral float read as cm6 reads it up to `isize::MAX`, `Err` above it; a total beyond `isize::MAX` is `Err`, D17).
3. Q152: the panic of `design.md` §5 for a change set that holds no text for one of its insertions, raised by one private function that every unguarded read of an insertion's text goes through (cm6's `toJSON` `:305`, `iterChanges` `:416`, `SectionIter.textBit` `:563`); today `compose` and `to_json` panic `index out of bounds` (`src/change.rs:1070`, `:493`). Fixture `change:F8018` compares it, through op `set.invertMapCompose`, as cm6's engine `TypeError` (`design.md` §10 "Engine errors").
4. The `# Panics` texts and conditions of the public functions of both modules (`design.md` §5), the equal-length case of `state.cm6.156.d2` in `ChangeSet::map`, `ChangeSet::map_desc` and `ChangeDesc::map_desc` among them; Q152's message under `# Panics` of each public function that reaches it; and the overturn pairs of step 5 (b) whose site lies in `src/change.rs`: `src/change.rs:234` through `RangeSet::map` and `EditorState::update`, `:368` through `Transaction::reconfigured`, `:702` and `:716` through `EditorState::change_by_range` (the `# Panics` text of those functions, by `design.md` §5; you change only their doc comments).
5. A `/// cm6 deviation:` line above every place where Ferrum now does what cm6 does not, naming the row or decision.

**Read** `src/change.rs` and `src/selection.rs` whole; of other modules only the signatures and doc comments you change. The tests that must pass: `crates/ferrum-state/tests/written_change.rs` (read, never edit).

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer` before this run: `crates/ferrum-state/src/change.rs`, `src/selection.rs`, `crates/ferrum-state/Cargo.toml`, and doc comments only in `src/rangeset.rs`, `src/state.rs`, `src/transaction.rs` (item 4). Nothing else; `Cargo.lock` too if the feature changes it.

A fact that does not fit this card, or a check you believe wrong, goes in the report as a question in the shape of `CLAUDE.md` "Raising a question"; you go on with the rest.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: the 8 tests of `written_change.rs` that fail at ab3a660 pass (`a_change_filter_range_takes_every_bound`, `a_change_longer_than_isize_max_panics`, `json_readers_read_an_integral_float_as_cm6_reads_it`, `json_readers_return_err_for_a_total_beyond_isize_max`, `json_text_parsed_by_serde_json_reads_a_float_literal_as_json_parse_does`, `map_pos_and_touches_range_take_every_bound`, `of_with_a_range_beyond_the_document_panics_for_every_bound`, `selection_range_from_json_reads_the_nearest_double`); `change:F8018` is `equal` in `target/replay/ferrum-state/report.jsonl`; what still fails is exactly the replay test on `state:F8421`, `F8438`, `F8449`, the 13 failing tests of `written_rangeset.rs`, the 2 of `written_text.rs` and the 4 of `written_state.rs`, which later runs fix; the replay's counts per chunk before and after, with every fixture whose result changes;
- `python3 tools/conf_check.py ferrum-state panics`: no function of `src/change.rs` or `src/selection.rs` is listed (functions of other modules are, until their runs).

**Budget.** 160,000 tokens (`plan.md` step 5 (e), I1a). At 240,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'fix(ferrum-state): conformance step 5 (e) I1a, change and selection' -- <the commit paths you changed>`. Never `git add -A`.

**Report:** the checks' output, with the counts before and after and every changed fixture; each item's changes with file and line; the `# Panics` texts written, by function; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (e), run I1b: modules `text`, `column`, `char`, and Q166

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (e), run I1b. Conformance found what these modules still get wrong, and the checks of step 5 (c), (d) and W3 now fail on it. You change the code until the checks named below pass. You never change a test or a fixture.

**First,** open `crates/ferrum-state/src/text.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` (`.claude/rules/decisions.md`, `rust-naming-decisions.md`, `rust-crates.md`) load only that way, and they bind this work.

**What binds.** `.claude/rules/decisions.md` D1, D13 and D17; `docs/parity/ferrum-state/design.md` §2, §3 (the rule of an inherited member that depends on its receiver being the subclass, Q166) and §5 (the table of Ferrum's own panics, with `A text cannot be longer than isize::MAX bytes`; "Which functions document a panic"); `docs/decisions/ferrum-state.md` "Q157 to Q161" (Q159) and "Q165 to Q167, and three readings after I1a" (Q166); the row `state.cm6.216.d2` of `docs/parity/ferrum-state/raw/decisions.jsonl`; for each `# Panics` condition, the `condition` of the throw it ports in `docs/parity/ferrum-state/raw/throws.jsonl`.

**The work:**
1. D17 in `src/text.rs` (lines at fdcab8f): the new lengths at `:608` (`replace` on a leaf) and `:650` (`replace_general`) panic with `A text cannot be longer than isize::MAX bytes` before the length is stored; the casts to `isize` at `:1051-1052` (`PartialCursor`'s bounds) take every `usize` and give cm6's result for that number (D17's rule for a bound a caller passes).
2. List the pairs of `src/text.rs:608` and `:650` in `docs/parity/ferrum-state/conformance/panics-unreached.txt` (a new file) with Q159's reason, one line a pair, in the form `tools/conf_check.py:2020` reads (`<site> <public function's site and name> - <reason>`); the pairs are the `open` lines of those two sites in `docs/parity/ferrum-state/conformance/panics-reach.txt`.
3. `state.cm6.216.d2`, as the row decides.
4. The `# Panics` texts and conditions of the public functions of `text`, `column` and `char` (`design.md` §5); at 527c465 `conf_check panics` listed `find_cluster_break`, `code_point_at`, `count_column`, `find_column`, `try_find_column`, `Text::line_at`, `replace`, `slice`, `slice_string` and `TextIterator::next` among them. The overturn pairs of step 5 (b) whose site lies in `src/text.rs`: `:479` through `EditorState::slice_doc`, `language_data_at`, `char_categorizer`, `word_at` and `Transaction::new_doc` (the `# Panics` text of those functions, by `design.md` §5; you change only their doc comments).
5. Q166: `ChangeSet::iter_changed_ranges`, an inherent method beside the one `Deref` reaches, reading each insertion's text through Q152's private function `inserted_text` so that it panics where cm6's `iterChanges` does; its `# Panics` text; `ChangeDesc::iter_changed_ranges` unchanged. In `src/change.rs` read only: `ChangeDesc::iter_changed_ranges` (`:114`), `ChangeSet::iter_changes` (`:504`), the `Deref` impl (`:637-643`), `inserted_text` (`:886`) and the private `iter_changes` (`:937`).
6. A `/// cm6 deviation:` line above every place where Ferrum now does what cm6 does not, naming the row or decision.

**Read** `src/text.rs`, `src/column.rs` and `src/char.rs` whole; of other modules only what item 5 names and the doc comments you change. The tests that must pass: `crates/ferrum-state/tests/written_text.rs` and the test `iter_changed_ranges_on_a_set_that_holds_no_text_for_an_insertion_panics` of `written_change.rs` (read, never edit).

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer` before this run: `crates/ferrum-state/src/text.rs`, `src/column.rs`, `src/char.rs`, `src/change.rs`, `docs/parity/ferrum-state/conformance/panics-unreached.txt`, and doc comments only in `src/state.rs` and `src/transaction.rs` (item 4). Nothing else. A new file needs `git add -- <path>` before the commit.

A fact that does not fit this card, or a check you believe wrong, goes in the report as a question in the shape of `CLAUDE.md` "Raising a question"; you go on with the rest.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: `a_column_beyond_isize_max`, `text_iter_range_takes_a_bound_beyond_every_position` and `iter_changed_ranges_on_a_set_that_holds_no_text_for_an_insertion_panics` pass; what still fails is exactly the replay test on `state:F8421`, `F8438`, `F8449`, the 13 failing tests of `written_rangeset.rs` and the 4 of `written_state.rs`, which later runs fix; the replay's counts per chunk before and after, with every fixture whose result changes;
- `python3 tools/conf_check.py ferrum-state panics`: no function of `src/text.rs`, `src/column.rs`, `src/char.rs` or `src/change.rs` is listed (functions of other modules are, until their runs);
- `python3 tools/conf_check.py ferrum-state panics --reach`: its check "every pair panics-unreached.txt lists is an `open` pair" passes.

**Budget.** 165,000 tokens (`plan.md` step 5 (e), I1b). At 247,500, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'fix(ferrum-state): conformance step 5 (e) I1b, text, column, char and Q166' -- <the commit paths you changed>`. Never `git add -A`.

**Report:** the checks' output, with the counts before and after and every changed fixture; each item's changes with file and line; the `# Panics` texts written, by function; the lines of `panics-unreached.txt`; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (e), run I1c: module `rangeset`

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (e), run I1c. Conformance found what this module still gets wrong, and the checks of step 5 (c) and (d) now fail on it. You change the code until the checks named below pass. You never change a test or a fixture.

**First,** open `crates/ferrum-state/src/rangeset.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` (`.claude/rules/decisions.md`, `rust-naming-decisions.md`, `rust-crates.md`) load only that way, and they bind this work.

**What binds.** `.claude/rules/decisions.md` D11, D13 and D17 (the integer domain, and "where cm6 combines a held value with a sentinel of its own (the ±1e9 of a range set), the code gives cm6's result for every held value, comparing where cm6 subtracts to compare"); `docs/parity/ferrum-state/design.md` §2 (Q158's panic and the four calls of Q163) and §5; `docs/decisions/ferrum-state.md` "Q157 to Q161" (Q158) and "Q163 and Q164"; the rows `state.cm6.181.d1`, `.183.d1`, `.183.d2`, `.188.d3`, `.189.d2`, `.190.d2` of `docs/parity/ferrum-state/raw/decisions.jsonl`, and their patches `docs/parity/ferrum-state/oracle/patches/<row>.patch` (cm6 as the row decides it); for each `# Panics` condition, the `condition` of the throw it ports in `docs/parity/ferrum-state/raw/throws.jsonl`.

**The work:**
1. The 24 sentinel sites: the `FINDING` lines of `docs/parity/ferrum-state/raw/conformance-rangeset.jsonl` whose id is a site `src/rangeset.rs:<line>`, `:159` to `:237` of that file (`:153`, the panic of `RangeSet::map`, is not one). Their lines are those of `src/rangeset.rs` when the findings were written; each evidence says the expression. Every bound a caller passes takes every `usize` and gives cm6's result for that number (D17).
2. Q158: `A range set cannot hold a position above isize::MAX` (`design.md` §5) at the three entries that store a caller's range: `RangeSetBuilder::add`, `RangeSet::of` and `RangeSet::update`. The arithmetic of the sentinels is compared, so no stored position up to `isize::MAX` overflows (`design.md` §2).
3. `state.cm6.181.d1` (20,000 layers on a small stack, D11 a), and `state.cm6.183.d2`, `.188.d3`, `.189.d2`, `.190.d2`: an ended cursor's position compares greater than every bound or added range, as the rows and their patches decide.
4. The `# Panics` texts and conditions of the public functions of the module (`design.md` §5), `RangeSet::update`'s by the corrected `state.cm6.183.d1`. At fb2bc99 `conf_check panics` lists `RangeSet::size` (`NO TOUCH`, the `__test` instrument's message), `update` and `of`. An `open` pair of a `src/rangeset.rs` site that no input of the function meets gets a line of `docs/parity/ferrum-state/conformance/panics-unreached.txt` in that file's form, with the reason.
5. A `/// cm6 deviation:` line above every place where Ferrum now does what cm6 does not, naming the row of `raw/decisions.jsonl` (`.claude/rules/rust-crates.md` "Annotations"). Where only D17 decides, write it as I1a and I1b did, citing D17: Q168 (`docs/parity/ferrum-state/questions.md`) is open, and the consultant settles those lines together.

**Read** `src/rangeset.rs` whole; of other modules only signatures, and the doc comments you change. The tests that must pass: `crates/ferrum-state/tests/written_rangeset.rs` (read, never edit), whose scripts are under `docs/parity/ferrum-state/written/` (`values.ts`, `layers.ts`, `patched.ts`, `update.ts`, `compare.ts`, with their `.out`).

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer` before this run: `crates/ferrum-state/src/rangeset.rs`, `docs/parity/ferrum-state/conformance/panics-unreached.txt`, and doc comments only in `src/state.rs`, `src/transaction.rs`, `src/selection.rs` and `src/change.rs`, for a function there whose `# Panics` text a `rangeset` panic reaches. Nothing else.

A fact that does not fit this card, or a check you believe wrong, goes in the report as a question in the shape of `CLAUDE.md` "Raising a question"; you go on with the rest.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: the 13 failing tests of `written_rangeset.rs` pass (`a_builder_given_a_position_above_isize_max_panics`, `a_cursor_started_beyond_every_range_has_ended`, `a_minimum_point_size_of_any_size_leaves_out_the_smaller_layers`, `a_set_of_twenty_thousand_layers_is_handled_on_a_small_stack`, `between_reports_up_to_and_from_any_bound`, `compare_returns_over_a_document_of_1e9_or_longer`, `eq_returns_for_every_bound`, `range_set_of_a_position_above_isize_max_panics`, `sets_at_the_top_of_the_domain_are_built_updated_and_mapped_as_cm6_does`, `spans_returns_for_every_bound`, `update_adding_a_position_above_isize_max_panics`, `update_adds_a_range_at_or_above_1e9_after_every_range_of_the_set`, `update_filters_up_to_and_from_any_bound`); what still fails is exactly the replay test on `state:F8421`, `F8438`, `F8449` and the 4 failing tests of `written_state.rs`, which I2 fixes; the replay's counts per chunk before and after, with every fixture whose result changes;
- `python3 tools/conf_check.py ferrum-state panics`: no function of `src/rangeset.rs` is listed;
- `python3 tools/conf_check.py ferrum-state panics --reach`: its check "every pair panics-unreached.txt lists is an `open` pair" passes.

**Budget.** 185,000 tokens (`plan.md` step 5 (e), I1c). At 277,500, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'fix(ferrum-state): conformance step 5 (e) I1c, rangeset' -- <the commit paths you changed>`. Never `git add -A`.

**Report:** the checks' output, with the counts before and after and every changed fixture; each item's changes with file and line, the 24 sites one by one; the `# Panics` texts written, by function; the lines added to `panics-unreached.txt`; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (e), run I2a: the construction of a state

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (e), run I2a (its sentence there is the work list; read it first). Conformance found what the construction of a state still gets wrong, and the checks of step 5 (c) and (d) fail on it. You change the code until the checks named below pass. You never change a test or a fixture.

**First,** open `crates/ferrum-state/src/state.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` (`.claude/rules/decisions.md`, `rust-naming-decisions.md`, `rust-crates.md`) load only that way, and they bind this work.

**What binds.** `.claude/rules/decisions.md` D6, D11 and D13; `.claude/rules/rust-crates.md` "Annotations" (a `cm6 deviation:` line, Q168); `docs/parity/ferrum-state/design.md` §5 and §6 (ownership and threading, the thread guard and its message); in `docs/decisions/ferrum-state.md`, the paragraphs on Q154 ("Q154: the cases of two decided deviations listed, and the cut of F4"), Q155 ("Q155 and Q156: F4a's nine mismatches, …"), Q162 ("Q162: the fixtures of a decided deviation, and which check asserts them") and the cut of I2 ("Q168 to Q170, and the cut of I2"); the rows `state.cm6.100.d1`, `.100.d2` and `.126.d1` of `docs/parity/ferrum-state/raw/decisions.jsonl`, with the patch `docs/parity/ferrum-state/oracle/patches/state.cm6.100.d2.patch` (cm6 as the row decides it).

**The work** (the items of plan step 5 (e) I2a):
1. The panic of `state.cm6.100.d2`, raised by `Transaction::state` before any slot of the new state is computed (under the patch `state:F8400` calls no field's `update`; Ferrum at c7bea03 calls `update a` and then reaches an `unreachable!`; `state:F8401` reaches the other).
2. The thread guard of `design.md` §6, with its message of §5.
3. `Facet::compute_n` (`src/facet.rs:455`, `docs/parity/ferrum-state/raw/conformance-facet.jsonl:213`).
4. `end_construction` (`src/state.rs:694`, `raw/conformance-state.jsonl:430`).
5. The nested state cell (`StateCells`, `src/transaction.rs:530`, `raw/conformance-state.jsonl:401`).
6. `state:F8421` (`state.Transaction.state.B11`) and `state:F8438` (`.B12`), as plan step 5 (e) I2a and Q155 decide.

**Read**, at c7bea03's lines: `src/state.rs` whole (784 lines); `src/transaction.rs:313-560` (`TransactionInner`, `Transaction`, `Transaction::state`, `StateCells`); `src/facet.rs:438-600` (`compute`, `compute_n`, `Slot`, `FacetProvider`), `:1059-1170` (`Configuration::resolve`) and `:1275-1528` (the slots: `ensure_addr` to `FacetSlot`). Of the rest of `src/` only signatures. The tests that must pass: `a_state_under_construction_read_on_another_thread_panics_and_on_its_own_computes_the_slot`, `a_transaction_from_a_state_under_construction_panics_when_its_state_is_built` and `a_transaction_from_a_state_whose_build_panicked_panics_when_its_state_is_built` of `crates/ferrum-state/tests/written_state.rs` (read, never edit). A failing fixture: `FERRUM_REPLAY_CHUNKS=state FERRUM_REPLAY_TRACE=state:<id> cargo test -p ferrum-state --features __test --test replay`, then `python3 tools/trace_diff.py ferrum-state state <id> target/replay/ferrum-state/trace/state-<id>.jsonl`.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer` before this run: `crates/ferrum-state/src/facet.rs`, `src/state.rs`, `src/transaction.rs`, `src/error.rs`, and `docs/parity/ferrum-state/questions.md` (a question you raise, appended in the shape of `CLAUDE.md` "Raising a question", with the next id the file states, which you update). Nothing else.

A check you believe wrong goes in `questions.md` and your report; you go on with the rest.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: what fails is exactly `to_json_then_from_json_splits_again_a_line_that_holds_a_separator` of `written_state.rs` and the replay test on `state:F8449` alone, which I2b fixes; the replay's counts per chunk before and after, with every fixture whose result changes;
- `python3 tools/oracle_patch.py ferrum-state against state.cm6.100.d2 state.cm6.126.d1`: ends `ok` on both rows (at c7bea03 `.100.d2` fails on `state:F8400` and `F8401`);
- `python3 tools/conf_check.py ferrum-state panics`: lists no function but `EditorState::field`, `try_field`, `facet`, `create` and `Transaction::state`, and no message `internal error: entered unreachable code` (reaching one is a defect of this run);
- `python3 tools/conf_check.py ferrum-state g6`: fails as at c7bea03, on `src/state.rs:599` and the 11 uncited rows only (I2b writes them).

**Budget.** 235,000 tokens (`plan.md` step 5 (e), I2a). At 352,500, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'fix(ferrum-state): conformance step 5 (e) I2a, the construction of a state' -- <the commit paths you changed>`. Never `git add -A`.

**Report:** the checks' output, with the counts before and after and every changed fixture; each item's changes with file and line; each panic message added or changed, by function; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (e), run I2b: the texts and the readers, and Q171

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (e), run I2b (its sentence there is the work list; read it first). I2a made the construction of a state behave as decided; this run makes the freeing Q171 decided, the two readers that still differ from cm6, and the texts and lines that state the crate's panics and deviations. You change the code and its doc comments until the checks named below pass. You never change a test or a fixture.

**First,** open `crates/ferrum-state/src/state.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` (`.claude/rules/decisions.md`, `rust-naming-decisions.md`, `rust-crates.md`) load only that way, and they bind this work.

**What binds.** `.claude/rules/decisions.md` D1, D13 and D17; `.claude/rules/rust-crates.md` "Annotations" (a `cm6 deviation:` line names its row, and sits in the doc comment that has the item's `cm6:` line, Q168); `docs/parity/ferrum-state/design.md` §5 ("Which functions document a panic", the messages) and §6 (the sentences on a build that panicked); in `docs/decisions/ferrum-state.md`, "Q171: a state kept from a build that panicked is freed" and "Q168 to Q170, and the cut of I2"; the rows of `docs/parity/ferrum-state/raw/decisions.jsonl` this card names; for each `# Panics` text, the rows of `docs/parity/ferrum-state/raw/throws.jsonl` whose `cm6` is in `state.ts`, `facet.ts`, `config.ts` or `transaction.ts` (their `condition` is the condition you state).

**The work** (the items of plan step 5 (e) I2b; lines at 41a5f7c):
1. Q171: in `BuildGuard::drop` (`src/transaction.rs:645`), for every build that panics, the state left behind computes on demand with a copy of the transaction that holds no state (`design.md` §6, `state.cm6.036.d1`). It replaces the `lent` flag (`:547`, `:596`) and the `Arc::strong_count` test (`:653`); the doc comments of `BuildGuard` and `StateCells` (`:533`) say what they do after it. W4's tests in `crates/ferrum-state/tests/written_state.rs` (ea85341), `a_state_kept_from_a_panicked_build_is_freed_with_its_transaction_when_a_field_kept_a_clone_of_it` and `…_when_a_field_only_read_it`, which fail at ea85341, and `…_when_a_field_kept_a_clone_of_the_transaction`, must pass.
2. `EditorState::from_json` (`src/state.rs:374`) returns `Err(Error::SelectionOutsideDocument)` for a selection beyond the re-split document (`raw/conformance-state.jsonl:176`, `state.cm6.017.d1`), where it now panics through `check_selection` (`src/selection.rs:514`). Test: `to_json_then_from_json_splits_again_a_line_that_holds_a_separator`.
3. `state:F8449` (`state.EditorStateConfig.selection.B10`): `check_boundaries` (`src/state.rs:626`) applies D1 only to a position within the document, so a range's end beyond it is accepted or refused by cm6's `checkSelection` rule alone, at `create`, at a transaction's selection and in `from_json`. At 41a5f7c Ferrum's `created` is `Position 4 is not on a character boundary of the document` where cm6's is `ok`.
4. The `# Panics` texts of `EditorState::field` (`src/state.rs:201`), `try_field` (`:211`), `facet` (`:327`), `create` (`:418`) and `Transaction::state` (`src/transaction.rs:404`), with every message `conf_check panics` lists for them at 41a5f7c (the thread guard's, `Cyclic dependency between fields and/or facets`, `Field is not present in this state`, `A transaction cannot start from a state whose construction has not finished`, `Duplicate use of compartment in extensions`), each condition from the throws rows and `design.md` §5.
5. A `/// cm6 deviation:` line for each row `conf_check g6` lists uncited, on the items whose call shows it: `state.cm6.016.d1` (`EditorState::to_json` `:340`, `from_json`), `.026.d1` (`EditorState::PHRASES` `:491`), `.029.d1` (`language_data_at` `:528`), `.036.d1` and `.100.d2` (`Transaction::state`), `.040.d1` (`Facet::compute`, `compute_n`, `from`, `src/facet.rs:438`, `:455`, `:473`), `.059.d1` (`Compartment::reconfigure`, `src/facet.rs:950`), `.126.d1` and `.126.d2` (`StateEffect::map`, `src/transaction.rs:175`), `.160.d1` (`EditorState::from_json`; its selection is read by that row's reading of a number), `.190.d3` (`RangeSet::compare`, `eq`, `spans`, `src/rangeset.rs:869`, `:900`, `:938`, Q170), with the two comments that say no decision maps the throw rewritten to cite `state.cm6.190.d3`: `HeapCursor::forward` (`src/rangeset.rs:1455-1457`) and `find_min_index` (`:1842-1843`); and the line at `src/state.rs:602` citing `state.cm6.032.d3` in place of the inventory id `state.cm6.032`.

**Read**, at 41a5f7c's lines: `src/state.rs` whole (832 lines); `src/transaction.rs:160-200`, `:395-440` and `:530-680` (`StateCells` to `BuildGuard`); `src/facet.rs:430-500` and `:940-960`; `src/selection.rs:300-330` and `:505-520`; `src/rangeset.rs:860-960`, `:1448-1460` and `:1836-1846`. Of the rest of `src/` only signatures. Of `written_state.rs`, the test of item 2 (`:877-930`) and W4's section at its end, "conformance step 5 (e), run W4" (read, never edit). A failing fixture: `FERRUM_REPLAY_CHUNKS=state FERRUM_REPLAY_TRACE=state:<id> cargo test -p ferrum-state --features __test --test replay`, then `python3 tools/trace_diff.py ferrum-state state <id> target/replay/ferrum-state/trace/state-<id>.jsonl`.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer` before this run: `crates/ferrum-state/src/state.rs`, `src/transaction.rs`, `src/facet.rs`, `src/selection.rs`, `src/rangeset.rs` (doc lines and the two comments of item 5 only), `src/error.rs`, and `docs/parity/ferrum-state/questions.md` (a question you raise, appended in the shape of `CLAUDE.md` "Raising a question", with the next id the file states, which you update). Nothing else.

A check you believe wrong goes in `questions.md` and your report; you go on with the rest.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: every test passes, the replay test and W4's included; the replay's counts per chunk before and after, with every fixture whose result changes;
- `python3 tools/oracle_patch.py ferrum-state against state.cm6.100.d2 state.cm6.126.d1`: ends `ok` on both rows;
- `python3 tools/conf_check.py ferrum-state panics`: lists no function;
- `python3 tools/conf_check.py ferrum-state g6`: passes whole.

**Budget.** 176,000 tokens (`plan.md` step 5 (e), I2b). At 264,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'fix(ferrum-state): conformance step 5 (e) I2b, the texts and the readers, and Q171' -- <the commit paths you changed>`. Never `git add -A`.

**Report:** the checks' output, with the counts before and after and every changed fixture; each item's changes with file and line; each `# Panics` text and `cm6 deviation:` line written, by item; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (e), run I3a: the open panic pairs of `text`, `char`, `column`, `selection`, `rangeset`, `config`

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (e), run I3 (its sentence there is the work; read it first), the first batch, I3a, the measured pilot. `python3 tools/conf_check.py ferrum-state panics --reach` ties each panic site of G9's list to every public function that reaches it on the call graph; a pair (site, function) is `open` when the function's doc comment does not state the panic. You close each open pair of this batch's functions, and you change doc comments and listed lines only: a code change you find needed is a question.

**First,** open `crates/ferrum-state/src/text.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` (`.claude/rules/decisions.md`, `rust-naming-decisions.md`, `rust-crates.md`) load only that way, and they bind this work.

**What binds.** `docs/parity/ferrum-state/design.md` §5 ("Which functions document a panic", the messages); `.claude/rules/decisions.md` D1, D13 and D17; `docs/decisions/method.md` "M44: records keyed by a source line, and the shape of I3" (the line format of `panics-unreached.txt`); for each condition, the rows of `docs/parity/ferrum-state/raw/throws.jsonl` whose `cm6` is the throw the site ports (their `condition`), and the row of `raw/decisions.jsonl` that decides it where one does.

**The work.** The unit is the public function: its one `# Panics` text covers each of its open pairs, by the message and the condition under which it fires through that function, or by a link in a clause from `where` to `panics` to a callee whose text states it (`conf_check panics --reach` follows such a link, E84), or, when no input of the function meets the condition, by a line of `docs/parity/ferrum-state/conformance/panics-unreached.txt` in the form `<site key> <function> - <reason>`, the keys as `reach-open.txt` prints them. None is left silent. At b5f0c9a (code of a8488b1), 18 open pairs not listed, in 12 functions (the plan's figure is 19; the tool's output is the reference):

| Function | Site key (site line) | Message |
|---|---|---|
| `combine_config` (`src/config.rs:19`) | `src/char.rs assert_char_boundary` (`:116`) | `Position <x> is inside a character of the string` |
| `RangeSet::map` (`src/rangeset.rs:787`) | `src/char.rs assert_char_boundary` | same |
| `RangeSet::compare` (`:870`) | `src/char.rs assert_char_boundary`; `src/change.rs ChangeDesc::try_map_pos` (`src/change.rs:243`) | same; `Position <x> is out of range for changeset of length <x>` |
| `RangeSet::eq` (`:902`) | the same two | the same two |
| `EditorSelection::map` (`src/selection.rs:222`), `add_range` (`:260`), `replace_range` (`:278`) | `src/selection.rs EditorSelection::create#1` (`:353`), `#2` (`:356`) | `A selection needs at least one range`; `Main index <x> is beyond the <x> ranges of the selection` |
| `Text::replace` (`src/text.rs:321`), `slice` (`:350`), `slice_string` (`:368`) | `src/char.rs assert_char_boundary` | `Position <x> is inside a character of the string` |
| `Text::append` (`:337`) | `src/char.rs assert_char_boundary`; `src/text.rs not_a_boundary` (`:504`) | same; `Position <x> is not on a character boundary of the document` |
| `Text::iter_lines` (`:415`) | `src/text.rs not_a_boundary` | `Position <x> is not on a character boundary of the document` |

Each pair's path (which callee, which crate closure) is in `.scratch/conformance/ferrum-state/panics/reach-open.txt` under its line; read the path before you judge it: a pair reached only through a closure the graph matches by its argument type may be one no input of the function meets, and its reason says why. The two pairs of `src/rangeset.rs RangeSetBuilder::add_inner` (`:1151`) are already listed; keep them.

**Read**, at a8488b1's lines: for each function, its doc comment and body; the doc comments of the callees on its paths (`assert_char_boundary`, `src/char.rs:100-120`; `ChangeDesc::map_pos` and `try_map_pos`, `src/change.rs:180-245`; `EditorSelection::create`, `src/selection.rs:330-360`; `not_a_boundary`, `src/text.rs:495-510`); the lines of `reach-open.txt` of these 12 functions; `design.md` §5. Of the rest of `src/` only signatures.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer` before this run: `crates/ferrum-state/src/text.rs`, `src/char.rs`, `src/column.rs`, `src/selection.rs`, `src/rangeset.rs`, `src/config.rs` (doc comments only), `docs/parity/ferrum-state/conformance/panics-unreached.txt`, and `docs/parity/ferrum-state/questions.md` (a question you raise, appended in the shape of `CLAUDE.md` "Raising a question", with the next id the file states, which you update). Nothing else.

A check you believe wrong goes in `questions.md` and your report; you go on with the rest.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings; `RUSTDOCFLAGS="-D warnings" cargo doc -p ferrum-state --no-deps` clean (every link resolves);
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: every test passes;
- `python3 tools/conf_check.py ferrum-state panics`: lists no function;
- `python3 tools/conf_check.py ferrum-state panics --reach`: prints no `open` pair of these 12 functions that is not listed, and no listed line that is not `open`; give its counts before and after (open, listed, stated).

**Budget.** 145,000 tokens (`plan.md` step 5 (e), I3a). At 217,500, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'docs(ferrum-state): conformance step 5 (e) I3a, the open panic pairs of text, char, column, selection, rangeset, config' -- <the commit paths you changed>`. Never `git add -A`.

**Report:** the checks' output with the counts before and after; for each function, how each of its pairs is closed (stated, linked to which callee, or listed with which reason); how many pairs were stated and how many listed (the plan's 3-in-4 rule reads it); the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (e), run I3b: the open panic pairs of `change`

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (e), run I3 (its sentence there is the work; read it first), the second batch, I3b. `python3 tools/conf_check.py ferrum-state panics --reach` ties each panic site of G9's list to every public function that reaches it on the call graph; a pair (site, function) is `open` when the function's doc comment does not state the panic. You close each open pair of this batch's functions, and you change doc comments and listed lines only: a code change you find needed is a question.

**First,** open `crates/ferrum-state/src/change.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` (`.claude/rules/decisions.md`, `rust-naming-decisions.md`, `rust-crates.md`) load only that way, and they bind this work.

**What binds.** `docs/parity/ferrum-state/design.md` §5 ("Which functions document a panic", the messages); `.claude/rules/decisions.md` D1, D13 and D17; `docs/decisions/method.md` "M44: records keyed by a source line, and the shape of I3" and "I3a and the 3-in-4 rule: a fact about an inner function is judged once" (the line format and the inner gates of `panics-unreached.txt`, its header says both); for each condition, the rows of `docs/parity/ferrum-state/raw/throws.jsonl` whose `cm6` is the throw the site ports (their `condition`), and the row of `raw/decisions.jsonl` that decides it where one does.

**The work.** The unit is the public function: its one `# Panics` text covers each of its open pairs, by the message and the condition under which it fires through that function, or by a link in a clause from `where` to `panics` to a callee whose text states it (`panics --reach` follows such a link, E84), or, when no input meets the condition, by a line of `docs/parity/ferrum-state/conformance/panics-unreached.txt`. A reason that is a fact about a fn on the paths, true for every input that fn's types allow, is written once as that fn's line, an inner gate, which closes every pair whose paths all run through it; never once a caller. None is left silent. At 8007047 (code of d4a952c), 16 open pairs not listed, in 10 functions:

| Function (line at d4a952c) | Site key (site line) | Message |
|---|---|---|
| `ChangeDesc::inverted_desc` (`src/change.rs:129`), `compose_desc` (`:151`), `ChangeDesc::from_json` (`:291`), `ChangeSet::invert` (`:425`), `compose` (`:457`), `ChangeSet::from_json` (`:627`) | `src/change.rs change_too_long` (`:895`) | `A change cannot be longer than isize::MAX` |
| `ChangeDesc::iter_changed_ranges` (`:114`), `compose_desc` | `src/change.rs inserted_text` (`:914`) | `The change set holds no text for one of its insertions` |
| `ChangeSet::of` (`:587`), `ChangeSet::from_json` | `src/text.rs Text::of` (`src/text.rs:467`) | `A document must have at least one line` |
| `ChangeDesc::iter_changed_ranges`, `compose_desc`, `ChangeSet::compose`, `iter_changes` (`:504`), `ChangeSet::iter_changed_ranges` (`:524`), `ChangeSet::of` | `src/text.rs not_a_boundary` (`src/text.rs:504`) | `Position <x> is not on a character boundary of the document` |

Each pair's path is in `.scratch/conformance/ferrum-state/panics/reach-open.txt` under its line; read it before you judge the pair. The sites `src/change.rs:234`, `:702` and `:716` have no standing line since their code changed after the `at` of their records (`panics --reach` prints them; they are read as precondition sites): you may state or list their pairs, and (g) judges those lines again (E87).

**Read**, at d4a952c's lines: for each function, its doc comment and body; the callees on its paths, with their doc comments (`change_too_long` and `inserted_text`, `src/change.rs:880-930`; `Text::of` and `not_a_boundary`, `src/text.rs:455-510`); the lines of `reach-open.txt` of these 10 functions; `design.md` §5; the throws rows of `change.ts` and `text.ts`. Of the rest of `src/` only signatures.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer` before this run: `crates/ferrum-state/src/change.rs` (doc comments only), `docs/parity/ferrum-state/conformance/panics-unreached.txt`, and `docs/parity/ferrum-state/questions.md` (a question you raise, appended in the shape of `CLAUDE.md` "Raising a question", with the next id the file states, which you update). Nothing else.

A check you believe wrong goes in `questions.md` and your report; you go on with the rest.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings; `RUSTDOCFLAGS="-D warnings" cargo doc -p ferrum-state --no-deps` clean (every link resolves);
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: every test passes;
- `python3 tools/conf_check.py ferrum-state panics`: lists no function;
- `python3 tools/conf_check.py ferrum-state panics --reach`: prints no `open` pair of these 10 functions that is not listed, no listed line that is not `open`, and no failure of the gate checks; give its counts before and after (open, listed, stated, discharged) and each gate it prints with the pairs it closes.

**Budget.** 120,000 tokens (`plan.md` step 5 (e), I3; by `docs/workflow/README.md` §5: the card's sources about 36,000, the rules of `crates/**` about 18,000, lookups 30,000, own work 0.30). At 180,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'docs(ferrum-state): conformance step 5 (e) I3b, the open panic pairs of change' -- <the commit paths you changed>`. Never `git add -A`.

**Report:** the checks' output with the counts before and after; for each function, how each of its pairs is closed (stated, linked to which callee, listed with which reason, or closed by which gate); each listed line you add with its reason in one line; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (e), run I3c: Q173's position, `ChangeSet::of`'s text (Q172), and the open panic pairs of `facet` and `transaction`

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (e), run I3, the third batch, I3c (the orchestrator's cut: `facet` and `transaction` with the first run's items in `src/change.rs`; `state` follows in its own runs). What you need of the plan and the decisions is quoted here; do not read the plan's whole item (e). `python3 tools/conf_check.py ferrum-state panics --reach` ties each panic site of G9's list to every public function that reaches it on the call graph; a pair (site, function) is `open` when the function's doc comment does not state the panic.

**First,** open `crates/ferrum-state/src/change.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` (`.claude/rules/decisions.md`, `rust-naming-decisions.md`, `rust-crates.md`) load only that way, and they bind this work.

**What binds.** `docs/parity/ferrum-state/design.md` §5 (the D1 row, the paragraph "Which functions document a panic", the messages); `.claude/rules/decisions.md` D1, D13 and D17; in `docs/decisions/ferrum-state.md`, "Q172 and Q173: a link that carries a condition the caller cannot test, and the position in `compose`'s D1 message", parts "Q172. Decision" and "Q173. Decision"; the header of `docs/parity/ferrum-state/conformance/panics-unreached.txt` (its line format and inner gates); for each condition, the rows of `raw/throws.jsonl` whose `cm6` is the throw the site ports.

**The rules of I3, quoted from the plan.** The unit is the public function: its one `# Panics` text covers each of its open pairs, by the message and condition, by a link in a clause from `where` to `panics`, or by a listed line. A link hands the caller the callee's conditions on the arguments the function passes it, so it is the right form only where the caller knows those arguments (Q172). A reason that is a fact about a fn on the paths, true for every input that fn's types allow, is written once as that fn's line, an inner gate, which closes every pair whose paths all run through it; a fact about a value a fn returns is written once and the other lines name that line. The run writes doc comments and listed lines only, except items 1 and 2 below; a code change it finds needed is a question. `src/facet.rs:1311` (`get_addr`) and `:1351` (`start_value`) stand as `FINDING` lines of step 3: a reason that lists their pairs is checked by (g), which judges those lines again.

**The work, in this order:**
1. **Q173, code.** `compose`'s D1 message gives the position of the cut in the document `other` starts in (the document these changes produce); when both ends of a kept piece are inside characters, the first in document order. Write it where `compose_sets` (`src/change.rs:1085`) slices an inserted text (`text_bit`, `:1205`), and `ChangeSet::compose`'s `# Panics` text with it. The message stays `design.md` §5's, whole. W5's four tests must then pass: `compose_panics_where_other_deletes_part_of_a_character_the_set_inserts`, `compose_panics_where_other_inserts_inside_a_character_the_set_inserts`, `compose_panics_at_the_start_of_a_kept_piece_that_begins_inside_an_inserted_character` (`crates/ferrum-state/tests/written_change.rs`), and `update_with_a_sequential_spec_that_cuts_a_character_an_earlier_spec_inserts_panics` (`written_state.rs`); read them, never edit them.
2. **Q172, `ChangeSet::of`'s text** (`src/change.rs:590`): its conditions through its own `map` and `compose` calls stated in terms of `changes` and `length`, from the rows those texts cite (`state.cm6.156.d2`; the rows of `change.ts:509` and `:563` in `raw/throws.jsonl`), and no link to `map` or `compose`. Then `of`'s pairs at the D1 site (`src/text.rs not_a_boundary`) and at `change.ts:563`'s, stated today only through the link (`reach.jsonl`'s `by`), open; judge them: `of`'s compose of a set mapped over the changes before it never cuts a text those insert (`map_set` keeps each of their insertions whole; 400,000 random `of` calls with multibyte insertions, half with `from_json`'s odd sections, none panicked with D1's message, the consultant's probe of 2026-12-03). The same pairs of `EditorState::changes`, `change_by_range` and `update` open too; they are `state`'s, for the next run: leave them open.
3. **The open pairs of `facet` and `transaction`**, 26 at 17c8f6f (code of 373aa4e), as `.scratch/conformance/ferrum-state/panics/reach-open.txt` prints them with their keys and paths; read each path before you judge its pair:

| Function (line at 373aa4e) | Sites (key) |
|---|---|
| `Facet::from` (`src/facet.rs:476`), `StateField::define` (`:694`) | `src/facet.rs ensure_addr` (`Cyclic …`), `get_addr`, `start_value`; `src/state.rs EditorState::field` (`Field is not present in this state`), `EditorState::from_json` (`Field "<x>" has no from_json function`), `EditorState::compute_mode` (the thread guard's message) |
| `Transaction::state` (`src/transaction.rs:422`), `reconfigured` (`:450`) | `src/change.rs ChangeDesc::try_map_pos`, `inserted_text`; `src/facet.rs get_addr`, `start_value`; `src/state.rs EditorState::from_json`, `EditorState::compute_mode` |
| `Transaction::new_selection` (`:390`) | `src/change.rs ChangeDesc::try_map_pos` |
| `Transaction::new_doc` (`:383`) | `src/change.rs inserted_text` |

Most paths of `Facet::from` and `StateField::define` run through the crate closures they build and `EditorState::field` / `try_field`, whose texts I2b wrote: the slot sites are items judged once (an inner gate where the fact holds for every input of a fn), not once per function.

**Read**, at 373aa4e's lines: `src/change.rs:560-640` (`of`), `:1085-1260` (`compose_sets`, `text_bit`), `:880-930`; `src/facet.rs:460-500`, `:680-720`, `:1275-1380` (the slots); `src/transaction.rs:375-460`; `src/state.rs:195-240`, `:400-470`, `:800-830`; the lines of `reach-open.txt` of these 7 functions; `design.md` §5; the throws rows of `change.ts`, `facet.ts` and `state.ts`. Of the rest of `src/` only signatures.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer` before this run: `crates/ferrum-state/src/change.rs` (items 1 and 2), `src/facet.rs` and `src/transaction.rs` (doc comments only), `docs/parity/ferrum-state/conformance/panics-unreached.txt`, and `docs/parity/ferrum-state/questions.md` (a question you raise, in the shape of `CLAUDE.md` "Raising a question", with the next id the file states, which you update). Nothing else.

A check you believe wrong goes in `questions.md` and your report; you go on with the rest.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings; `RUSTDOCFLAGS="-D warnings" cargo doc -p ferrum-state --no-deps` clean;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: every test passes, W5's four included;
- `python3 tools/conf_check.py ferrum-state panics`: lists no function;
- `python3 tools/conf_check.py ferrum-state panics --reach`: no `open` pair of `ChangeSet::of`, `ChangeSet::compose` or the 7 functions of item 3 that is not listed, no listed line that is not `open`, no failure of the gate checks; its counts before and after (open, listed, stated, discharged), and each gate it prints with the pairs it closes.

**Budget.** 165,000 tokens (by `docs/workflow/README.md` §5: the card's sources about 70,000, the rules of `crates/**` about 18,000, lookups 30,000, own work 0.34). At 247,500, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'fix(ferrum-state): conformance step 5 (e) I3c, Q173, ChangeSet::of by Q172, and the open panic pairs of facet and transaction' -- <the commit paths you changed>`. Never `git add -A`.

**Report:** the checks' output with the counts before and after; items 1 and 2 with file and line; for each function, how each of its pairs is closed (stated, linked to which callee, listed with which reason, or closed by which gate); each listed line you add with its reason in one line; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (e), run I3d: the open panic pairs of `state`

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (e), run I3d (its sentence there, beginning "(I3d) an `implementer` run", is the work list: read that sentence and the one before it on I3's merge rule, not the whole item (e)). `python3 tools/conf_check.py ferrum-state panics --reach` ties each panic site of G9's list to every public function that reaches it on the call graph; a pair (site, function) is `open` when the function's doc comment does not state the panic; `reach.jsonl`'s `by` names the callee through whose text a stated pair is stated.

**First,** open `crates/ferrum-state/src/state.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` (`.claude/rules/decisions.md`, `rust-naming-decisions.md`, `rust-crates.md`) load only that way, and they bind this work.

**What binds.** `docs/parity/ferrum-state/design.md` §5 (the D1 row, the row of `to_json` and `from_json` as amended 2026-12-03, the paragraph "Which functions document a panic", the messages); `.claude/rules/decisions.md` D1, D13 and D17; in `docs/decisions/ferrum-state.md`, "I3c's merge, Q174 and the `from_json` escape" (its "Decisions" items 2, 3 and 5) and "Q172 and Q173: …" (parts "Q172. Decision" and "Q173. Decision"); the header of `docs/parity/ferrum-state/conformance/panics-unreached.txt` (its line format and inner gates); `raw/decisions.jsonl` row `state.cm6.016.d1`.

**The rules of I3, quoted from the plan.** The unit is the public function: its one `# Panics` text covers each of its open pairs, by the message and condition, by a link in a clause from `where` to `panics`, or by a listed line. A link hands the caller the callee's conditions on the arguments the function passes it, so it is the right form only where the caller knows those arguments (Q172). A reason that is a fact about a fn on the paths, true for every input that fn's types allow, is written once as that fn's line, an inner gate, which closes every pair whose paths all run through it; a fact about a value a fn returns is written once and the other lines name that line. The run writes doc comments and listed lines only, except the two functions of item 3; a code change it finds needed is a question.

**The work:**
1. **Class A, 51 pairs**, decided once (the consultant, item 5): the sites of the slot machinery, `src/facet.rs ensure_addr` (the cycle), `src/state.rs EditorState::compute_mode` (the thread guard), `EditorState::field` (`Field is not present in this state`, for an input made by `Facet::from`), `EditorState::from_json` (`Field "<name>" has no from_json function`, for a field whose initializer `from_json` added), which a function reaches by reading a facet or field of `self`, computed on demand while the state is under construction. `EditorState::facet`, `field` and `try_field` state every panic of a slot so computed, each where its own reads meet it. Every other function links, in a clause from `where` to `panics`, the reader it calls on `self` with the argument its text names (`where [`facet`](EditorState::facet) panics for [`EditorState::TAB_SIZE`]`; `slice_doc` through `line_break`, a chain, Q167). A pair whose function cannot meet its site through such a read (a state it builds itself on the calling thread; a path that enters `Facet::from`'s getter only through a `dyn Fn` call matched by argument types, as `try_field`'s) is a listed line or an inner gate, by I3's rules.
2. **Class B, 19 pairs**, each by I3's rules: Q172's for `change_by_range` (its compose never cuts an inserted text); `update`'s `# Panics` states Q173's `sequential` case (`<pos>` in that spec's own coordinates; Q174).
3. **With them:** a `/// cm6 deviation:` line citing `state.cm6.016.d1` on `Transaction::state`, `EditorState::field`, `try_field` and `facet`, whose calls raise `from_json`'s message; `not_a_boundary` (`src/text.rs:503`) made `pub(crate)`, and `cut_inside_a_character` (`src/change.rs:1174`) calling it and returning `!`, in place of `Text::empty().assert_boundary(pos)`.

The 70 pairs at 6c2a15d (code of 5c7474b), as `.scratch/conformance/ferrum-state/panics/reach-open.txt` prints them with their keys and paths; read each path of class B before you judge its pair, and of class A only where the function's read of `self` is not plain from its body:

| Function | Class A pairs | Class B sites (key) |
|---|---|---|
| `EditorState::replace_selection` | 4 | `src/change.rs ChangeDesc::try_map_pos`, `Of::process#1`, `Of::process#2`, `change_too_long`, `inserted_text`, `mismatched_lengths`; `src/selection.rs EditorSelection::create#1`, `#2`; `src/text.rs Text::of`, `not_a_boundary` |
| `EditorState::update` | 4 | `src/selection.rs check_selection`, `src/text.rs not_a_boundary` |
| `EditorState::change_by_range` | 4 | `src/selection.rs EditorSelection::create#1`, `#2` |
| `EditorState::to_text` | 4 | `src/text.rs Text::of` |
| `EditorState::to_json` | 4 | `src/text.rs not_a_boundary` |
| `changes`, `slice_doc`, `tab_size`, `line_break`, `read_only`, `phrase` | 4 each | — |
| `EditorState::create` | 2 | `src/state.rs EditorState::create`, `src/text.rs Text::of` |
| `EditorState::try_field` | 2 | — |
| `EditorState::from_json` | 1 | `src/text.rs Text::of` |
| `EditorState::field`, `EditorState::facet` | 1 each | — |

**Read**, at 5c7474b's lines: `src/state.rs:195-600` and `:790-920`; `src/facet.rs:1275-1400` (the slots); `src/transaction.rs:415-460`; `src/text.rs:495-510`; `src/change.rs:1165-1185`; the lines of `reach-open.txt` of these 16 functions; `design.md` §5. Of the rest of `src/` only signatures and the `# Panics` texts your links name.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer` before this run: `crates/ferrum-state/src/state.rs`, `src/transaction.rs` and `src/facet.rs` (doc lines only), `src/text.rs` and `src/change.rs` (the two functions of item 3 only), `docs/parity/ferrum-state/conformance/panics-unreached.txt`, and `docs/parity/ferrum-state/questions.md` (a question you raise, in the shape of `CLAUDE.md` "Raising a question", with the next id the file states, which you update). Nothing else.

A check you believe wrong goes in `questions.md` and your report; you go on with the rest.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings; `RUSTDOCFLAGS="-D warnings" cargo doc -p ferrum-state --no-deps` clean;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: every test passes;
- `python3 tools/conf_check.py ferrum-state panics`: lists no function (before this run it lists `EditorState::field` for `from_json`'s message and `EditorState::update` for D1's);
- `python3 tools/conf_check.py ferrum-state panics --reach`: no `open` pair that is not listed, no listed line that is not `open`, no failure of the gate checks; its counts before and after (open, listed, stated, discharged), and each gate it prints with the pairs it closes.

**Budget.** 140,000 tokens (by `docs/workflow/README.md` §5: the card's sources about 44,000, the rules of `crates/**` about 18,000, lookups 30,000, own work 0.40). At 210,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'fix(ferrum-state): conformance step 5 (e) I3d, the open panic pairs of state' -- <the commit paths you changed>`. Never `git add -A`.

**Report:** the checks' output with the counts before and after; item 3 with file and line; for each function, how each of its pairs is closed (stated, linked to which callee, listed with which reason, or closed by which gate); each listed line you add with its reason in one line; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (e), run I3e: Q175's code, `update`'s clause, and the texts of W7's cases

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (e), run I3e (its sentence there, beginning "(I3e) an `implementer` run", is the work list: read that sentence, not the whole item (e)); the decision is `docs/decisions/ferrum-state.md` "I3d's merge, Q175 and two escapes". `python3 tools/conf_check.py ferrum-state panics --reach` ties each panic site of G9's list to every public function that reaches it; a pair is `open` when the function's doc comment does not state the panic, and since (O) the check also fails on a reached site whose message template holds no literal text (`panic!("{e}")`).

**First,** open `crates/ferrum-state/src/selection.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` (`.claude/rules/decisions.md`, `rust-naming-decisions.md`, `rust-crates.md`) load only that way, and they bind this work.

**What binds.** `docs/parity/ferrum-state/design.md` §5 (the form `panic!("{}", Error::…)` and why, as sharpened 2026-12-04; "Which functions document a panic"; the messages); `.claude/rules/decisions.md` D1, D13 and D17; the decision named above.

**The work:**
1. **Q175, code.** No panic site formats an `Error` held in a variable. Today `check_selection` (`src/selection.rs:514`, its site `:516`) and `EditorState::create` (`src/state.rs:510`, its site `:513`, on `create_checked`'s `Err`) write `panic!("{e}")` on an `Err` of `selection_in_document` (`:526`), whose only variant is `Error::SelectionOutsideDocument`. `create`'s failure for a selection beyond the document is raised at a site that names `Error::SelectionOutsideDocument` (`check_selection`'s, or one of its own); `from_json` still returns that `Err`; the checks keep their order (beyond the document, then D1's boundary, then `allowMultipleSelections`); no new site of G9's list; `src/error.rs`'s module comment gives the form `panic!("{}", Error::…)`. Every test passes after it, unchanged.
2. **`update`'s `# Panics`** (`src/state.rs`) states `Mismatched change set lengths` for a spec after the first whose changes are a `ChangeSet` whose length is not that of the document it starts in: the document the specs before it produce for a `sequential` spec, else this state's (cm6 `mirrors/cm6/state/src/transaction.ts:343-349` and `:310-320`, `mergeTransaction`). W7's test `update_panics_when_a_spec_after_the_first_holds_a_change_set_of_another_length` exercises it.
3. **W7's case (3)**: `update` with one spec whose changes are a `ChangeSet` of length 4 on `"abc"` returns, and `tr.state()` panics with `Applying change set to a document with the wrong length` (cm6 `change.ts:208`; test `update_with_one_spec_of_a_change_set_of_another_length_returns_and_tr_state_panics`). The texts of the functions it raises through (`Transaction::state`, and `update` if it is where the caller passes the set) state that case by its condition; `conf_check panics` already finds the message quoted, so read the texts for the condition, not only the message.
4. **`replace_selection`'s text** (written by I3d: `Invalid change range <from> to <to> …` for a range with `from` above `to` made by `undirectional_range`) checked against W7's test `replace_selection_on_an_undirectional_range_whose_from_is_above_its_to_panics_with_invalid_change_range` (positions as UTF-8 offsets, D1).

Read the four tests named above in `crates/ferrum-state/tests/written_state.rs`; never edit a test.

**Read**, at 0ab2d3c: `src/selection.rs:500-560`; `src/state.rs:240-280` (`update`, `replace_selection`), `:500-560` (`create`, `create_checked`); `src/transaction.rs:415-450` (`Transaction::state`), `:515-540` (`Transaction::create`), `:740-800` (`merge_transaction`); `src/error.rs` (its module comment and `SelectionOutsideDocument`); `design.md` §5; `mirrors/cm6/state/src/transaction.ts:300-352`. Of the rest of `src/` only signatures.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer` before this run: `crates/ferrum-state/src/selection.rs`, `src/state.rs`, `src/error.rs` (the module comment), `src/transaction.rs` (doc lines), and `docs/parity/ferrum-state/questions.md` (a question you raise, in the shape of `CLAUDE.md` "Raising a question", with the next id the file states, which you update). Nothing else.

A check you believe wrong goes in `questions.md` and your report; you go on with the rest.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings; `RUSTDOCFLAGS="-D warnings" cargo doc -p ferrum-state --no-deps` clean;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: every test passes;
- `python3 tools/conf_check.py ferrum-state panics`: lists no function;
- `python3 tools/conf_check.py ferrum-state panics --reach`: passes whole (before this run it fails on Q175's two pairs and on the two sites of (O)); its counts before and after (open, listed, stated, discharged);
- `python3 tools/conf_check.py ferrum-state g9`: the list of panic sites, with the count before and after (no new site).

**Budget.** 115,000 tokens (by `docs/workflow/README.md` §5: the card's sources about 20,000, the rules of `crates/**` about 18,000, lookups 30,000, own work 0.55 for a run that changes code). At 172,500, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'fix(ferrum-state): conformance step 5 (e) I3e, Q175 and the texts of update and W7'"'"'s cases' -- <the commit paths you changed>`. Never `git add -A`.

**Report:** the checks' output with the counts before and after; item 1 with file and line and how the order of the checks is kept; each text written or checked (items 2 to 4), with file and line; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (g′), run I4: the race, Q185, Q187, the open panic texts and the clock

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (g′), item 2 (read that item whole; it is the work list): every finding line that step (g) left open is closed, and yours are those code or a doc comment closes. Each input is a line of `docs/parity/ferrum-state/raw/conformance-<unit>.jsonl` given by file and line: read its `evidence` and `repro` first. Two `test-writer` runs (W9a, W9b) write checks at the same time in the main checkout; you work in a git worktree of your own, and the orchestrator brings your commit over.

**First,** open `crates/ferrum-state/src/transaction.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` (`.claude/rules/decisions.md`, `rust-naming-decisions.md`, `rust-crates.md`) load only that way, and they bind this work.

**What binds.** In `docs/decisions/ferrum-state.md`: "Q184, Q185 and C4's race", "Q186 and Q187", "From M50"; `.claude/rules/decisions.md` D1, D13, D15 and D17 (as amended by Q187); `docs/parity/ferrum-state/design.md` §5 (the paragraph "Which functions document a panic", the messages, the rows of a text and a change built in memory); `raw/decisions.jsonl` rows `state.cm6.017.d2`, `state.cm6.100.d2`, `state.cm6.105.d1` (amended); the header of `docs/parity/ferrum-state/conformance/panics-unreached.txt` (its line format and inner gates). The rules of I3 hold (cards' "Conformance step 5 (e), run I3d", its paragraph "The rules of I3, quoted from the plan").

**The work:**
1. *The race* (`conformance-state.jsonl:399`, `:401`, `:402`; `src/transaction.rs:597`, `:604`, `:605`, `StateCells::find`): another thread is never given a state under construction: the builder's check and the scan of the cells are one step under one lock, or the scan returns to another thread only a finished state; the H1 cases of `state.cm6.100.d2` stay as their tests assert. No test in the suite (D15: no hook between the check and the scan); the verifier runs C4's delayed probe on your code.
2. *Q185*: `EditorState::from_json` returns `Err(Error::PositionNotOnCharBoundary(pos))` (`state.cm6.017.d2`); W9b writes its test.
3. *The length panics' texts*: the `# Panics` text of `ChangeSet::apply` and of every public function through which a document between two of its changes fires `checked_text_length`'s panic (`panics --reach` lists them), and `design.md` §5's row; the `# Panics` text and the `cm6 deviation` line of `ChangeSet::of` (Q187: the condition on a part built alone or the parts up to one composed, with how `of` cuts `changes` into parts, as cm6's `flush`, `change.ts:316-342`), and the same condition in every public function through which it fires (`EditorState::changes`, `EditorState::update`); the 11 lines of `panics-unreached.txt` for `src/text.rs:113` removed, and one written again only for a function whose own reason holds on every input (the plan's sentence).
4. *The other open `panic` lines* (each line's evidence names the texts that do not match the panic): `conformance-change.jsonl:110` (`src/change.rs:243`), `:113` (`:814`), `:216` (`src/selection.rs:516`), `:270` (`src/change.rs:908`), `:271` (`:927`); `conformance-facet.jsonl:190` (`src/facet.rs:1295`); `conformance-rangeset.jsonl:153` (`src/rangeset.rs:675`, `RangeSet::map` has no `# Panics`); `conformance-state.jsonl:328` (`src/state.rs:215`), `:330` (`:491`), `:332` (`:891`); `conformance-text.jsonl:66` (`src/char.rs:116`), `:315` (`src/column.rs:45`), `:316` (`src/text.rs:113`, with item 3). With them the 12 `open` pairs of `conformance/g/panics-reach.txt` (`EditorState::language_data_at`, `char_categorizer`, `word_at` for sites `src/facet.rs:1295`, `src/state.rs:215`, `:491`, `:891`), and lines 63–68 of `panics-unreached.txt`, which close no pair since P3's `UNREACHABLE` lines for `src/facet.rs:1311` and `:1351`, removed.
5. *The clock* (`conformance-state.jsonl:408`, `:434`; `src/transaction.rs:577`): `Transaction::TIME`'s clock read through a private function of the `duration_since` result that rounds down, as `state.cm6.105.d1` (amended) says, with unit tests in `src/` of a clock 1.5 ms and 1 s before the epoch and 1.5 ms after it (−2, −1000, 1).

**Read:** the lines named; `src/transaction.rs` around `:560-:620` and `StateCells`; `src/state.rs` `from_json` and the functions of item 4; the `# Panics` texts and the code around each site named; `conformance/g/panics-reach.txt` and `.scratch/conformance/ferrum-state/panics/reach-open.txt` (written again when you run `panics --reach`) for the paths of the pairs; `design.md` §5; cm6's `change.ts:316-342` and what a line's evidence cites. Of the rest of `src/` only signatures and the `# Panics` texts your links name.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer` before this run: `crates/ferrum-state/src/`, `docs/parity/ferrum-state/design.md` (the rows of its section 5 only), `docs/parity/ferrum-state/conformance/panics-unreached.txt`, and `docs/parity/ferrum-state/questions.md` (a question you raise, in the shape of `CLAUDE.md` "Raising a question", with the next id the file states, which you update). Nothing else.

A check you believe wrong goes in `questions.md` and your report; you go on with the rest.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings; `RUSTDOCFLAGS="-D warnings" cargo doc -p ferrum-state --no-deps` clean;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: every test passes (your worktree holds the checks as they were when it was made, not W9a's and W9b's);
- `python3 tools/conf_check.py ferrum-state panics`: lists no function;
- `python3 tools/conf_check.py ferrum-state panics --reach`: no `open` pair that is not listed, no listed line that is not `open`, no failure of the gate checks; its counts before and after (open, listed, stated, discharged), and each gate it prints with the pairs it closes.

**Budget.** 170,000 tokens (M50, plan step 5 (g′) "Its figure"). At 255,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, in your worktree, with explicit paths, without pushing: `git commit -m 'fix(ferrum-state): conformance step 5 (g′) I4, the race, Q185, Q187, the open panic texts and the clock' -- <the commit paths you changed>`. Never `git add -A`.

**Report:** your worktree's branch and commit; the checks' output with the counts before and after; per item, what you changed (file and line) and the lines it closes; for each function of item 4, how each pair is closed (stated, linked to which callee, listed with which reason, or closed by which gate); each listed line you add or remove with its reason in one line; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (g′) item 5, run I5: Q191's steps at the bound, Q190, and two open lines

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (g′), item 5, its bullet `I5` (read that item whole; it is the work list). Each input is a decision or a line of `docs/parity/ferrum-state/raw/conformance-<unit>.jsonl` given by file and line: read its `evidence` and `repro` first. The `verifier` run `gprime/T2r` reads the replayer while you work; a `test-writer` run, W10, follows you on the tests.

**First,** open `crates/ferrum-state/src/text.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` (`.claude/rules/decisions.md`, `rust-naming-decisions.md`, `rust-crates.md`) load only that way, and they bind this work.

**What binds.** `.claude/rules/decisions.md` D1, D15 and D17 as amended at M55 (no step of arithmetic on a held position or length may leave its type's range for a value at the bound); in `docs/decisions/ferrum-state.md`, "Item 4's end: Q190, Q191 and its open lines"; `docs/parity/ferrum-state/questions.md`'s decided Q190 and Q191 as that record states them; `raw/decisions.jsonl` rows `state.cm6.225.d2` and `state.cm6.105.d1`; `design.md` §5 on `# Panics` texts.

**The work:**
1. *Q191*: `Tree::decompose`'s `pos = end + 1` (`src/text.rs:611`) computed only where it is read, and every other step past a held position or length in `src/` that a value at `isize::MAX` reaches; each listed in your report with the input that reaches it (or why none does).
2. *Q190*: `check_boundaries`'s doc comment back on `check_boundaries` (`src/state.rs:829`), `SelectionFailure` keeping its own.
3. *`conformance-text.jsonl:66`*: the `# Panics` of `TextIterator::next` and of the cursor `Text::iter_lines(Some(..))` returns, stating the raw skip's panic under `state.cm6.225.d2` (a negative first skip raised to `from - pos` and added again, so the cursor walks `2 * from`); the line's repro is the case.
4. *`conformance-state.jsonl:468`*: unit tests in `src/transaction.rs` of a clock 2 ms and 0.5 ms before the epoch (−2 and −1, `state.cm6.105.d1`), which kill the mutant `src/transaction.rs:594:33`.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer`: `crates/ferrum-state/src/`, and `docs/parity/ferrum-state/questions.md` (a question you raise, in the shape of `CLAUDE.md` "Raising a question").

A check you believe wrong goes in `questions.md` and your report; you go on with the rest.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings; `RUSTDOCFLAGS="-D warnings" cargo doc -p ferrum-state --no-deps` clean;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: every test passes;
- the ignored tests in a debug build, one at a time: `cargo test -q -p ferrum-state --features __test -- --ignored --test-threads=1` (about 6.5 GiB each): every one passes;
- `python3 tools/conf_check.py ferrum-state panics` lists no function; `python3 tools/conf_check.py ferrum-state panics --reach` passes, with its counts before and after.

**Budget.** About 120,000 tokens. At 180,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, in your worktree, with explicit paths, without pushing: `git commit -m 'fix(ferrum-state): conformance step 5 (g′) I5, Q191 steps at the bound, Q190, the cursor text and the clock tests' -- <the commit paths you changed>`. Never `git add -A`.

**Report:** your worktree's branch and commit; the checks' output with the counts before and after; per item, what you changed (file and line) and the lines it closes; item 1's list of steps with their inputs; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (g′) item 6, run I6r: the `# Panics` of `TextIterator::next`, from the model that runs

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (g′), item 6, its bullet `I6r`. The input is `docs/parity/ferrum-state/raw/conformance-text.jsonl:66` (site `src/char.rs:116`, run `g2prime/P1`). An earlier run, I6, stopped at its line after building the model this text needs; the model is now committed with its check, and this run only writes the text from it.

**First,** open `crates/ferrum-state/src/text.rs` with the Read tool, lines 1180 to 1230 only, and change it with Edit, not through the shell: the rules of `crates/**` load only that way, and they bind this work. Do not read the rest of the file: the model below holds the arithmetic and its check ties it to the code.

**The source.** `docs/parity/ferrum-state/conformance/g3prime/text-next/`:
- `probe.rs`, `Model::next` (the cursors of `iter_range` and `iter`, the latter with `raw` set: no clip, no raise, no cut) and `LineModel::next` (a cursor of `iter_lines` with a range: a forward range cursor from the start of line `from`, which reads the line after a break with a skip of 0);
- `probe.out`: the cases, each named by what it shows, and the exhaustive comparison (0 mismatches; no panic on an ASCII text; none while every skip given was 0);
- `run.sh`, which builds and runs it against a commit.

**The work:** the `# Panics` of `TextIterator::next` (`src/text.rs:1196-1211`), written again so that it states what `Model::next` does, step by step, and nothing it does not:
- the message, and what `<pos>` is: the landing's offset into its line for a walk, the cut's offset into the string read for a cut;
- the two classes in which no cursor panics (a document that is all ASCII; a cursor every skip given to which, this one included, was 0);
- for a cursor of `iter`: the walk of the skip from where the reader stands, a negative one against the direction, stopping at an end of the document;
- for a cursor with a range: the clip by the forward bounds whatever the direction (`state.cm6.225.d1`), the end when `pos` is at or past the far end, the raise by the distance from `pos` to the range, the clip at the distance to the far end, the walk from where the reader stands, which is not `pos` after a walk past an end of the document, and the cut of the string read at the range's bound, measured from `pos`; with the rows' ids (`state.cm6.225.d1` to `.d3`);
- for `iter_lines` with a range: that its walks and cuts are those of a forward range cursor over the lines' span.

Write it for a reader who calls the function: the classes that never panic first, then the arithmetic. No code changes. For each sentence that states a condition, name the case of `probe.out` on each side of it in your report. A condition with no case there gets one: add it to the cases in `main` of `probe.rs` and run `run.sh` again.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer`: `crates/ferrum-state/src/text.rs`; `docs/parity/ferrum-state/conformance/g3prime/text-next/probe.rs` and `probe.out`, only if you added a case; and `docs/parity/ferrum-state/questions.md` (a question you raise, in the shape of `CLAUDE.md` "Raising a question"). A mismatch `run.sh` reports is a question, not something to fix in the model.

**Check, run by you before you commit:**
- `cargo fmt --all`; `RUSTDOCFLAGS="-D warnings" cargo doc -p ferrum-state --no-deps` clean;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: every test passes;
- `python3 tools/conf_check.py ferrum-state panics` lists no function; `python3 tools/impl_check.py ferrum-state tree` passes;
- after your commit, `bash docs/parity/ferrum-state/conformance/g3prime/text-next/run.sh HEAD <a scratch directory>` exits 0.

**Budget.** About 55,000 tokens. At 83,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, in your worktree, with explicit paths, without pushing: `git commit -m 'docs(ferrum-state): conformance step 5 (g′) I6r, the # Panics of TextIterator::next from the model' -- <the paths you changed>`. Never `git add -A`.

**Report:** your worktree's branch and commit; the checks' output; the text written (file and lines); each sentence that states a condition with its two cases of `probe.out`; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (i), run `i/I7`: the missing `cm6 deviation:` lines, and step 7 of `TextIterator::next`'s `# Panics`

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (i), "First call, 2026-12-09", item 1; why: `docs/decisions/ferrum-state.md` "Step 5 (i), first call: the items' settlement, (h)'s overturns, Q193 and `state.imp.010`". Doc comments only: no code changes.

**First,** open each file of `crates/ferrum-state/src/` you change with the Read tool, only around the item, and change it with Edit, not through the shell: the rules of `crates/**` load only that way (`.claude/rules/rust-crates.md` "Annotations" says where a `cm6 deviation:` line goes and how it reads), and they bind this work.

**The work.**
1. A `cm6 deviation:` line, in the doc comment that holds the item's `cm6:` line, saying what of the row that call shows (read the row in `docs/parity/ferrum-state/raw/decisions.jsonl` by its id), on:
   - `Compartment::get` (`src/facet.rs:961`) and `Transaction::state` (`src/transaction.rs:452`): `state.cm6.059.d1`;
   - `EditorSelection::ranges` (`src/selection.rs:203`), `EditorSelection::create` (`:351`), `ChangeSet::desc` (`src/change.rs:548`), `ChangeDesc::to_json` (`:273`), `ChangeDesc::from_json` (`:291`), the trait `RangeValue` (`src/rangeset.rs:61`), `RangeComparator::compare_range` (in the trait at `:150`), `SpanIterator::span` and `SpanIterator::point` (in the trait at `:174`), `RangeSet::compare` (`:882`) and `RangeSet::spans` (`:953`): `state.cm6.229.d1`; `RangeSet::compare` also `state.cm6.188.d2`;
   - `TextIterator::next` (`src/text.rs:1230`): `state.cm6.225.d2` and `state.cm6.225.d3`: on a document holding a character outside ASCII, the place a skip reaches in bytes can be another than cm6's in code units, where Ferrum panics inside a character or reads other text.
2. Step 7 of `TextIterator::next`'s `# Panics` (`src/text.rs:1223-1224`, Q193): a line break longer than what step 4 kept is returned empty, as `Value::slice` (`src/text.rs:936-944`) and the model `docs/parity/ferrum-state/conformance/g3prime/text-next/probe.rs` (`Model::next`) give. Change only that sentence; the rest of the text stands (verified by `g3prime/P1`).

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer`: the files of `crates/ferrum-state/src/` you change; `docs/parity/ferrum-state/conformance/g3prime/text-next/probe.out` (written again by `run.sh`); and `docs/parity/ferrum-state/questions.md` (a question you raise, in the shape of `CLAUDE.md` "Raising a question": a row whose text does not say what the call shows is a question, not something to word around).

**Check, run by you before you commit:**
- `cargo fmt --all`; `RUSTDOCFLAGS="-D warnings" cargo doc -p ferrum-state --no-deps` clean;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: every test passes;
- `python3 tools/conf_check.py ferrum-state g6` passes (every `cm6 deviation:` names a row); `python3 tools/conf_check.py ferrum-state panics` lists no function; `python3 tools/impl_check.py ferrum-state tree` passes;
- `bash docs/parity/ferrum-state/conformance/g3prime/text-next/run.sh HEAD <a scratch directory under /ferrum/.scratch/conformance/ferrum-state/i/I7/>` exits 0; run it before your commit so that `probe.out` is committed with it (its header then names your parent commit).

**Budget.** About 50,000 tokens. At 75,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, in your worktree, with explicit paths, without pushing: `git commit -m 'docs(ferrum-state): conformance step 5 (i) I7, the missing cm6 deviation lines and step 7 of TextIterator::next' -- <the paths you changed>`. Never `git add -A`.

**Report:** your worktree's branch and commit; the checks' output; each line added (file:line, item, row); step 7's new sentence; the questions; the two lines of `CLAUDE.md` "Reporting from a card".
