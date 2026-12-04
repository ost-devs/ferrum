#!/usr/bin/env python3
"""cm6 with a decision row's rule written in: which fixtures a row of raw/decisions.jsonl covers, found by a run
(docs/decisions/ferrum-state.md, "Q133"; the crate's plan.md "Conformance", step 1, G5).

    python3 tools/oracle_patch.py <crate> check [<row id> ...]
    python3 tools/oracle_patch.py <crate> attribute --fresh <dir> [--notes <file>]
    python3 tools/oracle_patch.py <crate> against [<row id> ...]
    python3 tools/oracle_patch.py <crate> run <row id> <script.ts> [<arg> ...]

A row's patch is docs/parity/<crate>/oracle/patches/<row id>.patch, a unified diff of the harness's copy of cm6
(paths `cm6/<package>/src/<file>.ts`). The tool copies the harness's cm6 under .scratch/patches/<crate>/<row id>/,
applies the patch there, points `@codemirror/<package>` at the copy and replays fixtures through tools/cm6/replay.ts;
the fixtures whose output is not their recorded one are the patch's.

`check`: under each patch, the committed fixtures that change are exactly the row's list (`fixtures`). A patch that
fails this is not used. A patch writes what Ferrum's output differs in and nothing Ferrum does not hold: where the
replayer leaves a record out as having no counterpart (an object's identity), the patch keeps cm6's, so a fixture that
changes only in such records is a patch that writes too much, never an entry for the list (Q149).

`against` (G4, docs/workflow/conformance.md; docs/decisions/method.md "M40" Decision 3): the crate replayed against
the patched cm6's output of each fixture the row lists. A listed fixture is `none` in the plain replay whatever the
crate gives (the row states no condition); here its recorded output is the one cm6 gives under the patch, regenerated
at each run (tools/cm6/replay.ts with REPLAY_WRITE), and it is compared: under .scratch/patches/<crate>/<row id>/against/
the listed fixtures with those outputs, and a copy of raw/decisions.jsonl in which no row lists them, which the
replayer reads in place of the committed file (FERRUM_REPLAY_FIXTURES). Each must compare `equal` or `part`; it also
checks first that the fixtures the patch changes are the row's list, as `check` does. A row that lists no fixture, or
that states a condition for the replayer (its `decision` holds "Condition for the replayer": the replay compares its
fixtures already), is printed and skipped.

`run`: a script run under the row's patched cm6 (`@codemirror/<package>` resolves to the patched copy), its output
printed: the reference of a written test whose expected value is the row's decided one (docs/decisions/method.md,
"2026-11-27 · M41").

`attribute`: the new cases of <dir> (tools/oracle_fresh.py) replayed under each patch; those that change go on the
row's list in a copy of raw/decisions.jsonl written to <dir>/decisions.jsonl, which the fresh replay reads in place
of the committed file. The rows no patch of cm6 can write (D1's arithmetic) are attributed by the check their row's
sentence states for G5, from the replayer's notes of a first fresh replay (--notes: the lines
`<chunk> <id>: ours <json> recorded <json>` the replay test prints):
  state.cm6.188.d2   the outputs are equal once every ["bound", n] record is removed from the `compare` log (a
                     position Ferrum's output holds as no counterpart matching anything, as the replayer compares), and
                     the program's changes insert or delete text that is not ASCII (so the gap offsets differ)
  state.cm6.225.d2, state.cm6.225.d3 (Q136)
                     the row's condition met by a step of the case, found by a run: each case of chunk `text` that
                     the first fresh replay printed as a mismatch, and that no patch or check above took, is put on
                     the row's list in a scratch copy and replayed (<dir>/runs/<row id>/); it is the row's when it
                     replays with no mismatch and no pending, with a left-out entry naming that row and none naming
                     another row. A case whose entries also hold a stop (`flow`) is printed apart and not counted
                     (Q176: a stop after the row's step is not judged); the rows are tried in this order, a case
                     taken by the first not offered to the second
With --notes it then prints each mismatch of the notes that nothing took, with the deviation rows of its case's item
(`item_id`) that have no patch (Q179). Patches are written for the rows G5 meets: such a row is written as a patch,
passes `check` and `against`, and attribute runs again, before the case is raised as a question.
"""
import json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def rows(path):
    with open(path, encoding="utf-8") as f: return [json.loads(l) for l in f.read().split("\n") if l.strip()]


