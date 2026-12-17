#!/usr/bin/env python3
"""Builds the showcase's page, docs/showcase/site/index.html, from committed data (docs/showcase/plan.md, steps 8a and 8b).

    python3 docs/showcase/page/build.py

Every number on the page is an element bound to its data key (`data-k`, with `data-f` its format) under the
data root docs/showcase (a run's outputs under data/<crate>/<version>/, the corpus, a crate's correctness.json), formatted by `tools/showcase.py`'s own `fmt` and read by its own `value`, so
that `python3 tools/showcase.py check docs/showcase/site/index.html --data docs/showcase`
computes each again. A text that holds a digit and is no figure (a name such as cm6 or UTF-8, a target of
docs/foundation/ferrum-foundation.md §1) is marked `data-literal` with its reason. Words that judge a comparison
(faster, slower, about the same) are computed here from the same values and the band of tools/bench_report.py,
max(1.25, 1 + 2s) over the two sides. The prose with no number is in prose.py. The output is the same bytes on
every run.
"""
import html
import json
import os
import re
import subprocess
import sys
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools"))
from showcase import fmt, value  # noqa: E402

sys.path.insert(0, HERE)
import prose  # noqa: E402

DATA = os.path.join(ROOT, "docs", "showcase")      # the page's data root: every key names its file from here
RUN_KEY = "data/ferrum-state/0.2.0/"                 # the run's directory, as a key names it
RUN = os.path.join(DATA, *RUN_KEY.strip("/").split("/"))
OUT = os.path.join(ROOT, "docs", "showcase", "site", "index.html")
CORRECTNESS = os.path.join(ROOT, "docs", "showcase", "bench", "ferrum-state", "correctness.json")
STYLE = os.path.join(HERE, "style.css")
SCRIPT = os.path.join(HERE, "page.js")

KEY_NS = 1_000_000          # the core's keystroke target, 1 ms, in ns (docs/foundation/ferrum-foundation.md §1)
FRAME_NS = 8_333_333        # one frame at 120 Hz, in ns (the same section)

DOCS = ["typical-latin", "typical-han", "large-latin", "large-han"]
SCRIPT_OF = {"latin": "Latin", "han": "Han"}


# ---------------------------------------------------------------- binding helpers

def V(k):
    return value(DATA, k)


def esc(s):
    return html.escape(s, quote=True)


def num(k, f="text", cls="n"):
    """An element bound to key or expression k, its text the value under format f."""
    return f'<span class="{cls}" data-k="{esc(k)}" data-f="{f}">{esc(fmt(V(k), f))}</span>'


def lit(text, reason):
    return f'<span data-literal="{esc(reason)}">{esc(text)}</span>'


LITERALS = {
    "[cm6]": lit("cm6", "the short name of CodeMirror 6"),
    "[CodeMirror 6]": lit("CodeMirror 6", "a product's name"),
    "[UTF-8]": lit("UTF-8", "a standard's name"),
    "[UTF-16]": lit("UTF-16", "a standard's name"),
    "[1 ms]": lit("1 ms", "the maintainer's keystroke target, docs/foundation/ferrum-foundation.md §1"),
    "[8.3 ms]": lit("8.3 ms", "one frame at 120 Hz, the maintainer's target, docs/foundation/ferrum-foundation.md §1"),
    "[120 Hz]": lit("120 Hz", "the display rate of the maintainer's target, docs/foundation/ferrum-foundation.md §1"),
    "[V8]": lit("V8", "the name of Node's JavaScript engine"),
    "[99th]": lit("99th", "the plan's rule for the large note, docs/showcase/plan.md \"Documents\""),
    "[D6]": lit("D6", "a decision's id, .claude/rules/decisions.md"),
    "[state.imp.001]": lit("state.imp.001", "a register row's id"),
    "[state.imp.026]": lit("state.imp.026", "a register row's id"),
    "[UAX #29]": lit("UAX #29", "a Unicode standard's name"),
    "[state.imp.027]": lit("state.imp.027", "a register row's id"),
    "[state.imp.028]": lit("state.imp.028", "a register row's id"),
    "[state.imp.029]": lit("state.imp.029", "a register row's id"),
    "[state.imp.010]": lit("state.imp.010", "a register row's id"),
    "[1.25×]": lit("1.25×", "the floor of tools/bench_report.py's band, max(1.25, 1 + 2s)"),
    "[Q236]": ('<a href="../../decisions/ferrum-state.md">'
               + lit("Q236", "a question's id; its decision is docs/decisions/ferrum-state.md \"2026-12-17 · Q236\"")
               + '</a>'),
    "[1 ns]": lit("1 ns", "tools/bench_report.py's threshold for a time near the clock's resolution (floor)"),
}


def T(s):
    """Prose with its literal tokens replaced."""
    for k, v in LITERALS.items():
        s = s.replace(k, v)
    return s


def para(pid, cls="lede"):
    text = prose.P.get(pid)
    return f'<p class="{cls}">{T(text)}</p>' if text else ""


def SK(runner, out, path):
    """A key into summary.json: the statistics of one output's number over the run's rounds."""
    return f"{RUN_KEY}summary.json:{runner}['out/{runner}/{out}.json'].{path}"


def RK(runner, rnd, out, path):
    """A key into one round's output."""
    return f"{RUN_KEY}{runner}/{rnd}/out/{runner}/{out}.json:{path}"


def E(template, *keys):
    """An expression: each %s of template is one key, as a {key} term."""
    return template % tuple("{%s}" % k for k in keys)


# ---------------------------------------------------------------- comparisons, bars, costs

COSTS = []      # (section, html) of each comparison where Ferrum is slower beyond the band
OVER = []       # (section, html) of each Ferrum figure above its target


BAND_FLOOR = 1.25   # tools/bench_report.py's band, max(1.25, 1 + 2s): its floor


def ratio(expr, rough=False):
    """A ratio; rough, to two figures with "about", where the figure is one value per round (a slowest keystroke)
    and the rounds differ widely."""
    return f'about {num(expr, "sig2")}×' if rough else num(expr, "ratio1")


ROUNDS_SPREAD = "the two rounds' spread"


def verdict(fm, fb, cm, cb, band_expr=None, rough=False, spread=ROUNDS_SPREAD):
    """The verdict's words with the ratio and the band bound to their keys. Within the band, the words say what set
    it: the floor, where the spread allows less, or the spread; `spread` names what the band's spread is taken over
    (the two rounds for a time; the ten constructions for memory, as memory() sets its band)."""
    if band_expr is None:
        band_expr = E("max(%s, %s)", fb, cb)
    j = _judge_expr(fm, cm, band_expr)
    if j == "faster":
        return f'<p class="v faster">Ferrum {ratio(E("%s / %s", cm, fm), rough)} faster</p>', j
    if j == "slower":
        return f'<p class="v slower">Ferrum {ratio(E("%s / %s", fm, cm), rough)} slower</p>', j
    if V(band_expr) <= BAND_FLOOR:
        return (f'<p class="v same">About the same: within {num(band_expr, "ratio2")}, the smallest difference '
                f'the page counts; {spread} alone would allow less</p>'), j
    return (f'<p class="v same">About the same: within the band of {num(band_expr, "ratio2")} '
            f'that {spread} sets</p>'), j


def rounds(r, doc, path, f="time-ns"):
    """One output's number in each of the run's two rounds, both bound: "a and b"."""
    return num(RK(r, 1, doc, path), f) + " and " + num(RK(r, 2, doc, path), f)


def per_round(fr, cr, doc, path, target, what, section):
    """A figure that is one value per round (a slowest keystroke): bars of each round's value on each side, and its
    comparison as the range of the two rounds' ratios and of their shares of the target, never a ratio of means.
    A verdict only where both rounds' ratios lie beyond the band's floor on the same side."""
    f1, f2 = RK(fr, 1, doc, path), RK(fr, 2, doc, path)
    c1, c2 = RK(cr, 1, doc, path), RK(cr, 2, doc, path)
    out = bars(f"{section}-{doc}", [("Ferrum, first round", f1, "fe"), ("Ferrum, second round", f2, "fe"),
                                    (T("[cm6], first round"), c1, "cm"), (T("[cm6], second round"), c2, "cm")])
    up = E("min(%s / %s, %s / %s)", c1, f1, c2, f2)        # cm6 over Ferrum, the smaller round
    hi = E("max(%s / %s, %s / %s)", c1, f1, c2, f2)
    dn = E("min(%s / %s, %s / %s)", f1, c1, f2, c2)        # Ferrum over cm6, the smaller round
    dhi = E("max(%s / %s, %s / %s)", f1, c1, f2, c2)
    if V(up) > BAND_FLOOR:
        j = "faster"
        out += (f'<p class="v faster">Ferrum faster in each round: between about {num(up, "sig2")}× and '
                f'{num(hi, "sig2")}×</p>')
    elif V(dn) > BAND_FLOOR:
        j = "slower"
        out += (f'<p class="v slower">Ferrum slower in each round: between about {num(dn, "sig2")}× and '
                f'{num(dhi, "sig2")}×</p>')
    else:
        j = "same"
        out += (f'<p class="v same">No verdict: the two rounds are not both beyond {T("[1.25×]")} on the same '
                f'side ({T("[cm6]")}\'s over Ferrum\'s, {num(E("%s / %s", c1, f1), "sig2")}× and '
                f'{num(E("%s / %s", c2, f2), "sig2")}×)</p>')
    sh = lambda a, b: (num(E("min(%s, %s) / " + str(target[0]) + " * 100", a, b), "sig2") + "% to "
                       + num(E("max(%s, %s) / " + str(target[0]) + " * 100", a, b), "sig2") + "%")
    out += f'<p class="t">{T(target[1])}, round by round: Ferrum {sh(f1, f2)}, {T("[cm6]")} {sh(c1, c2)}</p>'
    if max(V(f1), V(f2)) > KEY_NS and target[0] == KEY_NS:
        OVER.append((section, f'{what}: Ferrum {num(f1, "time-ns")} and {num(f2, "time-ns")} in the two rounds, '
                              f'against the {T("[1 ms]")} target'))
    if j == "slower":
        COSTS.append((section, f'{what}: Ferrum {num(f1, "time-ns")} and {num(f2, "time-ns")}, {T("[cm6]")} '
                               f'{num(c1, "time-ns")} and {num(c2, "time-ns")} in the two rounds'))
    return out


