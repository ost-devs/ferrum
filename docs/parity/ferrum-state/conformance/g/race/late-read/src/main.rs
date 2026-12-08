// A clone of a state under construction, read on another thread ("reader") whose status load of field b comes before
// the build ends and whose compute_mode comes after it (the crate-delay copy sleeps 100 ms between them on "reader").
use std::panic::{AssertUnwindSafe, catch_unwind};
use std::sync::{Arc, Mutex};
use ferrum_state::*;

fn main() {
    std::panic::set_hook(Box::new(|_| {}));
    let b = StateField::define(StateFieldSpec::new(|_: &EditorState| 7i64, |v: &i64, _: &Transaction| *v));
    let handle: Arc<Mutex<Option<std::thread::JoinHandle<Result<i64, String>>>>> = Arc::new(Mutex::new(None));
    let (h, b2) = (handle.clone(), b.clone());
    let a = StateField::define(StateFieldSpec::new(move |s: &EditorState| {
        let (clone, b3) = (s.clone(), b2.clone());
        let t = std::thread::Builder::new().name("reader".into()).spawn(move || {
            catch_unwind(AssertUnwindSafe(|| *clone.field(&b3))).map_err(|e| e.downcast_ref::<&str>().map(|s| s.to_string()).unwrap_or_default())
        }).unwrap();
        std::thread::sleep(std::time::Duration::from_millis(20));
        *h.lock().unwrap() = Some(t);
        1i64
    }, |v: &i64, _: &Transaction| *v));
    let st = EditorState::create(EditorStateConfig { extensions: vec![a.extension(), b.extension()].into(), ..Default::default() });
    let r = handle.lock().unwrap().take().unwrap().join().unwrap();
    println!("built: a={} b={}; reader read b = {:?}", st.field(&a), st.field(&b), r);
}
