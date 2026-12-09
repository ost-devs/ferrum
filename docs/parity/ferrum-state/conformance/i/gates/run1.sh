#!/bin/bash
# conformance step 5 (i), item 4: the gates on the last commit (plan step 5 (i), "First call"): the full replay
# (handoff), g1, g6, panics, panics --reach, tests, tree, and items on a copy of that replay's report, taken right
# after handoff (run 1 read a partial report: handoff's own control and trace runs had replaced it, W77)
cd /ferrum
G=.scratch/conformance/ferrum-state/i/gates; mkdir -p $G
run() { n=$1; shift; echo "== $n: $*" >> $G/summary.txt; s=$(date +%s); "$@" > $G/$n.txt 2>&1; echo "exit $? in $(( $(date +%s)-s ))s" >> $G/summary.txt; grep -E '^FAIL|checks passed|check\(s\) failed|^test result|mismatch|FAILED' $G/$n.txt | grep -v " 0 passed; 0 failed" | cut -c1-220 >> $G/summary.txt; }
: > $G/summary.txt
git rev-parse --short HEAD >> $G/summary.txt
run handoff python3 tools/impl_check.py ferrum-state handoff --since text=c0ba180,change=ea896a1,rangeset=126dad7,state=efdebd2
cp target/replay/ferrum-state/report.jsonl $G/report.jsonl   # what handoff leaves is the full replay (W77)
run g1 python3 tools/conf_check.py ferrum-state g1
run g6 python3 tools/conf_check.py ferrum-state g6
run panics python3 tools/conf_check.py ferrum-state panics
run panics-reach python3 tools/conf_check.py ferrum-state panics --reach
run tests python3 tools/conf_check.py ferrum-state tests
run tree python3 tools/impl_check.py ferrum-state tree
run items python3 tools/conf_check.py ferrum-state items --report $G/report.jsonl
echo done >> $G/summary.txt
