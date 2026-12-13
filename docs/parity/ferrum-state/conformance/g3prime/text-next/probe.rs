// I6's probe, extended by the consultant (M58) with a three-byte character, cursors of `iter` and `iter_lines`,
// and the counts of panics on an ASCII text and while every skip given was 0. I6's probe: the conditions of `TextIterator::next`'s `# Panics` (src/text.rs), each with an input on both sides,
// and an exhaustive check of the stated arithmetic against the crate on small texts. `Model` follows cm6's
// `PartialTextCursor` with the patch of the improvement row `state.imp.016`
// (`docs/parity/ferrum-state/oracle/improvements/state.imp.016/patch`, which also makes the declined row
// `state.imp.017`), line by line of the patched text.ts: the constructor lowers the range's bounds to the document's
// length (Q213), and `next` clips a skip by the bounds of the cursor's direction.
// Run: `bash docs/parity/ferrum-state/conformance/g3prime/text-next/run.sh [<commit>] <scratch dir>` (plan step 5 (g′)
// item 6, M58). It exits 1 on a mismatch between the model and the crate, on a panic on an ASCII text, or on a panic
// while every skip given was 0.
use ferrum_state::text::{IterDirection, Text, TextIterator};
use std::panic::{catch_unwind, AssertUnwindSafe};

fn msg(e: Box<dyn std::any::Any + Send>) -> String {
    if let Some(s) = e.downcast_ref::<String>() {
        s.clone()
    } else if let Some(s) = e.downcast_ref::<&str>() {
        s.to_string()
    } else {
        "?".into()
    }
}

/// Runs the steps; the result of each, or the panic that ended the run.
fn run(mut it: TextIterator, skips: &[isize]) -> Vec<Result<(String, bool), String>> {
    let mut out = Vec::new();
    for &s in skips {
        match catch_unwind(AssertUnwindSafe(|| {
            it.next(s);
            (it.value().to_string(), it.done())
        })) {
            Ok(v) => out.push(Ok(v)),
            Err(e) => {
                out.push(Err(msg(e)));
                break;
            }
        }
    }
    out
}

fn case(name: &str, it: TextIterator, skips: &[isize]) {
    println!("{name}: next{skips:?} -> {:?}", run(it, skips));
}

/// The text's arithmetic on a flat string: the place the cursor holds (`pos`), the place the string reader stands
/// (`reader`), the walk, the reader stopped at the document's ends, and the cut at `limit`. The arithmetic is that of
/// `PartialTextCursor` in `mirrors/cm6/state/src/text.ts` with the patch of `state.imp.016`
/// (`docs/parity/ferrum-state/oracle/improvements/state.imp.016/patch`); each step names the line of the patched file
/// it follows. The patch lowers `from` and `to` to the document's length in the constructor (text.ts:488-491) when both
/// bounds are non-negative integers, which moves `nextInner` to text.ts:494-509 (text.ts:490-505 unpatched), and writes
/// `next`'s clip as two branches: text.ts:515-516 when the skip, `pos`, `from` and `to` are all integers and `from` is
/// non-negative, and cm6's own lines (text.ts:513-514) for any other value. Every value here is an integer and every
/// bound non-negative (an `isize` skip, `usize` bounds), so the model has the clip of the constructor and the first
/// branch only.
struct Model {
    doc: Vec<u8>,
    pos: i128,
    reader: i128,
    from: i128,
    to: i128,
    back: bool,
    /// a cursor of `iter`: no bounds, so no clip, no raise and no cut
    raw: bool,
    /// the string the reader last read was a line break
    lb: bool,
}

#[derive(Debug, PartialEq)]
enum Kind {
    Walk,
    Cut,
}

