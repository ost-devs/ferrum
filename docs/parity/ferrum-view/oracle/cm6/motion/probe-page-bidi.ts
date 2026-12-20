// motion (a), part 1: page probe for mirrors/cm6/view/src/bidi.ts against the browser's own bidi display, in the
// browser runner's page (tools/cm6/page_probe.ts; linux by default). Three parts:
//  - case `context`: webtest-bidi.ts "LTR context" / "RTL context" (:70-75): the browser's visual order of each of the
//    test's 20 strings (queryBrowserOrder, copied from webtest-bidi.ts:6-30) against ourOrder(computeOrder(...))
//    (webtest-bidi.ts:61-68), per direction.
//  - case `isolates`: the 12 isolate tests of webtest-bidi.ts (:163-223), run as testIsolates runs them (a view, measure,
//    bidiSpans of line 1 as "from-to:level"), and the browser's visual order of the line's characters (by the left of
//    each character's client rectangle) against the order the spans give.
//  - case `extra`: further isolate lines whose spans a behavior of raw/motion-behaviors.jsonl states.
// The strings are those of webtest-bidi.ts, written here with \u escapes by a script that read the test file.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/motion/probe-page-bidi.ts
import {EditorView, Decoration, DecorationSet, Direction, BidiSpan, __test} from "@codemirror/view"
import {EditorState, EditorSelection, StateField, Range, Extension} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock

function queryBrowserOrder(strings: readonly string[]) {
  let scratch = document.body.appendChild(document.createElement("div"))
  for (let str of strings) {
    let wrap = scratch.appendChild(document.createElement("div"))
    wrap.style.whiteSpace = "pre"
    if (/Mac/.test(navigator.platform)) wrap.style.fontFamily = "Al Bayan"
    for (let ch of str) {
      let span = document.createElement("span")
      span.textContent = ch
      wrap.appendChild(span)
    }
  }
  let ltr: (readonly number[])[] = [], rtl: (readonly number[])[] = []
  for (let i = 0; i < 2; i++) {
    let dest = i ? rtl : ltr
    scratch.style.direction = i ? "rtl" : "ltr"
    for (let cur = scratch.firstChild; cur; cur = cur.nextSibling) {
      let positions = []
      for (let sp = cur.firstChild, i = 0; sp; sp = sp.nextSibling) positions.push([i++, (sp as HTMLElement).offsetLeft])
      dest.push(positions.sort((a, b) => a[1] - b[1]).map(x => x[0]))
    }
  }
  scratch.remove()
  return {ltr, rtl}
}

function ourOrder(order: readonly BidiSpan[], dir: Direction) {
  let result = []
  for (let span of dir == Direction.LTR ? order : order.slice().reverse()) {
    if (span.level % 2) for (let i = span.to - 1; i >= span.from; i--) result.push(i)
    else for (let i = span.from; i < span.to; i++) result.push(i)
  }
  return result
}

const cases: string[] = ["codemirror", "\u0643\u0648\u062f\u0627\u0644\u0645\u0631\u0622\u0629", "code\u0645\u0631\u0622\u0629", "\u0627\u0644\u0634\u0641\u0631\u0629mirror", "code\u0645\u0631\u0622\u0629abc", "\u0643\u0648\u062f1234\u0627\u0644\u0645\u0631\u0622\u0629", "\u0643\u0648\u062fabc\u0627\u0644\u0645\u0631\u0622\u0629", "\u0643\u0648,", "code123\u0645\u0631\u0622\u0629157abc", "  foo  ", "  \u0645\u0631\u0622\u0629  ", "ab12-34%\u0645", "\u06451234%bc", "\u063112:34\u0631", "xy\u05d0\u05d4xy\u05d0\u05d4xy\u05d0\u05d4xy\u05d0\u05d4xy\u05d0\u05d4xy\u05d0\u05d4xy\u05d0\u05d4", "ab \u0645\u0631\u0622\u062910 cde 20\u0645\u0631\u0622\u0629!", "(\u0621)\u0648)", "(([^\u0621-\u064a]|^)\u0648)", "\u0621(\u0648)", "[foo(bar\u0621)]"]

