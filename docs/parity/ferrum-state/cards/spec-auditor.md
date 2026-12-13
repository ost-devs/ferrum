# ferrum-state: spec-auditor card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/spec-auditor.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/spec-auditor.md`).

## Improvement delta step 3, batch B (`state.imp.016`), run RB3: the clip of the range (Q213)

<!-- refs:planned -->

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 1: read it whole, and the sentence that starts "A spec-auditor run before batch B's replayer card". Also read:
- the row `state.imp.016` of `docs/parity/ferrum-state/raw/improvements.jsonl`;
- the rows `state.cm6.225.d1` to `.d3` of `docs/parity/ferrum-state/raw/decisions.jsonl`;
- `docs/decisions/ferrum-state.md` Q213.

RB2 committed `.016`'s reference at d9ca2da. The consultant then decided Q213: the reference also clips `from` and `to` to the document in `PartialTextCursor`'s constructor (`mirrors/cm6/state/src/text.ts:481-486`), and in `FlatPartial`'s constructor in `docs/parity/ferrum-state/oracle/cm6/text/interp.ts`, when both bounds are integers. The consultant's trial patch is `.scratch/delta/step3/batch-b/state.imp.016/q213/clip.patch`, and its run is `.scratch/delta/step3/batch-b/state.imp.016/q213/clip.improve.txt`.

What you commit is the expected value of everything that follows. A value your patch gets wrong becomes Ferrum's behavior.

1. *The patch.* Replace `docs/parity/ferrum-state/oracle/improvements/state.imp.016/patch` with the clipped patch.
   - Write it as RB2 wrote the first: `diff -u --label <path> --label <path>`, with hunks of `cm6/state/src/text.ts` and `oracle/cm6/text/interp.ts`, from your copies under `.scratch/delta/step3/batch-b/state.imp.016/rb3/`.
   - It must write the row's `reference` as it now stands, and nothing else. Compare it with `clip.patch`, and report any difference with why.
2. *The improved fixtures:* `python3 tools/oracle_patch.py ferrum-state improve state.imp.016`. It must end with no failure.
   - Expected: the same 10 fixtures of chunk `text`, with outputs byte-equal to the committed `docs/parity/ferrum-state/fixtures/improved/state.imp.016.jsonl`, which then stays unchanged; 0 of 172 cm6 tests changed; 0 script lines changed; `text:F7168` unchanged.
   - Any other result is a question in your report. Commit nothing then.
3. *The model.* `Model` of `docs/parity/ferrum-state/conformance/g3prime/text-next/probe.rs` gains the clip of the constructor.
   - Check it as RB2 did. RB2's checker is (`.scratch/delta/step3/batch-b/state.imp.016/rb2/modelcheck/`, `.scratch/delta/step3/batch-b/state.imp.016/rb2/cm6cases.ts`, `.scratch/delta/step3/batch-b/state.imp.016/rb2/kinds.out`). Run cm6's side under `python3 tools/oracle_patch.py ferrum-state run state.imp.016 <script.ts>` once item 1's patch is in place.
   - It must equal patched cm6 on every integer case of RB2's domain: give the count of cases and of differences.
   - Its panics must be only skips that end inside a character: give the count of each kind.
   - Its header and `main`'s `case(...)` labels describe the clipped arithmetic.
   - Do not run its `run.sh`: it runs at the implementer's commit.
4. *The clauses of the row's `better`*, as RB2 gave them, each with a fixture or "none". For each "none", give the program and the two outputs (patched and `--plain`).
   - Include the three inputs beyond the document of the consultant's trial (`.scratch/delta/step3/batch-b/state.imp.016/q213/d1ex.out`, and RB2's `.scratch/delta/step3/batch-b/state.imp.016/rb2/beyond.ts` under the clipped patch):
     - on "ab", `iterRange(0, 6)` with skips 0, 2, -2;
     - on "aéb", `iterRange(6, 1).next(-2)`;
     - on "ab", `iterRange(3, 5)` with skips 0, -1.
   - Read the `better` against every input Ferrum's types express, positions beyond the document included. A clause the patch does not make true on such an input is a question.

**Read:** the plan's item 1; the rows; Q213's record; `tools/oracle_patch.py` (the docstring, `patched`, `improve`, `run_script`); the consultant's `.scratch/delta/step3/batch-b/state.imp.016/q213/` and RB2's `.scratch/delta/step3/batch-b/state.imp.016/rb2/` files.

**Write:**
- `docs/parity/ferrum-state/oracle/improvements/state.imp.016/patch`;
- `docs/parity/ferrum-state/conformance/g3prime/text-next/probe.rs`;
- scratch files under `.scratch/delta/step3/batch-b/state.imp.016/rb3/`.

Nothing under `crates/`; no fixture and no row.

**Checks before the commit:**
- `python3 tools/oracle_patch.py ferrum-state improve state.imp.016` ends with no failure, and `git diff --quiet -- docs/parity/ferrum-state/fixtures/improved/state.imp.016.jsonl` succeeds.
- `python3 tools/spec_check.py ferrum-state` ends with "checks passed".
- `python3 tools/check_refs.py docs .claude tools --quiet` reports no finding in the files you wrote.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'spec(ferrum-state): improvement delta step 3 RB3, state.imp.016 clips the range (Q213)' -- docs/parity/ferrum-state/oracle/improvements/state.imp.016/patch docs/parity/ferrum-state/conformance/g3prime/text-next/probe.rs`. Never `git add -A`.

**Report:**
- the commit;
- item 1's comparison with `clip.patch`;
- item 2's counts;
- item 3's counts;
- item 4's clauses, with each "none" and its outputs.

Then questions in the shape of `CLAUDE.md` "Raising a question", and the two lines of `CLAUDE.md` "Reporting from a card".
