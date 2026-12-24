// Page probe of render (a), part 4 (docs/parity/ferrum-view/cards/spec-auditor.md "render (a), part 4"): DocView
// (mirrors/cm6/view/src/docview.ts): the decoration sources and their precedence (updateDeco), the block gaps
// (computeBlockGapDeco), what an update redraws (update, updateInner, findChangedDeco, findChangedWrappers), the
// minimum width, widget destruction (destroy, destroyDropped), the block and character rectangles (coordsAt, lineAt,
// coordsForChar, lineHasWidget, textDirectionAt), the measurements (measureVisibleLineHeights, measureTextSize) and
// scrolling a target into view (scrollIntoView); in the browser runner's page (linux; the runner's clock).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/render/probe-page-docview.ts
// Each case sets up only what its name states; values are what cm6 returned in the page.
import {EditorView, Decoration, WidgetType, BlockWrapper, ViewPlugin} from "@codemirror/view"
import {EditorState, RangeSet, StateField, StateEffect, EditorSelection} from "@codemirror/state"
import {DocTile, LineTile, WidgetTile, TextTile, MarkTile, BlockWrapperTile} from "../../../../../../.harness/view/cm6/view/src/tile"
import {BlockGapWidget} from "../../../../../../.harness/view/cm6/view/src/buildtile"
import {setEditContextFormatting, ScrollTarget} from "../../../../../../.harness/view/cm6/view/src/extension"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const settle = () => clock().advance(100)
const cap = (f: () => any) => { try { return f() } catch (e: any) { return {error: e.constructor.name, message: e.message} } }
const rect = (r: any) => r == null ? null : {left: r.left, right: r.right, top: r.top, bottom: r.bottom}

let log: any[] = []
class LW extends WidgetType {
  constructor(readonly name: string, readonly key: string = name, readonly opts: any = {}) { super() }
  eq(o: LW) { return o.key == this.key }
  toDOM() { log.push(["toDOM", this.name]); const s = document.createElement(this.opts.tag || "strong"); s.textContent = this.opts.text ?? this.name; if (this.opts.height) s.style.height = this.opts.height; if (this.opts.tag == "div") s.style.display = "block"; return s }
  destroy(dom: HTMLElement) { log.push(["destroy", this.name]) }
  coordsAt(dom: HTMLElement, pos: number, side: number) {
    if (this.opts.coords) { log.push(["coordsAt", this.name, pos, side]); return this.opts.coords }
    return null
  }
}

const mount = (d: string, extensions: any[] = []) => { const v = new EditorView({doc: d, extensions, parent: parent()}); settle(); return v }
const dv = (v: EditorView) => (v as any).docView
const deco = (ds: any[]) => EditorView.decorations.of(Decoration.set(ds, true))
const mk = (from: number, to: number, spec: any) => Decoration.mark(spec).range(from, to)
const wd = (pos: number, w: WidgetType, side = 0, extra: any = {}) => Decoration.widget({widget: w, side, ...extra}).range(pos)
const rp = (from: number, to: number, spec: any = {}) => Decoration.replace(spec).range(from, to)
const wraps = (ws: any[]) => EditorView.blockWrappers.of(RangeSet.of(ws, true))
const scroll = (height: number) => [EditorView.contentAttributes.of({style: "overflow: auto"}),
  EditorView.editorAttributes.of({style: `height: ${height}px`})]
const scroller = (height: number) => [EditorView.theme({"&": {height: height + "px"}, ".cm-scroller": {overflow: "auto"}})]

// The decoration sets of a view, summarized: size of each set, the ranges of each.
const setRanges = (s: any) => { const r: any[] = []; s.between(0, 1e9, (f: number, t: number, val: any) => { r.push([f, t, val.widget instanceof BlockGapWidget ? {gap: val.widget.height} : val.spec?.class ?? (val.widget ? (val.widget.name ?? val.widget.constructor.name) : "?")]) }); return r }

// A field of decorations a test replaces with an effect.
const setDeco = StateEffect.define<any>()
const decoField = (initial: any[] = []) => StateField.define<any>({
  create: () => Decoration.set(initial, true),
  update: (v, tr) => { for (const e of tr.effects) if (e.is(setDeco)) return Decoration.set(e.value, true); return v.map(tr.changes) },
  provide: f => EditorView.decorations.from(f)})
const setWrap = StateEffect.define<any>()
const wrapField = (initial: any[] = []) => StateField.define<any>({
  create: () => RangeSet.of(initial, true),
  update: (v, tr) => { for (const e of tr.effects) if (e.is(setWrap)) return RangeSet.of(e.value, true); return v.map(tr.changes) },
  provide: f => EditorView.blockWrappers.from(f)})

