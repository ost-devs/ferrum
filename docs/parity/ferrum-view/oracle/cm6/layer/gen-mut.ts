// Survivor generator of chunk `layer` (ferrum-view): the fixtures the S4 survivor run (docs/parity/ferrum-view/cards/
// spec-auditor.md "layer, survivors") wrote so that a fixture tells apart, from cm6, a mutant of
// docs/parity/ferrum-view/raw/layer-mutants.jsonl that T8 left `survived` (tools/spec_mutants.py). Each case names the
// rows it kills. It appends to docs/parity/ferrum-view/fixtures/layer.jsonl after gen-s4.ts's F0295
// (fixtureWriter(path, false), ids from F0296); oracle/cm6/order.json runs it after gen-s4.ts. Run from the repository
// root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/layer/gen-mut.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added the marker class "KC" of
// marker.client and view.layerKidRects, under "Ops of the survivor run"), run in the page of tools/cm6/browser.ts, each
// program in a fresh document and realm, on the page of the input's `platform` (linux when absent; ios for the iOS
// branch of draw-selection.ts:111, browser.ios being read once at module load). Case names start with "M.".
//
// Seed: none: every case is fixed (no draw from rng).
// Count: 23 fixtures, F0296 to F0318 (the cases times their variants).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input, single element, many: a layer with no destroy hook (M.destroy.noHook), one client marker against one
//     foreign child (M.draw.strayKC), two configurations (M.combine.rangeCursorTrueFalse);
//   equal and duplicate elements: two inline replacements of one length in one line (M.range.folds);
//   adjacent, overlapping, nested: lines whose glyph boxes overlap (M.range.overlap), a range ending where a hidden
//     widget ends (M.range.hiddenTo), a selection whose head sits on the line just past the viewport
//     (M.viewport.grow);
//   boundaries: an empty line at the viewport's start and end (M.wrap.emptyEdge), a range starting and ending at a
//     block widget (M.wrap.blockWidget), a replaced widget with a visual line break at a line's start (M.range.brStart);
//   consumer and extreme values: borders on the scroller in both directions (M.base.border.*), the iOS handles
//     reconfigured away (M.ios.reconfigureHandles);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the ascii and astral variants of every case that holds a
//     position; CRLF, lone CR and U+2028 are covered by gen.ts's variants and turn nothing in the code these cases reach;
//   100 times the typical size: the 3030-line document of M.wrap.emptyEdge.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/layer.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 296
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "layer") ITEM[r.id] = r.item_id }

// --- program builders (as gen-s4.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const rec = (o: any) => op("record", {of: o})
const lst = (xs: any[]) => op("list", {of: xs})
const add = (...xs: any[]) => op("add", {of: xs})
const item = (of: any, index: any) => op("item", {of, index})
const cap = (e: any) => op("capture", {do: e})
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
function mount(p: P, text: string, exts: any[] = [], sel?: any, view = "v") {
  p.let("s_" + view, op("state.create", {doc: text, ...(sel ? {selection: sel} : {}), extensions: exts}))
  p.let(view, op("view.mount", {state: $("s_" + view)}))
  p.adv()
}
const range = (anchor: any, head: any) => op("selection.range", {anchor, head})
const cursor = (pos: any) => op("selection.cursor", {pos})
const forRange = (r: any, cls = "s") => op("marker.forRange", {view: V, cls, range: r})
const kids = (cls: string) => op("view.layerKids", {view: V, cls})
const geometry = () => op("view.geometry", {view: V})
const coords = (pos: any, side?: number) => op("view.coordsAtPos", {view: V, pos, ...(side !== undefined ? {side} : {})})
const replace = (widget: any, block = false) => op("decoration.replace", {spec: rec(block ? {widget, block: true} : {widget})})
const decos = (p: P, ranges: [any, number, number][]) =>
  p.let("deco", op("decoration.set", {of: ranges.map(([deco, from, to]) => op("deco.range", {deco, from, to}))}))

type Case = {name: string, behaviors: string[], variants?: string[], platforms?: string[], build: (p: P, v: string) => void}
const cases: Case[] = []
const C = (c: Case) => cases.push(c)
const AA = ["ascii", "astral"]

