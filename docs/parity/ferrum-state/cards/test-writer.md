# ferrum-state: test-writer card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/test-writer.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/test-writer.md`).

## Improvement delta step 3, run TQ: the tests batch B's verifier found missing (Q221)

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", the paragraph "After the batches", item 1, as `docs/decisions/ferrum-state.md` "2026-12-14 · Q221" decides it. Batch B's verifier (`docs/parity/ferrum-state/verification.md`, "Improvement delta: batch B", findings VB-2, VB-3 and VB-4) found three inputs no check holds, where a regression of the crate would pass every gate. The code is right on each (VB probed it against patched cm6), so the expected values agree with it; VB names the mutants each test must tell from the code.

**Redoes:** none

**What to write:**
1. *VB-2, in `crates/ferrum-state/tests/written_text.rs`, beside the tests of `state.imp.016` (from its line 943).* A written test that a cursor of `iter_range` on `Text::of(&["abc"])`, forward (`iter_range(1, 3)`) and backward (`iter_range(2, 0)`), given a skip of `isize::MAX` and one of `isize::MIN`, before its first `next(0)` and after it, gives the value and `done` the patched cm6 gives. The mutants `>` to `<` and `>` to `==` at the skip's clip of `PartialCursor::next` overflow there ("attempt to add with overflow"), where the code returns "" and `done`.
   - The values come from a script you commit under `docs/parity/ferrum-state/written/`, in the form of `docs/parity/ferrum-state/written/partial-cursor.ts`, run with `python3 tools/oracle_patch.py ferrum-state run state.imp.016 <script>` (its `.out`) and with `--plain` (its `-plain.out`). cm6 cannot hold `isize::MAX` exactly (D17): the script gives each extreme skip as `Number.MAX_SAFE_INTEGER` or its negative, and as the distance to the far bound plus one. The patch clips every skip at or past that distance to it, so both stand for Rust's extremes; the script's output shows they agree, and the comment of the test says so.
2. *VB-3, a helper in `crates/ferrum-state/tests/`.* It serializes any `Serialize` value into a recorded tree: a sequence with the length it announced and its elements, a map likewise, an integer by value whatever its Rust type, a string, a bool, null. It fails when a sequence or map announces a length other than the number of elements it receives; a method no value of the crate calls may refuse. It has tests of its own (`.claude/rules/rust-crates.md` Tests 4): one per kind of value, and one per way it fails. No dependency is added: `bincode` is unmaintained and neither it nor `postcard` checks the length (the decision's "Why").
   - A written test in `crates/ferrum-state/tests/written_change.rs`, beside the tests of `state.imp.018` (from its line 968), that `ChangeDesc::as_json` and `ChangeSet::as_json` record through the helper the tree `to_json`'s `Value` records, on sets holding an unchanged part, a deletion, and replacements of one, two and three lines, and on their descriptions. The expected tree is `to_json`'s, which is `state.imp.018`'s reference, never one written by hand.
3. *VB-4.* The same test, and the comparison of `serde_json::to_string(&set.as_json())` with `serde_json::to_string(&set.to_json())`, on a replacement whose inserted text has 100 lines (a node of leaves) and one of 1,100 lines (a node of nodes). No check reaches the arm of the text's serialization for a node of the tree today.

Each test names the row's behavior it holds in its `// covers:` line (`state.imp.016` for item 1, `state.imp.018` for items 2 and 3).

**Read:**
- `docs/decisions/ferrum-state.md` "2026-12-14 · Q221"; the rows `state.imp.016` and `state.imp.018` of `docs/parity/ferrum-state/raw/improvements.jsonl`, whole (`better`, `reference`);
- `docs/parity/ferrum-state/verification.md`, VB-2, VB-3 and VB-4 (search `VB-2 (low)`, `VB-3 (low)`, `VB-4 (low)`);
- `docs/parity/ferrum-state/written/partial-cursor.ts` whole;
- `crates/ferrum-state/tests/written_text.rs` from line 943; `crates/ferrum-state/tests/written_change.rs` from line 968.

Read each with the Read tool first: the rules of `crates/**` load then, and bind your code (`.claude/rules/rust-crates.md`). `crates/ferrum-state/src/` is not yours to read.

**Write:**
- `crates/ferrum-state/tests/written_text.rs`, `crates/ferrum-state/tests/written_change.rs`, and the helper's file under `crates/ferrum-state/tests/`;
- your script and its outputs under `docs/parity/ferrum-state/written/`;
- your scratch under `.scratch/delta/step3/tq/`.

Nothing else. A fact that does not fit this card goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before you commit.** The tests that fail at your base:

```
Run at 9cafbab: python3 tools/impl_check.py ferrum-state row-gate
tests that fail at 9cafbab, with the improvement rows each names: 0
```

- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test`, with zero warnings.
- `cargo test -q -p ferrum-state --features __test`: every test passes.
- The script, run again, gives its committed `.out` and `-plain.out` byte for byte.
- `python3 tools/impl_check.py ferrum-state tree` passes.

**Commit** once, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): improvement delta step 3 TQ, the tests VB found missing (Q221)' -- <the test files, the helper, the files under docs/parity/ferrum-state/written/>`. Never `git add -A`.

**Report:**
- the checks' output and the commit;
- the tests' names, with the lines they occupy, and the helper's;
- the questions;
- the two lines of `CLAUDE.md` "Reporting from a card".
