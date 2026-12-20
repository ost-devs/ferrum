// motion (a), part 1: the values the behaviors of raw/motion-behaviors.jsonl state for mirrors/cm6/view/src/bidi.ts,
// which runs without a DOM: the character type tables (charType, BidiRE), computeOrder and its passes, trivialOrder,
// BidiSpan (dir, side, forward, find), isolatesEq, moveVisually with movedOver, and autoDirection.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/motion/probe-bidi-node.ts [case]
// Without an argument every case runs in its own child process (runIsolated): a fresh JavaScript realm, so that the
// module state bidi.ts keeps between analyses (`types`, `BracketStack`; Q15, Q16) holds only what the case itself
// ran. A case that shows that state runs the earlier analysis itself, as a step. Prints one JSON line per case:
// {case, value}. With a case name, prints that case's value only.
// charType, the tables and BidiRE are not exported: case `table.*` imports a copy of bidi.ts that the probe writes to
// .scratch/probe-motion-bidi/bidi-open.ts at run time, byte for byte the harness's file plus one `export` line.
// Compact forms: an order is "from-to:level" per span in the order computeOrder returns it, joined by spaces (the
// format of webtest-bidi.ts testIsolates); an isolate is [from, to, "ltr" | "rtl", inner isolates]; a cursor is
// [head, assoc, bidiLevel] (bidiLevel null when the range has none).
import {isolatedMain, runIsolated} from "@harness/lib"
import {Direction, BidiSpan} from "@codemirror/view"
import {Text, EditorSelection, SelectionRange} from "@codemirror/state"
import * as bidi from "../../../../../../.harness/view/cm6/view/src/bidi"
import {readFileSync, writeFileSync, mkdirSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {resolve, dirname} from "node:path"

const HERE = fileURLToPath(import.meta.url)
const REPO = resolve(dirname(HERE), "../../../../../..")
const {computeOrder, moveVisually, trivialOrder, isolatesEq, autoDirection} = bidi as any
const D = (d: string) => d == "rtl" ? Direction.RTL : Direction.LTR
type Iso = [number, number, string, Iso[]?]
const iso = (a: Iso[] = []): any[] => a.map(([from, to, d, inner]) => ({from, to, direction: D(d), inner: iso(inner)}))
const fmt = (o: readonly BidiSpan[]) => o.map(s => `${s.from}-${s.to}:${s.level}`).join(" ")
const co = (line: string, dir: string, isolates: Iso[] = []) => fmt(computeOrder(line, D(dir), iso(isolates)))
const cur = (c: SelectionRange | null) => c ? [c.head, c.assoc, c.bidiLevel] : null
const cap = (f: () => any) => { try { return f() } catch (e: any) { return {error: e.constructor.name, message: e.message} } }
// moveVisually from a cursor [head, assoc, bidiLevel?] on a one-line document holding `text`
function mv(text: string, dir: string, start: [number, number, number?], forward: boolean, isolates: Iso[] = []) {
  let line = Text.of([text]).line(1), order = computeOrder(text, D(dir), iso(isolates))
  let res = cap(() => moveVisually(line, order, D(dir), EditorSelection.cursor(start[0], start[1], start[2]), forward))
  return {result: res && res.error ? res : cur(res), movedOver: (bidi as any).movedOver}
}
// The walk of webtest-bidi.ts "motion" (:79-98): from cursor(0, -1) forward or cursor(length, 1) backward, moveVisually
// until it returns null; the cursors visited, as head * (assoc < 0 ? -1 : 1) as the test keys them, with -0 written
// "-0"; capped at 4 * length + 8 steps.
function walk(text: string, dir: string, forward: boolean, isolates: Iso[] = []) {
  let line = Text.of([text]).line(1), order = computeOrder(text, D(dir), iso(isolates))
  let pos: SelectionRange = forward ? EditorSelection.cursor(0, -1) : EditorSelection.cursor(line.length, 1)
  let seq: (number | string)[] = [], moved: string[] = []
  for (let n = 0; n < 4 * text.length + 8; n++) {
    let id = pos.head * (pos.assoc < 0 ? -1 : 1)
    seq.push(Object.is(id, -0) ? "-0" : id)
    let next = moveVisually(line, order, D(dir), pos, forward)
    if (!next) return {seq, moved, end: [pos.head, pos.assoc], distinct: new Set(seq).size, length: text.length}
    moved.push((bidi as any).movedOver)
    pos = next
  }
  return {seq, moved, capped: true}
}
const span = (a: [number, number, number]) => new (BidiSpan as any)(a[0], a[1], a[2])

const cases: Record<string, () => any> = {
  // ---- tables (copy of bidi.ts with the private names exported)
  "table.charType.bmp": () => withOpen(m => {
    let names: Record<number, string> = {1: "L", 2: "R", 4: "AL", 8: "EN", 16: "AN", 64: "ET", 128: "CS", 256: "NI", 512: "NSM"}
    let out: [string, string, string][] = [], start = 0, prev = m.charType(0)
    for (let c = 1; c <= 0x10000; c++) {
      let t = c < 0x10000 ? m.charType(c) : -1
      if (t !== prev) { out.push([hex(start), hex(c - 1), names[prev] ?? String(prev)]); start = c; prev = t }
    }
    return out
  }),
  "table.lengths": () => withOpen(m => ({LowTypes: m.LowTypes.length, ArabicTypes: m.ArabicTypes.length,
    Brackets: Object.keys(m.Brackets).map(k => [hex(+k), m.Brackets[k]]), BracketStack: m.BracketStack.length, types: m.types.length})),
  "table.BidiRE.bmp": () => withOpen(m => {
    let out: [string, string][] = [], start = -1
    for (let c = 0; c <= 0x10000; c++) {
      let hit = c < 0x10000 && m.BidiRE.test(String.fromCharCode(c))
      if (hit && start < 0) start = c
      if (!hit && start >= 0) { out.push([hex(start), hex(c - 1)]); start = -1 }
    }
    return out
  }),
  "table.BidiRE.astral": () => withOpen(m => ["\u{1E900}", "\u{10800}", "\u{1F600}"].map(s => [s.codePointAt(0)!.toString(16), m.BidiRE.test(s)])),
  // the shortcut of computeOrder:398 against the full analysis (computeSectionOrder, exported by the copy) for LTR lines
  // with no character BidiRE matches
  "table.trivialVsFull": () => withOpen(m => ["a1,2 (x) %3", "123", "  ", "a\u0301b", "%%1", "x \u2000 y", "\u{1E900}a"].map(s => {
    let order: any[] = []; m.computeSectionOrder(s, 0, 0, [], 0, s.length, order)
    return [s, fmt(m.computeOrder(s, 0, [])), fmt(order)]
  })),
  // ---- computeOrder entry
  "order.empty": () => [co("", "ltr"), co("", "rtl"), co("", "ltr", [])],
  "order.trivial.ltr": () => [co("abc", "ltr"), co("a b 12 (x)", "ltr"), co("\u{1E900}\u{1E901}", "ltr"), co("\u05f5\u0590", "ltr")],
  "order.trivial.object": () => { let a = computeOrder("abc", Direction.LTR, []), b = computeOrder("abc", Direction.LTR, []); return {same: a === b, spanSame: a[0] === b[0]} },
  "order.ltrWithIsolate": () => [co("abc", "ltr", [[1, 2, "ltr"]]), co("abc", "ltr", [[1, 2, "rtl"]])],
  "order.rtlAscii": () => [co("abc", "rtl"), co("123", "rtl"), co("a b", "rtl"), co(" ", "rtl"), co("a ", "rtl")],
  "trivialOrder": () => [fmt(trivialOrder(0)), fmt(trivialOrder(5)), fmt(trivialOrder(5000))],
  "order.surrogates": () => [co("\u{1E900}\u{1E901}", "rtl"), co("\u05d0\u{1F600}\u05d1", "ltr"), co("\u05d0\u{1F600}\u05d1", "rtl"), co("a\u{1E900}", "rtl")],
  // ---- W1-W3 (computeCharTypes, first loop)
  "w1.nsm": () => [co("\u064babc", "rtl"), co("\u064babc", "ltr", [[3, 4, "ltr"]]), co("a\u064b\u05d0", "ltr"), co("\u05d0\u064ba", "ltr"),
    co("\u0627\u064b1", "ltr"), co("a\u0301\u05d0", "ltr")],
  "w1.nsmAfterIsolate": () => [co("\u05d0\u064ba", "ltr", [[0, 1, "rtl"]]), co("a\u064b\u05d0", "rtl", [[0, 1, "ltr"]]), co("\u05d0\u064b", "ltr", [[0, 1, "ltr"]]),co("\u05d0a\u064b\u05d0", "ltr", [[0, 1, "rtl"]]), co("a\u05d0\u064ba", "rtl", [[0, 1, "ltr"]])],
  "w2.alEn": () => [co("\u0627 12", "ltr"), co("\u05d0 12", "ltr"), co("\u0627 a 12", "ltr"), co("x \u0627 12", "rtl"), co("12", "rtl")],
  "w2.arabicDigits": () => [co("a \u0661\u0662 b", "ltr"), co("a \u06f1\u06f2 b", "ltr"), co("\u05d0 \u0661\u0662", "rtl"), co("\u0661\u0662", "ltr")],
  // ---- W4-W7 (computeCharTypes, second loop)
  "w4.cs": () => [co("\u05d0 1,2", "ltr"), co("\u0627 1,2", "ltr"), co("\u05d0 1,a", "ltr"), co("\u05d0 1,,2", "ltr"), co("\u05d0 ,2", "ltr"),
    co("\u05d0 1.", "ltr"), co("\u0627 \u0661,\u0662", "ltr"), co("\u0627 \u0661,2", "ltr")],
  "w5.et": () => [co("\u05d0 $12", "ltr"), co("\u05d0 12%", "ltr"), co("\u05d0 %%", "ltr"), co("\u05d0 %%1", "ltr"), co("%1\u05d0", "ltr"),
    co("a 12%", "rtl"), co("\u05d0 1%%", "rtl"), co("$\u05d0", "rtl"), co("\u0627 12%", "ltr")],
  "w7.enAfterL": () => [co("a 12", "rtl"), co("a1,2", "rtl"), co("a1,2\u05d0", "ltr"), co("a 1%,2", "rtl"), co("a 1,2%", "rtl")],
  // ---- N0 (processBracketPairs)
  "n0.brackets": () => [co("a(b)", "rtl"), co("\u05d0(a)", "rtl"), co("\u05d0(a)\u05d1", "rtl"), co("a(\u05d0)b", "ltr"), co("\u05d0(\u05d1)a", "ltr"),
    co("a(\u05d0)", "ltr"), co("(\u05d0)a", "ltr"), co("a)b(\u05d0", "ltr"), co("a(b[\u05d0)c]", "ltr"), co("a{\u05d0}b", "ltr"), co("a<\u05d0>b", "ltr"),
    co("a(1)\u05d0", "ltr"), co("\u05d0(1)a", "rtl"), co("a()\u05d0", "ltr"), co("a(\u05d0 b)", "ltr")],
  // numbers inside a pair are not strong for N0 (bidi.ts:220): with and without a strong R inside
  "n0.numbersInside": () => [co("\u05d0 (1) a", "ltr"), co("\u05d0 (\u05d1) a", "ltr"), co("\u05d0 (1\u05d1) a", "ltr")],
  "n0.acrossIsolate": () => [co("one(\u05d0\u05d7\u05ea)\u05e9\u05ea\u05d9\u05d9\u05dd", "ltr", [[4, 5, "rtl"]]),
    co("one(\u05d0\u05d7\u05ea)\u05e9\u05ea\u05d9\u05d9\u05dd", "ltr"), co("a(b)\u05d0", "ltr", [[1, 2, "rtl"]])],
  "n0.depth.fresh": () => co("a(b)", "rtl"),
  "n0.depth.after62": () => [co("(".repeat(62), "rtl"), co("a(b)", "rtl")],
  "n0.depth.after63": () => [co("(".repeat(63), "rtl"), co("a(b)", "rtl"), co("a(b)", "rtl")],
  "n0.depth.after63closed": () => [co("(".repeat(63) + ")".repeat(63), "rtl"), co("a(b)", "rtl")],
  "n0.depth.sameLine": () => [co("(".repeat(63) + "a(b)", "rtl"), co("(".repeat(64) + "a(b)", "rtl")],
  "n0.depth.trivialLine": () => [co("(".repeat(63), "ltr"), co("a(b)", "rtl")],
  "n0.depth.sequential": () => [co("()".repeat(70), "rtl"), co("a(b)", "rtl")],
  // ---- N1, N2 (processNeutrals)
  "n1.neutrals": () => [co("\u05d0 \u05d1", "ltr"), co("a \u05d0", "ltr"), co("\u05d0 a", "rtl"), co("a b", "rtl"), co("\u05d0 1", "ltr"), co("1 \u05d0", "ltr"),
    co("\u05d0 ", "ltr"), co(" \u05d0", "ltr"), co("\u05d0 \u0661", "ltr"), co("\u0661 \u05d0", "ltr"), co("a 1 b", "rtl"), co("\u05d0\u2000\u05d1", "ltr"),
    co("\u05d0\t\u05d1", "ltr"), co("\u05d0\u2028\u05d1", "ltr"), co("\u05d0\r\u05d1", "ltr"), co("\u05d0\u200f\u05d1", "ltr")],
  "n1.betweenIsolates": () => [co("\u05e9\u05dca-b\u05d5\u05dd", "ltr", [[2, 3, "ltr"], [4, 5, "ltr"]]), co("\u05d0-x-\u05d1", "ltr", [[2, 3, "ltr"]]),
    co("a-\u05d0-b", "rtl", [[2, 3, "rtl"]]), co("\u05d0 x ", "ltr", [[2, 3, "ltr"]])],
  // ---- emitSpans
  "emit.ltrBase": () => [co("abc \u05d0\u05d1 def", "ltr"), co("abc \u05d0 12 \u05d1 def", "ltr"), co("abc \u05d0 \u0661\u0662 \u05d1 def", "ltr"),
    co("\u05d0\u05d1", "ltr"), co("abc \u0627 12", "ltr"), co("\u0661\u0662", "ltr"), co("1\u05d0", "ltr")],
  "emit.rtlBase": () => [co("\u05d0 abc \u05d1", "rtl"), co("\u05d0 12 \u05d1", "rtl"), co("\u05d0 a12 \u05d1", "rtl"), co("\u05d0 \u0661\u0662", "rtl"),
    co("abc \u05d0 def", "rtl")],
  "emit.isolates": () => [
    co("one -\u05e9\u05dc\u05d5\u05dd- two", "ltr", [[4, 10, "rtl"]]),
    co("\u05d0\u05d7\u05ea -hello- \u05e9\u05ea\u05d9\u05d9\u05dd", "rtl", [[4, 11, "ltr"]]),
    co("\u05d0\u05d7\u05ea -hello- \u05e9\u05ea\u05d9\u05d9\u05dd", "ltr", [[4, 11, "ltr"]]),
    co("abc", "ltr", [[0, 3, "rtl"]]), co("abc", "rtl", [[0, 3, "ltr"]]), co("abc", "ltr", [[0, 1, "rtl"], [1, 2, "rtl"], [2, 3, "rtl"]]),
    co("ab", "ltr", [[0, 1, "ltr"], [1, 2, "ltr"]]), co("\u05d0\u05d1", "rtl", [[0, 1, "rtl"], [1, 2, "rtl"]])],
  "emit.isolateLookahead": () => [
    co("\u05d0x\u05d1", "ltr", [[1, 2, "ltr"]]), co("\u05d0x", "ltr", [[1, 2, "ltr"]]), co("\u05d0xy", "ltr", [[1, 2, "ltr"]]),
    co("\u05d0xy\u05d1", "ltr", [[1, 2, "ltr"], [2, 3, "ltr"]]), co("\u05d0xya", "ltr", [[1, 2, "ltr"], [2, 3, "ltr"]]),
    co("a\u05d0b", "rtl", [[1, 2, "rtl"]]), co("a\u05d0", "rtl", [[1, 2, "rtl"]]), co("a\u05d0\u05d1b", "rtl", [[1, 2, "rtl"], [2, 3, "rtl"]]),
    co("a\u05d0\u05d1\u05d2", "rtl", [[1, 2, "rtl"], [2, 3, "rtl"]])],
  "emit.isNum": () => [co("\u05d0\u0661x\u0662", "ltr", [[2, 3, "ltr"]]), co("\u05d0\u0661x\u0662", "rtl", [[2, 3, "ltr"]]),
    co("\u06271x2", "ltr", [[2, 3, "ltr"]]), co("\u05d01x2", "rtl", [[2, 3, "rtl"]])],
  "emit.nested": () => [co("one -\u05d0\u05d7\u05ea .two. \u05e9\u05ea\u05d9\u05d9\u05dd- three", "ltr", [[4, 21, "rtl", [[9, 14, "ltr"]]]]),
    co("abcdef", "ltr", [[1, 5, "rtl", [[2, 4, "ltr", [[3, 4, "rtl"]]]]]]), co("abcdef", "rtl", [[1, 5, "rtl", [[2, 4, "ltr"]]]])],
  "emit.dirSwap": () => [co("\u05d0\u05d1\u05d2", "ltr", [[1, 2, "ltr"]]), co("\u05d0\u05d1\u05d2", "ltr", [[1, 2, "rtl"]]),
    co("abc", "rtl", [[1, 2, "ltr"]]), co("abc", "rtl", [[1, 2, "rtl"]]), co("\u0643\u0648\u062f12ab34\u0627\u0644\u0645\u0631\u0622\u0629", "rtl", [[5, 7, "ltr"]]),
    co("\u0643\u0648\u062f12\u0645\u063134\u0627\u0644\u0645\u0631\u0622\u0629", "rtl", [[5, 7, "rtl"]])],
  "emit.splitOppositeRun": () => [co("\u05d0abc\u05d1", "ltr"), co("\u05d0abc\u05d1", "ltr", [[2, 3, "ltr"]]), co("\u05d0abc\u05d1", "ltr", [[2, 3, "rtl"]]),
    co("a\u05d0\u05d1\u05d2b", "rtl"), co("a\u05d0\u05d1\u05d2b", "rtl", [[2, 3, "rtl"]]), co("abcdef", "ltr", [[1, 5, "rtl", [[2, 4, "ltr"]]]])],
  "emit.isolateAtEnds": () => [co("one\u05d0\u05d7\u05ea -", "ltr", [[6, 7, "ltr"], [7, 8, "ltr"]]), co(" abc,\u05d0\u05d7\u05ea.", "ltr", [[0, 9, "rtl", [[1, 4, "ltr"]]]])],
  // ---- the stale `types` read by W5 at an isolate's start (bidi.ts:173-175; Q16)
  "w5.isolateStart.fresh": () => co("\u05d0%abc", "ltr", [[2, 5, "ltr"]]),
  "w5.isolateStart.afterEN": () => [co("\u05d0 1", "ltr"), co("\u05d0%abc", "ltr", [[2, 5, "ltr"]])],
  "w5.isolateStart.rtl.fresh": () => co("a%\u05d0\u05d1", "rtl", [[2, 4, "rtl"]]),
  "w5.isolateStart.rtl.afterEN": () => [co("\u05d0 1", "rtl"), co("a%\u05d0\u05d1", "rtl", [[2, 4, "rtl"]])],
  "w5.isolateStart.rtl.afterL": () => [co("a 1", "rtl"), co("a%\u05d0\u05d1", "rtl", [[2, 4, "rtl"]])],
  "types.fill": () => withOpen(m => { let r = [m.types.length]; m.computeOrder("\u05d0abc", 1, []); r.push(m.types.length); m.computeOrder("abcdefgh", 0, [{from: 1, to: 2, direction: 0, inner: []}]); r.push(m.types.length, m.types.slice(0, 8)); return r }),
  // ---- BidiSpan
  "span.dir": () => [0, 1, 2, 3, 4].map(l => span([0, 1, l]).dir),
  "span.side": () => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([lvl, d]) => [lvl, d, span([2, 5, lvl]).side(false, d), span([2, 5, lvl]).side(true, d)]),
  "span.forward": () => [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1]].map(([lvl, d]) => [lvl, d, span([2, 5, lvl]).forward(true, d), span([2, 5, lvl]).forward(false, d)]),
  "span.find": () => {
    let order = [span([0, 3, 0]), span([3, 6, 1]), span([6, 9, 2]), span([9, 12, 1])]
    let q = (i: number, l: number, a: number) => cap(() => (BidiSpan as any).find(order, i, l, a))
    return {
      inside: [q(1, -1, 0), q(4, -1, 0), q(7, -1, 0)],
      boundary3: [q(3, -1, 0), q(3, -1, -1), q(3, -1, 1), q(3, 0, 1), q(3, 1, -1)],
      boundary6: [q(6, -1, 0), q(6, -1, -1), q(6, -1, 1), q(6, 2, -1)],
      ends: [q(0, -1, -1), q(12, -1, 1), q(12, -1, 0)],
      outside: [q(-1, -1, 0), q(13, -1, 0)],
      levelMatchFirst: q(3, 1, 0)
    }
  },
  "span.find.equalLevels": () => {
    let order = [span([0, 2, 1]), span([2, 4, 1]), span([4, 6, 1])]
    let q = (i: number, l: number, a: number) => (BidiSpan as any).find(order, i, l, a)
    return [q(2, -1, 0), q(2, -1, -1), q(2, -1, 1), q(4, -1, 0), q(2, 1, 1)]
  },
  "span.find.emptyOrder": () => cap(() => (BidiSpan as any).find([], 0, -1, 0)),
  "span.find.emptyLine": () => [(BidiSpan as any).find(computeOrder("", Direction.RTL, []), 0, -1, 1)],
  "span.fields": () => { let s = span([1, 4, 2]); return {from: s.from, to: s.to, level: s.level, dir: s.dir, keys: Object.keys(s)} },
  // ---- Direction
  "direction.enum": () => ({LTR: Direction.LTR, RTL: Direction.RTL, name0: (Direction as any)[0], name1: (Direction as any)[1], keys: Object.keys(Direction)}),
  // ---- isolatesEq
  "isolatesEq": () => {
    let a = iso([[1, 3, "rtl", [[2, 3, "ltr"]]], [4, 6, "ltr"]])
    let e = (x: Iso[], y: Iso[]) => isolatesEq(iso(x), iso(y))
    return {
      empty: e([], []), self: isolatesEq(a, a), equalCopies: e([[1, 3, "rtl", [[2, 3, "ltr"]]], [4, 6, "ltr"]], [[1, 3, "rtl", [[2, 3, "ltr"]]], [4, 6, "ltr"]]),
      length: e([[1, 3, "rtl"]], []), from: e([[1, 3, "rtl"]], [[0, 3, "rtl"]]), to: e([[1, 3, "rtl"]], [[1, 4, "rtl"]]),
      direction: e([[1, 3, "rtl"]], [[1, 3, "ltr"]]), inner: e([[1, 3, "rtl", [[2, 3, "ltr"]]]], [[1, 3, "rtl", [[2, 3, "rtl"]]]]),
      innerLength: e([[1, 3, "rtl", [[2, 3, "ltr"]]]], [[1, 3, "rtl"]]), order: e([[1, 2, "rtl"], [3, 4, "rtl"]], [[3, 4, "rtl"], [1, 2, "rtl"]])
    }
  },
  // ---- autoDirection
  "autoDirection": () => {
    let a = (t: string, f = 0, to = t.length) => { let d = autoDirection(t, f, to); return d === undefined ? "undefined" : d }
    return {latin: a("abc"), hebrew: a("\u05d0"), arabic: a("\u0627"), digits: a("123"), arabicDigits: a("\u0661"), empty: a(""), spaceThenRtl: a(" \u05d0a"),
      spaceThenLtr: a(" a\u05d0"), range: a("ab\u05d0", 2, 3), rangeEmpty: a("ab", 1, 1), astralRtl: a("\u{1E900}"), rlm: a("\u200f\u05d0"), nsm: a("\u064b\u05d0"),
      presentationHebrew: a("\ufb1d"), presentationArabicB: a("\ufe70"), syriac: a("\u0710"), cjk: a("\u4e00")}
  },
  // ---- moveVisually
  "mv.emptyLine": () => [mv("", "ltr", [0, -1], true), mv("", "ltr", [0, 1], false), mv("", "rtl", [0, 0], true)],
  "mv.lineStart": () => [mv("abc", "ltr", [0, -1], false), mv("abc", "ltr", [0, -1], true), mv("\u05d0\u05d1", "rtl", [0, -1], true),
    mv("abc", "rtl", [0, -1], true), mv("ab\u05d0", "ltr", [0, -1], true)],
  "mv.lineEnd": () => [mv("abc", "ltr", [3, 1], true), mv("abc", "ltr", [3, 1], false), mv("\u05d0\u05d1", "rtl", [2, 1], false), mv("abc", "rtl", [3, 1], false)],
  "mv.plain": () => [mv("abc", "ltr", [1, 0], true), mv("abc", "ltr", [1, 0], false), mv("abc", "ltr", [2, -1], true), mv("abc", "ltr", [0, 1], false),
    mv("abc", "ltr", [0, 0], false), mv("abc", "ltr", [3, 0], true), mv("abc", "ltr", [2, 0], true), mv("abc", "ltr", [1, 0], false)],
  "mv.rtl": () => [mv("\u05d0\u05d1\u05d2", "rtl", [1, 0], true), mv("\u05d0\u05d1\u05d2", "rtl", [1, 0], false), mv("\u05d0\u05d1\u05d2", "ltr", [1, 0], true),
    mv("\u05d0\u05d1\u05d2", "ltr", [1, 0], false), mv("\u05d0\u05d1\u05d2", "ltr", [0, 0], true), mv("\u05d0\u05d1\u05d2", "ltr", [3, 0], false)],
  "mv.spanBoundary": () => [mv("ab\u05d0\u05d1cd", "ltr", [2, 0], true), mv("ab\u05d0\u05d1cd", "ltr", [2, -1], true), mv("ab\u05d0\u05d1cd", "ltr", [2, 1], true),
    mv("ab\u05d0\u05d1cd", "ltr", [2, 1, 1], true), mv("ab\u05d0\u05d1cd", "ltr", [4, 1, 1], true), mv("ab\u05d0\u05d1cd", "ltr", [4, 0], true),
    mv("ab\u05d0\u05d1cd", "ltr", [3, 0], true), mv("ab\u05d0\u05d1cd", "ltr", [4, -1, 0], false)],
  "mv.lowerLevelNext": () => [mv("\u05d0ab", "rtl", [3, 1], false), mv("\u05d0ab", "rtl", [1, 0, 2], false), mv("\u05d0ab", "rtl", [2, 0], true),
    mv("ab\u05d0", "rtl", [0, -1], true), mv("ab\u05d0", "rtl", [2, 0, 2], false), mv("ab\u05d0", "rtl", [1, 0, 2], false)],
  // the exit from a span at its end (bidi.ts:454-462): forward and backward out of the R span of "ab\u05d0\u05d1cd",
  // and every start of "abc \u0627 12" (spans 0-4:0 6-8:2 4-6:1) in both directions with assoc 0 and no bidiLevel
  "mv.spanExit": () => ({rSpan: [mv("ab\u05d0\u05d1cd", "ltr", [3, 0], true), mv("ab\u05d0\u05d1cd", "ltr", [3, 0], false)],
    order: co("abc \u0627 12", "ltr"),
    starts: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(h => [h, mv("abc \u0627 12", "ltr", [h, 0], true).result, mv("abc \u0627 12", "ltr", [h, 0], false).result]),
    rtlOrder: co("\u05d0 ab 12", "rtl"),
    rtlStarts: [0, 1, 2, 3, 4, 5, 6, 7].map(h => [h, mv("\u05d0 ab 12", "rtl", [h, 0], true).result, mv("\u05d0 ab 12", "rtl", [h, 0], false).result])}),
  "mv.bidiLevel": () => [mv("ab\u05d0\u05d1cd", "ltr", [2, 0, 0], true), mv("ab\u05d0\u05d1cd", "ltr", [2, 0, 1], true), mv("ab\u05d0\u05d1cd", "ltr", [2, 0, 5], true),
    mv("ab\u05d0\u05d1cd", "ltr", [2, 0], true)],
  "mv.clusters": () => [mv("ae\u0301x", "ltr", [1, 0], true), mv("ae\u0301x", "ltr", [3, 0], false), mv("a\u{1F600}b", "ltr", [1, 0], true), mv("a\u{1F600}b", "ltr", [3, 0], false),
    mv("a\u{1F600}b", "ltr", [2, 0], true), mv("a\r\nb", "ltr", [1, 0], true), mv("\u05d0\u05b0\u05d1", "rtl", [0, -1], true)],
  "mv.clusterClamp": () => [mv("\u0621AB\u200c\u0621", "rtl", [3, 0], true), mv("\u0621AB\u200c\u0621", "rtl", [3, 0], false),
    mv("\u0621AB\u200c\u0621", "rtl", [4, 0], true), mv("\u0621AB\u200c\u0621", "rtl", [4, 0], false), mv("a\u05d0\u0301", "ltr", [1, 0], true)],
  "mv.out": () => [mv("abc", "ltr", [5, 0], true), mv("abc", "ltr", [-1, 0], true)],
  "mv.movedOverAfterNull": () => { mv("abc", "ltr", [1, 0], true); let r = mv("abc", "ltr", [3, 1], true); return r },
  "mv.movedOverInitial": () => (bidi as any).movedOver,
  // ---- the walks of webtest-bidi.ts "motion" on its 20 strings, and on extra lines
  "walk.testCases": () => TEST_CASES.map(s => ({s, ltr: [walk(s, "ltr", true), walk(s, "ltr", false)], rtl: [walk(s, "rtl", true), walk(s, "rtl", false)]})),
  "walk.extra": () => ["a\u{1F600}b", "\u05d0\u{1F600}\u05d1", "ae\u0301", "\u0621AB\u200c\u0621", "a\r\nb", "\u05d0 a(b) 12%", "ab\u05d0\u05d1cd"].map(s =>
    ({s, ltr: [walk(s, "ltr", true), walk(s, "ltr", false)], rtl: [walk(s, "rtl", true), walk(s, "rtl", false)]})),
  "walk.isolates": () => [["one -\u05e9\u05dc\u05d5\u05dd- two", [[4, 7, "rtl"], [7, 10, "rtl"]]] as [string, Iso[]],
    ["one -\u05d0\u05d7\u05ea .two. \u05e9\u05ea\u05d9\u05d9\u05dd- three", [[4, 21, "rtl", [[9, 14, "ltr"]]]]]].map(([s, is]) =>
    ({s, ltr: [walk(s, "ltr", true, is), walk(s, "ltr", false, is)]})),
  // an LTR run inside right-to-left text, split by an isolate (the order disagrees with the browser's: probe-page-bidi.ts case extra)
  "walk.splitRun": () => [["\u05d0 see code here \u05d1", [[6, 10, "ltr"]]] as [string, Iso[]], ["\u05d0 see code here \u05d1", []] as [string, Iso[]]].map(([s, is]) =>
    ({s, order: co(s, "rtl", is), rtl: [walk(s, "rtl", true, is), walk(s, "rtl", false, is)]})),
  // ---- webtest-bidi.ts "handles extending characters" (:103-112) and "handles a misplaced non-joiner" (:114-127)
  "test.extending": () => {
    let str = EXTENDING
    let line = Text.of([str]).line(1), order = computeOrder(str, Direction.LTR, [])
    let points = [0, 1, 4, 6, 7, 8, 10, 12, 13, 18, 22, 33, 34, 38, 42]
    let res = []
    for (let i = 1; i < points.length; i++)
      res.push([moveVisually(line, order, Direction.LTR, EditorSelection.cursor(points[i - 1], 0, 0), true)!.from,
                moveVisually(line, order, Direction.LTR, EditorSelection.cursor(points[i], 0, 0), false)!.from])
    return {length: str.length, order: fmt(order), expected: points, got: res}
  },
  "test.nonJoiner.asWritten": () => {
    // the loops as webtest-bidi.ts:117 and :122 write them: `count = 0; count++;` tests 0 first
    let doc = "\u0621AB\u200c\u0621", line = Text.of([doc]).line(1), order = computeOrder(doc, Direction.RTL, []), bodies = 0
    for (let pos: SelectionRange | null = EditorSelection.cursor(0), count = 0; count++;) { bodies++; pos = moveVisually(line, order, Direction.RTL, pos, true); if (!pos) break }
    return {bodies, order: fmt(order)}
  },
  "test.nonJoiner.walks": () => {
    let doc = "\u0621AB\u200c\u0621", line = Text.of([doc]).line(1), order = computeOrder(doc, Direction.RTL, [])
    let run = (start: SelectionRange, fwd: boolean) => { let seen: any[] = []; for (let pos: SelectionRange | null = start, n = 0; pos && n < 20; n++) { seen.push(cur(pos)); pos = moveVisually(line, order, Direction.RTL, pos, fwd) } return seen }
    return {order: fmt(order), forwardFrom0: run(EditorSelection.cursor(0), true), backwardFromEnd: run(EditorSelection.cursor(doc.length), false)}
  },
  // which result line of moveVisually each walk of the "motion" tests reaches (for the tests' `behaviors`): a copy of
  // bidi.ts whose moveVisually records the line of each `return` it takes (lines 429-462 of the mirror), written by
  // withInstrumented; the walks as `walk` does them
  "test.motion.branches": () => withInstrumented(m => TEST_CASES.map(s => {
    let r: any = {s}
    for (let dir of ["ltr", "rtl"]) for (let fwd of [true, false]) {
      m.HITS.clear()
      let line = Text.of([s]).line(1), order = m.computeOrder(s, D(dir), [])
      let pos: any = fwd ? EditorSelection.cursor(0, -1) : EditorSelection.cursor(line.length, 1)
      for (let n = 0; n < 4 * s.length + 8 && pos; n++) pos = m.moveVisually(line, order, D(dir), pos, fwd)
      r[dir + (fwd ? ".forward" : ".backward")] = [...m.HITS].sort((a: number, b: number) => a - b)
    }
    return r
  })),
  "test.context": () => TEST_CASES.map(s => [s, co(s, "ltr"), co(s, "rtl")]),
}

