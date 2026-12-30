//! When `EditorState::facet` panics with `Invalid tab size 0`: every combination of the dimensions listed in
//! `out/dimensions.md`, on a small domain. One line per call, in the five tab-separated columns `clauses` of
//! `tools/oracle_patch.py` reads: `differ` where the call panics and `same` where it returns, the case's dimensions,
//! the label (`read1`, or `read2` for the same call made again from the same place), the outcome, `-`.

use std::any::Any;
use std::cell::{Cell, RefCell};
use std::collections::BTreeMap;
use std::io::Write;
use std::panic::{AssertUnwindSafe, catch_unwind};

use ferrum_state::{
    ChangeSpec, EditorState, EditorStateConfig, Extension, Facet, FacetConfig, SelectionSpec, Slot, StateEffect,
    StateField, StateFieldSpec, TransactionSpec,
};

/// A value whose `==` agrees with that of its number, or is its negation (`deq`).
#[derive(Clone)]
struct V {
    n: usize,
    negated: bool,
}

impl PartialEq for V {
    fn eq(&self, other: &V) -> bool {
        (self.n == other.n) != self.negated
    }
}

/// The dimensions of a case; `-` where one does not apply.
#[derive(Clone, Copy)]
struct Case {
    product: &'static str,
    build: &'static str,
    at: &'static str,
    read: &'static str,
    fnew: &'static str,
    inputs: &'static str,
    was: &'static str,
    now: &'static str,
    below: &'static str,
    prov: &'static str,
    dep: &'static str,
    tr: &'static str,
    swap: &'static str,
    deq: &'static str,
    dcmp: &'static str,
    dcin: &'static str,
    dcomb: &'static str,
}

type Read = fn(&EditorState) -> String;

