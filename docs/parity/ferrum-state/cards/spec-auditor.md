# ferrum-state: spec-auditor card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/spec-auditor.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/spec-auditor.md`).

## Improvement delta step 3, batch B (`state.imp.016` with `.017`, `.002`, `.012`, `.021`, `.018`), run RB: their references

<!-- refs:planned docs/parity/ferrum-state/oracle/improvements/state.imp.016 docs/parity/ferrum-state/oracle/improvements/state.imp.016/patch docs/parity/ferrum-state/fixtures/improved/state.imp.016.jsonl docs/parity/ferrum-state/oracle/improvements/state.imp.017 docs/parity/ferrum-state/oracle/improvements/state.imp.017/patch docs/parity/ferrum-state/fixtures/improved/state.imp.017.jsonl docs/parity/ferrum-state/oracle/improvements/state.imp.002 docs/parity/ferrum-state/oracle/improvements/state.imp.002/patch docs/parity/ferrum-state/fixtures/improved/state.imp.002.jsonl docs/parity/ferrum-state/oracle/improvements/state.imp.012 docs/parity/ferrum-state/oracle/improvements/state.imp.012/patch docs/parity/ferrum-state/fixtures/improved/state.imp.012.jsonl docs/parity/ferrum-state/oracle/improvements/state.imp.021 docs/parity/ferrum-state/oracle/improvements/state.imp.021/patch docs/parity/ferrum-state/fixtures/improved/state.imp.021.jsonl docs/parity/ferrum-state/oracle/improvements/state.imp.018 docs/parity/ferrum-state/oracle/improvements/state.imp.018/patch docs/parity/ferrum-state/fixtures/improved/state.imp.018.jsonl -->

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 1, and the paragraph "What shows each improvement" before step 0: read both whole. Your six rows are in `docs/parity/ferrum-state/raw/improvements.jsonl`, in this order: `state.imp.016`, `state.imp.017`, `state.imp.002`, `state.imp.012`, `state.imp.021`, `state.imp.018`. For each row:
- its `better` says what Ferrum will do;
- its `reference` and its `note` say what your patch makes cm6 do;
- its `behaviors` are the only behaviors whose fixtures and tests may change.

The decision behind them is `docs/decisions/ferrum-state.md`, "The improvement delta's step 2". What the pilot and batch A taught is in the same file, "The pilot of `state.imp.001`" and Q202 to Q206.

What you commit is the expected value of everything that follows. The `test-writer` writes tests from your improved files, the `implementer` makes Ferrum equal to them, and the gates compare Ferrum with them. So a value your patch gets wrong becomes Ferrum's behavior. A value it changes outside a row's `behaviors` is caught by the tool and goes to the consultant as a question, never into the row.

Each row is done whole, item 1 to item 4, and committed before the next starts.

1. *The patch,* `docs/parity/ferrum-state/oracle/improvements/<row id>/patch`.
   - It is a unified diff of the harness's copy of cm6, with `cm6/state/src/<file>.ts` on both header lines (the form of `docs/parity/ferrum-state/oracle/patches/state.cm6.040.d1.patch`).
   - Make it with `diff -u --label cm6/state/src/<file>.ts --label cm6/state/src/<file>.ts <the original> <your copy>`. The original is `.harness/state/cm6/state/src/<file>.ts`; your copy goes under `.scratch/delta/step3/batch-b/<row id>/`.
   - It writes the row's `reference` and nothing else:
   - `.016`: `next` of `PartialTextCursor` (`mirrors/cm6/state/src/text.ts:507-510`) keeps a negative skip from becoming positive, as the row's `reference` writes it, with its mirror for a backward cursor.
   - `.017`: a skip is clipped by the bounds of the cursor's direction, `mirrors/cm6/state/src/text.ts:496` and `:507-510`, as its `reference` and `.016`'s `note` say. Its reference is written and run with `.016`'s change, so its patch holds both changes.
     - When `improve` fails on `.017` only on fixtures of `.016`'s behaviors, check them against `.016`'s improved file. If every one is there with the same output, write a question in your report and commit nothing of `.017`. Do the same when they are not all there.
     - Go on with `.002` either way.
   - `.002`: `makeCategorizer` (`mirrors/cm6/state/src/charcategory.ts:28-35`) matches `wordChars` per code point (`for (const ch of wordChars)`). The row's `note` names F0299.
   - `.012`: the `tabSize` facet's `combine` (`mirrors/cm6/state/src/state.ts:267`) throws `Invalid tab size 0` for 0. The row's `note` says when that happens: static inputs at `create` and at a reconfiguration, a dynamic input at its first read.
   - `.021`: `EditorState.fromJSON` (`mirrors/cm6/state/src/state.ts:222-229`) throws `Field "<name>" has no from_json function` for a name the JSON holds whose field's spec has no `fromJSON`, as the row's `note` gives the text.
   - `.018`: an empty file. The row changes no output (its `reference`, plan step 3 item 1).
