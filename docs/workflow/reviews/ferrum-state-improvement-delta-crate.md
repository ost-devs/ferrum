# Coherence review: `ferrum-state`, improvement delta, part `crate`

- **Commit the line numbers refer to:** 1a88cc9 (HEAD at the review; tree clean).
- **Stage:** the improvement delta of `ferrum-state`, from 619f903 (release 0.1.0) to HEAD (release 0.2.0 and part (a) of the end-of-stage review).
- **Part:** `crate` (`.claude/agents/coherence-reviewer.md`), by `coherence-reviewer`.
- **Reference read first:** `docs/progress/ferrum-state.md`; `docs/parity/ferrum-state/conformance.md`; `.claude/rules/decisions.md`; `.claude/rules/rust-naming-decisions.md`; the entries of `docs/decisions/` added since 619f903 (`git diff 619f903 HEAD -- docs/decisions/`): every heading and "Binding text" line, and whole the entries listed at the end.
- `python3 tools/check_refs.py <the files of this part> --quiet`: `files 13 findings 0`. Every finding below is one the check does not report.

## Findings

### R1 (b) — the plan's group "faster through an improvement" is the definition part (a) replaced
- **Text.** `docs/parity/ferrum-state/plan.md:77`: "*Groups*, from Ferrum after against cm6 at 100n: faster through an improvement (an entry whose `item_id` an adopted row lists, and whose Ferrum time changed against the floor beyond the band or which is new in the delta)".
- **Other side.** `docs/decisions/method.md` "The end-of-stage review of `ferrum-state`'s improvement delta, part (a)", Decision 1: "`melhoria` takes an adopted row's entry only when the delta made it faster beyond the band, or it is new". `tools/bench_report.py:103`: `group = "melhoria" if item in imp and change in ("novo", "mais rápido") else "nativo"`. The ledger escape of 2026-12-15 names this plan text as the defect: "plan.md step 5 item 2 defined the group as an adopted row's entry whose time 'changed against the floor beyond the band'". The decision's binding text names `plan.md` step 5 item 1 only, and item 2 still holds the replaced rule.
- **Verified.**

### R2 (c) — step 2's count of rows made: "Nine", then ten listed
- **Text.** `docs/parity/ferrum-state/plan.md:25`: "Nine rows are made in step 3, in this order: `state.imp.001` (the pilot); batch A: `.013`, `.019`, `.015`, `.003`; batch B: `.016`, `.002`, `.012`, `.021`, `.018`."
- **Other side.** The list has ten ids. `docs/parity/ferrum-state/conformance.md:54` gives "*Adopted* (10)", and `raw/improvements.jsonl` holds ten rows with status `adopted` (`python3 -c` over the file: `.001`, `.002`, `.003`, `.012`, `.013`, `.015`, `.016`, `.018`, `.019`, `.021`).
- **Verified.**