// ===================================================================== rows 2: draw-selection.ts:30 drawRangeCursor `a || b`
// true then false: combineConfig calls the rule only for differing values (state config.ts:17-18), so `a || b` gives
// true where `b` alone gives false (F0136 has false then true, where both give true)
C({name: "M.combine.rangeCursorTrueFalse", behaviors: ["view.selectionConfig.combine.B3"], build: p => {
  p.o("config", op("drawSelection.config", {state: op("state.create", {extensions: [
    op("ext.drawSelection", {config: {drawRangeCursor: true}}), op("ext.drawSelection", {config: {drawRangeCursor: false}})]})}))
}})

// ===================================================================== rows 73, 74: layer.ts:87 getBase's direction test
// a scroller with a 7 px left and a 3 px right border: rect.left and rect.right - clientWidth differ by the two borders,
// so each direction's formula gives another origin than the other's; layerKidRects shows where the drawn selection
// pieces land against coordsAtPos
const BORDER = theme({".cm-scroller": {borderLeft: "7px solid red", borderRight: "3px solid blue"}})
for (const dir of ["ltr", "rtl"])
  C({name: "M.base.border." + dir, variants: AA, behaviors: [dir == "ltr" ? "view.getBase.B1" : "view.getBase.B2", "view.RectangleMarker.forRange.B1"],
    build: (p, v) => {
    const d = new Doc(["a*c", "def"], STAR[v])
    mount(p, d.text, [BORDER, op("ext.drawSelection"), ...(dir == "rtl" ? [op("ext.contentAttributes", {attrs: {dir: "rtl"}})] : [])],
      range(d.at(0, 1), d.at(0, 2)))
    p.o("geometry", geometry())
    p.o("coordsFrom", coords(d.at(0, 1))); p.o("coordsTo", coords(d.at(0, 2)))
    p.o("cursor", forRange(cursor(d.at(0, 1))))
    p.o("range", forRange(range(d.at(0, 1), d.at(0, 2))))
    p.o("selection", kids("cm-selectionLayer"))
    p.o("selectionRects", op("view.layerKidRects", {view: V, cls: "cm-selectionLayer"}))
  }})

// ===================================================================== rows 79, 82: layer.ts:98 wrappedLine's null hit
// a wrapped editor scrolled into 3000 empty lines: the viewport starts and ends on an empty line, whose block {P, P}
// posAtCoords reports outside the viewport (cursor.ts:212: viewport.from >= block.to, viewport.to <= block.from), so
// both hits are null and wrappedLine returns the block; skipping that return gives {P, 0}
C({name: "M.wrap.emptyEdge", variants: AA, behaviors: ["view.wrappedLine.B2", "view.rectanglesForRange.B5"], build: (p, v) => {
  const d = new Doc([...Array.from({length: 30}, () => "x*"), ...Array.from({length: 3000}, () => "")], STAR[v])
  mount(p, d.text, [op("ext.lineWrapping"), theme({"&": {height: "300px"}})])
  p.do(op("view.scroll", {view: V, top: 30000})); p.do(op("view.requestMeasure", {view: V})); p.adv(); p.adv()
  p.o("vp", op("view.viewport", {view: V}))
  p.o("edgeFrom", op("view.elementAtHeight", {view: V, height: 30000}))
  p.o("fromEdge", forRange(range(item($("vp"), "from"), add(item($("vp"), "from"), 2))))
  p.o("toEdge", forRange(range(add(item($("vp"), "to"), -2), item($("vp"), "to"))))
}})

// ===================================================================== rows 101, 107: layer.ts:116, :118 `visualStart && (...)`
// a block widget start or end block with lineWrapping on: the text test keeps wrappedLine from being called with a
// null block
C({name: "M.wrap.blockWidget", variants: AA, behaviors: ["view.rectanglesForRange.B5", "view.rectanglesForRange.B7"], build: (p, v) => {
  const d = new Doc(["a*", "cde", "fg"], STAR[v])
  decos(p, [[replace(op("widget.block", {height: 30}), true), d.at(1, 0), d.at(1, 3)]])
  mount(p, d.text, [op("ext.lineWrapping"), op("ext.decorations", {set: $("deco")})])
  p.o("blocks", op("view.blocks", {view: V}))
  p.o("fromWidget", cap(forRange(range(d.at(1, 0), d.at(2, 1)))))
  p.o("toWidget", cap(forRange(range(1, d.at(1, 3)))))
}})

