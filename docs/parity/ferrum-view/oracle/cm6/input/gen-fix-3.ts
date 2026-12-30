// Generator of chunk `input` (ferrum-view), run "input fix" (docs/parity/ferrum-view/cards/spec-auditor.md "input fix:
// input, tooltip", items 4 to 6): the composition events an extension hears and what the default of a press cm6 leaves
// unprevented does to the selection. It appends to docs/parity/ferrum-view/fixtures/input.jsonl after gen-combo-2.ts's
// F1630 (fixtureWriter(path, false), ids from F1631); oracle/cm6/order.json runs it last. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-fix-3.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op; this run adds the member "composition" of
// ext.handlers' show), run in the linux page of tools/cm6/browser.ts, each program in a fresh document and realm.
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
// Cases:
//   H.composition (view.computeHandlers.B6): the program of probe-composition-handlers.mts: a trusted composition of
//     "x", then "xy", ended by input.text, over a view (no EditContext on linux) whose extension gives an observer and
//     a handler for compositionstart, compositionupdate and compositionend, with an update listener in the same log;
//   PD.* (view.handlers.mousedown.B8), trusted presses whose default the handlers leave unprevented:
//     PD.samePlace: a press of the secondary button at the main cursor: no transaction;
//     PD.severalRanges: the same button with three ranges selected: one cursor is left;
//     PD.atomicRange: the same button inside an atomic range (origin select.pointer), and a primary press with no
//       origin inside the same range of a selection the platform does not show;
//     PD.afterKey: a key event 0, 49 and 50 ms before a primary press on a selection the platform does not show;
//     PD.afterTouch: a primary press right after a touch whose own cursor is new (a transaction, which clears the time
//       of the touch's origin) or the one before (none, so the origin select.pointer holds);
//     PD.touchWrapping: the first of these with line wrapping on, the touch below and on the line of the press;
//     PD.shiftShown: Shift and the secondary button while the platform shows a selection (a range, a backward range).
// Variants: "ascii", and "astral" (U+1D400, two UTF-16 units drawn 8 px wide like an ASCII letter, in place of the
// document's first letter: every later position is one more).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a cursor as the selection before the press (PD.samePlace, PD.atomicRange); an empty document not
//     applicable (every position is 0 there);
//   single element / many: one range and three (PD.severalRanges); two text updates in one composition;
//   equal and duplicate elements: the selection the press gives equal to the one before (PD.samePlace);
//   adjacent, overlapping, nested: a point inside an atomic range (PD.atomicRange);
//   unsorted input: a backward range (PD.shiftShown);
//   boundaries: 49 and 50 ms after the key event (PD.afterKey: domchange.ts:166 compares strictly);
//   consumer and extreme values: the composition events @codemirror/autocomplete reads
//     (mirrors/cm6/autocomplete/src/view.ts:215-225);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ASCII and U+1D400; the others not applicable (a press gives a
//     position by its point; the line break is not read);
//   100 times the typical size: not applicable (one press, one composition).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1631
const DRY = !!process.env.DRY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-fix-s2.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = () => st("log", op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"})
const trLog = () => op("ext.trLog", {log: $("log"), show: ["sel", "userEvent", "scroll"]})
const selMake = (ranges: number[][], main = 0) => op("selection.make", {ranges, main})
const ASTRAL = "\u{1D400}"
const COUNT = 28

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engine = await b.stamp("linux")
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any) => {
    for (const x of behaviors) if (!DRY && !ITEM[x]) throw new Error("gen-fix-3: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    n++
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", extra.note ?? "", JSON.stringify(r))))
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
  }

  // ===== H.composition (computeHandlers, mirrors/cm6/view/src/input.ts:300-322; observers :908-949)
  // Each entry of the log is an extension's observer ("o") or handler ("h") with [compositionStarted, composing] when it
  // runs, or the update listener's
  const types = (name: string) => Object.fromEntries(["compositionstart", "compositionupdate", "compositionend"].map(t => [t, {name, show: ["composition", "doc"]}]))
  for (const [variant, doc, at] of [["ascii", "ab", 1], ["astral", ASTRAL + "b", 2]] as [string, string, number][])
    F(["view.computeHandlers.B6"], "H.composition", [
      L(),
      st("v", op("view.create", {doc, selection: selMake([[at, at]]), extensions: [
        op("ext.handlers", {log: $("log"), kind: "observers", map: types("o")}), op("ext.handlers", {log: $("log"), kind: "handlers", map: types("h")}),
        op("ext.updateListener", {log: $("log"), name: "L", show: ["doc", "userEvent"]})]})),
      adv(100), op("view.focus", {view: V}), adv(20), idle(),
      op("array.push", {of: $("log"), value: op("label", {text: "-- x"})}),
      op("input.compose", {text: "x", start: 1, end: 1}),
      op("array.push", {of: $("log"), value: op("label", {text: "-- xy"})}),
      op("input.compose", {text: "xy", start: 2, end: 2}),
      op("array.push", {of: $("log"), value: op("label", {text: "-- end"})}),
      op("input.text", {text: "xy"}),
      st("after", op("view.composing", {view: V})),
    ], {log: $("log"), after: $("after")}, {variant})

  // ===== PD. the default of a press left unprevented (handlers.mousedown, mirrors/cm6/view/src/input.ts:617-643; the
  // observer's reading: DOMChange, mirrors/cm6/view/src/domchange.ts:39-73, applyDOMChange :164-173)
  // The view over "hello world\nsecond line\nthird" with selection `sel`; `pre` runs before the press at (x, 15), the
  // middle of line 1, whose character k starts at x 6 + 8k
  const DOC = "hello world\nsecond line\nthird"
  const press = (name: string, sel: number[][], x: number, mouse: any, pre: any[], extra: any = {}) => {
    for (const [variant, a, d] of [["ascii", "", 0], ["astral", ASTRAL, 1]] as [string, string, number][])
      F(["view.handlers.mousedown.B8"], name, [
        L(),
        st("v", op("view.create", {doc: a ? a + DOC.slice(1) : DOC, selection: selMake(sel.map(r => r.map(p => p ? p + d : 0)), extra.main ?? 0),
          extensions: [trLog(), op("ext.allowMultiple"), ...(extra.wrap ? [op("ext.lineWrapping")] : []), ...(extra.atomic ? [op("ext.atomic", {ranges: extra.atomic.map((r: number[]) => r.map(p => p + d))})] : [])]})),
        adv(100), ...pre, st("shown", op("page.domRanges")), st("prevented", op("page.watchDefault", {type: "mousedown"})),
        st("before", op("copy", {of: $("log")})),
        op("input.mouse", {type: "mousePressed", x, y: 15, clickCount: 1, ...mouse}),
        st("position", op("view.posAtCoords", {view: V, precise: false, point: op("let", {value: {clientX: x, clientY: 15}})})),
        st("log2", op("copy", {of: $("log")})),
      ], {shown: $("shown"), prevented: $("prevented"), before: $("before"), position: $("position"), log: $("log2")},
        {variant, ...(extra.note ? {note: extra.note} : {})})
  }
  const right = {button: "right"}
  const focus = [op("view.focus", {view: V}), adv(60), idle(), op("view.observerFlush", {view: V})]
  press("PD.samePlace", [[6, 6]], 56, right, [])
  press("PD.severalRanges", [[1, 1], [3, 5], [13, 15]], 56, right, [], {main: 1})
  press("PD.atomicRange", [[1, 1]], 56, right, [], {atomic: [[5, 9]], note: "the secondary button"})
  press("PD.atomicRange", [[1, 3]], 56, {}, [], {atomic: [[5, 9]], note: "the primary button, no origin"})
  for (const ms of [0, 49, 50])
    press("PD.afterKey", [[1, 3]], 56, {}, [op("event.fire", {view: V, type: "keydown", init: {bubbles: true, cancelable: true, key: "F9"}, define: {keyCode: 120}}), adv(ms)],
      {note: ms + " ms after the key event"})
  const touch = (y: number) => [op("input.touch", {type: "start", points: [{x: 300, y}]}), op("input.touch", {type: "end"})]
  press("PD.afterTouch", [[1, 1]], 56, {}, touch(60), {note: "the touch moves the cursor to 29"})
  press("PD.afterTouch", [[29, 29]], 56, {}, touch(60), {note: "the touch leaves the cursor at 29"})
  press("PD.touchWrapping", [[1, 1]], 56, {}, touch(60), {wrap: true, note: "the touch on line 3"})
  press("PD.touchWrapping", [[1, 1]], 56, {}, touch(15), {wrap: true, note: "the touch on line 1"})
  press("PD.shiftShown", [[1, 3]], 72, {...right, modifiers: 8}, focus, {note: "1..3 selected"})
  press("PD.shiftShown", [[5, 3]], 72, {...right, modifiers: 8}, focus, {note: "5..3 selected"})

  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-fix-3: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
