# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q196.

## Q195. An adopted improvement row whose file is missing under `improved/` improves no fixture, and nothing reports it
- **Found.** The replayer of 9ab0190 (`crates/ferrum-state/tests/replay/driver.rs:194`, `Improved::load`) reads `improved/<row id>.jsonl` for each row `raw/improvements.jsonl` marks `adopted`; when that file is absent, the row improves no fixture and the run does not fail. `tools/oracle_patch.py` `improve` writes the file for its row even when no fixture changes (empty), and `tools/oracle_fresh.py` writes `<dir>/improved/<row>.jsonl` for every adopted row (empty when no new case changes); a missing file therefore comes only from a file deleted or never committed.
- **Open because.** The replayer contract (`tools/impl_check.py` docstring, "Improved fixtures") lists three failures (a line naming a missing fixture, two adopted rows naming one fixture, a file naming no row) and says that an absent `improved/` directory under `FERRUM_REPLAY_FIXTURES` means no fixture is improved; it says nothing of an adopted row with no file, nor does `docs/parity/ferrum-state/plan.md` "Improvement delta" step 0 item 2.
- **Bears on it.** Before the code of the row changes, its fixtures are compared with cm6's recorded output and pass, so the missing file is not seen; after the code changes they are mismatches, so it shows then. Under `FERRUM_REPLAY_FIXTURES` with no `<dir>/improvements.jsonl`, the committed adopted rows apply with `<dir>/improved/`, and an absent directory means none improved: a failure on a missing file there would contradict the contract as written. Step 3 item 4's gate (the row's count in `impl_check handoff` equal to its improved file) reads the file, and a missing one gives no count to compare (deduction: not tried, `handoff` does not count per row yet).
- **Blocks.** Nothing now; the gate of step 3 item 4.
- **Raised by.** test-writer (run W12), 2026-12-12; queued by the orchestrator.
