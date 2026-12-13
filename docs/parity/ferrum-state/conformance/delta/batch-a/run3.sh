#!/bin/bash
# Batch A's per-row gates as Q207 decided (plan.md "Improvement delta" step 3 item 4, "Batch A"): `impl_check row-gate`
# and `conf_check g6 --row --changed --later` at each code commit, floor 33e89e7, with the tools of the commit this
# script is run at, in a worktree per commit (the tools take the repository root from their own path); and the two
# failures the plan expects, at 4f96503 with `.019` left out of --later. Run from the repository root, alone:
#   bash docs/parity/ferrum-state/conformance/delta/batch-a/run3.sh <scratch dir>
set -u
G=$1; F=33e89e7
A=state.imp.013; B=state.imp.019; C=state.imp.015; D=state.imp.003
mkdir -p "$G/wt"
: > "$G/summary3.txt"
run() { n=$1; w=$2; shift 2; echo "== $n: $*" >> "$G/summary3.txt"; s=$(date +%s); (cd "$w" && "$@") > "$G/$n.txt" 2>&1; echo "exit $? in $(( $(date +%s)-s ))s" >> "$G/summary3.txt"; grep -E '^FAIL|checks passed|check\(s\) failed' "$G/$n.txt" | cut -c1-220 >> "$G/summary3.txt"; }
tree() { w=$G/wt/$1; [ -d "$w" ] || git worktree add -q --detach "$w" "$1"; rm -rf "$w/tools"; cp -r tools "$w/tools"; echo "$w"; }
w=$(tree 9a37101); run base-row-gate "$w" python3 tools/impl_check.py ferrum-state row-gate --later $A,$B,$C,$D --floor $F
w=$(tree 4f96503); run 013-row-gate "$w" python3 tools/impl_check.py ferrum-state row-gate $A --later $B,$C,$D --floor $F
run 013-g6 "$w" python3 tools/conf_check.py ferrum-state g6 --row $A --changed 498f95d --later $B,$C,$D
run 013-row-gate-without-019 "$w" python3 tools/impl_check.py ferrum-state row-gate $A --later $C,$D --floor $F
run 013-g6-without-019 "$w" python3 tools/conf_check.py ferrum-state g6 --row $A --changed 498f95d --later $C,$D
w=$(tree 0d62eec); run 019-row-gate "$w" python3 tools/impl_check.py ferrum-state row-gate $B --later $C,$D --floor $F
run 019-g6 "$w" python3 tools/conf_check.py ferrum-state g6 --row $B --changed 4f96503 --later $C,$D
w=$(tree 1f8a0d6); run 015-row-gate "$w" python3 tools/impl_check.py ferrum-state row-gate $C --later $D --floor $F
run 015-g6 "$w" python3 tools/conf_check.py ferrum-state g6 --row $C --changed 0d62eec --later $D
w=$(tree 4a28aa6); run 003-row-gate "$w" python3 tools/impl_check.py ferrum-state row-gate $D --floor $F
run 003-g6 "$w" python3 tools/conf_check.py ferrum-state g6 --row $D --changed 1f8a0d6
for c in 9a37101 4f96503 0d62eec 1f8a0d6 4a28aa6; do git worktree remove --force "$G/wt/$c"; done
echo done >> "$G/summary3.txt"
