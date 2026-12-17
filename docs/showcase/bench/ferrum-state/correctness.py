#!/usr/bin/env python3
"""Correct results on real text: the fixtures `state.imp.001` changes, with cm6's positions and Ferrum's.

    python3 docs/showcase/bench/ferrum-state/correctness.py [--root <tree>] [--out <file.json>]

Reads, at the tree `--root` (default: the repository this file is in):
- `docs/parity/ferrum-state/fixtures/improved/state.imp.001.jsonl`, the fixtures the improvement changes and the
  output each has under it: what cm6 gives once patched by the row's reference patch
  (`docs/parity/ferrum-state/oracle/improvements/state.imp.001/`), which Ferrum's replay compares against;
- `docs/parity/ferrum-state/fixtures/<chunk>.jsonl`, each fixture's input and the output recorded from cm6
  (`@codemirror/state` 6.7.6 with `@marijn/find-cluster-break` 1.0.4);
- `docs/parity/ferrum-state/conformance/delta/accepted/report.jsonl`, the replay of the restated verdict (the crate's
  code of the tag `ferrum-state-v0.2.0`): for each fixture, whether Ferrum ran it whole (`equal`), in part (`part`,
  the parts not run in `left_out`) or not at all (`none`: an input a Rust string cannot hold).

Writes `--out` (default: `correctness.json` beside this file), one entry per changed fixture, in the improved file's
order. Positions are in UTF-16 code units on both sides, as the fixtures record them (`encoding`). `ferrum` is the
improved output where the replay ran the fixture whole or in part and found it equal on what it ran, and null where
it ran nothing; `reference_patch` is the improved output always. Nothing in the output depends on the time or the
machine: two runs write the same bytes.
"""

import argparse
import hashlib
import json
from pathlib import Path

ROW = "state.imp.001"
FIXTURES = "docs/parity/ferrum-state/fixtures"
IMPROVED = f"{FIXTURES}/improved/{ROW}.jsonl"
REPORT = "docs/parity/ferrum-state/conformance/delta/accepted/report.jsonl"


def lines(path):
    with open(path, encoding="utf-8") as f:
        return [json.loads(l) for l in f if l.strip()]


def sha256(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def text_of(inp):
    """The fixture's input text: `str` or `string` of a single call, or the value of its first `let` step. A string
    of UTF-16 code units a Rust string cannot hold (lone surrogates) is given as its units (`{"utf16": [...]}`)."""
    for k in ("str", "string"):
        if isinstance(inp.get(k), (str, dict)):
            return inp[k]
    for s in inp.get("steps", []):
        if s.get("op") == "let":
            return s["value"]
    return None


def main():
    here = Path(__file__).resolve().parent
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=str(here.parents[3]))
    ap.add_argument("--out", default=str(here / "correctness.json"))
    a = ap.parse_args()
    root = Path(a.root)

    improved = lines(root / IMPROVED)
    chunks = sorted({r["chunk"] for r in improved})
    fixtures = {c: {r["id"]: r for r in lines(root / FIXTURES / f"{c}.jsonl")} for c in chunks}
    report = {(r["chunk"], r["fixture"]): r for r in lines(root / REPORT) if "fixture" in r}

    entries = []
    for imp in improved:
        f = fixtures[imp["chunk"]][imp["id"]]
        rep = report[(imp["chunk"], imp["id"])]
        if rep.get("improved") != ROW:
            raise SystemExit(f"{imp['id']}: the replay does not compare it with {ROW}'s output")
        if f["output"] == imp["output"]:
            raise SystemExit(f"{imp['id']}: the improved output equals cm6's")
        result = rep["result"]
        if result not in ("equal", "part", "none"):
            raise SystemExit(f"{imp['id']}: replay result {result}")
        entries.append({
            "id": imp["id"],
            "chunk": imp["chunk"],
            "item_id": f["item_id"],
            "behaviors": f["behaviors"],
            "op": f["input"].get("op") or "steps",
            "note": f["input"].get("note"),
            "text": text_of(f["input"]),
            "input": f["input"],
            "unit": {"utf16": "UTF-16 code unit"}[f["encoding"]],
            "cm6": f["output"],
            "ferrum": None if result == "none" else imp["output"],
            "reference_patch": imp["output"],
            "ferrum_replay": result,
            "ferrum_left_out": rep["left_out"],
        })

    out = {
        "row": ROW,
        "cm6": "@codemirror/state 6.7.6, @marijn/find-cluster-break 1.0.4 (the fixtures' recorded outputs)",
        "ferrum": "ferrum-state 0.2.0 (tag ferrum-state-v0.2.0); its replay at the restated verdict",
        "sources": {p: sha256(root / p) for p in [IMPROVED, *(f"{FIXTURES}/{c}.jsonl" for c in chunks), REPORT]},
        "counts": {
            "fixtures": len(entries),
            "by_replay": {k: sum(e["ferrum_replay"] == k for e in entries) for k in ("equal", "part", "none")},
            "by_op": {k: sum(e["op"] == k for e in entries) for k in sorted({e["op"] for e in entries})},
        },
        "fixtures": entries,
    }
    # one fixture per line, so that a diff of the file names the fixtures it touches
    dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"))
    head = ",\n".join(f" {dump(k)}:{dump(v)}" for k, v in out.items() if k != "fixtures")
    body = ",\n".join(f"  {dump(e)}" for e in out["fixtures"])
    Path(a.out).write_text(f"{{\n{head},\n \"fixtures\":[\n{body}\n ]\n}}\n", encoding="utf-8")


if __name__ == "__main__":
    main()
