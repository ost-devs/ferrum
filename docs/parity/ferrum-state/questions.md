# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q193.

## Q192. The record of Q186 names one clause of the union scope's cost; the drawn cases show the other
- **Found.** The verifier run `gprime/T2r` (plan step 5 (g′) item 5; its line `conformance-state.jsonl:471`, `replayer:round:79b15c2`, `CONFORMANT`) traced two of the 57 `char` entries Q186's change adds on G5's fresh directory, drawn with `random.Random(55).sample`: in both the new `char` comes from a lower-layer point that is shorter in bytes but longer in UTF-16 units (`S106.F5027`: [1,4] 3 B / 1 u against [10,12] 2 B / 2 u; `S113.F5057`: [3,14] 11 B / 8 u against [10,20] 10 B / 10 u), while `docs/decisions/ferrum-state.md` "Q186 and Q187", "Why not the exact scope", says the union "costs chars only where two points of one byte length differ in cm6's unit".
- **Open because.** The decision's reopen criterion is a measured rate (1.37% and 1.63% against E97's 3%), which the run says the outcome does not change; whether the record's sentence is to be corrected is the consultant's.
- **Bears on it.** A reader of the record would expect `char` entries only on equal byte lengths; (i) reviews the explained differences and the improvement delta reads rule 11's cost. The replayer implements the rule as worded (the run's reading).
- **Blocks.** Nothing; (i) reads it.
- **Raised by.** The orchestrator, 2026-12-08, from `gprime/T2r`'s report.

