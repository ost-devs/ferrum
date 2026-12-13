# ferrum-state: spec-auditor card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/spec-auditor.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/spec-auditor.md`).

## Improvement delta step 3, batch B (`state.imp.002`, `state.imp.016`), run RB4: the references narrowed to the domain (Q216, Q217)

<!-- refs:planned -->

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 1: read it whole, and its sub-item *Batch B's references narrowed to the domain*. Also read the rows `state.imp.002` and `state.imp.016` of `docs/parity/ferrum-state/raw/improvements.jsonl` (their `reference` texts already state the domain) and `docs/decisions/ferrum-state.md`, "2026-12-13 · Q215, Q216 and Q217".

The consultant's trial patches and runs, made at 8b24595:
- `.002`: `.scratch/delta/step3/batch-b/q217/patch`, `improve.txt`, `improved.jsonl`;
- `.016`: `.scratch/delta/step3/batch-b/q216/patch`, `improve.txt`, `improved.jsonl`, `nonneg.ts`.

What you commit is the expected value of everything that follows. A value your patch gets wrong becomes Ferrum's behavior.

Each row is done whole, item 1 to item 3, and committed before the next starts: `.002` first, then `.016`.

1. *The patch.* Write `docs/parity/ferrum-state/oracle/improvements/<row id>/patch` again.
   - Use `diff -u --label <path> --label <path>`, from your copies under `.scratch/delta/step3/batch-b/<row id>/rb4/`.
   - `.002`: the code-point loop only when `wordChars` is a string and `wordChars` and `char` are both well-formed.
   - `.016`: the range clipped in the constructor only when `start` and `end` are non-negative integers. Its arithmetic in `next` only when `this.from >= 0`, beside its integer tests, in the `text.ts` hunks and the `FlatPartial` hunks alike.
   - Compare each with the consultant's trial patch, and report any difference with why.
2. *The improved fixtures:* `python3 tools/oracle_patch.py ferrum-state improve <row id>`. It must end with no failure.
   - `.002`: 12 fixtures, those of `.scratch/delta/step3/batch-b/q217/improved.jsonl`. `text:F0642` and `text:F3504`, `F3510`, `F3516`, `F3546`, `F3576`, `F3582`, `F3612`, `F3618` leave the file.
   - `.016`: the same 10 fixtures, byte-equal to the committed `docs/parity/ferrum-state/fixtures/improved/state.imp.016.jsonl`, which then stays unchanged; `text:F7168` unchanged.
   - Both: 0 cm6 tests changed and 0 script lines changed.
   - Any other result is a question in your report. Commit nothing of that row then.
3. *Inputs outside the domain,* run under the patch and with `--plain`:
   - for `.002`, a `char` holding a lone surrogate;
   - for `.016`, a negative bound: `iterRange(-3, 9)` then `next(2)`, `next(-8)` on "abcdef".
   
   Each must give cm6's plain output. Give the program and both outputs.
4. *`.016`'s probe header.* In `docs/parity/ferrum-state/conformance/g3prime/text-next/probe.rs` (lines 50-53), the header says the patch applies to "non-negative integers". `Model` does not change. This goes in `.016`'s commit.

**Read:** the plan's item 1; the two rows; the record of Q215 to Q217; `tools/oracle_patch.py` (the docstring, `patched`, `improve`, `run_script`); the consultant's trial files.

**Write:**
- `docs/parity/ferrum-state/oracle/improvements/state.imp.002/patch` and `docs/parity/ferrum-state/oracle/improvements/state.imp.016/patch`;
- `docs/parity/ferrum-state/fixtures/improved/state.imp.002.jsonl`, written by the tool;
- `docs/parity/ferrum-state/conformance/g3prime/text-next/probe.rs`, its header only;
- scratch files under `.scratch/delta/step3/batch-b/`.

Nothing under `crates/`, and no row.

**Checks before each commit:**
- `improve` ends with no failure;
- `python3 tools/spec_check.py ferrum-state` ends with "checks passed";
- `python3 tools/check_refs.py docs .claude tools --quiet` reports no finding in the files you wrote.

**Commit** each row alone, with explicit paths, on the current branch, without pushing: `git commit -m 'spec(ferrum-state): improvement delta step 3 RB4, <row id> narrowed to the domain' -- <its paths>`. Never `git add -A`.

**Report,** per row:
- the commit;
- item 1's comparison;
- item 2's counts and lists;
- item 3's outputs.

Then questions in the shape of `CLAUDE.md` "Raising a question", and the two lines of `CLAUDE.md` "Reporting from a card".
