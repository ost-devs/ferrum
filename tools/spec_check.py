#!/usr/bin/env python3
"""Mechanical checks of a crate's specification (docs/workflow/specification.md §8 item 1).

    python3 tools/spec_check.py <crate> [--no-run] [--chunk <name> ...] [--same-outputs-as <git ref>]

Run from the repository root. Reads docs/parity/<crate>/raw/*.jsonl, fixtures/*.jsonl and
oracle/cm6/order.json ({"package": <cm6 package>, "chunks": {<chunk>: [generator files, in run order]}}).

Every path a comment of a chunk's oracle files names (under docs/ from the repository root; a bare raw/, fixtures/
or oracle/ path from the crate's directory) must exist: a header naming a file a join or a move removed fails.

With --chunk, for a crate whose S1 wrote raw/functions.jsonl, it also runs the five checks of
tools/chunk_checks.py on each chunk named (with --no-run, all but the text classes). Without --chunk, it runs the
skeleton join and the checks of ids, rows and contracts on every chunk that has behaviors, before anything that takes time.

Without --no-run it also re-runs every generator, in a scratch copy under .scratch/spec-check/ so that no
tracked file changes, compares each regenerated fixtures/<chunk>.jsonl with the committed one byte for byte, and
measures which lines and branches of the cm6 package's source the generators reach (V8 coverage, reported by c8;
one c8 run per page bundle of a browser chunk, merged with Node's by merge_coverage, M126). A line counts as reached
when any part of it ran, so a never-run part of a line (an unbraced `if` body, the right side of `&&`) is a branch site.
Per file it prints the lines unreached of the file's lines and the branches unreached; it prints no total of branches,
which is V8's count of block ranges after it merges a nested range into an enclosing one of the same count, and so
varies with how the programs fall across pages and realms while every unreached site stays the same (M122).
The unreached ones are written to docs/parity/<crate>/raw/coverage.jsonl, one row per site. A site reported on the
first line of a file is dropped. So is the unmapped end of each compiled module (the export annotation the build
appends, which never runs): a zero-count range of V8's raw data that starts after the last mapping of the module's
source map is reported by c8 at the place of that last mapping, and a branch at exactly that line and column is
dropped and counted. Any other site on the line of a function declaration or of a closing brace may still come from
mapping the compiled code back to the source: read the function before treating it as a branch.
Every site still unreached must have its reason, and the run fails on each that has none, also when verification.md
or its `## Coverage` section does not exist yet (M119): named there as
`<file>:<line>` in backticks (its fixture was not added, so its reason is owed: specification.md §8 item 1), or named
so in a behavior's `golden_note`, the branch a partly reached behavior leaves (docs/decisions/method.md "2026-12-24 ·
Q40 and M115"). A site a row of a reason table of that section names (a table whose header's third column is
`reason`, by the row's first cell) and that the run reaches fails it: the reason has become untrue, whether a fixture
or a change of the runner's platforms or pages reached it (M120). So does, in the whole run and with --chunk for the
named chunks' behaviors, a site a behavior's golden_note names in backticks by its whole path (`mirrors/...:<line>`), in
a file the run's coverage holds, that the run reaches, unless a `survived` mutant row at that site names the behavior
in its golden_note (an unrecorded difference sits where fixtures reach): the note's claim of no reach is untrue (M125). For a crate with raw/functions.jsonl, a site that no unit of any chunk's scope holds and a unit
disposed DROP holds has its reason in that disposition, and is counted, not listed (M119). `<file>` is the path the site's row has, `mirrors/cm6/<package>/src/<name>`. With --chunk, a crate with
a committed raw/coverage.jsonl and raw/functions.jsonl also gets, per chunk named, each site of that file inside the
lines of a unit of the chunk's scope (tools/chunk_checks.py) with neither reason, less (without --no-run) each site
the run's own coverage reaches, since the committed file is rewritten only by the full run: the list the chunk's S4
matcher reads. It is printed, not failed.

On the whole crate (no --chunk), the test rows are joined by (file, line, describe, name) with the cases cm6's own
runner registers (tools/cm6/run_tests.ts --list): a registered case with no row, and a row no case matches, fail (M104).
In order.json, of every chunk, a generator named twice fails; of a chunk --chunk does not name, so does a name that is
no file of its directory, or a list that does not start with its list at HEAD: every run writes that file, and an edit
can land on another chunk's line (M129). A generator of order.json that draws from Math.random, or from a PRNG that
does not read ORACLE_SEED_SALT, in its own file or a local module it imports, fails (Q156): a fresh seed would leave
its programs as they were.

It fails when a behavior row's `fixtures` and the fixtures' `behaviors` do not name each other both ways: they are one
relation written twice, the replayer and tools/impl_check.py report per behavior through the fixture's list and a
reader of the row goes through the row's. A fixture's list comes from its generator, so a link is added there.

With --same-outputs-as <git ref>, every fixture file is also compared with its version at that commit: the same ids,
and for each id the same item, behaviors and output. It is the check of a change that may rewrite inputs only.
Outputs are compared as values, so that a chunk may move to the one encoding of tools/cm6/oracle-lib.ts
(docs/workflow/specification.md §4) in the same change. The forms a chunk used before are read as the value they
stood for ({"num": x} as {"js_number": x}, "<undefined>" as undefined, "<NaN>" as NaN, "<wall-clock>" as an
unstable value), and a value the old JSON could not hold may now be exact: null where the output now has undefined,
NaN, an infinity or a function; 0 where it now has -0; no property where it now has an undefined or function one.
The count of such values is printed per chunk ("now exact"); any other difference fails.
An output that was written bare and is now exactly {"ok": <it>} is the same output (counted, "now wrapped in ok").
An error object that held `site` (the line of cm6's source that threw) beside name and message is the same without
it (counted, "errors without the site they had"); an output that still holds one fails.
Without a run it also prints, per chunk, the fixtures whose `out` references a variable bound by a `data` step (a
value written in the input; any fails) and the labels of the op `label`, the one way such a value may reach an output.

Without --no-run it also runs the language's own cases again (tools/cm6/lang-cases.ts --check): the committed
tools/cm6/lang-cases.jsonl must be what the run gives, and every op of tools/cm6/program.ts must be run by a case.

Without --no-run it also replays every fixture (tools/cm6/replay.ts): the recorded input, decoded and run through
the `lang` its chunk's oracle/cm6/<chunk>/interp.ts exports (tools/cm6/program.ts) while every key read is recorded.
One line per chunk; each count but the first must be zero:
  N fixtures                               replayed
  outputs differ                           the recorded input does not give the recorded output
  have keys nothing read                   a key of the input, outside the descriptive keys the interpreter names,
                                           that neither the interpreter nor cm6 read: it says something the run
                                           does not do (the FAIL line lists the paths, array indexes as [])
  have keys read after their op returned   a key of an op's input first read after that op returned, while it does
                                           not run again: the op handed cm6 data it reads on demand without
                                           markRead, and a program without the trigger leaves the key unread
                                           (the FAIL line lists "<op> <path>"; tools/cm6/program.ts `tracked`)
  hold call text under a descriptive key   a descriptive key named expr, call, code, op, ops or calls with text
  have a literal in out                    a leaf of the `out` template that is not {"$": name}: an expected value
                                           written in the input
  run no op of kind api or internal        the fixture shows nothing of cm6
  ops without kinds                        an op registered with no kind
  not named in the header                  an op the header of interp.ts does not name
  files with eval or Function              in the chunk's oracle directory
A second line per chunk, "uncaught throws": the fixtures whose run ends in a throw nothing caught, and where cm6
threw (the first frame of the error's stack inside the package's source; it is not part of the output, which holds
what Ferrum is compared with):
  thrown at no row of raw/throws.jsonl     must be zero: cm6 reached a throw the throw facts lack, or the error
                                           came from the interpreter or a callback and not from cm6
  at a row that does not list the fixture  a count, not a failure: a row's `fixtures` are the ones that show the
                                           throw, not every one that reaches it (tools/spec_facts.py writes the map)
A chunk with no interpreter in the language fails with "not run". Without --chunk it writes raw/fixture-ops.jsonl:
per chunk and op that ran, its kinds, the number of fixtures that ran it and their behavior ids. A --chunk run writes
nothing there, since runs of several chunks overlap and the file is every chunk's (M117); it reads the file's rows of
the chunks it does not run, and its own from its run, for the count below.

With or without a run it reads the consultant's raw/decisions.jsonl and raw/replay.jsonl (specification.md §4):
  ops not only api, nor only harness in a Node chunk, without a row of raw/replay.jsonl
                                           a count, not a failure: an op added after the consultant wrote the file
                                           waits for the consultant; the specification is approved at zero. An op only
                                           harness of a browser chunk (order.json `engines`) is counted: it can set
                                           what cm6 reads or read what cm6 drew (M127)
  a fixture a row of raw/decisions.jsonl lists that does not exist, a fixture listed twice in a row, a row of
  raw/replay.jsonl with an unknown `how`   failures

It also prints how many values of each chunk are still written in a form older than the one encoding.

Needs the harness (python3 tools/cm6/setup_harness.py <package>) and npx (tsx, c8). Exit status 1 when a check
fails, an unreached site without its reason among them.
"""
import collections, difflib, glob, json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OLD_STRINGS = {"<undefined>": {"js_undefined": True}, "<NaN>": {"js_number": "NaN"}, "<wall-clock>": {"js_unstable": "wall-clock"},
               "<omitted>": {"js_undefined": True}}
