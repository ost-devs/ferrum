// Page probe of the input chunk's S2 (a) run, part 3 (docs/parity/ferrum-view/cards/spec-auditor.md "input (a), part 3"):
// the editorview.ts and extension.ts members disposed with D8: EditorView.composing and .compositionStarted before the
// InputState exists (mirrors/cm6/view/src/editorview.ts:113, :119), setTabFocusMode (:971-978), showAnnouncements and
// EditorView.announce (:563-577, :1230), the editable facet's combine and the content attribute (extension.ts:99,
// editorview.ts:544), the facet statics' identity, and the ignoreEvent of WidgetType, Placeholder, SpecialCharWidget and
// TabWidget as eventBelongsToEditor uses it (mirrors/cm6/view/src/input.ts:511-519). Linux page, the runner's clock.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/input/probe-page-viewinput.ts
import {EditorView, ViewPlugin, WidgetType, Decoration, placeholder, highlightSpecialChars} from "@codemirror/view"
import {EditorState, StateEffect, Prec, ChangeSet, Compartment} from "@codemirror/state"
import {inputHandler, clipboardInputFilter, clipboardOutputFilter, focusChangeEffect, editable, mouseSelectionStyle,
  dragMovesSelection, clickAddsSelectionRange} from "../../../../../../.harness/view/cm6/view/src/extension"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const T0 = Date.parse("2026-01-01T00:00:00Z")
