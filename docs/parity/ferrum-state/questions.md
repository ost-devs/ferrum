# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q169.

## Q168. `cm6 deviation:` lines that cite D17 or an item id fail gate g6
- **Found.** At 6b66f80 `python3 tools/conf_check.py ferrum-state g6` reports "every `cm6 deviation:` names a row of raw/decisions.jsonl: 8 do not": five written by I1a (`src/change.rs:175`, `:409`, `:481`, `:561`, `:583`), two by I1b (`Text::replace`, `Text::append`), each citing D17, and `src/state.rs:580`, which cites `state.cm6.032`, an item id.
- **Open because.** `.claude/rules/rust-crates.md` "Annotations" requires the `<row>` of a `cm6 deviation:` line to be an id of `raw/decisions.jsonl`; the cards of I1a and I1b asked for a line "naming the row or decision". D17's panics have no row there; `design.md` §5 records them as Ferrum's own panics (D13, D17).
- **Bears on it.** Where cm6 has no throw, D17's panics are observable (cm6 fails later or gives a wrapped value; Q159 measured `Invalid array length` for the text case). I1c will write more such lines (Q158's panic in `RangeSetBuilder::add`, `RangeSet::of`, `RangeSet::update`), and I2 may write more. g6 fails until the lines and the check agree.
- **Blocks.** Gate g6 of step 5 (f); the form of the deviation lines I1c and I2 write.
- **Raised by.** orchestrator, from the implementer's report of I1b, 2026-12-03.
