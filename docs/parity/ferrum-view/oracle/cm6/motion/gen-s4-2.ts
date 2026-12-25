// S4 generator of chunk `motion` (ferrum-view), part 2 (docs/parity/ferrum-view/cards/spec-auditor.md "motion matcher,
// part 2"): the fixtures that settle the entries of docs/parity/ferrum-view/raw/motion-blind.jsonl whose `cm6` is in
// mirrors/cm6/view/src/cursor.ts and editorview.ts (and the other files of their items: docview.ts, tile.ts,
// extension.ts) that the fixtures of gen-2.ts do not cross, and that reach the coverage sites cursor.ts:117, :307,
// :333, :341-344 and :386. It appends to docs/parity/ferrum-view/fixtures/motion.jsonl after gen-s4.ts's F0260
// (fixtureWriter(path, false), ids from F0261); oracle/cm6/order.json runs it after gen-1.ts, gen-2.ts and gen-s4.ts.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/motion/gen-s4-2.ts
// Each fixture is a program of interp.ts (its header documents every op; the ops this file adds are under "S4, part
// 2"), run in the page of tools/cm6/browser.ts (linux unless the fixture's `platform` says otherwise), each program in
// a fresh document and realm. Coordinates are computed in the program from the view's own layout, never written as
// pixels.
//
// The cases (blind-list entry: the dimension or result it crosses):
// - sep.*: moveByChar with a `by` predicate across a lone CR, a CRLF, a U+2028 inside a line (not a separator by
//   default) and a U+2028 that EditorState.lineSeparator makes the separator: the text handed to the predicate for a
//   line break is "\n" (cursor.ts:87).
// - group.clusters: moveByGroup and groupAt over clusters (combining marks after a letter and after a space, a ZWJ
//   emoji sequence, a keycap, a flag pair): the categorizer gets whole clusters (cursor.ts:106, :26-31).
// - group.bidi: moveByGroup on mixed-direction lines in a left-to-right and a right-to-left editor (cursor.ts:84).
// - lineBoundary.gutter: moveToLineBoundary on a wrapped line with a line number gutter inside view.dom, in both
//   directions (cursor.ts:70-72).
// - vertical.documentTop: moveVertically from a line above the viewport of an editor scrolled to 10000 px, whose start
//   y is the line block's bottom (down) or top (up) plus a negative documentTop (cursor.ts:118, :125).
// - vertical.estimateGoal: moveVertically from positions after a tab, an astral letter and a combining cluster on a
//   line below the viewport: the estimated goal counts UTF-16 units (cursor.ts:124).
// - vertical.consumerPage: moveVertically with the distance @codemirror/commands' page motion passes
//   (consumer.pageHeight), in a 200 px editor with and without wrapping and in a 20 px editor where the line height
//   wins (cursor.ts:128).
// - vertical.rangeSide: moveVertically from empty cursors with assoc 0, from an undirectional range (head at its to)
//   and from an inverted range with assoc 0 (head at its from, range.invertedNoAssoc) whose head is a wrap point
//   (cursor.ts:117, coverage site).
// - pos.perLine: posAndSideAtCoords across a right-to-left line of a left-to-right editor, with perLineTextDirection
//   on and off, x from 44 px left of the content to past its right (cursor.ts:225, :315, :354).
// - pos.rescanAbove: a point below small text and inside a 300% letter of the same line, on the last letter and right
//   of the line's text, with the big letter first (Xab) and in the middle (aXb): in aXb the closest rectangle is not
//   hit and the rectangle above it reaches below its upper third (cursor.ts:339-344).
// - pos.zeroWidthRect: a sweep over a wrapped line holding a mark 10-20 across the wrap point 15, so that a piece
//   (the mark's element) has a rectangle on each visual line (cursor.ts:307).
// - pos.oneSided: points in a wrapped line's leading (CSS line-height 3) between visual lines, nearer the one above,
//   nearer the one below, and in the line's top and bottom leading (cursor.ts:333).
// - pos.markChild: points on marked text: the composite child is entered (cursor.ts:386).
// - pos.estimateLineHeight: the imprecise estimate on wrapped lines outside the viewport with CSS line-height 2, so
//   that the default line height differs from the text height (cursor.ts:40-42).
// - pos.hugeDoc: posAtCoords and elementAtHeight in a document of 400,000 lines, above the height scaler's threshold
//   (cursor.ts:198-199).
// - coords.emptyLines, coords.outsideViewport, coords.widgets, coords.perLine: coordsAtPos and coordsForChar on empty
//   lines of either direction, outside the viewport, at inline and block widgets, and at the edges of a left-to-right
//   text in a right-to-left line (editorview.ts:795-796, docview.ts:357-361, :371).
// - coords.platform.{linux,safari,gecko}: the same coordsAtPos calls at text edges on the three pages (tile.ts:414).
// - direction.blockWidget: textDirectionAt at block widgets whose element is right-to-left (docview.ts:441).
// - bidiSpans.cacheDirection: the cache after an update keeps only the entries of the last entry's direction
//   (editorview.ts:1276).
// - isolates.split, isolates.nesting, isolates.merge: getIsolatedRanges (isolates.of) and bidiSpans for an isolate
//   cut by a replaced range, isolates of several sets, and a mark of a later set starting where an isolate of an
//   earlier set so far ends, with absent, null and explicit directions (extension.ts:307, :311, :313-314).
//
// Count: 27 fixtures, F0261 to F0287 (no seeded case: every case is fixed, built for the branch it reaches).
// Seed: none drawn (rng is not used).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input, single element, many: empty lines (coords.emptyLines), a line of one character (sep), a document of
//     400,000 lines (pos.hugeDoc), one and two isolate sets;
//   equal and duplicate elements, the same object reused: bidiSpans arrays compared with `same` after an update;
//     two adjacent isolates of the same explicit direction;
//   adjacent, overlapping, nested: adjacent isolates, nested isolates of two sets in both orders, overlapping
//     isolates, a non-empty replaced range inside an isolate, block widgets before and after a line;
//   boundaries: wrap points (vertical.rangeSide, pos.zeroWidthRect), line starts and ends with side -1 and 1
//     (coords.*), the viewport's edge (coords.outsideViewport), points 44 px outside the content (pos.perLine);
//   consumer and extreme values: the page height of @codemirror/commands (vertical.consumerPage), a 20 px editor
//     where the page height is the line height, 400,000 lines;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: Latin, Hebrew, astral letters, CRLF, lone CR, U+2028
//     inside a line and as the configured separator (sep), combining marks, ZWJ and flag clusters (group.clusters);
//   100 times the typical size: 400,000 lines (pos.hugeDoc).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/motion.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 261
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "motion") ITEM[r.id] = r.item_id }

