//! Memory on Ferrum's side, one document per process (`docs/showcase/bench/ferrum-state/method.md`, "Memory").
//!
//!     memory --root <tree> --doc <id> --out <file.json>
//!
//! What is live on the heap is counted by a global allocator that wraps the system allocator (glibc's `malloc` on
//! the machines the showcase runs on). For each live block it counts what the allocator holds for it: the usable
//! size the allocator reports (`malloc_usable_size`: the request and the allocator's rounding) plus the allocator's
//! own header word in front of the block, which its `mallinfo2` counts as in use. Beside it, the bytes
//! requested (`Layout::size`) and the count of live blocks. A block served by `mmap` has a second header word, added
//! from `mallinfo2`'s count of such blocks (`construct`). The probes `alloc` and `state` show the count equal to the
//! growth of `mallinfo2`'s bytes in use, on sizes that are not multiples of 16 and on the runner's states.
//!
//! A figure is what dropping it frees, as on cm6's side (`docs/showcase/plan.md`, "Memory: what the state alone keeps
//! alive"; Q13): what is live with the typed states held, less once they are dropped while the state they were typed
//! from is still held (`typed_states_*`); then with the state held, less once it is dropped (`state_*`).
//! A first construction is made and dropped, as on cm6's side (`../cm6/memory.mjs`), so that what the engine keeps
//! after a first use (a lazily built static) is counted apart. Then five identical constructions (the second to the
//! sixth), each dropped before the next; each figure is the median of the five, the five beside it in
//! `<figure>_constructions`, in the order made; what each leaves once dropped (live after it, less before it) is the
//! engine's, in `engine_residue_bytes_constructions`. A figure not above zero exits non-zero and writes nothing.
//!
//!     memory --root <tree> --doc <id> --out <file.json> --growth
//!
//! adds, beside each figure of bytes held, the growth from the baseline before the construction
//! (`<figure>_growth_constructions`), the measure the runner used before Q13; `runners.json` does not pass it.
//!
//!     memory --probe alloc
//!     memory --probe source --root <tree> --doc <id>
//!     memory --probe state --root <tree> --doc <id>
//!
//! prints the probes of method.md: `alloc`, the count against blocks of known sizes and against `mallinfo2`;
//! `source`, a state's count with the caller's copy of the text kept and dropped; `state`, the runner's state and
//! typed states counted both ways, with the blocks the allocator served by `mmap`.

use ferrum_state::{EditorState, EditorStateConfig};
use serde_json::json;
use showcase_ferrum_state::*;
use std::alloc::{GlobalAlloc, Layout, System};
use std::ffi::c_void;
use std::sync::atomic::{AtomicIsize, Ordering::Relaxed};

unsafe extern "C" {
    fn malloc_usable_size(p: *mut c_void) -> usize;
    fn mallinfo2() -> Mallinfo2;
}

/// glibc's `struct mallinfo2` (`malloc.h`).
#[repr(C)]
#[derive(Clone, Copy)]
struct Mallinfo2 {
    arena: usize,
    ordblks: usize,
    smblks: usize,
    hblks: usize,
    hblkhd: usize,
    usmblks: usize,
    fsmblks: usize,
    uordblks: usize,
    fordblks: usize,
    keepcost: usize,
}

/// The allocator's header word in front of each block it serves from its heap.
const HEADER: usize = size_of::<usize>();

struct Counting;

static REQUESTED: AtomicIsize = AtomicIsize::new(0);
static HELD: AtomicIsize = AtomicIsize::new(0);
static BLOCKS: AtomicIsize = AtomicIsize::new(0);

fn held_by(p: *mut u8) -> isize {
    (unsafe { malloc_usable_size(p as *mut c_void) } + HEADER) as isize
}

fn on_alloc(p: *mut u8, l: Layout) {
    if !p.is_null() {
        REQUESTED.fetch_add(l.size() as isize, Relaxed);
        HELD.fetch_add(held_by(p), Relaxed);
        BLOCKS.fetch_add(1, Relaxed);
    }
}

