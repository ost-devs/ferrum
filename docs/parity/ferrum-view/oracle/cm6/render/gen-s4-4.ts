// S4 generator of chunk `render` (ferrum-view), part 4 (docs/parity/ferrum-view/cards/spec-auditor.md "render matcher,
// part 4"): the fixtures the matcher added to settle the entries of docs/parity/ferrum-view/raw/render-blind.jsonl that
// the pairing (tools/blind_pair.py) printed with a `cm6` in docview.ts, and to reach the coverage sites of docview.ts
// that no earlier fixture reached (docview.ts:77, the composition read at the main selection head; docview.ts:388-390,
// a character with several client rectangles or none; docview.ts:559-568, the visual viewport's branch of
// DocView.scrollIntoView, under page.visualViewport). It appends to docs/parity/ferrum-view/fixtures/render.jsonl after
// gen-s4-3.ts's F0899 (fixtureWriter(path, false), ids from F0900); oracle/cm6/order.json runs it after gen-s4-3.ts.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-s4-4.ts
// Each fixture is a program of interp.ts (its header documents every op; the ops this part added are under "S4,
// render matcher part 4"), run in the page of tools/cm6/browser.ts, each program in a fresh document and realm, on the
// page of the input's `platform` (linux when absent; android for the EditContext arm of DocView.update,
// docview.ts:73; ios and gecko for the platform arms of docview.ts:94 and :142, the flags read once at module load,
// mirrors/cm6/view/src/browser.ts).
//
// Seed: none: every case is fixed (no draw from rng). Variants: "ascii" and "astral" where an input or output holds a
// position (the astral document puts a first line holding U+1D400 before the case's lines, moving every position by
// 3); S4d.clusterSplit measures multi-code-point clusters (e + U+0301, U+1F44D U+1F3FD) cut by a mark.
// Count: printed at the end of the run (the cases times their variants and platforms).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an update with no changed range after a foreign mutation (S4d.foreignMutation), a block widget
//     element with no child (S4d.widerNoRect), a character with no client rectangle (S4d.hiddenText);
//   single element / many: one line decoration and one widget replaced (S4d.lineDeco); one and two block gaps
//     (S4d.observerGaps);
//   equal and duplicate elements: an equal line decoration and an eq widget at another side (S4d.lineDeco);
//   adjacent, overlapping, nested: a selection viewport adjacent to the main one (S4d.gapEdges), a block wrapper over
//     the block gaps (S4d.observerGaps), a mark cutting a cluster (S4d.clusterSplit);
//   boundaries: the viewport at 0 and at the document's end (S4d.gapEdges), the visual viewport's 1 px tolerance
//     (S4d.visualViewportTolerance), a rectangle above and below the visual viewport (S4d.visualViewport*);
//   consumer and extreme values: a composition in progress (S4d.compose*), an unfocused and a focused view
//     (S4d.forceSelection*), a transform scale (S4d.syncHeight scaled);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the ascii and astral variants, clusters in S4d.clusterSplit,
//     U+00AD in S4d.softHyphen; the line breaks are crossed by gen-2.ts (TB.lineBreaks.*), which no code these cases
//     reach turns on;
//   100 times the typical size: the 1000-line documents of S4d.gapEdges, S4d.observerGaps and S4d.visualViewport*.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"

