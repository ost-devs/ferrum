#!/usr/bin/env python3
"""A crate's raw/names.jsonl from its inventory (docs/workflow/specification.md §7, "raw/names.jsonl").

    python3 tools/spec_names.py <crate> [--write]

Run from the repository root. Lists every inventory row not disposed DROP whose name the mechanical conversion of
.claude/rules/rust-crates.md Architecture 4 (camelCase to snake_case) may not settle, one row {id, item, signature,
does, case}: `signature` the declaration line at the row's file:line in mirrors/cm6, `does` the row's, `case` each
reason it is listed, joined by "; ":
- "static member" (an item written `Class^member`, or of kind static method or static property);
- "serialization" (toJSON, fromJSON);
- "std trait or convention name `<n>`": the converted last segment is a method of clippy's `should_implement_trait`
  table or one of len, is_empty, to_string, iter, into_iter, from, as_ref;
- "iteration": `[Symbol.iterator]` or a name starting with `iter` that is not itself a convention name;
- "a count of elements `<n>`": `size` or `count`, beside the std `len` convention;
- "Rust keyword `<n>`": the converted last segment is a Rust keyword;
- "named by <entry>": an entry of .claude/rules/rust-naming-decisions.md names the member (`Class.member`) in its cm6
  column, so that S5 checks the entry's category fits it; or "the member name `<n>` of <entries>": an entry names
  another member of that name (`ChangeDesc.length` beside N1's `Text.length`).
The member is the last word of the item (a config field `Facet^define config FacetConfig.combine` is `FacetConfig.combine`).
Facts only: the consultant decides the entries at S5. --write writes docs/parity/<crate>/raw/names.jsonl in inventory
order; without it the counts are printed.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# clippy's should_implement_trait table, and the convention names of specification.md §7
STD = {"add", "as_mut", "as_ref", "bitand", "bitor", "bitxor", "borrow", "borrow_mut", "clone", "cmp", "default", "deref",
       "deref_mut", "div", "drop", "eq", "from_iter", "from_str", "hash", "index", "index_mut", "into_iter", "mul", "neg",
       "next", "not", "rem", "shl", "shr", "sub", "len", "is_empty", "to_string", "iter", "from"}
KEYWORDS = set("as break const continue crate else enum extern false fn for if impl in let loop match mod move mut pub ref "
               "return self Self static struct super trait true type unsafe use where while async await dyn abstract become "
               "box do final macro override priv typeof unsized virtual yield try gen".split())


def snake(name):
    return re.sub(r"(?<=[a-z0-9])([A-Z])", r"_\1", name).lower()


def main():
    if len(sys.argv) > 1 and sys.argv[1] in ("-h", "--help"):
        print(__doc__)
        sys.exit(0)
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) != 1: sys.exit(__doc__)
    crate = args[0]
    base = os.path.join(ROOT, "docs", "parity", crate)
    with open(os.path.join(base, "raw", "inventory.jsonl"), encoding="utf-8") as f:
        inv = [json.loads(l) for l in f.read().split("\n") if l.strip()]
    entries, members = {}, {}
    for line in open(os.path.join(ROOT, ".claude", "rules", "rust-naming-decisions.md"), encoding="utf-8").read().split("\n"):
        m = re.match(r"\| (N\d+) \|[^|]*\|([^|]*)\|", line)
        if m:
            for name in re.findall(r"`([A-Za-z_$][\w$]*\.[\w$.]+)`", m.group(2)):
                entries.setdefault(name, []).append(m.group(1))
                members.setdefault(name.split(".")[-1], set()).add(m.group(1))
    src = {}
    rows = []
    for r in inv:
        if r.get("disposition") == "DROP": continue
        item = r["item"]
        own = item.split()[-1]
        dotted = own.replace("^", ".")
        last = re.split(r"[.^]", own)[-1] if not own.endswith("]") else own[own.rfind("["):]
        conv = snake(last)
        case = []
        if "^" in own or r.get("kind", "").startswith("static"): case.append("static member")
        if last in ("toJSON", "fromJSON"): case.append("serialization")
        elif conv in STD: case.append(f"std trait or convention name `{conv}`")
        if last == "[Symbol.iterator]" or (last.startswith("iter") and conv not in STD): case.append("iteration")
        if conv in ("size", "count"): case.append(f"a count of elements `{last}`: the std `len` convention")
        if last in KEYWORDS or conv in KEYWORDS: case.append(f"Rust keyword `{last}`")
        if dotted in entries: case.append("named by " + ", ".join(entries[dotted]))
        elif last in members: case.append(f"the member name `{last}` of " + ", ".join(sorted(members[last])) + ": check that the category fits")
        if not case: continue
        path = os.path.join(ROOT, r["file"])
        if path not in src: src[path] = open(path, encoding="utf-8").read().split("\n")
        rows.append({"id": r["id"], "item": item, "signature": src[path][r["line"] - 1].strip()[:300], "does": r.get("does", ""),
                     "case": "; ".join(case)})
    counts = {}
    for x in rows:
        for c in x["case"].split("; "): counts[re.sub(r" `.*`| N\d+.*", "", c)] = counts.get(re.sub(r" `.*`| N\d+.*", "", c), 0) + 1
    print(f"{crate} names: {len(rows)} rows of {sum(1 for r in inv if r.get('disposition') != 'DROP')} kept; by case {counts}")
    if "--write" in sys.argv:
        with open(os.path.join(base, "raw", "names.jsonl"), "w", encoding="utf-8") as f:
            for x in rows: f.write(json.dumps(x, ensure_ascii=False) + "\n")
        print(f"wrote docs/parity/{crate}/raw/names.jsonl")


if __name__ == "__main__":
    sys.exit(main())
