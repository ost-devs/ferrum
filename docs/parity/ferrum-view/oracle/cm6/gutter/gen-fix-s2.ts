// Second sample fix generator of chunk `gutter` (ferrum-view) (docs/parity/ferrum-view/cards/spec-auditor.md "gutter,
// second sample"): the fixtures of the cases the second sample's verifiers ran and no fixture of the chunk recorded
// (docs/parity/ferrum-view/raw/verify-drawn-2.jsonl:3, :8, :9, :14, :15, :22, :29, :35, :37, :53, :60, :67): a marker
// that moves to another line and three elements removed in one sync; gutters({fixed: true}) alone; the first update
// after the mount and the detach threshold at its edge; the after-container's min-height after a geometry change;
// heightChanged alone and viewportChanged alone; a marker at the from of a block widget before a line and at the from
// of a block replacement; a spacer replaced by an equal marker; gutterWidgetClass's order; a dialog's label with a
// content callback; an input attribute map with the key nodeType. It appends to
// docs/parity/ferrum-view/fixtures/gutter.jsonl after gen-mut.ts's F0250 (fixtureWriter(path, false), ids from F0251);
// oracle/cm6/order.json runs it after gen-mut.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/gutter/gen-fix-s2.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added ext.updateFlags,
// view.requestMeasure, view.element, dom.style, scroll.observe, scroll.mutations and fn.updateSpacer's `equal`), run
// in the page of tools/cm6/browser.ts (linux), each program in a fresh document and realm.
//
// Seed: 20261230 (rng of @harness/lib); the cases are fixed, no case draws from it. Count: the cases below, in order
// (22 fixtures).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a marker set emptied in one update (three elements removed); a dialog content callback that returns
//     null;
//   single element / many: one marker moved; three markers; two gutterWidgetClass providers and one returning null;
//   equal and duplicate elements, the same object reused: a spacer replaced by a different object equal by eq;
//   adjacent, overlapping, nested: a block widget before a line and the line's text block in one composite block; a
//     block replacement starting at a line start;
//   boundaries: the detach threshold's edge, an overlap of exactly 0.8 times the new viewport's length (no detach)
//     and one position under it (detach); the first update after the mount;
//   consumer and extreme values: an input attribute map whose key is nodeType (crelt's duck test,
//     mirrors/marijn/crelt/index.js:5); the label beside a content callback (goto-line's and rename's dialogs pass a
//     label and an input, mirrors/cm6/search/src/goto-line.ts:23-24, mirrors/cm6/lsp-client/src/rename.ts:33-34);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral variants of each case whose output holds
//     positions of a document (the astral threshold documents mix in one ASCII letter so that the overlap meets 0.8
//     exactly: with astral letters only every length change is even, docs/parity/ferrum-view/oracle/cm6/gutter
//     gen-fix-s2.ts `edgeDoc`); the dialog, spacer and fixed cases hold no position of their output;
//   100 times the typical size: not applicable (gen-s4.ts's G.viewport.huge holds the large document).
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/gutter.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 251
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "gutter") ITEM[r.id] = r.item_id }
const V = (...xs: string[]) => xs.map(x => "view." + x)

// --- program builders (as gen-mut.ts)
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
const MD = (id: string, log = "log") => op("marker.dom", {id, log: $(log)})
const set = (...rs: any[][]) => op("markers.set", {of: rs})
const fnSet = (s: any) => op("fn.markers", {set: s})
const G = (config: any) => op("ext.gutter", {config: rec(config)})
const sink = () => op("ext.exceptionSink", {log: $("sink")})
const vp = (view = "v") => op("view.viewport", {view: $(view)})
const html = () => op("dialogs.html", {view: $("v")})

