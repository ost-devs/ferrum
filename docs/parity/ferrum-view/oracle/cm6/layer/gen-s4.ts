// S4 generator of chunk `layer` (ferrum-view): the fixtures the layer matcher (docs/parity/ferrum-view/cards/spec-auditor.md
// "layer matcher", S4 item 2) added to settle the entries of docs/parity/ferrum-view/raw/layer-blind.jsonl that the
// pairing (tools/blind_pair.py) printed, to give fixtures to the iOS branches of draw-selection.ts that S2 left to a
// golden_note, and to reach the coverage sites of the chunk's scope. It appends to
// docs/parity/ferrum-view/fixtures/layer.jsonl after gen.ts's F0243 (fixtureWriter(path, false), ids from F0244);
// oracle/cm6/order.json runs it after gen.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/layer/gen-s4.ts
// Each fixture is a program of interp.ts (its header documents every op; the ops S4 added are under "Ops of S4"), run
// in the page of tools/cm6/browser.ts, each program in a fresh document and realm, on the page of the input's
// `platform` (linux when absent; ios, gecko and safari for the platform branches: browser.ios, browser.gecko and
// browser.webkit are read once, at module load, mirrors/cm6/view/src/browser.ts).
//
// Seed: none: every case is fixed (no draw from rng); the text variants are ascii and astral where an output or an
// input holds a position.
// Count: 50 fixtures, F0244 to F0293 (the cases times their variants and platforms).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input, single element, many: a configuration field set only to undefined (C.extraField), a single cursor, one range, three ranges (I.*); each element of drawSelection's
//     array alone (DS.parts);
//   equal and duplicate elements, the same object reused: two client markers with equal ids and different classes
//     (L.draw.ctor), the same marker list again;
//   adjacent, overlapping, nested: a forward and a backward range meeting at a soft-wrap point (D.direction.wrap);
//   boundaries: a cursor at a line's start and end where the edge character's direction differs from the line's
//     (F.cursor.bidiEdge), lines of 4000 and 4104 code units around MaxBidiLine 4096 (F.range.longBidi), a document
//     with no .cm-line element (F.range.noLine), a scroll to the middle of a 2000-line document during a pending
//     measure (L.measure.viewportDefer);
//   consumer and extreme values: cursorBlinkRate 1e9, 1e21, 0.30000000000000004, 1e-7, NaN (D.rateFormat);
//     RectangleMarker fields 1e21, 1e-7, 0.30000000000000004, -1e21 (R.draw.format); line padding 10.7 px and text
//     indent -5.5 px and 7 px (F.range.linePadding); content padding-top 50 px and a 100 px block widget on the
//     last line for scrollPastEnd (S.paddingTop, S.tallLastLine);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the ascii and astral variants; Hebrew in the bidi cases;
//     CRLF, lone CR and U+2028 are covered by gen.ts's variants and turn nothing in the code these cases reach;
//   100 times the typical size: the 2000-line document of L.measure.viewportDefer and the 4104-code-unit line of
//     F.range.longBidi.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/layer.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 244
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "layer") ITEM[r.id] = r.item_id }

// --- program builders (as gen.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const rec = (o: any) => op("record", {of: o})
const lst = (xs: any[]) => op("list", {of: xs})
const add = (...xs: any[]) => op("add", {of: xs})
const item = (of: any, index: any) => op("item", {of, index})
const V = $("v")

class P {
  steps: any[] = []
  out: Record<string, any> = {}
  let(as: string, e: any) { this.steps.push(e.op == "map" ? {op: "let", value: e, as} : {...e, as}); return $(as) }
  o(as: string, e: any) { const r = this.let(as, e); this.out[as] = r; return r }
  do(e: any) { this.steps.push(e) }
  adv(ms = 100) { this.do(op("clock.advance", {ms})) }
}

