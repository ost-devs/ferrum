// Generator of chunk `input` (ferrum-view), run "The window's rule" (docs/parity/ferrum-view/cards/spec-auditor.md "the
// window's rule: input", items 1, 4 and 5): the cases in which cm6's EditContextManager
// (mirrors/cm6/view/src/domobserver.ts:552-781) can leave the platform's copy of the window different from the document, or
// set a composition's next step on other text (the rule of docs/parity/ferrum-view/design.md §4.8); a selection the platform
// makes, with no pointer event (§4.11; mirrors/cm6/view/src/domchange.ts:38-74, :130-131, :164-173); one character deleted
// beside the cursor on Android (domchange.ts:200, :203). It appends to docs/parity/ferrum-view/fixtures/input.jsonl after
// gen-fix-5.ts's F1923 (fixtureWriter(path, false), ids from F1924); oracle/cm6/order.json runs it last. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-fix-6.ts
// With DRY=1 it prints each case's output and writes nothing (ONLY=<regular expression>: the cases whose name matches).
// Each fixture is a program of interp.ts (its header documents every op), run in a page of tools/cm6/browser.ts of its
// `platform`, each program in a fresh document and realm. A program of sections R, U, D and C reads, before its first stage
// and after each, the window, the text and the selection of the context with ec.read (a long text as its length, its ends and
// whether it equals the document's text of the window) and the state's selection, in one record {context, selection}, and logs
// each call cm6 makes on the EditContext (ec.calls) and each update (ext.updateListener), in their order.
//
// The units, their cases and the entries (lines) they reach:
//   domobserver.ts, EditContextManager
//     textupdate (:585-628)     R.before, U.before (:593); R.after, U.after (:594); U.* "nothing changed" (:598-602); D.period
//                               (:606-609, applied and refused); R.* "read-only" (:611); R.*, D.* "refused by a filter" (:618)
//     update (:717-720)         C.*, each a program's change that touches the window between two steps: the change of
//                               C.markedDeleted and C.wholeDocument touches the cursor (no drift), C.markedStartDeleted and
//                               C.atMarkedStart do not
//     revertPending (:745)      R.* (a pending change that starts or ends outside the window); D.*
//     toEditorPos, toContextPos (:768, :773)   C.* (drifted and not)
//   domchange.ts
//     DOMChange.constructor     S.drawnEdges (:52-61, both sides); S.composing (:62); S.wrapped (:64-71); S.range, S.cursor (:73)
//     applyDOMChange            S.unfocused, S.notEditable, S.same (:130); S.* (:164-173: S.atomic, S.handle with a touch,
//                               S.afterKey with a key, both sides of the 50 ms)
//     applyDOMChangeInner       K.before (:200), K.after (:203)
// Platforms: android; section S on linux, with android beside it for the simple selections and the focus, android alone for
// a composition (S.composing), and one case on gecko (S.drawnEdges). Variants: "ascii"; "astral": U+1D400 in every line of a long document, and as the first character of
// a short one (every position after it one unit right), and in section K the character deleted, U+1F600; "bmp": in section K
// the character deleted, U+00E3 or U+4E2D.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an update that changes nothing (U.* "nothing changed"); a selection named again unchanged (S.same);
//   single element / many: one cursor, two and three ranges (S.several, S.composing); one stage and seven;
//   equal and duplicate elements: the same range forward and the other way (S.same);
//   adjacent, overlapping, nested: a change exactly at the marked text's start, one over its start, one over the whole of it
//     (C.*); a range over another of the selection's (S.composing); an end inside an atomic range (S.atomic);
//   unsorted input: backward selections (S.range, S.same, S.atomic, S.drawnEdges);
//   boundaries: the drawn end and one before it (S.drawnEdges); 99 and 100 ms (S.wrapped), 0 and 50 ms (S.afterKey, S.handle);
//     a touch on the row above, on the row and below (S.wrapped); an amount of one unit and of two (K.*);
//   consumer and extreme values: a filter and a read-only state that refuse; a key binding that takes Backspace or Delete;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the first and the astral in every case, the second in section K,
//     where the length of one character decides; the window's units and a selection's positions do not tell a BMP character
//     from an ASCII one, nor a lone CR or U+2028 from a letter; CRLF is gen-fix-5.ts's (R.separator);
//   100 times the typical size: 29999 units, a selection of 13000.
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1924
const DRY = !!process.env.DRY
const ONLY = process.env.ONLY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-fix-5.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const rec = (o: any) => op("record", {of: o})
const lbl = (text: string) => op("array.push", {of: $("log"), value: op("label", {text})})
const sels = (ranges: number[][], main = 0) => op("selection.make", {ranges, main})
const listener = () => op("ext.updateListener", {log: $("log"), name: "L", show: ["changes", "selection", "userEvent"]})
const filter = (act: string) => op("ext.transactionFilter", {act})
const dispatch = (...specs: any[]) => op("view.dispatch", {view: V, specs})
const change = (...changes: any[]) => dispatch({changes})
const tu = (start: number, end: number, text: any, selStart: number, selEnd?: number) =>
  op("ec.textupdate", {view: V, start, end, text, selStart, ...(selEnd !== undefined ? {selEnd} : {})})
