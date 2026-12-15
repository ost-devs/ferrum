# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q234.

## Q233. `EditorState::facet`'s `cm6 deviation:` line for `state.imp.012` names a read of `TAB_SIZE` only
- **Found.** Implementer `delta/ID` (plan step 4a, commit de659b8) rewrote `EditorState::facet`'s `# Panics` text: `Invalid tab size 0` also fires on a state a transaction builds, for a read of a facet whose computed input lists `TAB_SIZE` (or a facet with such an input, at any depth), when the build computes that input's dependencies. The `cm6 deviation:` line under `cm6: EditorState.facet` (`crates/ferrum-state/src/state.rs`, `state.imp.012`) still names only a read of `TAB_SIZE`. The implementer ran `tabdep.ts` (in its scratchpad, not kept) with `python3 tools/oracle_patch.py ferrum-state run state.imp.012`, with and without `--plain`: on a facet with deps `[tabSize]` and a document change giving a tab size of 0, patched cm6's read throws `RangeError "Invalid tab size 0"` and plain cm6's gives `{"ok":[1]}`; on deps `[doc, tabSize]` both give `{"ok":[1]}` for the read, and patched cm6's `tr.state` throws. Ferrum equals the patched cm6 on both.
- **Open because.** The card gave the implementer `# Panics` texts only; a deviation line is read by G6 (`conf_check g6`) and checked against the oracle (`docs/workflow/conformance.md`), and no decision says which step of 4a writes it.
- **Bears on it.** A deviation line tells the reader of the code where Ferrum differs from plain cm6 on purpose; a difference it leaves out is one a reader meets with no record that it was intended. The difference is the adopted row's own (the patched cm6 shows it), not a new one. G6 at step 4a's end reads the line as it is.
- **Blocks.** Nothing now; the restated `conformance.md` lists `state.imp.012`'s changes.
- **Raised by.** The orchestrator, from implementer `delta/ID`'s report, 2026-12-16.
