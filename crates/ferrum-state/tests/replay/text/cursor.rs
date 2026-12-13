//! cm6's three text cursors restated in UTF-16 code units over the lines of a document: `FlatRaw` and `FlatPartial` of
//! the header of `docs/parity/ferrum-state/oracle/cm6/text/interp.ts` (cm6's `RawTextCursor` and `PartialTextCursor`,
//! `mirrors/cm6/state/src/text.ts:381`, `:476`, flattened to a list of lines and breaks), and `LineCursor` as cm6 writes
//! it (`text.ts:518`).
//!
//! The replayer runs one beside every iterator of Ferrum, fed the program's own skips, for two things: the position the
//! iterator stands at in cm6's unit, from which a skip (a distance) is converted through the document
//! (`docs/parity/ferrum-state/plan.md` "Positions", rule 9); and the `want` side of `check.rawCursor` and
//! `check.partialCursor`, which the header defines as these flat cursors.

use std::rc::Rc;

/// A line of the document in UTF-16 code units, or the break between two lines (`None`).
pub type Token = Option<Rc<[u16]>>;

/// The tokens of a document: its lines with a break between consecutive ones.
pub fn tokens(lines: &[Rc<[u16]>]) -> Rc<[Token]> {
    let mut out = Vec::with_capacity(lines.len() * 2);
    for (i, l) in lines.iter().enumerate() {
        if i > 0 {
            out.push(None);
        }
        out.push(Some(l.clone()));
    }
    out.into()
}

/// `String.prototype.slice(start, end)` on code units, with JavaScript's negative and missing bounds.
fn js_slice(s: &[u16], start: i64, end: Option<i64>) -> Rc<[u16]> {
    let len = s.len() as i64;
    let rel = |x: i64| if x < 0 { (len + x).max(0) } else { x.min(len) };
    let from = rel(start);
    let to = end.map_or(len, rel).max(from);
    Rc::from(&s[from as usize..to as usize])
}

/// `FlatRaw` of the header: `RawTextCursor` on the list of tokens.
pub struct Raw {
    toks: Rc<[Token]>,
    /// `pre[k]`: the position before token `k`, a break counting one.
    pre: Rc<[i64]>,
    k: usize,
    pub dir: i64,
    pub value: Rc<[u16]>,
    pub done: bool,
    pub line_break: bool,
}

impl Raw {
    pub fn new(toks: Rc<[Token]>, dir: i64) -> Raw {
        let mut pre = Vec::with_capacity(toks.len() + 1);
        pre.push(0);
        let mut at = 0;
        for t in toks.iter() {
            at += t.as_ref().map_or(1, |l| l.len() as i64);
            pre.push(at);
        }
        let k = if dir > 0 { 0 } else { toks.len() };
        Raw { toks, pre: pre.into(), k, dir, value: Rc::from(&[][..]), done: false, line_break: false }
    }

    /// The position the cursor stands at: the end, in its direction, of the string it last returned.
    pub fn pos(&self) -> i64 {
        self.pre[self.k]
    }

    fn inner(&mut self, mut skip: i64, dir: i64) {
        self.done = false;
        self.line_break = false;
        loop {
            if self.k == if dir > 0 { self.toks.len() } else { 0 } {
                self.done = true;
                self.value = Rc::from(&[][..]);
                return;
            }
            let t = self.toks[if dir > 0 { self.k } else { self.k - 1 }].clone();
            self.k = (self.k as i64 + dir) as usize;
            match t {
                None => {
                    if skip == 0 {
                        self.line_break = true;
                        self.value = Rc::from(&[u16::from(b'\n')][..]);
                        return;
                    }
                    skip -= 1;
                }
                Some(t) => {
                    let len = t.len() as i64;
                    if len > skip.max(0) {
                        self.value = if skip == 0 {
                            t
                        } else if dir > 0 {
                            js_slice(&t, skip, None)
                        } else {
                            js_slice(&t, 0, Some(len - skip))
                        };
                        return;
                    }
                    skip -= len;
                }
            }
        }
    }

    pub fn next(&mut self, mut skip: i64) {
        if skip < 0 {
            self.inner(-skip, -self.dir);
            skip = self.value.len() as i64;
        }
        self.inner(skip, self.dir);
    }
}

