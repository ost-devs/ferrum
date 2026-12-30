#!/usr/bin/env python3
"""Join a crate's per-chunk specification files into its one set of raw files (docs/workflow/specification.md §7;
docs/parity/ferrum-view/plan.md, the row "Join").

    python3 tools/spec_join.py <crate> [--dry-run]
    python3 tools/spec_join.py <crate> --questions [--chunks <c>,...] [--dry-run]

Reads the chunks of oracle/cm6/order.json and, for each chunk c, docs/parity/<crate>/raw/c-behaviors.jsonl,
c-throws.jsonl, c-contracts.jsonl, c-tests.jsonl, c-positions.jsonl and c-questions.jsonl, and writes:
- raw/behaviors.jsonl, raw/throws.jsonl, raw/contracts.jsonl: every chunk's rows in the order of order.json, each given
  a `chunk` field naming the chunk whose file it came from and nothing else changed;
- raw/tests.jsonl: each chunk's row in place of the catalog row of its id (given its `chunk`), the other catalog rows
  as they are, and a chunk row whose id the catalog lacks after them;
- raw/positions.jsonl: every chunk's positions rows (they carry `chunk` already);
- questions.md: each chunk question as an entry `## Q<n>.` in the shape of CLAUDE.md "Raising a question", numbered
  after the highest Q id the crate has used (its questions.md entries, and the Q ids docs/decisions/<crate>.md and
  plan.md name, but for one followed within 40 characters by another crate's name, "Q128 of `ferrum-state`"), its Raised by line
  naming its chunk id (`render-q12`) and item, so that the records citing that id resolve, and each chunk file its text
  names given as the rows of that chunk in the joined file (`the rows of chunk view in raw/contracts.jsonl`);
then removes those chunk files and raw/<c>.progress, and keeps raw/<c>-skeleton.jsonl and raw/<c>-blind.jsonl, which
tools read per chunk. tools/chunk_checks.py (`chunk_rows`) and tools/spec_check.py read a joined file's rows by their
`chunk`, without that field, so every check reads the same rows after the join as before it.
It fails, writing nothing, on a generator or interpreter under oracle/cm6/ (probes aside) that names one of those chunk
files outside a comment (its regeneration would fail once the file is gone), on a behavior or test id two chunks hold, on a joined file that already holds rows
with a `chunk`, and on a chunk question without one of the fields of the shape. --dry-run prints the counts and writes
nothing.
--questions, after the join: each raw/<c>-questions.jsonl a later run wrote becomes questions.md entries as above (the
same numbering, shape and Raised by line), and the files are removed only after questions.md reads back with every new
entry; a question missing a field fails it, writing nothing. The merge of a run that raised questions uses it. --chunks
limits it to those chunks' files, so that a merge leaves alone the questions file of a run still running beside it.
"""
import glob, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KINDS = ("behaviors", "throws", "contracts", "tests", "positions", "questions")
FIELDS = ("problem", "found", "open_because", "bears_on", "blocks", "raised_by")


def jl(path):
    if not os.path.exists(path): return []
    with open(path, encoding="utf-8") as f:
        return [json.loads(l) for l in f.read().split("\n") if l.strip()]


def wl(path, rows):
    with open(path, "w", encoding="utf-8") as f:
        for r in rows: f.write(json.dumps(r, ensure_ascii=False) + "\n")


def bullets(v):
    if isinstance(v, list): return "".join(f"\n  - {x}" for x in v)
    return " " + str(v)


def repoint(text, chunks):
    """A chunk file named in a question's text, as the joined file's rows of that chunk (a questions file as questions.md)."""
    cs = "|".join(map(re.escape, chunks))
    text = re.sub(rf"((?:docs/parity/[\w-]+/)?)raw/({cs})-questions\.jsonl", r"\1questions.md", text)
    return re.sub(rf"((?:docs/parity/[\w-]+/)?raw/)({cs})-(behaviors|throws|contracts|tests|positions)\.jsonl",
                  r"the rows of chunk \2 in \1\3.jsonl", text)


def with_chunk(r, c):
    out = dict(r); out["chunk"] = c; return out


