# Conformance stage

Answers one question about an implemented crate: **does it do what cm6 does, as its approved specification records it, and nothing else but the improvements decided for it?** If not, it lists exactly where not, with reproductions. Its gates, verifiers and re-checks report findings and never fix them. The findings are fixed in a round the crate's plan runs inside this stage, by the implementation's roles (a `test-writer` for a check, an `implementer` for code, a `spec-auditor` for a fixture), each from a card that names the finding; then every gate the round's changes reach runs again, and the verdict is given on the code after the last round (M33; `ferrum-state`'s step 5). Roles and decisions: `docs/workflow/README.md`.

This brief holds what is true of every crate. How one crate is checked (which gates run as tools, the seeds, the units read by a `verifier`, the round of findings, effort and budget) is the "Conformance" section of `docs/parity/<crate>/plan.md`, written by the consultant when the implementation hands off.

---

## 0. What a verdict means

A crate is `CONFORMANT` when every gate of §2 passes. There is no percentage threshold: one difference that no decision explains makes it `NOT CONFORMANT`. An explained difference is one a decision allows (`.claude/rules/decisions.md`, or the item's row in the specification) and the code annotates (`.claude/rules/rust-crates.md` "Annotations"). A difference that is an adopted improvement (`raw/improvements.jsonl`, `docs/workflow/README.md` §1) is explained only where its reference gives the value Ferrum gives.

**Item verdicts:**

| Verdict | Meaning |
|---|---|
| `CONFORMANT` | Every behavior holds and is proven by a passing test; every fixture replays exactly |
| `DECIDED DEVIATION` | Differs only as a decision allows (cited); everything else conforms |
| `IMPROVED` | Differs from cm6 only as an adopted improvement says (its row cited), equals the improvement's reference there, and equals cm6 everywhere else. An item that differs both as a decision allows and as an adopted improvement says is `DECIDED DEVIATION + IMPROVED`, its rows of each kind cited (`conf_check items`) |
| `NONCONFORMANT` | A behavior fails or is untested, or a fixture mismatches; behavior ids and reproductions listed |
| `BLOCKED: <capability>` | Needs a capability of another crate that is still missing |
| `UNVERIFIED` | Could not be checked (why); counts as not passing |

**Test verdicts** (a cm6 case against its Ferrum test):
- `EQUIVALENT`: passes;
- `CHANGED`: differs from the cm6 case in a literal (an input of the scenario, an argument or an expected value), each difference with a decided cause next to it, as G3 checks; passes. An argument cm6 omits that the Rust call writes with cm6's default (D14) is no difference: the scenario is cm6's, and the `// literal` comment that gives the written value its cause for G3's literal check leaves the test `EQUIVALENT`;
- `WEAKER`, `DIFFERENT`, `MISSING`: fail;
- `REMOVED`: the test was removed by an adopted improvement row (D16). Its line stays at its number, with this verdict, and its evidence names that row and the tests that hold the row's behavior now. `conf_check tests` checks that the test is gone and that both are named. Its number stays because records, code comments and scripts cite verdict lines as `conformance-<unit>.jsonl:<n>`: no line of those files is deleted, inserted or moved (`conf_check tests`, Q227).

**A removed panic.** A `panic` line whose panic an adopted improvement row removed with its site gets the verdict `REMOVED` and stays at its number. It keeps its id and the `at` at which that id names the site, and its evidence names the row, its code commit, and where the condition the panic guarded is held now. `round-check` and `line` accept it only when its evidence names an `adopted` row; `round` gives it no row. The restated verdict lists it under its row (Q231 of `ferrum-state`).

**A finding's items.** An item's verdict is derived from the lines (`conf_check items`), so a `FINDING` line names the items it bears on: through its behavior, its test's `covers`, or the `cm6:` line of the function that holds it or of the public functions whose calls reach it. A finding in code no public call reaches, the test support a crate exposes under D15 (`src/__test.rs`), carries as `items` the items whose checks call that function, and where no check calls it, the item whose internal it exposes. Its item is `NONCONFORMANT` while the finding is open: the behavior may well hold, but its proof has a hole a reader cannot see (Q228 of `ferrum-state`).

**What a line's citations refer to.** A line's `file:line` citations of Ferrum's code and tests refer to the tree of its `at`, or, for a line without one, of the commit its id names (`replayer:round:<commit>`). A later commit that removes what an earlier line cites does not make that line wrong; the later commit's own line reads the removal, and a verdict restated at a later code rests on the latest line of each subject (Q229 of `ferrum-state`).

**Every verdict lists the cm6 items that are not ported** (`DROP`, or excluded by a decision), with the decision that covers each, **and every row of the improvement register** with its status, and for an adopted one the number of fixtures and tests it changes: "conforming to `@codemirror/<package>@<version>`; N items not ported, listed; M improvements adopted, K scheduled or under evaluation, listed".

## 1. Inputs and outputs

**Inputs:**
- the approved specification in `docs/parity/<crate>/`;
- the decisions in force;
- the crate at a recorded commit.

**Record:**
- `cargo --version` and the Node version;
- the cm6 release (`@codemirror/<package>@<version>`) and its mirror commit, which must equal those the specification was approved at (`/mirrors check`); the verdict states parity with that release only (`docs/workflow/README.md` §1 "The cm6 reference").
- every command that re-runs a gate at the verdict's commit, each reading only committed inputs or what an earlier command of the list writes (a config edited by hand under `.scratch/` is committed beside its output): a toolchain change (`docs/workflow/README.md` §5 "Versions") and a reopened crate run them as written.

**Outputs:**
- `docs/parity/<crate>/conformance.md`, the report of §4, written from the verifiers' lines (`raw/conformance-<unit>.jsonl`, one JSON line per verdict, the appendix below), the gates' outputs and `conf_check items`;
- `docs/parity/<crate>/conformance/`, every gate's output, with its `README.md` row: the command that writes it and the commit it ran at.

## 2. Gates

Mechanical gates run first, for the whole crate, by the orchestrator, each as a tool. Reading checks go to `verifier` workers per unit (card: Appendix A), which did not write the tests or the code they read.

**G1. Public surface.**
- Every in-scope item has exactly one counterpart annotated `/// cm6: <name>` or `/// cm6 contract: <name>`, public in rustdoc JSON (`tools/ferrum_pub.py`).
- Every public item carries exactly one mapping line.
- Every `ferrum-only` line and every `placement` and `name` qualifier cites a decision id that exists.
- Every public item whose Rust name is not the mechanical conversion of its mapping name (`.claude/rules/rust-crates.md` Architecture 4) carries a `name` qualifier.
- No cm6 `@internal` mechanism is public unless decided.
- A not-ported item has no stand-in carrying its cm6 name.

**G2. Behaviors.**
- Every behavior id is named by a check that passes (`docs/workflow/implementation.md` §2 item 5): a replayed fixture whose `behaviors` lists it, a ported cm6 test, or a test in `crates/<crate>/tests/` with `// covers:`.
- Reading check, for written tests: the test really asserts the behavior, on the right input class and on the whole observable result the behavior states; otherwise the test is `WEAKER`. For the replayer, once: it runs the recorded input and compares the whole recorded output, with no field skipped.
- Test files and the replayer are unchanged since the commit that preceded their unit's code, except listed changes (`git log`). A listed change to the replayer made after the replayer's reading is read in the same way before the verdict. The reading covers every comparison the change stops making and every conversion it adds or changes. What it stops comparing comes from the `left_out` of a replay before the change and one after it, on the same fixtures (`python3 tools/impl_check.py <crate> left-out-diff`). The exhaustive control run shows only that a path still counted as compared is compared, never that a path left out holds no counterpart (`ferrum-state` Q183).
- **Coverage of Ferrum's code by the checks:** every line and branch of the crate that no fixture replay and no test reaches is listed. Each is code no evidence speaks for: it gets a check, a reason, or is removed. The `#[ignore]`d tests are checks the hand-off runs (`ferrum-state` M52), so coverage runs them too, merged into the same report, one at a time (M54; first tried at `ferrum-state` step 5 (g′) item 4). The coverage build is a debug build, with overflow checks: a test that fails there and passes in release is a failing check like any other, a finding of the verdict's code (D17, `ferrum-state` Q191).
- **Mutation** (`cargo-mutants`) over the whole crate, the test-support module of D15 included; a plan narrows it only for a later pass over what changed, never for the pass the verdict rests on (M93). A surviving mutant that a behavior forbids is a missing or weak check. A mutant that times out and whose log, in any run, shows a test that finishes in under a second unmutated still running after a minute is caught by a hang, counted apart (M26), from the first run that shows it: it is not run again (M86). Any other is run again at a limit of about thirty times the unmutated test run, then once more at ten times that limit, and counts by its outcome there or as a hang. The list of each rerun is `conf_check mutants-missed … --timeouts <path>`'s output, never cargo mutants' `timeout.txt`.

**G3. Ported cm6 tests.**
- Every `LOGIC-ONLY`, `NEEDS LAYOUT` and `NEEDS GRAMMAR` case has its `test_cm6_<file>_<nn>_<slug>` test.
- Literal inputs and expected values are extracted from both sides and diffed. Every difference has a decided cause written next to the assertion; the checker recomputes translated values from the fixture text.
- Reading check: same scenario, same assertions.
- No `#[ignore]` but those the crate's plan asks for, each with its reason in the attribute, run by the hand-off and by coverage (M52, G2). `#[should_panic]` only where cm6 throws and the decided error contract is a panic.
- The semantic each `DOM-ONLY` case pins down is covered by some other test.

**G4. Golden fixtures.** Every fixture replays against the crate, with positions mapped to the D1 unit and separators per D2. A fixture listed in `fixtures/improved/<row id>.jsonl` is compared with the output recorded there, and so is one in the list of the patch that holds what the crate's design does otherwise, deviations and improvements made with the design together (`docs/parity/ferrum-view/oracle/ferrum-page/fixtures.jsonl`: `docs/parity/ferrum-view/design.md` §4.7); such a list is counted apart and regenerated from its patch before the replay, as an `improved/` file is. A fixture listed by a deviation row of `raw/decisions.jsonl` that states no condition for the replayer is `none` in the replay whatever the crate gives; where the row has a patch of cm6 (`oracle/patches/<row id>.patch`), which writes the crate's observable result, its listed fixtures are also replayed against the patched cm6's output, regenerated from the patch at each run (`tools/oracle_patch.py <crate> against`), and must compare `equal` or `part`. Required: 0 mismatches; the report counts the fixtures equal to cm6 and, per improvement, those that differ from it. Before the replay, the tool regenerates each `fixtures/improved/` file from the patch byte for byte and confirms that every changed fixture names a behavior of its row.

**G5. Differential oracle.**
- Every generator in `oracle/cm6/` runs again with seeds the implementation never saw; cm6 produces the outputs and the crate's replayer runs the same recorded inputs. At least 5,000 cases per item group. Required: 0 mismatches after the decided unit mapping.
- **Coverage:** count, per entry of the shape checklist (`specification.md` §5), how many cases had it. A generator that never produced an entry does not pass.
- **Improvements:** with adopted improvements, cm6 runs each case twice, as published and with the patches. Ferrum must equal the published cm6 wherever the two runs agree and the patched cm6 where they differ; the differing cases are counted per improvement, and an improvement whose difference no generator produced does not pass (`ferrum-state`'s restated verdict passed seven such rows on their fixtures and tests; what this clause requires of them is `docs/parity/ferrum-state/questions.md` Q234, open, and until it is decided a verdict lists each such row beside G5). The test data of a standard a row names runs against the patched cm6 and against Ferrum.
- **Sensitivity:** in a scratch copy, introduce one deliberate deviation per item group (flip an `assoc` sign, drop a deduplication) and confirm the oracle reports it. An oracle that stays at 0 does not pass.

**G6. Deviations.**
- Every `/// cm6 deviation:` maps to a decision or to an `adopted` row of `raw/improvements.jsonl`; no row with another status has code. Every row of a `deviation-*` class is cited by at least one such line (Q143).
- Every `candidate` row names the point at which it is evaluated, and none is past it.
- Every decision that requires a deviation is applied wherever it applies, for example the D1 conversions at every position-taking API.
- No other difference exists.

**G7. Hazards.** For every hazard recorded on a behavior, a check exercises it, plus a targeted check:
- identity kept where cm6 relies on it;
- cached computations computed once, re-entrancy as in cm6;
- consumer values pass through every API without truncation;
- every cm6 throw has its decided contract, with a test;
- orders cm6 relies on are kept;
- ids are deterministic if D6 requires it.

**G8. Cost.**
- Every item whose cost class is local or logarithmic is measured on inputs of size n, 10n and 100n (release build) and compared with cm6 on the same inputs, cm6 timed as its published build of the pinned version, which applications run (an entry that needs what that build does not export, or that the build cannot load headless, runs on the harness's source and its record says so; Q235 of `ferrum-state`). Growth worse than cm6's class is `NONCONFORMANT`. Where cm6's call is flat because it hands its work to the caller's next step (it returns an internal array the caller then serializes, or the engine defers a copy until the result is read), the class is read on the call followed by that step, timed on both sides, and the call alone is reported beside it: what a caller waits for is the pair (Q144).
- Grep for whole-document materialization in operations cm6 performs locally.

**G9. Rules.**
- Dependencies follow the graph (`cargo tree`); no UI, windowing, shaping or GPU crate in the foundation.
- Licenses as `.claude/rules/rust-crates.md` Code 6 requires.
- The crate builds for the phone targets (`cargo check` for 64-bit and 32-bit Android and for iOS), and no source branches on the platform it is compiled for (D18).
- `cargo test` and `cargo clippy` with zero warnings, `cargo fmt --all -- --check` clean.
- No `unwrap()` or `expect()` on conditions valid input can trigger.

**G10. Cross-crate.**
- Every capability this crate owes to higher crates exists and is tested.
- Every capability it needs is present, or the dependent items are `BLOCKED` and listed.

## 3. Sampling and verification

- Reading checks cover every item when the crate has fewer than 100 in-scope items. Otherwise they cover at least 25%, chosen with a recorded seed, plus:
  - every item with a hazard;
  - every `CONTRACT` item;
  - every item a deviation touches;
  - every item with a behavior row that has the key `added` (written or corrected during implementation, after the specification's own verification: `specification.md` §4).
- The `rechecker` (`.claude/agents/rechecker.md`), which wrote none of the verdicts, then re-checks at least 10% of the verdicts that close a question (minimum 20): those that pass a test, a hazard, a mutant, an outcome or a list entry. A finding is not in that sample, because the consultant reads every finding before the verdict, and a wrong one shows there; a wrong pass shows nowhere else. The re-check derives each verdict from the sources the first verifier had before it reads the recorded line, re-runs the reproduction, and writes one row per line; a tool counts the rate by kind and by run, and its output goes to `verification.md` (M30, `docs/decisions/method.md`). The gate scripts are tools the orchestrator runs; no worker rewrites them.
- A wrong verdict is corrected as a class: the condition a correct verdict meets is tested on every verdict of that kind, not on the sampled ones. An overturn that refutes a premise is also carried to every line resting on it, found by a search of every line's evidence for the overturned line's id and place, and those lines are judged with the counterexample in hand, not blind: a blind reader re-derives the same premise (`ferrum-state`, `conformance-change.jsonl:262`, 2026-11-27). The sample is a measurement and is not repeated until clean; a second one is drawn only when the first found a verdict that passed a failing item, after the gate that let it pass is fixed for every item (`docs/workflow/specification.md` §8 items 4–5 give the reason).

## 4. Report and acceptance

`conformance.md` starts with the gate table: G1–G10, pass or fail, counts, a link to the findings. Then it gives:
- item, behavior, test and fixture counts;
- oracle seeds, case counts, coverage and sensitivity results;
- cost measurements;
- every `NONCONFORMANT` and `UNVERIFIED` row with its reproduction (input, cm6 output, Ferrum output);
- the list of items not ported;
- the improvement register: every row with its status and moment, and per adopted row the fixtures and tests that differ from cm6;
- the verification result.

The verdict is `CONFORMANT` only if every gate passes. A finding goes to the round of findings (the opening of this brief); a verdict is `NOT CONFORMANT` only where the consultant ends the stage with a finding open, which sends the crate back to the implementation stage.

Once the report is `CONFORMANT`, the consultant reviews every explained difference and accepts the verdict (an entry in `docs/decisions/`). The orchestrator then writes, in Portuguese for the maintainer:
- what the crate now does;
- the evidence;
- what is not ported and why;
- where Ferrum is now better than cm6, where it will be and when, and what was declined and why;
- what the consultant decided along the way and where to read it.

It goes in `dev/maintainer/reports/<crate>-conformance.md`. After acceptance, the crate's README is written from the report (its `src/README.md` is generated by `tools/src_readme.py` from the doc comments and checked at every gate, never written by hand: M72), the repository's `README.md` states which crates exist and their verdicts, and the crate gets its release mark:
- *the version*, in the crate's `Cargo.toml`: `0.1.0` at its first accepted verdict; while it is `0.x`, the minor number grows at each restated verdict that changes a behavior or the public API (an adopted improvement, a decided change), the patch number at one that changes neither. `publish = false` stays: nothing goes to crates.io until the maintainer decides it;
- *`crates/<crate>/CHANGELOG.md`*, one entry per version, newest first: the date, the cm6 release it conforms to, the verdict's commit and its record, and what changed for the person editing and for the code that calls the crate;
- *the tag and the release*, which no session makes: when the commit that adds the entry reaches `main` on GitHub, the workflow `.github/workflows/release.yml` runs `python3 tools/release.py publish`, which makes the annotated tag `<crate>-v<version>` on that commit, with the entry as its message, and the GitHub release of the tag, titled `<crate> <version>`, with the entry as its notes, marked a pre-release while the version is `0.x` (the API is provisional until the facade's first release, `docs/workflow/README.md` §4). It never moves a tag that exists: it fails on one whose commit or message differs. `python3 tools/release.py plan` prints, in any session, what the workflow will make and what already exists. Tags are made on GitHub because the cloud sessions' GitHub proxy refuses to push a tag and the local sandbox has no git credentials (M70).
The version and the entry are written by the orchestrator, from the accepted verdict, in one commit (`release(<crate>): <version>, …`) before the next step of the crate starts, after `python3 tools/release.py check <crate>` passes on them: the tag is made from the first commit that adds the entry and is never moved, so the entry is whole there or never (the check fails on a version other than `Cargo.toml`'s and on a register row adopted, declined or scheduled since the previous entry that the entry does not name); the commit reaches GitHub with the branch (`docs/workflow/README.md` §5 "Commits").

Then the crate's improvement delta runs (`docs/workflow/README.md` §1 "When an improvement is made"; the crate's `plan.md`). When it ends, every gate runs again at the delta's last commit (G2's mutation pass on the whole crate, M93; G8 for the entries the delta made slower, `docs/workflow/README.md` §1), the verdict is restated with the improvements listed, the report and the crate's README are brought up to date, and the crate gets its next release mark.

## 5. Do not

- fix code, tests or fixtures in a gate's, a verifier's or a re-check's run, or outside a card of the round of findings;
- accept a difference no decision explains, or a test named after a cm6 case without comparing its body;
- trust an oracle without its coverage and sensitivity checks;
- count `UNVERIFIED` as passing.

---

## Appendix A. Card template: `verifier` (conformance)

```
# verifier card: [crate] conformance, unit [unit]

Gates you check by reading: G2 (assertion quality), G3 (scenario and assertions), G7 (hazard tests) for items [ids].
Inputs: docs/parity/[crate]/ rows of the unit; crates/[crate]/ at commit [commit]; decisions [ids].
Write one line per verdict through python3 tools/conf_check.py [crate] line [run] (its --help gives the
fields, and it refuses a line it cannot check); evidence cites file:line on both sides.
Never change code or tests. Final report: verdict counts, every failing id with a one-line reason, unchecked ids.
```
