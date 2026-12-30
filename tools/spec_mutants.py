"""The mutants of a chunk's cm6 code against its fixtures (docs/parity/ferrum-view/plan.md, step T8): which decisions of
the chunk's units no fixture pins.

    python3 tools/spec_mutants.py <crate> <chunk> [--ids <id>,...] [--draw <n> --seed <s>] [--every] [--fixtures <file>]
    python3 tools/spec_mutants.py <crate> <chunk> --report [<rows.jsonl>]
    python3 tools/spec_mutants.py <crate> <chunk> --ids <id>,... --write [--cut <f>] [--min-ms <ms>] [--fixtures <file>]
    python3 tools/spec_mutants.py <crate> <chunk> --set-survived <id>,... --why <text>
    python3 tools/spec_mutants.py <crate> <chunk>|all --check
    python3 tools/spec_mutants.py <crate> <chunk> --reach <out.jsonl> [--without <generator>]
    (each takes --raw <dir>, a copy of docs/parity/<crate>/raw/ read and written instead, for a trial)

A copy of the harness (tools/oracle_patch.py `patched`, under .scratch/patches/<crate>/mutants-<chunk>/) gets every
mutant of the chunk written into its cm6 source as one schema (tools/cm6/mutate.cjs: the branch entries of
raw/functions.jsonl of each unit in the chunk's scope, `tools/chunk_checks.py <crate> <chunk> --scope`; the operators per
kind are in its header), and tools/cm6/mutants.mts runs it in the page: the plain run first (every fixture's output the
recorded one, and the entries each program reaches), then each mutant on the fixtures that reached its entry, each
cut off at ten times its plain time. Rows (one per mutant: entry, operator, `killed` with the first fixture that
differs, `timeout` with the fixture cut off, or `survived`) go to raw/<chunk>-mutants.jsonl; with --ids, --draw, --every
or --fixtures (a trial) to .scratch/mutants/<crate>-<chunk>/rows.jsonl instead, and the committed file is left alone.
--draw <n> --seed <s>: n mutants drawn with random.Random(s).sample from the chunk's, in id order. --every: each mutant
runs every fixture of the chunk, not only those that reached its entry (the trial of the selection, M105).
--cut <f> and --min-ms <ms>: each fixture's limit is f times its plain time, at least ms (by default 10 and 1000).

T8b (plan.md): --write with --ids runs those mutants and replaces their rows of raw/<chunk>-mutants.jsonl with the
run's outcome, writes `cut` (and `min_ms`) on a row cut at another factor than ten (or another floor than 1000 ms),
and keeps `equivalent` and `golden_note` on a row still `survived` (dropped on a row now killed or cut off: the
survivor runs write an outcome only through the tool). --set-survived writes those rows `survived`, with no fixture
and `survived_by` the --why text, and runs nothing: the plan's rule for a mutant that survived in a run alone and was
not killed at a later cut, or whose outcome differs between two runs at the same cut. --check: every `survived` row
of the chunk (or of every chunk with a mutants file, `all`) carries a non-empty `equivalent`, or a `golden_note`
naming a behavior of raw/behaviors.jsonl whose own golden_note names the row's site in backticks
(`<file>:<line>`, as tools/spec_check.py reads a coverage site's); printed per chunk: the survivors settled by
`equivalent`, by `golden_note`, and those not, each listed; exit 1 when any is not.

--reach <out> (plan.md "S4, combinations" (i), M131): only the plain run, which writes to <out> one line per fixture,
{id, hits}, the branch entries its program reached (hits null for a timeout fixture), and prints for the chunk the
pairs of entries of one unit (file and symbol of the mutants' entries) that some fixture reaches together, of the
pairs the unit's entries make; then, as its own trial, each row of raw/<chunk>-mutants.jsonl whose `reached` differs
from the count of fixtures whose line holds its entry (a row written before the fixtures that now reach it differs; a
row that differs with no fixture added since is a defect of the reach). --without <generator> (a file of the chunk's
list in order.json): the same pairs leaving out that generator's fixtures, found by running the chunk's generators in
order in a copy under .scratch/mutants/<crate>-<chunk>/gen/ and counting the lines each appends; it stops if the copy's
file does not hold the committed ids in their order. Printed: the pairs reached together with and without it, and the pairs only it reaches.

Printed after the run, and by --report from the committed rows (or the file given): the mutants per outcome, the
survivors per unit (`line kind op`, and how many fixtures reached the entry: 0 is an entry no fixture reaches), then,
apart, the survivors at an entry raw/<chunk>-skeleton.jsonl notes (same file, line and kind), and the mutants killed
or cut off at a noted entry whose note says no input reaches it (the note is then untrue).
"""
import collections, json, os, random, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import chunk_checks, oracle_patch

