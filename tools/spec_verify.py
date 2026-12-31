"""The measured sample of a crate specification (docs/workflow/specification.md §8 item 3): the draw, and the check that
every subject drawn has its outcome row, so that a verifier that reads part of what it was given shows (M123).

    python3 tools/spec_verify.py <crate> draw --seed <n> [--drawn-only --exclude <sample.json>] [--mutants]
                                                            draws the sample and writes raw/verify-sample.json
    python3 tools/spec_verify.py <crate> check [--sample <sample.json>] [--chunk <c> ...] [--kind drawn|contracts] [--drop]
                                                            checks the verify-*.jsonl beside the sample against it
    python3 tools/spec_verify.py <crate> mismatches [--sample <sample.json>] --chunk <c> ... [--part 1|2]
                                                            the mismatches an item 4 run fixes, with their notes
    python3 tools/spec_verify.py <crate> design-draw --seed <n> --count <k>
                                                            draws k units of design.md and raw/decisions.jsonl, and writes
                                                            raw/verify-design/sample.json
    python3 tools/spec_verify.py <crate> design-draw --sections <n.n>[,<n.n> ...] --set <name>
                                                            those sections of design.md whole, with the decision rows
                                                            they name: raw/verify-design/<name>/sample.json
    python3 tools/spec_verify.py <crate> design-check [--set <name>]
                                                            checks the outcomes.jsonl beside that sample against it
    (either takes --base <dir>, a copy of docs/parity/<crate>/ read and written instead, for a trial)

`draw`: for each chunk of the in-scope inventory rows (disposition not DROP), in sorted order, `random.Random(seed)`
`.sample` of ceil(10%) of its row ids (sorted), topped up to 20 from the rest with the same generator; then every
DROP row, every row of raw/contracts.jsonl (keyed `<chunk>:<n>`, its 1-based place among its chunk's rows in that
file at the draw's commit), and every site of a reason table of verification.md `## Coverage` (a table whose header's
third column is `reason`; tools/spec_check.py fails on such a site once a fixture reaches it). It prints, per chunk,
the items drawn with their behavior counts and the term a run's estimate takes for them, and per chunk the contract
rows, from which the orchestrator forms the runs (docs/parity/<crate>/plan.md, the row "S4, item 3"). It never
writes over a raw/verify-sample.json: a second sample (§8 item 5) is drawn after the first one's sample and outcome
rows are moved to raw/verify-1/. `--drawn-only --exclude <sample.json>`, that second sample: ceil(10%) of each chunk's
in-scope rows drawn (the same generator, topped up to 20 in the same way) from those the excluded sample did not draw,
and no DROP, contract or coverage subject. `--mutants` (plan.md T8b): also ceil(10%) of each chunk's `survived` rows of
raw/<chunk>-mutants.jsonl that carry an `equivalent`, by the same generator after the items, as subjects
`mutant:<chunk>:<id>` with the check `equivalent`.

`check`: every row of every verify-<part>.jsonl beside the sample (`--sample`, by default raw/verify-sample.json; the
first sample's, once moved: raw/verify-1/verify-sample.json) has the fields of its `check` (below), and every subject of the
sample (of the chunks named, or all; a coverage site's chunk is its file's in raw/files.jsonl) has its rows: a drawn item one row of each item check, each of its behaviors a
`claims` row, a contract row a `contract` row (with `via`, a kind for each entry of the row's own `via`), a DROP row a
`drop` row, a coverage site a `coverage` row, a drawn mutant an `equivalent` row (owed with `--kind drawn` too). Exit 1 on a malformed row or a subject without its row. It prints, for the
subjects the options narrow to (a run's part) and then for every row written, the mismatches by severity and check,
the `claims` mismatches whose case the row's fixtures and probes do not cross (`uncrossed`), which E270 counts, and
per kind of subject (a drawn item with its behaviors' `claims` rows, a contract row, a DROP row, a coverage site) how
many have their rows and the share with a high mismatch and with a low one only: the rates of §8 item 5, so that no
run counts its own rows with a script of its own. `--kind drawn` owes only the item checks and `claims` rows of the items drawn,
`--kind contracts` only the `contract` and `coverage` rows, and the `drop` rows only with `--drop`, so that each run of
the plan's two kinds passes on its own part while another run on the same chunks has not written yet; without
`--kind`, every subject of the chunks named, the `drop` rows of each by its inventory chunk.

`mismatches` (docs/workflow/specification.md §8 item 4; the plan's row "S4, item 4"): every mismatch row of the
verify-*.jsonl beside the sample whose subject is of the chunks named (a contract row by its key, a coverage site by its
file's chunk, a behavior by its `chunk`, an item or a DROP row by its inventory `chunk`), less the `reason` rows (the
consultant's field), grouped by subject in the order of the files and their lines, each with its file and line, check,
severity, `uncrossed` and whole note. `--part 1` and `--part 2` cut that list between subjects at half its rows
(rounded up), so that a chunk fixed in two runs gives each the same list every time.

A row: {"part", "subject", "check", "outcome": "ok"|"mismatch", "severity": "high"|"low" (a mismatch only), "note"}
plus, for `claims`, "uncrossed": true|false on a mismatch; for `contract`, "via": {callee: "call"|"value"|"argument"|
"override"|"other"}, how the unit the row names reaches each callee of its `via` at its code (M121: a call at the
unit; a function handed on as a value; an instance passed where its members may run; a call of a base member an
override may run). Subjects: an item id, a behavior id, `contracts:<chunk>:<n>`, `coverage:<file>:<line>`.

`design-draw` (docs/workflow/specification.md §8 item 7): the units are each line of design.md that is no heading and
holds 80 characters or more (a paragraph, a bullet, a row of a table), keyed `design:<line>`, and each row of
raw/decisions.jsonl, keyed `decision:<id>`; `random.Random(seed).sample` of k of them, written with their text and
the commit, since a later edit moves the lines. It never writes over a sample. `design-check`: every unit drawn has a
row in raw/verify-design/outcomes.jsonl, {"subject", "claim", "outcome": "ok"|"mismatch"|"none", "severity" (a
mismatch only), "evidence"}: one row for each statement the unit makes of what cm6, a browser or a mirrored package
does, or one row `none`, with an empty claim, for a unit that makes none. It prints the units with a statement, the
statements, the mismatches by severity and the share of units with a high one. `outcome` "shown": a replayed fixture
whose program holds the case and whose output says the statement, named in `evidence`; it counts as `ok`.

`design-draw --sections` (the same item, after a sample with two high mismatches or more): the units of the sections
named (`4.8`; a `## 9.` heading's own lines are section `9`), and each decision row a line of them names; `unnamed` among
the sections adds the rows no line of design.md names. A unit whose text an earlier sample or set holds is left out, so a
unit rewritten since is read again. A set never writes over another.
"""
import collections, glob, json, math, os, random, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from spec_check import reason_sites  # the sites a reason table of verification.md `## Coverage` names (M120)
ITEM_CHECKS = ("disposition", "tests", "stack", "consumers", "reason", "rerun")
CHECKS = set(ITEM_CHECKS) | {"claims", "contract", "drop", "coverage", "equivalent"}
VIA_KINDS = {"call", "value", "argument", "override", "other"}
# a run's estimate for its drawn items (plan.md "S4, item 3"): a fixed part per run, a term per chunk it reads
# the interpreter and runner of, per item and per behavior; the pilot run refits the last three
PER_CHUNK, PER_ITEM, PER_BEHAVIOR = 8000, 10000, 2000


