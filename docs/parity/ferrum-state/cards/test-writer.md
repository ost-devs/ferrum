# ferrum-state: test-writer card

Written by the orchestrator from `docs/parity/ferrum-state/plan.md` "Implementation". Your assignment (the spawn prompt) names the step. Reference: `@codemirror/state` 6.7.6 in `mirrors/cm6/state/`. You write under `crates/ferrum-state/tests/` and `.scratch/` only (a hook blocks every other path), and you never open a file of `crates/ferrum-state/src/` that holds code: read signatures with `RUSTC_BOOTSTRAP=1 RUSTDOCFLAGS="-Z unstable-options --document-hidden-items" cargo doc -p ferrum-state --features __test` or from the skeleton commit your assignment names.

## What the replayer is, for every step

The 4,965 fixtures of `docs/parity/ferrum-state/fixtures/*.jsonl` are the proof of parity: each is a program whose output cm6 produced, and one program of yours, the fixture replayer, runs them against the crate and compares. Nobody reads its comparisons before they bind, so it is built around the ways it could pass falsely: it compares less than it reports (the control run shows that); it leaves out what Ferrum could have run (everything left out is written down); it converts a position through the wrong text. `docs/parity/ferrum-state/design.md` "The fixture replayer" says what it must do and binds whole: a case its rules do not settle is a question in your report (shape: `CLAUDE.md` "Raising a question"), never a guess.

Where things are and how they are spelled is fixed by the docstring of `tools/impl_check.py`, which is the check of every step: the test target `replay` and its directory, the language module, one module per chunk, the environment variables the replayer reads, the files it writes under `target/replay/ferrum-state/` with the fields of each line, and the comments the tool reads in a test file. Read that docstring first and follow it to the letter: the tool reads those files and nothing else.

## Step R: the replayer's core

**What it is for.** Everything of the replayer that no chunk decides. Each later unit adds only the ops of its chunk, and `ferrum-view` will read the same language, so an error here is in every fixture of four crates. Its reference is not typed by anyone: `tools/cm6/lang-cases.jsonl` holds 48 programs that touch no cm6 value, each with the output `tools/cm6/program.ts` gave, and your evaluator must give the same.

**Read:** `tools/cm6/program.ts` whole (its header is the definition of the language; its code is the reference for every op and for the evaluation order); `tools/cm6/oracle-lib.ts` (`encode`, `decode`, `encodeStr`: the one encoding of values JSON cannot hold); `tools/cm6/lang-cases.ts` (what the cases exercise); `tools/cm6/replay.ts` (`traceOne` and `shown`: the trace line, exactly); `tools/trace_diff.py` (how the trace is compared); `docs/parity/ferrum-state/design.md` "The fixture replayer"; `docs/parity/ferrum-state/plan.md` "The replayer" and "Positions".