2. *The improved fixtures:* `python3 tools/oracle_patch.py ferrum-state improve <row id>` (its docstring, and the `tools/README.md` row of `tools/oracle_patch.py`).
   - What the tool does:
     - It replays every committed fixture and runs every cm6 test of `docs/parity/ferrum-state/raw/tests.jsonl`, plain and under the patch.
     - It runs every committed script of `docs/parity/ferrum-state/written/` with the patch added (`scripts`, Q206).
     - It writes `docs/parity/ferrum-state/fixtures/improved/<row id>.jsonl`.
     - It fails on a changed fixture or test that names no behavior of the row.
   - It must end with no failure. When it fails outside the row's behaviors:
     - First check your patch against item 1.
     - A change that item 1 makes and the row does not name is a question in your report, with the fixture, its behaviors and the two outputs. Commit nothing of that row, and go on to the next row.
   - Report:
     - its counts per behavior and per chunk;
     - the decision rows it lists;
     - the cm6 tests it lists as changed, with their results;
     - per script of `docs/parity/ferrum-state/written/`, the labels whose line changes, the first label not reached, and the tests citing each, as it prints them.
   - A changed fixture that a row of the improvement's `decisions` lists in its `fixtures` is the case that decision kept and the improvement replaces. Add its behaviors to the row's `behaviors` in the same commit, and name them in your report (Q202).
3. *Each clause of `better`.*
   - Split the row's `better` into its clauses: a case it names, a flag value, a limit. For `.012`, "a static 0 at `create`", "at a reconfiguration" and "a dynamic 0 at its first read" are three. For `.016`, "a negative skip before the first `next`" is one, per direction.
   - For each clause, give one improved fixture of item 2 whose input is a case of it, or "none".
   - For a clause with "none", give the smallest program that shows it. Run it with `python3 tools/oracle_patch.py ferrum-state run <row id> <script.ts>` and again with `--plain`, and give both outputs. The `test-writer` writes a test from a script of that form (M69).
   - `.018` has one clause and no output that changes: give "none" and no program; G8 measures it.
   - Your scripts stay under `.scratch/delta/step3/batch-b/<row id>/`.
4. *The row's status:* in the same commit, `"status": "adopted"` in that row of `docs/parity/ferrum-state/raw/improvements.jsonl`, and no other field or row, except the `behaviors` of item 2.
5. *`.016` and `.017`'s model (M58, `.016`'s `note`).*
   - Rewrite `Model` in `docs/parity/ferrum-state/conformance/g3prime/text-next/probe.rs` to the arithmetic of `.017`'s patch. Each step of the model names the line of the patched `mirrors/cm6/state/src/text.ts` it follows, and its header says so.
   - Check the model against the patched cm6 with `oracle_patch run state.imp.017`, on a script that runs, on texts of "a", "é" and a line break, the cases `probe.rs` generates for `iter_range` in both directions. Compare positions in cm6's units with the model run in the same units. Give the count of cases and of differences.
   - Do not run `run.sh`: it compares the model with the crate, whose code is not made yet. It runs at the implementer's commit.
   - Commit `probe.rs` with `.017`'s reference.
