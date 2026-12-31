#!/usr/bin/env python3
"""cm6 with a decision row's rule written in: which fixtures a row of raw/decisions.jsonl covers, found by a run
(docs/decisions/ferrum-state.md, "Q133"; the crate's plan.md "Conformance", step 1, G5).

    python3 tools/oracle_patch.py <crate> check [<row id> ...]
    python3 tools/oracle_patch.py <crate> attribute --fresh <dir> [--notes <file>]
    python3 tools/oracle_patch.py <crate> against [<row id> ...]
    python3 tools/oracle_patch.py <crate> run <row id> [--plain] <script.ts> [<arg> ...]
    python3 tools/oracle_patch.py <crate> improve <improvement row id> [--patch <file> --out <file>]
    python3 tools/oracle_patch.py <crate> scripts <improvement row id> [--patch <file>] [--tests-rev <rev>]
    python3 tools/oracle_patch.py <crate> throws <improvement row id> ...
    python3 tools/oracle_patch.py <crate> differ --patch <file>[,<file> ...] [<chunk> ...] [--write <dir> [--out <file> [--except <chunk>:<id>,...]]]
    python3 tools/oracle_patch.py <crate> join <patched.out> <plain.out>
    python3 tools/oracle_patch.py <crate> clauses <join.tsv> <clauses file>

A row's patch is docs/parity/<crate>/oracle/patches/<row id>.patch, a unified diff of the harness's copy of cm6
(paths `cm6/<package>/src/<file>.ts`; also `oracle/cm6/<chunk>/<file>.ts`, the crate's model of cm6's arithmetic
patched with cm6 by the same reference, which every replay of the copy then reads: `patched`). The tool copies the harness's cm6 under .scratch/patches/<crate>/<row id>/,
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
"2026-11-27 · M41"). The row is a decision row (patch oracle/patches/<row id>.patch) or an improvement row of
raw/improvements.jsonl (patch oracle/improvements/<row id>/patch); with --plain the same script runs on the
harness's cm6 unpatched, for the side of a comparison (M69: a `cm6 deviation:` line states what differs from such
runs); `run <name> --patch <file> <script.ts>` runs it under a patch of no row (`ferrum-view`'s reference of cm6 as
Ferrum is). A script that opens a page passes REPLAY_HARNESS to `openBrowser`, or its page runs the harness's cm6.

`improve`: the reference of an improvement row of raw/improvements.jsonl (docs/workflow/README.md §1): cm6 with
oracle/improvements/<row id>/patch written in, every committed fixture replayed and cm6's own tests run plain and
under the patch; it writes fixtures/improved/<row id>.jsonl, and fails when a changed fixture or test names no behavior
of the row (`improve` below). A trial patch (--patch) writes to --out, never to fixtures/improved/.

`scripts` (also run at the end of `improve`): the committed tests the row's reference changes (Q206). Every script of
written/ is run as its header runs it for `<name>.out` (plain, under a decision row's patch, or under an improvement
row's) and again with the row's patch added; per script it prints each label whose line changes, the first label the
patched run does not reach, and the tests of crates/<crate>/tests/ that cite each (`<name>.out "<label>"` in a
comment; --tests-rev reads them at a commit), and apart the tests citing a label after the first not reached. A
row's own script has its committed `.out` compared with the patched run. A script it cannot run is printed as such.

`attribute`: the new cases of <dir> (tools/oracle_fresh.py) replayed under each patch; those that change go on the
row's list in a copy of raw/decisions.jsonl written to <dir>/decisions.jsonl, which the fresh replay reads in place
of the committed file (--notes: the replayer's notes of a first fresh replay, the lines
`<chunk> <id>: ours <json> recorded <json>` the replay test prints).
With --notes it prints each mismatch of the notes that nothing took, with the deviation rows of its case's item
(`item_id`) that have no patch (Q179). Patches are written for the rows G5 meets: such a row is written as a patch,
passes `check` and `against`, and attribute runs again, before the case is raised as a question.

`differ`: the committed fixtures of the chunks named (every chunk when none is) whose output is not their recorded
one under a patch that belongs to no row (a trial, or a list a decision asks of a run such as Q182's "what has no
counterpart"), one `<chunk>:<id>` per line; --write <dir> keeps the outputs cm6 gives under the patch (REPLAY_WRITE),
which are those fixtures' reference. Several patches, none writing a file of another, are applied as one.
--out <file> (with --write): the changed fixtures alone, each with its `chunk`, replace the lines of the chunks named
in that file, less those of --except (compared with their recorded output all the same: docs/parity/ferrum-view/design.md
§4.7). The copy is .scratch/patches/<crate>/differ-<patch name>/.

`join` and `clauses` (M95): what a `cm6 deviation:` line of an improvement may say, checked against runs. A script
run with `run` and `run --plain` prints one JSON line per case, `{"n": <name>, "obs": [[<label>, <outcome>], ...]}`,
the case's name its dimensions as `key=value` tokens (a bare token is the dimension `_0`, `_1`, ... by its place
among the bare ones), each observation a label and what was observed, in the order made. `join` pairs the two
outputs' observations by label, the n-th of a label on one side with the n-th on the other, and prints one tab-separated line per observation: class
(`same`, `differ`, `patched-only`, `plain-only`: made by one side only, the other having stopped or gone another way), in the plain output's order, the patched-only ones last,
name, label, patched outcome, plain outcome (`-` for none); its first line counts the classes by label. `clauses`
reads such a join (or one of the same five columns made another way) and a file of the line's clauses, one per
line, `<id> <classes> <expression>` (`#` starts a comment): the expression is Python over the case's dimensions
(a dimension a case lacks is ''), `obs` (the label) and `match(<regex>, <string>)`; a name that no case has as a
dimension is an error, so that a misspelled one cannot read as ''. An expression may end with ` => <claim>`, a
second expression that may also read `patched` and `plain` (the two outcomes as the join writes them). A clause
holds when every observation its expression selects has one of its comma-separated classes, at least one has the
first, and its claim, if any, is true of every one. Every `differ` line
must be selected by a clause whose first class is `differ`: the line names every kind of observation that differs.
It prints per clause its counts by class and the first observation of each class, and fails on a clause that does
not hold and on each `differ` line no clause names.
"""
import ast, fcntl, glob, json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def rows(path):
    with open(path, encoding="utf-8") as f: return [json.loads(l) for l in f.read().split("\n") if l.strip()]


