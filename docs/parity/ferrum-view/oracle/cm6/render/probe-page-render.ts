// Page probe of render (a), part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "render (a), part 1"): what the
// view does with themes, the editor's and content's attributes, style modules, line and mark decoration attributes,
// block wrappers, the widget lifecycle calls (toDOM, updateDOM, coordsAt, destroy) and the class fields of gutters,
// layers and dialogs, in the browser runner's page (linux; focus emulated; the runner's clock).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/render/probe-page-render.ts
import {EditorView, Decoration, WidgetType, BlockWrapper, gutter, GutterMarker, layer, showDialog, getDialog, drawSelection,
  ViewPlugin} from "@codemirror/view"
import {EditorState, StateEffect, StateField, Compartment, Prec, RangeSet} from "@codemirror/state"
import {StyleModule} from "../../../../../../.harness/view/node_modules/style-mod/src/style-mod.js"
import {baseThemeID, baseLightID, baseDarkID} from "../../../../../../.harness/view/cm6/view/src/theme"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const settle = () => clock().advance(100)
const mount = (extensions: any[] = [], doc = "abc\ndef") => { const v = new EditorView({doc, extensions, parent: parent()}); settle(); return v }
const attrs = (el: Element) => Object.fromEntries(Array.from(el.attributes).map(a => [a.name, a.value]))
const cap = (f: () => any) => { try { return f() } catch (e: any) { return {error: e.constructor.name, message: e.message} } }
const html = (v: EditorView) => v.contentDOM.innerHTML.replace(/<img[^>]*>/g, "").replace(/ contenteditable="false"/g, "")

let mounts: number[] = []
const origMount = StyleModule.mount
;(StyleModule as any).mount = function (root: any, modules: any, options: any) {
  mounts.push(Array.isArray(modules) ? modules.length : 1); return origMount.call(this, root, modules, options)
}

const deco = (ds: any[], sort = true) => EditorView.decorations.of(Decoration.set(ds, sort))
const addDeco = StateEffect.define<any[]>(), filterDeco = StateEffect.define<(from: number, to: number, d: any) => boolean>()
const decoField = (init: any[]) => StateField.define<any>({
  create: () => Decoration.set(init, true),
  update(v, tr) {
    v = v.map(tr.changes)
    for (const e of tr.effects) {
      if (e.is(addDeco)) v = v.update({add: e.value, sort: true})
      else if (e.is(filterDeco)) v = v.update({filter: e.value})
    }
    return v
  },
  provide: f => EditorView.decorations.from(f)
})

