//! The rules of `docs/parity/ferrum-state/design.md` section 10 ("No counterpart", "Identity", "Key order") on literal
//! programs run through the driver's function for one fixture (`driver::run_one`), with a test language of a few ops
//! (`plan.md` "The replayer", "Its own tests"). No language case can show them: cm6 has no value *no counterpart*.
//! The test ops stand for calls of a chunk: `t.type`, `t.char`, `t.row` and `t.none` are calls not made, one per
//! reason; `t.call` a call made; `t.make` a value of a test type; `t.throw` and `t.panic` a call that throws;
//! `t.adopted` reads whether a row of `raw/improvements.jsonl` is adopted in the run.

use std::any::Any;
use std::collections::{HashMap, HashSet};
use std::rc::Rc;

use super::driver::{Control, Ctx, Decisions, Improved, Run, call, catch, run_one};
use super::lang::eval::{Flow, arg};
use super::lang::json::from_serde_json;
use super::lang::value::Host;
use super::lang::{Language, Value, What, parse};

const ROW: &str = "t.cm6.001.d1";

/// A value of Ferrum for the tests: `table` has identity by its allocation, `outside` is a type outside the table.
struct TestHost {
    kind: &'static str,
}

impl Host for TestHost {
    fn type_name(&self) -> String {
        format!("Test{}", self.kind)
    }
    fn same(&self, other: &dyn Host) -> Option<bool> {
        let other = other.as_any().downcast_ref::<TestHost>()?;
        if self.kind != "table" || other.kind != "table" {
            return None;
        }
        Some(std::ptr::eq(self, other))
    }
    fn encode(&self) -> Result<Value, Flow> {
        if self.kind == "negzero" {
            // a value of Ferrum whose encoding holds a number `encode` writes in its own form
            return Ok(Value::array(vec![Value::Num(-0.0)]));
        }
        Ok(Value::str(&format!("<{}>", self.kind)))
    }
    fn as_any(&self) -> &dyn Any {
        self
    }
}

fn not_made(p: &mut super::lang::Program, reason: &str, op: &str, a: &Value) -> Result<Value, Flow> {
    let v = arg(p, &a.field("x"))?;
    Ok(p.no_counterpart(reason, op, What::Argument("x".into()), v, true))
}