const FIXTURES = "docs/parity/ferrum-view/fixtures/render.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 900
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "render") ITEM[r.id] = r.item_id }
/** "DocView.update.B1" -> "view.DocView.update.render.B1" */
const V = (...xs: string[]) => xs.map(x => { const i = x.lastIndexOf(".B"); return `view.${x.slice(0, i)}.render${x.slice(i)}` })

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const adv = (ms = 100) => op("clock.advance", {ms})
const take = (log: string) => op("log.take", {of: $(log)})
const rec = (o: any) => op("record", {of: o})
const item = (of: any, index: any) => op("item", {of, index})
const add = (a: any, b: any) => op("num.add", {a, b})
const vw = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const dvo = (name: string, extra: any = {}) => op("docView." + name, {view: vw, ...extra})
const dispatch = (spec: any) => op("view.dispatch", {view: vw, spec})
const measure = () => [op("view.requestMeasure", {view: vw}), adv()]
const scrollTo = (top: number) => [op("view.setScroll", {view: vw, top}), ...measure()]
const theme = (spec: any) => op("ext.theme", {spec})
const scroller = (h: number) => theme({"&": {height: h + "px"}, ".cm-scroller": {overflow: "auto"}})
const wg = (name: string, extra: any = {}) => op("widget.make", {log: $("log"), cls: "inline", name, ...extra})
const blockW = (name: string, style: string) => op("widget.make", {log: $("log"), cls: "block", name, tag: "div", style})
const dr = (d: any, from: number, to?: number) => op("deco.range", to === undefined ? {of: d, from} : {of: d, from, to})
const mk = (from: number, to: number, spec: any) => dr(op("deco.mark", {spec}), from, to)
const wd = (pos: number, w: any, side: number, block = false) => dr(op("deco.widget", block ? {widget: w, side, block} : {widget: w, side}), pos)
const ln = (pos: number, spec: any) => dr(op("deco.line", {spec}), pos)
const decos = (ranges: any[]) => op("ext.decorations", {ranges})
const fieldSet = (ranges: any[]) => dispatch(rec({effects: op("decoField.set", {of: $("fld"), ranges})}))
const wraps = (ranges: any[]) => op("ext.facet", {facet: "blockWrappers", value: op("wrapper.set", {of: ranges, sort: true})})
const wrap = (tagName: string, from: number, to: number, extra: any = {}) =>
  op("wrapper.range", {of: op("wrapper.create", {spec: {tagName, ...extra}}), from, to})
const W300 = [scroller(200), theme({"&": {width: "300px"}})]
const A = "\u{1D400}"
const pre = (v: string) => v == "astral" ? A + "\n" : ""
const sh = (v: string) => (n: number) => v == "astral" ? n + 3 : n
const ln0 = (v: string) => v == "astral" ? 1 : 0
/** The 1000-line document ("line\n" x 999 + "end"), after the variant's first line, built in the page. */
const bigDoc = (v: string) => op("concat", {of: [pre(v), op("str.repeat", {text: "line\n", count: 999}), "end"]})
const mount = (doc: any, extensions: any[] = []) => [st("v", op("view.mount", {doc, extensions})), adv()]

type Case = {name: string, behaviors: string[], platforms?: string[], variants?: string[], steps: (v: string) => any[]}
export const cases: Case[] = []
const C = (c: Case) => cases.push(c)
const HIDDEN = ["v", "log", "t", "fld", "snap", "watch", "calls", "sel"]
export const outOf = (steps: any[]) => Object.fromEntries(steps.filter(s => s && s.as && !HIDDEN.includes(s.as)).map(s => [s.as, $(s.as)]))
const AA = ["ascii", "astral"]

// ---- docview.ts:647 through RangeSet.compare: a line decoration is a point value (LineDecoration.point true,
// decoration.ts:309), compared with LineDecoration.eq (decoration.ts:311); a widget eq to the old one at another side
// differs through PointDecoration.eq (decoration.ts:346-350)
C({name: "S4d.lineDeco", variants: AA, behaviors: V("DecorationComparator.comparePoint.B2", "DecorationComparator.comparePoint.B1"), steps: v => {
  const p = sh(v)
  return [
    L(), L("calls"),
    st("fld", op("decoField.make", {init: [ln(p(3), {class: "x"})]})),
    ...mount(pre(v) + "ab\ncd\nef", [op("decoField.ext", {of: $("fld")})]),
    dvo("spy", {log: $("calls")}),
    fieldSet([ln(p(3), {class: "x"})]), st("equalLine", take("calls")),
    fieldSet([ln(p(3), {class: "y"})]), st("lineClassChanged", take("calls")), st("lineAttrs", op("view.line", {view: vw, index: ln0(v) + 1})),
    fieldSet([ln(p(3), {class: "y"}), ln(p(6), {})]), st("lineAdded", take("calls")),
    fieldSet([ln(p(6), {})]), st("lineRemoved", take("calls")),
    fieldSet([ln(p(6), {}), wd(p(1), wg("W"), -1)]), st("widgetAdded", take("calls")),
    fieldSet([ln(p(6), {}), wd(p(1), wg("W"), -1)]), st("widgetEq", take("calls")),
    fieldSet([ln(p(6), {}), wd(p(1), wg("W"), 1)]), st("widgetEqOtherSide", take("calls")),
    st("drawn", take("log")),
  ]
}})

