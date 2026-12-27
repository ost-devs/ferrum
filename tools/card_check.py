#!/usr/bin/env python3
"""The checkable claims of a worker's card, before its spawn (the crate's plan.md "Improvement delta" step 0 item 4;
docs/decisions/method.md, "The end-of-stage review of `ferrum-state`'s conformance").

    python3 tools/card_check.py <docs/parity/<crate>/cards/<role>.md> [--section <text>] [--rev <commit>]
    python3 tools/card_check.py <docs/showcase/cards/<role>.md> --crate <crate> [--section <text>] [--rev <commit>]

--section: the card's header (the text before its first `## ` heading) and the one section whose `## ` heading holds
<text>; without it, the whole card. --rev: the card, and every file it names, as they were at <commit> (the trial on
earlier cards); without it, the working tree. The role is the card's file name, the crate its directory. A card of
the showcase (docs/showcase/plan.md) names the released crate it reads with --crate; its paths are also resolved in
docs/showcase/ (docs/decisions/method.md, "2026-12-16 · The showcase's plan").

What it checks, each a failure when it does not hold:
  paths     every path the card writes in backticks (a file with an extension, or a directory ending in `/`, from the
            repository root) exists, or the role may write it (`.claude/hooks/guard.py paths`): a card names paths from
            the root (.claude/rules/writing.md "References"). A short path that ends a path of the crate's trees
            (docs/parity/<crate>/, crates/<crate>/, mirrors/cm6/<package>/), which a reader resolves from the text
            around it, is printed with its count and passes; one found nowhere fails. An absolute path fails. A path under `.scratch/` or `target/` is written at run time and is not looked for, except in a test-writer's card without --rev, where one that exists already is an input a clone lacks and fails (M68).
            A placeholder (`<...>`, `*`) is skipped. With --rev, `mirrors/` and `.harness/` are read in the working
            tree (fetched and built per session, never committed).
  lines     a `<path>:<n>` or `<path>:<n>-<m>` reference lies within the file's lines.
  writes    every path of the paragraph that opens with `**Write:**` (up to its first blank line; a sentence that
            denies, with `not`, `never`, `no` or `nothing`, and a `<path>:<n>`, which cites, are skipped) and of the `git commit ... -- <paths>` the card
            gives is inside the role's write rules (guard.py), M42.
  ids       every behavior (`<prefix>.<Item>.B<n>`), decision row (`<prefix>.cm6.<nnn>.d<n>`), inventory item
            (`<prefix>.cm6.<nnn>`), improvement row (`<prefix>.imp.<nnn>`), fixture (`<chunk>:F<n>`), `D<n>` of
            .claude/rules/decisions.md and `N<n>` of .claude/rules/rust-naming-decisions.md the card names exists.
  next      the first id a card gives a run's new questions (`ids from `<chunk>-q<n>``) is above every id of that
            prefix in docs/parity/<crate>/questions.md, docs/decisions/<crate>.md and the raw questions files; and
            the first fixture id it gives (`ids from F<n>`) is the one after the last id of
            docs/parity/<crate>/fixtures/<chunk>.jsonl, the chunk being the nearest `fixtures/<chunk>.jsonl` or
            `oracle/cm6/<chunk>/` path of its paragraph (ids run per chunk file); a paragraph with no such path fails.
  state     (M99) no sentence that tells the run to create a file (`create`, `creates`, `created`, `creating` outside a
            backtick span, and not conditional: `if missing`, `if absent`, `if it does not exist`, `unless`) names a
            file (not a directory) that exists at the card's base: an existing file is added to, and a worker told to
            create it may write it whole.
  covers    every id the card writes after `// covers:` (up to the end of its backtick span or line) is of a kind the
            `// covers:` reading of tools/impl_check.py (`covers`) accepts: a behavior, a decision row, an improvement
            row, or a `D<n>` of .claude/rules/decisions.md.
  commands  every `python3 tools/<tool>.py ...` the card writes in backticks names a tool that exists; where the
            usage lines of its docstring (what `--help` prints) give subcommands, its first word other than the crate
            is one of them, with as many arguments before it as the usage line gives (`<crate> improve`); and each
            `--option` in it appears in that docstring.
  base      (a `test-writer`, `implementer` or `verifier` card; docs/workflow/README.md §5 "Context", M71) the card holds
            the block `tools/impl_check.py <crate> row-gate` prints with no row, whose first line is `Run at <commit>:
            python3 tools/impl_check.py <crate> row-gate ...`, up to the end of its fenced block or its first blank
            line; the files `cargo test` reads (crates/<crate>/, docs/parity/<crate>/fixtures/, docs/parity/<crate>/raw/)
            do not differ between that commit and the card's base (--rev, else HEAD), where the crate has
            crates/<crate>/Cargo.toml at the base (a specification's verifier runs before any test exists); and no line outside the block
            says which tests fail at the base (`at your base ... fail...`, `fail...`/`passes except` with `at the base`,
            `not written yet` or `before your code`); the line ending in `:`
            that leads into the block is part of it.
  redo      (M76) every `## ` section (a run) holds `**Redoes:** none`, or `**Redoes:** <step>` naming the ledger step
            (docs/progress/ledger.jsonl) of the run whose output it redoes; following the `redoes` field of each ledger
            row from that step, the section's run is the n-th of one output, and at n >= 3 it holds `**Stop-loss:**
            M<n>`, a method question of docs/workflow/questions.md or docs/decisions/method.md (docs/workflow/README.md
            §5 "Stop-loss"). (M81) A section that does the items a stopped run left, written from its account, also
            holds `**Continues:** <the stopped run's step>`: it is no new round, so its `Redoes` is the stopped run's
            own `redoes`; and when the stopped run itself continued another (a fresh run that stopped too), it holds
            `**Stop-loss:** M<n>`.
  quotes    (M82) a fenced block led by a line `From `<path>`:` (or `From `<path>` at <commit>:`) is adjacent lines
            of that file, trailing spaces aside; a section with `**Continues:**` holds at least one such block, since a
            stopped run's results reach the next run only as its output (docs/workflow/README.md §5 "Context").
It reads, and decides nothing: what a card should ask is the plan's; a finding is fixed in the card before the spawn.
"""
import ast, importlib.util, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXT = r"(?:rs|py|ts|md|jsonl|json|toml|txt|cjs|sh|patch|lock|yml|yaml|out)"
PATH = re.compile(r"^(?:[\w.\-]+/)*[\w.\-]+\." + EXT + r"$|^(?:[\w.\-]+/)+$")


