// Generator of chunk `layer` (ferrum-view): every fixture of docs/parity/ferrum-view/fixtures/layer.jsonl.
// Run from the repository root (oracle/cm6/order.json names it; tools/spec_check.py runs it in a scratch copy):
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/layer/gen.ts
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts,
// each program in a fresh document and realm; the output is what the page gives for that input. Inputs run on the
// linux page unless they carry `platform` (mac and windows for the WebKit empty-layer rule, layer.ts:288-289, the
// only platform read of the chunk besides `ios`, which no page of the runner has: those behaviors carry a
// golden_note naming docs/parity/ferrum-view/oracle/cm6/layer/probe-page-ios.ts).
//
// Seed: 20261220 (rng of @harness/lib). Cases: the fixed cases below, which give as programs the inputs the (a)
// run's page probes reached (probe-page-layer.ts: L.*, probe-page-rect.ts: R.* and F.*, probe-page-draw.ts: C.*, D.*
// and S.*), most of the F and D cases in several text variants (the descriptive key `variant`), plus 40 seeded cases:
// 24 random selections (one to four ranges) on random documents drawn by drawSelection (seeded.draw), 16 random
// ranges measured by RectangleMarker.forRange (seeded.forRange), on documents mixing ASCII, astral, CJK, Hebrew,
// tabs and empty lines, with wrapping on or off.
// Count: 243 programs, one fixture each: C 20, D 61, F 78, L 28, R 4, S 12, seeded 40 (the cases times their
// variants and platforms).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input, single element, many: a layer whose markers are [], one marker, two; a selection of one cursor, one
//     range, three ranges; the empty line and the empty last line; getDrawSelectionConfig with no input, one, three;
//   equal and duplicate elements, the same object reused: markers equal by eq built anew, the same marker list
//     returned again, one config object given to layer() twice, drawSelection() given twice, equal configurations
//     reconfigured (a new combined object), RectangleMarker.eq on equal, null and NaN fields;
//   adjacent, overlapping, nested: selection pieces of adjacent lines (the midpoint merge), adjacent visual lines of a
//     wrapped line, ranges that touch in drawSelection (merged by the selection), unsorted: a backward range, ranges
//     given out of order to EditorSelection.create;
//   boundaries: positions 0 and the document's end, a cursor at a line end and the next line's start on both sides,
//     a range ending at a line start, starting at a line end, a line break alone, an empty line alone, a range past
//     the document's end (the RangeError), the viewport's edges in a 2000-line document (a cursor outside it, a range
//     starting above it, one wholly outside), a soft-wrap point (cursor sides, a range starting and ending there),
//     block widgets at a range's start and end, block and inline replaced ranges with 0, 1 and 2 widget line breaks,
//     a point widget drawing 1 and 2 real <br> line breaks, a hidden inline widget (no client rects: null
//     coordinates inside the viewport);
//   consumer and extreme values: drawSelection() without configuration (basic-setup), cursorBlinkRate 0, 500, 1200,
//     -5, 0.5, 1e9; RectangleMarker fields negative, fractional, NaN, null width, 1e9; z-index bases 150 and -1 with
//     four layers; editor heights 10, 300 and auto, scales 1, 1.5 and 2 for scrollPastEnd and the rectangles;
//     scrolled and unscrolled editors (layer-q1), horizontally scrolled;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the text variants ascii, astral, bmp, cluster, cjk, crlf,
//     crlfSep (lineSeparator "\r\n"), cr, u2028 (in a line), u2028sep (lineSeparator "\u2028") of the F and D cases;
//     a line holding an astral character, a CJK character, a cluster and a tab measured per character (F.range.text);
//   100 times the typical size: the 2000-line documents of F.cursor.offscreen and F.range.clipped, and a selection of
//     the whole of a 400-line document (D.viewport).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng, encode} from "@harness/lib"
import {readFileSync} from "node:fs"
import {dirname, join} from "node:path"
import {fileURLToPath} from "node:url"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const FIXTURES = join(BASE, "fixtures", "layer.jsonl")
const SEED = 20261220
const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
  .filter(l => l.trim()).map(l => JSON.parse(l)).filter(r => r.chunk === "layer").map(r => [r.id, r.item_id] as [string, string]))

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const rec = (o: any) => op("record", {of: o})
const lst = (xs: any[]) => op("list", {of: xs})
const cap = (e: any) => op("capture", {do: e})
const add = (...xs: any[]) => op("add", {of: xs})
const item = (of: any, index: any) => op("item", {of, index})
const V = $("v")

class P {
  steps: any[] = []
  out: Record<string, any> = {}
  /** A step storing its value in `as`. */
  let(as: string, e: any) { this.steps.push(e.op == "map" ? {op: "let", value: e, as} : {...e, as}); return $(as) }
  /** A step whose value goes into the output under `as`. */
  o(as: string, e: any) { const r = this.let(as, e); this.out[as] = r; return r }
  do(e: any) { this.steps.push(e) }
  adv(ms = 100) { this.do(op("clock.advance", {ms})) }
}

// --- documents in text variants: a base line holds "*" where the variant's character stands, and positions are
// given as (line, column in the base line) and converted to UTF-16 code units of the document cm6 holds.
type Variant = {star: string, sep: string, lineSep?: string}
const VARIANTS: Record<string, Variant> = {
  ascii: {star: "x", sep: "\n"}, astral: {star: "\u{1D400}", sep: "\n"}, bmp: {star: "é", sep: "\n"},
  cluster: {star: "é", sep: "\n"}, cjk: {star: "中", sep: "\n"}, crlf: {star: "x", sep: "\r\n"},
  crlfSep: {star: "x", sep: "\r\n", lineSep: "\r\n"}, cr: {star: "x", sep: "\r"}, u2028: {star: "\u2028", sep: "\n"},
  u2028sep: {star: "x", sep: "\u2028", lineSep: "\u2028"},
}
const ALL = Object.keys(VARIANTS)
const LINE_TEXT = ["ascii", "astral", "bmp", "cluster", "cjk"]
const BIG = ["ascii", "astral"]
class Doc {
  readonly lines: string[]
  readonly text: string
  readonly brk: number
  constructor(readonly base: string[], readonly v: Variant) {
    this.lines = base.map(l => l.split("*").join(v.star))
    this.text = this.lines.join(v.sep)
    this.brk = 1  // cm6's Text counts every line break as one position, whatever the separator (lineSeparator only splits)
  }
  at(line: number, col: number) {
    let p = 0
    for (let i = 0; i < line; i++) p += this.lines[i].length + this.brk
    const b = this.base[line]
    if (col > b.length) throw new Error(`at(${line}, ${col}): past the line`)
    for (let i = 0; i < col; i++) p += b[i] == "*" ? this.v.star.length : 1
    return p
  }
  get length() { return this.at(this.base.length - 1, this.base[this.base.length - 1].length) }
  exts() { return this.v.lineSep ? [op("ext.lineSeparator", {sep: this.v.lineSep})] : [] }
}
const theme = (spec: any) => op("ext.theme", {spec})
const height = (px: number) => theme({"&": {height: px + "px"}})
const scaled = (s: number, h?: number) => theme({"&": {transform: `scale(${s})`, transformOrigin: "0 0", ...(h ? {height: h + "px"} : {})}})

/** Mount a view of `doc` (a Doc or a string) and let it measure. */
function mount(p: P, doc: Doc | string, exts: any[] = [], sel?: any, view = "v") {
  const text = typeof doc == "string" ? doc : doc.text
  const all = [...(typeof doc == "string" ? [] : doc.exts()), ...exts]
  p.let("s_" + view, op("state.create", {doc: text, ...(sel ? {selection: sel} : {}), extensions: all}))
  p.let(view, op("view.mount", {state: $("s_" + view)}))
  p.adv()
}
const range = (anchor: any, head: any, assoc?: number) => op("selection.range", {anchor, head, ...(assoc !== undefined ? {assoc} : {})})
const cursor = (pos: any, assoc?: number) => op("selection.cursor", {pos, ...(assoc !== undefined ? {assoc} : {})})
const forRange = (r: any, cls = "s", view: any = V) => op("marker.forRange", {view, cls, range: r})
const geometry = (view: any = V) => op("view.geometry", {view})

type Case = {name: string, behaviors: string[], variants?: string[], platforms?: string[], limit?: number, seed?: number,
  build: (p: P, v: string) => void}
const cases: Case[] = []
const C = (c: Case) => cases.push(c)

// ===================================================================== layer.ts: the layer mechanism (probe-page-layer.ts)
const cfgOf = (p: P, args: any, recName = "rec", boxName = "box") =>
  op("layer.config", {source: $(boxName), rec: $(recName), ...args})
const layerExt = (cfg: any) => op("ext.layer", {config: cfg})
const take = (r = "rec") => op("recorder.take", {of: $(r)})
const layerDesc = (cls: string, view: any = V) => op("view.layer", {view, cls})
const kids = (cls: string, view: any = V) => op("view.layerKids", {view, cls})

