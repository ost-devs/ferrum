#!/usr/bin/env python3
"""The pairing of S4 item 2 (docs/parity/ferrum-view/plan.md "S4: what changes for this crate"): a chunk's blind list,
written by a lister that has not seen the chunk's rows, against the behaviors.

  python3 tools/blind_pair.py <crate> <chunk> --check     the blind list's form alone, reading no behavior (the lister's
                                                          check before it reports)
  python3 tools/blind_pair.py <crate> <chunk>             the pairing, for the chunk's matcher
  python3 tools/blind_pair.py <crate> <chunk> --settled   the pairing, failing on an entry it prints that the matcher
                                                          has not settled (the matcher's check before it reports)
  python3 tools/blind_pair.py <crate> <chunk> --settled --files <f>[,<f>...]
                                                          the same on the entries a line of whose cm6 is in the files
                                                          (name, or name:a-b[;c-d]), counting the others: a part's check

raw/<chunk>-blind.jsonl holds one entry per line: `item_id` (an inventory row of the chunk not disposed DROP), `kind`
("result", "dimension" or "call"), `text`, `cm6` (`mirrors/cm6/<package>/src/<file>:<line>` or `:<a>-<b>`), and for a
"dimension" its `dimension` (a name), for a "call" its `reaches` (`<file>:<line> <symbol>` as raw/functions.jsonl names
the unit the call leads to).

--check fails on a line that does not parse, a missing or empty field, a `kind` outside the three, an `item_id` that is
not a row of the chunk's or is disposed DROP, a `cm6` whose file does not exist or whose lines are outside it, and a
`reaches` that names no unit of raw/functions.jsonl.

The pairing reads every chunk's behaviors (raw/<c>-behaviors.jsonl; raw/behaviors.jsonl rows by their `chunk` after the
join) and prints:
  (i) and (iii): each "result" and "call" entry no behavior cites by the skeleton join's rule (tools/chunk_checks.py
      `join`: a behavior's `cm6` line, or a range of at most 3 lines, holding a line of the entry's `cm6`);
  (ii): each "dimension" entry with, first, the behaviors of any item and chunk that cite the unit of raw/functions.jsonl
      holding its `cm6` line (a range of at most 3 lines touching the unit, or one inside it: the behaviors whose
      fixtures run where the dimension turns, which the item's own may not be when a lister placed a unit under the item
      whose result it computes), then the item's other behaviors (by `item_id`, every chunk); per behavior, its
      fixtures' text classes (astral, CRLF, lone CR, U+2028, multi-code-point cluster: tools/chunk_checks.py `classes`).
The full lists go to .scratch/blind-pair/<crate>-<chunk>.txt. Exit 1 when --check fails; the pairing alone never fails:
each entry it prints is the matcher's to judge.

The matcher records its judgment in the entry, as `settled`: {"how": one line, "behaviors": [ids], "fixtures": [ids of
the chunk's fixtures], "probe": "<committed file> <case>"}, `how` and one of `fixtures` or `probe` required (an entry is
settled by a run of cm6). --settled fails on an entry the pairing prints (an uncited result or call, every dimension)
without such a `settled`, on a `behaviors` id no chunk's behaviors file holds, a `fixtures` id the chunk's fixtures do
not hold, and a `probe` whose file does not exist or does not contain the case.
"""
import collections, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import chunk_checks as cc  # noqa: E402

KINDS = ("result", "dimension", "call")


def lines_of(cm6):
    """{file: set(lines)} of an entry's `cm6`."""
    return {f: {n for a, b in rs for n in range(a, b + 1)} for f, rs in cc.ranges(cm6).items()}


