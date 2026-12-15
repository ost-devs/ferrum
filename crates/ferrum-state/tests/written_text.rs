//! The written tests of unit `text` (`docs/parity/ferrum-state/plan.md` "Ported tests and written tests"): what no
//! fixture can show. The deviations of the unit whose fixtures the replayer leaves out (`state.cm6.212.d1`,
//! `state.cm6.216.d1`, `state.cm6.229.d1`); a position that is not on a `char` boundary panics in every function of
//! the unit that takes one (D1); every panic of Ferrum's own with its message of `design.md` section 5, "Panics of
//! Ferrum's own", compared whole; the `IntoIterator` of `&Text` and of `TextIterator` (N8); `Text::is_char_boundary`;
//! the unit's public value types are `Send + Sync` (D6); D17's bounds, with the values of
//! `docs/parity/ferrum-state/written/values.ts` (each test names the label of its output line in `values.out`); the
//! tests of the improvement `state.imp.001` (`docs/parity/ferrum-state/raw/improvements.jsonl`): the standard's
//! `GraphemeBreakTest` and the columns around a tab, with the values of its reference; the clauses of the improvement
//! `state.imp.016` no fixture holds (a partial cursor's skip and a range beyond the document), with the values of its
//! reference. Improvement delta step 4a, run TF: a partial cursor at the end of a document longer than `isize::MAX / 2`,
//! with the values of `state.imp.016`'s reference.
//!
//! Positions are bytes (D1); every expected position is computed from the text beside it. A panic is asserted with a
//! message other than the one of `todo!()`, so that no test passes while its function is unwritten.

use std::panic::{AssertUnwindSafe, catch_unwind};

use ferrum_state::{
    CharCategory, IterDirection, Line, Text, TextSpec, code_point_at, count_column, find_cluster_break, find_column,
    try_find_column,
};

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

/// The messages of `docs/parity/ferrum-state/design.md` section 5, "Panics of Ferrum's own", positions in bytes (D1).
fn in_document(pos: usize) -> String {
    format!("Position {pos} is not on a character boundary of the document")
}

fn in_string(pos: usize) -> String {
    format!("Position {pos} is inside a character of the string")
}

fn beyond(pos: usize, len: usize) -> String {
    format!("Position {pos} is beyond the end of a string of length {len}")
}

const TAB_SIZE_0: &str = "Invalid tab size 0";

// passes against the skeleton: a helper of this file; it only checks how a closure of the test panics
#[test]
fn helper_panics_tells_a_todo_from_another_panic() {
    assert_eq!(panics(|| panic!("boom")), "boom");
    assert!(catch_unwind(|| panics(|| todo!())).is_err());
    assert!(catch_unwind(|| panics(|| {})).is_err());
}

// ---- deviations of the unit whose fixtures the replayer leaves out --------------------------------------------------

/// `state.cm6.212.d1`: `pos` greater than the string's length panics (cm6 computes a number from `NaN`); a `pos` at
/// the length is the end, where no further break exists.
// covers: state.cm6.212.d1, state.findClusterBreak.B15
#[test]
fn find_cluster_break_beyond_the_end_panics() {
    let s = "ab";
    assert_eq!(find_cluster_break(s, s.len(), true, true), s.len());
    let message = panics(|| {
        find_cluster_break(s, s.len() + 1, true, true);
    });
    assert_eq!(message, beyond(s.len() + 1, s.len()));
    let message = panics(|| {
        find_cluster_break(s, s.len() + 3, false, true);
    });
    assert_eq!(message, beyond(s.len() + 3, s.len()));
    let message = panics(|| {
        find_cluster_break("", 1, true, false);
    });
    assert_eq!(message, beyond(1, 0));
}

/// `state.cm6.216.d1`: a tab size of 0 panics in `count_column`, `find_column` and `try_find_column` (cm6 computes
/// with `NaN`), on the argument alone, before the string is read.
// covers: state.cm6.216.d1, state.countColumn.B6, state.findColumn.B7
#[test]
fn a_tab_size_of_zero_panics() {
    assert_eq!(count_column("\tx", 4, 2), 5);
    let message = panics(|| {
        count_column("\tx", 0, 2);
    });
    assert_eq!(message, TAB_SIZE_0);
    let message = panics(|| {
        find_column("\tx", 3, 0);
    });
    assert_eq!(message, TAB_SIZE_0);
    let message = panics(|| {
        try_find_column("\tx", 3, 0);
    });
    assert_eq!(message, TAB_SIZE_0);
    // The strings of the row's fixtures with a tab (`conformance-text.jsonl:339`): `text:F0431` "\t", `F0432` "a\tb",
    // `F0470` and `F0471` "\ta", `F6121` (a non-ASCII string, the tab after an emoji and before a combining mark), and
    // the empty string, which holds nothing to read; each function panics on each, whatever the column
    for s in ["\t", "a\tb", "\ta", "\u{1F600}\te\u{301}x", ""] {
        assert_eq!(
            panics(|| {
                let _ = count_column(s, 0, s.len());
            }),
            TAB_SIZE_0,
            "count_column({s:?}, 0, len)"
        );
        assert_eq!(
            panics(|| {
                let _ = count_column(s, 0, 0);
            }),
            TAB_SIZE_0,
            "count_column({s:?}, 0, 0)"
        );
        for col in [0, 2, 3] {
            assert_eq!(
                panics(|| {
                    let _ = find_column(s, col, 0);
                }),
                TAB_SIZE_0,
                "find_column({s:?}, {col}, 0)"
            );
            assert_eq!(
                panics(|| {
                    let _ = try_find_column(s, col, 0);
                }),
                TAB_SIZE_0,
                "try_find_column({s:?}, {col}, 0)"
            );
        }
    }
}

/// `state.cm6.216.d1`: a tab size of 0 panics also on a string with no tab (the input of `text:F0433`, where cm6
/// gives 2).
// covers: state.cm6.216.d1, state.countColumn.B6, state.findColumn.B7
#[test]
fn a_tab_size_of_zero_panics_on_a_string_without_a_tab() {
    let s = "ab";
    let message = panics(|| {
        count_column(s, 0, s.len());
    });
    assert_eq!(message, TAB_SIZE_0);
    let message = panics(|| {
        find_column(s, 1, 0);
    });
    assert_eq!(message, TAB_SIZE_0);
    let message = panics(|| {
        try_find_column(s, 1, 0);
    });
    assert_eq!(message, TAB_SIZE_0);
    // The same on a non-ASCII string without a tab, at columns before, inside and past it: no tab is reached, and each
    // call still panics
    let s = "é\u{1F600}b";
    for col in [0, 1, 3, 9] {
        assert_eq!(
            panics(|| {
                let _ = find_column(s, col, 0);
            }),
            TAB_SIZE_0,
            "find_column({s:?}, {col}, 0)"
        );
        assert_eq!(
            panics(|| {
                let _ = try_find_column(s, col, 0);
            }),
            TAB_SIZE_0,
            "try_find_column({s:?}, {col}, 0)"
        );
    }
    for to in [0, "é".len(), s.len()] {
        assert_eq!(
            panics(|| {
                let _ = count_column(s, 0, to);
            }),
            TAB_SIZE_0,
            "count_column({s:?}, 0, {to})"
        );
    }
}