impl Model {
    /// The constructor of the patched `PartialTextCursor` (text.ts:483-492): the direction and the starting `pos`
    /// from the bounds as given (text.ts:484-485), then `from` and `to` (text.ts:486-487) lowered to the document's
    /// length (text.ts:488-491). The reader, a `RawTextCursor` in that direction, stands at `pos`.
    fn range(doc: &[u8], start: i128, end: i128) -> Model {
        let len = doc.len() as i128;
        let back = start > end;
        let pos = if back { len } else { 0 };
        Model {
            doc: doc.to_vec(),
            pos,
            reader: pos,
            from: start.min(end).min(len),
            to: start.max(end).min(len),
            back,
            raw: false,
            lb: false,
        }
    }
    fn len(&self) -> i128 {
        self.doc.len() as i128
    }
    fn boundary(s: &[u8], i: usize) -> bool {
        i == s.len() || i == 0 || (s[i] & 0xC0) != 0x80
    }
    fn line_start(&self, p: usize) -> usize {
        self.doc[..p].iter().rposition(|&b| b == b'\n').map_or(0, |i| i + 1)
    }
    fn line_end(&self, p: usize) -> usize {
        self.doc[p..].iter().position(|&b| b == b'\n').map_or(self.doc.len(), |i| p + i)
    }
    fn next(&mut self, skip: isize) -> Result<(String, bool), (String, Kind)> {
        let mut skip = skip as i128;
        if self.raw {
            self.from = -(1i128 << 80);
            self.to = 1i128 << 80;
        }
        // text.ts:515: a negative skip is clipped by the bound behind the cursor in its direction (`pos - to`
        // backward, `from - pos` forward), and never becomes positive
        if skip < 0 {
            skip = skip.max(0.min(if self.back { self.pos - self.to } else { self.from - self.pos }));
        // text.ts:516: a positive skip is clipped by the bound ahead of it in its direction (`pos - from` backward,
        // `to - pos` forward)
        } else if skip > 0 {
            skip = skip.min(if self.back { self.pos - self.from } else { self.to - self.pos });
        }
        // text.ts:495: the end, tested on `pos` before the skip is added
        if if self.back { self.pos <= self.from } else { self.pos >= self.to } {
            return Ok((String::new(), true));
        }
        // text.ts:500: the distance from `pos` to the range in the direction added
        skip += 0.max(if self.back { self.pos - self.to } else { self.from - self.pos });
        // text.ts:501-503: the skip lowered to the distance to the far end, and what is left of it
        let mut limit = if self.back { self.pos - self.from } else { self.to - self.pos };
        skip = skip.min(limit);
        limit -= skip;
        let sign = if self.back { -1 } else { 1 };
        // text.ts:504 (`RawTextCursor`, text.ts:417-469): the reader walks `skip` in the direction and stops at an
        // end of the document. On a range cursor the walk never reaches past an end, the range lying in the
        // document; a cursor of `iter` (no bounds) can walk past one
        let land = (self.reader + sign * skip).clamp(0, self.len()) as usize;
        if !Self::boundary(&self.doc, land) {
            let ls = self.line_start(land);
            return Err((format!("Position {} is inside a character of the string", land - ls), Kind::Walk));
        }
        // text.ts:504: the string read from there in the cursor's direction
        let (a, b) = if !self.back {
            if land == self.doc.len() {
                (land, land)
            } else if self.doc[land] == b'\n' {
                (land, land + 1)
            } else {
                (land, self.line_end(land))
            }
        } else if land == 0 {
            (0, 0)
        } else if self.doc[land - 1] == b'\n' {
            (land - 1, land)
        } else {
            (self.line_start(land), land)
        };
        let v = &self.doc[a..b];
        self.lb = v == b"\n";
        let len = v.len() as i128;
        self.reader = land as i128 + sign * len;
        // text.ts:505: `pos` moves by the whole skip and the string read; on a range cursor that is where the reader
        // stands
        self.pos += sign * (len + skip);
        // text.ts:506: the string cut at the range's bound measured from `pos`
        let kept: &[u8] = if len <= limit {
            v
        } else if v == b"\n" {
            if self.back { &v[1..] } else { &v[..0] }
        } else {
            let cut = if self.back { len - limit } else { limit } as usize;
            if !Self::boundary(v, cut) {
                return Err((format!("Position {cut} is inside a character of the string"), Kind::Cut));
            }
            if self.back { &v[cut..] } else { &v[..cut] }
        };
        let s = String::from_utf8(kept.to_vec()).unwrap();
        // text.ts:507
        let done = s.is_empty();
        Ok((s, done))
    }
}

/// cm6's `LineCursor` (`mirrors/cm6/state/src/text.ts:519`, text.ts:526 of the patched file) over the model of a
/// forward range cursor.
struct LineModel {
    inner: Model,
    after_break: bool,
}

