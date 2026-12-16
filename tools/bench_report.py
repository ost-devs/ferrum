#!/usr/bin/env python3
"""The benchmark page of a crate against cm6 (M73, docs/workflow/README.md §6): one self-contained HTML page in
Portuguese, with no network request, from G8's timed runs.

    python3 tools/bench_report.py <crate> --cm6 <cm6.jsonl>[,<cm6.jsonl>] --after <rust.jsonl>[,<rust.jsonl>]
        [--before <rust.jsonl>] [--label before=..,after=..,cm6=..]
        [--note <text>]... [--json <file>] --out <page.html>

Each run is a G8 file (lines with entry, item_id, size, n, median_ns: bench/rust.jsonl, bench/cm6.jsonl). A side
given two runs is read as the mean of their medians; their relative difference s = |a - b| / min(a, b) sets the band.
Per entry, at each size: cm6's time, Ferrum's before and after, cm6 / Ferrum, before / after, and the growth exponent
of each side between the first and the last size, computed as `conf_check g8 --growth` computes it.

Two times differ when their ratio at a size lies outside b = max(1.25, 1 + 2s), s the larger relative difference
between the two runs of either side at that entry and size (0 for a side run once). An entry is listed as made slower
by the delta, and as slower than cm6, when it is so at any size, with the sizes: a document a person edits is most
often far below the last size (100n), and judging there alone hid `text.of`, 2 to 4 times slower than cm6 at every
size, as `parecido` (docs/decisions/method.md, "2026-12-16 · Every size, and the sizes people edit"). Groups, from
Ferrum after against cm6 at the last size:
  - `melhoria`: faster beyond the band, the entry's item_id listed by an adopted row of raw/improvements.jsonl, and
    Ferrum's time faster beyond the band than the before run, or the entry new in the delta (no before); an entry an
    improvement made slower is never `melhoria` (the first page counted two such, M73's wording "changed": the
    end-of-delta review of ferrum-state, docs/decisions/method.md);
  - `nativo`: any other entry faster beyond the band;
  - `parecido`: within the band;
  - `lento`: slower beyond the band;
  - `sem-par`: no cm6 entry of its name or of its pair.
An entry of Ferrum with no cm6 entry of its name is read against the cm6 entry an adopted row of
raw/improvements.jsonl names for it in `g8_pairs`, as `conf_check g8` reads it (Q225).
The page also gives, from conformance/costs.jsonl and bench/sort.jsonl, the items G8 does not time, by cost class.
--json writes the computed entries, for checks."""
import html
import json
import math
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZES = ["n", "10n", "100n"]


def rows(path):
    return [json.loads(l) for l in open(path, encoding="utf8").read().split("\n") if l.strip()]


def runs(arg):
    """A side's runs: {(entry, size): [row, ...]}, one row per run."""
    out = {}
    for p in arg.split(","):
        for r in rows(p):
            out.setdefault((r["entry"], r["size"]), []).append(r)
    return out


def mean(rs):
    return sum(r["median_ns"] for r in rs) / len(rs)


def spread(rs):
    if len(rs) < 2: return 0.0
    a, b = rs[0]["median_ns"], rs[1]["median_ns"]
    return abs(a - b) / max(min(a, b), 1e-3)


def growth(side, e, lo, hi):
    """conf_check.py g8_growth's exponent k of t ~ n^k, on the mean of the runs."""
    if (e, lo) not in side or (e, hi) not in side: return None
    a, b = side[(e, lo)], side[(e, hi)]
    ta, tb = max(mean(a), 1e-3), max(mean(b), 1e-3)
    na, nb = a[0]["n"], b[0]["n"]
    return math.log(tb / ta) / math.log(nb / na) if nb != na else None


