//! What the showcase's runners on Ferrum's side share (`docs/showcase/bench/ferrum-state/method.md`): the corpus's
//! documents and blocks read by id, the line typed into, the keystrokes of a block, the two transactions a keystroke
//! is, the many-cursors ranges, the paste's transaction, saving and restoring, and the statistics. Each function mirrors the one of the same name in `../cm6/common.mjs`.

use ferrum_state::{
    ChangeSpec, EditorSelection, EditorState, EditorStateConfig, Extension, RangeChange, SelectionRange, SelectionSpec,
    TextSpec, TransactionSpec, find_cluster_break,
};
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

/// The ranges of the many-cursors scenario: each occurrence of the document's `word` (`documents.json`, written by
/// `measure.py`), from its start to its end, its code point positions converted to UTF-8 bytes; each range's text is
/// checked to be the word.
pub fn word_ranges(text: &str, doc: &Value) -> Vec<(usize, usize)> {
    let offsets: Vec<usize> = text.char_indices().map(|(i, _)| i).chain(std::iter::once(text.len())).collect();
    let word = doc["word"]["text"].as_str().expect("the document's word");
    let n = word.chars().count();
    doc["word"]["occurrences"]
        .as_array()
        .unwrap()
        .iter()
        .map(|o| {
            let cp = o.as_u64().unwrap() as usize;
            let r = (offsets[cp], offsets[cp + n]);
            assert_eq!(&text[r.0..r.1], word, "occurrence at code point {cp}");
            r
        })
        .collect()
}

/// `EditorState.allowMultipleSelections.of(true)`: without it, a state keeps only the main range of a selection
/// (`mirrors/cm6/state/src/state.ts:251`), so the many-cursors and saving states, and `from_json`'s configuration,
/// carry it.
pub fn multiple() -> Extension {
    EditorState::ALLOW_MULTIPLE_SELECTIONS.of(true)
}

/// The state with every range of `ranges` selected (anchor at its start, head at its end), the first the main one,
/// multiple selections allowed.
pub fn selected(text: &str, ranges: &[(usize, usize)]) -> EditorState {
    let rs: Vec<SelectionRange> =
        ranges.iter().map(|&(a, h)| EditorSelection::range(a, h, None, None, 0)).collect();
    EditorState::create(EditorStateConfig {
        doc: text.into(),
        selection: SelectionSpec::Selection(EditorSelection::create(&rs, 0)),
        extensions: multiple(),
    })
}

/// One paste: the transaction `@codemirror/view` builds for pasted text (`mirrors/cm6/view/src/input.ts:488`,
/// `doPaste`, outside its line-wise branch): when the text's line count equals the number of ranges, `changeByRange`
/// with each range replaced by its line and a cursor at the line's end with `assoc` -1 (`:503` to `:508`), otherwise
/// `replaceSelection` (`:510`); dispatched with `{userEvent: "input.paste", scrollIntoView: true}` (`:512`); applied
/// and its new state taken. The text's conversion, the transaction, the new state and the release of what the paste
/// leaves are all inside the call; the caller times it.
#[inline(never)]
pub fn paste(state: &mut EditorState, input: &str) {
    let text = state.to_text(input);
    let spec: TransactionSpec = if text.lines() == state.selection().ranges().len() {
        let mut i = 1;
        state
            .change_by_range(|range| {
                let line = text.line(i);
                i += 1;
                RangeChange {
                    changes: ChangeSpec::Change {
                        from: range.from(),
                        to: Some(range.to()),
                        insert: Some(TextSpec::String(line.text().to_string())),
                    },
                    ..RangeChange::new(EditorSelection::cursor(range.from() + line.len(), -1, None, None))
                }
            })
            .into()
    } else {
        state.replace_selection(TextSpec::Text(text))
    };
    let tr = state.update(&[
        spec,
        TransactionSpec { user_event: "input.paste".into(), scroll_into_view: true, ..Default::default() },
    ]);
    let next = tr.state().clone();
    drop(tr);
    *state = next;
}

/// Which branch of `doPaste` a paste of `input` into `state` takes: `changeByRange` (by line) or `replaceSelection`.
pub fn paste_branch(state: &EditorState, input: &str) -> &'static str {
    if state.to_text(input).lines() == state.selection().ranges().len() { "changeByRange" } else { "replaceSelection" }
}

/// Saving: the state's `to_json` (no fields) as JSON text.
#[inline(never)]
pub fn save(state: &EditorState) -> String {
    serde_json::to_string(&state.to_json(&[])).unwrap()
}

/// Restoring: JSON text parsed and given to `from_json` with `config` (multiple selections allowed).
#[inline(never)]
pub fn restore(json: &str, config: EditorStateConfig) -> EditorState {
    let v: Value = serde_json::from_str(json).unwrap();
    EditorState::from_json(&v, config, &[]).expect("a state's JSON")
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

/// The lines of G8's largest document: line i is `line <i> of the document`, for i from 0 to `n - 1`
/// (`crates/ferrum-state/benches/g8.rs`, `fn lines`; its 100n is 100 times the base `L`, 1,000,000 lines), joined by
/// line breaks: the text `Text::of` of those lines holds. `../cm6/g8_word.py` builds the same text by the same rule.
pub fn g8_text(n: usize) -> String {
    let lines: Vec<String> = (0..n).map(|i| format!("line {i} of the document")).collect();
    lines.join("\n")
}

/// The lines of G8's largest document (`g8.rs`'s 100n of the base `L`).
pub const G8_LINES: usize = 1_000_000;

/// The occurrences of `word` in one line, each pushed to `out` as `base` plus its offset in the line, found left to
/// right without overlap. With `whole_run` (a document of dominant script Latin), a match is kept only when the code
/// point before it and the one after it, where there is one, are not alphabetic (`char::is_alphabetic`, the Unicode
/// property Alphabetic), so that it is a whole run of letters; otherwise (Han) every match is kept. The search of the
/// parallel-work scenario (method.md, "Parallel work"); `findWord` in `../cm6/common.mjs` does the same in UTF-16.
#[inline]
pub fn find_word(line: &str, word: &str, whole_run: bool, base: usize, out: &mut Vec<usize>) {
    for (i, _) in line.match_indices(word) {
        if whole_run {
            let before = line[..i].chars().next_back().is_some_and(char::is_alphabetic);
            let after = line[i + word.len()..].chars().next().is_some_and(char::is_alphabetic);
            if before || after {
                continue;
            }
        }
        out.push(base + i);
    }
}

/// One search of a document: its lines read through `iter_lines` (cm6's `Text.iterLines`), each searched with
/// `find_word`; the occurrences' positions, in UTF-8 bytes from the document's start (a line break counts 1).
pub fn search(doc: &ferrum_state::Text, word: &str, whole_run: bool) -> Vec<usize> {
    let mut out = Vec::new();
    let mut base = 0;
    let mut it = doc.iter_lines(None);
    while !it.next(0).done() {
        let line = it.value();
        find_word(line, word, whole_run, base, &mut out);
        base += line.len() + 1;
    }
    out
}