thread_local! {
    /// What the function of the first input of `TAB_SIZE` gives now.
    static CURRENT: Cell<usize> = const { Cell::new(2) };
    /// Whether the build under test runs and its call is still to be made.
    static ARMED: Cell<bool> = const { Cell::new(false) };
    /// Whether the new state of the transaction is being built, any intermediate state being finished.
    static LAST: Cell<bool> = const { Cell::new(false) };
    static CASE: Cell<Option<Case>> = const { Cell::new(None) };
    static FACETS: RefCell<Option<Facets>> = const { RefCell::new(None) };
    static KEPT: RefCell<Option<EditorState>> = const { RefCell::new(None) };
    static SEEN: RefCell<Vec<(&'static str, String)>> = const { RefCell::new(Vec::new()) };
}

/// The application's facet that is read, and the one whose input's function makes the read (`pulled`, `late`).
#[derive(Clone)]
struct Facets {
    read: Facet<usize, usize>,
    reader: Facet<usize, usize>,
}

fn first_or_9() -> FacetConfig<usize, usize> {
    FacetConfig::new(|values: &[usize]| values.first().copied().unwrap_or(9))
}

fn message(panic: Box<dyn Any + Send>) -> String {
    match panic.downcast::<String>() {
        Ok(s) => *s,
        Err(p) => p.downcast_ref::<&str>().map_or("?", |s| s).to_string(),
    }
}

fn outcome(f: impl FnOnce() -> usize) -> String {
    match catch_unwind(AssertUnwindSafe(f)) {
        Ok(value) => format!("returns {value}"),
        Err(panic) => message(panic),
    }
}

/// The call under test, made twice.
fn observe(state: &EditorState) {
    let case = CASE.get().unwrap();
    let facets = FACETS.with_borrow(|f| f.clone().unwrap());
    let call: Read = if case.read == "tab" {
        |state| outcome(|| *state.facet(EditorState::TAB_SIZE))
    } else {
        |state| {
            let read = FACETS.with_borrow(|f| f.clone().unwrap()).read;
            outcome(|| *state.facet(&read))
        }
    };
    let calls = || {
        FACETS.set(Some(facets.clone()));
        [("read1", call(state)), ("read2", call(state))]
    };
    let seen =
        if case.at == "thread" { std::thread::scope(|scope| scope.spawn(calls).join().unwrap()) } else { calls() };
    SEEN.with_borrow_mut(|s| s.extend(seen));
}

/// What a function of the application placed at one of `places` does with the state it is given.
fn hook(places: &[&str], state: impl FnOnce() -> EditorState) {
    let Some(case) = CASE.get() else { return };
    if !ARMED.get() || !places.contains(&case.at) {
        return;
    }
    match case.at {
        "pulled" if places.contains(&"field") => {
            // the field's function reads the facet whose input's function makes the call
            let reader = FACETS.with_borrow(|f| f.clone().unwrap()).reader;
            let state = state();
            let _ = catch_unwind(AssertUnwindSafe(|| *state.facet(&reader)));
        }
        "bang" if places.contains(&"field") => KEPT.set(Some(state())),
        "bang" => {
            ARMED.set(false);
            panic!("bang");
        }
        "clone" | "boom" => {
            ARMED.set(false);
            KEPT.set(Some(state()));
            if case.at == "boom" {
                panic!("boom");
            }
        }
        _ => {
            ARMED.set(false);
            observe(&state());
        }
    }
}

const FIELD: &[&str] = &["field", "pulled", "clone", "boom", "bang", "thread"];
const READER: &[&str] = &["pulled", "late", "bang"];

fn number(s: &str) -> usize {
    s.parse().unwrap()
}

/// The field a first input depends on, whose value a change of the document changes.
fn dependency_field(case: Case) -> StateField<V> {
    let negated = case.deq == "n";
    let differs = case.dcmp == "n";
    StateField::define(StateFieldSpec {
        compare: Some(Box::new(move |a: &V, b: &V| (a.n == b.n) != differs)),
        ..StateFieldSpec::new(
            move |state| {
                hook(&["dep"], || state.clone());
                V { n: 0, negated }
            },
            move |value: &V, tr| {
                hook(&["dep"], || tr.state().clone());
                V { n: value.n + usize::from(tr.doc_changed()), negated }
            },
        )
    })
}

/// The facet a first input depends on, whose output a change of the document changes: the slot, its extension in the
/// start state and the one in the new state.
fn dependency_facet(case: Case) -> (Slot, Option<Extension>, Option<Extension>) {
    fn parts<O: PartialEq + Send + Sync + 'static>(
        case: Case,
        mut config: FacetConfig<V, O>,
        numbers: fn(&O) -> Vec<usize>,
    ) -> (Slot, Option<Extension>, Option<Extension>) {
        let negated = case.deq == "n";
        let (output_differs, input_differs) = (case.dcmp == "n", case.dcin == "n");
        config.compare = Some(Box::new(move |a, b| (numbers(a) == numbers(b)) != output_differs));
        config.compare_input = Some(Box::new(move |a: &V, b: &V| (a.n == b.n) != input_differs));
        let facet = Facet::define(config);
        let computed = |more: usize| {
            facet.compute(&[Slot::Doc], move |state: &EditorState| V { n: state.doc().len() + more, negated })
        };
        let old = computed(0);
        let (start, new) = match case.swap {
            "same" => (Some(old), Some(computed(0))),
            "other" => (Some(old), Some(computed(10))),
            "static" => (Some(old), Some(facet.of(V { n: 10, negated }))),
            "appears" => (None, Some(old)),
            "gone" => (Some(old), None),
            _ => (Some(old.clone()), Some(old)),
        };
        (Slot::from(&facet), start, new)
    }
    let negated = case.deq == "n";
    if case.dcomb == "own" {
        let combine = move |values: &[V]| values.first().cloned().unwrap_or(V { n: 0, negated });
        parts(case, FacetConfig::new(combine), |v| vec![v.n])
    } else {
        parts(case, FacetConfig::default(), |v: &Vec<V>| v.iter().map(|v| v.n).collect())
    }
}

fn dynamic_first(inputs: &str) -> bool {
    matches!(inputs, "c" | "n" | "f" | "ec" | "cs" | "cc")
}