// ===================================================================== row 112: layer.ts:120 `... && visualStart.to == visualEnd.to`
// a replaced widget holding one <br> at the line's start: its first visual line is {0, 1} and the second {0, line end}
// (both hits on the widget give its start), so the two visual lines share `from` and differ in `to`
C({name: "M.range.brStart", variants: AA, behaviors: ["view.rectanglesForRange.B6", "view.rectanglesForRange.B7", "view.wrappedLine.B3"],
  build: (p, v) => {
  const d = new Doc(["a*cd", "ef"], STAR[v])
  decos(p, [[replace(op("widget.inline", {breaks: 1, br: true})), 0, 1]])
  mount(p, d.text, [op("ext.decorations", {set: $("deco")})])
  p.o("blocks", op("view.blocks", {view: V}))
  p.o("toSecondRow", forRange(range(0, d.at(0, 3))))
  p.o("toStar", forRange(range(0, d.at(0, 2))))
  p.o("toLineEnd", forRange(range(0, d.at(0, 4))))
  p.o("afterWidget", forRange(range(1, d.at(0, 3))))
  p.o("widgetOnly", forRange(range(0, 1)))
}})

// ===================================================================== row 140: layer.ts:129 `top.bottom < bottom.top && ...`
// a line height of 6 px under 18 px glyph boxes: the top part's bottom lies below the bottom part's top, and the
// pieces are left overlapping (no midpoint)
C({name: "M.range.overlap", variants: AA, behaviors: ["view.rectanglesForRange.B9", "view.rectanglesForRange.B19"], build: (p, v) => {
  const d = new Doc(["a*c", "def", "ghi"], STAR[v])
  mount(p, d.text, [theme({".cm-line": {lineHeight: "6px"}})])
  p.o("blocks", op("view.blocks", {view: V}))
  p.o("coordsFrom", coords(d.at(0, 1))); p.o("coordsTo", coords(d.at(1, 1)))
  p.o("twoLines", forRange(range(d.at(0, 1), d.at(1, 1))))
  p.o("threeLines", forRange(range(d.at(0, 1), d.at(2, 1))))
}})

// ===================================================================== row 149: layer.ts:155 `!fromCoords || !toCoords`
// a range ending at the end of a hidden (display: none) replaced widget: coordsAtPos(to, -2) is null while the start's
// coordinates exist, so the span adds nothing
C({name: "M.range.hiddenTo", variants: AA, behaviors: ["view.rectanglesForRange.B18", "view.rectanglesForRange.B16"], build: (p, v) => {
  const d = new Doc(["a*cdef", "gh"], STAR[v])
  decos(p, [[replace(op("widget.inline", {breaks: 0, hidden: true})), d.at(0, 2), d.at(0, 4)]])
  mount(p, d.text, [op("ext.decorations", {set: $("deco")})])
  p.o("coordsFromStart", coords(0, 2)); p.o("coordsWidgetEndBefore", coords(d.at(0, 4), -2))
  p.o("coordsWidgetStartAfter", coords(d.at(0, 2), 2))
  p.o("toWidgetEnd", cap(forRange(range(0, d.at(0, 4)))))
  p.o("toInside", cap(forRange(range(0, d.at(0, 3)))))
  p.o("fromOneToWidgetEnd", cap(forRange(range(1, d.at(0, 4)))))
}})

// ===================================================================== rows 175, 177, 178: layer.ts:168 the visible-range filter
// two inline replacements of 25 characters (at least the 20 of computeVisibleRanges, viewstate.ts:567-570) split one
// line into three visible ranges; a range inside one of them walks only that one
C({name: "M.range.folds", variants: AA, behaviors: ["view.rectanglesForRange.B14", "view.rectanglesForRange.B6"], build: (p, v) => {
  const d = new Doc(["a*" + "x".repeat(25) + "cd" + "y".repeat(25) + "ef"], STAR[v])
  const w = () => replace(op("widget.inline", {breaks: 0}))
  decos(p, [[w(), d.at(0, 2), d.at(0, 27)], [w(), d.at(0, 29), d.at(0, 54)]])
  mount(p, d.text, [op("ext.decorations", {set: $("deco")})])
  p.o("visibleRanges", op("view.visibleRanges", {view: V}))
  p.o("first", forRange(range(0, d.at(0, 2))))
  p.o("middle", forRange(range(d.at(0, 27), d.at(0, 29))))
  p.o("last", forRange(range(d.at(0, 54), d.at(0, 56))))
}})