/// `state.cm6.229.d1`: `Text::of` copies its input, so changing the caller's lines afterwards leaves the document as
/// it was (cm6 keeps the caller's array as the leaf's storage).
// covers: state.cm6.229.d1, state.Text.B3
#[test]
fn text_of_copies_its_input() {
    let mut a = vec!["ab".to_string()];
    let t = Text::of(&a);
    a[0] = "abcdef".to_string();
    a.push("zz".to_string());
    assert_eq!(t.len(), 2);
    assert_eq!(t.lines(), 1);
    assert_eq!(t.to_string(), "ab");
    assert_eq!(t.to_json(), ["ab"]);
    assert_eq!(t.line_at(2).text(), "ab");
}

/// `state.cm6.229.d1`: `children` returns data the caller cannot change: the same nodes on every call, and the
/// document they make stays consistent.
// covers: state.cm6.229.d1, state.Text.children.B3
#[test]
fn text_children_are_the_same_nodes_on_every_call() {
    let line = "1234567890".repeat(10);
    let d = Text::of(&vec![line.clone(); 200]);
    let (a, b) = (d.children().expect("200 lines make a node"), d.children().expect("200 lines make a node"));
    assert_eq!(a.len(), b.len());
    assert!(a.iter().zip(b).all(|(x, y)| ferrum_state::__test::same_text(x, y)));
    let total: usize = a.iter().map(Text::len).sum::<usize>() + a.len() - 1;
    assert_eq!(total, d.len());
    assert_eq!(d.len(), 200 * (line.len() + 1) - 1);
    assert_eq!(d.lines(), 200);
    assert_eq!(d.to_string().len(), d.len());
}

/// `state.cm6.229.d1`: a `Line` is immutable, and its length is always `to - from` (cm6 recomputes the length from
/// fields a caller may assign).
// covers: state.cm6.229.d1, state.Line.length.B2
#[test]
fn a_line_length_is_to_minus_from() {
    let d = Text::of(&["abc", "dé😀"]);
    for n in 1..=d.lines() {
        let l: Line = d.line(n);
        assert_eq!(l.len(), l.to() - l.from());
        assert_eq!(l.len(), l.text().len());
    }
    assert_eq!(d.line(2).len(), "dé😀".len());
}

// ---- D1: a position inside a character panics --------------------------------------------------------------------------

/// "a😀b" and its positions: 1 starts the emoji, 1 + 1 to 1 + 3 are inside it, `inside` is one of them.
fn emoji_doc() -> (Text, usize, usize) {
    let s = "a😀b";
    let start = s.find('😀').expect("the emoji is in the string");
    (Text::of(&[s]), start, start + 1)
}

// covers: state.Text.lineAt.B3
#[test]
fn text_line_at_inside_a_character_panics() {
    let (d, start, inside) = emoji_doc();
    assert_eq!(d.line_at(start).number(), 1);
    let message = panics(|| {
        d.line_at(inside);
    });
    assert_eq!(message, in_document(inside));
}

#[test]
fn text_replace_inside_a_character_panics() {
    let (d, start, inside) = emoji_doc();
    assert_eq!(d.replace(start, start, &Text::of(&["x"])).to_string(), "ax😀b");
    let message = panics(|| {
        d.replace(inside, d.len(), &Text::empty());
    });
    assert_eq!(message, in_document(inside));
    let message = panics(|| {
        d.replace(0, inside, &Text::empty());
    });
    assert_eq!(message, in_document(inside));
}

// covers: state.Text.slice.B2
#[test]
fn text_slice_inside_a_character_panics() {
    let (d, start, inside) = emoji_doc();
    assert_eq!(d.slice(start, d.len()).to_string(), "😀b");
    let message = panics(|| {
        d.slice(inside, d.len());
    });
    assert_eq!(message, in_document(inside));
    let message = panics(|| {
        d.slice(0, inside);
    });
    assert_eq!(message, in_document(inside));
}

#[test]
fn text_slice_string_inside_a_character_panics() {
    let (d, start, inside) = emoji_doc();
    assert_eq!(d.slice_string(0, start, "\n"), "a");
    let message = panics(|| {
        d.slice_string(inside, d.len(), "\n");
    });
    assert_eq!(message, in_document(inside));
    let message = panics(|| {
        d.slice_string(0, inside, "\n");
    });
    assert_eq!(message, in_document(inside));
}

#[test]
fn text_iter_range_inside_a_character_panics() {
    let (d, start, inside) = emoji_doc();
    assert_eq!(d.iter_range(start, d.len()).next(0).value(), "😀b");
    let message = panics(|| {
        d.iter_range(inside, d.len());
    });
    assert_eq!(message, in_document(inside));
    let message = panics(|| {
        d.iter_range(0, inside);
    });
    assert_eq!(message, in_document(inside));
}

#[test]
fn text_iterator_skip_ending_inside_a_character_panics() {
    let (d, start, inside) = emoji_doc();
    assert_eq!(d.iter(IterDirection::Forward).next(start as isize).value(), "😀b");
    let mut it = d.iter(IterDirection::Forward);
    let message = panics(move || {
        it.next(inside as isize);
    });
    // the value of a cursor is a part of a line: the position is in that line's string, here the whole document
    assert_eq!(message, in_string(inside));
}

#[test]
fn find_cluster_break_inside_a_character_panics() {
    let s = "a😀b";
    let start = s.find('😀').expect("the emoji is in the string");
    assert_eq!(find_cluster_break(s, start, true, true), start + '😀'.len_utf8());
    let message = panics(|| {
        find_cluster_break(s, start + 1, true, true);
    });
    assert_eq!(message, in_string(start + 1));
}

#[test]
fn code_point_at_inside_a_character_panics() {
    let s = "a😀b";
    let start = s.find('😀').expect("the emoji is in the string");
    assert_eq!(code_point_at(s, start), Some('😀'));
    let message = panics(|| {
        code_point_at(s, start + 2);
    });
    assert_eq!(message, in_string(start + 2));
}

#[test]
fn count_column_inside_a_character_panics() {
    let s = "a😀b";
    let start = s.find('😀').expect("the emoji is in the string");
    assert_eq!(count_column(s, 4, start), 1);
    let message = panics(|| {
        count_column(s, 4, start + 3);
    });
    assert_eq!(message, in_string(start + 3));
}

// ---- N8: the `IntoIterator` of `&Text` and of `TextIterator` --------------------------------------------------------

/// The strings `next(0)` gives until the cursor is done.
fn drained(mut it: ferrum_state::TextIterator) -> Vec<String> {
    let mut out = Vec::new();
    while !it.next(0).done() {
        out.push(it.value().to_string());
    }
    out
}

#[test]
fn text_into_iter_yields_what_next_gives() {
    let d = Text::of(&["one", "", "a😀b"]);
    let got: Vec<String> = (&d).into_iter().collect();
    assert_eq!(got, drained(d.iter(IterDirection::Forward)));
    assert_eq!(got, ["one", "\n", "\n", "a😀b"]);
    let mut n = 0;
    for s in &d {
        n += s.len();
    }
    assert_eq!(n, d.len());
}

#[test]
fn text_iterator_into_iter_from_the_start_and_after_a_next() {
    let d = Text::of(&["one", "", "a😀b"]);
    // from the start, for each kind of cursor
    for (a, b) in [
        (d.iter(IterDirection::Forward), d.iter(IterDirection::Forward)),
        (d.iter(IterDirection::Backward), d.iter(IterDirection::Backward)),
        (d.iter_range(1, d.len()), d.iter_range(1, d.len())),
        (d.iter_lines(None), d.iter_lines(None)),
    ] {
        assert_eq!(a.into_iter().collect::<Vec<String>>(), drained(b));
    }
    // after a `next`: the strings that follow the one the cursor stands on
    let mut a = d.iter(IterDirection::Forward);
    a.next(0);
    let mut b = d.iter(IterDirection::Forward);
    b.next(0);
    let rest: Vec<String> = a.into_iter().collect();
    assert_eq!(rest, drained(b));
    assert_eq!(rest, ["\n", "\n", "a😀b"]);
    let mut lines = d.iter_lines(Some((1, d.lines() + 1)));
    lines.next(0);
    assert_eq!(lines.into_iter().collect::<Vec<String>>(), ["", "a😀b"]);
}

