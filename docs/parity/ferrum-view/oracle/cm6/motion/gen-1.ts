// Generator of chunk `motion` (ferrum-view), part 1: the fixtures of docs/parity/ferrum-view/fixtures/motion.jsonl for
// the behaviors of raw/motion-behaviors.jsonl that cite mirrors/cm6/view/src/bidi.ts, and for the throw at bidi.ts:111.
// Part 2's generator, gen-2.ts, appends after these (oracle/cm6/order.json runs gen-1.ts, then gen-2.ts).
// Run from the repository root (tools/spec_check.py runs it in a scratch copy):
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/motion/gen-1.ts
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts
// (linux, and mac where a fixture says `platform`), each program in a fresh document and realm, so that the module
// state bidi.ts keeps between analyses (Q15, Q16) holds only what the program's own steps left; a program that may not
// end (moveByChar cycling on the line of view.BidiSpan.B37) runs with a limit and records {"timeout": ms}.
// The inputs come from the (a) run's probes docs/parity/ferrum-view/oracle/cm6/motion/probe-bidi-node.ts and
// probe-page-bidi.ts (case names kept in `case`), from webtest-bidi.ts (its strings are read from
// mirrors/cm6/view/test/webtest-bidi.ts here), from sweeps of the character type tables, and from seeded lines.
//
// Seed: 20261222 (rng of @harness/lib). Cases: the fixed cases below (character types: 14 sweeps over 600 code units
// in 9 contexts each; the passes of computeOrder; BidiSpan; moveVisually; the view), plus 8 seeded fixtures of 5
// random lines each (1 to 16 code points drawn from 24 units of every class, 0 to 2 isolates, nested ones among them,
// each line analysed in both directions and walked both ways) and one line of 1,600 code points.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input, single element, many: the empty line (both directions, with and without isolates), an empty span
//     order for find, a line of one code unit in every sweep, lines of 4,096 and 4,097 units through bidiSpans, the
//     1,600-code-point seeded line; no isolates, one, several in a row, nested three deep;
//   equal and duplicate elements, the same object reused: two computeOrder calls on the same line (distinct arrays),
//     isolatesEq of a list with itself and with an equal copy, bidiSpans called twice and after an update with equal
//     and with changed isolates, spans of equal levels for find, the same bracket opened 63 and 64 times;
//   adjacent, overlapping, nested: isolates that touch (4-7 and 7-10), nested isolates (the test's and three deep),
//     brackets nested and crossed ("a(b[\u05d0)c]"), a bracket pair across an isolate; unsorted input: isolatesEq of
//     the same isolates in another order (the analysis's isolates are sorted by construction, bidi.ts:116-117);
//   boundaries: offsets 0 and the line end for find and moveVisually, the outside-of-line starts (assoc -1 at 0, +1
//     at the end), indexes -1 and length + 1 (the throw), each edge of each character type range (U+00F7/U+00F8,
//     U+058F/U+0590, U+05F4/U+05F5, U+06F9/U+06FA, U+08AC/U+08AD, U+1FFF/U+2000, U+200C/U+200D, U+FB4F/U+FB50,
//     U+FDFF/U+FE00), the bracket limit at 62, 63 and 64 open brackets, the 4,096-unit MaxBidiLine of bidiSpans;
//   consumer and extreme values: find with level -1 and assoc -1, 0 and 1 (coordsAtPos, InlineCoordsScan,
//     moveVisually), isolates made as @codemirror/language makes them (a dir attribute), auto isolates, trivialOrder
//     of 5,000, a bidi level of 5 on a cursor;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: Latin, Hebrew, Arabic and the other ranges in the sweeps;
//     astral characters in every sweep (a context prefixed with U+1D400) and in each pass's cases; lone surrogates in
//     the sweep of B7; "\r", "\r\n" and U+2028 inside lines (moveVisually and the neutrals; a Line from Text.of never
//     holds them as breaks, so they are characters of the line here); grapheme clusters (combining marks, ZWJ
//     sequences, flags, emoji modifiers) in moveVisually's steps;
//   100 times the typical size: a seeded line of 1,600 code points with isolates (typical: 16).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/motion.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const SEED = 20261222
const R = rng(SEED)
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "motion") ITEM[r.id] = r.item_id }
const V = (...xs: string[]) => xs.map(x => "view." + x)
const B = (...ns: (number | string)[]) => ns.map(n => typeof n == "number" ? "view.BidiSpan.B" + n : "view." + n)
const MV = (...ns: number[]) => ns.map(n => "view.EditorView.moveByChar.B" + n)

// the strings of webtest-bidi.ts: `cases` (:33-52) and the extending-characters string (:104)
const TEST_SRC = readFileSync("mirrors/cm6/view/test/webtest-bidi.ts", "utf8").split("\n")
const TEST_CASES: string[] = TEST_SRC.slice(32, 52).map(l => JSON.parse('"' + /"(.*)"/.exec(l)![1] + '"'))
const EXTENDING: string = JSON.parse('"' + /let str = "(.*)"/.exec(TEST_SRC[103])![1] + '"')

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
// a step storing its value in `as` (a `map` names its element with `as`, so it is wrapped in `let`)
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const adv = (ms: number) => op("clock.advance", {ms})
type Iso = [number, number, string, Iso[]?]
const order = (text: any, dir: string, isolates?: Iso[] | any) => op("bidi.order", {text, dir, ...(isolates ? {isolates} : {})})
const sp = (e: any) => op("spans", {of: e})
const co = (text: any, dir: string, isolates?: Iso[]) => sp(order(text, dir, isolates))
const list = (...of: any[]) => op("list", {of})
const lineOf = (text: string) => op("doc.line", {lines: [text], number: 1})
const cur = (head: number, assoc = 0, bidiLevel?: number) => op("cursor", {head, assoc, ...(bidiLevel !== undefined ? {bidiLevel} : {})})
const mvOn = (lines: string[], n: number, dir: string, start: [number, number, number?], forward: boolean, isolates?: Iso[]) =>
  list(op("bidi.moveVisually", {line: op("doc.line", {lines, number: n}), order: order(lines[n - 1], dir, isolates), dir,
    start: cur(start[0], start[1], start[2]), forward}), op("bidi.movedOver"))
const mv = (text: string, dir: string, start: [number, number, number?], forward: boolean, isolates?: Iso[]) => mvOn([text], 1, dir, start, forward, isolates)
const walk = (text: string, dir: string, forward: boolean, isolates?: Iso[], max = 4 * text.length + 8) =>
  op("bidi.walk", {line: lineOf(text), order: order(text, dir, isolates), dir,
    start: forward ? cur(0, -1) : cur(text.length, 1), forward, max})
const RTL_THEME = op("ext.theme", {spec: {"&": {direction: "rtl"}}})
const isoExt = (ranges: [number, number, string][]) => op("ext.isolates", {ranges})
const mount = (doc: any, extensions: any[], as = "v") => [st(as, op("view.mount", {doc, extensions})), adv(100)]
// the spans of a line of view v, the editor's direction, the browser's display order of the line, and (bySpans) the
// order of its characters the spans give
const showLine = (key: string, line = 1, view = "v") => [
  st(key + "_o", op("view.bidiSpans", {view: $(view), line})),
  st(key + "_s", sp($(key + "_o"))),
  st(key + "_d", op("view.textDirection", {view: $(view)})),
  st(key + "_b", op("view.visualOrder", {view: $(view), line})),
]
const showOut = (key: string, dirName: "ltr" | "rtl") => ({spans: $(key + "_s"), textDirection: $(key + "_d"), browser: $(key + "_b"),
  bySpans: $(key + "_y")})
