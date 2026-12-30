// Page probe of the input chunk, S5 call 8 (Q105, Q110, Q114): what the questions left as deductions. The protocol's
// handlers are called as probe-page-protocol.ts calls them (the android flag set before the view exists), the rectangle's
// style as probe-page-rect.ts calls it. Linux page, the editor 600 by 400, the Ferrum test font (8 px per character).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/input/probe-call8.ts
import {EditorView, Decoration, WidgetType, rectangularSelection} from "@codemirror/view"
import {EditorState, EditorSelection, RangeSet} from "@codemirror/state"
import browser from "../../../../../../.harness/view/cm6/view/src/browser"

const B = browser as any
const clock = () => (globalThis as any).__ferrumClock
const multi = EditorState.allowMultipleSelections.of(true)
const cursors = (main: number, ...ps: number[]) => EditorSelection.create(ps.map(p => EditorSelection.cursor(p)), main)
const mount = (doc: string, extensions: any[] = [], selection?: any) => {
  B.android = true; B.mac = false
  const v = new EditorView({state: EditorState.create({doc, extensions, selection}), parent: document.getElementById("editor")!})
  clock().advance(100); return v
}
const tu = (v: EditorView, from: number, to: number, text: string, sel: number) => {
  try { (v as any).observer.editContext.handlers.textupdate({updateRangeStart: from, updateRangeEnd: to, text, selectionStart: sel, selectionEnd: sel}); return null }
  catch (e) { return String(e) }
}
const st = (v: EditorView, extra: any = {}) => {
  const r = {doc: v.state.doc.toString(), sel: v.state.selection.ranges.map(r => [r.anchor, r.head, r.assoc]), main: v.state.selection.mainIndex, ...extra}
  v.destroy(); return r
}
class Box extends WidgetType { toDOM() { const e = document.createElement("span"); e.textContent = "WIDGETWIDGET"; return e } }

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  // Q110: a replacement before the main cursor (what an accent menu or a correction sends), no composition, two cursors.
  for (const [name, doc, sel, args] of [
    ["sameLength e to é", "cafe\nxyz", cursors(0, 4, 7), [3, 4, "é", 4]],
    ["longer", "teh\nxyz", cursors(0, 3, 6), [0, 3, "the best", 8]],
    ["shorter", "tehh\nxyz", cursors(0, 4, 7), [0, 4, "the", 3]],
    ["shorter, second cursor at the document's end", "tehh\nxyz", cursors(0, 4, 8), [0, 4, "the", 3]],
  ] as [string, string, any, [number, number, string, number]][]) {
    const v = mount(doc, [multi], sel), err = tu(v, ...args)
    out["multi " + name] = st(v, {err})
  }
  // Q114: the cursor after an insert at an atomic range's edge: the caret's two sides there, at a wrap point; a second cursor.
  {
    const before = "x".repeat(70)
    const deco = Decoration.set(Decoration.replace({widget: new Box}).range(70, 74))
    const ext = [EditorView.lineWrapping, EditorView.decorations.of(deco), EditorView.atomicRanges.of(() => RangeSet.of(Decoration.replace({}).range(70, 74)))]
    const v = mount(before + "atom tail", ext, {anchor: 72}), err = tu(v, 70, 70, "z", 71)
    const head = v.state.selection.main.head, r = (s: -1 | 1) => { const c = v.coordsAtPos(head, s)!; return [c.left, c.top] }
    out["atomic at a wrap point"] = st(v, {err, head, sideBefore: r(-1), sideAfter: r(1)})
    const w = mount("abXYcd\nefg", [multi, EditorView.atomicRanges.of(() => RangeSet.of(Decoration.replace({}).range(2, 4)))], cursors(0, 3, 9))
    const err2 = tu(w, 2, 2, "z", 3)
    out["atomic with a second cursor"] = st(w, {err: err2})
  }
  // Q105: the column of a point at a line's end when the line wraps, and left of the text on a line end, beside column mode.
  {
    const v = mount("y".repeat(100) + "\n" + "z".repeat(100) + "\n\n" + "w".repeat(100), [EditorView.lineWrapping, rectangularSelection()])
    const pt = (pos: number, dx: number, side: -1 | 1 = 1) => { const c = v.coordsAtPos(pos, side)!; return {clientX: c.left + dx, clientY: (c.top + c.bottom) / 2, altKey: true, button: 0} }
    const drag = (a: any, b: any) => { for (const f of v.state.facet(EditorView.mouseSelectionStyle)) { const s = f(v, a as any); if (s) return s.get(b, false, false).ranges.map(r => [r.anchor, r.head]) } return null }
    out["rect"] = {
      lineEnds: [100, 201, 202, 303], endX: v.coordsAtPos(100, -1)!.left, refLeft: v.coordsAtPos(0)!.left,
      wrappedEndToWrappedEnd: drag(pt(100, 1, -1), pt(201, 1, -1)),
      wrappedMiddle: drag(pt(90, 1), pt(191, 1)),
      emptyLeftBy2: drag(pt(202, -16), pt(203, 1)),
    }
    v.destroy()
  }
  return out
}
