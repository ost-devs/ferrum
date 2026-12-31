// heights, run *Standing cases* (heights-q18): what the gutter shows beside a block replace that gives way to another of
// the same range and height with another widget, since syncGutters reads viewportLineBlocks (mirrors/cm6/view/src/
// gutter.ts:197, :206-213). Run from the repository root with
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/heights/probe-s5-stale-gutter.ts
// Prints, for a second replace as high as the first (`same`) and 1 px higher (`taller`), after each step: the texts of
// the gutter's elements, the text of the widget drawn in the content, the text of the widget viewportLineBlocks holds,
// and the widgets the gutter's widgetMarker was asked about since the last step. Steps: the mount; a transaction that
// replaces the decoration (a state field and an effect, no reconfiguration); the measure after it; a transaction that
// changes a line class (a gutter sync of its own, gutterLineClass); a document change.
import {EditorView, Decoration, WidgetType, gutter, gutterLineClass, GutterMarker, BlockType} from "@codemirror/view"
import {StateEffect, StateField, RangeSet} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
class W extends WidgetType {
  constructor(readonly text: string, readonly px: number) { super() }
  eq(o: W) { return o.text == this.text && o.px == this.px }
  get estimatedHeight() { return this.px }
  toDOM() { const d = document.createElement("div"); d.className = "w"; d.textContent = this.text; d.style.height = this.px + "px"; return d }
}
class M extends GutterMarker {
  constructor(readonly text: string) { super() }
  eq(o: M) { return o.text == this.text }
  toDOM() { return document.createTextNode(this.text) }
}
class C extends GutterMarker { elementClass = "changed" }
const deco = (w: W) => Decoration.set(Decoration.replace({widget: w, block: true}).range(0, 3))
const setW = StateEffect.define<W>(), setClass = StateEffect.define<null>()

function run(px: number) {
  const parent = document.getElementById("editor")!, asked: string[] = []
  const field = StateField.define({create: () => deco(new W("first", 60)),
    update: (v, tr) => { for (const e of tr.effects) if (e.is(setW)) return deco(e.value); return v.map(tr.changes) },
    provide: f => EditorView.decorations.from(f)})
  const cls = StateField.define<RangeSet<GutterMarker>>({create: () => RangeSet.empty,
    update: (v, tr) => tr.effects.some(e => e.is(setClass)) ? RangeSet.of(new C().range(4)) : v, provide: f => gutterLineClass.from(f)})
  const v = new EditorView({doc: "one\ntwo", parent, extensions: [field, cls, gutter({class: "g",
    widgetMarker: (_v, w) => { asked.push((w as W).text); return new M((w as W).text) }})]})
  clock().advance(50)
  const snap = () => {
    const b = v.viewportLineBlocks[0]
    return {gutter: [...v.dom.querySelectorAll(".g .cm-gutterElement")].map(e => e.textContent), drawn: v.contentDOM.querySelector(".w")?.textContent,
      block: {type: BlockType[b.type as number], widget: (b.widget as W | null)?.text}, asked: asked.splice(0)}
  }
  const out: any = {mounted: snap()}
  v.dispatch({effects: setW.of(new W("second", px))}); out.replaced = snap()
  clock().advance(50); out.measured = snap()
  v.dispatch({effects: setClass.of(null)}); out.lineClass = snap()
  v.dispatch({changes: {from: v.state.doc.length, insert: "!"}}); out.edited = snap()
  v.destroy()
  return out
}
;(globalThis as any).__probe = () => ({same: run(60), taller: run(61)})
