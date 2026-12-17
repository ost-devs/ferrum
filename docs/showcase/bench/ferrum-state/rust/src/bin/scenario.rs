//! Opening and typing on Ferrum's side, one document per process (`docs/showcase/bench/ferrum-state/method.md`).
//!
//!     scenario opening|typing --root <tree> --doc <id> --out <file.json> --samples <file.txt>
//!
//! Built with the release profile's defaults and the system allocator, as an application builds it.

use serde_json::json;
use showcase_ferrum_state::*;
use std::time::Instant;

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let scenario = args[1].as_str();
    let root = root(&args);
    let id = arg(&args, "--doc");
    let doc = entry(&root, id);
    let text = text(&root, &doc);
    let clock = clock_overhead();
    let out = match scenario {
        "opening" => opening(id, &text, clock, arg(&args, "--samples")),
        "typing" => typing(&root, id, &doc, &text, clock, arg(&args, "--samples")),
        _ => panic!("opening|typing"),
    };
    write(arg(&args, "--out"), &out);
}

/// `EditorState.create` from the document's text in memory, timed alone: the process's first apart, then at least
/// STEADY_AT_LEAST more. Each is given its own copy of the text, made before its clock starts; the state it returns
/// is dropped after its clock stops.
fn opening(id: &str, text: &str, clock: u64, samples: &str) -> serde_json::Value {
    let mut times = Vec::with_capacity(STEADY_AT_LEAST + 1);
    let mut lines = 0;
    let mut length = 0;
    for _ in 0..=STEADY_AT_LEAST {
        let input = text.to_string();
        let t0 = Instant::now();
        let state = open(input);
        let dt = t0.elapsed().as_nanos() as u64;
        times.push(dt);
        lines = state.doc().lines();
        length = state.doc().len();
        drop(state);
    }
    write_samples(samples, &times);
    json!({
        "side": "ferrum",
        "scenario": "opening",
        "document": id,
        "unit": "UTF-8 byte",
        "doc_length": length,
        "doc_lines": lines,
        "first_ns": times[0],
        "steady": stats(&times[1..]),
        "clock_overhead_ns": clock,
    })
}

/// The block of the document's script typed at the end of the middle line, one keystroke at a time, each timed
/// alone; typed again from the opened state until at least STEADY_AT_LEAST keystrokes after the first typing.
fn typing(
    root: &std::path::Path,
    id: &str,
    doc: &serde_json::Value,
    text: &str,
    clock: u64,
    samples: &str,
) -> serde_json::Value {
    let block_entry = block_of(root, doc);
    let block = self::text(root, &block_entry);
    let keys = clusters(&block);
    let m = middle(text);
    let start = opened(text, m.line_to);
    let line_length = start.doc().line_at(m.line_to).len();
    let expected = format!("{}{}{}", &text[..m.line_to], block, &text[m.line_to..]);
    let mut first = Vec::with_capacity(keys.len());
    let mut steady = Vec::with_capacity(STEADY_AT_LEAST + keys.len());
    let mut typings = 0;
    let mut typed_ok = true;
    while steady.len() < STEADY_AT_LEAST {
        let mut state = start.clone();
        let into = if typings == 0 { &mut first } else { &mut steady };
        for k in &keys {
            let t0 = Instant::now();
            keystroke(&mut state, k);
            into.push(t0.elapsed().as_nanos() as u64);
        }
        typed_ok &= state.doc().slice_string(0, state.doc().len(), "\n") == expected
            && state.selection().main().head() == m.line_to + block.len();
        typings += 1;
    }
    let mut all = first.clone();
    all.extend_from_slice(&steady);
    write_samples(samples, &all);
    json!({
        "side": "ferrum",
        "scenario": "typing",
        "document": id,
        "block": block_entry["id"],
        "unit": "UTF-8 byte",
        "doc_length": text.len(),
        "doc_code_points": m.code_points,
        "middle_code_point": m.middle_index,
        "middle_offset": m.middle_offset,
        "line": {
            "number": m.line_number,
            "from": m.line_from,
            "length": line_length,
            "code_points": m.line_code_points,
        },
        "keys": keys,
        "keystrokes_per_typing": keys.len(),
        "line_breaks_per_typing": keys.iter().filter(|k| k.as_str() == "\n").count(),
        "typings": typings,
        "first": stats(&first),
        "first_ns": first,
        "steady": stats(&steady),
        "typed_doc_ok": typed_ok,
        "clock_overhead_ns": clock,
    })
}
