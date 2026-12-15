//! The written tests of unit `rangeset` (`docs/parity/ferrum-state/plan.md` "Ported tests and written tests"): what
//! the fixtures cannot show. The behaviors whose every fixture a row of `raw/decisions.jsonl` lists (`F0236` and
//! `F0237` by `state.cm6.201.d1`, `F0002` by `state.cm6.229.d1`): what Ferrum does with those inputs, where its types
//! can write them. That the unit's public value types are `Send + Sync` (D6). The bounds a caller passes to a query,
//! which take every `usize` and give cm6's result for that number (D17, `state.cm6.187.d1`), with `RangeSet::eq` and
//! `RangeSet::spans` returning where cm6 does not (`state.cm6.189.d2`, `state.cm6.190.d2`), and `RangeSet::update` and
//! `RangeSet::compare` above 1e9 (`state.cm6.183.d2`, `state.cm6.188.d3`); a set of 20,000 layers on a small stack
//! (`state.cm6.181.d1`). Improvement delta step 4a, run TF: the helper test of `__test::Chunk::is_empty` (Q228).
//!
//! Expected values come from the committed cm6 scripts of `docs/parity/ferrum-state/written/` (`values.ts`, `layers.ts`
//! and, for the rows of cm6 patched, `patched.ts`, `update.ts` and `compare.ts`), each named with the label of its
//! output line. cm6 writes the
//! largest bound as `2 ** 64`, the number Rust's `usize::MAX` stands for (D17); every position here is ASCII, so the
//! numbers are the same in both units (D1).

use std::panic::{AssertUnwindSafe, catch_unwind};
use std::sync::mpsc;
use std::time::Duration;

use ferrum_state::__test::{range_set_chunks, range_set_max_point, same_range_set};
use ferrum_state::{
    ChangeSet, ChangeSpec, Range, RangeComparator, RangeCursor, RangeSet, RangeSetBuilder, RangeSetUpdate, RangeValue,
    SpanIterator,
};

/// A range value with a name, a point when asked.
#[derive(Clone, Debug, PartialEq)]
struct Mark {
    name: &'static str,
    point: bool,
}

impl RangeValue for Mark {
    fn point(&self) -> bool {
        self.point
    }
}

fn mark(name: &'static str) -> Mark {
    Mark { name, point: false }
}

/// The ranges of a set, as `(from, to, name)`, through its cursor.
fn list(set: &RangeSet<Mark>) -> Vec<(usize, usize, &'static str)> {
    let mut out = Vec::new();
    let mut c = set.iter(0);
    while let Some(v) = c.value() {
        out.push((c.from(), c.to(), v.name));
        c.next();
    }
    out
}

// covers: state.RangeSetBuilder.constructor.B1, state.RangeSetBuilder.finish.B2
#[test]
fn a_builder_finished_with_no_range_gives_the_empty_set() {
    // F0237: `new RangeSetBuilder()` takes no argument and finishing it at once gives `RangeSet.empty`, the one empty
    // set (`mirrors/cm6/state/src/rangeset.ts:557`, `:562`)
    let b: RangeSetBuilder<Mark> = RangeSetBuilder::new();
    assert!(same_range_set(&b.finish(), &RangeSet::empty()));
    let d: RangeSetBuilder<Mark> = RangeSetBuilder::default();
    assert!(same_range_set(&d.finish(), &RangeSet::empty()));
    // cm6 then reuses the builder (F0237: a second `finish` is the empty set again, and `add(1, 2)` then `finish` gives
    // a set holding [1, 2]); `finish(self)` consumes Ferrum's (`state.cm6.201.d1`), so the same calls are made on a new
    // builder
    let again: RangeSetBuilder<Mark> = RangeSetBuilder::new();
    assert!(same_range_set(&again.finish(), &RangeSet::empty()));
    let mut b = RangeSetBuilder::new();
    b.add(1, 2, mark("a"));
    let s = b.finish();
    assert_eq!(list(&s), [(1, 2, "a")]);
    assert_eq!(s.size(), 1);
}

// covers: state.cm6.201.d1
#[test]
fn a_builder_stores_a_range_whose_from_is_after_its_to_as_given() {
    let mut b = RangeSetBuilder::new();
    b.add(5, 3, mark("a"));
    b.add(7, 9, mark("b"));
    let s = b.finish();
    assert_eq!(list(&s), [(5, 3, "a"), (7, 9, "b")]);
    // a range out of order still panics with cm6's message
    let r = catch_unwind(AssertUnwindSafe(|| {
        let mut b = RangeSetBuilder::new();
        b.add(5, 6, mark("a"));
        b.add(4, 6, mark("b"));
    }));
    let e = r.expect_err("an unsorted range panics");
    let m = e.downcast_ref::<String>().cloned().or_else(|| e.downcast_ref::<&str>().map(|s| s.to_string()));
    assert_eq!(m.as_deref(), Some("Ranges must be added sorted by `from` position and `startSide`"));
}