def _judge_expr(fm, cm, band_expr):
    r = V(cm) / V(fm)
    b = V(band_expr)
    return "faster" if r > b else "slower" if r < 1 / b else "same"


def bars(chart_id, rows, f="time-ns"):
    """A bar chart, linear from zero: rows are (label, key, css class)."""
    vals = [V(k) for _, k, _ in rows]
    top = max(vals)
    out = [f'<div class="chart" data-chart="{esc(chart_id)}" data-scale="linear">']
    for (label, k, cls), v in zip(rows, vals):
        w = 100.0 * v / top
        out.append(f'<div class="row"><span class="who">{label}</span><span class="track">'
                   f'<span class="bar {cls}" data-bar="x" data-k="{esc(k)}" style="width:{w:.3f}%"></span>'
                   f'</span>{num(k, f, "n val")}</div>')
    out.append("</div>")
    return "".join(out)


def share(k, target):
    """A time as a share of a target in ns."""
    return num(E("%s / " + str(target) + " * 100", k), "sig2") + "%"


def pair(chart_id, fr, cr, out, path, target=None, what="", section="", fout=None, cout=None, rough=False):
    """Ferrum's and cm6's figure at the same path of two runners' outputs: bars, verdict, share of the target."""
    fb_ = SK(fr, fout or out, path)
    cb_ = SK(cr, cout or out, path)
    fm, fb, cm, cb = fb_ + ".mean", fb_ + ".band", cb_ + ".mean", cb_ + ".band"
    html_ = bars(chart_id, [("Ferrum", fm, "fe"), (T("[cm6]"), cm, "cm")])
    v, j = verdict(fm, fb, cm, cb, rough=rough)
    html_ += v
    if target:
        tk, tname = target
        html_ += (f'<p class="t">{T(tname)}: Ferrum {share(fm, tk)}, '
                  f'{T("[cm6]")} {share(cm, tk)}</p>')
        if tk == KEY_NS and V(fm) > tk:
            OVER.append((section, f'{what}: Ferrum {num(fm, "time-ns")} and {T("[cm6]")} {num(cm, "time-ns")} '
                                  f'per keystroke, against the {T("[1 ms]")} target'))
    if j == "slower":
        COSTS.append((section, f'{what}: Ferrum {num(fm, "time-ns")}, {T("[cm6]")} {num(cm, "time-ns")} '
                               f'({num(E("%s / %s", fm, cm), "ratio1")} as long)'))
    return html_


KEY_T = (KEY_NS, "Of the [1 ms] keystroke target")
FRAME_T = (FRAME_NS, "Of one [8.3 ms] frame")


# ---------------------------------------------------------------- the parts of the page

def doc_label(doc, lower=False):
    size, script = doc.split("-")
    first = "Typical" if size == "typical" else "Large"
    return f'{first.lower() if lower else first} note, {SCRIPT_OF[script]} script'


def doc_facts(doc):
    lines = SK("opening-ferrum", doc, "doc_lines.mean")
    cps = SK("typing-ferrum", doc, "doc_code_points.mean")
    b8 = SK("opening-ferrum", doc, "doc_length.mean")
    b16 = SK("opening-cm6", doc, "doc_length.mean")
    return (f'<p class="facts">{num(lines, "int")} lines, {num(cps, "int")} characters '
            f'({num(b8, "int")} {T("[UTF-8]")} bytes, {num(b16, "int")} {T("[UTF-16]")} units)</p>')


CORPUS_DOCS = "corpus/documents.json"
CORPUS_DIST = "corpus/distribution.json"
CORR_KEY = "bench/ferrum-state/correctness.json"


def size_range(cid, of):
    """The size a corpus document or block was picked at, and its range with one source left out (plan.md
    "Weights"), each bound to corpus/documents.json."""
    d = f"{CORPUS_DOCS}:documents[id={cid}]."
    r = d + "target_range_one_source_left_out."
    assert V(d + "percentile") % 10 not in (1, 2, 3) or V(d + "percentile") % 100 in (11, 12, 13)
    return (f'<p class="c">Picked closest to the {num(d + "percentile", "int")}th percentile of {of} by size, '
            f'{num(d + "target_bytes", "int")} bytes. With one source of the corpus left out, that percentile '
            f'lies between {num(r + "lowest.value", "int")} bytes (without {num(r + "lowest.source_left_out")}) '
            f'and {num(r + "highest.value", "int")} bytes (without {num(r + "highest.source_left_out")}).</p>')


def block_text(doc):
    """The block typed into doc, from the run's own keys; a digit in it bound to its key."""
    script = doc.split("-")[1]
    keys_file = os.path.join(RUN, "typing-ferrum", "1", "out", "typing-ferrum", f"{doc}.json")
    keys = json.load(open(keys_file, encoding="utf-8"))["keys"]
    out = []
    for i, ch in enumerate(keys):
        if any(unicodedata.category(c) in ("Nd", "No") for c in ch):
            out.append(num(RK("typing-ferrum", 1, doc, f"keys[{i}]")))
        elif ch == "\n":
            out.append("<br>")
        else:
            out.append(esc(ch))
    return f'<blockquote class="block" lang="{"zh" if script == "han" else "en"}">{"".join(out)}</blockquote>'


def scenario_rows(size):
    """The scenarios on the typical (or large) documents, the two scripts side by side."""
    docs = [f"{size}-latin", f"{size}-han"]
    sect = "typical" if size == "typical" else "large"
    out = []
    head = "".join(f'<div class="col"><h4>{doc_label(d)}</h4>{doc_facts(d)}{size_range(d, "notes")}</div>'
                   for d in docs)
    out.append(f'<div class="duo docs">{head}</div>')

    def scen(title, pid, cells):
        out.append(f'<article class="scenario"><h3>{title}</h3>{para(pid, "sub")}<div class="duo">')
        for d, c in zip(docs, cells):
            out.append(f'<div class="col"><p class="which">{doc_label(d)}</p>{c}</div>')
        out.append("</div></article>")

    scen("Opening the note", f"open-{sect}", [
        pair(f"open-{d}", "opening-ferrum", "opening-cm6", d, "steady.median_ns", FRAME_T,
             f"Opening the {doc_label(d, True)}", sect)
        + f'<p class="c">Median of {num(SK("opening-ferrum", d, "steady.count.mean"), "int")} openings, '
          f'after the first</p>' for d in docs])
    scen("Typing a block of text", f"type-{sect}", [
        pair(f"type-{d}", "typing-ferrum", "typing-cm6", d, "steady.median_ns", KEY_T,
             f"A keystroke in the {doc_label(d, True)}", sect)
        + f'<p class="c">Median keystroke of {num(SK("typing-ferrum", d, "steady.count.mean"), "int")}, '
          f'typed at the end of line {num(SK("typing-ferrum", d, "line.number.mean"), "int")}'
          f'{", one character per keystroke" if d.endswith("han") else ""}</p>' for d in docs])
    scen("Pasting a block of text", f"paste-block-{sect}", [
        pair(f"paste-b-{d}", "pasting-ferrum", "pasting-cm6", f"{d}-block", "steady.median_ns", KEY_T,
             f"Pasting a block into the {doc_label(d, True)}", sect)
        + f'<p class="c">Median of {num(SK("pasting-ferrum", d + "-block", "steady.count.mean"), "int")} pastes '
          f'of {num(SK("pasting-ferrum", d + "-block", "pasted_lines.mean"), "int")} line(s)</p>' for d in docs])
    scen("Pasting a whole note", f"paste-typical-{sect}", [
        pair(f"paste-t-{d}", "pasting-ferrum", "pasting-cm6", f"{d}-typical", "steady.median_ns", KEY_T,
             f"Pasting a typical note into the {doc_label(d, True)}", sect)
        + f'<p class="c">Median of {num(SK("pasting-ferrum", d + "-typical", "steady.count.mean"), "int")} pastes '
          f'of {num(SK("pasting-ferrum", d + "-typical", "pasted_lines.mean"), "int")} lines</p>' for d in docs])
    scen("Typing with a cursor at every occurrence of a word", f"cursors-{sect}", [
        pair(f"cur-{d}", "many-cursors-ferrum", "many-cursors-cm6", d, "steady.median_ns", KEY_T,
             f'A keystroke at {num(SK("many-cursors-ferrum", d, "cursors.mean"), "int")} cursors in the '
             f'{doc_label(d, True)}', sect)
        + f'<p class="c">Median keystroke of {num(SK("many-cursors-ferrum", d, "steady.count.mean"), "int")}, '
          f'with {num(SK("many-cursors-ferrum", d, "cursors.mean"), "int")} cursors</p>' for d in docs])
    scen("Saving the editor's state", f"save-{sect}", [
        pair(f"save-{d}", "saving-ferrum", "saving-cm6", d, "saving.steady.median_ns", FRAME_T,
             f"Saving the state of the {doc_label(d, True)}", sect)
        + f'<p class="c">Median of {num(SK("saving-ferrum", d, "saving.steady.count.mean"), "int")} saves to '
          f'JSON text, with {num(SK("saving-ferrum", d, "cursors.mean"), "int")} cursors</p>' for d in docs])
    scen("Restoring the editor's state", f"restore-{sect}", [
        pair(f"restore-{d}", "saving-ferrum", "saving-cm6", d, "restoring.steady.median_ns", FRAME_T,
             f"Restoring the state of the {doc_label(d, True)}", sect)
        + f'<p class="c">Median of {num(SK("saving-ferrum", d, "restoring.steady.count.mean"), "int")} '
          f'restores from JSON text</p>' for d in docs])
    return "".join(out)