// The strings of webtest-bidi.ts, read from the test file: `cases` (:33-52), the extending-characters string (:104)
const TEST_SRC = readFileSync(resolve(REPO, "mirrors/cm6/view/test/webtest-bidi.ts"), "utf8").split("\n")
const TEST_CASES: string[] = TEST_SRC.slice(32, 52).map(l => JSON.parse(/"(.*)"/.exec(l)![1].replace(/^/, '"') + '"'))
const EXTENDING: string = JSON.parse('"' + /let str = "(.*)"/.exec(TEST_SRC[103])![1] + '"')

function hex(n: number) { return "U+" + n.toString(16).toUpperCase().padStart(4, "0") }
function withInstrumented(f: (m: any) => any): any {
  let dir = resolve(REPO, ".scratch/probe-motion-bidi")
  mkdirSync(dir, {recursive: true})
  let lines = readFileSync(resolve(REPO, ".harness/view/cm6/view/src/bidi.ts"), "utf8").split("\n")
  for (let i = 428; i <= 461; i++) lines[i] = lines[i].replace(/\breturn\b/, `return HITS.add(${i + 1}), `)
  let file = resolve(dir, `bidi-hits-${process.pid}.ts`)
  writeFileSync(file, lines.join("\n") + "\nexport const HITS = new Set<number>()\n")
  return import(file).then(f)
}
function withOpen(f: (m: any) => any): any {
  let dir = resolve(REPO, ".scratch/probe-motion-bidi")
  mkdirSync(dir, {recursive: true})
  let src = readFileSync(resolve(REPO, ".harness/view/cm6/view/src/bidi.ts"), "utf8")
  let file = resolve(dir, `bidi-open-${process.pid}.ts`)
  writeFileSync(file, src + "\nexport {charType, LowTypes, ArabicTypes, Brackets, BracketStack, BidiRE, types, computeSectionOrder}\n")
  return import(file).then(f)
}

if (process.argv[2]) isolatedMainAsync(process.argv[2])
else for (let c of Object.keys(cases)) process.stdout.write(JSON.stringify({case: c, value: runIsolated(HERE, c, 60000)}) + "\n")

function isolatedMainAsync(c: string) {
  let v = cases[c]
  if (!v) throw new Error("no case " + c)
  Promise.resolve(v()).then(r => { process.stdout.write(JSON.stringify(r) + "\n"); process.exit(0) })
}