// --- documents: line i (1-based) of n lines joined by "\n", and the UTF-16 start and length of each line
type Variant = {name: string, line: (i: number) => string}
const A1 = "\u{1D400}"
const VARIANTS: Record<string, Variant> = {
  ascii: {name: "ascii", line: i => "l" + i},
  astral: {name: "astral", line: i => A1 + i},
}
const docOf = (v: Variant, n: number) => {
  const lines = Array.from({length: n}, (_, i) => v.line(i + 1)), starts: number[] = []
  let pos = 0
  for (const l of lines) { starts.push(pos); pos += l.length + 1 }
  return {doc: lines.join("\n"), starts, lens: lines.map(l => l.length)}
}
// The detach threshold's documents: 300 lines in a 200 px editor. Lines 1-36 hold 6 letters, the rest 2; line 10
// gets `l10` more and line 40 `l40` more. The mount's viewport ends after line 36; scrolling to 380 px gives a viewport
// from line 3's start, so the overlap is line 3 to line 36 and the new viewport's length grows by line 40's addition
// alone. Values found by runs of the same program that this generator does not record: ascii, line 10 + 15 letters,
// overlap 252 of 315 (exactly 0.8: no detach), + 14 letters, 251 of 314 (detach); astral, line 10 + one astral letter
// and one "a" (3 units) and line 40 + 3 astral letters (6 units), 444 of 555 (exactly 0.8), + 4 astral letters, 444
// of 557 (detach).
const edgeDoc = (ch: string, l10: string, l40: string) =>
  Array.from({length: 300}, (_, i) => i == 9 ? ch.repeat(6) + l10 : i == 39 ? ch.repeat(2) + l40 : i < 36 ? ch.repeat(6) : ch.repeat(2)).join("\n")

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "gutter"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let next = FIRST_ID
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-fix-s2: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine}
    write(ITEM[behaviors[0]], behaviors, input, b.run(input), "F" + String(next++).padStart(4, "0"))
  }

  // G.elements.moved (verify-drawn-2.jsonl:3, :35): marker a moves from line 1 to line 3 and keeps its element and drawn
  // node (no toDOM, no destroy: elements are matched to lines by index); then x, y, z on lines 1-3; then the set is
  // emptied and finish removes the three elements from the end (destroy z, y, x)
  for (const vn of ["ascii", "astral"]) {
    const {doc, starts} = docOf(VARIANTS[vn], 3)
    F(V("UpdateContext.addElement.B1", "UpdateContext.finish.B1"), "G.elements.moved." + vn,
      [L("log"), st("f", op("markerField.make", {init: set([starts[0], MD("a")])})),
       ...mount(doc, [op("markerField.ext", {of: $("f")}), G({class: "gm", markers: op("fn.markers", {field: $("f")})})]),
       st("s0", snap()), st("l0", take()),
       dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set([starts[2], MD("a")])})})), st("s1", snap()), st("l1", take()),
       dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set([starts[0], MD("x")], [starts[1], MD("y")], [starts[2], MD("z")])})})),
       st("s2", snap()), st("l2", take()),
       dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set()})})), st("s3", snap()), st("l3", take())],
      {mounted: {snap: $("s0"), log: $("l0")}, moved: {snap: $("s1"), log: $("l1")}, three: {snap: $("s2"), log: $("l2")}, emptied: {snap: $("s3"), log: $("l3")}},
      {variant: vn})
  }

  // G.fixed.true (verify-drawn-2.jsonl:8): gutters({fixed: true}) with lineNumbers and no other gutters config: the
  // container is sticky and coveredMargins gives the before-container's right edge
  F(V("gutters.B1"), "G.fixed.true",
    [...mount("l1\nl2", [op("ext.lineNumbers"), op("ext.gutters", {config: rec({fixed: true})})]), st("s", snap()), st("m", op("margins", {view: $("v")}))],
    {snap: $("s"), margins: $("m")})

  // G.detach.edge (verify-drawn-2.jsonl:9, :14): a before and an after gutter on a 300-line document; a replacement
  // inside line 1 (the first update after the mount, viewport unchanged: no detach, so prevViewport started as the
  // mount's viewport), then a scroll to 380 px whose overlap with the previous viewport is exactly 0.8 times the new
  // viewport's length ("at": no detach, the comparison is strict) or one unit or two under it ("below": the containers
  // are removed and put back). scroll.mutations lists the scroller's children removed and added.
  const edges: [string, string, string, string, string][] = [
    ["ascii", "at", "a", "a".repeat(15), ""], ["ascii", "below", "a", "a".repeat(14), ""],
    ["astral", "at", A1, A1 + "a", A1.repeat(3)], ["astral", "below", A1, A1 + "a", A1.repeat(4)],
  ]
  for (const [vn, side, ch, l10, l40] of edges)
    F(V("gutterView.update.B1", "gutterView.constructor.B1"), "G.detach.edge." + vn + "." + side,
      [...mount(edgeDoc(ch, l10, l40), [op("ext.theme", {spec: {"&": {height: "200px"}}}), G({class: "gb", renderEmptyElements: true}),
        G({class: "ga", side: "after", renderEmptyElements: true})]),
       st("vp0", vp()), st("o", op("scroll.observe", {view: $("v")})),
       dispatch({changes: {from: 0, to: ch.length, insert: "c"}}), adv(100), st("m1", op("scroll.mutations", {of: $("o")})), st("vp1", vp()),
       op("view.scrollTop", {view: $("v"), top: 380}), idle(), adv(100), st("m2", op("scroll.mutations", {of: $("o")})), st("vp2", vp()),
       st("k", op("scroll.kids", {view: $("v")}))],
      {mounted: $("vp0"), edited: {viewport: $("vp1"), mutations: $("m1")}, scrolled: {viewport: $("vp2"), mutations: $("m2")}, scrollKids: $("k")},
      {variant: vn, note: "line 10 and line 40 hold the letters of edgeDoc; the first edit replaces line 1's first letter by c"})

  // G.minHeight.after (verify-drawn-2.jsonl:15): a before and an after gutter; two lines appended at the end (a
  // geometry change): both containers' min-height follow the content height
  for (const vn of ["ascii", "astral"]) {
    const {doc} = docOf(VARIANTS[vn], 2), more = "\n" + VARIANTS[vn].line(3) + "\n" + VARIANTS[vn].line(4)
    F(V("gutterView.update.B2"), "G.minHeight.after." + vn,
      [...mount(doc, [G({class: "gb", renderEmptyElements: true}), G({class: "ga", side: "after", renderEmptyElements: true})]),
       st("h0", op("view.contentHeight", {view: $("v")})), st("m0", op("gutters.minHeight", {view: $("v")})),
       dispatch({changes: {from: doc.length, insert: more}}), adv(100),
       st("h1", op("view.contentHeight", {view: $("v")})), st("m1", op("gutters.minHeight", {view: $("v")}))],
      {mounted: {contentHeight: $("h0"), minHeight: $("m0")}, grown: {contentHeight: $("h1"), minHeight: $("m1")}}, {variant: vn})
  }

  // G.triggers.heightOnly (verify-drawn-2.jsonl:22): a wrapped line in an editor narrowed to 250 px: the measure's
  // update has heightChanged alone of the three (no document or viewport change) and resyncs (lineMarker called for
  // every line)
  for (const vn of ["ascii", "astral"]) {
    const word = vn == "ascii" ? "word " : A1 + "ord "
    const doc = "a\n" + word.repeat(40) + "\nb"
    F(V("gutterView.updateGutters.B1"), "G.triggers.heightOnly." + vn,
      [L("calls"), L("up"),
       ...mount(doc, [op("ext.lineWrapping"), G({lineMarker: op("fn.lineMarker", {log: $("calls"), result: "none"})}), op("ext.updateFlags", {log: $("up")})]),
       st("c0", take("calls")), st("u0", take("up")),
       st("e", op("view.element", {view: $("v")})), op("dom.style", {of: $("e"), prop: "width", value: "250px"}),
       op("view.requestMeasure", {view: $("v")}), adv(100), adv(100),
       st("c1", take("calls")), st("u1", take("up"))],
      {mounted: {calls: $("c0"), updates: $("u0")}, narrowed: {calls: $("c1"), updates: $("u1")}}, {variant: vn})
  }

  // G.triggers.viewportOnly (verify-drawn-2.jsonl:22): a 300-line document scrolled to 2000 px and back to the top, so
  // that the lines of both places are measured ("warm"), then scrolled to 2000 px again: that scroll's update has
  // viewportChanged alone of the three and resyncs (lineMarker called for every line of the new viewport)
  for (const vn of ["ascii", "astral"]) {
    const {doc} = docOf(VARIANTS[vn], 300)
    F(V("gutterView.updateGutters.B1"), "G.triggers.viewportOnly." + vn,
      [L("calls"), L("up"),
       ...mount(doc, [op("ext.theme", {spec: {"&": {height: "200px"}}}), G({lineMarker: op("fn.lineMarker", {log: $("calls"), result: "none"})}),
         op("ext.updateFlags", {log: $("up")})]),
       st("c0", take("calls")), st("u0", take("up")), st("vp0", vp()),
       op("view.scrollTop", {view: $("v"), top: 2000}), idle(), adv(100), op("view.scrollTop", {view: $("v"), top: 0}), idle(), adv(100),
       st("c1", take("calls")), st("u1", take("up")), st("vp1", vp()),
       op("view.scrollTop", {view: $("v"), top: 2000}), idle(), adv(100),
       st("c2", take("calls")), st("u2", take("up")), st("vp2", vp())],
      {mounted: {updates: $("u0"), viewport: $("vp0")}, warm: {updates: $("u1"), viewport: $("vp1")},
       scrolled: {calls: $("c2"), updates: $("u2"), viewport: $("vp2")}}, {variant: vn})
  }

  // G.widget.markerAtFrom (verify-drawn-2.jsonl:29): a marker at line 2's start where a block widget with side -1 sits:
  // the composite block's text part gets line() and draws the marker; a marker at the from of a block replacement of
  // line 2 (a WidgetRange block) is not drawn
  for (const vn of ["ascii", "astral"]) {
    const {doc, starts, lens} = docOf(VARIANTS[vn], 3)
    for (const [kind, blocks] of [["before", {widgets: [[starts[1], "WB", 20, -1]]}], ["replace", {replaces: [[starts[1], starts[1] + lens[1], "WR", 20]]}]] as const)
      F(V("advanceCursor.B1"), "G.widget.markerAtFrom." + kind + "." + vn,
        [L("log"), ...mount(doc, [op("ext.blocks", blocks), G({class: "gm", markers: fnSet(set([starts[1], MD("m2")]))})]),
         st("s", snap()), st("b", op("view.lineBlocks", {view: $("v")})), st("l", take())],
        {snap: $("s"), blocks: $("b"), log: $("l")}, {variant: vn})
  }

  // G.spacer.equal (verify-drawn-2.jsonl:37): updateSpacer returns, on each document change, a new marker equal by eq
  // to the spacer's (another object, same id): the spacer element keeps its node, no toDOM and no destroy
  F(V("SingleGutterView.update.B1"), "G.spacer.equal",
    [L("log"), L("log2"), L("ul"),
     ...mount("a\nb", [G({class: "gs", initialSpacer: op("fn.initialSpacer", {marker: MD("sp0")}),
       updateSpacer: op("fn.updateSpacer", {log: $("ul"), prefix: "sp", markerLog: $("log2"), equal: true})})]),
     st("s0", snap()), st("l0", take()), st("u0", take("ul")),
     dispatch({changes: {from: 0, insert: "z"}}), st("s1", snap()), st("l1", take()), st("m1", take("log2")), st("u1", take("ul")),
     dispatch({changes: {from: 0, insert: "y"}}), st("s2", snap()), st("l2", take()), st("m2", take("log2")), st("u2", take("ul"))],
    {mounted: {snap: $("s0"), log: $("l0"), updateSpacer: $("u0")},
     first: {snap: $("s1"), log: $("l1"), newMarkerLog: $("m1"), updateSpacer: $("u1")},
     second: {snap: $("s2"), log: $("l2"), newMarkerLog: $("m2"), updateSpacer: $("u2")}})

  // G.widgetClass.order (verify-drawn-2.jsonl:53): a gutter whose widgetMarker gives a class marker "own", and three
  // gutterWidgetClass providers giving c1, null and c2: the element's class is own, c1, c2 in that order
  for (const vn of ["ascii", "astral"]) {
    const {doc, starts} = docOf(VARIANTS[vn], 2)
    F(V("gutterWidgetClass.B1"), "G.widgetClass.order." + vn,
      [...mount(doc, [op("ext.blocks", {widgets: [[starts[1], "W", 20, 1]]}), G({class: "g", widgetMarker: op("fn.widgetClass", {cls: "own"})}),
        op("ext.gutterWidgetClass", {fn: op("fn.widgetClass", {cls: "c1"})}), op("ext.gutterWidgetClass", {fn: op("fn.widgetClass", {for: ["none"], cls: "x"})}),
        op("ext.gutterWidgetClass", {fn: op("fn.widgetClass", {cls: "c2"})})]),
       st("s", snap()), st("b", op("view.lineBlocks", {view: $("v")}))],
      {snap: $("s"), blocks: $("b")}, {variant: vn})
  }

  // D.label.content (verify-drawn-2.jsonl:60): a label beside a content callback that returns a form (the label is
  // not drawn) and beside one that returns null (the default form, label included, is drawn)
  F(V("createDialog.B3", "createDialog.B1"), "D.label.content",
    [...mount("a\nb", []),
     st("d1", op("showDialog", {view: $("v"), config: rec({label: "LBL", content: op("fn.dialogContent", {mode: "form"})})})), st("h1", html()),
     dispatch(rec({effects: op("dialog.close", {of: $("d1")})})),
     st("d2", op("showDialog", {view: $("v"), config: rec({label: "LBL", content: op("fn.dialogContent", {mode: "null"})})})), st("h2", html())],
    {contentForm: $("h1"), contentNull: $("h2")})

  // D.input.nodeType (verify-drawn-2.jsonl:67): an input attribute map with the key nodeType: crelt takes it for a
  // node and appendChild rejects it; the panel plugin crashes, showDialog's caller sees nothing thrown, no dialog is
  // drawn and the result stays pending
  F(V("createDialog.B2", "createDialog.B9"), "D.input.nodeType",
    [L("sink"), L("err"), op("page.errors", {log: $("err")}), ...mount("a\nb", [sink()]),
     st("r", op("try", {mode: "okOrError", steps: [st("d", op("showDialog", {view: $("v"), config: {label: "N", input: {nodeType: "x", value: "v"}}}))]})),
     st("w", op("dialog.watch", {of: $("d")})), idle(), adv(100), idle(),
     st("e", take("sink")), st("er", take("err")), st("h", html()), st("ws", op("dialog.state", {of: $("w")}))],
    {thrown: $("r"), sink: $("e"), errors: $("er"), dom: $("h"), result: $("ws")})

  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
