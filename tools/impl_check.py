#!/usr/bin/env python3
"""The checks of the implementation stage of a crate, one subcommand per step of its plan.

    python3 tools/impl_check.py <crate> skeleton
    python3 tools/impl_check.py <crate> core
    python3 tools/impl_check.py <crate> checks <unit> [--chunk <chunk>]   (--chunk: one step of a unit checked in two)
    python3 tools/impl_check.py <crate> code <unit> --since <the unit's checks commit>
    python3 tools/impl_check.py <crate> handoff --since <unit>=<its checks commit>,...
    python3 tools/impl_check.py <crate> tree      (after the hand-off: the checks of `handoff` that read the tree,
                                                 mapping lines, ported cases, literals, `// covers:`, todo!(), allows,
                                                 and every behavior named by a check that runs, what the replay
                                                 compares read from fixtures/no-counterpart.jsonl, M52;
                                                 no file of the crate naming a .scratch/ path, which no clone
                                                 holds, M68; no test run and no replay. Every worker run that changes
                                                 crates/<crate>/ runs it before it reports, and the orchestrator
                                                 before each merge: M45)
    python3 tools/impl_check.py <crate> control [<seed> | all]   (the control run alone, on every unit's chunks;
                                                                 `all`, the default, alters every compared path)
    python3 tools/impl_check.py <crate> left-out-diff <before report.jsonl> <after report.jsonl>
                                    (what a change to the replayer stops or starts leaving out, docs/workflow/
                                    conformance.md G2: for a fixture in both reports, each `left_out` entry added
                                    or removed and each change of result; apart, a fixture whose result before was
                                    `mismatch` or `pending`, whose entries were not all reached; for a fixture in
                                    one report only, its entries grouped by reason, chunk and op, with a count and
                                    one fixture. Prints and fails nothing but an unreadable report)
    python3 tools/impl_check.py <crate> no-counterpart-row <improvement row id> [--base <rev>] [--floor <rev>] [--restore]
                                    (an improvement row's code commit's rewrite of fixtures/no-counterpart.jsonl, Q205)
    python3 tools/impl_check.py <crate> row-gate [<row>[,<row>]] [--later <row>,... --floor <rev>]
                                    (an improvement row's gates at its code commit with the later rows of its batch
                                    unmade, Q207: a row given, or --later, needs --floor; with no row, the base's
                                    failing tests and the rows they name, the block a card pastes, M71)
    python3 tools/impl_check.py <crate> shown <batch dir> <row>,<row>,...
                                    (the fixtures each row shows, from the replay of its rows adopted and their code not
                                    in, to conformance/delta/<batch dir>/shown.jsonl, which row-gate and handoff read: Q208)
    (--root <dir>: another tree than the repository, for trying the tool on a copy)

Run from the repository root with the harness built (tools/cm6/setup_harness.py). A worker runs the subcommand of its
step on its own output before it reports; the orchestrator runs it before a merge. Each prints its counts and ends
with "checks passed" or with the failures and exit status 1. What a check accepts without failing it prints with its
count. Every subcommand requires `cargo fmt --all -- --check` clean (rustfmt.toml at the root). `code` and
`handoff` require every behavior to be named by a check that runs (a fixture compared whole or in part, a ported
case, a `// covers:`), and accept, printing each: a behavior a row of class `form` names, and a behavior whose every
fixture is `none` for input the signatures exclude (a left-out entry of reason `type` in each, and no reason but
`type`, `flow` and `error`); `code` also lets pass a behavior with a fixture still `pending`. `tree` makes the same
check with what the replay compares read from fixtures/no-counterpart.jsonl, listing the accepted ones by count only.
`code` and `handoff` accept an ignored test that gives its reason (`#[ignore = "..."]`) and fail on one without, and
`handoff` runs every ignored test in a release
build, one at a time (M52). It prints, per row of raw/improvements.jsonl marked `adopted`, the fixtures the replay
compared with the row's improved output (the report's `improved`, with a result other than `none` and `pending`: a
fixture left out whole is listed, not counted), and fails when that count is not the number of lines of
fixtures/improved/<row>.jsonl, when that file is missing, or when a fixture names a row not adopted. `code` also runs the
checks of `checks` that do not ask for the skeleton (the ops registered for the chunks of the units done, the literals
of their ported cases), so it is the one check of a round on a unit's checks once its code exists; `checks` holds
only before the unit's code. `checks` requires,
before any code, every behavior whose every fixture a row of raw/decisions.jsonl lists to be named by a ported case or
a `// covers:`, or by a row of class `form`: none of its fixtures will be compared whole. A cm6 test file belongs
to the unit whose row of the "Units" table names it: the unit whose code its cases need last. `<unit>` is the name in the "Units" table of docs/parity/<crate>/plan.md (`text`, `change`, ...), from which
the tool reads each unit's cm6 files (its modules `src/<file>.rs`), chunks and cm6 test files.

What the tool expects to find (the plan fixes what each thing is; this fixes where it is and how it is spelled):

  crates/<crate>/tests/replay.rs, tests/replay/      the fixture replayer, one test target named `replay`
  tests/replay/lang.rs or tests/replay/lang/         the language of tools/cm6/program.ts; holds no `ferrum_state`.
                                                     A fixture file is read as the crate's plan says ("Reading a
                                                     fixture file"): keys in file order, never through serde_json::Value
  tests/replay/<chunk>.rs or tests/replay/<chunk>/   the ops of one chunk (the unit's part of the replayer)
  tests/cm6_<stem>.rs                                the ported cases of mirrors/cm6/<package>/test/test-<stem>.ts
  tests/written_<unit>.rs                            the written tests of a unit
  a ported case is `fn test_cm6_<stem>_<nn>_<slug>`: <stem> with `-` as `_`, <nn> the number of the row's id in
  raw/tests.jsonl, <slug> the it() name in lower case with every run of other characters than a-z0-9 as one `_`.

  The replayer, run as `cargo test -p <crate> --test replay`, reads these environment variables:
    FERRUM_REPLAY_FIXTURES=<dir>       the fixture files, instead of docs/parity/<crate>/fixtures
    FERRUM_REPLAY_CHUNKS=<a,b>         only these chunks (`lang`: the cases of tools/cm6/lang-cases.jsonl)
    FERRUM_REPLAY_CONTROL=<seed>       the control run: one compared path of each fixture, chosen from the seed
    FERRUM_REPLAY_CONTROL=all          the exhaustive control run: every compared path of each fixture, in turn
    FERRUM_REPLAY_TRACE=<chunk> or <chunk>:<id>   the trace of every fixture of the chunk, or of one
    FERRUM_REPLAY_WRITE_NO_COUNTERPART=1          write fixtures/no-counterpart.jsonl instead of comparing with it
  and writes, under target/replay/<crate>/ (rewritten in place by every run, so one replay of a crate at a time;
  `handoff` also keeps its full replay as full.jsonl with the stamp full.json, the only report a verdict reads, M63):
    report.jsonl    at every run, one line per fixture:
                      {"fixture": id, "chunk": chunk, "result": "equal" | "part" | "none" | "pending" | "mismatch",
                       "decisions": [row ids of raw/decisions.jsonl whose condition a call met],
                       "left_out": [{"reason", "op", "argument" or "part", "value"}],
                       "at": "<source file>:<line>" of the todo!() reached (pending only),
                       "improved": the id of the adopted row whose output it was compared with (only then)}
                    and one line per op registered: {"op": name, "chunk": chunk, or "lang" for an op of the language}
    control.jsonl   at a control run, one line per compared fixture: {"fixture", "chunk", "altered": path, "passes": bool};
                    at the exhaustive run, one line per compared fixture: {"fixture", "chunk", "paths": the number of
                    paths altered, one at a time, "passing": [each altered path with which the fixture still passes]}
    trace/<chunk>-<id>.jsonl   the lines tools/trace_diff.py reads

  Improved fixtures (docs/workflow/README.md §1; the crate's plan.md "Improvement delta" step 0 item 2): for each row
  of raw/improvements.jsonl whose `status` is `adopted`, docs/parity/<crate>/fixtures/improved/<row id>.jsonl (written
  by tools/oracle_patch.py `improve`, one line per fixture {"chunk", "id", "item_id", "behaviors", "output"}) gives the
  expected output of each fixture it names in place of the recorded one (the control run alters it, the trace's last
  line gives it as `recorded`); every other rule applies to that fixture as before. A file of a row that is not
  `adopted` is not read. With FERRUM_REPLAY_FIXTURES, <dir>/improvements.jsonl is read in place of the committed one
  when it exists (as <dir>/decisions.jsonl is), and <dir>/improved/ in place of fixtures/improved/ (absent: no fixture
  is improved). The run fails when a line names a fixture its chunk's file lacks, when two adopted rows name one
  fixture, and when a file under improved/ names no row of improvements.jsonl. An adopted row with no file under fixtures/improved/
  fails `handoff` (`improved_counts`), not the replay: with FERRUM_REPLAY_FIXTURES an absent file means nothing improved.

  In a test file, comments the tool reads (each directly before the `fn`, or inside it):
    // covers: <behavior id>[, <id> ...]       ids of raw/behaviors.jsonl; beside them or alone, the decision the test
                                                  checks: a row of raw/decisions.jsonl or raw/improvements.jsonl, or a
                                                  D<n> of .claude/rules/decisions.md (never counted as a behavior)
    // passes against the skeleton: <reason>      a test that does not fail while its unit is `todo!()`
    // literal <value>: <cause>                   inside a ported case: a number or a string (in double quotes) that
                                                  the case and cm6's case do not hold the same number of times; the
                                                  cause starts with the id of the decision that makes the difference
                                                  (D<n>, N<n>, or a row id such as state.cm6.008.d1)
  In docs/parity/<crate>/implementation.md, the section "Changes to checks after their code" names every file under
  crates/<crate>/tests/ changed after its unit's checks commit.
"""
import collections, json, os, re, shutil, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = ROOT


class Check:
    def __init__(self): self.failures = []
    def say(self, text): print(text)
    def need(self, ok, text, items=()):
        items = list(items)
        print(("ok    " if ok else "FAIL  ") + text)
        for i in items[:40]: print("        " + str(i))
        if len(items) > 40: print(f"        ... and {len(items) - 40} more")
        if not ok: self.failures.append(text)
    def end(self):
        if self.failures:
            print(f"\n{len(self.failures)} check(s) failed:"); [print("  " + f) for f in self.failures]; return 1
        print("\nchecks passed"); return 0


def rows(path):
    with open(path, encoding="utf8") as f: return [json.loads(l) for l in f if l.strip()]

def read(path):
    with open(path, encoding="utf8") as f: return f.read()

def spec(crate, *parts): return os.path.join(REPO, "docs", "parity", crate, *parts)
def crate_dir(crate, *parts): return os.path.join(ROOT, "crates", crate, *parts)
def target(crate, *parts): return os.path.join(ROOT, "target", "replay", crate, *parts)


# ---- Rust source, read as tokens -------------------------------------------------------------------------------

TOKEN = re.compile(r"""
    (?P<comment>//[^\n]*|/\*(?:[^*]|\*(?!/))*\*/)
  | (?P<raw>b?r(?P<h>\#*)"(?:.|\n)*?"(?P=h))
  | (?P<str>[bc]?"(?:[^"\\]|\\(?:.|\n))*")
  | (?P<char>b?'(?:\\(?:[^u]|u\{[0-9a-fA-F_]+\})|[^\\'\n])')
  | (?P<life>'[A-Za-z_]\w*)
  | (?P<num>0[xob][0-9a-fA-F_]+\w*|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?\w*)
  | (?P<ident>(?:r\#)?[A-Za-z_]\w*)
  | (?P<punct>[^\s])
""", re.X)

def tokens(text):
    out, line = [], 1
    pos = 0
    for m in TOKEN.finditer(text):
        line += text.count("\n", pos, m.start()); pos = m.start()
        out.append((m.lastgroup if m.lastgroup != "h" else "raw", m.group(), line))
    return out

