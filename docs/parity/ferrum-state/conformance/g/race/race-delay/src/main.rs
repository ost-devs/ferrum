// Two threads call tr.state() on one fresh transaction at once; thread B reads a field the build computes last.
// The guard message on B means B was handed the state while A was still building it (find's builder check, then its
// scan of the cells, are two steps).
use std::panic::{AssertUnwindSafe, catch_unwind};
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, Barrier};
use ferrum_state::*;

fn main() {
    std::panic::set_hook(Box::new(|_| {}));
    let iters: usize = std::env::args().nth(1).and_then(|a| a.parse().ok()).unwrap_or(20000);
    let pairs: usize = std::env::args().nth(2).and_then(|a| a.parse().ok()).unwrap_or(8);
    let a = StateField::define(StateFieldSpec::new(|_: &EditorState| 0i64, |v: &i64, _: &Transaction| {
        std::thread::sleep(std::time::Duration::from_millis(20)); v + 1 }));
    let b = StateField::define(StateFieldSpec::new(|_: &EditorState| 0i64, |v: &i64, _: &Transaction| v + 1));
    let st = EditorState::create(EditorStateConfig { extensions: vec![a.extension(), b.extension()].into(), ..Default::default() });
    let hits = Arc::new(AtomicUsize::new(0));
    let other = Arc::new(AtomicUsize::new(0));
    std::thread::scope(|s| {
        for _ in 0..pairs {
            let (st, b, hits, other) = (st.clone(), b.clone(), hits.clone(), other.clone());
            s.spawn(move || {
                for _ in 0..iters {
                    let tr = st.update(&[TransactionSpec::default()]);
                    let bar = Barrier::new(2);
                    std::thread::scope(|s2| {
                        s2.spawn(|| { bar.wait(); std::thread::sleep(std::time::Duration::from_millis(1)); let _ = tr.state(); });
                        let r = std::thread::Builder::new().name("reader".into()).spawn_scoped(s2, || { bar.wait(); catch_unwind(AssertUnwindSafe(|| *tr.state().field(&b))) }).unwrap().join().unwrap();
                        match r {
                            Ok(1) => {}
                            Ok(_) => { other.fetch_add(1, Ordering::SeqCst); }
                            Err(e) => {
                                let m = e.downcast_ref::<&str>().map(|s| s.to_string()).or_else(|| e.downcast_ref::<String>().cloned()).unwrap_or_default();
                                if m.contains("not building it") { hits.fetch_add(1, Ordering::SeqCst); } else { other.fetch_add(1, Ordering::SeqCst); }
                            }
                        }
                    });
                }
            });
        }
    });
    println!("iterations {} ; reader got a state under construction (guard panic) {} ; other outcomes {}", iters * pairs, hits.load(Ordering::SeqCst), other.load(Ordering::SeqCst));
}
