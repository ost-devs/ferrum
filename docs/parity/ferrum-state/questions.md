# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q188.

## Q186. Rule 11 of the replayer converts a chunk's maxPoint from a range of the same byte length that is not the point cm6 counted
- **Found.** Run T2 of plan step 5 (g): `g5:rangeset:S57.F5063` (`docs/parity/ferrum-state/conformance/g5/rangeset-S57.F5063.json`) still gives 1 mismatch on the round's replayer: `mapped.dump[4].chunks[0].maxPoint` is 4 where cm6 records 6. cm6's 6 comes from the spilled point v3 (`mirrors/cm6/state/src/rangeset.ts:153`); `max_point_back` (`crates/ferrum-state/tests/replay/rangeset/values.rs`) finds v1 in the chunk (6 bytes, 4 units) and writes 4. The crate computes cm6's value.
- **Open because.** Rule 11's chunk scope, and the lineage scope 1eef705 added (Q180), reach further only when no point of that byte length is found in the chunk; no decision names S57.
- **Bears on it.** A false mismatch; nothing in the crate is wrong. Deduction of the verifier: the same chunk-first pick could pass a wrong value when another range happens to have cm6's unit length.
- **Blocks.** The closing of this G5 line (`raw/conformance-rangeset.jsonl`, round T2).
- **Raised by.** The verifier of run T2, 2026-12-05, queued by the orchestrator.

## Q187. `ChangeSet::of` panics with D17's change-length message for a part it builds alone, when the set it returns is within the bound
- **Found.** Run P2 of plan step 5 (g), the `panic` line of site `src/change.rs:908` (`raw/conformance-change.jsonl`, round P2): `ChangeSet::of([insert "abc" at 5, delete 0..10], isize::MAX - 2)` panics with "A change cannot be longer than isize::MAX", while the same changes given as one part give a set of new length `isize::MAX - 9`. `of`'s `# Panics` says it fires "when the new length of the result would be above it". Probe: `.scratch/conformance/ferrum-state/round/P2/probe`, case E (`cargo run -- E`). cm6 returns a set here (the verifier's reading; cm6 not run on this case).
- **Open because.** D17 (`.claude/rules/decisions.md`) bounds "a call that would make a … change description … longer"; no decision or row says whether that covers a part `of` builds internally on the document when the result it returns is within the bound. Until it does, either the code or the text of `of` disagrees with D17.
- **Bears on it.** `of` composes each part built alone on the document (`src/change.rs`, the loop around `:908`), so a part's new length is counted before a later part's deletion shortens it. Callers: `EditorState::changes`, `EditorState::update` through `merge_transaction`, and every caller of `of` with several parts near `isize::MAX`. The same site is reached through `EditorState::update` when two specs of length and new length `isize::MAX` merge (case G), a message its `# Panics` does not state (a finding of P2, high, written).
- **Blocks.** Step (g′)'s fix of the site `src/change.rs:908` (the code or `of`'s text).
- **Raised by.** The verifier of run P2, 2026-12-05, queued by the orchestrator.