/// The extensions of the start state and those of the state under test.
fn extensions(case: Case) -> (Vec<Extension>, Vec<Extension>) {
    let tab = EditorState::TAB_SIZE;
    let (mut start, mut new) = (Vec::new(), Vec::new());
    let mut both = |ext: Extension, in_start: bool, in_new: bool| {
        if in_start {
            start.push(ext.clone());
        }
        if in_new {
            new.push(ext);
        }
    };
    let added = case.build == "reconf";

    // the place of the call; in the intermediate state of a reconfiguration, only a new function runs for certain
    if FIELD.contains(&case.at) {
        let field = StateField::define(StateFieldSpec::new(
            |state| {
                hook(FIELD, || state.clone());
                0usize
            },
            |value: &usize, tr| {
                hook(FIELD, || tr.state().clone());
                *value
            },
        ));
        both(field.extension(), !added, true);
    }
    let counter = StateField::define(StateFieldSpec::new(
        |_| 0usize,
        |value: &usize, _| {
            LAST.set(true);
            value + 1
        },
    ));
    both(counter.extension(), true, true);
    let facets = FACETS.with_borrow(|f| f.clone().unwrap());
    if case.at == "ro" {
        let input = EditorState::READ_ONLY.compute(&[Slot::from(&counter)], |state| {
            hook(&["ro"], || state.clone());
            false
        });
        both(input, !added, true);
    }
    if READER.contains(&case.at) {
        let input = facets.reader.compute(&[Slot::from(&counter)], |state| {
            hook(READER, || state.clone());
            1
        });
        both(input, !added, true);
    }

    // the facet read
    let declared: &[Slot] = &[Slot::from(&**tab)];
    let input = match case.read {
        "rd" => Some(facets.read.compute(declared, |state| state.tab_size())),
        "r" => Some(facets.read.compute(&[], |state| state.tab_size())),
        "d" => Some(facets.read.compute(declared, |_| 1)),
        "rc" => {
            Some(facets.read.compute(&[], |state| catch_unwind(AssertUnwindSafe(|| state.tab_size())).unwrap_or(99)))
        }
        "other" => Some(facets.read.compute(&[], |_| 1)),
        _ => None,
    };
    if let Some(input) = input {
        both(input, case.fnew != "1", true);
    }

    // the dependency of the first input
    let field = dependency_field(case);
    let deps: Vec<Slot> = match case.dep {
        "doc" => vec![Slot::Doc],
        "sel" => vec![Slot::Selection],
        "E" => {
            let negated = case.deq == "n";
            let init = |n: usize| field.init(move |_| V { n, negated });
            let ext = field.extension();
            match case.swap {
                "same" => {
                    both(ext, true, false);
                    both(init(0), false, true);
                }
                "other" => {
                    both(ext, true, false);
                    both(init(10), false, true);
                }
                "appears" => both(ext, false, true),
                "gone" => both(ext, true, false),
                _ => both(ext, true, true),
            }
            vec![Slot::from(&field)]
        }
        "missing" => vec![Slot::from(&field)],
        "D" => {
            let (slot, in_start, in_new) = dependency_facet(case);
            if let Some(ext) = in_start {
                both(ext, true, false);
            }
            if let Some(ext) = in_new {
                both(ext, false, true);
            }
            vec![slot]
        }
        _ => Vec::new(),
    };

    // the inputs of the tab size
    let kept = case.prov != "new";
    if case.prov == "raised" {
        both(tab.of(2), true, false);
    }
    if matches!(case.inputs, "e" | "ec" | "es") {
        both(tab.compute_n(&[], |_| Vec::new()), true, true);
    }
    if matches!(case.inputs, "s" | "es" | "sc") {
        let (was, now) = (if case.was == "-" { 2 } else { number(case.was) }, number(case.now));
        if kept {
            both(tab.of(now), true, true);
        } else {
            both(tab.of(was), true, false);
            both(tab.of(now), false, true);
        }
    } else if dynamic_first(case.inputs) {
        let make = || {
            let get = |state: &EditorState| {
                hook(&["input"], || state.clone());
                CURRENT.get()
            };
            match case.inputs {
                "f" => tab.from(&field, |_: &V| CURRENT.get()),
                "n" => tab.compute_n(&deps, move |state| vec![get(state)]),
                _ => tab.compute(&deps, get),
            }
        };
        if kept {
            both(make(), true, true);
        } else {
            both(make(), true, false);
            both(make(), false, true);
        }
    }
    let below = if case.below == "-" { 0 } else { number(case.below) };
    match case.inputs {
        "cs" => both(tab.of(below), true, true),
        "sc" | "cc" => both(tab.compute(&[], move |_| below), true, true),
        _ => {}
    }
    (start, new)
}