def patch_targets(patch):
    """The files a unified diff writes (its `+++` lines, the path up to a tab), as `patch -p0` reads them."""
    with open(patch, encoding="utf-8") as f:
        return [l[4:].split("\t")[0].strip() for l in f.read().split("\n") if l.startswith("+++ ")]


_held = {}
def hold(d, wait=False):
    """This process alone works in the directory `d` until it ends or lets go of it (`release`): a lock on `<d>.lock`.
    A second process that would rebuild `d` under the first stops with a message, or waits with `wait` (a rebuild for a
    `spec_mutants.py --rescope` emptied the copy a run of the same chunk was reading, 2026-12-30)."""
    if d in _held: return
    os.makedirs(os.path.dirname(d), exist_ok=True)
    f = open(d + ".lock", "w")
    try: fcntl.flock(f, fcntl.LOCK_EX | (0 if wait else fcntl.LOCK_NB))
    except BlockingIOError: sys.exit(f"{os.path.relpath(d, ROOT)} is in use by another run, which this one would empty: run it again when that one ends")
    _held[d] = f


def release(d):
    _held.pop(d).close()


def patched(crate, row, patch=None, name=None, wait=False):
    """A copy of the harness under .scratch/patches/<crate>/<name or row>/ with `patch` applied (default: the decision
    row's oracle/patches/<row>.patch; an empty file applies nothing). The patch writes `cm6/<package>/src/...` or a
    dependency's files that run, `node_modules/<package>/...` (`@marijn/find-cluster-break`: `dist/index.cjs` under tsx
    and `src/index.js` in a browser bundle, every file its `exports` names: the tools/README.md row of setup_harness.py): node_modules is a directory of links to the harness's packages, and a
    package the patch writes is copied first, so that no patch ever writes through a link into the harness itself.
    The package's test files are copied to cm6/<package>/test/, where tools/cm6/run_tests.ts runs them. A patch may
    also write the crate's oracle, `oracle/cm6/<chunk>/<file>` (a model of cm6's arithmetic the oracle holds, patched
    with cm6 by the same reference: docs/workflow/README.md §1, Q209): docs/parity/<crate>/oracle/cm6/ is then copied
    to <copy>/oracle/cm6/ and patched there, and every replay run with this tsconfig reads its interpreters from that
    copy (`replay_env`, tools/cm6/replay.ts REPLAY_ORACLE), never the committed files."""
    pkg = crate.replace("ferrum-", "")
    harness = os.path.join(ROOT, ".harness", pkg)
    d = os.path.join(ROOT, ".scratch", "patches", crate, name or row)
    hold(d, wait)
    if os.path.lexists(d):  # a copy of the read-only mirror's tests is read-only too: rmtree alone fails in it
        for top, dirs, _ in os.walk(d):
            for x in dirs:
                if not os.path.islink(os.path.join(top, x)): os.chmod(os.path.join(top, x), 0o755)
        os.chmod(d, 0o755); shutil.rmtree(d)
    os.makedirs(d)
    shutil.copytree(os.path.join(harness, "cm6"), os.path.join(d, "cm6"))
    shutil.copytree(os.path.join(ROOT, "mirrors", "cm6", pkg, "test"), os.path.join(d, "cm6", pkg, "test"), copy_function=shutil.copyfile)
    for top, dirs, _ in os.walk(os.path.join(d, "cm6", pkg, "test")): os.chmod(top, 0o755)
    patch = patch or os.path.join(ROOT, "docs", "parity", crate, "oracle", "patches", row + ".patch")
    targets = patch_targets(patch)
    bad = [t for t in targets if not (t.startswith(f"cm6/{pkg}/src/") or t.startswith("node_modules/") or t.startswith("oracle/cm6/")) or ".." in t.split("/")]
    if bad: sys.exit(f"{row}: the patch writes outside cm6/{pkg}/src/, node_modules/ and oracle/cm6/: {bad}")
    if any(t.startswith("oracle/cm6/") for t in targets):
        shutil.copytree(os.path.join(ROOT, "docs", "parity", crate, "oracle", "cm6"), os.path.join(d, "oracle", "cm6"))
    hm, nm = os.path.join(harness, "node_modules"), os.path.join(d, "node_modules")
    os.makedirs(nm)
    for e in os.listdir(hm):
        if e.startswith("@") and os.path.isdir(os.path.join(hm, e)):
            os.makedirs(os.path.join(nm, e))
            for s in os.listdir(os.path.join(hm, e)): os.symlink(os.path.join(hm, e, s), os.path.join(nm, e, s))
        else: os.symlink(os.path.join(hm, e), os.path.join(nm, e))
    for t in targets:
        if not t.startswith("node_modules/"): continue
        parts = t.split("/")
        p = "/".join(parts[1:3] if parts[1].startswith("@") else parts[1:2])
        if os.path.islink(os.path.join(nm, p)):
            os.remove(os.path.join(nm, p)); shutil.copytree(os.path.join(hm, p), os.path.join(nm, p), symlinks=True)
    if targets:
        r = subprocess.run(["patch", "-p0", "-s", "-i", os.path.abspath(patch)], cwd=d, capture_output=True, text=True)
        if r.returncode: sys.exit(f"{row}: the patch does not apply: {r.stdout}{r.stderr}")
    oracle_imports(crate, pkg, d)
    ts = json.load(open(os.path.join(harness, "tsconfig.json")))
    # the harness's paths are absolute, written where setup_harness ran: match them by real path, so that a harness
    # reached through a link (a worktree's .harness) is rewritten too; the package's own path must be, or the copy
    # would run plain cm6 and say nothing (run4.sh's trace of change:F6090 in a worktree, 2026-12-13)
    src = os.path.realpath(os.path.join(harness, "cm6"))
    for k, v in ts["compilerOptions"]["paths"].items():
        ts["compilerOptions"]["paths"][k] = [os.path.join(d, "cm6", os.path.relpath(os.path.realpath(p), src))
                                             if os.path.realpath(p).startswith(src + os.sep) else p for p in v]
    own = ts["compilerOptions"]["paths"].get(f"@codemirror/{pkg}", [])
    if not own or not all(p.startswith(os.path.join(d, "cm6") + os.sep) for p in own):
        sys.exit(f"{row}: the copy's tsconfig does not point @codemirror/{pkg} at the patched copy: {own}")
    json.dump(ts, open(os.path.join(d, "tsconfig.json"), "w"), indent=1)
    return os.path.join(d, "tsconfig.json")


