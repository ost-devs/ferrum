"""D7's evidence against design.md section 5.2: every property that a theme of mirrors/cm6/*/src (specs.json, written by
specs.cjs), a theme or a `style` attribute of a fixture writes is in the table of the set or in the table of what is left
out, and every selector of a fixture's theme is printed for section 5.3. Fails on a property in neither table; prints the
properties of the set no evidence writes, and the base-theme rules that lose a declaration.

    python3 docs/parity/ferrum-view/oracle/d7/coverage.py <specs.json>
"""
import collections, glob, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); SPEC = os.path.join(HERE, "..", "..")
design = open(os.path.join(SPEC, "design.md"), encoding="utf-8").read()
sec = design[design.index("### 5.2 "):design.index("### 5.3 ")]
have = set()
for row in re.findall(r"^\| (?:Text|Box|Border|Background|Place|Behavior) \| (.*) \|$", sec, re.M):
    for part in re.split(r"\. (?=`[a-z-]+`(?:,| \(i\)|:))", row):
        head = part.split(":", 1)[0]
        have |= set(re.findall(r"`([a-z-]+)`", head))
left = set()
for cell in re.findall(r"^\| (`[^|]*) \| ", sec[sec.index("**Left out"):], re.M):
    left |= set(re.findall(r"`([@a-z*-]+)`", cell))
SIDES = ("top", "right", "bottom", "left")
b = lambda *k: [f"border-{s}-{x}" for s in SIDES for x in k]
SHORT = {"padding": [f"padding-{s}" for s in SIDES], "margin": [f"margin-{s}" for s in SIDES],
    "border": b("width", "style", "color"), "border-width": b("width"), "border-style": b("style"), "border-color": b("color"),
    "border-radius": ["border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius"],
    "outline": ["outline-width", "outline-style", "outline-color"], "overflow": ["overflow-x", "overflow-y"],
    "background": ["background-color", "background-image", "background-position", "background-size", "background-repeat"],
    "text-decoration": ["text-decoration-line", "text-decoration-style", "text-decoration-color", "text-decoration-thickness"],
    "font": ["font-family", "font-size", "font-weight", "font-style", "line-height"]}
for s in SIDES: SHORT[f"border-{s}"] = [f"border-{s}-{x}" for x in ("width", "style", "color")]
seen = collections.defaultdict(set); lost = []
def name(p): return "--*" if p.startswith("--") else re.sub(r"[A-Z]", lambda m: "-" + m[0].lower(), re.sub(r"_.*", "", p))
def note(p, where):
    for x in SHORT.get(p, [p]): seen[x].add(where)
def walk(spec, where, sel=""):
    for k, v in spec:
        if isinstance(v, dict) and "o" in v: walk(v["o"], where, f"{sel} {k}".strip())
        elif not sel.startswith("@keyframes"):
            p = name(k); note(p, where)
            if where.startswith("view/") and (p in left - {"word-wrap"} or p.startswith("--")): lost.append((where, sel, k))
sites = json.load(open(sys.argv[1]))
for e in sites:
    where = e["file"].replace("mirrors/cm6/", "").replace("/src", "")
    if e.get("spec"): walk(e["spec"]["o"], where)
    for i in e.get("list", []): walk([p for p in i["o"] if p[0] != "tag"], where)
sels = collections.Counter(); odd = collections.Counter()
def pairs(o): return [[k, {"o": pairs(v)} if isinstance(v, dict) and "js_undefined" not in v else v] for k, v in o.items()]
def ops(x, chunk):
    if isinstance(x, dict):
        if x.get("op") in ("ext.theme", "ext.baseTheme") and isinstance(x.get("spec"), dict):
            for k in x["spec"]: sels[k] += 1
            walk(pairs(x["spec"]), f"fixtures/{chunk}")
        for k, v in x.items():
            if k == "style" and isinstance(v, str):
                for d in v.split(";"):
                    if ":" in d: note(d.split(":", 1)[0].strip(), f"fixtures/{chunk} (style)")
                    elif d.strip(): odd[d.strip()] += 1
            ops(v, chunk)
    elif isinstance(x, list):
        for y in x: ops(y, chunk)
for f in sorted(glob.glob(os.path.join(SPEC, "fixtures", "*.jsonl"))):
    for line in open(f, encoding="utf-8").read().split("\n"):
        if line: ops(json.loads(line)["input"], os.path.basename(f)[:-6])
bad = {p: sorted(w) for p, w in seen.items() if p not in have and p not in left and p not in "ab"}  # `a: 1` and `b: 2` are combineAttrs' placeholders
print(f"{len(have)} properties in the set; {len(sites)} sites in cm6, {sum(sels.values())} rules in {len(sels)} selectors of fixtures")
print("written by the evidence and left out:", ", ".join(f"{p} ({', '.join(sorted(seen[p]))})" for p in sorted(seen) if p in left))
print("in the set, written by no evidence:", ", ".join(sorted(have - set(seen))))
print("declarations view's own themes lose:", *(f"\n  {w}: {s} {{{k}}}" for w, s, k in lost))
print("fixtures' selectors:", " | ".join(sorted(sels)))
print("style attributes that hold no declaration:", ", ".join(sorted(odd)))
print("in neither table:", json.dumps(bad) if bad else "none")
sys.exit(1 if bad else 0)
