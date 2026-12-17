//! Memory on Ferrum's side, one document per process (`docs/showcase/bench/ferrum-state/method.md`, "Memory").
//!
//!     memory --root <tree> --doc <id> --out <file.json>
//!
//! The bytes live on the heap are counted by a global allocator that wraps the system's and adds each request's
//! size on allocation and subtracts it on release: what the program asked for, not the allocator's own overhead.
//! Each measure is the second of two identical constructions, the first dropped, as on cm6's side (`../cm6/memory.mjs`),
//! so that what the engine keeps after a first use (a lazily built static) is counted apart.
//!
//!     memory --probe --root <tree> --doc <id>
//!
//! prints the probes of method.md: the count of k strings of 1,000 bytes kept, and a state's count with the runner's
//! copy of the text kept and dropped.

use serde_json::json;
use ferrum_state::{EditorState, EditorStateConfig};
use showcase_ferrum_state::*;
use std::alloc::{GlobalAlloc, Layout, System};
use std::sync::atomic::{AtomicIsize, AtomicUsize, Ordering::Relaxed};

struct Counting;

static LIVE: AtomicIsize = AtomicIsize::new(0);
static BLOCKS: AtomicUsize = AtomicUsize::new(0);

unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, l: Layout) -> *mut u8 {
        let p = unsafe { System.alloc(l) };
        if !p.is_null() {
            LIVE.fetch_add(l.size() as isize, Relaxed);
            BLOCKS.fetch_add(1, Relaxed);
        }
        p
    }
    unsafe fn alloc_zeroed(&self, l: Layout) -> *mut u8 {
        let p = unsafe { System.alloc_zeroed(l) };
        if !p.is_null() {
            LIVE.fetch_add(l.size() as isize, Relaxed);
            BLOCKS.fetch_add(1, Relaxed);
        }
        p
    }
    unsafe fn dealloc(&self, p: *mut u8, l: Layout) {
        unsafe { System.dealloc(p, l) };
        LIVE.fetch_sub(l.size() as isize, Relaxed);
        BLOCKS.fetch_sub(1, Relaxed);
    }
    unsafe fn realloc(&self, p: *mut u8, l: Layout, new: usize) -> *mut u8 {
        let q = unsafe { System.realloc(p, l, new) };
        if !q.is_null() {
            LIVE.fetch_add(new as isize - l.size() as isize, Relaxed);
        }
        q
    }
}

#[global_allocator]
static ALLOC: Counting = Counting;

fn live() -> (i64, i64) {
    (LIVE.load(Relaxed) as i64, BLOCKS.load(Relaxed) as i64)
}

/// The process's resident set (`VmRSS` of `/proc/self/status`), in bytes.
fn rss() -> u64 {
    let s = std::fs::read_to_string("/proc/self/status").unwrap();
    let l = s.lines().find(|l| l.starts_with("VmRSS:")).unwrap();
    l.split_whitespace().nth(1).unwrap().parse::<u64>().unwrap() * 1024
}

/// The state that holds the document, its cursor where typing puts it; the runner's copy of the text dropped on return.
fn build(root: &std::path::Path, doc_file: &str) -> ferrum_state::EditorState {
    let text = std::fs::read_to_string(root.join(doc_file)).unwrap();
    opened(&text, middle(&text).line_to)
}

/// The states of one typing of the block, all kept in `kept`; the runner's copy of the block and its keys dropped on
/// return.
fn type_all(root: &std::path::Path, block_file: &str, state: &ferrum_state::EditorState, kept: &mut Vec<ferrum_state::EditorState>) -> usize {
    let keys = clusters(&std::fs::read_to_string(root.join(block_file)).unwrap());
    assert!(keys.len() <= kept.capacity(), "more keys than the list holds");
    let mut s = state.clone();
    for k in &keys {
        keystroke(&mut s, k);
        kept.push(s.clone());
    }
    keys.len()
}

