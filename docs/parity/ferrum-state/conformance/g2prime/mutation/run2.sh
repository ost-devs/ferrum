#!/bin/bash
# conformance step 5 (g′) item 5: the pass's 6 timeouts at 450 s (M26)
cd /ferrum
G=.scratch/conformance/ferrum-state/g2prime
T=/tmp/mutants-tmp
{ echo "== mutation-timeout"; s=$(date +%s); env TMPDIR=$T CARGO_PROFILE_TEST_OPT_LEVEL=1 cargo mutants -p ferrum-state --features __test --config $G/mutants-timeout.toml -j 2 --timeout 450 --output $G/mutation-timeout > $G/mutation-timeout-run.txt 2>&1; echo "exit $? in $(($(date +%s)-s))s"; tail -1 $G/mutation-timeout-run.txt; } >> $G/summary.txt
