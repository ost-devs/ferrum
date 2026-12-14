//! The written tests of unit `change` (`docs/parity/ferrum-state/plan.md` "Ported tests and written tests"): what no
//! fixture can show. The deviations of the unit whose fixtures the replayer leaves out and that a written test covers
//! (`state.cm6.073.d2`, `state.cm6.156.d1`), and the readers' `Err` for numbers cm6 accepts (`state.cm6.160.d1`); the
//! implicit throw of the unit that panics with Ferrum's message (`mirrors/cm6/state/src/selection.ts:192`,
//! `EditorSelection::replace_range`, `design.md` section 5), and the panic of `EditorSelection::create` with a main
//! index beyond the ranges (`state.cm6.073.d1`, Q90); a position of a document that is not on a `char` boundary
//! panics in the functions of the unit that take a position of a text they are given (D1); the `from_json` readers
//! return `Err` with cm6's message, one test per message of `raw/throws.jsonl` (D13); the unit's public value types are
//! `Send + Sync` (D6). The JSON readers on numbers written as floats and on totals, and D17's bounds, with the values
//! of `docs/parity/ferrum-state/written/values.ts`. Q167: `compose` meets an unchanged section of length 0. Q173:
//! `compose` panics under D1 where `other` cuts a character the set inserts, with the position in the document `other`
//! starts in. The improvement `state.imp.019`: the limit of `invert`'s length check and its unit (Q203). The
//! improvement `state.imp.018`: the text of `as_json`, a function cm6 lacks, is that of `to_json`, and what it writes
//! through any serde format, lengths announced included, is what `to_json`'s `Value` writes (the recording serializer
//! of `recorder`, Q221).
//!
//! Positions are bytes (D1); every expected position is computed from the text beside it. A panic is asserted with a
//! message other than the one of `todo!()`, so that no test passes while its function is unwritten.

use std::panic::{AssertUnwindSafe, catch_unwind};
use std::sync::{Arc, LazyLock};

use ferrum_state::{
    ByAddress, ChangeDesc, ChangeFilterOutput, ChangeSet, ChangeSpec, EditorSelection, EditorState, EditorStateConfig,
    Error, MapMode, SelectionRange, SelectionSpec, Text, TextSpec, TouchesRange, Transaction, TransactionSpec,
};
use serde_json::json;

mod recorder;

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

/// cm6's message for walks of change sets that do not fit (`mirrors/cm6/state/src/change.ts:439`, `:487`).
const MISMATCHED: &str = "Mismatched change set lengths";

/// The anchor and head of each range, and the main index.
fn shape(sel: &EditorSelection) -> (Vec<(usize, usize)>, usize) {
    (sel.ranges().iter().map(|r| (r.anchor(), r.head())).collect(), sel.main_index())
}

// passes against the skeleton: a helper of this file; it only checks how a closure of the test panics
#[test]
fn helper_panics_tells_a_todo_from_another_panic() {
    assert_eq!(panics(|| panic!("boom")), "boom");
    assert!(catch_unwind(|| panics(|| todo!())).is_err());
    assert!(catch_unwind(|| panics(|| {})).is_err());
}

// ---- deviations of the unit --------------------------------------------------------------------------------------

/// `state.cm6.073.d2`, the input of `change:F0543`: the range object at index 0 given again at index 2, the main index
/// 2. cm6 finds the main again by identity (`ranges.indexOf(main)`, `mirrors/cm6/state/src/selection.ts:225`) and
/// takes the first copy, the cursor at index 0; Ferrum follows the main by its index, and the cursor at index 2 is
/// merged into the range before it, which becomes the main range. Of `state.EditorSelection^create.B3` it asserts only
/// this input: the stable sort over ranges that start at different positions and the merge order are asserted by the
/// compared fixtures `change:F0518`, `F0525` to `F0535`, `F0542`, `F5370` to `F5410` (`conformance-change.jsonl:1`).
// covers: state.cm6.073.d2
#[test]
fn create_follows_the_main_range_by_its_index_when_one_range_is_given_twice() {
    let cursor = EditorSelection::cursor(5, 0, None, None);
    let range = EditorSelection::range(5, 8, None, None, 0);
    let sel = EditorSelection::create(&[cursor, range, cursor], 2);
    assert_eq!(shape(&sel), (vec![(5, 5), (5, 8)], 1));
    assert_eq!(sel.main(), range);
    // the main range given once: the same result in cm6 and Ferrum
    let sel = EditorSelection::create(&[cursor, range, EditorSelection::cursor(5, 0, None, None)], 0);
    assert_eq!(shape(&sel), (vec![(5, 5), (5, 8)], 0));
}

/// `state.cm6.073.d2`, the input of `change:F7500`: a selection read from JSON, unsorted, and its range at index 1
/// added again as a range that is not the main one (`main` false gives the main index 1 + 1). cm6's `indexOf` finds the
/// added copy at index 0; Ferrum follows index 2, merged into the range at index 1. The rest of
/// `state.EditorSelection.addRange.B4` (an equal copy, `main` true, sorted selections) is asserted by the compared
/// fixtures `change:F7501` to `F7505`, `F0593`, `F0594` (`conformance-change.jsonl:2`).
// covers: state.cm6.073.d2
#[test]
fn add_range_follows_the_main_range_by_its_index_when_the_range_is_already_there() {
    let sel =
        EditorSelection::from_json(&json!({"ranges": [{"anchor": 5, "head": 8}, {"anchor": 5, "head": 5}], "main": 1}))
            .expect("selection JSON cm6 accepts");
    assert_eq!(shape(&sel), (vec![(5, 8), (5, 5)], 1));
    let again = sel.ranges()[1];
    let added = sel.add_range(again, false);
    assert_eq!(shape(&added), (vec![(5, 5), (5, 8)], 1));
    assert_eq!(added.main(), EditorSelection::range(5, 8, None, None, 0));
}

/// `state.cm6.156.d1`: where cm6's `mapSet` does not terminate (a change of the second operand reaching past the end
/// of the first; `change:F0094`, `F0095`, `F6025` record a timeout), Ferrum panics with `Mismatched change set
/// lengths`, in `ChangeDesc::map_desc`, `ChangeSet::map_desc` and `ChangeSet::map`.
// covers: state.cm6.156.d1, state.ChangeDesc.mapDesc.B9
#[test]
fn mapping_over_a_change_past_the_end_panics() {
    // F0094: "2 0:1 2" over "2 3:0", F0095: "3" over "1 3:0"
    let pairs = [(json!([2, -1, 0, 1, 2, -1]), json!([2, -1, 3, 0])), (json!([3, -1]), json!([1, -1, 3, 0]))];
    for (a, b) in pairs {
        let (a, b) = (ChangeDesc::from_json(&a).expect("sections"), ChangeDesc::from_json(&b).expect("sections"));
        for before in [false, true] {
            assert_eq!(panics(|| drop(a.map_desc(&b, before))), MISMATCHED);
        }
    }
    // F6025 in bytes: "😀" inserted at 4 of "😀😀" (8 bytes), mapped over the deletion of 4..10 in a document of 10
    let doc = "😀😀";
    let at = "😀".len();
    let set = ChangeSet::of(ChangeSpec::Change { from: at, to: None, insert: Some("😀".into()) }, doc.len(), None);
    let over =
        ChangeSet::of(ChangeSpec::Change { from: at, to: Some(doc.len() + 2), insert: None }, doc.len() + 2, None);
    let over = over.desc();
    assert_eq!(panics(|| drop(set.desc().map_desc(&over, false))), MISMATCHED);
    assert_eq!(panics(|| drop(set.map_desc(&over, false))), MISMATCHED);
    assert_eq!(panics(|| drop(set.map(&over, false))), MISMATCHED);
    // the same as a set of the input of F0094
    let set = ChangeSet::from_json(&json!([2, [0, "x"], 2])).expect("change JSON");
    let over = ChangeDesc::from_json(&json!([2, -1, 3, 0])).expect("sections");
    assert_eq!(panics(|| drop(set.map(&over, false))), MISMATCHED);
    assert_eq!(panics(|| drop(set.map_desc(&over, true))), MISMATCHED);
}

