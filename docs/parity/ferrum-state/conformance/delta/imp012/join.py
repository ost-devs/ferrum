#!/usr/bin/env python3
"""tabdep.ts's two outputs joined, one line per read and per state (plan "Improvement delta" step 4 item 4 (b)).

    python3 docs/parity/ferrum-state/conformance/delta/imp012/join.py > docs/parity/ferrum-state/conformance/delta/imp012/tabdep-join.tsv

Each case's reads are paired by position (the patched build stops at its first throw, so its reads are a prefix of
plain cm6's). A line: class, case name, `read` with the state and where it was made, or `state`, then the patched and
the plain outcome. class: `same`; `differ` (both made, outcomes differ); `unreached` (made only in plain cm6). The
first line counts the classes by the state each read was made on, and the builds' outcomes (`create` or
`tr.state`; a read on a built state is a field of that outcome) apart.
"""
import collections, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
load = lambda f: {r["n"]: r for r in (json.loads(l) for l in open(os.path.join(HERE, f), encoding="utf8").read().split("\n") if l)}
pat, pla = load("tabdep-patched.out"), load("tabdep-plain.out")
assert list(pat) == list(pla), "the two outputs name different cases"
o = lambda x: json.dumps(x, separators=(",", ":"))
rows, count = [], collections.Counter()
for n in pla:
    a, b = pat[n]["reads"], pla[n]["reads"]
    assert [x[:2] for x in a] == [x[:2] for x in b[:len(a)]], f"{n}: the patched reads are not a prefix of the plain ones"
    for i, (st, where, out) in enumerate(b):
        p = a[i][2] if i < len(a) else None
        k = "unreached" if p is None else "same" if p == out else "differ"
        count[(k, st)] += 1
        rows.append(f"{k}\t{n}\tread {st} {where}\t{'-' if p is None else o(p)}\t{o(out)}")
    k = "same" if pat[n]["state"] == pla[n]["state"] else "differ"
    count[(k, "the build's outcome")] += 1
    rows.append(f"{k}\t{n}\tstate\t{o(pat[n]['state'])}\t{o(pla[n]['state'])}")
print(f"# {len(pla)} cases; reads and states by class: " + ", ".join(f"{k} on {s}: {v}" for (k, s), v in sorted(count.items())))
print("\n".join(rows))
