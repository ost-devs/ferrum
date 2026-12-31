// Generator of chunk `input` (ferrum-view), run "Kept lines" (docs/parity/ferrum-view/cards/spec-auditor.md "kept lines:
// input"): the decisions no fixture pinned in the lines Ferrum's core keeps of three units disposed DROP (their field `kept`
// in raw/units.jsonl): mirrors/cm6/view/src/domchange.ts:62-73 (DOMChange.constructor), :130, :164-170 (applyDOMChange), and
// mirrors/cm6/view/src/domobserver.ts:123-133 (DOMObserver.constructor). It appends to
// docs/parity/ferrum-view/fixtures/input.jsonl after gen-fix-7.ts's F2154 (fixtureWriter(path, false), ids from F2155);
// oracle/cm6/order.json runs it last. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-fix-8.ts
// With DRY=1 it prints each case's output and writes nothing (ONLY=<regular expression>: the cases whose name matches);
// with OUT=<file> it writes that file instead (a trial of tools/spec_mutants.py --fixtures).
// Each fixture is a program of interp.ts (its header documents every op), run in a page of tools/cm6/browser.ts of its
// `platform`, each program in a fresh document and realm.
//
// The cases, the mutant of raw/input-mutants.jsonl each is for, and what the program has that no earlier fixture had:
//   S.wrapped "composing, one range"   1323 (domchange.ts:62 && L): a composition with one range, a touch and line wrapping
//   S.wrapped "the head of a range"    1334 (:64 inner && R): the cursor named is the head of a main range that is not empty
//   S.wrapped "a measure waits"        1329 (:64 && L): the main cursor named again after a touch, a measure waiting; beside
//                                      it another cursor named, where the measure runs first
//   S.wrapped "after a replaced range" 1335 (:70 if T): the range is not displayed, so the cursor has no rectangle before it
//   S.same "a text insertion announced"   1343 (:130 || L): the main range named again less than 50 ms after a beforeinput
//   I.tall                             1517, 1519 (domobserver.ts:123 if T, && L): two reports with the same value, which the
//                                      browser makes for a content taller than 1000 times what the window shows of it
//   I.tallEdge                         none: the same content that stops at the window's edge on its way in, where the
//                                      browser gives no report as its first pixels come into the window
// Platforms: linux; android for the composition. Variants: "ascii"; "astral" (U+1D400, two units, 8 px wide as "x" is) as the
// first character of a short document (every position after it one unit right), and in every line of a tall one.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a selection named again unchanged (S.same, "a measure waits");
//   single element / many: one range; one report and three of one value (I.tall);
//   equal and duplicate elements: the main cursor and the main range named again; a value reported twice (I.tall);
//   adjacent, overlapping, nested: a cursor at the end of a replaced range; a range that ends beside a widget, over a line break;
//   unsorted input: a backward range whose head is named (S.wrapped "the head of a range, backward");
//   boundaries: the content's top at the window's edge, 10 px in it (below a thousandth of its height) and 100 (above);
//   consumer and extreme values: a widget that is not displayed;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the first and the astral; no rule here tells the others apart;
//   100 times the typical size: 1000 lines (I.*);
//   the package's dimensions: line wrapping on (S.wrapped); replaced ranges and inline widgets; right to left, tabs and block
//     widgets not exercised (no rule here reads them).
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = process.env.OUT ?? "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 2155
const DRY = !!process.env.DRY
const ONLY = process.env.ONLY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-fix-6.ts and gen-fix-7.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = () => st("log", op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
/** The browser delivers its reports; the clock stands still. A point of the page outside the editor. */
const idle = op("input.mouse", {type: "mouseMoved", x: 790, y: 590})
const lbl = (text: string) => op("array.push", {of: $("log"), value: op("label", {text})})
const css = (prop: string, value: string) => op("page.style", {prop, value})
const theme = (spec: any) => op("ext.theme", {spec})
const touch = (type: string, x?: number, y?: number) => op("input.touch", {type, ...(x === undefined ? {} : {points: [{x, y}]})})
const compose = (text: string) => op("input.compose", {text, start: text.length, end: text.length})
const ASTRAL = "\u{1D400}"
const COUNT = 18

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engines: Record<string, any> = {}
  for (const p of ["android", "linux"]) engines[p] = await b.stamp(p as any)
  const write = DRY ? null : fixtureWriter(FIXTURES, !!process.env.OUT)
  let n = 0
  const dry: Promise<void>[] = []
  const F = (behavior: string, name: string, steps: any[], out: any, extra: any = {}) => {
    if (!ITEM[behavior]) throw new Error("gen-fix-8: unknown behavior " + behavior)
    const platform = extra.platform ?? "linux"
    const input = {steps, out, case: name, ...extra, platform, engine: engines[platform]}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    n++
    if (DRY) { if (!ONLY || new RegExp(ONLY).test(name)) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", "|", extra.note ?? "", "|", JSON.stringify(r).replace(/17672256(\d{5})/g, (_m, d) => "t" + +d)))) }
    else write!(ITEM[behavior], [behavior], input, b.run(encode(input), 60000), id)
  }

  // ===== S. A selection the platform makes (view.applyDOMChange.B1)
  /** One program: the view over `doc` (its first character by variant) with its one range, focused, `pre`, then the platform's
   * selection of each of `picks` ([anchor, head]), and what comes of it: the state's selection and one log entry for each
   * transaction. `end`: expressions read after it. A function is given the map of a position of the ascii document. */
  const S = (name: string, sel: number[], picks: any[], opt: any = {}) => {
    const {ext = [], pre = [], doc, end = {}, focused = true, ...extra} = opt
    for (const [variant, first, q] of [["ascii", "x", 0], ["astral", ASTRAL, 1]] as [string, string, number][]) {
      const P = (p: number) => p ? p + q : 0, name_ = (e: any): any => typeof e == "function" ? e(P) : e
      const steps: any[] = [L(), st("v", op("view.create", {doc: first + doc.slice(1), selection: op("selection.make", {ranges: [sel.map(P)], main: 0}),
        extensions: [op("ext.trLog", {log: $("log"), show: ["sel", "userEvent", "scroll"]}), ...ext.map(name_)]})), adv(100),
        ...(focused ? [op("view.focus", {view: V}), adv(300), idle, op("view.observerFlush", {view: V})] : []), ...pre.map(name_), st("before", op("copy", {of: $("log")})),
        ...picks.map(x => Array.isArray(x) ? op("page.select", {view: V, anchor: P(x[0]), head: P(x[1] ?? x[0])}) : name_(x)),
        st("selection", op("view.selectionFull", {view: V})), st("doc", op("view.doc", {view: V})), st("after", op("copy", {of: $("log")}))]
      const out: any = {before: $("before"), selection: $("selection"), doc: $("doc"), log: $("after")}
      for (const k of Object.keys(end)) { steps.push(st("e_" + k, name_(end[k]))); out[k] = $("e_" + k) }
      F("view.applyDOMChange.B1", name, steps, out, {variant, ...extra})
    }
  }
  // a line of 200 characters that wraps; `row` its second row's first position; the finger touches the row above and
  // is lifted before the selection: a program that stopped with it down would leave it to the next program of its page
  const row = 74, wraps = op("ext.lineWrapping"), LINE = "x".repeat(200), above = [touch("start", 300, 15), touch("cancel")]
  S("S.wrapped", [1, 1], [[row]], {doc: LINE, ext: [wraps], platform: "android", pre: [compose("k"), ...above], end: {composing: op("view.composing", {view: V})}, note: "a touch on the row above, composing, one range"})
  S("S.wrapped", [1, row], [[row]], {doc: LINE, ext: [wraps], pre: above, note: "a touch on the row above, the head of a range"})
  S("S.wrapped", [row + 4, row], [[row]], {doc: LINE, ext: [wraps], pre: above, note: "a touch on the row above, the head of a range, backward"})
  // a measure asked for and not yet run: a view that is not editable, without the focus, whose cursor the page does not show
  const waits = {doc: LINE, ext: [wraps, op("ext.editable", {value: false})], focused: false, pre: [...above, op("view.requestMeasure", {view: V}), op("view.watchMeasures", {view: V, log: $("log")})]}
  S("S.wrapped", [row, row], [[row], lbl("a frame"), adv(16)], {...waits, note: "a touch on the row above, a measure waits, the main cursor named again"})
  S("S.wrapped", [1, 1], [[row], lbl("a frame"), adv(16)], {...waits, note: "a touch on the row above, a measure waits, another cursor"})
  // the text before the cursor replaced by a widget that is not displayed: coordsAtPos(head, -1) is null
  S("S.wrapped", [1, 1], [[8]], {doc: "hello world\nsecond line", ext: [wraps, (P: any) => op("ext.widgets", {specs: [{from: P(5), to: P(8), name: "w", ignore: "none"}]}), theme({".w-w": {display: "none"}})], pre: above,
    end: {left: (P: any) => op("view.coords", {view: V, pos: P(8), side: -1})}, note: "a touch, after a replaced range that is not displayed"})
  // a selection over a line break that ends beside a widget, and the text the platform says it will insert
  const announced = op("event.fire", {view: V, type: "beforeinput", class: "InputEvent", init: {inputType: "insertText", data: "q", bubbles: true, cancelable: true}})
  S("S.same", [3, 15], [[3, 15]], {doc: "hello world\nsecond line", ext: [(P: any) => op("ext.widgets", {specs: [{from: P(15), name: "w", ignore: "none"}]})], pre: [announced], note: "a text insertion announced, then the main range named again"})

  // ===== I. A content of 22398 px, of which less than a thousandth is in the window, then more (view.EditorView.input.B5):
  // the browser reports at each crossing of 0 and of a thousandth (domobserver.ts:128), so a value can come twice
  const out3: [string, ...any[]][] = [["moved out of the window", css("top", "3000px"), idle], ["a measure", op("view.requestMeasure", {view: V}), adv(16)]]
  const at = (label: string, y: number): [string, ...any[]] => [label, css("top", y + "px"), idle], end: [string, ...any[]] = ["100 ms", adv(100)]
  for (const [name, note, stages] of [
    ["I.tall", "in the window at once, then more of it and less", [...out3, at("10 px of it in the window", 590), at("100 px of it", 500), at("10 px of it again", 590), at("moved out again", 3000), end]],
    ["I.tallEdge", "first at the window's edge", [...out3, at("its top at the window's bottom edge", 600), at("10 px of it in the window", 590), at("100 px of it", 500), at("10 px of it again", 590), at("its top at the edge again", 600), at("moved out again", 3000), end]],
  ] as [string, string, [string, ...any[]][]][])
    for (const [variant, unit] of [["ascii", "x"], ["astral", ASTRAL]]) {
      const look = (as: string) => st(as, op("record", {of: {view: op("view.measured", {view: V}), viewport: op("view.viewport", {view: V}), observer: op("observer.read", {view: V})}}))
      const steps: any[] = [L(), st("v", op("view.create", {doc: op("lines", {count: 1000, text: unit}), extensions: [op("ext.handlers", {log: $("log"), kind: "handlers", map: {scroll: {name: "scroll handler", show: ["at"]}}})]})),
        idle, adv(20), idle, adv(80), op("view.watchMeasures", {view: V, log: $("log")}), look("s0")]
      const out: any = {start: $("s0")}
      stages.forEach(([label, ...does], i) => { const k = "s" + (i + 1); steps.push(lbl(label), ...does, look(k)); out[`${i + 1} ${label}`] = $(k) })
      F("view.EditorView.input.B5", name, steps, {...out, log: $("log")}, {variant, note})
    }

  await Promise.all(dry)
  await b.close()
  if (n != COUNT && !DRY) throw new Error(`gen-fix-8: ${n} fixtures, COUNT says ${COUNT}`)
  console.log(n)
}
main().catch(e => { console.error(e); process.exit(1) })