def patched(crate, row):
    pkg = crate.replace("ferrum-", "")
    harness = os.path.join(ROOT, ".harness", pkg)
    d = os.path.join(ROOT, ".scratch", "patches", crate, row)
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    shutil.copytree(os.path.join(harness, "cm6"), os.path.join(d, "cm6"))
    os.symlink(os.path.join(harness, "node_modules"), os.path.join(d, "node_modules"))
    patch = os.path.join(ROOT, "docs", "parity", crate, "oracle", "patches", row + ".patch")
    r = subprocess.run(["patch", "-p0", "-s", "-i", patch], cwd=d, capture_output=True, text=True)
    if r.returncode: sys.exit(f"{row}: the patch does not apply: {r.stdout}{r.stderr}")
    ts = json.load(open(os.path.join(harness, "tsconfig.json")))
    for k, v in ts["compilerOptions"]["paths"].items():
        ts["compilerOptions"]["paths"][k] = [p.replace(os.path.join(harness, "cm6"), os.path.join(d, "cm6")) for p in v]
    json.dump(ts, open(os.path.join(d, "tsconfig.json"), "w"), indent=1)
    return os.path.join(d, "tsconfig.json")


def differ(crate, tsconfig, chunks, fixtures_dir=None, write_dir=None):
    env = dict(os.environ)
    if fixtures_dir: env["REPLAY_FIXTURES"] = fixtures_dir
    if write_dir: env["REPLAY_WRITE"] = write_dir
    r = subprocess.run(["npx", "--yes", "tsx", "--tsconfig", tsconfig, "tools/cm6/replay.ts", crate, *chunks],
                       cwd=ROOT, env=env, capture_output=True, text=True, timeout=7200)
    out = set()
    for line in r.stdout.split("\n"):
        if not line.startswith("{"): continue
        j = json.loads(line)
        if "error" in j: sys.exit(f"replay of {j['chunk']}: {j['error']}")
        out |= {f"{j['chunk']}:{i}" for i in j.get("differ", [])}
    if r.returncode: sys.exit(f"replay failed: {r.stderr[-800:]}")
    return out


def patch_rows(crate):
    d = os.path.join(ROOT, "docs", "parity", crate, "oracle", "patches")
    return sorted(f[:-6] for f in os.listdir(d) if f.endswith(".patch")) if os.path.isdir(d) else []


def check(crate, wanted):
    dec = {r["id"]: r for r in rows(os.path.join(ROOT, "docs", "parity", crate, "raw", "decisions.jsonl"))}
    order = json.load(open(os.path.join(ROOT, "docs", "parity", crate, "oracle", "cm6", "order.json")))
    failures = []
    for row in wanted or patch_rows(crate):
        got = differ(crate, patched(crate, row), list(order["chunks"]))
        want = set(dec[row].get("fixtures") or [])
        ok = got == want
        print(f"{'ok   ' if ok else 'FAIL '} {row}: the patch changes {len(got)} committed fixtures, the row lists {len(want)}; "
              f"only under the patch {sorted(got - want)[:20]}, only in the list {sorted(want - got)[:20]}")
        if not ok: failures.append(row)
    return failures


