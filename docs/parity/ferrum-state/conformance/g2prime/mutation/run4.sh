#!/bin/bash
# conformance step 5 (g′) item 5: map_set's timeout again at 3,000 s (M26)
cd /ferrum
G=.scratch/conformance/ferrum-state/g2prime
T=$CLAUDE_JOB_DIR/tmp/mutants-tmp2
mkdir -p $T
{ echo "== mutation-timeout-2"; s=$(date +%s); env TMPDIR=$T CARGO_PROFILE_TEST_OPT_LEVEL=1 cargo mutants -p ferrum-state --features __test --config $G/mutants-timeout-2.toml -j 1 --timeout 3000 --output $G/mutation-timeout-2 > $G/mutation-timeout-2-run.txt 2>&1; echo "exit $? in $(($(date +%s)-s))s"; tail -1 $G/mutation-timeout-2-run.txt; } >> $G/summary.txt