/// `FlatPartial` of the header: `PartialTextCursor` over a raw cursor, with the arithmetic of its constructor and of its
/// `next` (`mirrors/cm6/state/src/text.ts:481-509`) as the adopted row `state.imp.016` of `raw/improvements.jsonl`
/// replaces it (its reference, `docs/parity/ferrum-state/oracle/improvements/state.imp.016/patch`, patches
/// `FlatPartial` with `PartialTextCursor`; `plan.md` "Improvement delta", step 3 item 2).
pub struct Partial {
    pub cursor: Raw,
    pub pos: i64,
    pub from: i64,
    pub to: i64,
    pub value: Rc<[u16]>,
    pub done: bool,
    /// Whether `next` has been called: before it, a skip counts from `from` (forward) or `to` (backward).
    started: bool,
}

impl Partial {
    /// cm6's constructor under the patch's first hunk: `from` and `to` lowered to the document's length after they are
    /// computed, the direction and the starting `pos` still from the bounds as given.
    pub fn new(toks: Rc<[Token]>, length: i64, start: i64, end: i64) -> Partial {
        let (from, to) = (start.min(end).min(length), start.max(end).min(length));
        Partial {
            cursor: Raw::new(toks, if start > end { -1 } else { 1 }),
            pos: if start > end { length } else { 0 },
            from,
            to,
            value: Rc::from(&[][..]),
            done: false,
            started: false,
        }
    }

    fn inner(&mut self, mut skip: i64, dir: i64) {
        if if dir < 0 { self.pos <= self.from } else { self.pos >= self.to } {
            self.value = Rc::from(&[][..]);
            self.done = true;
            return;
        }
        skip += 0.max(if dir < 0 { self.pos - self.to } else { self.from - self.pos });
        let mut limit = if dir < 0 { self.pos - self.from } else { self.to - self.pos };
        if skip > limit {
            skip = limit;
        }
        limit -= skip;
        self.cursor.next(skip);
        let value = self.cursor.value.clone();
        let len = value.len() as i64;
        self.pos += (len + skip) * dir;
        self.value = if len <= limit {
            value
        } else if dir < 0 {
            js_slice(&value, len - limit, None)
        } else {
            js_slice(&value, 0, Some(limit))
        };
        self.done = self.value.is_empty();
    }

    /// cm6's `next` (`text.ts:507-509`) under the patch's second hunk on integers (every skip and position here is
    /// one): a negative skip raised to the distance back to the range in the cursor's direction, never above 0, and a
    /// positive one lowered to the distance left to the range's far end in that direction.
    pub fn next(&mut self, mut skip: i64) {
        self.started = true;
        let reverse = self.cursor.dir < 0;
        if skip < 0 {
            skip = skip.max(0.min(if reverse { self.pos - self.to } else { self.from - self.pos }));
        } else if skip > 0 {
            skip = skip.min(if reverse { self.pos - self.from } else { self.to - self.pos });
        }
        self.inner(skip, self.cursor.dir);
    }

    pub fn line_break(&self) -> bool {
        self.cursor.line_break && !self.value.is_empty()
    }

    /// The position a skip counts from: `pos`, or before the first `next` the start of the range in its direction.
    pub fn start(&self) -> i64 {
        if self.started {
            self.pos
        } else if self.cursor.dir > 0 {
            self.from
        } else {
            self.to
        }
    }
}

/// One of cm6's three cursors.
pub enum Shadow {
    Raw(Raw),
    Partial(Partial),
    /// `LineCursor` over its inner cursor, with `afterBreak`.
    Lines(Box<Shadow>, bool, Rc<[u16]>, bool),
}

impl Shadow {
    pub fn lines(inner: Shadow) -> Shadow {
        Shadow::Lines(Box::new(inner), true, Rc::from(&[][..]), false)
    }

    /// The direction the cursor walks in: 1 or -1.
    pub fn dir(&self) -> i64 {
        match self {
            Shadow::Raw(r) => r.dir,
            Shadow::Partial(p) => p.cursor.dir,
            Shadow::Lines(inner, ..) => inner.dir(),
        }
    }

    /// The position, in UTF-16 code units of the document, from which the next skip counts.
    pub fn start(&self) -> i64 {
        match self {
            Shadow::Raw(r) => r.pos(),
            Shadow::Partial(p) => p.start(),
            Shadow::Lines(inner, ..) => inner.start(),
        }
    }

