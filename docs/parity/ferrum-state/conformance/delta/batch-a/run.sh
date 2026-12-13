#!/bin/bash
# The gates of batch A of the improvement delta (docs/parity/ferrum-state/plan.md "Improvement delta", step 3 item 4):
# per row at its code commit, the checks that read that commit's diff and its counts; then, at the last code commit,
# the whole gates with their strict criteria (every adopted row's code is in only there). Run from the repository
# root, on a clean tree, alone on the machine:
#   bash docs/parity/ferrum-state/conformance/delta/batch-a/run.sh <scratch dir> <TMPDIR for cargo mutants>
# It checks out each commit detached and returns to the branch it started on. Writes <scratch dir>/summary.txt and one
# file per gate; the record copies them beside this script.
set -u
G=$1; T=$2
N=nightly-2026-11-23
START=$(git rev-parse --abbrev-ref HEAD)
ROWS="state.imp.013:4f96503 state.imp.019:0d62eec state.imp.015:1f8a0d6 state.imp.003:4a28aa6"
LAST=4a28aa6; BASE=498f95d
mkdir -p "$G" "$T"
run() { n=$1; shift; echo "== $n: $*" >> "$G/summary.txt"; s=$(date +%s); "$@" > "$G/$n.txt" 2>&1; echo "exit $? in $(( $(date +%s)-s ))s" >> "$G/summary.txt"; grep -E '^FAIL|checks passed|check\(s\) failed|^test result|mutants tested|improved|^state\.imp' "$G/$n.txt" | grep -v " 0 passed; 0 failed" | cut -c1-220 >> "$G/summary.txt"; }
: > "$G/summary.txt"
git diff --quiet && git diff --cached --quiet || { echo "the tree is not clean" >> "$G/summary.txt"; exit 1; }
for rc in $ROWS; do
  R=${rc%%:*}; C=${rc##*:}; P=$(git rev-parse --short "$C^"); D=${R#state.imp.}
  git checkout -q --detach "$C"
  echo "## $R at $C (parent $P)" >> "$G/summary.txt"
  rm -f target/replay/ferrum-state/report.jsonl
  run "$D-suite" cargo test -q -p ferrum-state --features __test --no-fail-fast
  cp target/replay/ferrum-state/report.jsonl "$G/$D-report.jsonl"
  # the row's fixtures all compared against its improved output, and every mismatch a fixture of a later row's file
  python3 - "$G/$D-report.jsonl" "$R" "$ROWS" > "$G/$D-counts.txt" <<'PY'
import json, sys
rep, row, rows = sys.argv[1], sys.argv[2], [x.split(":")[0] for x in sys.argv[3].split()]
later = rows[rows.index(row) + 1:]
got = [json.loads(l) for l in open(rep) if l.strip()]
fx = [x for x in got if "fixture" in x]
n = sum(1 for _ in open(f"docs/parity/ferrum-state/fixtures/improved/{row}.jsonl"))
mine = [x for x in fx if x.get("improved") == row]
bad = [x for x in fx if x["result"] in ("mismatch", "pending")]
other = [f"{x['chunk']}:{x['fixture']} {x.get('improved')}" for x in bad if x.get("improved") not in later]
print(f"{row}: {len(mine)} fixtures compared with its improved output, its file holds {n}; mismatches {len(bad)}, of later rows' files {len(bad) - len(other)}")
for o in other: print(f"FAIL  not a later row's: {o}")
print("checks passed" if len(mine) == n and not other and not [x for x in mine if x["result"] == "mismatch"] else "FAIL  counts")
PY
  cat "$G/$D-counts.txt" >> "$G/summary.txt"
  run "$D-g6" python3 tools/conf_check.py ferrum-state g6 --row "$R" --changed "$P"
  run "$D-tree" python3 tools/impl_check.py ferrum-state tree
  run "$D-panics" python3 tools/conf_check.py ferrum-state panics
done
git checkout -q --detach "$LAST"
echo "## all rows at $LAST (base $BASE)" >> "$G/summary.txt"
run handoff python3 tools/impl_check.py ferrum-state handoff --since text=c0ba180,change=ea896a1,rangeset=126dad7,state=efdebd2
cp target/replay/ferrum-state/report.jsonl "$G/report.jsonl"
run g6 python3 tools/conf_check.py ferrum-state g6
run tests python3 tools/conf_check.py ferrum-state tests
run items python3 tools/conf_check.py ferrum-state items
# G5 under the patches, on the kept cases of the record's salts 63..124, reading the rows in force (Q205)
run g5 python3 tools/oracle_fresh.py ferrum-state --replay-only
cp .scratch/conformance/ferrum-state/fresh/decisions.jsonl "$G/g5-decisions.jsonl"
C=$G/coverage; mkdir -p "$C"
cargo +$N llvm-cov clean --workspace >> "$G/summary.txt" 2>&1
run coverage-suite cargo +$N llvm-cov -p ferrum-state --features __test --no-fail-fast --branch --no-report
cargo +$N llvm-cov report -p ferrum-state --branch --show-missing-lines > "$C/report.txt" 2>&1
cargo +$N llvm-cov report -p ferrum-state --branch --json > "$C/report.json" 2> "$C/json.err"
run coverage python3 tools/conf_check.py ferrum-state coverage "$C"
run mutant-functions python3 tools/conf_check.py ferrum-state mutants - --changed "$BASE"
cp .scratch/conformance/ferrum-state/mutants.toml "$G/mutants.toml"
run mutation env TMPDIR="$T" CARGO_PROFILE_TEST_OPT_LEVEL=1 cargo mutants -p ferrum-state --features __test --config "$G/mutants.toml" -j 2 --output "$G/mutation"
git checkout -q "$START"
echo done >> "$G/summary.txt"