def rows(p):
    return [json.loads(l) for l in open(p, encoding="utf-8") if l.strip()]


def contract_keys(base):
    n, out = collections.Counter(), []
    for r in rows(os.path.join(base, "raw", "contracts.jsonl")) if os.path.exists(os.path.join(base, "raw", "contracts.jsonl")) else ():
        n[r["chunk"]] += 1; out.append((f"{r['chunk']}:{n[r['chunk']]}", r))
    return out


def draw(crate, base, seed, exclude=None, mutants=False):
    inv = rows(os.path.join(base, "raw", "inventory.jsonl"))
    beh = rows(os.path.join(base, "raw", "behaviors.jsonl"))
    nb = collections.Counter(b["item_id"] for b in beh)
    by = collections.defaultdict(list)
    for r in inv:
        if r.get("disposition") != "DROP": by[r.get("chunk") or ""].append(r["id"])
    out_p = os.path.join(base, "raw", "verify-sample.json")
    if os.path.exists(out_p): sys.exit(f"{out_p} exists: move the sample and its outcome rows to raw/verify-<n>/ first")
    done = set()
    if exclude:
        done = {i for v in json.load(open(exclude, encoding="utf-8"))["items"].values() for i in v}
    rng, items = random.Random(seed), {}
    for c in sorted(by):
        pool = sorted(i for i in by[c] if i not in done)
        items[c] = sorted(rng.sample(pool, min(len(pool), math.ceil(len(by[c]) / 10))))
    total = sum(len(v) for v in items.values())
    if total < 20:
        rest = sorted(i for c in by for i in by[c] if i not in items[c] and i not in done)
        for i in sorted(rng.sample(rest, min(20 - total, len(rest)))):
            items[next(c for c in by if i in by[c])].append(i)
    drawn_m = {}
    if mutants:
        for p in sorted(glob.glob(os.path.join(base, "raw", "*-mutants.jsonl"))):
            c = os.path.basename(p)[:-len("-mutants.jsonl")]
            pool = sorted(r["id"] for r in rows(p) if r["outcome"] == "survived" and (r.get("equivalent") or "").strip())
            if pool: drawn_m[c] = sorted(rng.sample(pool, math.ceil(len(pool) / 10)))
    keys = [] if exclude else contract_keys(base)
    sample = {"seed": seed, "commit": subprocess.check_output(["git", "rev-parse", "--short", "HEAD"], cwd=ROOT, text=True).strip(),
              "items": items, "drop": [] if exclude else sorted(r["id"] for r in inv if r.get("disposition") == "DROP"),
              "contracts": [k for k, _ in keys], "coverage": [] if exclude else reason_sites(base)}
    if exclude: sample["excluded"] = os.path.relpath(os.path.abspath(exclude), base)
    if mutants: sample["mutants"] = drawn_m
    with open(out_p, "w", encoding="utf-8") as f:
        json.dump(sample, f, indent=1); f.write("\n")
    cc = collections.Counter(k.split(":")[0] for k in sample["contracts"])
    print(f"seed {seed} at {sample['commit']}: {sum(len(v) for v in items.values())} items drawn of {sum(len(v) for v in by.values())} in scope"
          + (f", none of the {len(done)} {exclude} drew" if exclude else ""))
    for c in sorted(items):
        b = sum(nb[i] for i in items[c])
        print(f"  {c}: {', '.join(f'{i} ({nb[i]})' for i in items[c])}; {b} behaviors; "
              f"term {PER_CHUNK + PER_ITEM * len(items[c]) + PER_BEHAVIOR * b:,}; contract rows {cc[c]}")
    print(f"DROP rows {len(sample['drop'])}; contract rows {len(sample['contracts'])}; coverage sites {len(sample['coverage'])}")
    if mutants: print("mutants with an equivalent drawn: " + ("; ".join(f"{c} {len(v)} ({', '.join(map(str, v))})" for c, v in drawn_m.items()) or "none"))
    print("wrote raw/verify-sample.json")


