#!/usr/bin/env python3
"""The showcase's check and run driver (docs/showcase/README.md, docs/showcase/plan.md "Standing rules").

    python3 tools/showcase.py check <page.html> --data <dir> [--allow-uncommitted]
    python3 tools/showcase.py selftest
    python3 tools/showcase.py run <crate> --tag <tag> --out <dir> [--runs <k>] [--only <name,...>]
        [--runners <runners.json>]
    python3 tools/showcase.py shots <page.html> <dir>
    python3 tools/showcase.py --help

check: the gate of the page. Exit 1 on any failure; each is printed as `FAIL  <CODE>  line <n>: <what>`.
  DIGIT-TEXT   a digit (Unicode categories Nd and No) in visible text outside an element that has, or lies inside one
               that has, `data-k` or `data-literal`; also an `<ol>` outside such an element (it numbers its items)
               and a digit or a counter in a CSS `content:` value
  DIGIT-ATTR   a digit in a `title`, `alt`, `aria-label`, `aria-description`, `aria-valuetext` or `placeholder`
               attribute, unless the element or an ancestor has `data-literal`, or the element binds that attribute
               with `data-k-<attr>` (and `data-f-<attr>`), whose formatting the check compares with the attribute
  DIGIT-SVG    a digit in the text of an SVG element (`<text>`, `<tspan>`, `<title>`, ...) outside such an element
  LITERAL      a `data-literal` with no reason: its value is the reason ("version label", "standard's name")
  FORMAT       a `data-k` element whose text (whitespace collapsed) is not `fmt(value, data-f)`
  KEY          a key or expression that names no value: no such file under --data, no such path, a selector that
               matches no row or several, a value that is an object or list, a non-number in arithmetic or in a
               numeric format, an expression that does not parse
  UNCOMMITTED  a data file a key names that is not committed as it is (untracked, ignored, modified, or outside a
               git repository); --allow-uncommitted turns this off while a page is drafted, never at the gate
  G8           a key of a G8 file outside the element `id="all-measurements"` (the front binds no single-operation
               figure); a G8 file is, by its content, a JSON Lines file whose every row has `entry`, `size`, `n`
               and `median_ns` (a G8 record), or a JSON list of objects with `entry` and `sizes` (the entries
               `tools/bench_report.py --json` writes)
  STAMP        a leaf of a run's `stamp.json` that no key of the page binds; a run's stamp is the `stamp.json` in
               the nearest directory, from the bound file's up to --data, that holds one, for every file the page
               binds (data outside any run, such as the corpus's, has none)
  BAR          a bar (`data-bar="x"` or `"y"`, the axis its length lies on) with no `data-k`, outside a chart, or
               whose length is not proportional to its value: within one chart (`data-chart`, with `data-scale`
               `linear` or `log`, and for `log` the axis's base in `data-base`, the value at length zero), each
               length must equal c * v (linear) or c * log(v / base) (log) within 1% of the chart's longest bar,
               c fitted by least squares; a value below zero (linear) or the base (log) fails. The length is the
               inline style's `width`/`height` (px or %), else the SVG attribute `width`/`height` (user units), or
               `x2 - x1` / `y2 - y1` of a `<line>`; one unit per chart
  EXTERNAL     a script, style sheet, image, font or frame loaded from outside the file: a `src`, `srcset`,
               `poster`, `data` or `href` of a loading element (`script`, `img`, `source`, `video`, `audio`,
               `track`, `iframe`, `embed`, `object`, `input type=image`, SVG `image`/`use`/`feImage`, `link` with a
               loading `rel`) that is not `data:` or `#...`; a CSS `url(...)` or `@import` to the same; a script
               calling `fetch`, `XMLHttpRequest`, `import(`, `importScripts`, `Worker`, `WebSocket`,
               `EventSource` or `sendBeacon`
  SCRIPT-TEXT  a script (`<script>` or an `on...` attribute) that writes text the check cannot see: an assignment
               to `textContent`, `innerText`, `innerHTML`, `outerHTML`, `nodeValue`, `title` or `ariaLabel`,
               `insertAdjacentHTML`/`Text`, `document.write`, `createTextNode`, `new Text(`, `setAttribute` of an
               attribute above, or `append`/`prepend`/`before`/`after`/`replaceWith`/`replaceChildren` of a string
               literal. Scripts select, show, hide and sort (plan.md "A page that stands alone"); reading
               `textContent` to sort is allowed
  It prints the counts of bindings (text, attributes, bars, derived), each literal with its reason and text, and
  the charts and bars checked.

Keys. `data-k="<file>:<path>"`: <file> is a .json or .jsonl file under --data (a .jsonl file reads as the list of
its rows); <path> is segments joined by `.`: a name (`[A-Za-z0-9_@$+-]+`), `[<i>]` an index, `["<name>"]` or
`['<name>']` a name with other characters, `[<field>=<value>,...]` the one row of a list whose fields' text
(strings as they are, other values as JSON) equals each value. Example:
`ferrum-state/0.2.0/g8/1/rust.jsonl:[entry=text.of,size=10n].median_ns`. A derived number is an expression:
`data-k` holds `{<key>}` terms, numeric literals, `+ - * / ( )` and `max(...)`, `min(...)`, `abs(...)`, and the
check computes it again. The same syntax binds an attribute: `data-k-title`, `data-f-title`.

Formats (`data-f`, default `text`): FORMATS below names the vocabulary and `fmt(value, f)` is the formatting; the
page's build imports both (`sys.path.insert(0, "tools"); from showcase import fmt, FORMATS, value`) instead of
repeating them. Numbers round half away from zero; a number and its unit are joined by a no-break space; a
negative sign is U+2212; groups of thousands take a comma.
  text       a string as it is; a number or boolean as JSON writes it
  int        an integer: 12,345
  fixed<N>   N decimals (N 0 to 6): 1,234.57
  sig<N>     N significant digits (N 1 to 6): 0.00123, 1,230
  pct<N>     a fraction as a percentage with N decimals: 0.0734 -> 7.3%
  ratio<N>   N decimals and a times sign: 3.0x (U+00D7)
  time-ns    a duration given in ns (time-us, time-ms, time-s: in us, ms, s), three significant digits in the
             unit ns, us (U+00B5), ms or s that puts it at 1 or above and below 1,000: 813 ns, 2.45 us
  bytes      a size in bytes: B as an integer, else KiB, MiB, GiB, TiB (powers of 1,024), three significant digits
  date       the YYYY-MM-DD of an ISO date string
  hash7      the first seven characters of a commit hash

selftest: runs check on every page of docs/showcase/check-cases/ against its data/ directory, committedness off;
each page names its expected outcome in a first comment `<!-- expect: <CODE> -->` or `<!-- expect: pass -->`, and
must fail with that code alone, or pass. Then the clean page twice with committedness on: against a copy of the data
outside the repository (must fail UNCOMMITTED alone) and against the committed data (must pass). Fails unless every
case holds and every code has a case.

run: how every measurement of the page is made. It makes the tree of <tag> with
`python3 tools/at_commit.py <tag> .scratch/showcase/tree-<tag> --carry docs/showcase` (the tag's code, HEAD's tools
and the working tree's docs/showcase), fails unless the tree's HEAD is the tag's commit, and reads the runners from
<runners.json> (default `docs/showcase/bench/<crate>/runners.json`): a JSON list of objects `name` (unique),
`side` (`ferrum`, `cm6`, or `both` for a runner that times nothing and runs the two sides together, such as one
that compares their results), `command` (a shell command), `cwd` (from the tree's root) and `outputs` (paths from
`cwd`). It runs them <k> times (default 2), each round in an order that alternates the sides and starts each round
with the other side, with SHOWCASE_TREE, SHOWCASE_CRATE and SHOWCASE_ROUND (1-based) in the environment; before a
run it deletes the runner's outputs, and fails when a runner exits non-zero or leaves an output missing. <dir>
(created; it must be empty or absent) receives:
  <name>/<round>/<output>   each output as the runner left it
  stamp.json                crate, tag, commit (the tree's HEAD), runners (the main tree's HEAD that holds the
                            runners, "with uncommitted changes" when their directory differs from it), date (UTC,
                            at the start), runs, rustc (`rustc -V` in the tree), node (`node --version`), npm (each
                            package a lockfile under the runners' directory installs, dev packages excepted, at its
                            version), cpu, cores, memory_bytes, kernel, load_before and load_after (1, 5, 15 minute
                            load averages), wall_s (each runner's wall time per round, in seconds)
  summary.json              per runner and output (.json and .jsonl outputs that are not G8 records), the output's
                            structure with each number present in every round at the same path replaced by `mean`,
                            `s` = (max - min) / min of its rounds (0 for one round or equal values; with two, as
                            `tools/bench_report.py` computes it) and `band` = max(1.25, 1 + 2s), both null when
                            the values differ and the smallest is not above zero (no spread is relative to it); a
                            list keeps its indices, null where an item holds no such number
  entries.json              when G8 records ran on both sides: `tools/bench_report.py <crate> --cm6 ... --after ...
                            --json`, run from the tree, its page written under .scratch/showcase/bench_report/
It fails, before and after the runs, when a tracked file outside docs/showcase/ and tools/ differs in the tree from
its HEAD, and after them when the tree's HEAD moved (the code timed would not be the tag's).

shots: full-page screenshots of <page.html> in headless Chromium (/usr/bin/chromium, or $CHROMIUM) at widths 1280
(device scale 1) and 390 (mobile, device scale 2), written as <dir>/<page>-1280.png and <dir>/<page>-390.png; any
request to http(s) or ws(s) is blocked and printed (the page stands alone). Needs Node 22 or later (its WebSocket drives the
DevTools protocol).
"""
import decimal
import html.parser
import json
import math
import os
import platform
import re
import shutil
import subprocess
import sys
import tempfile
import time
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CASES = os.path.join(ROOT, "docs", "showcase", "check-cases")
NBSP = "\u00a0"
MINUS = "\u2212"