C({name: "L.struct", platforms: ["linux"], behaviors: ["view.layer.B1", "view.LayerView.constructor.B1", "view.LayerView.constructor.B2",
  "view.LayerView.constructor.B3", "view.LayerView.constructor.B4", "view.LayerView.constructor.B5", "view.LayerView.constructor.B6",
  "view.LayerConfig.mount.B1", "view.LayerConfig.above.B1", "view.LayerView.draw.B1", "view.LayerView.draw.B5", "view.LayerView.measure.B1",
  "view.LayerConfig.markers.B1", "view.LayerView.setOrder.B2"], build: p => {
  p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: []}))
  p.let("cfg", cfgOf(p, {above: true, cls: "my-layer", mount: "record"}))
  p.o("extLength", op("ext.length", {of: layerExt($("cfg"))}))
  p.let("s", op("state.create", {doc: "abc", extensions: [layerExt($("cfg"))]}))
  p.let("v", op("view.mount", {state: $("s")}))
  p.o("layer", layerDesc("my-layer")); p.o("scrollerChildren", op("view.scrollerChildren", {view: V}))
  p.o("callsBeforeFrame", take())
  p.adv()
  p.o("callsAfterFrame", take()); p.o("layerAfterFrame", layerDesc("my-layer")); p.o("kids", kids("my-layer"))
}})
C({name: "L.struct.below", behaviors: ["view.LayerView.constructor.B2", "view.LayerView.constructor.B3", "view.LayerConfig.above.B1",
  "view.LayerView.setOrder.B2", "view.LayerView.constructor.B1"], build: p => {
  p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: []}))
  p.let("s", op("state.create", {doc: "abc", extensions: [layerExt(cfgOf(p, {above: false}))]}))
  p.let("v", op("view.mount", {state: $("s")})); p.adv()
  p.o("scrollerChildren", op("view.scrollerChildren", {view: V})); p.o("layer", layerDesc("cm-layer"))
}})
C({name: "L.struct.emptyClass", behaviors: ["view.LayerView.constructor.B3"], build: p => {
  p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: []}))
  p.let("s", op("state.create", {doc: "abc", extensions: [layerExt(cfgOf(p, {above: true, cls: ""}))]}))
  p.let("v", op("view.mount", {state: $("s")})); p.adv()
  p.o("scrollerChildren", op("view.scrollerChildren", {view: V}))
}})
C({name: "L.struct.sameConfigTwice", behaviors: ["view.layer.B1", "view.LayerView.setOrder.B1", "view.layerOrder.B1"], build: p => {
  p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: []}))
  p.let("cfg", cfgOf(p, {above: true, cls: "twice"}))
  p.let("s", op("state.create", {doc: "abc", extensions: [layerExt($("cfg")), layerExt($("cfg"))]}))
  p.let("v", op("view.mount", {state: $("s")})); p.adv()
  p.o("layer", layerDesc("twice")); p.o("scrollerChildren", op("view.scrollerChildren", {view: V}))
}})
C({name: "L.order", behaviors: ["view.LayerView.setOrder.B1", "view.LayerView.setOrder.B2", "view.layerOrder.B1", "view.LayerConfig.above.B1"], build: p => {
  p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: []}))
  const names: [boolean, string][] = [[true, "a1"], [false, "b1"], [true, "a2"], [false, "b2"]]
  p.let("s", op("state.create", {doc: "a", extensions: names.map(([above, cls]) => layerExt(cfgOf(p, {above, cls})))}))
  p.let("v", op("view.mount", {state: $("s")})); p.adv()
  for (const [, cls] of names) p.o(cls, layerDesc(cls))
}})
C({name: "L.order.drawSelection", behaviors: ["view.cursorLayer.B1", "view.selectionLayer.B1", "view.LayerView.setOrder.B2", "view.LayerConfig.above.B1",
  "view.drawSelection.B1"], build: p => {
  mount(p, "a", [op("ext.drawSelection")])
  p.o("cursorLayer", layerDesc("cm-cursorLayer")); p.o("selectionLayer", layerDesc("cm-selectionLayer"))
  p.o("scrollerChildren", op("view.scrollerChildren", {view: V}))
}})
C({name: "L.order.drawSelectionTwice", behaviors: ["view.drawSelection.B4", "view.layer.B1"], build: p => {
  mount(p, "a", [op("ext.drawSelection"), op("ext.drawSelection", {config: {cursorBlinkRate: 500}})])
  p.o("cursorLayer", layerDesc("cm-cursorLayer")); p.o("selectionLayer", layerDesc("cm-selectionLayer"))
}})
C({name: "L.order.notInFacet", behaviors: ["view.LayerView.setOrder.B1"], build: p => {
  p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: []}))
  p.let("lone", layerExt(cfgOf(p, {above: true, cls: "lone"})))
  p.let("s", op("state.create", {doc: "a", extensions: [layerExt(cfgOf(p, {above: true, cls: "x1"})), layerExt(cfgOf(p, {above: false, cls: "x2"})),
    item($("lone"), 0)]}))
  p.let("v", op("view.mount", {state: $("s")})); p.adv()
  p.o("lone", layerDesc("lone")); p.o("x1", layerDesc("x1")); p.o("x2", layerDesc("x2"))
}})
C({name: "L.order.change", behaviors: ["view.layerOrder.B1", "view.LayerView.update.B1"], build: p => {
  p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: []}))
  p.let("comp", op("compartment.make"))
  p.let("s", op("state.create", {doc: "a", extensions: [op("compartment.of", {comp: $("comp"), ext: []}), layerExt(cfgOf(p, {above: true, cls: "keep"}))]}))
  p.let("v", op("view.mount", {state: $("s")})); p.adv()
  p.o("before", layerDesc("keep")); p.let("elt", op("view.layerElement", {view: V, cls: "keep"}))
  p.do(op("view.dispatch", {view: V, spec: rec({effects: op("effect.reconfigure", {comp: $("comp"),
    ext: lst([layerExt(cfgOf(p, {above: true, cls: "new1"})), layerExt(cfgOf(p, {above: true, cls: "new2"}))])})})}))
  p.o("after", layerDesc("keep")); p.o("sameElement", op("same", {a: $("elt"), b: op("view.layerElement", {view: V, cls: "keep"})}))
  p.o("new1", layerDesc("new1"))
  // removing the two layers again
  p.do(op("view.dispatch", {view: V, spec: rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: lst([])})})}))
  p.o("afterRemove", layerDesc("keep"))
}})

// when markers runs
for (const [name, uodvu, ret] of [["default.false", undefined, false], ["noDocView.false", false, false], ["explicitTrue.false", true, false],
  ["default.true", undefined, true], ["noDocView.true", false, true]] as [string, boolean | undefined, boolean][])
  C({name: "L.measure." + name, behaviors: ["view.LayerView.update.B2", "view.LayerView.update.B3", "view.LayerView.docViewUpdate.B1",
    "view.LayerConfig.update.B1", "view.LayerConfig.updateOnDocViewUpdate.B1", "view.LayerView.constructor.B5"], build: p => {
    p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: []}))
    p.let("s", op("state.create", {doc: "abc\ndef", extensions: [layerExt(cfgOf(p, {above: false, ret, ...(uodvu !== undefined ? {updateOnDocViewUpdate: uodvu} : {})}))]}))
    p.let("v", op("view.mount", {state: $("s")}))
    p.o("beforeFrame", take()); p.adv(); p.o("initial", take())
    p.do(op("view.dispatch", {view: V, spec: {selection: {anchor: 1}}})); p.adv(); p.o("selection", take())
    p.do(op("view.dispatch", {view: V, spec: {changes: {from: 0, insert: "x"}}})); p.adv(); p.o("docChange", take())
    p.do(op("view.dispatch", {view: V, spec: {}})); p.adv(); p.o("emptyTransaction", take())
    p.do(op("view.dispatchAll", {view: V, specs: [{selection: {anchor: 2}}, {selection: {anchor: 3}}]})); p.adv(); p.o("twoTransactions", take())
    p.adv(); p.o("idle", take())
  }})
for (const [name, uodvu] of [["default", undefined], ["false", false], ["true", true], ["zero", 0], ["null", null]] as [string, any][])
  C({name: "L.measure.redraw." + name, behaviors: ["view.LayerView.docViewUpdate.B1", "view.LayerConfig.updateOnDocViewUpdate.B1", "view.LayerView.update.B2"], build: p => {
    p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: []}))
    p.let("tg", op("toggle.make", {from: 0, to: 2, cls: "m"}))
    p.let("s", op("state.create", {doc: "abc\ndef", extensions: [op("toggle.ext", {of: $("tg")}),
      layerExt(cfgOf(p, {above: false, ...(uodvu !== undefined ? {updateOnDocViewUpdate: uodvu} : {})}))]}))
    p.let("v", op("view.mount", {state: $("s")})); p.adv(); p.let("drop", take())
    p.do(op("view.dispatch", {view: V, spec: rec({effects: op("toggle.effect", {of: $("tg"), on: true})})})); p.adv()
    p.o("redraw", take())
  }})
C({name: "L.measure.throw", behaviors: ["view.LayerView.measure.B1", "view.LayerConfig.markers.B1"], build: p => {
  p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: {throw: "bad markers"}})); p.let("log", lst([]))
  p.let("s", op("state.create", {doc: "abc", extensions: [op("ext.exceptionSink", {log: $("log")}), layerExt(cfgOf(p, {above: true, cls: "t", ret: true}))]}))
  p.let("v", op("view.mount", {state: $("s")})); p.adv()
  p.o("kidsAfterThrow", kids("t")); p.o("errors", op("copy", {of: $("log")})); p.o("calls", take())
  p.do(op("box.set", {of: $("box"), value: lst([op("marker.client", {cls: "KA", id: "a1", rec: $("rec")})])}))
  p.do(op("view.dispatch", {view: V, spec: {}})); p.adv()
  p.o("kidsAfter", kids("t")); p.o("errorsAfter", op("copy", {of: $("log")}))
}})

// draw: reuse of elements
C({name: "L.draw", behaviors: ["view.LayerView.draw.B1", "view.LayerView.draw.B2", "view.LayerView.draw.B3", "view.LayerView.draw.B4",
  "view.LayerView.draw.B5", "view.sameMarker.B1", "view.LayerMarker.B1", "view.LayerMarker.eq.B1", "view.LayerMarker.draw.B1",
  "view.LayerMarker.update.B1"], build: p => {
  p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: []}))
  p.let("s", op("state.create", {doc: "a", extensions: [layerExt(cfgOf(p, {above: true, cls: "drawn", ret: true}))]}))
  p.let("v", op("view.mount", {state: $("s")})); p.adv(); p.let("drop", take())
  const M = (cls: string, id: string, upd?: boolean) => op("marker.client", {cls, id, rec: $("rec"), ...(upd !== undefined ? {upd} : {})})
  const steps: [string, any[] | null][] = [
    ["s1.first", [M("KA", "a1"), M("KB", "b1")]], ["s2.equal", [M("KA", "a1"), M("KB", "b1")]], ["s3.sameList", null],
    ["s4.fewer", [M("KA", "a2")]], ["s5.kindChange", [M("KB", "b2")]], ["s6.updateFalse", [M("KA", "a3", false), M("KA", "a4")]],
    ["s7.noUpdate", [M("KN", "n1"), M("KN", "n2")]], ["s8.sameNoUpdate", [M("KN", "n1"), M("KN", "n3")]], ["s9.empty", []],
    ["s10.again", [M("KA", "a5")]], ["s11.more", [M("KA", "a6"), M("KB", "b3"), M("KA", "a7")]], ["s12.swap", [M("KB", "b4"), M("KA", "a8"), M("KA", "a9")]],
  ]
  for (const [name, ms] of steps) {
    if (ms) p.do(op("box.set", {of: $("box"), value: lst(ms)}))
    p.do(op("view.dispatch", {view: V, spec: {}})); p.adv()
    p.o(name, rec({calls: take(), kids: kids("drawn"), display: item(layerDesc("drawn"), "display")}))
  }
}})
for (const platform of ["linux", "mac", "windows"])
  C({name: "L.draw.display." + platform, platforms: [platform], behaviors: ["view.LayerView.draw.B5"], build: p => {
    p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: []}))
    p.let("s", op("state.create", {doc: "a", extensions: [layerExt(cfgOf(p, {above: true, cls: "d", ret: true}))]}))
    p.let("v", op("view.mount", {state: $("s")})); p.adv()
    p.o("firstEmpty", item(layerDesc("d"), "display"))
    p.do(op("box.set", {of: $("box"), value: lst([op("marker.client", {cls: "KN", id: "n", rec: $("rec")})])}))
    p.do(op("view.dispatch", {view: V, spec: {}})); p.adv(); p.o("drawn", item(layerDesc("d"), "display"))
    p.do(op("box.set", {of: $("box"), value: []}))
    p.do(op("view.dispatch", {view: V, spec: {}})); p.adv(); p.o("emptied", item(layerDesc("d"), "display"))
  }})
