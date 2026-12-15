#!/bin/bash
# Step 4 of docs/parity/ferrum-state/plan.md "Improvement delta", the restated verdict: every gate the restated record
# reads, at the restated verdict's code, in a worktree at <commit> with the untracked inputs linked in (the harness, the
# mirrors, G5's kept cases under .scratch/conformance), so that the main tree stays free:
#   - G1 to G4 and G9's hand-off parts (`impl_check handoff`), G4's patched rows (`oracle_patch against`), G5 under the
#     patches, G6, G9, G10, `tests`, `items`, `tree`, `src_readme --check`;
#   - coverage, the suite and then the #[ignore]d tests into one report (M54, E178), `panics --reach`;
#   - `cargo mutants` over the whole crate (the batches' passes mutated only what changed), the five mutants of
#     `checked_text_length` again in release with the ignored tests (as conformance/gprime/mutation/run1.sh), the
#     timeouts again at 30 times the unmutated test run and then 10 times that (M26), and `mutants-missed`;
#   - last, G8's timed run (the commands of the `g8-growth.txt` row of conformance/README.md), alone on the machine.
# Run from the repository root, alone on the machine:
#   bash docs/parity/ferrum-state/conformance/delta/step4/run.sh <scratch dir> <TMPDIR for cargo mutants> <commit>
set -u
G=$(realpath -m "$1"); T=$(realpath -m "$2"); C=$3
N=nightly-2026-11-23
R=$PWD
mkdir -p "$G" "$T"
W=$G/wt
[ -d "$W" ] || git worktree add -q --detach "$W" "$C"
for u in .harness mirrors/*/; do u=${u%/}; [ -e "$W/$u" ] || ln -s "$R/$u" "$W/$u"; done
mkdir -p "$W/.scratch"; [ -e "$W/.scratch/conformance" ] || ln -s "$R/.scratch/conformance" "$W/.scratch/conformance"
run() { n=$1; shift; echo "== $n: $*" >> "$G/summary.txt"; s=$(date +%s); (cd "$W" && "$@") > "$G/$n.txt" 2>&1; echo "exit $? in $(( $(date +%s)-s ))s" >> "$G/summary.txt"; grep -E '^FAIL|checks passed|check\(s\) failed|^test result|mutants tested|^missed|^ok ' "$G/$n.txt" | grep -v " 0 passed; 0 failed" | cut -c1-220 >> "$G/summary.txt"; }
: > "$G/summary.txt"
echo "## at $C ($(date -u +%F))" >> "$G/summary.txt"

run handoff python3 tools/impl_check.py ferrum-state handoff --since text=c0ba180,change=ea896a1,rangeset=126dad7,state=efdebd2
# handoff's full replay is full.jsonl; report.jsonl is the last replay, of one chunk (changed after the run of 2026-12-14)
cp "$W/target/replay/ferrum-state/full.jsonl" "$G/report.jsonl"
run against python3 tools/oracle_patch.py ferrum-state against
run g5 python3 tools/oracle_fresh.py ferrum-state --replay-only
cp "$R/.scratch/conformance/ferrum-state/fresh/decisions.jsonl" "$G/g5-decisions.jsonl"
run g6 python3 tools/conf_check.py ferrum-state g6
run g9 python3 tools/conf_check.py ferrum-state g9
run g10 python3 tools/conf_check.py ferrum-state g10
run tests python3 tools/conf_check.py ferrum-state tests
run items python3 tools/conf_check.py ferrum-state items
run tree python3 tools/impl_check.py ferrum-state tree
run rustdoc env RUSTC_BOOTSTRAP=1 cargo rustdoc -p ferrum-state -- -Z unstable-options --output-format json
(cd "$W" && python3 tools/ferrum_pub.py target/doc/ferrum_state.json crates/ferrum-state) > "$G/pub.jsonl"
run src-readme python3 tools/src_readme.py ferrum-state "$G/pub.jsonl" --check

# a cargo mutants config of exact names, one per line of a file
tmo() { python3 - "$1" > "$2" <<'PY'
import re, sys
print("# the timeouts of the pass, one exact name per mutant")
print("examine_re = [")
for n in open(sys.argv[1]).read().split("\n"):
    if n:
        print('  "^' + re.escape(n).replace("\\", "\\\\").replace('"', '\\"') + '$",')
print("]")
PY
}
# the whole crate's mutants (before coverage and `panics --reach`, whose builds under the tree cargo mutants would copy); checked_text_length's in release with the ignored tests
run mutation env TMPDIR="$T" CARGO_PROFILE_TEST_OPT_LEVEL=1 cargo mutants -p ferrum-state --features __test -j 2 --output "$G/mutation"
(cd "$W" && cargo mutants -p ferrum-state --features __test --list) | grep -E '(in| replace) checked_text_length( |$)' > "$G/ctl-names.txt"
tmo "$G/ctl-names.txt" "$G/mutants-ctl.toml"
run mutation-ctl env TMPDIR="$T" cargo mutants -p ferrum-state --features __test --config "$G/mutants-ctl.toml" -j 1 --profile release --cargo-test-arg=-- --cargo-test-arg=--include-ignored --output "$G/mutation-ctl"
# the timeouts again: 600 s is 30 times the unmutated test run of batch B's pass (20 s, M26); then mutants-missed sorts
# out the hangs, and only the timeouts it leaves run once more at the limit it names (3000 s at 6b59c9b)
RE=()
if [ -s "$G/mutation/mutants.out/timeout.txt" ]; then
  tmo "$G/mutation/mutants.out/timeout.txt" "$G/mutants-timeout.toml"
  run mutation-timeout env TMPDIR="$T" CARGO_PROFILE_TEST_OPT_LEVEL=1 cargo mutants -p ferrum-state --features __test --config "$G/mutants-timeout.toml" -j 2 --timeout 600 --output "$G/mutation-timeout"
  RE+=(--rerun "$G/mutation-timeout")
  if [ -s "$G/mutation-timeout/mutants.out/timeout.txt" ]; then
    rm -f "$R/.scratch/conformance/ferrum-state/mutants-missed.md"  # a failed run then leaves nothing for what follows to read
    run mutants-sort python3 tools/conf_check.py ferrum-state mutants-missed "$G/mutation" --rerun "$G/mutation-timeout"
    python3 - "$R/.scratch/conformance/ferrum-state/mutants-missed.md" "$G/mutation-timeout/mutants.out/timeout.txt" "$G/timeout-2.txt" <<'PY'
import re, sys
md = open(sys.argv[1]).read().split("\n## timeout (")
left = md[1].split("\n## ")[0] if len(md) > 1 else ""
want = {"crates/ferrum-state/" + m.group(1) + ": " + m.group(2).strip() for m in re.finditer(r"^- `(src/[^`]+)` (.+?)\s*$", left, re.M)}
have = [n for n in open(sys.argv[2]).read().split("\n") if n in want]
assert len(have) == len(want), (len(have), len(want))
open(sys.argv[3], "w").write("".join(n + "\n" for n in have))
PY
    L=$(grep -oE 'run again at [0-9,]+ s' "$R/.scratch/conformance/ferrum-state/mutants-missed.md" | head -1 | grep -oE '[0-9,]+' | tr -d ,)
    tmo "$G/timeout-2.txt" "$G/mutants-timeout-2.toml"
    if [ -s "$G/timeout-2.txt" ]; then
      run mutation-timeout-2 env TMPDIR="$T" CARGO_PROFILE_TEST_OPT_LEVEL=1 cargo mutants -p ferrum-state --features __test --config "$G/mutants-timeout-2.toml" -j 2 --timeout "${L:-3000}" --output "$G/mutation-timeout-2"
      RE+=(--rerun "$G/mutation-timeout-2")
    fi
  fi
fi
# the summary is removed first, so that a run that fails leaves no earlier summary to copy (the copy committed at c218e4d was one)
rm -f "$R/.scratch/conformance/ferrum-state/mutants-missed.md"
run mutants-missed python3 tools/conf_check.py ferrum-state mutants-missed "$G/mutation" "${RE[@]}"
cp "$R/.scratch/conformance/ferrum-state/mutants-missed.md" "$G/mutants-missed.md"

# G2's coverage: the suite, then the ignored tests, into one report
V=$G/coverage; mkdir -p "$V"
(cd "$W" && cargo +$N llvm-cov clean --workspace) >> "$G/summary.txt" 2>&1
run coverage-suite cargo +$N llvm-cov -p ferrum-state --features __test --no-fail-fast --branch --no-report
# the #[ignore]d tests into the same report (M54, as conformance/gprime/mutation/cov2.sh; E178: without them `coverage` fails)
run coverage-ignored timeout 2700 cargo +$N llvm-cov -p ferrum-state --features __test --no-fail-fast --branch --no-report -- --ignored --test-threads=1
(cd "$W" && cargo +$N llvm-cov report -p ferrum-state --branch --show-missing-lines) > "$V/report.txt" 2>&1
(cd "$W" && cargo +$N llvm-cov report -p ferrum-state --branch --json) > "$V/report.json" 2> "$V/json.err"
run coverage python3 tools/conf_check.py ferrum-state coverage "$V"
cp "$V/report.txt" "$G/coverage-report.txt"
run panics-reach python3 tools/conf_check.py ferrum-state panics --reach

# G8, alone on the machine: the commands of the g8-growth.txt row of conformance/README.md
run g8-rust cargo bench -q -p ferrum-state --bench g8
run g8-cm6 npx --yes tsx --tsconfig .harness/state/tsconfig.json docs/parity/ferrum-state/bench/g8.ts
run g8 python3 tools/conf_check.py ferrum-state g8 --sizes n,10n,100n --growth
cp "$W/docs/parity/ferrum-state/bench/rust.jsonl" "$G/g8-rust.jsonl"; cp "$W/docs/parity/ferrum-state/bench/cm6.jsonl" "$G/g8-cm6.jsonl"
cp "$W/docs/parity/ferrum-state/conformance/g8-growth.txt" "$G/g8-growth.txt" 2>/dev/null
git worktree remove --force "$W"
echo done >> "$G/summary.txt"