6. *What each patch makes false,* in your report: you do not edit any decision row (the consultant call after your run does).
   - Give the rows of `docs/parity/ferrum-state/raw/decisions.jsonl` the tool lists, and the row's own `decisions` (`.016`: `state.cm6.225.d2`; `.017`: `state.cm6.225.d1`, `.225.d3`; `.002`: `state.cm6.167.d1`; `.012`: `state.cm6.216.d1`; `.021`: `state.cm6.016.d1`; `.018`: `state.cm6.229.d1`). For each, give the sentence of its text that no longer holds under the patch.
   - For each of those rows that lists fixtures or states a "Condition for the replayer", give the fixtures it lists and those whose calls meet the condition, each with whether the patch moves it (Q205; `state.cm6.225.d2` and `.225.d3` are the ones the plan expects).
   - Name each test of `crates/ferrum-state/tests/` that asserts a panic message, or calls a public item, that the row's `note` says the code removes (Q206). These are the panics of `state.cm6.225.d2` and `.d3` for `.016` and `.017`, and the later panics at `Transaction::state` and `field` for `.021`. Find them with `grep` on the message and the item's name.

**Read:**
- the plan's two paragraphs, the six rows, and their decision rows;
- `tools/oracle_patch.py`: the docstring, `patched`, `improve`, `scripts`, `run_script`;
- `mirrors/cm6/state/src/text.ts:470-520` (`PartialTextCursor`), `mirrors/cm6/state/src/charcategory.ts`, `mirrors/cm6/state/src/state.ts:215-275` (`fromJSON`, `tabSize`);
- `docs/parity/ferrum-state/conformance/g3prime/text-next/probe.rs` and its `run.sh`.

**Write:**
- `docs/parity/ferrum-state/oracle/improvements/<row id>/patch` for the six rows;
- `docs/parity/ferrum-state/fixtures/improved/<row id>.jsonl`, written by the tool and never by hand;
- the `status` and `behaviors` of the six rows in `docs/parity/ferrum-state/raw/improvements.jsonl`;
- `docs/parity/ferrum-state/conformance/g3prime/text-next/probe.rs`;
- scratch files under `.scratch/delta/step3/batch-b/`.

Nothing under `crates/`, and no committed fixture.

**Checks before each commit:** `python3 tools/oracle_patch.py ferrum-state improve <row id>` ends with no failure; `python3 tools/spec_check.py ferrum-state` ends with "checks passed"; `python3 tools/check_refs.py docs .claude tools --quiet` reports no finding in the files you wrote.

**Commit** each row alone, with explicit paths, on the current branch, without pushing:
- `git add -- docs/parity/ferrum-state/oracle/improvements/<row id> docs/parity/ferrum-state/fixtures/improved/<row id>.jsonl`;
- then `git commit -m 'spec(ferrum-state): improvement delta step 3 RB, the reference of <row id>' -- docs/parity/ferrum-state/oracle/improvements/<row id> docs/parity/ferrum-state/fixtures/improved/<row id>.jsonl docs/parity/ferrum-state/raw/improvements.jsonl`, with `docs/parity/ferrum-state/conformance/g3prime/text-next/probe.rs` added for `.017`.

Never `git add -A`.

**Report,** per row:
- the commit;
- the tool's counts and lists of item 2;
- item 3's clauses, with a fixture or "none", and for each "none" its program and the two outputs;
- for `.017`, item 5's count;
- item 6's lists.

Then questions in the shape of `CLAUDE.md` "Raising a question", and the two lines of `CLAUDE.md` "Reporting from a card".
