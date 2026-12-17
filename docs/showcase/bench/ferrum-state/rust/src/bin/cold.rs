//! The started process of the cold-start scenario on Ferrum's side (`docs/showcase/bench/ferrum-state/method.md`,
//! "Cold start"), started by `coldstart` again and again:
//!
//!     cold --file <document> --keys <keys file> --at <UTF-8 byte offset>
//!
//! From the first line of `main` it reads the document from its file, opens a state on it with a cursor at `--at`
//! (`opened`), types the keys of `--keys` (the block's grapheme clusters, separated by NUL), one keystroke each
//! (`keystroke`), and prints one line, `{"inside_ns": .., "opened_ns": ..}`, flushed: the time inside the process to
//! that line and to the opened state. Then, after the line, it checks the typed document and prints
//! `{"typed_doc_ok": ..}`. The engine's code is part of the binary, mapped by the system before `main` runs.

use showcase_ferrum_state::{arg, keystroke, opened};
use std::io::Write;
use std::time::Instant;

fn main() {
    let t0 = Instant::now();
    let args: Vec<String> = std::env::args().collect();
    let text = std::fs::read_to_string(arg(&args, "--file")).expect("--file");
    let at: usize = arg(&args, "--at").parse().expect("--at");
    let mut state = opened(&text, at);
    let opened_ns = t0.elapsed().as_nanos();
    let keys = std::fs::read_to_string(arg(&args, "--keys")).expect("--keys");
    for key in keys.split('\0') {
        keystroke(&mut state, key);
    }
    let inside_ns = t0.elapsed().as_nanos();
    let mut out = std::io::stdout().lock();
    writeln!(out, "{{\"inside_ns\": {inside_ns}, \"opened_ns\": {opened_ns}}}").unwrap();
    out.flush().unwrap();
    let block: String = keys.split('\0').collect();
    let expected = format!("{}{}{}", &text[..at], block, &text[at..]);
    let ok = state.doc().slice_string(0, state.doc().len(), "\n") == expected
        && state.selection().main().head() == at + block.len();
    writeln!(out, "{{\"typed_doc_ok\": {ok}}}").unwrap();
    out.flush().unwrap();
}