const rtlTheme = EditorView.theme({"&": {direction: "rtl"}})
const rtlIso = Decoration.mark({attributes: {style: "direction: rtl; unicode-bidi: isolate"}, bidiIsolate: Direction.RTL})
const ltrIso = Decoration.mark({attributes: {style: "direction: ltr; unicode-bidi: isolate"}, bidiIsolate: Direction.LTR})
// an LTR isolate made as @codemirror/language's bidiIsolates makes it (a dir attribute; mirrors/cm6/language/src/isolate.ts:126)
const ltrDirAttr = Decoration.mark({attributes: {dir: "ltr"}, bidiIsolate: Direction.LTR})
const autoIso = Decoration.mark({attributes: {dir: "auto"}, bidiIsolate: null})
function deco(...decorations: Range<Decoration>[]) {
  return StateField.define<DecorationSet>({
    create: () => Decoration.set(decorations),
    update: (s, tr) => s.map(tr.changes),
    provide: f => [EditorView.decorations.from(f), EditorView.bidiIsolatedRanges.from(f)]
  })
}
let current: EditorView | null = null
// testIsolates (webtest-bidi.ts:153-157), mounting on the runner's #editor; plus the browser's visual order of line 1
function run(doc: string, extensions: Extension, expected: string) {
  if (current) current.destroy()
  let cm = current = new EditorView({state: EditorState.create({doc, extensions: [extensions]}), parent: document.getElementById("editor")!})
  cm.measure()
  let spans = cm.bidiSpans(cm.state.doc.line(1))
  let got = spans.map(s => s.from + "-" + s.to + ":" + s.level).join(" ")
  let dir = cm.textDirection, browser = visual(cm, doc.length)
  let ours = ourOrder(spans, dir)
  return {doc: esc(doc), dir: Direction[dir], expected, got, pass: got == expected, browser: browser.join("-"), ours: ours.join("-"), agree: browser.join("-") == ours.join("-")}
}
// the line's characters sorted by the left of their client rectangle (every character here is one UTF-16 unit)
function visual(cm: EditorView, len: number) {
  let xs: [number, number][] = []
  for (let i = 0; i < len; i++) {
    let a = cm.domAtPos(i + 1), r = document.createRange()
    let s = cm.domAtPos(i)
    // a range over the one character: from the DOM point before it to the DOM point after it
    try { r.setStart(s.node, s.offset); r.setEnd(a.node, a.offset) } catch (e) { xs.push([i, NaN]); continue }
    let rects = Array.from(r.getClientRects()).filter(x => x.width > 0)
    xs.push([i, rects.length ? rects[0].left : NaN])
  }
  return xs.sort((a, b) => a[1] - b[1]).map(x => x[0])
}
function esc(s: string) { return s.replace(/[^\x20-\x7e]/g, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0")) }

const isolateTests: [string, number, () => any][] = [
  ["properly handles isolates in RTL", 163, () => run("\u05d0\u05d7\u05ea -hello- \u05e9\u05ea\u05d9\u05d9\u05dd", [rtlTheme, deco(ltrIso.range(4, 11))],
                 "0-4:1 4-11:2 11-17:1")],
  ["properly handles isolates in LTR", 168, () => run("one -\u05e9\u05dc\u05d5\u05dd- two", deco(rtlIso.range(4, 10)),
                 "0-4:0 4-10:1 10-14:0")],
  ["properly handles isolates in RTL text in LTR context", 173, () => run("\u05d0\u05d7\u05ea -hello- \u05e9\u05ea\u05d9\u05d9\u05dd", [deco(ltrIso.range(4, 11))],
                 "11-17:1 4-11:2 0-4:1")],
  ["handles LTR isolates in nested numerals", 178, () => run("\u0643\u0648\u062f12ab34\u0627\u0644\u0645\u0631\u0622\u0629", [rtlTheme, deco(ltrIso.range(5, 7))],
                 "0-3:1 3-5:2 5-7:2 7-9:2 9-15:1")],
  ["handles RTL isolates in nested numerals", 183, () => run("\u0643\u0648\u062f12\u0645\u063134\u0627\u0644\u0645\u0631\u0622\u0629", [rtlTheme, deco(rtlIso.range(5, 7))],
                 "0-3:1 3-5:2 5-7:1 7-9:2 9-15:1")],
  ["works for multiple isolates", 188, () => run("one -\u05e9\u05dc\u05d5\u05dd- two .\u05d0\u05d7\u05ea. three", [deco(rtlIso.range(4, 10), rtlIso.range(15, 20))],
                 "0-4:0 4-10:1 10-15:0 15-20:1 20-26:0")],
  ["handles multiple isolates in a row", 193, () => run("one -\u05e9\u05dc\u05d5\u05dd- two", deco(rtlIso.range(4, 7), rtlIso.range(7, 10)),
                 "0-4:0 4-7:1 7-10:1 10-14:0")],
  ["supports nested isolates", 198, () => run("one -\u05d0\u05d7\u05ea .two. \u05e9\u05ea\u05d9\u05d9\u05dd- three", [
      deco(ltrIso.range(9, 14)),
      deco(rtlIso.range(4, 21))
    ], "0-4:0 14-21:1 9-14:2 4-9:1 21-27:0")],
  ["includes isolates at the end of spans in the base direction", 205, () => run("one\u05d0\u05d7\u05ea -", deco(ltrIso.range(6, 7), ltrIso.range(7, 8)),
                 "0-3:0 3-6:1 6-7:0 7-8:0")],
  ["normalizes neutrals between isolates", 210, () => run("\u05e9\u05dca-b\u05d5\u05dd", deco(ltrIso.range(2, 3), ltrIso.range(4, 5)),
                 "5-7:1 4-5:2 3-4:1 2-3:2 0-2:1")],
  ["matches brackets across isolates", 215, () => run("one(\u05d0\u05d7\u05ea)\u05e9\u05ea\u05d9\u05d9\u05dd", deco(rtlIso.range(4, 5)),
                 "0-4:0 4-5:1 5-7:1 7-8:0 8-13:1")],
  ["resolves auto isolates as a whole", 220, () => run(" abc,\u05d0\u05d7\u05ea.", [deco(ltrIso.range(1, 4)), deco(autoIso.range(0, 9))],
                 "4-9:1 1-4:2 0-1:1")]
]

;(globalThis as any).__probe = () => {
  let q = queryBrowserOrder(cases)
  let context = cases.map((s, i) => {
    let r: any = {i, s: esc(s)}
    for (let dir of [Direction.LTR, Direction.RTL]) {
      let ours = ourOrder(__test.computeOrder(s, dir, []), dir).join("-"), browser = q[dir == Direction.LTR ? "ltr" : "rtl"][i].join("-")
      r[Direction[dir]] = {ours, browser, pass: ours == browser}
    }
    return r
  })
  let isolates = isolateTests.map(([name, line, f]) => ({name, line, ...f()}))
  let extra = [
    run("\u05d0abc\u05d1", [rtlTheme, deco(ltrIso.range(2, 3))], ""),
    run("\u05d0abc\u05d1", [rtlTheme], ""),
    run("\u05d0abc\u05d1", [rtlTheme, deco(rtlIso.range(2, 3))], ""),
    run("x\u05d0abc\u05d1y", [deco(rtlIso.range(1, 6, ), ltrIso.range(3, 4))], ""),
    run("abcdef", [deco(ltrIso.range(2, 4)), deco(rtlIso.range(1, 5))], ""),
    run("\u05d0%abc", [deco(ltrIso.range(2, 5))], ""),
    run("a1,2\u05d0", [], ""),
    run("a(b)", [rtlTheme], ""),
    run("\u05d0 1,a", [], ""),
    run("\u05d0 (1) a", [], ""),
    run(" abc,\u05d0\u05d7\u05ea.", [deco(ltrDirAttr.range(1, 4)), deco(autoIso.range(0, 9))], "4-9:1 1-4:2 0-1:1"),
    run("\u05d0 see code here \u05d1", [rtlTheme, deco(ltrIso.range(6, 10))], ""),
    run("\u05d0 see code here \u05d1", [rtlTheme], ""),
    run("\u05d0 see code here \u05d1", [rtlTheme, deco(autoIso.range(6, 10))], ""),
    run("\u05d0 see code here \u05d1", [deco(ltrIso.range(6, 10))], ""),
    run("a \u05d0\u05d1 \u05d2\u05d3 \u05d4 b", [deco(rtlIso.range(5, 7))], ""),
    run("a \u05d0\u05d1 \u05d2\u05d3 \u05d4 b", [rtlTheme, deco(rtlIso.range(5, 7))], ""),
  ]
  // EditorView.moveByChar repeated 24 times from the line start (cursor(0, -1)) and from the line end (cursor(17, 1)),
  // forward and backward, on the line of walk.splitRun (probe-bidi-node.ts) in an RTL editor, with and without the
  // LTR isolate over "code"; the cursors as [head, assoc]
  let motion = [true, false].map(withIso => {
    if (current) current.destroy()
    let doc = "\u05d0 see code here \u05d1"
    let cm = current = new EditorView({state: EditorState.create({doc, extensions: [rtlTheme, withIso ? [deco(ltrIso.range(6, 10))] : []]}), parent: document.getElementById("editor")!})
    cm.measure()
    let steps = (start: any, forward: boolean) => { let out: number[][] = [], c = start; for (let i = 0; i < 24; i++) { c = cm.moveByChar(c, forward); out.push([c.head, c.assoc]) } return out }
    return {withIso, spans: cm.bidiSpans(cm.state.doc.line(1)).map(s => s.from + "-" + s.to + ":" + s.level).join(" "),
      forwardFromStart: steps(EditorSelection.cursor(0, -1), true), backwardFromEnd: steps(EditorSelection.cursor(17, 1), false)}
  })
  return {platform: navigator.platform, context, isolates, extra, motion}
}