def pauses():
    out = ['<div class="table-wrap"><table class="tbl"><thead><tr><th>Note</th><th>Side</th>'
           '<th>Median</th><th>Slowest in a hundred</th><th>Slowest, each round</th></tr></thead><tbody>']
    for d in DOCS:
        for side, r in (("Ferrum", "typing-ferrum"), (T("[cm6]"), "typing-cm6")):
            cells = "".join(f'<td>{num(SK(r, d, "steady." + s + ".mean"), "time-ns")}</td>'
                            for s in ("median_ns", "p99_ns"))
            cells += f'<td>{rounds(r, d, "steady.max_ns")}</td>'
            out.append(f'<tr><td>{doc_label(d)}</td><td>{side}</td>{cells}</tr>')
    out.append('</tbody></table></div><p class="c">The median and the slowest in a hundred are the mean of the two '
               'rounds\'. The slowest is a single keystroke in each round, so each round\'s is shown: the two can '
               'differ widely.</p>')
    charts = []
    for d in ("typical-latin", "typical-han"):
        charts.append(f'<div class="col"><h4>{doc_label(d)}: the slowest keystroke in a hundred</h4>'
                      + pair(f"p99-{d}", "typing-ferrum", "typing-cm6", d, "steady.p99_ns", KEY_T,
                             f"The slowest keystroke in a hundred, {doc_label(d, True)}", "pauses")
                      + "</div>")
    slowest = []
    for d in DOCS:
        slowest.append(f'<div class="col"><h4>{doc_label(d)}: the slowest keystroke</h4>'
                       + per_round("typing-ferrum", "typing-cm6", d, "steady.max_ns", KEY_T,
                                   f"The slowest keystroke, {doc_label(d, True)}", "max")
                       + "</div>")
    return (f'<div class="duo">{"".join(charts)}</div>'
            f'<h3>The slowest keystroke, round by round</h3><p class="sub">The slowest keystroke is one keystroke in '
            f'each round, so its two rounds are shown apart, and the comparison is each round\'s ratio, never the '
            f'ratio of their means.</p><div class="quad">{"".join(slowest)}</div>' + "".join(out))


def mem_keys(side, doc, fig):
    return [RK(f"memory-{side}", r, doc, f"{fig}_constructions[{i}]") for r in (1, 2) for i in range(5)]


def spread_expr(keys):
    terms = ", ".join("{%s}" % k for k in keys)
    return f"(max({terms}) - min({terms})) / min({terms})"


def memory():
    out = []
    for fig, title in (("state_bytes", "Holding the note, with its cursor"),
                       ("typed_states_bytes", "Keeping a history of states, one per keystroke of the typed block")):
        out.append(f'<article class="scenario"><h3>{title}</h3>{para("mem-" + fig, "sub")}<div class="quad">')
        for d in DOCS:
            fm = SK("memory-ferrum", d, fig + ".mean")
            cm = SK("memory-cm6", d, fig + ".mean")
            fk, ck = mem_keys("ferrum", d, fig), mem_keys("cm6", d, fig)
            band = f"max(1.25, 1 + 2 * max({spread_expr(fk)}, {spread_expr(ck)}))"
            cell = bars(f"mem-{fig}-{d}", [("Ferrum", fm, "fe"), (T("[cm6]"), cm, "cm")], "bytes")
            v, j = verdict(fm, None, cm, None, band,
                           spread="the larger spread over each side's ten constructions")
            v = v.replace(" faster<", " smaller<").replace(" slower<", " larger<")
            cell += v
            rng = lambda ks: (num("min(%s)" % ", ".join("{%s}" % k for k in ks), "bytes") + " to "
                              + num("max(%s)" % ", ".join("{%s}" % k for k in ks), "bytes"))
            cell += (f'<p class="c">Over ten constructions: Ferrum {rng(fk)}; {T("[cm6]")} {rng(ck)}'
                     + (f'; {num(SK("memory-ferrum", d, "typed_states_kept.mean"), "int")} states kept'
                        if fig == "typed_states_bytes" else "") + "</p>")
            if j == "slower":
                COSTS.append(("memory", f'{title} ({doc_label(d, True)}): Ferrum {num(fm, "bytes")}, '
                                        f'{T("[cm6]")} {num(cm, "bytes")} '
                                        f'({num(E("%s / %s", fm, cm), "ratio1")} as much)'))
            out.append(f'<div class="col"><h4>{doc_label(d)}</h4>{cell}</div>')
        out.append("</div></article>")
    d = "typical-latin"
    out.append('<article class="scenario"><h3>What the runtime and the engine cost before any note</h3>'
               f'{para("mem-runtime", "sub")}<div class="table-wrap"><table class="tbl"><tbody>'
               f'<tr><td>{T("[cm6]")}: the JavaScript runtime\'s heap at start (Node, before the engine loads)</td>'
               f'<td>{num(SK("memory-cm6", d, "runtime.heap_bytes_at_start.mean"), "bytes")}</td></tr>'
               f'<tr><td>{T("[cm6]")}: loading the engine adds</td>'
               f'<td>{num(SK("memory-cm6", d, "engine_loaded_heap_bytes.mean"), "bytes")}</td></tr>'
               f'<tr><td>{T("[cm6]")}: kept after the engine\'s first use (compiled code and type feedback)</td>'
               f'<td>{num(SK("memory-cm6", d, "first_use_kept_bytes.mean"), "bytes")}</td></tr>'
               f'<tr><td>Ferrum: the program\'s heap at start</td>'
               f'<td>{num(SK("memory-ferrum", d, "runtime.heap_bytes_at_start.mean"), "bytes")}</td></tr>'
               f'<tr><td>Ferrum: kept after the engine\'s first use (lazily built tables)</td>'
               f'<td>{num(SK("memory-ferrum", d, "first_use_kept_bytes.mean"), "bytes")}</td></tr>'
               '</tbody></table></div><p class="c">On the typical Latin note; the runtime\'s figures are the '
               'runtime\'s, not the engine\'s.</p></article>')
    return "".join(out)