def functions(text):
    """Every `fn` with a body: {name, line, body (tokens without comments), comments (before it and inside it)}."""
    toks, out = tokens(text), []
    for i, (kind, t, line) in enumerate(toks):
        if kind != "ident" or t != "fn" or i + 1 >= len(toks) or toks[i + 1][0] != "ident": continue
        depth, j = 0, i + 2
        while j < len(toks):
            k, s, _ = toks[j]
            if k == "punct":
                if s in "([": depth += 1
                elif s in ")]": depth -= 1
                elif depth == 0 and s in ";{": break
            j += 1
        if j >= len(toks) or toks[j][1] != "{": continue
        depth, e = 0, j
        while e < len(toks):
            k, s, _ = toks[e]
            if k == "punct" and s == "{": depth += 1
            elif k == "punct" and s == "}":
                depth -= 1
                if depth == 0: break
            e += 1
        before, b = [], i - 1
        while b >= 0 and not (toks[b][0] == "punct" and toks[b][1] in "{};"):
            if toks[b][0] == "comment": before.append(toks[b][1])
            b -= 1
        inner = toks[j + 1:e]
        out.append({"name": toks[i + 1][1], "line": line, "body": [x for x in inner if x[0] != "comment"],
                    "comments": before[::-1] + [x[1] for x in inner if x[0] == "comment"]})
    return out

def is_todo(body):
    t = [x[1] for x in body]
    return t in (["todo", "!", "(", ")"], ["todo", "!", "(", ")", ";"])

def has_todo(text):
    toks = [x for x in tokens(text) if x[0] != "comment"]
    return [l for (k, t, l), nxt in zip(toks, toks[1:]) if k == "ident" and t == "todo" and nxt[1] == "!"]

ESC = {"n": "\n", "t": "\t", "r": "\r", "0": "\0", "\\": "\\", '"': '"', "'": "'"}
def rust_string(tok):
    if tok.lstrip("b").startswith("r"):
        return tok[tok.index('"') + 1:tok.rindex('"')]
    s, out, i = tok[tok.index('"') + 1:-1], [], 0
    while i < len(s):
        c = s[i]
        if c != "\\": out.append(c); i += 1; continue
        n = s[i + 1]
        if n == "x": out.append(chr(int(s[i + 2:i + 4], 16))); i += 4
        elif n == "u":
            e = s.index("}", i); out.append(chr(int(s[i + 3:e].replace("_", ""), 16))); i = e + 1
        elif n == "\n":
            i += 2
            while i < len(s) and s[i].isspace(): i += 1
        else: out.append(ESC.get(n, n)); i += 2
    return "".join(out)

def rust_number(tok):
    t = re.sub(r"(?<=[0-9a-fA-F_.])(?:[iu](?:8|16|32|64|128|size)|f32|f64)$", "", tok).replace("_", "")
    try:
        return float(int(t, 0)) if re.match(r"0[xob]", t) else float(t)
    except ValueError:
        return None

def rust_literals(body):
    out = []
    for n, (kind, t, _) in enumerate(body):
        if kind in ("str", "raw") and not t.startswith("b"): out.append(("str", rust_string(t)))
        elif kind == "num":
            if n and body[n - 1][1] == "." and (n < 2 or body[n - 2][1] != "."): continue   # a tuple field
            v = rust_number(t)
            if v is not None: out.append(("num", v))
    return out

def shown(lit): return json.dumps(lit[1], ensure_ascii=False) if lit[0] == "str" else f"{lit[1]:g}"


# ---- running things ----------------------------------------------------------------------------------------------

def run(cmd, env=None, timeout=3600):
    e = dict(os.environ); e.update(env or {})
    return subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, env=e, timeout=timeout)

def cargo(c, what, args):
    """A cargo command with zero warnings and zero errors."""
    r = run(["cargo"] + args + ["--message-format=json"])
    msgs = []
    for l in r.stdout.split("\n"):
        if l.startswith("{"):
            m = json.loads(l)
            if m.get("reason") == "compiler-message" and m["message"]["level"] in ("warning", "error"):
                msgs.append(m["message"].get("rendered", m["message"]["message"]).strip().split("\n")[0] + "  " +
                            "; ".join(f"{s['file_name']}:{s['line_start']}" for s in m["message"].get("spans", [])[:1]))
    msgs = sorted(set(msgs))
    ok = r.returncode == 0 and not msgs
    c.need(ok, f"{what}: exit {r.returncode}, {len(msgs)} warning(s) or error(s)", msgs or ([] if ok else r.stderr.strip().split("\n")[-8:]))
    return r

def fmt(c):
    """The workspace is formatted as rustfmt.toml says."""
    r = run(["cargo", "fmt", "--all", "--", "--check"])
    files = sorted({os.path.relpath(m, ROOT) for m in re.findall(r"^Diff in (\S+?):\d+:?$", r.stdout, re.M)})
    c.need(r.returncode == 0, f"cargo fmt --check: exit {r.returncode}, {len(files)} file(s) differ", files or r.stderr.strip().split("\n")[-4:])

# What a full replay reads: the crate's code and replayer, the lock file, the fixtures and the two rows files.
def replay_inputs(crate):
    return [f"crates/{crate}/src", f"crates/{crate}/tests/replay", f"crates/{crate}/tests/replay.rs", f"crates/{crate}/Cargo.toml",
            "Cargo.lock", f"docs/parity/{crate}/fixtures", f"docs/parity/{crate}/raw/decisions.jsonl", f"docs/parity/{crate}/raw/replay.jsonl"]


def replay_stamp(crate):
    """The git objects of a full replay's inputs at HEAD, and whether any of them had changes not committed."""
    paths = [p for p in replay_inputs(crate) if os.path.exists(os.path.join(ROOT, p))]
    objs = {p: run(["git", "rev-parse", f"HEAD:{p}"]).stdout.strip() for p in paths}
    dirty = run(["git", "status", "--porcelain", "--"] + paths).stdout.strip()
    return {"head": run(["git", "rev-parse", "--short", "HEAD"]).stdout.strip(), "inputs": objs, "dirty": dirty}


def save_full(crate):
    """`handoff`'s full replay, kept apart from report.jsonl, which every replay rewrites (a worker's run of one chunk,
    the control and trace runs, `oracle_fresh.py --replay-only`): full.jsonl and its stamp full.json. A verdict reads
    only this file, and only while its stamp is the current one (`full_report`), so no later partial run can stand in
    for it (W77, M63)."""
    rp = target(crate, "report.jsonl")
    if not os.path.exists(rp): return
    shutil.copyfile(rp, target(crate, "full.jsonl"))
    with open(target(crate, "full.json"), "w", encoding="utf8") as fh: json.dump(replay_stamp(crate), fh, indent=1)


def full_report(c, crate):
    """The path of the full replay a verdict may read: full.jsonl, when its stamp's inputs are those of HEAD and none
    had uncommitted changes then or has now. Otherwise a failed check, and the path anyway."""
    fp, sp = target(crate, "full.jsonl"), target(crate, "full.json")
    if not (os.path.exists(fp) and os.path.exists(sp)):
        c.need(False, f"a full replay saved by `impl_check.py {crate} handoff` ({os.path.relpath(fp, REPO)}): none"); return fp
    was, now = json.load(open(sp, encoding="utf8")), replay_stamp(crate)
    moved = sorted(p for p in set(was["inputs"]) | set(now["inputs"]) if was["inputs"].get(p) != now["inputs"].get(p))
    c.need(not moved and not was["dirty"] and not now["dirty"],
           f"the full replay (handoff at {was['head']}) is of the current inputs, all committed: {len(moved)} differ"
           + (", uncommitted changes then" if was["dirty"] else "") + (", uncommitted changes now" if now["dirty"] else ""), moved)
    return fp


def run_tests(crate, target_name, env=None):
    """libtest's verdict per test of one target: {name: "ok" | "FAILED" | "ignored"}, and the exit status."""
    r = run(["cargo", "test", "-p", crate, "--test", target_name, "--no-fail-fast"], env)
    return dict(re.findall(r"^test (\S+) \.\.\. (ok|FAILED|ignored)", r.stdout, re.M)), r

def replay(crate, env=None):
    for f in ("report.jsonl", "control.jsonl"):
        if os.path.exists(target(crate, f)): os.remove(target(crate, f))
    verdicts, r = run_tests(crate, "replay", env)
    rep = rows(target(crate, "report.jsonl")) if os.path.exists(target(crate, "report.jsonl")) else []
    return verdicts, r, [x for x in rep if "fixture" in x], [x for x in rep if "op" in x]

def tsx(crate, source):
    pkg = crate.replace("ferrum-", "")
    d = os.path.join(REPO, ".scratch", "impl_check"); os.makedirs(d, exist_ok=True)
    p = os.path.join(d, "probe.ts")
    with open(p, "w", encoding="utf8") as f: f.write(source)
    r = subprocess.run(["npx", "--yes", "tsx", "--tsconfig", os.path.join(".harness", pkg, "tsconfig.json"), p],
                       cwd=REPO, capture_output=True, text=True, timeout=600)
    if r.returncode: sys.exit("tsx failed: " + r.stderr[-800:])
    return r.stdout

def language_ops(crate):
    return set(json.loads(tsx(crate, 'import {Language} from "@harness/program"\n'
                                     'console.log(JSON.stringify([...new Language("", []).ops.keys()]))\n')))


# ---- the plan's units ----------------------------------------------------------------------------------------------

def units(crate):
    """From the "Units" table of plan.md: name -> {id, modules, chunks, tests}, in the table's order."""
    out, chunks = collections.OrderedDict(), {f[:-6] for f in os.listdir(spec(crate, "fixtures")) if f.endswith(".jsonl")}
    for line in read(spec(crate, "plan.md")).split("\n"):
        m = re.match(r"\|\s*(U\d+)\s+(\w+)", line)
        cells = line.split("|")
        if not m or len(cells) < 7: continue
        files = re.findall(r"`([\w-]+)\.ts`", cells[2])
        out[m.group(2)] = {"id": m.group(1), "modules": [f for f in files if not f.startswith("test-")],
                           "chunks": [c for c in re.findall(r"`([\w-]+)`", cells[5]) if c in chunks],
                           "tests": re.findall(r"`(test-[\w-]+)\.ts`", cells[6])}
    return collections.OrderedDict((k, v) for k, v in out.items() if v["chunks"])

def unit_of(c, crate, name):
    u = units(crate)
    if name not in u: sys.exit(f"no unit {name} in plan.md; units: {', '.join(u)}")
    c.say(f"unit {name} ({u[name]['id']}): modules {u[name]['modules']}, chunks {u[name]['chunks']}, cm6 tests {u[name]['tests']}")
    return u, u[name]

def stem(test_file): return re.sub(r"^test-", "", test_file).replace("-", "_")

def case_name(row):
    f = os.path.basename(row["file"])[:-3]
    return f"test_cm6_{stem(f)}_{row['id'].split('#')[1]}_{re.sub(r'[^a-z0-9]+', '_', row['name'].lower()).strip('_')}"

def test_sources(crate):
    d, out = crate_dir(crate, "tests"), {}
    for base, _, files in os.walk(d):
        for f in files:
            if f.endswith(".rs"): out[os.path.relpath(os.path.join(base, f), d)] = read(os.path.join(base, f))
    return out


# ---- checks shared by several steps --------------------------------------------------------------------------------

