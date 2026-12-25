// Generator of chunk `gutter` (ferrum-view): every fixture of docs/parity/ferrum-view/fixtures/gutter.jsonl.
// Run from the repository root (oracle/cm6/order.json names it; tools/spec_check.py runs it in a scratch copy):
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/gutter/gen.ts
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts
// (linux), each program in a fresh document and realm; the output is what the page gives for that input. Mouse points
// are data of the input, taken from the rectangles of cm6's own elements in runs of the same program that this
// generator does not record (`measure`); each such fixture's output repeats the rectangle it aimed at.
//
// Seed: 20261221 (rng of @harness/lib). Cases: the fixed cases below, which give as programs the inputs the (a) run's
// probes (probe-page-gutter.ts, probe-page-panel.ts, probe-page-dialog.ts) reached, the documents of the
// position-bearing gutter cases in the text variants (ASCII, astral, CRLF, lone CR, U+2028, a combining-mark cluster),
// plus seeded cases: 12 marker layouts, 8 marker-list transitions on one line, 8 sequences of showPanel values.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty document (one line number, spacer "9"), a gutter with no markers and no lineMarker, the
//     showPanel value [null] and [], a dialog with no config, markers set to RangeSet.empty, gutters() alone;
//   single element / many: one marker, one panel, one dialog; up to five markers on one line, three marker sets, four
//     panels in two groups, three dialogs, 200- and 3,000-line documents;
//   equal and duplicate elements, the same object reused: the same marker instance re-provided and drawn in two gutters,
//     equal markers of different instances, markers without eq, the same PanelConstructor twice in showPanel, the same
//     formatNumber function in two lineNumbers configs, the same gutter() value across a reconfiguration;
//   adjacent, overlapping, nested: markers at one line start from several sets and from gutterLineClass, a range
//     marker spanning line starts, block widgets before and after one line, a block replace inside a line (composite
//     blocks); unsorted input: reordered marker lists and reordered panel arrays;
//   boundaries: markers at the document's start and its last line, one past a line start, one inside a surrogate pair,
//     the viewport's edges in a document taller than the editor (a marker change outside and inside), the 9/10 and
//     99/100 line counts of the spacer, the 10 ms of the dialog's setTimeout fallback (at 9 and at 10);
//   consumer and extreme values: lineNumbers() with no config (basic-setup), highlightActiveLineGutter, Prec.low
//     gutters (merge), class-only widget markers (merge's unified view), goto-line's dialog config, lsp's top dialog,
//     fixed: false, 0 and null, side "after" and undefined;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the document variants of the marker, lineMarker, widget,
//     line-class, mapping, handler and line-number cases;
//   100 times the typical size: line numbers of a 1,000-line document's spacer and a 3,000-line document scrolled to
//     its middle.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/gutter.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const THROWS = "docs/parity/ferrum-view/raw/throws.jsonl"
const SEED = 20261221
const R = rng(SEED)
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "gutter") ITEM[r.id] = r.item_id }
void THROWS
const V = (...xs: string[]) => xs.map(x => "view." + x)

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const L = (as: string) => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590})
const rec = (o: any) => op("record", {of: o})
const take = (log = "log") => op("log.take", {of: $(log)})
const mount = (doc: any, extensions: any[], extra: any = {}, as = "v") => [st(as, op("view.mount", {doc, extensions, ...extra})), adv(100)]
const dispatch = (spec: any, view = "v") => op("view.dispatch", {view: $(view), spec})
const snap = (view = "v") => op("gutters.snap", {view: $(view)})
const col = (selector: string, view = "v") => op("gutters.column", {view: $(view), selector})
const kids = (view = "v") => op("scroll.kids", {view: $(view)})
const margins = (view = "v") => op("margins", {view: $(view)})
const MD = (id: string, cls?: string, log = "log") => op("marker.dom", {id, ...(cls ? {cls} : {}), log: $(log)})
const MC = (cls: string) => op("marker.class", {cls, log: $("log")})
const MI = (id: string) => op("marker.identity", {id, log: $("log")})
const set = (...rs: any[][]) => op("markers.set", {of: rs})
const fnSets = (...sets: any[]) => op("fn.markers", {sets})
const fnSet = (s: any) => op("fn.markers", {set: s})
const G = (config: any) => op("ext.gutter", {config: rec(config)})
const LN = (config?: any) => config ? op("ext.lineNumbers", {config: rec(config)}) : op("ext.lineNumbers")
const destroy = (view = "v") => op("view.destroy", {view: $(view)})
const find = (selector: string, index?: number, view = "v") => op("dom.find", {view: $(view), selector, ...(index !== undefined ? {index} : {})})
const press = (x: number, y: number, type = "mousePressed") => op("input.mouse", {type, x, y, button: "left", clickCount: 1})
const key = (k: "Enter" | "Escape" | "a") => k == "Enter" ? op("input.key", {key: "Enter", code: "Enter", keyCode: 13, text: "\r"})
  : k == "Escape" ? op("input.key", {key: "Escape", code: "Escape", keyCode: 27}) : op("input.key", {key: "a", code: "KeyA", keyCode: 65, text: "a"})

