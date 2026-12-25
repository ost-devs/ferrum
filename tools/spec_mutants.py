"""The mutants of a chunk's cm6 code against its fixtures (docs/parity/ferrum-view/plan.md, step T8): which decisions of
the chunk's units no fixture pins.

    python3 tools/spec_mutants.py <crate> <chunk> [--ids <id>,...] [--draw <n> --seed <s>] [--every] [--fixtures <file>]
    python3 tools/spec_mutants.py <crate> <chunk> --report [<rows.jsonl>]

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


def main():
    a = sys.argv[1:]
    if len(a) < 2 or a[0] in ("-h", "--help"): print(__doc__); sys.exit(0 if a and a[0] in ("-h", "--help") else 2)
    crate, chunk = a[0], a[1]
    opt = lambda k: a[a.index(k) + 1] if k in a else None
    if "--report" in a:
        i = a.index("--report")
        path = a[i + 1] if len(a) > i + 1 and not a[i + 1].startswith("--") else os.path.join(ROOT, "docs", "parity", crate, "raw", f"{chunk}-mutants.jsonl")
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
    trial = any(k in a for k in ("--ids", "--draw", "--every", "--fixtures"))
    ids = opt("--ids")
    if "--draw" in a:
        ids = ",".join(str(i) for i in sorted(random.Random(int(opt("--seed"))).sample([m["id"] for m in mutants], int(opt("--draw")))))
        print(f"drawn: {ids}")
    out = os.path.join(work, "rows.jsonl") if trial else os.path.join(ROOT, "docs", "parity", crate, "raw", f"{chunk}-mutants.jsonl")
    cmd = ["npx", "tsx", "--tsconfig", tsconfig, os.path.join(ROOT, "tools", "cm6", "mutants.mts"), crate, chunk,
           "--copy", copy, "--mutants", mpath, "--out", out]
    if ids: cmd += ["--ids", ids]
    if opt("--fixtures"): cmd += ["--fixtures", os.path.abspath(opt("--fixtures"))]
    if "--every" in a: cmd += ["--every"]
    r = subprocess.run(cmd, cwd=ROOT)
    if r.returncode: sys.exit(r.returncode)
    report(crate, chunk, out)


if __name__ == "__main__":
    main()
