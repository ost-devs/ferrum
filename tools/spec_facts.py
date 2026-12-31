#!/usr/bin/env python3
"""Facts for the decisions of a crate's specification (docs/workflow/specification.md §9 S5), from its rows.

    python3 tools/spec_facts.py <crate>
    python3 tools/spec_facts.py <crate> --dropped

--dropped runs nothing and writes nothing: it prints each unit of raw/units.jsonl disposed DROP that design.md or a
`decision` of raw/decisions.jsonl names, by a `<file>.ts:<line>` inside the unit (its lines end where the next unit of
the file begins; a `:<line>` alone takes the file named before it) or by its symbol in backticks, with those places and
its `reason`. A rule or a design may give the core what a DROP says no part of Ferrum does; nothing else compares the
two, and such a unit has no behavior, mutant or test. Most of what it prints agrees (a question the surface answers, a
work-around said to be left out): the consultant reads each against its reason at the last call of S5
(docs/workflow/specification.md §9), and it fails nothing.

Without it, run from the repository root, after tools/spec_check.py has written raw/fixture-ops.jsonl. Writes two files under
.scratch/s5/<crate>/ (never committed) and prints their counts:

op-outputs.jsonl          one line per chunk and op whose kinds are not only `api`: {chunk, op, kinds, fixtures,
    alone: the fixtures in which it is the only op that is not only `api` or `harness`,
    output_keys: {key: count} every object key that occurs, at any depth, in the outputs of the `alone` fixtures
    (of all its fixtures when `alone` is 0, with "mixed": true)}. The keys are where an identity or layout value of
    the op can be; which keys are such values is read from the op's line in the header of the chunk's interp.ts.
throw-fixtures.jsonl      one line per row of raw/throws.jsonl: {cm6, kind, uncaught: [<chunk>:<fixture id>] the
    fixtures whose run ends in a throw nothing caught, thrown at the row's line (the first frame of the stack inside
    the package's source), not_listed_by_row: those of them the row's `fixtures` lack, listed_not_uncaught: the
    row's fixtures that are not among them (the throw is caught inside the program, or the fixture shows the
    condition not met)}; then one line per site with no row (kind "no row").
error-sites.jsonl         one line per error record a fixture's output holds, caught or not (an object whose key
    `error` is a name or {name, message}), of each chunk that runs in the browser: {chunk, id, path, name, message,
    site, frames}: `site` is the first frame of the exception the run threw for it (tools/cm6/replay.ts --sites): a
    line of an interpreter or of tools/cm6/, or cm6's line in the mirror as tools/spec_check.py maps an uncaught
    throw's; or "made by error.make" for an error the program made and nothing threw; `frames` the first six. It prints the records per kind of site, and fails (exit 1) on a record whose site
    it cannot give or a fixture whose run did not give its recorded output.
"""
import bisect, collections, concurrent.futures, json, os, re, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from spec_check import mirror_site  # noqa: E402  (a harness line to the mirror's, which the rows cite)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def rows(path):
    with open(path, encoding="utf-8") as f:
        return [json.loads(l) for l in f.read().split("\n") if l.strip()]


def keys(v, into):
    if isinstance(v, list):
        for x in v: keys(x, into)
    elif isinstance(v, dict):
        for k, x in v.items():
            into[k] += 1; keys(x, into)


def dropped(base):
    """[(unit, [place, ...])] of the DROP units the design or a decision names (--dropped)."""
    units = collections.defaultdict(list)
    for u in rows(os.path.join(base, "raw", "units.jsonl")): units[os.path.basename(u["file"])].append(u)
    for v in units.values(): v.sort(key=lambda u: u["line"])
    starts = {f: [u["line"] for u in v] for f, v in units.items()}
    drop = {(f, u["line"]): u for f, v in units.items() for u in v if str(u.get("disposition") or "").startswith("DROP")}
    names = collections.defaultdict(list)
    for k, u in drop.items(): names[u["symbol"]].append(k)
    with open(os.path.join(base, "design.md"), encoding="utf-8") as f:
        texts = [(f"design.md:{i}", l) for i, l in enumerate(f.read().split("\n"), 1)]
    texts += [(r["id"], str(r.get("decision") or "")) for r in rows(os.path.join(base, "raw", "decisions.jsonl"))]
    hits = collections.defaultdict(list)
    for place, text in texts:
        file = None
        for m in re.finditer(r"([\w-]+\.ts)?:(\d+)(?:-(\d+))?|`([\w.]+)`", text):
            if m[4]:
                if m[4].endswith(".ts"): file = m[4]
                for k in names.get(m[4], []): hits[k].append(f"{place} `{m[4]}`")
                continue
            file = m[1] or file
            if file not in starts: continue
            a, b = int(m[2]), int(m[3] or m[2])
            i = max(bisect.bisect_right(starts[file], a) - 1, 0)
            for n in starts[file][i:bisect.bisect_right(starts[file], b)]:
                if (file, n) in drop and n <= b: hits[file, n].append(f"{place} {m[0]}")
    return [(drop[k], hits[k]) for k in sorted(hits)]


