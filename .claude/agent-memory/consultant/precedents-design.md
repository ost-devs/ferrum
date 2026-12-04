---
name: precedents-design
description: Precedents on cm6 items and crate design: the reference, dispositions, reproducing cm6 results, panics and errors, improvements, deviations and their citation, sentinels, leaks, where a decision lives
metadata:
  type: feedback
---

# Precedents: cm6 items, design, deviations

One line per class of question: the answer, the reason that generalizes, the entry in `docs/decisions/`.

- Which cm6 is the reference: published releases, not `main`; reason: parity serves what users run. `docs/decisions/foundation.md` Q4
- Deferring cm6 items in bulk (D10-like): no; leave items out only by their own disposition, listed in every verdict (intent: no silent skips). `docs/decisions/foundation.md` D10
- Where a decision lives: by who acts on it, never gathered for its own sake (one place per decision is not one place for all). Item -> row; crate design -> design.md, its stage procedure -> plan.md; names -> naming file; several crates -> decisions.md, scoped to their paths. An observable deviation needs a citeable id. `docs/decisions/foundation.md`, 2026-11-09 Q2 and "names keep their own file"
- Binding text with no decision record (inherited rules, registry rows): re-derive from facts before relying on it; a category rule must be checked against every member it covers. `docs/decisions/foundation.md`, "the naming entries N1-N5"
- DROP vs CORE for TS/JS-shaped items: DROP only what has no runtime meaning or only builds a JS artifact (phantom `tag`, conformance getters, `fromCodePoint`); keep type-level guarantees (FacetReader), language protocols (`Symbol.iterator`) and anything taking a position (D1 reaches it). A protocol member (`StateField.extension`) is CORE even if Rust's form is static; DROP must not presuppose the S5 design, and "nobody reads it" needs a search covering untyped reads. `docs/decisions/ferrum-state.md`, S1 dispositions and Q53
- cm6 result that looks like a bug: reproduce it, unless cm6 hangs, the result needs object identity or mutation after hand-over, or it is NaN arithmetic; nobody's "this looks unintended" is evidence, and the oracle pays for every exception. `docs/decisions/foundation.md` D11
- Panic or `Result`: ask who can check the condition first and what the callers above return; prefer the choice that can be extended later without breaking (panic now, fallible variants later). D13
- Many questions of one crate are a few questions asked many times: find the classes first, decide each once as a rule, then write only the per-item consequence. Same entry
- Design before the foundational drafts are confirmed: write it whole, mark the sections that rest on a draft as not in force, never copy a draft's answer into a rule.
- cm6 result that looks worse than it could be: keeping it is the floor, never the end of the question. Open a row in the crate's `raw/improvements.jsonl` (adopted, scheduled, candidate with a date, declined for a reason that is not fidelity). Never write "no goal asks for it". `docs/decisions/foundation.md`, "cm6 is the floor"
- When to make an improvement: in the design only if making it later breaks the API or stored data (D1, D6); otherwise as a delta right after the crate's conformance verdict, one at a time, before the crate above is specified. Reason: the delta on a proven floor shows exactly what changed. Same entry
- A decision the maintainer delegates with "either answer is approved": still derive it, and say what is unknown; "better" in a draft followed by "but parity" is the pattern they corrected.
- A rule's reach is its reason's, not its predicate's: D1 guards a byte inside a character, so a position past the end follows cm6's code for the call though `is_char_boundary` is false there. A stricter Ferrum check outside the reason is an improvement row, not the rule. `docs/decisions/foundation.md` "D1: a position beyond the document"
- A step outside Ferrum that the API's own type puts on the caller's path (the parse into `serde_json::Value`) is Ferrum's behavior: measure it against cm6 on generated inputs and fix it at the dependency (a feature, cost measured), never a doc note. `docs/decisions/ferrum-state.md` "Q157 to Q161" (Q160)
- A guard no test can reach within memory: keep it, list the site with the measured reason, no forged `__test` seam (it tests a state no caller builds). Before asserting "only X reaches it", run the cheapest program. Same entry (Q159)
- cm6 that hangs or throws an engine error above its sentinel (1e9): run it, both outcomes may coexist (W2c saw only the hang); the deviation is "ended cursor compares greater", reference a one-line patch checked to change 0 fixtures. A record of mine contradicted by a worker's run: correct it in place with a dated pointer, not only in a new entry. `docs/decisions/ferrum-state.md` "Q163 and Q164"
- A decided deviation with a patch: `against` (G4) is its fixtures' check of record; before calling a `part` blind to a value, swap the value in a copy and replay. `docs/decisions/ferrum-state.md` Q162
- A deviation line's citation: a row, except a cross-crate decision that states the difference and its condition at every call and that no generated input meets (D17 only, a set in g6); the tool must still tie the line to its item, or the verdict hides it. `docs/decisions/ferrum-state.md` "Q168 to Q170"
- cm6 engine error from a held value meeting its internal sentinel (no caller can test it): not D13's panic; deviation-c with the result cm6 gives for the neighbouring value, shown by a patched run; never a model that also changes the values cm6 handles. Same entry (Q170)
- A leak where cm6's collector frees (an `Arc` cycle a mechanism makes): a defect below the floor, fixed with a test, never documented; before accepting "reached only when …", grep cm6's own extensions for the trigger (history reads `tr.state` in `update`). `docs/decisions/ferrum-state.md` Q171
- A doc link (`where X panics`) hands over X's conditions on the args passed: right only where the caller knows them; a tool's mark by message through links hides paths, so record which text states it and re-read when that text changes. A rule against repeating a fact fires only where the tool could carry it (fn on every path). `docs/decisions/ferrum-state.md` "Q172 and Q173"; `method.md` "I3b's merge"
