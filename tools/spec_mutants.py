"""The mutants of a chunk's cm6 code against its fixtures (docs/parity/ferrum-view/plan.md, step T8): which decisions of
the chunk's units no fixture pins.

    python3 tools/spec_mutants.py <crate> <chunk> [--ids <id>,...] [--draw <n> --seed <s>] [--every] [--fixtures <file>]
    python3 tools/spec_mutants.py <crate> <chunk> --report [<rows.jsonl>]
    python3 tools/spec_mutants.py <crate> <chunk> --ids <id>,... --write [--cut <f>] [--min-ms <ms>] [--fixtures <file>]
    python3 tools/spec_mutants.py <crate> <chunk> --set-survived <id>,... --why <text>
    python3 tools/spec_mutants.py <crate> <chunk> --rescope
    python3 tools/spec_mutants.py <crate> <chunk>|all --check
    python3 tools/spec_mutants.py <crate> <chunk>|all --confirm
    python3 tools/spec_mutants.py <crate> <chunk>|all --standing --salts <n>,...
    (each takes --raw <dir>, a copy of docs/parity/<crate>/raw/ read and written instead, for a trial)

A copy of the harness (tools/oracle_patch.py `patched`, under .scratch/patches/<crate>/mutants-<chunk>/) gets every
mutant of the chunk written into its cm6 source as one schema (tools/cm6/mutate.cjs: the branch entries of
raw/functions.jsonl of each unit in the chunk's scope, `tools/chunk_checks.py <crate> <chunk> --scope`, of a unit in it
by the `kept` lines of raw/units.jsonl those lines' alone; the operators per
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
(`<file>:<line>`, as tools/spec_check.py reads a coverage site's), and the fixture of every `killed` or `timeout` row is one of
fixtures/<chunk>.jsonl (a fixture removed takes its kills with it: run those ids again with --write); printed per
chunk: the survivors settled by `equivalent`, by `golden_note`, and those not, each listed; exit 1 when any is not.

--confirm: every committed `killed` or `timeout` row run again on the one fixture that ended it, alone, at the row's own limit; a
row whose output there is the recorded one is printed (its kill was not the mutant's work: input that another program left
down in the page once gave one) and is run again with --ids <id> --write. No committed file is written; exit 1 when any is.

Ids (Q201): a committed row's id names its site (file, line, symbol, kind, operator, and its place among the rows of
the same site), not its place in the generated list, so an id stays when a unit is disposed DROP and leaves the chunk's
scope. A run takes and prints the committed ids. `--ids new` names every mutant whose site no committed row holds (a unit
that came into the scope after the chunk's run), and with --write their rows are added. --rescope removes from raw/<chunk>-mutants.jsonl the rows whose site
the chunk's scope no longer holds, prints them, and renumbers nothing; --ids refuses such an id.

--standing --salts (M134, docs/decisions/method.md): the chunk's `survived` rows that carry an `equivalent`, run on
programs no fixture holds: for each salt, the chunk's combination generators (the `gen-combo*.ts` of its line in
oracle/cm6/order.json) write their programs with ORACLE_SEED_SALT=<salt> into .scratch/mutants/<crate>-<chunk>/standing/
(ids `S<salt>.<id>`; COMBO_OUT keeps fixtures/ alone), and the rows run on them, each fixture's limit the survivor
runs' (--cut 30 --min-ms 60000), since a row cut off runs on no program after that one. A row killed there is run three times
more on the program that killed it; killed each time, its `equivalent` is false, and the row and the program are
printed (the program stays in standing/killed.jsonl); else it is listed as unsteady. No committed file is written.
Exit 1 when a row is killed or a chunk could not run. A chunk that kills nothing has shown nothing about its rows'
reasons beyond the inputs its generators draw.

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


def merge(path, run, cut, min_ms, add=False):
    """Replace the rows of `path` whose ids the run gives by the run's rows (--write); with `add` (--ids new), those no
    row holds are written after them."""
    old = rows(path); by = {r["id"]: r for r in run}
    missing = sorted(set(by) - {r["id"] for r in old})
    if missing and not add: sys.exit(f"{path}: no rows for ids {missing[:20]}")
    out = []
    for r in old + [by[i] for i in missing]:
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


def sited(rs):
    """{(site, its place among the rows of that site): id}, for the rows or the generated mutants, in their order."""
    n, out = collections.Counter(), {}
    for r in rs:
        k = (r["file"], r["line"], r["symbol"], r["kind"], r["op"]); out[(k, n[k])] = r["id"]; n[k] += 1
    return out


def check(raw, chunks):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from spec_check import cited_sites
    beh = {b["id"]: b for b in rows(os.path.join(raw, "behaviors.jsonl"))}
    failed = False
    for c in chunks:
        every = rows(os.path.join(raw, f"{c}-mutants.jsonl")); rs = [r for r in every if r["outcome"] == "survived"]
        fx = os.path.join(os.path.dirname(raw), "fixtures", f"{c}.jsonl")
        have = {f["id"] for f in rows(fx)} if os.path.exists(fx) else None  # a trial's --raw copy has no fixtures beside it
        lost = [r for r in every if have is not None and r["outcome"] in ("killed", "timeout") and r["fixture"] not in have]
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
        print(f"{c}: survived {len(rs)}: equivalent {len(eq)}, golden_note {len(gn)}, not settled {len(bad)}; killed by a fixture that is gone {len(lost)}")
        if lost: print(f"  run again with --write: --ids {','.join(str(r['id']) for r in lost)}")
        for r, why in bad[:40]: print(f"  {r['id']} {r['file'].replace('mirrors/cm6/', '')}:{r['line']} {r['kind']} {r['op']}: {why}")
        if len(bad) > 40: print(f"  ... {len(bad) - 40} more")
        failed |= bool(bad or lost)
    if failed: sys.exit(1)


def standing(crate, chunk, raw, salts):
    """The standing equivalents of a chunk on its combination generators' programs at fresh seeds (--standing)."""
    base = os.path.join(ROOT, "docs", "parity", crate, "oracle", "cm6")
    order = json.load(open(os.path.join(base, "order.json")))
    gens = [g for g in order["chunks"][chunk] if g.startswith("gen-combo")]
    ids = [r["id"] for r in rows(os.path.join(raw, f"{chunk}-mutants.jsonl")) if r["outcome"] == "survived" and (r.get("equivalent") or "").strip()]
    if not gens or not ids: print(f"{chunk}: {len(gens)} combination generators, {len(ids)} standing equivalents: nothing to run"); return True
    work = os.path.join(ROOT, ".scratch", "mutants", f"{crate}-{chunk}"); out = os.path.join(work, "standing")
    os.makedirs(out, exist_ok=True)
    fresh = []
    for salt in salts:
        for g in gens:
            f = os.path.join(out, f"{salt}-{g}.jsonl")
            r = subprocess.run(["npx", "tsx", "--tsconfig", os.path.join(ROOT, ".harness", order["package"], "tsconfig.json"), os.path.join(base, chunk, g)],
                               cwd=ROOT, env={**os.environ, "ORACLE_SEED_SALT": str(salt), "COMBO_OUT": f}, capture_output=True, text=True)
            if r.returncode: print(f"{chunk}: {g} at salt {salt} failed: {(r.stderr or r.stdout)[-600:]}"); return False
            fresh += [{**x, "id": f"S{salt}.{x['id']}"} for x in rows(f)]
    write_rows(os.path.join(out, "fresh.jsonl"), fresh)

    def run(ids, fixtures):
        r = subprocess.run([sys.executable, os.path.abspath(__file__), crate, chunk, "--ids", ",".join(map(str, ids)), "--fixtures", fixtures, "--cut", "30", "--min-ms", "60000"], cwd=ROOT, capture_output=True, text=True)
        if r.returncode: print(f"{chunk}: the mutants did not run: {(r.stderr or r.stdout)[:600]}"); return None
        return rows(os.path.join(work, "rows.jsonl"))
    got = run(ids, os.path.join(out, "fresh.jsonl"))
    if got is None: return False
    by, killed, unsteady = {f["id"]: f for f in fresh}, [], []
    for m in (m for m in got if m["outcome"] != "survived"):
        write_rows(os.path.join(out, "one.jsonl"), [by[m["fixture"]]])
        again = [run([m["id"]], os.path.join(out, "one.jsonl")) for _ in range(3)] if m["outcome"] == "killed" else []
        (killed if again and all(a and a[0]["outcome"] == "killed" for a in again) else unsteady).append(m)
    write_rows(os.path.join(out, "killed.jsonl"), [by[f] for f in sorted({m["fixture"] for m in killed})])
    line = lambda m: f"  {m['id']} {m['file'].replace('mirrors/cm6/', '')}:{m['line']} {m['symbol']} {m['kind']} {m['op']}: {m['outcome']} by {m['fixture']}"
    print(f"{chunk}: {len(ids)} standing equivalents on {len(fresh)} fresh programs (salts {','.join(map(str, salts))}): killed {len(killed)}, unsteady or cut off {len(unsteady)}, reached by none {sum(1 for m in got if not m['reached'])}")
    for m in killed: print(line(m))
    if unsteady: print(" unsteady or cut off (no finding by themselves):")
    for m in unsteady: print(line(m))
    sys.stdout.flush()
    return not killed


