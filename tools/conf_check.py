#!/usr/bin/env python3
"""The checks of the conformance stage that `tools/impl_check.py handoff` does not run (docs/workflow/conformance.md
§2; the crate's plan.md "Conformance", step 1). One subcommand per gate or list; each prints its counts and ends with
"checks passed" or the failures and exit status 1, like tools/impl_check.py.

    python3 tools/conf_check.py <crate> g1 [--skeleton <commit>]  qualifiers cite ids that exist; no @internal member of
                                                                cm6 public but those design.md names; no stand-in named
                                                                after a DROP item; every public type Send and Sync (D6);
                                                                with --skeleton, every public signature that differs
                                                                from that commit's, with the commits that changed it
    python3 tools/conf_check.py <crate> g6                       every `cm6 deviation:` names a row of raw/decisions.jsonl
                                                                or an improvement row marked `adopted` (none a row not
                                                                adopted); every adopted row of kind `replaces` named by
                                                                one (holds from the row's code commit: run at the gates);
                                                                the `candidate` rows with their `when`
    python3 tools/conf_check.py <crate> g6 --row <improvement row id> --changed <rev> [--later <row>,...]
                                                                also (M69): every public function whose MIR body reaches
                                                                a body the diff from <rev> to the working tree touches
                                                                (the innermost MIR body holding a line: a fn, or a closure,
                                                                one in a static's initializer too, M77) carries a `cm6
                                                                deviation:` line naming the row, or is listed in
                                                                conformance/delta/imp<nnn>/unmarked.txt as
                                                                `<Type::name> - <reason>`; prints the list; fails on a
                                                                touched line of code (not a comment, blank or `use`) that
                                                                no body holds, unless that file lists it as
                                                                `src/<file>:<line> - <reason>`, and on a touched body no
                                                                public function reaches. --later (Q207):
                                                                the batch's rows after this code commit, left out of
                                                                "every adopted `replaces` row is named", and no `cm6
                                                                deviation:` line may name one
    python3 tools/conf_check.py <crate> g9                       cargo tree against design.md §1, license fields, the phone targets' build (D18)
    python3 tools/conf_check.py <crate> g10                      every capability of raw/xc.jsonl: its item has a counterpart
                                                                and every behavior of the item is named by a passing check
                                                                (reads target/replay/<crate>/named.json, which
                                                                `tools/impl_check.py <crate> handoff` writes)
    python3 tools/conf_check.py <crate> lists                    for the verifiers, by module of src/ outside __test: every
                                                                unwrap(), expect( and panic! (G9); every static, LazyLock,
                                                                OnceLock, atomic, lock, Cell and thread_local! (G7, shared
                                                                state); every sentinel and the arithmetic on it (G7)
    python3 tools/conf_check.py <crate> mutants <cm6 name>,...|- [--changed <rev>] [--open-mutants] [--closed-mutants]  the functions whose `cm6:` line names
                                                                one of these (with --changed, also every function whose
                                                                body changed since <rev>; with --open-mutants, every
                                                                function holding an open `mutant` line's current line, and an
                                                                open line of src/__test*.rs by its exact name, M93), and the
                                                                private functions of src/ they call, transitively; with
                                                                --closed-mutants, also the mutant of every CLOSED `mutant`
                                                                line that cargo mutants still lists, by its exact name
                                                                (M53), and fails on one it no longer lists whose line
                                                                holds no repro; writes
                                                                .scratch/conformance/<crate>/mutants.toml (`examine_re`,
                                                                one exact name per mutant of those functions) for
                                                                `cargo mutants -p <crate> --features __test --config <it>`
    python3 tools/conf_check.py <crate> coverage [<dir>]         G2's coverage, from the llvm-cov reports in <dir> (default
                                                                .scratch/conformance/<crate>/coverage): the uncovered lines
                                                                not sorted in implementation.md, the missed branch outcomes;
                                                                fails unless every #[ignore]d test ran into the report (M54)
    python3 tools/conf_check.py <crate> costs                    G8's input: every behavior with the class its cost text
                                                                gives by pattern, or `unsorted`; conformance/costs.jsonl
    python3 tools/conf_check.py <crate> g8 [--sizes n,10n,100n] [--growth]  the G8 benchmarks cover every item with a local or
                                                                logarithmic behavior, on both sides, at those sizes
    python3 tools/conf_check.py <crate> coverage-fresh [<report.json>]   Q134: G2's missed branch outcomes that G5's new
                                                                cases reach, and the outcomes only G2's run reaches
    python3 tools/conf_check.py <crate> mutants-missed <dir> ... [--rerun <dir>] ... [--timeouts <path>]   the mutants no check killed, by
                                                                unit and module, with their source line, from cargo
                                                                mutants' --output dirs (each <dir>/mutants.out); the
                                                                timeouts of those runs sorted by the runs again at a longer
                                                                limit (--rerun, in order): `hang` when the log shows a test
                                                                over 60 s whose binary took under 1 s unmutated (M26), else
                                                                `timeout`, and a timeout whose log in any run shows that
                                                                is a hang from that run (M86); writes
                                                                .scratch/conformance/<crate>/mutants-missed.md; with
                                                                --timeouts <path>, the mutants left `timeout` as a cargo
                                                                mutants config, the next rerun's list (M86)
                                                                a <dir>@<rev> (in round too, and --coverage <path>@<rev>):
                                                                a run of the crate's code at commit <rev>, its mutant
                                                                names and lines carried to the current source (line_now)
    python3 tools/conf_check.py <crate> hazards <chunk> [--groups <g>,...] [--members <m>,...] [--sampled] [--verdicts <file>]
                                                                for step 3's hazards runs (M25, M27): each hazard of the
                                                                behaviors of the chunk's items (of the named item groups,
                                                                or of the named members: the second segment of a behavior
                                                                id whole, `EditorState`, `EditorState^fromJSON`, M29; a
                                                                behavior of either is listed;
                                                                the second segment of a behavior id; of the sampled items),
                                                                with an id `<behavior id>:h<n>`, the behavior's text, its
                                                                item's decision rows, the fixtures (their result in
                                                                target/replay/<crate>/named.json, which `handoff` writes),
                                                                the text classes and ops of the compared ones, ported cases
                                                                and written tests that name it; with --verdicts, the `hazard`
                                                                lines of a verdict file counted against the list, each with
                                                                a verdict of Q137 (EXERCISED, EXCLUDED, UNOBSERVABLE,
                                                                FINDING), an EXCLUDED one citing a decision (a D id of
                                                                .claude/rules/decisions.md, a row of raw/decisions.jsonl, or
                                                                design.md) and an UNOBSERVABLE one a line of cm6; writes
                                                                .scratch/conformance/<crate>/hazards-<chunk>[-<groups>].md
    python3 tools/conf_check.py <crate> mutant-probe <unit>|<module>,... --probe <cargo package dir> <mutation dir> ...
                                                                step 3's gaps (M25): each surviving mutant of the unit's
                                                                modules (the last outcome over the dirs, in order) applied
                                                                from its diff to a copy of the crate, the probe built
                                                                against the copy and run; prints, per mutant, `equal` or
                                                                the first line of output that differs from the unmutated
                                                                run (the probe is the verifier's: it depends on the crate
                                                                by path, which the tool points at its copy)
    python3 tools/conf_check.py <crate> sample --seed <n>        the items step 3's verifiers read, drawn with the seed
    python3 tools/conf_check.py <crate> items [--report <report.jsonl>]   (default: the full replay `impl_check handoff`
                                                                saves, refused when its inputs are not HEAD's: M63)
                                                                each sampled item's verdict derived from the verdict lines
                                                                (Q143, M30): NONCONFORMANT for a finding tied to it (a
                                                                hazard by behavior, a test by its covers or cm6 case, a code
                                                                line by its item's cm6: line), a fixture mismatch of a
                                                                replay report holding one run of every chunk, or a deviation row with no
                                                                cm6 deviation line; then UNVERIFIED, DECIDED DEVIATION (a
                                                                deviation row of the item, or a cm6 deviation line citing a
                                                                row of it or sitting in its doc comment), IMPROVED (a cm6
                                                                deviation line in its doc comment citing an adopted row of
                                                                raw/improvements.jsonl; both: DECIDED DEVIATION + IMPROVED),
                                                                CONFORMANT; prints the disagreements with the recorded item
                                                                lines; a finding tied to no item fails (a helper's line is
                                                                tied through every annotated function that reaches it by
                                                                the call rule of `mutants`, or by the line's `items` key)
    python3 tools/conf_check.py <crate> recheck --seed <n> [--class <C>] [--results <file> [--unit <u>] [--lines <part.jsonl>]]
                                                                step 4's sample (M30): the lines that close a question,
                                                                each given to the run (commit) that first wrote its kind
                                                                and id, drawn per run with the seed (plan.md step 4), with
                                                                what step 3's verifier had beside each; writes
                                                                .scratch/conformance/<crate>/recheck-sample.jsonl; with
                                                                --results, the re-check rows checked against the draw and
                                                                counted (M32: each `agree` with its order shown; each
                                                                agreement names in `settled` every check its line cites,
                                                                M91, E180); the draw
                                                                is of the lines at RECHECK_AT; with --class, step 5 (b)'s
                                                                class read <C> (RECHECK_CLASSES), drawn whole: sample
                                                                recheck-class-<C>.jsonl, rows raw/recheck-class.jsonl; the
                                                                four recheck-* commands below take --class <C> the same way;
                                                                --class H is step 5 (h)'s draw instead: the closing lines
                                                                of (g) and (g') at RECHECK_ROUND_AT, 10% of each verifier
                                                                run rounded up, at least 20 (the lines `round --close`
                                                                wrote not drawn), with the run's rows of `round` beside
                                                                each; sample recheck-class-H.jsonl, rows
                                                                raw/recheck-round.jsonl; --class D, the improvement
                                                                delta's (4b): the same draw of the lines of its runs
                                                                (round delta/<run>) at RECHECK_DELTA_AT; sample
                                                                recheck-class-D.jsonl, rows raw/recheck-delta.jsonl
                                                                --class I is step 5 (i)'s re-read: every EQUIVALENT test
                                                                line of (g) and (g'), the last per test, one of whose
                                                                `// covers:` behaviors no fixture compares whole and no
                                                                ported case names (target/replay/<crate>/named.json, from
                                                                a full `impl_check handoff`), less (h)'s; sample
                                                                recheck-class-I.jsonl, rows raw/recheck-i.jsonl
    python3 tools/conf_check.py <crate> recheck-derive  < rows  M32: append derivations ({"file", "line", "derived",
                                                                "evidence", "repro"?}) before their lines are seen
    python3 tools/conf_check.py <crate> recheck-reveal <file>:<line> ...
                                                                M32: print recorded lines whose derivation is written;
                                                                freezes the derivation, fills `recorded`
    python3 tools/conf_check.py <crate> recheck-settle  < rows  M32: complete revealed rows ({"file", "line", "outcome",
                                                                "severity"?, "settled"?, "repro"?})
    python3 tools/conf_check.py <crate> recheck-audit <agent id | transcript> [--lines <part.jsonl>]
                                                                M32: each row's recorded line reached the run only through
                                                                the reveal that named it
    python3 tools/conf_check.py <crate> panics [--log <file>]    every panic the tests and the replay raise, on a copy of the
                                                                crate that records them (PANIC_LOG_RS): the outermost public
                                                                function above it quotes the message's template under
                                                                `# Panics` (or links one that does), and every quoted
                                                                message is one the crate raises (design.md §5, Error)
    python3 tools/conf_check.py <crate> panics --reach           no test run: each panic site of G9's list with every
                                                                public function that reaches it on the call graph of the
                                                                library's MIR (tools/mir_graph.py, Q151), marked
                                                                site-unreachable, stated, discharged or open; fails on an
                                                                `open` pair not listed in
                                                                docs/parity/<crate>/conformance/panics-unreached.txt (E73)
    python3 tools/conf_check.py <crate> tests                    each ported test's label derived from its `// literal`
                                                                comments (CHANGED when one marks a decided difference, else
                                                                EQUIVALENT) against its `test` line; fails on a comment that
                                                                marks only a D14 default (conformance.md §0); lists the
                                                                D14 comments that name no default; fails on a `test` line
                                                                whose test is gone unless REMOVED (with its adopted row and
                                                                a test that holds the behavior now), on a line citing a
                                                                removed test (Q222), and on any commit or working tree that
                                                                deletes, inserts or moves a line of raw/conformance-*.jsonl
                                                                (Q227: their numbers are cited)
    python3 tools/conf_check.py <crate> round <base> --coverage <coverage.txt> [--also <id>,...] [--reopen <ref>,...] [--write <run>,...] [--close <run>] [--as <name>] [--join A+B,...] <dir> ... [--rerun <dir>]
                                                                plan step 5 (g)'s rows by run (T, C, P, R), with each
                                                                run's estimate (times ROUND_LATER_LOOP with --as, a loop
                                                                after the first: its runs read rows a fix moved); writes round/<run>.jsonl only for the
                                                                runs of --write, and meta.json with them; else writes
                                                                nothing (a run's rows file is its worker's input)
                                                                --close <run> rewrites in place every line it sorts
                                                                `closed` as CLOSED, round <run>, its evidence naming
                                                                conformance/<run>/ (M48: only once every run has merged);
                                                                fails on a CLOSED mutant line the runs did not catch
                                                                (unless --reopen names it), one cargo mutants lists that
                                                                no run given generates, or one it no longer lists with no
                                                                repro (M53); a CLOSED branch or line the coverage (of a
                                                                passing `coverage`) lists as missed, and a --reopen line,
                                                                is a row `closed:reopened` of its run to judge again (Q226)
    python3 tools/conf_check.py <crate> round-check <run>        a run of (g) wrote a line for every row it was given
    python3 tools/conf_check.py <crate> line <run> < lines       writes a run's lines of (g) as it judges them, checked,
                                                                under a lock (M49)
    (--root <dir>: another tree than the repository, for trying the tool on a copy)

Output files go to .scratch/conformance/<crate>/ (never committed: regenerated from the recorded commit).
"""
import shutil, collections, hashlib, json, math, os, re, subprocess, sys, tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import impl_check as ic  # noqa: E402

REPO = ic.REPO


def out_dir(crate):
    d = os.path.join(REPO, ".scratch", "conformance", crate); os.makedirs(d, exist_ok=True); return d


LINE_MAPS = {}