// --- documents in text variants: line i (1-based) of `n`, joined by the variant's separator, and the UTF-16 start of
// each line in cm6's document (cm6 breaks lines at \r\n, \r and \n, and its document holds each break as one unit, "\n",
// when no lineSeparator is configured; U+2028 stays inside a line)
type Variant = {name: string, sep: string, line: (i: number) => string}
const VARIANTS: Record<string, Variant> = {
  ascii: {name: "ascii", sep: "\n", line: i => "l" + i},
  astral: {name: "astral", sep: "\n", line: i => "\u{1D400}" + i},
  crlf: {name: "crlf", sep: "\r\n", line: i => "l" + i},
  cr: {name: "lone CR", sep: "\r", line: i => "l" + i},
  u2028: {name: "U+2028", sep: "\n", line: i => "l " + i},
  cluster: {name: "cluster", sep: "\n", line: i => "é" + i},
}
const docOf = (v: Variant, n: number) => {
  const lines = Array.from({length: n}, (_, i) => v.line(i + 1)), starts: number[] = []
  let pos = 0
  for (const l of lines) { starts.push(pos); pos += l.length + 1 }  // cm6's document counts any line break as one unit
  return {doc: lines.join(v.sep), starts, lens: lines.map(l => l.length)}
}

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "gutter"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES)
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine}
    write(ITEM[behaviors[0]], behaviors, input, b.run(input))
  }
  /** A run this generator does not record: the values of `out` for a program, to aim the pointer. */
  const measure = async (steps: any[], out: any) => {
    const r: any = await b.run({steps, out})
    if (!r || !("ok" in r)) throw new Error("gen: measure failed: " + JSON.stringify(r))
    return r.ok
  }
  const mid = (r: any) => [Math.round((r.left + r.right) / 2), Math.round((r.top + r.bottom) / 2)] as [number, number]

  // =====================================================================================================
  // GUTTERS
  // =====================================================================================================

  // G.struct: lineNumbers on three lines, per text variant
  for (const vn of ["ascii", "astral", "crlf"]) {
    const {doc} = docOf(VARIANTS[vn], 3)
    F(V("gutterView.constructor.B1", "gutterView.constructor.B3", "UpdateContext.constructor.B1", "SingleGutterView.constructor.B1",
        "SingleGutterView.constructor.B3", "GutterElement.constructor.B1", "GutterElement.height.B1", "NumberMarker.B1", "lineNumbers.B1",
        "gutters.B1", "SingleGutterView.elements.B1", "UpdateContext.addElement.B1", "gutterView.domAfter.B1", "gutterView.provide.B1",
        "gutterView.provide.B2", "lineNumberGutter.B1", "lineNumberGutter.B2"),
      "G.struct." + vn, [...mount(doc, [LN()]), st("s", snap()), st("k", kids()), st("h", op("view.contentHeight", {view: $("v")})), st("m", margins())],
      {snap: $("s"), scrollKids: $("k"), contentHeight: $("h"), margins: $("m")}, {variant: VARIANTS[vn].name})
  }
  // the first sync sees estimated heights: the gutter before any clock move
  F(V("UpdateContext.line.B1", "gutterView.constructor.B1", "SingleGutterView.elements.B1"), "G.struct.beforeMeasure",
    [st("v", op("view.mount", {doc: "a\nb", extensions: [LN()]})), st("s0", snap()), adv(100), st("s1", snap())], {beforeClock: $("s0"), afterClock: $("s1")})

  // G.spacer: the spacer's text by line count, and an empty document
  for (const n of [1, 9, 10, 99, 100, 1000]) {
    F(V("maxLineNumber.B1", "lineNumberGutter.B5", "lineNumbers.B1"), "G.spacer." + n,
      [...mount(op("lines", {count: n, text: "x"}), [LN()]), st("sp", find(".cm-lineNumbers > .cm-gutterElement")), st("t", op("dom.text", {of: $("sp")})),
       st("st", op("dom.attr", {of: $("sp"), name: "style"}))], {spacer: $("t"), style: $("st")})
  }
  F(V("lineNumbers.B1", "maxLineNumber.B1", "lineNumberGutter.B5"), "G.spacer.empty", [...mount("", [LN()]), st("s", snap())], {snap: $("s")})

  // G.spacerUpdate: grow 9 -> 10 lines and back; the same spacer element
  F(V("lineNumberGutter.B5", "SingleGutterView.update.B1", "GutterElement.update.B1", "GutterConfig.updateSpacer.B1"), "G.spacerUpdate",
    [...mount("1\n2\n3\n4\n5\n6\n7\n8\n9", [LN()]), st("sp", find(".cm-lineNumbers > .cm-gutterElement")),
     dispatch({changes: {from: 17, insert: "\n10"}}), st("sp2", find(".cm-lineNumbers > .cm-gutterElement")),
     st("same", op("same", {a: $("sp"), b: $("sp2")})), st("t", op("dom.text", {of: $("sp2")})), st("style", op("dom.attr", {of: $("sp2"), name: "style"})),
     dispatch({changes: {from: 17, to: 20}}), st("t2", op("dom.text", {of: find(".cm-lineNumbers > .cm-gutterElement")})),
     st("same2", op("same", {a: $("sp"), b: find(".cm-lineNumbers > .cm-gutterElement")}))],
    {sameElement: $("same"), text: $("t"), style: $("style"), afterShrink: $("t2"), sameAfterShrink: $("same2")})

  // G.customSpacer: client initialSpacer / updateSpacer; which spacer markers get destroy
  F(V("SingleGutterView.update.B1", "GutterConfig.updateSpacer.B1", "GutterMarker.destroy.B1", "SingleGutterView.destroy.B1",
      "SingleGutterView.constructor.B3", "gutterView.destroy.B1"), "G.customSpacer",
    [L("log"), L("ul"), st("g", G({initialSpacer: op("fn.initialSpacer", {marker: MD("sp0")}), updateSpacer: op("fn.updateSpacer", {log: $("ul"), prefix: "sp", markerLog: $("log")})})),
     ...mount("a\nb", [$("g")]), st("s0", snap()), st("l0", take()), st("u0", take("ul")),
     dispatch({selection: {anchor: 1}}), st("l1", take()), st("u1", take("ul")),
     dispatch({changes: {from: 0, insert: "z"}}), st("l2", take()), st("u2", take("ul")), st("s2", snap()),
     destroy(), st("l3", take()), st("k3", kids())],
    {initial: $("s0"), log0: $("l0"), update0: $("u0"), selOnly: {log: $("l1"), update: $("u1")}, docChange: {log: $("l2"), update: $("u2"), snap: $("s2")},
     destroyLog: $("l3"), scrollKidsAfterDestroy: $("k3")})
  // updateSpacer without initialSpacer is never called
  F(V("GutterConfig.updateSpacer.B1", "defaults.B1"), "G.updateSpacerAlone",
    [L("log"), L("ul"), ...mount("a\nb", [G({updateSpacer: op("fn.updateSpacer", {log: $("ul"), prefix: "sp", markerLog: $("log")}), renderEmptyElements: true})]),
     dispatch({changes: {from: 0, insert: "z"}}), st("u", take("ul")), st("s", snap())], {update: $("u"), snap: $("s")})
  // two gutters, both updated at every update (no short-circuit)
  F(V("gutterView.updateGutters.B2", "SingleGutterView.update.B1"), "G.updateAll",
    [L("log"), L("ul"), L("ul2"),
     ...mount("a\nb", [G({class: "g1", initialSpacer: op("fn.initialSpacer", {marker: MD("s1")}), updateSpacer: op("fn.updateSpacer", {log: $("ul"), prefix: "a", markerLog: $("log")})}),
                       G({class: "g2", initialSpacer: op("fn.initialSpacer", {marker: MD("s2")}), updateSpacer: op("fn.updateSpacer", {log: $("ul2"), prefix: "b", markerLog: $("log")}),
                          lineMarkerChange: op("fn.lineMarkerChange", {answer: true})})]),
     dispatch({selection: {anchor: 1}}), st("u1", take("ul")), st("u2", take("ul2")), st("l", take())], {g1: $("u1"), g2: $("u2"), markerLog: $("l")})

  // G.markers: marker order, positions not at a line start, class-only markers, empty lines' gap, per variant
  for (const vn of ["ascii", "astral", "crlf", "cr", "u2028", "cluster"]) {
    const {doc, starts, lens} = docOf(VARIANTS[vn], 5)
    const inner = starts[1] + lens[1] - 1  // inside line 2, past its start
    for (const empty of [false, true]) {
      if (vn != "ascii" && vn != "astral" && empty) continue
      F(V("advanceCursor.B1", "UpdateContext.line.B2", "GutterConfig.renderEmptyElements.B1", "GutterElement.setMarkers.B1", "UpdateContext.addElement.B1",
          "defaults.lineMarker.B1", "GutterMarker.toDOM.B1"),
        `G.markers.${empty}.${vn}`,
        [L("log"), st("s1", set([starts[0], MD("a")], [starts[0], MC("c1")], [starts[1], MD("b")], [inner, MD("x")], [starts[4], MD("e")])),
         st("s2", set([starts[0], MD("s2")], [starts[1], MC("c2")])),
         ...mount(doc, [G({markers: fnSets($("s1"), $("s2")), renderEmptyElements: empty})]), st("s", snap()), st("l", take()),
         st("it1", op("markers.iter", {of: $("s1")}))],
        {snap: $("s"), log: $("l"), set1: $("it1")}, {variant: VARIANTS[vn].name})
    }
    if (vn == "ascii" || vn == "astral") {
      F(V("asArray.B1", "advanceCursor.B1"), "G.markers.single." + vn,
        [L("log"), st("s1", set([starts[0], MD("a")], [starts[0], MC("c1")], [starts[1], MD("b")], [inner, MD("x")], [starts[4], MD("e")])),
         ...mount(doc, [G({markers: fnSet($("s1"))})]), st("s", snap())], {snap: $("s")}, {variant: VARIANTS[vn].name})
      F(V("advanceCursor.B1"), "G.markers.span." + vn,
        [L("log"), st("sp", set([starts[0] + 1, starts[2] + 1, MD("span")])), ...mount(doc, [G({markers: fnSet($("sp")), renderEmptyElements: true})]),
         st("s", snap()), st("it", op("markers.iter", {of: $("sp")}))], {snap: $("s"), set: $("it")}, {variant: VARIANTS[vn].name})
    }
  }
  // a marker inside a surrogate pair (one unit past an astral line's start)
  {
    const {doc, starts} = docOf(VARIANTS.astral, 3)
    F(V("advanceCursor.B1"), "G.markers.insidePair",
      [L("log"), st("s1", set([starts[1] + 1, MD("mid")], [starts[2], MD("c")])), ...mount(doc, [G({markers: fnSet($("s1"))})]), st("s", snap()),
       st("it", op("markers.iter", {of: $("s1")}))], {snap: $("s"), set: $("it")}, {variant: "astral"})
  }

  // G.lineMarker: arguments and placement, per variant
  for (const vn of ["ascii", "astral", "crlf", "cluster"]) {
    const {doc, starts} = docOf(VARIANTS[vn], 3)
    F(V("UpdateContext.line.B1", "gutterView.syncGutters.B1"), "G.lineMarker." + vn,
      [L("log"), L("calls"), st("s1", set([starts[1], MD("b")])),
       ...mount(doc, [G({markers: fnSet($("s1")), lineMarker: op("fn.lineMarker", {log: $("calls"), result: "new", nullAt: [starts[2]], markerLog: $("log")})})]),
       st("c", take("calls")), st("s", snap())], {calls: $("c"), snap: $("s")}, {variant: VARIANTS[vn].name})
  }
  // the same lineMarker marker object for every line
  F(V("UpdateContext.line.B1", "GutterMarker.toDOM.B1"), "G.lineMarker.sameObject",
    [L("log"), st("m", MD("same")), ...mount("a\nb\nc", [G({lineMarker: op("fn.lineMarker", {result: "same", marker: $("m")})})]), st("s", snap()), st("l", take())],
    {snap: $("s"), log: $("l")})

  // G.setMarkers: node reuse, toDOM and destroy order, on one line
  F(V("GutterElement.setMarkers.B2", "GutterElement.setMarkers.B3", "GutterElement.setMarkers.B1", "GutterElement.update.B1", "UpdateContext.finish.B1",
      "GutterElement.destroy.B1", "sameMarkers.B1", "GutterMarker.compare.B1", "GutterMarker.toDOM.B1", "SingleGutterView.update.B2"), "G.setMarkers",
    [L("log"), st("A", MD("A")), st("B", MD("B")), st("C", MD("C")), st("f", op("markerField.make", {init: set([0, $("A")], [0, $("B")])})),
     ...mount("xy", [op("markerField.ext", {of: $("f")}), G({markers: op("fn.markers", {field: $("f")})})]),
     st("e0", col(".cm-gutter")), st("l0", take()),
     dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set([0, MD("A")], [0, $("C")])})})), st("e1", col(".cm-gutter")), st("l1", take()),
     dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set([0, $("C")])})})), st("e2", col(".cm-gutter")), st("l2", take()),
     dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set([0, $("B")], [0, MD("C")])})})), st("e3", col(".cm-gutter")), st("l3", take()),
     dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set([0, MD("C")], [0, $("B")])})})), st("e4", col(".cm-gutter")), st("l4", take()),
     dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set([0, MC("k")], [0, MD("C")], [0, MC("k2")])})})), st("e5", col(".cm-gutter")), st("l5", take()),
     dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: op("markers.set", {of: []})})})), st("e6", col(".cm-gutter")), st("l6", take()),
     destroy(), st("l7", take())],
    {steps: [[$("e0"), $("l0")], [$("e1"), $("l1")], [$("e2"), $("l2")], [$("e3"), $("l3")], [$("e4"), $("l4")], [$("e5"), $("l5")], [$("e6"), $("l6")]], destroyLog: $("l7")})
  // destroy of an element's markers at the editor's destroy
  F(V("GutterElement.destroy.B1", "SingleGutterView.destroy.B1", "gutterView.destroy.B1"), "G.setMarkers.destroy",
    [L("log"), ...mount("xy\nz", [G({markers: fnSet(set([0, MD("A")], [0, MC("k")], [0, MD("B")], [3, MD("Z")]))})]), st("l0", take()), destroy(), st("l1", take()), st("k", kids())],
    {created: $("l0"), destroyLog: $("l1"), scrollKids: $("k")})

  // G.identity: markers without eq are equal only by identity; eq, compare and the prototype's defaults
  F(V("GutterMarker.eq.B1", "GutterMarker.compare.B1", "sameMarkers.B1"), "G.identity",
    [L("log"), st("I", MI("I")), st("f", op("markerField.make", {init: set([0, $("I")])})),
     ...mount("xy", [op("markerField.ext", {of: $("f")}), G({markers: op("fn.markers", {field: $("f")})})]), st("l0", take()),
     dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set([0, $("I")])})})), st("same", take()),
     dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set([0, MI("I")])})})), st("fresh", take()), st("e", col(".cm-gutter"))],
    {initial: $("l0"), sameInstance: $("same"), newInstance: $("fresh"), els: $("e")})
  F(V("GutterMarker.B1", "GutterMarker.eq.B1", "GutterMarker.compare.B1", "GutterMarker.destroy.B1"), "G.markerValues",
    [L("log"), st("p", op("marker.plain")), st("p2", op("marker.plain")), st("d", MD("x")), st("d2", MD("x")), st("d3", MD("y")), st("c", MC("x")), st("i", MI("x")), st("i2", MI("x")),
     st("props", op("map", {over: op("list", {of: [$("p"), $("d"), $("c"), $("i")]}), as: "m", do: op("marker.props", {of: $("m")})})),
     st("eq", op("list", {of: [op("marker.eq", {a: $("p"), b: $("p")}), op("marker.eq", {a: $("p"), b: $("p2")}), op("marker.eq", {a: $("d"), b: $("d2")}),
       op("marker.eq", {a: $("d"), b: $("d3")}), op("marker.eq", {a: $("i"), b: $("i")}), op("marker.eq", {a: $("d"), b: $("i")})]})),
     st("cmp", op("list", {of: [op("marker.compare", {a: $("p"), b: $("p")}), op("marker.compare", {a: $("p"), b: $("p2")}), op("marker.compare", {a: $("d"), b: $("d2")}),
       op("marker.compare", {a: $("i"), b: $("i2")}), op("marker.compare", {a: $("i"), b: $("i")}), op("marker.compare", {a: $("d"), b: $("i")}),
       op("marker.compare", {a: $("i"), b: $("d")})]})),
     st("dst", op("marker.destroy", {of: $("p")})), st("l", take())],
    {props: $("props"), eq: $("eq"), compare: $("cmp"), plainDestroy: $("dst"), log: $("l")},
    {note: "props: plain, dom, class, identity; eq: p.eq(p), p.eq(p2), d.eq(d2), d.eq(d3), i.eq(i), d.eq(i); compare: p~p, p~p2, d~d2, i~i2, i~i, d~i, i~d"})

  // G.triggers: which updates resync (counted by lineMarker calls)
  F(V("gutterView.updateGutters.B1", "SingleGutterView.update.B2", "GutterConfig.lineMarkerChange.B1", "defaults.B1"), "G.triggers.noLmc",
    [L("calls"), ...mount("a\nb\nc", [G({lineMarker: op("fn.lineMarker", {log: $("calls"), result: "none"})})]), st("c0", take("calls")),
     dispatch({selection: {anchor: 1}}), st("c1", op("count", {of: take("calls")})),
     dispatch({changes: {from: 0, insert: "q"}}), st("c2", op("count", {of: take("calls")})),
     dispatch(rec({effects: op("effect.unit")})), st("c3", op("count", {of: take("calls")}))],
    {selNoLmc: $("c1"), docChange: $("c2"), effectOnly: $("c3")})
  F(V("SingleGutterView.update.B2", "GutterConfig.lineMarkerChange.B1"), "G.triggers.lmc",
    [L("calls"), L("lmc"), ...mount("a\nb\nc", [G({lineMarker: op("fn.lineMarker", {log: $("calls"), result: "none"}), lineMarkerChange: op("fn.lineMarkerChange", {log: $("lmc"), answer: "selectionSet"})})]),
     st("x", take("calls")), st("x2", take("lmc")),
     dispatch({selection: {anchor: 1}}), st("c1", op("count", {of: take("calls")})), st("q1", take("lmc")),
     dispatch(rec({effects: op("effect.unit")})), st("c2", op("count", {of: take("calls")})), st("q2", take("lmc")),
     dispatch({changes: {from: 0, insert: "q"}}), st("c3", op("count", {of: take("calls")})), st("q3", take("lmc"))],
    {selLmcTrue: [$("c1"), $("q1")], effectLmcFalse: [$("c2"), $("q2")], docChange: [$("c3"), $("q3")]})
  // a marker set that changes: lineMarkerChange is not asked
  F(V("SingleGutterView.update.B2", "GutterConfig.lineMarkerChange.B1"), "G.triggers.setChange",
    [L("log"), L("calls"), L("lmc"), st("f", op("markerField.make", {init: op("markers.set", {of: []})})),
     ...mount("a\nb\nc", [op("markerField.ext", {of: $("f")}), G({markers: op("fn.markers", {field: $("f")}), lineMarker: op("fn.lineMarker", {log: $("calls"), result: "none"}),
       lineMarkerChange: op("fn.lineMarkerChange", {log: $("lmc"), answer: false})})]), st("x", take("calls")), st("x2", take("lmc")),
     dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set([2, MD("m")])})})), st("c1", op("count", {of: take("calls")})), st("q1", take("lmc")), st("s", snap())],
    {calls: $("c1"), lmcCalls: $("q1"), snap: $("s")})

  // G.lineClass: gutterLineClass and highlightActiveLineGutter, per variant
  for (const vn of ["ascii", "astral", "crlf"]) {
    const {doc, starts} = docOf(VARIANTS[vn], 3)
    F(V("gutterLineClass.B1", "activeLineGutterHighlighter.B1", "activeLineGutterMarker.B1", "highlightActiveLineGutter.B1", "gutterView.syncGutters.B3",
        "UpdateContext.line.B1"),
      "G.lineClass." + vn,
      [...mount(doc, [op("ext.multipleSelections"), LN(), op("ext.highlightActiveLineGutter"), op("ext.highlightActiveLineGutter"), G({class: "g2"})],
        {selection: {cursors: [starts[0], starts[0] + 1, starts[1] + 2], main: 0}}),
       st("s", snap()), st("f", op("view.lineClasses", {view: $("v")})),
       dispatch({selection: {anchor: starts[2] + 1}}), st("s2", snap()), st("f2", op("view.lineClasses", {view: $("v")}))],
      {snap: $("s"), facet: $("f"), moved: $("s2"), movedFacet: $("f2")}, {variant: VARIANTS[vn].name})
  }
  F(V("gutterLineClass.B1", "GutterMarker.toDOM.B1", "lineNumberGutter.B2"), "G.lineClass.toDOM",
    [L("log"), ...mount("ab\ncd", [LN(), G({class: "g2"}), op("ext.gutterLineClass", {set: set([3, MD("LC", "lc")])})]), st("s", snap()), st("l", take())],
    {snap: $("s"), log: $("l")})
  // a lineMarker sees the line's gutterLineClass markers after its own
  F(V("UpdateContext.line.B1", "gutterLineClass.B1"), "G.lineClass.others",
    [L("log"), L("calls"), ...mount("ab\ncd", [op("ext.gutterLineClass", {set: set([0, MC("lc1")], [3, MC("lc2")])}),
      G({markers: fnSet(set([0, MD("own")])), lineMarker: op("fn.lineMarker", {log: $("calls"), result: "none"})})]), st("c", take("calls")), st("s", snap())],
    {calls: $("c"), snap: $("s")})

  // G.widgets: block widgets, widgetMarker, gutterWidgetClass, lineNumberWidgetMarker, per variant
  for (const vn of ["ascii", "astral"]) {
    const {doc, starts, lens} = docOf(VARIANTS[vn], 4)
    F(V("UpdateContext.widget.B1", "gutterWidgetClass.B1", "lineNumberWidgetMarker.B1", "lineNumberGutter.B3", "gutterView.syncGutters.B4",
        "gutterView.syncGutters.B5", "defaults.widgetMarker.B1"),
      "G.widgets." + vn,
      [L("log"), L("wcalls"),
       ...mount(doc, [op("ext.blocks", {widgets: [[starts[1], "W1", 30, -1], [starts[1] + lens[1], "W2", 30, 1]], replaces: [[starts[2], starts[3] + lens[3] - 1, "R", 30]]}), LN(),
         G({class: "gw", widgetMarker: op("fn.widgetMarker", {log: $("wcalls"), nullFor: ["W2"], markerLog: $("log")})}),
         op("ext.gutterWidgetClass", {fn: op("fn.widgetClass", {for: ["W2"], cls: "wc"})}),
         op("ext.lineNumberWidgetMarker", {fn: op("fn.widgetClass", {for: [], cls: "never0"})}),
         op("ext.lineNumberWidgetMarker", {fn: op("fn.widgetDom", {for: ["R"], id: "lnw"})}),
         op("ext.lineNumberWidgetMarker", {fn: op("fn.widgetDom", {id: "any"})})]),
       st("s", snap()), st("w", take("wcalls")), st("bl", op("view.lineBlocks", {view: $("v")}))],
      {snap: $("s"), wcalls: $("w"), blocks: $("bl")}, {variant: VARIANTS[vn].name})
    F(V("gutterView.syncGutters.B4", "UpdateContext.widget.B1", "GutterConfig.renderEmptyElements.B1", "lineNumberGutter.B2"),
      "G.widgets.composite." + vn,
      [...mount(doc, [op("ext.blocks", {replaces: [[starts[0] + 1, starts[2] + 1, "M", 30]]}), LN(), G({class: "ge", renderEmptyElements: true})]),
       st("s", snap()), st("bl", op("view.lineBlocks", {view: $("v")}))], {snap: $("s"), blocks: $("bl")}, {variant: VARIANTS[vn].name})
  }
  // a block widget alone in a gutter with no widget marker: no element
  F(V("defaults.widgetMarker.B1", "gutterView.syncGutters.B5"), "G.widgets.default",
    [...mount("a\nb", [op("ext.blocks", {widgets: [[0, "W", 20, -1]]}), G({class: "gd", renderEmptyElements: true})]), st("s", snap())], {snap: $("s")})

  // G.reconfigure: the set of gutters changes
  F(V("gutterView.updateGutters.B3", "activeGutters.B1", "gutterView.destroy.B1", "SingleGutterView.destroy.B1", "GutterElement.destroy.B1",
      "SingleGutterView.update.B1"), "G.reconfigure",
    [L("log"), st("comp", op("compartment.make")),
     st("gA", G({class: "A", markers: fnSet(set([0, MD("a")])), initialSpacer: op("fn.initialSpacer", {marker: MD("spA")})})),
     st("gB", G({class: "B", markers: fnSet(set([0, MD("b")]))})), st("gC", G({class: "C", markers: fnSet(set([0, MD("c")]))})),
     ...mount("xy", [op("compartment.of", {comp: $("comp"), ext: op("list", {of: [$("gA"), $("gB")]})})]), st("colB", find(".B")), st("l0", take()),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("list", {of: [$("gC"), $("gB")]})})})), st("l1", take()), st("s1", snap()),
     st("sameB", op("same", {a: $("colB"), b: find(".B")})),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("list", {of: [$("gB"), $("gC")]})})})), st("l2", take()), st("s2", snap()),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("list", {of: []})})})), st("l3", take()), st("s3", snap()), st("k3", kids()), st("m3", margins())],
    {initial: $("l0"), toCB: {log: $("l1"), snap: $("s1"), sameB: $("sameB")}, reorder: {log: $("l2"), snap: $("s2")}, toNone: {log: $("l3"), snap: $("s3"), scrollKids: $("k3"), margins: $("m3")}})
  // Prec.low puts a gutter after the default ones (merge's change gutter)
  F(V("activeGutters.B1", "gutter.B1"), "G.prec",
    [...mount("a", [op("ext.prec", {level: "low", ext: G({class: "low", renderEmptyElements: true})}), G({class: "mid", renderEmptyElements: true}), LN()]), st("s", snap())],
    {snap: $("s")})

  // G.after: side "after"
  F(V("gutterView.constructor.B2", "gutterView.getDOMAfter.B1", "GutterConfig.side.B1", "gutterView.domAfter.B1", "gutterView.provide.B2"), "G.after",
    [L("log"), st("comp", op("compartment.make")),
     ...mount("a\nb", [LN(), op("compartment.of", {comp: $("comp"), ext: G({class: "aft", side: "after", markers: fnSet(set([0, MD("z")]))})})]),
     st("s", snap()), st("k", kids()), st("m", margins()),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("list", {of: []})})})), st("s2", snap()), st("k2", kids()), st("m2", margins()),
     destroy(), st("k3", kids())],
    {snap: $("s"), scrollKids: $("k"), margins: $("m"), removed: {snap: $("s2"), scrollKids: $("k2"), margins: $("m2")}, destroyed: $("k3")})
  F(V("gutterView.getDOMAfter.B1", "GutterConfig.side.B1"), "G.after.late",
    [st("comp", op("compartment.make")), ...mount("a\nb", [LN(), op("compartment.of", {comp: $("comp"), ext: op("list", {of: []})})]), st("k0", kids()),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: G({class: "late", side: "after"})})})), st("s", snap()), st("k", kids())],
    {before: $("k0"), snap: $("s"), scrollKids: $("k")})
  // side undefined given explicitly, and an unknown side: before
  F(V("GutterConfig.side.B1", "defaults.B1"), "G.side.values",
    [...mount("a", [G({class: "u", side: {js_undefined: true}, renderEmptyElements: true}), G({class: "w", side: "left", renderEmptyElements: true}),
      G({class: "a2", side: "after", renderEmptyElements: true})]), st("s", snap())], {snap: $("s")})
  // fields given as undefined override the defaults: class and renderEmptyElements; markers and lineMarker crash
  F(V("defaults.B1", "defaults.markers.B1", "SingleGutterView.constructor.B1"), "G.defaults.undefinedPlain",
    [...mount("a\nb", [G({class: {js_undefined: true}, renderEmptyElements: {js_undefined: true}, lineMarker: op("fn.lineMarker", {result: "new"})})]), st("s", snap())],
    {snap: $("s")})
  for (const field of ["markers", "lineMarker", "widgetMarker"]) {
    F(V("defaults.B1"), "G.defaults.undefined." + field,
      [L("sink"), ...mount("a\nb", [op("ext.exceptionSink", {log: $("sink")}), ...(field == "widgetMarker" ? [op("ext.blocks", {widgets: [[0, "W", 20, -1]]})] : []),
        G({[field]: {js_undefined: true}, renderEmptyElements: true})]), st("s", snap()), st("k", kids()), st("e", take("sink"))],
      {snap: $("s"), scrollKids: $("k"), sink: $("e")})
  }
  // gutter({}) and gutter({renderEmptyElements: true}): the defaults
  F(V("defaults.B1", "defaults.markers.B1", "defaults.lineMarker.B1", "GutterConfig.renderEmptyElements.B1"), "G.defaults.empty",
    [...mount("a\nb\nc", [G({class: "e0"}), G({class: "e1", renderEmptyElements: true})]), st("s", snap())], {snap: $("s")})

  // G.fixed: gutters({fixed: false}), toggling it, other values of fixed
  F(V("unfixGutters.B1", "gutters.B1", "gutterView.constructor.B3", "gutterView.update.B3", "gutterView.provide.B1", "gutterView.getDOMAfter.B1"), "G.fixed",
    [st("comp", op("compartment.make")),
     ...mount("a\nb", [LN(), G({side: "after", class: "aft", renderEmptyElements: true}), op("compartment.of", {comp: $("comp"), ext: op("ext.gutters", {config: {fixed: false}})})]),
     st("s", snap()), st("m", margins()),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.gutters")})})), st("s2", snap()), st("m2", margins()),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("list", {of: [op("ext.gutters", {config: {fixed: false}}), op("ext.gutters", {config: {fixed: true}}), op("ext.gutters")]})})})),
     st("s3", snap()), st("m3", margins())],
    {unfixed: {snap: $("s"), margins: $("m")}, refixed: {snap: $("s2"), margins: $("m2")}, mixed: {snap: $("s3"), margins: $("m3")}})
  for (const [nm, cfg] of [["zero", {fixed: 0}], ["null", {fixed: null}], ["undefined", {fixed: {js_undefined: true}}], ["emptyConfig", {}]] as [string, any][]) {
    F(V("gutters.B1", "unfixGutters.B1"), "G.fixed." + nm,
      [...mount("a", [LN(), op("ext.gutters", {config: cfg})]), st("s", op("gutters.snap", {view: $("v")})), st("m", margins())], {snap: $("s"), margins: $("m")})
  }
  F(V("gutters.B1", "gutterView.provide.B1"), "G.fixed.noGutter", [...mount("a", [op("ext.gutters")]), st("s", snap()), st("m", margins())], {snap: $("s"), margins: $("m")})
  F(V("gutterView.provide.B1"), "G.noPlugin", [...mount("a", []), st("m", margins())], {margins: $("m")})

  // G.direction: coveredMargins for both directions of editor and content (gutter-q3), with and without an after gutter
  for (const [nm, ed, ct] of [["ltr", null, null], ["rtlContent", null, "rtl"], ["rtlEditor", "rtl", null], ["rtlEditorLtrContent", "rtl", "ltr"]] as [string, string | null, string | null][]) {
    for (const after of [true, false]) {
      const exts: any[] = [LN()]
      if (after) exts.push(G({side: "after", class: "aft", renderEmptyElements: true}))
      if (ed) exts.push(op("ext.editorAttributes", {attrs: {dir: ed}}))
      if (ct) exts.push(op("ext.contentAttributes", {attrs: {dir: ct}}))
      F(V("gutterView.provide.B2"), `G.direction.${nm}.${after ? "after" : "beforeOnly"}`,
        [...mount("a\nb", exts), st("d", op("view.textDirection", {view: $("v")})), st("m", margins()), st("r", op("gutters.rects", {view: $("v")})), st("k", kids())],
        {dir: $("d"), margins: $("m"), rects: $("r"), scrollKids: $("k")})
    }
  }

  // G.formatNumber and the lineNumberConfig combine
  for (const vn of ["ascii", "astral"]) {
    F(V("formatNumber.B1", "lineNumberGutter.B5"), "G.formatNumber." + vn,
      [...mount(docOf(VARIANTS[vn], 2).doc, [LN({formatNumber: op("fn.formatNumber", {style: "lines"})})]), st("s", snap())], {snap: $("s")}, {variant: VARIANTS[vn].name})
  }
  F(V("lineNumberConfig.B1"), "G.formatNumber.conflict",
    [st("st", op("state.create", {doc: "a", extensions: [LN({formatNumber: op("fn.formatNumber", {style: "lines"})}), LN({formatNumber: op("fn.formatNumber", {style: "prefix", prefix: "x"})})]}))],
    {state: $("st")}, {note: "the program ends in the throw: the output is the error"})
  F(V("lineNumberConfig.B1"), "G.formatNumber.conflictCaught",
    [st("f1", op("fn.formatNumber", {style: "lines"})), st("f2", op("fn.formatNumber", {style: "lines"})),
     st("r1", op("try", {mode: "okOrError", steps: [op("state.create", {doc: "a", extensions: [LN({formatNumber: $("f1")}), LN({formatNumber: $("f2")})]})]})),
     st("r2", op("try", {mode: "okOrError", steps: [op("state.create", {doc: "a", extensions: [LN({formatNumber: $("f1")}), LN({formatNumber: $("f1")}), LN()]})]})),
     st("cmp", op("compartment.make")),
     ...mount("a", [LN({formatNumber: $("f1")}), op("compartment.of", {comp: $("cmp"), ext: op("list", {of: []})})]),
     st("r3", op("try", {mode: "okOrError", steps: [dispatch(rec({effects: op("effect.reconfigure", {comp: $("cmp"), ext: LN({formatNumber: $("f2")})})}))]})),
     st("s", snap())],
    {twoFunctions: $("r1"), sameFunction: $("r2"), atReconfigure: $("r3"), snap: $("s")})
  F(V("lineNumberConfig.B1", "lineNumbers.B1"), "G.formatNumber.same",
    [st("f", op("fn.formatNumber", {style: "lines"})), ...mount("a", [LN({formatNumber: $("f")}), LN({formatNumber: $("f")}), LN()]), st("s", snap())], {snap: $("s")})
  F(V("lineNumberGutter.B1", "lineNumberGutter.B4", "gutterView.updateGutters.B3", "formatNumber.B1"), "G.formatNumber.reconf",
    [st("comp", op("compartment.make")),
     ...mount("a\nb", [LN(), op("compartment.of", {comp: $("comp"), ext: LN({formatNumber: op("fn.formatNumber", {style: "prefix", prefix: "n"})})})]),
     st("c0", find(".cm-lineNumbers")), st("s0", snap()),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: LN({formatNumber: op("fn.formatNumber", {style: "prefix", prefix: "m"})})})})),
     st("same", op("same", {a: $("c0"), b: find(".cm-lineNumbers")})), st("s1", snap()),
     dispatch({changes: {from: 0, insert: "x"}}), st("same2", op("same", {a: $("c0"), b: find(".cm-lineNumbers")}))],
    {before: $("s0"), after: $("s1"), sameColumn: $("same"), sameColumnAfterEdit: $("same2")})

  // G.handlers: domEventHandlers through trusted mouse events (lineNumbers configs merged; a gutter's own; the column)
  for (const vn of ["ascii", "astral"]) {
    const {doc, starts} = docOf(VARIANTS[vn], 3)
    const setup = [L("hl"), L("ev"), op("page.listen", {log: $("ev"), type: "mousedown"}), op("page.listen", {log: $("ev"), type: "mouseup"}),
      ...mount(doc, [
        LN({domEventHandlers: rec({mousedown: op("fn.gutterHandler", {log: $("hl"), name: "first", returns: false})})}),
        LN({domEventHandlers: rec({mousedown: op("fn.gutterHandler", {log: $("hl"), name: "second", returns: true}), mouseup: op("fn.gutterHandler", {log: $("hl"), name: "up", returns: false})})})])]
    const el = (await measure([...setup, st("r", op("dom.rect", {of: find(".cm-lineNumbers .cm-gutterElement", 2)}))], {r: $("r")})).r
    const [x, y] = [Math.round(el.left + 2), Math.round(el.top + 2)]
    F(V("lineNumberConfig.combine.B1", "SingleGutterView.constructor.B2", "lineNumbers.B1"), "G.handlers.lineNumbers." + vn,
      [...setup, st("r", op("dom.rect", {of: find(".cm-lineNumbers .cm-gutterElement", 2)})), press(x, y), press(x, y, "mouseReleased"),
       st("h", take("hl")), st("e", take("ev"))], {aimed: $("r"), calls: $("h"), events: $("e")}, {variant: VARIANTS[vn].name, aim: "the element of line 2, 2 px inside its top left"})
    void starts
  }
  {
    // a gutter whose only element is on line 3: a press on the column at line 1 (target the column: clientY), and one on
    // the lower part of a wrapped line's element (the line's whole block)
    const words = "word ".repeat(40)
    const doc = "short\n" + words + "\nend"
    const setup = [L("log"), L("hl"), L("ev"), op("page.listen", {log: $("ev"), type: "mousedown"}),
      ...mount(doc, [op("ext.lineWrapping"), op("ext.theme", {spec: {".gh": {width: "12px"}}}), G({class: "gh", markers: fnSet(set([6, MC("w")], [doc.length - 3, MC("e")])),
        domEventHandlers: rec({mousedown: op("fn.gutterHandler", {log: $("hl"), name: "down", returns: false})})})])]
    const m = await measure([...setup, st("c", op("dom.rect", {of: find(".gh")})), st("e", op("dom.rect", {of: find(".gh .cm-gutterElement", 0)}))], {c: $("c"), e: $("e")})
    const xCol = Math.round((m.c.left + m.c.right) / 2)
    F(V("SingleGutterView.constructor.B2", "UpdateContext.addElement.B1"), "G.handlers.column",
      [...setup, st("c", op("dom.rect", {of: find(".gh")})), st("e", op("dom.rect", {of: find(".gh .cm-gutterElement", 0)})),
       press(xCol, Math.round(m.c.top + 10)), press(xCol, Math.round(m.c.top + 10), "mouseReleased"),
       press(xCol, Math.round(m.e.bottom - 3)), press(xCol, Math.round(m.e.bottom - 3), "mouseReleased"),
       st("h", take("hl")), st("ev2", take("ev")), st("s", snap())],
      {column: $("c"), element: $("e"), calls: $("h"), events: $("ev2"), snap: $("s")},
      {aim: "the column's horizontal middle: 10 px below the column's top (no element there), then 3 px above the bottom of the wrapped line's element"})
  }

  // G.lnMarkers: lineNumberMarkers with and without toDOM, per variant
  for (const vn of ["ascii", "astral"]) {
    const {doc, starts} = docOf(VARIANTS[vn], 3)
    F(V("lineNumberMarkers.B1", "lineNumberGutter.B2"), "G.lnMarkers." + vn,
      [L("log"), ...mount(doc, [LN(), op("ext.lineNumberMarkers", {set: set([starts[1], MD("BP")], [starts[2], MC("cls")])})]), st("s", snap())], {snap: $("s")},
      {variant: VARIANTS[vn].name})
  }

  // G.text: line numbers over CRLF, lone CR, U+2028, astral characters and a cluster
  F(V("lineNumberGutter.B2", "activeLineGutterHighlighter.B1"), "G.text",
    [...mount("a\r\nb\rc d\n\u{1D400}e\ná\n", [LN(), op("ext.highlightActiveLineGutter")], {selection: {anchor: 12}}), st("s", snap()),
     st("f", op("view.lineClasses", {view: $("v")})), st("b", op("view.lineBlocks", {view: $("v")}))], {snap: $("s"), lineClasses: $("f"), blocks: $("b")}, {variant: "mixed"})
  // a line block joined across lines by a block replace shows its first line's number
  F(V("lineNumberGutter.B2"), "G.text.joined",
    [...mount("l1\nl2\nl3\nl4", [op("ext.blocks", {replaces: [[1, 4, "J", 10]]}), LN()]), st("s", snap()), st("b", op("view.lineBlocks", {view: $("v")}))],
    {snap: $("s"), blocks: $("b")})

  // G.wrap: a wrapped line's element height; wrapping off
  for (const [wrap, word] of [[true, "word "], [false, "word "], [true, "\u{1D400}\u{1D401} "]] as [boolean, string][]) {
    F(V("UpdateContext.addElement.B1", "gutterView.update.B2"), "G.wrap." + wrap + (word == "word " ? "" : ".astral"),
      [...mount("short\n" + word.repeat(40) + "\nend", [LN(), ...(wrap ? [op("ext.lineWrapping")] : [])]), st("s", snap()), st("b", op("view.lineBlocks", {view: $("v")})),
       dispatch({changes: {from: 6, insert: word.repeat(20)}}), adv(100), st("s2", snap()), st("b2", op("view.lineBlocks", {view: $("v")}))],
      {snap: $("s"), blocks: $("b"), grown: {snap: $("s2"), blocks: $("b2")}}, word == "word " ? {} : {variant: "astral"})
  }
  // margin-top removed when above becomes 0 (no content padding); minHeight follows the content height
  F(V("GutterElement.update.B1", "UpdateContext.constructor.B1", "gutterView.update.B2"), "G.aboveZero",
    [L("log"), st("f", op("markerField.make", {init: set([2, MC("m")])})),
     ...mount("a\nb\nc", [op("ext.theme", {spec: {".cm-content": {padding: "0"}}}), op("markerField.ext", {of: $("f")}), G({markers: op("fn.markers", {field: $("f")})})]),
     st("e0", col(".cm-gutter")), st("h0", op("gutters.minHeight", {view: $("v")})),
     dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set([0, MC("m")])})})), st("e1", col(".cm-gutter")),
     dispatch({changes: {from: 5, insert: "\nd\ne"}}), adv(100), st("h1", op("gutters.minHeight", {view: $("v")})), st("ch", op("view.contentHeight", {view: $("v")}))],
    {line2: $("e0"), line1: $("e1"), minHeight: [$("h0"), $("h1")], contentHeight: $("ch")})

  // G.viewport: a document taller than the editor
  for (const [n, scroll, text] of [[200, 2000, "line "], [3000, 30000, "line "], [200, 2000, "\u{1D400} "]] as [number, number, string][]) {
    const astral = text != "line "
    F(V("gutterView.syncGutters.B1", "gutterView.update.B1", "gutterView.syncGutters.B2", "SingleGutterView.update.B2", "UpdateContext.addElement.B1",
        ...(astral ? ["gutterView.update.B2"] : [])), "G.viewport." + n + (astral ? ".astral" : ""),
      [L("log"), L("calls"), st("f", op("markerField.make", {init: op("markers.set", {of: []})})),
       ...mount(op("lines", {count: n, text}), [op("ext.theme", {spec: {"&": {height: "200px"}}}), op("markerField.ext", {of: $("f")}), LN(),
         G({class: "gv", markers: op("fn.markers", {field: $("f")}), lineMarker: op("fn.lineMarker", {log: $("calls"), result: "none"})}), G({class: "ga", side: "after", renderEmptyElements: true})]),
       st("vp0", op("view.viewport", {view: $("v")})), st("n0", op("count", {of: take("calls")})), st("c0", col(".cm-lineNumbers")),
       op("view.scrollTop", {view: $("v"), top: scroll}), idle(), adv(100),
       st("vp1", op("view.viewport", {view: $("v")})), st("n1", op("count", {of: take("calls")})), st("c1", col(".cm-lineNumbers")), st("k1", kids()),
       st("b1", op("item", {of: op("view.lineBlocks", {view: $("v")}), index: 0})), st("dt", op("view.documentTop", {view: $("v")})),
       dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set([0, MD("far")])})})), st("n2", op("count", {of: take("calls")})),
       dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set([0, MD("far")], [10, MD("far2")])})})), st("n3", op("count", {of: take("calls")})),
       st("vpNow", op("view.viewport", {view: $("v")})),
       dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: op("markers.set", {of: [[0, MD("far")], [op("item", {of: $("vpNow"), index: 0}), MD("near")]]})})})),
       st("n4", op("count", {of: take("calls")})), st("gv", col(".gv")),
       dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set([0, MD("far")])})})), st("n5", op("count", {of: take("calls")})),
       dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: op("markers.set", {of: []})})})), st("n6", op("count", {of: take("calls")}))],
      {top: {viewport: $("vp0"), lineMarkerCalls: $("n0"), lineNumbers: $("c0")},
       scrolled: {viewport: $("vp1"), lineMarkerCalls: $("n1"), lineNumbers: $("c1"), scrollKids: $("k1"), firstBlock: $("b1"), documentTop: $("dt")},
       emptyToOutside: $("n2"), outsideChange: $("n3"), insideChange: $("n4"), gv: $("gv"), insideRemoved: $("n5"), outsideToEmpty: $("n6")},
      astral ? {variant: "astral"} : {})
  }

  // G.mapMode: a marker at a line start whose preceding character is deleted, per variant
  for (const vn of ["ascii", "astral", "crlf"]) {
    const {doc, starts} = docOf(VARIANTS[vn], 2)
    const sepLen = 1  // the break before line 2, one unit in cm6's document whatever the input held
    const firstChar = vn == "astral" ? 2 : 1  // the first character of line 2, whole
    for (const [nm, from, to] of [["delBefore", starts[1] - sepLen, starts[1]], ["delAfter", starts[1], starts[1] + firstChar], ["insertAt", starts[1], starts[1]]] as [string, number, number][]) {
      F(V("GutterMarker.B2", "GutterMarker.B1"), `G.mapMode.${nm}.${vn}`,
        [L("log"), st("f", op("markerField.make", {init: set([starts[1], MD("m")])})),
         ...mount(doc, [op("markerField.ext", {of: $("f")}), G({markers: op("fn.markers", {field: $("f")})})]),
         dispatch({changes: nm == "insertAt" ? {from, insert: "Z"} : {from, to}}), st("d", op("view.doc", {view: $("v")})),
         st("val", op("markerField.value", {view: $("v"), of: $("f")})), st("s", snap()), st("l", take())],
        {doc: $("d"), set: $("val"), snap: $("s"), log: $("l")}, {variant: VARIANTS[vn].name})
    }
  }

  // seeded: marker layouts
  for (let i = 0; i < 12; i++) {
    const vn = R.pick(["ascii", "astral", "crlf"]), n = 3 + R.int(6)
    const {doc, starts, lens} = docOf(VARIANTS[vn], n)
    const nsets = 1 + R.int(3), sets: any[] = []
    let k = 0
    for (let s = 0; s < nsets; s++) {
      const rs: any[] = []
      for (let j = R.int(5); j > 0; j--) {
        const line = R.int(n), pos = R.chance(0.75) ? starts[line] : starts[line] + 1 + R.int(lens[line] - 1)
        rs.push([pos, R.chance(0.6) ? MD("m" + (k++)) : MC("c" + (k++))])
      }
      sets.push(set(...rs))
    }
    const empty = R.chance(0.5)
    F(V("advanceCursor.B1", "UpdateContext.line.B2", "GutterElement.setMarkers.B1", "UpdateContext.addElement.B1", "asArray.B1"), "G.seeded.markers." + i,
      [L("log"), ...mount(doc, [G({markers: fnSets(...sets), renderEmptyElements: empty})]), st("s", snap())], {snap: $("s")}, {variant: VARIANTS[vn].name, seed: SEED})
  }
  // seeded: marker-list transitions on one line
  for (let i = 0; i < 8; i++) {
    const draw = () => {
      const ids = ["A", "B", "C", "D"].filter(() => R.chance(0.5))
      for (let j = ids.length - 1; j > 0; j--) { const t = R.int(j + 1); [ids[j], ids[t]] = [ids[t], ids[j]] }
      return ids.map(id => R.chance(0.2) ? [0, MC("k" + id)] : [0, MD(id)])
    }
    const steps: any[] = [L("log"), st("f", op("markerField.make", {init: set(...draw())})),
      ...mount("xy", [op("markerField.ext", {of: $("f")}), G({markers: op("fn.markers", {field: $("f")})})]), st("e0", col(".cm-gutter")), st("l0", take())]
    const out: any[] = [[$("e0"), $("l0")]]
    for (let s = 1; s <= 4; s++) {
      steps.push(dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: op("markers.set", {of: draw()})})})), st("e" + s, col(".cm-gutter")), st("l" + s, take()))
      out.push([$("e" + s), $("l" + s)])
    }
    F(V("GutterElement.setMarkers.B2", "GutterElement.setMarkers.B3", "sameMarkers.B1", "GutterElement.update.B1", "UpdateContext.finish.B1"), "G.seeded.transitions." + i,
      steps, {steps: out}, {seed: SEED})
  }

  // =====================================================================================================
  // PANELS
  // =====================================================================================================
  const pc = (name: string, extra: any = {}) => st("c" + name, op("panel.ctor", {name, log: $("log"), ...extra}))
  const C = (name: string) => $("c" + name)
  const setP = (...names: string[]) => dispatch(rec({effects: op("panelList.effect", {of: $("pl"), ctors: names.map(C)})}))
  const layout = (view = "v") => op("panels.layout", {view: $(view)})
  const ekids = (view = "v") => op("editor.kids", {view: $(view)})

  F(V("showPanel.B1", "panelPlugin.B1", "panelPlugin.constructor.B1", "panelPlugin.update.B5", "panelPlugin.destroy.B1", "panelPlugin.provide.B1",
      "PanelGroup.syncDOM.B2", "getPanel.B1", "Panel.B1", "Panel.dom.B1", "Panel.mount.B1", "Panel.update.B1", "Panel.top.B1", "PanelGroup.constructor.B1",
      "PanelGroup.sync.B1", "PanelConstructor.B1"), "P.struct",
    [L("log"), pc("T1", {top: true}), pc("B1"), pc("T2", {top: true}), pc("never"),
     ...mount("a\nb", [op("ext.showPanel", {ctor: C("T1")}), op("ext.showPanel", {ctor: null}), op("ext.showPanel", {ctor: C("B1")}), op("ext.showPanel", {ctor: C("T2")})]),
     st("l0", take()), st("ek", ekids()), st("p", layout()), st("m", margins()), st("r", op("panels.rects", {view: $("v")})),
     st("g", op("list", {of: [op("getPanel", {view: $("v"), ctor: C("T1")}), op("getPanel", {view: $("v"), ctor: C("B1")}), op("getPanel", {view: $("v"), ctor: C("never")})]})),
     dispatch({changes: {from: 0, insert: "x"}}), st("l1", take()), destroy(), st("l2", take()), st("ek2", ekids())],
    {log: $("l0"), editorKids: $("ek"), panels: $("p"), margins: $("m"), rects: $("r"), getPanel: $("g"), sameInputUpdate: $("l1"), destroyLog: $("l2"), afterDestroy: $("ek2")})
  F(V("getPanel.B1"), "P.getPanel.noPlugin", [L("log"), pc("T1"), ...mount("a", []), st("g", op("getPanel", {view: $("v"), ctor: C("T1")}))], {getPanel: $("g")})
  F(V("showPanel.B1", "panelPlugin.provide.B1", "PanelGroup.syncDOM.B1"), "P.nullOnly",
    [...mount("a", [op("ext.showPanel", {ctor: null})]), st("m", margins()), st("ek", ekids())], {margins: $("m"), editorKids: $("ek")})
  F(V("panels.B1", "panelPlugin.provide.B1"), "P.panelsAlone",
    [L("log"), pc("T1"), st("top", op("page.container", {cls: "outer"})), ...mount("a", [op("ext.panels", {config: rec({topContainer: $("top")})})]),
     st("m", margins()), st("g", op("getPanel", {view: $("v"), ctor: C("T1")})), st("o", op("page.layout", {of: $("top")}))],
    {margins: $("m"), getPanel: $("g"), container: $("o")})

  // P.change: kept, new and removed panels, their order; the same constructor twice
  F(V("panelPlugin.update.B3", "panelPlugin.update.B7", "PanelGroup.syncDOM.B1", "PanelGroup.syncDOM.B3", "rm.B1", "Panel.destroy.B1", "panelPlugin.provide.B1",
      "Panel.mount.B1", "Panel.update.B1"), "P.change",
    [L("log"), L("sink"), pc("T1", {top: true}), pc("B1"), pc("B2"), pc("B3"), st("pl", op("panelList.make")),
     ...mount("a\nb", [op("panelList.ext", {of: $("pl")}), op("ext.exceptionSink", {log: $("sink")})]),
     setP("T1", "B1", "B2"), st("l0", take()), st("p0", layout()),
     setP("B2", "B3", "B1"), st("l1", take()), st("p1", layout()), st("ek1", ekids()),
     setP(), st("l2", take()), st("p2", layout()), st("ek2", ekids()), st("m2", margins()),
     setP("B1", "B1"), st("l3", take()), st("p3", layout()),
     dispatch({changes: {from: 0, insert: "y"}}), st("l4", take()), st("p4", layout()), st("e4", take("sink")),
     setP("B2"), st("l5", take()), st("p5", layout())],
    {open: [$("l0"), $("p0")], reorder: [$("l1"), $("p1"), $("ek1")], none: [$("l2"), $("p2"), $("ek2"), $("m2")], twice: [$("l3"), $("p3")],
     twiceNextUpdate: {log: $("l4"), panels: $("p4"), sink: $("e4")}, afterCrash: [$("l5"), $("p5")]})
  // the crash of the same constructor twice without a sink: console.error
  F(V("panelPlugin.update.B7"), "P.twice.console",
    [L("log"), L("con"), op("page.consoleError", {log: $("con")}), pc("B1"), st("pl", op("panelList.make")),
     ...mount("a", [op("panelList.ext", {of: $("pl")})]), setP("B1", "B1"), dispatch({selection: {anchor: 1}}), st("c", take("con")), st("l", take()), st("p", layout())],
    {console: $("c"), log: $("l"), panels: $("p")})

  // P.stale: the stored input is the constructor's (update.B4)
  F(V("panelPlugin.update.B4", "PanelGroup.syncDOM.B3"), "P.stale.changed",
    [L("log"), pc("B1"), st("pl", op("panelList.make")), ...mount("a\nb", [op("panelList.ext", {of: $("pl")})]), setP("B1"), st("x", take()),
     st("i1", op("dom.stray", {parent: find(".cm-panels-bottom")})), dispatch({selection: {anchor: 1}}), st("l1", take()), st("s1", op("dom.connected", {of: $("i1")})),
     setP(), setP("B1"), st("x2", take()),
     st("i2", op("dom.stray", {parent: find(".cm-panels-bottom")})), dispatch({selection: {anchor: 0}}), st("l2", take()), st("s2", op("dom.connected", {of: $("i2")})),
     st("i3", op("dom.stray", {parent: find(".cm-panels-bottom")})), dispatch({selection: {anchor: 1}}), st("l3", take()), st("s3", op("dom.connected", {of: $("i3")}))],
    {afterChange: [$("l1"), $("s1")], againLater: [$("l2"), $("s2")], third: [$("l3"), $("s3")]})
  F(V("panelPlugin.update.B4", "panelPlugin.update.B5"), "P.stale.static",
    [L("log"), pc("B1"), pc("T1", {top: true}), st("comp", op("compartment.make")),
     ...mount("a\nb", [op("compartment.of", {comp: $("comp"), ext: op("list", {of: []})}), op("ext.showPanel", {ctor: C("B1")})]), st("x", take()),
     st("i1", op("dom.stray", {parent: find(".cm-panels-bottom")})), dispatch({selection: {anchor: 1}}), st("l1", take()), st("s1", op("dom.connected", {of: $("i1")})),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.showPanel", {ctor: C("T1")})})})), st("l2", take()), st("p2", layout()),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("list", {of: []})})})), st("l3", take()), st("p3", layout()),
     st("i4", op("dom.stray", {parent: find(".cm-panels-bottom")})), dispatch({selection: {anchor: 0}}), st("l4", take()), st("s4", op("dom.connected", {of: $("i4")}))],
    {staticUpdate: [$("l1"), $("s1")], reconfAdds: [$("l2"), $("p2")], reconfBack: [$("l3"), $("p3")], afterBack: [$("l4"), $("s4")]})

  // P.top: a panel whose `top` changes
  for (const changed of [true, false]) {
    const steps: any[] = [L("log"), st("side", op("cell.make", {value: false})), pc("S", {topCell: $("side")}), pc("B1")]
    if (changed) steps.push(st("pl", op("panelList.make")), ...mount("a\nb", [op("panelList.ext", {of: $("pl")})]), setP("S"))
    else steps.push(...mount("a\nb", [op("ext.showPanel", {ctor: C("S")})]))
    steps.push(st("l0", take()), op("cell.set", {cell: $("side"), value: true}), dispatch({changes: {from: 0, insert: "x"}}), st("l1", take()), st("p1", layout()))
    if (changed) steps.push(setP("S", "B1"), st("l2", take()), st("p2", layout()))
    else steps.push(dispatch({selection: {anchor: 1}}), st("l2", take()), st("p2", layout()))
    steps.push(destroy(), st("l3", take()))
    F(V("panelPlugin.update.B6", "Panel.destroy.B1", "Panel.top.B1", "Panel.mount.B1", "Panel.dom.B1"), "P.top." + (changed ? "changedValue" : "staticValue"),
      steps, {open: $("l0"), sameValue: [$("l1"), $("p1")], next: [$("l2"), $("p2")], destroyLog: $("l3")})
  }

  // P.container: custom containers, theme classes, a container change (changed value; static value)
  F(V("PanelConfig.topContainer.B1", "PanelConfig.bottomContainer.B1", "panelPlugin.update.B1", "panelPlugin.update.B2", "PanelGroup.syncClasses.B1",
      "PanelGroup.constructor.B1", "panelPlugin.provide.B1", "Panel.mount.B1", "Panel.dom.B1", "Panel.destroy.B1", "panelPlugin.destroy.B1"), "P.container",
    [L("log"), pc("T1", {top: true}), pc("B1"), st("ot", op("page.container", {cls: "outer-top"})), st("ob", op("page.container", {cls: "outer-bot own"})),
     st("conf", op("compartment.make")), st("theme", op("compartment.make")), st("pl", op("panelList.make")),
     ...mount("a\nb", [op("compartment.of", {comp: $("conf"), ext: op("ext.panels", {config: rec({topContainer: $("ot"), bottomContainer: $("ob")})})}),
       op("compartment.of", {comp: $("theme"), ext: op("list", {of: []})}), op("panelList.ext", {of: $("pl")})]),
     st("tc0", op("dom.className", {of: $("ot")})), setP("T1", "B1"),
     st("l1", take()), st("tc1", op("dom.className", {of: $("ot")})), st("bc1", op("dom.className", {of: $("ob")})), st("tk1", op("page.layout", {of: $("ot")})),
     st("bk1", op("page.layout", {of: $("ob")})), st("ek1", ekids()), st("m1", margins()), st("th1", op("view.themeClasses", {view: $("v")})),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("theme"), ext: op("ext.theme", {spec: {".x": {color: "red"}}})})})),
     st("l2", take()), st("tc2", op("dom.className", {of: $("ot")})), st("bc2", op("dom.className", {of: $("ob")})), st("th2", op("view.themeClasses", {view: $("v")})),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("conf"), ext: op("list", {of: []})})})),
     st("l3", take()), st("tc3", op("dom.className", {of: $("ot")})), st("bc3", op("dom.className", {of: $("ob")})), st("tk3", op("page.layout", {of: $("ot")})),
     st("bk3", op("page.layout", {of: $("ob")})), st("p3", layout()), st("m3", margins()),
     dispatch({changes: {from: 0, insert: "x"}}), st("l4", take()), st("p4", layout()),
     setP("T1", "B1"), st("l5", take()), st("p5", layout()), st("m5", margins()),
     destroy(), st("l6", take()), st("tc6", op("dom.className", {of: $("ot")})), st("bc6", op("dom.className", {of: $("ob")}))],
    {beforePanels: $("tc0"), open: {log: $("l1"), top: $("tc1"), bot: $("bc1"), topKids: $("tk1"), botKids: $("bk1"), editorKids: $("ek1"), margins: $("m1"), themeClasses: $("th1")},
     themed: {log: $("l2"), top: $("tc2"), bot: $("bc2"), themeClasses: $("th2")},
     moved: {log: $("l3"), top: $("tc3"), bot: $("bc3"), topKids: $("tk3"), botKids: $("bk3"), panels: $("p3"), margins: $("m3")},
     nextUpdate: [$("l4"), $("p4")], sameCtorsNewArray: [$("l5"), $("p5"), $("m5")], destroyLog: $("l6"), afterDestroy: [$("tc6"), $("bc6")]})
  F(V("panelPlugin.update.B1", "Panel.update.B1", "getPanel.B1", "panelPlugin.destroy.B1", "Panel.destroy.B1"), "P.container.static",
    [L("log"), pc("B1"), st("ob", op("page.container", {cls: "outer-bot"})), st("conf", op("compartment.make")),
     ...mount("a\nb", [op("compartment.of", {comp: $("conf"), ext: op("ext.panels", {config: rec({bottomContainer: $("ob")})})}), op("ext.showPanel", {ctor: C("B1")})]),
     st("l0", take()), st("bk0", op("page.layout", {of: $("ob")})), st("p0", layout()),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("conf"), ext: op("list", {of: []})})})),
     st("l1", take()), st("bk1", op("page.layout", {of: $("ob")})), st("p1", layout()), st("m1", margins()), st("g1", op("getPanel", {view: $("v"), ctor: C("B1")})),
     st("bc1", op("dom.className", {of: $("ob")})),
     dispatch({changes: {from: 0, insert: "x"}}), st("l2", take()), st("p2", layout()), destroy(), st("l3", take())],
    {open: [$("l0"), $("bk0"), $("p0")], moved: {log: $("l1"), botKids: $("bk1"), panels: $("p1"), margins: $("m1"), getPanel: $("g1"), containerClass: $("bc1")},
     nextUpdate: [$("l2"), $("p2")], destroyLog: $("l3")})
  // into a container: from the editor's root to a custom container, with a static value
  F(V("panelPlugin.update.B1", "PanelGroup.syncClasses.B1", "PanelGroup.constructor.B1"), "P.container.intoStatic",
    [L("log"), pc("T1", {top: true}), st("ot", op("page.container", {cls: "outer"})), st("conf", op("compartment.make")),
     ...mount("a", [op("compartment.of", {comp: $("conf"), ext: op("list", {of: []})}), op("ext.showPanel", {ctor: C("T1")})]), st("l0", take()),
     dispatch(rec({effects: op("effect.reconfigure", {comp: $("conf"), ext: op("ext.panels", {config: rec({topContainer: $("ot")})})})})),
     st("l1", take()), st("p1", layout()), st("o1", op("page.layout", {of: $("ot")})), st("c1", op("dom.className", {of: $("ot")})), st("th", op("view.themeClasses", {view: $("v")}))],
    {open: $("l0"), moved: {log: $("l1"), panels: $("p1"), container: $("o1"), containerClass: $("c1"), themeClasses: $("th")}})

  F(V("panelConfig.combine.B1", "panels.B1"), "P.combine",
    [L("log"), pc("T1", {top: true}), pc("B1"), st("a", op("page.container", {cls: "a"})), st("b", op("page.container", {cls: "b"})),
     ...mount("a", [op("ext.panels"), op("ext.panels", {config: {bottomContainer: {js_undefined: true}}}), op("ext.panels", {config: rec({topContainer: $("a")})}),
       op("ext.panels", {config: rec({topContainer: $("b"), bottomContainer: $("b")})}), op("ext.showPanel", {ctor: C("T1")}), op("ext.showPanel", {ctor: C("B1")})]),
     st("la", op("page.layout", {of: $("a")})), st("lb", op("page.layout", {of: $("b")})),
     st("n", op("list", {of: [op("count", {of: op("ext.panels")}), op("count", {of: op("ext.panels", {config: {}})})]}))],
    {a: $("la"), b: $("lb"), lengths: $("n")})
  F(V("PanelGroup.syncDOM.B3"), "P.foreign",
    [L("log"), pc("B1"), pc("B2"), st("pl", op("panelList.make")), ...mount("a", [op("panelList.ext", {of: $("pl")})]), setP("B1", "B2"),
     st("i", op("dom.stray", {parent: find(".cm-panels-bottom"), first: true})), setP("B2", "B1"), st("p", layout()), st("c", op("dom.connected", {of: $("i")}))],
    {panels: $("p"), strayConnected: $("c")})
  F(V("Panel.B1"), "P.noHooks",
    [L("log"), pc("N", {noHooks: true}), st("pl", op("panelList.make")), ...mount("a", [op("panelList.ext", {of: $("pl")})]), setP("N"), st("p0", layout()),
     dispatch({changes: {from: 0, insert: "x"}}), setP(), st("p1", layout()), st("l", take())],
    {open: $("p0"), closed: $("p1"), log: $("l")})
  F(V("panelPlugin.update.B8"), "P.throw.update",
    [L("log"), L("sink"), pc("B1"), pc("B2"), st("bad", op("panel.throwing", {message: "bad panel"})), st("pl", op("panelList.make")),
     ...mount("a", [op("ext.exceptionSink", {log: $("sink")}), op("panelList.ext", {of: $("pl")})]), setP("B1"), st("x", take()),
     dispatch(rec({effects: op("panelList.effect", {of: $("pl"), ctors: [C("B1"), $("bad")]})})),
     st("e1", take("sink")), st("l1", take()), st("p1", layout()), st("g1", op("getPanel", {view: $("v"), ctor: C("B1")})), st("m1", margins()),
     setP("B2"), st("l2", take()), st("p2", layout())],
    {sink: $("e1"), log: $("l1"), panels: $("p1"), getPanel: $("g1"), margins: $("m1"), after: [$("l2"), $("p2")]})
  F(V("panelPlugin.update.B8"), "P.throw.create",
    [L("log"), L("sink"), pc("B1"), st("bad", op("panel.throwing", {message: "bad panel"})),
     ...mount("a", [op("ext.exceptionSink", {log: $("sink")}), op("ext.showPanel", {ctor: C("B1")}), op("ext.showPanel", {ctor: $("bad")})]),
     st("e", take("sink")), st("l", take()), st("p", layout()), destroy(), st("l2", take())], {sink: $("e"), log: $("l"), panels: $("p"), destroyLog: $("l2")})
  F(V("panelPlugin.update.B8"), "P.throw.console",
    [L("log"), L("con"), op("page.consoleError", {log: $("con")}), pc("B1"), st("bad", op("panel.throwing", {message: "bad panel"})), st("pl", op("panelList.make")),
     ...mount("a", [op("panelList.ext", {of: $("pl")})]), setP("B1"), dispatch(rec({effects: op("panelList.effect", {of: $("pl"), ctors: [$("bad")]})})),
     st("c", take("con")), st("l", take()), st("p", layout())], {console: $("c"), log: $("l"), panels: $("p")})

  // seeded: sequences of showPanel values
  for (let i = 0; i < 8; i++) {
    const pool = ["P1", "P2", "P3", "P4"], tops = pool.map(() => R.chance(0.4))
    const steps: any[] = [L("log"), ...pool.map((n, j) => pc(n, tops[j] ? {top: true} : {})), st("pl", op("panelList.make")), ...mount("a", [op("panelList.ext", {of: $("pl")})])]
    const out: any[] = []
    for (let s = 0; s < 5; s++) {
      const ids = pool.filter(() => R.chance(0.5))
      for (let j = ids.length - 1; j > 0; j--) { const t = R.int(j + 1); [ids[j], ids[t]] = [ids[t], ids[j]] }
      if (R.chance(0.3)) steps.push(dispatch({changes: {from: 0, insert: "x"}}), st("u" + s, take()))
      else steps.push(st("u" + s, op("list", {of: []})))
      steps.push(setP(...ids), st("l" + s, take()), st("p" + s, layout()))
      out.push([$("u" + s), $("l" + s), $("p" + s)])
    }
    steps.push(destroy(), st("ld", take()))
    F(V("panelPlugin.update.B3", "PanelGroup.sync.B1", "PanelGroup.syncDOM.B3", "Panel.destroy.B1", "panelPlugin.update.B4", "panelPlugin.destroy.B1"), "P.seeded." + i,
      steps, {steps: out, destroyLog: $("ld")}, {seed: SEED})
  }

  // =====================================================================================================
  // DIALOGS
  // =====================================================================================================
  const dlg = (config: any, as = "d", view = "v") => st(as, op("showDialog", {view: $(view), config}))
  const watch = (as = "w", d = "d") => st(as, op("dialog.watch", {of: $(d)}))
  const wstate = (w = "w") => op("dialog.state", {of: $(w)})
  const html = () => op("dialogs.html", {view: $("v")})
  const closeD = (d = "d") => dispatch(rec({effects: op("dialog.close", {of: $(d)})}))
  const base = (exts: any[] = []) => [L("tx"), ...mount("a\nb", [op("ext.txLog", {log: $("tx")}), ...exts])]

  // D.default: goto-line's shape, Enter in its input
  F(V("showDialog.B1", "createDialog.B2", "createDialog.B3", "createDialog.B4", "createDialog.B5", "createDialog.B6", "createDialog.B7", "createDialog.B8",
      "dialogField.B1", "showDialog.B2", "DialogConfig.top.B1"), "D.default",
    [...base(), dlg({label: "Name", input: {placeholder: "x", value: "abc"}, focus: true}), watch(), st("h0", html()), st("t0", take("tx")), st("sh", op("dialog.shape", {of: $("d")})),
     st("w0", wstate()), st("a0", op("page.active")), key("Enter"), st("w1", wstate()), st("t1", take("tx")), st("h1", html()), st("a1", op("page.active"))],
    {dom: $("h0"), txs: $("t0"), shape: $("sh"), result: $("w0"), active: $("a0"), afterEnter: {result: $("w1"), txs: $("t1"), dom: $("h1"), active: $("a1")}})
  F(V("showDialog.B1", "createDialog.B2", "createDialog.B7"), "D.gotoLine",
    [...base(), dlg({label: "Go to line", input: {type: "text", name: "line", value: "1"}, focus: true, submitLabel: "go", class: "cm-goto-line"}),
     st("h", html()), st("a", op("page.active")), st("g", op("getDialog", {view: $("v"), className: "cm-goto-line"}))], {dom: $("h"), active: $("a"), getDialog: $("g")},
    {note: "the config mirrors/cm6/search/src/goto-line.ts:21-27 passes"})

  // D.cancel: other key, Escape, the close button, the close effect, content's close callback
  F(V("createDialog.B5", "createDialog.B8"), "D.keys",
    [...base(), dlg({label: "L", input: {value: ""}, focus: true}), watch(), key("a"), st("w0", wstate()), st("val", op("dom.value", {of: find(".cm-dialog input")})),
     key("Escape"), st("w1", wstate()), st("t1", take("tx")), st("h1", html()), st("a1", op("page.active"))],
    {otherKey: {result: $("w0"), inputValue: $("val")}, escape: {result: $("w1"), txs: $("t1"), dom: $("h1"), active: $("a1")}})
  F(V("createDialog.B5", "createDialog.B8"), "D.keys.onButton",
    [...base(), dlg({label: "L"}), watch(), op("dom.focus", {of: find(".cm-dialog .cm-button")}), key("Enter"), st("w1", wstate()), st("t1", take("tx")), st("a1", op("page.active"))],
    {enter: {result: $("w1"), txs: $("t1"), active: $("a1")}})
  {
    const steps = [...base(), dlg({label: "L"}), watch()]
    const r = (await measure([...steps, st("r", op("dom.rect", {of: find(".cm-dialog-close")}))], {r: $("r")})).r
    const [x, y] = mid(r)
    F(V("createDialog.B6", "createDialog.B8"), "D.closeButton",
      [...steps, st("r", op("dom.rect", {of: find(".cm-dialog-close")})), press(x, y), press(x, y, "mouseReleased"), st("w1", wstate()), st("t1", take("tx")), st("h1", html())],
      {aimed: $("r"), result: $("w1"), txs: $("t1"), dom: $("h1")}, {aim: "the middle of the close button"})
    const r2 = (await measure([...steps, st("r", op("dom.rect", {of: find(".cm-dialog .cm-button")}))], {r: $("r")})).r
    const [x2, y2] = mid(r2)
    F(V("createDialog.B5", "showDialog.B2"), "D.submitButton",
      [...steps, st("r", op("dom.rect", {of: find(".cm-dialog .cm-button")})), press(x2, y2), press(x2, y2, "mouseReleased"), st("w1", wstate()), st("t1", take("tx")), st("h1", html())],
      {aimed: $("r"), result: $("w1"), txs: $("t1"), dom: $("h1")}, {aim: "the middle of the submit button"})
  }
  F(V("createDialog.B8", "dialogField.B1", "openDialogEffect.B1"), "D.closeEffect",
    [...base(), dlg({label: "L"}), watch(), closeD(), st("w0", wstate()), idle(), st("w1", wstate()), st("t1", take("tx")), st("h1", html()),
     closeD(), idle(), st("t2", take("tx")), st("h2", html())],
    {beforeMicrotasks: $("w0"), result: $("w1"), txs: $("t1"), dom: $("h1"), closeAgain: {txs: $("t2"), dom: $("h2")}})
  F(V("openDialogEffect.B1", "dialogField.B1"), "D.closeWithChange",
    [...base(), dlg({label: "L"}), watch(), dispatch(rec({changes: rec({from: 0, insert: "zz"}), effects: op("dialog.close", {of: $("d")})})), idle(), st("w1", wstate()),
     st("t1", take("tx")), st("h1", html()), st("doc", op("view.doc", {view: $("v")}))], {result: $("w1"), txs: $("t1"), dom: $("h1"), doc: $("doc")})
  F(V("createDialog.B1", "createDialog.B8"), "D.contentClose",
    [...base(), st("cell", op("cell.make", {value: null})), dlg(rec({content: op("fn.dialogContent", {mode: "formNoFields", cell: $("cell")})})), watch(), st("h0", html()),
     op("cell.call", {cell: $("cell")}), idle(), st("w1", wstate()), st("t1", take("tx")), st("h1", html()),
     op("cell.call", {cell: $("cell")}), idle(), st("t2", take("tx"))],
    {dom: $("h0"), result: $("w1"), txs: $("t1"), after: $("h1"), callAgain: $("t2")})

  // D.order: the caller's handler after the automatic close (queueMicrotask) or before it (the setTimeout fallback)
  for (const fallback of [false, true]) {
    F(V("showDialog.B2"), "D.callerCloses." + (fallback ? "fallback" : "microtask"),
      [...base(), L("rl"), ...(fallback ? [op("page.noMicrotask")] : []), dlg({label: "L", input: {}, focus: true}),
       op("dialog.onResult", {of: $("d"), view: $("v"), log: $("rl"), name: "caller", close: true, selection: {anchor: 1}}), st("x", take("tx")),
       key("Enter"), adv(20), st("t", take("tx")), st("r", take("rl")), st("h", html())],
      {txs: $("t"), handler: $("r"), dom: $("h")}, {note: "the caller's transaction is the one that sets the selection"})
  }
  F(V("showDialog.B2"), "D.fallback.timing",
    [...base(), op("page.noMicrotask"), dlg({label: "L", input: {}, focus: true}), watch(), st("x", take("tx")), key("Enter"),
     st("w0", wstate()), st("t0", take("tx")), adv(9), st("t9", take("tx")), adv(1), st("t10", take("tx")), st("h", html())],
    {result: $("w0"), afterKey: $("t0"), at9: $("t9"), at10: $("t10"), dom: $("h")})
  F(V("showDialog.B2", "createDialog.B8"), "D.handlerOrder",
    [...base(), L("rl"), dlg({label: "L", input: {}, focus: true}), op("dialog.onResult", {of: $("d"), view: $("v"), log: $("rl"), name: "first"}),
     op("dialog.onResult", {of: $("d"), view: $("v"), log: $("rl"), name: "second"}), st("x", take("tx")), key("Escape"), st("t", take("tx")), st("r", take("rl"))],
    {txs: $("t"), handlers: $("r")})

  // D.variants: labels, submit labels, class and top, input types and names
  const shot = (cfg: any, k: string) => [dlg(cfg, "d" + k), st("h" + k, html()), closeD("d" + k)]
  F(V("createDialog.B2", "createDialog.B3", "createDialog.B4", "createDialog.B6", "DialogConfig.top.B1"), "D.variants.labels",
    [...base(), ...shot({label: "Hi"}, "1"), ...shot({}, "2"), ...shot({input: {}}, "3"), ...shot({submitLabel: ""}, "4"), ...shot({submitLabel: "Go"}, "5"),
     ...shot({class: "a b", top: true}, "6"), ...shot({label: "\u{1D400}א é", submitLabel: "中"}, "7"), ...shot({top: false, class: ""}, "8")],
    {labelOnly: $("h1"), nothing: $("h2"), inputNoLabel: $("h3"), submitEmpty: $("h4"), submitLabel: $("h5"), clsTop: $("h6"), nonAscii: $("h7"), topFalseEmptyClass: $("h8")})
  {
    const types = ["text", "password", "number", "email", "tel", "url", "checkbox", "search", "EMAIL", "bogus", "Text", "date"]
    const steps: any[] = [...base()], out: any = {}
    types.forEach((t, i) => { steps.push(...shot({input: {type: t}}, "t" + i)); out[t] = $("ht" + i) })
    steps.push(...shot({input: {name: ""}}, "n0"), ...shot({input: {name: "q"}}, "n1"), ...shot({input: {value: "v"}, label: "lsp"}, "n2"))
    out.emptyName = $("hn0"); out.nameQ = $("hn1"); out.noType = $("hn2")
    F(V("createDialog.B2"), "D.variants.inputs", steps, out)
  }
  F(V("createDialog.B6"), "D.phrase", [...base([op("ext.phrases", {phrases: {close: "Fechar"}})]), dlg({label: "L"}), st("a", op("dom.attr", {of: find(".cm-dialog-close"), name: "aria-label"}))],
    {label: $("a")})
  F(V("DialogConfig.top.B1", "createDialog.B6"), "D.lspMessage",
    [...base(), dlg({label: "Server says hi", class: "cm-lsp-message cm-lsp-message-info", top: true}), st("h", html()), st("p", layout())], {dom: $("h"), panels: $("p")},
    {note: "the config lsp-client's messages pass (mirrors/cm6/lsp-client/src/client.ts:155-159)"})

  // D.order: several dialogs, newest first; getDialog
  F(V("getDialog.B1", "dialogField.B1", "DialogConfig.top.B1", "showDialog.B1"), "D.order",
    [...base(), st("g0", op("getDialog", {view: $("v"), className: "x"})), dlg({label: "one", class: "x one"}, "d1"), dlg({label: "two", class: "x two"}, "d2"),
     dlg({label: "three", class: "y", top: true}, "d3"), st("t", take("tx")), st("h", html()),
     st("g", op("list", {of: [op("getDialog", {view: $("v"), className: "x"}), op("getDialog", {view: $("v"), className: "one"}),
       op("getDialog", {view: $("v"), className: "z"}), op("getDialog", {view: $("v"), className: "x one"}), op("getDialog", {view: $("v"), className: "cm-dialog"})]})),
     closeD("d2"), st("g2", op("getDialog", {view: $("v"), className: "x"}))],
    {before: $("g0"), txs: $("t"), dom: $("h"), getDialog: $("g"), afterClose: $("g2")},
    {note: "getDialog classNames: x, one, z, \"x one\", cm-dialog"})

  // D.content: content returning null, two forms, a form as content
  F(V("createDialog.B1", "createDialog.B5"), "D.content.null",
    [...base(), dlg(rec({label: "fallback", content: op("fn.dialogContent", {mode: "null"})})), st("h", html())], {dom: $("h")})
  F(V("createDialog.B5"), "D.content.twoForms",
    [...base(), dlg(rec({content: op("fn.dialogContent", {mode: "twoForms"})}), "d"), watch(), op("dom.focus", {of: find(".f2 button")}), key("Enter"), st("w", wstate()), st("h", html())],
    {result: $("w"), dom: $("h")})
  F(V("createDialog.B5", "createDialog.B7"), "D.content.form",
    [...base(), dlg(rec({content: op("fn.dialogContent", {mode: "form"}), focus: true, label: "ignored", submitLabel: "ignored"})), watch(), st("h", html()), st("a", op("page.active")),
     key("Enter"), st("w", wstate())], {dom: $("h"), active: $("a"), result: $("w")})

  // D.focus: the focus target and its selection; where focus goes when the dialog finishes
  for (const [nm, cfg] of [["trueInput", {focus: true, input: {value: "hello"}}], ["trueNoInput", {focus: true}], ["selector", {focus: ".cm-button", input: {}}],
    ["absent", {input: {}}], ["selectorMiss", {focus: ".nothing", input: {}}], ["falseFocus", {focus: false, input: {}}], ["emptyString", {focus: "", input: {}}],
    ["trueEmptyForm", null], ["nonAsciiValue", {focus: true, input: {value: "\u{1D400}é"}}]] as [string, any][]) {
    const config = cfg ?? rec({focus: true, content: op("fn.dialogContent", {mode: "formNoFields"})})
    F(V("createDialog.B7"), "D.focus." + nm,
      [L("sink"), ...base([op("ext.exceptionSink", {log: $("sink")})]), op("view.focus", {view: $("v")}), st("a0", op("page.active")), dlg(config), st("a", op("page.active")),
       st("e", take("sink")), st("p", layout())], {before: $("a0"), active: $("a"), sink: $("e"), panels: $("p")})
  }
  // done() moves the focus to the editor only when the focus is inside the dialog: the content's close callback called
  // with the focus outside the editor, then with the focus in the dialog's input
  for (const inside of [false, true]) {
    F(V("createDialog.B8", "createDialog.B1"), "D.focus.done." + (inside ? "inside" : "outside"),
      [...base(), st("out", op("page.input")), st("cell", op("cell.make", {value: null})),
       dlg(rec({content: op("fn.dialogContent", {mode: "form", cell: $("cell")}), focus: true})), watch(),
       ...(inside ? [] : [op("dom.focus", {of: $("out")})]), st("a0", op("page.active")), op("cell.call", {cell: $("cell")}), idle(),
       st("a1", op("page.active")), st("w", wstate()), st("h", html())],
      {beforeClose: $("a0"), afterClose: $("a1"), result: $("w"), dom: $("h")})
  }
  {
    // the close button pressed while the focus is outside the editor: the press itself focuses the button
    const steps = [...base(), st("out", op("page.input")), dlg({input: {}}), watch()]
    const r = (await measure([...steps, st("r", op("dom.rect", {of: find(".cm-dialog-close")}))], {r: $("r")})).r
    const [x, y] = mid(r)
    F(V("createDialog.B8"), "D.focus.buttonWithOutsideFocus",
      [...steps, op("dom.focus", {of: $("out")}), st("r", op("dom.rect", {of: find(".cm-dialog-close")})), press(x, y), press(x, y, "mouseReleased"),
       st("a", op("page.active")), st("w", wstate())], {aimed: $("r"), active: $("a"), result: $("w")}, {aim: "the middle of the close button"})
  }

  // D.crash: a focus selector or an input attribute name the DOM rejects
  F(V("createDialog.B9"), "D.badSelector",
    [L("sink"), ...base([op("ext.exceptionSink", {log: $("sink")})]), dlg({label: "first"}, "d0"), watch("w0", "d0"),
     st("r", op("try", {mode: "okOrError", steps: [dlg({focus: "[[bad", input: {}}, "d1")]})), idle(), st("e", take("sink")), st("h", html()), st("w", wstate("w0")),
     dlg({label: "after"}, "d2"), st("h2", html()), st("t", take("tx"))],
    {thrown: $("r"), sink: $("e"), dom: $("h"), firstResult: $("w"), after: $("h2"), txs: $("t")})
  F(V("createDialog.B9"), "D.badAttribute",
    [L("sink"), ...base([op("ext.exceptionSink", {log: $("sink")})]), st("r", op("try", {mode: "okOrError", steps: [dlg({input: {"bad name": "x"}}, "d1")]})),
     st("e", take("sink")), st("h", html())], {thrown: $("r"), sink: $("e"), dom: $("h")})
  F(V("createDialog.B9"), "D.badSelector.console",
    [L("con"), op("page.consoleError", {log: $("con")}), ...base(), dlg({focus: "[[bad"}), st("c", take("con")), st("h", html())], {console: $("c"), dom: $("h")})

  // D.reconfigure: a reconfiguration drops the appended dialog field while a result is pending (dialog.ts:59)
  F(V("showDialog.B2", "showDialog.B1", "createDialog.B8"), "D.reconfigure.microtask",
    [L("err"), op("page.errors", {log: $("err")}), ...base(), dlg({label: "L"}), watch(), st("x", take("tx")),
     dispatch(rec({effects: op("effect.reconfigureAll", {ext: op("list", {of: [op("ext.txLog", {log: $("tx")})]})})})), idle(),
     st("w", wstate()), st("h", html()), st("t", take("tx")), st("e", take("err")), st("g", op("getDialog", {view: $("v"), className: "cm-dialog"})),
     dlg({label: "L2"}, "d2"), st("t2", take("tx")), st("h2", html())],
    {result: $("w"), dom: $("h"), txs: $("t"), errors: $("e"), getDialog: $("g"), again: {txs: $("t2"), dom: $("h2")}})
  F(V("showDialog.B2"), "D.reconfigure.fallbackCaught",
    [L("err"), op("page.errors", {log: $("err")}), ...base(), op("page.noMicrotask"), dlg({label: "L"}), watch(),
     dispatch(rec({effects: op("effect.reconfigureAll", {ext: op("list", {of: []})})})), idle(), st("w", wstate()),
     st("r", op("capture", {do: adv(10)})), st("e", take("err"))],
    {result: $("w"), advance: $("r"), errors: $("e")})
  F(V("showDialog.B2"), "D.reconfigure.fallbackUncaught",
    [...base(), op("page.noMicrotask"), dlg({label: "L"}), dispatch(rec({effects: op("effect.reconfigureAll", {ext: op("list", {of: []})})})), idle(), adv(10)],
    {}, {note: "the program ends in the throw of the queued check: the output is the error"})
  F(V("createDialog.B8", "showDialog.B2"), "D.destroy",
    [L("err"), op("page.errors", {log: $("err")}), ...base(), dlg({label: "L"}), watch(), st("x", take("tx")), destroy(), idle(), st("w", wstate()),
     st("t", take("tx")), st("e", take("err"))], {result: $("w"), txs: $("t"), errors: $("e")})
  // a second dialog in a state that has the field: openDialogEffect
  F(V("showDialog.B1", "openDialogEffect.B1", "dialogField.B1"), "D.second",
    [...base(), dlg({label: "a"}, "d1"), dlg({label: "b"}, "d2"), st("t", take("tx")), closeD("d1"), closeD("d2"), dlg({label: "c"}, "d3"), st("t2", take("tx")), st("h", html())],
    {txs: $("t"), afterClosingBoth: $("t2"), dom: $("h")})

  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
