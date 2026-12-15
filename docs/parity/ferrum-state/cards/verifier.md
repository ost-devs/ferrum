# ferrum-state: verifier card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/verifier.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/verifier.md`).

**What every run of step 4's round shares** (improvement delta, runs `delta/<run>`; each run's own part is its section below).

Written by the orchestrator from `docs/parity/ferrum-state/plan.md` "Improvement delta" step 4, which runs the verifiers of `conf_check round`'s runs as the conformance stage's step 5 (g) did, and from the decisions it cites (`docs/decisions/ferrum-state.md` "Q225 and Q226", "Q227"). Your assignment names your run (`delta/T1`, `delta/T3`, `delta/T4`, `delta/C1`, `delta/C2`, `delta/C4`, `delta/P1` to `delta/P4` or `delta/R`), whose section below adds what is yours, and your rows, `.scratch/conformance/ferrum-state/round/delta/<T1|C1|…>.jsonl`, written by the command of the `delta/step4/round.txt` row of `docs/parity/ferrum-state/conformance/README.md`.

**What it is for.** The crate's conformance verdict (`docs/parity/ferrum-state/conformance.md`) is restated on the code the improvement delta made: the floor of `@codemirror/state` 6.7.6 (`mirrors/cm6/state/`), and where an adopted row of `docs/parity/ferrum-state/raw/improvements.jsonl` changes a behavior, what that row says Ferrum does instead. Every row you get is a claim no one has read on this code: a test written in the delta, a `# Panics` text or a gate of `docs/parity/ferrum-state/conformance/panics-unreached.txt` whose code changed, a survivor or missed outcome of the delta's code, or a line that cites a test an adopted row removed. A wrong pass here stands in the restated verdict, and nothing after you reads it again. A finding you are unsure of is still written, with what you checked. You did not write the tests or the code, you fix nothing, and you decide nothing: where cm6's code, the specification and the decisions in force do not settle a point, the line is `UNVERIFIED` and the question goes in your report in the shape of `CLAUDE.md` "Raising a question".

**The code and the base.** The code is c7a83af; nothing under `crates/ferrum-state/` changed since (the tree is the working tree). The base is 619f903, the release mark of the floor: your rows are what changed between the two. Between them the delta made, one at a time, the rows of `raw/improvements.jsonl` whose `status` is `adopted`: `state.imp.001`, `.002`, `.003`, `.012`, `.013`, `.015`, `.016`, `.018`, `.019`, `.021`. In each row, `better` is what Ferrum does instead of cm6, `behaviors` are the only behaviors it may move, `decisions` the decision rows it rewrites, `reference` its patch and domain; why: `docs/decisions/ferrum-state.md`. A behavior a row changed is judged against the row: cm6 patched as the row says is its reference (`python3 tools/oracle_patch.py ferrum-state run <row> <your script.ts>`, and `--plain` for plain cm6), and `docs/parity/ferrum-state/fixtures/improved/<row>.jsonl` holds its improved fixtures. A line that a deviation row with a patch closes is judged on `docs/parity/ferrum-state/conformance/delta/step4/against.txt`, the check of record of those rows' fixtures, and on its written tests.

