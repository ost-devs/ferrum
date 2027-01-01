#!/usr/bin/env python3
"""A run of a crate's conformance gates, each committed as it ends (M84, M85, docs/workflow/README.md §5 "Gates runs").

    python3 tools/gates.py <crate> <run> [--at <commit>] [--print] [--args <gate> "<more args>"] ... <gate> ...

<run> is the directory of the outputs under docs/parity/<crate>/conformance/ (`delta/step4a`). The gates run in the
order given, always in a tree of `tools/at_commit.py` at the commit the outputs name (M94): --at's, or else HEAD's
without this run's own `gates(...)` commits, under the run's scratch directory .scratch/conformance/<crate>/gates/<run>/wt,
removed at the end; so a merge into the main tree while a gate runs never reaches what it reads. When the run has no
handoff, target/replay/<crate>/full.jsonl and its stamp full.json are copied in from the main tree, for `items` to read
under the stamp's check. At each gate's end the tree's HEAD must still be that commit, its crates/ clean and its tools/
as at_commit left them, or the gate fails. As each gate ends, its output
`<run>/<gate>.txt` (first line: the gate, the commit and the exit) and its row of conformance/README.md are written and
committed, with nothing else; so an exit or a lost session loses at most the gate that was running. A gate whose
output at HEAD already names the same commit with exit 0 is skipped. A gate that fails is committed with its failure
and stops the run (exit 1): nothing after it runs, and nothing it would have copied is left from an earlier run (the
c218e4d escape: a copy of an earlier summary stood for a failed run).

A gate is `<name>` or `<label>=<name>` (the label names its output, for two gates of one name). `--args <gate> "..."`
adds arguments to the main command of the gate of that label. --print lists every command and runs nothing.

Gates: handoff (its full replay kept as report.jsonl), against, g5 (with g5-decisions.jsonl), g6, g9, g10, tests,
items, tree, src-readme (rustdoc, ferrum_pub, src_readme --check), panics-reach, coverage (the suite, then the
#[ignore]d tests into the same report, M54; coverage-report.txt), g8 (cargo bench, cm6, conf_check g8 --growth; alone
on the machine; the raw times kept as <label>-rust.jsonl and <label>-cm6.jsonl), mutation (cargo mutants -j 2, opt-level 1), mutation-release (-j 1, release, with the #[ignore]d
tests; give it a --config by --args), timeouts (the mutants `mutants-missed --timeouts` leaves `timeout`, run again,
first at 600 s, then at the limit mutants-missed.md names: M26, M86), mutants-missed (over every mutation directory
of the run and its reruns; mutants-missed.md).

A mutation gate keeps cargo mutants' directory under the scratch directory and commits its outcomes (the names in
caught.txt, missed.txt, timeout.txt, unviable.txt, under <run>/<label>/) and `<label>.dirs`, the directories that hold
its outcomes. When its directory holds outcomes and its output is not committed (a pass cut short), it runs only the
mutants cargo mutants lists that the outcomes lack, into a new directory named in `<label>.dirs`. (cargo-mutants 27.1.0
lists, beside the names an `examine_re` config of exact names gives, every `delete field` mutant of the crate (14 at
c7a83af): a resumed pass may run those again.)
"""
import datetime, hashlib, json, os, re, shlex, shutil, subprocess, sys, tempfile, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NIGHTLY = "nightly-2026-11-23"  # the dated nightly of coverage, its one home (docs/workflow/README.md §5 "Versions")
OUTCOMES = ("caught", "missed", "timeout", "unviable")
# cargo mutants copies the source tree once per job, and by default copies what .gitignore names: .scratch/ (24 GB,
# 74,184 files at delta/step4a) filled $TMPDIR at the second copy and cut the mutation gate with exit 1
NO_IGNORED = ("--gitignore", "true")
WHAT = {
    "handoff": "The parts of G1 to G4 and G9 that the hand-off runs; report.jsonl is its full replay",
    "against": "G4's patched rows: the improved fixtures against the patched cm6",
    "g5": "G5's kept cases replayed; g5-decisions.jsonl the decisions it read",
    "g6": "G6 as a join", "g9": "G9's dependency tree, licenses and phone builds", "g10": "G10 as a join",
    "tests": "The tests' labels, the removed tests and the lines that cite them (Q222, Q227)",
    "items": "Each item's verdict as derived from its lines", "tree": "The crate's tree checks",
    "src-readme": "crates/<crate>/src/README.md against the doc comments (M72)",
    "panics-reach": "Each panic site with the public functions that reach it",
    "coverage": "G2's coverage with the #[ignore]d tests in the same report (M54); coverage-report.txt the report",
    "g8": "G8's timed run and its growth check",
    "mutation": "cargo mutants over what the config names; the outcomes under its directory",
    "mutation-release": "cargo mutants in release with the #[ignore]d tests; the outcomes under its directory",
    "timeouts": "The timeouts not sorted as hangs, run again (M26, M86)",
    "mutants-missed": "The mutants no check killed, the timeouts sorted; mutants-missed.md",
}


