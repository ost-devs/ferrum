# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q168.

## Q165. `change:F8018` compares `part` after I1a, and the replay test fails on its absence from `no-counterpart.jsonl`
- **Found.** At 117b3c9 (I1a) `change:F8018` is `part` in `target/replay/ferrum-state/report.jsonl`, with two `left_out` entries `{"reason": "engine", "op": "set.invertMapCompose", "part": "the message", "value": "The change set holds no text for one of its insertions"}`. `replay_fixtures` now fails at "what is left out differs from `docs/parity/ferrum-state/fixtures/no-counterpart.jsonl`" (`crates/ferrum-state/tests/replay/driver.rs:778`, `nc_differ`), which has no F8018 line, before it reports the three `state` mismatches `state:F8421`, `F8438`, `F8449`. Every other result is unchanged (chunk `change` 649 equal, 456 part, 171 none).
- **Open because.** `plan.md` step 5 (e) I1a, and the card from it, say `change:F8018` is `equal` after I1a; `design.md` §10 "Engine errors" compares an engine `TypeError` by its name and leaves its message out, which makes the fixture `part`. `change:F0600` (`no-counterpart.jsonl:1118`) is a fixture of the same kind. `no-counterpart.jsonl` is approved by the consultant, and no card names it.
- **Bears on it.** Until the file holds F8018's entry, the replay test of every later run (I1b, I1c, I2) fails at that check before it reaches its fixtures, so each run's replay check cannot be read as its card states it.
- **Blocks.** The replay check of I1b and every later run of step 5 (e).
- **Raised by.** orchestrator, from the implementer's report of I1a, 2026-12-03.

## Q166. `ChangeSet`'s `iter_changed_ranges` returns where cm6 throws on a set that holds no text for one of its insertions
- **Found.** On the set of `state.ChangeSet.invert.B3` (an `invert` on a document shorter than the set, then `map`), Ferrum at 117b3c9 returns `[(3, 6, 3, 5)]` from `iter_changed_ranges`. cm6's `ChangeSet.iterChangedRanges` passes `this` to `iterChanges` (`mirrors/cm6/state/src/change.ts:79`, `:404-416`), which reads `inserted` and throws a `TypeError`; the row of `change.ts:416` in `docs/parity/ferrum-state/raw/throws.jsonl` lists `ChangeSet.iterChangedRanges (on the ChangeSet, not on its desc)` as a public entry.
- **Open because.** Ferrum's `ChangeSet` reaches `ChangeDesc::iter_changed_ranges` through `Deref` (`design.md` §3), which passes no inserted texts (`src/change.rs:116`); Q152's private function is reached only through `to_json`, `iter_changes` and `SectionIter::text_bit`. The implementer read the throw as reached only with a method on `ChangeSet` itself.
- **Bears on it.** Observable only on a set derived from `invert` given a document shorter than the set (Q11, `state.cm6.140.d1`). No fixture covers it; F8018 uses `set.invertMapCompose`.
- **Blocks.** Nothing of I1b or I1c; the conformance verdict on `state.cm6.140` and on Q152's entries.
- **Raised by.** orchestrator, from the implementer's report of I1a, 2026-12-03.

## Q167. Two panics of `change.ts` reached through entries the specification's rows do not name
- **Found.** (1) `compose` and `compose_desc` panic `Mismatched change set lengths` with equal lengths, when `self` holds an unchanged section of length 0 that the walk meets after `other` is consumed (`mirrors/cm6/state/src/change.ts:508-509`); the implementer's probe: `from_json` `[5,0,[0,"x"]]` composed with `[[5,"ab"]]` panics. `state.cm6.156.d2` names only `mapSet` (`:486-487`). (2) `ChangeSet::of` reaches Q152's panic through a nested set (`change.ts:327-330`, `total.compose(set.map(total))`), confirmed by a run; the row of `change.ts:563` in `raw/throws.jsonl` lists only `ChangeSet.compose` as its entry. I1a wrote both into the `# Panics` texts of `ChangeDesc::compose_desc`, `ChangeSet::compose` and `ChangeSet::of` (117b3c9).
- **Open because.** The rows the `# Panics` conditions are written from (`raw/throws.jsonl` `condition`, `state.cm6.156.d2`) do not hold these cases, so the texts I1a wrote rest on cm6's code and probes, not on a row.
- **Bears on it.** `conf_check panics` reads the messages, not the conditions; a row that lacks an entry leaves the verifiers of (g) without a source for those texts.
- **Blocks.** (g)'s verdicts on `state.cm6.156` and on Q152's entries.
- **Raised by.** orchestrator, from the implementer's report of I1a, 2026-12-03.
