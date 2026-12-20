// Page probe of the gutter chunk's S2 (a) run (docs/parity/ferrum-view/cards/spec-auditor.md "gutter (a)"): dialogs
// (mirrors/cm6/view/src/dialog.ts: showDialog, getDialog, dialogField, createDialog) in the browser runner's page
// (linux; focus emulated). Keys are sent as synthetic KeyboardEvents with `keyCode`, which is what createDialog reads.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/gutter/probe-page-dialog.ts
import {EditorView, showDialog, getDialog, getPanel, showPanel} from "@codemirror/view"
import {EditorState, StateEffect} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
let txs: any[] = []
const mount = (extensions: any[] = [], doc = "a\nb") => {
  txs = []
  const v = new EditorView({doc, extensions: [extensions, EditorView.updateListener.of(u => { for (const tr of u.transactions) txs.push(tr.effects.map(e => e.is(StateEffect.appendConfig) ? "appendConfig" : e.is(StateEffect.reconfigure) ? "reconfigure" : "effect")) })], parent: parent()})
  clock().advance(100); return v
}
const tick = async (n = 5) => { for (let i = 0; i < n; i++) await Promise.resolve() }
const key = (el: Element, keyCode: number) => { const e = new KeyboardEvent("keydown", {keyCode, bubbles: true, cancelable: true} as any); el.dispatchEvent(e); return e.defaultPrevented }
const dialogs = (v: EditorView) => Array.from(v.dom.querySelectorAll(".cm-panels")).map(g => [g.className, Array.from(g.children).map(c => c.outerHTML)])
const watch = (p: Promise<any>) => { const r: any = {state: "pending"}; p.then(x => { r.state = "resolved"; r.value = x === null ? null : (x as HTMLElement).tagName }); return r }
const active = (v: EditorView) => { const a = document.activeElement as HTMLElement; return a == v.contentDOM ? "content" : a?.tagName + (a?.className ? "." + a.className : "") }

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}

  // D.default: label, input, submit label; the panel's DOM; the first dialog appends the field
  {
    const v = mount()
    const d = showDialog(v, {label: "Name", input: {placeholder: "x", value: "abc"}})
    const w = watch(d.result)
    out["D.default"] = {dom: dialogs(v), txs: [...txs], closeIsEffect: d.close instanceof StateEffect, result: {...w}, active: active(v)}
    txs = []
    const form = v.dom.querySelector(".cm-dialog form")!
    const prevented = key(form.querySelector("input")!, 13)
    await tick()
    out["D.default"].enter = {prevented, result: {...w}, txs: [...txs], dom: dialogs(v)}
    v.destroy()
  }

  // D.cancel: Escape, the close button, the close effect, content's close callback; other keys
  {
    const r: any = {}
    const v = mount()
    let d = showDialog(v, {label: "L"})
    let w = watch(d.result)
    const other = key(v.dom.querySelector(".cm-dialog form")!, 65)
    await tick(); r.otherKey = {prevented: other, result: {...w}}
    txs = []
    r.escape = {prevented: key(v.dom.querySelector(".cm-dialog form")!, 27)}
    await tick(); r.escape.result = {...w}; r.escape.txs = [...txs]; r.escape.dom = dialogs(v)
    d = showDialog(v, {label: "L"}); w = watch(d.result); txs = []
    ;(v.dom.querySelector(".cm-dialog-close") as HTMLElement).click()
    await tick(); r.closeButton = {result: {...w}, txs: [...txs], dom: dialogs(v)}
    d = showDialog(v, {label: "L"}); w = watch(d.result); txs = []
    v.dispatch({effects: d.close})
    await tick(); r.closeEffect = {result: {...w}, txs: [...txs], dom: dialogs(v)}
    let closeFn: any
    d = showDialog(v, {content: (view, close) => { closeFn = close; const f = document.createElement("form"); f.className = "mine"; return f }}); w = watch(d.result); txs = []
    closeFn()
    await tick(); r.contentClose = {result: {...w}, txs: [...txs], dom: dialogs(v)}
    // the callback again after the dialog is gone
    closeFn(); await tick(); r.contentCloseAgain = {txs: [...txs]}
    v.destroy()
    out["D.cancel"] = r
  }

  // D.submit: a submit event, and a caller that closes in its own handler
  {
    const v = mount()
    let d = showDialog(v, {label: "L"})
    let w = watch(d.result)
    txs = []
    ;(v.dom.querySelector(".cm-dialog form") as HTMLFormElement).requestSubmit()
    await tick()
    out["D.submit"] = {result: {...w}, txs: [...txs]}
    d = showDialog(v, {label: "L"}); txs = []
    const closeIt = d.close
    const order: string[] = []
    const lis = EditorView.updateListener.of(u => { for (const tr of u.transactions) if (tr.effects.length) order.push(tr.selection ? "caller" : "auto") })
    v.dispatch({effects: StateEffect.appendConfig.of(lis)})
    order.length = 0
    d.result.then(() => v.dispatch({effects: closeIt, selection: {anchor: 1}}))
    ;(v.dom.querySelector(".cm-dialog form") as HTMLFormElement).requestSubmit()
    await tick()
    out["D.submit"].callerCloses = {order: [...order], dom: dialogs(v)}
    // the same without queueMicrotask (setTimeout fallback)
    const saved = window.queueMicrotask
    ;(window as any).queueMicrotask = undefined
    order.length = 0
    const d3 = showDialog(v, {label: "L"})
    order.length = 0
    d3.result.then(() => v.dispatch({effects: d3.close, selection: {anchor: 0}}))
    ;(v.dom.querySelector(".cm-dialog form") as HTMLFormElement).requestSubmit()
    await tick(); clock().advance(20)
    window.queueMicrotask = saved
    out["D.submit"].callerClosesFallback = {order: [...order], dom: dialogs(v)}
    v.destroy()
  }

  // D.variants: no input; no label; empty submit label; class; top; input types and names
  {
    const v = mount()
    const shot = (cfg: any) => { const d = showDialog(v, cfg); const el = v.dom.querySelector(".cm-dialog")!; const r = [el.parentElement!.className, el.outerHTML]; v.dispatch({effects: d.close}); return r }
    out["D.variants"] = {
      labelOnly: shot({label: "Hi"}),
      nothing: shot({}),
      inputNoLabel: shot({input: {}}),
      submitEmpty: shot({submitLabel: ""}),
      submitLabel: shot({submitLabel: "Go"}),
      cls: shot({class: "a b", top: true}),
      checkbox: shot({input: {type: "checkbox"}}),
      upperEmail: shot({input: {type: "EMAIL", name: "q"}}),
      bogus: shot({input: {type: "bogus"}}),
      search: shot({input: {type: "search"}}),
      emptyName: shot({input: {name: ""}}),
    }
    v.destroy()
  }

  // D.order: several dialogs, newest first; getDialog
  {
    const v = mount()
    out["D.order"] = {before: getDialog(v, "x")}
    const d1 = showDialog(v, {label: "one", class: "x one"})
    const d2 = showDialog(v, {label: "two", class: "x two"})
    const d3 = showDialog(v, {label: "three", class: "y", top: true})
    out["D.order"].dom = dialogs(v).map(([g, kids]) => [g, (kids as string[]).map(h => /class="([^"]*)"/.exec(h)![1])])
    out["D.order"].getX = getDialog(v, "x")?.dom.className
    out["D.order"].getOne = getDialog(v, "one")?.dom.className
    out["D.order"].getZ = getDialog(v, "z")
    out["D.order"].getSpace = getDialog(v, "x one")
    v.dispatch({effects: d2.close})
    out["D.order"].afterClose = getDialog(v, "x")?.dom.className
    v.destroy()
  }

  // D.content: content that returns null; content holding two forms; content that is itself a form
  {
    const v = mount()
    let d = showDialog(v, {label: "fallback", content: () => null as any})
    out["D.content"] = {nullContent: v.dom.querySelector(".cm-dialog")!.outerHTML}
    v.dispatch({effects: d.close})
    d = showDialog(v, {content: () => { const div = document.createElement("div"); div.innerHTML = "<form class='f1'><input></form><form class='f2'><button>b</button></form>"; return div }})
    const w = watch(d.result)
    key(v.dom.querySelector(".f2")!, 13)
    await tick()
    out["D.content"].twoForms = {result: {...w}, which: null}
    d.result.then(f => { out["D.content"].twoForms.which = (f as any)?.className })
    await tick()
    v.destroy()
  }

  // D.focus: true picks the first input, else the first button; a selector; absent; select() on inputs
  {
    const r: any = {}
    const v = mount()
    v.focus()
    const tryFocus = (cfg: any) => { const d = showDialog(v, cfg); const a = active(v); const sel = document.activeElement instanceof HTMLInputElement ? [document.activeElement.selectionStart, document.activeElement.selectionEnd] : null; v.dispatch({effects: d.close}); return [a, sel] }
    r.trueInput = tryFocus({focus: true, input: {value: "hello"}})
    r.trueNoInput = tryFocus({focus: true})
    r.selector = tryFocus({focus: ".cm-button", input: {}})
    r.absent = tryFocus({input: {}})
    r.selectorMiss = tryFocus({focus: ".nothing", input: {}})
    r.trueEmpty = tryFocus({focus: true, content: () => document.createElement("form")})
    // done() moves focus back to the editor when it was inside the dialog
    const d = showDialog(v, {focus: true, input: {}})
    const before = active(v)
    key(v.dom.querySelector(".cm-dialog form")!, 27)
    r.escapeRefocus = [before, active(v)]
    await tick()
    // and not when it was elsewhere
    const outside = document.createElement("input"); document.body.appendChild(outside)
    const d2 = showDialog(v, {input: {}})
    outside.focus()
    key(v.dom.querySelector(".cm-dialog form")!, 27)
    r.escapeOutside = active(v)
    outside.remove()
    await tick()
    try { showDialog(v, {focus: "[[bad", input: {}}); r.badSelector = "no throw" } catch (e) { r.badSelector = String(e) }
    v.destroy()
    out["D.focus"] = r
  }

  // D.badSelector: a focus selector querySelector rejects, thrown inside the panel plugin
  {
    const errs: string[] = []
    const v = mount([EditorView.exceptionSink.of(e => errs.push(String(e)))])
    const d0 = showDialog(v, {label: "first"})
    const w0 = watch(d0.result)
    let thrown = "no throw"
    let d: any
    try { d = showDialog(v, {focus: "[[bad", input: {}}) } catch (e) { thrown = String(e) }
    await tick()
    out["D.badSelector"] = {thrown, errs: [...errs], dom: dialogs(v), firstResult: {...w0}}
    const d2 = showDialog(v, {label: "after"})
    out["D.badSelector"].after = dialogs(v)
    v.destroy()
    // an input attribute name setAttribute rejects
    const errs2: string[] = []
    const v2 = mount([EditorView.exceptionSink.of(e => errs2.push(String(e)))])
    let thrown2 = "no throw"
    try { showDialog(v2, {input: {"bad name": "x"}}) } catch (e) { thrown2 = String(e) }
    out["D.badAttribute"] = {thrown: thrown2, errs: errs2, dom: dialogs(v2)}
    v2.destroy()
  }

  // D.phrase: the close button's label goes through EditorState.phrases
  {
    const v = mount([EditorState.phrases.of({close: "Fechar"})])
    showDialog(v, {label: "L"})
    out["D.phrase"] = v.dom.querySelector(".cm-dialog-close")!.getAttribute("aria-label")
    v.destroy()
  }

  // D.fallback: without queueMicrotask the close runs after setTimeout(10)
  {
    const v = mount()
    const saved = window.queueMicrotask
    ;(window as any).queueMicrotask = undefined
    const d = showDialog(v, {label: "L"})
    key(v.dom.querySelector(".cm-dialog form")!, 13)
    txs = []
    await tick()
    const r: any = {afterTick: [...txs]}
    clock().advance(9); r.at9 = [...txs]
    clock().advance(1); r.at10 = [...txs]
    window.queueMicrotask = saved
    v.destroy()
    out["D.fallback"] = r
  }

  // D.reconfigure: a reconfiguration drops the appended dialog field while a dialog is open
  {
    const errs: string[] = []
    const onErr = (e: ErrorEvent) => { errs.push(String(e.message)); e.preventDefault() }
    window.addEventListener("error", onErr)
    const v = mount()
    const d = showDialog(v, {label: "L"})
    const w = watch(d.result)
    txs = []
    v.dispatch({effects: StateEffect.reconfigure.of([])})
    await tick()
    out["D.reconfigure"] = {result: {...w}, dom: dialogs(v), txs: [...txs], errs: [...errs], getDialog: getDialog(v, "cm-dialog")}
    // showDialog again: the field is appended again
    const d2 = showDialog(v, {label: "L2"})
    out["D.reconfigure"].again = {dom: dialogs(v).length, txs: [...txs]}
    await tick()
    window.removeEventListener("error", onErr)
    v.destroy()
  }

  // D.destroy: the editor destroyed with an open dialog
  {
    const errs: string[] = []
    const onErr = (e: ErrorEvent) => { errs.push(String(e.message)); e.preventDefault() }
    window.addEventListener("error", onErr)
    const v = mount()
    const d = showDialog(v, {label: "L"})
    const w = watch(d.result)
    txs = []
    v.destroy()
    await tick()
    out["D.destroy"] = {result: {...w}, txs: [...txs], errs: [...errs], fieldStillHolds: v.state.facet(showPanel).length}
    window.removeEventListener("error", onErr)
  }

  return out
}
