// Page probe of the input chunk's S2 (a) run, part 3 (docs/parity/ferrum-view/cards/spec-auditor.md "input (a), part 3"):
// each test of mirrors/cm6/view/test/webtest-composition.ts and webtest-domchange.ts whose result is what a text change
// does, replayed as the text-input protocol gives it (EditContext text updates, composition start and end) instead of
// the DOM mutations the test makes, to see whether cm6's protocol path gives the test's result.
// cm6 builds an EditContextManager only on Android with window.EditContext (mirrors/cm6/view/src/domobserver.ts:87-93);
// the probe sets the `android` flag of cm6's browser module to true while it creates a view, then to the value a case
// states (true for the composition cases, the platform those updates come from; false for the domchange cases, run on a
// desktop by the tests). The browser's part is emulated as Chromium does it for an IME: the context's text and selection
// are updated first (EditContext.updateText, updateSelection), then the manager's textupdate handler is called with
// {updateRangeStart, updateRangeEnd, text, selectionStart, selectionEnd}. Offsets are context offsets: the window
// covers the whole document in every case (each is shorter than 10,000 code units around the head,
// domobserver.ts:733-737), so they are document offsets until a change made by the editor during a composition leaves
// the context behind (EditContextManager.update, the `drifted` state, domobserver.ts:715-722); the IME then keeps
// addressing the context's text, as the cases do. The cursor is placed where the test's DOM selection is before the
// composition starts. Linux page, focus emulated, the editor at the page's top left, 600 by 400.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/input/probe-page-webtests.ts
import {EditorView, Decoration, DecorationSet, ViewPlugin, ViewUpdate, WidgetType} from "@codemirror/view"
import {EditorState, EditorSelection, StateField, Range, Transaction} from "@codemirror/state"
import browser from "../../../../../../.harness/view/cm6/view/src/browser"

const B = browser as any
const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
let log: any[] = []
const listener = EditorView.updateListener.of(u => {
  for (const tr of u.transactions) log.push({
    userEvent: tr.annotation(Transaction.userEvent) ?? null,
    changes: tr.changes.empty ? null : tr.changes.toJSON(),
    selection: tr.selection ? tr.selection.toJSON() : null
  })
})

function mount(doc: string, extensions: any[] = [], selection?: any, android = true, focus = true) {
  B.android = true; B.mac = false
  const v = new EditorView({state: EditorState.create({doc, extensions: [listener, ...extensions], selection}), parent: parent()})
  if (focus) v.focus()
  clock().advance(100)
  B.android = android
  log = []
  return v
}
const ec = (v: EditorView) => (v as any).observer.editContext
// The browser's part of an IME text update, then the manager's handler.
function tu(v: EditorView, from: number, to: number, text: string, selectionStart: number, selectionEnd = selectionStart) {
  const m = ec(v)
  m.editContext.updateText(from, to, text)
  m.editContext.updateSelection(selectionStart, selectionEnd)
  m.handlers.textupdate({updateRangeStart: from, updateRangeEnd: to, text, selectionStart, selectionEnd})
}
const cs = (v: EditorView) => ec(v).handlers.compositionstart({})
const ce = (v: EditorView) => ec(v).handlers.compositionend({})
const st = (v: EditorView) => ({doc: v.state.sliceDoc(), lines: v.state.doc.lines, selection: v.state.selection.toJSON(),
  composing: v.composing, compositionStarted: v.compositionStarted, context: ec(v) ? ec(v).editContext.text : null})
function run(f: () => {v: EditorView, extra?: any}) {
  try {
    const {v, extra} = f()
    const r = {...st(v), trs: log, ...(extra || {})}
    v.destroy()
    return r
  } catch (e) { return {error: String(e)} }
}