// ---- docview.ts:485-486: a stretch gets a gap only when end > pos: none before a viewport at 0, none after one
// ending at the document's end, none between the main viewport and a selection viewport starting on the next line
C({name: "S4d.gapEdges", variants: AA, behaviors: V("DocView.computeBlockGapDeco.B1"), steps: v => [
  ...mount(bigDoc(v), [scroller(200)]),
  st("viewportsTop", op("view.viewports", {view: vw})), st("gapsTop", dvo("blockGaps")),
  dispatch(rec({selection: rec({anchor: add(item(item($("viewportsTop"), 0), 1), 1)})})), adv(),
  st("viewportsAdjacent", op("view.viewports", {view: vw})), st("gapsAdjacent", dvo("blockGaps")),
  ...scrollTo(1e6),
  st("docLength", op("view.docLength", {view: vw})),
  st("viewportsBottom", op("view.viewports", {view: vw})), st("gapsBottom", dvo("blockGaps")),
]})

// ---- docview.ts:73-79, :82-87, :104-105, :126-127: a composition in progress (input.compose) and a dispatch from
// code while it runs: one that touches neither the composition nor the selection reads the composition at the main
// selection head (docview.ts:77); on android the view uses an EditContext (domobserver.ts:87) and reads none
const composeSteps = (v: string, mid: any) => {
  const p = sh(v)
  return [
    L(), L("calls"),
    ...mount(pre(v) + "ab\ncd"),
    op("view.focus", {view: vw}), dispatch({selection: {anchor: p(1)}}), adv(),
    dvo("spy", {log: $("calls")}),
    st("snap", op("view.tileSnapshot", {view: vw})),
    op("input.compose", {text: "x", start: 1, end: 1}),
    st("composing1", rec({text: op("view.docText", {view: vw}), selection: op("view.mainSelection", {view: vw}), state: dvo("state"), calls: take("calls")})),
    op("input.compose", {text: "xy", start: 2, end: 2}),
    st("composing2", rec({text: op("view.docText", {view: vw}), selection: op("view.mainSelection", {view: vw}), state: dvo("state"), calls: take("calls"),
      kept: op("view.tilesKept", {view: vw, since: $("snap")})})),
    st("snap", op("view.tileSnapshot", {view: vw})),
    mid,
    st("afterDispatch", rec({text: op("view.docText", {view: vw}), selection: op("view.mainSelection", {view: vw}), state: dvo("state"), calls: take("calls"),
      kept: op("view.tilesKept", {view: vw, since: $("snap")})})),
    op("input.text", {text: "xy"}),
    st("committed", rec({text: op("view.docText", {view: vw}), selection: op("view.mainSelection", {view: vw}), state: dvo("state"), calls: take("calls")})),
  ]
}
C({name: "S4d.composeElsewhere", platforms: ["linux", "android"], variants: AA, behaviors: V("DocView.update.B8", "DocView.update.B9", "DocView.updateInner.B4"),
  steps: v => composeSteps(v, dispatch({changes: {from: sh(v)(6), insert: "Z"}}))})
C({name: "S4d.composeTouched", platforms: ["linux"], variants: AA, behaviors: V("DocView.update.B8", "DocView.update.B9"),
  steps: v => composeSteps(v, dispatch({changes: {from: sh(v)(0), to: sh(v)(1), insert: "Q"}}))})
C({name: "S4d.composeSelectionSet", platforms: ["linux"], variants: AA, behaviors: V("DocView.update.B8", "DocView.update.B9"),
  steps: v => composeSteps(v, dispatch({changes: {from: sh(v)(6), insert: "Z"}, selection: {anchor: sh(v)(3)}}))})

// ---- docview.ts:122: the writes of a redraw run inside observer.ignore and leave no mutation record; a write from
// outside leaves one
C({name: "S4d.ignoreWrites", behaviors: V("DocView.updateInner.B5"), steps: () => [
  ...mount("ab\ncd"),
  st("pendingAfterMount", op("observer.pending", {view: vw})),
  dispatch({changes: {from: 1, insert: "x\ny"}}),
  st("pendingAfterRedraw", op("observer.pending", {view: vw})),
  op("dom.setAttr", {of: op("view.find", {view: vw, selector: ".cm-line"}), name: "data-x", value: "1"}),
  st("pendingAfterForeignWrite", op("observer.pending", {view: vw})),
]})