class Tree:
    """The repository's files, in the working tree or at a commit."""
    def __init__(self, rev): self.rev = rev
    def text(self, path):
        if self.rev and not path.startswith(("mirrors/", ".harness/")):
            r = subprocess.run(["git", "show", f"{self.rev}:{path}"], cwd=ROOT, capture_output=True)
            return r.stdout.decode("utf-8", "replace") if r.returncode == 0 else None
        p = os.path.join(ROOT, path)
        return open(p, encoding="utf-8", errors="replace").read() if os.path.isfile(p) else None
    def exists(self, path):
        fetched = path.startswith(("mirrors/", ".harness/")) or path.rstrip("/") in ("mirrors", ".harness")
        path = path.rstrip("/")
        if self.rev and not fetched:  # fetched or built per session, never committed
            return subprocess.run(["git", "cat-file", "-e", f"{self.rev}:{path}"], cwd=ROOT, capture_output=True).returncode == 0
        return os.path.exists(os.path.join(ROOT, path))
    def files(self, tops):
        """Every file under the directories `tops`, from the root."""
        out = []
        for t in tops:
            if self.rev and not t.startswith(("mirrors/", ".harness/")):
                r = subprocess.run(["git", "ls-tree", "-r", "--name-only", self.rev, "--", t], cwd=ROOT, capture_output=True, text=True)
                out += [l for l in r.stdout.split("\n") if l]
            else:
                for top, dirs, fs in os.walk(os.path.join(ROOT, t)):
                    dirs[:] = [d for d in dirs if d not in ("target", "node_modules", ".git")]
                    out += [os.path.relpath(os.path.join(top, f), ROOT) for f in fs]
        return out
    def rows(self, path):
        t = self.text(path)
        return [json.loads(l) for l in t.split("\n") if l.strip()] if t else []


def guard_module():
    spec = importlib.util.spec_from_file_location("guard", os.path.join(ROOT, ".claude", "hooks", "guard.py"))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