UNREACHED = re.compile(r"reached by no|no input|no fixture|unreach|not reached|no program|no run reaches|no call", re.I)


def rows(p):
    return [json.loads(l) for l in open(p, encoding="utf-8").read().split("\n") if l.strip()]


def report(crate, chunk, path):
    rs = rows(path)
    by = collections.Counter(r["outcome"] for r in rs)
    print(f"{chunk}: {len(rs)} mutants: " + ", ".join(f"{k} {by[k]}" for k in ("killed", "timeout", "survived")))
    surv = [r for r in rs if r["outcome"] == "survived"]
    per = collections.defaultdict(list)
    for r in surv: per[(r["file"], r["symbol"])].append(r)
    print(f"survivors by unit ({len(per)} units):")
    for (f, sym), lst in sorted(per.items()):
        print(f"  {f.replace('mirrors/cm6/', '')} {sym}: " + ", ".join(f"{r['line']} {r['kind']} {r['op']} (reached {r['reached']})" for r in lst))
    skp = os.path.join(ROOT, "docs", "parity", crate, "raw", f"{chunk}-skeleton.jsonl")
    notes = {(n["file"], n["line"], n["kind"]): n["note"] for n in rows(skp)} if os.path.exists(skp) else {}
    noted = [r for r in surv if (r["file"], r["line"], r["kind"]) in notes]
    print(f"survivors at an entry raw/{chunk}-skeleton.jsonl notes: {len(noted)}")
    for r in noted: print(f"  {r['file'].replace('mirrors/cm6/', '')}:{r['line']} {r['kind']} {r['op']} (reached {r['reached']})")
    wrong = [r for r in rs if r["outcome"] != "survived" and UNREACHED.search(notes.get((r["file"], r["line"], r["kind"]), ""))]
    print(f"killed or cut off at a noted entry whose note says no input reaches it: {len(wrong)}")
    for r in wrong: print(f"  {r['file'].replace('mirrors/cm6/', '')}:{r['line']} {r['kind']} {r['op']}: {r['outcome']} by {r['fixture']}")


def write_rows(path, rs):
    with open(path, "w", encoding="utf-8") as f:
        for r in rs: f.write(json.dumps(r, ensure_ascii=False) + "\n")


def merge(path, run, cut, min_ms):
    """Replace the rows of `path` whose ids the run gives by the run's rows (--write)."""
    old = rows(path); by = {r["id"]: r for r in run}
    missing = sorted(set(by) - {r["id"] for r in old})
    if missing: sys.exit(f"{path}: no rows for ids {missing[:20]}")
    out = []
    for r in old:
        n = by.get(r["id"])
        if not n: out.append(r); continue
        n = dict(n)
        if cut != 10: n["cut"] = cut
        if min_ms != 1000: n["min_ms"] = min_ms
        if n["outcome"] == "survived":
            for k in ("equivalent", "golden_note"):
                if r.get(k): n[k] = r[k]
        out.append(n)
    write_rows(path, out)
    print(f"wrote {len(by)} rows of {os.path.relpath(path, ROOT)}: " + ", ".join(f"{k} {v}" for k, v in sorted(collections.Counter(r['outcome'] for r in run).items())))