def check(crate, chunk, rows):
    base = os.path.join(ROOT, "docs", "parity", crate)
    inv = {r["id"]: r for r in cc.jsonl(os.path.join(base, "raw", "inventory.jsonl"))}
    units = {cc.unit_key(u) for u in cc.jsonl(os.path.join(base, "raw", "functions.jsonl"))}
    sizes, bad = {}, []
    for n, r in enumerate(rows, 1):
        if not isinstance(r, dict):
            bad.append(f"line {n}: {r}"); continue
        need = ["item_id", "kind", "text", "cm6"] + (["dimension"] if r.get("kind") == "dimension" else []) + (["reaches"] if r.get("kind") == "call" else [])
        for k in need:
            if not isinstance(r.get(k), str) or not r[k].strip():
                bad.append(f"line {n}: no {k}")
        if r.get("kind") not in KINDS:
            bad.append(f"line {n}: kind {r.get('kind')!r} is not one of {KINDS}")
        it = inv.get(r.get("item_id"))
        if not it or it.get("chunk") != chunk:
            bad.append(f"line {n}: item_id {r.get('item_id')!r} is not a row of {chunk}")
        elif it.get("disposition") == "DROP":
            bad.append(f"line {n}: item_id {r['item_id']} is disposed DROP")
        ls = lines_of(r.get("cm6"))
        if not ls and isinstance(r.get("cm6"), str):
            bad.append(f"line {n}: cm6 {r['cm6']!r} names no mirrors/... file and line")
        for f, ns in ls.items():
            p = os.path.join(ROOT, f)
            if not os.path.exists(p):
                bad.append(f"line {n}: no file {f}"); continue
            if f not in sizes:
                sizes[f] = open(p, encoding="utf-8").read().count("\n") + 1
            if max(ns) > sizes[f]:
                bad.append(f"line {n}: {f}:{max(ns)} is past the file's end ({sizes[f]} lines)")
        if r.get("kind") == "call" and isinstance(r.get("reaches"), str):
            key = r["reaches"].strip()
            if not key.startswith("mirrors/"):
                key = f"mirrors/cm6/{crate_package(crate)}/src/{key}"
            if key not in units:
                bad.append(f"line {n}: reaches {r['reaches']!r} names no unit of raw/functions.jsonl")
    return bad


def crate_package(crate):
    order = os.path.join(ROOT, "docs", "parity", crate, "oracle", "cm6", "order.json")
    return json.load(open(order, encoding="utf-8"))["package"] if os.path.exists(order) else crate.split("-")[-1]


def behaviors(crate):
    """Every behavior with its chunk: the chunks' own files, else the joined file's rows by `chunk`."""
    raw = os.path.join(ROOT, "docs", "parity", crate, "raw")
    out = []
    for f in sorted(os.listdir(raw)):
        if f.endswith("-behaviors.jsonl"):
            out += [(f[:-len("-behaviors.jsonl")], b) for b in cc.jsonl(os.path.join(raw, f))]
    if not out and os.path.exists(os.path.join(raw, "behaviors.jsonl")):
        out = [(b.get("chunk"), b) for b in cc.jsonl(os.path.join(raw, "behaviors.jsonl"))]
    return out