def oracle_imports(crate, pkg, d):
    """In a copy `d` that holds oracle/cm6/, each relative import that leaves the oracle is written again for the copy's
    depth: a module of the harness becomes the copy's own (so that the interpreter and the package share one instance,
    patched), any other file its absolute path. The committed text counts its `../` from docs/parity/<crate>/oracle/cm6/
    and names nothing from the copy (`render`'s imports of cm6's internals, 2026-12-30). A line keeps its number."""
    top, src = os.path.join(d, "oracle", "cm6"), os.path.join(ROOT, "docs", "parity", crate, "oracle", "cm6")
    harness = os.path.join(ROOT, ".harness", pkg) + os.sep
    for here, _, files in os.walk(top):
        for f in files:
            if not f.endswith((".ts", ".mts")): continue
            path = os.path.join(here, f)
            def to(m):
                q = os.path.normpath(os.path.join(src, os.path.relpath(here, top), m.group(2)))
                if q.startswith(src + os.sep): return m.group(0)
                return m.group(1) + (os.path.relpath(os.path.join(d, q[len(harness):]), here) if q.startswith(harness) else q) + m.group(3)
            with open(path, encoding="utf-8", newline="") as h: text = h.read()
            new = re.sub(r"""((?:\bfrom|\bimport)\s*\(?\s*["'])(\.\.?/[^"'\n]*)(["'])""", to, text)
            if new != text:
                with open(path, "w", encoding="utf-8", newline="") as h: h.write(new)


def replay_env(tsconfig, env=None):
    """The environment of a tools/cm6/replay.ts run under `tsconfig`: REPLAY_ORACLE names the copy's oracle/cm6/ when
    the patch wrote one (`patched`), so that the interpreters are the patched ones; REPLAY_HARNESS names the copy, which
    a browser chunk's page bundles (tools/cm6/browser.ts `harness`, `deep`) in place of the harness."""
    env = dict(os.environ if env is None else env)
    env["REPLAY_HARNESS"] = os.path.dirname(os.path.abspath(tsconfig))
    o = os.path.join(os.path.dirname(os.path.abspath(tsconfig)), "oracle", "cm6")
    if os.path.isdir(o): env["REPLAY_ORACLE"] = o
    else: env.pop("REPLAY_ORACLE", None)
    return env


def differ(crate, tsconfig, chunks, fixtures_dir=None, write_dir=None):
    env = replay_env(tsconfig)
    if fixtures_dir: env["REPLAY_FIXTURES"] = fixtures_dir
    if write_dir:
        os.makedirs(write_dir, exist_ok=True)
        env["REPLAY_WRITE"] = write_dir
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


def cm6_tests(crate, tsconfig):
    """cm6's own tests of the package, run under the cm6 `tsconfig` maps (tools/cm6/run_tests.ts): {"<file>:<line>":
    [result, ...]}, one result per it() call at that line ("pass" or "fail: <message>")."""
    pkg = crate.replace("ferrum-", "")
    r = subprocess.run(["npx", "--yes", "tsx", "--tsconfig", tsconfig, "tools/cm6/run_tests.ts",
                        os.path.join(os.path.dirname(tsconfig), "cm6", pkg, "test")], cwd=ROOT, capture_output=True, text=True, timeout=3600)
    if r.returncode: sys.exit(f"cm6's tests did not run: {r.stderr[-800:]}")
    out = {}
    for line in r.stdout.split("\n"):
        if not line.startswith("{"): continue
        j = json.loads(line)
        out.setdefault(f"{j['file']}:{j['line']}", []).append("pass" if j["result"] == "pass" else f"fail: {j.get('message', '')}")
    return out