/** A document given as base lines where "*" stands for the variant's character (x in ascii, U+1D400 in astral). */
const STAR: Record<string, string> = {ascii: "x", astral: "\u{1D400}"}
class Doc {
  readonly lines: string[]
  readonly text: string
  constructor(readonly base: string[], readonly star: string) {
    this.lines = base.map(l => l.split("*").join(star))
    this.text = this.lines.join("\n")
  }
  at(line: number, col: number) {
    let p = 0
    for (let i = 0; i < line; i++) p += this.lines[i].length + 1
    const b = this.base[line]
    if (col > b.length) throw new Error(`at(${line}, ${col}): past the line`)
    for (let i = 0; i < col; i++) p += b[i] == "*" ? this.star.length : 1
    return p
  }
  get length() { return this.at(this.base.length - 1, this.base[this.base.length - 1].length) }
}
const theme = (spec: any) => op("ext.theme", {spec})
const height = (px: number) => theme({"&": {height: px + "px"}})
function mount(p: P, text: string, exts: any[] = [], sel?: any, view = "v") {
  p.let("s_" + view, op("state.create", {doc: text, ...(sel ? {selection: sel} : {}), extensions: exts}))
  p.let(view, op("view.mount", {state: $("s_" + view)}))
  p.adv()
}
const range = (anchor: any, head: any, assoc?: number) => op("selection.range", {anchor, head, ...(assoc !== undefined ? {assoc} : {})})
const cursor = (pos: any, assoc?: number) => op("selection.cursor", {pos, ...(assoc !== undefined ? {assoc} : {})})
const forRange = (r: any, cls = "s", view: any = V) => op("marker.forRange", {view, cls, range: r})
const kids = (cls: string, view: any = V) => op("view.layerKids", {view, cls})
const layerDesc = (cls: string, view: any = V) => op("view.layer", {view, cls})
const take = (r = "rec") => op("recorder.take", {of: $(r)})
const cfgOf = (args: any) => op("layer.config", {source: $("box"), rec: $("rec"), ...args})
const layerExt = (cfg: any) => op("ext.layer", {config: cfg})
const drawn = (p: P, view: any = V) => { p.o("cursor", kids("cm-cursorLayer", view)); p.o("selection", kids("cm-selectionLayer", view)) }

type Case = {name: string, behaviors: string[], variants?: string[], platforms?: string[], build: (p: P, v: string) => void}
const cases: Case[] = []
const C = (c: Case) => cases.push(c)

// ===================================================================== iOS: draw-selection.ts:7, :79, :108, :111-118
// The iOS page (tools/cm6/browser.ts UA "ios": browser.ios true, read at module load) gives drawMainRange false.
const IOS_DOC = ["ab*def", "gh*j"]
type R2 = [number, number]
const iosCase = (name: string, ranges: [R2, R2][], main: number, conf: any, behaviors: string[]) =>
  C({name, platforms: ["ios"], variants: ["ascii", "astral"], behaviors, build: (p, v) => {
    const d = new Doc(IOS_DOC, STAR[v])
    p.let("sel", op("selection.create", {ranges: ranges.map(([a, h]) => {
      const A = d.at(a[0], a[1]), H = d.at(h[0], h[1])
      return A == H ? cursor(A) : range(A, H)
    }), main}))
    mount(p, d.text, [conf === null ? op("ext.drawSelection") : op("ext.drawSelection", {config: conf}), op("ext.multipleSelections")], $("sel"))
    drawn(p)
  }})
const IOS = ["view.drawMainRange.B1", "view.selectionLayer.markers.B2", "view.selectionLayer.markers.B3", "view.cursorLayer.markers.B3",
  "view.cursorLayer.markers.B2", "view.selectionLayer.markers.B1"]