let log: any[] = []
class LW extends WidgetType {
  constructor(readonly name: string, readonly key: string = name, readonly upd: boolean = false, readonly custom: any = null) { super() }
  eq(o: LW) { return o.key == this.key }
  toDOM() { log.push(["toDOM", this.name]); const s = document.createElement("strong"); s.textContent = this.name; return s }
  updateDOM(dom: HTMLElement, _view: EditorView, from: any) { log.push(["updateDOM", this.name, dom.textContent, from.name]); if (this.upd) dom.textContent = this.name; return this.upd }
  destroy(dom: HTMLElement) { log.push(["destroy", this.name, dom.textContent]) }
  coordsAt(dom: HTMLElement, pos: number, side: number) { log.push(["coordsAt", this.name, dom.textContent, pos, side]); return this.custom }
}
class LW2 extends LW {}
class BW extends LW {
  toDOM() { log.push(["toDOM", this.name]); const s = document.createElement("hr"); s.dataset.name = this.name; return s }
}

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // T: theme classes and editor attributes
  {
    const v = mount()
    out["T.default"] = {ids: [baseThemeID, baseLightID, baseDarkID], themeClasses: v.themeClasses, dom: attrs(v.dom), content: attrs(v.contentDOM),
      counter: (globalThis as any)[Symbol.for("ͼ")]}
    v.contentDOM.focus(); settle()
    out["T.focused"] = {hasFocus: v.hasFocus, domClass: v.dom.className}
    v.contentDOM.blur(); settle()
    out["T.blurred"] = {hasFocus: v.hasFocus, domClass: v.dom.className}
    v.destroy()
  }
  {
    const t1 = EditorView.theme({".x": {color: "red"}}), t2 = EditorView.theme({".y": {color: "red"}}, {dark: true})
    const v = mount([t1, t2, EditorView.editorAttributes.of({class: "something"})])
    const v0 = mount([EditorView.editorAttributes.of({class: "x", style: "height: 50px"}), EditorView.editorAttributes.of({style: "color: red"})])
    out["T.noThemeEditorClass"] = {model: (v0 as any).editorAttrs, domClass: v0.dom.getAttribute("class")}
    v0.destroy()
    out["T.themes"] = {themeClasses: v.themeClasses, domClass: v.dom.className, classList: Array.from(v.dom.classList)}
    v.destroy()
  }
  {
    const c = new Compartment()
    const v = mount([c.of([])])
    const before = v.dom.className; mounts = []
    v.dispatch({effects: c.reconfigure(EditorView.theme({".z": {top: 0}}, {dark: true}))})
    out["T.reconfigure"] = {before, after: v.dom.className, mountCalls: [...mounts], measureScheduled: (v as any).measureScheduled > -1}
    settle(); mounts = []
    v.dispatch({selection: {anchor: 1}})
    out["T.selectionOnly"] = {mountCalls: [...mounts], measureScheduled: (v as any).measureScheduled > -1}
    mounts = []
    v.setState(EditorState.create({doc: "x"}))
    out["T.setState"] = {mountCalls: [...mounts], domClass: v.dom.className}
    mounts = []
    v.setRoot(document)
    out["T.setRootSame"] = {mountCalls: [...mounts]}
    v.destroy()
  }

  // S: the order of mounted modules in the document's style element
  {
    const A = EditorView.theme({".order-A": {top: "1px"}}), B = EditorView.baseTheme({".order-B": {top: "2px"}})
    const C = Prec.highest(EditorView.theme({".order-C": {top: "3px"}})), D = EditorView.baseTheme({".order-D": {top: "4px"}})
    mounts = []
    const v = mount([A, B, C, D])
    const text = Array.from(document.querySelectorAll("style")).map(s => s.textContent).join("\n")
    const order = ["cm-scroller", "order-A", "order-B", "order-C", "order-D"].map(k => [k, text.indexOf(k)]).sort((a: any, b: any) => a[1] - b[1]).map(a => a[0])
    out["S.order"] = {order, facetOrder: v.state.facet(EditorView.styleModule).map((m: any) => m.rules[0]), mountModules: [...mounts],
      styleElements: document.querySelectorAll("style").length, nonce: document.querySelector("style")!.getAttribute("nonce")}
    v.destroy()
    const v2 = mount([EditorView.cspNonce.of("n1")])
    out["S.nonce"] = {nonce: Array.from(document.querySelectorAll("style")).map(s => s.getAttribute("nonce"))}
    v2.destroy()
  }

  // A: content attributes
  {
    const v = mount([
      EditorView.contentAttributes.of({"data-x": "x", class: "c1", style: "color: red"}),
      EditorView.contentAttributes.of({"data-x": "y", class: "c2"}),
      Prec.highest(EditorView.contentAttributes.of({"data-x": "z", class: "c3", style: "top: 0"})),
      Prec.lowest(EditorView.contentAttributes.of({role: "presentation", contenteditable: "plaintext-only"})),
      EditorView.contentAttributes.of(() => null),
    ])
    out["A.precedence"] = {dom: attrs(v.contentDOM), model: (v as any).contentAttrs, editorModel: (v as any).editorAttrs}
    v.destroy()
  }
  {
    const v = mount([EditorState.readOnly.of(true), EditorView.editable.of(false), EditorState.tabSize.of(8), EditorView.lineWrapping])
    out["A.readOnly"] = attrs(v.contentDOM)
    v.destroy()
  }
  {
    let calls = 0
    const c = new Compartment()
    const v = mount([c.of(EditorView.contentAttributes.of({"data-a": "1", style: "color: red"})), EditorView.contentAttributes.of(view => { calls++; return {"data-doc": String(view.state.doc.length)} })])
    const c0 = calls
    settle()
    const m0 = (v as any).measureScheduled > -1
    v.dispatch({selection: {anchor: 1}})
    const selCalls = calls - c0, selMeasure = (v as any).measureScheduled > -1
    settle()
    v.dispatch({changes: {from: 0, insert: "Q"}})
    const afterDoc = attrs(v.contentDOM)
    settle()
    v.dispatch({effects: c.reconfigure([])})
    out["A.dynamic"] = {initialCalls: c0, measureAfterSettle: m0, selCalls, selMeasure, afterDoc, afterRemove: attrs(v.contentDOM),
      removeMeasure: (v as any).measureScheduled > -1}
    v.destroy()
  }
  {
    const r1 = cap(() => { const v = mount([EditorView.contentAttributes.of({"a b": "1"})]); const a = attrs(v.contentDOM); v.destroy(); return a })
    const c = new Compartment()
    const v = mount([c.of([])])
    const r2 = cap(() => v.dispatch({effects: c.reconfigure(EditorView.editorAttributes.of({"a b": "1"}))}))
    const r3 = cap(() => v.dispatch({selection: {anchor: 0}}))
    out["A.invalidName"] = {construct: r1, update: r2, nextUpdate: r3, facetAfter: v.state.facet(EditorView.editorAttributes).length,
      editorModelAfter: (v as any).editorAttrs, updateStateAfter: (v as any).updateState, digitFirstName: cap(() => { const w = mount([EditorView.editorAttributes.of({"1x": "1"})]); const a = attrs(w.dom); w.destroy(); return a })}
    v.destroy()
  }

  // L: line decoration attributes as drawn
  {
    const v = mount([deco([
      Decoration.line({class: "a"}).range(0),
      Decoration.line({attributes: {class: "b", style: "color: red", title: "t1"}}).range(0),
      Decoration.line({class: "c", attributes: {class: "d", style: "top: 0", title: "t2"}}).range(0),
    ], false)])
    const v2 = mount([deco([Decoration.line({class: "lo"}).range(0)]), Prec.high(deco([Decoration.line({class: "hi"}).range(0)]))])
    out["L.combine"] = {sameSet: attrs(v.contentDOM.firstChild as Element), sameSetModel: (v.contentDOM.firstChild as any).cmTile.attrs,
      twoSources: attrs(v2.contentDOM.firstChild as Element),
      plain: attrs(v.contentDOM.lastChild as Element)}
    v.destroy(); v2.destroy()
  }

  // M: mark attributes, class and tag as drawn
  {
    const v = mount([deco([
      Decoration.mark({class: "a", attributes: {title: "t", class: "b"}, tagName: "em"}).range(0, 2),
      Decoration.mark({attributes: {style: "color: red"}}).range(1, 3),
      Decoration.mark({tagName: ""}).range(4, 5),
    ])])
    out["M.drawn"] = html(v)
    v.destroy()
  }

  // W: block wrappers
  {
    const v = mount([EditorView.blockWrappers.of(BlockWrapper.set([
      BlockWrapper.create({tagName: "section", attributes: {class: "w", "data-k": "1"}}).range(0, 4),
      BlockWrapper.create({tagName: "aside", rank: 10}).range(3, 3),
      BlockWrapper.create({tagName: "nav", rank: 90}).range(3, 3),
      BlockWrapper.create({tagName: "main"}).range(6, 6),
      BlockWrapper.create({tagName: "main"}).range(6, 6)]))], "ab\ncd\nef")
    out["W.attrs"] = html(v)
    v.destroy()
  }
  {
    // a wrapper over the whole document from `from`; the editor 300px tall; scrolled with scrollTop and measure()
    const doc = Array.from({length: 3000}, (_, i) => "line " + i).join("\n")
    for (const from of [0, 100]) {
      const v = mount([EditorView.editorAttributes.of({style: "height: 300px"}),
        EditorView.blockWrappers.of(BlockWrapper.set(BlockWrapper.create({tagName: "section", attributes: {class: "w"}}).range(from, doc.length)))], doc)
      const r: any = {}, els: any[] = []
      for (const st of [0, 30000, 31000, 0]) {
        v.scrollDOM.scrollTop = st; v.measure(); settle()
        const el = v.contentDOM.querySelector("section"); els.push(el)
        r[els.length + ":scrollTop " + st] = {viewport: [v.viewport.from, v.viewport.to],
          wrappers: Array.from(v.contentDOM.querySelectorAll("section")).map(s => [s.className, (s as any).cmTile?.domAttrs]),
          sameElementAsPrevious: els.length > 1 && els[els.length - 2] === el}
      }
      out["W.partial.from" + from] = r
      v.destroy()
    }
  }
  {
    // view.imp.001: gradual scrolling down and back, a wrapper from the start of line 10, 100 or 400 to the end; each
    // step records [scrollTop, viewport.from, the element's class, the tile's computed attributes, same element as the step before]
    const doc = Array.from({length: 3000}, (_, i) => "line " + i).join("\n")
    for (const line of [10, 100, 400]) {
      const from = doc.indexOf("line " + line + "\n")
      const v = mount([EditorView.editorAttributes.of({style: "height: 300px"}),
        EditorView.blockWrappers.of(BlockWrapper.set(BlockWrapper.create({tagName: "section", attributes: {class: "w"}}).range(from, doc.length)))], doc)
      const r: any[] = []
      let prev: any = null
      for (const st of [0, 600, 1200, 1800, 2400, 3000, 4000, 6000, 9000, 12000, 9000, 6000, 4000, 3000, 2400, 1800, 1200, 600, 0]) {
        v.scrollDOM.scrollTop = st; v.measure(); settle()
        const el = v.contentDOM.querySelector("section") as any
        r.push([st, v.viewport.from, el ? el.className : null, el ? el.cmTile?.domAttrs?.class : null, !!el && el === prev])
        prev = el
      }
      out["W.partial.steps.line" + line] = {steps: r, classDiffersFromTile: r.filter(x => x[2] != x[3]).length}
      v.destroy()
    }
  }

  // G: gutter config class and marker elementClass; Y: layer class; D: dialog class
  {
    class M extends GutterMarker { constructor(readonly c: string) { super(); this.elementClass = c } }
    const v = mount([gutter({class: "g1", lineMarker: (_v, line) => line.from == 0 ? new M("m1") : new M("")}),
      gutter({class: ""}), gutter({class: undefined as any}), gutter({class: "a b", lineMarker: () => new M("x y"), renderEmptyElements: true})])
    out["G.classes"] = {gutters: Array.from(v.dom.querySelectorAll(".cm-gutter")).map(g => [g.className, Array.from(g.children).map(c => c.className)])}
    v.destroy()
  }
  {
    const mk = (cls: any) => cap(() => { const errs: string[] = []; const v = mount([EditorView.exceptionSink.of((e: any) => errs.push(e.name + ": " + e.message)), layer({above: false, class: cls, markers: () => [], update: () => false})]); const r = {layers: Array.from(v.scrollDOM.querySelectorAll(".cm-layer")).map(l => l.className), errs}; v.destroy(); return r })
    out["Y.classes"] = {one: mk("my-layer"), empty: mk(""), none: mk(undefined), spaced: mk("a b")}
  }
  {
    const v = mount()
    showDialog(v, {label: "L", class: "x y"}); settle()
    showDialog(v, {label: "M"}); settle()
    out["D.classes"] = {dialogs: Array.from(v.dom.querySelectorAll(".cm-dialog")).map(d => d.className),
      getX: getDialog(v, "x")?.dom.className ?? null, getXY: getDialog(v, "x y")?.dom.className ?? null, getDialogClass: getDialog(v, "cm-dialog")?.dom.className ?? null}
    v.destroy()
  }

  // X: widget lifecycle
  const run = async (name: string, init: any[], steps: [string, (v: EditorView) => void][], doc = "abcdef\nghijkl") => {
    log = []
    const v = mount([decoField(init)], doc)
    const r: any = {init: [...log]}
    for (const [label, f] of steps) { log = []; f(v); settle(); r[label] = [...log] }
    r.html = html(v)
    log = []; v.destroy(); r.destroy = [...log]
    out[name] = r
  }
  const w = (pos: number, widget: WidgetType, side = 0) => Decoration.widget({widget, side}).range(pos)
  await run("X.preserve", [w(2, new LW("A")), w(9, new LW("B"))], [
    ["editOtherLine", v => v.dispatch({changes: {from: 8, insert: "?"}})],
    ["editSameLine", v => v.dispatch({changes: {from: 0, insert: "!"}})],
    ["editAtWidget", v => v.dispatch({changes: {from: 3, to: 4}})],
  ])
  await run("X.replaceEq", [w(2, new LW("A", "k"))], [
    ["swapEqInstance", v => v.dispatch({effects: [filterDeco.of(() => false), addDeco.of([w(2, new LW("A2", "k"))])]})],
  ])
  await run("X.replaceUpdateTrue", [w(2, new LW("A"))], [
    ["swapUpdateDOMTrue", v => v.dispatch({effects: [filterDeco.of(() => false), addDeco.of([w(2, new LW("B", "B", true))])]})],
  ])
  await run("X.replaceUpdateFalse", [w(2, new LW("A"))], [
    ["swapUpdateDOMFalse", v => v.dispatch({effects: [filterDeco.of(() => false), addDeco.of([w(2, new LW("B", "B", false))])]})],
  ])
  await run("X.replaceOtherClass", [w(2, new LW("A"))], [
    ["swapClass", v => v.dispatch({effects: [filterDeco.of(() => false), addDeco.of([w(2, new LW2("B", "B", true))])]})],
  ])
  await run("X.updateDOMOrder", [w(1, new LW("A")), w(3, new LW("C"))], [
    ["swapBoth", v => v.dispatch({effects: [filterDeco.of(() => false), addDeco.of([w(1, new LW("X", "X", false)), w(3, new LW("Y", "Y", true))])]})],
  ])
  await run("X.move", [w(2, new LW("A"))], [
    ["moveToOtherLine", v => v.dispatch({effects: [filterDeco.of(() => false), addDeco.of([w(9, new LW("A"))])]})],
  ])
  await run("X.delete", [w(2, new LW("A")), w(4, new LW("B"))], [
    ["deleteRange", v => v.dispatch({changes: {from: 1, to: 3}})],
  ])
  await run("X.block", [Decoration.widget({widget: new BW("K"), block: true, side: 1}).range(6)], [
    ["editAbove", v => v.dispatch({changes: {from: 0, insert: "z"}})],
  ])
  {
    log = []
    const v = mount([decoField([Decoration.replace({widget: new BW("BL"), block: true}).range(3, 5), w(7, new LW("IN"))])], "ab\ncd\nef")
    log = []
    const c = {c3p: v.coordsAtPos(3, 1), c4m: v.coordsAtPos(4, -1), c5m: v.coordsAtPos(5, -1), c7m: v.coordsAtPos(7, -1)}
    out["X.coordsBlock"] = {log: [...log], ...c}
    v.destroy()
  }
  // coordsAt: inline widget, default and custom answers
  {
    log = []
    const v = mount([decoField([w(2, new LW("C", "C", false, {left: 1, right: 2, top: 3, bottom: 4})), w(5, new LW("N"))])])
    log = []
    const c2m = v.coordsAtPos(2, -1), c2p = v.coordsAtPos(2, 1), c5p = v.coordsAtPos(5, 1), c5m = v.coordsAtPos(5, -1)
    out["X.coords"] = {log: [...log], c2m, c2p, c5p, c5m}
    v.destroy()
  }
  // setState and viewport exit
  {
    log = []
    const v = mount([decoField([w(2, new LW("A"))])])
    log = []
    v.setState(EditorState.create({doc: "abcdef", extensions: [decoField([w(2, new LW("A"))])]}))
    settle()
    out["X.setState"] = [...log]
    v.destroy()
  }
  {
    const doc = Array.from({length: 3000}, (_, i) => "line " + i).join("\n")
    log = []
    // the widget sits in line 20 (drawn at first); the selection stays at 0, whose line cm6 keeps drawn
    const at = doc.indexOf("line 20") + 2
    const v = mount([decoField([w(at, new LW("L20"))]), EditorView.editorAttributes.of({style: "height: 300px"})], doc)
    const init = [...log]; log = []
    v.scrollDOM.scrollTop = 30000; v.measure(); settle()
    const away = [...log]; log = []
    v.scrollDOM.scrollTop = 0; v.measure(); settle()
    out["X.viewport"] = {init, away, back: [...log], contentEditable: (v.contentDOM.querySelector("strong") as HTMLElement)?.contentEditable, widgetAt: at}
    v.destroy()
  }
  return out
}