def design_draw(base, seed, count):
    out = os.path.join(base, "raw", "verify-design", "sample.json")
    if os.path.exists(out): sys.exit(f"{out} exists: a second sample takes another directory")
    text = open(os.path.join(base, "design.md"), encoding="utf-8").read().split("\n")
    units = [(f"design:{i}", l) for i, l in enumerate(text, 1) if len(l) >= 80 and not l.startswith(("#", "|---", "<!--"))]
    units += [(f"decision:{r['id']}", r["decision"]) for r in rows(os.path.join(base, "raw", "decisions.jsonl"))]
    if count > len(units): sys.exit(f"--count {count}: {len(units)} units")
    got = sorted(random.Random(seed).sample(range(len(units)), count))
    commit = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        json.dump({"seed": seed, "commit": commit, "of": len(units), "units": [{"subject": units[i][0], "text": units[i][1]} for i in got]}, f, ensure_ascii=False, indent=1)
    print(f"{count} of {len(units)} units, {sum(len(units[i][1]) for i in got)} characters: {out}")


def design_sections(base, name, wanted):
    """Every unit of the sections named, and every decision row one of their lines names, that no sample or set before
    this one holds (compared by text: a line's number moves, and a text rewritten since is read again)."""
    d = os.path.join(base, "raw", "verify-design", name)
    if os.path.exists(d): sys.exit(f"{d} exists: a second set takes another name")
    old = {u["text"] for p in glob.glob(os.path.join(base, "raw", "verify-design", "**", "sample.json"), recursive=True)
           for u in json.load(open(p, encoding="utf-8"))["units"]}
    dec = {r["id"]: r["decision"] for r in rows(os.path.join(base, "raw", "decisions.jsonl"))}
    got, seen, named, cur, line = [], set(), {}, None, 0
    for line, l in enumerate(open(os.path.join(base, "design.md"), encoding="utf-8").read().split("\n"), 1):
        m = re.match(r"#{2,3} (\d+(?:\.\d+)?)\.? ", l)
        if m: cur = m.group(1); seen.add(cur); continue
        for i in re.findall(r"view\.cm6\.\d+\.d\d+|[a-z]+\.cm6\.\d+\.d\d+", l): named.setdefault(i, set()).add(cur)
        if cur in wanted and len(l) >= 80 and not l.startswith(("#", "|---", "<!--")): got.append((f"design:{line}", l))
    bad = [w for w in wanted if w not in seen and w != "unnamed"]
    if bad: sys.exit(f"design.md has no section {', '.join(bad)}")
    got += [(f"decision:{i}", t) for i, t in dec.items() if named.get(i, set()) & set(wanted) or ("unnamed" in wanted and i not in named)]
    left = [(s, t) for s, t in got if t not in old]
    commit = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    os.makedirs(d)
    with open(os.path.join(d, "sample.json"), "w", encoding="utf-8") as f:
        json.dump({"sections": wanted, "commit": commit, "units": [{"subject": s, "text": t} for s, t in left]}, f, ensure_ascii=False, indent=1)
    print(f"{len(left)} units of sections {' '.join(wanted)} ({sum(s.startswith('decision:') for s, _ in left)} decision rows), {len(got) - len(left)} read before, "
          f"{sum(len(t) for _, t in left)} characters: {d}")


