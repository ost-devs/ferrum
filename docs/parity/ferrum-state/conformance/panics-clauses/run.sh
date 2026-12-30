#!/bin/bash
# Builds probe.rs against the crate in a scratch crate and writes the outcomes; then checks each text's clauses.
# Usage: bash docs/parity/ferrum-state/conformance/panics-clauses/run.sh [<a repository root whose crate is probed>]
# The outcomes go to .scratch/panics-clauses/probe.tsv (600 KB, written again in seconds), the check to clauses.out.
cd "$(git rev-parse --show-toplevel)" || exit 1
R=${1:-$PWD}; D=docs/parity/ferrum-state/conformance/panics-clauses; S=.scratch/panics-clauses
mkdir -p $S/src; cp $D/probe.rs $S/src/main.rs
printf '[package]\nname = "panics-clauses"\nversion = "0.0.0"\nedition = "2024"\n[workspace]\n[dependencies]\nferrum-state = { path = "%s/crates/ferrum-state" }\n' "$R" > $S/Cargo.toml
cargo run -q --manifest-path $S/Cargo.toml > $S/probe.tsv || exit 1
{ echo "== outcomes"; cut -f1,4 $S/probe.tsv | sort | uniq -c
for t in "$D"/clauses-*.txt; do echo "== $(basename "$t")"; python3 tools/oracle_patch.py ferrum-state clauses $S/probe.tsv "$t"; echo "exit $?"; done; } > $D/clauses.out