/// The probes (method.md, "Memory"): the allocator's count against what is kept, and whether a state holds the
/// string it was created from.
fn probe(args: &[String]) {
    for k in [100usize, 1000, 10000] {
        let mut keep: Vec<String> = Vec::with_capacity(k);
        let (b, _) = live();
        for i in 0..k {
            let mut s = String::with_capacity(1000);
            s.extend(std::iter::repeat_n('a', 994));
            s.push_str(&(100000 + i).to_string());
            keep.push(s);
        }
        let (g, _) = live();
        assert!(keep.iter().all(|s| s.len() == 1000 && s.capacity() == 1000));
        println!("scale k={k}: bytes kept {}, counted {}", k * 1000, g - b);
    }
    let root = root(args);
    let id = arg(args, "--doc");
    let doc_file = entry(&root, id)["file"].as_str().unwrap().to_string();
    let path = root.join(&doc_file);
    // warm: one state built and dropped
    drop(EditorState::create(EditorStateConfig { doc: std::fs::read_to_string(&path).unwrap().into(), ..Default::default() }));
    let (b, _) = live();
    let text = std::fs::read_to_string(&path).unwrap();
    let text_capacity = text.capacity();
    let state = EditorState::create(EditorStateConfig { doc: text.as_str().into(), ..Default::default() });
    let (with_text, _) = live();
    drop(text);
    let (without_text, _) = live();
    println!(
        "source {id}: the text's buffer {text_capacity}; a state from it, the text kept, {}; the text dropped, {}; difference {}",
        with_text - b,
        without_text - b,
        with_text - without_text
    );
    drop(state);
}

fn main() {
    // the runtime, before the program reads anything
    let (runtime_heap, _) = live();
    let runtime_rss = rss();
    let args: Vec<String> = std::env::args().collect();
    if args.iter().any(|a| a == "--probe") {
        return probe(&args);
    }
    let root = root(&args);
    let id = arg(&args, "--doc").to_string();
    let out = arg(&args, "--out").to_string();
    let (doc_file, block_file, block_id) = {
        let doc = entry(&root, &id);
        let b = block_of(&root, &doc);
        (doc["file"].as_str().unwrap().to_string(), b["file"].as_str().unwrap().to_string(), b["id"].as_str().unwrap().to_string())
    };
    let doc_length = std::fs::read_to_string(root.join(&doc_file)).unwrap().len();
    // the runner's list of the kept states, made before every baseline so that its own size is in none of them
    let kept_capacity = 1024;
    let mut kept = Vec::with_capacity(kept_capacity);

    // first use: the whole measure once, dropped (what the engine keeps after a first use is counted apart)
    let (before, _) = live();
    type_all(&root, &block_file, &build(&root, &doc_file), &mut kept);
    kept.clear();
    let (after_first, _) = live();

    // the measure
    let (base, base_blocks) = live();
    let state = build(&root, &doc_file);
    let (held, held_blocks) = live();
    let kept_len = type_all(&root, &block_file, &state, &mut kept);
    let (typed, typed_blocks) = live();
    assert_eq!(kept.capacity(), kept_capacity);
    let final_rss = rss();

    write(
        &out,
        &json!({
            "side": "ferrum",
            "scenario": "memory",
            "document": id,
            "block": block_id,
            "unit": "UTF-8 byte",
            "doc_length": doc_length,
            "counted_by": "a global allocator wrapping the system allocator: bytes requested and live",
            "runtime": {
                "heap_bytes_at_start": runtime_heap,
                "rss_bytes_at_start": runtime_rss,
            },
            "first_use_kept_bytes": after_first - before,
            "state_bytes": held - base,
            "state_allocations": held_blocks - base_blocks,
            "typed_states_kept": kept_len,
            "typed_states_bytes": typed - held,
            "typed_states_allocations": typed_blocks - held_blocks,
            "rss_bytes_at_end": final_rss,
        }),
    );
    drop((state, kept));
}
