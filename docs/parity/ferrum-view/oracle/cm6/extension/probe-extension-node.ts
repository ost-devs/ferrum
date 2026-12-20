// extension (a): the values the behaviors of raw/extension-behaviors.jsonl state for the logic of extension.ts and
// browser.ts that runs without a DOM: ChangedRange, ScrollTarget and the scrollIntoView effect, the viewPlugin facet's
// combine, getIsolatedRanges and resolveIsolates, ViewUpdate's constructor and getters (with an object standing for
// the view: the constructor reads only view.state), perLineTextDirection's combine, and the platform flags of
// browser.ts under Node (navigator.platform "Linux x86_64", no vendor). Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/extension/probe-extension-node.ts
// Prints one JSON line per labelled case: {case, value}.
import {EditorView, Decoration, ViewPlugin, Direction, __test} from "@codemirror/view"
import {EditorState, EditorSelection, ChangeSet, Text, Prec, RangeSet} from "@codemirror/state"
// not exported by the package: the same module files the package loads
import {viewPlugin, ScrollTarget, scrollIntoView, getIsolatedRanges, ViewUpdate as VU, perLineTextDirection, logException}
  from "../../../../../../.harness/view/cm6/view/src/extension"
import browser from "../../../../../../.harness/view/cm6/view/src/browser"

const {ChangedRange} = __test as any
function out(c: string, value: any) { process.stdout.write(JSON.stringify({case: c, value}) + "\n") }
const cap = (f: () => any) => { try { return f() } catch (e: any) { return {error: e.constructor.name, message: e.message} } }
const cr = (r: any) => [r.fromA, r.toA, r.fromB, r.toB]
const mk = (a: number[]) => new ChangedRange(a[0], a[1], a[2], a[3])