C({name: "L.draw.rect", behaviors: ["view.LayerView.draw.B2", "view.LayerView.draw.B3", "view.RectangleMarker.update.B1", "view.RectangleMarker.update.B2",
  "view.RectangleMarker.adjust.B2", "view.LayerMarker.update.B1"], build: p => {
  p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: []}))
  p.let("s", op("state.create", {doc: "a", extensions: [layerExt(cfgOf(p, {above: true, cls: "rl", ret: true}))]}))
  p.let("v", op("view.mount", {state: $("s")})); p.adv()
  const set = (ms: any[]) => { p.do(op("box.set", {of: $("box"), value: lst(ms)})); p.do(op("view.dispatch", {view: V, spec: {}})); p.adv() }
  const R_ = (cls: string, l: number, t: number, w: number | null, h: number) => op("marker.rect", {cls, left: l, top: t, width: w, height: h})
  set([R_("a", 0, 0, 10, 5), R_("b", 0, 10, 10, 5)]); p.do(op("layer.tag", {view: V, cls: "rl"})); p.o("s1", kids("rl"))
  set([R_("b", 0, 20, 10, 5)]); p.do(op("layer.tag", {view: V, cls: "rl"})); p.o("s2", kids("rl"))
  set([R_("b", 1, 2, null, 3)]); p.do(op("layer.tag", {view: V, cls: "rl"})); p.o("s3", kids("rl"))
  set([R_("a", 1, 2, null, 3), R_("b", 1, 2, null, 3)]); p.do(op("layer.tag", {view: V, cls: "rl"})); p.o("s4", kids("rl"))
  // a client marker in the old list: its className is undefined, so the RectangleMarker after it is drawn anew
  set([op("marker.client", {cls: "KN", id: "n", rec: $("rec")})]); p.do(op("layer.tag", {view: V, cls: "rl"})); p.o("s5", kids("rl"))
  set([R_("b", 4, 4, 4, 4)]); p.do(op("layer.tag", {view: V, cls: "rl"})); p.o("s6", kids("rl"))
}})
C({name: "L.destroy", behaviors: ["view.LayerView.destroy.B1", "view.LayerConfig.destroy.B1"], build: p => {
  p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: []}))
  p.let("cfg", cfgOf(p, {above: false, cls: "gone", destroy: true}))
  p.let("comp", op("compartment.make"))
  p.let("s", op("state.create", {doc: "a", extensions: [op("compartment.of", {comp: $("comp"), ext: layerExt($("cfg"))})]}))
  p.let("v", op("view.mount", {state: $("s")})); p.adv(); p.let("drop", take())
  p.do(op("view.dispatch", {view: V, spec: rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: lst([])})})}))
  p.o("reconfigure", take()); p.o("afterReconfigure", layerDesc("gone"))
  p.do(op("view.dispatch", {view: V, spec: rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: layerExt($("cfg"))})})}))
  p.o("readded", layerDesc("gone")); p.adv(); p.let("drop2", take())
  p.do(op("view.destroy", {view: V}))
  p.o("viewDestroy", take()); p.o("afterDestroy", layerDesc("gone"))
}})
for (const [name, mk] of [["withUpdate", "KA"], ["noUpdate", "KN"]])
  C({name: "L.stray." + name, behaviors: ["view.LayerView.draw.B6", "view.LayerView.constructor.B6", "view.LayerConfig.mount.B1"], build: p => {
    p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: []})); p.let("log", lst([]))
    p.let("s", op("state.create", {doc: "a", extensions: [op("ext.exceptionSink", {log: $("log")}),
      layerExt(cfgOf(p, {above: true, cls: "stray", ret: true, mount: "stray"}))]}))
    p.let("v", op("view.mount", {state: $("s")})); p.adv()
    p.o("afterEmpty", kids("stray"))
    p.do(op("box.set", {of: $("box"), value: lst([op("marker.client", {cls: mk, id: "s1", rec: $("rec")})])}))
    p.do(op("view.dispatch", {view: V, spec: {selection: {anchor: 1}}})); p.adv()
    p.o("afterOne", kids("stray")); p.o("errorsOne", op("copy", {of: $("log")}))
    p.do(op("box.set", {of: $("box"), value: lst([op("marker.client", {cls: mk, id: "s2", rec: $("rec")})])}))
    p.do(op("view.dispatch", {view: V, spec: {}})); p.adv()
    p.o("afterTwo", kids("stray")); p.o("errorsTwo", op("copy", {of: $("log")})); p.o("calls", take())
  }})

// ===================================================================== RectangleMarker (probe-page-rect.ts R.*)
const RM = (cls: string, l: any, t: any, w: any, h: any) => op("marker.rect", {cls, left: l, top: t, width: w, height: h})
const describe = (e: any) => op("dom.describe", {of: e})
C({name: "R.draw", behaviors: ["view.RectangleMarker.constructor.B1", "view.RectangleMarker.draw.B1", "view.RectangleMarker.adjust.B1",
  "view.RectangleMarker.adjust.B2", "view.RectangleMarker.B1", "view.RectangleMarker.width.B1"], build: p => {
  p.let("a", RM("c", 1.5, 2, null, 4)); p.let("b", RM("c", 1.5, 2, 3, 4)); p.let("m", RM("cm-cursor cm-cursor-primary", 6, 6, null, 18))
  p.o("nullWidth", describe(op("marker.draw", {of: $("a")}))); p.o("width", describe(op("marker.draw", {of: $("b")})))
  p.o("classes", describe(op("marker.draw", {of: $("m")})))
  p.o("fieldsA", op("marker.fields", {of: $("a")})); p.o("fieldsB", op("marker.fields", {of: $("b")}))
}})
C({name: "R.draw.extreme", behaviors: ["view.RectangleMarker.adjust.B1", "view.RectangleMarker.constructor.B1", "view.RectangleMarker.height.B1"], build: p => {
  const ms: [string, any[]][] = [["negative", [-3, -4, 0, 0]], ["negativeHeight", [6, 82.391, 592, -1.609]], ["fraction", [0.1, 0.2, 0.3, 0.4]],
    ["nan", [NaN, 2, NaN, 4]], ["huge", [1e9, -1e9, 1e9, 1e9]], ["negZero", [-0, -0, -0, -0]], ["emptyClass", [1, 2, 3, 4]]]
  for (const [name, [l, t, w, h]] of ms) {
    p.let("m_" + name, RM(name == "emptyClass" ? "" : "c", l, t, w, h))
    p.o(name, rec({fields: op("marker.fields", {of: $("m_" + name)}), drawn: describe(op("marker.draw", {of: $("m_" + name)}))}))
  }
}})
C({name: "R.update", behaviors: ["view.RectangleMarker.update.B1", "view.RectangleMarker.update.B2", "view.RectangleMarker.adjust.B2", "view.RectangleMarker.adjust.B1"], build: p => {
  p.let("b", RM("c", 1.5, 2, 3, 4)); p.let("eb", op("marker.draw", {of: $("b")}))
  p.let("c", RM("c", 7, 8, null, 9))
  p.o("same", op("marker.update", {of: $("c"), dom: $("eb"), prev: $("b")})); p.o("styleAfterNullWidth", describe($("eb")))
  p.let("e2", op("marker.draw", {of: $("b")})); p.let("d", RM("other", 7, 8, 1, 9))
  p.o("other", op("marker.update", {of: $("d"), dom: $("e2"), prev: $("b")})); p.o("styleUntouched", describe($("e2")))
  p.let("rec", op("recorder.make")); p.let("k", op("marker.client", {cls: "KN", id: "n", rec: $("rec")}))
  p.let("e3", op("marker.draw", {of: $("b")}))
  p.o("clientPrev", op("marker.update", {of: $("c"), dom: $("e3"), prev: $("k")})); p.o("styleClientPrev", describe($("e3")))
  p.let("e4", op("marker.draw", {of: $("b")})); p.let("sp", RM("c ", 1, 1, 1, 1))
  p.o("classSpace", op("marker.update", {of: $("sp"), dom: $("e4"), prev: $("b")}))
  // a reused element given a negative height or NaN fields: the browser rejects those declarations, the old values stay
  p.let("e5", op("marker.draw", {of: $("b")})); p.let("neg", RM("c", 5, 6, 7, -1.5))
  p.o("negativeHeight", op("marker.update", {of: $("neg"), dom: $("e5"), prev: $("b")})); p.o("styleNegativeHeight", describe($("e5")))
  p.let("e6", op("marker.draw", {of: $("b")})); p.let("nan", RM("c", NaN, 6, NaN, NaN))
  p.o("nanFields", op("marker.update", {of: $("nan"), dom: $("e6"), prev: $("b")})); p.o("styleNanFields", describe($("e6")))
}})
C({name: "R.eq", behaviors: ["view.RectangleMarker.eq.B1", "view.LayerMarker.eq.B1"], build: p => {
  const pairs: [string, any[], any[]][] = [["same", ["c", 1, 2, 3, 4], ["c", 1, 2, 3, 4]], ["nullVsZero", ["c", 1, 2, null, 4], ["c", 1, 2, 0, 4]],
    ["nullVsNull", ["c", 1, 2, null, 4], ["c", 1, 2, null, 4]], ["cls", ["c", 1, 2, 3, 4], ["d", 1, 2, 3, 4]],
    ["left", ["c", 1, 2, 3, 4], ["c", 1.0001, 2, 3, 4]], ["top", ["c", 1, 2, 3, 4], ["c", 1, 2.5, 3, 4]], ["height", ["c", 1, 2, 3, 4], ["c", 1, 2, 3, 5]],
    ["nan", ["c", NaN, 2, 3, 4], ["c", NaN, 2, 3, 4]], ["negZero", ["c", -0, 2, 3, 4], ["c", 0, 2, 3, 4]], ["fraction", ["c", 0.1 + 0.2, 2, 3, 4], ["c", 0.3, 2, 3, 4]]]
  for (const [name, a, b] of pairs) {
    p.let(name + "A", RM(a[0], a[1], a[2], a[3], a[4])); p.let(name + "B", RM(b[0], b[1], b[2], b[3], b[4]))
    p.o(name, op("marker.eq", {a: $(name + "A"), b: $(name + "B")}))
  }
}})

