#!/bin/bash
# Batch B's per-row gates (docs/parity/ferrum-state/plan.md "Improvement delta" step 3 item 4, *At each code commit*):
# at each row's code commit, `impl_check row-gate <row> --later <the rows after it> --floor 5e7e822` (the parent of
# batch B's first reference commit, 9ab3cc3), `conf_check g6 --row <row> --changed <parent> --later <…>`,
# `impl_check tree`, `conf_check panics` and, from batch B, `conf_check panics --reach` (M77's review); at `.016`'s
# commit, the probe of `TextIterator::next` (`conformance/g3prime/text-next/run.sh`, M58); at `.018`'s body commit,
# its gates as *A row of kind `adds`* gives them (Q220: `g6 --changed` the parent of its skeleton, `impl_check code
# change --since` the commit of its tests). The tools of the commit this script runs at, copied with the shown lists
# into a worktree per commit (the tools take the repository root from their own path), as batch A's run4.sh did.
# M78 (3f11bd3) changed the graph g6 and panics --reach read, after the code commits: each worktree also gets HEAD's
# conformance/delta/imp*/unmarked.txt; at the `.012`, `.021` and `.018` commits, the line `src/facet.rs - BUILTINS`
# of HEAD's panics-unreached.txt is appended to the worktree's copy (at `.016` and `.002` it would close nothing and
# fail); with a tenth argument, the commit that judges `TextIntoIter::next` for `.016` after M78, its diff under crates/ is
# applied to `.016`'s worktree (its unmarked.txt is HEAD's already).
# Run from the repository root, alone:
#   bash docs/parity/ferrum-state/conformance/delta/batch-b/run.sh <scratch dir> <panics commit> <.016> <.002> <.012> <.021> <.018 skeleton> <.018 tests> <.018 body> [<TextIntoIter commit>]
set -u
G=$(realpath -m "$1"); P0=$2; C016=$3; C002=$4; C012=$5; C021=$6; SK=$7; TS=$8; C018=$9; X016=${10:-}
U=docs/parity/ferrum-state/conformance/panics-unreached.txt
BUILTINS=$(grep '^src/facet.rs - BUILTINS ' "$U")
F=5e7e822; S=docs/parity/ferrum-state/conformance/delta
A=state.imp.016; B=state.imp.002; C=state.imp.012; D=state.imp.021; E=state.imp.018
mkdir -p "$G/wt"
: > "$G/summary.txt"
run() { n=$1; w=$2; shift 2; echo "== $n: $*" >> "$G/summary.txt"; s=$(date +%s); (cd "$w" && "$@") > "$G/$n.txt" 2>&1; echo "exit $? in $(( $(date +%s)-s ))s" >> "$G/summary.txt"; grep -E '^FAIL|checks passed|check\(s\) failed|mismatch|panic' "$G/$n.txt" | head -20 | cut -c1-220 >> "$G/summary.txt"; }
tree() { w=$G/wt/$1; [ -d "$w" ] || git worktree add -q --detach "$w" "$1"; rm -rf "$w/tools"; cp -r tools "$w/tools"
  # untracked, so absent from a worktree: the harness and the mirrors
  for u in .harness mirrors/*/; do u=${u%/}; [ -e "$w/$u" ] || ln -s "$PWD/$u" "$w/$u"; done
  for f in $S/*/shown.jsonl $S/imp*/unmarked.txt; do [ -e "$f" ] && mkdir -p "$w/$(dirname "$f")" && cp "$f" "$w/$f"; done
  cp docs/parity/ferrum-state/conformance/README.md "$w/docs/parity/ferrum-state/conformance/README.md"; echo "$w"; }
gates() { d=$1; r=$2; c=$3; parent=$4; later=$5; w=$(tree "$c")
  case $d in 012|021|018) grep -qxF "$BUILTINS" "$w/$U" || echo "$BUILTINS" >> "$w/$U";; esac
  [ "$d" = 016 ] && [ -n "$X016" ] && git diff "$X016^" "$X016" -- crates/ | git -C "$w" apply
  L=${later:+--later $later}
  run "$d-row-gate" "$w" python3 tools/impl_check.py ferrum-state row-gate "$r" $L --floor $F
  run "$d-g6" "$w" python3 tools/conf_check.py ferrum-state g6 --row "$r" --changed "$parent" $L
  run "$d-tree" "$w" python3 tools/impl_check.py ferrum-state tree
  run "$d-panics" "$w" python3 tools/conf_check.py ferrum-state panics
  run "$d-panics-reach" "$w" python3 tools/conf_check.py ferrum-state panics --reach; }
w=$(tree "$P0"); run base-panics-reach "$w" python3 tools/conf_check.py ferrum-state panics --reach
gates 016 $A "$C016" "$(git rev-parse --short "$C016^")" $B,$C,$D,$E
# from the repository root, so that probe.out is written beside the probe in this tree, for the record
run 016-probe "$PWD" bash docs/parity/ferrum-state/conformance/g3prime/text-next/run.sh "$C016" "$G/probe"
gates 002 $B "$C002" "$(git rev-parse --short "$C002^")" $C,$D,$E
gates 012 $C "$C012" "$(git rev-parse --short "$C012^")" $D,$E
gates 021 $D "$C021" "$(git rev-parse --short "$C021^")" $E
w=$(tree "$SK"); run 018-skeleton-tree "$w" python3 tools/impl_check.py ferrum-state tree
w=$(tree "$TS"); run 018-tests-tree "$w" python3 tools/impl_check.py ferrum-state tree
gates 018 $E "$C018" "$(git rev-parse --short "$SK^")" ""
run 018-code "$G/wt/$C018" python3 tools/impl_check.py ferrum-state code change --since "$TS"
for c in "$P0" "$C016" "$C002" "$C012" "$C021" "$SK" "$TS" "$C018"; do git worktree remove --force "$G/wt/$c" 2>/dev/null; done
echo done >> "$G/summary.txt"