/// Runs a case: the calls it makes, or why it makes none.
fn run(case: Case) -> Result<Vec<(&'static str, String, &'static str)>, &'static str> {
    ARMED.set(false);
    LAST.set(false);
    CASE.set(Some(case));
    SEEN.take();
    KEPT.take();
    FACETS.set(Some(Facets { read: Facet::define(first_or_9()), reader: Facet::define(first_or_9()) }));
    CURRENT.set(if case.was == "0" { 0 } else { 2 });
    let (start, new) = extensions(case);
    let create = |extensions: Vec<Extension>| {
        catch_unwind(AssertUnwindSafe(|| {
            EditorState::create(EditorStateConfig {
                doc: "ab".into(),
                extensions: extensions.into(),
                ..Default::default()
            })
        }))
    };
    let now = if case.now == "0" { 0 } else { 2 };
    let built = if case.build == "create" {
        CURRENT.set(now);
        ARMED.set(true);
        create(new).is_ok()
    } else {
        let Ok(state) = create(start) else { return Err("the start state cannot be built") };
        let mut spec = TransactionSpec::default();
        match case.tr {
            "doc" => spec.changes = ChangeSpec::Change { from: 2, to: None, insert: Some("x".into()) },
            "sel" => spec.selection = Some(SelectionSpec::Single { anchor: 1, head: None }),
            _ => {}
        }
        if case.build != "update" {
            spec.effects = vec![StateEffect::RECONFIGURE.of(new.into())];
        }
        let tr = state.update(&[spec]);
        CURRENT.set(now);
        ARMED.set(true);
        catch_unwind(AssertUnwindSafe(|| drop(tr.state().clone()))).is_ok()
    };
    ARMED.set(false);
    let mut end = "-";
    if let Some(state) = KEPT.take() {
        // the build of the state kept, which for the intermediate one ends before that of the new state
        end = if built || case.build == "reconf" && LAST.get() { "done" } else { "panicked" };
        observe(&state);
    }
    let seen = SEEN.take();
    if seen.is_empty() {
        return Err("the place of the call is not reached");
    }
    Ok(seen.into_iter().map(|(label, out)| (label, out, end)).collect())
}

/// Whether the values set up to the axis `axis` state one case, and one no other combination states.
fn stands(c: &Case, axis: &str) -> bool {
    let reconfigures = matches!(c.build, "reconf" | "after");
    let first = !matches!(c.inputs, "none" | "e");
    let dynamic = dynamic_first(c.inputs);
    let start = c.build != "create";
    match axis {
        "fnew" => (c.fnew != "-") == (c.build == "reconf" && c.read != "tab"),
        "inputs" => c.at != "input" || dynamic && c.inputs != "f",
        "prov" => (c.prov != "-") == (first && reconfigures),
        // a first input of 0 in the start state is only possible below another
        "was" => (c.was != "-") == (first && start) && (c.was != "0" || c.prov == "raised"),
        // a static input that is kept is what it was, and inputs all static with 0 first give no state
        "now" => {
            (c.now != "-") == first
                && (dynamic || !first || !start || c.prov == "new" || c.was == c.now)
                && !(c.now == "0" && c.inputs == "s")
        }
        "below" => (c.below != "-") == matches!(c.inputs, "sc" | "cs" | "cc"),
        "dep" => {
            (c.dep != "-") == dynamic
                && (c.inputs != "f" || matches!(c.dep, "E" | "missing"))
                && (c.at != "dep" || c.dep == "E")
        }
        "tr" => (c.tr != "-") == start,
        "swap" => {
            (c.swap != "-") == (reconfigures && matches!(c.dep, "D" | "E")) && (c.swap != "static" || c.dep == "D")
        }
        "deq" => (c.deq != "-") == matches!(c.dep, "D" | "E"),
        "dcmp" => (c.dcmp != "-") == matches!(c.dep, "D" | "E"),
        "dcin" => (c.dcin != "-") == (c.dep == "D"),
        "dcomb" => (c.dcomb != "-") == (c.dep == "D"),
        _ => true,
    }
}

type Axis = &'static [&'static str];
type Axes = [(&'static str, Axis, fn(&mut Case, &'static str))];

/// Calls `f` with every combination of the axes that stands.
fn combine(axes: &Axes, case: &mut Case, f: &mut dyn FnMut(Case)) {
    let Some(((name, values, set), rest)) = axes.split_first() else { return f(*case) };
    for value in *values {
        set(case, value);
        if stands(case, name) {
            combine(rest, case, f);
        }
    }
}