// ===================================================================== RectangleMarker.forRange (probe-page-rect.ts F.*)
const CURSOR_DOC = ["a*c", "d*f", "", "x"]
C({name: "F.cursor", variants: ALL, behaviors: ["view.RectangleMarker.forRange.B1", "view.RectangleMarker.forRange.B3", "view.RectangleMarker.left.B1",
  "view.RectangleMarker.width.B1", "view.RectangleMarker.height.B1", "view.getBase.B1", "view.RectangleMarker.B1"], build: (p, v) => {
  const d = new Doc(CURSOR_DOC, VARIANTS[v])
  mount(p, d)
  p.o("geometry", geometry())
  const cs: [string, number, number, number?][] = [["at0", 0, 0], ["at0before", 0, 0, -1], ["afterStar", 0, 2], ["lineEnd", 0, 3], ["lineEndBefore", 0, 3, -1],
    ["lineEndAfter", 0, 3, 1], ["nextStart", 1, 0], ["nextStartBefore", 1, 0, -1], ["emptyLine", 2, 0], ["emptyLineBefore", 2, 0, -1], ["docEnd", 3, 1]]
  for (const [name, l, c, assoc] of cs) p.o(name, forRange(cursor(d.at(l, c), assoc)))
  p.o("coords0", op("view.coordsAtPos", {view: V, pos: 0}))
}})
const WRAP_WORD = "abc* "
C({name: "F.cursor.wrap", variants: LINE_TEXT, behaviors: ["view.RectangleMarker.forRange.B1", "view.RectangleMarker.forRange.B3"], build: (p, v) => {
  const d = new Doc([WRAP_WORD.repeat(30)], VARIANTS[v])
  mount(p, d, [op("ext.lineWrapping")])
  p.o("wraps", op("view.wrapPoints", {view: V, from: 0, to: d.length}))
  const w0 = item($("wraps"), 0)
  p.o("before", forRange(cursor(w0, -1))); p.o("after", forRange(cursor(w0, 1))); p.o("assoc0", forRange(cursor(w0)))
}})
const NUMBERED = (n: number) => Array.from({length: n}, (_, i) => "l*ne " + i)
C({name: "F.cursor.offscreen", variants: BIG, behaviors: ["view.RectangleMarker.forRange.B2", "view.rectanglesForRange.B1", "view.getBase.B1",
  "view.RectangleMarker.top.B1", "view.cursorLayer.markers.B5"], build: (p, v) => {
  const d = new Doc(NUMBERED(2000), VARIANTS[v])
  mount(p, d, [height(200)])
  const far = d.at(1499, 0)
  p.o("viewport", op("view.viewport", {view: V})); p.o("coordsFar", op("view.coordsAtPos", {view: V, pos: far}))
  p.o("cursorFar", forRange(cursor(far))); p.o("rangeOutside", forRange(range(far, d.at(1499, 5))))
  p.o("rangeBeforeEnd", forRange(range(d.at(1499, 0), d.length)))
  const p10 = d.at(9, 0)
  p.o("before", forRange(cursor(p10))); p.o("rangeBefore", forRange(range(d.at(8, 3), d.at(10, 3))))
  p.do(op("view.scroll", {view: V, top: 100})); p.do(op("view.requestMeasure", {view: V})); p.adv()
  p.o("after", forRange(cursor(p10))); p.o("rangeAfter", forRange(range(d.at(8, 3), d.at(10, 3))))
  p.o("coordsAfter", op("view.coordsAtPos", {view: V, pos: p10})); p.o("geometry", geometry())
}})
C({name: "F.cursor.scrolledLeft", variants: BIG, behaviors: ["view.getBase.B1", "view.RectangleMarker.left.B1"], build: (p, v) => {
  const d = new Doc(["ab*d ".repeat(60), "xy"], VARIANTS[v])
  mount(p, d)
  p.o("before", forRange(cursor(d.at(0, 100)))); p.o("rangeBefore", forRange(range(d.at(0, 95), d.at(1, 1))))
  p.do(op("view.scroll", {view: V, left: 120})); p.do(op("view.requestMeasure", {view: V})); p.adv()
  p.o("after", forRange(cursor(d.at(0, 100)))); p.o("rangeAfter", forRange(range(d.at(0, 95), d.at(1, 1))))
  p.o("coordsAfter", op("view.coordsAtPos", {view: V, pos: d.at(0, 100)})); p.o("geometry", geometry())
}})
C({name: "F.range.clipped", variants: BIG, behaviors: ["view.rectanglesForRange.B2", "view.rectanglesForRange.B1", "view.rectanglesForRange.B14",
  "view.getBase.B1"], build: (p, v) => {
  const d = new Doc(NUMBERED(2000), VARIANTS[v])
  mount(p, d, [height(200)])
  p.do(op("view.dispatch", {view: V, spec: rec({effects: op("effect.scrollIntoView", {pos: d.at(999, 0), y: "start"})})})); p.adv(200)
  p.o("viewport", op("view.viewport", {view: V})); p.o("visible", op("view.visibleRanges", {view: V}))
  const vf = item($("viewport"), "from"), vt = item($("viewport"), "to")
  p.o("fromStart", forRange(range(0, add(vf, 10)))); p.o("endOnly", forRange(range(add(vf, 3), add(vf, 10))))
  p.o("pastViewportEnd", forRange(range(add(vt, -3), d.length))); p.o("whole", forRange(range(0, d.length)))
  p.o("atViewportFrom", forRange(range(vf, add(vf, 3)))); p.o("endingAtViewportFrom", forRange(range(0, vf)))
  p.o("geometry", geometry())
}})
const RANGE_DOC = ["ab*def", "gh*j", "kl*nop", "", "q*s", ""]
C({name: "F.range", variants: ALL, behaviors: ["view.RectangleMarker.forRange.B4", "view.rectanglesForRange.B3", "view.rectanglesForRange.B4",
  "view.rectanglesForRange.B6", "view.rectanglesForRange.B7", "view.rectanglesForRange.B8", "view.rectanglesForRange.B9",
  "view.rectanglesForRange.B10", "view.rectanglesForRange.B11", "view.rectanglesForRange.B12", "view.rectanglesForRange.B13",
  "view.rectanglesForRange.B14", "view.rectanglesForRange.B15", "view.rectanglesForRange.B16", "view.rectanglesForRange.B17",
  "view.rectanglesForRange.B19", "view.rectanglesForRange.B20", "view.rectanglesForRange.B23", "view.RectangleMarker.height.B1",
  "view.RectangleMarker.width.B1", "view.RectangleMarker.B1"], build: (p, v) => {
  const d = new Doc(RANGE_DOC, VARIANTS[v])
  mount(p, d)
  const rs: [string, [number, number], [number, number]][] = [
    ["oneLine", [0, 1], [0, 4]], ["reversed", [0, 4], [0, 1]], ["overStar", [0, 2], [0, 3]], ["twoAdjacent", [0, 2], [1, 2]],
    ["threeLines", [0, 2], [2, 2]], ["wholeLine", [0, 0], [0, 6]], ["lineBreakOnly", [0, 6], [1, 0]], ["endAtLineStart", [0, 2], [1, 0]],
    ["startAtLineEnd", [0, 6], [1, 2]], ["lineToLineEnd", [1, 0], [1, 4]], ["emptyLineOnly", [3, 0], [4, 0]], ["intoEmpty", [2, 6], [3, 0]],
    ["acrossEmpty", [2, 3], [4, 1]], ["toDocEnd", [4, 0], [5, 0]], ["all", [0, 0], [5, 0]]]
  for (const [name, a, h] of rs) p.o(name, forRange(range(d.at(a[0], a[1]), d.at(h[0], h[1]))))
  p.o("pastEnd", cap(forRange(range(d.at(4, 0), d.length + 1)))); p.o("cursorPastEnd", cap(forRange(cursor(d.length + 1))))
  p.o("geometry", geometry())
}})
C({name: "F.range.pastEnd.uncaught", variants: ["ascii", "astral"], behaviors: ["view.rectanglesForRange.B23"], build: (p, v) => {
  const d = new Doc(RANGE_DOC, VARIANTS[v])
  mount(p, d)
  p.o("pastEnd", forRange(range(d.at(4, 0), d.length + 1)))
}})
C({name: "F.cursor.pastEnd.uncaught", variants: ["ascii", "astral"], behaviors: ["view.rectanglesForRange.B23", "view.RectangleMarker.forRange.B1"], build: (p, v) => {
  const d = new Doc(RANGE_DOC, VARIANTS[v])
  mount(p, d)
  p.o("cursorPastEnd", forRange(cursor(d.length + 3)))
}})
C({name: "F.range.text", behaviors: ["view.rectanglesForRange.B22"], build: p => {
  mount(p, "a\u{1D400}b中cé́d\te")
  const rs: [string, number, number][] = [["astral", 1, 3], ["cjk", 4, 5], ["cluster", 6, 8], ["clusterBase", 6, 7], ["clusterMark", 7, 8], ["tab", 9, 10],
    ["halfSurrogateStart", 2, 3], ["halfSurrogateEnd", 1, 2], ["all", 0, 11]]
  for (const [name, a, h] of rs) p.o(name, forRange(range(a, h)))
  p.o("cursorInPair", forRange(cursor(2)))
}})
for (const size of [2, 4, 8])
  C({name: "F.range.tab." + size, behaviors: ["view.rectanglesForRange.B22"], build: p => {
    mount(p, "\ta\tbc\t\u{1D400}\t", [op("ext.tabSize", {size})])
    const rs: [string, number, number][] = [["tab0", 0, 1], ["tab2", 2, 3], ["tab5", 5, 6], ["tab8", 8, 9], ["all", 0, 9]]
    for (const [name, a, h] of rs) p.o(name, forRange(range(a, h)))
  }})
