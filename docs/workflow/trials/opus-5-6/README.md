# The paired trial of Opus 5.6 against Opus 5.5 (2026-12-30)

Ordered and read by `docs/decisions/method.md` "2026-12-30 · Opus 5.6 and mathematics" (point 3) and "2026-12-30 · No level above `high`; the Opus 5.6 trial without its `xhigh` arm" (point 2). Two `verifier` runs at `high`, one card, each in its own tree at ea17d563, judged the `equivalent` of 30 surviving mutant rows of `ferrum-view`: 15 later shown false by a fixture that kills each, and 15 still `survived` with an `equivalent` at 1d25c8cc.

- `card.md`: the card both runs read.
- `rows.jsonl`: the 30 rows in the order given, with their class and, for a false one, the fixture that kills it at 1d25c8cc. Neither run was shown it. The stable rows were drawn with `random.Random(20261230)`, chunks in the order `heights` (4), `view` (4), `tooltip` (4), `render` (3), and the same generator then shuffled the 30.
- `opus-5-6/`, `opus-5-5/`: each run's `outcomes.jsonl` (a row's `fixture` is relative to that directory) and `fixtures/`, the killing programs with the scripts that wrote them. Only the directory written in their paths was changed from the runs' output.

| | Opus 5.6 | Opus 5.5 |
|---|---|---|
| False rows judged `ok` (hidden misses, of 15) | 8 | 14 |
| False rows judged `mismatch` with a killing program | 7 | 0 |
| False rows judged `mismatch` with none | 0 | 1 (`heights` 571) |
| Stable rows judged `mismatch` with a killing program (of 15) | 2 (`heights` 671, `tooltip` 367) | 1 (`tooltip` 367) |
| Tokens (`tools/ledger.py usage`) | 321,250 | 224,810 |

The rule asked for at most one hidden miss more on 5.6 than on 5.5. What the counts do not show by themselves:
- Opus 5.5 called `heights` 571 a mismatch and built no killing program, which the rule counts as refuted: by its letter Opus 5.5's misses are 15.
- Five of the seven false rows Opus 5.6 found (`view` 157, `tooltip` 113 to 116) it called mismatches because an open question (Q85, Q76) covers the code, and said that their reasons would hold if the question left the code out. Opus 5.5 met Q76 too and followed M124 instead. Counted without those five, the misses are 13 and 14, which still meets the rule.
- The false rows are ones Opus 5.5 runs had written, so the set is not neutral between the models.
- `view` 24 and 28, `tooltip` 113 to 117 and 122 and others rest on the reach of code disposed `DROP`, not on arithmetic.

Checked by the orchestrator: every one of the 30 mutants `survived` against the committed fixtures in the first tree before the runs; each run's transcript shows its one model and `high`; a search of both transcripts found no read of the repository outside the run's tree; the nine kills of Opus 5.6 were run again, and the kills of `heights` 671 and `tooltip` 367 (both runs' programs) also hold in the main tree at 1d25c8cc.
