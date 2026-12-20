// Generator of chunk `view` (ferrum-view): every fixture of docs/parity/ferrum-view/fixtures/view.jsonl.
// Run from the repository root (oracle/cm6/order.json names it; tools/spec_check.py runs it in a scratch copy):
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/view/gen.ts
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts
// (linux), each program in a fresh document and realm; the output is what the page gives for that input.
//
// Seed: 20261220 (rng of @harness/lib). Cases: the fixed cases below, which give as programs the inputs the (a) run's
// page probes reached (probe-editorview-a.ts to -d.ts) and the arms those probes left out, each in an ASCII and, where
// a position is shown, an astral variant; plus 40 seeded cases (section N): 24 random scrollRectIntoView rectangles,
// strategies, sides, margins, directions and start offsets on the test box, 8 random flattenRect rectangles (zero,
// positive and negative widths, fractional edges), and 8 random scroll targets (a position or a range, random y and
// yMargin) applied by the measure in a 300-line document, alternately ASCII and astral.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the empty document (new EditorView() with no configuration), dispatch() with no argument, dispatch([])
//     and update([]), an empty queue of measure requests, a cache with no entry, no update listener, no plugin, no
//     scroll handler, the facets with no input; single element: one transaction, one request, one plugin, one listener;
//     many: three specs merged, two and more transactions, 14 queued requests, 12 cached bidi orders, the random cases;
//   equal and duplicate elements, the same object reused: the same request object twice, the same key ("k", 0, null,
//     NaN, two distinct {} objects), the same plugin twice in the extensions, the same phrases object and a new one of
//     equal content, the same transaction object passed through dispatch, the same state object in the configuration;
//   adjacent, overlapping, nested: listeners that dispatch (nested updates), requests queued from a read and from a
//     write, nested scrollers (absolute, fixed, sticky), marks of two decoration facets over one range; unsorted input:
//     a backward selection range (anchor after head), a reordering of plugins by precedence;
//   boundaries: positions 0 and the document's end, a scroll target past the end (clipped), at -3 (the throw of
//     tile.ts:259), fractional (2.5, 1500.5), a target inside a deletion; a line of 4096 and 4097 UTF-16 code units; the
//     seventh measure round; a view never attached (editor height 0); scrolled to the bottom and the viewport's edges
//     in a 2000-line document;
//   consumer and extreme values: cursorByPage's {y: "start", yMargin: <fractional pixels>} (commands.ts:247),
//     goto-line's {y: "center"}, search's match ranges and merge's backward range (merge.ts:74), margins 0, negative,
//     fractional; cursorScrollMargin 2.5 and -4; keys passed by tooltip, autocomplete and lint (the request object's
//     owner, an object); merge's dispatchTransactions;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the astral variants of the position cases, Hebrew lines for the
//     bidi cache, astral characters at the 4096 limit, CRLF, lone CR and U+2028 documents in the dispatch cases, CRLF in
//     the scroll target cases, a mark boundary inside an astral character;
//   100 times the typical size: 2000-line documents for the viewport, anchoring and snapshot cases, a 4097-unit line.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"

const FIXTURES = "docs/parity/ferrum-view/fixtures/view.jsonl"
const SEED = 20261220
const R = rng(SEED)

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const let_ = (v: any) => op("let", {value: v})
const rec = (o: any) => op("record", {of: o})
const lst = (xs: any[]) => op("list", {of: xs})
const cap = (e: any) => op("capture", {do: e})
const label = (text: string) => op("label", {text})
const mark = (log: string, text: string) => op("array.push", {of: $(log), value: label(text)})
const copy = (log: string) => op("copy", {of: $(log)})
const newLog = (name = "log") => st(name, lst([]))
const tick = (ms = 50) => op("clock.advance", {ms})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590})
const V = (name = "v") => $(name)
/** A view mounted on <div id="editor">, then a measure (the clock moved). */
const mount = (doc: any, extensions: any[] = [], as = "v", extra: any = {}, ms = 50) =>
  [st(as, op("view.create", {config: {doc, extensions, parent: true, ...extra}})), tick(ms)]
