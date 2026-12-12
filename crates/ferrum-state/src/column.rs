//! Columns: cm6's `column.ts` (`mirrors/cm6/state/src/column.ts`). Offsets are UTF-8 byte offsets into the string
//! given (D1); a column counts grapheme clusters, a tab advancing to the next multiple of the tab size.

use crate::char::{assert_char_boundary, cluster_break};

/// cm6 computes with `NaN` from a tab size of 0 (`n % 0`); Ferrum panics at the call (`state.cm6.216.d1`).
fn assert_tab_size(tab_size: usize) {
    if tab_size == 0 {
        panic!("Invalid tab size 0");
    }
}

/// The column at byte offset `to` of `string`, counting grapheme clusters and expanding tabs to `tab_size`. cm6's
/// default for `to` is the length of `string`, which the caller writes (D14).
///
/// # Panics
///
/// With `Invalid tab size 0` when `tab_size` is 0, whatever `string` holds (`state.cm6.216.d1`); with
/// `Position <pos> is inside a character of the string` when `to` is inside a character (D1); with
/// `A column cannot be larger than isize::MAX` at the step where the column would pass `isize::MAX`: a tab adds up
/// to `tab_size` columns, so `k` tabs before `to` reach it with a `tab_size` of about `isize::MAX / k`, 2^20 tabs
/// with a `tab_size` of 2^44 among them (`state.cm6.216.d2`).
///
/// cm6: countColumn
/// cm6 deviation: a `tab_size` of 0 panics where cm6 computes with `NaN`, see state.cm6.216.d1
/// cm6 deviation: a column above `isize::MAX` panics where cm6 returns a number, see state.cm6.216.d2
/// cm6 deviation: a column is a UAX #29 extended grapheme cluster, so a Hangul syllable written in jamo, an Indic conjunct, a tag-sequence flag or CR LF counts one column where cm6 counts several, and a mark after a control other than a tab counts a column of its own where cm6 counts it with the control, see state.imp.001
pub fn count_column(string: &str, tab_size: usize, to: usize) -> usize {
    assert_tab_size(tab_size);
    if to <= string.len() {
        assert_char_boundary(string, to);
    }
    let mut n: usize = 0;
    let mut i = 0;
    while i < to && i < string.len() {
        // `n` is at most `isize::MAX` before each step, so a step that would pass it is caught whether or not the sum
        // overflows `usize` (`state.cm6.216.d2`)
        let step = if string.as_bytes()[i] == b'\t' {
            i += 1;
            tab_size - (n % tab_size)
        } else {
            i = cluster_break(string, i, true, true);
            1
        };
        n = match n.checked_add(step) {
            Some(sum) if sum <= isize::MAX as usize => sum,
            _ => panic!("A column cannot be larger than isize::MAX"),
        };
    }
    n
}

/// The walk of cm6's `findColumn` (`column.ts:24`): the offset of column `col`, or `None` where cm6 leaves the loop
/// to return -1 or the length.
fn find_column_inner(string: &str, col: usize, tab_size: usize) -> Option<usize> {
    assert_tab_size(tab_size);
    let (mut i, mut n) = (0, 0usize);
    loop {
        if n >= col {
            return Some(i);
        }
        if i == string.len() {
            return None;
        }
        // the column is only compared with `col`, so a sum that saturates at `usize::MAX` is at least every `col`
        // and gives cm6's result (`state.cm6.216.d2`)
        n = n.saturating_add(if string.as_bytes()[i] == b'\t' { tab_size - (n % tab_size) } else { 1 });
        i = cluster_break(string, i, true, true);
    }
}

/// The byte offset in `string` of column `col`, counting as [`count_column`] does. When the string is too short to
/// reach the column, the result is the string's length. The form that tells "not reached" is [`try_find_column`]
/// (N13).
///
/// # Panics
///
/// With `Invalid tab size 0` when `tab_size` is 0, whatever `string` holds (`state.cm6.216.d1`).
///
/// cm6: findColumn
/// cm6 deviation: a `tab_size` of 0 panics where cm6 computes with `NaN`, see state.cm6.216.d1
/// cm6 deviation: columns are UAX #29 extended grapheme clusters, so the offset never falls inside a Hangul syllable written in jamo, an Indic conjunct, a tag-sequence flag or CR LF, where cm6's can, and a mark or a zero-width joiner after a tab, or a mark after another control, starts a column of its own where cm6 counts it with the tab or control, see state.imp.001
pub fn find_column(string: &str, col: usize, tab_size: usize) -> usize {
    find_column_inner(string, col, tab_size).unwrap_or(string.len())
}

/// The byte offset in `string` of column `col`, as [`find_column`] gives it; `None` when the string is too short to
/// reach the column (cm6's `-1` with `strict` true).
///
/// # Panics
///
/// With `Invalid tab size 0` when `tab_size` is 0, whatever `string` holds (`state.cm6.216.d1`).
///
/// ferrum-only: cm6's overload findColumn(string, col, tabSize, true), which can give -1, see N13
/// cm6 deviation: a `tab_size` of 0 panics where cm6 computes with `NaN`, see state.cm6.216.d1
/// cm6 deviation: columns are UAX #29 extended grapheme clusters, so an offset found never falls inside a Hangul syllable written in jamo, an Indic conjunct, a tag-sequence flag or CR LF, where cm6's can, and a mark or a zero-width joiner after a tab, or a mark after another control, starts a column of its own where cm6 counts it with the tab or control, see state.imp.001
pub fn try_find_column(string: &str, col: usize, tab_size: usize) -> Option<usize> {
    find_column_inner(string, col, tab_size)
}