def improve(crate, row, patch=None, out=None):
    """An improvement row's reference (docs/workflow/README.md §1 "The reference of an adopted improvement"; the
    crate's plan.md "Improvement delta" step 0 item 1). Under the row's patch (oracle/improvements/<row>/patch, or
    --patch for a trial): every committed fixture replayed, and each one whose output changes written with its new
    output to fixtures/improved/<row>.jsonl (or --out) as {chunk, id, item_id, behaviors, output}; every cm6 test of
    raw/tests.jsonl run plain and patched, and each whose results differ listed. Fails when a changed fixture or test
    names no behavior of the row's `behaviors`, when a test fails on plain cm6, or when a test row has no it() call at
    its line. Also prints, as a fact, the changed fixtures a row of raw/decisions.jsonl lists."""
    base = os.path.join(ROOT, "docs", "parity", crate)
    imp = {r["id"]: r for r in rows(os.path.join(base, "raw", "improvements.jsonl"))}
    if row not in imp: sys.exit(f"{row}: no such row in raw/improvements.jsonl")
    want = set(imp[row].get("behaviors") or [])
    own = os.path.join(base, "oracle", "improvements", row, "patch")
    patch = patch or own
    if not os.path.exists(patch): sys.exit(f"{row}: no patch at {os.path.relpath(patch, ROOT)}")
    out = out or (os.path.join(base, "fixtures", "improved", row + ".jsonl") if os.path.abspath(patch) == own else None)
    if not out: sys.exit(f"{row}: a trial patch (--patch) writes its fixtures where --out says, never to fixtures/improved/")
    order = json.load(open(os.path.join(base, "oracle", "cm6", "order.json")))
    chunks = list(order["chunks"])
    ts = patched(crate, row, patch, name=row + ".improve")
    outs = os.path.join(os.path.dirname(ts), "outputs"); os.makedirs(outs)
    changed = differ(crate, ts, chunks, write_dir=outs)
    failures, written = [], []
    for c in chunks:
        for fx in rows(os.path.join(outs, c + ".jsonl")):
            if f"{c}:{fx['id']}" not in changed: continue
            written.append({"chunk": c, "id": fx["id"], "item_id": fx.get("item_id"), "behaviors": fx.get("behaviors") or [], "output": fx["output"]})
    if len(written) != len(changed): failures.append(f"{len(changed)} fixtures differ, {len(written)} were written")
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        for w in written: f.write(json.dumps(w, ensure_ascii=False, separators=(",", ":")) + "\n")
    outside = [w for w in written if not want & set(w["behaviors"])]
    by_beh = {}
    for w in written:
        for b in w["behaviors"]:
            if b in want: by_beh[b] = by_beh.get(b, 0) + 1
    print(f"fixtures: {len(written)} of the committed fixtures change under the patch, written to {os.path.relpath(os.path.abspath(out), ROOT)}")
    print(f"  per behavior of the row: {json.dumps(dict(sorted(by_beh.items())))}")
    print(f"  per chunk: {json.dumps({c: sum(1 for w in written if w['chunk'] == c) for c in chunks if any(w['chunk'] == c for w in written)})}")
    for w in outside: print(f"  FAIL {w['chunk']}:{w['id']} names no behavior of the row: {w['behaviors']}")
    if outside: failures.append(f"{len(outside)} changed fixtures name no behavior of the row")
    dec_listed = {}
    for r in rows(os.path.join(base, "raw", "decisions.jsonl")):
        for x in r.get("fixtures") or []: dec_listed.setdefault(x, []).append(r["id"])
    on_rows = {}
    for w in written:
        for d_ in dec_listed.get(f"{w['chunk']}:{w['id']}", []): on_rows[d_] = on_rows.get(d_, 0) + 1
    print(f"  listed by a row of raw/decisions.jsonl: {json.dumps(dict(sorted(on_rows.items()))) if on_rows else 'none'}")
    plain = cm6_tests(crate, patched(crate, row, os.devnull, name=row + ".plain"))
    under = cm6_tests(crate, ts)
    tests = rows(os.path.join(base, "raw", "tests.jsonl"))
    moved = []
    for t in tests:
        k = f"{os.path.basename(t['file'])}:{t['line']}"
        if k not in plain: failures.append(f"{t['id']}: no it() call at {t['file']}:{t['line']}"); continue
        bad = [x for x in plain[k] if x != "pass"]
        if bad: failures.append(f"{t['id']}: fails on plain cm6: {bad[0]}")
        if under.get(k) != plain[k]: moved.append((t, under.get(k)))
    print(f"cm6 tests: {len(tests)} rows, {sum(len(v) for v in plain.values())} it() calls run; {len(moved)} change under the patch")
    for t, res in moved:
        named = bool(want & set(t.get("behaviors") or []))
        print(f"  {'' if named else 'FAIL '}{t['id']} {t['name']!r} ({t['file']}:{t['line']}): {res}")
        if not named: failures.append(f"{t['id']} changes and names no behavior of the row: {t.get('behaviors')}")
    scripts(crate, row, patch)
    if os.path.abspath(out) == os.path.abspath(os.path.join(base, "fixtures", "improved", row + ".jsonl")): throws(crate, [row])
    return failures


def throws(crate, ids):
    """M79: the throws an improvement's reference adds, removes or changes, from committed data alone (the fixtures'
    recorded outputs and fixtures/improved/<row>.jsonl): each `error` object of an improved output, at each place in the
    output, whose {name, message} differs from the plain output's at that place, or that the plain output lacks, and
    each plain one the improved output lacks. The replayer maps a panic's message to cm6's error (its class, a message
    left out as an engine error, rule 10's positions), so each line printed is a mapping the replayer's card handles
    before the tests: no code commit can change it. Returns the lines."""
    base = os.path.join(ROOT, "docs", "parity", crate, "fixtures")
    plain = {}
    for f in glob.glob(os.path.join(base, "*.jsonl")):
        for r in rows(f):
            if "output" in r: plain[(r.get("chunk") or os.path.basename(f)[:-6], r["id"])] = r["output"]
    def errs(x, at, out):
        if isinstance(x, dict):
            for k, v in x.items():
                if k == "error" and isinstance(v, dict) and "name" in v: out[at + "/error"] = (v.get("name"), v.get("message"))
                else: errs(v, f"{at}/{k}", out)
        elif isinstance(x, list):
            for i, v in enumerate(x): errs(v, f"{at}[{i}]", out)
        return out
    lines = []
    for row in ids:
        path = os.path.join(base, "improved", row + ".jsonl")
        if not os.path.exists(path): sys.exit(f"{row}: no {os.path.relpath(path, ROOT)}")
        n = 0
        for w in rows(path):
            was, now = errs(plain.get((w["chunk"], w["id"])), "", {}), errs(w["output"], "", {})
            for at in sorted(set(was) | set(now)):
                if was.get(at) == now.get(at): continue
                show = lambda e: f"{e[0]}({json.dumps(e[1], ensure_ascii=False)})" if e else "none"
                lines.append(f"{row} {w['chunk']}:{w['id']} {at or '/'}: plain {show(was.get(at))} -> patched {show(now.get(at))}"); n += 1
        print(f"{row}: {n} throws added, removed or changed")
    for l in lines: print("  " + l)
    return lines