// Records what DocView.update returned and the ranges it passed to updateInner.
function spy(v: EditorView) {
  const d = dv(v), rec: any[] = []
  const up = d.update.bind(d), inner = d.updateInner.bind(d)
  d.updateInner = (changes: any[], comp: any) => { rec.push({ranges: changes.map((c: any) => [c.fromA, c.toA, c.fromB, c.toB])}); return inner(changes, comp) }
  d.update = (u: any) => { const r = up(u); rec.push({returned: r, transactions: u.transactions.length}); return r }
  return rec
}

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // D: updateDeco, the decoration sources in precedence order
  {
    let calls = 0
    const fnSet = Decoration.set([mk(0, 1, {class: "fn"})])
    const v = mount("abc\ndef", [
      deco([mk(1, 2, {class: "s1"})]),
      EditorView.decorations.of(() => { calls++; return fnSet }),
      EditorView.outerDecorations.of(Decoration.set([mk(2, 3, {class: "o1"})])),
      EditorView.outerDecorations.of(Decoration.set([mk(0, 3, {class: "o2"})]))])
    const d = dv(v)
    out["D.order"] = {count: d.decorations.length, dynamic: d.dynamicDecorationMap.slice(),
      sets: d.decorations.map(setRanges), first: d.decorations[0] === d.editContextFormatting,
      last: d.decorations[d.decorations.length - 1] === (v as any).viewState.lineGapDeco, fnCallsAfterMount: calls}
    v.dispatch({selection: {anchor: 1}})
    out["D.fnCalledPerUpdate"] = {afterSelection: calls}
    v.requestMeasure(); settle()
    out["D.fnCalledPerMeasure"] = {afterMeasure: calls}
    v.destroy()
  }
  {
    const v = mount("abc", [EditorView.outerDecorations.of(() => Decoration.none), deco([])])
    const d = dv(v)
    out["D.outerDynamic"] = {count: d.decorations.length, dynamic: d.dynamicDecorationMap.slice()}
    v.destroy()
    const v2 = mount("abc")
    out["D.none"] = {count: dv(v2).decorations.length, dynamic: dv(v2).dynamicDecorationMap.slice(), sets: dv(v2).decorations.map(setRanges)}
    v2.destroy()
  }
  {
    // Reconfiguring to fewer sources: entries of dynamicDecorationMap past the new length stay.
    const {Compartment} = await import("@codemirror/state")
    const c = new Compartment
    const v = mount("abc", [c.of([EditorView.decorations.of(() => Decoration.none), EditorView.decorations.of(() => Decoration.none),
      EditorView.decorations.of(() => Decoration.none)])])
    const before = dv(v).dynamicDecorationMap.slice()
    v.dispatch({effects: c.reconfigure([])})
    out["D.shrink"] = {before, after: dv(v).dynamicDecorationMap.slice(), count: dv(v).decorations.length}
    v.destroy()
  }
  {
    let calls = 0
    const w = BlockWrapper.create({tagName: "section"})
    const v = mount("ab\ncd", [EditorView.blockWrappers.of(() => { calls++; return RangeSet.of([w.range(0, 2)]) }),
      EditorView.blockWrappers.of(RangeSet.of([w.range(3, 5)]))])
    out["D.wrappers"] = {count: dv(v).blockWrappers.length, callsAfterMount: calls}
    v.dispatch({selection: {anchor: 1}})
    out["D.wrappersPerUpdate"] = {calls}
    v.destroy()
  }

  // G: computeBlockGapDeco
  {
    const v = mount("ab\ncd")
    out["G.fullyVisible"] = {viewports: (v as any).viewState.viewports.map((p: any) => [p.from, p.to]), gaps: setRanges(dv(v).computeBlockGapDeco())}
    v.destroy()
  }
  {
    const text = "line\n".repeat(999) + "end"
    const v = mount(text, scroller(200))
    v.scrollDOM.scrollTop = 6000; v.requestMeasure(); settle()
    const vs = (v as any).viewState
    const gaps = setRanges(dv(v).computeBlockGapDeco())
    out["G.middle"] = {viewport: [v.viewport.from, v.viewport.to], viewports: vs.viewports.map((p: any) => [p.from, p.to]), gaps,
      expectHeights: gaps.map((g: any) => vs.lineBlockAt(g[1]).bottom - vs.lineBlockAt(g[0]).top), scaleY: v.scaleY,
      gapSpec: (() => { let s: any = null; dv(v).computeBlockGapDeco().between(0, 1e9, (f: number, t: number, val: any) => { if (!s) s = {block: val.block, startSide: val.startSide, endSide: val.endSide, point: val.point, inclusive: val.spec.inclusive, isBlockGap: val.spec.isBlockGap} }); return s })(),
      sameAsDecorations: setRanges(dv(v).decorations[dv(v).decorations.length - 2])}
    v.dispatch({selection: {anchor: 2}})
    out["G.selectionViewport"] = {viewports: vs.viewports.map((p: any) => [p.from, p.to]), gaps: setRanges(dv(v).computeBlockGapDeco())}
    v.destroy()
  }
  {
    // The selection's line is a viewport of its own; a single empty line between viewports gets no gap.
    const text = "\n".repeat(1000)
    const v = mount(text, scroller(200))
    v.scrollDOM.scrollTop = 8000; v.requestMeasure(); settle()
    v.dispatch({selection: {anchor: 1}}); settle()
    const vs = (v as any).viewState
    out["G.emptyLineBefore"] = {viewports: vs.viewports.map((p: any) => [p.from, p.to]), gaps: setRanges(dv(v).computeBlockGapDeco()),
      firstBlocks: dv(v).tile.children.slice(0, 3).map((c: any) => c.isWidget() ? (c.widget instanceof BlockGapWidget ? "gap:" + c.length : "widget") : "line:" + c.length)}
    v.dispatch({selection: {anchor: 3}}); settle()
    out["G.emptyLineBetween"] = {viewports: vs.viewports.map((p: any) => [p.from, p.to]), gaps: setRanges(dv(v).computeBlockGapDeco()),
      firstBlocks: dv(v).tile.children.slice(0, 4).map((c: any) => c.isWidget() ? (c.widget instanceof BlockGapWidget ? "gap:" + c.length : "widget") : "line:" + c.length)}
    v.destroy()
  }
  {
    // A scaled editor: heights divided by scaleY
    parent().style.transform = "scale(0.5)"; parent().style.transformOrigin = "0 0"
    const text = "line\n".repeat(999) + "end"
    const v = mount(text, scroller(200))
    v.scrollDOM.scrollTop = 6000; v.requestMeasure(); settle()
    const vs = (v as any).viewState
    const gaps = setRanges(dv(v).computeBlockGapDeco())
    out["G.scaled"] = {scaleY: v.scaleY, gaps, heightMapSpans: gaps.map((g: any) => vs.lineBlockAt(g[1]).bottom - vs.lineBlockAt(g[0]).top)}
    v.destroy()
    parent().style.transform = ""; parent().style.transformOrigin = ""
  }

  // E: updateEditContextFormatting
  {
    const v = mount("abcdef")
    const d = dv(v)
    out["E.initial"] = {formatting: setRanges(d.editContextFormatting), none: d.editContextFormatting === Decoration.none}
    v.dispatch({effects: setEditContextFormatting.of(Decoration.set([mk(1, 3, {class: "u1"})]))})
    out["E.set"] = {formatting: setRanges(d.editContextFormatting), first: setRanges(d.decorations[0])}
    v.dispatch({changes: {from: 0, insert: "XY"}})
    out["E.mapped"] = {formatting: setRanges(d.editContextFormatting)}
    v.dispatch({effects: [setEditContextFormatting.of(Decoration.set([mk(0, 1, {class: "a"})])), setEditContextFormatting.of(Decoration.set([mk(4, 5, {class: "b"})]))]})
    out["E.lastWins"] = {formatting: setRanges(d.editContextFormatting)}
    v.dispatch({changes: {from: 4, to: 5}, effects: setEditContextFormatting.of(Decoration.set([mk(4, 6, {class: "c"})]))})
    out["E.mapThenReplace"] = {formatting: setRanges(d.editContextFormatting)}
    const rec = spy(v)
    v.dispatch({effects: setEditContextFormatting.of(Decoration.set([mk(1, 2, {class: "d"})]))})
    out["E.redraws"] = rec
    v.destroy()
  }

  // U: DocView.update: what is redrawn
  {
    const v = mount("one\ntwo\nthree")
    const rec = spy(v)
    v.dispatch({selection: {anchor: 2}})
    out["U.selectionOnly"] = rec.splice(0)
    v.dispatch({changes: {from: 5, insert: "x"}})
    out["U.insert"] = rec.splice(0)
    v.dispatch({changes: [{from: 0, to: 1}, {from: 8, insert: "\n"}]})
    out["U.twoChanges"] = rec.splice(0)
    v.dispatch({changes: {from: 0, to: 0, insert: ""}})
    out["U.emptyChange"] = rec.splice(0)
    v.requestMeasure(); settle()
    out["U.measureCycle"] = rec.splice(0)
    v.destroy()
  }
  {
    const v = mount("abcdefgh", [decoField()])
    const rec = spy(v)
    v.dispatch({effects: setDeco.of([mk(1, 3, {class: "a"})])})
    out["U.markAdded"] = rec.splice(0)
    v.dispatch({effects: setDeco.of([mk(1, 3, {class: "a"})])})
    out["U.markEqual"] = rec.splice(0)
    v.dispatch({effects: setDeco.of([mk(1, 3, {class: "b"})])})
    out["U.markClassChanged"] = rec.splice(0)
    v.dispatch({effects: setDeco.of([mk(1, 3, {class: "b"}), mk(3, 4, {class: "c"})])})
    out["U.adjacentAdded"] = rec.splice(0)
    v.dispatch({effects: setDeco.of([mk(1, 2, {class: "x"}), mk(2, 3, {class: "y"}), mk(3, 4, {class: "c"})])})
    out["U.adjacentMerged"] = rec.splice(0)
    v.dispatch({effects: setDeco.of([mk(1, 2, {class: "x"}), mk(2, 3, {class: "y"}), mk(3, 4, {class: "c"}), mk(6, 7, {class: "z"})])})
    out["U.separate"] = rec.splice(0)
    v.dispatch({effects: setDeco.of([mk(0, 8, {class: "x"})])})
    out["U.bigChange"] = rec.splice(0)
    v.dispatch({effects: setDeco.of([mk(0, 4, {class: "x"}), mk(4, 8, {class: "x"})])})
    out["U.boundSplit"] = rec.splice(0)
    v.dispatch({effects: setDeco.of([mk(0, 8, {class: "x"})])})
    out["U.boundJoin"] = rec.splice(0)
    v.dispatch({effects: setDeco.of([])})
    out["U.removeAll"] = rec.splice(0)
    v.dispatch({effects: setDeco.of([wd(2, new LW("P"))])})
    out["U.pointAdded"] = rec.splice(0)
    v.dispatch({effects: setDeco.of([wd(2, new LW("P"))])})
    out["U.pointEqual"] = rec.splice(0)
    v.dispatch({effects: setDeco.of([wd(2, new LW("Q"))])})
    out["U.pointChanged"] = rec.splice(0)
    v.dispatch({effects: setDeco.of([rp(1, 3, {widget: new LW("R")})])})
    out["U.replaceAdded"] = rec.splice(0)
    v.dispatch({effects: setDeco.of([rp(1, 3, {widget: new LW("R")}), mk(1, 3, {class: "inside"})])})
    out["U.markUnderReplace"] = rec.splice(0)
    v.dispatch({changes: {from: 0, insert: "XY"}, effects: setDeco.of([mk(6, 7, {class: "m"})])})
    out["U.docAndDeco"] = rec.splice(0)
    v.dispatch({changes: {from: 9, insert: "Z"}, effects: setDeco.of([mk(0, 2, {class: "m"})])})
    out["U.docAndDecoBefore"] = rec.splice(0)
    v.dispatch({changes: {from: 3, to: 5}, effects: setDeco.of([mk(2, 4, {class: "m"})])})
    out["U.docAndDecoOverlap"] = rec.splice(0)
    v.destroy()
  }
  {
    const v = mount("ab\ncd\nef\ngh", [wrapField()])
    const rec = spy(v)
    const sec = (a?: any) => BlockWrapper.create({tagName: "section", ...a})
    v.dispatch({effects: setWrap.of([sec().range(3, 5)])})
    out["U.wrapperAdded"] = rec.splice(0)
    v.dispatch({effects: setWrap.of([sec().range(3, 5)])})
    out["U.wrapperEqual"] = rec.splice(0)
    v.dispatch({effects: setWrap.of([sec({rank: 90}).range(3, 5)])})
    out["U.wrapperRankOnly"] = rec.splice(0)
    v.dispatch({effects: setWrap.of([sec({attributes: {class: "k"}}).range(3, 5)])})
    out["U.wrapperAttrs"] = rec.splice(0)
    v.dispatch({effects: setWrap.of([sec().range(0, 5), sec().range(6, 8)])})
    out["U.wrapperTwo"] = rec.splice(0)
    v.dispatch({effects: setWrap.of([sec().range(0, 3), sec().range(3, 8)])})
    out["U.wrapperSplitSame"] = rec.splice(0)
    out["U.wrapperSplitTree"] = dv(v).tile.children.map((c: any) => c instanceof BlockWrapperTile ? "R" + c.length : "L" + c.length)
    v.dispatch({effects: setWrap.of([sec().range(0, 8)])})
    out["U.wrapperJoinSame"] = rec.splice(0)
    out["U.wrapperJoinTree"] = dv(v).tile.children.map((c: any) => c instanceof BlockWrapperTile ? "R" + c.length : "L" + c.length)
    v.dispatch({effects: setWrap.of([sec().range(4, 4)])})
    out["U.wrapperEmpty"] = rec.splice(0)
    v.destroy()
  }
  {
    // a function source returning a new set of equal decorations at each update
    const v = mount("abcdef", [EditorView.decorations.of(() => Decoration.set([mk(1, 3, {class: "a"}), wd(4, new LW("P"))]))])
    const rec = spy(v)
    v.dispatch({selection: {anchor: 1}})
    out["U.fnEqual"] = rec.splice(0)
    v.destroy()
  }
  {
    // the viewport moves: the block gap decorations differ, which redraws
    const v = mount("line\n".repeat(999) + "end", scroller(200))
    const rec = spy(v)
    v.scrollDOM.scrollTop = 6000; v.requestMeasure(); settle()
    out["U.viewportMove"] = rec.splice(0).filter((r: any) => r.ranges || r.returned).slice(0, 4)
    v.destroy()
  }
  {
    // minWidth: a long line wider than the scroller, then changes inside, outside, at the edges
    const long = "x".repeat(200)
    const v = mount("a\n" + long + "\nb", scroller(200).concat([EditorView.theme({"&": {width: "300px"}})]))
    const d = dv(v)
    const mw = () => ({minWidth: d.minWidth, from: d.minWidthFrom, to: d.minWidthTo, flexBasis: d.tile.dom.style.flexBasis})
    out["W.measured"] = {...mw(), contentClient: v.contentDOM.clientWidth, scrollClient: v.scrollDOM.clientWidth}
    v.dispatch({changes: {from: 0, insert: "zz"}})
    out["W.changeBefore"] = mw()
    v.dispatch({changes: {from: 1, to: 2}})
    out["W.changeBeforeAgain"] = mw()
    const after = v.state.doc.length
    v.dispatch({changes: {from: after, insert: "Q"}})
    out["W.changeAfter"] = mw()
    v.dispatch({changes: {from: d.minWidthTo, insert: "!"}})
    out["W.insertAtTo"] = mw()
    v.requestMeasure(); settle()
    out["W.remeasured"] = mw()
    v.dispatch({changes: {from: d.minWidthFrom - 1, to: d.minWidthFrom}})
    out["W.deleteEndingAtFrom"] = mw()
    v.requestMeasure(); settle()
    out["W.remeasured2"] = mw()
    v.dispatch({changes: {from: d.minWidthFrom + 5, insert: "y"}})
    out["W.changeInside"] = mw()
    v.dispatch({selection: {anchor: 0}})
    out["W.noChange"] = mw()
    v.destroy()
  }
  {
    // narrower than the scroller: minWidth stays 0
    const v = mount("abc\ndef", scroller(200))
    out["W.narrow"] = {minWidth: dv(v).minWidth, from: dv(v).minWidthFrom, to: dv(v).minWidthTo}
    v.destroy()
  }

  // X: destroy and destroyDropped
  {
    log = []
    const v = mount("ab\ncd", [deco([wd(1, new LW("A")), wd(4, new LW("B")), rp(3, 4, {widget: new LW("C")})])])
    log = []
    v.destroy()
    out["X.viewDestroy"] = log.slice()
  }
  {
    const v = mount("ab\ncd\nef", [decoField([wd(1, new LW("A")), wd(4, new LW("B"))])])
    log = []
    v.dispatch({changes: {from: 7, insert: "z"}})
    out["X.editOtherLine"] = log.splice(0)
    v.dispatch({changes: {from: 2, insert: "y"}})
    out["X.editSameLine"] = log.splice(0)
    v.dispatch({changes: {from: 0, to: 2}})
    out["X.deleteWidget"] = log.splice(0)
    v.dispatch({effects: setDeco.of([wd(2, new LW("B2", "B"))])})
    out["X.eqWidgetMoved"] = log.splice(0)
    v.setState(EditorState.create({doc: "x"}))
    out["X.setState"] = log.splice(0)
    v.destroy()
    out["X.afterSetStateDestroy"] = log.splice(0)
  }
  {
    // a dropped line holding a mark holding a widget: the widget's destroy is reached through the dropped parents
    const v = mount("ab\ncd", [deco([mk(0, 2, {class: "m"}), wd(1, new LW("In"))])])
    log = []
    v.dispatch({changes: {from: 0, to: 3}})
    out["X.nested"] = log.splice(0)
    v.destroy()
  }

  // U2: a mark added over exactly a replaced range: the redraw against a fresh view with the same decorations
  {
    const v = mount("abcdefgh", [decoField([rp(1, 3, {widget: new LW("R")})])])
    const rec = spy(v)
    v.dispatch({effects: setDeco.of([rp(1, 3, {widget: new LW("R")}), mk(1, 3, {class: "inside"})])})
    const fresh = mount("abcdefgh", [decoField([rp(1, 3, {widget: new LW("R")}), mk(1, 3, {class: "inside"})])])
    out["U2.markOverReplace"] = {rec, incremental: v.contentDOM.innerHTML, fresh: fresh.contentDOM.innerHTML}
    fresh.destroy()
    v.dispatch({effects: setDeco.of([rp(1, 3, {widget: new LW("R")}), mk(0, 4, {class: "around"})])})
    const fresh2 = mount("abcdefgh", [decoField([rp(1, 3, {widget: new LW("R")}), mk(0, 4, {class: "around"})])])
    out["U2.markAroundReplace"] = {rec: rec.splice(1), incremental: v.contentDOM.innerHTML, fresh: fresh2.contentDOM.innerHTML}
    fresh2.destroy()
    v.dispatch({effects: setDeco.of([rp(1, 3, {widget: new LW("R")}), mk(1, 3, {class: "inside2"})])})
    out["U2.markOverReplaceChanged"] = {rec: rec.splice(1), incremental: v.contentDOM.innerHTML}
    v.destroy()
  }
  // W2: minWidth once set: changes before, after, at the ends, and the flex-basis written at the next redraw
  {
    const long = "x".repeat(200)
    const v = mount("a\n" + long + "\nb", scroller(200).concat([EditorView.theme({"&": {width: "300px"}})]))
    const d = dv(v)
    const mw = () => ({minWidth: d.minWidth, from: d.minWidthFrom, to: d.minWidthTo, flexBasis: d.tile.dom.style.flexBasis})
    for (let i = 0; i < 3 && !d.minWidth; i++) { v.dispatch({changes: {from: v.state.doc.length, insert: "."}}); v.requestMeasure(); settle() }
    out["W2.set"] = mw()
    v.dispatch({changes: {from: 0, insert: "zz"}})
    out["W2.changeBefore"] = mw()
    v.dispatch({changes: {from: v.state.doc.length, insert: "Q"}})
    out["W2.changeAfter"] = mw()
    v.dispatch({changes: {from: d.minWidthFrom - 1, to: d.minWidthFrom - 1, insert: "k"}})
    out["W2.insertJustBeforeFrom"] = mw()
    v.dispatch({changes: {from: d.minWidthFrom, insert: "k"}})
    out["W2.insertAtFrom"] = mw()
    v.requestMeasure(); settle()
    out["W2.reset"] = mw()
    v.dispatch({changes: {from: d.minWidthTo + 1, to: d.minWidthTo + 2}})
    out["W2.deleteAfterTo"] = mw()
    v.dispatch({changes: {from: d.minWidthTo, insert: "k"}})
    out["W2.insertAtTo"] = mw()
    v.requestMeasure(); settle()
    out["W2.remeasured"] = mw()
    v.destroy()
  }
  // X2: a widget inside a mark on a deleted line, decorations mapped through the change
  {
    const v = mount("ab\ncd", [decoField([mk(0, 2, {class: "m"}), wd(1, new LW("In"))])])
    log = []
    v.dispatch({changes: {from: 0, to: 3}})
    out["X2.nested"] = log.splice(0)
    v.destroy()
  }
  // G2: one empty line between two viewports
  {
    const v = mount("\n".repeat(1000), scroller(200))
    v.scrollDOM.scrollTop = 8000; v.requestMeasure(); settle()
    const F = v.viewport.from
    v.dispatch({selection: {anchor: F - 2}}); settle()
    const vs = (v as any).viewState
    out["G2.oneLineBetween"] = {viewports: vs.viewports.map((p: any) => [p.from, p.to]), gaps: setRanges(dv(v).computeBlockGapDeco()),
      blocks: dv(v).tile.children.slice(0, 5).map((c: any) => c.isWidget() ? (c.widget instanceof BlockGapWidget ? "gap:" + c.length : "widget") : "line:" + c.length)}
    v.destroy()
  }
  // U3: two overlapping wrappers whose ranks are swapped (BlockWrapper.eq ignores rank)
  {
    const A = (r: number) => BlockWrapper.create({tagName: "section", rank: r}), B = (r: number) => BlockWrapper.create({tagName: "aside", rank: r})
    const v = mount("ab\ncd\nef", [wrapField([A(10).range(0, 8), B(90).range(3, 5)])])
    const rec = spy(v)
    const before = v.contentDOM.innerHTML
    v.dispatch({effects: setWrap.of([A(90).range(0, 8), B(10).range(3, 5)])})
    const fresh = mount("ab\ncd\nef", [wrapField([A(90).range(0, 8), B(10).range(3, 5)])])
    out["U3.rankSwap"] = {rec, before, incremental: v.contentDOM.innerHTML, fresh: fresh.contentDOM.innerHTML}
    fresh.destroy(); v.destroy()
  }
  // CA: DocView.coordsAt and DocView.lineAt
  {
    log = []
    const v = mount("abc\ndef", [deco([wd(4, new LW("K", "K", {tag: "div", height: "10px"}), -1, {block: true}),
      wd(4, new LW("KC", "KC", {tag: "div", height: "10px", coords: {left: 1, right: 2, top: 3, bottom: 4}}), 1, {block: true})])])
    const d = dv(v)
    out["CA.line"] = {side1: rect(d.coordsAt(1, 1)), sideMinus: rect(d.coordsAt(1, -1)), rtlFalse: rect(d.coordsAt(1, 1, false)), rtlTrue: rect(d.coordsAt(1, 1, true)),
      rtlTrueMinus: rect(d.coordsAt(1, -1, true)), lineEnd: rect(d.coordsAt(3, 1)), lineEndMinus: rect(d.coordsAt(3, -1))}
    out["CA.blockWidget"] = {before: rect(d.coordsAt(4, -1)), after: rect(d.coordsAt(4, 1)), log: log.splice(0),
      lineAtMinus: d.lineAt(4, -1) ? "line" : null, lineAtPlus: d.lineAt(4, 1) ? "line" : null, lineAtMinus2: d.lineAt(4, -2) ? "line" : null, lineAt2: d.lineAt(4, 2) ? "line" : null,
      lineAt0: d.lineAt(0, 1) ? {line: true, posAtStart: d.lineAt(0, 1).posAtStart, length: d.lineAt(0, 1).length} : null}
    v.destroy()
  }
  {
    const v = mount("abcdef\nxyz", [deco([rp(2, 9, {widget: new LW("RB", "RB", {tag: "div", height: "20px"}), block: true})])])
    const d = dv(v)
    out["CA.blockReplace"] = {start: rect(d.coordsAt(2, 1)), mid: rect(d.coordsAt(5, 1)), end: rect(d.coordsAt(9, -1)), lineAt5: d.lineAt(5, 1) ? "line" : null}
    v.destroy()
  }
  {
    const v = mount("line\n".repeat(999) + "end", scroller(200))
    v.scrollDOM.scrollTop = 6000; v.requestMeasure(); settle()
    const d = dv(v)
    out["CA.gap"] = {viewport: [v.viewport.from, v.viewport.to], inGap: d.coordsAt(3000, 1), gapStart: d.coordsAt(5, 1), lineAtGap: d.lineAt(3000, 1),
      coordsForCharGap: d.coordsForChar(3000), hasWidgetGap: d.lineHasWidget(3000), inView: rect(d.coordsAt(v.viewport.from, 1))}
    out["CA.pastEnd"] = cap(() => d.coordsAt(v.state.doc.length + 1, 1))
    out["CA.viewCoordsForCharPastEnd"] = cap(() => v.coordsForChar(v.state.doc.length + 1))
    out["CA.viewCoordsForCharNegative"] = cap(() => v.coordsForChar(-1))
    v.destroy()
  }
  // CF: DocView.coordsForChar
  {
    const one = (name: string, text: string, ext: any[], poss: number[]) => {
      const v = mount(text, ext)
      out["CF." + name] = poss.map(p => [p, rect(dv(v).coordsForChar(p))])
      v.destroy()
    }
    one("plain", "abc\ndef", [], [0, 1, 2, 3, 4, 7])
    one("astral", "a\u{1F600}b", [], [0, 1, 2, 3])
    one("combining", "e\u0301x", [], [0, 1, 2])
    one("zwj", "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}z", [], [0, 2, 3, 8])
    one("cjk", "\u4E2D\u6587", [], [0, 1])
    one("tab", "\tx", [], [0, 1])
    one("emptyLine", "a\n\nb", [], [1, 2, 3])
    one("widget", "ab", [deco([wd(1, new LW("W"))])], [0, 1])
    one("replace", "abcd", [deco([rp(1, 3, {widget: new LW("R")})])], [0, 1, 2, 3])
    one("replaceHidden", "abcd", [deco([rp(1, 3)])], [1, 2, 3])
    one("mark", "abcd", [deco([mk(1, 3, {class: "m"})])], [0, 1, 2, 3])
    one("blockWidget", "ab\ncd", [deco([wd(3, new LW("K", "K", {tag: "div", height: "10px"}), -1, {block: true})])], [2, 3])
    one("chunks", "a".repeat(800), [deco([mk(0, 800, {class: "x"})])], [511, 512, 513, 799, 800])
    one("rtl", "\u05D0\u05D1 ab", [], [0, 1, 2, 3])
    one("wrapSpace", "aaaa bbbb", [EditorView.lineWrapping, EditorView.theme({"&": {width: "70px"}})], [3, 4, 5])
  }
  // LH: DocView.lineHasWidget
  {
    const v = mount("ab\n\ncd\nef\ngh\nij", [deco([rp(4, 5), mk(7, 9, {class: "m"}), wd(8, new LW("In")), rp(10, 12, {widget: new LW("RB", "RB", {tag: "div"}), block: true}),
      wd(15, new LW("End"))])])
    const d = dv(v)
    const kids = (p: number) => (d.lineAt(p, 1) as any).children.map((c: any) => c.isWidget() ? (c.widget.name ?? (typeof c.widget.tag == "string" ? "null:" + c.widget.tag : c.dom.nodeName)) : c.constructor.name.replace(/^_/, ""))
    out["LH"] = {plain: d.lineHasWidget(0), plainEnd: d.lineHasWidget(2), emptyLine: d.lineHasWidget(3), emptyLineChildren: kids(3),
      hiddenReplace: d.lineHasWidget(4), hiddenReplaceChildren: kids(4), inMark: d.lineHasWidget(7), blockReplace: d.lineHasWidget(11), widgetAtEnd: d.lineHasWidget(15), endLineChildren: kids(15)}
    v.destroy()
  }
  // TD: DocView.textDirectionAt
  {
    const v = mount("ab\ncd\nef", [deco([Decoration.line({attributes: {dir: "rtl"}}).range(3)]),
      EditorView.perLineTextDirection.of(true)])
    const d = dv(v)
    out["TD.line"] = {ltrLine: d.textDirectionAt(0), rtlLine: d.textDirectionAt(4), rtlLineEnd: d.textDirectionAt(5), lineStartAfterRtl: d.textDirectionAt(6),
      viewApiOutside: v.textDirectionAt(0), viewApi: v.textDirectionAt(4)}
    v.destroy()
    const v2 = mount("ab", [EditorView.theme({".cm-content": {direction: "rtl"}})])
    out["TD.themeRtl"] = {docView: dv(v2).textDirectionAt(0), view: v2.textDirectionAt(0), textDirection: v2.textDirection}
    v2.destroy()
  }
  // MV: DocView.measureVisibleLineHeights
  {
    const mv = (name: string, text: string, ext: any[], vp?: [number, number], after?: (v: EditorView) => any) => {
      const v = mount(text, ext)
      const d = dv(v)
      const [from, to] = vp ?? [0, v.state.doc.length]
      const r: any = {heights: d.measureVisibleLineHeights({from, to}), minWidth: d.minWidth, minWidthFrom: d.minWidthFrom, minWidthTo: d.minWidthTo}
      if (after) r.after = after(v)
      out["MV." + name] = r
      v.destroy()
    }
    const pad = (p: string) => BlockWrapper.create({tagName: "div", attributes: {style: "padding: " + p}})
    mv("plain", "a\nb\nc", [])
    mv("bigLine", "a\nb\nc", [deco([Decoration.line({attributes: {style: "font-size: 200%"}}).range(2)])])
    mv("blockWidget", "a\nb", [deco([wd(2, new LW("K", "K", {tag: "div", height: "10px"}), -1, {block: true})])])
    mv("wrapperPadding", "a\nb\nc", [wraps([pad("2px").range(2, 3)])])
    mv("wrapperTopOnly", "a\nb\nc", [wraps([pad("3px 0 0 0").range(2, 3)])])
    mv("wrapperBottomOnly", "a\nb\nc", [wraps([pad("0 0 3px 0").range(2, 3)])])
    mv("wrapperAtEnd", "a\nb\nc", [wraps([pad("0 0 4px 0").range(4, 5)])])
    mv("wrapperTwoLines", "a\nb\nc\nd", [wraps([pad("3px").range(2, 5)])])
    mv("fromInsideWrapper", "a\nb\nc\nd", [wraps([pad("3px").range(2, 5)])], [4, 7])
    mv("wrapperBeforeFrom", "a\nb\nc\nd", [wraps([pad("3px").range(0, 1)])], [4, 7])
    mv("toBoundary", "a\nb\nc\nd", [], [2, 4])
    mv("toInsideLine", "aa\nbb\ncc", [], [0, 4])
    mv("negativeMargin", "a\nb\nc", [wraps([pad("5px").range(2, 3)]), deco([Decoration.line({attributes: {style: "margin-top: -8px"}}).range(2)])])
    mv("wrapping", "aaaa bbbb cccc\nd", [EditorView.lineWrapping, EditorView.theme({"&": {width: "60px"}})])
    const narrow = scroller(200).concat([EditorView.theme({"&": {width: "300px"}})])
    mv("wider", "a\n" + "x".repeat(200) + "\n" + "y".repeat(150), narrow)
    mv("widerTie", "x".repeat(100) + "\n" + "y".repeat(100), narrow)
    mv("widerSecond", "x".repeat(100) + "\n" + "y".repeat(150), narrow)
    mv("widerRtl", "a\n" + "x".repeat(200), narrow.concat([EditorView.theme({".cm-content": {direction: "rtl"}})]),
      undefined, v => ({textDirection: v.textDirection}))
    mv("widerWidgetLast", "a\n" + "x".repeat(100), narrow.concat([deco([wd(102, new LW("Wide", "Wide", {text: "W".repeat(50)}))])]))
    mv("widerEmptyLast", "x".repeat(150) + "\n", narrow, undefined, v => {
      const d = dv(v); d.minWidth = 0; return {heightsFromEmpty: d.measureVisibleLineHeights({from: 151, to: 151}), minWidth: d.minWidth, from: d.minWidthFrom, to: d.minWidthTo} })
    mv("widerAgain", "a\n" + "x".repeat(200), narrow, undefined, v => {
      const d = dv(v); const first = [d.minWidth, d.minWidthFrom, d.minWidthTo]
      d.minWidthFrom = 99; d.measureVisibleLineHeights({from: 0, to: v.state.doc.length}); return {first, afterSecond: [d.minWidth, d.minWidthFrom, d.minWidthTo], content: v.contentDOM.clientWidth} })
    mv("viewportSubset", "line\n".repeat(999) + "end", scroller(200), undefined, v => {
      v.scrollDOM.scrollTop = 6000; v.requestMeasure(); settle()
      const vp = [v.viewport.from, v.viewport.to]; const h = dv(v).measureVisibleLineHeights({from: vp[0], to: vp[1]})
      return {viewport: vp, count: h.length, first: h[0], lines: v.state.doc.lineAt(vp[1]).number - v.state.doc.lineAt(vp[0]).number + 1} })
  }
  // MT: DocView.measureTextSize
  {
    const mt = (name: string, text: string, ext: any[] = [], setup?: () => void, teardown?: () => void) => {
      if (setup) setup()
      const v = mount(text, ext)
      out["MT." + name] = dv(v).measureTextSize()
      v.destroy()
      if (teardown) teardown()
    }
    const big = (pos: number) => deco([Decoration.line({attributes: {style: "font-size: 200%"}}).range(pos)])
    mt("sample", "abc\ndef")
    mt("longOnly", "x".repeat(30), [big(0)])
    mt("nonAsciiOnly", "\u00e9t\u00e9", [big(0)])
    mt("tabOnly", "\tab", [big(0)])
    mt("markOnly", "ab", [deco([mk(0, 1, {class: "m"}), Decoration.line({attributes: {style: "font-size: 200%"}}).range(0)])])
    mt("emptyOnly", "", [big(0)])
    mt("firstQualifying", "\u4E2D\nab\ncd", [big(2)])
    mt("bigSecond", "ab\ncd", [big(3)])
    mt("length20", "a".repeat(20), [big(0)])
    mt("length21", "a".repeat(21), [big(0)])
    mt("spaces", "   ", [big(0)])
    mt("wrappedShort", "abcd efgh", [big(0), EditorView.lineWrapping, EditorView.theme({"&": {width: "50px"}})])
    mt("widgetLine", "ab", [deco([wd(1, new LW("W")), Decoration.line({attributes: {style: "font-size: 200%"}}).range(0)])])
    mt("lineHeightTheme", "ab", [EditorView.theme({".cm-line": {lineHeight: "30px"}})])
    mt("dummyLineHeightTheme", "\u00e9", [EditorView.theme({".cm-line": {lineHeight: "30px"}})])
    mt("hidden", "abc", [], () => { parent().style.display = "none" }, () => { parent().style.display = "" })
    mt("hiddenNoSample", "\u00e9", [], () => { parent().style.display = "none" }, () => { parent().style.display = "" })
  }
  // S: DocView.scrollIntoView
  {
    const text = "line\n".repeat(499) + "end"
    const sv = (name: string, target: (v: EditorView) => any, ext: any[] = [], pre?: (v: EditorView) => void) => {
      log = []
      const v = mount(text, scroller(150).concat([EditorView.theme({"&": {width: "200px"}})], ext))
      v.scrollDOM.scrollTop = 0; v.requestMeasure(); settle()
      if (pre) pre(v)
      const t = target(v)
      const before = {top: v.scrollDOM.scrollTop, left: v.scrollDOM.scrollLeft}
      const ret = cap(() => dv(v).scrollIntoView(t))
      const r: any = {before, returned: ret === undefined ? "undefined" : ret, top: v.scrollDOM.scrollTop, left: v.scrollDOM.scrollLeft, log: log.slice(),
        viewport: [v.viewport.from, v.viewport.to], offsetHeight: v.scrollDOM.offsetHeight}
      const head = t.range.head
      if (head >= v.viewport.from && head <= v.viewport.to) r.headLineTop = (v as any).viewState.lineBlockAt(head).top
      if (head >= v.viewport.from && head <= v.viewport.to) r.headRects = {minus: rect(dv(v).coordsAt(head, -1)), plus: rect(dv(v).coordsAt(head, 1)), scroller: rect(v.scrollDOM.getBoundingClientRect())}
      out["S." + name] = r
      v.destroy()
    }
    const cur = (p: number, assoc = 0) => EditorSelection.cursor(p, assoc as any)
    sv("snapshot", v => new ScrollTarget(cur(500), "start", "start", 10, 5, true))
    sv("snapshotNegative", v => new ScrollTarget(cur(500), "start", "start", -30, 0, true))
    sv("snapshotFromView", v => { v.scrollDOM.scrollTop = 777; v.requestMeasure(); settle(); const e = v.scrollSnapshot(); v.scrollDOM.scrollTop = 0; v.requestMeasure(); settle(); return e.value })
    sv("nearestBelow", v => new ScrollTarget(cur(100), "nearest", "nearest", 5, 5))
    sv("nearestBelowNoMargin", v => new ScrollTarget(cur(100), "nearest", "nearest", 0, 0))
    sv("start", v => new ScrollTarget(cur(100), "start", "nearest", 5, 5))
    sv("center", v => new ScrollTarget(cur(100), "center", "nearest", 5, 5))
    sv("end", v => new ScrollTarget(cur(100), "end", "nearest", 5, 5))
    sv("marginClamped", v => new ScrollTarget(cur(100), "start", "nearest", 1e6, 0))
    sv("marginClampedNeg", v => new ScrollTarget(cur(100), "start", "nearest", -1e6, 0))
    sv("alreadyVisible", v => new ScrollTarget(cur(10), "nearest", "nearest", 5, 5))
    sv("rangeDown", v => new ScrollTarget(EditorSelection.range(70, 110), "nearest", "nearest", 5, 5))
    sv("rangeUp", v => new ScrollTarget(EditorSelection.range(110, 70), "nearest", "nearest", 5, 5))
    sv("rangeTall", v => new ScrollTarget(EditorSelection.range(5, 200), "nearest", "nearest", 5, 5))
    sv("rangeTallUp", v => new ScrollTarget(EditorSelection.range(200, 5), "nearest", "nearest", 5, 5))
    sv("headInGap", v => new ScrollTarget(cur(2000), "nearest", "nearest", 5, 5))
    sv("rangeAnchorInGap", v => new ScrollTarget(EditorSelection.range(2000, 100), "nearest", "nearest", 5, 5))
    let seen: any[] = []
    sv("handlerTrue", v => new ScrollTarget(cur(100), "nearest", "nearest", 5, 5), [
      EditorView.scrollHandler.of((view, range, opts) => { seen.push(["h1", range.head, range.anchor, opts.y, opts.x, opts.yMargin, opts.xMargin]); return true }),
      EditorView.scrollHandler.of(() => { seen.push(["h2"]); return true })])
    out["S.handlerTrue"].seen = seen.splice(0)
    sv("handlerFalse", v => new ScrollTarget(cur(100), "nearest", "nearest", 5, 5), [EditorView.scrollHandler.of(() => { seen.push(["h"]); return false })])
    out["S.handlerFalse"].seen = seen.splice(0)
    sv("handlerThrows", v => new ScrollTarget(cur(100), "nearest", "nearest", 5, 5), [
      EditorView.exceptionSink.of(e => seen.push(["sink", String(e)])),
      EditorView.scrollHandler.of(() => { throw new Error("boom") }),
      EditorView.scrollHandler.of(() => { seen.push(["second"]); return false })])
    out["S.handlerThrows"].seen = seen.splice(0)
    sv("snapshotSkipsHandlers", v => new ScrollTarget(cur(500), "start", "start", 0, 0, true), [EditorView.scrollHandler.of(() => { seen.push(["h"]); return true })])
    out["S.snapshotSkipsHandlers"].seen = seen.splice(0)
    sv("horizontal", v => new ScrollTarget(cur(30 + 3), "nearest", "nearest", 5, 5), [], v => v.dispatch({changes: {from: 30, insert: "x".repeat(100)}}))
    sv("horizontalStartX", v => new ScrollTarget(cur(30 + 80), "nearest", "start", 0, 0), [], v => v.dispatch({changes: {from: 30, insert: "x".repeat(100)}}))
    sv("xMarginClamped", v => new ScrollTarget(cur(30 + 80), "nearest", "start", 0, 1e6), [], v => v.dispatch({changes: {from: 30, insert: "x".repeat(100)}}))
    sv("assocMinus", v => new ScrollTarget(cur(52, -1), "start", "nearest", 0, 0), [EditorView.lineWrapping], v => v.dispatch({changes: {from: 30, insert: "xxxxxxxxxx ".repeat(10)}}))
    sv("assocPlus", v => new ScrollTarget(cur(52, 1), "start", "nearest", 0, 0), [EditorView.lineWrapping], v => v.dispatch({changes: {from: 30, insert: "xxxxxxxxxx ".repeat(10)}}))
    sv("assocNone", v => new ScrollTarget(cur(52), "start", "nearest", 0, 0), [EditorView.lineWrapping], v => v.dispatch({changes: {from: 30, insert: "xxxxxxxxxx ".repeat(10)}}),)
    const vvp = (window as any).visualViewport
    out["S.visualViewportInPage"] = {exists: !!vvp, innerHeight: window.innerHeight, vvHeight: vvp && vvp.height}
  }
  return out
}