def cold_start():
    d = "typical-latin"
    fs, cs = "cold-start-ferrum", "cold-start-cm6"

    def k(r, p):
        return SK(r, d, p + ".mean")
    rows = [
        ("The whole start, as the launcher sees it", "started.wall.steady.median_ns"),
        ("of which the runtime's own empty start (labeled the runtime's)", "runtime_empty.wall.steady.median_ns"),
        ("The program's own time: from its first statement to the note opened and the block typed",
         "started.inside.steady.median_ns"),
    ]
    out = ['<div class="duo">']
    out.append('<div class="col"><h4>The program\'s own time</h4>'
               + pair("cold-inside", fs, cs, d, "started.inside.steady.median_ns", None,
                      "The program's own time at a cold start", "cold")
               + f'<p class="c">On the {doc_label(d, True)}, with its block: median of '
                 f'{num(k(fs, "started.inside.steady.count"), "int")} starts, '
                 f'each typing {num(k(fs, "keystrokes"), "int")} keystrokes</p></div>')
    out.append('<div class="col"><h4>The runtime\'s own empty start</h4>'
               + bars("cold-runtime", [("Rust program", k(fs, "runtime_empty.wall.steady.median_ns"), "fe"),
                                       ("Node", k(cs, "runtime_empty.wall.steady.median_ns"), "cm")])
               + '<p class="c">A program that prints one line and does nothing else: the runtime\'s cost, '
                 'not the engine\'s</p></div>')
    out.append("</div>")
    out.append('<div class="table-wrap"><table class="tbl"><thead><tr><th></th><th>Ferrum</th>'
               f'<th>{T("[cm6]")}</th></tr></thead><tbody>')
    for label, p in rows:
        out.append(f'<tr><td>{label}</td><td>{num(k(fs, p), "time-ns")}</td><td>{num(k(cs, p), "time-ns")}</td></tr>')
    out.append(f'<tr><td>From the program\'s first statement to the engine loaded (Ferrum\'s is mapped with the '
               f'program, before its first statement)</td><td>—</td>'
               f'<td>{num(k(cs, "started.engine_loaded.steady.median_ns"), "time-ns")}</td></tr>')
    out.append(f'<tr><td>From the program\'s first statement to the note opened (on {T("[cm6]")}, the engine\'s '
               f'loading included)</td><td>{num(k(fs, "started.opened.steady.median_ns"), "time-ns")}</td>'
               f'<td>{num(k(cs, "started.opened.steady.median_ns"), "time-ns")}</td></tr>')
    out.append(f'<tr><td>Opening the note once the engine is loaded: the file read and the state built (on '
               f'{T("[cm6]")}, the difference of the two medians above)</td>'
               f'<td>{num(k(fs, "started.opened.steady.median_ns"), "time-ns")}</td>'
               f'<td>{num(E("%s - %s", k(cs, "started.opened.steady.median_ns"), k(cs, "started.engine_loaded.steady.median_ns")), "time-ns")}</td></tr>')
    out.append(f'</tbody></table></div><p class="c">Every figure of this table is on the {doc_label(d, True)}. '
               f'Each row from the first statement runs to a later point of the same start, so these rows '
               f'overlap and do not add up.</p>')
    # first keystrokes against steady ones
    out.append(f'<h4>The first keystrokes of a session against later ones</h4>{para("cold-first", "sub")}'
               '<div class="table-wrap"><table class="tbl"><thead><tr><th>Typical note</th><th>Side</th>'
               '<th>First block: median</th><th>First block: slowest</th><th>Later: median</th>'
               '<th>Later: slowest</th></tr></thead><tbody>')
    for dd in ("typical-latin", "typical-han"):
        for side, r in (("Ferrum", "typing-ferrum"), (T("[cm6]"), "typing-cm6")):
            out.append(f'<tr><td>{SCRIPT_OF[dd.split("-")[1]]}</td><td>{side}</td>'
                       f'<td>{num(SK(r, dd, "first.median_ns.mean"), "time-ns")}</td>'
                       f'<td>{rounds(r, dd, "first.max_ns")}</td>'
                       f'<td>{num(SK(r, dd, "steady.median_ns.mean"), "time-ns")}</td>'
                       f'<td>{rounds(r, dd, "steady.max_ns")}</td></tr>')
            f1, f2 = RK(r, 1, dd, "first.max_ns"), RK(r, 2, dd, "first.max_ns")
            if r == "typing-ferrum" and max(V(f1), V(f2)) > KEY_NS:
                OVER.append(("cold", f'The slowest of the first block\'s keystrokes on {side}, '
                                     f'{doc_label(dd, True)}: {num(f1, "time-ns")} and {num(f2, "time-ns")} in '
                                     f'the two rounds, against the {T("[1 ms]")} target'))
    out.append('</tbody></table></div><p class="c">From the typing runs, not from the cold starts: the first '
               'typing of the block in each run\'s process, which has already opened its note, against the '
               'typings after it. A median is the mean of the two rounds\'; a slowest is one keystroke in each '
               'round, both shown.</p>')
    return "".join(out)


PAR = [("Ferrum, a second thread sharing the state", "parallel-ferrum", "fe"),
       ("[cm6] on its one thread, the search in slices", "parallel-cm6-main", "cm"),
       ("[cm6], a worker sent a copy of the text", "parallel-cm6-worker", "cm2"),
       ("[cm6], a worker kept current by each edit", "parallel-cm6-changes", "cm3")]

# What each way's thread that handles typing spends on the work beside typing (docs/decisions/method.md, Q17, item 2):
# the output's record, what one of its items is, and what the thread does in it
# (docs/showcase/bench/ferrum-state/method.md "Parallel work").
TYPING_COST = {
    "parallel-ferrum": ("handoffs", "per search", "handing the state over"),
    "parallel-cm6-main": ("searches", "per search", "the search itself"),
    "parallel-cm6-worker": ("copies", "per search", "copying the text and sending it"),
    "parallel-cm6-changes": ("sends", "per change", "sending the edit's changes"),
}


def cost_key(r, d, stat="time.median_ns"):
    return SK(r, d, f"{TYPING_COST[r][0]}.{stat}")


def cost_verdicts(d, rough=False, section="parallel"):
    """Bars of each way's typing-thread cost on d, and Ferrum's against each cm6 way's."""
    rows = [(T(f"{lbl}: {TYPING_COST[r][2]}, {TYPING_COST[r][1]}"), cost_key(r, d) + ".mean", cls)
            for lbl, r, cls in PAR]
    cell = bars(f"par-cost-{d}", rows)
    fm, fb = cost_key("parallel-ferrum", d) + ".mean", cost_key("parallel-ferrum", d) + ".band"
    for lbl, r, _ in PAR[1:]:
        cm, cb = cost_key(r, d) + ".mean", cost_key(r, d) + ".band"
        v, j = verdict(fm, fb, cm, cb, rough=rough)
        if j == "slower":
            COSTS.append((section, f'The typing thread\'s time on the work beside typing, {doc_label(d, True)}, '
                                   f'against {T(lbl)}'))
        v = v.replace(">Ferrum ", ">Ferrum's typing thread spends ", 1).replace(
            " faster</p>", " less time</p>", 1).replace(" slower</p>", " more time</p>", 1)
        v = re.sub(r'(<p class="v \w+">)', lambda m_: m_.group(1) + f"Against {T(lbl)}: ", v, count=1)
        v = v.replace(": About the same:", ": about the same,", 1)
        cell += v.replace('<p class="v', f'<p data-against="{esc(r)}" class="v', 1)
    cell += (f'<p class="c">Medians of Ferrum\'s {num(cost_key("parallel-ferrum", d, "count.mean"), "int")} '
             f'handoffs, the one thread\'s {num(cost_key("parallel-cm6-main", d, "count.mean"), "int")} searches, '
             f'the copying worker\'s {num(cost_key("parallel-cm6-worker", d, "count.mean"), "int")} copies and '
             f'the kept-current worker\'s {num(cost_key("parallel-cm6-changes", d, "count.mean"), "int")} sends. A handoff, a search and a '
             f'copy are one per search; a send is one per change, each keystroke and each return to the opened '
             f'note for the next typing.</p>')
    return cell


def parallel():
    out = ['<h3>What the work costs the thread that handles typing</h3><div class="duo">']
    for d in ("large-latin", "large-han"):
        cell = f'<h4>{doc_label(d)}</h4>' + cost_verdicts(d)
        cell += (f'<p class="c">The worker kept current is first sent the whole note once, '
                 f'{num(SK("parallel-cm6-changes", d, "initial_copy_ns.mean"), "time-ns")}, and holds a second '
                 f'copy of the text.</p>')
        out.append(f'<div class="col">{cell}</div>')
    out.append("</div>")
    m = "parallel-cm6-main"
    sl = lambda d: (f'{num(SK(m, d, "slices.ended_for_keystroke.mean"), "int")} of its '
                    f'{num(SK(m, d, "slices.count.mean"), "int")} slices on the {SCRIPT_OF[d.split("-")[1]]} note')
    out.append(f'<h3>The keystrokes while the work runs</h3>'
               f'<p class="note">At this pace no keystroke met the search. On {T("[cm6]")}\'s one thread, '
               f'{sl("large-latin")} and {sl("large-han")} ended because a keystroke was due: the slowest search '
               f'took {num(SK(m, "large-latin", "searches.time.max_ns.mean"), "time-ns")} (Latin) and '
               f'{num(SK(m, "large-han", "searches.time.max_ns.mean"), "time-ns")} (Han), against a keystroke '
               f'every {num(SK(m, "large-latin", "pace_ns.mean"), "time-ns")}. The other ways search on another '
               f'thread. So the keystrokes\' times below are each way\'s keystroke with its own costs, not a wait for the '
               f'search, and no '
               f'ratio of them is given here: Typing a block of text already compares the keystroke. What a '
               f'keystroke meets when a search runs as it arrives is not measured here.</p>')
    out.append(par_table(("large-latin", "large-han")))
    out.append(f'<p class="c">Each keystroke is timed from its arrival to its new state, one every '
               f'{num(SK("parallel-ferrum", "large-latin", "pace_ns.mean"), "time-ns")}, while the note is '
               f'searched for every occurrence of a word ({num(SK("parallel-ferrum", "large-latin", "word_count.mean"), "int")} '
               f'of them in the Latin note, {num(SK("parallel-ferrum", "large-han", "word_count.mean"), "int")} in '
               f'the Han note) after each change. A median and a slowest in a hundred are the mean of the two '
               f'rounds\'; a slowest is one keystroke in each round, both shown.</p>')
    return "".join(out)