iosCase("I.range", [[[0, 1], [0, 4]]], 0, null, IOS)
iosCase("I.rangeBackward", [[[0, 4], [0, 1]]], 0, null, IOS)
iosCase("I.rangeNoHandles", [[[0, 1], [0, 4]]], 0, {iosSelectionHandles: false}, IOS)
iosCase("I.rangeNoHandlesNoRangeCursor", [[[0, 1], [0, 4]]], 0, {iosSelectionHandles: false, drawRangeCursor: false}, IOS)
iosCase("I.multi", [[[0, 1], [0, 1]], [[0, 3], [0, 5]], [[1, 2], [1, 0]]], 1, null, IOS)
iosCase("I.multiMainCursor", [[[0, 1], [0, 3]], [[0, 5], [0, 5]]], 1, null, IOS)
iosCase("I.cursor", [[[0, 2], [0, 2]]], 0, null, IOS)

// ===================================================================== drawSelection's parts and its theme
C({name: "DS.parts", behaviors: ["view.drawSelection.B1", "view.selectionConfig.combine.B1", "view.cursorLayer.B1", "view.selectionLayer.B1",
  "view.drawSelection.B3"], build: p => {
  p.let("ds", op("ext.drawSelection", {config: {cursorBlinkRate: 700}}))
  p.o("length", op("ext.length", {of: $("ds")}))
  for (let i = 0; i < 3; i++) {
    p.let("s" + i, op("state.create", {doc: "ab", extensions: [item($("ds"), i)]}))
    p.let("v" + i, op("view.mount", {state: $("s" + i)}))
  }
  p.adv()
  p.o("part0Config", op("drawSelection.config", {state: $("s0")}))
  for (let i = 0; i < 3; i++) p.o("part" + i + "ScrollerChildren", op("view.scrollerChildren", {view: $("v" + i)}))
  p.o("part3Rules", op("state.styleRules", {state: op("state.create", {extensions: [item($("ds"), 3)]})}))
  p.o("part4NativeSelectionHidden", op("state.nativeSelectionHidden", {state: op("state.create", {extensions: [item($("ds"), 4)]})}))
  p.o("noneNativeSelectionHidden", op("state.nativeSelectionHidden", {state: op("state.create", {extensions: []})}))
}})
C({name: "T.rules", platforms: ["linux", "ios", "gecko", "safari"], behaviors: ["view.drawSelection.B1", "view.drawMainRange.B1"], build: p => {
  // a client theme given before drawSelection: Prec.highest puts drawSelection's theme first in the styleModule facet
  p.o("rules", op("state.styleRules", {state: op("state.create", {extensions: [theme({".cm-line": {color: "red"}}), op("ext.drawSelection")]})}))
}})
C({name: "T.focus", behaviors: ["view.cursorLayer.mount.B1", "view.setBlinkRate.B1", "view.cursorLayer.update.B1"], build: p => {
  // what the base theme does with the layers' elements, unfocused and focused (theme.ts:115-170)
  mount(p, "abc\ndef", [op("ext.drawSelection")], op("selection.create", {ranges: [range(1, 2)]}))
  p.do(op("view.dispatch", {view: V, spec: {selection: {anchor: 1, head: 3}}})); p.adv()
  const snap = () => rec({
    hasFocus: op("view.hasFocus", {view: V}),
    focusedClass: op("view.className", {view: V}),
    cursorLayer: op("view.styleOf", {view: V, selector: ".cm-cursorLayer", props: ["animationName", "animationDuration", "animationIterationCount", "animationTimingFunction"]}),
    cursors: op("view.styleOf", {view: V, selector: ".cm-cursor", props: ["display"]}),
    backgrounds: op("view.styleOf", {view: V, selector: ".cm-selectionBackground", props: ["backgroundColor"]}),
  })
  p.o("unfocused", snap())
  p.do(op("view.focus", {view: V})); p.adv()
  p.o("focused", snap())
}})
C({name: "T.layerCss", behaviors: ["view.LayerView.constructor.B1"], build: p => {
  mount(p, "abc", [op("ext.drawSelection")], op("selection.create", {ranges: [range(0, 2)]}))
  p.o("layers", op("view.styleOf", {view: V, selector: ".cm-layer", props: ["position", "left", "top", "contain", "userSelect", "zIndex"]}))
  p.o("markers", op("view.styleOf", {view: V, selector: ".cm-layer > *", props: ["position"]}))
}})