fn main() {
    std::panic::set_hook(Box::new(|_| {}));
    let mut out = std::io::BufWriter::new(std::io::stdout().lock());
    let mut left_out: BTreeMap<&str, usize> = BTreeMap::new();
    let mut cases = 0;
    const YN: &[&str] = &["-", "y", "n"];
    const Y: &[&str] = &["-", "y"];
    // each product: its places, reads, inputs, deps, transactions, swaps and forms of the functions of `D` and `E`
    let products: [(&'static str, [Axis; 7]); 2] = [
        (
            "place",
            [
                &["field", "ro", "pulled", "late", "input", "dep", "thread", "clone", "boom", "bang"],
                &["tab", "rd", "r", "d", "rc", "other"],
                &["none", "s", "c", "f", "e", "sc", "cs"],
                &["-", "none", "doc", "E", "missing"],
                &["-", "no", "doc"],
                &["-", "no", "appears"],
                Y,
            ],
        ),
        (
            "value",
            [
                &["field"],
                &["tab"],
                &["none", "s", "c", "n", "f", "e", "ec", "es", "sc", "cs", "cc"],
                &["-", "none", "doc", "sel", "D", "E", "missing"],
                &["-", "no", "doc", "sel"],
                &["-", "no", "same", "other", "static", "appears", "gone"],
                YN,
            ],
        ),
    ];
    let mut lines: Vec<String> = Vec::new();
    for (product, [places, reads, layouts, deps, transactions, swaps, forms]) in products {
        let combines: Axis = if product == "place" { &["-"] } else { &["-", "list", "own"] };
        let axes: &Axes = &[
            ("build", &["create", "update", "reconf", "after"], |c, v| c.build = v),
            ("at", places, |c, v| c.at = v),
            ("read", reads, |c, v| c.read = v),
            ("fnew", &["-", "0", "1"], |c, v| c.fnew = v),
            ("inputs", layouts, |c, v| c.inputs = v),
            ("prov", &["-", "kept", "new", "raised"], |c, v| c.prov = v),
            ("was", &["-", "0", "2"], |c, v| c.was = v),
            ("now", &["-", "0", "2"], |c, v| c.now = v),
            ("below", &["-", "0", "2"], |c, v| c.below = v),
            ("dep", deps, |c, v| c.dep = v),
            ("tr", transactions, |c, v| c.tr = v),
            ("swap", swaps, |c, v| c.swap = v),
            ("deq", forms, |c, v| c.deq = v),
            ("dcmp", forms, |c, v| c.dcmp = v),
            ("dcin", forms, |c, v| c.dcin = v),
            ("dcomb", combines, |c, v| c.dcomb = v),
        ];
        let mut case = Case {
            product,
            build: "",
            at: "",
            read: "",
            fnew: "",
            inputs: "",
            was: "",
            now: "",
            below: "",
            prov: "",
            dep: "",
            tr: "",
            swap: "",
            deq: "",
            dcmp: "",
            dcin: "",
            dcomb: "",
        };
        combine(axes, &mut case, &mut |case| {
            let seen = match run(case) {
                Ok(seen) => seen,
                Err(why) => return *left_out.entry(why).or_default() += 1,
            };
            cases += 1;
            for (label, outcome, end) in seen {
                let class = if outcome.starts_with("returns ") { "same" } else { "differ" };
                let Case { product, build, at, read, fnew, inputs, was, now, .. } = case;
                let Case { below, prov, dep, tr, swap, deq, dcmp, dcin, dcomb, .. } = case;
                lines.push(format!(
                    "{class}\tP={product} build={build} at={at} end={end} read={read} fnew={fnew} inputs={inputs} \
                     was={was} now={now} below={below} prov={prov} dep={dep} tr={tr} swap={swap} deq={deq} \
                     dcmp={dcmp} dcin={dcin} dcomb={dcomb}\t{label}\t{outcome}\t-"
                ));
            }
        });
    }
    writeln!(out, "# {cases} cases, {} calls", lines.len()).unwrap();
    for line in lines {
        writeln!(out, "{line}").unwrap();
    }
    eprintln!("{cases} cases; combinations with no call: {left_out:?}");
}