TYPED = ("utf16", "js_number", "js_undefined", "js_function", "js_unstable")


def typed(v):
    """The key of an encoded value ({"js_number": ...}), or None."""
    return next(iter(v)) if isinstance(v, dict) and len(v) == 1 and next(iter(v)) in TYPED else None


def old_forms(v, count):
    """v with every pre-§4 form replaced by the one encoding; count[form] += 1 for each one found."""
    if isinstance(v, str) and v in OLD_STRINGS:
        count[v] += 1; return OLD_STRINGS[v]
    if isinstance(v, list): return [old_forms(x, count) for x in v]
    if isinstance(v, dict):
        if len(v) == 1 and "num" in v and isinstance(v["num"], str):
            count['{"num"}'] += 1; return {"js_number": v["num"]}
        return {k: old_forms(x, count) for k, x in v.items()}
    return v


def same_value(was, now, exact):
    """True when output `now` is `was`, or is `was` with values the old JSON could not hold made exact (counted)."""
    t = typed(now)
    if t == "js_unstable": return typed(was) == "js_unstable"
    if t and was == now: return True
    if (t in ("js_undefined", "js_function") and was is None) or (t == "js_number" and (
            (was is None and now[t] in ("NaN", "Infinity", "-Infinity")) or (was == 0 and type(was) is not bool and now[t] == "-0"))):
        exact[0] += 1; return True
    if t: return False
    if isinstance(was, dict) and isinstance(now, dict):
        for k in set(was) | set(now):
            if k not in now: return False
            if k not in was:
                if typed(now[k]) not in ("js_undefined", "js_function"): return False
                exact[0] += 1
            elif not same_value(was[k], now[k], exact): return False
        return True
    if isinstance(was, list) and isinstance(now, list):
        return len(was) == len(now) and all(same_value(a, b, exact) for a, b in zip(was, now))
    return type(was) is type(now) and was == now


def dicts(v):
    """Every object inside v, v included."""
    if isinstance(v, dict):
        yield v
        for x in v.values(): yield from dicts(x)
    elif isinstance(v, list):
        for x in v: yield from dicts(x)


B64 = {c: i for i, c in enumerate("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/")}


def last_mapping(mappings):
    """The last segment of a source map: (generated line, generated column, original line, original column), 0-based."""
    last, src_line, src_col = None, 0, 0
    for gl, line in enumerate(mappings.split(";")):
        gc = 0
        for seg in line.split(","):
            if not seg: continue
            vals, v, shift = [], 0, 0
            for ch in seg:
                d = B64[ch]; v |= (d & 31) << shift; shift += 5
                if not d & 32:
                    vals.append(-(v >> 1) if v & 1 else v >> 1); v, shift = 0, 0
            gc += vals[0]
            if len(vals) >= 4:
                src_line += vals[2]; src_col += vals[3]
                last = (gl, gc, src_line, src_col)
    return last


def module_end_artifacts(v8_dir, marker):
    """{source file path: (line, column)} of the place each compiled module's unmapped tail is reported at."""
    found = {}
    for f in glob.glob(os.path.join(v8_dir, "*.json")):
        d = json.load(open(f, encoding="utf-8"))
        cache = d.get("source-map-cache") or {}
        for r in d["result"]:
            e = cache.get(r["url"])
            if marker not in r["url"] or not e or not e.get("lineLengths"): continue
            lm = last_mapping(e["data"]["mappings"])
            if not lm: continue
            starts, o = [], 0
            for n in e["lineLengths"]: starts.append(o); o += n + 1
            for fn in r["functions"]:
                for x in fn["ranges"]:
                    if x["count"]: continue
                    line = max(i for i, s in enumerate(starts) if s <= x["startOffset"])
                    if (line, x["startOffset"] - starts[line]) > lm[:2]:
                        found[r["url"].replace("file://", "")] = (lm[2] + 1, lm[3])
    return found


# Q156 (docs/decisions/method.md, "A generator G5 cannot reseed"): conformance G5 draws fresh seeds by setting
# ORACLE_SEED_SALT, which `rng` of tools/cm6/oracle-lib.ts reads. A generator that draws from Math.random, or from a
# PRNG of its own that does not read the salt, writes the same draws under every salt and G5 finds nothing new in it.
# The check reads each generator of order.json and the local modules it imports, comments removed.
OWN_PRNG = re.compile(r"Math\.imul|\b0x[0-9a-fA-F]+n\b|\b\d{6,}n\b|getRandomValues|randomInt|randomBytes|randomUUID")
LOCAL_IMPORT = re.compile(r"""^\s*import\b[^;]*?from\s+["'](\.{1,2}/[^"']+)["']""", re.M)


def code_of(path):
    """The source of a module with its comments removed (string literals kept as they are)."""
    out, i, src = [], 0, open(path, encoding="utf-8").read()
    while i < len(src):
        c = src[i]
        if c in "\"'`":
            j = i + 1
            while j < len(src) and src[j] != c: j += 2 if src[j] == "\\" else 1
            out.append(src[i:j + 1]); i = j + 1
        elif src.startswith("//", i): i = src.find("\n", i) if src.find("\n", i) >= 0 else len(src)
        elif src.startswith("/*", i): i = src.find("*/", i + 2) + 2 if src.find("*/", i + 2) >= 0 else len(src)
        else: out.append(c); i += 1
    return "".join(out)


def registered_tests(crate, pkg):
    """The cases cm6's runner registers for the package's test files, run none (tools/cm6/run_tests.ts --list, in a copy
    of the harness that holds the tests: tools/oracle_patch.py `patched` with an empty patch)."""
    sys.path.insert(0, os.path.join(ROOT, "tools"))
    import oracle_patch
    empty = os.path.join(ROOT, ".scratch", "spec-check-empty.patch")
    open(empty, "w").close()
    ts = oracle_patch.patched(crate, "tests-list", patch=empty, name="tests-list", wait=True)
    r = subprocess.run(["npx", "--yes", "tsx", "--tsconfig", ts, os.path.join("tools", "cm6", "run_tests.ts"),
                        os.path.join(os.path.dirname(ts), "cm6", pkg, "test"), "--list"], cwd=ROOT, capture_output=True, text=True, timeout=1800)
    oracle_patch.release(os.path.dirname(ts))
    if r.returncode: sys.exit(f"tools/cm6/run_tests.ts --list did not run: {r.stderr[-800:]}")
    return [json.loads(l) for l in r.stdout.split("\n") if l.startswith("{")]


