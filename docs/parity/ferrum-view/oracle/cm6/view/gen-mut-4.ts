// S4 survivors generator of chunk `view` (ferrum-view), part 4: the fixtures the survivor run of view part 4
// (docs/parity/ferrum-view/cards/spec-auditor.md "view part 4, survivors: editorview.ts lines 423 to 913") wrote to
// kill mutants of raw/view-mutants.jsonl in EditorView's measure, readMeasured and destroy
// (mirrors/cm6/view/src/editorview.ts:421-525, :585-589, :904-915) that no earlier fixture told apart. It appends to
// docs/parity/ferrum-view/fixtures/view.jsonl after gen-mut-3.ts's F0379 (fixtureWriter(path, false), ids from F0380);
// oracle/cm6/order.json runs it after gen-mut-3.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/view/gen-mut-4.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added view.scrollTo's
// `fromBottom`, ext.decoSet's block `estimate` and dynamic `toggle`, page.domSelection and page.setDomSelection), run
// in the page of
// tools/cm6/browser.ts (linux), each program in a fresh document and realm. Case names start with "mut4.".
//
// Seed: none: every case is fixed (no draw from rng); each case is the input that tells a survived mutant apart
// (raw/view-mutants.jsonl ids named in each case's note).
// Count: 14 fixtures.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a measure that finds nothing changed (mut4.measure.quietRoundAnchorMoved, its frame), a round whose
//     update is empty (mut4.measure.emptyRoundNoPluginUpdate), readMeasured with no frame pending
//     (mut4.readMeasured.idleNothingScheduled);
//   single element / many: one measure request per case, two in mut4.readMeasured.inRead; one block widget per case;
//   equal and duplicate elements: none: no case holds two equal requests or widgets (the queue's identity and key rules
//     are gen.ts's);
//   adjacent, overlapping, nested: a geometry query inside a measure request's read (mut4.readMeasured.inRead); a
//     measure run synchronously while a frame is pending (mut4.measure.syncMeasureCancelsFrame);
//   boundaries: the scroller exactly at the bottom and 2 px short of it, inside isScrolledToBottom's 4 px
//     (mut4.measure.bottomAnchorGrowth, mut4.measure.nearBottomSnap), the window scrolled to its bottom
//     (mut4.measure.windowBottomAnchorGrowth); a drift above 1 px either way (+100 px,
//     -490 px, mut4.measure.quietRoundAnchorMoved, mut4.measure.anchorMovesUp); the round limit (seven rounds,
//     mut4.measure.viewportFailedToStabilize);
//   consumer and extreme values: none beyond the API's own: no consumer package calls measure or readMeasured, which
//     are internal; the geometry queries consumers call reach readMeasured as here;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ASCII and astral for the cases whose result holds positions
//     (the page selection, mut4.measure.redrawRestoresSelection, mut4.measure.noRedrawLeavesSelection); the other cases
//     measure pixels, logs and flags, on documents of "x" lines;
//   100 times the typical size: 2000-line documents in a 300 px editor (the scroll anchor cases), and in an editor the
//     window scrolls (mut4.measure.windowBottomAnchorGrowth).
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"

const FIXTURES = "docs/parity/ferrum-view/fixtures/view.jsonl"
const FIRST_ID = 380
const AST = "\u{1F600}"

// --- program builders (as in gen.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const lst = (xs: any[]) => op("list", {of: xs})
const copy = (log: string) => op("copy", {of: $(log)})
const newLog = (name = "log") => st(name, lst([]))
const tick = (ms = 50) => op("clock.advance", {ms})
const V = (name = "v") => $(name)
const mount = (doc: any, extensions: any[] = [], as = "v", extra: any = {}, ms = 50) =>
  [st(as, op("view.create", {config: {doc, extensions, parent: true, ...extra}})), tick(ms)]