def design_check(base, name=""):
    d = os.path.join(base, "raw", "verify-design", name)
    want = [u["subject"] for u in json.load(open(os.path.join(d, "sample.json"), encoding="utf-8"))["units"]]
    p, bad, by = os.path.join(d, "outcomes.jsonl"), [], collections.defaultdict(list)
    for n, r in enumerate(rows(p) if os.path.exists(p) else (), 1):
        o = r.get("outcome")
        if r.get("subject") not in want: bad.append(f"row {n}: subject {r.get('subject')!r} is not of the sample")
        if o not in ("ok", "shown", "mismatch", "none"): bad.append(f"row {n}: outcome {o!r}")
        if (o == "mismatch") != (r.get("severity") in ("high", "low")): bad.append(f"row {n}: severity {r.get('severity')!r} with outcome {o!r}")
        if o in ("ok", "shown", "mismatch") and not (r.get("claim") and r.get("evidence")): bad.append(f"row {n}: a statement needs its claim and its evidence")
        by[r.get("subject")].append(r)
    for s in want:
        if not by[s]: bad.append(f"{s}: no row")
        elif len(by[s]) > 1 and any(r.get("outcome") == "none" for r in by[s]): bad.append(f"{s}: `none` beside a statement")
    said = [s for s in want if any(r.get("outcome") in ("ok", "shown", "mismatch") for r in by[s])]
    all_ = [r for s in said for r in by[s]]
    sev = collections.Counter(r.get("severity") for r in all_ if r.get("outcome") == "mismatch")
    high = sum(any(r.get("severity") == "high" for r in by[s]) for s in said)
    print(f"{len(want)} units, {len(said)} with a statement, {len(all_)} statements ({sum(r.get('outcome') == 'shown' for r in all_)} shown by a fixture): {sev['high']} high, {sev['low']} low; "
          f"units with a high one {high} of {len(said)}")
    for b in bad: print("FAIL", b)
    print("design sample: " + ("FAILED" if bad else "complete")); sys.exit(1 if bad else 0)