    pub fn value(&self) -> Rc<[u16]> {
        match self {
            Shadow::Raw(r) => r.value.clone(),
            Shadow::Partial(p) => p.value.clone(),
            Shadow::Lines(_, _, v, _) => v.clone(),
        }
    }

    pub fn done(&self) -> bool {
        match self {
            Shadow::Raw(r) => r.done,
            Shadow::Partial(p) => p.done,
            Shadow::Lines(_, _, _, d) => *d,
        }
    }

    pub fn line_break(&self) -> bool {
        match self {
            Shadow::Raw(r) => r.line_break,
            Shadow::Partial(p) => p.line_break(),
            Shadow::Lines(..) => false,
        }
    }

    pub fn next(&mut self, skip: i64) {
        match self {
            Shadow::Raw(r) => r.next(skip),
            Shadow::Partial(p) => p.next(skip),
            Shadow::Lines(inner, after_break, value, done) => {
                inner.next(skip);
                let (d, lb, v) = (inner.done(), inner.line_break(), inner.value());
                if d && *after_break {
                    *value = Rc::from(&[][..]);
                    *after_break = false;
                } else if d {
                    *done = true;
                    *value = Rc::from(&[][..]);
                } else if lb {
                    if *after_break {
                        *value = Rc::from(&[][..]);
                    } else {
                        *after_break = true;
                        self.next(0);
                    }
                } else {
                    *value = v;
                    *after_break = false;
                }
            }
        }
    }
}

// The cursors on literal documents, against the values cm6's tests give (`mirrors/cm6/state/test/test-text.ts`).
#[cfg(test)]
mod tests {
    use super::*;

    fn doc(lines: &[&str]) -> Rc<[Token]> {
        let lines: Vec<Rc<[u16]>> = lines.iter().map(|l| l.encode_utf16().collect::<Vec<u16>>().into()).collect();
        tokens(&lines)
    }

    fn s(v: &[u16]) -> String {
        String::from_utf16_lossy(v)
    }

    #[test]
    fn text_cursor_model_negative_skips_as_test_text_19() {
        // `allows negative skip values in iteration`
        let mut r = Raw::new(doc(&["one", "two", "three", "four"]), 1);
        let mut got = Vec::new();
        for k in [12, -12, 12, -1000] {
            r.next(k);
            got.push(s(&r.value));
        }
        assert_eq!(got, ["e", "ne", "our", "one"]);
    }

    #[test]
    fn text_cursor_model_lines_as_test_text_23() {
        // `can iterate over lines`: get(2, 3) is the range from line 2's start to line 2's end
        let d = doc(&["ab", "cde", "", "", "f", "", "g"]);
        let get = |inner: Shadow| {
            let mut c = Shadow::lines(inner);
            let mut out = Vec::new();
            loop {
                c.next(0);
                if c.done() {
                    break;
                }
                out.push(s(&c.value()));
            }
            out.join("\n")
        };
        assert_eq!(get(Shadow::Raw(Raw::new(d.clone(), 1))), "ab\ncde\n\n\nf\n\ng");
        assert_eq!(get(Shadow::Partial(Partial::new(d.clone(), 13, 3, 6))), "cde");
        assert_eq!(get(Shadow::Partial(Partial::new(d.clone(), 13, 0, 8))), "ab\ncde\n\n");
        assert_eq!(get(Shadow::Partial(Partial::new(d, 13, 3, 3))), "");
    }

    #[test]
    fn text_cursor_model_positions_and_backward_ranges() {
        // "one\ntwo": a forward partial cursor over 1..5 gives "ne", "\n", "t" and stands at 3, 4, 5
        let d = doc(&["one", "two"]);
        let mut p = Shadow::Partial(Partial::new(d.clone(), 7, 1, 5));
        assert_eq!(p.start(), 1);
        let mut got = Vec::new();
        for _ in 0..4 {
            p.next(0);
            got.push((s(&p.value()), p.line_break(), p.done(), p.start()));
        }
        assert_eq!(
            got,
            [
                ("ne".to_string(), false, false, 3),
                ("\n".to_string(), true, false, 4),
                ("t".to_string(), false, false, 7),
                (String::new(), false, true, 7)
            ]
        );
        // backward over 5..1: "t", "\n", "ne"
        let mut b = Shadow::Partial(Partial::new(d.clone(), 7, 5, 1));
        assert_eq!((b.dir(), b.start()), (-1, 5));
        let mut got = Vec::new();
        for _ in 0..3 {
            b.next(0);
            got.push(s(&b.value()));
        }
        assert_eq!(got, ["t", "\n", "ne"]);
        // a raw backward cursor starts at the end
        let r = Shadow::Raw(Raw::new(d, -1));
        assert_eq!(r.start(), 7);
    }