unsafe impl GlobalAlloc for Counting {
    unsafe fn alloc(&self, l: Layout) -> *mut u8 {
        let p = unsafe { System.alloc(l) };
        on_alloc(p, l);
        p
    }
    unsafe fn alloc_zeroed(&self, l: Layout) -> *mut u8 {
        let p = unsafe { System.alloc_zeroed(l) };
        on_alloc(p, l);
        p
    }
    unsafe fn dealloc(&self, p: *mut u8, l: Layout) {
        let h = held_by(p);
        unsafe { System.dealloc(p, l) };
        REQUESTED.fetch_sub(l.size() as isize, Relaxed);
        HELD.fetch_sub(h, Relaxed);
        BLOCKS.fetch_sub(1, Relaxed);
    }
    unsafe fn realloc(&self, p: *mut u8, l: Layout, new: usize) -> *mut u8 {
        let h = held_by(p);
        let q = unsafe { System.realloc(p, l, new) };
        if !q.is_null() {
            REQUESTED.fetch_add(new as isize - l.size() as isize, Relaxed);
            HELD.fetch_add(held_by(q) - h, Relaxed);
        }
        q
    }
}

#[global_allocator]
static ALLOC: Counting = Counting;

/// What is live: bytes held, bytes requested, blocks; `mmapped`, set by `construct` only, the blocks served by `mmap`.
#[derive(Clone, Copy)]
struct Live {
    held: i64,
    requested: i64,
    blocks: i64,
    mmapped: i64,
}

fn live() -> Live {
    Live {
        held: HELD.load(Relaxed) as i64,
        requested: REQUESTED.load(Relaxed) as i64,
        blocks: BLOCKS.load(Relaxed) as i64,
        mmapped: 0,
    }
}

impl std::ops::Sub for Live {
    type Output = Live;
    fn sub(self, o: Live) -> Live {
        Live {
            held: self.held - o.held,
            requested: self.requested - o.requested,
            blocks: self.blocks - o.blocks,
            mmapped: self.mmapped - o.mmapped,
        }
    }
}

/// The allocator's own report: bytes in use (`uordblks`, its heap, headers included, plus `hblkhd`, its `mmap`ed
/// blocks) and the count of `mmap`ed blocks (`hblks`).
fn in_use() -> (i64, i64) {
    let m = unsafe { mallinfo2() };
    ((m.uordblks + m.hblkhd) as i64, m.hblks as i64)
}

/// The process's resident set (`VmRSS` of `/proc/self/status`), in bytes.
fn rss() -> u64 {
    let s = std::fs::read_to_string("/proc/self/status").unwrap();
    let l = s.lines().find(|l| l.starts_with("VmRSS:")).unwrap();
    l.split_whitespace().nth(1).unwrap().parse::<u64>().unwrap() * 1024
}

/// The state that holds the document, its cursor where typing puts it; the runner's copy of the text dropped on return.
fn build(root: &std::path::Path, doc_file: &str) -> EditorState {
    let text = std::fs::read_to_string(root.join(doc_file)).unwrap();
    opened(&text, middle(&text).line_to)
}

/// The states of one typing of the block, all kept in `kept`; the runner's copy of the block and its keys dropped on
/// return.
fn type_all(root: &std::path::Path, block_file: &str, state: &EditorState, kept: &mut Vec<EditorState>) -> usize {
    let keys = clusters(&std::fs::read_to_string(root.join(block_file)).unwrap());
    assert!(keys.len() <= kept.capacity(), "more keys than the list holds");
    let mut s = state.clone();
    for k in &keys {
        keystroke(&mut s, k);
        kept.push(s.clone());
    }
    keys.len()
}