def against(crate, wanted):
    base = os.path.join(ROOT, "docs", "parity", crate)
    dec = rows(os.path.join(base, "raw", "decisions.jsonl"))
    by = {r["id"]: r for r in dec}
    failures = []
    for row in wanted or patch_rows(crate):
        listed = sorted(by[row].get("fixtures") or [])
        if not listed:
            print(f"--    {row}: the row lists no fixture"); continue
        if "Condition for the replayer" in by[row].get("decision", ""):
            print(f"--    {row}: the row states a condition for the replayer, which compares its fixtures (G4 compares the rows that state none)"); continue
        chunks = sorted({f.split(":")[0] for f in listed})
        ts = patched(crate, row); d = os.path.dirname(ts)
        outs, fxdir = os.path.join(d, "outputs"), os.path.join(d, "against")
        os.makedirs(outs); os.makedirs(fxdir)
        got = differ(crate, ts, chunks, write_dir=outs)
        if got != set(listed):
            print(f"FAIL  {row}: the patch changes {sorted(got)[:20]}, the row lists {listed[:20]}: not compared (run `check`)")
            failures.append(row); continue
        for c in chunks:
            ids = {f.split(":")[1] for f in listed if f.startswith(c + ":")}
            with open(os.path.join(outs, c + ".jsonl"), encoding="utf-8") as f:
                keep = [l for l in f.read().split("\n") if l.strip() and json.loads(l)["id"] in ids]
            with open(os.path.join(fxdir, c + ".jsonl"), "w", encoding="utf-8") as f: f.write("".join(l + "\n" for l in keep))
        with open(os.path.join(fxdir, "decisions.jsonl"), "w", encoding="utf-8") as f:
            for r in dec:
                if r.get("fixtures"): r = dict(r, fixtures=[x for x in r["fixtures"] if x not in listed])
                f.write(json.dumps(r, ensure_ascii=False) + "\n")
        env = dict(os.environ, FERRUM_REPLAY_FIXTURES=os.path.relpath(fxdir, ROOT), FERRUM_REPLAY_CHUNKS=",".join(chunks))
        env.pop("FERRUM_REPLAY_WRITE_NO_COUNTERPART", None)
        t = subprocess.run(["cargo", "test", "-q", "-p", crate, "--features", "__test", "--test", "replay"], cwd=ROOT,
                           env=env, capture_output=True, text=True, timeout=7200)
        notes = {f"{m.group(1)}:{m.group(2)}": m.group(3) for m in re.finditer(r"^(\w+) (F\d+): (ours .*)$", t.stdout + t.stderr, re.M)}
        report = os.path.join(ROOT, "target", "replay", crate, "report.jsonl")
        res = {f"{r['chunk']}:{r['fixture']}": r["result"] for r in rows(report) if "fixture" in r} if os.path.exists(report) else {}
        results = {f: res.get(f, "absent") for f in listed}
        bad = [f for f, v in results.items() if v not in ("equal", "part")]
        counts = {v: sum(1 for x in results.values() if x == v) for v in sorted(set(results.values()))}
        print(f"{'ok   ' if not bad else 'FAIL '} {row}: {len(listed)} listed fixtures against the patched cm6: {counts}")
        for f in bad: print(f"        {f} {results[f]}: {notes.get(f, '')[:400]}")
        if bad: failures.append(row)
    return failures


def run_script(crate, row, script, args):
    ts = patched(crate, row)
    return subprocess.run(["npx", "--yes", "tsx", "--tsconfig", ts, script, *args], cwd=ROOT).returncode


def non_ascii_change(program):
    """Whether a `changes.of` (or any `insert`) of the program inserts non-ASCII text, or deletes past such text."""
    text = json.dumps(program, ensure_ascii=False)
    return any(ord(ch) > 127 for m in re.finditer(r'"insert": ("(?:[^"\\]|\\.)*")', text) for ch in json.loads(m.group(1)))


def same_but_left_out(x, y):
    """Equal as the replayer compares: a position Ferrum's output holds as {"no_counterpart": reason} matches anything."""
    if isinstance(x, dict) and set(x) == {"no_counterpart"}: return True
    if isinstance(x, dict) and isinstance(y, dict):
        return set(x) == set(y) and all(same_but_left_out(x[k], y[k]) for k in x)
    if isinstance(x, list) and isinstance(y, list):
        return len(x) == len(y) and all(same_but_left_out(a, b) for a, b in zip(x, y))
    return x == y


