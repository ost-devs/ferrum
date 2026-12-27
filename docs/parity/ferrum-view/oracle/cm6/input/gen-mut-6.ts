// Generator of chunk `input` (ferrum-view), S4 survivors, part 6 (docs/parity/ferrum-view/cards/spec-auditor.md "input
// part 6, survivors: domchange.ts lines 220 to 338"): the cases that tell apart the forced outcomes of T8's mutants that
// no earlier fixture killed in applyDefaultInsert and sameSelPos (mirrors/cm6/view/src/domchange.ts:217-288, :337-339;
// rows of docs/parity/ferrum-view/raw/input-mutants.jsonl named beside each case). It appends to
// docs/parity/ferrum-view/fixtures/input.jsonl after gen-mut-5.ts's F1145 (fixtureWriter(path, false), ids from
// F1146); oracle/cm6/order.json runs it after gen-mut-5.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-mut-6.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op; this part adds none), run in the linux page
// of tools/cm6/browser.ts (the DOM path: no EditContextManager), each program in a fresh document and realm. The
// default insert is reached by internal.applyChange (applyDOMChangeInner with a change and the protocol's selection, or
// none, as the DOM path passes it); a composition is marked running by input.set composing 0, or ended by an untrusted
// compositionend (event.fire) while a DOM mutation of the program (page.appendMarker) is still pending in cm6's
// MutationObserver, which sets compositionPendingChange (mirrors/cm6/view/src/input.ts:934). The cases whose composition
// range comes from the DOM text node (findCompositionNode, mirrors/cm6/view/src/docview.ts:595-616) focus the view and
// split its line into two text nodes with a formatting mark (effect.editContextFormatting, which the view draws on the
// DOM path too: mirrors/cm6/view/src/docview.ts:154-159, :517).
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
// Cases: A.replaceFromAtomicStart (a replacement starting at the start of the atomic range holding the cursor),
// A.afterRangeEdgeInAtomic (an insertion after a non-empty selection whose end lies in an atomic range ending there),
// A.beforeRangeEdgeInAtomic (an insertion before a non-empty selection whose start lies in an atomic range starting
// there), S.newSelRangeAtInsertEnd (the protocol's new selection a range starting at the insert's end),
// C.noProtocolSelection (a composition change on several cursors with no protocol selection), C.secondaryFromMain (a
// secondary range starting at the main cursor), C.pendingAfterCompositionEnd (several cursors, the change pending after
// a compositionend), C.farAfterMain (several cursors, a composition change more than 10 after the main cursor),
// N.nodeNarrowerThanLine (several cursors, the composition's text node narrower than its line),
// N.flagFromSingleRange (a one-range composition change, then a several-cursor one between two text nodes),
// P.sameHeadOtherAnchor (sameSelPos with the same head and another anchor).
// Variants: "ascii" and "astral" (one character of the document, named in each case, is U+1D400, two UTF-16 units, so
// every position after it is one more) for every case but P.sameHeadOtherAnchor, which reads no document.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty insert is not used (each case's difference is in the selection or the copy, which an insert
//     of one unit shows); no protocol selection (C.noProtocolSelection);
//   single element / many: one range (A.*, S.*, N.flagFromSingleRange's first step) and two ranges (C.*, N.*);
//   equal and duplicate elements: two ranges sharing their from (C.secondaryFromMain); same head (P.*);
//   adjacent, overlapping, nested: a change at an atomic range's edge, a range touching a cursor, a cursor at a text
//     node's boundary (N.flagFromSingleRange);
//   unsorted input: not applicable (EditorSelection sorts its ranges);
//   boundaries: an atomic range's start and end, a cursor at position 0 (N.flagFromSingleRange), a mark's start;
//   consumer and extreme values: atomic ranges (EditorView.atomicRanges, the consumers' widgets and folds), multi-cursor
//     composition;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ASCII and astral variants; the others not applicable (the units
//     read positions, lengths and text equality only);
//   100 times the typical size: not applicable (no unit of this part reads the document's size).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1146
const DRY = !!process.env.DRY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-mut-5.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"})
const trLog = (log = "log") => op("ext.trLog", {log: $(log), show: ["sel", "userEvent", "scroll", "doc"]})
const sels = (ranges: number[][], main = 0) => op("selection.make", {ranges, main})
const apply = (from: number, to: number, text: string, sel: number[] | null, as = "r") =>
  st(as, op("internal.applyChange", {view: V, from, to, lines: text.split("\n"), sel}))
