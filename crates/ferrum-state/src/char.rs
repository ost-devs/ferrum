//! Grapheme clusters and code points: cm6's `char.ts` (`mirrors/cm6/state/src/char.ts`), with the cluster rule of
//! `@marijn/find-cluster-break` 1.0.4 replaced by the extended grapheme clusters of UAX #29 (`unicode-segmentation`),
//! tailored as the improvement `state.imp.001` says (D2, D16). The Unicode version is the one of the
//! `unicode-segmentation` the build resolves: 17.0 for 1.13, which the repository's `Cargo.lock` holds; a build that
//! resolves a later 1.x gets the clusters of that version's Unicode (`design.md` §1, Q200).
//!
//! Every caller in the crate reaches the cluster rule through one private function, `cluster_break` (`design.md` §4).
//! Offsets are UTF-8 byte offsets into the string given (D1).

use unicode_segmentation::GraphemeCursor;

fn is_regional_indicator(c: char) -> bool {
    ('\u{1F1E6}'..='\u{1F1FF}').contains(&c)
}

const ZWJ: char = '\u{200D}';

/// The character that starts at byte `pos` of `s`, `pos` being a boundary before the end.
fn char_at(s: &str, pos: usize) -> char {
    match s[pos..].chars().next() {
        Some(c) => c,
        None => unreachable!("char_at is called before the end of the string"),
    }
}

/// The character that ends at byte `pos` of `s`, if any.
fn char_before(s: &str, pos: usize) -> Option<char> {
    s[..pos].chars().next_back()
}

/// Panics, as `str` slicing does (D1), when `pos` lies inside a character of `s`.
pub(crate) fn assert_char_boundary(s: &str, pos: usize) {
    if !s.is_char_boundary(pos) {
        panic!("Position {pos} is inside a character of the string");
    }
}

/// Whether the Grapheme_Cluster_Break of `c` is Control, CR or LF, the code points after which the tailoring of
/// `state.imp.001` lets a ZWJ break. `unicode-segmentation` does not export the property; it is read from the crate's
/// own rules instead: GB4 breaks after exactly those code points, and before an Extend code point (U+0301) every
/// other code point is joined by GB9, so the two agree for every `c` at the crate's Unicode version.
fn is_control(c: char) -> bool {
    const MARK: char = '\u{301}';
    let mut buf = [0u8; 6];
    let len = c.encode_utf8(&mut buf).len();
    MARK.encode_utf8(&mut buf[len..]);
    let Ok(probe) = std::str::from_utf8(&buf[..len + MARK.len_utf8()]) else {
        unreachable!("two encoded characters are UTF-8")
    };
    is_uax_boundary(probe, len)
}

/// Whether UAX #29 puts an extended grapheme cluster boundary at `i` of `s`, `0 < i < s.len()` on a `char` boundary.
/// The whole string is the cursor's one chunk, starting at 0, so it never asks for more context.
fn is_uax_boundary(s: &str, i: usize) -> bool {
    match GraphemeCursor::new(i, s.len(), true).is_boundary(s, 0) {
        Ok(is_boundary) => is_boundary,
        Err(e) => unreachable!("a cursor given the whole string asks for nothing more: {e:?}"),
    }
}

/// The tailoring of `state.imp.001`: a ZWJ is not separated from the code point after it unless that code point's
/// Grapheme_Cluster_Break is Control, CR or LF, so that the ZWJ conjuncts of Sinhala and Kannada stay one cluster.
fn zwj_joins(prev: char, next: char) -> bool {
    prev == ZWJ && !is_control(next)
}

/// Whether `i`, strictly inside `s` with `prev` before it and `next` after it, is a break when extending characters
/// are not included: a position stays joined only where the tailored rule joins it and the two sides are CR and LF,
/// or one of them is a ZWJ, or both are regional indicators; every other position is a step of one code point.
fn breaks_without_extending(s: &str, i: usize, prev: char, next: char) -> bool {
    let kept = prev == '\r' && next == '\n'
        || prev == ZWJ
        || next == ZWJ
        || is_regional_indicator(prev) && is_regional_indicator(next);
    !kept || !zwj_joins(prev, next) && is_uax_boundary(s, i)
}

/// The cluster rule, the one function every caller in the crate reaches it through (`design.md` §4): the extended
/// grapheme clusters of UAX #29 over the whole of `s`, tailored at a ZWJ, as the reference of `state.imp.001` runs it
/// (`docs/parity/ferrum-state/oracle/improvements/state.imp.001/patch`). The result is the first break strictly after
/// `pos` (forward) or strictly before it (backward); the ends of `s` are always breaks, so `pos` itself is the result
/// only at the end it walks toward. `pos` is a `char` boundary of `s`, at most its length.
///
/// The cursor examines no more than the rules need around the positions it passes: the cluster it walks through, and
/// back over a run of regional indicators, an `Extend*` before a ZWJ or an Indic conjunct where a rule looks back.
pub(crate) fn cluster_break(s: &str, pos: usize, forward: bool, include_extending: bool) -> usize {
    if !include_extending {
        return if forward { next_break_without_extending(s, pos) } else { prev_break_without_extending(s, pos) };
    }
    let mut cursor = GraphemeCursor::new(pos, s.len(), true);
    loop {
        let found = if forward { cursor.next_boundary(s, 0) } else { cursor.prev_boundary(s, 0) };
        match found {
            // a boundary the tailoring removes is passed, and the cursor walks on from it
            Ok(Some(b)) if !removed_by_tailoring(s, b) => return b,
            Ok(Some(_)) => {}
            Ok(None) => return pos,
            Err(e) => unreachable!("a cursor given the whole string asks for nothing more: {e:?}"),
        }
    }
}

