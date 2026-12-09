#!/bin/bash
# conformance step 5 (g′) item 5: I5's 5 missed mutants with the ignored tests, overflow checks on
cd /ferrum
G=.scratch/conformance/ferrum-state/g2prime
T=$CLAUDE_JOB_DIR/tmp/mutants-tmp
{ echo "== mutation-ign"; s=$(date +%s); env TMPDIR=$T CARGO_PROFILE_TEST_OPT_LEVEL=1 cargo mutants -p ferrum-state --features __test --config $G/mutants-ign.toml -j 1 --timeout 900 --cargo-test-arg=-- --cargo-test-arg=--include-ignored --output $G/mutation-ign > $G/mutation-ign-run.txt 2>&1; echo "exit $? in $(($(date +%s)-s))s"; tail -1 $G/mutation-ign-run.txt; } >> $G/summary.txt
