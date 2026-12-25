#!/usr/bin/env python3
"""Stage a crate's raw/fixture-ops.jsonl for one chunk's merge: HEAD's rows with that chunk's rows taken from the
working copy, written to the index only.

    python3 tools/stage_chunk_ops.py <crate> <chunk>

Why: `tools/spec_check.py` rewrites the whole file on every run, from every chunk's files as they stand, so while
other chunks' workers run, the working copy holds their unmerged rows; and a worker's run may rewrite it between the
orchestrator's composing it and its commit (the `view` matcher's merge, 5627a4b, took the `render` matcher's rows that
way). The composed content goes through `git hash-object` and `git update-index`, never through the working file, and
the merge commit is made from the index (`git commit` with no paths). Prints the count of the chunk's rows changed.
"""
import json
import subprocess
import sys

if len(sys.argv) != 3 or sys.argv[1] in ("-h", "--help"):
    sys.exit(__doc__)
crate, chunk = sys.argv[1:]
path = f"docs/parity/{crate}/raw/fixture-ops.jsonl"
run = lambda *a, **k: subprocess.run(list(a), capture_output=True, text=True, check=True, **k).stdout
head = [l for l in run("git", "show", f"HEAD:{path}").split("\n") if l]
work = [l for l in open(path, encoding="utf-8").read().split("\n") if l]
of = lambda l: json.loads(l).get("chunk")
mine = [l for l in work if of(l) == chunk]
out, placed = [], False
for l in head:
    if of(l) == chunk:
        if not placed:
            out.extend(mine); placed = True
    else:
        out.append(l)
if not placed:
    out.extend(mine)
blob = run("git", "hash-object", "-w", "--stdin", input="\n".join(out) + "\n").strip()
run("git", "update-index", "--cacheinfo", f"100644,{blob},{path}")
print(f"{chunk}: {len(set(mine) ^ {l for l in head if of(l) == chunk})} rows changed; staged {path}")
