// Generator of chunk `input` (ferrum-view), S4 survivors, part 4 (docs/parity/ferrum-view/cards/spec-auditor.md "input
// part 4, survivors: input.ts lines 852 to 945"): the cases that tell apart the forced outcomes of T8's mutants that
// no earlier fixture killed in handlers.copy/handlers.cut, observers.focus, observers.compositionstart/
// compositionupdate and compositionEnd (rows of docs/parity/ferrum-view/raw/input-mutants.jsonl named beside each
// section). It appends to docs/parity/ferrum-view/fixtures/input.jsonl after gen-mut-3.ts's F1114
// (fixtureWriter(path, false), ids from F1115); oracle/cm6/order.json runs it after gen-mut-3.ts. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-mut-4.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op; this part adds none), run in the linux page
// of tools/cm6/browser.ts, each program in a fresh document and realm. Case names start with "K." (handlers.copy and
// handlers.cut), "F." (observers.focus), "C." (observers.compositionstart and compositionupdate) and "E."
// (compositionEnd).
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
// Cases: K.rangeThenPaste (a copy of a non-empty range, then a paste of the same text at a cursor), K.noClipboardCopy
// and K.noClipboardCut (a copy and a cut carrying no clipboard data, with the page's error report), F.leftNotRecorded
// (scrollLeft set with no scroll event before a focus event, nothing recorded), C.updateWhileComposing (a
// compositionupdate while a composition runs, over a selection spanning two lines, then with composing above 0),
// E.pendingRecords (a compositionend while the DOM observer holds a mutation record cm6 has not read),
// E.restartBeforeCheck (a composition started again before compositionend's 50 ms check runs, over a DOM composition).
// Variants: "ascii" and "astral" (the first letter of the document is U+1D400, two UTF-16 units drawn 8 px wide like an
// ASCII letter, so every later position is one more) for every case but F.leftNotRecorded, whose output holds pixels
// only. The outputs of K.rangeThenPaste and C.updateWhileComposing hold positions (selections); those of
// K.noClipboardCopy, K.noClipboardCut, E.pendingRecords and E.restartBeforeCheck hold none (flags, texts, counts, the
// error report), and their astral variant shows the same result on a document with a surrogate pair.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a copy and a cut with no clipboard data; recorded scroll positions both 0 (F.leftNotRecorded);
//   single element / many: one range copied, one mutation record pending, one selection range;
//   equal and duplicate elements: the pasted text equal to the text of the last (non-line-wise) copy;
//   adjacent, overlapping, nested: a compositionupdate inside a running composition;
//   unsorted input: not applicable (events are sequential);
//   boundaries: composing at 0 and at 2 (C.updateWhileComposing); a composition started again 0 ms after compositionend,
//     inside the 50 ms of its check (E.restartBeforeCheck); scrollTop 0 at the focus with nothing recorded;
//   consumer and extreme values: a selection spanning a line break, the case where a composition start deletes;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ASCII and astral variants; the others not applicable (the
//     copied range, the selection and the pending record are set by positions and nodes, which no line break kind
//     changes);
//   100 times the typical size: not applicable (no case depends on the document's size).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1115
const DRY = !!process.env.DRY
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-mut-3.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"})
const fire = (type: string, more: any = {}) => op("event.fire", {view: V, type, ...more})
const rec = (of: any) => op("record", {of})
const trLog = (log = "log") => op("ext.trLog", {log: $(log), show: ["sel", "userEvent", "scroll", "doc"]})
const selMake = (ranges: number[][]) => op("selection.make", {ranges, main: 0})
const clipEvent = (type: string, data: any) => fire(type, {class: "ClipboardEvent", init: rec({bubbles: true, cancelable: true, ...(data ? {clipboardData: data} : {})})})
const focusRead = () => [op("view.focus", {view: V}), adv(20), idle(), op("view.observerFlush", {view: V})]
const COUNT = 13

