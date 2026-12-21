// Page probe of the input chunk's S2 (a) run, part 2 (docs/parity/ferrum-view/cards/spec-auditor.md "input (a), part 2"):
// paste, copy, cut, drag and drop in mirrors/cm6/view/src/input.ts (handlers.paste, doPaste, textFilter, copiedRange,
// lastLinewiseCopy, handlers.copy/cut, handlers.dragstart, handlers.dragend, handlers.drop, dropText,
// dragMovesSelection), with synthetic ClipboardEvents and DragEvents carrying a DataTransfer, dispatched on contentDOM
// (no op of tools/cm6/browser.ts sends clipboard or drag events). Each transaction is recorded by an update listener.
// The editor at the page's top left, 600 by 400, the Ferrum test font (docs/parity/ferrum-view/oracle/cm6/metrics.json).
// Run on the linux page and on the mac page:
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/input/probe-page-clipboard.ts [linux|mac]
import {EditorView, Decoration, WidgetType} from "@codemirror/view"
import {EditorState, EditorSelection, Transaction, RangeSet} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!

type Rec = {log: any[]}
function selOf(s: EditorSelection) {
  return {main: s.mainIndex, ranges: s.ranges.map(r => {
    const o: any = {anchor: r.anchor, head: r.head}
    if (r.assoc) o.assoc = r.assoc
    if (r.goalColumn != null) o.goalColumn = r.goalColumn
    if (r.undirectional) o.undirectional = true
    return o
  })}
}
const recorder = (rec: Rec) => EditorView.updateListener.of(u => {
  for (const tr of u.transactions) rec.log.push({
    sel: tr.selection ? selOf(tr.selection) : null,
    userEvent: tr.annotation(Transaction.userEvent) ?? null,
    scrollIntoView: tr.scrollIntoView,
    docChanged: tr.docChanged,
    doc: JSON.stringify(u.state.doc.toString()),
  })
})
const mount = (doc: string, extensions: any[] = [], selection?: any) => {
  const rec: Rec = {log: []}
  const v = new EditorView({state: EditorState.create({doc, selection, extensions: [extensions, recorder(rec)]}), parent: parent()})
  clock().advance(100)
  return {v, rec}
}
const take = (rec: Rec) => { const l = rec.log.slice(); rec.log.length = 0; return l }
const dt = (data: Record<string, string> = {}) => { const d = new DataTransfer(); for (const k in data) d.setData(k, data[k]); return d }
const paste = (v: EditorView, data: DataTransfer | null) => {
  const e = new ClipboardEvent("paste", {bubbles: true, cancelable: true, ...(data ? {clipboardData: data} : {})})
  v.contentDOM.dispatchEvent(e)
  return e.defaultPrevented
}
const clip = (v: EditorView, type: "copy" | "cut", pre: Record<string, string> = {"text/html": "<b>old</b>"}) => {
  const d = dt(pre)
  const e = new ClipboardEvent(type, {bubbles: true, cancelable: true, clipboardData: d})
  v.contentDOM.dispatchEvent(e)
  return {prevented: e.defaultPrevented, types: [...d.types], plain: d.getData("text/plain"), html: d.getData("text/html")}
}
const focus = (v: EditorView) => { v.focus(); clock().advance(20); v.observer.flush() }
const mid = (v: EditorView, pos: number) => { const c = v.coordsAtPos(pos, 1)!; return {clientX: Math.round(c.left + 1), clientY: Math.round((c.top + c.bottom) / 2)} }
const drag = (v: EditorView, type: string, init: any = {}, target: Element = v.contentDOM) => {
  const e = new DragEvent(type, {bubbles: true, cancelable: true, ...init})
  target.dispatchEvent(e)
  return e.defaultPrevented
}
// Waits on the real event loop (FileReader's events are not on the runner's clock).
const settle = async (n = 50) => { for (let i = 0; i < n; i++) await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0) }) }

