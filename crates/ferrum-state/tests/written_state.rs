//! The written tests of unit `state` (`docs/parity/ferrum-state/plan.md` "Ported tests and written tests"): what the
//! fixtures cannot show. The behaviors whose every fixture a row of `raw/decisions.jsonl` lists (`F0136` by
//! `state.cm6.059.d1`, F1413 to F1421 by `state.cm6.160.d1`, F7300 by `state.cm6.032.d3`): what Ferrum does with those
//! inputs; the deviation `state.cm6.036.d1`, which a written test covers; the two implicit throws of the unit that
//! panic with Ferrum's message (`state.cm6.016.d1`, `design.md` section 5); the reader's `Err` with cm6's message
//! (D13); a position not on a `char` boundary (D1); the categorizer kept after its state; the unit's public value
//! types are `Send + Sync` (D6). Conformance step 5 (d) W2b: a transaction from a state whose construction has not
//! finished (`state.cm6.100.d2`), the thread guard of a state under construction (`design.md` section 6), the zero a
//! mapped effect holds (`state.cm6.126.d1`), the JSON round trip that splits lines again (`state.cm6.017.d1`), D1's
//! message through the unit, and a deep `appendConfig` chain on a small stack. The improvements `state.imp.015` (a
//! sequential spec's own effects) and `state.imp.003` (extenders after every filter): the clauses no fixture holds.
//! The improvements `state.imp.002` (`wordChars` matched by character), `state.imp.012` (a tab size of 0 refused where
//! it is configured) and `state.imp.021` (`from_json` refuses at once a field without `from_json`): the clauses no
//! fixture holds. Improvement delta step 4a, run TF: the behaviors the round's surviving mutants and Q228 showed no test
//! held (`SelectionRange::extend` on a tie, `change_by_range` at an earlier insertion, the side of `wordChars`, a
//! transaction's selection inside a character, `__test::same_config`).
//!
//! Positions are bytes (D1); every expected position is computed from the text beside it. A panic is asserted with a
//! message other than the one of `todo!()`, so that no test passes while its function is unwritten.

use std::panic::{AssertUnwindSafe, catch_unwind};
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, Mutex};
use std::time::Duration;

use ferrum_state::__test::{same_config, same_extension};
use ferrum_state::{
    Annotation, AnnotationType, ByAddress, ChangeByRange, ChangeFilter, ChangeFilterOutput, ChangeSet, ChangeSpec,
    CharCategory, Compartment, EditorSelection, EditorState, EditorStateConfig, Error, Extension, Facet, FacetConfig,
    FacetReader, LanguageData, LanguageDataProvider, MapMode, Prec, RangeChange, RangeValue, SelectionSpec, Slot,
    StateCommand, StateCommandTarget, StateEffect, StateEffectSpec, StateEffectType, StateField, StateFieldSpec, Text,
    TextSpec, Transaction, TransactionExtender, TransactionExtenderOutput, TransactionFilter, TransactionFilterOutput,
    TransactionSpec,
};
use serde_json::json;

/// A spec of `update` with the given effects.
fn with_effects(effects: Vec<StateEffect>) -> TransactionSpec {
    TransactionSpec { effects, ..TransactionSpec::default() }
}

// covers: state.Compartment.get.B3, state.Transaction.state.B7, state.cm6.059.d1
// The input of F0136: a transaction whose compartment effect comes after an `appendConfig`. `state.cm6.059.d1`: a
// transaction never changes its start state, so the start state keeps the compartment's content after it (cm6 writes
// the new content into the start state's map, `mirrors/cm6/state/src/state.ts:97-111`), and a later transaction from
// the start state reads that content. The new state is cm6's.
#[test]
fn compartment_content_of_a_start_state_is_kept_after_a_compartment_effect_that_follows_append_config() {
    let s: Facet<String, Vec<String>> = Facet::define(FacetConfig::default());
    let c = Compartment::new();
    let a = s.of("A".to_string());
    let start = EditorState::create(EditorStateConfig { extensions: c.of(a.clone()), ..EditorStateConfig::default() });
    let b = s.of("B".to_string());
    let tr = start.update(&[with_effects(vec![
        StateEffect::APPEND_CONFIG.of(Extension::from(Vec::<Extension>::new())),
        c.reconfigure(b.clone()),
    ])]);
    let next = tr.state();
    assert_eq!(next.facet(&s), &vec!["B".to_string()]);
    assert!(same_extension(&c.get(next).expect("the compartment is in the new state"), &b));

    // the start state is unchanged
    assert!(same_extension(&c.get(&start).expect("the compartment is in the start state"), &a));
    assert_eq!(start.facet(&s), &vec!["A".to_string()]);

    // a later reconfiguring transaction from the start state reads the content the start state had
    let later =
        start.update(&[with_effects(vec![StateEffect::APPEND_CONFIG.of(Extension::from(Vec::<Extension>::new()))])]);
    let later = later.state();
    assert_eq!(later.facet(&s), &vec!["A".to_string()]);
    assert!(same_extension(&c.get(later).expect("the compartment is in the later state"), &a));
}

// ---- step U4b: the rest of the unit's written tests ------------------------------------------------------------------

/// The message of the panic `f` ends in; fails when it does not panic or panics with the message of `todo!()`.
fn panics(f: impl FnOnce()) -> String {
    let payload = catch_unwind(AssertUnwindSafe(f)).expect_err("the call does not panic");
    let message = payload
        .downcast_ref::<String>()
        .cloned()
        .or_else(|| payload.downcast_ref::<&str>().map(|s| s.to_string()))
        .unwrap_or_default();
    assert!(!message.starts_with("not yet implemented"), "the call reached a todo!()");
    message
}

/// The message of `docs/parity/ferrum-state/design.md` section 5, "Panics of Ferrum's own", for a position of a
/// document not on a `char` boundary, in bytes (D1).
fn in_document(pos: usize) -> String {
    format!("Position {pos} is not on a character boundary of the document")
}

/// `EditorState.create({doc, extensions})`.
fn state_of(doc: &str, extensions: Vec<Extension>) -> EditorState {
    EditorState::create(EditorStateConfig {
        doc: doc.into(),
        extensions: extensions.into(),
        ..EditorStateConfig::default()
    })
}

// passes against the skeleton: a helper of this file; it only checks how a closure of the test panics
#[test]
fn helper_panics_tells_a_todo_from_another_panic() {
    assert_eq!(panics(|| panic!("boom")), "boom");
    assert!(catch_unwind(|| panics(|| todo!())).is_err());
    assert!(catch_unwind(|| panics(|| {})).is_err());
    assert_eq!(in_document(3), "Position 3 is not on a character boundary of the document");
}

#[test]
fn helper_state_of_creates_a_state_with_the_document_and_extensions() {
    let st = state_of("ab", vec![EditorState::TAB_SIZE.of(2)]);
    assert_eq!((st.doc().to_string(), st.tab_size()), ("ab".to_string(), 2));
}

// covers: state.EditorState^fromJSON.B10, state.cm6.160.d1
// The inputs of F1413 to F1421: a JSON selection with no range and `main` -1, on the documents "ab" and "😀", with and
// without `allowMultipleSelections`. cm6 accepts it (`mirrors/cm6/state/src/selection.ts:176`) and builds a selection
// with an `undefined` range or none; `state.cm6.160.d1`: Ferrum's reader returns `Err` for the main index -1, which is
// no non-negative integer, with the error of `EditorSelection::from_json` (D13).
#[test]
fn from_json_with_a_selection_of_no_range_and_main_minus_one_is_an_error() {
    for doc in ["ab", "😀"] {
        for multiple in [false, true] {
            let extensions: Extension =
                if multiple { EditorState::ALLOW_MULTIPLE_SELECTIONS.of(true) } else { Extension::default() };
            let config = EditorStateConfig { extensions, ..EditorStateConfig::default() };
            let json = json!({"doc": doc, "selection": {"ranges": [], "main": -1}});
            let r = EditorState::from_json(&json, config, &[]);
            assert_eq!(r.err(), Some(Error::InvalidEditorSelectionJson), "{doc}, multiple {multiple}");
        }
    }
    assert_eq!(Error::InvalidEditorSelectionJson.to_string(), "Invalid JSON representation for EditorSelection");
}

// covers: state.EditorState^changeFilter.B12, state.cm6.032.d3
// The program of F7300, which records a timeout on cm6: a document of 1,006,632,960 positions (`Text.of(["abcdefghijklmn",
// ""])`, 15 positions, appended to itself 26 times), a change filter returning [0, 2], and the update
// `[{from: 0, to: 1}, {from: 5, insert: "x"}]`. `state.cm6.032.d3`: after the last pair Ferrum keeps every remaining
// change with no bound, which is cm6's result with `1e9` at `mirrors/cm6/state/src/change.ts:273` replaced by
// `Infinity`: the deletion inside [0, 2] is filtered out, the insertion at 5 kept. The document is ASCII, so the row's
// values are the same in bytes (D1). It runs on a thread with a time limit, so that a regression fails and does not
// hang.
#[test]
fn a_change_filter_on_a_document_longer_than_1e9_keeps_the_changes_after_its_last_pair() {
    let (send, receive) = std::sync::mpsc::channel();
    std::thread::spawn(move || {
        let mut doc = Text::of(&["abcdefghijklmn", ""]);
        for _ in 0..26 {
            doc = doc.append(&doc);
        }
        assert_eq!(doc.len(), 1_006_632_960);
        let filter: ChangeFilter = ByAddress::new(Arc::new(|_: &Transaction| ChangeFilterOutput::Ranges(vec![(0, 2)])));
        let st = EditorState::create(EditorStateConfig {
            doc: TextSpec::Text(doc),
            extensions: EditorState::CHANGE_FILTER.of(filter),
            ..EditorStateConfig::default()
        });
        let changes = ChangeSpec::List(vec![
            ChangeSpec::Change { from: 0, to: Some(1), insert: None },
            ChangeSpec::Change { from: 5, to: None, insert: Some("x".into()) },
        ]);
        let tr = st.update(&[TransactionSpec { changes, ..TransactionSpec::default() }]);
        let _ = send.send((tr.changes().to_json(), tr.state().doc().len()));
    });
    let (json, length) = receive
        .recv_timeout(Duration::from_secs(300))
        .expect("the update returns within the time limit, and does not panic");
    assert_eq!(json, json!([5, [0, "x"], 1_006_632_955]));
    assert_eq!(length, 1_006_632_961);
}

// covers: state.Facet.B10, state.cm6.036.d1
// The input of facet:F0019 in Ferrum's form: a field's `update` that panics the first time it is called. Its panic
// propagates out of `tr.state()` (D13); `state.cm6.036.d1`: the transaction keeps no state, so a second `tr.state()`
// builds it again from the start state, calling `update` again (cm6 returns the half-built state, `state.ts:58`).
// The case of a field's `update` only (`conformance-facet.jsonl:24`); a panic of a field's `create`, a computed getter
// and a `combine`, out of `EditorState::create` and out of `tr.state()`, is asserted in `written_facet.rs` (the tests
// of `state.Facet.B10`).
#[test]
fn a_second_state_of_a_transaction_whose_first_build_panicked_is_built_again() {
    let calls = Arc::new(AtomicUsize::new(0));
    let seen = calls.clone();
    let field = StateField::define(StateFieldSpec::new(
        |_: &EditorState| 0i64,
        move |v: &i64, _: &Transaction| {
            if seen.fetch_add(1, Ordering::SeqCst) == 0 {
                panic!("update failed");
            }
            v + 1
        },
    ));
    let st = state_of("", vec![field.extension()]);
    let tr = st.update(&[TransactionSpec::default()]);
    assert_eq!(panics(|| drop(tr.state().clone())), "update failed");
    let next = tr.state();
    assert_eq!(*next.field(&field), 1);
    assert_eq!(calls.load(Ordering::SeqCst), 2);
}

/// A field whose spec has neither `to_json` nor `from_json`.
fn plain_field() -> StateField<i64> {
    StateField::define(StateFieldSpec::new(|_: &EditorState| 0i64, |v: &i64, _: &Transaction| *v))
}