_line_maps = {}
def mirror_site(at, pkg):
    """A throw site "mirrors/cm6/<p>/src/<file>:<line>" whose line is that of the harness copy
    (.harness/<pkg>/cm6/<p>/src/<file>), with the line of the mirror's file instead; a line a patch added, which the
    mirror has not, is given as ".harness/<pkg>/cm6/<p>/src/<file>:<line> (patched)"; unchanged when either file is missing."""
    m = re.match(r"mirrors/cm6/(.+):(\d+)$", at or "")
    if not m: return at
    h, mir = os.path.join(ROOT, ".harness", pkg, "cm6", m[1]), os.path.join(ROOT, "mirrors", "cm6", m[1])
    if not (os.path.exists(h) and os.path.exists(mir)): return at
    if (h, mir) not in _line_maps:
        a, b = open(mir, encoding="utf-8").read().split("\n"), open(h, encoding="utf-8").read().split("\n")
        lm = {}
        for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
            for k in range(blk.size): lm[blk.b + k + 1] = blk.a + k + 1
        _line_maps[(h, mir)] = lm
    n = _line_maps[(h, mir)].get(int(m[2]))
    return f"mirrors/cm6/{m[1]}:{n}" if n else f".harness/{pkg}/cm6/{m[1]}:{m[2]} (patched)"


def seed_sources(oracle_dir, chunks):
    """{chunk/file: (kind, why)} for every generator of order.json: kind is harness, own-salted, none, math-random or
    own-unsalted (the last two fail), read over the file and the local modules it imports, transitively."""
    res = {}
    for c, files in chunks.items():
        for f in files:
            path = os.path.join(oracle_dir, c, f)
            if not os.path.exists(path): continue
            seen, todo, code = set(), [path], {}
            while todo:
                q = os.path.normpath(todo.pop())
                if q in seen or not os.path.exists(q): continue
                seen.add(q); code[q] = code_of(q)
                for m in LOCAL_IMPORT.findall(code[q]):
                    t = os.path.join(os.path.dirname(q), m)
                    todo += [t] if t.endswith(".ts") else [t + ".ts", os.path.join(t, "index.ts")]
            rel = lambda q: os.path.relpath(q, oracle_dir)
            rnd = [rel(q) for q, t in code.items() if "Math.random" in t]
            own = [(rel(q), OWN_PRNG.search(t).group(0)) for q, t in code.items() if OWN_PRNG.search(t)]
            salted = any("ORACLE_SEED_SALT" in t for t in code.values())
            harness = any(re.search(r"\brng\s*\(", t) and "@harness/lib" in t for t in code.values())
            key = f"{c}/{f}"
            if rnd: res[key] = ("math-random", "in " + ", ".join(rnd))
            elif own and not salted: res[key] = ("own-unsalted", "; ".join(f"{q}: {m}" for q, m in own))
            elif own: res[key] = ("own-salted", "")
            elif harness: res[key] = ("harness", "")
            else: res[key] = ("none", "")
    return res


def rows(path):
    with open(path, encoding="utf-8") as f:
        return [json.loads(l) for l in f.read().split("\n") if l.strip()]  # split on \n only: raw U+2028 in strings


def browser_coverage(work, cov, files, pkg):
    """The coverage of the browser chunks (tools/cm6/browser.ts writes it as coverage-browser-*.json), one istanbul
    report per page bundle: its script is the bundle, so c8 filters it after the source map (--exclude-after-remap).
    c8 merges the V8 data of one script exactly (@bcoe/v8-coverage, by offsets), but it merges the reports of several
    scripts through istanbul-lib-coverage, whose mergeProp gives a range one script lists and another does not the hits
    of the other's nearest container: over the eight bundles of `input`'s generators other than gen-mut.ts it gave the
    never-run `mods.shiftKey = false` (mirrors/cm6/view/src/input.ts:179) 77 where the raw counts sum to 0 (M126). So
    each bundle gets a c8 run of its own, and merge_coverage joins them."""
    groups = collections.defaultdict(list)
    for f in files:
        d = json.load(open(os.path.join(cov, f), encoding="utf-8"))
        groups[tuple(sorted({r["url"] for r in d["result"]}))].append(f)
    def one(i, fs):
        bdir, bout = f"{cov}-browser-{i}", os.path.join(work, f"cov-report-browser-{i}")
        shutil.rmtree(bdir, ignore_errors=True); os.makedirs(bdir)
        for f in fs: shutil.move(os.path.join(cov, f), os.path.join(bdir, f))
        subprocess.run(["npx", "--yes", "c8@10", "report", "--temp-directory", bdir, "--reporter=json", "--report-dir", bout,
                        "--exclude-after-remap", "--allowExternal", "--include", f"**/cm6/{pkg}/src/**"],
                       cwd=work, capture_output=True, text=True, timeout=900)
        rep = json.load(open(os.path.join(bout, "coverage-final.json"), encoding="utf-8"))
        if rep and not any(d["f"] for d in rep.values()):
            # what c8 gives when the source map's sources do not pass its filter: every line reached, no function
            sys.exit("browser coverage: no function in any file; are the bundle's source-map sources absolute?")
        return rep
    import concurrent.futures
    with concurrent.futures.ThreadPoolExecutor(4) as ex:
        return list(ex.map(lambda a: one(*a), enumerate(groups[k] for k in sorted(groups))))


def merge_coverage(reports):
    """One istanbul report from several, each exact for its scripts (Node's, one c8 run whose processes load each file
    at one URL; a page bundle's, browser_coverage), whose statement and branch ids differ (M126). A statement is its
    line, reached when any report reaches it; c8 counts a line from a range that spans it whole, so a line that holds a
    never-run part (an unbraced `if` body, the right side of `&&`) still counts as run, and only the branch shows it. A
    branch is a range of the source, its start and its end (an `if` body and the code after it can start at one place).
    Its count in a report that lists it is that report's. A report that does not list it runs it where that report's
    innermost range holding it ran, unless that range's ranges of count 0 cover it whole: V8 omits a nested range whose
    count is its enclosing range's, and every range inside one never run. A function's ranges count, its own among them
    (c8 lists it as a branch when V8 gave the function block counts, and only as a function when V8 never compiled it,
    as in a bundle that holds the class but never calls the method); no range holding it counts 0. A range is reached
    when any report reaches it. Only whether a count is 0 is read later; a reached range's count is not a count of runs.
    c8 maps a range's ends to the last source mapping at or before them, so the two arms of a conditional can map to
    ranges that cross (mirrors/cm6/view/src/domchange.ts:94 in `input`'s bundles): a part of a range that such a
    crossing range of count 0 leaves uncovered counts as run, which was right at each such range read against the raw
    counts (the arm ran there). Returns the report and the number of ranges reached only so: a reader of coverage
    samples those against the raw counts."""
    out, overlap = {}, 0
    for path in sorted(set().union(*reports)):
        ds = [r[path] for r in reports if path in r]
        lines, per, fns = {}, [], []
        for d in ds:
            for k, n in d["s"].items():
                line = d["statementMap"][k]["start"]["line"]
                lines[line] = lines.get(line, 0) + n
            rr = {}
            for k, counts in d["b"].items():
                for i, n in enumerate(counts):
                    loc = d["branchMap"][k]["locations"][i]
                    a, b = loc["start"], loc.get("end") or loc["start"]
                    key = ((a.get("line") or 0, a.get("column") or 0), (b.get("line") or 0, b.get("column") or 0))
                    rr[key] = rr.get(key, 0) + n
            per.append(rr)
            fr = {}
            for k, n in d.get("f", {}).items():
                loc = d["fnMap"][k]["loc"]
                key = ((loc["start"]["line"], loc["start"]["column"]), (loc["end"]["line"], loc["end"]["column"]))
                if key not in rr: fr[key] = fr.get(key, 0) + n
            fns.append(fr)
        keys = sorted(set().union(*per))
        total = {k: sum(rr.get(k, 0) for rr in per) for k in keys}
        for k in keys:
            if total[k]: continue
            for rr, fr in zip(per, fns):
                if k in rr: continue
                within = {**fr, **rr}
                held = [r for r in within if r[0] <= k[0] and k[1] <= r[1]]
                if not held: continue
                h = max(held, key=lambda r: (r[0], [-x for x in r[1]]))
                if not within[h]: continue
                # the ranges inside h that meet k, outermost first (V8's ranges nest): k runs in this report unless
                # ranges of count 0 among them cover it whole
                inside = sorted((r for r in within if r != h and h[0] <= r[0] and r[1] <= h[1] and r[0] < k[1] and k[0] < r[1]),
                                key=lambda r: (r[0], [-x for x in r[1]]))
                top = []
                for r in inside:
                    if not (top and top[-1][0] <= r[0] and r[1] <= top[-1][1]): top.append(r)
                if any(within[r] for r in top): total[k] += 1; break
                at = k[0]
                for r in top:
                    if r[0] > at: break
                    at = max(at, r[1])
                if at < k[1]:
                    overlap += any(r[0] < k[0] < r[1] < k[1] or k[0] < r[0] < k[1] < r[1] for r in top)
                    total[k] += within[h]; break
        sl = sorted(lines)
        out[path] = {"s": {str(i): lines[l] for i, l in enumerate(sl)},
                     "statementMap": {str(i): {"start": {"line": l}} for i, l in enumerate(sl)},
                     "b": {str(i): [total[k]] for i, k in enumerate(keys)},
                     "branchMap": {str(i): {"locations": [{"start": {"line": k[0][0], "column": k[0][1]},
                                                          "end": {"line": k[1][0], "column": k[1][1]}}]}
                                   for i, k in enumerate(keys)}}
    return out, overlap