def question_entries(crate, base, chunks, per_questions, bad):
    """(qpath, qtext, entries, n): the questions.md entries for the chunk questions in `per_questions` (chunk -> rows),
    numbered after the highest Q id the crate has used; a question missing a field of the shape goes to `bad`."""
    qpath = os.path.join(base, "questions.md")
    qtext = open(qpath, encoding="utf-8").read() if os.path.exists(qpath) else f"# {crate}: questions for the consultant\n"
    # the ids the crate has used: the entries of its questions.md, and every Q id its decisions and plan name, but an id
    # followed within 40 characters by another crate's name ("Q128 of `ferrum-state`") is that crate's
    other = r"\bQ(\d+)\b(?![^.;\n]{0,40}`ferrum-(?!" + re.escape(crate[len("ferrum-"):]) + r"`))"
    used = [int(x) for x in re.findall(r"^## Q(\d+)\.", qtext, re.M)]
    for p in (os.path.join(ROOT, "docs", "decisions", f"{crate}.md"), os.path.join(base, "plan.md")):
        if os.path.exists(p): used += [int(x) for x in re.findall(other, open(p, encoding="utf-8").read())]
    n = max(used or [0])
    entries = []
    for c in per_questions:
        for q in per_questions[c]:
            miss = [f for f in FIELDS if not q.get(f)]
            if miss: bad.append(f"{q.get('id')}: no {', '.join(miss)}"); continue
            n += 1
            entries.append(repoint(f"## Q{n}. {q['problem']}\n"
                           f"- **Found.**{bullets(q['found'])}\n"
                           f"- **Open because.**{bullets(q['open_because'])}\n"
                           f"- **Bears on it.**{bullets(q['bears_on'])}\n"
                           f"- **Blocks.**{bullets(q['blocks'])}\n"
                           f"- **Raised by.** {q['raised_by']} (chunk question {q['id']}, item {q.get('item_id') or 'none'}).\n", chunks))
    return qpath, qtext, entries, n


def move_questions(crate, base, raw, chunks, dry):
    """--questions: after the join, a run that raises questions still writes raw/<c>-questions.jsonl (its card's
    form); each such file becomes questions.md entries, and is removed only once questions.md is written. The merge did
    this by a script typed each time, and one such script deleted the file after its own check had failed (M128's
    review, 2026-12-27)."""
    per = {c: jl(os.path.join(raw, f"{c}-questions.jsonl")) for c in chunks
           if os.path.exists(os.path.join(raw, f"{c}-questions.jsonl"))}
    bad = []
    qpath, qtext, entries, n = question_entries(crate, base, chunks, per, bad)
    print(f"{crate}: questions files {', '.join(f'raw/{c}-questions.jsonl ({len(v)})' for c, v in per.items()) or 'none'}; "
          f"entries {len(entries)}" + (f" (Q{n - len(entries) + 1}..Q{n})" if entries else ""))
    if bad:
        for b in bad[:20]: print("FAIL", b)
        print(f"{len(bad)} failures: nothing written"); return 1
    if dry or not entries: print("nothing written" if entries or not per else "empty files: nothing written"); return 0
    new = qtext.rstrip("\n") + "\n\n" + "\n".join(entries)
    with open(qpath, "w", encoding="utf-8") as f: f.write(new)
    if open(qpath, encoding="utf-8").read() != new or any(f"## Q{i}." not in new for i in range(n - len(entries) + 1, n + 1)):
        print("FAIL questions.md does not read back as written: no file removed"); return 1
    for c in per: os.remove(os.path.join(raw, f"{c}-questions.jsonl"))
    print(f"written to questions.md; removed {len(per)} questions file(s)")
    return 0