def sh(cmd, cwd, env=None, out=None):
    e = dict(os.environ, **(env or {}))
    if out is None:
        return subprocess.run(cmd, cwd=cwd, env=e, shell=isinstance(cmd, str))
    return subprocess.run(cmd, cwd=cwd, env=e, shell=isinstance(cmd, str), stdout=out, stderr=subprocess.STDOUT)


def show(s):
    """A command or path as the record keeps it: from the repository root, never this machine's paths."""
    return s.replace(ROOT + "/", "").replace(tempfile.gettempdir(), "$TMPDIR")


def git(*a, cwd=ROOT):
    return subprocess.run(["git", *a], cwd=cwd, capture_output=True, text=True)


class Run:
    def __init__(self, crate, run, at, extra, printing):
        self.crate, self.run, self.extra, self.printing = crate, run, extra, printing
        self.head = git("rev-parse", "--short", "HEAD").stdout.strip()
        read = at
        if not read:  # the commit the gates read at HEAD: HEAD before this run's own commits of its outputs
            log = git("log", "--format=%h %s", "-n", "200").stdout.split("\n")
            read = next(l.split(" ", 1)[0] for l in log if l and not l.split(" ", 1)[1].startswith(f"gates({crate}): {run} "))
        self.commit = git("rev-parse", "--short", read).stdout.strip()
        self.scratch = os.path.join(ROOT, ".scratch", "conformance", crate, "gates", run)
        # cargo mutants copies the tree into TMPDIR: a TMPDIR inside the tree copies itself without end
        self.tmp = os.path.join(tempfile.gettempdir(), f"gates-{crate}")
        self.out = os.path.join(ROOT, "docs", "parity", crate, "conformance", run)
        self.readme = os.path.join(ROOT, "docs", "parity", crate, "conformance", "README.md")
        self.tree = os.path.join(self.scratch, "wt")  # always a tree of its own (M94)
        self.at = at
        self.full = git("rev-parse", self.commit).stdout.strip()
        self.tools_sum = None

    def tools_digest(self):
        h = hashlib.sha256()
        base = os.path.join(self.tree, "tools")
        for d, ds, fs in os.walk(base):  # not sorted(os.walk()): that walks whole before the pruning, __pycache__ included
            ds[:] = sorted(x for x in ds if x != "__pycache__")
            for f in sorted(fs):
                p = os.path.join(d, f); h.update(os.path.relpath(p, base).encode() + b"\0" + open(p, "rb").read() + b"\0")
        return h.hexdigest()

    def tree_moved(self):
        """What moved in the run's tree since at_commit made it: its HEAD, a change under crates/, its tools/ (M94)."""
        why = []
        head = git("rev-parse", "HEAD", cwd=self.tree).stdout.strip()
        if head != self.full: why.append(f"the tree's HEAD is {head[:7] or 'unreadable'}, not {self.commit}")
        st = git("status", "--porcelain", "--", "crates", cwd=self.tree).stdout.strip()
        if st: why.append("crates/ changed in the tree:\n" + st)
        if self.tools_sum and self.tools_digest() != self.tools_sum: why.append("tools/ changed in the tree since at_commit copied it")
        return why

    def rel(self, p):
        return os.path.relpath(p, ROOT)

    def abs(self, p):
        return os.path.join(ROOT, p)

    # -- the commands of each gate: a list of steps (label of the step, command, env, allowed exits)
    def steps(self, label, name):
        c, x = self.crate, shlex.split(self.extra.get(label, ""))
        py = lambda *a: ["python3", *a]
        one = lambda cmd: [(label, cmd + x, {}, {0})]
        if name == "handoff": return one(py("tools/impl_check.py", c, "handoff"))
        if name == "against": return one(py("tools/oracle_patch.py", c, "against"))
        if name == "g5": return one(py("tools/oracle_fresh.py", c, "--replay-only"))
        if name in ("g6", "g9", "g10", "tests", "items"): return one(py("tools/conf_check.py", c, name))
        if name == "tree": return one(py("tools/impl_check.py", c, "tree"))
        if name == "panics-reach": return one(py("tools/conf_check.py", c, "panics", "--reach"))
        if name == "src-readme":
            pub = os.path.join(self.scratch, "pub.jsonl")
            return [(label + "-rustdoc", ["cargo", "rustdoc", "-p", c, "--", "-Z", "unstable-options", "--output-format", "json"],
                     {"RUSTC_BOOTSTRAP": "1"}, {0}),
                    (label + "-pub", f"python3 tools/ferrum_pub.py target/doc/{c.replace('-', '_')}.json crates/{c} > {shlex.quote(pub)}", {}, {0}),
                    (label, py("tools/src_readme.py", c, pub, "--check") + x, {}, {0})]
        if name == "coverage":
            v = os.path.join(self.scratch, label)
            cov = ["cargo", f"+{NIGHTLY}", "llvm-cov"]
            return [(label + "-clean", cov + ["clean", "--workspace"], {}, {0}),
                    (label + "-suite", cov + ["-p", c, "--features", "__test", "--no-fail-fast", "--branch", "--no-report"], {}, {0}),
                    (label + "-ignored", ["timeout", "2700"] + cov + ["-p", c, "--features", "__test", "--no-fail-fast", "--branch",
                     "--no-report", "--", "--ignored", "--test-threads=1"], {}, {0}),
                    (label + "-report", f"mkdir -p {shlex.quote(v)} && " + " ".join(cov) + f" report -p {c} --branch --show-missing-lines > {shlex.quote(v)}/report.txt"
                     + " && " + " ".join(cov) + f" report -p {c} --branch --json > {shlex.quote(v)}/report.json", {}, {0}),
                    (label, py("tools/conf_check.py", c, "coverage", v) + x, {}, {0})]
        if name == "g8":
            return [(label + "-rust", ["cargo", "bench", "-q", "-p", c, "--bench", "g8"], {}, {0}),
                    (label + "-cm6", ["npx", "--yes", "tsx", "--tsconfig", f".harness/{c.split('-', 1)[1]}/tsconfig.json",
                                      f"docs/parity/{c}/bench/g8.ts"], {}, {0}),
                    (label, py("tools/conf_check.py", c, "g8", "--sizes", "n,10n,100n", "--growth") + x, {}, {0})]
        if name in ("mutation", "mutation-release"):
            base = ["cargo", "mutants", "-p", c, "--features", "__test", *NO_IGNORED]
            if name == "mutation": return [(label, base + ["-j", "2"] + x, {"CARGO_PROFILE_TEST_OPT_LEVEL": "1"}, {0, 2, 3})]
            return [(label, base + ["-j", "1", "--profile", "release", "--cargo-test-arg=--", "--cargo-test-arg=--include-ignored"] + x,
                     {}, {0, 2, 3})]
        if name in ("timeouts", "mutants-missed"): return [(label, None, {}, {0})]  # built when they run, from the dirs
        sys.exit(f"gates.py: no gate {name!r}")

    # -- what is committed
    def header(self, label, code):
        return f"# tools/gates.py {self.crate} {self.run} {label}, at {self.commit}, exit {code}\n"

    def done(self, label):
        p = self.rel(os.path.join(self.out, label + ".txt"))
        first = git("show", f"HEAD:{p}").stdout.split("\n", 1)[0]
        return first == self.header(label, 0).rstrip("\n")

    def row(self, label, name, cmds, files):
        t = open(self.readme, encoding="utf8").read().split("\n")
        key = f"| `{self.run}/{label}.txt`"
        shown = ", ".join(f"`{self.run}/{os.path.relpath(f, self.out)}`" for f in files if not f.endswith(label + ".txt"))
        date = datetime.date.today().isoformat()
        cell = "; ".join(f"`{cmd}`" for cmd in cmds)
        new = (f"{key}{', and ' + shown if shown else ''} | By `python3 tools/gates.py {self.crate} {self.run} … {label}` "
               f"at {self.commit}, {date}: {cell} | {WHAT.get(name, name)} |")
        i = next((n for n, l in enumerate(t) if l.startswith(key)), None)
        if i is None:  # after the table's last row
            i = max(n for n, l in enumerate(t) if l.startswith("| ")) + 1
            t.insert(i, new)
        else:
            t[i] = new
        open(self.readme, "w", encoding="utf8").write("\n".join(t))

    def commit_gate(self, label, files, code):
        paths = [self.rel(f) for f in files] + [self.rel(self.readme)]
        git("add", "--", *paths)
        if not git("diff", "--cached", "--quiet", "--", *paths).returncode: return  # the same output as committed
        # the session's own attribution, read from its last commit that has one: a name written here outlived its model
        by = git("log", "-1", "--grep=^Co-Authored-By: ", "--format=%(trailers:key=Co-Authored-By)").stdout.strip()
        r = git("commit", "-q", "-m", f"gates({self.crate}): {self.run} {label} at {self.commit}, exit {code}"
                + (f"\n\n{by}" if by else ""), "--", *paths)
        if r.returncode: print(r.stdout + r.stderr, file=sys.stderr); sys.exit(f"gates.py: the commit of {label} failed")

    # -- running
    def mutation_dirs(self, label):
        p = os.path.join(self.out, label + ".dirs")
        return [l for l in open(p).read().split("\n") if l and not l.startswith("#")] if os.path.exists(p) else []

    def is_rerun(self, label):
        p = os.path.join(self.out, label + ".dirs")
        return os.path.exists(p) and open(p).read().startswith("# rerun")

    def names_done(self, dirs):
        got = set()
        for d in dirs:
            for o in OUTCOMES:
                f = os.path.join(ROOT, d, "mutants.out", o + ".txt")
                if os.path.exists(f): got |= {l for l in open(f).read().split("\n") if l}
        return got

    def exact_config(self, names, path, why):
        with open(path, "w", encoding="utf8") as fh:
            fh.write(f"# written by tools/gates.py: {why}, one exact name each\nexamine_re = [\n")
            for n in names: fh.write("  " + json.dumps("^" + re.escape(n) + "$") + ",\n")
            fh.write("]\n")

    def run_mutation(self, label, cmd, env, ok, log):
        dirs = self.mutation_dirs(label)
        first = os.path.join(self.scratch, label)
        if not dirs and os.path.isdir(os.path.join(first, "mutants.out")): dirs = [self.rel(first)]
        if dirs:  # a pass cut short: only the mutants its outcomes lack
            lst = subprocess.run(cmd + ["--list"], cwd=self.tree, capture_output=True, text=True, env=dict(os.environ, **env))
            want = [l for l in lst.stdout.split("\n") if l]
            got = self.names_done(dirs)
            rest = [n for n in want if n not in got]
            log.write(f"## resumed: {len(want)} mutants listed, {len(want) - len(rest)} with an outcome in {', '.join(dirs)}\n")
            if not rest: return 0, dirs
            d = os.path.join(self.scratch, f"{label}.{len(dirs) + 1}")
            cfg = d + ".toml"; os.makedirs(self.scratch, exist_ok=True)
            self.exact_config(rest, cfg, f"the mutants of {label} its earlier directories hold no outcome of")
            cmd = [a for a in cmd if a]
            i = cmd.index("--config") if "--config" in cmd else None
            cmd = (cmd[:i] + cmd[i + 2:] if i is not None else cmd) + ["--config", cfg]
        else:
            d = first
        shutil.rmtree(d, ignore_errors=True); os.makedirs(self.tmp, exist_ok=True)
        full = cmd + ["--output", d]
        log.write(show(f"## {' '.join(shlex.quote(a) for a in full)}\n")); log.flush()
        code = sh(full, self.tree, {"TMPDIR": self.tmp, **env}, log).returncode
        dirs = [x for x in dirs if self.names_done([x])]  # a directory of a failed start holds no outcome
        return (0 if code in ok else code), dirs + [self.rel(d)]

    def all_mutation_dirs(self):
        ds = []
        for f in sorted(os.listdir(self.out)) if os.path.isdir(self.out) else []:
            if f.endswith(".dirs") and not f.startswith("timeouts") and not self.is_rerun(f[:-5]): ds += self.mutation_dirs(f[:-5])
        return ds

    def rerun_dirs(self):
        """A release pass first (it runs its mutants again with the #[ignore]d tests, as run.sh's mutation-ctl), then the timeouts."""
        ds = []
        for f in sorted(os.listdir(self.out)) if os.path.isdir(self.out) else []:
            if f.endswith(".dirs") and self.is_rerun(f[:-5]): ds += self.mutation_dirs(f[:-5])
        return ds + self.mutation_dirs("timeouts")

    def run_timeouts(self, label, log):
        # timeouts.dirs holds only the passes this gate runs: rerun_dirs() adds them after the release passes, and a
        # release pass written there too went twice to mutants-missed, the second as the longer limit's (M26)
        base, reruns, mine = self.all_mutation_dirs(), self.rerun_dirs(), self.mutation_dirs("timeouts")
        done = len(mine)
        md = os.path.join(self.tree, ".scratch", "conformance", self.crate, "mutants-missed.md")
        for k in range(done, 2):
            cfg = os.path.join(self.scratch, f"timeouts-{k + 1}.toml")
            args = ["python3", "tools/conf_check.py", self.crate, "mutants-missed", *map(self.abs, base)]
            for r in reruns: args += ["--rerun", self.abs(r)]
            args += ["--timeouts", cfg]
            log.write(show(f"## {' '.join(args)}\n")); log.flush()
            if os.path.exists(md): os.remove(md)
            code = sh(args, self.tree, None, log).returncode
            if code: return code, mine
            names = [l for l in open(cfg).read().split("\n") if l.startswith("  \"")]
            if not names: log.write("## no timeout left to run again\n"); break
            limit = "600"
            if k:
                m = re.search(r"run again at ([0-9,]+) s", open(md).read())
                limit = m.group(1).replace(",", "") if m else "3000"
            d = os.path.join(self.scratch, f"timeouts-{k + 1}"); shutil.rmtree(d, ignore_errors=True)
            os.makedirs(self.tmp, exist_ok=True)
            cmd = ["cargo", "mutants", "-p", self.crate, "--features", "__test", *NO_IGNORED, "--config", cfg, "-j", "2", "--timeout", limit, "--output", d]
            log.write(show(f"## {' '.join(cmd)}\n")); log.flush()
            code = sh(cmd, self.tree, {"TMPDIR": self.tmp, "CARGO_PROFILE_TEST_OPT_LEVEL": "1"}, log).returncode
            if code not in (0, 2, 3): return code, mine
            reruns, mine = reruns + [self.rel(d)], mine + [self.rel(d)]
        return 0, mine

    def gate(self, label, name):
        steps = self.steps(label, name)
        if self.printing:
            for s, cmd, env, _ in steps:
                pre = " ".join(f"{k}={v}" for k, v in env.items())
                body = cmd if isinstance(cmd, str) else " ".join(shlex.quote(a) for a in cmd) if cmd else f"({name}: built from the run's mutation directories)"
                print(show(f"{label}: {pre + ' ' if pre else ''}{body}"))
            return 0
        if self.done(label):
            print(f"{label}: committed at {self.commit} with exit 0, skipped"); return 0
        os.makedirs(self.out, exist_ok=True); os.makedirs(self.scratch, exist_ok=True)
        txt = os.path.join(self.out, label + ".txt")
        files, cmds, code = [txt], [], 0
        keep = {"handoff": [(f"target/replay/{self.crate}/full.jsonl", "report.jsonl")],
                "g5": [(f".scratch/conformance/{self.crate}/fresh/decisions.jsonl", "g5-decisions.jsonl")],
                "mutants-missed": [(f".scratch/conformance/{self.crate}/mutants-missed.md", "mutants-missed.md")],
                # the raw times, for a page or a later growth check (plan "Improvement delta" step 5 item 1)
                "g8": [(f"docs/parity/{self.crate}/bench/{side}.jsonl", f"{label}-{side}.jsonl") for side in ("rust", "cm6")]}.get(name, [])
        for src, dst in keep:  # nothing of an earlier run stands for this one
            for p in (os.path.join(self.tree, src), os.path.join(self.out, dst)):
                if os.path.exists(p): os.remove(p)
        print(f"{label}: running at {self.commit}", flush=True)
        part = os.path.join(self.scratch, label + ".log")  # the gate's output while it runs, outside the record (check_refs RECORD)
        os.makedirs(self.scratch, exist_ok=True)
        with open(part, "w", encoding="utf8") as log:
            log.write(f"## the run's own tree (M94): HEAD {git('rev-parse', 'HEAD', cwd=self.tree).stdout.strip()}\n")
            for s, cmd, env, ok in steps:
                if name in ("mutation", "mutation-release"):
                    cmds.append(show(" ".join(cmd)))
                    code, dirs = self.run_mutation(label, cmd, env, ok, log)
                    mark = "# rerun: given to mutants-missed and round as --rerun\n" if name == "mutation-release" else ""
                    open(os.path.join(self.out, label + ".dirs"), "w").write(mark + "".join(d + "\n" for d in dirs))
                    files.append(os.path.join(self.out, label + ".dirs"))
                    for d in dirs:
                        for o in OUTCOMES:
                            f = os.path.join(ROOT, d, "mutants.out", o + ".txt")
                            if os.path.exists(f):
                                dst = os.path.join(self.out, label, os.path.basename(d), o + ".txt")
                                os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copy(f, dst); files.append(dst)
                elif name == "timeouts":
                    cmds.append("python3 tools/conf_check.py <crate> mutants-missed <the run's dirs> --timeouts <toml>, then cargo mutants on it at 600 s, then at the limit mutants-missed.md names")
                    code, dirs = self.run_timeouts(label, log)
                    open(os.path.join(self.out, label + ".dirs"), "w").write("".join(d + "\n" for d in dirs))
                    files.append(os.path.join(self.out, label + ".dirs"))
                elif name == "mutants-missed":
                    args = ["python3", "tools/conf_check.py", self.crate, "mutants-missed", *map(self.abs, self.all_mutation_dirs())]
                    for r in self.rerun_dirs(): args += ["--rerun", self.abs(r)]
                    cmds.append(show(" ".join(args))); log.write(show(f"## {' '.join(args)}\n")); log.flush()
                    code = sh(args, self.tree, None, log).returncode
                else:
                    shown = cmd if isinstance(cmd, str) else " ".join(shlex.quote(a) for a in cmd)
                    shown = show(shown); cmds.append(shown); log.write(show(f"## {shown}\n")); log.flush()
                    code = sh(cmd, self.tree, env, log).returncode
                    code = 0 if code in ok else code
                if code: log.write(f"## {s} exited {code}: the gate stops here\n"); break
            moved = self.tree_moved()
            if moved: code = code or 1; log.write("## the run's tree moved, the gate fails (M94): " + "; ".join(moved) + "\n")
        if not code:
            for src, dst in keep:
                p = os.path.join(self.tree, src)
                if not os.path.exists(p): code = 1; open(part, "a").write(f"## {src} missing after the gate\n"); break
                shutil.copy(p, os.path.join(self.out, dst)); files.append(os.path.join(self.out, dst))
        body = open(part, encoding="utf8").read(); os.remove(part)
        open(txt, "w", encoding="utf8").write(self.header(label, code) + show(body))
        if name == "coverage":
            r = os.path.join(self.scratch, label, "report.txt")
            if os.path.exists(r):
                dst = os.path.join(self.out, "coverage-report.txt"); shutil.copy(r, dst); files.append(dst)
        self.row(label, name, cmds, files)
        self.commit_gate(label, files, code)
        print(f"{label}: exit {code}, committed", flush=True)
        return code