/// `state.cm6.160.d1`: the readers of changes return `Err` for a number that is not a non-negative integer where a
/// length is read, and for an inserted length below -1, where cm6 accepts it (D13); an inserted length of -1 is an
/// unchanged section. `EditorSelection::from_json` returns the `Err` of a range it reads unchanged. What it does not
/// assert is asserted by compared fixtures (`conformance-change.jsonl:4`): the shapes cm6 accepts and Ferrum accepts as
/// cm6 does (`change:F0238`, `F0318`, `F0319`, `F0321`, `F6081` to `F6084`), and the first clause of
/// `state.cm6.156.d2`, operands holding a zero-length unchanged section (`change:F5452` to `F5455`, `F5458`); the
/// numbers written as floats and the totals are the tests after `json_readers_read_an_integral_float_as_cm6_reads_it`.
/// It asserts cases of the input classes of `state.ChangeDesc^fromJSON.B3` and `state.ChangeSet^fromJSON.B3`, whose
/// compared fixtures are the shapes above, so it does not name them.
///
/// It names `state.ChangeDesc.length.B2` (cm6 sums negative and fractional section lengths: `change:F0016`'s
/// `[-5, -1, 1.5, 2]` has length -3.5) and `state.ChangeDesc.newLength.B2` (cm6 counts any negative inserted length as
/// an unchanged section: `change:F0019`'s `[2, -3, 1, -1]` has new length 3), because the row leaves out every fixture
/// of each (`change:F0015`, `F0016`, `F0019`, `fixtures/no-counterpart.jsonl`; Q188, Q189): it asserts the reader's
/// `Err` and its message (`design.md` section 5), compared whole, on every part of their input classes that a
/// `serde_json::Value` holds. The reader branches on how `serde_json` stores a number (`u64`, `i64`, `f64`), so each
/// part is asserted in each form it can take, and the test asserts the form: a negative number as an integer (`i64`),
/// as a float and beyond `i64` (both `f64`), a fractional and a negative fractional one, for a section's length and for
/// its inserted length (every negative but -1, which stays an unchanged section); and, since `ChangeSet`'s `length` is
/// the same getter, for a set's unchanged and replaced lengths, with `change:F0320`'s `[-2, [1.5, "x"]]` (length -0.5
/// in cm6). A set holds no negative inserted length (its insertions are texts), so `newLength.B2` reaches only the
/// description reader. NaN and the infinities (`change:F0015`, `F0237`, `F0239`, `F0322`) are no input:
/// `serde_json::Number` holds neither, and `json!` turns a caller's `f64` NaN or infinity into `null`, which the shape
/// check refuses (`change_desc_from_json_of_another_shape_is_err`).
///
/// `state.SelectionRange^fromJSON.B3`, `state.EditorSelection^fromJSON.B3` and
/// `state.EditorSelection.map.B6` have no compared fixture (the row leaves out every one,
/// `fixtures/no-counterpart.jsonl`): `selection_readers_return_err_for_every_number_outside_the_domain` asserts their
/// input classes whole and names them (Q188). `state.cm6.156.d2` is asserted by
/// `compose_with_an_unchanged_section_of_length_0_panics_although_the_lengths_are_equal` and those fixtures
/// (`conformance-change.jsonl:4`).
// covers: state.cm6.160.d1, state.ChangeDesc.length.B2, state.ChangeDesc.newLength.B2
#[test]
fn readers_return_err_for_numbers_outside_the_domain() {
    // How `serde_json` stores the number under test, which the reader branches on.
    fn form(n: &serde_json::Value) -> &'static str {
        match n.as_number().expect("a number") {
            n if n.is_u64() => "u64",
            n if n.is_i64() => "i64",
            _ => "f64",
        }
    }
    let below_i64 = "-10000000000000000000"; // -1e19 written as an integer literal
    // (sections, the path of the number under test, its form)
    let descs = [
        // a section's length
        (json!([-5, -1, 1, 2]), "/0", "i64"),
        (json!([-5, -1, 1.5, 2]), "/0", "i64"), // `change:F0016` whole; its 1.5 is a fractional length too
        (json!([-5.0, -1]), "/0", "f64"),
        (json!([-1e19, -1]), "/0", "f64"),
        (parse(&format!("[{below_i64}, -1]")), "/0", "f64"),
        (json!([1.5, -1]), "/0", "f64"),
        (json!([-0.5, -1]), "/0", "f64"),
        // a section's inserted length, negative other than -1, or fractional
        (json!([2, -3, 1, -1]), "/1", "i64"), // `change:F0019` whole
        (json!([2, -2]), "/1", "i64"),
        (json!([2, -3.0]), "/1", "f64"),
        (json!([2, -1e19]), "/1", "f64"),
        (parse(&format!("[2, {below_i64}]")), "/1", "f64"),
        (json!([2, -0.5]), "/1", "f64"),
        (json!([2, -1.5]), "/1", "f64"),
        (json!([2, 0.5]), "/1", "f64"),
    ];
    for (sections, at, stored) in descs {
        assert_eq!(form(sections.pointer(at).expect("the number")), stored, "{sections}");
        let e = ChangeDesc::from_json(&sections).expect_err("a number outside the domain");
        assert_eq!(e, Error::InvalidChangeDescJson, "{sections}");
        assert_eq!(e.to_string(), "Invalid JSON representation of ChangeDesc");
    }
    // -1 is an unchanged section, not a negative inserted length
    assert_eq!(ChangeDesc::from_json(&json!([2, -1, 0, 1])).expect("in the domain").length(), 2);
    let sets = [
        // an unchanged part
        (json!([-2]), "/0", "i64"),
        (json!([-2.0]), "/0", "f64"),
        (json!([-1e19]), "/0", "f64"),
        (parse(&format!("[{below_i64}]")), "/0", "f64"),
        (json!([2.5]), "/0", "f64"),
        (json!([-0.5]), "/0", "f64"),
        (json!([-2, [1, "x"]]), "/0", "i64"),
        // a replaced length
        (json!([[-1, "x"]]), "/0/0", "i64"),
        (json!([[-1.0, "x"]]), "/0/0", "f64"),
        (json!([[-1e19, "x"]]), "/0/0", "f64"),
        (json!([[1.5, "x"]]), "/0/0", "f64"),
        (json!([[-0.5, "x"]]), "/0/0", "f64"),
        (json!([-2, [1.5, "x"]]), "/1/0", "f64"), // `change:F0320` whole; its -2 is a negative unchanged part too
    ];
    for (parts, at, stored) in sets {
        assert_eq!(form(parts.pointer(at).expect("the number")), stored, "{parts}");
        let e = ChangeSet::from_json(&parts).expect_err("a number outside the domain");
        assert_eq!(e, Error::InvalidChangeSetJson, "{parts}");
        assert_eq!(e.to_string(), "Invalid JSON representation of ChangeSet");
    }
    // NaN and the infinities (`change:F0015`, `F0237`, `F0239`, `F0322`) are no input: no `serde_json::Number` holds one
    for x in [f64::NAN, f64::INFINITY, f64::NEG_INFINITY] {
        assert!(serde_json::Number::from_f64(x).is_none(), "{x}");
        assert_eq!(json!([x, -1]), json!([null, -1]), "{x}");
    }
    let e =
        EditorSelection::from_json(&json!({"ranges": [{"anchor": -1, "head": 1}], "main": 0})).expect_err("a range");
    assert_eq!(e.to_string(), "Invalid JSON representation for SelectionRange");
}

/// `state.cm6.160.d1` on every part of the input classes of `state.SelectionRange^fromJSON.B3` and
/// `state.EditorSelection^fromJSON.B3` that a `serde_json::Value` can hold: cm6 stores a negative or fractional
/// anchor, head or main index (`mirrors/cm6/state/src/selection.ts:103-105`, `:175-178`), and Ferrum's readers return
/// `Err` with cm6's message for its other inputs (`design.md` section 5), compared whole. The row leaves every fixture
/// of the three behaviors this test names out of the replay (`fixtures/no-counterpart.jsonl`), so this test is the
/// check that names them (Q188). NaN (`change:F0475`, `F5508`, `F5509`) is no input: `serde_json::Number` holds no
/// NaN, and a caller's `f64::NAN` becomes `null`, which the shape check refuses: asserted at the end of this test, an
/// anchor, a head and a main index given as `f64::NAN`, with cm6's result for `null` there (g2prime.out
/// "range.fromJSON anchor null", "range.fromJSON head null", "sel.fromJSON main null one range", "sel.fromJSON main
/// null no range"); `null` as a head is also the compared fixture `change:F8014`.
///
/// `state.EditorSelection.map.B6`'s input, a selection with no range, is one no constructor gives: `from_json` refuses
/// `change:F0613`'s `{"ranges": [], "main": -1}` (this test), and with no range every `main` cm6 does not refuse
/// itself is negative or NaN (`selection.ts:176`: `main >= ranges.length`); `EditorSelection::create` with no range
/// panics (`create_with_a_main_index_beyond_the_ranges_panics`).
// covers: state.cm6.160.d1, state.SelectionRange^fromJSON.B3, state.EditorSelection^fromJSON.B3, state.EditorSelection.map.B6
#[test]
fn selection_readers_return_err_for_every_number_outside_the_domain() {
    for range in [
        json!({"anchor": -4, "head": 1}),   // a negative anchor
        json!({"anchor": 1, "head": -4}),   // a negative head
        json!({"anchor": 1.5, "head": 1}),  // a fractional anchor
        json!({"anchor": 1, "head": 1.5}),  // a fractional head
        json!({"anchor": -4, "head": 1.5}), // both, `change:F0476`
    ] {
        let e = SelectionRange::from_json(&range).expect_err("a position outside the domain");
        assert_eq!(e, Error::InvalidSelectionRangeJson, "{range}");
        assert_eq!(e.to_string(), "Invalid JSON representation for SelectionRange");
    }
    let (one, two) = (json!({"anchor": 1, "head": 1}), json!({"anchor": 2, "head": 2}));
    for sel in [
        json!({"ranges": [one], "main": -1}),       // one range, `change:F0614`
        json!({"ranges": [one], "main": 0.5}),      // one range, a fractional main
        json!({"ranges": [one, two], "main": 0.5}), // two ranges, `change:F0615`
        json!({"ranges": [], "main": -1}),          // no range, `change:F0613`
        json!({"ranges": [], "main": -0.5}),        // no range, a negative fractional main
    ] {
        let e = EditorSelection::from_json(&sel).expect_err("an index outside the domain");
        assert_eq!(e, Error::InvalidEditorSelectionJson, "{sel}");
        assert_eq!(e.to_string(), "Invalid JSON representation for EditorSelection");
    }
    assert!(serde_json::Number::from_f64(f64::NAN).is_none());
    assert_eq!(json!(f64::NAN), serde_json::Value::Null);
    // a caller's NaN, which reaches the reader as `null`: cm6's `RangeError`s for `null` (g2prime.out
    // "range.fromJSON anchor null" and "range.fromJSON head null")
    for range in [json!({"anchor": f64::NAN, "head": 2}), json!({"anchor": 1, "head": f64::NAN})] {
        let e = SelectionRange::from_json(&range).expect_err("a NaN position");
        assert_eq!(e, Error::InvalidSelectionRangeJson, "{range}");
        assert_eq!(e.to_string(), "Invalid JSON representation for SelectionRange");
    }
    // g2prime.out "sel.fromJSON main null one range", "sel.fromJSON main null no range"
    for sel in [json!({"ranges": [one], "main": f64::NAN}), json!({"ranges": [], "main": f64::NAN})] {
        let e = EditorSelection::from_json(&sel).expect_err("a NaN main index");
        assert_eq!(e, Error::InvalidEditorSelectionJson, "{sel}");
        assert_eq!(e.to_string(), "Invalid JSON representation for EditorSelection");
    }
}