def par_table(docs, label=doc_label):
    """Every way's keystrokes during the search and its typing thread's cost, on each of docs."""
    out = ['<div class="table-wrap"><table class="tbl"><thead><tr><th>Note</th><th>Way</th>'
           '<th>Keystroke: median</th><th>Slowest in a hundred</th><th>Slowest, each round</th>'
           '<th>One search</th><th>The typing thread\'s cost</th></tr></thead><tbody>']
    for d in docs:
        for lbl, r, _ in PAR:
            rec, per, what = TYPING_COST[r]
            c = (f'{num(cost_key(r, d) + ".mean", "time-ns")} {per}, {what}' if r != "parallel-cm6-main"
                 else f'the search itself, between keystrokes')
            cells = "".join(f'<td>{num(SK(r, d, "steady." + s + ".mean"), "time-ns")}</td>'
                            for s in ("median_ns", "p99_ns"))
            cells += f'<td>{rounds(r, d, "steady.max_ns")}</td>'
            out.append(f'<tr><td>{label(d)}</td><td>{T(lbl)}</td>{cells}'
                       f'<td>{num(SK(r, d, "searches.time.median_ns.mean"), "time-ns")}</td><td>{c}</td></tr>')
    out.append("</tbody></table></div>")
    return "".join(out)


# ---------------------------------------------------------------- correctness

def invisible(c):
    return unicodedata.category(c) == "Cf" or 0xE0000 <= ord(c) <= 0xE01EF or 0xFE00 <= ord(c) <= 0xFE0F


def utf16_slice(s, a, b):
    u = s.encode("utf-16-le")
    return u[2 * a:2 * b].decode("utf-16-le", errors="replace")


def seg_html(seg):
    """One box: its visible text, each invisible mark in it shown as a chip."""
    out, run = [], ""
    for c in seg:
        if invisible(c):
            if run:
                out.append(esc(run)); run = ""
            out.append('<span class="mark">mark</span>')
        else:
            run += c
    if run:
        out.append(esc(run))
    return f'<span class="seg">{"".join(out)}</span>'


def segments(text, cuts):
    pts = [0] + sorted(set(cuts))
    return [utf16_slice(text, a, b) for a, b in zip(pts, pts[1:]) if b > a]


def char_names(text):
    names = []
    for c in text:
        n = unicodedata.name(c, "")
        if c in "xX" and c == text[-1]:
            continue
        names.append(lit(n.lower(), "a Unicode character name") if any(ch.isdigit() for ch in n)
                     else esc(n.lower()))
    return ", ".join(names)


CASES = [  # (fixture id, script, what a person sees, a walk or one step)
    ("F0053", "Devanagari", "a syllable and a conjunct, the cursor moving forward through them"),
    ("F0052", "Hangul written as conjoining letters",
     "three syllables: one written as three letters, one as a syllable and a final letter, one precomposed"),
    ("F0022", "emoji", "the flag of England: a black flag followed by invisible tag marks, then a letter"),
    ("F7008", "Han, with a variation selector", "an ideograph with an invisible mark that selects its form, "
                                                "then a letter"),
]


def correctness_cases():
    fx = {e["id"]: e for e in json.load(open(CORRECTNESS, encoding="utf-8"))["fixtures"]}
    out = ['<div class="cases">']
    for fid, script, what in CASES:
        e = fx[fid]
        text = e["input"].get("str") or e["input"].get("string")
        n16 = len(text.encode("utf-16-le")) // 2
        if e["op"] == "findClusterBreak.walk":
            c_cuts, f_cuts = e["cm6"]["ok"]["forward"], e["ferrum"]["ok"]["forward"]
            how = ""
        else:
            c_cuts, f_cuts = [e["cm6"]["ok"], n16], [e["ferrum"]["ok"], n16]
            how = "The first box is the first step forward; the rest of the text follows."
        row = lambda cuts: "".join(seg_html(s) for s in segments(text, cuts))
        out.append(f'<div class="case"><p class="tag">{esc(script)} · constructed · fixture '
                   f'{lit(fid, "a fixture id, docs/parity/ferrum-state/fixtures/text.jsonl")}</p>'
                   f'<p class="what">{esc(what)}.{" " + how if how else ""}</p>'
                   f'<div class="segs"><span class="who">{T("[cm6]")}</span>{row(c_cuts)}</div>'
                   f'<div class="segs"><span class="who">Ferrum</span>{row(f_cuts)}</div>'
                   f'<p class="names">{char_names(text)}</p></div>')
    out.append("</div>")
    return "".join(out)


OPS = {"steps": "a generated case: several operations on a text drawn from a seed",
       "findClusterBreak": "one step of the cursor",
       "findClusterBreak.walk": "the cursor walked through a whole text",
       "countColumn": "counting the columns of a text",
       "findColumn": "finding the offset at a column"}


def fixture_counts():
    """The counts of the fixtures the cases come from, bound to correctness.json's `counts`."""
    c = f"{CORR_KEY}:counts."
    ops = json.load(open(os.path.join(DATA, *CORR_KEY.split("/")), encoding="utf-8"))["counts"]["by_op"]
    assert set(ops) == set(OPS), sorted(ops)
    rows = "".join(f'<tr><td><code>{esc(op)}</code>: {esc(OPS[op])}</td>'
                   f'<td>{num(c + "by_op." + op if re.fullmatch(r"[A-Za-z0-9_@$+-]+", op) else c + "by_op[\'" + op + "\']", "int")}</td></tr>'
                   for op in sorted(ops, key=lambda o: (-ops[o], o)))
    return (f'<p class="sub">The four cases above come from {num(c + "fixtures", "int")} fixtures: every fixture of '
            f'Ferrum\'s tests whose result the improvement changes. The replay of Ferrum\'s released code at its '
            f'verdict ran {num(c + "by_replay.equal", "int")} of them whole and {num(c + "by_replay.part", "int")} in part, '
            f'and found Ferrum\'s result equal to the improved one on what it ran; '
            f'{num(c + "by_replay.none", "int")} hold an input a Rust string cannot hold and were not run.</p>'
            f'<div class="table-wrap"><table class="tbl"><thead><tr><th>What the fixture does</th>'
            f'<th>Fixtures</th></tr></thead><tbody>{rows}</tbody></table></div>')


def correctness():
    cmp_ = lambda p: SK("clusters", "compare", p + ".mean")
    by = json.load(open(os.path.join(RUN, "clusters", "1", "out", "clusters", "compare.json"),
                        encoding="utf-8"))["by_dominant_script"]
    out = [f'<div class="big"><p class="figure">{num(cmp_("cm6_stops_inside_ferrum_cluster"), "int")}</p>'
           f'<p>places where {T("[cm6]")} stops inside what Ferrum keeps as one character, among '
           f'{num(cmp_("positions_read"), "int")} places read in {num(cmp_("lines"), "int")} lines of '
           f'{num(cmp_("notes"), "int")} real notes; and '
           f'{num(cmp_("ferrum_stops_inside_cm6_cluster"), "int")} the other way</p></div>']
    out.append('<div class="table-wrap"><table class="tbl"><thead><tr><th>Main script of the note</th>'
               '<th>Notes</th><th>Lines</th><th>Places where the two differ</th></tr></thead><tbody>')
    for s in sorted(by, key=lambda s: -by[s]["notes"]):
        p = lambda f: SK("clusters", "compare", f"by_dominant_script['{s}'].{f}.mean")
        name = s
        if s == "(none)":
            none = [r for r in json.load(open(os.path.join(DATA, *CORPUS_DIST.split("/")), encoding="utf-8"))["notes"]
                    if not r["dominant_script"]]
            name = ("None: no letter of any one script"
                    + (" (empty notes, and notes of a single character)" if max(r["chars"] for r in none) <= 1 else ""))
        out.append(f'<tr><td>{esc(name)}</td><td>{num(p("notes"), "int")}</td><td>{num(p("lines"), "int")}</td>'
                   f'<td>{num(E("%s + %s", p("cm6_stops_inside_ferrum_cluster"), p("ferrum_stops_inside_cm6_cluster")), "int")}</td></tr>')
    out.append("</tbody></table></div>")
    out.append(para("corr-cases", "sub"))
    out.append(correctness_cases())
    out.append(fixture_counts())
    return "".join(out)


# ---------------------------------------------------------------- all measurements

