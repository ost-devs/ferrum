#!/usr/bin/env python3
"""A crate's raw/xc.jsonl from facts (docs/workflow/specification.md §7, "raw/xc.jsonl"; docs/parity/ferrum-view/plan.md,
the row "Join", part (iii)).

    python3 tools/spec_xc.py <crate> [--write]

Run from the repository root, after `node tools/cm6/used_by.cjs` can run on the crate's harness (.harness/<package>/).
The crate's cm6 package is the "package" of its oracle/cm6/order.json. The foundation crates and their packages:
ferrum-state state, ferrum-view view, ferrum-commands commands, ferrum-language language.

- needs: for each foundation crate whose package the crate's mirrors/cm6/<package>/src imports (`from "@codemirror/<p>"`)
  and that has docs/parity/<lower>/raw/inventory.jsonl, `tools/cm6/used_by.cjs` is run with the lower crate's inventory
  on today's mirrors, and each lower item referenced in the crate's package is a row {capability, cm6, direction
  "needs", crate <lower>, searched, exists, item_id, uses, offered}: `exists` is whether the lower crate's specification
  keeps the item (its inventory disposition is not DROP), `uses` the references in the crate's package, `offered`
  whether the lower crate's raw/xc.jsonl has an offers row of that item to the crate.
- offers: from the crate's raw/used_by.jsonl, each inventory item referenced in another package, one row per package
  {capability, cm6, direction "offers", crate, searched, exists, item_id, uses}: `crate` the foundation crate of that
  package, else "outside the foundation (@codemirror/<p>)"; `exists` whether the item's disposition is not DROP.

It prints, per lower crate, the items needed and not offered by its raw/xc.jsonl, the items offered to the crate and not
needed, and the items needed that its specification does not keep; each of these is a fact for the lower crate's
questions.md (§7: a capability missing or different, with a fixture showing what is needed). Exit 1 when an item needed
is not kept. --write writes docs/parity/<crate>/raw/xc.jsonl, needs first, then offers, each in inventory order.
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FOUNDATION = {"state": "ferrum-state", "view": "ferrum-view", "commands": "ferrum-commands", "language": "ferrum-language"}


def jl(path):
    with open(path, encoding="utf-8") as f:
        return [json.loads(l) for l in f.read().split("\n") if l.strip()]


def split_uses(used_by):
    """{package: "<package>: <refs>"} from a used_by list, whose entries start with "<package>: "."""
    out = {}
    for u in used_by:
        p, _, rest = u.partition(": ")
        out[p.replace("@codemirror/", "")] = f"{p}: {rest}"
    return out


def main():
    if len(sys.argv) > 1 and sys.argv[1] in ("-h", "--help"):
        print(__doc__)
        sys.exit(0)
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) != 1: sys.exit(__doc__)
    crate = args[0]
    base = os.path.join(ROOT, "docs", "parity", crate)
    pkg = json.load(open(os.path.join(base, "oracle", "cm6", "order.json"), encoding="utf-8"))["package"]
    src = os.path.join(ROOT, "mirrors", "cm6", pkg, "src")
    imported = set()
    for f in sorted(os.listdir(src)):
        if f.endswith(".ts"): imported |= set(re.findall(r'from\s+"@codemirror/([\w-]+)"', open(os.path.join(src, f), encoding="utf-8").read()))
    inv = jl(os.path.join(base, "raw", "inventory.jsonl"))
    rows, bad = [], 0

    for lp in sorted(imported & set(FOUNDATION)):
        lower = FOUNDATION[lp]
        lbase = os.path.join(ROOT, "docs", "parity", lower)
        if lp == pkg or not os.path.exists(os.path.join(lbase, "raw", "inventory.jsonl")): continue
        linv = jl(os.path.join(lbase, "raw", "inventory.jsonl"))
        out = subprocess.run(["node", os.path.join(ROOT, "tools", "cm6", "used_by.cjs"), "--harness", os.path.join(ROOT, ".harness", pkg),
                              "--package", lp, "--inventory", os.path.join(lbase, "raw", "inventory.jsonl")],
                             cwd=ROOT, capture_output=True, text=True, check=True).stdout
        ub = {r["id"]: r for r in (json.loads(l) for l in out.split("\n") if l.strip())}
        offered = {r["item_id"] for r in jl(os.path.join(lbase, "raw", "xc.jsonl")) if r["direction"] == "offers" and r["crate"] == crate} \
            if os.path.exists(os.path.join(lbase, "raw", "xc.jsonl")) else set()
        need = []
        for r in linv:
            u = split_uses(ub.get(r["id"], {}).get("used_by", [])).get(pkg)
            if not u: continue
            need.append(r["id"])
            rows.append({"capability": r["item"], "cm6": f"{r['file']}:{r['line']}", "direction": "needs", "crate": lower,
                         "searched": f"tools/cm6/used_by.cjs with docs/parity/{lower}/raw/inventory.jsonl over mirrors/cm6/{pkg}/src",
                         "exists": r.get("disposition") != "DROP", "item_id": r["id"], "uses": [u], "offered": r["id"] in offered})
        name = {r["id"]: r["item"] for r in linv}
        kept = {r["id"]: r.get("disposition") != "DROP" for r in linv}
        missing = [i for i in need if i not in offered]
        extra = sorted(offered - set(need))
        dropped = [i for i in need if not kept[i]]
        bad += len(dropped)
        print(f"{crate} needs from {lower}: {len(need)} items; needed and not offered by its raw/xc.jsonl {len(missing)}"
              + (f" ({', '.join(f'{i} {name[i]}' for i in missing)})" if missing else "")
              + f"; offered to {crate} and not needed {len(extra)}" + (f" ({', '.join(f'{i} {name.get(i)}' for i in extra)})" if extra else "")
              + f"; needed and not kept by its specification {len(dropped)}" + (f" ({', '.join(dropped)})" if dropped else ""))

    own = jl(os.path.join(base, "raw", "used_by.jsonl"))
    disp = {r["id"]: r for r in inv}
    offers = 0
    for u in own:
        r = disp.get(u["id"])
        if not r: continue
        for p, refs in sorted(split_uses(u.get("used_by", [])).items()):
            if p == pkg: continue
            offers += 1
            rows.append({"capability": r["item"], "cm6": f"{r['file']}:{r['line']}", "direction": "offers",
                         "crate": FOUNDATION.get(p, f"outside the foundation (@codemirror/{p})"),
                         "searched": f"S1 Facts `used_by` of {r['id']}", "exists": r.get("disposition") != "DROP", "item_id": r["id"], "uses": [refs]})
    print(f"{crate} offers: {offers} rows, {len({r['item_id'] for r in rows if r['direction'] == 'offers'})} items, "
          f"{sum(1 for r in rows if r['direction'] == 'offers' and not r['exists'])} of an item disposed DROP")
    if "--write" in sys.argv:
        with open(os.path.join(base, "raw", "xc.jsonl"), "w", encoding="utf-8") as f:
            for r in rows: f.write(json.dumps(r, ensure_ascii=False) + "\n")
        print(f"wrote docs/parity/{crate}/raw/xc.jsonl: {len(rows)} rows")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
