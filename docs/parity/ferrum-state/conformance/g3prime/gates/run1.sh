#!/bin/bash
# conformance step 5 (g′) item 6: the gates of (g‴) on what I6r and W11 change (no function's code): the suite, the
# model of TextIterator::next, handoff, panics, panics --reach, tests, tree, G2's coverage with the #[ignore]d tests
# merged (Q191), and the heap-tie probe; no mutation and no control run (plan step 5 (g′) item 6)
cd /ferrum
G=.scratch/conformance/ferrum-state/g3prime
S=${CLAUDE_JOB_DIR:-/tmp}/tmp/g3prime; mkdir -p $S
N=nightly-2026-11-23
run() { n=$1; shift; echo "== $n: $*" >> $G/summary.txt; s=$(date +%s); "$@" > $G/$n.txt 2>&1; echo "exit $? in $(( $(date +%s)-s ))s" >> $G/summary.txt; grep -E '^FAIL|checks passed|check\(s\) failed|^test result|mismatch|FAILED' $G/$n.txt | grep -v " 0 passed; 0 failed" | cut -c1-220 >> $G/summary.txt; }
: > $G/summary.txt
git rev-parse --short HEAD >> $G/summary.txt
run suite cargo test -q -p ferrum-state --features __test --no-fail-fast
run text-next bash docs/parity/ferrum-state/conformance/g3prime/text-next/run.sh HEAD $S/text-next
run heap-tie bash docs/parity/ferrum-state/conformance/g3prime/heap-tie/run.sh HEAD $S/heap-tie
run handoff python3 tools/impl_check.py ferrum-state handoff --since text=c0ba180,change=ea896a1,rangeset=126dad7,state=efdebd2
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
echo done >> $G/summary.txt
