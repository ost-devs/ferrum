#!/bin/bash
# Step 4 of docs/parity/ferrum-state/plan.md "Improvement delta": the rest of the second timeout rerun. `run.sh`'s
# `mutation-timeout-2` (the 14 mutants of `timeout-2.txt` at --timeout 3000) was cut when its session ended, after two
# outcomes; this runs, at the same limit, the mutants of `timeout-2.txt` that the cut run's outcomes.json lacks, so that
# `conf_check mutants-missed` and `round` read both dirs as further --rerun (each a rerun at the longer limit, M26).
# cargo-mutants 27.1.0 adds the 14 `delete field` mutants whatever `examine_re` and `--exclude-re` say (tried at 6b59c9b);
# `mutation-timeout` caught 13 of them and missed one, each within 30 s, so they run again here and the list check allows them.
# Run from the repository root:
#   bash docs/parity/ferrum-state/conformance/delta/step4/timeout-3.sh <dir of the cut run> <out dir> <TMPDIR for cargo mutants> <commit>
set -eu
P=$(realpath -m "$1"); G=$(realpath -m "$2"); T=$(realpath -m "$3"); C=$4
R=$PWD
L=docs/parity/ferrum-state/conformance/delta/step4/timeout-2.txt
mkdir -p "$G" "$T"
W=$G/wt
[ -d "$W" ] || git worktree add -q --detach "$W" "$C"
for u in .harness mirrors/*/; do u=${u%/}; [ -e "$W/$u" ] || ln -s "$R/$u" "$W/$u"; done
python3 - "$L" "$P/mutants.out/outcomes.json" "$G/timeout-3.txt" "$G/mutants-timeout-3.toml" <<'PY'
import json, re, sys
want = [n for n in open(sys.argv[1]).read().split("\n") if n]
done = {x["scenario"]["Mutant"]["name"] for x in json.load(open(sys.argv[2]))["outcomes"]
        if isinstance(x["scenario"], dict) and "Mutant" in x["scenario"]}
assert done <= set(want), sorted(done - set(want))
left = [n for n in want if n not in done]
open(sys.argv[3], "w").write("".join(n + "\n" for n in left))
q = lambda s: '  "' + s.replace("\\", "\\\\").replace('"', '\\"') + '",'
open(sys.argv[4], "w").write("\n".join(["# the timeouts of timeout-2.txt the cut run did not reach, one exact name per mutant",
    "examine_re = ["] + [q("^" + re.escape(n) + "$") for n in left] + ["]", ""]))
print(f"{len(done)} run by the cut run, {len(left)} left")
PY
(cd "$W" && cargo mutants -p ferrum-state --features __test --config "$G/mutants-timeout-3.toml" --list) > "$G/list.txt"
diff <(grep -v ': delete field ' "$G/list.txt" | sort) <(sort "$G/timeout-3.txt")
s=$(date +%s)
set +e
(cd "$W" && env TMPDIR="$T" CARGO_PROFILE_TEST_OPT_LEVEL=1 cargo mutants -p ferrum-state --features __test --config "$G/mutants-timeout-3.toml" -j 2 --timeout 3000 --output "$G/mutation-timeout-3") > "$G/mutation-timeout-3.txt" 2>&1
echo "exit $? in $(( $(date +%s)-s ))s" >> "$G/mutation-timeout-3.txt"
git worktree remove --force "$W"