// ---- docview.ts:107: a mutation the observer reads clears Synced (tile.ts:120-123); the next update with no changed
// range redraws with an empty list and the sync restores the element's attributes
C({name: "S4d.foreignMutation", variants: AA, behaviors: V("DocView.update.B1", "DocView.updateInner.B5"), steps: v => [
  L("calls"),
  ...mount(pre(v) + "ab\ncd"),
  dvo("spy", {log: $("calls")}),
  op("dom.setAttr", {of: op("tile.dom", {of: op("tile.at", {view: vw, path: [ln0(v)]})}), name: "data-x", value: "1"}),
  st("pending", op("observer.pending", {view: vw})),
  st("flushed", op("observer.flush", {view: vw})),
  st("flagsAfterFlush", op("tile.domFlags", {of: op("tile.at", {view: vw, path: [ln0(v)]})})),
  st("docFlagsAfterFlush", op("tile.domFlags", {of: op("tile.at", {view: vw, path: []})})),
  st("lineAfterFlush", op("view.line", {view: vw, index: ln0(v)})),
  adv(),
  st("callsAfterMeasure", take("calls")), st("lineAfterMeasure", op("view.line", {view: vw, index: ln0(v)})),
  dispatch({selection: {anchor: sh(v)(1)}}),
  st("callsAfterSelection", take("calls")), st("lineAfterSelection", op("view.line", {view: vw, index: ln0(v)})),
  st("flagsAfterSelection", op("tile.domFlags", {of: op("tile.at", {view: vw, path: [ln0(v)]})})),
]})

// ---- docview.ts:107, :122 with editorview.ts:291-292: a foreign write followed in the same task by a dispatch: the
// view's update first clears the observer (DOMObserver.clear, domobserver.ts:297-300), which reads the pending record
// (the line's tile loses Synced and gains AttrsDirty, domobserver.ts:431) and drops it as input; the redraw of the edit
// in the line before keeps the written line's tile and its sync rewrites its attributes
C({name: "S4d.foreignWriteThenDispatch", variants: AA, behaviors: V("DocView.updateInner.B5"), steps: v => {
  const p = sh(v), l = ln0(v)
  return [
    L("calls"),
    ...mount(pre(v) + "ab\ncd"),
    dvo("spy", {log: $("calls")}),
    st("snap", op("view.tileSnapshot", {view: vw})),
    op("dom.setAttr", {of: op("tile.dom", {of: op("tile.at", {view: vw, path: [l + 1]})}), name: "data-x", value: "1"}),
    dispatch({changes: {from: p(1), insert: "x"}}),
    st("callsAfterEdit", take("calls")), st("lineAfterEdit", op("view.line", {view: vw, index: l + 1})),
    st("keptAfterEdit", op("view.tilesKept", {view: vw, since: $("snap")})),
    st("pendingAfterEdit", op("observer.pending", {view: vw})),
    st("flagsAfterEdit", op("tile.domFlags", {of: op("tile.at", {view: vw, path: [l + 1]})})),
    dispatch({selection: {anchor: p(5)}}),
    st("callsAfterSelection", take("calls")), st("lineAfterSelection", op("view.line", {view: vw, index: l + 1})),
  ]
}})

// ---- docview.ts:136, :146: the content element's height during the sync is contentHeight / scaleY px and is
// reset after it; under a CSS scale of 0.5 the written height is twice the measured one
for (const scaled of [false, true]) C({name: scaled ? "S4d.syncHeightScaled" : "S4d.syncHeight", behaviors: V("DocView.updateInner.B6"), steps: () => [
  ...(scaled ? [op("editor.style", {prop: "transform", value: "scale(0.5)"}), op("editor.style", {prop: "transformOrigin", value: "0 0"})] : []),
  ...mount("ab\ncd\nef"),
  st("scaleY", op("view.scaleY", {view: vw})), st("contentHeight", op("view.contentHeight", {view: vw})),
  st("watch", op("dom.watchStyle", {of: op("view.contentDOM", {view: vw})})),
  dispatch({changes: {from: 2, insert: "x"}}),
  st("styleValues", op("dom.styleLog", {of: $("watch")})),
]})