def main(argv):
    if len(argv) < 3: print(__doc__); return 2
    crate, run, rest = argv[0], argv[1], argv[2:]
    at, printing, extra, gates = None, False, {}, []
    i = 0
    while i < len(rest):
        a = rest[i]
        if a == "--at": at = rest[i + 1]; i += 2
        elif a == "--print": printing = True; i += 1
        elif a == "--args": extra[rest[i + 1]] = rest[i + 2]; i += 3
        else: gates.append(a.split("=", 1) if "=" in a else [a, a]); i += 1
    r = Run(crate, run, at, extra, printing)
    if not printing:
        dirty = git("status", "--porcelain", "--", f"crates/{crate}", "tools", ".harness").stdout.strip()
        if dirty and not at: sys.exit(f"gates.py: the crate or tools differ from HEAD; commit first, or give --at:\n{dirty}")
        os.makedirs(r.scratch, exist_ok=True)
        if os.path.isdir(r.tree) and git("rev-parse", "HEAD", cwd=r.tree).stdout.strip() != r.full:  # a cut run's tree of another commit
            git("worktree", "remove", "--force", r.tree)
        t0 = time.time()
        out = subprocess.run(["python3", "tools/at_commit.py", r.commit, r.tree], cwd=ROOT, capture_output=True, text=True)
        if out.returncode: sys.exit(out.stdout + out.stderr)
        s = os.path.join(r.tree, ".scratch", "conformance")  # G5's kept cases and the tools' scratch, as run.sh linked them
        if not os.path.exists(s): os.makedirs(os.path.dirname(s), exist_ok=True); os.symlink(os.path.join(ROOT, ".scratch", "conformance"), s)
        if "handoff" not in (n for _, n in gates):  # items reads the main tree's full replay, under its stamp's check
            for f in ("full.jsonl", "full.json"):
                src = os.path.join(ROOT, "target", "replay", crate, f)
                if os.path.exists(src):
                    dst = os.path.join(r.tree, "target", "replay", crate, f); os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copy2(src, dst)
        r.tools_sum = r.tools_digest()
        print(f"tree: {r.tree} at {r.commit} ({time.time() - t0:.0f} s)", flush=True)
    try:
        for label, name in gates:
            if r.gate(label, name): return 1
    finally:
        if not printing: git("worktree", "remove", "--force", r.tree)
    return 0


if __name__ == "__main__":
    if sys.argv[1:2] in (['-h'], ['--help']):  # the docstring is the usage (tools/README.md)
        print(__doc__)
        sys.exit(0)
    sys.exit(main(sys.argv[1:]))