    // ---- the partial cursor under `state.imp.016` ----------------------------------------------------------------
    //
    // One test per clause of the row's patch (`docs/parity/ferrum-state/oracle/improvements/state.imp.016/patch`): a
    // negative skip raised and a positive one lowered, each before and after the first `next`, on a forward and a
    // reverse cursor; and the range clipped to the document. Where a fixture of chunk `text` holds the case, the
    // expected value is read from the files: the fixture's line of `fixtures/improved/state.imp.016.jsonl`, or the
    // recorded output when the file has none (the reference's run moved no other fixture).

    /// `[value, done, lineBreak]` of one step.
    type Step = (String, bool, bool);

    /// The UTF-16 length of a document of these lines.
    fn len16(lines: &[&str]) -> i64 {
        lines.iter().map(|l| l.encode_utf16().count() as i64).sum::<i64>() + lines.len() as i64 - 1
    }

    /// The steps of a partial cursor over `from..to` of the document given these skips.
    fn steps(lines: &[&str], from: i64, to: i64, skips: &[i64]) -> Vec<Step> {
        let mut c = Partial::new(doc(lines), len16(lines), from, to);
        skips
            .iter()
            .map(|&k| {
                c.next(k);
                (s(&c.value), c.done, c.line_break())
            })
            .collect()
    }

    fn fixtures_dir() -> std::path::PathBuf {
        std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../docs/parity/ferrum-state/fixtures")
    }

