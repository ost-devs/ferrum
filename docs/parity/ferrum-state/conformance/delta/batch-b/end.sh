#!/bin/bash
# Batch B's gates at its last code commit, all its rows together (docs/parity/ferrum-state/plan.md "Improvement delta"
# step 3 item 4, *At the batch's last code commit*), run on TB3's commit, whose `src/` is the last code commit's
# (Q209, Q212): `impl_check handoff`, `conf_check g6`, `tests`, `items`, `tree`, G5 under the patches, coverage, the
# mutation of the functions changed since the commit before the batch's first code commit, and G8 for the items whose
# cost a row can change (`.016` text.iter_range, `.002` the categorizer, `.018` the JSON of a change description).
# Batch A's run.sh was the model; this one runs in a worktree at <commit>, with the untracked inputs linked in (the
# harness, the mirrors, G5's kept cases under .scratch/conformance), so that the main tree stays free. Run from the
# repository root, alone on the machine:
#   bash docs/parity/ferrum-state/conformance/delta/batch-b/end.sh <scratch dir> <TMPDIR for cargo mutants> <commit>
set -u
G=$(realpath -m "$1"); T=$(realpath -m "$2"); C=$3
N=nightly-2026-11-23
BASE=3f62b02  # the parent of batch B's first code commit (7a8a0e5, `.016`)
R=$PWD
mkdir -p "$G" "$T"
W=$G/wt
[ -d "$W" ] || git worktree add -q --detach "$W" "$C"
for u in .harness mirrors/*/; do u=${u%/}; [ -e "$W/$u" ] || ln -s "$R/$u" "$W/$u"; done
mkdir -p "$W/.scratch"; [ -e "$W/.scratch/conformance" ] || ln -s "$R/.scratch/conformance" "$W/.scratch/conformance"
run() { n=$1; shift; echo "== $n: $*" >> "$G/summary.txt"; s=$(date +%s); (cd "$W" && "$@") > "$G/$n.txt" 2>&1; echo "exit $? in $(( $(date +%s)-s ))s" >> "$G/summary.txt"; grep -E '^FAIL|checks passed|check\(s\) failed|^test result|mutants tested|improved|^state\.imp' "$G/$n.txt" | grep -v " 0 passed; 0 failed" | cut -c1-220 >> "$G/summary.txt"; }
: > "$G/summary.txt"
echo "## all rows at $C (base $BASE)" >> "$G/summary.txt"
run handoff python3 tools/impl_check.py ferrum-state handoff --since text=c0ba180,change=ea896a1,rangeset=126dad7,state=efdebd2
cp "$W/target/replay/ferrum-state/report.jsonl" "$G/report.jsonl"
run g6 python3 tools/conf_check.py ferrum-state g6
run tree python3 tools/impl_check.py ferrum-state tree
run tests python3 tools/conf_check.py ferrum-state tests
run items python3 tools/conf_check.py ferrum-state items
# G5 under the patches, on the kept cases of the record's salts, reading the rows in force (Q205)
run g5 python3 tools/oracle_fresh.py ferrum-state --replay-only
cp "$R/.scratch/conformance/ferrum-state/fresh/decisions.jsonl" "$G/g5-decisions.jsonl"
V=$G/coverage; mkdir -p "$V"
(cd "$W" && cargo +$N llvm-cov clean --workspace) >> "$G/summary.txt" 2>&1
run coverage-suite cargo +$N llvm-cov -p ferrum-state --features __test --no-fail-fast --branch --no-report
(cd "$W" && cargo +$N llvm-cov report -p ferrum-state --branch --show-missing-lines) > "$V/report.txt" 2>&1
(cd "$W" && cargo +$N llvm-cov report -p ferrum-state --branch --json) > "$V/report.json" 2> "$V/json.err"
run coverage python3 tools/conf_check.py ferrum-state coverage "$V"
run mutant-functions python3 tools/conf_check.py ferrum-state mutants - --changed "$BASE"
cp "$W/.scratch/conformance/ferrum-state/mutants.toml" "$G/mutants.toml" 2>/dev/null || cp "$R/.scratch/conformance/ferrum-state/mutants.toml" "$G/mutants.toml"
run mutation env TMPDIR="$T" CARGO_PROFILE_TEST_OPT_LEVEL=1 cargo mutants -p ferrum-state --features __test --config "$G/mutants.toml" -j 2 --output "$G/mutation"
# G8 for the items whose cost a row can change: both sides, one run per entry prefix (each run truncates its file)
for e in text.iter_range charcategory editor_state.char_categorizer editor_state.word_at change_desc; do
  run "g8-rust-$e" cargo bench -q -p ferrum-state --bench g8 -- --entry "$e"
  run "g8-cm6-$e" npx --yes tsx --tsconfig .harness/state/tsconfig.json docs/parity/ferrum-state/bench/g8.ts --entry "$e"
  cat "$W/target/g8/rust-partial.jsonl" >> "$G/rust-partial.jsonl"; cat "$W/target/g8/cm6-partial.jsonl" >> "$G/cm6-partial.jsonl"
done
# growth between n and 100n on each side, read as conf_check g8_growth reads it; an entry one side lacks (Ferrum's
# `as_json`, which cm6 has not) is printed with `-` there
python3 - "$G" > "$G/g8-growth.txt" <<'PY'
import json, math, sys
g = sys.argv[1]
t = {s: {(r["entry"], r["size"]): r for r in map(json.loads, open(f"{g}/{s}-partial.jsonl").read().split("\n")[:-1])} for s in ("rust", "cm6")}
def k(s, e):
    a, b = t[s].get((e, "n")), t[s].get((e, "100n"))
    return (math.log(b["median_ns"] / a["median_ns"]) / math.log(b["n"] / a["n"]), b["median_ns"]) if a and b else None
print("# entry\tk_rust\tk_cm6\trust_ns_at_100n\tcm6_ns_at_100n")
for e in sorted({e for e, _ in t["rust"]} | {e for e, _ in t["cm6"]}):
    r, c = k("rust", e), k("cm6", e)
    print(f"{e}\t{f'{r[0]:.2f}' if r else '-'}\t{f'{c[0]:.2f}' if c else '-'}\t{f'{r[1]:g}' if r else '-'}\t{f'{c[1]:g}' if c else '-'}")
PY
cat "$G/g8-growth.txt" >> "$G/summary.txt"
git worktree remove --force "$W"
echo done >> "$G/summary.txt"
