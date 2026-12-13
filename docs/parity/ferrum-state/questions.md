# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q216.

## Q215. Line 28 of the crate's plan, step 3 item 1 of the improvement delta, is above the size `check_refs` allows a plan line
- **Found.** After 160379e (Q213), `python3 tools/check_refs.py docs .claude tools` reports `PLAN docs/parity/ferrum-state/plan.md:28 a line of 6069 bytes, above 6000`; every commit's check now fails on it.
- **Open because.** The plan's text is the consultant's to write (`docs/workflow/README.md` §3); the check's message says a decision rewrites the text it changes and its reasons go to its record.
- **Bears on it.** Item 1 holds the rules of a reference, the Q205, Q209, Q210 and Q213 sentences and the Model's; workers of batch B read it whole from their cards (RB3, TB1).
- **Blocks.** Nothing: the orchestrator commits with this one finding until the consultant's next call.
- **Raised by.** The orchestrator, 2026-12-13.