/// One construction: the state that holds the document, then the states of one typing of the block kept in `kept`;
/// then the typed states dropped, then the state. Returns what dropping the state frees, what dropping the typed
/// states frees (the state still held), the growth from the baseline of each (the state, then the typed states), what
/// the construction leaves once all is dropped (bytes held), and how many typed states there are.
/// A block the allocator serves by `mmap` carries a second header word, which `malloc_usable_size` leaves out (the
/// probe `alloc`, size 200,001); the count adds it for each such block, as `mallinfo2` counts them (`hblks`).
fn construct(root: &std::path::Path, doc_file: &str, block_file: &str, kept: &mut Vec<EditorState>) -> Construction {
    let at = || {
        let mut l = live();
        l.mmapped = in_use().1;
        l
    };
    let with_headers = |mut d: Live| {
        d.held += d.mmapped * HEADER as i64;
        d
    };
    let base = at();
    let state = build(root, doc_file);
    let held = at();
    let n = type_all(root, block_file, &state, kept);
    let typed = at();
    kept.clear();
    let typed_dropped = at();
    drop(state);
    let dropped = at();
    Construction {
        state: with_headers(typed_dropped - dropped),
        typed: with_headers(typed - typed_dropped),
        state_growth: with_headers(held - base),
        typed_growth: with_headers(typed - held),
        residue: with_headers(dropped - base).held,
        count: n,
    }
}

/// What one construction measured (`construct`).
struct Construction {
    state: Live,
    typed: Live,
    state_growth: Live,
    typed_growth: Live,
    residue: i64,
    count: usize,
}

fn figures(state: Live, typed: Live) -> serde_json::Value {
    json!({
        "state_bytes": state.held,
        "state_requested_bytes": state.requested,
        "state_blocks": state.blocks,
        "state_mmapped_blocks": state.mmapped,
        "typed_states_bytes": typed.held,
        "typed_states_requested_bytes": typed.requested,
        "typed_states_blocks": typed.blocks,
        "typed_states_mmapped_blocks": typed.mmapped,
    })
}

/// The probes (method.md, "Memory").
fn probe(args: &[String]) {
    let section = arg(args, "--probe");
    if section == "alloc" {
        // k blocks of each size kept, in a list made before the baseline; the count against the bytes requested and
        // against the allocator's own report of its bytes in use
        for (size, k) in [(1usize, 1000usize), (24, 1000), (25, 1000), (100, 1000), (1001, 1000), (4000, 1000), (200_001, 10)] {
            let mut keep: Vec<Vec<u8>> = Vec::with_capacity(k);
            let (b, bm) = (live(), in_use());
            for _ in 0..k {
                keep.push(Vec::with_capacity(size));
            }
            let (g, gm) = (live() - b, in_use());
            assert!(keep.iter().all(|v| v.capacity() == size));
            println!(
                "alloc size={size} k={k}: requested {}, blocks {}, counted held {} ({} per block), mallinfo2 in use grew {}, mmapped blocks grew {}",
                g.requested,
                g.blocks,
                g.held,
                g.held / k as i64,
                gm.0 - bm.0,
                gm.1 - bm.1
            );
        }
        return;
    }
    let root = root(args);
    let id = arg(args, "--doc");
    let doc = entry(&root, id);
    let doc_file = doc["file"].as_str().unwrap().to_string();
    if section == "source" {
        let path = root.join(&doc_file);
        // warm: one state built and dropped
        drop(EditorState::create(EditorStateConfig { doc: std::fs::read_to_string(&path).unwrap().into(), ..Default::default() }));
        let b = live();
        let text = std::fs::read_to_string(&path).unwrap();
        let text_capacity = text.capacity();
        let state = EditorState::create(EditorStateConfig { doc: text.as_str().into(), ..Default::default() });
        let with_text = live() - b;
        drop(text);
        let without_text = live() - b;
        println!(
            "source {id}: the text's buffer {text_capacity} bytes; a state from it, the text kept, {} requested ({} held); the text dropped, {} requested ({} held); difference {} requested",
            with_text.requested,
            with_text.held,
            without_text.requested,
            without_text.held,
            with_text.requested - without_text.requested
        );
        drop(state);
    } else if section == "state" {
        let block_file = block_of(&root, &doc)["file"].as_str().unwrap().to_string();
        let mut kept = Vec::with_capacity(1024);
        construct(&root, &doc_file, &block_file, &mut kept);
        let (b, bm) = (live(), in_use());
        let state = build(&root, &doc_file);
        let (h, hm) = (live(), in_use());
        type_all(&root, &block_file, &state, &mut kept);
        let (t, tm) = (live(), in_use());
        println!(
            "state {id}: the state: counted held {}, requested {}, blocks {}; mallinfo2 in use grew {}, mmapped blocks grew {}",
            (h - b).held,
            (h - b).requested,
            (h - b).blocks,
            hm.0 - bm.0,
            hm.1 - bm.1
        );
        println!(
            "state {id}: the {} typed states: counted held {}, requested {}, blocks {}; mallinfo2 in use grew {}, mmapped blocks grew {}",
            kept.len(),
            (t - h).held,
            (t - h).requested,
            (t - h).blocks,
            tm.0 - hm.0,
            tm.1 - hm.1
        );
        drop((state, kept));
    } else {
        panic!("--probe alloc | source | state");
    }
}