def annotation_scan(c, crate):
    r = run(["cargo", "rustdoc", "-p", crate, "--", "-Z", "unstable-options", "--output-format", "json"], {"RUSTC_BOOTSTRAP": "1"})
    doc = os.path.join(ROOT, "target", "doc", crate.replace("-", "_") + ".json")
    if r.returncode or not os.path.exists(doc):
        c.need(False, "rustdoc JSON of the crate", r.stderr.strip().split("\n")[-6:]); return
    p = run([sys.executable, os.path.join(REPO, "tools", "ferrum_pub.py"), doc, os.path.join("crates", crate)])
    pub = [json.loads(l) for l in p.stdout.split("\n") if l.startswith("{")]
    skipped = collections.Counter(x["kind"].split(" of ")[0] for x in pub if x["kind"] == "module" or x["kind"].startswith(("re-export", "trait impl")))
    impls = [x for x in pub if x["kind"] == "cm6 impl"]
    items = [x for x in pub if x["kind"] not in ("module", "cm6 impl") and not x["kind"].startswith(("re-export", "trait impl"))]
    c.say(f"public items: {len(items)} ({dict(collections.Counter(x['kind'] for x in items))}); not asked for a mapping line: {dict(skipped)}")
    bad = [f"{x['item']} ({x['loc']}): {len(x['mapping'])} mapping lines" for x in items if len(x["mapping"]) != 1]
    c.need(not bad, f"every public item carries exactly one mapping line: {len(bad)} do not", bad)
    inv = rows(spec(crate, "raw", "inventory.jsonl"))
    norm = lambda s: s.replace("^", ".")
    want = collections.Counter(norm(x["item"]) for x in inv if x["disposition"] == "CORE")
    # A member cm6 inherits whose result depends on the receiver being the subclass is an inherent method of the same
    # name on the type that derefs to the base (design.md §3 of the crate, Q166 of ferrum-state): a second counterpart
    # of the base member's item, accepted when its type derefs (directly or not) to the type of a counterpart with the
    # same method name and the same `cm6:` line, and printed.
    deref, index = {}, json.load(open(doc))["index"]
    for v in index.values():
        imp = (v.get("inner") or {}).get("impl")
        if not imp or v.get("crate_id") != 0 or not imp.get("trait") or imp["trait"]["path"].split("::")[-1] != "Deref": continue
        src = ((imp.get("for") or {}).get("resolved_path") or {}).get("path", "").split("::")[-1]
        for i in imp["items"]:
            at = (index.get(str(i)) or {}).get("inner", {}).get("assoc_type")
            tgt = ((at or {}).get("type") or {}).get("resolved_path", {}).get("path", "") if at else ""
            if src and tgt: deref[src] = tgt.split("::")[-1]
    def bases(t):
        seen = []
        while t in deref and deref[t] not in seen: t = deref[t]; seen.append(t)
        return seen
    held = collections.defaultdict(list)  # cm6 name -> [(owner type, method name)]
    for x in items:
        for m in x["mapping"]:
            if m.startswith("cm6:"):
                p = x["item"].split("::")
                held[norm(m[len("cm6:"):].strip())].append((p[-2] if len(p) > 1 else "", p[-1]))
    inherited = [f"{n}: {o}::{f} (its type derefs to {', '.join(b for b in bases(o) if (b, f) in held[n])})"
                 for n, hs in held.items() for o, f in hs if any((b, f) in hs for b in bases(o))]
    got = collections.Counter({n: len(hs) - sum(1 for o, f in hs if any((b, f) in hs for b in bases(o))) for n, hs in held.items()})
    c.say(f"inherent methods of a type that derefs to the type of the item's counterpart, each a second counterpart (design.md §3): {len(inherited)}")
    for x in inherited: c.say("        " + x)
    via_impl = [norm(m[len("cm6 impl:"):].split(", see")[0].strip()) for x in impls for m in x["mapping"]]
    got.update(via_impl)
    c.say(f"`cm6 impl:` lines on impl blocks and traits, each a counterpart: {len(via_impl)} ({', '.join(sorted(via_impl))})")
    nosee = [f"{x['item']} ({x['loc']}): {m}" for x in impls for m in x["mapping"] if not re.search(r", see \S", m)]
    c.need(not nosee, f"every `cm6 impl:` line names its decision (`, see <decision>`): {len(nosee)} do not", nosee)
    shared = sum(1 for n in want if want[n] > 1)
    c.say(f"inventory: {sum(want.values())} CORE items; {shared} names are both a static and an instance member (two rows, two counterparts)")
    off = [f"{n}: {want[n]} row(s), {got[n]} counterpart(s)" for n in want if got[n] != want[n]]
    c.need(not off, f"every CORE item has exactly one counterpart: {len(off)} do not", off)
    drop = {norm(x["item"]) for x in inv if x["disposition"] != "CORE"}
    extra = [f"{n}: {'a DROP item' if n in drop else 'no such inventory item'}" for n in got if n not in want]
    c.need(not extra, f"every `cm6:` line names a CORE item: {len(extra)} do not", extra)

def todo_report(c, crate):
    not_todo, total = [], 0
    for base, _, files in os.walk(crate_dir(crate, "src")):
        for f in sorted(files):
            if not f.endswith(".rs"): continue
            p = os.path.join(base, f)
            for fn in functions(read(p)):
                total += 1
                if not is_todo(fn["body"]): not_todo.append(f"{os.path.relpath(p, ROOT)}:{fn['line']} {fn['name']}")
    c.say(f"functions with a body in src/: {total}; body is not todo!(): {len(not_todo)} (the consultant reads this list: constructors of plain data, and a function whose return type no todo!() can have)")
    for x in not_todo: c.say("        " + x)

def ported(c, crate, test_files, sources):
    """The cases of the given cm6 test files (None: all) have their test under its name, and no other test has such a name."""
    cases = rows(spec(crate, "raw", "tests.jsonl"))
    mine = [r for r in cases if test_files is None or os.path.basename(r["file"])[:-3] in test_files]
    found = collections.defaultdict(list)
    for path, text in sources.items():
        for fn in functions(text):
            if fn["name"].startswith("test_cm6_"): found[fn["name"]].append((path, fn))
    missing = [f"{r['id']}: {case_name(r)}" for r in mine if len(found.get(case_name(r), [])) != 1]
    c.need(not missing, f"cm6 cases with exactly one test under their name: {len(mine) - len(missing)} of {len(mine)}", missing)
    names = {case_name(r) for r in cases}
    other = [f"{n} ({found[n][0][0]})" for n in found if n not in names]
    c.need(not other, f"tests named test_cm6_ that are no cm6 case: {len(other)}", other)
    misplaced = [f"{case_name(r)} in {found[case_name(r)][0][0]}" for r in mine if len(found.get(case_name(r), [])) == 1
                 and found[case_name(r)][0][0] != f"cm6_{stem(os.path.basename(r['file'])[:-3])}.rs"]
    c.need(not misplaced, f"each ported case is in the file of its cm6 test file: {len(misplaced)} are not", misplaced)
    return mine, found

def covers(c, crate, sources):
    ids = {r["id"] for r in rows(spec(crate, "raw", "behaviors.jsonl"))} | {r["id"] for r in rows(spec(crate, "raw", "decisions.jsonl"))}
    imp = spec(crate, "raw", "improvements.jsonl")
    ids |= {r["id"] for r in rows(imp)} if os.path.exists(imp) else set()
    # a rule of Ferrum's own with no row (D17's bound, D1's boundary) is named by its id in .claude/rules/decisions.md
    rules = set(re.findall(r"^\| (D\d+) \|", read(os.path.join(REPO, ".claude", "rules", "decisions.md")), re.M))
    named, bad, by_rule = set(), [], collections.Counter()
    for path, text in sources.items():
        # a marker opens its comment line; a comment that only mentions it names nothing (M51)
        for m in re.finditer(r"(?m)^[ \t]*//\s*covers:([^\n]*)", text):
            for i in re.split(r"[,\s]+", m.group(1).strip()):
                if not i: continue
                if i in rules: by_rule[i] += 1; continue
                named.add(i)
                if i not in ids: bad.append(f"{path}: {i}")
    c.say(f"`// covers:` names of a decision in force with no row (.claude/rules/decisions.md), by id: {dict(sorted(by_rule.items()))}")
    c.need(not bad, f"`// covers:` ids that exist: {len(named) - len(set(b.split(': ')[1] for b in bad))} of {len(named)}", bad)
    return named

LITERALS_JS = r"""
const ts = require(process.argv[process.argv.length - 1]), fs = require("fs");
const want = JSON.parse(fs.readFileSync(0, "utf8")), out = {};
for (const file of Object.keys(want)) {
  const s = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.ES2022, true);
  const lits = n => { const a = []; const v = x => {
      if (ts.isNumericLiteral(x)) a.push(["num", Number(x.text)]);
      else if (ts.isStringLiteral(x) || ts.isNoSubstitutionTemplateLiteral(x)) a.push(["str", x.text]);
      else if (x.kind == ts.SyntaxKind.TemplateHead || x.kind == ts.SyntaxKind.TemplateMiddle || x.kind == ts.SyntaxKind.TemplateTail) { if (x.text) a.push(["str", x.text]); }
      ts.forEachChild(x, v) }; v(n); return a };
  const visit = n => {
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text == "it") {
      const line = s.getLineAndCharacterOfPosition(n.getStart(s)).line + 1;
      if (want[file].includes(line)) out[file + ":" + line] = n.arguments.slice(1).flatMap(lits);
    }
    ts.forEachChild(n, visit) };
  visit(s);
}
console.log(JSON.stringify(out));
"""

def literals(c, crate, mine, found):
    """The numbers and strings of each ported case against those of cm6's case (conformance G3, made when the test is written)."""
    pkg = crate.replace("ferrum-", "")
    want = collections.defaultdict(list)
    for r in mine: want[r["file"]].append(r["line"])
    p = subprocess.run(["node", "-e", LITERALS_JS, os.path.join(REPO, ".harness", pkg, "node_modules", "typescript")],
                       cwd=REPO, input=json.dumps(want), capture_output=True, text=True)
    if p.returncode: c.need(False, "literals of cm6's cases", p.stderr.strip().split("\n")[-5:]); return
    cm6 = json.loads(p.stdout)
    same = caused = markers = compared = 0
    bad, no_id, by_id = [], [], collections.Counter()
    for r in mine:
        fns = found.get(case_name(r), [])
        if len(fns) != 1: continue
        key = f"{r['file']}:{r['line']}"
        if key not in cm6: bad.append(f"{r['id']}: no it() at {key}"); continue
        compared += 1
        a = collections.Counter((k, float(v) if k == "num" else v) for k, v in cm6[key])
        b = collections.Counter(rust_literals(fns[0][1]["body"]))
        diff = sorted({shown(l) for l in (a - b) + (b - a)})
        if not diff: same += 1; continue
        given = set()
        for cm in fns[0][1]["comments"]:
            m = re.match(r"//\s*literal\s+(.*)", cm)
            if not m: continue
            t = m.group(1)
            try:
                if t.startswith('"'): v, end = json.JSONDecoder().raw_decode(t); v = json.dumps(v, ensure_ascii=False)
                else: v, end = f"{float(t.split(':')[0]):g}", t.index(":")
            except ValueError: continue
            cause = t[end:].lstrip()[1:].strip() if t[end:].lstrip().startswith(":") else ""
            m = DECISION.match(cause)
            if m: given.add(v); by_id[m.group(1)] += 1
            elif cause: no_id.append(f"{case_name(r)}: {cm}")
        left = [d for d in diff if d not in given]
        if left:
            bad.append(f"{case_name(r)}: " + "; ".join(f"{d} (cm6 {a[lit(d)]}, Rust {b[lit(d)]})" for d in left))
        else: caused += 1; markers += len(diff)
    c.need(not no_id, f"every `// literal` comment gives a cause that starts with a decision id (D<n>, N<n> or a row id): {len(no_id)} do not", no_id)
    c.say(f"`// literal` comments by the decision their cause names: {dict(by_id)}")
    c.need(not bad, f"literals of ported cases against cm6's: {compared} compared, {same} hold the same, {caused} differ with a cause written for each of {markers} literal(s), {len(bad)} with a difference that has no cause (write `// literal <value>: <cause>` in the test)", bad)

DECISION = re.compile(r"(D\d+|N\d+|[a-z]+\.(?:cm6|imp)\.\d+(?:\.d\d+)?)\b")

def lit(s): return ("str", json.loads(s)) if s.startswith('"') else ("num", float(s))

def registry(c, crate, chunks, ops):
    lang = language_ops(crate)
    reg = collections.defaultdict(set)
    for o in ops: reg[o["chunk"]].add(o["op"])
    off = sorted(lang ^ reg["lang"])
    c.need(not off, f"ops of the language registered: {len(reg['lang'])} of {len(lang)} in tools/cm6/program.ts", off)
    fo = rows(spec(crate, "raw", "fixture-ops.jsonl"))
    for ch in chunks:
        want = {r["op"] for r in fo if r["chunk"] == ch} - lang
        off = [f"missing: {o}" for o in sorted(want - reg[ch])] + [f"not in raw/fixture-ops.jsonl: {o}" for o in sorted(reg[ch] - want)]
        c.need(not off, f"ops registered for chunk {ch}: {len(reg[ch] & want)} of {len(want)}", off)