impl LineModel {
    fn next(&mut self, skip: isize) -> Result<(String, bool), (String, Kind)> {
        let (v, done) = self.inner.next(skip)?;
        let line_break = self.inner.lb && !v.is_empty();
        if done && self.after_break {
            self.after_break = false;
            Ok((String::new(), false))
        } else if done {
            Ok((String::new(), true))
        } else if line_break {
            if self.after_break {
                Ok((String::new(), false))
            } else {
                self.after_break = true;
                self.next(0)
            }
        } else {
            self.after_break = false;
            Ok((v, false))
        }
    }
}

fn exhaustive() {
    let alphabet = ["a", "é", "\n", "€"];
    let mut docs = vec![String::new()];
    let mut frontier = vec![String::new()];
    for _ in 0..4 {
        let mut nf = Vec::new();
        for d in &frontier {
            for a in alphabet {
                nf.push(format!("{d}{a}"));
            }
        }
        docs.extend(nf.iter().cloned());
        frontier = nf;
    }
    let skips: Vec<isize> = (-4..=4).collect();
    let (mut runs, mut mismatches) = (0u64, 0u64);
    let (mut ascii_panics, mut zero_panics) = (0u64, 0u64);
    let mut by_kind = std::collections::BTreeMap::new();
    for d in &docs {
        let lines: Vec<&str> = d.split('\n').collect();
        let text = Text::of(&lines);
        let len = d.len();
        let bounds: Vec<usize> = (0..=len + 2).filter(|&i| i > len || d.is_char_boundary(i)).collect();
        for &start in &bounds {
            for &end in &bounds {
                for &s1 in &skips {
                    for &s2 in &skips {
                        for &s3 in &[-3isize, 0, 2] {
                            let seq = [s1, s2, s3];
                            runs += 1;
                            let actual = run(text.iter_range(start, end), &seq);
                            let mut m = Model::range(d.as_bytes(), start as i128, end as i128);
                            let mut predicted = Vec::new();
                            for (i, &s) in seq.iter().enumerate() {
                                match m.next(s) {
                                    Ok(v) => predicted.push(Ok(v)),
                                    Err((e, k)) => {
                                        let key = format!(
                                            "{k:?} {} step{} diverged={}",
                                            if m.back { "reverse" } else { "forward" },
                                            i + 1,
                                            m.pos != m.reader
                                        );
                                        *by_kind.entry(key).or_insert(0u64) += 1;
                                        if d.is_ascii() { ascii_panics += 1; }
                                        if seq[..=i].iter().all(|&x| x == 0) { zero_panics += 1; }
                                        predicted.push(Err(e));
                                        break;
                                    }
                                }
                            }
                            if predicted != actual {
                                mismatches += 1;
                                if mismatches <= 10 {
                                    println!("MISMATCH {d:?} iter_range({start}, {end}) next{seq:?}: crate {actual:?}, model {predicted:?}");
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    // raw cursors, and line cursors with a range
    for d in &docs {
        let lines: Vec<&str> = d.split('\n').collect();
        let text = Text::of(&lines);
        let len = d.len() as i128;
        let mk = |back: bool, raw: bool, from: i128, to: i128| Model {
            doc: d.as_bytes().to_vec(),
            pos: if back { len } else { 0 },
            reader: if back { len } else { 0 },
            from,
            to,
            back,
            raw,
            lb: false,
        };
        for &s1 in &skips {
            for &s2 in &skips {
                for &s3 in &[-3isize, 0, 2] {
                    let seq = [s1, s2, s3];
                    for back in [false, true] {
                        runs += 1;
                        let dir = if back { IterDirection::Backward } else { IterDirection::Forward };
                        let actual = run(text.iter(dir), &seq);
                        let mut m = mk(back, true, 0, 0);
                        let mut predicted = Vec::new();
                        for (i, &s) in seq.iter().enumerate() {
                            match m.next(s) {
                                Ok(v) => predicted.push(Ok(v)),
                                Err((e, k)) => {
                                    *by_kind.entry(format!("raw {k:?} {} step{}", if back { "reverse" } else { "forward" }, i + 1)).or_insert(0u64) += 1;
                                    if d.is_ascii() { ascii_panics += 1; }
                                    if seq[..=i].iter().all(|&x| x == 0) { zero_panics += 1; }
                                    predicted.push(Err(e));
                                    break;
                                }
                            }
                        }
                        if predicted != actual {
                            mismatches += 1;
                            if mismatches <= 10 {
                                println!("MISMATCH {d:?} iter({back}) next{seq:?}: crate {actual:?}, model {predicted:?}");
                            }
                        }
                    }
                    let nlines = lines.len();
                    for lf in 1..=nlines {
                        for lt in 0..=nlines + 1 {
                            runs += 1;
                            let actual = run(text.iter_lines(Some((lf, lt))), &seq);
                            let start = text.line(lf).from() as i128;
                            let end = if lt == nlines + 1 { len } else if lt <= 1 { 0 } else { text.line(lt - 1).to() as i128 };
                            let mut lm = LineModel { inner: Model::range(d.as_bytes(), start, start.max(end)), after_break: true };
                            let mut predicted = Vec::new();
                            for (i, &s) in seq.iter().enumerate() {
                                match lm.next(s) {
                                    Ok(v) => predicted.push(Ok(v)),
                                    Err((e, k)) => {
                                        *by_kind.entry(format!("lines {k:?} step{}", i + 1)).or_insert(0u64) += 1;
                                        if d.is_ascii() { ascii_panics += 1; }
                                        if seq[..=i].iter().all(|&x| x == 0) { zero_panics += 1; }
                                        predicted.push(Err(e));
                                        break;
                                    }
                                }
                            }
                            if predicted != actual {
                                mismatches += 1;
                                if mismatches <= 20 {
                                    println!("MISMATCH {d:?} iter_lines({lf}, {lt}) next{seq:?}: crate {actual:?}, model {predicted:?}");
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    println!("panics on an ASCII text: {ascii_panics}; panics while every skip given was 0: {zero_panics}");
    println!("exhaustive: {} texts, {runs} runs, {mismatches} mismatches", docs.len());
    for (k, n) in by_kind {
        println!("  panics predicted, {k}: {n}");
    }
    if mismatches > 0 || ascii_panics > 0 || zero_panics > 0 {
        std::process::exit(1);
    }
}

fn main() {
    std::panic::set_hook(Box::new(|_| {}));
    let t = |l: &[&str]| Text::of(l);
    println!("-- the walk of a cursor from iter, or of a range cursor after its first next (the skip given, clipped)");
    case("raw fwd, walk 1 inside é", t(&["é"]).iter(IterDirection::Forward), &[1]);
    case("raw fwd, walk 2 at the edge", t(&["é"]).iter(IterDirection::Forward), &[2]);
    case("raw bwd, past its first string, walk -1 (forward 1) inside é", t(&["éé"]).iter(IterDirection::Backward), &[0, -1]);
    case("raw bwd, past its first string, walk -2 at the edge", t(&["éé"]).iter(IterDirection::Backward), &[0, -2]);
    case("raw bwd, walk -1 past the end: stops there", t(&["é"]).iter(IterDirection::Backward), &[-1]);
    case("iter_lines without a range walks as iter forward: walk 1 inside é", t(&["é"]).iter_lines(None), &[1]);
    case("iter_lines without a range, walk 2 at the edge", t(&["é"]).iter_lines(None), &[2]);
    case("range fwd, to 6 lowered to len = 4, after first: next(2) walks from 1 to 3 inside é", t(&["a", "é"]).iter_range(0, 6), &[0, 2]);
    case("same, next(3) = to - pos walks from 1 to the end, a boundary", t(&["a", "é"]).iter_range(0, 6), &[0, 3]);
    case("range fwd after first, next(5) clipped to to - pos = 3, a boundary", t(&["a", "é"]).iter_range(0, 4), &[0, 5]);
    case("range fwd, to 6 lowered to len = 5, after first: next(-2) clipped to from - pos = -1", t(&["é", "ab"]).iter_range(2, 6), &[0, -2]);
    case("same, from 0: next(-2) walks back 2 from 3 to 1 inside é", t(&["é", "ab"]).iter_range(0, 6), &[0, 0, -2]);
    println!("-- forward before the first next: a negative skip raised to 0, a positive one lowered to to; then raised by from, at most to, walked from 0");
    case("repro 2 of :66: next(-1) raised to 0, walk from = 3, cut at to = 5", t(&["ab", "ééé"]).iter_range(3, 5), &[-1]);
    case("next(-1) raised to 0, walk from = 3, a boundary", t(&["ab", "ééé"]).iter_range(3, 9), &[-1]);
    case("iter_lines (2, 3) next(-1) raised to 0, walk from = 3, a boundary", t(&["ab", "ééé"]).iter_lines(Some((2, 3))), &[-1]);
    case("iter_lines (2, 3) next(0) walk 3", t(&["ab", "ééé"]).iter_lines(Some((2, 3))), &[0]);
    case("positive skip 2 + from 3 = 5, boundary", t(&["ab", "ééé"]).iter_range(3, 9), &[2]);
    case("positive skip 1 + from 3 = 4 inside é", t(&["ab", "ééé"]).iter_range(3, 9), &[1]);
    println!("-- reverse before the first next (to lowered to len, so to <= len): a negative skip raised to 0, a positive one lowered to len - from; then raised by len - to, at most len - from, walked from len");
    case("I6 case: next(-1) raised to 0, walk 2 from 7 to to = 5, a boundary", t(&["ab", "éé"]).iter_range(5, 3), &[-1]);
    case("same, skip 0: walk 2, boundary", t(&["ab", "éé"]).iter_range(5, 3), &[0]);
    case("skip 1 raised by len - to = 2: walk 3 from 7 to 4 inside é", t(&["ab", "éé"]).iter_range(5, 3), &[1]);
    case("to 20 lowered to len = 4: skip 3 lowered to len - from = 2, raised by len - to = 0: lands at from = 2", t(&["éé"]).iter_range(20, 2), &[3]);
    case("skip 1, below len - from: lands at 3 inside é", t(&["éé"]).iter_range(20, 2), &[1]);
    println!("-- reverse after the first next: a positive skip lowered to pos - from, a negative one raised to min(0, pos - to); no raise, pos being at or below to");
    case("repro 1 of :66: next(3) lowered to pos - from = 3, walk 3 from 3 to from = 0: ended", t(&["é", "abcd"]).iter_range(5, 0), &[0, 3]);
    case("same, next(1): walk 1, boundary", t(&["é", "abcd"]).iter_range(5, 0), &[0, 1]);
    case("same, next(2): walk 2 from 3 to 1 inside é", t(&["é", "abcd"]).iter_range(5, 0), &[0, 2]);
    case("same, next(-1), above pos - to = -2: walk -1 (forward 1)", t(&["é", "abcd"]).iter_range(5, 0), &[0, -1]);
    case("a first positive skip 3 walks from to = len = 6 to 3; pos reaches from, so next(0) ends", t(&["aéb", "c"]).iter_range(6, 0), &[3, 0]);
    println!("-- the cut at the range's bound measured from pos, where the reader stands (the range lowered into the document, no walk passes an end of it)");
    case("reverse before first, to = len: next(-2) raised to 0, no walk, cut at from = 3", t(&["aéb"]).iter_range(4, 3), &[-2]);
    case("same with from 1: no walk, cut at from = 1, a boundary", t(&["aéb"]).iter_range(4, 1), &[-2]);
    case("abé from 2, to = len: next(-1) raised to 0, no walk, cut at from = 2", t(&["abé"]).iter_range(4, 2), &[-1]);
    case("no walk past an end: the cut is at the bound", t(&["aéb"]).iter_range(4, 3), &[0]);
    println!("-- a range beyond the document: to lowered to len, so no skip walks past the end and the reader stays at pos");
    case("fwd to 6 lowered to len = 3: after next(0) pos = to, so next(2) and next(-2) end with no walk", t(&["éa"]).iter_range(0, 6), &[0, 2, -2]);
    case("same, next(-1) ends with no walk", t(&["éa"]).iter_range(0, 6), &[0, 2, -1]);
    println!("-- pos at or past the far end: no walk");
    case("aé to 1: pos 3 >= to, next(-1) walks nothing", t(&["aé"]).iter_range(0, 1), &[0, -1]);
    case("aé to 4 lowered to len = 3: pos 3 >= to, next(-1) walks nothing", t(&["aé"]).iter_range(0, 4), &[0, -1]);
    exhaustive();
}