// ---- the implicit throw that panics with Ferrum's message ----------------------------------------------------------

/// `mirrors/cm6/state/src/selection.ts:192`, the input of `change:F0600`: `which` beyond the number of ranges, where
/// cm6 fails with an engine `TypeError`; `which` equal to it appends a range, as in cm6.
// covers: state.EditorSelection.replaceRange.B2
#[test]
fn replace_range_beyond_the_ranges_panics() {
    let sel = EditorSelection::create(
        &[EditorSelection::cursor(1, 0, None, None), EditorSelection::cursor(5, 0, None, None)],
        1,
    );
    let nine = EditorSelection::cursor(9, 0, None, None);
    let message = panics(|| drop(sel.replace_range(nine, 3)));
    assert_eq!(message, "Range index 3 is beyond the 2 ranges of the selection");
    let appended = sel.replace_range(nine, 2);
    assert_eq!(shape(&appended), (vec![(1, 1), (5, 5), (9, 9)], 1));
}

/// `state.cm6.073.d1`, the inputs of `change:F0522` and `F0540`: a main index at or beyond the number of ranges panics
/// with the message of `design.md` section 5 (Q90), where cm6 keeps an undefined main range; no range at all panics
/// first, with cm6's message (`mirrors/cm6/state/src/selection.ts:189`). Neither number is a position. Of
/// `state.EditorSelection^create.B2` it asserts only the unchecked main index: the ranges stored as they are and the
/// cursor at 0 are asserted by the compared fixtures `change:F0517`, `F0523` to `F0526`, `F0544`, `F0545`, `F5371`,
/// `F5398`, `F5400` (`conformance-change.jsonl:6`).
// covers: state.cm6.073.d1, state.EditorSelection^create.B6
#[test]
fn create_with_a_main_index_beyond_the_ranges_panics() {
    let (one, three) = (EditorSelection::cursor(1, 0, None, None), EditorSelection::cursor(3, 0, None, None));
    let message = panics(|| drop(EditorSelection::create(&[one, three], 4)));
    assert_eq!(message, "Main index 4 is beyond the 2 ranges of the selection");
    let message = panics(|| drop(EditorSelection::create(&[three, one], 2)));
    assert_eq!(message, "Main index 2 is beyond the 2 ranges of the selection");
    let message = panics(|| drop(EditorSelection::create(&[], 1)));
    assert_eq!(message, "A selection needs at least one range");
    assert_eq!(shape(&EditorSelection::create(&[three, one], 1)), (vec![(1, 1), (3, 3)], 0));
}

/// `state.EditorSelection.asSingle.B2`: cm6's `asSingle` on a selection whose main index is outside its ranges gives
/// `[undefined]` (`mirrors/cm6/state/src/selection.ts:152`). No `EditorSelection` Ferrum holds has that input: the two
/// ways cm6 builds one fail in Ferrum at those inputs. `change:F0584` builds it with `create(…, 7)`, which panics
/// (`state.cm6.073.d1`, the message of `design.md` section 5); `change:F0583` reads it from JSON with `main` -1, which
/// is `Err` (`state.cm6.160.d1`).
// covers: state.EditorSelection.asSingle.B2
#[test]
fn a_selection_whose_main_index_is_outside_its_ranges_cannot_be_built() {
    let (one, four) = (EditorSelection::cursor(1, 0, None, None), EditorSelection::cursor(4, 0, None, None));
    let message = panics(|| drop(EditorSelection::create(&[one, four], 7)));
    assert_eq!(message, "Main index 7 is beyond the 2 ranges of the selection");
    let json = json!({"ranges": [{"anchor": 0, "head": 0}, {"anchor": 1, "head": 1}], "main": -1});
    let e = EditorSelection::from_json(&json).expect_err("a main index outside the domain");
    assert_eq!(e, Error::InvalidEditorSelectionJson);
}

// ---- a position of a document that is not on a char boundary (D1) ---------------------------------------------------

/// `ChangeSet::apply` replaces the set's ranges in the document it is given: a change that starts inside a character
/// of it panics with the message of `design.md` section 5, the position in bytes.
#[test]
fn apply_inside_a_character_panics() {
    let doc = Text::of(&["a😀b"]);
    // 1 is the start of "😀", 5 its end: 2 is inside it
    let (start, inside, end) = ("a".len(), "a".len() + 1, "a😀".len());
    assert!(!doc.is_char_boundary(inside) && doc.is_char_boundary(start) && doc.is_char_boundary(end));
    let set = ChangeSet::of(ChangeSpec::Change { from: inside, to: Some(end), insert: None }, doc.len(), None);
    assert_eq!(panics(|| drop(set.apply(&doc))), in_document(inside));
    let set = ChangeSet::of(ChangeSpec::Change { from: start, to: Some(end), insert: None }, doc.len(), None);
    assert_eq!(set.apply(&doc).to_string(), "ab");
}

/// `ChangeSet::invert` slices the deleted ranges from the document it is given: a deletion that starts inside a
/// character of it panics with the message of `design.md` section 5.
#[test]
fn invert_inside_a_character_panics() {
    let doc = Text::of(&["a😀b"]);
    let (start, inside, end) = ("a".len(), "a".len() + 1, "a😀".len());
    let set = ChangeSet::of(ChangeSpec::Change { from: inside, to: Some(end), insert: None }, doc.len(), None);
    assert_eq!(panics(|| drop(set.invert(&doc))), in_document(inside));
    let set = ChangeSet::of(ChangeSpec::Change { from: start, to: Some(end), insert: None }, doc.len(), None);
    assert_eq!(set.invert(&doc).to_json(), json!([start, [0, "😀"], doc.len() - end]));
}

// ---- the from_json readers return Err with cm6's message (D13) ------------------------------------------------------

/// `mirrors/cm6/state/src/change.ts:173`, the inputs of `change:F0232` to `F0236`.
// covers: state.ChangeDesc^fromJSON.B2
#[test]
fn change_desc_from_json_of_another_shape_is_err() {
    for j in [json!([1]), json!({"sections": [1, -1]}), json!([1, "-1"]), json!(null), json!([1, null])] {
        let e = ChangeDesc::from_json(&j).expect_err("not sections");
        assert_eq!(e, Error::InvalidChangeDescJson, "{j}");
        assert_eq!(e.to_string(), "Invalid JSON representation of ChangeDesc");
    }
}

/// `change.ts:359`, the inputs of `change:F0312` and `F0313`: not an array.
// covers: state.ChangeSet^fromJSON.B2
#[test]
fn change_set_from_json_of_no_array_is_err() {
    for j in [json!(null), json!({})] {
        let e = ChangeSet::from_json(&j).expect_err("not an array");
        assert_eq!(e, Error::InvalidChangeSetJson, "{j}");
        assert_eq!(e.to_string(), "Invalid JSON representation of ChangeSet");
    }
}

/// `change.ts:366`, the inputs of `change:F0314` to `F0317`: a part of another shape.
// covers: state.ChangeSet^fromJSON.B2
#[test]
fn change_set_from_json_with_a_part_of_another_shape_is_err() {
    for j in [json!([[1, 2]]), json!([[]]), json!([["1", "a"]]), json!(["3"])] {
        let e = ChangeSet::from_json(&j).expect_err("a part of another shape");
        assert_eq!(e, Error::InvalidChangeSetJson, "{j}");
        assert_eq!(e.to_string(), "Invalid JSON representation of ChangeSet");
    }
}

/// `mirrors/cm6/state/src/selection.ts:104`, the inputs of `change:F0471` to `F0474`, and `F0612` through
/// `EditorSelection::from_json`.
// covers: state.SelectionRange^fromJSON.B2, state.EditorSelection^fromJSON.B2
#[test]
fn selection_range_from_json_of_another_shape_is_err() {
    for j in [json!(null), json!({"anchor": 1}), json!({"anchor": "1", "head": 2}), json!(5)] {
        let e = SelectionRange::from_json(&j).expect_err("not range JSON");
        assert_eq!(e, Error::InvalidSelectionRangeJson, "{j}");
        assert_eq!(e.to_string(), "Invalid JSON representation for SelectionRange");
    }
    let e = EditorSelection::from_json(&json!({"ranges": [{"anchor": 1}], "main": 0})).expect_err("a range");
    assert_eq!(e, Error::InvalidSelectionRangeJson);
    assert_eq!(e.to_string(), "Invalid JSON representation for SelectionRange");
}

/// `selection.ts:177`, the inputs of `change:F0607` to `F0611`.
// covers: state.EditorSelection^fromJSON.B2
#[test]
fn editor_selection_from_json_of_another_shape_is_err() {
    let one = json!([{"anchor": 1, "head": 1}]);
    for j in [
        json!(null),
        json!({"ranges": one, "main": 1}),
        json!({"ranges": one}),
        json!({"ranges": {}, "main": 0}),
        json!({"ranges": [], "main": 0}),
    ] {
        let e = EditorSelection::from_json(&j).expect_err("not selection JSON");
        assert_eq!(e, Error::InvalidEditorSelectionJson, "{j}");
        assert_eq!(e.to_string(), "Invalid JSON representation for EditorSelection");
    }
}