// the variants: the document's first letter, and how many UTF-16 units it adds to every later position
const VARIANTS: [string, string, number][] = [["ascii", "", 0], ["astral", "\u{1D400}", 1]]
const first = (doc: string, a: string) => a ? a + doc.slice(1) : doc
const DOC = "one\ntwo\nthree\nfour"

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engine = await b.stamp("linux")
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const B = (...xs: string[]) => xs.map(x => "view." + x)
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-mut-4: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    n++
    if (ONLY && !ONLY.includes(name)) return
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", JSON.stringify(r))))
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
  }

  // ===== K. handlers.copy / handlers.cut (input.ts:852, :861, :867; rows 724, 732, 735)
  // A copy of the range 1..3 ("ne", not line-wise: lastLinewiseCopy becomes null, input.ts:852), then the cursor at 9
  // (inside "three") and a paste of "ne": the pasted text equals the last copy's, but that copy was not line-wise, so
  // the paste is a plain insert at the cursor (view.doPaste.B1, B4), not a line-wise insert at the line's start
  for (const [variant, a, d] of VARIANTS)
    F(B("handlers.copy.B3", "doPaste.B1", "doPaste.B4"), "K.rangeThenPaste",
      [L(), st("v", op("view.create", {doc: first(DOC, a), selection: selMake([[1 + d, 3 + d]]), extensions: [trLog()]})), adv(100),
       ...focusRead(), st("cData", op("clip.data", {data: {}})),
       st("c", clipEvent("copy", $("cData"))), st("cClip", op("clip.read", {data: $("cData")})),
       op("view.dispatch", {view: V, specs: [rec({selection: selMake([[9 + d, 9 + d]])})]}),
       op("array.push", {of: $("log"), value: op("label", {text: "-- paste"})}),
       st("pv", clipEvent("paste", op("clip.data", {data: {"text/plain": "ne"}})))],
      {copy: $("c"), copyClip: $("cClip"), pastePrevented: $("pv"), log: $("log")}, {variant})
  // A copy and a cut carrying no clipboard data (ClipboardEvent's clipboardData null), the selection 1..3: the handler
  // hands the text to the textarea fallback (captureCopy, input.ts:866) and returns false (input.ts:867): not
  // prevented; the cut has already dispatched its deletion (input.ts:854-859); nothing escapes to the page's error report
  for (const [variant, a, d] of VARIANTS)
    for (const type of ["copy", "cut"])
      F(B("handlers.copy.B6", ...(type == "cut" ? ["handlers.copy.B4"] : [])), type == "copy" ? "K.noClipboardCopy" : "K.noClipboardCut",
        [L(), st("errors", op("page.errors")), st("v", op("view.create", {doc: first(DOC, a), selection: selMake([[1 + d, 3 + d]]), extensions: [trLog()]})),
         adv(100), ...focusRead(), st("pv", clipEvent(type, null)), idle(), st("doc", op("view.doc", {view: V}))],
        {prevented: $("pv"), log: $("log"), doc: $("doc"), errors: $("errors")}, {variant})

  // ===== F. observers.focus (input.ts:896; row 747)
  // A 300-character first line (no wrapping), nothing scrolled yet (lastScrollTop and lastScrollLeft 0); scrollLeft set
  // to 500 and a focus event fired before the browser's scroll event: scrollTop is 0 but nothing was recorded, so
  // nothing is restored and scrollLeft stays 500 (view.observers.focus.B2)
  F(B("observers.focus.B2"), "F.leftNotRecorded",
    [st("v", op("view.create", {doc: op("concat", {of: [op("repeat", {text: "x", count: 300}), "\n", op("lines", {count: 10, text: "y"})]}),
       extensions: [op("ext.theme", {spec: {"&": {height: "400px"}}})]})), adv(100), idle(),
     op("view.setScroll", {view: V, left: 500}),
     st("recorded", op("input.read", {view: V, fields: ["lastScrollTop", "lastScrollLeft"]})),
     st("beforeFocus", op("view.scrollerBox", {view: V})),
     fire("focus", {class: "FocusEvent"}),
     st("afterFocus", op("view.scrollerBox", {view: V}))],
    {recorded: $("recorded"), beforeFocus: $("beforeFocus"), afterFocus: $("afterFocus")})

  // ===== C. observers.compositionstart / compositionupdate (input.ts:913; row 760)
  // compositionstart on "ab\ncd" with the cursor at 1 (composing 0); the selection set to 1..4 (across the line break);
  // a compositionupdate: a composition runs (composing >= 0), so nothing is deleted and composing stays 0
  // (view.observers.compositionstart.B3); then composing set to 2 (as DOM changes during a composition count it up,
  // domchange.ts:208) and another compositionupdate: composing stays 2, view.composing true
  const compRead = () => op("block", {steps: [st("i", op("input.read", {view: V, fields: ["composing", "compositionFirstChange"]})),
    st("d", op("view.doc", {view: V})), st("s", op("view.selection", {view: V})), st("c", op("view.composing", {view: V})),
    st("r", rec({input: $("i"), doc: $("d"), selection: $("s"), view: $("c")}))], result: "r"})
  for (const [variant, a, d] of VARIANTS)
    F(B("observers.compositionstart.B3", "observers.compositionstart.B4"), "C.updateWhileComposing",
      [L(), st("v", op("view.create", {doc: first("ab\ncd", a), selection: selMake([[1 + d, 1 + d]]),
         extensions: [op("ext.updateListener", {log: $("log"), name: "L", show: ["userEvent", "changes"]})]})), adv(100),
       fire("compositionstart", {class: "CompositionEvent", init: {bubbles: true, data: ""}}),
       op("view.dispatch", {view: V, specs: [rec({selection: {anchor: 1 + d, head: 4 + d}})]}),
       st("afterSelect", compRead()),
       fire("compositionupdate", {class: "CompositionEvent", init: {bubbles: true, data: ""}}),
       st("afterUpdate", compRead()),
       op("input.set", {view: V, field: "composing", value: 2}),
       fire("compositionupdate", {class: "CompositionEvent", init: {bubbles: true, data: ""}}),
       st("afterUpdate2", compRead())],
      {log: $("log"), afterSelect: $("afterSelect"), afterUpdate: $("afterUpdate"), afterUpdate2: $("afterUpdate2")}, {variant})

  // ===== E. compositionEnd (input.ts:938; row 778)
  // A node cm6 did not draw appended to the first line (a DOM mutation the observer records), then, in the same task
  // (no microtask between the two steps), a compositionend: the observer's record is pending, so compositionPendingChange
  // is true and a microtask flushes the observer (input.ts:938-940), which reads the record and redraws the line
  for (const [variant, a] of VARIANTS)
    F(B("compositionEnd.B2", "compositionEnd.B5"), "E.pendingRecords",
      [L(), st("v", op("view.create", {doc: first("abc\ndef", a), extensions: [op("ext.updateListener", {log: $("log"), name: "L", show: ["tr", "doc"]})]})),
       adv(100), st("updates", op("view.countUpdates", {view: V})),
       op("page.appendMarker", {view: V, line: 0}),
       fire("compositionend", {class: "CompositionEvent", init: {bubbles: true, data: ""}}),
       st("atEnd", op("input.read", {view: V, fields: ["composing", "compositionPendingChange"]})),
       st("markersAtEnd", op("page.countIn", {selector: ".probe-marker"})),
       idle(),
       st("markersAfterIdle", op("page.countIn", {selector: ".probe-marker"})),
       adv(100),
       st("markersLater", op("page.countIn", {selector: ".probe-marker"})),
       st("doc", op("view.doc", {view: V}))],
      {log: $("log"), updates: $("updates"), atEnd: $("atEnd"), markersAtEnd: $("markersAtEnd"), markersAfterIdle: $("markersAfterIdle"),
       markersLater: $("markersLater"), doc: $("doc")}, {variant})

  // ===== E. compositionEnd's 50 ms check (input.ts:945; row 782)
  // A trusted composition of "xy" at the cursor 0 of "abc" (the DocView then shows a DOM composition, docView.hasComposition),
  // then an untrusted compositionend (no record pending: the 50 ms check is set, input.ts:944) and, before the check
  // runs, an untrusted compositionstart (composing 0 again): when the check runs, a composition is running, so it does
  // not call view.update([]) (view.compositionEnd.B3)
  for (const [variant, a] of VARIANTS)
    F(B("compositionEnd.B3"), "E.restartBeforeCheck",
      [L(), st("v", op("view.create", {doc: first("abc", a), extensions: [op("ext.updateListener", {log: $("log"), name: "L", show: ["tr", "doc"]})]})),
       adv(100), op("view.focus", {view: V}), adv(20), idle(),
       op("input.compose", {text: "xy", start: 2, end: 2}),
       st("composed", op("input.read", {view: V, fields: ["composing"]})),
       st("cell", op("view.countUpdates", {view: V})),
       op("array.push", {of: $("log"), value: op("label", {text: "-- end, start"})}),
       fire("compositionend", {class: "CompositionEvent", init: {bubbles: true, data: ""}}),
       st("atEnd", op("input.read", {view: V, fields: ["composing", "compositionPendingChange"]})),
       fire("compositionstart", {class: "CompositionEvent", init: {bubbles: true, data: ""}}),
       st("atStart", op("input.read", {view: V, fields: ["composing"]})),
       adv(60),
       st("emptyUpdates", op("item", {of: $("cell"), index: "n"})),
       st("doc", op("view.doc", {view: V}))],
      {composed: $("composed"), atEnd: $("atEnd"), atStart: $("atStart"), emptyUpdates: $("emptyUpdates"), log: $("log"), doc: $("doc")}, {variant})

  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-mut-4: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