def lang_cases(c, crate, fixtures):
    n = len(rows(os.path.join(REPO, "tools", "cm6", "lang-cases.jsonl")))
    got = [f for f in fixtures if f["chunk"] == "lang"]
    bad = [f"{f['fixture']}: {f['result']}" for f in got if f["result"] != "equal"]
    c.need(len(got) == n and not bad, f"language cases equal: {len(got) - len(bad)} of {n}", bad)

def control(c, crate, chunks, seed="1"):
    _, r, fixtures, _ = replay(crate, {"FERRUM_REPLAY_CONTROL": seed, "FERRUM_REPLAY_CHUNKS": ",".join(chunks)})
    path = target(crate, "control.jsonl")
    lines = rows(path) if os.path.exists(path) else []
    per = collections.Counter(l["chunk"] for l in lines)
    if seed == "all":
        compared = {(f["chunk"], f["fixture"]) for f in fixtures if f["result"] in ("equal", "part")}
        seen = {(l["chunk"], l["fixture"]) for l in lines}
        bad = [f"{l['chunk']} {l['fixture']}: {l}" for l in lines if not isinstance(l.get("paths"), int) or not isinstance(l.get("passing"), list) or l["paths"] < 1]
        c.need(r.returncode == 0 and not bad and seen == compared,
               f"exhaustive control run: exit {r.returncode}, {len(lines)} lines for {len(compared)} fixtures compared whole or in part, {len(bad)} malformed",
               bad + [f"{k[0]} {k[1]}: compared, no line" for k in sorted(compared - seen)] + [f"{k[0]} {k[1]}: a line, not compared" for k in sorted(seen - compared)])
        passing = [f"{l['chunk']} {l['fixture']} (altered {p})" for l in lines for p in l.get("passing") or []]
        c.need(bool(lines) and all(per[ch] for ch in chunks) and not passing,
               f"exhaustive control run on {', '.join(chunks)}: {sum(l.get('paths', 0) for l in lines if isinstance(l.get('paths'), int))} paths altered in {len(lines)} fixtures ({dict(per)}), {len(passing)} still pass", passing)
        return
    passing = [f"{l['chunk']} {l['fixture']} (altered {l.get('altered')})" for l in lines if l["passes"]]
    c.need(bool(lines) and all(per[ch] for ch in chunks) and not passing,
           f"control run (seed {seed}) on {', '.join(chunks)}: {len(lines)} compared fixtures altered ({dict(per)}), {len(passing)} still pass", passing)

def tests_unchanged(c, crate, since, paths, what):
    """Files under tests/ changed since a commit are named in implementation.md "Changes to checks after their code"."""
    r = run(["git", "diff", "--name-only", since, "--", os.path.join("crates", crate, "tests")])
    if r.returncode: c.need(False, f"git diff since {since}", [r.stderr.strip()]); return
    changed = [p for p in r.stdout.split("\n") if p and (paths is None or paths(os.path.relpath(p, os.path.join("crates", crate, "tests"))))]
    impl = spec(crate, "implementation.md")
    text = read(impl) if os.path.exists(impl) else ""
    m = re.search(r"^#+\s*Changes to checks after their code\s*$(.*?)(?=^#+\s|\Z)", text, re.M | re.S)
    listed = m.group(1) if m else ""
    bad = [p for p in changed if p not in listed]
    c.need(not bad, f"{what}: {len(changed)} file(s) under tests/ changed since {since[:10]}, {len(bad)} not listed in implementation.md \"Changes to checks after their code\"", bad)

def no_todo(c, crate, modules, what):
    bad = []
    for base, _, files in os.walk(crate_dir(crate, "src")):
        for f in files:
            p = os.path.join(base, f)
            if f.endswith(".rs") and (modules is None or os.path.relpath(p, crate_dir(crate, "src")).split(os.sep)[0].replace(".rs", "") in modules):
                bad += [f"{os.path.relpath(p, ROOT)}:{l}" for l in has_todo(read(p))]
    c.need(not bad, f"no todo!() in {what}: {len(bad)} left", bad)

def report_counts(c, fixtures):
    per = collections.defaultdict(collections.Counter)
    for f in fixtures: per[f["chunk"]][f["result"]] += 1
    for ch in sorted(per): c.say(f"replay {ch}: {dict(per[ch])}")
    reasons = collections.Counter((f["chunk"], x.get("reason")) for f in fixtures for x in f.get("left_out", []))
    if reasons: c.say("left out, by chunk and reason: " + ", ".join(f"{ch} {r}: {n}" for (ch, r), n in sorted(reasons.items(), key=str)))


BY_TYPE = {"type", "flow", "error"}
ACCEPTED = {}   # behavior -> why it passes with no check, from the last call of unnamed()

def unnamed(c, crate, chunks, fixtures, named, tested, quiet=False):
    """Behaviors of the chunks that no check names: no fixture compared whole or in part, no ported case, no
    `// covers:`. Returns those that need a written test or a decision. Printed with their count and not returned:
    those a row of class `form` names; those whose every fixture needs input the signatures exclude (each fixture is
    `none` and holds a left-out entry of reason `type`, and nothing but `type` and the `flow` and `error` that follow
    one); those with a fixture still `pending`. quiet: the accepted ones counted, not listed (`tree`)."""
    fx, res = {}, {(f["chunk"], f["fixture"]): f for f in fixtures}
    for ch in chunks:
        for f in rows(spec(crate, "fixtures", ch + ".jsonl")):
            for b in f["behaviors"]: fx.setdefault(b, []).append((ch, f["id"]))
    decided = {b: d["id"] for d in rows(spec(crate, "raw", "decisions.jsonl")) if d["class"] == "form" for b in d["behaviors"]}
    behaviors = [b["id"] for b in rows(spec(crate, "raw", "behaviors.jsonl"))]
    if len(chunks) < len([f for f in os.listdir(spec(crate, "fixtures")) if f.endswith(".jsonl") and f != "no-counterpart.jsonl"]):
        behaviors = [b for b in behaviors if b in fx]      # a unit's step: the behaviors its chunks' fixtures name
    whole = part = 0
    form, typed, waiting, bare = [], [], [], []
    for b in behaviors:
        rs = [res.get(k, {"result": "missing"}) for k in fx.get(b, [])]
        got = collections.Counter(r["result"] for r in rs)
        if got["equal"]: whole += 1
        elif got["part"]: part += 1
        if got["equal"] or got["part"] or b in tested or b in named: continue
        if b in decided: form.append(f"{b}: {decided[b]}")
        elif got["pending"]: waiting.append(b)
        elif rs and all(r["result"] == "none" and {x.get("reason") for x in r.get("left_out", [])} <= BY_TYPE
                        and any(x.get("reason") == "type" for x in r.get("left_out", [])) for r in rs):
            typed.append(f"{b}: {len(rs)} fixture(s)")
        else: bare.append(f"{b}: {dict(got) or 'no fixture'}")
    c.say(f"behaviors: {len(behaviors)}; with a fixture compared whole {whole}, only in part {part}; named by a ported case {len(tested & set(behaviors))}; by `// covers:` {len(named & set(behaviors))}")
    ACCEPTED.clear()
    ACCEPTED.update({a.split(": ")[0]: "accepted: a row of class form, " + a.split(": ")[1] for a in form})
    ACCEPTED.update({a.split(": ")[0]: "accepted: every fixture needs input excluded by type (D12)" for a in typed})
    c.say(f"behaviors with no check that a row of class `form` of raw/decisions.jsonl names (the consultant reads this list): {len(form)}")
    for a in form if not quiet else []: c.say("        " + a)
    c.say(f"behaviors with no check whose every fixture needs input excluded by type, D12 (the consultant reads this list): {len(typed)}")
    for a in typed if not quiet else []: c.say("        " + a)
    if waiting: c.say(f"behaviors with no check yet and a fixture pending at a later unit: {len(waiting)}")
    return bare


# ---- the steps -----------------------------------------------------------------------------------------------------


def error_entries(c, crate, got):
    """Every fixture left out with the reason `error` has, in cm6's trace, its throw at an evaluation Ferrum did not
    make (plan "Hand-off"). The throw's origin is the evaluation of cm6's trace (tools/cm6/replay.ts --trace) that threw
    and began last: an uncaught error ends the run, so the evaluations of its chain began after every caught one, and
    the innermost of them began last. Ferrum's trace of the same fixture (FERRUM_REPLAY_TRACE) must hold, at the same
    index, the same op with the value *no counterpart*. The entry names no op (Q120): which call not made cm6 threw in
    is not in the fixture, and no rule of the chain's shape gives it (`docs/decisions/ferrum-state.md`, "Q120"); the
    origins are printed grouped by chunk, op and the reason Ferrum's trace gives there, for the reader of the
    left-out file. A fixture the replay compared with an adopted row's improved output (its `improved`) is traced in
    cm6 under that row's patch (tools/oracle_patch.py `patched`): its improved output is what cm6 gives under the
    patch, so its throw is there (`change:F6090` under state.imp.019, Q207's batch)."""
    pkg = crate.replace("ferrum-", "")
    errs = [(f["chunk"], f["fixture"], e.get("op"), f.get("improved")) for f in got for e in f.get("left_out", []) if e.get("reason") == "error"]
    tsconfigs = {None: os.path.join(".harness", pkg, "tsconfig.json")}
    def tsconfig(row):
        if row not in tsconfigs:
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
            import oracle_patch
            imp = os.path.join(REPO, "docs", "parity", crate, "oracle", "improvements", row, "patch")
            tsconfigs[row] = oracle_patch.patched(crate, row, imp, name=row + ".trace")
        return tsconfigs[row]
    def trace_env(ts):
        # a patch that wrote the oracle (oracle_patch `patched`): replay.ts reads that copy's interpreters
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import oracle_patch
        return oracle_patch.replay_env(os.path.join(REPO, ts))
    bad, ok_ = [], 0
    origins = collections.Counter()
    for ch in sorted({x[0] for x in errs}):
        tdir = target(crate, "trace")
        run_tests(crate, "replay", {"FERRUM_REPLAY_CHUNKS": ch, "FERRUM_REPLAY_TRACE": ch})
        for _, fid, op, row in [x for x in errs if x[0] == ch]:
            r = subprocess.run(["npx", "--yes", "tsx", "--tsconfig", tsconfig(row),
                                os.path.join("tools", "cm6", "replay.ts"), crate, "--trace", ch, fid],
                               cwd=REPO, env=trace_env(tsconfig(row)), capture_output=True, text=True, timeout=600)
            cm6 = [json.loads(l) for l in r.stdout.splitlines() if l.startswith('{"n"')]
            threw = [l for l in cm6 if "threw" in l]
            path = os.path.join(tdir, f"{ch}-{fid}.jsonl")
            ours = rows(path) if os.path.exists(path) else []
            nc = lambda l: isinstance(l.get("value"), dict) and "no_counterpart" in l["value"]
            if not threw:
                bad.append(f"{ch} {fid}: cm6's trace{' under ' + row if row else ''} holds no evaluation that threw"); continue
            o = max(threw, key=lambda l: l["n"])
            at = ours[o["n"]] if o["n"] < len(ours) else None
            if at is None or at.get("op") != o["op"] or not nc(at):
                bad.append(f"{ch} {fid}: cm6 throws at evaluation {o['n']} ({o['op']}: {o['threw'].get('message', '')[:60]}); "
                           f"Ferrum's trace there: {json.dumps(at)[:120] if at else 'nothing'}"); continue
            if op is not None:
                bad.append(f"{ch} {fid}: the entry names the op {op}; an `error` entry names none (Q120)"); continue
            origins[(ch, o["op"], at["value"]["no_counterpart"])] += 1
            ok_ += 1
    c.need(not bad, f"fixtures left out with the reason `error` whose cm6 throw is at an evaluation Ferrum did not make: {ok_} of {len(errs)} hold, {len(bad)} do not", bad)
    c.say(f"`error` entries by chunk, the op cm6 throws in and the reason Ferrum's trace gives there: {len(origins)} group(s)")
    for (ch, op, why), n in sorted(origins.items()): c.say(f"        {ch} {op} ({why}): {n}")