    /// The line of a JSON Lines file whose `id` is `id`, if any.
    fn line_of(file: &std::path::Path, id: &str) -> Option<serde_json::Value> {
        let text = std::fs::read_to_string(file).unwrap_or_else(|e| panic!("cannot read {}: {e}", file.display()));
        let key = format!(r#""id":"{id}""#);
        text.lines()
            .filter(|l| l.contains(&key))
            .map(|l| serde_json::from_str::<serde_json::Value>(l).expect("a fixture line is JSON"))
            .find(|v| v["id"] == id)
    }

    fn recorded_steps(output: &serde_json::Value) -> Vec<Step> {
        output["ok"]
            .as_array()
            .expect("an `iter.steps` output is an array")
            .iter()
            .map(|x| {
                let value = x["value"].as_str().expect("a value written as a string").to_string();
                (value, x["done"].as_bool().expect("done"), x["lineBreak"].as_bool().expect("lineBreak"))
            })
            .collect()
    }

    /// A fixture `text:<id>`, `iter.steps` of `text.iterRange` on `text.of`: its lines, bounds and skips, the steps
    /// the reference gives, and whether the improved file holds it.
    struct Recorded {
        lines: Vec<String>,
        from: i64,
        to: i64,
        skips: Vec<i64>,
        patched: Vec<Step>,
        improved: bool,
    }

    fn recorded(id: &str) -> Recorded {
        let f = line_of(&fixtures_dir().join("text.jsonl"), id).unwrap_or_else(|| panic!("text:{id} is a fixture"));
        let (input, it) = (&f["input"], &f["input"]["it"]);
        assert_eq!((input["op"].as_str(), it["op"].as_str()), (Some("iter.steps"), Some("text.iterRange")), "{id}");
        let lines = it["doc"]["lines"].as_array().expect("text.of's lines");
        let improved = line_of(&fixtures_dir().join("improved").join("state.imp.016.jsonl"), id);
        Recorded {
            lines: lines.iter().map(|l| l.as_str().expect("a line").to_string()).collect(),
            from: it["from"].as_i64().expect("an integer from"),
            to: it["to"].as_i64().expect("an integer to"),
            skips: input["skips"].as_array().expect("skips").iter().map(|k| k.as_i64().expect("a skip")).collect(),
            patched: recorded_steps(improved.as_ref().map_or(&f["output"], |l| &l["output"])),
            improved: improved.is_some(),
        }
    }

    /// The cursor gives the steps of the reference; `improved`: whether the reference moves the fixture.
    fn assert_fixture(id: &str, improved: bool) -> Recorded {
        let r = recorded(id);
        let lines: Vec<&str> = r.lines.iter().map(String::as_str).collect();
        assert_eq!(r.improved, improved, "{id}: in fixtures/improved/state.imp.016.jsonl");
        assert_eq!(steps(&lines, r.from, r.to, &r.skips), r.patched, "{id}: under state.imp.016");
        r
    }

    #[test]
    fn partial_cursor_under_state_imp_016_raises_a_negative_skip_before_the_first_next() {
        // forward: `iterRange(2, 12).next(-5)` reads the range from 2, "e" (F0869; cm6 skips twice the distance to it)
        let r = assert_fixture("F0869", true);
        assert_eq!((r.skips[0], r.patched[0].0.as_str()), (-5, "e"));
        // reverse: on "aéb", `iterRange(6, 1).next(-2)` reads "éb", the range clipped to 1..3 (Q213,
        // `docs/decisions/ferrum-state.md`: the value as cm6 under the patch gave it)
        assert_eq!(steps(&["aéb"], 6, 1, &[-2]), [("éb".to_string(), false, false)]);
    }

    #[test]
    fn partial_cursor_under_state_imp_016_raises_a_negative_skip_after_the_first_next() {
        // forward, after `next(3)`: -2 and -5 are raised to `from - pos` as in cm6 (F0868, which the reference leaves)
        let r = assert_fixture("F0868", false);
        assert_eq!(r.skips[1..3], [-2, -5]);
        // reverse, after `next(2)`: -1 and -100, raised to `pos - to`, move back toward `to` inside the range (F0870)
        let r = assert_fixture("F0870", true);
        assert_eq!(r.skips[1..], [-1, -100]);
    }

    #[test]
    fn partial_cursor_under_state_imp_016_lowers_a_positive_skip_before_the_first_next() {
        // forward: `next(3)` from 2 is lowered to `to - pos` as in cm6 (F0868, which the reference leaves)
        let r = assert_fixture("F0868", false);
        assert_eq!(r.skips[0], 3);
        // reverse: a positive skip walks from `to` toward `from`, lowered to `pos - from` (F0870's first step, F0872,
        // F0873)
        let r = assert_fixture("F0870", true);
        assert_eq!((r.skips[0], r.patched[0].0.as_str()), (2, "t"));
        assert_fixture("F0872", true);
        assert_fixture("F0873", true);
    }

    #[test]
    fn partial_cursor_under_state_imp_016_lowers_a_positive_skip_after_the_first_next() {
        // forward: 4 and 100 lowered to `to - pos` as in cm6 (F0868, which the reference leaves)
        let r = assert_fixture("F0868", false);
        assert_eq!(r.skips[3..5], [4, 100]);
        // reverse: lowered to `pos - from` (F0871, which the reference leaves), and after F0873's first step the end
        let r = assert_fixture("F0871", false);
        assert_eq!(r.skips[1..3], [2, 1]);
        let r = assert_fixture("F0873", true);
        assert_eq!((r.skips[1], &r.patched[1]), (1, &(String::new(), true, false)));
    }

    #[test]
    fn partial_cursor_under_state_imp_016_clips_a_bound_beyond_the_document() {
        let end = || (String::new(), true, false);
        // on "ab", `iterRange(0, 6)` with 0, 2, -2: "ab", the end, the end, as `iterRange(0, 2)` gives
        // (`state.cm6.225.d1`; Q213)
        let ab = || ("ab".to_string(), false, false);
        // (the position each step stands at, from which the replayer converts the next skip, beside each step)
        let mut c = Partial::new(doc(&["ab"]), 2, 0, 6);
        let mut got = Vec::new();
        for k in [0, 2, -2] {
            c.next(k);
            got.push(((s(&c.value), c.done, c.line_break()), c.start()));
        }
        assert_eq!(got.iter().map(|g| g.0.clone()).collect::<Vec<_>>(), [ab(), end(), end()]);
        assert!(got.iter().all(|g| g.1 <= 2), "no skip carries the cursor past the document's end: {got:?}");
        assert_eq!(steps(&["ab"], 0, 2, &[0, 2, -2]), [ab(), end(), end()]);
        // on "ab", `iterRange(3, 5)` with 0, -1: the end twice, the range clipped to 2..2
        assert_eq!(steps(&["ab"], 3, 5, &[0, -1]), [end(), end()]);
        // the reverse case, "aéb" with `iterRange(6, 1)`: the test of a negative skip before the first next
    }
}