const bySpans = (key: string, dirName: "ltr" | "rtl") => st(key + "_y", op("spans.order", {of: $(key + "_o"), dir: dirName}))
const cp = (c: number) => String.fromCodePoint(c)
const rangeUnits = (from: number, to: number) => Array.from({length: to - from + 1}, (_, i) => cp(from + i))

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "motion"})
  const engine = await b.stamp("linux")
  const engineMac = await b.stamp("mac")
  const write = fixtureWriter(FIXTURES)
  const check = (behaviors: string[]) => { for (const x of behaviors) if (!ITEM[x]) throw new Error("gen: unknown behavior " + x) }
  /** A fixture: a program of `steps` whose output is `out`. */
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    check(behaviors)
    const input = {steps, out, case: name, ...extra, engine: extra.platform == "mac" ? engineMac : engine}
    write(ITEM[behaviors[0]], behaviors, input, b.run(input))
  }
  /** A bare-expression fixture (its run may end in an uncaught throw). */
  const FX = (behaviors: string[], name: string, expr: any, extra: any = {}) => {
    check(behaviors)
    const input = {...expr, case: name, ...extra, engine}
    write(ITEM[behaviors[0]], behaviors, input, b.run(input))
  }
  /** A program that may not end, run with a limit of `ms` of wall time. */
  const FT = (behaviors: string[], name: string, steps: any[], out: any, ms: number, extra: any = {}) => {
    check(behaviors)
    const input = {steps, out, case: name, ...extra, engine}
    write(ITEM[behaviors[0]], behaviors, input, b.run(input, ms))
  }

  // =====================================================================================================
  // CHARACTER TYPES (charType, the tables, BidiRE): each unit X in nine contexts whose outputs together tell the nine
  // types apart (L, R, AL, EN, AN, ET, CS, NI, NSM), whether BidiRE matches X (the context "a1,2" + X in LTR: the
  // shortcut of computeOrder when it does not), and X's own direction for autoDirection
  // =====================================================================================================
  const CTX: [string, string, string][] = [
    ["", "", "rtl"], ["\u05d0", "", "ltr"], ["\u05d0 1", "", "ltr"], ["\u05d0 1", "1", "ltr"], ["", "1%", "ltr"],
    ["\u05d0", ",1", "ltr"], ["a1,2", "", "ltr"], ["\u{1D400}", "", "rtl"],
  ]
  const sweep = (behaviors: string[], name: string, units: string[], note?: string) => F(behaviors, name,
    [st("u", op("let", {value: units})),
     st("r", op("map", {over: $("u"), as: "x", do: list(
       ...CTX.map(([pre, post, dir]) => co(op("concat", {of: [pre, $("x"), post]}), dir)),
       op("bidi.autoDirection", {text: $("x")}))}))],
    {units: $("u"), contexts: $("r")}, note ? {note} : {})
  const CTX_NOTE = "contexts per unit X, in order: X rtl; \u05d0X ltr; \u05d0 1X ltr; \u05d0 1X1 ltr; X1% ltr; \u05d0X,1 ltr; a1,2X ltr; U+1D400 X rtl; then autoDirection(X)"
  for (let k = 0; k < 4; k++) {
    const from = k * 62, to = Math.min(0xf7, from + 61)
    sweep(B(2, 8, 16, 17), `T.low.${k}`, rangeUnits(from, to), CTX_NOTE)
  }
  sweep(B(1, 2, 3, 4, 5, 8), "T.tableEdges", [0xf6, 0xf7, 0xf8, 0xf9, 0x5ff, 0x600, 0x6f8, 0x6f9, 0x6fa, 0x6fb].map(cp), CTX_NOTE)
  sweep(B(3, 8), "T.hebrew", [0x58f, 0x590, 0x591, 0x5b0, 0x5bd, 0x5be, 0x5c0, 0x5c1, 0x5d0, 0x5ea, 0x5f0, 0x5f3, 0x5f4, 0x5f5, 0x5fe, 0x5ff].map(cp), CTX_NOTE)
  for (let k = 0; k < 4; k++) {
    const from = 0x600 + k * 63, to = Math.min(0x6f9, from + 62)
    sweep(B(4, 8, 17, 18, 19), `T.arabic.${k}`, rangeUnits(from, to), CTX_NOTE)
  }
  sweep(B(5, 8), "T.al", [0x6fa, 0x6ff, 0x700, 0x70f, 0x710, 0x74f, 0x750, 0x780, 0x7b1, 0x7c0, 0x7ff, 0x800, 0x840, 0x8a0, 0x8ab, 0x8ac, 0x8ad, 0x8e3, 0x8ff].map(cp), CTX_NOTE)
  sweep(B(6, 8), "T.general", [0x1fff, ...rangeUnits(0x2000, 0x2010).map(s => s.codePointAt(0)!), 0x2028, 0x2029, 0x202a, 0x202b, 0x202c, 0x202d, 0x202e, 0x202f,
    0x2066, 0x2067, 0x2068, 0x2069, 0x206f, 0xfeff, 0xfb1c, 0xfb1d, 0xfb4f].map(cp), CTX_NOTE)
  sweep(B(7, 8), "T.other", [
    ...[0xf8, 0x100, 0x2bc, 0x300, 0x301, 0x36f, 0x58f, 0x8ad, 0x900, 0x1100, 0x1161, 0x1fff, 0x200d, 0x3008, 0x4e00, 0xac00,
      0xfb4f, 0xfb50, 0xfbff, 0xfdf0, 0xfdff, 0xfe00, 0xfe0f, 0xfe70, 0xfefc, 0xff08, 0xfffd, 0xffff].map(cp),
    "\ud800", "\udbff", "\udc00", "\udfff", "\u{1E900}", "\u{10800}", "\u{1F600}", "\u{1D400}", "\u{10FFFF}"], CTX_NOTE)

  // BidiRE against the full analysis: lines that need no reordering take the shortcut (view.BidiSpan.B11), and the
  // same text with one LTR isolate over the whole line gets the full analysis (computeSectionOrder over the line)
  {
    const samples = ["a1,2 (x) %3", "123", "  ", "a\u0301b", "%%1", "x \u2000 y", "\u{1E900}a", "a\u{1D400}1,2"]
    F(B(8, 11, 13, 24), "T.trivialVsFull", samples.map((s, i) => st("r" + i, list(co(s, "ltr"), co(s, "ltr", [[0, s.length, "ltr"]])))),
      Object.fromEntries(samples.map((_, i) => ["s" + i, $("r" + i)])), {note: "per sample: the shortcut's spans, then the spans with an LTR isolate over the whole line"})
  }
  // the brackets N0 knows (view.BidiSpan.B9): "()", "[]" and "{}" pair, no other pair does
  {
    const lines = ["a(b)", "a[b]", "a{b}", "a<b>", "a\u2329b\u232a", "a\u3008b\u3009", "a\uff08b\uff09", "a\u00abb\u00bb", "a(b]", "a[b)", "a{b)",
      "a\u{1D400}(b)", "a(\u{1D400})"]
    F(B(9, 25, 26), "N0.bracketKinds", lines.map((s, i) => st("r" + i, co(s, "rtl"))), Object.fromEntries(lines.map((_, i) => ["s" + i, $("r" + i)])),
      {note: "each line in RTL: a pair with only L inside and before takes L (one level-2 span)"})
  }

  // =====================================================================================================
  // computeOrder: entry, shortcut, isolates
  // =====================================================================================================
  F(B(10, "Direction.LTR.B1", "Direction.RTL.B1"), "order.empty",
    [st("a", co("", "ltr")), st("b", co("", "rtl")), st("c", co("", "ltr", [[0, 1, "rtl"]])), st("d", co("", "rtl", [[0, 2, "ltr"]])), st("e", co("\u{1D400}", "rtl"))],
    {ltr: $("a"), rtl: $("b"), ltrIsolate: $("c"), rtlIsolate: $("d"), astralRtl: $("e")})
  F(B(11, 14), "order.trivial",
    [st("a", order("abc", "ltr")), st("b", order("abc", "ltr")), st("same", op("same", {a: $("a"), b: $("b")})),
     st("spanSame", op("same", {a: op("item", {of: $("a"), index: 0}), b: op("item", {of: $("b"), index: 0})})),
     st("l", list(co("abc", "ltr"), co("a b 12 (x)", "ltr"), co("\u{1E900}\u{1E901}", "ltr"), co("\u05f5\u0590", "ltr"), co("\u05f5\u05f6", "ltr")))],
    {sameArray: $("same"), sameSpan: $("spanSame"), lines: $("l")})
  F(B(11, 15, 32), "order.rtlAscii", [st("r", list(co("abc", "rtl"), co("123", "rtl"), co("a b", "rtl"), co(" ", "rtl"), co("a ", "rtl"), co("\u{1D400}b", "rtl")))], $("r"))
  F(B(12, 13, 15), "order.ltrWithIsolate",
    [st("r", list(co("abc", "ltr", [[1, 2, "ltr"]]), co("abc", "ltr", [[1, 2, "rtl"]]), co("a\u{1D400}c", "ltr", [[1, 3, "ltr"]]), co("a\u{1D400}c", "ltr", [[1, 3, "rtl"]])))], $("r"))
  F(B(14), "trivialOrder", [st("r", list(sp(op("bidi.trivialOrder", {length: 0})), sp(op("bidi.trivialOrder", {length: 5})), sp(op("bidi.trivialOrder", {length: 5000}))))], $("r"))
  // EditorView.bidiSpans gives trivialOrder for a line over 4,096 units (consumer of trivialOrder; decision view.cm6.044.d1)
  for (const [name, doc] of [["4096", "\u05d0".repeat(4096)], ["4097", "\u05d0".repeat(4097)], ["astral4096", "\u{1D400}".repeat(2047) + "\u05d0\u05d1"],
                             ["astral4097", "\u{1D400}".repeat(2048) + "\u05d0"]] as [string, string][])
    F(B(14), "trivialOrder.bidiSpans." + name, [...mount(doc, []), st("o", sp(op("view.bidiSpans", {view: $("v"), line: 1})))], {spans: $("o")},
      {variant: name.startsWith("astral") ? "astral" : "bmp non-ascii"})
  F(B(7, "BidiSpan.from.B1", "BidiSpan.to.B1"), "order.surrogates",
    [st("r", list(co("\u{1E900}\u{1E901}", "rtl"), co("\u05d0\u{1F600}\u05d1", "ltr"), co("\u05d0\u{1F600}\u05d1", "rtl"), co("a\u{1E900}", "rtl"),
                  co("\u05d0\u{1D400}\u{1D401}\u05d1", "ltr")))], $("r"))

  // =====================================================================================================
  // W rules (computeCharTypes)
  // =====================================================================================================
  F(B(17), "w1.nsm", [st("r", list(co("\u064babc", "rtl"), co("\u064babc", "ltr", [[3, 4, "ltr"]]), co("a\u064b\u05d0", "ltr"), co("\u05d0\u064ba", "ltr"),
    co("\u0627\u064b1", "ltr"), co("a\u0301\u05d0", "ltr"), co("\u{1D400}\u064b\u05d0", "ltr"), co("\u0627\u064b\u064b\u064b", "ltr")))], $("r"))
  F(B(16, 17), "w1.nsmAfterIsolate", [st("r", list(co("\u05d0\u064ba", "ltr", [[0, 1, "rtl"]]), co("a\u064b\u05d0", "rtl", [[0, 1, "ltr"]]),
    co("\u05d0\u064b", "ltr", [[0, 1, "ltr"]]), co("\u05d0a\u064b\u05d0", "ltr", [[0, 1, "rtl"]]), co("a\u05d0\u064ba", "rtl", [[0, 1, "ltr"]]),
    co("\u{1D400}\u064b\u05d0", "rtl", [[0, 2, "ltr"]])))], $("r"))
  F(B(18, 19), "w2.alEn", [st("r", list(co("\u0627 12", "ltr"), co("\u05d0 12", "ltr"), co("\u0627 a 12", "ltr"), co("x \u0627 12", "rtl"), co("12", "rtl"),
    co("\u0627\u05d0 12", "ltr"), co("\u05d0\u0627 12", "ltr"), co("\u0627 \u{1D400} 12", "ltr"), co("\u0627\u{1D400}12", "rtl")))], $("r"))
  F(B(18, 33), "w2.arabicDigits", [st("r", list(co("a \u0661\u0662 b", "ltr"), co("a \u06f1\u06f2 b", "ltr"), co("\u05d0 \u0661\u0662", "rtl"), co("\u0661\u0662", "ltr"),
    co("\u{1D400} \u0661\u0662", "ltr")))], $("r"))
  F(B(20), "w4.cs", [st("r", list(co("\u05d0 1,2", "ltr"), co("\u0627 1,2", "ltr"), co("\u05d0 1,a", "ltr"), co("\u05d0 1,,2", "ltr"), co("\u05d0 ,2", "ltr"),
    co("\u05d0 1.", "ltr"), co("\u0627 \u0661,\u0662", "ltr"), co("\u0627 \u0661,2", "ltr"), co("\u05d0 1:2", "ltr"), co("\u05d0 1\u00a02", "ltr"),
    co("\u05d0 1+2", "ltr"), co("\u05d0 1-2", "ltr"), co("\u05d0 1/2", "ltr"), co("\u05d0 1,2", "ltr", [[4, 5, "ltr"]]), co("\u05d0\u{1D400}1,2", "ltr")))], $("r"),
    {note: "the comma at the end of a segment (before the isolate at 4) is the segment's last unit"})
  F(B(21), "w5.et", [st("r", list(co("\u05d0 $12", "ltr"), co("\u05d0 12%", "ltr"), co("\u05d0 %%", "ltr"), co("\u05d0 %%1", "ltr"), co("%1\u05d0", "ltr"),
    co("a 12%", "rtl"), co("\u05d0 1%%", "rtl"), co("$\u05d0", "rtl"), co("\u0627 12%", "ltr"), co("\u05d0 1%%%2", "ltr"), co("%\u05d0", "ltr"),
    co("\u05d0 1\u{1D400}%", "ltr"), co("\u05d0 \u{1D400}%1", "rtl")))], $("r"))
  // the stale entry W5 reads at an isolate's start (view.BidiSpan.B22, Q16): fresh realm, and after an analysis that
  // left an EN or an L at that offset
  const W5 = (name: string, before: [string, string][], text: string, dir: string, isolates: Iso[], variant?: string) =>
    F(B(22, 12, 21), "w5.isolateStart." + name, [...before.map(([s, d], i) => st("p" + i, co(s, d))), st("r", co(text, dir, isolates))],
      {before: before.map((_, i) => $("p" + i)), result: $("r")}, variant ? {variant} : {})
  W5("fresh", [], "\u05d0%abc", "ltr", [[2, 5, "ltr"]])
  W5("afterEN", [["\u05d0 1", "ltr"]], "\u05d0%abc", "ltr", [[2, 5, "ltr"]])
  W5("afterL", [["\u05d0 a", "ltr"]], "\u05d0%abc", "ltr", [[2, 5, "ltr"]])
  W5("rtl.fresh", [], "a%\u05d0\u05d1", "rtl", [[2, 4, "rtl"]])
  W5("rtl.afterEN", [["\u05d0 1", "rtl"]], "a%\u05d0\u05d1", "rtl", [[2, 4, "rtl"]])
  W5("rtl.afterL", [["a 1", "rtl"]], "a%\u05d0\u05d1", "rtl", [[2, 4, "rtl"]])
  W5("afterTrivial", [["a 1", "ltr"]], "\u05d0%abc", "ltr", [[2, 5, "ltr"]])
  W5("astral.fresh", [], "\u{1D400}\u05d0%abc", "ltr", [[4, 7, "ltr"]], "astral")
  W5("astral.afterEN", [["\u{1D400}\u05d0 1", "ltr"]], "\u{1D400}\u05d0%abc", "ltr", [[4, 7, "ltr"]], "astral")
  F(B(23, 24), "w7.enAfterL", [st("r", list(co("a 12", "rtl"), co("a1,2", "rtl"), co("a1,2\u05d0", "ltr"), co("a 1%,2", "rtl"), co("a 1,2%", "rtl"),
    co("\u{1D400}1,2\u05d0", "ltr")))], $("r"))
  // W7 inside W4's pass against the browser's display (view.BidiSpan.B24)
  F(B(24, 23), "w7.display", [...mount("a1,2\u05d0", []), ...showLine("a"), bySpans("a", "ltr")], showOut("a", "ltr"))

  // =====================================================================================================
  // N0 (processBracketPairs)
  // =====================================================================================================
  F(B(25, 26, 27), "n0.brackets", [st("r", list(co("a(b)", "rtl"), co("\u05d0(a)", "rtl"), co("\u05d0(a)\u05d1", "rtl"), co("a(\u05d0)b", "ltr"),
    co("\u05d0(\u05d1)a", "ltr"), co("a(\u05d0)", "ltr"), co("(\u05d0)a", "ltr"), co("a)b(\u05d0", "ltr"), co("a(b[\u05d0)c]", "ltr"), co("a{\u05d0}b", "ltr"),
    co("a<\u05d0>b", "ltr"), co("a(1)\u05d0", "ltr"), co("\u05d0(1)a", "rtl"), co("a()\u05d0", "ltr"), co("a(\u05d0 b)", "ltr"), co("\u05d0((a)b)", "rtl"),
    co("a(\u05d0(b)\u05d1)", "ltr"), co("\u05d0(\u{1D400})\u05d1", "rtl"), co("a(\u05d0\u{1D400})", "ltr")))], $("r"))
  F(B(26), "n0.numbersInside", [st("r", list(co("\u05d0 (1) a", "ltr"), co("\u05d0 (\u05d1) a", "ltr"), co("\u05d0 (1\u05d1) a", "ltr"), co("\u05d0 (\u0661) a", "ltr"),
    co("a (1) \u05d0", "rtl"), co("\u05d0 (1\u{1D400}) a", "ltr")))], $("r"))
  F(B(26), "n0.numbersInside.display", [...mount("\u05d0 (1) a", []), ...showLine("a"), bySpans("a", "ltr")], showOut("a", "ltr"))
  F(B(25, 30), "n0.acrossIsolate", [st("r", list(co("one(\u05d0\u05d7\u05ea)\u05e9\u05ea\u05d9\u05d9\u05dd", "ltr", [[4, 5, "rtl"]]),
    co("one(\u05d0\u05d7\u05ea)\u05e9\u05ea\u05d9\u05d9\u05dd", "ltr"), co("a(b)\u05d0", "ltr", [[1, 2, "rtl"]]), co("a(\u05d0)b", "ltr", [[2, 3, "ltr"]]),
    co("\u{1D400}(\u05d0\u05d7)\u05e9", "ltr", [[3, 4, "rtl"]])))], $("r"))
  // the bracket limit (view.BidiSpan.B28, Q15): the length of BracketStack, never reset, in one realm
  const N0D = (name: string, before: [string, string][], after: [string, string][]) =>
    F(B(28, 25), "n0.depth." + name, [...before.map(([s, d], i) => st("p" + i, co(s, d))), ...after.map(([s, d], i) => st("a" + i, co(s, d)))],
      {before: before.map((_, i) => $("p" + i)), after: after.map((_, i) => $("a" + i))})
  N0D("fresh", [], [["a(b)", "rtl"], ["a\u{1D400}(b)", "rtl"]])
  N0D("after62", [["(".repeat(62), "rtl"]], [["a(b)", "rtl"]])
  N0D("after63", [["(".repeat(63), "rtl"]], [["a(b)", "rtl"], ["a(b)", "rtl"], ["\u05d0(a)\u05d1", "ltr"], ["a\u{1D400}(b)", "rtl"]])
  N0D("after63closed", [["(".repeat(63) + ")".repeat(63), "rtl"]], [["a(b)", "rtl"]])
  N0D("after63brackets", [["[".repeat(30) + "{".repeat(33), "rtl"]], [["a(b)", "rtl"]])
  N0D("sameLine", [], [["(".repeat(63) + "a(b)", "rtl"], ["(".repeat(64) + "a(b)", "rtl"]])
  N0D("trivialLine", [["(".repeat(63), "ltr"]], [["a(b)", "rtl"]])
  N0D("sequential", [["()".repeat(70), "rtl"]], [["a(b)", "rtl"]])
  N0D("acrossIsolates", [], [["(".repeat(40) + "x" + "(".repeat(23) + "a(b)", "rtl"]])
  F(B(28, 25), "n0.depth.nextSegment",
    [st("a", co("(".repeat(63) + "x" + "b)c(d)", "rtl", [[63, 64, "ltr"]])), st("b", co("(".repeat(63) + "xb)c(d)", "rtl"))],
    {withIsolate: $("a"), withoutIsolate: $("b")},
    {note: "63 opening brackets, then in the segment after an isolate a closing bracket and a pair; then the same text without the isolate, analysed second in the same realm (BracketStack already 189 long)"})
  F(B(28, 25), "n0.depth.isolateSegments",
    [st("a", co("(".repeat(40) + "x" + "(".repeat(23) + "a(b)" + "y(c)", "rtl", [[40, 41, "ltr"]])), st("b", co("a(b)", "rtl"))],
    {sameLine: $("a"), after: $("b")}, {note: "40 opening brackets, an isolate, 23 more and a pair after it in the segment after the isolate, then a pair on the next line"})

  // =====================================================================================================
  // N1, N2 (processNeutrals)
  // =====================================================================================================
  F(B(29, 6), "n1.neutrals", [st("r", list(co("\u05d0 \u05d1", "ltr"), co("a \u05d0", "ltr"), co("\u05d0 a", "rtl"), co("a b", "rtl"), co("\u05d0 1", "ltr"),
    co("1 \u05d0", "ltr"), co("\u05d0 ", "ltr"), co(" \u05d0", "ltr"), co("\u05d0 \u0661", "ltr"), co("\u0661 \u05d0", "ltr"), co("a 1 b", "rtl"),
    co("\u05d0\u2000\u05d1", "ltr"), co("\u05d0\t\u05d1", "ltr"), co("\u05d0\u2028\u05d1", "ltr"), co("\u05d0\r\u05d1", "ltr"), co("\u05d0\r\n\u05d1", "ltr"),
    co("\u05d0\u200f\u05d1", "ltr"), co("\u05d0 \u{1D400}", "rtl"), co("\u{1D400} \u05d0", "ltr")))], $("r"), {variant: "CRLF, lone CR, U+2028 and tab as characters of the line"})
  F(B(30, 29), "n1.betweenIsolates", [st("r", list(co("\u05e9\u05dca-b\u05d5\u05dd", "ltr", [[2, 3, "ltr"], [4, 5, "ltr"]]),
    co("\u05d0-x-\u05d1", "ltr", [[2, 3, "ltr"]]), co("a-\u05d0-b", "rtl", [[2, 3, "rtl"]]), co("\u05d0 x ", "ltr", [[2, 3, "ltr"]]),
    co("\u05d0 x y \u05d1", "ltr", [[2, 3, "ltr"], [4, 5, "ltr"]]), co("\u05d0 \u{1D400} \u05d1", "ltr", [[2, 4, "ltr"]])))], $("r"))

  // =====================================================================================================
  // emitSpans
  // =====================================================================================================
  F(B(33, 32, "BidiSpan.level.B1"), "emit.ltrBase", [st("r", list(co("abc \u05d0\u05d1 def", "ltr"), co("abc \u05d0 12 \u05d1 def", "ltr"),
    co("abc \u05d0 \u0661\u0662 \u05d1 def", "ltr"), co("\u05d0\u05d1", "ltr"), co("abc \u0627 12", "ltr"), co("\u0661\u0662", "ltr"), co("1\u05d0", "ltr"),
    co("abc \u05d0 \u{1D400} \u05d1", "ltr")))], $("r"))
  F(B(32, 31), "emit.rtlBase", [st("r", list(co("\u05d0 abc \u05d1", "rtl"), co("\u05d0 12 \u05d1", "rtl"), co("\u05d0 a12 \u05d1", "rtl"), co("\u05d0 \u0661\u0662", "rtl"),
    co("abc \u05d0 def", "rtl"), co("\u05d0 \u{1D400}b \u05d1", "rtl")))], $("r"))
  F(B(31, 15, 36), "emit.isolates", [st("r", list(
    co("one -\u05e9\u05dc\u05d5\u05dd- two", "ltr", [[4, 10, "rtl"]]),
    co("\u05d0\u05d7\u05ea -hello- \u05e9\u05ea\u05d9\u05d9\u05dd", "rtl", [[4, 11, "ltr"]]),
    co("\u05d0\u05d7\u05ea -hello- \u05e9\u05ea\u05d9\u05d9\u05dd", "ltr", [[4, 11, "ltr"]]),
    co("abc", "ltr", [[0, 3, "rtl"]]), co("abc", "rtl", [[0, 3, "ltr"]]), co("abc", "ltr", [[0, 1, "rtl"], [1, 2, "rtl"], [2, 3, "rtl"]]),
    co("ab", "ltr", [[0, 1, "ltr"], [1, 2, "ltr"]]), co("\u05d0\u05d1", "rtl", [[0, 1, "rtl"], [1, 2, "rtl"]]),
    co("\u05d0 \u{1D400}\u{1D401} \u05d1", "rtl", [[2, 6, "ltr"]])))], $("r"))
  F(B(35), "emit.isolateLookahead", [st("r", list(
    co("\u05d0x\u05d1", "ltr", [[1, 2, "ltr"]]), co("\u05d0x", "ltr", [[1, 2, "ltr"]]), co("\u05d0xy", "ltr", [[1, 2, "ltr"]]),
    co("\u05d0xy\u05d1", "ltr", [[1, 2, "ltr"], [2, 3, "ltr"]]), co("\u05d0xya", "ltr", [[1, 2, "ltr"], [2, 3, "ltr"]]),
    co("a\u05d0b", "rtl", [[1, 2, "rtl"]]), co("a\u05d0", "rtl", [[1, 2, "rtl"]]), co("a\u05d0\u05d1b", "rtl", [[1, 2, "rtl"], [2, 3, "rtl"]]),
    co("a\u05d0\u05d1\u05d2", "rtl", [[1, 2, "rtl"], [2, 3, "rtl"]]), co("\u05d0\u{1D400}\u05d1", "ltr", [[1, 3, "ltr"]]), co("\u05d0\u{1D400}", "ltr", [[1, 3, "ltr"]])))], $("r"))
  F(B(34), "emit.isNum", [st("r", list(co("\u05d0\u0661x\u0662", "ltr", [[2, 3, "ltr"]]), co("\u05d0\u0661x\u0662", "rtl", [[2, 3, "ltr"]]),
    co("\u06271x2", "ltr", [[2, 3, "ltr"]]), co("\u05d01x2", "rtl", [[2, 3, "rtl"]]), co("\u05d0\u0661\u{1D400}\u0662", "ltr", [[2, 4, "ltr"]])))], $("r"))
  F(B(15, 36, "BidiSpan.level.B1"), "emit.nested", [st("r", list(co("one -\u05d0\u05d7\u05ea .two. \u05e9\u05ea\u05d9\u05d9\u05dd- three", "ltr", [[4, 21, "rtl", [[9, 14, "ltr"]]]]),
    co("abcdef", "ltr", [[1, 5, "rtl", [[2, 4, "ltr", [[3, 4, "rtl"]]]]]]), co("abcdef", "rtl", [[1, 5, "rtl", [[2, 4, "ltr"]]]]),
    co("a\u{1D400}bcd", "ltr", [[1, 5, "rtl", [[1, 3, "ltr"]]]])))], $("r"))
  F(B(36, "BidiSpan.level.B1"), "emit.dirSwap", [st("r", list(co("\u05d0\u05d1\u05d2", "ltr", [[1, 2, "ltr"]]), co("\u05d0\u05d1\u05d2", "ltr", [[1, 2, "rtl"]]),
    co("abc", "rtl", [[1, 2, "ltr"]]), co("abc", "rtl", [[1, 2, "rtl"]]), co("\u0643\u0648\u062f12ab34\u0627\u0644\u0645\u0631\u0622\u0629", "rtl", [[5, 7, "ltr"]]),
    co("\u0643\u0648\u062f12\u0645\u063134\u0627\u0644\u0645\u0631\u0622\u0629", "rtl", [[5, 7, "rtl"]]), co("\u05d0\u{1D400}\u05d2", "ltr", [[1, 3, "ltr"]])))], $("r"))
  F(B(37), "emit.splitOppositeRun", [st("r", list(co("\u05d0abc\u05d1", "ltr"), co("\u05d0abc\u05d1", "ltr", [[2, 3, "ltr"]]), co("\u05d0abc\u05d1", "ltr", [[2, 3, "rtl"]]),
    co("a\u05d0\u05d1\u05d2b", "rtl"), co("a\u05d0\u05d1\u05d2b", "rtl", [[2, 3, "rtl"]]), co("abcdef", "ltr", [[1, 5, "rtl", [[2, 4, "ltr"]]]]),
    co("\u05d0abc\u05d1", "rtl", [[2, 3, "ltr"]]), co("\u05d0 see code here \u05d1", "rtl", [[6, 10, "ltr"]]), co("\u05d0a\u{1D400}c\u05d1", "rtl", [[2, 4, "ltr"]])))], $("r"))
  F(B(36), "emit.isolateAtEnds", [st("r", list(co("one\u05d0\u05d7\u05ea -", "ltr", [[6, 7, "ltr"], [7, 8, "ltr"]]),
    co(" abc,\u05d0\u05d7\u05ea.", "ltr", [[0, 9, "rtl", [[1, 4, "ltr"]]]]), co("one\u05d0\u{1D400}", "ltr", [[4, 6, "ltr"]])))], $("r"))

  // the browser's display against the spans (view.BidiSpan.B37, motion-q1): isolates in an RTL editor
  const VIEW_CASES: [string, string, any[], string, ("ltr" | "rtl")][] = [
    ["seeCode.ltrIsolate", "\u05d0 see code here \u05d1", [RTL_THEME, isoExt([[6, 10, "ltr"]])], "B37", "rtl"],
    ["seeCode.none", "\u05d0 see code here \u05d1", [RTL_THEME], "B37", "rtl"],
    ["seeCode.auto", "\u05d0 see code here \u05d1", [RTL_THEME, isoExt([[6, 10, "auto"]])], "B37", "rtl"],
    ["seeCode.dirAttr", "\u05d0 see code here \u05d1", [RTL_THEME, isoExt([[6, 10, "dirAttr"]])], "B37", "rtl"],
    ["seeCode.ltrEditor", "\u05d0 see code here \u05d1", [isoExt([[6, 10, "ltr"]])], "B37", "ltr"],
    ["abc.ltrIsolate", "\u05d0abc\u05d1", [RTL_THEME, isoExt([[2, 3, "ltr"]])], "B37", "rtl"],
    ["abc.rtlIsolate", "\u05d0abc\u05d1", [RTL_THEME, isoExt([[2, 3, "rtl"]])], "B37", "rtl"],
    ["abc.none", "\u05d0abc\u05d1", [RTL_THEME], "B37", "rtl"],
    ["nestedInLtr", "x\u05d0abc\u05d1y", [isoExt([[1, 6, "rtl"], [3, 4, "ltr"]])], "B36", "ltr"],
    ["twoFields", "abcdef", [isoExt([[2, 4, "ltr"]]), isoExt([[1, 5, "rtl"]])], "B36", "ltr"],
    ["hebrewPairs", "a \u05d0\u05d1 \u05d2\u05d3 \u05d4 b", [isoExt([[5, 7, "rtl"]])], "B35", "ltr"],
    ["hebrewPairs.rtl", "a \u05d0\u05d1 \u05d2\u05d3 \u05d4 b", [RTL_THEME, isoExt([[5, 7, "rtl"]])], "B35", "rtl"],
    ["adlam.ltrEditor", "\u05d0 \u{1E900}\u{1E901} \u05d1", [], "B7", "ltr"],
    ["adlam.rtlEditor", "a \u{1E900}\u{1E901} b", [RTL_THEME], "B7", "rtl"],
    ["astral.ltrIsolate", "\u05d0 a\u{1D400} \u{1D401}b \u05d1", [RTL_THEME, isoExt([[5, 8, "ltr"]])], "B37", "rtl"],
  ]
  for (const [name, doc, exts, beh, dirName] of VIEW_CASES) {
    const behaviors = beh == "B37" ? B(37, 36) : beh == "B7" ? B(7) : B(Number(beh.slice(1)) as any, 37)
    F(behaviors, "display." + name, [...mount(doc, exts), ...showLine("a"), bySpans("a", dirName)], showOut("a", dirName),
      /[\u{10000}-\u{10FFFF}]/u.test(doc) ? {variant: "astral"} : {})
  }
  F(B(37, 36), "display.seeCode.ltrIsolate.mac", [...mount("\u05d0 see code here \u05d1", [RTL_THEME, isoExt([[6, 10, "ltr"]])]), ...showLine("a"), bySpans("a", "rtl")],
    showOut("a", "rtl"), {platform: "mac"})
  // the strings of webtest-bidi.ts "LTR context" and "RTL context" (:70-75): the spans, the order they give, the browser's
  for (const dirName of ["ltr", "rtl"] as const)
    F(B(31, 32, 33), "context." + dirName,
      [st("s", op("let", {value: TEST_CASES})),
       st("o", op("map", {over: $("s"), as: "x", do: list(sp(order($("x"), dirName)), op("spans.order", {of: order($("x"), dirName), dir: dirName}))})),
       st("b", op("page.browserOrder", {strings: $("s"), dir: dirName}))],
      {spansAndOrder: $("o"), browser: $("b")})

  // =====================================================================================================
  // BidiSpan, Direction
  // =====================================================================================================
  F(B(38, "BidiSpan.dir.B1", "BidiSpan.from.B1", "BidiSpan.to.B1", "BidiSpan.level.B1"), "span.props",
    [st("r", list(...[0, 1, 2, 3, 4].map(l => op("span.props", {of: op("span.make", {from: 1, to: 4, level: l})})))),
     st("c", op("map", {over: order("a \u05d0\u{1D400} 1", "rtl"), as: "x", do: op("span.props", {of: $("x")})}))],
    {made: $("r"), computed: $("c")})
  F(B(39), "span.side", [st("r", list(...[[0, "ltr"], [1, "ltr"], [0, "rtl"], [1, "rtl"], [2, "rtl"], [3, "ltr"]].map(([l, d]) =>
    list(op("span.side", {of: op("span.make", {from: 2, to: 5, level: l}), end: false, dir: d}), op("span.side", {of: op("span.make", {from: 2, to: 5, level: l}), end: true, dir: d})))))],
    $("r"))
  for (const dir of ["ltr", "rtl"])
    F(B(39), "span.side.computed." + dir, [st("r", op("map", {over: order("a \u05d0\u{1D400} 1\u{1E900}", dir), as: "x",
      do: list(op("span.props", {of: $("x")}), op("span.side", {of: $("x"), end: false, dir}), op("span.side", {of: $("x"), end: true, dir}))}))],
      $("r"), {variant: "astral", note: "the sides of each span cm6 computes for a line with astral characters"})
  F(B(40), "span.forward", [st("r", list(...[[0, "ltr"], [1, "ltr"], [0, "rtl"], [1, "rtl"], [2, "rtl"], [2, "ltr"]].map(([l, d]) =>
    list(op("span.forward", {of: op("span.make", {from: 2, to: 5, level: l}), forward: true, dir: d}), op("span.forward", {of: op("span.make", {from: 2, to: 5, level: l}), forward: false, dir: d})))))],
    $("r"))
  {
    const ord = st("o", list(...[[0, 3, 0], [3, 6, 1], [6, 9, 2], [9, 12, 1]].map(([from, to, level]) => op("span.make", {from, to, level}))))
    const q = (index: number, level: number, assoc: number) => op("capture", {do: op("span.find", {order: $("o"), index, level, assoc})})
    F(B(41, 42), "span.find", [ord, st("r", op("record", {of: {
      inside: list(q(1, -1, 0), q(4, -1, 0), q(7, -1, 0)),
      boundary3: list(q(3, -1, 0), q(3, -1, -1), q(3, -1, 1), q(3, 0, 1), q(3, 1, -1)),
      boundary6: list(q(6, -1, 0), q(6, -1, -1), q(6, -1, 1), q(6, 2, -1)),
      ends: list(q(0, -1, -1), q(12, -1, 1), q(12, -1, 0)),
      outside: list(q(-1, -1, 0), q(13, -1, 0)),
      levelMatchFirst: q(3, 1, 0), levelNone: q(4, 5, 1)}}))], $("r"))
    const eq = st("o", list(...[[0, 2, 1], [2, 4, 1], [4, 6, 1]].map(([from, to, level]) => op("span.make", {from, to, level}))))
    const qe = (index: number, level: number, assoc: number) => op("span.find", {order: $("o"), index, level, assoc})
    F(B(41), "span.find.equalLevels", [eq, st("r", list(qe(2, -1, 0), qe(2, -1, -1), qe(2, -1, 1), qe(4, -1, 0), qe(2, 1, 1), qe(4, 1, -1)))], $("r"))
    F(B(41, 10), "span.find.emptyLine", [st("r", list(op("span.find", {order: order("", "rtl"), index: 0, level: -1, assoc: 1}),
      op("span.find", {order: order("", "ltr"), index: 0, level: -1, assoc: -1})))], $("r"))
    F(B(41, "BidiSpan.from.B1"), "span.find.computed", [st("o", order("ab\u{1D400}\u05d0\u05d1 12", "ltr")), st("s", sp($("o"))),
      st("r", op("map", {over: op("ints", {from: 0, to: 9}), as: "i", do: list(
        op("span.find", {order: $("o"), index: $("i"), level: -1, assoc: -1}), op("span.find", {order: $("o"), index: $("i"), level: -1, assoc: 0}),
        op("span.find", {order: $("o"), index: $("i"), level: -1, assoc: 1}))}))],
      {spans: $("s"), byIndex: $("r")}, {variant: "astral"})
  }
  // the throw at bidi.ts:111 (view.BidiSpan.B42): uncaught, as a program's last step
  FX(B(42, 41), "span.find.throw.below", op("span.find", {order: order("ab\u{1D400}", "ltr"), index: -1, level: -1, assoc: 0}))
  FX(B(42, 41), "span.find.throw.above", op("span.find", {order: order("ab\u{1D400}\u05d0", "rtl"), index: 6, level: -1, assoc: 1}))
  FX(B(42), "span.find.throw.emptyOrder", op("span.find", {order: op("list", {of: []}), index: 0, level: -1, assoc: 0}))
  F(V("Direction.B1", "Direction.LTR.B1", "Direction.RTL.B1"), "direction.enum", [st("r", op("direction"))], $("r"))
  {
    const I: Iso[] = [[1, 3, "rtl", [[2, 3, "ltr"]]], [4, 6, "ltr"]]
    const e = (a: Iso[], b: Iso[]) => op("bidi.isolatesEq", {a, b})
    F(V("EditorView.bidiSpans.B1"), "isolatesEq", [st("i", op("bidi.isolates", {of: I})), st("r", op("record", {of: {
      empty: e([], []), self: op("bidi.isolatesEq", {a: $("i"), b: $("i")}), equalCopies: e(I, I.map(x => [...x]) as Iso[]),
      length: e([[1, 3, "rtl"]], []), from: e([[1, 3, "rtl"]], [[0, 3, "rtl"]]), to: e([[1, 3, "rtl"]], [[1, 4, "rtl"]]),
      direction: e([[1, 3, "rtl"]], [[1, 3, "ltr"]]), inner: e([[1, 3, "rtl", [[2, 3, "ltr"]]]], [[1, 3, "rtl", [[2, 3, "rtl"]]]]),
      innerLength: e([[1, 3, "rtl", [[2, 3, "ltr"]]]], [[1, 3, "rtl"]]), order: e([[1, 2, "rtl"], [3, 4, "rtl"]], [[3, 4, "rtl"], [1, 2, "rtl"]]),
      deepInner: e([[0, 9, "rtl", [[1, 8, "ltr", [[2, 3, "rtl"]]]]]], [[0, 9, "rtl", [[1, 8, "ltr", [[2, 4, "rtl"]]]]]])}}))], $("r"))
  }
  // EditorView.bidiSpans keeps its cached order while the line's isolates compare equal (isolatesEq): a change on
  // another line, then reconfigurations to equal and to different isolates
  {
    const doc = "\u05d0a\u{1D400}c\u05d1\nxyz"
    const steps = [
      st("c", op("compartment.make")),
      ...mount(doc, [RTL_THEME, op("compartment.of", {comp: $("c"), ext: isoExt([[2, 4, "ltr"]])})]),
      st("o1", op("view.bidiSpans", {view: $("v"), line: 1})), st("o2", op("view.bidiSpans", {view: $("v"), line: 1})),
      op("view.dispatch", {view: $("v"), spec: {changes: {from: 9, insert: "!"}}}),
      st("o3", op("view.bidiSpans", {view: $("v"), line: 1})),
      op("view.dispatch", {view: $("v"), spec: op("record", {of: {effects: op("effect.reconfigure", {comp: $("c"), ext: isoExt([[2, 4, "ltr"]])})}})}),
      st("o4", op("view.bidiSpans", {view: $("v"), line: 1})),
      op("view.dispatch", {view: $("v"), spec: op("record", {of: {effects: op("effect.reconfigure", {comp: $("c"), ext: isoExt([[2, 4, "rtl"]])})}})}),
      st("o5", op("view.bidiSpans", {view: $("v"), line: 1})),
      st("same", list(op("same", {a: $("o1"), b: $("o2")}), op("same", {a: $("o1"), b: $("o3")}), op("same", {a: $("o3"), b: $("o4")}), op("same", {a: $("o4"), b: $("o5")}))),
      st("s", list(sp($("o1")), sp($("o3")), sp($("o4")), sp($("o5")))),
    ]
    F(V("EditorView.bidiSpans.B1"), "bidiSpans.cache", steps, {same: $("same"), spans: $("s")},
      {note: "same: [o1 o2 (no update between), o1 o3 (change on line 2), o3 o4 (equal isolates), o4 o5 (isolate direction changed)]", variant: "astral"})
  }
  // autoDirection (view.EditorView^bidiIsolatedRanges.B1): direct, and through auto isolates in a view
  F(V("EditorView^bidiIsolatedRanges.B1", "Direction.LTR.B1", "Direction.RTL.B1"), "autoDirection", [st("r", op("record", {of: Object.fromEntries(([
    ["latin", "abc"], ["hebrew", "\u05d0"], ["arabic", "\u0627"], ["digits", "123"], ["arabicDigits", "\u0661"], ["empty", ""], ["spaceThenRtl", " \u05d0a"],
    ["spaceThenLtr", " a\u05d0"], ["astralRtl", "\u{1E900}"], ["astralThenRtl", "\u{1F600}\u05d0"], ["rlm", "\u200f\u05d0"], ["nsm", "\u064b\u05d0"],
    ["presentationHebrew", "\ufb1d"], ["presentationArabicA", "\ufb50"], ["presentationArabicB", "\ufe70"], ["syriac", "\u0710"], ["cjk", "\u4e00"],
    ["percentThenAl", "%\u0627"], ["anThenL", "\u0661a"], ["crlfThenR", "\r\n\u05d0"], ["u2028ThenL", "\u2028a"], ["markThenR", "a\u0301"],
  ] as [string, string][]).map(([k, t]) => [k, op("bidi.autoDirection", {text: t})])), })),
    st("ranges", list(op("bidi.autoDirection", {text: "ab\u05d0", from: 2, to: 3}), op("bidi.autoDirection", {text: "ab", from: 1, to: 1}),
      op("bidi.autoDirection", {text: "\u05d0bc", from: 1, to: 3}), op("bidi.autoDirection", {text: "\u{1D400}\u05d0", from: 1, to: 3}),
      op("bidi.autoDirection", {text: "a\u05d0", from: 1, to: 1})))],
    {whole: $("r"), ranges: $("ranges")})
  for (const [name, doc, exts, dirName] of [
    ["test", " abc,\u05d0\u05d7\u05ea.", [isoExt([[1, 4, "ltr"]]), isoExt([[0, 9, "auto"]])], "ltr"],
    ["testDirAttr", " abc,\u05d0\u05d7\u05ea.", [isoExt([[1, 4, "dirAttr"]]), isoExt([[0, 9, "auto"]])], "ltr"],
    ["digitsInRtl", "\u05d0 123 \u05d1", [RTL_THEME, isoExt([[2, 5, "auto"]])], "rtl"],
    ["hebrewInLtr", "a \u05d0\u05d1 b", [isoExt([[2, 4, "auto"]])], "ltr"],
    ["astralInRtl", "\u05d0 \u{1E900}\u05d1 \u05d2", [RTL_THEME, isoExt([[2, 5, "auto"]])], "rtl"],
  ] as [string, string, any[], "ltr" | "rtl"][])
    F(V("EditorView^bidiIsolatedRanges.B1"), "autoDirection.view." + name, [...mount(doc, exts), ...showLine("a"), bySpans("a", dirName)], showOut("a", dirName),
      doc.includes("\u{1E900}") ? {variant: "astral"} : {})

  // =====================================================================================================
  // moveVisually
  // =====================================================================================================
  F(MV(1, 7), "mv.emptyLine", [st("m0", op("bidi.movedOver")), st("r", list(mv("", "ltr", [0, -1], true), mv("", "ltr", [0, 1], false), mv("", "rtl", [0, 0], true),
    mvOn(["\u{1D400}", "", "x"], 2, "ltr", [3, 0], true)))], {initial: $("m0"), results: $("r")})
  F(MV(2, 7), "mv.lineStart", [st("r", list(mv("abc", "ltr", [0, -1], false), mv("abc", "ltr", [0, -1], true), mv("\u05d0\u05d1", "rtl", [0, -1], true),
    mv("abc", "rtl", [0, -1], true), mv("ab\u05d0", "ltr", [0, -1], true), mvOn(["xy", "\u{1D400}b"], 2, "ltr", [3, -1], true), mvOn(["xy", "\u{1D400}b"], 2, "ltr", [3, -1], false)))], $("r"))
  F(MV(3, 7), "mv.lineEnd", [st("r", list(mv("abc", "ltr", [3, 1], true), mv("abc", "ltr", [3, 1], false), mv("\u05d0\u05d1", "rtl", [2, 1], false),
    mv("abc", "rtl", [3, 1], false), mvOn(["xy", "b\u{1D400}"], 2, "ltr", [6, 1], false), mvOn(["xy", "b\u{1D400}"], 2, "ltr", [6, 1], true)))], $("r"))
  F(MV(5, 8, 10), "mv.plain", [st("r", list(mv("abc", "ltr", [1, 0], true), mv("abc", "ltr", [1, 0], false), mv("abc", "ltr", [2, -1], true), mv("abc", "ltr", [0, 1], false),
    mv("abc", "ltr", [0, 0], false), mv("abc", "ltr", [3, 0], true), mv("abc", "ltr", [2, 0], true), mv("a\u{1D400}", "ltr", [1, 0], true)))], $("r"))
  F(MV(8, 10), "mv.rtl", [st("r", list(mv("\u05d0\u05d1\u05d2", "rtl", [1, 0], true), mv("\u05d0\u05d1\u05d2", "rtl", [1, 0], false), mv("\u05d0\u05d1\u05d2", "ltr", [1, 0], true),
    mv("\u05d0\u05d1\u05d2", "ltr", [1, 0], false), mv("\u05d0\u05d1\u05d2", "ltr", [0, 0], true), mv("\u05d0\u05d1\u05d2", "ltr", [3, 0], false),
    mvOn(["\u{1D400}", "\u05d0\u05d1\u05d2"], 2, "rtl", [4, 0], true)))], $("r"))
  F(MV(4, 9), "mv.spanBoundary", [st("r", list(mv("ab\u05d0\u05d1cd", "ltr", [2, 0], true), mv("ab\u05d0\u05d1cd", "ltr", [2, -1], true), mv("ab\u05d0\u05d1cd", "ltr", [2, 1], true),
    mv("ab\u05d0\u05d1cd", "ltr", [2, 1, 1], true), mv("ab\u05d0\u05d1cd", "ltr", [4, 1, 1], true), mv("ab\u05d0\u05d1cd", "ltr", [4, 0], true),
    mv("ab\u05d0\u05d1cd", "ltr", [3, 0], true), mv("ab\u05d0\u05d1cd", "ltr", [4, -1, 0], false), mv("a\u{1D400}\u05d0\u05d1cd", "ltr", [3, 1], true)))], $("r"))
  F(MV(9, 10), "mv.lowerLevelNext", [st("r", list(mv("\u05d0ab", "rtl", [3, 1], false), mv("\u05d0ab", "rtl", [1, 0, 2], false), mv("\u05d0ab", "rtl", [2, 0], true),
    mv("ab\u05d0", "rtl", [0, -1], true), mv("ab\u05d0", "rtl", [2, 0, 2], false), mv("ab\u05d0", "rtl", [1, 0, 2], false), mv("\u05d0a\u{1D400}", "rtl", [4, 1], false)))], $("r"))
  {
    const T1 = "abc \u0627 12", T2 = "\u05d0 ab 12"
    F(MV(5, 9, 10), "mv.spanExit", [st("r", op("record", {of: {
      rSpan: list(mv("ab\u05d0\u05d1cd", "ltr", [3, 0], true), mv("ab\u05d0\u05d1cd", "ltr", [3, 0], false)),
      order: co(T1, "ltr"),
      starts: list(...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(h => list(mv(T1, "ltr", [h, 0], true), mv(T1, "ltr", [h, 0], false)))),
      rtlOrder: co(T2, "rtl"),
      rtlStarts: list(...[0, 1, 2, 3, 4, 5, 6, 7].map(h => list(mv(T2, "rtl", [h, 0], true), mv(T2, "rtl", [h, 0], false)))),
      astral: list(mv("ab\u05d0\u{1D400}", "ltr", [3, 0], true), mv("ab\u05d0\u{1D400}", "ltr", [5, 0], false))}}))], $("r"))
  }
  F(MV(4), "mv.bidiLevel", [st("r", list(mv("ab\u05d0\u05d1cd", "ltr", [2, 0, 0], true), mv("ab\u05d0\u05d1cd", "ltr", [2, 0, 1], true), mv("ab\u05d0\u05d1cd", "ltr", [2, 0, 5], true),
    mv("ab\u05d0\u05d1cd", "ltr", [2, 0], true), mv("ab\u05d0\u05d1cd", "ltr", [4, 0, 1], true), mv("ab\u05d0\u05d1cd", "ltr", [4, 0, 0], true),
    mv("\u{1D400}\u05d0\u05d1cd", "ltr", [2, 0, 1], true)))], $("r"))
  F(MV(6, 7), "mv.clusters", [st("r", list(mv("ae\u0301x", "ltr", [1, 0], true), mv("ae\u0301x", "ltr", [3, 0], false), mv("a\u{1F600}b", "ltr", [1, 0], true),
    mv("a\u{1F600}b", "ltr", [3, 0], false), mv("a\u{1F600}b", "ltr", [2, 0], true), mv("a\r\nb", "ltr", [1, 0], true), mv("\u05d0\u05b0\u05d1", "rtl", [0, -1], true),
    mv("a\u{1F468}\u200d\u{1F3A4}b", "ltr", [1, 0], true), mv("a\u{1F1E9}\u{1F1EA}b", "ltr", [1, 0], true), mv("a\u{1F4AA}\u{1F3FD}b", "ltr", [1, 0], true),
    mv("\u1100\u1161a", "ltr", [0, 0], true), mv("a\u2028b", "ltr", [1, 0], true), mv("a\rb", "ltr", [1, 0], true)))], $("r"),
    {variant: "clusters, CRLF, lone CR and U+2028 inside a line"})
  F(MV(6, 7), "mv.clusterClamp", [st("r", list(mv("\u0621AB\u200c\u0621", "rtl", [3, 0], true), mv("\u0621AB\u200c\u0621", "rtl", [3, 0], false),
    mv("\u0621AB\u200c\u0621", "rtl", [4, 0], true), mv("\u0621AB\u200c\u0621", "rtl", [4, 0], false), mv("a\u05d0\u0301", "ltr", [1, 0], true),
    mv("\u05d0e\u0301", "rtl", [1, 0], true), mv("\u{1D400}\u05d0\u0301", "ltr", [2, 0], true)))], $("r"))
  F(MV(4, 7), "mv.out", [st("r", list(op("capture", {do: mv("abc", "ltr", [5, 0], true)}), op("capture", {do: mv("abc", "ltr", [-1, 0], true)}),
    op("capture", {do: mvOn(["ab", "\u{1D400}c"], 2, "ltr", [1, 0], true)}), op("bidi.movedOver")))], $("r"),
    {note: "a head outside the line: find throws (bidi.ts:111); movedOver keeps its value"})
  FX(B(42).concat(MV(4)), "mv.out.uncaught", op("bidi.moveVisually", {line: lineOf("a\u{1D400}"), order: order("a\u{1D400}", "ltr"), dir: "ltr", start: cur(5, 0), forward: true}))
  F(MV(7), "mv.movedOver", [st("a", mv("abc", "ltr", [1, 0], true)), st("b", mv("abc", "ltr", [3, 1], true)), st("c", mv("abc", "ltr", [0, -1], false)),
    st("d", mv("", "ltr", [0, 0], true)), st("e", mv("a\u{1D400}", "ltr", [1, 0], true)), st("f", mv("a\u{1D400}", "ltr", [3, 0], true))],
    {step: $("a"), nullAtEnd: $("b"), nullAtStart: $("c"), nullEmpty: $("d"), astral: $("e"), astralAfter: $("f")})

  // walks: webtest-bidi.ts "motion" on its 20 strings, and further lines
  TEST_CASES.forEach((s, i) => F(MV(4, 5, 6, 8, 9, 10, 11), "walk.test." + i,
    [st("r", list(walk(s, "ltr", true), walk(s, "ltr", false), walk(s, "rtl", true), walk(s, "rtl", false)))], $("r"),
    {note: "ltr forward, ltr backward, rtl forward, rtl backward"}))
  ;["a\u{1F600}b", "\u05d0\u{1F600}\u05d1", "ae\u0301", "\u0621AB\u200c\u0621", "a\r\nb", "\u05d0 a(b) 12%", "ab\u05d0\u05d1cd"].forEach((s, i) =>
    F(MV(4, 5, 6, 8, 9, 10, 11), "walk.extra." + i, [st("r", list(walk(s, "ltr", true), walk(s, "ltr", false), walk(s, "rtl", true), walk(s, "rtl", false)))], $("r"),
      {note: "ltr forward, ltr backward, rtl forward, rtl backward"}))
  F(MV(11), "walk.isolates", [st("r", list(
    walk("one -\u05e9\u05dc\u05d5\u05dd- two", "ltr", true, [[4, 7, "rtl"], [7, 10, "rtl"]]), walk("one -\u05e9\u05dc\u05d5\u05dd- two", "ltr", false, [[4, 7, "rtl"], [7, 10, "rtl"]]),
    walk("one -\u05d0\u05d7\u05ea .two. \u05e9\u05ea\u05d9\u05d9\u05dd- three", "ltr", true, [[4, 21, "rtl", [[9, 14, "ltr"]]]]),
    walk("one -\u05d0\u05d7\u05ea .two. \u05e9\u05ea\u05d9\u05d9\u05dd- three", "ltr", false, [[4, 21, "rtl", [[9, 14, "ltr"]]]]),
    walk("a \u{1D400}\u05d0 b", "ltr", true, [[2, 4, "rtl"], [4, 5, "rtl"]])))], $("r"))
  F(MV(11).concat(B(37)), "walk.splitRun", [st("r", list(co("\u05d0 see code here \u05d1", "rtl", [[6, 10, "ltr"]]),
    walk("\u05d0 see code here \u05d1", "rtl", true, [[6, 10, "ltr"]], 76), walk("\u05d0 see code here \u05d1", "rtl", false, [[6, 10, "ltr"]], 76),
    walk("\u05d0 see code here \u05d1", "rtl", true, [], 76), walk("\u05d0 see code here \u05d1", "rtl", false, [], 76),
    walk("\u05d0 see \u{1D400}x here \u05d1", "rtl", true, [[6, 9, "ltr"]], 76)))], $("r"),
    {note: "spans with the isolate, then walks of at most 76 steps: with the isolate forward and backward, without it forward and backward, an astral variant forward"})
  // webtest-bidi.ts "handles extending characters" (:103-112) and "handles a misplaced non-joiner" (:114-127)
  {
    const points = [0, 1, 4, 6, 7, 8, 10, 12, 13, 18, 22, 33, 34, 38, 42]
    F(MV(6, 10), "test.extending", [st("l", lineOf(EXTENDING)), st("o", order(EXTENDING, "ltr")), st("s", sp($("o"))),
      st("r", list(...points.slice(1).map((pt, i) => list(
        op("bidi.moveVisually", {line: $("l"), order: $("o"), dir: "ltr", start: cur(points[i], 0, 0), forward: true}),
        op("bidi.moveVisually", {line: $("l"), order: $("o"), dir: "ltr", start: cur(pt, 0, 0), forward: false})))))],
      {spans: $("s"), steps: $("r")}, {note: "per point pair of the test: forward from points[i - 1], backward from points[i]"})
    const doc = "\u0621AB\u200c\u0621"
    F(MV(6, 10, 11), "test.nonJoiner", [st("r", list(co(doc, "rtl"),
      op("bidi.walk", {line: lineOf(doc), order: order(doc, "rtl"), dir: "rtl", start: cur(0), forward: true, max: 20}),
      op("bidi.walk", {line: lineOf(doc), order: order(doc, "rtl"), dir: "rtl", start: cur(doc.length), forward: false, max: 20})))], $("r"),
      {note: "spans, then walks from cursor(0) forward and cursor(length) backward, at most 20 steps"})
  }
  // through the view: EditorView.moveByChar on the line of view.BidiSpan.B37 (motion-q1)
  {
    const doc = "\u05d0 see code here \u05d1"
    for (const [name, exts] of [["isolate", [RTL_THEME, isoExt([[6, 10, "ltr"]])]], ["none", [RTL_THEME]]] as [string, any[]][])
      F(MV(11).concat(B(37)), "moveByChar.splitRun." + name, [...mount(doc, exts),
        st("f", op("view.moveByCharSteps", {view: $("v"), start: cur(0, -1), forward: true, count: 24})),
        st("b", op("view.moveByCharSteps", {view: $("v"), start: cur(17, 1), forward: false, count: 24}))],
        {forwardFromStart: $("f"), backwardFromEnd: $("b")})
    F(MV(7, 11), "moveByChar.by.none", [...mount(doc, [RTL_THEME]), st("log", op("list", {of: []})),
      st("r", op("cursor.parts", {of: op("view.moveByChar", {view: $("v"), start: cur(0, -1), forward: true, by: op("fn.by", {log: $("log")})})}))],
      {result: $("r"), byCalls: $("log")}, {note: "a `by` that never stops: moveByChar runs to the document end, `by` sees movedOver of each step"})
    F(MV(7, 11), "moveByChar.by.astral", [...mount("\u05d0 a\u{1D400}b \u05d1", [RTL_THEME]), st("log", op("list", {of: []})),
      st("r", op("cursor.parts", {of: op("view.moveByChar", {view: $("v"), start: cur(0, -1), forward: true, by: op("fn.by", {log: $("log"), steps: 3})})}))],
      {result: $("r"), byCalls: $("log")}, {variant: "astral"})
    FT(MV(11).concat(B(37)), "moveByChar.by.isolate.cycles", [...mount(doc, [RTL_THEME, isoExt([[6, 10, "ltr"]])]),
      st("r", op("cursor.parts", {of: op("view.moveByChar", {view: $("v"), start: cur(0, -1), forward: true, by: op("fn.by", {})})}))],
      {result: $("r")}, 3000, {note: "a `by` that never stops on the line where the motion cycles: the call does not return; the page stops it at 3,000 ms"})
  }

  // =====================================================================================================
  // seeded lines: analysis in both directions and walks both ways
  // =====================================================================================================
  const UNITS = ["a", "b", "Z", "1", "2", ",", ".", "%", "$", " ", "\t", "(", ")", "[", "]", "\u05d0", "\u05d1", "\u0627", "\u0628", "\u0661",
    "\u064b", "\u{1D400}", "\u0301", "\u06f1"]
  const randomLine = (maxCp: number) => {
    const n = 1 + R.int(maxCp), cps: string[] = []
    for (let i = 0; i < n; i++) cps.push(R.pick(UNITS))
    const starts: number[] = []
    let text = ""
    for (const c of cps) { starts.push(text.length); text += c }
    starts.push(text.length)
    // isolates at code point boundaries: 0 to 2 at the top level, sorted and disjoint, one nested inside with chance
    const isos: Iso[] = []
    const want = R.int(3)
    let lo = 0
    for (let k = 0; k < want && lo < cps.length; k++) {
      const a = lo + R.int(cps.length - lo), b = a + 1 + R.int(cps.length - a)
      if (b > cps.length) break
      const iso: Iso = [starts[a], starts[b], R.chance(0.5) ? "rtl" : "ltr"]
      if (b - a >= 3 && R.chance(0.4)) { const ia = a + 1 + R.int(b - a - 2), ib = ia + 1; iso.push([[starts[ia], starts[ib], R.chance(0.5) ? "rtl" : "ltr"]]) }
      isos.push(iso)
      lo = b
    }
    return {text, isos}
  }
  for (let f = 0; f < 8; f++) {
    const lines = Array.from({length: 5}, () => randomLine(16))
    F(B(15, 16, 29, 31, 32, 38, "BidiSpan.from.B1", "BidiSpan.to.B1", "BidiSpan.level.B1").concat(MV(4, 6, 8, 9, 10)), "seeded." + f,
      lines.map(({text, isos}, i) => st("r" + i, list(co(text, "ltr", isos), co(text, "rtl", isos),
        walk(text, "ltr", true, isos), walk(text, "ltr", false, isos), walk(text, "rtl", true, isos), walk(text, "rtl", false, isos)))),
      Object.fromEntries(lines.map((_, i) => ["line" + i, $("r" + i)])),
      {seed: SEED, note: "per line: spans ltr, spans rtl, walks ltr forward, ltr backward, rtl forward, rtl backward"})
  }
  {
    const big: string[] = []
    for (let i = 0; i < 1600; i++) big.push(R.pick(UNITS))
    const text = big.join("")
    const isos: Iso[] = []
    let pos = 0
    for (let i = 0; i < big.length; i++) { if (i % 100 == 50 && i + 10 < big.length) isos.push([pos, pos + big.slice(i, i + 10).join("").length, i % 200 == 50 ? "rtl" : "ltr"]); pos += big[i].length }
    F(B(15, 38, 32), "seeded.big", [st("a", op("count", {of: order(text, "ltr", isos)})), st("b", co(text, "rtl", isos)),
      st("w", walk(text, "rtl", true, isos, 60))],
      {ltrSpanCount: $("a"), rtl: $("b"), rtlWalk: $("w")}, {seed: SEED, note: "1,600 code points, an isolate of 10 code points every 100"})
  }

  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