ENTRIES = "entries.json"
SIZES = ("n", "10n", "100n")
# What n counts, read from the input an entry builds from it (crates/ferrum-state/benches/g8.rs at the tag, `fn entries`
# and the input functions after `// ---- inputs`), and the corpus's largest value in that dimension
# (docs/showcase/plan.md "Extremes are labeled by data"; docs/decisions/method.md, Q15). A dimension the corpus
# measures: (what n counts, its largest value's key, the words of the list under the rule).
DIMS = {
    "lines": ("lines in the document", "overall.lines.max", "lines in one note"),
    "line": ("characters on one line", "overall.line_chars_max.max", "characters on one line of a note"),
    "cluster": ("code points in one character (grapheme cluster)", "overall.cluster_max_cp.max",
                "code points in one character (grapheme cluster)"),
    "ri_run": ("code points in one run of regional indicators", "overall.ri_run_max_cp.max",
               "code points in one run of regional indicators"),
}
# What n counts where the corpus does not measure it.
UNMEASURED = {
    "sections": "the sections of a change",
    "ranges": "the ranges of a set",
    "cursors": "the cursors of a selection",
    "inputs": "the inputs of a configuration",
}
# The three reasons an entry carries neither label, in words (Q15).
NEITHER = {
    "unmeasured": "n counts {what}, which the corpus does not measure",
    "number": "n only sets a number it passes (a position, a length or a value); nothing of that size is built",
    "independent": "its input does not depend on n",
}
# The entries whose timed call receives one part of what their builders made from n, so that the timed input does not
# depend on n (docs/decisions/method.md, "2026-12-17 · What follows the showcase's step 10 stop-loss (M102)", "The
# label"): each with the lines of the tag's g8.rs it rests on, (line number, the line's text stripped). The build
# stops when the tag's g8.rs no longer holds a line, so that the exception is checked against the source.
PART_OF_N = {
    "char.code_point_size": (
        (267, "let c = code_point_at(&chars(n), n / 2).unwrap();"),   # one code point taken from chars(n)
        (268, "r(move || code_point_size(bb(c)))"),                    # the timed call receives that code point
    ),
}
PART_WORDS = {"char.code_point_size": "the timed call receives one code point taken from what n builds"}


def _element_kind(window):
    """What one element of a collection built n times is, from the code that builds it."""
    cps = [chr(int(h, 16)) for h in re.findall(r"'\\u\{([0-9A-Fa-f]+)\}'", window)]
    if cps and all(0x1F1E6 <= ord(c) <= 0x1F1FF for c in cps):
        return "ri_run"                     # regional indicators, one run
    if cps and all(unicodedata.combining(c) for c in cps):
        return "cluster"                    # combining marks after one base: one cluster
    for token, kind in (("format!(", "lines"), ("as char", "line"), ("change(", "sections"),
                        (".range(", "ranges"), (".add(", "ranges"), ("cursor(", "cursors"),
                        (".of(", "inputs"), ("map(Some)", "inputs")):
        if token in window:
            return kind
    raise SystemExit(f"build.py: an input built n times whose element is not recognized: {window.strip()!r}")


def _inline(text):
    """The kinds of the collections a text builds n times itself: `0..n` iterations and `repeat_n(_, <n>)`."""
    kinds = set()
    for m in re.finditer(r"\b0\.\.n\b|repeat_n\([^;]*\bn\b", text):
        end = text.find("\n", m.end())
        window = text[m.start():end if end >= 0 else len(text)]
        if window.rstrip().endswith("{"):   # a `for` loop: its element is on the next line
            nxt = text.find("\n", end + 1)
            window += text[end:nxt if nxt >= 0 else len(text)]
        kinds.add(_element_kind(window))
    return kinds


def _args(text, at):
    """The top-level arguments of the call whose `(` is at `at`."""
    depth, cur, out = 0, [], []
    for ch in text[at + 1:]:
        if ch in "([{":
            depth += 1
        elif ch in ")]}":
            if depth == 0:
                out.append("".join(cur))
                return out
            depth -= 1
        elif ch == "," and depth == 0:
            out.append("".join(cur))
            cur = []
            continue
        cur.append(ch)
    raise SystemExit("build.py: an unclosed call in g8.rs")


def g8_dimensions():
    """Each G8 entry's class, read from the tag's g8.rs, never from a list of names: the kinds of input it builds
    from n, through the input functions it calls with n (each function's kinds read from its own body, down to the
    collections built n times) and the collections it builds itself; an entry of PART_OF_N, whose timed call receives
    one part of what n builds, is `independent` once its g8.rs lines are checked. One measured dimension gives a label against
    the corpus; one unmeasured kind, `unmeasured`; n used with nothing built from it, `number`; a closure that takes
    `_` or never reads n, `independent`. An entry that builds two kinds from n stops the build (Q15 reopens)."""
    st = json.load(open(os.path.join(RUN, "stamp.json"), encoding="utf-8"))
    src = subprocess.run(["git", "show", f'{st["tag"]}:crates/{st["crate"]}/benches/g8.rs'], cwd=ROOT,
                         capture_output=True, text=True, check=True).stdout
    # the top-level functions that take n, their n's place among their parameters, and their bodies
    fns = {}
    for m in re.finditer(r"^fn (\w+)(?:<[^>]*>)?\(([^)]*)\)[^{]*\{\n", src, re.M):
        params = [p.split(":")[0].strip() for p in m.group(2).split(",") if p.strip()]
        if m.group(1) != "entries" and "n" in params:
            end = re.search(r"^\}", src[m.end():], re.M)
            fns[m.group(1)] = (params.index("n"), src[m.end():m.end() + end.start()])
    memo = {}

    def kinds_of(text):
        out = set(_inline(text))
        for name, (k, _) in fns.items():
            for c in re.finditer(rf"(?<![\w.:]){name}(?:::<[^>]*>)?\(", text):
                a = _args(text, c.end() - 1)
                if k < len(a) and re.search(r"\bn\b", a[k]):
                    out |= fn_kinds(name)
        return out

    def fn_kinds(name):
        if name not in memo:
            memo[name] = set()
            memo[name] = kinds_of(fns[name][1])
        return memo[name]

    body_src = src[src.index("fn entries()"):]
    body_src = body_src[:re.search(r"^\}", body_src, re.M).start()]
    heads = list(re.finditer(r'e!\(\s*"([^"]+)",\s*"[^"]+",\s*([A-Z_]+),\s*\|(\w+)\|', body_src))
    classes = {}
    for i, m in enumerate(heads):
        body = body_src[m.end():heads[i + 1].start() if i + 1 < len(heads) else len(body_src)]
        name, _, arg = m.groups()
        if arg == "_" or not re.search(r"\bn\b", body):
            classes[name] = ("independent", None)
            continue
        ks = kinds_of(body)
        if len(ks) > 1:
            raise SystemExit(f"build.py: {name} builds {sorted(ks)} from n: two dimensions (Q15 reopens)")
        if not ks:
            classes[name] = ("number", None)
        else:
            (k,) = ks
            classes[name] = ("label", k) if k in DIMS else ("unmeasured", k)
    lines = src.split("\n")
    for name, held in PART_OF_N.items():
        for no, text in held:
            if no > len(lines) or lines[no - 1].strip() != text:
                raise SystemExit(f"build.py: {name}: g8.rs at {st['tag']} no longer holds line {no} {text!r} "
                                 f"(PART_OF_N); its class must be read again")
        assert name in classes, f"build.py: {name} (PART_OF_N) is no entry of g8.rs"
        classes[name] = ("independent", "part")
    return classes


# Words under an entry whose gap a register row weighs outside the costs above (docs/decisions/ferrum-state.md,
# "2026-12-17 · `state.imp.027`, `.026` and `.029`", decision item 1).
G8_NOTES = {
    "long.replace": "The edit alone, on one very long line. Read the edited line too, "
                    "and the two sides come much closer: see long.replace.read. Weighed by the register row "
                    "[state.imp.010], a document structure that keeps very long lines cheap, a candidate.",
}
G8_COUNTS = {}   # the count of entries in each class, filled by g8_tables and printed by main


def g8_class_counts(classes):
    """The count of entries in each class, as the build prints it."""
    counts = {}
    for cls, k in classes.values():
        key = f"{cls}:{k}" if k else cls
        counts[key] = counts.get(key, 0) + 1
    return dict(sorted(counts.items()))


def g8_verdict(ek, sz):
    k = f"{ek}.sizes[size={sz}]."
    fm, cm, band = k + "after", k + "cm6", k + "band"
    j = _judge_expr(fm, cm, band)
    if j == "faster":
        return f'<td class="v faster">{num(E("%s / %s", cm, fm), "ratio1")} faster</td>'
    if j == "slower":
        return f'<td class="v slower">{num(E("%s / %s", fm, cm), "ratio1")} slower</td>'
    return f'<td class="v same">about the same (band {num(band, "ratio2")})</td>'