def compute(crate, cm6, after, before, pair):
    spec = os.path.join(ROOT, "docs", "parity", crate)
    imp = {}
    for r in rows(os.path.join(spec, "raw", "improvements.jsonl")):
        if r.get("status") == "adopted":
            for i in r.get("items") or []: imp.setdefault(i, []).append(r["id"])
    entries = sorted({e for e, _ in after})
    out = []
    for e in entries:
        c = pair.get(e, e)
        sizes = [z for z in SIZES if (e, z) in after]
        hi = sizes[-1]
        item = after[(e, hi)][0]["item_id"]
        per = []
        for z in sizes:
            a = after[(e, z)]
            k = (c, z) in cm6 and cm6[(c, z)]
            bf = before.get((e, z)) if before is not None else None
            s = max(spread(a), spread(k) if k else 0.0)
            band = max(1.25, 1 + 2 * s)
            dband = max(1.25, 1 + 2 * max(spread(a), spread(bf) if bf else 0.0))
            per.append({"size": z, "n": a[0]["n"], "cm6": mean(k) if k else None, "before": mean(bf) if bf else None,
                        "after": mean(a), "band": band, "dband": dband, "runs_after": len(a), "runs_cm6": len(k) if k else 0,
                        "ratio": (mean(k) / max(mean(a), 1e-3)) if k else None,
                        "delta": (mean(bf) / max(mean(a), 1e-3)) if bf else None})
        last = per[-1]
        slower_cm6 = [z["size"] for z in per if z["ratio"] is not None and z["ratio"] < 1 / z["band"]]
        slower_before = [z["size"] for z in per if z["delta"] is not None and z["delta"] < 1 / z["dband"]]
        if last["delta"] is None: change = "novo"
        elif slower_before: change = "mais lento"
        elif last["delta"] > last["dband"]: change = "mais rápido"
        else: change = "igual"
        if last["ratio"] is None: group = "sem-par"
        elif last["ratio"] > last["band"]:
            group = "melhoria" if item in imp and change in ("novo", "mais rápido") else "nativo"
        elif last["ratio"] < 1 / last["band"]: group = "lento"
        else: group = "parecido"
        floor = any(v is not None and v < 1 for z in (per[0], last) for v in (z["cm6"], z["after"], z["before"]))
        out.append({"entry": e, "floor": floor, "cm6_entry": c if last["ratio"] is not None else None, "module": e.split(".")[0],
                    "item": item, "rows": imp.get(item, []), "group": group, "change": change, "sizes": per,
                    "slower_cm6": slower_cm6, "slower_before": slower_before,
                    "k_after": growth(after, e, sizes[0], hi), "k_cm6": growth(cm6, c, sizes[0], hi),
                    "k_before": growth(before, e, sizes[0], hi) if before is not None else None})
    # the items G8 does not time, by the classes of their behaviors
    cost = rows(os.path.join(spec, "conformance", "costs.jsonl"))
    sp = os.path.join(spec, "bench", "sort.jsonl")
    sort = {r["id"]: r["class"] for r in rows(sp)} if os.path.exists(sp) else {}
    timed = {x["item"] for x in out}
    cls = {}
    for r in cost:
        k = sort.get(r["id"], r["class"]) if r["class"] == "unsorted" else r["class"]
        cls.setdefault(r["item_id"], set()).add(k)
    untimed = {}
    for i, ks in cls.items():
        if i in timed: continue
        k = " + ".join(sorted(ks))
        untimed[k] = untimed.get(k, 0) + 1
    return out, untimed, len(cls)


