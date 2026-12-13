# ferrum-state: test-writer card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/test-writer.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/test-writer.md`).

## Improvement delta step 3, batch B, run TB2: the tests of `state.imp.016`, `.002`, `.012`, `.021`, `.018`

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 2.

**Batch B's rows** are five rows of `docs/parity/ferrum-state/raw/improvements.jsonl`. Read each line whole: `better` is the rule, and `behaviors` is what it moves. Each row is adopted, with its reference patch under `docs/parity/ferrum-state/oracle/improvements/<row id>/patch` and its improved file under `docs/parity/ferrum-state/fixtures/improved/`, which the replayer already compares.

**What does not change:**
- No cm6 test changes under any of the five patches (172 of 172 run equal), so nothing of `crates/ferrum-state/tests/cm6_*.rs` changes.
- No fixture is yours: the replayer compares them.

Every value below comes from cm6, plain or under the row's patch, run by the spec-auditors RB, RB2, RB3 and the consultant (`docs/decisions/ferrum-state.md`, Q209 to Q217). They are given in cm6's unit, UTF-16 code units. Convert each position to Ferrum's bytes as the crate's other written tests do. On an ASCII text the two are the same.

1. **A written test for each clause with no improved fixture.**
   - Its values come from a script you write and commit under `docs/parity/ferrum-state/written/`, in the form of `docs/parity/ferrum-state/written/crlf-without-extending.ts`. Its header names the test it feeds, the row, and the commands.
   - Run it with `python3 tools/oracle_patch.py ferrum-state run <row id> <script.ts>` into `<name>.out`, and with `run <row id> --plain` into `<name>-plain.out`. Your outputs must give the values below. A value that differs goes in your report as a question, and no test is written for it.
   - Each test asserts the patched values, and names its row, and only the row, in a `// covers:` line (as `crates/ferrum-state/tests/written_text.rs:913` does).
   - **`.016`, `TextIterator` over `iter_range`** (`crates/ferrum-state/tests/written_text.rs`):
     - On `["one","two","three"]`, `iterRange(10, 2)`:
       - `next(-1)` then `next(0)` gives "th", then "\n";
       - `next(-3)` then `next(0)` gives "th", then "\n";
       - `next(0)`, `next(5)`, `next(0)` gives "th", "e", the end;
       - `next(0)`, `next(100)` gives "th", the end.
       - Plain cm6 gives "thr" (or "three") first, and "tw" for the positive skip.
     - A range beyond the document:
       - "ab", `iterRange(0, 6)` with skips 0, 2, -2 gives "ab", the end, the end;
       - "aéb", `iterRange(6, 1).next(-2)` gives "éb" (plain "aéb");
       - "ab", `iterRange(3, 5)` with skips 0, -1 gives the end twice;
       - "é", `iterRange(1, 6)` with skips 1, -2 gives the end twice (plain: the end, then "é");
       - "éa", `iterRange(3, 1).next(-4)` gives "a" (plain "éa"). In Ferrum this is `iter_range(4, 2)` in bytes, where plain arithmetic cuts inside "é".
     - The panic that stays: a skip that ends inside a character, as `text:F1500` shows. Assert it with the crate's existing message for that panic. Find the message in the tests of `TextIterator::next`'s panics in `crates/ferrum-state/tests/written_text.rs`.
   - **`.002`, `EditorState::word_at` with `word_chars` "😀"** (`crates/ferrum-state/tests/written_state.rs`):
     - `word_at` 0 on "😃😃 x" is none, and `word_at` 2 is none (plain: `[0, 4]` both);
     - on "😀😀 x" it is `[0, 4]`;
     - the categorizer gives `Other` for U+1FA00 (plain `Word`);
     - U+20000 is `Word` with or without the row.
   - **`.012`, a tab size of 0** (`crates/ferrum-state/tests/written_state.rs`). The row's `note` says where Ferrum refuses it and with which message. Patched cm6 throws `Invalid tab size 0`:
     - for a static 0 at `create`;
     - at `tr.state` after a compartment reconfigured to 0;
     - at `tr.state` after `StateEffect.reconfigure` to 0;
     - at `tr.state` after `appendConfig` of `Prec.highest` 0;
     - for a dynamic 0 at `create`;
     - at `tr.state` for a dynamic value that becomes 0 at an update.
     
     These give a value with the row:
     - a 0 below a 2 gives 2;
     - `appendConfig` of 0 below 8 gives 8;
     - the `update` calls themselves return.
     
     Plain cm6 gives 0 wherever the patch throws.
   - **`.021`, the call that took it**: `fromJSON` with the JSON naming `f`, a field without `fromJSON`, and `Prec.highest(f.init(() => 7))` in a compartment panics at `from_json` with `Field "f" has no from_json function`. Plain cm6 gives `7`, and the update that empties the compartment then throws.
