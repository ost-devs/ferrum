#!/bin/bash
# step 5 (g′) item 4 (M54): G2's coverage with the #[ignore]d tests run into the same report
cd /ferrum
G=.scratch/conformance/ferrum-state/gprime
C=$G/coverage2; mkdir -p $C
S=$G/summary-cov2.txt
: > $S
git rev-parse --short HEAD >> $S
N=nightly-2026-11-23
cargo +$N llvm-cov clean --workspace >> $S 2>&1
s=$(date +%s); cargo +$N llvm-cov -p ferrum-state --features __test --no-fail-fast --branch --no-report > $C/run-suite.txt 2>&1; echo "suite: exit $? in $(( $(date +%s)-s ))s" >> $S
s=$(date +%s); /usr/bin/time -v timeout 2700 cargo +$N llvm-cov -p ferrum-state --features __test --no-fail-fast --branch --no-report -- --ignored --test-threads=1 > $C/run-ignored.txt 2>&1; echo "ignored: exit $? in $(( $(date +%s)-s ))s" >> $S
grep -E "Maximum resident|Elapsed" $C/run-ignored.txt >> $S
grep -E "^test result" $C/run-ignored.txt | grep -v " 0 passed" >> $S
cargo +$N llvm-cov report -p ferrum-state --branch --show-missing-lines > $C/report.txt 2>&1
cargo +$N llvm-cov report -p ferrum-state --branch --json > $C/report.json 2> $C/json.err
python3 tools/conf_check.py ferrum-state coverage $C > $G/coverage2.txt 2>&1; echo "coverage: exit $?" >> $S
grep -E "^FAIL|checks passed|uncovered|missed branch" $G/coverage2.txt | cut -c1-200 >> $S
echo done >> $S
