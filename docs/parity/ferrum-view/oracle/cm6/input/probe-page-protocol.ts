// Page probe of the input chunk's S2 (a) run, part 3 (docs/parity/ferrum-view/cards/spec-auditor.md "input (a), part 3"):
// the text-input protocol as cm6's EditContext path receives it (EditContextManager's handlers,
// mirrors/cm6/view/src/domobserver.ts:577-678) and what it reaches: applyDOMChangeInner, applyDefaultInsert, findDiff,
// sameSelPos (mirrors/cm6/view/src/domchange.ts:179-339), the inputHandler facet and the composition counter.
// cm6 builds an EditContextManager only on Android with window.EditContext (domobserver.ts:87-93); the page is a linux
// page, so the probe sets the `android` flag of cm6's browser module (an object, read at each use) to true before it
// creates a view, then sets `android` (and `mac`) to the value a case states before calling a handler. The handlers are
// called directly with event-shaped objects: {updateRangeStart, updateRangeEnd, text, selectionStart, selectionEnd} for
// textupdate (context offsets; the window covers the whole document in every case here, since each document is shorter
// than 10,000 code units around the head, domobserver.ts:733-737, so context offsets equal document offsets),
// {rangeStart, rangeEnd} for characterboundsupdate, {getTextFormats()} for textformatupdate. Linux page, focus emulated,
// the editor at the page's top left, 600 by 400.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/input/probe-page-protocol.ts
import {EditorView, Decoration, ViewPlugin} from "@codemirror/view"
import {EditorState, EditorSelection, Transaction, RangeSet, Prec} from "@codemirror/state"
import browser from "../../../../../../.harness/view/cm6/view/src/browser"
import {setEditContextFormatting} from "../../../../../../.harness/view/cm6/view/src/extension"
import {findCompositionNode} from "../../../../../../.harness/view/cm6/view/src/docview"

const B = browser as any
const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
let log: any[] = []
const listener = EditorView.updateListener.of(u => {
  for (const tr of u.transactions) log.push({
    userEvent: tr.annotation(Transaction.userEvent) ?? null,
    changes: tr.changes.empty ? null : tr.changes.toJSON(),
    selection: tr.selection ? tr.selection.toJSON() : null,
    scrollIntoView: tr.scrollIntoView,
    formatting: tr.effects.filter(e => e.is(setEditContextFormatting)).map(e => {
      const r: any[] = []
      e.value.between(0, 1e9, (from: number, to: number, d: any) => { r.push([from, to, d.spec.attributes.style]) })
      return r
    })
  })
})
const keys: string[] = []
const keyObserver = EditorView.domEventObservers({keydown: (e: KeyboardEvent) => { keys.push(e.key + ((e as any).synthetic ? ":synthetic" : "")) }})

function mount(doc: string, extensions: any[] = [], selection?: any, flags: {android?: boolean, mac?: boolean} = {}) {
  B.android = true; B.mac = false
  const v = new EditorView({state: EditorState.create({doc, extensions: [listener, keyObserver, ...extensions], selection}), parent: parent()})
  clock().advance(100)
  B.android = flags.android ?? true; B.mac = flags.mac ?? false
  log = []; keys.length = 0
  return v
}
const ec = (v: EditorView) => (v as any).observer.editContext
const tu = (v: EditorView, from: number, to: number, text: string, selectionStart: number, selectionEnd = selectionStart) => {
  try { ec(v).handlers.textupdate({updateRangeStart: from, updateRangeEnd: to, text, selectionStart, selectionEnd}); return null }
  catch (e) { return String(e) }
}
const st = (v: EditorView) => ({doc: v.state.doc.toString(), selection: v.state.selection.toJSON(),
  composing: v.inputState.composing, firstChange: v.inputState.compositionFirstChange,
  viewComposing: v.composing, viewStarted: v.compositionStarted})
