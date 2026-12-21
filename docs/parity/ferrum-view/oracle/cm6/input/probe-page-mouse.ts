// Page probe of the input chunk's S2 (a) run, part 2 (docs/parity/ferrum-view/cards/spec-auditor.md "input (a), part 2"):
// the mouse selection gesture of mirrors/cm6/view/src/input.ts (handlers.mousedown, MouseSelection, basicMouseSelection,
// rangeForClick, getClickType, removeRangeAround, addsSelectionRange, isInPrimarySelection, the auto-scroll) and
// eventBelongsToEditor, with synthetic MouseEvents: the mousedown dispatched on the element under the point (it bubbles
// to contentDOM, where cm6 listens), mousemove and mouseup dispatched on the document (where MouseSelection listens).
// `detail` is the click count the browser would give. Each transaction is recorded by an update listener. The editor
// at the page's top left, 600 by 400, the Ferrum test font (8 px per ASCII character,
// docs/parity/ferrum-view/oracle/cm6/metrics.json). Run on the linux page and on the mac page:
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/input/probe-page-mouse.ts [linux|mac]
import {EditorView, Decoration, WidgetType, lineNumbers, ViewPlugin} from "@codemirror/view"
import {EditorState, EditorSelection, Transaction, StateField, RangeSet} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const T0 = Date.parse("2026-01-01T00:00:00Z")

type Rec = {log: any[]}
const recorder = (rec: Rec) => EditorView.updateListener.of(u => {
  for (const tr of u.transactions) rec.log.push({
    sel: tr.selection ? selOf(tr.selection) : null,
    userEvent: tr.annotation(Transaction.userEvent) ?? null,
    scrollIntoView: tr.scrollIntoView,
    doc: tr.docChanged ? u.state.doc.toString() : undefined,
  })
})
function selOf(s: EditorSelection) {
  return {main: s.mainIndex, ranges: s.ranges.map(r => {
    const o: any = {anchor: r.anchor, head: r.head}
    if (r.assoc) o.assoc = r.assoc
    if (r.goalColumn != null) o.goalColumn = r.goalColumn
    if (r.undirectional) o.undirectional = true
    return o
  })}
}
const mount = (doc: string, extensions: any[] = [], selection?: any) => {
  const rec: Rec = {log: []}
  const v = new EditorView({state: EditorState.create({doc, selection, extensions: [extensions, recorder(rec)]}), parent: parent()})
  clock().advance(100)
  return {v, rec}
}
// A point inside the character after `pos` (side 1: its left quarter; side -1: its right quarter), mid-line.
const at = (v: EditorView, pos: number, side: 1 | -1 = 1) => {
  const c = v.coordsAtPos(pos, 1)!
  return {x: c.left + (side > 0 ? 2 : 6), y: (c.top + c.bottom) / 2}
}
const mouse = (type: string, p: {x: number, y: number}, props: any = {}) =>
  new MouseEvent(type, {bubbles: true, cancelable: true, clientX: p.x, clientY: p.y, button: 0,
    buttons: type == "mouseup" ? 0 : 1, detail: 1, ...props})
const down = (v: EditorView, p: {x: number, y: number}, props: any = {}) => {
  const e = mouse("mousedown", p, props)
  const target = document.elementFromPoint(p.x, p.y) ?? v.contentDOM
  target.dispatchEvent(e)
  return {prevented: e.defaultPrevented, gesture: !!v.inputState.mouseSelection,
    dragging: v.inputState.mouseSelection ? (v.inputState.mouseSelection as any).dragging : "none"}
}
const move = (v: EditorView, p: {x: number, y: number}, props: any = {}) => {
  const e = mouse("mousemove", p, props); document.dispatchEvent(e)
  return {gesture: !!v.inputState.mouseSelection}
}
const up = (v: EditorView, p: {x: number, y: number}, props: any = {}) => {
  const e = mouse("mouseup", p, props); document.dispatchEvent(e)
  return {prevented: e.defaultPrevented, gesture: !!v.inputState.mouseSelection}
}
const posAt = (v: EditorView, p: {x: number, y: number}) => v.posAndSideAtCoords(p, false)
const take = (rec: Rec) => { const l = rec.log.slice(); rec.log.length = 0; return l }