def left_out_groups(c, path):
    """Print, failing nothing, the `type` and `char` entries of a no-counterpart file grouped by chunk, op and argument,
    with their distinct values and the fixtures of each group: the reading the approval of the file makes by reason
    (`docs/decisions/ferrum-state.md`, "The end of the implementation stage")."""
    groups = collections.defaultdict(lambda: (set(), set()))
    for x in rows(path):
        for e in x["reasons"]:
            if e.get("reason") in ("type", "char"):
                vals, fxs = groups[(x["chunk"], e["reason"], e.get("op"), e.get("argument"))]
                vals.add(json.dumps(e.get("value"), ensure_ascii=False, sort_keys=True))
                fxs.add(x["id"])
    c.say(f"`type` and `char` entries of no-counterpart.jsonl by chunk, reason, op and argument: {len(groups)} group(s)")
    for (ch, why, op, arg), (vals, fxs) in sorted(groups.items(), key=lambda kv: tuple(str(p) for p in kv[0])):
        vs = sorted(vals)
        shown_vals = ", ".join(vs[:12]) + (f", … {len(vs) - 12} more" if len(vs) > 12 else "")
        c.say(f"        {ch} {why} {op} {arg}: {len(fxs)} fixture(s) {' '.join(sorted(fxs)[:8])}{' …' if len(fxs) > 8 else ''}; value(s) {shown_vals}")

def left_out_diff(c, crate, args):
    if len(args) != 2: sys.exit("left-out-diff <before report.jsonl> <after report.jsonl>")
    ops = {}
    def fixtures(path):
        out, ops[path] = {}, set()
        try:
            for x in rows(path):
                if "fixture" in x: out[(x["chunk"], x["fixture"])] = x
                elif "op" in x: ops[path].add((x["chunk"], x["op"]))
                else: raise ValueError(f"a line with neither fixture nor op: {x}")
        except (OSError, ValueError, KeyError) as e:
            c.need(False, f"{path} reads as a report.jsonl", [repr(e)])
        return out
    before, after = fixtures(args[0]), fixtures(args[1])
    if c.failures: return
    key = lambda e: json.dumps(e, ensure_ascii=False, sort_keys=True)
    both = sorted(set(before) & set(after))
    added, removed, changed, apart = [], [], [], []
    for k in both:
        b, a = before[k], after[k]
        name = f"{k[0]}:{k[1]}"
        bl, al = collections.Counter(map(key, b.get("left_out", []))), collections.Counter(map(key, a.get("left_out", [])))
        if b["result"] in ("mismatch", "pending"):
            if b["result"] != a["result"] or bl != al:
                apart.append(f"{name}: {b['result']} to {a['result']}; left_out after: " + ("; ".join(sorted(al.elements())) or "none"))
            continue
        if b["result"] != a["result"]: changed.append(f"{name}: {b['result']} to {a['result']}")
        added += [f"{name} {e}" for e in sorted((al - bl).elements())]
        removed += [f"{name} {e}" for e in sorted((bl - al).elements())]
    c.say(f"fixtures: {len(before)} before, {len(after)} after, {len(both)} in both")
    for title, items in (("entries added", added), ("entries removed", removed), ("results changed", changed),
                         ("apart, result before mismatch or pending (entries not comparable)", apart)):
        c.say(f"{title}: {len(items)}")
        for i in items: c.say("        " + i)
    for side, mine, other in (("before only", before, after), ("after only", after, before)):
        only = sorted(set(mine) - set(other))
        groups = collections.defaultdict(list)
        for k in only:
            for e in mine[k].get("left_out", []) or [{}]:
                groups[(e.get("reason"), k[0], e.get("op"))].append(f"{k[0]}:{k[1]}")
        c.say(f"fixtures {side}: {len(only)}, {len(groups)} group(s) by reason, chunk and op")
        for (why, ch, op), fxs in sorted(groups.items(), key=lambda kv: tuple(str(p) for p in kv[0])):
            c.say(f"        {why or '(no entry)'} {ch} {op or ''}: {len(fxs)}, e.g. {fxs[0]}")
    for side, mine, other in (("before only", args[0], args[1]), ("after only", args[1], args[0])):
        only = sorted(ops[mine] - ops[other])
        c.say(f"ops the replayer registers {side}: {len(only)}" + "".join(f"\n        {ch} {op}" for ch, op in only))

def no_counterpart_row(c, crate, args):
    """The rewrite of fixtures/no-counterpart.jsonl in an improvement row's code commit (the crate's plan.md "Improvement
    delta" step 3 item 4, Q205): the working file against --base (default HEAD). Every line it adds, removes or changes
    must be of a fixture of fixtures/improved/<row>.jsonl, or of one that a row of the improvement's `decisions`
    listed at --floor (default the tag <crate>-v0.1.0, the floor's release mark) and lists no more; and every reason
    kind of an added or changed line must be one the file at --base already holds. With --restore, every differing
    line that is not the row's is first put back as --base has it (a line of a later row's improved fixture, which the
    replay compares from that row's reference on, is that row's code commit's), and each is printed."""
    if not args: sys.exit("no-counterpart-row <improvement row id> [--base <rev>] [--floor <rev>]")
    row = args[0]
    opt = lambda k, d: args[args.index(k) + 1] if k in args else d
    base_rev, floor = opt("--base", "HEAD"), opt("--floor", f"{crate}-v0.1.0")
    d = os.path.join("docs", "parity", crate)
    def at(rev, path):
        r = subprocess.run(["git", "show", f"{rev}:{path}"], cwd=ROOT, capture_output=True, text=True)
        if r.returncode: sys.exit(f"git show {rev}:{path}: {r.stderr.strip()}")
        return [json.loads(l) for l in r.stdout.split("\n") if l.strip()]
    key = lambda x: f"{x['chunk']}:{x['id']}"
    before = {key(x): x for x in at(base_rev, f"{d}/fixtures/no-counterpart.jsonl")}
    after = {key(x): x for x in rows(os.path.join(ROOT, d, "fixtures", "no-counterpart.jsonl"))}
    imp = {r["id"]: r for r in rows(os.path.join(ROOT, d, "raw", "improvements.jsonl"))}
    c.need(row in imp, f"{row} is a row of raw/improvements.jsonl")
    if row not in imp: return
    improved = {key(x) for x in rows(os.path.join(ROOT, d, "fixtures", "improved", row + ".jsonl"))}
    then = {r["id"]: set(r.get("fixtures") or []) for r in at(floor, f"{d}/raw/decisions.jsonl")}
    now = {r["id"]: set(r.get("fixtures") or []) for r in rows(os.path.join(ROOT, d, "raw", "decisions.jsonl"))}
    delisted = set()
    for dr in imp[row].get("decisions") or []: delisted |= then.get(dr, set()) - now.get(dr, set())
    if "--restore" in args:
        path = os.path.join(ROOT, d, "fixtures", "no-counterpart.jsonl")
        lines = [l for l in open(path, encoding="utf-8").read().split("\n") if l.strip()]
        base_lines = {key(json.loads(l)): l for l in subprocess.run(["git", "show", f"{base_rev}:{d}/fixtures/no-counterpart.jsonl"], cwd=ROOT,
                      capture_output=True, text=True, check=True).stdout.split("\n") if l.strip()}
        order = {k: i for i, k in enumerate(base_lines)}
        out, put_back = [], []
        for l in lines:
            k = key(json.loads(l))
            if base_lines.get(k) == l or k in improved or k in delisted: out.append(l)
            elif k in base_lines: out.append(base_lines[k]); put_back.append(f"{k} (changed)")
            else: put_back.append(f"{k} (added)")
        have = {key(json.loads(l)) for l in out}
        for k, l in base_lines.items():
            if k not in have and k not in improved and k not in delisted:
                i = next((j for j, x in enumerate(out) if order.get(key(json.loads(x)), -1) > order[k]), len(out))
                out.insert(i, l); put_back.append(f"{k} (removed)")
        open(path, "w", encoding="utf-8").write("\n".join(out) + "\n")
        print(f"put back as {base_rev} has them, not {row}'s: {put_back or 'none'}")
        after = {key(x): x for x in rows(path)}
    changed = sorted(k for k in set(before) | set(after) if before.get(k) != after.get(k))
    kinds = {e["reason"] for x in before.values() for e in x.get("reasons", [])}
    print(f"no-counterpart.jsonl against {base_rev}: {len(changed)} lines differ; {row}'s improved file {len(improved)} fixtures, "
          f"delisted since {floor} by its decisions rows: {sorted(delisted) or 'none'}")
    for k in changed:
        how = "added" if k not in before else "removed" if k not in after else "changed"
        why = "improved" if k in improved else "delisted" if k in delisted else "NEITHER"
        print(f"        {k}: {how}, {why}")
    c.need(all(k in improved or k in delisted for k in changed),
           f"every line that differs is of a fixture of fixtures/improved/{row}.jsonl or one its decisions rows stopped listing",
           [k for k in changed if k not in improved and k not in delisted])
    new_kinds = sorted({e["reason"] for k in changed if k in after for e in after[k].get("reasons", [])} - kinds)
    c.need(not new_kinds, f"every reason kind of an added or changed line is one the file at {base_rev} holds", new_kinds)


def skeleton(c, crate, args):
    cargo(c, "cargo build", ["build", "--workspace"])
    r = cargo(c, "cargo test --no-run", ["test", "--workspace", "--no-run"])
    feats = [json.loads(l) for l in r.stdout.split("\n") if l.startswith("{")]
    on = any(m.get("reason") == "compiler-artifact" and m["target"]["name"] == crate.replace("-", "_") and "lib" in m["target"]["kind"]
             and "__test" in m.get("features", []) for m in feats)
    c.need(on, "cargo test with no flags builds the crate with the feature __test")
    cargo(c, "cargo clippy", ["clippy", "--workspace", "--all-targets"])
    fmt(c)
    annotation_scan(c, crate)
    todo_report(c, crate)
    impl = spec(crate, "implementation.md")
    c.need(os.path.exists(impl), "docs/parity/<crate>/implementation.md exists")
    if os.path.exists(impl):
        implicit = [t for t in rows(spec(crate, "raw", "throws.jsonl")) if t["kind"] == "implicit"]
        text = read(impl)
        site = lambda t: re.match(r"mirrors/[\w/@.-]+?/([\w.-]+:\d+)", t["cm6"]).group(1)
        miss = [t["cm6"] for t in implicit if site(t) not in text]
        c.need(not miss, f"implementation.md names each implicit throw of raw/throws.jsonl by its file:line: {len(implicit) - len(miss)} of {len(implicit)}", miss)

def core(c, crate, args):
    verdicts, r, fixtures, ops = replay(crate, {"FERRUM_REPLAY_CHUNKS": "lang"})
    failed = [n for n, v in verdicts.items() if v != "ok"]
    c.need(r.returncode == 0 and verdicts and not failed, f"cargo test --test replay: exit {r.returncode}, {len(verdicts)} tests, {len(failed)} not ok",
           failed or ([] if r.returncode == 0 else r.stderr.strip().split("\n")[-8:]))
    conv = [n for n in verdicts if "convert" in n]
    c.need(bool(conv), f"tests of the conversion functions (a name holding `convert`): {len(conv)}")
    lang_cases(c, crate, fixtures)
    lang = language_ops(crate)
    reg = {o["op"] for o in ops if o["chunk"] == "lang"}
    c.need(reg == lang, f"ops of the language registered: {len(reg & lang)} of {len(lang)}", sorted(reg ^ lang))
    control(c, crate, ["lang"])
    replay(crate, {"FERRUM_REPLAY_CHUNKS": "lang", "FERRUM_REPLAY_TRACE": "lang"})
    bad, n = [], 0
    for case in rows(os.path.join(REPO, "tools", "cm6", "lang-cases.jsonl")):
        p = target(crate, "trace", f"lang-{case['id']}.jsonl")
        if not os.path.exists(p): bad.append(f"{case['id']}: no trace written"); continue
        t = subprocess.run([sys.executable, os.path.join(REPO, "tools", "trace_diff.py"), crate, "lang", case["id"], p], cwd=REPO, capture_output=True, text=True)
        n += 1
        if t.returncode: bad.append(f"{case['id']}: " + (t.stdout.strip() or t.stderr.strip())[:600])
    c.need(not bad, f"traces of the language cases equal to cm6's (tools/trace_diff.py): {n - len([b for b in bad if 'no trace' not in b])} of {n + len([b for b in bad if 'no trace' in b])}", bad)
    src = test_sources(crate)
    lang_files = [p for p in src if p == os.path.join("replay", "lang.rs") or p.startswith(os.path.join("replay", "lang") + os.sep)]
    fmt(c)
    uses = [p for p in lang_files if "ferrum_state" in src[p]]
    c.need(bool(lang_files) and not uses, f"the language module ({len(lang_files)} file(s) at tests/replay/lang) holds no `ferrum_state`", uses)

