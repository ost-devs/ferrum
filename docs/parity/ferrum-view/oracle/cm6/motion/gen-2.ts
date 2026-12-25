// Generator of chunk `motion` (ferrum-view), part 2: the fixtures of docs/parity/ferrum-view/fixtures/motion.jsonl for
// the behaviors of raw/motion-behaviors.jsonl that cite mirrors/cm6/view/src/cursor.ts, the chunk's EditorView members
// (editorview.ts:697-870, :1043, :1123, :1132) and MarkDecorationSpec.bidiIsolate (decoration.ts:34), and for the
// throws at editorview.ts:587, state/src/text.ts:40 and tile.ts:259. It appends after part 1's fixtures (gen-1.ts),
// with ids from F0167 on (oracle/cm6/order.json runs gen-1.ts, then this file).
// Run from the repository root, after gen-1.ts (tools/spec_check.py runs both in a scratch copy):
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/motion/gen-2.ts
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts
// (linux; the test font gives 8 px to an ASCII, Hebrew, Arabic or astral letter and 16 px to a CJK character, the line
// height is 22.390625 px and the text height 18 px), each program in a fresh document and realm. Coordinates are
// computed in the program from the view's own layout (view.layout, view.coordsAtPos), never written as pixels.
// The inputs come from the (a) run's page probes docs/parity/ferrum-view/oracle/cm6/motion/probe-page-motion.ts and
// probe-page-coords.ts (their case names kept in `case`), with an astral variant of each and the cases the card names
// (posAtCoords outside the viewport, decision view.cm6.035.d1; moving up and down from a line below the viewport,
// motion-q5; precise posAtCoords on drawn empty lines and the empty document, motion-q6; moveByChar across lines of
// another direction with perLineTextDirection, motion-q4).
//
// Seed: 20261223 (rng of @harness/lib): 4 seeded fixtures of posAtCoords sweeps (24 points each, drawn inside the
// content box) on lines of 1 to 12 code points drawn from 12 units of every class; every other fixture is fixed.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input, single element, many: the empty document (posAtCoords, coordsAtPos), empty lines at the document's
//     start, middle and end (posAtCoords, moveByChar, moveToLineBoundary, groupAt), a line of one character, a
//     document of 600 lines in a 200 px editor (viewport edges), a line of 4,097 and 5,000 units (bidiSpans), no
//     atomic range set, one, two sets, one set of two ranges;
//   equal and duplicate elements, the same object reused: moveByChar, moveByGroup and moveVertically at the document's
//     edges return their argument itself (same), bidiSpans twice (the same array) and after updates, skipAtomsForSelection
//     returning the same selection, two cursors merged into one, an atomic-range function called per motion;
//   adjacent, overlapping, nested: atomic ranges adjacent, overlapping in one set and across sets, nested; block
//     widgets before and after a line and in mid-line, a block replace across a line break, point widgets on either
//     side of a position, an isolate inside an auto isolate;
//   boundaries: positions 0 and the document's length, line starts and ends with assoc -1 and 1, the viewport's first
//     and last line, the document's top and bottom pixel and half a pixel past them, the left and right content edge,
//     the shared edge of two characters, the middle of a block widget, positions -1 and length + 1 (the throws),
//     wrap points, the MaxBidiLine of 4,096 units;
//   consumer and extreme values: moveVertically with distance 1, 30, 45, 150, 2000 and 4000 (page motion), a goal
//     column of 1000, posAtCoords with NaN, x -50 and 500, coordsAtPos side -1 and 1, moveToLineBoundary with
//     includeWrap false (cursorLineStart/End), a `by` predicate that never stops and one that stops at once;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: Latin, Hebrew, Arabic, CJK and astral letters in the documents;
//     a document with CRLF (one break) and U+2028 (inside a line), a lone CR (a break); grapheme clusters (combining
//     mark, ZWJ family, flag pair) in moveByChar, groupAt and posAtCoords;
//   100 times the typical size: 600-line documents (typical: a few lines) and lines of 4,097 and 5,000 units.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/motion.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 167
const SEED = 20261223
const R = rng(SEED)
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "motion") ITEM[r.id] = r.item_id }

// behavior ids
const ev = (m: string, ns: number[]) => ns.map(n => `view.EditorView.${m}.B${n}`)
const MB = (...ns: number[]) => ev("moveByChar", ns)
const GB = (...ns: number[]) => ev("moveByGroup", ns)
const LB = (...ns: number[]) => ev("moveToLineBoundary", ns)
const VB = (...ns: number[]) => ev("moveVertically", ns)
const AR = (...ns: number[]) => ns.map(n => "view.EditorView^atomicRanges.B" + n)
const PB = (...ns: number[]) => ev("posAtCoords", ns)
const PS = ["view.EditorView.posAndSideAtCoords.B1"]
const CB = (...ns: number[]) => ev("coordsAtPos", ns)
const CF = ["view.EditorView.coordsForChar.B1"]
const TD = ["view.EditorView.textDirection.B1"]
const TDA = (...ns: number[]) => ev("textDirectionAt", ns)
const BS = (...ns: number[]) => ev("bidiSpans", ns)
const VLS = ["view.EditorView.visualLineSide.B1"]
const PL = ["view.EditorView^perLineTextDirection.B1"]
const BIR = ["view.EditorView^bidiIsolatedRanges.B2"]
const MDS = ["view.MarkDecorationSpec.bidiIsolate.B1"]

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const adv = (ms: number) => op("clock.advance", {ms})
const list = (...of: any[]) => op("list", {of})
const rec = (of: Record<string, any>) => op("record", {of})
const get = (e: any, ...keys: (string | number)[]) => keys.reduce((x, k) => op("item", {of: x, index: k}), e)
const add = (...of: any[]) => op("add", {of})
const half = (a: any, b: any) => op("div", {a: add(a, b), b: 2})
const cur = (head: number, assoc = 0, bidiLevel?: number, goalColumn?: number) =>
  op("cursor", {head, assoc, ...(bidiLevel !== undefined ? {bidiLevel} : {}), ...(goalColumn !== undefined ? {goalColumn} : {})})
const rng_ = (anchor: number, head: number, goalColumn?: number) => op("range", {anchor, head, ...(goalColumn !== undefined ? {goalColumn} : {})})
const rp = (e: any) => op("range.props", {of: e})
const theme = (spec: any) => op("ext.theme", {spec})
const NARROW = theme({"&": {width: "10em"}})
const FIXED = theme({"&": {height: "200px"}})
const RTL = theme({".cm-content": {direction: "rtl"}})
const WRAP = op("ext.lineWrapping")
const decos = (...of: any[]) => op("ext.decorations", {of})
const lineStyle = (at: number, style: string) => op("deco.line", {at, style})
const blockW = (at: number, side: number, height = 30) => op("deco.blockWidget", {at, side, height})
const inlineW = (at: number, side: number) => op("deco.inlineWidget", {at, side})
const replace = (from: number, to: number, extra: any = {}) => op("deco.replace", {from, to, ...extra})
const atoms = (ranges: number[][], log?: string) => op("ext.atoms", {ranges, ...(log ? {log: $(log)} : {})})
const mount = (doc: any, extensions: any[], as = "v") => [st(as, op("view.mount", {doc, extensions})), adv(100)]
const layout = (as = "L", view = "v") => st(as, op("view.layout", {view: $(view)}))
const oracle = (as = "O", view = "v") => st(as, op("view.oracle", {view: $(view)}))
// the content's left edge and the document's top, from the layout variable L
const cLeft = (L = "L") => get($(L), "content", "left")
const dTop = (L = "L") => get($(L), "documentTop")
const lineH = (L = "L") => get($(L), "lineHeight")
const V = (view = "v") => $(view)
const mbc = (start: any, forward: boolean, view = "v") => rp(op("view.moveByChar", {view: V(view), start, forward}))
const mbg = (start: any, forward: boolean, view = "v") => rp(op("view.moveByGroup", {view: V(view), start, forward}))
const mlb = (start: any, forward: boolean, includeWrap?: boolean, view = "v") =>
  rp(op("view.moveToLineBoundary", {view: V(view), start, forward, ...(includeWrap !== undefined ? {includeWrap} : {})}))
const mv = (start: any, forward: boolean, distance?: any, view = "v") =>
  rp(op("view.moveVertically", {view: V(view), start, forward, ...(distance !== undefined ? {distance} : {})}))
const walk = (method: string, start: any, forward: boolean, max = 40, view = "v") => op("view.walk", {view: V(view), method, start, forward, max})
const ps = (x: any, y: any, precise?: boolean, view = "v") => op("view.posAndSideAtCoords", {view: V(view), x, y, ...(precise !== undefined ? {precise} : {})})
const pac = (x: any, y: any, precise?: boolean, view = "v") => op("view.posAtCoords", {view: V(view), x, y, ...(precise !== undefined ? {precise} : {})})
const cap = (pos: any, side?: number, view = "v") => op("view.coordsAtPos", {view: V(view), pos, ...(side !== undefined ? {side} : {})})
const cfc = (pos: any, view = "v") => op("view.coordsForChar", {view: V(view), pos})
const tda = (pos: any, view = "v") => op("view.textDirectionAt", {view: V(view), pos})
const spansOfLine = (line: number, view = "v") => op("spans", {of: op("view.bidiSpans", {view: V(view), line})})
const capture = (e: any) => op("capture", {do: e})
// a document of `count` lines "line <i> " followed by i % 40 (or `mod`) times `fill`, built in the program
const numbered = (count: number, fill = "x", mod = 40) => op("join", {sep: "\n", of: op("map", {over: op("ints", {from: 0, below: count}), as: "i",
  do: op("concat", {of: ["line ", $("i"), " ", op("repeat", {text: fill, count: op("mod", {a: $("i"), b: mod})})]})})})