// ===================================================================== selection direction at a soft-wrap point
C({name: "D.direction.wrap", variants: ["ascii", "astral"], behaviors: ["view.cursorLayer.markers.B4", "view.RectangleMarker.forRange.B1"], build: (p, v) => {
  const d = new Doc(["abc* ".repeat(40)], STAR[v])
  mount(p, d.text, [op("ext.drawSelection"), op("ext.lineWrapping")])
  p.let("wp", item(op("view.wrapPoints", {view: V, from: 0, to: d.length}), 0))
  p.o("wrapPoint", op("let", {value: $("wp")}))
  p.do(op("view.dispatch", {view: V, spec: rec({selection: op("selection.create", {ranges: [range(0, $("wp"))]})})})); p.adv()
  p.o("forwardEndingAtWrap", kids("cm-cursorLayer"))
  p.do(op("view.dispatch", {view: V, spec: rec({selection: op("selection.create", {ranges: [range(add($("wp"), 5), $("wp"))]})})})); p.adv()
  p.o("backwardStartingAtWrap", kids("cm-cursorLayer"))
  p.o("coordsBefore", op("view.coordsAtPos", {view: V, pos: $("wp"), side: -1}))
  p.o("coordsAfter", op("view.coordsAtPos", {view: V, pos: $("wp"), side: 1}))
}})

