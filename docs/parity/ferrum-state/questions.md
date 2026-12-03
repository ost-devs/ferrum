# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q171.

## Q168. `cm6 deviation:` lines that cite D17 or an item id fail gate g6
- **Found.** At 6b66f80 `python3 tools/conf_check.py ferrum-state g6` reports "every `cm6 deviation:` names a row of raw/decisions.jsonl: 8 do not": five written by I1a (`src/change.rs:175`, `:409`, `:481`, `:561`, `:583`), two by I1b (`Text::replace`, `Text::append`), each citing D17, and `src/state.rs:580`, which cites `state.cm6.032`, an item id.
- **Open because.** `.claude/rules/rust-crates.md` "Annotations" requires the `<row>` of a `cm6 deviation:` line to be an id of `raw/decisions.jsonl`; the cards of I1a and I1b asked for a line "naming the row or decision". D17's panics have no row there; `design.md` §5 records them as Ferrum's own panics (D13, D17).
- **Bears on it.** Where cm6 has no throw, D17's panics are observable (cm6 fails later or gives a wrapped value; Q159 measured `Invalid array length` for the text case). I1c will write more such lines (Q158's panic in `RangeSetBuilder::add`, `RangeSet::of`, `RangeSet::update`), and I2 may write more. g6 fails until the lines and the check agree.
- **Blocks.** Gate g6 of step 5 (f); the form of the deviation lines I1c and I2 write.
- **Raised by.** orchestrator, from the implementer's report of I1b, 2026-12-03.

## Q169. `RangeSet::size` raises the `__test` instrument's `NO TOUCH`, which its `# Panics` cannot quote
- **Found.** At fbf8c55 `python3 tools/conf_check.py ferrum-state panics` lists `src/rangeset.rs:608 size: 'NO TOUCH'`, raised at `src/rangeset.rs:313` (`Marks::access`, the poison of the `__test` feature) through `Chunk::value_len`; the run that raises it comes from `crates/ferrum-state/tests/replay/rangeset/sets.rs:502` and `tests/replay/rangeset.rs:88`. cm6's `get size` reads `chunk.value.length` (`mirrors/cm6/state/src/rangeset.ts:255`), so the poisoned getter throws there too.
- **Open because.** `tools/conf_check.py:2120-2125` builds the known messages from `design.md` §5's table and `src/error.rs`, and `NO TOUCH` is in neither; `message_templates` (`:1926`) would read a quoted `NO TOUCH` as a message, failing "every message a `# Panics` quotes is one the crate raises"; `crate_fns` (`:670`) leaves `__test` out. I1c's card required no `src/rangeset.rs` function listed, which cannot pass.
- **Bears on it.** The panic exists only under the cargo feature `__test` (D15); no application build has it. It is the only `rangeset` entry left of the check.
- **Blocks.** The `panics` check's pass at step 5 (f) and (g).
- **Raised by.** orchestrator, from the implementer's report of I1c, 2026-12-03.

## Q170. cm6 throws a `TypeError` for an active range that ends at exactly 1e9, a position Q158 admits
- **Found.** With an active range ending at exactly 1e9, cm6's `findMinIndex` reads `value[-1].endSide` (`mirrors/cm6/state/src/rangeset.ts:917-918`), and `HeapCursor.forward` reads `this.value!.endSide` when `this.to` equals `pos` with a null value (`:707`). The implementer ran both on cm6 6.7.6: `RangeSet.spans([RangeSet.of([a.range(0, 1e9)])], 0, 2e9 - 1, …)` throws `TypeError: Cannot read properties of undefined (reading 'endSide')`; `spans` over two sets, a point `[5, 1e9]` and a range `[1, 2]`, to 999999999 throws `TypeError: Cannot read properties of null (reading 'endSide')`. Ferrum at fbf8c55 returns `0 ["span 0 1999999999 1"]` and `1 [span 0 1, span 1 2, span 2 5, point 5 999999999]`; `HeapCursor::forward` and `find_min_index` read the missing side as 0, with comments saying so.
- **Open because.** D13 has Ferrum panic with a message of its own where cm6 throws an engine `TypeError` on input Ferrum's types express; `design.md` §5 lists no such message, and no row of `raw/decisions.jsonl` covers these sites. D11 (c) names reading past the end and reading `null`. Before Q158, `state.cm6.187.d1`'s domain kept positions below 1e9, so the sites were not reached.
- **Bears on it.** Any `spans`, `compare` or `eq` over a set with a range ending at exactly 1e9 (one layer for `:917`, two for `:707`). No fixture or test covers it; the replay is unaffected. The implementer did not check other positions; from the code, only an end equal to 1e9 reaches them (`a || b` reads `b` only when `a` is 0) — a deduction.
- **Blocks.** The conformance verdict on these sites ((g)); nothing of I2.
- **Raised by.** orchestrator, from the implementer's report of I1c, 2026-12-03.