const ev = (m: string, ns: number[]) => ns.map(n => `view.EditorView.${m}.B${n}`)
const MB = (...ns: number[]) => ev("moveByChar", ns)
const GB = (...ns: number[]) => ev("moveByGroup", ns)
const LB = (...ns: number[]) => ev("moveToLineBoundary", ns)
const VB = (...ns: number[]) => ev("moveVertically", ns)
const PB = (...ns: number[]) => ev("posAtCoords", ns)
const PS = ["view.EditorView.posAndSideAtCoords.B1"]
const CB = (...ns: number[]) => ev("coordsAtPos", ns)
const CF = ["view.EditorView.coordsForChar.B1"]
const TDA = (...ns: number[]) => ev("textDirectionAt", ns)
const BS = (...ns: number[]) => ev("bidiSpans", ns)
const PL = ["view.EditorView^perLineTextDirection.B1"]
const BIR = ["view.EditorView^bidiIsolatedRanges.B2"]
const MDS = ["view.MarkDecorationSpec.bidiIsolate.B1"]

// --- program builders (as gen-2.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const adv = (ms: number) => op("clock.advance", {ms})
const list = (...of: any[]) => op("list", {of})
const rec = (of: Record<string, any>) => op("record", {of})
const get = (e: any, ...keys: (string | number)[]) => keys.reduce((x, k) => op("item", {of: x, index: k}), e)
const add = (...of: any[]) => op("add", {of})
const half = (a: any, b: any) => op("div", {a: add(a, b), b: 2})
const map = (over: any, as: string, d: any) => op("map", {over, as, do: d})
const ints = (from: number, to: number, step = 1) => op("ints", {from, to, step})
const cur = (head: any, assoc = 0, goalColumn?: number) => op("cursor", {head, assoc, ...(goalColumn !== undefined ? {goalColumn} : {})})
const rp = (e: any) => op("range.props", {of: e})
const theme = (spec: any) => op("ext.theme", {spec})
const NARROW = theme({"&": {width: "10em"}})
const FIXED = theme({"&": {height: "200px"}})
const RTL = theme({".cm-content": {direction: "rtl"}})
const WRAP = op("ext.lineWrapping")
const PERLINE = op("ext.perLine", {value: true})
const decos = (...of: any[]) => op("ext.decorations", {of})
const lineStyle = (at: number, style: string) => op("deco.line", {at, style})
const mark = (from: number, to: number, style: string) => op("deco.mark", {from, to, style})
const blockW = (at: number, side: number, height = 30) => op("deco.blockWidget", {at, side, height})
const inlineW = (at: number, side: number) => op("deco.inlineWidget", {at, side})
const mount = (doc: any, extensions: any[], as = "v") => [st(as, op("view.mount", {doc, extensions})), adv(100)]
const layout = (as = "L", view = "v") => st(as, op("view.layout", {view: $(view)}))
const oracle = (as = "O", view = "v") => st(as, op("view.oracle", {view: $(view)}))
const cLeft = (L = "L") => get($(L), "content", "left")
const cRight = (L = "L") => get($(L), "content", "right")
const dTop = (L = "L") => get($(L), "documentTop")
const V = (view = "v") => $(view)
const mbg = (start: any, forward: boolean, view = "v") => rp(op("view.moveByGroup", {view: V(view), start, forward}))
const mlb = (start: any, forward: boolean, view = "v") => rp(op("view.moveToLineBoundary", {view: V(view), start, forward}))
const mv = (start: any, forward: boolean, distance?: any, view = "v") =>
  rp(op("view.moveVertically", {view: V(view), start, forward, ...(distance !== undefined ? {distance} : {})}))
const walk = (method: string, start: any, forward: boolean, max = 40, view = "v") => op("view.walk", {view: V(view), method, start, forward, max})
const ps = (x: any, y: any, view = "v", precise?: boolean) => op("view.posAndSideAtCoords", {view: V(view), x, y, ...(precise !== undefined ? {precise} : {})})
const pac = (x: any, y: any, precise: boolean, view = "v") => op("view.posAtCoords", {view: V(view), x, y, precise})
const cap = (pos: any, side: number, view = "v") => op("view.coordsAtPos", {view: V(view), pos, side})
const cfc = (pos: any, view = "v") => op("view.coordsForChar", {view: V(view), pos})
const tda = (pos: any, view = "v") => op("view.textDirectionAt", {view: V(view), pos})
const spansOfLine = (line: number, view = "v") => op("spans", {of: op("view.bidiSpans", {view: V(view), line})})
const numbered = (count: number, fill = "x", mod = 40) => op("join", {sep: "\n", of: map(op("ints", {from: 0, below: count}), "i",
  op("concat", {of: ["line ", $("i"), " ", op("repeat", {text: fill, count: op("mod", {a: $("i"), b: mod})})]}))})
const byWalk = (start: any, view: string) => op("block", {steps: [st("log", list()),
  st("both", rec({result: rp(op("view.moveByChar", {view: V(view), start, forward: true, by: op("fn.by", {log: $("log")})})), calls: $("log")}))],
  result: "both"})