C({name: "F.range.bidi.ltrEditor", variants: ["ascii", "astral", "cluster"], behaviors: ["view.rectanglesForRange.B6", "view.rectanglesForRange.B12",
  "view.rectanglesForRange.B15", "view.rectanglesForRange.B20", "view.rectanglesForRange.B21"], build: (p, v) => {
  const d = new Doc(["a*c אבג def", "xy"], VARIANTS[v])
  mount(p, d)
  p.o("spans", op("view.bidiSpans", {view: V, line: 1}))
  const rs: [string, [number, number], [number, number]][] = [["inRtl", [0, 5], [0, 6]], ["acrossDir", [0, 2], [0, 6]], ["wholeRtl", [0, 4], [0, 7]],
    ["multi", [0, 5], [1, 1]], ["fromRtlLineStart", [0, 4], [1, 1]], ["intoRtl", [0, 0], [0, 6]]]
  for (const [name, a, h] of rs) p.o(name, forRange(range(d.at(a[0], a[1]), d.at(h[0], h[1]))))
  p.o("cursorInRtl", forRange(cursor(d.at(0, 5))))
}})
C({name: "F.range.bidi.rtlEditor", variants: ["ascii", "astral"], behaviors: ["view.getBase.B2", "view.rectanglesForRange.B20", "view.rectanglesForRange.B21",
  "view.rectanglesForRange.B16"], build: (p, v) => {
  const d = new Doc(["a*c", "def", "", "ghi"], VARIANTS[v])
  mount(p, d, [op("ext.contentAttributes", {attrs: {dir: "rtl"}})])
  p.o("geometry", geometry())
  const rs: [string, [number, number], [number, number]][] = [["oneLine", [0, 1], [0, 2]], ["multi", [0, 1], [3, 1]], ["acrossEmpty", [1, 1], [3, 1]],
    ["emptyLine", [2, 0], [3, 0]], ["lineBreak", [0, 3], [1, 0]]]
  for (const [name, a, h] of rs) p.o(name, forRange(range(d.at(a[0], a[1]), d.at(h[0], h[1]))))
  p.o("cursor", forRange(cursor(d.at(0, 1))))
}})
C({name: "F.range.bidi.rtlMixed", variants: ["ascii", "astral"], behaviors: ["view.rectanglesForRange.B15", "view.rectanglesForRange.B20",
  "view.rectanglesForRange.B21"], build: (p, v) => {
  const d = new Doc(["אבג a*c", "xy"], VARIANTS[v])
  mount(p, d, [op("ext.contentAttributes", {attrs: {dir: "rtl"}})])
  p.o("spans", op("view.bidiSpans", {view: V, line: 1}))
  const rs: [string, [number, number], [number, number]][] = [["acrossDir", [0, 1], [0, 6]], ["inLtr", [0, 4], [0, 6]], ["toNext", [0, 2], [1, 1]],
    ["fromLtr", [0, 5], [1, 1]]]
  for (const [name, a, h] of rs) p.o(name, forRange(range(d.at(a[0], a[1]), d.at(h[0], h[1]))))
}})
C({name: "F.range.wrap", variants: LINE_TEXT, behaviors: ["view.wrappedLine.B3", "view.rectanglesForRange.B5",
  "view.rectanglesForRange.B6", "view.rectanglesForRange.B8", "view.rectanglesForRange.B9", "view.cursorLayer.markers.B4"], build: (p, v) => {
  const d = new Doc([WRAP_WORD.repeat(30), "xyz"], VARIANTS[v])
  mount(p, d, [op("ext.lineWrapping")])
  p.o("wraps", op("view.wrapPoints", {view: V, from: 0, to: d.at(0, 150)}))
  const w = (k: number, delta: number) => add(item($("wraps"), k), delta)
  p.o("inSecondVisual", forRange(range(w(0, 1), w(0, 3)))); p.o("acrossOneWrap", forRange(range(w(0, -1), w(0, 3))))
  p.o("acrossTwoWraps", forRange(range(3, w(1, 3)))); p.o("toNextLine", forRange(range(w(1, 2), d.at(1, 2))))
  p.o("atWrapPoint", forRange(range(w(0, 0), w(0, 2)))); p.o("endAtWrapPoint", forRange(range(1, w(0, 0))))
  p.o("wholeLine", forRange(range(0, d.at(0, 150)))); p.o("firstVisual", forRange(range(1, 3)))
  // the cursor a forward range ending at the wrap point gets (assoc -1 from EditorSelection.range): drawSelection
  p.let("sel", op("selection.create", {ranges: [range(1, w(0, 0))]}))
  p.let("s2", op("state.create", {doc: d.text, selection: $("sel"), extensions: [op("ext.lineWrapping"), op("ext.drawSelection")]}))
  p.do(op("view.destroy", {view: V}))
  p.let("v2", op("view.mount", {state: $("s2")})); p.adv()
  p.o("drawnCursor", kids("cm-cursorLayer", $("v2")))
}})
C({name: "F.range.block", variants: ["ascii", "astral", "crlf"], behaviors: ["view.rectanglesForRange.B4", "view.rectanglesForRange.B7",
  "view.rectanglesForRange.B8", "view.rectanglesForRange.B17", "view.drawForWidget.B1"], build: (p, v) => {
  const d = new Doc(["a*c", "def", "ghi", "jkl"], VARIANTS[v])
  p.let("deco", op("decoration.set", {of: [
    op("deco.range", {deco: op("decoration.widget", {spec: rec({widget: op("widget.block", {height: 30}), block: true, side: -1})}), from: d.at(1, 0)}),
    op("deco.range", {deco: op("decoration.widget", {spec: rec({widget: op("widget.block", {height: 20}), block: true, side: 1})}), from: d.at(1, 3)})]}))
  mount(p, d, [op("ext.decorations", {set: $("deco")})])
  p.o("blocks", op("view.blocks", {view: V})); p.o("geometry", geometry()); p.o("widget", op("view.elementRect", {view: V, selector: ".blk"}))
  const rs: [string, [number, number], [number, number]][] = [["startAtWidget", [1, 0], [1, 2]], ["endAtWidget", [0, 1], [1, 3]], ["overBoth", [0, 2], [2, 2]],
    ["fromBeforeWidget", [0, 3], [1, 1]], ["afterWidget", [1, 3], [2, 1]], ["exactLine", [1, 0], [1, 3]]]
  for (const [name, a, h] of rs) p.o(name, forRange(range(d.at(a[0], a[1]), d.at(h[0], h[1]))))
  p.o("cursorAtWidget", forRange(cursor(d.at(1, 0)))); p.o("cursorAtWidgetEnd", forRange(cursor(d.at(1, 3))))
}})
const REPL_DOC = ["a*", "cd", "ef", "gh", "ij"]
C({name: "F.range.replaceNoBreaks", variants: ["ascii", "astral", "crlf"], behaviors: ["view.rectanglesForRange.B14", "view.rectanglesForRange.B6",
  "view.rectanglesForRange.B11"], build: (p, v) => {
  const d = new Doc(REPL_DOC, VARIANTS[v])
  p.let("deco", op("decoration.set", {of: [op("deco.range", {deco: op("decoration.replace", {spec: rec({widget: op("widget.inline", {breaks: 0})})}),
    from: d.at(0, 2), to: d.at(3, 0)})]}))
  mount(p, d, [op("ext.decorations", {set: $("deco")})])
  p.o("blocks", op("view.blocks", {view: V}))
  p.o("one", forRange(range(0, d.at(3, 1)))); p.o("within", forRange(range(0, 1))); p.o("toNext", forRange(range(1, d.at(4, 1))))
  p.o("insideReplaced", forRange(range(d.at(1, 1), d.at(2, 1))))
}})
for (const n of [1, 2])
  C({name: "F.range.widgetLineBreaks." + n, variants: ["ascii", "astral"], behaviors: ["view.rectanglesForRange.B5", "view.rectanglesForRange.B8",
    "view.wrappedLine.B3"], build: (p, v) => {
    const d = new Doc(REPL_DOC, VARIANTS[v])
    p.let("deco", op("decoration.set", {of: [op("deco.range", {deco: op("decoration.replace", {spec: rec({widget: op("widget.inline", {breaks: n})})}),
      from: d.at(0, 2), to: d.at(3, 0)})]}))
    mount(p, d, [op("ext.decorations", {set: $("deco")})])
    p.o("blocks", op("view.blocks", {view: V}))
    p.o("acrossWidget", forRange(range(1, d.at(3, 1)))); p.o("toNextLine", forRange(range(1, d.at(4, 1))))
    p.o("beforeWidget", forRange(range(0, 1))); p.o("cursorAfter", forRange(cursor(d.at(3, 0))))
    p.o("afterWidget", forRange(range(d.at(3, 0), d.at(3, 2))))
  }})
for (const n of [1, 2])
  C({name: "F.range.widgetLineBreaks.br." + n, variants: ["ascii", "astral"], behaviors: ["view.rectanglesForRange.B5", "view.rectanglesForRange.B8",
    "view.rectanglesForRange.B9", "view.wrappedLine.B3"], build: (p, v) => {
    const d = new Doc(["ab*def", "gh*j", "kl"], VARIANTS[v])
    p.let("deco", op("decoration.set", {of: [op("deco.range", {deco: op("decoration.widget", {spec: rec({widget: op("widget.inline", {breaks: n, br: true}), side: 1})}),
      from: d.at(0, 2), to: d.at(0, 2)})]}))
    mount(p, d, [op("ext.decorations", {set: $("deco")})])
    p.o("blocks", op("view.blocks", {view: V}))
    p.o("acrossWidget", forRange(range(1, d.at(0, 4)))); p.o("toNextLine", forRange(range(1, d.at(1, 1))))
    p.o("fromWidget", forRange(range(d.at(0, 2), d.at(0, 4)))); p.o("cursorAtWidget", forRange(cursor(d.at(0, 2))))
    p.o("beforeWidget", forRange(range(0, d.at(0, 2))))
  }})