**Sources.**
- The decisions in force: `.claude/rules/decisions.md`, `.claude/rules/rust-naming-decisions.md`, `docs/parity/ferrum-state/design.md` (every section binds). **Your first read is `crates/ferrum-state/src/lib.rs` with the Read tool** (`limit` 20 is enough): a Read under `crates/` puts the first two files and `.claude/rules/rust-crates.md` (its "Annotations" say what a `// literal` comment and a `/// cm6 deviation:` line must cite) in your context once; a shell read (`sed`, `cat`, `grep`) of a crate file loads nothing, and runs that judged without these rules judged wrongly (M28).
- The rows of the specification: `docs/parity/ferrum-state/raw/inventory.jsonl`, `raw/behaviors.jsonl` (`text`, `hazards`, `cm6`, `fixtures`), `raw/decisions.jsonl` (keyed by `item_id`), `raw/tests.jsonl` (the cm6 cases).
- Ferrum: `crates/ferrum-state/src/`, `crates/ferrum-state/tests/` (`written_<unit>.rs`, `cm6_<file>.rs`, `tests/replay/`, `tests/recorder/`). cm6: `mirrors/cm6/state/src/` and `mirrors/cm6/state/test/`. A `cm6-researcher` can run cm6 in the harness to settle a behavior.
- The hazards that name a behavior, each with the fixtures, ported cases and written tests that name it now: `python3 tools/conf_check.py ferrum-state hazards <chunk> --groups <group>` (`group` in your rows names the group).
- Step 4's lists, from the whole-crate pass at the code (their rows in `conformance/README.md`): `docs/parity/ferrum-state/conformance/delta/step4/coverage2.txt` (lines no check reaches and branch outcomes missed), `delta/step4/mutants-missed.md` (82 missed, 77 hang, 0 timeout; a `hang` is caught and not yours), `delta/step4/panics-reach.txt`. The mutation dirs, read with the reruns in this order: `.scratch/conformance/ferrum-state/delta/step4/mutation`, `mutation-ctl`, `mutation-timeout`, `mutation-timeout-2`, `t3/mutation-timeout-3`. The base's pairs of `panics --reach`: `.scratch/conformance/ferrum-state/panics/reach-8b108ea.jsonl`.

