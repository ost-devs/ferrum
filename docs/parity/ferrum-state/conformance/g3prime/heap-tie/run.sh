#!/bin/bash
# Plan step 5 (g′) item 6: the probe of state.cm6.190.d3's two sites. In a worktree of <commit> (default HEAD), with
# no patch, then with each patch (HeapCursor::forward panicking where cm6's HeapCursor.forward throws; find_min_index
# panicking at its tie where cm6's findMinIndex throws), run written_rangeset and cm6_rangeset and write each run's
# failing tests to <name>.out beside this script. The two tests of state.cm6.190.d3 must fail under each patch.
# Run from the repository root: bash docs/parity/ferrum-state/conformance/g3prime/heap-tie/run.sh [<commit>] <scratch dir>
set -u
commit=${1:-HEAD}; scratch=${2:?give a scratch directory}
here=$(cd "$(dirname "$0")" && pwd); root=$(pwd)
wt="$scratch/heap-tie-wt"; export CARGO_TARGET_DIR="$scratch/heap-tie-target"
git worktree add --detach "$wt" "$commit" >/dev/null
for name in none forward find-min-index; do
  (cd "$wt" && git checkout -q -- . && { [ "$name" = none ] || git apply "$here/$name.patch"; } &&
   cargo test -p ferrum-state --features __test --test written_rangeset --test cm6_rangeset --no-fail-fast 2>&1) > "$scratch/$name.log"
  { echo "# commit $(git rev-parse --short "$commit"), patch $name"; grep -E '^test .* FAILED$|^test result' "$scratch/$name.log"; } > "$here/$name.out"
done
git worktree remove --force "$wt"
