// Page probe of the gutter chunk's S2 (a) run (docs/parity/ferrum-view/cards/spec-auditor.md "gutter (a)"): the gutter
// mechanism of mirrors/cm6/view/src/gutter.ts (gutter, gutters, gutterView, UpdateContext, SingleGutterView,
// GutterElement, lineNumbers, highlightActiveLineGutter) in the browser runner's page (linux, the test font, line
// height 22.390625, docs/parity/ferrum-view/oracle/cm6/metrics.json; the base theme pads the content 4 px above and
// below). Each case builds its own view and destroys it.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/gutter/probe-page-gutter.ts
import {EditorView, GutterMarker, gutter, gutters, lineNumbers, highlightActiveLineGutter, gutterLineClass,
  gutterWidgetClass, lineNumberMarkers, lineNumberWidgetMarker, Decoration, WidgetType} from "@codemirror/view"
import {EditorState, EditorSelection, Compartment, StateField, StateEffect, RangeSet} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const mount = (doc: string | any, extensions: any[] = [], sel?: any) => {
  const v = new EditorView({state: EditorState.create({doc, extensions, selection: sel}), parent: parent()})
  clock().advance(100); return v
}
const fixed = (h = 200) => EditorView.theme({"&": {height: h + "px"}})
const settle = () => clock().advance(100)

let log: any[] = []
let nodeSeq = 0
// A marker with a DOM node; `id` is its content and equality, `cls` its elementClass.
class MD extends GutterMarker {
  constructor(readonly id: string, readonly cls = "") { super() }
  get elementClass() { return this.cls }
  eq(o: MD) { return o.id == this.id && o.cls == this.cls }
  toDOM() { const s = document.createElement("span"); s.textContent = this.id; s.dataset.n = String(++nodeSeq); log.push(["toDOM", this.id, nodeSeq]); return s }
  destroy(dom: Node) { log.push(["destroy", this.id, (dom as HTMLElement).dataset?.n ?? dom.textContent]) }
}
// A class-only marker.
class MC extends GutterMarker {
  constructor(readonly cls: string) { super() }
  get elementClass() { return this.cls }
  eq(o: MC) { return o.cls == this.cls }
  destroy(dom: Node) { log.push(["destroyMC", this.cls]) }
}
// A marker without eq override (identity only).
class MI extends GutterMarker {
  constructor(readonly id: string) { super() }
  toDOM() { const s = document.createElement("span"); s.textContent = this.id; s.dataset.n = String(++nodeSeq); log.push(["toDOM", this.id, nodeSeq]); return s }
  destroy(dom: Node) { log.push(["destroy", this.id, (dom as HTMLElement).dataset?.n]) }
}
class Blk extends WidgetType {
  constructor(readonly name: string, readonly h = 30) { super() }
  eq(o: Blk) { return o.name == this.name }
  toDOM() { const d = document.createElement("div"); d.style.height = this.h + "px"; d.textContent = this.name; return d }
  get estimatedHeight() { return this.h }
}

const els = (col: Element) => Array.from(col.children).map(e => [e.className, (e as HTMLElement).getAttribute("style"), e.textContent,
  Array.from(e.childNodes).map(n => (n as HTMLElement).dataset?.n ?? "#text")])
const snap = (v: EditorView) => Array.from(v.scrollDOM.querySelectorAll(".cm-gutters")).map(g => ({
  cls: g.className, aria: g.getAttribute("aria-hidden"), style: g.getAttribute("style"),
  cols: Array.from(g.children).map(c => ({cls: c.className, els: els(c)}))}))