C({name: "F.range.hiddenWidget", variants: ["ascii", "astral", "cluster"], behaviors: ["view.rectanglesForRange.B18", "view.rectanglesForRange.B16",
  "view.rectanglesForRange.B6", "view.RectangleMarker.forRange.B2", "view.cursorLayer.markers.B5"], build: (p, v) => {
  const d = new Doc(["ab*def", "gh*j"], VARIANTS[v])
  p.let("deco", op("decoration.set", {of: [op("deco.range", {deco: op("decoration.replace", {spec: rec({widget: op("widget.inline", {breaks: 0, hidden: true})})}),
    from: d.at(0, 2), to: d.at(0, 4)})]}))
  mount(p, d, [op("ext.decorations", {set: $("deco")})])
  p.o("coordsInside", op("view.coordsAtPos", {view: V, pos: d.at(0, 3)}))
  p.o("coordsStart", op("view.coordsAtPos", {view: V, pos: d.at(0, 2)}))
  p.o("exactlyWidget", forRange(range(d.at(0, 2), d.at(0, 4)))); p.o("insideWidget", forRange(range(d.at(0, 3), d.at(0, 4))))
  p.o("acrossWidget", forRange(range(1, d.at(0, 5)))); p.o("toNextLine", forRange(range(d.at(0, 3), d.at(1, 1))))
  p.o("cursorInside", forRange(cursor(d.at(0, 3)))); p.o("cursorStart", forRange(cursor(d.at(0, 2))))
}})
C({name: "F.range.hiddenWidget.wrap", variants: ["ascii", "astral"], behaviors: ["view.wrappedLine.B1", "view.wrappedLine.B3", "view.rectanglesForRange.B5",
  "view.rectanglesForRange.B18", "view.rectanglesForRange.B8"], build: (p, v) => {
  const d = new Doc(["ab*d" + WRAP_WORD.repeat(30), "xyz"], VARIANTS[v])
  p.let("deco", op("decoration.set", {of: [op("deco.range", {deco: op("decoration.replace", {spec: rec({widget: op("widget.inline", {breaks: 0, hidden: true})})}),
    from: d.at(0, 2), to: d.at(0, 4)})]}))
  mount(p, d, [op("ext.lineWrapping"), op("ext.decorations", {set: $("deco")})])
  p.o("wraps", op("view.wrapPoints", {view: V, from: 0, to: d.at(0, 150)}))
  const w = (k: number, delta: number) => add(item($("wraps"), k), delta)
  p.o("coordsInside", op("view.coordsAtPos", {view: V, pos: d.at(0, 3)}))
  // wraps[0] is the widget's start (coordsAtPos there differs by side); wraps[1] and wraps[2] are the soft wraps
  p.o("fromInside", forRange(range(d.at(0, 3), w(1, 3)))); p.o("fromInsideTwoWraps", forRange(range(d.at(0, 3), w(2, 3))))
  p.o("fromInsideToNextLine", forRange(range(d.at(0, 3), d.at(1, 2)))); p.o("fromBefore", forRange(range(1, w(1, 3))))
  p.o("fromAfter", forRange(range(d.at(0, 5), w(1, 3))))
}})
C({name: "F.range.blockReplace", variants: ["ascii", "astral"], behaviors: ["view.drawForWidget.B1", "view.rectanglesForRange.B7", "view.rectanglesForRange.B8",
  "view.rectanglesForRange.B11", "view.RectangleMarker.height.B1"], build: (p, v) => {
  const d = new Doc(REPL_DOC, VARIANTS[v])
  p.let("deco", op("decoration.set", {of: [op("deco.range", {deco: op("decoration.replace", {spec: rec({widget: op("widget.block", {height: 60}), block: true})}),
    from: d.at(1, 0), to: d.at(2, 2)})]}))
  mount(p, d, [op("ext.decorations", {set: $("deco")})])
  p.o("blocks", op("view.blocks", {view: V})); p.o("geometry", geometry()); p.o("widget", op("view.elementRect", {view: V, selector: ".blk"}))
  p.o("across", forRange(range(1, d.at(3, 1)))); p.o("startInside", forRange(range(d.at(1, 1), d.at(3, 1))))
  p.o("endInside", forRange(range(1, d.at(1, 2)))); p.o("exactlyWidget", forRange(range(d.at(1, 0), d.at(2, 2))))
  p.o("insideOnly", forRange(range(d.at(1, 1), d.at(2, 1))))
}})
C({name: "F.range.midpoint", variants: BIG, behaviors: ["view.rectanglesForRange.B9", "view.getBase.B1"], build: (p, v) => {
  const d = new Doc(NUMBERED(60), VARIANTS[v])
  p.let("deco", op("decoration.set", {of: [op("deco.range", {deco: op("decoration.widget", {spec: rec({widget: op("widget.block", {height: 150}), block: true, side: -1})}),
    from: 0})]}))
  mount(p, d, [op("ext.decorations", {set: $("deco")}), height(300)])
  const r = range(d.at(19, 1), d.at(20, 2))
  p.o("notScrolled", forRange(r))
  p.do(op("view.scroll", {view: V, top: 20 * 22.390625 + 150 - 60})); p.do(op("view.requestMeasure", {view: V})); p.adv()
  p.o("geometry", geometry())
  p.let("c20", op("view.coordsAtPos", {view: V, pos: d.at(19, 1)})); p.let("c21", op("view.coordsAtPos", {view: V, pos: d.at(20, 0)}))
  p.o("mid", op("div", {a: add(item($("c20"), "bottom"), item($("c21"), "top")), b: 2}))
  p.o("elementAtMid", op("view.elementAtHeight", {view: V, height: $("mid")}))
  p.o("scrolled", forRange(r))
  // a scroll that puts the midpoint's client y on a text line of the document
  p.do(op("view.scroll", {view: V, top: 20 * 22.390625})); p.do(op("view.requestMeasure", {view: V})); p.adv()
  p.o("scrolledLess", forRange(r))
}})
C({name: "F.range.scaled", variants: ["ascii", "astral"], behaviors: ["view.rectanglesForRange.B3", "view.getBase.B1", "view.RectangleMarker.forRange.B3"], build: (p, v) => {
  const d = new Doc(["a*c", "def", "ghi"], VARIANTS[v])
  mount(p, d, [scaled(1.5)])
  p.o("geometry", geometry())
  p.o("cursor", forRange(cursor(d.at(0, 1)))); p.o("multi", forRange(range(d.at(0, 1), d.at(2, 1)))); p.o("twoAdjacent", forRange(range(d.at(0, 1), d.at(1, 1))))
}})
C({name: "F.range.scaledScrolled", variants: ["ascii", "astral"], behaviors: ["view.getBase.B1", "view.rectanglesForRange.B9", "view.rectanglesForRange.B3"], build: (p, v) => {
  const d = new Doc(NUMBERED(100), VARIANTS[v])
  mount(p, d, [scaled(1.5, 200)])
  p.o("before", forRange(range(d.at(9, 1), d.at(11, 1)))); p.o("cursorBefore", forRange(cursor(d.at(10, 0))))
  p.do(op("view.scroll", {view: V, top: 50})); p.do(op("view.requestMeasure", {view: V})); p.adv()
  p.o("geometry", geometry())
  p.o("after", forRange(range(d.at(9, 1), d.at(11, 1)))); p.o("cursorAfter", forRange(cursor(d.at(10, 0))))
  p.o("adjacentAfter", forRange(range(d.at(9, 1), d.at(10, 1))))
}})
// seeded forRange cases
const PIECES = ["ab", "c", "\u{1D400}", "中", "אב", " ", "\t", "é", "xyz"]
function randomDoc(rand: ReturnType<typeof rng>) {
  const lines: string[] = []
  const n = 1 + rand.int(6)
  for (let i = 0; i < n; i++) { let l = ""; const k = rand.int(6); for (let j = 0; j < k; j++) l += rand.pick(PIECES); lines.push(l) }
  return lines.join("\n")
}
/** A position of the text that does not split a surrogate pair. */
function randomPos(rand: ReturnType<typeof rng>, text: string) {
  for (;;) { const p = rand.int(text.length + 1); const c = text.charCodeAt(p); if (!(c >= 0xDC00 && c <= 0xDFFF)) return p }
}
for (let i = 0; i < 16; i++) {
  const seed = SEED + 100 + i
  C({name: "seeded.forRange." + i, seed, behaviors: ["view.RectangleMarker.forRange.B3", "view.RectangleMarker.forRange.B4", "view.rectanglesForRange.B6",
    "view.rectanglesForRange.B10", "view.rectanglesForRange.B15", "view.rectanglesForRange.B22"], build: p => {
    const rand = rng(seed)
    const text = randomDoc(rand), wrap = rand.chance(0.3)
    mount(p, text, wrap ? [op("ext.lineWrapping")] : [])
    for (let k = 0; k < 4; k++) {
      const a = randomPos(rand, text), h = rand.chance(0.25) ? a : randomPos(rand, text)
      p.o("r" + k, forRange(a == h ? cursor(a, rand.pick([-1, 0, 1])) : range(a, h)))
    }
  }})
}