def main():
    a = sys.argv[1:]
    help = "-h" in a or "--help" in a   # anywhere: `<crate> <chunk> --help` ran every mutant and wrote over the committed rows
    if len(a) < 2 or help: print(__doc__); sys.exit(0 if help else 2)
    crate, chunk = a[0], a[1]
    opt = lambda k: a[a.index(k) + 1] if k in a else None
    raw = os.path.abspath(opt("--raw")) if opt("--raw") else os.path.join(ROOT, "docs", "parity", crate, "raw")
    if "--check" in a:
        chunks = sorted(f[:-len("-mutants.jsonl")] for f in os.listdir(raw) if f.endswith("-mutants.jsonl")) if chunk == "all" else [chunk]
        return check(raw, chunks)
    if "--standing" in a:
        if not opt("--salts"): sys.exit("--standing needs --salts <n>,...")
        chunks = sorted(f[:-len("-mutants.jsonl")] for f in os.listdir(raw) if f.endswith("-mutants.jsonl")) if chunk == "all" else [chunk]
        ok = [standing(crate, c, raw, [int(x) for x in opt("--salts").split(",")]) for c in chunks]
        sys.exit(0 if all(ok) else 1)
    if "--confirm" in a and chunk == "all":
        chunks = sorted(f[:-len("-mutants.jsonl")] for f in os.listdir(raw) if f.endswith("-mutants.jsonl"))
        rest = [x for x in a[2:]]
        codes = [subprocess.run([sys.executable, os.path.abspath(__file__), crate, c, *rest], cwd=ROOT).returncode for c in chunks]
        sys.exit(1 if any(codes) else 0)
    if chunk == "all": sys.exit("all goes only with --check, --confirm or --standing")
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
    json.dump({"copy": copy, "package": pkg, "units": [{k: u[k] for k in ("file", "symbol", "line", "end", "kind", "branches", "kept") if k in u} for u in units], "roots": roots}, open(spec, "w"))
    r = subprocess.run(["node", os.path.join(ROOT, "tools", "cm6", "mutate.cjs"), "--harness", os.path.join(ROOT, ".harness", pkg), "--spec", spec],
                       capture_output=True, text=True, cwd=ROOT)
    if r.returncode: sys.exit(f"mutate.cjs: {r.stderr}")
    if r.stderr.strip(): sys.exit(f"mutate.cjs: entries and nodes that do not pair:\n{r.stderr}")
    mpath = os.path.join(work, "mutants.json")
    open(mpath, "w").write(r.stdout)
    mutants = json.loads(r.stdout)
    print(f"{chunk}: {len(mutants)} mutants at {len({m['entry'] for m in mutants})} entries of {len(units)} units")
    held = os.path.join(raw, f"{chunk}-mutants.jsonl")
    gen, row = sited(mutants), sited(rows(held)) if os.path.exists(held) else {}
    if "--rescope" in a:
        gone = {i for k, i in row.items() if k not in gen}
        for r in rows(held):
            if r["id"] in gone: print(f"  removed {r['id']} {r['file'].replace('mirrors/cm6/', '')}:{r['line']} {r['symbol']} {r['kind']} {r['op']}: {r['outcome']}")
        write_rows(held, [r for r in rows(held) if r["id"] not in gone])
        return print(f"{chunk}: removed {len(gone)} rows of sites out of the chunk's scope")
    # A generated id is the mutant's switch in the instrumented source; the committed id is the one read and written here.
    after = max(row.values(), default=-1) + 1  # a site the rows do not hold gets an id past every id used
    out_id = {gen[k]: row.get(k, after + gen[k]) for k in gen} if row else {}
    in_id = {v: k for k, v in out_id.items()}
    if "--confirm" in a:
        ended = {r["id"]: r for r in rows(held) if r["outcome"] in ("killed", "timeout")}
        lost = [i for i in ended if i not in in_id]
        if lost: sys.exit(f"{chunk}: rows of no mutant in the chunk's scope: {', '.join(map(str, lost[:20]))}")
        pairs, res = os.path.join(work, "pairs.json"), os.path.join(work, "confirm.jsonl")
        json.dump([{"id": in_id[i], "fixture": r["fixture"], "cut": r.get("cut", 10), "min_ms": r.get("min_ms", 1000)} for i, r in ended.items()], open(pairs, "w"))
        r = subprocess.run(["npx", "tsx", "--tsconfig", tsconfig, os.path.join(ROOT, "tools", "cm6", "mutants.mts"), crate, chunk,
                            "--copy", copy, "--mutants", mpath, "--out", res, "--pairs", pairs], cwd=ROOT)
        if r.returncode: sys.exit(r.returncode)
        got = {out_id[q["id"]]: q for q in rows(res)}
        false = [i for i in ended if not got.get(i, {}).get("differs")]
        turned = [i for i in ended if i in got and got[i]["differs"] and got[i]["timeout"] != (ended[i]["outcome"] == "timeout")]
        for i in false: print(f"  not confirmed {i} {ended[i]['file'].replace('mirrors/cm6/', '')}:{ended[i]['line']} {ended[i]['symbol']} {ended[i]['kind']} {ended[i]['op']}: {ended[i]['outcome']} by {ended[i]['fixture']}")
        print(f"{chunk}: {len(ended)} rows run again on their fixture alone, {len(false)} not confirmed; killed in one run and cut off in the other: {', '.join(map(str, turned)) or 'none'}")
        sys.exit(1 if false else 0)
    trial = any(k in a for k in ("--ids", "--draw", "--every", "--fixtures", "--write"))
    cut, min_ms = float(opt("--cut") or 10), float(opt("--min-ms") or 1000)
    cut, min_ms = (int(x) if x == int(x) else x for x in (cut, min_ms))
    ids = opt("--ids")
    if ids == "new":  # the mutants of sites no committed row holds: units that came into the chunk's scope
        ids = ",".join(str(out_id[gen[k]]) for k in gen if k not in row) if row else ""
        if not ids: return print(f"{chunk}: every site of the chunk's scope has its row")
        print(f"new: {ids}")
    if "--draw" in a:
        ids = ",".join(str(i) for i in sorted(random.Random(int(opt("--seed"))).sample([out_id.get(m["id"], m["id"]) for m in mutants], int(opt("--draw")))))
        print(f"drawn: {ids}")
    out = os.path.join(work, "rows.jsonl") if trial else os.path.join(raw, f"{chunk}-mutants.jsonl")
    cmd = ["npx", "tsx", "--tsconfig", tsconfig, os.path.join(ROOT, "tools", "cm6", "mutants.mts"), crate, chunk,
           "--copy", copy, "--mutants", mpath, "--out", out]
    if ids:
        bad = [i for i in ids.split(",") if out_id and int(i) not in in_id]
        if bad: sys.exit(f"{chunk}: ids of no mutant in the chunk's scope: {', '.join(bad[:20])} (--rescope removes their rows)")
        cmd += ["--ids", ",".join(str(in_id.get(int(i), i)) for i in ids.split(","))]
    if opt("--fixtures"): cmd += ["--fixtures", os.path.abspath(opt("--fixtures"))]
    if "--every" in a: cmd += ["--every"]
    cmd += ["--cut", str(cut), "--min-ms", str(min_ms)]
    r = subprocess.run(cmd, cwd=ROOT)
    if r.returncode: sys.exit(r.returncode)
    if out_id: write_rows(out, [{**m, "id": out_id[m["id"]]} for m in rows(out)])
    report(crate, chunk, out)
    if "--write" in a: merge(os.path.join(raw, f"{chunk}-mutants.jsonl"), rows(out), cut, min_ms, add=opt("--ids") == "new")


if __name__ == "__main__":
    main()
