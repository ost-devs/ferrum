//! The empty process of Rust's runtime for the cold-start scenario (`docs/showcase/bench/ferrum-state/method.md`,
//! "Cold start"): from the first line of `main` it prints `{"inside_ns": ..}`, flushed, as `cold` prints its line,
//! and does nothing else. It links no code of `ferrum-state`.

use std::io::Write;
use std::time::Instant;

fn main() {
    let t0 = Instant::now();
    let inside_ns = t0.elapsed().as_nanos();
    let mut out = std::io::stdout().lock();
    writeln!(out, "{{\"inside_ns\": {inside_ns}}}").unwrap();
    out.flush().unwrap();
}
