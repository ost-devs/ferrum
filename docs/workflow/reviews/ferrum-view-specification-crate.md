# Coherence review: `ferrum-view` specification, part `crate`

Commit the line numbers refer to: 25dc2849. Stage: `ferrum-view`'s specification, S0 to S5 (approved 8e94b515), from f7e910a6. Part: crate (`ferrum-view`, `ferrum-state`). Letters: `.claude/agents/coherence-reviewer.md`. Date: 2027-01-01. A bare `design.md`, `plan.md` or `raw/` in an entry, and its sections (`§9.4`), are of the crate the entry's "Where" names.

`ferrum-view` has no `conformance.md`, no `conformance/`, no `questions` left open and no directory under `crates/`.

## Findings

### R1 (a) ferrum-state's points of evaluation, all settled or moved
- **Where.** `docs/progress/ferrum-state.md:6` (its line in the file; "Reopen").
- **Quoted.** "at the points of evaluation of its register rows (`raw/improvements.jsonl`: `state.imp.004`, `.005`, `.006`, `.020` and the candidates `.009`, `.010` at `ferrum-view`'s specification and G8; `.026` and `.028` scheduled and the candidate `.029` at its next code delta"
- **Other side.** `docs/parity/ferrum-state/raw/improvements.jsonl`: `.004` and `.020` are `declined` at S5 call 14; `.009`'s `when` is the specification of `ferrum-collab` or `ferrum-lsp`; `.005` and `.006` are scheduled in the code delta before `ferrum-view`'s implementation, with `.030` and `.031`, which the line does not name. `docs/parity/ferrum-view/plan.md:74` lists that delta as `.005`, `.006`, `.026`, `.028`, `.030`, `.031` and `.029`.
- Verified.