def control_run(c, crate, args):
    us = units(crate)
    control(c, crate, [ch for u in us.values() for ch in u["chunks"]], args[0] if args else "all")

def checks(c, crate, args):
    if not args or (len(args) > 1 and (args[1] != "--chunk" or len(args) != 3)): sys.exit("checks <unit> [--chunk <chunk>]")
    _, u = unit_of(c, crate, args[0])
    if len(args) == 3:
        # one test-writer step of a unit whose checks are written in two (the crate's plan): the chunk named, and the
        # cm6 test file of the same name only; the unit's written tests and its other files belong to the last step
        if args[2] not in u["chunks"]: sys.exit(f"no chunk {args[2]} in unit {args[0]}: {', '.join(u['chunks'])}")
        u = dict(u, chunks=[args[2]], tests=[t for t in u["tests"] if stem(t) == args[2]])
        c.say(f"only chunk {args[2]}, cm6 tests {u['tests']}, no written tests of the unit")
    cargo(c, "cargo test --no-run", ["test", "--workspace", "--no-run"])
    src = test_sources(crate)
    targets = [f"cm6_{stem(t)}" for t in u["tests"]] + ([f"written_{args[0]}"] if len(args) == 1 else [])
    missing = [t for t in targets if t + ".rs" not in src]
    c.need(not missing, f"test files of the unit: {len(targets) - len(missing)} of {len(targets)}", [f"crates/{crate}/tests/{t}.rs" for t in missing])
    passing, accepted, ignored, total = [], [], [], 0
    for t in targets:
        if t + ".rs" not in src: continue
        why = {}
        for fn in functions(src[t + ".rs"]):
            for cm in fn["comments"]:
                m = re.match(r"//\s*passes against the skeleton:\s*(\S.*)", cm)
                if m: why[fn["name"]] = m.group(1)
        verdicts, _ = run_tests(crate, t)
        total += len(verdicts)
        for name, v in sorted(verdicts.items()):
            short = name.split("::")[-1]
            if v == "ignored": ignored.append(f"{t}: {name}")
            elif v == "ok" and short in why: accepted.append(f"{t}: {name}: {why[short]}")
            elif v == "ok": passing.append(f"{t}: {name}")
    c.need(total > 0 and not passing, f"every ported and written test of the unit fails against the skeleton: {total} tests, {len(passing)} pass with no reason written (`// passes against the skeleton: <reason>`)", passing)
    c.need(not ignored, f"ignored tests: {len(ignored)}", ignored)
    c.say(f"accepted as passing against the skeleton, with their reason: {len(accepted)}")
    for a in accepted: c.say("        " + a)
    verdicts, r, fixtures, ops = replay(crate)
    report_counts(c, fixtures)
    for ch in u["chunks"]:
        n = len(rows(spec(crate, "fixtures", ch + ".jsonl")))
        got = [f for f in fixtures if f["chunk"] == ch]
        eq = [f["fixture"] for f in got if f["result"] == "equal"]
        c.need(len(got) == n and not eq, f"chunk {ch}: {len(got)} of {n} fixtures reported, {len(eq)} reported equal against the skeleton", eq)
    fmt(c)
    registry(c, crate, u["chunks"], ops)
    mine, found = ported(c, crate, set(u["tests"]), src)
    named = covers(c, crate, src)
    tested = {b for r_ in mine if len(found.get(case_name(r_), [])) == 1 for b in r_["behaviors"]}
    foreseen(c, crate, u["chunks"], named, tested)
    literals(c, crate, mine, found)
    lang_cases(c, crate, fixtures)

def foreseen(c, crate, chunks, named, tested):
    """Behaviors of the chunks whose every fixture a row of raw/decisions.jsonl lists: the replayer will compare none
    of them whole at the code step, so what Ferrum does there needs its written test now (plan "Ported tests and
    written tests", "Anything else"). Accepted: a behavior a ported case or a `// covers:` names, or a row of class
    `form` names. A fixture compared in part despite its row makes the test redundant, never wrong."""
    dec = rows(spec(crate, "raw", "decisions.jsonl"))
    listed = {f for d in dec for f in d["fixtures"]}
    form = {b for d in dec if d["class"] == "form" for b in d["behaviors"]}
    fx = collections.defaultdict(list)
    for ch in chunks:
        for f in rows(spec(crate, "fixtures", ch + ".jsonl")):
            for b in f["behaviors"]: fx[b].append(f"{ch}:{f['id']}")
    bare = [f"{b}: {', '.join(fs)}" for b, fs in sorted(fx.items())
            if all(f in listed for f in fs) and b not in named and b not in tested and b not in form]
    c.need(not bare, f"behaviors whose every fixture a decision row lists, each named by a ported case, a `// covers:` or a row of class `form`: {len(bare)} are not (a written test of what Ferrum does with those inputs, or a question)", bare)

def code(c, crate, args):
    if len(args) < 3 or args[1] != "--since": sys.exit("code <unit> --since <the unit's checks commit>")
    us, u = unit_of(c, crate, args[0])
    cargo(c, "cargo build", ["build", "--workspace"])
    cargo(c, "cargo clippy", ["clippy", "--workspace", "--all-targets"])
    cargo(c, "cargo test (build)", ["test", "--workspace", "--no-run"])
    t = run(["cargo", "test", "--workspace", "--no-fail-fast"])
    failed = re.findall(r"^test (\S+) \.\.\. FAILED", t.stdout, re.M)
    names = list(us)
    done = names[:names.index(args[0]) + 1]
    later = {m for n in names[len(done):] for m in us[n]["modules"]}
    n_ok = len(re.findall(r"^test \S+ \.\.\. ok", t.stdout, re.M))
    c.say(f"cargo test of the workspace: exit {t.returncode}, {n_ok} ok, {len(failed)} failed (tests of later units fail until their code exists)")
    own = {f"cm6_{stem(x)}" for n in done for x in us[n]["tests"]} | {f"written_{n}" for n in done} | {"replay"}
    bad = []
    for tgt in sorted(own):
        if not os.path.exists(crate_dir(crate, "tests", tgt + ".rs")): bad.append(f"{tgt}: no such test file"); continue
        v, rt = run_tests(crate, tgt)
        # an ignored test that gives its reason is a check `handoff` runs in a release build (M52), not a failure here
        # (M69: `code` failed on `text_append_past_isize_max_panics_needs_7_gb`, which `handoff` runs and passes)
        why = dict(re.findall(r"^test (\S+) \.\.\. ignored, (\S.*)$", rt.stdout, re.M))
        bad += [f"{tgt}: {n}: {x}" for n, x in sorted(v.items()) if x != "ok" and not (x == "ignored" and n in why)]
        if why: c.say(f"{tgt}: ignored with a reason, run by `handoff`: {', '.join(sorted(why))}")
    c.need(not bad, f"every test of the units done ({', '.join(done)}) and of the replayer passes: {len(bad)} do not", bad)
    no_todo(c, crate, set(u["modules"]), f"the unit's modules ({', '.join(u['modules'])})")
    annotation_scan(c, crate)  # holds from the skeleton on; a unit's code can break it (M45)
    verdicts, r, fixtures, ops = replay(crate)
    report_counts(c, fixtures)
    mism = [f"{f['chunk']} {f['fixture']}" for f in fixtures if f["result"] == "mismatch"]
    c.need(bool(fixtures) and not mism, f"replay: {len(mism)} mismatch in {len(fixtures)} fixtures", mism)
    pend = []
    for f in fixtures:
        if f["result"] != "pending" or f["chunk"] not in u["chunks"]: continue
        at = f.get("at", "")
        mod = os.path.basename(at.split(":")[0]).replace(".rs", "") if at else ""
        if mod not in later: pend.append(f"{f['chunk']} {f['fixture']}: todo!() at {at or 'no place reported'}")
    n_pend = sum(1 for f in fixtures if f["result"] == "pending" and f["chunk"] in u["chunks"])
    c.need(not pend, f"pending in the unit's chunks: {n_pend}, of which {len(pend)} do not reach a todo!() of a later unit", pend)
    control(c, crate, [ch for n in done for ch in us[n]["chunks"]])
    other = {f"cm6_{stem(x)}.rs" for n in names[len(done):] for x in us[n]["tests"]} | {f"written_{n}.rs" for n in names[len(done):]}
    later_chunks = {ch for n in names[len(done):] for ch in us[n]["chunks"]}
    mine = lambda p: p not in other and not any(p == f"replay/{ch}.rs" or p.startswith(f"replay/{ch}/") for ch in later_chunks)
    tests_unchanged(c, crate, args[2], mine, f"checks of {', '.join(done)} and the core")
    src = test_sources(crate)
    cases, found = ported(c, crate, {x for n in done for x in us[n]["tests"]}, src)
    tested = {b for r_ in cases if len(found.get(case_name(r_), [])) == 1 for b in r_["behaviors"]}
    bare = unnamed(c, crate, [ch for n in done for ch in us[n]["chunks"]], fixtures, covers(c, crate, src), tested)
    c.need(not bare, f"every behavior of the units done is named by a check that runs, or has every fixture excluded by type or pending: {len(bare)} are not (a written test with `// covers:`, or a question)", bare)
    # the checks of `checks` that do not ask for the skeleton, for a round on the checks after the code exists
    registry(c, crate, [ch for n in done for ch in us[n]["chunks"]], ops)
    literals(c, crate, cases, found)
    fmt(c)

def tree_checks(c, crate):
    """The checks of `handoff` that read the tree and hold at every commit after the hand-off (M45)."""
    annotation_scan(c, crate)
    src = test_sources(crate)
    mine, found = ported(c, crate, None, src)
    literals(c, crate, mine, found)
    named = covers(c, crate, src)
    no_todo(c, crate, None, "src/")
    allow = [p for p in ("lib.rs",) if os.path.exists(crate_dir(crate, "src", p)) and re.search(r"#!\[allow", read(crate_dir(crate, "src", p)))]
    c.need(not allow, "no crate-level allow in src/lib.rs")
    tests = crate_dir(crate, "tests")
    allow = [f for f in sorted(os.listdir(tests)) if f.endswith(".rs") and re.search(r"#!\[allow", read(os.path.join(tests, f)))] if os.path.isdir(tests) else []
    c.need(not allow, "no target-level allow in a test target of tests/", allow)
    # a source a clone lacks: a test's values or inputs cite a committed script or record, never a session's scratch;
    # a written test's script and its output go under docs/parity/<crate>/written/ (M68)
    scratch = [f"{os.path.relpath(os.path.join(d, f), ROOT)}:{i}" for d, _, fs in os.walk(crate_dir(crate)) if "/target" not in d
               for f in sorted(fs) if f.endswith((".rs", ".toml", ".md"))
               for i, l in enumerate(read(os.path.join(d, f)).split("\n"), 1) if ".scratch/" in l]
    c.need(not scratch, "no file of the crate names a .scratch/ path, which no clone holds: cite the committed script "
           "(docs/parity/<crate>/written/) or record (a conformance line, a decision) instead (M68)", scratch)
    return mine, found, named

