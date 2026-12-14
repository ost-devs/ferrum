#!/bin/bash
# The runs of the benchmark page (docs/parity/ferrum-state/plan.md "Improvement delta" step 5 item 1, M73), each the
# command of the `g8-growth.txt` row of conformance/README.md, in one session, alone on the machine: cm6 twice, Ferrum
# at 619f903 (the floor, 0.1.0) once, Ferrum at <commit> (step 4's code) twice, interleaved so that a drift of the
# machine falls on both sides. Each Ferrum run is in a tree of tools/at_commit.py, so that the main tree stays free;
# the cm6 runs are in <commit>'s tree. Each raw output is kept in <out dir>, then tools/bench_report.py writes the page.
# Run from the repository root:
#   bash docs/parity/ferrum-state/conformance/delta/bench/run.sh <out dir> <commit>
set -eu
O=$(realpath -m "$1"); C=$2
mkdir -p "$O"
A=$(python3 tools/at_commit.py "$C" "$O/tree-after" | tail -1)
F=$(python3 tools/at_commit.py 619f903 "$O/tree-floor" | tail -1)
: > "$O/summary.txt"
echo "## at $C and 619f903, $(date -u '+%F %H:%M') UTC, $(nproc) cores" >> "$O/summary.txt"
rust() { s=$(date +%s); (cd "$1" && cargo bench -q -p ferrum-state --bench g8) > "$O/$2.log" 2>&1
  cp "$1/docs/parity/ferrum-state/bench/rust.jsonl" "$O/$2.jsonl"; echo "$2: $(wc -l < "$O/$2.jsonl") lines in $(( $(date +%s)-s ))s" >> "$O/summary.txt"; }
cm6() { s=$(date +%s); (cd "$A" && npx --yes tsx --tsconfig .harness/state/tsconfig.json docs/parity/ferrum-state/bench/g8.ts) > "$O/$1.log" 2>&1
  cp "$A/docs/parity/ferrum-state/bench/cm6.jsonl" "$O/$1.jsonl"; echo "$1: $(wc -l < "$O/$1.jsonl") lines in $(( $(date +%s)-s ))s" >> "$O/summary.txt"; }
# build both trees before the first timed run
(cd "$A" && cargo bench -q -p ferrum-state --bench g8 --no-run) > "$O/build-after.log" 2>&1
(cd "$F" && cargo bench -q -p ferrum-state --bench g8 --no-run) > "$O/build-floor.log" 2>&1
cm6 cm6-1
rust "$A" after-1
rust "$F" floor
rust "$A" after-2
cm6 cm6-2
node --version >> "$O/summary.txt"
git worktree remove --force "$A"; git worktree remove --force "$F"
python3 tools/bench_report.py ferrum-state --cm6 "$O/cm6-1.jsonl,$O/cm6-2.jsonl" --after "$O/after-1.jsonl,$O/after-2.jsonl" \
  --before "$O/floor.jsonl" --pair change_desc.as_json.stringify=change_desc.to_json.stringify \
  --label "before=Ferrum 0.1.0,after=Ferrum 0.2.0" \
  --note "Execuções de $(date -u +%F) numa só máquina ($(nproc) núcleos), sem outro trabalho ao mesmo tempo: cm6 duas vezes, Ferrum 0.1.0 (619f903) uma vez, Ferrum 0.2.0 ($C) duas vezes, intercaladas." \
  --note "O cm6 roda no Node ($(node --version)), medido depois de aquecido; o Ferrum, em Rust compilado com otimização. Cada tempo é a mediana de muitas repetições da operação." \
  --note "change_desc.to_json do cm6 devolve uma lista sem gerar o texto JSON, que fica para quem chama; por isso o cm6 parece instantâneo ali. A comparação justa é change_desc.to_json.stringify, que mede a lista e o texto juntos nos dois lados (Q144); o Ferrum 0.2.0 também tem change_desc.as_json.stringify (state.imp.018), comparada com a mesma do cm6." \
  --json "$O/entries.json" --out dev/maintainer/reports/ferrum-state-desempenho.html | tee -a "$O/summary.txt"