// ===================================================================== blink duration formatting (draw-selection.ts:101)
C({name: "D.rateFormat", behaviors: ["view.setBlinkRate.B1", "view.cursorLayer.update.B3"], build: p => {
  p.let("comp", op("compartment.make"))
  mount(p, "abc", [op("compartment.of", {comp: $("comp"), ext: op("ext.drawSelection")})])
  for (const [k, rate] of [["r1e9", 1e9], ["r1e21", 1e21], ["rFloat", 0.1 + 0.2], ["r1e7neg", 1e-7], ["rNaN", NaN], ["r300", 300]] as [string, number][]) {
    p.do(op("view.dispatch", {view: V, spec: rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.drawSelection", {config: {cursorBlinkRate: rate}})})})}))
    p.o(k, rec({duration: item(layerDesc("cm-cursorLayer"), "animationDuration"), style: item(layerDesc("cm-cursorLayer"), "style")}))
  }
}})

// ===================================================================== scrollPastEnd: last line height, top padding
const spe = (p: P, exts: any[], doc = "a\nb") => {
  p.let("spe", op("ext.scrollPastEnd"))
  p.let("s", op("state.create", {doc, extensions: [$("spe"), ...exts]}))
  p.let("v", op("view.mount", {state: $("s")}))
}
const speValue = () => op("scrollPastEnd.value", {view: V, ext: $("spe")})
const geometry = () => op("view.geometry", {view: V})
// The ascii variant's document is "a\nb" (no variant field in its input, as written first); the astral variant, added
// after C.extraField so that the ids before it stay, puts U+1D400 in place of each letter.
const SPE_DOC: Record<string, string> = {ascii: "a\nb", astral: "\u{1D400}\n\u{1D400}"}
const tallLastLine: Case = {name: "S.tallLastLine", behaviors: ["view.scrollPastEnd.plugin.update.B1"], build: (p, v) => {
  const doc = SPE_DOC[v]
  p.let("deco", op("decoration.set", {of: [op("deco.range", {deco: op("decoration.widget", {spec: rec({widget: op("widget.block", {height: 100}), block: true, side: 1})}), from: doc.length})]}))
  spe(p, [height(300), op("ext.decorations", {set: $("deco")})], doc); p.adv(); p.adv()
  p.o("value", speValue()); p.o("geometry", geometry()); p.o("blocks", op("view.blocks", {view: V}))
}}
C(tallLastLine)
const paddingTop: Case = {name: "S.paddingTop", behaviors: ["view.scrollPastEnd.plugin.update.B1"], build: (p, v) => {
  spe(p, [height(300), theme({".cm-content": {paddingTop: "50px"}})], SPE_DOC[v]); p.adv(); p.adv()
  p.o("value", speValue()); p.o("geometry", geometry())
}}
C(paddingTop)

// ===================================================================== layer mechanism
// The ascii variant's document is "line\n" 2000 times; the astral variant (added after C.extraField) "li\u{1D400}e\n".
const VD_LINE: Record<string, string> = {ascii: "line\n", astral: "li\u{1D400}e\n"}
const viewportDefer: Case = {name: "L.measure.viewportDefer", behaviors: ["view.LayerView.update.B3", "view.LayerView.update.B2", "view.LayerView.measure.B1"], build: (p, v) => {
  // a measure the layer requested is pending when the scroller moves to the middle of a 2000-line document: the
  // measure loop defers the requests of its round whose viewport changed (editorview.ts:463-464), so markers runs
  // after the update that reports the viewport change
  p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: []}))
  p.let("s", op("state.create", {doc: VD_LINE[v].repeat(2000), extensions: [height(200), layerExt(cfgOf({above: true, cls: "vd", ret: true}))]}))
  p.let("v", op("view.mount", {state: $("s")})); p.adv(); p.adv()
  p.let("drop", take()); p.o("viewportBefore", op("view.viewport", {view: V}))
  p.do(op("view.scroll", {view: V, top: 20000}))
  p.do(op("view.dispatch", {view: V, spec: {}}))
  p.o("callsBeforeFrame", take())
  p.adv()
  p.o("callsInFrame", take()); p.o("viewportAfter", op("view.viewport", {view: V}))
}}
C(viewportDefer)
C({name: "L.draw.ctor", behaviors: ["view.sameMarker.B1", "view.LayerView.draw.B1", "view.LayerView.draw.B2"], build: p => {
  p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: []}))
  p.let("s", op("state.create", {doc: "a", extensions: [layerExt(cfgOf({above: true, cls: "ct", ret: true}))]}))
  p.let("v", op("view.mount", {state: $("s")})); p.adv(); p.let("drop", take())
  const M = (cls: string) => op("marker.client", {cls, id: "x", rec: $("rec")})
  for (const [k, cls] of [["s1.KA", "KA"], ["s2.KBsameId", "KB"], ["s3.KBagain", "KB"], ["s4.KNsameId", "KN"]] as [string, string][]) {
    p.do(op("box.set", {of: $("box"), value: lst([M(cls)])}))
    p.do(op("view.dispatch", {view: V, spec: {}})); p.adv()
    p.o(k, rec({calls: take(), kids: kids("ct")}))
  }
}})
for (const platform of ["gecko", "safari", "ios"])
  C({name: "L.draw.display." + platform, platforms: [platform], behaviors: ["view.LayerView.draw.B5"], build: p => {
    p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: []}))
    p.let("s", op("state.create", {doc: "a", extensions: [layerExt(cfgOf({above: true, cls: "d", ret: true}))]}))
    p.let("v", op("view.mount", {state: $("s")})); p.adv()
    p.o("firstEmpty", item(layerDesc("d"), "display"))
    p.do(op("box.set", {of: $("box"), value: lst([op("marker.client", {cls: "KN", id: "n", rec: $("rec")})])}))
    p.do(op("view.dispatch", {view: V, spec: {}})); p.adv(); p.o("drawn", item(layerDesc("d"), "display"))
    p.do(op("box.set", {of: $("box"), value: []}))
    p.do(op("view.dispatch", {view: V, spec: {}})); p.adv(); p.o("emptied", item(layerDesc("d"), "display"))
  }})
C({name: "R.draw.format", behaviors: ["view.RectangleMarker.adjust.B1", "view.RectangleMarker.draw.B1"], build: p => {
  for (const [k, l, t, w, h] of [["huge", 1e21, 1e-7, 0.1 + 0.2, 1e9], ["hugeNegative", -1e21, -1e-7, 1e21, 1e-7]] as [string, number, number, number, number][])
    p.o(k, op("dom.describe", {of: op("marker.draw", {of: op("marker.rect", {cls: "c", left: l, top: t, width: w, height: h})})}))
}})