class W extends WidgetType {
  constructor(readonly name: string, readonly ignore: (e: Event) => boolean, readonly hidden = false, readonly drag = false) { super() }
  eq(o: W) { return o.name == this.name }
  toDOM() { const s = document.createElement("span"); s.textContent = "[" + this.name + "]"; s.className = "w-" + this.name; if (this.drag) s.draggable = true; return s }
  ignoreEvent(e: Event) { return this.ignore(e) }
  get isHidden() { return this.hidden }
}

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {platform: navigator.platform}
  const doc = "hello world\nsecond line\nthird"
  const guard = async (name: string, f: () => any) => { try { out[name] = await f() } catch (e) { out[name] = {error: String(e)} } }

  // C.click: a single click (detail 1, button 0) on an unfocused view selects a cursor at once, prevents the default,
  // and focuses the content; mouseup prevents its default and ends the gesture.
  await guard("C.click", () => {
    const {v, rec} = mount(doc)
    const r: any = {focusedBefore: v.hasFocus, point: posAt(v, at(v, 2, 1))}
    r.down = down(v, at(v, 2, 1))
    r.downTrs = take(rec)
    r.focusedAfter = v.hasFocus
    r.origin = v.inputState.lastSelectionOrigin
    r.up = up(v, at(v, 2, 1))
    r.upTrs = take(rec)
    // the right quarter of the character before 4 gives pos 4, assoc -1
    r.point2 = posAt(v, at(v, 3, -1))
    r.down2 = down(v, at(v, 3, -1)); r.down2Trs = take(rec); up(v, at(v, 3, -1))
    // the same point again on a focused view: the same selection (assoc included) dispatches nothing
    r.down3 = down(v, at(v, 3, -1)); r.down3Trs = take(rec); up(v, at(v, 3, -1))
    // the same position from the other side (pos 4, assoc 1): differs in assoc only, dispatched
    r.down4 = down(v, at(v, 4, 1)); r.down4Trs = take(rec); up(v, at(v, 4, 1))
    v.destroy()
    return r
  })

  // C.mustSelect: on an unfocused view, a click that gives the current selection (assoc included) still dispatches it.
  await guard("C.mustSelect", () => {
    const {v, rec} = mount(doc, [], EditorSelection.single(2))
    const r: any = {}
    // set cursor(2, assoc 1) as the state's selection first, without focus
    v.dispatch({selection: EditorSelection.create([EditorSelection.cursor(2, 1)])}); take(rec)
    r.focusedBefore = v.hasFocus
    r.down = down(v, at(v, 2, 1)); r.trs = take(rec); up(v, at(v, 2, 1))
    v.destroy()
    return r
  })

  // C.buttons: button 1 and 2 start no gesture with no style; the origin becomes select.pointer; nothing prevented.
  await guard("C.buttons", () => {
    const r: any = {}
    for (const button of [1, 2]) {
      const {v, rec} = mount(doc)
      v.inputState.lastSelectionOrigin = null
      const d = down(v, at(v, 6, 1), {button})
      r["button" + button] = {...d, trs: take(rec), origin: v.inputState.lastSelectionOrigin,
        originTime: v.inputState.lastSelectionTime ? v.inputState.lastSelectionTime - Date.now() : null}
      v.destroy()
    }
    return r
  })

  // C.touch: a mousedown within 2000 ms after a touch (lastTouchTime > now - 2000) is not handled.
  await guard("C.touch", () => {
    const r: any = {}
    for (const ago of [0, 1999, 2000, 2001]) {
      const {v, rec} = mount(doc)
      v.inputState.lastSelectionOrigin = null
      v.inputState.lastTouchTime = Date.now() - ago
      const d = down(v, at(v, 6, 1))
      r["ago" + ago] = {...d, trs: take(rec), origin: v.inputState.lastSelectionOrigin}
      if (v.inputState.mouseSelection) up(v, at(v, 6, 1))
      v.destroy()
    }
    return r
  })

  // C.detail: what each click count selects (rangeForClick through basicMouseSelection).
  await guard("C.detail", () => {
    const d2 = "foo bar_baz, qux\n\nlast line"
    const r: any = {}
    const click = (pos: number, side: 1 | -1, detail: number) => {
      const {v, rec} = mount(d2)
      down(v, at(v, pos, side), {detail}); up(v, at(v, pos, side), {detail})
      const t = take(rec)
      v.destroy()
      return t.length ? t[t.length - 1].sel : "no transaction"
    }
    for (const detail of [0, 1, 2, 3, 4, 5]) r["inWord_detail" + detail] = click(5, 1, detail)
    r.double_space = click(3, 1, 2)
    r.double_comma = click(11, 1, 2)
    r.double_underscore = click(7, 1, 2)
    r.double_lineEnd = click(15, -1, 2)
    r.double_lineStart = click(0, 1, 2)
    r.double_emptyLine = click(17, 1, 2)
    r.triple_firstLine = click(5, 1, 3)
    r.triple_emptyLine = click(17, 1, 3)
    r.triple_lastLine = click(20, 1, 3)
    return r
  })

  // C.detailText: double and triple click on non-ASCII text: astral, CJK, a combining mark, CRLF-free line.
  await guard("C.detailText", () => {
    const d3 = "a\u{1D400}b ćd 中文 x\nnext"
    const r: any = {}
    const click = (pos: number, detail: number) => {
      const {v, rec} = mount(d3)
      down(v, at(v, pos, 1), {detail}); up(v, at(v, pos, 1), {detail})
      const t = take(rec); v.destroy()
      return t.length ? t[t.length - 1].sel : "no transaction"
    }
    r.double_astralWord = click(1, 2)
    r.double_combining = click(5, 2)
    r.double_cjk = click(9, 2)
    r.triple = click(9, 3)
    return r
  })

  // C.tripleTile: triple click where a replace decoration joins two lines into one line tile: the tile's range, plus
  // the line break after it.
  await guard("C.tripleTile", () => {
    const deco = EditorView.decorations.of(RangeSet.of([Decoration.replace({}).range(2, 5)]))
    const {v, rec} = mount("aaa\nbbb\nccc", [deco])
    const c = v.coordsAtPos(6, 1)!
    down(v, {x: c.left + 2, y: (c.top + c.bottom) / 2}, {detail: 3}); up(v, {x: c.left + 2, y: (c.top + c.bottom) / 2}, {detail: 3})
    const r = {trs: take(rec)}
    v.destroy()
    return r
  })

  // C.drag: a press then moves (button held) select from the start to the pointer; the goal column of the result.
  await guard("C.drag", () => {
    const r: any = {}
    {
      const {v, rec} = mount(doc)
      down(v, at(v, 2, 1)); take(rec)
      r.forward_move = move(v, at(v, 8, 1)); r.forward = take(rec)
      move(v, at(v, 8, 1)); r.forward_sameAgain = take(rec)
      move(v, at(v, 14, 1)); r.forward_nextLine = take(rec)
      r.forward_up = up(v, at(v, 14, 1)); r.forward_upTrs = take(rec)
      v.destroy()
    }
    {
      const {v, rec} = mount(doc)
      down(v, at(v, 8, 1)); take(rec)
      move(v, at(v, 2, 1)); r.backward = take(rec)
      up(v, at(v, 2, 1))
      v.destroy()
    }
    {
      // double click then drag: the union of the start word and the word at the pointer, directed to the pointer
      const {v, rec} = mount(doc)
      down(v, at(v, 2, 1), {detail: 2}); r.word_down = take(rec)
      move(v, at(v, 14, 1), {detail: 2}); r.word_forward = take(rec)
      move(v, at(v, 3, 1), {detail: 2}); r.word_sameWord = take(rec)
      move(v, at(v, 2, 1), {detail: 2}); r.word_backToStart = take(rec)
      up(v, at(v, 2, 1))
      v.destroy()
    }
    {
      // triple click then drag down a line
      const {v, rec} = mount(doc)
      down(v, at(v, 2, 1), {detail: 3}); r.line_down = take(rec)
      move(v, at(v, 14, 1), {detail: 3}); r.line_next = take(rec)
      up(v, at(v, 14, 1))
      v.destroy()
    }
    {
      // the goal column a drag leaves, and what vertical motion makes of it
      const {v, rec} = mount("abcdefghij\nabcdefghij\nabcdefghij")
      down(v, at(v, 2, 1)); move(v, at(v, 8, 1)); up(v, at(v, 8, 1)); take(rec)
      const m = v.state.selection.main
      r.goal_afterDrag = {goalColumn: m.goalColumn ?? null, head: m.head}
      const next = v.moveVertically(m, true)
      r.goal_moveDown = {head: next.head, goalColumn: next.goalColumn ?? null}
      v.destroy()
    }
    return r
  })

  // C.extend: shift-click extends the main range of the start selection.
  await guard("C.extend", () => {
    const r: any = {}
    const run = (sel: any, pos: number, props: any) => {
      const {v, rec} = mount(doc, [EditorState.allowMultipleSelections.of(true)], sel)
      const d = down(v, at(v, pos, 1), props); const t = take(rec); up(v, at(v, pos, 1), props)
      v.destroy(); return {prevented: d.prevented, trs: t}
    }
    r.cursorForward = run(EditorSelection.single(3), 9, {shiftKey: true})
    r.cursorBackward = run(EditorSelection.single(9), 3, {shiftKey: true})
    r.rangeHeadSide = run(EditorSelection.single(3, 6), 9, {shiftKey: true})
    r.invertedRange = run(EditorSelection.single(6, 3), 9, {shiftKey: true})
    r.word = run(EditorSelection.single(1), 8, {shiftKey: true, detail: 2})
    r.wordAroundAnchor = run(EditorSelection.single(8), 7, {shiftKey: true, detail: 2})
    r.multiRangeMain = run(EditorSelection.create([EditorSelection.cursor(1), EditorSelection.cursor(14)], 0), 9, {shiftKey: true})
    r.shiftCtrl = run(EditorSelection.single(3), 9, {shiftKey: true, ctrlKey: true, metaKey: true})
    {
      // a drag after a shift press extends to the pointer
      const {v, rec} = mount(doc, [], EditorSelection.single(3))
      down(v, at(v, 6, 1), {shiftKey: true}); take(rec)
      move(v, at(v, 14, 1), {shiftKey: true}); r.dragShift = take(rec)
      up(v, at(v, 14, 1))
      v.destroy()
    }
    return r
  })

  // C.multiple: the add-range modifier (Ctrl on linux and windows, Meta on mac) adds a range; a single click inside
  // a range of a selection of several removes it; without allowMultipleSelections the modifier does nothing.
  await guard("C.multiple", () => {
    const r: any = {}
    const mod = navigator.platform.startsWith("Mac") ? {metaKey: true} : {ctrlKey: true}
    const other = navigator.platform.startsWith("Mac") ? {ctrlKey: true} : {metaKey: true}
    const run = (sel: any, pos: number, props: any, multi = true, ext: any[] = []) => {
      const {v, rec} = mount(doc, [multi ? EditorState.allowMultipleSelections.of(true) : [], ext], sel)
      const d = down(v, at(v, pos, 1), props); const t = take(rec); up(v, at(v, pos, 1), props)
      v.destroy(); return {prevented: d.prevented, trs: t}
    }
    const three = EditorSelection.create([EditorSelection.range(0, 2), EditorSelection.cursor(5), EditorSelection.range(12, 15)], 1)
    r.add = run(EditorSelection.single(3), 9, mod)
    r.otherModifier = run(EditorSelection.single(3), 9, other)
    r.addNoMultiple = run(EditorSelection.single(3), 9, mod, false)
    r.removeBeforeMain = run(three, 1, mod)
    r.removeMain = run(three, 5, mod)
    r.removeAfterMain = run(three, 13, mod)
    r.removeAtRangeEdge = run(three, 2, mod)
    r.insideOnlyRange = run(EditorSelection.single(1, 4), 2, mod)
    r.doubleInsideRange = run(three, 13, {...mod, detail: 2})
    r.customFacet = run(EditorSelection.single(3), 9, {altKey: true}, true, [EditorView.clickAddsSelectionRange.of(e => e.altKey)])
    r.customFacetFirstWins = run(EditorSelection.single(3), 9, mod, true,
      [EditorView.clickAddsSelectionRange.of(e => e.altKey), EditorView.clickAddsSelectionRange.of(() => true)])
    {
      // a drag with the modifier: the added range follows the pointer; the start selection stays
      const {v, rec} = mount(doc, [EditorState.allowMultipleSelections.of(true)], EditorSelection.single(1))
      down(v, at(v, 6, 1), mod); take(rec)
      move(v, at(v, 9, 1), mod); r.dragAdd = take(rec)
      up(v, at(v, 9, 1), mod)
      v.destroy()
    }
    return r
  })

  // C.inSelection: a single click inside a non-empty main selection, on a focused view (its DOM selection drawn):
  // nothing at press, no default prevented; the cursor is set at mouseup; a move under 10 px is ignored.
  await guard("C.inSelection", () => {
    const r: any = {}
    {
      const {v, rec} = mount(doc, [], EditorSelection.single(2, 9))
      v.focus(); clock().advance(20); take(rec)
      const p = at(v, 5, 1)
      r.domRanges = getSelection()!.rangeCount
      r.down = down(v, p); r.downTrs = take(rec)
      r.smallMove = move(v, {x: p.x + 9, y: p.y}); r.smallMoveTrs = take(rec)
      r.up = up(v, {x: p.x + 9, y: p.y}); r.upTrs = take(rec)
      v.destroy()
    }
    {
      const {v, rec} = mount(doc, [], EditorSelection.single(2, 9))
      v.focus(); clock().advance(20); take(rec)
      const p = at(v, 5, 1)
      down(v, p); take(rec)
      r.bigMove = move(v, {x: p.x + 10, y: p.y}); r.bigMoveTrs = take(rec)
      r.bigMoveDragging = v.inputState.mouseSelection ? (v.inputState.mouseSelection as any).dragging : "none"
      r.bigUp = up(v, {x: p.x + 10, y: p.y}); r.bigUpTrs = take(rec)
      v.destroy()
    }
    {
      // a double click inside the selection is not a possible drag
      const {v, rec} = mount(doc, [], EditorSelection.single(2, 9))
      v.focus(); clock().advance(20); take(rec)
      r.double = down(v, at(v, 5, 1), {detail: 2}); r.doubleTrs = take(rec); up(v, at(v, 5, 1), {detail: 2})
      v.destroy()
    }
    {
      // a point at the selection's edge position but outside its painted rectangles (below the line's text, on line 2)
      const {v, rec} = mount(doc, [], EditorSelection.single(2, 9))
      v.focus(); clock().advance(20); take(rec)
      const c = v.coordsAtPos(9, -1)!
      r.edgeOutside = down(v, {x: c.right + 30, y: (c.top + c.bottom) / 2}); r.edgeOutsideTrs = take(rec); up(v, {x: c.right + 30, y: (c.top + c.bottom) / 2})
      v.destroy()
    }
    {
      // no DOM selection range at all: counted as inside
      const {v, rec} = mount(doc, [], EditorSelection.single(2, 9))
      getSelection()!.removeAllRanges()
      r.noDomRangeCount = getSelection()!.rangeCount
      r.noDomRange = down(v, at(v, 20, 1)); r.noDomRangeTrs = take(rec); up(v, at(v, 20, 1))
      v.destroy()
    }
    {
      // an empty main selection is never a possible drag
      const {v, rec} = mount(doc, [], EditorSelection.single(5))
      v.focus(); clock().advance(20); take(rec)
      r.emptyMain = down(v, at(v, 5, 1))
      up(v, at(v, 5, 1)); take(rec)
      v.destroy()
    }
    return r
  })

  // C.dragstart: a dragstart during a possible drag marks the gesture dragging: moves are ignored and mouseup neither
  // selects nor prevents its default.
  await guard("C.dragstartGesture", () => {
    const r: any = {}
    const {v, rec} = mount(doc, [], EditorSelection.single(2, 9))
    v.focus(); clock().advance(20); take(rec)
    const p = at(v, 5, 1)
    down(v, p)
    const ds = new DragEvent("dragstart", {bubbles: true, cancelable: true, dataTransfer: new DataTransfer()})
    v.contentDOM.dispatchEvent(ds)
    r.dragging = v.inputState.mouseSelection ? (v.inputState.mouseSelection as any).dragging : "none"
    r.dragged = v.inputState.draggedContent ? [v.inputState.draggedContent.from, v.inputState.draggedContent.to] : null
    move(v, {x: p.x + 40, y: p.y}); r.moveTrs = take(rec)
    r.up = up(v, {x: p.x + 40, y: p.y}); r.upTrs = take(rec)
    r.draggedAfterUp = v.inputState.draggedContent
    v.destroy()
    return r
  })

  // C.release: a move with no button held ends the gesture without selecting.
  await guard("C.release", () => {
    const {v, rec} = mount(doc)
    down(v, at(v, 2, 1)); take(rec)
    const r: any = {}
    r.move = move(v, at(v, 8, 1), {buttons: 0}); r.trs = take(rec)
    r.laterMove = move(v, at(v, 9, 1)); r.laterTrs = take(rec)
    v.destroy()
    return r
  })

  // C.update: a transaction with user event input.type during the gesture ends it; another document change maps the
  // start position and start selection.
  await guard("C.update", () => {
    const r: any = {}
    {
      const {v, rec} = mount(doc)
      down(v, at(v, 2, 1)); take(rec)
      v.dispatch({changes: {from: 0, insert: "X"}, userEvent: "input.type"})
      r.inputType = {gesture: !!v.inputState.mouseSelection}
      take(rec)
      v.destroy()
    }
    {
      const {v, rec} = mount(doc)
      down(v, at(v, 2, 1)); take(rec)
      v.dispatch({changes: {from: 0, insert: "XYZ"}, userEvent: "input.paste"}); take(rec)
      r.otherChange = {gesture: !!v.inputState.mouseSelection}
      move(v, at(v, 14, 1)); r.otherChangeMove = take(rec)
      up(v, at(v, 14, 1))
      v.destroy()
    }
    {
      const {v, rec} = mount(doc, [EditorState.allowMultipleSelections.of(true)], EditorSelection.single(10))
      down(v, at(v, 2, 1), {ctrlKey: true, metaKey: true}); take(rec)
      v.dispatch({changes: {from: 0, insert: "XYZ"}}); take(rec)
      move(v, at(v, 8, 1), {ctrlKey: true, metaKey: true}); r.startSelMapped = take(rec)
      up(v, at(v, 8, 1))
      v.destroy()
    }
    return r
  })

  // C.style: mouseSelectionStyle functions in facet order, the first non-null result used, for any button; a style's
  // update returning true re-queries get 20 ms later with the last event; atomic ranges are skipped.
  await guard("C.style", () => {
    const r: any = {}
    const calls: string[] = []
    let updates = 0, gets = 0, again = false
    const style = (view: EditorView, e: MouseEvent) => ({
      get(cur: MouseEvent, extend: boolean, multiple: boolean) { gets++; calls.push(`get(${cur.type},${extend},${multiple})`); return EditorSelection.single(gets % 2 ? 4 : 6) },
      update(u: any) { updates++; calls.push("update"); return again },
    })
    {
      const {v, rec} = mount(doc, [
        EditorView.mouseSelectionStyle.of((view, e) => { calls.push("first:" + e.button); return null }),
        EditorView.mouseSelectionStyle.of((view, e) => { calls.push("second:" + e.button); return style(view, e) }),
        EditorView.mouseSelectionStyle.of((view, e) => { calls.push("third"); return null }),
      ])
      r.button2 = down(v, at(v, 2, 1), {button: 2}); r.button2Trs = take(rec)
      r.calls1 = calls.splice(0)
      again = true
      v.dispatch({changes: {from: 0, insert: "Q"}}); take(rec)
      r.calls2 = calls.splice(0)
      clock().advance(19); r.at19 = take(rec)
      clock().advance(1); r.at20 = take(rec)
      r.calls3 = calls.splice(0)
      up(v, at(v, 2, 1), {button: 2}); take(rec)
      v.destroy()
    }
    {
      // atomic ranges: a selection inside one is moved out of it
      const atoms = EditorView.atomicRanges.of(() => RangeSet.of([Decoration.mark({}).range(3, 8)]))
      const {v, rec} = mount(doc, [atoms])
      down(v, at(v, 5, 1)); r.atomCursor = take(rec)
      move(v, at(v, 14, 1)); r.atomRange = take(rec)
      up(v, at(v, 14, 1))
      v.dispatch({selection: {anchor: 0}}); take(rec)
      down(v, at(v, 7, 1)); r.atomCursorNearEnd = take(rec)
      up(v, at(v, 7, 1))
      // a double click whose word (0..5) ends inside the atom: an undirectional range is rebuilt with its original ends
      v.dispatch({selection: {anchor: 20}}); take(rec)
      down(v, at(v, 1, 1), {detail: 2}); r.atomWordUndirectional = take(rec)
      up(v, at(v, 1, 1), {detail: 2})
      v.destroy()
    }
    return r
  })

  // C.styleThrow: a style whose get returns a selection past the document's end: the dispatch in MouseSelection.select
  // throws, out of the DOM listener (built-in handlers are not wrapped by logException); a filter or predicate that
  // throws does the same. The page reports it as an uncaught error event.
  await guard("C.styleThrow", () => {
    const r: any = {}
    const errs: string[] = []
    const onErr = (e: ErrorEvent) => { errs.push(String(e.message)); e.preventDefault() }
    addEventListener("error", onErr)
    const sink: string[] = []
    const {v, rec} = mount(doc, [EditorView.exceptionSink.of(e => sink.push(String(e))),
      EditorView.mouseSelectionStyle.of(() => ({get: () => EditorSelection.single(1000), update: () => false}))])
    const d = down(v, at(v, 2, 1))
    r.down = d; r.trs = take(rec); r.errors = errs.splice(0); r.sink = sink.splice(0)
    r.selection = selOf(v.state.selection)
    up(v, at(v, 2, 1))
    v.destroy()
    const v2 = mount(doc, [EditorView.exceptionSink.of(e => sink.push(String(e))), EditorState.allowMultipleSelections.of(true), EditorView.clickAddsSelectionRange.of(() => { throw new Error("pred boom") })]).v
    r.predicate = down(v2, at(v2, 2, 1)); r.predicateErrors = errs.splice(0); r.predicateSink = sink.splice(0)
    v2.destroy()
    removeEventListener("error", onErr)
    return r
  })

  // C.styleAfterUp: the 20 ms re-query a style's update asks for is not cancelled when the gesture ends first.
  await guard("C.styleAfterUp", () => {
    const r: any = {}
    let n = 0
    const {v, rec} = mount(doc, [EditorView.mouseSelectionStyle.of(() => ({get: () => EditorSelection.single(++n), update: () => true}))])
    down(v, at(v, 2, 1)); r.down = take(rec)
    up(v, at(v, 2, 1)); r.gestureAfterUp = !!v.inputState.mouseSelection
    clock().advance(20); r.at20 = take(rec)
    clock().advance(40); r.at60 = take(rec)
    v.destroy()
    return r
  })

  // C.scroll: the auto-scroll of a drag near the scroller's edges: speed max(0, past) * 0.7 + 8 within 6 px of an
  // edge, a 50 ms tick scrolling the scroller and re-selecting at the last event; a gutter's covered margin on the left.
  await guard("C.scroll", () => {
    const r: any = {}
    const lines = Array.from({length: 60}, (_, i) => "line " + i + " " + "x".repeat(i % 7)).join("\n")
    const theme = EditorView.theme({"&": {height: "200px"}, ".cm-scroller": {overflow: "auto"}})
    {
      const {v, rec} = mount(lines, [theme])
      const box = v.scrollDOM.getBoundingClientRect()
      r.scroller = {top: box.top, bottom: box.bottom, left: box.left, right: box.right}
      r.parents = {x: !!(v as any).inputState, y: null}
      down(v, at(v, 2, 1)); take(rec)
      const ms = () => v.inputState.mouseSelection as any
      r.parents = {x: ms().scrollParents.x ? ms().scrollParents.x.className : null, y: ms().scrollParents.y ? ms().scrollParents.y.className : null}
      const sp = () => ({...ms().scrollSpeed, scrolling: ms().scrolling >= 0})
      move(v, {x: 100, y: box.bottom - 7}); r.outsideMargin = sp()
      move(v, {x: 100, y: box.bottom - 6}); r.atMargin = sp()
      move(v, {x: 100, y: box.bottom - 2}); r.insideMargin = sp()
      move(v, {x: 100, y: box.bottom + 20}); r.past20 = sp()
      take(rec)
      const st0 = v.scrollDOM.scrollTop
      clock().advance(49); r.tick49 = {scrollTop: v.scrollDOM.scrollTop - st0, trs: take(rec)}
      clock().advance(1); r.tick50 = {scrollTop: v.scrollDOM.scrollTop - st0, trs: take(rec)}
      clock().advance(50); r.tick100 = {scrollTop: v.scrollDOM.scrollTop - st0, trs: take(rec)}
      move(v, {x: 100, y: box.top + 3}); r.top = sp(); take(rec)
      move(v, {x: 100, y: box.top + 100}); r.middle = sp(); take(rec)
      move(v, {x: 797, y: box.top + 100}); r.windowRight = sp(); take(rec)
      move(v, {x: 3, y: box.top + 100}); r.windowLeft = sp(); take(rec)
      move(v, {x: -30, y: box.top + 100}); r.pastLeft = sp(); take(rec)
      up(v, {x: -30, y: box.top + 100}); r.afterUp = {gesture: !!v.inputState.mouseSelection}
      v.destroy()
    }
    {
      // a gutter covers the scroller's left: the left edge is the gutter's right edge
      const {v, rec} = mount(lines, [theme, lineNumbers()])
      const g = (v.dom.querySelector(".cm-gutters") as HTMLElement).getBoundingClientRect()
      r.gutterRight = g.right
      down(v, at(v, 2, 1)); take(rec)
      const ms = v.inputState.mouseSelection as any
      move(v, {x: g.right + 6, y: 100}); r.gutterEdge = {...ms.scrollSpeed}
      move(v, {x: g.right + 7, y: 100}); r.gutterOutside = {...ms.scrollSpeed}
      move(v, {x: g.right - 10, y: 100}); r.gutterPast10 = {...ms.scrollSpeed}
      up(v, {x: g.right - 10, y: 100})
      v.destroy()
    }
    {
      // no scrollable parent (the editor grows with its content): the window's rectangle and window.scrollBy
      const {v, rec} = mount(lines)
      down(v, at(v, 2, 1)); take(rec)
      const ms = v.inputState.mouseSelection as any
      r.noParents = {x: ms.scrollParents.x, y: ms.scrollParents.y, innerHeight: innerHeight, docHeight: document.documentElement.scrollHeight}
      move(v, {x: 100, y: innerHeight - 1}); r.windowBottom = {...ms.scrollSpeed}
      const y0 = scrollY
      clock().advance(50); r.windowTick = {scrollY: scrollY - y0, trs: take(rec).length}
      up(v, {x: 100, y: innerHeight - 1})
      scrollTo(0, 0)
      v.destroy()
    }
    return r
  })

  // E.belongs: eventBelongsToEditor through an observer and a handler of a custom event type.
  await guard("E.belongs", () => {
    const r: any = {}
    const L: string[] = []
    const ext = [EditorView.domEventObservers({x: () => { L.push("obs") }}), EditorView.domEventHandlers({x: () => { L.push("handler") }})]
    const widgets = EditorView.decorations.of(RangeSet.of([
      Decoration.widget({widget: new W("ign", () => true), side: 1}).range(1),
      Decoration.widget({widget: new W("take", () => false), side: 1}).range(3),
      Decoration.widget({widget: new W("byType", e => e.type != "x"), side: 1}).range(5),
      Decoration.widget({widget: new W("hidden", () => true, true), side: 1}).range(7),
    ]))
    const {v} = mount(doc, [ext, widgets])
    const fire = (target: Element | null, init: any) => { L.length = 0; target!.dispatchEvent(new Event("x", init)); return L.slice() }
    const line = v.contentDOM.querySelector(".cm-line")!
    r.content = fire(v.contentDOM, {bubbles: true})
    r.line = fire(line, {bubbles: true})
    r.widgetIgnoring = fire(v.contentDOM.querySelector(".w-ign"), {bubbles: true})
    r.widgetTaking = fire(v.contentDOM.querySelector(".w-take"), {bubbles: true})
    r.widgetByType = fire(v.contentDOM.querySelector(".w-byType"), {bubbles: true})
    r.widgetHidden = fire(v.contentDOM.querySelector(".w-hidden"), {bubbles: true})
    {
      // a non-bubbling event at contentDOM whose default an earlier capture listener prevented: still the editor's
      const cap = (e: Event) => e.preventDefault()
      parent().addEventListener("x", cap, true)
      r.nonBubblingPrevented = fire(v.contentDOM, {bubbles: false, cancelable: true})
      parent().removeEventListener("x", cap, true)
    }
    {
      const cap = (e: Event) => e.preventDefault()
      parent().addEventListener("x", cap, true)
      r.preventedBubbling = fire(line, {bubbles: true, cancelable: true})
      parent().removeEventListener("x", cap, true)
    }
    {
      // the target removed from the document by an earlier (capture) listener: its parent chain ends at null
      const detach = (e: Event) => { (e.target as Element).remove() }
      const span = document.createElement("i"); line.appendChild(span)
      parent().addEventListener("x", detach, true)
      r.detachedTarget = fire(span, {bubbles: true})
      parent().removeEventListener("x", detach, true)
    }
    {
      // a mousedown inside an ignoring widget starts no gesture
      const wi = v.contentDOM.querySelector(".w-ign")!.getBoundingClientRect()
      const e = mouse("mousedown", {x: wi.left + 2, y: wi.top + 2})
      v.contentDOM.querySelector(".w-ign")!.dispatchEvent(e)
      r.mousedownInIgnoring = {gesture: !!v.inputState.mouseSelection, prevented: e.defaultPrevented}
    }
    v.destroy()
    return r
  })

  // E.mousedownFocus: a press on an unfocused view while another element has focus blurs it and focuses the content.
  await guard("E.mousedownFocus", () => {
    const r: any = {}
    const inp = document.createElement("input"); document.body.appendChild(inp)
    const {v, rec} = mount(doc)
    inp.focus()
    r.before = {active: document.activeElement === inp, hasFocus: v.hasFocus}
    down(v, at(v, 2, 1)); take(rec)
    r.after = {inputActive: document.activeElement === inp, contentActive: document.activeElement === v.contentDOM, hasFocus: v.hasFocus}
    up(v, at(v, 2, 1))
    v.destroy(); inp.remove()
    return r
  })

  // O.wheel and O.touch: the observers' bookkeeping.
  await guard("O.wheelTouch", () => {
    const r: any = {}
    const {v} = mount(doc)
    clock().advance(37)
    v.contentDOM.dispatchEvent(new WheelEvent("wheel", {bubbles: true, deltaY: 10}))
    r.wheel = v.inputState.lastWheelEvent - T0
    clock().advance(5)
    v.contentDOM.dispatchEvent(new Event("mousewheel", {bubbles: true}))
    r.mousewheel = v.inputState.lastWheelEvent - T0
    v.inputState.lastSelectionOrigin = null
    const touchEv = (type: string, touches: any[]) => { const e: any = new Event(type, {bubbles: true}); Object.defineProperty(e, "targetTouches", {value: touches}); return e }
    clock().advance(3)
    v.contentDOM.dispatchEvent(touchEv("touchstart", [{clientX: 12.5, clientY: 30}, {clientX: 99, clientY: 99}]))
    r.touchstart = {active: v.inputState.touchActive, time: v.inputState.lastTouchTime - T0, x: v.inputState.lastTouchX, y: v.inputState.lastTouchY, origin: v.inputState.lastSelectionOrigin}
    v.contentDOM.dispatchEvent(touchEv("touchend", []))
    r.touchend = {active: v.inputState.touchActive}
    clock().advance(3)
    v.contentDOM.dispatchEvent(touchEv("touchstart", []))
    r.touchstartNoTouch = {active: v.inputState.touchActive, time: v.inputState.lastTouchTime - T0, x: v.inputState.lastTouchX, y: v.inputState.lastTouchY}
    v.contentDOM.dispatchEvent(touchEv("touchcancel", []))
    r.touchcancel = {active: v.inputState.touchActive}
    v.inputState.lastSelectionOrigin = null
    v.contentDOM.dispatchEvent(touchEv("touchmove", []))
    r.touchmove = {origin: v.inputState.lastSelectionOrigin, active: v.inputState.touchActive}
    v.destroy()
    return r
  })

  return out
}