// ---- docview.ts:149-151: the block gap elements handed to observer.updateGaps: none for a document in view, the
// document tile's gap children for a scrolled 1000-line document, none for gaps inside a block wrapper
C({name: "S4d.observerGaps", variants: AA, behaviors: V("DocView.updateInner.B7"), steps: v => [
  ...mount(pre(v) + "ab\ncd"),
  st("small", op("observer.gaps", {view: vw})), st("smallViewport", op("view.viewport", {view: vw})),
  op("view.destroy", {view: vw}),
  ...mount(bigDoc(v), [scroller(200)]),
  st("top", op("observer.gaps", {view: vw})), st("topGaps", dvo("blockGaps")),
  ...scrollTo(6000),
  st("middle", op("observer.gaps", {view: vw})), st("middleGaps", dvo("blockGaps")),
  op("view.destroy", {view: vw}),
  ...mount(bigDoc(v), [scroller(200), wraps([wrap("section", 0, v == "astral" ? 4998 + 3 : 4998)])]),
  ...scrollTo(6000),
  st("wrapped", op("observer.gaps", {view: vw})), st("wrappedGaps", dvo("blockGaps")),
  st("wrappedKinds", op("list", {of: [[0], [0, 1]].map(path => op("tile.kind", {of: op("tile.at", {view: vw, path})}))})),
]})

// ---- docview.ts:94-96 and :142-145: forceSelection on the platforms (linux: chrome; ios: ios; gecko: neither),
// in a view without focus (updateSelection returns before reading it, docview.ts:168) and with focus (the spy shows
// the value updateSelection reads)
C({name: "S4d.forceSelectionUnfocused", platforms: ["linux", "ios", "gecko"], variants: AA, behaviors: V("DocView.update.B10", "DocView.updateInner.B8"), steps: v => {
  const p = sh(v)
  return [
    ...mount(pre(v) + "ab\ncd"),
    st("afterMount", dvo("state")),
    dispatch({changes: {from: p(5), insert: "x"}}), st("afterInsertX", dvo("state")),
    dispatch({changes: {from: p(6), insert: "\n"}}), st("afterInsertLine", dvo("state")),
  ]
}})
C({name: "S4d.forceSelectionFocused", platforms: ["linux", "ios", "gecko"], variants: AA, behaviors: V("DocView.update.B10", "DocView.updateInner.B8"), steps: v => {
  const p = sh(v)
  return [
    L("calls"),
    ...mount(pre(v) + "ab\ncd"),
    op("view.focus", {view: vw}), dispatch({selection: {anchor: p(1)}}), adv(),
    dvo("spySelection", {log: $("calls")}),
    dispatch({changes: {from: p(5), insert: "x"}}), st("insertXElsewhere", rec({calls: take("calls"), state: dvo("state")})),
    dispatch({changes: {from: p(6), insert: "\n"}}), st("insertLine", rec({calls: take("calls"), state: dvo("state")})),
    dispatch({changes: {from: p(1), insert: "x"}}), st("insertXAtCursor", rec({calls: take("calls"), state: dvo("state")})),
    dispatch({changes: {from: p(2), to: p(3)}}), st("joinLines", rec({calls: take("calls"), state: dvo("state")})),
  ]
}})

// ---- docview.ts:383: findClusterBreak runs over the text tile's own text: a mark ending inside a cluster cuts it
const CS: [string, string, number][] = [["combining", "éx", 1], ["skinTone", "\u{1F44D}\u{1F3FD}x", 2]]
C({name: "S4d.clusterSplit", variants: AA, behaviors: V("DocView.coordsForChar.B6", "DocView.coordsForChar.B3"), steps: v => {
  const p = sh(v), out: any[] = []
  for (const [name, text, cut] of CS) for (const marked of [false, true]) {
    out.push(...mount(pre(v) + text, marked ? [decos([mk(p(0), p(cut), {class: "m"})])] : []),
      st(`${name}${marked ? "Marked" : "Plain"}`, op("list", {of: Array.from({length: text.length + 1}, (_, k) => dvo("coordsForChar", {pos: p(k)}))})),
      op("view.destroy", {view: vw}))
  }
  return out
}})

// ---- docview.ts:385-388 at the wrap points of a 70 px wrapped editor that the browser boxes as one rectangle: a
// space, a tab, U+200B, a hyphen, and a word broken inside (overflow-wrap: anywhere of .cm-lineWrapping)
const WR: [string, string, number[]][] = [["space", "aaaa bbbb", [3, 4, 5]], ["tab", "aaaa\tbbbb", [3, 4, 5]],
  ["zwsp", "aaaaaa\u200Bbbbb", [5, 6, 7]], ["hyphen", "aaaa-bbbb", [3, 4, 5]], ["breakWord", "aaaaaaaaaaaaaaaaaaaa", [6, 7, 8, 9]]]