// ===================================================================== rectangles: bidi edges, long lines, line padding, no line
C({name: "F.cursor.bidiEdge", variants: ["ascii", "astral"], behaviors: ["view.RectangleMarker.forRange.B1", "view.RectangleMarker.forRange.B3",
  "view.rectanglesForRange.B17"], build: (p, v) => {
  const d = new Doc(["a*c אבג", "אבג a*c"], STAR[v])
  mount(p, d.text)
  const e0 = d.at(0, 7), s1 = d.at(1, 0)
  p.o("lineEndAssocAfter", forRange(cursor(e0, 1))); p.o("lineEndAssocBefore", forRange(cursor(e0, -1)))
  p.o("lineStartAssocBefore", forRange(cursor(s1, -1))); p.o("lineStartAssocAfter", forRange(cursor(s1, 1)))
  p.o("rangeFromLineStart", forRange(range(s1, d.at(1, 2)))); p.o("rangeToLineEnd", forRange(range(d.at(0, 5), e0)))
  p.o("bidi1", op("view.bidiSpans", {view: V, line: 1})); p.o("bidi2", op("view.bidiSpans", {view: V, line: 2}))
}})
C({name: "F.range.longBidi", variants: ["ascii", "astral"], behaviors: ["view.rectanglesForRange.B15", "view.rectanglesForRange.B20"], build: (p, v) => {
  // line 1: 4104 code units in ascii (past MaxBidiLine 4096), line 2: 4000; both "a*c " then Hebrew words
  const d = new Doc(["a*c " + "אבג ".repeat(1025), "a*c " + "אבג ".repeat(999)], STAR[v])
  mount(p, d.text)
  p.o("bidi1", op("view.bidiSpans", {view: V, line: 1})); p.o("bidi2Count", op("count", {of: op("view.bidiSpans", {view: V, line: 2})}))
  p.o("longLine", forRange(range(d.at(0, 2), d.at(0, 10))))
  p.o("shortLine", forRange(range(d.at(1, 2), d.at(1, 10))))
}})
const PAD_DOC = ["ab*def", "gh*j", "kl*nop", "q*s"]
const padCase = (name: string, spec: any) =>
  C({name, variants: ["ascii", "astral"], behaviors: ["view.rectanglesForRange.B3", "view.rectanglesForRange.B20"], build: (p, v) => {
    const d = new Doc(PAD_DOC, STAR[v])
    mount(p, d.text, [theme(spec)])
    p.o("acrossLines", forRange(range(d.at(1, 2), d.at(3, 1))))
    p.o("lineRects", op("view.styleOf", {view: V, selector: ".cm-line", props: ["paddingLeft", "paddingRight", "textIndent"]}))
    p.o("geometry", geometry())
  }})
