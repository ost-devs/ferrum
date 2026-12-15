# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q233.

## Q231. A panic line whose panic an adopted row removed has no site left to name
- **Found.** `docs/parity/ferrum-state/raw/conformance-change.jsonl:271` was the `PRECONDITION` line of `src/change.rs:942`, `inserted_text`'s panic `The change set holds no text for one of its insertions` (design.md §5, Q152). `state.imp.019` (code commit 0d62eec) removed the function and its `# Panics` texts; its row says "its site then UNREACHABLE". `conf_check round` gave the line to run `delta/P2` as a `panic:moved` row; the card (`cards/verifier.md`, `panic:moved`) says a row that matches none of the run's sites goes in the report, and `round-check delta/P2` asks for a line at that `ref`. The verifier wrote one, verdict `UNREACHABLE`, with the id `src/change.rs:552`, judging the four places that now index an insertion's text directly (`ChangeSet::to_json` :552, `ChangeSetJson::serialize` :709, `iter_changes` :1033, `SectionIter::text_bit` :1274), with a 20,000-case probe (`.scratch/delta/step4/P2/probe`, `-- F`) and 0 panics.
- **Open because.** Q227 settles a removed test (`REMOVED`, the line stays at its number); no decision says what a panic line becomes when its panic is removed, nor whether its id names the removed site or a site that holds what the panic guarded. The four indexing sites are no `# Panics` site and are in no `site` row of the round.
- **Bears on it.** The line is the only record of what became of the panic: its message is in `design.md` §5's history, not in the code. With the id `:552`, a reader of `conformance-change.jsonl` finds an `UNREACHABLE` panic at a line of `to_json` with no panic message there; with the old id, the line names code that no longer exists. Run `delta/P4`'s one `panic:moved` row (`src/state.rs:519`) matched a site of its rows (`src/state.rs:495`, the same message and function), so this case is the only one of the round.
- **Blocks.** Nothing now: the line is merged as written; the restated `conformance.md` counts it.
- **Raised by.** The orchestrator, from verifier `delta/P2`'s report, 2026-12-15.
