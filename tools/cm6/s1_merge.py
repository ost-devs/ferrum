#!/usr/bin/env python3
"""Merge the S1 facts of a crate's groups (docs/parity/<crate>/plan.md "S1 facts: the groups") into its raw files.

    python3 tools/cm6/s1_merge.py <crate> [--dry-run]

Reads docs/parity/<crate>/raw/s1-<G>.jsonl, units-<G>.jsonl and s1-<G>-questions.jsonl of every group G, as
tools/cm6/s1_check.py checks them, and writes:
- raw/inventory.jsonl: per row id, `does`, `platform`, `used_by` (the row's `used_by_added`: the checker's list stays
  in raw/used_by.jsonl, its one home) and `used_by_note` when the group wrote one;
- raw/files.jsonl: per file, `does` and `platform`;
- raw/units.jsonl: every unit line, ordered by file, line and symbol;
- docs/parity/<crate>/questions.md: each group question as an entry `## Q<n>.` in the shape of CLAUDE.md "Raising a
  question", numbered after the file's last id, its group id named in its Raised by line, and a citation of another
  group question (its id, with or without its group file) written as that question's new id;
then removes the group files, so that each fact has one home. It fails, writing nothing, when a group names a row or
file the raw files lack, when two groups write the same row, file or unit, when a row or file is left without `does`,
or when a group file fails tools/cm6/s1_check.py's line checks (run it per group first: this tool repeats none of
its other checks). --dry-run prints the counts and writes nothing.
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def jl(path):
    with open(path, encoding="utf-8") as f:
        return [json.loads(l) for l in f.read().split("\n") if l.strip()]


def wl(path, rows):
    with open(path, "w", encoding="utf-8") as f:
        for r in rows: f.write(json.dumps(r, ensure_ascii=False) + "\n")


def bullets(v):
    if isinstance(v, list): return "".join(f"\n  - {x}" for x in v)
    return " " + str(v)


def main():
    if len(sys.argv) > 1 and sys.argv[1] in ("-h", "--help"):
        print(__doc__); return
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry-run" in sys.argv
    if len(args) != 1: sys.exit(__doc__)
    crate = args[0]
    raw = os.path.join(ROOT, "docs", "parity", crate, "raw")
    groups = sorted(re.match(r"s1-(F\d+)\.jsonl$", os.path.basename(p)).group(1) for p in glob.glob(os.path.join(raw, "s1-F*.jsonl"))
                    if re.match(r"s1-F\d+\.jsonl$", os.path.basename(p)))
    if not groups: sys.exit(f"no group files in {os.path.relpath(raw, ROOT)}")
    inv, files = jl(os.path.join(raw, "inventory.jsonl")), jl(os.path.join(raw, "files.jsonl"))
    by_id, by_file = {r["id"]: r for r in inv}, {r["file"]: r for r in files}
    bad, seen_row, seen_file, units, questions = [], {}, {}, {}, []
    for g in groups:
        for r in jl(os.path.join(raw, f"s1-{g}.jsonl")):
            if "id" in r:
                k = r["id"]
                if k not in by_id: bad.append(f"{g}: row {k} is not in raw/inventory.jsonl"); continue
                if k in seen_row: bad.append(f"{g}: row {k} also written by {seen_row[k]}"); continue
                if not isinstance(r.get("used_by_added"), list) or not r.get("does") or not r.get("platform"):
                    bad.append(f"{g}: row {k} lacks does, platform or a used_by_added list"); continue
                seen_row[k] = g
                row = by_id[k]
                row["does"], row["platform"], row["used_by"] = r["does"], r["platform"], r["used_by_added"]
                if r.get("used_by_note"): row["used_by_note"] = r["used_by_note"]
            elif "file" in r:
                k = r["file"]
                if k not in by_file: bad.append(f"{g}: file {k} is not in raw/files.jsonl"); continue
                if k in seen_file: bad.append(f"{g}: file {k} also written by {seen_file[k]}"); continue
                if not r.get("does") or not r.get("platform"): bad.append(f"{g}: file {k} lacks does or platform"); continue
                seen_file[k] = g
                by_file[k]["does"], by_file[k]["platform"] = r["does"], r["platform"]
            else: bad.append(f"{g}: a line with neither id nor file")
        up = os.path.join(raw, f"units-{g}.jsonl")
        for u in (jl(up) if os.path.exists(up) else []):
            k = (u.get("file"), u.get("line"), u.get("symbol"))
            if k in units: bad.append(f"{g}: unit {k} also written by {units[k][0]}"); continue
            units[k] = (g, u)
        qp = os.path.join(raw, f"s1-{g}-questions.jsonl")
        questions += [(g, q) for q in (jl(qp) if os.path.exists(qp) else [])]
    bad += [f"row {r['id']} has no does" for r in inv if not r.get("does")]
    bad += [f"file {r['file']} has no does" for r in files if not r.get("does")]
    qfile = os.path.join(ROOT, "docs", "parity", crate, "questions.md")
    qtext = open(qfile, encoding="utf-8").read()
    last = max([int(n) for n in re.findall(r"(?m)^## Q(\d+)\.", qtext)] or [0])
    print(f"groups {', '.join(groups)}: {len(seen_row)} rows of {len(inv)}, {len(seen_file)} files of {len(files)}, "
          f"{len(units)} units, {len(questions)} questions (Q{last + 1} to Q{last + len(questions)})")
    if bad:
        for b in bad[:40]: print("  " + b)
        sys.exit(f"{len(bad)} findings; nothing written")
    if dry: return
    ids = {q["id"]: f"Q{last + 1 + i}" for i, (_, q) in enumerate(questions)}

    def renamed(v):
        # a group question cited by another: by its new id (a citation of its group file goes with that file)
        if isinstance(v, list): return [renamed(x) for x in v]
        v = re.sub(r"`?docs/parity/[^/\s]+/raw/s1-F\d+-questions\.jsonl`?,? ?(F\d+\.Q\d+)", r"\1", str(v))
        return re.sub(r"(?<![\w`])F\d+\.Q\d+(?!\d)", lambda m: ids.get(m.group(0), m.group(0)), v)
    entries = []
    for i, (g, q) in enumerate(questions):
        q = {k: (renamed(v) if k in ("problem", "found", "open_because", "bears_on", "blocks") else v) for k, v in q.items()}
        entries.append(f"\n## Q{last + 1 + i}. {q['problem']}\n"
                       f"- **Found.**{bullets(q['found'])}\n- **Open because.**{bullets(q['open_because'])}\n"
                       f"- **Bears on it.**{bullets(q['bears_on'])}\n- **Blocks.**{bullets(q['blocks'])}\n"
                       f"- **Raised by.** {q['raised_by']} (as `{q['id']}`, item `{q.get('item_id', '-')}`)\n")
    wl(os.path.join(raw, "inventory.jsonl"), inv)
    wl(os.path.join(raw, "files.jsonl"), files)
    wl(os.path.join(raw, "units.jsonl"), [u for _, (_, u) in sorted(units.items(), key=lambda kv: (kv[0][0], kv[0][1], kv[0][2]))])
    with open(qfile, "a", encoding="utf-8") as f: f.write("".join(entries))
    for g in groups:
        for name in (f"s1-{g}.jsonl", f"units-{g}.jsonl", f"s1-{g}-questions.jsonl", f"s1-{g}.progress"):
            p = os.path.join(raw, name)
            if os.path.exists(p): os.remove(p)
    print("written: raw/inventory.jsonl, raw/files.jsonl, raw/units.jsonl, questions.md; group files removed")


if __name__ == "__main__":
    main()