fn main() {
    // the runtime, before the program reads anything
    let runtime = live();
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
    let before = live();
    construct(&root, &doc_file, &block_file, &mut kept);
    let first_use = live() - before;

    // the measure: five constructions after the first, each dropped before the next
    const CONSTRUCTIONS: usize = 5;
    let mut runs: Vec<Construction> = Vec::with_capacity(CONSTRUCTIONS);
    for _ in 0..CONSTRUCTIONS {
        let c = construct(&root, &doc_file, &block_file, &mut kept);
        assert!(runs.first().is_none_or(|r| r.count == c.count), "constructions typed different counts of keys");
        assert_eq!(kept.capacity(), kept_capacity);
        runs.push(c);
    }
    let final_rss = rss();

    let mut out_json = json!({
        "side": "ferrum",
        "scenario": "memory",
        "document": id,
        "block": block_id,
        "unit": "UTF-8 byte",
        "doc_length": doc_length,
        "counted_by": "what dropping frees of the live blocks, counted by a global allocator wrapping the system allocator (glibc malloc): for each live block, its usable size (malloc_usable_size) plus the allocator's header word; the bytes requested and the blocks beside",
        "runtime": {
            "heap_bytes_at_start": runtime.held,
            "heap_requested_bytes_at_start": runtime.requested,
            "heap_blocks_at_start": runtime.blocks,
            "rss_bytes_at_start": runtime_rss,
        },
        "first_use_kept_bytes": first_use.held,
        "first_use_kept_requested_bytes": first_use.requested,
        "first_use_kept_blocks": first_use.blocks,
        "constructions": CONSTRUCTIONS,
        "typed_states_kept": runs[0].count,
        "rss_bytes_at_end": final_rss,
    });
    let all: Vec<serde_json::Value> = runs.iter().map(|c| figures(c.state, c.typed)).collect();
    for k in all[0].as_object().unwrap().keys() {
        let values: Vec<i64> = all.iter().map(|f| f[k].as_i64().unwrap()).collect();
        let mut sorted = values.clone();
        sorted.sort();
        out_json[k] = json!(sorted[(sorted.len() - 1) / 2]);
        out_json[format!("{k}_constructions")] = json!(values);
    }
    out_json["engine_residue_bytes_constructions"] = json!(runs.iter().map(|c| c.residue).collect::<Vec<_>>());
    if args.iter().any(|a| a == "--growth") {
        out_json["state_growth_bytes_constructions"] = json!(runs.iter().map(|c| c.state_growth.held).collect::<Vec<_>>());
        out_json["typed_states_growth_bytes_constructions"] =
            json!(runs.iter().map(|c| c.typed_growth.held).collect::<Vec<_>>());
    }
    // every figure of bytes and blocks above zero, in every construction
    let not_above: Vec<&str> = ["state_bytes", "state_requested_bytes", "state_blocks", "typed_states_bytes", "typed_states_requested_bytes", "typed_states_blocks"]
        .into_iter()
        .filter(|k| out_json[format!("{k}_constructions")].as_array().unwrap().iter().any(|v| v.as_i64().unwrap() <= 0))
        .collect();
    if !not_above.is_empty() {
        eprintln!("{id}: a figure not above zero: {not_above:?}");
        std::process::exit(1);
    }
    write(&out, &out_json);
    drop(kept);
}
