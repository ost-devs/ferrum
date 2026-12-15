# tools/gates.py ferrum-state delta/restated src-readme, at 424348b, exit 0
## cargo rustdoc -p ferrum-state -- -Z unstable-options --output-format json
 Documenting ferrum-state v0.1.0 (crates/ferrum-state)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.58s
## python3 tools/ferrum_pub.py target/doc/ferrum_state.json crates/ferrum-state > .scratch/conformance/ferrum-state/gates/delta/restated/pub.jsonl
{"type": "ferrum_state::change::MapMode", "impls": ["derive Clone", "derive Copy", "derive Debug", "derive Eq", "derive Hash", "derive PartialEq", "derive StructuralPartialEq"]}
{"type": "ferrum_state::change::ChangeDesc", "impls": ["derive Clone", "impl Debug"]}
{"type": "ferrum_state::change::TouchesRange", "impls": ["derive Clone", "derive Copy", "derive Debug", "derive Eq", "derive PartialEq", "derive StructuralPartialEq"]}
{"type": "ferrum_state::change::ChangeSpec", "impls": ["derive Clone", "derive Debug", "impl Default"]}
{"type": "ferrum_state::change::ChangeSet", "impls": ["derive Clone", "impl Debug", "impl Deref"]}
{"type": "ferrum_state::charcategory::CharCategory", "impls": ["derive Clone", "derive Copy", "derive Debug", "derive Eq", "derive Hash", "derive PartialEq", "derive StructuralPartialEq"]}
{"type": "ferrum_state::error::Error", "impls": ["derive Clone", "derive Debug", "derive Eq", "derive PartialEq", "derive StructuralPartialEq", "impl Display", "impl Error"]}
{"type": "ferrum_state::extension::ChangeFilterOutput", "impls": ["derive Clone", "derive Debug", "derive PartialEq", "derive StructuralPartialEq"]}
{"type": "ferrum_state::extension::TransactionExtenderOutput", "impls": ["derive Clone", "derive Default"]}
{"type": "ferrum_state::facet::ByAddress", "impls": ["impl Clone", "impl Deref", "impl PartialEq"]}
{"type": "ferrum_state::facet::Facet", "impls": ["impl Clone", "impl Deref", "impl Eq", "impl From<Facet>", "impl PartialEq"]}
{"type": "ferrum_state::facet::FacetReader", "impls": ["impl Clone", "impl From<FacetReader>", "impl PartialEq"]}
{"type": "ferrum_state::facet::FacetConfig", "impls": ["impl Default"]}
{"type": "ferrum_state::facet::Slot", "impls": ["derive Clone", "impl From<Facet>", "impl From<FacetReader>", "impl From<StateField>"]}
{"type": "ferrum_state::facet::StateField", "impls": ["impl Clone", "impl From<StateField>", "impl PartialEq"]}
{"type": "ferrum_state::facet::Extension", "impls": ["derive Clone", "impl Default", "impl From<StateField>", "impl From<Vec>"]}
{"type": "ferrum_state::facet::Compartment", "impls": ["impl Clone", "impl Default", "impl Eq", "impl PartialEq"]}
{"type": "ferrum_state::rangeset::Range", "impls": ["derive Clone", "derive Debug"]}
{"type": "ferrum_state::rangeset::RangeSetUpdate", "impls": ["impl Default"]}
{"type": "ferrum_state::rangeset::RangeSet", "impls": ["impl Clone"]}
{"type": "ferrum_state::rangeset::RangeSetBuilder", "impls": ["impl Default", "impl Drop"]}
{"type": "ferrum_state::selection::SelectionRange", "impls": ["derive Clone", "derive Copy", "derive Debug", "impl PartialEq"]}
{"type": "ferrum_state::selection::EditorSelection", "impls": ["derive Clone", "derive Debug", "impl From<EditorSelection>", "impl PartialEq"]}
{"type": "ferrum_state::selection::SelectionSpec", "impls": ["derive Clone", "derive Debug", "impl From<EditorSelection>"]}
{"type": "ferrum_state::state::EditorStateConfig", "impls": ["derive Clone", "impl Default"]}
{"type": "ferrum_state::state::RangeChange", "impls": ["derive Clone"]}
{"type": "ferrum_state::state::ChangeByRange", "impls": ["derive Clone", "impl From<ChangeByRange>"]}
{"type": "ferrum_state::state::EditorState", "impls": ["derive Clone"]}
{"type": "ferrum_state::text::Text", "impls": ["derive Clone", "impl Debug", "impl Display", "impl Eq", "impl From<Text>", "impl IntoIterator", "impl PartialEq"]}
{"type": "ferrum_state::text::Line", "impls": ["derive Clone", "derive Debug"]}
{"type": "ferrum_state::text::IterDirection", "impls": ["derive Clone", "derive Copy", "derive Debug", "derive Eq", "derive PartialEq", "derive StructuralPartialEq"]}
{"type": "ferrum_state::text::TextIterator", "impls": ["impl IntoIterator"]}
{"type": "ferrum_state::text::TextIntoIter", "impls": ["impl Iterator"]}
{"type": "ferrum_state::text::TextSpec", "impls": ["derive Clone", "derive Debug", "impl From<String>", "impl From<Text>", "impl FromFrom"]}
{"type": "ferrum_state::transaction::Annotation", "impls": ["impl Clone"]}
{"type": "ferrum_state::transaction::AnnotationType", "impls": ["impl Clone", "impl PartialEq"]}
{"type": "ferrum_state::transaction::StateEffectSpec", "impls": ["impl Default"]}
{"type": "ferrum_state::transaction::StateEffectType", "impls": ["impl Clone", "impl PartialEq"]}
{"type": "ferrum_state::transaction::StateEffect", "impls": ["impl Clone"]}
{"type": "ferrum_state::transaction::TransactionSpec", "impls": ["derive Clone", "impl Default", "impl From<ChangeByRange>", "impl From<Transaction>"]}
{"type": "ferrum_state::transaction::Transaction", "impls": ["derive Clone", "impl From<Transaction>"]}
## python3 tools/src_readme.py ferrum-state .scratch/conformance/ferrum-state/gates/delta/restated/pub.jsonl --check
rows 260 no doc found 0 empty 0
crates/ferrum-state/src/README.md: equal to what the doc comments give