C({name: "S4d.wrapRects", variants: AA, behaviors: V("DocView.coordsForChar.B4"), steps: v => {
  const p = sh(v), out: any[] = []
  for (const [name, text, offs] of WR) out.push(
    ...mount(pre(v) + text, [op("ext.lineWrapping"), theme({"&": {width: "70px"}})]),
    st(name, rec({
      rangeRects: op("list", {of: offs.map(k => op("view.rangeRects", {view: vw, from: p(k), to: p(k + 1)}))}),
      coordsForChar: op("list", {of: offs.map(k => dvo("coordsForChar", {pos: p(k)}))})})),
    op("view.destroy", {view: vw}))
  return out
}})

// ---- docview.ts:385-388: a character whose range has two client rectangles: U+00AD at the wrap point of a 70 px
// wrapped editor, and the character after it, whose range also covers the hyphen drawn at the end of the first line
C({name: "S4d.softHyphen", variants: AA, behaviors: V("DocView.coordsForChar.B7", "DocView.coordsForChar.B4"), steps: v => {
  const p = sh(v)
  return [
    ...mount(pre(v) + "aaaa­bbbb", [op("ext.lineWrapping"), theme({"&": {width: "70px"}})]),
    st("rangeRects", op("list", {of: [3, 4, 5, 6].map(k => op("view.rangeRects", {view: vw, from: p(k), to: p(k + 1)}))})),
    st("coordsForChar", op("list", {of: [3, 4, 5, 6].map(k => dvo("coordsForChar", {pos: p(k)}))})),
  ]
}})

// ---- docview.ts:385-391: a character whose range has no client rectangle (inside a mark with display: none) gives
// null, and the scan goes on
C({name: "S4d.hiddenText", variants: AA, behaviors: V("DocView.coordsForChar.B8"), steps: v => {
  const p = sh(v)
  return [
    ...mount(pre(v) + "abcd", [decos([mk(p(1), p(3), {attributes: {style: "display: none"}})])]),
    st("markRects", op("dom.rects", {of: op("view.find", {view: vw, selector: ".cm-line span"})})),
    st("coordsForChar", op("list", {of: [0, 1, 2, 3, 4].map(k => dvo("coordsForChar", {pos: p(k)}))})),
  ]
}})

// ---- docview.ts:407, :410: from and to inside a block wrapper with padding: the wrapper's top space goes to the
// first block measured, and its bottom space reaches only a block measured after it
const pad = (from: number, to: number) => wrap("div", from, to, {attributes: {style: "padding: 3px"}})
C({name: "S4d.measureInWrapper", variants: AA, behaviors: V("DocView.measureVisibleLineHeights.B4", "DocView.measureVisibleLineHeights.B2"), steps: v => {
  const p = sh(v)
  return [
    ...mount(pre(v) + "a\nb\nc\nd\ne", [wraps([pad(p(2), p(7))])]),
    st("toInside", dvo("measureLines", {from: p(4), to: p(4)})),
    st("toWrapperEnd", dvo("measureLines", {from: p(4), to: p(7)})),
    st("toAfter", dvo("measureLines", {from: p(4), to: p(8)})),
    st("whole", dvo("measureLines", {from: 0, to: p(9)})),
  ]
}})

// ---- docview.ts:419-420: a measured block whose last DOM child has no client rectangle (a block widget element
// with no child) is left out of the width; one with a text child is measured
for (const [name, wname] of [["S4d.widerNoRect", ""], ["S4d.widerWithRect", "KKKKKKKKKK"]] as [string, string][])
  C({name, variants: AA, behaviors: V("DocView.measureVisibleLineHeights.B5"), steps: v => [
    L(),
    ...mount(pre(v) + "ab", [...W300, decos([wd(sh(v)(0), blockW(wname, "height: 10px; display: block; width: 2000px"), -1, true)])]),
    st("sizes", op("view.sizes", {view: vw})),
    st("heights", dvo("measureLines", {from: 0, to: sh(v)(2)})),
    st("minWidth", dvo("minWidth")),
  ]})

// ---- docview.ts:447: blockTiles passes a block widget over (not a line) and the sample is the line after it (in
// 200% font, so its height shows it was the one measured)
C({name: "S4d.measureTextBlockFirst", variants: AA, behaviors: V("DocView.measureTextSize.B1", "DocView.measureTextSize.B2"), steps: v => [
  L(),
  ...mount(pre(v) + "ab", [decos([wd(sh(v)(0), blockW("K", "height: 10px; display: block"), -1, true), ln(sh(v)(0), {attributes: {style: "font-size: 200%"}})])]),
  st("tiles", op("view.tiles", {view: vw})),
  st("size", dvo("measureTextSize")),
]})

