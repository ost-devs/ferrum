# ferrum-state: implementer card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/implementer.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/implementer.md`).

## Improvement delta step 3, run IQ2: the deviation line of `TextIterator::next` written from IQ's runs (Q221, VB-1)

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", the paragraph "After the batches", item 2, as `docs/decisions/ferrum-state.md` "2026-12-14 · Q221" decides it. Batch B's verifier found a clause of the `cm6 deviation:` line of `TextIterator::next` (`crates/ferrum-state/src/text.rs:1246`, row `state.imp.016`) false about cm6 (`docs/parity/ferrum-state/verification.md`, VB-1). Callers read this line to know where Ferrum's result differs from cm6's; the restated verdict (step 4) cites it.

**Redoes:** step 3 batch B IB, the code of batch B

**Continues:** step 3 Q221 IQ, the deviation line of TextIterator::next

**Where the first run stopped.** Run IQ ran the cases and stopped at its line before writing: its script and analysis are committed in `docs/parity/ferrum-state/conformance/delta/iq/` (their row in `docs/parity/ferrum-state/conformance/README.md` gives the commands). Do not run a new enumeration: read `docs/parity/ferrum-state/conformance/delta/iq/table2.txt`, which counts, per kind of first nonzero skip, the sequences equal on plain and patched cm6, differing at the call, and differing only later; patched cm6 is what Ferrum gives (VB). What its runs show:
- *Equal on every case:* no skip at all (506 sequences); `iter` and `iterLines()` without a range; reverse cursors after `done`; a range wholly at or past the document's end.
- *Forward over a range the document holds (`to <= length`), and every `iterLines` with a range:* they differ only where the first skip is negative and `0 < from < to` (`abcdef iterRange(2, 6) next(-1) next(0)`: plain "ef", patched "cdef"; `a|b|c iterLines(2, 4) next(-1)` then `next(0)` twice: plain "c", "" `done`, patched "b", "c", `done`); with `from` 0 they are equal (`abcdef iterRange(0, 6) next(-1) next(0)`: "abcdef" on both).
- *Forward with `to` beyond the document:* a negative skip given while the cursor stands at the document's end differs (`ab iterRange(0, 6) next(0) next(-2)`: plain "ab", "ab", patched "ab", "" `done`); `delta/iq/h4.py` shows every differing sequence of that kind differs first at such a call or at a negative first skip with `0 < from`.
- *Reverse, a positive first skip:* differs whether the larger bound is the document's end or below it (`aa iterRange(1, 0) next(1)`: plain "aa", patched "" `done`; `aa iterRange(2, 0) next(1)`: plain "aa", patched "a"; F0870's document `iterRange(12, 2) next(2)`: plain "four", patched "t").
- *Reverse, a negative first skip:* differs (`ab iterRange(1, 0) next(-1)`: plain "ab", patched "a"; `abc iterRange(3, 1) next(-1)`: plain "abc", which holds "a" before `from`, patched "bc").
- *Reverse, a skip of either sign after the first `next`:* some cases differ (`table2.txt` counts them).
- *The old line's clauses about cm6:* "ignores a positive skip before the first `next`" is false (above); "lowers one after it to the distance travelled" is cm6's arithmetic, which no output shows; the clauses on Ferrum's side, "given no skip … equal" and "going forward over a range the document holds … equal unless a negative first skip from a start above 0", hold on every case.

**The work: the doc comment only.** No code changes.
1. Write the line again under the rule of `.claude/agents/implementer.md` "Done means", the bullet "A `cm6 deviation:` line of an improvement": each clause about cm6 holds on every case of its kind the outputs show; a clause an output contradicts, or that no output shows, is not written; say of cm6 only what a caller needs to tell where Ferrum's result differs (where only some cases of a kind differ, the line may say that results can differ there, with no account of cm6's arithmetic, which is the row's `cm6` field). The line keeps `, see state.imp.016` at its end.
2. Regenerate `crates/ferrum-state/src/README.md` with the three commands of the `tools/src_readme.py` row of `tools/README.md` (without `--check`), and commit it with the line. It may change beyond your line: the file is generated, and `--check` already differs at your base on passages written by hand (`docs/decisions/method.md` "M72").

**First,** open `crates/ferrum-state/src/text.rs` with the Read tool, and change it with Edit, not through the shell: the rules of `crates/**` load only that way, and they bind this work.

**Read:** the row `state.imp.016` of `docs/parity/ferrum-state/raw/improvements.jsonl` (`better`, `cm6`); `docs/parity/ferrum-state/conformance/delta/iq/table2.txt`; `crates/ferrum-state/src/text.rs` around line 1246. Nothing else is needed.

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

**Commit** once, with explicit paths, on the current branch, without pushing: `git commit -m 'docs(ferrum-state): improvement delta step 3 IQ2, the deviation line of TextIterator::next read from runs (Q221)' -- crates/ferrum-state/src/text.rs crates/ferrum-state/src/README.md`. Never `git add -A`.

**Report:**
- the commit and the checks' output;
- the line before and after;
- each clause of the new line beside the kind of `table2.txt` or the named case that shows it;
- the questions;
- the two lines of `CLAUDE.md` "Reporting from a card".