def set_survived(path, ids, why):
    rs = rows(path); have = {r["id"] for r in rs}
    if set(ids) - have: sys.exit(f"{path}: no rows for ids {sorted(set(ids) - have)[:20]}")
    for r in rs:
        if r["id"] in ids: r.update(outcome="survived", fixture=None, survived_by=why)
    write_rows(path, rs)
    print(f"wrote {len(ids)} rows of {os.path.relpath(path, ROOT)} survived: {why}")


def check(raw, chunks):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from spec_check import cited_sites
    beh = {b["id"]: b for b in rows(os.path.join(raw, "behaviors.jsonl"))}
    failed = False
    for c in chunks:
        rs = [r for r in rows(os.path.join(raw, f"{c}-mutants.jsonl")) if r["outcome"] == "survived"]
        eq, gn, bad = [], [], []
        for r in rs:
            site = f"{r['file']}:{r['line']}"
            if (r.get("equivalent") or "").strip(): eq.append(r); continue
            b = beh.get(r.get("golden_note") or "")
            if b and site in cited_sites([b]): gn.append(r); continue
            why = ("no equivalent and no golden_note" if not r.get("golden_note") else
                   f"golden_note {r['golden_note']!r} is no behavior" if not b else
                   f"the golden_note of {r['golden_note']} does not name `{site}`")
            bad.append((r, why))
        print(f"{c}: survived {len(rs)}: equivalent {len(eq)}, golden_note {len(gn)}, not settled {len(bad)}")
        for r, why in bad[:40]: print(f"  {r['id']} {r['file'].replace('mirrors/cm6/', '')}:{r['line']} {r['kind']} {r['op']}: {why}")
        if len(bad) > 40: print(f"  ... {len(bad) - 40} more")
        failed |= bool(bad)
    if failed: sys.exit(1)


def generator_ids(crate, chunk, gen):
    """The ids of the fixtures `gen` writes: the chunk's generators run in order in a copy, each one's appended lines."""
    order = json.load(open(os.path.join(ROOT, "docs", "parity", crate, "oracle", "cm6", "order.json")))
    gens = order["chunks"][chunk]
    if gen not in gens: sys.exit(f"--without: {gen} is not in {chunk}'s list of order.json: {gens}")
    work = os.path.join(ROOT, ".scratch", "mutants", f"{crate}-{chunk}", "gen")
    import shutil
    shutil.rmtree(work, ignore_errors=True); os.makedirs(os.path.join(work, "docs", "parity"))
    shutil.copytree(os.path.join(ROOT, "docs", "parity", crate), os.path.join(work, "docs", "parity", crate))
    shutil.copytree(os.path.join(ROOT, "tools"), os.path.join(work, "tools"))
    for link in (".harness", "mirrors"): os.symlink(os.path.join(ROOT, link), os.path.join(work, link))
    fx = os.path.join(work, "docs", "parity", crate, "fixtures", chunk + ".jsonl")
    tsconfig = os.path.join(".harness", order["package"], "tsconfig.json")
    ids = lambda: [json.loads(l)["id"] for l in open(fx, encoding="utf-8").read().split("\n") if l.strip()]
    open(fx, "w").close()   # the first generator writes the file afresh; from empty, each one's lines are those it appends
    mine = None
    for f in gens:
        before = len(ids())
        r = subprocess.run(["npx", "--yes", "tsx", "--tsconfig", tsconfig, os.path.join("docs", "parity", crate, "oracle", "cm6", chunk, f)],
                           cwd=work, capture_output=True, text=True, timeout=3600)
        if r.returncode: sys.exit(f"generator {chunk}/{f} failed: {(r.stderr or r.stdout)[-300:]}")
        if f == gen: mine = set(ids()[before:])
    committed = [json.loads(l)["id"] for l in open(os.path.join(ROOT, "docs", "parity", crate, "fixtures", chunk + ".jsonl"), encoding="utf-8").read().split("\n") if l.strip()]
    if ids() != committed:   # the ids in order, not the bytes: a browser chunk's rows carry the build that ran them
        sys.exit(f"the copy's fixtures/{chunk}.jsonl does not hold the committed ids in their order: {gen}'s ids cannot be told from it")
    return mine


