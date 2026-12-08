#!/bin/bash
# conformance step 5 (g′) item 3: the orchestrator's gates on W9a, W9b and I4 (79b15c2 and later), in order
cd /ferrum
G=.scratch/conformance/ferrum-state/gprime
T=/tmp/dev-home/.cache/claude-tmp/claude-1000/s/696398579110/scratchpad/mutants-tmp
run() { n=$1; shift; echo "== $n: $*" >> $G/summary.txt; s=$(date +%s); "$@" > $G/$n.txt 2>&1; echo "exit $? in $(( $(date +%s)-s ))s" >> $G/summary.txt; grep -E '^FAIL|checks passed|check\(s\) failed|^test result' $G/$n.txt | cut -c1-220 >> $G/summary.txt; }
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
run coverage-run cargo +nightly-2026-11-23 llvm-cov -p ferrum-state --features __test --no-fail-fast --branch
cargo +nightly-2026-11-23 llvm-cov report -p ferrum-state --branch --show-missing-lines > $C/report.txt 2>&1
cargo +nightly-2026-11-23 llvm-cov report -p ferrum-state --branch --json > $C/report.json 2> $C/json.err
run coverage python3 tools/conf_check.py ferrum-state coverage $C
run mutation-ctl env TMPDIR=$T cargo mutants -p ferrum-state --features __test --config $G/mutants-ctl.toml -j 1 --profile release --cargo-test-arg=-- --cargo-test-arg=--include-ignored --output $G/mutation-ctl
run mutation env TMPDIR=$T CARGO_PROFILE_TEST_OPT_LEVEL=1 cargo mutants -p ferrum-state --features __test --config $G/mutants.toml -j 2 --output $G/mutation
echo done >> $G/summary.txt