// covers: state.EditorState.toJSON.B4, state.cm6.016.d1
// `mirrors/cm6/state/src/state.ts:213`: cm6 throws an engine `TypeError` for a present field whose spec has no
// `toJSON`; Ferrum panics with its own message of `design.md` section 5, which names the field by its name in `fields`.
#[test]
fn to_json_with_a_field_that_has_no_to_json_panics_with_ferrum_s_message() {
    let f = plain_field();
    let st = state_of("ab", vec![f.extension()]);
    let message = panics(|| drop(st.to_json(&[("f", (&f).into())])));
    assert_eq!(message, r#"Field "f" has no to_json function"#);
}

// covers: state.EditorState^fromJSON.B9, state.cm6.016.d1
// `mirrors/cm6/state/src/state.ts:229`: cm6 throws an engine `TypeError` when the JSON names a field whose spec has no
// `fromJSON`; Ferrum panics with its own message of `design.md` section 5. Under `state.imp.021` it panics at once in
// `from_json`, with the message the row's patch throws, whatever `init` of the field the configuration holds. The
// cases of B9 (the inputs of F1410, F1411, F1412; `docs/parity/ferrum-state/written/state.ts`, labels "fromJSON noFrom
// …", run on the patched cm6 by `python3 tools/oracle_patch.py ferrum-state run state.imp.021`): the property absent
// from the JSON reads nothing and the state has no such field; with the property present, an `init` of the field at a
// higher precedence and one at the same precedence both panic. The property holding `undefined` (F1409) has no
// counterpart by type (`fixtures/no-counterpart.jsonl`).
#[test]
fn from_json_with_a_field_that_has_no_from_json_panics_with_ferrum_s_message() {
    let f = plain_field();
    let json = json!({"doc": "ab", "selection": {"ranges": [{"anchor": 0, "head": 0}], "main": 0}, "f": 1});
    let message = panics(|| drop(EditorState::from_json(&json, EditorStateConfig::default(), &[("f", (&f).into())])));
    assert_eq!(message, r#"Field "f" has no from_json function"#);

    // state.out "fromJSON noFrom absent" => {"ok":{"undefined":true}}: no panic, and `field(f, false)` is undefined
    let absent = json!({"doc": "", "selection": {"ranges": [{"anchor": 0, "head": 0}], "main": 0}});
    let st = EditorState::from_json(&absent, EditorStateConfig::default(), &[("f", (&f).into())])
        .expect("the JSON is a state");
    assert_eq!(st.try_field(&f), None);

    let with_f = json!({"doc": "", "selection": {"ranges": [{"anchor": 0, "head": 0}], "main": 0}, "f": 4});
    // state.out "fromJSON noFrom highest init" => {"ok":99} on plain cm6
    // literal: state.imp.021, the patched run gives {"error":"RangeError","message":"Field \"f\" has no from_json
    // function"}: `from_json` refuses the field at once, before the higher `init` hides its initializer
    let config = EditorStateConfig { extensions: Prec::highest(f.init(|_| 99)), ..EditorStateConfig::default() };
    let message = panics(|| drop(EditorState::from_json(&with_f, config, &[("f", (&f).into())])));
    assert_eq!(message, r#"Field "f" has no from_json function"#);
    // state.out "fromJSON noFrom init" => cm6's `TypeError` `field.spec.fromJSON is not a function`: Ferrum's message
    // literal: state.imp.021, the patched run gives {"error":"RangeError","message":"Field \"f\" has no from_json
    // function"}, the same message, now from `from_json`'s own check
    let config = EditorStateConfig { extensions: f.init(|_| 99), ..EditorStateConfig::default() };
    let message = panics(|| drop(EditorState::from_json(&with_f, config, &[("f", (&f).into())])));
    assert_eq!(message, r#"Field "f" has no from_json function"#);
}

/// The field of `docs/parity/ferrum-state/written/from-json-no-from.ts`: a field of `number` whose `create` gives 1,
/// whose `update` is the identity, and with no `from_json`.
fn field_of_one() -> StateField<i64> {
    StateField::define(StateFieldSpec::new(|_: &EditorState| 1i64, |v: &i64, _: &Transaction| *v))
}

/// The JSON of `from-json-no-from.ts`: the document "ab", a cursor at 0, and 5 for the property `f`.
fn json_with_f() -> serde_json::Value {
    json!({"doc": "ab", "selection": {"ranges": [{"anchor": 0, "head": 0}], "main": 0}, "f": 5})
}

// covers: state.EditorState.changeByRange.B7, state.ChangeSet^of.B6, state.cm6.076.d1, state.cm6.087.d1
// Conformance step 5 (e) W7, escape (a) (`docs/decisions/ferrum-state.md` "I3d's merge, Q175 and two escapes", item 4):
// `undirectional_range(3, 1)` keeps its ends as given and the state keeps it (`checkSelection` reads only `to`,
// `mirrors/cm6/state/src/selection.ts:239`); `replace_selection` asks `ChangeSet.of` for the change from its `from` to
// its `to` (`mirrors/cm6/state/src/state.ts:131`), which throws for the second range on the start document's length.
// The row is `raw/throws.jsonl` `change.ts:334 (ChangeSet.of, process)`, `public_entry` `EditorState.replaceSelection`.
// cm6's values: `docs/parity/ferrum-state/written/values.ts`, labels `W7 replaceSelection (1) "abcd" [cursor(0),
// undirectionalRange(3, 1)]: create, ranges` => [[0,0],[3,1]] and `…: replaceSelection("x")` => "Invalid change range 3
// to 1 (in doc of length 4)" at `change.ts:334`; the same with "😀abcd" and `undirectionalRange(5, 3)` => [[0,0],[5,3]]
// and "Invalid change range 5 to 3 (in doc of length 6)". D1: cm6's positions there are the UTF-16 units of "😀" (2)
// plus 3 and 1, and its length 2 + 4; Ferrum's are the same offsets in bytes of the text, computed from it.
// `state.EditorSelection^undirectionalRange.B1` is compared by the fixtures `change:F0508` to `F0512`, which leave
// out only the interpreter's `src`, the range's identity (`design.md` §10); this test asserts the one case of it
// that `replace_selection` reaches.
#[test]
fn replace_selection_on_an_undirectional_range_whose_from_is_above_its_to_panics_with_invalid_change_range() {
    for prefix in ["", "😀"] {
        let doc = format!("{prefix}abcd");
        let (from, to) = (prefix.len() + 3, prefix.len() + 1);
        let ranges = [EditorSelection::cursor(0, 0, None, None), EditorSelection::undirectional_range(from, to)];
        let st = EditorState::create(EditorStateConfig {
            doc: doc.as_str().into(),
            selection: SelectionSpec::Selection(EditorSelection::create(&ranges, 0)),
            extensions: EditorState::ALLOW_MULTIPLE_SELECTIONS.of(true),
        });
        let kept: Vec<(usize, usize)> = st.selection().ranges().iter().map(|r| (r.from(), r.to())).collect();
        assert_eq!(kept, vec![(0, 0), (from, to)], "{doc}");

        let message = panics(|| drop(st.replace_selection("x")));
        assert_eq!(message, format!("Invalid change range {from} to {to} (in doc of length {})", doc.len()), "{doc}");
    }
}

// covers: state.TransactionSpec.changes.B2, state.TransactionSpec.sequential.B1, state.Transaction.newDoc.B3
// Conformance step 5 (e) W7, escape (b) (`docs/decisions/ferrum-state.md` "I3d's merge, Q175 and two escapes", item 5):
// `update` takes a spec's `ChangeSet` as it is (`mirrors/cm6/state/src/transaction.ts:334`) and merges each spec after
// the first (`mergeTransaction`, `:310-320`): a `sequential` one is composed onto the changes before it, which end in a
// document of the length of "xabc"; another is mapped over them, which start in "abc". A set of the other length throws
// in either. Rows of `raw/throws.jsonl` whose `public_entry` names `EditorState.update`: `change.ts:509 (composeSets)`
// for the sequential spec and `change.ts:439 (mapSet)` for the other (`change.ts:487` is the same check further in the
// walk, which these inputs do not reach). cm6's values: `docs/parity/ferrum-state/written/values.ts`, labels `W7 update
// (2) insert x at 0, then a set of length 3, sequential` => "Mismatched change set lengths" at `change.ts:509`, and
// `W7 update (2) insert x at 0, then a set of length 4, not sequential` => the same message at `change.ts:439`.
#[test]
fn update_panics_when_a_spec_after_the_first_holds_a_change_set_of_another_length() {
    let st = state_of("abc", vec![]);
    let first = TransactionSpec { changes: insertion_spec(0, "x"), ..TransactionSpec::default() };
    for (length, sequential) in [("abc".len(), true), ("xabc".len(), false)] {
        let set = ChangeSet::of(insertion_spec(0, "y"), length, None);
        let second = TransactionSpec { changes: ChangeSpec::Set(set), sequential, ..TransactionSpec::default() };
        let message = panics(|| drop(st.update(&[first.clone(), second])));
        assert_eq!(message, "Mismatched change set lengths", "length {length}, sequential {sequential}");
    }
}

// covers: state.Transaction.newDoc.B3, state.TransactionSpec.changes.B2
// Conformance step 5 (e) W7, escape (b)'s single spec (`docs/decisions/ferrum-state.md` "I3d's merge, Q175 and two
// escapes", item 5): no merge runs, so `update` returns with a `ChangeSet` of length 4 on "abc"; building `tr.state()`
// applies it to the start document (`mirrors/cm6/state/src/transaction.ts:204`), which throws. Row of
// `raw/throws.jsonl`: `change.ts:208 (ChangeSet.apply)`, `public_entry` `Transaction.state (via applyTransaction)`.
// cm6's values: `docs/parity/ferrum-state/written/values.ts`, labels `W7 update (3) one set of length 4: update` =>
// {"ok":"returned"} and `… tr.state` => "Applying change set to a document with the wrong length" at `change.ts:208`.
#[test]
fn update_with_one_spec_of_a_change_set_of_another_length_returns_and_tr_state_panics() {
    let st = state_of("abc", vec![]);
    let set = ChangeSet::of(insertion_spec(0, "y"), "abc".len() + 1, None);
    let tr = st.update(&[TransactionSpec { changes: ChangeSpec::Set(set), ..TransactionSpec::default() }]);
    let message = panics(|| drop(tr.state().clone()));
    assert_eq!(message, "Applying change set to a document with the wrong length");
}

// The reader of the unit returns `Err` with cm6's message (D13): `mirrors/cm6/state/src/state.ts:224`, a JSON value
// that is not an object or whose `doc` is not a string.
#[test]
fn from_json_without_a_string_doc_is_an_error_with_cm6_s_message() {
    for json in [
        json!(null),
        json!(5),
        json!({"selection": {"ranges": [{"anchor": 0, "head": 0}], "main": 0}}),
        json!({"doc": 1}),
    ] {
        let r = EditorState::from_json(&json, EditorStateConfig::default(), &[]);
        assert_eq!(r.err(), Some(Error::InvalidEditorStateJson), "{json}");
    }
    assert_eq!(Error::InvalidEditorStateJson.to_string(), "Invalid JSON representation for EditorState");
}

// A position of the state's document that is not on a `char` boundary panics, with the message of `design.md` section
// 5, in each function of `EditorState` that takes one (D1). "a😀b": the emoji is the bytes 1 to 5, so 2 is inside it.
#[test]
fn a_position_inside_a_character_panics_in_each_function_of_editor_state_that_takes_one() {
    let st = state_of("a😀b", vec![]);
    let inside = "a".len() + 1;
    assert_eq!(panics(|| drop(st.slice_doc(inside, st.doc().len()))), in_document(inside));
    assert_eq!(panics(|| drop(st.slice_doc(0, inside))), in_document(inside));
    assert_eq!(
        panics(|| {
            let _ = st.word_at(inside);
        }),
        in_document(inside)
    );
    assert_eq!(panics(|| drop(st.char_categorizer(inside))), in_document(inside));
    assert_eq!(panics(|| drop(st.language_data_at::<String>("wordChars", inside, -1))), in_document(inside));
    let selection = SelectionSpec::Single { anchor: inside, head: None };
    let create = || {
        drop(EditorState::create(EditorStateConfig {
            doc: "a😀b".into(),
            selection: selection.clone(),
            ..EditorStateConfig::default()
        }))
    };
    assert_eq!(panics(create), in_document(inside));
}

/// The function `char_categorizer` returns, from a state this function owns: it owns what it reads, so it outlives
/// the state (`docs/parity/ferrum-state/design.md` section 3; `plan.md` "Ported tests and written tests").
fn categorizer_of_a_dropped_state() -> impl Fn(&str) -> CharCategory {
    let st = state_of("", vec![]);
    st.char_categorizer(0)
}

#[test]
fn the_categorizer_is_kept_after_its_state_is_dropped() {
    let categorize = categorizer_of_a_dropped_state();
    assert_eq!(categorize("a"), CharCategory::Word);
    assert_eq!(categorize(" "), CharCategory::Space);
    assert_eq!(categorize("/"), CharCategory::Other);
}

fn send_sync<T: Send + Sync>() {}

// passes against the skeleton: a compile-time assertion, D6
#[test]
fn the_public_value_types_of_the_unit_are_send_and_sync() {
    send_sync::<EditorState>();
    send_sync::<EditorStateConfig>();
    send_sync::<Transaction>();
    send_sync::<TransactionSpec>();
    send_sync::<StateEffect>();
    send_sync::<StateEffectType<i64>>();
    send_sync::<Annotation>();
    send_sync::<AnnotationType<i64>>();
    send_sync::<Facet<i64, Vec<i64>>>();
    send_sync::<FacetReader<Vec<i64>>>();
    send_sync::<StateField<i64>>();
    send_sync::<Compartment>();
    send_sync::<Extension>();
    send_sync::<Slot>();
    send_sync::<ChangeByRange>();
    send_sync::<RangeChange>();
    send_sync::<ChangeFilterOutput>();
    send_sync::<TransactionFilterOutput>();
    send_sync::<TransactionExtenderOutput>();
    send_sync::<ChangeFilter>();
    send_sync::<TransactionFilter>();
    send_sync::<TransactionExtender>();
    send_sync::<LanguageDataProvider>();
    send_sync::<LanguageData>();
}

// ---- the round after Q116 to Q118 --------------------------------------------------------------------------------

/// A change set inserting `insert` at `from` in a document of `length`.
fn insertion(from: usize, insert: &str, length: usize) -> ChangeSet {
    ChangeSet::of(ChangeSpec::Change { from, to: None, insert: Some(insert.into()) }, length, None)
}

/// cm6's `selectAll` in the form of D5: the whole document selected, with the user event "select"
/// (`mirrors/cm6/commands/src/commands.ts`, `selectAll`).
fn select_all(target: StateCommandTarget<'_>) -> bool {
    let all = SelectionSpec::Single { anchor: 0, head: Some(target.state.doc().len()) };
    let spec = TransactionSpec { selection: Some(all), user_event: "select".into(), ..TransactionSpec::default() };
    (target.dispatch)(target.state.update(&[spec]));
    true
}

// covers: state.StateCommand.B1
// D5's contract as cm6's commands use it: a function item and a closure are each a `StateCommand`; given a target
// literal, one dispatches a transaction built from the target's state and returns `true`, the other returns `false`
// without dispatching when `readOnly` is set (`mirrors/cm6/commands/src/commands.ts:667`).
#[test]
fn a_state_command_reads_the_state_may_dispatch_and_says_whether_it_applied() {
    let st = state_of("héllo", vec![]);
    let mut sent: Vec<Transaction> = Vec::new();
    let command: &StateCommand = &select_all;
    let applied = command(StateCommandTarget { state: st.clone(), dispatch: &mut |tr| sent.push(tr) });
    assert!(applied);
    assert_eq!(sent.len(), 1);
    let main = sent[0].selection().expect("the command set a selection").main();
    assert_eq!((main.anchor(), main.head()), (0, "héllo".len()));
    assert!(sent[0].is_user_event("select"));

    let unless_read_only: &StateCommand = &|target: StateCommandTarget<'_>| {
        if target.state.read_only() {
            return false;
        }
        select_all(target)
    };
    let read_only = state_of("héllo", vec![EditorState::READ_ONLY.of(true)]);
    let mut sent: Vec<Transaction> = Vec::new();
    let applied = unless_read_only(StateCommandTarget { state: read_only, dispatch: &mut |tr| sent.push(tr) });
    assert!(!applied);
    assert!(sent.is_empty());
}

// covers: state.Compartment.reconfigure.B1
// The effect's type and value are private in Ferrum; what is public: the effect, mapped through changes, is still
// there and still reconfigures the compartment, and the content is the extension given, not a copy.
#[test]
fn a_compartment_s_effect_mapped_through_changes_still_reconfigures_it_with_the_content_given() {
    let f: Facet<i64, Vec<i64>> = Facet::define(FacetConfig::default());
    let comp = Compartment::new();
    let st = state_of("ab", vec![comp.of(f.of(1))]);
    let content = f.of(2);
    let effect = comp.reconfigure(content.clone());
    let mapped = effect.map(&insertion(1, "x", "ab".len())).expect("an effect with no map is kept");
    let next = st.update(&[with_effects(vec![mapped])]).state().clone();
    assert_eq!(next.facet(&f), &vec![2]);
    assert!(same_extension(&comp.get(&next).expect("the compartment is in the state"), &content));
}

// covers: state.EditorState.selection.B1
// cm6 keeps the start selection object; Ferrum's selection is a value, whose counterpart is equality in every field
// (`design.md` section 10, "Identity"): after an empty update, and after a change that does not move it, the
// selection equals the start selection, its range keeping assoc, goal column and bidi level. Values:
// `docs/parity/ferrum-state/written/state.ts`, labels "selection after an empty update" (`same` true) and "selection
// after an insertion at the end" (a new object in cm6, every field equal): goalColumn 4, bidiLevel 1, assoc -1. cm6's
// positions 1 and 2 are UTF-16; here they are bytes of "héllo" (D1).
#[test]
fn a_selection_unchanged_by_a_transaction_equals_the_start_selection() {
    let start = EditorSelection::create(&[EditorSelection::range(1, "hé".len(), Some(4.0), Some(1), 0)], 0);
    let st = EditorState::create(EditorStateConfig {
        doc: "héllo".into(),
        selection: SelectionSpec::Selection(start.clone()),
        ..EditorStateConfig::default()
    });
    let check = |sel: &EditorSelection| {
        assert!(sel.eq_including_assoc(st.selection()));
        assert_eq!(sel.main_index(), 0);
        let r = sel.main();
        assert_eq!((r.anchor(), r.head(), r.assoc()), (1, "hé".len(), -1));
        assert_eq!((r.goal_column(), r.bidi_level()), (Some(4.0), Some(1)));
    };
    let same = st.update(&[TransactionSpec::default()]).state().clone();
    check(same.selection());
    let after = TransactionSpec {
        changes: ChangeSpec::Change { from: "héllo".len(), to: None, insert: Some("!".into()) },
        ..TransactionSpec::default()
    };
    let moved = st.update(&[after]).state().clone();
    check(moved.selection());
}

// covers: state.Transaction.newSelection.B1
// cm6 gives the selection object the spec held; the counterpart is a selection equal to it in every field: each
// range's positions, assoc, goal column and bidi level, and the main index. Values:
// `docs/parity/ferrum-state/written/state.ts`, label "newSelection of a given selection": a cursor at 0 (assoc 1,
// goalColumn 7, bidiLevel 2) and the range 1 to 4 (assoc -1, goalColumn 5, bidiLevel 1), main 1. cm6's 1 and 4 are
// UTF-16 positions of "héllo"; here they are the bytes of "h" and "héll" (D1).
#[test]
fn the_new_selection_of_a_transaction_with_a_selection_equals_it() {
    let st = state_of("héllo", vec![EditorState::ALLOW_MULTIPLE_SELECTIONS.of(true)]);
    let given = EditorSelection::create(
        &[
            EditorSelection::cursor(0, 1, Some(2), Some(7.0)),
            EditorSelection::range("h".len(), "héll".len(), Some(5.0), Some(1), 0),
        ],
        1,
    );
    let spec =
        TransactionSpec { selection: Some(SelectionSpec::Selection(given.clone())), ..TransactionSpec::default() };
    let tr = st.update(&[spec]);
    let got = tr.new_selection();
    assert!(got.eq_including_assoc(&given));
    assert_eq!(got.main_index(), 1);
    let fields: Vec<_> =
        got.ranges().iter().map(|r| (r.anchor(), r.head(), r.assoc(), r.goal_column(), r.bidi_level())).collect();
    assert_eq!(fields, vec![(0, 0, 1, Some(7.0), Some(2)), (1, "héll".len(), -1, Some(5.0), Some(1))]);
}

// covers: state.StateEffect^mapEffects.B1
// cm6 returns the empty array it was given; the counterpart is an empty list.
#[test]
fn map_effects_of_no_effect_is_empty() {
    assert!(StateEffect::map_effects(&[], &insertion(0, "é", 3)).is_empty());
}

// covers: state.StateEffect^reconfigure.B4, state.StateEffect^appendConfig.B3
// The two types have no map: an effect of either, mapped through changes, is given back with its value, the same
// extension (`same_extension`).
#[test]
fn reconfigure_and_append_config_effects_are_kept_by_a_mapping() {
    let f: Facet<i64, Vec<i64>> = Facet::define(FacetConfig::default());
    let ext = f.of(5);
    let changes = insertion(1, "é", 2);
    let reconfigure = StateEffect::RECONFIGURE.of(ext.clone()).map(&changes).expect("kept");
    assert!(same_extension(reconfigure.value(StateEffect::RECONFIGURE).expect("of its type"), &ext));
    let append = StateEffect::APPEND_CONFIG.of(ext.clone()).map(&changes).expect("kept");
    assert!(same_extension(append.value(StateEffect::APPEND_CONFIG).expect("of its type"), &ext));
}

/// A state whose one language-data provider gives `wordChars` the value `v` and `x` the number 5.
fn with_word_chars(v: Arc<dyn std::any::Any + Send + Sync>) -> EditorState {
    let provider: LanguageDataProvider = ByAddress::new(Arc::new(move |_: &EditorState, _: usize, _: i8| {
        let mut data = LanguageData::new();
        data.insert("wordChars".to_string(), v.clone());
        data.insert("x".to_string(), Arc::new(5i64) as Arc<dyn std::any::Any + Send + Sync>);
        vec![data]
    }));
    state_of("ab", vec![EditorState::LANGUAGE_DATA.of(provider)])
}

/// The message of `design.md` section 5 for a language-data value that is not of the type asked for.
fn not_a<T: ?Sized>(name: &str) -> String {
    format!("Language data field \"{name}\" holds a value that is not a {}", std::any::type_name::<T>())
}

// covers: state.EditorState.charCategorizer.B5, state.cm6.029.d1
// `state.cm6.029.d1`: a `wordChars` that is not a string (F7221 to F7226: an array, a number, null) panics where
// Ferrum's own code reads it as `String`, with the message of `design.md` section 5, which names the field and the
// type asked for (Q116; `type_name` is not compared as a literal, its text may change between compilers).
#[test]
fn char_categorizer_panics_on_a_word_chars_that_is_not_a_string() {
    let st = with_word_chars(Arc::new(vec!["-".to_string()]));
    assert_eq!(panics(|| drop(st.char_categorizer(0))), not_a::<String>("wordChars"));
    let st = with_word_chars(Arc::new(5i64));
    assert_eq!(panics(|| drop(st.char_categorizer(0))), not_a::<String>("wordChars"));
}

// covers: state.cm6.029.d1
// The same panic for a reader of any type: `language_data_at::<T>` with a value stored under the name that is not a
// `T`; a value of the type asked for is given, in the order of the providers.
#[test]
fn language_data_at_panics_on_a_value_that_is_not_of_the_type_asked_for() {
    let st = with_word_chars(Arc::new("$".to_string()));
    assert_eq!(panics(|| drop(st.language_data_at::<String>("x", 0, -1))), not_a::<String>("x"));
    let found = st.language_data_at::<i64>("x", 0, -1);
    assert_eq!(found.iter().map(|v| **v).collect::<Vec<_>>(), vec![5]);
}

// covers: state.Facet.compute.B8
// Q118 (`design.md` section 3): a provider computed from a facet without `combine` keeps its input only while that
// facet's slot keeps its value. Reconfiguring a compartment recombines the facet to an equal list, but its `compare`
// says unequal, so the slot takes the new list and the getter runs again, as cm6's `===` of the two arrays decides
// (`mirrors/cm6/state/src/facet.ts:178-179`, `:244-252`). The case of a facet dependency whose `compare` says unequal
// only (`conformance-facet.jsonl:27`); the getter not called while every dependency is unchanged, a field dependency,
// the document and the selection, `compare_input` keeping the old input, and the order of the getter calls are
// asserted in `written_facet.rs` (the tests of `state.Facet.compute.B8`).
#[test]
fn a_provider_runs_again_when_a_facet_without_combine_recombines_an_equal_list_its_compare_calls_unequal() {
    let a: Facet<i64, Vec<i64>> =
        Facet::define(FacetConfig { compare: Some(Box::new(|_, _| false)), ..FacetConfig::default() });
    let b: Facet<i64, Vec<i64>> = Facet::define(FacetConfig::default());
    let calls = Arc::new(AtomicUsize::new(0));
    let (seen, read) = (calls.clone(), a.clone());
    let provider = b.compute(&[Slot::from(&a)], move |st: &EditorState| {
        seen.fetch_add(1, Ordering::SeqCst);
        st.facet(&read).len() as i64
    });
    let comp = Compartment::new();
    let st = state_of("", vec![comp.of(a.of(1)), provider]);
    assert_eq!(calls.load(Ordering::SeqCst), 1);
    let next = st.update(&[with_effects(vec![comp.reconfigure(a.of(1))])]).state().clone();
    // gprime.out "facet:27": callsBefore 1, calls 2, a [1], b [1], bBefore [1], sameB true
    assert_eq!(next.facet(&a), &vec![1]);
    assert_eq!(calls.load(Ordering::SeqCst), 2);
    // the getter gives 1 again, equal to the old input under the default `compare_input`, so `b` keeps its input
    // and its output: both states hold the same list (`mirrors/cm6/state/src/facet.ts:180-181`;
    // `conformance-facet.jsonl:27`)
    assert_eq!(st.facet(&b), &vec![1]);
    assert_eq!(next.facet(&b), &vec![1]);
    assert!(std::ptr::eq(st.facet(&b), next.facet(&b)), "both states hold the same list of b");
}

// ---- the end of the implementation stage ----------------------------------------------------------------------------

// covers: state.EditorState.toJSON.B3
// The half of B3 Ferrum can express (its one fixture passes `42`, excluded by type): a field of `fields` the state does
// not hold is skipped, and the JSON holds the document and the selection only.
#[test]
fn to_json_skips_a_field_the_state_does_not_hold() {
    let f = plain_field();
    let st = state_of("ab", vec![]);
    let j = st.to_json(&[("f", (&f).into())]);
    assert_eq!(j.get("f"), None);
    assert_eq!(j["doc"], json!("ab"));
    assert!(j.get("selection").is_some());
}

// The public forms nothing else calls (`implementation.md` "Lines no check reaches"), each asserting what its doc
// comment says.

/// `Debug` of a `ChangeSet`: cm6's `toString`, which `ChangeSet` inherits from `ChangeDesc` (`change.ts:157`).
#[test]
fn the_debug_of_a_change_set_is_that_of_its_description() {
    let set = insertion(1, "xy", 4);
    assert_eq!(format!("{set:?}"), format!("{:?}", set.desc()));
    assert_eq!(format!("{set:?}"), "1 0:2 3");
}

/// `Debug` of a `Text` writes its lines, in order.
#[test]
fn the_debug_of_a_text_writes_its_lines() {
    let t = Text::of(&["one", "two \"q\"", "é"]);
    let shown = format!("{t:?}");
    let mut at = 0;
    for line in t.to_json() {
        let l = format!("{line:?}");
        let found = shown[at..].find(&l).unwrap_or_else(|| panic!("{l} in {shown}"));
        at += found + l.len();
    }
}

/// `ByAddress` compares by pointer: equal for clones of one `Arc`, unequal for two closures of the same code.
#[test]
fn by_address_is_equal_for_one_arc_and_unequal_for_two_closures() {
    fn make() -> ByAddress<dyn Fn(i32) -> i32 + Send + Sync> {
        ByAddress::new(Arc::new(|x| x + 1))
    }
    let a = make();
    assert!(a == a.clone());
    assert!(a != make());
    assert_eq!((*a)(1), 2);
}

/// `Facet` compares by definition: equal to itself and its clone, unequal to another facet of the same config.
#[test]
fn a_facet_is_equal_to_its_clone_and_not_to_another_of_the_same_config() {
    let f: Facet<i64, Vec<i64>> = Facet::define(FacetConfig::default());
    let g: Facet<i64, Vec<i64>> = Facet::define(FacetConfig::default());
    assert!(f == f.clone());
    assert!(f != g);
}

/// `From<StateField<T>>` for the erased field and for `Extension`: the value the conversion of a reference and
/// `StateField::extension` give.
#[test]
fn the_conversions_of_an_owned_field_give_what_the_other_constructors_give() {
    let f = plain_field();
    let erased: StateField<dyn std::any::Any + Send + Sync> = f.clone().into();
    let by_ref: StateField<dyn std::any::Any + Send + Sync> = (&f).into();
    assert!(erased == by_ref);
    let ext: Extension = f.clone().into();
    assert!(same_extension(&ext, &f.extension()));
    let st = state_of("", vec![ext]);
    assert_eq!(*st.field(&f), 0);
}

/// `Default` of `Compartment` is `Compartment::new` (N15): a compartment distinct from every other.
#[test]
fn the_default_compartment_is_a_new_one() {
    let a = Compartment::default();
    let b = Compartment::default();
    assert!(a == a.clone());
    assert!(a != b);
    assert!(a != Compartment::new());
}

/// A range value that does not override it is no point: `RangeValue::point`'s default is `false`.
#[test]
fn a_range_value_is_no_point_by_default() {
    #[derive(PartialEq)]
    struct V;
    impl RangeValue for V {}
    assert!(!V.point());
    assert_eq!((V.start_side(), V.end_side(), V.map_mode()), (0, 0, MapMode::TrackDel));
}

/// `From<EditorSelection>` for `SelectionSpec` and `From<Text>` for `TextSpec`: the variant that holds the value.
#[test]
fn the_conversions_into_the_spec_types_hold_the_value() {
    let sel = EditorSelection::single(1, 2);
    let SelectionSpec::Selection(s) = SelectionSpec::from(sel.clone()) else { panic!("a selection spec") };
    assert_eq!(s, sel);
    let t = Text::of(&["a", "é"]);
    let TextSpec::Text(u) = TextSpec::from(t.clone()) else { panic!("a text spec") };
    assert_eq!(u, t);
}

/// `Text::is_empty`: `len() == 0`.
#[test]
fn a_text_is_empty_when_its_length_is_zero() {
    assert!(Text::empty().is_empty());
    assert!(Text::of(&[""]).is_empty());
    assert!(!Text::of(&["é"]).is_empty());
}

// D6: a transaction's state is built once, lazily, and shared. Two threads read `tr.state()` of one transaction while
// a field's `update` of that transaction is still running on the first (the second starts once the callback signals it
// has begun, and the callback waits long enough for the second to ask): both get the same state, and `update` ran
// once.
#[test]
fn two_threads_reading_the_state_of_one_transaction_get_one_state_built_once() {
    let calls = Arc::new(AtomicUsize::new(0));
    let (started, begun) = std::sync::mpsc::channel::<()>();
    let started = std::sync::Mutex::new(started);
    let seen = calls.clone();
    let field = StateField::define(StateFieldSpec::new(
        |_: &EditorState| 0i64,
        move |v: &i64, _: &Transaction| {
            seen.fetch_add(1, Ordering::SeqCst);
            let _ = started.lock().map(|s| s.send(()));
            std::thread::sleep(Duration::from_millis(300));
            v + 1
        },
    ));
    let st = state_of("", vec![field.extension()]);
    let tr = st.update(&[TransactionSpec::default()]);
    std::thread::scope(|s| {
        let first = s.spawn(|| tr.state().clone());
        begun.recv_timeout(Duration::from_secs(60)).expect("the field's update began");
        let second = s.spawn(|| tr.state().clone());
        let (a, b) = (first.join().expect("the first thread"), second.join().expect("the second thread"));
        assert!(ferrum_state::__test::same_state(&a, &b));
        assert_eq!(*a.field(&field), 1);
    });
    assert_eq!(calls.load(Ordering::SeqCst), 1);
}

// ---- conformance step 5 (d), run W2b -----------------------------------------------------------------------------
// Values of cm6 come from `docs/parity/ferrum-state/written/state.ts`, by the label of their line in `state.out`; a
// value cm6 has no counterpart for is the decided one: the row of `raw/decisions.jsonl`, or the message of
// `docs/parity/ferrum-state/design.md` section 5, compared whole.

/// The message of `design.md` section 5 for a transaction from a state whose construction has not finished.
const UNFINISHED: &str = "A transaction cannot start from a state whose construction has not finished";
/// The message of `design.md` section 5 for a slot of a state under construction read on another thread.
const OTHER_THREAD: &str = "A state under construction is read from a thread that is not building it";

/// The message a panic payload holds.
fn message_of(payload: Box<dyn std::any::Any + Send>) -> String {
    payload
        .downcast_ref::<String>()
        .cloned()
        .or_else(|| payload.downcast_ref::<&str>().map(|s| s.to_string()))
        .unwrap_or_default()
}

/// `f`'s value, or the message of the panic it ends in.
fn outcome<T>(f: impl FnOnce() -> T) -> Result<T, String> {
    catch_unwind(AssertUnwindSafe(f)).map_err(message_of)
}

// passes against the skeleton: a helper of this file
#[test]
fn helper_outcome_gives_the_value_or_the_message() {
    assert_eq!(outcome(|| 3), Ok(3));
    assert_eq!(outcome(|| -> i32 { panic!("boom") }), Err("boom".to_string()));
    assert_eq!(outcome(|| -> i32 { panic!("{}", 5) }), Err("5".to_string()));
}

// covers: state.cm6.100.d2
// The first case of the row: a field's `create` and a facet's computed input call `update` on the state they are
// given, while it is under construction, and read the result's `state()`: it panics with the row's message, before
// the start state's values are read, so the function that caught it goes on and the build finishes. The facet's input
// depends on the document, so it runs when the state is created and again when a transaction changes the document.
#[test]
fn a_transaction_from_a_state_under_construction_panics_when_its_state_is_built() {
    let seen: Arc<Mutex<Vec<Result<(), String>>>> = Arc::new(Mutex::new(Vec::new()));
    let from_create = seen.clone();
    let field = StateField::define(StateFieldSpec::new(
        move |state: &EditorState| {
            let r = outcome(|| drop(state.update(&[TransactionSpec::default()]).state().clone()));
            from_create.lock().expect("the log").push(r);
            1i64
        },
        |v: &i64, _: &Transaction| *v,
    ));
    let n: Facet<i64, Vec<i64>> = Facet::define(FacetConfig::default());
    let from_compute = seen.clone();
    let provider = n.compute(&[Slot::Doc], move |state: &EditorState| {
        let r = outcome(|| drop(state.update(&[TransactionSpec::default()]).state().clone()));
        from_compute.lock().expect("the log").push(r);
        7
    });
    let st = state_of("ab", vec![field.extension(), provider]);
    assert_eq!((*st.field(&field), st.facet(&n).clone()), (1, vec![7]));
    let change = TransactionSpec { changes: insertion_spec("ab".len(), "c"), ..TransactionSpec::default() };
    let next = st.update(&[change]).state().clone();
    assert_eq!((next.doc().to_string(), next.facet(&n).clone()), ("abc".to_string(), vec![7]));
    // two at the creation (the field's, the facet's), one when the document changed (the facet's)
    assert_eq!(*seen.lock().expect("the log"), vec![Err(UNFINISHED.to_string()); 3]);
}

/// A change inserting `insert` at `from`.
fn insertion_spec(from: usize, insert: &str) -> ChangeSpec {
    ChangeSpec::Change { from, to: None, insert: Some(insert.into()) }
}

/// What the user functions of `kept_after_a_panicked_build` ran, in order, as the fixtures' `scope.log` writes it.
type CallLog = Arc<Mutex<Vec<String>>>;

/// The inputs of `state:F8400` and `F8401`: a field `a` whose `create` keeps the state under construction, a field
/// `b` whose `create` panics, and a computed input `P` of the facet `n`, each logging its calls as the fixtures' fields
/// and tagged provider do (`create a`, `update a 1`, `get P`); the facet `n`, the state kept by `a` and the log. It
/// asserts the message of the panic of the build.
#[allow(clippy::type_complexity)]
fn kept_after_a_panicked_build(
    with_provider: bool,
) -> (StateField<i64>, StateField<i64>, Extension, Facet<i64, Vec<i64>>, EditorState, CallLog) {
    let log: CallLog = Arc::new(Mutex::new(Vec::new()));
    let kept: Arc<Mutex<Option<EditorState>>> = Arc::new(Mutex::new(None));
    let (keep, create_a, update_a, create_b, update_b, get_p) =
        (kept.clone(), log.clone(), log.clone(), log.clone(), log.clone(), log.clone());
    let n: Facet<i64, Vec<i64>> = Facet::define(FacetConfig::default());
    let a = StateField::define(StateFieldSpec::new(
        move |state: &EditorState| {
            create_a.lock().expect("the log").push("create a".to_string());
            *keep.lock().expect("the kept state") = Some(state.clone());
            1i64
        },
        move |v: &i64, _: &Transaction| {
            update_a.lock().expect("the log").push(format!("update a {v}"));
            *v
        },
    ));
    let b = StateField::define(StateFieldSpec::new(
        move |_: &EditorState| -> i64 {
            create_b.lock().expect("the log").push("create b".to_string());
            panic!("create failed")
        },
        move |v: &i64, _: &Transaction| {
            update_b.lock().expect("the log").push(format!("update b {v}"));
            *v
        },
    ));
    let p = n.compute(&[], move |_: &EditorState| {
        get_p.lock().expect("the log").push("get P".to_string());
        7
    });
    let mut extensions = vec![a.extension(), b.extension()];
    if with_provider {
        extensions.push(p.clone());
    }
    // the panic of `b`'s create propagates out of the build (D13), as cm6's `create failed` (F8400 "created")
    assert_eq!(outcome(|| drop(state_of("", extensions))), Err("create failed".to_string()));
    let state = kept.lock().expect("the kept state").clone().expect("a's create ran before b's");
    (a, b, p, n, state, log)
}

// covers: state.cm6.100.d2, state.Transaction.state.B10
// The second case of the row, on the inputs of `state:F8400` (an empty transaction) and `F8401` (a transaction that
// reconfigures to `a` and `P`): a state kept after its build panicked and the panic was caught. cm6 builds a state
// from the `null` it holds for `b` (F8400 `newB` null); Ferrum panics with the row's message when the transaction's
// state is built. The row leaves both fixtures out of the replay (`fixtures/no-counterpart.jsonl`), so this test names
// B10 (Q188), and it asserts every key of their output under cm6 with the row's patch
// (`python3 tools/oracle_patch.py ferrum-state against state.cm6.100.d2` at 0afbb03, both `equal`) that its scenario
// observes: `created` ("create failed", asserted by `kept_after_a_panicked_build`), `built` (the row's message),
// F8400's `keptA` 1 and `keptB` "Cyclic dependency between fields and/or facets" (the reads of the kept state go on
// as cm6's do, `design.md` section 6; `conformance-state.jsonl:448`), and `log` ["create a", "create b"] in both: no
// user function runs again or after the build. In F8401's case the kept state's facet `n` is then read: P's slot,
// which the build never reached, is computed on demand, as cm6 under the patch computes it (the row's B10 clause
// "reads of the kept state itself go on computing on demand"; `docs/parity/ferrum-state/written/g2prime-patched.ts`).
// F8400's `newA`, `newB` and F8401's `newA`, `newN`, `next` are
// "interp: unset variable ns" under the patch: they read the program's variable `ns`, which only a `tr.state` that
// returns sets, and Ferrum's `tr.state()` panics, so there is no state to read: they have no counterpart.
#[test]
fn a_transaction_from_a_state_whose_build_panicked_panics_when_its_state_is_built() {
    let created = || vec!["create a".to_string(), "create b".to_string()];
    // F8400
    let (a, b, _, _, kept, log) = kept_after_a_panicked_build(false);
    let tr = kept.update(&[TransactionSpec::default()]);
    assert_eq!(outcome(|| drop(tr.state().clone())), Err(UNFINISHED.to_string()));
    assert_eq!(outcome(|| *kept.field(&a)), Ok(1));
    assert_eq!(outcome(|| *kept.field(&b)), Err("Cyclic dependency between fields and/or facets".to_string()));
    assert_eq!(*log.lock().expect("the log"), created());

    // F8401
    let (a, _, p, n, kept, log) = kept_after_a_panicked_build(true);
    let reconfigure = StateEffect::RECONFIGURE.of(Extension::from(vec![a.extension(), p]));
    let tr = kept.update(&[with_effects(vec![reconfigure])]);
    assert_eq!(outcome(|| drop(tr.state().clone())), Err(UNFINISHED.to_string()));
    assert_eq!(*log.lock().expect("the log"), created());
    // `conformance-state.jsonl:448`: the kept state's facet `n`, whose provider `P` comes after `b` and was never
    // computed by the build, computes it on demand, running P's getter then (g2prime-patched.out "100.d2 F8401 keptN"
    // => {"ok":[7]}, "100.d2 F8401 log after keptN" => ["create a","create b","get P"])
    assert_eq!(outcome(|| kept.facet(&n).clone()), Ok(vec![7]));
    let mut after = created();
    after.push("get P".to_string());
    assert_eq!(*log.lock().expect("the log"), after);
}

/// What two reads on another thread gave: a value or a panic's message.
type TwoReads = (Result<i64, String>, Result<i64, String>);

// covers: state.cm6.100.d2
// `design.md` section 5, the row "a slot of a state under construction read, not yet computed, on a thread that is
// not building it", and section 6: a field's `create` hands the state under construction to another thread, whose
// reads of a slot not yet computed (`b`) and of the slot being computed (`a`) panic with Ferrum's message, the check
// coming before the one for a cycle; no user function runs there. On the building thread the same read computes the
// slot, as cm6 does: state.out "building thread reads a slot not yet computed" => {"a":8,"b":7,"log":["a","b"]}. Once
// the construction has finished, the clone is that state, and another thread reads it.
#[test]
fn a_state_under_construction_read_on_another_thread_panics_and_on_its_own_computes_the_slot() {
    let log: Arc<Mutex<Vec<&'static str>>> = Arc::new(Mutex::new(Vec::new()));
    let from_b = log.clone();
    let b = StateField::define(StateFieldSpec::new(
        move |_: &EditorState| {
            from_b.lock().expect("the log").push("b");
            7i64
        },
        |v: &i64, _: &Transaction| *v,
    ));
    let a_cell: Arc<Mutex<Option<StateField<i64>>>> = Arc::new(Mutex::new(None));
    let other: Arc<Mutex<Option<TwoReads>>> = Arc::new(Mutex::new(None));
    let kept: Arc<Mutex<Option<EditorState>>> = Arc::new(Mutex::new(None));
    let (from_a, b_in_a, a_in_a, other_in_a, keep) =
        (log.clone(), b.clone(), a_cell.clone(), other.clone(), kept.clone());
    let a = StateField::define(StateFieldSpec::new(
        move |state: &EditorState| {
            from_a.lock().expect("the log").push("a");
            let (clone, b, a) = (state.clone(), b_in_a.clone(), a_in_a.lock().expect("a").clone().expect("a is set"));
            let (send, receive) = std::sync::mpsc::channel();
            std::thread::spawn(move || {
                let read_b = outcome(|| *clone.field(&b));
                let read_a = outcome(|| *clone.field(&a));
                let _ = send.send((read_b, read_a));
            });
            let reads = receive.recv_timeout(Duration::from_secs(60)).expect("the other thread returns");
            *other_in_a.lock().expect("the reads") = Some(reads);
            *keep.lock().expect("the kept state") = Some(state.clone());
            state.field(&b_in_a) + 1
        },
        |v: &i64, _: &Transaction| *v,
    ));
    *a_cell.lock().expect("a") = Some(a.clone());
    let st = state_of("", vec![a.extension(), b.extension()]);
    let reads = other.lock().expect("the reads").clone().expect("a's create ran");
    assert_eq!(reads, (Err(OTHER_THREAD.to_string()), Err(OTHER_THREAD.to_string())));
    assert_eq!((*st.field(&a), *st.field(&b)), (8, 7));
    assert_eq!(*log.lock().expect("the log"), vec!["a", "b"]);

    let clone = kept.lock().expect("the kept state").clone().expect("a's create kept it");
    let (a2, b2) = (a.clone(), b.clone());
    let after = std::thread::spawn(move || (*clone.field(&a2), *clone.field(&b2))).join().expect("the read returns");
    assert_eq!(after, (8, 7));
    assert_eq!(*log.lock().expect("the log"), vec!["a", "b"]);
}

// covers: state.cm6.126.d1
// The inputs of `state:F8434` and `F8435`: an effect type whose `map` negates its `f64`, an effect of `0.0` and one of
// `-0.0`, mapped through an insertion at 0 in a document of 3. The row: Ferrum holds the value `map` returns although
// it is `==` to the old one, so the sign of the zero is the returned one (cm6 keeps the old effect, value 0 and -0).
// `state.StateEffect.map.B2` is compared by the fixtures `state:F0820` and `F8430`, which leave out only the effect's
// identity (`design.md` §10).
#[test]
fn a_mapped_effect_holds_the_zero_its_map_returns() {
    let negate = StateEffect::define::<f64>(StateEffectSpec { map: Some(Box::new(|v: &f64, _| Some(-v))) });
    for (input, negative) in [(0.0f64, true), (-0.0f64, false)] {
        let mapped = negate.of(input).map(&insertion(0, "x", 3)).expect("the map keeps the effect");
        let value = *mapped.value(&negate).expect("the mapped effect is of the type");
        assert_eq!(value, 0.0);
        assert_eq!(value.is_sign_negative(), negative, "the effect of {input:?} mapped");
    }
}

/// A case of the round trip: the lines, the cursor, the extensions, the JSON's `doc`, and the line count, length and
/// lines `from_json` reads (`None` for its error).
type RoundTrip<'a> = (&'a [&'a str], usize, Option<Extension>, &'a str, Option<(usize, usize, Vec<&'a str>)>);

// covers: state.cm6.017.d1
// `state.EditorState^fromJSON.B7` is asserted whole by the fixtures that read the selection back, `state:F0142`,
// `F1309` and `F2015` (`conformance-state.jsonl:451`). A state holds its lines as given (D2): `to_json` writes them joined with the line break, and `from_json` splits the
// text again. Values: state.out "roundTrip …": `before` the line count and length of the state, `json` what `to_json`
// gives, `after` the state `from_json` reads or its error. Every text is ASCII, so cm6's positions are the bytes.
// With "\r\n" inside a line the read document is shorter, and a selection at the old end is outside it: `Err` with
// cm6's message (D13, `Error::SelectionOutsideDocument`).
#[test]
fn to_json_then_from_json_splits_again_a_line_that_holds_a_separator() {
    let selection = |at: usize| json!({"ranges": [{"anchor": at, "head": at}], "main": 0});
    let cases: Vec<RoundTrip> = vec![
        // "roundTrip [a\r\nb] at 0" => before {1, 4}, after ok {2, 3, ["a","b"]}
        (&["a\r\nb"], 0, None, "a\r\nb", Some((2, 3, vec!["a", "b"]))),
        // "roundTrip [a\r\nb] at 4" => before {1, 4}, after RangeError "Selection points outside of document"
        (&["a\r\nb"], 4, None, "a\r\nb", None),
        // "roundTrip [a\nb, c] at 5" => before {2, 5}, after ok {3, 5, ["a","b","c"]}
        (&["a\nb", "c"], 5, None, "a\nb\nc", Some((3, 5, vec!["a", "b", "c"]))),
        // "roundTrip [a\r\nb, c] sep \r\n at 6" => before {2, 6}, after RangeError "Selection points outside of document"
        (&["a\r\nb", "c"], 6, Some(EditorState::LINE_SEPARATOR.of("\r\n".to_string())), "a\r\nb\r\nc", None),
    ];
    let before = [(1, 4), (1, 4), (2, 5), (2, 6)];
    for ((lines, at, ext, doc, after), before) in cases.into_iter().zip(before) {
        let extensions = ext.clone().unwrap_or_else(|| Extension::from(Vec::<Extension>::new()));
        let st = EditorState::create(EditorStateConfig {
            doc: Text::of(lines).into(),
            selection: SelectionSpec::Single { anchor: at, head: None },
            extensions: extensions.clone(),
        });
        assert_eq!((st.doc().lines(), st.doc().len()), before, "{lines:?}");
        let written = st.to_json(&[]);
        assert_eq!(written, json!({"doc": doc, "selection": selection(at)}), "{lines:?}");
        let config = EditorStateConfig { extensions, ..EditorStateConfig::default() };
        match (EditorState::from_json(&written, config, &[]), after) {
            (Ok(read), Some((count, len, text))) => {
                assert_eq!(
                    (read.doc().lines(), read.doc().len(), read.doc().to_json()),
                    (count, len, text.iter().map(|s| s.to_string()).collect()),
                    "{lines:?}"
                );
            }
            (Err(e), None) => {
                assert!(matches!(e, Error::SelectionOutsideDocument), "{lines:?}: {e:?}");
                assert_eq!(e.to_string(), "Selection points outside of document");
            }
            (Ok(read), None) => panic!("{lines:?}: read {:?}, cm6 gives an error", read.doc().to_json()),
            (Err(e), Some(_)) => panic!("{lines:?}: {e}, cm6 reads a state"),
        }
    }
}

// D1's message through unit `state` (`conformance-text.jsonl:72`; `design.md` section 5, the row of `Position <pos>
// is not on a character boundary of the document`). "aé": "é" is the bytes 1 and 2, so 2 is inside it; each function
// that takes a position of the state's document panics with the message, and a transaction whose change ends or
// starts there panics where its new document is computed (`Transaction::new_doc`), not in `update`. cm6 has no
// counterpart (its positions are UTF-16 units, and 2 is the end of "aé").
#[test]
fn a_position_inside_a_character_of_a_e_acute_panics_in_the_state_and_in_new_doc() {
    let st = state_of("aé", vec![]);
    let inside = "a".len() + 1;
    assert_eq!(outcome(|| drop(st.slice_doc(0, inside))), Err(in_document(inside)));
    assert_eq!(outcome(|| drop(st.slice_doc(inside, "aé".len()))), Err(in_document(inside)));
    assert_eq!(outcome(|| drop(st.language_data_at::<String>("wordChars", inside, -1))), Err(in_document(inside)));
    assert_eq!(outcome(|| drop(st.char_categorizer(inside))), Err(in_document(inside)));
    assert_eq!(
        outcome(|| {
            let _ = st.word_at(inside);
        }),
        Err(in_document(inside))
    );
    for changes in [
        insertion_spec(inside, "x"),
        ChangeSpec::Change { from: 0, to: Some(inside), insert: None },
        ChangeSpec::Change { from: inside, to: Some("aé".len()), insert: None },
    ] {
        let tr = st.update(&[TransactionSpec { changes, ..TransactionSpec::default() }]);
        assert_eq!(outcome(|| drop(tr.new_doc().clone())), Err(in_document(inside)));
    }
}

// covers: state.StateEffect^appendConfig.B1
// `conformance-state.jsonl:436`: 3000 `appendConfig` transactions on a thread of 96 KiB. cm6 appends to a flat base
// (`mirrors/cm6/state/src/state.ts:111`), so resolving the configuration does not recurse deeper with each append, and
// D11 (a) forbids a recursion whose depth grows with the number of transactions. state.out "appendConfig 3000": the
// facet's values are -1, -2 and then 0 to 2999 in order (3002 values), the list `expected` builds.
//
// A stack overflow aborts the process (no `catch_unwind` contains it, D11), so the test runs itself again as a child
// process and asserts that the child succeeds: an abort fails this test alone (as `written_rangeset.rs` does).
#[test]
fn three_thousand_append_config_transactions_run_on_a_stack_of_96_kib() {
    const CHILD: &str = "FERRUM_WRITTEN_APPEND_CONFIG_CHILD";
    if std::env::var_os(CHILD).is_none() {
        let name = "three_thousand_append_config_transactions_run_on_a_stack_of_96_kib";
        let out = std::process::Command::new(std::env::current_exe().expect("the test binary"))
            .args(["--exact", name, "--test-threads=1"])
            .env(CHILD, "1")
            .output()
            .expect("the child process");
        let stderr = String::from_utf8_lossy(&out.stderr);
        assert!(out.status.success(), "the child failed ({}): {stderr}", out.status);
        return;
    }
    let num: Facet<i64, Vec<i64>> = Facet::define(FacetConfig::default());
    let facet = num.clone();
    let values = std::thread::Builder::new()
        .stack_size(96 * 1024)
        .spawn(move || {
            let mut s = state_of("", vec![facet.of(-1), facet.of(-2)]);
            for i in 0..3000 {
                s = s.update(&[with_effects(vec![StateEffect::APPEND_CONFIG.of(facet.of(i))])]).state().clone();
            }
            s.facet(&facet).clone()
        })
        .expect("the thread starts")
        .join()
        .expect("the appends return");
    let expected: Vec<i64> = [-1, -2].into_iter().chain(0..3000).collect();
    assert_eq!(values.len(), 3002);
    assert_eq!(values, expected);
}

// ---- conformance step 5 (e), run W4 ------------------------------------------------------------------------------
// Q171 (`docs/decisions/ferrum-state.md` "Q171: a state kept from a build that panicked is freed", `design.md`
// section 6): once a caller drops every handle it holds of a transaction whose build panicked, of its start state and
// of a state kept from that build, all of them are freed. cm6 has no value to record: its collector frees the same
// objects. The one value of the start state's field `counted` is shared by every state built from it, so its single
// drop shows that the start state, the transaction that holds it and the half-built state that holds the value are
// all freed. A kept handle is taken out of the closure's cell before it is dropped: a cell the configuration holds
// keeping it would be the test's own cycle (the decision's "Boundary").

/// A value whose drop `drops` counts; equal only to itself.
struct Counted(Arc<AtomicUsize>);

impl Drop for Counted {
    fn drop(&mut self) {
        self.0.fetch_add(1, Ordering::SeqCst);
    }
}

impl PartialEq for Counted {
    fn eq(&self, other: &Counted) -> bool {
        std::ptr::eq(self, other)
    }
}

/// A field whose `create` makes one `Counted` value and whose `update` keeps it, and the counter of its drops.
fn counted_field() -> (StateField<Arc<Counted>>, Arc<AtomicUsize>) {
    let drops = Arc::new(AtomicUsize::new(0));
    let in_create = drops.clone();
    let field = StateField::define(StateFieldSpec::new(
        move |_: &EditorState| Arc::new(Counted(in_create.clone())),
        |v: &Arc<Counted>, _: &Transaction| v.clone(),
    ));
    (field, drops)
}

/// A field whose `update` panics with `update failed`.
fn failing_field() -> StateField<i64> {
    StateField::define(StateFieldSpec::new(
        |_: &EditorState| 0i64,
        |_: &i64, _: &Transaction| -> i64 { panic!("update failed") },
    ))
}

/// The build of `tr`'s state, caught: it panics with the message of `failing_field`.
fn caught_build(tr: &Transaction) {
    assert_eq!(outcome(|| drop(tr.state().clone())), Err("update failed".to_string()));
}

// covers: state.cm6.036.d1
// `state.Transaction.state.B11` is asserted whole by the replay of `state:F8421` (`conformance-state.jsonl::453`).
// Q171, case (1): a field's `update` keeps a clone of `tr.state()`, the state under construction, and a later field's
// `update` panics. The kept clone then computes a field after the failing one on demand, once, with its start value and
// the transaction (10 + 5 = 15, `state.Transaction.state.B11`), and the keeping field reads its value (0 + 1). Every
// handle dropped, the counted value is dropped once.
#[test]
fn a_state_kept_from_a_panicked_build_is_freed_with_its_transaction_when_a_field_kept_a_clone_of_it() {
    let (counted, drops) = counted_field();
    let kept: Arc<Mutex<Option<EditorState>>> = Arc::new(Mutex::new(None));
    let keep = kept.clone();
    let keeper = StateField::define(StateFieldSpec::new(
        |_: &EditorState| 0i64,
        move |v: &i64, tr: &Transaction| {
            *keep.lock().expect("the kept state") = Some(tr.state().clone());
            v + 1
        },
    ));
    let later_calls = Arc::new(AtomicUsize::new(0));
    let in_later = later_calls.clone();
    let later = StateField::define(StateFieldSpec::new(
        |_: &EditorState| 10i64,
        move |v: &i64, _: &Transaction| {
            in_later.fetch_add(1, Ordering::SeqCst);
            v + 5
        },
    ));
    let start =
        state_of("", vec![counted.extension(), keeper.extension(), failing_field().extension(), later.extension()]);
    let tr = start.update(&[TransactionSpec::default()]);
    caught_build(&tr);
    let kept_state = kept.lock().expect("the kept state").take().expect("the keeper's update ran before the panic");
    assert_eq!(later_calls.load(Ordering::SeqCst), 0);
    assert_eq!((*kept_state.field(&later), *kept_state.field(&later)), (15, 15));
    assert_eq!(later_calls.load(Ordering::SeqCst), 1);
    assert_eq!(*kept_state.field(&keeper), 1);

    drop(tr);
    drop(kept_state);
    assert_eq!(drops.load(Ordering::SeqCst), 0);
    drop(start);
    assert_eq!(drops.load(Ordering::SeqCst), 1);
}

// covers: state.cm6.036.d1
// `conformance-state.jsonl:453`, the row's clause "a state that copy's `state()` builds is the copy's, and the
// transaction's own next `state()` builds again" (deviation-b: cm6 returns the kept half-built state there,
// `mirrors/cm6/state/src/state.ts:58`, `transaction.ts:220-221`, so there is no cm6 value; the expected results are
// the row's). The input of T3's probe, case 2: `keeper`'s `update` keeps the first `tr.state()` it is given, `failing`'s
// `update` panics the first time only (then gives its value + 100), and `later`'s `update` reads
// `tr.state().field(failing)`. The build panics; the kept clone computes `later` on demand with the copy of the
// transaction, whose `state()` builds the copy's own state: `failing`'s update runs a second time there (100), and
// `later`'s update runs inside that build too (its `tr.state()` there is the copy's state under construction, which
// holds `failing`'s 100), then once more on the kept clone (15). The transaction's own next `state()` does not return
// the copy's state: it builds again, `failing`'s update running a third time and `later`'s a third time.
#[test]
fn a_state_the_copy_of_the_transaction_builds_is_the_copy_s_and_the_transaction_builds_again() {
    let kept: Arc<Mutex<Option<EditorState>>> = Arc::new(Mutex::new(None));
    let keep = kept.clone();
    let keeper = StateField::define(StateFieldSpec::new(
        |_: &EditorState| 0i64,
        move |v: &i64, tr: &Transaction| {
            let mut kept = keep.lock().expect("the kept state");
            if kept.is_none() {
                *kept = Some(tr.state().clone());
            }
            v + 1
        },
    ));
    let failing_calls = Arc::new(AtomicUsize::new(0));
    let in_failing = failing_calls.clone();
    let failing = StateField::define(StateFieldSpec::new(
        |_: &EditorState| 0i64,
        move |v: &i64, _: &Transaction| -> i64 {
            if in_failing.fetch_add(1, Ordering::SeqCst) == 0 {
                panic!("update failed")
            }
            v + 100
        },
    ));
    let seen: Arc<Mutex<Vec<i64>>> = Arc::new(Mutex::new(Vec::new()));
    let (read, saw) = (failing.clone(), seen.clone());
    let later = StateField::define(StateFieldSpec::new(
        |_: &EditorState| 10i64,
        move |v: &i64, tr: &Transaction| {
            let failing_there = *tr.state().field(&read);
            saw.lock().expect("the reads").push(failing_there);
            v + 5
        },
    ));
    let start = state_of("", vec![keeper.extension(), failing.extension(), later.extension()]);
    let tr = start.update(&[TransactionSpec::default()]);
    caught_build(&tr);
    assert_eq!((failing_calls.load(Ordering::SeqCst), seen.lock().expect("the reads").clone()), (1, vec![]));
    let kept_state = kept.lock().expect("the kept state").take().expect("the keeper's update ran before the panic");

    // the copy's state() builds a state of its own: failing's second update, later's update inside that build, then
    // later's update on the kept clone, both reading the copy's state, where failing is 100
    assert_eq!(outcome(|| *kept_state.field(&later)), Ok(15));
    assert_eq!((failing_calls.load(Ordering::SeqCst), seen.lock().expect("the reads").clone()), (2, vec![100, 100]));

    // the transaction's own next state() builds again
    assert_eq!(outcome(|| (*tr.state().field(&failing), *tr.state().field(&later))), Ok((100, 15)));
    assert_eq!(
        (failing_calls.load(Ordering::SeqCst), seen.lock().expect("the reads").clone()),
        (3, vec![100, 100, 100])
    );
    // and keeps the state it built: a further read runs no update
    assert_eq!(*tr.state().field(&failing), 100);
    assert_eq!((failing_calls.load(Ordering::SeqCst), seen.lock().expect("the reads").len()), (3, 3));
}

// covers: state.cm6.036.d1
// `state.Transaction.state.B11` is asserted whole by the replay of `state:F8421` (`conformance-state.jsonl::454`).
// Q171, case (2): a field's `update` only reads `tr.state()`, as cm6's history field reads
// `tr.state.facet(historyConfig)` (`mirrors/cm6/commands/src/history.ts:56`), and a later field's `update` panics.
// Every handle dropped, the counted value is dropped once.
#[test]
fn a_state_kept_from_a_panicked_build_is_freed_with_its_transaction_when_a_field_only_read_it() {
    let (counted, drops) = counted_field();
    let config: Facet<i64, Vec<i64>> = Facet::define(FacetConfig::default());
    let read = config.clone();
    let reader = StateField::define(StateFieldSpec::new(
        |_: &EditorState| 0i64,
        move |_: &i64, tr: &Transaction| tr.state().facet(&read).len() as i64,
    ));
    let start = state_of("", vec![counted.extension(), config.of(1), reader.extension(), failing_field().extension()]);
    let tr = start.update(&[TransactionSpec::default()]);
    caught_build(&tr);

    drop(tr);
    assert_eq!(drops.load(Ordering::SeqCst), 0);
    drop(start);
    assert_eq!(drops.load(Ordering::SeqCst), 1);
}

// covers: state.cm6.036.d1
// `state.Transaction.state.B11` is asserted whole by the replay of `state:F8421` (`conformance-state.jsonl::455`).
// Q171, case (3): a field's `update` keeps a clone of the transaction and never reads its state, and a later field's
// `update` panics. Every handle dropped, the kept transaction among them, the counted value is dropped once.
#[test]
fn a_state_kept_from_a_panicked_build_is_freed_with_its_transaction_when_a_field_kept_a_clone_of_the_transaction() {
    let (counted, drops) = counted_field();
    let kept: Arc<Mutex<Option<Transaction>>> = Arc::new(Mutex::new(None));
    let keep = kept.clone();
    let keeper = StateField::define(StateFieldSpec::new(
        |_: &EditorState| 0i64,
        move |v: &i64, tr: &Transaction| {
            *keep.lock().expect("the kept transaction") = Some(tr.clone());
            v + 1
        },
    ));
    let start = state_of("", vec![counted.extension(), keeper.extension(), failing_field().extension()]);
    let tr = start.update(&[TransactionSpec::default()]);
    caught_build(&tr);
    let kept_tr = kept.lock().expect("the kept transaction").take().expect("the keeper's update ran before the panic");

    drop(tr);
    drop(kept_tr);
    assert_eq!(drops.load(Ordering::SeqCst), 0);
    drop(start);
    assert_eq!(drops.load(Ordering::SeqCst), 1);
}

// ---- conformance step 5 (e), run W5 ------------------------------------------------------------------------------

// covers: state.TransactionSpec.sequential.B1, state.ChangeSet.compose.B3, D1
// Q173 (`docs/decisions/ferrum-state.md` "Q172 and Q173", part "Q173. Decision"; no cm6 counterpart, which keeps a lone
// surrogate): a `sequential` spec is composed with the changes before it, so a deletion that cuts the "é" the first
// spec inserts panics with D1's message of `design.md` section 5, its position in the sequential spec's own
// coordinates, the document the first spec produces. Without `sequential` the same positions are in the start
// document and cut nothing.
#[test]
fn update_with_a_sequential_spec_that_cuts_a_character_an_earlier_spec_inserts_panics() {
    let (doc, at, inserted) = ("ab", "a".len(), "é");
    let produced = format!("a{inserted}b");
    let inside = at + 1;
    assert!(!produced.is_char_boundary(inside));
    let st = state_of(doc, vec![]);
    let specs = [
        TransactionSpec { changes: insertion_spec(at, inserted), ..TransactionSpec::default() },
        TransactionSpec {
            changes: ChangeSpec::Change { from: inside, to: Some(inside + 1), insert: None },
            sequential: true,
            ..TransactionSpec::default()
        },
    ];
    assert_eq!(panics(|| drop(st.update(&specs).state().clone())), in_document(inside));
}

// ---- conformance step 5 (g′) W9b ----------------------------------------------------------------------------------

// covers: state.cm6.017.d2
// Q185: a selection position of the JSON inside a character of the document read from `doc` is
// `Err(Error::PositionNotOnCharBoundary(pos))`, whose `Display` is D1's message (`design.md` section 5), where cm6
// keeps it. In "a😀b" the emoji is the bytes 1 to 5, so 2, 3 and 4 are inside it; 1 and 5 are on its boundaries and
// build the state. The variant is matched through its `Debug` form, which names it with its position.
#[test]
fn from_json_with_a_selection_position_inside_a_character_is_an_error() {
    let doc = "a😀b";
    let (start, end) = (doc.find('😀').expect("the emoji"), doc.find('b').expect("b"));
    let json = |at: usize| json!({"doc": doc, "selection": {"ranges": [{"anchor": at, "head": at}], "main": 0}});
    for at in start + 1..end {
        let e = EditorState::from_json(&json(at), EditorStateConfig::default(), &[]).map(|_| ()).expect_err("inside");
        assert_eq!(format!("{e:?}"), format!("PositionNotOnCharBoundary({at})"), "at {at}");
        assert_eq!(e.to_string(), format!("Position {at} is not on a character boundary of the document"));
    }
    for at in [start, end] {
        let st = EditorState::from_json(&json(at), EditorStateConfig::default(), &[]).expect("a boundary");
        assert_eq!((st.selection().main().anchor(), st.selection().main().head()), (at, at));
    }
}

/// `EditorState::from_json` on `doc` with the JSON selection `ranges` (main 0): its `Err`, or the main range's anchor
/// and head.
fn from_json_ranges(doc: &str, ranges: serde_json::Value) -> Result<(usize, usize), Error> {
    let json = json!({"doc": doc, "selection": {"ranges": ranges, "main": 0}});
    EditorState::from_json(&json, EditorStateConfig::default(), &[])
        .map(|st| (st.selection().main().anchor(), st.selection().main().head()))
}

// covers: state.cm6.017.d2
// `conformance-state.jsonl:465`: the rest of the row's result (deviation-c: cm6 keeps such a position, so there is no
// cm6 value; the expected results are the row's). `pos` is the first position inside a character in the order
// `create` checks them, the ranges in order and each range's anchor before its head; a position beyond the document is
// `Err(Error::SelectionOutsideDocument)`, checked first, also when a position inside a character comes before it; the
// document is the one read from `doc`, split as `create` splits it, so a "\r\n" is one break of one byte. The inputs
// are those of T3's probe, case 3, for `conformance-state.jsonl:465`, and the document with a separator, each built
// here by the test.
#[test]
fn from_json_checks_the_positions_of_its_selection_in_create_s_order_and_the_document_s_end_first() {
    let doc = "a😀b";
    let emoji = doc.find('😀').expect("the emoji");
    let inside = |k: usize| emoji + k;
    assert!((1..4).all(|k| !doc.is_char_boundary(inside(k))));
    let not_on = |e: Result<(usize, usize), Error>| match e {
        Err(Error::PositionNotOnCharBoundary(pos)) => pos,
        other => panic!("not PositionNotOnCharBoundary: {other:?}"),
    };
    // the anchor before the head, in one range
    assert_eq!(not_on(from_json_ranges(doc, json!([{"anchor": inside(2), "head": inside(1)}]))), inside(2));
    assert_eq!(not_on(from_json_ranges(doc, json!([{"anchor": emoji, "head": inside(3)}]))), inside(3));
    // the ranges in order: the first range on boundaries, the second's anchor first
    let end = doc.len() - 1;
    assert_eq!(
        not_on(from_json_ranges(
            doc,
            json!([{"anchor": end, "head": end}, {"anchor": inside(1), "head": inside(2)}, {"anchor": inside(3), "head": inside(3)}])
        )),
        inside(1)
    );
    // a position beyond the document wins over one inside a character, in the same range or in a later one
    let beyond = doc.len() + 1;
    for ranges in [
        json!([{"anchor": inside(1), "head": beyond}]),
        json!([{"anchor": beyond, "head": inside(1)}]),
        json!([{"anchor": inside(1), "head": inside(1)}, {"anchor": beyond, "head": beyond}]),
    ] {
        let e = from_json_ranges(doc, ranges.clone());
        assert!(matches!(e, Err(Error::SelectionOutsideDocument)), "{ranges}: {e:?}");
        assert_eq!(e.map(|_| ()).expect_err("outside").to_string(), "Selection points outside of document");
    }

    // a document with a "\r\n": read as create splits it, "a\n😀b", the emoji at bytes 2 to 6 of the document
    let raw = "a\r\n😀b";
    let read = "a\n😀b";
    let at = read.find('😀').expect("the emoji");
    // a boundary of the raw string inside the emoji of the read document
    assert!(raw.is_char_boundary(at + 1) && !read.is_char_boundary(at + 1));
    assert_eq!(not_on(from_json_ranges(raw, json!([{"anchor": at + 1, "head": at + 1}]))), at + 1);
    // the emoji's end in the read document, inside it in the raw string: a boundary
    let after = at + '😀'.len_utf8();
    assert!(read.is_char_boundary(after) && !raw.is_char_boundary(after));
    assert_eq!(from_json_ranges(raw, json!([{"anchor": after, "head": after}])).expect("a boundary"), (after, after));
    // the read document's end is a position; one past it is beyond the document, though within the raw string
    assert_eq!(from_json_ranges(raw, json!([{"anchor": read.len(), "head": 0}])).expect("the end"), (read.len(), 0));
    assert!(read.len() < raw.len());
    let e = from_json_ranges(raw, json!([{"anchor": read.len() + 1, "head": at + 1}]));
    assert!(matches!(e, Err(Error::SelectionOutsideDocument)), "{e:?}");
}

// `conformance-state.jsonl:438` (the mutant `src/state.rs:94:42`): a facet read from a state without a provider gives
// its default, cm6's `combine([])` (`mirrors/cm6/state/src/state.ts:194-197`), whatever its id: 5,000 facets defined,
// so that the last ids pass 4,096, and each read. One case, with no decision row: no `// covers:` line (M50).
#[test]
fn a_facet_without_a_provider_gives_its_default_after_five_thousand_definitions() {
    let facets: Vec<Facet<i64, usize>> =
        (0..5000).map(|_| Facet::define(FacetConfig::new(|v: &[i64]| v.len() + 7))).collect();
    let st = EditorState::create(EditorStateConfig::default());
    // gprime.out "absent default of 5000 facets": every one gives 7
    for (i, f) in facets.iter().enumerate() {
        assert_eq!(*st.facet(f), 7, "facet {i}");
    }
}

// `conformance-state.jsonl:426` (the branch `src/transaction.rs:53:12`): `Annotation::value` through a type other than
// the annotation's is `None`, the form of cm6's test `annotation.type == type` that `Transaction.annotation` makes
// (`mirrors/cm6/state/src/transaction.ts:226`; `design.md` section 3, a value of any type in a list). One case, with no
// decision row: no `// covers:` line (M50).
#[test]
fn annotation_value_through_another_type_is_none() {
    let a = Transaction::ADD_TO_HISTORY.of(true);
    assert_eq!(a.value(&**Transaction::ADD_TO_HISTORY), Some(&true));
    assert!(a.value(&**Transaction::USER_EVENT).is_none(), "a type of another value type");
    let alike: AnnotationType<bool> = Annotation::define();
    assert!(a.value(&alike).is_none(), "a type of the same value type, defined apart");
}

// ---- conformance step 5 (g′) item 5, run W10 ---------------------------------------------------------------------

// `conformance-state.jsonl:469` and `:470` (the false outcome of `if pos <= doc.len()` in the boundary check of a
// transaction's new selection): a transaction whose selection holds the range `SelectionRange::map` makes from 2-4
// through replacing 1-5 of a document of length 6 with "xyz" (from 4, to 1; `state.SelectionRange.map.B5`), on a state
// of "abc", length 3. Only each range's `to` is compared with the new document (`mirrors/cm6/state/src/selection.ts:239`
// to `:241`), so cm6 keeps the range, with its from 4 beyond the document: g2prime.out "mapped range 2-4 through 1-5 xyz" =>
// {"from":4,"to":1,"anchor":4,"head":1,"empty":false} and "transaction on abc with the mapped range" => {"ok":{"doc":"abc","length":3,
// "ranges":[the same range],"main":0}}. The document is ASCII, so the positions are the same in both units. One case of
// `state.SelectionRange.map.B5`, `state.EditorSelection.map.B4` and `state.EditorState.update.B5`, none asserted on its
// whole input class: no `// covers:` line (`implementation.md` section 2 item 5).
#[test]
fn a_transaction_keeps_a_mapped_range_whose_from_lies_beyond_its_new_document() {
    let replace = ChangeSpec::Change { from: 1, to: Some(5), insert: Some("xyz".into()) };
    let sel = EditorSelection::single(2, 4).map(&ChangeSet::of(replace, "abcdef".len(), None), -1);
    let range = |r: &ferrum_state::SelectionRange| (r.from(), r.to(), r.anchor(), r.head(), r.is_empty());
    assert_eq!(range(&sel.main()), (4, 1, 4, 1, false));
    let st = state_of("abc", vec![]);
    let tr =
        st.update(&[TransactionSpec { selection: Some(SelectionSpec::Selection(sel)), ..TransactionSpec::default() }]);
    let next = outcome(|| tr.state().clone()).expect("cm6 builds the state");
    assert_eq!((next.doc().to_string(), next.doc().len()), ("abc".to_string(), 3));
    let ranges: Vec<_> = next.selection().ranges().iter().map(range).collect();
    assert_eq!((ranges, next.selection().main_index()), (vec![(4, 1, 4, 1, false)], 0));
}

// ---- improvement delta step 3, batch A: the clauses of `state.imp.015` and `state.imp.003` no fixture holds -------
//
// The values come from scripts run on cm6 with each row's patch (`python3 tools/oracle_patch.py ferrum-state run <row
// id>`), each named with the label of its line; the same scripts on plain cm6 give the `-plain.out` beside them. Every
// text is ASCII, so cm6's UTF-16 offsets are the bytes (D1).

/// What `update` gives on `doc` for a first spec of `first`'s changes and a sequential spec of `sequential`'s changes
/// with one effect at `at`, of the effect type of `docs/parity/ferrum-state/written/sequential-own-effects.ts`, whose
/// `map` records its value and the mapping's `length()` and `new_length()` and maps the value (cm6's `m.mapPos(v)`,
/// its default `assoc` -1 written by the caller, D14): the new document and the values of the effects of the type, or
/// the panic's message; and what `map` recorded, in order.
type SequentialOutcome = (Result<(String, Vec<usize>), String>, Vec<[usize; 3]>);

fn sequential_own_effect(doc: &str, first: Option<ChangeSpec>, sequential: ChangeSpec, at: usize) -> SequentialOutcome {
    let maps: Arc<Mutex<Vec<[usize; 3]>>> = Arc::default();
    let log = maps.clone();
    let eff = StateEffect::define::<usize>(StateEffectSpec {
        map: Some(Box::new(move |v: &usize, m: &ferrum_state::ChangeDesc| {
            log.lock().expect("the log of map").push([*v, m.length(), m.new_length()]);
            Some(m.map_pos(*v, -1))
        })),
    });
    let first = match first {
        Some(changes) => TransactionSpec { changes, ..TransactionSpec::default() },
        None => TransactionSpec::default(),
    };
    let second = TransactionSpec {
        changes: sequential,
        effects: vec![eff.of(at)],
        sequential: true,
        ..TransactionSpec::default()
    };
    let st = state_of(doc, vec![]);
    let result = outcome(|| {
        let tr = st.update(&[first, second]);
        let values = tr.effects().iter().filter_map(|e| e.value(&eff).copied()).collect();
        (tr.new_doc().to_string(), values)
    });
    let maps = maps.lock().expect("the log of map").clone();
    (result, maps)
}

// covers: state.imp.015
// A sequential spec's own effects are mapped through the identity of the document its changes produce (the row's
// `better`): an effect at the end of the text the spec inserts does not panic, `map` is given a mapping whose `length`
// and `new_length` are that document's, and an own effect beyond that document, after a deletion, panics with cm6's
// message of `mapPos` (Q204). Values: `docs/parity/ferrum-state/written/sequential-own-effects.ts` on the patched cm6,
// `sequential-own-effects.out`, the line of each label. Plain cm6 (`sequential-own-effects-plain.out`) throws
// `Position 4 is out of range for changeset of length 2` and `Position 7 is out of range for changeset of length 5` in
// the first two cases, gives the mapping 4/4 in the third, and effects [4] on "cd" in the fourth.
#[test]
fn update_maps_a_sequential_spec_s_own_effects_in_the_document_its_changes_produce() {
    let deletion = || ChangeSpec::Change { from: 0, to: Some(2), insert: None };

    // "insert at end, effect at 4" => {"doc":"abcd","effects":[4],"maps":[[4,4,4]]}
    let end = "abcd".len();
    let got = sequential_own_effect("ab", None, insertion_spec("ab".len(), "cd"), end);
    assert_eq!(got, (Ok(("abcd".to_string(), vec![end])), vec![[end, end, end]]), "insert at end, effect at 4");

    // "after xyz, insert at 5, effect at 7" => {"doc":"xyzab12","effects":[7],"maps":[[7,7,7]]}
    let end = "xyzab12".len();
    let got = sequential_own_effect("ab", Some(insertion_spec(0, "xyz")), insertion_spec("xyzab".len(), "12"), end);
    assert_eq!(got, (Ok(("xyzab12".to_string(), vec![end])), vec![[end, end, end]]), "after xyz, effect at 7");

    // "delete 0..2, effect at 2" => {"doc":"cd","effects":[2],"maps":[[2,2,2]]}
    let end = "cd".len();
    let got = sequential_own_effect("abcd", None, deletion(), end);
    assert_eq!(got, (Ok(("cd".to_string(), vec![end])), vec![[end, end, end]]), "delete 0..2, effect at 2");

    // "delete 0..2, effect at 4" => {"error":["RangeError","Position 4 is out of range for changeset of length 2"],
    // "maps":[[4,2,2]]}: 4 is beyond "cd"
    let (beyond, len) = ("abcd".len(), "cd".len());
    let got = sequential_own_effect("abcd", None, deletion(), beyond);
    let message = format!("Position {beyond} is out of range for changeset of length {len}");
    assert_eq!(got, (Err(message), vec![[beyond, len, len]]), "delete 0..2, effect at 4");
}

/// `EditorState.transactionFilter.of(f)`.
fn transaction_filter(f: impl Fn(&Transaction) -> TransactionFilterOutput + Send + Sync + 'static) -> Extension {
    EditorState::TRANSACTION_FILTER.of(ByAddress::new(Arc::new(f)))
}

/// `EditorState.transactionExtender.of(f)`.
fn transaction_extender(
    f: impl Fn(&Transaction) -> Option<TransactionExtenderOutput> + Send + Sync + 'static,
) -> Extension {
    EditorState::TRANSACTION_EXTENDER.of(ByAddress::new(Arc::new(f)))
}

/// The values of the effects and of the annotations of a transaction that are of the types of the test.
type Added = (Vec<i64>, Vec<i64>);

/// The values of a transaction's effects of `eff` and of its annotations of `ann` (cm6's `tr.annotations`, `@internal`,
/// D15), in order.
fn effects_and_annotations(tr: &Transaction, eff: &StateEffectType<i64>, ann: &AnnotationType<i64>) -> Added {
    let effects = tr.effects().iter().filter_map(|e| e.value(eff).copied()).collect();
    let annotations = ferrum_state::__test::transaction_annotations(tr).iter().filter_map(|a| a.value(ann).copied());
    (effects, annotations.collect())
}

/// What each filter saw (its effects and annotations of the types), in its calls.
type Seen = Arc<Mutex<Vec<Added>>>;

/// What A and B saw, the extender's calls, the new document, and the transaction's effects and annotations.
type FilterRun = (Vec<Added>, Vec<Added>, usize, String, Added);

/// The run of `docs/parity/ferrum-state/written/filter-after-specs.ts`: doc "ab", the extensions [filter A, filter B, an
/// extender], updated with an insertion of "c" at 2; a filter returns `[tr, {}]` when its flag says so, otherwise `tr`;
/// the extender counts its calls and adds `eff.of(calls)` and `ann.of(calls)`. It gives what A and B saw, the
/// extender's calls, and the new document and the effects and annotations of the transaction `update` returns.
fn filter_after_specs(a_specs: bool, b_specs: bool) -> FilterRun {
    let eff = StateEffect::define::<i64>(StateEffectSpec::default());
    let ann: AnnotationType<i64> = Annotation::define();
    let (seen_a, seen_b): (Seen, Seen) = (Arc::default(), Arc::default());
    let calls = Arc::new(AtomicUsize::new(0));
    let filter = |seen: &Seen, specs: bool| {
        let (seen, eff, ann) = (seen.clone(), eff.clone(), ann.clone());
        transaction_filter(move |tr| {
            seen.lock().expect("the log of a filter").push(effects_and_annotations(tr, &eff, &ann));
            if specs {
                TransactionFilterOutput::Specs(vec![TransactionSpec::from(tr), TransactionSpec::default()])
            } else {
                TransactionFilterOutput::Transaction(tr.clone())
            }
        })
    };
    let extender = {
        let (calls, eff, ann) = (calls.clone(), eff.clone(), ann.clone());
        transaction_extender(move |_| {
            let n = calls.fetch_add(1, Ordering::SeqCst) as i64 + 1;
            Some(TransactionExtenderOutput { effects: vec![eff.of(n)], annotations: vec![ann.of(n)] })
        })
    };
    let st = state_of("ab", vec![filter(&seen_a, a_specs), filter(&seen_b, b_specs), extender]);
    let tr = st.update(&[TransactionSpec { changes: insertion_spec(2, "c"), ..TransactionSpec::default() }]);
    let after = (tr.new_doc().to_string(), effects_and_annotations(&tr, &eff, &ann));
    let seen = |s: &Seen| s.lock().expect("the log of a filter").clone();
    (seen(&seen_a), seen(&seen_b), calls.load(Ordering::SeqCst), after.0, after.1)
}

// covers: state.imp.003
// A transaction filter never sees what extenders add, and an extender is called once per transaction (the row's
// `better`, Q202): with the facet's filters run from the last to the first, B runs first and A after it. Values:
// `docs/parity/ferrum-state/written/filter-after-specs.ts` on the patched cm6, `filter-after-specs.out`, the line of
// each label; every case gives the same. Plain cm6 (`filter-after-specs-plain.out`): when B returns specs, A sees
// effects and annotations [1], the extender is called 2 times and the transaction holds [1, 2]; when both do, A sees
// [1], 3 calls and [1, 2, 3]; when neither does, what the patched cm6 gives.
#[test]
fn a_filter_after_one_that_returns_specs_sees_nothing_an_extender_adds() {
    let nothing = vec![(vec![], vec![])];
    for (label, a_specs, b_specs) in [
        ("B returns specs, A returns tr", false, true),
        ("both return specs", true, true),
        ("neither returns specs", false, false),
    ] {
        // {"seenA":[[[],[]]],"seenB":[[[],[]]],"calls":1,"doc":"abc","effects":[1],"annotations":[1]}
        let want = (nothing.clone(), nothing.clone(), 1, "abc".to_string(), (vec![1], vec![1]));
        assert_eq!(filter_after_specs(a_specs, b_specs), want, "{label}");
    }
}

// ---- improvement delta step 3, batch B: the clauses of `state.imp.002`, `.012` and `.021` no fixture holds ---------
//
// The values come from scripts run on cm6 with each row's patch (`python3 tools/oracle_patch.py ferrum-state run <row
// id>`), each named with the label of its line; the same scripts on plain cm6 give the `-plain.out` beside them.

/// A state of `doc` whose one language-data provider gives `wordChars` "😀" (U+1F600), as
/// `docs/parity/ferrum-state/written/word-chars-astral.ts` builds it.
fn with_astral_word_chars(doc: &str) -> EditorState {
    let provider: LanguageDataProvider = ByAddress::new(Arc::new(|_: &EditorState, _: usize, _: i8| {
        let mut data = LanguageData::new();
        data.insert("wordChars".to_string(), Arc::new("😀".to_string()) as Arc<dyn std::any::Any + Send + Sync>);
        vec![data]
    }));
    state_of(doc, vec![EditorState::LANGUAGE_DATA.of(provider)])
}

/// `word_at(pos)` of `st` as `(from, to)`.
fn word_range(st: &EditorState, pos: usize) -> Option<(usize, usize)> {
    st.word_at(pos).map(|r| (r.from(), r.to()))
}

// covers: state.imp.002
// A character is a word character when it is listed, and only then (the row's `better`, Q214): with `wordChars` "😀",
// "😃" (U+1F603, which shares its high surrogate with "😀") and U+1FA00 are not word characters, "😀" is, and U+20000,
// an ideograph cm6 already counts as a letter, is one with or without the row. Values:
// `docs/parity/ferrum-state/written/word-chars-astral.ts` on the patched cm6, `word-chars-astral.out`, the line of each
// label. Plain cm6 (`word-chars-astral-plain.out`) gives [0, 4] for both positions of "😃😃 x" and `Word` for U+1FA00.
// cm6's positions are UTF-16 units: 2 is between the two emoji and 4 after them, here their bytes in the text (D1).
#[test]
fn word_chars_matches_an_astral_character_by_character() {
    let st = with_astral_word_chars("😃😃 x");
    // "wordAt 😃😃 x 0" null, "wordAt 😃😃 x 2" null
    assert_eq!(word_range(&st, 0), None, "😃😃 x at 0");
    assert_eq!(word_range(&st, "😃".len()), None, "😃😃 x at 2");
    let st = with_astral_word_chars("😀😀 x");
    // "wordAt 😀😀 x 0" [0,4], "wordAt 😀😀 x 2" [0,4]
    assert_eq!(word_range(&st, 0), Some((0, "😀😀".len())), "😀😀 x at 0");
    assert_eq!(word_range(&st, "😀".len()), Some((0, "😀😀".len())), "😀😀 x at 2");
    let categorize = with_astral_word_chars("").char_categorizer(0);
    // "categorize U+1FA00" "Other", "categorize U+20000" "Word"
    assert_eq!(categorize("\u{1FA00}"), CharCategory::Other, "U+1FA00");
    assert_eq!(categorize("\u{20000}"), CharCategory::Word, "U+20000");
}

/// The message of `state.cm6.216.d1` (`design.md` section 5), which `state.imp.012` gives the `TAB_SIZE` facet's combine.
const TAB_SIZE_0: &str = "Invalid tab size 0";

/// A transaction of `st` with one effect.
fn with_effect(st: &EditorState, effect: StateEffect) -> Transaction {
    st.update(&[with_effects(vec![effect])])
}

// covers: state.imp.012
// A tab size of 0 is refused where the state that holds it is built (the row's `note`): a static 0 at `create` and at
// a reconfiguration (a compartment, `StateEffect::RECONFIGURE`, `StateEffect::APPEND_CONFIG` of `Prec::highest`), a
// dynamic 0 at `create` and when an update makes it 0, out of `EditorState::create` or `Transaction::state`; `update`
// itself returns, and a 0 below another value is not the facet's value and gives that value. Values:
// `docs/parity/ferrum-state/written/tab-size-zero.ts` on the patched cm6, `tab-size-zero.out`, the line of each label;
// the patch's message is Ferrum's `TAB_SIZE_0`. Plain cm6 (`tab-size-zero-plain.out`) gives 0 wherever the patch
// throws. The document is ASCII, so its length is the same in both units (D1).
#[test]
fn a_tab_size_of_zero_is_refused_where_the_state_is_built() {
    let ts = EditorState::TAB_SIZE;
    // "static 0: create" => {"error":"RangeError","message":"Invalid tab size 0"}
    assert_eq!(panics(|| drop(state_of("", vec![ts.of(0)]))), TAB_SIZE_0, "static 0: create");
    // "0 below 2: create" => {"ok":2}
    assert_eq!(state_of("", vec![ts.of(2), ts.of(0)]).tab_size(), 2, "0 below 2: create");

    let c = Compartment::new();
    let st = state_of("", vec![c.of(ts.of(2))]);
    // "compartment 2 to 0: create" => {"ok":2}
    assert_eq!(st.tab_size(), 2, "compartment 2 to 0: create");
    // "compartment 2 to 0: update" => {"ok":1}
    let tr = with_effect(&st, c.reconfigure(ts.of(0)));
    assert_eq!(tr.effects().len(), 1, "compartment 2 to 0: update");
    // "compartment 2 to 0: tr.state" => {"error":"RangeError","message":"Invalid tab size 0"}
    assert_eq!(panics(|| drop(tr.state().clone())), TAB_SIZE_0, "compartment 2 to 0: tr.state");

    let st = state_of("", vec![ts.of(2)]);
    // "reconfigure to 0: update" => {"ok":1}
    let tr = with_effect(&st, StateEffect::RECONFIGURE.of(ts.of(0)));
    assert_eq!(tr.effects().len(), 1, "reconfigure to 0: update");
    // "reconfigure to 0: tr.state" => {"error":"RangeError","message":"Invalid tab size 0"}
    assert_eq!(panics(|| drop(tr.state().clone())), TAB_SIZE_0, "reconfigure to 0: tr.state");

    let st = state_of("", vec![ts.of(8)]);
    // "appendConfig highest 0 on 8: update" => {"ok":1}
    let tr = with_effect(&st, StateEffect::APPEND_CONFIG.of(Prec::highest(ts.of(0))));
    assert_eq!(tr.effects().len(), 1, "appendConfig highest 0 on 8: update");
    // "appendConfig highest 0 on 8: tr.state" => {"error":"RangeError","message":"Invalid tab size 0"}
    assert_eq!(panics(|| drop(tr.state().clone())), TAB_SIZE_0, "appendConfig highest 0 on 8: tr.state");
    // "appendConfig 0 below 8: update" => {"ok":1}
    let tr = with_effect(&st, StateEffect::APPEND_CONFIG.of(ts.of(0)));
    assert_eq!(tr.effects().len(), 1, "appendConfig 0 below 8: update");
    // "appendConfig 0 below 8: tr.state" => {"ok":8}
    assert_eq!(tr.state().tab_size(), 8, "appendConfig 0 below 8: tr.state");

    // "dynamic 0: create" => {"error":"RangeError","message":"Invalid tab size 0"}
    let dynamic = || ts.compute(&[], |_: &EditorState| 0);
    assert_eq!(panics(|| drop(state_of("", vec![dynamic()]))), TAB_SIZE_0, "dynamic 0: create");

    // the tab size is the document's length: 2 for "ab", 0 once both characters are deleted
    let by_length = ts.compute(&[Slot::Doc], |s: &EditorState| s.doc().len());
    // "dynamic doc length: create ab" => {"ok":2}
    let st = state_of("ab", vec![by_length]);
    assert_eq!(st.tab_size(), "ab".len(), "dynamic doc length: create ab");
    // "dynamic doc length: update deleting 0 to 2" => {"ok":0}: no effect, and `update` returns
    let deletion = ChangeSpec::Change { from: 0, to: Some("ab".len()), insert: None };
    let tr = st.update(&[TransactionSpec { changes: deletion, ..TransactionSpec::default() }]);
    assert_eq!(tr.effects().len(), 0, "dynamic doc length: update deleting 0 to 2");
    // "dynamic doc length: tr.state" => {"error":"RangeError","message":"Invalid tab size 0"}
    assert_eq!(panics(|| drop(tr.state().clone())), TAB_SIZE_0, "dynamic doc length: tr.state");
}

// covers: state.imp.021
// `from_json` refuses at once a field the JSON names whose spec has no `from_json`, even while an `init` of the field
// at a higher precedence, in a compartment, hides the initializer `from_json` adds for it (the row's `better`: the
// call that took it). Values: `docs/parity/ferrum-state/written/from-json-no-from.ts` on the patched cm6,
// `from-json-no-from.out`, label "fromJSON with highest init 7 in a compartment: fromJSON, f" => the patch's
// `RangeError` `Field "f" has no from_json function`, Ferrum's message of `state.cm6.016.d1` (`design.md` section 5).
// Plain cm6 (`from-json-no-from-plain.out`) gives 7, and the update that empties the compartment then throws at
// `tr.state`.
#[test]
fn from_json_refuses_at_once_a_field_without_from_json_that_a_higher_init_hides() {
    let f = field_of_one();
    let c = Compartment::new();
    let extensions = Extension::from(vec![f.extension(), c.of(Prec::highest(f.init(|_| 7)))]);
    let config = EditorStateConfig { extensions, ..EditorStateConfig::default() };
    let message = panics(|| drop(EditorState::from_json(&json_with_f(), config, &[("f", (&f).into())])));
    assert_eq!(message, r#"Field "f" has no from_json function"#);
}

// ---- improvement delta step 4a, run TF: the tests the round's findings lack ------------------------------------------
//
// Values from `docs/parity/ferrum-state/written/round-findings.ts` (`round-findings.out`, plain cm6: no adopted row
// changes these items) and `word-chars-side.ts` (`word-chars-side.out`, cm6 patched by `state.imp.002`; the outputs
// of plain cm6 and of `state.imp.001`'s patch are the same), each named by the label of its output line. Every
// document here is ASCII, so cm6's positions are the bytes (D1).

// covers: state.SelectionRange.extend.B2
// `from` and `to` equally far from the anchor, with `from > to`: the head is `to`. round-findings.out "extend cursor 5
// by (6, 4)": anchor 5, head 4, from 4, to 5, not empty, assoc 1 (cm6's `assoc` getter of a non-empty range whose head
// is before its anchor, the inward side), no goal column, no bidi level
#[test]
fn extend_on_a_tie_with_from_after_to_moves_the_head_to_to() {
    let r = EditorSelection::cursor(5, 0, None, None).extend(6, 4, 0);
    assert_eq!((r.anchor(), r.head(), r.from(), r.to(), r.is_empty()), (5, 4, 4, 5, false));
    assert_eq!((r.assoc(), r.goal_column(), r.bidi_level()), (1, None, None));
}

// covers: state.EditorState.changeByRange.B2, state.EditorState.changeByRange.B6
// Several ranges: cursors at 0, 1 and 2 of "ab"; the first range inserts "X" at 1 and keeps its range, the others
// return their range with no change. The cursor at 1, where the first range's change inserts, is mapped before the
// insertion. round-findings.out "changeByRange calls" [[0,0],[1,1],[2,2]], "changeByRange selection" and
// "changeByRange new selection" {"ranges":[[0,0],[1,1],[3,3]],"main":0}, "changeByRange new doc" "aXb"
#[test]
fn change_by_range_maps_a_later_cursor_at_an_earlier_insertion_before_it() {
    let cursor = |pos: usize| EditorSelection::cursor(pos, 0, None, None);
    let state = EditorState::create(EditorStateConfig {
        doc: "ab".into(),
        selection: SelectionSpec::Selection(EditorSelection::create(&[cursor(0), cursor(1), cursor(2)], 0)),
        extensions: EditorState::ALLOW_MULTIPLE_SELECTIONS.of(true),
    });
    let mut seen = Vec::new();
    let changed = state.change_by_range(|r| {
        seen.push((r.from(), r.to()));
        if r.from() == 0 {
            RangeChange {
                changes: ChangeSpec::Change { from: "a".len(), to: None, insert: Some("X".into()) },
                ..RangeChange::new(r)
            }
        } else {
            RangeChange::new(r)
        }
    });
    assert_eq!(seen, [(0, 0), (1, 1), (2, 2)]);
    let anchors_heads = |sel: &EditorSelection| -> Vec<(usize, usize)> {
        sel.ranges().iter().map(|r| (r.anchor(), r.head())).collect()
    };
    let expected = [(0, 0), ("a".len(), "a".len()), ("aXb".len(), "aXb".len())];
    assert_eq!(anchors_heads(&changed.selection), expected);
    assert_eq!(changed.selection.main_index(), 0);
    let next = state.update(&[changed.into()]).state().clone();
    assert_eq!(next.doc().to_string(), "aXb");
    assert_eq!(anchors_heads(next.selection()), expected);
    assert_eq!(next.selection().main_index(), 0);

    // a second case (state.EditorState.changeByRange.B6): cursors at 0 and 1; the first range inserts "X" at 1, the
    // second inserts "Y" at 1 and returns a cursor after its own insertion, 2 in "aYb". round-findings.out "changeByRange
    // both insert at 1 selection" and "… new selection" {"ranges":[[0,0],[3,3]],"main":0}, "changeByRange both insert at
    // 1 new doc" "aXYb": the earlier insertion goes first, and the later cursor after it
    let state = EditorState::create(EditorStateConfig {
        doc: "ab".into(),
        selection: SelectionSpec::Selection(EditorSelection::create(&[cursor(0), cursor(1)], 0)),
        extensions: EditorState::ALLOW_MULTIPLE_SELECTIONS.of(true),
    });
    let changed = state.change_by_range(|r| {
        let (insert, range) = if r.from() == 0 { ("X", r) } else { ("Y", cursor("aY".len())) };
        RangeChange {
            changes: ChangeSpec::Change { from: "a".len(), to: None, insert: Some(insert.into()) },
            ..RangeChange::new(range)
        }
    });
    let expected = [(0, 0), ("aXY".len(), "aXY".len())];
    assert_eq!(anchors_heads(&changed.selection), expected);
    assert_eq!(changed.selection.main_index(), 0);
    let next = state.update(&[changed.into()]).state().clone();
    assert_eq!(next.doc().to_string(), "aXYb");
    assert_eq!(anchors_heads(next.selection()), expected);
    assert_eq!(next.selection().main_index(), 0);
}

// covers: state.EditorState.charCategorizer.B1, state.EditorState.wordAt.B5
// The `wordChars` both read is the language data at the position with side -1 (`charCategorizer` calls
// `languageDataAt("wordChars", at)`, whose `side` defaults to -1). The provider gives "~" for side -1, "%" for 0 and
// "^" for 1, on "a~b^c%d"; each call of `char_categorizer` or `word_at` calls it once, at the position, with side -1.
// word-chars-side.out "charCategorizer(0)", "(3)", "(7)": "~" Word, "%" Other, "^" Other, "a" Word; "wordAt(0)",
// "(2)", "(3)": [0,3]; "wordAt(4)", "(5)": [4,5]; "wordAt(6)", "(7)": [6,7]
#[test]
fn word_chars_is_read_at_the_position_with_side_minus_one() {
    let calls: Arc<Mutex<Vec<(usize, i8)>>> = Arc::new(Mutex::new(Vec::new()));
    let log = calls.clone();
    let provider: LanguageDataProvider = ByAddress::new(Arc::new(move |_: &EditorState, pos: usize, side: i8| {
        log.lock().unwrap().push((pos, side));
        let word_chars = match side.signum() {
            -1 => "~",
            1 => "^",
            _ => "%",
        };
        let mut data = LanguageData::new();
        data.insert("wordChars".to_string(), Arc::new(word_chars.to_string()) as Arc<dyn std::any::Any + Send + Sync>);
        vec![data]
    }));
    let st = state_of("a~b^c%d", vec![EditorState::LANGUAGE_DATA.of(provider)]);
    let take = || std::mem::take(&mut *calls.lock().unwrap());
    for at in [0, 3, 7] {
        let cat = st.char_categorizer(at);
        let got: Vec<CharCategory> = ["~", "%", "^", "a"].into_iter().map(&cat).collect();
        assert_eq!(got, [CharCategory::Word, CharCategory::Other, CharCategory::Other, CharCategory::Word], "at {at}");
        assert_eq!(take(), [(at, -1)], "charCategorizer({at})");
    }
    for (pos, word) in [(0, (0, 3)), (2, (0, 3)), (3, (0, 3)), (4, (4, 5)), (5, (4, 5)), (6, (6, 7)), (7, (6, 7))] {
        let r = st.word_at(pos).expect("a word");
        assert_eq!((r.anchor(), r.head()), word, "wordAt({pos})");
        assert_eq!(take(), [(pos, -1)], "wordAt({pos})");
    }
}

// covers: D1
// A transaction whose new selection lies inside a character of its new document panics with D1's message when its
// state is built (`design.md` section 5: a transaction's selection is checked in `Transaction::state`, not by
// `update`). "aé": "é" is the bytes 1 to 3, so 2 is inside it. cm6 has no such position (its unit is the UTF-16 code
// unit), so the message is D1's
#[test]
fn a_transaction_whose_selection_is_inside_a_character_panics_when_its_state_is_built() {
    let st = state_of("aé", vec![]);
    let inside = "a".len() + 1;
    let selection = EditorSelection::create(&[EditorSelection::cursor(inside, 0, None, None)], 0);
    let tr = st.update(&[TransactionSpec {
        selection: Some(SelectionSpec::Selection(selection)),
        ..TransactionSpec::default()
    }]);
    assert_eq!(panics(|| drop(tr.state().clone())), in_document(inside));
}

// covers: state.Transaction.state.B2, state.Transaction.state.B3
// `__test::same_config` against cm6's `s0.config === s1.config` on the same scenario: a state whose extensions are a
// compartment holding `f.of(1)`, a transaction reconfiguring the compartment to `f.of(2)` gives a state of another
// configuration, and an empty update one of the same. round-findings.out "config same after compartment reconfigure"
// false, "facet after compartment reconfigure" [2], "config same after empty update" true, "facet after empty update"
// [1]
#[test]
fn same_config_after_a_compartment_reconfiguration_and_after_an_empty_update() {
    let f: Facet<i64, Vec<i64>> = Facet::define(FacetConfig::default());
    let c = Compartment::new();
    let s0 = EditorState::create(EditorStateConfig { extensions: c.of(f.of(1)), ..EditorStateConfig::default() });
    let s1 = s0.update(&[with_effects(vec![c.reconfigure(f.of(2))])]).state().clone();
    let s2 = s0.update(&[TransactionSpec::default()]).state().clone();
    assert!(!same_config(&s0, &s1));
    assert_eq!(s1.facet(&f), &vec![2]);
    assert!(same_config(&s0, &s2));
    assert_eq!(s2.facet(&f), &vec![1]);
}