def pair(crate, chunk, rows):
    base = os.path.join(ROOT, "docs", "parity", crate)
    beh = behaviors(crate)
    narrow = [(c, b, {f: [(a, z) for a, z in rs if z - a < 3] for f, rs in cc.ranges(b.get("cm6")).items()}) for c, b in beh]
    fx = {}
    for c in {c for c, _ in beh}:
        p = os.path.join(base, "fixtures", f"{c}.jsonl")
        if os.path.exists(p):
            fx[c] = {f["id"]: f for f in cc.jsonl(p)}
    out, uncited = [], {"result": [], "call": []}
    for r in rows:
        if r["kind"] == "dimension":
            continue
        ls = lines_of(r["cm6"])
        by = sorted({b["id"] for c, b, rs in narrow if any(a <= n <= z for f, ns in ls.items() for a, z in rs.get(f, ()) for n in ns)})
        if not by:
            uncited[r["kind"]].append(r)
    for k, label in (("result", "(i) results"), ("call", "(iii) calls")):
        out.append(f"{label} no behavior cites: {len(uncited[k])} of {sum(1 for r in rows if r['kind'] == k)}")
        for r in uncited[k]:
            out.append(f"  {r['item_id']} {r['cm6']}" + (f" -> {r['reaches']}" if k == "call" else "") + f": {r['text']}")
    dims = [r for r in rows if r["kind"] == "dimension"]
    by_item = collections.defaultdict(list)
    for c, b in beh:
        by_item[b.get("item_id")].append((c, b))
    by_file = collections.defaultdict(list)
    for u in cc.jsonl(os.path.join(base, "raw", "functions.jsonl")):
        by_file[u["file"]].append(u)

    def holding(f, n):
        """The smallest unit of raw/functions.jsonl whose lines hold line n of file f."""
        us = [u for u in by_file.get(f, ()) if u["line"] <= n <= u.get("end", u["line"])]
        return min(us, key=lambda u: u.get("end", u["line"]) - u["line"]) if us else None

    def line(c, b, other):
        cls = collections.Counter()
        ids = [x.split(":")[-1] for x in b.get("fixtures") or [] if ":" not in x or x.split(":")[0] == c]
        for i in ids:
            f = fx.get(c, {}).get(i)
            if f:
                cls.update(k for k, v in cc.classes(f["input"]).items() if v)
        return (f"      {b['id']} ({c}" + (f", item {b.get('item_id')}" if other else "") + f"): fixtures {len(ids)}"
                + "".join(f", {k} {cls[k]}" for k in ("astral", "CRLF", "lone CR", "U+2028", "cluster") if cls[k])
                + (", golden_note" if b.get("golden_note") else ""))

    out.append(f"(ii) dimensions: {len(dims)} entries on {len({r['item_id'] for r in dims})} items")
    for r in dims:
        out.append(f"  {r['item_id']} {r['dimension']} ({r['cm6']}): {r['text']}")
        # the behaviors of any item that cite the unit where the dimension turns (a range of at most 3 lines
        # touching it, or one inside it): the ones whose fixtures run that line, which the item's own may not
        units = {(u["file"], u["line"], u.get("end", u["line"]), u["symbol"])
                 for f, rs in cc.ranges(r["cm6"]).items() for a, _ in rs for u in [holding(f, a)] if u}
        at = [(c, b) for c, b in beh
              if any(uf == f and a <= ue and z >= ul and (z - a < 3 or (ul <= a and z <= ue))
                     for f, rs in cc.ranges(b.get("cm6")).items() for a, z in rs for uf, ul, ue, _ in units)]
        names = ", ".join(f"{f.rsplit('/', 1)[-1]}:{ul} {sym}" for f, ul, _, sym in sorted(units))
        out.append(f"    citing the unit ({names or 'no unit'}): {len(at)}")
        out += [line(c, b, b.get("item_id") != r["item_id"]) for c, b in at]
        rest = [(c, b) for c, b in by_item.get(r["item_id"], []) if (c, b) not in at]
        out.append(f"    the item's other behaviors: {len(rest)}")
        out += [line(c, b, False) for c, b in rest]
    return out


def settled_check(crate, chunk, rows):
    base = os.path.join(ROOT, "docs", "parity", crate)
    beh = behaviors(crate)
    ids = {b["id"] for _, b in beh}
    fp = os.path.join(base, "fixtures", f"{chunk}.jsonl")
    fids = {f["id"] for f in cc.jsonl(fp)} if os.path.exists(fp) else set()
    narrow = [{f: [(a, z) for a, z in rs if z - a < 3] for f, rs in cc.ranges(b.get("cm6")).items()} for _, b in beh]
    bad = []
    for n, r in enumerate(rows, 1):
        if r["kind"] == "skip":
            continue
        if r["kind"] != "dimension":
            ls = lines_of(r["cm6"])
            if any(a <= x <= z for rs in narrow for f, ns in ls.items() for a, z in rs.get(f, ()) for x in ns):
                continue
        s = r.get("settled")
        where = f"line {n} ({r['item_id']} {r['kind']} {r['cm6']})"
        if not isinstance(s, dict):
            bad.append(f"{where}: not settled"); continue
        if not isinstance(s.get("how"), str) or not s["how"].strip():
            bad.append(f"{where}: settled without how")
        fx, pr = s.get("fixtures") or [], s.get("probe")
        if not fx and not pr:
            bad.append(f"{where}: settled by neither fixtures nor probe")
        for i in s.get("behaviors") or []:
            if i not in ids:
                bad.append(f"{where}: behavior {i} not in any chunk's behaviors")
        for i in fx:
            if i not in fids:
                bad.append(f"{where}: fixture {i} not in fixtures/{chunk}.jsonl")
        if pr:
            parts = str(pr).split(None, 1)
            pf = os.path.join(ROOT, parts[0])
            if not os.path.isfile(pf):
                bad.append(f"{where}: probe file {parts[0]} does not exist")
            elif len(parts) < 2 or parts[1] not in open(pf, encoding="utf-8").read():
                bad.append(f"{where}: probe {pr!r} names no case found in its file")
    return bad


