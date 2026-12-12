#!/bin/bash
# The gates of the improvement delta's pilot state.imp.001 (docs/parity/ferrum-state/plan.md "Improvement delta",
# step 3 item 4), on the implementer's code commit. Run from the repository root, alone on the machine:
#   bash docs/parity/ferrum-state/conformance/delta/imp001/run.sh <the code commit's parent> <scratch dir> <TMPDIR for cargo mutants>
# Writes <scratch dir>/summary.txt and one file per gate; the record copies them beside this script.
set -u
BASE=$1; G=$2; T=$3
N=nightly-2026-11-23
ROW=state.imp.001
mkdir -p "$G" "$T"
run() { n=$1; shift; echo "== $n: $*" >> "$G/summary.txt"; s=$(date +%s); "$@" > "$G/$n.txt" 2>&1; echo "exit $? in $(( $(date +%s)-s ))s" >> "$G/summary.txt"; grep -E '^FAIL|checks passed|check\(s\) failed|^test result|mutants tested|improved|^state\.imp' "$G/$n.txt" | grep -v " 0 passed; 0 failed" | cut -c1-220 >> "$G/summary.txt"; }
: > "$G/summary.txt"
echo "HEAD $(git rev-parse --short HEAD), base $BASE" >> "$G/summary.txt"
run suite cargo test -q -p ferrum-state --features __test --no-fail-fast
run handoff python3 tools/impl_check.py ferrum-state handoff --since text=c0ba180,change=ea896a1,rangeset=126dad7,state=efdebd2
cp target/replay/ferrum-state/report.jsonl "$G/report.jsonl"
run g6 python3 tools/conf_check.py ferrum-state g6
run tree python3 tools/impl_check.py ferrum-state tree
run tests python3 tools/conf_check.py ferrum-state tests
run items python3 tools/conf_check.py ferrum-state items
run panics python3 tools/conf_check.py ferrum-state panics
# E149: the hand-off fails when the adopted row's improved file is absent
F=docs/parity/ferrum-state/fixtures/improved/$ROW.jsonl
mv "$F" "$G/moved.jsonl"; run handoff-without-file python3 tools/impl_check.py ferrum-state handoff --since text=c0ba180,change=ea896a1,rangeset=126dad7,state=efdebd2; mv "$G/moved.jsonl" "$F"
git diff --quiet -- "$F" || { echo "the improved file did not come back unchanged" >> "$G/summary.txt"; exit 1; }
# G5 under the patch, on the salts of the conformance record's run (f/g5/fresh-run.txt)
run g5 python3 tools/oracle_fresh.py ferrum-state --salts $(seq -s, 63 124)
# coverage, then mutation of the functions the code commit changed
C=$G/coverage; mkdir -p "$C"
cargo +$N llvm-cov clean --workspace >> "$G/summary.txt" 2>&1
run coverage-suite cargo +$N llvm-cov -p ferrum-state --features __test --no-fail-fast --branch --no-report
cargo +$N llvm-cov report -p ferrum-state --branch --show-missing-lines > "$C/report.txt" 2>&1
cargo +$N llvm-cov report -p ferrum-state --branch --json > "$C/report.json" 2> "$C/json.err"
run coverage python3 tools/conf_check.py ferrum-state coverage "$C"
run mutant-functions python3 tools/conf_check.py ferrum-state mutants - --changed "$BASE"
cp .scratch/conformance/ferrum-state/mutants.toml "$G/mutants.toml"
run mutation env TMPDIR="$T" CARGO_PROFILE_TEST_OPT_LEVEL=1 cargo mutants -p ferrum-state --features __test --config "$G/mutants.toml" -j 2 --output "$G/mutation"
# G8 for the item whose cost the row changes: both sides, the entries of char.find_cluster_break
run g8-rust cargo bench -q -p ferrum-state --bench g8 -- --entry char.find_cluster_break
run g8-cm6 npx --yes tsx --tsconfig .harness/state/tsconfig.json docs/parity/ferrum-state/bench/g8.ts --entry char.find_cluster_break
cp target/g8/rust-partial.jsonl target/g8/cm6-partial.jsonl "$G/"
# growth between n and 100n on each side, read as conf_check g8_growth reads it (the full record is plan step 4's)
python3 - "$G" > "$G/g8-growth.txt" <<'PY'
import json, math, sys
g = sys.argv[1]
t = {s: {(r["entry"], r["size"]): r for r in map(json.loads, open(f"{g}/{s}-partial.jsonl").read().split("\n")[:-1])} for s in ("rust", "cm6")}
print("# entry\tk_rust\tk_cm6\trust_ns_at_100n\tcm6_ns_at_100n")
for e in sorted({e for e, _ in t["rust"]}):
    k = {s: math.log(t[s][(e, "100n")]["median_ns"] / t[s][(e, "n")]["median_ns"]) / math.log(t[s][(e, "100n")]["n"] / t[s][(e, "n")]["n"]) for s in t}
    print(f"{e}\t{k['rust']:.2f}\t{k['cm6']:.2f}\t{t['rust'][(e, '100n')]['median_ns']:g}\t{t['cm6'][(e, '100n')]['median_ns']:g}")
PY
cat "$G/g8-growth.txt" >> "$G/summary.txt"
echo done >> "$G/summary.txt"
