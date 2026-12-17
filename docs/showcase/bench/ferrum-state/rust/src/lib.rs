//! What the showcase's runners on Ferrum's side share (`docs/showcase/bench/ferrum-state/method.md`): the corpus's
//! documents and blocks read by id, the line typed into, the keystrokes of a block, the two transactions a keystroke
//! is, and the statistics. Each function mirrors the one of the same name in `../cm6/common.mjs`.

use ferrum_state::{EditorState, EditorStateConfig, SelectionSpec, TextSpec, TransactionSpec, find_cluster_break};
use serde_json::{Value, json};
use std::path::{Path, PathBuf};
use std::time::Instant;

/// The tree's root: `--root <dir>` (the runners pass `$SHOWCASE_TREE`).
pub fn root(args: &[String]) -> PathBuf {
    let i = args.iter().position(|a| a == "--root").expect("--root <dir>");
    PathBuf::from(&args[i + 1])
}

/// An argument's value: `--<name> <value>`.
pub fn arg<'a>(args: &'a [String], name: &str) -> &'a str {
    let i = args.iter().position(|a| a == name).unwrap_or_else(|| panic!("{name} <value>"));
    &args[i + 1]
}

/// The entry of `docs/showcase/corpus/documents.json` of this id.
pub fn entry(root: &Path, id: &str) -> Value {
    let path = root.join("docs/showcase/corpus/documents.json");
    let all: Value = serde_json::from_str(&std::fs::read_to_string(&path).expect("documents.json")).unwrap();
    all["documents"].as_array().unwrap().iter().find(|e| e["id"] == id).unwrap_or_else(|| panic!("no entry {id}")).clone()
}

/// The text of an entry: its `file`, read as UTF-8.
pub fn text(root: &Path, entry: &Value) -> String {
    std::fs::read_to_string(root.join(entry["file"].as_str().unwrap())).expect("the entry's file")
}

/// The block typed into a document: the block entry of the document's `script`.
pub fn block_of(root: &Path, doc: &Value) -> Value {
    let path = root.join("docs/showcase/corpus/documents.json");
    let all: Value = serde_json::from_str(&std::fs::read_to_string(&path).unwrap()).unwrap();
    all["documents"]
        .as_array()
        .unwrap()
        .iter()
        .find(|e| e["kind"] == "block" && e["script"] == doc["script"])
        .expect("a block of the document's script")
        .clone()
}

/// Where the block is typed: the end of the line that holds the document's middle code point, the code point at
/// index `floor(code points / 2)` of the document's text (a line break is one code point on both sides).
pub struct Middle {
    pub code_points: usize,
    pub middle_index: usize,
    pub middle_offset: usize,
    pub line_number: usize,
    pub line_from: usize,
    pub line_to: usize,
    pub line_code_points: usize,
}

pub fn middle(text: &str) -> Middle {
    let code_points = text.chars().count();
    let middle_index = code_points / 2;
    let middle_offset = text.char_indices().nth(middle_index).map(|(i, _)| i).unwrap_or(text.len());
    let state = EditorState::create(EditorStateConfig { doc: text.into(), ..Default::default() });
    let line = state.doc().line_at(middle_offset);
    Middle {
        code_points,
        middle_index,
        middle_offset,
        line_number: line.number(),
        line_from: line.from(),
        line_to: line.to(),
        line_code_points: line.text().chars().count(),
    }
}

/// The keystrokes of a block: its grapheme clusters, as `find_cluster_break` (forward, extending characters
/// included: cm6's defaults) cuts it from the start.
pub fn clusters(block: &str) -> Vec<String> {
    let mut out = Vec::new();
    let mut pos = 0;
    while pos < block.len() {
        let next = find_cluster_break(block, pos, true, true);
        out.push(block[pos..next].to_string());
        pos = next;
    }
    out
}

/// The opened state the block is typed into: the document, a cursor at `at`.
pub fn opened(text: &str, at: usize) -> EditorState {
    EditorState::create(EditorStateConfig {
        doc: text.into(),
        selection: SelectionSpec::Single { anchor: at, head: None },
        ..Default::default()
    })
}

/// One keystroke: the transaction `@codemirror/view` builds for typed text with one cursor
/// (`mirrors/cm6/view/src/domchange.ts:244`, `applyDefaultInsert`: `startState.replaceSelection(view.state.toText(...))`,
/// updated at `:296` with `{userEvent: "input.type", scrollIntoView: true}`), or, for a line break,
/// `insertNewline`'s (`mirrors/cm6/commands/src/commands.ts:810`: `state.replaceSelection(state.lineBreak)` with
/// `{scrollIntoView: true, userEvent: "input"}`), applied and its new state taken. The spec, the transaction, the new
/// state and the release of what the keystroke leaves (the transaction and the state it replaces) are all inside the
/// call; the caller times it.
#[inline(never)]
pub fn keystroke(state: &mut EditorState, key: &str) {
    let tr = if key == "\n" {
        let spec = state.replace_selection(state.line_break().to_string());
        state.update(&[
            spec,
            TransactionSpec { scroll_into_view: true, user_event: "input".into(), ..Default::default() },
        ])
    } else {
        let spec = state.replace_selection(state.to_text(key));
        state.update(&[
            spec,
            TransactionSpec { user_event: "input.type".into(), scroll_into_view: true, ..Default::default() },
        ])
    };
    let next = tr.state().clone();
    drop(tr);
    *state = next;
}

/// `EditorState.create` of a document's text: the text is the caller's, moved in as cm6 is given its string.
#[inline(never)]
pub fn open(doc: String) -> EditorState {
    EditorState::create(EditorStateConfig { doc: TextSpec::String(doc), ..Default::default() })
}

/// The p-th percentile by nearest rank of sorted values: the value at rank ceil(p / 100 * n).
pub fn nearest_rank(sorted: &[u64], p: f64) -> u64 {
    let n = sorted.len();
    let rank = ((p / 100.0) * n as f64).ceil() as usize;
    sorted[rank.max(1) - 1]
}

/// Median, 99th percentile (nearest rank), slowest, mean and count of times in ns.
pub fn stats(times: &[u64]) -> Value {
    let mut s = times.to_vec();
    s.sort_unstable();
    let sum: u64 = s.iter().sum();
    json!({
        "count": s.len(),
        "median_ns": nearest_rank(&s, 50.0),
        "p99_ns": nearest_rank(&s, 99.0),
        "max_ns": s[s.len() - 1],
        "mean_ns": (sum as f64 / s.len() as f64 * 10.0).round() / 10.0,
    })
}

/// What the clock costs: the median of 10,000 empty timed regions, in ns.
pub fn clock_overhead() -> u64 {
    let mut t = Vec::with_capacity(10_000);
    for _ in 0..10_000 {
        let t0 = Instant::now();
        t.push(t0.elapsed().as_nanos() as u64);
    }
    t.sort_unstable();
    nearest_rank(&t, 50.0)
}

/// Writes `value` as JSON to `path`, and `samples` one per line to `samples_path` when given.
pub fn write(path: &str, value: &Value) {
    std::fs::write(path, serde_json::to_string_pretty(value).unwrap() + "\n").expect(path);
}

pub fn write_samples(path: &str, samples: &[u64]) {
    let mut s = String::with_capacity(samples.len() * 8);
    for v in samples {
        s.push_str(&v.to_string());
        s.push('\n');
    }
    std::fs::write(path, s).expect(path);
}

/// Least keystrokes timed after the first typing, and least openings after the first (method.md, "Statistics").
pub const STEADY_AT_LEAST: usize = 1000;
