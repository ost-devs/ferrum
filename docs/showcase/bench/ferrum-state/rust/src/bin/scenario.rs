//! Opening, typing, many cursors, pasting, and saving and restoring on Ferrum's side, one document per process
//! (`docs/showcase/bench/ferrum-state/method.md`).
//!
//!     scenario opening|typing|many-cursors --root <tree> --doc <id> --out <file.json> --samples <file.txt>
//!     scenario pasting --root <tree> --doc <id> --paste block|typical --out <file.json> --samples <file.txt>
//!     scenario saving --root <tree> --doc <id> --out <file.json> --samples <file.txt>
//!
//! Built with the release profile's defaults and the system allocator, as an application builds it.

use ferrum_state::EditorStateConfig;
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
        "many-cursors" => many_cursors(id, &doc, &text, clock, arg(&args, "--samples")),
        "pasting" => pasting(&root, id, &doc, &text, arg(&args, "--paste"), clock, arg(&args, "--samples")),
        "saving" => saving(id, &doc, &text, clock, arg(&args, "--samples")),
        _ => panic!("opening|typing|many-cursors|pasting|saving"),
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

/// Every occurrence of the document's word selected (the first the main one), then the word typed over them, one
/// grapheme cluster per keystroke, each timed alone, so that the first keystroke replaces every occurrence and the
/// document ends as it began; typed again from the selected state until at least STEADY_AT_LEAST keystrokes after the
/// first typing. A keystroke is step 3's (`keystroke`): with several ranges, `applyDefaultInsert` builds the same
/// `replaceSelection` (`mirrors/cm6/view/src/domchange.ts:239`, `:244`).
fn many_cursors(id: &str, doc: &serde_json::Value, text: &str, clock: u64, samples: &str) -> serde_json::Value {
    let word = doc["word"]["text"].as_str().unwrap();
    let ranges = word_ranges(text, doc);
    let start = selected(text, &ranges);
    let cursors = start.selection().ranges().len();
    let keys = clusters(word);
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
        let sel = state.selection();
        typed_ok &= state.doc().slice_string(0, state.doc().len(), "\n") == text
            && sel.ranges().len() == ranges.len()
            && sel.main_index() == 0
            && sel.ranges().iter().zip(&ranges).all(|(r, &(_, to))| r.from() == to && r.to() == to);
        typings += 1;
    }
    let mut all = first.clone();
    all.extend_from_slice(&steady);
    write_samples(samples, &all);
    json!({
        "side": "ferrum",
        "scenario": "many-cursors",
        "document": id,
        "unit": "UTF-8 byte",
        "doc_length": text.len(),
        "word": word,
        "word_count": doc["word"]["count"],
        "cursors": cursors,
        "keys": keys,
        "keystrokes_per_typing": keys.len(),
        "typings": typings,
        "first": stats(&first),
        "first_ns": first,
        "steady": stats(&steady),
        "typed_doc_ok": typed_ok,
        "clock_overhead_ns": clock,
    })
}

/// The block of the document's script (`--paste block`), or the typical document of that script whole (`--paste
/// typical`), pasted where step 3 types (the end of the middle line, one cursor), in one transaction (`paste`), timed
/// alone; pasted again from the opened state until at least STEADY_AT_LEAST pastes after the first.
fn pasting(
    root: &std::path::Path,
    id: &str,
    doc: &serde_json::Value,
    text: &str,
    which: &str,
    clock: u64,
    samples: &str,
) -> serde_json::Value {
    let paste_entry = match which {
        "block" => block_of(root, doc),
        "typical" => entry(root, &format!("typical-{}", doc["script"].as_str().unwrap().to_lowercase())),
        _ => panic!("--paste block|typical"),
    };
    let input = self::text(root, &paste_entry);
    let m = middle(text);
    let start = opened(text, m.line_to);
    let cursors = start.selection().ranges().len();
    let branch = paste_branch(&start, &input);
    let expected = format!("{}{}{}", &text[..m.line_to], input, &text[m.line_to..]);
    let mut first = Vec::with_capacity(1);
    let mut steady = Vec::with_capacity(STEADY_AT_LEAST);
    let mut typed_ok = true;
    for i in 0..=STEADY_AT_LEAST {
        let mut state = start.clone();
        let t0 = Instant::now();
        paste(&mut state, &input);
        let dt = t0.elapsed().as_nanos() as u64;
        if i == 0 { first.push(dt) } else { steady.push(dt) }
        let main = state.selection().main();
        typed_ok &= state.doc().slice_string(0, state.doc().len(), "\n") == expected
            && state.selection().ranges().len() == 1
            && main.is_empty()
            && main.head() == m.line_to + input.len()
            && main.assoc() == -1;
    }
    let mut all = first.clone();
    all.extend_from_slice(&steady);
    write_samples(samples, &all);
    json!({
        "side": "ferrum",
        "scenario": "pasting",
        "document": id,
        "pasted": paste_entry["id"],
        "unit": "UTF-8 byte",
        "doc_length": text.len(),
        "pasted_length": input.len(),
        "pasted_lines": start.to_text(&input).lines(),
        "at": m.line_to,
        "cursors": cursors,
        "transaction": branch,
        "pastes": STEADY_AT_LEAST + 1,
        "first": stats(&first),
        "first_ns": first,
        "steady": stats(&steady),
        "typed_doc_ok": typed_ok,
        "clock_overhead_ns": clock,
    })
}

/// The many-cursors scenario's selected state (every occurrence of the word selected) saved to JSON text (`save`)
/// and restored from it (`restore`), each way timed alone: the process's first apart, then STEADY_AT_LEAST more of
/// each. The restoring configuration is built before its clock starts; the text and the restored state are dropped
/// after their clocks stop.
fn saving(id: &str, doc: &serde_json::Value, text: &str, clock: u64, samples: &str) -> serde_json::Value {
    let ranges = word_ranges(text, doc);
    let saved = selected(text, &ranges);
    let cursors = saved.selection().ranges().len();
    let saved_doc = saved.doc().slice_string(0, saved.doc().len(), "\n");
    let mut save_t = Vec::with_capacity(STEADY_AT_LEAST + 1);
    let mut restore_t = Vec::with_capacity(STEADY_AT_LEAST + 1);
    let mut restored_ok = true;
    let mut json_bytes = 0;
    for _ in 0..=STEADY_AT_LEAST {
        let t0 = Instant::now();
        let json = save(&saved);
        save_t.push(t0.elapsed().as_nanos() as u64);
        json_bytes = json.len();
        let config = EditorStateConfig { extensions: multiple(), ..Default::default() };
        let t0 = Instant::now();
        let restored = restore(&json, config);
        restore_t.push(t0.elapsed().as_nanos() as u64);
        restored_ok &= restored.doc().slice_string(0, restored.doc().len(), "\n") == saved_doc
            && restored.selection() == saved.selection();
        drop(restored);
        drop(json);
    }
    let mut all = save_t.clone();
    all.extend_from_slice(&restore_t);
    write_samples(samples, &all);
    json!({
        "side": "ferrum",
        "scenario": "saving",
        "document": id,
        "unit": "UTF-8 byte",
        "doc_length": text.len(),
        "word_count": doc["word"]["count"],
        "cursors": cursors,
        "json_utf8_bytes": json_bytes,
        "saving": {"first_ns": save_t[0], "steady": stats(&save_t[1..])},
        "restoring": {"first_ns": restore_t[0], "steady": stats(&restore_t[1..])},
        "restored_ok": restored_ok,
        "samples": "saving's times, then restoring's, one per line",
        "clock_overhead_ns": clock,
    })
}
