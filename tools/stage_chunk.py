"""Stage in git's index one chunk's part of the files that runs on several chunks change at once, at the merge of that
chunk's run while other runs still run (docs/decisions/method.md "2026-12-30 · The interval review at the combinations
rollout's `heights` merge", item 5):

    python3 tools/stage_chunk.py <crate> <chunk>

- docs/parity/<crate>/oracle/cm6/order.json: the committed file with only <chunk>'s line taken from the work tree;
- docs/parity/<crate>/raw/positions.jsonl: the committed rows, then the work tree's rows of <chunk> the commit lacks
  (it stops if a committed row changed or is gone in the work tree; a row written between committed ones, as a run
  that rewrote the file leaves it, is staged after them).
The other chunks' lines stay in the work tree, unstaged. Then stage the run's own files with `git add` and commit with
no paths, so that the commit takes the index. Printed: what it staged.
"""
import json, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def git(*a, **k):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True, check=True, **k).stdout


def stage(path, text):
    h = git("hash-object", "-w", "--stdin", input=text).strip()
    git("update-index", "--cacheinfo", f"100644,{h},{path}")


def main():
    if len(sys.argv) != 3 or sys.argv[1] in ("-h", "--help"): sys.exit(__doc__)
    crate, c = sys.argv[1], sys.argv[2]
    base = f"docs/parity/{crate}/"
    p = base + "oracle/cm6/order.json"
    head, work = git("show", "HEAD:" + p), open(os.path.join(ROOT, p), encoding="utf-8").read()
    pick = lambda t: [l for l in t.split("\n") if l.strip().startswith(f'"{c}": [')]
    hl, wl = pick(head), pick(work)
    if len(hl) != 1 or len(wl) != 1: sys.exit(f"order.json: {c}'s line is not found once")
    if hl[0] != wl[0]:
        stage(p, head.replace(hl[0], wl[0])); print(f"order.json: {c}'s line staged")
    else: print(f"order.json: {c}'s line unchanged")
    p = base + "raw/positions.jsonl"
    head, work = git("show", "HEAD:" + p), open(os.path.join(ROOT, p), encoding="utf-8").read()
    have, rows = set(head.split("\n")), set(work.split("\n"))
    if have - rows - {""}: sys.exit("positions.jsonl: a committed row changed or is gone in the work tree")
    new = [l for l in work.split("\n") if l.strip() and l not in have and json.loads(l)["chunk"] == c]
    if new: stage(p, head.rstrip("\n") + "\n" + "\n".join(new) + "\n")
    print(f"positions.jsonl: {len(new)} rows of {c} staged")


if __name__ == "__main__":
    main()