def cited_sites(beh):
    """Every `<file>:<line>` a behavior's golden_note names in backticks: the reason of that coverage site."""
    return {m for b in beh for m in re.findall(r"`([^`\s]+:\d+)`", b.get("golden_note") or "")}


def golden_stale(beh, rawd, files, unreached):
    """The (behavior id, site) pairs where a behavior's golden_note names in backticks, by its whole path
    `mirrors/...:<line>`, a site of a file the run's coverage holds that the run leaves no site at, sorted. Such a
    note says no recorded run reaches the site (its reason of coverage, or the branch a partly reached behavior
    leaves), and a fixture added later, by any run, has made it untrue (M125, as M120 for the reason tables). A pair
    whose site is that of a `survived` row of a raw/<chunk>-mutants.jsonl whose golden_note names the behavior is
    left out: an unrecorded difference sits at a site fixtures reach. `unreached` holds (file, line) pairs."""
    unrecorded = set()
    for p in sorted(glob.glob(os.path.join(rawd, "*-mutants.jsonl"))):
        for r in rows(p):
            if r.get("outcome") == "survived" and r.get("golden_note"):
                unrecorded.add((r["golden_note"], f"{r['file']}:{r['line']}"))
    out = set()
    for b in beh:
        for s in re.findall(r"`(mirrors/[^`\s]+):(\d+)`", b.get("golden_note") or ""):
            site = f"{s[0]}:{s[1]}"
            if s[0] in files and (s[0], int(s[1])) not in unreached and (b["id"], site) not in unrecorded:
                out.add((b["id"], site))
    return sorted(out)


GOLDEN_STALE = ("a behavior's golden_note names in backticks a site this run reaches (M125): a note that says nothing"
                " reaches it is untrue, so correct the note and the behavior's text from the fixture that reaches it; a"
                " site the note only cites as evidence is written without backticks")


def coverage_entries(base):
    """The `<file>:<line>` entries of verification.md's `## Coverage` section, or None when it has none."""
    vp = os.path.join(base, "verification.md")
    vt = open(vp, encoding="utf-8").read() if os.path.exists(vp) else ""
    m = re.search(r"^## Coverage\s*$(.*?)(?=^## |\Z)", vt, re.M | re.S)
    return set(re.findall(r"`([^`\s]+:\d+)`", m.group(1))) if m else None


def scope_lines(u):
    """The line ranges of a unit of a chunk's scope: the unit's own, or, of a unit disposed DROP whose row has `kept`,
    those lines alone (tools/chunk_checks.py `kept`): the rest of it is left out, its reason the disposition."""
    return [tuple(x) for x in u.get("kept") or [(u["line"], u.get("end", u["line"]))]]


def dropped_sites(crate, chunks, sites):
    """For a crate with raw/functions.jsonl (None without it): the `<file>:<line>` of each site that no unit of any
    chunk's scope holds and a unit out of scope by a DROP holds (its own disposition in raw/units.jsonl, or every
    inventory row that reaches it disposed DROP: tools/chunk_checks.py `scope`). Its reason is that disposition, whose
    `reason` the row holds, and item 3's sample reads every DROP against its premise (specification.md §8). A site in
    no unit (a class field's initializer) or in a unit out of scope for another reason keeps its reason owed (M119)."""
    if not os.path.exists(os.path.join(ROOT, "docs", "parity", crate, "raw", "functions.jsonl")): return None
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import chunk_checks as cc
    d = cc.load(crate, next(iter(chunks)), None)
    disp = {r["id"]: r.get("disposition") for r in d["inv"]}
    held = collections.defaultdict(list)
    for c in chunks:
        for u in cc.scope(cc.load(crate, c, None), c)[0]: held[u["file"]] += scope_lines(u)
    def drop(u):
        ud = d["udisp"].get((u["file"], u["line"], u["symbol"]), {})
        return cc.dropped(ud.get("disposition")) or bool(u["reached_from"]) and all(cc.dropped(disp.get(r)) for r in u["reached_from"])
    byfile = collections.defaultdict(list)
    for u in d["units"]: byfile[u["file"]].append(u)
    out = set()
    for x in sites:
        f, l = x["file"], x["line"]
        if any(a <= l <= b for a, b in held.get(f, ())): continue
        if any(u["line"] <= l <= u.get("end", u["line"]) and drop(u) for u in byfile.get(f, ())): out.add(f"{f}:{l}")
    return out


def reason_sites(base):
    """The sites the rows of verification.md `## Coverage` tables give a reason for: a table whose header's third
    column is `reason` (an S4 entry: `| site | kind | reason | reported by |`), by each row's first cell. A table of
    another header (ferrum-state's `| site | kind | outcome | evidence |`, a record of how each site was settled) is
    not read: its sites are reached or dropped by design (M120)."""
    vp = os.path.join(base, "verification.md")
    if not os.path.exists(vp): return []
    m = re.search(r"^## Coverage\s*$(.*?)(?=^## |\Z)", open(vp, encoding="utf-8").read(), re.M | re.S)
    out, on = [], False
    for line in (m.group(1).splitlines() if m else ()):
        if not line.startswith("|"): on = False; continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) >= 3 and cells[2] == "reason": on = True; continue
        site = re.match(r"`([^`\s]+:\d+)`", cells[0])
        if on and site: out.append(site.group(1))
    return out


def coverage_stale(base, unreached):
    """The sites a reason table names that are not among the run's unreached sites, sorted (M120)."""
    return sorted(set(reason_sites(base)) - unreached)


def coverage_missing(base, keys, noted):
    """The sites of `keys` with neither an entry in verification.md's `## Coverage` section nor a golden_note naming
    them, sorted, and the failure line for them (None when there are none). A verification.md with no such section,
    or no verification.md, holds no entry: the check never passes because the file it reads is missing (M119)."""
    entries = coverage_entries(base)
    missing = sorted(keys - (entries or set()) - noted)
    if not missing: return missing, None
    where = "no `## Coverage` entry" if entries is not None else "no `## Coverage` section in verification.md (none written yet)"
    return missing, f"verification.md: {where}, and no golden_note naming them, for {len(missing)} sites: {missing[:10]}"


