#!/bin/sh
# Runs one probe of this directory on a copy of crates/ferrum-state/src at a commit, with one delay patch applied.
# Usage, from the repository root (here = the directory that holds this script):
#   sh <here>/run.sh race-delay e39d410 find-delay-e39d410.patch 20 4
#   sh <here>/run.sh race-delay 3b642bf find-delay-3b642bf.patch 20 4
#   sh <here>/run.sh late-read 3b642bf late-read-delay-3b642bf.patch
# The copy and its build go to .scratch/conformance/ferrum-state/gprime/C4/race/<probe>-<commit>/.
set -e
here=$(dirname "$0")
probe=$1; commit=$2; patchfile=$3; shift 3
work=.scratch/conformance/ferrum-state/gprime/C4/race/$probe-$commit
rm -rf "$work"; mkdir -p "$work/ferrum-state"
git archive "$commit" crates/ferrum-state/src | tar -x -C "$work/ferrum-state" --strip-components=2 -f -
# the crate's own manifest inherits from the workspace; the copy stands alone, with the same dependency
cat > "$work/ferrum-state/Cargo.toml" <<'EOF'
[package]
name = "ferrum-state"
version = "0.0.0"
edition = "2024"
publish = false

[features]
__test = []

[dependencies]
serde_json = { version = "1", features = ["float_roundtrip"] }
EOF
patch -d "$work/ferrum-state" -p1 < "$here/$patchfile"
cp -r "$here/$probe" "$work/$probe"
cargo run --quiet --release --manifest-path "$work/$probe/Cargo.toml" -- "$@"
