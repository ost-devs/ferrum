// Generator of chunk `input` (ferrum-view), S4 survivors, part 7 (docs/parity/ferrum-view/cards/spec-auditor.md "input
// part 7, survivors: domobserver.ts EditContextManager.constructor"): the cases that tell apart the forced outcomes of
// T8's mutants that no earlier fixture killed in the EditContext handlers (mirrors/cm6/view/src/domobserver.ts:585-677;
// rows of docs/parity/ferrum-view/raw/input-mutants.jsonl named beside each case). It appends to
// docs/parity/ferrum-view/fixtures/input.jsonl after gen-mut-6.ts's F1166 (fixtureWriter(path, false), ids from
// F1167); oracle/cm6/order.json runs it after gen-mut-6.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-mut-7.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op; this part adds browser.set and
// page.rootSelectionNull), run in the android page of tools/cm6/browser.ts, where each view gets an EditContextManager
// (mirrors/cm6/view/src/domobserver.ts:87-90), each program in a fresh document and realm. The text updates, composition
// events and the selection-bounds measure reach the manager through the ec.* ops; an exception that leaves one of its
// listeners is read from the page's report of uncaught errors (page.errors), one that a measure throws from the view's
// exception sink (ext.exceptionSink: EditorView.measure catches it, mirrors/cm6/view/src/editorview.ts:465-467).
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
// Cases: E7.preferInsertRange (an ambiguous insertion with a range selected), E7.preferDeleteRange (an ambiguous deletion
// with a range selected), E7.periodMacFlag (the period rewrite under the flags mac true, android false),
// E7.periodNoFlag (the same update under neither flag), E7.noDiffNoError (an update that changes nothing, page errors
// watched), E7.appliedNoError (an update the transaction takes, page errors watched), E7.endWithoutRecord (a
// composition start and end with no text update between them, page errors watched), E7.noDomRange (a selection change
// in an unfocused view, the page holding no DOM selection range), E7.rootSelectionNull (a selection change in a view
// whose shadow root gives no selection).
// Variants: "ascii" and "astral" (one character of the document, named in each case, is U+1D400, two UTF-16 units, so
// every position after it is one more) for the cases whose updates carry positions; E7.endWithoutRecord, E7.noDomRange
// and E7.rootSelectionNull carry none that their result turns on (no position in the composition events; the measure's
// result is whether it reports or throws), and run in "ascii" only.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an update that changes nothing (E7.noDiffNoError); no DOM selection range, no selection at all
//     (E7.noDomRange, E7.rootSelectionNull); a composition with no text update (E7.endWithoutRecord);
//   single element / many: one range throughout (the handlers read the main range only);
//   equal and duplicate elements: a run of equal characters ("aaaa"), where findDiff's ends are ambiguous;
//   adjacent, overlapping, nested: the update's range covering the selected range (E7.prefer*);
//   unsorted input: not applicable (no list is read);
//   boundaries: the update starting at 0 and ending at the document's end (E7.prefer*), the change one before the head
//     (E7.period*);
//   consumer and extreme values: the operating-system flags as a surface gives them (E7.period*);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ASCII and astral variants; the others not applicable (the
//     entries of this part read positions, lengths, text equality and the "." test only);
//   100 times the typical size: not applicable (no entry of this part reads the document's size).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1167
const DRY = !!process.env.DRY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-mut-6.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const listener = () => op("ext.updateListener", {log: $("log"), name: "L", show: ["changes", "selection", "userEvent"]})
const handler = () => op("ext.inputHandler", {log: $("log"), name: "H", act: "pass"})
const textupdate = (start: number, end: number, text: string, selStart: number, selEnd?: number) =>
  op("ec.textupdate", {view: V, start, end, text, selStart, ...(selEnd == null ? {} : {selEnd})})
