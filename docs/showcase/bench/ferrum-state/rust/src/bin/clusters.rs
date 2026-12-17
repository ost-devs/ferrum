//! Clusters on real notes, Ferrum's side (`docs/showcase/bench/ferrum-state/method.md`, "Clusters on real notes").
//!
//!     clusters --notes <notes.jsonl> --out <file.json>
//!
//! For every line of every note that `cm6/clusters_notes.py` wrote, where `ferrum_state`'s public
//! `find_cluster_break` (with `include_extending` true, cm6's default, which `../cm6/clusters.mjs` passes) stops:
//! walking forward from the line's start to its end, and backward from its end to its start, each step one call. Its
//! positions are UTF-8 bytes; the output gives them in code points from the line's start, the unit both sides share.
//! It records, per line, the code point boundaries inside the line where a walk did not stop (`joins`), in the format
//! of cm6's side, which `cm6/clusters_compare.py` reads beside it.

use ferrum_state::find_cluster_break;
use serde_json::{Value, json};
use showcase_ferrum_state::*;

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let raw = std::fs::read_to_string(arg(&args, "--notes")).unwrap();
    let (mut notes, mut lines, mut positions, mut calls_forward, mut calls_backward) = (0u64, 0u64, 0u64, 0u64, 0u64);
    let mut joins: Vec<Value> = Vec::new();
    let (mut joins_forward, mut joins_backward) = (0usize, 0usize);
    for l in raw.lines().filter(|l| !l.is_empty()) {
        let note: Value = serde_json::from_str(l).unwrap();
        notes += 1;
        let i = note["i"].as_u64().unwrap();
        for (li, line) in note["lines"].as_array().unwrap().iter().enumerate() {
            let line = line.as_str().unwrap();
            lines += 1;
            if line.is_empty() {
                continue;
            }
            // code point index of each byte position that starts a code point (or ends the line)
            let mut at = vec![usize::MAX; line.len() + 1];
            let mut cps = 0;
            for (b, _) in line.char_indices() {
                at[b] = cps;
                cps += 1;
            }
            at[line.len()] = cps;
            positions += (cps - 1) as u64;
            let (mut fwd, mut bwd) = (vec![false; cps + 1], vec![false; cps + 1]);
            let mut pos = 0;
            while pos < line.len() {
                let next = find_cluster_break(line, pos, true, true);
                calls_forward += 1;
                assert!(next > pos, "note {i} line {li}: no progress forward at {pos}");
                fwd[at[next]] = true;
                pos = next;
            }
            let mut pos = line.len();
            while pos > 0 {
                let next = find_cluster_break(line, pos, false, true);
                calls_backward += 1;
                assert!(next < pos, "note {i} line {li}: no progress backward at {pos}");
                bwd[at[next]] = true;
                pos = next;
            }
            let jf: Vec<usize> = (1..cps).filter(|&c| !fwd[c]).collect();
            let jb: Vec<usize> = (1..cps).filter(|&c| !bwd[c]).collect();
            if !jf.is_empty() || !jb.is_empty() {
                joins_forward += jf.len();
                joins_backward += jb.len();
                joins.push(json!([i, li, jf, jb]));
            }
        }
    }
    write(
        arg(&args, "--out"),
        &json!({
            "side": "ferrum",
            "function": "find_cluster_break of ferrum-state, include_extending true",
            "notes_bytes": raw.len(),
            "notes": notes,
            "lines": lines,
            "positions_read": positions,
            "position_unit": "code point boundary inside a line",
            "calls_forward": calls_forward,
            "calls_backward": calls_backward,
            "lines_with_joins": joins.len(),
            "joins_forward": joins_forward,
            "joins_backward": joins_backward,
            "joins_format": "[note i, line index, forward joins, backward joins], in code points from the line's start",
            "joins": joins,
        }),
    );
}
