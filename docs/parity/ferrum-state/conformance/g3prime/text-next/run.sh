#!/bin/bash
# Plan step 5 (g′) item 6 (M58): the check of the # Panics of TextIterator::next. In a worktree of <commit> (default
# HEAD), build probe.rs in a scratch project that depends on the worktree's ferrum-state, run it, and write its
# output to probe.out beside this script. probe.rs models, on a flat string, the arithmetic of every cursor's
# next(skip) (rows state.cm6.225.d1 to .d3: the clip, the raise, the clip at the far end, the reader's walk, which
# stops at the document's ends, and the cut at the range's bound), and compares it with the crate on every small
# input: texts of up to four characters of "a", "é", "€" and a line break; every range with bounds up to len + 2;
# skips -4 to 4 at two steps and -3, 0, 2 at a third; iter in both directions, iter_range, iter_lines with a range.
# Exit 1: the model and the crate differ, or a cursor panicked on an ASCII text or while every skip given was 0.
# Run from the repository root: bash docs/parity/ferrum-state/conformance/g3prime/text-next/run.sh [<commit>] <scratch dir>
set -u
commit=${1:-HEAD}; scratch=${2:?give a scratch directory}
here=$(cd "$(dirname "$0")" && pwd)
wt="$scratch/text-next-wt"; proj="$scratch/text-next-probe"; export CARGO_TARGET_DIR="$scratch/text-next-target"
git worktree add --detach "$wt" "$commit" >/dev/null
mkdir -p "$proj/src"; cp "$here/probe.rs" "$proj/src/main.rs"; cp "$wt/rust-toolchain.toml" "$proj/"
cat > "$proj/Cargo.toml" <<TOML
[package]
name = "text-next-probe"
version = "0.0.0"
edition = "2021"
[dependencies]
ferrum-state = { path = "$wt/crates/ferrum-state" }
[workspace]
TOML
{ echo "# commit $(git rev-parse --short "$commit")"; (cd "$proj" && cargo run --release -q); } > "$here/probe.out"; status=$?
git worktree remove --force "$wt"
exit $status