/// Whether the boundary `b` of UAX #29 is one the tailoring removes: a ZWJ before it and no control after it. The
/// ends of `s` stay breaks.
fn removed_by_tailoring(s: &str, b: usize) -> bool {
    b < s.len() && char_before(s, b).is_some_and(|prev| zwj_joins(prev, char_at(s, b)))
}

/// The forward walk with `include_extending` false: one code point at a time, to the first break.
fn next_break_without_extending(s: &str, pos: usize) -> usize {
    if pos == s.len() {
        return pos;
    }
    let mut prev = char_at(s, pos);
    let mut i = pos + prev.len_utf8();
    while i < s.len() {
        let next = char_at(s, i);
        if breaks_without_extending(s, i, prev, next) {
            return i;
        }
        prev = next;
        i += next.len_utf8();
    }
    i
}

/// The backward walk with `include_extending` false: one code point at a time, to the first break.
fn prev_break_without_extending(s: &str, pos: usize) -> usize {
    let Some(mut next) = char_before(s, pos) else { return pos };
    let mut i = pos - next.len_utf8();
    while let Some(prev) = char_before(s, i) {
        if breaks_without_extending(s, i, prev, next) {
            return i;
        }
        next = prev;
        i -= prev.len_utf8();
    }
    i
}

/// The next grapheme cluster break after `pos` (forward) or before it (backward), or `pos` itself when the string
/// has no further break in that direction. The clusters are the extended grapheme clusters of UAX #29 at Unicode 17.0,
/// the Unicode version of `unicode-segmentation` 1.13, which the repository's `Cargo.lock` holds; a build that resolves
/// a later 1.x gets the clusters of that version's Unicode. A zero-width joiner stays with the character after it
/// unless that character is a control, CR or LF.
/// With `include_extending` false the step is one code point, except inside CR LF, next to a zero-width joiner and
/// between the two halves of a flag, where the cluster rule joins. cm6's defaults, which the caller writes (D14):
/// `forward` true, `include_extending` true.
///
/// # Panics
///
/// With `Position <pos> is beyond the end of a string of length <len>` when `pos` is greater than the length of `s`
/// (`state.cm6.212.d1`); with `Position <pos> is inside a character of the string` when `pos` is not on a `char`
/// boundary (D1).
///
/// cm6: findClusterBreak
/// cm6 deviation: a `pos` beyond the end of `s` panics where cm6 returns a number computed from `NaN`, see state.cm6.212.d1
/// cm6 deviation: with `include_extending` true, breaks fall between UAX #29 extended grapheme clusters, so a Hangul syllable written in jamo, an Indic conjunct, a Prepend character with what follows, a tag-sequence flag, an ideographic variant and CR LF each stay one cluster where cm6 splits them, and a mark after a control or tab, a zero-width joiner after a control, CR, LF or tab, and a control after a zero-width joiner are each a cluster of their own where cm6 joins them; with `include_extending` false, CR LF is one step where cm6 takes two, and a zero-width joiner after a control, CR, LF or tab, and a control after a zero-width joiner, are each a step of their own where cm6 joins them, see state.imp.001
pub fn find_cluster_break(s: &str, pos: usize, forward: bool, include_extending: bool) -> usize {
    if pos > s.len() {
        // cm6 computes a number from `NaN` here (`state.cm6.212.d1`)
        panic!("Position {pos} is beyond the end of a string of length {}", s.len());
    }
    assert_char_boundary(s, pos);
    cluster_break(s, pos, forward, include_extending)
}

/// The character starting at byte `pos` of `s`; `None` at or beyond the end, where cm6 gives `NaN` (`design.md` §2).
///
/// # Panics
///
/// With `Position <pos> is inside a character of the string` when `pos` is inside a character (D1).
///
/// cm6: codePointAt
pub fn code_point_at(s: &str, pos: usize) -> Option<char> {
    if pos >= s.len() {
        return None;
    }
    assert_char_boundary(s, pos);
    Some(char_at(s, pos))
}

/// The number of positions a character takes in a string: its UTF-8 length (D1, `design.md` §2).
///
/// cm6: codePointSize
pub fn code_point_size(c: char) -> usize {
    c.len_utf8()
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Grapheme_Cluster_Break Control, CR and LF of `GraphemeBreakProperty.txt` 17.0.0, as the reference of
    /// `state.imp.001` lists them (`docs/parity/ferrum-state/oracle/improvements/state.imp.001/patch`, `controlRanges`).
    const CONTROL_RANGES: [(u32, u32); 17] = [
        (0x0, 0x1F),
        (0x7F, 0x9F),
        (0xAD, 0xAD),
        (0x61C, 0x61C),
        (0x180E, 0x180E),
        (0x200B, 0x200B),
        (0x200E, 0x200F),
        (0x2028, 0x202E),
        (0x2060, 0x206F),
        (0xFEFF, 0xFEFF),
        (0xFFF0, 0xFFFB),
        (0x13430, 0x1343F),
        (0x1BCA0, 0x1BCA3),
        (0x1D173, 0x1D17A),
        (0xE0000, 0xE001F),
        (0xE0080, 0xE00FF),
        (0xE01F0, 0xE0FFF),
    ];

    /// The property read from the crate's rules against the reference's table, for every scalar value.
    #[test]
    fn is_control_is_the_references_table() {
        let differ: Vec<u32> = (0..=0x10FFFF)
            .filter_map(char::from_u32)
            .filter(|&c| is_control(c) != CONTROL_RANGES.iter().any(|&(f, t)| (f..=t).contains(&(c as u32))))
            .map(|c| c as u32)
            .collect();
        assert!(
            differ.is_empty(),
            "{} code points differ, the first {:X?}",
            differ.len(),
            &differ[..differ.len().min(10)]
        );
    }
}