class DW extends WidgetType {
  constructor(readonly through: boolean) { super() }
  eq(o: DW) { return o.through == this.through }
  toDOM() { const s = document.createElement("span"); s.textContent = "W"; s.draggable = true; s.className = "dw"; return s }
  ignoreEvent(e: Event) { return !this.through }
}

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {platform: navigator.platform}
  const guard = async (name: string, f: () => any) => { try { out[name] = await f() } catch (e) { out[name] = {error: String(e)} } }
  const doc = "one\ntwo\nthree\nfour"

  // P.basic: text/plain replaces the selection; text/uri-list when text/plain is empty; nothing: an empty paste.
  await guard("P.basic", () => {
    const r: any = {}
    const run = (data: DataTransfer | null, sel: any = EditorSelection.single(1, 3), ext: any[] = []) => {
      const {v, rec} = mount(doc, ext, sel)
      const prevented = paste(v, data)
      const t = take(rec); v.destroy()
      return {prevented, trs: t}
    }
    r.plain = run(dt({"text/plain": "XY"}))
    r.uriList = run(dt({"text/uri-list": "http://a.b/"}))
    r.plainOverUri = run(dt({"text/plain": "P", "text/uri-list": "http://a.b/"}))
    r.empty = run(dt({}))
    r.emptyAtCursor = run(dt({}), EditorSelection.single(2))
    r.multiLine = run(dt({"text/plain": "a\nbc"}), EditorSelection.single(1, 3))
    r.crlf = run(dt({"text/plain": "a\r\nb\rc"}), EditorSelection.single(0))
    r.astral = run(dt({"text/plain": "\u{1F600}x"}), EditorSelection.single(4))
    r.readOnly = run(dt({"text/plain": "XY"}), EditorSelection.single(1, 3), [EditorState.readOnly.of(true)])
    r.notEditable = run(dt({"text/plain": "XY"}), EditorSelection.single(1, 3), [EditorView.editable.of(false)])
    r.noClipboardData = run(null)
    return r
  })

  // P.byLine: as many lines as ranges: each range gets its line, in range order.
  await guard("P.byLine", () => {
    const r: any = {}
    const ext = [EditorState.allowMultipleSelections.of(true)]
    const run = (text: string, sel: any, more: any[] = []) => {
      const {v, rec} = mount(doc, [ext, more], sel)
      paste(v, dt({"text/plain": text})); const t = take(rec); v.destroy(); return t
    }
    const three = EditorSelection.create([EditorSelection.cursor(1), EditorSelection.range(5, 7), EditorSelection.cursor(18)], 2)
    r.three = run("A\nBB\nC", three)
    r.twoLinesThreeRanges = run("A\nB", three)
    r.crlfLines = run("A\r\nB\r\nC", three)
    r.trailingBreak = run("A\nB\n", three)
    r.singleRangeSingleLine = run("Q", EditorSelection.single(1, 2))
    return r
  })

  // P.filter: clipboardInputFilter functions in facet order; a filter emptying the text still pastes (an empty insert).
  await guard("P.filter", () => {
    const r: any = {}
    const calls: string[] = []
    const run = (filters: any[], text: string) => {
      const {v, rec} = mount(doc, filters, EditorSelection.single(1, 3))
      const prevented = paste(v, dt({"text/plain": text})); const t = take(rec); v.destroy(); return {prevented, trs: t, calls: calls.splice(0)}
    }
    r.two = run([
      EditorView.clipboardInputFilter.of((t, s) => { calls.push("upper:" + t + ":" + s.doc.length); return t.toUpperCase() }),
      EditorView.clipboardInputFilter.of(t => { calls.push("bang:" + t); return t + "!" }),
    ], "ab")
    r.toEmpty = run([EditorView.clipboardInputFilter.of(() => "")], "ab")
    return r
  })

  // C.copy: copy needs the DOM selection inside the content; what it puts on the clipboard; clearData first.
  await guard("C.copy", () => {
    const r: any = {}
    {
      const {v, rec} = mount(doc, [], EditorSelection.single(1, 6))
      getSelection()!.removeAllRanges()
      r.unfocused = {...clip(v, "copy"), trs: take(rec), lastLinewise: null}
      focus(v)
      r.range = {...clip(v, "copy"), trs: take(rec)}
      r.rangeCut = {...clip(v, "cut"), trs: take(rec)}
      v.destroy()
    }
    {
      const ext = [EditorState.allowMultipleSelections.of(true)]
      const {v, rec} = mount(doc, ext, EditorSelection.create([EditorSelection.range(0, 2), EditorSelection.cursor(5), EditorSelection.range(14, 9)], 0))
      focus(v)
      r.multiRanges = {...clip(v, "copy"), trs: take(rec)}
      r.multiRangesCut = {...clip(v, "cut"), trs: take(rec)}
      v.destroy()
    }
    return r
  })

  // C.linewise: with every range empty, the cursors' whole lines (each line once) with their line breaks; cut deletes
  // them; then a paste of the same text at empty cursors inserts whole lines above.
  await guard("C.linewise", () => {
    const r: any = {}
    const ext = [EditorState.allowMultipleSelections.of(true)]
    {
      const {v, rec} = mount(doc, ext, EditorSelection.create([EditorSelection.cursor(1), EditorSelection.cursor(2), EditorSelection.cursor(9)]))
      focus(v)
      r.copy = {...clip(v, "copy"), trs: take(rec)}
      v.dispatch({selection: EditorSelection.create([EditorSelection.cursor(15), EditorSelection.cursor(16)])}); take(rec)
      paste(v, dt({"text/plain": "one\nthree"})); r.pasteByLineLinewise = take(rec)
      v.destroy()
    }
    {
      const {v, rec} = mount(doc, ext, EditorSelection.single(5))
      focus(v)
      r.copyOne = clip(v, "copy")
      v.dispatch({selection: EditorSelection.create([EditorSelection.cursor(10), EditorSelection.cursor(11), EditorSelection.cursor(16)])}); take(rec)
      paste(v, dt({"text/plain": "two"})); r.pasteOneLineThreeCursors = take(rec)
      v.dispatch({selection: EditorSelection.single(1, 2)}); take(rec)
      paste(v, dt({"text/plain": "two"})); r.pasteOverRange = take(rec)
      v.dispatch({selection: EditorSelection.single(0)}); take(rec)
      paste(v, dt({"text/plain": "two "})); r.pasteDifferentText = take(rec)
      v.destroy()
    }
    {
      // cut on the last line (no line break after it) and on an empty line
      const {v, rec} = mount("ab\n\ncd", ext, EditorSelection.single(5))
      focus(v)
      r.cutLast = {...clip(v, "cut"), trs: take(rec)}
      v.dispatch({selection: EditorSelection.single(3)}); take(rec)
      r.cutEmptyLine = {...clip(v, "cut"), trs: take(rec)}
      v.destroy()
    }
    {
      // shared between views: a line-wise copy in one view, pasted in another
      const a = mount("alpha\nbeta", [], EditorSelection.single(1))
      const b = mount("x\ny", [], EditorSelection.single(2))
      focus(a.v)
      clip(a.v, "copy")
      paste(b.v, dt({"text/plain": "alpha"})); r.crossView = take(b.rec)
      // a range copy resets the line-wise text: the same paste is then plain
      a.v.dispatch({selection: EditorSelection.single(0, 2)}); focus(a.v)
      clip(a.v, "copy")
      b.v.dispatch({selection: EditorSelection.single(2)}); take(b.rec)
      paste(b.v, dt({"text/plain": "alpha"})); r.afterRangeCopy = take(b.rec)
      a.v.destroy(); b.v.destroy()
    }
    {
      // the line separator "\r\n": the copy joins with it; the line-wise comparison and the paste split by it alone
      const ext2 = [EditorState.lineSeparator.of("\r\n"), EditorState.allowMultipleSelections.of(true)]
      const {v, rec} = mount("p\r\nq\r\nr", ext2, EditorSelection.create([EditorSelection.cursor(0), EditorSelection.cursor(2)]))
      focus(v)
      r.crlfCopy = clip(v, "copy")
      v.dispatch({selection: EditorSelection.create([EditorSelection.cursor(4)])}); take(rec)
      paste(v, dt({"text/plain": "p\r\nq"})); r.crlfPasteSame = take(rec)
      r.crlfDocLines = v.state.doc.lines
      v.dispatch({selection: EditorSelection.single(0)}); take(rec)
      paste(v, dt({"text/plain": "a\nb"})); r.crlfPasteLf = take(rec)
      r.crlfPasteLfLines = {lines: v.state.doc.lines, line1: JSON.stringify(v.state.doc.line(1).text)}
      v.destroy()
    }
    return r
  })

  // C.filter: clipboardOutputFilter in facet order; an empty filtered text with ranges selected is not handled.
  await guard("C.filter", () => {
    const r: any = {}
    const calls: string[] = []
    const run = (filters: any[], sel: any, type: "copy" | "cut") => {
      const {v, rec} = mount(doc, filters, sel)
      focus(v)
      const c = clip(v, type); const t = take(rec); v.destroy(); return {...c, trs: t, calls: calls.splice(0)}
    }
    r.two = run([EditorView.clipboardOutputFilter.of((t, s) => { calls.push("a:" + t); return "<" + t + ">" }),
      EditorView.clipboardOutputFilter.of(t => { calls.push("b:" + t); return t + "|" })], EditorSelection.single(0, 3), "copy")
    r.emptyRangeCut = run([EditorView.clipboardOutputFilter.of(() => "")], EditorSelection.single(0, 3), "cut")
    r.emptyLinewiseCut = run([EditorView.clipboardOutputFilter.of(() => "")], EditorSelection.single(1), "cut")
    r.readOnlyCut = run([EditorState.readOnly.of(true)], EditorSelection.single(0, 3), "cut")
    return r
  })

  // D.dragstart: the dragged range, its text on the DataTransfer, effectAllowed; a draggable widget's range.
  await guard("D.dragstart", () => {
    const r: any = {}
    {
      const {v} = mount(doc, [], EditorSelection.single(5, 1))
      const d = dt()
      const prevented = drag(v, "dragstart", {dataTransfer: d})
      r.selection = {prevented, text: d.getData("Text"), plain: d.getData("text/plain"), types: [...d.types], effectAllowed: d.effectAllowed,
        dragged: v.inputState.draggedContent && [v.inputState.draggedContent.anchor, v.inputState.draggedContent.head]}
      drag(v, "dragend"); r.afterDragend = v.inputState.draggedContent
      v.destroy()
    }
    {
      const {v} = mount(doc, [EditorView.clipboardOutputFilter.of(t => t.toUpperCase())], EditorSelection.single(1, 5))
      const d = dt(); drag(v, "dragstart", {dataTransfer: d})
      r.filtered = d.getData("Text")
      v.destroy()
    }
    {
      const {v} = mount(doc, [], EditorSelection.single(1, 5))
      drag(v, "dragstart", {})
      r.noDataTransfer = {dragged: v.inputState.draggedContent && [v.inputState.draggedContent.from, v.inputState.draggedContent.to]}
      v.destroy()
    }
    {
      // draggable widgets at 9 (letting events through) and 11 (ignoring them)
      const deco = EditorView.decorations.of(RangeSet.of([Decoration.replace({widget: new DW(true)}).range(9, 10),
        Decoration.replace({widget: new DW(false)}).range(11, 12)]))
      const run = (sel: any, idx: number) => {
        const {v} = mount(doc, [deco], sel)
        const w = v.contentDOM.querySelectorAll(".dw")[idx]
        const d = dt(); const prevented = drag(v, "dragstart", {dataTransfer: d}, w)
        const dc = v.inputState.draggedContent
        const res = {prevented, text: d.getData("Text"), dragged: dc && {from: dc.from, to: dc.to, undirectional: dc.undirectional}}
        v.destroy(); return res
      }
      r.widgetOutsideSelection = run(EditorSelection.single(0, 2), 0)
      r.widgetInsideSelection = run(EditorSelection.single(8, 13), 0)
      r.widgetTouchingSelection = run(EditorSelection.single(6, 9), 0)
      r.widgetIgnoring = run(EditorSelection.single(0, 2), 1)
    }
    return r
  })

  // D.drop: text from the DataTransfer at the drop point; a move of the dragged content; the copy modifier.
  await guard("D.drop", () => {
    const r: any = {}
    const run = (setup: (v: EditorView) => void, data: DataTransfer | null, pos: number, mods: any = {}, ext: any[] = [], sel?: any) => {
      const {v, rec} = mount(doc, ext, sel)
      setup(v)
      take(rec)
      const prevented = drag(v, "drop", {...(data ? {dataTransfer: data} : {}), ...mid(v, pos), ...mods})
      const res = {prevented, trs: take(rec), dragged: v.inputState.draggedContent && [v.inputState.draggedContent.from, v.inputState.draggedContent.to], focused: v.hasFocus}
      v.destroy(); return res
    }
    const none = () => {}
    const dragFrom = (from: number, to: number) => (v: EditorView) => { v.dispatch({selection: EditorSelection.single(from, to)}); drag(v, "dragstart", {dataTransfer: dt()}) }
    r.external = run(none, dt({"Text": "XY"}), 9)
    r.externalPlainOnly = run(none, dt({"text/plain": "XY"}), 9)
    r.emptyText = run(none, dt({}), 9)
    r.noDataTransfer = run(none, null, 9)
    r.readOnly = run(none, dt({"Text": "XY"}), 9, {}, [EditorState.readOnly.of(true)])
    r.filteredEmpty = run(dragFrom(1, 3), dt({"Text": "XY"}), 9, {}, [EditorView.clipboardInputFilter.of(() => "")])
    r.filtered = run(none, dt({"Text": "xy"}), 9, {}, [EditorView.clipboardInputFilter.of(t => t + t)])
    r.moveForward = run(dragFrom(1, 3), dt({"Text": "ne"}), 9)
    r.moveBackward = run(dragFrom(9, 12), dt({"Text": "hre"}), 1)
    r.moveIntoItself = run(dragFrom(8, 13), dt({"Text": "three"}), 10)
    r.copyCtrl = run(dragFrom(1, 3), dt({"Text": "ne"}), 9, {ctrlKey: true})
    r.copyAlt = run(dragFrom(1, 3), dt({"Text": "ne"}), 9, {altKey: true})
    r.facetCopy = run(dragFrom(1, 3), dt({"Text": "ne"}), 9, {}, [EditorView.dragMovesSelection.of(() => false)])
    r.facetMoveWithCtrl = run(dragFrom(1, 3), dt({"Text": "ne"}), 9, {ctrlKey: true, altKey: true}, [EditorView.dragMovesSelection.of(() => true)])
    r.afterDragend = run((v) => { dragFrom(1, 3)(v); drag(v, "dragend") }, dt({"Text": "ne"}), 9)
    r.astral = run(none, dt({"Text": "\u{1F600}"}), 9)
    r.multiLine = run(none, dt({"Text": "a\r\nb"}), 9)
    return r
  })

  // D.files: dropped files read as text, joined with the line break; a file whose text holds two consecutive control
  // characters (U+0000-0008, U+000E-001F) is skipped.
  await guard("D.files", async () => {
    const r: any = {}
    const run = async (files: File[], ext: any[] = []) => {
      const {v, rec} = mount(doc, ext)
      const d = new DataTransfer(); for (const f of files) d.items.add(f)
      if (files.length == 0) d.setData("Text", "T")
      const prevented = drag(v, "drop", {dataTransfer: d, ...mid(v, 9)})
      const sync = take(rec)
      await settle()
      const res = {prevented, sync, async: take(rec)}
      v.destroy(); return res
    }
    r.one = await run([new File(["F1\nline"], "a.txt")])
    r.two = await run([new File(["A"], "a.txt"), new File(["B"], "b.txt")])
    r.binarySkipped = await run([new File(["A"], "a.txt"), new File(["x\u0001\u0002y"], "b.bin"), new File(["C"], "c.txt")])
    r.oneControl = await run([new File(["x\u0001y\u0002"], "c.txt")])
    r.tabNewline = await run([new File(["x\t\n\ry"], "c.txt")])
    r.allBinary = await run([new File(["\u0000\u0000"], "z.bin")])
    r.crlfSeparator = await run([new File(["A"], "a.txt"), new File(["B"], "b.txt")], [EditorState.lineSeparator.of("\r\n")])
    r.readOnlyFiles = await run([new File(["A"], "a.txt")], [EditorState.readOnly.of(true)])
    return r
  })

  return out
}
