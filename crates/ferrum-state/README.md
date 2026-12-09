# ferrum-state

The editor state of Ferrum: a port of `@codemirror/state` 6.7.6 to Rust. It holds what an editor knows apart from its view: the document (`Text`, a tree of lines), the selection (`EditorSelection`, `SelectionRange`), changes and how positions map through them (`ChangeSet`, `ChangeDesc`, `MapMode`), transactions with their effects and annotations (`Transaction`, `StateEffect`, `Annotation`), the extension system that configures a state (`Facet`, `StateField`, `Compartment`, `Prec`), range sets for decorations and markers (`RangeSet`, `RangeSetBuilder`), and the helpers for characters and columns (`find_cluster_break`, `count_column`, `find_column`, `CharCategory`).

## Status

**Conformance: CONFORMANT** to cm6, accepted on 2026-12-09 (`docs/parity/ferrum-state/conformance.md`). Every gate of `docs/workflow/conformance.md` passes: 261 cm6 items with their Rust counterpart, 968 behaviors each named by a check that runs, 172 of 172 cm6 test cases ported, 5,120 recorded cm6 fixtures replayed with no mismatch, 25,830 fresh cases of the differential oracle with no mismatch, growth against cm6 measured on 237 items. Of the 220 items sampled and read, 166 behave as cm6 and 54 differ only where a recorded decision allows it (`docs/parity/ferrum-state/raw/decisions.jsonl`), each marked `/// cm6 deviation:` in the code. Three cm6 items are not ported, none with a runtime effect (`conformance.md` "Items not ported"). No improvement over cm6 is made yet: they come next, in the crate's improvement delta (`docs/parity/ferrum-state/plan.md`).

## How it differs from cm6

- **Positions** are UTF-8 byte offsets in which every line break counts one, where cm6 counts UTF-16 units (D1, `.claude/rules/decisions.md`).
- **Errors**: where cm6 throws on a precondition, the call panics with cm6's message, stated under `# Panics`; the JSON readers (`from_json`) return `Result` (D13).
- **Values**: every public value is immutable, cheap to clone and `Send + Sync` (D6); where a result of cm6 depends on the JavaScript identity of something that is a value in Rust, the difference is a recorded deviation (D11 (b)).
- **Names** follow Rust conventions where they meet one (`len`, `is_empty`, `Display`, `PartialEq`, `try_` siblings): `.claude/rules/rust-naming-decisions.md`.

## Where to read more

- Each public item, with its cm6 counterpart: `src/README.md`.
- The design (types, contracts, error variants): `docs/parity/ferrum-state/design.md`.
- The specification and the evidence: `docs/parity/ferrum-state/`.
