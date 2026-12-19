> Tradução para leitura de `tools/cm6/used_by-trial/skeleton.md` (commit `28c3675`). O original em inglês é o que vale.

# O esqueleto de branches de @codemirror/state contra seus comportamentos

Escrito por [`tools/cm6/used_by_trial.py`](../../../../../tools/cm6/used_by_trial.py).

- units: 352
- units in scope: 345
- entries: 1028
- unnamed entries: 27
- unnamed by kind: {'||': 6, 'for': 5, 'if': 4, '&&': 3, 'while': 3, 'param-default': 3, 'for-of': 2, '?:': 1}
- named only by a range of more than 10 lines: 182
- named by a cited line or a range of at most 3 lines: 587
- behaviors: 968
- behaviors naming no entry: 147
- behaviors naming no entry, by class: {'cites lines of units where no branch falls (straight-line code, or a branch outside the lines cited)': 136, 'cites only lines outside any unit (a declaration, a type, a field without initializer)': 7, 'cites only units no row outside DROP reaches': 3, 'cites no line of @codemirror/state': 1}

Defeitos feitos de propósito:

- cm6 of one behavior removed: {"behavior": "state.RangeSet.map.B6", "unnamed before": 27, "unnamed after": 38, "entries only it names": 11, "seen": true}
- one file moved a line down: {"file": "mirrors/cm6/state/src/rangeset.ts", "unnamed before": 27, "unnamed after": 34, "seen": true}