def tree(c, crate, args):
    mine, found, named = tree_checks(c, crate)
    # every behavior named by a check that runs, with what the replay compares read from the committed
    # fixtures/no-counterpart.jsonl (a fixture it does not list is compared whole), which `handoff` holds equal to the
    # replay: a `// covers:` id dropped shows here at the run that drops it, not at the gates (M52)
    nc = spec(crate, "fixtures", "no-counterpart.jsonl")
    c.need(os.path.exists(nc), "fixtures/no-counterpart.jsonl exists")
    left = {(x["chunk"], x["id"]): x for x in rows(nc)} if os.path.exists(nc) else {}
    chunks = [ch for u in units(crate).values() for ch in u["chunks"]]
    got = []
    for ch in chunks:
        for f in rows(spec(crate, "fixtures", ch + ".jsonl")):
            x = left.get((ch, f["id"]))
            got.append({"chunk": ch, "fixture": f["id"], "result": x["compared"] if x else "equal", "left_out": x["reasons"] if x else []})
    tested = {b for r_ in mine if len(found.get(case_name(r_), [])) == 1 for b in r_["behaviors"]}
    bare = unnamed(c, crate, chunks, got, named, tested, quiet=True)
    c.need(not bare, f"every behavior is named by a check that runs, what the replay compares read from fixtures/no-counterpart.jsonl: {len(bare)} are not", bare)
    fmt(c)


IMP_ID = re.compile(r"\b[a-z]+\.imp\.\d+\b")

def row_gate(c, crate, args):
    """An improvement row's gates at its code commit while later rows of its batch are adopted without their code (the
    crate's plan.md "Improvement delta" step 3 item 4, Q207): fixtures/ copied under .scratch/row-gate/<crate>/, beside
    it an improvements.jsonl with each --later row `scheduled` and a decisions.jsonl with each row a --later row's
    `decisions` lists at its line of --floor (a row the floor lacks is left out), and `cargo test --features __test`
    with FERRUM_REPLAY_FIXTURES naming the copy. Fails unless the replay has no mismatch and nothing pending; each row
    given has every fixture of its improved file shown or left out whole for `type` or `char` (`shown_check`, Q208); and every failing test names a
    --later row in its `// covers:` or `// literal` comments and no other improvement row. Prints the tests that name a
    --later row and pass. With no row (a card's base, M71), it prints the failing tests and the rows each names as the
    block a card holds, its first line `Run at <commit>: <the command>`, and fails when a file `cargo test` reads
    differs from that commit in the working tree; with no row and no --later it only lists, and --floor may be left
    out (the general form outside a batch)."""
    given_ = bool(args) and not args[0].startswith("--")
    if "--floor" not in args and (given_ or "--later" in args): sys.exit("row-gate [<row>[,<row>]] --later <row>,... --floor <rev>")
    opt = lambda k: args[args.index(k) + 1] if k in args and args.index(k) + 1 < len(args) else ""
    given = [x for x in args[0].split(",") if x] if args and not args[0].startswith("--") else []
    later = [x for x in opt("--later").split(",") if x]
    floor = opt("--floor")
    d = spec(crate)
    imp = {r["id"]: r for r in rows(os.path.join(d, "raw", "improvements.jsonl"))}
    unknown = [r for r in given + later if r not in imp]
    c.need(not unknown, f"rows of raw/improvements.jsonl: {len(given) + len(later) - len(unknown)} of {len(given) + len(later)}", unknown)
    if unknown: return
    c.need(not set(given) & set(later), "no row is both given and --later", sorted(set(given) & set(later)))
    c.need(all(imp[r].get("status") == "adopted" for r in given + later), "every row given and --later is adopted",
           [r for r in given + later if imp[r].get("status") != "adopted"])
    copy = os.path.join(ROOT, ".scratch", "row-gate", crate, "fixtures")
    if os.path.exists(copy): shutil.rmtree(copy)
    shutil.copytree(os.path.join(d, "fixtures"), copy)
    with open(os.path.join(copy, "improvements.jsonl"), "w", encoding="utf-8") as f:
        for r in rows(os.path.join(d, "raw", "improvements.jsonl")):
            f.write(json.dumps(dict(r, status="scheduled") if r["id"] in later else r, ensure_ascii=False) + "\n")
    back = {dr for r in later for dr in imp[r].get("decisions") or []}
    tested = [f"crates/{crate}/", f"docs/parity/{crate}/fixtures/", f"docs/parity/{crate}/raw/"]
    if not given:
        dirty = subprocess.run(["git", "diff", "--name-only", "HEAD", "--", *tested], cwd=ROOT, capture_output=True, text=True).stdout.split()
        c.need(not dirty, f"the files cargo test reads are HEAD's (the block names the commit it ran at): {len(dirty)} differ", dirty)
    if not floor: floor = "HEAD"  # no --later: no decisions row is set back
    g = subprocess.run(["git", "show", f"{floor}:docs/parity/{crate}/raw/decisions.jsonl"], cwd=ROOT, capture_output=True, text=True)
    if g.returncode: sys.exit(f"git show {floor}:docs/parity/{crate}/raw/decisions.jsonl: {g.stderr.strip()}")
    then = {r["id"]: r for r in (json.loads(l) for l in g.stdout.split("\n") if l.strip())}
    out, put, dropped = [], [], []
    for r in rows(os.path.join(d, "raw", "decisions.jsonl")):
        if r["id"] not in back: out.append(r)
        elif r["id"] in then: out.append(then[r["id"]]); put.append(r["id"] + ("" if then[r["id"]] == r else " (rewritten since)"))
        else: dropped.append(r["id"])
    with open(os.path.join(copy, "decisions.jsonl"), "w", encoding="utf-8") as f:
        for r in out: f.write(json.dumps(r, ensure_ascii=False) + "\n")
    c.say(f"--later {later or 'none'} scheduled; decisions rows at {floor}: {put or 'none'}; rows {floor} lacks, left out: {dropped or 'none'}")
    for x in ("report.jsonl", "control.jsonl"):
        if os.path.exists(target(crate, x)): os.remove(target(crate, x))
    r = run(["cargo", "test", "-p", crate, "--features", "__test", "--no-fail-fast"], {"FERRUM_REPLAY_FIXTURES": copy})
    text = r.stdout + "\n" + r.stderr
    # libtest's verdicts, each with the target cargo was running: `Running tests/x.rs (...)` goes to stderr, so the
    # verdicts are read from stdout and the target of each from the order of the `Running` lines and result lines
    targets = [a or "doc-tests " + b for a, b in re.findall(r"^\s*(?:Running (\S+)|Doc-tests (\S+))", r.stderr, re.M)]
    blocks = re.split(r"(?m)^running \d+ tests?$", r.stdout)[1:]
    verdicts = []
    for i, b in enumerate(blocks):
        t = targets[i] if i < len(targets) else "?"
        for name, v in re.findall(r"^test (\S+) \.\.\. (ok|FAILED|ignored)", b, re.M): verdicts.append((t, name, v))
    c.need(len(blocks) == len(targets) and verdicts, f"cargo test: {len(targets)} targets, {len(verdicts)} tests read, exit {r.returncode}",
           [] if len(blocks) == len(targets) else [f"{len(blocks)} result blocks for {len(targets)} targets"] + text.strip().split("\n")[-6:])
    sources = {("tests/" + k): v for k, v in test_sources(crate).items()}
    for base_, _, files in os.walk(crate_dir(crate, "src")):
        for f in files:
            if f.endswith(".rs"): sources[os.path.relpath(os.path.join(base_, f), crate_dir(crate))] = read(os.path.join(base_, f))
    fns = {}
    for path, text_ in sources.items():
        for fn_ in functions(text_): fns.setdefault(fn_["name"], []).append((path, fn_))
    def named(t, name):
        """The improvement rows a test's comments name: the fn of that name in its target's files."""
        stem_ = "src/" if t.startswith("src/") else t[:-3] + "/" if t.endswith(".rs") else "?"
        cands = [(p, f) for p, f in fns.get(name.split("::")[-1], []) if p == t or p.startswith(stem_)]
        if len(cands) != 1: return None
        return set(IMP_ID.findall(" ".join(x for x in cands[0][1]["comments"] if re.match(r"//\s*(covers:|literal)", x))))
    failed = [(t, n) for t, n, v in verdicts if v == "FAILED"]
    unread, bad, listing = [], [], []
    for t, n in failed:
        ids = named(t, n)
        if ids is None: unread.append(f"{t} {n}: no single fn of that name in the target's files"); continue
        listing.append(f"{t} {n}: {sorted(ids) or 'no improvement row'}")
        if not (ids & set(later)) or ids - set(later): bad.append(f"{t} {n}: names {sorted(ids) or 'no improvement row'}")
    c.need(not unread, f"each failing test found in its target's files: {len(failed) - len(unread)} of {len(failed)}", unread)
    if given:
        c.need(not bad, f"every failing test names a --later row and no other improvement row: {len(failed) - len(bad)} of {len(failed)}", bad)
    else:
        head = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
        c.say("")
        c.say(f"Run at {head}: python3 tools/impl_check.py {crate} row-gate {' '.join(args)}".rstrip())
        c.say(f"tests that fail at {head}, with the improvement rows each names: {len(failed)}")
        for l in listing: c.say("        " + l)
        c.say("")
        if later: c.need(not bad, f"every failing test names a --later row and no other improvement row: {len(failed) - len(bad)} of {len(failed)}", bad)
    passing = [f"{t} {n}: {sorted(ids)}" for t, n, v in verdicts if v == "ok" for ids in [named(t, n) or set()] if ids & set(later)]
    c.say(f"tests that name a --later row and pass: {len(passing)}")
    for l in passing: c.say("        " + l)
    rep = [x for x in rows(target(crate, "report.jsonl")) if "fixture" in x] if os.path.exists(target(crate, "report.jsonl")) else []
    off = [f"{x['chunk']}:{x['fixture']} {x['result']}" + (f" ({x['improved']})" if x.get("improved") else "") for x in rep if x["result"] in ("mismatch", "pending")]
    c.need(bool(rep) and not off, f"the replay: {len(rep)} fixtures reported, {len(off)} mismatch or pending", off)
    seen = collections.Counter(x["improved"] for x in rep if x.get("improved") and x["result"] not in ("none", "pending"))
    c.need(not set(seen) & set(later), f"no fixture compared with a --later row's improved output: {dict(seen)}", sorted(set(seen) & set(later)))
    lists = shown_lists(crate)
    for row in given: shown_check(c, crate, rep, row, lists)


LEFT_OUT_WHOLE = ("type", "char")  # rules that leave out an input whatever the row: D12, D1 (Q208)


def left_out_whole_ok(x):
    """A fixture the replay leaves out whole (`none`) for a rule that leaves out its input whatever the row: its first
    reason `type` or `char`, and every reason one of those or `flow` or `error` (plan.md "Improvement delta" step 3
    item 4, *What an improved fixture shows*, Q208). A decision row among the reasons fails it."""
    rs = [e.get("reason") for e in x.get("left_out", [])]
    return x["result"] == "none" and bool(rs) and rs[0] in LEFT_OUT_WHOLE and set(rs) <= {"type", "char", "flow", "error"}


def shown_lists(crate):
    """{row: (commit, file, [chunk:id])} from every conformance/delta/<dir>/shown.jsonl; a row in two files fails."""
    out, d = {}, spec(crate, "conformance", "delta")
    for sub in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        f = os.path.join(d, sub, "shown.jsonl")
        if not os.path.exists(f): continue
        for r in rows(f):
            if r["row"] in out: sys.exit(f"{r['row']}: in two shown lists, {out[r['row']][1]} and {os.path.relpath(f, ROOT)}")
            out[r["row"]] = (r["commit"], os.path.relpath(f, ROOT), r["shown"])
    return out


def shown_check(c, crate, rep, row, lists):
    """Each fixture of the row's improved file is shown (in its shown list, compared, no mismatch) or left out whole
    for `type` or `char` (`left_out_whole_ok`); a compared fixture its list lacks shows nothing of the row and fails."""
    imp = [f"{x['chunk']}:{x['id']}" for x in rows(spec(crate, "fixtures", "improved", row + ".jsonl"))]
    if not imp: c.need(True, f"{row}: its improved file holds no fixture"); return
    if row not in lists: c.need(False, f"{row}: {len(imp)} improved fixtures and no shown list (conformance/delta/<batch dir>/shown.jsonl)"); return
    at, f, shown = lists[row]
    by = {f"{x['chunk']}:{x['fixture']}": x for x in rep}
    ok_shown, ok_whole, bad = 0, 0, []
    for k in imp:
        x = by.get(k)
        if x is None: bad.append(f"{k}: not reported"); continue
        why = ",".join(str(e.get("reason")) for e in x.get("left_out", []))
        if x["result"] == "mismatch": bad.append(f"{k}: mismatch")
        elif x["result"] in ("equal", "part"):
            if k in shown: ok_shown += 1
            else: bad.append(f"{k}: {x['result']}, not in the shown list of {at}: it shows nothing of the row")
        elif left_out_whole_ok(x):
            if k in shown: bad.append(f"{k}: left out whole ({why}), and shown at {at}")
            else: ok_whole += 1
        else: bad.append(f"{k}: {x['result']}" + (f", left out for {why}" if why else ""))
    c.need(not bad, f"{row}: {ok_shown} shown (list of {at}, {len(shown)}), {ok_whole} left out whole for type or char, of {len(imp)}", bad)