// ---- Text::is_char_boundary --------------------------------------------------------------------------------------------

/// Every byte of "a😀b\né", the end, and one past it.
#[test]
fn text_is_char_boundary() {
    let lines = ["a😀b", "é"];
    let d = Text::of(&lines);
    let text = lines.join("\n");
    for pos in 0..=text.len() {
        assert_eq!(d.is_char_boundary(pos), text.is_char_boundary(pos), "pos {pos}");
    }
    assert!(d.is_char_boundary(d.len()));
    assert!(!d.is_char_boundary(d.len() + 1));
}

// ---- D6 -----------------------------------------------------------------------------------------------------------------

fn send_sync<T: Send + Sync>() {}

// passes against the skeleton: a property of the types the skeleton declares, checked when the test compiles
#[test]
fn the_value_types_of_the_unit_are_send_and_sync() {
    send_sync::<Text>();
    send_sync::<Line>();
    send_sync::<TextSpec>();
    send_sync::<IterDirection>();
    send_sync::<CharCategory>();
}

// `Line::is_empty`: whether the line is empty (`len() == 0`), its doc comment; a public form nothing else calls
// (`implementation.md` "Lines no check reaches").
#[test]
fn a_line_is_empty_when_its_length_is_zero() {
    let doc = Text::of(&["", "é"]);
    assert!(doc.line(1).is_empty());
    assert!(!doc.line(2).is_empty());
    assert_eq!(doc.line(2).len(), "é".len());
}

// ---- D17's bounds --------------------------------------------------------------------------------------------------

// covers: D17
// `conformance-text.jsonl:133`: a bound beyond the end is not clipped, and at or above 2^63 it still compares greater
// than every position (D17). `state.Text.iterRange.B2` (the range intersected with the document, both bounds beyond
// the end, one bound inside and the other beyond) is asserted whole by the compared fixtures `text:F1017`, `F1020`,
// `F1022`, `F1517`, `F1518` (`conformance-text.jsonl:338`); this test asserts only D17's bounds at or above 2^63
#[test]
fn text_iter_range_takes_a_bound_beyond_every_position() {
    let doc = Text::of(&["one", "two"]);
    // values.out "iterRange 0 2^63", "iterRange 0 2^64", "iterRange 2^64 0"
    assert_eq!(drained(doc.iter_range(0, 1 << 63)), ["one", "\n", "two"]);
    assert_eq!(drained(doc.iter_range(0, usize::MAX)), ["one", "\n", "two"]);
    assert_eq!(drained(doc.iter_range(usize::MAX, 0)), ["two", "\n", "one"]);
}

/// The message of `design.md` section 5 for a column above `isize::MAX` (`state.cm6.216.d2`).
const COLUMN_TOO_LARGE: &str = "A column cannot be larger than isize::MAX";

// covers: state.cm6.216.d2
// `conformance-text.jsonl:275`: cm6 returns about 3.69e19 (values.out "countColumn tabs 2^64-1 2"), a column no usize
// holds within D17's bound, so `count_column` panics; `find_column` only compares its column with `col` and gives cm6's
// result
#[test]
fn a_column_beyond_isize_max() {
    assert_eq!(
        panics(|| {
            count_column("\t\t", usize::MAX, 2);
        }),
        COLUMN_TOO_LARGE
    );
    assert_eq!(
        panics(|| {
            count_column("\t", usize::MAX, 1);
        }),
        COLUMN_TOO_LARGE
    );
    // values.out "findColumn tabs x 2^64-1 2^64-1", "findColumn tabs x 3 2^64-1", "findColumn tabs x 2^64-1 4",
    // "findColumn tabs x 2^64-1 4 strict" (the string is ASCII: offsets are the same in both units)
    assert_eq!(find_column("\t\tx", usize::MAX, usize::MAX), 1);
    assert_eq!(find_column("\t\tx", 3, usize::MAX), 1);
    assert_eq!(find_column("\t\tx", usize::MAX, 4), 3);
    assert_eq!(try_find_column("\t\tx", usize::MAX, 4), None);
}

// ---- conformance step 5 (g′) W9a: the checks of unit `text` -------------------------------------------------------------
//
// Values from `docs/parity/ferrum-state/written/values.ts`, each named by the label of its line in `values.out`.

// covers: D17
// `conformance-text.jsonl:338`: both bounds of a range at or above 2^63 lie beyond every position, so the cursor yields
// nothing, as cm6's (the other bounds beyond the end are `text_iter_range_takes_a_bound_beyond_every_position`)
#[test]
fn text_iter_range_with_both_bounds_above_isize_max_yields_nothing() {
    let doc = Text::of(&["one", "two"]);
    let none: [&str; 0] = [];
    // values.out "W9a iterRange 2^63 2^64", "W9a iterRange 2^64 2^63", "W9a iterRange 2^64 2^64"
    assert_eq!(drained(doc.iter_range(1 << 63, usize::MAX)), none);
    assert_eq!(drained(doc.iter_range(usize::MAX, 1 << 63)), none);
    assert_eq!(drained(doc.iter_range(usize::MAX, usize::MAX)), none);
}

// covers: state.cm6.216.d2
// `conformance-text.jsonl:339`: `count_column` returns a column of exactly `isize::MAX`, the bound itself (cm6's double
// rounds 2^63 - 1 to 2^63, values.out "W9a countColumn tab 2^63-1 1"; D17 holds the exact integer), and `find_column`'s
// sum saturates: a tab size of 2^63 + 1 passes `usize::MAX` at the second tab, where a wrapping sum would count on to 3.
// values.out "W9a findColumn tabs x 2^64 2^63+1": cm6 gives 2 (its tab size rounds to 2^63, and its sum reaches 2^64,
// the `col` it is given, at the second tab); the string is ASCII, so the offset is the same in both units
#[test]
fn a_column_of_exactly_isize_max_and_a_saturated_find_column() {
    assert_eq!(count_column("\t", isize::MAX as usize, 1), isize::MAX as usize);
    assert_eq!(find_column("\t\tx", usize::MAX, (1 << 63) + 1), 2);
}

/// The text of `conformance-text.jsonl:322` to `:326` (C1's probe): `n` lines `l<i>é`, every seventh from the fourth
/// empty, so that a byte position steps over two-byte characters and the tree of more than 32 lines shares children.
fn lined(n: usize) -> Text {
    let lines: Vec<String> = (0..n).map(|i| if i % 7 == 3 { String::new() } else { format!("l{i}é") }).collect();
    Text::of(&lines)
}

// `conformance-text.jsonl:322` to `:326` (mutants `src/text.rs:746:31` and `:748:34`): `==` on a text and an edit of
// it, whose trees share every child the edit did not reach. Line `k`'s first character, an ASCII "l", replaced by "m"
// gives another text, and by "l" the same text. 70 lines are above 32, 700 and 40,000 above about 1,000.
#[test]
fn text_eq_on_a_text_and_an_edit_of_it_that_share_children() {
    // values.out "W9a eq lines 70 line 65 first char m", "… l", "W9a eq lines 700 line 404 first char m", "… l",
    // "W9a eq lines 40000 line 1664 first char m", "… l": [false, false] and [true, true] (both orders)
    for (n, k) in [(70, 65), (700, 404), (40000, 1664)] {
        let d = lined(n);
        let at = d.line(k).from();
        assert_eq!(d.slice_string(at, at + 1, "\n"), "l", "n {n}");
        let other = d.replace(at, at + 1, &Text::of(&["m"]));
        assert!(!(d == other) && !(other == d), "n {n}: m");
        let same = d.replace(at, at + 1, &Text::of(&["l"]));
        assert!(d == same && same == d, "n {n}: l");
    }
}