2. **The tests that cite a label whose line changes, and the tests the patch makes throw** (`.021`, in `crates/ferrum-state/tests/written_state.rs`). Apply the plan's item 2 rule: "a test citing a label whose line changes asserts the patched value, with a `// literal:` comment naming the row; a test whose input the patched run throws on, at the row's own check, before what the test asserts is removed where the row's improved fixtures or written tests already assert that throw on such an input, and otherwise asserts it". The cases:
   - `from_json_with_a_field_that_has_no_from_json_panics_with_ferrum_s_message` (`:222`): the label "fromJSON noFrom highest init" (`:235`) now throws `Field "f" has no from_json function` at `from_json`, where the test asserts 99 (`:238`).
   - `from_json_s_initializer_of_a_field_without_from_json_panics_at_tr_state_when_a_reconfiguration_removes_a_higher_init` (`:265`): `from_json` itself now panics, before the assertions at `:272` and `:277`.
   - `from_json_s_initializer_of_a_field_without_from_json_panics_when_another_field_s_create_reads_the_field` (`:288`): the same message, now from `from_json`'s own check.
   - Two labels of `docs/parity/ferrum-state/written/values.ts`, "… reconfigure: update" and "… tr.state", become `TypeError`s under the patch. Those are thrown by the script itself, which uses the state after `fromJSON` threw. They are not values of the patch, and no test asserts them.
   - Every behavior a removed test named stays named by a check that runs (`impl_check tree`).
3. **`.018`, the function cm6 lacks** (`crates/ferrum-state/tests/written_change.rs`): `ChangeDesc::as_json` and `ChangeSet::as_json` (the row's `note`). Write a `ferrum-only` written test that `serde_json::to_string(&desc.as_json())` equals `serde_json::to_string(&desc.to_json())` byte for byte, on the inputs of every fixture of `ChangeDesc.toJSON` and `ChangeSet.toJSON`. The fixtures are in `docs/parity/ferrum-state/fixtures/change.jsonl`, by `item_id` `state.cm6.159` (`ChangeDesc.toJSON`) and `state.cm6.144` (`ChangeSet.toJSON`); read them in the test, as `crates/ferrum-state/tests/replay/` reads fixtures, or list them.
4. **The G8 entry of `.018`** in `crates/ferrum-state/benches/g8.rs`: `change_desc.as_json.stringify`, beside `change_desc.to_json.stringify` (`:428`), timing `serde_json::to_string(&desc.as_json())` on the same inputs. The orchestrator adds its row to `docs/parity/ferrum-state/conformance/costs.jsonl` at its G8 run.

**Read:**
- the five rows, and the decisions "Q209" to "Q219";
- `docs/parity/ferrum-state/written/crlf-without-extending.ts` whole;
- `crates/ferrum-state/tests/written_state.rs:200-300`;
- `crates/ferrum-state/tests/written_text.rs:895-939`, and the tests of `TextIterator::next`'s panics there;
- `crates/ferrum-state/tests/written_change.rs`, around its tests of `to_json`;
- `crates/ferrum-state/benches/g8.rs:395-435`.

Read each with the Read tool first: the rules of `crates/**` load then, and bind your code (`.claude/rules/rust-crates.md`). `crates/ferrum-state/src/` is not yours to read.

**Write:**
- `crates/ferrum-state/tests/written_text.rs`, `crates/ferrum-state/tests/written_state.rs`, `crates/ferrum-state/tests/written_change.rs` and `crates/ferrum-state/benches/g8.rs`;
- your scripts and their outputs under `docs/parity/ferrum-state/written/`;
- your scratch under `.scratch/delta/step3/batch-b/tb2/`.

Nothing else.

A fact that does not fit this card goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before each commit.** The tests that fail at your base (the replay's 26 mismatches are the improved fixtures of batch B's rows, adopted with their code not written):

```
Run at 52cb108: python3 tools/impl_check.py ferrum-state row-gate
tests that fail at 52cb108, with the improvement rows each names: 1
        tests/replay.rs replay_fixtures: no improvement row
tests that name a --later row and pass: 0
```

- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test`, with zero warnings.
- `cargo test -q -p ferrum-state --features __test --test written_state --test written_change --test written_text`: every test passes except yours whose row's code is not written. Report each failure's message head.
- `cargo bench -p ferrum-state --bench g8 --no-run` builds.
- Each script, run again, gives its committed `.out` and `-plain.out` byte for byte.
- `python3 tools/impl_check.py ferrum-state tree` passes.

**Commit** item 1 alone, then items 2 to 4 together, with explicit paths, on the current branch, without pushing:
- `git commit -m 'test(ferrum-state): improvement delta step 3 TB2, the written tests of batch B' -- <the test files and the files under docs/parity/ferrum-state/written/>`;
- `git commit -m 'test(ferrum-state): improvement delta step 3 TB2, the tests .021 changes and .018s function' -- <the files>`.

Never `git add -A`.

**Report:**
- the checks' output and the two commits;
- the tests' names, with the lines they occupy;
- each failure on the current code;
- each removed test, with the check that still names its behaviors;
- the questions;
- the two lines of `CLAUDE.md` "Reporting from a card".
