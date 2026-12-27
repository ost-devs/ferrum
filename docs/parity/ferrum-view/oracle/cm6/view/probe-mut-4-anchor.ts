// Page probe of the view part 4 survivor run (docs/parity/ferrum-view/cards/spec-auditor.md "view part 4, survivors:
// editorview.ts lines 423 to 913"): in a 300 px editor of 2000 "x" lines scrolled to 10000 px and measured, one update
// per case, then ViewState.measure called directly: the changed flags it returns, the anchor the update stored
// ([scrollAnchorPos, scrollAnchorHeight]) and the anchor line's top after the measure (lineBlockAt(pos).top), whose
// difference with the stored height is the drift EditorView.measure would compensate (editorview.ts:496-498) if the
// loop did not stop at :454 on flags 0.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/view/probe-mut-4-anchor.ts
// Cases: nl0 (a line break inserted at 0), nl1000 and nl3_1000 (one and three at 1000, below the anchor), del0
// (positions 0-10 deleted), widget0 and widget1000 (a 100 px block widget, estimatedHeight 100, added at 0 or 1000 by
// reconfiguring a compartment).
import {EditorView, Decoration, WidgetType} from "@codemirror/view"
import {Compartment} from "@codemirror/state"
import {__test} from "@codemirror/view"
class W extends WidgetType { constructor(readonly h: number) { super() } eq(o: W) { return o.h == this.h }
  toDOM() { const d = document.createElement("div"); d.style.height = this.h + "px"; return d } get estimatedHeight() { return this.h } }
;(globalThis as any).__probe = () => {
  const out: any[] = []
  const clock = (globalThis as any).__ferrumClock
  const variants: [string, (v: any, c: Compartment) => void][] = [
    ["nl0", v => v.dispatch({changes: {from: 0, insert: "\n"}})],
    ["nl1000", v => v.dispatch({changes: {from: 1000, insert: "\n"}})],
    ["nl3_1000", v => v.dispatch({changes: {from: 1000, insert: "\n\n\n"}})],
    ["del0", v => v.dispatch({changes: {from: 0, to: 10}})],
    ["widget0", (v, c) => v.dispatch({effects: c.reconfigure(EditorView.decorations.of(Decoration.set([Decoration.widget({widget: new W(100), block: true, side: -1}).range(0)])))})],
    ["widget1000", (v, c) => v.dispatch({effects: c.reconfigure(EditorView.decorations.of(Decoration.set([Decoration.widget({widget: new W(100), block: true, side: -1}).range(1000)])))})],
  ]
  for (const [name, act] of variants) {
    const host = document.getElementById("editor")!
    host.textContent = ""
    const doc = Array.from({length: 2000}, () => "x").join("\n")
    const c = new Compartment
    const v: any = new EditorView({doc, parent: host, extensions: [EditorView.editorAttributes.of({style: "height: 300px"}), EditorView.theme({".cm-scroller": {overflow: "auto"}}), c.of([])]})
    clock.advance(50)
    v.scrollDOM.scrollTop = 10000; v.measure(); clock.advance(50)
    const vs = v.viewState
    act(v, c)
    const anchor = [vs.scrollAnchorPos, vs.scrollAnchorHeight]
    ;(__test as any).clearHeightChangeFlag()
    const r = vs.measure()
    out.push([name, r, anchor, anchor[0] >= 0 ? vs.lineBlockAt(anchor[0]).top : null])
    v.destroy()
  }
  return out
}