SCRIPT_TIMEOUT = 3600


def script_base(crate, path):
    """What a committed script's `.out` is run under, from its header's command for `<name>.out` (Q206): the decision
    row whose patch `oracle_patch.py <crate> run <row>` names, or the improvement row whose patched copy
    (`.scratch/patches/<crate>/<row>.improve/`) or `run <row>` without --plain names; none for the harness's plain copy.
    Also whether it runs with node's large stack (`--stack-size` in the header)."""
    name = os.path.basename(path)[:-3]
    head = [l for l in open(path, encoding="utf-8").read().split("\n") if l.startswith("//")]
    joined = "\n".join(head)
    stack = "--stack-size" in joined
    # the command whose redirect writes <name>.out (a line continued with a backslash is one command)
    cmds = re.sub(r"\\\n//\s*", " ", joined).split("\n")
    cmd = next((c for c in cmds if re.search(rf"> \S*/{re.escape(name)}\.out\b", c)), None)
    if cmd is None: return None, stack, f"no command in its header writes {name}.out"
    m = re.search(rf"oracle_patch\.py {re.escape(crate)} run (\S+) (?!--plain)", cmd)
    if m: return m.group(1), stack, None
    m = re.search(rf"patches/{re.escape(crate)}/(\S+?)\.improve/", cmd)
    if m: return m.group(1), stack, None
    if ".harness/" in cmd: return None, stack, None
    return None, stack, f"its command for {name}.out names no copy this tool knows: {cmd.strip()[:200]}"


def row_patch(crate, row):
    base = os.path.join(ROOT, "docs", "parity", crate)
    imp = os.path.join(base, "oracle", "improvements", row, "patch")
    return imp if os.path.exists(imp) else os.path.join(base, "oracle", "patches", row + ".patch")


def script_lines(text):
    """The lines of a script's output as (key, value): `<label> => <json>` gives its label; a line without ` => ` is
    keyed by its number. A label printed twice keeps both, in order."""
    out, seen = [], {}
    for i, line in enumerate(text.split("\n")):
        if not line.strip(): continue
        k, v = line.split(" => ", 1) if " => " in line else (f"line {i + 1}", line)
        seen[k] = seen.get(k, 0) + 1
        out.append(((k, seen[k]), v))
    return out


def run_ts(tsconfig, script, stack):
    if stack:
        loader = os.path.join(subprocess.run(["npm", "root", "-g"], capture_output=True, text=True).stdout.strip(), "tsx", "dist", "loader.mjs")
        cmd = ["bash", "-c", 'ulimit -s unlimited; TSX_TSCONFIG_PATH="$0" exec node --stack-size=900000 --import "$1" "$2"', tsconfig, loader, script]
    else:
        cmd = ["npx", "--yes", "tsx", "--tsconfig", tsconfig, script]
    try:
        r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=SCRIPT_TIMEOUT)
        return r.returncode, r.stdout, r.stderr
    except subprocess.TimeoutExpired as e:
        return "timeout", (e.stdout or b"").decode() if isinstance(e.stdout, bytes) else (e.stdout or ""), ""