const repeatLines = (count: number, line: any) => op("join", {sep: "\n", of: op("map", {over: op("ints", {from: 0, below: count}), as: "i",
  do: typeof line == "string" ? op("let", {value: line}) : line})})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "motion"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = FIRST_ID
  const check = (behaviors: string[]) => { for (const x of behaviors) if (!ITEM[x]) throw new Error("gen: unknown behavior " + x) }
  const nextId = () => "F" + String(n++).padStart(4, "0")
  /** A fixture: a program of `steps` whose output is `out`. */
  // an `out` template holds variable references only (tools/cm6/program.ts)
  const plain = (t: any): boolean => Array.isArray(t) ? t.every(plain) : t && typeof t == "object" ? !("op" in t) && Object.values(t).every(plain) : true
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    check(behaviors)
    if (!plain(out)) throw new Error("gen: an op in the out template of " + name)
    const input = {steps, out, case: name, ...extra, engine}
    // the page reads the input as JSON: NaN and undefined travel in the encoding the fixture records
    write(ITEM[behaviors[0]], behaviors, input, b.run(encode(input)), nextId())
  }

  // =====================================================================================================
  // moveByChar (editorview.ts:697, cursor.ts:79-100)
  // =====================================================================================================
  const D1 = "ab\u{1D400}c\nd"
  F(MB(14, 15, 16, 17), "moveByChar.walk", [...mount(D1, []),
    st("f", walk("moveByChar", cur(0), true)), st("b", walk("moveByChar", cur(7), false)),
    st("v2", op("view.mount", {doc: "a\n\nb", extensions: []})), adv(100),
    st("ef", walk("moveByChar", cur(0), true, 40, "v2")), st("eb", walk("moveByChar", cur(4), false, 40, "v2"))],
    {forward: $("f"), backward: $("b"), emptyLineForward: $("ef"), emptyLineBackward: $("eb")},
    {variant: "astral", note: "walks repeat moveByChar from each result until it returns its argument itself (same)"})
  F(MB(15, 12), "moveByChar.docEnd.identity", [...mount(D1, []),
    st("e", cur(7, 1, undefined, 50)), st("s", cur(0, -1, 0, 20)),
    st("fe", op("view.moveByChar", {view: V(), start: $("e"), forward: true})),
    st("bs", op("view.moveByChar", {view: V(), start: $("s"), forward: false})),
    st("ge", op("view.moveByGroup", {view: V(), start: $("e"), forward: true})),
    st("gs", op("view.moveByGroup", {view: V(), start: $("s"), forward: false})),
    st("r", rec({forwardSame: op("same", {a: $("fe"), b: $("e")}), backwardSame: op("same", {a: $("bs"), b: $("s")}),
      forward: rp($("fe")), backward: rp($("bs")), groupForwardSame: op("same", {a: $("ge"), b: $("e")}), groupBackwardSame: op("same", {a: $("gs"), b: $("s")})}))],
    $("r"), {variant: "astral"})
  F(MB(16, 19), "moveByChar.lineEnd.assoc+range.usesHead", [...mount(D1, []),
    st("r", rec({fromEndNeg: mbc(cur(5, -1), true), fromEndPos: mbc(cur(5, 1), true), fromNextStartNeg: mbc(cur(6, -1), false),
      fromNextStartPos: mbc(cur(6, 1), false), rangeForward: mbc(rng_(4, 1), true), rangeBackward: mbc(rng_(1, 4), false),
      rangeOverAstral: mbc(rng_(0, 2), true), rangeBackOverAstral: mbc(rng_(5, 4), false)}))], $("r"), {variant: "astral"})
  F(MB(17, 16, 14), "moveByChar.clusters", [
    ...mount("éx \u{1F468}‍\u{1F469}‍\u{1F467} \u{1F1EB}\u{1F1F7}\r\n y", []),
    st("lines", get(op("view.line", {view: V(), number: 2}), "number")),
    st("f", walk("moveByChar", cur(0), true)), st("b", walk("moveByChar", cur(20), false)),
    st("v2", op("view.mount", {doc: "a\rb\u{1D400}", extensions: []})), adv(100),
    st("cr", walk("moveByChar", cur(0), true, 40, "v2"))],
    {line2Number: $("lines"), forward: $("f"), backward: $("b"), loneCr: $("cr")},
    {variant: "clusters (combining mark, ZWJ family, flag pair), CRLF, U+2028 inside a line, lone CR"})
  {
    const byCase = (start: any, steps: number | undefined, view = "v") => op("block", {steps: [st("log", list()),
      st("both", rec({result: rp(op("view.moveByChar", {view: V(view), start, forward: true,
        by: op("fn.by", {log: $("log"), ...(steps !== undefined ? {steps} : {})})})), calls: $("log")}))], result: "both"})
    F(MB(18, 15, 16), "moveByChar.by", [...mount("ab cd\n ef", []),
      st("r", rec({stopAtD: byCase(cur(1), 2), always: byCase(cur(1), undefined), neverFromLineEnd: byCase(cur(5), 0), atDocEnd: byCase(cur(9), undefined)})),
      st("v2", op("view.mount", {doc: "ab\r\ncd", extensions: []})), adv(100), st("crlf", byCase(cur(1), undefined, "v2")),
      st("v3", op("view.mount", {doc: "a\u{1D400} b\nc", extensions: []})), adv(100), st("astral", byCase(cur(0), undefined, "v3"))],
      {cases: $("r"), crlf: $("crlf"), astral: $("astral")},
      {variant: "astral; CRLF", note: "fn.by: `steps` true answers, then false; calls lists by's initial text and each text the predicate got"})
  }
  {
    const mixed = "abc אבג def"
    F(MB(20, 14), "moveByChar.mixed", [...mount(mixed, []), st("f", walk("moveByChar", cur(0), true)), st("b", walk("moveByChar", cur(11), false)),
      st("v2", op("view.mount", {doc: mixed, extensions: [RTL]})), adv(100), st("rf", walk("moveByChar", cur(0, -1), true, 40, "v2")),
      st("rb", walk("moveByChar", cur(11, 1), false, 40, "v2")),
      st("v3", op("view.mount", {doc: "a\u{1D400} אב c", extensions: []})), adv(100), st("af", walk("moveByChar", cur(0), true, 40, "v3"))],
      {ltrForward: $("f"), ltrBackward: $("b"), rtlEditorForward: $("rf"), rtlEditorBackward: $("rb"), astralForward: $("af")}, {variant: "astral"})
  }
  {
    // motion-q4: the direction is read once, at the start line (line 2 styled right-to-left, perLineTextDirection on)
    const perLine = (doc: string) => mount(doc, [op("ext.perLine", {value: true}), decos(lineStyle(3, "direction: rtl"))])
    const counted = (k: number) => op("block", {steps: [st("log", list()),
      st("both", rec({result: rp(op("view.moveByChar", {view: V(), start: cur(1), forward: true, by: op("fn.by", {log: $("log"), steps: k})})), calls: $("log")}))], result: "both"})
    F(MB(13, 18).concat(PL, TDA(2)), "moveByChar.perLine2", [...perLine("ab\nאב cd\nef"),
      st("dirs", list(tda(0), tda(3), tda(9))), st("spans", spansOfLine(2)),
      st("one", list(counted(1), counted(2), counted(3), counted(4), counted(5))),
      st("single", walk("moveByChar", cur(3, -1), true, 12)), st("back", walk("moveByChar", cur(11), false, 12)),
      st("fromLine1", walk("moveByChar", cur(1), true, 12))],
      {dirs: $("dirs"), line2Spans: $("spans"), oneCall: $("one"), singleStepsFromLine2: $("single"), backwardFromLine3: $("back"), fromLine1: $("fromLine1")},
      {note: "oneCall[k-1]: one call from 1 whose predicate accepts k texts after by's initial one"})
    F(MB(13, 18).concat(PL), "moveByChar.perLine2.astral", [...perLine("a\u{1D400}\nאב cd\nef"),
      st("dirs", list(tda(0), tda(4))), st("spans", spansOfLine(2)),
      st("one", op("block", {steps: [st("log", list()), st("both", rec({result: rp(op("view.moveByChar", {view: V(), start: cur(1), forward: true,
        by: op("fn.by", {log: $("log"), steps: 4})})), calls: $("log")}))], result: "both"})),
      st("single", walk("moveByChar", cur(4, -1), true, 12)), st("fromLine1", walk("moveByChar", cur(0), true, 14))],
      {dirs: $("dirs"), line2Spans: $("spans"), oneCall: $("one"), singleStepsFromLine2: $("single"), fromLine1: $("fromLine1")}, {variant: "astral"})
  }
  {
    const D = "abcdefgh\nijklmnop"
    F(MB(12).concat(AR(2, 3)), "atoms.moveByChar", [...mount(D, [atoms([[2, 5]])]),
      st("r", rec({fwd1: mbc(cur(1), true), fwd2: mbc(cur(2), true), back5: mbc(cur(5), false), back6: mbc(cur(6), false),
        notMoved: mbc(cur(0, 1, 0, 33), true), movedDropsLevelAndGoal: mbc(cur(2, 1, 0, 33), true), backIntoAtom: mbc(cur(5, 1, 0, 33), false)})),
      st("v2", op("view.mount", {doc: "a\u{1D400}cdefgh\nij", extensions: [atoms([[3, 6]])]})), adv(100),
      st("a", rec({fwd1: mbc(cur(1), true, "v2"), fwd3: mbc(cur(3), true, "v2"), back6: mbc(cur(6), false, "v2"), back3: mbc(cur(3), false, "v2")}))],
      {ascii: $("r"), astral: $("a")}, {variant: "astral"})
    F(AR(6).concat(MB(12)), "atoms.chains", [
      ...mount(D, [atoms([[2, 5]]), atoms([[4, 7]])]), st("sets", rec({fwd2: mbc(cur(2), true), back7: mbc(cur(7), false)})),
      st("v2", op("view.mount", {doc: D, extensions: [atoms([[2, 5], [3, 8]])]})), adv(100),
      st("one", rec({fwd2: mbc(cur(2), true, "v2"), back8: mbc(cur(8), false, "v2")})),
      st("v3", op("view.mount", {doc: D, extensions: [atoms([[2, 4], [4, 6]])]})), adv(100),
      st("adj", rec({fwd2: mbc(cur(2), true, "v3"), fwd4: mbc(cur(4), true, "v3"), back6: mbc(cur(6), false, "v3")})),
      st("v4", op("view.mount", {doc: "a\u{1D400}\u{1D400}defgh", extensions: [atoms([[1, 3]]), atoms([[3, 5]])]})), adv(100),
      st("ast", rec({fwd1: mbc(cur(1), true, "v4"), back5: mbc(cur(5), false, "v4")}))],
      {overlappingSets: $("sets"), overlappingOneSet: $("one"), adjacent: $("adj"), astralAdjacentSets: $("ast")}, {variant: "astral"})
  }

  // =====================================================================================================
  // moveByGroup, byGroup, groupAt (editorview.ts:704, cursor.ts:15-36, :102-110)
  // =====================================================================================================
  F(GB(1, 3), "moveByGroup.walk", [...mount("foo  bar.baz \n  qux,\n\nend", []),
    st("f", walk("moveByGroup", cur(0), true, 20)), st("b", walk("moveByGroup", cur(25), false, 20))],
    {forward: $("f"), backward: $("b")})
  F(GB(1, 2, 3), "moveByGroup.scripts", [...mount("x \u{1D400}\u{1D400}\u{1D400} 中文, العربية y", []),
    st("f", walk("moveByGroup", cur(0), true, 12)), st("b", walk("moveByGroup", cur(22), false, 12))],
    {forward: $("f"), backward: $("b")}, {variant: "astral, CJK, Arabic"})
  F(GB(2, 3), "moveByGroup.wordChars", [...mount("a-b c\u{1D400}", [op("ext.wordChars", {chars: "-"})]),
    st("w", walk("moveByGroup", cur(0), true, 5)),
    st("v2", op("view.mount", {doc: "a-b c\u{1D400}", extensions: []})), adv(100), st("n", walk("moveByGroup", cur(0), true, 6, "v2")),
    st("v3", op("view.mount", {doc: "ab  \n\n  cd.. ef", extensions: []})), adv(100),
    st("sp", rec({fromSpace: mbg(cur(2), true, "v3"), fromLineEnd: mbg(cur(4), true, "v3"), fromOther: mbg(cur(9), true, "v3"), backFromSpace: mbg(cur(8), false, "v3")}))],
    {withWordChars: $("w"), without: $("n"), spaces: $("sp")}, {variant: "astral"})
  F(GB(1).concat(AR(2, 3)), "moveByGroup.atoms", [...mount("foo bar baz \u{1D400}x", [atoms([[5, 9]])]),
    st("r", rec({fwd4: mbg(cur(4), true), back11: mbg(cur(11), false), fwd12: mbg(cur(12), true)}))], $("r"), {variant: "astral"})
  {
    const g = (doc: string, pos: number, bias?: number, wordChars?: string) => rp(op("cursor.groupAt", {
      state: op("state.create", {doc, ...(wordChars ? {extensions: [op("ext.wordChars", {chars: wordChars})]} : {})}),
      pos, ...(bias !== undefined ? {bias} : {})}))
    F(GB(4, 5, 6, 7, 8), "groupAt", [st("r", rec({
      emptyLine: g("a\n\nb", 2), fooBar3Default: g("foo bar", 3), fooBar3Fwd: g("foo bar", 3, 1), fooBar3Back: g("foo bar", 3, -1),
      fooBar1Fwd: g("foo bar", 1, 1), fooBar1Back: g("foo bar", 1, -1), lineStartBack: g("foo bar", 0, -1), lineEndFwd: g("foo bar", 7, 1),
      spaces: g("a   b", 2), other: g("a..b", 2), otherRun: g("x.,;y", 2), astral2: g("x \u{1D400}\u{1D400} y", 2), astral4: g("x \u{1D400}\u{1D400} y", 4),
      astralMidPair: g("x \u{1D400}\u{1D400} y", 3), combining: g("ée e", 1), emoji: g("ab\u{1F600}\u{1F600} c", 2), u2028: g("a b", 1),
      crlf: g("a\r\nb", 0), crlfLineEnd: g("a\r\nb", 1), hebrew: g("שלום עולם", 2), tabs: g("a\t\tb", 1),
      wordCharsDash: g("a-b c", 0, 1, "-"), noWordChars: g("a-b c", 0, 1), secondLine: g("ab\ncd ef", 4), emptyDoc: g("", 0)}))], $("r"),
      {variant: "astral, combining mark, emoji, U+2028, CRLF, Hebrew"})
  }

  // =====================================================================================================
  // visualLineSide (editorview.ts:710-712)
  // =====================================================================================================
  F(VLS, "visualLineSide", [...mount("ab\ncd\nא\u{1D400}ב\n", [op("ext.lineWrapping")]),
    st("r", rec({line2End: rp(op("view.visualLineSide", {view: V(), line: 2, end: true})), line2Start: rp(op("view.visualLineSide", {view: V(), line: 2, end: false})),
      rtlLineEnd: rp(op("view.visualLineSide", {view: V(), line: 3, end: true})), rtlLineStart: rp(op("view.visualLineSide", {view: V(), line: 3, end: false})),
      emptyLastEnd: rp(op("view.visualLineSide", {view: V(), line: 4, end: true}))}))], $("r"), {variant: "astral, Hebrew"})

  // =====================================================================================================
  // moveToLineBoundary, blockAt (editorview.ts:719-721, cursor.ts:49-77)
  // =====================================================================================================
  F(LB(1, 2, 3, 7), "lineBoundary.noWrap", [...mount("abc def\nxyz", []),
    st("r", rec({fwd: mlb(cur(2), true), back: mlb(cur(2), false), fwdNoWrapArg: mlb(cur(2), true, false), line2Back: mlb(cur(9, 1), false)})),
    st("v2", op("view.mount", {doc: "a\n\nb", extensions: []})), adv(100), st("e", rec({fwd: mlb(cur(2), true, undefined, "v2"), back: mlb(cur(2), false, undefined, "v2")})),
    st("v3", op("view.mount", {doc: "a\u{1D400}c def\nx", extensions: []})), adv(100), st("a", rec({fwd: mlb(cur(1), true, undefined, "v3"), back: mlb(cur(3, 1), false, undefined, "v3")}))],
    {ascii: $("r"), emptyLine: $("e"), astral: $("a")}, {variant: "astral"})
  {
    const W = "aaaa bbbb cccc dddd eeee ffff gggg"
    const tops = (view = "v") => op("map", {over: op("ints", {from: 0, to: W.length}), as: "i", do: get(cap($("i"), 1, view), "top")})
    F(LB(2, 3, 4, 5, 6), "lineBoundary.wrap", [...mount(W, [WRAP, NARROW]), layout(),
      st("tops", tops()), st("ed", get($("L"), "editor")),
      st("r", rec({fwd0: mlb(cur(0), true), fwd2: mlb(cur(2), true), fwd12: mlb(cur(12), true), back12: mlb(cur(12), false),
        fwd12NoWrap: mlb(cur(12), true, false), fwd10neg: mlb(cur(10, -1), true), fwd10pos: mlb(cur(10, 1), true),
        back10neg: mlb(cur(10, -1), false), back10pos: mlb(cur(10, 1), false), back34: mlb(cur(34), false),
        fwd15neg: mlb(cur(15, -1), true), fwd15pos: mlb(cur(15, 1), true), back15neg: mlb(cur(15, -1), false), back15pos: mlb(cur(15, 1), false)}))],
      {editor: $("ed"), topsPerPosition: $("tops"), results: $("r")})
    const WA = "aaaa \u{1D400}bbb cccc dddd eeee ffff gggg"
    F(LB(4, 5, 6), "lineBoundary.wrap.astral", [...mount(WA, [WRAP, NARROW]),
      st("r", rec({fwd2: mlb(cur(2), true), fwd6: mlb(cur(6), true), back13: mlb(cur(13), false), fwd13: mlb(cur(13), true), back35: mlb(cur(35), false)}))],
      $("r"), {variant: "astral"})
    F(LB(5, 6), "lineBoundary.wrap.rtl", [...mount(W, [WRAP, NARROW, RTL]),
      st("r", rec({fwd2: mlb(cur(2), true), back12: mlb(cur(12), false), back2: mlb(cur(2), false), fwd20: mlb(cur(20), true)})),
      st("v2", op("view.mount", {doc: "אאאא בבבב גגגג דדדד \u{1D400}", extensions: [WRAP, NARROW, RTL]})), adv(100),
      st("h", rec({fwd2: mlb(cur(2), true, undefined, "v2"), back2: mlb(cur(2), false, undefined, "v2"), back12: mlb(cur(12), false, undefined, "v2"), fwd12: mlb(cur(12), true, undefined, "v2")}))],
      {latinInRtlEditor: $("r"), hebrewInRtlEditor: $("h")}, {variant: "astral, Hebrew"})
    F(LB(6, 2, 8, 10), "lineBoundary.blockWidgetLine", [...mount("ab\ncd\u{1D400}", [WRAP, decos(blockW(3, -1))]),
      st("r", rec({back4: mlb(cur(4), false), fwd3neg: mlb(cur(3, -1), true), fwd3pos: mlb(cur(3, 1), true), back3neg: mlb(cur(3, -1), false), back7: mlb(cur(7), false)}))],
      $("r"), {variant: "astral"})
    F(LB(3, 7, 9), "lineBoundary.inBlockReplace", [...mount("abcdef\ngh\u{1D400}", [WRAP, decos(replace(2, 8, {block: true, widget: "block"}))]),
      st("r", rec({fwd5: mlb(cur(5), true), back5: mlb(cur(5), false), fwd1: mlb(cur(1), true), back9: mlb(cur(9), false)}))], $("r"), {variant: "astral"})
    F(LB(6), "lineBoundary.contentInset", [...mount("abc def\u{1D400}", [WRAP, theme({".cm-content": {marginLeft: "40px"}})]),
      st("r", rec({fwd: mlb(cur(2), true), back: mlb(cur(2), false), fwdNoWrapArg: mlb(cur(2), true, false)}))], $("r"), {variant: "astral"})
    F(LB(3, 6), "lineBoundary.widgetLineBreaks", [...mount("ab\ncd\u{1D400}", [decos(replace(1, 4, {widget: "lineBreak"}))]),
      st("blk", op("view.lineBlockAt", {view: V(), pos: 0})),
      st("r", rec({fwd0: mlb(cur(0), true), back5: mlb(cur(5), false), fwd5: mlb(cur(5), true), back7: mlb(cur(7), false)}))],
      {lineBlock: $("blk"), results: $("r")}, {variant: "astral"})
    // a wrapping document taller than the editor: line 500 is outside the viewport, its head has no rectangle
    for (const [name, doc, variant] of [["lineBoundary.outsideViewport", numbered(600), "ascii"],
      ["lineBoundary.outsideViewport.astral", repeatLines(600, "\u{1D400}\u{1D400} אב abcdefgh abcdefgh abcdefgh abcdefgh"), "astral, Hebrew"]] as const)
      F(LB(4, 7, 3), name, [...mount(doc, [WRAP, FIXED]), layout(),
        st("l500", op("line.props", {of: op("view.line", {view: V(), number: 500})})),
        st("h", add(get($("l500"), "from"), 3)), st("coords", cap($("h"))),
        st("fwd", mlb(op("cursor", {head: $("h")}), true)), st("back", mlb(op("cursor", {head: $("h")}), false)), st("vp", get($("L"), "viewport"))],
        {viewport: $("vp"), line500: $("l500"), coords: $("coords"), fwd: $("fwd"), back: $("back")}, {variant})
  }
  {
    const ba = (pos: number, side: number, view = "v") => op("cursor.blockAt", {view: V(view), pos, side})
    F(LB(8, 9, 10, 2), "blockAt", [...mount("ab\ncd\nef", [decos(blockW(3, -1), blockW(5, 1))]),
      st("w", rec({lineBlock: op("view.lineBlockAt", {view: V(), pos: 3}), "3 -1": ba(3, -1), "3 1": ba(3, 1), "4 -1": ba(4, -1), "5 -1": ba(5, -1), "5 1": ba(5, 1), "0 1": ba(0, 1)})),
      st("v2", op("view.mount", {doc: "abcdef\ngh", extensions: [decos(replace(2, 8, {block: true, widget: "block"}))]})), adv(100),
      st("r", rec({lineBlock: op("view.lineBlockAt", {view: V("v2"), pos: 0}), "2 -1": ba(2, -1, "v2"), "2 1": ba(2, 1, "v2"), "5 1": ba(5, 1, "v2"),
        "8 -1": ba(8, -1, "v2"), "8 1": ba(8, 1, "v2"), "1 1": ba(1, 1, "v2")})),
      st("v3", op("view.mount", {doc: "a\u{1D400}d", extensions: [decos(blockW(3, 1))]})), adv(100),
      st("m", rec({lineBlock: op("view.lineBlockAt", {view: V("v3"), pos: 3}), "3 -1": ba(3, -1, "v3"), "3 1": ba(3, 1, "v3"), "2 1": ba(2, 1, "v3")})),
      st("mb", rec({fwd3neg: mlb(cur(3, -1), true, undefined, "v3"), back3pos: mlb(cur(3, 1), false, undefined, "v3"), back3zero: mlb(cur(3), false, undefined, "v3")}))],
      {widgets: $("w"), replace: $("r"), midLineWidget: $("m"), midLineBoundary: $("mb")}, {variant: "astral"})
  }

  // =====================================================================================================
  // moveVertically (editorview.ts:734-736, cursor.ts:112-138)
  // =====================================================================================================
  {
    const VD = "abcdef\nab\nabcdefgh"
    F(VB(2, 3, 4, 8), "vertical.basic", [...mount(VD, []), layout(), oracle(),
      st("r1", op("view.moveVertically", {view: V(), start: cur(5), forward: true})), st("r2", op("view.moveVertically", {view: V(), start: $("r1"), forward: true})),
      st("r3", op("view.moveVertically", {view: V(), start: $("r2"), forward: false})), st("r4", op("view.moveVertically", {view: V(), start: $("r3"), forward: false})),
      st("r", rec({
        goalChain: list(rp($("r1")), rp($("r2")), rp($("r3")), rp($("r4"))),
        lastLineDown: mv(cur(13, 0, undefined, 30), true), firstLineUp: mv(cur(3, 0, undefined, 30), false),
        docEndDown: mv(cur(18, 1, 0, 30), true), docStartUp: mv(cur(0, -1, 0, 30), false),
        emptyDown: mv(cur(6), true), emptyUp: mv(cur(10), false), rangeHeadToDown: mv(rng_(0, 6), true), rangeHeadFromDown: mv(rng_(6, 3), true),
        rangeHeadFromUp: mv(rng_(17, 12), false), explicitGoal: mv(cur(0, 0, undefined, 1000), true), negativeGoal: mv(cur(2, 0, undefined, -20), true)})),
      st("same", op("block", {steps: [st("e", cur(18, 1, 0, 30)), st("m", op("view.moveVertically", {view: V(), start: $("e"), forward: true})),
        st("s", op("same", {a: $("e"), b: $("m")}))], result: "s"})),
      st("v2", op("view.mount", {doc: "a\u{1D400}cdef\nab\nabcdefgh", extensions: []})), adv(100),
      st("a", rec({down5: mv(cur(5), true, undefined, "v2"), down3: mv(cur(3), true, undefined, "v2"), up12: mv(cur(12), false, undefined, "v2")}))],
      {layout: $("L"), oracle: $("O"), results: $("r"), docEndSameObject: $("same"), astral: $("a")}, {variant: "astral"})
    F(VB(6, 7).concat(PB(5, 7, 8)), "vertical.distance", [...mount(VD + "\u{1D400}", []), oracle(),
      st("r", rec({d1: mv(cur(2), true, 1), d30: mv(cur(2), true, 30), d45: mv(cur(2), true, 45), d10: mv(cur(2), true, 10), d0: mv(cur(2), true, 0),
        up30: mv(cur(13), false, 30), up45: mv(cur(13), false, 45), upFromLine3: mv(cur(19), false, 1)}))],
      {oracle: $("O"), results: $("r")}, {variant: "astral"})
    F(VB(8, 2, 9), "vertical.wrapped", [...mount("aaaa bbbb cccc dddd eeee\nx\u{1D400}", [WRAP, NARROW]),
      st("d", walk("moveVertically", cur(2), true, 6)), st("u", walk("moveVertically", cur(27), false, 6))],
      {down: $("d"), up: $("u")}, {variant: "astral"})
    F(VB(9).concat(PB(5, 7, 8)), "vertical.overBlockWidget", [...mount("abc\ndef\ng\u{1D400}i", [decos(blockW(4, -1, 50))]),
      st("r", rec({down1: mv(cur(1), true), up5: mv(cur(5), false), down5: mv(cur(5), true), up10: mv(cur(10), false)}))], $("r"), {variant: "astral"})
    // a 13.3px font: the measured text height is 15, odd, so halfText (its integer shift, B6) is 7 where half of it is 7.5
    F(VB(6, 7, 9).concat(PB(8)), "vertical.oddTextHeight", [...mount("abc\ndef\ng\u{1D400}i\njkl", [theme({".cm-content": {fontSize: "13.3px"}}), decos(blockW(4, -1, 7), blockW(8, -1, 5))]),
      oracle(), st("r", rec({down1: mv(cur(1), true), down5: mv(cur(5), true), up10: mv(cur(10), false), up5: mv(cur(5), false),
        down1d3: mv(cur(1), true, 3), down1d7: mv(cur(1), true, 7)}))], {oracle: $("O"), results: $("r")}, {variant: "astral"})
    F(VB(9).concat(PB(8)), "vertical.linePadding", [...mount("abc\ndef\ng\u{1D400}i", [theme({".cm-line": {padding: "10px 2px 10px 6px"}})]),
      st("r", rec({down1: mv(cur(1), true), up9: mv(cur(9), false), up10: mv(cur(10), false)}))], $("r"), {variant: "astral"})
    F(VB(1).concat(AR(2, 3)), "vertical.atom", [...mount("abcdef\nabcdef\na\u{1D400}cdef", [atoms([[8, 12]])]),
      st("r", rec({down2: mv(cur(2), true), down0: mv(cur(0), true), up16: mv(cur(16), false), up17: mv(cur(17), false)}))], $("r"), {variant: "astral"})
  }
  {
    // a document taller than the editor: 600 lines, a 200 px editor; line 500 is outside the viewport
    F(VB(5, 9, 10, 11).concat(PB(6, 8, 10, 11, 13)), "vertical.outsideViewport", [...mount(numbered(600), [FIXED]), layout(),
      st("l500", op("line.props", {of: op("view.line", {view: V(), number: 500})})),
      st("start", op("cursor", {head: add(get($("l500"), "from"), 3)})),
      st("startCoords", cap(get($("start"), "head"))),
      st("down", rp(op("view.moveVertically", {view: V(), start: $("start"), forward: true}))),
      st("up", rp(op("view.moveVertically", {view: V(), start: $("start"), forward: false}))),
      st("upLine", op("line.props", {of: op("view.lineAt", {view: V(), pos: get($("up"), "head")})})),
      st("vp", get($("L"), "viewport")), st("pageDown", mv(cur(42), true, 2000)), st("pageNear", mv(cur(42), true, 150)), st("pageUp", mv(cur(14000), false, 150))],
      {viewport: $("vp"), line500: $("l500"), startCoords: $("startCoords"), down: $("down"), up: $("up"), upLine: $("upLine"),
        pageDown: $("pageDown"), pageNear: $("pageNear"), pageUpFromOutside: $("pageUp")},
      {note: "motion-q5: up from line 500 lands on the viewport's last line; down lands on line 501 through the estimate (view.cm6.035.d1)"})
    F(VB(5, 10, 11).concat(PB(6, 8, 10, 11, 13)), "vertical.outsideViewport.astral", [...mount(repeatLines(600, "\u{1D400}\u{1D400}\u{1D400}\u{1D400} אב abcdefgh"), [FIXED]), layout(),
      st("l500", op("line.props", {of: op("view.line", {view: V(), number: 500})})),
      st("start", op("cursor", {head: add(get($("l500"), "from"), 4)})),
      st("down", rp(op("view.moveVertically", {view: V(), start: $("start"), forward: true}))),
      st("up", rp(op("view.moveVertically", {view: V(), start: $("start"), forward: false}))), st("vp", get($("L"), "viewport"))],
      {viewport: $("vp"), line500: $("l500"), down: $("down"), up: $("up")},
      {variant: "astral, Hebrew", note: "the goal column of the estimate counts UTF-16 units (4 units of two astral letters)"})
    F(VB(10).concat(PB(12)), "vertical.pageDown.wrapped", [...mount(numbered(600), [FIXED, WRAP, NARROW]),
      st("r", rec({d4000: mv(cur(42), true, 4000), d150: mv(cur(42), true, 150)}))], $("r"))
  }

  // =====================================================================================================
  // atomic ranges: the facet, skipAtomicRanges, skipAtomsForSelection (cursor.ts:140-184, editorview.ts:1123)
  // =====================================================================================================
  F(AR(1).concat(LB(1)), "atoms.functionCalledPerMotion", [st("log", list()), ...mount("ab\u{1D400}defgh\nijk", [atoms([], "log")]),
    st("n0", op("count", {of: $("log")})),
    st("a", mbc(cur(1), true)), st("n1", op("count", {of: $("log")})), st("b", mbc(cur(1), true)), st("n2", op("count", {of: $("log")})),
    st("c", mbg(cur(0), true)), st("n3", op("count", {of: $("log")})), st("d", mlb(cur(1), true)), st("n4", op("count", {of: $("log")})),
    st("e", mv(cur(1), true)), st("n5", op("count", {of: $("log")})), st("all", list($("a"), $("b"), $("c"), $("d"), $("e")))],
    {afterMount: $("n0"), afterMoveByChar: $("n1"), afterSecondMoveByChar: $("n2"), afterMoveByGroup: $("n3"), afterMoveToLineBoundary: $("n4"),
      afterMoveVertically: $("n5"), results: $("all")}, {variant: "astral"})
  {
    const sk = (sets: number[][][], pos: number, bias: number) => op("cursor.skipAtomicRanges", {sets, pos, bias})
    F(AR(4, 5, 6), "skipAtomicRanges", [st("r", rec({
      nearStart: sk([[[2, 7]]], 3, 0), middle: sk([[[2, 6]]], 4, 0), nearEnd: sk([[[2, 7]]], 6, 0), biasBack: sk([[[2, 7]]], 6, -1), biasFwd: sk([[[2, 7]]], 3, 1),
      atStart: sk([[[2, 7]]], 2, 1), atEnd: sk([[[2, 7]]], 7, -1), chainAcrossSets: sk([[[2, 5]], [[4, 9]]], 4, 0), chainBackAcrossSets: sk([[[4, 9]], [[2, 5]]], 5, 0),
      chainOneSet: sk([[[2, 5], [4, 9]]], 3, -1), nested: sk([[[1, 9], [3, 5]]], 4, 0), nestedBias: sk([[[1, 9], [3, 5]]], 4, 1), point: sk([[[3]]], 3, 0),
      noSets: sk([], 3, 1), emptySet: sk([[]], 3, 1), adjacent: sk([[[2, 4], [4, 6]]], 3, 1), nearStartOfSecondSet: sk([[[10, 20]], [[2, 7]]], 3, 0)}))], $("r"))
    const sfs = (sel: any) => op("selection.props", {of: op("cursor.skipAtomsForSelection", {sets: [[[2, 6], [10, 14]]], selection: sel})})
    const sel = (...ranges: any[]) => op("selection", {ranges})
    F(AR(7, 8, 9), "skipAtomsForSelection", [
      st("none", sel(cur(1), rng_(7, 9))),
      st("same", op("same", {a: op("cursor.skipAtomsForSelection", {sets: [[[2, 6], [10, 14]]], selection: $("none")}), b: $("none")})),
      st("u", sel(op("range.undirectional", {from: 3, to: 11}))),
      st("ur", op("cursor.skipAtomsForSelection", {sets: [[[2, 6], [10, 14]]], selection: $("u")})),
      st("r", rec({
        cursorNearStart: sfs(sel(cur(3, 1, 1, 40))), cursorMiddle: sfs(sel(cur(4))), cursorNearEnd: sfs(sel(cur(5))), cursorAtEdge: sfs(sel(cur(2, 1, 1))),
        rangeForward: sfs(sel(rng_(3, 11, 50))), rangeInverted: sfs(sel(rng_(11, 3))), rangeOneEnd: sfs(sel(rng_(0, 3))), rangeInside: sfs(sel(rng_(3, 5))),
        undirectional: op("selection.props", {of: $("ur")}), undirectionalSame: op("same", {a: $("ur"), b: $("u")}),
        undirectionalRangeSame: op("same", {a: op("item", {of: get($("ur"), "ranges"), index: 0}), b: op("item", {of: get($("u"), "ranges"), index: 0})}),
        mergeEqual: sfs(op("selection", {ranges: [cur(3), cur(0), rng_(2, 3)], main: 1})),
        merge: sfs(op("selection", {ranges: [cur(0), cur(3), cur(4)], main: 2}))})),
      st("ast", op("selection.props", {of: op("cursor.skipAtomsForSelection", {sets: [[[1, 3]]], selection: sel(cur(2))})}))],
      {unchangedSameObject: $("same"), cases: $("r"), astralPairAsAtom: $("ast")},
      {note: "sets [2, 6) and [10, 14); astralPairAsAtom: one atomic range over the two units of an astral character"})
    const sfa = (sel: any) => op("selection.props", {of: op("cursor.skipAtomsForSelection", {sets: [[[2, 4], [5, 6]]], selection: sel})})
    // atomic ranges whose ends fall between the two units of an astral character, in a document that holds them
    F(AR(2, 3, 4, 5, 7, 8, 9), "atoms.astral", [...mount("a\u{1D400}b\u{1D400}c", [atoms([[2, 4], [5, 6]])]),
      st("noneSel", sel(cur(0))),
      st("r", rec({
        fwd0: mbc(cur(0), true), back4: mbc(cur(4), false), fwd3: mbc(cur(3), true), fwd4: mbc(cur(4), true), back6: mbc(cur(6), false),
        skipTie: sk([[[2, 4]]], 3, 0), skipMidPairTie: sk([[[4, 6]]], 5, 0), skipMidPairBack: sk([[[1, 3]]], 2, -1), skipMidPairFwd: sk([[[1, 3]]], 2, 1),
        selCursorMidPair: sfa(sel(cur(2))), selRangeAcrossPairs: sfa(sel(rng_(2, 5))), selRangeBackward: sfa(sel(rng_(5, 2))),
        selUnchangedSame: op("same", {a: op("cursor.skipAtomsForSelection", {sets: [[[2, 4], [5, 6]]], selection: $("noneSel")}), b: $("noneSel")})}))],
      $("r"), {variant: "astral", note: "doc a, U+1D400 (1-3), b, U+1D400 (4-6), c; the view's atomic ranges [2, 4) and [5, 6); the sk and sel cases use the sets they name or [2, 4), [5, 6)"})
  }

  // =====================================================================================================
  // posAtCoords, posAndSideAtCoords and InlineCoordsScan (editorview.ts:764-781, cursor.ts:38-47, :186-389)
  // =====================================================================================================
  {
    const y = (dy: number, L = "L") => add(dTop(L), dy)
    F(PB(1, 2, 3, 4, 16).concat(PS), "pos.aboveBelow", [...mount("abc\nd\u{1D400}f", []), layout(), oracle(),
      st("r", rec({
        aboveDoc: ps(add(cLeft(), 20), y(-0.5)), atDocTop: ps(add(cLeft(), 20), y(0)), inTopPadding: ps(add(cLeft(), 20), add(get($("L"), "content", "top"), 1)),
        belowDoc: ps(add(cLeft(), 20), add(dTop(), get($("O"), "docHeight"), 0.5)), atDocBottom: ps(add(cLeft(), 20), add(dTop(), get($("O"), "docHeight"))),
        leftOfContent: ps(-50, y(5)), rightOfLine: ps(500, y(5)), line2Right: ps(500, add(y(5), lineH())), line2Mid: ps(add(cLeft(), 15), add(y(5), lineH())),
        posAtCoordsAbove: pac(add(cLeft(), 20), y(-10)), posAtCoordsBelow: pac(add(cLeft(), 20), y(100)), posAtCoordsZero: pac(0, y(5)),
        impreciseInside: ps(add(cLeft(), 15), y(5), false)}))],
      {layout: $("L"), oracle: $("O"), results: $("r")}, {variant: "astral"})
    F(PB(17, 1).concat(PS), "pos.resultShape", [...mount("abc\n\u{1D400}", []), layout(),
      st("r", op("view.posAndSideShape", {view: V(), x: add(cLeft(), 22), y: y(5)}))], $("r"), {variant: "astral"})
    F(PB(21, 22, 24, 29, 30, 18), "pos.halves", [...mount("abc\na\u{1D400}c\néx", []), layout(),
      st("ascii", op("map", {over: list(13.9, 14, 17.9, 18, 18.1, 21.9, 22, 22.1), as: "dx", do: ps(add(cLeft(), $("dx")), y(5))})),
      st("astral", op("map", {over: list(13.9, 14, 17.9, 18, 18.1, 21.9, 22, 22.1), as: "dx", do: ps(add(cLeft(), $("dx")), add(y(5), lineH()))})),
      st("cluster", op("map", {over: list(5, 7, 9, 13.9, 14.1, 18, 21), as: "dx", do: ps(add(cLeft(), $("dx")), add(y(5), lineH(), lineH()))}))],
      {ascii: $("ascii"), astral: $("astral"), cluster: $("cluster")},
      {variant: "astral, combining mark", note: "x = content left + dx, on line 1, 2 and 3"})
    F(PB(34), "pos.nan", [...mount("abc\nd\u{1D400}f", []), layout(),
      st("r", rec({xNaN: ps(NaN, y(5)), yNaN: ps(add(cLeft(), 20), NaN), bothNaN: ps(NaN, NaN), xNaNImprecise: ps(NaN, y(5), false)}))], $("r"), {variant: "astral"})
    F(PB(9, 10, 3).concat(PS), "pos.emptyDocAndLines", [
      st("v0", op("view.mount", {doc: "", extensions: []})), adv(100), layout("L0", "v0"),
      st("e", rec({viewport: get($("L0"), "viewport"), precise: ps(add(cLeft("L0"), 20), add(dTop("L0"), 5), undefined, "v0"),
        imprecise: ps(add(cLeft("L0"), 20), add(dTop("L0"), 5), false, "v0"), atomPos: pac(add(cLeft("L0"), 20), add(dTop("L0"), 5), undefined, "v0"),
        coords: cap(0, undefined, "v0")})),
      st("v1", op("view.mount", {doc: "\n\u{1D400}bc\n", extensions: []})), adv(100), layout("L1", "v1"),
      st("l", rec({viewport: get($("L1"), "viewport"), firstLine: ps(add(cLeft("L1"), 20), add(dTop("L1"), 5), undefined, "v1"),
        firstLineImprecise: ps(add(cLeft("L1"), 20), add(dTop("L1"), 5), false, "v1"), midLine: ps(add(cLeft("L1"), 20), add(dTop("L1"), lineH("L1"), 5), undefined, "v1"),
        lastLine: ps(add(cLeft("L1"), 20), add(dTop("L1"), lineH("L1"), lineH("L1"), 5), undefined, "v1"),
        lastLineImprecise: ps(add(cLeft("L1"), 20), add(dTop("L1"), lineH("L1"), lineH("L1"), 5), false, "v1"),
        lastLineFarRight: ps(300, add(dTop("L1"), lineH("L1"), lineH("L1"), 5), false, "v1")})),
      st("v2", op("view.mount", {doc: "a\n\nb", extensions: []})), adv(100), layout("L2", "v2"),
      st("m", ps(add(cLeft("L2"), 20), add(dTop("L2"), lineH("L2"), 5), undefined, "v2"))],
      {emptyDoc: $("e"), emptyFirstAndLastLines: $("l"), emptyMiddleLine: $("m")},
      {variant: "astral", note: "motion-q6: a drawn empty line at the viewport's start or end, and the empty document, give null when precise"})
    F(PB(14, 5, 15).concat(PS), "pos.blockWidget", [...mount("ab\nc\u{1D400}", [decos(blockW(3, -1, 40))]), layout(),
      st("blocks", op("view.elementAtHeight", {view: V(), height: add(lineH(), 1)})),
      st("r", rec({upperHalf: ps(add(cLeft(), 20), add(y(5), lineH())), atMiddle: ps(add(cLeft(), 20), add(y(20), lineH())),
        justAboveMiddle: ps(add(cLeft(), 20), add(y(19.9), lineH())), lowerHalf: ps(add(cLeft(), 20), add(y(35), lineH())),
        below: ps(add(cLeft(), 20), add(y(45), lineH())), belowLeft: ps(add(cLeft(), 1), add(y(45), lineH())), imprecise: ps(add(cLeft(), 20), add(y(5), lineH()), false)}))],
      {block: $("blocks"), results: $("r")}, {variant: "astral"})
    F(PB(31, 32, 33), "pos.inlineWidgets", [...mount("abc\n\nx\u{1D400}", [decos(inlineW(1, 1), inlineW(2, -1), inlineW(4, 1))]), layout(),
      st("scan", op("map", {over: list(6, 13, 15, 19, 21, 23, 29, 31, 37, 45), as: "dx", do: ps(add(cLeft(), $("dx")), y(5))})),
      st("empty", op("map", {over: list(6, 9, 11, 20), as: "dx", do: ps(add(cLeft(), $("dx")), add(y(5), lineH()))})),
      st("v2", op("view.mount", {doc: "ab\u{1D400}def", extensions: [decos(replace(2, 4, {widget: "inline"}))]})), adv(100), layout("L2", "v2"),
      st("rep", op("map", {over: list(17, 21, 23, 25, 29, 31, 37), as: "dx", do: ps(add(cLeft("L2"), $("dx")), add(dTop("L2"), 5), undefined, "v2")})),
      st("v3", op("view.mount", {doc: "abcdef", extensions: [decos(replace(2, 4, {widget: "inline"}))]})), adv(100), layout("L3", "v3"),
      st("rep2", op("map", {over: list(17, 21, 23, 25, 29), as: "dx", do: ps(add(cLeft("L3"), $("dx")), add(dTop("L3"), 5), undefined, "v3")}))],
      {pointWidgets: $("scan"), emptyLineWidget: $("empty"), replacedAstral: $("rep"), replaced: $("rep2")},
      {variant: "astral", note: "x = content left + dx"})
    F(PB(27, 23), "pos.leading", [...mount("abc\nd\u{1D400}f\nghi", []), layout(),
      st("r", rec({line1Text: cap(1), inLeading: ps(add(cLeft(), 20), y(21)), inLeadingLine2: ps(add(cLeft(), 20), add(y(21), lineH())),
        topLeading: ps(add(cLeft(), 20), y(1)), topLeadingLine2: ps(add(cLeft(), 20), add(y(1), lineH()))}))], $("r"), {variant: "astral"})
    // webtest-coords.ts cases: #20 (:258), #21 (:270), #27 (:325), #31 (:359)
    F(PB(28, 23), "pos.test20.mixedSizes", [...mount("abcd\nefgh\u{1D400}", [decos(op("deco.mark", {from: 6, to: 7, style: "font-size: 150%"})), theme({".cm-line": {padding: "4px"}})]),
      st("c4", cap(4)), st("r", pac(add(get($("c4"), "left"), 5), add(get($("c4"), "bottom"), 7))),
      st("s", ps(add(get($("c4"), "left"), 5), add(get($("c4"), "bottom"), 7)))], {c4: $("c4"), pos: $("r"), side: $("s")}, {variant: "astral"})
    F(PB(28, 23), "pos.test21.mixedSizes", [...mount("abcdefgh\u{1D400}", [decos(op("deco.mark", {from: 6, to: 7, style: "font-size: 200%"}))]),
      st("c4", cap(4)), st("r", pac(get($("c4"), "left"), add(get($("c4"), "top"), -4))),
      st("s", ps(get($("c4"), "left"), add(get($("c4"), "top"), -4)))], {c4: $("c4"), pos: $("r"), side: $("s")}, {variant: "astral"})
    F(PB(29, 19, 20, 25, 22), "pos.test27.rtlInLtr", [...mount("فرخة\n\u{1D400}فر", []),
      st("ch0", cfc(0)), st("ch3", cfc(3)),
      st("r", rec({
        a: ps(add(get($("ch0"), "right"), -1), add(get($("ch0"), "top"), 2)), b: ps(add(get($("ch0"), "right"), 1), add(get($("ch0"), "top"), 2)),
        c: ps(add(get($("ch0"), "left"), 1.5), add(get($("ch0"), "top"), 2)), d: ps(add(get($("ch0"), "left"), -1), add(get($("ch0"), "top"), 2)),
        e: ps(add(get($("ch3"), "right"), 1), add(get($("ch3"), "top"), 2)), f: ps(add(get($("ch3"), "right"), -1.5), add(get($("ch3"), "top"), 2)),
        g: ps(add(get($("ch3"), "left"), 1), add(get($("ch3"), "top"), 2)), h: ps(add(get($("ch3"), "left"), -1), add(get($("ch3"), "top"), 2)),
        midCh0: ps(half(get($("ch0"), "left"), get($("ch0"), "right")), add(get($("ch0"), "top"), 2))})),
      st("ch5", cfc(5)), st("ch7", cfc(7)),
      st("ast", rec({ch5: $("ch5"), ch7: $("ch7"), leftOfCh5: ps(add(get($("ch5"), "left"), 1), add(get($("ch5"), "top"), 2)),
        rightOfCh7: ps(add(get($("ch7"), "right"), -1), add(get($("ch7"), "top"), 2)), leftOfCh7: ps(add(get($("ch7"), "left"), 1), add(get($("ch7"), "top"), 2))}))],
      {ch0: $("ch0"), ch3: $("ch3"), results: $("r"), astralLine: $("ast")}, {variant: "astral, Arabic"})
    F(PB(26), "pos.test31.displayNone", [...mount("abc\u{1D400}", [decos(op("deco.mark", {from: 0, to: 5, style: "display: none"})), theme({".cm-line": {height: "30px"}})]),
      layout(), st("r", rec({pos: pac(add(cLeft(), 7), y(5)), side: ps(add(cLeft(), 7), y(5)), far: ps(add(cLeft(), 300), y(20))}))], $("r"), {variant: "astral"})
    // bidirectional lines: a sweep of x across each line (every 3 px from the content's left), in both editor directions
    const sweep = (lineIdx: number, base = 0) => op("map", {over: op("ints", {from: -2, to: 300, step: 3}), as: "dx",
      do: ps(add(cLeft(), base, $("dx")), add(dTop(), 5, ...Array(lineIdx).fill(lineH())))})
    const BIDI = "one اثنان three 444 خمسة\nab אב \u{1D400}ג cd\nאבג abc"
    F(PB(19, 20, 21, 22, 24, 25, 29, 30, 18), "pos.bidiSweep.ltr", [...mount(BIDI, []), layout(), st("r", list(sweep(0), sweep(1), sweep(2)))],
      {lines: $("r")}, {variant: "astral, Arabic, Hebrew, mixed lines", note: "per line, x = content left + dx for dx = -2, 1, ..., 299"})
    F(PB(19, 20, 21, 22, 24, 25, 29, 30, 18), "pos.bidiSweep.rtl", [...mount(BIDI, [RTL]), layout(), st("r", list(sweep(0, 300), sweep(1, 300), sweep(2, 300)))],
      {lines: $("r")}, {variant: "astral, Arabic, Hebrew, mixed lines", note: "right-aligned lines: per line, x = content left + 300 + dx for dx = -2, 1, ..., 299"})
    F(PB(20).concat(BS(2)), "pos.longLine.rtl", [...mount(op("concat", {of: [op("repeat", {text: "a", count: 4100}), "\n\u{1D400}b"]}), [RTL]), layout(),
      st("spans", spansOfLine(1)),
      st("r", op("map", {over: list(0, 3, 9, 300, 590), as: "dx", do: ps(add(cLeft(), $("dx")), y(5))}))],
      {spansLine1: $("spans"), results: $("r")}, {variant: "astral", note: "a line of 4,100 units in a right-to-left editor: one span of level 0"})
    // seeded sweeps: random lines, random points inside the content box
    const UNITS = ["a", "b", " ", "1", ".", "א", "ב", "ا", "ب", "\u{1D400}", "中", "é"]
    for (let k = 0; k < 4; k++) {
      const lines: string[] = []
      for (let i = 0; i < 3; i++) { let s = ""; const m = 1 + R.int(12); for (let j = 0; j < m; j++) s += R.pick(UNITS); lines.push(s) }
      const pts: number[][] = []
      for (let i = 0; i < 24; i++) pts.push([Math.round(R.next() * 2000) / 10 - 2, Math.round(R.next() * 3 * 224) / 10])
      F(PB(21, 22, 23, 24, 25, 29, 30).concat(PS), "pos.seeded." + k, [...mount(lines.join("\n"), k % 2 ? [RTL] : []), layout(),
        st("r", op("map", {over: op("let", {value: pts}), as: "pt", do: ps(add(cLeft(), get($("pt"), 0)), add(dTop(), get($("pt"), 1)))}))],
        {results: $("r")}, {seed: SEED, variant: "random lines of every class", note: "points [dx, dy] from the content's left and the document's top"})
    }
    // outside the viewport (decision view.cm6.035.d1): the estimate
    F(PB(9, 10, 11, 13), "pos.outside", [...mount(numbered(600), [FIXED]), layout(), oracle(),
      st("l400", op("line.props", {of: op("view.line", {view: V(), number: 400})})),
      st("blk", op("view.lineBlockAt", {view: V(), pos: get($("l400"), "from")})),
      st("y", add(get($("L"), "content", "top"), get($("O"), "paddingTop"), get($("blk"), "top"), 5)),
      st("r", rec({precise: ps(add(cLeft(), 10), $("y")),
        dx: op("map", {over: list(0, 0.5, 1, 2, 3, 3.06, 4, 100, -5), as: "dx", do: ps(add(cLeft(), $("dx")), $("y"), false)}),
        posAtCoordsImprecise: pac(add(cLeft(), 1), $("y"), false), posAtCoordsPrecise: pac(add(cLeft(), 1), $("y"))})),
      st("c400", cap(get($("l400"), "from"))), st("f400", cfc(get($("l400"), "from"))), st("vp", get($("L"), "viewport"))],
      {viewport: $("vp"), line400: $("l400"), block: $("blk"), results: $("r"), coordsAtPos: $("c400"), coordsForChar: $("f400")})
    F(PB(10, 11, 13), "pos.outside.astralTabs", [...mount(repeatLines(600, "\u{1D400}\tא中\u{1D400}éxyz"), [FIXED]), layout(), oracle(),
      st("l400", op("line.props", {of: op("view.line", {view: V(), number: 400})})),
      st("blk", op("view.lineBlockAt", {view: V(), pos: get($("l400"), "from")})),
      st("y", add(get($("L"), "content", "top"), get($("O"), "paddingTop"), get($("blk"), "top"), 5)),
      st("r", op("map", {over: list(0, 0.125, 0.25, 0.5, 1, 1.5, 2, 3, 5, 10), as: "dx", do: ps(add(cLeft(), $("dx")), $("y"), false)}))],
      {line400: $("l400"), results: $("r")}, {variant: "astral, tab, Hebrew, CJK, combining mark"})
    F(PB(12, 10), "pos.outsideWrapped", [...mount(repeatLines(600, op("repeat", {text: "y", count: 300})), [FIXED, WRAP]), layout(), oracle(),
      st("l401", op("line.props", {of: op("view.line", {view: V(), number: 401})})),
      st("blk", op("view.lineBlockAt", {view: V(), pos: get($("l401"), "from")})),
      st("top", add(get($("L"), "content", "top"), get($("O"), "paddingTop"), get($("blk"), "top"))),
      st("r", op("map", {over: list(0, 30, 60, 90), as: "dy", do: ps(add(cLeft(), 1), add($("top"), $("dy")), false)})),
      st("blocks", op("map", {over: list(0, 30, 60, 90), as: "dy", do: op("view.elementAtHeight", {view: V(), height: add($("top"), $("dy"), op("div", {a: dTop(), b: -1}))})})),
      st("vp", get($("L"), "viewport"))],
      {viewport: $("vp"), oracle: $("O"), line401: $("l401"), block: $("blk"), results: $("r"), blocksAtHeights: $("blocks")})
    // the same estimate on lines of 150 astral characters (300 units): the column counts clusters (findColumn)
    F(PB(12, 10, 13), "pos.outsideWrapped.astral", [...mount(repeatLines(600, op("repeat", {text: "\u{1D400}", count: 150})), [FIXED, WRAP]), layout(), oracle(),
      st("l401", op("line.props", {of: op("view.line", {view: V(), number: 401})})),
      st("blk", op("view.lineBlockAt", {view: V(), pos: get($("l401"), "from")})),
      st("top", add(get($("L"), "content", "top"), get($("O"), "paddingTop"), get($("blk"), "top"))),
      st("r", op("map", {over: list(0, 30, 60, 90), as: "dy", do: ps(add(cLeft(), 1), add($("top"), $("dy")), false)})),
      st("r2", op("map", {over: list(0, 30, 60, 90), as: "dy", do: ps(add(cLeft(), 0.5), add($("top"), $("dy")), false)})),
      st("vp", get($("L"), "viewport"))],
      {viewport: $("vp"), oracle: $("O"), line401: $("l401"), block: $("blk"), xOffset1: $("r"), xOffsetHalf: $("r2")}, {variant: "astral"})
  }

  // =====================================================================================================
  // coordsAtPos, coordsForChar, readMeasured (editorview.ts:585-589, :788-816)
  // =====================================================================================================
  F(CB(1, 3), "coordsAtPos.basic", [...mount("abc\n\ndef\n\u{1D400}x", []),
    st("r", rec({p0: cap(0), p0neg: cap(0, -1), p1: cap(1), p1neg: cap(1, -1), p3: cap(3), p3neg: cap(3, -1), p4: cap(4), p4neg: cap(4, -1), p8: cap(8),
      p9: cap(9), p10: cap(10), p11: cap(11), p11neg: cap(11, -1), p12: cap(12),
      throws: list(capture(cap(13)), capture(cap(-1)))}))], $("r"), {variant: "astral", note: "p10 is between the two units of the astral letter"})
  F(CB(1), "coordsAtPos.throws.uncaught", [...mount("ab\u{1D400}", []), st("r", cap(5))], $("r"), {variant: "astral"})
  F(CB(3), "coordsAtPos.widths", [...mount("a\u{1D400}b中\tcא", []),
    st("r", op("map", {over: op("ints", {from: 0, to: 8}), as: "p", do: list(cap($("p")), cap($("p"), -1))}))], $("r"),
    {variant: "astral, CJK, tab, Hebrew", note: "per position 0 to 8: side 1, side -1"})
  F(CB(2, 3), "coordsAtPos.swap", [...mount("فرخة\nfooفرخة\nفرخةfoo\n\u{1D400}א", []),
    st("r", rec({"0 -1": cap(0, -1), "4 -1": cap(4, -1), "4 1": cap(4, 1), "0 1": cap(0, 1), "12 1": cap(12, 1), "8 1": cap(8, 1), "13 -1": cap(13, -1), "17 -1": cap(17, -1),
      "12 -1": cap(12, -1), "5 -1": cap(5, -1), "21 1": cap(21, 1), "21 -1": cap(21, -1), "18 -1": cap(18, -1), "18 1": cap(18, 1)})),
    st("v2", op("view.mount", {doc: "abcd\nfooفرخة\nفرخةfoo", extensions: [RTL]})), adv(100),
    st("rtl", rec({"0 -1": cap(0, -1, "v2"), "4 -1": cap(4, -1, "v2"), "4 1": cap(4, 1, "v2"), "0 1": cap(0, 1, "v2"), "5 -1": cap(5, -1, "v2"), "8 -1": cap(8, -1, "v2"),
      "20 1": cap(20, 1, "v2"), "17 1": cap(17, 1, "v2")}))],
    {ltrEditor: $("r"), rtlEditor: $("rtl")}, {variant: "astral, Arabic, Hebrew"})
  F(CF, "coordsForChar", [...mount("ab\u{1D400}é\t 中\ncd", [decos(replace(11, 12))]),
    st("r", op("map", {over: op("ints", {from: 0, to: 12}), as: "p", do: cfc($("p"))})),
    st("t", list(capture(cfc(13)), capture(cfc(14)), capture(cfc(-1)))),
    st("v2", op("view.mount", {doc: "ab", extensions: [decos(inlineW(1, 1))]})), adv(100),
    st("w", op("map", {over: op("ints", {from: 0, to: 2}), as: "p", do: cfc($("p"), "v2")})),
    st("v3", op("view.mount", {doc: "aaaaaaaaa bbbbbbbbbbbbb", extensions: [WRAP, theme({"&": {maxWidth: "7em"}})]})), adv(100),
    st("wrap", list(cfc(0, "v3"), cfc(9, "v3"), cfc(10, "v3")))],
    {rects: $("r"), throws: $("t"), widget: $("w"), wrapPoint: $("wrap")}, {variant: "astral, combining mark, tab, CJK"})
  F(CF, "coordsForChar.throws.uncaught", [...mount("ab\u{1D400}", []), st("r", cfc(5))], $("r"), {variant: "astral"})
  F(PB(1).concat(CB(1), CF, TDA(1)), "readMeasured.pending", [
    ...mount("abc\u{1D400}", []), st("log", list()), op("view.requestMeasure", {view: V(), log: $("log")}),
    st("n0", op("count", {of: $("log")})), st("c", cap(0)), st("n1", op("count", {of: $("log")})),
    st("v2", op("view.mount", {doc: "abc\u{1D400}", extensions: []})), adv(100), st("log2", list()), op("view.requestMeasure", {view: V("v2"), log: $("log2")}),
    st("d", tda(0, "v2")), st("s", spansOfLine(1, "v2")), st("m", mbc(cur(0), true, "v2")), st("n2", op("count", {of: $("log2")})),
    st("p", pac(0, 0, undefined, "v2")), st("n3", op("count", {of: $("log2")})),
    st("v3", op("view.mount", {doc: "abc", extensions: []})), adv(100), st("log3", list()), op("view.requestMeasure", {view: V("v3"), log: $("log3")}),
    st("f", cfc(0, "v3")), st("n4", op("count", {of: $("log3")})), st("vals", list($("c"), $("d"), $("s"), $("m"), $("p"), $("f")))],
    {beforeCoordsAtPos: $("n0"), afterCoordsAtPos: $("n1"), afterTextDirectionAtBidiSpansMoveByChar: $("n2"), afterPosAtCoords: $("n3"), afterCoordsForChar: $("n4"),
      values: $("vals")}, {variant: "astral"})
  {
    // reads during an update: a plugin's update method calls each method after a document change (cm6 catches nothing
    // here: the op records each call's value or error)
    const reads = [mv(cur(0), true, undefined, "uv"), mbc(cur(0), true, "uv"), mlb(cur(0), true, undefined, "uv"), tda(0, "uv"),
      op("count", {of: op("view.bidiSpans", {view: V("uv"), line: 1})}), cap(0, undefined, "uv"), cfc(0, "uv"), pac(0, 0, undefined, "uv"),
      ps(0, 0, undefined, "uv"), mlb(cur(0), true, false, "uv")]
    F(PB(1).concat(PS, CB(1), CF, TDA(2), VB(1), LB(1)), "readMeasured.duringUpdate", [st("log", list()),
      ...mount("abc\nd\u{1D400}f", [op("ext.updateReads", {as: "uv", log: $("log"), reads})]),
      op("view.dispatch", {view: V(), spec: {changes: {from: 0, insert: "x"}}})],
      {reads: $("log")}, {variant: "astral",
        note: "reads, in order: moveVertically, moveByChar, moveToLineBoundary (wrap path off: no wrapping), textDirectionAt, bidiSpans' length, coordsAtPos, coordsForChar, posAtCoords, posAndSideAtCoords, moveToLineBoundary with includeWrap false"})
    F(TDA(2).concat(PL), "readMeasured.duringUpdate.perLine", [st("log", list()),
      ...mount("abc\nא\u{1D400}", [op("ext.perLine", {value: true}), op("ext.updateReads", {as: "uv", log: $("log"),
        reads: [tda(0, "uv"), op("count", {of: op("view.bidiSpans", {view: V("uv"), line: 2})}), mbc(cur(0), true, "uv"), mlb(cur(0), true, undefined, "uv")]})]),
      op("view.dispatch", {view: V(), spec: {changes: {from: 0, insert: "x"}}})],
      {reads: $("log")}, {variant: "astral, Hebrew", note: "reads, in order: textDirectionAt(0), bidiSpans of line 2 (its length), moveByChar, moveToLineBoundary (no wrapping)"})
    F(CB(1), "readMeasured.duringUpdate.uncaught", [
      st("v", op("view.mount", {doc: "ab\u{1D400}", extensions: [op("ext.decorationReads", {as: "uv", reads: [cap(0, undefined, "uv")]})]})),
      op("view.dispatch", {view: V(), spec: {changes: {from: 0, insert: "x"}}}), st("r", cap(0))],
      {after: $("r")}, {variant: "astral", note: "a decorations function reads coordsAtPos at each call after the first (the first is the view's construction)"})
  }

  // =====================================================================================================
  // textDirection, textDirectionAt, perLineTextDirection (editorview.ts:830-844, :1043)
  // =====================================================================================================
  F(TD.concat(TDA(1)), "direction.measure", [
    st("v", op("view.mount", {doc: "hi\nth\u{1D400}re", extensions: [RTL]})),
    st("before", op("view.textDirection", {view: V()})), st("atBefore", tda(0)), adv(100),
    st("after", op("view.textDirection", {view: V()})), st("atAfter", tda(4)),
    st("v2", op("view.mount", {doc: "hi", extensions: [op("ext.contentAttributes", {attrs: {dir: "rtl"}})]})), adv(100),
    st("attr", op("view.textDirection", {view: V("v2")})),
    st("v3", op("view.mount", {doc: "hi", extensions: [theme({"&": {direction: "rtl"}})]})), adv(100),
    st("outer", op("view.textDirection", {view: V("v3")})),
    st("v4", op("view.mount", {doc: "hi", extensions: []})), adv(100), st("plain", op("view.textDirection", {view: V("v4")})),
    st("c", op("compartment.make")), st("v5", op("view.mount", {doc: "אhi", extensions: [op("compartment.of", {comp: $("c"), ext: []})]})), adv(100),
    st("d5a", op("view.textDirection", {view: V("v5")})),
    op("view.dispatch", {view: V("v5"), spec: rec({effects: op("effect.reconfigure", {comp: $("c"), ext: RTL})})}),
    st("d5b", op("view.textDirection", {view: V("v5")})), adv(100), st("d5c", op("view.textDirection", {view: V("v5")})),
    st("re", list($("d5a"), $("d5b"), $("d5c")))],
    {beforeMeasure: $("before"), textDirectionAtBeforeMeasure: $("atBefore"), afterMeasure: $("after"), textDirectionAtAfter: $("atAfter"),
      dirAttribute: $("attr"), outerTheme: $("outer"), plain: $("plain"), reconfigured: $("re")},
    {variant: "astral, Hebrew", note: "reconfigured: before the change, after the dispatch before a measure, after the measure"})
  F(TDA(1, 2).concat(PL), "direction.perLine", [...mount(numbered(600), [FIXED, op("ext.perLine", {value: true}),
    decos(lineStyle(0, "direction: rtl"), lineStyle(13300, "direction: rtl"))]), layout(),
    st("l", op("line.props", {of: op("view.lineAt", {view: V(), pos: 13300})})),
    st("l1", op("line.props", {of: op("view.line", {view: V(), number: 1})})),
    st("r", rec({line1: tda(0), line1Mid: tda(6), line1End: tda(get($("l1"), "to")), line2: tda(add(get($("l1"), "to"), 1)), atViewportTo: tda(get($("L"), "viewport", 1)), afterViewportTo: tda(add(get($("L"), "viewport", 1), 1)),
      farRtlLine: tda(13300), editor: op("view.textDirection", {view: V()})})), st("vp", get($("L"), "viewport"))],
    {viewport: $("vp"), line1: $("l1"), farLine: $("l"), results: $("r")}, {note: "line 1 and the line holding 13300 are styled direction: rtl"})
  F(TDA(1, 2).concat(PL), "direction.perLine.short", [...mount("one\nt\u{1D400}o\nthree", [op("ext.perLine", {value: true}), decos(lineStyle(4, "direction: rtl"))]),
    st("r", rec({at1: tda(1), at4: tda(4), at5: tda(5), at8: tda(8), at9: tda(9), spans2: spansOfLine(2)})),
    st("v2", op("view.mount", {doc: "one\nt\u{1D400}o", extensions: [decos(lineStyle(4, "direction: rtl"))]})), adv(100),
    st("off", list(tda(0, "v2"), tda(5, "v2"))),
    st("c", op("compartment.make")),
    st("v3", op("view.mount", {doc: "one\ntwo", extensions: [decos(lineStyle(4, "direction: rtl")), op("ext.perLine", {value: true}),
      op("compartment.of", {comp: $("c"), ext: []})]})), adv(100),
    st("t1", list(tda(1, "v3"), tda(5, "v3"))),
    op("view.dispatch", {view: V("v3"), spec: rec({effects: op("effect.reconfigure", {comp: $("c"), ext: RTL})})}), adv(100),
    st("t2", list(tda(1, "v3"), tda(5, "v3"))),
    st("facet", rec({none: op("facet.perLine", {values: []}), f: op("facet.perLine", {values: [false]}), ft: op("facet.perLine", {values: [false, true]}),
      tf: op("facet.perLine", {values: [true, false]})})), st("t", list($("t1"), $("t2")))],
    {perLine: $("r"), perLineOff: $("off"), test02: $("t"), facetCombine: $("facet")},
    {variant: "astral", note: "test02: webtest-direction.ts:13, before and after the content theme rtl is added"})

  // =====================================================================================================
  // bidiSpans and its cache, bidiIsolatedRanges, MarkDecorationSpec.bidiIsolate (editorview.ts:858-870, :1132)
  // =====================================================================================================
  F(BS(2, 3, 4), "bidiSpans.cache", [...mount(op("concat", {of: ["abc אבג\nx\u{1D400}z\n", op("repeat", {text: "א", count: 4097}), "\n",
    op("repeat", {text: "a", count: 4096}), "\n", op("repeat", {text: "\u{1D400}", count: 2049})]}), []),
    st("l1", op("view.line", {view: V(), number: 1})), st("l3", op("view.line", {view: V(), number: 3})),
    st("s1", op("view.bidiSpansOf", {view: V(), line: $("l1")})), st("s1b", op("view.bidiSpansOf", {view: V(), line: $("l1")})),
    st("s3", op("view.bidiSpansOf", {view: V(), line: $("l3")})), st("s3b", op("view.bidiSpansOf", {view: V(), line: $("l3")})),
    st("s4", spansOfLine(4)), st("s5", spansOfLine(5)), st("s2", spansOfLine(2)),
    op("view.dispatch", {view: V(), spec: {changes: {from: 12, insert: "q"}}}),
    st("s1after", op("view.bidiSpansOf", {view: V(), line: op("view.line", {view: V(), number: 1})})),
    op("view.dispatch", {view: V(), spec: {changes: {from: 1, insert: "q"}}}),
    st("s1c", op("view.bidiSpansOf", {view: V(), line: op("view.line", {view: V(), number: 1})})),
    st("foreign", op("view.bidiSpansOf", {view: V(), line: op("doc.line", {lines: ["אבג abc"], number: 1})})),
    st("v2", op("view.mount", {doc: "אבג abc", extensions: []})), adv(100),
    st("own", op("view.bidiSpansOf", {view: V("v2"), line: op("doc.line", {lines: ["אבג abc"], number: 1})})),
    st("v3", op("view.mount", {doc: "abc", extensions: [RTL]})), adv(100),
    st("rtl", rec({short: spansOfLine(1, "v3"), long: op("spans", {of: op("view.bidiSpansOf", {view: V("v3"), line: op("doc.line", {lines: list(op("repeat", {text: "a", count: 5000})), number: 1})})})})),
    st("o_s1", op("spans", {of: $("s1")})), st("o_s1s", op("same", {a: $("s1"), b: $("s1b")})), st("o_s3", op("spans", {of: $("s3")})),
    st("o_s3s", op("same", {a: $("s3"), b: $("s3b")})), st("o_u", op("same", {a: $("s1after"), b: $("s1")})), st("o_t", op("same", {a: $("s1c"), b: $("s1")})),
    st("o_tc", op("spans", {of: $("s1c")})), st("o_f", op("spans", {of: $("foreign")})), st("o_fs", op("same", {a: $("foreign"), b: $("s1c")})),
    st("o_own", op("spans", {of: $("own")}))],
    {line1: $("o_s1"), line1Same: $("o_s1s"), line3: $("o_s3"), line3Same: $("o_s3s"),
      line2: $("s2"), line4: $("s4"), line5: $("s5"), afterUntouchingChangeSame: $("o_u"),
      afterTouchingChangeSame: $("o_t"), afterTouchingChange: $("o_tc"),
      foreignLine: $("o_f"), foreignSameAsCurrent: $("o_fs"), foreignOwnOrder: $("o_own"),
      rtlEditor: $("rtl")},
    {variant: "astral, Hebrew", note: "line 3: 4,097 Hebrew letters; line 4: 4,096 a; line 5: 2,049 astral letters (4,098 units)"})
  F(BIR.concat(BS(3, 4), MDS), "bidiSpans.isolates", [st("log", list()),
    ...mount("aאבb\nzz\n\u{1D400}אב\u{1D400}", [op("ext.isolateMarks", {isolated: true, log: $("log"),
      ranges: [[1, 3, "rtl", "unicode-bidi: isolate; direction: rtl"], [10, 14, "rtl", "unicode-bidi: isolate; direction: rtl"]]})]),
    st("n0", op("count", {of: $("log")})),
    st("o1", op("view.bidiSpans", {view: V(), line: 1})), st("n1", op("count", {of: $("log")})),
    st("o1b", op("view.bidiSpans", {view: V(), line: 1})), st("n2", op("count", {of: $("log")})),
    op("view.dispatch", {view: V(), spec: {changes: {from: 6, insert: "z"}}}),
    st("o2", op("view.bidiSpans", {view: V(), line: 1})), st("n3", op("count", {of: $("log")})),
    st("o3", op("view.bidiSpans", {view: V(), line: 3})), st("n4", op("count", {of: $("log")})),
    st("x1", op("spans", {of: $("o1")})), st("x2", op("same", {a: $("o1"), b: $("o1b")})), st("x3", op("same", {a: $("o1"), b: $("o2")})), st("x4", op("spans", {of: $("o3")}))],
    {spans: $("x1"), callsBefore: $("n0"), callsFirst: $("n1"), callsFresh: $("n2"), callsAfterUpdate: $("n3"), freshSame: $("x2"),
      sameAfterUpdate: $("x3"), astralLine: $("x4"), callsAfterAstralLine: $("n4")}, {variant: "astral, Hebrew"})
  {
    const marks = (doc: string, ranges: any[], isolated = true, extra: any[] = []) => op("block", {steps: [
      st("vv", op("view.mount", {doc, extensions: [op("ext.isolateMarks", {isolated, ranges}), ...extra]})), adv(100),
      st("res", spansOfLine(1, "vv")), op("view.destroy", {view: $("vv")})], result: "res"})
    const T1 = " abc,אחת."
    F(MDS.concat(BIR), "bidiIsolate.marks", [st("r", rec({
      ltrInsideAuto: marks(T1, [[0, 9, null], [1, 4, "ltr"]], true, [RTL]),
      ltrInsideAutoLtrEditor: marks(T1, [[0, 9, null], [1, 4, "ltr"]]),
      rtlIsolate: marks("ab אב cd", [[0, 2, "rtl"]]), ltrIsolate: marks("אב ab ג", [[3, 5, "ltr"]], true, [RTL]),
      autoHebrew: marks("ab אב cd", [[2, 6, null]]), autoNoStrong: marks("א 12 ב", [[1, 5, null]], true, [RTL]),
      autoAstral: marks("ab \u{1D400}א cd", [[2, 7, null]]), autoAstralFirst: marks("א \u{1D400}x ב", [[1, 5, null]], true, [RTL]),
      notIsolatedRanges: marks("ab אב cd", [[0, 2, "rtl"]], false), notIsolatedNull: marks("אב ab ג", [[3, 5, null]], false, [RTL]),
      none: marks("ab אב cd", [], false)}))], $("r"),
      {variant: "astral, Hebrew", note: "isolateMarks ranges [from, to, bidiIsolate (null: auto)]; isolated false: the marks are only decorations"})
  }

  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