function wordDeco(state: EditorState): DecorationSet {
  let re = /\w+/g, m, deco = [], text = state.doc.toString()
  while (m = re.exec(text)) deco.push(Decoration.mark({class: "word"}).range(m.index, m.index + m[0].length))
  return Decoration.set(deco)
}
const wordHighlighter = EditorView.decorations.compute(["doc"], wordDeco)
function deco(deco: readonly Range<Decoration>[]) {
  return ViewPlugin.define(() => ({
    decorations: Decoration.set(deco),
    update(update: ViewUpdate) { this.decorations = this.decorations.map(update.changes) }
  }), {decorations: v => v.decorations})
}
const xWidget = new class extends WidgetType { toDOM() { let s = document.createElement("var"); s.textContent = "×"; return s } }
const multi = EditorState.allowMultipleSelections.of(true)

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  const saved = B.android

  // webtest-composition (each: cursor placed, composition start, updates, composition end).
  out["C01 emptyLine"] = run(() => { const v = mount("foo\n\nbar", [], {anchor: 4})
    cs(v); tu(v, 4, 4, "a", 5); tu(v, 4, 5, "ab", 6); tu(v, 4, 6, "abc", 7); const during = v.composing; ce(v); return {v, extra: {during}} })
  out["C02 endOfLine"] = run(() => { const v = mount("foo", [], {anchor: 3})
    cs(v); tu(v, 3, 3, "!", 4); tu(v, 3, 4, "!?", 5); ce(v); return {v} })
  out["C04 startOfLine"] = run(() => { const v = mount("foo", [], {anchor: 0})
    cs(v); tu(v, 0, 0, "!", 1); tu(v, 0, 1, "!?", 2); ce(v); return {v} })
  out["C05 insideText"] = run(() => { const v = mount("foo", [], {anchor: 1})
    cs(v); tu(v, 1, 1, "x", 2); tu(v, 1, 2, "xy", 3); tu(v, 1, 3, "xyz", 4); ce(v); return {v} })
  out["C06 androidNewline"] = run(() => { const v = mount("abcdef", [], {anchor: 3})
    cs(v); tu(v, 3, 3, "x", 4); tu(v, 3, 4, "xy", 5); ce(v); tu(v, 5, 5, "\n", 6); return {v} })
  out["C07 replaceWord"] = run(() => { const v = mount("one two three", [], {anchor: 7})
    cs(v); tu(v, 4, 7, "five", 8); tu(v, 4, 8, "seven", 9); tu(v, 4, 9, "zero", 8); ce(v); return {v} })
  out["C08 decoChange"] = run(() => { const v = mount("foo ...", [wordHighlighter], {anchor: 7})
    cs(v); tu(v, 4, 7, "hi", 6); ce(v); return {v} })
  out["C09 highlighted"] = run(() => { const v = mount("one two", [wordHighlighter], {anchor: 3})
    cs(v); tu(v, 3, 3, "x", 4); tu(v, 3, 4, "xy", 5); tu(v, 3, 5, "xy.", 6); ce(v); return {v} })
  out["C10 spanningTokens"] = run(() => { const v = mount("one two", [wordHighlighter], {anchor: 7})
    cs(v); tu(v, 7, 7, "a", 8); tu(v, 7, 8, "ab", 9); tu(v, 7, 9, "abc", 10); ce(v); tu(v, 0, 4, "xyzone ", 7); return {v} })
  out["C11 widgetsAround"] = run(() => { const v = mount("", [deco([Decoration.widget({widget: xWidget, side: -1}).range(0), Decoration.widget({widget: xWidget, side: 1}).range(0)])], {anchor: 0})
    cs(v); tu(v, 0, 0, "a", 1); tu(v, 0, 1, "b", 1); ce(v); return {v, extra: {vars: v.contentDOM.querySelectorAll("var").length}} })
  out["C12 middleOfMark"] = run(() => { const v = mount("one three", [wordHighlighter, deco([Decoration.mark({class: "a"}).range(0, 9)])], {anchor: 4})
    cs(v); tu(v, 4, 4, "-", 5); tu(v, 4, 5, "-.", 6); ce(v); return {v} })
  out["C14 fullOverlap"] = run(() => { const v = mount("one\ntwo\nthree", [], {anchor: 7})
    cs(v); tu(v, 7, 7, "x", 8); v.dispatch({changes: {from: 2, to: 10, insert: "---"}}); const during = v.composing; ce(v); return {v, extra: {during}} })
  out["C15 partialOverlap"] = run(() => { const v = mount("one\ntwo\nthree", [], {anchor: 4})
    cs(v); tu(v, 4, 4, "x", 5); v.dispatch({changes: {from: 5, to: 12, insert: "---"}}); ce(v); return {v} })
  out["C16 inside"] = run(() => { const v = mount("one\ntwo\nthree", [], {anchor: 4})
    cs(v); tu(v, 4, 4, "x", 5); v.dispatch({changes: {from: 5, to: 6, insert: "!"}}); ce(v); return {v} })
  out["C17 elsewhere"] = run(() => { const v = mount("one\ntwo\nthree", [], {anchor: 4})
    cs(v); tu(v, 4, 4, "x", 5); tu(v, 4, 5, "xy", 6); v.dispatch({changes: {from: 1, to: 2, insert: "!"}})
    const ctxAfterDispatch = ec(v).editContext.text; tu(v, 4, 6, "xyz", 7); ce(v); return {v, extra: {ctxAfterDispatch}} })
  out["C18 movedToNewLine"] = run(() => { const v = mount("one\ntwo three", [wordHighlighter], {anchor: 13})
    cs(v); tu(v, 13, 13, "x", 14); tu(v, 13, 14, "xy", 15); v.dispatch({changes: {from: 4, insert: "\n"}})
    const ctxAfterDispatch = ec(v).editContext.text; tu(v, 13, 15, "xyz", 16); ce(v); return {v, extra: {ctxAfterDispatch}} })
  out["C19 breakInFront"] = run(() => { const v = mount("one two three", [wordHighlighter], {anchor: 13})
    cs(v); tu(v, 13, 13, "x", 14); tu(v, 13, 14, "xy", 15); v.dispatch({changes: {from: 8, insert: "\n"}})
    tu(v, 13, 15, "xyz", 16); ce(v); return {v} })
  out["C20 beforeWidget"] = run(() => {
    const widget = new class extends WidgetType { toDOM() { let d = document.createElement("div"); d.textContent = "---"; return d } }
    const v = mount("abcd", [deco([Decoration.widget({widget, side: 1}).range(2)])], {anchor: 2})
    cs(v); tu(v, 2, 2, "p", 3); tu(v, 2, 3, "pq", 4); tu(v, 2, 4, "pqr", 5); ce(v); return {v} })
  out["C21 breakAtEnd"] = run(() => { const v = mount("one two three", [wordHighlighter], {anchor: 7})
    cs(v); tu(v, 7, 7, "o", 8); v.dispatch({changes: {from: 8, insert: "\n"}}); ce(v); return {v} })
  out["C22 wrapper"] = run(() => { const v = mount("one two", [wordHighlighter], {anchor: 3})
    cs(v); tu(v, 3, 3, "1", 4); tu(v, 3, 4, "12", 5); ce(v); return {v} })
  out["C24 newlineImmediatelyInFront"] = run(() => { const v = mount("one\ntwo three", [wordHighlighter], {anchor: 13})
    cs(v); tu(v, 13, 13, "x", 14); tu(v, 13, 14, "xy", 15); v.dispatch({changes: {from: 7, to: 8, insert: "\n"}})
    tu(v, 13, 15, "xyz", 16); ce(v); return {v} })
  out["C25 rapid"] = run(() => { const v = mount("one\ntwo", [], {anchor: 3})
    cs(v); tu(v, 3, 3, "!", 4); ce(v); tu(v, 3, 4, "!!", 5)
    tu(v, 9, 9, "", 9) // the cursor moved to the end of "two": an update that changes nothing, carrying the selection
    cs(v); tu(v, 9, 9, ".", 10); const during = v.composing; ce(v); return {v, extra: {during}} })
  for (const focus of [true, false]) {
    const f = focus ? "" : " unfocused"
    out["C26 secondaryCursors" + f] = run(() => { const v = mount("one\ntwo", [multi], EditorSelection.create([EditorSelection.cursor(3), EditorSelection.cursor(7)], 0), true, focus)
      cs(v); tu(v, 3, 3, "·", 4); tu(v, 3, 4, "-", 4); tu(v, 3, 4, "→", 4); ce(v); return {v} })
    out["C27 secondaryBeforeCursor" + f] = run(() => { const v = mount("one\ntwo", [multi], EditorSelection.create([EditorSelection.cursor(3), EditorSelection.cursor(7)], 0), true, focus)
      cs(v); tu(v, 3, 3, "X", 4); tu(v, 3, 4, "XY", 5); tu(v, 3, 4, "Z", 4); ce(v); return {v} })
    out["C28 singleNode" + f] = run(() => { const v = mount("onetwo", [multi], EditorSelection.create([EditorSelection.cursor(3), EditorSelection.cursor(6)], 0), true, focus)
      cs(v); tu(v, 3, 3, "X", 4); tu(v, 3, 4, "XY", 5); ce(v); return {v} })
  }
  out["C29 mergingSpans"] = run(() => {
    const field = StateField.define<DecorationSet>({
      create: () => Decoration.set([Decoration.mark({class: "a"}).range(0, 1), Decoration.mark({class: "b"}).range(1, 6)]),
      update(d, u) { return d.map(u.changes) }, provide: f => EditorView.decorations.from(f)})
    const v = mount("(hello)", [field], {anchor: 1, head: 6})
    cs(v); tu(v, 1, 6, "a", 2); tu(v, 1, 2, "a b", 2, 4); tu(v, 1, 4, "阿波", 3); ce(v); return {v} })
  out["C30 extendingNodes"] = run(() => { const v = mount("x .a.", [wordHighlighter], {anchor: 5})
    cs(v); tu(v, 5, 5, ".", 6); ce(v); return {v, extra: {textContent: v.contentDOM.textContent}} })

  // webtest-domchange (desktop: android false; one update each).
  out["D01 textChange"] = run(() => { const v = mount("foo\nbar", [], undefined, false, false); tu(v, 0, 3, "froo", 2); return {v} })
  out["D05 ambiguousBackspace"] = run(() => { const v = mount("foo", [], {anchor: 2}, false, false); tu(v, 0, 3, "fo", 1); return {v} })
  out["D05 ambiguousBackspace contextCursorAt2"] = run(() => { const v = mount("foo", [], {anchor: 2}, false, false); tu(v, 0, 3, "fo", 2); return {v} })
  out["D07 prefix"] = run(() => { const v = mount("foo\nbar", [], {anchor: 0, head: 7}, false, false); tu(v, 0, 7, "f", 1); return {v} })
  out["D08 suffix"] = run(() => { const v = mount("foo\nbar", [], {anchor: 0, head: 7}, false, false); tu(v, 0, 7, "r", 1); return {v} })
  out["D09 prefixAndMore"] = run(() => { const v = mount("foo\nbar", [], {anchor: 0, head: 7}, false, false); tu(v, 0, 7, "fa", 2); return {v} })
  out["D10 suffixAndMore"] = run(() => { const v = mount("foo\nbar", [], {anchor: 0, head: 7}, false, false); tu(v, 0, 7, "br", 2); return {v} })
  out["D11 prefixAndSuffix"] = run(() => { const v = mount("foo\nbar", [], {anchor: 1, head: 6}, false, false); tu(v, 0, 7, "fo--ar", 4); return {v} })
  out["D13 deleteFirstLine"] = run(() => { const v = mount("foo\nbar\n\nbaz", [], undefined, false, false); tu(v, 0, 12, "bar\n\nbaz", 0); return {v} })
  out["D14 deleteLineBeforeEmpty"] = run(() => { const v = mount("foo\nbar\n\nbaz", [], undefined, false, false); tu(v, 0, 12, "foo\n\nbaz", 4); return {v} })
  out["D21 inputHandler"] = run(() => {
    let v!: EditorView
    v = mount("abc", [EditorView.inputHandler.of((_v, from, to, insert) => { v.dispatch({changes: {from, to, insert: insert.toUpperCase()}}); return true })], undefined, false, false)
    tu(v, 3, 3, "d", 4); return {v} })
  out["D22 readOnly"] = run(() => { const v = mount("abc", [EditorState.readOnly.of(true)], undefined, false, false); tu(v, 2, 3, "x", 3)
    return {v, extra: {textContent: v.contentDOM.textContent}} })
  out["D23 crlf cursorAt0"] = run(() => { const v = mount("abc", [], undefined, false, false); tu(v, 0, 3, "ab\r\nc", 4); return {v} })
  out["D23 crlf cursorAt2"] = run(() => { const v = mount("abc", [], {anchor: 2}, false, false); tu(v, 0, 3, "ab\r\nc", 4); return {v} })
  out["D23 crlf narrowAt2"] = run(() => { const v = mount("abc", [], {anchor: 2}, false, false); tu(v, 2, 2, "\r\n", 4); return {v} })
  out["D24 crlfSeparator cursorAt0"] = run(() => { const v = mount("abc", [EditorState.lineSeparator.of("\r\n")], undefined, false, false); tu(v, 0, 3, "ab\r\nc", 4); return {v} })
  out["D24 crlfSeparator cursorAt2"] = run(() => { const v = mount("abc", [EditorState.lineSeparator.of("\r\n")], {anchor: 2}, false, false); tu(v, 0, 3, "ab\r\nc", 4); return {v} })

  B.android = saved
  return out
}
