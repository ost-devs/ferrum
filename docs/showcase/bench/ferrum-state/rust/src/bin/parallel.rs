//! Parallel work on Ferrum's side, one document per process (`docs/showcase/bench/ferrum-state/method.md`,
//! "Parallel work").
//!
//!     parallel --root <tree> --doc <id> --pace-ns <ns> --out <file.json> --samples <file.txt>
//!     parallel --root <tree> --doc g8-100n --g8-word <g8-word.json> --pace-ns <ns> --out <file.json> --samples <file.txt>
//!
//! The block of the document's script is typed at the end of the middle line, as the typing scenario types it, one
//! keystroke arriving every `--pace-ns`; meanwhile a thread the scenario starts searches every occurrence of the
//! document's word, reading the lines of a clone of the state it is handed (D6). Each keystroke's latency is the time
//! from its arrival to its new state. Built with the release profile's defaults, as an application builds it.

use ferrum_state::EditorState;
use serde_json::{Value, json};
use showcase_ferrum_state::*;
use std::sync::mpsc;
use std::time::{Duration, Instant};

/// A search's result, sent back by the search thread: the version of the state searched (0 is the opened state),
/// the count of occurrences found, and the search's time on that thread.
struct Pass {
    version: usize,
    count: usize,
    ns: u64,
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let root = root(&args);
    let id = arg(&args, "--doc").to_string();
    let pace = Duration::from_nanos(arg(&args, "--pace-ns").parse().expect("--pace-ns <ns>"));
    // the document, its script and its word: a corpus document's from documents.json, G8's largest from the file
    // `../cm6/g8_word.py` writes (measure.py's `word`, never computed again here)
    let (text, script, word, word_count, word_rule, word_from) = if id == "g8-100n" {
        let w: Value = serde_json::from_str(&std::fs::read_to_string(arg(&args, "--g8-word")).expect("--g8-word"))
            .expect("g8-word.json");
        let text = g8_text(G8_LINES);
        assert_eq!(text.len() as u64, w["utf8_bytes"].as_u64().unwrap(), "G8's text differs from g8_word.py's");
        let word = w["word"].clone();
        (text, "Latin".to_string(), word["text"].as_str().unwrap().to_string(), word["count"].as_u64().unwrap(),
         word["rule"].clone(), "g8_word.py: measure.py word() on the text of g8.rs fn lines")
    } else {
        let doc = entry(&root, &id);
        let text = self::text(&root, &doc);
        let w = doc["word"].clone();
        (text, doc["script"].as_str().unwrap().to_string(), w["text"].as_str().unwrap().to_string(),
         w["count"].as_u64().unwrap(), w["rule"].clone(), "documents.json")
    };
    let whole_run = match script.as_str() {
        "Latin" => true,
        "Han" => false,
        s => panic!("no search rule for script {s}"),
    };
    let block_entry = block_of(&root, &json!({"script": script}));
    let block = self::text(&root, &block_entry);
    let keys = clusters(&block);
    let m = middle(&text);
    let start = opened(&text, m.line_to);
    let doc_lines = start.doc().lines();
    let expected = format!("{}{}{}", &text[..m.line_to], block, &text[m.line_to..]);
    let clock = clock_overhead();

    // the search thread: it waits for a state, searches its lines, sends the count back, and waits again
    let (to_search, from_main) = mpsc::channel::<Option<(usize, EditorState)>>();
    let (to_main, from_search) = mpsc::channel::<Pass>();
    let w = word.clone();
    let searcher = std::thread::spawn(move || {
        while let Ok(Some((version, state))) = from_main.recv() {
            let t0 = Instant::now();
            let found = search(state.doc(), &w, whole_run);
            let ns = t0.elapsed().as_nanos() as u64;
            let count = found.len();
            drop(found);
            drop(state);
            if to_main.send(Pass { version, count, ns }).is_err() {
                break;
            }
        }
    });

