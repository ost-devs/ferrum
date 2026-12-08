# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q189.

## Q188. Four behaviors are named by no check that runs after (g′) item 1's covers lines
- **Found.** `python3 tools/impl_check.py ferrum-state handoff --since text=c0ba180,change=ea896a1,rangeset=126dad7,state=efdebd2` at d45b86c (plan step 5 (g′) item 3; output `.scratch/conformance/ferrum-state/gprime/handoff.txt:292-296`, to be committed as `conformance/gprime/handoff.txt`): "every behavior is named by a check that runs: 4 are not": `state.SelectionRange^fromJSON.B3` (`none` 2), `state.EditorSelection.map.B6` (`none` 6), `state.EditorSelection^fromJSON.B3` (`none` 5), `state.Transaction.state.B10` (`none` 2). At (f) (`conformance/f/handoff.txt:305`) the check passed: each was named by a `// covers:` line that W9a and W9b removed as `docs/parity/ferrum-state/cards/test-writer.md:904`, `:910` and `:943` list (plan step 5 (g′) item 1, "A `WEAKER` test whose evidence names a check that asserts whole what the test leaves out").
- **Open because.** The drops follow the lines' evidence, and the gate reads otherwise; neither the plan nor M50 says which of the two holds when they disagree.
  - `state.Transaction.state.B10`: the evidence of `raw/conformance-state.jsonl:448` names F8400 and F8401 "compared against the patched cm6 (`conformance/f/against.txt:2`, equal 2)". The plain replay leaves both out (`fixtures/no-counterpart.jsonl`, reasons `state.cm6.040.d1` in chunk `facet`, `state.cm6.100.d2` in chunk `state`), and `handoff` counts the plain replay and `// covers:` lines, not `tools/oracle_patch.py … against`.
  - The other three: every fixture of each is left out by `state.cm6.160.d1` (F0475, F0476, F0613 to F0615, F5500 to F5505, F5508, F5509; `fixtures/no-counterpart.jsonl`). The evidence of `raw/conformance-change.jsonl:287` names `readers_return_err_for_numbers_outside_the_domain` and F0475 ("equal") as asserting `SelectionRange^fromJSON.B3`'s class; the replay leaves F0475 out (chunk `change`, `state.cm6.160.d1`, a NaN anchor), and the card dropped the id from that test too (`:904`). The evidence of `:4` says "No behavior lacks a check".
- **Bears on it.** The two tests still assert what their lines' evidence says they assert (a negative anchor and a fractional head as `Err`; `tr.state()` panicking with the row's message); what changed is only which ids their `// covers:` lines name. `handoff` fails until each behavior is named by a check it counts; (i) reads the gates. Not verified: whether any other test asserts the class of each of the three `fromJSON`/`map` behaviors whole without naming it.
- **Blocks.** A passing `handoff` in (g′) item 3; item 4's T run reads these tests' lines.
- **Raised by.** Orchestrator, 2026-12-08.

