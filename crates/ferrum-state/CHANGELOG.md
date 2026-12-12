# ferrum-state: changelog

One entry per version, newest first (`docs/workflow/conformance.md` §4).

## 0.1.0 · 2026-12-12

Conforming to `@codemirror/state` 6.7.6: verdict `docs/parity/ferrum-state/conformance.md` at f918b73, accepted on 2026-12-09 (`docs/decisions/ferrum-state.md`, "Step 5 (i), second call: Q194, and the verdict accepted"). No improvement over cm6 is adopted yet: the crate's improvement delta follows (`docs/parity/ferrum-state/plan.md`).

- **For the person editing:** the document, the selection, changes and how positions map through them, transactions, the extension system, range sets, and the helpers for characters and columns behave as in cm6 6.7.6, on the 5,120 recorded fixtures and the 25,830 fresh cases of the differential oracle, with no mismatch.
- **For the code that calls the crate:** the first version. It differs from cm6's API where a recorded decision says so: positions are UTF-8 byte offsets (D1), a thrown precondition is a panic stated under `# Panics` and the JSON readers return `Result` (D13), values are immutable and `Send + Sync` (D6), names follow `.claude/rules/rust-naming-decisions.md` (`README.md` "How it differs from cm6").
- **Not ported:** three items with no runtime counterpart, `Facet.tag` (`state.cm6.043`), `FacetReader.tag` (`state.cm6.045`) and `fromCodePoint` (`state.cm6.214`) (`conformance.md` "Items not ported").