# ---------------------------------------------------------------- the formatting vocabulary (exported)

FORMATS = {
    "text": "a string as it is; a number or boolean as JSON writes it",
    "int": "an integer, thousands grouped: 12,345",
    "fixed<N>": "N decimals, N 0 to 6: 1,234.57",
    "sig<N>": "N significant digits, N 1 to 6: 0.00123, 1,230",
    "pct<N>": "a fraction as a percentage with N decimals: 7.3%",
    "ratio<N>": "N decimals and a times sign: 3.0\u00d7",
    "time-ns": "a duration in ns, three significant digits in ns, \u00b5s, ms or s: 813 ns",
    "time-us": "as time-ns, the value in \u00b5s",
    "time-ms": "as time-ns, the value in ms",
    "time-s": "as time-ns, the value in s",
    "bytes": "a size in bytes: B, KiB, MiB, GiB, TiB, three significant digits",
    "date": "the YYYY-MM-DD of an ISO date string",
    "hash7": "the first seven characters of a commit hash",
}
_FPAT = re.compile(r"(fixed|pct|ratio)([0-6])|sig([1-6])")
_TIME_IN = {"time-ns": 1.0, "time-us": 1e3, "time-ms": 1e6, "time-s": 1e9}
_TIME_UNITS = [(1.0, "ns"), (1e3, "\u00b5s"), (1e6, "ms"), (1e9, "s")]
_BYTE_UNITS = [(1, "B"), (1024, "KiB"), (1024 ** 2, "MiB"), (1024 ** 3, "GiB"), (1024 ** 4, "TiB")]


class FormatError(Exception):
    pass


def _is_num(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v)


def _dec(v):
    return decimal.Decimal(repr(v) if isinstance(v, float) else str(v))


def _signed(neg, s):
    return (MINUS if neg and re.search(r"[1-9]", s) else "") + s


def _fixed(v, places):
    """|v| rounded half away from zero to `places` decimals (negative: tens, hundreds), grouped."""
    q = decimal.Decimal(1).scaleb(-places)
    r = abs(_dec(v)).quantize(q, rounding=decimal.ROUND_HALF_UP)
    return _signed(v < 0, format(r, ",.%df" % max(places, 0)))


def _sig(v, n):
    if v == 0:
        return "0" if n == 1 else "0." + "0" * (n - 1)
    d = abs(_dec(v))
    e = d.adjusted()
    places = n - 1 - e
    r = d.quantize(decimal.Decimal(1).scaleb(-places), rounding=decimal.ROUND_HALF_UP)
    if r.adjusted() > e:  # 999.6 -> 1000: one digit more on the left, one less on the right
        places -= 1
        r = d.quantize(decimal.Decimal(1).scaleb(-places), rounding=decimal.ROUND_HALF_UP)
    return _signed(v < 0, format(r, ",.%df" % max(places, 0)))


def _scaled(x, units):
    """x in the first unit, three significant digits in the largest unit that keeps it at 1 or above."""
    i = 0
    while i + 1 < len(units) and abs(x) >= units[i + 1][0]:
        i += 1
    s = _sig(x / units[i][0], 3)
    if i + 1 < len(units) and abs(float(s.replace(",", "").replace(MINUS, "-"))) >= 1000:
        i += 1
        s = _sig(x / units[i][0], 3)
    return s + NBSP + units[i][1]


def fmt(value, f="text"):
    """The text the page shows for `value` under the format `f` (FORMATS). Raises FormatError."""
    f = f or "text"
    if f == "text":
        if isinstance(value, str):
            return value
        if isinstance(value, (bool, int, float)) or value is None:
            return json.dumps(value)
        raise FormatError("an object or list has no text")
    if f in ("date", "hash7"):
        if not isinstance(value, str):
            raise FormatError(f"{f} needs a string, got {json.dumps(value)[:40]}")
        if f == "date":
            if not re.match(r"\d{4}-\d{2}-\d{2}", value):
                raise FormatError(f"not an ISO date: {value!r}")
            return value[:10]
        if not re.fullmatch(r"[0-9a-f]{7,64}", value):
            raise FormatError(f"not a commit hash: {value!r}")
        return value[:7]
    if not _is_num(value):
        raise FormatError(f"{f} needs a number, got {json.dumps(value)[:40]}")
    if f == "int":
        return _fixed(value, 0)
    if f in _TIME_IN:
        return _scaled(value * _TIME_IN[f], _TIME_UNITS)
    if f == "bytes":
        if abs(_dec(value)).quantize(1, rounding=decimal.ROUND_HALF_UP) < 1024:
            return _fixed(value, 0) + NBSP + "B"
        return _scaled(value, _BYTE_UNITS)
    m = _FPAT.fullmatch(f)
    if not m:
        raise FormatError(f"no format {f!r} (formats: {', '.join(FORMATS)})")
    if m.group(3):
        return _sig(value, int(m.group(3)))
    kind, n = m.group(1), int(m.group(2))
    if kind == "fixed":
        return _fixed(value, n)
    if kind == "pct":
        return _fixed(_dec(value) * 100, n) + "%"
    return _fixed(value, n) + "\u00d7"