const finish = () => [st("doc", op("view.doc", {view: V})), st("selection", op("view.selection", {view: V})), st("calls", op("copy", {of: $("log")}))]
const OUT = {doc: $("doc"), selection: $("selection"), calls: $("calls")}
const ASTRAL = "\u{1D400}"
const COUNT = 15

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engine = await b.stamp("android")
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const B = (...xs: string[]) => xs.map(x => "view." + x)
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-mut-7: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, platform: "android", engine}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    n++
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", JSON.stringify(r))))
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
  }
  // A case in two variants: build(d, sh) gets the document maker (the astral variant puts U+1D400 before the document,
  // or in place of the character at index k) and the position shift (positions after k one more in the astral variant)
  const both = (behaviors: string[], name: string, k: number, build: (d: (s: string) => string, sh: (p: number) => number) => any[], out: any = OUT, extra: any = {}) => {
    F(behaviors, name, build(s => s, p => p), out, {variant: "ascii", ...extra})
    F(behaviors, name, build(s => s.slice(0, k) + ASTRAL + s.slice(k + 1), p => p > k ? p + 1 : p), out, {variant: "astral", ...extra})
  }

  // ===== findDiff's preferred position (domobserver.ts:596, entry 89)
  // "xaaaa" (x at 0 so that the astral variant replaces it), selection 2..4; the input method resends 1..5 as "aaaaa":
  // an insertion (the range shorter than the text) of one "a" somewhere in the run, which findDiff places at the
  // preferred position main.to (4) (row 170, entry 89 T: main.from (2) is preferred, the "a" goes in at 2)
  both(B("EditContextManager.constructor.B1", "EditContextManager.constructor.B5"), "E7.preferInsertRange", 0, (d, sh) => [
    L(), st("v", op("view.create", {doc: d("xaaaa"), selection: {anchor: sh(2), head: sh(4)}, extensions: [listener(), handler()]})),
    adv(100), textupdate(sh(1), sh(5), "aaaaa", sh(5)), ...finish()])
  // "xaaaa", selection 2..4; the input method resends 1..5 as "aaa": a deletion of one "a", which findDiff with side
  // "end" places so that it ends at the preferred position main.from (2): 1..2 deleted (row 171, entry 89 F: main.to
  // (4) is preferred, 3..4 deleted)
  both(B("EditContextManager.constructor.B1", "EditContextManager.constructor.B5"), "E7.preferDeleteRange", 0, (d, sh) => [
    L(), st("v", op("view.create", {doc: d("xaaaa"), selection: {anchor: sh(2), head: sh(4)}, extensions: [listener(), handler()]})),
    adv(100), textupdate(sh(1), sh(5), "aaa", sh(2)), ...finish()])

  // ===== The period rewrite's platform test (domobserver.ts:606, entries 96 and 97)
  // "ab ", cursor 3, autocorrect off (cm6's default content attribute); after the view is created (with its manager),
  // the flags are set to mac true, android false; the update 2..3 as ". " is rewritten to two spaces, "ab  " (row 186,
  // entry 97 R: the platform test reads android alone, false, and the document becomes "ab. ")
  both(B("EditContextManager.constructor.B4"), "E7.periodMacFlag", 0, (d, sh) => [
    L(), st("v", op("view.create", {doc: d("ab "), selection: {anchor: sh(3)}, extensions: [listener(), handler()]})),
    adv(100), op("browser.set", {mac: true, android: false}), textupdate(sh(2), sh(3), ". ", sh(4)), ...finish()])
  // the same with neither flag: no rewrite, "ab. " (row 184, entry 96 R: the platform test is dropped, and the update
  // is rewritten to "ab  ")
  both(B("EditContextManager.constructor.B4"), "E7.periodNoFlag", 0, (d, sh) => [
    L(), st("v", op("view.create", {doc: d("ab "), selection: {anchor: sh(3)}, extensions: [listener(), handler()]})),
    adv(100), op("browser.set", {mac: false, android: false}), textupdate(sh(2), sh(3), ". ", sh(4)), ...finish()])

  // ===== Exceptions leaving the handlers (domobserver.ts:601, :618, :665)
  // "abc", cursor 0; an update that changes nothing (1..1 as "") with the cursor at 2: the selection is dispatched as
  // "select" and the handler returns, no error reported (row 178, entry 93 S: the return is skipped, and reading
  // diff.from of null throws a TypeError out of the listener)
  both(B("EditContextManager.constructor.B2"), "E7.noDiffNoError", 0, (d, sh) => [
    L(), st("errors", op("page.errors")), st("v", op("view.create", {doc: d("abc"), selection: {anchor: 0}, extensions: [listener(), handler()]})),
    adv(100), textupdate(sh(1), sh(1), "", sh(2)), ...finish()], {...OUT, errors: $("errors")})
  // "ab", cursor 2; "x" inserted at 2: the transaction takes the change (EditContextManager.applyEdits clears the
  // pending change), so the revert does not run, no error reported (row 191, entry 100 T: the revert runs with no
  // pending change and throws a TypeError reading its from)
  both(B("EditContextManager.constructor.B12", "EditContextManager.constructor.B5"), "E7.appliedNoError", 0, (d, sh) => [
    L(), st("errors", op("page.errors")), st("v", op("view.create", {doc: d("ab"), selection: {anchor: sh(2)}, extensions: [listener(), handler()]})),
    adv(100), textupdate(sh(2), sh(2), "x", sh(3)), ...finish()], {...OUT, errors: $("errors")})
  // "ab", cursor 2; a composition starts and ends with no text update between them, so the manager holds no composition
  // record: the counter goes 0 then -1, no error reported (row 225, entry 118 T: the end destructures the record, null,
  // and throws a TypeError out of the listener, after the counter is set)
  F(B("EditContextManager.constructor.B10", "EditContextManager.constructor.B9"), "E7.endWithoutRecord", [
    L(), st("errors", op("page.errors")), st("v", op("view.create", {doc: "ab", selection: {anchor: 2}, extensions: [listener(), handler()]})),
    adv(100), op("ec.event", {view: V, type: "compositionstart"}),
    st("started", op("input.read", {view: V, fields: ["composing", "compositionFirstChange"]})),
    op("ec.event", {view: V, type: "compositionend"}),
    st("ended", op("input.read", {view: V, fields: ["composing", "compositionFirstChange"]})), ...finish()],
    {...OUT, errors: $("errors"), started: $("started"), ended: $("ended")}, {variant: "ascii"})

  // ===== The selection-bounds measure (domobserver.ts:675, entries 121 and 122)
  // "abc\ndef", not focused, the page holding no DOM selection range; the selection moved to 5: the measure finds no
  // range and reports nothing, nothing reaches the exception sink (rows 230, 232: entry 121 T and entry 122 L call
  // getRangeAt(0) on a selection with no range, which throws an IndexSizeError, caught by the measure and logged)
  F(B("EditContextManager.constructor.B11"), "E7.noDomRange", [
    L(), st("v", op("view.create", {doc: "abc\ndef", selection: {anchor: 0}, extensions: [op("ext.exceptionSink", {log: $("log")})]})),
    adv(100), op("ec.watch", {view: V, log: $("log")}), st("ranges", op("page.domRanges")),
    op("view.dispatch", {view: V, specs: [{selection: {anchor: 5}}]}), adv(20),
    st("calls", op("copy", {of: $("log")}))], {ranges: $("ranges"), calls: $("calls")}, {variant: "ascii"})
  // the same in a view inside a shadow root whose getSelection gives null: the measure reports nothing and nothing
  // reaches the exception sink (row 233, entry 122 R: rangeCount is read on null, a TypeError, caught and logged)
  F(B("EditContextManager.constructor.B11"), "E7.rootSelectionNull", [
    L(), st("v", op("view.createShadow", {doc: "abc\ndef", extensions: [op("ext.exceptionSink", {log: $("log")})]})),
    adv(100), op("page.rootSelectionNull", {view: V}), op("ec.watch", {view: V, log: $("log")}),
    op("view.dispatch", {view: V, specs: [{selection: {anchor: 5}}]}), adv(20),
    st("calls", op("copy", {of: $("log")}))], {calls: $("calls")}, {variant: "ascii"})

  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-mut-7: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