def main():
    if len(sys.argv) > 1 and sys.argv[1] in ("-h", "--help"):
        print(__doc__); return 0
    args = sys.argv[1:]
    if len(args) < 2:
        sys.exit(__doc__)
    crate, chunk, only_check, settled = args[0], args[1], "--check" in args, "--settled" in args
    p = os.path.join(ROOT, "docs", "parity", crate, "raw", f"{chunk}-blind.jsonl")
    if not os.path.exists(p):
        sys.exit(f"no {os.path.relpath(p, ROOT)}")
    rows = []
    for n, l in enumerate(open(p, encoding="utf-8").read().split("\n"), 1):
        if l.strip():
            try:
                rows.append(json.loads(l))
            except json.JSONDecodeError as e:
                rows.append(f"does not parse: {e}")
    bad = check(crate, chunk, rows)
    kinds = collections.Counter(r.get("kind") for r in rows if isinstance(r, dict))
    print(f"{chunk} blind list: {len(rows)} entries ({', '.join(f'{k} {kinds[k]}' for k in KINDS)}), items {len({r.get('item_id') for r in rows if isinstance(r, dict)})}")
    for b in bad[:30]:
        print("FAIL", b)
    if bad:
        print(f"form check failed: {len(bad)}")
        return 1
    print("form check passed")
    if only_check:
        return 0
    out = pair(crate, chunk, rows)
    d = os.path.join(ROOT, ".scratch", "blind-pair"); os.makedirs(d, exist_ok=True)
    path = os.path.join(d, f"{crate}-{chunk}.txt")
    open(path, "w", encoding="utf-8").write("\n".join(out) + "\n")
    for l in out:
        if not l.startswith("    "):
            print(l)
    print(f"full list: {os.path.relpath(path, ROOT)}")
    if settled:
        outside = 0
        if "--files" in args:
            # a part's files: name or name:a-b[;c-d] (input.ts:1-335;871-1026); an entry is the part's when a line of
            # its `cm6` falls in them, and the others are counted, not checked (the part's own check before it reports)
            spec = {}
            for f in args[args.index("--files") + 1].split(","):
                name, _, rs = f.partition(":")
                spec[name] = [tuple(int(x) for x in r.split("-")) if "-" in r else (int(r), int(r)) for r in rs.split(";")] if rs else None
            def mine(r):
                return any(os.path.basename(f) in spec and (spec[os.path.basename(f)] is None or any(a <= x <= z for a, z in spec[os.path.basename(f)] for x in ns))
                           for f, ns in lines_of(r["cm6"]).items())
            keep = [r if mine(r) else None for r in rows]
            outside = sum(1 for r in keep if r is None)
            bad = [b for b in settled_check(crate, chunk, [r or {"kind": "skip"} for r in keep]) if b]
        else:
            bad = settled_check(crate, chunk, rows)
        for b in bad[:30]:
            print("FAIL", b)
        if outside:
            print(f"entries outside --files, not checked: {outside}")
        print(f"settled check {'failed: ' + str(len(bad)) if bad else 'passed'}")
        return 1 if bad else 0
    return 0


if __name__ == "__main__":
    sys.exit(main())