const result = (v: EditorView, extra: any = {}) => { const r = {...st(v), trs: log, keys: [...keys], ...extra}; v.destroy(); return r }
const atoms = (from: number, to: number) => EditorView.atomicRanges.of(() => RangeSet.of(Decoration.replace({}).range(from, to)))
const multi = EditorState.allowMultipleSelections.of(true)

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  const savedAndroid = B.android, savedMac = B.mac

  // T.basic: an insertion at the cursor; an IME that resends the whole word (findDiff narrows it).
  {
    const v = mount("abc", [], {anchor: 3}); const err = tu(v, 3, 3, "d", 4)
    out["T.basic insert"] = result(v, {err, editContext: true})
  }
  {
    const v = mount("one two", [], {anchor: 7}); const err = tu(v, 4, 7, "twos", 8)
    out["T.basic wholeWord"] = result(v, {err})
  }
  {
    const v = mount("one two", [], {anchor: 7}); const err = tu(v, 4, 7, "tw", 6)
    out["T.basic wholeWordShorter"] = result(v, {err})
  }

  // T.noDiff: an update that changes nothing: the context's selection dispatched as "select" when it differs.
  {
    const v = mount("abc", [], {anchor: 0}); const err = tu(v, 1, 1, "", 2, 2)
    out["T.noDiff differs"] = result(v, {err})
  }
  {
    const v = mount("abc", [], {anchor: 0}); const err = tu(v, 0, 3, "abc", 3, 1)
    out["T.noDiff inverted"] = result(v, {err})
  }
  {
    const v = mount("abc", [], {anchor: 2}); const err = tu(v, 1, 2, "b", 2, 2)
    out["T.noDiff same"] = result(v, {err})
  }
  {
    const v = mount("abc", [], {anchor: 1, head: 2}); const err = tu(v, 1, 2, "b", 2, 1)
    out["T.noDiff sameRangeReversed"] = result(v, {err})
  }

  // T.prefer: deletions prefer the main selection's from with side "end", insertions its to.
  {
    const v = mount("aaa", [], {anchor: 2}); const err = tu(v, 0, 3, "aa", 1)
    out["T.prefer delete cursor2"] = result(v, {err})
  }
  {
    const v = mount("aaa", [], {anchor: 3}); const err = tu(v, 0, 3, "aa", 2)
    out["T.prefer delete cursor3"] = result(v, {err})
  }
  {
    const v = mount("aa", [], {anchor: 1}); const err = tu(v, 0, 2, "aaa", 2)
    out["T.prefer insert cursor1"] = result(v, {err})
  }
  {
    const v = mount("aa", [], {anchor: 0}); const err = tu(v, 0, 2, "aaa", 1)
    out["T.prefer insert cursor0"] = result(v, {err})
  }

  // T.handlers: the inputHandler facet.
  {
    const calls: any[] = []
    let v!: EditorView
    v = mount("abc", [
      EditorView.inputHandler.of((view, from, to, text, insert) => { calls.push(["h1", from, to, text, view === v, typeof insert]); return false }),
      EditorView.inputHandler.of((view, from, to, text) => { calls.push(["h2", from, to, text]); view.dispatch({changes: {from, to, insert: text.toUpperCase()}}); return true }),
      EditorView.inputHandler.of(() => { calls.push(["h3"]); return true }),
    ], {anchor: 3})
    const err = tu(v, 0, 3, "abcd", 4)
    out["T.handlers order"] = result(v, {err, calls})
  }
  {
    const calls: any[] = []
    const v = mount("abc", [Prec.high(EditorView.inputHandler.of(() => { calls.push("high"); return false })),
      EditorView.inputHandler.of(() => { calls.push("default"); return false })], {anchor: 3})
    const err = tu(v, 3, 3, "d", 4)
    out["T.handlers precedence"] = result(v, {err, calls})
  }
  {
    const v = mount("abc", [EditorView.inputHandler.of(() => true)], {anchor: 3})
    const err = tu(v, 3, 3, "d", 4)
    out["T.handlers swallow"] = result(v, {err})
  }
  {
    let same: any = null
    const v = mount("abc", [EditorView.inputHandler.of((view, f, t, x, insert) => { const a = insert(), b = insert(); same = a === b; return false })], {anchor: 3})
    const err = tu(v, 3, 3, "d", 4)
    out["T.handlers insertMemo"] = result(v, {err, same})
  }
  {
    // The default transaction is built from view.state when insert() is first called.
    const v = mount("abc", [EditorView.inputHandler.of((view, f, t, x, insert) => {
      view.dispatch({changes: {from: 0, insert: "X"}}); view.dispatch(insert()); return true })], {anchor: 3})
    const err = tu(v, 3, 3, "d", 4)
    out["T.handlers insertAfterDispatch"] = result(v, {err})
  }
  {
    // insert() called before another dispatch, then false: the memoized transaction no longer starts from view.state.
    const v = mount("abc", [EditorView.inputHandler.of((view, f, t, x, insert) => {
      insert(); view.dispatch({changes: {from: 0, insert: "X"}}); return false })], {anchor: 3})
    const err = tu(v, 3, 3, "d", 4)
    out["T.handlers staleInsert"] = result(v, {err})
  }
  {
    const v = mount("abc", [EditorView.inputHandler.of(() => { throw new Error("handler boom") })], {anchor: 3})
    v.dispatch({}); log = []
    const err = tu(v, 3, 3, "d", 4)
    out["T.handlers throw"] = result(v, {err})
  }
  {
    const seen: any[] = []
    const v = mount("abc", [EditorView.inputHandler.of((view, f, t, x) => { seen.push([f, t, x, view.composing, view.inputState.composing]); return false })], {anchor: 3})
    ec(v).handlers.compositionstart()
    tu(v, 3, 3, "d", 4)
    out["T.handlers composingBeforeHandler"] = result(v, {seen})
  }

  // T.compose: composition start, changes and end through the protocol.
  {
    const v = mount("abc", [], {anchor: 3})
    const steps: any[] = []
    steps.push(["start", st(v)]); ec(v).handlers.compositionstart(); steps.push(["afterStart", st(v)])
    tu(v, 3, 3, "x", 4); steps.push(["change1", st(v)])
    tu(v, 3, 4, "xy", 5); steps.push(["change2", st(v)])
    ec(v).handlers.compositionstart(); steps.push(["startAgain", st(v)])
    tu(v, 3, 5, "xyz", 6); steps.push(["change3", st(v)])
    tu(v, 3, 3, "", 6); steps.push(["emptyUpdate", st(v)])
    ec(v).handlers.compositionend(); steps.push(["end", st(v)])
    tu(v, 6, 6, "!", 7); steps.push(["after", st(v)])
    ec(v).handlers.compositionend(); steps.push(["endAgain", st(v)])
    out["T.compose sequence"] = result(v, {steps})
  }
  {
    // A composition change replacing a selection inside one line: no replaceSelection while composing.
    const v = mount("abcdef", [], {anchor: 0, head: 6})
    ec(v).handlers.compositionstart()
    const err = tu(v, 1, 4, "X", 2)
    out["T.compose overSelection"] = result(v, {err})
  }

  // T.android: the mapping of a typed line break or deletion to a key (applyDOMChangeInner, domchange.ts:193-205).
  const enterHandled = EditorView.domEventHandlers({keydown: (e: KeyboardEvent) => e.key == "Enter" || e.key == "Backspace" || e.key == "Delete"})
  for (const [name, doc, sel, args, ext, flags] of [
    ["enter unhandled", "abc", {anchor: 3}, [3, 3, "\n", 4], [], {}],
    ["enter handled", "abc", {anchor: 3}, [3, 3, "\n", 4], [enterHandled], {}],
    ["enter afterSpace", "ab ", {anchor: 3}, [2, 3, "\n", 3], [enterHandled], {}],
    ["enter overSelection", "abc", {anchor: 1, head: 3}, [1, 3, "\n", 2], [enterHandled], {}],
    ["enter awayFromCursor", "abc", {anchor: 0}, [3, 3, "\n", 0], [enterHandled], {}],
    ["enter twoChars", "abc", {anchor: 3}, [3, 3, "x\n", 5], [enterHandled], {}],
    ["enter crlf", "abc", {anchor: 3}, [3, 3, "\r\n", 5], [enterHandled], {}],
    ["enter notAndroid", "abc", {anchor: 3}, [3, 3, "\n", 4], [enterHandled], {android: false}],
    ["backspace unhandled", "abc", {anchor: 3}, [2, 3, "", 2], [], {}],
    ["backspace handled", "abc", {anchor: 3}, [2, 3, "", 2], [enterHandled], {}],
    ["backspace overSelection", "abcd", {anchor: 2, head: 3}, [1, 3, "", 1], [enterHandled], {}],
    ["backspace twoChars", "abc", {anchor: 3}, [1, 3, "", 1], [enterHandled], {}],
    ["backspace notAndroid", "abc", {anchor: 3}, [2, 3, "", 2], [enterHandled], {android: false}],
    ["delete handled", "abc", {anchor: 1}, [1, 2, "", 1], [enterHandled], {}],
    ["delete unhandled", "abc", {anchor: 1}, [1, 2, "", 1], [], {}],
    ["delete overSelection", "abcd", {anchor: 1, head: 2}, [1, 3, "", 1], [enterHandled], {}],
  ] as [string, string, any, [number, number, string, number], any[], any][]) {
    const v = mount(doc, ext, sel, flags)
    const err = tu(v, ...args)
    out["T.android " + name] = result(v, {err})
  }

  // T.atomic: an insertion beside an atomic range the selection is inside (applyDefaultInsert, domchange.ts:220-229).
  for (const [name, doc, sel, args, ext] of [
    ["before", "abXYcd", {anchor: 3}, [2, 2, "z", 5], [atoms(2, 4)]],
    ["beforeNoAtoms", "abXYcd", {anchor: 3}, [2, 2, "z", 5], []],
    ["after", "abXYcd", {anchor: 3}, [4, 4, "z", 1], [atoms(2, 4)]],
    ["afterReplace", "abXYcd", {anchor: 3}, [4, 5, "Z", 1], [atoms(2, 4)]],
    ["afterNotAtEdge", "abXYcd", {anchor: 3}, [5, 5, "z", 1], [atoms(2, 4)]],
    ["beforeReplace", "abXYcd", {anchor: 3}, [1, 2, "Z", 1], [atoms(2, 4)]],
    ["afterSelection", "abcdef", {anchor: 1}, [4, 4, "z", 5], [atoms(2, 4)]],
  ] as [string, string, any, [number, number, string, number], any[]][]) {
    const v = mount(doc, ext, sel)
    const err = tu(v, ...args)
    out["T.atomic " + name] = result(v, {err})
  }

  // T.replaceSel: a change inside the main selection covering at least a third of it (domchange.ts:230-236).
  for (const [name, doc, sel, args, ext] of [
    ["inside", "abcdef", {anchor: 0, head: 6}, [1, 4, "X", 2, 2], []],
    ["tooSmall", "abcdef", {anchor: 0, head: 6}, [1, 2, "X", 2, 2], []],
    ["exactThird", "abcdef", {anchor: 0, head: 6}, [1, 3, "X", 2, 2], []],
    ["newSelNotEmpty", "abcdef", {anchor: 0, head: 6}, [1, 4, "X", 1, 2], []],
    ["newSelElsewhere", "abcdef", {anchor: 0, head: 6}, [1, 4, "X", 0, 0], []],
    ["whole", "abcdef", {anchor: 0, head: 6}, [0, 6, "X", 1, 1], []],
    ["cursor", "abcdef", {anchor: 3}, [3, 3, "X", 4, 4], []],
    ["multi", "abcdefgh", EditorSelection.create([EditorSelection.range(0, 2), EditorSelection.range(4, 6)], 0), [0, 2, "X", 1, 1], [multi]],
    ["multiInsideSecondaryShort", "abcdefgh", EditorSelection.create([EditorSelection.range(0, 3), EditorSelection.range(5, 6)], 0), [1, 3, "X", 2, 2], [multi]],
    ["lineBreak", "abcdef", {anchor: 0, head: 6}, [1, 4, "X\nY", 4, 4], []],
    ["lineBreakCRLFState", "abcdef", {anchor: 0, head: 6}, [1, 4, "X\nY", 4, 4], [EditorState.lineSeparator.of("\r\n")]],
  ] as [string, string, any, [number, number, string, number, number], any[]][]) {
    const v = mount(doc, ext, sel)
    const err = tu(v, ...args)
    out["T.replaceSel " + name] = result(v, {err})
  }

  // T.newSel: the protocol's selection when it does not fit the new document (domchange.ts:239, :273).
  {
    const v = mount("abcdef", [], {anchor: 6}); const err = tu(v, 4, 6, "", 6, 6)
    out["T.newSel beyondNewLength"] = result(v, {err})
  }
  {
    const v = mount("abcdef", [], {anchor: 6}); const err = tu(v, 4, 6, "", 4, 4)
    out["T.newSel fits"] = result(v, {err})
  }
  {
    const v = mount("abcdef", [], {anchor: 6}); const err = tu(v, 4, 6, "", 9, 9)
    out["T.newSel beyondWindow"] = result(v, {err})
  }
  {
    const v = mount("abcdef", [], {anchor: 0}); const err = tu(v, 0, 0, "Z", 0, 1)
    out["T.newSel range"] = result(v, {err})
  }

  // T.multi: a composition change copied to the other cursors (domchange.ts:241-269).
  const compNode = (v: EditorView) => { const s = v.state.selection.main; const n = findCompositionNode(v, s.head); return n && {from: n.from, to: n.to, text: n.node.nodeValue} }
  for (const [name, doc, sel, steps, ext] of [
    ["secondary", "one\ntwo", EditorSelection.create([EditorSelection.cursor(3), EditorSelection.cursor(7)], 0), [[3, 3, "·", 4], [3, 4, "-", 4], [3, 4, "→", 4]], [multi]],
    ["beforeCursor", "one\ntwo", EditorSelection.create([EditorSelection.cursor(3), EditorSelection.cursor(7)], 0), [[3, 3, "X", 4], [4, 4, "Y", 5], [3, 4, "Z", 4]], [multi]],
    ["sameLine", "onetwo", EditorSelection.create([EditorSelection.cursor(3), EditorSelection.cursor(6)], 0), [[3, 3, "X", 4], [4, 4, "Y", 5]], [multi]],
    ["textDiffers", "one\nabc", EditorSelection.create([EditorSelection.cursor(3), EditorSelection.cursor(7)], 0), [[2, 3, "E", 3]], [multi]],
    ["textSame", "one\nabe", EditorSelection.create([EditorSelection.cursor(3), EditorSelection.cursor(7)], 0), [[2, 3, "E", 3]], [multi]],
    ["far", "abcdefghijklmnop\nx", EditorSelection.create([EditorSelection.cursor(16), EditorSelection.cursor(18)], 0), [[0, 0, "Z", 1]], [multi]],
    ["within10", "abcdefghijklmnop\nx", EditorSelection.create([EditorSelection.cursor(16), EditorSelection.cursor(18)], 0), [[6, 6, "Z", 7]], [multi]],
    ["secondaryRange", "one\ntwo", EditorSelection.create([EditorSelection.cursor(3), EditorSelection.range(5, 7)], 0), [[3, 3, "X", 4]], [multi]],
    ["secondaryFirst", "one\ntwo", EditorSelection.create([EditorSelection.cursor(3), EditorSelection.cursor(7)], 1), [[7, 7, "X", 8]], [multi]],
    ["newSelBeyond", "one\ntwo", EditorSelection.create([EditorSelection.cursor(3), EditorSelection.cursor(7)], 0), [[2, 3, "", 7]], [multi]],
    ["clampZero", "one\ntwo", EditorSelection.create([EditorSelection.cursor(3), EditorSelection.cursor(7)], 1), [[7, 7, "X", 0]], [multi]],
    ["noMainSel", "onee\ntwoe", EditorSelection.create([EditorSelection.cursor(4), EditorSelection.cursor(9)], 0), [[3, 4, "", 9]], [multi]],
    ["farSecondaryRange", "abcdefghijklmnop\nxyz", EditorSelection.create([EditorSelection.cursor(16), EditorSelection.range(18, 20)], 0), [[0, 0, "Z", 1]], [multi]],
    ["notComposing", "one\ntwo", EditorSelection.create([EditorSelection.cursor(3), EditorSelection.cursor(7)], 0), [[3, 3, "X", 4]], [multi]],
  ] as [string, string, any, [number, number, string, number][], any[]][]) {
    const nodes: any[] = []
    const v = mount(doc, [...ext, EditorView.inputHandler.of(view => { nodes.push(compNode(view)); return false })], sel)
    if (name != "notComposing") ec(v).handlers.compositionstart()
    const errs = steps.map(s => tu(v, ...s))
    out["T.multi " + name] = result(v, {errs, compositionNode: nodes, focused: v.hasFocus})
  }
  {
    // The same secondary-cursor case with the DOM selection moved out of the editor: findCompositionNode finds no node,
    // so the composition range is the head's line (domchange.ts:248-249).
    const nodes: any[] = []
    const v = mount("one\ntwo", [multi, EditorView.inputHandler.of(view => { nodes.push(compNode(view)); return false })],
      EditorSelection.create([EditorSelection.cursor(3), EditorSelection.cursor(7)], 0))
    ec(v).handlers.compositionstart()
    const errs: any[] = []
    for (const s of [[3, 3, "·", 4], [3, 4, "-", 4]] as [number, number, string, number][]) {
      getSelection()!.removeAllRanges(); (v as any).observer.readSelectionRange()
      errs.push(tu(v, ...s))
    }
    out["T.multi secondaryNoDomSelection"] = result(v, {errs, compositionNode: nodes})
  }
  {
    // Line fallback: a secondary cursor on the head's line is skipped even outside the composed text node.
    const nodes: any[] = []
    const v = mount("ab cd ab", [multi, EditorView.inputHandler.of(view => { nodes.push(compNode(view)); return false })],
      EditorSelection.create([EditorSelection.cursor(2), EditorSelection.cursor(8)], 0))
    ec(v).handlers.compositionstart()
    getSelection()!.removeAllRanges(); (v as any).observer.readSelectionRange()
    const err = tu(v, 2, 2, "X", 3)
    out["T.multi sameLineNoDomSelection"] = result(v, {err, compositionNode: nodes})
  }

  // T.period: the double-space period of macOS and Android with autocorrect off (domobserver.ts:606-608).
  for (const [name, doc, sel, args, ext, flags] of [
    ["android", "ab ", {anchor: 3}, [2, 3, ". ", 4], [], {android: true}],
    ["mac", "ab ", {anchor: 3}, [2, 3, ". ", 4], [], {android: false, mac: true}],
    ["linux", "ab ", {anchor: 3}, [2, 3, ". ", 4], [], {android: false, mac: false}],
    ["autocorrectOn", "ab ", {anchor: 3}, [2, 3, ". ", 4], [EditorView.contentAttributes.of({autocorrect: "on"})], {android: true}],
    ["periodOnly", "ab ", {anchor: 3}, [2, 3, ".", 3], [], {android: true}],
    ["periodInsert", "ab", {anchor: 2}, [1, 2, "b.", 3], [], {android: true}],
    ["periodAtCursor", "ab", {anchor: 2}, [2, 2, ".", 3], [], {android: true}],
    ["notAtCursor", "ab c", {anchor: 4}, [2, 3, ". ", 4], [], {android: true}],
  ] as [string, string, any, [number, number, string, number], any[], any][]) {
    const v = mount(doc, ext, sel, flags)
    const err = tu(v, ...args)
    out["T.period " + name] = result(v, {err})
  }

  // T.crlf: line breaks in the update's text. The text is split at "\n" only (domobserver.ts:605); the selection
  // replacement path re-splits it with the state's line separator (domchange.ts:235-236, EditorState.toText).
  for (const [name, doc, sel, args, ext] of [
    ["crlfAtCursor", "abc", {anchor: 3}, [3, 3, "\r\n", 5], []],
    ["crlfElsewhere", "abc", {anchor: 3}, [3, 3, "\r\n", 0], []],
    ["loneCRAtCursor", "abc", {anchor: 3}, [3, 3, "x\ry", 6], []],
    ["loneCRElsewhere", "abc", {anchor: 3}, [3, 3, "x\ry", 0], []],
    ["u2028AtCursor", "abc", {anchor: 3}, [3, 3, "x y", 6], []],
    ["crlfSeparatorState", "abc", {anchor: 3}, [3, 3, "x\ny", 6], [EditorState.lineSeparator.of("\r\n")]],
    ["crlfSeparatorStateElsewhere", "abc", {anchor: 3}, [3, 3, "x\ny", 0], [EditorState.lineSeparator.of("\r\n")]],
  ] as [string, string, any, [number, number, string, number], any[]][]) {
    const v = mount(doc, ext, sel)
    const err = tu(v, ...args)
    const lines: string[] = []
    for (let i = 1; i <= v.state.doc.lines; i++) lines.push(v.state.doc.line(i).text)
    out["T.crlf " + name] = result(v, {err, lines})
  }

  // T.readOnly: nothing is applied; the input handlers are not called.
  {
    const calls: any[] = []
    const v = mount("abc", [EditorState.readOnly.of(true), EditorView.inputHandler.of(() => { calls.push(1); return false })], {anchor: 3})
    const err = tu(v, 3, 3, "d", 4)
    out["T.readOnly"] = result(v, {err, calls})
  }
  {
    // EditorView.editable false: cm6 detaches the context from the content (domobserver.ts:481); the handler itself
    // does not check it.
    const v = mount("abc", [EditorView.editable.of(false)], {anchor: 3})
    const attached = (v.contentDOM as any).editContext != null
    const err = tu(v, 3, 3, "d", 4)
    out["T.editableFalse"] = result(v, {err, attached})
  }

  // T.bounds: characterboundsupdate (domobserver.ts:629-638).
  for (const [name, doc, range] of [
    ["line", "abc", [0, 3]],
    ["lineBreak", "ab\ncd", [0, 5]],
    ["emptyFirst", "\nab", [0, 3]],
    ["emptyRange", "abc", [2, 2]],
    ["astral", "a\u{1F600}b", [0, 4]],
  ] as [string, string, [number, number]][]) {
    const v = mount(doc, [], {anchor: 0})
    clock().advance(50)
    const calls: any[] = []
    const ctx = ec(v).editContext
    const orig = ctx.updateCharacterBounds.bind(ctx)
    ctx.updateCharacterBounds = (start: number, rects: DOMRect[]) => { calls.push([start, rects.map(r => [r.x, r.y, r.width, r.height])]); return orig(start, rects) }
    ec(v).handlers.characterboundsupdate({rangeStart: range[0], rangeEnd: range[1]})
    out["T.bounds " + name] = result(v, {calls})
  }

  // T.format: textformatupdate (domobserver.ts:639-655).
  const fmt = (underlineStyle: string, underlineThickness: string, rangeStart: number, rangeEnd: number) => ({underlineStyle, underlineThickness, rangeStart, rangeEnd})
  for (const [name, formats] of [
    ["styles", [fmt("solid", "thin", 0, 1), fmt("Dashed", "Thick", 1, 2), fmt("Squiggle", "thin", 2, 3), fmt("Solid", "Thin", 3, 4), fmt("dotted", "thick", 4, 5), fmt("wavy", "medium", 5, 6)]],
    ["skipped", [fmt("None", "thin", 0, 1), fmt("solid", "none", 1, 2), fmt("NONE", "Thick", 2, 3), fmt("solid", "thin", 3, 3), fmt("solid", "thin", 4, 3)]],
    ["empty", []],
    ["unsorted", [fmt("solid", "thin", 3, 4), fmt("solid", "thin", 0, 1)]],
    ["overlapping", [fmt("solid", "thin", 0, 4), fmt("dashed", "thick", 2, 3)]],
    ["beyondDoc", [fmt("solid", "thin", 4, 20)]],
  ] as [string, any[]][]) {
    const v = mount("abcdefg", [], {anchor: 0})
    let err = null
    try { ec(v).handlers.textformatupdate({getTextFormats: () => formats}) } catch (e) { err = String(e) }
    const marks: any[] = []
    ;(v as any).docView.editContextFormatting.between(0, 1e9, (f: number, t: number, d: any) => { marks.push([f, t, d.spec.attributes.style]) })
    out["T.format " + name] = result(v, {err, docViewFormatting: marks})
  }
  {
    // Formatting kept across later changes: mapped by DocView, replaced by the next format update.
    const v = mount("abcdefg", [], {anchor: 0})
    ec(v).handlers.textformatupdate({getTextFormats: () => [fmt("solid", "thin", 2, 4)]})
    v.dispatch({changes: {from: 0, insert: "XY"}})
    const marks: any[] = []
    ;(v as any).docView.editContextFormatting.between(0, 1e9, (f: number, t: number, d: any) => { marks.push([f, t, d.spec.attributes.style]) })
    ec(v).handlers.textformatupdate({getTextFormats: () => []})
    const after: any[] = []
    ;(v as any).docView.editContextFormatting.between(0, 1e9, (f: number, t: number) => { after.push([f, t]) })
    const drawn = v.contentDOM.querySelectorAll("[style*=underline]").length
    out["T.format mapped"] = result(v, {mappedMarks: marks, afterEmpty: after, drawnAfterEmpty: drawn})
  }

  // T.handlersTable: the handler names and their order (domobserver.ts:585-670).
  {
    const v = mount("a", [], {anchor: 0})
    out["T.handlersTable"] = {names: Object.keys(ec(v).handlers), proto: Object.getPrototypeOf(ec(v).handlers)}
    v.destroy()
  }
  {
    B.android = false
    const v = new EditorView({state: EditorState.create({doc: "a"}), parent: parent()})
    out["T.noEditContext linux"] = {editContext: (v as any).observer.editContext}
    v.destroy()
  }

  B.android = savedAndroid; B.mac = savedMac
  return out
}