/// The generator of C1's probe for `conformance-text.jsonl:322`, copied here whole: the test builds its own input
/// from it, and no value rests on the probe.
fn reshaped(seed: &mut u64) -> usize {
    *seed = seed.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
    (*seed >> 33) as usize
}

// `conformance-text.jsonl:322` (mutant `src/text.rs:746:31`, `+` to `*`): C1's `random_pairs` at 40,000 lines, rounds
// 0 to 39, each pair of texts of one round compared both ways. The texts are slices of a pool of texts, appended again
// and replaced, so that two trees share children under other groupings. No script gives these values: cm6's `eq` is
// whether the two texts hold the same string (`mirrors/cm6/state/src/text.ts:86-98`), so each expected value is the
// comparison of the two strings. The seed is advanced past the four smaller sizes of the probe, five draws per round.
#[test]
fn text_eq_on_texts_whose_trees_share_children_under_other_groupings() {
    let mut seed = 7u64;
    for _ in 0..4 * 60 * 5 {
        reshaped(&mut seed);
    }
    let mut pool = vec![lined(40000)];
    for round in 0..40 {
        let x = pool[reshaped(&mut seed) % pool.len()].clone();
        let len = x.len();
        let cut = |s: &mut u64| {
            let mut p = reshaped(s) % (len + 1);
            while !x.is_char_boundary(p) {
                p -= 1;
            }
            p
        };
        let (p, q) = (cut(&mut seed), cut(&mut seed));
        let (p, q) = (p.min(q), p.max(q));
        let y = x.slice(0, p).append(&x.slice(p, len));
        let z = x.slice(0, p).append(&x.slice(p, q)).append(&x.slice(q, len));
        let w = x.replace(p, q, &x.slice(p, q));
        let mut r = cut(&mut seed);
        if x.line_at(r).text().is_empty() || r + 1 > len || !x.is_char_boundary(r + 1) {
            r = 0;
        }
        let ch = x.slice_string(r, r + 1, "\n");
        let replaced = Text::of(&[if ch == "a" { "b" } else { "a" }]);
        let ys: Vec<Text> = if ch.len() == 1 && ch != "\n" {
            vec![y.replace(r, r + 1, &replaced), z.replace(r, r + 1, &replaced)]
        } else {
            vec![]
        };
        let all: Vec<&Text> = [&x, &y, &z, &w].into_iter().chain(ys.iter()).collect();
        let strings: Vec<String> = all.iter().map(|t| t.to_string()).collect();
        for (i, a) in all.iter().enumerate() {
            for (j, b) in all.iter().enumerate() {
                assert_eq!(*a == *b, strings[i] == strings[j], "round {round}, texts {i} and {j}");
            }
        }
        pool.push(if reshaped(&mut seed).is_multiple_of(2) { z } else { w });
        if let Some(v) = ys.into_iter().next() {
            pool.push(v);
        }
    }
}

// `conformance-text.jsonl:327` (mutant `src/text.rs:760:38`): two texts of different length and the same line count,
// the shorter ending in an empty line
#[test]
fn text_eq_on_texts_of_different_length_and_the_same_line_count() {
    // values.out "W9a eq [\"a\",\"\"] [\"a\",\"z\"]", "W9a eq [\"a\",\"\"] [\"a\",\"b\"]",
    // "W9a eq [\"a\",\"\",\"\"] [\"a\",\"\",\"b\"]": [false, false]
    for (a, b) in
        [(vec!["a", ""], vec!["a", "z"]), (vec!["a", ""], vec!["a", "b"]), (vec!["a", "", ""], vec!["a", "", "b"])]
    {
        let (a, b) = (Text::of(&a), Text::of(&b));
        assert_eq!((a.lines(), a.len() + 1), (b.lines(), b.len()));
        assert!(!(a == b) && !(b == a), "{a} and {b}");
    }
}

// `conformance-text.jsonl:335` (mutant `src/text.rs:1098:17`): a range cursor whose first skip passes `to`, from a
// start after 0. The 40 lines of `lined`; the range is the "é" of line 1, units 2 to 3 in cm6, bytes 2 to 4 here (D1)
#[test]
fn text_iter_range_whose_first_skip_passes_its_end() {
    let d = lined(40);
    let line = d.line(1).text().to_string();
    let (from, to) = (line.find('é').expect("line 1 ends in é"), line.len());
    let mut it = d.iter_range(from, to);
    it.next(5);
    // values.out "W9a iterRange 40 lines over é next(5)": value "", no line break, done
    assert_eq!((it.value(), it.line_break(), it.done()), ("", false, true));
}

/// The message of `design.md` section 5 for a text built in memory longer than `isize::MAX` bytes (D17).
const TEXT_TOO_LONG: &str = "A text cannot be longer than isize::MAX bytes";

// covers: D17
// Q184 (`docs/decisions/ferrum-state.md` "Q184, Q185 and C4's race" 1 and 4), `conformance-text.jsonl:316` to `:320`:
// `Text::append` panics when the text it builds passes `isize::MAX` bytes, and builds a text of exactly `isize::MAX`.
// The text is the one of P1's probe for Q184, built here by the test: one line of 2^31 bytes between two empty lines,
// appended to itself 31 times; its subtrees are shared, so it holds 2^62 + 2^32 bytes in a few GB. cm6 holds no such text (values.out "append doubled fails at step"), so every value here is D17's.
#[test]
#[ignore = "needs about 7 GB of memory; run in a release build"]
fn text_append_past_isize_max_panics_needs_7_gb() {
    let mut t = Text::of(&["", &"x".repeat(1 << 31), ""]);
    while t.len() <= isize::MAX as usize / 2 + 1 {
        t = t.append(&t);
    }
    let len = t.len();
    assert!(len <= isize::MAX as usize);
    // at the bound: `t`, a prefix of `t` that ends at the start of a line (so that no part of the long line is
    // copied) and seven bytes make exactly `isize::MAX`
    let seven = Text::of(&["1234567"]);
    let prefix = isize::MAX as usize - len - seven.len();
    assert_eq!(t.line_at(prefix).from(), prefix);
    let at_bound = t.append(&t.slice(0, prefix)).append(&seven);
    assert_eq!(at_bound.len(), isize::MAX as usize);
    assert_eq!(at_bound.slice_string(at_bound.len() - seven.len(), at_bound.len(), "\n"), "1234567");
    // one byte past it, and far past it
    assert_eq!(panics(|| drop(at_bound.append(&Text::of(&["8"])))), TEXT_TOO_LONG);
    assert_eq!(panics(|| drop(t.append(&t))), TEXT_TOO_LONG);
}

/// What each `next(skip)` of a cursor gives, as `(value, done, line_break)`.
fn stepped(mut it: ferrum_state::TextIterator, skips: &[isize]) -> Vec<(String, bool, bool)> {
    skips
        .iter()
        .map(|&skip| {
            it.next(skip);
            (it.value().to_string(), it.done(), it.line_break())
        })
        .collect()
}