PAGE = r"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>__TITLE__</title>
<meta name="claude:search" content="Página de desempenho que compara os tempos de um motor de edição de texto em Rust com o CodeMirror 6, operação por operação e em três tamanhos de entrada. Mostra contagens por grupo (melhoria, nativo, parecido, lento), um gráfico e uma tabela que se filtra, busca e ordena. Também chamada de benchmark ou relatório de desempenho.">
<style>
.viz-root{color-scheme:light;--plane:#f9f9f9;--surface-1:#ffffff;--text-primary:#191919;--text-secondary:#666666;
 --grid:#e7e7e7;--axis:#c2c2c2;--ring:rgba(11,11,11,.10);--wash:rgba(11,11,11,.04);--band:#efefef;
 --g-melhoria:#257de0;--g-nativo:#00b894;--g-lento:#f47230;--g-parecido:#9a9a9a;--g-sem-par:#c2c2c2;
 --up:#006c10;--down:#b4400c}
@media (prefers-color-scheme:dark){:root:where(:not([data-theme="light"])) .viz-root{color-scheme:dark;--plane:#0b0b0b;
 --surface-1:#191919;--text-primary:#efefef;--text-secondary:#9c9c9c;--grid:#303030;--axis:#474747;
 --ring:rgba(255,255,255,.10);--wash:rgba(255,255,255,.05);--band:#383838;--g-melhoria:#338ced;--g-nativo:#00a888;
 --g-lento:#e76624;--g-parecido:#7d7d7d;--g-sem-par:#555;--up:#53c556;--down:#f18a59}}
:root[data-theme="dark"] .viz-root{color-scheme:dark;--plane:#0b0b0b;--surface-1:#191919;--text-primary:#efefef;
 --text-secondary:#9c9c9c;--grid:#303030;--axis:#474747;--ring:rgba(255,255,255,.10);--wash:rgba(255,255,255,.05);
 --band:#383838;--g-melhoria:#338ced;--g-nativo:#00a888;--g-lento:#e76624;--g-parecido:#7d7d7d;--g-sem-par:#555;
 --up:#53c556;--down:#f18a59}
*{box-sizing:border-box}
body{margin:0}
.viz-root{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:var(--plane);color:var(--text-primary);
 min-height:100vh;padding:32px clamp(16px,4vw,48px) 64px;line-height:1.45}
main{max-width:1240px;margin:0 auto}
h1{font-size:26px;margin:0 0 4px;font-weight:650}
h2{font-size:17px;margin:0 0 12px;font-weight:620}
.sub{color:var(--text-secondary);margin:0 0 24px;font-size:14px}
.card{background:var(--surface-1);border-radius:12px;box-shadow:0 0 0 1px var(--ring);padding:20px 22px;margin:0 0 20px}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin:0 0 20px}
.tile{background:var(--surface-1);border-radius:12px;box-shadow:0 0 0 1px var(--ring);padding:16px 18px;cursor:pointer;
 border:0;text-align:left;color:inherit;font:inherit}
.tile:hover{background:linear-gradient(var(--wash),var(--wash)),var(--surface-1)}
.tile[aria-pressed="false"]{opacity:.45}
.tile .k{display:flex;align-items:center;gap:8px;color:var(--text-secondary);font-size:13px}
.tile .v{font-size:34px;font-weight:650;margin:4px 0 2px}
.tile .d{font-size:12.5px;color:var(--text-secondary)}
.sw{width:10px;height:10px;border-radius:50%;display:inline-block;flex:none}
.how{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px 28px;font-size:13.5px}
.how p{margin:0}
.filters{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 14px}
.filters input,.filters select,.filters button{font:inherit;font-size:13.5px;color:var(--text-primary);
 background:var(--surface-1);border:1px solid var(--axis);border-radius:8px;padding:6px 10px}
.filters input{min-width:220px;flex:1}
.filters button{cursor:pointer}
.count{color:var(--text-secondary);font-size:13px;margin-left:auto}
#chart{width:100%;display:block}
.tt{position:fixed;pointer-events:none;background:var(--surface-1);color:var(--text-primary);box-shadow:0 0 0 1px var(--ring),0 6px 18px rgba(0,0,0,.14);
 border-radius:8px;padding:8px 10px;font-size:12.5px;display:none;z-index:5;max-width:320px}
.tablewrap{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:13px}
th,td{padding:7px 9px;text-align:left;border-bottom:1px solid var(--grid);white-space:nowrap}
th{position:sticky;top:0;background:var(--surface-1);color:var(--text-secondary);font-weight:600;cursor:pointer;user-select:none}
th[data-dir="asc"]::after{content:" ▲"}th[data-dir="desc"]::after{content:" ▼"}
td.num,th.num{text-align:right;font-variant-numeric:tabular-nums}
tbody tr.main{cursor:pointer}
tbody tr.main:hover{background:var(--wash)}
tr.detail td{background:var(--wash);padding:10px 14px}
tr.detail table{width:auto}
tr.detail th{position:static;background:transparent;cursor:default}
.tag{display:inline-flex;align-items:center;gap:6px}
.up{color:var(--up)}.down{color:var(--down)}
.muted{color:var(--text-secondary)}
ul.plain{margin:6px 0 0;padding-left:18px}
footer{color:var(--text-secondary);font-size:12.5px}
</style>
</head>
<body class="viz-root">
<main>
<h1>__TITLE__</h1>
<p class="sub">__SUB__</p>

<div class="tiles" id="tiles"></div>

<section class="card">
<h2>Como ler</h2>
<div class="how">
<p><b>cm6 / Ferrum</b> é quantas vezes o Ferrum é mais rápido que o cm6 na mesma operação, no maior tamanho medido (100n). 2× quer dizer metade do tempo; 0,5× quer dizer o dobro.</p>
<p><b>Faixa de ruído.</b> Duas medidas só contam como diferentes quando a razão passa de max(1,25; 1 + 2s), onde s é quanto as duas execuções do mesmo lado variaram entre si. Dentro dela, o resultado é <i>parecido</i>.</p>
<p><b>Melhoria</b>: mais rápido que o cm6, numa operação que uma melhoria adotada toca, e que o delta deixou mais rápida (ou que é nova). <b>Nativo</b>: mais rápido sem depender de uma melhoria. A coluna <i>No delta</i> diz se o delta deixou a operação mais rápida ou mais lenta, seja qual for o grupo.</p>
<p><b>Crescimento k</b>: o tempo cresce como n<sup>k</sup> entre n e 100n. k perto de 0 é constante; perto de 1, linear. Um k do Ferrum maior que o do cm6 indica que a diferença aumenta com o tamanho do documento.</p>
</div>
</section>

<section class="card">
<h2>Cada operação, cm6 / Ferrum no maior tamanho</h2>
<p class="sub" style="margin:0 0 8px">Cada ponto é uma operação; à direita da faixa cinza, o Ferrum é mais rápido. Uma seta marca um ponto além da escala. Passe o mouse para ver os números; clique para achá-la na tabela.</p>
<svg id="chart" role="img" aria-label="Razão de tempo cm6 por Ferrum de cada operação, agrupada por módulo"></svg>
</section>

<section class="card">
<h2>Tabela</h2>
<div class="filters">
<input id="q" type="search" placeholder="Buscar operação, item ou melhoria…" aria-label="Buscar">
<select id="fmod" aria-label="Módulo"><option value="">Todos os módulos</option></select>
<select id="frow" aria-label="Melhoria"><option value="">Todas as melhorias</option><option value="-">Sem melhoria</option></select>
<select id="fitem" aria-label="Item"><option value="">Todos os itens</option></select>
<select id="fchange" aria-label="Mudança no delta"><option value="">Qualquer mudança no delta</option></select>
<button id="reset" type="button">Limpar filtros</button>
<span class="count" id="count"></span>
</div>
<div class="tablewrap"><table id="tbl"><thead><tr>
<th data-k="entry">Operação</th><th data-k="module">Módulo</th><th data-k="item">Item</th><th data-k="rows">Melhorias</th>
<th data-k="group">Grupo</th><th class="num" data-k="cm6">cm6</th><th class="num" data-k="before">__BEFORE__</th>
<th class="num" data-k="after">__AFTER__</th><th class="num" data-k="ratio">cm6 / Ferrum</th><th data-k="change">No delta</th>
<th class="num" data-k="k_after">k Ferrum</th><th class="num" data-k="k_cm6">k cm6</th><th class="num" data-k="band">Faixa</th>
</tr></thead><tbody></tbody></table></div>
<p class="muted" style="font-size:12.5px;margin:10px 0 0">Tempos no maior tamanho medido. Clique numa linha para ver todos os tamanhos.</p>
</section>

<section class="card">
<h2>O que esta página não mede</h2>
<div id="limits"></div>
</section>

<footer id="foot"></footer>
</main>
<div class="tt" id="tt"></div>
<script id="data" type="application/json">__DATA__</script>
<script>
(() => {
const D = JSON.parse(document.getElementById('data').textContent);
const E = D.entries;
const G = [
 ['melhoria', 'Mais rápido pela melhoria', 'mais rápido que o cm6 numa operação que uma melhoria tocou'],
 ['nativo', 'Mais rápido por ser nativo', 'mais rápido que o cm6 sem depender de melhoria'],
 ['parecido', 'Parecido', 'dentro da faixa de ruído'],
 ['lento', 'Mais lento', 'mais lento que o cm6 além da faixa'],
 ['sem-par', 'Sem par no cm6', 'operação sem equivalente medido no cm6'],
];
const GN = Object.fromEntries(G.map(g => [g[0], g[1]]));
const col = g => `var(--g-${g})`;
const nf = (x, d) => x.toLocaleString('pt-BR', {maximumFractionDigits: d, minimumFractionDigits: d});
const t = ns => ns == null ? '—' : ns >= 1e9 ? nf(ns / 1e9, 2) + ' s' : ns >= 1e6 ? nf(ns / 1e6, ns >= 1e8 ? 0 : 1) + ' ms'
  : ns >= 1e3 ? nf(ns / 1e3, ns >= 1e5 ? 0 : 1) + ' µs' : nf(ns, ns >= 100 ? 0 : 1) + ' ns';
const r = x => x == null ? '—' : (x >= 10 ? nf(x, 0) : x >= 1 ? nf(x, 2) : x >= 0.001 ? nf(x, 3) : x.toLocaleString('pt-BR', {maximumSignificantDigits: 2})) + '×';
const k = x => x == null ? '—' : nf(x, 2);
const last = e => e.sizes[e.sizes.length - 1];
const val = (e, key) => ({cm6: last(e).cm6, before: last(e).before, after: last(e).after, ratio: last(e).ratio,
  band: last(e).band, rows: e.rows.join(' '), group: G.findIndex(g => g[0] === e.group)}[key] ?? e[key]);
const changeTxt = c => ({'mais rápido': '<span class="up">▲ mais rápido</span>', 'mais lento': '<span class="down">▼ mais lento</span>',
  'igual': '<span class="muted">igual</span>', 'novo': '<span class="muted">nova no delta</span>'})[c];
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);

const st = {groups: new Set(G.map(g => g[0]).filter(g => E.some(e => e.group === g))), q: '', mod: '', row: '', item: '', change: '', sort: 'ratio', dir: 'desc', open: null};

// tiles
const tiles = document.getElementById('tiles');
for (const [g, name, desc] of G) {
  const n = E.filter(e => e.group === g).length;
  if (!n && g === 'sem-par') continue;
  const b = document.createElement('button');
  b.className = 'tile'; b.type = 'button'; b.dataset.g = g; b.setAttribute('aria-pressed', 'true');
  b.innerHTML = `<div class="k"><span class="sw" style="background:${col(g)}"></span>${name}</div><div class="v">${n}</div><div class="d">${desc}</div>`;
  b.onclick = () => { st.groups.has(g) ? st.groups.delete(g) : st.groups.add(g); if (!st.groups.size) G.forEach(x => st.groups.add(x[0])); draw(); };
  tiles.appendChild(b);
}
// selects
const fill = (id, vals, lab) => { const s = document.getElementById(id); for (const v of vals) { const o = document.createElement('option'); o.value = v; o.textContent = lab ? lab(v) : v; s.appendChild(o); } };
fill('fmod', [...new Set(E.map(e => e.module))].sort());
fill('frow', [...new Set(E.flatMap(e => e.rows))].sort());
fill('fitem', [...new Set(E.map(e => e.item))].sort());
fill('fchange', [...new Set(E.map(e => e.change))].sort(), c => 'No delta: ' + (c === 'novo' ? 'nova' : c));
for (const [id, key] of [['q', 'q'], ['fmod', 'mod'], ['frow', 'row'], ['fitem', 'item'], ['fchange', 'change']]) {
  const el = document.getElementById(id); el.addEventListener('input', () => { st[key] = el.value.trim(); draw(); });
}
document.getElementById('reset').onclick = () => {
  for (const id of ['q', 'fmod', 'frow', 'fitem', 'fchange']) document.getElementById(id).value = '';
  Object.assign(st, {q: '', mod: '', row: '', item: '', change: ''}); G.forEach(x => st.groups.add(x[0])); draw();
};
document.querySelectorAll('#tbl thead th').forEach(th => th.onclick = () => {
  const key = th.dataset.k; st.dir = st.sort === key && st.dir === 'desc' ? 'asc' : 'desc'; st.sort = key; draw();
});

const shown = () => E.filter(e => st.groups.has(e.group) && (!st.mod || e.module === st.mod) && (!st.item || e.item === st.item)
  && (!st.change || e.change === st.change) && (!st.row || (st.row === '-' ? !e.rows.length : e.rows.includes(st.row)))
  && (!st.q || (e.entry + ' ' + e.item + ' ' + e.rows.join(' ') + ' ' + (e.cm6_entry || '')).toLowerCase().includes(st.q.toLowerCase())));

function table(list) {
  const tb = document.querySelector('#tbl tbody');
  const s = st.sort, m = st.dir === 'asc' ? 1 : -1;
  list.sort((a, b) => { const x = val(a, s), y = val(b, s); if (x == null) return 1; if (y == null) return -1; return (x < y ? -1 : x > y ? 1 : 0) * m; });
  document.querySelectorAll('#tbl thead th').forEach(th => th.dataset.k === s ? th.dataset.dir = st.dir : th.removeAttribute('data-dir'));
  const h = [];
  for (const e of list) {
    const l = last(e);
    h.push(`<tr class="main" data-e="${esc(e.entry)}"><td>${esc(e.entry)}${e.cm6_entry && e.cm6_entry !== e.entry ? `<div class="muted" style="font-size:11.5px">cm6: ${esc(e.cm6_entry)}</div>` : ''}</td>
<td>${esc(e.module)}</td><td>${esc(e.item)}</td><td>${e.rows.map(esc).join(', ') || '<span class="muted">—</span>'}</td>
<td><span class="tag"><span class="sw" style="background:${col(e.group)}"></span>${GN[e.group]}</span></td>
<td class="num">${t(l.cm6)}</td><td class="num">${t(l.before)}</td><td class="num">${t(l.after)}</td><td class="num"><b>${r(l.ratio)}</b>${e.floor ? '<span class="muted" title="um tempo abaixo de 1 ns, perto do limite do relógio"> *</span>' : ''}</td>
<td>${changeTxt(e.change)}</td><td class="num">${k(e.k_after)}</td><td class="num">${k(e.k_cm6)}</td><td class="num">${nf(l.band, 2)}</td></tr>`);
    if (st.open === e.entry) {
      h.push(`<tr class="detail"><td colspan="13"><table><thead><tr><th>Tamanho</th><th class="num">n</th><th class="num">cm6</th><th class="num">${esc(D.labels.before)}</th><th class="num">${esc(D.labels.after)}</th><th class="num">cm6 / Ferrum</th><th class="num">antes / depois</th><th class="num">Faixa</th><th class="num">Execuções (Ferrum, cm6)</th></tr></thead><tbody>`
        + e.sizes.map(z => `<tr><td>${z.size}</td><td class="num">${z.n.toLocaleString('pt-BR')}</td><td class="num">${t(z.cm6)}</td><td class="num">${t(z.before)}</td><td class="num">${t(z.after)}</td><td class="num">${r(z.ratio)}</td><td class="num">${r(z.delta)}</td><td class="num">${nf(z.band, 2)}</td><td class="num">${z.runs_after}, ${z.runs_cm6}</td></tr>`).join('')
        + `</tbody></table>${e.k_before != null ? `<div class="muted" style="margin-top:6px">k do Ferrum antes do delta: ${k(e.k_before)}</div>` : ''}</td></tr>`);
    }
  }
  tb.innerHTML = h.join('');
  tb.querySelectorAll('tr.main').forEach(tr => tr.onclick = () => { st.open = st.open === tr.dataset.e ? null : tr.dataset.e; draw(); });
  document.getElementById('count').textContent = `${list.length} de ${E.length} operações`;
}

const tt = document.getElementById('tt');
function chart(list) {
  const svg = document.getElementById('chart');
  const W = svg.clientWidth || 1000, mods = [...new Set(E.map(e => e.module))].sort();
  const L = 150, R = 24, T = 26, rowH = 30, H = T + rowH * mods.length + 30;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
  const rs = E.filter(e => last(e).ratio != null).map(e => last(e).ratio);
  let lo = Math.min(0.5, ...rs), hi = Math.max(2, ...rs);
  lo = Math.max(0.01, Math.pow(10, Math.floor(Math.log10(lo)))); hi = Math.min(1000, Math.pow(10, Math.ceil(Math.log10(hi))));
  const x = v => L + (Math.log10(v) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)) * (W - L - R);
  const p = [];
  const ticks = []; for (let d = Math.log10(lo); d <= Math.log10(hi) + 1e-9; d++) ticks.push(Math.pow(10, d));
  p.push(`<rect x="${x(1 / 1.25)}" y="${T - 6}" width="${x(1.25) - x(1 / 1.25)}" height="${rowH * mods.length + 6}" fill="var(--band)"/>`);
  for (const v of ticks) p.push(`<line x1="${x(v)}" x2="${x(v)}" y1="${T - 6}" y2="${T + rowH * mods.length}" stroke="var(--grid)"/><text x="${x(v)}" y="${H - 10}" text-anchor="middle" font-size="11.5" fill="var(--text-secondary)">${(v >= 1 ? nf(v, 0) : v.toLocaleString('pt-BR', {maximumSignificantDigits: 2})) + '×'}</text>`);
  p.push(`<line x1="${x(1)}" x2="${x(1)}" y1="${T - 6}" y2="${T + rowH * mods.length}" stroke="var(--axis)"/>`);
  p.push(`<text x="${x(1) - 8}" y="${T - 12}" text-anchor="end" font-size="11.5" fill="var(--text-secondary)">◀ cm6 mais rápido</text><text x="${x(1) + 8}" y="${T - 12}" font-size="11.5" fill="var(--text-secondary)">Ferrum mais rápido ▶</text>`);
  mods.forEach((m, i) => {
    const y = T + rowH * i + rowH / 2;
    p.push(`<text x="${L - 12}" y="${y + 4}" text-anchor="end" font-size="12" fill="var(--text-primary)">${esc(m)}</text>`);
    if (i) p.push(`<line x1="${L}" x2="${W - R}" y1="${T + rowH * i}" y2="${T + rowH * i}" stroke="var(--grid)" stroke-dasharray="2 4"/>`);
  });
  const on = new Set(list.map(e => e.entry));
  E.forEach((e, j) => {
    const l = last(e); if (l.ratio == null) return;
    const i = mods.indexOf(e.module), jit = ((j * 7919) % 13 - 6) * 1.4;
    const y = T + rowH * i + rowH / 2 + jit;
    const out = l.ratio < lo || l.ratio > hi;
    if (out) p.push(`<text x="${l.ratio < lo ? x(lo) - 9 : x(hi) + 9}" y="${y + 4}" text-anchor="middle" font-size="10" fill="var(--text-secondary)">${l.ratio < lo ? '◀' : '▶'}</text>`);
    p.push(`<circle data-e="${esc(e.entry)}" cx="${x(Math.min(hi, Math.max(lo, l.ratio)))}" cy="${y}" r="${on.has(e.entry) ? 5 : 3.5}" fill="${col(e.group)}" stroke="var(--surface-1)" stroke-width="2" opacity="${on.has(e.entry) ? 1 : 0.18}"/>`);
  });
  svg.innerHTML = p.join('');
  svg.querySelectorAll('circle').forEach(c => {
    const e = E.find(z => z.entry === c.dataset.e), l = last(e);
    c.onmousemove = ev => {
      tt.style.display = 'block'; tt.style.left = Math.min(ev.clientX + 14, innerWidth - 330) + 'px'; tt.style.top = ev.clientY + 14 + 'px';
      tt.innerHTML = `<b>${esc(e.entry)}</b><br><span class="tag"><span class="sw" style="background:${col(e.group)}"></span>${GN[e.group]}</span><br>cm6 ${t(l.cm6)} · Ferrum ${t(l.after)} · <b>${r(l.ratio)}</b>${l.ratio < 0.01 || l.ratio > 1000 ? ' (fora da escala)' : ''}${l.before != null ? `<br>antes do delta: ${t(l.before)}` : ''}${e.rows.length ? `<br>${e.rows.map(esc).join(', ')}` : ''}`;
    };
    c.onmouseleave = () => tt.style.display = 'none';
    c.onclick = () => { st.open = e.entry; st.groups.add(e.group); draw(); const tr = document.querySelector(`tr.main[data-e="${CSS.escape(e.entry)}"]`); tr && tr.scrollIntoView({block: 'center', behavior: 'smooth'}); };
  });
}

function draw() {
  document.querySelectorAll('.tile').forEach(b => b.setAttribute('aria-pressed', st.groups.has(b.dataset.g)));
  const list = shown(); table(list); chart(list);
}
// limits
const u = D.untimed, ut = Object.values(u).reduce((a, b) => a + b, 0);
document.getElementById('limits').innerHTML = `<p style="margin:0">O G8 mede as operações cujo custo não cresce com o documento, ou cresce como log: <b>${D.timed_items}</b> dos <b>${D.items}</b> itens com custo registrado. Os outros <b>${ut}</b> itens não são medidos aqui, por classe de custo:</p>
<ul class="plain">${Object.entries(u).sort((a, b) => b[1] - a[1]).map(([c, n]) => `<li>${esc(c)}: ${n}</li>`).join('')}</ul>
<p style="margin:12px 0 0">Um asterisco (*) na razão marca as <b>${E.filter(e => e.floor).length}</b> operações com algum tempo abaixo de 1 ns em n ou no maior tamanho: perto do limite do relógio, a razão delas é menos precisa.</p>
<p style="margin:12px 0 0">Condições das execuções:</p><ul class="plain">${D.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>`;
document.getElementById('foot').textContent = D.footer;
addEventListener('resize', () => chart(shown()));
draw();
})();
</script>
</body>
</html>
"""


def main(argv):
    if len(argv) < 2 or argv[1] in ("-h", "--help"):
        print(__doc__); return 0
    crate = argv[1]
    opt = lambda k: argv[argv.index(k) + 1] if k in argv else None
    cm6, after, out_path = runs(opt("--cm6")), runs(opt("--after")), opt("--out")
    before = runs(opt("--before")) if opt("--before") else None
    pair = {e: k for r in rows(os.path.join(ROOT, "docs", "parity", crate, "raw", "improvements.jsonl"))
            if r.get("status") == "adopted" for e, k in (r.get("g8_pairs") or {}).items()}
    labels = {"before": "Ferrum antes", "after": "Ferrum depois", "cm6": "cm6"}
    labels.update(dict(p.split("=", 1) for p in (opt("--label") or "").split(",") if p))
    notes = [argv[i + 1] for i, a in enumerate(argv) if a == "--note"]
    entries, untimed, items = compute(crate, cm6, after, before, pair)
    counts = {}
    for e in entries: counts[e["group"]] = counts.get(e["group"], 0) + 1
    moved = {c: sum(e["change"] == c for e in entries) for c in ("mais rápido", "mais lento")}
    data = {"entries": entries, "labels": labels, "untimed": untimed, "items": items,
            "timed_items": len({e["item"] for e in entries}), "notes": notes,
            "footer": f"Gerada por tools/bench_report.py a partir das execuções do G8 de {crate}."}
    title = f"{crate}: desempenho do Ferrum contra o cm6"
    sub = (f"{len(entries)} operações medidas em n, 10n e 100n dos dois lados. "
           + ("Colunas: cm6, " + labels["before"] + " e " + labels["after"] + "." if before is not None else "Colunas: cm6 e " + labels["after"] + ".")
           + (" O delta deixou " + ("1 operação mais rápida" if moved["mais rápido"] == 1 else f"{moved['mais rápido']} operações mais rápidas")
              + " e " + ("1 mais lenta" if moved["mais lento"] == 1 else f"{moved['mais lento']} mais lentas")
              + (" (" + ", ".join(e["entry"] for e in entries if e["change"] == "mais lento") + ")" if moved["mais lento"] else "")
              + "." if before is not None else ""))
    page = (PAGE.replace("__TITLE__", html.escape(title)).replace("__SUB__", html.escape(sub))
            .replace("__BEFORE__", html.escape(labels["before"])).replace("__AFTER__", html.escape(labels["after"]))
            .replace("__DATA__", json.dumps(data, ensure_ascii=False).replace("</", "<\\/")))
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    open(out_path, "w", encoding="utf8").write(page)
    if opt("--json"):
        json.dump(entries, open(opt("--json"), "w", encoding="utf8"), ensure_ascii=False, indent=0)
    print(f"entries {len(entries)}; " + ", ".join(f"{g} {counts.get(g, 0)}" for g in ("melhoria", "nativo", "parecido", "lento", "sem-par")))
    if before is not None:
        print(f"changed in the delta: faster {moved['mais rápido']}, slower {moved['mais lento']}"
              + "".join(f"\n  slower: {e['entry']} ({e['group']}) at {', '.join(e['slower_before'])}"
                        for e in entries if e["change"] == "mais lento"))
    sl = [e for e in entries if e["slower_cm6"]]
    print(f"slower than cm6 at some size: {len(sl)}"
          + "".join(f"\n  {e['entry']} ({e['group']}) at " + ", ".join(
              f"{z['size']} {z['ratio']:.2f}" for z in e["sizes"] if z["size"] in e["slower_cm6"]) for e in sl))
    print(f"items timed {data['timed_items']} of {items}; written {out_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
