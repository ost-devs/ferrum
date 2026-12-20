// Page probe of the input chunk's S2 (a) run, part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "input (a), part 1"):
// rectangularSelection (mirrors/cm6/view/src/rectangular-selection.ts: rectangleSelectionStyle, getPos, absoluteColumn,
// rectangleFor) called through the mouseSelectionStyle facet with plain event objects {clientX, clientY, altKey, button},
// and crosshairCursor with synthetic key and mouse events. Linux page, the editor at the page's top left, 600 by 400, the
// Ferrum test font (8 px per ASCII character, docs/parity/ferrum-view/oracle/cm6/metrics.json).
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/input/probe-page-rect.ts
import {EditorView, rectangularSelection, crosshairCursor} from "@codemirror/view"
import {EditorState, EditorSelection} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const mount = (extensions: any[] = [], doc = "", selection?: any) => {
  const v = new EditorView({state: EditorState.create({doc, extensions, selection}), parent: parent()}); clock().advance(100); return v
}

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  // A point at visual column `col` of line `n` (1-based): 1 px right of the column's boundary, mid-line.
  const pt = (v: EditorView, n: number, col: number) => {
    const line = v.state.doc.line(n), c = v.coordsAtPos(line.from, 1)!
    return {clientX: c.left + col * 8 + 1, clientY: (c.top + c.bottom) / 2, altKey: true, button: 0}
  }
  const styleFor = (v: EditorView, e: any) => { for (const f of v.state.facet(EditorView.mouseSelectionStyle)) { const s = f(v, e); if (s) return s } return null }
  const sel = (s: EditorSelection) => ({main: s.mainIndex, ranges: s.ranges.map(r => [r.anchor, r.head])})
  const drag = (v: EditorView, a: any, b: any, multiple = false) => { const st = styleFor(v, a); return st ? sel(st.get(b, false, multiple)) : null }

  // R.column: column mode; a line too short for the rectangle's left column gets a cursor at its end; a line between
  // the two columns gets the part it has.
  {
    const v = mount([rectangularSelection()], "abcdef\nab\n\nabcdefgh\nabc")
    out["R.column"] = {
      down: drag(v, pt(v, 1, 1), pt(v, 4, 4)),
      up: drag(v, pt(v, 4, 4), pt(v, 1, 1)),
      shortLeft: drag(v, pt(v, 1, 3), pt(v, 5, 5)),
      oneLine: drag(v, pt(v, 1, 2), pt(v, 1, 5)),
      zeroWidth: drag(v, pt(v, 1, 2), pt(v, 4, 2)),
      pastEnd: drag(v, pt(v, 2, 2), pt(v, 4, 7)),
    }
    v.destroy()
  }

  // R.absolute: a point at or past a line's end takes its column from the x distance to coordsAtPos(viewport.from),
  // divided by the character width and rounded, absolute value: an empty line, a point left of the text.
  {
    const v = mount([rectangularSelection()], "abcdef\n\nabcdefghijkl")
    const first = v.coordsAtPos(0)!
    const leftOf = {clientX: first.left - 3 * 8, clientY: pt(v, 2, 0).clientY, altKey: true, button: 0}
    out["R.absolute"] = {
      emptyLineFarRight: drag(v, pt(v, 2, 9), pt(v, 3, 3)),
      emptyLineLeftOfText: drag(v, leftOf, pt(v, 3, 0)),
      lineEndToLeft: drag(v, pt(v, 1, 20), pt(v, 3, 2)),
      defaultCharacterWidth: v.defaultCharacterWidth, refLeft: first.left,
    }
    v.destroy()
  }

  // R.tabs: countColumn and findColumn with the tab size; a column inside a tab.
  {
    const v = mount([rectangularSelection(), EditorState.tabSize.of(4)], "\tab\nabcdefgh\na\tb")
    out["R.tabs"] = {
      fromTabbed: drag(v, pt(v, 1, 5), pt(v, 3, 1)),
      intoTab: drag(v, pt(v, 2, 2), pt(v, 3, 3)),
      tabSize: v.state.tabSize,
    }
    v.destroy()
  }

  // R.text: astral and CJK characters (two UTF-16 units; 8 and 16 px wide), combining mark.
  {
    const v = mount([rectangularSelection()], "a\u{1D400}bcd\n中中xy\naéfg")
    const p = (n: number, x: number) => { const line = v.state.doc.line(n), c = v.coordsAtPos(line.from, 1)!; return {clientX: c.left + x, clientY: (c.top + c.bottom) / 2, altKey: true, button: 0} }
    out["R.text"] = {
      astralToCjk: drag(v, p(1, 9), p(2, 33)),
      cjkToCombining: drag(v, p(2, 17), p(3, 25)),
    }
    v.destroy()
  }

  // R.multiple: with `multiple`, the rectangle's ranges come first, then the start selection's; the main range.
  {
    const v = mount([rectangularSelection(), EditorState.allowMultipleSelections.of(true)], "abcdef\nabcdef\nabcdef",
      EditorSelection.create([EditorSelection.cursor(1), EditorSelection.range(15, 17)], 1))
    out["R.multiple"] = {single: drag(v, pt(v, 1, 2), pt(v, 2, 4)), multiple: drag(v, pt(v, 1, 2), pt(v, 2, 4), true)}
    v.destroy()
  }

  // R.filter: the default filter (altKey and button 0), and eventFilter.
  {
    const v = mount([rectangularSelection()], "abc\nabc")
    const e = pt(v, 1, 1)
    const v2 = mount([rectangularSelection({eventFilter: (ev: any) => ev.shiftKey})], "abc\nabc")
    out["R.filter"] = {
      alt0: !!styleFor(v, e), noAlt: !!styleFor(v, {...e, altKey: false}), button1: !!styleFor(v, {...e, button: 1}),
      button2: !!styleFor(v, {...e, button: 2}),
      customShift: !!styleFor(v2, {...pt(v2, 1, 1), altKey: false, shiftKey: true}), customAltOnly: !!styleFor(v2, {...pt(v2, 1, 1), shiftKey: false}),
    }
    v.destroy(); v2.destroy()
  }

  // R.offset: offset mode when an offset is above MaxOff (2000): lines no longer than the far offset get
  // range(line.from + startOff, line.to + endOff); longer lines none; with no range, the start selection.
  {
    const long = "x".repeat(2100)
    const doc = long + "\nshort\n" + "y".repeat(2050) + "\nab"
    const v = mount([rectangularSelection()], doc)
    const res: any = {}
    // A point at offset `off` of line `n`, from the first line's left edge and 8 px per character, at the line's middle
    // (no wrapping: the long lines are one visual line each, partly outside the editor's 600 px).
    const left = v.coordsAtPos(0, 1)!.left
    const at = (n: number, off: number) => { const b = v.lineBlockAt(v.state.doc.line(n).from)
      return {clientX: left + off * 8 + 1, clientY: v.documentTop + b.top + b.height / 2, altKey: true, button: 0} }
    const posOf = (e: any) => v.posAtCoords({x: e.clientX, y: e.clientY}, false)
    const run = (name: string, a: any, b: any) => {
      const s = styleFor(v, a)!.get(b, false, false)
      res[name] = {points: [posOf(a), posOf(b)], sel: sel(s)}
      try { v.dispatch({selection: s}); res[name].dispatched = sel(v.state.selection) } catch (e) { res[name].dispatched = String(e) }
      v.dispatch({selection: {anchor: 0}})
    }
    res.viewport = [v.viewport.from, v.viewport.to]
    run("longToShort", at(1, 2001), at(2, 2))
    run("longToLast", at(1, 2050), at(4, 1))
    run("sameLongLine", at(1, 2010), at(1, 2005))
    run("shortToLongOffAbove", at(2, 3), at(3, 2040))
    res.lines = [1, 2, 3, 4].map(n => [v.state.doc.line(n).from, v.state.doc.line(n).to])
    res.docLength = v.state.doc.length
    out["R.offset"] = res
    v.destroy()
  }

  // R.update: a document change during the gesture maps the start line's start and the start selection; the start's
  // offset is clipped to the new line's length; the column is kept.
  {
    // a gesture driven through the view's own update loop: start a MouseSelection-like update through the plugin path
    const v2 = mount([rectangularSelection()], "abcdef\nabcdef\nabcdef", EditorSelection.single(3))
    const st2: any = styleFor(v2, pt(v2, 2, 4))
    const before = sel(st2.get(pt(v2, 3, 1), false, false))
    const s0 = v2.state
    const tr = s0.update({changes: {from: 0, insert: "zz\n"}})
    v2.dispatch(tr)
    st2.update({docChanged: true, changes: tr.changes, startState: s0, state: v2.state})
    const after = sel(st2.get(pt(v2, 4, 1), false, false))
    const s1 = v2.state
    const tr2 = s1.update({changes: {from: s1.doc.line(3).from, to: s1.doc.line(3).from + 5}})
    v2.dispatch(tr2)
    st2.update({docChanged: true, changes: tr2.changes, startState: s1, state: v2.state})
    const afterShrink = sel(st2.get(pt(v2, 4, 1), false, false))
    const afterShrinkMultiple = sel(st2.get(pt(v2, 4, 1), false, true))
    const s2 = v2.state
    const tr3 = s2.update({changes: {from: s2.doc.line(2).to, to: s2.doc.line(3).to}})
    v2.dispatch(tr3)
    st2.update({docChanged: true, changes: tr3.changes, startState: s2, state: v2.state})
    const afterJoin = sel(st2.get(pt(v2, 1, 0), false, false))
    out["R.update"] = {before, after, afterShrink, afterShrinkMultiple, afterJoin, docs: [s1.doc.toString(), s2.doc.toString(), v2.state.doc.toString()]}
    v2.destroy()
  }

  // X.*: crosshairCursor: the content's style attribute while the key is held, and the updates it causes.
  {
    const res: any = {}
    for (const key of [undefined, "Control", "Shift", "Meta"] as any[]) {
      let updates = 0
      const v = mount([key ? crosshairCursor({key}) : crosshairCursor()], "ab")
      const upd = v.update.bind(v); (v as any).update = (trs: any) => { if (!trs.length) updates++; return upd(trs) }
      const style = () => v.contentDOM.getAttribute("style")
      const kev = (type: string, keyCode: number, mods: any = {}) => { const e: any = new KeyboardEvent(type, {bubbles: true, ...mods}); Object.defineProperty(e, "keyCode", {value: keyCode}); v.contentDOM.dispatchEvent(e) }
      const code = ({Control: 17, Shift: 16, Meta: 91} as any)[key] ?? 18
      const flag = ({Control: "ctrlKey", Shift: "shiftKey", Meta: "metaKey"} as any)[key] ?? "altKey"
      const r: any = {}
      kev("keydown", code); r.down = [style(), updates]
      kev("keydown", code); r.downAgain = [style(), updates]
      kev("keyup", 65, {[flag]: true}); r.otherUpWithFlag = [style(), updates]
      kev("keyup", code, {[flag]: true}); r.upWithFlag = [style(), updates]
      kev("keydown", 65, {[flag]: true}); r.otherDownWithFlag = [style(), updates]
      kev("keyup", 65); r.otherUpNoFlag = [style(), updates]
      v.contentDOM.dispatchEvent(new MouseEvent("mousemove", {bubbles: true, [flag]: true})); r.moveWithFlag = [style(), updates]
      v.contentDOM.dispatchEvent(new MouseEvent("mousemove", {bubbles: true})); r.moveNoFlag = [style(), updates]
      kev("keydown", 65); r.otherDownNoFlag = [style(), updates]
      v.inputState.composing = 1
      kev("keydown", code, {isComposing: true}); r.downWhileComposing = [style(), updates]
      v.inputState.composing = -1
      v.setTabFocusMode(true)
      kev("keydown", 9, {[flag]: true}); r.tabInFocusModeWithFlag = [style(), updates]
      res[key ?? "default"] = r
      v.destroy()
    }
    out["X"] = res
  }

  return out
}