const composing = (value: number) => op("input.set", {view: V, field: "composing", value})
const finish = () => [st("s", op("view.selectionFull", {view: V})), st("d", op("view.doc", {view: V}))]
const OUT = {returned: $("r"), log: $("log"), selection: $("s"), doc: $("d")}
const ASTRAL = "\u{1D400}"
const COUNT = 21

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engine = await b.stamp("linux")
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const B = (...xs: string[]) => xs.map(x => "view." + x)
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-mut-6: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    n++
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", JSON.stringify(r))))
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
  }
  // A case in two variants: build(d, sh) gets the document maker (the astral variant replaces the character at index k
  // by U+1D400) and the position shift (positions after k one more in the astral variant)
  const both = (behaviors: string[], name: string, k: number, build: (d: (s: string) => string, sh: (p: number) => number) => any[], out: any = OUT) => {
    F(behaviors, name, build(s => s, p => p), out, {variant: "ascii"})
    F(behaviors, name, build(s => s.slice(0, k) + ASTRAL + s.slice(k + 1), p => p > k ? p + 1 : p), out, {variant: "astral"})
  }

  // ===== Atomic ranges at the selection's edge (domchange.ts:220-223)
  // "abXYcd", atomic 2..4, cursor 3; "Z" replaces 2..3 with the protocol's cursor at 1: a replacement (from != to)
  // starting before sel.from is not checked, so the protocol's cursor 1 is taken (row 56, entry 29 R: with the
  // insertion test dropped, skipAtomicRanges moves 3 to 2 == change.from and the cursor becomes 3)
  both(B("applyDefaultInsert.B1", "applyDefaultInsert.B10"), "A.replaceFromAtomicStart", 1, (d, sh) => [
    L(), st("v", op("view.create", {doc: d("abXYcd"), selection: {anchor: sh(3)}, extensions: [trLog(), op("ext.atomic", {ranges: [[sh(2), sh(4)]]})]})),
    adv(100), apply(sh(2), sh(3), "Z", [sh(1), sh(1)]), ...finish()])
  // "abXYcd", atomic 2..4, selection 1..3; "z" inserted at 4 with the protocol's cursor at 1: the change is after
  // sel.to (3), which lies in the atomic range: skipAtomicRanges(3, +1) gives 4 == change.from, so the cursor is put
  // after the insert (5) (row 59, entry 31 T: sel.from (1) is checked instead, it is in no atomic range, the protocol's
  // cursor 1 is taken)
  both(B("applyDefaultInsert.B1"), "A.afterRangeEdgeInAtomic", 0, (d, sh) => [
    L(), st("v", op("view.create", {doc: d("abXYcd"), selection: {anchor: sh(1), head: sh(3)}, extensions: [trLog(), op("ext.atomic", {ranges: [[sh(2), sh(4)]]})]})),
    adv(100), apply(sh(4), sh(4), "z", [sh(1), sh(1)]), ...finish()])
  // "abXYcd", atomic 2..4, selection 3..5; "z" inserted at 2 with the protocol's cursor at 6: an insertion before
  // sel.from (3), which lies in the atomic range: skipAtomicRanges(3, -1) gives 2 == change.from, so the cursor is put
  // after the insert (3) (row 60, entry 31 F: sel.to (5) is checked instead, the protocol's cursor 6 is taken)
  both(B("applyDefaultInsert.B1"), "A.beforeRangeEdgeInAtomic", 1, (d, sh) => [
    L(), st("v", op("view.create", {doc: d("abXYcd"), selection: {anchor: sh(3), head: sh(5)}, extensions: [trLog(), op("ext.atomic", {ranges: [[sh(2), sh(4)]]})]})),
    adv(100), apply(sh(2), sh(2), "z", [sh(6), sh(6)]), ...finish()])

  // ===== The replaceSelection test (domchange.ts:230-232)
  // "abcdef", cursor 2; "X" inserted at 2 with the protocol's selection 3..5, a range starting at the insert's end:
  // not empty, so the change is applied as given with the protocol's range (row 78, entry 40 R: with the emptiness test
  // dropped, replaceSelection gives the cursor 3)
  both(B("applyDefaultInsert.B2", "applyDefaultInsert.B10"), "S.newSelRangeAtInsertEnd", 1, (d, sh) => [
    L(), st("v", op("view.create", {doc: d("abcdef"), selection: {anchor: sh(2)}, extensions: [trLog()]})),
    adv(100), apply(sh(2), sh(2), "X", [sh(3), sh(5)]), ...finish()])

  // ===== The copy branch (domchange.ts:241-268)
  // "one\ntwo", cursors 3 and 7, composing; "→" at 3 with no protocol selection: the copy branch takes the main head's
  // line as the composition range and copies to the cursor on the other line (row 98, entry 50 R: findCompositionNode
  // is called with newSel null and the call throws a TypeError)
  both(B("applyDefaultInsert.B6", "applyDefaultInsert.B5"), "C.noProtocolSelection", 1, (d, sh) => [
    L(), st("v", op("view.create", {doc: d("one\ntwo"), selection: sels([[sh(3), sh(3)], [sh(7), sh(7)]]), extensions: [trLog(), op("ext.allowMultiple")]})),
    adv(100), composing(0), apply(sh(3), sh(3), "→", null), ...finish()])
  // "abcdefgh", the main cursor at 3 and a secondary range 3..5 (EditorSelection keeps a cursor and a range starting
  // at it apart), composing; "X" at 3 with the protocol's cursor 4: only the main range gets the change; the range
  // 3..5, whose text before it ("" ending at 5) matches but which lies in the line, keeps its text (row 103, entry 53
  // L: a range whose from alone equals the main range's is taken as the main one and the change is applied twice)
  both(B("applyDefaultInsert.B7", "applyDefaultInsert.B8"), "C.secondaryFromMain", 1, (d, sh) => [
    L(), st("v", op("view.create", {doc: d("abcdefgh"), selection: sels([[sh(3), sh(3)], [sh(3), sh(5)]]), extensions: [trLog(), op("ext.allowMultiple")]})),
    adv(100), composing(0), apply(sh(3), sh(3), "X", [sh(4), sh(4)]), ...finish()])
  // "one\ntwo", cursors 3 and 7, no composition running; a DOM mutation of the program (a marker appended to the first
  // line) is pending when an untrusted compositionend arrives: compositionPendingChange becomes true (the counter -1),
  // and "x" at 2 (one before the main cursor, so that the replaceSelection branch, which a counter below 0 allows,
  // does not take it) with the protocol's cursor 3, within 50 ms, is copied to the other cursor (at 6, one before it),
  // user event "input.type.compose" (row 93, entry 48 L: with the pending flag dropped, the change is not copied)
  both(B("applyDefaultInsert.B5", "applyDefaultInsert.B11"), "C.pendingAfterCompositionEnd", 1, (d, sh) => [
    L(), st("v", op("view.create", {doc: d("one\ntwo"), selection: sels([[sh(3), sh(3)], [sh(7), sh(7)]]), extensions: [trLog(), op("ext.allowMultiple")]})),
    adv(100), op("page.appendMarker", {view: V, line: 0}),
    op("event.fire", {view: V, type: "compositionend", class: "CompositionEvent", init: {bubbles: true}}),
    st("pending", op("input.read", {view: V, fields: ["composing", "compositionPendingChange"]})),
    apply(sh(2), sh(2), "x", [sh(3), sh(3)]), ...finish()],
    {...OUT, pending: $("pending")})
  // "a\nbcdefghijklmnopqrstuvwxyz", cursors 1 and 3, composing; "Z" at 14 with the protocol's cursor 15: the change
  // ends 13 after the main cursor, more than 10, so it is applied alone with the protocol's cursor as the main range
  // and the other cursor kept (row 89, entry 46 L: with the upper distance test dropped, the copy branch puts "Z" 13
  // after the other cursor too, at 16)
  both(B("applyDefaultInsert.B5", "applyDefaultInsert.B10"), "C.farAfterMain", 0, (d, sh) => [
    L(), st("v", op("view.create", {doc: d("a\nbcdefghijklmnopqrstuvwxyz"), selection: sels([[sh(1), sh(1)], [sh(3), sh(3)]]), extensions: [trLog(), op("ext.allowMultiple")]})),
    adv(100), composing(0), apply(sh(14), sh(14), "Z", [sh(15), sh(15)]), ...finish()])

  // ===== The composition range from the DOM text node (domchange.ts:244-249; findCompositionNode)
  // "abcd" with a formatting mark over 2..4 (the line drawn as the text nodes "ab" and "cd"), focused, cursors 1 and 4,
  // composing; "X" at 1 with the protocol's cursor 2: the composition range is the text node "ab" (1..2 after the
  // length correction), the cursor at 4 lies outside it and gets the copy (row 100, entry 51 F: with the node ignored,
  // the line 0..4 holds the cursor at 4 and it is left out)
  const marked = (d: string, mark: number[], ranges: number[][]) => [
    L(), st("v", op("view.create", {doc: d, selection: sels(ranges), extensions: [trLog(), op("ext.allowMultiple")]})),
    adv(100), op("view.dispatch", {view: V, specs: [op("record", {of: {effects: op("effect.editContextFormatting", {marks: [[mark[0], mark[1], "color: red"]]})}})]}),
    op("view.focus", {view: V}), adv(20), idle()]
  both(B("applyDefaultInsert.B6", "applyDefaultInsert.B8"), "N.nodeNarrowerThanLine", 0, (d, sh) => [
    ...marked(d("abcd"), [sh(2), sh(4)], [[sh(1), sh(1)], [sh(4), sh(4)]]),
    composing(0), apply(sh(1), sh(1), "X", [sh(2), sh(2)]), ...finish(), st("styled", op("view.styledText", {view: V}))],
    {...OUT, styled: $("styled")})
  // "abcd" with a formatting mark over 2..4, focused, one cursor at 0 (the DOM selection has a text node after it and
  // none before); composing, "Q" at 0 with the protocol's cursor 1 (one range: the copy branch is not entered);
  // composition ended (counter -1), cursors 3 (between the text nodes "Qab" and "cd") and 5 dispatched, composing
  // again; "X" at 3 with the protocol's cursor 4: findCompositionNode, never called before, takes the text node before
  // the DOM selection ("Qab", 1..3 after the correction), and the cursor at 5 gets the copy (row 92, entry 47 R: with
  // the several-ranges test dropped, the first change runs findCompositionNode, which records that it took the node
  // after the cursor (docView.lastCompositionAfterCursor); the second call then takes "cd" (4..5), which holds the
  // cursor at 5, left out)
  both(B("applyDefaultInsert.B6", "applyDefaultInsert.B5"), "N.flagFromSingleRange", 1, (d, sh) => [
    ...marked(d("abcd"), [sh(2), sh(4)], [[0, 0]]),
    composing(0), apply(0, 0, "Q", [1, 1], "r1"), composing(-1),
    op("view.dispatch", {view: V, specs: [op("record", {of: {selection: sels([[sh(2) + 1, sh(2) + 1], [sh(4) + 1, sh(4) + 1]])}})]}),
    adv(20), idle(),
    composing(0), apply(sh(2) + 1, sh(2) + 1, "X", [sh(2) + 2, sh(2) + 2]), ...finish(), st("styled", op("view.styledText", {view: V}))],
    {...OUT, returned1: $("r1"), styled: $("styled")})

  // ===== sameSelPos (domchange.ts:338)
  // the selection 0..2 (anchor 0, head 2) against the range anchor 1, head 2: the same head, another anchor: false
  // (row 156, entry 82 L: with the anchor test dropped, true)
  F(B("sameSelPos.B1"), "P.sameHeadOtherAnchor",
    [st("s", sels([[0, 2]])), st("r", op("internal.sameSelPos", {selection: $("s"), anchor: 1, head: 2}))],
    {r: $("r")})

  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-mut-6: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