padCase("F.range.linePadding", {".cm-line": {paddingLeft: "10.7px", paddingRight: "20.9px", textIndent: "-5.5px"}})
padCase("F.range.lineIndentPositive", {".cm-line": {textIndent: "7px"}})
padCase("F.range.firstLinePadding", {".cm-line:first-child": {paddingLeft: "30px", paddingRight: "40px"}})
C({name: "F.range.noLine", variants: ["ascii", "astral"], behaviors: ["view.rectanglesForRange.B3", "view.rectanglesForRange.B7", "view.rectanglesForRange.B8",
  "view.drawForWidget.B1"], build: (p, v) => {
  // a block replace over the whole document: the content holds no .cm-line element (layer.ts:108, lineStyle null)
  const d = new Doc(["a*", "cd"], STAR[v])
  p.let("deco", op("decoration.set", {of: [op("deco.range", {deco: op("decoration.replace", {spec: rec({widget: op("widget.block", {height: 60}), block: true})}),
    from: 0, to: d.length})]}))
  mount(p, d.text, [op("ext.decorations", {set: $("deco")})])
  p.o("lines", op("view.styleOf", {view: V, selector: ".cm-line", props: ["paddingLeft"]}))
  p.o("whole", forRange(range(0, d.length)))
  p.o("geometry", geometry()); p.o("blocks", op("view.blocks", {view: V}))
}})
C({name: "F.range.noLine.twoWidgets", variants: ["ascii", "astral"], behaviors: ["view.rectanglesForRange.B3", "view.rectanglesForRange.B8",
  "view.drawForWidget.B1"], build: (p, v) => {
  // each line replaced by its own block widget: no .cm-line element, and a range over both draws a middle piece
  // whose sides are the content rect's edges (layer.ts:109-111 with lineStyle null)
  const d = new Doc(["a*", "cd"], STAR[v])
  const bw = (h: number) => op("decoration.replace", {spec: rec({widget: op("widget.block", {height: h}), block: true})})
  p.let("deco", op("decoration.set", {of: [op("deco.range", {deco: bw(30), from: 0, to: d.at(0, 2)}),
    op("deco.range", {deco: bw(40), from: d.at(1, 0), to: d.length})]}))
  mount(p, d.text, [op("ext.decorations", {set: $("deco")})])
  p.o("lines", op("view.styleOf", {view: V, selector: ".cm-line", props: ["paddingLeft"]}))
  p.o("whole", forRange(range(0, d.length)))
  p.o("geometry", geometry()); p.o("blocks", op("view.blocks", {view: V}))
}})

// ===================================================================== combineConfig beyond the three fields (state config.ts:14-21)
C({name: "C.extraField", behaviors: ["view.selectionConfig.combine.B5", "view.selectionConfig.combine.B1"], build: p => {
  const cfg = (configs: any[]) => op("capture", {do: op("drawSelection.config", {state: op("state.create", {extensions: configs.map(c => op("ext.drawSelection", {config: c}))})})})
  p.o("extraEqual", cfg([{cursorBlinkRate: 500, extra: "x"}, {extra: "x"}]))
  p.o("extraConflict", cfg([{extra: 1}, {extra: 2}]))
  p.o("undefinedOnly", cfg([{cursorBlinkRate: undefined}]))
  p.o("undefinedTwice", cfg([{cursorBlinkRate: undefined}, {cursorBlinkRate: undefined, drawRangeCursor: false}]))
}})

// ===================================================================== astral variants of the positional cases above
// (tools/chunk_checks.py check 2: their outputs hold numbers a result op returned), after every earlier id
C({...tallLastLine, variants: ["astral"]})
C({...paddingTop, variants: ["astral"]})
C({...viewportDefer, variants: ["astral"]})

// ===================================================================== run
async function main() {
  const errors: string[] = []
  const built: {item: string, behaviors: string[], input: any, platform: string}[] = []
  for (const c of cases) for (const platform of c.platforms ?? ["linux"]) for (const v of c.variants ?? [""]) {
    const p = new P()
    c.build(p, v || "ascii")
    for (const id of c.behaviors) if (!ITEM[id]) errors.push(`${c.name}: no behavior ${id}`)
    const input: any = {case: c.name, ...(v ? {variant: v} : {}), ...(platform != "linux" ? {platform} : {}), steps: p.steps, out: p.out}
    built.push({item: ITEM[c.behaviors[0]], behaviors: c.behaviors, input, platform})
  }
  if (errors.length) throw new Error(errors.join("\n"))
  const b = await openBrowser({crate: "ferrum-view", chunk: "layer"})
  const engines: Record<string, any> = {}
  for (const pl of new Set(built.map(f => f.platform))) engines[pl] = await b.stamp(pl as any)
  const write = fixtureWriter(FIXTURES, false)
  let n = FIRST_ID
  for (const f of built) {
    const input = encode({engine: engines[f.platform], ...f.input})
    write(f.item, f.behaviors, input, b.run(input), `F${String(n++).padStart(4, "0")}`)
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
