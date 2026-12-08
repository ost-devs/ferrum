#!/bin/bash
# conformance step 5 (g′) item 3, M53: the 26 CLOSED mutant lines' mutants, run as the pass ran
cd /ferrum
G=.scratch/conformance/ferrum-state/gprime
T=/tmp/dev-home/.cache/claude-tmp/claude-1000/s/696398579110/scratchpad/mutants-tmp
run() { n=$1; shift; echo "== $n: $*" >> $G/summary3.txt; s=$(date +%s); "$@" > $G/$n.txt 2>&1; echo "exit $? in $(( $(date +%s)-s ))s" >> $G/summary3.txt; grep -E '^FAIL|checks passed|check\(s\) failed|mutants tested' $G/$n.txt | cut -c1-220 >> $G/summary3.txt; }
: > $G/summary3.txt
git rev-parse --short HEAD >> $G/summary3.txt
run mutation-closed-run env TMPDIR=$T CARGO_PROFILE_TEST_OPT_LEVEL=1 cargo mutants -p ferrum-state --features __test --config $G/mutants-closed.toml -j 2 --output $G/mutation-closed
echo done >> $G/summary3.txt
# then its one timeout at 450 s (M26)
run mutation-closed-timeout-run env TMPDIR=$T CARGO_PROFILE_TEST_OPT_LEVEL=1 cargo mutants -p ferrum-state --features __test --config $G/mutants-closed-timeout.toml -j 2 --timeout 450 --output $G/mutation-closed-timeout
echo done >> $G/summary3.txt
