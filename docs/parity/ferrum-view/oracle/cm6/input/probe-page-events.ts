// Page probe of the input chunk's S2 (a) run, part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "input (a), part 1"):
// how InputState routes an event (mirrors/cm6/view/src/input.ts: handleEvent, runHandlers, computeHandlers, bindHandler,
// ignoreDuringComposition), its keydown bookkeeping and tab-focus mode (InputState.keydown), InputState.update,
// startMouseSelection and destroy. Events are synthetic DOM events dispatched on contentDOM, as
// mirrors/cm6/view/test/webtest-events.ts sends them; keyCode is defined on the event object (the KeyboardEvent
// constructor of Chrome ignores it). Linux page, the editor at the page's top left, 600 by 400.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/input/probe-page-events.ts
import {EditorView, ViewPlugin, keymap} from "@codemirror/view"
import {EditorState, Prec, Compartment, StateEffect, EditorSelection} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const mount = (extensions: any[] = [], doc = "") => { const v = new EditorView({doc, extensions, parent: parent()}); clock().advance(100); return v }
const now = () => Date.now()
const T0 = () => Date.parse("2026-01-01T00:00:00Z")

function ev(type: string, props: any = {}, extra: any = {}) {
  const e: any = /^key/.test(type) ? new KeyboardEvent(type, props) : new Event(type, props)
  for (const k in extra) Object.defineProperty(e, k, {value: extra[k]})
  return e
}
const key = (view: EditorView, type: string, keyCode: number, props: any = {}, extra: any = {}) => {
  const e = ev(type, {bubbles: true, cancelable: true, ...props}, {keyCode, ...extra})
  view.contentDOM.dispatchEvent(e)
  return e
}
const tick = () => new Promise(r => Promise.resolve().then(r))

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  const L: string[] = []
  const h = (tag: string, result: any = false) => (e: Event) => { L.push(e.type + "-" + tag); return result }

  // E.order: plugin order by precedence; the built-in handler of the same type runs after every plugin handler.
  {
    L.length = 0
    const v = mount([
      EditorView.domEventHandlers({x: h("a"), keydown: h("kd-a")}),
      EditorView.domEventHandlers({x: h("b")}),
      Prec.high(EditorView.domEventHandlers({x: h("c")})),
      EditorView.domEventObservers({x: h("obs1", true)}),
      Prec.lowest(EditorView.domEventObservers({x: h("obs0")})),
    ])
    v.contentDOM.dispatchEvent(ev("x"))
    out["E.order"] = {log: [...L], types: Object.keys(v.inputState.handlers),
      counts: Object.fromEntries(Object.entries(v.inputState.handlers).map(([k, t]: any) => [k, [t.observers.length, t.handlers.length]]))}
    v.destroy()
  }

  // E.stop: a handler returning true stops the rest and calls preventDefault; a truthy non-boolean does too.
  {
    const res: any = {}
    for (const [name, r] of [["true", true], ["one", 1], ["string", "s"], ["false", false], ["undefined", undefined], ["zero", 0]] as [string, any][]) {
      L.length = 0
      const v = mount([EditorView.domEventHandlers({x: h("a", r)}), EditorView.domEventHandlers({x: h("b")})])
      const e = ev("x", {cancelable: true})
      v.contentDOM.dispatchEvent(e)
      const e2 = ev("x", {cancelable: false})
      v.contentDOM.dispatchEvent(e2)
      res[name] = {log: [...L], defaultPrevented: e.defaultPrevented, nonCancelable: e2.defaultPrevented}
      v.destroy()
    }
    out["E.stop"] = res
  }

  // E.prevented: the event's default prevented before cm6's listener (a capture listener on the parent).
  {
    const res: any = {}
    for (const bubbles of [false, true]) {
      L.length = 0
      const v = mount([EditorView.domEventHandlers({x: h("a")}), EditorView.domEventObservers({x: h("obs")})])
      const cap = (e: Event) => e.preventDefault()
      parent().addEventListener("x", cap, true)
      v.contentDOM.dispatchEvent(ev("x", {cancelable: true, bubbles}))
      parent().removeEventListener("x", cap, true)
      res[bubbles ? "bubbles" : "nonBubbling"] = [...L]
      v.destroy()
    }
    out["E.prevented"] = res
  }

  // E.throw: a throwing handler or observer is reported to exceptionSink and the next one runs; its result is undefined.
  {
    L.length = 0
    const errs: string[] = []
    const v = mount([
      EditorView.exceptionSink.of(e => errs.push(String(e))),
      EditorView.domEventObservers({x: () => { L.push("obs-throw"); throw new Error("obs boom") }}),
      EditorView.domEventObservers({x: h("obs2")}),
      EditorView.domEventHandlers({x: () => { L.push("h-throw"); throw new Error("h boom") }}),
      EditorView.domEventHandlers({x: h("h2")}),
    ])
    const e = ev("x", {cancelable: true})
    v.contentDOM.dispatchEvent(e)
    out["E.throw"] = {log: [...L], errs, defaultPrevented: e.defaultPrevented}
    v.destroy()
  }

  // E.this: `this` is the plugin value, arguments (event, view); a plugin whose update throws keeps its handlers.
  {
    const res: any = {}
    const errs: string[] = []
    let n = 0
    const crash = StateEffect.define<null>()
    const P = ViewPlugin.define(view => ({name: "P" + (++n), destroyed: false, update(u: any) { if (u.transactions.some((t: any) => t.effects.some((e: any) => e.is(crash)))) throw new Error("upd") }, destroy() { (this as any).destroyed = true }}), {
      eventHandlers: {x(this: any, e: Event, view: EditorView) { res.calls = (res.calls || []).concat([[this?.name, this?.destroyed, e.type, view instanceof EditorView]]) }}
    })
    const v = mount([P, EditorView.exceptionSink.of(e => errs.push(String(e)))])
    v.contentDOM.dispatchEvent(ev("x"))
    v.dispatch({effects: crash.of(null)})
    res.pluginAfterCrash = v.plugin(P) === null
    v.contentDOM.dispatchEvent(ev("x"))
    // a reconfiguration recomputes the table (the viewPlugin facet changes)
    v.dispatch({effects: StateEffect.appendConfig.of(EditorView.domEventHandlers({y: () => {}}))})
    v.contentDOM.dispatchEvent(ev("x"))
    res.errs = errs
    out["E.this"] = res
    v.destroy()
  }

  // E.dynamic: the test's reconfiguration, and a type with no handler left is no longer listened for.
  {
    L.length = 0
    const comp = new Compartment
    const v = mount([EditorView.domEventHandlers({x: h("a")}), comp.of(EditorView.domEventHandlers({x: h("b"), z: h("z")}))])
    v.contentDOM.dispatchEvent(ev("x"))
    const before = Object.keys(v.inputState.handlers).filter(k => /^[xyz]$/.test(k))
    v.dispatch({effects: [comp.reconfigure([]), StateEffect.appendConfig.of(EditorView.domEventHandlers({y: h("c")}))]})
    for (const t of ["x", "y", "z"]) v.contentDOM.dispatchEvent(ev(t))
    out["E.dynamic"] = {log: [...L], before, after: Object.keys(v.inputState.handlers).filter(k => /^[xyz]$/.test(k))}
    v.destroy()
  }

  // E.deferred: an event delivered while the view updates runs its handlers in a microtask after the update.
  {
    L.length = 0
    let fire = false
    const P = ViewPlugin.define(view => ({update() { if (fire) { fire = false; L.push("update-start"); view.contentDOM.dispatchEvent(ev("x")); L.push("update-end") } }}))
    const v = mount([P, EditorView.domEventHandlers({x: (e: Event, view: EditorView) => { L.push("handler:" + view.state.doc.toString() + ":updateState=" + (view as any).updateState) }}),
      EditorView.domEventObservers({x: () => { L.push("observer") }})])
    fire = true
    v.dispatch({changes: {from: 0, insert: "Q"}})
    L.push("after-dispatch")
    await tick()
    L.push("after-microtask")
    out["E.deferred"] = [...L]
    v.destroy()
  }

  // E.composing: key events while composing > 0 are dropped before any observer; synthetic ones and other types pass.
  {
    const res: any = {}
    for (const composing of [-1, 0, 1, 3]) {
      L.length = 0
      const v = mount([EditorView.domEventHandlers({keydown: h("h"), keyup: h("h"), keypress: h("h"), x: h("h")}),
        EditorView.domEventObservers({keydown: h("o"), keyup: h("o"), keypress: h("o"), x: h("o")})])
      v.inputState.composing = composing
      key(v, "keyup", 65)
      key(v, "keypress", 65)
      v.contentDOM.dispatchEvent(ev("x"))
      key(v, "keyup", 65, {}, {synthetic: true})
      // a keydown with isComposing true, so that InputState.keydown does not end the composition
      key(v, "keydown", 65, {isComposing: true})
      res["composing" + composing] = {log: [...L], composingAfter: v.inputState.composing, lastKeyCode: v.inputState.lastKeyCode}
      v.inputState.composing = -1
      v.destroy()
    }
    out["E.composing"] = res
  }

  // K.bookkeeping: lastKeyCode and lastKeyTime set before handlers, also when a handler handles the key.
  {
    const v = mount([EditorView.domEventHandlers({keydown: (e: any) => { (out as any).kseen = [v.inputState.lastKeyCode, v.inputState.lastKeyTime - T0()]; return true }})])
    clock().advance(250)
    key(v, "keydown", 65)
    out["K.bookkeeping"] = {seenByHandler: (out as any).kseen, lastKeyCode: v.inputState.lastKeyCode, lastKeyTimeFromT0: v.inputState.lastKeyTime - T0(),
      lastSelectionOrigin: v.inputState.lastSelectionOrigin}
    delete (out as any).kseen
    // a transaction resets lastKeyCode and lastSelectionTime (InputState.update); an empty update does not
    key(v, "keydown", 66, {}, {})
    const before = [v.inputState.lastKeyCode, v.inputState.lastSelectionTime]
    v.update([])
    const afterEmpty = [v.inputState.lastKeyCode, v.inputState.lastSelectionTime]
    v.dispatch({selection: {anchor: 0}})
    out["K.bookkeeping"].update = {before: [before[0], before[1] ? before[1] - T0() : 0], afterEmpty: [afterEmpty[0], afterEmpty[1] ? afterEmpty[1] - T0() : 0],
      afterTransaction: [v.inputState.lastKeyCode, v.inputState.lastSelectionTime, v.inputState.lastKeyTime - T0()]}
    v.destroy()
  }

  // K.builtin: the built-in keydown handler (after every plugin handler) sets the selection origin, and Escape starts a
  // 2000 ms tab-focus mode unless it is permanently on; a plugin handler that handles the key keeps both from running.
  {
    const res: any = {}
    const v = mount([])
    key(v, "keydown", 65)
    res.plainKey = {origin: v.inputState.lastSelectionOrigin, time: v.inputState.lastSelectionTime - T0(), tab: v.inputState.tabFocusMode}
    key(v, "keydown", 27)
    res.escape = {tab: v.inputState.tabFocusMode - now()}
    v.setTabFocusMode(true)
    key(v, "keydown", 27)
    res.escapeWhenOn = {tab: v.inputState.tabFocusMode}
    v.destroy()
    const v2 = mount([keymap.of([{key: "Escape", run: () => true}])])
    v2.inputState.lastSelectionOrigin = null
    key(v2, "keydown", 27, {key: "Escape"})
    res.escapeHandledByKeymap = {tab: v2.inputState.tabFocusMode, origin: v2.inputState.lastSelectionOrigin}
    v2.destroy()
    out["K.builtin"] = res
  }

  // K.tab: tab-focus mode. Tab (9) skips every handler while the mode is on (0, or before its time stamp).
  {
    const res: any = {}
    const run = (mode: number | "set2000", keyCode: number, advance = 0) => {
      L.length = 0
      const v = mount([EditorView.domEventHandlers({keydown: h("h")}), EditorView.domEventObservers({keydown: h("o")}),
        keymap.of([{key: "Tab", run: () => { L.push("keymap-Tab"); return true }}])])
      if (mode == "set2000") v.setTabFocusMode(2000); else v.inputState.tabFocusMode = mode
      const start = v.inputState.tabFocusMode
      clock().advance(advance)
      const e = key(v, "keydown", keyCode, {key: keyCode == 9 ? "Tab" : "x"})
      const r = {log: [...L], defaultPrevented: e.defaultPrevented, modeBefore: start > 0 ? "t0+" + (start - T0()) : start,
        modeAfter: v.inputState.tabFocusMode > 0 ? "t0+" + (v.inputState.tabFocusMode - T0()) : v.inputState.tabFocusMode, now: "t0+" + (now() - T0())}
      v.destroy()
      return r
    }
    res.off = run(-1, 9)
    res.on = run(0, 9)
    res.timedBefore = run("set2000", 9, 1999)
    res.timedAtEnd = run("set2000", 9, 2000)
    res.timedAfter = run("set2000", 9, 2001)
    res.timedOtherKey = run("set2000", 65)
    res.timedModifier16 = run("set2000", 16)
    res.timedModifier17 = run("set2000", 17)
    res.timedModifier18 = run("set2000", 18)
    res.timedModifier20 = run("set2000", 20)
    res.timedModifier91 = run("set2000", 91)
    res.timedModifier92 = run("set2000", 92)
    res.timedModifier224 = run("set2000", 224)
    res.timedModifier225 = run("set2000", 225)
    res.timedModifier93 = run("set2000", 93)
    res.timedEscape = run("set2000", 27)
    res.onOtherKey = run(0, 65)
    res.timedExpiredOtherKey = run("set2000", 65, 3000)
    out["K.tab"] = res
  }

  // K.compose: keydown with isComposing === false ends a composition that started (composing >= 0); true or absent does not.
  {
    const res: any = {}
    for (const [name, composing, props] of [["started-false", 0, {isComposing: false}], ["counted-false", 2, {isComposing: false}],
      ["started-true", 0, {isComposing: true}], ["none-false", -1, {isComposing: false}]] as [string, number, any][]) {
      L.length = 0
      const v = mount([EditorView.domEventHandlers({keydown: h("h")})])
      v.inputState.composing = composing
      v.inputState.compositionFirstChange = composing >= 0 ? true : null
      const t = now()
      key(v, "keydown", 65, props)
      res[name] = {log: [...L], composing: v.inputState.composing, firstChange: v.inputState.compositionFirstChange,
        endedAt: v.inputState.compositionEndedAt ? v.inputState.compositionEndedAt - t : 0, pendingKey: v.inputState.compositionPendingKey,
        pendingChange: v.inputState.compositionPendingChange}
      v.destroy()
    }
    out["K.compose"] = res
  }

  // M.start: startMouseSelection destroys the gesture it replaces; destroy of the view destroys the active one.
  {
    const log: string[] = []
    const v = mount([])
    const fake = (name: string) => ({destroy() { log.push("destroy " + name) }, update() { log.push("update " + name) }}) as any
    v.inputState.startMouseSelection(fake("A"))
    v.inputState.startMouseSelection(fake("B"))
    v.dispatch({changes: {from: 0, insert: "z"}})
    v.destroy()
    out["M.start"] = log
  }

  // D.dragged: draggedContent is mapped through each document change.
  {
    const v = mount([], "abcdef")
    v.inputState.draggedContent = EditorSelection.range(2, 4)
    v.dispatch({changes: {from: 0, insert: "XY"}})
    const a = [v.inputState.draggedContent!.from, v.inputState.draggedContent!.to]
    v.dispatch({changes: {from: 3, to: 5}})
    const b = [v.inputState.draggedContent!.from, v.inputState.draggedContent!.to]
    v.dispatch({selection: {anchor: 1}})
    const c = [v.inputState.draggedContent!.from, v.inputState.draggedContent!.to]
    out["D.dragged"] = {afterInsertBefore: a, afterDeleteInside: b, afterSelectionOnly: c}
    v.destroy()
  }

  return out
}
