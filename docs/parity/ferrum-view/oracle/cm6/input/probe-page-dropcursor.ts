// Page probe of the input chunk's S2 (a) run, part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "input (a), part 1"):
// dropCursor (mirrors/cm6/view/src/dropcursor.ts): the dropCursorPos field and the setDropCursorPos effect's mapping, the
// drag observers, the element and its measured position, with synthetic DragEvents dispatched on contentDOM. Linux page,
// the editor at the page's top left, 600 by 400, the Ferrum test font (docs/parity/ferrum-view/oracle/cm6/metrics.json).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/input/probe-page-dropcursor.ts
import {EditorView, dropCursor} from "@codemirror/view"
import {EditorState} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const mount = (extensions: any[] = [], doc = "") => { const v = new EditorView({doc, extensions, parent: parent()}); clock().advance(100); return v }

// The field and effect are not exported: reach them through the extension dropCursor() returns.
const [fieldExt] = dropCursor() as any[]

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  const field = fieldExt
  const pos = (v: EditorView) => v.state.field(field)
  const el = (v: EditorView) => { const c = v.scrollDOM.querySelector(".cm-dropCursor") as HTMLElement | null
    return c ? {left: c.style.left, top: c.style.top, height: c.style.height, parentIsScroller: c.parentNode == v.scrollDOM} : null }
  const drag = (v: EditorView, type: string, init: any = {}) => v.contentDOM.dispatchEvent(new DragEvent(type, {bubbles: true, cancelable: true, ...init}))
  const track = (v: EditorView) => {
    const t = {dispatches: 0, measures: 0}
    const d = v.dispatch.bind(v); (v as any).dispatch = (...a: any[]) => { t.dispatches++; return d(...a) }
    const m = v.requestMeasure.bind(v); (v as any).requestMeasure = (r: any) => { if (r && r.key === undefined && r.read && /readPos/.test(String(r.read.name))) t.measures++; return m(r) }
    return t
  }

  // DC.events: dragover sets the position at the pointer (precise posAtCoords), the same position dispatches nothing,
  // a point outside the text gives null; dragleave, dragend and drop clear it.
  {
    const v = mount([dropCursor()], "abcdef\nghij")
    const t = track(v)
    const r: any = {start: pos(v), el: el(v)}
    const l1 = v.coordsAtPos(2)!
    drag(v, "dragover", {clientX: l1.left + 1, clientY: (l1.top + l1.bottom) / 2})
    r.afterOver = {pos: pos(v), el: el(v), ...t}
    clock().advance(20)
    r.afterFrame = {el: el(v), coords: {left: l1.left, top: l1.top, bottom: l1.bottom}, scroller: (() => { const b = v.scrollDOM.getBoundingClientRect(); return {left: b.left, top: b.top} })()}
    drag(v, "dragover", {clientX: l1.left + 1, clientY: (l1.top + l1.bottom) / 2})
    r.sameAgain = {...t}
    drag(v, "dragover", {clientX: 590, clientY: 390})
    r.belowText = {pos: pos(v), el: el(v), ...t}
    drag(v, "dragover", {clientX: l1.left + 1, clientY: (l1.top + l1.bottom) / 2})
    // dragleave to an element inside the content, from a child: kept
    const line = v.contentDOM.querySelector(".cm-line")!
    line.dispatchEvent(new DragEvent("dragleave", {bubbles: true, relatedTarget: v.contentDOM.querySelectorAll(".cm-line")[1]}))
    r.leaveInside = {pos: pos(v), ...t}
    // dragleave with target contentDOM itself: cleared even when relatedTarget is inside
    drag(v, "dragleave", {relatedTarget: line})
    r.leaveContentTarget = {pos: pos(v), el: el(v), ...t}
    drag(v, "dragover", {clientX: l1.left + 1, clientY: (l1.top + l1.bottom) / 2})
    line.dispatchEvent(new DragEvent("dragleave", {bubbles: true, relatedTarget: document.body}))
    r.leaveOutside = {pos: pos(v), ...t}
    drag(v, "dragover", {clientX: l1.left + 1, clientY: (l1.top + l1.bottom) / 2})
    line.dispatchEvent(new DragEvent("dragleave", {bubbles: true}))
    r.leaveNoRelated = {pos: pos(v), ...t}
    drag(v, "dragover", {clientX: l1.left + 1, clientY: (l1.top + l1.bottom) / 2})
    drag(v, "dragend")
    r.dragend = {pos: pos(v), ...t}
    drag(v, "dragover", {clientX: l1.left + 1, clientY: (l1.top + l1.bottom) / 2})
    drag(v, "drop")
    r.drop = {pos: pos(v), docAfterDrop: v.state.doc.toString(), ...t}
    drag(v, "drop")
    r.dropAgain = {...t}
    out["DC.events"] = r
    v.destroy()
  }

  // DC.map: the field maps its position through changes (mapPos, assoc -1) and takes the last setDropCursorPos of a
  // transaction; the effect's own map moves it through the changes of another spec of the same dispatch.
  {
    const v = mount([dropCursor()], "abcdef")
    const l = v.coordsAtPos(3)!
    v.contentDOM.dispatchEvent(new DragEvent("dragover", {bubbles: true, clientX: l.left + 1, clientY: (l.top + l.bottom) / 2}))
    const r: any = {set: pos(v)}
    v.dispatch({changes: {from: 3, insert: "XY"}})
    r.insertAt = pos(v)
    v.dispatch({changes: {from: 0, insert: "Z"}})
    r.insertBefore = pos(v)
    v.dispatch({changes: {from: 2, to: 6}})
    r.deleteAround = pos(v)
    v.dispatch({changes: {from: 0, to: v.state.doc.length}})
    r.deleteAll = pos(v)
    out["DC.map"] = r
    v.destroy()
  }

  // DC.draw: the element is created once, positioned in the measure, removed when cleared and at destroy; a position
  // with no coordinates (outside the rendered viewport) is drawn at left -100000px.
  {
    let doc = ""
    for (let i = 0; i < 2000; i++) doc += "line " + i + "\n"
    const v = mount([dropCursor()], doc)
    const t = track(v)
    const l = v.coordsAtPos(7)!
    v.contentDOM.dispatchEvent(new DragEvent("dragover", {bubbles: true, clientX: l.left + 1, clientY: (l.top + l.bottom) / 2}))
    clock().advance(20)
    const r: any = {near: {pos: pos(v), el: el(v), ...t}}
    // move the position far below the viewport through a dispatch that is not a drag event
    v.dispatch({changes: {from: 0, insert: "x".repeat(1)}})
    clock().advance(20)
    r.afterDocChange = {pos: pos(v), el: el(v), ...t}
    out["DC.draw"] = r
    const count = () => v.scrollDOM.querySelectorAll(".cm-dropCursor").length
    r.countWhileSet = count()
    v.contentDOM.dispatchEvent(new DragEvent("dragend", {bubbles: true}))
    r.countAfterClear = count()
    v.contentDOM.dispatchEvent(new DragEvent("dragover", {bubbles: true, clientX: l.left + 1, clientY: (l.top + l.bottom) / 2}))
    r.countAfterSetAgain = count()
    const node = v.scrollDOM.querySelector(".cm-dropCursor")
    v.destroy()
    r.connectedAfterDestroy = node ? node.isConnected : null
  }

  // DC.far: a position outside the viewport: coordsAtPos gives null and the element goes to left -100000px.
  {
    let doc = ""
    for (let i = 0; i < 2000; i++) doc += "line " + i + "\n"
    const v = mount([dropCursor()], doc)
    const l = v.coordsAtPos(7)!
    v.contentDOM.dispatchEvent(new DragEvent("dragover", {bubbles: true, clientX: l.left + 1, clientY: (l.top + l.bottom) / 2}))
    clock().advance(20)
    const before = el(v)
    // insert many lines before the position: it maps beyond the viewport
    v.dispatch({changes: {from: 0, insert: "y\n".repeat(3000)}})
    clock().advance(20)
    out["DC.far"] = {before, pos: pos(v), viewport: [v.viewport.from, v.viewport.to], coords: v.coordsAtPos(pos(v)), el: el(v)}
    v.destroy()
  }

  // DC.scale: a scaled editor (CSS transform scale(2) on the parent): left/top/height divided by the scale.
  {
    parent().style.transform = "scale(2)"
    parent().style.transformOrigin = "0 0"
    const v = mount([dropCursor()], "abcdef\nghij")
    clock().advance(50)
    const l = v.coordsAtPos(9)!
    v.contentDOM.dispatchEvent(new DragEvent("dragover", {bubbles: true, clientX: l.left + 1, clientY: (l.top + l.bottom) / 2}))
    clock().advance(20)
    out["DC.scale"] = {pos: pos(v), scaleX: v.scaleX, scaleY: v.scaleY, coords: {left: l.left, top: l.top, bottom: l.bottom},
      scroller: (() => { const b = v.scrollDOM.getBoundingClientRect(); return {left: b.left, top: b.top} })(), el: el(v)}
    v.destroy()
    parent().style.transform = ""
  }

  // DC.astral: the position at the pointer over astral and CJK text (positions in UTF-16 units).
  {
    const v = mount([dropCursor()], "a\u{1D400}中b")
    const r: any = {}
    for (const p of [1, 3, 4]) {
      const c = v.coordsAtPos(p)!
      v.contentDOM.dispatchEvent(new DragEvent("dragover", {bubbles: true, clientX: c.left + 1, clientY: (c.top + c.bottom) / 2}))
      clock().advance(20)
      r["at" + p] = {pos: pos(v), el: el(v)}
    }
    out["DC.astral"] = r
    v.destroy()
  }

  // DC.effectMap: setDropCursorPos (taken from the transaction a dragover dispatches) mapped by the changes of the
  // spec before it in one dispatch; a null value stays null; a later effect wins over the field's mapped value.
  {
    let type: any = null
    const v = mount([dropCursor(), EditorView.updateListener.of(u => { for (const tr of u.transactions) for (const e of tr.effects) type = type || e.type })], "abcdef")
    const l = v.coordsAtPos(1)!
    v.contentDOM.dispatchEvent(new DragEvent("dragover", {bubbles: true, clientX: l.left + 1, clientY: (l.top + l.bottom) / 2}))
    const r: any = {fromDrag: pos(v)}
    v.dispatch({changes: {from: 0, insert: "XY"}}, {effects: type.of(2)})
    r.mappedBySpecBefore = pos(v)
    v.dispatch({changes: {from: 2, insert: "QQ"}}, {effects: type.of(2)})
    r.mappedInsertAt = pos(v)
    v.dispatch({changes: {from: 0, insert: "Z"}}, {effects: type.of(null)})
    r.nullStays = pos(v)
    v.dispatch({effects: [type.of(1), type.of(5)]})
    r.lastWins = pos(v)
    v.dispatch({changes: {from: 0, insert: "W"}, effects: type.of(1)})
    r.sameSpecNotMapped = pos(v)
    out["DC.effectMap"] = r
    v.destroy()
  }

  return out
}