def citations(crate, rev=None):
    """{(script output name, label): [(test file, line, fn)]}: every label a comment of crates/<crate>/tests/*.rs (at
    `rev` if given) cites, with the function it sits in, or the next one when it sits between functions. Two forms,
    each read over a block of consecutive `//` lines joined, so that a label wrapped across lines is whole:
    `<name>.out "<label>"[, "<label>"]...`, and `written/<name>.ts`, label(s) followed by quoted strings up to the next
    `written/` or `.out` citation (RB, 2026-12-13: written_state.rs:261, :285 cite values.ts this way). A label holding
    "…" stands for any text there (`"fromJSON noFrom …"`, `"… update"`); `cited` matches it so, and a quoted string that
    matches no label of the script (a value such as `{"ok":7}`) cites nothing."""
    d = f"crates/{crate}/tests"
    if rev:
        names = subprocess.run(["git", "ls-tree", "--name-only", f"{rev}:{d}"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split()
        files = {n: subprocess.run(["git", "show", f"{rev}:{d}/{n}"], cwd=ROOT, capture_output=True, text=True, check=True).stdout for n in names if n.endswith(".rs")}
    else:
        files = {n: open(os.path.join(ROOT, d, n), encoding="utf-8").read() for n in os.listdir(os.path.join(ROOT, d)) if n.endswith(".rs")}
    out = {}
    unq = lambda lab: lab.replace('\\"', '"').replace("\\\\", "\\")
    for n, text in sorted(files.items()):
        lines = text.split("\n")
        fns = [(i, m.group(1)) for i, l in enumerate(lines) for m in [re.match(r"(?:pub(?:\(crate\))? )?fn (\w+)", l)] if m]
        ends = [i for i, l in enumerate(lines) if l == "}"]
        def fn_of(i):
            inside = [f for f in fns if f[0] <= i and not any(f[0] < e < i for e in ends)]
            after = [f for f in fns if f[0] > i]
            return inside[-1][1] if inside else (after[0][1] if after else "?")
        # blocks of consecutive comment lines: (first line index, joined text, [(offset in text, line index)])
        blocks, cur = [], None
        for i, l in enumerate(lines):
            c = l.find("//")
            if c < 0: cur = None; continue
            body = l[c:].lstrip("/").strip()
            if cur is None or l[:c].strip(): cur = [i, "", []]; blocks.append(cur)
            cur[2].append((len(cur[1]), i)); cur[1] += body + " "
        for start, t, offs in blocks:
            line_at = lambda o: max(i for off, i in offs if off <= o)
            for m in re.finditer(r"([\w-]+\.out) ((?:\"(?:[^\"\\]|\\.)*\"(?:, )?)+)", t):
                for lab in re.findall(r'"((?:[^"\\]|\\.)*)"', m.group(2)):
                    out.setdefault((m.group(1), unq(lab)), []).append((f"{d}/{n}", line_at(m.start()) + 1, fn_of(line_at(m.start()))))
            for m in re.finditer(r"written/([\w-]+)\.ts`?,? labels? ", t):
                stop = re.search(r"written/|[\w-]+\.out \"", t[m.end():])
                seg = t[m.end():m.end() + stop.start()] if stop else t[m.end():]
                for q in re.finditer(r'"((?:[^"\\]|\\.)*)"', seg):
                    o = m.end() + q.start()
                    out.setdefault((m.group(1) + ".out", unq(q.group(1))), []).append((f"{d}/{n}", line_at(o) + 1, fn_of(line_at(o))))
    return out


def cited(cites, name, label):
    """The tests citing `label` of `name` (a script's output name): exact citations, and those whose label holds "…",
    which stands for any text."""
    got = list(cites.get((name, label), []))
    for (nm, lab), who in cites.items():
        if nm == name and "…" in lab and lab != label:
            rx = ".*".join(re.escape(p.strip()) for p in lab.split("…"))
            if re.fullmatch(rx, label.strip()): got += who
    return got


def scripts(crate, row, patch=None, rev=None):
    """The committed tests a row's reference changes (Q206; the crate's plan.md "Improvement delta" step 3 item 1):
    every script of docs/parity/<crate>/written/ run as its header runs it for `<name>.out` and again with the row's
    patch added, each label whose line changes, the first label the patched run does not reach, and the tests that
    cite each (`<name>.out "<label>"` in a comment); the tests citing a label after the first not reached are listed
    apart. A script the tool cannot run under the patch is printed as such. A script whose header runs it under the row's
    own patch is the row's evidence: its committed `<name>.out` is compared with the patched run instead. Returns nothing: what it prints is the
    spec-auditor's to report."""
    base = os.path.join(ROOT, "docs", "parity", crate)
    patch = patch or os.path.join(base, "oracle", "improvements", row, "patch")
    if not os.path.exists(patch): sys.exit(f"{row}: no patch at {os.path.relpath(patch, ROOT)}")
    cites = citations(crate, rev)
    wdir = os.path.join(base, "written")
    copies = {}
    def copy(key, patches):
        if key not in copies:
            combined = os.path.join(ROOT, ".scratch", "patches", crate, f"{row}.scripts-{len(copies)}.patch")
            os.makedirs(os.path.dirname(combined), exist_ok=True)
            with open(combined, "w", encoding="utf-8") as f:
                for p in patches: f.write(open(p, encoding="utf-8").read().rstrip("\n") + "\n")
            try: copies[key] = patched(crate, row, combined, name=f"{row}.scripts-{len(copies)}")
            except SystemExit as e: copies[key] = e
        return copies[key]
    print(f"written scripts under {row}'s patch{' (tests read at ' + rev + ')' if rev else ''}:")
    for n in sorted(os.listdir(wdir)):
        if not n.endswith(".ts"): continue
        path = os.path.join(wdir, n); name = n[:-3]
        own, stack, err = script_base(crate, path)
        if err: print(f"  {n}: CANNOT RUN: {err}"); continue
        if own == row:  # the row's own script: its committed .out is the patched run
            ts_ = copy((patch,), [patch])
            if isinstance(ts_, SystemExit): print(f"  {n}: CANNOT RUN under the row's patch: {ts_}"); continue
            r_, o_, e_ = run_ts(ts_, os.path.relpath(path, ROOT), stack)
            com = open(os.path.join(wdir, name + ".out"), encoding="utf-8").read() if os.path.exists(os.path.join(wdir, name + ".out")) else None
            print(f"  {n}: the row's own script, " + ("its committed .out equal to the patched run" if r_ == 0 and com == o_ else
                  f"its committed .out DIFFERS from the patched run (exit {r_}): {[k[0] for (k, v), (k2, v2) in zip(script_lines(com or ''), script_lines(o_)) if v != v2][:10]}"))
            continue
        before_p = [row_patch(crate, own)] if own else []; after_p = before_p + [patch]
        before_ts, after_ts = copy(tuple(before_p), before_p), copy(tuple(after_p), after_p)
        if isinstance(after_ts, SystemExit) or isinstance(before_ts, SystemExit):
            print(f"  {n}: CANNOT RUN under {' + '.join(os.path.relpath(p, ROOT) for p in after_p)}: {after_ts if isinstance(after_ts, SystemExit) else before_ts}"); continue
        rb, ob, eb = run_ts(before_ts, os.path.relpath(path, ROOT), stack)
        ra, oa, ea = run_ts(after_ts, os.path.relpath(path, ROOT), stack)
        under = "plain" if not before_p else " + ".join(os.path.basename(os.path.dirname(p)) if p.endswith("/patch") else os.path.basename(p)[:-6] for p in before_p)
        if rb != 0: print(f"  {n}: CANNOT RUN: its base run ({under}) exits {rb}: {eb.strip()[-300:]}"); continue
        lb, la = script_lines(ob), dict(script_lines(oa))
        changed = [(k, v, la[k]) for k, v in lb if k in la and la[k] != v]
        missing = [k for k, _ in lb if k not in la]
        extra = [k for k in la if k not in dict(lb)]
        first = missing[0] if missing else None
        head = f"  {n} (base: {under}{', node stack' if stack else ''}): {len(lb)} lines, {len(changed)} change, "
        head += f"first not reached {first[0]!r}" if first else "every line reached"
        head += f" (exit {ra}: {ea.strip().splitlines()[-1][:200] if ea.strip() else ''})" if ra != 0 else ""
        print(head + (f", {len(extra)} new" if extra else ""))
        def who(k):
            return cited(cites, name + ".out", k[0])
        for k, v, w in changed:
            print(f"    changes {k[0]!r}: {v[:160]} -> {w[:160]}")
            for f, l, fn in who(k): print(f"      cited by {f}:{l} ({fn})")
        if first:
            print(f"    first not reached {first[0]!r}")
            for f, l, fn in who(first): print(f"      cited by {f}:{l} ({fn})")
            after = {}
            for k in missing[1:]:
                for f, l, fn in who(k): after.setdefault((f, fn), []).append(l)
            if after:
                print(f"    tests citing a label after it:")
                for (f, fn), ls in sorted(after.items()): print(f"      {f}:{','.join(map(str, sorted(set(ls))))} ({fn})")


def run_script(crate, row, script, args, plain=False, own=None):
    """`own`: a patch file in place of the row's (`run <name> --patch <file>`), `row` then only names the copy."""
    base = os.path.join(ROOT, "docs", "parity", crate)
    imp = os.path.join(base, "oracle", "improvements", row, "patch")
    dec = os.path.join(base, "oracle", "patches", row + ".patch")
    patch = own or (imp if os.path.exists(imp) else dec)
    if own and not os.path.exists(own): sys.exit(f"no patch at {own}")
    if not os.path.exists(patch): sys.exit(f"{row}: no patch at {os.path.relpath(imp, ROOT)} or {os.path.relpath(dec, ROOT)}")
    ts = patched(crate, row, os.devnull if plain else patch, name=row + (".run-plain" if plain else ".run"))
    # the page a script opens bundles REPLAY_HARNESS's cm6, not the tsconfig's (`replay_env`)
    return subprocess.run(["npx", "--yes", "tsx", "--tsconfig", ts, script, *args], cwd=ROOT, env=replay_env(ts)).returncode


def join(patched_out, plain_out):
    load = lambda f: [json.loads(l) for l in open(f, encoding="utf-8") if l.strip()]
    pat, pla = load(patched_out), load(plain_out)
    if [c["n"] for c in pat] != [c["n"] for c in pla]: sys.exit("join: the two outputs name different cases, or in another order")
    o = lambda x: json.dumps(x, separators=(",", ":"), ensure_ascii=False)
    rows, count = [], {}
    for p, q in zip(pat, pla):
        a, b = p["obs"], q["obs"]
        key = lambda obs: [(lab, sum(1 for l, _ in obs[:i] if l == lab)) for i, (lab, _) in enumerate(obs)]
        pa = dict(zip(key(a), (x for _, x in a)))
        out = []
        for (lab, i), y in zip(key(b), (x for _, x in b)):
            if (lab, i) in pa: x = pa.pop((lab, i)); out.append(("same" if x == y else "differ", lab, o(x), o(y)))
            else: out.append(("plain-only", lab, "-", o(y)))
        out += [("patched-only", lab, o(x), "-") for (lab, i), x in pa.items()]
        for c, lab, x, y in out:
            rows.append(f"{c}\t{p['n']}\t{lab}\t{x}\t{y}")
            count[(c, lab)] = count.get((c, lab), 0) + 1
    print(f"# {len(pla)} cases; observations by class and label: " + ", ".join(f"{c} {l}: {v}" for (c, l), v in sorted(count.items())))
    print("\n".join(rows))


def dims(name):
    d, bare = {}, 0
    for t in name.split():
        if "=" in t: k, v = t.split("=", 1); d[k] = v
        else: d[f"_{bare}"] = t; bare += 1
    return d


def clauses(join_tsv, clause_file):
    obs = []
    for line in open(join_tsv, encoding="utf-8"):
        if line.startswith("#") or not line.strip(): continue
        c, n, lab, x, y = line.rstrip("\n").split("\t")
        obs.append((c, n, lab, x, y, dims(n)))
    known = {k for o in obs for k in o[5]}
    cls = []
    for i, line in enumerate(open(clause_file, encoding="utf-8"), 1):
        t = line.split("#", 1)[0].strip()
        if not t: continue
        cid, classes, expr = t.split(None, 2)
        sel, _, claim = expr.partition(" => ")
        code = compile(sel, f"{clause_file}:{i}", "eval")
        must = claim and compile(claim, f"{clause_file}:{i}", "eval")
        names = {x.id for e in (sel, claim) if e for x in ast.walk(ast.parse(e, mode="eval")) if isinstance(x, ast.Name)}
        bad = sorted(names - known - {"obs", "match"} - ({"patched", "plain"} if must else set()))
        if bad: sys.exit(f"{clause_file}:{i} ({cid}): {', '.join(bad)} is no dimension of any case")
        cls.append((cid, classes.split(","), code, must, i))
    fails, named = [], set()
    for cid, want, code, must, i in cls:
        got, first, broke = {}, {}, []
        for j, (c, n, lab, x, y, d) in enumerate(obs):
            env = {k: d.get(k, "") for k in known}
            env.update(obs=lab, match=lambda r, s: re.search(r, s) is not None)
            if not eval(code, {"__builtins__": {}}, env): continue
            if must and not eval(must, {"__builtins__": {}}, dict(env, patched=x, plain=y)): broke.append((n, lab, x, y))
            got[c] = got.get(c, 0) + 1
            first.setdefault(c, (n, lab, x, y))
            if want[0] == "differ": named.add(j)
        ok = all(c in want for c in got) and got.get(want[0], 0) > 0 and not broke
        print(f"{'holds' if ok else 'FAILS'}  {cid} ({'|'.join(want)}): " + (", ".join(f"{c} {v}" for c, v in sorted(got.items())) or "selects nothing"))
        for c, (n, lab, x, y) in sorted(first.items()): print(f"         {c}: {n} | {lab} | {x} | {y}")
        if broke: print(f"         its claim fails on {len(broke)}, the first: {' | '.join(broke[0])}")
        if not ok: fails.append(cid)
    loose = [o for j, o in enumerate(obs) if o[0] == "differ" and j not in named]
    for c, n, lab, x, y, _ in loose[:20]: print(f"NAMED BY NO CLAUSE  {n} | {lab} | {x} | {y}")
    if loose: print(f"{len(loose)} differ line(s) named by no differ clause"); fails.append("unnamed differ lines")
    return fails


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
    if sys.argv[1:2] in (['-h'], ['--help']):  # the docstring is the usage (tools/README.md)
        print(__doc__)
        sys.exit(0)
    a = sys.argv[1:]
    if len(a) < 2: print(__doc__); return 2
    crate, cmd = a[0], a[1]
    if cmd == "check":
        f = check(crate, a[2:])
        print("\nchecks passed" if not f else f"\n{len(f)} check(s) failed: {f}"); return 1 if f else 0
    if cmd == "against":
        f = against(crate, a[2:])
        print("\nchecks passed" if not f else f"\n{len(f)} check(s) failed: {f}"); return 1 if f else 0
    if cmd == "improve" and len(a) >= 3:
        opt = lambda k: a[a.index(k) + 1] if k in a else None
        f = improve(crate, a[2], opt("--patch") and os.path.abspath(opt("--patch")), opt("--out") and os.path.abspath(opt("--out")))
        for x in f: print(f"FAIL  {x}")
        print("\nchecks passed" if not f else f"\n{len(f)} check(s) failed"); return 1 if f else 0
    if cmd == "run" and len(a) >= 6 and a[3] == "--patch":
        return run_script(crate, a[2], a[5], a[6:], own=os.path.abspath(a[4]))
    if cmd == "run" and len(a) >= 4:
        plain = a[3] == "--plain"
        if plain and len(a) < 5: print(__doc__); return 2
        return run_script(crate, a[2], a[4 if plain else 3], a[5 if plain else 4:], plain)
    if cmd == "scripts" and len(a) >= 3:
        opt = lambda k: a[a.index(k) + 1] if k in a else None
        scripts(crate, a[2], opt("--patch") and os.path.abspath(opt("--patch")), opt("--tests-rev")); return 0
    if cmd == "throws" and len(a) >= 3:
        throws(crate, a[2:]); return 0
    if cmd == "join" and len(a) == 4:
        join(a[2], a[3]); return 0
    if cmd == "clauses" and len(a) == 4:
        f = clauses(a[2], a[3])
        print("\nchecks passed" if not f else f"\n{len(f)} check(s) failed"); return 1 if f else 0
    if cmd == "differ" and "--patch" in a:
        opt = lambda k: a[a.index(k) + 1] if k in a else None
        parts = opt("--patch").split(",")
        patch = os.path.abspath(parts[0])
        if len(parts) > 1:  # several patches of different files, as one
            texts = [open(p, encoding="utf-8").read() for p in parts]
            targets = [t for p in parts for t in patch_targets(p)]
            twice = sorted({t for t in targets if targets.count(t) > 1})
            if twice: sys.exit(f"two of the patches write {twice}: they cannot be joined")
            patch = os.path.join(ROOT, ".scratch", "patches", crate, "-".join(os.path.splitext(os.path.basename(p))[0] for p in parts) + ".patch")
            os.makedirs(os.path.dirname(patch), exist_ok=True)
            with open(patch, "w", encoding="utf-8") as f: f.write("".join(texts))
        chunks = [x for i, x in enumerate(a[2:], 2) if not x.startswith("--") and a[i - 1] not in ("--patch", "--write", "--out", "--except")]
        order = json.load(open(os.path.join(ROOT, "docs", "parity", crate, "oracle", "cm6", "order.json")))
        bad = [c for c in chunks if c not in order["chunks"]]
        if bad: sys.exit(f"no such chunk of {crate}: {bad}")
        name = "differ-" + os.path.splitext(os.path.basename(patch))[0]
        got = differ(crate, patched(crate, name, patch=patch, name=name), chunks or list(order["chunks"]),
                     write_dir=opt("--write") and os.path.abspath(opt("--write")))
        print(f"{len(got)} committed fixtures change under {os.path.relpath(patch, ROOT)}:")
        for f in sorted(got): print(f)
        if opt("--out"):
            # the reference of the replays: the changed fixtures alone, `chunk` first; the other chunks' lines stay
            keep, out, wd = set((opt("--except") or "").split(",")), os.path.abspath(opt("--out")), os.path.abspath(opt("--write"))
            lost = sorted(k for k in keep - {""} if k not in got)
            if lost: sys.exit(f"--except names fixtures that do not change: {lost}")
            named = chunks or list(order["chunks"])
            old = [r for r in rows(out) if r["chunk"] not in named] if os.path.exists(out) else []
            for c in named:
                old += [{"chunk": c, **r} for r in rows(os.path.join(wd, c + ".jsonl")) if f"{c}:{r['id']}" in got - keep]
            old.sort(key=lambda r: list(order["chunks"]).index(r["chunk"]))
            with open(out, "w", encoding="utf-8") as f:
                for r in old: f.write(json.dumps(r, ensure_ascii=False, separators=(",", ":")) + "\n")
            print(f"written {os.path.relpath(out, ROOT)}: {len(old)} fixtures")
        return 0
    if cmd == "attribute":
        attribute(crate, os.path.abspath(a[a.index("--fresh") + 1]), a[a.index("--notes") + 1] if "--notes" in a else None); return 0
    print(__doc__); return 2


if __name__ == "__main__":
    sys.exit(main())