def want_all(s, beh, inv, fchunk):
    """Every (chunk, subject, check) the sample owes."""
    want = []
    for c, ids in s["items"].items():
        for i in ids:
            want += [(c, i, k) for k in ITEM_CHECKS]
            want += [(c, b["id"], "claims") for b in beh if b["item_id"] == i]
    want += [(k.split(":")[0], f"contracts:{k}", "contract") for k in s["contracts"]]
    want += [(inv.get(i, {}).get("chunk") or "", i, "drop") for i in s["drop"]]
    want += [(fchunk.get(x.rsplit(":", 1)[0], ""), f"coverage:{x}", "coverage") for x in s["coverage"]]
    want += [(c, f"mutant:{c}:{i}", "equivalent") for c, ids in (s.get("mutants") or {}).items() for i in ids]
    return want


def totals(out, want, got, item_of):
    """Mismatches by severity and check among the rows `out`, and the rate per kind of subject among `want` that has
    its rows (§8 item 5): a drawn item with its behaviors' `claims` rows (`item_of`: behavior id to item id), a
    contract row, a DROP row, a coverage site."""
    mm = [r for r in out if r["outcome"] == "mismatch"]
    for sev in ("high", "low"):
        c = collections.Counter(r["check"] for r in mm if r.get("severity") == sev)
        print(f"  {sev}: {sum(c.values())}" + (f" ({', '.join(f'{k} {v}' for k, v in sorted(c.items()))})" if c else ""))
    print(f"  claims mismatches on a case the row's fixtures and probes do not cross: "
          f"high {sum(1 for r in mm if r['check'] == 'claims' and r.get('uncrossed') and r['severity'] == 'high')}, "
          f"low {sum(1 for r in mm if r['check'] == 'claims' and r.get('uncrossed') and r['severity'] == 'low')}")
    worst = {}  # (kind, subject) -> 0 ok, 1 a low mismatch, 2 a high one
    for c, sub, k in want:
        rs = got.get((sub, k))
        if not rs: continue
        key = ("item", item_of[sub]) if k == "claims" else ("item", sub) if k in ITEM_CHECKS else (k, sub)
        sev = max((2 if r.get("severity") == "high" else 1) if r["outcome"] == "mismatch" else 0 for r in rs)
        worst[key] = max(worst.get(key, 0), sev)
    by = collections.defaultdict(lambda: [0, 0, 0])
    for (kind, _), sev in worst.items(): by[kind][sev] += 1
    for kind in ("item", "contract", "drop", "coverage", "equivalent"):
        if kind in by:
            ok, low, high = by[kind]; n = ok + low + high
            print(f"  {kind} subjects with rows {n}: with a high mismatch {high} ({100 * high / n:.1f}%), "
                  f"with a low one only {low} ({100 * low / n:.1f}%)")