def line_now(crate, at, f, line):
    """The line of the working tree's crates/<crate>/src/<f> that is src/<f>:<line> of commit <at>, unchanged since
    (`git diff -U0 <at>`); None when that line was changed or deleted since, or the file renamed. A record's code-line
    id (`src/<file>:<line>`) is at the commit its `at` names, so that an edit above the line leaves the record its line
    and an edit of the line itself sends it back to be judged (M44, docs/decisions/method.md 2026-12-03)."""
    key = (crate, at, f)
    if key not in LINE_MAPS:
        r = subprocess.run(["git", "diff", "-U0", "--no-color", "--no-ext-diff", at, "--", f"crates/{crate}/src/{f}"],
                           cwd=REPO, capture_output=True, text=True)
        if r.returncode != 0: sys.exit(f"git diff {at} -- crates/{crate}/src/{f}: {r.stderr.strip()} (a record's `at` must be a commit of this history)")
        hunks = [(int(a), 1 if b == "" else int(b), 1 if d == "" else int(d))
                 for a, b, _, d in re.findall(r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@", r.stdout, re.M)]
        gone = bool(re.search(r"^deleted file mode", r.stdout, re.M))
        LINE_MAPS[key] = (hunks, gone)
    hunks, gone = LINE_MAPS[key]
    if gone: return None
    shift = 0
    for a, b, d in hunks:
        if b == 0:  # lines inserted after old line a
            if line > a: shift += d
        elif line >= a + b: shift += d - b
        elif line >= a: return None
    return line + shift


def record_line(crate, r):
    """(file, current line) of a record whose id is a code line, by its `at` (line_now); (file, None) when its line
    changed since `at`; None when the id is not a code line. Exits when a code-line record has no `at`."""
    m = re.match(r"src/(\S+?):(\d+)", r.get("id", ""))
    if not m: return None
    if not r.get("at"): sys.exit(f"a record about a code line has no `at` (the commit its line refers to): {json.dumps(r)[:200]}")
    return m.group(1), line_now(crate, r["at"], m.group(1), int(m.group(2)))


def src_files(crate):
    d = ic.crate_dir(crate, "src")
    return {os.path.relpath(os.path.join(b, f), d): ic.read(os.path.join(b, f))
            for b, _, fs in os.walk(d) for f in sorted(fs) if f.endswith(".rs")}


def rustdoc(c, crate, root=None, target=None):
    env = {"RUSTC_BOOTSTRAP": "1"}
    if target: env["CARGO_TARGET_DIR"] = target
    r = subprocess.run(["cargo", "rustdoc", "-q", "-p", crate, "--", "-Z", "unstable-options", "--output-format", "json"],
                       cwd=root or ic.ROOT, env={**os.environ, **env}, capture_output=True, text=True)
    doc = os.path.join(target or os.path.join(root or ic.ROOT, "target"), "doc", crate.replace("-", "_") + ".json")
    if r.returncode or not os.path.exists(doc):
        c.need(False, f"rustdoc JSON of {crate} at {root or ic.ROOT}", r.stderr.strip().split("\n")[-6:]); return None
    return json.load(open(doc))


# ---- ids a qualifier may cite --------------------------------------------------------------------------------------

def known_ids(crate):
    ids = set()
    for f, pat in ((".claude/rules/decisions.md", r"^\|\s*(D\d+)\s*\|"), (".claude/rules/rust-naming-decisions.md", r"^\|\s*(N\d+)\s*\|")):
        ids |= set(re.findall(pat, ic.read(os.path.join(REPO, f)), re.M))
    kinds = {i: "decision" for i in ids}
    for name, kind in (("inventory", "inventory"), ("decisions", "row"), ("improvements", "improvement")):
        for r in ic.rows(ic.spec(crate, "raw", name + ".jsonl")): kinds[r["id"]] = kind
    return kinds


QUAL = re.compile(r"^\s*///\s*(ferrum-only|placement|name|cm6 impl|cm6 deviation):(.*)$", re.M)

# Q168 of ferrum-state: decisions of .claude/rules/decisions.md that a `cm6 deviation:` line may cite in place of a row,
# because the decision itself states the difference and its condition at every call it reaches, and no generated input
# meets it (so no row carries a patch). Adding an id is a consultant's decision (docs/decisions/ferrum-state.md, "Q168").
DEVIATION_DECISIONS = {"D17"}


TEST_CFG = re.compile(r'^\s*#\[cfg\(feature\s*=\s*"__test"\)\]\s*$')


def test_only_lines(text):
    """The 1-based lines of `text` compiled only with the cargo feature `__test` (D15): every line of an item or a block
    whose attributes hold `#[cfg(feature = "__test")]`, and a statement so marked (Q169). Braces in strings and comments
    are not told apart; the crate's code has none at such items."""
    out, stack, depth, pending, start = set(), [], 0, False, None
    for n, l in enumerate(text.split("\n"), 1):
        code = l.split("//", 1)[0]
        if TEST_CFG.match(l): pending, start = True, n; continue
        if pending and code.strip().startswith("#["): continue
        for ch in code:
            if ch == "{":
                depth += 1
                if pending: stack.append(depth); pending = False
            elif ch == "}":
                if stack and stack[-1] == depth: stack.pop(); out.update(range(start, n + 1)) if not stack else None
                depth -= 1
        if stack: out.add(n)
        if pending and code.strip().endswith((";", ",")): out.update(range(start, n + 1)); pending = False  # a statement or a field
    return out


def doc_cm6(text, line):
    """The `cm6:` name of the doc comment that holds the 1-based `line`, or None."""
    lines = text.split("\n")
    lo = hi = line - 1
    while lo > 0 and lines[lo - 1].lstrip().startswith("///"): lo -= 1
    while hi + 1 < len(lines) and lines[hi + 1].lstrip().startswith("///"): hi += 1
    for l in lines[lo:hi + 1]:
        m = re.match(r"\s*///\s*cm6(?: contract)?:\s*(\S+)", l)
        if m: return m.group(1)
    return None


def qualifiers(crate):
    """(file, line, kind, text, [cited ids]) for every qualifier line of src/."""
    out = []
    for f, text in src_files(crate).items():
        for m in QUAL.finditer(text):
            line = text.count("\n", 0, m.start()) + 1
            see = re.search(r"\bsee\s+(.*)$", m.group(2))
            cited = re.findall(r"\b(?:D\d+|N\d+|[a-z]+\.(?:cm6|imp)\.\d+(?:\.d\d+)?)\b", see.group(1)) if see else []
            out.append((f, line, m.group(1), m.group(2).strip(), cited))
    return out


# ---- G1 ------------------------------------------------------------------------------------------------------------

def snake(name):
    return re.sub(r"(?<=[a-z0-9])([A-Z])", r"_\1", re.sub(r"([A-Z]+)([A-Z][a-z])", r"\1_\2", name)).lower()


def internal_members(crate):
    """cm6 members whose doc comment says @internal: (class or '', member) from the package's src/."""
    pkg = crate.replace("ferrum-", "")
    base, out = os.path.join(REPO, "mirrors", "cm6", pkg, "src"), []
    for f in sorted(os.listdir(base)):
        if not f.endswith(".ts"): continue
        text, cls = ic.read(os.path.join(base, f)), ""
        lines = text.split("\n")
        for i, l in enumerate(lines):
            m = re.match(r"^(?:export\s+)?(?:declare\s+)?(?:abstract\s+)?(?:class|interface|type)\s+(\w+)", l)
            if m: cls = m.group(1)
            if "@internal" not in l: continue
            for nxt in lines[i + 1:i + 6]:
                n = re.match(r"^\s*(?:export\s+)?(?:static\s+|readonly\s+|declare\s+|private\s+|protected\s+|public\s+|abstract\s+|override\s+|get\s+|set\s+|function\s+|const\s+|let\s+|class\s+)*([A-Za-z_$][\w$]*)\s*[(:=<?!;]", nxt)
                if n and not nxt.strip().startswith(("*", "//", "/*")):
                    top = bool(re.match(r"^(?:export\s+)?(?:function|const|let|class)\s", nxt))
                    out.append(("" if top else cls, n.group(1), f"mirrors/cm6/{pkg}/src/{f}:{i + 2 + lines[i + 1:i + 6].index(nxt)}"))
                    break
    return out


def public_paths(doc):
    """Every public item path of the crate (rustdoc `paths`, crate 0) and the members of its types: path -> kind."""
    idx, out = doc["index"], {}
    for i, p in doc["paths"].items():
        if p.get("crate_id") != 0: continue
        name = "::".join(p["path"][1:])
        out[name] = p["kind"]
        it = idx.get(i)
        if not it: continue
        inner = it.get("inner", {})
        for k in ("struct", "enum", "union", "trait"):
            if k not in inner: continue
            impls = inner[k].get("impls", [])
            items = inner[k].get("items", [])
            for iid in impls:
                imp = idx.get(str(iid), {}).get("inner", {}).get("impl", {})
                if imp.get("trait") is None and not imp.get("is_synthetic"):
                    items = items + imp.get("items", [])
            for m in items:
                mi = idx.get(str(m))
                if mi and mi.get("name") and (mi.get("visibility") == "public" or k == "trait"):
                    out[f"{name}::{mi['name']}"] = list(mi["inner"])[0]
            if k == "struct":
                kind = inner[k].get("kind", {})
                for fid in (kind.get("plain", {}) or {}).get("fields", []) if isinstance(kind, dict) else []:
                    fi = idx.get(str(fid))
                    if fi and fi.get("visibility") == "public": out[f"{name}::{fi['name']}"] = "field"
    return out


def call_scoped(crate):
    """The public types design.md §6 names as carrying a callback into one call, and so neither Send nor Sync (D6):
    type -> the member named (`(its field `x`)` or `(its variant `X`)`)."""
    sect = re.search(r"^## 6\. .*?(?=^## 7\.)", ic.read(ic.spec(crate, "design.md")), re.M | re.S)
    return dict(re.findall(r"`(\w+)` \(its (?:field|variant) `(\w+)`\)", sect.group(0))) if sect else {}


def send_sync(c, doc, crate):
    idx, bad, generic, n = doc["index"], [], [], 0
    allowed, seen_allowed = call_scoped(crate), {}
    for i, p in doc["paths"].items():
        if p.get("crate_id") != 0 or p["kind"] not in ("struct", "enum", "union"): continue
        it = idx.get(i)
        if not it: continue
        n += 1
        name = "::".join(p["path"][1:])
        inner = it["inner"][p["kind"]]
        params = [g["name"] for g in inner.get("generics", {}).get("params", []) if "type" in g.get("kind", {})]
        for tr in ("Send", "Sync"):
            found = [idx[str(x)]["inner"]["impl"] for x in inner.get("impls", []) if str(x) in idx
                     and (idx[str(x)]["inner"]["impl"].get("trait") or {}).get("path") in (tr, f"core::marker::{tr}", f"std::marker::{tr}")]
            if not found: bad.append(f"{name}: no {tr} implementation in rustdoc JSON"); continue
            neg = [f for f in found if f.get("is_negative")]
            short = p["path"][-1]
            if short in allowed:
                seen_allowed.setdefault(short, []).append(bool(neg))
                if neg:
                    kind = inner.get("kind") if isinstance(inner.get("kind"), dict) else {}
                    members = [idx[str(x)]["name"] for x in ((kind.get("plain") or {}).get("fields", []) + inner.get("variants", [])) if str(x) in idx]
                    if allowed[short] not in members: bad.append(f"{name}: !{tr}, and design.md §6 names its member `{allowed[short]}`, which it does not have")
                    continue
            if neg: bad.append(f"{name}: !{tr}"); continue
            preds = [json.dumps(w) for f in found for w in f.get("generics", {}).get("where_predicates", [])]
            if params:
                generic.append(f"{name}<{', '.join(params)}>: {tr} where {len(preds)} predicate(s): " + "; ".join(bound_text(json.loads(x)) for x in preds))
            elif preds:
                bad.append(f"{name}: {tr} only under {len(preds)} predicate(s): " + "; ".join(bound_text(json.loads(x)) for x in preds))
    stale = [f"{t}: named in design.md §6 as neither Send nor Sync, and it is both (the list is stale)" for t, v in seen_allowed.items() if not any(v)]
    stale += [f"{t}: named in design.md §6, no such public type" for t in allowed if t not in seen_allowed]
    c.say(f"types design.md §6 names as carrying a callback into one call (D6), accepted as neither Send nor Sync, each for its member: {', '.join(f'{t} ({m})' for t, m in allowed.items())}")
    c.need(n > 0 and not bad and not stale, f"public types Send and Sync without condition, or generic, or named in design.md §6 (D6): {n} types, {len(bad) + len(stale)} fail", bad + stale)
    c.say(f"generic public types, each Send and Sync under the bounds of its parameters (the verifier of its unit reads these): {len(generic)}")
    for g in generic: c.say("        " + g)


def bound_text(w):
    if "bound_predicate" in w:
        bp = w["bound_predicate"]
        return f"{ty(bp['type'])}: " + " + ".join(bnd(b) for b in bp.get("bounds", []))
    return json.dumps(w)[:120]


def bnd(b):
    if "trait_bound" in b: return path_text(b["trait_bound"]["trait"])
    if "outlives" in b: return b["outlives"]
    if "use" in b: return "use<" + ", ".join(x if isinstance(x, str) else (x.get("lifetime") or x.get("param") or "?") for x in b["use"]) + ">"
    return "?"


def path_text(p):
    name = p.get("path") or p.get("name") or "?"
    a = p.get("args")
    return name + args_text(a)


def args_text(a):
    if not a: return ""
    if "angle_bracketed" in a:
        parts = []
        for x in a["angle_bracketed"].get("args", []):
            if "type" in x: parts.append(ty(x["type"]))
            elif "lifetime" in x: parts.append(x["lifetime"])
            elif "const" in x: parts.append(str(x["const"].get("expr", "?")))
        for x in a["angle_bracketed"].get("constraints", []):
            parts.append(f"{x['name']}=" + (ty(x["binding"]["equality"]["type"]) if "equality" in x.get("binding", {}) and "type" in x["binding"]["equality"] else "…"))
        return "<" + ", ".join(parts) + ">" if parts else ""
    if "parenthesized" in a:
        p = a["parenthesized"]
        return "(" + ", ".join(ty(t) for t in p.get("inputs", [])) + ")" + (" -> " + ty(p["output"]) if p.get("output") else "")
    return ""


def ty(t):
    if t is None: return "()"
    if "resolved_path" in t: return path_text(t["resolved_path"])
    if "primitive" in t: return t["primitive"]
    if "generic" in t: return t["generic"]
    if "borrowed_ref" in t:
        b = t["borrowed_ref"]
        return "&" + (b["lifetime"] + " " if b.get("lifetime") else "") + ("mut " if b.get("is_mutable") else "") + ty(b["type"])
    if "slice" in t: return "[" + ty(t["slice"]) + "]"
    if "array" in t: return "[" + ty(t["array"]["type"]) + "; " + str(t["array"]["len"]) + "]"
    if "tuple" in t: return "(" + ", ".join(ty(x) for x in t["tuple"]) + ")"
    if "raw_pointer" in t: return "*" + ("mut " if t["raw_pointer"].get("is_mutable") else "const ") + ty(t["raw_pointer"]["type"])
    if "impl_trait" in t: return "impl " + " + ".join(bnd(b) for b in t["impl_trait"])
    if "dyn_trait" in t:
        d = t["dyn_trait"]
        return "dyn " + " + ".join(path_text(x["trait"]) for x in d.get("traits", [])) + (" + " + d["lifetime"] if d.get("lifetime") else "")
    if "function_pointer" in t:
        f = t["function_pointer"]["sig"]
        return "fn(" + ", ".join(ty(x[1]) for x in f["inputs"]) + ")" + (" -> " + ty(f["output"]) if f.get("output") else "")
    if "qualified_path" in t:
        q = t["qualified_path"]
        return f"<{ty(q['self_type'])} as {path_text(q['trait']) if q.get('trait') else '?'}>::{q['name']}"
    if "infer" in t: return "_"
    return json.dumps(t)[:80]


def generics_text(g):
    ps = []
    for p in g.get("params", []):
        k = p.get("kind", {})
        if "type" in k: ps.append(p["name"] + (": " + " + ".join(bnd(b) for b in k["type"].get("bounds", [])) if k["type"].get("bounds") else ""))
        elif "lifetime" in k: ps.append(p["name"])
        elif "const" in k: ps.append(f"const {p['name']}: {ty(k['const']['type'])}")
    w = [bound_text(x) for x in g.get("where_predicates", [])]
    return ("<" + ", ".join(ps) + ">" if ps else "") + (" where " + ", ".join(w) if w else "")


def signatures(doc):
    """path -> signature text, for every public item and member (functions, fields, constants, variants, traits)."""
    idx, out = doc["index"], {}

    def sig(it):
        inner = it.get("inner", {})
        if "function" in inner:
            f = inner["function"]
            ins = ", ".join(f"{n}: {ty(t)}" for n, t in f["sig"]["inputs"])
            return f"fn{generics_text(f['generics'])}({ins})" + (f" -> {ty(f['sig']['output'])}" if f["sig"].get("output") else "")
        if "struct_field" in inner: return ty(inner["struct_field"])
        if "assoc_const" in inner: return "const: " + ty(inner["assoc_const"]["type"])
        if "constant" in inner: return "const: " + ty(inner["constant"]["type"])
        if "static" in inner: return "static: " + ty(inner["static"]["type"])
        if "assoc_type" in inner: return "type"
        if "variant" in inner:
            k = inner["variant"].get("kind")
            if isinstance(k, dict) and "tuple" in k: return "(" + ", ".join(ty(idx[str(x)]["inner"]["struct_field"]) if x is not None and str(x) in idx else "_" for x in k["tuple"]) + ")"
            if isinstance(k, dict) and "struct" in k: return "{" + ", ".join(f"{idx[str(x)]['name']}: {ty(idx[str(x)]['inner']['struct_field'])}" for x in k["struct"]["fields"] if str(x) in idx) + "}"
            return "unit"
        for k in ("struct", "enum", "union", "trait", "type_alias"):
            if k in inner:
                g = inner[k].get("generics")
                return k + (generics_text(g) if g else "") + (" = " + ty(inner[k]["type"]) if k == "type_alias" else "")
        return list(inner)[0] if inner else "?"

    for i, p in doc["paths"].items():
        if p.get("crate_id") != 0 or str(i) not in idx: continue
        it, name = idx[str(i)], "::".join(p["path"][1:])
        out[name] = sig(it)
        inner = it.get("inner", {})
        for k in ("struct", "enum", "union", "trait"):
            if k not in inner: continue
            members = list(inner[k].get("items", [])) + list(inner[k].get("variants", []))
            kind = inner[k].get("kind")
            if k == "struct" and isinstance(kind, dict):
                members += [x for x in (kind.get("plain") or {}).get("fields", [])]
                members += [x for x in (kind.get("tuple") or []) if x is not None]
            for iid in inner[k].get("impls", []):
                imp = idx.get(str(iid), {}).get("inner", {}).get("impl", {})
                if imp.get("trait") is None and not imp.get("is_synthetic") and not imp.get("blanket_impl"):
                    members += imp.get("items", [])
            for m in members:
                mi = idx.get(str(m))
                if mi and (mi.get("visibility") == "public" or k in ("trait", "enum")):
                    out[f"{name}::{mi.get('name') or m}"] = sig(mi)
    return out


def sigdiff(c, crate, skeleton):
    now = rustdoc(c, crate)
    if now is None: return
    wt = os.path.join(REPO, ".scratch", "conformance", crate, "skeleton-tree")
    if not os.path.isdir(wt):
        r = subprocess.run(["git", "worktree", "add", "--detach", wt, skeleton], cwd=REPO, capture_output=True, text=True)
        if r.returncode: c.need(False, f"git worktree at {skeleton}", [r.stderr.strip()]); return
    else:
        subprocess.run(["git", "checkout", "-q", "--detach", skeleton], cwd=wt, capture_output=True)
    old = rustdoc(c, crate, root=wt, target=os.path.join(wt, "target"))
    if old is None: return
    a, b = signatures(old), signatures(now)
    added = sorted(set(b) - set(a)); removed = sorted(set(a) - set(b))
    changed = sorted(k for k in set(a) & set(b) if a[k] != b[k])
    lines = []
    for k in removed: lines.append({"item": k, "change": "removed", "skeleton": a[k]})
    for k in added: lines.append({"item": k, "change": "added", "now": b[k]})
    for k in changed: lines.append({"item": k, "change": "changed", "skeleton": a[k], "now": b[k]})
    for l in lines:
        l["commits"] = commits_for(crate, l["item"], skeleton)
    path = os.path.join(out_dir(crate), "signatures.jsonl")
    with open(path, "w", encoding="utf8") as f:
        for l in lines: f.write(json.dumps(l, ensure_ascii=False) + "\n")
    c.say(f"public signatures: {len(a)} at the skeleton {skeleton}, {len(b)} now; {len(changed)} changed, {len(added)} added, {len(removed)} removed; each with the commits that touched its name since the skeleton: {os.path.relpath(path, REPO)} (for the consultant's acceptance)")
    unq = [l["item"] for l in lines if not any(re.search(r"\bQ\d+", s) for s in l["commits"])]
    c.say(f"of these, {len(unq)} have no commit since the skeleton whose subject names a question (the consultant reads which question changed each)")


def commits_for(crate, item, since):
    name = item.split("::")[-1]
    r = subprocess.run(["git", "log", "--format=%h %s", f"{since}..HEAD", "-S", name, "--", os.path.join("crates", crate, "src")],
                       cwd=REPO, capture_output=True, text=True)
    return [l for l in r.stdout.strip().split("\n") if l][:8]


def g1(c, crate, args):
    kinds = known_ids(crate)
    qs = qualifiers(crate)
    bad = [f"src/{f}:{l} {k}: cites {x}, which does not exist" for f, l, k, _, ids in qs for x in ids if x not in kinds]
    nosee = [f"src/{f}:{l} {k}: {t[:100]}" for f, l, k, t, ids in qs if k in ("ferrum-only", "placement", "name", "cm6 impl") and not ids]
    c.need(not bad and not nosee, f"qualifier lines (`ferrum-only`, `placement`, `name`, `cm6 impl`, `cm6 deviation`) cite ids that exist: {len(qs)} lines, {collections.Counter(k for _, _, k, _, _ in qs)}; {len(bad)} cite a missing id, {len(nosee)} cite none", bad + nosee)
    doc = rustdoc(c, crate)
    if doc is None: return
    pub = public_paths(doc)
    lower = {}
    for p in pub: lower.setdefault(p.split("::")[-1].lower(), []).append(p)
    design = ic.read(ic.spec(crate, "design.md"))
    found, undecided = [], []
    for cls, member, at in internal_members(crate):
        rust = snake(member)
        hits = [p for p in lower.get(rust.lower(), []) + lower.get(member.lower(), [])
                if (len(p.split("::")) > 2 and p.split("::")[-2] == cls if cls else len(p.split("::")) == 2)]
        for h in sorted(set(hits)):
            found.append(f"{cls + '.' if cls else ''}{member} ({at}) -> {h}")
            if f"`{h.split('::')[-1]}`" not in design and member not in design: undecided.append(found[-1])
    c.say(f"cm6 members marked @internal: {len(internal_members(crate))}; public in the crate under that name: {len(found)} (outside the feature __test)")
    for f in found: c.say("        " + f)
    c.need(not undecided, f"every @internal member public in the crate is named in design.md: {len(undecided)} are not", undecided)
    inv = ic.rows(ic.spec(crate, "raw", "inventory.jsonl"))
    stand = []
    for r in inv:
        if r["disposition"] != "DROP": continue
        parts = r["item"].replace("^", ".").split(".")
        member = snake(parts[-1])
        for p in pub:
            segs = p.split("::")
            if segs[-1] in (member, parts[-1]) and (len(parts) == 1 or (len(segs) > 1 and segs[-2] == parts[0])):
                stand.append(f"{r['id']} {r['item']}: {p}")
    c.need(not stand, f"no public stand-in named after a DROP item ({sum(r['disposition'] == 'DROP' for r in inv)} items): {len(stand)}", stand)
    send_sync(c, doc, crate)
    if "--skeleton" in args:
        sigdiff(c, crate, args[args.index("--skeleton") + 1])


# ---- G6 ------------------------------------------------------------------------------------------------------------

def g6(c, crate, args):
    kinds = known_ids(crate)
    rows = ic.rows(ic.spec(crate, "raw", "improvements.jsonl"))
    adopted = {r["id"] for r in rows if r["status"] == "adopted"}
    dev = [q for q in qualifiers(crate) if q[2] == "cm6 deviation"]
    c.say(f"`cm6 deviation:` lines: {len(dev)}")
    for f, l, _, t, ids in dev: c.say(f"        src/{f}:{l}: {t[:160]} -> {', '.join(f'{i} ({kinds.get(i, 'missing')})' for i in ids)}")
    notrow = [f"src/{f}:{l}: cites {', '.join(f'{i} ({kinds.get(i, 'missing')})' for i in ids) or 'nothing'}" for f, l, _, _, ids in dev
              if not any(kinds.get(i) == "row" or i in DEVIATION_DECISIONS or i in adopted for i in ids)]
    c.need(not notrow, f"every `cm6 deviation:` names a row of raw/decisions.jsonl, a decision of {sorted(DEVIATION_DECISIONS)} (Q168) or an adopted improvement row: {len(notrow)} do not", notrow)
    texts = src_files(crate)
    nodoc = [f"src/{f}:{l}" for f, l, _, _, ids in dev if set(ids) & DEVIATION_DECISIONS and not doc_cm6(texts[f], l)]
    c.need(not nodoc, f"every `cm6 deviation:` citing {sorted(DEVIATION_DECISIONS)} sits in a doc comment with a `cm6:` line, which ties it to its item: {len(nodoc)} do not", nodoc)
    # Q143: the other direction. A row of a deviation class is a difference a caller observes; prose naming it is not
    # the annotation, because neither this join nor a reader searching one form finds it.
    cited = {i for *_, ids in dev for i in ids}
    devrows = [r for r in ic.rows(ic.spec(crate, "raw", "decisions.jsonl")) if r["class"].startswith("deviation")]
    bare = [f"{r['id']} ({r['class']})" for r in devrows if r["id"] not in cited]
    c.need(not bare, f"every row of a deviation class is cited by a `cm6 deviation:` line: {len(bare)} of {len(devrows)} are not", bare)
    # the improvement delta (plan.md "Improvement delta" step 3 item 4): a deviation line names an improvement only once
    # the row is adopted, and every adopted row that replaces a behavior of cm6 is named by one
    imp = [f"src/{f}:{l}: {i} ({next((r['status'] for r in rows if r['id'] == i), 'missing')})" for f, l, _, _, ids in dev for i in ids if kinds.get(i) == "improvement" and i not in adopted]
    c.need(not imp, f"no `cm6 deviation:` names an improvement row not adopted: {len(imp)}", imp)
    # --later (Q207): the rows of the batch after this code commit, adopted at their references and not yet made, are
    # left out of the check below, and no deviation line may name one yet
    later = [x for x in args[args.index("--later") + 1].split(",") if x] if "--later" in args else []
    if later:
        c.need(all(x in adopted for x in later), f"every --later row is adopted: {later}", [x for x in later if x not in adopted])
        early = [f"src/{f}:{l}: {i}" for f, l, _, _, ids in dev for i in ids if i in later]
        c.need(not early, f"no `cm6 deviation:` names a --later row ({', '.join(later)}): {len(early)}", early)
    owed = [r for r in rows if r["id"] in adopted and r.get("kind") == "replaces" and r["id"] not in later]
    unnamed = sorted(r["id"] for r in owed if r["id"] not in cited)
    c.need(not unnamed, f"every adopted improvement row of kind `replaces` is named by a `cm6 deviation:` line (from its code commit on){', the --later rows left out' if later else ''}: {len(unnamed)} of {len(owed)} are not", unnamed)
    c.say(f"improvement rows: {dict(collections.Counter(r['status'] for r in rows))}; adopted with code: {sum(r['status'] == 'adopted' for r in rows)}")
    c.say("`candidate` rows and the point at which each is evaluated (each must be a point not yet past):")
    for r in rows:
        if r["status"] == "candidate": c.say(f"        {r['id']}: {r.get('when')}")
    if "--row" in args: g6_reach(c, crate, args[args.index("--row") + 1], args[args.index("--changed") + 1], adopted)


def touched_lines(crate, rev):
    """{file under src/: [(first, last, code, deletion)]} the lines of the working tree of a `.rs` file the diff from
    `rev` touches: each added or changed line as a span of one, its `code` false when it is blank, a comment or a `use`
    (M77: a `cm6 deviation:` line changes no body); and, for a hunk that removes a line of code, the span from the line
    before it to the line after it, `deletion` true, which touches a body only when both are inside it (a function
    removed after another's closing brace touches that one not)."""
    r = ic.run(["git", "diff", "-U0", rev, "--", os.path.relpath(ic.crate_dir(crate, "src"), REPO)])
    is_code = lambda t: bool(t.strip()) and not re.match(r"\s*(//|(pub(\([\w:]+\))? )?use\b)", t)
    out, f, hunks = collections.defaultdict(list), None, []
    for l in r.stdout.split("\n"):
        if l.startswith("+++ "): f = l[6:].split("/src/", 1)[1] if l[4:] != "/dev/null" and l.endswith(".rs") else None
        m = re.match(r"@@ -\S+ \+(\d+)(?:,(\d+))? @@", l)
        if m: hunks.append([f, int(m.group(1)), int(m.group(2) if m.group(2) is not None else 1), False, []])
        elif hunks and l.startswith("-") and not l.startswith("---"): hunks[-1][3] |= is_code(l[1:])
        elif hunks and l.startswith("+") and not l.startswith("+++"): hunks[-1][4].append(is_code(l[1:]))
    for f, a, n, removed, added in hunks:
        if f is None: continue
        out[f] += [(a + i, a + i, added[i], False) for i in range(n)]
        if removed: out[f].append((a - 1 if n else a, a + n if n else a + 1, True, True))
    return out


def unbuilt_lines(text):
    """The lines of a source file no application build compiles: those of `test_only_lines` (the feature `__test`,
    D15) and those of a `#[cfg(test)]` module, from the attribute to its closing brace."""
    lines, out, i = text.split("\n"), set(test_only_lines(text)), 0
    while i < len(lines):
        if re.match(r"\s*#\[cfg\(test\)\]", lines[i]):
            j, depth, opened = i, 0, False
            while j < len(lines):
                depth += lines[j].count("{") - lines[j].count("}"); opened |= "{" in lines[j]
                if opened and depth <= 0: break
                if not opened and lines[j].rstrip().endswith(";"): break
                j += 1
            out |= set(range(i + 1, j + 2)); i = j
        i += 1
    return out


def g6_reach(c, crate, row, rev, adopted):
    """M69 (plan.md "Improvement delta" step 3 item 3): the items a row's deviation line goes on, from the call graph
    the compiler resolves (tools/mir_graph.py, as `panics --reach` builds it), not from a card's list."""
    import mir_graph as mg
    c.need(row in adopted, f"{row} is an adopted improvement row")
    files, fns = src_files(crate), panic_sections(crate)
    g = mg.build(crate, fns, files, impl_types, mg.emit(REPO, crate, os.path.join(out_dir(crate), "panics", "mir")))
    touched = touched_lines(crate, rev)
    # each touched line of code seeds the innermost MIR body holding it (a closure in a static's initializer included,
    # M77); a line of code no body holds (a const, a field, an attribute) seeds nothing, so it is a finding unless
    # unmarked.txt says why, never a silent pass; a deletion between two bodies is printed (its callers changed too)
    seeds, outside, between = [], [], []
    for f, spans in touched.items():
        if f.startswith("__test"): continue  # D15: compiled only with the feature `__test`
        test_only = unbuilt_lines(files.get(f, ""))
        for a, b, code, deletion in spans:
            if not code or a in test_only: continue
            na, nb = g["site_node"](f, a), g["site_node"](f, b)
            if na is not None and na == nb:
                if na not in seeds: seeds.append(na)
            elif deletion: between.append(f"src/{f}:{a}")
            else: outside.append(f"src/{f}:{a}")
    c.say(f"bodies the diff from {rev} touches: {len(seeds)}")
    for n in seeds:
        src = g["nodes"][n]["src"]
        c.say(f"        {src['key'] if src else n}")
    if between: c.say(f"deletions between two bodies (they seed nothing): {', '.join(between)}")
    pub = lambda fn: fn["public"] or fn.get("entry")  # a method of a foreign trait's impl on a public type (M78)
    pub_ids = {g["by_src"][fn["key"]]["id"]: fn for fn in fns if pub(fn) and fn["key"] in g["by_src"]}
    pub_reach = {i: g["reach"](i) for i in pub_ids}
    unreached = [n for n in seeds if n not in pub_ids and not any(n in r for r in pub_reach.values())]
    c.need(not unreached, f"every body the diff from {rev} touches is public or reached by a public function: {len(unreached)} are not", unreached)
    seeds = set(seeds)
    num = re.search(r"\.imp\.(\d+)$", row)
    listed_path = os.path.join(ic.spec(crate, "conformance"), "delta", f"imp{num.group(1) if num else row}", "unmarked.txt")
    listed, odd = {}, []
    if os.path.exists(listed_path):
        for l in ic.read(listed_path).split("\n"):
            if not l.strip() or l.startswith("#"): continue
            m = re.match(r"(\S+) - (.+)$", l.strip())
            if m: listed[m.group(1)] = m.group(2)
            else: odd.append(l)
    c.need(not odd, f"every line of {os.path.relpath(listed_path, REPO)} is `<Type::name> - <reason>` or `src/<file>:<line> - <reason>`: {len(odd)} are not", odd)
    at = lambda k: re.match(r"src/\S+:\d+$", k)
    bare = [x for x in outside if x not in listed]
    c.need(not bare, f"every touched line of code that no body holds is listed in {os.path.relpath(listed_path, REPO)} with why: {len(bare)} are not", bare)
    names = lambda fn: re.findall(r"cm6 deviation:.*\bsee\b.*", fn["docs"])
    need, bad = [], []
    for fn in fns:
        if not pub(fn) or fn["key"] not in g["by_src"]: continue
        if not (pub_reach[g["by_src"][fn["key"]]["id"]] & seeds): continue
        marked = any(re.search(rf"\b{re.escape(row)}\b", t) for t in names(fn))
        need.append(fn)
        c.say(f"        reaches a changed function: {fn['key']}: {'line' if marked else 'listed' if fn['qual'] in listed else 'NEITHER'}")
        if not marked and fn["qual"] not in listed: bad.append(fn["key"])
    c.need(not bad, f"every public function reaching a function the diff from {rev} touches carries a `cm6 deviation:` line naming {row} or is in {os.path.relpath(listed_path, REPO)}: {len(bad)} of {len(need)} neither", bad)
    quals = {fn["qual"] for fn in need}
    stale = sorted(k for k in listed if ((k not in outside) if at(k) else (k not in quals)))
    c.need(not stale, f"every function {os.path.relpath(listed_path, REPO)} lists reaches a changed function: {len(stale)} do not", stale)


# ---- G9 ------------------------------------------------------------------------------------------------------------

PHONES = ("aarch64-linux-android", "armv7-linux-androideabi", "aarch64-apple-ios")


def g9(c, crate, args):
    r = ic.run(["cargo", "tree", "-p", crate, "-e", "normal", "--prefix", "none", "--format", "{p} {l}"])
    deps = sorted({l.strip() for l in r.stdout.split("\n") if l.strip()})
    c.say(f"cargo tree -p {crate} -e normal (each package once, with its license):")
    for d in deps: c.say("        " + d)
    direct = ic.run(["cargo", "tree", "-p", crate, "-e", "normal", "--depth", "1", "--prefix", "none", "--format", "{p}"])
    names = sorted({l.split()[0] for l in direct.stdout.split("\n") if l.strip()} - {crate})
    sect = re.search(r"^## 1\. Modules(.*?)^## ", ic.read(ic.spec(crate, "design.md")), re.M | re.S)
    allowed = set(re.findall(r"`([\w-]+)`(?:\s+\d[\w.]*)?\s*\(", sect.group(1))) if sect else set()  # `name` (license) or `name` <version> (license)
    extra = [n for n in names if n not in allowed]
    c.need(r.returncode == 0 and not extra, f"direct dependencies: {names}; named in design.md §1: {sorted(allowed)}; not named: {len(extra)}", extra)
    copyleft = [d for d in deps if re.search(r"\b(GPL|LGPL|AGPL|MPL|EPL|CDDL|EUPL|OSL|CC-BY-SA)", d)]
    nolic = [d for d in deps if len(d.split()) < 3]
    c.need(not copyleft and not nolic, f"no copyleft license in the tree, every package with a license: {len(copyleft)} copyleft, {len(nolic)} without", copyleft + nolic)
    meta = json.loads(ic.run(["cargo", "metadata", "--no-deps", "--format-version", "1"]).stdout)
    mine = [p for p in meta["packages"] if p["name"] == crate]
    c.need(bool(mine) and mine[0].get("license") == "MIT", f"{crate} declares license MIT (D9): {mine[0].get('license') if mine else 'no package'}")
    for t in PHONES:  # D18: no surface shows it until a phone's exists
        a = ic.run(["rustup", "target", "add", t])
        b = ic.run(["cargo", "check", "-q", "-p", crate, "--lib", "--target", t]) if a.returncode == 0 else a
        c.need(b.returncode == 0, f"{crate} builds for {t} (D18)", (b.stderr or "").strip().split("\n")[-20:] if b.returncode else [])
    src = os.path.join(ic.ROOT, "crates", crate, "src")
    cfg = [f"{os.path.relpath(p, ic.ROOT)}:{n}" for d, _, fs in os.walk(src) for f in fs if f.endswith(".rs") for p in [os.path.join(d, f)]
           for n, l in enumerate(ic.read(p).split("\n"), 1) if re.search(r"\btarget_(os|family|env|vendor|arch|pointer_width)\b|\bcfg!?\((any\(|all\(|not\()*(unix|windows)\b", l)]
    c.need(not cfg, f"no source branches on the platform it is compiled for (D18): {len(cfg)}", cfg)


# ---- G10 -----------------------------------------------------------------------------------------------------------

def g10(c, crate, args):
    named_path = ic.target(crate, "named.json")
    if not os.path.exists(named_path):
        c.need(False, f"{os.path.relpath(named_path, ic.ROOT)} (run `python3 tools/impl_check.py {crate} handoff` first)"); return
    named = json.load(open(named_path))
    doc = rustdoc(c, crate)
    if doc is None: return
    have = set()
    for i, it in doc["index"].items():
        if it.get("crate_id") != 0: continue
        for l in (it.get("docs") or "").split("\n"):
            l = l.strip()
            if l.startswith("cm6:"): have.add(l[4:].strip().replace("^", "."))
            if l.startswith("cm6 impl:"): have.add(l[len("cm6 impl:"):].split(", see")[0].strip().replace("^", "."))
    inv = {r["id"]: r for r in ic.rows(ic.spec(crate, "raw", "inventory.jsonl"))}
    by_item = collections.defaultdict(list)
    for b in ic.rows(ic.spec(crate, "raw", "behaviors.jsonl")): by_item[b["item_id"]].append(b["id"])
    xc = ic.rows(ic.spec(crate, "raw", "xc.jsonl"))
    per, fails, accepted = collections.Counter(), [], []
    for r in xc:
        if r["direction"] != "offers": continue
        it = inv.get(r["item_id"])
        why = []
        if not it: why.append("no inventory row")
        elif it["disposition"] != "CORE": why.append(f"item {it['disposition']}")
        elif it["item"].replace("^", ".") not in have: why.append("no counterpart")
        else:
            checked = lambda b: any(not k.startswith("accepted") for k in named.get(b, []))
            un = [b for b in by_item[r["item_id"]] if b not in named]
            acc = [b for b in by_item[r["item_id"]] if b in named and not checked(b)]
            if not by_item[r["item_id"]]: why.append("the item has no behavior row")
            if un: why.append(f"behaviors not named by a passing check: {un}")
            if acc and not why: accepted.append(f"{r['capability']} -> {r['crate']} ({r['item_id']}): " + "; ".join(f"{b} ({named[b][0]})" for b in acc))
        if why: fails.append(f"{r['capability']} -> {r['crate']} ({r['item_id']}): {'; '.join(why)}")
        else: per[r["crate"]] += 1
    offers = sum(1 for r in xc if r["direction"] == "offers")
    needs = [r for r in xc if r["direction"] != "offers"]
    c.say("capabilities offered, each with its counterpart and every behavior named by a passing check, per consuming crate:")
    for k, v in sorted(per.items(), key=lambda x: -x[1]): c.say(f"        {k}: {v}")
    c.say(f"capabilities that pass with a behavior the hand-off accepted with no check (a `form` row, or input excluded by type), the consultant reads these: {len(accepted)}")
    for x in accepted: c.say("        " + x)
    c.need(not fails, f"G10: {offers} capabilities offered, {offers - len(fails)} pass; capabilities needed from another crate: {len(needs)}", fails)


# ---- the lists for the verifiers ------------------------------------------------------------------------------------

LISTS = {
    "panics (G9)": r"\.unwrap\(\)|\.expect\(|\bpanic!|\bunreachable!|\bunimplemented!|\btodo!",
    "shared state (G7)": r"\bstatic\b|\bLazyLock\b|\bOnceLock\b|\bOnceCell\b|\bAtomic\w+|\bMutex\b|\bRwLock\b|\bCell\b|\bRefCell\b|\bthread_local!",
    "sentinels and their arithmetic (G7)": r"usize::MAX|isize::MAX|i32::MAX|u32::MAX|1_000_000_000|1e9|\bFAR\b|\bBIG\b|\bC::|wrapping_|saturating_|checked_|\bas (?:usize|isize|i64|u64|i32|u32|f64)\b",
}


def code_lines(text):
    """(line number, code) for each line of a source outside comments and outside `#[cfg(test)]` modules."""
    toks = ic.tokens(text)
    keep = collections.defaultdict(list)
    skip_until, depth, i = None, 0, 0
    test_ranges = []
    for j, (k, t, l) in enumerate(toks):
        if k == "punct" and t == "#" and j + 5 < len(toks) and [x[1] for x in toks[j + 1:j + 6]] == ["[", "cfg", "(", "test", ")"]:
            m = j
            while m < len(toks) and toks[m][1] != "{": m += 1
            d, e = 0, m
            while e < len(toks):
                if toks[e][1] == "{": d += 1
                elif toks[e][1] == "}":
                    d -= 1
                    if d == 0: break
                e += 1
            test_ranges.append((toks[j][2], toks[min(e, len(toks) - 1)][2]))
    for k, t, l in toks:
        if k == "comment" or any(a <= l <= b for a, b in test_ranges): continue
        keep[l].append(t)
    src = text.split("\n")
    return [(l, src[l - 1].strip()) for l in sorted(keep)]


def lists(c, crate, args):
    us = ic.units(crate)
    unit_of = {m: f"{u['id']} {n}" for n, u in us.items() for m in u["modules"]}
    files = {f: t for f, t in src_files(crate).items() if f != "__test.rs" and not f.startswith("__test" + os.sep)}
    path = os.path.join(out_dir(crate), "lists.md")
    out = [f"# Lists for the verifiers of {crate} (tools/conf_check.py lists)", ""]
    for title, pat in LISTS.items():
        rx = re.compile(pat)
        out += [f"## {title}", ""]
        total = 0
        for f in sorted(files, key=lambda f: (unit_of.get(f[:-3], "~ crate"), f)):
            hits = [(l, s) for l, s in code_lines(files[f]) if rx.search(s)]
            if not hits: continue
            total += len(hits)
            out.append(f"### {unit_of.get(f[:-3], 'crate-wide')}: `crates/{crate}/src/{f}` ({len(hits)})")
            out += [f"- `src/{f}:{l}` {s}" for l, s in hits] + [""]
        c.say(f"{title}: {total} lines")
        out.append("")
    with open(path, "w", encoding="utf8") as fh: fh.write("\n".join(out))
    c.say(f"written: {os.path.relpath(path, REPO)}")


# ---- the functions mutation runs on --------------------------------------------------------------------------------

def fns_with_spans(text):
    """Every fn with a body: name, first line, last line, public or not, doc comment, called names."""
    toks, out = ic.tokens(text), []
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
        d, e = 0, j
        while e < len(toks):
            if toks[e][0] == "punct" and toks[e][1] == "{": d += 1
            elif toks[e][0] == "punct" and toks[e][1] == "}":
                d -= 1
                if d == 0: break
            e += 1
        b, docs, public = i - 1, [], False
        while b >= 0 and not (toks[b][0] == "punct" and toks[b][1] in "{};"):
            if toks[b][0] == "comment": docs.append(toks[b][1])
            if toks[b][0] == "ident" and toks[b][1] == "pub":
                public = not (b + 1 < len(toks) and toks[b + 1][1] == "(")
            b -= 1
        body = [x for x in toks[j + 1:e] if x[0] != "comment"]
        calls = {body[k][1] for k in range(len(body) - 1) if body[k][0] == "ident" and body[k + 1][1] == "("}
        calls |= {body[k][1] for k in range(1, len(body)) if body[k][0] == "ident" and body[k - 1][1] in (".", "::")}
        free = {body[k][1] for k in range(len(body) - 1) if body[k][0] == "ident" and body[k + 1][1] == "("
                and (k == 0 or body[k - 1][1] != ".")}
        out.append({"name": toks[i + 1][1], "line": line, "end": toks[min(e, len(toks) - 1)][2], "public": public,
                    "docs": "\n".join(docs[::-1]), "calls": calls, "free": free})
    return out


# a std trait's method (`impl Clone for …`) is not a helper of the function that calls `.clone()`
CALL_STD = {"clone", "default", "drop", "fmt", "eq", "ne", "hash", "deref", "deref_mut", "from", "into", "partial_cmp",
            "cmp", "as_ref", "borrow", "index", "into_iter"}


def crate_fns(crate):
    """Every fn with a body in src/ outside __test, with its file."""
    fns = []
    for f, text in src_files(crate).items():
        if f.startswith("__test"): continue
        for fn in fns_with_spans(text): fn["file"] = f; fns.append(fn)
    return fns


def reached(fns, seeds, helper=lambda fn: not fn["public"]):
    """The mutation selector's call rule: the seeds and the private functions they call, transitively, by name; in
    another file only by a free or path call to a name no other private function has. Keyed by (file, line).
    `helper` says which functions the rule walks into (the items tie walks every function with no `cm6:` line)."""
    private = collections.defaultdict(list)
    for fn in fns:
        if helper(fn) and fn["name"] not in CALL_STD: private[fn["name"]].append(fn)
    chosen, todo = {(f["file"], f["line"]): f for f in seeds}, list(seeds)
    while todo:
        fn = todo.pop()
        for name in fn["calls"]:
            for h in private.get(name, []):
                # a method call `.name(` is too often another type's method
                if h["file"] != fn["file"] and (name not in fn["free"] or len(private[name]) > 1): continue
                k = (h["file"], h["line"])
                if k not in chosen: chosen[k] = h; todo.append(h)
    return chosen


MIR_TEXT, MIR_GRAPH = {}, {}


def graph_reached(crate, fns, seeds, helper):
    """The union's second half (Q151, plan step 5 (a)): the functions of `fns` reached from the seeds on the call graph of
    the library's MIR (tools/mir_graph.py), walking into a body only when it is a seed, a closure, or a function `helper`
    accepts. Keyed by (file, line), as `reached`."""
    import mir_graph as mg
    if crate not in MIR_TEXT: MIR_TEXT[crate] = mg.emit(REPO, crate, os.path.join(out_dir(crate), "panics", "mir"))
    key = (crate, id(fns))  # one build per list of functions: `items` asks once per annotated function
    if MIR_GRAPH.get("key") != key: MIR_GRAPH.update(key=key, graph=mg.build(crate, fns, src_files(crate), impl_types, MIR_TEXT[crate]))
    g = MIR_GRAPH["graph"]
    nodes, edges = g["nodes"], g["edges"]
    seed_ids = {g["by_src"][fn["key"]]["id"] for fn in seeds if fn.get("key") in g["by_src"]}
    out, seen, todo = {}, set(seed_ids), list(seed_ids)
    while todo:
        x = todo.pop()
        for y in edges[x]:
            if y in seen: continue
            src = nodes[y]["src"]
            if src is not None and not helper(src) and y not in seed_ids: continue
            seen.add(y); todo.append(y)
            if src is not None: out[(src["file"], src["line"])] = src
    for fn in seeds: out[(fn["file"], fn["line"])] = fn
    return out


def listed_mutants(c, crate):
    """Every mutant cargo mutants generates for the crate's current code, as its `--list --json` gives them."""
    r = ic.run(["cargo", "mutants", "-p", crate, "--features", "__test", "--list", "--json"])
    try: return json.loads(r.stdout)
    except ValueError: c.need(False, "cargo mutants --list --json", r.stderr.strip().split("\n")[-6:]); return None


def closed_mutant_name(crate, x):
    """The cargo-mutants name of a CLOSED `mutant` line's mutant at the line's current place, or None when its id
    has no column or its code line changed since its `at`."""
    at = record_line(crate, x); m = re.match(r"src/\S+?:\d+:(\d+) (.*)$", x["id"])
    if not (at and at[1] is not None and m): return None
    return f"crates/{crate}/src/{at[0]}:{at[1]}:{m.group(1)}: {m.group(2)}"


def mutants(c, crate, args):
    if not args: sys.exit("mutants: give the cm6 names, comma-separated (or - for none)")
    names = [n.strip() for n in args[0].split(",") if n.strip() and n.strip() != "-"]
    fns = crate_fns(crate)
    def names_it(fn, n):
        """A `cm6:` line naming n (a static member written with `^`), or a private function's "cm6's `n`"."""
        docs = fn["docs"].replace("^", ".")
        return bool(re.search(rf"cm6(?: impl)?:\s*{re.escape(n)}\s*$", docs, re.M)
                    or (not fn["public"] and re.search(rf"cm6's (?:`@internal` )?`{re.escape(n)}`", docs)))
    seeds = [fn for fn in fns if any(names_it(fn, n) for n in names)]
    found = {n for n in names if any(names_it(fn, n) for fn in seeds)}
    c.need(found == set(names), f"each named cm6 item has a function whose `cm6:` line names it: {len(found)} of {len(names)}", sorted(set(names) - found))
    if "--changed" in args:
        # plan step 5 (f): the functions a round changed are seeds too; a fn is changed when a line of its body
        # (first to last line) is added or changed since <rev>, or a line of it was deleted there
        rev = args[args.index("--changed") + 1]
        d = ic.run(["git", "diff", "-U0", rev, "--", os.path.relpath(ic.crate_dir(crate, "src"), REPO)]).stdout
        touched, f = collections.defaultdict(set), None
        for l in d.split("\n"):
            m = re.match(r"^\+\+\+ b/.*?/src/(\S+)$", l)
            if m: f = m.group(1); continue
            m = re.match(r"^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@", l)
            if m and f:
                a, n = int(m.group(1)), int(m.group(2) or 1)
                touched[f].update(range(a, a + n) if n else (a, a + 1))
        changed = [fn for fn in fns if any(fn["line"] <= x <= fn["end"] for x in touched.get(fn["file"], ()))]
        new = [fn for fn in changed if fn not in seeds]
        c.say(f"functions changed since {rev}: {len(changed)}, {len(new)} of them not already a seed by name")
        seeds = seeds + new
    if "--open-mutants" in args:
        # plan step 5 (g′) item 3: every function an open `mutant` line names, found at the line's current place
        open_v = RECHECK_FINDINGS - {"NONCONFORMANT"}; held, lost, support = [], [], []
        for x in item_tie(crate)["lines"]:
            if x["kind"] != "mutant" or x["verdict"] not in open_v: continue
            at = record_line(crate, x)
            fn = next((fn for fn in fns if at and at[1] is not None and fn["file"] == at[0] and fn["line"] <= at[1] <= fn["end"]), None)
            if not fn and at:  # its line changed: the one function of that file with the name its id ends on (`in <name>`, last path segment)
                m = re.search(r" in (?:<impl .*?>::)?(?:\S*::)?(\w+)$", x["id"])
                cand = [fn for fn in fns if m and fn["file"] == at[0] and fn["name"] == m.group(1)]
                fn = cand[0] if len(cand) == 1 else None
            if not fn and at and at[0].startswith("__test"):  # M93: test support (D15) has no entry in crate_fns; its mutant by name
                support.append((x, closed_mutant_name(crate, x))); continue
            (held if fn else lost).append((x, fn))
        c.need(not lost, f"every open mutant line is placed in a function at its current line: {len(lost)} are not", [f"{x['file']}:{x['line']} {x['id']}" for x, _ in lost])
        new = [fn for _, fn in held if fn not in seeds]
        new = [fn for i, fn in enumerate(new) if fn not in new[:i]]
        c.say(f"open mutant lines: {len(held)}, in {len({id(fn) for _, fn in held})} functions, {len(new)} of them not already a seed")
        seeds = seeds + new
    by_name = reached(fns, seeds)
    by_graph = graph_reached(crate, fns, seeds, lambda fn: not fn["public"])
    chosen = {**by_graph, **by_name}
    c.say(f"functions: {len(seeds)} seeds (a named `cm6:` line, or changed with --changed), {len(chosen) - len(seeds)} private functions they call (transitively, the union of the call rule by name, "
          f"in another file only by a free or path call to a name no other private function has, and the MIR call graph, Q151): "
          f"{len(set(by_graph) - set(by_name))} only by the graph, {len(set(by_name) - set(by_graph))} only by name")
    ms = listed_mutants(c, crate)
    if ms is None: return
    pick = []
    for m in ms:
        f = os.path.relpath(os.path.join(REPO, m["file"]), ic.crate_dir(crate, "src"))
        fl = m.get("function") or {}
        sp = fl.get("span", {})
        if any(k[0] == f and sp.get("start", {}).get("line", 0) <= fn["line"] <= sp.get("end", {}).get("line", -1) for k, fn in chosen.items()):
            pick.append(m["name"])
    if "--open-mutants" in args and support:
        # an open mutant line of src/__test*.rs (M93) runs by its exact name; one cargo mutants no longer lists fails
        listed = {m["name"] for m in ms}
        gone = [f"{x['file']}:{x['line']} {x['id']}" for x, n in support if n not in listed]
        pick += [n for _, n in support if n in listed and n not in pick]
        c.say(f"open mutant lines of test support (src/__test*.rs, M93), added by name: {len(support) - len(gone)}")
        c.need(not gone, f"every open mutant line of test support names a mutant cargo mutants lists: {len(gone)} do not", gone)
    if "--closed-mutants" in args:
        # M53: a CLOSED mutant line stands on a run of the round's last checks that generates and catches its mutant;
        # a repro stands in only for a mutant cargo mutants no longer generates (its code changed)
        listed = {m["name"] for m in ms}; added, gone = [], []
        for x in item_tie(crate)["lines"]:
            if x["kind"] != "mutant" or x["verdict"] != "CLOSED": continue
            n = closed_mutant_name(crate, x)
            if n in listed:
                if n not in pick: pick.append(n); added.append(n)
            elif not x.get("repro"): gone.append(f"{x['file']}:{x['line']} {x['id']}")
        c.say(f"CLOSED mutant lines whose mutant is not already picked: {len(added)}, added by name")
        c.need(not gone, f"every CLOSED mutant line cargo mutants no longer lists holds a repro: {len(gone)} do not", gone)
    path = os.path.join(out_dir(crate), "mutants.toml")
    with open(path, "w", encoding="utf8") as fh:
        fh.write("# written by tools/conf_check.py mutants; one exact name per mutant\nexamine_re = [\n")
        for p in pick: fh.write("  " + json.dumps("^" + re.escape(p) + "$") + ",\n")
        fh.write("]\n")
    listing = os.path.join(out_dir(crate), "mutant-functions.txt")
    with open(listing, "w", encoding="utf8") as fh:
        for (f, l), fn in sorted(chosen.items()):
            how = " (seed)" if fn in seeds else " (graph only)" if (f, l) not in by_name else ""
            fh.write(f"src/{f}:{l} {fn['name']}{how}\n")
    c.need(bool(pick), f"mutants of those functions: {len(pick)} of {len(ms)} in the crate; written {os.path.relpath(path, REPO)} and {os.path.relpath(listing, REPO)}")


# ---- G2, coverage of the crate's code by its checks ------------------------------------------------------------------

def coverage(c, crate, args):
    """Reads the output of `cargo +<nightly> llvm-cov -p <crate> --features __test --no-fail-fast --branch` (its
    `report --branch --show-missing-lines` text and `report --branch --json`, in the directory given): lists every
    uncovered line not sorted in implementation.md "Lines no check reaches" and every missed branch outcome, by unit.
    Fails unless every `#[ignore]`d test of the crate's tests/ ran into the report (G2, M54: the run with
    `-- --ignored --test-threads=1` merged before `report`): a report without them lists as uncovered the lines only
    they reach, which once sent three CLOSED lines to a verifier as code no check reached (step 4, 2026-12-14)."""
    d = args[0] if args else os.path.join(REPO, ".scratch", "conformance", crate, "coverage")
    text, data = ic.read(os.path.join(d, "report.txt")), json.load(open(os.path.join(d, "report.json")))
    src = ic.crate_dir(crate, "src")
    # the #[ignore]d tests, by file and name, and their execution count in the report: the function itself, whose
    # v0 symbol ends with `<len><name>` (closures and instances of generics inside it end otherwise)
    ignored = []
    tdir = ic.crate_dir(crate, "tests")
    for root, _, files in os.walk(tdir):
        for f in sorted(files):
            if not f.endswith(".rs"): continue
            body = ic.read(os.path.join(root, f))
            for m in re.finditer(r"#\[ignore\b[^\]]*\]\s*(?:#\[[^\]]*\]\s*)*(?:pub\s+)?fn\s+(\w+)", body):
                ignored.append((os.path.relpath(os.path.join(root, f), tdir), m.group(1)))
    counts = collections.defaultdict(int)
    for fn in data["data"][0]["functions"]:
        for rel, name in ignored:
            if fn["name"].endswith(f"{len(name)}{name}") and fn["filenames"] and fn["filenames"][0].endswith("tests/" + rel):
                counts[(rel, name)] = max(counts[(rel, name)], fn.get("count", 0))
    not_run = [f"tests/{rel}::{name}" + ("" if (rel, name) in counts else " (not in the report)") for rel, name in ignored if not counts.get((rel, name))]
    c.need(not not_run, f"every #[ignore]d test ran into the report (M54: the run with `-- --ignored --test-threads=1`, merged): {len(ignored) - len(not_run)} of {len(ignored)}", not_run)
    us = ic.units(crate)
    unit_of = lambda f: next((f"{u['id']} {n}" for n, u in us.items() if os.path.basename(f)[:-3] in u["modules"]), "crate-wide")
    # lines: the "Uncovered Lines" of the text report
    lines = collections.defaultdict(set)
    for m in re.finditer(r"^(\S+\.rs): ([\d, -]+)$", text.split("Uncovered Lines:")[-1], re.M):
        f = os.path.relpath(m.group(1) if os.path.isabs(m.group(1)) else os.path.join(ic.ROOT, m.group(1)), src)
        for part in m.group(2).split(","):
            a, _, b = part.strip().partition("-")
            for n in range(int(a), int(b or a) + 1): lines[f].add(n)
    impl = ic.read(ic.spec(crate, "implementation.md"))
    sect = re.search(r"^## Lines no check reaches(.*?)(?=^## )", impl, re.M | re.S).group(1)
    sorted_ = set()
    cur = None
    for l in sect.split("\n"):
        m = re.match(r"^- `crates/[\w-]+/src/(\S+)`:", l)
        if m: cur = m.group(1); continue
        m = re.match(r"^\s+- (\d+): `(.*)`", l)
        if m and cur: sorted_.add((cur, m.group(2).strip()))
    files = {f: ic.read(os.path.join(src, f)).split("\n") for f in lines if os.path.exists(os.path.join(src, f))}
    unsorted, accepted = [], 0
    for f in sorted(lines):
        for n in sorted(lines[f]):
            t = files.get(f, [""] * n)[n - 1].strip() if f in files and n <= len(files[f]) else ""
            if (f, t) in sorted_: accepted += 1
            else: unsorted.append((unit_of(f), f"src/{f}:{n} `{t}`"))
    total = sum(len(v) for v in lines.values())
    c.say(f"uncovered lines: {total}; sorted in implementation.md \"Lines no check reaches\" (same file and text): {accepted}; not sorted: {len(unsorted)} (each to its unit's verifier)")
    for u, x in sorted(unsorted): c.say(f"        {u}: {x}")
    # branches: summed over the instantiations of each function, by file, line and column
    outcomes = collections.defaultdict(lambda: [0, 0])
    for fn in data["data"][0]["functions"]:
        for b in fn.get("branches", []):
            fname = fn["filenames"][b[6]] if len(b) > 6 and b[6] < len(fn["filenames"]) else fn["filenames"][0]
            k = (fname, b[0], b[1])
            outcomes[k][0] += b[4]; outcomes[k][1] += b[5]
    missed = []
    for (fname, line, col), (t, f_) in sorted(outcomes.items()):
        if not fname.startswith(src): continue
        rel = os.path.relpath(fname, src)
        if t and f_: continue
        side = "never true" if not t else "never false"
        if not t and not f_: side = "never evaluated"
        src_line = ic.read(fname).split("\n")[line - 1].strip()
        missed.append((unit_of(rel), f"src/{rel}:{line}:{col} {side}: `{src_line}`"))
    c.say(f"branch conditions: {len([k for k in outcomes if k[0].startswith(src)])}; with a missed outcome (summed over instantiations): {len(missed)} (each to its unit's verifier)")
    for u, x in missed: c.say(f"        {u}: {x}")
    summ = data["data"][0]["totals"]
    c.say(f"totals: lines {summ['lines']['covered']}/{summ['lines']['count']}, branches {summ['branches']['covered']}/{summ['branches']['count']}, functions {summ['functions']['covered']}/{summ['functions']['count']}")


# ---- G8, the behaviors whose cost row says local or logarithmic ------------------------------------------------------

def cost_class(b, by, depth=0):
    t = b.get("cost") or ""
    m = re.match(r"\s*[Aa]s (B\d+)", t)
    if m and depth < 3:
        ref = b["id"].rsplit(".", 1)[0] + "." + m.group(1)
        if ref in by: return cost_class(by[ref], by, depth + 1)
    tl = t.lower()
    if "log" in tl: return "logarithmic"
    if re.search(r"o\(1\)|constant", tl) and not re.search(r"o\((n|sections|len|lines|doc|length)", tl): return "local"
    if re.search(r"o\(n\)|linear|o\(sections|o\(number|o\(len|o\(length|whole|every|o\(lines", tl): return "linear or more"
    return "unsorted"


def costs(c, crate, args):
    """Every behavior with the class its `cost` text gives by pattern (`local`, `logarithmic`, `linear or more`), or
    `unsorted` where no pattern settles it (a reader sorts those); written to docs/parity/<crate>/conformance/costs.jsonl."""
    B = ic.rows(ic.spec(crate, "raw", "behaviors.jsonl"))
    by = {b["id"]: b for b in B}
    inv = {r["id"]: r["item"] for r in ic.rows(ic.spec(crate, "raw", "inventory.jsonl"))}
    path = ic.spec(crate, "conformance", "costs.jsonl")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf8") as f:
        for b in B:
            f.write(json.dumps({"id": b["id"], "item_id": b["item_id"], "item": inv.get(b["item_id"]), "cost": b.get("cost"), "class": cost_class(b, by)}, ensure_ascii=False) + "\n")
    n = collections.Counter(cost_class(b, by) for b in B)
    items = {b["item_id"] for b in B if cost_class(b, by) in ("local", "logarithmic")}
    c.say(f"behaviors by the class their cost text gives: {dict(n)}; items with a local or logarithmic behavior: {len(items)}; written {os.path.relpath(path, REPO)}")


def g8(c, crate, args):
    """The G8 benchmarks against the items they must cover: every item with a behavior whose cost class is local or
    logarithmic (costs.jsonl, with the worker's sort of the unsorted ones in bench/sort.jsonl) has an entry on both
    sides (bench/rust.jsonl, bench/cm6.jsonl), each at the sizes asked (--sizes n,10n,100n; default n). An entry of
    Ferrum with no cm6 entry of its name (a function an improvement adds) is timed against the cm6 entry its adopted
    row's `g8_pairs` names, which times what that entry's caller waits for in cm6 (Q225): the pair's item must be one
    of the row's `items`, both entries of that item, and the cm6 entry timed at every size the Ferrum one is."""
    sizes = (args[args.index("--sizes") + 1] if "--sizes" in args else "n").split(",")
    bench = ic.spec(crate, "bench")
    cost = {r["id"]: r for r in ic.rows(ic.spec(crate, "conformance", "costs.jsonl"))}
    sort_path = os.path.join(bench, "sort.jsonl")
    sort = {r["id"]: r for r in ic.rows(sort_path)} if os.path.exists(sort_path) else {}
    unsorted = [b for b, r in cost.items() if r["class"] == "unsorted"]
    missing_sort = [b for b in unsorted if b not in sort or sort[b].get("class") not in ("local", "logarithmic", "linear or more", "none")]
    c.need(not missing_sort, f"behaviors no pattern settles, sorted in bench/sort.jsonl (class local, logarithmic, linear or more, or none, with a reason): {len(unsorted) - len(missing_sort)} of {len(unsorted)}", missing_sort)
    cls = lambda b: sort[b]["class"] if cost[b]["class"] == "unsorted" and b in sort else cost[b]["class"]
    items = sorted({cost[b]["item_id"] for b in cost if cls(b) in ("local", "logarithmic")})
    sides = {}
    for side in ("rust", "cm6"):
        p = os.path.join(bench, side + ".jsonl")
        sides[side] = ic.rows(p) if os.path.exists(p) else []
    for side, rs in sides.items():
        bad = [json.dumps(r)[:160] for r in rs if not {"entry", "item_id", "size", "n", "median_ns"} <= set(r)]
        c.need(bool(rs) and not bad, f"bench/{side}.jsonl: {len(rs)} lines, each with entry, item_id, size, n, median_ns: {len(bad)} do not", bad)
    have = {side: {(r.get("item_id"), r.get("size")) for r in rs} for side, rs in sides.items()}
    for side in sides:
        miss = [f"{i} at {z}" for i in items for z in sizes if (i, z) not in have[side]]
        c.need(not miss, f"items with a local or logarithmic behavior ({len(items)}) timed by bench/{side}.jsonl at {','.join(sizes)}: {len(miss)} missing", miss)
    pairs, bad_pairs = g8_pairs(crate, sides)
    c.need(not bad_pairs, f"every pair of an adopted row's g8_pairs: a Ferrum entry with no cm6 entry of its name, a cm6 entry, both of one of the row's items: {len(bad_pairs)} are not", bad_pairs)
    ent = {side: {(r.get("entry"), r.get("size")) for r in rs} for side, rs in sides.items()}
    paired = {(pairs[e], z) for e, z in ent["rust"] if e in pairs}
    only = sorted((ent["rust"] - ent["cm6"] - {(e, z) for e, z in ent["rust"] if (pairs.get(e), z) in ent["cm6"]})
                  | (ent["cm6"] - ent["rust"] - paired))
    c.need(not only, f"every entry and size timed on both sides, an entry of g8_pairs against its cm6 entry ({len(pairs)} paired): {len(only)} on one side only", [f"{e} {z}" for e, z in only])
    longs = [r for r in sides["rust"] if str(r.get("entry", "")).startswith("long.")]
    c.say(f"long-line entries (state.imp.010) on the Rust side: {len(longs)}")
    if "--growth" in args: g8_growth(c, crate, sides, sizes, pairs)


def g8_pairs(crate, sides):
    """{Ferrum entry: cm6 entry} from the `g8_pairs` of the adopted rows of raw/improvements.jsonl (Q225), and why
    each pair that is not one is not: its Ferrum entry has a cm6 entry of its own name or is not timed, its cm6 entry
    is not timed, or either entry's item is not one of the row's `items` or not the other's."""
    item = {side: {r.get("entry"): r.get("item_id") for r in rs} for side, rs in sides.items()}
    pairs, bad = {}, []
    for row in ic.rows(ic.spec(crate, "raw", "improvements.jsonl")):
        if row.get("status") != "adopted": continue
        for e, k in (row.get("g8_pairs") or {}).items():
            why = ("it has a cm6 entry of its own name" if e in item["cm6"] else "Ferrum does not time it" if e not in item["rust"]
                   else "cm6 does not time its pair" if k not in item["cm6"]
                   else f"items {item['rust'][e]} and {item['cm6'][k]} differ" if item["rust"][e] != item["cm6"][k]
                   else f"its item {item['rust'][e]} is none of the row's" if item["rust"][e] not in (row.get("items") or []) else None)
            if why: bad.append(f"{row['id']}: {e}={k}: {why}")
            else: pairs[e] = k
    return pairs, bad


def g8_growth(c, crate, sides, sizes, pairs=None):
    """The growth of each entry read from its times, never from the code (plan.md step 2): the exponent k of
    t ~ n^k between the first and the last size asked, on each side, from the medians and the recorded n. Writes
    conformance/g8-growth.txt, every entry sorted by k(rust) - k(cm6), largest first; it sets no threshold, the
    class is the consultant's to read. A median below 1 ns at either end is marked: it is near the timer's floor."""
    lo, hi = sizes[0], sizes[-1]
    t = {side: {(r["entry"], r["size"]): r for r in rs} for side, rs in sides.items()}
    pairs = pairs or {}
    name = {"rust": lambda e: e, "cm6": lambda e: pairs.get(e, e)}  # a paired entry read against its cm6 entry (Q225)
    rows = []
    for e in sorted({e for e, _ in t["rust"]} & ({e for e, _ in t["cm6"]} | set(pairs))):
        if not all((name[s](e), z) in t[s] for s in t for z in (lo, hi)): continue
        k, floor = {}, False
        for s in t:
            a, b = t[s][(name[s](e), lo)], t[s][(name[s](e), hi)]
            ta, tb = max(a["median_ns"], 1e-3), max(b["median_ns"], 1e-3)
            floor |= a["median_ns"] < 1 or b["median_ns"] < 1
            k[s] = math.log(tb / ta) / math.log(b["n"] / a["n"]) if b["n"] != a["n"] else float("nan")
        r = t["rust"][(e, lo)]
        rows.append((k["rust"] - k["cm6"], e + (f" (cm6: {pairs[e]})" if e in pairs else ""), r["item_id"], k["rust"], k["cm6"], t["rust"][(e, hi)]["median_ns"], t["cm6"][(name["cm6"](e), hi)]["median_ns"], floor))
    rows.sort(key=lambda x: -x[0])
    path = ic.spec(crate, "conformance", "g8-growth.txt")
    with open(path, "w", encoding="utf8") as f:
        f.write(f"# G8 growth, {lo} to {hi}: exponent k of t ~ n^k on each side; sorted by k(rust) - k(cm6)\n")
        f.write("# diff\tentry\titem\tk_rust\tk_cm6\trust_ns_at_" + hi + "\tcm6_ns_at_" + hi + "\tfloor\n")
        for d, e, i, kr, kc, tr, tc, fl in rows:
            f.write(f"{d:+.2f}\t{e}\t{i}\t{kr:.2f}\t{kc:.2f}\t{tr:g}\t{tc:g}\t{'below 1 ns' if fl else ''}\n")
    for lim in (0.1, 0.25, 0.5):
        c.say(f"entries whose k(rust) exceeds k(cm6) by more than {lim}: {sum(1 for x in rows if x[0] > lim)} of {len(rows)}")
    c.say(f"written {os.path.relpath(path, REPO)}")


def sample(c, crate, args):
    """The items step 3's verifiers read (docs/workflow/conformance.md §3): at least a quarter of the CORE items drawn
    with the recorded seed (--seed), plus every item with a hazard, every item a deviation row touches, every item with
    a behavior row that has `added`. Writes conformance/sample.jsonl: {item_id, item, unit, why[]}."""
    import random
    seed = int(args[args.index("--seed") + 1]) if "--seed" in args else sys.exit("sample --seed <n>")
    inv = [r for r in ic.rows(ic.spec(crate, "raw", "inventory.jsonl")) if r["disposition"] == "CORE"]
    B = ic.rows(ic.spec(crate, "raw", "behaviors.jsonl"))
    D = ic.rows(ic.spec(crate, "raw", "decisions.jsonl"))
    why = collections.defaultdict(list)
    for i in random.Random(seed).sample(sorted(r["id"] for r in inv), -(-len(inv) // 4)): why[i].append(f"drawn (seed {seed})")
    for i in sorted({b["item_id"] for b in B if b.get("hazards")}): why[i].append("hazard")
    for i in sorted({d["item_id"] for d in D if d["class"].startswith("deviation")}): why[i].append("deviation row")
    for i in sorted({b["item_id"] for b in B if b.get("added")}): why[i].append("behavior added")
    us = ic.units(crate)
    unit = lambda r: next((f"{u['id']} {n}" + (f" ({r['chunk']})" if len(u["chunks"]) > 1 else "") for n, u in us.items() if r["chunk"] in u["chunks"]), "?")
    path = ic.spec(crate, "conformance", "sample.jsonl")
    with open(path, "w", encoding="utf8") as f:
        for r in inv:
            if r["id"] in why: f.write(json.dumps({"item_id": r["id"], "item": r["item"], "unit": unit(r), "why": why[r["id"]]}, ensure_ascii=False) + "\n")
    per = collections.Counter(unit(r) for r in inv if r["id"] in why)
    c.say(f"sample: {len(why)} of {len(inv)} CORE items (seed {seed}); by unit {dict(per)}; written {os.path.relpath(path, REPO)}")


# Step 4's draw (plan.md "Conformance" step 4, M30): the runs that judged without the rules of crates/** (M28), and the
# runs whose ledger tokens ended above 200,000; a run is the commit that first wrote a line.
RECHECK_M28 = {"ccacc71", "eb1e4d9", "c118331", "bb051c6", "d35c6e3", "3af890d"}
RECHECK_ABOVE = {"ccacc71", "1d41c6e", "c9f4511", "449481e", "04f24b8", "0081109", "442f5cc", "0ef58be"}
RECHECK_FINDINGS = {"FINDING", "NONCONFORMANT", "UNVERIFIED", "WEAKER", "DIFFERENT", "MISSING"}
RECHECK_LISTED = {"hazard", "panic", "shared", "sentinel"}
RECHECK_OUTCOMES = {"agree", "agree, evidence wrong", "overturn", "later decision"}
RECHECK_KEYS = ["file", "line", "kind", "id", "derived", "evidence", "repro", "recorded", "outcome", "severity", "settled", "revealed"]
# M91 measured (E180): an agreement on a line that cites checks names in `settled` each cited check it read, by its id
# (a fixture's Fnnnn, a test's function name). The re-check files written before the check are exempt: in
# recheck-delta.jsonl two of three such rows named none, and the consultant read their citations (docs/decisions/method.md,
# "M94, E180 and the acceptance of ferrum-state's restated verdict")
RECHECK_CITED_EXEMPT = {"recheck.jsonl", "recheck-class.jsonl", "recheck-round.jsonl", "recheck-delta.jsonl"}


def recheck_cited(row):
    """The checks a verdict line cites: fixture ids and test function names, in its evidence and repro."""
    t = (row.get("evidence") or "") + " " + (row.get("repro") or "")
    return sorted(set(re.findall(r"(?<![\w.])F\d{4}(?!\d)", t)) | {fn for _, fn in re.findall(r"(\w+\.rs)::(\w+)", t)})
# M32: a row's `revealed` is the digest of its `derived` and `evidence` when `recheck-reveal` first showed it the
# recorded line, so the derivation is shown to precede the reading; two other values only the consultant writes:
# `transcript <agent id>: ...` (the order read from a run's transcript before the tool existed) and `not shown`
# (a disagreement reached with the recorded line in view, which stands on its own re-run, never an `agree`).
# The commit whose verdict lines step 4 drew (seed 20261126): the lines relabelled after it (plan.md step 5 (a)) do
# not move the draw.
RECHECK_AT = "b095d54"
# Step 5 (b)'s class reads (plan.md step 5, M33, Q148): every `UNREACHABLE` branch, `EQUIVALENT MUTANT` and panic line step 4
# did not draw, by the module its id names, and the lines named beside them; drawn whole, rows in raw/recheck-class.jsonl.
RECHECK_CLASS_KINDS = {("branch", "UNREACHABLE"), ("mutant", "EQUIVALENT MUTANT"),
                       ("panic", "PRECONDITION"), ("panic", "UNREACHABLE")}  # the panic lines: Q148
RECHECK_CLASSES = {"C1": {"modules": {"text", "char", "column"}, "named": set()},
                   "C2": {"modules": {"change", "state", "facet", "transaction", "selection", "config", "extension"},
                          "named": {("conformance-change.jsonl", 98), ("conformance-change.jsonl", 151)}},
                   "C3": {"modules": {"rangeset"}, "named": set()}}
RECHECK_UNITS = {"text": "U1", "change": "U2", "rangeset": "U3", "facet": "U4a", "state": "U4b"}
# Step 5 (h)'s draw (plan.md step 5 (h)), taken as `--class H`: the closing lines (g) and (g') wrote, as committed at
# RECHECK_ROUND_AT (every verifier run's lines written and `round --close g3prime` run), each line's stratum the run
# its `round` names; the lines `round --close` wrote (a `round` without a run, all `CLOSED`) are not drawn (M30:
# data decide them); 10% of each run, rounded up, then at least RECHECK_ROUND_MIN in all; rows in raw/recheck-round.jsonl.
RECHECK_ROUND_AT = "e33b9fe"
RECHECK_ROUND_CLOSE = {"f", "gprime", "g2prime", "g3prime"}
RECHECK_ROUND_MIN = 20
# The improvement delta's re-check (plan.md "Improvement delta" step 4, item 2, 4b), taken as `--class D`: drawn as
# (h) drew, from the lines whose `round` starts with `delta/` as committed at RECHECK_DELTA_AT (every run of steps 4
# and 4a merged and `round --close` run), the lines `round --close` wrote (RECHECK_DELTA_CLOSE) left out; rows in
# raw/recheck-delta.jsonl. 83a3b89: `round --close delta/step4a`, the last of 4a's lines.
RECHECK_DELTA_AT = "83a3b89"
RECHECK_DELTA_CLOSE = {"delta/step4a"}


def recheck_rows_file(name):
    return {"H": "recheck-round.jsonl", "D": "recheck-delta.jsonl", "I": "recheck-i.jsonl"}.get(name, "recheck-class.jsonl" if name else "recheck.jsonl")


def recheck_i_lines(c, crate):
    """Step 5 (i)'s narrowed class (plan.md step 5 (i), "First call", item 2): every `EQUIVALENT` test line (g) and
    (g') wrote, its last line per test, one of whose `// covers:` behaviors has no fixture `equal` and no ported case in
    the last full replay (target/replay/<crate>/named.json, written by `impl_check handoff`), except the lines (h) drew."""
    _, now, _ = recheck_lines(c, crate)
    taken = {(x["file"], x["line"]) for x in ic.rows(recheck_sample_path(crate, "H"))}
    last = {}
    for x in now:
        r = x["row"]
        if x["kind"] == "test" and r.get("round") and r["round"] not in RECHECK_ROUND_CLOSE: last[x["id"]] = x
    named = json.load(open(os.path.join(REPO, "target", "replay", crate, "named.json"), encoding="utf8"))
    report = ic.full_report(c, crate)
    chunks = {r.get("chunk") for r in ic.rows(report)} if os.path.exists(report) else set()
    want = {f[:-len(".jsonl")] for f in os.listdir(ic.spec(crate, "fixtures")) if f.endswith(".jsonl") and f != "no-counterpart.jsonl"}
    c.need(want <= chunks, f"the replay report holds every chunk: {sorted(want - chunks)} missing")
    texts = {}
    out = []
    for tid, x in sorted(last.items()):
        if x["row"]["verdict"] != "EQUIVALENT" or (x["file"], x["line"]) in taken: continue
        path, _, fn = tid.partition("::")
        if path not in texts: texts[path] = ic.read(os.path.join(REPO, path)).split("\n")
        lines = texts[path]
        at = next((i for i, l in enumerate(lines) if re.match(rf"\s*(pub )?fn {re.escape(fn)}\b", l)), None)
        c.need(at is not None, f"{tid}: its fn found")
        if at is None: continue
        cov, i = [], at - 1
        while i >= 0 and (lines[i].strip().startswith(("//", "#[")) or not lines[i].strip()):
            m = re.match(r"\s*//\s*covers:(.*)", lines[i])
            if m: cov += [b.strip() for b in m.group(1).split(",") if re.fullmatch(r"[\w.^]+\.B\d+", b.strip())]
            if not lines[i].strip(): break
            i -= 1
        bare = [b for b in cov if not any(w == "ported" or (w.startswith("fixture ") and w.endswith(" equal")) for w in named.get(b, []))]
        if bare: x["bare"] = bare; out.append(x)
    return out


def recheck_round_draw(c, crate, seed, name="H"):
    """Step 5 (h)'s draw (class H): (pool, drawn), the lines of (g) and (g') at RECHECK_ROUND_AT drawn per run with the
    seed; class D, the improvement delta's, the same from the lines of its runs (`delta/<run>`) at RECHECK_DELTA_AT."""
    import math, random
    if name == "D":
        at, kept = RECHECK_DELTA_AT, lambda r: r.startswith("delta/") and r not in RECHECK_DELTA_CLOSE
    else:
        at, kept = RECHECK_ROUND_AT, lambda r: r not in RECHECK_ROUND_CLOSE
    _, lines, title = recheck_lines(c, crate, at)
    pool = [x for x in lines if x["row"].get("round") and kept(x["row"]["round"])
            and x["row"]["verdict"] not in RECHECK_FINDINGS]
    for x in pool: x["run"] = x["row"]["round"]
    by = collections.defaultdict(list)
    for x in pool: by[x["run"]].append(x)
    rnd = random.Random(seed); drawn = []
    for run in sorted(by): drawn += rnd.sample(by[run], math.ceil(0.1 * len(by[run])))
    ids = {(x["file"], x["line"]) for x in drawn}
    rest = [x for x in pool if (x["file"], x["line"]) not in ids]
    if len(drawn) < RECHECK_ROUND_MIN: drawn += rnd.sample(rest, min(len(rest), RECHECK_ROUND_MIN - len(drawn)))
    drawn.sort(key=lambda x: (x["file"], x["line"]))
    return pool, drawn, by, title


def recheck_round_sources(c, crate, xs):
    """What (g)'s verifier was given for each drawn line: its run's rows of `round` that name the line's kind and id
    (or its `ref`), never the recorded verdict or evidence; the run's card section is named by the run."""
    R = os.path.join(out_dir(crate), "round")
    for x in xs:
        path = os.path.join(R, x["run"] + ".jsonl")
        rows = ic.rows(path) if os.path.exists(path) else []
        ref = f"{x['file']}:{x['line']}"
        mine = [r for r in rows if r.get("id") == x["id"] or r.get("ref") == ref or (r.get("line") or {}).get("ref") == ref
                or (x["kind"] == "panic" and r.get("part") == "site" and x["id"].startswith(r.get("id", "\x00")))]
        if x["kind"] == "behavior" and x["id"].startswith("replayer:round:"):  # R read commits, not rows (verifier.md "R, the replayer")
            x["sources"] = {"commit": x["id"].rsplit(":", 1)[1], "rows file": os.path.relpath(path, REPO),
                            "card": "docs/parity/ferrum-state/cards/verifier.md, the run's section, its replayer part"}
            continue
        blind = lambda r: {k: ({kk: vv for kk, vv in v.items() if kk != "verdict"} if isinstance(v, dict) else v) for k, v in r.items() if k != "verdict"}
        x["sources"] = {"round rows": [blind(r) for r in mine], "rows file": os.path.relpath(path, REPO)} if mine else None
        c.need(mine, f"{ref}: the round rows of {x['kind']} {x['id'][:60]} found in {os.path.relpath(path, REPO)}")


def removed_line_bad(x, exists, now, adopted):
    """Why a REMOVED `test` line is wrong, or None (Q227): its test must be gone, and its evidence must name the
    `adopted` row that removed it and at least one test the crate defines now, which holds the row's behavior."""
    ev = x.get("evidence") or ""
    if exists: return "its test exists"
    if not set(re.findall(r"\b[\w-]+\.imp\.\d+\b", ev)) & adopted: return "names no adopted row of raw/improvements.jsonl"
    if not set(re.findall(r"\b[a-z]\w*_\w+\b", ev)) & now: return "names no test the crate defines now"
    return None


def removed_test_names(crate, fns=None):
    """(now, gone): the functions the crate's tests define, and those they once defined (git log -p of tests/) and
    define no more."""
    if fns is None: fns = {f: {fn["name"]: fn for fn in ic.functions(t)} for f, t in ic.test_sources(crate).items()}
    now = {n for t in fns.values() for n in t}
    hist = subprocess.run(["git", "-C", REPO, "log", "--format=", "-p", "--", os.path.relpath(ic.crate_dir(crate, "tests"), REPO)],
                          capture_output=True, text=True, check=True).stdout
    return now, {m.group(1) for m in re.finditer(r"(?m)^[-+]\s*(?:pub\s+)?fn\s+(\w+)", hist)} - now


def removed_test_lines(crate, fns=None):
    """Q222, Q227: the verdict lines that a test removed from crates/<crate>/tests/ leaves behind, each with its `file`
    and `line`. `stale`: a `test` line whose test its file no longer defines and whose verdict is not REMOVED. `cited`:
    a line whose evidence names a function the crate's tests once defined (git log -p of tests/) and define no more,
    except a round's line (`<part>:round:<commit>`, which judges that commit's diff and names its functions as they
    were) and a REMOVED line (which names the removed test by its id). `removed`: the REMOVED `test` lines, and
    `bad_removed` those whose test still exists, whose evidence names no `adopted` row of raw/improvements.jsonl, or
    names no test the crate defines now (the tests that hold the row's behavior now). A REMOVED line keeps the number
    of the line it replaces: no line of these files is ever deleted or moved (Q227, `line_positions`)."""
    if fns is None: fns = {f: {fn["name"]: fn for fn in ic.functions(t)} for f, t in ic.test_sources(crate).items()}
    now, gone = removed_test_names(crate, fns)
    adopted = {r["id"] for r in ic.rows(ic.spec(crate, "raw", "improvements.jsonl")) if r.get("status") == "adopted"}
    out = {"stale": [], "cited": [], "removed": [], "bad_removed": [], "stale_lines": [], "cited_lines": []}
    for f in sorted(os.listdir(ic.spec(crate, "raw"))):
        if not re.fullmatch(r"conformance-[\w-]+\.jsonl", f): continue
        for n, r in enumerate(ic.rows(ic.spec(crate, "raw", f)), 1):
            ev = r.get("evidence") or ""
            snake = set(re.findall(r"\b[a-z]\w*_\w+\b", ev))
            if r["kind"] == "test":
                path, _, name = r["id"].partition("::")
                rel = os.path.relpath(os.path.join(REPO, path), ic.crate_dir(crate, "tests"))
                exists = name in fns.get(rel, {})
                if r.get("verdict") == "REMOVED":
                    out["removed"].append(f"{f}:{n} {r['id']}")
                    why = removed_line_bad(r, exists, now, adopted)
                    if why: out["bad_removed"].append(f"{f}:{n} {r['id']}: {why}")
                    continue
                if not exists:
                    out["stale"].append(f"{f}:{n} {r['id']}"); out["stale_lines"].append({**r, "file": f, "line": n}); continue
            names = [] if re.search(r":round:[0-9a-f]{7,40}$", r["id"]) else sorted(snake & gone)
            if names:
                out["cited"].append(f"{f}:{n} {r['kind']} {r['id']}: {', '.join(names)}")
                out["cited_lines"].append({**r, "file": f, "line": n, "names": names})
    return out


def line_positions(c, crate):
    """Q227: a verdict line's number names it for good. Records, comments of the crate's code and tests, and scripts
    cite `conformance-<unit>.jsonl:<n>`, and `round` gives each row the ref of its line; `line` replaces a line at its
    ref, one for one (M49). So no commit, and not the working tree against HEAD, deletes, inserts or reorders a line of
    raw/conformance-*.jsonl: each hunk of their history replaces lines in place, or appends at the file's end."""
    rel = os.path.relpath(ic.spec(crate, "raw"), REPO)
    git = lambda *a: subprocess.run(["git", "-C", REPO, *a], capture_output=True, text=True, check=True).stdout
    files = sorted(f for f in os.listdir(ic.spec(crate, "raw")) if re.fullmatch(r"conformance-[\w-]+\.jsonl", f))
    paths = [f"{rel}/{f}" for f in files]
    bad = []
    def hunks(text, where, old_len):
        path = None
        for l in text.split("\n"):
            m = re.match(r"\+\+\+ b/(\S+)", l)
            if m: path = m.group(1); continue
            m = re.match(r"@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@", l)
            if not m or path is None: continue
            a, b, cc, d = int(m[1]), int(m[2] or 1), int(m[3]), int(m[4] or 1)
            if b == d and a == cc: continue
            n = old_len(path)
            if n == 0: continue  # the file's first commit
            if b == 0 and cc == a + 1 and a == n: continue  # appended
            if a == cc and d > b and a + b - 1 == n: continue  # its last lines replaced, more appended
            bad.append(f"{where} {os.path.basename(path)}: @@ -{a},{b} +{cc},{d} @@ (the file had {n} lines)")
    for h in git("log", "--format=%h", "--no-merges", "--", *paths).split():
        def old_len(path, h=h):
            r = subprocess.run(["git", "-C", REPO, "show", f"{h}~1:{path}"], capture_output=True, text=True)
            return r.stdout.count("\n") if r.returncode == 0 else 0
        hunks(git("show", "--format=", "-U0", "--no-color", "--no-ext-diff", h, "--", *paths), h, old_len)
    def head_len(path):
        r = subprocess.run(["git", "-C", REPO, "show", f"HEAD:{path}"], capture_output=True, text=True)
        return r.stdout.count("\n") if r.returncode == 0 else 0
    hunks(git("diff", "-U0", "--no-color", "--no-ext-diff", "HEAD", "--", *paths), "the working tree", head_len)
    c.need(not bad, f"no line of raw/conformance-*.jsonl was deleted, inserted or moved, in any commit or in the working tree (Q227): {len(bad)} hunks did", bad)


def tests(c, crate, args):
    """Each ported test's label derived from its comments (conformance.md §0, M31, 2026-11-27): `CHANGED` when it holds
    a `// literal` comment that marks a decided difference, `EQUIVALENT` otherwise, against its `test` line; a comment
    that marks only an argument cm6 omits and the Rust call writes with cm6's default (D14: its cause names D14 and no
    other decision, and says the caller writes the default) is no difference: it leaves the test EQUIVALENT and stays,
    as the cause impl_check's `literals` (G3) reads for the literal the Rust call writes (Q146)."""
    src = ic.test_sources(crate)
    fns = {f: {fn["name"]: fn for fn in ic.functions(t)} for f, t in src.items()}
    def kind(cm):
        m = re.match(r"//\s*literal\s+(.*)", cm)
        if not m: return None
        ids = set(ic.DECISION.findall(m.group(1)))
        return "default" if ids == {"D14"} and re.search(r"\bdefault\b", m.group(1)) else "D14 only" if ids == {"D14"} else "decided"
    lines, n_cmp, bad, default, d14, missing, findings = [], 0, [], [], [], [], collections.Counter()
    for f in sorted(os.listdir(ic.spec(crate, "raw"))):
        if not re.fullmatch(r"conformance-[\w-]+\.jsonl", f): continue
        for n, r in enumerate(ic.rows(ic.spec(crate, "raw", f)), 1):
            if r["kind"] != "test": continue
            path, _, name = r["id"].partition("::")
            if not os.path.basename(path).startswith("cm6_") or r["verdict"] == "REMOVED": continue
            rel = os.path.relpath(os.path.join(REPO, path), ic.crate_dir(crate, "tests"))
            fn = fns.get(rel, {}).get(name)
            if fn is None: missing.append(f"{f}:{n} {r['id']}"); continue
            joined = []  # a comment line that starts no marker continues the one before it
            for cm in fn["comments"]:
                if joined and not re.match(r"//\s*(literal|covers:|passes against)", cm) and re.match(r"//\s*literal", joined[-1]): joined[-1] += " " + cm[2:].strip()
                else: joined.append(cm)
            kinds = [k for k in map(kind, joined) if k]
            default += [f"{rel}::{name}: {cm[:130]}" for cm in joined if kind(cm) == "default"]
            d14 += [f"{rel}::{name}: {cm[:130]}" for cm in joined if kind(cm) == "D14 only"]
            derived = "CHANGED" if any(k != "default" for k in kinds) else "EQUIVALENT"
            if r["verdict"] not in ("CHANGED", "EQUIVALENT"): findings[r["verdict"]] += 1; continue
            n_cmp += 1
            if derived != r["verdict"]: bad.append(f"{f}:{n} {name}: recorded {r['verdict']}, its comments give {derived}")
    c.need(not missing, f"every ported test a `test` line names exists: {len(missing)} do not", missing)
    rm = removed_test_lines(crate, fns)
    c.need(not rm["stale"], f"every test a `test` line names exists in its file, or its line is REMOVED (Q227): {len(rm['stale'])} do not", rm["stale"])
    c.need(not rm["cited"], f"no verdict line's evidence names a function the crate's tests once defined and define no more: {len(rm['cited'])} do", rm["cited"])
    c.need(not rm["bad_removed"], f"every REMOVED `test` line names a test now absent, the adopted row that removed it and a test that holds its behavior now: {len(rm['bad_removed'])} do not", rm["bad_removed"])
    c.say(f"REMOVED `test` lines (a test an adopted row removed, its line kept at its number, Q227): {len(rm['removed'])}")
    line_positions(c, crate)
    c.say(f"ported test lines: {n_cmp} labelled EQUIVALENT or CHANGED compared; findings not compared: {dict(findings)}")
    c.need(not bad, f"each label is the one its `// literal` comments give: {len(bad)} differ", bad)
    c.say(f"`// literal` comments that mark only a D14 default (no difference, the test EQUIVALENT; kept as G3's cause, Q146): {len(default)}")
    c.say(f"`// literal` comments citing D14 alone that do not say the caller writes a default (a decided difference, counted CHANGED): {len(d14)}")
    for x in d14: c.say("    " + x)


def recheck_lines(c, crate, at=None):
    """Every verdict line of raw/conformance-*.jsonl with the run (commit) that first wrote its (kind, id, occurrence):
    as committed at `at` when given (step 4's draw is of the lines at RECHECK_AT), else as the files are now."""
    rel = os.path.relpath(ic.spec(crate, "raw"), REPO)
    files = sorted(f for f in os.listdir(ic.spec(crate, "raw")) if re.fullmatch(r"conformance-[\w-]+\.jsonl", f))
    git = lambda *a: subprocess.run(["git", "-C", REPO, *a], capture_output=True, text=True, check=True).stdout
    parse = lambda text: [json.loads(l) for l in text.split("\n") if l.strip()]
    def keys(rows):
        seen = collections.Counter(); out = []
        for r in rows: k = (r["kind"], r["id"]); out.append((k, seen[k])); seen[k] += 1
        return out
    lines, title = [], {}
    for f in files:
        path = f"{rel}/{f}"; writer = {}
        for h in git("log", "--reverse", "--format=%h", *([at] if at else []), "--", path).split():
            title.setdefault(h, git("log", "-1", "--format=%s", h).strip())
            try: rows = parse(git("show", f"{h}:{path}"))
            except subprocess.CalledProcessError: continue
            for k in keys(rows): writer.setdefault(k, h)
        rows = parse(git("show", f"{at}:{path}") if at else ic.read(os.path.join(REPO, path)))
        for n, (r, k) in enumerate(zip(rows, keys(rows)), 1):
            if k not in writer: c.need(False, f"{f}:{n}: a commit wrote {k[0]} {k[1]}")
            lines.append({"file": f, "line": n, "kind": r["kind"], "id": r["id"], "row": r, "run": writer.get(k, "uncommitted")})
    return files, lines, title


def recheck_sources(c, crate, lines):
    """What step 3's verifier was given for each line, by kind (never the recorded verdict or evidence)."""
    S = out_dir(crate)
    blocks = {}
    for chunk in sorted({f[len("conformance-"):-len(".jsonl")] for f in (x["file"] for x in lines)}):
        quiet = ic.Check(); quiet.say = lambda *a, **k: None; quiet.need = lambda *a, **k: None
        hazards(quiet, crate, [chunk])
        text = ic.read(os.path.join(S, f"hazards-{chunk}.md"))
        for b in re.split(r"(?m)^(?=## `)", text)[1:]:
            for h in re.findall(r"(?m)^- `([^`]+:h\d+)`", b): blocks[h] = b.strip()
    lists_text = ic.read(os.path.join(S, "lists.md"))
    section = {"panic": "panics (G9)", "shared": "shared state (G7)", "sentinel": "sentinels and their arithmetic (G7)"}
    def list_entry(kind, id_):
        part = lists_text.split(f"## {section[kind]}", 1)[1].split("\n## ", 1)[0]
        loc, _, rest = id_.partition(" ")  # a few ids carry the entry's text after the location
        return [l for l in part.split("\n") if l.startswith(f"- `{loc}`") and l[len(loc) + 4:].strip().startswith(rest.strip())]
    cov = ic.read(ic.spec(crate, "conformance", "coverage.txt")).split("\n")
    mm = ic.read(ic.spec(crate, "conformance", "mutants-missed.md")).split("\n")
    tests = {t["id"]: t for t in ic.rows(ic.spec(crate, "raw", "tests.jsonl"))}
    for x in lines:
        k, i = x["kind"], x["id"]
        if k == "hazard": src = blocks.get(i)
        elif k in section: src = "\n".join(list_entry(k, i)) or None
        elif k in ("branch", "line"): src = next((l.strip() for l in cov if re.search(rf"\s{re.escape(i)}[\s`]", l + " ")), None)
        elif k == "mutant":
            loc, _, what = i.partition(" ")
            n = next((n for n, l in enumerate(mm) if l.startswith(f"- `{loc}` {what}")), None)
            src = None if n is None else "\n".join(l.rstrip() for l in mm[n:n + 2])
        elif k == "test":
            path, _, fn = i.partition("::")
            m = re.match(r"test_cm6_(\w+?)_(\d+)_", fn)
            case = tests.get(f"test-{m.group(1)}#{m.group(2)}") if m else None
            src = {"test file": path, "test": fn, "cm6 case": case} if os.path.exists(os.path.join(REPO, path)) else None
        elif k == "behavior": src = "docs/parity/ferrum-state/cards/verifier.md \"Per unit\" (the unit's replayer read)"
        else: src = None
        x["sources"] = src
        if src is None: c.need(False, f"{x['file']}:{x['line']}: the sources of {k} {i} found")


def recheck_citations(c, crate, lines):
    """Every fixture id and test name cited in a line exists (M30)."""
    fx = set()
    for f in os.listdir(ic.spec(crate, "fixtures")):
        if f.endswith(".jsonl"): fx |= {r["id"] for r in ic.rows(ic.spec(crate, "fixtures", f)) if "id" in r}
    fns = {}
    tdir = ic.crate_dir(crate, "tests")
    for root, _, names in os.walk(tdir):
        for n in names:
            if n.endswith(".rs"): fns.setdefault(n, set()).update(re.findall(r"\bfn\s+(\w+)", ic.read(os.path.join(root, n))))
    nf = nt = 0; bad = []
    for x in lines:
        text = json.dumps(x["row"], ensure_ascii=False)
        for f in set(re.findall(r"(?<![\w.])F\d{4}(?!\d)", text)):
            nf += 1
            if f not in fx: bad.append(f"{x['file']}:{x['line']}: fixture {f}")
        for file, fn in set(re.findall(r"(\w+\.rs)::(\w+)", text)):
            if not file.startswith(("cm6_", "written_")): continue
            nt += 1
            if x["row"]["verdict"] == "REMOVED" and x["id"].endswith(f"{file}::{fn}"): continue  # its own test, gone (Q227)
            if fn not in fns.get(file, set()): bad.append(f"{x['file']}:{x['line']}: test {file}::{fn}")
    c.need(not bad, f"every cited fixture and test exists ({nf} fixture and {nt} test citations): {len(bad)} do not", bad)


def recheck_draw(c, crate, seed):
    """Step 4's draw: the pool of RECHECK_AT's lines and the lines drawn from it with the seed (plan step 4, M30)."""
    import math, random
    files, lines, title = recheck_lines(c, crate, RECHECK_AT)
    pool = [x for x in lines if x["kind"] != "item" and x["id"] != "replayer:core" and x["row"]["verdict"] not in RECHECK_FINDINGS]
    by = collections.defaultdict(list)
    for x in pool: by[x["run"]].append(x)
    rnd = random.Random(seed); drawn = []
    for run in sorted(by):
        if run in RECHECK_M28: groups = [(0.2, by[run])]
        elif run in RECHECK_ABOVE: groups = [(0.1, by[run])]
        else: groups = [(0.3, [x for x in by[run] if x["kind"] in RECHECK_LISTED]), (0.1, [x for x in by[run] if x["kind"] not in RECHECK_LISTED])]
        for rate, g in groups:
            if g: drawn += rnd.sample(g, min(len(g), math.ceil(rate * len(g))))
    ids = {(x["file"], x["line"]) for x in drawn}
    for kind in sorted({x["kind"] for x in pool}):
        have = sum(1 for x in drawn if x["kind"] == kind)
        rest = [x for x in pool if x["kind"] == kind and (x["file"], x["line"]) not in ids]
        if have < 10:
            more = rnd.sample(rest, min(len(rest), 10 - have)); drawn += more; ids |= {(x["file"], x["line"]) for x in more}
    drawn.sort(key=lambda x: (x["file"], x["line"]))
    return lines, pool, by, drawn, title


def recheck_module(x):
    m = re.match(r"src/(\w+)\.rs", x["id"])
    return m.group(1) if m else None


def recheck_class_lines(c, crate, name, drawn):
    """The lines of class read <name> (RECHECK_CLASSES), from the verdict files as they are now."""
    spec = RECHECK_CLASSES.get(name)
    if spec is None: c.need(False, f"a class of {sorted(RECHECK_CLASSES)}: {name}"); return [], []
    _, now, title = recheck_lines(c, crate)
    taken = {(x["file"], x["line"]) for x in drawn}
    out = [x for x in now if ((x["file"], x["line"]) in spec["named"])
           or ((x["kind"], x["row"]["verdict"]) in RECHECK_CLASS_KINDS and (x["file"], x["line"]) not in taken and recheck_module(x) in spec["modules"])]
    c.need({(x["file"], x["line"]) for x in out} >= spec["named"], f"class {name}: every named line exists", sorted(spec["named"] - {(x["file"], x["line"]) for x in out}))
    every = {m for s in RECHECK_CLASSES.values() for m in s["modules"]}
    loose = [f"{x['file']}:{x['line']} {x['id'][:50]}" for x in now if (x["kind"], x["row"]["verdict"]) in RECHECK_CLASS_KINDS
             and (x["file"], x["line"]) not in taken and recheck_module(x) not in every]
    c.need(not loose, f"every undrawn line of the class kinds falls in a class: {len(loose)} do not", loose)
    return out, now


def recheck_results(c, rows, want, lines, run_of, title, strata, path=None):
    """A re-check file's rows checked against the lines they answer (want: (file, line) -> line), and counted."""
    got = collections.Counter((r.get("file"), r.get("line")) for r in rows)
    c.need(all(k in got for k in want), f"every drawn line has a row: {sum(1 for k in want if k not in got)} have none",
           [f"{f}:{n}" for (f, n) in want if (f, n) not in got])
    c.need(all(k in want for k in got), f"no row for a line not drawn: {sum(1 for k in got if k not in want)}", [f"{f}:{n}" for (f, n) in got if (f, n) not in want])
    c.need(all(v == 1 for v in got.values()), f"one row per line: {sum(1 for v in got.values() if v > 1)} repeated", [f"{f}:{n}" for (f, n), v in got.items() if v > 1])
    bad = [f"{r.get('file')}:{r.get('line')}" for r in rows if sorted(r) != sorted(RECHECK_KEYS) or r.get("outcome") not in RECHECK_OUTCOMES
           or (r.get("outcome") == "overturn") != (r.get("severity") in ("high", "low")) or (r.get("outcome") != "overturn" and r.get("severity"))
           or ((r.get("file"), r.get("line")) in want and (r.get("kind"), r.get("id")) != (want[(r["file"], r["line"])]["kind"], want[(r["file"], r["line"])]["id"]))]
    c.need(not bad, f"each row has the twelve keys, an outcome of M30, a severity exactly on an overturn, and its line's kind and id: {len(bad)} do not", bad)
    verdict = {(x["file"], x["line"]): x["row"]["verdict"] for x in lines}
    c.need(all(r.get("recorded") == verdict.get((r.get("file"), r.get("line"))) for r in rows),
           "each row's `recorded` is its line's verdict", [f"{r.get('file')}:{r.get('line')} {r.get('recorded')!r} is {verdict.get((r.get('file'), r.get('line')))!r}" for r in rows if r.get("recorded") != verdict.get((r.get("file"), r.get("line")))])
    order = lambda r: "tool" if r.get("revealed") == recheck_digest(r) else "transcript" if str(r.get("revealed", "")).startswith("transcript ") else "not shown" if r.get("revealed") == "not shown" else "broken"
    c.need(all(order(r) != "broken" for r in rows), "each row's derivation is the one `recheck-reveal` froze (its `derived` and `evidence` unchanged since)",
           [f"{r.get('file')}:{r.get('line')}" for r in rows if order(r) == "broken"])
    c.need(all(not (order(r) == "not shown" and r.get("outcome") in ("agree", "agree, evidence wrong")) for r in rows),
           "no `agree` without a shown order", [f"{r['file']}:{r['line']}" for r in rows if order(r) == "not shown" and r.get("outcome") in ("agree", "agree, evidence wrong")])
    c.need(all(r.get("settled") or (r.get("outcome") == "agree" and r.get("derived") == r.get("recorded")) for r in rows),
           "a `settled` text on every row but a plain agreement (what was re-run after the reveal, and what it showed)",
           [f"{r['file']}:{r['line']}" for r in rows if not (r.get("settled") or (r.get("outcome") == "agree" and r.get("derived") == r.get("recorded")))])
    if path and os.path.basename(path) not in RECHECK_CITED_EXEMPT:
        row_of = {(x["file"], x["line"]): x["row"] for x in lines}
        unread = [f"{r['file']}:{r['line']} " + ", ".join(i for i in recheck_cited(row_of.get((r["file"], r["line"]), {})) if i not in (r.get("settled") or ""))
                  for r in rows if r.get("outcome") in ("agree", "agree, evidence wrong")
                  and any(i not in (r.get("settled") or "") for i in recheck_cited(row_of.get((r["file"], r["line"]), {})))]
        c.need(not unread, f"each agreement names in `settled` every check its line cites, read for what it is cited for (M91, E180): {len(unread)} do not", unread)
    c.say("order shown: " + ", ".join(f"{k} {n}" for k, n in sorted(collections.Counter(order(r) for r in rows).items()))
          + f"; derivations the reveal corrected (derived differs, outcome agree): {sum(1 for r in rows if r.get('outcome') == 'agree' and r.get('derived') != r.get('recorded'))}")
    def count(name, sel):
        cnt = collections.Counter((r["kind"], r["outcome"]) for r in rows if sel(r))
        c.say(f"{name}: {sum(cnt.values())} rows; " + ", ".join(f"{k} {o} {n}" for (k, o), n in sorted(cnt.items())))
    count("all", lambda r: True)
    if not strata: return
    for run in sorted({run_of.get((r.get("file"), r.get("line"))) for r in rows} - {None}):
        count(f"run {run} {title.get(run, '')}", lambda r, run=run: run_of.get((r.get("file"), r.get("line"))) == run)
    count("the six runs of M28", lambda r: run_of.get((r.get("file"), r.get("line"))) in RECHECK_M28)
    listed = lambda r: r.get("kind") in RECHECK_LISTED and run_of.get((r.get("file"), r.get("line"))) not in RECHECK_M28
    count("hazard, panic, shared, sentinel of runs above 200,000 (M28 runs apart)", lambda r: listed(r) and run_of.get((r["file"], r["line"])) in RECHECK_ABOVE)
    count("hazard, panic, shared, sentinel of runs below 200,000 (M28 runs apart)", lambda r: listed(r) and run_of.get((r["file"], r["line"])) not in RECHECK_ABOVE)


def recheck_write_sample(c, crate, out, xs, unit_of, title):
    recheck_sources(c, crate, xs)
    with open(out, "w", encoding="utf8") as fh:
        for x in xs:
            fh.write(json.dumps({"file": x["file"], "line": x["line"], "unit": unit_of(x["file"]), "kind": x["kind"], "id": x["id"],
                                 "run": x["run"], "run_title": title.get(x["run"], ""), "sources": x["sources"]}, ensure_ascii=False) + "\n")


def recheck(c, crate, args):
    """Step 4's sample (plan step 4, M30): the lines that close a question, drawn per run with the recorded seed, and
    beside each what step 3's verifier was given for it; with --results, a re-check file checked against the draw.
    With --class <name>, step 5 (b)'s class read of that name instead (RECHECK_CLASSES), drawn whole."""
    seed = int(args[args.index("--seed") + 1]) if "--seed" in args else sys.exit("recheck --seed <n> [--class <C>] [--results <file> [--unit <u>]]")
    lines, pool, by, drawn, title = recheck_draw(c, crate, seed)
    unit_of = lambda f: RECHECK_UNITS.get(f[len("conformance-"):-len(".jsonl")], "?")
    if "--class" in args and args[args.index("--class") + 1] == "I":
        xs = recheck_i_lines(c, crate)
        unit_of_ = lambda f: RECHECK_UNITS.get(f[len("conformance-"):-len(".jsonl")], "?")
        if "--results" not in args:
            for x in xs: x["run"] = x["row"]["round"]
            recheck_round_sources(c, crate, xs)
            out = recheck_sample_path(crate, "I")
            with open(out, "w", encoding="utf8") as fh:
                for x in xs:
                    fh.write(json.dumps({"file": x["file"], "line": x["line"], "unit": unit_of_(x["file"]), "kind": x["kind"], "id": x["id"],
                                         "run": x["run"], "run_title": x["run"], "uncompared": x["bare"], "sources": x["sources"]}, ensure_ascii=False) + "\n")
            c.say(f"(i) R: {len(xs)} lines; " + "; ".join(f"{x['file']}:{x['line']} {x['bare']}" for x in xs) + f"; written {os.path.relpath(out, REPO)}")
            return
        path = args[args.index("--results") + 1]
        rows = ic.rows(path) if os.path.exists(path) else []
        _, now, _ = recheck_lines(c, crate)
        recheck_results(c, rows, {(x["file"], x["line"]): x for x in ic.rows(recheck_sample_path(crate, "I"))}, now, {}, {}, strata=False, path=path)
        return
    if "--class" in args and args[args.index("--class") + 1] in ("H", "D"):
        name = args[args.index("--class") + 1]
        at, tag = (RECHECK_ROUND_AT, "(h)") if name == "H" else (RECHECK_DELTA_AT, "(D)")
        if at is None: c.need(False, "class D: RECHECK_DELTA_AT names no commit yet (set it when step 4a's lines are committed)"); return
        pool, xs, by, title = recheck_round_draw(c, crate, seed, name)
        recheck_citations(c, crate, xs)
        c.say(f"{tag}: pool {len(pool)} lines of {len(by)} runs at {at} (findings and the lines of `round --close` left out); "
              f"by kind {dict(collections.Counter(x['kind'] for x in pool))}")
        if "--results" not in args:
            recheck_round_sources(c, crate, xs)
            out = recheck_sample_path(crate, name)
            with open(out, "w", encoding="utf8") as fh:
                for x in xs:
                    fh.write(json.dumps({"file": x["file"], "line": x["line"], "unit": unit_of(x["file"]), "kind": x["kind"], "id": x["id"],
                                         "run": x["run"], "run_title": x["run"], "sources": x["sources"]}, ensure_ascii=False) + "\n")
            c.say(f"{tag}: {len(xs)} of {len(pool)} (seed {seed}); by run {dict(collections.Counter(x['run'] for x in xs))}; "
                  f"by kind {dict(collections.Counter(x['kind'] for x in xs))}; written {os.path.relpath(out, REPO)}")
            return
        path = args[args.index("--results") + 1]
        rows = ic.rows(path) if os.path.exists(path) else []
        _, now, _ = recheck_lines(c, crate)
        recheck_results(c, rows, {(x["file"], x["line"]): x for x in xs}, now, {(x["file"], x["line"]): x["run"] for x in xs}, {}, strata=False, path=path)
        return
    if "--class" in args:
        name = args[args.index("--class") + 1]
        if name not in RECHECK_CLASSES: c.need(False, f"a class of {sorted(RECHECK_CLASSES)}: {name}"); return
        xs, now = recheck_class_lines(c, crate, name, drawn)
        recheck_citations(c, crate, xs)
        if "--results" not in args:
            out = recheck_sample_path(crate, name)
            recheck_write_sample(c, crate, out, xs, unit_of, title)
            c.say(f"class {name}: {len(xs)} lines; by kind {dict(collections.Counter(x['kind'] for x in xs))}; by module "
                  f"{dict(collections.Counter(recheck_module(x) or '-' for x in xs))}; written {os.path.relpath(out, REPO)}")
            return
        path = args[args.index("--results") + 1]
        want = {(x["file"], x["line"]): x for x in xs}
        quiet = ic.Check(); quiet.say = quiet.need = lambda *a, **k: None
        others = {(y["file"], y["line"]) for k in RECHECK_CLASSES if k != name for y in recheck_class_lines(quiet, crate, k, drawn)[0]}
        rows = [r for r in (ic.rows(path) if os.path.exists(path) else []) if (r.get("file"), r.get("line")) not in others]
        recheck_results(c, rows, want, now, {}, title, strata=False, path=path)
        return
    recheck_citations(c, crate, lines)
    c.say(f"lines {len(lines)} (at {RECHECK_AT}); pool {len(pool)} (findings, item lines and replayer:core left out); by kind {dict(collections.Counter(x['kind'] for x in pool))}")
    if "--results" not in args:
        out = recheck_sample_path(crate, None)
        recheck_write_sample(c, crate, out, drawn, unit_of, title)
        for run in sorted(by, key=lambda h: title.get(h, h)):
            tag = " (M28)" if run in RECHECK_M28 else " (above 200,000)" if run in RECHECK_ABOVE else ""
            c.say(f"{run} {len(by[run]):4} in pool, {sum(1 for x in drawn if x['run'] == run):3} drawn{tag}: {title.get(run, run)}")
        c.say(f"recheck: {len(drawn)} of {len(pool)} (seed {seed}); by kind {dict(collections.Counter(x['kind'] for x in drawn))}; "
              f"by unit {dict(collections.Counter(unit_of(x['file']) for x in drawn))}; written {os.path.relpath(out, REPO)}")
        return
    path = args[args.index("--results") + 1]
    unit = args[args.index("--unit") + 1] if "--unit" in args else None
    if unit: unit = RECHECK_UNITS.get(unit, unit)
    want = {(x["file"], x["line"]): x for x in drawn if unit is None or unit_of(x["file"]) == unit}
    if "--lines" in args:  # a run that takes part of a unit: the drawn lines of a sample file cut from recheck-sample.jsonl
        part = {(r["file"], r["line"]) for r in ic.rows(args[args.index("--lines") + 1])}
        c.need(part <= set(want), f"the part's lines are drawn lines of the unit: {len(part - set(want))} are not", sorted(part - set(want)))
        want = {k: v for k, v in want.items() if k in part}
    rows = [json.loads(l) for l in ic.read(path).split("\n") if l.strip()] if os.path.exists(path) else []
    if unit: rows = [r for r in rows if unit_of(r.get("file", "")) == unit]
    if "--lines" in args: rows = [r for r in rows if (r.get("file"), r.get("line")) in want or (r.get("file"), r.get("line")) not in {(x["file"], x["line"]) for x in drawn}]
    recheck_results(c, rows, want, lines, {(x["file"], x["line"]): x["run"] for x in drawn}, title, strata=True, path=path)


def recheck_sample_path(crate, name):
    return os.path.join(out_dir(crate), f"recheck-class-{name}.jsonl" if name else "recheck-sample.jsonl")


def recheck_digest(r):
    return hashlib.sha256(json.dumps([r.get("derived", ""), r.get("evidence", "")], ensure_ascii=False).encode()).hexdigest()[:16]


def recheck_class_arg(args):
    """The class named by --class <name> (removed from args), or None for step 4's sample."""
    if "--class" not in args: return None
    i = args.index("--class"); name = args[i + 1]; del args[i:i + 2]
    return name


def recheck_io(crate, name=None):
    """The drawn lines by (file, line) (step 4's sample, or the sample of class read <name> that `recheck --class`
    wrote), the rows of raw/recheck.jsonl (raw/recheck-class.jsonl for a class), and a writer of the file whole."""
    sample = {(x["file"], x["line"]): x for x in ic.rows(recheck_sample_path(crate, name))}
    path = ic.spec(crate, "raw", recheck_rows_file(name))
    rows = ic.rows(path) if os.path.exists(path) else []
    def write(rows):
        tmp = path + ".tmp"
        with open(tmp, "w", encoding="utf8") as fh:
            for r in rows: fh.write(json.dumps(r, ensure_ascii=False) + "\n")
        os.replace(tmp, path)
    return sample, rows, write


def recheck_stdin(c):
    text = sys.stdin.read()
    try: data = json.loads(text)
    except json.JSONDecodeError as e: c.need(False, f"stdin holds one JSON row or a list of rows: {e}"); return []
    return data if isinstance(data, list) else [data]


def recheck_derive(c, crate, args):
    """M32, step (1) of a re-check: append a derivation, before its recorded line is seen. Stdin: a JSON row or list,
    {"file", "line", "derived", "evidence", "repro"?}; kind and id come from the draw."""
    sample, rows, write = recheck_io(crate, recheck_class_arg(args))
    have = {(r["file"], r["line"]) for r in rows}
    vocab = collections.defaultdict(set)
    for f in os.listdir(ic.spec(crate, "raw")):
        if re.fullmatch(r"conformance-[\w-]+\.jsonl", f):
            for r in ic.rows(ic.spec(crate, "raw", f)): vocab[r["kind"]].add(r["verdict"])
    for k_, v_ in ROUND_VERDICTS.items(): vocab[k_] |= v_  # the verdicts a kind has, not only those its lines hold yet
    added = []
    for d in recheck_stdin(c):
        k = (d.get("file"), d.get("line"))
        if k not in sample: c.need(False, f"{k[0]}:{k[1]} is a drawn line"); continue
        if k in have: c.need(False, f"{k[0]}:{k[1]} has no row yet (a derivation is written once)"); continue
        x = sample[k]
        if d.get("derived") not in vocab[x["kind"]]: c.need(False, f"{k[0]}:{k[1]}: `derived` is a verdict of kind {x['kind']} ({', '.join(sorted(vocab[x['kind']]))})"); continue
        if not str(d.get("evidence", "")).strip(): c.need(False, f"{k[0]}:{k[1]}: `evidence` is written"); continue
        rows.append({"file": k[0], "line": k[1], "kind": x["kind"], "id": x["id"], "derived": d["derived"], "evidence": d["evidence"],
                     "repro": d.get("repro", ""), "recorded": "", "outcome": "", "severity": "", "settled": "", "revealed": ""})
        have.add(k); added.append(f"{k[0]}:{k[1]}")
    if added: write(rows)
    c.say(f"derived: {len(added)} appended ({', '.join(added)})")


def recheck_reveal(c, crate, args):
    """M32, step (2): show the recorded lines named <file>:<line>, each only once its derivation is written; freezes the
    derivation (`revealed`, a digest) and fills `recorded` from the line."""
    sample, rows, write = recheck_io(crate, recheck_class_arg(args))
    at = {(r["file"], r["line"]): r for r in rows}
    shown = []
    for a in args:
        m = re.fullmatch(r"(conformance-[\w-]+\.jsonl):(\d+)", a)
        if not m: c.need(False, f"{a} is <file>:<line>"); continue
        k = (m.group(1), int(m.group(2)))
        r = at.get(k)
        if k not in sample: c.need(False, f"{a} is a drawn line"); continue
        if not r or not r.get("derived"): c.need(False, f"{a}: its derivation is written first (`recheck-derive`)"); continue
        line = ic.rows(ic.spec(crate, "raw", k[0]))[k[1] - 1]
        if not r.get("revealed"): r["revealed"] = recheck_digest(r); r["recorded"] = line["verdict"]
        shown.append((a, r, line))
    if shown: write(rows)
    for a, r, line in shown:
        c.say(f"{a} {line['kind']} {line['id']}\n    recorded: {line['verdict']}  (your derivation: {r['derived']})\n    evidence: {line.get('evidence', '')}\n    repro: {line.get('repro', '')}")


def recheck_settle(c, crate, args):
    """M32, step (3): complete revealed rows. Stdin: a JSON row or list, {"file", "line", "outcome", "severity"?,
    "settled"?, "repro"?}; `derived` and `evidence` are not changed."""
    sample, rows, write = recheck_io(crate, recheck_class_arg(args))
    at = {(r["file"], r["line"]): r for r in rows}
    done = []
    for d in recheck_stdin(c):
        k = (d.get("file"), d.get("line")); r = at.get(k); name = f"{k[0]}:{k[1]}"
        if not r or r.get("revealed") != recheck_digest(r): c.need(False, f"{name} was revealed by `recheck-reveal`, its derivation unchanged"); continue
        if d.get("outcome") not in RECHECK_OUTCOMES: c.need(False, f"{name}: outcome is one of {sorted(RECHECK_OUTCOMES)}"); continue
        sev = d.get("severity", "")
        if (d["outcome"] == "overturn") != (sev in ("high", "low")) or (d["outcome"] != "overturn" and sev): c.need(False, f"{name}: a severity, high or low, exactly on an overturn"); continue
        if not d.get("settled") and not (d["outcome"] == "agree" and r["derived"] == r["recorded"]):
            c.need(False, f"{name}: `settled` says what was re-run after the reveal and what it showed (needed unless the derivation agrees as it is)"); continue
        r.update(outcome=d["outcome"], severity=sev, settled=d.get("settled", ""))
        if "repro" in d: r["repro"] = d["repro"]
        done.append(name)
    if done: write(rows)
    c.say(f"settled: {len(done)} ({', '.join(done)})")


def recheck_audit(c, crate, args):
    """M32: for each row a re-check run wrote, whether its recorded line reached the run's context only through the
    `recheck-reveal` call that named it. Reads the run's transcript: an agent id (its `subagents/agent-<id>.jsonl` under Claude
    Code's projects directory, docs/workflow/README.md §8) or a path; --lines <part> keeps the rows of that part."""
    import glob
    name = recheck_class_arg(args)
    if not args: c.need(False, "give the agent id or transcript of a re-check run"); return
    t = args[0] if os.path.exists(args[0]) else next(iter(glob.glob(os.path.expanduser(f"~/.claude/projects/*/*/subagents/agent-{args[0]}.jsonl"))), None)  # refs:ignore: Claude Code's location, outside the repository
    if not t: c.need(False, f"a transcript for {args[0]}"); return
    events, seen_ids = [], set()  # (position, "use" | "result", text); a transcript can log one call twice
    for n, l in enumerate(ic.read(t).split("\n")):
        if not l.strip(): continue
        m = json.loads(l).get("message", {})
        for x in m.get("content") if isinstance(m.get("content"), list) else []:
            key = (x.get("type"), x.get("id") or x.get("tool_use_id"))
            if key in seen_ids: continue
            seen_ids.add(key)
            if x.get("type") == "tool_use": events.append((n, "use", json.dumps(x.get("input"), ensure_ascii=False)))
            elif x.get("type") == "tool_result":
                cont = x.get("content")
                events.append((n, "result", cont if isinstance(cont, str) else json.dumps(cont, ensure_ascii=False)))
    raw = ic.spec(crate, "raw")
    others = {f: [r.get("evidence", "") for r in ic.rows(os.path.join(raw, f))] for f in os.listdir(raw) if re.fullmatch(r"conformance-[\w-]+\.jsonl", f)}
    def mark(file, line):
        """A 48-character piece of a recorded line's evidence with no quote, backslash or newline, so that it reads the
        same escaped, and found in no other line's evidence: a phrase step 3 wrote on many lines does not name one."""
        text = others[file][line - 1]
        rest = "\x00".join(e for f, es in others.items() for i, e in enumerate(es) if (f, i) != (file, line - 1))
        for k in range(0, max(1, len(text) - 48), 8):
            w = text[k:k + 48]
            if len(w) == 48 and not re.search(r"[\"\\\n\t]", w) and not w.isspace() and w not in rest and w not in readable(): return w
        return None
    corpus = []
    def readable():
        """Every text a re-checker may read (the hook's hidden paths left out, .claude/hooks/guard.py RECHECK_HIDDEN): a
        piece of evidence quoted from cm6, the code or a decision does not show that the recorded line was read."""
        if not corpus:
            import fnmatch
            sys.path.insert(0, os.path.join(REPO, ".claude", "hooks"))
            import guard
            parts = []
            for top in ("mirrors/cm6", "crates", "docs", ".claude", "tools", ".scratch/conformance"):
                for d, _, fs in os.walk(os.path.join(REPO, top)):
                    if "/target" in d or "/node_modules" in d or "/.git" in d: continue
                    for f in fs:
                        rel = os.path.relpath(os.path.join(d, f), REPO)
                        if any(fnmatch.fnmatch(rel, h) for h in guard.RECHECK_HIDDEN) or rel.startswith("dev/"): continue
                        if not re.search(r"\.(rs|ts|js|md|jsonl|json|txt|toml)$", f) or not os.path.isfile(os.path.join(d, f)) or os.path.getsize(os.path.join(d, f)) > 20_000_000: continue
                        try: parts.append(ic.read(os.path.join(d, f)))
                        except (UnicodeDecodeError, OSError): pass
            corpus.append("\x00".join(parts))
        return corpus[0]
    rows = ic.rows(ic.spec(crate, "raw", recheck_rows_file(name)))
    if name: rows = [r for r in rows if (r["file"], r["line"]) in {(x["file"], x["line"]) for x in ic.rows(recheck_sample_path(crate, name))}]
    if "--lines" in args:
        part = {(r["file"], r["line"]) for r in ic.rows(args[args.index("--lines") + 1])}
        rows = [r for r in rows if (r["file"], r["line"]) in part]
    shown, early, none = [], [], []
    for r in rows:
        line = ic.rows(ic.spec(crate, "raw", r["file"]))[r["line"] - 1]
        em = mark(r["file"], r["line"])
        idv = re.compile(re.escape(json.dumps(line["id"], ensure_ascii=False)) + r'.{0,200}?"verdict": ?' + re.escape(json.dumps(line["verdict"])), re.S)
        holds = lambda x: (em and em in x) or idv.search(x)
        first = next((i for i, (n, k, x) in enumerate(events) if k == "result" and holds(x)), None)
        reveal = next((i for i, (n, k, x) in enumerate(events) if k == "use" and "recheck-reveal" in x and re.search(rf"{re.escape(r['file'])}:{r['line']}\b", x)), None)
        name = f"{r['file']}:{r['line']} {r['kind']} {r['id'][:60]}"
        if reveal is None: none.append(f"{name}: no `recheck-reveal` call names it" + (f"; the line first seen at transcript line {events[first][0]}" if first is not None else ""))
        elif first is not None and first < reveal: early.append(f"{name}: seen at transcript line {events[first][0]}, revealed at {events[reveal][0]}")
        else: shown.append(name)
    c.say(f"{os.path.basename(t)}: {len(rows)} rows; recorded line first seen through its reveal: {len(shown)}; seen before its reveal: {len(early)}; never revealed: {len(none)}")
    for x in early: c.say("    early: " + x)
    for x in none: c.say("    no reveal: " + x)
    c.need(not early and not none, "every row's recorded line reached the run only through its reveal (M32)")


def cm6_of_line(texts, path, line):
    """The `/// cm6:` (or `cm6 contract:`) name of the innermost declaration that encloses src/<path>:<line> (a fn, a
    struct or enum and its fields, a static, a const), `impl` and `mod` blocks passed through; None when that
    declaration has no such line (a private helper)."""
    lines = texts.get(path, "").split("\n")
    decl = re.compile(r"^\s*(pub(\([^)]*\))?\s+)?((const|unsafe|async|extern)\s+)*(fn|static|const|struct|enum|impl|trait|type|mod)\b")
    def end_of(n):
        depth, opened = 0, False
        for k in range(n, len(lines)):
            code = re.sub(r"//.*$|\"(\\.|[^\"\\])*\"|'(\\.|[^'\\])'", "", lines[k])
            depth += code.count("{") - code.count("}")
            opened = opened or "{" in code
            if opened and depth <= 0: return k + 1
            if not opened and code.rstrip().endswith(";"): return k + 1
        return len(lines)
    for n in range(min(line, len(lines)) - 1, -1, -1):
        m = decl.match(lines[n])
        if not m or end_of(n) < line: continue
        if m.group(5) in ("impl", "mod", "trait"): continue
        k = n - 1
        while k >= 0 and re.match(r"^\s*(///|#\[|//)", lines[k]):
            q = re.match(r"^\s*///\s*cm6(?: contract)?:\s*(\S+)", lines[k])
            if q: return q.group(1)
            k -= 1
        return None
    return None


def item_tie(crate):
    """What `items` ties: the inventory, the behaviors, the decision rows, every verdict line (with its `file` and
    `line`), and `tie(line)`, the items a verdict line is about."""
    raw = lambda f: ic.rows(ic.spec(crate, "raw", f))
    inv = {r["id"]: r for r in raw("inventory.jsonl")}
    by_name = {r["item"]: r["id"] for r in inv.values()}
    by_name.update({n.replace("^", "."): i for n, i in list(by_name.items()) if "^" in n})  # a `cm6:` line writes a static member with `.`
    beh = {b["id"]: b["item_id"] for b in raw("behaviors.jsonl")}
    tests = {t["id"]: t for t in raw("tests.jsonl")}
    rows = raw("decisions.jsonl")
    fixture_item = {}
    for f in os.listdir(ic.spec(crate, "fixtures")):
        if f.endswith(".jsonl") and f != "no-counterpart.jsonl":
            for r in ic.rows(ic.spec(crate, "fixtures", f)): fixture_item[(f[:-6], r["id"])] = r.get("item_id")
    texts = src_files(crate)
    fns = crate_fns(crate)
    cm6_name = lambda fn: (re.search(r"///\s*cm6(?: contract)?:\s*(\S+)", fn["docs"]) or [None, None])[1]
    callers = collections.defaultdict(set)  # (file, line) of a helper -> cm6 names of the annotated functions reaching it
    graph_only = collections.defaultdict(set)  # the same, reached by the MIR graph alone (Q151)
    helper = lambda fn: cm6_name(fn) is None
    for a in fns:
        if cm6_name(a) in by_name:
            named = reached(fns, [a], helper)
            for k in named: callers[k].add(cm6_name(a))
            for k in graph_reached(crate, fns, [a], helper):
                if k not in named: callers[k].add(cm6_name(a)); graph_only[k].add(cm6_name(a))
    def holder(path, line):
        """The innermost fn with a body that holds src/<path>:<line>."""
        inside = [fn for fn in fns if fn["file"] == path and fn["line"] <= line <= fn["end"]]
        return max(inside, key=lambda fn: fn["line"]) if inside else None
    def covers(path, fn):
        text = ic.read(os.path.join(REPO, path)) if os.path.exists(os.path.join(REPO, path)) else ""
        m = re.search(rf"\bfn\s+{re.escape(fn)}\b", text)
        if not m: return []
        head = text[:m.start()].split("\n")[-12:]; body = text[m.end():].split("\nfn ", 1)[0]
        ids = []
        for l in head + body.split("\n"):
            if l.lstrip().startswith("// covers:"): ids += re.findall(r"[a-z]+\.[\w^.]+\.B\d+|[a-z]+\.cm6\.\d+(?:\.d\d+)?", l.split("// covers:", 1)[1])
        cm = re.match(r"test_cm6_(\w+?)_(\d+)_", fn)
        if cm and f"test-{cm.group(1)}#{cm.group(2)}" in tests: ids += tests[f"test-{cm.group(1)}#{cm.group(2)}"].get("behaviors", [])
        return ids
    def tie(x):
        """The items a verdict line is about."""
        k, i = x["kind"], x["id"]
        if k == "item": return {i}
        if k == "hazard": return {beh.get(i.rsplit(":h", 1)[0])} - {None}
        if k == "test":
            path, _, fn = i.partition("::")
            return {beh.get(b) or (b.rsplit(".d", 1)[0] if ".cm6." in b else None) for b in covers(path, fn)} - {None}
        if k == "behavior":
            m = re.match(r"g5:(\w+):S\d+\.(F\d+)", i)
            if m: return {fixture_item.get((m.group(1), m.group(2)))} - {None}
            return {beh[i]} if i in beh else set()
        own = set(x.get("items") or [])  # the verifier's `items` key, where the call rule cannot reach (cards/verifier.md)
        at = record_line(crate, x)
        if at:
            if at[1] is None: return own  # its line changed since `at`: items lists it to be judged again (M44)
            name = cm6_of_line(texts, at[0], at[1])
            if name in by_name: return {by_name[name]} | own
            h = holder(at[0], at[1])
            via = callers.get((h["file"], h["line"]), set()) if h else set()
            return {by_name[n] for n in via} | own
        return own
    lines = []
    for f in sorted(os.listdir(ic.spec(crate, "raw"))):
        if re.fullmatch(r"conformance-[\w-]+\.jsonl", f):
            for n, r in enumerate(raw(f), 1): lines.append({**r, "file": f, "line": n})
    def by_graph(x):
        """The items the MIR graph alone ties to a code line (Q151's union)."""
        at = record_line(crate, x)
        if not at or at[1] is None or cm6_of_line(texts, at[0], at[1]) in by_name: return set()
        h = holder(at[0], at[1])
        return {by_name[n] for n in graph_only.get((h["file"], h["line"]), set())} if h else set()
    return {"inv": inv, "beh": beh, "rows": rows, "lines": lines, "tie": tie, "fixture_item": fixture_item, "by_graph": by_graph}


def items(c, crate, args):
    """Q143 and M30: the verdict of every sampled item derived from step 3's lines, against its recorded `item` line."""
    t_ = item_tie(crate)
    inv, rows, lines, tie, fixture_item = t_["inv"], t_["rows"], t_["lines"], t_["tie"], t_["fixture_item"]
    sampled = {json.loads(l)["item_id"] for l in ic.read(ic.spec(crate, "conformance", "sample.jsonl")).split("\n") if l.strip()}
    dev_rows = collections.defaultdict(list)
    for r in rows:
        if r["class"].startswith("deviation"): dev_rows[r["item_id"]].append(r["id"])
    q = qualifiers(crate)
    lined = {i for (_, _, kind, _, cited) in q if kind == "cm6 deviation" for i in cited}
    # the restated verdict of ferrum-state's improvement delta: a `cm6 deviation:` line citing an adopted row of
    # raw/improvements.jsonl shows an improvement, `IMPROVED` (docs/workflow/conformance.md §0), not a decided deviation;
    # a line citing no adopted row shows a decision, as before
    adopted = {r["id"] for r in ic.rows(ic.spec(crate, "raw", "improvements.jsonl")) if r.get("status") == "adopted"}
    cited_items = collections.defaultdict(set)  # item -> the decision rows its lines cite ("" for a line naming none)
    improved = collections.defaultdict(set)     # item -> the adopted improvement rows its lines cite
    for r in rows:
        if r["id"] in lined: cited_items[r["item_id"]].add(r["id"])
    # Q168, and step 5 (i) of ferrum-state: every `cm6 deviation:` line is tied also to the item of its doc comment's
    # `cm6:` line, the public item whose call shows the difference (`.claude/rules/rust-crates.md` "Annotations"); a line
    # citing a decision of DEVIATION_DECISIONS has no row, so that is its only tie
    by_name = {v["item"]: k for k, v in inv.items()}
    by_name.update({n.replace("^", "."): i for n, i in list(by_name.items()) if "^" in n})
    texts = src_files(crate)
    for f, l, kind, _, ids in q:
        if kind == "cm6 deviation" and by_name.get(doc_cm6(texts[f], l)):
            it, imp = by_name[doc_cm6(texts[f], l)], {x for x in ids if x in adopted}
            if imp: improved[it] |= imp
            if set(ids) - imp or not imp: cited_items[it] |= (set(ids) - imp) or {""}
    mism = collections.defaultdict(list)
    report = args[args.index("--report") + 1] if "--report" in args else ic.full_report(c, crate)
    rep = [x for x in ic.rows(report) if "fixture" in x] if os.path.exists(report) else []
    c.need(bool(rep), f"a replay report to read ({os.path.relpath(report, REPO)}: {len(rep)} fixtures)")
    seen = collections.Counter((x["chunk"], x["fixture"]) for x in rep)
    c.need(all(v == 1 for v in seen.values()), f"the report holds one run: {sum(1 for v in seen.values() if v > 1)} fixtures repeat")
    # step 5 (i) of ferrum-state: a report of some chunks (a worker's run of one) shows no mismatch of the others
    absent = sorted({ch for ch, _ in fixture_item} - {ch for ch, _ in seen})
    c.need(not absent, f"the report holds every chunk's fixtures (a full replay): {len(absent)} chunks have none", absent)
    for x in rep:
        if x["result"] in ("mismatch", "pending"): mism[fixture_item.get((x["chunk"], x["fixture"]))].append(f"{x['chunk']}:{x['fixture']} {x['result']}")
    finding = RECHECK_FINDINGS - {"UNVERIFIED"}
    why = collections.defaultdict(list); unver = collections.defaultdict(list); untied = []; proof = []; moved = []
    for x in lines:
        if x["kind"] == "item": continue
        if x["verdict"] not in finding and x["verdict"] != "UNVERIFIED": continue
        if x["id"].startswith("replayer:"):  # a finding about the proof: tied to no item, and blocks the verdict (Q147)
            proof.append(f"{x['file']}:{x['line']} {x['kind']} {x['id']} {x['verdict']}"); continue
        at = record_line(crate, x)
        if at and at[1] is None:
            moved.append(f"{x['file']}:{x['line']} {x['kind']} {x['id']} at {x['at']} {x['verdict']}"); continue
        t = tie(x) & set(inv)
        if not t: untied.append(f"{x['file']}:{x['line']} {x['kind']} {x['id']} {x['verdict']}"); continue
        for i in t: (why if x["verdict"] in finding else unver)[i].append(f"{x['kind']} {x['id']} {x['verdict']}")
    by_graph = [(x, sorted(t_["by_graph"](x) & set(inv))) for x in lines if x["kind"] != "item" and not x["id"].startswith("replayer:")
                and (x["verdict"] in finding or x["verdict"] == "UNVERIFIED")]
    by_graph = [(x, g) for x, g in by_graph if g]
    c.say(f"finding or UNVERIFIED lines the MIR call graph ties to an item the call rule does not (Q151's union): {len(by_graph)}"
          + "".join(f"\n        {x['file']}:{x['line']} {x['kind']} {x['id']}: {', '.join(g)}" for x, g in by_graph))
    recorded = {x["id"]: x["verdict"] for x in lines if x["kind"] == "item"}
    derived, reasons = {}, {}
    for i in sorted(sampled):
        miss = [r for r in dev_rows.get(i, []) if r not in lined]
        r_ = why[i] + [f"fixture {m}" for m in mism.get(i, [])] + [f"deviation row {r} with no cm6 deviation line" for r in miss]
        if r_: derived[i], reasons[i] = "NONCONFORMANT", r_
        elif unver[i]: derived[i], reasons[i] = "UNVERIFIED", unver[i]
        elif dev_rows.get(i) or cited_items.get(i) or improved.get(i):
            dec = sorted(set(dev_rows.get(i, [])) | (cited_items.get(i, set()) - {""}))
            if (dev_rows.get(i) or cited_items.get(i)) and not dec: dec = ["cited by a cm6 deviation line"]
            derived[i] = " + ".join((["DECIDED DEVIATION"] if dec else []) + (["IMPROVED"] if improved.get(i) else []))
            reasons[i] = dec + sorted(improved.get(i, ()))
        else: derived[i], reasons[i] = "CONFORMANT", []
    out = os.path.join(out_dir(crate), "items.jsonl")
    with open(out, "w", encoding="utf8") as fh:
        for i in sorted(derived):
            fh.write(json.dumps({"item_id": i, "item": inv[i]["item"], "derived": derived[i], "recorded": recorded.get(i), "because": reasons[i]}, ensure_ascii=False) + "\n")
    c.say(f"items: {len(derived)} sampled; derived {dict(collections.Counter(derived.values()))}; written {os.path.relpath(out, REPO)}")
    c.need(all(i in recorded for i in derived), f"every sampled item has a recorded item line: {sum(1 for i in derived if i not in recorded)} have none",
           [i for i in derived if i not in recorded])
    diff = [f"{i} {inv[i]['item']}: recorded {recorded.get(i)}, derived {derived[i]}: " + "; ".join(reasons[i][:4]) for i in sorted(derived) if recorded.get(i) != derived[i]]
    c.say(f"disagreements with the recorded item lines, for the consultant: {len(diff)}")
    for d in diff: c.say("    " + d)
    c.need(not proof, f"no finding about the proof (an id `replayer:...`) is open: {len(proof)} are; each blocks the verdict, whatever the items derive (Q147)", proof)
    c.need(not moved, f"every finding or UNVERIFIED line about a code line has that line unchanged since its `at`: {len(moved)} do not; each is judged again on the current code and its line replaced by one with the current line and `at` (M44)", moved)
    c.need(not untied, f"every finding or UNVERIFIED line is tied to an item (by its behavior, its test's covers, the `cm6:` line of the function that holds it or of every annotated function whose calls reach that helper, or its `items` key): {len(untied)} are not", untied)


def outcome_counts(path, src_marker):
    data = json.load(open(path))
    out = collections.defaultdict(lambda: [0, 0])
    for fn in data["data"][0]["functions"]:
        for b in fn.get("branches", []):
            fname = fn["filenames"][b[6]] if len(b) > 6 and b[6] < len(fn["filenames"]) else fn["filenames"][0]
            if src_marker not in fname: continue
            k = (fname.split(src_marker, 1)[1], b[0], b[1])
            out[k][0] += b[4]; out[k][1] += b[5]
    return out


def coverage_fresh(c, crate, args):
    """Q134: the branch outcomes of the crate the new cases of G5 reach, against G2's run (the committed checks):
    which of G2's missed outcomes the new cases reach, and how many outcomes only the committed checks reach."""
    g2 = os.path.join(REPO, ".scratch", "conformance", crate, "coverage", "report.json")
    fresh = args[0] if args else os.path.join(REPO, ".scratch", "conformance", crate, "coverage-fresh", "report.json")
    marker = f"/crates/{crate}/src/"
    a, b = outcome_counts(g2, marker), outcome_counts(fresh, marker)
    missed = {k: v for k, v in a.items() if not (v[0] and v[1])}
    reached = []
    for k, (t, f_) in sorted(missed.items()):
        bt, bf = b.get(k, [0, 0])
        got = [side for side, was, now in (("true", t, bt), ("false", f_, bf)) if not was and now]
        if got: reached.append(f"src/{k[0]}:{k[1]}:{k[2]} reached {', '.join(got)} by the new cases")
    only_committed = sum(1 for k, (t, f_) in a.items() for was, now in ((t, b.get(k, [0, 0])[0]), (f_, b.get(k, [0, 0])[1])) if was and not now)
    total = sum(1 for k, (t, f_) in a.items() for x in (t, f_) if x)
    fresh_total = sum(1 for k, (t, f_) in b.items() for x in (t, f_) if x)
    c.say(f"branch outcomes reached: by G2's run {total}, by the new cases alone {fresh_total}; reached by G2's run and not by the new cases: {only_committed}")
    c.say(f"of G2's {len(missed)} conditions with a missed outcome, outcomes the new cases reach: {len(reached)} (each to its unit's verifier)")
    for r in reached: c.say("        " + r)


def ops_of(v, out):
    """Every value of an `op` key in a program."""
    if isinstance(v, dict):
        for k, x in v.items():
            if k == "op" and isinstance(x, str): out.add(x)
            else: ops_of(x, out)
    elif isinstance(v, list):
        for x in v: ops_of(x, out)


def member_of(behavior_id):
    """The member of a behavior (M29): the second segment of its id whole, `EditorState^fromJSON` as well as `EditorState`."""
    return behavior_id.split(".")[1]


def group_of(behavior_id):
    """The item group of a behavior: the cm6 class or function, the second segment of its id (before a `^`)."""
    return behavior_id.split(".")[1].split("^")[0]


def hazards(c, crate, args):
    """Each hazard of a chunk's behaviors, with an id, and what a verifier needs to trace it (M25, M27)."""
    if not args: c.need(False, "give a chunk"); return
    chunk = args[0]
    groups = set(args[args.index("--groups") + 1].split(",")) if "--groups" in args else None
    members = set(args[args.index("--members") + 1].split(",")) if "--members" in args else None
    verdicts = args[args.index("--verdicts") + 1] if "--verdicts" in args else None
    sampled = None
    if "--sampled" in args:
        sampled = {json.loads(l)["item_id"] for l in open(os.path.join(ic.spec(crate, "conformance"), "sample.jsonl")) if l.strip()}
    import oracle_fresh as of
    inv = {r["id"]: r for r in ic.rows(ic.spec(crate, "raw", "inventory.jsonl"))}
    if chunk not in {r["chunk"] for r in inv.values()}: c.need(False, f"chunk {chunk} exists"); return
    tests, ported_by = {}, collections.defaultdict(list)  # a behavior's ported cases: the test rows naming it (M112)
    for r in ic.rows(ic.spec(crate, "raw", "tests.jsonl")):
        tests[r["id"]] = ic.case_name(r)
        for bh in r.get("behaviors") or []: ported_by[bh].append(r["id"])
    rows_by_item = collections.defaultdict(list)
    for r in ic.rows(ic.spec(crate, "raw", "decisions.jsonl")): rows_by_item[r.get("item_id")].append(r["id"])
    fixtures = {}  # (fixture id, behavior) -> row: ids repeat across chunks, so a fixture is the one naming the behavior
    for ch in {r["chunk"] for r in inv.values()}:
        fp = ic.spec(crate, "fixtures", ch + ".jsonl")
        if os.path.exists(fp):
            for r in ic.rows(fp):
                for bh in r.get("behaviors") or []: fixtures[(r["id"], bh)] = r
    named_path = os.path.join(ic.ROOT, "target", "replay", crate, "named.json")
    c.need(os.path.exists(named_path), f"{os.path.relpath(named_path, ic.ROOT)} exists (run `tools/impl_check.py {crate} handoff` first)")
    if not os.path.exists(named_path): return
    named = json.load(open(named_path))
    srcs = ic.test_sources(crate)
    fns = set()
    covers = collections.defaultdict(list)
    for path, text in srcs.items():
        fns |= set(re.findall(r"\bfn\s+(\w+)", text))
        for m in re.finditer(r"(?m)^[ \t]*//\s*covers:([^\n]*)", text):
            f = re.search(r"\bfn\s+(\w+)", text[m.end():])
            for i in re.split(r"[,\s]+", m.group(1).strip()):
                if i: covers[i].append(f"{path}::{f.group(1) if f else '?'}")
    out = [f"# Hazards of chunk `{chunk}`, {crate} (tools/conf_check.py hazards)", "",
           "Each hazard of a behavior of the chunk's items, with its id (`<behavior id>:h<n>`, the id of the verifier's `hazard`",
           "line), the behavior's text, its item's decision rows, and every check that names the behavior: fixtures with their",
           "result at the hand-off (`equal`, `part`, `none`), the text classes and ops of the compared ones, ported cm6 cases,",
           "written tests with `// covers:`. Whether a check exercises the hazard is the verifier's reading."
           + (f" Item groups: {', '.join(sorted(groups))}." if groups else "") + (f" Members: {', '.join(sorted(members))}." if members else "") + (" Sampled items only." if sampled is not None else ""), ""]
    ids, unchecked = [], []
    per_group = collections.Counter()
    for b in ic.rows(ic.spec(crate, "raw", "behaviors.jsonl")):
        it = inv.get(b["item_id"])
        hz = [h for h in (b.get("hazards") or []) if h.strip().lower() not in ("none", "none found")]
        if not it or it["chunk"] != chunk or not hz: continue
        if (groups or members) and not ((groups and group_of(b["id"]) in groups) or (members and member_of(b["id"]) in members)): continue
        if sampled is not None and b["item_id"] not in sampled: continue
        per_group[group_of(b["id"])] += len(hz)
        res = {x.split()[1]: x.split()[2] for x in named.get(b["id"], []) if x.startswith("fixture ")}
        fx = [f"{f} {res.get(f, 'not run')}" for f in b.get("fixtures") or []]
        comp_ids = [f for f in b.get("fixtures") or [] if res.get(f) in ("equal", "part")]
        classes, ops = collections.Counter(), set()
        for f in comp_ids:
            fr = fixtures.get((f, b["id"]))
            c.need(fr is not None, f"{b['id']}: its fixture {f} names it back", [] if fr else [f])
            if fr:
                cl = set(); of.classes_of(fr["input"], cl); classes.update(cl); ops_of(fr["input"], ops)
        ported = [f"{t} ({tests.get(t, '?')}{'' if tests.get(t) in fns else ', no such test fn'})" for t in ported_by.get(b["id"], [])]
        wr = covers.get(b["id"], [])
        accepted = [x for x in named.get(b["id"], []) if x.startswith("accepted")]
        byres = collections.Counter(f.split(" ", 1)[1] for f in fx)
        out.append(f"## `{b['id']}` ({it['item']}, `{b['item_id']}`)")
        out.append(f"- text: {b.get('text', '')}")
        for n, h in enumerate(hz, 1):
            out.append(f"- `{b['id']}:h{n}`: {h}"); ids.append(f"{b['id']}:h{n}")
        if rows_by_item.get(b["item_id"]): out.append(f"- decision rows of the item: {', '.join(rows_by_item[b['item_id']])}")
        out.append(f"- fixtures ({len(comp_ids)} compared of {len(fx)}; " + ", ".join(f"{k} {v}" for k, v in sorted(byres.items())) + "): "
                   + (", ".join(fx[:8]) + (f", ... ({len(fx) - 8} more in the behavior's row)" if len(fx) > 8 else "") if fx else "none"))
        if comp_ids:
            out.append(f"- compared fixtures by text class: " + ", ".join(f"{k} {classes[k]}" for k in of.CLASSES if classes[k]))
            out.append(f"- ops they run: " + ", ".join(sorted(ops)))
        out.append(f"- ported cases: " + ("; ".join(ported) if ported else "none"))
        out.append(f"- written tests: " + ("; ".join(wr) if wr else "none"))
        if accepted: out.append(f"- hand-off: " + "; ".join(accepted))
        out.append("")
        if not comp_ids and not ported and not wr: unchecked.append(b["id"])
    tag = chunk + ("-" + "-".join(sorted(groups)) if groups else "") + ("-m-" + re.sub(r"[^\w-]+", "_", "-".join(sorted(members))) if members else "") + ("-sampled" if sampled is not None else "")
    if len(tag) > 120:  # a file name is limited to 255 bytes: a long selection keeps its start and a digest of the whole
        tag = tag[:100] + "-" + hashlib.sha1(tag.encode()).hexdigest()[:10]
    path = os.path.join(out_dir(crate), f"hazards-{tag}.md")
    with open(path, "w", encoding="utf8") as fh: fh.write("\n".join(out))
    c.say(f"chunk {chunk}: {len(ids)} hazards on {sum(1 for l in out if l.startswith('## '))} behaviors; by item group: "
          + ", ".join(f"{g} {n}" for g, n in sorted(per_group.items())))
    c.say(f"behaviors with a hazard and no compared fixture, ported case or written test: {len(unchecked)}")
    for u in unchecked: c.say(f"        {u}")
    if verdicts:
        got = {json.loads(l)["id"] for l in open(verdicts) if l.strip() and json.loads(l).get("kind") == "hazard"}
        missing = [i for i in ids if i not in got]
        c.need(not missing, f"`hazard` lines of {os.path.relpath(verdicts, REPO)} for the hazards listed: {len(ids) - len(missing)} of {len(ids)}", missing)
        stray = sorted(i for i in got if i.startswith(tuple(f"{x.rsplit(':h', 1)[0]}:h" for x in ids)) and i not in ids)
        c.need(not stray, "no `hazard` line names a hazard the list does not hold", stray)
        lines = [json.loads(l) for l in open(verdicts, encoding="utf8").read().split("\n") if l.strip()]
        mine = [x for x in lines if x.get("kind") == "hazard" and x["id"] in set(ids)]
        bad = [f"{x['id']}: {x['verdict']}" for x in mine if x["verdict"] not in HAZARD_VERDICTS]
        c.need(not bad, f"every `hazard` line has a verdict of Q137 ({', '.join(HAZARD_VERDICTS)})", bad)
        ex = [x["id"] for x in mine if x["verdict"] == "EXCLUDED" and not cites_decision(crate, x["evidence"])]
        c.need(not ex, "every EXCLUDED `hazard` line cites a decision (a D id, a row of raw/decisions.jsonl, or design.md)", ex)
        un = [x["id"] for x in mine if x["verdict"] == "UNOBSERVABLE" and not cites_cm6(x["evidence"])]
        c.need(not un, "every UNOBSERVABLE `hazard` line cites a line of cm6 (mirrors/cm6/... or <file>.ts:<line>)", un)
    c.say(f"written: {os.path.relpath(path, REPO)}")


HAZARD_VERDICTS = ("EXERCISED", "EXCLUDED", "UNOBSERVABLE", "FINDING")


def cites_decision(crate, text):
    """Q137: the evidence names a D id of .claude/rules/decisions.md, an existing row id of raw/decisions.jsonl, or design.md."""
    if not hasattr(cites_decision, "ids"):
        d = set(re.findall(r"^\| (D\d+) \|", ic.read(os.path.join(REPO, ".claude", "rules", "decisions.md")), re.M))
        rows = {json.loads(l)["id"] for l in ic.read(os.path.join(REPO, "docs", "parity", crate, "raw", "decisions.jsonl")).split("\n") if l.strip()}
        cites_decision.ids = (d, rows)
    d, rows = cites_decision.ids
    return ("design.md" in text or any(m in d for m in re.findall(r"\bD\d+\b", text))
            or any(m in rows for m in re.findall(r"\b[\w-]+\.cm6\.\d+\.d\d+\b", text)))


def cites_cm6(text):
    return "mirrors/cm6/" in text or re.search(r"\b[\w.-]+\.ts:\d+", text) is not None


def baseline_times(log):
    """test name -> seconds its test binary took in the unmutated run (the `finished in` of its `test result` line)."""
    out, cur = {}, []
    for l in ic.read(log).split("\n"):
        m = re.match(r"^test (\S+) \.\.\. ", l)
        if m: cur.append(m.group(1)); continue
        m = re.match(r"^test result: .*finished in ([\d.]+)s", l)
        if m:
            for t in cur: out[t] = max(out.get(t, 0.0), float(m.group(1)))
            cur = []
    return out


def hang_of(log, times):
    """M26: the tests the log shows running over 60 s whose binary finished in under a second unmutated."""
    running = re.findall(r"^test (\S+) has been running for over 60 seconds", ic.read(log), re.M)
    return [t for t in running if t in times and times[t] < 1.0], running


def mutants_missed(c, crate, args):
    """The survivors of one or more cargo-mutants runs, by unit (step 3's verifiers read their unit's part), and the
    timeouts sorted by M26 from the logs of the runs given with --rerun (in order, the last outcome counting; a timeout
    in the second or a later rerun, the one at ten times the limit, counts as a hang). A timeout whose log, in any
    run, shows a test running over 60 s whose binary took under 1 s unmutated is a hang from that run (M86: at the
    delta's step 4, 63 of the first pass's 78 timeouts showed it, and their 600 s rerun bought nothing). With
    --timeouts <path>, writes the mutants left `timeout`, one exact name each, as a cargo mutants config: the next
    rerun's list, never one taken from cargo mutants' timeout.txt."""
    tpath = None
    if "--timeouts" in args: j = args.index("--timeouts"); tpath = args[j + 1]; args = args[:j] + args[j + 2:]
    if not [a for i, a in enumerate(args) if a != "--rerun" and (i == 0 or args[i - 1] != "--rerun")]:
        c.need(False, "give the --output directories of the cargo mutants runs"); return
    us = ic.units(crate)
    unit_of = lambda f: next((f"{u['id']} {n}" for n, u in us.items() if os.path.basename(f)[:-3] in u["modules"]), "crate-wide")
    src = ic.crate_dir(crate, "src")
    kinds, reasons, final = survivors(c, args)
    if tpath:
        left = {r for r in kinds["timeout"]}
        names = sorted(n for n in final if (lambda m: m and (m.group(1), int(m.group(2)), int(m.group(3)), m.group(4)) in left)(
            re.match(r"^crates/[\w-]+/src/(\S+?):(\d+):(\d+): (.*)$", n)))
        with open(tpath, "w", encoding="utf8") as fh:
            fh.write("# written by tools/conf_check.py mutants-missed --timeouts: the timeouts not sorted as hangs (M26, M86)\nexamine_re = [\n")
            for n in names: fh.write("  " + json.dumps("^" + re.escape(n) + "$") + ",\n")
            fh.write("]\n")
        c.say(f"timeouts left to run again: {len(names)}, written to {tpath}")
    out = [f"# Mutants no check killed, {crate} (tools/conf_check.py mutants-missed)", "",
           "Each `missed` mutant goes to its unit's verifier: a behavior no check forbids (a finding, with the input that shows the",
           "difference) or a mutant equivalent to the code (with the reason).",
           "A timeout is sorted by `docs/workflow/conformance.md` §2 (M26): run again at about thirty times the unmutated test run, it is `hang` (caught by a hang, counted apart) when its",
           "log shows a test still running after a minute whose test binary finished in under a second unmutated; a `timeout` left",
           "here is run once more at ten times that limit (the second --rerun), and one that times out there too is `hang`.", ""]
    for k, rows in kinds.items():
        out += [f"## {k} ({len(rows)})", ""]
        by = collections.defaultdict(list)
        for r in rows: by[(unit_of(r[0]), r[0])].append(r)
        for (u, f) in sorted(by):
            lines = ic.read(os.path.join(src, f)).split("\n")
            out.append(f"### {u}: `crates/{crate}/src/{f}` ({len(by[(u, f)])})")
            for r in sorted(by[(u, f)], key=lambda r: (r[1], r[2], r[3])):
                out.append(f"- `src/{f}:{r[1]}:{r[2]}` {r[3]}  \n  `{lines[r[1] - 1].strip()}`" + (f"  \n  {reasons[r]}" if r in reasons else ""))
            out.append("")
        c.say(f"{k}: {len(rows)} by unit: " + ", ".join(f"{u} {n}" for u, n in sorted(collections.Counter(unit_of(r[0]) for r in rows).items())))
    path = os.path.join(out_dir(crate), "mutants-missed.md")
    with open(path, "w", encoding="utf8") as fh: fh.write("\n".join(out))
    c.say(f"written: {os.path.relpath(path, REPO)}")


def at_rev(a):
    """(path, rev) of `<path>@<rev>`, an output of the crate's code at commit <rev>; (path, None) for one of the
    working tree's code."""
    p, _, rev = a.rpartition("@")
    return (p, rev) if p and re.fullmatch(r"[0-9a-f]{7,40}", rev) else (a, None)


def carry_names(o, rev):
    """Rewrites in place each mutant name of a cargo-mutants outcomes.json run at commit <rev> to the line its code has
    now (line_now, M44: a doc comment added above it moves it; a change of the line itself sends it out of the run),
    and drops the outcomes whose line changed since. Returns (names carried, names dropped)."""
    if not rev: return 0, []
    keep, gone, n = [], [], 0
    for x in o["outcomes"]:
        m = x["scenario"].get("Mutant") if isinstance(x["scenario"], dict) else None
        mm = m and re.match(r"^crates/([\w-]+)/src/(\S+?):(\d+):(\d+): (.*)$", m["name"])
        if not mm: keep.append(x); continue
        now = line_now(mm.group(1), rev, mm.group(2), int(mm.group(3)))
        if now is None: gone.append(m["name"]); continue
        m["name"] = f"crates/{mm.group(1)}/src/{mm.group(2)}:{now}:{mm.group(4)}: {mm.group(5)}"; keep.append(x); n += 1
    o["outcomes"] = keep
    return n, gone


def survivors(c, args):
    """The outcomes of cargo-mutants runs given as `<dir> ... [--rerun <dir>] ...`: (kinds, reasons, final), kinds the
    `missed`, `hang` and `timeout` mutants as (file, line, column, description), final every mutant name run with its
    last (summary, log, baseline times)."""
    reruns = [args[i + 1] for i, a in enumerate(args) if a == "--rerun"]
    firsts = [a for i, a in enumerate(args) if a != "--rerun" and (i == 0 or args[i - 1] != "--rerun")]
    revs = dict(at_rev(a) for a in firsts + reruns)  # <dir>@<rev>: a run of the crate's code at <rev>
    reruns = [at_rev(a)[0] for a in reruns]; firsts = [at_rev(a)[0] for a in firsts]
    final = {}  # name -> (summary, log, baseline times)
    for d in firsts + reruns:
        o = json.load(open(os.path.join(d, "mutants.out", "outcomes.json")))
        carried, gone = carry_names(o, revs[d])
        if revs[d]: c.say(f"{os.path.relpath(d, REPO)}: run at {revs[d]}, {carried} mutant names carried to the current source, {len(gone)} on a line changed since, left out")
        c.say(f"{os.path.relpath(d, REPO)}{' (rerun)' if d in reruns else ''}: {o['total_mutants']} mutants, caught {o['caught']}, missed {o['missed']}, "
              f"timeout {o['timeout']}, unviable {o['unviable']}; {o['start_time']} to {o['end_time']}")
        times = baseline_times(os.path.join(d, "mutants.out", "log", "baseline.log"))
        c.need(bool(times), f"{os.path.relpath(d, REPO)}: the baseline log gives each test's binary time ({len(times)} tests)")
        for x in o["outcomes"]:
            m = x["scenario"].get("Mutant") if isinstance(x["scenario"], dict) else None
            if not m: continue
            prev = final.get(m["name"])
            if d in firsts and prev and prev[0] != x["summary"]:
                c.need(False, f"one outcome per mutant across the first passes: {m['name']}: {prev[0]}, {x['summary']}")
            if d in reruns and m["name"] not in final:
                c.need(False, f"a rerun mutant was a timeout of a first pass: {m['name']}"); continue
            final[m["name"]] = (x["summary"], os.path.join(d, "mutants.out", x["log_path"]), times)
    kinds = {"missed": [], "hang": [], "timeout": []}
    reasons = {}
    for name, (summary, log, times) in final.items():
        m = re.match(r"^crates/[\w-]+/src/(\S+?):(\d+):(\d+): (.*)$", name)
        if not m: c.need(False, f"a mutant name read: {name}"); continue
        r = (m.group(1), int(m.group(2)), int(m.group(3)), m.group(4))
        if summary == "MissedMutant": kinds["missed"].append(r)
        elif summary == "Timeout":
            fast, running = hang_of(log, times)
            last = log.startswith(tuple(os.path.join(d, "") for d in reruns))
            longer = log.startswith(tuple(os.path.join(d, "") for d in reruns[1:]))
            if fast: kinds["hang"].append(r); reasons[r] = f"running over 60 s: {', '.join(fast)} (binary under 1 s unmutated)" + ("" if last else ", at the first pass (M86)")
            elif longer:
                kinds["hang"].append(r)
                reasons[r] = f"a timeout again at the longer limit, counted as a hang (M26); running over 60 s: {', '.join(running) or 'none named'}"
            else:
                kinds["timeout"].append(r)
                reasons[r] = ("not yet run again at the longer limit" if not last else
                              f"running over 60 s: {', '.join(running) or 'none named'}; no test of a binary under 1 s: run again at 3,000 s")
    return kinds, reasons, final


# plan step 5 (g), "The runs of (g)" (Q182): the run of each line by its kind (T tests and hazards, C code, P panic
# sites, R the replayer), then by its unit (T) or the module of its code line (C, P); a T or C line with no module
# goes by its unit's file
ROUND_T = {"text": "T1", "change": "T1", "rangeset": "T2", "facet": "T3", "state": "T4"}
ROUND_C = {"text": "C1", "char": "C1", "column": "C1", "charcategory": "C1", "change": "C2", "selection": "C2",
           "rangeset": "C3", "facet": "C4", "config": "C4", "state": "C4", "transaction": "C4", "extension": "C4"}
ROUND_P = {"text": "P1", "char": "P1", "column": "P1", "charcategory": "P1", "change": "P2", "selection": "P2",
           "rangeset": "C3", "facet": "P3", "config": "P3", "state": "P4", "transaction": "P4", "extension": "P4"}
# src/__test.rs (D15) is the proof's access to internals and identities: what survives there is a comparison of the
# replayer or a test that never meets its other answer, which R judges, its lines in R's file (Q226)
ROUND_C["__test"] = "R"
ROUND_C_UNIT = {"text": "C1", "change": "C2", "rangeset": "C3", "facet": "C4", "state": "C4"}
# the figures of plan step 5 (g) (M30): fixed a run, then per row of each part
ROUND_FIXED = 50000
ROUND_FACTOR = {"C": 1.27,  # the per-line part of a C run, by C3 and C4 (plan step 5 (g) "After the pilot", M47)
                "T": 1.72}  # of a T run: (g)'s four pooled gave 1.09 (M54); item 4's T1 and T3 came in at 1.57 of that per-line part (235,793 against 149,766 above 50,000 fixed each; T2 stopped above it), so 1.09 x 1.57 (M55)
# a loop after the first (round --as <name>): its runs came in at a median of 1.34 of the figures above (11 runs of
# ferrum-state's (g') item 4 to (g''') against 1.08 for (g)'s 12 first-loop runs; end-of-stage refit, M62, E122)
ROUND_LATER_LOOP = 1.34
ROUND_R_PER_BYTE = 1.55  # R's reading per byte of the replayer's diff since <base>: (g)'s R, 151,650 above its fixed part for 98 KB (M54)
# site: 5,800 from (g)'s P runs (1.03 pooled), times item 4's P1 and P3 pooled (321,022 against 282,800: 1.13, M55)
ROUND_FIGURE = {"test": 3500, "hazard": 4300, "behavior": 4300, "mutant": 4000, "site": 6550, "branch": 2300,
                "line": 2300, "sentinel": 2300, "shared": 2300, "link": 2300, "text": 2300, "unreached": 2300,
                "test-evidence": 2300,  # a finding line on a test changed only in `// covers:` or not at all (M54; a guess until measured, E114)
                "panic": 2300}  # a panic line of `panic:open` or `panic:moved`, read beside the sites of its run (M54)


def tree_at(crate, rev):
    """A copy of crates/<crate>/ at <rev> under .scratch, for reading its sources with ic.ROOT pointed at it."""
    d = os.path.join(out_dir(crate), "round", f"tree-{rev}")
    if not os.path.isdir(os.path.join(d, "crates", crate)):
        os.makedirs(d, exist_ok=True)
        a = subprocess.run(["git", "-C", REPO, "archive", rev, f"crates/{crate}"], capture_output=True, check=True)
        subprocess.run(["tar", "-x", "-C", d], input=a.stdout, check=True)
    return d


def keyed_fns(texts, fns):
    """{(file, qualified name, k): fn}: the qualified name `Type::name` inside an impl, k the order among fns of that key."""
    spans = {f: impl_types(t) for f, t in texts.items()}
    out, seen = {}, collections.Counter()
    for fn in fns:
        inside = [sp for sp in spans.get(fn["file"], []) if sp[0] <= fn["line"] <= sp[1]]
        q = f"{inside[-1][2]}::{fn['name']}" if inside else fn["name"]
        k = (fn["file"], q); out[(*k, seen[k])] = fn; seen[k] += 1
    return out


def fn_bodies(texts, fns):
    """{key: source text of the fn, doc comment excluded} for keyed_fns' keys."""
    return {k: "\n".join(texts[fn["file"]].split("\n")[fn["line"] - 1:fn["end"]]) for k, fn in keyed_fns(texts, fns).items()}


def test_fns(root_tests):
    """{(file under tests/, fn name): body text} for every fn of the test sources under <root_tests>."""
    out = {}
    for b, _, fs in os.walk(root_tests):
        for f in fs:
            if not f.endswith(".rs"): continue
            text = ic.read(os.path.join(b, f)); rel = os.path.relpath(os.path.join(b, f), root_tests)
            for fn in fns_with_spans(text):
                out[(rel, fn["name"])] = "\n".join(text.split("\n")[fn["line"] - 1:fn["end"]])
    return out


def is_test_fn(path, name):
    """Whether the fn <name> of a test source carries #[test] among the attributes and comments right before it."""
    ls = ic.read(path).split("\n")
    i = next((j for j, l in enumerate(ls) if re.match(rf"\s*(pub )?fn {re.escape(name)}\b", l)), None)
    j = (i or 0) - 1
    while i is not None and j >= 0 and (ls[j].strip().startswith("//") or ls[j].strip().startswith("#[")):
        if ls[j].strip().startswith("#[test]"): return True
        j -= 1
    return False


def src_commit(crate):
    return subprocess.run(["git", "-C", REPO, "log", "-1", "--format=%h", "--", f"crates/{crate}/src"], capture_output=True, text=True).stdout.strip()


# REMOVED (Q227): the line of a test an adopted row removed, kept at its number (`removed_test_lines`)
ROUND_VERDICTS = {"test": {"EQUIVALENT", "CHANGED", "WEAKER", "DIFFERENT", "MISSING", "REMOVED"},
                  "hazard": {"EXERCISED", "EXCLUDED", "UNOBSERVABLE", "FINDING"},
                  "behavior": {"CONFORMANT", "DECIDED DEVIATION", "FINDING"},
                  # CLOSED (M48): a finding a check of the round now closes, the check named in its evidence
                  "mutant": {"FINDING", "EQUIVALENT MUTANT", "CLOSED"}, "branch": {"FINDING", "UNREACHABLE", "CLOSED"},
                  # REMOVED on a panic (Q231): the panic an adopted row removed with its site; the line keeps its
                  # id and the `at` that names the site, and its evidence names the row (`round_status`)
                  "line": {"FINDING", "UNREACHABLE", "CLOSED"}, "panic": {"FINDING", "UNREACHABLE", "PRECONDITION", "REMOVED"},
                  "shared": {"FINDING", "SAFE"}, "sentinel": {"FINDING", "SAFE"}}


def round_check(c, crate, args):
    """`round-check <run>`: a run of plan step 5 (g) wrote a line for every row `round` gave it (cards/verifier.md
    "Step 5 (g)"): each line it wrote or replaced carries `"round": <run>`; a row with `ref` has the line there
    replaced; a `new:` row and a test (not a helper) has a line of its kind and id; a `site` row has a `panic` line
    of the site's id whose evidence names each fn of `texts`, each linker of `links` and each gate of `unreached`; a
    run with R's rows has a line `replayer:round:<commit>` for each commit since the base that changed tests/replay/. Every line of the
    run has the five keys, a verdict of its kind (or UNVERIFIED), and `at` the round's commit on a `src/` id."""
    if len(args) != 1: c.need(False, "round-check <run>"); return
    st = round_status(crate, args[0])
    c.need(not st["bad"], f"every line of {st['run']} has the five keys, a verdict of its kind and, on a src/ id, `at` {st['meta']['at']}: {len(st['bad'])} have not", st["bad"])
    c.need(not st["missing"], f"every row of {st['run']} has its line: {len(st['missing'])} have not", st["missing"])
    c.need(not st["unnamed"], f"every site line names its changed texts, linkers and gates in its evidence: {len(st['unnamed'])} do not", st["unnamed"])
    # M92: the run's own check holds what `tests` refuses of the run's lines, so that a worker meets it before it returns
    rt, refs = removed_test_lines(crate), {r for r, _ in st["mine"]}
    own = [e for k in ("stale", "cited", "bad_removed") for e in rt[k] if e.split(" ")[0] in refs]
    c.need(not own, f"no line of {st['run']} is one `tests` refuses (a test line whose test is gone and not REMOVED, a line naming a removed test, a REMOVED line it rejects; Q227, M92): {len(own)} are", own)
    cnt = collections.Counter(f"{x['kind']} {x['verdict']}" for _, x in st["mine"])
    c.say(f"{st['run']}: {len(st['rows'])} rows, {len(st['mine'])} lines; " + ", ".join(f"{k} {v}" for k, v in sorted(cnt.items())))


def round_line_bad(x, run, meta):
    """Why a line of run `run` of plan step 5 (g) is malformed, or None (round-check's test of one line)."""
    if not {"id", "kind", "verdict", "evidence", "repro"} <= set(x): return "lacks one of id, kind, verdict, evidence, repro"
    if x["verdict"] not in ROUND_VERDICTS.get(x["kind"], set()) | {"UNVERIFIED"}: return f"verdict {x['verdict']!r} is none of kind {x['kind']!r}"
    removed = x["kind"] == "panic" and x["verdict"] == "REMOVED"
    if x["id"].startswith("src/") and x.get("at") != meta["at"] and not removed: return f"a src/ id without `at` {meta['at']}"
    if removed and not x.get("at"): return "a REMOVED panic line without the `at` at which its id names the removed site"
    if x.get("round") != run: return f"`round` is {x.get('round')!r}, not {run!r}"
    return None


def round_meta_rows(d, run):
    """The meta.json and rows of a run of `round`: `round/<run>.jsonl` and `round/meta.json`, or, for a run of a named
    round (`<name>/<run>`, written by `round --as <name>`, M54), `round/<name>/<run>.jsonl` and `round/<name>/meta.json`."""
    meta = json.load(open(os.path.join(d, os.path.dirname(run), "meta.json")))
    return meta, ic.rows(os.path.join(d, f"{run}.jsonl"))


def round_status(crate, run):
    """The lines a run of plan step 5 (g) wrote and the rows still without theirs (round-check, line)."""
    d = os.path.join(out_dir(crate), "round")
    meta, rows = round_meta_rows(d, run)
    at_ref, mine = {}, []
    for f in sorted(os.listdir(ic.spec(crate, "raw"))):
        if not re.match(r"conformance-\w+\.jsonl$", f): continue
        for n, l in enumerate(ic.read(ic.spec(crate, "raw", f)).split("\n"), 1):
            if not l.strip(): continue
            x = json.loads(l); at_ref[f"{f}:{n}"] = x
            if x.get("round") == run: mine.append((f"{f}:{n}", x))
    bad = [f"{r}: {x.get('kind')} {x.get('verdict')}" for r, x in mine if round_line_bad(x, run, meta)]
    adopted = {r["id"] for r in ic.rows(ic.spec(crate, "raw", "improvements.jsonl")) if r.get("status") == "adopted"}
    bad += [f"{r}: a REMOVED panic line names no adopted row of raw/improvements.jsonl" for r, x in mine
            if x.get("kind") == "panic" and x.get("verdict") == "REMOVED"
            and not set(re.findall(r"\b[\w-]+\.imp\.\d+\b", x.get("evidence") or "")) & adopted]
    by_id = collections.defaultdict(list)
    for r, x in mine: by_id[(x["kind"], x["id"])].append(r)
    missing, unnamed = [], []
    for row in rows:
        p = row["part"]
        if "ref" in row:
            if at_ref.get(row["ref"], {}).get("round") != run: missing.append(f"{p} {row['ref']} {row['id']}")
        elif p.startswith("new:") or (p.startswith("test:") and not row.get("helper")):
            if not by_id.get((row["kind"], row["id"])): missing.append(f"{p} {row['id']}")
        elif p == "site":
            hits = by_id.get(("panic", row["id"]))
            if not hits: missing.append(f"site {row['id']}"); continue
            ev = " ".join(at_ref[h]["evidence"] for h in hits)
            names = [t.split(" ", 1)[1] for t in row["texts"]] + [k["function"].split(" ", 1)[1] for k in row["links"]] + [u["gate"] for u in row["unreached"]]
            unnamed += [f"{row['id']}: {n}" for n in names if n.split("#")[0] not in ev]
    if any(r["part"].startswith("replayer:") or r["part"] == "proof" for r in rows):
        commits = subprocess.run(["git", "-C", REPO, "log", "--format=%h", f"{meta['base']}..HEAD", "--", f"crates/{crate}/tests/replay"],
                                 capture_output=True, text=True).stdout.split()
        missing += [f"replayer:round:{h}" for h in commits if not by_id.get(("behavior", f"replayer:round:{h}"))]
    return {"run": run, "meta": meta, "rows": rows, "mine": mine, "bad": bad, "missing": missing, "unnamed": unnamed}


# the conformance file of a module, for a line `line` appends (plan step 5 (g): each line to its unit's file)
ROUND_UNIT = {"text": "text", "char": "text", "column": "text", "charcategory": "text", "change": "change", "selection": "change",
              "rangeset": "rangeset", "facet": "facet", "config": "facet", "state": "state", "transaction": "state", "extension": "state",
              "__test": "state"}


def declaring_targets(crate, rel):
    """The test targets (files directly under tests/) that declare the helper module of `rel`, a path under tests/
    in a directory other than replay/ (`mod <dir>;`): its tests and helpers are read with theirs (Q226)."""
    top = rel.split("/")[0]
    if "/" not in rel or top == "replay": return []
    tdir = ic.crate_dir(crate, "tests")
    return sorted(f for f in os.listdir(tdir) if f.endswith(".rs")
                  and re.search(rf"^\s*(?:pub\s+)?mod\s+{re.escape(top)}\s*;", ic.read(os.path.join(tdir, f)), re.M))


def fixture_citation_bad(crate, ev, fx_ids):
    """Why a line's citations of fixtures are wrong, or None (M91): each names its chunk (`state:F0134`; fixture ids
    repeat across chunks, 1,320 of 3,017 at ferrum-state's delta) and is a fixture of that chunk. A scenario-qualified id
    (`rangeset:S57.F5063`) and the second id of a range (`F0025-F0030`) are left as written. `fx_ids` caches the ids."""
    bare = sorted({m.group(1) for m in re.finditer(r"(?<![\w:.-])(F\d{4,5})\b", ev)})
    if bare: return f"cites fixtures without their chunk ({', '.join(bare[:6])}): write <chunk>:F<n>, as `state:F0134` (M91)"
    unknown = []
    for ch, i in sorted(set(re.findall(r"\b(\w+):(F\d{4,5})\b", ev))):
        if ch not in fx_ids:
            path = ic.spec(crate, "fixtures", f"{ch}.jsonl")
            fx_ids[ch] = {r["id"] for r in ic.rows(path)} if os.path.exists(path) else set()
        if i not in fx_ids[ch]: unknown.append(f"{ch}:{i}")
    return f"cites fixtures its chunk does not hold ({', '.join(unknown[:6])}) (M91)" if unknown else None


def round_line(c, crate, args):
    """`line <run>` (M49): writes the lines on stdin (JSON, one a line) of a run of plan step 5 (g), each the moment
    its row is judged. A line with `ref` (`conformance-<unit>.jsonl:<n>`, one of the run's rows' refs) replaces the
    line there (a `site` row's standing line is at its `line.ref`); any other replaces the run's own line of its kind and id if the file holds one, else is appended to
    its unit's file (`file` if the line names it, else by the module of a `src/` id or the test file of a test id),
    and must be a row's line: a `new:` row's, a test row's, a `site` row's `panic` line, or, in a run with R's rows, `replayer:round:<c>`.
    `round` is set to <run> where absent. Each line is checked as round-check checks it before anything is written;
    the files are read and written under one lock (`round/.line.lock`), so runs writing at once lose nothing. Prints
    how many of the run's rows have their line."""
    import fcntl
    if len(args) != 1: c.need(False, "line <run>, the lines on stdin"); return
    run = args[0]; d = os.path.join(out_dir(crate), "round")
    meta, rows = round_meta_rows(d, run)
    reads_replayer = any(r["part"].startswith("replayer:") or r["part"] == "proof" for r in rows)
    refs = {r["ref"] for r in rows if r.get("ref")} | {r["line"]["ref"] for r in rows if isinstance(r.get("line"), dict) and r["line"].get("ref")}
    keyed = {(("panic" if r["part"] == "site" else r["kind"]), r["id"]) for r in rows if not r.get("ref")
             and (r["part"] == "site" or r["part"].startswith("new:") or (r["part"].startswith("test:") and not r.get("helper")))}
    todo, bad, tfns, adopted, gone, fx_ids = [], [], None, set(), None, {}
    for n, t in enumerate(sys.stdin.read().split("\n"), 1):
        if not t.strip(): continue
        try: x = json.loads(t)
        except ValueError as e: bad.append(f"input line {n}: not JSON ({e})"); continue
        x.setdefault("round", run)
        ref, f = x.pop("ref", None), x.pop("file", None)
        why = round_line_bad(x, run, meta)
        if not why and ref is not None and ref not in refs: why = f"ref {ref} is no row's of {run}"
        if not why and x["kind"] == "test" and x["verdict"] == "REMOVED":
            if tfns is None:
                tfns = {tf: {fn["name"] for fn in ic.functions(t)} for tf, t in ic.test_sources(crate).items()}
                adopted = {r["id"] for r in ic.rows(ic.spec(crate, "raw", "improvements.jsonl")) if r.get("status") == "adopted"}
            path, _, name = x["id"].partition("::")
            why = removed_line_bad(x, name in tfns.get(os.path.relpath(os.path.join(REPO, path), ic.crate_dir(crate, "tests")), set()),
                                   {n for t in tfns.values() for n in t}, adopted)
        if not why and x["kind"] == "panic" and x["verdict"] == "REMOVED":  # Q231
            if not adopted: adopted = {r["id"] for r in ic.rows(ic.spec(crate, "raw", "improvements.jsonl")) if r.get("status") == "adopted"}
            if not set(re.findall(r"\b[\w-]+\.imp\.\d+\b", x.get("evidence") or "")) & adopted: why = "a REMOVED panic line names no adopted row of raw/improvements.jsonl"
        if not why and x["verdict"] != "REMOVED" and not re.search(r":round:[0-9a-f]{7,40}$", x["id"]):  # M92: what `tests` refuses
            if gone is None: gone = removed_test_names(crate)[1]
            names = sorted(set(re.findall(r"\b[a-z]\w*_\w+\b", x.get("evidence") or "")) & gone)
            if names: why = f"its evidence names tests the crate no longer defines ({', '.join(names)}): name a removed test by its row and commit, and cite the tests that hold its behavior now (Q227)"
        if not why: why = fixture_citation_bad(crate, x.get("evidence") or "", fx_ids)  # M91
        if not why and ref is None and (x["kind"], x["id"]) not in keyed and not (reads_replayer and x["id"].startswith("replayer:round:")):
            why = f"no row of {run} without a ref is ({x['kind']}, {x['id'][:80]}): give the ref of the row it judges"
        if not why and ref is None and not f:
            h = re.match(r"crates/[\w-]+/tests/(\w+/\S+\.rs)::", x["id"])
            owners = declaring_targets(crate, h.group(1)) if h else []
            tid = f"crates/{crate}/tests/{owners[0]}::" if len(owners) == 1 else x["id"]
            m = re.match(r"src/(\w+)\.rs:", x["id"]) or re.match(r"crates/[\w-]+/tests/(?:cm6|written)_(\w+)\.rs::", tid)
            f = f"conformance-{ROUND_UNIT.get(m.group(1), m.group(1))}.jsonl" if m else None
            if not f: why = "no unit file from its id: name it with `file`"
        if why: bad.append(f"input line {n} ({x.get('kind')} {str(x.get('id'))[:80]}): {why}"); continue
        todo.append((ref.rsplit(":", 1)[0] if ref else f, int(ref.rsplit(":", 1)[1]) if ref else None, x))
    c.need(not bad, f"every input line is a well-formed line of one of {run}'s rows: {len(bad)} are not", bad)
    if bad: return
    with open(os.path.join(d, ".line.lock"), "w") as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        files = {}
        for f, n, x in todo:
            if f not in files:
                path = ic.spec(crate, "raw", f)
                if not os.path.exists(path): c.need(False, f"raw/{f} exists"); return
                files[f] = ic.read(path).split("\n")
            L = files[f]
            if L and L[-1] == "": L.pop()
            if n is None:
                own = [i for i, t in enumerate(L) if t.strip() and (lambda y: (y.get("kind"), y.get("id"), y.get("round")) == (x["kind"], x["id"], run))(json.loads(t))]
                if own: L[own[0]] = json.dumps(x, ensure_ascii=False); where = f"{f}:{own[0] + 1} (its own line again)"
                else: L.append(json.dumps(x, ensure_ascii=False)); where = f"{f}:{len(L)} (appended)"
            else:
                if not 1 <= n <= len(L): c.need(False, f"{f}:{n} is a line of the file"); return
                L[n - 1] = json.dumps(x, ensure_ascii=False); where = f"{f}:{n}"
            c.say(f"wrote {x['kind']} {x['id'][:80]} {x['verdict']} at {where}")
        for f, L in files.items():
            tmp = ic.spec(crate, "raw", f"{f}.{os.getpid()}.tmp")
            with open(tmp, "w", encoding="utf8") as fh: fh.write("\n".join(L) + "\n")
            os.replace(tmp, ic.spec(crate, "raw", f))
        st = round_status(crate, run)
    c.say(f"{run}: {len(st['rows']) - len(st['missing'])} of {len(st['rows'])} rows have their line" + (f"; still without: {len(st['missing'])}" if st["missing"] else ""))


def round_lines(c, crate, args):
    """Plan step 5 (g)'s input, listed from data: `round <base> --coverage <coverage.txt> [--also <id>,...] <mutation
    dir> ... [--rerun <dir>] ...` (the dirs as `mutants-missed` takes them), by the runs of "The runs of (g)" (Q182):
    T (G2, G3, G7: lines of kind test, hazard, behavior; every test fn of a unit's test file added or changed since
    <base>), C (lines of kind mutant, branch, line, sentinel, shared; each survivor and missed outcome or uncovered line
    of (f) that no line judges at its current position), P (every site of the last `panics --reach`, read once: its
    standing line or none, the panic lines whose code line moved, each fn whose `# Panics` text changed since <base>
    and that the tool marks `stated` for the site, each pair marked `stated` only through a link to such a text, the
    site's lines of conformance/panics-unreached.txt), R (the proof's lines, the replayer's test fns changed since
    <base>, as R's index). A T or C line is listed when it is a finding or UNVERIFIED and not `closed` (the (f) run no
    longer lists it: a mutant run and caught or a hang there, a branch outcome or a line the coverage no longer lists,
    each at its `at` line unchanged); `moved` when its code line changed since its `at`, else `again`. `--also` adds
    the lines of the ids given, whatever their verdict. Writes .scratch/conformance/<crate>/round/<run>.jsonl and
    prints each run's rows and its estimate by the figures of (g). Fails on a changed test of no unit, an id of
    `--also` it cannot place, or a site of no module."""
    if not args or args[0].startswith("--"): c.need(False, "give the base commit of the round"); return
    base, rest = args[0], args[1:]
    if "--coverage" not in rest: c.need(False, "give --coverage <the coverage.txt of the round>"); return
    i = rest.index("--coverage"); cov_path, cov_rev = at_rev(rest[i + 1]); mut_args = rest[:i] + rest[i + 2:]
    also, write = set(), set()
    if "--also" in mut_args:
        i = mut_args.index("--also"); also = set(mut_args[i + 1].split(",")); mut_args = mut_args[:i] + mut_args[i + 2:]
    if "--write" in mut_args:
        i = mut_args.index("--write"); write = set(mut_args[i + 1].split(",")); mut_args = mut_args[:i] + mut_args[i + 2:]
    round_name, joins = None, []
    if "--as" in mut_args:
        i = mut_args.index("--as"); round_name = mut_args[i + 1] if i + 1 < len(mut_args) else ""; mut_args = mut_args[:i] + mut_args[i + 2:]
        c.need(re.fullmatch(r"[a-z][\w-]*", round_name) is not None, f"--as names the round in one word: {round_name!r} is none")
        if c.failures: return
    if "--join" in mut_args:
        i = mut_args.index("--join"); joins = [j.split("+") for j in mut_args[i + 1].split(",")]; mut_args = mut_args[:i] + mut_args[i + 2:]
    reopen = set()
    if "--reopen" in mut_args:
        i = mut_args.index("--reopen"); reopen = set(mut_args[i + 1].split(",")); mut_args = mut_args[:i] + mut_args[i + 2:]
    close = None
    if "--close" in mut_args:
        i = mut_args.index("--close"); close = mut_args[i + 1] if i + 1 < len(mut_args) else ""
        mut_args = mut_args[:i] + mut_args[i + 2:]
        ok = re.fullmatch(r"[a-z][\w-]*(/[a-z][\w-]*)*", close or "") is not None and os.path.isdir(os.path.join(ic.ROOT, "docs", "parity", crate, "conformance", close))
        c.need(ok, f"--close names the run whose outputs are in conformance/<run>/: {close!r} is none")
        if not ok: return
    t_ = item_tie(crate); lines = t_["lines"]
    unit_of_file = lambda f: f[len("conformance-"):-len(".jsonl")]
    mod_of = lambda path: os.path.basename(path.split(":")[0].split(" ")[0])[:-3]
    def run_of_line(x):
        if x["kind"] in ("test", "hazard", "behavior"): return ROUND_T.get(unit_of_file(x["file"]), "?")
        if x["id"].startswith("src/") and mod_of(x["id"]) in ROUND_C: return ROUND_C[mod_of(x["id"])]
        return ROUND_C_UNIT.get(unit_of_file(x["file"]), "?")
    out = collections.defaultdict(list); closed = collections.Counter()
    def add(run, part, **row): out[run].append({"part": part, **row})
    kinds, _, final = survivors(c, mut_args)
    run_names = {}
    for name, (summary, _, _) in final.items():
        m = re.match(r"^crates/[\w-]+/src/(\S+?):(\d+):(\d+): (.*)$", name)
        if m: run_names[(m.group(1), int(m.group(2)), int(m.group(3)), m.group(4))] = summary
    alive = {r: k for k in ("missed", "timeout") for r in kinds[k]}
    missed_out = {}
    # the coverage output must be of a passing `conf_check coverage`: one whose #[ignore]d tests did not run lists
    # as uncovered the lines only they reach (M54; step 4 of ferrum-state's delta, 2026-12-14)
    cov_fail = [l for l in ic.read(cov_path).split("\n") if l.startswith("FAIL")]
    c.need(not cov_fail, f"--coverage is the output of a coverage check that passed: {len(cov_fail)} FAIL line(s)", cov_fail)
    # --coverage <path>@<rev>: a coverage run of the crate's code at <rev>, its lines carried as the runs' names are
    cov_line = (lambda f, n: line_now(crate, cov_rev, f, n)) if cov_rev else (lambda f, n: n)
    for l in ic.read(cov_path).split("\n"):
        m = re.match(r"\s+\S+ \S+: src/(\S+?):(\d+):(\d+) (never (?:true|false)): `(.*)`$", l)
        if m: missed_out[(m.group(1), cov_line(m.group(1), int(m.group(2))), int(m.group(3)))] = m.group(4); continue
        m = re.match(r"\s+\S+ \S+: src/(\S+?):(\d+) `(.*)`$", l)
        if m: missed_out[(m.group(1), cov_line(m.group(1), int(m.group(2))), None)] = "uncovered"
    judged = set()  # current (kind, file, line, col, description) of every code line the files judge, unchanged since its at
    standing, moved_panic = {}, collections.defaultdict(list)
    for x in lines:
        if x["kind"] == "panic" and x["verdict"] == "REMOVED": continue  # Q231: no site left, judged for good
        at = record_line(crate, x)
        if x["kind"] == "panic":
            if at and at[1] is not None: standing[f"src/{at[0]}:{at[1]}"] = x
            elif at: moved_panic[mod_of(x["id"])].append(x)
        if not at or at[1] is None: continue
        m = re.match(r"src/\S+?:\d+(?::(\d+))?(?: (.*))?$", x["id"])
        col = int(m.group(1)) if m and m.group(1) else None
        judged.add((x["kind"], at[0], at[1], col, (m.group(2) or "") if m else ""))
    open_v = RECHECK_FINDINGS - {"NONCONFORMANT"}
    to_close, bad_closed = [], []
    # M53: a CLOSED mutant line stands on a run given that generates and catches its mutant; a repro stands in only
    # for a mutant cargo mutants no longer lists at the current code. A repro the line kept from its FINDING does not.
    listed = None
    for x in lines:
        if x["kind"] in ("item", "panic"): continue
        ref = f"{x['file']}:{x['line']}"
        if x["verdict"] == "CLOSED" and x["kind"] == "mutant":
            at = record_line(crate, x); m = re.match(r"src/\S+?:\d+:(\d+) (.*)$", x["id"])
            key = (at[0], at[1], int(m.group(1)), m.group(2)) if at and at[1] is not None and m else None
            # a CLOSED line whose mutant a run given generates and does not catch fails, since a run left out of the
            # dirs gives the same (checked_text_length's, caught only in release with the #[ignore]d tests); named by
            # --reopen once the dirs are known complete, it is a row of its run at its ref, judged again (Q226)
            if key in alive and ref in reopen: add(run_of_line(x), "closed:reopened", ref=ref, kind=x["kind"], id=x["id"], verdict=x["verdict"], at=x.get("at"), outcome=alive[key]); reopen.discard(ref)
            elif key in alive: bad_closed.append(f"{ref} {x['id']}: the runs given do not catch it ({alive[key]}); a run left out of the dirs, or give its ref to --reopen")
            elif key not in run_names:
                if listed is None: listed = {mm["name"] for mm in (listed_mutants(c, crate) or [])}
                if closed_mutant_name(crate, x) in listed:
                    bad_closed.append(f"{ref} {x['id']}: cargo mutants lists it and no run given generates it (mutants --closed-mutants)")
                elif not x.get("repro"): bad_closed.append(f"{ref} {x['id']}: cargo mutants no longer lists it and the line has no repro")
        if x["verdict"] == "CLOSED" and x["kind"] in ("branch", "line"):
            at = record_line(crate, x); m = re.match(r"src/\S+?:\d+(?::(\d+))?", x["id"])
            col = int(m.group(1)) if m and m.group(1) and x["kind"] == "branch" else None
            # a window no test can open (D15): closed by a probe committed under conformance/, which its repro runs
            # (plan step 5 (g′) item 4, M55); the path must be tracked by git, so the probe is evidence that runs
            probe = re.search(r"docs/parity/" + re.escape(crate) + r"/conformance/\S+", x.get("repro") or "")
            if probe and subprocess.run(["git", "-C", REPO, "ls-files", "--error-unmatch", probe.group(0)], capture_output=True).returncode == 0:
                c.say(f"{ref} {x['id']}: CLOSED by the committed probe {probe.group(0)}, which no coverage run reaches")
            elif at and at[1] is not None and (at[0], at[1], col) in missed_out:
                add(run_of_line(x), "closed:reopened", ref=ref, kind=x["kind"], id=x["id"], verdict=x["verdict"], at=x.get("at"), outcome=missed_out[(at[0], at[1], col)])
        if x["id"].startswith("replayer:"):
            if x["verdict"] in open_v: add("R", "proof", ref=ref, kind=x["kind"], id=x["id"], verdict=x["verdict"])
            continue
        if x["id"] in also:
            add(run_of_line(x), "also", ref=ref, kind=x["kind"], id=x["id"], verdict=x["verdict"], at=x.get("at")); also.discard(x["id"]); continue
        if x["verdict"] not in open_v: continue
        at = record_line(crate, x); status = "again"
        if at and at[1] is None: status = "moved"
        elif at and x["kind"] == "mutant":
            m = re.match(r"src/\S+?:\d+:(\d+) (.*)$", x["id"])
            key = (at[0], at[1], int(m.group(1)), m.group(2)) if m else None
            if key in run_names and key not in alive: status = "closed"
        elif at and x["kind"] == "branch":
            m = re.match(r"src/\S+?:\d+:(\d+)", x["id"])
            if m and (at[0], at[1], int(m.group(1))) not in missed_out: status = "closed"
        elif at and x["kind"] == "line":
            if (at[0], at[1], None) not in missed_out: status = "closed"
        if status == "closed":
            closed[run_of_line(x)] += 1
            cur = re.sub(r"^(src/\S+?:)\d+", lambda mm: mm.group(1) + str(at[1]), x["id"])
            rn = close or "f"
            ev = (f"({rn})'s mutation of the round's code catches it (`conformance/{rn}/mutation.txt`, `{rn}/mutants-missed.md` list it neither as missed nor as a timeout)" if x["kind"] == "mutant"
                  else f"({rn})'s coverage of the round's code reaches it (`conformance/{rn}/coverage.txt` lists no missed outcome of {cur})")
            to_close.append((x, {**{k: v for k, v in x.items() if k not in ("file", "line")}, "id": cur, "verdict": "CLOSED", "evidence": ev,
                                 "at": src_commit(crate), "round": rn}))
            continue
        add(run_of_line(x), "finding:" + status, ref=ref, kind=x["kind"], id=x["id"], verdict=x["verdict"], at=x.get("at"))
    # Q222, Q227: a `test` line whose test is gone, and a line whose evidence cites a removed test, are rows of their
    # T run at their refs: the first is written again as REMOVED (or under its test's new name), the second from the
    # tests that hold the behavior now; each in place, so no line moves
    rm = removed_test_lines(crate)
    have = {r.get("ref") for rs in out.values() for r in rs}
    for part, xs in (("removed-test", rm["stale_lines"]), ("cites-removed", rm["cited_lines"])):
        for x in xs:
            ref = f"{x['file']}:{x['line']}"
            if ref in have: continue
            extra = {"names": x["names"]} if "names" in x else {}
            if part == "removed-test":  # its group is that of the behaviors its line covered, which its test no longer shows
                extra["covered"] = re.findall(r"\b[a-z]+(?:\.[\w^]+)+?\.B\d+\b", x.get("evidence") or "")
            add(run_of_line(x), part, ref=ref, kind=x["kind"], id=x["id"], verdict=x["verdict"], **extra)
            have.add(ref)
    c.say(f"lines a removed test leaves (Q227), each a row of its T run at its ref: {len(rm['stale_lines'])} `test` lines, {len(rm['cited_lines'])} citing lines")
    c.need(not also, f"every id of --also names a line that is no panic line: {len(also)} do not", sorted(also))
    c.need(not bad_closed, f"every CLOSED mutant line names a mutant a run given caught, or one cargo mutants no longer lists with its repro: {len(bad_closed)} do not", bad_closed)
    c.need(not reopen, f"every ref of --reopen is a CLOSED mutant line the runs given do not catch: {len(reopen)} are not", sorted(reopen))
    reopened = [x for xs in out.values() for x in xs if x["part"] == "closed:reopened"]
    c.say(f"CLOSED lines a run given or the coverage no longer closes, each a row of its run to judge again: {len(reopened)}")
    for x in reopened: c.say(f"        {x['ref']} {x['id'][:100]} ({x['outcome']})")
    if close and not c.failures:
        import fcntl
        by_file = collections.defaultdict(list)
        for x, new in to_close: by_file[x["file"]].append((x, new))
        # under `line`'s lock, so that --close may run while verifiers write their lines (M54)
        os.makedirs(os.path.join(out_dir(crate), "round"), exist_ok=True)
        with open(os.path.join(out_dir(crate), "round", ".line.lock"), "w") as lk:
            fcntl.flock(lk, fcntl.LOCK_EX)
            for f, items in sorted(by_file.items()):
                path = os.path.join(ic.ROOT, "docs", "parity", crate, "raw", f)
                text = open(path, encoding="utf8").read().split("\n")
                for x, new in items:
                    old = json.loads(text[x["line"] - 1])
                    assert old.get("id") == x["id"] and old.get("verdict") == x["verdict"], f"{f}:{x['line']} is not the line read"
                    text[x["line"] - 1] = json.dumps({k: v for k, v in new.items() if k in old or k in ("round", "evidence", "at")}, ensure_ascii=False)
                tmp = f"{path}.{os.getpid()}.tmp"
                with open(tmp, "w", encoding="utf8") as fh: fh.write("\n".join(text))
                os.replace(tmp, path)
                c.say(f"closed: {len(items)} line(s) of raw/{f}, verdict CLOSED, round {close}")
    for r, k in sorted(alive.items()):
        if ("mutant", r[0], r[1], r[2], r[3]) not in judged:
            add(ROUND_C.get(mod_of(r[0]), "?"), "new:mutant", kind="mutant", id=f"src/{r[0]}:{r[1]}:{r[2]} {r[3]}", outcome=k)
    for (f, l, col), side in sorted(missed_out.items(), key=lambda kv: (kv[0][0], kv[0][1], kv[0][2] or 0)):
        kind = "line" if col is None else "branch"
        if (kind, f, l, col, "") not in judged:
            add(ROUND_C.get(mod_of(f), "?"), f"new:{kind}", kind=kind, id=f"src/{f}:{l}" + (f":{col}" if col else ""), outcome=side)
    # changed since <base>: tests, `# Panics` texts
    old_root = ic.ROOT
    try:
        ic.ROOT = tree_at(crate, base)
        texts0 = src_files(crate); fns0 = panic_sections(crate)
        tests0 = test_fns(ic.crate_dir(crate, "tests"))
    finally: ic.ROOT = old_root
    texts1 = src_files(crate); fns1 = panic_sections(crate)
    tests1 = test_fns(ic.crate_dir(crate, "tests"))
    us = ic.units(crate)
    def test_run(f):
        if f.startswith("replay"): return "R"
        owners = declaring_targets(crate, f)
        if owners:
            runs = {test_run(o) for o in owners}
            return runs.pop() if len(runs) == 1 else "?"
        m = re.match(r"(?:written|cm6)_(\w+)\.rs$", os.path.basename(f))
        if m and m.group(1) in ROUND_T: return ROUND_T[m.group(1)]
        if m:
            u = next((n for n, u in us.items() if f"test-{m.group(1)}" in u["tests"]), None)
            if u: return ROUND_T["facet" if u == "state" and m.group(1) == "facet" else u]
        return "?"
    for k in sorted(set(tests1)):
        if tests0.get(k) != tests1[k]:
            run = test_run(k[0])
            row = dict(kind=None if run == "R" else "test", id=f"crates/{crate}/tests/{k[0]}::{k[1]}")
            if run != "R" and not is_test_fn(os.path.join(ic.crate_dir(crate, "tests"), k[0]), k[1]): row["helper"] = True
            add(run, ("replayer:" if run == "R" else "test:") + ("added" if k not in tests0 else "changed"), **row)
    # M54: what changed in a test since <base>, its comments and attributes included: `added`, `body`, `covers` (its
    # `// covers:` lines alone) or `none`; a finding line on a test that changed in `covers` or `none` is judged from
    # its evidence and the checks the round added, without reading the test again
    shown_at = {}
    def test_region(path, fn_name, rev):
        if rev not in shown_at: shown_at[rev] = {}
        if path not in shown_at[rev]:
            r = subprocess.run(["git", "-C", REPO, "show", f"{rev}:{path}"], capture_output=True, text=True) if rev \
                else subprocess.CompletedProcess([], 0, ic.read(os.path.join(REPO, path)) if os.path.exists(os.path.join(REPO, path)) else "", "")
            shown_at[rev][path] = r.stdout.split("\n") if r.returncode == 0 else []
        ls = shown_at[rev][path]
        i = next((j for j, l in enumerate(ls) if re.match(rf"\s*(pub )?fn {re.escape(fn_name)}\b", l)), None)
        if i is None: return None
        j = i - 1
        while j >= 0 and (ls[j].strip().startswith("//") or ls[j].strip().startswith("#[")): j -= 1
        k = i
        while k < len(ls) and ls[k] != "}": k += 1
        return ls[j + 1:k + 1]
    for xs in out.values():
        for x in xs:
            if x.get("kind") != "test" or "::" not in x.get("id", ""): continue
            path, fn_name = x["id"].split("::", 1)
            a, b = test_region(path, fn_name, base), test_region(path, fn_name, None)
            plain = lambda L: [t for t in L if "// covers:" not in t]
            x["change"] = "added" if a is None else "none" if a == b else "covers" if b is not None and plain(a) == plain(b) else "body"
    k0 = keyed_fns(texts0, fns0); k1 = keyed_fns(texts1, fns1)
    changed_text = {k for k, fn in k1.items() if fn["panics"] and (k not in k0 or k0[k]["panics"] != fn["panics"])}
    name_of = lambda k: f"src/{k[0]} {k[1]}" + (f"#{k[2]}" if k[2] else "")
    at_fn = {f"src/{fn['file']}:{fn['line']} {k[1]}": k for k, fn in k1.items()}
    reach = [json.loads(l) for l in ic.read(os.path.join(out_dir(crate), "panics", "reach.jsonl")).split("\n") if l.strip()]
    sites = collections.defaultdict(lambda: {"texts": [], "links": []})
    texts_placed = set()
    for r in reach:
        st = sites[r["site"]]; fk = at_fn.get(r["function"])
        by = {at_fn.get(b) for b in r.get("by") or []}
        if r["mark"] == "stated" and fk in changed_text:
            st["texts"].append(r["function"]); texts_placed.add(fk)
        elif r["mark"] == "stated" and fk not in by and by & changed_text:
            st["links"].append({"function": r["function"], "by": r["by"]})
    # a line of panics-unreached.txt is `src/<file> <holder>[#k] <gate> - <reason>`: its site keyed as the run of
    # panics --reach wrote it in each row (`site_key`: a trait impl's method with its trait, `-` for a static's
    # initializer); a key computed here apart once missed both kinds (M78, 2026-12-14)
    site_of_key = {r["site_key"][4:]: r["site"] for r in reach if r.get("site_key")}
    holder = lambda f, l: max((k for k, fn in k1.items() if fn["file"] == f and fn["line"] <= l <= fn["end"]), key=lambda k: k1[k]["line"], default=None)
    c.need(all(r.get("site_key") for r in reach), "the last panics --reach wrote each row's site key: run it again with this tool")
    # M54: what a site rests on that changed since <base>: the bodies of fns (doc comments excluded), the lines of
    # panics-unreached.txt, and the pairs of panics --reach (its copy at the base's src/, reach-<commit>.jsonl)
    b0, b1 = fn_bodies(texts0, fns0), fn_bodies(texts1, fns1)
    body_changed = {k for k in b1 if b0.get(k) != b1[k]}
    name_changed = {k[1] for k in body_changed}
    unreached_rel = os.path.relpath(ic.spec(crate, "conformance", "panics-unreached.txt"), ic.ROOT)
    shown = subprocess.run(["git", "-C", REPO, "show", f"{base}:{unreached_rel}"], capture_output=True, text=True)
    gates0 = set(shown.stdout.split("\n")) if shown.returncode == 0 else set()
    unreached = collections.defaultdict(list); unreached_kept = collections.Counter(); no_site = []
    for l in ic.read(ic.spec(crate, "conformance", "panics-unreached.txt")).split("\n"):
        m = re.match(r"src/(\S+ \S+) (\S+) - ", l)
        if not m: continue
        site = site_of_key.get(m.group(1))
        if not site: no_site.append(l[:120]); continue
        site_holder = m.group(1).split(" ", 1)[1].split("#")[0]
        # read again when the line is new or changed, or the gate or the site's holder changed since <base>;
        # a line that stands as (g) read it is counted, not listed
        if l in gates0 and m.group(2) not in name_changed and site_holder not in name_changed: unreached_kept[site] += 1
        else: unreached[site].append({"line": l.split(" - ")[0], "gate": m.group(2)})
    c.need(not no_site, f"every line of panics-unreached.txt keys a site of the last panics --reach: {len(no_site)} do not", no_site)
    bad = [s_ for s_ in sites if mod_of(s_) not in ROUND_P]
    c.need(not bad, f"every site has a module of a run: {len(bad)} have not", bad)
    base_src = subprocess.run(["git", "-C", REPO, "log", "-1", "--format=%h", base, "--", f"crates/{crate}/src"], capture_output=True, text=True).stdout.strip()
    reach0_path = os.path.join(out_dir(crate), "panics", f"reach-{base_src}.jsonl")
    pairs0 = None
    if os.path.exists(reach0_path):
        pairs0 = set()
        for l in ic.read(reach0_path).split("\n"):
            if not l.strip(): continue
            r = json.loads(l); f, ln = r["site"][4:].rsplit(":", 1); now = line_now(crate, base_src, f, int(ln))
            if now is not None: pairs0.add((f"src/{f}:{now}", r["function"].split(" ", 1)[1]))
    c.say(f"pairs at {base} (src/ at {base_src}): " + (f"{os.path.relpath(reach0_path, REPO)}, {len(pairs0)} carried to the current source" if pairs0 is not None
          else f"no {os.path.relpath(reach0_path, REPO)}, so every site's pairs count as new (run panics --reach at the base to have it)"))
    new_pairs = collections.Counter()
    for r in reach:
        if pairs0 is None or (r["site"], r["function"].split(" ", 1)[1]) not in pairs0: new_pairs[r["site"]] += 1
    unchanged_sites = []
    for site in sorted(sites, key=lambda s_: (s_.split(":")[0], int(s_.rsplit(":", 1)[1]))):
        x = standing.get(site); st = sites[site]
        f, ln = site[4:].rsplit(":", 1); h = holder(f, int(ln))
        # M54: a site is read again only for what changed since <base> or is still open; the rest stands as read
        why = ([f"line {x['verdict']}"] if x and x["verdict"] in open_v else ["no standing line"] if not x else []) \
            + (["texts"] if st["texts"] else []) + (["links"] if st["links"] else []) + (["gates"] if unreached.get(site) else []) \
            + ([f"holder {h[1]} changed"] if h in body_changed else []) + ([f"{new_pairs[site]} pairs new"] if new_pairs[site] else [])
        if not why: unchanged_sites.append(site); continue
        add(ROUND_P.get(mod_of(site), "?"), "site", id=site, why=why,
            line=({"ref": f"{x['file']}:{x['line']}", "verdict": x["verdict"]} if x else None),
            texts=st["texts"], links=st["links"], unreached=unreached.get(site, []), unreached_kept=unreached_kept[site])
    c.say(f"sites with nothing changed since {base} and no open line, not listed: {len(unchanged_sites)}"
          + (f"; gate lines standing as read, not listed: {sum(unreached_kept.values())}" if unreached_kept else ""))
    for mod, xs in sorted(moved_panic.items()):
        for x in xs: add(ROUND_P.get(mod, "?"), "panic:moved", ref=f"{x['file']}:{x['line']}", kind="panic", id=x["id"], verdict=x["verdict"], at=x.get("at"))
    # an open panic line whose id is no site of panics --reach (a call that panics through a callee, M54) has no
    # site row to carry it: listed on its own
    for x in lines:
        if x["kind"] != "panic" or x["verdict"] not in open_v: continue
        at = record_line(crate, x)
        if at and at[1] is not None and f"src/{at[0]}:{at[1]}" not in sites:
            add(ROUND_P.get(mod_of(x["id"]), "?"), "panic:open", ref=f"{x['file']}:{x['line']}", kind="panic", id=x["id"], verdict=x["verdict"], at=x.get("at"))
    unplaced = sorted(name_of(k) for k in changed_text - texts_placed)
    c.say(f"fns whose `# Panics` text changed since {base}: {len(changed_text)}; marked `stated` for no site: {len(unplaced)}" + (": " + ", ".join(unplaced) if unplaced else ""))
    c.need(not out.get("?"), f"every row has a run: {len(out.get('?', []))} have not", [x.get("id") for x in out.get("?", [])])
    # T3 and T4 (`facet` and `state`) cut by item group (group_of: a hazard's behavior, a test's first `// covers:`
    # behavior), into two runs of near estimates: the groups of the larger weight first, each to the lighter run
    src_cache = {}
    def covers_of(test_id):
        f, name = test_id.split("::", 1)
        if f not in src_cache: src_cache[f] = ic.read(os.path.join(REPO, f)).split("\n")
        ls = src_cache[f]; i = next((j for j, l in enumerate(ls) if re.match(rf"\s*(pub )?fn {re.escape(name)}\b", l)), None)
        if i is None: return []
        j = i - 1; found = []
        while j >= 0 and (ls[j].strip().startswith("//") or ls[j].strip().startswith("#[")): j -= 1
        k = i
        while k < len(ls) and ls[k] != "}": k += 1
        for l in ls[j + 1:k + 1]:
            m = re.search(r"// covers: (.*)", l)
            if m: found += [t.strip() for t in m.group(1).split(",")]
        return found
    item_name = {r["id"]: r["item"] for r in ic.rows(ic.spec(crate, "raw", "inventory.jsonl"))}
    item_of_row = {r["id"]: r["item_id"] for r in ic.rows(ic.spec(crate, "raw", "decisions.jsonl"))}
    ported = {r["id"]: r.get("behaviors") or [] for r in ic.rows(ic.spec(crate, "raw", "tests.jsonl"))}
    def group_of_row(x):
        """A behavior's group; a test's from its first covered behavior, else its first decision row's item, else
        (a ported case) its first behavior in raw/tests.jsonl; a fn that is none of these, `helpers of <file>`."""
        if x.get("covered"): return group_of(x["covered"][0])
        if x.get("kind") != "test":
            b = x["id"].split(":")[0]
            return group_of(b) if b.count(".") >= 2 else "G5 cases" if b == "g5" else b
        cv = covers_of(x["id"])
        b = [t for t in cv if t.count(".") >= 2 and t.split(".")[1] != "cm6"]
        if b: return group_of(b[0])
        r = [item_of_row[t] for t in cv if t in item_of_row]
        if r: return item_name[r[0]].split(".")[0].split("^")[0]
        m = re.search(r"::test_cm6_(\w+?)_(\d+)_", x["id"])
        if m:
            bs = ported.get(f"test-{m.group(1).replace('_', '-')}#{m.group(2)}") or []
            if bs: return group_of(bs[0])
        return "helpers of " + os.path.basename(x["id"].split("::")[0])
    weight = lambda x: ROUND_FIGURE.get(x.get("kind"), 0)
    pool = out.pop("T3", []) + out.pop("T4", [])
    groups = collections.defaultdict(list)
    for x in pool: x["group"] = group_of_row(x); groups[x["group"]].append(x)
    bins = {"T3": [], "T4": []}
    for g, xs in sorted(groups.items(), key=lambda kv: (-sum(map(weight, kv[1])), kv[0])):
        lighter = min(bins, key=lambda b: (sum(map(weight, bins[b])), b)); bins[lighter] += xs
    for b, xs in bins.items():
        if xs: out[b] = sorted(xs, key=lambda x: x["group"])
    for b in ("T1", "T2"):
        for x in out.get(b, []): x["group"] = group_of_row(x)
    # --join A+B,...: B's rows go to run A, which keeps one fixed part (M54)
    # a run round knows that has no rows left (closed by data since the join was written, M55) is skipped and said;
    # only a name round does not know fails, as a typo would
    known = set(ROUND_T.values()) | set(ROUND_C.values()) | set(ROUND_P.values()) | {"R", "T3", "T4"}
    for j in joins:
        unknown = [r for r in j if r not in out and r not in known]
        c.need(not unknown, f"every run of --join {'+'.join(j)} is a run round knows: {len(unknown)} are not", unknown)
        empty = [r for r in j if r in known and r not in out]
        if empty: c.say(f"--join {'+'.join(j)}: no rows left for {', '.join(empty)}, skipped")
        rows_of = [x for r in j for x in out.pop(r, [])]
        if rows_of: out[j[0]] = rows_of  # the joined run keeps the first name, whichever of its runs has rows
    d = os.path.join(out_dir(crate), "round", round_name or ""); os.makedirs(d, exist_ok=True)
    c.need(not (write - set(out)), f"every run of --write is a run round lists: {len(write - set(out))} are not", sorted(write - set(out)))
    if c.failures: return
    replay_diff = len(subprocess.run(["git", "-C", REPO, "diff", base, "--", f"crates/{crate}/tests/replay"], capture_output=True, text=True).stdout.encode())
    def estimate(run):
        n, finding_tests = 0, {x["id"] for x in out[run] if x["part"].startswith("finding") and x.get("kind") == "test"}
        for x in out[run]:
            if x["part"] == "site": n += ROUND_FIGURE["site"] + ROUND_FIGURE["link"] * len(x["links"]) + ROUND_FIGURE["unreached"] * len(x["unreached"])
            elif x.get("helper") or (x["part"].startswith("test:") and x["id"] in finding_tests): pass  # read with the tests, or as its finding line
            elif x["part"].startswith("finding") and x.get("change") in ("none", "covers"): n += ROUND_FIGURE["test-evidence"]
            elif x.get("kind") in ROUND_FIGURE: n += ROUND_FIGURE[x["kind"]]
        n = round(n * ROUND_FACTOR.get(run[0], 1))
        if any(x["part"].startswith("replayer:") or x["part"] == "proof" for x in out[run]): n += round(ROUND_R_PER_BYTE * replay_diff)
        return round((ROUND_FIXED + n) * (ROUND_LATER_LOOP if round_name else 1))
    label = lambda run: f"{round_name}/{run}" if round_name else run
    if write:
        with open(os.path.join(d, "meta.json"), "w", encoding="utf8") as fh:
            json.dump({"base": base, "at": src_commit(crate)}, fh)
    for run in sorted(out):
        if run in write:
            with open(os.path.join(d, f"{run}.jsonl"), "w", encoding="utf8") as fh:
                for x in out[run]: fh.write(json.dumps(x, ensure_ascii=False) + "\n")
        cnt = collections.Counter(x["part"] + (":" + x["kind"] if x.get("kind") and not x["part"].startswith(("test", "panic")) else "") for x in out[run])
        c.say(f"{label(run)}: {len(out[run])} rows, about {estimate(run):,} by the figures of (g)" + (f"; closed, not listed: {closed[run]}" if closed[run] else "") + "; " + ", ".join(f"{k} {v}" for k, v in sorted(cnt.items())))
    c.say(f"in all: about {sum(estimate(r) for r in out):,}; "
          + (f"written: {', '.join(f'{os.path.relpath(d, REPO)}/{r}.jsonl' for r in sorted(write))} and meta.json" if write
             else "no file written (give --write <run>[,<run>] to write those runs' rows and meta.json)"))


def standalone_copy(crate, work):
    """A copy of the crate at <work>/crates/<crate> that builds on its own (the workspace's package values written in)."""
    copy = os.path.join(work, "crates", crate)
    shutil.rmtree(copy, ignore_errors=True)
    shutil.copytree(ic.crate_dir(crate), copy, ignore=shutil.ignore_patterns("target"))
    ws = re.search(r"^\[workspace\.package\]\n(.*?)(?=^\[|\Z)", ic.read(os.path.join(ic.ROOT, "Cargo.toml")), re.M | re.S)
    vals = dict(re.findall(r"^(\S+)\s*=\s*(.+)$", ws.group(1), re.M)) if ws else {}
    man = ic.read(os.path.join(copy, "Cargo.toml"))
    man = re.sub(r"^(\S+)\.workspace\s*=\s*true$", lambda m: f"{m.group(1)} = {vals[m.group(1)]}" if m.group(1) in vals else "", man, flags=re.M)
    open(os.path.join(copy, "Cargo.toml"), "w").write(man + "\n[workspace]\n")
    # the workspace's committed lock, so that the copy builds the versions every check of the checkout builds: a copy
    # resolved on its own took unicode-segmentation 1.14.0, Unicode 18.0, where the lock holds 1.13.3 (Q200)
    shutil.copyfile(os.path.join(ic.ROOT, "Cargo.lock"), os.path.join(copy, "Cargo.lock"))
    return copy


# Added to the copy's src/lib.rs by `panics`: a hook, installed when a test binary loads (an ELF .init_array entry),
# that appends each panic's message, location and backtrace to $FERRUM_PANIC_LOG, one JSON line each.
PANIC_LOG_RS = r'''
#[cfg(feature = "__test")]
mod __panic_log {
    extern "C" fn install() {
        let Ok(path) = std::env::var("FERRUM_PANIC_LOG") else { return };
        std::panic::set_hook(Box::new(move |info| {
            use std::io::Write;
            let message = info.payload_as_str().unwrap_or("").to_string();
            let at = info.location().map(|l| format!("{}:{}", l.file(), l.line())).unwrap_or_default();
            let backtrace = std::backtrace::Backtrace::force_capture().to_string();
            let line = serde_json::json!({"message": message, "at": at, "backtrace": backtrace}).to_string();
            if let Ok(mut f) = std::fs::OpenOptions::new().create(true).append(true).open(&path) {
                let _ = f.write_all(format!("{line}\n").as_bytes()); // one write: test threads append at once
            }
        }));
    }
    #[used]
    #[unsafe(link_section = ".init_array")]
    static INSTALL: extern "C" fn() = install;
}
'''


def panic_sections(crate):
    """Each fn of src/ with its `# Panics` text (the doc lines from `# Panics` to the next heading or the end)."""
    out = []
    for fn in crate_fns(crate):
        lines = [re.sub(r"^\s*///\s?", "", l) for l in fn["docs"].split("\n")]
        text, on = [], False
        for l in lines:
            if re.match(r"#+\s", l): on = l.strip() == "# Panics"; continue
            if on: text.append(l)
        fn["panics"] = " ".join(t.strip() for t in text if not re.match(r"\s*\[[^\]]+\]:", t)).strip() if any(t.strip() for t in text) else None
        out.append(fn)
    return out


def panic_links(fns, files):
    """The functions a `# Panics` hands its caller to, followed through their own: each link inside a clause from `where`
    to `panic` or `panics` (`where [`new_doc`](Transaction::new_doc) panics`, or rustdoc's shortcut form `where
    [`ChangeSet::of`] panics`), since a link elsewhere (`a set derived from [`invert`](ChangeSet::invert)`) names a
    function without saying its panics are this one's. Each link's last segment is the function's
    name, and a segment before it, when it is a type the crate implements, picks the functions of that type; else those
    of that name in the same file when one is there, else anywhere. A text whose link leads to another link reaches what
    that one states (Q167, 2026-12-03: `EditorState::update` links `ChangeSet::of`, which links `ChangeSet::compose`)."""
    spans = {f: impl_types(t) for f, t in files.items()}
    def self_type(fn):
        inside = [sp for sp in spans.get(fn["file"], []) if sp[0] <= fn["line"] <= sp[1]]
        return inside[-1][2] if inside else None
    for fn in fns: fn.setdefault("self_type", self_type(fn))
    by_file = {}
    for fn in fns: by_file.setdefault(fn["file"], []).append(fn)
    types = {fn["self_type"] for fn in fns if fn["self_type"]}
    def direct(fn):
        out = []
        clauses = " ".join(m.group(1) for m in re.finditer(r"\b[Ww]here\b(.*?)\bpanics?\b", fn["panics"] or "", re.S))
        targets = re.findall(r"\[`[^`]*`\]\(([\w:]+)\)", clauses) + re.findall(r"\[`([\w:]+)`\](?![(\[:])", clauses)
        for target in targets:
            seg = target.split("::")
            n, ty = seg[-1], (seg[-2] if len(seg) > 1 and seg[-2] in types else None)
            pub = [g for g in fns if g["name"] == n and g["public"]]
            if ty: out += [g for g in pub if g["self_type"] == ty]
            else: out += [g for g in by_file.get(fn["file"], []) if g["name"] == n and g["public"]] or pub
        return out
    def linked(fn):
        seen, todo, out = {(fn["file"], fn["line"])}, direct(fn), []
        while todo:
            g = todo.pop()
            if (g["file"], g["line"]) in seen: continue
            seen.add((g["file"], g["line"])); out.append(g); todo += direct(g)
        return out
    return linked


def message_templates(text):
    """The messages a `# Panics` text quotes: each backticked span that starts with a capital and holds a space."""
    spans = [m.group(1) or m.group(2) for m in re.finditer(r"``\s?(.+?)\s?``|`([^`]+)`", text or "")]  # ``a `b` c`` holds backticks
    return [t.strip() for t in spans if re.match(r"[A-Z]", t.strip()) and " " in t]


def template_re(t):
    return re.compile("".join(".+?" if re.fullmatch(r"<[^>]+>", p) else re.escape(p) for p in re.split(r"(<[^>]+>)", t)), re.S)


def impl_types(text):
    """(first line, last line, self type) of each top-level `impl` block of a source: the type after `for`, or the
    implemented type, without its path and generics."""
    lines, out, k = text.split("\n"), [], 0
    while k < len(lines):
        if re.match(r"impl\b", lines[k]):
            head, e = lines[k], k
            while "{" not in head and e + 1 < len(lines): e += 1; head += " " + lines[e]
            head = head.split("{", 1)[0]
            while re.search(r"<[^<>]*>", head): head = re.sub(r"<[^<>]*>", "", head)
            head = head.split(" where ", 1)[0]
            ty = re.split(r"\bfor\b", head)[-1] if re.search(r"\bfor\b", head) else head[4:]
            name = re.findall(r"\w+", ty)
            whole = " ".join(lines[k:e + 1])
            # a block closed on its head's line (`impl Eq for Text {}`) ends there, not at the next block's brace (M78)
            end = e if whole.count("{") and whole.count("{") == whole.count("}") else \
                next((j for j in range(e, len(lines)) if lines[j] == "}"), len(lines) - 1)
            out.append((k + 1, end + 1, name[-1] if name else "?"))
            k = end + 1
        else: k += 1
    return out


def site_message(text, line, variants):
    """The message template of the panic at <line> (`<x>` for each formatted value), read from its macro's arguments:
    the Display of an `Error` variant, or the macro's own literal; None when the site gives no literal (`unwrap()`)."""
    src = "\n".join(text.split("\n")[line - 1:line + 6])
    m = re.search(r"(?:panic!|unreachable!|expect)\(\s*\"((?:[^\"\\]|\\.)*)\"\s*(,\s*Error::(\w+))?", src, re.S)
    if not m: return None
    if m.group(3): return variants.get(m.group(3))
    return re.sub(r"\{[^}]*\}", "<x>", m.group(1).replace('\\"', '"'))


def panic_reach(c, crate, args):
    """`panics --reach` (plan step 5 (a) "after (b)", Q151, E73): each panic site of G9's list with every public function
    of the crate that reaches it on the call graph the compiler resolves (tools/mir_graph.py, the library's MIR without
    `__test`). Each pair is `site-unreachable` when the site's standing panic line (its verdict, or the `derived` of an
    overturn of raw/recheck*.jsonl) is `UNREACHABLE`; `stated` when the function's `# Panics` quotes the site's message
    template or hands the caller to a function whose text does (panic_links); `discharged` when every path from the function to the site passes
    through a gate, else `open`. A line of conformance/panics-unreached.txt is
    `src/<file> <holder>[#k] <Type::name> - <reason>` (site, function; keys by name, M44; a method of an impl of a trait
    defined outside the crate is `<Type>::<Trait with its arguments>::<name>`, `Text::From<&str>::from`, M78). The public
    functions are the `pub` ones and mir_graph's entries (such a method on a public type). Its function is a gate for
    its site: a public function (the line lists that pair) or any other fn of the crate by its qualified name (an inner
    gate: no input its types allow makes the site fire through it, judged once for every pair whose paths it closes;
    docs/decisions/method.md 2026-12-03 "I3a and the 3-in-4 rule"). Fails on a listed public pair that the other
    gates discharge (its reason is carried by them), on an inner gate that closes no pair, that holds its site or
    whose name is not one fn's; prints each inner gate with the pairs it closes. A panic line's site is
    its id carried to the current source by its `at` (record_line): a line changed since has no standing line. Fails
    on a line of the listed file in another form, on two sites or functions with one key, on an `open` pair not listed,
    a listed pair that is not `open`, a public function or a site with no MIR body (a site found only in the build with
    `__test` is printed). Writes
    .scratch/conformance/<crate>/panics/reach.jsonl, its copy reach-<commit of src/>.jsonl (a later round's base, M54),
    and reach-open.txt (each `open` pair with one shortest call path and the public functions on it)."""
    import mir_graph as mg
    files = src_files(crate)
    fns = panic_sections(crate)
    work = os.path.join(out_dir(crate), "panics", "mir")
    g = mg.build(crate, fns, files, impl_types, mg.emit(REPO, crate, work))
    by_file, by_src, nodes = g["by_file"], g["by_src"], g["nodes"]
    err = ic.read(os.path.join(ic.crate_dir(crate, "src"), "error.rs"))
    variants = {v: re.sub(r"\{[^}]*\}", "<x>", t) for v, t in
                re.findall(r'Error::(\w+)\b[^=\n]*=>\s*(?:\{\s*)?(?:f\.write_str|write!\(f,)\s*\(?\s*"((?:[^"\\]|\\.)*)"', err, re.S)}
    rx = re.compile(LISTS["panics (G9)"])
    sites = [(f, l) for f in sorted(files) if not f.startswith("__test") for l, s in code_lines(files[f]) if rx.search(s)]
    traits = {t for text in files.values() for t in re.findall(r"^\s*(?:pub(?:\([^)]*\))?\s+)?(?:unsafe\s+)?trait\s+(\w+)", text, re.M)}
    def trait_of(fn):
        """The trait of the impl holding fn, with its arguments (`From<&str>`), when the crate does not define it."""
        if not fn.get("impl") or not fn["impl"][3] or fn["impl"][3] in traits: return None
        lines = files[fn["file"]].split("\n")
        head, e = lines[fn["impl"][0] - 1], fn["impl"][0] - 1
        while "{" not in head and e + 1 < len(lines): e += 1; head += " " + lines[e]
        head = re.sub(r"^\s*impl\s*", "", head.split("{", 1)[0])
        if head.startswith("<"):  # the impl's own parameters
            d = 0
            for i, ch in enumerate(head):
                d += ch == "<"; d -= ch == ">"
                if d == 0: head = head[i + 1:]; break
        tr, d = head, 0
        for i in range(len(head)):
            d += head[i] == "<"; d -= head[i] == ">"
            if d == 0 and re.match(r"\s+for\s", head[i:]): tr = head[:i]; break
        tr = re.sub(r"'\w+\s*", "", tr.strip()); tr = re.sub(r"\b(?:\w+::)+", "", tr)
        return re.sub(r"\s+", "", tr)
    # M78: a method of a foreign trait's impl is keyed `<Type>::<Trait with its arguments>::<name>`, so that impls of one
    # trait on one type (`From<&str>`, `From<String>`) and methods of one name in two traits (`Display`, `Debug`) differ
    for fn in fns: fn["pqual"] = f"{fn['impl'][2]}::{trait_of(fn)}::{fn['name']}" if trait_of(fn) else fn.get("qual")
    pq = {fn["key"]: fn["pqual"] for fn in fns if fn.get("key")}
    # an `entry` (mir_graph, M78: a method of a foreign trait's impl on a public type, which any caller holding a value
    # calls through an operator, formatting, a `for` or serde) is public here
    public = [fn for fn in fns if fn["public"] or fn.get("entry")]
    c.need(all(fn["key"] in by_src for fn in public), f"every public function maps to a MIR body ({len(public)} public, {len(by_src)} of {len(nodes)} bodies mapped to a source fn)",
           [fn["key"] for fn in public if fn["key"] not in by_src])
    site_node = {(f, l): g["site_node"](f, l) for f, l in sites}
    absent = [(f, l) for (f, l), n in site_node.items() if n is None]
    if absent:
        gt = mg.build(crate, panic_sections(crate), files, impl_types, mg.emit(REPO, crate, work + "-test", "__test"))
        only_test = [f"src/{f}:{l}" for f, l in absent if gt["site_node"](f, l) is not None]
        c.say(f"sites with no body in the build without `__test`, present in the build with it: {', '.join(only_test) or 'none'}")
        c.need(len(only_test) == len(absent), f"every site maps to a MIR body in one of the two builds: {len(absent) - len(only_test)} do not",
               [f"src/{f}:{l}" for f, l in absent if f"src/{f}:{l}" not in only_test])
    def holder(f, l):
        inside = [fn for fn in by_file.get(f, []) if fn["line"] <= l <= fn["end"]]
        return max(inside, key=lambda fn: fn["line"]) if inside else None
    standing, lost = {}, []  # by the site's current line (record_line): a site whose line changed since has none
    def stand(r, verdict):
        at = record_line(crate, r)
        if at and at[1] is not None: standing[f"src/{at[0]}:{at[1]}"] = verdict
        elif at: lost.append(f"{r['id']} at {r['at']} ({verdict})")
    for x in item_tie(crate)["lines"]:
        if x["kind"] == "panic": stand(x, x["verdict"])
    for f in ("recheck.jsonl", "recheck-class.jsonl", "recheck-round.jsonl", "recheck-delta.jsonl", "recheck-i.jsonl"):
        path = ic.spec(crate, "raw", f)
        for r in (ic.rows(path) if os.path.exists(path) else []):
            if r.get("kind") == "panic" and r.get("outcome") == "overturn": stand(r, r["derived"])
    linked = panic_links(fns, files)
    norm = lambda t: re.sub(r"<[^>]+>", "<x>", t)
    listed_path = ic.spec(crate, os.path.join("conformance", "panics-unreached.txt"))
    # A listed pair is keyed by names, so that an edit above it leaves its line valid (M44): the site as `src/<file>
    # <holder>` (the qualified name of the innermost fn that holds it, with `#<k>` when that fn holds more than one site
    # of G9's list, k its order there), the public function by its qualified name.
    site_key, fn_of_key = {}, {}
    for f, l in sites:
        h = holder(f, l)
        q = h["pqual"] if h else "-"
        peers = [l2 for f2, l2 in sites if f2 == f and holder(f2, l2) is h]
        site_key[f"src/{f}:{l}"] = f"src/{f} {q}" + (f"#{peers.index(l) + 1}" if len(peers) > 1 else "")
    dup_sites = [k for k, n in collections.Counter(site_key.values()).items() if n > 1]
    for fn in public: fn_of_key.setdefault(fn["pqual"], []).append(fn["key"])
    inner_of_key = {}  # an inner gate's key: the qualified name of a fn that is not public
    for fn in fns:
        if fn not in public and fn.get("pqual"): inner_of_key.setdefault(fn["pqual"], []).append(fn["key"])
    for n in nodes.values():  # a static is a gate too: its read runs its initializer (M78), keyed `static <NAME>`
        if n.get("static"): inner_of_key.setdefault(n["id"], []).append(f"static {n['id']}")
    gid = lambda k: by_src[k]["id"] if k in by_src else k[7:] if k.startswith("static ") and k[7:] in nodes else None
    dup_fns = [k for k, v in fn_of_key.items() if len(v) > 1]
    c.need(not dup_sites and not dup_fns, f"every site and public function has a key of its own for panics-unreached.txt: {len(dup_sites) + len(dup_fns)} keys are shared",
           dup_sites + dup_fns)
    key_site = {v: k for k, v in site_key.items()}
    fkey = lambda k: pq.get(k, k.split(" ", 1)[1])  # a function's key (`src/<file>:<line> <qual>`) as the listed file names it
    listed, inner, unread = {}, {}, []
    if os.path.exists(listed_path):
        for t in ic.read(listed_path).split("\n"):
            if not t.strip() or t.startswith("#"): continue
            m = re.match(r"(src/[\w/]+\.rs \S+) (\S+) - (.+)$", t)
            if not m: unread.append(t[:160]); continue
            s_ = key_site.get(m.group(1))
            if m.group(2) in fn_of_key: listed[(s_ or m.group(1), fn_of_key[m.group(2)][0])] = m.group(3)
            elif len(inner_of_key.get(m.group(2), [])) == 1: inner[(s_ or m.group(1), inner_of_key[m.group(2)][0])] = m.group(3)
            else: unread.append(t[:160] + ("   (the name is several fns')" if m.group(2) in inner_of_key else "   (no fn has this name)"))
    c.need(not unread, f"every line of panics-unreached.txt is a comment or `<site key> <function> - <reason>`, its function one fn's name: {len(unread)} are not", unread)
    pub_node = {by_src[fn["key"]]["id"]: fn["key"] for fn in public if fn["key"] in by_src}
    R = {k: g["reach"](n) for n, k in pub_node.items()}
    def on_path(ids): return [pub_node[i] for i in ids if i in pub_node]
    rows, gate_holds, redundant = [], [], []
    for f, l in sites:
        sn = site_node[(f, l)]
        if sn is None: continue
        site = f"src/{f}:{l}"
        msg = site_message(files[f], l, variants)
        verdict = standing.get(site)
        kind = "UNREACHABLE" if verdict == "UNREACHABLE" else "FINDING" if verdict == "FINDING" else "PRECONDITION"
        gates = {gid(k) for (s2, k) in list(listed) + list(inner) if s2 == site and gid(k)}
        gate_holds += [f"{site_key[site]} {fkey(k)}" for (s2, k) in inner if s2 == site and gid(k) == sn]
        for fn in public:
            if fn["key"] not in R or sn not in R[fn["key"]]: continue
            me = by_src[fn["key"]]["id"]
            others = set(pub_node) - {me}
            r = {"site": site, "site_key": site_key[site], "verdict": verdict, "kind": kind, "message": msg, "function": fn["key"],
                 "direct": sn in g["reach"](me, frozenset(others))}
            quoted = {norm(t) for h in [fn] + linked(fn) for t in message_templates(h["panics"])}
            if kind == "UNREACHABLE": r["mark"] = "site-unreachable"
            elif msg is not None and norm(msg) in quoted:
                r["mark"] = "stated"
                # the texts that quote the message: the function's own and those its links reach (Q172: a pair stated
                # only through a link is read again when the linked text changes, plan step 5 (g))
                r["by"] = [h["key"] for h in [fn] + linked(fn) if norm(msg) in {norm(t) for t in message_templates(h["panics"])}]
            elif (site, fn["key"]) not in listed and gates - {me} and sn not in g["reach"](me, frozenset(gates - {me})): r["mark"] = "discharged"
            else:
                r["mark"] = "open"; r["listed"] = (site, fn["key"]) in listed
                if r["listed"] and gates - {me} and sn not in g["reach"](me, frozenset(gates - {me})):
                    redundant.append(f"{site_key[site]} {fkey(fn['key'])}")
                p = g["path"](me, sn); r["path"] = p; r["through"] = [k for k in on_path(p or [])[1:]]
            rows.append(r)
    out = os.path.join(out_dir(crate), "panics", "reach.jsonl")
    # and a copy named by the commit of src/, the base a later round compares its pairs with (round, M54)
    for p in (out, os.path.join(out_dir(crate), "panics", f"reach-{src_commit(crate)}.jsonl")):
        with open(p, "w", encoding="utf8") as fh:
            for r in rows: fh.write(json.dumps(r, ensure_ascii=False) + "\n")
    opened = [r for r in rows if r["mark"] == "open"]
    with open(os.path.join(out_dir(crate), "panics", "reach-open.txt"), "w", encoding="utf8") as fh:
        for r in opened:
            fh.write(f"{site_key[r['site']]} {fkey(r['function'])}   ({r['site']}, {r['function'].split(' ')[0]}) [{r['kind']}{', listed' if r['listed'] else ''}] `{r['message']}`\n"
                     f"    public on the path: {', '.join(r['through']) or 'none (reached directly)'}\n    path: {' -> '.join(r['path'] or [])}\n")
    n_sites = len({r["site"] for r in rows})
    c.say(f"panic sites of G9's list: {len(sites)}; with a public function reaching them: {n_sites}; pairs (site, public function): {len(rows)}")
    by = collections.Counter((r["kind"], r["mark"]) for r in rows)
    c.say("by the site's standing line and mark: " + ", ".join(f"{k} {m} {n}" for (k, m), n in sorted(by.items())))
    c.say(f"open pairs at PRECONDITION sites: {sum(1 for r in opened if r['kind'] == 'PRECONDITION' and r['direct'])} reached through no other public function, "
          f"{sum(1 for r in opened if r['kind'] == 'PRECONDITION' and not r['direct'])} through one; each with a path: {os.path.relpath(out, REPO)[:-len('.jsonl')]}-open.txt")
    through_path = os.path.join(out_dir(crate), "panics", "sites.jsonl")
    if os.path.exists(through_path):
        pairs = {(r["site"], r["function"].split(" ")[0]) for r in rows}
        miss = [f"{s['site']} through {t}" for s in ic.rows(through_path) for t in s["through"] if (s["site"], t.split(" ")[0]) not in pairs]
        c.say(f"pairs a run passed through (`panics`' sites.jsonl) that the graph does not reach: {len(miss)}" + "".join(f"\n        {m}" for m in miss))
    else: c.say("no sites.jsonl: run `panics` to compare the graph with the pairs a run passed through")
    if lost: c.say(f"panic lines whose site line changed since their `at`, so that the site has no standing line (its pairs are read as at a PRECONDITION site): {len(lost)}" + "".join(f"\n        {x}" for x in lost))
    stale = sorted(f"{site_key.get(a, a)} {fkey(b) if b.startswith('src/') else b}" for a, b in listed
                   if not any(r["site"] == a and r["function"] == b and r["mark"] == "open" for r in rows))
    c.need(not stale, f"every pair panics-unreached.txt lists is an `open` pair: {len(stale)} are not", stale)
    site_of = {f"src/{f}:{l}": n for (f, l), n in site_node.items()}
    closes = {}  # each inner gate with the discharged pairs that have a path through it
    for (s2, k) in inner:
        n = gid(k)
        closes[(s2, k)] = [r for r in rows if n is not None and r["site"] == s2 and r["mark"] == "discharged"
                           and n in R[r["function"]] and site_of.get(s2) in g["reach"](n)]
    if inner: c.say("inner gates, each with the discharged pairs that have a path through it:" + "".join(
        f"\n        {site_key.get(s2, s2)} {fkey(k)}: {len(v)}" for (s2, k), v in sorted(closes.items())))
    c.need(not gate_holds, f"no inner gate holds its site (a site no input reaches is a panic line's `UNREACHABLE`): {len(gate_holds)} do", gate_holds)
    idle = [f"{site_key.get(s2, s2)} {fkey(k)}" for (s2, k), v in closes.items() if not v]
    c.need(not idle, f"every inner gate closes a pair: {len(idle)} close none", idle)
    c.need(not redundant, f"every listed public pair needs its own line (no other gate discharges it): {len(redundant)} are discharged by other lines", redundant)
    # Q175: a message formatted from a value the site does not name (`panic!("{e}")`) can be quoted by no text, so
    # every pair of the site would stay open or be listed falsely; design.md section 5 gives the form `panic!("{}", Error::...)`
    blind = sorted({r["site"] for r in rows if r["kind"] != "UNREACHABLE" and r["message"] is not None
                    and not re.sub(r"<x>", "", r["message"]).strip()}, key=lambda s: (s.split(":")[0], int(s.split(":")[1])))
    c.need(not blind, f"every reached panic site's message holds literal text (a template of only `<x>` can be quoted by no `# Panics`): {len(blind)} do not", blind)
    left = [r for r in opened if not r["listed"]]
    c.need(not left, f"every `open` pair is listed in {os.path.relpath(listed_path, REPO)} with its reason ({len(listed)} listed): {len(left)} are not",
           [f"{site_key[r['site']]} {fkey(r['function'])}   ({r['site']}" + (f"; through {', '.join(r['through'])})" if r["through"] else ")") for r in left])
    return rows


def panics(c, crate, args):
    """Every panic the crate's tests and the replay raise, recorded with the outermost public function of the crate on
    its backtrace (in the run of the crate's frames that ends at the panic: a user function of a test stops it); that
    function's `# Panics` must quote the message's template, or hand the caller to a function whose `# Panics` does
    (panic_links); and every
    message a `# Panics` quotes must be one the crate can raise (design.md §5's messages, the `Display` of `Error`).
    Runs on a copy of the crate whose src/lib.rs gains a recording hook (PANIC_LOG_RS), the repository untouched;
    --log <file> reads a log written before instead of running."""
    if "--reach" in args: return panic_reach(c, crate, args)
    fns = panic_sections(crate)
    by_file = collections.defaultdict(list)
    for fn in fns: by_file[fn["file"]].append(fn)
    work = os.path.join(out_dir(crate), "panics")
    log = os.path.join(work, "panics.jsonl")
    if "--log" in args: log = args[args.index("--log") + 1]
    else:
        os.makedirs(work, exist_ok=True)
        copy = standalone_copy(crate, work)
        for top in ("docs", "tools", ".harness", "mirrors"):  # the replay reads the repository root above the crate
            if not os.path.lexists(os.path.join(work, top)): os.symlink(os.path.join(REPO, top), os.path.join(work, top))
        with open(os.path.join(copy, "src", "lib.rs"), "a", encoding="utf8") as fh: fh.write(PANIC_LOG_RS)
        drv = os.path.join(copy, "tests", "replay", "driver.rs")
        text = ic.read(drv)
        quiet = "                LAST.with(|l| *l.borrow_mut() = Some((message, at)));\n"
        c.need(text.count(quiet) == 1, "the replay driver's quiet hook found once (it is made to call the recording hook too)")
        if text.count(quiet) != 1: return
        open(drv, "w", encoding="utf8").write(text.replace(quiet, quiet + "                previous(info);\n"))
        if os.path.exists(log): os.remove(log)
        env = dict(os.environ, CARGO_TARGET_DIR=os.path.join(work, "target"), FERRUM_PANIC_LOG=log)
        r = subprocess.run(["cargo", "test", "--no-fail-fast", "--tests"], cwd=copy, env=env, capture_output=True, text=True)
        failed = re.findall(r"^test (\S+) \.\.\. FAILED$", r.stdout, re.M)
        c.need(r.returncode == 0 or failed, f"the copy's tests built and ran (exit {r.returncode})", r.stderr.strip().split("\n")[-8:] if not failed else [])
        c.say(f"tests that fail on the copy (the repository's own state, not this tool's): {len(failed)}" + (f" ({', '.join(failed[:6])})" if failed else ""))
    rows = ic.rows(log) if os.path.exists(log) else []
    c.need(bool(rows), f"panics recorded ({os.path.relpath(log, REPO)}: {len(rows)})")
    def holder(file, line):
        inside = [fn for fn in by_file.get(file, []) if fn["line"] <= line <= fn["end"]]
        return max(inside, key=lambda fn: fn["line"]) if inside else None
    linked = panic_links(fns, src_files(crate))
    def src_of(path):
        m = re.search(r"(?:^|/)crates/" + re.escape(crate) + r"/src/(\S+\.rs)$|^(?:\./)?src/(\S+\.rs)$", path)
        return (m.group(1) or m.group(2)) if m else None
    design = ic.read(ic.spec(crate, "design.md"))
    sec5 = design.split("## 5.", 1)[1].split("\n## 6.", 1)[0] if "## 5." in design else ""
    known = set()
    for row in re.findall(r"^\|([^|\n]*)\|([^|\n]*)\|", sec5, re.M):
        known |= {t for t in re.findall(r"`([^`]+)`", row[1]) if " " in t}
    err = ic.read(os.path.join(ic.crate_dir(crate, "src"), "error.rs"))
    for x in re.findall(r'(?:write_str|write!\(f,)\s*\(?\s*"((?:[^"\\]|\\.)*)"', err):
        known.add(re.sub(r"\{[^}]*\}", "<x>", x))
    shape = lambda m: next((k for k in sorted(known) if template_re(k).fullmatch(m)), m)  # a message by its template
    seen, bad, outside, sites = collections.Counter(), collections.defaultdict(set), collections.Counter(), {}
    test_only, instrument = {}, collections.Counter()
    for r in rows:
        f, _, ln = r["at"].rpartition(":")
        if src_of(f) is None: outside[r["at"].split(":")[0]] += 1; continue  # a test's own panic or a user function's
        if int(ln) in test_only.setdefault(src_of(f), test_only_lines(ic.read(os.path.join(ic.crate_dir(crate, "src"), src_of(f))))):
            instrument[r["at"]] += 1; continue  # Q169: the `__test` instrument, absent from every application build (D15)
        frames = re.findall(r"^\s*\d+: (.+)\n\s+at (.+?):(\d+)(?::\d+)?$", r["backtrace"], re.M)
        chain = []  # the crate's frames from the panic outwards, up to the first frame of a test
        start = next((k for k, (_, path, line) in enumerate(frames) if src_of(path) == src_of(f) and line == ln), None)
        if start is None: outside["no frame at the panic's location"] += 1; continue
        for sym, path, line in frames[start:]:  # the hooks' frames (the replay's among them) lie before the panic's
            s = src_of(path)
            if s: chain.append((s, int(line)))
            elif re.search(r"/tests/|^tests/", path): break
        outer = None; through = []
        for s, line in chain:
            fn = holder(s, line)
            if fn and fn["public"]:
                outer = fn
                if f"src/{fn['file']}:{fn['line']} {fn['name']}" not in through: through.append(f"src/{fn['file']}:{fn['line']} {fn['name']}")
        if outer is None: outside["no public function of the crate"] += 1; continue
        name = f"src/{outer['file']}:{outer['line']} {outer['name']}"
        msg = re.sub(r"\s+", " ", r["message"]).strip()
        site = sites.setdefault(f"src/{src_of(f)}:{ln}", {"messages": set(), "outermost": set(), "through": set()})
        site["messages"].add(shape(msg)); site["outermost"].add(name); site["through"].update(through)
        seen[(name, msg)] += 1
        named = [outer] + linked(outer)
        if not any(template_re(t).fullmatch(msg) for g in named for t in message_templates(g["panics"])):
            bad[name].add(shape(msg)[:160])
    sites_out = os.path.join(out_dir(crate), "panics", "sites.jsonl")  # for the readers of panic lines (plan step 5 (b))
    os.makedirs(os.path.dirname(sites_out), exist_ok=True)
    with open(sites_out, "w", encoding="utf8") as fh:
        for k in sorted(sites, key=lambda k: (k.rsplit(":", 1)[0], int(k.rsplit(":", 1)[1]))):
            fh.write(json.dumps({"site": k, **{n: sorted(v) for n, v in sites[k].items()}}, ensure_ascii=False) + "\n")
    c.say(f"by site: {len(sites)} sites of src/, each with its messages and the public functions it was raised through: {os.path.relpath(sites_out, REPO)}")
    c.say(f"panics recorded: {len(rows)}; of the crate, by function and message: {len(seen)} pairs from {sum(seen.values())} panics; "
          f"left out (raised outside src/, or with no public function of the crate above them): {sum(outside.values())}")
    c.say(f"left out as raised in code compiled only with `__test` (Q169), no `# Panics` asked: {sum(instrument.values())} panics at "
          + (", ".join(f"{k} ({v})" for k, v in sorted(instrument.items())) or "none"))
    c.need(not bad, f"each public function's `# Panics` quotes the template of every message raised through it: {len(bad)} functions do not",
           [f"{n}: {m!r}" for n in sorted(bad) for m in sorted(bad[n])])
    # every quoted message is one the crate can raise
    norm = lambda t: re.sub(r"<[^>]+>", "<x>", t)
    knownn = {norm(k) for k in known}
    stray = sorted({f"src/{fn['file']}:{fn['line']} {fn['name']}: `{t}`" for fn in fns if fn["public"] for t in message_templates(fn["panics"]) if norm(t) not in knownn})
    c.need(not stray, f"every message a `# Panics` quotes is one the crate raises (design.md §5, Error's Display; {len(known)} known): {len(stray)} are not", stray)


def mutant_probe(c, crate, args):
    """Runs a verifier's probe against each surviving mutant of a unit (M25: the U1 verifier's runmut.py, made general)."""
    if "--probe" not in args: c.need(False, "give --probe <cargo package dir>"); return
    i = args.index("--probe"); probe = os.path.abspath(args[i + 1]); rest = args[:i] + args[i + 2:]
    timeout = 900
    if "--timeout" in rest: j = rest.index("--timeout"); timeout = int(rest[j + 1]); rest = rest[:j] + rest[j + 2:]
    if len(rest) < 2: c.need(False, "give the unit and the mutation dirs"); return
    sel, dirs = rest[0], [os.path.abspath(d) for d in rest[1:]]
    us = ic.units(crate)
    modules = us[sel]["modules"] if sel in us else sel.split(",")
    final = {}
    for d in dirs:
        for x in json.load(open(os.path.join(d, "mutants.out", "outcomes.json")))["outcomes"]:
            m = x["scenario"].get("Mutant") if isinstance(x["scenario"], dict) else None
            if m: final[m["name"]] = (x["summary"], os.path.join(d, "mutants.out", x["diff_path"]), m["file"])
    todo = sorted((n, dp) for n, (s_, dp, f) in final.items() if s_ == "MissedMutant" and os.path.basename(f)[:-3] in modules)
    c.say(f"modules {modules}: {len(todo)} surviving mutants")
    # M90: a work directory of its own per call, removed when it ends, so that calls of verifiers running at once
    # never delete each other's copy (one shared directory did, at the delta's step 4)
    os.makedirs(out_dir(crate), exist_ok=True)
    work = tempfile.mkdtemp(prefix="mutant-probe-", dir=out_dir(crate))
    try: mutant_probe_in(c, crate, work, probe, todo, timeout)
    finally: shutil.rmtree(work, ignore_errors=True)


def mutant_probe_in(c, crate, work, probe, todo, timeout):
    """mutant_probe's run in its own work directory."""
    copy = standalone_copy(crate, work)
    pr = os.path.join(work, "probe")
    shutil.copytree(probe, pr, ignore=shutil.ignore_patterns("target"))
    pm = ic.read(os.path.join(pr, "Cargo.toml"))
    pm2, n = re.subn(r'(^' + re.escape(crate) + r'\s*=\s*\{[^}\n]*path\s*=\s*")[^"]*(")', lambda m: m.group(1) + copy + m.group(2), pm, flags=re.M)
    c.need(n == 1, f"the probe's Cargo.toml depends on {crate} by path once ({n})")
    if n != 1: return
    open(os.path.join(pr, "Cargo.toml"), "w").write(pm2 if "[workspace]" in pm2 else pm2 + "\n[workspace]\n")
    if not os.path.exists(os.path.join(pr, "Cargo.lock")):  # the crate's versions, not a fresh resolution (Q200)
        shutil.copyfile(os.path.join(ic.ROOT, "Cargo.lock"), os.path.join(pr, "Cargo.lock"))
    env = dict(os.environ, CARGO_TARGET_DIR=os.path.join(work, "target"))
    binary = re.search(r'^\[package\][^\[]*?^name\s*=\s*"([^"]+)"', pm2, re.M | re.S).group(1)
    def run():
        try:  # built first, so that what is compared is the probe's output, not the compiler's warnings on the mutant
            b = subprocess.run(["cargo", "build", "-q", "--release"], cwd=pr, env=env, capture_output=True, text=True, timeout=timeout)
            if b.returncode: return "build failed", b.stderr.split("\n")[-5:]
            # the binary itself: `cargo run` replays the cached warnings of the build on stderr
            r = subprocess.run([os.path.join(work, "target", "release", binary)], cwd=pr, env=env, capture_output=True, text=True, timeout=timeout)
            return r.returncode, (r.stdout + r.stderr).split("\n")
        except subprocess.TimeoutExpired:
            return "timeout", []
    rc0, base = run()
    c.need(rc0 == 0, f"the probe runs on the unmutated crate (exit {rc0}, {len(base)} lines)", base[-5:] if rc0 else [])
    if rc0 != 0: return
    src0 = os.path.join(ic.crate_dir(crate), "src")
    differ = equal = 0
    for name, dp in todo:
        shutil.rmtree(os.path.join(copy, "src")); shutil.copytree(src0, os.path.join(copy, "src"))
        r = subprocess.run(["patch", "-p0", "-s", "-d", work, "-i", dp], capture_output=True, text=True)
        if r.returncode: c.need(False, f"{name}: its diff applies", [r.stdout + r.stderr]); continue
        rc, out = run()
        first = next(((k, a, b) for k, (a, b) in enumerate(zip(base, out)) if a != b), None)
        if first is None and len(out) != len(base): first = (min(len(out), len(base)), base[len(out)] if len(out) < len(base) else "", out[len(base)] if len(out) > len(base) else "")
        if first is None and rc == 0: equal += 1; c.say(f"equal    {name}")
        else:
            differ += 1
            c.say(f"DIFFERS  {name}: exit {rc}" + (f"; line {first[0] + 1}" if first else ""))
            if first: c.say(f"         unmutated: {first[1][:300]}"); c.say(f"         mutated:   {first[2][:300]}")
    shutil.rmtree(os.path.join(copy, "src")); shutil.copytree(src0, os.path.join(copy, "src"))
    c.say(f"{len(todo)} mutants: {differ} differ, {equal} equal on this probe")


def main():
    argv = sys.argv[1:]
    if "--help" in argv or "-h" in argv:  # usage only, never a run of the step (M55: `panics --help` rewrote panics.jsonl)
        print(__doc__); return 0
    if "--root" in argv:
        i = argv.index("--root"); ic.ROOT = os.path.abspath(argv[i + 1]); del argv[i:i + 2]
    steps = {"g1": g1, "g6": g6, "g9": g9, "g10": g10, "lists": lists, "mutants": mutants, "coverage": coverage, "costs": costs, "g8": g8, "sample": sample, "coverage-fresh": coverage_fresh, "mutants-missed": mutants_missed, "hazards": hazards, "mutant-probe": mutant_probe, "recheck": recheck, "items": items, "recheck-audit": recheck_audit, "recheck-derive": recheck_derive, "recheck-reveal": recheck_reveal, "recheck-settle": recheck_settle, "tests": tests, "panics": panics, "round": round_lines, "round-check": round_check, "line": round_line}
    if len(argv) < 2 or argv[1] not in steps:
        print(__doc__); return 2
    c = ic.Check()
    steps[argv[1]](c, argv[0], argv[2:])
    return c.end()


if __name__ == "__main__":
    sys.exit(main())