// ===================================================================== drawSelection: configuration (probe-page-draw.ts C.*)
const cfgCase = (name: string, configs: (any | null)[], behaviors: string[]) => C({name, behaviors, build: p => {
  p.let("s", op("state.create", {extensions: configs.map(c => c === null ? op("ext.drawSelection") : op("ext.drawSelection", {config: c}))}))
  p.o("config", op("drawSelection.config", {state: $("s")}))
}})
const COMBINE = ["view.selectionConfig.combine.B1", "view.getDrawSelectionConfig.B1"]
C({name: "C.none", behaviors: ["view.selectionConfig.combine.B1", "view.getDrawSelectionConfig.B1"], build: p => {
  p.let("s", op("state.create", {extensions: []})); p.o("config", op("drawSelection.config", {state: $("s")}))
}})
cfgCase("C.empty", [null], ["view.drawSelection.B2", ...COMBINE])
cfgCase("C.emptyObject", [{}], ["view.drawSelection.B2", ...COMBINE])
cfgCase("C.rate", [{cursorBlinkRate: 500}], ["view.selectionConfig.combine.B2", "view.selectionConfig.combine.B5"])
cfgCase("C.rateMin", [{cursorBlinkRate: 800}, {cursorBlinkRate: 500}, null], ["view.selectionConfig.combine.B2"])
cfgCase("C.rateZero", [{cursorBlinkRate: 0}, {cursorBlinkRate: 500}], ["view.selectionConfig.combine.B2"])
cfgCase("C.rateExtreme", [{cursorBlinkRate: -5}, {cursorBlinkRate: 1e9}], ["view.selectionConfig.combine.B2"])
cfgCase("C.rateNaN", [{cursorBlinkRate: NaN}, {cursorBlinkRate: 500}], ["view.selectionConfig.combine.B2"])
cfgCase("C.rangeCursorFalse", [{drawRangeCursor: false}], ["view.selectionConfig.combine.B3", "view.selectionConfig.combine.B5"])
cfgCase("C.rangeCursorMixed", [{drawRangeCursor: false}, {drawRangeCursor: true}], ["view.selectionConfig.combine.B3"])
cfgCase("C.rangeCursorBothFalse", [{drawRangeCursor: false}, {drawRangeCursor: false}], ["view.selectionConfig.combine.B3"])
cfgCase("C.rangeCursorFalseUnset", [{drawRangeCursor: false}, null], ["view.selectionConfig.combine.B3"])
cfgCase("C.iosSame", [{iosSelectionHandles: false}, {iosSelectionHandles: false}], ["view.selectionConfig.combine.B4"])
cfgCase("C.iosOneSet", [{iosSelectionHandles: false}, null], ["view.selectionConfig.combine.B4"])
cfgCase("C.undefinedValue", [{cursorBlinkRate: undefined}, {cursorBlinkRate: 300}], ["view.selectionConfig.combine.B5"])
cfgCase("C.mixedFields", [{cursorBlinkRate: 700}, {drawRangeCursor: false, iosSelectionHandles: false}], ["view.selectionConfig.combine.B5"])
C({name: "C.iosConflict", behaviors: ["view.selectionConfig.combine.B4"], build: p => {
  p.o("create", cap(op("state.create", {extensions: [op("ext.drawSelection", {config: {iosSelectionHandles: false}}),
    op("ext.drawSelection", {config: {iosSelectionHandles: true}})]})))
  // a reconfiguration that adds the conflicting input throws from state.update
  p.let("comp", op("compartment.make"))
  p.let("s", op("state.create", {extensions: [op("ext.drawSelection", {config: {iosSelectionHandles: false}}), op("compartment.of", {comp: $("comp"), ext: []})]}))
  p.o("reconfigure", cap(op("state.update", {state: $("s"), spec: rec({effects: op("effect.reconfigure", {comp: $("comp"),
    ext: op("ext.drawSelection", {config: {iosSelectionHandles: true}})})})})))
}})
C({name: "C.iosConflict.uncaught", behaviors: ["view.selectionConfig.combine.B4"], build: p => {
  p.o("s", op("state.create", {extensions: [op("ext.drawSelection", {config: {iosSelectionHandles: true}}),
    op("ext.drawSelection", {config: {iosSelectionHandles: false}})]}))
}})
C({name: "C.extension", behaviors: ["view.drawSelection.B1", "view.drawSelection.B3"], build: p => {
  p.o("length", op("ext.length", {of: op("ext.drawSelection")}))
  p.o("lengthWithConfig", op("ext.length", {of: op("ext.drawSelection", {config: {cursorBlinkRate: 1}})}))
  p.o("hidden", op("state.nativeSelectionHidden", {state: op("state.create", {extensions: [op("ext.drawSelection")]})}))
  p.o("without", op("state.nativeSelectionHidden", {state: op("state.create", {extensions: []})}))
}})
C({name: "C.identity", behaviors: ["view.selectionConfig.B1", "view.getDrawSelectionConfig.B1", "view.configChanged.B1"], build: p => {
  p.let("comp", op("compartment.make")); p.let("other", op("compartment.make"))
  p.let("s0", op("state.create", {extensions: [op("compartment.of", {comp: $("comp"), ext: op("ext.drawSelection")}), op("compartment.of", {comp: $("other"), ext: []})]}))
  p.let("s1", op("state.update", {state: $("s0"), spec: {selection: {anchor: 0}}}))
  p.let("s2", op("state.update", {state: $("s1"), spec: rec({effects: op("effect.reconfigure", {comp: $("other"), ext: op("ext.tabSize", {size: 3})})})}))
  p.let("s3", op("state.update", {state: $("s2"), spec: rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.drawSelection")})})}))
  const cfg = (s: string) => op("drawSelection.config", {state: $(s)})
  p.o("afterTransaction", op("same", {a: cfg("s0"), b: cfg("s1")})); p.o("afterOtherReconfigure", op("same", {a: cfg("s1"), b: cfg("s2")}))
  p.o("afterSameContentReconfigure", op("same", {a: cfg("s2"), b: cfg("s3")}))
  p.o("noDrawSelection", op("same", {a: op("drawSelection.config", {state: op("state.create", {extensions: []})}),
    b: op("drawSelection.config", {state: op("state.create", {extensions: []})})}))
}})

// ===================================================================== drawSelection: layers (probe-page-draw.ts D.*)
const SEL_DOC = ["ab*def", "gh*j"]
const drawn = (p: P, view: any = V) => {
  p.o("cursor", kids("cm-cursorLayer", view)); p.o("selection", kids("cm-selectionLayer", view))
}
type R2 = [number, number] | [number, number, number, number]
const selCase = (name: string, ranges: [R2, R2, number?][], main: number, conf: any, behaviors: string[], variants = ["ascii", "astral", "cluster", "crlf"]) =>
  C({name, variants, behaviors, build: (p, v) => {
    const d = new Doc(SEL_DOC, VARIANTS[v])
    p.let("sel", op("selection.create", {ranges: ranges.map(([a, h, assoc]) => {
      const A = d.at(a[0], a[1]), H = d.at(h[0], h[1])
      return A == H ? cursor(A, assoc) : range(A, H, assoc)
    }), main}))
    mount(p, d, [conf === null ? op("ext.drawSelection") : op("ext.drawSelection", {config: conf}), op("ext.multipleSelections")], $("sel"))
    drawn(p)
  }})
const LAYERS = ["view.cursorLayer.markers.B1", "view.cursorLayer.markers.B2", "view.selectionLayer.markers.B1", "view.LayerConfig.markers.B1",
  "view.RectangleMarker.B1"]
selCase("D.single", [[[0, 2], [0, 2]]], 0, null, [...LAYERS, "view.cursorLayer.markers.B5"])
selCase("D.range", [[[0, 1], [0, 3]]], 0, null, [...LAYERS, "view.cursorLayer.markers.B3", "view.cursorLayer.markers.B4", "view.drawMainRange.B1"])
selCase("D.rangeBackward", [[[0, 3], [0, 1]]], 0, null, [...LAYERS, "view.cursorLayer.markers.B4"])
selCase("D.rangeNoCursor", [[[0, 1], [0, 3]]], 0, {drawRangeCursor: false}, [...LAYERS, "view.cursorLayer.markers.B3"])
selCase("D.multi", [[[0, 1], [0, 1]], [[0, 3], [0, 5]], [[1, 2], [1, 0]]], 1, null, [...LAYERS, "view.cursorLayer.markers.B3"])
selCase("D.multiMainFirst", [[[0, 1], [0, 1]], [[0, 3], [0, 5]], [[1, 2], [1, 0]]], 0, null, ["view.cursorLayer.markers.B2", "view.cursorLayer.markers.B1"])
selCase("D.multiNoRangeCursor", [[[0, 1], [0, 1]], [[0, 3], [0, 5]]], 1, {drawRangeCursor: false}, [...LAYERS, "view.cursorLayer.markers.B3"])
selCase("D.rangeAcrossLines", [[[0, 2], [1, 2]]], 0, null, [...LAYERS, "view.cursorLayer.markers.B4"])
selCase("D.headAssoc", [[[0, 1], [0, 3], -1]], 0, null, ["view.cursorLayer.markers.B4"])
selCase("D.headAssocAfter", [[[0, 1], [0, 6], 1]], 0, null, ["view.cursorLayer.markers.B4"])
selCase("D.cursorAssoc", [[[0, 6], [0, 6], -1], [[1, 0], [1, 0], 1]], 0, null, ["view.cursorLayer.markers.B2", "view.RectangleMarker.forRange.B1"])
selCase("D.touching", [[[0, 1], [0, 3]], [[0, 3], [0, 5]]], 0, null, ["view.cursorLayer.markers.B1", "view.selectionLayer.markers.B1"])
selCase("D.unsorted", [[[1, 2], [1, 3]], [[0, 0], [0, 1]], [[0, 4], [0, 4]]], 0, null, ["view.cursorLayer.markers.B1", "view.selectionLayer.markers.B1"])
C({name: "D.update", behaviors: ["view.cursorLayer.update.B1", "view.cursorLayer.update.B2", "view.cursorLayer.update.B3", "view.cursorLayer.update.B4",
  "view.cursorLayer.mount.B1", "view.setBlinkRate.B1", "view.configChanged.B1", "view.selectionLayer.B1", "view.selectionLayer.update.B1"], build: p => {
  p.let("comp", op("compartment.make"))
  mount(p, "abc\ndef", [op("compartment.of", {comp: $("comp"), ext: op("ext.drawSelection")})])
  const name = () => item(layerDesc("cm-cursorLayer"), "animationName")
  p.o("mounted", layerDesc("cm-cursorLayer")); p.o("selectionLayerStyle", item(layerDesc("cm-selectionLayer"), "style"))
  p.let("elt", op("view.layerElement", {view: V, cls: "cm-cursorLayer"}))
  p.do(op("view.dispatch", {view: V, spec: {selection: {anchor: 1}}})); p.o("sel1", name())
  p.do(op("view.dispatch", {view: V, spec: {selection: {anchor: 1}}})); p.o("sameSelAgain", name())
  p.do(op("view.dispatch", {view: V, spec: {changes: {from: 0, insert: "x"}}})); p.o("docChangeNoSel", name())
  p.do(op("view.dispatch", {view: V, spec: {}})); p.o("emptyTr", name())
  p.do(op("view.dispatchAll", {view: V, specs: [{selection: {anchor: 2}}, {selection: {anchor: 3}}]})); p.o("twoTrs", name())
  p.do(op("view.dispatchAll", {view: V, specs: [{selection: {anchor: 2}}, {}]})); p.o("oneOfTwo", name())
  p.adv(); p.o("afterMeasure", name())
  p.do(op("view.dispatch", {view: V, spec: {changes: {from: 0, insert: "y"}, selection: {anchor: 1}}})); p.o("docChangeWithSel", name())
  for (const [k, rate] of [["r0", 0], ["r700", 700], ["rNeg", -5], ["rHalf", 0.5], ["rSame", 0.5]] as [string, number][]) {
    p.do(op("view.dispatch", {view: V, spec: rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.drawSelection", {config: {cursorBlinkRate: rate}})})})}))
    p.o(k, rec({name: name(), duration: item(layerDesc("cm-cursorLayer"), "animationDuration"),
      sameElement: op("same", {a: $("elt"), b: op("view.layerElement", {view: V, cls: "cm-cursorLayer"})})}))
  }
}})
C({name: "D.negativeHeight", variants: ["ascii", "astral"], behaviors: ["view.RectangleMarker.adjust.B1", "view.RectangleMarker.update.B2",
  "view.selectionLayer.markers.B1", "view.rectanglesForRange.B8", "view.LayerView.draw.B2"], build: (p, v) => {
  // a selection piece of negative height (a range ending inside a block replace, view.rectanglesForRange.B8) drawn into
  // an element a taller piece used before, then into a fresh element
  const d = new Doc(REPL_DOC, VARIANTS[v])
  p.let("deco", op("decoration.set", {of: [op("deco.range", {deco: op("decoration.replace", {spec: rec({widget: op("widget.block", {height: 60}), block: true})}),
    from: d.at(1, 0), to: d.at(2, 2)})]}))
  p.let("sel", op("selection.create", {ranges: [range(1, d.at(3, 1))]}))
  mount(p, d, [op("ext.decorations", {set: $("deco")}), op("ext.drawSelection")], $("sel"))
  p.do(op("layer.tag", {view: V, cls: "cm-selectionLayer"}))
  p.o("across", kids("cm-selectionLayer"))
  p.do(op("view.dispatch", {view: V, spec: {selection: {anchor: 1, head: d.at(1, 2)}}})); p.adv()
  p.o("endInsideReused", kids("cm-selectionLayer"))
  p.do(op("view.dispatch", {view: V, spec: {selection: {anchor: 0}}})); p.adv()
  p.do(op("view.dispatch", {view: V, spec: {selection: {anchor: 1, head: d.at(1, 2)}}})); p.adv()
  p.o("endInsideFresh", kids("cm-selectionLayer"))
}})
C({name: "D.update.redraws", behaviors: ["view.cursorLayer.update.B4", "view.selectionLayer.update.B1", "view.configChanged.B1"], build: p => {
  // the elements each layer holds after each kind of update, with the elements tagged to see redraws
  p.let("comp", op("compartment.make"))
  p.let("sel", op("selection.create", {ranges: [range(1, 3)]}))
  mount(p, "abc\ndef", [op("compartment.of", {comp: $("comp"), ext: op("ext.drawSelection")})], $("sel"))
  const tag = () => { p.do(op("layer.tag", {view: V, cls: "cm-cursorLayer"})); p.do(op("layer.tag", {view: V, cls: "cm-selectionLayer"})) }
  const snap = (k: string) => { p.adv(); p.o(k, rec({cursor: kids("cm-cursorLayer"), selection: kids("cm-selectionLayer")})); tag() }
  tag()
  p.do(op("view.dispatch", {view: V, spec: {selection: {anchor: 2, head: 5}}})); snap("selection")
  p.do(op("view.dispatch", {view: V, spec: {changes: {from: 0, insert: "zz"}}})); snap("docChange")
  p.do(op("view.dispatch", {view: V, spec: rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.drawSelection", {config: {drawRangeCursor: false}})})})}))
  snap("reconfigured")
  p.do(op("view.dispatch", {view: V, spec: rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.drawSelection", {config: {drawRangeCursor: false}})})})}))
  snap("reconfiguredEqual")
}})
C({name: "D.viewport", variants: BIG, behaviors: ["view.selectionLayer.update.B1", "view.selectionLayer.markers.B1", "view.rectanglesForRange.B2"], build: (p, v) => {
  const d = new Doc(Array.from({length: 400}, (_, i) => "l*" + i), VARIANTS[v])
  mount(p, d, [op("ext.drawSelection"), height(200)])
  p.do(op("view.dispatch", {view: V, spec: {selection: {anchor: 0, head: d.length}}})); p.adv()
  p.o("vp0", op("view.viewport", {view: V})); p.o("before", kids("cm-selectionLayer")); p.o("cursorBefore", kids("cm-cursorLayer"))
  p.do(op("view.dispatch", {view: V, spec: rec({effects: op("effect.scrollIntoView", {pos: d.at(299, 0), y: "start"})})})); p.adv(200)
  p.o("vp1", op("view.viewport", {view: V})); p.o("after", kids("cm-selectionLayer")); p.o("cursorAfter", kids("cm-cursorLayer"))
}})
C({name: "D.scaled", behaviors: ["view.selectionLayer.markers.B1", "view.cursorLayer.markers.B2"], build: p => {
  p.let("sel", op("selection.create", {ranges: [range(1, 6)]}))
  mount(p, "abc\ndef", [op("ext.drawSelection"), scaled(1.5)], $("sel"))
  drawn(p); p.o("cursorLayer", layerDesc("cm-cursorLayer")); p.o("selectionLayer", layerDesc("cm-selectionLayer"))
}})
C({name: "D.rtl", variants: ["ascii", "astral"], behaviors: ["view.selectionLayer.markers.B1", "view.cursorLayer.markers.B2", "view.getBase.B2"], build: (p, v) => {
  const d = new Doc(["a*c אבג", "def"], VARIANTS[v])
  p.let("sel", op("selection.create", {ranges: [range(d.at(0, 1), d.at(1, 1)), cursor(d.at(0, 6))]}))
  mount(p, d, [op("ext.drawSelection"), op("ext.multipleSelections"), op("ext.contentAttributes", {attrs: {dir: "rtl"}})], $("sel"))
  drawn(p)
}})
// seeded drawSelection cases
for (let i = 0; i < 24; i++) {
  const seed = SEED + 200 + i
  C({name: "seeded.draw." + i, seed, behaviors: ["view.cursorLayer.markers.B1", "view.cursorLayer.markers.B2", "view.cursorLayer.markers.B3",
    "view.cursorLayer.markers.B4", "view.selectionLayer.markers.B1"], build: p => {
    const rand = rng(seed)
    const text = randomDoc(rand), n = 1 + rand.int(4), wrap = rand.chance(0.3)
    const rs: any[] = []
    for (let k = 0; k < n; k++) { const a = randomPos(rand, text), h = rand.chance(0.4) ? a : randomPos(rand, text); rs.push(a == h ? cursor(a) : range(a, h)) }
    p.let("sel", op("selection.create", {ranges: rs, main: rand.int(n)}))
    const conf = rand.chance(0.3) ? {drawRangeCursor: false} : null
    mount(p, text, [conf ? op("ext.drawSelection", {config: conf}) : op("ext.drawSelection"), op("ext.multipleSelections"), ...(wrap ? [op("ext.lineWrapping")] : [])], $("sel"))
    drawn(p)
  }})
}

// ===================================================================== scrollPastEnd (probe-page-draw.ts S.*)
C({name: "S.extension", behaviors: ["view.scrollPastEnd.B1"], build: p => {
  p.o("length", op("ext.length", {of: op("ext.scrollPastEnd")}))
  p.let("e1", op("ext.scrollPastEnd")); p.let("e2", op("ext.scrollPastEnd"))
  p.o("samePlugin", op("same", {a: item($("e1"), 0), b: item($("e2"), 0)}))
}})
const spe = (p: P, exts: any[], doc = "a\nb", detached = false) => {
  p.let("spe", op("ext.scrollPastEnd"))
  p.let("s", op("state.create", {doc, extensions: [$("spe"), ...exts]}))
  p.let("v", op("view.mount", {state: $("s"), ...(detached ? {detached: true} : {})}))
}
const speValue = () => op("scrollPastEnd.value", {view: V, ext: $("spe")})
const style = () => op("view.contentAttr", {view: V, name: "style"})
C({name: "S.autoHeight", behaviors: ["view.scrollPastEnd.plugin.B1", "view.scrollPastEnd.plugin.update.B3", "view.scrollPastEnd.B1"], build: p => {
  spe(p, [])
  p.o("beforeMeasure", rec({value: speValue(), style: style()}))
  p.adv()
  p.o("afterMeasure", rec({value: speValue(), style: style(), editorHeight: op("vs.editorHeight", {view: V}), geometry: geometry()}))
  for (let i = 0; i < 3; i++) {
    p.do(op("view.dispatch", {view: V, spec: {selection: {anchor: i % 2}}})); p.adv()
    p.o("later" + i, rec({value: speValue(), editorHeight: op("vs.editorHeight", {view: V})}))
  }
  p.do(op("view.requestMeasure", {view: V})); p.adv()
  p.o("remeasured", rec({value: speValue(), editorHeight: op("vs.editorHeight", {view: V})}))
}})
for (const h of [300, 100, 27, 26])
  C({name: "S.fixed" + h, behaviors: ["view.scrollPastEnd.plugin.update.B1", "view.scrollPastEnd.plugin.update.B2", "view.scrollPastEnd.B1"], build: p => {
    spe(p, [height(h)]); p.adv()
    p.o("value", speValue()); p.o("style", style()); p.o("editorHeight", op("vs.editorHeight", {view: V})); p.o("geometry", geometry())
  }})
C({name: "S.tiny", behaviors: ["view.scrollPastEnd.plugin.update.B2"], build: p => {
  spe(p, [height(10)]); p.adv()
  p.o("value", speValue()); p.o("style", style()); p.o("editorHeight", op("vs.editorHeight", {view: V}))
}})
C({name: "S.resize", behaviors: ["view.scrollPastEnd.plugin.update.B1", "view.scrollPastEnd.plugin.update.B2"], build: p => {
  p.let("comp", op("compartment.make"))
  spe(p, [op("compartment.of", {comp: $("comp"), ext: height(300)})]); p.adv()
  p.o("at300", speValue())
  p.do(op("view.dispatch", {view: V, spec: rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: height(200)})})})); p.adv()
  p.o("at200", speValue()); p.o("style200", style())
  p.do(op("view.dispatch", {view: V, spec: rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: height(10)})})})); p.adv()
  p.o("at10", speValue()); p.o("style10", style())
  p.do(op("view.dispatch", {view: V, spec: {selection: {anchor: 1}}})); p.adv()
  p.o("unchanged", speValue())
}})
C({name: "S.scaled", behaviors: ["view.scrollPastEnd.plugin.update.B1"], build: p => {
  spe(p, [scaled(2, 300)]); p.adv()
  p.o("value", speValue()); p.o("editorHeight", op("vs.editorHeight", {view: V})); p.o("geometry", geometry())
}})
C({name: "S.detached", behaviors: ["view.scrollPastEnd.plugin.B1", "view.scrollPastEnd.plugin.update.B2"], build: p => {
  spe(p, [], "a", true); p.adv()
  p.o("value", speValue()); p.o("style", style()); p.o("editorHeight", op("vs.editorHeight", {view: V}))
  p.do(op("view.dispatch", {view: V, spec: {selection: {anchor: 1}}})); p.adv(); p.o("afterUpdate", speValue())
}})
C({name: "S.crashed", behaviors: ["view.scrollPastEnd.B2"], build: p => {
  p.let("log", lst([]))
  spe(p, [op("ext.exceptionSink", {log: $("log")}), height(300)]); p.adv()
  p.o("before", style())
  p.do(op("plugin.crash", {view: V, ext: $("spe")}))
  p.do(op("view.dispatch", {view: V, spec: {selection: {anchor: 1}}})); p.adv()
  p.o("errors", op("copy", {of: $("log")})); p.o("style", style()); p.o("value", speValue())
}})
C({name: "S.combined", behaviors: ["view.scrollPastEnd.B1"], build: p => {
  spe(p, [op("ext.contentAttributes", {attrs: {style: "color: red"}}), height(300)]); p.adv()
  p.o("style", style())
}})

// ===================================================================== run
async function main() {
  const errors: string[] = []
  const built: {item: string, behaviors: string[], input: any, limit?: number}[] = []
  for (const c of cases) for (const platform of c.platforms ?? ["linux"]) for (const v of c.variants ?? [""]) {
    const p = new P()
    c.build(p, v || "ascii")
    for (const id of c.behaviors) if (!ITEM.has(id)) errors.push(`${c.name}: no behavior ${id}`)
    const input: any = {case: c.name, ...(v ? {variant: v} : {}), ...(c.seed !== undefined ? {seed: c.seed} : {}),
      ...(platform != "linux" ? {platform} : {}), steps: p.steps, out: p.out}
    built.push({item: ITEM.get(c.behaviors[0])!, behaviors: c.behaviors, input: {...input, __platform: platform}, limit: c.limit})
  }
  if (errors.length) throw new Error(errors.join("\n"))
  const b = await openBrowser({crate: "ferrum-view", chunk: "layer"})
  const engines: Record<string, any> = {}
  for (const pl of ["linux", "mac", "windows"]) engines[pl] = await b.stamp(pl as any)
  const write = fixtureWriter(FIXTURES)
  for (const f of built) {
    const {__platform, ...rest} = f.input
    // the run gets the encoded input, as a replay does (NaN and the like reach the page as the interpreter decodes them)
    const input = encode({engine: engines[__platform], ...rest})
    write(f.item, f.behaviors, input, f.limit ? b.run(input, f.limit) : b.run(input))
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