def pairs(mutants, reach, leave=frozenset()):
    """{unit: (entries, pairs reached together)} over the fixtures of `reach` not in `leave`."""
    unit = {m["entry"]: (m["file"], m["symbol"]) for m in mutants}
    entries = collections.defaultdict(set)
    for e, u in unit.items(): entries[u].add(e)
    together = collections.defaultdict(set)
    for r in reach:
        if r["hits"] is None or r["id"] in leave: continue
        by = collections.defaultdict(list)
        for e in r["hits"]:
            if e in unit: by[unit[e]].append(e)
        for u, es in by.items():
            es = sorted(set(es))
            for i in range(len(es)):
                for j in range(i + 1, len(es)): together[u].add((es[i], es[j]))
    return entries, together


def reach_report(crate, chunk, raw, mutants, out, without):
    reach = rows(out)
    entries, together = pairs(mutants, reach)
    possible = sum(len(es) * (len(es) - 1) // 2 for es in entries.values())
    got = sum(len(t) for t in together.values())
    print(f"{chunk}: {len(reach)} fixtures, {len(entries)} units, {sum(len(e) for e in entries.values())} entries; "
          f"pairs of one unit's entries reached together by some fixture: {got} of {possible}")
    path = os.path.join(raw, f"{chunk}-mutants.jsonl")
    if os.path.exists(path):
        count = collections.Counter(e for r in reach if r["hits"] for e in set(r["hits"]))
        off = [(r["id"], r["reached"], count[r["entry"]]) for r in rows(path) if r.get("reached") is not None and r["reached"] != count[r["entry"]]]
        print(f"rows of raw/{chunk}-mutants.jsonl whose reached differs from the fixtures holding their entry: {len(off)}"
              + (f" (id, row, now): {off[:20]}" if off else ""))
    if without:
        mine = generator_ids(crate, chunk, without)
        _, rest = pairs(mutants, reach, frozenset(mine))
        left = sum(len(t) for t in rest.values())
        only = sum(len(together[u] - rest[u]) for u in together)
        print(f"without {without} ({len(mine)} fixtures): {left} of {possible} pairs reached together; {only} reached only by it")


def main():
    a = sys.argv[1:]
    if len(a) < 2 or a[0] in ("-h", "--help"): print(__doc__); sys.exit(0 if a and a[0] in ("-h", "--help") else 2)
    crate, chunk = a[0], a[1]
    opt = lambda k: a[a.index(k) + 1] if k in a else None
    raw = os.path.abspath(opt("--raw")) if opt("--raw") else os.path.join(ROOT, "docs", "parity", crate, "raw")
    if "--check" in a:
        chunks = sorted(f[:-len("-mutants.jsonl")] for f in os.listdir(raw) if f.endswith("-mutants.jsonl")) if chunk == "all" else [chunk]
        return check(raw, chunks)
    if chunk == "all": sys.exit("all goes only with --check")
    if "--set-survived" in a:
        if not opt("--why"): sys.exit("--set-survived needs --why <text>")
        return set_survived(os.path.join(raw, f"{chunk}-mutants.jsonl"), {int(x) for x in opt("--set-survived").split(",")}, opt("--why"))
    if "--write" in a and not opt("--ids"): sys.exit("--write goes with --ids")
    if "--report" in a:
        i = a.index("--report")
        path = a[i + 1] if len(a) > i + 1 and not a[i + 1].startswith("--") else os.path.join(raw, f"{chunk}-mutants.jsonl")
        return report(crate, chunk, path)
    pkg = json.load(open(os.path.join(ROOT, "docs", "parity", crate, "oracle", "cm6", "order.json")))["package"]
    empty = os.path.join(ROOT, ".scratch", "mutants", "empty.patch")
    os.makedirs(os.path.dirname(empty), exist_ok=True); open(empty, "w").close()
    tsconfig = oracle_patch.patched(crate, f"mutants-{chunk}", patch=empty, name=f"mutants-{chunk}")
    copy = os.path.dirname(tsconfig)
    work = os.path.join(ROOT, ".scratch", "mutants", f"{crate}-{chunk}")
    os.makedirs(work, exist_ok=True)
    d = chunk_checks.load(crate, chunk, None)
    units, _ = chunk_checks.scope(d, chunk)
    spec = os.path.join(work, "spec.json")
    files = {u["file"] for u in units}
    roots = [{k: u[k] for k in ("file", "symbol", "line", "end", "kind")} for u in rows(os.path.join(ROOT, "docs", "parity", crate, "raw", "functions.jsonl")) if u["file"] in files]
    json.dump({"copy": copy, "package": pkg, "units": [{k: u[k] for k in ("file", "symbol", "line", "end", "kind", "branches")} for u in units], "roots": roots}, open(spec, "w"))
    r = subprocess.run(["node", os.path.join(ROOT, "tools", "cm6", "mutate.cjs"), "--harness", os.path.join(ROOT, ".harness", pkg), "--spec", spec],
                       capture_output=True, text=True, cwd=ROOT)
    if r.returncode: sys.exit(f"mutate.cjs: {r.stderr}")
    if r.stderr.strip(): sys.exit(f"mutate.cjs: entries and nodes that do not pair:\n{r.stderr}")
    mpath = os.path.join(work, "mutants.json")
    open(mpath, "w").write(r.stdout)
    mutants = json.loads(r.stdout)
    print(f"{chunk}: {len(mutants)} mutants at {len({m['entry'] for m in mutants})} entries of {len(units)} units")
    if opt("--reach"):
        out = os.path.abspath(opt("--reach"))
        cmd = ["npx", "tsx", "--tsconfig", tsconfig, os.path.join(ROOT, "tools", "cm6", "mutants.mts"), crate, chunk,
               "--copy", copy, "--mutants", mpath, "--out", os.path.join(work, "reach-rows.jsonl"), "--reach", out]
        sys.stdout.flush(); r = subprocess.run(cmd, cwd=ROOT)
        if r.returncode: sys.exit(r.returncode)
        return reach_report(crate, chunk, raw, mutants, out, opt("--without"))
    trial = any(k in a for k in ("--ids", "--draw", "--every", "--fixtures", "--write"))
    cut, min_ms = float(opt("--cut") or 10), float(opt("--min-ms") or 1000)
    cut, min_ms = (int(x) if x == int(x) else x for x in (cut, min_ms))
    ids = opt("--ids")
    if "--draw" in a:
        ids = ",".join(str(i) for i in sorted(random.Random(int(opt("--seed"))).sample([m["id"] for m in mutants], int(opt("--draw")))))
        print(f"drawn: {ids}")
    out = os.path.join(work, "rows.jsonl") if trial else os.path.join(raw, f"{chunk}-mutants.jsonl")
    cmd = ["npx", "tsx", "--tsconfig", tsconfig, os.path.join(ROOT, "tools", "cm6", "mutants.mts"), crate, chunk,
           "--copy", copy, "--mutants", mpath, "--out", out]
    if ids: cmd += ["--ids", ids]
    if opt("--fixtures"): cmd += ["--fixtures", os.path.abspath(opt("--fixtures"))]
    if "--every" in a: cmd += ["--every"]
    cmd += ["--cut", str(cut), "--min-ms", str(min_ms)]
    r = subprocess.run(cmd, cwd=ROOT)
    if r.returncode: sys.exit(r.returncode)
    report(crate, chunk, out)
    if "--write" in a: merge(os.path.join(raw, f"{chunk}-mutants.jsonl"), rows(out), cut, min_ms)


if __name__ == "__main__":
    main()