/// The calls of `spans`, as `(from, to, names of the active values, is a point)`, and the `open_start` each call was
/// given, in the same order (cm6's `openStart`, the fifth member of a span and the sixth of a point in the scripts'
/// output).
#[derive(Default)]
struct Record {
    calls: Vec<(usize, usize, Vec<&'static str>, bool)>,
    open_starts: Vec<usize>,
    /// For each `point` call: the names of its active values and its `index`.
    points: Vec<(Vec<&'static str>, usize)>,
}

impl SpanIterator<Mark> for Record {
    fn span(&mut self, from: usize, to: usize, active: &[Mark], open_start: usize) {
        self.calls.push((from, to, active.iter().map(|m| m.name).collect(), false));
        self.open_starts.push(open_start);
    }
    fn point(&mut self, from: usize, to: usize, value: &Mark, active: &[Mark], open_start: usize, index: usize) {
        self.calls.push((from, to, vec![value.name], true));
        self.open_starts.push(open_start);
        self.points.push((active.iter().map(|m| m.name).collect(), index));
    }
}

// covers: state.RangeValue.B3
#[test]
fn a_set_keeps_the_values_it_was_built_with() {
    // F0002 sets `point` on a value object after the set holds it, and cm6 reads the field live in its walks while its
    // `maxPoint` stays as built. A Rust caller cannot reach the values a set holds (`Range::value` and the cursor give
    // `&T`), and a value is moved into its range: changing the caller's copy changes nothing in the set
    // (`state.cm6.229.d1`). The set reads the methods of the values it holds, as built.
    let mut v = mark("v");
    let set = RangeSet::of(&[v.range(2, 5)], false);
    v.point = true;
    assert!(v.point);
    assert_eq!(range_set_max_point(&set), -1);
    let mut c: RangeCursor<Mark> = set.iter(0);
    assert_eq!(c.value().map(|m| m.point), Some(false));
    c.next();
    assert!(c.value().is_none());
    let mut all = Record::default();
    assert_eq!(RangeSet::spans(std::slice::from_ref(&set), 0, 10, &mut all, None), 0);
    let shape: Vec<_> = all.calls.iter().map(|(f, t, a, p)| (*f, *t, a.clone(), *p)).collect();
    assert_eq!(shape, [(0, 2, vec![], false), (2, 5, vec!["v"], false), (5, 10, vec![], false)]);
    // with a minimum point size, a layer without points is left out
    let mut points = Record::default();
    RangeSet::spans(&[set], 0, 10, &mut points, Some(0));
    assert_eq!(points.calls, [(0, 10, vec![], false)]);
}

// ---- the bounds of a query (D17, state.cm6.187.d1) ----------------------------------------------------------------

/// cm6's end sentinel, the position of an ended cursor (`C.Far`, `mirrors/cm6/state/src/rangeset.ts:98`).
const FAR: usize = 1_000_000_000;

/// The set of the scripts: `RangeSet.of([a.range(1, 2), b.range(4, 6)])`.
fn ab() -> RangeSet<Mark> {
    RangeSet::of(&[mark("a").range(1, 2), mark("b").range(4, 6)], false)
}

/// What a cursor yields from where it stands, and where it ends: the `list` of `values.ts`.
fn rest(mut c: RangeCursor<Mark>) -> (Vec<(usize, usize, &'static str)>, usize, usize) {
    let mut out = Vec::new();
    while let Some(v) = c.value() {
        out.push((c.from(), c.to(), v.name));
        c.next();
    }
    (out, c.from(), c.to())
}

// covers: state.cm6.187.d1, D17
// `conformance-rangeset.jsonl:159`, `:197`, `:198`, `:237`: a start at or above 2^63 ends the cursor, as in cm6
#[test]
fn a_cursor_started_beyond_every_range_has_ended() {
    let s = ab();
    let ended = (vec![], FAR, FAR);
    // values.out "iter 2^64", "iter 2^63", "iter 2e9"
    assert_eq!(rest(s.iter(usize::MAX)), ended);
    assert_eq!(rest(s.iter(1 << 63)), ended);
    assert_eq!(rest(s.iter(2_000_000_000)), ended);
    // values.out "iterSets 2^64"
    assert_eq!(rest(RangeSet::iter_sets(&[s.clone(), s.clone()], usize::MAX)), ended);
    // values.out "goto 2^64": goto after one next
    let mut c = s.iter(0);
    c.next();
    c.goto(usize::MAX);
    assert_eq!(rest(c), ended);
    let mut c = s.iter(0);
    c.next();
    c.goto(1 << 63);
    assert_eq!(rest(c), ended);
}

/// `update` with a filter that rejects every range: what it keeps, and how many times it calls the filter.
fn filtered(filter_from: usize, filter_to: Option<usize>) -> (Vec<(usize, usize, &'static str)>, usize) {
    let mut calls = 0;
    let mut reject = |_: usize, _: usize, _: &Mark| {
        calls += 1;
        false
    };
    let r =
        ab().update(RangeSetUpdate { filter: Some(&mut reject), filter_from, filter_to, ..RangeSetUpdate::default() });
    (list(&r), calls)
}

// covers: state.cm6.187.d1, D17
// `conformance-rangeset.jsonl:182`, `:183`: the bounds of the filter compare as the numbers they are
#[test]
fn update_filters_up_to_and_from_any_bound() {
    // values.out "update filter false 0 18446744073709552000", "… 0 undefined", "… 0 100"
    assert_eq!(filtered(0, Some(usize::MAX)), (vec![], 2));
    assert_eq!(filtered(0, None), (vec![], 2));
    assert_eq!(filtered(0, Some(100)), (vec![], 2));
    // values.out "update filter false 18446744073709552000 undefined": beyond every range, nothing filtered
    assert_eq!(filtered(usize::MAX, None), (vec![(1, 2, "a"), (4, 6, "b")], 0));
}

fn between(from: usize, to: usize) -> Vec<(usize, usize, &'static str)> {
    let mut calls = Vec::new();
    ab().between(from, to, |f, t, v| {
        calls.push((f, t, v.name));
        true
    });
    calls
}

// covers: state.cm6.187.d1, D17
// `conformance-rangeset.jsonl:193`, `:196`
#[test]
fn between_reports_up_to_and_from_any_bound() {
    // values.out "between 0 2^64", "between 2^63 10", "between 2^63 2^64"
    assert_eq!(between(0, usize::MAX), [(1, 2, "a"), (4, 6, "b")]);
    assert_eq!(between(1 << 63, 10), []);
    assert_eq!(between(1 << 63, usize::MAX), []);
}

#[derive(Default)]
struct Compared {
    calls: Vec<(&'static str, usize, usize)>,
}

impl RangeComparator<Mark> for Compared {
    fn compare_range(&mut self, from: usize, to: usize, _: &[Mark], _: &[Mark]) {
        self.calls.push(("range", from, to));
    }
    fn compare_point(&mut self, from: usize, to: usize, _: Option<&Mark>, _: Option<&Mark>) {
        self.calls.push(("point", from, to));
    }
}

// covers: state.cm6.187.d1, D17
// `conformance-rangeset.jsonl:199`, `:204`: a minimum point size of usize::MAX leaves every layer out
#[test]
fn a_minimum_point_size_of_any_size_leaves_out_the_smaller_layers() {
    let new = RangeSet::of(&[mark("a").range(1, 3)], false);
    let empty = ChangeSet::empty(10);
    // values.out "compare minPointSize 2^64", "compare minPointSize none"
    let mut cmp = Compared::default();
    RangeSet::compare(&[ab()], std::slice::from_ref(&new), &empty, &mut cmp, Some(usize::MAX));
    assert_eq!(cmp.calls, []);
    let mut cmp = Compared::default();
    RangeSet::compare(&[ab()], &[new], &empty, &mut cmp, None);
    assert_eq!(cmp.calls, [("range", 2, 3), ("range", 4, 6)]);
    // values.out "spans 0 10 minPointSize 2^64", "spans 0 10"
    let mut it = Record::default();
    assert_eq!(RangeSet::spans(&[ab()], 0, 10, &mut it, Some(usize::MAX)), 0);
    assert_eq!(it.calls, [(0, 10, vec![], false)]);
    assert_eq!(it.open_starts, [0], "values.out \"spans 0 10 minPointSize 2^64\": each span's openStart");
    let mut it = Record::default();
    assert_eq!(RangeSet::spans(&[ab()], 0, 10, &mut it, None), 0);
    let five = [(0, 1, vec![], false), (1, 2, vec!["a"], false), (2, 4, vec![], false), (4, 6, vec!["b"], false)];
    assert_eq!(it.calls[..4], five);
    assert_eq!(it.calls[4..], [(6, 10, vec![], false)]);
    assert_eq!(it.open_starts, [0, 0, 0, 0, 0], "values.out \"spans 0 10\": each span's openStart");
}

/// Runs `f` on a thread and gives its result, failing when it does not return within 5 s: where cm6 does not return,
/// Ferrum must (`state.cm6.189.d2`, `state.cm6.190.d2`).
fn returns<R: Send + 'static>(f: impl FnOnce() -> R + Send + 'static) -> R {
    let (tx, rx) = mpsc::channel();
    std::thread::spawn(move || {
        let _ = tx.send(f());
    });
    match rx.recv_timeout(Duration::from_secs(5)) {
        Ok(r) => r,
        Err(mpsc::RecvTimeoutError::Timeout) => panic!("the call does not return within 5 s"),
        Err(mpsc::RecvTimeoutError::Disconnected) => panic!("the call panicked"),
    }
}

fn point(name: &'static str) -> Mark {
    Mark { name, point: true }
}

// covers: state.cm6.189.d2, state.cm6.187.d1
// `conformance-rangeset.jsonl:200` to `:202`
#[test]
fn eq_returns_for_every_bound() {
    // patched.out (cm6 under the patch of state.cm6.189.d2): two sets of one range [1, 5] with equal values
    for to in [999_999_999, 1_000_000_000, 2_000_000_000, 1 << 63, usize::MAX] {
        let equal = returns(move || {
            let a = RangeSet::of(&[mark("one").range(1, 5)], false);
            let a2 = RangeSet::of(&[mark("one").range(1, 5)], false);
            RangeSet::eq(&[a], &[a2], 0, to)
        });
        assert!(equal, "patched.out \"eq equal [1,5] to {to}\"");
    }
    // patched.out "eq differing to …": two sets of points that differ after the first boundary
    for to in [999_999_999, 1_000_000_000, 2_000_000_000, usize::MAX] {
        let equal = returns(move || {
            let x = RangeSet::of(&[point("p").range(1, 2), point("q").range(4, 6)], false);
            let y = RangeSet::of(&[point("p").range(1, 2), point("r").range(4, 6)], false);
            RangeSet::eq(&[x], &[y], 0, to)
        });
        assert!(!equal, "patched.out \"eq differing to {to}\"");
    }
    // patched.out "eq unequal values [1,5] to 2^64": ranges that are not points are not compared by value
    let equal = returns(|| {
        let a = RangeSet::of(&[mark("one").range(1, 5)], false);
        let b = RangeSet::of(&[mark("two").range(1, 5)], false);
        RangeSet::eq(&[a], &[b], 0, usize::MAX)
    });
    assert!(equal);
    // values.out "eq differing from 2^64 to 999999999", "eq differing from 0 to 999999999" (cm6 unpatched returns)
    let x = RangeSet::of(&[point("p").range(1, 2), point("q").range(4, 6)], false);
    let y = RangeSet::of(&[point("p").range(1, 2), point("r").range(4, 6)], false);
    assert!(RangeSet::eq(std::slice::from_ref(&x), std::slice::from_ref(&y), usize::MAX, 999_999_999));
    assert!(!RangeSet::eq(&[x], &[y], 0, 999_999_999));
}

// covers: state.cm6.190.d2, state.cm6.187.d1
// `conformance-rangeset.jsonl:203`
#[test]
fn spans_returns_for_every_bound() {
    // patched.out "spans [1,5] 0 <to>" (cm6 under the patch of state.cm6.189.d2): the last span reaches `to`
    for to in [999_999_999, 1_000_000_000, 2_000_000_000, usize::MAX] {
        let (calls, open_starts, open) = returns(move || {
            let a = RangeSet::of(&[mark("one").range(1, 5)], false);
            let mut it = Record::default();
            let open = RangeSet::spans(&[a], 0, to, &mut it, None);
            (it.calls, it.open_starts, open)
        });
        assert_eq!(calls, [(0, 1, vec![], false), (1, 5, vec!["one"], false), (5, to, vec![], false)], "to {to}");
        assert_eq!(open_starts, [0, 0, 0], "each span's openStart, to {to}");
        assert_eq!(open, 0);
    }
    // patched.out "spans [1,5] 9223372036854776000 18446744073709552000": from 2^63 to usize::MAX, one empty span
    let (calls, open_starts, open) = returns(|| {
        let a = RangeSet::of(&[mark("one").range(1, 5)], false);
        let mut it = Record::default();
        let open = RangeSet::spans(&[a], 1 << 63, usize::MAX, &mut it, None);
        (it.calls, it.open_starts, open)
    });
    assert_eq!(calls, [(1 << 63, usize::MAX, vec![], false)]);
    assert_eq!(open_starts, [0], "its openStart");
    assert_eq!(open, 0);
}

// covers: state.cm6.183.d2
#[test]
fn update_adds_a_range_at_or_above_1e9_after_every_range_of_the_set() {
    // update.out (cm6 under the patch of state.cm6.183.d2): a range [from, from + 1024] added after [1, 2], [10, 20];
    // unpatched cm6 throws a TypeError at 2e9 and 2^62. Every position is a double that is the exact integer.
    for from in [999_999_000, 1_000_000_000, 2_000_000_000, P62] {
        let (ranges, size) = returns(move || {
            let set = RangeSet::of(&[mark("a").range(1, 2), mark("b").range(10, 20)], false);
            let add = vec![mark("d").range(from, from + 1024)];
            let updated = set.update(RangeSetUpdate { add, ..RangeSetUpdate::default() });
            (list(&updated), updated.size())
        });
        assert_eq!(
            ranges,
            [(1, 2, "a"), (10, 20, "b"), (from, from + 1024, "d")],
            "update.out \"update [1,2] [10,20] add {from}\""
        );
        assert_eq!(size, 3, "update.out \"update [1,2] [10,20] add {from}\"");
    }
    // update.out "update [1,2] [10,20] [2^62,2^62+1024] add 2^62+2048": unpatched cm6 does not return
    let (ranges, size) = returns(|| {
        let set =
            RangeSet::of(&[mark("a").range(1, 2), mark("b").range(10, 20), mark("c").range(P62, P62 + 1024)], false);
        let add = vec![mark("d").range(P62 + 2048, P62 + 3072)];
        let updated = set.update(RangeSetUpdate { add, ..RangeSetUpdate::default() });
        (list(&updated), updated.size())
    });
    assert_eq!(ranges, [(1, 2, "a"), (10, 20, "b"), (P62, P62 + 1024, "c"), (P62 + 2048, P62 + 3072, "d")]);
    assert_eq!(size, 4);
}

/// A call of `compare`, as `(kind, from, to, names of the old side, names of the new side)`.
type CompareCall = (&'static str, usize, usize, Vec<&'static str>, Vec<&'static str>);

/// The calls of `compare`.
#[derive(Default)]
struct CompareCalls {
    calls: Vec<CompareCall>,
}

impl RangeComparator<Mark> for CompareCalls {
    fn compare_range(&mut self, from: usize, to: usize, a: &[Mark], b: &[Mark]) {
        let names = |xs: &[Mark]| xs.iter().map(|m| m.name).collect();
        self.calls.push(("range", from, to, names(a), names(b)));
    }
    fn compare_point(&mut self, from: usize, to: usize, a: Option<&Mark>, b: Option<&Mark>) {
        let names = |x: Option<&Mark>| x.map(|m| m.name).into_iter().collect();
        self.calls.push(("point", from, to, names(a), names(b)));
    }
}

// covers: state.cm6.188.d3
#[test]
fn compare_returns_over_a_document_of_1e9_or_longer() {
    // compare.out (cm6 under the patch of state.cm6.188.d3): old set [1, 2], [10, 20], new set [1, 2], [10, 30]; the
    // last three do not return in unpatched cm6. 2^62 + 4096 is a double that is the exact integer.
    let compared = |changes: fn() -> ChangeSet| {
        returns(move || {
            let old = RangeSet::of(&[mark("a").range(1, 2), mark("b").range(10, 20)], false);
            let new = RangeSet::of(&[mark("a").range(1, 2), mark("b").range(10, 30)], false);
            let mut cmp = CompareCalls::default();
            RangeSet::compare(&[old], &[new], &changes(), &mut cmp, None);
            cmp.calls
        })
    };
    let b_extended = [("range", 20, 30, vec![], vec!["b"])];
    // compare.out "compare [1,2] [10,20] to [1,2] [10,30] over empty 999999000"
    assert_eq!(compared(|| ChangeSet::empty(999_999_000)), b_extended);
    // compare.out "compare [1,2] [10,20] to [1,2] [10,30] over empty 2000000000"
    assert_eq!(compared(|| ChangeSet::empty(2_000_000_000)), b_extended);
    // compare.out "compare [1,2] [10,20] to [1,2] [10,30] over empty 2^62+4096"
    assert_eq!(compared(|| ChangeSet::empty(P62 + 4096)), b_extended);
    // compare.out "compare [1,2] [10,20] to [1,2] [10,30] over delete 0 to 1500000000 of 1500000010": the old side
    // beyond 1e9, the new side below it
    let delete =
        || ChangeSet::of(ChangeSpec::Change { from: 0, to: Some(1_500_000_000), insert: None }, 1_500_000_010, None);
    assert_eq!(compared(delete), [("range", 1, 2, vec![], vec!["a"])]);
}

// ---- many layers (state.cm6.181.d1) -------------------------------------------------------------------------------

/// The `sum` of `layers.ts`: size, ranges iterated, the sums of their `from` and `to`, the first and the last.
fn sum(s: &RangeSet<Mark>) -> (usize, usize, usize, usize, (usize, usize), (usize, usize)) {
    let (mut k, mut f, mut t, mut first, mut last) = (0, 0, 0, None, (0, 0));
    let mut c = s.iter(0);
    while c.value().is_some() {
        k += 1;
        f += c.from();
        t += c.to();
        first.get_or_insert((c.from(), c.to()));
        last = (c.from(), c.to());
        c.next();
    }
    (s.size(), k, f, t, first.unwrap_or_default(), last)
}

// covers: state.cm6.181.d1, state.RangeSet.update.B9
// `conformance-rangeset.jsonl:59`, `:98`: n nested ranges [i, 2n - i] make n layers; cm6 recurses once per layer and
// exhausts the engine's stack, the reference is its run on a stack large enough (`layers.ts`)
//
// A stack overflow aborts the process (no `catch_unwind` contains it, D11), so the test runs itself again as a child
// process and asserts that the child succeeds: an abort fails this test alone.
#[test]
fn a_set_of_twenty_thousand_layers_is_handled_on_a_small_stack() {
    const CHILD: &str = "FERRUM_WRITTEN_LAYERS_CHILD";
    if std::env::var_os(CHILD).is_none() {
        let name = "a_set_of_twenty_thousand_layers_is_handled_on_a_small_stack";
        let out = std::process::Command::new(std::env::current_exe().expect("the test binary"))
            .args(["--exact", name, "--test-threads=1"])
            .env(CHILD, "1")
            .output()
            .expect("the child process");
        let stderr = String::from_utf8_lossy(&out.stderr);
        assert!(out.status.success(), "the child failed ({}): {stderr}", out.status);
        return;
    }
    let worker = std::thread::Builder::new()
        .stack_size(2 * 1024 * 1024)
        .spawn(|| {
            let n = 20_000;
            let ranges: Vec<Range<Mark>> = (0..n).map(|i| mark("v").range(i, 2 * n - i)).collect();
            let set = RangeSet::of(&ranges, false);
            // layers.out "built"
            assert_eq!(sum(&set), (20000, 20000, 199_990_000, 600_010_000, (0, 40000), (19999, 20001)));
            let mut even = |from: usize, _: usize, _: &Mark| from.is_multiple_of(2);
            let updated = set.update(RangeSetUpdate {
                filter: Some(&mut even),
                add: vec![mark("v").range(n, n + 1)],
                sort: true,
                ..RangeSetUpdate::default()
            });
            // layers.out "updated"
            assert_eq!(sum(&updated), (10001, 10001, 100_010_000, 300_030_001, (0, 40000), (20000, 20001)));
            let changes = ChangeSet::of(
                ChangeSpec::List(vec![
                    ChangeSpec::Change { from: 0, to: None, insert: Some("x".into()) },
                    ChangeSpec::Change { from: n, to: Some(n + 10), insert: None },
                ]),
                2 * n,
                None,
            );
            let mapped = set.map(&changes);
            // layers.out "mapped"
            assert_eq!(sum(&mapped), (20000, 20000, 200_010_000, 599_830_045, (1, 39991), (20000, 20001)));
            drop((set, updated, mapped));
        })
        .expect("a thread");
    worker.join().expect("built, updated, mapped, sized and dropped on a 2 MiB stack");
    // "dropped at every depth" (`conformance-rangeset.jsonl:363`, `:344`, `:349`): a set of 20,000 layers and a builder
    // left unfinished with 20,000 layers, each dropped on a 64 KiB stack, where a drop that recursed once per layer
    // overflows (D11 (a)); the drop of each is iterative
    let n = 20_000;
    let set = RangeSet::of(&(0..n).map(|i| mark("v").range(i, 2 * n - i)).collect::<Vec<_>>(), false);
    let small = || std::thread::Builder::new().stack_size(64 * 1024);
    small().spawn(move || drop(set)).expect("a thread").join().expect("a set of 20,000 layers dropped on 64 KiB");
    let mut b = RangeSetBuilder::new();
    for i in 0..n {
        b.add(i, 2 * n - i, mark("v"));
    }
    small().spawn(move || drop(b)).expect("a thread").join().expect("an unfinished builder dropped on 64 KiB");
}

// passes against the skeleton: a property of the types the skeleton declares, checked when the test compiles
#[test]
fn the_public_value_types_are_send_and_sync() {
    fn send_sync<T: Send + Sync>() {}
    send_sync::<RangeSet<Mark>>();
    send_sync::<Range<Mark>>();
    send_sync::<RangeCursor<Mark>>();
    send_sync::<RangeSetBuilder<Mark>>();
}

// ---- conformance step 5 (d) W2c: Q158, positions above `isize::MAX` in a range set ----------------------------------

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

/// The message of `design.md` section 5 for a range added with a position above `isize::MAX` (D17, Q158).
const ABOVE: &str = "A range set cannot hold a position above isize::MAX";

/// The positions of Q158 above `isize::MAX`: 2^63 and `usize::MAX`, each as the `from` and `to` of a range, as the `to`
/// only, and as the `from` only, with a `to` of 0 and of `isize::MAX` (a range stored with `from` after `to`,
/// `state.cm6.201.d1`; `conformance-rangeset.jsonl:364` to `:366`, the mutants of `:341` to `:343`).
fn above() -> Vec<(usize, usize)> {
    let max = isize::MAX as usize;
    [1usize << 63, usize::MAX].into_iter().flat_map(|p| [(p, p), (0, p), (p, 0), (p, max)]).collect()
}

// covers: D17, state.cm6.187.d1
// Q158 (`docs/decisions/ferrum-state.md` "Q157 to Q161"), `conformance-rangeset.jsonl:220` to `:224`, `:226` to `:228`:
// cm6 stores such a range as a double (`mirrors/cm6/state/src/rangeset.ts:524-539`); Ferrum holds no position above
// `isize::MAX` and panics with the message of `design.md` section 5, on a new builder and after a first range
#[test]
fn a_builder_given_a_position_above_isize_max_panics() {
    for (from, to) in above() {
        let mut b = RangeSetBuilder::new();
        assert_eq!(panics(|| b.add(from, to, mark("a"))), ABOVE, "add({from}, {to}) on a new builder");
        let mut b = RangeSetBuilder::new();
        b.add(1, 2, mark("a"));
        assert_eq!(panics(|| b.add(from, to, mark("b"))), ABOVE, "add({from}, {to}) after add(1, 2)");
    }
}

// covers: D17, state.cm6.187.d1
// Q158, `conformance-rangeset.jsonl:220`: `RangeSet::of` builds through the same check, sorted or not
#[test]
fn range_set_of_a_position_above_isize_max_panics() {
    for (from, to) in above() {
        for sort in [false, true] {
            let message = panics(|| drop(RangeSet::of(&[mark("a").range(1, 2), mark("b").range(from, to)], sort)));
            assert_eq!(message, ABOVE, "of [1, 2], [{from}, {to}], sort {sort}");
        }
    }
}

// covers: D17, state.cm6.187.d1
// Q158, `conformance-rangeset.jsonl:185`, `:186`: the ranges `update` adds, on a set that is not empty and on the empty
// set
#[test]
fn update_adding_a_position_above_isize_max_panics() {
    for (from, to) in above() {
        for sort in [false, true] {
            let add = vec![mark("b").range(from, to)];
            let message =
                panics(|| drop(ab().update(RangeSetUpdate { add: add.clone(), sort, ..RangeSetUpdate::default() })));
            assert_eq!(message, ABOVE, "update of [1, 2], [4, 6] adding [{from}, {to}], sort {sort}");
            let message = panics(|| {
                drop(RangeSet::<Mark>::empty().update(RangeSetUpdate { add, sort, ..RangeSetUpdate::default() }))
            });
            assert_eq!(message, ABOVE, "update of the empty set adding [{from}, {to}], sort {sort}");
        }
    }
}

// covers: D17, state.cm6.187.d1
// D17 stores a position of at most `isize::MAX` (`conformance-rangeset.jsonl:364` to `:366`, the mutants of `:341` to
// `:343`): a range at `isize::MAX`, from it, to it, and both, is stored by a builder, by `RangeSet::of` and by
// `update`, and listed as given. cm6 stores any double; the value is D17's bound, which no cm6 run gives.
#[test]
fn a_range_at_isize_max_is_stored() {
    let max = isize::MAX as usize;
    for (from, to) in [(max, max), (0, max), (max, 0)] {
        let mut b = RangeSetBuilder::new();
        b.add(from, to, mark("a"));
        assert_eq!(list(&b.finish()), [(from, to, "a")], "add({from}, {to})");
        assert_eq!(list(&RangeSet::of(&[mark("a").range(from, to)], false)), [(from, to, "a")], "of [{from}, {to}]");
    }
    for (from, to) in [(max, max), (0, max)] {
        let add = vec![mark("c").range(from, to)];
        let updated = ab().update(RangeSetUpdate { add, sort: true, ..RangeSetUpdate::default() });
        let mut want = vec![(1, 2, "a"), (4, 6, "b"), (from, to, "c")];
        want.sort_by_key(|r| r.0);
        assert_eq!(list(&updated), want, "update adding [{from}, {to}]");
    }
}

/// A set at the top of the domain: its ranges through `RangeSet::of` and through a builder, `update` adding `add`
/// (sorted), and `map` through `changes`, each listed with `list`, with the sizes of the set and of the update.
type Control = (
    Vec<(usize, usize, &'static str)>,
    usize,
    Vec<(usize, usize, &'static str)>,
    Vec<(usize, usize, &'static str)>,
    usize,
    Vec<(usize, usize, &'static str)>,
);

fn control(ranges: &[Range<Mark>], add: Range<Mark>, changes: &ChangeSet) -> Control {
    let set = RangeSet::of(ranges, false);
    let mut b = RangeSetBuilder::new();
    for r in ranges {
        b.add(r.from(), r.to(), r.value().clone());
    }
    let built = b.finish();
    let updated = set.update(RangeSetUpdate { add: vec![add], sort: true, ..RangeSetUpdate::default() });
    let mapped = set.map(changes);
    (list(&set), set.size(), list(&built), list(&updated), updated.size(), list(&mapped))
}

/// 2^63 - 1024, the largest double below 2^63, and 2^62.
const TOP: usize = 9223372036854774784;
const P62: usize = 1 << 62;

// covers: D17, state.cm6.187.d1
// Q158's control (`design.md` section 2, the sentinel arithmetic): between 1e9 and `isize::MAX` Ferrum stores a range
// and computes as cm6 does. values.out "Q158 a range at 2^62", "Q158 a range ending at 2^63-1024", "Q158 a first range at
// 2^63-1024": every position is a multiple of 1024, so cm6's doubles are the exact integers (D17), written by the
// script with `BigInt`. The added ranges are below 1e9 and the sets are not compared: above 1e9 cm6's `update` adding
// after the last range and its `compare` do not return (`values.ts`, the comment of Q158's control)
#[test]
fn sets_at_the_top_of_the_domain_are_built_updated_and_mapped_as_cm6_does() {
    let insert_1024 = ChangeSet::of(
        ChangeSpec::Change { from: 0, to: None, insert: Some("x".repeat(1024).into()) },
        P62 + 4096,
        None,
    );
    let got = control(&[mark("a").range(1, 2), mark("b").range(P62, P62 + 1024)], mark("c").range(5, 6), &insert_1024);
    let of = vec![(1, 2, "a"), (P62, P62 + 1024, "b")];
    let updated = vec![(1, 2, "a"), (5, 6, "c"), (P62, P62 + 1024, "b")];
    let mapped = vec![(1025, 1026, "a"), (P62 + 1024, P62 + 2048, "b")];
    assert_eq!(got, (of.clone(), 2, of, updated, 3, mapped), "values.out \"Q158 a range at 2^62\"");

    let delete_1024 = || ChangeSet::of(ChangeSpec::Change { from: 0, to: Some(1024), insert: None }, TOP, None);
    let got = control(&[mark("a").range(1, 2), mark("b").range(P62, TOP)], mark("c").range(5, 6), &delete_1024());
    let of = vec![(1, 2, "a"), (P62, TOP, "b")];
    let updated = vec![(1, 2, "a"), (5, 6, "c"), (P62, TOP, "b")];
    let mapped = vec![(0, 0, "a"), (P62 - 1024, TOP - 1024, "b")];
    assert_eq!(got, (of.clone(), 2, of, updated, 3, mapped), "values.out \"Q158 a range ending at 2^63-1024\"");

    // at 5bc7737 a debug build panics `attempt to subtract with overflow` here: the builder subtracts its first
    // sentinel from the range's `from` (Q158)
    let got = control(&[mark("b").range(TOP, TOP)], mark("a").range(5, 6), &delete_1024());
    let of = vec![(TOP, TOP, "b")];
    let updated = vec![(5, 6, "a"), (TOP, TOP, "b")];
    let mapped = vec![(TOP - 1024, TOP - 1024, "b")];
    assert_eq!(got, (of.clone(), 1, of, updated, 2, mapped), "values.out \"Q158 a first range at 2^63-1024\"");
}

// ---- conformance step 5 (e) W5: the throw of `change.ts:140` through `RangeSet::compare` --------------------------

// covers: state.ChangeDesc.mapPos.B6, state.RangeSet^compare.B2
// The row of `mirrors/cm6/state/src/change.ts:140` (`ChangeDesc.mapPos`) in `raw/throws.jsonl`, at its public entry
// `RangeSet.compare (findSharedChunks with a textDiff, rangeset.ts:577)`: the record of I3a (`docs/decisions/method.md`
// "I3a and the 3-in-4 rule", *cm6 on the stated pair*). A chunk of a set in both groups is mapped through the text diff,
// which throws for its position 15 beyond the diff's length 10; a set only in the old group is never mapped, and the
// comparison runs over the diff's gaps, which end before 15.
#[test]
fn compare_maps_a_shared_chunk_through_the_diff_and_panics_beyond_its_length() {
    let s = RangeSet::of(&[mark("a").range(15, 20)], false);
    let t = RangeSet::of(&[mark("b").range(4, 6)], false);
    let diff = ChangeSet::of(ChangeSpec::Change { from: 2, to: None, insert: Some("x".into()) }, 10, None);
    // values.out "I3a compare [s] [s, t] over insert x at 2 of 10"
    let mut cmp = CompareCalls::default();
    let message =
        panics(|| RangeSet::compare(std::slice::from_ref(&s), &[s.clone(), t.clone()], &diff, &mut cmp, None));
    assert_eq!(message, "Position 15 is out of range for changeset of length 10");
    assert_eq!(cmp.calls, []);
    // values.out "I3a compare [s] [t] over insert x at 2 of 10"
    let mut cmp = CompareCalls::default();
    RangeSet::compare(&[s], &[t], &diff, &mut cmp, None);
    assert_eq!(cmp.calls, [("range", 4, 6, vec![], vec!["b"])]);
}

// ---- conformance step 5 (g′) W9b ----------------------------------------------------------------------------------

// `conformance-rangeset.jsonl:348` (the mutant `src/rangeset.rs:934:26`): `RangeSet::eq` returns `true` only once a
// span ends after `to` (`mirrors/cm6/state/src/rangeset.ts:400-406`), so sets that differ only at a point starting at
// `to` are unequal up to `to`. One case, with no decision row: no `// covers:` line (M50).
#[test]
fn eq_counts_a_difference_at_a_point_that_starts_at_to() {
    let a = RangeSet::of(&[mark("m").range(0, 5), point("p").range(5, 7)], false);
    let b = RangeSet::of(&[mark("m").range(0, 5), point("q").range(5, 7)], false);
    let eq = |to: usize| RangeSet::eq(std::slice::from_ref(&a), std::slice::from_ref(&b), 0, to);
    // gprime.out "eq differ at 5 to 4", "eq differ at 5 to 5", "eq differ at 5 to 6"
    assert!(eq(4));
    assert!(!eq(5));
    assert!(!eq(6));
}

// covers: state.cm6.190.d3
// `conformance-rangeset.jsonl:353` (the branch `src/rangeset.rs:1857:16`): an active range that ends at exactly 1e9 in
// `RangeSet::spans` gives what cm6 gives for an end above 1e9, where cm6 itself throws a `TypeError`: at both of the
// row's sites, `findMinIndex`'s tie (`mirrors/cm6/state/src/rangeset.ts:917`) and `HeapCursor.forward` meeting its
// ended cursor (`:705`, `conformance-rangeset.jsonl:372`). The expected values are cm6's for the same sets with the end
// 1e9 + 1 (gprime.ts and values.ts, unpatched), as the row decides.
#[test]
fn spans_over_a_range_ending_at_1e9_gives_cm6_s_result_for_an_end_above_it() {
    let e9 = 1_000_000_000;
    // gprime.out "190.d3 spans [0,1e9+1] 0 10": span(0, 10, [v], 0), returns 1
    let mut it = Record::default();
    let open = RangeSet::spans(&[RangeSet::of(&[mark("v").range(0, e9)], false)], 0, 10, &mut it, None);
    assert_eq!((it.calls, it.open_starts, open), (vec![(0, 10, vec!["v"], false)], vec![0], 1));
    // gprime.out "190.d3 spans [1,2] point [5,1e9+1] 0 999999999": three spans and the point, its active values none,
    // openStart 0, index 0; returns 1
    let set = RangeSet::of(&[mark("r").range(1, 2), point("P").range(5, e9)], false);
    let mut it = Record::default();
    let open = RangeSet::spans(&[set], 0, 999_999_999, &mut it, None);
    let calls =
        vec![(0, 1, vec![], false), (1, 2, vec!["r"], false), (2, 5, vec![], false), (5, 999_999_999, vec!["P"], true)];
    assert_eq!((it.calls, it.open_starts, it.points, open), (calls, vec![0, 0, 0, 0], vec![(vec![], 0)], 1));
    // The row's second site (`conformance-rangeset.jsonl:372`): a heap cursor, where `HeapCursor.forward` meets its
    // ended cursor at 1e9 (`mirrors/cm6/state/src/rangeset.ts:705`; values.out "W11 spans … at 1e9": cm6 throws its
    // TypeError there, site rangeset.ts:705). Two sets, the point beside a second set:
    for to in [10, 999_999_999] {
        let sets = [
            RangeSet::of(&[mark("r").range(1, 2), point("P").range(5, e9)], false),
            RangeSet::of(&[mark("x").range(3, 4)], false),
        ];
        let mut it = Record::default();
        let open = RangeSet::spans(&sets, 0, to, &mut it, None);
        // values.out "W11 spans [[r 1-2, P 5-1e9+1], [x 3-4]] 0 10" and "… 0 999999999": five spans and the point,
        // every openStart 0, the point's active values none and its index 0; returns 1
        let calls = vec![
            (0, 1, vec![], false),
            (1, 2, vec!["r"], false),
            (2, 3, vec![], false),
            (3, 4, vec!["x"], false),
            (4, 5, vec![], false),
            (5, to, vec!["P"], true),
        ];
        assert_eq!(
            (it.calls, it.open_starts, it.points, open),
            (calls, vec![0; 6], vec![(vec![], 0)], 1),
            "values.out \"W11 spans [[r 1-2, P 5-1e9+1], [x 3-4]] 0 {to}\""
        );
    }
    // One set of two layers, sorted by `of`: [a 0-10] above [b 1-3, P 5-1e9] (values.out "W11 one set layers [a 0-10,
    // P 5-1e9+1, b 1-3]")
    for to in [10, 999_999_999] {
        let set = RangeSet::of(&[mark("a").range(0, 10), point("P").range(5, e9), mark("b").range(1, 3)], true);
        let mut it = Record::default();
        let open = RangeSet::spans(&[set], 0, to, &mut it, None);
        // values.out "W11 spans [[a 0-10, P 5-1e9+1, b 1-3]] 0 10" and "… 0 999999999": the active values in cm6's
        // order (b before a) and openStart 1 once b opens inside a; returns 1
        let calls = vec![
            (0, 1, vec!["a"], false),
            (1, 3, vec!["b", "a"], false),
            (3, 5, vec!["a"], false),
            (5, to, vec!["P"], true),
        ];
        assert_eq!(
            (it.calls, it.open_starts, it.points, open),
            (calls, vec![0, 1, 1, 0], vec![(vec![], 0)], 1),
            "values.out \"W11 spans [[a 0-10, P 5-1e9+1, b 1-3]] 0 {to}\""
        );
    }
}

// covers: state.cm6.190.d3
// `conformance-rangeset.jsonl:371`: the row's other two functions. An active range and a point that end at exactly 1e9
// in `RangeSet::compare` and `RangeSet::eq` give what cm6 gives for an end above 1e9, where cm6 itself throws a
// `TypeError` (`mirrors/cm6/state/src/rangeset.ts:917`, `:705`; the second site, `conformance-rangeset.jsonl:372`, by
// the heap cursor's cases). The expected values are cm6's for the same sets with the end 1e9 + 1 (g2prime.ts and
// values.ts, unpatched), as the row decides; the comparisons run over a document of length 10.
#[test]
fn compare_and_eq_over_a_range_ending_at_1e9_give_cm6_s_result_for_an_end_above_it() {
    let e9 = 1_000_000_000;
    let (v, w) = (RangeSet::of(&[mark("v").range(0, e9)], false), RangeSet::of(&[mark("w").range(0, e9)], false));
    let p = RangeSet::of(&[mark("r").range(1, 2), point("P").range(5, e9)], false);
    let q = RangeSet::of(&[mark("r").range(1, 2), point("Q").range(5, e9)], false);
    // g2prime.out "190.d3 compare [v 0-1e9+1] [w 0-1e9+1] empty(10)" => [["range",0,10,["v"],["w"]]]
    let mut cmp = CompareCalls::default();
    RangeSet::compare(std::slice::from_ref(&v), std::slice::from_ref(&w), &ChangeSet::empty(10), &mut cmp, None);
    assert_eq!(cmp.calls, [("range", 0, 10, vec!["v"], vec!["w"])]);
    // g2prime.out "190.d3 compare [r 1-2, P 5-1e9+1] [r 1-2, Q 5-1e9+1] empty(10)" => [["point",5,10,"P","Q"]]
    let mut cmp = CompareCalls::default();
    RangeSet::compare(std::slice::from_ref(&p), std::slice::from_ref(&q), &ChangeSet::empty(10), &mut cmp, None);
    assert_eq!(cmp.calls, [("point", 5, 10, vec!["P"], vec!["Q"])]);
    // g2prime.out "190.d3 eq [r 1-2, P 5-1e9+1] [r 1-2, Q 5-1e9+1] 0 10" => false, "... 0 4" => true
    let eq = |a: &RangeSet<Mark>, b: &RangeSet<Mark>, to: usize| {
        RangeSet::eq(std::slice::from_ref(a), std::slice::from_ref(b), 0, to)
    };
    assert!(!eq(&p, &q, 10));
    assert!(eq(&p, &q, 4));
    // g2prime.out "190.d3 eq [v 0-1e9+1] [w 0-1e9+1] 0 10" => true
    assert!(eq(&v, &w, 10));
    // The row's second site (`conformance-rangeset.jsonl:372`): a heap cursor, where `HeapCursor.forward` meets its
    // ended cursor at 1e9 (`mirrors/cm6/state/src/rangeset.ts:705`; values.out "W11 compare … at 1e9": cm6 throws its
    // TypeError there, site rangeset.ts:705; "W11 eq … at 1e9": cm6's `eq` returns the values below). The point
    // beside a second set, and in one set of two layers ([a 0-10] above [b 1-3, P 5-1e9], sorted by `of`).
    let two = |p: Mark| {
        [RangeSet::of(&[mark("r").range(1, 2), p.range(5, e9)], false), RangeSet::of(&[mark("x").range(3, 4)], false)]
            .to_vec()
    };
    let one = |p: Mark| vec![RangeSet::of(&[mark("a").range(0, 10), p.range(5, e9), mark("b").range(1, 3)], true)];
    for (label, make) in [
        ("[[r 1-2, P 5-1e9+1], [x 3-4]]", &two as &dyn Fn(Mark) -> Vec<RangeSet<Mark>>),
        ("[[a 0-10, P 5-1e9+1, b 1-3]]", &one),
    ] {
        let (old, new) = (make(point("P")), make(point("Q")));
        // values.out "W11 compare <label> Q for P empty(10)" => [["point",5,10,"P","Q"]]
        let mut cmp = CompareCalls::default();
        RangeSet::compare(&old, &new, &ChangeSet::empty(10), &mut cmp, None);
        assert_eq!(cmp.calls, [("point", 5, 10, vec!["P"], vec!["Q"])], "values.out \"W11 compare {label} Q for P\"");
        // values.out "W11 eq <label> Q for P 0 4" => true, "… 0 10" => false
        assert!(RangeSet::eq(&old, &new, 0, 4), "values.out \"W11 eq {label} Q for P 0 4\"");
        assert!(!RangeSet::eq(&old, &new, 0, 10), "values.out \"W11 eq {label} Q for P 0 10\"");
    }
}

// ---- improvement delta step 4a, run TF: the tests the round's findings lack ------------------------------------------

// covers: state.RangeSet.B2, state.RangeSet.B4
// Q228 (`docs/decisions/ferrum-state.md` "2026-12-15 · Q232 and Q228"): the helper test of `__test::Chunk::is_empty`
// (`.claude/rules/rust-crates.md`, Tests 4), whose companion `len` is cm6's `chunk.value.length`. A set holding one
// empty range has one chunk, which holds that range: it is not empty. Values: `docs/parity/ferrum-state/written/
// round-findings.ts` on plain cm6, `round-findings.out`, "RangeSet.of one range 0-0 chunks" 1 and "RangeSet.of one
// range 0-0 chunk 0 ranges" 1
#[test]
fn a_chunk_holding_one_empty_range_is_not_empty() {
    let set = RangeSet::of(&[mark("a").range(0, 0)], false);
    let chunks = range_set_chunks(&set);
    assert_eq!(chunks.len(), 1);
    assert_eq!(chunks[0].len(), 1);
    assert!(!chunks[0].is_empty());
}