def check(crate, base, chunks, kind=None, drop=False, sp=None):
    sp = sp or os.path.join(base, "raw", "verify-sample.json")
    if not os.path.exists(sp): sys.exit(f"no {sp}: run draw first")
    s = json.load(open(sp, encoding="utf-8"))
    beh = rows(os.path.join(base, "raw", "behaviors.jsonl"))
    inv = {r["id"]: r for r in rows(os.path.join(base, "raw", "inventory.jsonl"))}
    con = dict(contract_keys(base))
    fp = os.path.join(base, "raw", "files.jsonl")
    fchunk = {r["file"]: r.get("chunk") or "" for r in rows(fp)} if os.path.exists(fp) else {}
    want = want_all(s, beh, inv, fchunk)  # (chunk, subject, check)
    item_of = {b["id"]: b["item_id"] for b in beh}
    if kind == "drawn": want = [w for w in want if w[2] in ITEM_CHECKS or w[2] in ("claims", "equivalent")]
    elif kind == "contracts": want = [w for w in want if w[2] in ("contract", "coverage") or (drop and w[2] == "drop")]
    if chunks: want = [w for w in want if w[0] in chunks or (kind == "contracts" and w[2] == "drop")]
    bad, got = [], collections.defaultdict(list)
    for p in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(sp)), "verify-*.jsonl"))):
        for n, r in enumerate(rows(p), 1):
            where = f"{os.path.basename(p)}:{n}"
            miss = [k for k in ("part", "subject", "check", "outcome", "note") if not r.get(k)]
            if miss: bad.append(f"{where}: no {', '.join(miss)}"); continue
            if r["check"] not in CHECKS: bad.append(f"{where}: check {r['check']!r} is none of {sorted(CHECKS)}")
            if r["outcome"] not in ("ok", "mismatch"): bad.append(f"{where}: outcome {r['outcome']!r}")
            if r["outcome"] == "mismatch" and r.get("severity") not in ("high", "low"): bad.append(f"{where}: a mismatch without severity high or low")
            if r["check"] == "claims" and r["outcome"] == "mismatch" and not isinstance(r.get("uncrossed"), bool):
                bad.append(f"{where}: a claims mismatch without uncrossed true or false")
            if r["check"] == "contract":
                k = r["subject"].split(":", 1)[1] if r["subject"].startswith("contracts:") else None
                via = (con.get(k) or {}).get("via") or []
                kinds = r.get("via") or {}
                if k not in con: bad.append(f"{where}: {r['subject']} is no contract row of this file")
                elif set(kinds) != set(via) or not set(kinds.values()) <= VIA_KINDS:
                    bad.append(f"{where}: via must give one of {sorted(VIA_KINDS)} for each entry of the row's via, and nothing else")
            got[(r["subject"], r["check"])].append(r)
    missing = [w for w in want if (w[1], w[2]) not in got]
    out = [r for v in got.values() for r in v]
    print(f"rows {len(out)}; subjects owed {len(want)}, without their row {len(missing)}")
    if chunks or kind:
        owed = {(w[1], w[2]) for w in want}
        print("the subjects owed (this part's figures):")
        totals([r for r in out if (r["subject"], r["check"]) in owed], want, got, item_of)
    print("every row written (all parts):")
    totals(out, want_all(s, beh, inv, fchunk), got, item_of)
    for b in bad[:20]: print(f"FAIL {b}")
    for c, sub, k in missing[:20]: print(f"FAIL no {k} row for {sub}" + (f" (chunk {c})" if c else ""))
    if bad or missing: sys.exit(1)


