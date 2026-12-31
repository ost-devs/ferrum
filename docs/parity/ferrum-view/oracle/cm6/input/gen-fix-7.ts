// Generator of chunk `input` (ferrum-view), run "What a surface reports" (docs/parity/ferrum-view/cards/spec-auditor.md
// "what a surface reports: input, heights", items 3 and 4): what the view does when it is told that the editor or the window
// changed size, that something scrolled, that the content or a block gap came into the window, that a printing started or
// ended (mirrors/cm6/view/src/domobserver.ts:110-169, :453-463; docs/parity/ferrum-view/design.md §3.2, "What the surface
// reports without being asked"). It appends to docs/parity/ferrum-view/fixtures/input.jsonl after gen-fix-6.ts's F2071
// (fixtureWriter(path, false), ids from F2072); oracle/cm6/order.json runs it last. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-fix-7.ts
// With DRY=1 it prints each case's output and writes nothing (ONLY=<regular expression>: the cases whose name matches).
// Each fixture is a program of interp.ts (its header documents every op), run in a page of tools/cm6/browser.ts of its
// `platform`, each program in a fresh document and realm.
//
// Every program mounts a view with a `scroll` handler that logs its call and time, lets the browser give its first reports at
// time 0 and again at 20 ms (the size the first measure changed), and starts its log at 100 ms: a label before each stage, each
// call of the handler, each measure asked for and run (view.watchMeasures), with their times. After each stage a snapshot:
// inView, contentHeight, the width and the printing state the view holds, the viewport, the content's intersection as last
// reported, whether the 50 ms timer waits, the gaps watched and the lines drawn. The clock moves only where a stage says so:
// the browser's report comes at the time of the change that caused it.
//
// The units, their cases and the entries (lines) they reach:
//   DOMObserver.constructor   R.* (:111-113: 74, 75 and 76 ms after an update; the updates that count, and those that do not;
//                             a new view); I.* (:120-129: leaving and coming back, by a scroll and without one, with a measure
//                             between and not; the edge); G.* (:130-133)
//   addWindowListeners        W.* (:454); S.window (:460)
//   onResize (:155)           T.* (a second change while the timer waits, and after it fired; both reports; destroyed)
//   onScrollChanged (:141)    S.scroller, S.container, S.window (measured); S.outside, S.outsideDispatches,
//                             S.beforeFirstReport (not)
//   onScroll (:145, :146)     S.*; C.scroll (android, in the window and out of it)
//   onPrint (:162)            Q.print, Q.printEnds, Q.twice (a change event, matching and not); Q.beforeprint, Q.legacy
// Platforms: linux; android for C. Variants: "ascii"; "astral" (U+1D400, 8 px wide as "x" is, two units: the viewport's
// positions double) in every case whose document is tall or wrapped and whose rule reads it; the short documents of S.outside,
// I.* and the cases that vary only the report run in "ascii".
// Not shown: a gap and the content coming into the window in one frame. The browser gives the two reports in either order
// (two runs of one program differ), and cm6's result follows it: the gap first runs the handlers alone (the content's report
// has not come), then the content's runs them and measures; the content first measures, and that measure watches new gaps, so
// the gap's report never comes.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an update with no transaction, a transaction with no change (R.emptyUpdate, R.nothing);
//   single element / many: one report and two; a document of two lines and of 1000;
//   equal and duplicate elements: a value reported that inView already holds (I.scrolledOut, I.movedOut);
//   adjacent, overlapping, nested: a second change while the timer waits (T.waiting), a second printing in the first
//     (Q.twice), a container around the editor's scroller (S.container);
//   boundaries: 74, 75 and 76 ms; 49 and 50 ms; 499 and 500 ms; the content touching the window's edge, and one pixel in it;
//   consumer and extreme values: a handler that dispatches, returns true, throws; a view destroyed before its timer;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the first and the astral; no rule here reads the text;
//   100 times the typical size: 1000 lines, printed whole;
//   the package's dimensions: wrapping (R, W, T) and not; the viewport's edges in a document taller than the editor; right to
//     left, replaced ranges and tabs: not exercised (no rule here reads them).
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 2072
const DRY = !!process.env.DRY
const ONLY = process.env.ONLY
const KNOWN = new Set<string>()
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") KNOWN.add(r.id) }

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const adv = (ms: number) => op("clock.advance", {ms})
/** The browser delivers its reports; the clock stands still. A point of the page outside the editor. */
const idle = op("input.mouse", {type: "mouseMoved", x: 790, y: 590})
const lbl = (text: string) => op("array.push", {of: $("log"), value: op("label", {text})})
const css = (prop: string, value: string) => op("page.style", {prop, value})
const dispatch = (...specs: any[]) => op("view.dispatch", {view: V, specs})
const insert = (text: string, from = 0) => dispatch({changes: {from, insert: text}})
const theme = (spec: any) => op("ext.theme", {spec})
const resize = (width: number, height = 600) => op("page.resize", {width, height})
const media = (m: string) => op("page.media", {media: m})
const top = (y: number) => op("view.setScroll", {view: V, top: y})
const UNIT: Record<string, string> = {ascii: "x", astral: "\u{1D400}"}
const VARIANTS = ["ascii", "astral"]
/** A tall document: 1000 lines of one unit each. */
const tall = (v: string) => op("lines", {count: 1000, text: UNIT[v]})
/** Three lines, the first 60 units of 8 px long: it wraps in an editor narrower than 480 px. */
const wrapped = (v: string) => op("concat", {of: [op("repeat", {text: UNIT[v], count: 60}), "\nab\ncd"]})
const H300 = theme({"&": {height: "300px"}})
const COUNT = 83

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engines: Record<string, any> = {}
  for (const p of ["android", "linux"]) engines[p] = await b.stamp(p as any)
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const F = (behaviors: number[], name: string, steps: any[], out: any, extra: any = {}) => {
    const ids = behaviors.map(k => "view.EditorView.input.B" + k)
    if (!DRY) for (const x of ids) if (!KNOWN.has(x)) throw new Error("gen-fix-7: unknown behavior " + x)
    const platform = extra.platform ?? "linux"
    const input = {steps, out, case: name, ...extra, platform, engine: engines[platform]}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    n++
    if (DRY) { if (!ONLY || new RegExp(ONLY).test(name)) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", "|", extra.note ?? "", "|", JSON.stringify(r).replace(/17672256(\d{5})/g, (_m, d) => "t" + +d)))) }
    else write!("view.cm6.001", ids, input, b.run(encode(input), 60000), id)
  }
  type Stage = [string, ...any[]]
  /** One program: the page's setup (`page`), the view over `doc`, the browser's first reports and 100 ms (`mounted`), then each stage's steps, a label before them in the log and a snapshot after them. */
  const P = (behaviors: number[], name: string, doc: any, stages: Stage[], opt: any = {}) => {
    const {ext = [], page = [], mounted = [idle, adv(20), idle, adv(80)], scroll = {name: "scroll handler", show: ["at"]}, listen = [], ...extra} = opt
    const look = (as: string) => st(as, op("record", {of: {view: op("view.measured", {view: V}), viewport: op("view.viewport", {view: V}),
      observer: op("observer.read", {view: V}), drawn: op("page.countIn", {selector: ".cm-line"})}}))
    const steps: any[] = [st("log", op("list", {of: []})), ...page,
      st("v", op("view.create", {doc, extensions: [op("ext.handlers", {log: $("log"), kind: "handlers", map: {scroll}}), ...listen, ...ext]})),
      ...mounted, op("view.watchMeasures", {view: V, log: $("log")}), look("s0")]
    const out: any = {start: $("s0")}
    stages.forEach(([label, ...does], i) => {
      const k = "s" + (i + 1)
      steps.push(lbl(label), ...does, look(k))
      out[`${i + 1} ${label}`] = $(k)
    })
    F(behaviors, name, steps, {...out, log: $("log")}, extra)
  }
  const wrap = {ext: [op("ext.lineWrapping")]}
  const narrow = css("width", "400px")

  // ===== R. The scroller's size changes (domobserver.ts:110-115)
  for (const variant of VARIANTS) for (const ms of [74, 75, 76])
    P([1, 3], "R.afterUpdate", wrapped(variant), [["a character typed", insert("y"), adv(ms)], [`narrower ${ms} ms after`, narrow, idle], ["49 ms", adv(49)], ["1 ms", adv(1)], ["a frame", adv(16)], ["one second", adv(1000)]],
      {...wrap, variant, note: `${ms} ms after an update that redraws`})
  const soon = (name: string, note: string, does: any[], extra: any = {}) => {
    for (const variant of VARIANTS)
      P([1], name, wrapped(variant), [["before", ...does, adv(10)], ["narrower 10 ms after", narrow, idle], ["100 ms", adv(100)]], {...wrap, variant, note, ...extra})
  }
  soon("R.emptyUpdate", "an update with no transaction", [op("view.update", {view: V})])
  soon("R.selectionOnly", "a transaction that sets the selection alone: nothing is drawn again", [dispatch({selection: {anchor: 2}})])
  soon("R.nothing", "a transaction that changes nothing", [dispatch({})])
  soon("R.decoration", "a transaction that changes decorations alone: a line is drawn again", [dispatch(op("record", {of: {effects: op("effect.appendConfig", {ext: op("ext.widgets", {specs: [{from: 0, name: "w", ignore: "all"}]})})}}))])
  soon("R.setState", "setState", [op("view.setState", {view: V, doc: "new text"})])
  // a new view, not yet updated: the browser's first report of the size comes at its mount
  for (const ms of [75, 76])
    P([1], "R.mount", wrapped("ascii"), [[`narrower ${ms} ms after the mount`, narrow, idle], ["100 ms", adv(100)]], {...wrap, variant: "ascii", mounted: [idle, adv(20), idle, adv(ms - 20)], note: "a new view, never updated"})
  P([1], "R.mount", wrapped("ascii"), [["the browser's first reports", idle], ["100 ms", adv(100)]], {...wrap, variant: "ascii", mounted: [adv(50), op("view.observerFlush", {view: V}), adv(50)], note: "a new view whose first reports come 100 ms after it was made"})
  for (const variant of VARIANTS)
    P([1, 4], "R.measured", tall(variant), [["scrolled far, 10 ms", top(9000), idle, adv(10)], ["shorter 10 ms after", css("height", "200px"), idle], ["100 ms", adv(100)]],
      {ext: [theme({"&": {height: "100%"}})], variant, note: "a measure that draws other lines, with no transaction"})

  // ===== W. The window changes size (:454)
  for (const variant of VARIANTS) for (const ms of [74, 75, 76])
    P([2, 1], "W.afterUpdate", wrapped(variant), [["a character typed", insert("y"), adv(ms)], [`the window narrower ${ms} ms after, the scroller with it`, resize(500), idle], ["50 ms", adv(50)], ["a frame", adv(16)]],
      {...wrap, page: [css("width", "75vw")], variant, note: `${ms} ms after an update that redraws; the editor is three quarters of the window wide`})
  P([2], "W.scrollerSame", wrapped("ascii"), [["the window resized", resize(700, 500), idle], ["100 ms", adv(100)]], {...wrap, variant: "ascii", note: "the scroller keeps its size"})
  P([2], "W.outside", wrapped("ascii"), [["moved out of the window", css("top", "3000px"), idle], ["the window resized", resize(700, 500), idle], ["100 ms", adv(100)]], {...wrap, variant: "ascii", note: "the content is out of the window"})

  // ===== T. The 50 ms timer (:154-159)
  for (const variant of VARIANTS) {
    P([3], "T.waiting", wrapped(variant), [["narrower", narrow, idle, adv(30)], ["narrower again after 30 ms", css("width", "300px"), idle], ["20 ms", adv(20)], ["a frame", adv(16)], ["100 ms", adv(100)]], {...wrap, variant, note: "a second change while the timer waits"})
    P([3], "T.fired", wrapped(variant), [["narrower", narrow, idle, adv(50)], ["narrower again, the timer fired, its frame waiting", css("width", "300px"), idle], ["a frame", adv(16)], ["100 ms", adv(100)]], {...wrap, variant, note: "a second change after the timer fired"})
    P([3, 2], "T.both", wrapped(variant), [["the window narrower, the scroller with it", resize(500), idle], ["100 ms", adv(100)]], {...wrap, page: [css("width", "75vw")], variant, note: "the two reports of one change"})
  }
  P([3], "T.destroyed", wrapped("ascii"), [["narrower", narrow, idle], ["destroyed", op("view.destroy", {view: V})], ["100 ms", adv(100)]], {...wrap, variant: "ascii", note: "the view destroyed while the timer waits"})

  // ===== S. A scroll (:139-148)
  const room = [css("paddingBottom", "3000px")]
  const box = [css("height", "200px"), css("overflow", "auto")]
  for (const variant of VARIANTS) {
    P([4], "S.scroller", tall(variant), [["50 px", top(50), idle], ["9000 px", top(9000), idle], ["100 ms", adv(100)]], {ext: [H300], variant, note: "the editor's scroller"})
    P([4], "S.container", tall(variant), [["50 px", op("page.scrollEditor", {top: 50}), idle], ["9000 px", op("page.scrollEditor", {top: 9000}), idle], ["100 ms", adv(100)]], {page: box, variant, note: "a container around the editor"})
    P([4], "S.window", tall(variant), [["50 px", op("page.scrollTo", {y: 50}), idle], ["9000 px", op("page.scrollTo", {y: 9000}), idle], ["100 ms", adv(100)]], {variant, note: "the window"})
    P([4, 5], "S.outside", tall(variant), [["moved out of the window", css("top", "5000px"), idle], ["the scroller scrolled", top(9000), idle], ["100 ms", adv(100)]], {ext: [H300], variant, note: "the editor's scroller, the content out of the window"})
    P([4], "S.handlerDispatches", tall(variant), [["50 px", top(50), idle], ["100 ms", adv(100)]], {ext: [H300], variant,
      listen: [op("ext.updateListener", {log: $("log"), name: "update", show: ["tr", "at", "changes"]}), op("ext.dispatchOn", {type: "scroll", userEvent: "probe", changes: {from: 0, insert: "new\n"}})], note: "a handler that changes the document"})
  }
  P([4, 5], "S.outside", "ab\ncd", [["the window scrolled past the content", op("page.scrollTo", {y: 1000}), idle], ["the window scrolled further", op("page.scrollTo", {y: 1500}), idle], ["100 ms", adv(100)]], {page: room, variant: "ascii", note: "the window, the content out of it"})
  P([4, 5], "S.outside", "ab\ncd", [["the container scrolled past the content", op("page.scrollEditor", {top: 1000}), idle], ["the container scrolled further", op("page.scrollEditor", {top: 1500}), idle], ["100 ms", adv(100)]],
    {page: box, ext: [theme({"&": {marginBottom: "3000px"}})], variant: "ascii", note: "a container, the content out of it"})
  P([4], "S.handled", tall("ascii"), [["50 px", top(50), idle], ["100 ms", adv(100)]], {ext: [H300, op("ext.handlers", {log: $("log"), kind: "handlers", map: {scroll: {name: "second handler"}}}), op("ext.handlers", {log: $("log"), kind: "observers", map: {scroll: {name: "observer"}}})],
    scroll: {name: "scroll handler", returns: true}, variant: "ascii", note: "a handler that returns true, before another"})
  P([4], "S.throws", tall("ascii"), [["50 px", top(50), idle], ["100 ms", adv(100)]], {ext: [H300], scroll: {name: "scroll handler", throws: true}, variant: "ascii", note: "a handler that throws"})
  P([4], "S.frameWaiting", tall("ascii"), [["a measure asked for", op("view.requestMeasure", {view: V})], ["50 px", top(50), idle], ["100 ms", adv(100)]], {ext: [H300], variant: "ascii", note: "a measure asked for and not yet run"})
  P([4], "S.beforeFirstReport", tall("ascii"), [["a scroll event", op("event.fire", {view: V, type: "scroll", target: {selector: ".cm-scroller"}})], ["the browser's first reports", idle], ["a scroll event again", op("event.fire", {view: V, type: "scroll", target: {selector: ".cm-scroller"}})]],
    {ext: [H300], mounted: [op("view.observerFlush", {view: V})], variant: "ascii", note: "before the first report that the content meets the window"})

  // ===== I. The content leaves the window and comes back (:120-129)
  const out3 = css("top", "3000px"), back = css("top", "0px")
  P([5], "I.scrolledOut", "ab\ncd", [["the window scrolled past the content", op("page.scrollTo", {y: 1000}), idle], ["scrolled back", op("page.scrollTo", {y: 0}), idle], ["100 ms", adv(100)]], {page: room, variant: "ascii", note: "the scroll's measure gives inView its new value before the report of the leaving, not before that of the return"})
  P([5], "I.scrolledOutMovedBack", "ab\ncd", [["the window scrolled past the content", op("page.scrollTo", {y: 1000}), idle], ["the editor moved to where the window is", css("top", "1200px"), idle], ["100 ms", adv(100)]], {page: room, variant: "ascii", note: "back with no scroll"})
  P([5], "I.movedOut", "ab\ncd", [["moved out of the window", out3, idle], ["moved back", back, idle], ["100 ms", adv(100)]], {variant: "ascii", note: "no scroll and no measure: inView keeps its value through both"})
  P([5], "I.movedOutMeasured", "ab\ncd", [["moved out of the window", out3, idle], ["a measure", op("view.requestMeasure", {view: V}), adv(16)], ["moved back", back, idle], ["100 ms", adv(100)]], {variant: "ascii", note: "a measure while out"})
  P([5], "I.measuredBeforeReport", "ab\ncd", [["moved out of the window, a measure before the browser reports it", out3, op("view.requestMeasure", {view: V}), adv(16), idle], ["moved back, a measure before the browser reports it", back, op("view.requestMeasure", {view: V}), adv(16), idle], ["100 ms", adv(100)]], {variant: "ascii", note: "inView has the new value before each report"})
  P([5], "I.hidden", "ab\ncd", [["hidden", css("display", "none"), idle], ["shown", css("display", "block"), idle], ["100 ms", adv(100)]], {variant: "ascii", note: "display none, as a tab not shown"})
  for (const [y, note] of [[600, "the content's top at the window's bottom edge"], [599, "one pixel of it in the window"]] as [number, string][])
    P([5], "I.edge", "ab\ncd", [["moved down", css("top", y + "px"), idle], ["100 ms", adv(100)]], {variant: "ascii", note, ext: [theme({".cm-content": {padding: "0"}})]})
  for (const variant of VARIANTS)
    P([4, 5], "S.outsideDispatches", tall(variant), [["moved out of the window", css("top", "5000px"), idle], ["50 px", top(50), idle], ["100 ms", adv(100)]], {ext: [H300], variant,
      listen: [op("ext.updateListener", {log: $("log"), name: "update", show: ["tr", "at", "changes"]}), op("ext.dispatchOn", {type: "scroll", userEvent: "probe", changes: {from: 0, insert: "new\n"}})], note: "a handler that changes the document, the content out of the window"})

  // ===== G. A gap comes into the window (:130-133)
  for (const variant of VARIANTS) {
    P([6], "G.moved", tall(variant), [["moved up 1200 px", css("top", "-1200px"), idle], ["moved up 3000 px", css("top", "-3000px"), idle], ["100 ms", adv(100)]], {variant, note: "no scroll: the editor moves"})
P([6, 2], "G.windowTaller", tall(variant), [["a character typed", insert("y"), adv(20)], ["the window taller", resize(800, 2600), idle], ["100 ms", adv(100)]], {page: [css("height", "3000px")], ext: [theme({"&": {height: "100%"}})], variant, note: "the window's resize, and the gap it brings into it"})
  }

  // ===== Q. Printing (:161-169)
  for (const variant of VARIANTS) {
    P([7, 8], "Q.print", tall(variant), [["print", media("print")], ["499 ms", adv(499)], ["1 ms", adv(1)], ["a frame", adv(16)]], {ext: [H300], variant, note: "the end"})
    P([7, 8], "Q.printEnds", tall(variant), [["print", media("print"), adv(100)], ["the media the window's again", media("")], ["100 ms", adv(100)], ["400 ms", adv(400)]], {ext: [H300], variant, note: "the change back is not the end"})
    P([7, 8], "Q.twice", tall(variant), [["print", media("print"), adv(200)], ["the media the window's again", media(""), adv(100)], ["print again, 300 ms after", media("print")], ["200 ms", adv(200)], ["a frame", adv(16)], ["400 ms", adv(400)]], {ext: [H300], variant, note: "a second start before the end of the first"})
    P([7], "Q.edited", tall(variant), [["print", media("print")], ["lines typed", insert("a\nb\nc\n")], ["a frame", adv(16)]], {ext: [H300], variant, note: "a change of the document while it prints"})
    P([7], "Q.outside", tall(variant), [["moved out of the window", css("top", "3000px"), idle], ["print", media("print")], ["600 ms", adv(600)]], {ext: [H300], variant, note: "the editor out of the window"})
  }
  P([7, 8], "Q.beforeprint", tall("ascii"), [["beforeprint", op("event.fire", {view: V, type: "beforeprint", target: "window"})], ["600 ms", adv(600)]], {page: [op("page.matchMedia", {form: "none"})], ext: [H300], variant: "ascii", note: "a browser without media queries"})
  P([7, 8], "Q.legacy", tall("ascii"), [["print", media("print"), adv(600)], ["the media the window's again", media("")], ["100 ms", adv(100)]], {page: [op("page.matchMedia", {form: "legacy"})], ext: [H300], variant: "ascii", note: "a media query list that hands its listeners itself"})
  P([8], "Q.destroyed", tall("ascii"), [["print", media("print")], ["destroyed", op("view.destroy", {view: V})], ["600 ms", adv(600)]], {ext: [H300], variant: "ascii", note: "the view destroyed before the end"})

  // ===== C. A scroll on Android: the selection's bounds for the input method (:146)
  for (const variant of VARIANTS) for (const [note, more] of [["the content in the window", []], ["the content out of the window", [css("top", "5000px"), idle, adv(100)]]] as [string, any[]][])
    P([9], "C.scroll", tall(variant), [["before", op("view.focus", {view: V}), op("ec.watch", {view: V, log: $("log")}), ...more, adv(100)], ["50 px", top(50), idle], ["100 ms", adv(100)]], {ext: [H300], platform: "android", variant, note})

  await Promise.all(dry)
  await b.close()
  if (n != COUNT && !DRY) throw new Error(`gen-fix-7: ${n} fixtures, COUNT says ${COUNT}`)
  console.log(n)
}
main().catch(e => { console.error(e); process.exit(1) })