def norm(s):
    """Text as compared: every run of whitespace (no-break and thin spaces too) one space, ends stripped."""
    return re.sub(r"[\s\u00a0\u2009\u202f]+", " ", s).strip()


# ---------------------------------------------------------------- keys and expressions

class BindError(Exception):
    pass


_docs = {}


def load(path):
    """A data file, parsed once: .json as JSON, .jsonl as the list of its rows."""
    if path not in _docs:
        text = open(path, encoding="utf-8").read()
        if path.endswith(".jsonl"):
            _docs[path] = [json.loads(l) for l in text.split("\n") if l.strip()]
        else:
            _docs[path] = json.loads(text)
    return _docs[path]


def is_g8(doc):
    """A G8 record (rows with entry, size, n, median_ns) or `tools/bench_report.py --json`'s entries."""
    if not isinstance(doc, list) or not doc or not all(isinstance(r, dict) for r in doc):
        return False
    return (all({"entry", "size", "n", "median_ns"} <= r.keys() for r in doc)
            or all({"entry", "sizes"} <= r.keys() for r in doc))


_SEG = re.compile(r"""\.?(?:([A-Za-z0-9_@$+-]+)|\[(\d+)\]|\[(["'])(.*?)\3\]|\[([^\]"']+)\])""")


def parse_path(p):
    segs, i = [], 0
    while i < len(p):
        m = _SEG.match(p, i)
        if not m or m.end() == i:
            raise BindError(f"path does not parse at {p[i:]!r}")
        name, idx, _, quoted, sel = m.groups()
        if name is not None:
            segs.append(("name", name))
        elif idx is not None:
            segs.append(("index", int(idx)))
        elif quoted is not None:
            segs.append(("name", quoted))
        else:
            conds = []
            for c in sel.split(","):
                if "=" not in c:
                    raise BindError(f"selector [{sel}]: each condition is field=value")
                k, v = c.split("=", 1)
                conds.append((k.strip(), v.strip()))
            segs.append(("select", conds))
        i = m.end()
    return segs


def _as_text(v):
    return v if isinstance(v, str) else json.dumps(v)


def resolve(data_dir, key):
    """(value, file path, concrete path) of one key `<file>:<path>` under data_dir."""
    if ":" not in key:
        raise BindError(f"{key!r}: a key is <file>:<path>")
    rel, p = key.split(":", 1)
    rel = rel.strip()
    full = os.path.normpath(os.path.join(data_dir, rel))
    if os.path.commonpath([full, os.path.abspath(data_dir)]) != os.path.abspath(data_dir):
        raise BindError(f"{rel}: outside --data")
    if not rel.endswith((".json", ".jsonl")) or not os.path.isfile(full):
        raise BindError(f"{rel}: no .json or .jsonl file under --data")
    try:
        cur = load(full)
    except ValueError as e:
        raise BindError(f"{rel}: does not parse ({e})")
    concrete = []
    for kind, a in parse_path(p.strip()):
        if kind == "name" and isinstance(cur, dict) and a in cur:
            cur = cur[a]; concrete.append(a)
        elif kind == "name" and isinstance(cur, list) and a.isdigit() and int(a) < len(cur):
            cur = cur[int(a)]; concrete.append(int(a))
        elif kind == "index" and isinstance(cur, list) and a < len(cur):
            cur = cur[a]; concrete.append(a)
        elif kind == "select" and isinstance(cur, list):
            hits = [i for i, r in enumerate(cur)
                    if isinstance(r, dict) and all(k in r and _as_text(r[k]) == v for k, v in a)]
            if len(hits) != 1:
                cond = ",".join(f"{k}={v}" for k, v in a)
                raise BindError(f"{key}: [{cond}] matches {len(hits)} rows, not one")
            cur = cur[hits[0]]; concrete.append(hits[0])
        else:
            shown = a if kind != "select" else ",".join(f"{k}={v}" for k, v in a)
            raise BindError(f"{key}: no {shown!r} at {'.'.join(map(str, concrete)) or 'the top'}")
    if isinstance(cur, (dict, list)):
        raise BindError(f"{key}: an object or list, not a value")
    return cur, full, tuple(concrete)


_TOK = re.compile(r"\s*(?:(\{[^{}]*\})|(\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|(max|min|abs)\b|([-+*/(),]))")


def evaluate(data_dir, k):
    """(value, [(file, concrete path), ...], derived) of a `data-k`: one key, or an expression of `{key}` terms."""
    k = k.strip()
    if "{" not in k:
        v, f, c = resolve(data_dir, k)
        return v, [(f, c)], False
    toks, i = [], 0
    while i < len(k):
        m = _TOK.match(k, i)
        if not m:
            if k[i:].strip() == "":
                break
            raise BindError(f"expression does not parse at {k[i:]!r}")
        toks.append(m.groups()); i = m.end()
    refs, pos = [], [0]

    def peek():
        return toks[pos[0]] if pos[0] < len(toks) else (None, None, None, None)

    def take(op):
        if peek()[3] != op:
            raise BindError(f"expression: expected {op!r} in {k!r}")
        pos[0] += 1

    def num(v, what):
        if not _is_num(v):
            raise BindError(f"{what}: not a number ({json.dumps(v)[:40]})")
        return v

    def factor():
        key, lit, fn, op = peek()
        if op == "-":
            pos[0] += 1; return -factor()
        if op == "(":
            pos[0] += 1; v = expr(); take(")"); return v
        if lit is not None:
            pos[0] += 1; return float(lit) if any(c in lit for c in ".eE") else int(lit)
        if key is not None:
            pos[0] += 1
            v, f, c = resolve(data_dir, key[1:-1])
            refs.append((f, c))
            return num(v, key[1:-1])
        if fn is not None:
            pos[0] += 1; take("(")
            args = [expr()]
            while peek()[3] == ",":
                pos[0] += 1; args.append(expr())
            take(")")
            if fn == "abs":
                if len(args) != 1:
                    raise BindError("abs takes one argument")
                return abs(args[0])
            return max(args) if fn == "max" else min(args)
        raise BindError(f"expression: unexpected end or token in {k!r}")

    def term():
        v = factor()
        while peek()[3] in ("*", "/"):
            op = peek()[3]; pos[0] += 1; w = factor()
            if op == "/" and w == 0:
                raise BindError(f"division by zero in {k!r}")
            v = v * w if op == "*" else v / w
        return v

    def expr():
        v = term()
        while peek()[3] in ("+", "-"):
            op = peek()[3]; pos[0] += 1; w = term()
            v = v + w if op == "+" else v - w
        return v

    v = expr()
    if pos[0] != len(toks):
        raise BindError(f"expression: trailing tokens in {k!r}")
    return v, refs, True


def value(data_dir, k):
    """The value a `data-k` binds (for the page's build)."""
    return evaluate(data_dir, k)[0]


# ---------------------------------------------------------------- the page as a tree

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