def shown_step(c, crate, args):
    """The fixtures each row of a batch shows (Q208): the replay of the tree as it is, the rows adopted and their code
    not in, and per row the fixtures of its improved file that the crate mismatches; one line per row,
    {row, commit, shown}, to docs/parity/<crate>/conformance/delta/<dir>/shown.jsonl. Fails on a fixture of an improved
    file that is neither a mismatch nor left out whole for `type` or `char`."""
    if len(args) != 2: sys.exit("shown <batch dir> <row>,<row>,...")
    sub, want = args[0], [x for x in args[1].split(",") if x]
    imp = {r["id"]: r for r in rows(spec(crate, "raw", "improvements.jsonl"))}
    c.need(all(imp.get(r, {}).get("status") == "adopted" for r in want), "every row is adopted", [r for r in want if imp.get(r, {}).get("status") != "adopted"])
    _, r, rep, _ = replay(crate)
    c.need(bool(rep), f"the replay: {len(rep)} fixtures reported (exit {r.returncode})")
    by = {f"{x['chunk']}:{x['fixture']}": x for x in rep}
    head = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    lines = []
    for row in want:
        keys = [f"{x['chunk']}:{x['id']}" for x in rows(spec(crate, "fixtures", "improved", row + ".jsonl"))]
        got = [k for k in keys if by.get(k, {}).get("result") == "mismatch" and by[k].get("improved") == row]
        whole = [k for k in keys if k in by and left_out_whole_ok(by[k])]
        other = [f"{k}: {by[k]['result'] if k in by else 'not reported'}" for k in keys if k not in got and k not in whole]
        c.need(not other, f"{row}: {len(got)} shown, {len(whole)} left out whole for type or char, of {len(keys)}", other)
        lines.append({"row": row, "commit": head, "shown": got})
    out = spec(crate, "conformance", "delta", sub)
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "shown.jsonl"), "w", encoding="utf-8") as f:
        for l in lines: f.write(json.dumps(l, ensure_ascii=False) + "\n")
    c.say(f"written {os.path.relpath(os.path.join(out, 'shown.jsonl'), ROOT)} at {head}")


def improved_counts(c, crate, got):
    """Per adopted row of raw/improvements.jsonl, each fixture of fixtures/improved/<row>.jsonl shown or left out whole
    for `type` or `char` (`shown_check`, the crate's plan.md "Improvement delta" step 3 item 4, Q208)."""
    p = spec(crate, "raw", "improvements.jsonl")
    adopted = [r["id"] for r in rows(p) if r.get("status") == "adopted"] if os.path.exists(p) else []
    lists = shown_lists(crate)
    seen = collections.Counter(f["improved"] for f in got if f.get("improved") and f["result"] not in ("none", "pending"))
    c.say(f"fixtures compared with an improved output, per adopted row: {dict(seen) or 'none'} ({len(adopted)} rows adopted)")
    for row in adopted:
        f = spec(crate, "fixtures", "improved", row + ".jsonl")
        if not os.path.exists(f): c.need(False, f"{row}: adopted, and fixtures/improved/{row}.jsonl does not exist: its count has no file to equal"); continue
        shown_check(c, crate, got, row, lists)
    other = {r: n for r, n in seen.items() if r not in adopted}
    c.need(not other, f"fixtures compared with the output of a row not adopted: {other or 'none'}")


def handoff(c, crate, args):
    if len(args) < 2 or args[0] != "--since": sys.exit("handoff --since <unit>=<its checks commit>,...")
    us = units(crate)
    since = dict(x.split("=") for x in args[1].split(","))
    if set(since) != set(us): sys.exit(f"--since needs every unit: {', '.join(us)}")
    cargo(c, "cargo build", ["build", "--workspace"])
    cargo(c, "cargo clippy", ["clippy", "--workspace", "--all-targets"])
    cargo(c, "cargo test (build)", ["test", "--workspace", "--no-run"])
    t = run(["cargo", "test", "--workspace", "--no-fail-fast"])
    failed = re.findall(r"^test (\S+) \.\.\. FAILED", t.stdout, re.M)
    c.need(t.returncode == 0 and not failed, f"cargo test: exit {t.returncode}, {len(failed)} failed", failed)
    # an ignored test is a check that runs here too: each gives its reason, and all run in a release build, one at a
    # time, since a test is ignored for the memory or the time it needs (M52)
    ignored = re.findall(r"^test (\S+) \.\.\. ignored(?:, (.*))?$", t.stdout, re.M)
    why = [n for n, w in ignored if not w.strip()]
    c.need(not why, f"ignored tests: {len(ignored)}, {len(why)} without a reason (`#[ignore = \"<what it needs>\"]`)", [f"{n}: {w or 'no reason'}" for n, w in ignored])
    if ignored:
        t0 = time.time()
        ti = run(["cargo", "test", "--workspace", "--release", "--tests", "--no-fail-fast", "--", "--ignored", "--test-threads=1"])
        v = dict(re.findall(r"^test (\S+) \.\.\. (ok|FAILED)", ti.stdout, re.M))
        bad = [f"{n}: {v.get(n, 'not run')}" for n, _ in ignored if v.get(n) != "ok"]
        c.need(ti.returncode == 0 and not bad, f"the ignored tests in a release build, one at a time: exit {ti.returncode}, {len(ignored) - len(bad)} of {len(ignored)} pass, {time.time() - t0:.0f} s with the build", bad)
    mine, found, named = tree_checks(c, crate)
    verdicts, r, fixtures, ops = replay(crate)
    report_counts(c, fixtures)
    save_full(crate)
    chunks = [ch for u in us.values() for ch in u["chunks"]]
    total = sum(len(rows(spec(crate, "fixtures", ch + ".jsonl"))) for ch in chunks)
    got = [f for f in fixtures if f["chunk"] in chunks]
    bad = [f"{f['chunk']} {f['fixture']}: {f['result']}" for f in got if f["result"] in ("mismatch", "pending")]
    c.need(len(got) == total and r.returncode == 0 and not bad, f"replay: {len(got)} of {total} fixtures reported, exit {r.returncode}, {len(bad)} mismatch or pending", bad)
    improved_counts(c, crate, got)
    registry(c, crate, chunks, ops)
    lang_cases(c, crate, fixtures)
    control(c, crate, chunks)
    error_entries(c, crate, got)
    # what is left out is the committed file
    nc = spec(crate, "fixtures", "no-counterpart.jsonl")
    tracked = run(["git", "ls-files", "--error-unmatch", os.path.relpath(nc, REPO)]).returncode == 0 if ROOT == REPO else os.path.exists(nc)
    c.need(tracked, "fixtures/no-counterpart.jsonl is committed")
    if os.path.exists(nc):
        want = {(x["chunk"], x["id"]): x["compared"] for x in rows(nc)}
        have = {(f["chunk"], f["fixture"]): f["result"] for f in got if f["result"] in ("part", "none")}
        off = sorted(f"{k[0]} {k[1]}: file {want.get(k)}, run {have.get(k)}" for k in set(want) | set(have) if want.get(k) != have.get(k))
        c.need(not off, f"what the replayer leaves out equals no-counterpart.jsonl: {len(want)} entries, {len(off)} differ", off)
        left_out_groups(c, nc)
    # decision rows that state a condition
    met = collections.defaultdict(set)
    for f in got:
        for d in f.get("decisions", []): met[d].add(f"{f['chunk']}:{f['fixture']}")
    off = []
    cond = [d for d in rows(spec(crate, "raw", "decisions.jsonl")) if "Condition for the replayer" in d["decision"]]
    for d in cond:
        if met[d["id"]] != set(d["fixtures"]):
            row_only, run_only = sorted(set(d["fixtures"]) - met[d["id"]]), sorted(met[d["id"]] - set(d["fixtures"]))
            off.append(f"{d['id']}: row lists {len(d['fixtures'])}, the replayer met it in {len(met[d['id']])}; only in the row {len(row_only)} {row_only}, only in the run {len(run_only)} {run_only}")
    c.need(not off, f"decision rows that state a condition: {len(cond)}, the fixtures in which the replayer met each equal its list: {len(cond) - len(off)}", off)
    # every behavior named by a check that runs
    tested = {b for r_ in mine if len(found.get(case_name(r_), [])) == 1 for b in r_["behaviors"]}
    bare = unnamed(c, crate, chunks, got, named, tested)
    c.need(not bare, f"every behavior is named by a check that runs: {len(bare)} are not", bare)
    # what names each behavior, for tools/conf_check.py g10: {behavior: [fixture <id> <result> | ported | covers]}
    res, by = {(f["chunk"], f["fixture"]): f["result"] for f in got}, collections.defaultdict(list)
    for ch in chunks:
        for f in rows(spec(crate, "fixtures", ch + ".jsonl")):
            if res.get((ch, f["id"])) in ("equal", "part"):
                for b in f["behaviors"]: by[b].append(f"fixture {f['id']} {res[(ch, f['id'])]}")
    for b in tested: by[b].append("ported")
    for b in named: by[b].append("covers")
    for b, why in ACCEPTED.items(): by[b].append(why)
    with open(target(crate, "named.json"), "w", encoding="utf8") as fh: json.dump(by, fh, sort_keys=True)
    # checks unchanged since their unit's code
    names = list(us)
    for n in names:
        u = us[n]
        files = {f"cm6_{stem(x)}.rs" for x in u["tests"]} | {f"written_{n}.rs"}
        mine_ = lambda p, files=files, u=u: p in files or any(p == f"replay/{ch}.rs" or p.startswith(f"replay/{ch}/") for ch in u["chunks"])
        tests_unchanged(c, crate, since[n], mine_, f"checks of {n}")
    all_chunks = set(chunks)
    unit_files = {f"cm6_{stem(x)}.rs" for u in us.values() for x in u["tests"]} | {f"written_{n}.rs" for n in us}
    core_ = lambda p: p not in unit_files and not any(p == f"replay/{ch}.rs" or p.startswith(f"replay/{ch}/") for ch in all_chunks)
    tests_unchanged(c, crate, since[names[0]], core_, "the replayer's core and shared test files (since the first unit's checks commit)")
    tp = os.path.join(ROOT, "THIRD-PARTY-NOTICES.md")
    c.need(os.path.exists(tp) and "find-cluster-break" in read(tp), "THIRD-PARTY-NOTICES.md holds the notice of @marijn/find-cluster-break")
    refs = subprocess.run([sys.executable, os.path.join("tools", "check_refs.py"), "docs", ".claude", "tools", "--quiet"], cwd=REPO, capture_output=True, text=True)
    fmt(c)
    c.need(refs.returncode == 0, "tools/check_refs.py clean", (refs.stdout + refs.stderr).strip().split("\n")[-5:] if refs.returncode else [])


def main():
    global ROOT
    if sys.argv[1:2] in (['-h'], ['--help']):  # the docstring is the usage (tools/README.md)
        print(__doc__)
        sys.exit(0)
    argv = sys.argv[1:]
    if "--root" in argv:
        i = argv.index("--root"); ROOT = os.path.abspath(argv[i + 1]); del argv[i:i + 2]
    steps = {"skeleton": skeleton, "core": core, "checks": checks, "code": code, "handoff": handoff, "tree": tree, "control": control_run, "left-out-diff": left_out_diff, "no-counterpart-row": no_counterpart_row, "row-gate": row_gate, "shown": shown_step}
    if len(argv) < 2 or argv[1] not in steps:
        print(__doc__); return 2
    c = Check()
    steps[argv[1]](c, argv[0], argv[2:])
    return c.end()


if __name__ == "__main__":
    sys.exit(main())