def strip_bounds(v):
    if isinstance(v, dict): return {k: strip_bounds(x) for k, x in v.items()}
    if isinstance(v, list): return [strip_bounds(x) for x in v if not (isinstance(x, list) and x[:1] == ["bound"])]
    return v


RUN_ROWS = ("state.cm6.225.d2", "state.cm6.225.d3")  # rows no patch writes, attributed by a replay (Q136)


def by_run(crate, fresh, notes, dec, added):
    """The rows of RUN_ROWS: a mismatching case of chunk `text` is the row's when, on the row's list, it replays with
    no mismatch and with left-out entries that name that row and no other row (plan step 1, G5, "Attribution")."""
    taken = {k for v in added.values() for k in v}
    cand = []
    for line in open(notes, encoding="utf-8"):
        m = re.match(r"\s*text (\S+): ", line)
        if m and f"text:{m.group(1)}" not in taken and f"text:{m.group(1)}" not in cand: cand.append(f"text:{m.group(1)}")
    cases = {f"text:{r['id']}": r for r in rows(os.path.join(fresh, "text.jsonl"))}
    row_ids = {r["id"] for r in dec}
    for row in RUN_ROWS:
        left = [k for k in cand if k in cases and k not in taken]
        if not left: print(f"{row}: no case left to try"); added.setdefault(row, []); continue
        d = os.path.join(fresh, "runs", row); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
        with open(os.path.join(d, "text.jsonl"), "w", encoding="utf-8") as f:
            for k in left: f.write(json.dumps(cases[k], ensure_ascii=False) + "\n")
        with open(os.path.join(d, "decisions.jsonl"), "w", encoding="utf-8") as f:
            for r in dec:
                extra = (added.get(r["id"]) or []) + (left if r["id"] == row else [])
                if extra: r = dict(r, fixtures=list(r.get("fixtures") or []) + extra)
                f.write(json.dumps(r, ensure_ascii=False) + "\n")
        rep = os.path.join(ROOT, "target", "replay", crate, "report.jsonl")
        if os.path.exists(rep): os.remove(rep)
        env = dict(os.environ, FERRUM_REPLAY_FIXTURES=d, FERRUM_REPLAY_CHUNKS="text")
        p = subprocess.run(["cargo", "test", "-q", "-p", crate, "--features", "__test", "--test", "replay"], cwd=ROOT, env=env,
                           capture_output=True, text=True)
        open(os.path.join(d, "replay-notes.txt"), "w", encoding="utf-8").write(p.stdout + p.stderr)
        got = {f"text:{x['fixture']}": x for x in rows(rep) if "fixture" in x and x.get("chunk") == "text"} if os.path.exists(rep) else {}
        mine, stopped, not_mine = [], [], []
        for k in left:
            x = got.get(k)
            reasons = {e["reason"] for e in (x or {}).get("left_out", [])}
            ok = x is not None and x["result"] not in ("mismatch", "pending") and row in reasons and not (reasons & row_ids) - {row}
            if ok and "flow" in reasons: stopped.append(k)
            elif ok: mine.append(k)
            else: not_mine.append(k)
        if len(got) != len(left): print(f"{row}: the replay reported {len(got)} of {len(left)} cases (notes: {os.path.relpath(d, ROOT)}/replay-notes.txt)")
        added[row] = sorted(set(added.get(row, [])) | set(mine)); taken |= set(mine)
        print(f"{row}: {len(mine)} of {len(left)} cases tried replay on its list with a left-out entry naming it and no other row"
              + (f"; {len(stopped)} meet it and then stop by `flow`, not counted (for the consultant): {', '.join(stopped)}" if stopped else ""))


