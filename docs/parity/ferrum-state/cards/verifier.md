# ferrum-state: verifier card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/verifier.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/verifier.md`).

## Improvement delta step 3, the pilot `state.imp.001`, run V1: the diff against the row and cm6

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 5, for the row `state.imp.001` of `docs/parity/ferrum-state/raw/improvements.jsonl`. Read its line. `better` is what Ferrum now does instead of cm6, and `behaviors` are the only behaviors the row may move. The crate conformed to cm6. This row makes its grapheme clusters UAX #29 extended clusters at Unicode 17.0, with one tailoring. You did not write any of the three commits below. You read their diff against the row and against cm6, and you record what holds and what does not. Nothing of it is yours to fix.

The commits, each under its item of plan step 3:
- **The reference:** d5eb7cd (item 1). It holds `docs/parity/ferrum-state/oracle/improvements/state.imp.001/` (`patch`, `gbt.ts`, `gbt.out`, the Unicode file) and `docs/parity/ferrum-state/fixtures/improved/state.imp.001.jsonl`, and changes the row's `status`.
- **The tests:** 53e7b1e (the dev-dependency, the orchestrator's), b12454b and 6aaba4a (item 2).
- **The code:** 6c79c13 and 18c511e (item 3).

Read their diffs with `git show <commit>`.

**What to establish,** each with its evidence:
1. **The patch writes what `better` says, and nothing else.**
   - Read the patch against the package's code it replaces (`mirrors/marijn/find-cluster-break/src/index.js`; the patch targets the harness's built `.harness/state/node_modules/@marijn/find-cluster-break/dist/index.cjs`) and against `better`. Check:
     - the boundaries come from `Intl.Segmenter`;
     - the tailoring of a ZWJ;
     - the rule for `include_extending == false`;
     - "strictly after or before `pos`, else `pos`";
     - cm6's own path kept for a `pos` that is not an integer in 0..length.
   - That last path is wider than `reference` says, which names only `pos > length`. The spec-auditor widened it for `state.findClusterBreak.B15`. Say whether any fixture or behavior shows a difference from the narrower reading.
   - The patched and plain copies of cm6 are `.scratch/patches/ferrum-state/state.imp.001.improve/` and `.scratch/patches/ferrum-state/state.imp.001.plain/`. Run a probe in either from its directory with `npx --yes tsx --tsconfig tsconfig.json <your file>`, as `docs/parity/ferrum-state/written/inverse-tab.ts` is run.
2. **No fixture or test outside the row's behaviors moved.**
   - The tool's count: `python3 tools/oracle_patch.py ferrum-state improve state.imp.001 --out .scratch/delta/step3/imp001/v1/improved.jsonl`. It must end with no failure, and its output must equal the committed improved file line for line. It also lists the changed fixtures by behavior, and fails on any behavior outside the row.
   - The tests: `git diff 818586a 6aaba4a -- crates/ferrum-state/tests` must add tests and change no existing assertion. `git diff 0fe762b 18c511e -- crates/ferrum-state/tests crates/ferrum-state/benches docs/parity/ferrum-state/fixtures` must be empty.
   - Report any line that breaks either.
3. **The code does what the patch does.** Read `cluster_break` and its helpers in `crates/ferrum-state/src/char.rs` against the patch:
   - the tailoring;
   - the rule for `include_extending == false`, case by case;
   - `is_control` (the property Control, CR or LF, read from `unicode-segmentation`'s own rules and checked by a unit test against the patch's 17 ranges);
   - the ends of the string.

   The replay (0 mismatch, 133 fixtures compared with the improved output) and the test of `GraphemeBreakTest` 17.0 (766 lines) pass. Look for what they cannot show: inputs no fixture and no test line holds, such as `include_extending == false` on a ZWJ sequence, a regional-indicator run of odd length, or a lone CR before LF at `pos` between them. Settle each by a probe against the patched cm6 and the crate (a scratch Rust example under `.scratch/delta/step3/imp001/v1/`, depending on the crate by path).
4. **Each `cm6 deviation:` line says what is true.** There are five lines naming `state.imp.001`: `src/char.rs`, `src/column.rs` (two), `src/state.rs`, which `python3 tools/conf_check.py ferrum-state g6` lists. Each states which inputs cm6 and Ferrum treat differently (a Hangul syllable in jamo, an Indic conjunct, a Prepend character, a tag-sequence flag, an ideographic variant, CR LF, a mark after a control or tab, a control after a ZWJ). Check each claim with one probe on plain and patched cm6, and record each claim that is false or that the row does not make.
5. **The texts beside the code.** `crates/ferrum-state/src/README.md` (the `char` section) and `THIRD-PARTY-NOTICES.md` (the sections "@marijn/find-cluster-break" and "Unicode data"), against what the code and the patch now hold.

**Write** your findings as a new section at the end of `docs/parity/ferrum-state/verification.md`, `## Improvement delta: state.imp.001`. For each of the five points:
- what you checked, with the command or probe and its output;
- every mismatch as a reproduction: the input, plain cm6, patched cm6, Ferrum.

Probes and their outputs go under `.scratch/delta/step3/imp001/v1/`. A fact that does not fit this card is a question, written in the report in the shape of `CLAUDE.md` "Raising a question". You may ask `cm6-researcher` for a fact about cm6 or the package.

**Check, run by you before you commit:** `python3 tools/check_refs.py docs .claude tools --quiet`, with no finding in `docs/parity/ferrum-state/verification.md`.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'verify(ferrum-state): improvement delta step 3 V1, state.imp.001 against its row and cm6' -- docs/parity/ferrum-state/verification.md`. Never `git add -A`.

**Report:**
- the commit;
- per point, agree or the mismatches with their reproductions;
- the questions;
- the two lines of `CLAUDE.md` "Reporting from a card".