fn language() -> Language {
    let mut l = Language::new("t", &[]);
    let api: &[&'static str] = &["api"];
    l.op("t.type", api, |a, p| not_made(p, "type", "t.type", a));
    l.op("t.char", api, |a, p| not_made(p, "char", "t.char", a));
    l.op("t.row", api, |a, p| {
        let v = arg(p, &a.field("x"))?;
        if p.condition(ROW) {
            return Ok(p.no_counterpart(ROW, "t.row", What::Argument("x".into()), v, true));
        }
        Ok(v)
    });
    l.op("t.none", api, |a, p| {
        arg(p, &a.field("x"))?;
        Ok(p.op_none("t.none"))
    });
    l.op("t.noneWrong", api, |a, p| arg(p, &a.field("x")));
    l.op("t.skip", api, |_, _| Ok(Value::Undefined));
    l.op("t.call", api, |a, p| arg(p, &a.field("x")));
    // whether the run's improvements file marks the row `adopted` (`Program::adopted`, which `text/cursor.rs` reads)
    l.op("t.adopted", api, |a, p| match a.field("row") {
        Value::Str(r) => Ok(Value::Bool(p.adopted(&String::from_utf16_lossy(&r)))),
        _ => Err(Flow::Fail("t.adopted without a row".into())),
    });
    // a call whose argument is itself no counterpart (case 5): not made, counted by `Program::not_made`
    l.op("t.case5", api, |a, p| {
        let v = arg(p, &a.field("x"))?;
        if let Value::NoCounterpart(_) = v {
            p.not_made(&v);
        }
        Ok(v)
    });
    l.op("t.make", api, |a, _| {
        let kind = match a.field("kind") {
            Value::Str(ref s) if **s == *super::lang::value::js("outside") => "outside",
            Value::Str(ref s) if **s == *super::lang::value::js("negzero") => "negzero",
            _ => "table",
        };
        Ok(Value::Host(Rc::new(TestHost { kind })))
    });
    l.op("t.throw", api, |a, _| match a.field("message") {
        Value::Str(m) => Err(Flow::throw("RangeError", &String::from_utf16_lossy(&m))),
        _ => Err(Flow::Fail("t.throw without a message".into())),
    });
    l.op("t.panic", api, |_, _| match call(|| -> u8 { panic!("boom {}", 1) })? {
        Ok(_) => Ok(Value::Undefined),
        Err(message) => Err(Flow::throw("RangeError", &message)),
    });
    l.op("t.todo", api, |_, _| {
        call(|| -> u8 { todo!() })?.map_err(Flow::Fail)?;
        Ok(Value::Undefined)
    });
    l.op("t.advance", api, |a, p| {
        let receiver = p.ev(&a.field("of"))?;
        let nc = p.no_counterpart("char", "t.advance", What::Argument("skip".into()), Value::Num(1.0), true);
        p.mark(&receiver, &nc);
        Ok(nc)
    });
    l.op("t.read", api, |a, p| {
        let v = p.ev(&a.field("of"))?;
        Ok(match v {
            Value::NoCounterpart(_) => v,
            _ => Value::Num(1.0),
        })
    });
    l.op("t.part", api, |_, p| {
        let nc = p.no_counterpart("op", "t.part", What::Part("x".into()), Value::Null, false);
        Ok(Value::array(vec![Value::Num(1.0), nc]))
    });
    l.op("t.json", api, |_, _| Ok(from_serde_json(&serde_json::json!({"b": 1, "a": [2, {"d": 3, "c": 4}]}))));
    l.op("t.list", api, |_, p| {
        // a list Ferrum returned: `[1, [2], {"k": 3}]`
        let v = Value::array(vec![
            Value::Num(1.0),
            Value::array(vec![Value::Num(2.0)]),
            Value::record([("k", Value::Num(3.0))]),
        ]);
        p.returned_by_ferrum(&v);
        Ok(v)
    });
    l.op("t.absent", api, |_, p| {
        // a result whose member `j` cm6 writes only for one class of its result
        let j = p.no_counterpart_may_be_absent("op", "t.absent", What::Part("j".into()), Value::Null);
        Ok(Value::record([("a", Value::Num(1.0)), ("j", j)]))
    });
    l.op("t.engine", api, |_, p| {
        Err(p.engine_error("t.engine", "Range index 3 is beyond the 2 ranges of the selection"))
    });
    l.none.insert("t.none".into());
    l.none.insert("t.noneWrong".into());
    l.skip.insert("t.skip".into());
    l
}

/// Run one fixture `t:F1` with this input and recorded output, and these rows of `raw/decisions.jsonl`.
fn run_rows(rows: &[&str], input: &str, output: &str) -> Run {
    let lang = language();
    let rows: Vec<Value> = rows.iter().map(|r| parse(r).expect("a row is JSON")).collect();
    let decisions = Decisions::from_rows(&rows);
    let ops: HashMap<String, HashSet<String>> =
        HashMap::from([("t".into(), HashSet::from(["t.unregistered".to_string(), "t.call".to_string()]))]);
    let ctx = Ctx {
        decisions: &decisions,
        improved: &Improved::default(),
        chunk_ops: &ops,
        control: None,
        trace: None,
        trace_dir: "unused".into(),
    };
    let fixture = parse(&format!(r#"{{"id":"F1","input":{input},"output":{output}}}"#)).expect("the fixture is JSON");
    let r = run_one(&lang, &fixture, &ctx);
    assert_eq!((r.chunk.as_str(), r.id.as_str()), ("t", "F1"));
    r
}

fn run(input: &str, output: &str) -> Run {
    run_rows(&[], input, output)
}

/// The report's entries: reason and op.
fn entries(r: &Run) -> Vec<(String, String)> {
    r.left_out.iter().map(|l| (l.reason.clone(), l.op.clone())).collect()
}

fn e(reason: &str, op: &str) -> (String, String) {
    (reason.into(), op.into())
}

const CONDITION_ROW: &str =
    r#"{"id":"t.cm6.001.d1","decision":"Condition for the replayer: a call of t.row.","fixtures":["t:F1"]}"#;
const PLAIN_ROW: &str = r#"{"id":"t.cm6.002.d1","decision":"A deviation for the whole fixture.","fixtures":["t:F1"]}"#;

#[test]
fn rule_equal_only_when_every_call_is_made_and_every_position_compared() {
    let input = r#"{"steps":[{"op":"t.call","x":1,"as":"a"}],"out":{"a":{"$":"a"}}}"#;
    let r = run(input, r#"{"ok":{"a":1}}"#);
    assert_eq!(r.result, "equal");
    assert!(r.left_out.is_empty());
    assert_eq!(run(input, r#"{"ok":{"a":2}}"#).result, "mismatch");
}

#[test]
fn rule_a_call_not_made_for_type_char_or_op_is_part() {
    for op in ["t.type", "t.char", "t.none"] {
        let input = format!(
            r#"{{"steps":[{{"op":"{op}","x":5,"as":"a"}},{{"op":"let","value":2,"as":"b"}}],"out":{{"a":{{"$":"a"}},"b":{{"$":"b"}}}}}}"#
        );
        let r = run(&input, r#"{"ok":{"a":"anything","b":2}}"#);
        assert_eq!(r.result, "part", "{op}");
        let reason = match op {
            "t.type" => "type",
            "t.char" => "char",
            _ => "op",
        };
        assert_eq!(entries(&r), vec![e(reason, op)]);
        // every other position is compared
        assert_eq!(run(&input, r#"{"ok":{"a":"anything","b":3}}"#).result, "mismatch", "{op}");
    }
}

#[test]
fn rule_a_row_condition_applies_only_in_the_fixtures_it_lists_and_must_be_met() {
    let input = r#"{"steps":[{"op":"t.row","x":5,"as":"a"},{"op":"let","value":2,"as":"b"}],"out":{"a":{"$":"a"},"b":{"$":"b"}}}"#;
    let r = run_rows(&[CONDITION_ROW], input, r#"{"ok":{"a":"anything","b":2}}"#);
    assert_eq!(r.result, "part");
    assert_eq!(r.decisions, vec![ROW.to_string()]);
    assert_eq!(entries(&r), vec![e(ROW, "t.row")]);
    // not listed: the call is made and compared
    let r = run(input, r#"{"ok":{"a":5,"b":2}}"#);
    assert_eq!(r.result, "equal");
    assert!(r.decisions.is_empty());
    // listed, but no call meets the condition: the run fails
    let other = r#"{"steps":[{"op":"let","value":2,"as":"b"}],"out":{"b":{"$":"b"}}}"#;
    assert_eq!(run_rows(&[CONDITION_ROW], other, r#"{"ok":{"b":2}}"#).result, "mismatch");
}

#[test]
fn rule_a_whole_output_of_no_counterpart_is_none() {
    let r = run(r#"{"op":"t.type","x":1}"#, r#"{"ok":7}"#);
    assert_eq!(r.result, "none");
    assert_eq!(entries(&r), vec![e("type", "t.type")]);
}

#[test]
fn rule_an_argument_that_is_no_counterpart_gives_no_counterpart() {
    let input = r#"{"steps":[{"op":"t.type","x":1,"as":"a"},{"op":"not","of":{"$":"a"},"as":"n"},{"op":"concat","of":["x",{"$":"a"}],"as":"c"},{"op":"same","a":{"$":"a"},"b":{"$":"a"},"as":"s"},{"op":"count","of":{"op":"list","of":[{"$":"a"},2]},"as":"k"}],"out":{"n":{"$":"n"},"c":{"$":"c"},"s":{"$":"s"},"k":{"$":"k"}}}"#;
    let r = run(input, r#"{"ok":{"n":true,"c":"x1","s":true,"k":2}}"#);
    assert_eq!(r.result, "part");
    assert_eq!(entries(&r), vec![e("type", "t.type")]);
    assert_eq!(run(input, r#"{"ok":{"n":true,"c":"x1","s":true,"k":3}}"#).result, "mismatch");
}

#[test]
fn rule_an_op_given_none_evaluates_its_arguments_and_returns_no_counterpart() {
    // its argument throws as on cm6, before the call that is not made
    let r = run(
        r#"{"op":"t.none","x":{"op":"t.throw","message":"m"}}"#,
        r#"{"error":{"name":"RangeError","message":"m"}}"#,
    );
    assert_eq!(r.result, "equal");
    // an op given none that returns a value fails the run
    let r = run(r#"{"op":"t.noneWrong","x":1}"#, r#"{"ok":1}"#);
    assert_eq!(r.result, "mismatch");
    assert!(r.note.contains("given `none`"), "{}", r.note);
}

#[test]
fn rule_identity_of_values_of_ferrum() {
    let input = r#"{"steps":[{"op":"t.make","as":"h"},{"op":"t.make","as":"g"},{"op":"t.make","kind":"outside","as":"o"},
        {"op":"same","a":{"$":"h"},"b":{"op":"let","value":1},"as":"prim"},{"op":"same","a":{"$":"h"},"b":{"op":"list","of":[]},"as":"ref"},
        {"op":"same","a":{"$":"h"},"b":{"$":"h"},"as":"self"},{"op":"same","a":{"$":"h"},"b":{"$":"g"},"as":"other"},
        {"op":"same","a":{"$":"o"},"b":{"$":"o"},"as":"outside"},
        {"op":"countOf","of":{"op":"list","of":[{"$":"h"},1,null]},"value":1,"as":"count"}],
        "out":{"prim":{"$":"prim"},"ref":{"$":"ref"},"self":{"$":"self"},"other":{"$":"other"},"outside":{"$":"outside"},"count":{"$":"count"}}}"#;
    let r = run(input, r#"{"ok":{"prim":false,"ref":false,"self":true,"other":false,"outside":true,"count":1}}"#);
    assert_eq!(r.result, "part", "{}", r.note);
    assert_eq!(entries(&r), vec![e("identity", "same"), e("identity", "same")]);
    // a primitive against a value of Ferrum is false, decided by the core
    assert_eq!(
        run(input, r#"{"ok":{"prim":true,"ref":false,"self":true,"other":false,"outside":true,"count":1}}"#).result,
        "mismatch"
    );
    // a value of Ferrum against a reference the program built is no counterpart with countOf too
    let r = run(
        r#"{"steps":[{"op":"t.make","as":"h"},{"op":"countOf","of":{"op":"list","of":[{"$":"h"}]},"value":{"op":"list","of":[]},"as":"c"},{"op":"let","value":1,"as":"k"}],"out":{"c":{"$":"c"},"k":{"$":"k"}}}"#,
        r#"{"ok":{"c":0,"k":1}}"#,
    );
    assert_eq!((r.result, entries(&r)), ("part", vec![e("identity", "countOf")]));
    // Ferrum was called for both operands: a capture around the comparison is still a value
    let cap = r#"{"steps":[{"op":"t.make","as":"h"},{"op":"capture","do":{"op":"same","a":{"$":"h"},"b":{"op":"object"}},"as":"c"},{"op":"let","value":1,"as":"k"}],"out":{"c":{"$":"c"},"k":{"$":"k"}}}"#;
    assert_eq!(run(cap, r#"{"ok":{"c":{"ok":false},"k":1}}"#).result, "part");
    assert_eq!(run(cap, r#"{"ok":{"c":{"error":{"name":"Error","message":"m"}},"k":1}}"#).result, "mismatch");
}

#[test]
fn rule_the_course_of_the_program_on_no_counterpart_stops_it_with_flow() {
    let cases = [
        (r#"{"op":"label","text":"x","as":"y","if":{"$":"a"}}"#, "label"),
        (r#"{"op":"all","of":[{"op":"let","value":1},{"$":"a"},{"op":"t.throw","message":"m"}],"as":"y"}"#, "all"),
        (r#"{"op":"map","over":{"$":"a"},"as":"x","do":{"$":"x"}}"#, "map"),
    ];
    for (step, op) in cases {
        let input = format!(r#"{{"steps":[{{"op":"t.type","x":1,"as":"a"}},{step}],"out":{{}}}}"#);
        let r = run(&input, r#"{"ok":{}}"#);
        assert_eq!(r.result, "none", "{op}");
        assert_eq!(entries(&r), vec![e("type", "t.type"), e("flow", op)], "{op}");
    }
}

#[test]
fn rule_a_try_or_capture_around_a_call_not_made_is_no_counterpart() {
    for wrapper in [
        r#"{"op":"try","mode":"okOrError","steps":[{"op":"t.char","x":1,"as":"a"}],"as":"w"}"#,
        r#"{"op":"capture","do":{"op":"t.char","x":1},"as":"w"}"#,
    ] {
        let input = format!(
            r#"{{"steps":[{wrapper},{{"op":"let","value":1,"as":"k"}}],"out":{{"w":{{"$":"w"}},"k":{{"$":"k"}}}}}}"#
        );
        let r = run(&input, r#"{"ok":{"w":{"error":"RangeError","message":"m"},"k":1}}"#);
        assert_eq!(r.result, "part", "{wrapper}");
        assert_eq!(entries(&r), vec![e("char", "t.char")]);
        assert_eq!(run(&input, r#"{"ok":{"w":"ok","k":2}}"#).result, "mismatch", "{wrapper}");
    }
    // a call made that leaves a part of its result out is no reason: the try is compared
    let input = r#"{"steps":[{"op":"try","mode":"okOrError","steps":[{"op":"t.part"}],"as":"w"},{"op":"t.part","as":"v"}],"out":{"w":{"$":"w"},"v":{"$":"v"}}}"#;
    let r = run(input, r#"{"ok":{"w":"ok","v":[1,9]}}"#);
    assert_eq!(r.result, "part");
    assert_eq!(entries(&r), vec![e("op", "t.part"), e("op", "t.part")]);
    assert_eq!(run(input, r#"{"ok":{"w":{"error":"Error","message":"m"},"v":[1,9]}}"#).result, "mismatch");
}

#[test]
fn rule_a_recorded_error_with_a_call_not_made() {
    let error = r#"{"error":{"name":"RangeError","message":"m"}}"#;
    // Ferrum's run does not end in the recorded error: none, with the entry `error`, which names no op (Q120)
    let r = run(
        r#"{"steps":[{"op":"t.type","x":1,"as":"a"},{"op":"t.char","x":1,"as":"b"}],"out":{"a":{"$":"a"}}}"#,
        error,
    );
    assert_eq!(r.result, "none");
    assert_eq!(entries(&r), vec![e("type", "t.type"), e("char", "t.char"), e("error", "")]);
    // it ends in the recorded error: part
    let throws = r#"{"steps":[{"op":"t.type","x":1,"as":"a"},{"op":"t.throw","message":"m"}],"out":{"a":{"$":"a"}}}"#;
    let r = run(throws, error);
    assert_eq!(r.result, "part");
    assert_eq!(entries(&r), vec![e("type", "t.type")]);
    // the recorded output is a value: a call not made excuses nothing
    assert_eq!(run(throws, r#"{"ok":{"a":1}}"#).result, "mismatch");
    // every call made: an error that differs is a mismatch
    assert_eq!(run(r#"{"steps":[],"out":{}}"#, error).result, "mismatch");
}

#[test]
fn rule_case_5_is_a_call_not_made_for_a_try_and_a_capture() {
    for wrapper in [
        r#"{"op":"try","mode":"okOrError","steps":[{"op":"t.case5","x":{"$":"a"}}],"as":"w"}"#,
        r#"{"op":"capture","do":{"op":"t.case5","x":{"$":"a"}},"as":"w"}"#,
    ] {
        let input = format!(
            r#"{{"steps":[{{"op":"let","value":2,"as":"before"}},{{"op":"t.type","x":1,"as":"a"}},{wrapper},{{"op":"let","value":1,"as":"k"}}],"out":{{"before":{{"$":"before"}},"w":{{"$":"w"}},"k":{{"$":"k"}}}}}}"#
        );
        // the wrapper is no counterpart, whatever cm6 recorded; the case-5 call adds no entry of its own
        let r = run(&input, r#"{"ok":{"before":2,"w":{"error":"RangeError","message":"m"},"k":1}}"#);
        assert_eq!(r.result, "part", "{wrapper}: {}", r.note);
        assert_eq!(entries(&r), vec![e("type", "t.type")], "{wrapper}");
        // a value the program wrote before the call is compared
        let r = run(&input, r#"{"ok":{"before":3,"w":"ok","k":1}}"#);
        assert_eq!(r.result, "mismatch", "{wrapper}");
    }
    // a recorded error after a case-5 call that Ferrum's run does not end in: `none`, with the entry `error`, which names
    // no op (`design.md` section 10; Q120)
    let r = run(
        r#"{"steps":[{"op":"t.type","x":1,"as":"a"},{"op":"t.case5","x":{"$":"a"},"as":"b"}],"out":{"b":{"$":"b"}}}"#,
        r#"{"error":{"name":"RangeError","message":"m"}}"#,
    );
    assert_eq!(r.result, "none");
    assert_eq!(entries(&r), vec![e("type", "t.type"), e("error", "")]);
    let error = r.left_out.iter().find(|l| l.reason == "error").expect("an error entry");
    assert_eq!(
        super::lang::to_json(&super::driver::left_out_value(error)),
        r#"{"reason":"error","op":null,"part":"the uncaught error","value":null}"#
    );
}

/// One fixture `state:F1` run through chunk `state`'s language, which no call of Ferrum reaches.
fn run_state(input: &str, output: &str) -> Run {
    let mut lang = Language::new("state", &[]);
    crate::replay::state::register(&mut lang);
    let decisions = Decisions::default();
    let ops = HashMap::new();
    let ctx = Ctx {
        decisions: &decisions,
        improved: &Improved::default(),
        chunk_ops: &ops,
        control: None,
        trace: None,
        trace_dir: "unused".into(),
    };
    let fixture = parse(&format!(r#"{{"id":"F1","input":{input},"output":{output}}}"#)).expect("the fixture is JSON");
    run_one(&lang, &fixture, &ctx)
}

#[test]
fn rule_the_variables_a_fn_writes_are_no_counterpart_after_a_call_not_made() {
    // `before` is written by the program; the `fn`'s parameter `q`, its `as` `t1` and the array `log` its body grows
    // are written by its calls, `log` never set before; `sel.cursor` at -1 is excluded by type (case 1) and
    // `sel.create` of it is case 5
    let input = r#"{"steps":[{"op":"let","value":1,"as":"before"},
        {"op":"fn","params":["q"],"do":{"op":"block","steps":[{"op":"array.push","of":{"$":"log"},"value":1,"as":"t1"}],"result":"t1"},"as":"f"},
        {"op":"sel.cursor","pos":-1,"as":"bad"},
        {"op":"capture","do":{"op":"sel.create","ranges":{"op":"list","of":[{"$":"bad"}]}},"as":"c"}],
        "out":{"before":{"$":"before"},"log":{"$":"log"},"t1":{"$":"t1"},"q":{"$":"q"},"c":{"$":"c"}}}"#;
    let r = run_state(input, r#"{"ok":{"before":1,"log":[1],"t1":1,"q":0,"c":{"ok":"x"}}}"#);
    assert_eq!(r.result, "part", "{}", r.note);
    assert_eq!(entries(&r), vec![e("type", "sel.cursor")]);
    // `before` is compared
    assert_eq!(run_state(input, r#"{"ok":{"before":2,"log":[1],"t1":1,"q":0,"c":{"ok":"x"}}}"#).result, "mismatch");
}

#[test]
fn rule_an_op_given_skip_stops_the_fixture() {
    let r = run(r#"{"steps":[{"op":"t.skip"},{"op":"t.throw","message":"m"}],"out":{}}"#, r#"{"ok":{}}"#);
    assert_eq!(r.result, "none");
    assert_eq!(entries(&r), vec![e("op", "t.skip")]);
}

#[test]
fn rule_a_fixture_listed_by_a_row_without_a_condition_is_run_and_must_not_equal() {
    let input = r#"{"op":"t.call","x":1}"#;
    let r = run_rows(&[PLAIN_ROW], input, r#"{"ok":2}"#);
    assert_eq!(r.result, "none");
    assert_eq!(entries(&r), vec![e("t.cm6.002.d1", "")]);
    // Ferrum reproduces it: the row is wrong, and the run fails
    assert_eq!(run_rows(&[PLAIN_ROW], input, r#"{"ok":1}"#).result, "mismatch");
}

#[test]
fn rule_a_recorded_timeout_is_not_run_and_must_be_listed() {
    // the input would fail the run if it ran
    let input = r#"{"op":"t.noneWrong","x":1}"#;
    let r = run_rows(&[PLAIN_ROW], input, r#"{"timeout":5000}"#);
    assert_eq!(r.result, "none");
    assert_eq!(entries(&r), vec![e("t.cm6.002.d1", "")]);
    let r = run(input, r#"{"timeout":5000}"#);
    assert_eq!(r.result, "mismatch");
    assert!(r.note.contains("timeout"), "{}", r.note);
}

#[test]
fn rule_a_value_a_call_not_made_would_change_is_no_counterpart_from_then_on() {
    let input = r#"{"steps":[{"op":"t.make","as":"h"},{"op":"t.read","of":{"$":"h"},"as":"before"},{"op":"t.advance","of":{"$":"h"}},
        {"op":"t.read","of":{"$":"h"},"as":"after"},{"op":"list","of":[{"$":"h"}],"as":"l"},{"op":"item","of":{"$":"l"},"index":0,"as":"i"}],
        "out":{"before":{"$":"before"},"after":{"$":"after"},"h":{"$":"h"},"i":{"$":"i"}}}"#;
    let r = run(input, r#"{"ok":{"before":1,"after":2,"h":"x","i":"x"}}"#);
    assert_eq!(r.result, "part");
    assert_eq!(entries(&r), vec![e("char", "t.advance")]);
    assert_eq!(run(input, r#"{"ok":{"before":2,"after":2,"h":"x","i":"x"}}"#).result, "mismatch");
}

#[test]
fn rule_a_todo_is_pending_and_never_caught() {
    for input in [
        r#"{"op":"t.todo"}"#,
        r#"{"op":"capture","do":{"op":"t.todo"}}"#,
        r#"{"steps":[{"op":"try","mode":"okOrMessage","steps":[{"op":"t.todo"}]}],"out":{}}"#,
    ] {
        let r = run(input, r#"{"error":{"name":"Error","message":"not yet implemented"}}"#);
        assert_eq!(r.result, "pending", "{input}");
        let at = r.at.expect("a pending fixture has its place");
        assert!(at.contains("replay/rules.rs:"), "{at}");
    }
    // an op of the chunk's interpreter that is not registered yet
    let r = run(r#"{"op":"t.call","x":{"op":"t.unregistered"}}"#, r#"{"ok":1}"#);
    assert_eq!((r.result, r.at.as_deref()), ("pending", Some("unregistered op t/t.unregistered")));
}

#[test]
fn rule_another_panic_of_ferrum_is_the_error_the_op_makes_of_it() {
    let r = run(r#"{"op":"t.panic"}"#, r#"{"error":{"name":"RangeError","message":"boom 1"}}"#);
    assert_eq!(r.result, "equal");
}

#[test]
fn rule_an_object_ferrum_returns_is_compared_member_by_member() {
    let r = run(r#"{"op":"t.json"}"#, r#"{"ok":{"a":[2,{"c":4,"d":3}],"b":1}}"#);
    assert_eq!(r.result, "equal");
    assert_eq!(run(r#"{"op":"t.json"}"#, r#"{"ok":{"a":[2,{"c":4,"d":5}],"b":1}}"#).result, "mismatch");
    // an object the program builds is compared with its key order
    let built = r#"{"op":"record","of":{"b":1,"a":2}}"#;
    assert_eq!(run(built, r#"{"ok":{"b":1,"a":2}}"#).result, "equal");
    assert_eq!(run(built, r#"{"ok":{"a":2,"b":1}}"#).result, "mismatch");
}

#[test]
fn rule_the_control_run_alters_a_compared_leaf() {
    let lang = language();
    let decisions = Decisions::default();
    let ops = HashMap::new();
    let ctx = Ctx {
        decisions: &decisions,
        improved: &Improved::default(),
        chunk_ops: &ops,
        control: Some("1".into()),
        trace: None,
        trace_dir: "unused".into(),
    };
    let fixture = parse(r#"{"id":"F1","input":{"op":"t.part"},"output":{"ok":[1,"x"]}}"#).expect("JSON");
    let r = run_one(&lang, &fixture, &ctx);
    assert_eq!(r.result, "part");
    // the only compared leaf is the first member; the second is no counterpart
    assert_eq!(r.control, Some(Control::Seeded("/ok/0".to_string(), false)));
}

#[test]
fn rule_the_exhaustive_control_run_alters_every_compared_path() {
    let lang = language();
    let decisions = Decisions::default();
    let ops = HashMap::new();
    let ctx = Ctx {
        decisions: &decisions,
        improved: &Improved::default(),
        chunk_ops: &ops,
        control: Some("all".into()),
        trace: None,
        trace_dir: "unused".into(),
    };
    // three compared paths: two leaves and an empty array, each altered in turn, none passing
    let fixture =
        parse(r#"{"id":"F1","input":{"op":"list","of":[1,"x",{"op":"list","of":[]}]},"output":{"ok":[1,"x",[]]}}"#)
            .expect("JSON");
    let r = run_one(&lang, &fixture, &ctx);
    assert_eq!(r.result, "equal");
    assert_eq!(r.control, Some(Control::All { paths: 3, passing: vec![] }));
    // a position that holds no counterpart is not a compared path
    let fixture = parse(r#"{"id":"F1","input":{"op":"t.part"},"output":{"ok":[1,"x"]}}"#).expect("JSON");
    let r = run_one(&lang, &fixture, &ctx);
    assert_eq!(r.result, "part");
    assert_eq!(r.control, Some(Control::All { paths: 1, passing: vec![] }));
    // no position compared: not altered
    let fixture =
        parse(r#"{"id":"F1","input":{"op":"list","of":[{"op":"t.type","x":1}]},"output":{"ok":[5]}}"#).expect("JSON");
    let r = run_one(&lang, &fixture, &ctx);
    assert_eq!((r.result, r.control), ("none", None));
}

#[test]
fn rule_no_position_compared_is_none_with_its_entries() {
    // every leaf is no counterpart: `none`, the entries kept
    let input = r#"{"op":"list","of":[{"op":"t.type","x":1},{"op":"t.char","x":2}]}"#;
    let r = run(input, r#"{"ok":[5,6]}"#);
    assert_eq!(r.result, "none");
    assert_eq!(entries(&r), vec![e("type", "t.type"), e("char", "t.char")]);
    // the shape is compared all the same
    assert_eq!(run(input, r#"{"ok":[5]}"#).result, "mismatch");
    let obj = r#"{"op":"record","of":{"a":{"op":"t.type","x":1}}}"#;
    assert_eq!(run(obj, r#"{"ok":{"a":5}}"#).result, "none");
    assert_eq!(run(obj, r#"{"ok":{"b":5}}"#).result, "mismatch");
    // an empty array or object is a compared position
    let empty = r#"{"op":"list","of":[{"op":"t.type","x":1},{"op":"list","of":[]},{"op":"object"}]}"#;
    assert_eq!(run(empty, r#"{"ok":[5,[],{}]}"#).result, "part");
    assert_eq!(run(empty, r#"{"ok":[5,[0],{}]}"#).result, "mismatch");
}

#[test]
fn rule_no_position_compared_is_not_altered_by_the_control_run() {
    let lang = language();
    let decisions = Decisions::default();
    let ops = HashMap::new();
    let ctx = Ctx {
        decisions: &decisions,
        improved: &Improved::default(),
        chunk_ops: &ops,
        control: Some("1".into()),
        trace: None,
        trace_dir: "unused".into(),
    };
    let fixture =
        parse(r#"{"id":"F1","input":{"op":"list","of":[{"op":"t.type","x":1}]},"output":{"ok":[5]}}"#).expect("JSON");
    let r = run_one(&lang, &fixture, &ctx);
    assert_eq!((r.result, r.control), ("none", None));
    // an empty array is altered
    let fixture = parse(r#"{"id":"F1","input":{"op":"list","of":[{"op":"t.type","x":1},{"op":"list","of":[]}]},"output":{"ok":[5,[]]}}"#)
        .expect("JSON");
    let r = run_one(&lang, &fixture, &ctx);
    assert_eq!((r.result, r.control), ("part", Some(Control::Seeded("/ok/1".to_string(), false))));
}

#[test]
fn rule_a_list_ferrum_returned_has_no_identity() {
    let input = r#"{"steps":[{"op":"t.list","as":"l"},{"op":"t.list","as":"m"},{"op":"list","of":[1],"as":"own"},
        {"op":"same","a":{"$":"l"},"b":{"$":"l"},"as":"self"},
        {"op":"same","a":{"$":"l"},"b":{"$":"m"},"as":"other"},
        {"op":"same","a":{"$":"l"},"b":{"$":"own"},"as":"built"},
        {"op":"same","a":{"op":"item","of":{"$":"l"},"index":1},"b":{"op":"item","of":{"$":"l"},"index":1},"as":"inner"},
        {"op":"same","a":{"op":"item","of":{"$":"l"},"index":2},"b":{"op":"item","of":{"$":"l"},"index":2},"as":"innerObject"},
        {"op":"same","a":{"$":"l"},"b":{"op":"let","value":1},"as":"primitive"},
        {"op":"same","a":{"op":"item","of":{"$":"l"},"index":0},"b":{"op":"let","value":1},"as":"member"}],
        "out":{"self":{"$":"self"},"other":{"$":"other"},"built":{"$":"built"},"inner":{"$":"inner"},"innerObject":{"$":"innerObject"},"primitive":{"$":"primitive"},"member":{"$":"member"}}}"#;
    let r = run(
        input,
        r#"{"ok":{"self":true,"other":false,"built":false,"inner":true,"innerObject":true,"primitive":false,"member":true}}"#,
    );
    assert_eq!(r.result, "part", "{}", r.note);
    assert_eq!(entries(&r), vec![e("identity", "same"); 5]);
    // against a primitive it is false, as for any object
    assert_eq!(
        run(input, r#"{"ok":{"self":true,"other":false,"built":false,"inner":true,"innerObject":true,"primitive":true,"member":true}}"#)
            .result,
        "mismatch"
    );
}

#[test]
fn rule_a_list_ferrum_returned_in_all_same_same_items_and_count_of() {
    let input = r#"{"steps":[{"op":"t.list","as":"l"},
        {"op":"allSame","of":{"op":"list","of":[{"$":"l"},{"$":"l"}]},"as":"all"},
        {"op":"sameItems","a":{"op":"list","of":[{"$":"l"}]},"b":{"op":"list","of":[{"$":"l"}]},"as":"items"},
        {"op":"countOf","of":{"op":"list","of":[{"$":"l"},2]},"value":{"$":"l"},"as":"count"},
        {"op":"allSame","of":{"$":"l"},"as":"members"},
        {"op":"let","value":1,"as":"k"}],
        "out":{"all":{"$":"all"},"items":{"$":"items"},"count":{"$":"count"},"members":{"$":"members"},"k":{"$":"k"}}}"#;
    let r = run(input, r#"{"ok":{"all":true,"items":true,"count":1,"members":false,"k":1}}"#);
    assert_eq!(r.result, "part", "{}", r.note);
    assert_eq!(entries(&r), vec![e("identity", "allSame"), e("identity", "sameItems"), e("identity", "countOf")]);
    // `members` compares 1 with [2] and {"k": 3}: false is decided against the primitive
    assert_eq!(run(input, r#"{"ok":{"all":true,"items":true,"count":1,"members":true,"k":1}}"#).result, "mismatch");
}

#[test]
fn rule_copy_and_slice_of_a_list_ferrum_returned_are_the_program_s() {
    let input = r#"{"steps":[{"op":"t.list","as":"l"},{"op":"copy","of":{"$":"l"},"as":"c"},{"op":"slice","of":{"$":"l"},"start":0,"as":"s"},
        {"op":"same","a":{"$":"c"},"b":{"$":"c"},"as":"copySelf"},
        {"op":"same","a":{"$":"c"},"b":{"$":"s"},"as":"copySlice"},
        {"op":"same","a":{"$":"s"},"b":{"$":"s"},"as":"sliceSelf"}],
        "out":{"copySelf":{"$":"copySelf"},"copySlice":{"$":"copySlice"},"sliceSelf":{"$":"sliceSelf"}}}"#;
    let r = run(input, r#"{"ok":{"copySelf":true,"copySlice":false,"sliceSelf":true}}"#);
    assert_eq!((r.result, r.left_out.len()), ("equal", 0), "{}", r.note);
}

#[test]
fn rule_a_member_that_may_be_absent_is_left_out_when_the_recorded_object_lacks_it() {
    let input = r#"{"op":"t.absent"}"#;
    // absent from the recorded object: left out of the members and of the key order
    let r = run(input, r#"{"ok":{"a":1}}"#);
    assert_eq!((r.result, entries(&r)), ("part", vec![e("op", "t.absent")]));
    // present: in its place, and not compared
    assert_eq!(run(input, r#"{"ok":{"a":1,"j":[2]}}"#).result, "part");
    assert_eq!(run(input, r#"{"ok":{"j":[2],"a":1}}"#).result, "mismatch");
    // every other member is compared as before
    assert_eq!(run(input, r#"{"ok":{"a":2}}"#).result, "mismatch");
    assert_eq!(run(input, r#"{"ok":{"a":1,"k":1}}"#).result, "mismatch");
    assert_eq!(run(input, r#"{"ok":{}}"#).result, "mismatch");
}

#[test]
fn rule_an_engine_error_compares_its_name_and_leaves_its_message_out() {
    let r = run(
        r#"{"op":"t.engine"}"#,
        r#"{"error":{"name":"TypeError","message":"Cannot read properties of undefined (reading 'empty')"}}"#,
    );
    assert_eq!((r.result, entries(&r)), ("part", vec![e("engine", "t.engine")]));
    assert_eq!(run(r#"{"op":"t.engine"}"#, r#"{"error":{"name":"RangeError","message":"m"}}"#).result, "mismatch");
    assert_eq!(run(r#"{"op":"t.engine"}"#, r#"{"ok":1}"#).result, "mismatch");
    // a capture holds the message as no counterpart
    let cap = r#"{"steps":[{"op":"capture","do":{"op":"t.engine"},"as":"c"}],"out":{"c":{"$":"c"}}}"#;
    let r = run(cap, r#"{"ok":{"c":{"error":{"name":"TypeError","message":"m"}}}}"#);
    assert_eq!((r.result, entries(&r)), ("part", vec![e("engine", "t.engine")]));
    assert_eq!(run(cap, r#"{"ok":{"c":{"error":{"name":"Error","message":"m"}}}}"#).result, "mismatch");
    // a try in each mode that writes the message
    for (mode, rec) in [
        ("okOrError", r#"{"name":"TypeError","message":"m"}"#),
        ("okOrMessage", r#""m""#),
        ("noErrorOrMessage", r#"{"error":"m"}"#),
    ] {
        let input = format!(
            r#"{{"steps":[{{"op":"try","mode":"{mode}","steps":[{{"op":"t.engine"}}],"as":"w"}},{{"op":"let","value":1,"as":"k"}}],"out":{{"w":{{"$":"w"}},"k":{{"$":"k"}}}}}}"#
        );
        let rec = match mode {
            "okOrError" => r#"{"error":"TypeError","message":"m"}"#.to_string(),
            _ => rec.to_string(),
        };
        let r = run(&input, &format!(r#"{{"ok":{{"w":{rec},"k":1}}}}"#));
        assert_eq!(r.result, "part", "{mode}: {}", r.note);
        assert_eq!(entries(&r), vec![e("engine", "t.engine")], "{mode}");
    }
}

/// A throw an adopted row's reference adds is a `RangeError` with its message compared (D16; the improved outputs of
/// `state.imp.012`, F0210, and of `state.imp.021`, F0186, F1408, F1411, F1412). Where the row is not adopted in the
/// improvements file the run reads (`row-gate`'s floor copy), the message keeps its class on the floor: `Error` for the
/// tab size, which `thrown` gives a message of no class of its own, and the engine error of `state.cm6.016.d1` for
/// `from_json`, as for `to_json` whatever is adopted.
#[test]
fn rule_a_throw_an_adopted_row_adds_is_a_range_error_and_keeps_its_floor_class_otherwise() {
    use super::change::form::Form;
    use super::facet::values::{ROW_FROM_JSON, ROW_TAB_SIZE, improved_range_error, is_engine_message, thrown};
    let (tab, from, to) =
        ("Invalid tab size 0", r#"Field "f" has no from_json function"#, r#"Field "f" has no to_json function"#);
    let lang = Language::new("t", &[]);
    let mut p = super::lang::Program::new(&lang);
    // the floor: nothing adopted
    assert!(!improved_range_error(&p, tab) && !improved_range_error(&p, from) && !improved_range_error(&p, to));
    assert!(is_engine_message(from) && is_engine_message(to) && !is_engine_message(tab));
    let Flow::Throw(err) = thrown(tab, &Form::filler()) else { panic!("a throw") };
    assert_eq!((err.name.as_str(), String::from_utf16_lossy(&err.message).as_str()), ("Error", tab));
    // each row moves its own message only
    p.adopted = HashSet::from([ROW_TAB_SIZE.to_string()]);
    assert!(improved_range_error(&p, tab) && !improved_range_error(&p, from));
    p.adopted = HashSet::from([ROW_FROM_JSON.to_string()]);
    assert!(improved_range_error(&p, from) && !improved_range_error(&p, tab));
    assert!(!improved_range_error(&p, to), "to_json keeps the engine error of state.cm6.016.d1");
    assert!(!improved_range_error(&p, "Invalid tab size 1") && !improved_range_error(&p, r#"Field "f" has no x"#));
}

// ---- conformance step 5 (d) W1: the replayer's findings and Q136, Q154 --------------------------------------------

/// `conformance-text.jsonl:162` and `design.md` section 10, "What a row of `raw/decisions.jsonl` lists": a row's
/// condition is judged only in a program that ran to its output. A listed fixture whose program stops by `flow` before
/// any call met the condition is not judged (it ends as a stop does, `none`); the same fixture run to its output with
/// no call meeting it is a mismatch.
#[test]
fn rule_a_listed_fixture_that_stops_before_its_condition_is_met_is_not_judged() {
    let stops = r#"{"steps":[{"op":"t.type","x":1,"as":"a"},{"op":"t.row","x":5,"as":"b","if":{"$":"a"}}],"out":{"a":{"$":"a"}}}"#;
    let r = run_rows(&[CONDITION_ROW], stops, r#"{"ok":{"a":1}}"#);
    assert_eq!(r.result, "none");
    assert!(r.decisions.is_empty());
    assert_eq!(entries(&r), vec![e("type", "t.type"), e("flow", "t.row")]);
    let ends = r#"{"steps":[{"op":"t.call","x":1,"as":"a"}],"out":{"a":{"$":"a"}}}"#;
    assert_eq!(run_rows(&[CONDITION_ROW], ends, r#"{"ok":{"a":1}}"#).result, "mismatch");
}

/// `conformance-text.jsonl:163`: what a value of Ferrum encodes to goes through `encode`'s own walk, so a `-0` inside
/// it is written `{"js_number": "-0"}` and is not equal to a recorded `0`.
#[test]
fn rule_the_encoding_of_a_value_of_ferrum_is_encoded_as_every_value() {
    let input = r#"{"steps":[{"op":"t.make","kind":"negzero","as":"h"}],"out":{"h":{"$":"h"}}}"#;
    assert_eq!(run(input, r#"{"ok":{"h":[{"js_number":"-0"}]}}"#).result, "equal");
    assert_eq!(run(input, r#"{"ok":{"h":[0]}}"#).result, "mismatch");
}

mod cursor_rows {
    use std::rc::Rc;

    use crate::replay::text::cursor::{
        Partial, ROW_DOUBLE_SKIP, ROW_REVERSE_SKIP, Raw, Shadow, cursor_row, double_skip, reverse_skip, tokens,
    };

    /// "aé😀b": 5 UTF-16 code units.
    fn toks() -> Rc<[Option<Rc<[u16]>>]> {
        tokens(&["aé😀b".encode_utf16().collect::<Vec<u16>>().into()])
    }

    /// The plain cursor (`state.imp.016` not adopted), on which these rows' conditions are stated.
    fn partial(from: i64, to: i64) -> Partial {
        Partial::new(toks(), 5, from, to, false)
    }

    /// `state.cm6.225.d2`'s sentence (Q136): a negative skip given to a partial cursor before its first `next`, the
    /// partial cursor inside a line cursor included (`iterLines(from)` passes its skip on unchanged,
    /// `mirrors/cm6/state/src/text.ts:527`), in a document that holds a character outside ASCII.
    #[test]
    fn rule_the_condition_of_state_cm6_225_d2_is_its_sentence() {
        let fresh = Shadow::Partial(partial(1, 4));
        assert!(double_skip(&fresh, -1, false));
        assert!(!double_skip(&fresh, -1, true), "an ASCII document");
        assert!(!double_skip(&fresh, 0, false) && !double_skip(&fresh, 2, false), "a skip that is not negative");
        let reverse = Shadow::Partial(partial(4, 1));
        assert!(double_skip(&reverse, -2, false), "either direction");
        let lines = Shadow::lines(Shadow::Partial(partial(1, 4)));
        assert!(double_skip(&lines, -1, false), "the partial cursor of a line cursor");
        assert!(
            !double_skip(&Shadow::lines(Shadow::Raw(Raw::new(toks(), 1))), -1, false),
            "a line cursor over a raw one"
        );
        assert!(!double_skip(&Shadow::Raw(Raw::new(toks(), 1)), -1, false), "a raw cursor");
        let mut started = Shadow::Partial(partial(1, 4));
        started.next(0);
        assert!(!double_skip(&started, -1, false), "after the first next");
        let mut lines = Shadow::lines(Shadow::Partial(partial(1, 4)));
        lines.next(0);
        assert!(!double_skip(&lines, -1, false), "a line cursor after its first next");
        assert_eq!(cursor_row(&fresh, -1, false), Some(ROW_DOUBLE_SKIP));
    }

    /// `state.cm6.225.d3`'s sentence (Q136): a nonzero skip given to a reverse partial cursor after its first `next`,
    /// in a document that holds a character outside ASCII.
    #[test]
    fn rule_the_condition_of_state_cm6_225_d3_is_its_sentence() {
        let mut reverse = Shadow::Partial(partial(5, 0));
        assert!(!reverse_skip(&reverse, 1, false), "before the first next");
        reverse.next(0);
        assert!(reverse_skip(&reverse, 1, false) && reverse_skip(&reverse, -1, false));
        assert!(!reverse_skip(&reverse, 0, false), "a zero skip");
        assert!(!reverse_skip(&reverse, 1, true), "an ASCII document");
        assert_eq!(cursor_row(&reverse, -1, false), Some(ROW_REVERSE_SKIP));
        assert_eq!(cursor_row(&reverse, 0, false), None);
        let mut forward = Shadow::Partial(partial(0, 5));
        forward.next(0);
        assert!(!reverse_skip(&forward, 1, false), "a forward cursor");
        assert_eq!(cursor_row(&forward, -1, false), None);
        let mut raw = Shadow::Raw(Raw::new(toks(), -1));
        raw.next(0);
        assert!(!reverse_skip(&raw, 1, false), "a raw cursor");
    }
}

/// One fixture `text:F1` run through chunk `text`'s language, with these rows of `raw/decisions.jsonl`.
fn run_text(rows: &[&str], input: &str, output: &str) -> Run {
    let mut lang = Language::new("text", &[]);
    crate::replay::text::register(&mut lang);
    let rows: Vec<Value> = rows.iter().map(|r| parse(r).expect("a row is JSON")).collect();
    let decisions = Decisions::from_rows(&rows);
    let ops = HashMap::new();
    let ctx = Ctx {
        decisions: &decisions,
        improved: &Improved::default(),
        chunk_ops: &ops,
        control: None,
        trace: None,
        trace_dir: "unused".into(),
    };
    let fixture = parse(&format!(r#"{{"id":"F1","input":{input},"output":{output}}}"#)).expect("the fixture is JSON");
    run_one(&lang, &fixture, &ctx)
}

const ROW_D2: &str =
    r#"{"id":"state.cm6.225.d2","decision":"Condition for the replayer: a negative skip.","fixtures":["text:F1"]}"#;
const ROW_D3: &str =
    r#"{"id":"state.cm6.225.d3","decision":"Condition for the replayer: a reverse skip.","fixtures":["text:F1"]}"#;

/// Q136: the model checks' steps apply the rows' conditions. In a fixture `state.cm6.225.d3` lists, a case of
/// `check.partialCursor` with a nonzero skip after the first `next` of a reverse cursor on a document outside ASCII is
/// left out under the row: `agree` and `mismatches` are no counterpart, `cases` and `perDoc` stay compared. The same
/// for `state.cm6.225.d2` with a negative skip before the first `next`.
#[test]
fn rule_a_model_check_leaves_a_case_out_under_the_row_its_step_meets() {
    let input = |from: u32, to: u32, skips: &str| {
        format!(
            r#"{{"op":"check.partialCursor","docs":[{{"name":"a","lines":["aé😀b"]}}],"cases":[[{{"from":{from},"to":{to},"skips":{skips}}}]]}}"#
        )
    };
    let output = r#"{"ok":{"cases":1,"agree":1,"perDoc":{"a":1},"mismatches":[]}}"#;
    let r = run_text(&[ROW_D3], &input(5, 0, "[0,1]"), output);
    assert_eq!(r.result, "part");
    assert_eq!(r.decisions, vec!["state.cm6.225.d3".to_string()]);
    assert_eq!(entries(&r), vec![e("state.cm6.225.d3", "check.partialCursor")]);
    let wrong = r#"{"ok":{"cases":2,"agree":1,"perDoc":{"a":1},"mismatches":[]}}"#;
    assert_eq!(run_text(&[ROW_D3], &input(5, 0, "[0,1]"), wrong).result, "mismatch", "cases stays compared");
    let r = run_text(&[ROW_D2], &input(0, 5, "[-1]"), output);
    assert_eq!(r.result, "part");
    assert_eq!(entries(&r), vec![e("state.cm6.225.d2", "check.partialCursor")]);
    // a row applies only in the fixtures it lists: not listed, the case is run (an ASCII-free step that meets no row
    // is compared whole)
    let r = run_text(&[], &input(5, 0, "[0,0]"), r#"{"ok":{"cases":1,"agree":1,"perDoc":{"a":1},"mismatches":[]}}"#);
    assert!(r.left_out.is_empty(), "{:?}", entries(&r));
}

/// `state.cm6.225.d2` through `iter.next` on the line cursor of `text.iterLines(from)` (Q136): the step is left out
/// under the row, and the cursor is no counterpart after it.
#[test]
fn rule_a_negative_skip_to_a_line_cursor_over_a_partial_cursor_meets_state_cm6_225_d2() {
    let input = r#"{"steps":[{"op":"text.of","lines":["é","b"],"as":"d"},{"op":"text.iterLines","doc":{"$":"d"},"from":2,"as":"it"},{"op":"iter.next","it":{"$":"it"},"skip":-1,"as":"v"}],"out":{"v":{"$":"v"}}}"#;
    let r = run_text(&[ROW_D2], input, r#"{"ok":{"v":"anything"}}"#);
    assert_eq!(entries(&r), vec![e("state.cm6.225.d2", "iter.next")]);
    assert_eq!(r.decisions, vec!["state.cm6.225.d2".to_string()]);
}

/// Q154: when the directory `FERRUM_REPLAY_FIXTURES` names holds a `decisions.jsonl`, the run reads it in place of
/// `raw/decisions.jsonl`; without one, the committed file.
#[test]
fn rule_a_decisions_file_beside_the_fixtures_replaces_the_committed_one() {
    let root = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../target/replay/rules-q154");
    let (raw, with, without) = (root.join("raw"), root.join("with"), root.join("without"));
    for d in [&raw, &with, &without] {
        std::fs::create_dir_all(d).expect("a directory of the test");
    }
    std::fs::write(with.join("decisions.jsonl"), "").expect("the copy");
    let _ = std::fs::remove_file(without.join("decisions.jsonl"));
    assert_eq!(super::driver::decisions_file(&raw, &with), with.join("decisions.jsonl"));
    assert_eq!(super::driver::decisions_file(&raw, &without), raw.join("decisions.jsonl"));
}

/// `conformance-state.jsonl:409`: `text.lineAt` evaluated in a callback during `state.update` is a call of its own, so
/// its position, measured on its text, is no argument of the update that rule 10 of `plan.md` "Positions" could read a
/// message's numbers against. Here the filter calls `text.lineAt` on `aéb` at 2 and 1 (bytes 3 and 1 on a text of 4
/// bytes) and returns the change 3 to 1 on `abcd` (4 bytes): Ferrum's message has the same numbers, and only `abcd`,
/// the document the change is resolved against, converts them. Read through `aéb` they would be `2 to 1 (in doc of
/// length 3)`: before the op was a call of its own, both texts fitted the message, and their disagreement made the
/// fixture a `mismatch` of the replayer's own (rule 8).
#[test]
fn rule_a_position_text_line_at_converts_in_a_callback_is_no_argument_of_the_update() {
    let input = |text: &str, line_at: bool| {
        let calls = if line_at {
            r#"{"op":"text.lineAt","of":{"$":"t"},"pos":2,"as":"l1"},{"op":"text.lineAt","of":{"$":"t"},"pos":1,"as":"l2"},"#
        } else {
            ""
        };
        format!(
            r#"{{"steps":[{{"op":"text.of","lines":["{text}"],"as":"t"}},
            {{"op":"fn","params":["tr"],"do":{{"op":"block","steps":[{calls}
                {{"op":"let","value":{{"op":"record","of":{{"changes":{{"op":"record","of":{{"from":3,"to":1}}}}}}}},"as":"r"}}],"result":"r"}},"as":"tf"}},
            {{"op":"state.create","config":{{"doc":"abcd","extensions":[{{"ofVar":["transactionFilter","tf"]}}]}},"as":"s"}},
            {{"op":"state.update","state":{{"$":"s"}},"specs":[]}}],"out":null}}"#
        )
    };
    let error = |m: &str| format!(r#"{{"error":{{"name":"RangeError","message":"{m}"}}}}"#);
    let cm6 = error("Invalid change range 3 to 1 (in doc of length 4)");
    let r = run_state(&input("aéb", true), &cm6);
    assert_eq!((r.result, r.note.as_str()), ("equal", ""), "the message through the update's own arguments");
    assert!(r.left_out.is_empty(), "{:?}", entries(&r));
    // the message is compared: its numbers read through `aéb` are a mismatch
    let through_line_at = error("Invalid change range 2 to 1 (in doc of length 3)");
    assert_eq!(run_state(&input("aéb", true), &through_line_at).result, "mismatch");
    // the same program without the calls of `text.lineAt`, and with them on an ASCII text, give the same result
    assert_eq!(run_state(&input("aéb", false), &cm6).result, "equal");
    assert_eq!(run_state(&input("abcd", true), &cm6).result, "equal");
}

/// `Mismatched change set length (got G, expected L)` in cm6's unit (rule 10's table of `plan.md` "Positions";
/// `docs/decisions/ferrum-state.md`, "Q157 to Q161", Q161): `G` through the start document of the set given as a
/// spec, `L` through the document the changes are resolved against. Here the set is the one `state.changes` returned
/// on `é` (2 bytes, 1 unit), given to `state.changes` and to `state.update` on `😀b` (5 bytes, 3 units): Ferrum's
/// message is `got 2, expected 5`. Through `😀b` alone, G (2 bytes) falls inside the emoji.
#[test]
fn rule_a_mismatched_length_converts_g_through_the_start_document_of_the_set_given() {
    let input = |call: &str| {
        format!(
            r#"{{"steps":[{{"op":"state.create","config":{{"doc":"é"}},"as":"s1"}},
            {{"op":"state.changes","state":{{"$":"s1"}},"spec":{{"op":"list","of":[]}},"as":"set"}},
            {{"op":"state.create","config":{{"doc":"😀b"}},"as":"s2"}},{call}],"out":null}}"#
        )
    };
    // the set inside a list: a set given bare is returned or applied as it is (`mirrors/cm6/state/src/state.ts:177`,
    // `transaction.ts:334`), and only `ChangeSet.of` compares its length (`change.ts:327`)
    let changes = r#"{"op":"state.changes","state":{"$":"s2"},"spec":{"op":"list","of":[{"$":"set"}]}}"#;
    let update = r#"{"op":"state.update","state":{"$":"s2"},"specs":[{"op":"record","of":{"changes":{"op":"list","of":[{"$":"set"}]}}}]}"#;
    let error =
        |m: &str| format!(r#"{{"error":{{"name":"RangeError","message":"Mismatched change set length {m}"}}}}"#);
    for call in [changes, update] {
        let r = run_state(&input(call), &error("(got 1, expected 3)"));
        assert_eq!((r.result, r.note.as_str()), ("equal", ""), "{call}");
        // the message is compared: G read through `😀b`, or Ferrum's numbers, are a mismatch
        assert_eq!(run_state(&input(call), &error("(got 2, expected 3)")).result, "mismatch", "{call}");
        assert_eq!(run_state(&input(call), &error("(got 2, expected 5)")).result, "mismatch", "{call}");
    }
}

/// Rule 10's `G` of a set of op `changes.of`, which holds no document: the length the program gave it is cm6's
/// number. On `😀` (4 bytes, 2 units) the replayer builds `changes.of([], 3)` through the state's document (rule 4),
/// so Ferrum's message is `got 5, expected 4` and cm6's `got 3, expected 2` (`state:F2044` through `state.changes`;
/// here through `state.update`, whose message is read by the arguments of the call). And `changes.of` given the set
/// `state.changes` returned on `é` with length 3: its `L` is measured on filler and its `G` on `é`, so Ferrum's
/// `got 2, expected 3` is cm6's `got 1, expected 3`.
#[test]
fn rule_a_mismatched_length_converts_g_of_a_changes_of_set_as_its_own_length() {
    let error =
        |m: &str| format!(r#"{{"error":{{"name":"RangeError","message":"Mismatched change set length {m}"}}}}"#);
    let update = r#"{"steps":[{"op":"state.create","config":{"doc":"😀"},"as":"s"},
        {"op":"state.update","state":{"$":"s"},"specs":[{"op":"record","of":{"changes":{"op":"list","of":[{"op":"changes.of","spec":[],"length":3}]}}}]}],"out":null}"#;
    let r = run_state(update, &error("(got 3, expected 2)"));
    assert_eq!((r.result, r.note.as_str()), ("equal", ""));
    assert_eq!(run_state(update, &error("(got 5, expected 4)")).result, "mismatch");
    // `changes.of` given the set `state.changes` returned on `é`: L on filler, G on `é`
    let of = r#"{"steps":[{"op":"state.create","config":{"doc":"é"},"as":"s1"},
        {"op":"state.changes","state":{"$":"s1"},"spec":{"op":"list","of":[]},"as":"set"},
        {"op":"changes.of","spec":{"op":"list","of":[{"$":"set"}]},"length":3}],"out":null}"#;
    let r = run_state(of, &error("(got 1, expected 3)"));
    assert_eq!((r.result, r.note.as_str()), ("equal", ""), "{:?}", entries(&r));
    assert_eq!(run_state(of, &error("(got 2, expected 3)")).result, "mismatch");
}

/// A filler entry of the position arguments of the call in progress (`state/values.rs` `ARGS`): `changes.of` builds
/// its spec over filler (`state/ops.rs` `changes_of`) and `json.sel` reads a selection built from numbers over filler
/// (`state/serial.rs` `json_sel`), each outside a call of its own, so in a transaction filter their positions join
/// those of `state.update`. Filler has an empty text: it fits only a message whose L is 0, and converts its numbers as
/// the empty document does; it never stands for a non-ASCII document. On `aéb` the filter's change 3 to 1 is Ferrum's
/// `4 to 1 (in doc of length 4)`, with filler entries at 4 and 1; on `😀` its `changes.of([], 3)` is Ferrum's `got 5,
/// expected 4`, with a filler entry at 5; on the empty document its change 2 to 1 has filler entries at 2 and 1.
#[test]
fn rule_a_filler_entry_of_the_arguments_does_not_convert_a_message_on_a_non_ascii_document() {
    let input = |doc: &str, at: u32, changes: &str| {
        format!(
            r#"{{"steps":[
            {{"op":"fn","params":["tr"],"do":{{"op":"block","steps":[
                {{"op":"changes.of","spec":[{{"from":{at},"to":{at}}}],"length":{at},"as":"x"}},
                {{"op":"json.sel","of":{{"op":"sel.single","anchor":1}},"as":"j"}},
                {{"op":"let","value":{{"op":"record","of":{{"changes":{changes}}}}},"as":"r"}}],"result":"r"}},"as":"tf"}},
            {{"op":"state.create","config":{{"doc":"{doc}","extensions":[{{"ofVar":["transactionFilter","tf"]}}]}},"as":"s"}},
            {{"op":"state.update","state":{{"$":"s"}},"specs":[]}}],"out":null}}"#
        )
    };
    let error = |m: &str| format!(r#"{{"error":{{"name":"RangeError","message":"{m}"}}}}"#);
    let range = r#"{"op":"record","of":{"from":3,"to":1}}"#;
    let r = run_state(&input("aéb", 4, range), &error("Invalid change range 3 to 1 (in doc of length 3)"));
    assert_eq!((r.result, r.note.as_str()), ("equal", ""));
    assert!(r.left_out.is_empty(), "{:?}", entries(&r));
    assert_eq!(
        run_state(&input("aéb", 4, range), &error("Invalid change range 4 to 1 (in doc of length 4)")).result,
        "mismatch"
    );
    let set = r#"{"op":"list","of":[{"op":"changes.of","spec":[],"length":3}]}"#;
    let r = run_state(&input("😀", 5, set), &error("Mismatched change set length (got 3, expected 2)"));
    assert_eq!((r.result, r.note.as_str()), ("equal", ""));
    assert_eq!(
        run_state(&input("😀", 5, set), &error("Mismatched change set length (got 5, expected 4)")).result,
        "mismatch"
    );
    let empty = r#"{"op":"record","of":{"from":2,"to":1}}"#;
    let r = run_state(&input("", 2, empty), &error("Invalid change range 2 to 1 (in doc of length 0)"));
    assert_eq!((r.result, r.note.as_str()), ("equal", ""));
}

/// Chunk `text`'s `Invalid position P in document of length L` (`mirrors/cm6/state/src/text.ts:40`) in cm6's unit
/// (rule 10 of `plan.md` "Positions"; `docs/decisions/ferrum-state.md`, "Q157 to Q161", Q161, and "Q163 and Q164"):
/// P and L through the document `lineAt` was called on. On `aéb` (4 bytes, 3 units) Ferrum's `4 ... 4` is cm6's
/// `3 ... 3`, and a P beyond the end converts as filler (`6 ... 4` is `5 ... 3`). A P or an L at byte 2, inside `é`,
/// and a message of a call given no document do not convert: the fixture fails as the replayer's own, and no
/// message with Ferrum's numbers is thrown. No fixture reaches this path at 527c465, so the case is literal.
#[test]
fn rule_a_text_invalid_position_that_does_not_convert_fails_the_fixture() {
    use super::lang::value::js;
    use super::text::host::thrown;
    let thrown_as = |m: &str, doc: Option<&str>| match thrown(m, doc) {
        Flow::Throw(e) => Some((e.name, e.message)),
        Flow::Fail(f) => {
            assert!(f.contains(m), "the failure names Ferrum's message: {f}");
            None
        }
        other => panic!("neither a throw nor a failure: {other:?}"),
    };
    let range_error = |m: &str| Some(("RangeError".to_string(), js(m)));
    let doc = Some("aéb");
    assert_eq!(
        thrown_as("Invalid position 4 in document of length 4", doc),
        range_error("Invalid position 3 in document of length 3")
    );
    assert_eq!(
        thrown_as("Invalid position 6 in document of length 4", doc),
        range_error("Invalid position 5 in document of length 3")
    );
    assert_eq!(thrown_as("Invalid position 2 in document of length 4", doc), None, "P inside `é`");
    assert_eq!(thrown_as("Invalid position 5 in document of length 2", doc), None, "L inside `é`");
    assert_eq!(thrown_as("Invalid position 6 in document of length 4", None), None, "no document");
}

/// One fixture `rangeset:F1` run through chunk `rangeset`'s language.
fn run_rangeset(input: &str, output: &str) -> Run {
    let mut lang = Language::new("rangeset", &[]);
    crate::replay::rangeset::register(&mut lang);
    let decisions = Decisions::default();
    let ops = HashMap::new();
    let ctx = Ctx {
        decisions: &decisions,
        improved: &Improved::default(),
        chunk_ops: &ops,
        control: None,
        trace: None,
        trace_dir: "unused".into(),
    };
    let fixture = parse(&format!(r#"{{"id":"F1","input":{input},"output":{output}}}"#)).expect("the fixture is JSON");
    run_one(&lang, &fixture, &ctx)
}

/// Rule 11's lineage scope (`plan.md` "Positions"; `docs/decisions/ferrum-state.md`, "Q179 and Q180", Q180), on the
/// steps of G5's `rangeset:S87.F5018` (`docs/parity/ferrum-state/conformance/f/g5/rangeset-S87.F5018.json`, steps 1,
/// 10, 11 and 14) that make its updated set: `set.map` through a change that inserts U+2028 (1 unit, 3 bytes) over 1
/// to 4, then `set.update` with a filter from 3, which reuses whole the chunk at 1 of layer 1, holding two empty
/// ranges of `v4`. Its `maxPoint` names the point [1, 5] of `v0` that `Chunk.map` counted before it spilled it
/// (bytes 1 to 7, Ferrum's 6) and that the filter dropped: the updated set holds no point of 6 bytes, so the scope is
/// its lineage, the mapped set and the set `set.of` built on filler. The mapped set's points of 6 bytes are 4 units;
/// the filler set's [1, 7] of `v0` is 6 bytes and 6 units (the change replaced 3 bytes with 3 bytes), so the lineage
/// gives no one answer, and both `maxPoint`s of layer 1 have no counterpart, reason `char`, whichever number the
/// recorded dump holds: Ferrum's 6 is not written as it gave it. The expected dump is the case's recorded
/// `updated.dump`. The conversion to cm6's 4 through a lineage whose points of 6 bytes agree:
/// `rule_a_max_point_converts_through_the_lineage_that_holds_its_point`.
#[test]
fn rule_a_max_point_a_reused_chunk_keeps_is_measured_on_the_sets_whole_lineage() {
    let input = r#"{"values":[{"name":"v0","startSide":-1,"endSide":-1,"point":true,"mapMode":1},
        {"name":"v1","startSide":1,"endSide":-1,"point":false,"mapMode":2},
        {"name":"v2","startSide":200000001,"endSide":-1,"point":false,"mapMode":2},
        {"name":"v3","startSide":-600000000,"endSide":-600000000,"point":false,"mapMode":2},
        {"name":"v4","startSide":2,"endSide":2,"point":false,"mapMode":0},
        {"name":"v5","startSide":-100000001,"endSide":-100000001,"point":true,"mapMode":3}],
      "steps":[{"op":"set.of","ranges":[[5,5,4],[1,7,0],[7,7,2],[7,7,4],[2,6,0],[1,1,4],[5,7,3],[2,3,2],[1,1,1],[2,3,2],
          [6,6,1],[2,6,0],[1,1,4],[5,7,3],[0,0,2],[6,7,0],[3,7,2],[6,7,5],[1,7,5],[3,7,2],[4,7,2],[5,7,3],[6,6,3],[7,7,4],
          [6,6,2],[2,7,1],[6,6,0],[6,7,5],[6,6,3],[0,7,1],[2,7,0],[7,7,3],[4,7,5],[7,7,4],[2,6,0],[2,7,5],[7,7,5]],
          "sort":true,"as":"set"},
        {"op":"changes.of","spec":[{"from":1,"to":4,"insert":" "}],"length":7,"as":"cs"},
        {"op":"set.map","set":{"$":"set"},"changes":{"$":"cs"},"as":"mapped"},
        {"op":"set.update","set":{"$":"mapped"},"spec":{"add":[],"sort":true,
          "filter":{"fn":"filter","keep":{"mod":2,"rem":1},"log":"filterCalls"},"filterFrom":3,
          "filterTo":{"js_undefined":true}},"as":"updated"},
        {"op":"set.dump","set":{"$":"updated"},"as":"updatedDump"}],
      "out":{"dump":{"$":"updatedDump"}}}"#;
    let output = |mp: u32| {
        format!(
            r#"{{"ok":{{"dump":[{{"maxPoint":-1,"chunks":[{{"pos":0,"maxPoint":-1,"from":[0],"to":[5],"v":[1]}}]}},
            {{"maxPoint":{mp},"chunks":[{{"pos":1,"maxPoint":{mp},"from":[0,0],"to":[0,0],"v":[4,4]}}]}},
            {{"maxPoint":1,"chunks":[{{"pos":4,"maxPoint":1,"from":[0],"to":[1],"v":[0]}}]}},
            {{"maxPoint":0,"chunks":[{{"pos":4,"maxPoint":0,"from":[0],"to":[0],"v":[0]}}]}},
            {{"maxPoint":-1,"chunks":[{{"pos":2,"maxPoint":-1,"from":[0],"to":[3],"v":[1]}}]}},
            {{"maxPoint":-1,"chunks":[{{"pos":2,"maxPoint":-1,"from":[0],"to":[3],"v":[2]}}]}},
            {{"maxPoint":-1,"chunks":[{{"pos":2,"maxPoint":-1,"from":[0],"to":[3],"v":[2]}}]}},
            {{"maxPoint":3,"chunks":[{{"pos":2,"maxPoint":3,"from":[0],"to":[3],"v":[5]}}]}},
            {{"maxPoint":-1,"chunks":[{{"pos":2,"maxPoint":-1,"from":[0],"to":[3],"v":[2]}}]}},
            {{"maxPoint":1,"chunks":[{{"pos":4,"maxPoint":1,"from":[0,0,0],"to":[0,0,1],"v":[3,3,5]}}]}},
            {{"maxPoint":1,"chunks":[{{"pos":4,"maxPoint":1,"from":[0],"to":[1],"v":[5]}}]}}]}}}}"#
        )
    };
    for mp in [4, 6] {
        let r = run_rangeset(input, &output(mp));
        assert_eq!(r.result, "part", "recorded {mp}: {:?}", entries(&r));
        assert_eq!(entries(&r), vec![e("char", "set.dump"), e("char", "set.dump")], "recorded {mp}");
    }
}

/// Rule 11 (Q180), the shape of `rangeset:S87.F5018` on `a\u{2028}bcd` (7 bytes, 5 units, the mapped document with
/// ASCII letters for filler): the updated set's ranges in bytes, the chunk's two empty ranges of `v4` at 1, and the
/// points of the mapped set it was obtained from, of which [1, 7] (`v0` and `v5`, 4 units) is the only length of 6
/// bytes, [1, 6] 5 bytes and 3 units, [4, 7] 3 bytes and 3 units. Ferrum's 6 converts to cm6's 4 through the mapped
/// set. With the set on filler that the mapped set was obtained from, whose [1, 7] is 6 bytes and 6 units, the lineage
/// gives no one answer: `char`, as in that case.
#[test]
fn rule_a_max_point_converts_through_the_lineage_that_holds_its_point() {
    use super::change::form::Form;
    use super::lang::eval::Program;
    use super::rangeset::values::{Doc, Lineage, max_point_back};
    let doc = Doc { form: Rc::new(Form::text("a\u{2028}bcd")), ascii: false };
    let chunk = [(1, 1, false), (1, 1, false)];
    let updated = [
        (0, 7, false),
        (1, 1, false),
        (1, 1, false),
        (4, 7, true),
        (4, 7, false),
        (6, 6, false),
        (6, 7, true),
        (6, 7, true),
        (6, 6, true),
        (6, 7, true),
    ];
    let mapped = vec![(1, 7, true), (1, 7, true), (1, 6, true), (1, 7, true), (4, 7, true), (6, 7, true), (6, 6, true)];
    let lang = Language::new("t", &[]);
    let mut p = Program::new(&lang);
    let mut mp = |lineage: Lineage<'_>| match max_point_back(&mut p, "set.dump", 6, &doc, &chunk, &updated, lineage) {
        Ok(Value::Num(x)) => format!("{x}"),
        Ok(Value::NoCounterpart(l)) => l.reason.clone(),
        _ => "other".into(),
    };
    assert_eq!(mp(&|| Ok(vec![(doc.clone(), mapped.clone())])), "4");
    let with_source = || Ok(vec![(doc.clone(), mapped.clone()), (Doc::filler(), vec![(1, 7, true), (2, 6, true)])]);
    assert_eq!(mp(&with_source), "char");
}

/// A `maxPoint` read from a set and the lineage given to `max_point_back` (`rangeset/values.rs`), as a number, or the
/// reason of its no counterpart.
fn max_point_in_lineage(
    n: i64,
    doc: &super::rangeset::values::Doc,
    set: &[(usize, usize, bool)],
    lineage: super::rangeset::values::Lineage<'_>,
) -> String {
    let lang = Language::new("t", &[]);
    let mut p = super::lang::eval::Program::new(&lang);
    match super::rangeset::values::max_point_back(&mut p, "x", n, doc, set, set, lineage) {
        Ok(Value::Num(x)) => format!("{x}"),
        Ok(Value::NoCounterpart(l)) => l.reason.clone(),
        _ => "other".into(),
    }
}

/// Rule 11 (Q180): a value that is the byte length of no point range of the chunk, the set or any set of its lineage
/// is written as Ferrum gave it, a `mismatch`, never no counterpart; one the lineage holds converts through it. On
/// `a\u{2028}b` (5 bytes, 3 units) the lineage's point [0, 4] is 4 bytes and 2 units; the set holds only an empty
/// range that is no point.
#[test]
fn rule_a_max_point_no_point_of_the_lineage_measures_is_written_as_ferrum_gave_it() {
    use super::change::form::Form;
    use super::rangeset::values::{Doc, Lineage};
    let doc = Doc { form: Rc::new(Form::text("a\u{2028}b")), ascii: false };
    let set = [(1, 1, false)];
    let lineage: Lineage<'_> = &|| Ok(vec![(doc.clone(), vec![(0, 4, true)])]);
    assert_eq!(max_point_in_lineage(4, &doc, &set, lineage), "2", "the lineage's point of 4 bytes");
    assert_eq!(max_point_in_lineage(6, &doc, &set, lineage), "6", "no point of 6 bytes in the lineage");
    assert_eq!(max_point_in_lineage(3, &doc, &set, lineage), "3", "no point of 3 bytes in the lineage");
    let empty: Lineage<'_> = &|| Ok(Vec::new());
    assert_eq!(max_point_in_lineage(4, &doc, &set, empty), "4", "a set obtained from no set");
}

/// Rule 11 (Q180): each set of the lineage is measured on its own document, and the one-answer condition applies to
/// the whole lineage, the set's own points with it. A set on `a\u{2028}b` obtained by `set.map` from a set on filler:
/// the point [0, 4] is 2 units on the first and 4 on the second, so D1 changes which range is the largest and the value
/// has no counterpart, reason `char`. When the set itself holds a point of that byte length, the lineage is not its
/// scope: the set's [1, 5] (2 units) gives 2 whatever its lineage holds.
#[test]
fn rule_a_max_point_whose_lineage_points_differ_in_cm6s_unit_has_no_counterpart() {
    use super::change::form::Form;
    use super::rangeset::values::{Doc, Lineage};
    let doc = Doc { form: Rc::new(Form::text("a\u{2028}b")), ascii: false };
    let two: Lineage<'_> =
        &|| Ok(vec![(doc.clone(), vec![(0, 4, true)]), (Doc::filler(), vec![(0, 4, true), (4, 4, false)])]);
    assert_eq!(max_point_in_lineage(4, &doc, &[(1, 1, false)], two), "char");
    let filler: Lineage<'_> = &|| Ok(vec![(Doc::filler(), vec![(0, 4, true)])]);
    assert_eq!(max_point_in_lineage(4, &doc, &[(1, 1, false)], filler), "4", "one set of the lineage on filler");
    assert_eq!(max_point_in_lineage(4, &doc, &[(1, 5, true)], filler), "2", "the set's own point");
    // the set's own points are in the lineage's scope: on `abc\u{2028}` the lineage's [2, 6] is 4 bytes and 2 units,
    // and the set's [0, 3], 3 bytes and 3 units, is longer in cm6's unit
    let abc = Doc { form: Rc::new(Form::text("abc\u{2028}")), ascii: false };
    let c: Lineage<'_> = &|| Ok(vec![(abc.clone(), vec![(2, 6, true)])]);
    assert_eq!(max_point_in_lineage(4, &abc, &[(0, 0, false)], c), "2");
    assert_eq!(max_point_in_lineage(4, &abc, &[(0, 3, true)], c), "char");
}

/// The output `docs/parity/ferrum-state/written/gprime.ts` printed for `label` (its line `<label> => <json>` in
/// `gprime.out`): what cm6 gave for the program of a literal test of rule 11.
fn gprime(label: &str) -> &'static str {
    let prefix = format!("{label} => ");
    include_str!("../../../../docs/parity/ferrum-state/written/gprime.out")
        .lines()
        .find_map(|l| l.strip_prefix(prefix.as_str()))
        .unwrap_or_else(|| panic!("gprime.out has no line {label:?}"))
}

/// The left-out entries of a run with the value each holds (a `maxPoint`: the number Ferrum gave, in bytes).
fn entries_valued(r: &Run) -> Vec<(String, String, String)> {
    r.left_out.iter().map(|l| (l.reason.clone(), l.op.clone(), format!("{:?}", l.value))).collect()
}

/// The steps of G5's `rangeset:S57.F5063` (`docs/parity/ferrum-state/conformance/g5/rangeset-S57.F5063.json`, steps 1,
/// 10 and 11) that make its mapped set, as `gprime.ts` runs them: the set `set.of` built on filler, mapped through 😀
/// (2 units, 4 bytes) inserted at 3, a deletion of 6 to 13 and "x" inserted at 14.
const S57_VALUES: &str = r#"[{"name":"v0","startSide":1,"endSide":1,"point":false,"mapMode":3},
    {"name":"v1","startSide":0,"endSide":2,"point":true,"mapMode":3},
    {"name":"v2","startSide":-400000001,"endSide":2,"point":false,"mapMode":1},
    {"name":"v3","startSide":-2,"endSide":300000001,"point":true,"mapMode":2}]"#;
const S57_STEPS: &str = r#"{"op":"set.of","ranges":[[5,11,0],[12,18,3],[18,18,1],[5,7,3],[5,5,0],[9,9,3],[16,16,1],
      [9,9,1],[7,12,1],[16,16,3],[5,7,3],[8,15,1],[16,16,2],[5,6,0],[17,17,2],[2,4,1],[9,9,1],[16,16,3],[10,10,0],
      [6,9,3],[12,13,1],[7,16,0],[7,11,1],[7,12,1],[5,6,0],[4,11,0],[1,4,2],[1,4,2],[4,11,0],[17,17,0],[10,10,0],
      [10,10,0],[10,10,0],[10,18,3],[4,4,2]],"sort":true,"as":"set"},
    {"op":"changes.of","spec":[{"from":3,"to":3,"insert":"😀"},{"from":6,"to":13,"insert":""},
      {"from":14,"to":14,"insert":"x"}],"length":18,"as":"cs"},
    {"op":"set.map","set":{"$":"set"},"changes":{"$":"cs"},"as":"mapped"}"#;

/// Rule 11's first scope for a chunk of a map-built set (`plan.md` "Positions"; `docs/decisions/ferrum-state.md`, "Q186
/// and Q187", Q186), on `rangeset:S57.F5063`'s mapped set. Layer 4's chunk holds `v1`'s point [2, 6] (units; bytes 2
/// to 8: 6 bytes, 4 units), and its `maxPoint` 6 is the point [8, 14] of `v3` that `Chunk.map` counted and then spilled
/// to layer 5 (6 bytes, 6 units; `mirrors/cm6/state/src/rangeset.ts:153`, `:174`). The chunk and the layers below it
/// hold points of 6 bytes that differ in cm6's unit, so the chunk `maxPoint`s of layers 3 and 4 have no counterpart,
/// reason `char`, where chunk first converted layer 4's through `v1` to a false 4; layer 5's chunk has no 6-byte point
/// below it and compares. Before Q186 the dump had four `char`s, in order layer 2's chunk and the layer `maxPoint`s of
/// layers 2, 3 and 4 (a layer's scope already holds the layers below it), and layer 4's chunk was a mismatch: the six
/// `char`s here, in the dump's order, are layer 2's chunk and layer, layer 3's chunk and layer, layer 4's chunk and
/// layer. Expected: `gprime.out` "rule 11 S57 mapped", the case's recorded `mapped.dump`.
#[test]
fn rule_a_max_point_of_a_map_built_chunk_is_measured_with_the_layers_below_it() {
    let input = format!(
        r#"{{"values":{S57_VALUES},"steps":[{S57_STEPS},{{"op":"set.dump","set":{{"$":"mapped"}},"as":"mappedDump"}}],
        "out":{{"dump":{{"$":"mappedDump"}}}}}}"#
    );
    let r = run_rangeset(&input, gprime("rule 11 S57 mapped"));
    assert_eq!(r.result, "part", "{}: {:?}", r.note, entries_valued(&r));
    let char6 = || ("char".to_string(), "set.dump".to_string(), "6".to_string());
    assert_eq!(entries_valued(&r), vec![char6(), char6(), char6(), char6(), char6(), char6()]);
}

/// Rule 11 (Q186): a chunk `set.update` rebuilt from a map-built set keeps the chunk-first scope, since a builder counts
/// only the points it keeps (`mirrors/cm6/state/src/rangeset.ts:528`, `:537`). `rangeset:S57.F5063`'s updated set
/// rebuilds layer 4's chunk (its filter reaches 3), and its `maxPoint` 6 converts through `v1`'s point to cm6's 4.
/// Its two `char`s are the layer `maxPoint`s of layers 3 and 4, as before Q186. Expected: `gprime.out` "rule 11 S57
/// updated", the case's recorded `updated.dump`.
#[test]
fn rule_a_max_point_of_a_chunk_update_rebuilt_from_a_map_built_set_is_measured_on_the_chunk_first() {
    let input = format!(
        r#"{{"values":{S57_VALUES},"steps":[{S57_STEPS},
        {{"op":"set.update","set":{{"$":"mapped"}},"spec":{{"add":[[2,2,3]],"sort":true,
          "filter":{{"fn":"filter","keep":{{"mod":5,"rem":2}},"log":"filterCalls"}},"filterFrom":{{"js_undefined":true}},
          "filterTo":3}},"as":"updated"}},
        {{"op":"set.dump","set":{{"$":"updated"}},"as":"updatedDump"}}],
        "out":{{"dump":{{"$":"updatedDump"}}}}}}"#
    );
    let r = run_rangeset(&input, gprime("rule 11 S57 updated"));
    assert_eq!(r.result, "part", "{}: {:?}", r.note, entries_valued(&r));
    let char6 = || ("char".to_string(), "set.dump".to_string(), "6".to_string());
    assert_eq!(entries_valued(&r), vec![char6(), char6()]);
}

/// Rule 11 (Q186): a map-built chunk whose own point and the points below its layer of the byte length Ferrum gives
/// agree in cm6's unit converts. Two points [0, 4] and [1, 5] (two layers) mapped through "é" (1 unit, 2 bytes) inserted
/// at 2: [0, 6] and [1, 7] in bytes, 5 units each, so both chunks' and both layers' `maxPoint` 6 convert to cm6's 5.
/// Expected: `gprime.out` "rule 11 agree mapped".
#[test]
fn rule_a_max_point_of_a_map_built_chunk_converts_when_its_scope_agrees_in_cm6s_unit() {
    let input = r#"{"values":[{"name":"v0","point":true}],
      "steps":[{"op":"set.of","ranges":[[0,4,0],[1,5,0]],"sort":true,"as":"set"},
        {"op":"changes.of","spec":[{"from":2,"to":2,"insert":"é"}],"length":10,"as":"cs"},
        {"op":"set.map","set":{"$":"set"},"changes":{"$":"cs"},"as":"mapped"},
        {"op":"set.dump","set":{"$":"mapped"},"as":"mappedDump"}],
      "out":{"dump":{"$":"mappedDump"}}}"#;
    let r = run_rangeset(input, gprime("rule 11 agree mapped"));
    assert_eq!(r.result, "equal", "{}: {:?}", r.note, entries_valued(&r));
}

/// The output `docs/parity/ferrum-state/written/g2prime.ts` printed for `label` (its line `<label> => <json>` in
/// `g2prime.out`): what cm6 gave for the program of a literal test of rule 11's mapped arms.
fn g2prime(label: &str) -> &'static str {
    let prefix = format!("{label} => ");
    include_str!("../../../../docs/parity/ferrum-state/written/g2prime.out")
        .lines()
        .find_map(|l| l.strip_prefix(prefix.as_str()))
        .unwrap_or_else(|| panic!("g2prime.out has no line {label:?}"))
}

/// `rangeset:S57.F5063`'s mapped set read four layers down through `set.nextLayer` (`as` `l1` to `l4`).
const S57_NEXT_LAYERS: &str = r#"{"op":"set.nextLayer","set":{"$":"mapped"},"as":"l1"},
    {"op":"set.nextLayer","set":{"$":"l1"},"as":"l2"},{"op":"set.nextLayer","set":{"$":"l2"},"as":"l3"},
    {"op":"set.nextLayer","set":{"$":"l3"},"as":"l4"}"#;

/// Rule 11 (Q186): a layer that `set.nextLayer` reads from a map-built set is still map-built, so its chunks keep the
/// union scope (`conformance-state.jsonl:471`, the arm `mapped` of `set_next_layer`). `rangeset:S57.F5063`'s mapped
/// set, four layers down, is its layer 4 and the layers below it; its dump is the mapped set's from layer 4 on
/// (`rule_a_max_point_of_a_map_built_chunk_is_measured_with_the_layers_below_it`): layer 4's chunk and layer
/// `maxPoint`s, 6 bytes, have no counterpart, reason `char`, as in the mapped set's dump, and layer 5's, with no 6-byte
/// point below it, compare: two `char`s, in the dump's order. Under chunk first (the flag dropped by `set.nextLayer`),
/// layer 4's chunk converts through `v1`'s point to a false 4: a mismatch. Expected: `g2prime.out` "rule 11 S57
/// nextLayer 4 dump", which is the mapped set's recorded dump from layer 4 on.
#[test]
fn rule_a_layer_read_through_next_layer_of_a_map_built_set_keeps_the_union_scope() {
    let input = format!(
        r#"{{"values":{S57_VALUES},"steps":[{S57_STEPS},{S57_NEXT_LAYERS},
        {{"op":"set.dump","set":{{"$":"l4"}},"as":"l4Dump"}}],"out":{{"dump":{{"$":"l4Dump"}}}}}}"#
    );
    let r = run_rangeset(&input, g2prime("rule 11 S57 nextLayer 4 dump"));
    assert_eq!(r.result, "part", "{}: {:?}", r.note, entries_valued(&r));
    let char6 = || ("char".to_string(), "set.dump".to_string(), "6".to_string());
    assert_eq!(entries_valued(&r), vec![char6(), char6()]);
}

/// Rule 11 (Q186): a chunk that `set.chunk` reads from a layer of a map-built set is measured with the union scope
/// (`conformance-state.jsonl:471`, the `mapped` flag `set_chunk` copies into the chunk). The first chunks of layers 3
/// and 4 of `rangeset:S57.F5063`'s mapped set, reached through `set.nextLayer`: cm6's `maxPoint` 6 for each, and Ferrum's
/// 6 bytes have no counterpart, reason `char`, the scope holding 6-byte points that differ in cm6's unit; with both
/// outputs left out the case compares nothing (`none`). Under chunk first (the flag not copied), layer 4's chunk
/// converts through `v1`'s point to a false 4: a mismatch. Expected: `g2prime.out` "rule 11 S57 chunk maxPoint layers
/// 3 4".
#[test]
fn rule_a_chunk_read_through_set_chunk_of_a_map_built_set_keeps_the_union_scope() {
    let input = format!(
        r#"{{"values":{S57_VALUES},"steps":[{S57_STEPS},{S57_NEXT_LAYERS},
        {{"op":"set.chunk","set":{{"$":"l3"}},"index":0,"as":"c3"}},
        {{"op":"set.chunk","set":{{"$":"l4"}},"index":0,"as":"c4"}},
        {{"op":"chunk.maxPoint","chunk":{{"$":"c3"}},"as":"m3"}},{{"op":"chunk.maxPoint","chunk":{{"$":"c4"}},"as":"m4"}}],
        "out":{{"layer3":{{"$":"m3"}},"layer4":{{"$":"m4"}}}}}}"#
    );
    let r = run_rangeset(&input, g2prime("rule 11 S57 chunk maxPoint layers 3 4"));
    assert_eq!(r.result, "none", "{}: {:?}", r.note, entries_valued(&r));
    let char6 = || ("char".to_string(), "chunk.maxPoint".to_string(), "6".to_string());
    assert_eq!(entries_valued(&r), vec![char6(), char6()]);
}

// ---- improved fixtures --------------------------------------------------------------------------------------------
//
// `tools/impl_check.py`, "Improved fixtures": the output an adopted row of `raw/improvements.jsonl` gives a fixture
// (its file `improved/<row id>.jsonl`) replaces the recorded one, and every other rule applies to the fixture as before.

const IMP: &str = "t.imp.001";

/// A line of a file of `improved/`, as `tools/oracle_patch.py improve` writes it: fixture `t:<id>` with this output.
fn improved_line(id: &str, output: &str) -> String {
    format!(r#"{{"chunk":"t","id":"{id}","item_id":"t.cm6.001","behaviors":["t.B1"],"output":{output}}}"#)
}

/// The improved fixtures of these rows of `raw/improvements.jsonl` (id, status) and these files of `improved/` (name,
/// lines); the name of each file the loader reads is pushed on `read`.
fn improved_of(rows: &[(&str, &str)], files: &[(&str, Vec<String>)], read: &mut Vec<String>) -> Improved {
    let rows: Vec<Value> = rows
        .iter()
        .map(|(id, status)| parse(&format!(r#"{{"id":"{id}","status":"{status}"}}"#)).expect("a row is JSON"))
        .collect();
    let names: Vec<String> = files.iter().map(|(n, _)| n.to_string()).collect();
    Improved::load(&rows, "improved", &names, |name| {
        read.push(name.to_string());
        let (_, lines) = files.iter().find(|(n, _)| *n == name).expect("a file of the test");
        lines.iter().enumerate().map(|(i, l)| (i + 1, parse(l).expect("a line is JSON"))).collect()
    })
}

/// The improved fixtures of one adopted row `t.imp.001` whose file gives `t:<id>` this output.
fn adopted(id: &str, output: &str) -> Improved {
    improved_of(&[(IMP, "adopted")], &[("t.imp.001.jsonl", vec![improved_line(id, output)])], &mut Vec::new())
}

/// Run one fixture `t:F1` with this input and recorded output, these rows of `raw/decisions.jsonl`, these improved
/// fixtures, and a control run's seed and a trace directory when given.
fn run_improved(
    rows: &[&str],
    improved: &Improved,
    control: Option<&str>,
    trace_dir: Option<&std::path::Path>,
    input: &str,
    output: &str,
) -> Run {
    let lang = language();
    let rows: Vec<Value> = rows.iter().map(|r| parse(r).expect("a row is JSON")).collect();
    let decisions = Decisions::from_rows(&rows);
    let ops = HashMap::new();
    let ctx = Ctx {
        decisions: &decisions,
        improved,
        chunk_ops: &ops,
        control: control.map(str::to_string),
        trace: trace_dir.map(|_| ("t".to_string(), Some("F1".to_string()))),
        trace_dir: trace_dir.map_or_else(|| "unused".into(), std::path::Path::to_path_buf),
    };
    let fixture = parse(&format!(r#"{{"id":"F1","input":{input},"output":{output}}}"#)).expect("the fixture is JSON");
    run_one(&lang, &fixture, &ctx)
}

#[test]
fn rule_an_improved_output_of_an_adopted_row_replaces_the_recorded_one() {
    let input = r#"{"op":"t.call","x":2}"#;
    let mut read = Vec::new();
    let imp =
        improved_of(&[(IMP, "adopted")], &[("t.imp.001.jsonl", vec![improved_line("F1", r#"{"ok":2}"#)])], &mut read);
    assert_eq!(read, vec!["t.imp.001.jsonl".to_string()]);
    // equal against the improved output, which the recorded one is not
    let r = run_improved(&[], &imp, None, None, input, r#"{"ok":1}"#);
    assert_eq!((r.result, r.improved.as_deref()), ("equal", Some(IMP)), "{}", r.note);
    // a mismatch against the improved output, though Ferrum's output equals the recorded one
    let r = run_improved(&[], &adopted("F1", r#"{"ok":3}"#), None, None, input, r#"{"ok":2}"#);
    assert_eq!((r.result, r.improved.as_deref()), ("mismatch", Some(IMP)));
    assert_eq!(r.note, r#"ours {"ok":2} recorded {"ok":3}"#);
    // a fixture the file does not name keeps its recorded output, and carries no row
    let r = run_improved(&[], &adopted("F2", r#"{"ok":3}"#), None, None, input, r#"{"ok":2}"#);
    assert_eq!((r.result, r.improved), ("equal", None));
    // nor does one compared with no improved fixture at all
    let r = run_improved(&[], &Improved::default(), None, None, input, r#"{"ok":2}"#);
    assert_eq!((r.result, r.improved), ("equal", None));
}

#[test]
fn rule_the_rules_of_a_fixture_apply_to_its_improved_output() {
    let input = r#"{"op":"t.call","x":2}"#;
    let imp = adopted("F1", r#"{"ok":2}"#);
    // the control run alters the improved output: its one leaf, altered, no longer passes
    let r = run_improved(&[], &imp, Some("1"), None, input, r#"{"ok":1}"#);
    assert_eq!(r.result, "equal", "{}", r.note);
    assert_eq!(r.control, Some(Control::Seeded("/ok".to_string(), false)));
    let r = run_improved(&[], &imp, Some("all"), None, input, r#"{"ok":1}"#);
    assert_eq!(r.control, Some(Control::All { paths: 1, passing: vec![] }));
    // a row without a condition that lists the fixture: equal to the improved output fails the run
    let row = format!(r#"{{"id":"{ROW}","decision":"no condition","fixtures":["t:F1"]}}"#);
    let r = run_improved(&[&row], &imp, None, None, input, r#"{"ok":1}"#);
    assert_eq!(r.result, "mismatch");
    assert!(r.note.starts_with("listed by"), "{}", r.note);
    // and equal to the recorded output only, it is a difference, `none` with the row's entry
    let r = run_improved(&[&row], &adopted("F1", r#"{"ok":3}"#), None, None, input, r#"{"ok":2}"#);
    assert_eq!(r.result, "none", "{}", r.note);
    assert_eq!(entries(&r), vec![e(ROW, "")]);
    assert_eq!(r.improved.as_deref(), Some(IMP));
    // the trace's last line gives the improved output as `recorded`
    let dir = std::path::Path::new(env!("CARGO_TARGET_TMPDIR")).join("rules-improved-trace");
    let r = run_improved(&[], &imp, None, Some(&dir), input, r#"{"ok":1}"#);
    assert_eq!(r.result, "equal");
    let trace = std::fs::read_to_string(dir.join("t-F1.jsonl")).expect("the trace is written");
    let last = parse(trace.lines().last().expect("the trace has lines")).expect("JSON");
    assert_eq!(super::lang::to_json(&last.field("recorded")), r#"{"ok":2}"#);
    assert_eq!(super::lang::to_json(&last.field("equal")), "true");
}

#[test]
fn rule_an_improved_output_of_a_row_not_adopted_is_ignored() {
    let input = r#"{"op":"t.call","x":2}"#;
    for status in ["scheduled", "candidate", "declined"] {
        let mut read = Vec::new();
        let imp =
            improved_of(&[(IMP, status)], &[("t.imp.001.jsonl", vec![improved_line("F1", r#"{"ok":3}"#)])], &mut read);
        // its file is not read
        assert!(read.is_empty(), "{status}: {read:?}");
        assert!(imp.fixtures.is_empty(), "{status}");
        let r = run_improved(&[], &imp, None, None, input, r#"{"ok":2}"#);
        assert_eq!((r.result, r.improved), ("equal", None), "{status}");
    }
    // nor a line that would fail the run, were the row adopted: a fixture two files name
    let mut read = Vec::new();
    let line = || vec![improved_line("F1", r#"{"ok":3}"#)];
    let imp = improved_of(
        &[(IMP, "adopted"), ("t.imp.002", "candidate")],
        &[("t.imp.001.jsonl", line()), ("t.imp.002.jsonl", line())],
        &mut read,
    );
    assert_eq!(read, vec!["t.imp.001.jsonl".to_string()]);
    assert_eq!(imp.fixtures.get("t:F1").map(|i| i.row.as_str()), Some(IMP));
}

/// Every fixture's run is told which rows the improvements file marks `adopted`, whether or not the row has a file of
/// `improved/`: a model of cm6's arithmetic that a row's reference patches follows it there (`state.imp.016` and the
/// partial cursor, `plan.md` "Improvement delta", step 3 item 2), and a row marked otherwise leaves it plain.
#[test]
fn rule_a_run_knows_the_rows_its_improvements_file_adopts() {
    let imp = improved_of(
        &[(IMP, "adopted"), ("t.imp.002", "scheduled"), ("t.imp.003", "adopted")],
        &[("t.imp.002.jsonl", vec![improved_line("F1", "1")])],
        &mut Vec::new(),
    );
    assert_eq!(imp.adopted, HashSet::from([IMP.to_string(), "t.imp.003".to_string()]));
    for (row, adopted) in [(IMP, true), ("t.imp.002", false), ("t.imp.003", true), ("t.imp.009", false)] {
        let input = format!(r#"{{"op":"t.adopted","row":"{row}"}}"#);
        let r = run_improved(&[], &imp, None, None, &input, &format!(r#"{{"ok":{adopted}}}"#));
        assert_eq!(r.result, "equal", "{row}: {}", r.note);
    }
    // no improvements file read: no row is adopted
    let r = run_improved(
        &[],
        &Improved::default(),
        None,
        None,
        r#"{"op":"t.adopted","row":"t.imp.001"}"#,
        r#"{"ok":false}"#,
    );
    assert_eq!(r.result, "equal", "{}", r.note);
}

#[test]
fn rule_a_line_naming_a_fixture_its_chunk_file_lacks_fails_the_run() {
    let imp = improved_of(
        &[(IMP, "adopted")],
        &[("t.imp.001.jsonl", vec![improved_line("F1", "1"), improved_line("F9", "1")])],
        &mut Vec::new(),
    );
    let ids: HashSet<String> = HashSet::from(["F1".to_string(), "F2".to_string()]);
    let p = catch(|| imp.check_chunk("t", "fixtures/t.jsonl", &ids)).expect_err("F9 is not in the chunk's file");
    assert_eq!(
        p.message,
        "improved/t.imp.001.jsonl:2: names the fixture t:F9, which fixtures/t.jsonl lacks (1 such line(s))"
    );
    // every fixture named is in the file: no failure, and a chunk the lines do not name is not concerned
    let ids: HashSet<String> = HashSet::from(["F1".to_string(), "F9".to_string()]);
    assert!(catch(|| imp.check_chunk("t", "fixtures/t.jsonl", &ids)).is_ok());
    assert!(catch(|| imp.check_chunk("u", "fixtures/u.jsonl", &HashSet::new())).is_ok());
    assert_eq!(imp.chunks(), HashSet::from(["t".to_string()]));
}

#[test]
fn rule_two_adopted_rows_naming_one_fixture_fail_the_run() {
    let line = || vec![improved_line("F2", "1"), improved_line("F1", "1")];
    let p = catch(|| {
        improved_of(
            &[(IMP, "adopted"), ("t.imp.002", "adopted")],
            &[("t.imp.001.jsonl", line()), ("t.imp.002.jsonl", vec![improved_line("F1", "2")])],
            &mut Vec::new(),
        )
    })
    .err()
    .expect("t:F1 is named by two adopted rows");
    assert_eq!(
        p.message,
        "improved/t.imp.002.jsonl:1: names the fixture t:F1, which improved/t.imp.001.jsonl:2 names too (adopted row t.imp.001)"
    );
}

#[test]
fn rule_a_file_of_improved_naming_no_row_fails_the_run() {
    let rows = [(IMP, "adopted")];
    for name in ["t.imp.009.jsonl", "t.imp.001.txt", "t.imp.001"] {
        let p = catch(|| improved_of(&rows, &[(name, vec![improved_line("F1", "1")])], &mut Vec::new()))
            .err()
            .expect("the file names no row");
        assert_eq!(
            p.message,
            format!("improved/{name}: names no row of raw/improvements.jsonl (a file of improved/ is <row id>.jsonl)")
        );
    }
    // the file of a row that is not adopted names a row: no failure
    let imp =
        improved_of(&[(IMP, "adopted"), ("t.imp.002", "declined")], &[("t.imp.002.jsonl", vec![])], &mut Vec::new());
    assert!(imp.fixtures.is_empty());
}
