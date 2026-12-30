//! M96's trial: every read of `TAB_SIZE`, or of a facet that depends on it, that a function makes on a state under
//! construction, over the inputs the read's branches take (`crates/ferrum-state/src/facet.rs`, the three
//! `ComputeMode`s of a facet's input). It prints the five columns `tools/oracle_patch.py clauses` reads: the class is
//! `differ` where the read panics and `same` where it returns, the third column the kind of read, the fourth the
//! outcome, the fifth `-`. Run by `run.sh`.
use ferrum_state::*;
use std::panic::{AssertUnwindSafe, catch_unwind};
use std::sync::{Arc, Mutex};

type Log = Arc<Mutex<Option<String>>>;

fn attempt(f: impl FnOnce()) -> String {
    match catch_unwind(AssertUnwindSafe(f)) {
        Ok(()) => "returns".into(),
        Err(p) => p.downcast_ref::<String>().cloned().or_else(|| p.downcast_ref::<&str>().map(|s| s.to_string())).unwrap(),
    }
}
fn note(log: &Log, read: &dyn Fn(&EditorState), s: &EditorState) {
    let r = attempt(|| read(s));
    log.lock().unwrap().get_or_insert(r);
}
fn first(v: &[i32]) -> i32 {
    v.first().copied().unwrap_or(-1)
}
fn state(ext: Vec<Extension>) -> EditorState {
    EditorState::create(EditorStateConfig { doc: "ab".into(), extensions: ext.into(), ..Default::default() })
}
fn spec(change: &str, effects: Vec<StateEffect>) -> TransactionSpec {
    let mut t = TransactionSpec { effects, ..Default::default() };
    if change == "doc" {
        t.changes = ChangeSpec::Change { from: 0, to: Some(1), insert: None };
    }
    if change == "sel" {
        t.selection = Some(EditorSelection::single(1, 1).into());
    }
    t
}

struct Case<'a> { phase: &'a str, read: &'a str, tab: &'a str, lists: &'a str, dep: &'a str, change: &'a str, inold: &'a str, a: &'a str, acmp: &'a str, order: &'a str }

fn run(c: &Case) -> Option<String> {
    let log: Log = Default::default();
    let ts = EditorState::TAB_SIZE;
    let mut ac = FacetConfig::new(|v: &[i32]| first(v));
    match c.acmp { "never" => ac.compare = Some(Box::new(|_, _| false)), "always" => ac.compare = Some(Box::new(|_, _| true)), _ => {} }
    let a: Facet<i32, i32> = Facet::define(ac);
    let g1: Facet<i32, i32> = Facet::define(FacetConfig::new(first));
    let g2: Facet<i32, i32> = Facet::define(FacetConfig::new(first));
    // the input that lists the dependencies; its function reads none of them
    let mut deps: Vec<Slot> = vec![];
    if c.dep == "doc" { deps.push(Slot::Doc) }
    if c.dep == "sel" { deps.push(Slot::Selection) }
    if c.lists == "yes" { deps.push((&**ts).into()) }
    if c.a != "none" { deps.insert(if c.order == "before" { 0 } else { deps.len() }, (&a).into()) }
    let inputs = vec![g1.compute(&deps, |_| 7), g2.compute(&[(&g1).into()], |_| 7)];
    let read: Arc<dyn Fn(&EditorState) + Send + Sync> = match c.read {
        "tab" => Arc::new(|s: &EditorState| { s.facet(&EditorState::TAB_SIZE); }),
        "g1" => { let g = g1.clone(); Arc::new(move |s: &EditorState| { s.facet(&g); }) }
        _ => { let g = g2.clone(); Arc::new(move |s: &EditorState| { s.facet(&g); }) }
    };
    let tab_of = |zero: Extension| -> Extension { if c.tab == "0" { zero } else { vec![ts.of(4), zero].into() } };
    let zero = || ts.compute(&[], |_| 0);
    let (l1, l2, r1, r2) = (log.clone(), log.clone(), read.clone(), read.clone());
    let in_create = c.phase != "new";
    let reader: Extension = StateField::define(StateFieldSpec::new(
        move |s| { if in_create { note(&l1, &*r1, s) } 0 },
        move |_: &i32, tr| { if !in_create { note(&l2, &*r2, tr.state()) } 0 },
    )).extension();
    match c.phase {
        "create" => {
            let mut e = vec![reader, a.of(1)];
            e.extend(inputs);
            e.push(tab_of(zero()));
            attempt(|| drop(state(e)));
        }
        "new" => {
            let size = StateField::define(StateFieldSpec::new(|_| 4usize, |v: &usize, tr: &Transaction| if tr.effects().is_empty() { *v } else { 0 }));
            let sz = size.clone();
            let dynamic = ts.compute(&[(&size).into()], move |s| *s.field(&sz));
            let mut e = vec![reader, size.extension(), a.of(1)];
            e.extend(inputs);
            e.push(tab_of(dynamic));
            let mark = StateEffect::define::<i32>(Default::default());
            let st = state(e);
            let tr = st.update(&[spec(c.change, vec![mark.of(1)])]);
            attempt(|| drop(tr.state().clone()));
        }
        _ => {
            let comp = Compartment::new();
            let kept = a.of(1);
            let mut old = vec![kept.clone(), ts.of(4)];
            let mut new = vec![reader];
            new.extend(match c.a { "equal" => vec![a.of(1), a.of(9)], "differ" => vec![a.of(2)], _ => vec![kept] });
            new.push(tab_of(zero()));
            new.extend(inputs.clone());
            if c.inold == "yes" { old.extend(inputs) }
            let st = state(vec![comp.of(old)]);
            let tr = st.update(&[spec(c.change, vec![comp.reconfigure(new)])]);
            attempt(|| drop(tr.state().clone()));
        }
    }
    let r = log.lock().unwrap().clone();
    r
}

fn main() {
    std::panic::set_hook(Box::new(|_| {}));
    let (mut n, mut rows) = (0, vec![]);
    for phase in ["create", "new", "mid"] { for read in ["tab", "g1", "g2"] { for tab in ["0", "4"] { for lists in ["yes", "no"] {
    for dep in ["none", "doc", "sel"] { for change in ["none", "doc", "sel"] { for inold in ["yes", "no"] {
    for (a, acmp) in [("none", "default"), ("same", "default"), ("same", "never"), ("same", "always"), ("equal", "default"), ("equal", "never"), ("equal", "always"), ("differ", "default"), ("differ", "never"), ("differ", "always")] {
    for order in ["before", "after"] {
        if phase != "mid" && (inold == "no" || !matches!(a, "none" | "same")) { continue }
        if phase == "create" && change != "none" || a == "none" && order == "after" { continue }
        let c = Case { phase, read, tab, lists, dep, change, inold, a, acmp, order };
        let out = run(&c).unwrap_or_else(|| "NOT READ".into());
        let class = if out == "returns" { "same" } else { "differ" };
        rows.push(format!("{class}\tphase={phase} read={read} tab={tab} lists={lists} dep={dep} change={change} inold={inold} a={a} acmp={acmp} order={order}\tfacet\t{out}\t-"));
        n += 1;
    } } } } } } } } }
    println!("# {n} cases");
    for r in rows { println!("{r}") }
}