def main():
    if sys.argv[1:2] in (['-h'], ['--help']):  # the docstring is the usage (tools/README.md)
        print(__doc__)
        sys.exit(0)
    args = sys.argv[1:]
    if not args or args[0].startswith("-"):
        print(__doc__); return 2
    crate = args[0]; run = "--no-run" not in args
    ops_now = None   # the rows of raw/fixture-ops.jsonl this run computed (a --chunk run: its chunks' and the file's others)
    only = [args[i + 1] for i, a in enumerate(args) if a == "--chunk"]
    base = os.path.join(ROOT, "docs", "parity", crate)
    run_cov = None  # with --chunk and a run: (files the run's coverage holds, (file, line) it leaves unreached)
    if not os.path.exists(os.path.join(base, "oracle", "cm6", "order.json")):
        print(f"{crate}: no oracle/cm6/order.json yet (the S2 runs write it); for a chunk's skeleton join before then: python3 tools/chunk_checks.py {crate} <chunk> --no-text")
        return 2
    order = json.load(open(os.path.join(base, "oracle", "cm6", "order.json"), encoding="utf-8"))
    engines = order.get("engines", {})  # chunk -> "browser" (tools/cm6/browser.ts); absent: Node
    pkg, chunks = order["package"], order["chunks"]
    bad = []

    inv = rows(os.path.join(base, "raw", "inventory.jsonl"))
    # before S3 joins them (a crate whose S2 writes a file per chunk, ferrum-view's plan "S2: the chunks"), a chunk's
    # behaviors and its filled test rows are in raw/<chunk>-behaviors.jsonl and raw/<chunk>-tests.jsonl; a chunk's
    # test row replaces the row of raw/tests.jsonl with its id
    def opt(name): p = os.path.join(base, "raw", name); return rows(p) if os.path.exists(p) else []
    import chunk_checks as cc
    rawd = os.path.join(base, "raw")
    # before anything that takes time: `kept` refuses a range that holds no branch entry, and only the coverage part read it
    fn = {(r["file"], r["line"], r["symbol"]): r for r in opt("functions.jsonl")}
    for r in opt("units.jsonl"):
        if r.get("kept"): cc.kept(fn[r["file"], r["line"], r["symbol"]], r["kept"])
    # after tools/spec_join.py the chunks' rows are in the joined files with their `chunk`, read per chunk as before
    def base_rows(kind): return [r for r in opt(f"{kind}.jsonl") if "chunk" not in r]
    beh = base_rows("behaviors")
    owner = {}  # a row of a chunk's own file (by the row, not its id) -> that chunk: its fixture ids without a "chunk:" prefix are that chunk's
    for c in chunks:
        for b in cc.chunk_rows(rawd, c, "behaviors"): beh.append(b); owner[id(b)] = c
    filled = {t["id"]: t for c in chunks for t in cc.chunk_rows(rawd, c, "tests")}
    tests = [filled.pop(t["id"], t) for t in opt("tests.jsonl")] + list(filled.values())
    specified = set(chunks) & set(cc.chunks_of(rawd, "behaviors"))
    per_chunk = bool(specified) and not base_rows("behaviors")
    # the whole check holds each chunk to what --chunk does, less the text classes (a chunk's run replays for them): a
    # unit that comes back in one chunk's scope changes what another chunk's contracts row may name in its `via`
    if not only and os.path.exists(os.path.join(rawd, "functions.jsonl")):
        for c in chunks:
            if c in specified: bad += cc.check(crate, c, text=False)
    # with per-chunk files, a chunk whose (b) run has not written its fixtures yet has none, unless --chunk names it
    fx = {c: rows(os.path.join(base, "fixtures", c + ".jsonl")) if not per_chunk or (only and c in only)
          or os.path.exists(os.path.join(base, "fixtures", c + ".jsonl")) else [] for c in chunks}
    # with per-chunk files and --chunk, the behavior checks read the named chunks' behaviors and fixtures; ids, the
    # fixtures' citations and their chunk prefixes are resolved against every chunk
    mine = (lambda b: owner.get(id(b)) in only) if per_chunk and only else (lambda b: True)
    mine_c = (lambda c: c in only) if per_chunk and only else (lambda c: True)
    print(f"rows: inventory {len(inv)}, behaviors {len(beh)}, tests {len(tests)}, fixtures "
          + ", ".join(f"{c} {len(v)}" for c, v in fx.items()) + f" (total {sum(map(len, fx.values()))})")
    print("dispositions:", dict(collections.Counter(r.get("disposition") for r in inv)))

    def dup(name, ids):
        d = [i for i, n in collections.Counter(ids).items() if n > 1]
        if d: bad.append(f"duplicate ids in {name}: {d[:10]}")
    dup("inventory", [r["id"] for r in inv]); dup("behaviors", [r["id"] for r in beh if mine(r)]); dup("tests", [r["id"] for r in tests])
    for c, v in fx.items():
        if mine_c(c): dup(f"fixtures/{c}", [r["id"] for r in v])

    chunk_of = {r["id"]: r.get("chunk") for r in inv}
    by_item = collections.Counter(b["item_id"] for b in beh)
    scope = [r for r in inv if not str(r.get("disposition", "")).startswith("DROP")]
    if per_chunk:  # only the chunks written so far, and of them the ones named with --chunk
        scope = [r for r in scope if r.get("chunk") in specified and (not only or r.get("chunk") in only)]
    no_beh = [r["id"] for r in scope if not by_item[r["id"]]]
    if no_beh: bad.append(f"{len(no_beh)} in-scope items without behaviors: {no_beh[:10]}")
    beh_ids = {b["id"] for b in beh}
    fx_ids = {c: {r["id"] for r in v} for c, v in fx.items()}
    no_fx, dangling = [], []
    for b in beh:
        if not mine(b): continue
        if not b.get("fixtures") and not b.get("golden_note"): no_fx.append(b["id"])
        c = owner.get(id(b)) or chunk_of.get(b["item_id"])
        for f in b.get("fixtures") or []:
            fid, fc = (f.split(":")[1], f.split(":")[0]) if ":" in f else (f, c)
            if fid not in fx_ids.get(fc, ()): dangling.append(f"{b['id']}->{f}")
    if no_fx: bad.append(f"{len(no_fx)} behaviors with neither fixtures nor golden_note: {no_fx[:10]}")
    if dangling: bad.append(f"{len(dangling)} fixture ids cited by behaviors that do not exist: {dangling[:10]}")
    # A behavior row's fixtures and a fixture's behaviors are one relation written twice: the replayer and
    # tools/impl_check.py report per behavior through the fixture's list, a reader of the row through the row's.
    fx_beh = {(c, r["id"]): set(r.get("behaviors", [])) for c, v in fx.items() for r in v}
    row_fx = collections.defaultdict(set)
    for b in beh:
        for f in b.get("fixtures") or []:
            row_fx[b["id"]].add((f.split(":")[0], f.split(":")[1]) if ":" in f else (owner.get(id(b)) or chunk_of.get(b["item_id"]), f))
    mine_ids = {b["id"] for b in beh if mine(b)}
    not_back = [f"{b}->{c}:{i}" for b, s in row_fx.items() if b in mine_ids for c, i in sorted(s) if (c, i) in fx_beh and b not in fx_beh[(c, i)]]
    not_listed = [f"{c}:{i}->{b}" for (c, i), s in fx_beh.items() if mine_c(c) for b in sorted(s) if b in beh_ids and (c, i) not in row_fx[b]]
    if not_back: bad.append(f"{len(not_back)} fixtures a behavior row lists that do not name the behavior: {not_back[:10]}")
    if not_listed:
        # a run writes only its own chunk's rows, so a fixture naming another chunk's behavior cannot be listed by it
        # (2026-12-25, three S4 matchers met it): the failure says so where it is met
        other = [x for x in not_listed if x.rsplit("->", 1)[1] not in mine_ids]
        bad.append(f"{len(not_listed)} fixtures naming a behavior whose row does not list them: {not_listed[:10]}"
                   + (f"; {len(other)} of them name another chunk's behavior, whose row this chunk's run does not write: a fixture's"
                      f" behaviors names only its chunk's own (an S4 matcher puts another chunk's in the blind entry's settled.behaviors)" if other else ""))
    orphan = [f"{c}:{r['id']}->{b}" for c, v in fx.items() if mine_c(c) for r in v for b in r.get("behaviors", []) if b not in beh_ids]
    if orphan: bad.append(f"{len(orphan)} behavior ids cited by fixtures that do not exist: {orphan[:10]}")
    unclassified = [t["id"] for t in tests if not t.get("class") and (not per_chunk or t["id"] in {x["id"] for c in specified if not only or c in only for x in cc.chunk_rows(rawd, c, "tests")})]
    if unclassified: bad.append(f"{len(unclassified)} test cases without a class: {unclassified[:10]}")
    # The test cases cm6's runner registers against the test rows (M104, the plan's T6): a loop or helper of a test
    # file registers one case per it() call, each with that call's line; a row is (file, line, describe, name).
    # On the whole crate only: a --chunk run's rows are part of a catalog other chunks fill too.
    if not only and os.path.isdir(os.path.join(ROOT, "mirrors", "cm6", pkg, "test")):
        reg = registered_tests(crate, pkg)
        key = lambda t: (t["file"].split("/")[-1], t["line"], t["describe"] or "", t["name"])
        have, want = collections.Counter(map(key, tests)), collections.Counter(map(key, reg))
        no_row, no_case = sorted((want - have).elements()), sorted((have - want).elements())
        print(f"test cases cm6's runner registers: {len(reg)}; test rows {len(tests)}; registered with no row {len(no_row)}; "
              f"rows no registered case matches {len(no_case)}")
        if no_row: bad.append(f"{len(no_row)} registered test cases with no row (file, line, describe, name): {no_row[:10]}")
        if no_case: bad.append(f"{len(no_case)} test rows no registered case matches: {no_case[:10]}")

    on_disk = {c: sorted(f for f in os.listdir(os.path.join(base, "oracle", "cm6", c)) if f.endswith(".ts"))
               for c in chunks if os.path.isdir(os.path.join(base, "oracle", "cm6", c))}
    for c, files in chunks.items():
        if not mine_c(c): continue  # --chunk: another chunk's generator may still be being written by its own run
        missing = [f for f in files if f not in on_disk.get(c, [])]
        if missing: bad.append(f"order.json names generators that do not exist in {c}: {missing} (a generator a run is to write"
                               f" fails here until that run writes it)")
    # M129: every run writes order.json, and an edit meant for one chunk's line can land on another's, which the check
    # above skips under --chunk. Of every chunk: no generator named twice; and of another chunk than the run's, each
    # name a file of its directory (a run writes a generator before it names it) and the list at HEAD kept as its start
    # (runs only append). A run's own chunk is checked by regenerating its fixtures.
    head = subprocess.run(["git", "show", f"HEAD:docs/parity/{crate}/oracle/cm6/order.json"], cwd=ROOT, capture_output=True, text=True)
    at_head = json.loads(head.stdout).get("chunks", {}) if head.returncode == 0 else {}
    for c, files in chunks.items():
        twice = sorted(f for f, k in collections.Counter(files).items() if k > 1)
        if twice: bad.append(f"order.json names generators of {c} more than once: {twice}")
        if mine_c(c): continue
        absent = [f for f in files if f not in on_disk.get(c, [])]
        was = at_head.get(c, [])
        if absent or files[:len(was)] != was:
            bad.append(f"order.json's list of {c}, a chunk this run does not check, changed: {f'names no file {absent}; ' if absent else ''}"
                       f"at HEAD {was}, now {files} (a run writes only its own chunk's line and appends to it, M129)")
    # The files of a chunk's oracle directory name in their comments the files they write and read: each such path
    # exists (an interpreter's header kept naming raw/<c>-positions.jsonl after the S4 join made it raw/positions.jsonl).
    # A path under docs/ is from the repository root; a bare raw/, fixtures/ or oracle/ path is from the crate's
    # directory. A file a run is to write fails here until that run writes it, as order.json's generators do.
    stale = []
    for c in chunks:
        if not mine_c(c): continue
        for f in on_disk.get(c, []):
            for i, l in enumerate(open(os.path.join(base, "oracle", "cm6", c, f), encoding="utf-8").read().split("\n"), 1):
                if not l.lstrip().startswith("//"): continue
                for m in re.finditer(r"(?<![\w/.-])(docs/[\w./-]+|(?:raw|fixtures|oracle)/[\w./-]+)", l):
                    p = m.group(1).rstrip(".")
                    if "." not in os.path.basename(p): continue   # a directory or a pattern, not a file
                    if not os.path.exists(os.path.join(ROOT if p.startswith("docs/") else base, p)):
                        stale.append(f"oracle/cm6/{c}/{f}:{i} {p}")
    print(f"paths named in the comments of the chunks' oracle files that do not exist: {len(stale)}")
    if stale: bad.append(f"{len(stale)} paths named in oracle comments do not exist: {stale[:12]}")
    seeds = seed_sources(os.path.join(base, "oracle", "cm6"), chunks)
    n = collections.Counter(k for k, _ in seeds.values())
    print(f"seeds (Q156): {len(seeds)} generators; {n['harness']} draw from rng of @harness/lib, {n['own-salted']} from a "
          f"PRNG of their own that reads ORACLE_SEED_SALT, {n['none']} draw from no PRNG; {n['math-random']} from "
          f"Math.random, {n['own-unsalted']} from a PRNG of their own that does not read the salt")
    for g, (k, why) in sorted(seeds.items()):
        if k in ("math-random", "own-unsalted"):
            bad.append(f"{g} draws from {'Math.random' if k == 'math-random' else 'a PRNG of its own'} ({why}): "
                       "conformance G5 cannot reseed it (tools/oracle_fresh.py sets ORACLE_SEED_SALT)")

    if "--same-outputs-as" in args:
        ref = args[args.index("--same-outputs-as") + 1]
        for c in chunks:
            rel = f"docs/parity/{crate}/fixtures/{c}.jsonl"
            old = subprocess.run(["git", "show", f"{ref}:{rel}"], cwd=ROOT, capture_output=True).stdout.decode("utf-8")
            was = {r["id"]: r for r in (json.loads(l) for l in old.split("\n") if l.strip())}
            now = {r["id"]: r for r in fx[c]}
            exact, n = [0], collections.Counter()
            wrapped = [0]
            sites = [0]
            def no_site(v):
                # Q59: an error object ({name, message, site}) no longer holds the line of cm6's source that threw.
                if isinstance(v, list): return [no_site(x) for x in v]
                if not isinstance(v, dict): return v
                e = v.get("error")
                if isinstance(e, dict) and set(e) == {"name", "message", "site"}:
                    sites[0] += 1; v = {**v, "error": {k: x for k, x in e.items() if k != "site"}}
                return {k: no_site(x) for k, x in v.items()}
            def same_output(w, v):
                # The language writes every output as {"ok": value} or {"error": …}; an older output written bare
                # is the same output when the new one is exactly {"ok": <it>} (counted).
                bare = not (isinstance(w, dict) and len(w) == 1 and next(iter(w)) in ("ok", "error", "timeout"))
                if bare and isinstance(v, dict) and list(v) == ["ok"] and same_value(w, v["ok"], exact):
                    wrapped[0] += 1; return True
                return same_value(w, v, exact)
            diff = [i for i in sorted(set(was) | set(now)) if i not in was or i not in now
                    or any(was[i].get(k) != now[i].get(k) for k in ("item_id", "behaviors"))
                    or any(isinstance(d, dict) and "site" in d.get("error", ()) for d in dicts(now[i].get("output")))
                    or not same_output(no_site(old_forms(was[i].get("output"), n)), old_forms(now[i].get("output"), n))]
            print(f"outputs of {c} against {ref}: {len(now)} fixtures, {len(diff)} differ, {exact[0]} values now exact, "
                  f"{wrapped[0]} now wrapped in ok, {sites[0]} errors without the site they had")
            if diff: bad.append(f"fixtures/{c}.jsonl differs from {ref} in id, item, behaviors or output: {diff[:10]}")

    # A value written in the input may reach the output only through the op `label`: a variable a `data` step binds
    # is never referenced by `out` (an expected value would then pass without cm6 producing it).
    def walk(v, f):
        if isinstance(v, dict):
            f(v)
            for x in v.values(): walk(x, f)
        elif isinstance(v, list):
            for x in v: walk(x, f)
    for c, v in fx.items():
        data_out, labels = [], collections.Counter()
        for r in v:
            i = r["input"]
            if not isinstance(i, dict): continue
            bound, used = set(), set()
            walk(i.get("steps"), lambda d: bound.add(d["as"]) if d.get("op") == "data" and "as" in d else None)
            walk(i, lambda d: labels.update([d.get("text")]) if d.get("op") == "label" else None)
            walk(i.get("out"), lambda d: used.add(d["$"]) if set(d) == {"$"} else None)
            if bound & used or i.get("op") in ("data", "label"): data_out.append(r["id"])
        print(f"values of {c} written in the input: {len(data_out)} fixtures give `out` a `data` value; "
              f"labels: {dict(labels) or 'none'}")
        if data_out: bad.append(f"fixtures/{c}.jsonl: {len(data_out)} fixtures give `out` a value of a `data` step: {data_out[:10]}")

    for c, v in fx.items():
        n = collections.Counter()
        for r in v: old_forms([r["input"], r["output"]], n)
        print(f"older encodings of {c}: {dict(n) or 'none'}")

    if run:
        todo = [c for c in chunks if not only or c in only]
        out = subprocess.run(["npx", "--yes", "tsx", "--tsconfig", os.path.join(".harness", pkg, "tsconfig.json"),
                              os.path.join("tools", "cm6", "replay.ts"), crate, *todo],
                             cwd=ROOT, capture_output=True, text=True, timeout=3600)
        throw_rows = collections.defaultdict(set)   # "mirrors/…/file.ts:line" -> the fixtures its rows list
        # raw/throws.jsonl, and before S3 joins them each chunk's raw/<chunk>-throws.jsonl, whose fixture ids without
        # a "chunk:" prefix are that chunk's
        for t in base_rows("throws"): throw_rows[t["cm6"].split(" ")[0]].update(t.get("fixtures", []))
        for c in chunks:
            for t in cc.chunk_rows(rawd, c, "throws"): throw_rows[t["cm6"].split(" ")[0]].update(f if ":" in f else f"{c}:{f}" for f in t.get("fixtures", []))
        reps = {}
        for l in out.stdout.split("\n"):
            if l.startswith("{"): r = json.loads(l); reps[r["chunk"]] = r
        ops_path = os.path.join(base, "raw", "fixture-ops.jsonl")
        ops = [r for r in (rows(ops_path) if os.path.exists(ops_path) else []) if r["chunk"] in chunks and r["chunk"] not in todo]
        for c in todo:
            r = reps.get(c) or {"error": "replay did not report: " + (out.stderr or out.stdout)[-300:]}
            if "error" in r:
                print(f"replay of {c}: not run: {r['error']}"); bad.append(f"replay of {c}: {r['error']}"); continue
            counts = [("differ", "outputs differ"), ("unreadFixtures", "have keys nothing read"), ("lateFixtures", "have keys read after their op returned"), ("descriptiveText", "hold call text under a descriptive key"),
                      ("literalOut", "have a literal in out"), ("noCm6Op", "run no op of kind api or internal")]
            n = {k: r[k] if isinstance(r[k], int) else len(r[k]) for k, _ in counts}
            print(f"replay of {c}: {r['fixtures']} fixtures; " + "; ".join(f"{n[k]} {t}" for k, t in counts)
                  + f"; ops without kinds {len(r['opsWithoutKinds'])}, not named in the header {len(r['opsNotInHeader'])}; "
                  + f"files with eval or Function {len(r['evalUse'])}")
            for k, t in counts:
                if n[k]: bad.append(f"replay of {c}: {n[k]} fixtures {t}: {dict(sorted(r['unread'].items())[:20]) if k == 'unreadFixtures' else dict(sorted(r['late'].items())[:20]) if k == 'lateFixtures' else r[k][:10]}"
                                    + (f" (both outputs of each: .scratch/replay-differ/{crate}-{c}.jsonl, M130)" if k == "differ" else ""))
            # Where each uncaught throw came from, against the throw facts: the site is not in the output (Q59).
            # the site's line is the harness copy's: map it to the mirror's, which the rows cite (an adopted patch
            # loaded by setup_harness --patches shifts the lines after its hunks)
            th = {i: mirror_site(at, pkg) for i, at in r.get("thrown", {}).items()}
            no_row = sorted(i for i, at in th.items() if at not in throw_rows)
            unlisted = sorted(i for i, at in th.items() if at in throw_rows and f"{c}:{i}" not in throw_rows[at])
            print(f"uncaught throws of {c}: {len(th)} fixtures; {len(no_row)} thrown at no row of raw/throws.jsonl; "
                  f"{len(unlisted)} at a row that does not list the fixture")
            if no_row: bad.append(f"replay of {c}: {len(no_row)} fixtures end in a throw at no row of raw/throws.jsonl: "
                                  f"{[(i, th[i] or 'outside cm6') for i in no_row[:10]]}")
            for k, t in (("opsWithoutKinds", "ops without kinds"), ("opsNotInHeader", "ops not named in the header"), ("evalUse", "files with eval or Function")):
                if r[k]: bad.append(f"replay of {c}: {len(r[k])} {t}: {r[k][:12]}")
            ops += [{"chunk": c, **o} for o in r["ops"]]
        order_of = {c: i for i, c in enumerate(chunks)}
        ops_now = sorted(ops, key=lambda o: (order_of[o["chunk"]], o["op"]))
        if only:   # M117: runs of several chunks overlap, and the file is every chunk's; only the full run writes it
            print("raw/fixture-ops.jsonl: not written by a --chunk run (the full run writes it)")
        else:
            with open(ops_path, "w", encoding="utf-8") as f:
                for o in ops_now: f.write(json.dumps(o, ensure_ascii=False) + "\n")


        work = os.path.join(ROOT, ".scratch", "spec-check" + "".join("-" + c for c in only))  # one per --chunk set: runs for different chunks may overlap
        sys.path.insert(0, os.path.join(ROOT, "tools"))
        from oracle_patch import hold
        hold(work)
        shutil.rmtree(work, ignore_errors=True); os.makedirs(os.path.join(work, "docs", "parity"))
        shutil.copytree(base, os.path.join(work, "docs", "parity", crate))
        shutil.copytree(os.path.join(ROOT, "tools"), os.path.join(work, "tools"))
        for link in (".harness", "mirrors"):
            os.symlink(os.path.join(ROOT, link), os.path.join(work, link))
        cov = os.path.join(work, "v8"); env = dict(os.environ, NODE_V8_COVERAGE=cov)
        tsconfig = os.path.join(".harness", pkg, "tsconfig.json")
        for c, files in chunks.items():
            if only and c not in only: continue
            for f in files:
                p = subprocess.run(["npx", "--yes", "tsx", "--tsconfig", tsconfig,
                                    os.path.join("docs", "parity", crate, "oracle", "cm6", c, f)],
                                   cwd=work, env=env, capture_output=True, text=True, timeout=1800)
                if p.returncode: bad.append(f"generator {c}/{f} failed: {(p.stderr or p.stdout)[-300:]}")
            a = open(os.path.join(base, "fixtures", c + ".jsonl"), "rb").read()
            b = open(os.path.join(work, "docs", "parity", crate, "fixtures", c + ".jsonl"), "rb").read()
            if engines.get(c) == "browser":
                # a browser chunk: the build of the browser is recorded (engine.browser, engine.platform.chrome_version) and compared apart, so that
                # another build fails exactly when an output or the data its outputs depend on change
                builds = set()
                def unbuilt(raw):
                    out = []
                    for l in raw.decode("utf-8").split("\n"):
                        if not l.strip(): out.append(l); continue
                        r = json.loads(l); e = r.get("input", {}).get("engine") if isinstance(r.get("input"), dict) else None
                        if isinstance(e, dict) and "browser" in e:
                            # the build and what follows from it alone: cm6's chrome_version is the major of the user
                            # agent tools/cm6/browser.ts sets from the build
                            v = (e.get("platform") or {}).pop("chrome_version", None)
                            builds.add(e.pop("browser") + (f" (chrome_version {v})" if v is not None else ""))
                        out.append(json.dumps(r, ensure_ascii=False))
                    return "\n".join(out).encode("utf-8")
                a, b = unbuilt(a), unbuilt(b)
                print(f"browser builds of {c}: {sorted(builds)}" + (" (the committed fixtures and this run differ in build only)" if len(builds) > 1 and a == b else ""))
            print(f"regenerated {c}: {'identical' if a == b else 'DIFFERENT'}")
            if a != b: bad.append(f"fixtures/{c}.jsonl is not what its generators write, in the order of order.json (a fixture's"
                                  f" id, item, behaviors and output are its generator's: change the generator and run it again from"
                                  f" fixtures/{c}.jsonl cut back to the line before its first id, never the file by hand)")
        src = os.path.join(ROOT, ".harness", pkg, "cm6", pkg, "src")
        out = os.path.join(work, "cov-report")
        subprocess.run(["npx", "--yes", "c8@10", "report", "--temp-directory", cov, "--reporter=json", "--report-dir", out,
                        "--exclude-after-remap=false", "--allowExternal", "--include", f"**/cm6/{pkg}/src/**"],
                       cwd=work, capture_output=True, text=True, timeout=900)
        report = json.load(open(os.path.join(out, "coverage-final.json"), encoding="utf-8"))
        browser = [f for f in os.listdir(cov) if f.startswith("coverage-browser-")] if os.path.isdir(cov) else []
        if browser:
            report, overlap = merge_coverage([report] + browser_coverage(work, cov, browser, pkg))
            print(f"coverage merged from Node's report and one per page bundle; ranges counted run beside a crossing"
                  f" range of count 0: {overlap}")
        sites, dropped = [], 0
        artifacts = module_end_artifacts(cov, f"/cm6/{pkg}/src/")
        for path, d in sorted(report.items()):
            name = os.path.relpath(path, src)
            mirror = f"mirrors/cm6/{pkg}/src/{name}"
            unreached = sorted({d["statementMap"][k]["start"]["line"] for k, n in d["s"].items() if not n})
            miss_b = 0
            for k, counts in d["b"].items():
                for i, n in enumerate(counts):
                    if not n:
                        miss_b += 1
                        loc = d["branchMap"][k]["locations"][i]["start"]
                        if (loc.get("line"), loc.get("column")) == artifacts.get(path): dropped += 1
                        elif loc.get("line", 0) > 1: sites.append({"file": mirror, "kind": "branch", "line": loc["line"]})
            for line in unreached: sites.append({"file": mirror, "kind": "line", "line": line})
            print(f"coverage {name}: lines unreached {len(unreached)} of {len(d['s'])}, branches unreached {miss_b}")
        run_cov = ({f"mirrors/cm6/{pkg}/src/{os.path.relpath(p, src)}" for p in report}, {(x["file"], x["line"]) for x in sites})
        stale_gn = golden_stale([b for b in beh if mine(b)], os.path.join(base, "raw"), *run_cov)
        print(f"golden_note sites this run reaches: {len(stale_gn)}")
        if stale_gn: bad.append(f"{GOLDEN_STALE}: {[f'{i} `{s}`' for i, s in stale_gn][:10]}")
        if not only: run_cov = None
        if not only:
            with open(os.path.join(base, "raw", "coverage.jsonl"), "w", encoding="utf-8") as f:
                for s in sites: f.write(json.dumps(s) + "\n")
            print(f"wrote raw/coverage.jsonl: {len(sites)} unreached sites; {dropped} dropped as the unmapped end of a compiled module")
            noted = cited_sites(beh)
            keys = {f"{x['file']}:{x['line']}" for x in sites}
            print(f"coverage sites named by a behavior's golden_note: {len(keys & noted)}")
            out = dropped_sites(crate, chunks, sites)
            if out is not None:
                print(f"coverage sites inside a unit disposed DROP and no unit in scope, their reason its disposition: {len(out)}")
                keys -= out
            missing, fail = coverage_missing(base, keys, noted)
            print(f"coverage sites without an entry in verification.md or a golden_note: {len(missing)}")
            if fail: bad.append(fail)
            stale = coverage_stale(base, {f"{x['file']}:{x['line']}" for x in sites})
            print(f"coverage sites a reason table of verification.md names that the run reaches: {len(stale)}")
            if stale: bad.append(f"verification.md `## Coverage`: a reason for sites the run now reaches, untrue (M120): {stale[:10]}")

    dp, rp, op = (os.path.join(base, "raw", n) for n in ("decisions.jsonl", "replay.jsonl", "fixture-ops.jsonl"))
    if os.path.exists(dp):
        for d in rows(dp):
            fl = d.get("fixtures") or []
            gone = [f for f in fl if ":" not in f or f.split(":")[1] not in fx_ids.get(f.split(":")[0], ())]
            if gone: bad.append(f"raw/decisions.jsonl {d['id']} lists fixtures that do not exist: {gone[:10]}")
            if len(set(fl)) != len(fl): bad.append(f"raw/decisions.jsonl {d['id']} lists a fixture twice")
    if ops_now is None and os.path.exists(op): ops_now = rows(op)
    if os.path.exists(rp) and ops_now is not None:
        how = {(r["chunk"], r["op"]): r.get("how") for r in rows(rp)}
        unknown = sorted(f"{c}/{o}" for (c, o), h in how.items() if h not in ("run", "test", "part", "identity", "fake", "none", "skip"))
        if unknown: bad.append(f"raw/replay.jsonl: unknown `how` for {unknown[:10]}")
        # an op only `harness` of a Node chunk is a computation of the program (ferrum-state's `let`, `slice`), which
        # the replayer's evaluator runs; in a browser chunk it can set what cm6 reads (a scroll, the focus, the visual
        # viewport) or read what cm6 drew, and the design decides it (M127)
        plain = lambda o: set(o["kinds"]) <= {"api"} or (set(o["kinds"]) <= {"harness"} and engines.get(o["chunk"]) != "browser")
        waiting = sorted(f"{o['chunk']}/{o['op']}" for o in ops_now if not plain(o) and (o["chunk"], o["op"]) not in how)
        print(f"ops not only api, nor only harness in a Node chunk, without a row of raw/replay.jsonl: {len(waiting)}" + (f" {waiting}" if waiting else ""))

        # the language's own cases (tools/cm6/lang-cases.ts): the reference of a replayer's evaluator
        lc = subprocess.run(["npx", "--yes", "tsx", "--tsconfig", os.path.join(".harness", pkg, "tsconfig.json"),
                             os.path.join("tools", "cm6", "lang-cases.ts"), "--check"], cwd=ROOT, capture_output=True, text=True, timeout=600)
        try: lr = json.loads(lc.stdout.strip().split("\n")[-1])
        except ValueError: lr = None
        if lr is None: bad.append(f"tools/cm6/lang-cases.ts did not run: {lc.stderr[-300:]}")
        else:
            print(f"language cases (tools/cm6/lang-cases.jsonl): {lr['cases']}, reproduced: {lr['same']}, ops of the language no case runs: {lr['unrun'] or 'none'}")
            if not lr["same"]: bad.append("tools/cm6/lang-cases.jsonl is not what tools/cm6/lang-cases.ts gives: run it without --check and commit the file")
            if lr["unrun"]: bad.append(f"ops of tools/cm6/program.ts that no case of tools/cm6/lang-cases.ts runs: {lr['unrun']}")

    # The two checks of an S2 run's chunk (tools/chunk_checks.py), for a crate whose S1 wrote raw/functions.jsonl;
    # without a run, the join alone (the text classes replay the chunk's fixtures)
    if only and os.path.exists(os.path.join(base, "raw", "functions.jsonl")):
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import chunk_checks
        for c in only: bad += chunk_checks.check(crate, c, text=run)
        cp = os.path.join(base, "raw", "coverage.jsonl")
        if os.path.exists(cp):
            sites, noted, entries = rows(cp), cited_sites(beh), coverage_entries(base) or set()
            for c in only:
                units, _ = chunk_checks.scope(chunk_checks.load(crate, c, None), c)
                spans = collections.defaultdict(list)
                for u in units: spans[u["file"]] += scope_lines(u)
                owed = sorted({(s["file"], s["line"]) for s in sites if any(a <= s["line"] <= b for a, b in spans.get(s["file"], ()))
                               and f"{s['file']}:{s['line']}" not in noted | entries})
                if run_cov is not None:
                    # a site this run's coverage holds the file of and leaves no site at is reached by the chunk's
                    # fixtures as they stand: the committed file is rewritten only by the full run
                    now = [s for s in owed if s[0] in run_cov[0] and s not in run_cov[1]]
                    owed = [s for s in owed if s not in now]
                    print(f"coverage sites of {c}'s scope without a reason: {len(owed)} (committed raw/coverage.jsonl less the {len(now)} this run reaches)")
                else:
                    print(f"coverage sites of {c}'s scope without a reason (committed raw/coverage.jsonl; with a run, less those it reaches): {len(owed)}")
                for f, l in owed: print(f"  {f}:{l}")
    for b in bad: print("FAIL", b)
    print("checks failed:" if bad else "checks passed", len(bad) if bad else "")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