def attribute(crate, fresh, notes):
    order = json.load(open(os.path.join(ROOT, "docs", "parity", crate, "oracle", "cm6", "order.json")))
    present = [c for c in order["chunks"] if os.path.exists(os.path.join(fresh, c + ".jsonl"))]
    dec = rows(os.path.join(ROOT, "docs", "parity", crate, "raw", "decisions.jsonl"))
    by = {r["id"]: r for r in dec}
    added = {}
    for row in patch_rows(crate):
        got = differ(crate, patched(crate, row), present, fresh)
        added[row] = sorted(got)
        print(f"{row}: {len(got)} new cases change under its patch")
    if notes:
        prog = {}
        for c in present:
            for r in rows(os.path.join(fresh, c + ".jsonl")): prog[f"{c}:{r['id']}"] = r["input"]
        hits = []
        for line in open(notes, encoding="utf-8"):
            m = re.match(r"\s*(\w+) (\S+): ours (.*) recorded (.*)$", line.rstrip("\n"))
            if not m: continue
            key = f"{m.group(1)}:{m.group(2)}"
            try: ours, rec = json.loads(m.group(3)), json.loads(m.group(4))
            except ValueError: continue
            if m.group(1) == "rangeset" and ours != rec and same_but_left_out(strip_bounds(ours), strip_bounds(rec)) and non_ascii_change(prog.get(key)):
                hits.append(key)
        added["state.cm6.188.d2"] = sorted(set(added.get("state.cm6.188.d2", [])) | set(hits))
        print(f"state.cm6.188.d2: {len(hits)} new cases meet its sentence for G5")
        by_run(crate, fresh, notes, dec, added)
        unpatched(crate, fresh, notes, dec, added, present)
    with open(os.path.join(fresh, "decisions.jsonl"), "w", encoding="utf-8") as f:
        for r in dec:
            if added.get(r["id"]): r = dict(r, fixtures=list(r.get("fixtures") or []) + added[r["id"]])
            f.write(json.dumps(r, ensure_ascii=False) + "\n")
    json.dump(added, open(os.path.join(fresh, "attributed.json"), "w"), indent=1)
    print(f"written {os.path.relpath(os.path.join(fresh, 'decisions.jsonl'), ROOT)}: {sum(len(v) for v in added.values())} new cases on {sum(1 for v in added.values() if v)} rows")


def unpatched(crate, fresh, notes, dec, added, present):
    """Each mismatch of the notes that nothing attributed, with the deviation rows of its case's item that have no
    patch (Q179): such a row is written as a patch, checked (`check`, `against`) and attributed by a run before the
    case is raised as a question; a case none of whose item's rows lacks a patch is printed with none."""
    taken = {k for v in added.values() for k in v}
    item = {}
    for c in present:
        for r in rows(os.path.join(fresh, c + ".jsonl")): item[f"{c}:{r['id']}"] = r.get("item_id")
    have = set(patch_rows(crate))
    for line in open(notes, encoding="utf-8"):
        m = re.match(r"\s*(\w+) (\S+): ours ", line)
        key = m and f"{m.group(1)}:{m.group(2)}"
        if not key or key in taken: continue
        free = [r["id"] for r in dec if r.get("item_id") == item.get(key)
                and r.get("class", "").startswith("deviation") and r["id"] not in have]
        print(f"not attributed: {key} (item {item.get(key)}): deviation rows of its item without a patch: {', '.join(free) or 'none'}")


def main():
    a = sys.argv[1:]
    if len(a) < 2: print(__doc__); return 2
    crate, cmd = a[0], a[1]
    if cmd == "check":
        f = check(crate, a[2:])
        print("\nchecks passed" if not f else f"\n{len(f)} check(s) failed: {f}"); return 1 if f else 0
    if cmd == "against":
        f = against(crate, a[2:])
        print("\nchecks passed" if not f else f"\n{len(f)} check(s) failed: {f}"); return 1 if f else 0
    if cmd == "run" and len(a) >= 4:
        return run_script(crate, a[2], a[3], a[4:])
    if cmd == "attribute":
        attribute(crate, os.path.abspath(a[a.index("--fresh") + 1]), a[a.index("--notes") + 1] if "--notes" in a else None); return 0
    print(__doc__); return 2


if __name__ == "__main__":
    sys.exit(main())