class Node:
    __slots__ = ("tag", "attrs", "line", "children", "parent")

    def __init__(self, tag, attrs, line, parent):
        self.tag, self.attrs, self.line, self.children, self.parent = tag, attrs, line, [], parent

    def text(self):
        return "".join(c[0] if isinstance(c, tuple) else c.text() for c in self.children)

    def up(self):
        n = self
        while n is not None:
            yield n
            n = n.parent


class Builder(html.parser.HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("#root", {}, 0, None)
        self.cur = self.root
        self.comments = []

    def _node(self, tag, attrs):
        n = Node(tag, {k: (v if v is not None else "") for k, v in attrs}, self.getpos()[0], self.cur)
        self.cur.children.append(n)
        return n

    def handle_starttag(self, tag, attrs):
        n = self._node(tag, attrs)
        if tag not in VOID:
            self.cur = n

    def handle_startendtag(self, tag, attrs):
        self._node(tag, attrs)

    def handle_endtag(self, tag):
        for n in self.cur.up():
            if n.tag == tag:
                self.cur = n.parent
                return

    def handle_data(self, d):
        self.cur.children.append((d, self.getpos()[0]))

    def handle_comment(self, d):
        self.comments.append(d)


def parse_page(path):
    b = Builder()
    b.feed(open(path, encoding="utf-8").read())
    b.close()
    return b


# ---------------------------------------------------------------- check

DIGIT_ATTRS = ("title", "alt", "aria-label", "aria-description", "aria-valuetext", "placeholder")
CODES = ("DIGIT-TEXT", "DIGIT-ATTR", "DIGIT-SVG", "LITERAL", "FORMAT", "KEY", "UNCOMMITTED", "G8", "STAMP", "BAR",
         "EXTERNAL", "SCRIPT-TEXT")
LOADING_REL = {"stylesheet", "icon", "shortcut", "apple-touch-icon", "preload", "modulepreload", "prefetch",
               "preconnect", "dns-prefetch", "prerender", "manifest", "import", "mask-icon"}
LOAD_ATTRS = {"script": ("src",), "img": ("src", "srcset"), "source": ("src", "srcset"), "video": ("src", "poster"),
              "audio": ("src",), "track": ("src",), "iframe": ("src",), "frame": ("src",), "embed": ("src",),
              "object": ("data",), "image": ("href", "xlink:href"), "use": ("href", "xlink:href"),
              "feimage": ("href", "xlink:href")}
CSS_URL = re.compile(r"url\(\s*(['\"]?)(.*?)\1\s*\)|@import\s+(['\"])(.*?)\3", re.I)
CSS_CONTENT = re.compile(r"(?<![\w-])content\s*:\s*([^;}]*)", re.I)
JS_LOAD = re.compile(r"\bfetch\s*\(|\bXMLHttpRequest\b|\bimport\s*\(|\bimportScripts\b|\bnew\s+(?:Shared)?Worker\b|"
                     r"\bWebSocket\b|\bEventSource\b|\bsendBeacon\b")
JS_TEXT = re.compile(r"\.(?:textContent|innerText|innerHTML|outerHTML|nodeValue|title|ariaLabel)\s*\+?=(?!=)|"
                     r"\binsertAdjacent(?:HTML|Text)\s*\(|\bdocument\.write(?:ln)?\s*\(|\bcreateTextNode\s*\(|"
                     r"\bnew\s+Text\s*\(|\bsetAttribute\s*\(\s*['\"](?:" + "|".join(DIGIT_ATTRS) + r")['\"]|"
                     r"\.(?:append|prepend|before|after|replaceWith|replaceChildren)\s*\(\s*['\"`]")


VISIBLE_INPUT = {"text", "button", "submit", "reset", "search", "number", "email", "tel", "url"}


def css_unescape(s):
    return re.sub(r"\\([0-9a-fA-F]{1,6})\s?", lambda m: chr(int(m.group(1), 16)), s)


def has_digit(s):
    import unicodedata
    return any(unicodedata.category(c) in ("Nd", "No") for c in s)


def _outside(u):
    u = u.strip()
    return bool(u) and not u.lower().startswith("data:") and not u.startswith("#")


def _style(s):
    out = {}
    for part in s.split(";"):
        if ":" in part:
            k, v = part.split(":", 1)
            out[k.strip().lower()] = v.strip()
    return out


def _bar_length(n, axis):
    """(length, unit) of a bar on its axis, or raise BindError."""
    prop = "width" if axis == "x" else "height"
    st = _style(n.attrs.get("style", ""))
    if prop in st:
        m = re.fullmatch(r"(\d+(?:\.\d+)?)\s*(px|%)", st[prop])
        if not m:
            raise BindError(f"style {prop}: {st[prop]!r} is not a length in px or %")
        return float(m.group(1)), m.group(2)
    if n.tag == "line":
        a, b = ("x1", "x2") if axis == "x" else ("y1", "y2")
        try:
            return abs(float(n.attrs.get(b, "0")) - float(n.attrs.get(a, "0"))), "user"
        except ValueError:
            raise BindError(f"<line> {a}/{b} are not numbers")
    if prop in n.attrs:
        try:
            return float(n.attrs[prop].removesuffix("px")), "user"
        except ValueError:
            raise BindError(f"{prop}={n.attrs[prop]!r} is not a number")
    raise BindError(f"no {prop} to measure (inline style, or the SVG attribute)")


def _committed(paths):
    """The files among `paths` not committed as they are."""
    bad = []
    for p in sorted(paths):
        d = os.path.dirname(p)
        top = subprocess.run(["git", "-C", d, "rev-parse", "--show-toplevel"], capture_output=True, text=True)
        if top.returncode:
            bad.append((p, "outside a git repository")); continue
        tracked = subprocess.run(["git", "-C", d, "ls-files", "--error-unmatch", p], capture_output=True, text=True)
        if tracked.returncode:
            bad.append((p, "not tracked")); continue
        st = subprocess.run(["git", "-C", d, "status", "--porcelain", "--", p], capture_output=True, text=True)
        if st.stdout.strip():
            bad.append((p, "changed since its commit"))
    return bad


def _leaves(doc, at=()):
    if isinstance(doc, dict):
        for k, v in doc.items():
            yield from _leaves(v, at + (k,))
    elif isinstance(doc, list):
        for i, v in enumerate(doc):
            yield from _leaves(v, at + (i,))
    else:
        yield at


def check(page, data_dir, allow_uncommitted=False):
    """(failures [(code, line, message)], report lines) of a page against the data under data_dir."""
    data_dir = os.path.abspath(data_dir)
    _docs.clear()
    b = parse_page(page)
    fails, literals, refs = [], [], []
    counts = {"text": 0, "attributes": 0, "bars": 0, "derived": 0}
    charts = {}  # id(node) -> (node, [(bar node, value, line)])

    def fail(code, line, msg):
        fails.append((code, line, msg))

    def bind(n, k, f, line, where):
        """Evaluate a key; record its refs; G8 rule. Returns the value or None."""
        try:
            v, rs, derived = evaluate(data_dir, k)
        except BindError as e:
            fail("KEY", line, f"{where}: {e}"); return None
        counts["derived"] += derived
        in_all = any(a.attrs.get("id") == "all-measurements" for a in n.up())
        for file, c in rs:
            refs.append((file, c))
            if not in_all and is_g8(load(file)):
                fail("G8", line, f"{where}: {os.path.relpath(file, data_dir)} is a G8 file, bound outside "
                                 f"id=\"all-measurements\"")
        return v

    def scripts(code_text, line, where):
        for m in JS_LOAD.finditer(code_text):
            fail("EXTERNAL", line, f"{where}: {m.group(0).strip()!r} loads from outside the file")
        for m in JS_TEXT.finditer(code_text):
            fail("SCRIPT-TEXT", line, f"{where}: {m.group(0).strip()!r} writes text the check cannot see")

    def css(text, line, where, covered):
        for m in CSS_URL.finditer(text):
            u = m.group(2) if m.group(2) is not None else m.group(4)
            if m.group(0).lower().startswith("@import") or _outside(u):
                fail("EXTERNAL", line, f"{where}: {m.group(0)[:80]!r} loads from outside the file")
        if not covered:
            for m in CSS_CONTENT.finditer(text):
                v = m.group(1)
                strings = [css_unescape(a + c) for a, c in re.findall(r"\"([^\"]*)\"|'([^']*)'", v)]
                if re.search(r"\b(?:counters?|attr)\(", v) or any(has_digit(x) for x in strings):
                    fail("DIGIT-TEXT", line, f"{where}: CSS content {v.strip()[:60]!r} shows a number")

    def walk(n, covered, svg):
        a = n.attrs
        if "data-literal" in a:
            if not a["data-literal"].strip():
                fail("LITERAL", n.line, f"<{n.tag} data-literal> gives no reason")
            literals.append((n.line, a["data-literal"].strip(), norm(n.text())[:60]))
        cov = covered or "data-literal" in a or "data-k" in a
        svg = svg or n.tag == "svg"
        lit = any("data-literal" in x.attrs for x in n.up())
        # loads from outside
        for att in LOAD_ATTRS.get(n.tag, ()):
            if att in a:
                vals = [s.strip().split(" ")[0] for s in a[att].split(",")] if att == "srcset" else [a[att]]
                if any(_outside(u) for u in vals):
                    fail("EXTERNAL", n.line, f"<{n.tag} {att}={a[att][:60]!r}> loads from outside the file")
        if n.tag == "input" and a.get("type", "").lower() == "image" and _outside(a.get("src", "")):
            fail("EXTERNAL", n.line, f"<input type=image src={a['src'][:60]!r}> loads from outside the file")
        if n.tag == "link" and "href" in a and _outside(a["href"]) and \
                set(a.get("rel", "").lower().split()) & LOADING_REL:
            fail("EXTERNAL", n.line, f"<link rel={a.get('rel')!r} href={a['href'][:60]!r}> loads from outside the file")
        if "style" in a:
            css(a["style"], n.line, f"<{n.tag} style>", cov)
        for att, v in a.items():
            if att.startswith("on"):
                scripts(v, n.line, f"<{n.tag} {att}>")
        # digits in attributes
        for att in DIGIT_ATTRS:
            if att in a and "data-k-" + att in a:
                counts["attributes"] += 1
                v = bind(n, a["data-k-" + att], a.get("data-f-" + att), n.line, f"<{n.tag} data-k-{att}>")
                if v is not None:
                    try:
                        want = fmt(v, a.get("data-f-" + att, "text"))
                    except FormatError as e:
                        fail("KEY", n.line, f"<{n.tag} data-k-{att}>: {e}"); continue
                    if norm(a[att]) != norm(want):
                        fail("FORMAT", n.line, f"<{n.tag} {att}={a[att]!r}>: the value formats as {want!r}")
            elif att in a and has_digit(a[att]) and not lit:
                fail("DIGIT-ATTR", n.line, f"<{n.tag} {att}={a[att][:60]!r}> holds a digit, bound to no key")
        if n.tag == "input" and a.get("type", "text").lower() in VISIBLE_INPUT and has_digit(a.get("value", "")) \
                and not lit:
            fail("DIGIT-ATTR", n.line, f"<input value={a['value'][:60]!r}> shows a digit, bound to no key")
        if n.tag == "ol" and not cov:
            fail("DIGIT-TEXT", n.line, "<ol> numbers its items outside data-k or data-literal")
        # charts and bars
        if "data-chart" in a:
            charts.setdefault(id(n), (n, []))
        if "data-bar" in a:
            chart = next((x for x in n.up() if "data-chart" in x.attrs), None)
            if "data-k" not in a:
                fail("BAR", n.line, f"<{n.tag} data-bar> bound to no value (no data-k)")
            elif chart is None:
                fail("BAR", n.line, f"<{n.tag} data-bar> outside any data-chart")
            else:
                counts["bars"] += 1
                v = bind(n, a["data-k"], None, n.line, f"<{n.tag} data-bar>")
                if v is not None:
                    if not _is_num(v):
                        fail("KEY", n.line, f"bar value {json.dumps(v)[:40]} is not a number")
                    else:
                        charts.setdefault(id(chart), (chart, []))[1].append((n, v))
        elif "data-k" in a:
            counts["text"] += 1
            v = bind(n, a["data-k"], a.get("data-f"), n.line, f"<{n.tag} data-k>")
            if v is not None:
                try:
                    want = fmt(v, a.get("data-f", "text"))
                except FormatError as e:
                    fail("KEY", n.line, f"<{n.tag} data-k={a['data-k'][:80]!r}>: {e}")
                else:
                    got = norm(n.text())
                    if got != norm(want):
                        fail("FORMAT", n.line, f"<{n.tag} data-k={a['data-k'][:80]!r}> shows {got!r}; "
                                               f"{a.get('data-f', 'text')} of {v!r} is {norm(want)!r}")
        # children
        for c in n.children:
            if isinstance(c, tuple):
                text, line = c
                if n.tag in ("script",):
                    scripts(text, line, "<script>")
                elif n.tag == "style":
                    css(text, line, "<style>", cov)
                elif not cov and has_digit(text):
                    code = "DIGIT-SVG" if svg else "DIGIT-TEXT"
                    fail(code, line, f"{norm(text)[:60]!r} in <{n.tag}>: a digit outside data-k or data-literal")
            else:
                walk(c, cov, svg)

    walk(b.root, False, False)

    # charts
    nbars = 0
    for chart, bars in charts.values():
        a = chart.attrs
        scale = a.get("data-scale", "")
        if scale not in ("linear", "log"):
            fail("BAR", chart.line, f"data-chart {a.get('data-chart')!r}: data-scale {scale!r} is not linear or log")
            continue
        base = None
        if scale == "log":
            try:
                base = float(a.get("data-base", ""))
                assert base > 0
            except (ValueError, AssertionError):
                fail("BAR", chart.line, f"data-chart {a.get('data-chart')!r}: a log scale needs data-base > 0")
                continue
        rows, units = [], set()
        for n, v in bars:
            try:
                length, unit = _bar_length(n, n.attrs["data-bar"])
            except BindError as e:
                fail("BAR", n.line, str(e)); continue
            if n.attrs["data-bar"] not in ("x", "y"):
                fail("BAR", n.line, f"data-bar {n.attrs['data-bar']!r} is not x or y"); continue
            if scale == "linear" and v < 0:
                fail("BAR", n.line, f"value {v} below zero on a linear axis"); continue
            if scale == "log" and v < base:
                fail("BAR", n.line, f"value {v} below the axis's base {base}"); continue
            units.add(unit)
            rows.append((n, v, length, v if scale == "linear" else math.log(v / base)))
        nbars += len(rows)
        if len(units) > 1:
            fail("BAR", chart.line, f"data-chart {a.get('data-chart')!r}: bars in several units {sorted(units)}")
            continue
        if not rows:
            continue
        sff = sum(r[3] ** 2 for r in rows)
        c = sum(r[2] * r[3] for r in rows) / sff if sff else 0.0
        tol = 0.01 * max(r[2] for r in rows) + 1e-9
        for n, v, length, fv in rows:
            if abs(length - c * fv) > tol:
                fail("BAR", n.line, f"data-chart {a.get('data-chart')!r}: length {length:g} for value {v:g}; "
                                    f"proportional ({scale}) gives {c * fv:.4g}")

    # stamps
    files = {f for f, _ in refs}
    bound = {(f, c) for f, c in refs}
    stamps = set()
    for f in files:
        d = os.path.dirname(f)
        while True:
            s = os.path.join(d, "stamp.json")
            if os.path.isfile(s):
                stamps.add(s); break
            if d == data_dir or os.path.dirname(d) == d or not d.startswith(data_dir):
                break
            d = os.path.dirname(d)
    for s in sorted(stamps):
        try:
            leaves = list(_leaves(load(s)))
        except ValueError as e:
            fail("KEY", 0, f"{os.path.relpath(s, data_dir)} does not parse ({e})"); continue
        missing = [".".join(map(str, l)) for l in leaves if (s, l) not in bound]
        if missing:
            fail("STAMP", 0, f"{os.path.relpath(s, data_dir)}: {len(missing)} field(s) bound nowhere on the page: "
                             + ", ".join(missing))
    if not allow_uncommitted:
        for p, why in _committed(files | stamps):
            fail("UNCOMMITTED", 0, f"{p}: {why}")

    report = [f"bound: {counts['text'] + counts['attributes'] + counts['bars']} (text {counts['text']}, attributes "
              f"{counts['attributes']}, bars {counts['bars']}; derived {counts['derived']}), from {len(files)} "
              f"file(s), stamps {len(stamps)}",
              f"literals: {len(literals)}"]
    groups = {}
    for l, r, t in literals:
        groups.setdefault((t, r), []).append(l)
    report += [f"  {t!r} ({r or 'no reason'}): {len(ls)}, line(s) {', '.join(map(str, ls))}"
               for (t, r), ls in groups.items()]
    report.append(f"charts: {len(charts)}, bars checked: {nbars}")
    if allow_uncommitted:
        report.append("committedness not checked (--allow-uncommitted)")
    return fails, report


def cmd_check(args):
    if not args or "--data" not in args or args.index("--data") + 1 >= len(args):
        print(__doc__); return 2
    page = args[0]
    data = args[args.index("--data") + 1]
    fails, report = check(page, data, "--allow-uncommitted" in args)
    for l in report:
        print(l)
    for code, line, msg in fails:
        print(f"FAIL  {code}  line {line}: {msg}")
    print(f"check {page}: {'0 failures' if not fails else f'{len(fails)} failure(s)'}")
    return 1 if fails else 0


# ---------------------------------------------------------------- selftest

def expected(path):
    m = re.search(r"<!--\s*expect:\s*([A-Za-z0-9-]+)", open(path, encoding="utf-8").read())
    return m.group(1) if m else None


def cmd_selftest(args):
    data = os.path.join(CASES, "data")
    pages = sorted(p for p in os.listdir(CASES) if p.endswith(".html"))
    bad, seen = 0, set()

    def judge(name, want, fails):
        nonlocal bad
        codes = sorted({c for c, _, _ in fails})
        ok = (not fails) if want == "pass" else codes == [want]
        first = f" ({fails[0][2][:110]})" if fails else ""
        print(f"{'ok  ' if ok else 'FAIL'}  {name}: expected {want}, got {', '.join(codes) or 'pass'}{first}")
        if not ok:
            bad += 1
            for c, l, m in fails:
                print(f"        {c} line {l}: {m[:160]}")
        seen.add(want)

    for p in pages:
        want = expected(os.path.join(CASES, p))
        if want is None or (want != "pass" and want not in CODES):
            print(f"FAIL  {p}: no first comment <!-- expect: <CODE> --> naming a code of {', '.join(CODES)} or pass")
            bad += 1; continue
        fails, _ = check(os.path.join(CASES, p), data, allow_uncommitted=True)
        judge(p, want, fails)
    clean = os.path.join(CASES, "clean.html")
    with tempfile.TemporaryDirectory() as tmp:
        shutil.copytree(data, os.path.join(tmp, "data"))
        fails, _ = check(clean, os.path.join(tmp, "data"))
        judge("clean.html, data copied outside the repository", "UNCOMMITTED", fails)
    fails, _ = check(clean, data)
    judge("clean.html, committed data", "pass", fails)
    missing = [c for c in CODES if c not in seen]
    if missing:
        print(f"FAIL  no case for {', '.join(missing)}"); bad += 1
    print(f"selftest: {len(pages) + 2} case(s), {bad} failing")
    return 1 if bad else 0


# ---------------------------------------------------------------- run

def git(*a, cwd=ROOT):
    return subprocess.run(["git", *a], cwd=cwd, capture_output=True, text=True)


def _opt(args, k, default=None):
    if k in args:
        i = args.index(k)
        if i + 1 >= len(args):
            sys.exit(f"{k} needs a value")
        return args[i + 1]
    return default


def _stats(vals):
    """Mean, s and band of a list of numbers; s and band None where the values differ and the smallest is not above
    zero, since a spread relative to it means nothing (Q13 of the showcase, docs/decisions/method.md)."""
    lo, hi = min(vals), max(vals)
    mean = sum(vals) / len(vals)
    if hi == lo or len(vals) < 2:
        return {"mean": mean, "s": 0.0, "band": 1.25}
    if lo <= 0:
        return {"mean": mean, "s": None, "band": None}
    s = (hi - lo) / lo
    return {"mean": mean, "s": s, "band": max(1.25, 1 + 2 * s)}


def combine(nodes):
    """The structure of the rounds' outputs with each number present in all of them replaced by its statistics."""
    if all(_is_num(x) for x in nodes):
        return _stats(nodes)
    if all(isinstance(x, dict) for x in nodes):
        out = {}
        for k in nodes[0]:
            if all(k in x for x in nodes):
                v = combine([x[k] for x in nodes])
                if v is not None:
                    out[k] = v
        return out or None
    if all(isinstance(x, list) for x in nodes):
        out = [combine([x[i] for x in nodes]) for i in range(min(len(x) for x in nodes))]
        return out if any(v is not None for v in out) else None
    return None


def _order(runners, rnd):
    """Runners of one round: sides alternate, the round's first side rotating."""
    sides = []
    for r in runners:
        if r["side"] not in sides:
            sides.append(r["side"])
    k = rnd % len(sides) if sides else 0
    sides = sides[k:] + sides[:k]
    queues = {s: [r for r in runners if r["side"] == s] for s in sides}
    out = []
    while any(queues.values()):
        for s in sides:
            if queues[s]:
                out.append(queues[s].pop(0))
    return out


def _machine():
    cpu = platform.processor() or platform.machine()
    try:
        for l in open("/proc/cpuinfo", encoding="utf-8"):
            if l.startswith("model name"):
                cpu = l.split(":", 1)[1].strip(); break
    except OSError:
        pass
    mem = None
    try:
        for l in open("/proc/meminfo", encoding="utf-8"):
            if l.startswith("MemTotal:"):
                mem = int(l.split()[1]) * 1024; break
    except OSError:
        pass
    return {"cpu": cpu, "cores": os.cpu_count(), "memory_bytes": mem,
            "kernel": f"{platform.system()} {platform.release()}"}


def _npm(d):
    """Each non-dev package a lockfile under d installs, at its version."""
    out = {}
    for base, dirs, files in os.walk(d):
        dirs[:] = sorted(x for x in dirs if x not in ("node_modules", "target"))
        if "package-lock.json" in files:
            lock = json.load(open(os.path.join(base, "package-lock.json"), encoding="utf-8"))
            for k, v in sorted(lock.get("packages", {}).items()):
                if not k or v.get("dev") or "node_modules/" not in k:
                    continue
                # an optional package for another platform is recorded and not installed (esbuild's 25 others,
                # fsevents): it never ran, so it is no condition of the run (step 3, 2026-12-17)
                if v.get("optional") and not os.path.isdir(os.path.join(base, k)):
                    continue
                name = k.rsplit("node_modules/", 1)[1]
                if out.get(name, v.get("version")) != v.get("version"):
                    sys.exit(f"npm: {name} at {out[name]} and {v.get('version')} in two lockfiles under {d}")
                out[name] = v.get("version")
    return out


def _tree_changes(tree):
    """Tracked files of the tree changed from its HEAD, outside docs/showcase/ and tools/ (which run replaces)."""
    return [l for l in git("status", "--porcelain", "--untracked-files=no", cwd=tree).stdout.split("\n")
            if l.strip() and not l[3:].startswith(("docs/showcase/", "tools/"))]


def cmd_run(args):
    if not args or args[0].startswith("-"):
        print(__doc__); return 2
    crate = args[0]
    tag, out = _opt(args, "--tag"), _opt(args, "--out")
    if not tag or not out:
        sys.exit("run needs --tag and --out")
    k = int(_opt(args, "--runs", "2"))
    runners_rel = _opt(args, "--runners", os.path.join("docs", "showcase", "bench", crate, "runners.json"))
    runners_path = os.path.join(ROOT, runners_rel)
    out = os.path.abspath(out)
    if os.path.isdir(out) and os.listdir(out):
        sys.exit(f"{out}: not empty; a run writes into an empty directory")
    runners = json.load(open(runners_path, encoding="utf-8"))
    names = [r.get("name") for r in runners]
    for r in runners:
        miss = [f for f in ("name", "side", "command", "cwd", "outputs") if f not in r]
        if miss:
            sys.exit(f"runner {r.get('name')!r}: no {', '.join(miss)}")
        if r["side"] not in ("ferrum", "cm6", "both"):
            sys.exit(f"runner {r['name']}: side {r['side']!r} is not ferrum, cm6 or both")
        for p in [r["cwd"]] + r["outputs"]:
            if os.path.isabs(p) or ".." in p.split("/"):
                sys.exit(f"runner {r['name']}: {p!r} is not a path inside the tree")
    if len(set(names)) != len(names):
        sys.exit("runners.json: two runners share a name")
    only = _opt(args, "--only")
    if only:
        want = only.split(",")
        unknown = [n for n in want if n not in names]
        if unknown:
            sys.exit(f"--only: no runner {', '.join(unknown)} in {runners_rel}")
        runners = [r for r in runners if r["name"] in want]
    tree = os.path.join(ROOT, ".scratch", "showcase", "tree-" + tag)
    os.makedirs(os.path.dirname(tree), exist_ok=True)
    p = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "at_commit.py"), tag, tree, "--carry",
                        os.path.join("docs", "showcase")], cwd=ROOT, capture_output=True, text=True)
    print(p.stdout.strip())
    if p.returncode:
        print(p.stderr.strip()); return 1
    tree = p.stdout.strip().split("\n")[-1]
    tag_commit = git("rev-parse", tag + "^{commit}").stdout.strip()
    head = git("rev-parse", "HEAD", cwd=tree).stdout.strip()
    if head != tag_commit:
        print(f"FAIL  the tree's HEAD {head} is not {tag}'s commit {tag_commit}"); return 1
    if _tree_changes(tree):
        print("FAIL  tracked files changed in the tree before the runs (remove the tree to make it again):\n  "
              + "\n  ".join(_tree_changes(tree)))
        return 1
    runners_dir = os.path.dirname(runners_rel)
    main_head = git("rev-parse", "HEAD").stdout.strip()
    dirty = git("status", "--porcelain", "--", runners_dir).stdout.strip()
    stamp = {"crate": crate, "tag": tag, "commit": head,
             "runners": main_head + (" with uncommitted changes" if dirty else ""),
             "date": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "runs": k,
             "rustc": subprocess.run(["rustc", "-V"], cwd=tree, capture_output=True, text=True).stdout.strip(),
             "node": subprocess.run(["node", "--version"], capture_output=True, text=True).stdout.strip(),
             "npm": _npm(os.path.join(tree, runners_dir))}
    stamp.update(_machine())
    stamp["load_before"] = [round(x, 2) for x in os.getloadavg()]
    wall = {r["name"]: [] for r in runners}
    os.makedirs(out, exist_ok=True)
    env = dict(os.environ, SHOWCASE_TREE=tree, SHOWCASE_CRATE=crate)
    for rnd in range(k):
        for r in _order(runners, rnd):
            cwd = os.path.join(tree, r["cwd"])
            for o in r["outputs"]:
                if os.path.isfile(os.path.join(cwd, o)):
                    os.remove(os.path.join(cwd, o))
            env["SHOWCASE_ROUND"] = str(rnd + 1)
            t0 = time.perf_counter()
            pr = subprocess.run(r["command"], shell=True, cwd=cwd, env=env, stdout=subprocess.PIPE,
                                stderr=subprocess.STDOUT, text=True)
            t = time.perf_counter() - t0
            print(f"round {rnd + 1} {r['side']:6} {r['name']}: exit {pr.returncode}, {t:.2f} s")
            if pr.returncode:
                print("\n".join(pr.stdout.rstrip().split("\n")[-30:]))
                print(f"FAIL  runner {r['name']} exited {pr.returncode}; nothing summarized"); return 1
            wall[r["name"]].append(round(t, 3))
            for o in r["outputs"]:
                src = os.path.join(cwd, o)
                if not os.path.isfile(src):
                    print(f"FAIL  runner {r['name']} left no {o}"); return 1
                dst = os.path.join(out, r["name"], str(rnd + 1), o)
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                shutil.copy2(src, dst)
    stamp["load_after"] = [round(x, 2) for x in os.getloadavg()]
    stamp["wall_s"] = wall
    if git("rev-parse", "HEAD", cwd=tree).stdout.strip() != head:
        print("FAIL  the tree's HEAD moved during the runs"); return 1
    changed = _tree_changes(tree)
    if changed:
        print("FAIL  tracked files changed in the tree, so the code timed is not the tag's:\n  " + "\n  ".join(changed))
        return 1
    json.dump(stamp, open(os.path.join(out, "stamp.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    summary, g8 = {}, {"ferrum": [], "cm6": []}
    for r in runners:
        for o in r["outputs"]:
            if not o.endswith((".json", ".jsonl")):
                continue
            docs = []
            for rnd in range(k):
                path = os.path.join(out, r["name"], str(rnd + 1), o)
                _docs.pop(path, None)
                try:
                    docs.append(load(path))
                except ValueError as e:
                    print(f"FAIL  {path}: does not parse ({e})"); return 1
            if all(is_g8(d) for d in docs):
                g8[r["side"]] += [os.path.join(out, r["name"], str(rnd + 1), o) for rnd in range(k)]
                continue
            c = combine(docs)
            if c is not None:
                summary.setdefault(r["name"], {})[o] = c
    json.dump(summary, open(os.path.join(out, "summary.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    written = ["stamp.json", "summary.json"]
    if g8["ferrum"] and g8["cm6"]:
        page = os.path.join(ROOT, ".scratch", "showcase", "bench_report", f"{crate}-{tag}.html")
        os.makedirs(os.path.dirname(page), exist_ok=True)
        pr = subprocess.run([sys.executable, os.path.join(tree, "tools", "bench_report.py"), crate,
                             "--cm6", ",".join(g8["cm6"]), "--after", ",".join(g8["ferrum"]),
                             "--json", os.path.join(out, "entries.json"), "--out", page],
                            cwd=tree, capture_output=True, text=True)
        print(pr.stdout.strip())
        if pr.returncode:
            print(pr.stderr.strip()); print("FAIL  tools/bench_report.py"); return 1
        written.append("entries.json")
    elif g8["ferrum"] or g8["cm6"]:
        print("entries.json not written: G8 records ran on one side only")
    print(f"stamp: tag {tag}, the tree's HEAD {head} (the tag's commit), runs {k}, load {stamp['load_before']} -> "
          f"{stamp['load_after']}")
    print(f"wrote {', '.join(written)} and the outputs of {len(runners)} runner(s) to {out}")
    return 0


# ---------------------------------------------------------------- shots

SHOTS_JS = r"""
import {spawn} from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const [chrome, url, specs] = process.argv.slice(1);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'showcase-shots-'));
const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
  '--no-default-browser-check', '--mute-audio', '--remote-debugging-port=0', '--user-data-dir=' + profile,
  'about:blank'], {stdio: ['ignore', 'ignore', 'pipe']});
let stderr = ''; proc.stderr.on('data', d => { stderr += d; });
const exited = new Promise(r => proc.once('exit', r));
const done = async code => {
  try { proc.kill(); } catch {}
  await Promise.race([exited, new Promise(r => setTimeout(r, 5000))]);
  try { fs.rmSync(profile, {recursive: true, force: true, maxRetries: 5, retryDelay: 200}); } catch {}
  process.exit(code);
};
let wsUrl;
for (let i = 0; i < 300 && !wsUrl; i++) {
  const f = path.join(profile, 'DevToolsActivePort');
  if (fs.existsSync(f)) { const [port, p] = fs.readFileSync(f, 'utf8').split('\n'); if (p) wsUrl = `ws://127.0.0.1:${port}${p}`; }
  if (!wsUrl) await new Promise(r => setTimeout(r, 100));
}
if (!wsUrl) { console.error('chromium did not start\n' + stderr); await done(1); }
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let next = 0; const pending = new Map(); const listeners = new Set();
ws.onmessage = ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const {res, rej} = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
  else for (const l of [...listeners]) l(m);
};
const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
  const id = ++next; pending.set(id, {res, rej}); ws.send(JSON.stringify({id, method, params, sessionId})); });
const once = (method, sessionId) => new Promise(res => {
  const l = m => { if (m.method === method && m.sessionId === sessionId) { listeners.delete(l); res(m.params); } };
  listeners.add(l); });
let code = 0;
try {
  for (const spec of JSON.parse(specs)) {
    const {targetId} = await send('Target.createTarget', {url: 'about:blank'});
    const {sessionId} = await send('Target.attachToTarget', {targetId, flatten: true});
    const net = [];
    const watch = m => { if (m.sessionId === sessionId && m.method === 'Network.requestWillBeSent' && /^(https?|wss?):/.test(m.params.request.url)) net.push(m.params.request.url); };
    listeners.add(watch);
    await send('Page.enable', {}, sessionId);
    await send('Network.enable', {}, sessionId);
    await send('Network.setBlockedURLs', {urls: ['http://*', 'https://*', 'ws://*', 'wss://*']}, sessionId);
    await send('Emulation.setDeviceMetricsOverride', {width: spec.width, height: spec.height, deviceScaleFactor: spec.scale, mobile: spec.mobile}, sessionId);
    const loaded = once('Page.loadEventFired', sessionId);
    await send('Page.navigate', {url}, sessionId);
    await loaded;
    await send('Runtime.evaluate', {expression: 'document.fonts.ready.then(() => true)', awaitPromise: true}, sessionId);
    const m = await send('Page.getLayoutMetrics', {}, sessionId);
    const h = Math.ceil(m.cssContentSize.height);
    const shot = await send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: true,
      clip: {x: 0, y: 0, width: spec.width, height: h, scale: 1}}, sessionId);
    fs.writeFileSync(spec.out, Buffer.from(shot.data, 'base64'));
    listeners.delete(watch);
    console.log(`${spec.out}: ${spec.width} x ${h} CSS px, device scale ${spec.scale}` +
      (net.length ? `; ${net.length} network request(s) blocked: ${net.join(' ')}` : '; no network request'));
    await send('Target.closeTarget', {targetId});
  }
} catch (e) { console.error(String(e && e.stack || e)); code = 1; }
ws.close(); await done(code);
"""


def cmd_shots(args):
    if len(args) < 2:
        print(__doc__); return 2
    page, d = os.path.abspath(args[0]), os.path.abspath(args[1])
    if not os.path.isfile(page):
        sys.exit(f"{page}: no such file")
    os.makedirs(d, exist_ok=True)
    stem = os.path.splitext(os.path.basename(page))[0]
    specs = [{"width": 1280, "height": 800, "scale": 1, "mobile": False, "out": os.path.join(d, f"{stem}-1280.png")},
             {"width": 390, "height": 844, "scale": 2, "mobile": True, "out": os.path.join(d, f"{stem}-390.png")}]
    chrome = os.environ.get("CHROMIUM", "/usr/bin/chromium")
    p = subprocess.run(["node", "--input-type=module", "-e", SHOTS_JS, chrome, "file://" + page, json.dumps(specs)],
                       capture_output=True, text=True, timeout=300)
    print(p.stdout.strip())
    if p.returncode:
        print(p.stderr.strip()); return 1
    return 0


# ---------------------------------------------------------------- main

def main(argv):
    if len(argv) < 2 or argv[1] in ("-h", "--help") or (len(argv) > 2 and argv[2] in ("-h", "--help")):
        print(__doc__); return 0 if len(argv) >= 2 else 2
    cmd = {"check": cmd_check, "selftest": cmd_selftest, "run": cmd_run, "shots": cmd_shots}.get(argv[1])
    if cmd is None:
        print(f"no subcommand {argv[1]!r}\n" + __doc__); return 2
    return cmd(argv[2:])


if __name__ == "__main__":
    sys.exit(main(sys.argv))