**Write**, as one test target (`crates/ferrum-state/tests/replay.rs` with its modules under `crates/ferrum-state/tests/replay/`):
- *The language* (`replay/lang.rs` or `replay/lang/`), which holds no `ferrum_state`: the values of a program (number as cm6's double, with NaN, the infinities and -0; string as UTF-16 code units, so that a lone surrogate, `count`, `slice` and `lengths` are cm6's; boolean, `null`, `undefined`; arrays and objects as references with identity, mutable, their keys in the order they were set; a function marker; and a place for a value the chunk's side defines, which the language only carries and compares through a hook the chunk's side gives); `decode` and `encode`; the evaluator (programs and bare expressions, steps, `if`, `as`, variables, `out`), every one of the 28 ops with the semantics of its JavaScript code (truthiness, `===`, `String(value)`, `JSON.stringify` for `jsonEqual`, `Object.assign` for `merge`, `Array.prototype.slice` with negative and missing bounds); the errors `program.ts` throws itself with the same name and message; the registry of ops by chunk and name, in which an op has its kinds.
- *Reading a fixture file and the order of keys* (binding: `docs/parity/ferrum-state/plan.md` "The replayer", "Reading a fixture file"; `docs/parity/ferrum-state/design.md` "The fixture replayer", "Key order"). A fixture line is read through `serde_json`'s deserializer into the language's own value type by a `serde_core::de::Visitor`, never into `serde_json::Value`: the visitor receives an object's members in file order and keeps `-0`, where `serde_json::Value` sorts the members. `serde_core` is a dev-dependency of the crate; no feature of `serde_json` is turned on anywhere, `preserve_order` included. The language's objects order their own keys as JavaScript does: integer-like keys ascending, then the others in the order they were set (243 fixture objects have an integer-like key). A `serde_json::Value` object that Ferrum returns enters the program marked unordered: an output position that holds one is compared member by member, every other object with its key order. An op whose `interp.ts` code reads the key order of an unordered object is a question, unless `raw/replay.jsonl` already leaves that part out. A `fields` argument goes to Ferrum as the slice of its entries in the program object's key order.
- *The conversion functions* between UTF-16 code units and UTF-8 bytes through a text, in both directions, with the cases of `plan.md` "Positions" rule 7 told apart (beyond the end; inside a character; not an integer or negative). Tested on literal cases, in tests whose name holds `convert`.
- *The results and the report*: the five results of `plan.md` "The replayer"; `pending` when the program reached a `todo!()` (catch the panic, recognize the text of `todo!()`, and report the place from the panic's location); a panic of `todo!()` never matches an error cm6 threw; the report file with the lines the docstring of `tools/impl_check.py` gives.
- *The control run* and *the trace*, as `plan.md` "The replayer" says, in the files the docstring gives.
- *The five chunks declared and empty*: one module per chunk (`replay/text.rs`, `replay/change.rs`, `replay/rangeset.rs`, `replay/facet.rs`, `replay/state.rs`) that registers no op yet, and the driver that runs every fixture file through its chunk's registry. A fixture whose program names an op that is not registered yet is `pending`, with the op as its place. A later unit then changes only its chunk's module: a change to a file of the core after a unit's code exists must be listed and read by the consultant.
- The cases of `tools/cm6/lang-cases.jsonl` run as the chunk `lang`, at every run.

**Why each matters.** The report is read by `tools/impl_check.py`, which derives every number the plan and the consultant use (per chunk, per behavior, per decision row); a line that says `equal` for a fixture not compared whole is a false proof. The trace is what `tools/trace_diff.py` compares with cm6's run to say whether a failing fixture is the replayer's fault or the crate's; a trace that differs from cm6's in form sends every later failure to the wrong worker. The control run is the only check that the comparison sees every leaf.

**Check, run by you before you commit:** `python3 tools/impl_check.py ferrum-state core`. It requires: every test of the target passing; a test of the conversion functions; the 48 language cases `equal`; the 28 ops of the language registered under the chunk `lang`; the control run leaving no case passing; the trace of each case equal to what `tools/cm6/replay.ts --trace` gives (it runs both); no `ferrum_state` in the language module. Put its whole output in your report. You never script a check of your own; a failure you believe is the tool's is reported with its output.

**Budget.** 250,000 tokens. If you pass 375,000, stop and report where you are.

**Commit** with explicit paths, on the current branch, without pushing: `git add crates/ferrum-state/tests` then `git commit -m 'test(ferrum-state): the replayer core' -- crates/ferrum-state/tests`.

**Report:** the output of the check; counts (ops, cases, tests); the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U1 checks: the unit `text`

**What it is for.** The checks of the first unit (cm6's `text.ts`, `char.ts` with `@marijn/find-cluster-break`, `column.ts`, `charcategory.ts`: 39 items, 153 behaviors), written before any code of the unit exists and never edited by whoever writes that code. They are the only thing that says whether Ferrum's `Text` does what cm6's does: an op that converts a position through the wrong text, or compares less than the fixture holds, is a false proof for 1,662 fixtures. This unit is the pilot: your token count, your questions and what this card lacked set the plan of the three units after it.

**Read:** the replayer's core as step R committed it (`crates/ferrum-state/tests/replay.rs`, `crates/ferrum-state/tests/replay/`), which you extend and do not change outside `replay/text.rs` (or `replay/text/`); `docs/parity/ferrum-state/oracle/cm6/text/interp.ts` whole (the header of each op is its definition, its code the reference); the rows of chunk `text` in `docs/parity/ferrum-state/raw/fixture-ops.jsonl` (97 ops with their kinds, the ops of the language among them), `docs/parity/ferrum-state/raw/positions.jsonl` (45 rows) and `docs/parity/ferrum-state/raw/replay.jsonl` (13 rows); `docs/parity/ferrum-state/raw/decisions.jsonl` (the rows of this unit's items: `state.cm6.166.d1`, `.167.d1`, `.212.d1`, `.216.d1`, `.225.d1`, `.229.d1`, `.236.d1`, `.239.d1`, and any row whose `fixtures` list a fixture of chunk `text`); `docs/parity/ferrum-state/design.md` whole; `docs/parity/ferrum-state/plan.md` "The replayer", "Positions" (all ten rules bind; rule 9, the `skip` of a text iterator is a distance, and rule 10, the four cm6 messages that hold positions, are this unit's) and "Ported tests and written tests"; the rows of `docs/parity/ferrum-state/raw/tests.jsonl` whose `file` is `mirrors/cm6/state/test/test-text.ts` (29) or `mirrors/cm6/state/test/test-charcategory.ts` (3), with those two files; `.claude/rules/rust-crates.md` "Tests"; `docs/parity/ferrum-state/implementation.md` "Implicit throws" (which panic with Ferrum's message); the crate's public signatures from `cargo doc` or the skeleton commit your assignment names.

**Write**, under `crates/ferrum-state/tests/` only:
- *The ops of chunk `text`* in `replay/text.rs` (or `replay/text/`): every op of the chunk in `raw/fixture-ops.jsonl` that the language does not already hold, registered with its kinds, bound to Ferrum's public API (or to `__test` where its row of `raw/replay.jsonl` says `test`), with each position converted as its row of `raw/positions.jsonl` and the rules of `plan.md` "Positions" say, and with what `raw/replay.jsonl` and `design.md` "The fixture replayer" ("No counterpart") leave out written to the report with its reason. What the decisions of Q75 to Q78 fix for this chunk (`docs/parity/ferrum-state/design.md` "The fixture replayer", "No counterpart" and "Identity", read whole as they now stand): the three ops `raw/replay.jsonl` gives `none` (`charCategory.keys`, `ownKeys`, `text.childrenFrozen`) are written like any other, evaluate their arguments as `interp.ts` does and return no counterpart with the reason `op` (the core fails the fixture otherwise); F0642 and F0643 are left out by type (a lone surrogate cannot be a `&str`), not by a decision row; F0887 and F1067 are listed by `state.cm6.229.d1` and are run; an iterator whose skip ended inside a character (rule 9 of "Positions") is marked no counterpart from then on, through the means the core gives; a Ferrum value against a reference the program built is no counterpart with the reason `identity`. The chunk's own harness ops (10) get literal tests (`.claude/rules/rust-crates.md` Tests 4).
- *The ported tests*: `tests/cm6_text.rs` (29 cases) and `tests/cm6_charcategory.rs` (3), each case `fn test_cm6_<stem>_<nn>_<slug>` as the docstring of `tools/impl_check.py` spells it, the same scenario, values and assertions as cm6, cm6's helpers mirrored and tested. A position literal on text that is not ASCII is computed from the text beside the assertion. A literal that differs from cm6's carries `// literal <value>: <cause>`, the cause starting with a decision id. `state.cm6.236.d1` says how test-text#13 is ported.
- *The written tests* in `tests/written_text.rs`, each with `// covers:` where a behavior id exists: what `plan.md` "Ported tests and written tests" lists that falls in this unit (the deviation rows of this unit that say a written test covers them; the implicit throws of this unit's files that panic with Ferrum's message; a position that is not on a `char` boundary panics, in each function of the unit that takes one; `Text::is_char_boundary`; the unit's public value types are `Send + Sync`; `from_json` readers of the unit return `Err` with cm6's message). A behavior of the unit that the report shows with no fixture compared whole or in part needs its written test too, unless a row of class `form` names it: the report can show that only once code exists, so list in your report the behaviors you expect to end so, with the reason.

**Why each matters.** `tools/impl_check.py` reads the registry lines of the report against `raw/fixture-ops.jsonl`, the test names against `raw/tests.jsonl`, and the literals of each ported case against cm6's: a missing op, a misnamed case or an uncaused literal stops the merge. A check that passes against the skeleton checks nothing, so every test must fail there (or carry `// passes against the skeleton: <reason>`), and no fixture of the chunk may be `equal`. The implementer cannot edit what you write: an op that is wrong costs a round of "a check that is wrong", in which you are resumed with the fixture id and the output of `tools/trace_diff.py`.

**A case the rows and rules do not settle** (a position whose text no row gives, an op whose `interp.ts` code reads the key order of an unordered object, a signature that cannot express what a fixture or a cm6 test passes) is a question in your report, never a guess. A way for Ferrum to do better than cm6 is a question too, and you write what cm6 does.

**Check, run by you before you commit:** `python3 tools/impl_check.py ferrum-state checks text`, until it ends with "checks passed". Put its whole output in your report. You never script a check of your own.

**Budget.** 500,000 tokens. If you pass 750,000, stop and report where you are.

**Commit** with explicit paths, on the current branch, without pushing: `git add crates/ferrum-state/tests` then `git commit -m 'test(ferrum-state): the checks of unit text' -- crates/ferrum-state/tests`.

**Report:** the output of the check; counts (ops registered, ported cases, written tests, literal tests of harness ops); every `// passes against the skeleton:` and every `// literal` cause by decision id; the questions; anything the tool reported that you had to fix before the commit; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U2 checks: the unit `change`

**What it is for.** The checks of the second unit (cm6's `change.ts` and `selection.ts`: 62 items, 183 behaviors), written before any code of the unit exists and never edited by whoever writes that code. 1,255 fixtures of chunk `change`, the 44 cases of `test-change.ts` and `test-selection.ts`, and the written tests are the only thing that says whether Ferrum's change sets and selections do what cm6's do. Positions are this chunk's main risk: `raw/positions.jsonl` has 171 rows for its 39 ops, and the four messages of "Positions" rule 10 are all `change.ts`'s or `text.ts`'s. Unlike U1, no model of the unit is written here (below), so an error in an op shows only when the code exists, as a round of "a check that is wrong" in which you are resumed: the more exactly each op follows its `interp.ts` header and its rows now, the fewer rounds.

**Read:**
- the replayer as it stands (`crates/ferrum-state/tests/replay.rs`, `crates/ferrum-state/tests/replay/`): the core, `rules.rs` (how an op is registered, a call reported as not made, a value marked no counterpart from then on with `Program::mark`, a list or JSON value marked as returned by Ferrum with `Program::returned_by_ferrum`), and the module of chunk `text` as the example of a chunk's ops; you change only your chunk's module (`replay/change.rs` or `replay/change/`) and the ops of chunk `text` named under "Write";
- `docs/parity/ferrum-state/oracle/cm6/change/interp.ts` whole (the header of each op is its definition, its code the reference);
- the rows of chunk `change` in `docs/parity/ferrum-state/raw/fixture-ops.jsonl` (39 ops with their kinds), `docs/parity/ferrum-state/raw/positions.jsonl` (171 rows) and `docs/parity/ferrum-state/raw/replay.jsonl` (29 rows: 22 `part`, 3 `identity`, 3 `run`, 1 `test`);
- `docs/parity/ferrum-state/raw/decisions.jsonl`: the rows of this unit's items (`state.cm6.073.d1`, `.073.d2`, `.074.d1`, `.076.d1`, `.087.d1`, `.135.d1`, `.140.d1`, `.156.d1`, `.156.d2`, `.160.d1`) and any row whose `fixtures` list a fixture of chunk `change`;
- `docs/parity/ferrum-state/design.md` whole: section 5 holds "Panics of Ferrum's own" (the messages a written test compares whole) and how a test checks a panic; section 10 "No counterpart" and "Identity" bind every op;
- `docs/parity/ferrum-state/plan.md` "The replayer", "Positions" (all ten rules; rule 5, filler, rule 6, several specs of one `update`, and rule 10, the messages, are this unit's) and "Ported tests and written tests";
- cm6's source for the unit, `mirrors/cm6/state/src/change.ts` and `selection.ts`: an op of `interp.ts` calls it, and what a position or a result of it is is read there when a row says less;
- the fields of `docs/parity/ferrum-state/raw/behaviors.jsonl` (`id`, `item_id`, `text`, `cm6`, `fixtures`, `golden_note`), for the behaviors a written test covers;
- the rows of `docs/parity/ferrum-state/raw/tests.jsonl` whose `file` is `mirrors/cm6/state/test/test-change.ts` (40) or `mirrors/cm6/state/test/test-selection.ts` (4), with those two files;
- `.claude/rules/rust-crates.md` "Tests";
- `docs/parity/ferrum-state/implementation.md` "Implicit throws": the rows of `change.ts` and `selection.ts` (`selection.ts:192` panics with Ferrum's message);
- the public signatures of every module your ops bind, `change`, `selection` and `text` and also `state` where an op of the chunk builds a state, from `cargo doc -p ferrum-state --features __test --document-hidden-items` (never a `src/` file: `text.rs` holds code);
- the docstring of `tools/impl_check.py`, which says how the tool counts literals of ported cases and runs the control run;
- `tools/cm6/replay.ts` `traceOne` and `tools/cm6/oracle-lib.ts` `encode`: the trace line your ops print, and how a cm6 value is written.

**Write**, under `crates/ferrum-state/tests/` only:
- *The ops of chunk `change`* in `replay/change.rs` (or `replay/change/`): every op of the chunk in `raw/fixture-ops.jsonl`, those that bind the API of a later unit included (their fixtures stay `pending` at that unit's `todo!()`), registered with its kinds, bound to Ferrum's public API (or to `__test` where its row of `raw/replay.jsonl` says `test`), each position converted as its row of `raw/positions.jsonl` and the rules of "Positions" say, and what `raw/replay.jsonl` and `design.md` section 10 leave out written to the report with its reason. A list or JSON value that cm6's call returned is marked as returned by Ferrum (`Program::returned_by_ferrum`, deep); an array the op's own `interp.ts` code builds stays the program's. A fixture whose output is equal but in which no position is compared is `none` (the core does it). A value of Ferrum that a call not made would have changed (a builder, a cursor) is marked no counterpart from then on.
- *The ops of chunk `text` that bind this unit* (`changes.desc`, `changes.inserted`, `changes.invert`, `changes.iterChangesTexts`, `changes.of`, `desc.iterChangedRangesArg`, in `crates/ferrum-state/tests/replay/text/changes.rs`), read again against this unit's rules and rows: where your chunk makes the same Ferrum call, both go through one function. List every file of chunk `text` you change in your report: the orchestrator writes it in `implementation.md` "Changes to checks after their code".
- *The ported tests*: `tests/cm6_change.rs` (40 cases) and `tests/cm6_selection.rs` (4), each case `fn test_cm6_<stem>_<nn>_<slug>` as the docstring of `tools/impl_check.py` spells it, the same scenario, values and assertions as cm6, cm6's helpers mirrored and tested. A position literal on text that is not ASCII is computed from the text beside the assertion. A literal that differs from cm6's carries `// literal <value>: <cause>`, the cause starting with a decision id.
- *The written tests* in `tests/written_change.rs`, each with `// covers:` where a behavior id exists: the deviation rows of this unit that say a written test covers it (`state.cm6.073.d2`, `state.cm6.156.d1`); the implicit throw of this unit that panics with Ferrum's message (`selection.ts:192`, `EditorSelection::replace_range`, its message whole from `design.md` section 5); a position not on a `char` boundary panics, with the message of section 5 compared whole, in each function of the unit that takes a position of a text it holds; the unit's public value types are `Send + Sync`; the `from_json` readers of the unit (`ChangeSet`, `ChangeDesc`, `SelectionRange`, `EditorSelection`) return `Err` with cm6's message (D13), one test per message of `raw/throws.jsonl` at `change.ts:173`, `:359`, `:366`, `selection.ts:104`, `:177`. A behavior of the unit that the report shows with no fixture compared is covered as "Ported tests and written tests" says (the tool sorts the three cases from the report; a written test of the panic or result Ferrum gives there carries its id); `tools/impl_check.py code change` shows them once code exists, so list in your report those you expect, with the reason.

**No model of the unit.** `plan.md` "Ported tests and written tests" allows a model only where it drops the structure and keeps the values; in `change.ts` and `selection.ts` the values are the algorithm (sections, composition, mapping), so none is written here and no budget counts on one.

**Why each matters.** `tools/impl_check.py` reads the registry lines of the report against `raw/fixture-ops.jsonl`, the test names against `raw/tests.jsonl`, and the literals of each ported case against cm6's: a missing op, a misnamed case or an uncaused literal stops the merge. A check that passes against the skeleton checks nothing: every test of the unit must fail while its code is `todo!()` (or carry `// passes against the skeleton: <reason>`), and no fixture of the chunk may be `equal`. The implementer cannot edit what you write.

**A case the rows and rules do not settle** (a position whose text no row gives, two position arguments of a message on texts that convert differently, an op whose `interp.ts` code reads the key order of an unordered object, a signature that cannot express what a fixture or a cm6 test passes) is a question in your report, never a guess. A way for Ferrum to do better than cm6 is a question too, and you write what cm6 does.

**Check, run by you before you commit:** `cargo fmt --all` (`rustfmt.toml`), then `python3 tools/impl_check.py ferrum-state checks change`, until it ends with "checks passed". Put its whole output in your report. You never script a check of your own.

**Budget.** 400,000 tokens. If you pass 600,000, stop and report where you are.

**Commit** with explicit paths, on the current branch, without pushing: `git add crates/ferrum-state/tests` then `git commit -m 'test(ferrum-state): the checks of unit change' -- crates/ferrum-state/tests`.

**Report:** the output of the check; counts (ops registered, ported cases, written tests); every `// passes against the skeleton:` and every `// literal` cause by decision id; the files of chunk `text` you changed and why; the questions; anything the tool reported that you had to fix before the commit; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U2 checks, after Q86 to Q91

The checks of 4dbc4d8 changed as the consultant decided Q86 to Q91 (`docs/decisions/ferrum-state.md`, "Q86 to Q91", its list "What it requires, before the code step of U2"). That list is the work, items 1 to 8; read the decision entry whole, and `docs/parity/ferrum-state/design.md` §3, §5 (the message of Q90) and §10 ("No counterpart", "Key order", "Engine errors") as they now stand, with the new rows of `raw/replay.jsonl` (`mapmode.values`, the parts of `desc.composeDesc`, `desc.mapDesc`, `set.mapDesc`, `range.toJSON`, `sel.toJSON`) and `state.cm6.161.d1` of `raw/decisions.jsonl`, and D12 in `.claude/rules/decisions.md`.

**Write:** only under `crates/ferrum-state/tests/`: the core (`driver.rs`, `lang/`, with literal tests in `rules.rs`), chunk `change`'s module, `change_spec` of chunk `text` (`replay/text/changes.rs`), and `written_change.rs`. List in the report every file you change that is not of chunk `change` or `written_change.rs`: the orchestrator writes them in `implementation.md` "Changes to checks after their code".

**Check:** `cargo fmt --all`, then `python3 tools/impl_check.py ferrum-state core` and `python3 tools/impl_check.py ferrum-state checks change`, until both pass.

**Budget.** What is left of step U2 checks: it stops at 600,000 tokens in all, and 456,269 are spent. If you pass 600,000, stop and report where you are.

**Commit** with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): the checks of unit change after Q86 to Q91' -- crates/ferrum-state/tests`.

**Report:** the output of both checks; the files changed outside chunk `change` and why; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U2 checks, a round of "A check that is wrong" and Q92

`python3 tools/impl_check.py ferrum-state code change --since ea896a1` at the code of unit `change` (c8cf9f8) fails on two checks, both yours to fix (`docs/parity/ferrum-state/plan.md` "A check that is wrong"; `docs/decisions/ferrum-state.md`, "Q92 and Q93", "What it requires", item 1):

1. `helper_comp_over_under_and_map_compare` (`crates/ferrum-state/tests/cm6_change.rs:219`) fails against any implementation: `comp(&["2 0:1", "3"])` composes nothing (one spec), so it compares `"2 0:1"` with `"3"`; cm6's `comp` (`mirrors/cm6/state/test/test-change.ts:34-37`) returns the description itself on one spec, as the helper's fold does. Output: `assertion left == right failed, left: "2 0:1", right: "3"` at `cm6_change.rs:43`. The implementer's reasoning: `docs/parity/ferrum-state/implementation.md` "Checks believed wrong", unit change. The helper test is to check what cm6's helper does.
2. `state.EditorSelection.asSingle.B2` is named by no check. Add to `crates/ferrum-state/tests/written_change.rs` one written test with `// covers: state.EditorSelection.asSingle.B2` that runs the inputs of F0584 and F0583: `EditorSelection::create` with cursors at 1 and 4 and main index 7 panics with `Main index 7 is beyond the 2 ranges of the selection`; `EditorSelection::from_json` of `{"ranges": [{"anchor": 0, "head": 0}, {"anchor": 1, "head": 1}], "main": -1}` is `Err(Error::InvalidEditorSelectionJson)` (rows `state.cm6.073.d1`, `state.cm6.160.d1`; `plan.md` "Ported tests and written tests").

You do not read `crates/ferrum-state/src/`: the signatures from `cargo doc` as before.

**Check:** `cargo fmt --all`, then `python3 tools/impl_check.py ferrum-state checks change` (it now also fails on a behavior whose every fixture a decision row lists and that nothing names) and `python3 tools/impl_check.py ferrum-state code change --since ea896a1`; the second must pass but for its check that the tests are unchanged since ea896a1, which reports your two files until the orchestrator lists them.

**Budget.** 60,000 tokens (a round, counted apart from the unit's steps). If you pass 90,000, stop and report where you are.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): the checks of unit change, a wrong helper test and Q92' -- crates/ferrum-state/tests`.

**Report:** the output of both checks; what you changed in each file and the rule each change restores; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U3 checks: the unit `rangeset`

**What it is for.** The checks of the third unit (cm6's `rangeset.ts`: 47 items, 169 behaviors), written before any code of the unit exists and never edited by whoever writes that code. 394 fixtures of chunk `rangeset`, the 47 cases of `test-rangeset.ts` and the written tests are the only thing that says whether Ferrum's range sets do what cm6's do. This chunk's main risks are its layout and its callbacks: 15 of its ops observe cm6's internals (chunks, layers, `maxPoint`), which `raw/replay.jsonl` sends through `__test` where it can (13 rows `test`), and 6 observe how cm6 calls a function the input supplies (`compare`, `set.between`, `set.update`, `spans`, `eqlog.*`). As at U2, no model of the unit is written (below), so an error in an op shows only when the code exists, as a round of "A check that is wrong" in which you are resumed.

**Read:**
- the replayer as it stands (`crates/ferrum-state/tests/replay.rs`, `crates/ferrum-state/tests/replay/`): the core (`driver.rs`, `lang/`, `rules.rs`: how an op is registered, a call reported as not made, a value marked no counterpart from then on with `Program::mark`, a list or JSON value marked as returned by Ferrum with `Program::returned_by_ferrum`, a member that may be absent, an engine error), and the modules of chunks `text` and `change` as examples of a chunk's ops; you change only your chunk's module (`replay/rangeset.rs` or `replay/rangeset/`), except as "Write" says;
- `docs/parity/ferrum-state/oracle/cm6/rangeset/interp.ts` whole (the header of each op is its definition, its code the reference);
- the rows of chunk `rangeset` in `docs/parity/ferrum-state/raw/fixture-ops.jsonl` (66 rows, 13 of them ops of the language the core already registers), `docs/parity/ferrum-state/raw/positions.jsonl` (68 rows) and `docs/parity/ferrum-state/raw/replay.jsonl` (26 rows: 13 `test`, 5 `run`, 3 `identity`, 3 `part`, 1 `none`, 1 `skip`);
- `docs/parity/ferrum-state/raw/decisions.jsonl`: the rows of this unit's items (`state.cm6.183.d1`, `.184.d1`, `.184.d2`, `.186.d1`, `.187.d1`, `.188.d1`, `.189.d1`, `.190.d1`, `.201.d1`) and any row whose `fixtures` list a fixture of chunk `rangeset`;
- `docs/parity/ferrum-state/design.md` whole: section 2 (positions, and `C.Far`: an ended cursor reports 1e9, `state.cm6.187.d1`), section 5 (how a test checks a panic, "Panics of Ferrum's own"), section 10 ("No counterpart", "Key order", "Engine errors", "Identity") bind every op;
- `docs/parity/ferrum-state/plan.md` "The replayer", "Positions" (all ten rules; rule 5, filler, where the input holds no text) and "Ported tests and written tests";
- cm6's source for the unit, `mirrors/cm6/state/src/rangeset.ts`: an op of `interp.ts` calls it, and what a position or a result of it is is read there when a row says less;
- the fields of `docs/parity/ferrum-state/raw/behaviors.jsonl` (`id`, `item_id`, `text`, `cm6`, `fixtures`, `golden_note`), for the behaviors a written test covers;
- the rows of `docs/parity/ferrum-state/raw/tests.jsonl` whose `file` is `mirrors/cm6/state/test/test-rangeset.ts` (47), with that file;
- `.claude/rules/rust-crates.md` "Tests";
- `docs/parity/ferrum-state/implementation.md` "Implicit throws": the rows of `rangeset.ts` (one excluded by type, two that do not compile);
- the public signatures of every module your ops bind, `rangeset` and `change` (the chunk's `changes.*` ops), from `cargo doc -p ferrum-state --features __test` with `RUSTC_BOOTSTRAP=1 RUSTDOCFLAGS="-Z unstable-options --document-hidden-items"` (never a `src/` file: `text.rs`, `change.rs` and `selection.rs` hold code);
- the docstring of `tools/impl_check.py`, which says how the tool counts literals of ported cases, which behaviors `checks` foresees with no compared fixture, and how the control run runs.

**Write**, under `crates/ferrum-state/tests/` only:
- *The ops of chunk `rangeset`* in `replay/rangeset.rs` (or `replay/rangeset/`): every op of the chunk in `raw/fixture-ops.jsonl` that the language does not already hold, registered with its kinds, bound to Ferrum's public API (or to `__test` where its row of `raw/replay.jsonl` says `test`), each position converted as its row of `raw/positions.jsonl` and the rules of "Positions" say, and what `raw/replay.jsonl` and `design.md` section 10 leave out written to the report with its reason. A list or JSON value that cm6's call returned is marked as returned by Ferrum (deep); an array the op's own `interp.ts` code builds stays the program's. A fixture whose output is equal but in which no position is compared is `none` (the core does it). A value of Ferrum that a call not made would have changed (a builder, a cursor) is marked no counterpart from then on. The chunk's `changes.*` ops (`changes.of`, `changes.empty`, `changes.newLength`, `changes.touchesRange`) make calls chunk `change` already makes: where the call is the same, they go through its function (`crate::replay::change::shared`), so that one call has one conversion; a change you need in that module is listed in your report, and the orchestrator writes it in `implementation.md` "Changes to checks after their code". A `null` that cm6's code treats exactly as absent is the absent value, with cm6's line cited (D12, as amended by Q91).
- *The ported tests*: `tests/cm6_rangeset.rs` (47 cases), each case `fn test_cm6_<stem>_<nn>_<slug>` as the docstring of `tools/impl_check.py` spells it, the same scenario, values and assertions as cm6, cm6's helpers mirrored and tested. A literal that differs from cm6's carries `// literal <value>: <cause>`, the cause starting with a decision id.
- *The written tests* in `tests/written_rangeset.rs`, each with `// covers:` where a behavior id exists: the unit's public value types are `Send + Sync`; each behavior `checks rangeset` foresees with no compared fixture (its every fixture listed by a decision row) and that no ported case names, which the consultant listed for this chunk as `state.RangeSetBuilder.constructor.B1`, `.finish.B2` and `state.RangeValue.B3` (`.finish.B1` is named by its cm6 case): a written test of what Ferrum does with those inputs. `state.RangeSetBuilder.add.B7` (use after `finish`) cannot be written, since that use does not compile (`state.cm6.201.d1`): it is a question in your report, with the tool's output. A behavior of the unit that the report shows with no fixture compared once code exists is covered as "Ported tests and written tests" says; list in your report those you expect, with the reason.

**No model of the unit.** `plan.md` "Ported tests and written tests": in `rangeset.ts` the values are the algorithm (the layers and chunks of a set), so none is written here and no budget counts on one.

**Why each matters.** `tools/impl_check.py` reads the registry lines of the report against `raw/fixture-ops.jsonl`, the test names against `raw/tests.jsonl`, and the literals of each ported case against cm6's: a missing op, a misnamed case or an uncaused literal stops the merge. A check that passes against the skeleton checks nothing: every test of the unit must fail while its code is `todo!()` (or carry `// passes against the skeleton: <reason>`), and no fixture of the chunk may be `equal`. The implementer cannot edit what you write.

**A case the rows and rules do not settle** (a position whose text no row gives, an op whose `interp.ts` code reads the key order of an unordered object, a callback whose calls Ferrum's signature cannot express, a signature that cannot express what a fixture or a cm6 test passes) is a question in your report, never a guess. A way for Ferrum to do better than cm6 is a question too, and you write what cm6 does.

**Check, run by you before you commit:** `cargo fmt --all` (`rustfmt.toml`), then `python3 tools/impl_check.py ferrum-state checks rangeset`, until it ends with "checks passed". Put its whole output in your report. You never script a check of your own.

**Budget.** 450,000 tokens. If you pass 675,000, stop and report where you are.

**Commit** with explicit paths, on the current branch, without pushing: `git add crates/ferrum-state/tests` then `git commit -m 'test(ferrum-state): the checks of unit rangeset' -- crates/ferrum-state/tests`.

**Report:** the output of the check; counts (ops registered, ported cases, written tests); every `// passes against the skeleton:` and every `// literal` cause by decision id; the files outside chunk `rangeset` you changed and why; the questions; anything the tool reported that you had to fix before the commit; then the two lines of `CLAUDE.md` "Reporting from a card".


## Step U3 checks, a round of "A check that is wrong" after Q96 to Q99

The checks of fad6dce change as the consultant decided Q96 to Q99 (`docs/decisions/ferrum-state.md`, "Q96 to Q99"; read the entry whole). The orchestrator has already changed the skeleton: `RangeCursor::rank` returns `Option<usize>` (`design.md` §2), so the replayer does not compile until item 2 is done. The work:

1. **`value.eq` has no counterpart**, reason `op` (`raw/replay.jsonl`, op `value.eq`, `how` `none`; row `state.cm6.171.d1`): F0003 becomes `none`, not `equal`. The literal test of the value log in `crates/ferrum-state/tests/replay/rangeset/harness.rs` (its case at line 77) must still drive the log through an op that runs.
2. **A cursor's rank** (Q97): every op that writes a cursor's `rank` writes `None` as -1, cm6's value for a cursor over sets none of which holds a range (`rangeset.ts:712`); every other value is written as Ferrum gives it. The 5 fixtures F0097, F0161, F0164, F7008, F7009 stay compared.
3. **`maxPoint` and `minPointSize`** convert by rule 11 of `docs/parity/ferrum-state/plan.md` "Positions" (Q99): a value that is the byte length of no point range of its scope is written as Ferrum gave it and is a `mismatch`; a scope that gives no single answer, and a `minPointSize` whose point ranges differ in length between the units, are no counterpart, reason `char`.
4. **Q98**: `state.RangeSetBuilder.add.B7` is now named by `state.cm6.201.d1` (form); nothing to write for it.

The test-writer's other choices in the report of fad6dce (an ended cursor's `from` and `to` unconverted, `eq`'s `to` 999,999,999, the `filter` defaults, `between`'s `undefined` as `true`, `set.nextLayer` giving the set itself) are endorsed by the entry and stay.

You do not read `crates/ferrum-state/src/`: the signatures from `cargo doc` as before.

**Check:** `cargo fmt --all`, then `python3 tools/impl_check.py ferrum-state skeleton` and `python3 tools/impl_check.py ferrum-state checks rangeset`, until both pass; no fixture of chunk `rangeset` may be `equal` or `mismatch`.

**Budget.** 60,000 tokens (a round, counted apart from the unit's steps). If you pass 90,000, stop and report where you are.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): the checks of unit rangeset after Q96 to Q99' -- crates/ferrum-state/tests`.

**Report:** the output of both checks; what you changed in each file and the decision each change follows; any file outside chunk `rangeset` you changed; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U3 checks, a round after Q100 to Q104

The consultant decided Q100 to Q104 on the code of unit `rangeset` (`docs/decisions/ferrum-state.md`, "Q100 to Q104", its list "What it requires", item 2; read the entry whole), and the implementer has made `__test::Chunk::from` and `to` return `&[isize]` (Q100, `design.md` §2), so the `replay` target does not compile until item 1 is done. The work, under `crates/ferrum-state/tests/` only:

1. **Signed offsets** (Q100): the replayer reads `__test::Chunk::from` and `to` as `&[isize]`: `chunk_ranges` in `replay/rangeset/values.rs`, `dump` in `replay/rangeset/sets.rs`, and every other reader.
2. **`maxPoint`** (Q101): rule 11 of `docs/parity/ferrum-state/plan.md` "Positions" as it now stands: when the chunk or layer has no point range of the byte length Ferrum gives, the scope widens to every point range of the set; a value that matches no point range of the set stays a `mismatch`.
3. **`compare`** (Q104): rule 12 of `plan.md` "Positions": a set built by `set.of` and given as a new set is built through the document `changes` produces (`RangeSet::of` on the same ranges, positions converted); a set bound to another document that converts differently is no counterpart, reason `char`. Add a literal test of rule 12 to the chunk's harness tests.
4. **Nothing to write** for Q102 (`state.cm6.188.d2` lists F5046; the core marks it `none`) and Q103 (`state.cm6.211.d1`, class `form`).

You do not read `crates/ferrum-state/src/`: the signatures from `cargo doc` as before.

**Check:** `cargo fmt --all`, then `python3 tools/impl_check.py ferrum-state code rangeset --since 126dad7`, until it passes whole but for its check that the tests are unchanged since 126dad7, which reports your files until the orchestrator lists them in `implementation.md` "Changes to checks after their code". Expected: F0087, F0088 and F0235 compared; F5017 and F6040 to F6046 `equal`; F5046 `none` under `state.cm6.188.d2`; `state.SpanIterator.point.B2` accepted under `state.cm6.211.d1`; `state.RangeValue.range.B2`, `state.RangeSetBuilder.B2` and `state.RangeSetBuilder.add.B6` named by a check that runs. A fixture that ends otherwise: trace it (`FERRUM_REPLAY_CHUNKS=rangeset FERRUM_REPLAY_TRACE=rangeset:<id> cargo test -p ferrum-state --test replay`, then `python3 tools/trace_diff.py ferrum-state rangeset <id> target/replay/ferrum-state/trace/rangeset-<id>.jsonl`) and bring it as a question with the trace.

**Budget.** 80,000 tokens (a round, counted apart). If you pass 120,000, stop and report where you are.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): the checks of unit rangeset after Q100 to Q104' -- crates/ferrum-state/tests`.

**Report:** the output of the check, whole; each file you changed with the rule each change restores (`design.md` §2; `plan.md` "Positions" rules 11 and 12), for the orchestrator's list; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U4a checks: the unit `state`, chunk `facet`

**What it is for.** The first half of the checks of the fourth unit, `state` (cm6's `facet.ts`, `config.ts`, `extension.ts`, `transaction.ts` and `state.ts`: 113 items, 447 behaviors; `docs/parity/ferrum-state/plan.md` "Units"), written before any code of the unit exists and never edited by whoever writes that code. This step holds chunk `facet` (527 fixtures) and `test-facet.ts` (22 cases); chunk `state`, `test-state.ts`, the unit's written tests and the ops of chunk `text` that bind this unit are U4b's, in another context after yours. The chunk's fixtures build states, read facets and fields, and apply transactions, so its ops bind modules `facet`, `state` and `transaction` together. Its main risks are what cm6 shows of its own objects: of the chunk's 46 ops in `raw/fixture-ops.jsonl`, 15 observe internals, identity or callbacks (`compartment.effectValue`, `compartment.reconfigureType`, `counter`, `extension`, `extension.shape`, `field.shadowExtension`, `isArray`, `isFieldInstance`, `prec.level`, `same`, `scenario`, `secondCopy.*`, `state.facetDuck`), and `raw/replay.jsonl` gives 17 of them a row (6 `none`, 4 `skip`, 3 `identity`, 3 `run`, 1 `part`). An error in an op shows only when the code exists, as a round of "A check that is wrong" in which you are resumed.

**Read:**
- the replayer as it stands (`crates/ferrum-state/tests/replay.rs`, `crates/ferrum-state/tests/replay/`): the core (`driver.rs`, `lang/`, `rules.rs`: how an op is registered, a call reported as not made, a value marked no counterpart from then on with `Program::mark`, a list or JSON value marked as returned by Ferrum with `Program::returned_by_ferrum`, a member that may be absent, an engine error, a listed fixture), and the modules of chunks `change` and `rangeset` as examples of a chunk's ops; you change only `replay/facet.rs` (or `replay/facet/`), except as "Write" says;
- `docs/parity/ferrum-state/oracle/cm6/facet/interp.ts` whole (the header of each op is its definition, its code the reference);
- the rows of chunk `facet` in `docs/parity/ferrum-state/raw/fixture-ops.jsonl` (46 rows; those of the language the core already registers), `docs/parity/ferrum-state/raw/positions.jsonl` (17 rows) and `docs/parity/ferrum-state/raw/replay.jsonl` (17 rows);
- `docs/parity/ferrum-state/raw/decisions.jsonl`: the rows of this unit's items (those whose behaviors cite the five files) and the rows whose `fixtures` list a fixture of chunk `facet` (`state.cm6.036.d1`, `state.cm6.059.d1`, `state.cm6.134.d1`);
- `docs/parity/ferrum-state/design.md` whole: section 3 (facets, fields, compartments, extensions, the slots of a state), section 5 (how a test checks a panic, "Panics of Ferrum's own") and section 10 ("No counterpart", "Key order", "Engine errors", "Identity") bind every op;
- `docs/parity/ferrum-state/plan.md` "The replayer", "Positions" (all twelve rules) and "Ported tests and written tests";
- cm6's source for the unit (`mirrors/cm6/state/src/facet.ts`, `config.ts`, `extension.ts`, `transaction.ts`, `state.ts`): an op of `interp.ts` calls it, and what a value or a result of it is is read there when a row says less;
- the fields of `docs/parity/ferrum-state/raw/behaviors.jsonl` (`id`, `item_id`, `text`, `cm6`, `fixtures`, `golden_note`), for the behavior your written test covers;
- the rows of `docs/parity/ferrum-state/raw/tests.jsonl` whose `file` is `mirrors/cm6/state/test/test-facet.ts` (22), with that file;
- `.claude/rules/rust-crates.md` "Tests";
- `docs/parity/ferrum-state/implementation.md` "Implicit throws": the rows of the five files;
- the public signatures of every module your ops bind (`facet`, `state`, `transaction`, and `text`, `change`, `selection` where an op reaches them), from `cargo doc -p ferrum-state --features __test` with `RUSTC_BOOTSTRAP=1 RUSTDOCFLAGS="-Z unstable-options --document-hidden-items"` (never a `src/` file: `text.rs`, `change.rs`, `selection.rs` and `rangeset.rs` hold code);
- the docstring of `tools/impl_check.py`, which says how the tool counts literals of ported cases, which behaviors `checks` foresees with no compared fixture, what `--chunk` checks, and how the control run runs.

**Write**, under `crates/ferrum-state/tests/` only:
- *The ops of chunk `facet`* in `replay/facet.rs` (or `replay/facet/`): every op of the chunk in `raw/fixture-ops.jsonl` that the language does not already hold, registered with its kinds, bound to Ferrum's public API (or to `__test` where its row of `raw/replay.jsonl` says `test`), each position converted as its row of `raw/positions.jsonl` and the rules of "Positions" say, and what `raw/replay.jsonl` and `design.md` section 10 leave out written to the report with its reason. A list or JSON value that cm6's call returned is marked as returned by Ferrum (deep); an array the op's own `interp.ts` code builds stays the program's. A value of Ferrum that a call not made would have changed (a state, a transaction) is marked no counterpart from then on. Where an op of this chunk makes the same call of Ferrum as an op of an earlier chunk, both go through one function, so that one call has one conversion; a change you need in an earlier chunk's module is listed in your report, and the orchestrator writes it in `implementation.md` "Changes to checks after their code". U4b's `test-writer` will write chunk `state` against the same modules: write the functions a state, a transaction or an extension is built and read through so that chunk `state` can call them, and say in the report which they are. A `null` that cm6's code treats exactly as absent is the absent value, with cm6's line cited (D12, as amended by Q91).
- *The ported tests*: `tests/cm6_facet.rs` (22 cases), each case `fn test_cm6_<stem>_<nn>_<slug>` as the docstring of `tools/impl_check.py` spells it, the same scenario, values and assertions as cm6, cm6's helpers mirrored and tested. A literal that differs from cm6's carries `// literal <value>: <cause>`, the cause starting with a decision id.
- *One written test* in `tests/written_state.rs`, the unit's written-test file, which U4b completes: `checks state --chunk facet` foresees `state.Compartment.get.B3` (its every fixture listed by a decision row) and no ported case names it, so a written test of what Ferrum does with those inputs carries `// covers: state.Compartment.get.B3`. Any other behavior the tool's `foreseen` check prints for chunk `facet` gets the same, or a question where no test can be written. The rest of the unit's written tests are U4b's.

**No model of the unit.** `plan.md` "Ported tests and written tests": the slots of a state are the algorithm, so none is written here and no budget counts on one.

**Not yours at this step:** chunk `state` and `replay/state.rs`, `test-state.ts`, `test-charcategory.ts`, the ops `state.*`, `categorizer` and `categorize` of chunk `text`, and the `#![allow(dead_code)]` of `tests/replay.rs` (U4b removes it).

**Why each matters.** `tools/impl_check.py` reads the registry lines of the report against `raw/fixture-ops.jsonl`, the test names against `raw/tests.jsonl`, and the literals of each ported case against cm6's: a missing op, a misnamed case or an uncaused literal stops the merge. A check that passes against the skeleton checks nothing: every test of `cm6_facet.rs` must fail while the unit's code is `todo!()` (or carry `// passes against the skeleton: <reason>`), and no fixture of the chunk may be `equal`. The implementer cannot edit what you write.

**A case the rows and rules do not settle** (a value whose form no row gives, an op whose `interp.ts` code reads the key order of an unordered object, a callback whose calls Ferrum's signature cannot express, a signature that cannot express what a fixture or a cm6 test passes) is a question in your report, never a guess. A way for Ferrum to do better than cm6 is a question too, and you write what cm6 does.

**Check, run by you before you commit:** `cargo fmt --all` (`rustfmt.toml`), then `python3 tools/impl_check.py ferrum-state checks state --chunk facet`, until it ends with "checks passed". Put its whole output in your report. You never script a check of your own.

**Budget.** 280,000 tokens. If you pass 420,000, stop and report where you are.

**Commit** with explicit paths, on the current branch, without pushing: `git add crates/ferrum-state/tests` then `git commit -m 'test(ferrum-state): the checks of unit state, chunk facet' -- crates/ferrum-state/tests`.

**Report:** the output of the check; counts (ops registered, ported cases, written tests); every `// passes against the skeleton:` and every `// literal` cause by decision id; the functions chunk `state` can call; the files outside chunk `facet` you changed and why; the questions; anything the tool reported that you had to fix before the commit; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U4a checks, a round after Q105 to Q110

The consultant decided Q105 to Q110 on the checks of chunk `facet` (`docs/decisions/ferrum-state.md`, "Q105 to Q110", its list "What each later step does", item 1; read the entry whole). The work, under `crates/ferrum-state/tests/replay/facet/` only:

1. **A wrapper is its content** (Q105; `design.md` §3, the `Extension` row): a `{"wrap": N}` object given where an extension is expected becomes its content's `Extension`, with a comment citing `mirrors/cm6/state/src/facet.ts:549-552` (`flatten`). A wrapper whose `extension` is falsy or is the wrapper itself stays excluded, reason `type`.
2. **The merge with no key** (Q107): `combineConfig.entries` and `combineConfig.call` now have rows of `raw/replay.jsonl`, `part`; F0159 is left out with reason `op`, not `type`.
3. **`prec.keys`** (Q108): its row of `raw/replay.jsonl` is `none`; the result is left out with reason `op`.
4. **Values read by a rule of the language** (Q109; `.claude/rules/decisions.md` D12 as now written; `design.md` §10 "No counterpart" case 1, "A value a callback returns"): a `{"returns": r}` compare gives Ferrum the truthiness of `r`; `static` gives its truthiness; `require` gives `true` for `undefined` and the truthiness of anything else. Each conversion cites its cm6 line (`facet.ts:166`, `:180`, `:198`, `:238`, `:250`, `:333`, `:498` for what a compare returns; `facet.ts:74` for `static`; `mirrors/cm6/state/src/state.ts:68-71` for `require`). The comment of `falsy_value` in `scope.rs` cites `facet.ts:109`, not `:118`.
5. **Nothing to write** for Q106 (`raw/decisions.jsonl` `state.cm6.134.d2`, class `form`, lists its eight fixtures; the core handles it) and Q110 (the getters stay excluded by type).

You do not read `crates/ferrum-state/src/`: the signatures from `cargo doc` as before.

**Check:** `cargo fmt --all`, then `python3 tools/impl_check.py ferrum-state checks state --chunk facet`, until it ends with "checks passed". Expected against the skeleton: still no fixture of chunk `facet` `equal` and none `mismatch`; fewer left out by `type`, F0159 and the `prec.keys` leaf of F0119 left out by `op`.

**Budget.** 60,000 tokens (a round, counted apart). If you pass 90,000, stop and report where you are.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): the checks of chunk facet after Q105 to Q110' -- crates/ferrum-state/tests`.

**Report:** the output of the check, whole; each file you changed with the rule each change restores (`design.md` §3; `raw/replay.jsonl`; D12), for the orchestrator's list; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U4b checks: the unit `state`, chunk `state`

**What it is for.** The second half of the checks of the fourth unit, `state` (cm6's `facet.ts`, `config.ts`, `extension.ts`, `transaction.ts` and `state.ts`; `docs/parity/ferrum-state/plan.md` "Units"), written before any code of the unit exists and never edited by whoever writes that code. U4a wrote chunk `facet` and `test-facet.ts` (commits c777c75, 1e80420 and the round 9b78209, after the consultant's decision of Q105 to Q110). This step holds chunk `state` (1,128 fixtures, of which F7300 records a timeout and is not run), `test-state.ts` (27 cases), `test-charcategory.ts` (3 cases, already ported in `tests/cm6_charcategory.rs`: read them again against the unit's API), the unit's written tests, and the ops `state.create`, `state.doc`, `state.toText`, `categorizer` and `categorize` of chunk `text`, read again. `python3 tools/impl_check.py ferrum-state checks state` names 87 ops of chunk `state` to register. An error in an op shows only when the code exists, as a round of "A check that is wrong" in which you are resumed.

**Read:**
- the replayer as it stands (`crates/ferrum-state/tests/replay.rs`, `crates/ferrum-state/tests/replay/`): the core (`driver.rs`, `lang/`, `rules.rs`), the modules of chunks `change` and `rangeset` as examples, and chunk `facet` whole (`replay/facet.rs`, `replay/facet/`), whose functions you build on. U4a's worker wrote them so that chunk `state` calls them: in `replay/facet/scope.rs` the scope (`new_scope`, `Sc`, `Fault`, `F`), calling Ferrum and callbacks (`ferrum`, `settle`, `snapshot`), building (`define`, `build`, `to_ext`, `create_extensions`, `effect`, `tr_spec`, `change_spec`, `selection_spec`) and reading (`read_facet`, `read_one`, `reader`, `state_json`, `state_json_in`, `field_map`, `facet`, `field`, `comp`); in `replay/facet/ops.rs` `create_config`, `from_json`, `state_arg`, `scope`; in `replay/facet/values.rs` the value types (`Pv`, `FacetH`, `FieldH`, `ExtH`, `CompH`, `EffTypeH`, `EffectH`, `TrH`, `ListRead`) and `thrown`. States and change sets are `text::host::State` and `text::host::Set`, as chunk `text` holds them. The getter `{"callVar"}` fails the run in chunk `facet` (`scope.rs`), because it calls a function of chunk `state`: bind it. You write chunk `state` in `replay/state.rs` (or `replay/state/`), and change other chunks' modules only as "Write" says;
- `docs/parity/ferrum-state/oracle/cm6/state/interp.ts` whole (the header of each op is its definition, its code the reference);
- the rows of chunk `state` in `docs/parity/ferrum-state/raw/fixture-ops.jsonl`, `docs/parity/ferrum-state/raw/positions.jsonl` (68 rows) and `docs/parity/ferrum-state/raw/replay.jsonl` (19 rows), and the rows of chunk `text` for the five ops of chunk `text` above;
- `docs/parity/ferrum-state/raw/decisions.jsonl`: the rows of this unit's items (those whose behaviors cite the five files) and the rows whose `fixtures` list a fixture of chunk `state` (`state.cm6.026.d1`, `state.cm6.029.d1`, `state.cm6.032.d2`, `state.cm6.032.d3`, `state.cm6.160.d1`);
- `docs/parity/ferrum-state/design.md` whole: section 3 (facets, fields, compartments, extensions, the slots of a state; the `Extension` row says a wrapper `{extension: e}` is its content's `Extension`, Q105), section 5 (how a test checks a panic), section 10 ("No counterpart", "Key order", "Engine errors" with its sites of `toJSON` and `fromJSON`, `mirrors/cm6/state/src/state.ts:213` and `:229`, "Identity");
- `.claude/rules/decisions.md` D12 as now written (`docs/decisions/foundation.md`, 2026-11-19): a value cm6 treats exactly as absent is `None`, a value cm6 reads only for its truthiness is the `bool` of that test, a parameter's default first, for `undefined` only. The ops of chunk `state` read `require`, and what filters and extenders return, by that rule, as `replay/facet/` already does for compares, `static` and `require`; each conversion cites its cm6 line;
- `docs/parity/ferrum-state/plan.md` "The replayer", "Positions" (all twelve rules) and "Ported tests and written tests";
- cm6's source for the unit (`mirrors/cm6/state/src/facet.ts`, `config.ts`, `extension.ts`, `transaction.ts`, `state.ts`), and `charcategory.ts` for `test-charcategory.ts`;
- the fields of `docs/parity/ferrum-state/raw/behaviors.jsonl` (`id`, `item_id`, `text`, `cm6`, `fixtures`, `golden_note`), for the behaviors your written tests cover;
- the rows of `docs/parity/ferrum-state/raw/tests.jsonl` whose `file` is `mirrors/cm6/state/test/test-state.ts` (27) or `test-charcategory.ts` (3), with those files;
- `.claude/rules/rust-crates.md` "Tests";
- `docs/parity/ferrum-state/implementation.md` "Implicit throws": the rows of the five files;
- the public signatures of every module your ops bind, from `cargo doc -p ferrum-state --features __test` with `RUSTC_BOOTSTRAP=1 RUSTDOCFLAGS="-Z unstable-options --document-hidden-items"` (never a `src/` file);
- the docstring of `tools/impl_check.py`.

**Write**, under `crates/ferrum-state/tests/` only:
- *The ops of chunk `state`* in `replay/state.rs` (or `replay/state/`), as U4a's card said for chunk `facet`: every op the tool names, registered with its kinds, bound to Ferrum's public API (or to `__test` where its row of `raw/replay.jsonl` says `test`), each position converted as its row of `raw/positions.jsonl` and the rules of "Positions" say, and what `raw/replay.jsonl`, the decision rows and `design.md` section 10 leave out written to the report with its reason. A list or JSON value that cm6's call returned is marked as returned by Ferrum (deep); a value of Ferrum that a call not made would have changed is marked no counterpart from then on. Where an op makes the same call of Ferrum as an op of an earlier chunk, both go through one function: build on `replay/facet/` and `replay/change/shared.rs`, not beside them.
- *The five ops of chunk `text` read again*: `state.create`, `state.doc` and `state.toText` (`replay/text/changes.rs`), `categorizer` and `categorize` (`replay/text/strings.rs`) go through the functions of chunk `state` that make the same call, the way the `changes.*` ops of chunk `text` were moved onto chunk `change`'s at U2. The results of chunk `text` must not change beyond what the unit's code will decide: list each file of an earlier chunk you change, and why, for the orchestrator's "Changes to checks after their code".
- *The ported tests*: `tests/cm6_state.rs` (27 cases), each case `fn test_cm6_<stem>_<nn>_<slug>` as the tool's docstring spells it, the same scenario, values and assertions as cm6, cm6's helpers mirrored and tested; read `tests/cm6_charcategory.rs` again and change it only where the unit's API now settles what it could not. A literal that differs from cm6's carries `// literal <value>: <cause>`, the cause starting with a decision id.
- *The unit's written tests*, in `tests/written_state.rs` (U4a's test of `state.Compartment.get.B3` stays):
  - `state.EditorState^fromJSON.B10`: its fixtures F1413 to F1421 are all listed by `state.cm6.160.d1` (`Err` where cm6 accepts a number that is not a non-negative integer), so a test of what Ferrum does with those inputs carries `// covers: state.EditorState^fromJSON.B10`.
  - `state.EditorState^changeFilter.B12`, from `state.cm6.032.d3`: F7300's program (`Text.of(["abcdefghijklmn", ""])` appended to itself 26 times, a change filter returning `[0, 2]`, the update `[{from: 0, to: 1}, {from: 5, insert: "x"}]`) run through `EditorState::update` on a thread with a timeout, so that a regression fails instead of hanging, asserting the two values the row gives (the transaction's changes `[5, [0, "x"], 1006632955]`, the new document's length 1,006,632,961), with `// covers: state.EditorState^changeFilter.B12`. The op `text.append` of chunk `text` is what the program appends with; F7300 itself is not run.
  - any other behavior the tool's `foreseen` check prints for the unit gets the same, or a question where no test can be written; a deviation row of the unit's items whose behavior no ported case or compared fixture reaches is covered as `plan.md` "Ported tests and written tests" says.
- *The core's allowance*: remove `#![allow(dead_code, …)]` from `tests/replay.rs` (line 4); what the core exposes and no chunk uses is then reported by the compiler, and you remove it or use it, never allow it again.

**No model of the unit.** `plan.md` "Ported tests and written tests": the slots of a state are the algorithm, so none is written here and no budget counts on one.

**Why each matters.** As at U4a: `tools/impl_check.py` reads the registry lines of the report against `raw/fixture-ops.jsonl`, the test names against `raw/tests.jsonl`, the literals of each ported case against cm6's, and the `// covers:` of the foreseen behaviors; a check that passes against the skeleton checks nothing, so every test of `cm6_state.rs` and `written_state.rs` must fail while the unit's code is `todo!()` (or carry `// passes against the skeleton: <reason>`), and no fixture of chunks `facet` or `state` may be `equal`. The implementer cannot edit what you write. This is the last checks step of the crate: `checks state` whole must pass.

**A case the rows and rules do not settle** (a value whose form no row gives, an op whose `interp.ts` code reads the key order of an unordered object, a callback whose calls Ferrum's signature cannot express, a signature that cannot express what a fixture or a cm6 test passes) is a question in your report, never a guess. A way for Ferrum to do better than cm6 is a question too, and you write what cm6 does.

**Check, run by you before you commit:** `cargo fmt --all`, then `python3 tools/impl_check.py ferrum-state checks state` (whole, no `--chunk`), until it ends with "checks passed". Put its whole output in your report. You never script a check of your own.

**Budget.** 550,000 tokens. If you pass 825,000, stop and report where you are.

**Commit** with explicit paths, on the current branch, without pushing: `git add crates/ferrum-state/tests` then `git commit -m 'test(ferrum-state): the checks of unit state, chunk state' -- crates/ferrum-state/tests`.

**Report:** the output of the check; counts (ops registered, ported cases, written tests); every `// passes against the skeleton:` and every `// literal` cause by decision id; the files outside chunk `state` you changed and why; the questions; anything the tool reported that you had to fix before the commit; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U4b checks, a round after Q111 to Q115

The consultant decided Q111 to Q115 on the checks of chunk `state` (`docs/decisions/ferrum-state.md`, "Q111 to Q115: what the checks of chunk `state` infer, and the clock", its list "What it requires", item 1; read the entry whole). The work, under `crates/ferrum-state/tests/replay/` only:

1. **A document split by the configuration being built** (Q111; `docs/parity/ferrum-state/plan.md` "Positions" rule 13): in `replay/state/ops.rs` `separator_of`, inputs that disagree, or a value of a form it cannot read, given together with a selection, fail the fixture as the replayer's own failure, naming the op; after `state.create` and `state.fromJSON`, wherever a position was converted through the replayer's split, its lines are compared with the lines of the created document (`Text::to_json`), a difference a mismatch with the message the rule gives. In chunk `facet`, `create`, `scenario` and `state.fromJSON` split with the separator their extensions give (including the name a chunk binds to the builtin facet), with the same failure and the same check.
2. **The documents of a mapping given to a callback** (Q112; rule 14): the pairs (start, produced) are kept per call of Ferrum, never across calls; `update_specs` adds the pairs of each `mergeTransaction` merge as the rule lists them; `mapping_value` uses filler only when the state's document and every text the call inserts are ASCII, and otherwise fails the fixture as the replayer's own failure, naming the op and the two lengths.
3. **The clock** (Q113; `design.md` §10 "Time"; row `state.cm6.105.d1`): `now` is whole milliseconds since the Unix epoch, truncated, read from `SystemTime`; `tr.annotation` gives Ferrum's value as it is (the branch above 1e12 in `tr_annotation` is removed, so F0511 is no longer left out); a literal test of `now` in the chunk's harness tests.
4. **A value carried to another document** (Q114; rule 15): in `RangeV::to_doc`, an undirectional range is rebuilt with `undirectional_range`; after any rebuild every getter is compared with the original's, and for a selection the number of ranges and the main index; a difference fails the fixture as the replayer's own failure.
5. **Nothing to write** for Q115 (row `state.cm6.160.d1`: the written test of `state.EditorState^fromJSON.B10` stands).

You do not read `crates/ferrum-state/src/`: the signatures from `cargo doc` as before.

**Check:** `cargo fmt --all`, then `python3 tools/impl_check.py ferrum-state checks state`, whole, until it ends with "checks passed". Expected against the skeleton: no fixture of chunks `facet` or `state` `equal` and none `mismatch`; F0448 and F0511 `pending`, neither left out.

**Budget.** 60,000 tokens (a round, counted apart). If you pass 90,000, stop and report where you are.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): the checks of chunk state after Q111 to Q115' -- crates/ferrum-state/tests`. This commit is the one the U4 code step takes as `--since`.

**Report:** the output of the check, whole; each file you changed with the rule each change restores (`plan.md` "Positions" rules 13 to 15; `design.md` §10 "Time"), for the orchestrator's list; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U4 code, a round of "A check that is wrong" after Q116 to Q118

The code of unit `state` is written (commit 9ee7049, and the implementer's round after Q116 to Q118). Its check found 87 mismatches, which the consultant sorted (`docs/decisions/ferrum-state.md`, "Q116 to Q118 and the checks the code of unit state found wrong"; read the entry whole: its list "What it requires", item 1, is your work list, each item with the rule it restores). The traces are named in `docs/parity/ferrum-state/implementation.md` "Checks believed wrong", unit state; run any again with `FERRUM_REPLAY_CHUNKS=<chunk> FERRUM_REPLAY_TRACE=<chunk>:<id> cargo test -p ferrum-state --test replay`, then `python3 tools/trace_diff.py ferrum-state <chunk> <id> target/replay/ferrum-state/trace/<chunk>-<id>.jsonl`. Read the rows the decision changed: `raw/decisions.jsonl` `state.cm6.029.d1`, `.036.d1`, `.059.d1`, `.225.d2`, and the new rows of class `form` it names; `raw/replay.jsonl`, the `isInstance` row of chunk `state`; `design.md` §3 (Q118), §5 (the panic of `language_data_at`), §10 ("No counterpart", case 5 and what a callback of a call not made writes; "Identity", "a value read from a state").

The work, under `crates/ferrum-state/tests/` only, as item 1 lists it: the replayer's fixes in chunks `facet` and `state`; the condition of `state.cm6.225.d2` in chunk `text`'s cursor op (`replay/text/cursor.rs`; F6034); the written tests in `tests/written_state.rs`, each with its `// covers:`; and the `// covers:` lines added to the test of F0136. You do not read `crates/ferrum-state/src/`: the signatures from `cargo doc` as before.

**A case the entry does not settle** (a recorded message that fits no argument under rule 10; the variables a `fn` body writes that cannot be found simply from its program) fails the fixture as the replayer's own (rule 8) or is a question in your report, never a guess.

**Check:** `cargo fmt --all`, then `python3 tools/impl_check.py ferrum-state code state --since efdebd2`. Its replay must report no mismatch, and every test must pass; the behaviors it still lists with no check are reported as it prints them, not worked around. It also reports your files as changed since efdebd2 until the orchestrator lists them in `implementation.md` "Changes to checks after their code".

**Budget.** 140,000 tokens (a round, counted apart; it carries ten written tests and one row condition). If you pass 210,000, stop and report where you are.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): the checks of unit state after Q116 to Q118' -- crates/ferrum-state/tests`.

**Report:** the output of the check, whole; each file you changed with the rule each change restores, for the orchestrator's list; the written tests with their `// covers:`; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## Step U4, a round after Q119: case 5 and the variables of a `fn`

A change the consultant decided, not a check found wrong (`docs/decisions/ferrum-state.md`, "Q119 and what remains after U4", "What it requires", item 2; read the entry whole, and `design.md` §10 "No counterpart" as now written). The work, under `crates/ferrum-state/tests/` only:

1. In `tests/replay/rules.rs`, literal tests of case 5 through `Program::not_made`: a `try` and a `capture` around a call whose argument is no counterpart give the result and entries the rule gives; a value the program wrote before such a call is compared, and one a `fn` writes is not.
2. In chunk `state`, the variables of a `fn` as `design.md` §10 now says: its `params` belong to the set, and a name is made no counterpart whether or not it already holds a value.

You do not read `crates/ferrum-state/src/`.

**Check:** `cargo fmt --all`, then `python3 tools/impl_check.py ferrum-state core` and `python3 tools/impl_check.py ferrum-state code state --since efdebd2`, both passing whole but for the latter's check that your files are listed, which the orchestrator does in `implementation.md` "Changes to checks after their code".

**Budget.** 40,000 tokens (a round, counted apart). If you pass 60,000, stop and report where you are.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): case 5 and the variables of a fn (Q119)' -- crates/ferrum-state/tests`.

**Report:** the output of both checks, whole; each file you changed with what it now does, for the orchestrator's list; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## After U4: what is left out differs between two runs of the same code

`fixtures/no-counterpart.jsonl` was written by the replayer on the five chunks (`FERRUM_REPLAY_WRITE_NO_COUNTERPART=1`, commit 54a4395, the tree at e11a07f). Replayed again against it with nothing changed, `cargo test -p ferrum-state --features __test --test replay` fails in `driver.rs:731` ("what is left out differs"), and which fixtures differ changes from run to run: of three runs, one named F7127, F7132 and F7138 of chunk `text`, one F7127 alone, one F7127 and F7132. In each, the file and the run hold the same reasons and values but not the same number of entries of the same value: in F7127 the file holds `{"reason":"type","op":"iter.steps","argument":"skip","value":7.5}` twice and `7.7` once, the run `7.5` once and `7.7` twice; in F7132 and F7138 an entry `{"reason":"char","op":"iter.next",…}` appears or not. The three are fixtures of `state.TextIterator.next.B11` whose program maps a grid of fractional skips over `iter.steps` (`fixtures/text.jsonl`); their results are `part` in every run. The replay at one run is a function of the code and the fixtures; that what is left out is not is the defect. The hand-off requires the replayer to pass against the file (`docs/parity/ferrum-state/plan.md` "Hand-off").

The work, under `crates/ferrum-state/tests/` only: find why the entries left out of these fixtures depend on the run, and make them a function of the program, without changing what is compared or any fixture's result. You do not read `crates/ferrum-state/src/`. Say the cause in your report, with the file and line. If the cause is not in the replayer, say what it is and change nothing.

**Check:** `cargo fmt --all`; then `FERRUM_REPLAY_WRITE_NO_COUNTERPART=1 cargo test -q -p ferrum-state --features __test --test replay`, followed by five runs of `cargo test -q -p ferrum-state --features __test --test replay`, each passing; then `python3 tools/impl_check.py ferrum-state code state --since efdebd2`, passing whole but for its check that your files are listed. Leave the rewritten `no-counterpart.jsonl` uncommitted: the orchestrator writes and commits it from its own run.

**Budget.** 60,000 tokens (a round, counted apart). If you pass 90,000, stop and report where you are.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): what the replayer leaves out, the same at every run' -- crates/ferrum-state/tests`.

**Report:** the cause; the outputs of the checks; each file you changed with what it now does, for the orchestrator's list; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## The end of the implementation stage: the last round

The consultant approved `fixtures/no-counterpart.jsonl` by reason with four corrections, sorted the lines no check reaches and read the hand-off's failures (`docs/decisions/ferrum-state.md`, "The end of the implementation stage", "What it requires", item 1; read the entry whole, and `.claude/rules/decisions.md` D12 as widened, with its record in `docs/decisions/foundation.md`). Item 1 is your work list, each change with the rule it restores: the core's case-5 naming with its literal test, `set.update`'s `filter` in chunk `rangeset`, a falsy `enables` in chunk `facet`, the arguments of `state.phrase` in chunk `state`, and the written tests it names (`state.EditorState.toJSON.B3`, the eleven public forms of `implementation.md` "Lines no check reaches", D6's lazy state read by two threads). Work under `crates/ferrum-state/tests/` only; a public form's doc comment is read from `cargo doc` as before, never from `crates/ferrum-state/src/`.

**Check:** `cargo fmt --all`, then `python3 tools/impl_check.py ferrum-state handoff --since text=c0ba180,change=ea896a1,rangeset=126dad7,state=efdebd2`, every check passing but "what the replayer leaves out equals no-counterpart.jsonl", whose differences it reports, and its check that your files are listed, which the orchestrator does. Leave `no-counterpart.jsonl` as it is: the orchestrator writes and commits it from its own run.

**Budget.** 90,000 tokens (a round, counted apart). If you pass 135,000, stop and report where you are.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): the last round of the implementation stage' -- crates/ferrum-state/tests`.

**Report:** the output of the check, whole; each file you changed with the rule each change restores, for the orchestrator's list; the written tests with their `// covers:`; the left-out entries that differ from the file, as the check reports them; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## The end of the implementation stage: a round after Q120

The consultant decided Q120 and corrected a line of the sort (`docs/decisions/ferrum-state.md`, "Q120, the line `Line::is_empty`, and branch coverage at conformance", "What it requires", item 1; read the entry whole, and `design.md` §10 and `plan.md` "Hand-off" as now written). The work, under `crates/ferrum-state/tests/` only:

1. An `error` entry names no op: `{"reason":"error","op":null,"part":"the uncaught error","value":null}`. Remove the code that only chose its op (`carried`, `Program::carry`, the renaming in `Program::not_made`, and what calls them for that); the counting of calls not made stays, since it decides whether a `try` or a `capture` is compared. The literal test of case 5 in `rules.rs` asserts the entry with no op.
2. A written test of `Line::is_empty` in `tests/written_text.rs` (an empty line and a one-character line), from its doc comment in `cargo doc`.

**Check:** `cargo fmt --all`, then `python3 tools/impl_check.py ferrum-state handoff --since text=c0ba180,change=ea896a1,rangeset=126dad7,state=efdebd2`, every check passing but "what the replayer leaves out equals no-counterpart.jsonl", whose only differences are the `op` of the 143 `error` entries, and its check that your files are listed, which the orchestrator does. The results per chunk stay as they are. Leave `no-counterpart.jsonl` as it is.

**Budget.** 30,000 tokens (a round, counted apart). If you pass 45,000, stop and report where you are.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): an error entry names no op (Q120)' -- crates/ferrum-state/tests`.

**Report:** the output of the check, whole; each file you changed with what it now does, for the orchestrator's list; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 0: the exhaustive control run

**What it is for.** Conformance (`docs/parity/ferrum-state/plan.md` "Conformance", step 0) states that every field the replayer reports as compared is compared (gates G2 and G4). The seeded control run alters one compared path per fixture, chosen from a seed, so a comparator that compares one kind of field less than it reports passes it in every fixture whose seed lands elsewhere. The exhaustive run alters each compared path in turn, so such a comparator fails it wherever that field occurs. Its output is the evidence of that claim in the verdict.

**The work**, under `crates/ferrum-state/tests/replay/` only (the driver, `driver.rs`: `Compared`, `compare`, `altered`, the control branch of the run of one fixture, the writing of `control.jsonl`):
- `FERRUM_REPLAY_CONTROL=all` alters, one at a time, every path of `Compared::paths` of a fixture whose result is `equal` or `part` (and that no decision row lists, as the seeded run already skips), compares Ferrum's one output with each altered record through the same `compare`, and writes to `control.jsonl` one line per such fixture: `{"fixture", "chunk", "paths": <the number of paths altered>, "passing": [<each altered path, as the seeded run spells it, with which the fixture still passes>]}`. The program runs once per fixture: only the comparison is repeated.
- Any other value of `FERRUM_REPLAY_CONTROL` is a seed and the run stays exactly as it is, with its line `{"fixture", "chunk", "altered", "passes"}`; so does every fixture's result and `report.jsonl`.
- The printed summary at an exhaustive run says how many paths were altered and how many still pass.
- The docstring of `tools/impl_check.py` fixes these spellings; it is the tool that reads the file.

**Check, run by you before you commit:** `cargo fmt --all`; then `python3 tools/impl_check.py ferrum-state control all` (the exhaustive run on the five chunks: every compared fixture has its line, no altered path passes) and `python3 tools/impl_check.py ferrum-state control 1` (the seeded run, unchanged), both passing; then `python3 tools/impl_check.py ferrum-state handoff --since text=c0ba180,change=ea896a1,rangeset=126dad7,state=efdebd2`, passing whole but for its check that your files are listed in `implementation.md`, which the orchestrator does. Note the wall time of the exhaustive run. If an altered path still passes, do not change the comparison to make it fail: report the fixture and the path; it is a finding about the replayer.

**Budget.** 30,000 tokens. If you pass 45,000, stop and report where you are.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): the exhaustive control run' -- crates/ferrum-state/tests`.

**Report:** the outputs of the checks, whole; the wall time of the exhaustive run; each file you changed with what it now does, for the orchestrator's list; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 2: the benchmarks of G8


**What it is for.** G8 (`docs/parity/ferrum-state/plan.md` "Conformance", step 2) asks whether Ferrum's cost grows no faster than cm6's where cm6 is local or logarithmic: the same inputs, at sizes n, 10n and 100n, timed on both sides. The class is read from the times, never from the code, so you write the inputs and the timing, not a claim. You have not read the implementation, and must not: an author who knows the code could choose inputs that flatter it. Read signatures from the rustdoc JSON (`RUSTC_BOOTSTRAP=1 cargo rustdoc -p ferrum-state --features __test -- -Z unstable-options --output-format json`, then `target/doc/ferrum_state.json`), and call shapes from `crates/ferrum-state/tests/`; `crates/ferrum-state/src/` is not yours to open.

**Inputs.** `docs/parity/ferrum-state/conformance/costs.jsonl`: one line per behavior with its item, its `cost` text and the class a pattern gives it (`local`, `logarithmic`, `linear or more`, `unsorted`). Read it filtered (`grep -v '"linear or more"'`), not whole. The behavior rows themselves are `docs/parity/ferrum-state/raw/behaviors.jsonl` (their `cost` and `text` fields, for a cost that says "as B<n>" or "see"); `costs.jsonl` already carries each item's name. D1 (positions are UTF-8 bytes in Ferrum, UTF-16 units in cm6): use ASCII text wherever an item is not about other text, so that a position is the same number on both sides.

**The work.**
1. *Sort first.* Each of the 173 behaviors whose class is `unsorted`: its class from its row's `cost` text (and `text` where the cost says "as B<n>" or "one call"), one line each in `docs/parity/ferrum-state/bench/sort.jsonl`: `{"id", "class": "local" | "logarithmic" | "linear or more" | "none", "reason"}` (`none`: the cost does not grow with any input size). The consultant reads this sort at the acceptance.
2. *One entry per item* that has a behavior of class `local` or `logarithmic` (after the sort; 236 items before it): the operation of the item, on an input whose size grows (the document's lines, a change set's sections, a set's ranges, a facet's inputs: what the item's cost row names as the size), at n, 10n and 100n. Where the size is a document's, 100n is at least 1,000,000 lines, so that the line tree has the depth a large file gives. An entry's input is built the same way on both sides from a description both sides compute (a count and a deterministic rule; no shared random state), and is built outside the timed part.
3. *The long lines of `state.imp.010`*: entries `long.replace`, `long.slice_string`, `long.line_at` on a document whose one line is 10^5, 10^6 and 10^7 bytes (sizes `n`, `10n`, `100n`), on both sides.
4. *Rust*: `crates/ferrum-state/benches/g8.rs` (the target exists, `harness = false`; replace its body). Each entry timed with `std::time::Instant` around `std::hint::black_box`, repeated until a minimum wall time (at least 200 ms per entry and size), the median of the repetitions kept. Arguments: `--size n|10n|100n` (repeatable; default all three) and `--entry <prefix>`. It appends one JSON line per entry and size to `docs/parity/ferrum-state/bench/rust.jsonl` (truncated at the start of a run): `{"entry", "item_id", "size": "n" | "10n" | "100n", "n": <the input's size as a number>, "median_ns", "runs"}`. No new dependency (`design.md` §1).
5. *cm6*: `docs/parity/ferrum-state/bench/g8.ts`, run as `npx tsx --tsconfig .harness/state/tsconfig.json docs/parity/ferrum-state/bench/g8.ts --size n`: the same entries, names and inputs, timed with `performance.now()` the same way, writing `bench/cm6.jsonl` with the same fields.

**Check, run by you before you commit:** `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets` with zero warnings; `cargo bench -p ferrum-state --bench g8 -- --size n`; the cm6 script at `--size n`; then `python3 tools/conf_check.py ferrum-state g8` (default `--sizes n`), passing whole. Run at size n only: the timed run at every size is the orchestrator's, on a machine nothing else uses. Its output goes whole in your report.

**Budget.** 180,000 tokens, estimated by `docs/workflow/README.md` §5 "Budgets": the role's base (15,000), the cost rows read filtered and the signatures (about 45,000), the two files you write (about 75,000), the checks' output (about 5,000), and a third. Your size is watched from your transcript; at 270,000 you are stopped and the step goes to the consultant.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git add crates/ferrum-state/benches docs/parity/ferrum-state/bench` then `git commit -m 'bench(ferrum-state): the benchmarks of G8' -- crates/ferrum-state/benches docs/parity/ferrum-state/bench`.

**Report:** the check's output, whole; the counts (entries, items, the sort by class); any item you could not give an entry, with why; the questions; then the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (d), run W1: the written tests and the replayer's changes of units `text`, `change` and `rangeset`

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (d), run W1, the first of two. Step 5 found defects and gaps in the crate's checks (the lines of `docs/parity/ferrum-state/raw/conformance-<chunk>.jsonl`); (c) wrote fixtures from cm6 runs for those a chunk's program can express. You write the rest as tests, for units `text`, `change` (with selection) and `rangeset`, and the replayer's changes. W2 does units `facet` and `state` after you. (e)'s implementer then changes the code until the checks pass, so **a test of yours may fail at the current code**: that is the point when the row says Ferrum must change. Never weaken a test so that it passes. You do not read `crates/ferrum-state/src/` beyond signatures and doc comments (the `test-writer` rule).

**Values.** Where cm6 has a counterpart, each expected value comes from a cm6 run in the harness (`npx tsx --tsconfig .harness/state/tsconfig.json <script>`, the script under `.scratch/conformance/ferrum-state/w1/`), and the test's comment names the run. Where cm6 has none, the value is the row's decided one (`raw/decisions.jsonl`, `design.md` §5 for a message, compared whole).

**The inputs.** Each item gives the line (`raw/conformance-<chunk>.jsonl:<n>`, read its `evidence` and `repro`) or the decision row it comes from.
1. *Integral floats in the JSON readers* (`conformance-change.jsonl:249`, `src/change.rs:779:18`): `ChangeDesc::from_json` and `ChangeSet::from_json` given JSON text with `5.0`, `3e0`, and 2^53 written as a float. Below 2^53 they read the integer cm6 reads from the same text (values from a cm6 run of `JSON.parse` then `fromJSON`); 2^53 gives the `Err` of the domain's bound (D12, D13, `.claude/rules/decisions.md`). No fixture can carry a float, which is why this is a test.
2. *D17's bounds* (D17, `.claude/rules/decisions.md`; the messages in `design.md` §5, the rows "a text built in memory whose length would exceed `isize::MAX`" and "a change description built in memory ..."). Tests with `usize::MAX`, 2^63 and the values of `state.cm6.189.d2` (`RangeSet::eq` with `to` at or above 1e9 returns) and `state.cm6.190.d2` (`RangeSet::spans`, the same), at the sites (e) changes: `src/change.rs` totals, `ChangeSet::of` (`:514`), `src/text.rs:608`, `:650`, `:1051`–`:1052`, the `RangeSet` sentinels. The lines that name these sites: `conformance-change.jsonl:116`, `:117`, `:120`, `:124`, `:127`, `:130`, `:131`, `:134`, `:217`, `:218`; `conformance-rangeset.jsonl:59`, `:121`, `:159`, `:182`–`:204`, `:220`–`:228`, `:237`; `conformance-text.jsonl:133`, `:275`. Read each one's evidence; a line whose evidence names another step (a fixture of (c), an (e)-only change with no input a test can give) is left, and listed in the report with that reason.
3. *`state.cm6.181.d1`*: the 20,000 layers on a thread of 2 MiB (`std::thread::Builder::stack_size`): built, updated, mapped, sized and dropped (the row's text; `conformance-rangeset.jsonl:98`). cm6 recurses there; the row decides that Ferrum does not.
4. *`state.cm6.216.d2`*: `count_column("\t\t", usize::MAX, 2)` panics with the message of `design.md` §5; and `find_column` with `usize::MAX` (the row's text gives the value).
5. *The four `WEAKER` tests of `written_change.rs`* (`conformance-change.jsonl:1`, `:2`, `:4`, `:6`): each line says what the test leaves unasserted; give it the missing assertions, with values from runs, or narrow it to what it asserts where a compared fixture asserts the rest (name the fixture).
6. *The ops (c) added, registered in the replayer with their comparison:*
   - `text.sharedNodes {doc, in}` of chunk `text` (F4b, commit 6d42d39), by its row of `raw/replay.jsonl` (`how` `test`, compared by `__test::same_text` with the walk of its header line in `oracle/cm6/text/interp.ts`). It makes the 45 `pending` fixtures of F7700–F7747 compare: at the current code each is expected `equal` or `part`. A mismatch is reported with its fixture and output, never absorbed in the replayer. The walk runs on documents of 33,000 lines: the replay test's time stays near its current 9 s (report it).
   - `set.invertMapCompose` of chunk `change` (F1, fixtures `F8018`, `F8019`), by its row of `raw/replay.jsonl`: a captured `TypeError` read by `design.md` §10 "Engine errors". The plan says it compares once (e) writes the panic of `design.md` §5 for a change set with no text for an insertion (Q152). Report each fixture's result at the current code.
7. *The replayer's findings* `conformance-text.jsonl:162` (a listed fixture whose program ends in `Outcome::Stop` before its row's condition is checked) and `:163` (`Value::Host` encodings not passed through `encode`'s own walk), and the two predicates of Q136 (`docs/decisions/ferrum-state.md`, "What Q136 asks of the replayer, found while deciding it": `double_skip`, `tests/replay/text/cursor.rs:202`, and the model checks' `steps`, `tests/replay/text/checks.rs:120`): each made what its row's sentence says (`design.md` §10), with a literal test in `tests/replay/rules.rs`.
8. *Q154's change to the replayer:* when the directory `FERRUM_REPLAY_FIXTURES` names holds a `decisions.jsonl`, the replayer reads it in place of `raw/decisions.jsonl` (the driver reads only the committed file now, `tests/replay/driver.rs:153` and `:605`), with a literal test in `tests/replay/rules.rs`.
9. *G8's two pairs, both sides* (Q144, `docs/decisions/ferrum-state.md` "Q144. G8's two entries"): `ChangeDesc::to_json` then `serde_json::to_string` against `toJSON` then `JSON.stringify`; and `long.replace` followed by reading the edited line. In `crates/ferrum-state/benches/g8.rs` and `docs/parity/ferrum-state/bench/g8.ts`, the entries' names and inputs equal on the two sides.

**Write:**
- tests in `crates/ferrum-state/tests/written_text.rs`, `written_change.rs`, `written_rangeset.rs` (each with its `// covers:` line naming the behavior or decision row), the replayer under `crates/ferrum-state/tests/replay/`, the benches of item 9;
- one entry under `docs/parity/ferrum-state/implementation.md` "Changes to checks after their code" for this run, in the form of the entries there, listing every changed check file.

**Do not write:** `crates/ferrum-state/src/`, `raw/`, `fixtures/`, `oracle/`, `docs/decisions/`, or the state and facet tests (W2's).

A fact that does not fit this card, or a row whose sentence the test cannot follow, goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test`: list every failing test. The replay test must fail on `state:F8421`, `F8438` and `F8449` and on no other fixture (these three are (e)'s); each of your tests that fails names in the report the row that says Ferrum must change;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole;
- `cargo bench -p ferrum-state --bench g8 -- --size n --entry <each new entry>` and the cm6 script at `--size n`, then `python3 tools/conf_check.py ferrum-state g8`.

**Budget.** 160,000 tokens. At 240,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): conformance step 5 (d) W1, units text, change and rangeset' -- crates/ferrum-state/tests crates/ferrum-state/benches docs/parity/ferrum-state/bench docs/parity/ferrum-state/implementation.md` (a new file needs `git add -- <path>` first). Never `git add -A`.

**Report:**
- the checks' output: the failing tests with the row of each, and the replay's counts;
- for item 6, each op's fixtures by result, and the replay test's time;
- per item, the tests written (file and name), and the lines of item 2 left with their reason;
- the questions;
- the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (d), run W1b: the written tests of units `text`, `change` and `rangeset`

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (d), run W1b. Run W1 (the section "Conformance step 5 (d), run W1" of this card) was stopped at its stop line; its replayer changes and benches are committed (W1a, bce703d). You write what it left: its items 1 to 5, the written tests, and the guard of the benches. You change nothing in `crates/ferrum-state/tests/replay/`. (e)'s implementer then changes the code until the checks pass, so **a test of yours may fail at the current code**: that is the point when the row says Ferrum must change. Never weaken a test so that it passes. You do not read `crates/ferrum-state/src/` beyond signatures and doc comments.

**Values come from committed scripts.** W1 wrote three cm6 scripts with their outputs under `.scratch/conformance/ferrum-state/w1/`: `values.ts` (102 lines, output `values.out`: one line `<label> => <json>` per value: the JSON readers of item 1, the bounds of item 2), `layers.ts` (item 3), `patched.ts` (the reference of `state.cm6.189.d2` and `.190.d2`). Read them, run them again, extend them where a value is missing, and move them with their outputs to `docs/parity/ferrum-state/written/` (a new directory; `git add` it). Each test's comment names the committed script and the label of its output line. A value a script cannot give (no cm6 counterpart) is the row's decided one: `raw/decisions.jsonl`, or `design.md` §5 for a message, compared whole.
- Run a script as `npx tsx --tsconfig .harness/state/tsconfig.json docs/parity/ferrum-state/written/<script>.ts > docs/parity/ferrum-state/written/<script>.out`.
- The reference of `state.cm6.189.d2` and `.190.d2` is the patch of each row (`oracle/patches/<row>.patch`, committed): `patched.ts` imports from `@codemirror/state` (it now imports a scratch copy, `./patched/src/index`) and runs as `python3 tools/oracle_patch.py ferrum-state run state.cm6.189.d2 docs/parity/ferrum-state/written/patched.ts > docs/parity/ferrum-state/written/patched.out`. The orchestrator ran it that way: it reproduces W1's `patched.out` byte for byte. Unpatched cm6 does not return on it.

**The inputs.** Each item gives the lines of `docs/parity/ferrum-state/raw/conformance-<chunk>.jsonl` (read each one's `evidence` and `repro`) or the decision row.
1. *Integral floats in the JSON readers* (`conformance-change.jsonl:249`): `ChangeDesc::from_json` and `ChangeSet::from_json` given JSON text with `5.0`, `3e0`, and 2^53 written as a float. Below 2^53 they read the integer cm6 reads from the same text; 2^53 gives the `Err` of the domain's bound (D12, D13, `.claude/rules/decisions.md`).
2. *D17's bounds* (D17, `.claude/rules/decisions.md`; the messages in `design.md` §5, rows "a text built in memory whose length would exceed `isize::MAX`" and "a change description built in memory …"): tests with `usize::MAX`, 2^63 and the values of `state.cm6.189.d2` (`RangeSet::eq` with `to` at or above 1e9 returns) and `.190.d2` (`RangeSet::spans`, the same). The lines: `conformance-change.jsonl:116`, `:117`, `:120`, `:124`, `:127`, `:130`, `:131`, `:134`, `:217`, `:218`; `conformance-rangeset.jsonl:59`, `:121`, `:159`, `:182`, `:183`, `:185`, `:186`, `:193`, `:196` to `:204`, `:220` to `:224`, `:226` to `:228`, `:237`; `conformance-text.jsonl:133` (`NONCONFORMANT`) and `:275`. Each is `FINDING` but the one named. A line whose evidence names another step (a fixture of (c), an (e)-only change with no input a test can give) is left, and listed in the report with that reason.
3. *`state.cm6.181.d1`* (`conformance-rangeset.jsonl:98`): 20,000 layers on a thread of 2 MiB (`std::thread::Builder::stack_size`), built, updated, mapped, sized and dropped. cm6 recurses there; the row decides that Ferrum does not.
4. *`state.cm6.216.d2`*: `count_column("\t\t", usize::MAX, 2)` panics with the message of `design.md` §5; and `find_column` with `usize::MAX` (the row's text gives the value).
5. *The four `WEAKER` tests of `written_change.rs`* (`conformance-change.jsonl:1`, `:2`, `:4`, `:6`): each line says what the test leaves unasserted; give it the missing assertions, with values from the scripts, or narrow it to what it asserts where a compared fixture asserts the rest (name the fixture).
6. *The guard of the benches* (an escape of W1's card: a run at `--size n` rewrote `bench/rust.jsonl` and `bench/cm6.jsonl`, the timed records of step 2). `crates/ferrum-state/benches/g8.rs` (`File::create` of `bench/rust.jsonl`, near line 1253) and `docs/parity/ferrum-state/bench/g8.ts` (`writeFileSync` of `cm6.jsonl`, near line 510): a run given `--entry`, or fewer than the three sizes, writes `target/g8/<side>-partial.jsonl` (`rust`, `cm6`) and never `bench/<side>.jsonl`; the header comment of each file says so. Read only those parts of the two files.

**Write:**
- tests in `crates/ferrum-state/tests/written_text.rs`, `written_change.rs`, `written_rangeset.rs`, each with its `// covers:` line naming the behavior or decision row;
- the scripts and outputs in `docs/parity/ferrum-state/written/`;
- item 6 in the two bench files;
- one entry under `docs/parity/ferrum-state/implementation.md` "Changes to checks after their code" for this run, in the form of the entries there, listing every changed check file.

**Do not write:** `crates/ferrum-state/src/`, `crates/ferrum-state/tests/replay/`, `raw/`, `fixtures/`, `oracle/`, `bench/rust.jsonl`, `bench/cm6.jsonl`, `docs/decisions/`, or the state and facet tests (W2b's).

A fact that does not fit this card, or a row whose sentence the test cannot follow, goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test`: the replay test fails on `change:F8018`, `state:F8421`, `F8438` and `F8449` and on no other fixture (they are (e)'s); list every other failing test, each with the row that says Ferrum must change;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole;
- item 6: `cargo bench -p ferrum-state --bench g8 -- --size n --entry change_desc.to_json.stringify`, the same with `--entry long.replace.read`, the cm6 script with the same two runs, then `git diff --exit-code -- docs/parity/ferrum-state/bench/rust.jsonl docs/parity/ferrum-state/bench/cm6.jsonl`, which must pass. No timed run at the other sizes: (f) times G8.

**Budget.** 110,000 tokens (the rule of `docs/workflow/README.md` §5 "Budgets" on the files named here: about 25,000 of base, about 60,000 read, its work 0.45 of that). At 165,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git add -- docs/parity/ferrum-state/written`, then `git commit -m 'test(ferrum-state): conformance step 5 (d) W1b, the written tests of units text, change and rangeset' -- crates/ferrum-state/tests crates/ferrum-state/benches docs/parity/ferrum-state/bench/g8.ts docs/parity/ferrum-state/written docs/parity/ferrum-state/implementation.md`. Never `git add -A`.

**Report:**
- the checks' output: the failing tests with the row of each, and the replay's counts;
- per item, the tests written (file and name), and the lines of item 2 left with their reason;
- the scripts committed, and each value a script did not give with its source;
- the questions;
- the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (d), run W2a: the replayer's finding `conformance-state.jsonl:409`

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (d), run W2a. One finding of step 3 is a hole in the replayer of chunk `state`, not in the crate: `docs/parity/ferrum-state/raw/conformance-state.jsonl:409` (verdict `FINDING`, low). Read its `evidence` and `repro` first. In short: the messages of Ferrum's panics are converted back to cm6's numbers through the arguments of the call in progress (rule 10, `docs/parity/ferrum-state/plan.md` "Implementation", the rules of positions, item 10). `Chunk::call_of` isolates a nested call's arguments (`crates/ferrum-state/tests/replay/state/chunk.rs:141-152`), but op `text.lineAt` converts its position with `to_bytes` outside any `call_of` (`state/ops.rs:1374-1384`). Evaluated in a callback during `state.update`, it adds its (position, text) to the update's arguments (`ARGS`, `state/values.rs:32-61`; read by `by_arguments` of `state.update`, `state/ops.rs:158-223`, `current_args` at `:191`), where rule 10 can read it as an argument of the update.

**The work.**
1. Make the conversion of `text.lineAt` stay out of the arguments of the call in progress, as `call_of` does for a nested call of Ferrum. The conversions the line names as adding to the call by design (the specs and effects a callback returns; `effect.of` with its filler conversion, `state/ops.rs:1619`, which is how `state:F0751`'s "Position 9" finds its argument) stay as they are.
2. A literal test in `crates/ferrum-state/tests/replay/rules.rs`, in the form of the tests there: the line's `repro` (a `transactionFilter` that evaluates `text.lineAt` on a non-ASCII text at a byte position, then a `state.update` whose panic names a position that is not an argument). Before your change, the test shows rule 10 converting through that text; after it, the position is not converted through it.
3. A fact for the report, not a change: every other op of chunk `state` that converts a position with `to_bytes` (or writes `ARGS`) outside `call_of`, by a grep of `crates/ferrum-state/tests/replay/state/`. Each one gets its file and line, and whether it is among those the line names as by design.

**Read** only the ranges named above, the tests of `rules.rs` you model yours on (its last 60 lines, `:755-815`), and rule 10 in `plan.md` "Implementation". Do not read the replayer's modules whole. `crates/ferrum-state/src/` is not yours to read beyond signatures.

**Write:** `crates/ferrum-state/tests/replay/state/` (the change of item 1), `crates/ferrum-state/tests/replay/rules.rs`, and one entry under `docs/parity/ferrum-state/implementation.md` "Changes to checks after their code" in the form of the entries there. Nothing else.

A fact that does not fit this card goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test`: the replay test fails on `change:F8018`, `state:F8421`, `F8438` and `F8449` and on no other fixture (they are (e)'s), and every other test passes but the 16 written tests W1b added that fail at the current code (aaa3960): in `written_change.rs` `json_readers_read_an_integral_float_as_cm6_reads_it`, `selection_range_from_json_reads_the_nearest_double`, `json_readers_return_err_for_a_total_beyond_isize_max`, `a_change_longer_than_isize_max_panics`, `of_with_a_range_beyond_the_document_panics_for_every_bound`, `map_pos_and_touches_range_take_every_bound`, `a_change_filter_range_takes_every_bound`; in `written_rangeset.rs` `a_cursor_started_beyond_every_range_has_ended`, `update_filters_up_to_and_from_any_bound`, `between_reports_up_to_and_from_any_bound`, `a_minimum_point_size_of_any_size_leaves_out_the_smaller_layers`, `eq_returns_for_every_bound`, `spans_returns_for_every_bound`, `a_set_of_twenty_thousand_layers_is_handled_on_a_small_stack`; in `written_text.rs` `text_iter_range_takes_a_bound_beyond_every_position`, `a_column_beyond_isize_max`;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole.

**Budget.** 85,000 tokens (`plan.md` step 5 (d), W2a). At 127,500, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): conformance step 5 (d) W2a, the replayer finding conformance-state.jsonl:409' -- crates/ferrum-state/tests/replay docs/parity/ferrum-state/implementation.md`. Never `git add -A`.

**Report:** the checks' output; the change of item 1, with its file and lines; the literal test's name; item 3's list; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (d), run W2b: the written tests of unit `state`

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (d), run W2b. You write the written tests of unit `state` that the conformance findings ask for, in `crates/ferrum-state/tests/written_state.rs`. You change nothing in `crates/ferrum-state/tests/replay/`. (e)'s implementer then changes the code until the checks pass, so **a test of yours may fail at the current code**: that is the point when the row says Ferrum must change. Never weaken a test so that it passes. You do not read `crates/ferrum-state/src/` beyond signatures and doc comments.

**Values come from committed scripts,** as W1b's do: a cm6 script in `docs/parity/ferrum-state/written/` (read `values.ts` and `layers.ts` there for the form: one line `<label> => <json>` per value), with its output beside it; add `state.ts` and `state.out` (`git add` them). Each test's comment names the script and the label of its output line. A value no script can give (cm6 has no counterpart) is the row's decided one: `raw/decisions.jsonl`, or `docs/parity/ferrum-state/design.md` §5 for a message, compared whole.
- Run a script as `npx tsx --tsconfig .harness/state/tsconfig.json docs/parity/ferrum-state/written/state.ts > docs/parity/ferrum-state/written/state.out`; on a large stack as the header of `written/layers.ts` says (`ulimit -s unlimited`, `node --stack-size=…` with tsx's loader; `--stack-size` is refused in `NODE_OPTIONS`).

**The inputs.** Read each line's `evidence` and `repro` in `docs/parity/ferrum-state/raw/conformance-<chunk>.jsonl`, and each row's `decision` in `raw/decisions.jsonl`.
1. *`state.cm6.100.d2`*: `Transaction::state` panics with `A transaction cannot start from a state whose construction has not finished` (`design.md` §5, row of `state.cm6.100.d2`) in both cases the row names: a field's or facet's function that calls `update` on the state it is given and reads the result's `state()`, and a state kept after its build panicked and the panic was caught. Its fixtures `state:F8400`, `F8401` are compared by the replay; your tests assert the message whole.
2. *The thread guard* (`design.md` §5, row "a slot of a state under construction read, not yet computed, on a thread that is not building it", and §6): the panic `A state under construction is read from a thread that is not building it`, with a state under construction handed to another thread by a field's function; and a read on the building thread computing the slot, as cm6 does (§6).
3. *`state.cm6.126.d1`*: `StateEffect::map` keeps the value the type's `map` returns where it is `==` to the old one: a `map` that turns `0.0` into `-0.0` gives an effect whose value has the sign bit set (`f64::is_sign_negative`). Fixtures `state:F8434`, `F8435`.
4. *`state.cm6.017.d1`* (behavior `state.EditorState^fromJSON.B7`): `to_json` then `from_json` re-splits a document whose lines hold the separator; with a separator of two characters the document is shorter, and a selection past its new end makes `from_json` return `Err` with `Selection points outside of document`. The line counts and lengths from cm6 in `state.ts`; the `Err` and its message from the row and `design.md` §5.
5. *D1's message through unit `state`* (`conformance-text.jsonl:72`; `design.md` §5, the row of `Position <pos> is not on a character boundary of the document`): each of `EditorState::slice_doc`, `language_data_at`, `char_categorizer`, `word_at` and `Transaction::new_doc` given position 2 on the document `"aé"` panics with that message. cm6 has no counterpart; nothing in `state.ts`.
6. *A deep `appendConfig` chain* (`conformance-state.jsonl:436`): the line's `repro` on a thread of 96 KiB (`std::thread::Builder::stack_size`), with the facet's values asserted against `state.ts` run on a large stack.
7. *The three `WEAKER` tests* (`conformance-state.jsonl:5`, `:6`, `:7`): each line says what the test leaves unasserted. Line 5: give the missing cases with their values, or narrow the test to what it asserts and name the compared fixtures that assert the rest (`state:F1410`, `F1411`, `F1412`, as the line gives them). Lines 6 and 7 (`written_state.rs` tests near `:373` and `:393`): set `goal_column` and `bidi_level` on the given ranges and assert them on the result.

**Write:**
- tests in `crates/ferrum-state/tests/written_state.rs`, each with its `// covers:` line naming the behavior or decision row;
- `docs/parity/ferrum-state/written/state.ts` and `state.out`;
- one entry under `docs/parity/ferrum-state/implementation.md` "Changes to checks after their code" for this run, in the form of the entries there.

**Do not write:** `crates/ferrum-state/src/`, `crates/ferrum-state/tests/replay/`, the other test files (the facet tests and the tests of Q158 and Q160 are run W2c's), the scripts W1b committed, `raw/`, `fixtures/`, `oracle/`, `bench/`, `docs/decisions/`.

A fact that does not fit this card, or a row whose sentence the test cannot follow, goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: the replay test fails on `change:F8018`, `state:F8421`, `F8438` and `F8449` and on no other fixture; the 16 written tests of W1b (commit aaa3960, in `written_change.rs`, `written_rangeset.rs`, `written_text.rs`) still fail; list every other failing test, each with the row that says Ferrum must change;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole.

**Budget.** 110,000 tokens (`plan.md` step 5 (d), runs, as W1b's transcript fits the rule of `docs/workflow/README.md` §5 "Budgets"). At 165,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git add -- docs/parity/ferrum-state/written/state.ts docs/parity/ferrum-state/written/state.out`, then `git commit -m 'test(ferrum-state): conformance step 5 (d) W2b, the written tests of unit state' -- crates/ferrum-state/tests/written_state.rs docs/parity/ferrum-state/written docs/parity/ferrum-state/implementation.md`. Never `git add -A`.

**Report:**
- the checks' output: the failing tests with the row of each, and the replay's counts;
- per item, the tests written (file and name);
- the values the script gave, and each value it did not give with its source;
- the questions;
- the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (d), run W2c: the written tests of unit `facet`, and of Q158 and Q160

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (d), run W2c. You write tests only; you change nothing in `crates/ferrum-state/tests/replay/`. (e)'s implementer then changes the code until the checks pass, so **a test of yours may fail at the current code**: that is the point when the row says Ferrum must change. Never weaken a test so that it passes. You do not read `crates/ferrum-state/src/` beyond signatures and doc comments.

**Values come from committed scripts** in `docs/parity/ferrum-state/written/` (read `values.ts` and `state.ts` there for the form: one line `<label> => <json>` per value), each test's comment naming the script and the label of its output line. A value no script can give (cm6 has no counterpart) is the row's decided one: `raw/decisions.jsonl`, or `docs/parity/ferrum-state/design.md` §5 for a message, compared whole.
- The values of Q158 and Q160 go into `written/values.ts` under labels of their own; run it again (`npx tsx --tsconfig .harness/state/tsconfig.json docs/parity/ferrum-state/written/values.ts > docs/parity/ferrum-state/written/values.out`) and check that every earlier line of `values.out` is unchanged (`git diff` shows only added lines).
- The values of unit `facet` that a run gives go into a new `written/facet.ts` with its `facet.out`.

**What the replay does not compare** (Q162, `docs/decisions/ferrum-state.md` "Q162"): a fixture that a deviation row without a condition lists is `none` in the replay (`fixtures/no-counterpart.jsonl`) and is compared only by `python3 tools/oracle_patch.py ferrum-state against`. A written test of such a row is therefore never narrowed on the ground that the replay asserts the rest.

**The inputs.** Read each line's `evidence` and `repro` in `docs/parity/ferrum-state/raw/conformance-<chunk>.jsonl`, and the decisions in `docs/decisions/ferrum-state.md` "Q157 to Q161".
1. *The `WEAKER` tests of unit `facet`*: `conformance-facet.jsonl:16` and `:22` (the ported `test_cm6_facet_16` and `_22` in `crates/ferrum-state/tests/cm6_facet.rs`: values whose `PartialEq` is by pointer, D14, so that the test fails if the combine or the getter runs again, as cm6's `===` does); `:24` and `:27` (written tests in `crates/ferrum-state/tests/written_state.rs`, near `:166` and `:466`: give them the missing assertions, with values from `facet.ts`, or narrow them to what they assert and name the compared fixtures that assert the rest). New written tests of unit `facet` go in `crates/ferrum-state/tests/written_facet.rs` (a new file).
2. *Q158*: `RangeSetBuilder::add`, `RangeSet::of` and `RangeSet::update` (its `add`) with a range whose `from` or `to` is 2^63 or `usize::MAX` panic with `A range set cannot hold a position above isize::MAX`. As the control, three sets at the top of the domain built, updated, mapped and compared with cm6's values: one holding a range at 2^62, one ending at 9223372036854774784 (the largest double below 2^63), and one whose first range starts at 9223372036854774784 (at 5bc7737 it panics `attempt to subtract with overflow` in a debug build). Where cm6's double differs from the exact integer, the test asserts the exact integer (D17). The lines: `conformance-rangeset.jsonl:185`, `:186`, `:220` to `:224`, `:226` to `:228`. Tests in `crates/ferrum-state/tests/written_rangeset.rs`.
3. *Q160*: JSON text parsed by the crate's `serde_json` (with `serde_json::from_str`, not `json!`): `9007199254740991.0` and `961402497.0000000000000` as section lengths of `ChangeDesc::from_json` and `ChangeSet::from_json`, against `JSON.parse` then `fromJSON` in `values.ts`. They fail at the current code until (e) I1 turns `float_roundtrip` on. Make the doc comment of the `parse` helper in `crates/ferrum-state/tests/written_change.rs` (near `:321`) true for the parser after (e) I1. Tests in `written_change.rs`.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths test-writer` before this run: `crates/ferrum-state/tests/written_facet.rs`, `written_state.rs`, `written_rangeset.rs`, `written_change.rs`, `cm6_facet.rs`, `docs/parity/ferrum-state/written` (`values.ts`, `values.out`, `facet.ts`, `facet.out`), and in `docs/parity/ferrum-state/implementation.md` only your entry, appended at the end of "Changes to checks after their code" in the form of the entries there. Nothing else: not `crates/ferrum-state/src/`, `tests/replay/`, the other scripts of `written/`, `raw/`, `fixtures/`, `oracle/`, `bench/`, `docs/decisions/`.

A fact that does not fit this card, or a row whose sentence the test cannot follow, goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: the replay test fails on `change:F8018`, `state:F8421`, `F8438` and `F8449` and on no other fixture; W1b's 16 written tests (aaa3960) and W2b's four (c74a0bd: `a_transaction_from_a_state_under_construction_panics_when_its_state_is_built`, `a_transaction_from_a_state_whose_build_panicked_panics_when_its_state_is_built`, `a_state_under_construction_read_on_another_thread_panics_and_on_its_own_computes_the_slot`, `to_json_then_from_json_splits_again_a_line_that_holds_a_separator`) still fail; list every other failing test, each with the row that says Ferrum must change;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole;
- `git diff -- docs/parity/ferrum-state/written/values.out` adds lines only.

**Budget.** 110,000 tokens (`plan.md` step 5 (d), runs). At 165,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git add` the new files first (`written_facet.rs`, `written/facet.ts`, `written/facet.out`), then `git commit -m 'test(ferrum-state): conformance step 5 (d) W2c, the written tests of unit facet, Q158 and Q160' -- <the commit paths above>`. Never `git add -A`.

**Report:**
- the checks' output: the failing tests with the row of each, and the replay's counts;
- per item, the tests written or changed (file and name);
- the values the scripts gave, and each value they did not give with its source;
- the questions;
- the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (d), run W2d: the replayer's conversion of `Mismatched change set length` (Q161)

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (d), run W2d; the decision is `docs/decisions/ferrum-state.md` "Q157 to Q161", Q161. You change the replayer only; no written test of the API. The messages of Ferrum's panics are converted back to cm6's numbers through the texts rule 10 gives each number (`plan.md` "Implementation", the rules of positions, item 10, and its table of four messages). Two places get `Mismatched change set length (got G, expected L)` wrong:
- `state/ops.rs` `by_arguments` (`crates/ferrum-state/tests/replay/state/ops.rs:159-225`) parses three of the four messages of the table, not this one;
- `change/shared.rs` `thrown` (`crates/ferrum-state/tests/replay/change/shared.rs:110-138`) converts G and L through one text, the call's start document, which is right only where the nested set was built on it; and `units` (`:99-104`) keeps a number it cannot convert as Ferrum wrote it (that fallback is why `state:F2044` passes today).

**The work.**
1. Convert `Mismatched change set length (got G, expected L)` by rule 10's table: G through the text the start document of the set given as a spec is measured on (filler for a set of op `changes.of`), L through the document the changes are resolved against; in `by_arguments` and in `thrown`. Check each op of chunk `change` that passes a set as a spec against `docs/parity/ferrum-state/raw/positions.jsonl`, and list them in the report.
2. A number of one of rule 10's messages that does not convert through the text the rule gives it is a `Fail`, never written as Ferrum gave it (`units`).
3. Literal tests in `crates/ferrum-state/tests/replay/rules.rs`, in the form of the tests there (its last 60 lines): a G measured on a non-ASCII text other than L's; a G of a `changes.of` set; and a filler entry of `ARGS` (op `changes.of`, `state/ops.rs:1398`; op `json.sel`, `state/serial.rs:153`) present while a message on a non-ASCII document is converted. Update the unit test `thrown_converts_the_positions_of_cm6_s_messages` (`change/shared.rs:282`) if item 1 changes what it asserts, saying so in your entry.

**Read** only the ranges named above, `state/values.rs:32-61` (`ARGS`), `state/chunk.rs:141-152` (`call_of`), the tests of `rules.rs` you model yours on, and rule 10 in `plan.md` "Implementation". Do not read the replayer's modules whole. `crates/ferrum-state/src/` is not yours to read beyond signatures.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths test-writer` before this run: `crates/ferrum-state/tests/replay` and, in `docs/parity/ferrum-state/implementation.md`, only your entry, appended at the end of "Changes to checks after their code" in the form of the entries there. Nothing else.

A fact that does not fit this card goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: the replay test fails on `change:F8018`, `state:F8421`, `F8438` and `F8449` and on no other fixture, with `state:F2044` and `change:F6070` still `equal` (`target/replay/ferrum-state/report.jsonl`); give the replay's counts per chunk before your change and after, and every fixture whose result changes; the other failing tests are exactly the 25 written tests of W1b (aaa3960), W2b (c74a0bd) and W2c (5ba7875), which your change does not touch: 16 in `written_change.rs`, `written_rangeset.rs`, `written_text.rs` from W1b, 4 in `written_state.rs` from W2b, 4 in `written_rangeset.rs` and 1 in `written_change.rs` from W2c;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole.

**Budget.** 105,000 tokens (`plan.md` step 5 (d), W2d). At 157,500, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): conformance step 5 (d) W2d, the conversion of Mismatched change set length (Q161)' -- crates/ferrum-state/tests/replay docs/parity/ferrum-state/implementation.md`. Never `git add -A`.

**Report:** the checks' output, with the counts before and after and every changed fixture; the changes of items 1 and 2, with their files and lines; the ops of item 1's check; the literal tests' names; the questions; the two lines of `CLAUDE.md` "Reporting from a card".


## Conformance step 5 (d), run W2e: chunk `text`'s `thrown`, and the written tests of Q163

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (d), run W2e; the decision is `docs/decisions/ferrum-state.md` "Q163 and Q164". Two kinds of work in one card, each small: the replayer part reads one function and the tests of `rules.rs` it is modelled on, not the replayer's modules.

**First,** open `crates/ferrum-state/tests/replay/text/host.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` load only that way.

**The work.**
1. Chunk `text`'s `thrown` (`crates/ferrum-state/tests/replay/text/host.rs:94-111`) writes `Invalid position P in document of length L` as Ferrum gave it when P or L does not convert through the document. Make that a `Flow::Fail`, as the replayer's own failure, by the rule of Q161 that W2d applied in `change/shared.rs` `units` and `facet/values.rs` `thrown`. Add one literal test in `crates/ferrum-state/tests/replay/rules.rs` in the form of W2d's (its last three tests, from `:858`). The replay's result does not change: at 527c465 no fixture reaches that path.
2. Written tests in `crates/ferrum-state/tests/written_rangeset.rs` of two rows of `docs/parity/ferrum-state/raw/decisions.jsonl`, each test on a thread with a timeout through the file's `returns` (`:257`), in the form of `eq_returns_for_every_bound` (`:278`), with `// covers:` naming the row:
   - `state.cm6.183.d2`: `RangeSet::update` adding a range at or above 1e9 after every range of the set. The cases of the row's sentence: a range added at 999,999,000, 1e9, 2e9 and 2^62 after `[1, 2]`, `[10, 20]`, and one added above a range at 2^62.
   - `state.cm6.188.d3`: `RangeSet::compare` over a change description with a document of 1e9 or longer. The cases of the row's sentence: old set `[1, 2]`, `[10, 20]`, new set `[1, 2]`, `[10, 30]`, over `ChangeSet::empty` of 999,999,000, of 2e9 and of 2^62 + 4096, and over a deletion of 1.5e9 at the start of a document of 1.5e9 + 10.
   The values come from new scripts under `docs/parity/ferrum-state/written/`, one a row, written in the form of `written/patched.ts` (header with its run line), each run with `python3 tools/oracle_patch.py ferrum-state run <row> <script>` and its output committed beside it; each test's comment names the script and the label of its output line. Where cm6's double differs from the exact integer, assert the exact integer (D17). These tests fail at the current code (they time out or panic); (e) I1c makes them pass.
3. The comment of `docs/parity/ferrum-state/written/values.ts:126-131` made true: cm6 throws a `TypeError` for an update that adds a range at 2e9 to a set below 1e9, and does not return when the set holds a range above 1e9; both are now the row `state.cm6.183.d2`, and `compare` is the row `state.cm6.188.d3`. Run `values.ts` again by its header's run line; `values.out` must be byte-equal (`git diff --exit-code` on it).

**Read** only: the ranges named above, the two rows of `raw/decisions.jsonl` (`state.cm6.183.d2`, `state.cm6.188.d3`), the decision's section, `written/patched.ts`, and the tests of `written_rangeset.rs` from `:257` to `:340`. `crates/ferrum-state/src/` is not yours to read beyond signatures.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths test-writer` before this run: `crates/ferrum-state/tests/replay`, `crates/ferrum-state/tests/written_rangeset.rs`, `docs/parity/ferrum-state/written`, and in `docs/parity/ferrum-state/implementation.md` only your entry, appended at the end of "Changes to checks after their code" in the form of the entries there. Nothing else.

A fact that does not fit this card goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: the replay test fails on `change:F8018`, `state:F8421`, `F8438` and `F8449` and on no other fixture, with the replay's counts per chunk unchanged (`target/replay/ferrum-state/report.jsonl`); the other failing tests are exactly the 25 written tests of W1b (aaa3960), W2b (c74a0bd) and W2c (5ba7875) and your new tests of item 2; name each of yours;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole.

**Budget.** 80,000 tokens (`plan.md` step 5 (d), W2e). At 120,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git add -- <your new files>`, then `git commit -m 'test(ferrum-state): conformance step 5 (d) W2e, chunk text thrown and the written tests of Q163' -- crates/ferrum-state/tests/replay crates/ferrum-state/tests/written_rangeset.rs docs/parity/ferrum-state/written docs/parity/ferrum-state/implementation.md`. Never `git add -A`.

**Report:** the checks' output; item 1's change with its file and lines and the literal test's name; the tests of item 2 with their scripts and labels; that `values.out` is unchanged; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (e), run W3: the written tests of Q166 and Q167

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (e), run W3; the decision is `docs/decisions/ferrum-state.md` "Q165 to Q167, and three readings after I1a". Written tests only; no change to the replayer.

**First,** open `crates/ferrum-state/tests/written_change.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` load only that way.

**The work**, in `crates/ferrum-state/tests/written_change.rs`, each test with `// covers:` naming its row and a comment naming the label of its line in `values.out`:
1. Q166, on the set of `state.ChangeSet.invert.B3` built through the public API: `ChangeSet::of` of `{from: 2, to: 4, insert: "abc"}` on length 6, `invert` on the document `ab`, `map` through an insertion of `z` at 0 on length 7. `iter_changed_ranges` called on the set panics with Q152's message (`design.md` §5, `The change set holds no text for one of its insertions`) for `individual` false and true; called on `desc()` it gives `(3, 6, 3, 5)`. This test fails until I1b.
2. Q167, `state.cm6.156.d2`: `compose` and `compose_desc` with equal lengths and an unchanged section of length 0, which only `from_json` builds. `[5, 0]` composed with `[[5, "x"]]`, and `[[2, "a"], 3, 0]` composed with `[[1, "z"], 3]`, panic with `Mismatched change set lengths`. `[5, 0]` composed with `[5]`, and `[5]` composed with `[5, 0]`, give `[5, 0]`.
3. Q167, Q152's entries: `ChangeSet::of` given that set followed by an insertion of `q` at 7 on length 8 panics with Q152's message. Given an insertion of `w` at 0 followed by the set, it returns a set whose `to_json` panics with it.
Cases 2 and 3 pass at 117b3c9 (a run of the consultant).

The cm6 values come from cases added at the end of `docs/parity/ferrum-state/written/values.ts`, under labels of their own beginning `Q166` and `Q167`. Where cm6 throws, the label's line records the throw's class and message as the script's `tryIt` gives them. Run the script again by its header's run line. The earlier lines of `values.out` must stay unchanged: `git diff docs/parity/ferrum-state/written/values.out` adds lines only.

**Models, by file and line:** the helper `panics` (`written_change.rs:25`); the tests that read `values.out` labels (`written_change.rs:317-395`); `tryIt` and `out` (`values.ts:6-7`); `exact` (`values.ts:106`); the Q160 block (`values.ts:119-125`). Read only these, the plan's sentence of W3 and the decision's section. Read nothing under `crates/ferrum-state/src/` but the signatures of `ChangeSet::of`, `invert`, `map`, `compose`, `compose_desc`, `iter_changed_ranges`, `to_json`, `from_json` and `desc`.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths test-writer` before this run: `crates/ferrum-state/tests/written_change.rs`, `docs/parity/ferrum-state/written`, and in `docs/parity/ferrum-state/implementation.md` only your entry, appended at the end of "Changes to checks after their code" in the form of the entries there. Nothing else.

A fact that does not fit this card goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: what fails is exactly your tests of item 1; the replay test on `state:F8421`, `F8438`, `F8449`; the 13 failing tests of `written_rangeset.rs`; the 2 of `written_text.rs`; and the 4 of `written_state.rs`. Name each of your tests and whether it passes;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole.

**Budget.** 100,000 tokens (`plan.md` step 5 (e), W3). At 150,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): conformance step 5 (e) W3, the written tests of Q166 and Q167' -- crates/ferrum-state/tests/written_change.rs docs/parity/ferrum-state/written docs/parity/ferrum-state/implementation.md`. Never `git add -A`.

**Report:** the checks' output; your tests by item, with the labels of `values.out` they read; the lines added to `values.out`; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (e), run W4: the freeing of a state kept from a build that panicked (Q171)

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (e), run W4 (its sentence there is the work list; read it first); the decision is `docs/decisions/ferrum-state.md` "Q171: a state kept from a build that panicked is freed", and the binding text `docs/parity/ferrum-state/design.md` §6 (its paragraph on ownership and threading, the sentences on a build that panicked). Written tests only; no change to the replayer. cm6 has no value to record here: its collector frees the same objects.

**First,** open `crates/ferrum-state/tests/written_state.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` load only that way.

**The work**, in `crates/ferrum-state/tests/written_state.rs`, each test with `// covers: state.Transaction.state.B11, state.cm6.036.d1` and a comment naming Q171. In each case: a field whose value holds something whose drops a shared counter counts; a field whose `update` panics, after a field whose `update`
1. keeps a clone of `tr.state()`; the kept clone then computes a later field on demand, as `state.Transaction.state.B11` says;
2. only reads `tr.state()`, as cm6's history field does (`mirrors/cm6/commands/src/history.ts:56`);
3. keeps a clone of the transaction and never reads its state.

The build is caught; then every handle the test holds (the transaction, its start state, the kept clone in (1), the kept transaction in (3)) is dropped. The counter reads 0 before the last handle goes and 1 after. Cases (1) and (2) fail at 0800ef1 (0 drops, the consultant's probe); (3) passes.

**Models, by file and line** (at 0800ef1): the helpers `panics` (`written_state.rs:71`), `state_of` (`:89`) and `kept_after_a_panicked_build` (`:758`); the tests at `:169-196` (`state.cm6.036.d1`) and `:784-857` (`state.Transaction.state.B10` and the thread guard). Read only these, the plan's sentence of W4 and the decision's section. Read nothing under `crates/ferrum-state/src/` but the signatures of `StateField::define`, `StateFieldSpec::new`, `EditorState::update`, `Transaction::state` and `EditorState::field`.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths test-writer` before this run: `crates/ferrum-state/tests/written_state.rs`, and in `docs/parity/ferrum-state/implementation.md` only your entry, appended at the end of "Changes to checks after their code" in the form of the entries there. Nothing else.

A fact that does not fit this card goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: what fails is exactly your tests of cases (1) and (2), `to_json_then_from_json_splits_again_a_line_that_holds_a_separator` and the replay test on `state:F8449` alone. Name each of your tests and whether it passes;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole.

**Budget.** 85,000 tokens (`plan.md` step 5 (e), W4). At 127,500, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): conformance step 5 (e) W4, the freeing of a state kept from a build that panicked' -- crates/ferrum-state/tests/written_state.rs docs/parity/ferrum-state/implementation.md`. Never `git add -A`.

**Report:** the checks' output; your tests by case, each with whether it passes; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (e), run W5: `compose`'s D1 cases (Q173) and `RangeSet::compare`'s throw

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (e), run W5 (its sentence there is the work list; read only that sentence); the decisions are `docs/decisions/ferrum-state.md` "Q172 and Q173: a link that carries a condition the caller cannot test, and the position in `compose`'s D1 message" (its part "Q173. Decision" and the list of W5's cases) and `docs/decisions/method.md` "I3a and the 3-in-4 rule: a fact about an inner function is judged once" (its item *cm6 on the stated pair*). Written tests only; no change to the replayer.

**First,** open `crates/ferrum-state/tests/written_change.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` load only that way.

**The work**, each test with `// covers:` naming its row (`state.ChangeSet.compose.B3` and D1 for the compose cases, the row of `change.ts:140` in `raw/throws.jsonl` for `compare`) and a comment naming Q173 or the record of I3a:
1. In `written_change.rs`, the cases of Q173, whose values the decision gives (cm6 has no counterpart, so no cm6 run): the message is `design.md` §5's D1 message, `Position <pos> is not on a character boundary of the document`, with `<pos>` the position of the cut in the document `other` starts in (the first, when both ends of a kept piece cut a character):
   - `ChangeSet::of({from: 1, insert: "é"}, 1).compose(ChangeSet::of({from: 2, to: 3}, 3))` panics with `Position 2 …`;
   - the same with `{from: 2, insert: "z"}` as `other`: `Position 2 …`;
   - `"😀"` inserted at 1 on `"ab"`, with `other` deleting 1..2: `Position 2 …`;
   - `ChangeSet::of({from: 2, insert: "x"}, 2).compose(ChangeSet::of({from: 1, to: 2}, 3))` returns the set whose `to_json` is `[1,[1],[0,"x"]]` (a cut inside a character of the start document, not of an inserted text: no panic).
2. In `written_state.rs`, `update`'s case: `EditorState::update` on `"ab"` with `[{changes: {from: 1, insert: "é"}}, {changes: {from: 2, to: 3}, sequential: true}]`, building the transaction's document or state, panics with `Position 2 …`.
3. In `written_rangeset.rs`, the two cases of `RangeSet::compare`'s throw, with cm6's values from cases added at the end of `docs/parity/ferrum-state/written/values.ts` under labels of their own beginning `I3a compare`: `RangeSet.compare([s], [s, t], ChangeSet.of({from: 2, insert: "x"}, 10), …)`, with `s` a set holding a range 15..20 and `t` another set, throws `Position 15 is out of range for changeset of length 10`; with `s` only in the old group (`[s]`, `[t]`) it does not throw. Run the script again by its header's run line; the earlier lines of `values.out` must stay unchanged (`git diff docs/parity/ferrum-state/written/values.out` adds lines only).

The panics of items 1 and 2 give `Position 1` at 373aa4e, so those four tests fail until I3c's first run changes the message; the fourth case of item 1 and the cases of item 3 pass.

**Models, by file and line** (at de53901): the helper `panics` (`written_change.rs:26`) and a test that asserts a panic's message (`:103`); in `written_state.rs`, `panics` (`:71`) and `state_of` (`:89`); in `written_rangeset.rs`, `Mark` (`:28-40`) and the comparators `Compared` (`:226`) and `CompareCalls` (`:379`); in `values.ts`, `out` and `tryIt` (`:6-7`), the class `M` (`:62`) and the compare case at `:81-83`. Read only these, the plan's sentence of W5 and the two decisions' parts. Read nothing under `crates/ferrum-state/src/` but the signatures of `ChangeSet::of`, `compose`, `to_json`, `ChangeSpec`, `TransactionSpec`, `EditorState::update`, `Transaction::state`, `RangeSet::compare`, `RangeSet::of` and `RangeComparator`.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths test-writer` before this run: `crates/ferrum-state/tests/written_change.rs`, `written_state.rs`, `written_rangeset.rs`, `docs/parity/ferrum-state/written`, and in `docs/parity/ferrum-state/implementation.md` only your entry, appended at the end of "Changes to checks after their code" in the form of the entries there. Nothing else.

A fact that does not fit this card goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: what fails is exactly your four tests whose panic expects `Position 2` (three of item 1, the one of item 2), each with `Position 1` where it expects `Position 2`. Name each of your tests and whether it passes;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole.

**Budget.** 100,000 tokens (by `docs/workflow/README.md` §5: the card's sources about 25,000, the rules of `crates/**` about 18,000, lookups 30,000, own work 0.55; W3, of the same kind with a `values.ts` run, measured 104,000 of 100,000). At 150,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): conformance step 5 (e) W5, compose's D1 cases and RangeSet::compare's throw' -- <the commit paths you changed>`. Never `git add -A`.

**Report:** the checks' output; your tests by item, each with whether it passes and, if not, its message; the lines added to `values.out`; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (e), run W6: `from_json`'s message where a later read creates the field

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (e), run W6 (its sentence there, beginning "(W6) a `test-writer` run", is the work list; read only that sentence); the decision is `docs/decisions/ferrum-state.md` "I3c's merge, Q174 and the `from_json` escape" (its item 3 and its part "What I checked", the escape run in cm6). Written tests only; no change to the replayer.

**First,** open `crates/ferrum-state/tests/written_state.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` load only that way.

**The work**, in `written_state.rs`, each test with `// covers:` naming its rows (`state.cm6.016.d1` and the behaviors of `EditorState.fromJSON` and `Transaction.state` you find in `raw/behaviors.jsonl`; `// covers:` takes behavior and decision ids only) and a comment naming the record. `f` is a field of `number` with `create` 1, `update` the identity and no `from_json`; the JSON is `{doc: "ab", selection: {ranges: [{anchor: 0, head: 0}], main: 0}, f: 5}` and the fields `{f}`:
1. `EditorState::from_json` with the extensions `[f, c.of(Prec::highest(f.init(|_| 7)))]`, `c` a `Compartment`, reads `f` as 7; `update` with `c.reconfigure([])` returns a transaction whose `state()` panics with `Field "f" has no from_json function`.
2. The extensions `[Prec::highest(g)]`, `g` a field whose `create` reads `state.field(&f)`: `from_json` panics with the same message.

cm6's values: add both programs at the end of `docs/parity/ferrum-state/written/values.ts` under labels of their own beginning `W6 fromJSON` (cm6 throws a `TypeError`, `field.spec.fromJSON is not a function`, at `tr.state` in (1) and inside `fromJSON` in (2); the value before it, `f` read as 7, is cm6's too), name W6 in its header, and run the script again by its header's run line; the earlier lines of `values.out` must stay unchanged (`git diff docs/parity/ferrum-state/written/values.out` adds lines only). Ferrum's message where cm6 throws its `TypeError` is `state.cm6.016.d1`'s.

**Models, by file and line** (at fa9a6f5): in `written_state.rs`, `panics` (`:71`), `state_of` (`:89`), `plain_field` and the test `from_json_with_a_field_that_has_no_from_json_panics_with_ferrum_s_message` (`:221`), and a compartment test (`:378-400`); in `values.ts`, `out` and `tryIt` (`:6-7`) and the W5 block at its end. Read only these, the plan's sentence of W6 and the decision's parts. Read nothing under `crates/ferrum-state/src/` but the signatures of `EditorState::from_json`, `update`, `field`, `Transaction::state`, `StateField::define`, `StateFieldSpec`, `StateField::init`, `Compartment::of`, `reconfigure`, `Prec::highest`.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths test-writer` before this run: `crates/ferrum-state/tests/written_state.rs`, `docs/parity/ferrum-state/written`, and in `docs/parity/ferrum-state/implementation.md` only your entry, appended at the end of "Changes to checks after their code" in the form of the entries there. Nothing else.

A fact that does not fit this card goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: every test passes, yours included (the code raises this message at these calls already, by the I3c run's probe); a test of yours that fails is reported with its message, never changed to pass;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole.

**Budget.** 80,000 tokens (by `docs/workflow/README.md` §5: the card's sources about 15,000, the rules of `crates/**` about 18,000, lookups 30,000, own work 0.55; W5, of the same kind with seven cases, measured 95,200 of 100,000). At 120,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): conformance step 5 (e) W6, from_json'"'"'s message where a later read creates the field' -- <the commit paths you changed>`. Never `git add -A`.

**Report:** the checks' output; your tests, each with whether it passes and, if not, its message; the lines added to `values.out`; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (e), run W7: `replace_selection` on an undirectional range, and `update` given a `ChangeSet` of another length

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (e), run W7 (its sentence there, beginning "(W7) a `test-writer` run", is the work list; read only that sentence); the decision is `docs/decisions/ferrum-state.md` "I3d's merge, Q175 and two escapes" (its parts on the two escapes). Written tests only; no change to the replayer.

**First,** open `crates/ferrum-state/tests/written_state.rs` with the Read tool, and change every file with Edit or Write, not through the shell: the rules of `crates/**` load only that way.

**The work**, in `written_state.rs`, each test with `// covers:` naming its behavior or decision ids (`raw/behaviors.jsonl`, `raw/decisions.jsonl`; `// covers:` takes no other id) and a comment naming the record and the `raw/throws.jsonl` row it exercises (`change.ts:334` for (1); the rows of `change.ts:439`, `:487` and `:509` whose `public_entry` names `EditorState.update` for (2)):
1. `replace_selection("x")` on a state of `"abcd"` with `ALLOW_MULTIPLE_SELECTIONS` true and the selection `[cursor(0), undirectional_range(3, 1)]` panics with cm6's `Invalid change range <from> to <to> (in doc of length <n>)` message for the second range on the start document's length; the same on a document with a character outside ASCII before the range, its positions converted through the text (D1: Ferrum's positions are UTF-8 offsets; take them from the text beside the test, never as bare numbers).
2. `update` with two specs on `"abc"`, the first an insertion of `"x"` at 0: the second a `ChangeSet` of length 3 with `sequential` true, and one of length 4 with `sequential` false; each panics with `Mismatched change set lengths` (cm6 `mergeTransaction`, `mirrors/cm6/state/src/transaction.ts:310-320`).
3. `update` with one spec whose changes are a `ChangeSet` of length 4 on `"abc"`: cm6's outcome, the call that raises it (`update` or the transaction's `state()`) and its message, whatever they are. The test asserts cm6's outcome; a Ferrum outcome that differs is reported as a question, never made to pass by editing the test.

cm6's values: add the programs at the end of `docs/parity/ferrum-state/written/values.ts` under labels of their own beginning `W7`, name W7 in its header, and run the script again by its header's run line; the earlier lines of `values.out` must stay unchanged (`git diff docs/parity/ferrum-state/written/values.out` adds lines only). In cm6 a getter can build a value lazily (W6 found `tr.reconfigured` builds `tr.state`, `transaction.ts:237`): read in each program only what tells where cm6 throws.

**Models, by file and line** (at 0240db7): in `written_state.rs`, `panics` (`:71`), `field_of_one` and `json_with_f` (`:245-255`) and the W6 tests after them, `insertion_spec` (`:806`); in `values.ts`, `out` and `tryIt` (`:6-7`) and the W6 block at its end. Read only these, the plan's sentence of W7 and the decision's parts. Read nothing under `crates/ferrum-state/src/` but the signatures of `EditorState::create`, `update`, `replace_selection`, `EditorStateConfig`, `EditorSelection::create`, `SelectionRange::cursor`, `undirectional_range`, `ALLOW_MULTIPLE_SELECTIONS`, `ChangeSet::of`, `ChangeSpec`, `TransactionSpec`, `Transaction::state`.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths test-writer` before this run: `crates/ferrum-state/tests/written_state.rs`, `docs/parity/ferrum-state/written`, and in `docs/parity/ferrum-state/implementation.md` only your entry, appended at the end of "Changes to checks after their code" in the form of the entries there. Nothing else.

A fact that does not fit this card goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast`: name each of your tests and whether it passes; any other test failing is reported;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole.

**Budget.** 95,000 tokens (by `docs/workflow/README.md` §5: the card's sources about 17,000, the rules of `crates/**` about 18,000, lookups 30,000, own work 0.55; W6, of the same kind with two cases, measured 88,514 of 80,000). At 142,500, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): conformance step 5 (e) W7, replace_selection on an undirectional range and update given a change set of another length' -- <the commit paths you changed>`. Never `git add -A`.

**Report:** the checks' output; your tests, each with whether it passes and, if not, its message; the lines added to `values.out`; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (f), run W8: rule 11's lineage scope (Q180)

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (f), its last part ("*G5's two cases left after the attribution*"); the decision is `docs/decisions/ferrum-state.md` "2026-12-04 · Q179 and Q180: G5's two cases left after the attribution", Q180. The binding text is `plan.md` "Positions" rule 11, from "When no point range of the set has that byte length either". You change the replayer only; no written test of the API.

The case: G5's `rangeset:S87.F5018` (`docs/parity/ferrum-state/conformance/f/g5/rangeset-S87.F5018.json`, its trace `rangeset-S87.F5018-trace.txt`). After `set.update` (step 13) of a set `set.map` returned, the dump of the result holds a chunk whose `maxPoint` is 4 in cm6 and 6 in Ferrum: `update` reused the mapped chunk whole, and the point that gave it that size was dropped by the filter, so no point range of the updated set has 6 bytes and `max_point_back` writes 6 as Ferrum gave it.

**The work.**
1. In `max_point_back` (`crates/ferrum-state/tests/replay/rangeset/values.rs:708-757`, with its doc comment) and the set values that feed it, the scope rule 11 now names after the set: the set's lineage, the point ranges of the set and of every set the program obtained it from through the set arguments of the op that returned it (the receiver of `set.map` and `set.update`, each set of `set.join`, the set `set.nextLayer` reads), transitively, each range measured on the document of the set that holds it. The one-answer condition and the `char` rule apply to that scope as they do today; a value matching no point range of the lineage is written as Ferrum gave it. A chunk read from a set (`ChunkV`, `values.rs:400-406`) takes the lineage of the set it was read from. The call sites are `rangeset/sets.rs:507`, `:578`, `:644`, `:651`, `:801`; the ops that return a set from sets are `set_join`, `set_map`, `set_update` with `update_call`, `set_next_layer` (`sets.rs:247-487`); sets are built by `set_value` and `set_value_of` (`values.rs:789-797`), and `SetV` is at `values.rs:359-366`. How a set holds its lineage is yours.
2. Literal tests in `crates/ferrum-state/tests/replay/rules.rs`, in the form of the tests there: this case's shape (a mapped chunk keeping the size of a point a filter dropped) giving cm6's 4; a value that matches no point range of the lineage, written as Ferrum gave it; a lineage whose point ranges of that byte length differ in cm6's unit, giving no counterpart `char`. The existing literal tests of rule 11 are in `values.rs:860-898` (`doc_agreement`); keep them passing, and change them only where item 1 changes the function's signature, saying so in your entry.
3. Your entry at the end of `docs/parity/ferrum-state/implementation.md` "Changes to checks after their code", in the form of the entries there, with rule 11 as its rule and Q180 as its decision.

**Read** only: rule 11 in `plan.md` "Positions"; the decision's Q180 part; `values.rs:355-420` and `:700-898`; `sets.rs:240-520` and `:560-660`, `:790-805`; the last 80 lines of `rules.rs` as the model of a literal test. Do not read the other replayer modules whole. `crates/ferrum-state/src/` is not yours to read beyond signatures, and `rangeset.rs`'s `__test` items (`Chunk`, `same_range_set`) only as far as you call them.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths test-writer --commit <your commit>` after this run: `crates/ferrum-state/tests/replay` and, in `docs/parity/ferrum-state/implementation.md`, only your entry. Nothing else.

A fact that does not fit this card goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --no-fail-fast` before your change and after it: the same tests pass, and the replay's results per fixture are unchanged (`target/replay/ferrum-state/report.jsonl`: give the counts per chunk before and after, and every fixture whose result changes, which must be none);
- the G5 case: `FERRUM_REPLAY_FIXTURES=.scratch/conformance/ferrum-state/fresh FERRUM_REPLAY_CHUNKS=rangeset cargo test -q -p ferrum-state --features __test --test replay` before your change and after it: `rangeset:S87.F5018` goes from `mismatch` to `equal` or `part`, and give every other case of that chunk whose result changes (the report is written to the same `report.jsonl`; run the committed replay last, so that the file it leaves is the committed one's);
- `python3 tools/conf_check.py ferrum-state tests`, passing whole.

**Budget.** 125,000 tokens (`docs/workflow/README.md` §5 "Budgets": about 31,000 of base with the rules of `crates/**` and this section, about 60,000 read with the runs' output and the role's lookups, its work 0.55 of that). At 187,500, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): conformance step 5 (f) W8, rule 11 lineage scope (Q180)' -- crates/ferrum-state/tests/replay docs/parity/ferrum-state/implementation.md`. Never `git add -A`.

**Report:** the checks' output, with the counts before and after and every changed result; where and how the lineage is held, with files and lines; the literal tests' names; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (g′), the checks: what runs W9a and W9b share

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (g′), item 1 (read that item whole, and "Its figure"): every finding line that step (g) left open is closed, and yours are those a check closes. Each input is a line of `docs/parity/ferrum-state/raw/conformance-<unit>.jsonl` given by file and line: read its `evidence` and `repro` first, they say what is left unasserted and give the case. The open lines are listed in `.scratch/conformance/ferrum-state/open-after-g.json`. You do not read `crates/ferrum-state/src/` beyond signatures and doc comments; a test of yours may fail at the current code where the row says Ferrum must change (the `implementer` run I4 changes it at the same time, in its own worktree): list it in the report with its row. Never weaken a test so that it passes.

**`// covers:` lines** follow `docs/workflow/implementation.md` §2 item 5 (amended by M50): a behavior id only where the test asserts that behavior whole; a test of one case names only the decision that case checks. The tests your run narrows are listed with the ids to drop and to keep; the doc comment of each names the check that asserts the dropped part (the fixtures or test the line's evidence names).

**Values** come from committed cm6 scripts in `docs/parity/ferrum-state/written/`, run as `npx tsx --tsconfig .harness/state/tsconfig.json docs/parity/ferrum-state/written/<script>.ts > docs/parity/ferrum-state/written/<script>.out`; each test's comment names the script and the label of its output line. A value with no cm6 counterpart is the row's decided one (`raw/decisions.jsonl`, `design.md` §5 for a message, compared whole). The two runs work at once: each writes only the scripts its section names.

**Shared working tree.** The other test-writer run edits other test files at the same time. Build and run only your own test targets (`cargo test -q -p ferrum-state --features __test --test <target> …`, `cargo clippy -p ferrum-state --features __test --test <target> …`); the orchestrator runs the whole suite at the merge. If `git commit` fails on `index.lock`, run it again.

**A question** (a row whose sentence the test cannot follow, a fact that does not fit this card) goes in your report in the shape of `CLAUDE.md` "Raising a question".

## Conformance step 5 (g′), run W9a: the checks of units `text` and `change`, with Q184's and Q187's tests

Read first "Conformance step 5 (g′), the checks: what runs W9a and W9b share" of this card.

**What binds.** Q184 and Q187 in `docs/decisions/ferrum-state.md` ("Q184, Q185 and C4's race", "Q186 and Q187"); D17 in `.claude/rules/decisions.md`; `design.md` §5's messages; `docs/workflow/implementation.md` §2 item 5.

**The work:**
1. *Q184*: two `#[ignore]`d tests, named for the memory they need, that reach `checked_text_length`'s panic (D17's text message) through `Text::append` and through `ChangeSet::apply` with both ends within `isize::MAX`, and between them kill both survivors of `src/text.rs:112:15` (`>` to `==`, `>` to `>=`): P1's program is `.scratch/conformance/ferrum-state/round/P1/probe/examples/big.rs` (about 6.5 GB and 11 s in a release build), or a cheaper one you find. Lines `conformance-text.jsonl:316`, `:317` to `:320`. With them, `add_length`'s arm `src/change.rs:916` (`conformance-change.jsonl:277`): `ChangeSet::of` with two insertions of a text above `isize::MAX / 2` at one position (C2r's `.scratch/conformance/ferrum-state/round/C2r/probe/examples/big916.rs`), in one of these tests or a third, ignored the same way.
2. *Q187*: three tests that `ChangeSet::of` panics with D17's change message (`design.md` §5): P2's case E (`of([insert "abc" at 5, delete 0..10], isize::MAX - 2)`, `.scratch/conformance/ferrum-state/round/P2/probe`), C2r's case (`.scratch/conformance/ferrum-state/round/C2r/probe/base.txt`, line `916 of max`: `of([delete 0..isize::MAX, insert "x" at 0], isize::MAX)`), and parts each within the bound whose composition up to a later part is not (the decision's case: insert "ab" at 5, insert "ab" at 3, delete 0..10, on `isize::MAX - 2`). `of` takes the length as a number: no memory needed.
3. *`WEAKER` tests that get the part no check asserts:* `conformance-change.jsonl:288` (`[big, 0, 0, big]`, a deletion beside a large total, cm6's value: `from_json([2^63-1024, 0, 0, 2^63-1024])` is Ok; closes the mutant `src/change.rs:901:53`, `:275`); `:289` (`ChangeSet::of` whose new length passes the bound though its length does not, e.g. `of({from 0, insert "x"}, isize::MAX)`, and `ChangeSet::map` at the bound); `conformance-text.jsonl:338` (`iter_range` with both bounds above `isize::MAX`); `:339` (`count_column` returning exactly `isize::MAX`, and `find_column`'s saturation: `find_column("\t\tx", usize::MAX, (1<<63)+1)` is 2 in cm6, a wrapping add gives 3).
4. *The other checks:* `Text ==` on texts whose trees share children, above 32 lines ending in a multi-byte character and above about 1,000 lines (mutants `src/text.rs:746:31` twice, `:748:34` twice, `conformance-text.jsonl:322`, `:323`, `:325`, `:326`), and on two texts of different length and the same line count, the shorter ending in an empty line (`:760:38`, `:327`); a range cursor whose first skip passes `to` from a start after 0 (`:1098:17`, `:335`); C1's probe inputs and repros are in `.scratch/conformance/ferrum-state/round/C1/probe/src/main.rs` and the lines' `repro`. `ChangeSet::iter_changed_ranges` on a set that holds its texts (`src/change.rs:534`, `conformance-change.jsonl:276`): its calls are the description's (C2r's probe gives them for 3 sets with both values of `individual`).
5. *`WEAKER` tests narrowed, no new assertion* (all in `written_change.rs`; drop / keep, from each line's evidence):
   - `:4` `readers_return_err_for_numbers_outside_the_domain`: keep `state.cm6.160.d1`; drop `state.cm6.156.d2`, `state.ChangeDesc^fromJSON.B3`, `state.ChangeSet^fromJSON.B3`, `state.ChangeDesc.length.B2`, `state.ChangeDesc.newLength.B2`, `state.SelectionRange^fromJSON.B3`, `state.EditorSelection^fromJSON.B3`, `state.EditorSelection.map.B6`;
   - `:278` to `:281`, the four `compose_*` tests of Q173: keep `D1`; drop `state.ChangeSet.compose.B3`;
   - `:282` `compose_with_an_unchanged_section_of_length_0_panics_although_the_lengths_are_equal`: keep `state.cm6.156.d2` (the decision its case checks); its doc comment names F5452 to F5455 and F5458 for the `mapSet` half;
   - `:283` `iter_changed_ranges_on_a_set_that_holds_no_text_for_an_insertion_panics`: keep `state.ChangeDesc.iterChangedRanges.B4`; drop `state.ChangeSet.invert.B3`;
   - `:284` `of_given_a_set_that_holds_no_text_for_an_insertion_panics_where_cm6_reads_the_text`: drop `state.ChangeSet.invert.B3`; keep the decision row of the panic it asserts (find it in `raw/decisions.jsonl` by the message);
   - `:285` `json_readers_read_an_integral_float_as_cm6_reads_it` and `:286` `json_text_parsed_by_serde_json_reads_a_float_literal_as_json_parse_does`: keep `state.cm6.160.d1`; drop `state.ChangeDesc^fromJSON.B3`, `state.ChangeSet^fromJSON.B3`;
   - `:287` `selection_range_from_json_reads_the_nearest_double`: keep `state.cm6.160.d1`; drop `state.SelectionRange^fromJSON.B3`;
   - `:290` `of_with_a_range_beyond_the_document_panics_for_every_bound`: keep `D17`; drop `state.ChangeSet^of.B6`;
   - `:291` `map_pos_and_touches_range_take_every_bound`: keep `state.ChangeDesc.mapPos.B6`, `D17`; drop `state.ChangeDesc.touchesRange.B2`.

**Read:** the lines named; `crates/ferrum-state/tests/written_text.rs` and `written_change.rs` (open `written_change.rs` first with the Read tool: the rules of `crates/**` load only that way); `docs/parity/ferrum-state/written/values.ts` and `values.out`; the probes named, each where its case is; signatures and doc comments of `src/text.rs`, `src/change.rs`, `src/column.rs` as needed.

**Write:** tests in `crates/ferrum-state/tests/written_text.rs` and `written_change.rs`; cm6 values in `docs/parity/ferrum-state/written/values.ts` and `values.out` (yours alone in this step); your entry for `docs/parity/ferrum-state/implementation.md` "Changes to checks after their code", in the form of the entries there, written to `.scratch/conformance/ferrum-state/gprime/W9a-entry.md` (W9b writes that file now; the orchestrator adds yours at the merge).

**Do not write:** `crates/ferrum-state/src/`, `crates/ferrum-state/tests/replay/`, the other test files, `raw/`, `fixtures/`, `docs/decisions/`, `implementation.md`.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --features __test --test written_text --test written_change` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --test written_text --test written_change`: list every failing test with the row that says Ferrum must change; then the ignored ones, once each, in a release build (`cargo test --release … -- --ignored <name>`), with their time and peak memory (`python3 -c 'import resource, subprocess, sys, time; t = time.time(); r = subprocess.run(sys.argv[1:]).returncode; print(f"{time.time() - t:.1f} s, peak {resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss // 1024} MiB, exit {r}")' cargo test --release …`; the sandbox has no `/usr/bin/time`), and once each under each survivor of `src/text.rs:112:15` applied by hand to a copy of the crate under `.scratch/conformance/ferrum-state/gprime/W9a/` (never to `src/`): each mutant must fail one;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole.

**Budget.** 140,000 tokens (M50, plan step 5 (g′) "Its figure"). At 210,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): conformance step 5 (g′) W9a, the checks of text and change' -- crates/ferrum-state/tests/written_text.rs crates/ferrum-state/tests/written_change.rs docs/parity/ferrum-state/written/values.ts docs/parity/ferrum-state/written/values.out`. Never `git add -A`.

**Report:** the checks' output (failing tests with their rows; the ignored tests' time, memory and the mutant runs); per item, the tests written or narrowed (name) and the lines each closes; each value no script gave, with its source; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (g′), run W9b: the checks of units `rangeset`, `facet` and `state`, with Q186's change to the replayer and Q185's test

Read first "Conformance step 5 (g′), the checks: what runs W9a and W9b share" of this card.

**What binds.** Q185 and Q186 in `docs/decisions/ferrum-state.md` ("Q184, Q185 and C4's race", "Q186 and Q187"); `plan.md` "Positions" rule 11 as Q186 amended it; `docs/workflow/implementation.md` §2 item 5 and "Changes to checks after their code"; `raw/decisions.jsonl` rows `state.cm6.017.d2`, `state.cm6.190.d3`.

**The work:**
1. *Q186, rule 11's first scope for a chunk of a set that `set.map` returned* (or a layer of one `set.nextLayer` reads): the chunk and every layer below it, the one-answer condition applied to that whole scope; other sets keep chunk first. A change of checks in `crates/ferrum-state/tests/replay/` (where rule 11 is implemented: find it by the rule's number in the replayer's comments), with literal tests of S57.F5063's shape (the chunk's `maxPoint` gives `char`), of a chunk `set.update` rebuilt from such a set (chunk first: the same case's updated set gives 4), and of a map-built chunk whose own and lower points of that byte length agree in cm6's unit (converted). Line `conformance-rangeset.jsonl:295` (T2's, `g5:rangeset:S57.F5063`) with T2's question (`git show 6c94713 -- docs/parity/ferrum-state/questions.md`, Q186). Predicted on S57.F5063: the chunk `maxPoint`s of `mapped.dump[3]` and `[4]` become `char`, every other value as before, the case `part` with no mismatch. Report the count of `maxPoint`s that move from compared to `char` on G5's fresh directory and on the committed fixtures (E97, E104), and the replay's counts before and after.
2. *Q185*: a test that `EditorState::from_json` returns `Err(Error::PositionNotOnCharBoundary(pos))` where its line's case says (`state.cm6.017.d2`); it fails until I4's fix merges.
3. *`WEAKER` tests that get the part no check asserts:* `conformance-facet.jsonl:27` (`b`'s value and that both states hold the same list, cm6 `facet.ts:180-181`); `conformance-rangeset.jsonl:358`, `:360` (each span's `open_start`; the helper keeps it); `:363`, with the mutants `src/rangeset.rs:545:9` and `:1245:9` (`:344`, `:349`): a set and an unfinished builder of 20,000 layers dropped on a 64 KiB stack (`std::thread::Builder::stack_size`); `:364` to `:366`, with the mutants `:45:13` twice and `:45:41` (`:341` to `:343`): a `from` above `isize::MAX` with a `to` at or below it, and a range at `isize::MAX` stored.
4. *The other checks:* `RangeSet::eq` on sets that differ only at a point at `to` (`src/rangeset.rs:934:26`, `:348`); `state.cm6.190.d3`'s case with its decided result (`src/rangeset.rs:1857:16`, `:353`); a facet read without a provider after 5,000 definitions (`src/state.rs:94:42`, `conformance-state.jsonl:438`); `Annotation::value` for an annotation of another type (`src/transaction.rs:53:12`, `:426`).
5. *`WEAKER` tests narrowed, no new assertion* (all in `written_state.rs`; drop / keep, from each line's evidence):
   - `conformance-state.jsonl:448` `a_transaction_from_a_state_whose_build_panicked_panics_when_its_state_is_built`: keep `state.cm6.100.d2`; drop `state.Transaction.state.B10`;
   - `:451` `to_json_then_from_json_splits_again_a_line_that_holds_a_separator`: keep `state.cm6.017.d1`; drop `state.EditorState^fromJSON.B7`;
   - `:453` to `:455`, the three `a_state_kept_from_a_panicked_build_is_freed_with_its_transaction_when_*` tests: keep `state.cm6.036.d1`; drop `state.Transaction.state.B11` (F8421 replays it whole).

**Read:** the lines named; `crates/ferrum-state/tests/written_rangeset.rs`, `written_facet.rs`, `written_state.rs` in the parts you change (open one first with the Read tool: the rules of `crates/**` load only that way); the replayer's rule 11 and the functions it calls; `docs/parity/ferrum-state/written/facet.ts`, `state.ts`, `layers.ts` and their outputs; signatures and doc comments of `src/rangeset.rs`, `src/facet.rs`, `src/state.rs`, `src/transaction.rs` as needed.

**Write:** tests in `crates/ferrum-state/tests/written_rangeset.rs`, `written_facet.rs`, `written_state.rs`; the replayer's change in `crates/ferrum-state/tests/replay/`; cm6 values in `docs/parity/ferrum-state/written/facet.ts`, `state.ts`, `layers.ts` and their outputs, or a new `written/gprime.ts` with its output (never `values.ts`, W9a's); one entry under `docs/parity/ferrum-state/implementation.md` "Changes to checks after their code" for this run, listing every changed check file.

**Do not write:** `crates/ferrum-state/src/`, `written_text.rs`, `written_change.rs`, `written/values.ts`, `raw/`, `fixtures/`, `docs/decisions/`.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --features __test --test written_rangeset --test written_facet --test written_state --test replay` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --test written_rangeset --test written_facet --test written_state --test replay`: list every failing test with its row (Q185's until I4 merges); the replay's counts before and after your change, and `python3 tools/impl_check.py ferrum-state left-out-diff <before report> <after report>` (save the report before as `.scratch/conformance/ferrum-state/gprime/W9b/report-before.jsonl`): every entry it prints, against rule 11;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole.

**Budget.** 140,000 tokens (M50, plan step 5 (g′) "Its figure"). At 210,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git add` any new script, then `git commit -m 'test(ferrum-state): conformance step 5 (g′) W9b, the checks of rangeset, facet and state; Q186' -- crates/ferrum-state/tests/written_rangeset.rs crates/ferrum-state/tests/written_facet.rs crates/ferrum-state/tests/written_state.rs crates/ferrum-state/tests/replay docs/parity/ferrum-state/written/<the scripts and outputs you changed> docs/parity/ferrum-state/implementation.md`. Never `git add -A`.

**Report:** the checks' output (failing tests with their rows, the replay's counts, the left-out delta with each entry against rule 11, Q186's count of `maxPoint`s moved); per item, the tests written or narrowed (name) and the lines each closes; each value no script gave, with its source; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (g′), run W9c: the tests of the decisions that leave out every fixture of four behaviors (Q188)

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (g′) item 3, the paragraph "Q188 and M52" (read it whole). The gate `impl_check handoff` found four behaviors that no check that runs names: `state.SelectionRange^fromJSON.B3`, `state.EditorSelection^fromJSON.B3`, `state.EditorSelection.map.B6` and `state.Transaction.state.B10`. A decision leaves every fixture of each out of the replay (`state.cm6.160.d1` for the first three, `state.cm6.100.d2` for B10; `docs/parity/ferrum-state/fixtures/no-counterpart.jsonl`), so the written test of that decision is the one check that can name them, and run W9a and W9b took the ids off those tests. Your run puts each id back on a test that asserts the decided result on every part of the behavior's input class that Ferrum's types can hold. Who reads it: `handoff` and `tree` count a behavior as checked only through a `// covers:` line of a test that runs, and the consultant's verdict (step (i)) reads the gates; a `// covers:` line that names more than its test asserts is a `WEAKER` finding at item 4, so name an id only where the test asserts that class whole.

**What binds.** `docs/decisions/ferrum-state.md` "Q188"; `docs/workflow/implementation.md` §2 item 5 (as amended by M52: a behavior a decision leaves out whole is named by that decision's written test, which asserts the decided result on every part of the input class Ferrum's types can hold; the comparison against the patched cm6, G4, names no behavior); the rows `state.cm6.160.d1` and `state.cm6.100.d2` of `docs/parity/ferrum-state/raw/decisions.jsonl`; D12 and D13 in `.claude/rules/decisions.md`; the messages of `docs/parity/ferrum-state/design.md` §5, compared whole.

**The work:**
1. *`written_change.rs`*: a new test, split from `readers_return_err_for_numbers_outside_the_domain` (`:145`), with `// covers: state.cm6.160.d1, state.SelectionRange^fromJSON.B3, state.EditorSelection^fromJSON.B3, state.EditorSelection.map.B6`. It asserts `state.cm6.160.d1`'s `Err` and its message on every part of the three input classes a `serde_json::Value` can hold:
   - `SelectionRange::from_json`: a negative anchor, a negative head, a fractional anchor, a fractional head, and both at once (`change:F0476`'s `{"anchor": -4, "head": 1.5}`);
   - `EditorSelection::from_json`: one range and main -1 (`change:F0614`), two ranges and main 0.5 (`F0615`), no range and main -1 (`F0613`);
   - that `serde_json::Number::from_f64(f64::NAN)` is `None`: the reason NaN (`F0475`, `F5508`, `F5509`) is not an input a `Value` can hold.

   Its doc comment says that `map.B6`'s input, a selection with no range, is one no constructor gives: `from_json` refuses `F0613`'s (this test), and `EditorSelection::create` with no range panics (`create_with_a_main_index_beyond_the_ranges_panics`, `:198`). The cases the new test takes leave the old test.
2. *Doc comments that rest on a false fact*: `change:F0475` and `F0476` are not compared (both are left out by `state.cm6.160.d1`), and no compared fixture asserts these three behaviors. Correct the doc comment of `readers_return_err_for_numbers_outside_the_domain` (`:130-141`: "their compared fixtures assert each whole" for the three ids) and that of `selection_range_from_json_reads_the_nearest_double` (`:395-397`: "asserted by `readers_return_err_for_numbers_outside_the_domain` and the fixtures `change:F0475`, `F0476`"), so that each names the new test. Change no assertion of either.
3. *`written_state.rs`*: `a_transaction_from_a_state_whose_build_panicked_panics_when_its_state_is_built` (`:922`) names `state.Transaction.state.B10` again beside `state.cm6.100.d2`, and asserts every key of `state:F8400`'s and `F8401`'s output under the patched cm6 that its scenario observes. The patched outputs, from `python3 tools/oracle_patch.py ferrum-state against state.cm6.100.d2` at 0afbb03 (both `equal`; `.scratch/patches/ferrum-state/state.cm6.100.d2/against/state.jsonl`):
   - F8400: `created` Error "create failed"; `built` Error "A transaction cannot start from a state whose construction has not finished"; `newA`, `newB` Error "interp: unset variable ns" (the program's own variable, set only by the build that failed: no Ferrum counterpart); `keptA` 1; `keptB` Error "Cyclic dependency between fields and/or facets"; `log` `["create a", "create b"]`.
   - F8401: `created` Error "create failed"; `built` Error "A transaction cannot start from a state whose construction has not finished"; `newA`, `newN`, `next` Error "interp: unset variable ns"; `log` `["create a", "create b"]`.

   So the test asserts, in both cases, the panic with the row's whole message where `built` is read, and in F8400's case `kept.field(&a) == 1` and `kept.field(&b)` panicking with "Cyclic dependency between fields and/or facets" (T3's probe gave both: `raw/conformance-state.jsonl:448`, `repro`); and `log` where the test can record it (the fields' `create` calls). Its doc comment (`:915-917`) stops saying that the comparison against the patched cm6 names B10, and says which keys have no counterpart and why.

**Read:** `raw/conformance-change.jsonl:4`, `:287` and `raw/conformance-state.jsonl:448` (`evidence` and `repro`); in `crates/ferrum-state/tests/written_change.rs` (open it first with the Read tool: the rules of `crates/**` load only that way) the lines `:125-200` and `:385-410`; in `written_state.rs` the helpers `outcome` and `kept_after_a_panicked_build` and the lines `:895-960`; the rows `state.cm6.160.d1` and `state.cm6.100.d2`; `design.md` §5's messages of the JSON readers and of the panicked build; signatures and doc comments of `SelectionRange::from_json`, `EditorSelection::from_json`, `EditorSelection::create`, `EditorState::field` as needed.

**Write:** `crates/ferrum-state/tests/written_change.rs` and `written_state.rs`; your entry for `docs/parity/ferrum-state/implementation.md` "Changes to checks after their code", in the form of the entries there, to `.scratch/conformance/ferrum-state/gprime/W9c-entry.md` (the orchestrator adds it at the merge). No cm6 script is needed: the values above and the decided messages are the expected ones.

**Do not write:** `crates/ferrum-state/src/`, `crates/ferrum-state/tests/replay/`, the other test files, `docs/parity/ferrum-state/written/`, `raw/`, `fixtures/`, `docs/decisions/`, `implementation.md`.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --features __test --test written_change --test written_state` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --test written_change --test written_state`, every test passing (a failure is a finding for your report, with its row: never weaken an assertion);
- `python3 tools/impl_check.py ferrum-state tree`, passing whole: it now counts the behaviors no check names (from `fixtures/no-counterpart.jsonl`), and the four must leave its list;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole.

**Budget.** 80,000 tokens (plan step 5 (g′) item 3, "Q188 and M52"). At 120,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): conformance step 5 (g′) W9c, the tests of 160.d1 and 100.d2 name their behaviors (Q188)' -- crates/ferrum-state/tests/written_change.rs crates/ferrum-state/tests/written_state.rs`. Never `git add -A`.

**Report:** the checks' output; the tests written or changed (name), each id each now names and the cases that assert it; each key of F8400 and F8401 asserted or not, and why; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (g′), run W9d: the test of `state.cm6.160.d1` names `ChangeDesc`'s length behaviors (Q189)

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (g′) item 3, the paragraph "*Q189*" (read it whole). `state.ChangeDesc.length.B2` (negative or fractional section entries summed as numbers: `[-5,-1,1.5,2]` gives length -3.5 in cm6) and `state.ChangeDesc.newLength.B2` (any negative `ins`, not only -1, counts as an unchanged span: `[2,-3,1,-1]` gives newLength 3) have every fixture left out by `state.cm6.160.d1` (`change:F0015`, `F0016`, `F0019`; `docs/parity/ferrum-state/fixtures/no-counterpart.jsonl`). Their one `// covers:` line is on `json_readers_return_err_for_a_total_beyond_isize_max`, which asserts totals of numbers each in the domain, not their class; the cases of their class sit, one each, in `readers_return_err_for_numbers_outside_the_domain`, which does not name them. Your run makes that test assert the decided `Err` on every part of both classes and moves the two ids to it. Who reads it: `handoff` and `tree` count a behavior through a `// covers:` line of a test that runs; item 4's verifier reads whether the test asserts what its line names, and a line that names more than its test asserts is a `WEAKER` finding, which the verdict (step (i)) counts against the item.

**What binds.** `docs/decisions/ferrum-state.md` "Q189" (and "Q188", the rule it applies); `docs/workflow/implementation.md` §2 item 5 (a behavior a decision leaves out whole is named by that decision's written test, which asserts the decided result on every part of the input class Ferrum's types can hold); the row `state.cm6.160.d1` of `docs/parity/ferrum-state/raw/decisions.jsonl`; D12 and D13 in `.claude/rules/decisions.md`; the messages of `docs/parity/ferrum-state/design.md` §5, compared whole.

**The work**, in `crates/ferrum-state/tests/written_change.rs` only:
1. `readers_return_err_for_numbers_outside_the_domain` (`:148`, at d4c3dcd) asserts the reader's `Err` and its whole message on each case below; the cases it has now stay. The class includes how `serde_json` stores the number (`u64`, `i64`, `f64`), since the reader branches on it, hence the integer, float and beyond-`i64` forms.
   - `ChangeDesc::from_json` (`InvalidChangeDescJson`): a section's length negative as an integer (`F0016`'s `[-5, -1, 1.5, 2]` whole), as a float (`-5.0`) and beyond `i64` (`-1e19`); fractional (`1.5`) and negative fractional (`-0.5`). A section's inserted length negative other than -1: as an integer (`F0019`'s `[2, -3, 1, -1]` whole, and `-2`), as a float (`-3.0`), beyond `i64` (`-1e19`), and fractional (`-0.5`, `-1.5`); -1 stays an unchanged section, as now.
   - `ChangeSet::from_json` (`InvalidChangeSetJson`), whose `length` is the same getter: an unchanged part negative (`-2`), fractional (`2.5`) and negative fractional (`-0.5`); a replaced length negative (`[-1, "x"]`) and fractional (`[1.5, "x"]`); `F0320`'s `[-2, [1.5, "x"]]` whole.
   - `serde_json::Number::from_f64` is `None` for NaN, `f64::INFINITY` and `f64::NEG_INFINITY`: the reason `F0015`, `F0237`, `F0239` and `F0322` are no input.

   Its `// covers:` line becomes `// covers: state.cm6.160.d1, state.ChangeDesc.length.B2, state.ChangeDesc.newLength.B2`. Its doc comment stops saying that the totals test names the two behaviors, and says the test names them because the row leaves out every fixture of each (Q188, Q189).
2. `json_readers_return_err_for_a_total_beyond_isize_max`'s `// covers:` line (`:458`, at d4c3dcd) keeps `state.cm6.160.d1` alone; change none of its assertions.

**Read:** in `written_change.rs` (open it first with the Read tool: the rules of `crates/**` load only that way) the lines `:120-200` and `:440-480`; the row `state.cm6.160.d1`; `design.md` §5's messages of the JSON readers; the behaviors' texts in `raw/behaviors.jsonl` if the card's quotes do not suffice; signatures and doc comments of `ChangeDesc::from_json` and `ChangeSet::from_json` as needed.

**Write:** `crates/ferrum-state/tests/written_change.rs`; your entry for `docs/parity/ferrum-state/implementation.md` "Changes to checks after their code", in the form of the entries there (the last one, W9c's, is a model), to `.scratch/conformance/ferrum-state/gprime/W9d-entry.md` (the orchestrator adds it at the merge). No cm6 script: the expected results are the row's `Err` and messages.

**Do not write:** `crates/ferrum-state/src/`, `crates/ferrum-state/tests/replay/`, the other test files, `docs/parity/ferrum-state/written/`, `raw/`, `fixtures/`, `docs/decisions/`, `implementation.md`.

**The machine.** A `cargo mutants` run is going on a copy of the tree; it does not read your files, and your builds only share the CPU with it. Build and test only your target.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --features __test --test written_change` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --test written_change`, every test passing (a failure is a finding for your report, with its row: never weaken an assertion);
- `python3 tools/impl_check.py ferrum-state tree`, passing whole, with the two behaviors named;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole.

**Budget.** 65,000 tokens (plan step 5 (g′) item 3, "*Q189*"). At 98,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): conformance step 5 (g′) W9d, the test of 160.d1 names ChangeDesc length and newLength B2 (Q189)' -- crates/ferrum-state/tests/written_change.rs`. Never `git add -A`.

**Report:** the checks' output; each case asserted, by class and form; each id each of the two tests now names; the questions; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (g′) item 5, run W10: the open test lines of (g′), two doc comments, and the replayer's mapped arms

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (g′) item 5, the entry "`W10`" (read it whole). Item 4's verifiers left lines whose test names more than it asserts (`WEAKER`), or a case no test runs (`FINDING`); each is closed by a test that asserts the case, or by a `// covers:` line narrowed to what its test asserts whole. Each input is a line of `docs/parity/ferrum-state/raw/conformance-<unit>.jsonl` given by file and line: read its `evidence` and `repro` first, they say what is left unasserted and give the case. Who reads it: `round d382827 … --as g2prime` (step (g′) item 5, after your merge) reads your diff again, and a verifier reads the lines it lists; `handoff` and `tree` count a behavior only through a `// covers:` line of a test that runs. The `implementer` run I5 changes `crates/ferrum-state/src/` at the same time in its own worktree; no test of yours depends on its change.

**What binds.** `docs/workflow/implementation.md` §2 item 5 (as amended by M50 and M52: a behavior id on a `// covers:` line only where the test asserts the behavior on its whole input class; a behavior a decision leaves out whole is named by that decision's written test); the rows of `docs/parity/ferrum-state/raw/decisions.jsonl` named below; D12, D13, D17 in `.claude/rules/decisions.md`; the messages of `docs/parity/ferrum-state/design.md` §5, compared whole; `plan.md` "Positions", rule 11 as Q186 amended it, for the replayer's tests.

**Values** come from cm6 scripts you commit in `docs/parity/ferrum-state/written/`, in the form of `written/gprime.ts` (a header with its run line; one output line `<label> => <json>` per value): `g2prime.ts`, run as `npx tsx --tsconfig .harness/state/tsconfig.json docs/parity/ferrum-state/written/g2prime.ts > docs/parity/ferrum-state/written/g2prime.out`, and, for a row's decided value, `g2prime-patched.ts`, run as `python3 tools/oracle_patch.py ferrum-state run state.cm6.100.d2 docs/parity/ferrum-state/written/g2prime-patched.ts > docs/parity/ferrum-state/written/g2prime-patched.out` (`written/patched.ts` is a model). Each test's comment names the script and the label. A value with no cm6 counterpart is the row's decided one. Never edit the other scripts or their outputs.

**The work:**
1. *`conformance-text.jsonl:338`*: the `// covers:` line of `text_iter_range_takes_a_bound_beyond_every_position` (`written_text.rs:380`) keeps `D17`; its doc comment says that `state.Text.iterRange.B2` is asserted whole by the compared fixtures `text:F1017`, `F1020`, `F1022`, `F1517`, `F1518`. No assertion changes.
2. *`conformance-text.jsonl:339`*: `a_column_beyond_isize_max` (`written_text.rs:396`) keeps `state.cm6.216.d2` alone. `state.countColumn.B6` and `state.findColumn.B7` go on the tests of `state.cm6.216.d1` (`a_tab_size_of_zero_panics`, `:81`; `a_tab_size_of_zero_panics_on_a_string_without_a_tab`, `:101`; the row was corrected by M55: read its `decision` and `behaviors`), which assert its panic, with the whole message, on every function (`count_column`, `find_column`, `try_find_column`) and every string shape the row lists; add what is missing.
3. *`conformance-state.jsonl:448`*: `a_transaction_from_a_state_whose_build_panicked_panics_when_its_state_is_built` (`written_state.rs:949`, helper `kept_after_a_panicked_build` `:892`): in F8401's case read the kept state's facet `n` (the provider P after `b`, whose getter runs on demand) and the log after it; the expected values from `g2prime-patched.ts` (the line's `repro`: Ferrum gives `[7]` and the log gains `get P`; take cm6's, not these). The helper may return `n`.
4. *`conformance-state.jsonl:453`*: in `a_state_kept_from_a_panicked_build_is_freed_with_its_transaction_when_a_field_kept_a_clone_of_it` (`written_state.rs:1218`), or a test beside it naming `state.cm6.036.d1`, assert the row's clause "a state that copy's state() builds is the copy's, and the transaction's own next state() builds again": the line's `repro` gives the case (T3's probe, `.scratch/conformance/ferrum-state/round/gprime/T3/wprobe/src/main.rs`, case 2); the expected result is the row's (deviation-b, no cm6 value).
5. *`conformance-state.jsonl:465`*: `from_json_with_a_selection_position_inside_a_character_is_an_error` (`written_state.rs:1341`) asserts the rest of `state.cm6.017.d2`'s result: the first position inside a character in the order `create` checks them (ranges in order, anchor before head), `SelectionOutsideDocument` checked first when a position beyond the document is also present, and a document with a line separator, read as `create` splits it. The line's `repro` lists inputs (T3's probe, case 3); the expected results are the row's (deviation-c, no cm6 value).
6. *`conformance-state.jsonl:469` and `:470`* (a branch and a line of `src/state.rs` no test reaches): a test of a transaction whose selection holds `state.SelectionRange.map.B10`'s range from 4 to 1 on a new document of length 3, as the line's `repro` builds it; its expected selection and document from `g2prime.ts` (cm6 keeps the range; take cm6's run, not the line's deduction). Its `// covers:` line names only what it asserts whole (`implementation.md` §2 item 5); if no id fits, it has none, and the report says so. `round --close g2prime` closes the two lines when the coverage reaches them.
7. *`conformance-rangeset.jsonl:371`*: `RangeSet::compare` and `RangeSet::eq` over a range and a point ending at exactly 1e9 give cm6's values for 1e9 + 1 (`state.cm6.190.d3`): the line's `repro` gives the cases (compare `[v 0-1e9]` with `[w 0-1e9]` and `[r 1-2, P 5-1e9]` with `[r 1-2, Q 5-1e9]` through `ChangeSet::empty(10)`; `eq` of the point sets to 10 and to 4); the values from `g2prime.ts` with the end 1e9 + 1 (`.scratch/verify-gprime-T2/eq.ts` is T2's script for them). In `spans_over_a_range_ending_at_1e9_gives_cm6_s_result_for_an_end_above_it` (`written_rangeset.rs:724`) or a test beside it naming `state.cm6.190.d3`.
8. *Two doc comments that cite checks which do not assert the case* (item 4's run T1): the comment of `of_with_a_range_beyond_the_document_panics_for_every_bound` (`written_change.rs:563-566`) names `change:F0281`, `F0284` and `F6074` as compared, and the replay leaves them out (by type, type and `char`); the comment of `selection_readers_return_err_for_every_number_outside_the_domain` (`written_change.rs:249`) cites `selection_range_from_json_of_another_shape_is_err` (`:397`) for a null anchor, which that test does not assert. Each comment names the check that asserts the case (find it in `fixtures/no-counterpart.jsonl` and the report of `cargo test … --test replay`, `target/replay/ferrum-state/report.jsonl`, read by fixture id), or the case is asserted where the comment says.
9. *The replayer's mapped arms* (`gprime/T2r`, `conformance-state.jsonl:471`, `evidence` part (3)): `set_next_layer` (`tests/replay/rangeset/sets.rs:481`) and `set_chunk` (`sets.rs:541`) carry the `mapped` flag of rule 11, and no literal test or fixture asserts it (deleting either arm passes every test of `tests/replay/rules.rs`; the fixtures with `set.nextLayer`, `chunk.maxPoint` or `set.chunkStats` are all on ASCII documents). Add literal tests beside `rule_a_max_point_of_a_map_built_chunk_is_measured_with_the_layers_below_it` (`rules.rs:1182`), on `rangeset:S57.F5063`'s steps (`docs/parity/ferrum-state/conformance/g5/rangeset-S57.F5063.json`): `set.nextLayer` four times then `set.dump`, and `set.chunk` with `chunk.maxPoint` on layers 3 and 4, their cm6 output from `g2prime.ts` (T2r's probe gave `part` with four `char` entries). Before you commit, see each test fail with the arm it guards deleted (or `mapped: false`), then restore the arm.

**Read:** the eight lines' `evidence` and `repro` (`raw/conformance-text.jsonl:338`, `:339`; `raw/conformance-state.jsonl:448`, `:453`, `:465`, `:469`, `:470`, `:471`; `raw/conformance-rangeset.jsonl:371`); each test file at the lines named (open it first with the Read tool: the rules of `crates/**` load only that way); the rows `state.cm6.216.d1`, `.216.d2`, `.100.d2`, `.036.d1`, `.017.d2`, `.190.d3`; `design.md` §5's messages as needed; `tests/replay/rules.rs` `:975-1230` and `tests/replay/rangeset/sets.rs` around `:481` and `:541`. `crates/ferrum-state/src/` is not yours to read beyond signatures and doc comments. The replay reports are 2 to 11 MB: read them by fixture id, never whole.

**Write:** `crates/ferrum-state/tests/written_text.rs`, `written_state.rs`, `written_change.rs`, `written_rangeset.rs`, `tests/replay/rules.rs` (tests only: no change of the replayer's code); `docs/parity/ferrum-state/written/g2prime.ts`, `g2prime-patched.ts` and their outputs (new files: `git add` them); your entry for `docs/parity/ferrum-state/implementation.md` "Changes to checks after their code", in the form of the entries there, to `.scratch/conformance/ferrum-state/g2prime/W10-entry.md` (the orchestrator adds it at the merge).

**Do not write:** `crates/ferrum-state/src/`, the replayer's code under `tests/replay/` (only tests in `rules.rs`), the other test files and scripts, `raw/`, `fixtures/`, `docs/decisions/`, `implementation.md`.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --features __test --test written_text --test written_state --test written_change --test written_rangeset --test replay` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --test written_text --test written_state --test written_change --test written_rangeset --test replay`, every test passing (a failure is a finding for your report, with its row: never weaken an assertion);
- `python3 tools/impl_check.py ferrum-state tree`, passing whole;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole.

**Budget.** 130,000 tokens (plan step 5 (g′) item 5, "`W10`"). At 195,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): conformance step 5 (g′) W10, the open test lines of (g′) and the replayer mapped arms' -- <the files you changed>`. Never `git add -A`.

**Report:** the checks' output; for each of the nine items, the tests written or changed (name), the ids each now names, the cases asserted and the script label of each value; item 9's tests and the deletion each fails under; the questions, in the shape of `CLAUDE.md` "Raising a question"; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (g′) item 6, run W11: the second site of `state.cm6.190.d3`

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (g′) item 6, the entry "`W11`" (read it whole). The inputs are `docs/parity/ferrum-state/raw/conformance-rangeset.jsonl:371` and `:372` (run `g2prime/T1`): the two tests that name `state.cm6.190.d3` reach `findMinIndex`'s tie and not the row's second site, where `HeapCursor.forward` meets its ended cursor at 1e9 (`mirrors/cm6/state/src/rangeset.ts:702-706`). Read the lines' `evidence` and `repro` first. An `implementer` run, I6, changes a doc comment of `src/text.rs` at the same time, in its own worktree; you work in the main checkout, where `.harness/` runs your script. Who reads it: `round 9641806 … --as g3prime` lists the tests you change for the verifier run `g3prime/V1`; the orchestrator's probe `conformance/g3prime/heap-tie/` requires each of the two tests to fail when `src/rangeset.rs:1473` (`HeapCursor::forward`) panics where cm6 throws, and again when `find_min_index`'s tie (`:1860`) does.

**What binds.** `docs/workflow/implementation.md` §2 item 5 (a behavior id on a `// covers:` line only where the test asserts it on its whole input class); the row `state.cm6.190.d3` of `docs/parity/ferrum-state/raw/decisions.jsonl`; D17 in `.claude/rules/decisions.md`.

**Values** come from cm6 6.7.6 through `docs/parity/ferrum-state/written/values.ts` (its header gives its run line; one output line `<label> => <json>` per value, into `values.out`), with the end at 1e9 + 1, where cm6 does not throw. The values in `conformance-rangeset.jsonl:372`'s evidence are the verifier's: a check on your script's output, never its source.

**The work:** `spans_over_a_range_ending_at_1e9_gives_cm6_s_result_for_an_end_above_it` and `compare_and_eq_over_a_range_ending_at_1e9_give_cm6_s_result_for_an_end_above_it` (`tests/written_rangeset.rs`) each get the cases of the row's second site: `spans` of `[[r 1-2, P 5-1e9], [x 3-4]]` to 10 and to 999,999,999, and of the one set `[a 0-10, P 5-1e9, b 1-3]` (two layers); `compare` of each with `Q` for `P` over `ChangeSet::empty(10)`; `eq` to 4 and to 10. Ferrum's input has its end at exactly 1e9; the expected values are cm6's at 1e9 + 1.

**Read:** the two lines' `evidence` and `repro`; `tests/written_rangeset.rs` at the two tests (open it first with the Read tool: the rules of `crates/**` load only that way); the row `state.cm6.190.d3`; `written/values.ts`'s header and form. `crates/ferrum-state/src/` is not yours to read beyond signatures.

**Write:** `crates/ferrum-state/tests/written_rangeset.rs` (the two tests, or a test beside them naming the row); `docs/parity/ferrum-state/written/values.ts` and `values.out`; your entry for `docs/parity/ferrum-state/implementation.md` "Changes to checks after their code", in the form of the entries there, to `.scratch/conformance/ferrum-state/g3prime/W11-entry.md` (the orchestrator adds it at the merge).

**Do not write:** `crates/ferrum-state/src/`, other test files, `tests/replay/`, `raw/`, `fixtures/`, `docs/decisions/`, `implementation.md`.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --features __test --test written_rangeset` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --test written_rangeset --test cm6_rangeset`, every test passing (a failure is a finding for your report, with its row: never weaken an assertion);
- `python3 tools/impl_check.py ferrum-state tree` and `python3 tools/conf_check.py ferrum-state tests`, each passing whole.

**Budget.** About 80,000 tokens. At 120,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): conformance step 5 (g′) W11, the second site of state.cm6.190.d3' -- <the files you changed>`. Never `git add -A`.

**Report:** your commit; the checks' output; the cases added, each with its script label and value; the questions, in the shape of `CLAUDE.md` "Raising a question"; the two lines of `CLAUDE.md` "Reporting from a card".

## Conformance step 5 (i), run `i/T`: B8 leaves the covers of two tests that assert one case of it

**The step** is `docs/parity/ferrum-state/plan.md` "Conformance", step 5 (i), "First call", item 3 (read it whole). Two tests of `crates/ferrum-state/tests/written_facet.rs` name `state.Facet.compute.B8` in their `// covers:` line and assert one case of it each: `a_changed_dependency_runs_the_getter_and_compare_input_decides_whether_the_input_is_kept` (its line `:256`, at e699997; the record `raw/conformance-facet.jsonl:276`) and `getters_run_in_the_order_of_the_slots_and_a_dependency_check_stops_at_the_first_changed_one` (`:293`; `:277`). `docs/workflow/implementation.md` §2 item 5: a test of one case names no behavior that it does not assert whole. B8 stays named by its 73 fixtures that replay, which `impl_check tree` shows. The run `i/R` overturned no line, so this run has nothing else.

**The work**, in `crates/ferrum-state/tests/written_facet.rs` only:
1. Remove `state.Facet.compute.B8` from the `// covers:` lines of those two tests; a line left naming nothing is removed. The other tests that name B8 (`:156`, `:173`, `:205`) keep it. Change no assertion.
2. Where a test's doc comment says it covers or names B8, it says instead what case of cm6 it asserts (the comment as it stands names the cm6 program it compares: keep that).

**Read:** `written_facet.rs` (open it first with the Read tool: the rules of `crates/**` load only that way) lines `:240-330`; `implementation.md` §2 item 5.

**Write:** `crates/ferrum-state/tests/written_facet.rs`; your entry for `docs/parity/ferrum-state/implementation.md` "Changes to checks after their code", in the form of the entries there (the last one is a model), to `.scratch/conformance/ferrum-state/i/T-entry.md` (the orchestrator adds it at the merge).

**Do not write:** `crates/ferrum-state/src/`, `crates/ferrum-state/tests/replay/`, the other test files, `docs/parity/ferrum-state/written/`, `raw/`, `fixtures/`, `docs/decisions/`, `implementation.md`.

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --features __test --test written_facet` with zero warnings;
- `cargo test -q -p ferrum-state --features __test --test written_facet`, every test passing;
- `python3 tools/impl_check.py ferrum-state tree`, passing whole, with B8 named by its fixtures;
- `python3 tools/conf_check.py ferrum-state tests`, passing whole.

**Budget.** About 40,000 tokens. At 60,000, stop and report where you are; if your output is already committed and checked when you reach it, write your report.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): conformance step 5 (i) i/T, B8 leaves the covers of two one-case tests' -- crates/ferrum-state/tests/written_facet.rs`. Never `git add -A`.

**Report:** your commit; the checks' output; the two tests' `// covers:` lines and doc comments as they now stand; the questions, in the shape of `CLAUDE.md` "Raising a question"; the two lines of `CLAUDE.md` "Reporting from a card".