// covers: state.imp.016, D17, state.TextIterator.next.B7, state.TextIterator.next.B8, state.Text.iterRange.B2
// Improvement delta step 4a, run TF: a partial cursor over a range at the end of a document longer than
// `isize::MAX / 2`, where two steps of its arithmetic would leave their type's range. The document is the one of
// `text_append_past_isize_max_panics_needs_7_gb`, built by sharing: it ends in a line of "x", a line break and an
// empty last line. Values: `docs/parity/ferrum-state/written/partial-cursor-long.ts`, cm6 patched by `state.imp.016`
// (the row changes the partial cursor), `partial-cursor-long.out`, on a short document built the same way whose last
// three positions hold the same text, every range measured from the document's end (the document is ASCII, so the
// positions are the same in both units, D1):
// (a) a reverse range from the end, or from beyond it (clipped to the document, `state.imp.016`), to `len - 3`;
// (b) the whole document forward, skipped to `len - 3`, then past its end.
#[test]
#[ignore = "needs about 7 GB of memory; run in a release build"]
fn a_partial_cursor_at_the_end_of_a_document_longer_than_half_isize_max_needs_7_gb() {
    let mut t = Text::of(&["", &"x".repeat(1 << 31), ""]);
    while t.len() <= isize::MAX as usize / 2 + 1 {
        t = t.append(&t);
    }
    let len = t.len();
    // partial-cursor-long.out "document": the last three positions are "xx\n", and the last line is empty
    assert_eq!(t.slice_string(len - 3, len, "\n"), "xx\n");
    assert_eq!(t.line(t.lines()).text(), "");
    let s = |v: &str, done: bool, line_break: bool| (v.to_string(), done, line_break);
    // "iterRange(len, len - 3) next(1) next(0) next(0)": [[1,"xx",false,false],[0,"",true,false],[0,"",true,false]]
    assert_eq!(
        stepped(t.iter_range(len, len - 3), &[1, 0, 0]),
        [s("xx", false, false), s("", true, false), s("", true, false)]
    );
    // "iterRange(len + 1, len - 3) next(2) next(0) next(0)", "iterRange(2^63, …)", "iterRange(2^64, …)":
    // [[2,"x",false,false],[0,"",true,false],[0,"",true,false]]; `isize::MAX as usize + 1` is 2^63 and `usize::MAX`
    // stands for cm6's 2^64 (D17)
    for beyond in [len + 1, isize::MAX as usize + 1, usize::MAX] {
        assert_eq!(
            stepped(t.iter_range(beyond, len - 3), &[2, 0, 0]),
            [s("x", false, false), s("", true, false), s("", true, false)],
            "from {beyond}"
        );
    }
    // "iterRange(0, len) next(len - 3) next(1) next(1)": [[9,"xx",false,false],[1,"",true,false],[1,"",true,false]],
    // the first skip `len - 3` of the short document (9) and of this one
    assert_eq!(
        stepped(t.iter_range(0, len), &[(len - 3) as isize, 1, 1]),
        [s("xx", false, false), s("", true, false), s("", true, false)]
    );
}

// ---- the improvement `state.imp.001`: extended grapheme clusters of UAX #29 -----------------------------------------
//
// The expected values come from the row's reference (`docs/parity/ferrum-state/raw/improvements.jsonl`, `reference`):
// the standard's test data, and cm6 with the row's rule written in as a patch
// (`docs/parity/ferrum-state/oracle/improvements/state.imp.001/patch`), never from Ferrum.

/// The boundaries `find_cluster_break` gives walking forward from 0 (`include_extending` true), 0 included.
fn forward_breaks(s: &str) -> Vec<usize> {
    let mut out = vec![0];
    let mut pos = 0;
    loop {
        let next = find_cluster_break(s, pos, true, true);
        if next == pos {
            return out;
        }
        out.push(next);
        pos = next;
    }
}

/// The boundaries `find_cluster_break` gives walking backward from the end (`include_extending` true), in increasing
/// order, the end included.
fn backward_breaks(s: &str) -> Vec<usize> {
    let mut out = vec![s.len()];
    let mut pos = s.len();
    loop {
        let prev = find_cluster_break(s, pos, false, true);
        if prev == pos {
            out.reverse();
            return out;
        }
        out.push(prev);
        pos = prev;
    }
}

/// The pieces of a `GraphemeBreakTest` comment between its separators, trimmed, the empty ones dropped: the comment
/// split on what `gbt.ts:53` splits it on, `/\s[÷×]\s\[[\d.]+\]\s?/` (a mark between two spaces, then its rule in
/// brackets, then at most one space).
fn comment_pieces(comment: &str) -> Vec<&str> {
    let cs: Vec<(usize, char)> = comment.char_indices().collect();
    let byte = |j: usize| cs.get(j).map_or(comment.len(), |c| c.0);
    let at = |j: usize| cs.get(j).map(|c| c.1);
    // the index of the char after a separator that starts at `i`, if one does
    let separator = |i: usize| -> Option<usize> {
        if !at(i)?.is_whitespace()
            || !matches!(at(i + 1)?, '÷' | '×')
            || !at(i + 2)?.is_whitespace()
            || at(i + 3)? != '['
        {
            return None;
        }
        let mut j = i + 4;
        while at(j).is_some_and(|c| c.is_ascii_digit() || c == '.') {
            j += 1;
        }
        if j == i + 4 || at(j)? != ']' {
            return None;
        }
        j += 1;
        if at(j).is_some_and(char::is_whitespace) {
            j += 1;
        }
        Some(j)
    };
    let (mut pieces, mut start, mut i) = (Vec::new(), 0, 0);
    while i < cs.len() {
        match separator(i) {
            Some(j) => {
                pieces.push(&comment[byte(start)..byte(i)]);
                start = j;
                i = j;
            }
            None => i += 1,
        }
    }
    pieces.push(&comment[byte(start)..]);
    pieces.into_iter().map(str::trim).filter(|p| !p.is_empty()).collect()
}

/// The Grapheme_Cluster_Break a comment piece gives: its last parenthesis, which holds no parenthesis and ends the
/// piece (`gbt.ts:54`, `/\(([^()]*)\)\s*$/`); "?" when there is none.
fn piece_property(piece: &str) -> &str {
    let Some(body) = piece.trim_end().strip_suffix(')') else { return "?" };
    match body.rfind('(') {
        Some(open) if !body[open + 1..].contains(')') => &body[open + 1..],
        _ => "?",
    }
}

const ZWJ: char = '\u{200D}';

/// One test line of `GraphemeBreakTest`, read as `gbt.ts:45-65` reads it: its string and the byte offsets of the
/// boundaries expected, with the row's tailoring (a ZWJ is joined to the code point after it unless that code point's
/// Grapheme_Cluster_Break is Control, CR or LF), and whether the tailoring changed them. `Err` names what could not be
/// read (`gbt.ts:55-57`, `UNREAD`).
fn grapheme_break_case(line: &str) -> Result<(String, Vec<usize>, bool), String> {
    let (data, comment) = line.split_once('#').ok_or("no comment")?;
    let (mut cps, mut marks) = (Vec::new(), Vec::new());
    for (i, token) in data.split_whitespace().enumerate() {
        if i % 2 == 1 {
            let cp = u32::from_str_radix(token, 16).ok().and_then(char::from_u32);
            cps.push(cp.ok_or_else(|| format!("the code point {token:?}"))?);
        } else {
            marks.push(token);
        }
    }
    let props: Vec<&str> = comment_pieces(comment).into_iter().map(piece_property).collect();
    if props.len() != cps.len() || marks.len() != cps.len() + 1 {
        return Err(format!("{} code points, {} properties, {} marks", cps.len(), props.len(), marks.len()));
    }
    let mut expected: Vec<bool> = marks.iter().map(|m| *m == "÷").collect();
    let mut changed = false;
    for k in 1..cps.len() {
        if cps[k - 1] == ZWJ && !["Control", "CR", "LF"].contains(&props[k]) && expected[k] {
            expected[k] = false;
            changed = true;
        }
    }
    // D1: the offsets of the code points in bytes, where `gbt.ts:64` counts UTF-16 units
    let mut offsets = vec![0];
    for c in &cps {
        offsets.push(offsets[offsets.len() - 1] + c.len_utf8());
    }
    let want = offsets.into_iter().zip(expected).filter(|(_, e)| *e).map(|(o, _)| o).collect();
    Ok((cps.into_iter().collect(), want, changed))
}