def g8_tables():
    entries = json.load(open(os.path.join(RUN, ENTRIES), encoding="utf-8"))
    dims = g8_dimensions()
    G8_COUNTS.update(g8_class_counts(dims))
    assert set(dims) == {e["entry"] for e in entries}, "g8.rs and entries.json name different entries"
    mods = {}
    for e in entries:
        assert [z["size"] for z in e["sizes"]] == list(SIZES)
        mods.setdefault(e["module"], []).append(e)
    out = []
    for mod in sorted(mods):
        slower = any(e["slower_cm6"] for e in mods[mod])
        rows = []
        for e in mods[mod]:
            ek = f'{RUN_KEY}{ENTRIES}:[entry={e["entry"]}]'
            dim = dims[e["entry"]]
            name = f'<code>{esc(e["entry"])}</code>'
            if e["cm6_entry"] and e["cm6_entry"] != e["entry"]:
                name += f'<br><span class="c">against {T("[cm6]")}\'s <code>{esc(e["cm6_entry"])}</code></span>'
            if e["entry"] in G8_NOTES:
                name += f'<br><span class="c">{T(G8_NOTES[e["entry"]])}</span>'
            if e["floor"]:
                name += (f'<br><span class="c">a time under {T("[1 ns]")} at its smallest or largest size: near the clock\'s '
                         f'resolution, its ratio is less precise</span>')
            for i, sz in enumerate(SIZES):
                zk = f"{ek}.sizes[size={sz}]."
                cls, kind = dim
                if cls == "unmeasured":
                    what, label = NEITHER[cls].format(what=UNMEASURED[kind]), ""
                elif cls == "independent" and kind == "part":
                    what, label = f'{NEITHER[cls]}: {PART_WORDS[e["entry"]]}', ""
                elif cls != "label":
                    what, label = NEITHER[cls], ""
                else:
                    what = DIMS[kind][0]
                    big = V(zk + "n") > V(f"{CORPUS_DIST}:{DIMS[kind][1]}")
                    label = ('<span class="lab ext">extreme</span>' if big
                             else '<span class="lab real">within real notes</span>')
                first = (f'<td rowspan="{len(SIZES)}" class="op">{name}</td>'
                         if i == 0 else "")
                rows.append(f'<tr{" class=first" if i == 0 else ""}>{first}<td>{num(zk + "size")}: '
                            f'{num(zk + "n", "int")} {label}<br><span class="c">{esc(what)}</span></td>'
                            f'<td>{num(zk + "after", "time-ns")}</td><td>{num(zk + "cm6", "time-ns")}</td>'
                            f'{g8_verdict(ek, sz)}</tr>')
        out.append(f'<details class="g8"><summary><code>{esc(mod)}</code>'
                   f'{" <span class=\"lab slow\">slower at some size</span>" if slower else ""}</summary>'
                   f'<div class="table-wrap"><table class="tbl g8t"><thead><tr><th>Operation</th>'
                   f'<th>Size: n</th><th>Ferrum</th><th>{T("[cm6]")}</th><th>Ferrum against {T("[cm6]")}</th>'
                   f'</tr></thead><tbody>{"".join(rows)}</tbody></table></div></details>')
    return "".join(out)


def g8_rule():
    d = lambda k: num(f"{CORPUS_DIST}:{DIMS[k][1]}", "int")
    return (f'<ul class="conds"><li>{d("lines")} {DIMS["lines"][2]}.</li>'
            f'<li>{d("line")} {DIMS["line"][2]}.</li>'
            f'<li>{d("cluster")} {DIMS["cluster"][2]}.</li>'
            f'<li>{d("ri_run")} {DIMS["ri_run"][2]}.</li></ul>')


def parallel_extreme():
    """The work beside typing on G8's largest document, each way read apart from its own outputs, both rounds
    (docs/decisions/method.md, Q17, item 4): a keystroke ratio only for a way whose outputs show that a keystroke met
    the work, and roughly (R9)."""
    d = "g8-100n"
    w = lambda r, p: f"{RUN_KEY}{r}/1/out/{r}/g8-word.json:{p}"
    lines = w("parallel-ferrum", "lines")
    big = V(lines) > V(f"{CORPUS_DIST}:overall.lines.max")
    assert big, "the constructed note is no longer above the corpus's largest"
    fe, m, wk, ch = "parallel-ferrum", "parallel-cm6-main", "parallel-cm6-worker", "parallel-cm6-changes"
    key = lambda r: rounds(r, d, "steady.median_ns")
    # The main way: whether a keystroke met the search is its slices ended for a keystroke, in each round.
    ended = [V(RK(m, i, d, "slices.ended_for_keystroke")) for i in (1, 2)]
    assert ended == [0, 0], "a keystroke met the search on the one thread: the words below no longer hold"
    # The copying worker: its keystrokes against the kept-current worker's, whose typing thread makes no copy;
    # a keystroke that arrives during a copy waits for its end (method.md "Parallel work", "The pace").
    for i in (1, 2):
        assert V(RK(wk, i, d, "steady.median_ns")) > 10 * V(RK(ch, i, d, "steady.median_ns")), \
            "the copying worker's keystrokes no longer show the wait for the copy"
    ways = [
        (PAR[0][0], f'The typing thread hands the state over, {rounds(fe, d, "handoffs.time.median_ns")} per search '
                    f'(the median of each round), and the search runs on the second thread. Keystroke median '
                    f'{key(fe)}.'),
        (PAR[1][0], f'The search itself is on the typing thread: {rounds(m, d, "searches.time.median_ns")} per search '
                    f'(the median of each round), against a keystroke every '
                    f'{num(RK(m, 1, d, "pace_ns"), "time-ns")}. No keystroke met it: '
                    f'{num(RK(m, 1, d, "slices.ended_for_keystroke"), "int")} of '
                    f'{num(RK(m, 1, d, "slices.count"), "int")} slices in one round and '
                    f'{num(RK(m, 2, d, "slices.ended_for_keystroke"), "int")} of '
                    f'{num(RK(m, 2, d, "slices.count"), "int")} in the other ended because a keystroke was due. '
                    f'Keystroke median {key(m)}, with no wait for the search, so no ratio of it is given here.'),
        (PAR[2][0], f'The typing thread copies the text and sends it, {rounds(wk, d, "copies.time.median_ns")} per '
                    f'search (the median of each round), and a keystroke that arrives during a copy waits for its '
                    f'end. Keystroke median {key(wk)}, slowest in a hundred '
                    f'{rounds(wk, d, "steady.p99_ns")}, where the same keystrokes on the worker kept current, whose '
                    f'typing thread makes no copy while typing, had a median of {key(ch)}: keystrokes met the copy. The outputs do '
                    f'not count how many. Against it, Ferrum\'s median keystroke was about '
                    f'{num(E("%s / %s", RK(wk, 1, d, "steady.median_ns"), RK(fe, 1, d, "steady.median_ns")), "sig2")}× '
                    f'faster in one round and about '
                    f'{num(E("%s / %s", RK(wk, 2, d, "steady.median_ns"), RK(fe, 2, d, "steady.median_ns")), "sig2")}× '
                    f'in the other: a rough figure, as the two rounds show.'),
        (PAR[3][0], f'The typing thread sends each edit\'s changes, {rounds(ch, d, "sends.time.median_ns")} per change '
                    f'(the median of each round), after sending the whole note once, '
                    f'{rounds(ch, d, "initial_copy_ns")}; the worker holds a second copy of the text. Keystroke '
                    f'median {key(ch)}. The outputs do not show whether a keystroke arrived during a send, so no '
                    f'ratio of the keystrokes is given here.'),
    ]
    items = "".join(f'<li><strong>{T(lbl)}.</strong> {txt}</li>' for lbl, txt in ways)
    return (f'<article class="scenario"><h3>Work beside typing on a constructed note '
            f'<span class="lab ext">extreme</span></h3>{para("all-par-extreme", "sub")}'
            f'<p class="c">{num(lines, "int")} lines, {num(w("parallel-ferrum", "code_points"), "int")} '
            f'characters, all ASCII; the word searched for, &ldquo;{esc(V(w("parallel-ferrum", "word.text")))}&rdquo;, '
            f'occurs {num(w("parallel-ferrum", "word.count"), "int")} times. The largest note of the corpus has '
            f'{num(CORPUS_DIST + ":overall.lines.max", "int")} lines.</p>'
            f'<h4>What the work costs the thread that handles typing</h4>'
            f'<div class="col">{cost_verdicts(d, rough=True, section="parallel-extreme")}</div>'
            f'<p class="c">On this constructed note the ratios are given roughly, to two figures.</p>'
            f'<h4>Each way, round by round</h4><ul class="conds">{items}</ul>'
            + par_table((d,), lambda _: "Constructed")
            + '</article>')


def all_measurements():
    return (f'{para("all-measurements")}'
            f'<article class="scenario"><h3>Every operation of the crate\'s benchmark</h3>{para("all-g8", "sub")}'
            f'{para("all-g8-extremes", "sub")}{g8_rule()}{g8_tables()}</article>'
            f'{parallel_extreme()}'
            f'<details><summary>Every condition of the run</summary>{stamp_table()}</details>')


# ---------------------------------------------------------------- conditions