const mount = (doc = "", extensions: any[] = []) => {
  const v = new EditorView({state: EditorState.create({doc, extensions}), parent: parent()}); clock().advance(100); return v
}

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // V.guard: a plugin created in the EditorView constructor runs before InputState exists (editorview.ts:207-211).
  {
    const seen: any[] = []
    const p = ViewPlugin.define(view => { seen.push({inputState: !!(view as any).inputState, composing: view.composing, started: view.compositionStarted}); return {} })
    const v = mount("a", [p])
    out["V.guard"] = {seen, after: {composing: v.composing, started: v.compositionStarted, counter: v.inputState.composing}}
    v.destroy()
  }

  // V.tab: setTabFocusMode, the mode read relative to Date.now() (a time stamp mode printed as "now+<ms>").
  {
    const v = mount("a")
    const rel = () => { const m = v.inputState.tabFocusMode; return m > 0 ? "now" + (m - Date.now() >= 0 ? "+" : "") + (m - Date.now()) : Number.isNaN(m) ? "NaN" : m }
    const steps: any[] = [["initial", rel()]]
    const run = (name: string, arg?: any, noArg = false) => { if (noArg) v.setTabFocusMode(); else v.setTabFocusMode(arg); steps.push([name, rel()]) }
    run("toggleFromOff", undefined, true)
    run("toggleFromOn", undefined, true)
    run("ms1000FromOff", 1000)
    run("ms500FromTimed", 500)
    run("toggleFromTimed", undefined, true)
    run("true", true)
    run("ms500FromOn", 500)
    run("false", false)
    run("falseAgain", false)
    run("ms0", 0)
    run("negative", -100)
    run("off", false)
    run("NaN", NaN)
    run("toggleFromNaN", undefined, true)
    run("null", null)
    run("undefinedArg", undefined)
    out["V.tab"] = steps
    v.destroy()
  }

  // V.announce: announcements written to the live region, the 200 ms reset.
  {
    const v = mount("abc")
    const ann = () => ({html: v.announceDOM.innerHTML, text: v.announceDOM.textContent})
    const steps: any[] = [["initial", ann(), v.announceDOM.getAttribute("aria-live"), v.announceDOM.className]]
    v.dispatch({effects: [EditorView.announce.of("one"), StateEffect.define<number>().of(1), EditorView.announce.of("two")]})
    steps.push(["twoEffects", ann()])
    clock().advance(100)
    v.dispatch({changes: {from: 0, insert: "x"}})
    steps.push(["noAnnounceUpdate", ann()])
    v.dispatch(v.state.update({effects: EditorView.announce.of("three")}), )
    steps.push(["newAnnounceAt100", ann()])
    clock().advance(150)
    steps.push(["at250", ann()])
    clock().advance(50)
    steps.push(["at300", ann()])
    const tr1 = v.state.update({effects: EditorView.announce.of("A")})
    const tr2 = tr1.state.update({effects: [EditorView.announce.of("B"), EditorView.announce.of("")]})
    v.dispatch([tr1, tr2])
    steps.push(["twoTransactions", ann()])
    clock().advance(200)
    steps.push(["after200", ann()])
    v.dispatch({effects: EditorView.announce.of("<b>x</b>")})
    steps.push(["markupText", ann()])
    const mapped = EditorView.announce.of("m").map(ChangeSet.of([{from: 0, insert: "zz"}], 4))
    out["V.announce"] = {steps, mappedKept: mapped ? mapped.value : null}
    v.destroy()
  }

  // V.editable: the facet's combined value and the content attribute.
  {
    const cases: any = {}
    for (const [name, ext] of [
      ["none", []], ["false", [EditorView.editable.of(false)]], ["falseThenTrue", [EditorView.editable.of(false), EditorView.editable.of(true)]],
      ["highTrue", [EditorView.editable.of(false), Prec.high(EditorView.editable.of(true))]], ["true", [EditorView.editable.of(true)]],
    ] as [string, any[]][]) {
      const v = mount("a", ext)
      cases[name] = {value: v.state.facet(EditorView.editable), contenteditable: v.contentDOM.getAttribute("contenteditable")}
      v.destroy()
    }
    const c = new Compartment()
    const v = mount("a", [c.of(EditorView.editable.of(true))])
    v.dispatch({effects: c.reconfigure(EditorView.editable.of(false))})
    cases.reconfigured = {value: v.state.facet(EditorView.editable), contenteditable: v.contentDOM.getAttribute("contenteditable")}
    v.destroy()
    out["V.editable"] = cases
  }

  // V.statics: each static is the module's facet itself.
  out["V.statics"] = {
    inputHandler: EditorView.inputHandler === inputHandler, clipboardInputFilter: EditorView.clipboardInputFilter === clipboardInputFilter,
    clipboardOutputFilter: EditorView.clipboardOutputFilter === clipboardOutputFilter, focusChangeEffect: EditorView.focusChangeEffect === focusChangeEffect,
    editable: EditorView.editable === editable, mouseSelectionStyle: EditorView.mouseSelectionStyle === mouseSelectionStyle,
    dragMovesSelection: EditorView.dragMovesSelection === dragMovesSelection, clickAddsSelectionRange: EditorView.clickAddsSelectionRange === clickAddsSelectionRange,
    facetDefaults: (() => { const s = EditorState.create(); return {inputHandler: s.facet(inputHandler), clipboardInputFilter: s.facet(clipboardInputFilter),
      focusChangeEffect: s.facet(focusChangeEffect), mouseSelectionStyle: s.facet(mouseSelectionStyle), dragMovesSelection: s.facet(dragMovesSelection),
      clickAddsSelectionRange: s.facet(clickAddsSelectionRange)} })(),
    domEventHandlersDistinct: EditorView.domEventHandlers({}) !== EditorView.domEventHandlers({}),
  }

  // V.ignore: a bubbling event dispatched inside each widget's DOM, observed by a domEventObservers entry.
  {
    const hits: string[] = []
    const obs = EditorView.domEventObservers({x: (e: Event) => { hits.push((e.target as HTMLElement).className || (e.target as HTMLElement).tagName) }})
    class Plain extends WidgetType { toDOM() { const s = document.createElement("span"); s.className = "plain"; s.textContent = "P"; return s } }
    class Open extends WidgetType { toDOM() { const s = document.createElement("span"); s.className = "open"; s.textContent = "O"; return s } ignoreEvent() { return false } }
    const deco = EditorView.decorations.of(Decoration.set([Decoration.widget({widget: new Plain}).range(0), Decoration.widget({widget: new Open}).range(1)]))
    const v = mount("a\tb\u0007", [obs, deco, highlightSpecialChars({addSpecialChars: /\t/})])
    const fire = (sel: string) => { const el = v.contentDOM.querySelector(sel); if (!el) return "missing"; el.dispatchEvent(new Event("x", {bubbles: true})); return "fired" }
    const r: any = {plain: fire(".plain"), open: fire(".open"), tab: fire(".cm-tab"), special: fire(".cm-specialChar")}
    v.destroy()
    const v2 = mount("", [obs, placeholder("type here")])
    r.placeholder = fire.call(null, ".cm-placeholder")
    const el = v2.contentDOM.querySelector(".cm-placeholder")
    if (el) el.dispatchEvent(new Event("x", {bubbles: true}))
    r.placeholderFired = !!el
    v2.destroy()
    r.defaultIgnoreEvent = new Plain().ignoreEvent(new Event("x"))
    out["V.ignore"] = {fired: r, hits}
  }

  return out
}
