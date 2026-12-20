// Page probe of the input chunk's S2 (a) run, part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "input (a), part 1"):
// focus changes (mirrors/cm6/view/src/input.ts: observers.focus, observers.blur, updateForFocusChange,
// focusChangeTransaction, isFocusChange) and composition start, update and end on the DOM path
// (observers.compositionstart, observers.compositionend), with the runner's clock. Linux page (focus emulated), the editor
// at the page's top left, 600 by 400.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/input/probe-page-focus.ts
import {EditorView, Decoration} from "@codemirror/view"
import {EditorState, StateEffect, EditorSelection, Transaction} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const mount = (extensions: any[] = [], doc = "", selection?: any) => {
  const v = new EditorView({state: EditorState.create({doc, extensions, selection}), parent: parent()}); clock().advance(100); return v
}
const T0 = Date.parse("2026-01-01T00:00:00Z")
const tick = () => new Promise(r => Promise.resolve().then(r))
const eff = StateEffect.define<string>()

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  let log: any[] = []
  let base = 0
  const listener = EditorView.updateListener.of(u => {
    log.push({at: Date.now() - base, trs: u.transactions.map(tr => ({effects: tr.effects.filter(e => e.is(eff)).map(e => e.value),
      anns: (tr as any).annotations.filter((a: any) => a.type != Transaction.time).map((a: any) => a.value), userEvent: tr.annotation(Transaction.userEvent) ?? null,
      changes: tr.changes.empty ? null : tr.changes.toJSON()})),
      focusChanged: u.focusChanged, hasFocus: u.view.hasFocus})
  })
  const effects = [EditorView.focusChangeEffect.of((s, f) => eff.of("A:" + f)), EditorView.focusChangeEffect.of(() => null),
    EditorView.focusChangeEffect.of((s, f) => eff.of("B:" + f + ":" + s.doc.length))]
  const steps = async (v: EditorView, act: () => void) => {
    log = []
    base = Date.now()
    const s: any = {}
    act()
    s.sync = [...log]
    await tick(); await tick()
    s.microtask = [...log]
    clock().advance(9)
    s.at9 = [...log]
    clock().advance(1)
    s.at10 = [...log]
    clock().advance(50)
    s.at60 = [...log]
    s.notifiedFocused = v.inputState.notifiedFocused
    s.lastFocusTime = v.inputState.lastFocusTime ? v.inputState.lastFocusTime - base : 0
    return s
  }

  // F.synthetic: a focus or blur event with no change of focus: lastFocusTime set, no update at 10 ms.
  {
    const v = mount([listener, ...effects], "ab")
    out["F.synthetic"] = {focus: await steps(v, () => v.contentDOM.dispatchEvent(new Event("focus"))),
      blur: await steps(v, () => v.contentDOM.dispatchEvent(new Event("blur")))}
    v.destroy()
  }

  // F.effects: real focus then blur with three focusChangeEffect entries (one returns null).
  {
    const v = mount([listener, ...effects], "ab")
    out["F.effects"] = {focus: await steps(v, () => v.focus()), blur: await steps(v, () => v.contentDOM.blur())}
    v.destroy()
  }

  // F.none: no focusChangeEffect, and one that returns null: an empty update with focusChanged.
  {
    const v = mount([listener], "ab")
    out["F.none"] = {focus: await steps(v, () => v.focus()), blur: await steps(v, () => v.contentDOM.blur())}
    v.destroy()
    const v2 = mount([listener, EditorView.focusChangeEffect.of(() => null)], "ab")
    out["F.allNull"] = {focus: await steps(v2, () => v2.focus())}
    v2.contentDOM.blur()
    v2.destroy()
  }

  // F.updateFirst: a transaction dispatched before the 10 ms timer: the update notices the focus change.
  {
    const v = mount([listener, ...effects], "ab")
    out["F.updateFirst"] = await steps(v, () => { v.focus(); v.dispatch({selection: {anchor: 1}}) })
    v.contentDOM.blur()
    v.destroy()
  }

  // F.ann: the focus transaction carries isFocusChange (read through the transaction's annotations array).
  {
    let anns: any = null
    const v = mount([...effects, EditorView.updateListener.of(u => { for (const tr of u.transactions) if (tr.effects.length) anns = (tr as any).annotations.map((a: any) => [typeof a.value, a.value]) })], "ab")
    v.focus()
    clock().advance(20)
    await tick()
    out["F.ann"] = anns
    v.contentDOM.blur()
    v.destroy()
  }

  // C.*: composition events on the DOM path (no EditContext on a desktop page).
  const comp = (v: EditorView, type: string) => v.contentDOM.dispatchEvent(new CompositionEvent(type, {bubbles: true, data: ""}))
  const cstate = (v: EditorView) => ({composing: v.inputState.composing, firstChange: v.inputState.compositionFirstChange,
    endedAt: v.inputState.compositionEndedAt ? v.inputState.compositionEndedAt - T0 : 0, pendingKey: v.inputState.compositionPendingKey,
    pendingChange: v.inputState.compositionPendingChange, doc: v.state.doc.toString(),
    sel: v.state.selection.ranges.map(r => [r.anchor, r.head]), viewComposing: v.composing, viewStarted: v.compositionStarted,
    editContext: !!v.observer.editContext})
  {
    const res: any = {}
    const sel = (ranges: [number, number][], main = 0) => EditorSelection.create(ranges.map(([a, h]) => EditorSelection.range(a, h)), main)
    const cases: [string, string, any, any[]][] = [
      ["empty", "ab\ncd", sel([[1, 1]]), []],
      ["oneLine", "ab\ncd", sel([[0, 2]]), []],
      ["twoLines", "ab\ncd", sel([[1, 4]]), []],
      ["toNextLineStart", "ab\ncd", sel([[0, 3]]), []],
      ["backward", "ab\ncd", sel([[4, 1]]), []],
      ["multi", "ab\ncd\nef\ngh", sel([[1, 4], [7, 7], [7, 8], [9, 11]], 0), []],
      ["mainOneLineOtherMulti", "ab\ncd\nef", sel([[0, 1], [3, 7]], 0), []],
      ["readOnly", "ab\ncd", sel([[1, 4]]), [EditorState.readOnly.of(true)]],
      ["notEditable", "ab\ncd", sel([[1, 4]]), [EditorView.editable.of(false)]],
      ["foldedBreak", "ab\ncd", sel([[0, 5]]), [EditorView.decorations.of(Decoration.set([Decoration.replace({}).range(1, 4)]))]],
      ["astral", "\u{1D400}\n\u{1D401}x", sel([[0, 5]]), []],
      ["astralOneLine", "\u{1D400}\n\u{1D401}x", sel([[3, 6]]), []],
    ]
    for (const [name, doc, selection, ext] of cases) {
      const trs: any[] = []
      const v = mount([...ext, allMultiple, EditorView.updateListener.of(u => { for (const tr of u.transactions) trs.push({userEvent: tr.annotation(Transaction.userEvent) ?? null, changes: tr.changes.toJSON()}) })], doc, selection)
      const before = cstate(v)
      comp(v, "compositionstart")
      const afterStart = cstate(v)
      comp(v, "compositionupdate")
      res[name] = {before, afterStart, afterUpdate: cstate(v), trs}
      comp(v, "compositionend")
      v.destroy()
    }
    out["C.start"] = res
  }

  // C.update: compositionupdate first (no compositionstart), and compositionFirstChange false kept by an update.
  {
    const v = mount([allMultiple], "ab\ncd", EditorSelection.create([EditorSelection.range(1, 4)]))
    comp(v, "compositionupdate")
    const first = cstate(v)
    v.inputState.compositionFirstChange = false
    comp(v, "compositionupdate")
    const second = cstate(v)
    comp(v, "compositionstart")
    out["C.update"] = {first, second, afterStart: cstate(v)}
    comp(v, "compositionend")
    v.destroy()
  }

  // C.end: compositionend resets the state, records the end time, sets pendingKey; with no pending DOM records it
  // schedules a 50 ms check that clears a composition view still shown.
  {
    const ups: any[] = []
    const v = mount([EditorView.updateListener.of(u => ups.push({at: Date.now() - T0, trs: u.transactions.length}))], "ab")
    comp(v, "compositionstart")
    v.inputState.composing = 2
    clock().advance(30)
    comp(v, "compositionend")
    const end = cstate(v)
    // a second compositionend without a start
    clock().advance(60)
    comp(v, "compositionend")
    out["C.end"] = {end, again: cstate(v), updates: ups}
    v.destroy()
  }

  return out
}

const allMultiple = EditorState.allowMultipleSelections.of(true)
