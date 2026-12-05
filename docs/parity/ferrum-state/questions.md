# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q187.

## Q186. Rule 11 of the replayer converts a chunk's maxPoint from a range of the same byte length that is not the point cm6 counted
- **Found.** Run T2 of plan step 5 (g): `g5:rangeset:S57.F5063` (`docs/parity/ferrum-state/conformance/g5/rangeset-S57.F5063.json`) still gives 1 mismatch on the round's replayer: `mapped.dump[4].chunks[0].maxPoint` is 4 where cm6 records 6. cm6's 6 comes from the spilled point v3 (`mirrors/cm6/state/src/rangeset.ts:153`); `max_point_back` (`crates/ferrum-state/tests/replay/rangeset/values.rs`) finds v1 in the chunk (6 bytes, 4 units) and writes 4. The crate computes cm6's value.
- **Open because.** Rule 11's chunk scope, and the lineage scope 1eef705 added (Q180), reach further only when no point of that byte length is found in the chunk; no decision names S57.
- **Bears on it.** A false mismatch; nothing in the crate is wrong. Deduction of the verifier: the same chunk-first pick could pass a wrong value when another range happens to have cm6's unit length.
- **Blocks.** The closing of this G5 line (`raw/conformance-rangeset.jsonl`, round T2).
- **Raised by.** The verifier of run T2, 2026-12-05, queued by the orchestrator.