const dispatch = (args: any[], view = "v") => op("view.dispatch", {view: V(view), args})
const listener = (name: string, show: string[], more: any = {}, log = "log") => op("ext.updateListener", {log: $(log), name, show, ...more})
const label = (text: string) => op("label", {text})
const mark = (log: string, text: string) => op("array.push", {of: $(log), value: label(text)})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590})
const internal = (field: string, view = "v") => op("view.internal", {view: V(view), field})
const ms_ = (view = "v") => op("view.measureState", {view: V(view)})
const lines = (count: number, text?: string) => op("lines", text === undefined ? {count} : {count, text})
const tall = (h: number) => op("ext.editorAttributes", {attrs: {style: `height: ${h}px`}})
const scroller = () => op("ext.theme", {spec: {".cm-scroller": {overflow: "auto"}}})
const plugin = (name: string, more: any = {}, log = "log") => op("plugin.define", {log: $(log), name, ...more})
const measureReq = (name: string, read: string, more: any = {}, log = "log") => op("measure.make", {log: $(log), name, read, ...more})
const reqMeasure = (req: string, view = "v") => op("view.requestMeasure", {view: V(view), request: $(req)})
const coords = (pos: number, view = "v") => op("view.coordsAtPos", {view: V(view), pos})
const scrollPos = (view = "v") => op("view.scrollPos", {view: V(view)})
const scrollTo = (args: any, view = "v") => op("view.scrollTo", {view: V(view), ...args})
const measureNow = (view = "v") => op("view.measure", {view: V(view)})
const transform = (scale: number) => op("page.editorTransform", {scale})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "view"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = 0
  /** One fixture: a program of `steps` and the `out` template. */
  const F = (item: string, behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    const input = {steps, out, case: name, ...extra, engine}
    write(item, behaviors, input, b.run(input, 20000), `F${String(FIRST_ID + n).padStart(4, "0")}`); n++
  }
  const geo = () => listener("L", ["tr", "geometryChanged", "heightChanged", "viewportChanged"])

  // ===== measure (editorview.ts:423): a measure run synchronously cancels the scheduled frame
  F("view.cm6.017", ["view.EditorView.measure.B2"], "mut4.measure.syncMeasureCancelsFrame",
    [newLog(), ...mount("abc", [geo()]), dispatch([{changes: {from: 3, insert: "d"}}]), st("ms0", ms_()), mark("log", "-- coords"),
     coords(0), st("ms1", ms_()), mark("log", "-- transform"), transform(2), tick(), st("ms2", ms_()), st("log2", copy("log"))],
    {measureBefore: $("ms0"), measureAfterCoords: $("ms1"), measureAfterFrame: $("ms2"), log: $("log2")},
    {note: "kills raw/view-mutants.jsonl id 247 (editorview.ts:423 if F)"})

  // ===== readMeasured (editorview.ts:588)
  F("view.cm6.017", ["view.EditorView.readMeasured.B2"], "mut4.readMeasured.idleNothingScheduled",
    [newLog(), ...mount("abc", [geo()]), st("ms0", ms_()), transform(2), mark("log", "-- coords"), coords(0), mark("log", "-- frame"),
     tick(), st("ms1", ms_()), st("log2", copy("log"))],
    {measureBefore: $("ms0"), measureAfter: $("ms1"), log: $("log2")},
    {note: "kills raw/view-mutants.jsonl id 327 (editorview.ts:588 && L)"})
  F("view.cm6.017", ["view.EditorView.readMeasured.B2"], "mut4.readMeasured.inRead",
    [newLog(), st("r1", measureReq("r1", "coords")), st("r2", measureReq("r2", "state")), ...mount("abc"),
     reqMeasure("r1"), reqMeasure("r2"), tick(), st("ms1", ms_()), st("log2", copy("log"))],
    {measureAfter: $("ms1"), log: $("log2")},
    {note: "kills raw/view-mutants.jsonl ids 325 (editorview.ts:588 if T) and 328 (editorview.ts:588 && R)"})

  // ===== measure (editorview.ts:474): a round whose update is empty updates no plugin
  F("view.cm6.017", ["view.EditorView.measure.B13"], "mut4.measure.emptyRoundNoPluginUpdate",
    [newLog(), st("p", plugin("p")), st("r", measureReq("r", "log", {write: "log"})), ...mount("abc", [$("p")]), mark("log", "-- request"),
     reqMeasure("r"), tick(), st("log2", copy("log"))],
    {log: $("log2")},
    {note: "kills raw/view-mutants.jsonl id 278 (editorview.ts:474 if T)"})

  // ===== measure (editorview.ts:454): a block widget added above the visible part of a scrolled editor: the update
  // moves the anchor's line down by the widget's estimated height, and the measure that follows finds nothing changed
  F("view.cm6.017", ["view.EditorView.measure.B8"], "mut4.measure.quietRoundAnchorMoved",
    [newLog(), st("comp", op("compartment.make")),
     ...mount(lines(2000), [tall(300), scroller(), op("compartment.of", {comp: $("comp"), ext: lst([])}), listener("L", ["tr", "flags"])]),
     scrollTo({top: 10000}), measureNow(), idle(), tick(), st("s0", scrollPos()), mark("log", "-- widget added"),
     dispatch([op("record", {of: {effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.decoSet", {facet: "decorations", blocks: [[0, 100]]})})}})]),
     st("s1", scrollPos()), tick(), st("s2", scrollPos()), st("log2", copy("log"))],
    {scrolled: $("s0"), afterDispatch: $("s1"), afterFrame: $("s2"), log: $("log2")},
    {note: "kills raw/view-mutants.jsonl id 263 (editorview.ts:454 if F)"})

  // ===== measure (editorview.ts:442, :496, :507): the anchor at the bottom while a block widget near the end, estimated
  // at 10 px, measures 300 px
  const grows = (extra: any[] = []) => mount(lines(2000), [tall(300), scroller(), op("ext.decoSet", {facet: "decorations", blocks: [[3996, 300, 10]]}), ...extra])
  F("view.cm6.017", ["view.EditorView.measure.B7", "view.EditorView.measure.B17"], "mut4.measure.bottomAnchorGrowth",
    [newLog(), op("page.capture", {log: $("log"), what: "console.warn"}), ...grows(), st("s0", scrollPos()), scrollTo({fromBottom: 0}), st("s1", scrollPos()),
     measureNow(), st("s2", scrollPos()), idle(), tick(), st("s3", scrollPos()), st("log2", copy("log"))],
    {mounted: $("s0"), scrolled: $("s1"), afterMeasure: $("s2"), afterFrame: $("s3"), warnings: $("log2")},
    {note: "kills raw/view-mutants.jsonl ids 259 (editorview.ts:442 if F) and 261 (editorview.ts:442 || R)"})
  F("view.cm6.017", ["view.EditorView.measure.B19"], "mut4.measure.nearBottomSnap",
    [...grows(), scrollTo({fromBottom: 2}), st("s0", scrollPos()), measureNow(), st("s1", scrollPos()), idle(), tick(), st("s2", scrollPos())],
    {before: $("s0"), afterMeasure: $("s1"), afterFrame: $("s2")},
    {note: "kills raw/view-mutants.jsonl id 316 (editorview.ts:507 if F)"})

  // ===== measure (editorview.ts:499): the anchor's line moves up when a block widget above it (before line 60),
  // estimated at 500 px, measures 10 px once a measure after the scroll draws it
  F("view.cm6.017", ["view.EditorView.measure.B18"], "mut4.measure.anchorMovesUp",
    [...mount(lines(2000), [tall(300), scroller(), op("ext.decoSet", {facet: "decorations", blocks: [[118, 10, 500]]})]), scrollTo({top: 1900}),
     st("s0", scrollPos()), measureNow(), st("s1", scrollPos()), idle(), tick(), st("s2", scrollPos())],
    {scrolled: $("s0"), afterMeasure: $("s1"), afterFrame: $("s2")},
    {note: "kills raw/view-mutants.jsonl id 303 (editorview.ts:499 || L)"})

  // ===== measure (editorview.ts:456): the warning when the viewport does not stabilize. A decoration function that
  // marks line 80 with a class doubling its font size on every other call, in an editor scrolled so that line 80 is
  // drawn above the anchor's line: each round measures the line at the size the last round drew, redraws it at the
  // other size, and corrects the scroll by the anchor's move, so every round continues.
  F("view.cm6.017", ["view.EditorView.measure.B9"], "mut4.measure.viewportFailedToStabilize",
    [newLog(), st("dlog", lst([])), op("page.capture", {log: $("log"), what: "console.warn"}),
     ...mount(lines(2000), [tall(300), scroller(), op("ext.theme", {spec: {".big": {fontSize: "200%"}}}),
       op("ext.decoSet", {facet: "decorations", marks: [[158, 159, "big"]], dynamic: {log: $("dlog"), name: "deco", toggle: true}})]),
     scrollTo({top: 2000}), idle(), tick(), mark("log", "-- measure"), measureNow(), st("calls", op("count", {of: $("dlog")})), st("log2", copy("log"))],
    {log: $("log2"), decorationCalls: $("calls")},
    {note: "kills raw/view-mutants.jsonl id 270 (editorview.ts:456 ?: T)"})

  // ===== measure (editorview.ts:487): the DOM selection after a round, read as document positions (page.domSelection)
  // a round that redrew: a decoration function marking the first line on every other call, so that the round's DocView
  // update redraws the line holding the cursor; the round is made by a scale change (Geometry)
  for (const [variant, doc, len, at] of [["ascii", "abc\ndef", 3, 1], ["astral", `${AST}bc\ndef`, 4, 2]] as const)
    F("view.cm6.017", ["view.EditorView.measure.B15"], "mut4.measure.redrawRestoresSelection",
      [st("dlog", lst([])), ...mount(doc, [op("ext.decoSet", {facet: "decorations", marks: [[0, len, "m"]], dynamic: {log: $("dlog"), name: "deco", toggle: true}})]),
       op("view.focus", {view: V()}), dispatch([{selection: {anchor: at}}]), idle(), tick(),
       st("d0", op("page.domSelection", {view: V()})), st("m0", op("view.lineMarkup", {view: V(), index: 0})), transform(2), measureNow(),
       st("m1", op("view.lineMarkup", {view: V(), index: 0})), st("d1", op("page.domSelection", {view: V()})),
       idle(), tick(), st("d2", op("page.domSelection", {view: V()})), st("sel", op("view.selection", {view: V()}))],
      {before: $("d0"), markupBefore: $("m0"), markupAfter: $("m1"), afterMeasure: $("d1"), afterIdle: $("d2"), selection: $("sel")},
      {variant, note: "kills raw/view-mutants.jsonl id 288 (editorview.ts:487 if F)"})
  // a round that did not redraw, run by readMeasured (measure(false): no flush of the DOM observer) while the page's
  // selection moved into the second line without cm6 seeing it yet; a queued request makes the round go past :454
  for (const [variant, doc, off] of [["ascii", "abc\ndef", 2], ["astral", `abc\nd${AST}f`, 3]] as const)
    F("view.cm6.017", ["view.EditorView.measure.B15"], "mut4.measure.noRedrawLeavesSelection",
      [newLog(), st("r", measureReq("r", "log")), ...mount(doc), op("view.focus", {view: V()}), dispatch([{selection: {anchor: 1}}]), idle(), tick(),
       st("d0", op("page.domSelection", {view: V()})), op("page.setDomSelection", {view: V(), index: 1, offset: off}), reqMeasure("r"), coords(0),
       st("d1", op("page.domSelection", {view: V()})), idle(), tick(), st("d2", op("page.domSelection", {view: V()})),
       st("sel", op("view.selection", {view: V()})), st("log2", copy("log"))],
      {before: $("d0"), afterMeasure: $("d1"), afterIdle: $("d2"), selection: $("sel"), log: $("log2")},
      {variant, note: "kills raw/view-mutants.jsonl id 287 (editorview.ts:487 if T)"})

  // ===== measure (editorview.ts:496, :506): the bottom anchor of an editor the window scrolls (no scroller of its own,
  // so the compensation needs focus, here view.focus), while a block widget near the end, estimated at 10 px, measures
  // 300 px: the window scrolls by the anchor's drift (win.scrollBy)
  F("view.cm6.017", ["view.EditorView.measure.B17", "view.EditorView.measure.B18", "view.EditorView.measure.B19"], "mut4.measure.windowBottomAnchorGrowth",
    [...mount(lines(2000), [op("ext.decoSet", {facet: "decorations", blocks: [[3996, 300, 10]]})]), op("view.focus", {view: V()}), tick(),
     st("s0", op("page.windowScroll")), st("s1", op("page.windowScroll", {top: 1000000000})), measureNow(),
     st("s2", op("page.windowScroll")), st("focus", op("view.hasFocus", {view: V()})), idle(), tick(), st("s3", op("page.windowScroll"))],
    {mounted: $("s0"), scrolled: $("s1"), afterMeasure: $("s2"), hasFocus: $("focus"), afterFrame: $("s3")},
    {note: "kills raw/view-mutants.jsonl id 298 (editorview.ts:496 ?: F)"})

  await b.close()
  console.log(`view gen-mut-4: ${n} fixtures`)
}
main().catch(e => { console.error(e); process.exit(1) })