// ---- docview.ts:559-568: the visual viewport's branch, under page.visualViewport {scale: 2} (visual viewport 300 px
// high in a 600 px window): the editor 350 px down the page puts the measured rectangle below the visual viewport,
// and the line's scrollIntoView moves the visual viewport; a second target near the top then lies above it
const vvSteps = (v: string, scale: number, top: string, heads: number[]) => {
  const p = sh(v)
  const text = op("concat", {of: [pre(v), op("str.repeat", {text: "line\n", count: 499}), "end"]})
  return [
    L("calls"),
    op("editor.style", {prop: "marginTop", value: top}),
    ...mount(text, [scroller(150), theme({"&": {width: "200px"}})]),
    op("page.visualViewport", {scale}),
    op("dom.spyScrollIntoView", {log: $("calls")}),
    st("before", rec({window: op("window.viewport"), visual: op("window.visual"), scroll: op("view.scrollPos", {view: vw})})),
    ...heads.flatMap((h, i) => [
      st("t", op("scrollTarget.make", {head: p(h), y: "nearest", x: "nearest", yMargin: 5, xMargin: 5})),
      st("rect" + i, dvo("coordsAt", {pos: p(h), side: 1})),
      dvo("scrollIntoView", {target: $("t")}),
      st("after" + i, rec({calls: take("calls"), visual: op("window.visual"), scroll: op("view.scrollPos", {view: vw})})),
    ]),
  ]
}
C({name: "S4d.visualViewportBelow", variants: AA, behaviors: V("DocView.scrollIntoView.B6", "DocView.scrollIntoView.B5"), steps: v => vvSteps(v, 2, "350px", [100, 10])})
C({name: "S4d.visualViewportInside", variants: AA, behaviors: V("DocView.scrollIntoView.B6"), steps: v => vvSteps(v, 2, "0px", [10])})
C({name: "S4d.visualViewportTolerance", variants: AA, behaviors: V("DocView.scrollIntoView.B6"), steps: v => [
  ...vvSteps(v, 1.001, "350px", [100]),
  op("view.destroy", {view: vw}),
  ...vvSteps(v, 1.003, "350px", [100]).map((s: any) => s.as == "before" ? {...s, as: "before2"} : /^(rect|after)0$/.test(s.as) ? {...s, as: s.as.replace("0", "2")} : s),
]})
// the head on a block replacement: coordsAt measures the widget, lineAt(head, 1) gives no line, nothing is scrolled
C({name: "S4d.visualViewportNoLine", variants: AA, behaviors: V("DocView.scrollIntoView.B6"), steps: v => {
  const p = sh(v)
  return [
    L(), L("calls"),
    op("editor.style", {prop: "marginTop", value: "350px"}),
    ...mount(pre(v) + "ab\ncd\nef", [decos([dr(op("deco.replace", {widget: blockW("R", "height: 20px; display: block"), block: true}), p(3), p(5))])]),
    op("page.visualViewport", {scale: 2}),
    op("dom.spyScrollIntoView", {log: $("calls")}),
    st("t", op("scrollTarget.make", {head: p(4), y: "nearest", x: "nearest", yMargin: 5, xMargin: 5})),
    st("rect", dvo("coordsAt", {pos: p(4), side: 1})),
    st("lineAt", op("docView.lineAt", {view: vw, pos: p(4), side: 1})),
    dvo("scrollIntoView", {target: $("t")}),
    st("after", rec({calls: take("calls"), visual: op("window.visual")})),
  ]
}})