def stamp_leaves(doc, at=()):
    if isinstance(doc, dict):
        for k, v in doc.items():
            yield from stamp_leaves(v, at + (k,))
    elif isinstance(doc, list):
        for i, v in enumerate(doc):
            yield from stamp_leaves(v, at + (i,))
    else:
        yield at


def stamp_path(at):
    out = ""
    for a in at:
        if isinstance(a, int):
            out += f"[{a}]"
        elif re.fullmatch(r"[A-Za-z0-9_@$+-]+", a):
            out += ("." if out else "") + a
        else:
            out += f"['{a}']"
    return out


def stamp_table():
    st = json.load(open(os.path.join(RUN, "stamp.json"), encoding="utf-8"))
    out = ['<div class="table-wrap"><table class="tbl stamp"><thead><tr><th>Condition</th><th>Value</th></tr>'
           '</thead><tbody>']
    for at in stamp_leaves(st):
        name = []
        for a in at:
            if isinstance(a, int):
                name.append(lit(f"[{a}]", "a position in a list of the stamp"))
            else:
                name.append(lit(a, "a name in the stamp") if any(ch.isdigit() for ch in a) else esc(a))
        out.append(f'<tr><td>{" ".join(name)}</td><td>{num(RUN_KEY + "stamp.json:" + stamp_path(at))}</td></tr>')
    out.append("</tbody></table></div>")
    return "".join(out)


def conditions_words():
    s = lambda p: RUN_KEY + "stamp.json:" + p
    return (f'<ul class="conds">'
            f'<li>One machine: {num(s("cpu"))}, {num(s("cores"), "int")} cores, {num(s("memory_bytes"), "bytes")} '
            f'of memory, {num(s("kernel"))}; load average before the run {num(s("load_before[0]"), "fixed2")}, '
            f'after it {num(s("load_after[0]"), "fixed2")}.</li>'
            f'<li>Ferrum: {num(s("crate"))} at {num(s("tag"))} (commit {num(s("commit"), "hash7")}), '
            f'built by {num(s("rustc"))} with the release profile.</li>'
            f'<li>{T("[cm6]")}: the published package @codemirror/state {num(s("npm[\'@codemirror/state\']"))} '
            f'on Node {num(s("node"))}, not in a browser.</li>'
            f'<li>One session on {num(s("date"), "date")}, every runner run {num(s("runs"), "int")} times, '
            f'the sides in turn.</li>'
            f'{para("cond-back-to-back", "li").replace("<p", "<li").replace("</p>", "</li>")}'
            f'{para("cond-corpus", "li").replace("<p", "<li").replace("</p>", " ")[:-1]}'
            f' The corpus holds {num(CORPUS_DIST + ":totals.sources", "int")} sources and '
            f'{num(CORPUS_DIST + ":totals.notes", "int")} notes. Their lines are short: in the median note, half '
            f'of the lines, blank ones included, hold at most {num(CORPUS_DIST + ":overall.line_chars_p50.p50", "int")} '
            f'characters, and nine in ten at most {num(CORPUS_DIST + ":overall.line_chars_p90.p50", "int")} (each '
            f'the median over the notes, weighted as the sizes are, of a note\'s own figure). '
            f'{T(prose.P["cond-corpus-prose"])}</li>'
            f'</ul>')


# ---------------------------------------------------------------- the page

def headline():
    d = "typical-latin"
    fm = SK("typing-ferrum", d, "steady.median_ns.mean")
    cm = SK("typing-cm6", d, "steady.median_ns.mean")
    return (f'<div class="hero-fig"><div><p class="label">One keystroke in a typical note, Ferrum</p>'
            f'<p class="figure fe-t">{num(fm, "time-ns")}</p></div>'
            f'<div><p class="label">The same keystroke, {T("[cm6]")}</p>'
            f'<p class="figure cm-t">{num(cm, "time-ns")}</p></div>'
            f'<div><p class="label">The target for a keystroke in the core</p>'
            f'<p class="figure">{T("[1 ms]")}</p></div></div>')


def released():
    """The crates the page shows: each directory data/<crate>/<version>/ of a release (a version, not a pilot)
    that holds a run's stamp.json, the highest version of each crate."""
    found = {}
    base = os.path.join(DATA, "data")
    for crate in sorted(os.listdir(base)):
        for ver in os.listdir(os.path.join(base, crate)):
            if re.fullmatch(r"\d+\.\d+\.\d+", ver) and os.path.isfile(os.path.join(base, crate, ver, "stamp.json")):
                v = tuple(int(x) for x in ver.split("."))
                if crate not in found or v > found[crate][0]:
                    found[crate] = (v, ver)
    return [(c, found[c][1]) for c in sorted(found)]


def crate_pick():
    """The selector: every released crate, or one. Its sections carry `data-crate`; page.js shows and hides."""
    crates = released()
    assert crates == [("ferrum-state", RUN_KEY.split("/")[2])], crates   # the sections below are this crate's
    opts, rels = ['<option value="all" selected>All released crates</option>'], []
    for c, ver in crates:
        st = f"data/{c}/{ver}/stamp.json:"
        opts.append(f'<option value="{esc(c)}">{esc(V(st + "crate"))}</option>')
        rels.append(f'<span class="rel" data-crate="{esc(c)}">{num(st + "crate")} released as {num(st + "tag")}</span>')
    return (f'<div class="crate-pick"><label for="crate">Crate</label><select id="crate">{"".join(opts)}</select>'
            f'{"".join(rels)}</div>')


def section(sid, title, body, intro=True):
    return (f'<section id="{sid}" data-crate="ferrum-state"><h2>{title}</h2>'
            f'{para(sid) if intro else ""}{body}</section>')


def costs():
    items = [f"<li>{h}</li>" for _, h in COSTS]
    over = [f"<li>{h}</li>" for _, h in OVER]
    return (f'{para("costs-slower", "sub")}<ul class="costs">{"".join(items)}</ul>'
            f'{para("costs-over", "sub")}<ul class="costs">{"".join(over)}</ul>'
            f'{para("costs-buys", "sub")}{register()}')


def register():
    """The register rows the costs name, with the status step 7 gave each (prose.REGISTER)."""
    rows = "".join(f'<div class="reg-row"><p class="reg-id">{T(rid)} <span class="lab st-{esc(st)}">{esc(st)}</span>'
                   f'</p><p class="reg-what">{T(what)}</p><p class="c">{T(why)}</p></div>'
                   for rid, what, st, why in prose.REGISTER)
    return f'{para("costs-register", "sub")}<div class="reg">{rows}</div>'


def page():
    parts = []
    parts.append(section("typical", "Everyday editing: the typical note",
                         para("blocks", "sub") + '<div class="duo">'
                         + "".join(f'<div class="col"><h4>The block typed into a {SCRIPT_OF[s]} note</h4>'
                                   f'{block_text("typical-" + s)}{size_range("block-" + s, "blocks (a paragraph, a list, a table or a quote)")}</div>'
                                   for s in ("latin", "han"))
                         + "</div>" + scenario_rows("typical")))
    parts.append(section("large", "Large notes", scenario_rows("large")))
    parts.append(section("pauses", "Pauses: the slowest keystrokes", pauses()))
    parts.append(section("correctness", "Where the cursor stops", correctness()))
    parts.append(section("memory", "Memory", memory()))
    parts.append(section("cold-start", "Cold start", cold_start()))
    parts.append(section("parallel", "Work beside typing", parallel()))
    parts.append(section("costs", "Costs", costs()))
    parts.append(section("conditions", "How this was measured", conditions_words()))
    parts.append(f'<section id="all-measurements" data-crate="ferrum-state"><h2>All measurements</h2>'
                 f'{all_measurements()}</section>')
    style = open(STYLE, encoding="utf-8").read()
    script = open(SCRIPT, encoding="utf-8").read()
    nav = "".join(f'<a href="#{i}">{t}</a>' for i, t in (
        ("typical", "Typical notes"), ("large", "Large notes"), ("pauses", "Pauses"),
        ("correctness", "Correctness"), ("memory", "Memory"), ("cold-start", "Cold start"),
        ("parallel", "Beside typing"), ("costs", "Costs"), ("conditions", "Method")))
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ferrum against CodeMirror</title>
<style>
{style}</style>
</head>
<body>
<header class="top">
<div class="wrap">
<p class="kicker">Ferrum · a native Rust editor engine</p>
<h1>{T(prose.TITLE)}</h1>
{para("intro")}
{crate_pick()}
<div data-crate="ferrum-state">{headline()}</div>
{para("scope", "scope")}
<nav class="toc">{nav}</nav>
</div>
</header>
<main class="wrap">
{chr(10).join(parts)}
</main>
<footer class="wrap">{para("footer", "foot")}</footer>
<script>
{script}</script>
</body>
</html>
"""


def main():
    text = page()
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)
    print(f"wrote {os.path.relpath(OUT, ROOT)} ({len(text.encode('utf-8'))} bytes; "
          f"{len(COSTS)} costs, {len(OVER)} above a target)")
    print("G8 entries by class: " + ", ".join(f"{k} {v}" for k, v in G8_COUNTS.items()))


if __name__ == "__main__":
    main()
