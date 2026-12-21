// Probe of the input chunk's S2 (a) run, part 3 (docs/parity/ferrum-view/cards/spec-auditor.md "input (a), part 3"):
// findDiff (mirrors/cm6/view/src/domchange.ts:290-315), a pure function of two strings, a preferred position and a side,
// called directly (exported by domchange.ts, not by the package). Under tsx, no page.
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/probe-finddiff.ts
import {findDiff} from "../../../../../../.harness/view/cm6/view/src/domchange"

const cases: [string, string, string, number, string | null][] = [
  // [case, a, b, preferredPos, preferredSide]
  ["equal", "abc", "abc", 0, null],
  ["equalEmpty", "", "", 0, null],
  ["insertMiddle", "abc", "abXc", 0, null],
  ["insertEnd", "abc", "abcd", 0, null],
  ["insertIntoEmpty", "", "xy", 0, null],
  ["deleteMiddle", "abXc", "abc", 0, null],
  ["deleteAll", "abc", "", 0, null],
  ["replace", "abcdef", "abXYef", 0, null],
  ["replaceAll", "abc", "xyz", 0, null],
  ["repeatInsertPos0", "aa", "aaa", 0, null],
  ["repeatInsertPos1", "aa", "aaa", 1, null],
  ["repeatInsertPos2", "aa", "aaa", 2, null],
  ["repeatInsertPos5", "aa", "aaa", 5, null],
  ["repeatInsertNeg", "aa", "aaa", -1, null],
  ["repeatDeletePos0", "aaa", "aa", 0, null],
  ["repeatDeletePos1", "aaa", "aa", 1, null],
  ["repeatDeletePos3", "aaa", "aa", 3, null],
  ["repeatDeleteEnd3", "aaa", "aa", 3, "end"],
  ["repeatDeleteEnd2", "aaa", "aa", 2, "end"],
  ["repeatDeleteEnd1", "aaa", "aa", 1, "end"],
  ["repeatInsertEnd2", "aa", "aaa", 2, "end"],
  ["deleteSelEnd", "foo bar", "foo ar", 5, "end"],
  ["deleteSelEndNoOverlap", "abcdef", "abef", 4, "end"],
  ["repeatWordInsert", "ab ab", "ab ab ab", 2, null],
  ["repeatWordInsertPos5", "ab ab", "ab ab ab", 5, null],
  ["repeatWordDelete", "ab ab ab", "ab ab", 2, null],
  ["repeatWordDeleteEnd", "ab ab ab", "ab ab", 5, "end"],
  ["replaceOverlap", "aXa", "aa", 1, null],
  ["replaceLonger", "abab", "ab", 0, null],
  ["surrogateSameHigh", "a\u{1F600}b", "a\u{1F601}b", 0, null],
  ["surrogateInsertBefore", "\u{1F600}", "\u{1F600}\u{1F600}", 0, null],
  ["surrogateInsertPos2", "\u{1F600}", "\u{1F600}\u{1F600}", 2, null],
  ["surrogateInsertPos1", "\u{1F600}", "\u{1F600}\u{1F600}", 1, null],
  ["combiningAppend", "e", "é", 0, null],
  ["combiningReplace", "éx", "èx", 0, null],
  ["crlfLike", "ab\nc", "ab\n\nc", 3, null],
  ["sideOtherString", "abc", "abXc", 0, "start"],
]
const out: Record<string, any> = {}
for (const [name, a, b, pos, side] of cases) out[name] = {a, b, pos, side, result: findDiff(a, b, pos, side)}
console.log(JSON.stringify(out, null, 1))
