# ferrum-state: test-writer card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/test-writer.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/test-writer.md`).

## Improvement delta step 3, the pilot `state.imp.001`, run T1: its tests

**The step** is `docs/parity/ferrum-state/plan.md` "Improvement delta", step 3 item 2, for the row `state.imp.001` of `docs/parity/ferrum-state/raw/improvements.jsonl` (read its line: `better` is the rule). The crate conforms to cm6; the delta now makes it better than cm6 one row at a time. This row moves grapheme clusters from the table of `@marijn/find-cluster-break` 1.0.4 to UAX #29 extended grapheme clusters (Unicode 17.0), with one tailoring: a ZWJ (U+200D) stays joined to what follows unless that is Control, CR or LF. Its expected values never come from Ferrum: they come from cm6 with the rule written in as a patch (`docs/parity/ferrum-state/oracle/improvements/state.imp.001/patch`). That patch changes 133 fixtures, already in `docs/parity/ferrum-state/fixtures/improved/state.imp.001.jsonl` and compared by the replayer, and no cm6 test (0 of 172). So nothing of `cm6_*.rs` changes, and your work is the three items below. The code of the crate still ports 1.0.4 until the implementer's commit after yours: your tests are written to fail on it where the rule changes, and you report how.

The functions, as the crate exports them (`use ferrum_state::*`), every position a UTF-8 byte offset (D1): `find_cluster_break(s: &str, pos: usize, forward: bool, include_extending: bool) -> usize`; `count_column(string: &str, tab_size: usize, to: usize) -> usize`; `find_column(string: &str, col: usize, tab_size: usize) -> usize`. `crates/ferrum-state/src/` is not yours to read.

1. **The standard's test file.** A test in `crates/ferrum-state/tests/written_text.rs` that runs `GraphemeBreakTest`:
   - it takes the file `docs/parity/ferrum-state/oracle/improvements/state.imp.001/GraphemeBreakTest-<a>.<b>.<c>.txt`, where `(a, b, c)` is `unicode_segmentation::UNICODE_VERSION` (a dev-dependency of the crate, at 1.13.3: (17, 0, 0)). It fails with a message naming the path it looked for when no such file is present, so that a bump of the crate to another Unicode version fails until that version's file is added;
   - for each test line it does what `docs/parity/ferrum-state/oracle/improvements/state.imp.001/gbt.ts` does (read it whole: the parsing of a line and its comment at `:45-58`, the tailoring at `:59-62`, the boundaries walked forward from 0 and backward from the end with `include_extending` true at `:21-38`), with byte offsets in place of UTF-16 ones;
   - it collects every line that disagrees and fails once, with their count and the first ten (line number, the line, the boundaries found), rather than at the first;
   - it carries a `// covers:` line in the form of the file's others (`written_text.rs:58`), naming the behaviors of the row's `behaviors` field that it asserts.

   The reference gives `docs/parity/ferrum-state/oracle/improvements/state.imp.001/gbt.out`: 766 test lines, 766 agree, 18 of them changed by the tailoring. Plain cm6 disagrees on 116 lines. Report how many disagree on the crate's code at your commit.
2. **The columns are inverse around a tab.** A written test in `crates/ferrum-state/tests/written_text.rs` asserting, for every boundary `b` that `find_cluster_break` gives walking forward from 0, that `count_column(s, 4, b)` is the column the reference gives and that `find_column(s, that column, 4) == b`.
   - The strings and the reference's values are in `.scratch/delta/step3/imp001/inv-patched.out`, one line per string: the string as JSON, then `[boundary, column, findColumn(column)]` triples in UTF-16 offsets, which you convert to bytes. They were written by `.scratch/delta/step3/imp001/inv.ts` run on the patched cm6.
   - The same strings on plain cm6 are in `inv-plain.out`: two of them (`"\t́x"`, `"\tिx"`) are not inverse there (`state.cm6.216.d1`, which the row makes false).
   - `// covers:` as in item 1, naming the column behaviors of the row (`state.countColumn.*`, `state.findColumn.*` in its `behaviors`).
