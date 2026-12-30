// S5 call 14: the order `unicode-bidi` 0.3 gives the lines of the fixtures that read `view.visualOrder`, beside
// Chromium's. A binary of its own, with `unicode-bidi = "0.3"` and `serde_json = "1"` in its manifest; its argument is
// docs/parity/ferrum-view/fixtures/motion.jsonl. 2026-12-30, unicode-bidi 0.3.18: same 23 of 23.
use serde_json::Value;
use unicode_bidi::{bidi_class, BidiClass, BidiInfo, Level};
fn u16_to_byte(s: &str, u: usize) -> usize { let mut n = 0; for (i, c) in s.char_indices() { if n >= u { return i } n += c.len_utf16() } s.len() }
fn main() {
    let (mut same, mut n) = (0, 0);
    for l in std::fs::read_to_string(std::env::args().nth(1).unwrap()).unwrap().lines() {
        if !l.contains("\"view.visualOrder\"") { continue }
        let v: Value = serde_json::from_str(l).unwrap();
        let steps = v["input"]["steps"].as_array().unwrap();
        let mount = &steps[0];
        let out = v["output"]["ok"].as_object().unwrap();
        for st in steps.iter().filter(|s| s["op"] == "view.visualOrder") {
            let line = st["line"].as_u64().unwrap() as usize;
            let doc = mount["doc"].as_str().unwrap();
            let text = doc.split('\n').nth(line - 1).unwrap();
            let start: usize = doc.split('\n').take(line - 1).map(|l| l.encode_utf16().count() + 1).sum();
            let mut rtl = false; let mut iso: Vec<(usize, usize, String)> = vec![];
            for e in mount["extensions"].as_array().unwrap() {
                if e["op"] == "ext.theme" && e["spec"]["&"]["direction"] == "rtl" { rtl = true }
                if e["op"] == "ext.isolates" { for r in e["ranges"].as_array().unwrap() {
                    let (a, b) = (r[0].as_u64().unwrap() as usize, r[1].as_u64().unwrap() as usize);
                    if a >= start && b <= start + text.encode_utf16().count() { iso.push((u16_to_byte(text, a - start), u16_to_byte(text, b - start), r[2].as_str().unwrap().into())) } } }
            }
            iso.sort_by_key(|r| (r.0, std::cmp::Reverse(r.1)));
            let auto = |r: &(usize, usize, String)| { // HTML: first strong, nested `dir` attributes skipped
                for (i, c) in text[r.0..r.1].char_indices() { let p = r.0 + i;
                    if iso.iter().any(|o| (o.0, o.1) != (r.0, r.1) && o.0 >= r.0 && o.1 <= r.1 && (o.2 == "auto" || o.2.starts_with("dirAttr")) && p >= o.0 && p < o.1) { continue }
                    match bidi_class(c) { BidiClass::L => return '\u{2066}', BidiClass::R | BidiClass::AL => return '\u{2067}', _ => {} } }
                '\u{2066}' };
            let mut s = String::new(); let mut map = vec![]; // byte of s -> utf16 offset of text
            let mut u = 0;
            for (i, c) in text.char_indices().chain([(text.len(), '\0')]) {
                for _ in iso.iter().filter(|r| r.1 == i) { map.push(None); s.push('\u{2069}') }
                for r in iso.iter().filter(|r| r.0 == i) { map.push(None); s.push(match r.2.as_str() { "auto" => auto(r), "rtl" => '\u{2067}', _ => '\u{2066}' }) }
                if i < text.len() { map.push(Some(u)); s.push(c); u += c.len_utf16() }
            }
            let info = BidiInfo::new(&s, Some(if rtl { Level::rtl() } else { Level::ltr() }));
            let p = &info.paragraphs[0]; let (lv, runs) = info.visual_runs(p, p.range.clone());
            let idx: Vec<usize> = s.char_indices().map(|x| x.0).collect();
            let mut got = vec![];
            for r in runs { let mut cs: Vec<usize> = (0..idx.len()).filter(|&k| r.contains(&idx[k])).collect(); if lv[r.start].is_rtl() { cs.reverse() } got.extend(cs.into_iter().filter_map(|k| map[k])) }
            let key = v["input"]["out"].as_object().unwrap().iter().find(|(_, x)| x["$"] == st["as"]).unwrap().0.clone();
            let want: Vec<usize> = out[&key].as_array().unwrap().iter().map(|x| x.as_u64().unwrap() as usize).collect();
            n += 1; if want == got { same += 1 } else { println!("{} {:?} rtl={rtl} {:?}\n  chromium     {want:?}\n  unicode-bidi {got:?}", v["id"], text, iso) }
        }
    }
    println!("same {same} of {n}; unicode {:?}", unicode_bidi::UNICODE_VERSION);
}
