//! Probe (`docs/showcase/bench/ferrum-state/method.md`, "Saving and restoring"): writes the JSON text Ferrum's side
//! saves (`save` of the selected state, as the `saving` runner makes it) for each document, into `<dir>/<id>.json`,
//! for `cm6/probes/json-units.mjs` to compare with cm6's.
//!
//!     json_text --root <tree> --dir <dir>

use showcase_ferrum_state::*;

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let root = root(&args);
    let dir = arg(&args, "--dir");
    for id in ["typical-latin", "large-latin", "typical-han", "large-han"] {
        let doc = entry(&root, id);
        let text = text(&root, &doc);
        let json = save(&selected(&text, &word_ranges(&text, &doc)));
        std::fs::write(format!("{dir}/{id}.json"), json).expect(dir);
    }
}
