// Generator of chunk `input` (ferrum-view), run "The text window" (docs/parity/ferrum-view/cards/spec-auditor.md "the
// text window: input", items 2 to 7): the slice of a long document cm6's EditContextManager
// (mirrors/cm6/view/src/domobserver.ts:552-781) keeps for the platform's input method, which Ferrum's core keeps on every
// platform (docs/parity/ferrum-view/design.md §4.8); a text typed over a line break under the separator "\r\n"; files
// dropped under another separator; a plain press on one of several cursors. It appends to
// docs/parity/ferrum-view/fixtures/input.jsonl after gen-fix-4.ts's F1713 (fixtureWriter(path, false), ids from F1714);
// oracle/cm6/order.json runs it last. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-fix-5.ts
// With DRY=1 it prints each case's output and writes nothing (ONLY=<regular expression>: the cases whose name matches).
// Each fixture is a program of interp.ts (its header documents every op), run in the android page of tools/cm6/browser.ts
// (sections D and M: linux), each program in a fresh document and realm. A program of sections W to R reads, before
// its first stage and after each, the window, the text and the selection with ec.read (a long text as its length, its
// ends and whether it equals the document's text of the window), and logs each call cm6 makes on the EditContext
// (ec.calls) and each update (ext.updateListener), in their order.
//
// The units of domobserver.ts, their cases and the entries (lines) they reach:
//   constructor (:577-671)      W.start (:580-584); C.plain, C.unrecorded, C.touching (:588, both sides); A.before, A.after
//                               (:593, :594, each operand both ways); T.clip, A.before (:612-614); P.refused (:618); C.plain,
//                               C.after (:665, :668, both sides); R.separator (:596)
//   from, to (:564, :565)       E.before, E.inside, E.after, P.typed
//   pendingContextChange (:571) P.typed (matched), P.upper (altered), P.refused (refused), P.across (dropped), R.separator and
//                               C.wordStart (left set by an exception)
//   composing (:575)            C.plain, C.after, C.stale, C.twoElsewhere
//   applyEdits (:680)           :683 E.several "across"; :686 and :687 P.typed, P.typedTwice, P.also, P.upper, P.instead (each
//                               operand); :699 E.before; :701 E.after, E.append; :702 E.across, E.size; :711 P.refused, P.across
//   update (:715)               :717-720 C.* (each operand); :723 S.*, E.across; :726 S.ranges, P.refused, S.refused; :729 T.measure
//   resetRange, reset (:733, :739)   W.start, S.*, E.across
//   revertPending (:745)        P.refused, P.upper, P.brackets, P.instead, P.prefix; C.* (while drifted)
//   setSelection (:753)         S.anchor, S.ranges, E.inside
//   rangeIsValid (:761)         S.start, S.end, S.docStart, S.docEnd, E.append (:763, :764); P.typedMany, E.size (:765)
//   toEditorPos (:768)          T.* (:771, not drifted); C.after, C.before, C.formats, C.wordStart (drifted)
//   toContextPos (:773)         W.start, S.anchor; C.after, C.before (drifted)
// Other cases: C.twoElsewhere (view.imp.099's case: two cursors, a composition, a program's change between two of its later
// steps); R.separator (view.cm6.055.d7); D.filesLines (view.handlers.drop.B3); M.onCursor (raw/input-mutants.jsonl row 635).
// Variants: "ascii"; "astral": U+1D400 in every line of a long document, and as the first character of a short one (every
// position after it one unit right). "an edge inside a pair": a document of nine-unit lines, where the window's start or
// end falls between the two units of a character.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty document (W.start); an empty transaction (S.ranges, T.measure);
//   single element / many: one cursor, two and three ranges; one change and four in a transaction; one stage and nine;
//   equal and duplicate elements: a selection sent again unchanged (S.anchor); a change equal to the platform's (P.typed);
//     a rewrite by an equal text (E.across);
//   adjacent, overlapping, nested: changes touching the window's start and end (E.before, E.after, C.edge), across them, and
//     over the whole window (E.across);
//   unsorted input: backward selections (W.start, S.anchor);
//   boundaries: heads at 10000 and 10001, 500 and 499 units from an end, 30000 and 30001 units;
//   consumer and extreme values: a pair inserted at every cursor, as closeBrackets of mirrors/cm6/autocomplete does
//     (P.brackets); Enter bound to a key (P.refused); a keyboard that takes a word's start into the composition (C.wordStart);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the first and the astral in every case; CRLF in R.separator and
//     D.filesLines; the window's units do not tell a BMP character from an ASCII one, nor a lone CR or U+2028 from a letter;
//   100 times the typical size: 29999 units, insertions of 10001.
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1714
const DRY = !!process.env.DRY
const ONLY = process.env.ONLY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-s4-3.ts and gen-fix-4.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const copy = (log = "log") => op("copy", {of: $(log)})
const rec = (o: any) => op("record", {of: o})
const lbl = (text: string) => op("array.push", {of: $("log"), value: op("label", {text})})
const sels = (ranges: number[][], main = 0) => op("selection.make", {ranges, main})
const listener = () => op("ext.updateListener", {log: $("log"), name: "L", show: ["changes", "selection", "userEvent"]})
const handler = (act: string) => op("ext.inputHandler", {log: $("log"), name: "H", act})
const filter = (act: string, also?: any[]) => op("ext.transactionFilter", {act, ...(also ? {also} : {})})
const dispatch = (...specs: any[]) => op("view.dispatch", {view: V, specs})
const change = (...changes: any[]) => dispatch({changes})
const select = (anchor: number, head = anchor) => dispatch({selection: {anchor, head}})
const tu = (start: number, end: number, text: any, selStart: number, selEnd?: number) =>
  op("ec.textupdate", {view: V, start, end, text, selStart, ...(selEnd !== undefined ? {selEnd} : {})})