def main():
    if sys.argv[1:2] in (['-h'], ['--help']):  # the docstring is the usage (tools/README.md)
        print(__doc__)
        sys.exit(0)
    if len(sys.argv) == 3 and sys.argv[2] == "--dropped":
        found = dropped(os.path.join(ROOT, "docs", "parity", sys.argv[1]))
        for u, at in found:
            print(f"{u['file']}:{u['line']} {u['symbol']}\n  named at {'; '.join(dict.fromkeys(at))}\n  DROP: {u.get('reason')}")
        print(f"units disposed DROP that the design or a decision names: {len(found)}")
        return 0
    if len(sys.argv) != 2: print(__doc__); return 2
    crate = sys.argv[1]; base = os.path.join(ROOT, "docs", "parity", crate)
    out = os.path.join(ROOT, ".scratch", "s5", crate); os.makedirs(out, exist_ok=True)
    order = json.load(open(os.path.join(base, "oracle", "cm6", "order.json"), encoding="utf-8"))
    fx = {c: rows(os.path.join(base, "fixtures", c + ".jsonl")) for c in order["chunks"]}

    # which ops each fixture ran: replay again, per fixture (raw/fixture-ops.jsonl has only the totals)
    # and, beside it, where each exception was thrown (--sites, read below): two runs that share nothing
    def replay(flag, chunks):
        return subprocess.run(["npx", "--yes", "tsx", "--tsconfig", os.path.join(".harness", order["package"], "tsconfig.json"),
                               os.path.join("tools", "cm6", "replay.ts"), crate, flag, *chunks],
                              cwd=ROOT, capture_output=True, text=True, timeout=7200)
    browser = [c for c in order["chunks"] if (order.get("engines") or {}).get(c) == "browser"]
    pool = concurrent.futures.ThreadPoolExecutor(2)
    sites = pool.submit(replay, "--sites", browser) if browser else None
    p = pool.submit(replay, "--ran", order["chunks"]).result()
    ran = {}
    for l in p.stdout.split("\n"):
        if l.startswith("{"): r = json.loads(l); ran[r["chunk"]] = r
    n = 0
    with open(os.path.join(out, "op-outputs.jsonl"), "w", encoding="utf-8") as f:
        for c, v in fx.items():
            r = ran.get(c)
            if not r or "error" in r: print(f"{c}: not replayed: {(r or {}).get('error', p.stderr[-200:])}"); continue
            kinds = r["kinds"]; plain = lambda o: set(kinds[o]) <= {"api"} or set(kinds[o]) <= {"harness"}
            by_id = {x["id"]: x for x in v}
            for op in sorted(o for o in kinds if not plain(o)):
                mine = [i for i, ops in r["ran"].items() if op in ops]
                alone = [i for i in mine if all(o == op or plain(o) for o in r["ran"][i])]
                count = collections.Counter()
                for i in alone or mine: keys(by_id[i]["output"], count)
                row = {"chunk": c, "op": op, "kinds": kinds[op], "fixtures": len(mine), "alone": len(alone), "output_keys": dict(sorted(count.items()))}
                if not alone: row["mixed"] = True
                f.write(json.dumps(row) + "\n"); n += 1
    print(f"op-outputs.jsonl: {n} rows")

    # which fixtures end in an uncaught throw at each row of raw/throws.jsonl
    at = collections.defaultdict(list)
    for c in fx:
        for i, site in (ran.get(c) or {}).get("thrown", {}).items(): at[mirror_site(site, order["package"])].append(f"{c}:{i}")
    n = m = 0
    with open(os.path.join(out, "throw-fixtures.jsonl"), "w", encoding="utf-8") as f:
        for t in rows(os.path.join(base, "raw", "throws.jsonl")):
            ends = at.pop(t["cm6"].split(" ")[0], [])
            f.write(json.dumps({"cm6": t["cm6"], "kind": t["kind"], "uncaught": ends,
                                "not_listed_by_row": [i for i in ends if i not in t["fixtures"]],
                                "listed_not_uncaught": [i for i in t["fixtures"] if i not in ends]}) + "\n")
            n += 1; m += len(ends)
        for site, ends in sorted(at.items()):
            f.write(json.dumps({"cm6": site, "kind": "no row", "uncaught": ends}) + "\n")
    print(f"throw-fixtures.jsonl: {n} rows, {m} fixtures end in an uncaught throw at one of them, {sum(map(len, at.values()))} at no row")

    # where each error record was thrown: the browser chunks run again with every exception reported
    if not browser:
        print("error-sites.jsonl: no chunk runs in the browser"); return 0
    p = sites.result()
    kinds, failed = collections.Counter(), []
    with open(os.path.join(out, "error-sites.jsonl"), "w", encoding="utf-8") as f:
        got = {}
        for l in p.stdout.split("\n"):
            if l.startswith("{"): r = json.loads(l); got[r["chunk"]] = r
        for c in browser:
            r = got.get(c) or {"error": "not reported: " + p.stderr[-300:]}
            if "error" in r: failed.append(f"{c}: {r['error'][:300]}"); continue
            for x in r["sites"]:
                x = {"chunk": c, **x, "site": mirror_site(x["site"], order["package"]), "frames": [mirror_site(y, order["package"]) for y in x["frames"]]}
                kinds["cm6" if x["site"].startswith(("mirrors/", ".harness/")) else "interpreter" if "/oracle/cm6/" in x["site"]
                      else "tools/cm6" if x["site"].startswith("tools/cm6/") else "never thrown" if x["site"].startswith("made by ") else "other"] += 1
                f.write(json.dumps(x) + "\n")
            if r["retried"]: print(f"{c}: runs until the recorded output came, beside the debugger: {r['retried']}")
            failed += [f"{c}:{u['id']} {u['path']} {u['name']}: no exception matches" for u in r["unmatched"]]
            failed += [f"{c}:{i}: the run did not give its recorded output" for i in r["differ"]]
    print(f"error-sites.jsonl: {sum(kinds.values())} records; " + ", ".join(f"{k} {v}" for k, v in sorted(kinds.items())))
    for x in failed: print("FAIL", x)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