// covers: state.imp.001, state.findClusterBreak.B2, state.findClusterBreak.B5, state.findClusterBreak.B7,
// covers: state.findClusterBreak.B9, state.findClusterBreak.B10
// The standard's test data, as `docs/parity/ferrum-state/oracle/improvements/state.imp.001/gbt.ts` runs it against the
// patched cm6 (its output `gbt.out`, last line: "766 test lines: 766 agree, 0 disagree; 18 lines changed by the
// tailoring (18 of them agree)"), with byte offsets in place of UTF-16 ones (D1). The file is the one of the Unicode
// version `unicode-segmentation` implements, so that a bump of that crate fails here until that version's file is
// added. Every line walks forward from 0 and backward from the end, with `include_extending` true, from cluster
// boundaries only: a backward search from inside a cluster (the rest of `state.findClusterBreak.B13`) and
// `include_extending` false (B6, B14) are the improved fixtures' (`fixtures/improved/state.imp.001.jsonl`).
#[test]
fn grapheme_break_test_of_the_unicode_version() {
    let (a, b, c) = unicode_segmentation::UNICODE_VERSION;
    let relative =
        format!("docs/parity/ferrum-state/oracle/improvements/state.imp.001/GraphemeBreakTest-{a}.{b}.{c}.txt");
    let path = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../..").join(&relative);
    let file = std::fs::read_to_string(&path).unwrap_or_else(|e| {
        panic!("no GraphemeBreakTest of Unicode {a}.{b}.{c}: {relative} ({}): {e}", path.display())
    });
    let (mut tests, mut tailored) = (0, 0);
    let mut disagree: Vec<String> = Vec::new();
    for (n, line) in file.split('\n').enumerate() {
        if line.trim().is_empty() || line.starts_with('#') {
            continue;
        }
        tests += 1;
        let data = line.split('#').next().unwrap_or(line).trim();
        match grapheme_break_case(line) {
            Err(why) => disagree.push(format!("line {}: {data}: unread: {why}", n + 1)),
            Ok((s, want, changed)) => {
                tailored += usize::from(changed);
                let (fwd, bwd) = (forward_breaks(&s), backward_breaks(&s));
                if fwd != want || bwd != want {
                    disagree
                        .push(format!("line {}: {data}: expected {want:?}, forward {fwd:?}, backward {bwd:?}", n + 1));
                }
            }
        }
    }
    assert!(tests > 0, "{relative} holds no test line");
    assert!(
        disagree.is_empty(),
        "{} of {tests} test lines of {relative} disagree ({tailored} changed by the tailoring); the first ten, in \
         bytes:\n{}",
        disagree.len(),
        disagree.iter().take(10).cloned().collect::<Vec<_>>().join("\n")
    );
}

/// The byte offset of the UTF-16 offset `unit` of `s` (D1); panics inside a character.
fn byte_of_utf16(s: &str, unit: usize) -> usize {
    let mut u = 0;
    for (b, ch) in s.char_indices() {
        if u == unit {
            return b;
        }
        assert!(u < unit, "UTF-16 offset {unit} is inside a character of {s:?}");
        u += ch.len_utf16();
    }
    assert_eq!(u, unit, "UTF-16 offset {unit} is beyond the end of {s:?}");
    s.len()
}

/// The strings of `docs/parity/ferrum-state/written/inverse-tab.ts`, each with what it prints for it on the patched
/// cm6 (`inverse-tab.out`, the line of the string): `[boundary, countColumn(s, 4, boundary), findColumn(s, that
/// column, 4)]` for every boundary `findClusterBreak` gives walking forward from 0, in UTF-16 offsets.
const INVERSE_AROUND_A_TAB: [(&str, &[[usize; 3]]); 9] = [
    ("\tx", &[[0, 0, 0], [1, 4, 1], [2, 5, 2]]),
    ("\t\u{301}x", &[[0, 0, 0], [1, 4, 1], [2, 5, 2], [3, 6, 3]]),
    ("\t\u{200D}x", &[[0, 0, 0], [1, 4, 1], [3, 5, 3]]),
    ("a\tb", &[[0, 0, 0], [1, 1, 1], [2, 4, 2], [3, 5, 3]]),
    ("\t\u{915}\u{94D}x", &[[0, 0, 0], [1, 4, 1], [3, 5, 3], [4, 6, 4]]),
    ("x\u{301}\tb", &[[0, 0, 0], [2, 1, 2], [3, 4, 3], [4, 5, 4]]),
    ("\u{1F1E6}\u{1F1E7}\tc", &[[0, 0, 0], [4, 1, 4], [5, 4, 5], [6, 5, 6]]),
    ("\t\u{93F}x", &[[0, 0, 0], [1, 4, 1], [2, 5, 2], [3, 6, 3]]),
    ("\t\t\u{301}", &[[0, 0, 0], [1, 4, 1], [2, 8, 2], [3, 9, 3]]),
];

// covers: state.imp.001, state.countColumn.B7, state.findColumn.B8
// `count_column` and `find_column` are inverse around a tab: a tab followed by a mark, a spacing mark or a ZWJ ends its
// cluster (UAX #29 GB4 and the row's tailoring), so both functions step the tab alone, where on plain cm6
// (`docs/parity/ferrum-state/written/inverse-tab-plain.out`) "\t\u{301}x" and "\t\u{93F}x" are not inverse. Values:
// `docs/parity/ferrum-state/written/inverse-tab.ts` on the patched cm6, `inverse-tab.out`, the line of each string;
// its UTF-16 offsets converted to bytes through the string
// (D1), columns unchanged (a cluster counts one column in either unit). Besides the card's assertion (each boundary
// found has the reference's column and comes back from it), the boundaries found are the reference's, all of them.
#[test]
fn count_column_and_find_column_are_inverse_around_a_tab() {
    let mut problems: Vec<String> = Vec::new();
    for (s, rows) in INVERSE_AROUND_A_TAB {
        let reference: Vec<(usize, usize, usize)> =
            rows.iter().map(|&[b, col, back]| (byte_of_utf16(s, b), col, byte_of_utf16(s, back))).collect();
        let found = forward_breaks(s);
        let want: Vec<usize> = reference.iter().map(|r| r.0).collect();
        if found != want {
            problems.push(format!("{s:?}: boundaries found {found:?}, the reference's {want:?}"));
        }
        for &b in &found {
            let Some(&(_, col, back)) = reference.iter().find(|r| r.0 == b) else {
                problems.push(format!("{s:?}: boundary {b} is not one of the reference's"));
                continue;
            };
            let counted = count_column(s, 4, b);
            if counted != col {
                problems.push(format!("{s:?}: count_column(s, 4, {b}) is {counted}, the reference's {col}"));
            }
            // the reference's `back` is `b` on every row: the two functions are inverse
            let found_back = find_column(s, col, 4);
            if found_back != back || back != b {
                problems.push(format!(
                    "{s:?}: find_column(s, {col}, 4) is {found_back}, the reference's {back}, the boundary {b}: not \
                     inverse"
                ));
            }
        }
    }
    assert!(problems.is_empty(), "{} disagreements:\n{}", problems.len(), problems.join("\n"));
}