const dispatch = (args: any[], view = "v") => op("view.dispatch", {view: V(view), args})
const ms_ = (view = "v") => op("view.measureState", {view: V(view)})
const internal = (field: string, view = "v") => op("view.internal", {view: V(view), field})
const target = (view = "v") => internal("scrollTarget", view)
const listener = (name: string, show: string[], more: any = {}, log = "log") => op("ext.updateListener", {log: $(log), name, show, ...more})
const sink = (log = "log") => op("ext.exceptionSink", {log: $(log)})
const sIV = (pos: any, options?: any) => op("effect.scrollIntoView", options === undefined ? {pos} : {pos, options})
const tall = (h: number) => op("ext.editorAttributes", {attrs: {style: `height: ${h}px`}})
const scroller = () => op("ext.theme", {spec: {".cm-scroller": {overflow: "auto"}}})
const lines = (count: number, text?: string) => op("lines", text === undefined ? {count} : {count, text})
const stUpd = (of: any, specs: any[]) => op("state.update", {of, specs})
const vstate = (view = "v") => op("view.state", {view: V(view)})
const plugin = (name: string, more: any = {}, log = "log") => op("plugin.define", {log: $(log), name, ...more})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "view"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES)
  let n = 0
  /** One fixture: a program of `steps` and the `out` template. */
  const F = (item: string, behaviors: string[], name: string, steps: any[], out: any, extra: any = {}, limit?: number) => {
    const input = {steps, out, case: name, ...extra, engine}
    write(item, behaviors, input, limit ? b.run(input, limit) : b.run(input)); n++
  }
  /** A bare expression. */
  const E = (item: string, behaviors: string[], name: string, expr: any, extra: any = {}) => {
    const input = {...expr, case: name, ...extra, engine}
    write(item, behaviors, input, b.run(input)); n++
  }

  // ===== A. dispatch: the argument forms (editorview.ts:240-245), the configuration's dispatch functions (:198-202)
  const variants: [string, string][] = [["ascii", "abc"], ["astral", "a\u{1F600}c"], ["crlf", "a\r\nc"], ["u2028", "a\u2028c"], ["cr", "a\rc"]]
  for (const [variant, doc] of variants) {
    F("view.cm6.013", ["view.EditorView.dispatch.B1", "view.EditorView.dispatch.B2", "view.EditorView.dispatch.B3", "view.EditorView.dispatch.B4",
      "view.EditorView.constructor.B2", "view.EditorView.update.B10", "view.EditorView.state.B1"], "dispatchForms",
      [newLog(), ...mount(doc, [listener("L", ["tr", "doc", "docChanged", "head"])]),
       op("view.dispatchUnbound", {view: V(), args: [{changes: {from: 0, insert: "x"}}]}),
       st("tr", stUpd(vstate(), [{changes: {from: 0, insert: "y"}}])), dispatch([$("tr")]),
       st("t1", stUpd(vstate(), [{changes: {from: 0, insert: "1"}}])), st("t2", stUpd(op("tr.state", {of: $("t1")}), [{changes: {from: 0, insert: "2"}}])),
       dispatch([lst([$("t1"), $("t2")])]), st("isT2State", op("same", {a: vstate(), b: op("tr.state", {of: $("t2")})})),
       dispatch([{changes: {from: 0, insert: "a"}}, {changes: {from: 0, insert: "b"}}, {selection: {anchor: doc.replace("\r\n", "\n").length + 4}}]),
       mark("log", "-- dispatch()"), dispatch([]),
       mark("log", "-- dispatch([])"), dispatch([lst([])]),
       st("doc", op("view.doc", {view: V()})), st("sel", op("view.selection", {view: V()})), st("log2", copy("log"))],
      {log: $("log2"), doc: $("doc"), sel: $("sel"), isT2State: $("isT2State")}, {variant})
  }
  // the very transaction reaches the listener (dispatch.B1)
  // (the first update kept is the first measure's, with no transaction)
  F("view.cm6.013", ["view.EditorView.dispatch.B1"], "dispatchIdentity",
    [newLog(), st("kept", lst([])), ...mount("q", [listener("L", ["tr"], {keep: $("kept")})]),
     st("t", stUpd(vstate(), [{}])), dispatch([$("t")]),
     st("same", op("same", {a: op("item", {of: op("update.transactions", {of: op("item", {of: $("kept"), index: 1})}), index: 0}), b: $("t")})),
     st("n", op("count", {of: $("kept")}))],
    {same: $("same"), updates: $("n")})
  // an invalid spec throws from EditorState.update before the view runs (raw/view-throws.jsonl, editorview.ts:243)
  for (const [variant, doc, spec] of [["ascii", "abc", {changes: {from: 10, insert: "x"}}], ["astral", "a\u{1F600}", {selection: {anchor: 4}}]] as const) {
    F("view.cm6.013", ["view.EditorView.dispatch.B3"], "dispatchInvalidSpec",
      [newLog(), ...mount(doc, [listener("L", ["tr"])]), st("r", cap(dispatch([spec]))), st("doc", op("view.doc", {view: V()})),
       st("len", op("view.docLength", {view: V()})), st("log2", copy("log"))],
      {r: $("r"), doc: $("doc"), length: $("len"), log: $("log2")}, {variant})
  }
  // dispatchTransactions (constructor.B1, EditorViewConfig.dispatchTransactions.B1): the view is not updated
  for (const apply of [false, true]) {
    F("view.cm6.089", ["view.EditorViewConfig.dispatchTransactions.B1", "view.EditorView.constructor.B1", "view.EditorView.dispatch.B4"], "dispatchTransactionsConfig",
      [newLog(), st("f", op("fn.dispatchTransactions", {log: $("log"), name: "dt", apply})),
       ...mount("abc", [], "v", {dispatchTransactions: $("f")}),
       dispatch([{changes: {from: 0, insert: "x"}}]),
       st("t1", stUpd(vstate(), [{changes: {from: 0, insert: "1"}}])), st("t2", stUpd(op("tr.state", {of: $("t1")}), [{changes: {from: 0, insert: "2"}}])),
       dispatch([lst([$("t1"), $("t2")])]),
       st("sameView", op("same", {a: op("fn.lastView", {of: $("f")}), b: V()})), st("doc", op("view.doc", {view: V()})), st("log2", copy("log"))],
      {log: $("log2"), sameView: $("sameView"), doc: $("doc")}, {note: apply ? "the function applies with update" : "the function applies nothing"})
  }
  // the deprecated dispatch: one call per transaction (EditorViewConfig.dispatch.B1)
  F("view.cm6.090", ["view.EditorViewConfig.dispatch.B1", "view.EditorView.constructor.B1"], "dispatchConfig",
    [newLog(), st("f", op("fn.dispatch", {log: $("log"), name: "d", apply: true})),
     ...mount("abc", [], "v", {dispatch: $("f")}),
     st("t1", stUpd(vstate(), [{changes: {from: 0, insert: "1"}}])), st("t2", stUpd(op("tr.state", {of: $("t1")}), [{changes: {from: 0, insert: "2"}}])),
     dispatch([lst([$("t1"), $("t2")])]), dispatch([{changes: {from: 0, insert: "z"}}]),
     st("sameView", op("same", {a: op("fn.lastView", {of: $("f")}), b: V()})), st("doc", op("view.doc", {view: V()})), st("log2", copy("log"))],
    {log: $("log2"), sameView: $("sameView"), doc: $("doc")})
  // both given: only dispatchTransactions
  F("view.cm6.012", ["view.EditorView.constructor.B1", "view.EditorViewConfig.dispatchTransactions.B1", "view.EditorViewConfig.dispatch.B1"], "dispatchBoth",
    [newLog(), st("f", op("fn.dispatch", {log: $("log"), name: "dispatch"})), st("g", op("fn.dispatchTransactions", {log: $("log"), name: "dispatchTransactions"})),
     ...mount("abc", [], "v", {dispatch: $("f"), dispatchTransactions: $("g")}), dispatch([{}]), st("doc", op("view.doc", {view: V()})), st("log2", copy("log"))],
    {log: $("log2"), doc: $("doc")})
  // ===== B. the constructor (editorview.ts:180-224) and its configuration
  for (const [variant, given, made] of [["ascii", "given", "made"], ["astral", "g\u{1F600}ven", "m\u{1F600}de"]] as const)
  F("view.cm6.012", ["view.EditorView.constructor.B3", "view.EditorView.constructor.B5", "view.EditorView.constructor.B6", "view.EditorView.B1",
    "view.EditorViewConfig.B1", "view.EditorViewConfig.state.B1", "view.EditorView.state.B1"], "constructor",
    [newLog(), st("p1", plugin("p1", {create: "logState"})), st("p2", plugin("p2", {create: "logState"})),
     st("given", op("state.create", {doc: given, extensions: [$("p2"), $("p1")]})),
     st("v", op("view.create", {config: {state: $("given"), doc: "ignored"}})),
     st("sameState", op("same", {a: vstate(), b: $("given")})), st("doc", op("view.doc", {view: V()})), st("ms", ms_()),
     st("w", op("view.create", {config: {doc: made, selection: {anchor: 3}}})), st("wDoc", op("view.doc", {view: V("w")})),
     st("wSel", op("view.selection", {view: V("w")})),
     st("e", op("view.create")), st("eDoc", op("view.doc", {view: V("e")})), st("eLen", op("view.docLength", {view: V("e")})),
     st("eMs", ms_("e")), st("log2", copy("log"))],
    {log: $("log2"), sameState: $("sameState"), doc: $("doc"), measureState: $("ms"), made: {doc: $("wDoc"), selection: $("wSel")},
     noConfig: {doc: $("eDoc"), length: $("eLen"), measureState: $("eMs")}}, {variant})
  F("view.cm6.012", ["view.EditorView.constructor.B3", "view.EditorViewConfig.B1"], "constructorSelection",
    [st("w", op("view.create", {config: {doc: "a\u{1F600}b", selection: {anchor: 3, head: 1}}})), st("sel", op("view.selection", {view: V("w")})),
     st("len", op("view.docLength", {view: V("w")}))],
    {selection: $("sel"), length: $("len")}, {variant: "astral"})
  // a plugin given twice appears once; a plugin whose create throws is deactivated (constructor.B5)
  for (const [variant, doc] of [["ascii", "x"], ["astral", "\u{1F600}x"]] as const)
  F("view.cm6.012", ["view.EditorView.constructor.B5", "view.EditorView.plugin.B2", "view.EditorView.plugin.B3"], "constructorPlugins",
    [newLog(), st("p", plugin("p")), st("q", plugin("q", {create: "throw"})), st("r", plugin("r")),
     ...mount(doc, [sink(), $("p"), $("q"), $("p"), $("r")]),
     st("list", op("view.plugins", {view: V(), plugins: [$("p"), $("q"), $("r")]})),
     st("pv", op("view.plugin", {view: V(), plugin: $("p")})), st("qv", op("view.plugin", {view: V(), plugin: $("q")})),
     st("rv", op("view.plugin", {view: V(), plugin: $("r")})), st("log2", copy("log"))],
    {log: $("log2"), plugins: $("list"), p: $("pv"), q: $("qv"), r: $("rv")}, {variant})
  // no update listener in the constructor; the first measure calls them (constructor.B6, measure.B12)
  for (const [variant, doc] of [["ascii", "abc"], ["astral", "a\u{1F600}"]] as const)
  F("view.cm6.012", ["view.EditorView.constructor.B6", "view.EditorView.measure.B12", "view.EditorView.requestMeasure.B1", "view.EditorView.requestMeasure.B6"], "constructorListenerTiming",
    [newLog(), st("v", op("view.create", {config: {doc, parent: true, extensions: [listener("L", ["tr", "flags", "heightChanged", "geometryChanged"])]}})),
     st("before", copy("log")), st("ms0", ms_()), tick(), st("after", copy("log")), st("ms1", ms_())],
    {before: $("before"), measureState: $("ms0"), after: $("after"), measureStateAfter: $("ms1")}, {variant})
  // document.fonts.ready: a measure with mustMeasureContent "refresh" once the microtask ran (constructor.B7)
  F("view.cm6.012", ["view.EditorView.constructor.B7"], "constructorFontsReady",
    [newLog(), st("v", op("view.create", {config: {doc: "abc", parent: true, extensions: [listener("L", ["tr", "flags"])]}})),
     st("m0", internal("mustMeasureContent")), tick(), st("m1", internal("mustMeasureContent")), st("ms1", ms_()),
     idle(), st("m2", internal("mustMeasureContent")), st("ms2", ms_()), tick(), st("m3", internal("mustMeasureContent")), st("ms3", ms_()),
     st("log2", copy("log"))],
    {atConstruction: $("m0"), afterFrame: {must: $("m1"), measureState: $("ms1")}, afterMicrotasks: {must: $("m2"), measureState: $("ms2")},
     afterSecondFrame: {must: $("m3"), measureState: $("ms3")}, log: $("log2")})
  // scrollTo: only a scrollIntoView effect, clipped to the document (constructor.B4, EditorViewConfig.scrollTo.B1)
  for (const [variant, doc] of [["ascii", "abc"], ["astral", "a\u{1F600}"]] as const) {
    F("view.cm6.088", ["view.EditorView.constructor.B4", "view.EditorViewConfig.scrollTo.B1"], "configScrollTo",
      [st("a", op("view.create", {config: {doc, scrollTo: sIV(10)}})), st("ta", target("a")),
       st("type", op("effect.define")),
       st("b", op("view.create", {config: {doc, scrollTo: op("effect.of", {type: $("type"), value: 1})}})), st("tb", target("b")),
       st("c", op("view.create", {config: {doc, scrollTo: op("effect.scrollIntoView", {range: [1, 2], options: {y: "center"}})}})), st("tc", target("c")),
       st("d", op("view.create", {config: {doc, scrollTo: sIV(doc.length)}})), st("td", target("d")),
       st("snapView", op("view.create", {config: {doc}})), st("snap", op("view.scrollSnapshot", {view: V("snapView")})),
       st("e", op("view.create", {config: {doc: "", scrollTo: $("snap")}})), st("te", target("e"))],
      {clipped: $("ta"), otherEffect: $("tb"), inRange: $("tc"), atEnd: $("td"), snapshotOnEmpty: $("te")}, {variant})
  }
  // the configured target is applied by the first measure with a height (constructor.B4, measure.B16)
  F("view.cm6.088", ["view.EditorView.constructor.B4", "view.EditorView.measure.B16"], "configScrollToApplied",
    [st("v", op("view.create", {config: {doc: lines(500), parent: true, extensions: [tall(200)], scrollTo: sIV(600, {y: "start"})}})),
     st("t0", target()), tick(), st("t1", target()), st("pos", op("view.scrollPos", {view: V()}))],
    {before: $("t0"), after: $("t1"), scroll: $("pos")})
  // ===== C. update and setState: the throws and the re-entrant calls (editorview.ts:253-262, :357-359, :585-588)
  for (const [variant, doc] of [["ascii", "abc"], ["astral", "\u{1F600}bc"]] as const) {
    F("view.cm6.014", ["view.EditorView.update.B2"], "updateStale",
      [newLog(), ...mount(doc, [listener("L", ["tr", "doc"])]),
       st("t1", stUpd(vstate(), [{changes: {from: 2, insert: "1"}}])), st("stale", stUpd(vstate(), [{changes: {from: 2, insert: "2"}}])),
       dispatch([$("t1")]), st("r", op("try", {steps: [dispatch([$("stale")])], mode: "okOrError"})), st("doc", op("view.doc", {view: V()})),
       st("a", stUpd(vstate(), [{changes: {from: 0, insert: "a"}}])), st("b", stUpd(vstate(), [{changes: {from: 0, insert: "b"}}])),
       st("r2", op("try", {steps: [op("view.update", {view: V(), trs: [$("a"), $("b")]})], mode: "okOrError"})), st("doc2", op("view.doc", {view: V()})),
       st("r3", op("try", {steps: [op("view.update", {view: V(), trs: [$("a"), op("state.update", {of: op("tr.state", {of: $("b")}), specs: [{}]})]})], mode: "okOrError"})),
       st("doc3", op("view.doc", {view: V()})), st("ms", ms_()), st("log2", copy("log"))],
      {stale: $("r"), doc: $("doc"), chainBroken: $("r2"), doc2: $("doc2"), secondFromOther: $("r3"), doc3: $("doc3"), measureState: $("ms"), log: $("log2")}, {variant})
  }
  // a plugin that dispatches, sets the state or reads layout in its update: caught as a plugin crash
  for (const [action, variant] of [["dispatch", "ascii"], ["setState", "ascii"], ["coords", "ascii"], ["coords", "astral"], ["coordsForChar", "ascii"], ["elementAtHeight", "ascii"],
      ["lineBlockAtHeight", "ascii"], ["posAtCoords", "ascii"], ["posAndSideAtCoords", "ascii"], ["textDirectionAt", "ascii"]] as const) {
    const bs = action == "dispatch" ? ["view.EditorView.update.B1", "view.EditorView.B1"] : action == "setState" ? ["view.EditorView.setState.B1", "view.EditorView.B1"]
      : ["view.EditorView.readMeasured.B1", "view.EditorView.B1"]
    F(action == "setState" ? "view.cm6.015" : action == "dispatch" ? "view.cm6.014" : "view.cm6.017", [...bs, "view.EditorView.plugin.B2"], "updateReentrant." + action,
      [newLog(), st("p", plugin("p")), ...mount(variant == "astral" ? "a\u{1F600}\n\u05d0\u05d1" : "abc\n\u05d0\u05d1", [sink(), $("p"), ...(action == "textDirectionAt" ? [op("ext.perLineTextDirection")] : [])]),
       op("plugin.arm", {plugin: $("p"), action}), dispatch([{selection: {anchor: 1}}]),
       st("live", op("view.plugin", {view: V(), plugin: $("p")})), st("doc", op("view.doc", {view: V()})), st("ms", ms_()), st("log2", copy("log"))],
      {log: $("log2"), plugin: $("live"), doc: $("doc"), measureState: $("ms")}, {variant})
  }
  // the same calls from a measure read (Measuring) and a measure write (Updating): caught by the read's and write's catch
  for (const [read, write] of [["dispatch", undefined], ["log", "dispatch"], ["coords", "coords"]] as const) {
    F("view.cm6.017", [read == "dispatch" || write == "dispatch" ? "view.EditorView.update.B1" : "view.EditorView.readMeasured.B1", "view.EditorView.B1",
      "view.EditorView.measure.B11", "view.EditorView.measure.B14"], "measureReentrant." + read + "." + write,
      [newLog(), ...mount("abc", [sink(), listener("L", ["tr"])]),
       st("req", op("measure.make", {log: $("log"), name: "m", read, ...(write ? {write} : {})})), op("view.requestMeasure", {view: V(), request: $("req")}),
       tick(), st("doc", op("view.doc", {view: V()})), st("ms", ms_()), st("log2", copy("log"))],
      {log: $("log2"), doc: $("doc"), measureState: $("ms")})
  }
  // update([]) is empty: nothing runs (dispatch.B2, update.B10)
  F("view.cm6.014", ["view.EditorView.update.B10", "view.EditorView.dispatch.B2", "view.EditorView.update.B17"], "updateEmpty",
    [newLog(), st("p", plugin("p")), ...mount("x", [$("p"), listener("L", ["tr", "flags"])]), mark("log", "-- update([])"),
     op("view.update", {view: V(), trs: []}), st("ms", ms_()), mark("log", "-- empty transaction"), dispatch([{}]), st("ms2", ms_()),
     mark("log", "-- selection only"), dispatch([{selection: {anchor: 1}}]), st("ms3", ms_()),
     mark("log", "-- frame"), tick(), st("log2", copy("log"))],
    {log: $("log2"), afterEmpty: $("ms"), afterEmptyTransaction: $("ms2"), afterSelection: $("ms3")})
  // a step of update that throws: Idle restored, the new state kept, the exception propagated (update.B16)
  F("view.cm6.014", ["view.EditorView.update.B16", "view.EditorView.B1", "view.EditorView^decorations.B1"], "updateThrows",
    [newLog(), ...mount("abc", [sink(), listener("L", ["tr", "doc"]), op("ext.decoSet", {facet: "decorations", marks: [[0, 1, "m"]], dynamic: {log: $("log"), name: "deco", throwWhen: "!"}})]),
     mark("log", "-- insert !"), st("r", op("try", {steps: [dispatch([{changes: {from: 0, insert: "!"}}])], mode: "okOrError"})),
     st("ms", ms_()), st("doc", op("view.doc", {view: V()})), st("line", op("view.lineMarkup", {view: V(), index: 0})),
     mark("log", "-- delete !"), st("r2", op("try", {steps: [dispatch([{changes: {from: 0, to: 1}}])], mode: "okOrError"})),
     st("ms2", ms_()), st("doc2", op("view.doc", {view: V()})), st("line2", op("view.lineMarkup", {view: V(), index: 0})),
     mark("log", "-- frame"), st("f", cap(tick())), st("log2", copy("log"))],
    {insert: $("r"), measureState: $("ms"), doc: $("doc"), line: $("line"), remove: $("r2"), measureState2: $("ms2"), doc2: $("doc2"), line2: $("line2"),
     frame: $("f"), log: $("log2")})
  // a theme change makes the next measure re-measure the content (update.B16)
  F("view.cm6.014", ["view.EditorView.update.B16"], "themeChange",
    [st("comp", op("compartment.make")), ...mount("abc", [op("compartment.of", {comp: $("comp"), ext: lst([])})]), st("m0", internal("mustMeasureContent")),
     dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.tabSize", {size: 8})})})]), st("m1", internal("mustMeasureContent")), tick(),
     dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.theme", {spec: {".cm-line": {color: "red"}}})})})]),
     st("m2", internal("mustMeasureContent")), st("ms", ms_()), tick(), st("m3", internal("mustMeasureContent"))],
    {afterMount: $("m0"), afterOtherReconfigure: $("m1"), afterTheme: $("m2"), measureState: $("ms"), afterFrame: $("m3")})
  // ===== D. destroy and what runs after it (editorview.ts:264-267, :360-363, :422, :904-915)
  for (const [variant, doc] of [["ascii", "abc"], ["astral", "a\u{1F600}"]] as const)
  F("view.cm6.048", ["view.EditorView.B2", "view.EditorView.update.B3", "view.EditorView.setState.B2", "view.EditorView.measure.B1",
    "view.EditorView.update.B2", "view.EditorView.state.B1"], "destroyed",
    [newLog(), st("p", plugin("p", {destroy: "log"})), ...mount(doc, [$("p"), listener("L", ["tr"])]),
     st("d0", internal("destroyed")), op("view.destroy", {view: V()}), st("d1", internal("destroyed")), mark("log", "-- destroyed"),
     dispatch([{changes: {from: 0, insert: "x"}}]), st("afterDispatch", op("view.doc", {view: V()})),
     op("view.setState", {view: V(), state: op("state.create", {doc: "other"})}), st("afterSetState", op("view.doc", {view: V()})),
     st("stale", stUpd(op("state.create", {doc: "s"}), [{changes: {from: 0, insert: "t"}}])),
     st("staleThrows", op("try", {steps: [dispatch([$("stale")])], mode: "okOrError"})),
     st("measure", op("try", {steps: [op("view.measure", {view: V()})], mode: "okOrError"})),
     tick(), st("ms", ms_()), st("count", internal("pluginCount")), st("connected", op("view.connected", {view: V()})), st("log2", copy("log"))],
    {destroyedBefore: $("d0"), destroyedAfter: $("d1"), afterDispatch: $("afterDispatch"), afterSetState: $("afterSetState"), staleThrows: $("staleThrows"),
     measure: $("measure"), measureState: $("ms"), plugins: $("count"), connected: $("connected"), log: $("log2")}, {variant})
  for (const [variant, doc] of [["ascii", "abc"], ["astral", "a\u{1F600}"]] as const)
  F("view.cm6.048", ["view.EditorView.destroy.B1", "view.EditorView.destroy.B2", "view.EditorView.plugin.B2"], "destroy",
    [newLog(), st("p", plugin("p", {destroy: "logFocus"})), st("q", plugin("q", {destroy: "log"})), ...mount(doc, [$("p"), $("q")]),
     op("view.focus", {view: V()}), st("focused", op("view.hasFocus", {view: V()})),
     st("req", op("measure.make", {log: $("log"), name: "after destroy", read: "log"})), op("view.requestMeasure", {view: V(), request: $("req")}),
     st("ms0", ms_()), op("view.destroy", {view: V()}), tick(),
     st("second", op("try", {steps: [op("view.destroy", {view: V()})], mode: "okOrError"})),
     st("active", op("view.activeIsContent", {view: V()})), st("connected", op("view.connected", {view: V()})), st("ms1", ms_()),
     st("count", internal("pluginCount")), st("pAfter", op("view.plugin", {view: V(), plugin: $("p")})), st("doc", op("view.doc", {view: V()})),
     st("log2", copy("log"))],
    {focusedBefore: $("focused"), measureBefore: $("ms0"), log: $("log2"), second: $("second"), active: $("active"), connected: $("connected"),
     measureAfter: $("ms1"), plugins: $("count"), pluginAfter: $("pAfter"), doc: $("doc")}, {variant})
  // a plugin whose destroy throws is reported (setState.B3, destroy.B2)
  F("view.cm6.048", ["view.EditorView.destroy.B2", "view.EditorView.setState.B3"], "destroyThrows",
    [newLog(), st("p", plugin("p", {destroy: "throw"})), st("q", plugin("q", {destroy: "log"})), ...mount("abc", [sink(), $("p"), $("q")]),
     mark("log", "-- setState"), op("view.setState", {view: V(), state: op("state.create", {doc: "two", extensions: [sink(), $("p"), $("q")]})}),
     mark("log", "-- destroy"), st("r", op("try", {steps: [op("view.destroy", {view: V()})], mode: "okOrError"})), st("log2", copy("log"))],
    {log: $("log2"), destroy: $("r")})
  // ===== E. scroll targets set by an update (editorview.ts:306-321) and by the static methods (:920-960)
  for (const [variant, doc] of [["ascii", "ab"], ["astral", "a\u{1F600}"], ["crlf", "a\r\nb"]] as const) {
    const L = doc.replace("\r\n", "\n").length
    F("view.cm6.014", ["view.EditorView.update.B11", "view.EditorView.update.B12", "view.EditorView.update.B13", "view.EditorView.update.B14",
      "view.EditorView.update.B17", "view.EditorView.measure.B16"], "scrollTargets",
      [...mount(doc),
       dispatch([rec({changes: {from: 0, insert: "xxxxxxxx"}, effects: sIV(L + 7)})]), st("clipOld", target()), st("len", op("view.docLength", {view: V()})),
       st("ms", ms_()), tick(), st("afterMeasure", target()),
       dispatch([rec({effects: sIV(100)})]), st("clip", target()), tick(),
       dispatch([{selection: {anchor: 2}, scrollIntoView: true}]), st("flagEmpty", target()), tick(),
       dispatch([{selection: {anchor: 1, head: L + 6}, scrollIntoView: true}]), st("flagForward", target()), tick(),
       dispatch([{selection: {anchor: L + 6, head: 1}, scrollIntoView: true}]), st("flagBackward", target()), tick(),
       dispatch([rec({selection: op("selection.cursor", {pos: 3, assoc: 1}), scrollIntoView: true})]), st("flagAssoc", target()), tick(),
       dispatch([rec({selection: {anchor: 2}, scrollIntoView: true, effects: sIV(5, {y: "start"})})]), st("flagAndEffect", target()), tick(),
       st("t1", stUpd(vstate(), [rec({effects: sIV(4)})])), st("t2", stUpd(op("tr.state", {of: $("t1")}), [{changes: {from: 0, insert: "123"}}])),
       dispatch([lst([$("t1"), $("t2")])]), st("mappedInUpdate", target()),
       dispatch([{changes: {from: 0, insert: "45"}}]), st("mappedLater", target()),
       st("t3", stUpd(vstate(), [rec({effects: sIV(1)})])), st("t4", stUpd(op("tr.state", {of: $("t3")}), [{selection: {anchor: 6}, scrollIntoView: true}])),
       dispatch([lst([$("t3"), $("t4")])]), st("laterFlagWins", target()),
       tick(), st("afterFrame", target())],
      {clipOld: $("clipOld"), docLength: $("len"), measureState: $("ms"), afterMeasure: $("afterMeasure"), clip: $("clip"), flagEmpty: $("flagEmpty"),
       flagForward: $("flagForward"), flagBackward: $("flagBackward"), flagAssoc: $("flagAssoc"), flagAndEffect: $("flagAndEffect"),
       mappedInUpdate: $("mappedInUpdate"), mappedLater: $("mappedLater"), laterFlagWins: $("laterFlagWins"), afterFrame: $("afterFrame")}, {variant})
  }
  // cursorScrollMargin: combine and the start state's value (cursorScrollMargin.B1, B2, update.B12)
  const margins: [string, any[], any][] = [
    ["none", [], undefined],
    ["number", [op("ext.cursorScrollMargin", {value: 12})], undefined],
    ["object", [op("ext.cursorScrollMargin", {value: {x: 3, y: 7}})], undefined],
    ["objectPartial", [op("ext.cursorScrollMargin", {value: {y: 7}})], undefined],
    ["twoInputs", [op("ext.cursorScrollMargin", {value: 20}), op("ext.cursorScrollMargin", {value: {x: 1, y: 2}})], undefined],
    ["twoInputsHighest", [op("ext.prec", {level: "highest", ext: op("ext.cursorScrollMargin", {value: 20})}), op("ext.cursorScrollMargin", {value: 30})], undefined],
    ["twoInputsLowest", [op("ext.prec", {level: "lowest", ext: op("ext.cursorScrollMargin", {value: 20})}), op("ext.cursorScrollMargin", {value: 30})], undefined],
    ["fractional", [op("ext.cursorScrollMargin", {value: 2.5})], undefined],
    ["negative", [op("ext.cursorScrollMargin", {value: -4})], undefined],
    ["reconfiguredInSameTr", [op("compartment.of", {comp: $("comp"), ext: op("ext.cursorScrollMargin", {value: 9})})],
      op("effect.reconfigure", {comp: $("comp"), ext: op("ext.cursorScrollMargin", {value: 40})})],
  ]
  for (const [name, exts, effect] of margins) for (const variant of name == "number" || name == "reconfiguredInSameTr" ? ["ascii", "astral"] : ["ascii"])
    F("view.cm6.072", ["view.EditorView^cursorScrollMargin.B1", "view.EditorView^cursorScrollMargin.B2", "view.EditorView.update.B12"], "cursorScrollMargin." + name,
      [st("comp", op("compartment.make")), ...mount(variant == "astral" ? "a\u{1F600}cdef" : "abcdef", exts),
       dispatch([effect ? rec({selection: {anchor: 3}, scrollIntoView: true, effects: effect}) : {selection: {anchor: 3}, scrollIntoView: true}]),
       st("t", target()), st("facet", op("state.facet", {of: vstate(), facet: "cursorScrollMargin"}))],
      {target: $("t"), facet: $("facet")}, {variant})
  // the static scrollIntoView: options and the target as given (scrollIntoView.B1, B2)
  const staticCases: [string, any][] = [
    ["number", sIV(7)], ["range", op("effect.scrollIntoView", {range: [9, 3]})],
    ["options", sIV(1, {y: "center", x: "end", yMargin: 0, xMargin: 20})],
    ["undefinedOptions", sIV(1, {y: {js_undefined: true}, yMargin: {js_undefined: true}})], ["nullMargin", sIV(1, {yMargin: null, xMargin: null})],
    ["emptyOptions", sIV(1, {})], ["negative", sIV(-3)], ["fraction", sIV(2.5)],
    ["cursorByPage", sIV(40, {y: "start", yMargin: 37.640625})], ["gotoLine", sIV(12, {y: "center"})],
    ["mergeBackward", op("effect.scrollIntoView", {range: [20, 10]})],
  ]
  for (const [name, e] of staticCases)
    E("view.cm6.049", ["view.EditorView^scrollIntoView.B1", "view.EditorView^scrollIntoView.B2"], "staticScrollIntoView." + name, op("effect.target", {of: e}))
  for (const [name, e, changes, length, variant] of [
    ["mapped", op("effect.scrollIntoView", {range: [2, 4]}), [{from: 0, insert: "xx"}], 6, "ascii"],
    ["mappedDeleted", sIV(3), [{from: 1, to: 5}], 6, "ascii"],
    ["mappedAstral", op("effect.scrollIntoView", {range: [2, 4]}), [{from: 0, insert: "\u{1F600}\u{1F600}"}], 6, "astral"],
    ["mappedEmpty", sIV(3), [], 6, "ascii"],
  ] as const)
    E("view.cm6.049", ["view.EditorView^scrollIntoView.B1"], "staticScrollIntoView." + name,
      op("effect.target", {of: op("effect.map", {of: e, changes, length})}), {variant})
  // a target applied by the measure: the scroll it gives (scrollIntoView.B1, B2 with the consumer values)
  for (const [name, e] of [["nearest", sIV(300)], ["start", sIV(300, {y: "start"})], ["center", sIV(300, {y: "center"})], ["end", sIV(300, {y: "end"})],
      ["cursorByPage", sIV(300, {y: "start", yMargin: 37.640625})], ["marginZero", sIV(300, {y: "start", yMargin: 0})], ["marginNegative", sIV(300, {y: "start", yMargin: -10})],
      ["fraction", sIV(300.5, {y: "start"})], ["range", op("effect.scrollIntoView", {range: [300 * 2, 310 * 2], options: {y: "nearest"}})],
      ["backwardRange", op("effect.scrollIntoView", {range: [310 * 2, 300 * 2]})]] as const)
    F("view.cm6.049", ["view.EditorView^scrollIntoView.B1", "view.EditorView^scrollIntoView.B2", "view.EditorView.measure.B16"], "scrollApplied." + name,
      [...mount(lines(500), [tall(200)]), dispatch([rec({effects: e})]), tick(), st("pos", op("view.scrollPos", {view: V()})), st("t", target())],
      {scroll: $("pos"), target: $("t")})
  // scrollSnapshot (scrollSnapshot.B1)
  for (const [variant, text] of [["ascii", "xxxxxxxxxx"], ["astral", "\u{1F600}xxxxxxxx"]] as const)
    F("view.cm6.050", ["view.EditorView.scrollSnapshot.B1"], "scrollSnapshot",
      [...mount(lines(2000, text), [tall(300), scroller()]), op("view.scrollTo", {view: V(), top: 1000.5}), op("view.requestMeasure", {view: V()}), tick(20),
       st("top", op("view.scrollPos", {view: V()})), st("snap", op("view.scrollSnapshot", {view: V()})), st("value", op("effect.target", {of: $("snap")})),
       st("block", op("view.lineBlockAtHeight", {view: V(), height: 1000})),
       op("view.scrollTo", {view: V(), top: 30000}), op("view.requestMeasure", {view: V()}), tick(20),
       dispatch([rec({effects: $("snap")})]), st("pending", target()), tick(20), st("restored", op("view.scrollPos", {view: V()})),
       st("mapped", op("effect.map", {of: $("snap"), changes: [{from: 0, insert: "new\n"}], length: op("view.docLength", {view: V()})})),
       dispatch([{changes: {from: 0, insert: "new\n"}}]), op("view.scrollTo", {view: V(), top: 0}), op("view.requestMeasure", {view: V()}), tick(20),
       dispatch([rec({effects: $("mapped")})]), tick(20), st("mappedValue", op("effect.target", {of: $("mapped")})), st("afterMapped", op("view.scrollPos", {view: V()}))],
      {top: $("top"), value: $("value"), block: $("block"), pending: $("pending"), restored: $("restored"), mapped: $("mappedValue"), afterMapped: $("afterMapped")}, {variant})
  F("view.cm6.050", ["view.EditorView.scrollSnapshot.B1"], "scrollSnapshotShort",
    [...mount("abc"), st("t", op("effect.target", {of: op("view.scrollSnapshot", {view: V()})}))], {target: $("t")})
  // negative targets: the throw of tile.ts:259, uncaught (the program ends there) and caught (the view stays broken)
  F("view.cm6.049", ["view.EditorView^scrollIntoView.B1", "view.EditorView.update.B13"], "negativeTargetUncaught",
    [...mount(lines(3), [tall(200)]), dispatch([rec({effects: sIV(-3)})]), tick(), st("t", target())], {target: $("t")})
  for (const [name, pos, count] of [["negativeShort", -3, 3], ["negativeTall", -3, 2000], ["fractionTall", 1500.5, 2000], ["pastEnd", 1e9, 3]] as const)
    F("view.cm6.049", ["view.EditorView^scrollIntoView.B1", "view.EditorView.update.B13", "view.EditorView.measure.B16"], "scrollTargetOdd." + name,
      [...mount(lines(count), [tall(200)]), st("d", cap(dispatch([rec({effects: sIV(pos)})]))), st("t", target()),
       st("f", cap(tick())), st("t2", target()), op("view.requestMeasure", {view: V()}), st("again", cap(tick())),
       st("query", cap(op("block", {steps: [dispatch([{selection: {anchor: 1}}]), st("c", op("view.coordsAtPos", {view: V(), pos: 1}))], result: "c"}))),
       st("pos", op("view.scrollPos", {view: V()})), st("vp", op("view.viewport", {view: V()})), st("ms", ms_())],
      {dispatch: $("d"), target: $("t"), frame: $("f"), targetAfterFrame: $("t2"), nextFrame: $("again"), query: $("query"), scroll: $("pos"),
       viewport: $("vp"), measureState: $("ms")})
  // ===== F. the phrases path, setState, updatePlugins, plugin, docViewUpdate (editorview.ts:300-301, :357-418, :616-621)
  F("view.cm6.014", ["view.EditorView.update.B9", "view.EditorView^updateListener.B1"], "phrasesChange",
    [newLog(), st("comp", op("compartment.make")), st("p", plugin("p", {destroy: "log"})),
     st("req", op("measure.make", {log: $("log"), name: "queued", read: "log", write: "log"})),
     ...mount("one", [$("p"), op("compartment.of", {comp: $("comp"), ext: []}), listener("L", ["tr", "doc"])]),
     st("vs0", internal("viewStateObject")),
     mark("log", "-- phrases added, text inserted, a request queued"), op("view.requestMeasure", {view: V(), request: $("req")}),
     dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.phrases", {phrases: {Hello: "Bonjour"}})}),
       changes: {from: 0, insert: "x"}})]),
     st("newViewState", op("not", {of: op("same", {a: internal("viewStateObject"), b: $("vs0")})})), st("ms", ms_()),
     st("ph", let_({Hello: "Hallo"})),
     mark("log", "-- other phrases"), dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.phrases", {phrases: $("ph")})})})]),
     mark("log", "-- the same phrases object, another extension beside it"),
     dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: lst([op("ext.phrases", {phrases: $("ph")}), op("ext.tabSize", {size: 8})])})})]),
     mark("log", "-- a new phrases object with equal content"),
     dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: lst([op("ext.phrases", {phrases: {Hello: "Hallo"}}), op("ext.tabSize", {size: 8})])})})]),
     mark("log", "-- frame"), tick(), st("doc", op("view.doc", {view: V()})), st("log2", copy("log"))],
    {log: $("log2"), newViewState: $("newViewState"), measureState: $("ms"), doc: $("doc")})
  // the phrases path drops the scroll target and the focus transaction of the update (update.B9)
  F("view.cm6.014", ["view.EditorView.update.B9"], "phrasesChangeScroll",
    [st("comp", op("compartment.make")), ...mount(lines(500), [tall(200), op("compartment.of", {comp: $("comp"), ext: []})]),
     dispatch([rec({effects: lst([op("effect.reconfigure", {comp: $("comp"), ext: op("ext.phrases", {phrases: {A: "B"}})}), sIV(300, {y: "start"})])})]),
     st("t", target()), tick(), st("pos", op("view.scrollPos", {view: V()}))],
    {target: $("t"), scroll: $("pos")})
  for (const focus of [false, true])
    F("view.cm6.015", ["view.EditorView.setState.B3", "view.EditorView.setState.B4", "view.EditorView.requestMeasure.B6"], "setState",
      [newLog(), st("p", plugin("p", {destroy: "log"})),
       ...mount("one", [$("p"), listener("L", ["tr", "doc"])]),
       ...(focus ? [op("view.focus", {view: V()})] : []),
       st("req", op("measure.make", {log: $("log"), name: "queued", read: "log", write: "log"})), op("view.requestMeasure", {view: V(), request: $("req")}),
       st("before", ms_()), st("vs0", internal("viewStateObject")),
       mark("log", "-- setState"),
       op("view.setState", {view: V(), state: op("state.create", {doc: "two", extensions: [$("p"), listener("L2", ["tr", "doc"])]})}),
       st("after", ms_()), st("newViewState", op("not", {of: op("same", {a: internal("viewStateObject"), b: $("vs0")})})),
       st("cache", internal("bidiCache")), st("focused", op("view.hasFocus", {view: V()})),
       mark("log", "-- frame"), tick(), st("doc", op("view.doc", {view: V()})), st("log2", copy("log"))],
      {log: $("log2"), before: $("before"), after: $("after"), newViewState: $("newViewState"), bidiCache: $("cache"), focused: $("focused"), doc: $("doc")},
      {note: focus ? "the editor has focus before setState" : "no focus"})
  F("view.cm6.014", ["view.EditorView.updatePlugins.B1", "view.EditorView.updatePlugins.B2", "view.EditorView.updatePlugins.B3", "view.EditorView.plugin.B3",
    "view.EditorView.update.B14"], "updatePlugins",
    [newLog(), st("a", plugin("a", {destroy: "log"})), st("b", plugin("b", {destroy: "log"})), st("c", plugin("c", {destroy: "log"})),
     st("comp", op("compartment.make")), ...mount("x", [$("a"), op("compartment.of", {comp: $("comp"), ext: lst([$("b")])})]),
     st("o0", op("view.plugins", {view: V(), plugins: [$("a"), $("b"), $("c")]})),
     mark("log", "-- add c, drop b"), dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: lst([$("c")])})})]),
     st("o1", op("view.plugins", {view: V(), plugins: [$("a"), $("b"), $("c")]})), st("bMap", op("view.pluginMapHolds", {view: V(), plugin: $("b")})),
     mark("log", "-- no reconfigure"), dispatch([{selection: {anchor: 1}}]),
     mark("log", "-- same extensions recomputed"), dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: lst([$("c")])})})]),
     mark("log", "-- setState with a and c"), op("view.setState", {view: V(), state: op("state.create", {doc: "x", extensions: [$("a"), op("compartment.of", {comp: $("comp"), ext: lst([$("c")])})]})}),
     mark("log", "-- reorder: Prec.highest(c) puts c before a"),
     dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.prec", {level: "highest", ext: $("c")})})})]),
     st("o2", op("view.plugins", {view: V(), plugins: [$("a"), $("b"), $("c")]})), st("log2", copy("log"))],
    {log: $("log2"), order0: $("o0"), order1: $("o1"), bInMap: $("bMap"), order2: $("o2")})
  // a crashed plugin: deactivated, kept in place, plugin() null and cached null (plugin.B1-B3)
  F("view.cm6.018", ["view.EditorView.plugin.B1", "view.EditorView.plugin.B2", "view.EditorView.plugin.B3", "view.EditorView.updatePlugins.B1"], "crashedPlugin",
    [newLog(), st("p", plugin("p", {destroy: "log"})), st("q", plugin("q", {create: "throw"})), st("r", plugin("r")), st("s", plugin("s")),
     st("comp", op("compartment.make")),
     ...mount("x", [sink(), $("p"), $("q"), $("r"), op("compartment.of", {comp: $("comp"), ext: []})]),
     st("first", op("view.plugins", {view: V(), plugins: [$("p"), $("q"), $("r"), $("s")]})),
     st("pMap0", op("view.pluginMapHolds", {view: V(), plugin: $("p")})), st("pv0", op("view.plugin", {view: V(), plugin: $("p")})),
     st("pMap1", op("view.pluginMapHolds", {view: V(), plugin: $("p")})),
     op("plugin.arm", {plugin: $("p"), action: "throw"}), mark("log", "-- p's update throws"), dispatch([{selection: {anchor: 1}}]),
     st("second", op("view.plugins", {view: V(), plugins: [$("p"), $("q"), $("r"), $("s")]})),
     st("pv1", op("view.plugin", {view: V(), plugin: $("p")})), st("pMap2", op("view.pluginMapHolds", {view: V(), plugin: $("p")})),
     st("rv", op("view.plugin", {view: V(), plugin: $("r")})),
     st("nr", op("view.plugin", {view: V(), plugin: $("s")})), st("nrMap", op("view.pluginMapHolds", {view: V(), plugin: $("s")})),
     mark("log", "-- s added by reconfiguration: the crashed instances keep their places"),
     dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: lst([$("s")])})})]),
     st("third", op("view.plugins", {view: V(), plugins: [$("p"), $("q"), $("r"), $("s")]})), st("sv", op("view.plugin", {view: V(), plugin: $("s")})),
     st("sMap", op("view.pluginMapHolds", {view: V(), plugin: $("s")})), st("log2", copy("log"))],
    {log: $("log2"), first: $("first"), pMapBefore: $("pMap0"), p: $("pv0"), pMapAfterQuery: $("pMap1"), second: $("second"), pAfterCrash: $("pv1"),
     pMapAfterCrash: $("pMap2"), r: $("rv"), notRegistered: $("nr"), notRegisteredMap: $("nrMap"), third: $("third"), s: $("sv"), sMap: $("sMap")})
  // plugin(): forces the pending update of the plugin asked for (plugin.B2, updatePlugins.B3)
  F("view.cm6.018", ["view.EditorView.plugin.B2", "view.EditorView.updatePlugins.B3"], "pluginForcesUpdate",
    [newLog(), st("b", plugin("b")), st("a", plugin("a", {ask: $("b")})), ...mount("x", [$("a"), $("b")]),
     mark("log", "-- dispatch"), dispatch([{selection: {anchor: 1}}]), st("bv", op("view.plugin", {view: V(), plugin: $("b")})),
     st("same", op("same", {a: op("view.pluginValue", {view: V(), plugin: $("b")}), b: op("view.pluginValue", {view: V(), plugin: $("b")})})),
     st("log2", copy("log"))],
    {log: $("log2"), b: $("bv"), sameValue: $("same")})
  // a plugin asked for whose forced update crashes: null (plugin.B2)
  F("view.cm6.018", ["view.EditorView.plugin.B2"], "pluginForcedUpdateCrashes",
    [newLog(), st("b", plugin("b")), st("a", plugin("a", {ask: $("b")})), ...mount("x", [sink(), $("a"), $("b")]),
     op("plugin.arm", {plugin: $("b"), action: "throw"}), dispatch([{selection: {anchor: 1}}]),
     st("bv", op("view.plugin", {view: V(), plugin: $("b")})), st("log2", copy("log"))],
    {log: $("log2"), b: $("bv")})
  F("view.cm6.014", ["view.EditorView.docViewUpdate.B1", "view.EditorView.update.B18", "view.EditorView.measure.B13"], "docViewUpdate",
    [newLog(), st("bad", plugin("bad", {docViewUpdate: "throw", update: "silent"})), st("p", plugin("p", {docViewUpdate: "log", update: "silent"})),
     ...mount("x", [sink(), $("bad"), $("p")]),
     mark("log", "-- mounted"), dispatch([{selection: {anchor: 1}}]),
     mark("log", "-- selection only"), dispatch([{changes: {from: 0, insert: "y"}}]),
     mark("log", "-- doc change"), tick(), mark("log", "-- frame"),
     dispatch([{changes: {from: 0, insert: "a\nb\nc\nd"}}]), mark("log", "-- lines added"), tick(), mark("log", "-- frame"),
     st("live", op("view.plugin", {view: V(), plugin: $("bad")})), st("log2", copy("log"))],
    {log: $("log2"), badLive: $("live")})
  // ===== G. update listeners and exception sinks (editorview.ts:338-341, :523-524, :1050-1054; extension.ts:91-96)
  for (const [variant, doc] of [["ascii", "abc"], ["astral", "\u{1F600}bc"]] as const)
    F("view.cm6.014", ["view.EditorView.update.B19", "view.EditorView^updateListener.B1"], "listenerDispatches",
      [newLog(), ...mount(doc, [sink(), listener("L1", ["doc", "isViewState", "head"], {dispatchOnce: {changes: {from: 2, insert: "z"}, selection: {anchor: 3}}}),
         listener("L2", ["doc", "isViewState", "head"])]),
       mark("log", "-- dispatch"), dispatch([{changes: {from: 0, insert: "y"}}]), st("doc", op("view.doc", {view: V()})), st("log2", copy("log"))],
      {log: $("log2"), doc: $("doc")}, {variant})
  // a listener called from the first measure dispatches (the (a) run's order)
  F("view.cm6.014", ["view.EditorView.update.B19", "view.EditorView.measure.B21"], "listenerDispatchesInMeasure",
    [newLog(), st("v", op("view.create", {config: {doc: "abc", parent: true, extensions: [op("ext.updateListener", {log: $("log"), name: "L1", show: ["doc", "tr"],
       dispatchOnce: {changes: {from: 0, insert: "z"}}}), listener("L2", ["doc", "tr"])]}})),
     mark("log", "-- frame, then a dispatch"), tick(), dispatch([{changes: {from: 3, insert: "w"}}]), st("doc", op("view.doc", {view: V()})), st("log2", copy("log"))],
    {log: $("log2"), doc: $("doc")})
  // a listener that throws in update: reported with the context, the next one runs (update.B19, exceptionSink.B1)
  for (const reporter of ["sink", "onerror", "onerrorFalse", "console"] as const) {
    const exts = reporter == "sink" ? [sink()] : []
    const pre = reporter == "onerror" ? [op("page.capture", {log: $("log"), what: "onerror"})]
      : reporter == "onerrorFalse" ? [op("page.capture", {log: $("log"), what: "onerror", returns: false}), op("page.capture", {log: $("log"), what: "console.error"})]
      : reporter == "console" ? [op("page.capture", {log: $("log"), what: "console.error"})] : []
    F("view.cm6.061", ["view.EditorView.update.B19", "view.EditorView^exceptionSink.B1", "view.EditorView^updateListener.B1"], "listenerThrows." + reporter,
      [newLog(), ...pre, ...mount("abc", [...exts, listener("L1", ["tr"], {throws: "withTransactions"}), listener("L2", ["tr"])]),
       mark("log", "-- dispatch"), dispatch([{selection: {anchor: 1}}]), st("ms", ms_()), st("log2", copy("log"))],
      {log: $("log2"), measureState: $("ms")})
  }
  // two sinks: only the first gets the exception
  F("view.cm6.061", ["view.EditorView^exceptionSink.B1"], "twoSinks",
    [newLog(), st("other", lst([])), ...mount("abc", [sink(), op("ext.exceptionSink", {log: $("other")}), listener("L1", ["tr"], {throws: "withTransactions"})]),
     dispatch([{selection: {anchor: 1}}]), st("log2", copy("log")), st("other2", copy("other"))],
    {log: $("log2"), secondSink: $("other2")})
  // listeners called by the measure: no catch (measure.B21, measure.B20)
  F("view.cm6.017", ["view.EditorView.measure.B21", "view.EditorView.measure.B20", "view.EditorView^updateListener.B1"], "listenerThrowsInMeasure",
    [newLog(), st("v", op("view.create", {config: {doc: "abc", parent: true, extensions: [sink(),
       listener("L1", ["tr"], {throws: "withoutTransactions"}), listener("L2", ["tr"])]}})),
     st("frame", cap(tick())), st("ms", ms_()),
     dispatch([{changes: {from: 0, insert: "q\nr\ns"}}]),
     st("query", cap(op("view.coordsAtPos", {view: V(), pos: 0}))), st("ms2", ms_()),
     mark("log", "-- an empty transaction, then a frame"), dispatch([{}]), st("frame2", cap(tick())), st("log2", copy("log"))],
    {log: $("log2"), frame: $("frame"), measureState: $("ms"), query: $("query"), measureStateAfterQuery: $("ms2"), frame2: $("frame2")})
  // when listeners run and with what flags (measure.B12, update.B19, dispatch.B2, dispatch.B3)
  F("view.cm6.062", ["view.EditorView^updateListener.B1", "view.EditorView.measure.B12", "view.EditorView.dispatch.B2", "view.EditorView.dispatch.B3",
    "view.EditorView.measure.B13"], "listenerTiming",
    [newLog(), st("p", plugin("p")), ...mount("x", [$("p"), listener("L", ["tr", "flags", "focusChanged", "viewportChanged", "heightChanged", "geometryChanged"])]),
     mark("log", "-- update([])"), op("view.update", {view: V(), trs: []}),
     mark("log", "-- dispatch([])"), dispatch([lst([])]),
     mark("log", "-- empty transaction"), dispatch([{}]),
     mark("log", "-- frame"), tick(),
     mark("log", "-- text that changes the height"), dispatch([{changes: {from: 0, insert: "a\nb\nc"}}]),
     mark("log", "-- frame"), tick(), st("log2", copy("log"))],
    {log: $("log2")})
  // ===== H. focus: the flag, the separate transaction, hasFocus and focus (editorview.ts:269-280, :343-344, :873-888)
  F("view.cm6.014", ["view.EditorView.update.B5", "view.EditorView.hasFocus.B1"], "focusFlag",
    [newLog(), ...mount("abc", [listener("L", ["tr", "focusChanged"])]),
     op("view.domFocus", {view: V(), element: "content"}), st("hasFocus", op("view.hasFocus", {view: V()})),
     mark("log", "-- dispatch"), dispatch([{selection: {anchor: 1}}]),
     mark("log", "-- microtasks"), idle(), mark("log", "-- frame"), tick(),
     mark("log", "-- blur, dispatch"), op("view.blur", {view: V()}), dispatch([{selection: {anchor: 2}}]),
     st("log2", copy("log"))],
    {hasFocus: $("hasFocus"), log: $("log2")})
  F("view.cm6.014", ["view.EditorView.update.B4", "view.EditorView.update.B5", "view.EditorView.update.B6"], "focusTransaction",
    [newLog(), st("eff", op("effect.define")),
     ...mount("abc", [op("ext.focusChangeEffect", {effect: $("eff")}), listener("L", ["tr", "focusChanged", "effects"], {effect: $("eff")})]),
     op("view.domFocus", {view: V(), element: "content"}),
     mark("log", "-- dispatch"), dispatch([{selection: {anchor: 1}}]),
     mark("log", "-- microtasks"), idle(), mark("log", "-- frame"), tick(),
     mark("log", "-- blur, dispatch"), op("view.blur", {view: V()}), dispatch([{selection: {anchor: 2}}]),
     mark("log", "-- microtasks"), idle(), st("log2", copy("log"))],
    {log: $("log2")})
  F("view.cm6.014", ["view.EditorView.update.B6", "view.EditorView.update.B5"], "focusTransactionStale",
    [newLog(), st("eff", op("effect.define")),
     ...mount("abc", [op("ext.focusChangeEffect", {effect: $("eff")}), listener("L", ["tr", "focusChanged", "effects"], {effect: $("eff")})]),
     op("view.domFocus", {view: V(), element: "content"}),
     mark("log", "-- two dispatches"), dispatch([{selection: {anchor: 1}}]), dispatch([{selection: {anchor: 2}}]),
     mark("log", "-- microtasks"), idle(), mark("log", "-- frame"), tick(), mark("log", "-- another dispatch"), dispatch([{selection: {anchor: 3}}]),
     idle(), st("log2", copy("log"))],
    {log: $("log2")})
  // the focus transaction goes through the configured dispatch function (update.B6)
  F("view.cm6.014", ["view.EditorView.update.B6"], "focusTransactionDispatchConfig",
    [newLog(), st("eff", op("effect.define")), st("f", op("fn.dispatchTransactions", {log: $("log"), name: "dt", apply: true})),
     ...mount("abc", [op("ext.focusChangeEffect", {effect: $("eff")}), listener("L", ["tr", "focusChanged", "effects"], {effect: $("eff")})], "v", {dispatchTransactions: $("f")}),
     op("view.domFocus", {view: V(), element: "content"}), dispatch([{selection: {anchor: 1}}]), mark("log", "-- microtasks"), idle(), st("log2", copy("log"))],
    {log: $("log2")})
  F("view.cm6.045", ["view.EditorView.hasFocus.B1", "view.EditorView.focus.B1"], "focus",
    [...mount(lines(200), [tall(100), scroller()]), st("before", op("view.hasFocus", {view: V()})),
     op("view.scrollTo", {view: V(), top: 500}), op("view.requestMeasure", {view: V()}), tick(20),
     dispatch([{selection: {anchor: 0}}]), op("view.focus", {view: V()}),
     st("hasFocus", op("view.hasFocus", {view: V()})), st("active", op("view.activeIsContent", {view: V()})), st("pos", op("view.scrollPos", {view: V()})),
     op("view.blur", {view: V()}), st("afterBlur", op("view.hasFocus", {view: V()})),
     op("view.domFocus", {view: V(), element: "scroller"}), st("scrollerFocused", op("view.hasFocus", {view: V()})),
     st("w", op("view.create", {config: {doc: "abc"}})), op("view.focus", {view: V("w")}), st("detached", op("view.hasFocus", {view: V("w")}))],
    {before: $("before"), afterFocus: {hasFocus: $("hasFocus"), active: $("active"), scroll: $("pos")}, afterBlur: $("afterBlur"),
     scrollerFocused: $("scrollerFocused"), detachedFocus: $("detached")})
  // ===== I. the measure cycle and its requests (editorview.ts:421-525, :585-610)
  {
    const req = (name: string, key?: any, more: any = {}) => op("measure.make", {log: $("log"), name, read: "log", write: "log", ...(key === undefined ? {} : {key}), ...more})
    const rm = (r: any) => op("view.requestMeasure", {view: V(), request: r})
    F("view.cm6.017", ["view.EditorView.requestMeasure.B1", "view.EditorView.requestMeasure.B2", "view.EditorView.requestMeasure.B3", "view.EditorView.requestMeasure.B4",
      "view.EditorView.requestMeasure.B5", "view.EditorView.requestMeasure.B6", "view.EditorView.measure.B14", "view.EditorView.measure.B10"], "requestMeasure",
      [newLog(), ...mount("abc", [sink()]), st("ms0", ms_()), st("r1", req("r1")), rm($("r1")), st("ms1", ms_()), rm($("r1")),
       op("view.requestMeasure", {view: V()}), st("ms2", ms_()),
       rm(req("k-first", "k")), rm(req("plain")), rm(req("k-second", "k")), rm(req("objkey-1", {})), rm(req("objkey-2", {})),
       rm(req("nullkey-1", null)), rm(req("nullkey-2", null)), rm(req("zero-1", 0)), rm(req("zero-2", 0)),
       rm(req("nan-1", {js_number: "NaN"})), rm(req("nan-2", {js_number: "NaN"})), rm(req("undef-1", {js_undefined: true})), rm(req("undef-2", {js_undefined: true})),
       rm(op("measure.make", {log: $("log"), name: "nowrite", read: "log"})),
       st("sharedKey", let_({})), rm(req("shared-1", $("sharedKey"))), rm(req("shared-2", $("sharedKey"))),
       st("ms3", ms_()), tick(20), st("ms4", ms_()), st("log2", copy("log"))],
      {measureState: [$("ms0"), $("ms1"), $("ms2"), $("ms3"), $("ms4")], log: $("log2")})
    F("view.cm6.017", ["view.EditorView.measure.B11", "view.EditorView.measure.B14", "view.BadMeasure.B1", "view.EditorView^exceptionSink.B1"], "measureThrows",
      [newLog(), ...mount("abc", [sink()]),
       rm(op("measure.make", {log: $("log"), name: "failing read", read: "throw", write: "log"})),
       rm(op("measure.make", {log: $("log"), name: "failing write", read: "log", write: "throw"})),
       rm(op("measure.make", {log: $("log"), name: "third", read: "undefined", write: "log"})),
       tick(20), st("ms", ms_()), st("log2", copy("log"))],
      {log: $("log2"), measureState: $("ms")})
    for (const reporter of ["console", "onerror"] as const)
      F("view.cm6.017", ["view.EditorView.measure.B11", "view.EditorView^exceptionSink.B1"], "measureThrowsNoSink." + reporter,
        [newLog(), op("page.capture", {log: $("log"), what: reporter == "console" ? "console.error" : "onerror"}), ...mount("abc"),
         rm(op("measure.make", {log: $("log"), name: "failing read", read: "throw", write: "log"})),
         rm(op("measure.make", {log: $("log"), name: "failing write", read: "log", write: "throw"})), tick(20), st("log2", copy("log"))],
        {log: $("log2")})
    F("view.cm6.017", ["view.EditorView.measure.B4", "view.EditorView.measure.B8", "view.EditorView.requestMeasure.B1"], "requestsDuringMeasure",
      [newLog(), ...mount("abc"),
       st("c", op("measure.make", {log: $("log"), name: "C (from A's read)", read: "log"})), st("bq", op("measure.make", {log: $("log"), name: "B (from A's write)", read: "log"})),
       st("a", op("measure.make", {log: $("log"), name: "A", read: "log", write: "log", readRequest: $("c"), writeRequest: $("bq")})),
       rm($("a")), tick(20), st("ms", ms_()), st("log2", copy("log"))],
      {log: $("log2"), measureState: $("ms")})
    F("view.cm6.017", ["view.EditorView.measure.B9", "view.EditorView.measure.B8", "view.EditorView.requestMeasure.B6"], "measureLoop",
      [newLog(), op("page.capture", {log: $("log"), what: "console.warn"}), ...mount("abc"),
       st("loop", op("measure.make", {log: $("log"), name: "loop", read: "log", write: "requeue"})), rm($("loop")),
       tick(20), st("first", copy("log")), st("ms1", ms_()), tick(200), st("later", copy("log")), st("ms2", ms_()),
       op("view.requestMeasure", {view: V()}), tick(20), st("third", copy("log")), st("ms3", ms_())],
      {first: $("first"), afterFirst: $("ms1"), later: $("later"), afterLater: $("ms2"), afterAnotherRequest: $("third"), afterThird: $("ms3")})
    F("view.cm6.017", ["view.EditorView.readMeasured.B2", "view.EditorView.measure.B2", "view.EditorView.readMeasured.B1"], "readMeasured",
      [newLog(), ...mount(lines(20), [sink()]),
       rm(op("measure.make", {log: $("log"), name: "r", read: "coords", write: "log"})), st("ms0", ms_()),
       st("c", op("view.coordsAtPos", {view: V(), pos: 0})), st("ms1", ms_()), mark("log", "-- frame"), tick(20), st("log2", copy("log"))],
      {log: $("log2"), before: $("ms0"), coords: $("c"), afterQuery: $("ms1")})
    // readMeasured in Idle with no frame pending does nothing (readMeasured.B2)
    F("view.cm6.017", ["view.EditorView.readMeasured.B2"], "readMeasuredIdle",
      [newLog(), ...mount("abc", [listener("L", ["tr", "flags"])]), st("ms0", ms_()), st("c", op("view.coordsAtPos", {view: V(), pos: 1})),
       st("ms1", ms_()), st("log2", copy("log"))],
      {log: $("log2"), before: $("ms0"), coords: $("c"), after: $("ms1")})
    // flush: a measure from the frame applies a pending DOM change first, readMeasured does not (measure.B5, update.B7)
    F("view.cm6.017", ["view.EditorView.measure.B5"], "measureFlush",
      [newLog(), ...mount("abc\ndef", [listener("L", ["tr", "doc"])]), op("view.mutateText", {view: V(), index: 0, text: "abXc"}),
       op("view.requestMeasure", {view: V()}), st("c", op("view.coordsAtPos", {view: V(), pos: 0})), st("docAfterQuery", op("view.doc", {view: V()})),
       op("view.requestMeasure", {view: V()}), tick(20), st("docAfterFrame", op("view.doc", {view: V()})), st("log2", copy("log"))],
      {docAfterQuery: $("docAfterQuery"), docAfterFrame: $("docAfterFrame"), log: $("log2")})
    F("view.cm6.014", ["view.EditorView.update.B7"], "updateClearsDomChange",
      [newLog(), ...mount("abc\ndef", [listener("L", ["tr", "doc"])]), op("view.mutateText", {view: V(), index: 0, text: "abXc"}),
       dispatch([{selection: {anchor: 5}}]), st("doc1", op("view.doc", {view: V()})), tick(20), idle(), st("doc2", op("view.doc", {view: V()})),
       st("markup", op("view.lineMarkup", {view: V(), index: 0})), st("log2", copy("log"))],
      {afterDispatch: $("doc1"), afterFrame: $("doc2"), line: $("markup"), log: $("log2")})
    F("view.cm6.017", ["view.EditorView.measure.B1", "view.EditorView.measure.B16", "view.EditorView.update.B11"], "detachedScrollTarget",
      [st("d", op("view.create", {config: {doc: lines(50)}})), dispatch([rec({effects: sIV(40)})], "d"), tick(20),
       st("t", target("d")), st("h", internal("editorHeight", "d")), st("ms", ms_("d")),
       op("view.attach", {view: V("d")}), op("view.requestMeasure", {view: V("d")}), tick(20), st("t2", target("d")), st("pos", op("view.scrollPos", {view: V("d")})),
       op("view.destroy", {view: V("d")}), st("m", op("try", {steps: [op("view.measure", {view: V("d")})], mode: "okOrError"}))],
      {target: $("t"), editorHeight: $("h"), measureState: $("ms"), attachedTarget: $("t2"), scroll: $("pos"), measureAfterDestroy: $("m")})
    for (const [variant, text] of [["ascii", "x"], ["astral", "\u{1F600}"]] as const)
      F("view.cm6.017", ["view.EditorView.measure.B10", "view.EditorView.measure.B12"], "viewportRound",
        [newLog(), ...mount(lines(2000, text), [tall(300), scroller(), listener("L", ["tr", "flags", "viewportChanged"])]),
         st("vp0", op("view.viewport", {view: V()})), op("view.scrollTo", {view: V(), top: 20000}),
         rm(op("measure.make", {log: $("log"), name: "r", read: "viewport"})), tick(20), st("vp1", op("view.viewport", {view: V()})), st("log2", copy("log"))],
        {viewportBefore: $("vp0"), log: $("log2"), viewportAfter: $("vp1")}, {variant})
    for (const [variant, text] of [["ascii", "x"], ["astral", "\u{1F600}"]] as const)
      F("view.cm6.017", ["view.EditorView.measure.B6", "view.EditorView.measure.B7", "view.EditorView.measure.B17", "view.EditorView.measure.B18", "view.EditorView.measure.B19"], "scrollAnchor",
        [...mount(lines(2000, text), [tall(300), scroller()]), op("view.scrollTo", {view: V(), top: 10000}), op("view.requestMeasure", {view: V()}), tick(20),
         st("top0", op("view.scrollPos", {view: V()})), st("anchor0", op("view.lineBlockAtHeight", {view: V(), height: 10000})),
         dispatch([rec({changes: rec({from: 0, insert: lines(11, text + text)})})]), st("pending", internal("scrollAnchor")), tick(20),
         st("top1", op("view.scrollPos", {view: V()})), st("anchor1", op("view.lineBlockAtHeight", {view: V(), height: op("item", {of: op("view.scrollPos", {view: V()}), index: "top"})})),
         op("view.scrollTo", {view: V(), top: 1e7}), op("view.requestMeasure", {view: V()}), tick(20), st("bottom0", op("view.scrollPos", {view: V()})),
         dispatch([rec({changes: rec({from: 0, insert: lines(11, "zz")})})]), st("pendingBottom", internal("scrollAnchor")), tick(20),
         st("bottom1", op("view.scrollPos", {view: V()})),
         op("view.scrollTo", {view: V(), top: 5000}), dispatch([rec({changes: rec({from: 0, insert: lines(11, "zz")})})]), tick(20),
         st("userScrolled", op("view.scrollPos", {view: V()}))],
        {top0: $("top0"), anchor0: $("anchor0"), pending: $("pending"), top1: $("top1"), anchor1: $("anchor1"), bottom0: $("bottom0"),
         pendingBottom: $("pendingBottom"), bottom1: $("bottom1"), userScrolled: $("userScrolled")}, {variant}, 20000)
    for (const focus of [false, true])
      F("view.cm6.017", ["view.EditorView.measure.B18", "view.EditorView.measure.B6"], "scrollAnchorOuter",
        [op("page.editorStyle", {overflow: "auto"}), ...mount(lines(2000)), ...(focus ? [op("view.domFocus", {view: V(), element: "content"})] : []),
         st("o0", op("page.editorScroll", {top: 10000})), op("view.requestMeasure", {view: V()}), tick(20), st("top0", op("page.editorScroll")),
         dispatch([rec({changes: rec({from: 0, insert: lines(11, "yy")})})]), tick(20), st("top1", op("page.editorScroll")),
         st("outer", internal("scrollParentIsEditor")), st("hasFocus", op("view.hasFocus", {view: V()}))],
        {top0: $("top0"), top1: $("top1"), scrollParentIsEditorDiv: $("outer"), hasFocus: $("hasFocus")}, {note: focus ? "focused" : "not focused"}, 20000)
    // no scroll parent: the window scrolls by the drift (measure.B19)
    F("view.cm6.017", ["view.EditorView.measure.B19", "view.EditorView.measure.B18"], "scrollAnchorWindow",
      [...mount(lines(2000)), op("view.domFocus", {view: V(), element: "content"}), st("w0", op("page.windowScroll", {top: 10000})),
       op("view.requestMeasure", {view: V()}), tick(20), st("w1", op("page.windowScroll")),
       dispatch([rec({changes: rec({from: 0, insert: lines(11, "yy")})})]), tick(20), st("w2", op("page.windowScroll"))],
      {set: $("w0"), before: $("w1"), after: $("w2")}, {}, 20000)
    // a round's update reaches the plugins and the selection is redrawn (measure.B13, measure.B15)
    F("view.cm6.017", ["view.EditorView.measure.B13", "view.EditorView.measure.B15", "view.EditorView.measure.B12"], "measureRoundUpdate",
      [newLog(), st("p", plugin("p", {docViewUpdate: "log"})), ...mount(lines(2000), [tall(300), scroller(), $("p"), listener("L", ["tr", "flags"])]),
       mark("log", "-- scroll, frame"), op("view.scrollTo", {view: V(), top: 20000}), op("view.requestMeasure", {view: V()}), tick(20), st("log2", copy("log"))],
      {log: $("log2")}, {}, 20000)
  }
  // ===== J. scroll handlers, covered margins and dom.ts (extension.ts:44, :345-379; docview.ts:528-552; dom.ts:96-235)
  {
    const runScroll = (exts: any[], e: any) => [newLog(), ...mount(lines(500), [tall(200), sink(), ...exts]), dispatch([rec({effects: e})]), tick(),
      st("top", op("item", {of: op("view.scrollPos", {view: V()}), index: "top"})), st("log2", copy("log"))]
    const sh = (name: string, returns: any) => op("ext.scrollHandler", {log: $("log"), name, returns})
    const handlerCases: [string, any[], any][] = [
      ["none", [], sIV(200, {y: "start"})],
      ["handled", [sh("h", true)], sIV(200, {y: "start"})],
      ["declined", [sh("h", false)], sIV(200, {y: "start"})],
      ["throws", [sh("h", "throw")], sIV(200, {y: "start"})],
      ["order", [sh("first", false), sh("second", true), sh("third", true)], sIV(200, {y: "start"})],
      ["throwsThenHandled", [sh("first", "throw"), sh("second", true)], sIV(200, {y: "start"})],
      ["range", [sh("h", true)], op("effect.scrollIntoView", {range: [210, 200], options: {x: "center", xMargin: 0, yMargin: 12.5}})],
      ["rangeAstral", [sh("h", true)], op("effect.scrollIntoView", {range: [2, 0]})],
      ["flag", [sh("h", true)], undefined],
    ]
    for (const [name, exts, e] of handlerCases) {
      const steps = e === undefined
        ? [newLog(), ...mount(lines(500), [tall(200), sink(), ...exts]), dispatch([{selection: {anchor: 400, head: 380}, scrollIntoView: true}]), tick(),
           st("top", op("item", {of: op("view.scrollPos", {view: V()}), index: "top"})), st("log2", copy("log"))]
        : name == "rangeAstral"
        ? [newLog(), ...mount(lines(500, "\u{1F600}"), [tall(200), sink(), ...exts]), dispatch([rec({effects: e})]), tick(),
           st("top", op("item", {of: op("view.scrollPos", {view: V()}), index: "top"})), st("log2", copy("log"))]
        : runScroll(exts, e)
      F("view.cm6.058", ["view.EditorView^scrollHandler.B1"], "scrollHandler." + name, steps, {scrollTop: $("top"), log: $("log2")},
        name == "rangeAstral" ? {variant: "astral"} : {})
    }
    F("view.cm6.058", ["view.EditorView^scrollHandler.B1", "view.EditorView.scrollSnapshot.B1"], "scrollHandler.snapshotBypasses",
      [newLog(), ...mount(lines(500), [tall(200), sh("h", true)]), op("view.scrollTo", {view: V(), top: 1000}), op("view.requestMeasure", {view: V()}), tick(),
       st("snap", op("view.scrollSnapshot", {view: V()})), op("view.scrollTo", {view: V(), top: 0}), op("view.requestMeasure", {view: V()}), tick(),
       dispatch([rec({effects: $("snap")})]), tick(), st("top", op("item", {of: op("view.scrollPos", {view: V()}), index: "top"})), st("log2", copy("log"))],
      {scrollTop: $("top"), log: $("log2")})
    const marginCases: [string, string[], any[], any][] = [
      ["none", ["view.EditorView^coveredMargins.B1"], [], sIV(200, {y: "start"})],
      ["coveredTop40", ["view.EditorView^coveredMargins.B1", "view.scrollRectIntoView.B1"], [op("ext.coveredMargins", {top: 40})], sIV(200, {y: "start"})],
      ["coveredTopFraction", ["view.EditorView^coveredMargins.B1", "view.scrollRectIntoView.B1"], [op("ext.coveredMargins", {top: 40.5})], sIV(200, {y: "start"})],
      ["coveredNull", ["view.EditorView^coveredMargins.B1"], [op("ext.coveredMargins", {isNull: true})], sIV(200, {y: "start"})],
      ["coveredTwo", ["view.EditorView^coveredMargins.B1", "view.scrollRectIntoView.B1"], [op("ext.coveredMargins", {top: 20}), op("ext.coveredMargins", {top: 60})], sIV(200, {y: "start"})],
      ["coveredBottomNearest", ["view.EditorView^coveredMargins.B1", "view.scrollRectIntoView.B3"], [op("ext.coveredMargins", {bottom: 50})], sIV(200)],
      ["nearestNone", ["view.EditorView^coveredMargins.B1", "view.scrollRectIntoView.B3"], [], sIV(200)],
      ["scrollMarginsTop40", ["view.EditorView^scrollMargins.B1"], [op("ext.scrollMargins", {margins: {top: 40}})], sIV(200, {y: "start"})],
      ["scrollMarginsNull", ["view.EditorView^scrollMargins.B1"], [op("ext.scrollMargins", {margins: null})], sIV(200, {y: "start"})],
      ["scrollMarginsAndCovered", ["view.EditorView^scrollMargins.B1", "view.EditorView^coveredMargins.B1"],
        [op("ext.scrollMargins", {margins: {top: 10}}), op("ext.coveredMargins", {top: 40})], sIV(200, {y: "start"})],
      ["scrollMarginsBottom", ["view.EditorView^scrollMargins.B1"], [op("ext.scrollMargins", {margins: {bottom: 50}})], sIV(200)],
    ]
    for (const [name, bs, exts, e] of marginCases)
      F("view.cm6.073", bs, "margins." + name, runScroll(exts, e), {scrollTop: $("top"), log: $("log2")})
  }
  // scrollRectIntoView on a test box (dom.ts:130-235)
  {
    const R0 = (left: number, right: number, top: number, bottom: number) => ({left, right, top, bottom})
    const sc = (name: string, bs: string[], a: any) => E("view.cm6.049", ["view.scrollRectIntoView.B1", "view.scrollRectIntoView.B7", ...bs], "scrollRect." + name, op("dom.scrollRectIntoView", a))
    const Y = ["view.scrollRectIntoView.B2", "view.scrollRectIntoView.B3"], Y4 = ["view.scrollRectIntoView.B4"], X5 = ["view.scrollRectIntoView.B5"], X6 = ["view.scrollRectIntoView.B6"]
    sc("y.nearestInside", Y, {rect: R0(0, 8, 40, 60), side: 1, x: "nearest", y: "nearest"})
    sc("y.nearestBelow", Y, {rect: R0(0, 8, 300, 320), side: 1, x: "nearest", y: "nearest"})
    sc("y.nearestAbove", Y, {rect: R0(0, 8, 300, 320), side: 1, x: "nearest", y: "nearest", start: [0, 500]})
    sc("y.nearestWithinMarginTop", Y, {rect: R0(0, 8, 503, 520), side: 1, x: "nearest", y: "nearest", start: [0, 500]})
    sc("y.nearestWithinMarginBottom", Y, {rect: R0(0, 8, 80, 97), side: 1, x: "nearest", y: "nearest"})
    sc("y.nearestTallSideForward", Y, {rect: R0(0, 8, 300, 600), side: 1, x: "nearest", y: "nearest"})
    sc("y.nearestTallSideBackward", Y, {rect: R0(0, 8, 300, 600), side: -1, x: "nearest", y: "nearest"})
    sc("y.nearestTallAboveForward", Y, {rect: R0(0, 8, 100, 400), side: 1, x: "nearest", y: "nearest", start: [0, 500]})
    sc("y.nearestTallAboveBackward", Y, {rect: R0(0, 8, 100, 400), side: -1, x: "nearest", y: "nearest", start: [0, 500]})
    sc("y.start", Y4, {rect: R0(0, 8, 300, 320), side: 1, x: "nearest", y: "start"})
    sc("y.end", Y4, {rect: R0(0, 8, 300, 320), side: 1, x: "nearest", y: "end"})
    sc("y.center", Y4, {rect: R0(0, 8, 300, 320), side: 1, x: "nearest", y: "center"})
    sc("y.centerExactHeight", Y4, {rect: R0(0, 8, 300, 400), side: 1, x: "nearest", y: "center"})
    sc("y.centerTallForward", Y4, {rect: R0(0, 8, 300, 600), side: 1, x: "nearest", y: "center"})
    sc("y.centerTallBackward", Y4, {rect: R0(0, 8, 300, 600), side: -1, x: "nearest", y: "center"})
    sc("y.marginZero", Y, {rect: R0(0, 8, 300, 320), side: 1, x: "nearest", y: "nearest", xMargin: 0, yMargin: 0})
    sc("y.marginNegative", Y, {rect: R0(0, 8, 300, 320), side: 1, x: "nearest", y: "nearest", xMargin: 0, yMargin: -10})
    sc("y.fraction", Y, {rect: R0(0, 8, 300.25, 322.640625), side: 1, x: "nearest", y: "nearest", yMargin: 2.5})
    sc("y.pastEnd", Y4, {rect: R0(0, 8, 980, 1000), side: 1, x: "nearest", y: "start"})
    sc("y.beforeStart", Y4, {rect: R0(0, 8, 2, 20), side: 1, x: "nearest", y: "start", start: [0, 300]})
    sc("y.coveredTop", [...Y4], {rect: R0(0, 8, 300, 320), side: 1, x: "nearest", y: "start", margins: [{top: 30}]})
    sc("y.coveredBottom", Y, {rect: R0(0, 8, 300, 320), side: 1, x: "nearest", y: "nearest", margins: [{bottom: 70}]})
    sc("y.coveredTwo", Y4, {rect: R0(0, 8, 300, 320), side: 1, x: "nearest", y: "start", margins: [{top: 30}, {top: 10}]})
    sc("y.coveredOutside", Y4, {rect: R0(0, 8, 300, 320), side: 1, x: "nearest", y: "start", margins: [{top: -30}]})
    sc("x.nearestRight", X5, {rect: R0(300, 308, 0, 10), side: 1, x: "nearest", y: "nearest"})
    sc("x.nearestLeft", X5, {rect: R0(300, 308, 0, 10), side: 1, x: "nearest", y: "nearest", start: [500, 0]})
    sc("x.wideForward", X5, {rect: R0(300, 600, 0, 10), side: 1, x: "nearest", y: "nearest"})
    sc("x.wideBackward", X5, {rect: R0(300, 600, 0, 10), side: -1, x: "nearest", y: "nearest"})
    sc("x.startLtr", X6, {rect: R0(300, 308, 0, 10), side: 1, x: "start", y: "nearest"})
    sc("x.startRtl", X6, {rect: R0(300, 308, 0, 10), side: 1, x: "start", y: "nearest", ltr: false})
    sc("x.endLtr", X6, {rect: R0(300, 308, 0, 10), side: 1, x: "end", y: "nearest"})
    sc("x.endRtl", X6, {rect: R0(300, 308, 0, 10), side: 1, x: "end", y: "nearest", ltr: false})
    sc("x.center", X6, {rect: R0(300, 308, 0, 10), side: 1, x: "center", y: "nearest"})
    sc("x.centerWide", X6, {rect: R0(300, 600, 0, 10), side: -1, x: "center", y: "nearest"})
    sc("x.coveredLeft", X6, {rect: R0(300, 308, 0, 10), side: 1, x: "start", y: "nearest", margins: [{left: 40}]})
    sc("x.coveredRight", X5, {rect: R0(300, 308, 0, 10), side: 1, x: "nearest", y: "nearest", margins: [{right: 60}]})
    sc("xy.both", [...Y4, ...X6], {rect: R0(300, 308, 300, 320), side: 1, x: "center", y: "center"})
    for (const position of [undefined, "fixed", "sticky"])
      E("view.cm6.049", ["view.scrollRectIntoView.B1", "view.scrollRectIntoView.B7"], "scrollRect.nested." + (position ?? "absolute"),
        op("dom.scrollRectIntoView", {side: 1, x: "nearest", y: "nearest", nested: position ?? "absolute"}))
  }
  // flattenRect (dom.ts:96-101) and the Rect values it gives
  {
    const fl = (name: string, bs: string[], rect: any, toLeft: boolean) =>
      E("view.cm6.191", [...bs, "view.Rect.B1", "view.Rect.left.B1", "view.Rect.right.B1", "view.Rect.top.B1", "view.Rect.bottom.B1"], "flattenRect." + name, op("flattenRect", {rect, toLeft}))
    fl("toLeft", ["view.flattenRect.B2"], {left: 10, right: 30, top: 1, bottom: 5}, true)
    fl("toRight", ["view.flattenRect.B2"], {left: 10, right: 30, top: 1, bottom: 5}, false)
    fl("zeroSame", ["view.flattenRect.B1"], {left: 7, right: 7, top: 2, bottom: 9}, true)
    fl("zeroSameRight", ["view.flattenRect.B1"], {left: 7, right: 7, top: 2, bottom: 9}, false)
    fl("negToLeft", ["view.flattenRect.B2"], {left: 30, right: 10, top: 0, bottom: 1}, true)
    fl("negToRight", ["view.flattenRect.B2"], {left: 30, right: 10, top: 0, bottom: 1}, false)
    fl("fraction", ["view.flattenRect.B2"], {left: 0.25, right: 8.75, top: 0, bottom: 22.390625}, false)
    fl("invertedVertical", ["view.flattenRect.B2"], {left: 1, right: 2, top: 9, bottom: 3}, true)
    fl("negativeZero", ["view.flattenRect.B1"], {left: 0, right: {js_number: "-0"}, top: 0, bottom: 1}, true)
    fl("nan", ["view.flattenRect.B2"], {left: {js_number: "NaN"}, right: {js_number: "NaN"}, top: 0, bottom: 1}, true)
  }
  // ===== K. the bidi cache: CachedOrder.update and MaxBidiLine (editorview.ts:851-871, :1247-1282)
  for (const [variant, text] of [["ascii", "abc"], ["astral", "a\u{1F600}"]] as const) {
    const spans = (from: number, to: number) => Array.from({length: to - from + 1}, (_, i) => op("view.bidiSpans", {view: V(), line: from + i}))
    F("view.cm6.014", ["view.CachedOrder.constructor.B1", "view.CachedOrder.update.B1", "view.CachedOrder.update.B2", "view.EditorView.update.B15",
      "view.EditorView.setState.B4"], "cachedOrder",
      [...mount(lines(14, text)), ...spans(1, 12), st("before", internal("bidiCache")), st("arr0", internal("bidiCacheArray")),
       dispatch([{selection: {anchor: 1}}]), st("afterEmpty", internal("bidiCache")), st("same0", op("same", {a: internal("bidiCacheArray"), b: $("arr0")})),
       st("arr1", internal("bidiCacheArray")), dispatch([{selection: {anchor: 2}}]), st("same1", op("same", {a: internal("bidiCacheArray"), b: $("arr1")})),
       op("view.bidiSpans", {view: V(), line: 13}), st("l12", op("view.lineBlockAt", {view: V(), pos: 11 * (text.length + 1)})),
       dispatch([{changes: {from: 11 * (text.length + 1) + 1, insert: "ZZ"}}]), st("afterChange", internal("bidiCache")),
       dispatch([{changes: {from: 0, insert: "\n"}}]), st("afterInsertAbove", internal("bidiCache")),
       st("arr2", internal("bidiCacheArray")), dispatch([{changes: {from: 0, insert: ""}}]), st("same2", op("same", {a: internal("bidiCacheArray"), b: $("arr2")})),
       op("view.setState", {view: V(), state: op("state.create", {doc: "q"})}), st("afterSetState", internal("bidiCache"))],
      {before: $("before"), afterEmpty: $("afterEmpty"), afterEmptySameArray: $("same0"), afterEmptyNoFreshSameArray: $("same1"), line12: $("l12"),
       afterChange: $("afterChange"), afterInsertAbove: $("afterInsertAbove"), emptyChangeNoFreshSameArray: $("same2"), afterSetState: $("afterSetState")}, {variant})
  }
  F("view.cm6.014", ["view.CachedOrder.update.B2", "view.EditorView.update.B15"], "cachedOrderDir",
    [...mount("abc\nאבג\nxyz", [op("ext.perLineTextDirection"), op("ext.lineDirection", {ranges: [[4, "rtl"]]})]),
     op("view.bidiSpans", {view: V(), line: 1}), op("view.bidiSpans", {view: V(), line: 2}), st("rtlLast", internal("bidiCache")),
     dispatch([{changes: {from: 0, insert: ""}, selection: {anchor: 0}}]), st("afterRtlLast", internal("bidiCache")),
     op("view.bidiSpans", {view: V(), line: 2}), op("view.bidiSpans", {view: V(), line: 3}), st("ltrLast", internal("bidiCache")),
     dispatch([{selection: {anchor: 1}}]), st("afterLtrLast", internal("bidiCache")),
     st("dirs", lst([op("view.textDirectionAt", {view: V(), pos: 0}), op("view.textDirectionAt", {view: V(), pos: 4})])),
     st("spans", lst([op("view.bidiSpans", {view: V(), line: 1}), op("view.bidiSpans", {view: V(), line: 2})]))],
    {dirs: $("dirs"), rtlLast: $("rtlLast"), afterRtlLast: $("afterRtlLast"), ltrLast: $("ltrLast"), afterLtrLast: $("afterLtrLast"), spans: $("spans")})
  // the empty cache: the filter compares with LTR (editorview.ts:1273)
  F("view.cm6.014", ["view.CachedOrder.update.B2"], "cachedOrderEmpty",
    [...mount("abc"), st("arr", internal("bidiCacheArray")), dispatch([{changes: {from: 0, insert: "x"}}]),
     st("same", op("same", {a: internal("bidiCacheArray"), b: $("arr")})), st("c", internal("bidiCache"))],
    {sameArray: $("same"), cache: $("c")})
  for (const [name, text, variant] of [["at4096", "א".repeat(4096), "ascii"], ["at4097", "א".repeat(4097), "ascii"],
      ["astral2048", "\u{1F600}".repeat(2048), "astral"], ["astral2049", "א" + "\u{1F600}".repeat(2048), "astral"],
      ["mixed4097", "a".repeat(4000) + "א".repeat(97), "ascii"]] as const)
    F("view.cm6.044", ["view.MaxBidiLine.view.B1"], "maxBidiLine." + name,
      [...mount(text), st("s", op("view.bidiSpans", {view: V(), line: 1})), st("c", internal("bidiCache"))],
      {spans: $("s"), cache: $("c")}, {variant})
  // ===== L. the decorations facets, the facets EditorView re-exports, __test (editorview.ts:1033-1167; index.ts:30-31)
  for (const facet of ["decorations", "outerDecorations"] as const) {
    const item = facet == "decorations" ? "view.cm6.067" : "view.cm6.069"
    const b = facet == "decorations" ? "view.EditorView^decorations.B1" : "view.EditorView^outerDecorations.B1"
    const other = facet == "decorations" ? "outerDecorations" : "decorations"
    for (const [variant, doc] of [["ascii", "abcdef\nghi"], ["astral", "a\u{1F600}cdef\nghi"]] as const) {
      F(item, [b], facet + ".nesting",
        [...mount(doc, [op("ext.decoSet", {facet, marks: [[1, 5, "first"]]}), op("ext.decoSet", {facet, marks: [[2, 4, "second"]]}),
           op("ext.decoSet", {facet: other, marks: [[0, 3, "other"]]})]),
         st("m", op("view.lineMarkup", {view: V(), index: 0}))], {line: $("m")},
        variant == "astral" ? {variant, note: "the mark boundary at 2 falls between the two code units of the astral character at 1-3"} : {variant})
      F(item, [b], facet + ".static",
        [...mount(doc), st("h0", op("view.contentHeight", {view: V()})), st("comp", op("compartment.make")),
         op("view.setState", {view: V(), state: op("state.create", {doc, extensions: [op("ext.decoSet", {facet, blocks: [[0, 100], [7 + (variant == "astral" ? 1 : 0), 50]]})]})}),
         st("h1", op("view.contentHeight", {view: V()})), st("blockAt", op("view.lineBlockAt", {view: V(), pos: 0})), tick(),
         st("h2", op("view.contentHeight", {view: V()}))],
        {before: $("h0"), afterSetState: $("h1"), lineBlock: $("blockAt"), afterFrame: $("h2")}, {variant})
    }
    F(item, [b], facet + ".dynamic",
      [newLog(), ...mount(lines(2000), [tall(300), scroller(), op("ext.decoSet", {facet, marks: [[0, 1, "dyn"]], dynamic: {log: $("log"), name: "deco"}})]),
       st("m", op("view.lineMarkup", {view: V(), index: 0})), mark("log", "-- scroll"), op("view.scrollTo", {view: V(), top: 20000}),
       op("view.requestMeasure", {view: V()}), tick(20), st("log2", copy("log"))],
      {firstLine: $("m"), log: $("log2")})
  }
  for (const name of ["scrollHandler", "exceptionSink", "updateListener", "decorations", "outerDecorations", "cursorScrollMargin", "coveredMargins", "scrollMargins"]) {
    const b: Record<string, [string, string]> = {scrollHandler: ["view.cm6.058", "view.EditorView^scrollHandler.B1"], exceptionSink: ["view.cm6.061", "view.EditorView^exceptionSink.B1"],
      updateListener: ["view.cm6.062", "view.EditorView^updateListener.B1"], decorations: ["view.cm6.067", "view.EditorView^decorations.B1"],
      outerDecorations: ["view.cm6.069", "view.EditorView^outerDecorations.B1"], cursorScrollMargin: ["view.cm6.072", "view.EditorView^cursorScrollMargin.B1"],
      coveredMargins: ["view.cm6.073", "view.EditorView^coveredMargins.B1"], scrollMargins: ["view.cm6.074", "view.EditorView^scrollMargins.B1"]}
    F(b[name][0], [b[name][1]], "facet." + name, [st("is", op("facet.isFacet", {name})), st("empty", op("state.facet", {of: op("state.create"), facet: name}))],
      {isFacet: $("is"), emptyState: $("empty")})
  }
  F("view.cm6.191", ["view.Rect.B1", "view.Rect.left.B1", "view.Rect.right.B1", "view.Rect.top.B1", "view.Rect.bottom.B1"], "rectFromView",
    [...mount("abc\n\u{1F600}x"), st("a", op("view.coordsAtPos", {view: V(), pos: 1})), st("b", op("view.coordsAtPos", {view: V(), pos: 6}))],
    {ascii: $("a"), afterAstral: $("b")}, {variant: "astral"})
  F(null as any, ["view.__test.B1"], "__test",
    [st("keys", op("testExport.keys")), st("cleared", op("testExport.flag", {clear: true})),
     ...mount("abc"), dispatch([{changes: {from: 0, insert: "x\ny\nz"}}]), tick(), st("afterHeightChange", op("testExport.flag")),
     st("clearedAgain", op("testExport.flag", {clear: true}))],
    {keys: $("keys"), afterClear: $("cleared"), afterHeightChange: $("afterHeightChange"), clearedAgain: $("clearedAgain")})
  // ===== N. seeded cases: rectangles for scrollRectIntoView and flattenRect, scroll targets through a view
  {
    const ys = ["nearest", "start", "end", "center"] as const, xs = ["nearest", "start", "end", "center"] as const
    for (let i = 0; i < 24; i++) {
      const top = R.int(1000), h = R.pick([0, 1, 20, 22.390625, 99, 100, 101, 300]), left = R.int(1000), w = R.pick([0, 8, 50, 100, 300])
      const a: any = {rect: {left, right: left + w, top, bottom: top + h}, side: R.pick([-1, 1]), x: R.pick(xs), y: R.pick(ys),
        start: [R.int(900), R.int(900)]}
      if (R.chance(0.3)) a.yMargin = R.pick([0, 2.5, 5, 30, -10])
      if (R.chance(0.3)) a.xMargin = R.pick([0, 2.5, 5, 30, -10])
      if (R.chance(0.2)) a.ltr = false
      if (R.chance(0.2)) a.margins = [{[R.pick(["top", "bottom", "left", "right"])]: R.int(60)}]
      E("view.cm6.049", ["view.scrollRectIntoView.B1", "view.scrollRectIntoView.B2", "view.scrollRectIntoView.B3", "view.scrollRectIntoView.B4",
        "view.scrollRectIntoView.B5", "view.scrollRectIntoView.B6", "view.scrollRectIntoView.B7"], "seeded.scrollRect", op("dom.scrollRectIntoView", a), {seed: SEED})
    }
    for (let i = 0; i < 8; i++) {
      const l = R.int(200) + R.pick([0, 0.25, 0.5]), r = R.pick([l, l + R.int(50), l - R.int(50)])
      E("view.cm6.191", r == l ? ["view.flattenRect.B1"] : ["view.flattenRect.B2"], "seeded.flattenRect",
        op("flattenRect", {rect: {left: l, right: r, top: R.int(100), bottom: R.int(100)}, toLeft: R.chance(0.5)}), {seed: SEED})
    }
    for (let i = 0; i < 8; i++) {
      const astral = i % 2 == 1, n = 300, lineLen = astral ? 3 : 2
      const a = R.int(n * lineLen), hd = R.chance(0.5) ? a : R.int(n * lineLen)
      const opts: any = {}
      if (R.chance(0.6)) opts.y = R.pick(ys)
      if (R.chance(0.3)) opts.yMargin = R.pick([0, 5, 37.640625, 100])
      const e = a == hd ? sIV(a, opts) : op("effect.scrollIntoView", {range: [a, hd], options: opts})
      F("view.cm6.049", ["view.EditorView^scrollIntoView.B1", "view.EditorView^scrollIntoView.B2", "view.EditorView.measure.B16"], "seeded.scrollApplied",
        [...mount(lines(n, astral ? "\u{1F600}x" : "xx"), [tall(200)]), dispatch([rec({effects: e})]), st("t", target()), tick(),
         st("pos", op("item", {of: op("view.scrollPos", {view: V()}), index: "top"}))],
        {target: $("t"), scrollTop: $("pos")}, {seed: SEED, variant: astral ? "astral" : "ascii"})
    }
  }

  await b.close()
  console.log(`view: ${n} fixtures`)
}
main().catch(e => { console.error(e); process.exit(1) })