def role_rules(tree, role):
    text = tree.text(f".claude/agents/{role}.md") or ""
    front = text.split("---", 2)[1] if text.startswith("---") else ""
    m = re.search(r"guard\.py\s+(.*)", front)
    return m.group(1).split() if m else []


def section_text(card, wanted):
    parts = re.split(r"(?m)^(?=## )", card)
    head = parts[0]
    if not wanted: return card
    hits = [p for p in parts[1:] if wanted in p.split("\n", 1)[0]]
    if len(hits) != 1: sys.exit(f"--section {wanted!r}: {len(hits)} sections hold it in their heading, not one")
    return head + hits[0]


def spans(text):
    return re.findall(r"`([^`\n]+)`", text)


def path_refs(text):
    """(path, first line or None, last line or None) for every path-like token of the backtick spans."""
    out = []
    for s in spans(text):
        for tok in s.split():
            tok = tok.strip("(),;'\"")
            m = re.match(r"^(.+?)(?::(\d+)(?:-(\d+))?)?$", tok)
            if not m: continue
            p, a, b = m.group(1), m.group(2), m.group(3)
            if p.startswith("/"):
                if PATH.match(p.lstrip("/")) and "/" in p.lstrip("/"): out.append((p, None, None))
                continue
            if not PATH.match(p) or "/" not in p and not a: continue
            out.append((p, int(a) if a else None, int(b or a) if a else None))
    return out


