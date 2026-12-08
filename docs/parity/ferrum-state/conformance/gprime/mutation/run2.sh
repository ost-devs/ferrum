#!/bin/bash
# conformance step 5 (g′) item 3, after W9c: handoff alone at W9c's commit, then the pass's timeouts at 450 s (M26)
cd /ferrum
G=.scratch/conformance/ferrum-state/gprime
T=/tmp/dev-home/.cache/claude-tmp/claude-1000/s/696398579110/scratchpad/mutants-tmp
run() { n=$1; shift; echo "== $n: $*" >> $G/summary2.txt; s=$(date +%s); "$@" > $G/$n.txt 2>&1; echo "exit $? in $(( $(date +%s)-s ))s" >> $G/summary2.txt; grep -E '^FAIL|checks passed|check\(s\) failed|mutants tested' $G/$n.txt | cut -c1-220 >> $G/summary2.txt; }
: > $G/summary2.txt
git rev-parse --short HEAD >> $G/summary2.txt
run handoff python3 tools/impl_check.py ferrum-state handoff --since text=c0ba180,change=ea896a1,rangeset=126dad7,state=efdebd2
run mutation-timeout-run env TMPDIR=$T CARGO_PROFILE_TEST_OPT_LEVEL=1 cargo mutants -p ferrum-state --features __test --config $G/mutants-timeout.toml -j 2 --timeout 450 --output $G/mutation-timeout
echo done >> $G/summary2.txt