### R2 (a) a row still named as one S5 may adopt, and loaded in the harness
- **Where.** `docs/parity/ferrum-view/plan.md:32`.
- **Quoted.** "A row S5 adopts before ferrum-view's implementation (`state.imp.004`, `.005`, `.006`, `.020`) is loaded the same way and the fixtures regenerated."
- **Other side.** S5 adopted none: `.004` and `.020` declined, `.005` and `.006` scheduled for the delta (`docs/parity/ferrum-state/raw/improvements.jsonl`; `docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 14 (2)"); `plan.md:74` gives the delta's own list and its own rule for the fixtures (c).
- Verified.

### R3 (a) decisions of S5 written as still to come, each already taken
- **Where.** `docs/parity/ferrum-view/plan.md:203`, `:204`, `:206`, `:207`, `:208`, `:210`, `:211` ("Decisions this stage takes, and when").
- **Quoted.** `:203` "Their Rust forms are design, at S5 … The D8 form also says where the effects … come from … so the core or the surface gives them"; `:204` "so their results are recorded before Q29 is answered"; `:206` "**D5's rest** … at S5, in the design"; `:207` "**D13 for this crate** … at S5 (Q3)"; `:208` "**Q1 to Q3**: at S5"; `:210` "The Rust form is S5's"; `:211` "**Q152** … at S5".
- **Other side.** `docs/parity/ferrum-view/design.md` §1 and §2 (D13, Q152), §4 (D8), §5 (D7), §6.4 (Q29), §9.4, §9.7 (D5); `.claude/rules/decisions.md` D5, D13; `docs/parity/ferrum-view/questions.md` holds no question. The list's own items on D4 (`:205`) and the register (`:213`) are written as decided.
- Verified.

### R4 (a) a condition of the implementation's start that has been answered
- **Where.** `docs/parity/ferrum-view/plan.md:225`.
- **Quoted.** "If call 18 has the design read further before units are written (its condition on *Design facts*), that comes first."
- **Other side.** It has: `plan.md:290-302`, nine sets, each read before the step its table names, not all before the start; `docs/decisions/method.md` "2026-12-31 · The interval review at the approval of `ferrum-view`'s specification".
- Verified.

### R5 (a) unit table: fixture counts behind the files
- **Where.** `docs/parity/ferrum-view/plan.md:239`, `:241`, `:244`, `:247`, `:248`, and `:250`.
- **Quoted.** "`heights`, 937"; "`view`, 621"; "`input`, 1,671"; "`layer`, 519"; "`tooltip`, 728"; "Counts of 2026-12-31 … `input`'s still grow (*The text window*). The orchestrator corrects them … when S6 has closed."
- **Other side.** `wc -l docs/parity/ferrum-view/fixtures/*.jsonl`: `heights` 976, `view` 643, `input` 2,206, `layer` 526, `tooltip` 732; `extension` 451, `render` 1,675, `motion` 519, `decoration` 608, `gutter` 472 agree. *The text window* and every later run have merged (`plan.md:192`, `:199`), so nothing grows now. The correction is announced for after S6; the clause "still grow" is false today.
- **The same table, behaviors.** By the cm6 file of each row's first citation, `raw/behaviors.jsonl` (1,785 rows) gives U3 428 against 421, U6 274 against 226, U10 130 against 129; U1, U2, U4, U5, U7, U8 and U9 agree. `:259` gives `heights` 68 + 65 ops (133); `raw/fixture-ops.jsonl` has 136 for the chunk (`render`'s 77 + 186 agree with 263).
- Verified.

### R6 (a) total of the fixtures
- **Where.** `docs/parity/ferrum-view/plan.md:229`.
- **Quoted.** "Of about 8,300 fixtures, 1,244 create no view."
- **Other side.** 8,808 lines in `docs/parity/ferrum-view/fixtures/*.jsonl`. The 1,244 was not counted again here.
- Verified (the total).

### R7 (c) rows of `ferrum.jsonl`: 10 against 17
- **Where.** `docs/parity/ferrum-view/plan.md:339`.
- **Quoted.** "the 4,050 pairs and 90 throws of `oracle/reentry/matrix.jsonl`, with the 10 rows of `ferrum.jsonl` in place of theirs"
- **Other side.** `wc -l docs/parity/ferrum-view/oracle/reentry/ferrum.jsonl`: 17 (9 pairs, 8 throws), since 8e94b515. The 4,050 and 90 agree with `matrix.jsonl`.
- Verified.

### R8 (b) the cut at 200,000 applied to runs on Opus 5.6
- **Where.** `docs/parity/ferrum-view/plan.md:375` (the "Implementation" section, in force).
- **Quoted.** "A run above 200,000 before the factor is not cut further where a cut would only repeat the fixed part."
- **Other side.** `docs/workflow/README.md` §5 "Budgets": on `claude-opus-5-6` "the cuts at 140,000 and 200,000 do not apply, since a cut repeats the fixed part: the items of several chunks go to one run, up to about ten (470,000)". The plan keeps 200,000 as the line and its exception; the README has no line there.
- Verified.

### R9 (b) the closed entries of "Runs ordered" and the steps table hold the replaced figures
- **Where.** `docs/parity/ferrum-view/plan.md:167` ("A price below that names no model was written for Opus 5.5: on Opus 5.6 it is multiplied by 1.8 (`docs/workflow/README.md` §5 "Budgets")"), `:174`, `:177`, `:181`, `:192` to `:198`; the steps `:55` to `:67`; the calls' figures `:144` to `:165`.
- **Other side.** `docs/workflow/README.md` §5 "Budgets" since 9c43f772: a run that writes fixtures is 270,000 and 20,000 an item, a consultant call 480,000; 1.8 is for a kind with no run yet on that model. One finding for all, as the assignment asks: every one of these runs has merged.
- Verified.

### R10 (e) inputs under `.scratch/` in entries a reader is sent to
- **Where.** `docs/parity/ferrum-view/plan.md:61` (`.scratch/t8/trial2-reading.md`, `.scratch/t8/production-summary.md`), `:63` (`.scratch/t8/to-<chunk>-{1,2}.jsonl`), `:194` (`.scratch/consultant/ad523fce213891659/extra.jsonl`), `:197` (`.scratch/consultant/a237fdcd64c079b74/cm6.patch`, `kept.py`), `:198` (`.scratch/design-facts/`).
- **Other side.** `.gitignore` leaves `.scratch/` out and no command beside them rebuilds them. All are in closed entries.
- Verified.

### R11 (f) a pointer to a question that is gone
- **Where.** `docs/parity/ferrum-state/conformance.md:72`.
- **Quoted.** "the contracts left to `ferrum-view` (`docs/parity/ferrum-view/questions.md` Q3)"
- **Other side.** `docs/parity/ferrum-view/questions.md` holds no entry; Q3 was decided (`docs/decisions/ferrum-view.md` "2026-12-30 · S5 call 2 (1)", "2026-12-30 · S5 call 13 (2)"; `docs/parity/ferrum-view/design.md` §1, §9).
- Verified.

### R12 (a) rows of `raw/throws.jsonl`: 57 against 65
- **Where.** `docs/parity/ferrum-view/design.md:61`.
- **Quoted.** "`raw/throws.jsonl` holds 57 rows. Each falls in one of the groups below"
- **Other side.** `wc -l docs/parity/ferrum-view/raw/throws.jsonl`: 65. The sentence dates from 1bee5e51 (2026-12-30, S5 call 14); rows were added after it. Whether each of the later rows falls in a group of §1.6 was not checked.
- Verified (the count).

### R13 (a) the design points to S5 calls as if still to come, where a section now answers
- **Where.** `docs/parity/ferrum-view/design.md:59`, `:107`, `:110`, `:135`, `:176`, `:184`, `:190`, `:198`, `:241`.
- **Quoted.** `:59` "Its replay row is call 15's."; `:107` "in what form, is D8's and D4's (calls 3 to 7)"; `:110` "its replay row is call 15's or 16's"; `:135` "(an entry point of D8, call 7)"; `:176` "(D8's form, call 7)"; `:184` "(D8's form, call 7)"; `:190` "(the form of each is D8's, call 7)"; `:198` "whose form is D8's (call 7)"; `:241` "D7's form (call 9) carries what this needs".
- **Other side.** The same file: §4.6 and §10.1 (`Platform`), §4.8, §5.2 (`direction`, `unicode-bidi`), §6.5, §9.7, §10.2, §10.3; `raw/replay.jsonl` holds the three `page.errors` rows (`tooltip`, `gutter`, `input`). Calls 7, 9, 15 and 16 are done (`plan.md` "S5: the calls"). A reader of the implementation is sent to a call, not to the section.
- Verified.

### R14 (c) what a pattern with a range outside its text does
- **Where.** `docs/parity/ferrum-view/design.md:723` (§9.4).
- **Quoted.** "A pattern whose ranges are not in the text or not on character boundaries panics where the text is sliced."
- **Other side.** `design.md:91` (§1.6): the panic is Ferrum's own, `A pattern matched <start>..<end>, which is not a range of characters of its text`, at `MatchDecorator::create_deco` and `update_deco`, "before the client's function runs". A panic where a `str` is sliced has std's message, and can come inside the client's function.
- Verified.

### R15 (c) written tests of the design with no place in the plan
- **Where.** `docs/parity/ferrum-view/plan.md:335-343` ("Written tests": "`design.md` §11.2 says what each shows … When each is written").
- **Other side.** `docs/parity/ferrum-view/design.md:897` (the marked text when another change replaces it), `:898` (a selection the platform makes in an editable view without the focus), `:899` (the text input switched off and on): three rows of §11.2, added after call 17 wrote the plan's table, that no row of the table names. Its last row takes only the deviation rows with no fixture and the behaviors with a `golden_note`.
- Verified.

### R16 (b) code that differs from cm6 under rows that are not `adopted`
- **Where.** `docs/parity/ferrum-view/plan.md:377` ("sets to `adopted` the rows `view.imp.006`, `.012`, `.026` and `.100`, whose results are in the code", at the end of the stage); `docs/parity/ferrum-view/design.md:37`, `:312-314` ("adopted here", "adopted").
- **Other side.** `.claude/rules/decisions.md` D16: "Code differs from cm6 for the better only under an `adopted` row, annotated …". `raw/improvements.jsonl`: the four are `scheduled`, with `when` "in ferrum-view's design …, adopted there with its reference run"; no row of the file is `adopted`. So the units write code under `scheduled` rows that the design calls adopted. `docs/workflow/README.md` §1 "When an improvement is made" does not say when such a row's status changes.
- Verified.

### R17 (a) `ferrum-state`'s design leaves to `ferrum-view`'s specification what that specification has settled
- **Where.** `docs/parity/ferrum-state/design.md:95`, `:189`.
- **Quoted.** `:95` "Field values, facet inputs and facet outputs are `PartialEq`, and `RangeSet<T>` is not. A field or a facet that holds a range set is `ferrum-view`'s case (its decoration sets): its specification decides between `PartialEq` by allocation for `RangeSet` and definitions that take a comparison in place of the bound."; `:189` "`ferrum-view`'s specification may show a consumer of another identity …; the function then becomes public and its type joins the table."
- **Other side.** `docs/parity/ferrum-view/design.md:709` (§9.4): "`RangeSet<T>` is `PartialEq` by allocation", asked of `ferrum-state`'s code delta; §13.3 of that file adds its own rows "Besides `ferrum-state`'s table" and reads a `RangeSet`'s identity by `==`, where the table of `ferrum-state`'s §10 "Identity" reads it through `__test`. The code has no such `PartialEq` yet (`grep -n PartialEq crates/ferrum-state/src/rangeset.rs` finds no impl for `RangeSet`), so the first clause is still true and the open choice is not.
- Verified.

### R18 (c) implicit throws of `raw/throws.jsonl`: 47 against 49
- **Where.** `docs/parity/ferrum-state/design.md:110`.
- **Quoted.** "The 47 implicit throws of `raw/throws.jsonl` are engine `TypeError`s: 41 need input that D12 excludes …; 1 is not reached …; 2 do not compile …; 3 panic with a message of Ferrum's own"
- **Other side.** `raw/throws.jsonl`, rows with `kind` `implicit`: 49 (explicit: 27, as the design says). The file last changed on 2026-12-04 (627b6b4e), before this stage. The same paragraph speaks of "three more reads" (`change.ts:305`, `:416`, `:563`) outside the 47; all three have a row in the file. `docs/parity/ferrum-state/implementation.md:7` also says 47 (evidence, not reviewed).
- Verified (the count); which two rows the 47 leaves out was not traced.

### R19 (f) the order of the adopted rows is not where the design sends
- **Where.** `docs/parity/ferrum-state/design.md:157`.
- **Quoted.** "the order in which the adopted ones are made is `plan.md` "Improvement delta" step 2."
- **Other side.** `docs/parity/ferrum-state/plan.md:131`: step 2 is "every row settled by the consultant" and gives no order; `:132` (step 3) names the pilot and batches A and B without their rows. The rows' order is in each row's `when` ("step 3, 4 (batch A)") and in the plan at 3242df0.
- Verified.

### R20 (f) "its step 0 item 2" is no longer in the plan
- **Where.** `docs/parity/ferrum-state/plan.md:34`, in the standing rules ("The replayer").
- **Quoted.** "The improved fixtures of the delta are compared beside the committed ones, as its step 0 item 2 says."
- **Other side.** `docs/parity/ferrum-state/plan.md:130`, the closed summary: step 0 is one line with no numbered items and no rule of comparison. Item 2 is in `git show 3242df0:docs/parity/ferrum-state/plan.md` (line 19 there). The standing rules bind the next code delta and, through `docs/parity/ferrum-view/plan.md:223`, `ferrum-view`'s replayer. The docstring of `tools/impl_check.py` gives the same pointer (the part `roles and tools`).
- Verified.

### R21 (a) the register's figures in the summary of the closed delta
- **Where.** `docs/parity/ferrum-state/plan.md:128`.
- **Quoted.** "ten `adopted` …, six `declined`, four `scheduled`; six `candidate` rows wait for the point their `when` names."
- **Other side.** `docs/parity/ferrum-state/raw/improvements.jsonl`, 32 rows: 10 adopted, 9 declined, 6 scheduled, 7 candidate. The first three figures are the delta's outcome at its close; the last clause is in the present and is not. "Q234 … is open", in the same paragraph, is true (`docs/parity/ferrum-state/questions.md:7`).
- Verified.

### R22 (a) an instruction to the orchestrator already carried out, in the standing rules
- **Where.** `docs/parity/ferrum-state/plan.md:20`.
- **Quoted.** "(the orchestrator adds the option before U4a and sees it fail on a seeded defect)"
- **Other side.** `python3 tools/impl_check.py --help`: `checks <unit> [--chunk <chunk>]` exists; U4a ran in the implementation stage, closed 2026-11-19 (`plan.md:106-108`).
- Verified.

### R23 (c) recorded cm6 fixtures: 5,168 in the crate's README, 5,120 in the files
- **Where.** `crates/ferrum-state/README.md`, "Status".
- **Quoted.** "5,168 recorded cm6 fixtures replayed with no mismatch"
- **Other side.** `docs/parity/ferrum-state/conformance.md:14`: "the 5,120 of the five chunk files …, and the 48 language fixtures"; `docs/parity/ferrum-state/plan.md:36`: those 48 are "programs that touch no cm6 value". The five files of `docs/parity/ferrum-state/fixtures/` hold 5,120 lines (`wc -l`), and `crates/ferrum-state/CHANGELOG.md` says 5,120 under 0.1.0.
- Verified.

## Expectation E248: card sections of merged runs

None stands. No file of `docs/parity/*/cards/` has a section of a merged run or a `**Redoes:**` section: `ferrum-state`'s four card files are their headers alone, and `ferrum-view`'s two hold none.

## Notes for part (c)

- Five places outside the closed entries send a reader to `docs/parity/ferrum-view/plan.md` "Runs ordered" for a command or a definition still in use, and part (c) reduces that list: `docs/parity/ferrum-view/design.md:301` and `plan.md:322` (*Ferrum's cm6*), `design.md:472` (*Theme resolution*), `design.md:873` (*Beside the fixtures*), `plan.md:144` (where a call adds a run). They lead where they say today.
- The register counts of `docs/parity/ferrum-state/conformance.md` are behind `raw/improvements.jsonl`; not a finding, since a verdict is a record at its commit (`docs/decisions/ferrum-state.md:3486`).
- `crates/ferrum-state/CHANGELOG.md`, 0.2.0 "Not adopted", names `state.imp.004`, `.005`, `.006`, `.020` as scheduled for `ferrum-view`'s specification and `.009` as its candidate; true at that release and settled or moved since (R1). Not a finding: an entry of a changelog is dated.
- `oracle/ferrum-page/fixtures.jsonl` (868 lines) and `oracle/surface/answers.jsonl` (861) were counted again; no count of either in `design.md` or `plan.md` outside the findings above was found to differ.

## Files read whole

- `docs/parity/ferrum-view/`: `plan.md`, `design.md`, `questions.md`, `cards/spec-auditor.md`, `cards/verifier.md`.
- `docs/parity/ferrum-state/`: `plan.md`, `design.md`, `conformance.md`, `questions.md`, `cards/implementer.md`, `cards/spec-auditor.md`, `cards/test-writer.md`, `cards/verifier.md`, `conformance/README.md`.
- `crates/ferrum-state/`: `README.md`, `src/README.md`, `Cargo.toml`, `CHANGELOG.md`; the root `Cargo.toml`.
- As reference: `docs/progress/ferrum-view.md`, `ferrum-state.md`, `showcase.md`; `.claude/rules/decisions.md`, `rust-naming-decisions.md`, `rust-crates.md`, `writing.md`.

`python3 tools/check_refs.py <these files> --quiet`: 0 findings.

## Not read whole

- The decision entries since f7e910a6, in `docs/decisions/ferrum-view.md`, `method.md` and the other files of `docs/decisions/` the diff touches: each was read by its heading and its "Binding text" line (long lines cut by the listing). One was read whole: `method.md` "2027-01-01 · The end-of-stage review of `ferrum-view`'s specification, part (a)". So a sentence of a document that an entry's body alone contradicts can have been missed.
- `docs/parity/ferrum-state/conformance/README.md` is a table of dated runs: each row was read, and no command of it was run.
- No file of the part that exists was left out. `ferrum-view` has no `conformance.md`, `conformance/README.md` or `crates/ferrum-view/`.