def main():
    a = sys.argv[1:]
    if not a or a[0] in ("-h", "--help"): print(__doc__); return 0 if a else 2
    opt = lambda k: a[a.index(k) + 1] if k in a else None
    card_path = os.path.relpath(os.path.abspath(a[0]), ROOT)
    m = re.match(r"docs/(?:parity/([^/]+)|showcase)/cards/([^/]+)\.md$", card_path)
    if not m: sys.exit(f"{card_path}: not docs/parity/<crate>/cards/<role>.md or docs/showcase/cards/<role>.md")
    crate, role = m.group(1) or opt("--crate"), m.group(2)
    if not crate: sys.exit(f"{card_path}: a card of the showcase names the crate it reads with --crate <crate>")
    showcase = m.group(1) is None
    tree = Tree(opt("--rev"))
    card = tree.text(card_path)
    if card is None: sys.exit(f"{card_path}: absent{' at ' + tree.rev if tree.rev else ''}")
    text = section_text(card, opt("--section"))
    guard = guard_module(); rules = role_rules(tree, role)
    writable = lambda p: not guard.write_blocked(p.rstrip("/"), rules)
    fails, short = [], []
    def fail(kind, msg): fails.append(f"{kind:9} {msg}")
    pkg = crate.replace("ferrum-", "")
    known = tree.files([f"docs/parity/{crate}", f"crates/{crate}", f"mirrors/cm6/{pkg}"] + (["docs/showcase"] if showcase else []))
    known_dirs = {d + "/" for f in known for d in [os.path.dirname(f)] for _ in [0]}
    for f in list(known_dirs):
        while f.count("/") > 1: f = f[:f.rstrip("/").rfind("/") + 1]; known_dirs.add(f)
    def candidates(p):
        """The files (or directories, for a path ending in `/`) of the crate's trees whose path ends with /<p>."""
        pool = known_dirs if p.endswith("/") else known
        return sorted(x for x in pool if x.endswith("/" + p))
    def resolve(p):
        """The paths from the root it may name: itself when it exists or the role may write it; else the files of the
        crate's trees whose paths end with it (a card's short form, which a reader resolves from the text around it: counted
        apart); else a file the role may write under a directory of those trees; else None."""
        if tree.exists(p) or p.startswith((".scratch/", "target/")): return [p]
        hits = candidates(p)
        if hits: short.append(f"{p} -> {hits[0]}" + (f" (and {len(hits) - 1} more)" if len(hits) > 1 else "")); return hits
        if writable(p): return [p]
        parent = os.path.dirname(p.rstrip("/"))
        new = [d + os.path.basename(p.rstrip("/")) for d in candidates(parent + "/")] if parent else []
        new = [n for n in new if writable(n)]
        if new: short.append(f"{p} -> {new[0]} (to be written)"); return new
        return []

    # paths and lines
    seen = set()
    for p, lo, hi in path_refs(text):
        if (p, lo, hi) in seen: continue
        seen.add((p, lo, hi))
        if p.startswith("/"): fail("paths", f"{p}: an absolute path (a card names paths from the repository root)"); continue
        if p.startswith(".scratch/") and p.rstrip("/") != ".scratch" and role == "test-writer" and not tree.rev and os.path.exists(os.path.join(ROOT, p)):
            # made before the card, so an input, not the run's own scratch: a test's values and inputs come from what a
            # clone holds (M68)
            fail("paths", f"{p}: an input under .scratch/, which no clone holds; commit its script and output under "
                 f"docs/parity/{crate}/written/ and name those"); continue
        if p.startswith((".scratch/", "target/")) or "<" in p or "*" in p: continue
        full = [f for f in resolve(p) if tree.exists(f)] if resolve(p) else None
        if full is None: fail("paths", f"{p}: does not exist, from the root or in the crate's trees, and {role} may not write it"); continue
        if lo is None or not full: continue
        sizes = {}
        for f in full:
            t = tree.text(f)
            if t is not None: sizes[f] = len(t.split("\n")) - (1 if t.endswith("\n") else 0)
        if not sizes: fail("lines", f"{p}:{lo}: a line of a directory")
        elif not any(1 <= lo <= hi <= n for n in sizes.values()):
            fail("lines", f"{p}:{lo}{'-' + str(hi) if hi != lo else ''}: " + "; ".join(f"{f} has {n} lines" for f, n in sizes.items()))

    # state (M99): a sentence that tells the run to create a file names no file that exists at the card's base; such a
    # file is appended to or edited, and a worker that trusts "create" may write it whole (the Write tool of newer
    # models overwrites a file it never read: mirrors/claude-code-docs/en/tools-reference.md, the Write tool)
    for sent in re.split(r"(?<=[.;:])\s+|\n\s*\n", text):
        if not re.search(r"\bcreat(?:e|es|ed|ing)\b", re.sub(r"`[^`\n]*`", "", sent), re.I): continue  # a code name such as `File::create` is no instruction
        if re.search(r"\bif (?:it is |it's )?(?:missing|absent)\b|\bif it does not exist\b|\bunless\b", sent, re.I): continue
        # path_refs leaves out a file at the root (no `/`), which is where THIRD-PARTY-NOTICES.md is
        for p in dict.fromkeys(t.strip("(),;'\"") for sp in spans(sent) for t in sp.split()):
            if PATH.match(p) and not p.endswith("/") and not p.startswith((".scratch/", "target/")) and tree.exists(p):
                fail("state", f"{p}: the card says to create it, and it exists at the base; say what the run adds to it")

    # writes
    wp = []
    for para in re.findall(r"(?ms)^\*\*Write:\*\*(.*?)(?:\n\s*\n|\Z)", text):
        # a sentence that denies (`… is not yours`, `never …`, `Nothing else`) names what the run must not write
        for sent in re.split(r"(?<=[.:;])\s+", para):
            if not re.search(r"\b(?:not|never|nothing|no)\b", sent, re.I):
                wp += [p for p, lo, _ in path_refs(sent) if not p.startswith("/") and lo is None]  # `f:<n>` cites
    for cmd in re.findall(r"git commit (?:-m '[^']*'|-m \"[^\"]*\"|[^`\n])*? -- ([^`\n]+)", text):
        wp += [t for t in cmd.split() if not t.startswith("-") and ("/" in t or "." in t) and not re.search(r"[<>*]", t)]
    for p in dict.fromkeys(wp):
        if "<" in p or "*" in p: continue
        full = [p] if tree.exists(p) or writable(p) else (resolve(p) or [p])
        if not any(writable(f) for f in full):
            full = full[0]; fail("writes", f"{full}: outside {role}'s write rules ({guard.write_blocked(full.rstrip('/'), rules)})")

    # ids
    raw = f"docs/parity/{crate}/raw"
    inv = tree.rows(f"{raw}/inventory.jsonl")
    prefix = inv[0]["id"].split(".cm6.")[0] if inv else crate.replace("ferrum-", "")
    # the crate's behaviors, and a chunk's own before S3 joins them (raw/<chunk>-behaviors.jsonl, tools/spec_check.py)
    beh_files = [f"{raw}/behaviors.jsonl"] + sorted(f for f in tree.files([raw + "/"]) if re.fullmatch(re.escape(raw) + r"/[\w-]+-behaviors\.jsonl", f))
    beh = {r["id"] for f in beh_files for r in tree.rows(f)}
    dec = {r["id"] for r in tree.rows(f"{raw}/decisions.jsonl")}
    imp = {r["id"] for r in tree.rows(f"{raw}/improvements.jsonl")}
    items = {r["id"] for r in inv}
    rules_d = set(re.findall(r"(?m)^\| (D\d+) \|", tree.text(".claude/rules/decisions.md") or ""))
    rules_n = set(re.findall(r"(?m)^\| (N\d+) \|", tree.text(".claude/rules/rust-naming-decisions.md") or ""))
    P = re.escape(prefix)
    for i in sorted(set(re.findall(rf"\b{P}\.(?!cm6\.|imp\.)[A-Za-z][\w^]*(?:\.[\w^]+)*\.B\d+\b", text))):
        if i not in beh: fail("ids", f"{i}: no behavior of {raw}/behaviors.jsonl or a chunk's {raw}/<chunk>-behaviors.jsonl")
    for i in sorted(set(re.findall(rf"\b{P}\.cm6\.\d+\.d\d+\b", text))):
        if i not in dec: fail("ids", f"{i}: no row of {raw}/decisions.jsonl")
    for i in sorted(set(re.findall(rf"\b{P}\.cm6\.\d+\b(?!\.d\d)", text))):
        if i not in items: fail("ids", f"{i}: no item of {raw}/inventory.jsonl")
    for i in sorted(set(re.findall(rf"\b{P}\.imp\.\d+\b", text))):
        if i not in imp: fail("ids", f"{i}: no row of {raw}/improvements.jsonl")
    for i in sorted(set(re.findall(r"(?<![\w.\-/])D\d+\b", text)), key=lambda x: int(x[1:])):
        if i not in rules_d: fail("ids", f"{i}: no entry of .claude/rules/decisions.md")
    for i in sorted(set(re.findall(r"(?<![\w.\-/])N\d+\b", text)), key=lambda x: int(x[1:])):
        if i not in rules_n: fail("ids", f"{i}: no entry of .claude/rules/rust-naming-decisions.md")
    chunks = {}
    for c, f in sorted(set(re.findall(r"\b([a-z]+):(F\d+)\b", text))):
        if c not in chunks:
            t = tree.text(f"docs/parity/{crate}/fixtures/{c}.jsonl")
            chunks[c] = set(re.findall(r'^\{"id":"(F\d+)"', t, re.M)) if t else None
        if chunks[c] is None: continue  # not a chunk of this crate (a word followed by a colon)
        if f not in chunks[c]: fail("ids", f"{c}:{f}: no fixture of docs/parity/{crate}/fixtures/{c}.jsonl")

    # next: the first id a card gives a run's new questions is above every id of its prefix already written (the
    # layer survivors' card gave `layer-q7` while layer-q7 to q9 were in questions.md: docs/decisions/method.md
    # "2026-12-26 · The interval review after four survivor runs")
    used = {}
    for f in [f"docs/parity/{crate}/questions.md", f"docs/decisions/{crate}.md"] + sorted(
            f for f in tree.files([raw + "/"]) if f.endswith("-questions.jsonl")):
        for c, n in re.findall(r"\b([a-z]+)-q(\d+)\b", tree.text(f) or ""):
            used[c] = max(used.get(c, 0), int(n))
    for c, n in re.findall(r"ids from `([a-z]+)-q(\d+)`", text):
        if int(n) <= used.get(c, 0):
            fail("next", f"{c}-q{n}: {c}-q{used[c]} is already written (questions.md, the decisions record or a raw "
                 f"questions file); the run's first id is {c}-q{used[c] + 1}")

    # next, fixtures: the first fixture id a card gives a run (`ids from F<n>`) is the one after the last id of the
    # chunk's fixtures file, the chunk named in the same paragraph by a `fixtures/<c>.jsonl` or `oracle/cm6/<c>/` path
    # (heights part 1's section gave input's next id, F1191, where fixtures/heights.jsonl ended at F0504:
    # docs/decisions/method.md "2026-12-27 · The interval review after `heights` part 5")
    for para in re.split(r"\n\s*\n", text):
        for m_ in re.finditer(r"ids from (F)(\d+)", para):
            near = [(abs(c.start() - m_.start()), c.group(1))
                    for c in re.finditer(r"(?:/fixtures/|/oracle/cm6/)([a-z]+)[/.]", para)]
            if not near:
                fail("next", f"F{m_.group(2)}: the paragraph that gives it names no `fixtures/<chunk>.jsonl` or "
                     f"`oracle/cm6/<chunk>/` path, and fixture ids run per chunk file")
                continue
            c = min(near)[1]
            t = tree.text(f"docs/parity/{crate}/fixtures/{c}.jsonl")
            if t is None: continue
            ids = [int(x) for x in re.findall(r'^\{"id":"F(\d+)"', t, re.M)]
            want = max(ids) + 1 if ids else 1
            if int(m_.group(2)) != want:
                fail("next", f"F{m_.group(2)}: docs/parity/{crate}/fixtures/{c}.jsonl ends at F{want - 1:04d}; the "
                     f"run's first fixture id is F{want:04d}")

    # covers
    for m_ in re.finditer(r"//\s*covers:([^`\n]*)", text):
        for i in re.split(r"[,\s]+", m_.group(1).strip()):
            i = i.strip(".;)(")
            if not i or i.startswith("<") or i in ("...", "…"): continue
            if not (i in beh or i in dec or i in imp or i in rules_d):
                fail("covers", f"{i}: asked in a `// covers:` line, which reads behaviors, decision rows, improvement rows and D<n> only")

    # commands
    for s in spans(text):
        for cm in re.finditer(r"python3 (tools/[\w/]+\.py)((?:\s+[^\s;|&]+)*)", s):
            tool, args = cm.group(1), cm.group(2).split()
            src = tree.text(tool)
            if src is None: fail("commands", f"`{s}`: {tool} does not exist"); continue
            try: doc = ast.get_docstring(ast.parse(src)) or ""
            except SyntaxError: doc = ""
            takes = set(re.findall(r"(--[\w-]+)(?:\s+|=)[<\[]", doc))
            subs, lead = set(), {}
            for u in re.finditer(rf"python3 {re.escape(tool)}((?:[ \t]+\S+)*)", doc):
                before = []
                for w in u.group(1).split():
                    if w.startswith(("<", "[", "-")): before.append(w); continue
                    if re.fullmatch(r"[a-z][a-z0-9-]*", w): subs.add(w); lead.setdefault(w, sum(1 for b in before if b.startswith("<")))
                    break
            args = re.sub(r"<[^>]*>", "<>", " ".join(args)).split()
            first = next((t for t in args if re.fullmatch(r"[a-z][a-z0-9-]*", t) and t not in (crate, prefix)), None)
            if subs and first is not None and first not in subs:
                fail("commands", f"`{s}`: {first} is not a subcommand of {tool} ({', '.join(sorted(subs))})")
            elif first in lead and args.index(first) < lead[first]:
                fail("commands", f"`{s}`: {tool}'s usage gives {lead[first]} argument(s) before `{first}`, the command {args.index(first)}")
            skip = False
            for t in args:
                if skip: skip = False; continue
                if t in ("--help", "-h"): continue
                if t.startswith("--"):
                    o = t.split("=")[0]
                    if not re.search(rf"(?<![\w-]){re.escape(o)}(?![\w-])", doc): fail("commands", f"`{s}`: {o} is not in {tool}'s docstring")
                    elif "=" not in t and o in takes: skip = True

    # base (M71): the base's failing tests only as row-gate's output, run at a commit whose tested files are the base's
    # a crate with no crates/<crate>/ at the base has no tests to fail: a specification's verifier card holds no block
    if role in ("test-writer", "implementer", "verifier") and tree.exists(f"crates/{crate}/Cargo.toml"):
        lines = text.split("\n")
        starts = [i for i, l in enumerate(lines) if re.match(r"\s*Run at [0-9a-f]{7,40}: python3 tools/impl_check\.py \S+ row-gate\b", l)]  # refs:ignore: a pattern, not a path
        inside = set()
        if not starts: fail("base", "no block printed by `python3 tools/impl_check.py <crate> row-gate` with no row (its first line `Run at <commit>: ...`): the tests that fail at the worker's base")
        base = tree.rev or "HEAD"
        for i in starts:
            j = i
            while j + 1 < len(lines) and lines[j + 1].strip() and not lines[j + 1].strip().startswith("```"): j += 1
            inside |= set(range(i, j + 1))
            k = i - 1  # the line that leads into the block (`… at your base:`), past blank lines and the fence
            while k >= 0 and (not lines[k].strip() or lines[k].strip().startswith("```")): k -= 1
            if k >= 0 and lines[k].rstrip().endswith(":"): inside.add(k)
            rev = re.search(r"Run at ([0-9a-f]+):", lines[i]).group(1)
            if subprocess.run(["git", "cat-file", "-e", rev + "^{commit}"], cwd=ROOT, capture_output=True).returncode:
                fail("base", f"line {i + 1}: {rev} is no commit"); continue
            d = subprocess.run(["git", "diff", "--name-only", rev, base, "--", f"crates/{crate}/", f"docs/parity/{crate}/fixtures/", f"docs/parity/{crate}/raw/"],
                               cwd=ROOT, capture_output=True, text=True).stdout.split()
            if d: fail("base", f"line {i + 1}: the block ran at {rev}, and {len(d)} file(s) cargo test reads differ at {base}: {', '.join(d[:4])}{' ...' if len(d) > 4 else ''}")
        prose = re.compile(r"(?i)\bat (?:your|its|the) base\b(?:[^.\n]|\.(?=\S))*\bfail|\b(?:fail\w*|pass(?:es)? except)\b(?:[^.\n]|\.(?=\S))*(?:\bat (?:your|its|the) base\b|\bnot (?:written|made) yet\b|\bbefore (?:your|the) (?:code|change)\b)")
        for k, l in enumerate(lines):
            if k not in inside and prose.search(l): fail("base", f"line {k + 1}: states which tests fail at the base outside row-gate's block: {l.strip()[:120]}")

    # quotes (M82): a fenced block led by a line `From `<path>`:` or `From `<path>` at <commit>:` is that output pasted:
    # its lines are adjacent lines of the file (trailing spaces aside), so that a card states a run's results only as
    # the run's output, never in its own words (docs/workflow/README.md §5 "Context")
    lines = text.split("\n")
    for i, l in enumerate(lines):
        m = re.match(r"\s*From `([^`]+)`(?: at ([0-9a-f]{7,40}))?:\s*$", l)
        if not m: continue
        j = i + 1
        while j < len(lines) and not lines[j].strip(): j += 1
        if j >= len(lines) or not lines[j].strip().startswith("```"): fail("quotes", f"line {i + 1}: `From ...:` leads into no fenced block"); continue
        k, block = j + 1, []
        while k < len(lines) and not lines[k].strip().startswith("```"): block.append(lines[k].rstrip()); k += 1
        path, rev = m.group(1), m.group(2)
        if rev:
            r = subprocess.run(["git", "show", f"{rev}:{path}"], cwd=ROOT, capture_output=True, text=True)
            src = r.stdout if r.returncode == 0 else None
        else: src = tree.text(path)
        if src is None: fail("quotes", f"line {i + 1}: {path}{' at ' + rev if rev else ''} is no file"); continue
        have = [x.rstrip() for x in src.split("\n")]
        if not block or not any(have[a:a + len(block)] == block for a in range(len(have) - len(block) + 1)):
            fail("quotes", f"line {i + 1}: the block's {len(block)} lines are not adjacent lines of {path}{' at ' + rev if rev else ''}")

    # redo (M76): each run's section says whether the run redoes the output of an earlier run (`**Redoes:** none`, or
    # `**Redoes:** <that run's step in the ledger>`), and the ledger row of a redo carries `redoes=<that step>`; the
    # third run of one output is the stop-loss of docs/workflow/README.md §5, whose method question the section names
    # a showcase card's runs are ledger rows of crate=showcase (docs/showcase/plan.md "Who and how"); --crate names the
    # released crate it reads, not where its steps are recorded (a step 2b card failed on Redoes 2, 2026-12-16)
    ledger_crate = "showcase" if showcase else crate
    steps = {str(r["step"]): r for r in tree.rows("docs/progress/ledger.jsonl") if r.get("kind") == "step" and r.get("crate") == ledger_crate}
    known = (tree.text("docs/workflow/questions.md") or "") + (tree.text("docs/decisions/method.md") or "")
    def stop_loss(sec, title, why):
        sm = re.search(r"(?m)^\*\*Stop-loss:\*\*\s*(M\d+)", sec)
        if not sm: fail("redo", f"section {title!r}: {why} is the stop-loss (docs/workflow/README.md §5): name its method question as `**Stop-loss:** M<n>`")
        elif not re.search(r"\b" + sm.group(1) + r"\b", known): fail("redo", f"section {title!r}: Stop-loss {sm.group(1)} is in neither docs/workflow/questions.md nor docs/decisions/method.md")
    for sec in text.split("\n## ")[1:]:
        title = sec.split("\n", 1)[0].strip()[:70]
        rm = re.search(r"(?m)^\*\*Redoes:\*\*\s*`?([^`\n]+?)`?\.?\s*$", sec)
        if not rm: fail("redo", f"section {title!r}: no `**Redoes:** none` or `**Redoes:** <the ledger step of the run whose output this run redoes>` line"); continue
        name = rm.group(1).strip()
        # M81: a run that does the items a stopped run left (written from its account) continues that run's round
        cm = re.search(r"(?m)^\*\*Continues:\*\*\s*`?([^`\n]+?)`?\.?\s*$", sec)
        if cm:
            cont = cm.group(1).strip()
            if cont not in steps: fail("redo", f"section {title!r}: Continues {cont!r}, no step of {ledger_crate} in docs/progress/ledger.jsonl"); continue
            if steps[cont].get("redoes") not in (None, "", "none") and steps[cont]["redoes"] != name:
                fail("redo", f"section {title!r}: it continues {cont!r}, whose ledger row has redoes={steps[cont]['redoes']!r}: a run that does the items a stopped run left replaces the same output, so write `**Redoes:** {steps[cont]['redoes']}`"); continue
            print(f"redo: section {title!r} continues {cont!r}" + (", itself a continuation" if steps[cont].get("continues") else ""))
            if not re.search(r"(?m)^\s*From `[^`]+`(?: at [0-9a-f]{7,40})?:\s*$", sec):
                fail("quotes", f"section {title!r}: it continues a stopped run, and states that run's results in no block pasted from its output (`From `<path>`:` and a fenced block, M82)")
            if steps[cont].get("continues"): stop_loss(sec, title, f"a second stopped run on the same items ({cont!r} continued {steps[cont]['continues']!r})")
        if name == "none": continue
        if name not in steps: fail("redo", f"section {title!r}: Redoes {name!r}, no step of {ledger_crate} in docs/progress/ledger.jsonl"); continue
        run, cur, seen_names = 2, steps[name], {name}
        while cur.get("redoes") not in (None, "", "none") and cur["redoes"] not in seen_names:  # `none`: the ledger's no redo (tools/ledger.py)
            seen_names.add(cur["redoes"]); run += 1
            if cur["redoes"] not in steps: fail("redo", f"the ledger step {cur['step']!r} redoes {cur['redoes']!r}, no step of {ledger_crate}"); break
            cur = steps[cur["redoes"]]
        print(f"redo: section {title!r} is run {run} of one output")
        if run >= 3:
            stop_loss(sec, title, f"run {run} of one output (if this run only does the items a stopped run left, from its account, it is no new round: write `**Continues:** <that step>` and that run's own `Redoes`, M81)")

    where = f"{card_path}{' ' + repr(opt('--section')) if opt('--section') else ''}{' at ' + tree.rev if tree.rev else ''}"
    print(f"{where}: {len(seen)} paths, {len(set(wp))} write paths, role {role}")
    if short: print(f"short paths, found under one of the crate's directories ({len(set(short))}; a card writes paths from the root, .claude/rules/writing.md): " + "; ".join(sorted(set(short))))
    for f in fails: print("FAIL  " + f)
    print("\nchecks passed" if not fails else f"\n{len(fails)} check(s) failed"); return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