// ===================================================================== row 236: layer.ts:294 `if (this.layer.destroy)`
// drawSelection's layers have no destroy hook: destroying the view with an exception sink logs nothing
C({name: "M.destroy.noHook", behaviors: ["view.LayerView.destroy.B1", "view.LayerConfig.destroy.B1"], build: p => {
  p.let("log", lst([]))
  mount(p, "abc", [op("ext.drawSelection"), op("ext.exceptionSink", {log: $("log")})])
  p.o("layersBefore", op("view.scrollerChildren", {view: V}))
  p.do(op("view.destroy", {view: V}))
  p.o("log", op("let", {value: $("log")}))
}})

// ===================================================================== row 225: layer.ts:274 `... && this.drawn[oldI].constructor`
// a mount callback's foreign child and a client marker (KC) whose update reads nothing of the old marker: the
// condition reads drawn[0].constructor of an empty drawn list and throws before update is called, in each measure
C({name: "M.draw.strayKC", behaviors: ["view.LayerView.draw.B6", "view.LayerView.draw.B2"], build: p => {
  p.let("log", lst([])); p.let("rec", op("recorder.make"))
  p.let("box", op("box.make", {value: lst([op("marker.client", {cls: "KC", id: "a", rec: $("rec")})])}))
  mount(p, "abc", [op("ext.layer", {config: op("layer.config", {above: true, cls: "L", source: $("box"), rec: $("rec"), mount: "stray"})}),
    op("ext.exceptionSink", {log: $("log")})])
  p.o("calls", op("recorder.take", {of: $("rec")}))
  p.o("kids", kids("L"))
  p.o("log", op("let", {value: $("log")}))
}})

// ===================================================================== row 45: draw-selection.ts:122 `... || configChanged(update)`
// on iOS the selection layer draws the main range's handles from the configuration alone: reconfiguring
// iosSelectionHandles to false, with no other change, removes them
C({name: "M.ios.reconfigureHandles", platforms: ["ios"], variants: AA, behaviors: ["view.selectionLayer.update.B1", "view.selectionLayer.markers.B3"],
  build: (p, v) => {
  const d = new Doc(["ab*def"], STAR[v])
  p.let("comp", op("compartment.make"))
  mount(p, d.text, [op("compartment.of", {comp: $("comp"), ext: op("ext.drawSelection")})], range(1, d.at(0, 4)))
  p.o("before", kids("cm-selectionLayer"))
  p.do(op("view.dispatch", {view: V, spec: rec({effects: op("effect.reconfigure", {comp: $("comp"),
    ext: op("ext.drawSelection", {config: {iosSelectionHandles: false}})})})}))
  p.adv()
  p.o("after", kids("cm-selectionLayer")); p.o("cursorAfter", kids("cm-cursorLayer"))
}})

// ===================================================================== row 47: draw-selection.ts:122 `... || update.viewportChanged`
// a 37-line document in a 350 px editor, selected from position 0 to the end: the viewport computed at mount runs to
// the end of line 35 (line heights estimated before the first measure), and line 36, the head's line, is drawn as
// its own line viewport (viewstate.ts:193-200), so the document view has no gap. Scrolled by 480 px and measured, the
// viewport no longer covers the visible bottom (viewstate.ts:436-438) and becomes 0 to the end: line 36 is already
// drawn and no gap changes, so the document view does not redraw and docViewUpdate does not run (the client layer
// "probe", which redraws on docViewUpdate by default, gets no markers call); the measure's update has viewport true
// and geometry false, and only viewportChanged asks the selection layer for new markers, which now reach line 36
C({name: "M.viewport.grow", variants: AA, behaviors: ["view.selectionLayer.update.B1", "view.rectanglesForRange.B2"], build: (p, v) => {
  const d = new Doc(Array.from({length: 37}, (_, i) => "l*" + i), STAR[v])
  p.let("rec", op("recorder.make")); p.let("box", op("box.make", {value: lst([])}))
  mount(p, d.text, [op("ext.drawSelection"), theme({"&": {height: "350px"}}),
    op("ext.layer", {config: op("layer.config", {above: false, cls: "probe", source: $("box"), rec: $("rec")})})], range(0, d.length))
  p.adv()
  p.let("drop", op("recorder.take", {of: $("rec")}))
  p.o("viewportBefore", op("view.viewport", {view: V})); p.o("before", kids("cm-selectionLayer"))
  p.do(op("view.scroll", {view: V, top: 480})); p.do(op("view.requestMeasure", {view: V}))
  p.adv(); p.adv()
  p.o("viewportAfter", op("view.viewport", {view: V})); p.o("after", kids("cm-selectionLayer"))
  p.o("updates", op("recorder.take", {of: $("rec")}))
}})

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
