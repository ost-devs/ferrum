# ferrum-state: implementer card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/implementer.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/implementer.md`).

## Improvement delta step 3, run IQ: the deviation line of `TextIterator::next` written again (Q221, VB-1)

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", the paragraph "After the batches", item 2, as `docs/decisions/ferrum-state.md` "2026-12-14 · Q221" decides it. Batch B's verifier (`docs/parity/ferrum-state/verification.md`, "Improvement delta: batch B", VB-1) found a clause of the `cm6 deviation:` line of `TextIterator::next` (`crates/ferrum-state/src/text.rs:1246`, row `state.imp.016`) false about cm6: it says cm6's reverse cursor "ignores a positive skip before the first `next`", which holds only where the range's larger bound is the document's end (`Text.of(["aa"]).iterRange(1, 0).next(1)`: plain cm6 "aa", patched cm6 and Ferrum "" and `done`). The clause was written against its author's own run, which showed the skip moving (`docs/decisions/method.md` "M69 reopened"). Callers read this line to know where Ferrum's result differs from cm6's; the restated verdict (step 4) cites it.

**Redoes:** step 3 batch B IB, the code of batch B

**The work: the doc comment only.** No code changes; the code is right (VB probed it against patched cm6).
1. Write a script under `.scratch/delta/step3/iq/` and run it with `python3 tools/oracle_patch.py ferrum-state run state.imp.016 <script.ts>` and with `--plain`. Its cases: VB-1's inputs (`Text.of(["aa"]).iterRange(1, 0).next(1)`; `iterRange(12, 2).next(2)` on F0870's document); reverse cursors whose larger bound is the document's end and below it; forward cursors likewise; a skip of each sign, before the first `next` and after it; and every other kind of input the line now names. Vary every bound and position the call reads, below, at and above each other.
2. Write the line again under the rule of `.claude/agents/implementer.md` "Done means", the bullet "A `cm6 deviation:` line of an improvement": each clause about cm6 holds on every case of its kind your outputs show; a clause an output contradicts, or that no output shows, is not written; say of cm6 only what a caller needs to tell where Ferrum's result differs. The line keeps `, see state.imp.016` at its end.
3. Regenerate `crates/ferrum-state/src/README.md` with the three commands of the `tools/src_readme.py` row of `tools/README.md` (without `--check`), and commit it with the line. It may change beyond your line: the file is generated, and `--check` already differs at your base on passages written by hand (`docs/decisions/method.md` "M72").

**First,** open `crates/ferrum-state/src/text.rs` with the Read tool, and change it with Edit, not through the shell: the rules of `crates/**` load only that way, and they bind this work.

**Read:**
- the row `state.imp.016` of `docs/parity/ferrum-state/raw/improvements.jsonl` (`better`, `cm6`, `reference`);
- `docs/parity/ferrum-state/oracle/improvements/state.imp.016/patch`;
- VB-1 in `docs/parity/ferrum-state/verification.md` (search `VB-1 (low)`);
- `docs/parity/ferrum-state/written/partial-cursor.ts` and `docs/parity/ferrum-state/written/partial-cursor-extreme-skip.ts`, for the form of a script;
- `crates/ferrum-state/src/text.rs` around line 1246, and the lines of `PartialCursor::next` and `PartialCursor::next_inner` it describes.

**Commit paths**, checked by the orchestrator with `python3 .claude/hooks/guard.py paths implementer`: `crates/ferrum-state/src/text.rs` and `crates/ferrum-state/src/README.md`. Nothing else. A fact that does not fit this card goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before you commit.** The tests that fail at your base:

```
Run at df0103f: python3 tools/impl_check.py ferrum-state row-gate
tests that fail at df0103f, with the improvement rows each names: 0
```

- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test` with zero warnings;
- `cargo test -q -p ferrum-state --features __test`: every test passes;
- `python3 tools/conf_check.py ferrum-state g6` passes;
- the three commands of the `tools/src_readme.py` row of `tools/README.md`, the last with `--check`, pass;
- `python3 tools/impl_check.py ferrum-state tree` passes.

**Commit** once, with explicit paths, on the current branch, without pushing: `git commit -m 'docs(ferrum-state): improvement delta step 3 IQ, the deviation line of TextIterator::next read from runs (Q221)' -- crates/ferrum-state/src/text.rs crates/ferrum-state/src/README.md`. Never `git add -A`.

**Report:**
- the commit and the checks' output;
- the line before and after;
- each clause of the new line beside the cases that show it, with their plain and patched outputs;
- each clause of the old line you dropped, with the output that contradicts it or the reason no output shows it;
- the questions;
- the two lines of `CLAUDE.md` "Reporting from a card".