def main():
    if len(sys.argv) > 1 and sys.argv[1] in ("-h", "--help"):
        print(__doc__)
        sys.exit(0)
    only = sys.argv[sys.argv.index("--chunks") + 1].split(",") if "--chunks" in sys.argv else None
    args = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith("--") and sys.argv[i - 1] != "--chunks"]
    dry = "--dry-run" in sys.argv
    if len(args) != 1: sys.exit(__doc__)
    crate = args[0]
    base = os.path.join(ROOT, "docs", "parity", crate)
    raw = os.path.join(base, "raw")
    chunks = list(json.load(open(os.path.join(base, "oracle", "cm6", "order.json"), encoding="utf-8"))["chunks"])
    if only:
        if "--questions" not in sys.argv: sys.exit("--chunks goes with --questions")
        if set(only) - set(chunks): sys.exit(f"--chunks: not chunks of order.json: {sorted(set(only) - set(chunks))}")
        chunks = [c for c in chunks if c in only]
    if "--questions" in sys.argv: return move_questions(crate, base, raw, chunks, dry)
    per = {k: {c: jl(os.path.join(raw, f"{c}-{k}.jsonl")) for c in chunks} for k in KINDS}
    bad = []

    joined = {}
    for k in ("behaviors", "throws", "contracts"):
        old = jl(os.path.join(raw, f"{k}.jsonl"))
        if any("chunk" in r for r in old): bad.append(f"raw/{k}.jsonl already holds joined rows")
        joined[k] = old + [with_chunk(r, c) for c in chunks for r in per[k][c]]
    # a generator or interpreter that reads a chunk file outside a comment breaks its regeneration once the file is gone
    pat = re.compile(r"raw/(?:" + "|".join(map(re.escape, chunks)) + r")-(?:" + "|".join(KINDS) + r")\.jsonl"
                     r"|[\"'](?:" + "|".join(map(re.escape, chunks)) + r")-(?:" + "|".join(KINDS) + r")\.jsonl[\"']")
    for p in sorted(glob.glob(os.path.join(base, "oracle", "cm6", "*", "*.ts")) + glob.glob(os.path.join(base, "oracle", "cm6", "*", "*.mts"))):
        if os.path.basename(p).startswith("probe"): continue
        for i, line in enumerate(open(p, encoding="utf-8").read().split("\n"), 1):
            if pat.search(line) and not line.lstrip().startswith(("//", "*", "/*")):
                bad.append(f"{os.path.relpath(p, ROOT)}:{i} reads a chunk file the join removes: read the joined file's rows of its `chunk`")
    seen = {}
    for c in chunks:
        for r in per["behaviors"][c]:
            if r["id"] in seen: bad.append(f"behavior id {r['id']} held by {seen[r['id']]} and {c}")
            seen.setdefault(r["id"], c)

    catalog = jl(os.path.join(raw, "tests.jsonl"))
    if any("chunk" in r for r in catalog): bad.append("raw/tests.jsonl already holds joined rows")
    filled = {}
    for c in chunks:
        for t in per["tests"][c]:
            if t["id"] in filled: bad.append(f"test id {t['id']} held by {filled[t['id']]['chunk']} and {c}")
            filled[t["id"]] = with_chunk(t, c)
    tests = [filled.pop(t["id"], t) for t in catalog] + list(filled.values())

    positions = jl(os.path.join(raw, "positions.jsonl")) + [r if r.get("chunk") == c else with_chunk(r, c) for c in chunks for r in per["positions"][c]]

    qpath, qtext, entries, n = question_entries(crate, base, chunks, {c: per["questions"][c] for c in chunks}, bad)

    print(f"{crate}: chunks {len(chunks)}; behaviors {len(joined['behaviors'])}, throws {len(joined['throws'])}, contracts "
          f"{len(joined['contracts'])}, tests {len(tests)} ({sum(len(v) for v in per['tests'].values())} chunk rows), positions "
          f"{len(positions)}, questions {len(entries)} (Q{n - len(entries) + 1}..Q{n})")
    if bad:
        for b in bad[:20]: print("FAIL", b)
        print(f"{len(bad)} failures: nothing written"); return 1
    if dry: print("dry run: nothing written"); return 0
    for k in ("behaviors", "throws", "contracts"): wl(os.path.join(raw, f"{k}.jsonl"), joined[k])
    wl(os.path.join(raw, "tests.jsonl"), tests)
    wl(os.path.join(raw, "positions.jsonl"), positions)
    if entries:
        with open(qpath, "w", encoding="utf-8") as f: f.write(qtext.rstrip("\n") + "\n\n" + "\n".join(entries))
    removed = 0
    for c in chunks:
        for name in [f"{c}-{k}.jsonl" for k in KINDS] + [f"{c}.progress"]:
            p = os.path.join(raw, name)
            if os.path.exists(p): os.remove(p); removed += 1
    print(f"written; chunk files removed: {removed}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