const compose = (text: string) => op("input.compose", {text, start: text.length, end: text.length})
const type = (text: string) => op("input.text", {text})
const focus = () => op("view.focus", {view: V})
const reads = (fields: string[]) => op("ec.read", {view: V, fields})
const LONG = ["window", "selection", "textLength", "textEnds", "synced", "composing", "pending"]
const SHORT = ["window", "text", "selection", "synced", "composing", "pending"]
const ASTRAL = "\u{1D400}"
/** The variants of a long document (gen-fix-5.ts): ten units a line with its break; in "astral" the units 6 and 7 of a line
 * are a surrogate pair. */
const PADS: [string, string][] = [["ascii", "abcd"], ["astral", `x${ASTRAL}y`]]
const COUNT = 148

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engines: Record<string, any> = {}
  for (const p of ["android", "linux", "gecko"]) engines[p] = await b.stamp(p as any)
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    behaviors = behaviors.map(x => "view." + (/^(constructor|update|applyEdits|revertPending|setSelection|toEditorPos|toContextPos|composing|pendingContextChange|reset)[.]/.test(x) ? "EditContextManager." : "") + x)
    if (!DRY) for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-fix-6: unknown behavior " + x)
    const platform = extra.platform ?? "android"
    const input = {steps, out, case: name, ...extra, platform, engine: engines[platform]}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    n++
    if (DRY) { if (!ONLY || new RegExp(ONLY).test(name)) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", extra.note ?? "", JSON.stringify(r)))) }
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
  }
  type Stage = [string, ...any[]]
  /** One program of item 1 (gen-fix-5.ts, P): the view over `doc` with the selection, then each stage's steps; before the
   * first and after each, what the manager holds (`fields` of ec.read) and the state's selection, in one record. `log`: a
   * label before each stage, then what cm6 orders the platform (ec.calls) and the updates (ext.updateListener). */
  const P = (behaviors: string[], name: string, doc: any, selection: any, stages: Stage[], opt: any = {}) => {
    const {ext = [], fields = SHORT, focused, ...extra} = opt
    const look = (as: string) => st(as, rec({context: reads(fields), selection: op("view.selection", {view: V})}))
    const steps: any[] = [L(), st("v", op("view.create", {doc, selection, extensions: [listener(), op("ext.allowMultiple"), ...ext]})), adv(100),
      st("errors", op("page.errors")), ...(focused ? [focus()] : []), op("ec.calls", {view: V, log: $("log")}), look("s0")]
    const out: any = {start: $("s0")}
    stages.forEach(([label, ...does], i) => {
      const k = i + 1
      steps.push(lbl(label), ...does, look("s" + k))
      out[`${k} ${label}`] = $("s" + k)
    })
    steps.push(st("lines", op("view.lineTexts", {view: V})))
    F(behaviors, name, steps, {...out, ...(fields == SHORT ? {lines: $("lines")} : {}), errors: $("errors"), log: $("log")}, extra)
  }
  /** P over a numbered document of 3000 lines, for each variant. */
  const N = (behaviors: string[], name: string, sel: any, stages: Stage[], opt: any = {}) => {
    for (const [variant, pad] of PADS)
      P(behaviors, name, op("doc.numbered", {count: 3000, pad}), typeof sel == "number" ? {anchor: sel, head: sel} : sel, stages, {fields: LONG, variant, ...opt})
  }
  const at = (anchor: number, head = anchor) => ({anchor, head})

  // ===== R. A text typed over a selection longer than the window, refused
  for (const [note, ext] of [["read-only", op("ext.readOnly")], ["by a filter", filter("drop")]] as [string, any][]) {
    N(["revertPending.B3", "constructor.B16"], "R.before", at(2000, 15000), [["q over the selection", tu(0, 10000, "q", 1)]], {ext: [ext], note})
    N(["revertPending.B3", "constructor.B16"], "R.after", at(28000, 15000), [["q over the selection", tu(10000, 20000, "q", 10001)]], {ext: [ext], note})
  }

  // ===== U. An update that changes nothing, in such a selection, and a text typed over it
  N(["constructor.B19"], "U.before", at(2000, 15000), [["nothing changed", tu(10000, 10000, "", 0, 10000)], ["q over the selection", tu(0, 10000, "q", 1)]])
  N(["constructor.B19"], "U.after", at(28000, 15000), [["nothing changed", tu(10000, 10000, "", 20000, 10000)], ["q over the selection", tu(10000, 20000, "q", 10001)]])

  // ===== D. The period of two spaces, rewritten, and then a character
  for (const [variant, first, q] of [["ascii", "a", 0], ["astral", ASTRAL, 1]] as [string, string, number][]) {
    const stages: Stage[] = [["the period", tu(2 + q, 3 + q, ". ", 4 + q)], ["q", type("q")]]
    P(["pendingContextChange.B2", "constructor.B4"], "D.period", first + "b ", at(3 + q), stages, {variant, focused: true})
    P(["pendingContextChange.B2", "constructor.B4"], "D.period", first + "b cd", at(3 + q), stages, {variant, focused: true, note: "text after"})
    P(["pendingContextChange.B2", "constructor.B4"], "D.period", first + "b cd", at(3 + q), [stages[0]], {variant, note: "refused by a filter", ext: [filter("drop")]})
  }
  N(["pendingContextChange.B2", "constructor.B4"], "D.period", 15000, [["a space", type(" ")], ["the period", tu(10000, 10001, ". ", 10002)], ["q", type("q")]], {focused: true, note: "a long document"})

  // ===== C. A composition, and a program's change at its marked text between two of its steps
  /** The marked text 'ka' stands at p..p+2 of the document. */
  const cases: [string, string[], (p: number, len: number) => any][] = [
    ["C.markedDeleted", ["update.B8", "update.B3"], p => change({from: p, to: p + 2})],
    ["C.markedStartDeleted", ["toEditorPos.B2", "update.B1"], p => change({from: p - 1, to: p + 1})],
    ["C.atMarkedStart", ["toEditorPos.B2", "update.B1"], p => change({from: p, insert: "ZZ"})],
    ["C.wholeDocument", ["update.B8"], (_p, len) => change({from: 0, to: len, insert: "new"})],
  ]
  for (const [name, behaviors, does] of cases) {
    const stages = (p: number, len: number): Stage[] => [["compose k", compose("k")], ["compose ka", compose("ka")], ["a program's change", does(p, len + 2)],
      ["compose kan", compose("kan")], ["compose kanj", compose("kanj")], ["commit kanji", type("kanji")], ["typed after", type("!")]]
    for (const [variant, doc, p] of [["ascii", "one two", 3], ["astral", ASTRAL + "ne two", 4]] as [string, string, number][])
      P(behaviors, name, doc, at(p), stages(p, doc.length), {variant, focused: true})
    N([...behaviors, ...(name == "C.wholeDocument" ? ["update.B4"] : [])], name, 15000, stages(15000, 29999), {focused: true, note: "a long document"})
  }

  // ===== S. A selection the platform makes (design.md §4.11)
  const DOC = "hello world\nsecond line\nthird"
  const pick = (anchor: number, head = anchor) => op("page.select", {view: V, anchor, head})
  const touch = (type: string, x?: number, y?: number) => op("input.touch", {type, ...(x === undefined ? {} : {points: [{x, y}]})})
  const key = op("event.fire", {view: V, type: "keydown", init: {bubbles: true, cancelable: true, key: "F9"}, define: {keyCode: 120}})
  const idle = op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"})
  /** One program of item 4: the view with its selection (`sel`, [[anchor, head]]), focused (view.focus) unless `focused` is
   * false, `pre`, then each selection of `picks` ([anchor, head], or a step), and what comes of it: the state's selection
   * after the last and one log entry for each transaction (its selection, user event and scrollIntoView). */
  const S = (behaviors: string[], name: string, sel: number[][], picks: any[], opt: any = {}) => {
    const {main = 0, ext = [], pre = [], focused = true, doc = DOC, end = {}, platforms = ["linux"], shift = [], ...extra} = opt
    for (const platform of platforms) for (const [variant, first, q] of [["ascii", "h", 0], ["astral", ASTRAL, 1]] as [string, string, number][]) {
      const P = (p: number) => p ? p + q : 0, name_ = (e: any): any => typeof e == "function" ? e(P) : e
      const steps: any[] = [L(), st("v", op("view.create", {doc: typeof doc == "string" ? first + doc.slice(1) : doc(first), selection: sels(sel.map(r => r.map(P)), main),
        extensions: [op("ext.trLog", {log: $("log"), show: ["sel", "userEvent", "scroll"]}), op("ext.allowMultiple"), ...ext.map(name_)]})), adv(100),
        ...(focused ? [focus(), adv(300), idle, op("view.observerFlush", {view: V})] : []), ...pre.map(name_), st("before", op("copy", {of: $("log")})),
        ...picks.map(x => Array.isArray(x) ? pick(P(x[0]), P(x[1] ?? x[0])) : name_(x)),
        st("selection", op("view.selectionFull", {view: V})), st("hasFocus", op("view.hasFocus", {view: V})), st("after", op("copy", {of: $("log")}))]
      const out: any = {before: $("before"), selection: $("selection"), hasFocus: $("hasFocus"), log: $("after")}
      if (JSON.stringify(steps).includes('"input.touch"')) steps.push(touch("cancel"))  // no finger is left on the page of the next program
      for (const k of Object.keys(end)) { steps.push(st("e_" + k, name_(end[k]))); out[k] = $("e_" + k) }
      F(behaviors, name, steps, out, {variant, ...extra, ...(platform == "linux" ? {platform} : {platform})})
    }
  }
  const B1 = ["applyDOMChange.B1"], both = ["linux", "android"]
  S(B1, "S.range", [[1, 1]], [[3, 8]], {platforms: both, note: "forward"})
  S(B1, "S.range", [[1, 1]], [[14, 3]], {platforms: both, note: "backward, over a line break"})
  S(B1, "S.range", [[3, 8]], [[3, 9], [2, 9]], {platforms: both, note: "one end moved, then the other"})
  S(B1, "S.cursor", [[1, 4]], [[8]], {platforms: both})
  S(B1, "S.all", [[1, 1]], [[0, 29]], {note: "the whole document"})
  S(B1, "S.same", [[3, 8]], [[3, 8]], {note: "the main range named again"})
  S(B1, "S.same", [[3, 8]], [[3, 8]], {focused: false, ext: [op("ext.editable", {value: false})], note: "the main range, which the page did not show"})
  S(B1, "S.same", [[3, 8]], [[8, 3]], {note: "the same range the other way"})
  S(B1, "S.several", [[1, 1], [3, 5], [13, 15]], [[7, 9]], {main: 1})
  S(B1, "S.several", [[1, 1], [3, 5], [13, 15]], [[3, 5]], {main: 1, focused: false, ext: [op("ext.editable", {value: false})], note: "the main range named"})
  const tab = op("ext.contentAttributes", {attrs: {tabindex: "0"}}), off = op("ext.editable", {value: false})
  S(B1, "S.notEditable", [[1, 1]], [[3, 8], [6]], {platforms: both, ext: [off, tab], note: "with the focus"})
  S(B1, "S.notEditable", [[1, 1]], [[3, 8], [6]], {platforms: both, focused: false, ext: [off], note: "without the focus"})
  S(B1, "S.readOnly", [[1, 1]], [[3, 8]], {ext: [op("ext.readOnly")]})
  S(B1, "S.unfocused", [[1, 1]], [[3, 8]], {platforms: both, focused: false, note: "the browser gives the focus"})
  for (const [note, sel, main] of [["the focus stays away", [[1, 1]], 0], ["the focus stays away, several ranges", [[1, 1], [3, 5]], 1]] as [string, number[][], number][])
    S(B1, "S.unfocused", sel, [(P: any) => op("page.select", {view: V, anchor: P(3), head: P(8), unfocused: true}), adv(20)], {platforms: both, focused: false, main, note})
  // a composition, trusted, on an android page
  const composed = {platforms: ["android"], pre: [compose("k")], end: {composing: op("view.composing", {view: V})}}
  S(B1, "S.composing", [[5, 5], [16, 16]], [[8, 10]], {...composed, main: 0, note: "several ranges, main 0"})
  S(B1, "S.composing", [[5, 5], [16, 16]], [[10, 8]], {...composed, main: 1, note: "several ranges, main 1"})
  S(B1, "S.composing", [[5, 5], [16, 16]], [[8, 19]], {...composed, main: 0, note: "several ranges, over another"})
  S(B1, "S.composing", [[5, 5]], [[8, 10]], {...composed, note: "one range"})
  const atomic = (P: any) => op("ext.atomic", {ranges: [[P(5), P(9)]]})
  S(B1, "S.atomic", [[1, 1]], [[2, 7]], {ext: [atomic], note: "an end inside, no origin"})
  S(B1, "S.atomic", [[1, 1]], [[7]], {ext: [atomic], note: "a cursor inside, no origin"})
  S(B1, "S.atomic", [[1, 1]], [[2, 7]], {ext: [atomic], pre: [touch("start", 300, 60)], note: "an end inside, after a touch"})
  S(B1, "S.atomic", [[1, 1]], [[11, 6]], {ext: [atomic], pre: [touch("start", 300, 60)], note: "a head inside, backward, after a touch"})
  S(B1, "S.atomic", [[1, 1]], [[7]], {ext: [atomic], pre: [touch("start", 300, 60)], note: "a cursor inside, after a touch"})
  S(B1, "S.afterKey", [[1, 1]], [[3, 8]], {pre: [key], note: "at once"})
  S(B1, "S.afterKey", [[1, 1]], [[3, 8]], {pre: [key, adv(50)], note: "50 ms later"})
  S(B1, "S.handle", [[3, 8]], [[3, 9], [3, 10], touch("move", 160, 15), [3, 11], adv(50), [3, 12]], {pre: [touch("start", 86, 15)], note: "a finger down, two moves of the selection, a move of the finger, one more, and one 50 ms later"})
  // the side of a cursor: a line of 200 characters that wraps; `row` its second row's first position
  const LINE = (first: string) => first + "x".repeat(199), row = 74
  const wrap = {doc: LINE, ext: [op("ext.lineWrapping")], end: {left: (P: any) => op("view.coords", {view: V, pos: P(row), side: -1}), right: (P: any) => op("view.coords", {view: V, pos: P(row), side: 1})}}
  S(B1, "S.wrapped", [[1, 1]], [[row]], {...wrap, note: "no touch"})
  for (const [note, y] of [["on the row above", 15], ["on its row", 33], ["on the row below", 51]] as [string, number][])
    S(B1, "S.wrapped", [[1, 1]], [[row]], {...wrap, pre: [touch("start", 300, y)], note: "a touch " + note})
  for (const ms of [99, 100]) S(B1, "S.wrapped", [[1, 1]], [[row]], {...wrap, pre: [touch("start", 300, 33), adv(ms)], note: `a touch on its row, ${ms} ms before`})
  S(B1, "S.wrapped", [[1, 1]], [[row, row + 4]], {...wrap, pre: [touch("start", 300, 15)], note: "a range, after a touch on the row above"})

  // the correction of a selection that ends at the drawn part's edges (DOMChange.constructor, :47-61): 300 lines
  const E = (sel: number, picks: number[], opt: any = {}) => {
    const {pre = [], ext = [], platform = "linux", ...extra} = opt
    for (const [variant, pad] of PADS)
      F(["applyDOMChange.B2"], "S.drawnEdges", [L(), st("v", op("view.create", {doc: op("doc.numbered", {count: 300, pad}), selection: at(sel),
        extensions: [op("ext.trLog", {log: $("log"), show: ["sel", "userEvent", "scroll"]}), ...ext]})), adv(100), focus(), adv(300), idle, op("view.observerFlush", {view: V}), ...pre,
        st("viewport", op("view.viewport", {view: V})), pick(picks[0], picks[1]), st("selection", op("view.selectionFull", {view: V}))], {viewport: $("viewport"), selection: $("selection"), log: $("log")}, {variant, platform, ...extra})
  }
  E(5, [0, 359], {note: "from 0 to the drawn end"})
  E(5, [359, 0], {note: "from the drawn end to 0"})
  E(5, [0, 358], {note: "from 0 to one before the drawn end"})
  E(5, [6, 359], {note: "from after the main range"})
  E(1500, [1330, 1919], {ext: [op("ext.theme", {spec: {"&": {height: "300px"}}})], pre: [op("view.setScroll", {view: V, top: 3000}), adv(100)], note: "scrolled"})
  E(5, [0, 359], {platform: "gecko", note: "from 0 to the drawn end, in a browser that is neither Chrome nor on iOS"})

  // ===== K. One character deleted beside the cursor, on Android (domchange.ts:200, :203: what "one" counts)
  for (const [variant, ch, what] of [["bmp", "\u00e3", "an accented letter, one unit"], ["bmp", "\u4e2d", "a Chinese character, one unit"], ["astral", "\u{1F600}", "an emoji, two units"]])
    for (const [name, behavior, k, cursor] of [["K.before", "applyDOMChangeInner.B3", "Backspace", 1 + ch.length], ["K.after", "applyDOMChangeInner.B4", "Delete", 1]] as [string, string, string, number][])
      for (const taken of [true, false])
        F([behavior], name, [L(), st("v", op("view.create", {doc: `a${ch}b`, selection: at(cursor), extensions: [listener(),
          op("ext.inputHandler", {log: $("log"), name: "H", act: "pass"}),
          op("ext.handlers", {log: $("log"), kind: "observers", map: {keydown: {name: "kd", show: ["keyCode", "synthetic"]}}}),
          ...(taken ? [op("ext.keymap", {log: $("log"), key: k, name: "keymap " + k, returns: true})] : [])]})), adv(100),
          tu(1, 1 + ch.length, "", 1), st("doc", op("view.doc", {view: V})), st("selection", op("view.selection", {view: V})), st("calls", op("copy", {of: $("log")}))],
          {doc: $("doc"), selection: $("selection"), calls: $("calls")}, {variant, note: `${what}, ${taken ? "a binding takes " + k : "no binding"}`})

  await Promise.all(dry)
  await b.close()
  if (n != COUNT && !DRY) throw new Error(`gen-fix-6: ${n} fixtures, COUNT says ${COUNT}`)
  console.log(n)
}
main().catch(e => { console.error(e); process.exit(1) })
