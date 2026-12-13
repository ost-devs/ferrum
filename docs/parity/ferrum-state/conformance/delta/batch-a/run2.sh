#!/bin/bash
# Batch A's gates, second run: `impl_check handoff` again with the fixed check of `error` entries (an improved fixture
# traced under its row's patch), then the mutation's timeouts sorted by M26 (`docs/workflow/conformance.md` §2): run
# again at 465 s, thirty times the 15.5 s unmutated test run of run.sh's pass; the ones left `timeout` by M26 again at
# 3000 s; then `conf_check mutants-missed`. Run from the repository root on main, whose crate is 4a28aa6's, alone:
#   bash docs/parity/ferrum-state/conformance/delta/batch-a/run2.sh <run.sh's scratch dir> <TMPDIR for cargo mutants>
set -u
G=$1; T=$2
D1=$G/mutation; D2=$G/mutation-timeout; D3=$G/mutation-timeout-2
run() { n=$1; shift; echo "== $n: $*" >> "$G/summary2.txt"; s=$(date +%s); "$@" > "$G/$n.txt" 2>&1; echo "exit $? in $(( $(date +%s)-s ))s" >> "$G/summary2.txt"; grep -E '^FAIL|checks passed|check\(s\) failed|mutants tested' "$G/$n.txt" | cut -c1-220 >> "$G/summary2.txt"; }
toml() {  # one exact name per line of $1, as examine_re
  python3 -c "import re,sys; n=[l.rstrip('\n') for l in open(sys.argv[1]) if l.strip()]; print('# ' + sys.argv[2]); print('examine_re = ['); [print('  \"^' + re.escape(x).replace('\\\\', '\\\\\\\\') + '\$\",') for x in n]; print(']')" "$1" "$2"
}
: > "$G/summary2.txt"
git diff --quiet 4a28aa6 HEAD -- crates/ || { echo "the crate is not 4a28aa6's" >> "$G/summary2.txt"; exit 1; }
run handoff2 python3 tools/impl_check.py ferrum-state handoff --since text=c0ba180,change=ea896a1,rangeset=126dad7,state=efdebd2
toml "$D1/mutants.out/timeout.txt" "the timeouts of run.sh's pass, at --timeout 465 (30 times its 15.5 s unmutated test run; M26)" > "$G/mutants-timeout.toml"
run mutation-timeout env TMPDIR="$T" CARGO_PROFILE_TEST_OPT_LEVEL=1 cargo mutants -p ferrum-state --features __test --config "$G/mutants-timeout.toml" -j 2 --timeout 465 --output "$D2"
run sort-1 python3 tools/conf_check.py ferrum-state mutants-missed "$D1" --rerun "$D2"
python3 - .scratch/conformance/ferrum-state/mutants-missed.md > "$G/timeout-left.txt" <<'PY'
import re, sys  # the mutants of the `## timeout` section, as cargo-mutants names them
sec = open(sys.argv[1]).read().split("## timeout (")[1].split("\n## ")[0]
for f, rest in re.findall(r"^- `src/(\S+?)` (.*?)  $", sec, re.M): print(f"crates/ferrum-state/src/{f}: {rest}")
PY
[ -s "$G/timeout-left.txt" ] && {
  toml "$G/timeout-left.txt" "the mutants left \`timeout\` by M26 after the 465 s run, at --timeout 3000" > "$G/mutants-timeout-2.toml"
  run mutation-timeout-2 env TMPDIR="$T" CARGO_PROFILE_TEST_OPT_LEVEL=1 cargo mutants -p ferrum-state --features __test --config "$G/mutants-timeout-2.toml" -j 2 --timeout 3000 --output "$D3"
  run sort-2 python3 tools/conf_check.py ferrum-state mutants-missed "$D1" --rerun "$D2" --rerun "$D3"
}
cp .scratch/conformance/ferrum-state/mutants-missed.md "$G/mutants-missed.md"
echo done >> "$G/summary2.txt"