const byWalkBack = (start: any, view: string) => op("block", {steps: [st("log", list()),
  st("both", rec({result: rp(op("view.moveByChar", {view: V(view), start, forward: false, by: op("fn.by", {log: $("log")})})), calls: $("log")}))],
  result: "both"})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "motion"})
  const engines: Record<string, any> = {linux: await b.stamp("linux"), safari: await b.stamp("safari"), gecko: await b.stamp("gecko")}
  const write = fixtureWriter(FIXTURES, false)
  let n = FIRST_ID
  const check = (behaviors: string[]) => { for (const x of behaviors) if (!ITEM[x]) throw new Error("gen: unknown behavior " + x) }
  const nextId = () => "F" + String(n++).padStart(4, "0")
  const plain = (t: any): boolean => Array.isArray(t) ? t.every(plain) : t && typeof t == "object" ? !("op" in t) && Object.values(t).every(plain) : true
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    check(behaviors)
    if (!plain(out)) throw new Error("gen: an op in the out template of " + name)
    const {platform = "linux", ...rest} = extra
    const input = {steps, out, case: name, ...(platform != "linux" ? {platform} : {}), ...rest, engine: engines[platform]}
    write(ITEM[behaviors[0]], behaviors, input, b.run(encode(input)), nextId())
  }

  // ---- moveByChar: the text of a crossed line break (cursor.ts:87)
  F(MB(16, 18), "sep.moveByChar", [
    ...mount("ab\rcd", [], "v1"), st("cr", byWalk(cur(0), "v1")), st("crBack", byWalkBack(cur(5), "v1")),
    ...mount("ab\r\ncd", [], "v2"), st("crlf", byWalk(cur(0), "v2")), st("crlfLines", get(op("view.line", {view: V("v2"), number: 2}), "number")),
    ...mount("a b\nc", [], "v3"), st("u2028Inline", byWalk(cur(0), "v3")),
    ...mount("ab c\u{1D400}", [op("ext.lineSeparator", {value: " "})], "v4"), st("u2028Sep", byWalk(cur(0), "v4")),
    st("u2028SepBack", byWalkBack(cur(6), "v4")), st("u2028Line2", line2Props("v4"))],
    {loneCr: $("cr"), loneCrBack: $("crBack"), crlf: $("crlf"), crlfLine2Number: $("crlfLines"), u2028InsideLine: $("u2028Inline"),
      u2028Separator: $("u2028Sep"), u2028SeparatorBack: $("u2028SepBack"), u2028SeparatorLine2: $("u2028Line2")},
    {variant: "lone CR, CRLF, U+2028 inside a line and as the separator, astral",
      note: "fn.by never stops: calls lists every text moveByChar hands the predicate up to the document's end"})

  // ---- moveByGroup over clusters (cursor.ts:106) and groupAt (cursor.ts:26-31)
  {
    const docs = ["xéy z", "a ́ b", "x\u{1F468}‍\u{1F469}y z", "1⃣a b", "a\u{1F1EB}\u{1F1F7}b c", "\u{1D400}́\u{1D401} c"]
    const steps: any[] = [], out: Record<string, any> = {}
    docs.forEach((d, i) => {
      const v = "g" + i
      steps.push(...mount(d, [], v), st("f" + i, walk("moveByGroup", cur(0), true, 20, v)), st("b" + i, walk("moveByGroup", cur(d.length), false, 20, v)),
        st("a" + i, list(...Array.from({length: d.length + 1}, (_, p) => rp(op("cursor.groupAt", {state: op("state.create", {doc: d}), pos: p}))))))
      out["doc" + i] = {forward: $("f" + i), backward: $("b" + i), groupAtEachPosition: $("a" + i)}
    })
    F(GB(9, 3, 2, 7, 6), "group.clusters", steps, out,
      {variant: "combining marks (after a letter, after a space, after an astral letter), ZWJ emoji, keycap, flag pair, astral",
        note: "groupAtEachPosition: groupAt(state, p) with the default bias for p from 0 to the length, every UTF-16 offset included"})
  }

  // ---- moveByGroup on mixed lines (cursor.ts:84)
  {
    const d = "abc אבג, def", d2 = "\u{1D400}b אב\u{1D401} c"
    F(GB(1, 3).concat(MB(20)), "group.bidi", [
      ...mount(d, []), st("f", walk("moveByGroup", cur(0), true, 20)), st("b", walk("moveByGroup", cur(d.length), false, 20)),
      ...mount(d, [RTL], "r"), st("rf", walk("moveByGroup", cur(0, -1), true, 20, "r")), st("rb", walk("moveByGroup", cur(d.length, 1), false, 20, "r")),
      st("spans", spansOfLine(1)), st("rspans", spansOfLine(1, "r")),
      ...mount(d2, [], "a"), st("af", walk("moveByGroup", cur(0), true, 20, "a")), st("ab", walk("moveByGroup", cur(d2.length), false, 20, "a")),
      st("aspans", spansOfLine(1, "a"))],
      {ltrSpans: $("spans"), ltrForward: $("f"), ltrBackward: $("b"), rtlSpans: $("rspans"), rtlForward: $("rf"), rtlBackward: $("rb"),
        astralSpans: $("aspans"), astralForward: $("af"), astralBackward: $("ab")},
      {variant: "Hebrew, astral, mixed lines"})
  }

  // ---- moveToLineBoundary with a gutter inside view.dom (cursor.ts:70-72)
  {
    const d = "aaaa bbbb cccc dddd eeee ffff gggg hhhh"
    const cases = (view: string) => rec({fwd2: mlb(cur(2), true, view), back17: mlb(cur(17), false, view), fwd17: mlb(cur(17), true, view),
      back2: mlb(cur(2), false, view), fwd30: mlb(cur(30), true, view), back30: mlb(cur(30), false, view)})
    F(LB(5, 6), "lineBoundary.gutter", [
      ...mount(d, [WRAP, theme({"&": {width: "14em"}}), op("ext.lineNumbers")]), layout(),
      st("tops", map(ints(0, d.length), "i", get(cap($("i"), 1), "top"))), st("r", cases("v")),
      ...mount(d, [WRAP, theme({"&": {width: "14em"}}), op("ext.lineNumbers"), RTL], "w"), layout("LW", "w"),
      st("wtops", map(ints(0, d.length), "i", get(cap($("i"), 1, "w"), "top"))), st("rw", cases("w"))],
      {ltr: {layout: $("L"), topsPerPosition: $("tops"), results: $("r")}, rtl: {layout: $("LW"), topsPerPosition: $("wtops"), results: $("rw")}})
  }

  // ---- moveVertically: documentTop (cursor.ts:118, :125)
  F(VB(12, 5, 10), "vertical.documentTop", [
    ...mount(numbered(600, "\u{1D400}"), [FIXED]), op("view.scrollTo", {view: V(), top: 10000}), op("view.requestMeasure", {view: V(), log: list()}), adv(100), layout(),
    st("l2", op("line.props", {of: op("view.line", {view: V(), number: 2})})),
    st("start", cur(add(get($("l2"), "from"), 3))), st("startCoords", cap(get($("start"), "head"), 1)),
    st("down", mv($("start"), true)), st("up", mv($("start"), false)),
    st("downLine", op("line.props", {of: op("view.lineAt", {view: V(), pos: get($("down"), "head")})})),
    st("upLine", op("line.props", {of: op("view.lineAt", {view: V(), pos: get($("up"), "head")})}))],
    {layout: $("L"), line2: $("l2"), startCoords: $("startCoords"), down: $("down"), downLine: $("downLine"), up: $("up"), upLine: $("upLine")},
    {variant: "astral", note: "a 600-line document (line i is \"line i \" and i mod 40 copies of U+1D400) in a 200 px editor scrolled to 10000 px: line 2 is above the viewport (layout.viewport), startCoords is null and documentTop is negative"})

  // ---- moveVertically: the estimated goal counts UTF-16 units (cursor.ts:124)
  {
    const lines = op("concat", {of: [op("repeat", {text: "a\n", count: 300}), "\t\u{1D400}éxyz\n中文abcd\nabcdefghijkl"]})
    F(VB(5), "vertical.estimateGoal", [
      ...mount(lines, [FIXED]), layout(),
      st("l", op("line.props", {of: op("view.line", {view: V(), number: 301})})), st("k", op("line.props", {of: op("view.line", {view: V(), number: 302})})),
      st("r", map(op("list", {of: [1, 3, 4, 5, 6, 8]}), "o", rec({offset: $("o"), coords: cap(add(get($("l"), "from"), $("o")), 1),
        down: mv(cur(add(get($("l"), "from"), $("o"))), true), up: mv(cur(add(get($("l"), "from"), $("o"))), false)}))),
      st("cjk", map(op("list", {of: [1, 2, 4]}), "o", rec({offset: $("o"), down: mv(cur(add(get($("k"), "from"), $("o"))), true)})))],
      {layout: $("L"), line301: $("l"), line302: $("k"), fromLine301: $("r"), fromLine302: $("cjk")},
      {variant: "tab, astral, combining mark, CJK",
        note: "line 301 is \\t, U+1D400, e + U+0301, xyz; the starts are below the viewport, so coordsAtPos gives null and the goal is estimated"})
  }

  // ---- moveVertically with the page distance of @codemirror/commands (cursor.ts:128)
  F(VB(6, 7, 11), "vertical.consumerPage", [
    ...mount(numbered(600), [FIXED]), st("h", op("consumer.pageHeight", {view: V()})),
    st("downR", op("view.moveVertically", {view: V(), start: cur(42), forward: true, distance: $("h")})), st("down", rp($("downR"))),
    st("down2", mv($("downR"), true, $("h"))),
    st("up", mv(cur(14000), false, $("h"))),
    ...mount(numbered(600), [FIXED, WRAP, NARROW], "w"), st("hw", op("consumer.pageHeight", {view: V("w")})),
    st("wdown", mv(cur(42), true, $("hw"), "w")),
    ...mount("abc\ndef\nghi\njkl", [theme({"&": {height: "20px"}})], "s"), st("hs", op("consumer.pageHeight", {view: V("s")})),
    st("lh", get(op("view.layout", {view: V("s")}), "lineHeight")), st("sdown", mv(cur(1), true, $("hs"), "s")), st("sdown0", mv(cur(1), true, undefined, "s"))],
    {pageHeight: $("h"), down: $("down"), downAgain: $("down2"), up: $("up"), wrappedPageHeight: $("hw"), wrappedDown: $("wdown"),
      smallEditorPageHeight: $("hs"), smallEditorLineHeight: $("lh"), smallEditorDown: $("sdown"), smallEditorLineDown: $("sdown0")},
    {note: "the distance is consumer.pageHeight, max(defaultLineHeight, scrollDOM.clientHeight - 5), as cursorPageDown passes it"})

  // ---- moveVertically: the side of the start rectangle (cursor.ts:117)
  {
    const d = "aaaa bbbb cccc dddd eeee ffff gggg hhhh iiii jjjj"
    const both = (start: any) => rec({start: rp(start), down: mv(start, true), up: mv(start, false)})
    F(VB(3, 4), "vertical.rangeSide", [
      ...mount(d, [WRAP, NARROW]), layout(), st("tops", map(ints(0, d.length), "i", get(cap($("i"), 1), "top"))),
      st("r", rec({cursorAssoc0: both(cur(15)), cursorAssocBefore: both(cur(15, -1)), cursorAssocAfter: both(cur(15, 1)),
        undirectional: both(op("range.undirectional", {from: 10, to: 15})), rangeForward: both(op("range", {anchor: 10, head: 15})),
        rangeBackward: both(op("range", {anchor: 20, head: 15})), invertedNoAssoc: both(op("range.invertedNoAssoc", {from: 15, to: 20})),
        invertedNoAssocMid: both(op("range.invertedNoAssoc", {from: 7, to: 12}))}))],
      {topsPerPosition: $("tops"), results: $("r")},
      {note: "position 15 is the wrap point of the first two visual lines (topsPerPosition); side 1 measures the start on the later visual line"})
  }

  // ---- posAtCoords: per-line direction (cursor.ts:225), x outside the text (cursor.ts:315), assoc (cursor.ts:354)
  {
    const d = "abc\nאבג def\nxyz"
    F(PB(16, 24, 29).concat(PS, TDA(2), PL), "pos.perLine", [
      ...mount(d, [PERLINE, decos(lineStyle(4, "direction: rtl"))]), layout(), st("lh", get($("L"), "lineHeight")),
      st("dirs", list(tda(0), tda(4))), st("spans", spansOfLine(2)),
      st("on2", map(ints(-44, 132, 8), "dx", rec({dx: $("dx"), r: ps(add(cLeft(), $("dx")), add(dTop(), 11, $("lh")))}))),
      st("on1", map(ints(-44, 76, 8), "dx", rec({dx: $("dx"), r: ps(add(cLeft(), $("dx")), add(dTop(), 11))}))),
      st("onRight", ps(add(cRight(), 50), add(dTop(), 11, $("lh")))),
      ...mount(d, [decos(lineStyle(4, "direction: rtl"))], "w"), layout("LW", "w"),
      st("wdirs", list(tda(0, "w"), tda(4, "w"))), st("wspans", spansOfLine(2, "w")),
      st("off2", map(ints(-44, 132, 8), "dx", rec({dx: $("dx"), r: ps(add(cLeft("LW"), $("dx")), add(dTop("LW"), 11, $("lh")), "w")})))],
      {perLineOn: {directions: $("dirs"), line2Spans: $("spans"), line2: $("on2"), line1: $("on1"), line2FarRight: $("onRight")},
        perLineOff: {directions: $("wdirs"), line2Spans: $("wspans"), line2: $("off2")}},
      {variant: "Hebrew, mixed lines", note: "y is the middle of the line's text; x is the content's left plus dx (-44 to 132 px, step 8)"})
  }

  // ---- posAtCoords: the rescan onto the rectangle above (cursor.ts:339-344)
  F(PB(28, 23, 27), "pos.rescanAbove", [
    ...mount("Xab\ncd", [decos(mark(0, 1, "font-size: 300%"))]), layout(),
    st("big", cfc(0)), st("small", cfc(2)), st("endB", cap(3, -1)),
    st("r", map(op("list", {of: [1, 2, 4, 6]}), "dy", rec({dy: $("dy"),
      right: ps(add(get($("endB"), "right"), 30), add(get($("small"), "bottom"), $("dy"))),
      onB: ps(add(get($("small"), "left"), 2), add(get($("small"), "bottom"), $("dy")))}))),
    ...mount("aXb\ncd", [decos(mark(1, 2, "font-size: 300%"))], "m"), layout("LM", "m"),
    st("mbig", cfc(1, "m")), st("msmall", cfc(2, "m")), st("mendB", cap(3, -1, "m")),
    st("mr", map(op("list", {of: [1, 2, 4, 6]}), "dy", rec({dy: $("dy"),
      right: ps(add(get($("mendB"), "right"), 30), add(get($("msmall"), "bottom"), $("dy")), "m"),
      onB: ps(add(get($("msmall"), "left"), 2), add(get($("msmall"), "bottom"), $("dy")), "m")})))],
    {bigFirst: {bigX: $("big"), smallB: $("small"), caretAfterB: $("endB"), results: $("r")},
      bigMiddle: {bigX: $("mbig"), smallB: $("msmall"), caretAfterB: $("mendB"), results: $("mr")}},
    {note: "y is dy px below the bottom of the small letters, inside the 300% X; `right` is 30 px right of the line's text. bigFirst (Xab): the binary search over the line's two children visits only ab, above the point, and no rectangle overlaps y (cursor.ts:331-335); bigMiddle (aXb): it visits X (overlapping, not hit) then b (above), so the rescan of cursor.ts:341-343 runs"})

  // ---- posAtCoords: zero-width rectangles of a piece that has others (cursor.ts:307)
  {
    const d = "aaaa bbbb cccc dddd eeee ffff"
    F(PB(23, 21, 32), "pos.zeroWidthRect", [
      ...mount(d, [WRAP, NARROW, decos(mark(10, 20, "color: red"))]), layout(), st("lh", get($("L"), "lineHeight")),
      st("rectsOfMarkedSpace", list(cfc(4), cfc(9), cfc(14))),
      st("g", map(list(5, 14, add(5, $("lh")), add(14, $("lh"))), "dy", rec({dy: $("dy"),
        row: map(ints(-4, 156, 6), "dx", ps(add(cLeft(), $("dx")), add(dTop(), $("dy"))))})))],
      {charRects: $("rectsOfMarkedSpace"), grid: $("g")},
      {note: "the mark 10-20 crosses the wrap point 15; grid rows at dy px below the document top, x from content left - 4 to + 152 px"})
  }

  // ---- posAtCoords: no rectangle overlaps y, one side or both (cursor.ts:333)
  {
    const d = "aaaa bbbb cccc dddd eeee ffff"
    F(PB(27), "pos.oneSided", [
      ...mount(d, [WRAP, NARROW, theme({".cm-line": {lineHeight: "3"}})]), layout(),
      st("c0", cfc(0)), st("c20", cfc(20)),
      st("r", map(op("list", {of: [-16, -4, 0, 4, 8, 16]}), "dy", rec({dy: $("dy"),
        betweenLines: ps(add(cLeft(), 12), add(half(get($("c0"), "bottom"), get($("c20"), "top")), $("dy"))),
        topLeading: ps(add(cLeft(), 12), add(get($("c0"), "top"), -6, op("div", {a: $("dy"), b: 4}))),
        bottomLeading: ps(add(cLeft(), 12), add(get($("c20"), "bottom"), 6, op("div", {a: $("dy"), b: 4})))})))],
      {firstVisualLineRect: $("c0"), secondVisualLineRect: $("c20"), results: $("r")},
      {note: "CSS line-height 3: text rectangles sit in the middle of 54 px line boxes; betweenLines is the gap's middle plus dy"})
  }

  // ---- posAtCoords: a composite child chosen by scanTile (cursor.ts:386)
  F(PB(33, 31, 30), "pos.markChild", [
    ...mount("ab cd ef\n\u{1D400}\u{1D401}x", [decos(mark(3, 5, "color: red"), mark(9, 13, "color: blue"))]), layout(),
    st("r", map(ints(-4, 76, 4), "dx", rec({dx: $("dx"), line1: ps(add(cLeft(), $("dx")), add(dTop(), 11)),
      line2: ps(add(cLeft(), $("dx")), add(dTop(), 11, get($("L"), "lineHeight")))})))],
    {results: $("r")}, {variant: "astral", note: "marks 3-5 and 9-13 make composite children of the line tile"})

  // ---- posAtCoords: the imprecise estimate when the default line height differs from the text height (cursor.ts:40-42)
  F(PB(12, 11, 13), "pos.estimateLineHeight", [
    ...mount(op("join", {sep: "\n", of: map(op("ints", {from: 0, below: 600}), "i", op("repeat", {text: "y", count: 300}))}),
      [FIXED, WRAP, theme({".cm-line": {lineHeight: "2"}})]), layout(), oracle(),
    st("l401", op("line.props", {of: op("view.line", {view: V(), number: 401})})),
    st("blk", op("view.lineBlockAt", {view: V(), pos: get($("l401"), "from")})),
    st("top", add(get($("L"), "content", "top"), get($("O"), "paddingTop"), get($("blk"), "top"))),
    st("r", map(op("list", {of: [0, 20, 40, 60, 80, 100, 120]}), "dy",
      rec({dy: $("dy"), at: ps(add(cLeft(), 1), add($("top"), $("dy")), "v", false), atX40: ps(add(cLeft(), 5), add($("top"), $("dy")), "v", false)})))],
    {layout: $("L"), oracle: $("O"), line401: $("l401"), block: $("blk"), results: $("r")},
    {note: "CSS line-height 2 makes defaultLineHeight about twice the text height; line 401 is outside the viewport"})

  // ---- posAtCoords in a document above the height scaler's threshold (cursor.ts:198-199)
  F(PB(4, 5, 10, 13), "pos.hugeDoc", [
    ...mount(op("repeat", {text: "x\n", count: 400000}), [FIXED]), oracle("O0"),
    op("view.dispatch", {view: V(), spec: {selection: {anchor: 1}}}), adv(100), layout(), oracle(),
    st("r", map(op("list", {of: [0.1, 0.25, 0.5, 0.75, 0.999]}), "f", rec({f: $("f"),
      height: op("floor", {of: op("div", {a: get($("O"), "docHeight"), b: op("div", {a: 1, b: $("f")})})}),
      imprecise: ps(add(cLeft(), 1), add(get($("L"), "content", "top"), get($("O"), "paddingTop"),
        op("floor", {of: op("div", {a: get($("O"), "docHeight"), b: op("div", {a: 1, b: $("f")})})})), "v", false),
      precise: pac(add(cLeft(), 1), add(get($("L"), "content", "top"), get($("O"), "paddingTop"),
        op("floor", {of: op("div", {a: get($("O"), "docHeight"), b: op("div", {a: 1, b: $("f")})})})), true),
      element: op("view.elementAtHeight", {view: V(), height: op("floor", {of: op("div", {a: get($("O"), "docHeight"), b: op("div", {a: 1, b: $("f")})})})})}))),
    st("below", ps(add(cLeft(), 1), add(get($("L"), "content", "top"), get($("O"), "paddingTop"), get($("O"), "docHeight"), 1)))],
    {oracleAfterMount: $("O0"), layout: $("L"), oracle: $("O"), results: $("r"), belowDocument: $("below")},
    {note: "400,000 lines of one letter; oracleAfterMount is read before any update (the scaler is still the identity, view.ViewState.updateScaler.B2); a selection-only dispatch then installs the height scaler, and docHeight is the scaled height (viewstate.ts:614); heights are fractions of it"})

  // ---- coordsAtPos on empty lines (editorview.ts:795)
  F(CB(2, 3).concat(PL), "coords.emptyLines", [
    ...mount("ab\n\ncd", []), st("ltr", list(cap(3, -1), cap(3, 1))),
    ...mount("ab\n\ncd", [RTL], "r"), st("rtl", list(cap(3, -1, "r"), cap(3, 1, "r"))), st("rspans", spansOfLine(2, "r")),
    ...mount("ab\n\ncd", [PERLINE, decos(lineStyle(3, "direction: rtl"))], "p"), st("pl", list(cap(3, -1, "p"), cap(3, 1, "p"))),
    st("pspans", spansOfLine(2, "p")), st("pdir", tda(3, "p"))],
    {ltrEditor: $("ltr"), rtlEditor: $("rtl"), rtlEditorSpans: $("rspans"), perLineRtl: $("pl"), perLineRtlSpans: $("pspans"), perLineRtlDirection: $("pdir")},
    {variant: "empty lines", note: "line 2 is empty: its one span has the line's direction, so the edge substitution's direction test cannot fail"})

  // ---- coordsAtPos and coordsForChar outside the viewport (docview.ts:358, :371)
  F(CB(1, 3).concat(CF), "coords.outsideViewport", [
    ...mount(numbered(600), [FIXED]), layout(), st("l500", op("line.props", {of: op("view.line", {view: V(), number: 500})})),
    st("r", rec({coords: list(cap(get($("l500"), "from"), 1), cap(add(get($("l500"), "from"), 3), -1)), char: cfc(add(get($("l500"), "from"), 3)),
      lastInViewport: cap(get($("L"), "viewport", 1), -1), afterViewport: cap(add(get($("L"), "viewport", 1), 1), 1),
      charAfterViewport: cfc(add(get($("L"), "viewport", 1), 1))}))],
    {layout: $("L"), line500: $("l500"), results: $("r")})

  // ---- coordsAtPos at inline and block widgets (docview.ts:357-361)
  F(CB(3), "coords.widgets", [
    ...mount("ab\ncd\nef", [decos(inlineW(1, 1), inlineW(4, -1), blockW(6, -1, 30), blockW(5, 1, 20),
      op("deco.replace", {from: 7, to: 8, widget: "inline"}))]), layout(),
    st("r", rec({inlineAfter1: list(cap(1, -1), cap(1, 1)), inlineBefore4: list(cap(4, -1), cap(4, 1)),
      blockAt5: list(cap(5, -1), cap(5, 1)), blockAt6: list(cap(6, -1), cap(6, 1)), replaced7: list(cap(7, -1), cap(7, 1)),
      replacedEnd8: list(cap(8, -1), cap(8, 1)), blocks: op("view.lineBlockAt", {view: V(), pos: 6})})),
    ...mount("ab\ncd\nef", [decos(op("deco.replace", {from: 3, to: 5, widget: "block", height: 30, block: true}))], "w"),
    st("rw", rec({at2: list(cap(2, -1, "w"), cap(2, 1, "w")), at3: list(cap(3, -1, "w"), cap(3, 1, "w")), at4: list(cap(4, -1, "w"), cap(4, 1, "w")),
      at5: list(cap(5, -1, "w"), cap(5, 1, "w")), at6: list(cap(6, -1, "w"), cap(6, 1, "w")), block: op("view.lineBlockAt", {view: V("w"), pos: 3})}))],
    {results: $("r"), blockReplace: $("rw")},
    {note: "inline widgets at 1 (side 1) and 4 (side -1), a block widget of 20 px after line 2 (5, side 1) and one of 30 px before line 3 (6, side -1), an inline widget replacing 7-8; blockReplace: a second view whose line 2 (3-5) is replaced by a block widget of 30 px"})

  // ---- coordsAtPos at the edges of left-to-right text in a right-to-left line (editorview.ts:795-796)
  F(CB(2, 3).concat(TDA(2), PL), "coords.perLine", [
    ...mount("xy\nabc\nאבג", [PERLINE, decos(lineStyle(3, "direction: rtl"))]), layout(),
    st("on", rec({dir: tda(3), spans: spansOfLine(2), startNeg: cap(3, -1), startPos: cap(3, 1), endNeg: cap(6, -1), endPos: cap(6, 1),
      rtlLineStartNeg: cap(7, -1), rtlLineEndPos: cap(10, 1)})),
    ...mount("xy\nabc\nאבג", [decos(lineStyle(3, "direction: rtl"))], "w"),
    st("off", rec({dir: tda(3, "w"), spans: spansOfLine(2, "w"), startNeg: cap(3, -1, "w"), startPos: cap(3, 1, "w"), endNeg: cap(6, -1, "w"),
      endPos: cap(6, 1, "w"), rtlLineStartNeg: cap(7, -1, "w"), rtlLineEndPos: cap(10, 1, "w")}))],
    {perLineOn: $("on"), perLineOff: $("off")}, {variant: "Hebrew", note: "line 2 (abc) is styled direction: rtl in both views"})

  // ---- coordsAtPos at text edges per platform (tile.ts:414)
  for (const platform of ["linux", "safari", "gecko"]) {
    F(CB(3, 2), "coords.platform." + platform, [
      ...mount("abc\nאבג\n\u{1D400}x\nx\u{1D400}\nxe\u0301\n\u{1D400}", []),
      st("r", map(op("list", {of: [0, 1, 3, 4, 5, 7, 8, 10, 11, 12, 13, 15, 16, 17, 19, 20, 22]}), "p", rec({pos: $("p"), before: cap($("p"), -1), after: cap($("p"), 1)})))],
      {results: $("r")}, {platform, variant: "Hebrew, astral, combining mark",
        note: "lines abc, Hebrew, U+1D400 x, x U+1D400, x e U+0301, U+1D400: text edges at line starts and ends after and before astral letters and a combining mark"})
  }

  // ---- textDirectionAt at a right-to-left block widget (docview.ts:441)
  F(TDA(2, 1).concat(PL), "direction.blockWidget", [
    ...mount("ab\ncd\nef", [PERLINE, op("ext.blockWidgetDir"), decos(blockW(2, 1, 20), blockW(6, -1, 20))]),
    st("r", rec({at0: tda(0), at2: tda(2), at3: tda(3), at5: tda(5), at6: tda(6), at8: tda(8), block2: op("view.lineBlockAt", {view: V(), pos: 2}),
      block6: op("view.lineBlockAt", {view: V(), pos: 6})})),
    ...mount("ab\ncd\nef", [op("ext.blockWidgetDir"), decos(blockW(2, 1, 20), blockW(6, -1, 20))], "w"),
    st("off", rec({at2: tda(2, "w"), at6: tda(6, "w")})),
    ...mount("ab\ncd\nef", [PERLINE, op("ext.blockWidgetDir"), decos(op("deco.replace", {from: 3, to: 5, widget: "block", height: 20, block: true}))], "b"),
    st("rb", rec({at2: tda(2, "b"), at3: tda(3, "b"), at4: tda(4, "b"), at5: tda(5, "b"), at6: tda(6, "b")})),
    ...mount("ab\ncd\nef", [op("ext.blockWidgetDir"), decos(op("deco.replace", {from: 3, to: 5, widget: "block", height: 20, block: true}))], "c"),
    st("rc", rec({at3: tda(3, "c"), at5: tda(5, "c")}))],
    {perLineOn: $("r"), perLineOff: $("off"), blockReplacePerLineOn: $("rb"), blockReplacePerLineOff: $("rc")},
    {note: "block widgets of 20 px after line 1 (2, side 1) and before line 3 (6, side -1), their elements styled direction: rtl; blockReplace*: line 2 (3-5) replaced by a block widget styled direction: rtl"})

  // ---- the bidi cache after an update (editorview.ts:1276)
  {
    const d = "abc אב\nxyz אב\nq"
    const run = (first: number, second: number, as: string) => [
      ...mount(d, [PERLINE, decos(lineStyle(0, "direction: rtl"))], as),
      st(as + "a", op("view.bidiSpansOf", {view: V(as), line: op("view.line", {view: V(as), number: first})})),
      st(as + "b", op("view.bidiSpansOf", {view: V(as), line: op("view.line", {view: V(as), number: second})})),
      op("view.dispatch", {view: V(as), spec: {changes: {from: 15, insert: "z"}}}),
      st(as + "a2", op("view.bidiSpansOf", {view: V(as), line: op("view.line", {view: V(as), number: first})})),
      st(as + "b2", op("view.bidiSpansOf", {view: V(as), line: op("view.line", {view: V(as), number: second})})),
      st(as + "r", rec({firstLine: first, dirs: list(tda(0, as), tda(7, as)), firstSpans: op("spans", {of: $(as + "a")}),
        secondSpans: op("spans", {of: $(as + "b")}), firstSameAfterUpdate: op("same", {a: $(as + "a"), b: $(as + "a2")}),
        secondSameAfterUpdate: op("same", {a: $(as + "b"), b: $(as + "b2")})}))]
    F(BS(3, 4).concat(PL), "bidiSpans.cacheDirection", [...run(1, 2, "p"), ...run(2, 1, "q")],
      {rtlThenLtr: $("pr"), ltrThenRtl: $("qr")},
      {variant: "Hebrew", note: "line 1 is styled direction: rtl (perLineTextDirection on); the update inserts at the document's end, touching neither line"})
  }

  // ---- getIsolatedRanges: a replaced range splits an isolate (extension.ts:307)
  {
    const sets = (s: any[][][]) => op("ext.isolateSets", {sets: s})
    const iso = (s: any[][][], doc: string, as: string) => [...mount(doc, [sets(s)], as),
      st(as + "r", rec({isolates: op("isolates.of", {view: V(as), line: 1}), spans: spansOfLine(1, as)}))]
    F(BIR.concat(MDS), "isolates.split", [
      ...iso([[[1, 7, "rtl"], [3, 5, "replace"]]], "abcdefgh", "a"), ...iso([[[1, 7, null], [3, 5, "replace"]]], "abאcdefg", "b"),
      ...iso([[[1, 7, "rtl"]], [[3, 5, "replace"]]], "abcdefgh", "c")],
      {replaceInSameSet: $("ar"), replaceInAutoIsolate: $("br"), replaceInOtherSet: $("cr")},
      {variant: "Hebrew", note: "ext.isolateSets: each set goes to bidiIsolatedRanges only"})
    F(BIR.concat(MDS), "isolates.nesting", [
      ...iso([[[3, 5, "rtl"]], [[0, 8, "ltr"]]], "abcdefgh", "a"), ...iso([[[0, 8, "ltr"]], [[3, 5, "rtl"]]], "abcdefgh", "b"),
      ...iso([[[0, 8, "ltr"], [3, 5, "rtl"]]], "abcdefgh", "c"), ...iso([[[0, 5, "ltr"], [3, 8, "rtl"]]], "abcdefgh", "d"),
      ...iso([[[0, 5, "ltr"]], [[3, 8, "rtl"]]], "abcdefgh", "e"), ...iso([[[3, 8, "rtl"]], [[0, 5, "ltr"]]], "abcdefgh", "f"),
      ...iso([[[2, 4, "rtl"]], [[1, 6, "ltr"]], [[0, 8, "rtl"]]], "abcdefgh", "g")],
      {shortFirstSet: $("ar"), longFirstSet: $("br"), oneSetNested: $("cr"), oneSetOverlapping: $("dr"),
        twoSetsOverlapping: $("er"), twoSetsOverlappingSwapped: $("fr"), threeSets: $("gr")},
      {note: "ext.isolateSets: the sets in the order given; isolates.of lists the isolate tree getIsolatedRanges builds"})
    F(["view.MarkDecorationSpec.bidiIsolate.B2"].concat(BIR, MDS), "isolates.merge", [
      ...iso([[[0, 8, "absent"]], [[4, 8, null]]], "abcdefgh", "a"), ...iso([[[0, 8, null]], [[4, 8, "absent"]]], "abcdefgh", "b"),
      ...iso([[[0, 8, null]], [[4, 8, "ltr"]]], "abcdefgh", "c"), ...iso([[[0, 8, "ltr"]], [[4, 8, "ltr"]]], "abcdefgh", "d"),
      ...iso([[[0, 8, "ltr"]], [[4, 8, null]]], "abcdefgh", "e"), ...iso([[[0, 8, "rtl"]], [[4, 8, "rtl"]]], "אבגדהוזח", "f"),
      ...iso([[[0, 8, null]], [[4, 8, "rtl"]]], "אבגדהוזח", "g"), ...iso([[[0, 4, "absent"], [4, 8, null]]], "abcdefgh", "h"),
      ...iso([[[0, 8, "absent"]], [[2, 4, "rtl"]]], "abcdefgh", "i"), ...iso([[[0, 8, null]], [[4, 6, null]]], "abcdefgh", "j"),
      ...iso([[[0, 8, "absent"]], [[0, 4, null]]], "abcdefgh", "k"), ...iso([[[0, 10, "absent"]], [[4, 10, null]]], "\u{1D400}\u{1D401}cdefgh", "l")],
      {absentThenNull: $("ar"), nullThenAbsent: $("br"), nullThenLtr: $("cr"), ltrThenLtr: $("dr"), ltrThenNull: $("er"),
        rtlThenRtl: $("fr"), nullThenRtl: $("gr"), adjacentAbsentNullOneSet: $("hr"), absentAroundRtl: $("ir"), nullThenShorterNull: $("jr"),
        outerEndsFirst: $("kr"), astralAbsentThenNull: $("lr")},
      {variant: "Hebrew, astral", note: "cases a-g, j, l: a mark over the line (0-8, in l 0-10) in the first set and one starting at 4 in the second (in l after U+1D400 U+1D401), so that the second (higher rank, the outer one) starts where the first's isolate so far ends and is compared with it (extension.ts:313-314); h: two adjacent marks of one set; i: an isolate inside; k: the second set's mark 0-4 ends first"})
  }

  await b.close()
}

function line2Props(view: string) { return op("line.props", {of: op("view.line", {view: V(view), number: 2})}) }

main().catch(e => { console.error(e); process.exit(1) })
