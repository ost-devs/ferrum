# ferrum-state: changelog

One entry per version, newest first (`docs/workflow/conformance.md` §4).

## 0.2.0 · 2026-12-15

Conforming to `@codemirror/state` 6.7.6, with ten adopted improvements: verdict `docs/parity/ferrum-state/conformance.md` at 99e3e90, accepted on 2026-12-15 (`docs/decisions/ferrum-state.md`, "The restated verdict accepted, with Q233 and the label `IMPROVED`"). Every gate passes again on the delta's code. Of 220 sampled items, 159 behave as cm6, 44 differ only where a recorded decision allows it, 10 only where an adopted improvement says, and 7 both.

- **For the person editing:**
  - The cursor, deletion, columns and word lookup never stop inside what reads as one character: grapheme clusters follow UAX #29 (`state.imp.001`).
  - Selecting by word treats an astral character listed in `wordChars` as a word character (`state.imp.002`).
  - The view is told of every place where the split of decorations changed after an edit, and of no other (`state.imp.013`).
- **For the code that calls the crate:**
  - An extender adds its effects and annotations once per transaction, even when a filter returns specs (`state.imp.003`).
  - A sequential spec's own effects are mapped through their own document (`state.imp.015`).
  - A partial text cursor reads only its range (`state.imp.016`).
  - `ChangeDesc::as_json` serializes a change description in one pass (`state.imp.018`).
  - Three mistakes now fail at the call that makes them, with a message that names them:
    - a tab size of 0, where it is configured (`state.imp.012`);
    - `invert` given a document of another length (`state.imp.019`);
    - `from_json` given a field without `from_json` (`state.imp.021`).
  - Each difference is marked `/// cm6 deviation:` in the code, with the adopted row it follows. The tests that held cm6's old behavior there were changed or removed by name (`conformance.md` "Adopted improvements").
- **Not adopted** (`raw/improvements.jsonl`):
  - Scheduled for the specification of `ferrum-view`: `state.imp.004`, `.005`, `.006`, `.020`.
  - Candidates, each with its point of evaluation:
    - `ferrum-view`: `state.imp.009`, `.010`;
    - `ferrum-commands`: `.011`, `.025`;
    - past Unicode 17.0: `.024`.
  - Declined: `state.imp.007`, `.008`, `.014`, `.017`, `.022`, `.023`.
- **Not ported:** unchanged, the three items of 0.1.0.

## 0.1.0 · 2026-12-12

Conforming to `@codemirror/state` 6.7.6: verdict `docs/parity/ferrum-state/conformance.md` at f918b73, accepted on 2026-12-09 (`docs/decisions/ferrum-state.md`, "Step 5 (i), second call: Q194, and the verdict accepted"). No improvement over cm6 is adopted yet: the crate's improvement delta follows (`docs/parity/ferrum-state/plan.md`).

- **For the person editing:** the document, the selection, changes and how positions map through them, transactions, the extension system, range sets, and the helpers for characters and columns behave as in cm6 6.7.6, on the 5,120 recorded fixtures and the 25,830 fresh cases of the differential oracle, with no mismatch.
- **For the code that calls the crate:** the first version. It differs from cm6's API where a recorded decision says so: positions are UTF-8 byte offsets (D1), a thrown precondition is a panic stated under `# Panics` and the JSON readers return `Result` (D13), values are immutable and `Send + Sync` (D6), names follow `.claude/rules/rust-naming-decisions.md` (`README.md` "How it differs from cm6").
- **Not ported:** three items with no runtime counterpart, `Facet.tag` (`state.cm6.043`), `FacetReader.tag` (`state.cm6.045`) and `fromCodePoint` (`state.cm6.214`) (`conformance.md` "Items not ported").
