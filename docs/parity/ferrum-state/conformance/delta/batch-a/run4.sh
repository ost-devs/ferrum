#!/bin/bash
# Q208 (plan.md "Improvement delta" step 3 item 4, *What an improved fixture shows*): the shown lists of the pilot and
# batch A, written by `impl_check shown` from the replay of their rows adopted and their code not in (0fe762b for
# `.001`, 9a37101 for batch A), then the gates the decision runs again with them: `handoff` on c152c67's tree,
# `row-gate` at 4f96503 (`.013`) and 0d62eec (`.019`). The tools of the commit this script runs at, copied with the
# shown lists into a worktree per commit (the tools take the repository root from their own path), as run3.sh did.
# The trial the plan asks for: a list written at 4a28aa6 (the code in, nothing shown) makes row-gate at 4f96503 fail.
# Run from the repository root, alone:  bash docs/parity/ferrum-state/conformance/delta/batch-a/run4.sh <scratch dir>
set -u
G=$1; F=33e89e7; S=docs/parity/ferrum-state/conformance/delta
A=state.imp.013; B=state.imp.019; C=state.imp.015; D=state.imp.003
mkdir -p "$G/wt"
: > "$G/summary4.txt"
run() { n=$1; w=$2; shift 2; echo "== $n: $*" >> "$G/summary4.txt"; s=$(date +%s); (cd "$w" && "$@") > "$G/$n.txt" 2>&1; echo "exit $? in $(( $(date +%s)-s ))s" >> "$G/summary4.txt"; grep -E '^FAIL|checks passed|check\(s\) failed' "$G/$n.txt" | cut -c1-220 >> "$G/summary4.txt"; }
tree() { w=$G/wt/$1; [ -d "$w" ] || git worktree add -q --detach "$w" "$1"; rm -rf "$w/tools"; cp -r tools "$w/tools"
  # untracked, so absent from a worktree: handoff's literals check runs .harness/ and reads cm6's tests in mirrors/
  for u in .harness mirrors/*/; do u=${u%/}; [ -e "$w/$u" ] || ln -s "$PWD/$u" "$w/$u"; done
  for f in $S/*/shown.jsonl; do [ -e "$f" ] && mkdir -p "$w/$(dirname "$f")" && cp "$f" "$w/$f"; done
  # this commit's conformance/README.md, which records the copied lists, so that handoff's check_refs (these tools)
  # reads the record as it stands now: run2's handoff2.txt found the tree of c152c67 clean with the tools of then
  cp docs/parity/ferrum-state/conformance/README.md "$w/docs/parity/ferrum-state/conformance/README.md"; echo "$w"; }
w=$(tree 0fe762b); run shown-imp001 "$w" python3 tools/impl_check.py ferrum-state shown imp001 state.imp.001
mkdir -p $S/imp001; cp "$w/$S/imp001/shown.jsonl" $S/imp001/shown.jsonl
w=$(tree 9a37101); run shown-batch-a "$w" python3 tools/impl_check.py ferrum-state shown batch-a $A,$B,$C,$D
cp "$w/$S/batch-a/shown.jsonl" $S/batch-a/shown.jsonl
w=$(tree c152c67); run handoff3 "$w" python3 tools/impl_check.py ferrum-state handoff --since text=c0ba180,change=ea896a1,rangeset=126dad7,state=efdebd2
w=$(tree 4f96503); run 013-row-gate-shown "$w" python3 tools/impl_check.py ferrum-state row-gate $A --later $B,$C,$D --floor $F
w=$(tree 0d62eec); run 019-row-gate-shown "$w" python3 tools/impl_check.py ferrum-state row-gate $B --later $C,$D --floor $F
# the trial: a list written with the code in
w=$(tree 4a28aa6); run trial-shown-code-in "$w" python3 tools/impl_check.py ferrum-state shown batch-a $A,$B,$C,$D
w4=$G/wt/4f96503; cp "$w/$S/batch-a/shown.jsonl" "$w4/$S/batch-a/shown.jsonl"
run trial-013-row-gate-code-in "$w4" python3 tools/impl_check.py ferrum-state row-gate $A --later $B,$C,$D --floor $F
for c in 0fe762b 9a37101 c152c67 4f96503 0d62eec 4a28aa6; do git worktree remove --force "$G/wt/$c"; done
echo done >> "$G/summary4.txt"
