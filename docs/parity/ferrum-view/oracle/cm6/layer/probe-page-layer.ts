// Page probe of the layer chunk's S2 (a) run (docs/parity/ferrum-view/cards/spec-auditor.md "layer (a)"): the layer
// mechanism of mirrors/cm6/view/src/layer.ts (layer, LayerView, sameMarker, layerOrder) with client markers: the
// layer element, its stacking, when `markers` runs, how `draw` reuses elements, the WebKit empty-layer rule, mount and
// destroy, a child the layer did not draw.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/layer/probe-page-layer.ts
import {EditorView, layer, LayerMarker, RectangleMarker, drawSelection, Decoration, DecorationSet} from "@codemirror/view"
import {EditorState, Compartment, StateEffect, StateField} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const settle = () => clock().advance(100)

// A client marker: `kind` stands for its class, `id` for its content; `upd` says what its update returns.
let log: any[] = []
let seq = 0
class KA implements LayerMarker {
  constructor(readonly id: string, readonly upd: boolean | null = true) {}
  eq(o: any) { return o.id == this.id }
  draw() { const e = document.createElement("div"); e.dataset.el = String(++seq); e.textContent = this.id; log.push(["draw", "KA", this.id]); return e }
  update(dom: HTMLElement, old: any) { log.push(["update", "KA", this.id, old.constructor.name, old.id, dom.dataset.el]); if (this.upd) dom.textContent = this.id; return !!this.upd }
}
class KB implements LayerMarker {
  constructor(readonly id: string) {}
  eq(o: any) { return o.id == this.id }
  draw() { const e = document.createElement("div"); e.dataset.el = String(++seq); e.textContent = this.id; log.push(["draw", "KB", this.id]); return e }
  update(dom: HTMLElement, old: any) { log.push(["update", "KB", this.id, old.constructor.name, old.id, dom.dataset.el]); dom.textContent = this.id; return true }
}
class KN implements LayerMarker {  // no update method
  constructor(readonly id: string) {}
  eq(o: any) { return o.id == this.id }
  draw() { const e = document.createElement("div"); e.dataset.el = String(++seq); e.textContent = this.id; log.push(["draw", "KN", this.id]); return e }
}
const kids = (dom: HTMLElement) => Array.from(dom.children).map(c => [(c as HTMLElement).dataset.el ?? null, c.textContent])

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // L.struct: the element, its place, mount's arguments and when mount runs
  {
    log = []
    let mountArgs: any = null
    const cfg = {above: true, class: "my-layer", markers: () => { log.push("markers"); return [] as LayerMarker[] },
      update: () => false, mount: (dom: HTMLElement, view: EditorView) => { mountArgs = {domIsElt: dom instanceof HTMLElement, viewHasDocView: !!(view as any).docView, children: dom.childElementCount} }}
    const v = new EditorView({doc: "abc", extensions: [layer(cfg)], parent: parent()})
    const dom = v.scrollDOM.querySelector(".my-layer") as HTMLElement
    out["L.struct"] = {className: dom.className, ariaHidden: dom.getAttribute("aria-hidden"), zIndex: dom.style.zIndex,
      parentIsScroller: dom.parentNode === v.scrollDOM, scrollerChildren: Array.from(v.scrollDOM.children).map(c => c.className),
      style: dom.getAttribute("style"), mountArgs, logBeforeFrame: [...log]}
    settle()
    out["L.struct"].logAfterFrame = [...log]
    out["L.struct"].displayAfterEmptyFirstDraw = dom.style.display
    v.destroy()
  }

  // L.order: z-index by place in the layerOrder facet
  {
    const mk = (above: boolean, cls: string) => ({above, class: cls, markers: () => [], update: () => false})
    const v = new EditorView({doc: "a", extensions: [layer(mk(true, "a1")), layer(mk(false, "b1")), layer(mk(true, "a2")), layer(mk(false, "b2"))], parent: parent()})
    out["L.order"] = ["a1", "b1", "a2", "b2"].map(c => [c, (v.scrollDOM.querySelector("." + c) as HTMLElement).style.zIndex])
    v.destroy()
    const v2 = new EditorView({doc: "a", extensions: [drawSelection()], parent: parent()})
    out["L.order.drawSelection"] = Array.from(v2.scrollDOM.querySelectorAll(".cm-layer")).map(e => [e.className, (e as HTMLElement).style.zIndex])
    v2.destroy()
    const v3 = new EditorView({doc: "a", extensions: [drawSelection(), drawSelection({cursorBlinkRate: 500})], parent: parent()})
    out["L.order.drawSelectionTwice"] = Array.from(v3.scrollDOM.querySelectorAll(".cm-layer")).map(e => [e.className, (e as HTMLElement).style.zIndex])
    v3.destroy()
    // only the plugin of layer(), without its layerOrder value
    const ext = layer(mk(true, "lone")) as any[]
    const v4 = new EditorView({doc: "a", extensions: [layer(mk(true, "x1")), layer(mk(false, "x2")), ext[0]], parent: parent()})
    out["L.order.notInFacet"] = (v4.scrollDOM.querySelector(".lone") as HTMLElement).style.zIndex
    v4.destroy()
    // a reconfiguration that puts a layer before an existing one
    const comp = new Compartment
    const keep = mk(true, "keep")
    const v5 = new EditorView({doc: "a", extensions: [comp.of([]), layer(keep)], parent: parent()})
    const before = (v5.scrollDOM.querySelector(".keep") as HTMLElement).style.zIndex
    v5.dispatch({effects: comp.reconfigure([layer(mk(true, "new1")), layer(mk(true, "new2"))])})
    out["L.order.change"] = {before, after: (v5.scrollDOM.querySelector(".keep") as HTMLElement).style.zIndex,
      sameElement: v5.scrollDOM.querySelectorAll(".keep").length}
    v5.destroy()
  }

  // L.measure: when markers runs
  {
    const run = (updateOnDocViewUpdate: boolean | undefined, ret: boolean) => {
      let markers = 0, updates: any[] = []
      const cfg: any = {above: false, markers: () => { markers++; return [] }, update: (u: any, dom: HTMLElement) => { updates.push({geometry: u.geometryChanged, doc: u.docChanged, sel: u.selectionSet, domIsLayer: dom.classList.contains("cm-layer")}); return ret }}
      if (updateOnDocViewUpdate !== undefined) cfg.updateOnDocViewUpdate = updateOnDocViewUpdate
      const v = new EditorView({doc: "abc\ndef", extensions: [layer(cfg)], parent: parent()})
      const r: any = {initialBeforeFrame: markers}
      settle(); r.initialAfterFrame = markers; r.initialUpdates = updates.length; updates = []; markers = 0
      v.dispatch({selection: {anchor: 1}}); settle(); r.selection = {markers, updates}; updates = []; markers = 0
      v.dispatch({changes: {from: 0, insert: "x"}}); settle(); r.docChange = {markers, updates}; updates = []; markers = 0
      v.dispatch({}); settle(); r.emptyTransaction = {markers, updates}; updates = []; markers = 0
      v.dispatch({effects: []}); settle()
      v.destroy()
      return r
    }
    out["L.measure.default.false"] = run(undefined, false)
    out["L.measure.noDocView.false"] = run(false, false)
    out["L.measure.explicitTrue.false"] = run(true, false)
    out["L.measure.default.true"] = run(undefined, true)
    // a redraw of the document view without a document or geometry change: a mark decoration toggled by an effect
    const toggle = StateEffect.define<boolean>()
    const field = StateField.define<DecorationSet>({create: () => Decoration.none,
      update: (d, tr) => { for (const e of tr.effects) if (e.is(toggle)) d = e.value ? Decoration.set([Decoration.mark({class: "m"}).range(0, 2)]) : Decoration.none; return d },
      provide: f => EditorView.decorations.from(f)})
    const redraw = (updateOnDocViewUpdate: boolean | undefined) => {
      let markers = 0, updates: any[] = []
      const cfg: any = {above: false, markers: () => { markers++; return [] }, update: (u: any) => { updates.push({geometry: u.geometryChanged, doc: u.docChanged, viewport: u.viewportChanged}); return false }}
      if (updateOnDocViewUpdate !== undefined) cfg.updateOnDocViewUpdate = updateOnDocViewUpdate
      const v = new EditorView({doc: "abc\ndef", extensions: [field, layer(cfg)], parent: parent()})
      settle(); markers = 0; updates = []
      v.dispatch({effects: toggle.of(true)}); settle()
      const r = {markers, updates}
      v.destroy()
      return r
    }
    out["L.measure.redraw.default"] = redraw(undefined)
    out["L.measure.redraw.false"] = redraw(false)
  }

  // L.draw: reuse of elements
  {
    let next: LayerMarker[] = []
    const comp = new Compartment
    const cfg = {above: true, class: "drawn", markers: () => next, update: () => true}
    const v = new EditorView({doc: "a", extensions: [layer(cfg)], parent: parent()})
    const dom = v.scrollDOM.querySelector(".drawn") as HTMLElement
    const step = (name: string, ms: LayerMarker[]) => {
      next = ms; log = []
      v.dispatch({}); settle() // a transaction reaches the layer's update, which returns true: markers, then draw
      out["L.draw." + name] = {log: [...log], kids: kids(dom), display: dom.style.display}
    }
    step("1.first", [new KA("a1"), new KB("b1")])
    step("2.equal", [new KA("a1"), new KB("b1")])
    step("3.fewer", [new KA("a2")])
    step("4.kindChange", [new KB("b2")])
    step("5.updateFalse", [new KA("a3", false), new KA("a4")])
    step("6.noUpdate", [new KN("n1"), new KN("n2")])
    step("7.sameNoUpdate", [new KN("n1"), new KN("n3")])
    step("8.empty", [])
    step("9.again", [new KA("a5")])
    v.destroy()
  }

  // L.draw.rect: RectangleMarker order dependence of reuse
  {
    let next: LayerMarker[] = []
    const v = new EditorView({doc: "a", extensions: [layer({above: true, class: "rl", markers: () => next, update: () => true})], parent: parent()})
    const dom = v.scrollDOM.querySelector(".rl") as HTMLElement
    const tag = () => Array.from(dom.children).forEach((c, i) => { if (!(c as HTMLElement).dataset.el) (c as HTMLElement).dataset.el = "e" + (++seq) })
    const snap = () => Array.from(dom.children).map(c => [(c as HTMLElement).dataset.el ?? "new", c.className, c.getAttribute("style")])
    next = [new RectangleMarker("a", 0, 0, 10, 5), new RectangleMarker("b", 0, 10, 10, 5)]
    v.dispatch({selection: {anchor: 1}}); settle(); tag(); const s1 = snap()
    next = [new RectangleMarker("b", 0, 20, 10, 5)]
    v.dispatch({selection: {anchor: 0}}); settle(); const s2 = snap()
    next = [new RectangleMarker("b", 1, 2, null, 3)]
    v.dispatch({selection: {anchor: 1}}); settle(); tag(); const s3 = snap()
    out["L.draw.rect"] = {s1, s2, s3}
    v.destroy()
  }

  // L.destroy: reconfiguration and view destroy
  {
    const calls: any[] = []
    const comp = new Compartment
    const cfg = {above: false, class: "gone", markers: () => [], update: () => false,
      destroy: (dom: HTMLElement, view: EditorView) => calls.push({connected: dom.isConnected, isLayer: dom.classList.contains("gone"), view: view instanceof EditorView})}
    const v = new EditorView({doc: "a", extensions: [comp.of(layer(cfg))], parent: parent()})
    settle()
    v.dispatch({effects: comp.reconfigure([])})
    out["L.destroy.reconfigure"] = {calls: [...calls], present: !!v.scrollDOM.querySelector(".gone")}
    calls.length = 0
    v.dispatch({effects: comp.reconfigure(layer(cfg))})
    v.destroy()
    out["L.destroy.view"] = {calls: [...calls]}
  }

  // L.stray: a child the layer did not draw (mount appends it)
  {
    const errors: string[] = []
    const run = (mk: () => LayerMarker) => {
      errors.length = 0
      let next: LayerMarker[] = []
      const v = new EditorView({doc: "a", extensions: [EditorView.exceptionSink.of(e => errors.push(String(e))),
        layer({above: true, class: "stray", markers: () => next, update: () => true, mount: dom => { const s = document.createElement("span"); s.className = "mine"; dom.appendChild(s) }})], parent: parent()})
      settle()
      const dom = v.scrollDOM.querySelector(".stray") as HTMLElement
      const r: any = {afterEmpty: Array.from(dom.children).map(c => c.className || c.textContent)}
      next = [mk()]
      v.dispatch({selection: {anchor: 1}}); settle()
      r.afterOne = Array.from(dom.children).map(c => c.className || c.textContent)
      r.errors = [...errors]
      v.destroy()
      return r
    }
    out["L.stray.withUpdate"] = run(() => new KA("s1"))
    out["L.stray.noUpdate"] = run(() => new KN("s2"))
  }

  // L.platform: the page's browser flags this probe ran with
  out["L.platform"] = {userAgent: navigator.userAgent, webkitFontSmoothing: "webkitFontSmoothing" in document.documentElement.style}
  return out
}