// ---- docview.ts:540, :543, :548: EditorSelection.range gives every non-empty range an assoc (head before anchor: 1,
// after: -1; mirrors/cm6/state/src/selection.ts:210), so the fallback head > anchor ? -1 : 1 is read for an empty range
// with assoc 0 (giving 1) and for an undirectional range (selection.ts:218-219, assoc 0, head = to > anchor = from,
// giving -1)
C({name: "S4d.rangeAssoc", variants: AA, behaviors: V("DocView.scrollIntoView.B3"), steps: v => {
  const p = sh(v)
  return [
    st("forward", op("selection.fields", {of: op("selection.range", {anchor: p(1), head: p(4)})})),
    st("backward", op("selection.fields", {of: op("selection.range", {anchor: p(4), head: p(1)})})),
    st("empty", op("selection.fields", {of: op("selection.range", {anchor: p(2), head: p(2)})})),
    st("undirectional", op("selection.fields", {of: op("selection.undirectional", {from: p(1), to: p(4)})})),
  ]
}})
// the scroll of an undirectional range whose head 52 is at a wrap point (the document of gen-4.ts S.assocMinus), y
// "end": the head is measured with side -1 (the end of the first visual line), as for EditorSelection.range(40, 52);
// a cursor at 52 with assoc 0 is measured with side 1 (the start of the next visual line)
C({name: "S4d.undirectionalScroll", variants: AA, behaviors: V("DocView.scrollIntoView.B3", "DocView.scrollIntoView.B4"), steps: v => {
  const p = sh(v)
  const text = op("concat", {of: [pre(v), op("str.repeat", {text: "line\n", count: 499}), "end"]})
  const runs: [string, any][] = [
    ["undirectional", op("selection.undirectional", {from: p(40), to: p(52)})],
    ["directed", op("selection.range", {anchor: p(40), head: p(52)})],
    ["cursor", op("selection.range", {anchor: p(52), head: p(52)})]]
  return [
    ...mount(text, [scroller(150), theme({"&": {width: "200px"}}), op("ext.lineWrapping")]),
    dispatch({changes: {from: p(30), insert: "xxxxxxxxxx ".repeat(10)}}), adv(),
    st("headRects", rec({minus: dvo("coordsAt", {pos: p(52), side: -1}), plus: dvo("coordsAt", {pos: p(52), side: 1})})),
    ...runs.flatMap(([name, range]) => [
      ...scrollTo(0),
      dvo("scrollIntoView", {target: op("scrollTarget.ofRange", {range, y: "end", x: "nearest", yMargin: 0, xMargin: 0})}),
      st(name, op("view.scrollPos", {view: vw})),
    ]),
  ]
}})

// ---- docview.ts:365: lineAt hands side to resolveBlock unchanged; sides beyond 1 (cursor.ts:223-224 passes 2 and -2)
// skip zero-length block widgets at the position (tile.ts:243-253): a block widget after line 1 (at 2, side 1) and a
// zero-length inclusive block replacement at the start of line 2 (3), which side -1 resolves to
// (view.DocTile.resolveBlock.render.B4)
C({name: "S4d.lineAtSides", variants: AA, behaviors: V("DocView.lineAt.B1"), steps: v => {
  const p = sh(v)
  return [
    L(),
    ...mount(pre(v) + "ab\ncd", [decos([wd(p(2), blockW("A", "height: 10px; display: block"), 1, true), dr(op("deco.replace", {widget: blockW("Z", "height: 10px; display: block"), block: true, inclusive: true}), p(3), p(3))])]),
    st("tiles", op("view.tiles", {view: vw})),
    st("lineAt", rec(Object.fromEntries([2, 3].flatMap(q => [-2, -1, 1, 2].map(side => [`${q},${side}`, op("docView.lineAt", {view: vw, pos: p(q), side})]))))),
  ]
}})

export function inputs() {
  const built: {behaviors: string[], input: any, platform: string}[] = []
  for (const c of cases) for (const platform of c.platforms ?? ["linux"]) for (const v of c.variants ?? [""]) {
    const steps = c.steps(v)
    const input: any = {case: c.name, ...(v ? {variant: v} : {}), ...(platform != "linux" ? {platform} : {}), steps, out: outOf(steps)}
    built.push({behaviors: c.behaviors, input, platform})
  }
  return built
}

async function main() {
  const built = inputs()
  for (const f of built) for (const x of f.behaviors) if (!(x in ITEM)) throw new Error("gen-s4-4: unknown behavior " + x)
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const engines: Record<string, any> = {}
  for (const pl of new Set(built.map(f => f.platform))) engines[pl] = await b.stamp(pl as any)
  const write = fixtureWriter(FIXTURES, false)
  built.forEach((f, n) => {
    const input = {...f.input, engine: engines[f.platform]}
    write(ITEM[f.behaviors[0]], f.behaviors, input, b.run(encode(input), 60000), "F" + String(FIRST_ID + n).padStart(4, "0"))
  })
  await b.close()
  console.log(`render gen-s4-4: ${built.length} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + built.length - 1).padStart(4, "0")}`)
}
if (process.argv[1] && fileURLToPath(import.meta.url) == process.argv[1]) main().catch(e => { console.error(e); process.exit(1) })
