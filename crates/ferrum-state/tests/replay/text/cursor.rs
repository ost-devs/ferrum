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

/// `state.imp.016`: the row of `raw/improvements.jsonl` whose reference
/// (`docs/parity/ferrum-state/oracle/improvements/state.imp.016/patch`) replaces the arithmetic of `PartialTextCursor`'s
/// constructor and of its `next` (`mirrors/cm6/state/src/text.ts:481-509`), and `FlatPartial`'s with it. The partial
/// cursor follows the patch when the improvements file the run reads marks the row `adopted`, and cm6's lines
/// otherwise (`plan.md` "Improvement delta", step 3 item 2).
pub const ROW_CLIP: &str = "state.imp.016";

/// `FlatPartial` of the header: `PartialTextCursor` over a raw cursor.
pub struct Partial {
    pub cursor: Raw,
    pub pos: i64,
    pub from: i64,
    pub to: i64,
    pub value: Rc<[u16]>,
    pub done: bool,
    /// Whether `next` has been called: before it, a skip counts from `from` (forward) or `to` (backward).
    started: bool,
    /// Whether the cursor follows the patch of `ROW_CLIP`, which is then adopted.
    clip: bool,
}

impl Partial {
    /// cm6's constructor; with `clip` (`ROW_CLIP` adopted), `from` and `to` lowered to the document's length after
    /// they are computed, the direction and the starting `pos` still from the bounds as given (the patch's first hunk).
    pub fn new(toks: Rc<[Token]>, length: i64, start: i64, end: i64, clip: bool) -> Partial {
        let (mut from, mut to) = (start.min(end), start.max(end));
        if clip {
            from = from.min(length);
            to = to.min(length);
        }
        Partial {
            cursor: Raw::new(toks, if start > end { -1 } else { 1 }),
            pos: if start > end { length } else { 0 },
            from,
            to,
            value: Rc::from(&[][..]),
            done: false,
            started: false,
            clip,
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

    /// cm6's `next` (`text.ts:507-509`); with `clip`, the patch's second hunk on integers (every skip and position
    /// here is one): a negative skip raised to the distance back to the range in the cursor's direction, never above
    /// 0, and a positive one lowered to the distance left to the range's far end in that direction.
    pub fn next(&mut self, mut skip: i64) {
        self.started = true;
        let reverse = self.cursor.dir < 0;
        if !self.clip {
            if skip < 0 {
                skip = skip.max(self.from - self.pos);
            } else if skip > 0 {
                skip = skip.min(self.to - self.pos);
            }
        } else if skip < 0 {
            skip = skip.max(0.min(if reverse { self.pos - self.to } else { self.from - self.pos }));
        } else if skip > 0 {
            skip = skip.min(if reverse { self.pos - self.from } else { self.to - self.pos });
        }
        self.inner(skip, self.cursor.dir);
    }

    pub fn line_break(&self) -> bool {
        self.cursor.line_break && !self.value.is_empty()
    }

    /// Whether `next` has been called.
    pub fn started(&self) -> bool {
        self.started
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

/// `state.cm6.225.d2`: its condition for the replayer, a negative skip given to a partial cursor before its first
/// `next`, in a document that holds a character outside ASCII (cm6 moves such a cursor twice the distance to its range,
/// `mirrors/cm6/state/src/text.ts:490-493`, `:507-511`, and the landing in bytes is another place than in code units).
pub const ROW_DOUBLE_SKIP: &str = "state.cm6.225.d2";

/// `state.cm6.225.d3`: its condition for the replayer, a nonzero skip given to a reverse partial cursor after its
/// first `next`, in a document that holds a character outside ASCII (cm6 clips it by the forward bounds and raises it
/// by `pos - to`, `mirrors/cm6/state/src/text.ts:496`, `:508-509`: a distance measured on one side of the cursor is
/// walked on the other).
pub const ROW_REVERSE_SKIP: &str = "state.cm6.225.d3";

/// The partial cursor a skip given to `shadow` reaches: the cursor itself, or the one a line cursor wraps, which
/// passes its skip on unchanged (`LineCursor.next`, `mirrors/cm6/state/src/text.ts:527`; Q136).
fn partial(shadow: &Shadow) -> Option<&Partial> {
    match shadow {
        Shadow::Partial(c) => Some(c),
        Shadow::Lines(inner, ..) => partial(inner),
        Shadow::Raw(_) => None,
    }
}

/// Whether a step of a cursor meets the condition of `state.cm6.225.d2`.
pub fn double_skip(shadow: &Shadow, skip: i64, ascii: bool) -> bool {
    partial(shadow).is_some_and(|c| !c.started()) && skip < 0 && !ascii
}

/// Whether a step of a cursor meets the condition of `state.cm6.225.d3`.
pub fn reverse_skip(shadow: &Shadow, skip: i64, ascii: bool) -> bool {
    partial(shadow).is_some_and(|c| c.started() && c.cursor.dir < 0) && skip != 0 && !ascii
}

/// The row of `raw/decisions.jsonl` whose condition a step of a cursor meets, if any.
pub fn cursor_row(shadow: &Shadow, skip: i64, ascii: bool) -> Option<&'static str> {
    if double_skip(shadow, skip, ascii) {
        Some(ROW_DOUBLE_SKIP)
    } else if reverse_skip(shadow, skip, ascii) {
        Some(ROW_REVERSE_SKIP)
    } else {
        None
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
        assert_eq!(get(Shadow::Partial(Partial::new(d.clone(), 13, 3, 6, false))), "cde");
        assert_eq!(get(Shadow::Partial(Partial::new(d.clone(), 13, 0, 8, false))), "ab\ncde\n\n");
        assert_eq!(get(Shadow::Partial(Partial::new(d, 13, 3, 3, false))), "");
    }

    #[test]
    fn text_cursor_model_positions_and_backward_ranges() {
        // "one\ntwo": a forward partial cursor over 1..5 gives "ne", "\n", "t" and stands at 3, 4, 5
        let d = doc(&["one", "two"]);
        let mut p = Shadow::Partial(Partial::new(d.clone(), 7, 1, 5, false));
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
        let mut b = Shadow::Partial(Partial::new(d.clone(), 7, 5, 1, false));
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
    // reverse cursor; and the range clipped to the document. Each case runs the cursor plain (cm6's lines,
    // `mirrors/cm6/state/src/text.ts:481-509`) and patched. Where a fixture of chunk `text` holds the case, both
    // expected values are read from the files: the recorded output for the plain cursor, and for the patched one the
    // fixture's line of `fixtures/improved/state.imp.016.jsonl`, or the recorded output when the file has none (the
    // reference's run moved no other fixture).

    /// `[value, done, lineBreak]` of one step.
    type Step = (String, bool, bool);

    /// The UTF-16 length of a document of these lines.
    fn len16(lines: &[&str]) -> i64 {
        lines.iter().map(|l| l.encode_utf16().count() as i64).sum::<i64>() + lines.len() as i64 - 1
    }

    /// The steps of a partial cursor over `from..to` of the document given these skips, plain or under the patch.
    fn steps(lines: &[&str], from: i64, to: i64, skips: &[i64], clip: bool) -> Vec<Step> {
        let mut c = Partial::new(doc(lines), len16(lines), from, to, clip);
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
    /// cm6 recorded, the steps the reference gives, and whether the improved file holds it.
    struct Recorded {
        lines: Vec<String>,
        from: i64,
        to: i64,
        skips: Vec<i64>,
        plain: Vec<Step>,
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
            plain: recorded_steps(&f["output"]),
            patched: recorded_steps(improved.as_ref().map_or(&f["output"], |l| &l["output"])),
            improved: improved.is_some(),
        }
    }

    /// The cursor plain gives the fixture's recorded steps and patched those of the reference; `improved`: whether
    /// the reference moves the fixture.
    fn assert_fixture(id: &str, improved: bool) -> Recorded {
        let r = recorded(id);
        let lines: Vec<&str> = r.lines.iter().map(String::as_str).collect();
        assert_eq!(r.improved, improved, "{id}: in fixtures/improved/state.imp.016.jsonl");
        assert_eq!(steps(&lines, r.from, r.to, &r.skips, false), r.plain, "{id}: plain");
        assert_eq!(steps(&lines, r.from, r.to, &r.skips, true), r.patched, "{id}: under state.imp.016");
        r
    }

    #[test]
    fn partial_cursor_under_state_imp_016_raises_a_negative_skip_before_the_first_next() {
        // forward: `iterRange(2, 12).next(-5)` reads the range from 2, "e", where cm6 skips twice the distance to it
        // and reads "two" (F0869)
        let r = assert_fixture("F0869", true);
        assert_eq!((r.skips[0], r.plain[0].0.as_str(), r.patched[0].0.as_str()), (-5, "two", "e"));
        // reverse: on "aéb", `iterRange(6, 1).next(-2)` reads "éb", the range clipped to 1..3, where cm6 reads "aéb",
        // whose "a" lies before 1 (Q213, `docs/decisions/ferrum-state.md`: the patched value as cm6 under the patch
        // gave it, the plain one by cm6's lines: `from - pos` leaves the skip at -2, the raw cursor, at the end, reads
        // the whole line back, and the limit `pos - from`, raised by the skip to 4, keeps it whole)
        assert_eq!(steps(&["aéb"], 6, 1, &[-2], true), [("éb".to_string(), false, false)]);
        assert_eq!(steps(&["aéb"], 6, 1, &[-2], false), [("aéb".to_string(), false, false)]);
    }

    #[test]
    fn partial_cursor_under_state_imp_016_raises_a_negative_skip_after_the_first_next() {
        // forward, after `next(3)`: -2 and -5 are raised to `from - pos` as in cm6 (F0868, which the reference leaves)
        let r = assert_fixture("F0868", false);
        assert_eq!(r.skips[1..3], [-2, -5]);
        // reverse, after `next(2)`: -1 and -100, raised to `pos - to`, move back toward `to` inside the range, where
        // cm6 raises them to `from - pos` and adds `pos - to` (F0870)
        let r = assert_fixture("F0870", true);
        assert_eq!(r.skips[1..], [-1, -100]);
        assert_ne!(r.plain[1..], r.patched[1..]);
    }

    #[test]
    fn partial_cursor_under_state_imp_016_lowers_a_positive_skip_before_the_first_next() {
        // forward: `next(3)` from 2 is lowered to `to - pos` as in cm6 (F0868, which the reference leaves)
        let r = assert_fixture("F0868", false);
        assert_eq!(r.skips[0], 3);
        // reverse: a positive skip walks from `to` toward `from`, lowered to `pos - from`, where cm6 cancels it and
        // reads from the document's end (F0870's first step, F0872, F0873)
        let r = assert_fixture("F0870", true);
        assert_eq!((r.skips[0], r.plain[0].0.as_str(), r.patched[0].0.as_str()), (2, "four", "t"));
        assert_fixture("F0872", true);
        assert_fixture("F0873", true);
    }

    #[test]
    fn partial_cursor_under_state_imp_016_lowers_a_positive_skip_after_the_first_next() {
        // forward: 4 and 100 lowered to `to - pos` as in cm6 (F0868, which the reference leaves)
        let r = assert_fixture("F0868", false);
        assert_eq!(r.skips[3..5], [4, 100]);
        // reverse: lowered to `pos - from`, which on F0871's steps gives what cm6's `to - pos` gives (the reference
        // leaves it), and after F0873's first step the end, as in cm6
        let r = assert_fixture("F0871", false);
        assert_eq!(r.skips[1..3], [2, 1]);
        let r = assert_fixture("F0873", true);
        assert_eq!(
            (r.skips[1], &r.plain[1], &r.patched[1]),
            (1, &(String::new(), true, false), &(String::new(), true, false))
        );
    }

    #[test]
    fn partial_cursor_under_state_imp_016_clips_a_bound_beyond_the_document() {
        let end = || (String::new(), true, false);
        // on "ab", `iterRange(0, 6)` with 0, 2, -2: "ab", the end, the end, as `iterRange(0, 2)` gives; cm6 moves `pos`
        // past the document's end by the whole skip and reads "ab" again (`state.cm6.225.d1`; Q213)
        let ab = || ("ab".to_string(), false, false);
        // (the position each step stands at, from which the replayer converts the next skip, beside each step)
        let walk = |clip: bool| {
            let mut c = Partial::new(doc(&["ab"]), 2, 0, 6, clip);
            let mut got = Vec::new();
            for k in [0, 2, -2] {
                c.next(k);
                got.push(((s(&c.value), c.done, c.line_break()), c.start()));
            }
            got
        };
        let got = walk(true);
        assert_eq!(got.iter().map(|g| g.0.clone()).collect::<Vec<_>>(), [ab(), end(), end()]);
        assert!(got.iter().all(|g| g.1 <= 2), "no skip carries the cursor past the document's end: {got:?}");
        assert_eq!(steps(&["ab"], 0, 2, &[0, 2, -2], false), [ab(), end(), end()]);
        let got = walk(false);
        assert_eq!(got.iter().map(|g| g.0.clone()).collect::<Vec<_>>(), [ab(), end(), ab()]);
        assert!(got[1].1 > 2, "cm6's `pos` passes the document's end: {got:?}");
        // on "ab", `iterRange(3, 5)` with 0, -1: the end twice, the range clipped to 2..2; plain, cm6's lines give the
        // end twice too (`nextInner` walks the raw cursor to the end and the -1 is raised to `from - pos`, 0)
        assert_eq!(steps(&["ab"], 3, 5, &[0, -1], true), [end(), end()]);
        assert_eq!(steps(&["ab"], 3, 5, &[0, -1], false), [end(), end()]);
        // the reverse case, "aéb" with `iterRange(6, 1)`: the test of a negative skip before the first next
    }
}