3. **Two G8 entries** (plan step 3 item 2; Q197 in `docs/decisions/ferrum-state.md`, "The improvement delta's step 2"): a backward search (`forward` false, `include_extending` true) from the end of a string, in `crates/ferrum-state/benches/g8.rs` and, with the same names, inputs and timing, in `docs/parity/ferrum-state/bench/g8.ts`, beside `char.find_cluster_break` (`g8.rs:244-247`, `g8.ts:186`):
   - `char.find_cluster_break.back_cluster`: one cluster of n code points, `a` followed by n − 1 U+0301;
   - `char.find_cluster_break.back_regional`: n regional indicators, U+1F1E6 and U+1F1E7 alternating, n even.

   Each takes the base 100 in place of `S`: cm6 examines O(k²) code points for a cluster of k (`state.findClusterBreak.B13` in `docs/parity/ferrum-state/conformance/costs.jsonl`), and the record runs every entry at n, 10n and 100n on both sides. These two texts are not ASCII: the position is the string's end on each side (its byte length in Rust, its UTF-16 length in cm6), and both files' headers, which say every text is ASCII (`g8.rs:5-6`, `g8.ts:3`), say so for these two entries. Run each side once at the three sizes with `--entry char.find_cluster_break` (a partial run, which writes under `target/g8/` and never the record), as the headers say, and report the times. The orchestrator adds the entries' rows to `docs/parity/ferrum-state/conformance/costs.jsonl` at its G8 run.

**Read** the line `state.imp.001` of `docs/parity/ferrum-state/raw/improvements.jsonl`; `gbt.ts` whole, and the first 50 lines of `GraphemeBreakTest-17.0.0.txt`; `crates/ferrum-state/tests/written_text.rs` `:1-75` with the Read tool first (the rules of `crates/**` load then, and bind your code: `.claude/rules/rust-crates.md`); `crates/ferrum-state/benches/g8.rs` `:1-130` and `:236-262`; `docs/parity/ferrum-state/bench/g8.ts` `:1-60` and `:180-192`.

**Write:** `crates/ferrum-state/tests/written_text.rs`, `crates/ferrum-state/benches/g8.rs`, `docs/parity/ferrum-state/bench/g8.ts`; your own scratch under `.scratch/delta/step3/imp001/t1/`. Nothing else: `Cargo.toml` already has the dev-dependency, and `docs/parity/ferrum-state/fixtures/` is not yours.

A fact that does not fit this card goes in the report as a question in the shape of `CLAUDE.md` "Raising a question".

**Check, run by you before you commit:**
- `cargo fmt --all`; `cargo clippy -p ferrum-state --all-targets --features __test`, with zero warnings;
- `cargo test -q -p ferrum-state --features __test --test written_text`: every test passes except your item 1, and item 2 on the two strings `inv-plain.out` marks not inverse; report each failure's message head;
- `cargo test -q -p ferrum-state --features __test --test cm6_text`, passing whole. The replay is not yours to run: at the base it fails with 101 mismatches, all fixtures of `state.imp.001`'s improved file;
- the two G8 runs of item 3;
- `python3 tools/impl_check.py ferrum-state tree`, passing whole.

**Commit** alone, with explicit paths, on the current branch, without pushing: `git commit -m 'test(ferrum-state): improvement delta step 3 T1, the tests of state.imp.001' -- crates/ferrum-state/tests/written_text.rs crates/ferrum-state/benches/g8.rs docs/parity/ferrum-state/bench/g8.ts`. Never `git add -A`.

**Report:** the checks' output; the tests' names, with the lines they occupy; item 1's count of lines that disagree on the code at your commit, and the first ten; item 2's failures; item 3's times at the three sizes on both sides; the questions; the two lines of `CLAUDE.md` "Reporting from a card".