### R3 (a) — the improvement register in the verdict: 25 rows and 5 candidates, where the register now holds 26
- **Text.** `docs/parity/ferrum-state/conformance.md:53`: "25 rows in `raw/improvements.jsonl`."
- **Text.** `:57`: "*Candidates* (5), each evaluated at the point its row names: `state.imp.009`, `.010`, `.011`, `.024`, `.025`."
- **Text.** `:16` (G6): "5 candidates, each with a point of evaluation not yet past".
- **Other side.** `raw/improvements.jsonl` holds 26 rows. `state.imp.026` is a `candidate`, added by `docs/decisions/ferrum-state.md` "What the improvement delta cost in time: four entries slower, accepted until `state.imp.026`'s point" (2026-12-15), after the verdict's commit 99e3e90.
- **Note.** That entry also says "Nothing else changes now. The verdict stands." This finding is recorded so that the consultant can say whether the register's count in a verdict a later session reads (G6, "Improvement register") is part of what stands.
- **Verified** (row count; the scope of "the verdict stands" is the consultant's to read).

### R4 (b) — a one-time push instruction kept in the plan after M89
- **Text.** `docs/parity/ferrum-state/plan.md:15`: "The workflow's first real run is the maintainer's next push: the orchestrator's next last message to the maintainer gives, in this order, `git tag -d ferrum-state-v0.1.0`, `git push origin :refs/tags/ferrum-state-v0.1.0`, `git push origin main`, then `git fetch --tags`, …"
- **Other side.** `docs/decisions/method.md` "M89: no push commands in a session's last message" (2026-12-15): "It goes. The last message names a command only when it is one the maintainer would not run on their own". The part (a) entry settles E157 as confirmed, so the run this sentence prepares has happened, and the text is also (d).
- **Verified.**

### R5 (a) — step 3's and step 4's "what remains", with every item done
- **Text.** `docs/parity/ferrum-state/plan.md:46`: "What remains of step 3 is Q221's fixes, in this order".
- **Text.** `:54`: "What remains, in order (figure for items 1 and 2: about 900,000 tokens of worker runs, …)". Items 1 to 4 that follow are written as work to do.
- **Text.** The heading `:5`, "Improvement delta (in force)".
- **Text.** `:82`: "then the end-of-stage review …, in which this section is reduced to its summary".
- **Other side.** `docs/progress/ferrum-state.md:5`–`:6`: the delta stands at its end-of-stage review, after the restated verdict and release 0.2.0. `python3 tools/ledger.py report ferrum-state` holds a step row for TQ, IQ, IQ2, 4a (TF, ID, V, ID2, V2, 4a-close), 4b (RD), item 4 (a) to (e), step 5 and the release mark 0.2.0. The plan's own `:82` defers the reduction to this review.
- **Verified.**

### R6 (d) — run outcomes and superseded figures inside the procedure
- **Text.** `docs/parity/ferrum-state/plan.md:27`: "Figure: 5.6 million tokens, set at the method review of 2026-12-13 (Q218, Q219); step 3 ran 6,551,872 through the closing call's first run, and E163 is refuted (the end-of-stage review reads where it went)."
- **Text.** `:56`: "(ten at the decision; the hand list of Q232 left out `conformance-text.jsonl:370` and `:371`)".
- **Text.** `:42`: batch A's trial, with "passes at 9a37101 … and fails at 4f96503 when `.019` is left out".
- **Text.** `:43`: "whose replays the consultant ran on 2026-12-13: every fixture compared at the last code commit mismatches at its base (`.001` 101 of 133, …)".
- **Text.** `:11`: "the tag first made by hand, whose message was the entry's first line only, is deleted for it".
- **Other side.** Each is a run's outcome or a corrected list kept beside the rule it was run under. The same outcomes are in `docs/decisions/ferrum-state.md` (Q207, Q208, "Q232 and Q228") and `docs/decisions/method.md` (M70, the review at the second 1M tokens), which are the records.
- **Verified.**

### R7 (e) — inputs under `.scratch/` that the plan asks to open, with no command that rebuilds them
- **Text.** `docs/parity/ferrum-state/plan.md:38`: "(`.018`: TB2's items 3 and 4, `.scratch/delta/step3/batch-b/tb2/items-3-4.patch`)".
- **Text.** `:44`: "(the prototype `.scratch/delta/step3/pilot-review/reach_probe.py` gives these five at 2d59a42)".
- **Text.** `:61`: "against P3's probe (`.scratch/delta/step4/P3/probe`)".
- **Other side.** No command in the plan or in `conformance/README.md` writes these three paths. In contrast, `.scratch/conformance/ferrum-state/fresh/decisions.jsonl` (`:44`) is rebuilt by `oracle_fresh.py`, as that line says.
- **Note.** M68 (`docs/decisions/method.md`) is "a committed check cites only what a clone holds". `impl_check tree` and `card_check` enforce it for crate files and cards, not for the plan.
- **Verified** (no rebuilding command found by reading the plan and `conformance/README.md` whole).

### R8 (f) — the design sends the reader to plan sections that no longer hold the replayer's rules
- **Text.** `docs/parity/ferrum-state/design.md:161`: "The "Implementation" section of `plan.md` says who writes it and when".
- **Text.** `:163`: "read with the rules of `plan.md` "Implementation" ("Positions")".
- **Other side.** `docs/parity/ferrum-state/plan.md:185`–`:191`, "Implementation (closed 2026-11-19)", is a summary that holds neither the replayer's authorship rules nor the "Positions" rules. Those are under "Standing rules for every stage that changes the crate": "The replayer" `:109`, "Positions" `:122`.
- **Verified.**

### R9 (f) — `design.md` §5 cites plan "Conformance" step 5 (a) for `panics --reach`
- **Text.** `docs/parity/ferrum-state/design.md:132`: "The static list of the pairs is `conf_check panics --reach`, on the call graph the compiler resolves (plan "Conformance" step 5 (a))."
- **Other side.** `docs/parity/ferrum-state/plan.md:201`, the summary of step 5, lists sub-steps (b) to (i) and holds no (a), and no line of the "Conformance" section names `panics --reach`. The text it cited is in `git show a512703:docs/parity/ferrum-state/plan.md`, which `:203` names for the procedure as it ran.
- **Verified.**

### R10 (c) — the naming rules the design names as binding: N1–N17, with N18 in force and cited by the design
- **Text.** `docs/parity/ferrum-state/design.md:3`: "What binds beside this file: … `.claude/rules/rust-naming-decisions.md` (N1–N17)".
- **Other side.** `.claude/rules/rust-naming-decisions.md` holds N18 (`as_json`, `state.imp.018`), added by `docs/decisions/ferrum-state.md` "The improvement delta's step 2" (its binding text names N18). `design.md:28` itself cites "(N18)".
- **Verified.**

### R11 (a) — the verifier card keeps the shared section of step 4's round, which has ended
- **Text.** `docs/parity/ferrum-state/cards/verifier.md:5`–`:44`: "**What every run of step 4's round shares**", with the code "c7a83af", a base block "Run at c5dd940", and rows and lists of the round.
- **Other side.** The card's own header (`:3`): "a finished stage's sections leave it at the stage's end". The other three cards of the crate hold only their header. Every verifier and rechecker run of the delta is merged (ledger rows through "4b recheck D"; the last commit touching the card, df84fd6, merges `delta/RD`). The code is no longer c7a83af alone: `conformance.md:3` gives "c7a83af's with the doc comments of de659b8, 62bdabc and 5682447".
- **Also (b).** `:40` lists the panic verdicts as "`panic` `FINDING`, `UNREACHABLE`, `PRECONDITION`". `tools/conf_check.py:2641` (`ROUND_VERDICTS`) gives `panic` `REMOVED` too, which Q231 added (`docs/decisions/ferrum-state.md` "Q231", binding text `ROUND_VERDICTS`).
- **Also (e).** `:18` asks the run to read `.scratch/conformance/ferrum-state/panics/reach-8b108ea.jsonl`, which no command in the card or in `conformance/README.md` writes at that name.
- **Verified.**

### R12 (f) — the progress file's set-up names "the dated nightly the plan names"; the plan names none
- **Text.** `docs/progress/ferrum-state.md:10`: "the Rust of every check is the one `rust-toolchain.toml` pins, and coverage the dated nightly the plan names".
- **Other side.** `grep -n nightly docs/parity/ferrum-state/plan.md` gives no line. The nightly is named in `tools/gates.py:40` (`NIGHTLY = "nightly-2026-11-23"`, whose comment also points to `docs/parity/ferrum-state/plan.md`) and in the rows of `conformance/README.md` (`:24`, `:35`, `:43`, `:48`).
- **Verified.**

### R13 (c) — the specification's summary states as "what exists" counts the tree no longer has
- **Text.** `docs/parity/ferrum-state/plan.md:181`: "What exists, checked by `python3 tools/spec_check.py ferrum-state`: 264 inventory rows (261 `CORE`, 3 `DROP`), 952 behaviors, 172 cm6 test cases, 4,965 fixtures in 5 chunks".
- **Other side.** `wc -l docs/parity/ferrum-state/raw/behaviors.jsonl` gives 968. The five chunk files hold 1,710 + 1,276 + 426 + 546 + 1,162 = 5,120 fixtures. `conformance.md:12` gives 968 behaviors and `:14` 5,120 chunk fixtures. `python3 tools/spec_check.py ferrum-state` ends with "checks passed".
- **Note.** `plan.md:90` qualifies its own counts as "those at the specification's approval"; `:181` has no such qualifier and is in the present tense. Low: it sits in a closed stage's summary.
- **Verified.**

## Files read whole
- `docs/parity/ferrum-state/plan.md`, `design.md`, `conformance.md`, `questions.md`
- `docs/parity/ferrum-state/cards/implementer.md`, `spec-auditor.md`, `test-writer.md`, `verifier.md`
- `docs/parity/ferrum-state/conformance/README.md`
- `docs/progress/ferrum-state.md`
- `crates/ferrum-state/README.md`, `src/README.md`, `Cargo.toml`, `CHANGELOG.md`; the root `Cargo.toml`
- As reference: `.claude/rules/decisions.md` and `.claude/rules/rust-naming-decisions.md`.
- As reference, the following decision entries whole:
  - `docs/decisions/ferrum-state.md` from "The closing call of step 3" to "What the improvement delta cost in time";
  - `docs/decisions/method.md` M70, M89, "The method review at the third 1,000,000 tokens" and "The end-of-stage review … part (a)";
  - the 2026-12 entries added to `docs/decisions/foundation.md`.

## Not read whole
- **Decision entries.** For the other entries added since 619f903 to `docs/decisions/ferrum-state.md` (step 2 to Q227) and `docs/decisions/method.md` (M67 to M95 but those above), the heading and the "Binding text" line only: about 290 KB together. A rule of the plan or the design that one of their bodies changes beyond what its binding text names could be missed.
- **`docs/parity/ferrum-state/cards/`** has no `rechecker.md` or `cm6-researcher.md`, so none was read.
- **`src/README.md`** was not regenerated. `crates/ferrum-state/src` is unchanged since 5682447 (`git log -- crates/ferrum-state/src`), and `delta/accepted/src-readme.txt` passed at 38b7d9b.