The tests that fail at your base (the tests and code are c7a83af's at that commit):

```
Run at 5f2eaba: python3 tools/impl_check.py ferrum-state row-gate
tests that fail at 5f2eaba, with the improvement rows each names: 0
```

**Your rows,** by `part`:
- `test:added`, `test:changed`: a test fn added or changed since 619f903, judged as G2 (a test of `written_<unit>.rs`: it asserts the behavior its `// covers:` names, on the input class the behavior states, on the whole observable result; otherwise `WEAKER`, with what it leaves unasserted) or G3 (a test of `cm6_<file>.rs`: cm6's scenario and assertions, `EQUIVALENT`, or a difference only where a `// literal` comment gives a decided cause, `CHANGED`; otherwise `WEAKER`, `DIFFERENT` or `MISSING`). A test that holds an adopted row's behavior is judged against the row and its patched cm6, not plain cm6. A row with `"helper": true` is a helper: read it with the tests that call it; it has no line of its own. `change` says what changed: `added`, `body`, `covers` (its `// covers:` lines alone) or `none`.
- `removed-test` (T1, T4): a `test` line whose test an adopted row removed. It stays at its number, rewritten through `line` at its `ref` with the verdict `REMOVED`; its evidence names the row and the commit that removed the test, and the tests the crate defines now that hold the row's behavior. `line` refuses it unless the test is gone, the evidence names an `adopted` row and at least one test the crate defines now (Q227). No line of `raw/conformance-*.jsonl` is deleted, inserted or moved: other files cite them by number.
- `cites-removed` (T1, T4): a line whose evidence cites a removed test (`names`). Judged again on the tests that hold the behavior now, and written at its `ref`.
- `new:mutant`, `new:branch`, `new:line`: a survivor, a missed branch outcome or an uncovered line of the code that no line judges. A mutant is judged by running it: write a probe, a cargo package under `.scratch/delta/step4/<run>/probe` that depends on `ferrum-state` by path with the feature `__test` and prints one line per input, then run `python3 tools/conf_check.py ferrum-state mutant-probe <unit> --probe .scratch/delta/step4/<run>/probe` followed by the five mutation dirs above (`--timeout <s>` per run, default 900): it applies each mutant to a copy of the crate and prints `equal` or the first line that differs. Which inputs reach a mutant is your judgment. Each is a behavior no check forbids (`FINDING`, with the input that shows it) or a mutant equivalent to the code (`EQUIVALENT MUTANT`, with why nothing observable changes). A branch outcome or a line is an input no check runs (`FINDING`, with the input) or one no input reaches (`UNREACHABLE`, with what excludes it). `CLOSED` is a finding a check now closes (M48): the evidence names the check.
- `site` (P runs): a panic site of the last `panics --reach`, read once with everything that turns on it: (1) its line: `line` names the standing line, replaced at its `ref`; `null` means the site has none and you write one; (2) `texts`: each public function whose `# Panics` text changed since 619f903 and that the tool marks `stated` for the site: the text gives the condition under which the site fires through it, or the line is a `FINDING`; (3) `links`: each pair stated only through a link to such a text, judged as `design.md` §5 asks of a link; (4) `unreached`: each gate line of `conformance/panics-unreached.txt` for the site, judged on every input of its gate, an inner gate first; a gate overturned reopens every pair it closed. The site has one `panic` line: `PRECONDITION` or `UNREACHABLE` when every part holds, `FINDING` when one does not; its evidence names each function of `texts`, each linker of `links` and each gate of `unreached` with what you found. `why` names what the site is listed for; `unreached_kept` counts the gate lines that stand as read before, not listed: carry the old line's account of them.
- `panic:moved`: a panic line whose code line changed since its `at`. Find its site among your `site` rows by message and function, and write that site's line at this `ref`, so that the site has one line. One that matches no site of your rows goes in your report.
- R only: `replayer:added`, `replayer:changed` and the mutants of `src/__test.rs` (its section).

A `FINDING` also needs the cases that make it one: D17 bounds the values (a length or position Ferrum holds is at most `isize::MAX`; a bound a caller passes that cm6 only compares takes every `usize`), and a recursion whose depth grows with the document is a `FINDING` (D11 a).

**What you write.** Every line goes through `python3 tools/conf_check.py ferrum-state line delta/<run>`, its JSON on standard input, never by editing a file (M49): it checks the line as `round-check` does, writes it under a lock while other runs write, and prints how many of your rows have their line. Give `"ref"` (the row's `ref`, or a `site` row's `line.ref`) to replace the line there; without one the line is appended to its unit's file, found from its `src/` or test id. A line is `{"id", "kind", "verdict", "evidence", "repro"}`: `evidence` cites `file:line` on both sides, `repro` is the input that shows a finding (empty otherwise), a `src/` id carries `"at": "c7a83af"`, and the tool sets `"round": "delta/<run>"`. A finding in a function with no `cm6:` line also carries `"items"`, the inventory items whose public calls reach it: an item's verdict is derived from the lines, and a finding tied to no item lets its items pass. Write each line as soon as its row is judged, one row or one function's rows at a time, and do not reread code you have judged: what you have written is kept if you are stopped.

**Verdicts, by kind** (`ROUND_VERDICTS` in `tools/conf_check.py`; `UNVERIFIED` for any): `test` `EQUIVALENT`, `CHANGED`, `WEAKER`, `DIFFERENT`, `MISSING`, `REMOVED`; `hazard` `EXERCISED` (a check compares cm6's behavior, or the adopted row's, on the hazard's input), `EXCLUDED` (a decision gives the case another result, its evidence naming the decision, the Ferrum form that excludes it, and the check that asserts the decided result where a caller can still write the input), `UNOBSERVABLE` (no caller of cm6 can observe it, cited from cm6's code), `FINDING`; `behavior` `CONFORMANT`, `DECIDED DEVIATION`, `FINDING`; `mutant` `FINDING`, `EQUIVALENT MUTANT`, `CLOSED`; `branch` and `line` `FINDING`, `UNREACHABLE`, `CLOSED`; `panic` `FINDING`, `UNREACHABLE`, `PRECONDITION`.

**Check, run by you before you report:** `python3 tools/conf_check.py ferrum-state round-check delta/<run>`. It must pass: every row has its line, every site line names its texts, linkers and gates, and every line has its keys, a verdict of its kind and `at`.

**Report:** counts by kind and verdict; every `FINDING`, every `UNVERIFIED` and every gate overturned, one line each; the rows you could not judge and why; the questions; then the two lines of `CLAUDE.md` "Reporting from a card". Do not commit: the orchestrator merges your lines.

## Improvement delta step 4, run `delta/T1`: the tests of `written_change.rs`, `written_text.rs` and `tests/recorder/`

**Redoes:** none

Your rows: 14 tests added to `crates/ferrum-state/tests/written_change.rs`, 18 to `written_text.rs`, and the 55 rows of `tests/recorder/mod.rs` (its tests, and its helpers marked `helper`). The recorder is the serializer the test of `as_json` (`state.imp.018`, written by TQ for Q221) records through, checking each length `serde` is told in advance: that test proves nothing if the recorder accepts a wrong announced length, so its tests are judged for whether they show it refuses one (`docs/decisions/ferrum-state.md` "Q225 and Q226"). Two `removed-test` rows, `conformance-change.jsonl:283` and `:284`, whose tests `state.imp.019` removed at 987e789, and one `cites-removed` row, `conformance-change.jsonl:78`, the hazard `state.ChangeDesc.iterChangedRanges.B4:h1`, which cites one of them (Q227).

## Improvement delta step 4, run `delta/T3`: tests of `written_state.rs`

**Redoes:** none

Your rows: 8 tests added to `crates/ferrum-state/tests/written_state.rs`, of the groups your rows name.

## Improvement delta step 4, run `delta/T4`: tests of `written_state.rs` and two removed tests

**Redoes:** none

Your rows: 5 tests added to `crates/ferrum-state/tests/written_state.rs` and 1 changed (its `change` says what), of the groups your rows name. Two `removed-test` rows, `conformance-state.jsonl:442` and `:443`, whose tests `state.imp.021` removed at c10b097, and one `cites-removed` row, `conformance-state.jsonl:172`, the hazard `state.EditorState^fromJSON.B3:h3` (Q227).

## Improvement delta step 4, run `delta/C1`: survivors and missed outcomes of `char.rs` and `text.rs`

**Redoes:** none

Your rows: in `crates/ferrum-state/src/char.rs` one mutant, one branch outcome and four lines; in `src/text.rs` twelve mutants, eight of `Text::slice_string_into` and four of `PartialCursor::next` (`state.imp.016`'s partial cursor). The unit for `mutant-probe` is `text`. Of `PartialCursor::next`, the mutants `src/text.rs:1149:24` `>` to `<` and to `==` are caught since TQ's test of an extreme skip (E172); `>` to `>=` at the same place is one of your rows.

## Improvement delta step 4, run `delta/C2`: survivors and missed outcomes of `selection.rs` and `change.rs`

**Redoes:** none

Your rows: seven mutants of `crates/ferrum-state/src/selection.rs` and two missed branch outcomes of `src/change.rs`. The unit for `mutant-probe` is `change`.

## Improvement delta step 4, run `delta/C4`: survivors of `state.rs` and `transaction.rs`

**Redoes:** none

Your rows: five mutants of `crates/ferrum-state/src/state.rs` and one of `src/transaction.rs`. The unit for `mutant-probe` is `state`.

## Improvement delta step 4, run `delta/P1`: the panic sites of `char.rs`, `column.rs` and `text.rs`, and the deviation line of `TextIterator::next`

**Redoes:** none

Your rows: five sites of `crates/ferrum-state/src/char.rs`, two of `src/column.rs`, four of `src/text.rs`. The site `src/char.rs:34` lists `src/text.rs:1247` `TextIterator::next` among its texts.

**The `cm6 deviation:` line of `TextIterator::next`** (`src/text.rs:1246`, E171). The implementer IQ2 wrote it again at c7a83af under M69 as reopened (`docs/decisions/method.md` "M69 reopened"; `docs/decisions/ferrum-state.md` "Q221"): each clause read from runs over every bound, on plain cm6 and on cm6 patched by `state.imp.016`. The line says where the cursor's results can differ from cm6's ("only from a call that gives it a skip other than 0 of one of these kinds") and where they always differ. Read each clause against those runs: the program `docs/parity/ferrum-state/conformance/delta/iq/next-line.ts` and its analysis `table2.txt`, `analyze2.py`, `hyp.py`, `h4.py` beside it (their row in `docs/parity/ferrum-state/conformance/README.md` gives the commands; each run's output is 59 MB, so write it under `.scratch/delta/step4/P1/` and read it only through those scripts or your own). IQ2's report, which put cases beside each clause, is not in the repository: take each clause's cases from `table2.txt` and the named cases of `next-line.ts`. For each clause, a case where it says results differ and they do, and the limit it states checked on both sides; for the "only", that no kind outside the clauses differs in `table2.txt`; and the crate against patched cm6 on the clause's cases, by a probe under `.scratch/delta/step4/P1/`. A batch B verifier found the previous text of this line false about cm6 (VB-1: a reverse cursor's positive first skip), which is why it is read again. No round row holds this line, so write what you find as a new section at the end of `docs/parity/ferrum-state/verification.md`, `## Improvement delta step 4: the cm6 deviation line of TextIterator::next (E171)`: per clause, what you ran, its output, and agreement or a reproduction (the input, plain cm6, patched cm6, Ferrum). Do not commit it; the orchestrator merges it with your lines.

## Improvement delta step 4, run `delta/P2`: the panic sites of `change.rs` and `selection.rs`

**Redoes:** none

Your rows: seven sites of `crates/ferrum-state/src/change.rs`, one of `src/selection.rs`, and one `panic:moved` row of `src/change.rs`.

## Improvement delta step 4, run `delta/P3`: the panic sites of `facet.rs`

**Redoes:** none

Your rows: four sites of `crates/ferrum-state/src/facet.rs`.

## Improvement delta step 4, run `delta/P4`: the panic sites of `state.rs`

**Redoes:** none

Your rows: six sites of `crates/ferrum-state/src/state.rs` and one `panic:moved` row.

## Improvement delta step 4, run `delta/R`: the replayer's changes and the survivors of `src/__test.rs`

**Redoes:** none

G2's reading of the replayer, for its changes since 619f903 (`docs/workflow/conformance.md` G2: a change to the replayer after its reading is read again). Your `replayer:added` and `replayer:changed` rows are your index of the functions those commits add or change in `crates/ferrum-state/tests/replay/`, not lines: you write one line per commit, kind `behavior`, `id` `replayer:round:<commit>`, with `"file": "conformance-state.jsonl"`, verdict `CONFORMANT` or `FINDING`. The six commits, each read with `git show <commit>` against the card section of the run that wrote it, as that run read it (`git show <card commit>:docs/parity/ferrum-state/cards/test-writer.md`, the run's section), and the decisions that section names:
- 9ab0190, W12, the replayer compares improved fixtures (card 1dc009b);
- 68bc46e, TA1, the replayer for `state.imp.015` and `state.imp.019` (card 59f06ae);
- 4b4a00a and dc57b7a, TB1, the partial cursor's shadow follows `state.imp.016`, and the branches for the panic "holds no text" (card 4ebf82a);
- 3f62b02, the error classes of the throws `state.imp.012` and `state.imp.021` add (`docs/decisions/method.md` "M78 and M79"; its record, 730c9fc);
- e4d8261, TB3, the replayer code the batch B rows ended (card 008b382).

What changed in what the replayer leaves out is data, not to run again: `docs/parity/ferrum-state/conformance/delta/step4/left-out-diff.txt` (its row in `conformance/README.md`: replays at 619f903 and at the code, on the same floor fixtures): 1 entry added, 7 removed, 5 results now `equal`. Check each entry against the rule, the adopted row or the commit that explains it: an entry none explains is a `FINDING`. Read every conversion the commits add or change, and every exclusion they add, which must be recorded in `left_out`, never skipped silently; read the literal tests of `tests/replay/rules.rs` as each rule's statement (`design.md` §10). A trace of one fixture: `FERRUM_REPLAY_TRACE=<chunk>:<id>` writes `target/replay/ferrum-state/trace/`. A commit left open names the case that shows the defect, run.

The three mutants of `crates/ferrum-state/src/__test.rs` (D15: how the replayer and tests read internals and identities) are yours as `new:mutant` rows, judged as the shared part says (the unit for `mutant-probe` is `state`; their lines go to `conformance-state.jsonl`). A survivor there is a comparison that never gets its other answer: `same_config -> true` survives because no compared fixture needs two configurations to differ through `crates/ferrum-state/tests/replay/state/values.rs:683`, a question about the proof (`docs/decisions/ferrum-state.md` "Q225 and Q226"). `Chunk::is_empty` has no caller under `tests/` (searched then).