const scrollKids = (v: EditorView) => Array.from(v.scrollDOM.children).map(c => c.className)
const margins = (v: EditorView) => v.state.facet(EditorView.coveredMargins).map(f => { const m = f(v); return m ? {...m, elt: (m.elt as HTMLElement).className} : m })
const set = (...r: [number, GutterMarker][]) => RangeSet.of(r.map(([p, m]) => m.range(p)), true)
const setEff = StateEffect.define<RangeSet<GutterMarker>>()
const markerField = (init: RangeSet<GutterMarker>) => StateField.define<RangeSet<GutterMarker>>({
  create: () => init, update: (v, tr) => { for (let e of tr.effects) if (e.is(setEff)) v = e.value; return v.map(tr.changes) }})

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // G.struct: lineNumbers on three lines
  {
    const v = mount("a\nb\nc", [lineNumbers()])
    out["G.struct"] = {snap: snap(v), scrollKids: scrollKids(v), contentHeight: v.contentHeight, margins: margins(v)}
    v.destroy()
  }

  // G.spacer: the spacer's text by line count, and an empty document
  {
    const r: any = {}
    for (const n of [1, 9, 10, 99, 100, 1000]) {
      const v = mount(Array.from({length: n}, (_, i) => "x").join("\n"), [lineNumbers()])
      r[n] = (v.scrollDOM.querySelector(".cm-lineNumbers")!.firstElementChild as HTMLElement).textContent
      v.destroy()
    }
    const v = mount("", [lineNumbers()])
    r.empty = snap(v)
    v.destroy()
    out["G.spacer"] = r
  }

  // G.spacerUpdate: 9 lines, insert a 10th; the spacer element and its text
  {
    const v = mount("1\n2\n3\n4\n5\n6\n7\n8\n9", [lineNumbers()])
    const sp = v.scrollDOM.querySelector(".cm-lineNumbers")!.firstElementChild as HTMLElement
    sp.dataset.mark = "sp"
    v.dispatch({changes: {from: v.state.doc.length, insert: "\n10"}})
    const sp2 = v.scrollDOM.querySelector(".cm-lineNumbers")!.firstElementChild as HTMLElement
    out["G.spacerUpdate"] = {sameElement: sp2.dataset.mark == "sp", text: sp2.textContent, style: sp2.getAttribute("style")}
    v.dispatch({changes: {from: v.state.doc.line(10).from - 1, to: v.state.doc.length}})
    out["G.spacerUpdate"].afterShrink = (v.scrollDOM.querySelector(".cm-lineNumbers")!.firstElementChild as HTMLElement).textContent
    v.destroy()
  }

  // G.customSpacer: initialSpacer/updateSpacer with client markers; which spacer markers get destroy
  {
    log = []
    let n = 0
    const g = gutter({initialSpacer: () => new MD("sp0"), updateSpacer: (s, u) => { log.push(["updateSpacer", (s as MD).id, u.docChanged]); return u.docChanged ? new MD("sp" + (++n)) : s }})
    const v = mount("a\nb", [g])
    out["G.customSpacer"] = {initial: snap(v), log0: [...log]}
    log = []
    v.dispatch({selection: {anchor: 1}})
    out["G.customSpacer"].selOnly = [...log]
    log = []
    v.dispatch({changes: {from: 0, insert: "z"}})
    out["G.customSpacer"].docChange = {log: [...log], snap: snap(v)}
    log = []
    v.destroy()
    out["G.customSpacer"].destroyLog = [...log]
  }

  // G.markers: marker order, positions not at a line start, class-only markers, empty lines' gap
  {
    const doc = "l1\nl2\nl3\nl4\nl5"  // l1 0, l2 3, l3 6, l4 9, l5 12
    const s1 = set([0, new MD("a")], [0, new MC("c1")], [3, new MD("b")], [4, new MD("x")], [12, new MD("e")])
    const s2 = set([0, new MD("s2")], [3, new MC("c2")])
    for (const empty of [false, true]) {
      log = []
      const v = mount(doc, [gutter({markers: () => [s1, s2], renderEmptyElements: empty})])
      out["G.markers." + empty] = {snap: snap(v), log: [...log]}
      v.destroy()
    }
    // a single set, not an array
    const v = mount(doc, [gutter({markers: () => s1})])
    out["G.markers.single"] = snap(v)
    v.destroy()
    // a non-empty marker range spanning a line start, and one starting mid-line covering the next line start
    const sp = RangeSet.of([new MD("span").range(1, 7)])
    const v2 = mount(doc, [gutter({markers: () => sp})])
    out["G.markers.span"] = snap(v2)
    v2.destroy()
  }

  // G.lineMarker: arguments and placement
  {
    const calls: any[] = []
    const s1 = set([3, new MD("b")])
    const v = mount("l1\nl2\nl3", [gutter({markers: () => s1, lineMarker: (view, line, others) => {
      calls.push([line.from, line.to, line.top, line.height, others.map((m: any) => m.id ?? m.cls)])
      return line.from == 6 ? null : new MD("L" + line.from)
    }})])
    out["G.lineMarker"] = {calls, snap: snap(v)}
    v.destroy()
  }

  // G.setMarkers: node reuse, toDOM and destroy order, on one line
  {
    log = []
    const A = new MD("A"), B = new MD("B"), C = new MD("C")
    const f = markerField(set([0, A], [0, B]))
    const v = mount("xy", [f, gutter({markers: view => view.state.field(f)})])
    const steps: any[] = [{log: [...log], snap: snap(v)[0].cols[0].els}]
    const go = (s: RangeSet<GutterMarker>) => { log = []; v.dispatch({effects: setEff.of(s)}); steps.push({log: [...log], snap: snap(v)[0].cols[0].els}) }
    go(set([0, new MD("A")], [0, C]))        // A equal by eq, B -> C
    go(set([0, C]))                          // A removed
    go(set([0, B], [0, new MD("C")]))        // B inserted before an equal C
    go(set([0, new MD("C")], [0, B]))        // reorder: C matched first, B after
    go(set([0, new MC("k")], [0, new MD("C")], [0, new MC("k2")]))  // class markers around
    go(RangeSet.empty)                       // element removed
    out["G.setMarkers"] = steps
    log = []
    v.destroy()
    out["G.setMarkers.destroy"] = [...log]
  }

  // G.identity: markers without eq are equal only by identity
  {
    log = []
    const I = new MI("I")
    const f = markerField(set([0, I]))
    const v = mount("xy", [f, gutter({markers: view => view.state.field(f)})])
    log = []
    v.dispatch({effects: setEff.of(set([0, I]))})
    const same = [...log]
    log = []
    v.dispatch({effects: setEff.of(set([0, new MI("I")]))})
    out["G.identity"] = {sameInstance: same, newInstance: [...log]}
    v.destroy()
  }

  // G.triggers: which updates resync (counted by lineMarker calls)
  {
    let calls = 0
    let flag = false
    const toggle = StateEffect.define<null>()
    const mk = (lmc: any) => gutter({lineMarker: () => { calls++; return null }, lineMarkerChange: lmc})
    const r: any = {}
    const v = mount("a\nb\nc", [mk(null)])
    calls = 0; v.dispatch({selection: {anchor: 1}}); r.selNoLmc = calls
    calls = 0; v.dispatch({changes: {from: 0, insert: "q"}}); r.docChange = calls
    calls = 0; v.dispatch({effects: toggle.of(null)}); r.effectOnly = calls
    v.destroy()
    const v2 = mount("a\nb\nc", [mk((u: any) => { flag = u.selectionSet; return flag })])
    calls = 0; v2.dispatch({selection: {anchor: 1}}); r.selLmcTrue = calls
    calls = 0; v2.dispatch({effects: toggle.of(null)}); r.effectLmcFalse = calls
    v2.destroy()
    out["G.triggers"] = r
  }

  // G.lineClass: gutterLineClass and highlightActiveLineGutter, in a line-number gutter and an empty custom gutter
  {
    const sel = EditorSelection.create([EditorSelection.cursor(0), EditorSelection.cursor(1), EditorSelection.cursor(5)], 0)
    const v = mount("ab\ncd\nef", [EditorState.allowMultipleSelections.of(true), lineNumbers(), highlightActiveLineGutter(), gutter({class: "g2"})], sel)
    out["G.lineClass"] = {snap: snap(v), facet: (() => { const r: any[] = []; for (const s of v.state.facet(gutterLineClass)) { const c = s.iter(); while (c.value) { r.push([c.from, c.to, c.value.elementClass]); c.next() } } return r })()}
    v.dispatch({selection: {anchor: 7}})
    out["G.lineClass"].moved = snap(v)
    v.destroy()
    // a gutterLineClass marker with toDOM appears in every gutter
    const v2 = mount("ab\ncd", [lineNumbers(), gutter({class: "g2"}), gutterLineClass.of(set([3, new MD("LC", "lc")]))])
    out["G.lineClass.toDOM"] = snap(v2)
    v2.destroy()
  }

  // G.widgets: block widgets, widgetMarker, gutterWidgetClass, lineNumberWidgetMarker
  {
    const doc = "l1\nl2\nl3\nl4"  // l1 0, l2 3, l3 6, l4 9
    const deco = Decoration.set([
      Decoration.widget({widget: new Blk("W1"), block: true, side: -1}).range(3),
      Decoration.widget({widget: new Blk("W2"), block: true, side: 1}).range(5),
      Decoration.replace({widget: new Blk("R"), block: true}).range(6, 11),
    ], true)
    const wcalls: any[] = []
    const v = mount(doc, [EditorView.decorations.of(deco), lineNumbers(),
      gutter({class: "gw", widgetMarker: (view, w, b) => { wcalls.push([(w as Blk).name, b.from, b.to, b.top, b.height, Array.isArray(b.type) ? "composite" : b.type]); return (w as Blk).name == "W2" ? null : new MD("wm-" + (w as Blk).name) }}),
      gutterWidgetClass.of((view, w, b) => (w as Blk).name == "W2" ? new MC("wc") : null),
      lineNumberWidgetMarker.of(() => null), lineNumberWidgetMarker.of((view, w) => (w as Blk).name == "R" ? new MD("lnw") : null),
      lineNumberWidgetMarker.of(() => new MD("never"))])
    out["G.widgets"] = {snap: snap(v), wcalls,
      blocks: v.viewportLineBlocks.map(b => [b.from, b.to, b.top, b.height, Array.isArray(b.type) ? b.type.map((x: any) => [x.from, x.to, x.type, x.top, x.height]) : b.type])}
    v.destroy()
    // a composite line block whose second text part follows a block replace inside the line
    const deco2 = Decoration.set([Decoration.replace({widget: new Blk("M"), block: true}).range(1, 7)])
    const v2 = mount(doc, [EditorView.decorations.of(deco2), lineNumbers(), gutter({class: "ge", renderEmptyElements: true})])
    out["G.widgets.composite"] = {snap: snap(v2),
      blocks: v2.viewportLineBlocks.map(b => [b.from, b.to, b.top, b.height, Array.isArray(b.type) ? b.type.map((x: any) => [x.from, x.to, x.type, x.top, x.height]) : b.type])}
    v2.destroy()
  }

  // G.reconfigure: the set of gutters changes
  {
    log = []
    const comp = new Compartment
    const sA = set([0, new MD("a")]), sB = set([0, new MD("b")]), sC = set([0, new MD("c")])
    const gA = gutter({class: "A", markers: () => sA, initialSpacer: () => new MD("spA")})
    const gB = gutter({class: "B", markers: () => sB})
    const gC = gutter({class: "C", markers: () => sC})
    const v = mount("xy", [comp.of([gA, gB])])
    const colB = v.scrollDOM.querySelector(".B") as HTMLElement
    colB.dataset.mark = "B"
    log = []
    v.dispatch({effects: comp.reconfigure([gC, gB])})
    out["G.reconfigure"] = {log: [...log], snap: snap(v), sameB: (v.scrollDOM.querySelector(".B") as HTMLElement).dataset.mark == "B"}
    log = []
    v.dispatch({effects: comp.reconfigure([])})
    out["G.reconfigure"].toNone = {log: [...log], snap: snap(v), scrollKids: scrollKids(v), margins: margins(v)}
    v.destroy()
  }

  // G.after: side "after"
  {
    const comp = new Compartment
    const v = mount("a\nb", [lineNumbers(), comp.of(gutter({class: "aft", side: "after", markers: () => set([0, new MD("z")])}))])
    out["G.after"] = {snap: snap(v), scrollKids: scrollKids(v), margins: margins(v)}
    v.dispatch({effects: comp.reconfigure([])})
    out["G.after"].removed = {snap: snap(v), scrollKids: scrollKids(v), margins: margins(v)}
    v.destroy()
    // an after gutter added only by a later reconfiguration
    const v2 = mount("a\nb", [lineNumbers(), comp.of([])])
    v2.dispatch({effects: comp.reconfigure(gutter({class: "late", side: "after"}))})
    out["G.after.late"] = {snap: snap(v2), scrollKids: scrollKids(v2)}
    v2.destroy()
  }

  // G.fixed: gutters({fixed: false}), and toggling it
  {
    const comp = new Compartment
    const v = mount("a\nb", [lineNumbers(), comp.of(gutters({fixed: false}))])
    out["G.fixed"] = {style: snap(v)[0].style, margins: margins(v)}
    v.dispatch({effects: comp.reconfigure(gutters())})
    out["G.fixed"].refixed = {style: snap(v)[0].style, margins: margins(v)}
    v.dispatch({effects: comp.reconfigure([gutters({fixed: false}), gutters({fixed: true}), gutters()])})
    out["G.fixed"].mixed = {style: snap(v)[0].style}
    v.destroy()
    // no gutter at all: only the plugin
    const v2 = mount("a", [gutters()])
    out["G.fixed.noGutter"] = {snap: snap(v2), margins: margins(v2)}
    v2.destroy()
  }

  // G.rtl: coveredMargins in a right-to-left editor
  {
    const v = mount("a\nb", [lineNumbers(), gutter({side: "after", class: "aft", renderEmptyElements: true}), EditorView.contentAttributes.of({dir: "rtl"})])
    const r = (e: Element) => { const b = e.getBoundingClientRect(); return [b.left, b.right] }
    out["G.rtl"] = {dir: v.textDirection, margins: margins(v), before: r(v.scrollDOM.querySelector(".cm-gutters-before")!), after: r(v.scrollDOM.querySelector(".cm-gutters-after")!), scrollKids: scrollKids(v)}
    v.destroy()
    const v2 = mount("a\nb", [lineNumbers(), gutter({side: "after", class: "aft", renderEmptyElements: true})])
    const v3 = mount("a\nb", [lineNumbers(), gutter({side: "after", class: "aft", renderEmptyElements: true}), EditorView.editorAttributes.of({dir: "rtl"})])
    out["G.rtlEditor"] = {dir: v3.textDirection, margins: margins(v3), before: r(v3.scrollDOM.querySelector(".cm-gutters-before")!), after: r(v3.scrollDOM.querySelector(".cm-gutters-after")!)}
    v3.destroy()
    out["G.ltr"] = {dir: v2.textDirection, margins: margins(v2), before: r(v2.scrollDOM.querySelector(".cm-gutters-before")!), after: r(v2.scrollDOM.querySelector(".cm-gutters-after")!)}
    v2.destroy()
  }

  // G.formatNumber and the lineNumberConfig combine
  {
    const fmt = (n: number, s: EditorState) => "#" + n + "/" + s.doc.lines
    const v = mount("a\nb", [lineNumbers({formatNumber: fmt})])
    out["G.formatNumber"] = snap(v)
    v.destroy()
    try { const v2 = mount("a", [lineNumbers({formatNumber: fmt}), lineNumbers({formatNumber: n => "x" + n})]); out["G.formatNumber.conflict"] = snap(v2); v2.destroy() }
    catch (e) { out["G.formatNumber.conflict"] = {throws: String(e)} }
    const v3 = mount("a", [lineNumbers({formatNumber: fmt}), lineNumbers({formatNumber: fmt}), lineNumbers()])
    out["G.formatNumber.same"] = snap(v3)
    v3.destroy()
    // changing the config redraws the numbers (lineMarkerChange)
    const comp = new Compartment
    const v4 = mount("a\nb", [lineNumbers(), comp.of(lineNumbers({formatNumber: n => "n" + n}))])
    ;(v4.scrollDOM.querySelector(".cm-lineNumbers") as HTMLElement).dataset.mark = "old"
    v4.dispatch({effects: comp.reconfigure(lineNumbers({formatNumber: n => "m" + n}))})
    out["G.formatNumber.reconf"] = {snap: snap(v4), sameColumn: (v4.scrollDOM.querySelector(".cm-lineNumbers") as HTMLElement).dataset.mark == "old"}
    v4.destroy()
    // domEventHandlers of two lineNumbers configs: chained per event name
    const hl: any[] = []
    const v5 = mount("a\nb", [lineNumbers({domEventHandlers: {mousedown: (view, line) => { hl.push(["first", line.from]); return false }}}),
      lineNumbers({domEventHandlers: {mousedown: (view, line) => { hl.push(["second", line.from]); return true }, mouseup: (view, line) => { hl.push(["up", line.from]); return false }}})])
    const el2 = v5.scrollDOM.querySelectorAll(".cm-lineNumbers .cm-gutterElement")[2] as HTMLElement
    const r2 = el2.getBoundingClientRect()
    const ev = new MouseEvent("mousedown", {bubbles: true, cancelable: true, clientX: r2.left + 2, clientY: r2.top + 2})
    el2.dispatchEvent(ev)
    const ev2 = new MouseEvent("mouseup", {bubbles: true, cancelable: true, clientX: 1, clientY: r2.top + 2})
    v5.scrollDOM.querySelector(".cm-lineNumbers")!.dispatchEvent(ev2)
    out["G.lineNumberHandlers"] = {calls: hl, downPrevented: ev.defaultPrevented, upPrevented: ev2.defaultPrevented}
    v5.destroy()
  }

  // G.lnMarkers: lineNumberMarkers with and without toDOM
  {
    const v = mount("a\nb\nc", [lineNumbers(), lineNumberMarkers.of(set([2, new MD("BP")], [4, new MC("cls")]))])
    out["G.lnMarkers"] = snap(v)
    v.destroy()
  }

  // G.text: line numbers over CRLF, lone CR, U+2028, astral characters
  {
    const v = mount("a\r\nb\rc d\n\u{1D400}e\n", [lineNumbers(), highlightActiveLineGutter()], EditorSelection.single(12))
    out["G.text"] = {lines: v.state.doc.lines, starts: Array.from({length: v.state.doc.lines}, (_, i) => v.state.doc.line(i + 1).from), snap: snap(v)}
    v.destroy()
  }

  // G.wrap: a wrapped line's element height
  {
    const v = mount("short\n" + "word ".repeat(40) + "\nend", [lineNumbers(), EditorView.lineWrapping])
    out["G.wrap"] = {snap: snap(v), blocks: v.viewportLineBlocks.map(b => [b.from, b.top, b.height])}
    v.destroy()
  }

  // G.viewport: a document taller than the editor
  {
    let calls: number[] = []
    const lines = Array.from({length: 200}, (_, i) => "line " + (i + 1)).join("\n")
    const f = markerField(RangeSet.empty)
    const v = mount(lines, [fixed(200), f, lineNumbers(), gutter({class: "gv", markers: view => view.state.field(f), lineMarker: (view, l) => { calls.push(l.from); return null }})])
    const sum = (v: EditorView) => { const col = v.scrollDOM.querySelector(".cm-lineNumbers")!; const e = Array.from(col.children); return {n: e.length, first: [e[1]?.textContent, (e[1] as HTMLElement)?.getAttribute("style")], last: [e[e.length - 1].textContent, (e[e.length - 1] as HTMLElement).getAttribute("style")], viewport: [v.viewport.from, v.viewport.to], minHeight: (v.scrollDOM.querySelector(".cm-gutters") as HTMLElement).style.minHeight} }
    out["G.viewport"] = {top: sum(v), lineMarkerCalls: calls.length}
    v.scrollDOM.scrollTop = 2000; v.measure(); settle()
    out["G.viewport"].scrolled = sum(v)
    out["G.viewport"].firstBlock = [v.viewportLineBlocks[0].from, v.viewportLineBlocks[0].top]
    // a marker set change outside the viewport does not resync
    // from no set to a set: RangeSet.eq counts the non-empty sets first
    calls = []
    v.dispatch({effects: setEff.of(set([0, new MD("far")]))})
    out["G.viewport"].emptyToOutside = calls.length
    // a marker set change outside the viewport does not resync
    calls = []
    v.dispatch({effects: setEff.of(set([0, new MD("far")], [10, new MD("far2")]))})
    out["G.viewport"].outsideChange = calls.length
    calls = []
    v.dispatch({effects: setEff.of(set([0, new MD("far")], [v.viewportLineBlocks[3].from, new MD("near")]))})
    out["G.viewport"].insideChange = calls.length
    v.destroy()
  }

  // G.mapMode: a marker at a line start whose preceding character is deleted
  {
    const f = markerField(set([3, new MD("m3")]))
    const v = mount("ab\ncd", [f, gutter({markers: view => view.state.field(f)})])
    v.dispatch({changes: {from: 2, to: 3}})
    out["G.mapMode.delBefore"] = {doc: v.state.doc.toString(), size: v.state.field(f).size, snap: snap(v)}
    v.destroy()
    const v2 = mount("ab\ncd", [f, gutter({markers: view => view.state.field(f)})])
    v2.dispatch({changes: {from: 3, to: 4}})
    out["G.mapMode.delAfter"] = {doc: v2.state.doc.toString(), size: v2.state.field(f).size, pos: (() => { const c = v2.state.field(f).iter(); return c.from })()}
    v2.destroy()
  }

  return out
}