def mismatches(crate, base, chunks, part=None, sp=None):
    sp = sp or os.path.join(base, "raw", "verify-sample.json")
    inv = {r["id"]: r for r in rows(os.path.join(base, "raw", "inventory.jsonl"))}
    bch = {r["id"]: r.get("chunk") or "" for r in rows(os.path.join(base, "raw", "behaviors.jsonl"))}
    fp = os.path.join(base, "raw", "files.jsonl")
    fchunk = {r["file"]: r.get("chunk") or "" for r in rows(fp)} if os.path.exists(fp) else {}
    def chunk_of(sub):
        if sub.startswith("contracts:"): return sub.split(":")[1]
        if sub.startswith("coverage:"): return fchunk.get(sub[len("coverage:"):].rsplit(":", 1)[0], "")
        if sub.startswith("mutant:"): return sub.split(":")[1]
        if sub in inv: return inv[sub].get("chunk") or ""
        return bch.get(sub, "?")
    known = {r.get("chunk") for r in inv.values()}
    if set(chunks) - known: sys.exit(f"no chunk {', '.join(sorted(set(chunks) - known))} in raw/inventory.jsonl")
    groups = {}
    for p in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(sp)), "verify-*.jsonl"))):
        for n, r in enumerate(rows(p), 1):
            if r.get("outcome") != "mismatch" or r.get("check") == "reason" or chunk_of(r["subject"]) not in chunks: continue
            groups.setdefault(r["subject"], []).append((f"raw/{os.path.basename(p)}:{n}", r))
    subs, total = list(groups), sum(len(v) for v in groups.values())
    if part:
        half, acc, cut = math.ceil(total / 2), 0, len(subs)
        for i, sub in enumerate(subs):
            acc += len(groups[sub])
            if acc >= half: cut = i + 1; break
        subs = subs[:cut] if part == 1 else subs[cut:]
    n = sum(len(groups[x]) for x in subs)
    high = sum(1 for x in subs for _, r in groups[x] if r.get("severity") == "high")
    print(f"{', '.join(chunks)}{f' part {part}' if part else ''}: {n} mismatches ({high} high) on {len(subs)} subjects, less the reason rows")
    for sub in subs:
        print(f"\n{sub} ({chunk_of(sub)})")
        for where, r in groups[sub]:
            unc = " uncrossed" if r.get("uncrossed") else ""
            print(f"  {where} {r['check']} {r.get('severity')}{unc}: {r['note']}")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] in ("-h", "--help") or len(a) < 2: print(__doc__); sys.exit(0 if a and a[0] in ("-h", "--help") else 2)
    crate, cmd = a[0], a[1]
    # --base <dir>: a copy of docs/parity/<crate>/ to read and write instead (a trial)
    base = a[a.index("--base") + 1] if "--base" in a else os.path.join(ROOT, "docs", "parity", crate)
    if cmd == "draw" and "--seed" in a:
        if ("--drawn-only" in a) != ("--exclude" in a): sys.exit("--drawn-only and --exclude <sample.json> go together")
        draw(crate, base, int(a[a.index("--seed") + 1]), a[a.index("--exclude") + 1] if "--exclude" in a else None, "--mutants" in a)
    elif cmd == "design-draw" and "--sections" in a and "--set" in a:
        design_sections(base, a[a.index("--set") + 1], a[a.index("--sections") + 1].split(","))
    elif cmd == "design-draw" and "--seed" in a and "--count" in a:
        design_draw(base, int(a[a.index("--seed") + 1]), int(a[a.index("--count") + 1]))
    elif cmd == "design-check": design_check(base, a[a.index("--set") + 1] if "--set" in a else "")
    elif cmd == "check":
        kind = a[a.index("--kind") + 1] if "--kind" in a else None
        if kind not in (None, "drawn", "contracts"): sys.exit(f"--kind {kind!r}: drawn or contracts")
        check(crate, base, [a[i + 1] for i, x in enumerate(a) if x == "--chunk"], kind, "--drop" in a,
              a[a.index("--sample") + 1] if "--sample" in a else None)
    elif cmd == "mismatches":
        ch = [a[i + 1] for i, x in enumerate(a) if x == "--chunk"]
        if not ch: sys.exit("mismatches needs --chunk <c>")
        part = int(a[a.index("--part") + 1]) if "--part" in a else None
        if part not in (None, 1, 2): sys.exit("--part 1 or 2")
        mismatches(crate, base, ch, part, a[a.index("--sample") + 1] if "--sample" in a else None)
    else: print(__doc__); sys.exit(2)
