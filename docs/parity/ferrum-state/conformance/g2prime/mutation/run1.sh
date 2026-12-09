#!/bin/bash
# conformance step 5 (g′) item 5: item 3's gates (M53 included) on what I5 (d961783) and W10 (0135e3c) change;
# G2's coverage with the #[ignore]d tests merged (Q191)
cd /ferrum
G=.scratch/conformance/ferrum-state/g2prime
T=/tmp/dev-home/.cache/claude-tmp/claude-1000/s/696398579110/scratchpad/mutants-tmp
N=nightly-2026-11-23
run() { n=$1; shift; echo "== $n: $*" >> $G/summary.txt; s=$(date +%s); "$@" > $G/$n.txt 2>&1; echo "exit $? in $(( $(date +%s)-s ))s" >> $G/summary.txt; grep -E '^FAIL|checks passed|check\(s\) failed|^test result|mutants tested' $G/$n.txt | grep -v " 0 passed; 0 failed" | cut -c1-220 >> $G/summary.txt; }
: > $G/summary.txt
git rev-parse --short HEAD >> $G/summary.txt
run suite cargo test -q -p ferrum-state --features __test --no-fail-fast
run handoff python3 tools/impl_check.py ferrum-state handoff --since text=c0ba180,change=ea896a1,rangeset=126dad7,state=efdebd2
run control-all python3 tools/impl_check.py ferrum-state control all
run panics python3 tools/conf_check.py ferrum-state panics
run panics-reach python3 tools/conf_check.py ferrum-state panics --reach
run tests python3 tools/conf_check.py ferrum-state tests
run tree python3 tools/impl_check.py ferrum-state tree
C=$G/coverage; mkdir -p $C
cargo +$N llvm-cov clean --workspace >> $G/summary.txt 2>&1
run coverage-suite cargo +$N llvm-cov -p ferrum-state --features __test --no-fail-fast --branch --no-report
echo "== coverage-ignored" >> $G/summary.txt; s=$(date +%s)
/usr/bin/time -v timeout 2700 cargo +$N llvm-cov -p ferrum-state --features __test --no-fail-fast --branch --no-report -- --ignored --test-threads=1 > $G/coverage-ignored.txt 2>&1; echo "exit $? in $(( $(date +%s)-s ))s" >> $G/summary.txt
grep -E "Maximum resident|Elapsed|^test result|FAILED|panicked" $G/coverage-ignored.txt | grep -v " 0 passed; 0 failed" | cut -c1-220 >> $G/summary.txt
cargo +$N llvm-cov report -p ferrum-state --branch --show-missing-lines > $C/report.txt 2>&1
cargo +$N llvm-cov report -p ferrum-state --branch --json > $C/report.json 2> $C/json.err
run coverage python3 tools/conf_check.py ferrum-state coverage $C
run mutation-ctl env TMPDIR=$T cargo mutants -p ferrum-state --features __test --config $G/mutants-ctl.toml -j 1 --profile release --cargo-test-arg=-- --cargo-test-arg=--include-ignored --output $G/mutation-ctl
run mutation env TMPDIR=$T CARGO_PROFILE_TEST_OPT_LEVEL=1 cargo mutants -p ferrum-state --features __test --config $G/mutants.toml -j 2 --output $G/mutation
echo done >> $G/summary.txt