    // the main thread: keystrokes at their arrival times; between them it polls for a finished search and hands the
    // search thread the latest state when it changed since the state last handed over
    let mut state = start.clone();
    let mut version = 0;
    let mut sent = 0;
    let mut idle = false;
    let mut handoffs: Vec<u64> = Vec::new();
    let mut passes: Vec<Pass> = Vec::new();
    let mut finals: Vec<EditorState> = Vec::new();
    let mut first = Vec::with_capacity(keys.len());
    let mut steady = Vec::with_capacity(STEADY_AT_LEAST + keys.len());
    let mut typings = 0;
    let handoff = |state: &EditorState, version: usize, handoffs: &mut Vec<u64>| {
        let t0 = Instant::now();
        to_search.send(Some((version, state.clone()))).unwrap();
        handoffs.push(t0.elapsed().as_nanos() as u64);
    };
    let t_start = Instant::now();
    handoff(&state, version, &mut handoffs);
    let mut k: u32 = 0;
    while steady.len() < STEADY_AT_LEAST {
        let into = if typings == 0 { &mut first } else { &mut steady };
        for key in &keys {
            k += 1;
            let arrival = t_start + pace * k;
            while Instant::now() < arrival {
                if let Ok(p) = from_search.try_recv() {
                    passes.push(p);
                    if sent != version {
                        handoff(&state, version, &mut handoffs);
                        sent = version;
                    } else {
                        idle = true;
                    }
                }
            }
            keystroke(&mut state, key);
            into.push(arrival.elapsed().as_nanos() as u64);
            version += 1;
            if idle {
                handoff(&state, version, &mut handoffs);
                sent = version;
                idle = false;
            }
        }
        // the typing's last state is kept for the check after the run; the next typing starts again from the opened
        // state, a new version, which the search thread is handed when it is idle
        finals.push(std::mem::replace(&mut state, start.clone()));
        version += 1;
        if idle {
            handoff(&state, version, &mut handoffs);
            sent = version;
            idle = false;
        }
        typings += 1;
    }
    let wall = t_start.elapsed().as_nanos() as u64;
    if !idle {
        passes.push(from_search.recv().unwrap());
    }
    to_search.send(None).unwrap();
    searcher.join().unwrap();

    let typed_ok = finals.iter().all(|s| {
        s.doc().slice_string(0, s.doc().len(), "\n") == expected && s.selection().main().head() == m.line_to + block.len()
    });
    let found = passes.iter().find(|p| p.version == 0).map(|p| p.count).expect("the opened state's search");
    let mut all = first.clone();
    all.extend_from_slice(&steady);
    write_samples(arg(&args, "--samples"), &all);
    let pass_ns: Vec<u64> = passes.iter().map(|p| p.ns).collect();
    write(
        arg(&args, "--out"),
        &json!({
            "side": "ferrum",
            "scenario": "parallel-work",
            "variant": "thread",
            "document": id,
            "block": block_entry["id"],
            "unit": "UTF-8 byte",
            "doc_length": text.len(),
            "doc_lines": doc_lines,
            "word": word,
            "word_rule": word_rule,
            "word_from": word_from,
            "word_count": word_count,
            "found": found,
            "found_ok": found as u64 == word_count,
            "pace_ns": pace.as_nanos() as u64,
            "keys": keys,
            "keystrokes_per_typing": keys.len(),
            "typings": typings,
            "first": stats(&first),
            "first_ns": first,
            "steady": stats(&steady),
            "typed_doc_ok": typed_ok,
            "searches": {"count": passes.len(), "time": stats(&pass_ns)},
            "handoffs": {"count": handoffs.len(), "time": stats(&handoffs)},
            "wall_ns": wall,
            "samples": "each keystroke's latency, from its arrival to its new state, in ns, one per line: the first typing's, then the others'",
            "clock_overhead_ns": clock,
        }),
    );
}