/// The strings of `docs/parity/ferrum-state/written/crlf-without-extending.ts`, each with what it prints for it on the
/// patched cm6 (`crlf-without-extending.out`, the line of the string): `[pos, findClusterBreak(s, pos, true, false)]`
/// and `[pos, findClusterBreak(s, pos, false, false)]` for every code-point position, in UTF-16 offsets.
type CrLfCase = (&'static str, &'static [[usize; 2]], &'static [[usize; 2]]);
const CR_LF_WITHOUT_EXTENDING: [CrLfCase; 5] = [
    ("\r\n", &[[0, 2], [1, 2], [2, 2]], &[[0, 0], [1, 0], [2, 0]]),
    ("a\r\nb", &[[0, 1], [1, 3], [2, 3], [3, 4], [4, 4]], &[[0, 0], [1, 0], [2, 1], [3, 1], [4, 3]]),
    ("\r\r\n", &[[0, 1], [1, 3], [2, 3], [3, 3]], &[[0, 0], [1, 0], [2, 1], [3, 1]]),
    ("\r\n\n", &[[0, 2], [1, 2], [2, 3], [3, 3]], &[[0, 0], [1, 0], [2, 0], [3, 2]]),
    ("\n\r", &[[0, 1], [1, 2], [2, 2]], &[[0, 0], [1, 0], [2, 1]]),
];

// covers: state.imp.001
// With `include_extending` false, CR LF stays one cluster (the row's `better`: a position is joined where the tailored
// rule joins it and the two sides are CR and LF), where plain cm6 steps one code point
// (`docs/parity/ferrum-state/written/crlf-without-extending-plain.out`: "\r\n" forward from 0 is 1, backward from 2 is
// 1); LF CR stays two. Values: `docs/parity/ferrum-state/written/crlf-without-extending.ts` on the patched cm6,
// `crlf-without-extending.out`, the line of each string; its UTF-16 offsets converted to bytes through the string (D1;
// the strings are ASCII, so the numbers are the same). The line names no behavior: `state.findClusterBreak.B6` and
// `B14` hold every string with `include_extending` false, and this test asserts only the CR LF case of them, which no
// fixture holds; the rest of both is the improved fixtures' (`fixtures/improved/state.imp.001.jsonl`).
#[test]
fn find_cluster_break_keeps_cr_lf_without_extending() {
    let mut problems: Vec<String> = Vec::new();
    for (s, forward, backward) in CR_LF_WITHOUT_EXTENDING {
        for (is_forward, rows) in [(true, forward), (false, backward)] {
            for &[pos, want] in rows {
                let (pos, want) = (byte_of_utf16(s, pos), byte_of_utf16(s, want));
                let got = find_cluster_break(s, pos, is_forward, false);
                if got != want {
                    problems.push(format!(
                        "find_cluster_break({s:?}, {pos}, {is_forward}, false) is {got}, the reference's {want}"
                    ));
                }
            }
        }
    }
    assert!(problems.is_empty(), "{} disagreements:\n{}", problems.len(), problems.join("\n"));
}

// ---- improvement delta step 3, batch B: the clauses of `state.imp.016` no fixture holds -----------------------------
//
// The values come from `docs/parity/ferrum-state/written/partial-cursor.ts` run on cm6 with the row's patch
// (`python3 tools/oracle_patch.py ferrum-state run state.imp.016`), `partial-cursor.out`, each named with the label of
// its line; the same script on plain cm6 gives `partial-cursor-plain.out`.

/// The byte offset of the UTF-16 offset `unit` of the document `doc` (its lines joined with "\n"), D1: a unit inside
/// the document converts through its text; a unit beyond its end lies as far beyond it in bytes (D1 leaves a position
/// beyond the end to cm6's code, which here clips it).
fn doc_byte_of_utf16(doc: &str, unit: usize) -> usize {
    let units = doc.encode_utf16().count();
    if unit > units { doc.len() + (unit - units) } else { byte_of_utf16(doc, unit) }
}

/// What each `next(skip)` of a cursor `iter_range(from, to)` over `Text::of(lines)` gives, in order:
/// `(value, done, line_break)`, `from` and `to` given in cm6's UTF-16 offsets and converted to bytes (D1).
fn partial_steps(lines: &[&str], from: usize, to: usize, skips: &[isize]) -> Vec<(String, bool, bool)> {
    let joined = lines.join("\n");
    let doc = Text::of(lines);
    let mut it = doc.iter_range(doc_byte_of_utf16(&joined, from), doc_byte_of_utf16(&joined, to));
    skips
        .iter()
        .map(|&skip| {
            it.next(skip);
            (it.value().to_string(), it.done(), it.line_break())
        })
        .collect()
}

/// `(value, done, line_break)` of a step that reads `value`, and of a step at the end.
fn read(value: &str, line_break: bool) -> (String, bool, bool) {
    (value.to_string(), false, line_break)
}

fn end() -> (String, bool, bool) {
    (String::new(), true, false)
}

// passes against the skeleton: a helper of this file; it converts offsets the test gives
#[test]
fn helper_doc_byte_of_utf16_converts_inside_and_beyond_the_document() {
    assert_eq!(doc_byte_of_utf16("aéb", 1), 1);
    assert_eq!(doc_byte_of_utf16("aéb", 2), "aé".len());
    assert_eq!(doc_byte_of_utf16("aéb", 3), "aéb".len());
    assert_eq!(doc_byte_of_utf16("aéb", 6), "aéb".len() + 3);
}

// covers: state.imp.016
// A negative skip before the first `next` skips no text of the range, and a skip is bounded by the bounds of its
// direction (the row's `better`): on "one\ntwo\nthree", the reverse cursor over [2, 10) reads "th" first whatever
// negative skip it is given, and a positive skip never carries it below 2. Values: `partial-cursor.out`, labels "one two
// three iterRange(10, 2) next(-1) next(0)", "… next(-3) next(0)", "… next(0) next(5) next(0)", "… next(0) next(100)".
// Plain cm6 (`partial-cursor-plain.out`) reads "thr" and "three" first, and "tw" for the skips of 5 and 100. The text
// is ASCII, so cm6's offsets and skips are the bytes (D1).
#[test]
fn a_partial_cursor_reads_only_its_range_with_a_skip() {
    let three = ["one", "two", "three"];
    // [[-1,"th",false,false],[0,"\n",false,true]]
    assert_eq!(partial_steps(&three, 10, 2, &[-1, 0]), [read("th", false), read("\n", true)], "next(-1) next(0)");
    // [[-3,"th",false,false],[0,"\n",false,true]]
    assert_eq!(partial_steps(&three, 10, 2, &[-3, 0]), [read("th", false), read("\n", true)], "next(-3) next(0)");
    // [[0,"th",false,false],[5,"e",false,false],[0,"",true,false]]
    assert_eq!(
        partial_steps(&three, 10, 2, &[0, 5, 0]),
        [read("th", false), read("e", false), end()],
        "next(0) next(5) next(0)"
    );
    // [[0,"th",false,false],[100,"",true,false]]
    assert_eq!(partial_steps(&three, 10, 2, &[0, 100]), [read("th", false), end()], "next(0) next(100)");
}

// covers: state.imp.016
// A range beyond the document reads as the part of it the document holds: no skip carries the cursor past the
// document's end, and no call returns text outside the range (the row's `better`, Q213). Values: `partial-cursor.out`,
// the labels "ab iterRange(0, 6) next(0) next(2) next(-2)", "aéb iterRange(6, 1) next(-2)", "ab iterRange(3, 5) next(0)
// next(-1)", "é iterRange(1, 6) next(1) next(-2)", "éa iterRange(3, 1) next(-4)". Plain cm6 (`partial-cursor-plain.out`)
// gives "ab" for the third step of the first, "aéb", "é" for the second step of the fourth, and "éa". The bounds are
// converted to bytes through each document, a bound beyond it lying as far beyond in bytes (D1): "éa" `iterRange(3, 1)`
// is `iter_range(4, 2)`, where plain arithmetic cuts inside "é". The skips are cm6's numbers: on the non-ASCII documents
// each is clipped by the range before it walks any text (to 0, or to the range's end), so in bytes it reaches the same
// place.
#[test]
fn a_partial_cursor_over_a_range_beyond_the_document_reads_the_part_the_document_holds() {
    assert_eq!(doc_byte_of_utf16("éa", 3), 4);
    assert_eq!(doc_byte_of_utf16("éa", 1), 2);
    // [[0,"ab",false,false],[2,"",true,false],[-2,"",true,false]]
    assert_eq!(partial_steps(&["ab"], 0, 6, &[0, 2, -2]), [read("ab", false), end(), end()], "ab [0, 6)");
    // [[-2,"éb",false,false]]
    assert_eq!(partial_steps(&["aéb"], 6, 1, &[-2]), [read("éb", false)], "aéb [6, 1)");
    // [[0,"",true,false],[-1,"",true,false]]
    assert_eq!(partial_steps(&["ab"], 3, 5, &[0, -1]), [end(), end()], "ab [3, 5)");
    // [[1,"",true,false],[-2,"",true,false]]
    assert_eq!(partial_steps(&["é"], 1, 6, &[1, -2]), [end(), end()], "é [1, 6)");
    // [[-4,"a",false,false]]
    assert_eq!(partial_steps(&["éa"], 3, 1, &[-4]), [read("a", false)], "éa [3, 1)");
}

// covers: state.imp.016
// The panic that stays (the row's `better`; `docs/decisions/ferrum-state.md` "Q209 and Q210", "The panic that
// stays"): a skip that ends inside a character, as `text:F1500` shows. On F1500's document, the reverse cursor over
// [1, 10) in cm6 (`partial-cursor.out`, label "F1500 doc iterRange(10, 1) next(2)") walks 2 positions plus the 7 from
// the document's end to 10, and returns "𝐀𝐁" cut after its third UTF-16 unit, inside "𝐁": `{"utf16":[55349,56320,55349]}`.
// In bytes the cursor over [1, 16) walks 2 bytes plus the 7 from the end (23) to 16, which ends one byte before the end
// of "𝐀𝐁", inside "𝐁", and panics with the message of `design.md` section 5 for the value of a cursor, the position in
// that line's string.
#[test]
fn a_partial_cursor_skip_that_ends_inside_a_character_panics() {
    let lines = ["a😀b", "𝐀𝐁", "", "x y", "c\r"];
    let joined = lines.join("\n");
    let (from, to) = (doc_byte_of_utf16(&joined, 10), doc_byte_of_utf16(&joined, 1));
    assert_eq!((from, joined.len() - from), ("a😀b\n𝐀𝐁\n".len(), 7));
    let doc = Text::of(&lines);
    let mut it = doc.iter_range(from, to);
    let message = panics(move || {
        it.next(2);
    });
    assert_eq!(message, in_string("𝐀𝐁".len() - 1));
}

// covers: state.imp.016
// A skip is bounded by the bounds of its direction (the row's `better`) at the extremes of its type, D17 ("no step of
// it leaves its type's range"): on "abc", the forward cursor over [1, 3) and the reverse one over [0, 2), given a skip
// of `isize::MAX` or `isize::MIN` before their first `next(0)` and after it, then `next(0)` (Q221, VB-2 of
// `docs/parity/ferrum-state/verification.md`). Values: `partial-cursor-extreme-skip.out`, the label of each line beside
// its assertion. cm6 cannot hold `isize::MAX` (D17): the script gives each extreme as 2^53-1 or its negative and as
// one past the value the row's patch clips a skip of its sign to (the labels with "clip+1" and "clip-1" in place of
// "2^53-1" and "-(2^53-1)"), and its lines "<label with MAX or MIN> stand-ins agree true" show both give the same
// steps, so either stands for Rust's extreme. Plain cm6 (`partial-cursor-extreme-skip-plain.out`) reads "abc" first on
// the reverse cursor given 2^53-1 or its negative, and "c" first on the forward one given -(2^53-1). The text is ASCII,
// so cm6's offsets are the bytes (D1).
#[test]
fn a_partial_cursor_given_an_extreme_skip_reads_to_its_bound() {
    let abc = ["abc"];
    // "abc iterRange(1, 3) next(2^53-1) next(0)" [[9007199254740991,"",true,false],[0,"",true,false]]
    assert_eq!(partial_steps(&abc, 1, 3, &[isize::MAX, 0]), [end(), end()], "[1, 3) next(MAX) next(0)");
    // "abc iterRange(1, 3) next(0) next(2^53-1) next(0)"
    // [[0,"bc",false,false],[9007199254740991,"",true,false],[0,"",true,false]]
    assert_eq!(
        partial_steps(&abc, 1, 3, &[0, isize::MAX, 0]),
        [read("bc", false), end(), end()],
        "[1, 3) next(0) next(MAX) next(0)"
    );
    // "abc iterRange(1, 3) next(-(2^53-1)) next(0)" [[-9007199254740991,"bc",false,false],[0,"",true,false]]
    assert_eq!(partial_steps(&abc, 1, 3, &[isize::MIN, 0]), [read("bc", false), end()], "[1, 3) next(MIN) next(0)");
    // "abc iterRange(1, 3) next(0) next(-(2^53-1)) next(0)"
    // [[0,"bc",false,false],[-9007199254740991,"",true,false],[0,"",true,false]]
    assert_eq!(
        partial_steps(&abc, 1, 3, &[0, isize::MIN, 0]),
        [read("bc", false), end(), end()],
        "[1, 3) next(0) next(MIN) next(0)"
    );
    // "abc iterRange(2, 0) next(2^53-1) next(0)" [[9007199254740991,"",true,false],[0,"",true,false]]
    assert_eq!(partial_steps(&abc, 2, 0, &[isize::MAX, 0]), [end(), end()], "(2, 0] next(MAX) next(0)");
    // "abc iterRange(2, 0) next(0) next(2^53-1) next(0)"
    // [[0,"ab",false,false],[9007199254740991,"",true,false],[0,"",true,false]]
    assert_eq!(
        partial_steps(&abc, 2, 0, &[0, isize::MAX, 0]),
        [read("ab", false), end(), end()],
        "(2, 0] next(0) next(MAX) next(0)"
    );
    // "abc iterRange(2, 0) next(-(2^53-1)) next(0)" [[-9007199254740991,"ab",false,false],[0,"",true,false]]
    assert_eq!(partial_steps(&abc, 2, 0, &[isize::MIN, 0]), [read("ab", false), end()], "(2, 0] next(MIN) next(0)");
    // "abc iterRange(2, 0) next(0) next(-(2^53-1)) next(0)"
    // [[0,"ab",false,false],[-9007199254740991,"",true,false],[0,"",true,false]]
    assert_eq!(
        partial_steps(&abc, 2, 0, &[0, isize::MIN, 0]),
        [read("ab", false), end(), end()],
        "(2, 0] next(0) next(MIN) next(0)"
    );
}