// ---- the JSON readers and D17's bounds ------------------------------------------------------------------------------
//
// Values from `docs/parity/ferrum-state/written/values.ts`, each named by the label of its line in `values.out`. A JSON
// number is read as `JSON.parse` reads it, the nearest double, and is in the domain when that double is a
// non-negative integer of at most `isize::MAX` (`state.cm6.160.d1`, amended 2026-11-27; D17).

/// JSON text read by the crate's `serde_json`, as a caller reads it (N9). The crate turns on `serde_json`'s
/// `float_roundtrip` (`design.md` section 1, Q160), so a float literal reads as the nearest double, the number
/// `JSON.parse` gives for the same text; `json_text_parsed_by_serde_json_reads_a_float_literal_as_json_parse_does`
/// asserts it. Some tests build a float above 2^53 with `json!` from an `f64` instead, which is the same double.
fn parse(text: &str) -> serde_json::Value {
    serde_json::from_str(text).expect("JSON text")
}

// covers: state.cm6.160.d1
// `conformance-change.jsonl:249`: integral numbers written as floats. Of `state.ChangeDesc^fromJSON.B3` and
// `state.ChangeSet^fromJSON.B3` it asserts this clause of the decision; the rest is asserted by
// `readers_return_err_for_numbers_outside_the_domain` and the compared fixtures `change:F0237` to `F0239`, `F0318` to
// `F0322`, `F6081` to `F6084` (`conformance-change.jsonl:285`)
#[test]
fn json_readers_read_an_integral_float_as_cm6_reads_it() {
    // values.out "desc [5.0,-1]", "desc [2,-1,3e0,0]", "desc [9007199254740991.0,-1]"
    let d = ChangeDesc::from_json(&parse("[5.0,-1]")).expect("5.0 is 5");
    assert_eq!((d.to_json(), d.length(), d.new_length()), (json!([5, -1]), 5, 5));
    let d = ChangeDesc::from_json(&parse("[2,-1,3e0,0]")).expect("3e0 is 3");
    assert_eq!((d.to_json(), d.length(), d.new_length()), (json!([2, -1, 3, 0]), 5, 2));
    let d = ChangeDesc::from_json(&json!([9007199254740991.0f64, -1])).expect("2^53 - 1");
    assert_eq!((d.length(), d.new_length()), (9007199254740991, 9007199254740991));
    // values.out "desc exact [9007199254740992.0,-1]", "set exact [9007199254740992.0]": 2^53 is below isize::MAX
    let d = ChangeDesc::from_json(&json!([9007199254740992.0f64, -1])).expect("2^53");
    assert_eq!((d.to_json(), d.length(), d.new_length()), (json!([9007199254740992u64, -1]), 1 << 53, 1 << 53));
    let s = ChangeSet::from_json(&json!([9007199254740992.0f64])).expect("2^53");
    assert_eq!(s.length(), 1 << 53);
    // values.out "set [[2.0,\"a\"],3e0]"
    let s = ChangeSet::from_json(&parse(r#"[[2.0,"a"],3e0]"#)).expect("2.0 and 3e0");
    assert_eq!((s.to_json(), s.length(), s.new_length()), (json!([[2, "a"], 3]), 5, 4));
    // values.out "desc exact [9223372036854775808.0,-1]", "desc exact [9223372036854775807,-1]": cm6 reads 2^63 for
    // both, above isize::MAX, which no Ferrum length holds: the reader's Err (state.cm6.160.d1, D17)
    let two63 = 9223372036854775808.0f64;
    for j in [json!([two63, -1]), parse("[9223372036854775807,-1]"), parse("[9223372036854775808,-1]")] {
        assert_eq!(ChangeDesc::from_json(&j).expect_err("2^63"), Error::InvalidChangeDescJson, "{j}");
    }
    for j in [json!([two63]), parse(r#"[[9223372036854775807,"a"]]"#)] {
        assert_eq!(ChangeSet::from_json(&j).expect_err("2^63"), Error::InvalidChangeSetJson, "{j}");
    }
}

// covers: state.cm6.160.d1
// Of `state.ChangeDesc^fromJSON.B3` and `state.ChangeSet^fromJSON.B3` it asserts float literals only; the rest is
// asserted by `readers_return_err_for_numbers_outside_the_domain` and the compared fixtures `change:F0237` to `F0239`,
// `F0318` to `F0322`, `F6081` to `F6084` (`conformance-change.jsonl:286`).
// Q160 (`docs/decisions/ferrum-state.md` "Q157 to Q161"): the JSON text itself, parsed by the crate's `serde_json`
// with `serde_json::from_str` (`parse`), against `JSON.parse` then `fromJSON`. Without `float_roundtrip` `serde_json` reads
// `9007199254740991.0` as 9007199254740990 and `961402497.0000000000000` as 961402496.9999999, which the reader refuses
// as fractional (`design.md` section 1); the test fails until (e) I1 turns the feature on.
#[test]
fn json_text_parsed_by_serde_json_reads_a_float_literal_as_json_parse_does() {
    // values.out "Q160 desc [9007199254740991.0,-1]", "Q160 desc [961402497.0000000000000,-1]",
    // "Q160 desc [0,961402497.0000000000000]"
    let desc = |t: &str| ChangeDesc::from_json(&parse(t)).map(|d| (d.to_json(), d.length(), d.new_length()));
    assert_eq!(
        desc("[9007199254740991.0,-1]"),
        Ok((json!([9007199254740991u64, -1]), 9007199254740991, 9007199254740991))
    );
    assert_eq!(desc("[961402497.0000000000000,-1]"), Ok((json!([961402497, -1]), 961402497, 961402497)));
    assert_eq!(desc("[0,961402497.0000000000000]"), Ok((json!([0, 961402497]), 0, 961402497)));
    // values.out "Q160 set [9007199254740991.0]", "Q160 set [961402497.0000000000000]",
    // "Q160 set [[961402497.0000000000000,\"a\"]]"
    let set = |t: &str| ChangeSet::from_json(&parse(t)).map(|s| (s.to_json(), s.length(), s.new_length()));
    assert_eq!(set("[9007199254740991.0]"), Ok((json!([9007199254740991u64]), 9007199254740991, 9007199254740991)));
    assert_eq!(set("[961402497.0000000000000]"), Ok((json!([961402497]), 961402497, 961402497)));
    assert_eq!(set(r#"[[961402497.0000000000000,"a"]]"#), Ok((json!([[961402497, "a"]]), 961402497, 1)));
}

// covers: state.cm6.160.d1
// `conformance-change.jsonl:217`, `:218`. The input class of `state.SelectionRange^fromJSON.B3` (NaN, negative and
// fractional anchors and heads) is asserted by `selection_readers_return_err_for_every_number_outside_the_domain`,
// which names it: the row leaves `change:F0475` and `F0476` out of the replay (`conformance-change.jsonl:287`, Q188)
#[test]
fn selection_range_from_json_reads_the_nearest_double() {
    let read = |t: &str| SelectionRange::from_json(&parse(t)).map(|r| (r.anchor(), r.head()));
    // values.out "range {\"anchor\":1e16,\"head\":0}", "range {\"anchor\":10000000000000000,\"head\":0}"
    assert_eq!(read(r#"{"anchor":1e16,"head":0}"#), Ok((10000000000000000, 0)));
    assert_eq!(read(r#"{"anchor":10000000000000000,"head":0}"#), Ok((10000000000000000, 0)));
    // values.out "range exact {\"anchor\":10000000000000001,\"head\":0}": the double nearest 10^16 + 1 is 10^16
    assert_eq!(read(r#"{"anchor":10000000000000001,"head":0}"#), Ok((10000000000000000, 0)));
    // values.out "range exact {\"anchor\":0,\"head\":9223372036854774784}": 2^63 - 1024, a double below isize::MAX
    assert_eq!(read(r#"{"anchor":0,"head":9223372036854774784}"#), Ok((0, 9223372036854774784)));
    // values.out "range exact {\"anchor\":9223372036854775807,…}", "…9223372036854775808…": cm6 holds 2^63, above
    // isize::MAX: the reader's Err (state.cm6.160.d1, D17)
    for t in [
        r#"{"anchor":9223372036854775807,"head":0}"#,
        r#"{"anchor":9223372036854775808,"head":0}"#,
        r#"{"anchor":0,"head":9223372036854775808}"#,
    ] {
        assert_eq!(read(t), Err(Error::InvalidSelectionRangeJson), "{t}");
    }
    let two63 = SelectionRange::from_json(&json!({"anchor": 0, "head": 9223372036854775808.0f64}));
    assert_eq!(two63.map(|r| r.head()), Err(Error::InvalidSelectionRangeJson));
}

// covers: state.cm6.160.d1
// `conformance-change.jsonl:116`, `:117`: each number in the domain, the total beyond it; cm6 adds doubles and gives
// 18446744073709549568 (values.out "desc total exact"), which no Ferrum length holds: the reader's Err
#[test]
fn json_readers_return_err_for_a_total_beyond_isize_max() {
    let big = 9223372036854774784u64; // 2^63 - 1024, values.out "desc exact [0,9223372036854774784]"
    let d = ChangeDesc::from_json(&json!([0, big])).expect("one length in the domain");
    assert_eq!((d.length(), d.new_length()), (0, big as usize));
    for j in [json!([big, -1, big, -1]), json!([0, big, 0, big])] {
        assert_eq!(ChangeDesc::from_json(&j).expect_err("a total beyond isize::MAX"), Error::InvalidChangeDescJson);
    }
    assert_eq!(ChangeSet::from_json(&json!([big, big])).expect_err("a total"), Error::InvalidChangeSetJson);
    // the repro of `:116`: 1,025 sections of 2^53 - 1
    let sections: Vec<serde_json::Value> = (0..1025).flat_map(|_| [json!(9007199254740991u64), json!(-1)]).collect();
    let e = ChangeDesc::from_json(&serde_json::Value::Array(sections)).expect_err("a total beyond isize::MAX");
    assert_eq!(e, Error::InvalidChangeDescJson);
}

/// The message of `design.md` section 5 for a change description built in memory longer than `isize::MAX` (D17).
const CHANGE_TOO_LONG: &str = "A change cannot be longer than isize::MAX";

// covers: D17
// `src/change.rs` totals and `ChangeSet::of` (`:514` at 4fa03f8), `conformance-change.jsonl:127`, `:134`
#[test]
fn a_change_longer_than_isize_max_panics() {
    // values.out "mapDesc 2^62 exact": cm6's new length is 2^63
    let a = ChangeDesc::from_json(&json!([0, 1u64 << 62])).expect("in the domain");
    assert_eq!(panics(|| drop(a.map_desc(&a, false))), CHANGE_TOO_LONG);
    // a length given to `of` or `empty` beyond the bound
    assert_eq!(panics(|| drop(ChangeSet::of(ChangeSpec::List(vec![]), usize::MAX, None))), CHANGE_TOO_LONG);
    assert_eq!(panics(|| drop(ChangeSet::of(ChangeSpec::List(vec![]), 1 << 63, None))), CHANGE_TOO_LONG);
    assert_eq!(panics(|| drop(ChangeSet::empty(usize::MAX))), CHANGE_TOO_LONG);
    // at the bound: values.out "empty 2^63 mapPos 0" gives 0
    let e = ChangeSet::empty(isize::MAX as usize);
    assert_eq!((e.length(), e.map_pos(0, -1)), (isize::MAX as usize, 0));
}

// covers: D17
// `conformance-change.jsonl:134`: a range end beyond the document throws cm6's message, its numbers Ferrum's. The rest
// of `state.ChangeSet^of.B6` is asserted by compared fixtures (`target/replay/ferrum-state/report.jsonl`, `equal`):
// from > to by `change:F0280`, a `to` beyond the length by `F0282` and `F0283` (`{from: 6}`, which changes nothing),
// and a `to` equal to the length accepted by `F0299`, `F5007` and `F5021` (`conformance-change.jsonl:290`). The
// replay leaves out `F0281` (a negative `from`) and `F0284` (a fractional one), by type (D12), and `F6074`, whose
// `from` falls inside a character (D1, `char`): none of them is an input of Ferrum's
#[test]
fn of_with_a_range_beyond_the_document_panics_for_every_bound() {
    // values.out "of 0..2^64 len 5", "of 2^64 len 5", "of 2^64 insert len 5"
    let m = usize::MAX;
    let of = |from: usize, to: Option<usize>, insert: Option<&str>| {
        drop(ChangeSet::of(ChangeSpec::Change { from, to, insert: insert.map(Into::into) }, 5, None))
    };
    assert_eq!(panics(|| of(0, Some(m), None)), format!("Invalid change range 0 to {m} (in doc of length 5)"));
    assert_eq!(panics(|| of(m, None, None)), format!("Invalid change range {m} to {m} (in doc of length 5)"));
    assert_eq!(panics(|| of(m, None, Some("x"))), format!("Invalid change range {m} to {m} (in doc of length 5)"));
    let h = 1usize << 63;
    assert_eq!(panics(|| of(0, Some(h), None)), format!("Invalid change range 0 to {h} (in doc of length 5)"));
}

// covers: state.ChangeDesc.mapPos.B6, D17
// `conformance-change.jsonl:120`, `:124`. Of `state.ChangeDesc.touchesRange.B2` it asserts D17's class of bounds; its
// edge rules are asserted by the compared fixtures `change:F0207` to `F0215` (`conformance-change.jsonl:291`)
#[test]
fn map_pos_and_touches_range_take_every_bound() {
    let d = ChangeDesc::from_json(&json!([2, -1, 2, 3, 2, -1])).expect("sections");
    // values.out "mapPos 2^64", "mapPos 2^63": cm6's message, the position Ferrum's (D17 keeps D13's panic)
    for pos in [usize::MAX, 1 << 63] {
        let message = panics(|| {
            d.map_pos(pos, -1);
        });
        assert_eq!(message, format!("Position {pos} is out of range for changeset of length 6"));
    }
    // values.out "touchesRange 0 2^64", "touchesRange 0 6", "touchesRange 7 2^64"
    assert_eq!(d.touches_range(0, usize::MAX), TouchesRange::True);
    assert_eq!(d.touches_range(0, 1 << 63), TouchesRange::True);
    assert_eq!(d.touches_range(0, 6), TouchesRange::True);
    assert_eq!(d.touches_range(7, usize::MAX), TouchesRange::False);
}

/// The document after deleting 0..6 of "onetwo" under a change filter that gives `ranges`.
fn filtered_doc(ranges: Vec<(usize, usize)>) -> String {
    let filter = EditorState::CHANGE_FILTER
        .of(ByAddress::new(Arc::new(move |_: &Transaction| ChangeFilterOutput::Ranges(ranges.clone()))));
    let state = EditorState::create(EditorStateConfig {
        doc: "onetwo".into(),
        extensions: vec![filter].into(),
        ..EditorStateConfig::default()
    });
    let changes = ChangeSpec::Change { from: 0, to: Some(6), insert: None };
    state.update(&[TransactionSpec { changes, ..TransactionSpec::default() }]).state().doc().to_string()
}

// covers: state.EditorState^changeFilter.B8, D17
// `conformance-change.jsonl:130`, `:131`: a filter's range bounds compare as the numbers they are
#[test]
fn a_change_filter_range_takes_every_bound() {
    // values.out "filter [0,18446744073709552000]", "filter [0,6]", "filter [2,18446744073709552000]",
    // "filter [18446744073709552000,18446744073709552000,0,6]"
    assert_eq!(filtered_doc(vec![(0, usize::MAX)]), "onetwo");
    assert_eq!(filtered_doc(vec![(0, 6)]), "onetwo");
    assert_eq!(filtered_doc(vec![(2, usize::MAX)]), "etwo");
    assert_eq!(filtered_doc(vec![(usize::MAX, usize::MAX), (0, 6)]), "");
}

// ---- Q167: compose meets an unchanged section of length 0 -----------------------------------------------------------
//
// `docs/decisions/ferrum-state.md` "Q165 to Q167, and three readings after I1a". Values from
// `docs/parity/ferrum-state/written/values.ts`, each named by the label of its line in `values.out`; where cm6 throws,
// the line holds the class and message `tryIt` gives. The documents are ASCII, so every position in bytes (D1) is the
// number cm6 gives in UTF-16 units.

// covers: state.cm6.156.d2
// The `mapSet` half of the decision (`map` and `map_desc` of such operands) is asserted by the compared fixtures
// `change:F5452` to `F5455` and `F5458` (`conformance-change.jsonl:282`).
// Q167: `composeSets` (`mirrors/cm6/state/src/change.ts:508-509`) throws although the lengths are equal, where it meets
// an unchanged section of length 0, which only the readers build; `compose` returns `this` when the other set is
// empty (`:97`, `:238`). `compose_desc` is the description's, reached from a set through `Deref` as cm6's set inherits
// it; its result is a description in both.
#[test]
fn compose_with_an_unchanged_section_of_length_0_panics_although_the_lengths_are_equal() {
    let set = |j: serde_json::Value| ChangeSet::from_json(&j).expect("change JSON cm6 accepts");
    // values.out "Q167 lengths [5,0] [[5,\"x\"]]", "Q167 lengths [[2,\"a\"],3,0] [[1,\"z\"],3]"
    for (a, b, len) in [(json!([5, 0]), json!([[5, "x"]]), 5), (json!([[2, "a"], 3, 0]), json!([[1, "z"], 3]), 4)] {
        let (a, b) = (set(a), set(b));
        assert_eq!((a.new_length(), b.length()), (len, len));
        // values.out "Q167 compose [5,0] [[5,\"x\"]]", "Q167 compose [[2,\"a\"],3,0] [[1,\"z\"],3]"
        assert_eq!(panics(|| drop(a.compose(&b))), MISMATCHED);
        // values.out "Q167 desc composeDesc [5,0] [[5,\"x\"]]", "Q167 desc composeDesc [[2,\"a\"],3,0] [[1,\"z\"],3]"
        assert_eq!(panics(|| drop(a.desc().compose_desc(&b.desc()))), MISMATCHED);
        assert_eq!(panics(|| drop(a.compose_desc(&b))), MISMATCHED);
    }
    // values.out "Q167 lengths [5,0] [5]", "Q167 lengths [5] [5,0]"
    for (a, b) in [(json!([5, 0]), json!([5])), (json!([5]), json!([5, 0]))] {
        let (a, b) = (set(a), set(b));
        assert_eq!((a.new_length(), b.length()), (5, 5));
        // values.out "Q167 compose [5,0] [5]", "Q167 compose [5] [5,0]"
        assert_eq!(a.compose(&b).to_json(), json!([5, 0]));
        // values.out "Q167 desc composeDesc [5,0] [5]", "Q167 desc composeDesc [5] [5,0]"
        assert_eq!(a.desc().compose_desc(&b.desc()).to_json(), json!([5, -1, 0, -1]));
        assert_eq!(a.compose_desc(&b).to_json(), json!([5, -1, 0, -1]));
    }
}

// ---- conformance step 5 (e) W5, Q173: compose cuts a character the set inserts (D1) --------------------------------
//
// cm6 slices the inserted text in UTF-16 units and keeps a lone surrogate (`state.ChangeSet.compose.B3`); in bytes the
// cut falls inside a `char`, D1's precondition. The values are the decision's (`docs/decisions/ferrum-state.md` "Q172
// and Q173", part "Q173. Decision"), with no cm6 counterpart: the message of `design.md` section 5, its position the
// cut in the document `other` starts in, which is the document the set produces, and the first in document order when
// both ends of a kept piece are inside characters. Each test asserts one D1 case of `state.ChangeSet.compose.B3`; the
// behavior is asserted whole by its compared fixtures (`change:F0357` to `F0359`, `F5042`; `conformance-change.jsonl:278`
// to `:281`).

/// `ChangeSet.of(spec, length)` of one change.
fn change_of(from: usize, to: Option<usize>, insert: Option<&str>, length: usize) -> ChangeSet {
    ChangeSet::of(ChangeSpec::Change { from, to, insert: insert.map(Into::into) }, length, None)
}

// covers: D1
// Q173: "é" inserted at 1 of "a"; `other` deletes its second byte, keeping its first: the kept piece ends at 2, inside
// "é" in "aé". The probe of the decision.
#[test]
fn compose_panics_where_other_deletes_part_of_a_character_the_set_inserts() {
    let (start, inserted) = ("a", "é");
    let produced = format!("{start}{inserted}");
    let inside = start.len() + 1;
    assert!(!produced.is_char_boundary(inside));
    let set = change_of(start.len(), None, Some(inserted), start.len());
    let other = change_of(inside, Some(produced.len()), None, produced.len());
    assert_eq!(panics(|| drop(set.compose(&other))), in_document(inside));
}

// covers: D1
// Q173: `other` inserts "z" inside the "é" the set inserted: both pieces kept of "é" are cut at the same position.
#[test]
fn compose_panics_where_other_inserts_inside_a_character_the_set_inserts() {
    let (start, inserted) = ("a", "é");
    let produced = format!("{start}{inserted}");
    let inside = start.len() + 1;
    let set = change_of(start.len(), None, Some(inserted), start.len());
    let other = change_of(inside, None, Some("z"), produced.len());
    assert_eq!(panics(|| drop(set.compose(&other))), in_document(inside));
}

// covers: D1
// Q173: "😀" inserted at 1 of "ab"; `other` deletes 1..2, its first byte: the kept piece of "😀" starts inside it, at
// 2, and ends on its end, a boundary. The position is the start of the kept piece.
#[test]
fn compose_panics_at_the_start_of_a_kept_piece_that_begins_inside_an_inserted_character() {
    let (start, at, inserted) = ("ab", "a".len(), "😀");
    let produced = format!("a{inserted}b");
    let inside = at + 1;
    assert!(!produced.is_char_boundary(inside) && produced.is_char_boundary(at + inserted.len()));
    let set = change_of(at, None, Some(inserted), start.len());
    let other = change_of(at, Some(inside), None, produced.len());
    assert_eq!(panics(|| drop(set.compose(&other))), in_document(inside));
}

// covers: D1
// Q173, where the condition ends: the cut is inside a character of the start document ("é"), not of a text the set
// inserts, so `compose` holds no text to cut and returns; the set's positions wait for `apply` to meet the document.
#[test]
fn compose_returns_where_other_cuts_a_character_of_the_start_document() {
    let start = "é";
    let inside = 1;
    assert!(!start.is_char_boundary(inside));
    let set = change_of(start.len(), None, Some("x"), start.len());
    let other = change_of(inside, Some(start.len()), None, start.len() + "x".len());
    let composed = set.compose(&other);
    assert_eq!(composed.to_json(), json!([inside, [start.len() - inside], [0, "x"]]));
}

// ---- conformance step 5 (g′) W9a: the checks of unit `change`, Q184 and Q187 ---------------------------------------
//
// Values from `docs/parity/ferrum-state/written/values.ts`, each named by the label of its line in `values.out`. The
// numbers at 2^63 - 1024 are doubles cm6 holds exactly; 2^63 - 1 is not, and where cm6 rounds it the expected value is
// D17's exact integer.

// covers: state.cm6.160.d1
// `conformance-change.jsonl:288`, `:275` (mutant `src/change.rs:901:53`): a deletion section beside a large total. Its
// deleted length counts in the length, not in the new length, so each total is 2^63 - 1024, in the domain
#[test]
fn change_desc_from_json_with_a_deletion_beside_a_large_total() {
    let big = 9223372036854774784u64; // 2^63 - 1024
    // values.out "W9a desc exact [2^63-1024,0,0,2^63-1024]"
    let d = ChangeDesc::from_json(&json!([big, 0, 0, big])).expect("each total in the domain");
    assert_eq!((d.length(), d.new_length()), (big as usize, big as usize));
}

// covers: D17
// `conformance-change.jsonl:289`: `ChangeSet::of` whose new length passes `isize::MAX` although its length does not,
// and the set's own `map` at the bound and one past it (`a_change_longer_than_isize_max_panics` runs `map_desc`)
#[test]
fn of_and_map_whose_new_length_passes_isize_max_panic() {
    let max = isize::MAX as usize;
    // values.out "W9a of insert x at 0 len 2^63-1": cm6 gives a set of length and new length 2^63 (both rounded)
    let x = ChangeSpec::Change { from: 0, to: None, insert: Some("x".into()) };
    assert_eq!(panics(|| drop(ChangeSet::of(x, max, None))), CHANGE_TOO_LONG);
    // values.out "W9a set map insert 1023 at 0 over [0,2^63-1024]", "… 1024 …": cm6 gives new length 2^63 for both,
    // where 2^63 - 1024 + 1023 is `isize::MAX` exactly, and 2^63 - 1024 + 1024 is past it
    let big = 9223372036854774784usize;
    let over = ChangeDesc::from_json(&json!([0, big])).expect("in the domain");
    let inserting = |n: usize| change_of(0, None, Some(&"x".repeat(n)), 0);
    let at_bound = inserting(max - big).map(&over, false);
    assert_eq!((at_bound.length(), at_bound.new_length()), (big, max));
    assert_eq!(panics(|| drop(inserting(max - big + 1).map(&over, false))), CHANGE_TOO_LONG);
}

// `conformance-change.jsonl:276` (`src/change.rs:534`): the set's own `iter_changed_ranges` on sets that hold their
// texts, C2r's three sets on a document of 6, gives cm6's calls
#[test]
fn iter_changed_ranges_on_a_set_that_holds_its_texts() {
    let ch = |from: usize, to: Option<usize>, insert: Option<&str>| ChangeSpec::Change {
        from,
        to,
        insert: insert.map(Into::into),
    };
    let sets = [
        ("one", ch(1, Some(3), Some("xyz"))),
        ("two", ChangeSpec::List(vec![ch(0, None, Some("a")), ch(1, Some(2), Some("")), ch(3, Some(5), Some("bc"))])),
        ("adjacent", ChangeSpec::List(vec![ch(1, Some(2), Some("p")), ch(2, Some(4), None)])),
    ];
    // values.out "W9a set iterChangedRanges <label> <individual>"
    let expected = [
        (vec![(1, 3, 1, 4)], vec![(1, 3, 1, 4)]),
        (vec![(0, 0, 0, 1), (1, 2, 2, 2), (3, 5, 3, 5)], vec![(0, 0, 0, 1), (1, 2, 2, 2), (3, 5, 3, 5)]),
        (vec![(1, 4, 1, 2)], vec![(1, 2, 1, 2), (2, 4, 2, 2)]),
    ];
    for ((label, spec), (joined, individual)) in sets.into_iter().zip(expected) {
        let set = ChangeSet::of(spec, 6, None);
        for (flag, want) in [(false, &joined), (true, &individual)] {
            let mut calls = Vec::new();
            set.iter_changed_ranges(|fa, ta, fb, tb| calls.push((fa, ta, fb, tb)), flag);
            assert_eq!(&calls, want, "{label} {flag}");
        }
    }
}

// covers: D17
// Q187 (`docs/decisions/ferrum-state.md` "Q186 and Q187"), P2's case E: `of` builds the insertion alone on a document of
// `isize::MAX - 2`, a part whose new length passes the bound, before it composes the deletion; the set it would return
// is within it. values.out "W9a Q187 E [insert abc at 5, delete 0..10] len 2^63-3": cm6 gives a set (in doubles)
#[test]
fn of_panics_where_a_part_it_builds_alone_passes_isize_max() {
    let spec = ChangeSpec::List(vec![
        ChangeSpec::Change { from: 5, to: None, insert: Some("abc".into()) },
        ChangeSpec::Change { from: 0, to: Some(10), insert: None },
    ]);
    assert_eq!(panics(|| drop(ChangeSet::of(spec, isize::MAX as usize - 2, None))), CHANGE_TOO_LONG);
}

// covers: D17
// Q187 (`docs/decisions/ferrum-state.md`), the case C2r found, its spec built here by the test: a deletion of the
// whole document of `isize::MAX`, then an insertion at 0, which starts before the end of the deletion and so begins a
// part of its own. values.out "W9a Q187 C2r [delete 0..2^63-1, insert x at 0] len 2^63-1": cm6 gives new length 1
#[test]
fn of_panics_where_a_part_after_a_deletion_of_the_whole_document_passes_isize_max() {
    let max = isize::MAX as usize;
    let spec = ChangeSpec::List(vec![
        ChangeSpec::Change { from: 0, to: Some(max), insert: None },
        ChangeSpec::Change { from: 0, to: None, insert: Some("x".into()) },
    ]);
    assert_eq!(panics(|| drop(ChangeSet::of(spec, max, None))), CHANGE_TOO_LONG);
}

// covers: D17
// Q187, the decision's case: two insertions each within the bound alone, whose composition passes it before the
// deletion is composed. values.out "W9a Q187 decision [insert ab at 5, insert ab at 3, delete 0..10] len 2^63-3"
#[test]
fn of_panics_where_the_parts_composed_up_to_a_later_part_pass_isize_max() {
    let spec = ChangeSpec::List(vec![
        ChangeSpec::Change { from: 5, to: None, insert: Some("ab".into()) },
        ChangeSpec::Change { from: 3, to: None, insert: Some("ab".into()) },
        ChangeSpec::Change { from: 0, to: Some(10), insert: None },
    ]);
    assert_eq!(panics(|| drop(ChangeSet::of(spec, isize::MAX as usize - 2, None))), CHANGE_TOO_LONG);
}

/// The message of `design.md` section 5 for a text built in memory longer than `isize::MAX` bytes (D17).
const TEXT_TOO_LONG: &str = "A text cannot be longer than isize::MAX bytes";

/// The text of P1's probe for Q184, built here: one line of 2^31 bytes between two empty lines, appended to itself until it is longer than `isize::MAX / 2 + 1` (31 times, 2^62 + 2^32 bytes). Its
/// subtrees are shared, so it holds in a few GB; both ignored tests of this file read the one copy. cm6 holds no such
/// text (values.out "append doubled fails at step"), so every value of those tests is D17's.
static BIG: LazyLock<Text> = LazyLock::new(|| {
    let mut t = Text::of(&["", &"x".repeat(1 << 31), ""]);
    while t.len() <= isize::MAX as usize / 2 + 1 {
        t = t.append(&t);
    }
    t
});

// covers: D17
// Q184 (`docs/decisions/ferrum-state.md` "Q184, Q185 and C4's race" 2 and 4), `conformance-text.jsonl:316` to `:320`:
// `apply` replaces change by change, so a set whose length and new length are within `isize::MAX` panics when the
// document between two of its changes passes it, and applies when that document is exactly `isize::MAX` long
#[test]
#[ignore = "needs about 7 GB of memory; run in a release build"]
fn apply_past_isize_max_between_two_changes_panics_needs_7_gb() {
    let t = &*BIG;
    let len = t.len();
    let max = isize::MAX as usize;
    let insert_then_delete = |inserted: &Text| {
        let spec = ChangeSpec::List(vec![
            ChangeSpec::Change { from: 0, to: None, insert: Some(TextSpec::Text(inserted.clone())) },
            ChangeSpec::Change { from: 1, to: Some(len), insert: None },
        ]);
        ChangeSet::of(spec, len, None)
    };
    // between the two changes: `t` and an inserted text of `isize::MAX - len`, a prefix of `t` ending at the start of a
    // line (no part of the long line is copied) and seven bytes
    let seven = Text::of(&["1234567"]);
    let prefix = max - len - seven.len();
    assert_eq!(t.line_at(prefix).from(), prefix);
    let inserted = t.slice(0, prefix).append(&seven);
    let set = insert_then_delete(&inserted);
    assert!(set.length() <= max && set.new_length() <= max);
    let applied = set.apply(t);
    // the inserted text, then the first byte of `t`, a line break
    assert_eq!((applied.len(), applied.lines()), (inserted.len() + 1, inserted.lines() + 1));
    assert_eq!(applied.slice_string(applied.len() - 8, applied.len(), "\n"), "1234567\n");
    // past it: `t` inserted before itself
    let set = insert_then_delete(t);
    assert!(set.length() <= max && set.new_length() <= max);
    assert_eq!(panics(|| drop(set.apply(t))), TEXT_TOO_LONG);
}

// covers: D17
// `conformance-change.jsonl:277` (`src/change.rs:916`): `of` with two insertions of a text longer than
// `isize::MAX / 2` at one position joins their lengths into one section, past the bound (the case of C2r's probe,
// built here by the test from `BIG`)
#[test]
#[ignore = "needs about 7 GB of memory; run in a release build"]
fn of_with_two_insertions_past_isize_max_at_one_position_panics_needs_7_gb() {
    let t = &*BIG;
    let insert = || ChangeSpec::Change { from: 0, to: None, insert: Some(TextSpec::Text(t.clone())) };
    let spec = ChangeSpec::List(vec![insert(), insert()]);
    assert_eq!(panics(|| drop(ChangeSet::of(spec, 0, None))), CHANGE_TOO_LONG);
}

// ---- improvement delta step 3, batch A: the clauses of `state.imp.019` no fixture holds ----------------------------

// covers: state.imp.019
// The limit of the check: `invert` refuses a document whose length is not the set's (the row's `better`), so a wrong
// document of the set's length passes it. The set `{from: 1, to: 3, insert: "Z"}` of length 4, built for "abcd",
// inverted against "wxyz". Values: `docs/parity/ferrum-state/written/invert-wrong-document.ts` on the patched cm6,
// `invert-wrong-document.out`, "invert against wxyz" => {"inverse":[1,[1,"xy"],1],"applied":"axyd"}; plain cm6 gives
// the same (`invert-wrong-document-plain.out`). The texts are ASCII, so the offsets are the bytes (D1).
#[test]
fn invert_against_a_wrong_document_of_the_set_s_length_is_not_refused() {
    let set = ChangeSet::of(ChangeSpec::Change { from: 1, to: Some(3), insert: Some("Z".into()) }, 4, None);
    let wrong = Text::of(&["wxyz"]);
    assert_eq!(wrong.len(), set.length());
    let inverse = set.invert(&wrong);
    assert_eq!(inverse.to_json(), json!([1, [1, "xy"], 1]));
    // the inverse applied to the set's own output, "abcd" changed by the set, puts back the wrong document's text
    assert_eq!(inverse.apply(&set.apply(&Text::of(&["abcd"]))).to_string(), "axyd");
}

// covers: state.imp.019
// The unit of the check (Q203): it compares byte lengths (D1). Its values are the row's condition applied in bytes, from
// `docs/decisions/ferrum-state.md` "Q203", not from a script: no cm6 run builds the case, since a set built over "é" (2
// bytes, 1 UTF-16 unit) inverted against "a" (1 byte, 1 unit) or "ab" (2 bytes, 2 units) is a set built on one
// document and inverted against another, which the replayer's conversion cannot produce. Against "a" the lengths
// differ in bytes and `invert` panics with the row's message; against "ab" they are equal in bytes and it returns the
// inverse that inserts "ab".
#[test]
fn invert_compares_the_byte_lengths_of_the_set_and_the_document() {
    let e = "é";
    let set = ChangeSet::of(ChangeSpec::Change { from: 0, to: Some(e.len()), insert: None }, e.len(), None);
    let (short, equal) = (Text::of(&["a"]), Text::of(&["ab"]));
    assert_eq!((set.length(), short.len(), equal.len()), (2, 1, 2));
    // Q203: "Change set of length 2 cannot be inverted against a document of length 1"
    assert_eq!(
        panics(|| drop(set.invert(&short))),
        format!(
            "Change set of length {} cannot be inverted against a document of length {}",
            set.length(),
            short.len()
        )
    );
    let inverse = set.invert(&equal);
    assert_eq!(inverse.to_json(), json!([[0, "ab"]]));
    assert_eq!(inverse.apply(&set.apply(&Text::of(&[e]))).to_string(), "ab");
}

// ---- the improvement `state.imp.018`: `as_json`, a view cm6 lacks -------------------------------------------------

/// The inputs of the fixtures of `ChangeDesc.toJSON` (`item_id` `state.cm6.159`) in
/// `docs/parity/ferrum-state/fixtures/change.jsonl`: each id with its description's sections (the description the
/// fixture builds, read here by `ChangeDesc::from_json`, which gives back the same sections).
fn to_json_descs() -> Vec<(&'static str, ChangeDesc)> {
    let desc = |sections: serde_json::Value| ChangeDesc::from_json(&sections).expect("the sections of a description");
    vec![("F0228", desc(json!([3, -1, 0, 2, 1, 0]))), ("F0229", desc(json!([])))]
}

/// `{from, to, insert}` of a fixture's change, `to` and `insert` absent where the fixture leaves them out.
fn fixture_change(from: usize, to: Option<usize>, insert: Option<&str>) -> ChangeSpec {
    ChangeSpec::Change { from, to, insert: insert.map(Into::into) }
}

/// The inputs of the fixtures of `ChangeSet.toJSON` (`item_id` `state.cm6.144`) in the same file: each id with the set
/// `ChangeSet::of(of, length, lineSep)` builds. Every position lies before any non-ASCII character of the fixture, so
/// cm6's UTF-16 offsets are the bytes (D1).
fn to_json_sets() -> Vec<(&'static str, ChangeSet)> {
    vec![
        (
            "F0325",
            ChangeSet::of(
                ChangeSpec::List(vec![
                    fixture_change(1, None, Some("ab")),
                    fixture_change(2, Some(3), None),
                    fixture_change(4, Some(5), Some("c\nd")),
                ]),
                6,
                None,
            ),
        ),
        ("F0326", ChangeSet::of(ChangeSpec::List(vec![]), 4, None)),
        ("F0327", ChangeSet::of(ChangeSpec::List(vec![]), 0, None)),
        ("F0328", ChangeSet::of(fixture_change(0, None, Some("x\r\ny 😀")), 1, None)),
        ("F0329", ChangeSet::of(fixture_change(1, None, Some("\n")), 1, None)),
        ("F6113", ChangeSet::of(fixture_change(0, None, Some("x\ry")), 0, None)),
        ("F6114", ChangeSet::of(fixture_change(0, None, Some("x y\r\nz")), 0, Some(" "))),
    ]
}

/// The ids of the fixtures of `docs/parity/ferrum-state/fixtures/change.jsonl` whose `item_id` is `item`.
fn fixture_ids(item: &str) -> Vec<String> {
    let path =
        std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../docs/parity/ferrum-state/fixtures/change.jsonl");
    let text = std::fs::read_to_string(&path).unwrap_or_else(|e| panic!("cannot read {}: {e}", path.display()));
    text.lines()
        .map(|line| serde_json::from_str::<serde_json::Value>(line).expect("a fixture is a JSON line"))
        .filter(|f| f["item_id"] == item)
        .map(|f| f["id"].as_str().expect("a fixture has an id").to_string())
        .collect()
}

// passes against the skeleton: a helper of this file; the lists above are every fixture of the two items, and each
// set and description holds the input of its fixture (the fixture's recorded `json`)
#[test]
fn helper_lists_the_inputs_of_every_fixture_of_to_json() {
    let ids = |list: Vec<&str>| list.into_iter().map(String::from).collect::<Vec<String>>();
    assert_eq!(fixture_ids("state.cm6.159"), ids(to_json_descs().iter().map(|(id, _)| *id).collect()));
    assert_eq!(fixture_ids("state.cm6.144"), ids(to_json_sets().iter().map(|(id, _)| *id).collect()));
    let descs: Vec<serde_json::Value> = to_json_descs().iter().map(|(_, d)| d.to_json()).collect();
    assert_eq!(descs, [json!([3, -1, 0, 2, 1, 0]), json!([])]);
    let sets: Vec<serde_json::Value> = to_json_sets().iter().map(|(_, s)| s.to_json()).collect();
    assert_eq!(
        sets,
        [
            json!([1, [0, "ab"], 1, [1], 1, [1, "c", "d"], 1]),
            json!([4]),
            json!([]),
            json!([[0, "x", "y 😀"], 1]),
            json!([1, [0, "", ""]]),
            json!([[0, "x", "y"]]),
            json!([[0, "x", "y\r\nz"]]),
        ]
    );
}

// covers: state.imp.018
// ferrum-only: cm6 has no `as_json` (the row's `note`, N18): its text, written by `serde_json::to_string`, is that of
// `to_json` byte for byte, on the input of every fixture of `ChangeDesc.toJSON` and `ChangeSet.toJSON` (the lists
// of `to_json_descs` and `to_json_sets`, checked against the fixture file by
// `helper_lists_the_inputs_of_every_fixture_of_to_json`). No script gives these values: what is compared is two
// functions of Ferrum's, and `to_json`'s value is the one the replay compares with cm6's (`state.ChangeDesc.toJSON.B1`,
// `state.ChangeSet.toJSON.B1`).
#[test]
fn as_json_writes_the_text_of_to_json() {
    for (id, desc) in to_json_descs() {
        let text = serde_json::to_string(&desc.to_json()).expect("the JSON of a description");
        assert_eq!(serde_json::to_string(&desc.as_json()).expect("the view of a description"), text, "{id}");
    }
    for (id, set) in to_json_sets() {
        let text = serde_json::to_string(&set.to_json()).expect("the JSON of a set");
        assert_eq!(serde_json::to_string(&set.as_json()).expect("the view of a set"), text, "{id}");
        // the set's description (`ChangeSet::desc`), which writes the sections without the inserted text
        let desc = set.desc();
        let text = serde_json::to_string(&desc.to_json()).expect("the JSON of a description");
        assert_eq!(serde_json::to_string(&desc.as_json()).expect("the view of a description"), text, "{id} desc");
    }
}

/// The lines `"0"` to `"<n - 1>"` joined with "\n": an inserted text of `n` lines.
fn numbered_lines(n: usize) -> String {
    (0..n).map(|i| i.to_string()).collect::<Vec<String>>().join("\n")
}

// passes against the skeleton: a helper of this file; it builds a string
#[test]
fn helper_numbered_lines_gives_n_lines() {
    assert_eq!(numbered_lines(1), "0");
    assert_eq!(numbered_lines(3), "0\n1\n2");
    assert_eq!(numbered_lines(1_100).split('\n').count(), 1_100);
}

/// The shape of `Text::of` of the lines of `numbered_lines(n)`, which is the text a set holds for that insertion
/// (`mirrors/cm6/state/src/change.ts:335`): whether it is a node, whether a child of it is a node, its number of
/// children; the fields `inserted-text-shape.out` prints.
fn inserted_shape(n: usize) -> (bool, bool, usize) {
    let text = numbered_lines(n);
    let lines: Vec<&str> = text.split('\n').collect();
    let doc = Text::of(&lines);
    match doc.children() {
        None => (false, false, 0),
        Some(children) => (true, children.iter().any(|c| c.children().is_some()), children.len()),
    }
}

/// Sets of a document of 10 characters ("0123456789", ASCII, so cm6's offsets are the bytes, D1), each with its name:
/// one holding each kind of section alone, one holding every kind, and insertions whose text is a node of the text tree
/// whose children are leaves (100 and 1,100 lines) and one whose children are nodes (2,048 lines), as
/// `inserted_shape` shows in `as_json_writes_the_lengths_and_values_of_to_json`.
fn as_json_sets() -> Vec<(String, ChangeSet)> {
    let of = |changes: Vec<ChangeSpec>| ChangeSet::of(ChangeSpec::List(changes), 10, None);
    let (hundred, eleven_hundred) = (numbered_lines(100), numbered_lines(1_100));
    let two_thousand_and_forty_eight = numbered_lines(2_048);
    vec![
        ("unchanged".to_string(), of(vec![])),
        ("a deletion".to_string(), of(vec![fixture_change(2, Some(4), None)])),
        ("a replacement of one line".to_string(), of(vec![fixture_change(2, Some(4), Some("x"))])),
        ("a replacement of two lines".to_string(), of(vec![fixture_change(2, Some(4), Some("x\ny"))])),
        ("a replacement of three lines".to_string(), of(vec![fixture_change(2, Some(4), Some("x\ny\nz"))])),
        ("an insertion of one line".to_string(), of(vec![fixture_change(5, None, Some("w"))])),
        (
            "every kind".to_string(),
            of(vec![
                fixture_change(1, Some(2), None),
                fixture_change(3, Some(4), Some("x")),
                fixture_change(5, Some(6), Some("x\ny")),
                fixture_change(7, Some(9), Some("x\ny\nz")),
            ]),
        ),
        ("a replacement of 100 lines".to_string(), of(vec![fixture_change(2, Some(4), Some(&hundred))])),
        ("an insertion of 1,100 lines".to_string(), of(vec![fixture_change(5, None, Some(&eleven_hundred))])),
        (
            "100 and 1,100 lines".to_string(),
            of(vec![fixture_change(0, None, Some(&eleven_hundred)), fixture_change(4, Some(9), Some(&hundred))]),
        ),
        (
            "an insertion of 2,048 lines".to_string(),
            of(vec![fixture_change(5, None, Some(&two_thousand_and_forty_eight))]),
        ),
    ]
}

// covers: state.imp.018
// ferrum-only: cm6 has no `as_json` (the row's `note`, N18). Its `Serialize` is read by every serde format, and the
// row's `reference` holds that every length a sequence or map of it announces equals the elements it writes and that
// what it writes is what `to_json`'s `Value` writes (Q221, VB-3 and VB-4 of `docs/parity/ferrum-state/verification.md`):
// JSON text ignores the announced length, a binary format writes it. `recorder::record` records both, failing on an
// announced length other than the elements received; the expected tree is `to_json`'s, the value the replay compares
// with cm6's (`state.ChangeDesc.toJSON.B1`, `state.ChangeSet.toJSON.B1`), so no script gives it. On sets holding an
// unchanged part, a deletion, and replacements of one, two and three lines, on inserted texts that are nodes of the
// text tree, and on the description of each; and the text of `serde_json::to_string`, which
// `as_json_writes_the_text_of_to_json` holds on the fixtures' inputs, none of which inserts more than 32 lines.
// The shapes of the inserted texts: `inserted-text-shape.out`, the labels "100 lines", "1100 lines" and "2048 lines"
// (D2: Ferrum's tree has cm6's shape). The card of the step and Q221 name 1,100 lines as a node of nodes; cm6 makes a
// node of 35 leaves of it, and a node of nodes from 2,048 lines on ("2047 lines", "2048 lines"), so both are here.
#[test]
fn as_json_writes_the_lengths_and_values_of_to_json() {
    fn recorded<T: serde::Serialize>(what: &str, value: &T) -> recorder::Rec {
        recorder::record(value).unwrap_or_else(|e| panic!("{what}: {e}"))
    }
    // {"node":true,"nodeOfNodes":false,"children":4}
    assert_eq!(inserted_shape(100), (true, false, 4), "100 lines");
    // {"node":true,"nodeOfNodes":false,"children":35}
    assert_eq!(inserted_shape(1_100), (true, false, 35), "1,100 lines");
    // {"node":true,"nodeOfNodes":true,"children":32}
    assert_eq!(inserted_shape(2_048), (true, true, 32), "2,048 lines");
    for (name, set) in as_json_sets() {
        assert_eq!(recorded(&name, &set.as_json()), recorded(&name, &set.to_json()), "{name}");
        let text = serde_json::to_string(&set.to_json()).expect("the JSON of a set");
        assert_eq!(serde_json::to_string(&set.as_json()).expect("the view of a set"), text, "{name}");
        let desc = set.desc();
        assert_eq!(recorded(&name, &desc.as_json()), recorded(&name, &desc.to_json()), "{name} desc");
        let text = serde_json::to_string(&desc.to_json()).expect("the JSON of a description");
        assert_eq!(serde_json::to_string(&desc.as_json()).expect("the view of a description"), text, "{name} desc");
    }
}

// ---- threading (D6)-------------------------------------------------------------------------------------------------

fn send_sync<T: Send + Sync>() {}

// passes against the skeleton: a property of the types the skeleton declares, checked when the test compiles
#[test]
fn the_value_types_of_the_unit_are_send_and_sync() {
    send_sync::<ChangeDesc>();
    send_sync::<ChangeSet>();
    send_sync::<ChangeSpec>();
    send_sync::<MapMode>();
    send_sync::<TouchesRange>();
    send_sync::<SelectionRange>();
    send_sync::<EditorSelection>();
    send_sync::<SelectionSpec>();
}