const compose = (text: string) => op("input.compose", {text, start: text.length, end: text.length})
const type = (text: string) => op("input.text", {text})
const event = (type: string) => op("ec.event", {view: V, type})
const focus = () => op("view.focus", {view: V})
const reads = (fields: string[]) => op("ec.read", {view: V, fields})
const LONG = ["window", "selection", "textLength", "textEnds", "synced", "composing", "pending"]
const SHORT = ["window", "text", "selection", "synced", "composing", "pending"]
const ASTRAL = "\u{1D400}"
/** The variants of a long document: [name, what follows the five digits of each line]: ten units a line with its break. In
 * "astral" the units 6 and 7 of a line are a surrogate pair, so a window whose edge falls on a unit 7 starts or ends inside it. */
const PADS: [string, string][] = [["ascii", "abcd"], ["astral", `x${ASTRAL}y`]]
const COUNT = 210

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engines: Record<string, any> = {}
  for (const p of ["android", "linux"]) engines[p] = await b.stamp(p as any)
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const OWN = /^(from|to|pendingContextChange|composing|constructor|applyEdits|update|resetRange|reset|revertPending|setSelection|rangeIsValid|toEditorPos|toContextPos)[.]/
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    behaviors = behaviors.map(x => "view." + (OWN.test(x) ? "EditContextManager." : "") + x)
    if (!DRY) for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-fix-5: unknown behavior " + x)
    const platform = extra.platform ?? "android"
    const input = {steps, out, case: name, ...extra, platform, engine: engines[platform]}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    n++
    if (DRY) { if (!ONLY || new RegExp(ONLY).test(name)) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", extra.note ?? "", JSON.stringify(r)))) }
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
  }
  type Stage = [string, ...any[]]
  /** One program: the view over `doc` with the selection, then each stage's steps; before the first and after each, what the
   * manager holds (`fields` of ec.read) and the state's selection. `log`: a label before each stage, then what cm6
   * orders the platform (ec.calls) and the updates (ext.updateListener), in their order. */
  const P = (behaviors: string[], name: string, doc: any, selection: any, stages: Stage[], opt: any = {}) => {
    const {ext = [], fields = SHORT, focused, watch, errors, end = {}, ...extra} = opt
    const look = (as: string) => st(as, rec({context: reads(fields), selection: op("view.selection", {view: V})}))
    const steps: any[] = [L(), st("v", op("view.create", {doc, selection, extensions: [listener(), op("ext.allowMultiple"), ...ext]})), adv(100),
      ...(errors ? [st("errors", op("page.errors"))] : []), ...(focused ? [focus()] : []), ...(watch ? [op("ec.watch", {view: V, log: $("log")})] : []), op("ec.calls", {view: V, log: $("log")}), look("s0")]
    const out: any = {start: $("s0")}
    stages.forEach(([label, ...does], i) => {
      const k = i + 1
      steps.push(lbl(label), ...does, look("s" + k))
      out[`${k} ${label}`] = $("s" + k)
    })
    for (const k of Object.keys(end)) { steps.push(st("e_" + k, end[k])); out[k] = $("e_" + k) }
    F(behaviors, name, steps, {...out, ...(errors ? {errors: $("errors")} : {}), log: $("log")}, extra)
  }
  /** P over a numbered document of `count` lines, for each variant. */
  const N = (behaviors: string[], name: string, sel: any, stages: Stage[], opt: any = {}, count = 3000) => {
    for (const [variant, pad] of PADS)
      P(behaviors, name, op("doc.numbered", {count, pad}), typeof sel == "number" ? {anchor: sel, head: sel} : sel, stages, {fields: LONG, variant, ...opt})
  }
  const at = (anchor: number, head = anchor) => ({anchor, head})
  /** P over a document of 3000 lines of nine units with their break, whose units 5 and 6 are a pair in "astral": with the head
   * at 15010 the window starts at 5010, between the two units of a character, and with the head at 15008 it ends so. */
  const H = (behaviors: string[], name: string, head: number, stages: Stage[], note: string) => {
    for (const [variant, pad] of [["ascii", "abc"], ["astral", ASTRAL + "y"]])
      P(behaviors, name, op("doc.numbered", {count: 3000, pad}), at(head), stages, {fields: LONG, variant, note: "an edge inside a pair: " + note})
  }

  // ===== W. The window as the view is made
  for (const [sel, note] of [[at(0), "head 0"], [at(10000), "head 10000"], [at(10001), "head 10001"], [at(19998), "head 19998"], [at(19999), "head 19999"], [at(29999), "head at the end"],
    [at(2000, 15000), "anchor before the window"], [at(28000, 15000), "anchor after the window"], [at(16000, 15000), "backward"],
    [sels([[100, 100], [15000, 15003], [27000, 27000]], 1), "three ranges, main 1"]] as [any, string][])
    N(["constructor.B14", "resetRange.B1", "from.B1", "to.B1", "toContextPos.B1"], "W.start", sel, [], {note})
  H(["constructor.B14", "resetRange.B1"], "W.start", 15010, [], "the start")
  H(["constructor.B14", "resetRange.B1"], "W.start", 15008, [], "the end")
  P(["constructor.B14", "resetRange.B1"], "W.start", "", undefined, [], {note: "empty"})
  for (const [variant, doc, p] of [["ascii", "hello world", 5], ["astral", ASTRAL + "ello world", 6]] as [string, string, number][])
    P(["constructor.B14", "resetRange.B1"], "W.start", doc, at(p), [], {variant, note: "a short document"})

  // ===== S. The selection sent, and the window written anew when the head comes near its edge
  N(["rangeIsValid.B1", "update.B4", "update.B5", "reset.B1", "resetRange.B1"], "S.start", 15000, [["500 from the start", select(5500)], ["499 from the start", select(5499)]])
  H(["rangeIsValid.B1", "update.B4", "reset.B1", "resetRange.B1"], "S.start", 15000, [["head 5486", select(5486)], ["head 15010", select(15010)]], "written anew")
  N(["rangeIsValid.B1", "update.B4", "update.B5", "reset.B1", "resetRange.B1"], "S.end", 15000, [["500 from the end", select(24500)], ["499 from the end", select(24501)]])
  N(["rangeIsValid.B1", "update.B4", "reset.B1"], "S.docStart", 3000, [["position 0", select(0)], ["500 from the end", select(12500)], ["499 from the end", select(12501)]])
  N(["rangeIsValid.B1", "update.B4", "reset.B1"], "S.docEnd", 25000, [["the last position", select(29999)], ["500 from the start", select(15500)], ["499 from the start", select(15499)]])
  N(["setSelection.B1", "update.B5", "toContextPos.B1"], "S.anchor", 15000, [["anchor before", select(100, 15000)], ["another anchor before", select(200, 15000)], ["anchor after", select(29000, 15000)], ["backward inside", select(15010, 15005)]])
  N(["setSelection.B1", "update.B5"], "S.ranges", sels([[14000, 14000], [15000, 15000]], 1), [
    ["another range moved", dispatch(rec({selection: sels([[13000, 13010], [15000, 15000]], 1)}))], ["the other main", dispatch(rec({selection: sels([[13000, 13010], [15000, 15000]], 0)}))],
    ["no change", dispatch({})]])

  // ===== E. Edits by a program
  N(["applyEdits.B4", "to.B1", "setSelection.B1", "toContextPos.B1"], "E.inside", 15000, [["inserted after the head", change({from: 16000, insert: "ZZ"})], ["deleted before it", change({from: 14000, to: 14010})], ["replaced around it", change({from: 14985, to: 14995, insert: ASTRAL})]])
  N(["applyEdits.B4", "setSelection.B1", "toContextPos.B1"], "E.inside", sels([[14000, 14003], [15000, 15000]], 1), [["at both ranges", change({from: 14000, to: 14003, insert: "Z"}, {from: 15000, insert: ASTRAL})]], {note: "two ranges"})
  N(["applyEdits.B3", "from.B1", "to.B1"], "E.before", 15000, [["inserted", change({from: 100, insert: "ZZZ"})], ["inserted at the start", change({from: 5003, insert: "Z"})], ["deleted up to the start", change({from: 4994, to: 5004})]])
  N(["applyEdits.B3", "from.B1"], "E.before", 600, [["at position 0", change({from: 0, insert: "ZZZ"})], ["the head to the start", select(3)]], {note: "the document's start"})
  N(["applyEdits.B6", "to.B1"], "E.after", 15000, [["inserted at the end", change({from: 25000, insert: "Z"})], ["deleted from the end", change({from: 25000, to: 25010})], ["inserted after", change({from: 26000, insert: "ZZ"})]])
  for (const [note, ch] of [["the start", {from: 4995, to: 5005}], ["the end", {from: 24995, to: 25005}], ["the start, nothing longer", {from: 4995, to: 5005, insert: "0123456789"}], ["both", {from: 4000, to: 26000, insert: "Z"}]] as [string, any][])
    N(["applyEdits.B5", "update.B4", "reset.B1", "resetRange.B1"], "E.across", 15000, [["one change", change(ch)]], {note})
  H(["applyEdits.B5", "update.B4"], "E.across", 15010, [["the character there", change({from: 5009, to: 5011, insert: "Z"})]], "the start")
  H(["applyEdits.B5", "update.B4"], "E.across", 15008, [["the character there", change({from: 25007, to: 25009})]], "the end")
  H(["applyEdits.B3", "applyEdits.B4"], "E.beside", 15010, [["after that character", change({from: 5011, insert: "Z"})], ["before it", change({from: 5009, insert: "Z"})]], "the start")
  N(["applyEdits.B8", "applyEdits.B3", "applyEdits.B4", "applyEdits.B6"], "E.several", 15000, [["one transaction", change({from: 100, insert: "ABC"}, {from: 14000, to: 14005}, {from: 16000, insert: "DE"}, {from: 28000, insert: "F"})]])
  N(["applyEdits.B8", "applyEdits.B5", "update.B4"], "E.several", 15000, [["one transaction", change({from: 100, insert: "ABC"}, {from: 4995, to: 5005}, {from: 16000, insert: "DE"})]], {note: "the second across the start"})
  N(["applyEdits.B8", "applyEdits.B5", "update.B4"], "E.several", 15000, [["one transaction", change({from: 4000, insert: "ABCDEF"}, {from: 24996, to: 25004})]], {note: "the second across the end"})
  const rep = (count: number, text = "z") => op("repeat", {text, count})
  const long = (from: number, to: number, count: number) => dispatch(rec({changes: rec({from, to, insert: rep(count)})}))
  N(["applyEdits.B5", "applyEdits.B4", "rangeIsValid.B2"], "E.size", 15000, [["to 30000", long(16000, 16000, 10000)], ["one unit more", change({from: 14000, insert: "Z"})]], {note: "exactly the largest"})
  N(["applyEdits.B5", "update.B4"], "E.size", 15000, [["to 30001", long(16000, 16000, 10001)]], {note: "one more"})
  N(["applyEdits.B5", "update.B4"], "E.size", 15000, [["4000 units by 10001", long(16000, 20000, 10001)]], {note: "a replacement"})
  N(["applyEdits.B6"], "E.append", 0, [["at the document's end", change({from: 999, insert: "END"})], ["the head there", select(1002)]], {}, 100)
  N(["applyEdits.B6", "rangeIsValid.B1"], "E.append", 0, [["at the document's end", change({from: 399, insert: "END"})]], {note: "within 500"}, 40)

  // ===== P. What the platform changed itself
  N(["applyEdits.B1", "pendingContextChange.B1", "to.B1"], "P.typed", 15000, [["q", type("q")], ["an astral character", type(ASTRAL)]], {focused: true})
  N(["applyEdits.B1", "pendingContextChange.B1"], "P.typedOver", at(14990, 15000), [["q", tu(9990, 10000, "q", 9991)]])
  N(["applyEdits.B1", "applyEdits.B8", "applyEdits.B4"], "P.typedTwice", sels([[14000, 14000], [15000, 15000]], 1), [["q", tu(10000, 10000, "q", 10001)]], {note: "a cursor before"})
  N(["applyEdits.B1", "applyEdits.B8", "applyEdits.B3"], "P.typedTwice", sels([[1000, 1000], [15000, 15000]], 1), [["q", tu(10000, 10000, "q", 10001)]], {note: "a cursor before the window"})
  N(["applyEdits.B1", "applyEdits.B4"], "P.typedTwice", sels([[15000, 15000], [16000, 16000]]), [["q", tu(10000, 10000, "q", 10001)]], {note: "a cursor after"})
  N(["applyEdits.B1", "rangeIsValid.B2"], "P.typedMany", 15000, [["to 30000", tu(10000, 10000, rep(10000), 20000)]], {note: "exactly the largest"})
  N(["applyEdits.B1", "rangeIsValid.B2", "update.B4"], "P.typedMany", 15000, [["to 30001", tu(10000, 10000, rep(10001), 20001)]], {note: "one more"})
  N(["applyEdits.B5", "pendingContextChange.B1", "update.B4"], "P.across", 15000, [["q", tu(10000, 10000, "q", 10001)]], {ext: [filter("also", [{from: 4995, to: 5005}])]})
  N(["applyEdits.B7", "revertPending.B2"], "P.instead", 15000, [["q", tu(10000, 10000, "q", 10001)], ["r", tu(10000, 10000, "r", 10001)]], {ext: [filter("instead", [{from: 100, insert: "ZZZ"}])], note: "before the window"})
  for (const [variant, q] of [["ascii", 0], ["astral", 1]] as [string, number][]) {
    const S = (behaviors: string[], name: string, sel: any, stages: Stage[], opt: any = {}) =>
      P(behaviors, name, (variant == "ascii" ? "h" : ASTRAL) + "ello world", sel, stages, {variant, ...opt})
    const c = (...ps: number[]) => sels(ps.map(p => [p + q, p + q]), ps.length - 1)
    const typed = (from: number, to: number, text: string): Stage => [text == "\n" ? "a line break" : text, tu(from + q, to + q, text, from + q + text.length)]
    const span = (from: number, to: number) => at(from + q, to + q), ch = (from: number, to: number, insert = "") => ({from: from + q, to: to + q, insert})
    S(["applyEdits.B2", "revertPending.B1", "pendingContextChange.B1"], "P.upper", c(5), [typed(5, 5, "q")], {ext: [handler("upper")]})
    S(["applyEdits.B2", "revertPending.B1"], "P.upper", c(5), [typed(5, 5, "q")], {ext: [filter("upper")], note: "by a filter"})
    S(["applyEdits.B2", "revertPending.B1"], "P.upperOver", span(2, 5), [typed(2, 5, "q")], {ext: [handler("upper")]})
    S(["applyEdits.B2", "revertPending.B1"], "P.upperOver", span(6, 11), [typed(6, 11, "q")], {ext: [handler("upper")], note: "at the end"})
    S(["applyEdits.B2"], "P.instead", c(5), [typed(5, 5, "q")], {ext: [filter("instead", [ch(4, 5, "q")])], note: "another start"})
    S(["applyEdits.B2"], "P.instead", span(2, 5), [typed(2, 5, "q")], {ext: [filter("instead", [ch(2, 6, "q")])], note: "another end"})
    S(["applyEdits.B2"], "P.instead", c(5), [typed(5, 5, "q")], {ext: [filter("instead", [ch(8, 9)])], note: "after"})
    S(["applyEdits.B7", "revertPending.B2"], "P.instead", c(5), [typed(5, 5, "q"), typed(5, 5, "r")], {ext: [filter("instead", [ch(2, 2, "ZZ")])], note: "before"})
    const refused = ["revertPending.B1", "pendingContextChange.B1"]
    S(["constructor.B12", ...refused], "P.refused", c(5), [typed(5, 5, "q")], {ext: [handler("take")], note: "by a handler"})
    S(["constructor.B12", ...refused], "P.refused", span(2, 5), [typed(2, 5, "q")], {ext: [handler("take")], note: "by a handler, over a selection"})
    S(["applyEdits.B7", "update.B5", ...refused], "P.refused", span(2, 5), [typed(2, 5, "q")], {ext: [filter("drop")], note: "by a filter"})
    S(["constructor.B12", ...refused], "P.refused", span(2, 5), [typed(2, 5, "q")], {ext: [op("ext.readOnly")], note: "read-only"})
    S(["constructor.B12", ...refused], "P.refused", c(5), [typed(5, 5, "\n")], {ext: [op("ext.keymap", {log: $("log"), key: "Enter", name: "enter", returns: true})], note: "a key binding"})
    S(["applyEdits.B2", "revertPending.B1"], "P.brackets", c(5), [typed(5, 5, "(")], {ext: [handler("brackets")], note: "one cursor"})
    S(["applyEdits.B2", "revertPending.B1"], "P.brackets", sels([[5 + q, 5 + q], [11 + q, 11 + q]]), [typed(5, 5, "(")], {ext: [handler("brackets")], note: "a cursor after"})
    S(["applyEdits.B2", "revertPending.B2"], "P.brackets", c(2, 5), [typed(5, 5, "("), typed(6, 6, "x")], {ext: [handler("brackets")], note: "a cursor before"})
    S(["applyEdits.B1", "applyEdits.B8"], "P.also", c(5), [typed(5, 5, "q")], {ext: [filter("also", [ch(2, 2, "ZZ"), ch(8, 9)])]})
    S(["applyEdits.B7", "applyEdits.B3", "revertPending.B2"], "P.prefix", c(5), [typed(5, 5, "q")], {ext: [handler("prefixThenInsert")]})
  }

  // ===== A. An anchor outside the window
  N(["constructor.B16", "constructor.B17"], "A.before", at(2000, 15000), [["over the selection", tu(0, 10000, "q", 1)]])
  N(["constructor.B16"], "A.before", at(2000, 15000), [["elsewhere", tu(12000, 12003, "zz", 10000)]], {note: "an update inside"})
  N(["constructor.B16"], "A.before", at(14000, 15000), [["at the start", tu(0, 5, "QQ", 9997)]], {note: "the anchor inside"})
  N(["constructor.B16", "constructor.B17"], "A.after", at(28000, 15000), [["over the selection", tu(10000, 20000, "q", 10001)]])
  N(["constructor.B16"], "A.after", at(28000, 15000), [["elsewhere", tu(12000, 12003, "zz", 10000)]], {note: "an update inside"})
  N(["constructor.B16"], "A.after", at(16000, 15000), [["at the end", tu(19995, 20000, "QQ", 10000)]], {note: "the anchor inside"})

  // ===== T. The translations outside a composition
  N(["toEditorPos.B1", "constructor.B17"], "T.clip", 15000, [["the range past the end", tu(19995, 20100, "Q", 10000)], ["the selection past the end", tu(10000, 10000, "ab", 20100)]])
  N(["toEditorPos.B1", "constructor.B17"], "T.clip", 15000, [["a replacement", tu(10000, 10005, "ab", 20100)]], {note: "the selection past the end"})
  N(["toEditorPos.B1"], "T.formats", 15000, [["marks", op("ec.formats", {view: V, formats: [[0, 5, "solid", "thin"], [19990, 20100, "solid", "thick"]]})]], {end: {marks: op("view.editContextFormatting", {view: V})}})
  N(["toEditorPos.B1"], "T.bounds", 15000, [], {end: {bounds: op("ec.bounds", {view: V, start: 10005, end: 10012})}})
  N(["update.B6"], "T.measure", 10, [["the selection", select(3), adv(20)], ["the document", change({from: 0, insert: "ab"}), adv(20)], ["neither", dispatch({}), adv(20)], ["the width", op("page.style", {prop: "width", value: "200px"}), op("view.requestMeasure", {view: V}), adv(20)]],
    {focused: true, watch: true}, 40)

  // ===== C. Compositions (trusted, unless the case says events)
  const k: Stage[] = [["compose k", compose("k")], ["compose ka", compose("ka")]], K: Stage[] = [["compose kan", compose("kan")], ["commit kanji", type("kanji")]]
  const on = {focused: true}
  N(["constructor.B15", "constructor.B18", "composing.B1"], "C.plain", 15000, [...k, ["commit kab", type("kab")]], on)
  N(["constructor.B18", "composing.B1"], "C.plain", 15000, [...k, ["compositionend", event("compositionend")], ["again", event("compositionstart"), tu(10002, 10002, "x", 10003)]], {...on, note: "ended by the event"})
  N(["update.B1", "update.B2", "constructor.B18", "composing.B1", "toEditorPos.B2", "toContextPos.B2", "reset.B1"], "C.after", 15000, [...k, ["a change after", change({from: 16000, insert: "ZZ"})], ...K], on)
  N(["update.B1", "update.B2", "constructor.B18", "composing.B1", "toEditorPos.B2", "toContextPos.B2", "reset.B1"], "C.before", 15000,
    [...k, ["a change before", change({from: 14000, insert: "ZZ"})], ["compose kan", compose("kan")], ["another before", change({from: 13000, to: 13005, insert: "Y"})], ["outside the window", change({from: 100, insert: "XXX"})], ["compose kanj", compose("kanj")], ["commit kanji", type("kanji")], ["typed after", type("!")]], on)
  N(["update.B1", "update.B3"], "C.edge", 15000, [...k, ["at the window's start", change({from: 5000, insert: "ZZ"})], ...K], {...on, note: "inserted at the start"})
  N(["update.B1", "update.B3"], "C.edge", 15000, [...k, ["at the window's end", change({from: 25002, insert: "ZZ"})], ...K], {...on, note: "inserted at the end"})
  N(["update.B3", "applyEdits.B4", "constructor.B15"], "C.typed", 15000, [...k, ["typed elsewhere", dispatch({changes: {from: 16000, insert: "ZZ"}, userEvent: "input.type"})], ...K], on)
  N(["update.B3", "applyEdits.B4", "constructor.B15", "constructor.B18"], "C.touching", 15000, [...k, ["a change at the head", change({from: 15002, insert: "ZZ"})], ...K], on)
  N(["update.B3", "from.B1", "applyEdits.B3", "applyEdits.B6", "constructor.B18"], "C.outside", 15000, [...k, ["before the window", change({from: 100, insert: "ZZZ"})], ["after the window", change({from: 28000, insert: "ZZZ"})], ...K], on)
  N(["composing.B1", "update.B1", "toEditorPos.B2"], "C.stale", 15000, [...k, ["before the window", change({from: 100, insert: "ZZZ"})], ["inside it", change({from: 16000, insert: "YY"})], ...K], on)
  N(["update.B2", "constructor.B18"], "C.moved", 15000, [...k, ["a change after", change({from: 16000, insert: "ZZ"})], ["the head moved", select(3000)], ["compose kan", compose("kan")], ["compositionend", event("compositionend")]], on)
  N(["update.B3", "constructor.B15"], "C.unrecorded", 15000, [["compositionstart", event("compositionstart")], ["a change before", change({from: 14000, insert: "ZZ"})], ["k", tu(10002, 10002, "k", 10003)], ["compositionend", event("compositionend")]], {note: "events"})
  for (const [variant, q] of [["ascii", 0], ["astral", 1]] as [string, number][]) {
    const two = (cursors: number[], main: number) => sels(cursors.map(p => [p + q, p + q]), main)
    const S = (behaviors: string[], name: string, sel: any, stages: Stage[], opt: any = {}) =>
      P(behaviors, name, (variant == "ascii" ? "o" : ASTRAL) + "ne\ntwo\nthree\nfour", sel, stages, {variant, ...opt})
    const elsewhere: Stage = ["a program's change", change({from: 15 + q, insert: "ZZ"})]
    S(["update.B3", "constructor.B15"], "C.two", two([3, 7], 1), [...k, ...K], {...on, note: "the other cursor before"})
    S(["update.B3", "constructor.B15"], "C.two", two([3, 7], 0), [...k, ...K], {...on, note: "the other cursor after"})
    S(["composing.B1", "update.B1", "update.B2", "toEditorPos.B2"], "C.twoElsewhere", two([3, 7], 1), [...k, elsewhere, ...K], {...on, note: "the other cursor before"})
    S(["composing.B1", "update.B1", "update.B2", "toEditorPos.B2"], "C.twoElsewhere", two([3, 7], 0), [...k, elsewhere, ...K], {...on, note: "the other cursor after"})
    S(["composing.B1", "update.B1", "update.B2", "toEditorPos.B2"], "C.elsewhere", two([7], 0), [...k, elsewhere, ...K], on)
    // the keyboard takes the word's start into the composition, which the program's deletion moved out of the document
    S(["toEditorPos.B2", "constructor.B16", "pendingContextChange.B1"], "C.wordStart", two([3], 0), [["compositionstart", event("compositionstart")], ["k", tu(3 + q, 3 + q, "k", 4 + q)],
      ["a program's deletion", change({from: 0, to: 2 + q})], ["the word again", tu(0, 4 + q, "word", 4)], ["compositionend", event("compositionend")]], {note: "events", errors: true})
    S(["toEditorPos.B2"], "C.formats", two([7], 0), [["compositionstart", event("compositionstart")], ["k", tu(7 + q, 7 + q, "k", 8 + q)], ["a program's change", change({from: 1 + q, insert: "ZZ"})],
      ["marks", op("ec.formats", {view: V, formats: [[7 + q, 8 + q, "solid", "thin"]]})]], {note: "events", end: {marks: op("view.editContextFormatting", {view: V}), bounds: op("ec.bounds", {view: V, start: 7 + q, end: 8 + q})}})
  }

  // ===== R. A text typed over a line break under the separator "\r\n" (view.cm6.055.d7)
  for (const [variant, first, q] of [["ascii", "o", 0], ["astral", ASTRAL, 1]] as [string, string, number][])
    for (const [note, from, to] of [["inside", 2, 5], ["two breaks", 2, 9], ["one break, up to the end", 5, 13]] as [string, number, number][])
      P(["constructor.B1", ...(to == 13 ? ["pendingContextChange.B1"] : [])], "R.separator", first + "ne\r\ntwo\r\nthree", at(from + q, to + q), [["X", type("X")], ["Y", type("Y")]],
        {variant, note, focused: true, errors: true, ext: [op("ext.lineSeparator", {sep: "\r\n"})], end: {lines: op("view.lineTexts", {view: V})}})

  // ===== D. Files dropped under another separator (view.handlers.drop.B3)
  for (const [variant, sep, note] of [["ascii", "\r\n", "CRLF"], ["astral", "\r\n", "CRLF"], ["ascii", "|", "a bar"]] as [string, string, string][]) {
    const q = variant == "astral" ? 1 : 0, idle = op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"})
    F(["handlers.drop.B3"], "D.filesLines", [L(), st("v", op("view.create", {doc: ["one", "two"].join(sep).replace(/^o/, q ? ASTRAL : "o"), extensions: [op("ext.trLog", {log: $("log"), show: ["sel", "userEvent"]}), op("ext.lineSeparator", {sep})]})), adv(100),
      st("data", op("clip.files", {files: [{name: "a.txt", text: "A"}, {name: "b.txt", text: q ? ASTRAL : "B"}, {name: "c.txt", text: "C"}]})),
      st("pv", op("event.fire", {view: V, type: "drop", class: "DragEvent", init: rec({bubbles: true, cancelable: true, dataTransfer: $("data")}), at: op("view.pointAt", {view: V, pos: 5 + q, dx: 1})})),
      idle, idle, idle, idle, st("lines", op("view.lineTexts", {view: V}))], {prevented: $("pv"), lines: $("lines"), log: $("log")}, {variant, note, platform: "linux"})
  }

  // ===== M. A plain press on one of several cursors (raw/input-mutants.jsonl row 635)
  for (const [variant, doc, q] of [["ascii", "abcdef", 0], ["astral", ASTRAL + "bcdef", 1]] as [string, string, number][])
    F(["basicMouseSelection.B7"], "M.onCursor", [L(), st("v", op("view.create", {doc, selection: sels([[1 + q, 1 + q], [4 + q, 4 + q]]), extensions: [op("ext.trLog", {log: $("log"), show: ["sel", "userEvent"]}), op("ext.allowMultiple")]})), adv(100), op("view.focus", {view: V}), adv(60),
      st("prevented", op("event.fire", {view: V, type: "mousedown", class: "MouseEvent", target: "underPoint", at: op("view.pointAt", {view: V, pos: 4 + q}), init: {bubbles: true, cancelable: true, button: 0, buttons: 1, detail: 1}})),
      op("event.fire", {view: V, type: "mouseup", class: "MouseEvent", target: "document", at: op("view.pointAt", {view: V, pos: 4 + q}), init: {bubbles: true, cancelable: true, button: 0, buttons: 0, detail: 1}}), adv(20),
      st("selection", op("view.selectionFull", {view: V}))], {prevented: $("prevented"), selection: $("selection"), log: $("log")}, {variant, platform: "linux"})

  // ===== S, further (raw/input-mutants.jsonl, domobserver.ts:726): the platform moves its caret and a filter drops that selection
  {
    const go: Stage[] = [["a program's empty transaction", dispatch({})]], ext = [filter("still")]
    for (const [variant, q] of [["ascii", 0], ["astral", 1]] as [string, number][])
      P(["update.B7"], "S.refused", (q ? ASTRAL : "h") + "ello world", at(5 + q), [["the platform's caret", tu(5 + q, 5 + q, "", 2 + q)], ...go, ["typed there", tu(2 + q, 2 + q, "q", 3 + q)]], {variant, ext})
    N(["update.B7"], "S.refused", 15000, [["the platform's caret", tu(10000, 10000, "", 9000)], ...go, ["a program's selection", select(15001)]], {ext, note: "a long document"})
  }

  await Promise.all(dry)
  await b.close()
  if (n != COUNT && !DRY) throw new Error(`gen-fix-5: ${n} fixtures, COUNT says ${COUNT}`)
  console.log(n)
}
main().catch(e => { console.error(e); process.exit(1) })