// --- ChangedRange.join
out("changedRange.join", [[[0, 5, 0, 3], [2, 8, 1, 10]], [[4, 4, 4, 6], [0, 1, 0, 1]], [[3, 3, 3, 3], [3, 3, 3, 3]]].map(([a, b]) => cr(mk(a).join(mk(b)))))
// --- ChangedRange.addToSet: merges ranges whose A sides touch or overlap, keeps order by A
{
  const set = () => [[0, 2, 0, 2], [5, 7, 5, 9], [10, 12, 12, 14]].map(mk)
  const cases: [string, number[]][] = [["before all", [-1, -1, -1, -1]], ["inside gap", [3, 4, 3, 4]], ["touching end of first", [2, 3, 2, 3]],
    ["touching start of second", [4, 5, 4, 5]], ["spanning two", [1, 6, 1, 8]], ["spanning all", [0, 20, 0, 20]], ["after all", [13, 15, 15, 17]],
    ["at end of last", [12, 12, 14, 14]], ["empty set", [1, 2, 3, 4]]]
  out("changedRange.addToSet", cases.map(([l, r]) => { const s = l == "empty set" ? [] : set(); const res = mk(r).addToSet(s); return [l, res.map(cr), res === s] }))
}
// --- ChangedRange.extendWithRanges
{
  const d = (a: number[][]) => a.map(mk)
  const cases: [string, number[][], number[]][] = [
    ["no ranges returns diff", [[2, 3, 2, 5]], []],
    ["no diff", [], [4, 6, 10, 12]],
    ["range before a change", [[10, 12, 10, 15]], [2, 4]],
    ["range after a change (offset +3)", [[2, 2, 2, 5]], [8, 10]],
    ["range after a deletion (offset -2)", [[2, 4, 2, 2]], [8, 10]],
    ["range overlapping a change", [[5, 6, 5, 9]], [3, 7]],
    ["range touching a change start", [[5, 6, 5, 9]], [2, 5]],
    ["range starting at change end", [[5, 6, 5, 9]], [9, 11]],
    ["range covering two changes", [[2, 3, 2, 4], [8, 9, 9, 12]], [1, 10]],
    ["adjacent ranges merge", [], [1, 3, 3, 5]],
    ["empty range", [], [4, 4]],
    ["unsorted ranges", [], [8, 9, 1, 2]],
    ["two changes, range between", [[1, 2, 1, 3], [10, 11, 11, 11]], [5, 6]],
  ]
  out("changedRange.extendWithRanges", cases.map(([l, diff, ranges]) => { const dd = d(diff); const res = ChangedRange.extendWithRanges(dd, ranges); return [l, res.map(cr), res === dd] }))
}
// --- ScrollTarget.map, clip; the effect's map
{
  const t = new ScrollTarget(EditorSelection.range(2, 5), "center", "start", 10, 20)
  const snap = new ScrollTarget(EditorSelection.cursor(4), "start", "start", -12, 30, true)
  const ch = ChangeSet.of([{from: 0, insert: "ab"}], 10)
  const del = ChangeSet.of([{from: 1, to: 6}], 10)
  const empty = ChangeSet.empty(10)
  const desc = (x: any) => ({from: x.range.from, to: x.range.to, anchor: x.range.anchor, head: x.range.head, assoc: x.range.assoc, y: x.y, x: x.x, yMargin: x.yMargin, xMargin: x.xMargin, isSnapshot: x.isSnapshot})
  out("scrollTarget.defaults", desc(t))
  out("scrollTarget.map", {insert: desc(t.map(ch)), delete: desc(t.map(del)), emptySame: t.map(empty) === t, snapshot: desc(snap.map(ch))})
  const st = (n: number) => EditorState.create({doc: "x".repeat(n)})
  out("scrollTarget.clip", {within: t.clip(st(5)) === t, beyond: desc(t.clip(st(4))), atZero: desc(t.clip(st(0))), snapshot: desc(snap.clip(st(2)))})
  const cursorAssoc = new ScrollTarget(EditorSelection.cursor(5, -1), "nearest", "nearest", 5, 5)
  out("scrollTarget.clip.cursor", desc(cursorAssoc.clip(st(3))))
  const e = scrollIntoView.of(t)
  const mapped = e.map(ch)
  out("scrollIntoView.effect.map", {mapped: mapped && desc(mapped.value), sameWhenEmpty: e.map(empty) === e, valueSameWhenEmpty: e.map(empty)!.value === t})
  // EditorView.scrollIntoView builds the target (view chunk), read here for the defaults
  const v = EditorView.scrollIntoView(3).value
  out("EditorView.scrollIntoView.defaults", desc(v))
}
// --- viewPlugin facet: one entry per plugin, the first wins
{
  const p = ViewPlugin.define((v, arg: any) => ({arg})), q = ViewPlugin.define(() => ({}))
  const facet = (ext: any) => EditorState.create({extensions: ext}).facet(viewPlugin).map((s: any) => [s.plugin === p ? "p" : s.plugin === q ? "q" : "?", s.arg === undefined ? "undefined" : s.arg])
  out("viewPlugin.combine", {
    twoArgs: facet([p.of(1), p.of(2)]), precHigh: facet([p.of(1), Prec.high(p.of(2))]), mixed: facet([q, p.of("a"), q, p.of("b")]),
    extensionAndOf: facet([(p as any).extension, p.of(3)]), none: facet([]),
  })
  const s1 = EditorState.create({extensions: [p.of(1), q]})
  const s2 = s1.update({changes: {from: 0, insert: "x"}}).state
  out("viewPlugin.facetIdentity", {sameAcrossDocChange: s1.facet(viewPlugin) === s2.facet(viewPlugin), sourceIdentity: s1.facet(viewPlugin)[0] === s2.facet(viewPlugin)[0]})
  out("viewPlugin.ids", {increasing: (q as any).id - (p as any).id})
}
// --- getIsolatedRanges / resolveIsolates (an object standing for the view: only view.state is read)
{
  const iso = (dir: any) => Decoration.mark({bidiIsolate: dir})
  const ltr = iso(Direction.LTR), rtl = iso(Direction.RTL), auto = iso(null), plain = Decoration.mark({class: "x"})
  const run = (doc: string, sets: any[], lineNo = 1) => {
    const state = EditorState.create({doc, extensions: sets.map(s => EditorView.bidiIsolatedRanges.of(s))})
    const view: any = {state}
    return getIsolatedRanges(view, state.doc.line(lineNo))
  }
  const S = (...rs: any[]) => Decoration.set(rs, true)
  const emptyFacet = EditorState.create({doc: "abc"})
  out("isolates.noFacet", {result: getIsolatedRanges({state: emptyFacet} as any, emptyFacet.doc.line(1)), sameArray: getIsolatedRanges({state: emptyFacet} as any, emptyFacet.doc.line(1)) === emptyFacet.facet(EditorView.bidiIsolatedRanges)})
  out("isolates.cases", {
    "rtl 4-10 on line 1": run("one -שלום- two", [S(rtl.range(4, 10))]),
    "ltr on line 2": run("first\nab cd ef", [S(ltr.range(9, 11))], 2),
    "auto hebrew": run("ab אב cd", [S(auto.range(2, 6))]),
    "auto latin": run("אב cd אב", [S(auto.range(2, 6))]),
    "auto neutral only": run("ab 12 -- cd", [S(auto.range(2, 9))]),
    "auto astral (surrogates read as L)": run("a 𞤀𞤁 b", [S(auto.range(2, 6))]),
    "auto arabic AL": run("a سلام b", [S(auto.range(2, 6))]),
    "plain mark (bidiIsolate undefined)": run("ab אב cd", [S(plain.range(2, 6))]),
    "nested ltr in rtl": run("0123456789", [S(rtl.range(1, 9), ltr.range(3, 6))]),
    "nested auto with inner first": run("x (abc) אב y", [S(auto.range(2, 11), ltr.range(2, 7))]),
    "auto whose text before inner is neutral and inner has latin": run(" - אאא - ", [S(auto.range(0, 9), ltr.range(3, 6))]),
    "auto all text in inner": run("אב", [S(auto.range(0, 2), rtl.range(0, 2))]),
    "two sets, same direction adjacent": run("abcdefgh", [S(rtl.range(1, 4)), S(rtl.range(4, 7))]),
    "one set, adjacent same direction": run("abcdefgh", [S(rtl.range(1, 4), rtl.range(4, 7))]),
    "adjacent different direction": run("abcdefgh", [S(rtl.range(1, 4), ltr.range(4, 7))]),
    "range across lines clipped": run("ab\ncd\nef", [S(rtl.range(1, 7))], 2),
    "empty line": run("ab\n\ncd", [S(rtl.range(0, 6))], 2),
    "function source": (() => { const state = EditorState.create({doc: "abcdef", extensions: EditorView.bidiIsolatedRanges.of((v: any) => S(rtl.range(1, 3)))}); return getIsolatedRanges({state} as any, state.doc.line(1)) })(),
    "empty set": run("abc", [Decoration.none]),
    "replace (point) decoration ignored": run("abcd", [S(Decoration.replace({bidiIsolate: Direction.RTL}).range(1, 3))]),
    "replace point between isolates": run("abcdef", [S(rtl.range(0, 2), Decoration.replace({}).range(2, 3), rtl.range(3, 5))]),
    "crlf line": run("ab\r\ncd", [S(rtl.range(0, 2))]),
  })
}
// --- perLineTextDirection combine
{
  const v = (ext: any) => EditorState.create({extensions: ext}).facet(perLineTextDirection)
  out("perLineTextDirection.combine", {none: v([]), oneFalse: v([EditorView.perLineTextDirection.of(false)]), falseTrue: v([EditorView.perLineTextDirection.of(false), EditorView.perLineTextDirection.of(true)])})
}
// --- ViewUpdate built without a DOM: the constructor reads view.state only
{
  const s0 = EditorState.create({doc: "hello world"})
  const t1 = s0.update({changes: {from: 0, to: 5, insert: "HELLO!"}})
  const t2 = t1.state.update({changes: {from: 7, to: 12}, selection: {anchor: 1}})
  const t3 = t2.state.update({})
  const view: any = {state: s0}
  const u = (VU as any).create(view, t3.state, [t1, t2, t3])
  out("viewUpdate.compose", {changes: u.changes.toJSON(), changedRanges: u.changedRanges.map(cr), startIsS0: u.startState === s0, stateIs: u.state === t3.state,
    docChanged: u.docChanged, selectionSet: u.selectionSet, empty: u.empty, flags: u.flags, viewportChanged: u.viewportChanged, geometryChanged: u.geometryChanged})
  const none = (VU as any).create(view, s0, [])
  out("viewUpdate.noTransactions", {changes: none.changes.toJSON(), changedRanges: none.changedRanges, empty: none.empty, docChanged: none.docChanged, selectionSet: none.selectionSet})
  none.flags = 2
  out("viewUpdate.flags", [1, 2, 4, 8, 16, 6, 12, 30].map(f => { none.flags = f; return [f, {focus: none.focusChanged, height: none.heightChanged, viewport: none.viewportChanged, moved: none.viewportMoved, geometry: none.geometryChanged, empty: none.empty}] }))
  const astral = EditorState.create({doc: "a😀b"})
  const ta = astral.update({changes: {from: 1, to: 3, insert: "é"}})
  const ua = (VU as any).create({state: astral}, ta.state, [ta])
  out("viewUpdate.astral", {changes: ua.changes.toJSON(), changedRanges: ua.changedRanges.map(cr)})
}
// --- browser.ts flags under Node (navigator.platform "Linux x86_64", no vendor)
out("browser.node", {...browser, navigator: {platform: (globalThis as any).navigator?.platform, userAgent: (globalThis as any).navigator?.userAgent, vendor: (globalThis as any).navigator?.vendor}})
// logException in Node without a sink: `window` is undefined
out("logException.node.noSink", cap(() => logException(EditorState.create({}), new Error("x"), "ctx")))
// a scrollIntoView effect whose target lies beyond the document, mapped through a later spec's changes
{
  const st = EditorState.create({doc: "abc"})
  out("scrollIntoView.map.beyond", cap(() => { const tr = st.update({effects: EditorView.scrollIntoView(10)}, {changes: {from: 0, insert: "x"}}); return tr.effects.map(e => e.value.range.from) }))
  out("scrollIntoView.map.within", cap(() => { const tr = st.update({effects: EditorView.scrollIntoView(3)}, {changes: {from: 0, insert: "x"}}); return tr.effects.map(e => e.value.range.from) }))
}
