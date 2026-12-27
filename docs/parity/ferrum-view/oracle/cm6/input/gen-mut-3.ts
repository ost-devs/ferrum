// Generator of chunk `input` (ferrum-view), S4 survivors, part 3 (docs/parity/ferrum-view/cards/spec-auditor.md "input
// part 3, survivors: input.ts lines 662 to 796"): the cases that tell apart the forced outcomes of T8's mutants that
// no earlier fixture killed in handlers.dragstart, handlers.drop and handlers.paste (rows of
// docs/parity/ferrum-view/raw/input-mutants.jsonl named beside each section). It appends to
// docs/parity/ferrum-view/fixtures/input.jsonl after gen-mut-2.ts's F1100 (fixtureWriter(path, false), ids from F1101);
// oracle/cm6/order.json runs it after gen-mut-2.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-mut-3.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op; this part added clip.nullFiles and the
// target, class and init of event.fireDuringUpdate, under "S4 survivors, input part 3"), run in the linux page of
// tools/cm6/browser.ts, each program in a fresh document and realm. Case names start with "D." (handlers.dragstart),
// "X." (handlers.drop) and "P." (handlers.paste).
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
// Cases: D.plainInWidget (a dragstart on a widget's element that is not draggable, outside the selection),
// D.draggableContent (a dragstart on the content element made draggable, the cursor at the document's end),
// D.widgetBefore (a dragstart on a draggable widget that ends before the selection starts), D.noTransfer (a dragstart
// carrying no DataTransfer, with the page's error report), D.widgetGone (a dragstart at a draggable widget, dispatched
// while the view updates with a transaction that removes the widget, so that cm6 runs the handler after the redraw),
// X.noTransfer (a drop carrying no DataTransfer on an editable view, with the page's error report), X.nullFiles (a drop
// whose DataTransfer has text and no file list), P.noClipboardData (a paste carrying no clipboard data, with the page's
// error report).
// Variants: "ascii" and "astral" (the first letter of the document is U+1D400, two UTF-16 units drawn 8 px wide like an
// ASCII letter, so every later position is one more) for the cases whose output holds positions; X.noTransfer and
// P.noClipboardData hold none (the flag, the document's text, the error report).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a drop and a dragstart with no DataTransfer, a DataTransfer with no file list, a paste with no
//     clipboard data; a cursor (an empty main range) as the dragged range (D.draggableContent);
//   single element / many: one widget, one selection range;
//   equal and duplicate elements: not applicable (no case passes one value twice);
//   adjacent, overlapping, nested: a widget ending before the selection (D.widgetBefore), a range covering the whole
//     document (D.draggableContent); an event dispatched from inside an update (D.widgetGone);
//   unsorted input: not applicable (events are sequential);
//   boundaries: the cursor at the document's end (D.draggableContent: the content's range ends where the cursor is);
//     the widget's end two positions before the selection's start (D.widgetBefore);
//   consumer and extreme values: a widget whose ignoreEvent lets the event through; the content element given the
//     draggable attribute through EditorView.contentAttributes;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ASCII and astral variants; the others not applicable (the
//     dragged and dropped ranges are set by widgets, selections and points, which no line break kind changes);
//   100 times the typical size: not applicable (no case depends on the document's size).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1101
const DRY = !!process.env.DRY
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-mut-2.ts)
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
const widget = (from: number, to: number, draggable: boolean) => ({from, to, name: "dw", ignore: "none", ...(draggable ? {draggable: true} : {})})
const dragged = () => op("input.read", {view: V, fields: ["draggedRange"]})
const COUNT = 14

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
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-mut-3: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    n++
    if (ONLY && !ONLY.includes(name)) return
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", extra.note ?? "", JSON.stringify(r))))
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
  }
  const dragstart = (target: any, data = true) => [
    ...(data ? [st("dData", op("clip.data", {data: {}}))] : []),
    st("d", fire("dragstart", {class: "DragEvent", target, init: rec({bubbles: true, cancelable: true, ...(data ? {dataTransfer: $("dData")} : {})})})),
    ...(data ? [st("dClip", op("clip.read", {data: $("dData")}))] : []),
    st("dDragged", dragged())]

  // ===== D. handlers.dragstart (input.ts:712, :714, :716, :723; rows 651, 653, 655, 656, 659, 663)
  // A widget (ignoreEvent false, so cm6 handles the event) whose element is not draggable, at 9..10, the selection
  // 0..2: the target is not draggable, so the dragged range is the main range (input.ts:712), not the widget's
  for (const [variant, a, d] of VARIANTS)
    F(B("handlers.dragstart.B1", "handlers.dragstart.B2", "handlers.dragstart.B3"), "D.plainInWidget",
      [L(), st("v", op("view.create", {doc: first(DOC, a), selection: selMake([[0, 2 + d]]),
         extensions: [trLog(), op("ext.widgets", {specs: [widget(9 + d, 10 + d, false)]})]})), adv(100),
       ...dragstart({selector: ".w-dw"})],
      {prevented: $("d"), clip: $("dClip"), dragged: $("dDragged")}, {variant})
  // The content element made draggable (contentAttributes draggable "true"), the cursor at the document's end: the
  // target is draggable and its nearest tile is the document's, which is no widget (input.ts:714), so the dragged
  // range stays the cursor and the dragged text is empty
  for (const [variant, a, d] of VARIANTS)
    F(B("handlers.dragstart.B1", "handlers.dragstart.B3"), "D.draggableContent",
      [L(), st("v", op("view.create", {doc: first(DOC, a), selection: selMake([[18 + d, 18 + d]]),
         extensions: [trLog(), op("ext.contentAttributes", {attrs: {draggable: "true"}})]})), adv(100),
       ...dragstart("content")],
      {prevented: $("d"), clip: $("dClip"), dragged: $("dDragged")}, {variant})
  // A draggable widget at 1..2, the selection 5..7: the widget ends before the range starts (to <= range.from,
  // input.ts:716, while from >= range.to is false), so the dragged range is the widget's
  for (const [variant, a, d] of VARIANTS)
    F(B("handlers.dragstart.B1", "handlers.dragstart.B3"), "D.widgetBefore",
      [L(), st("v", op("view.create", {doc: first(DOC, a), selection: selMake([[5 + d, 7 + d]]),
         extensions: [trLog(), op("ext.widgets", {specs: [widget(1 + d, 2 + d, true)]})]})), adv(100),
       ...dragstart({selector: ".w-dw"})],
      {prevented: $("d"), clip: $("dClip"), dragged: $("dDragged")}, {variant})
  // A dragstart carrying no DataTransfer (DragEvent's dataTransfer null): the range is recorded, nothing is set on a
  // transfer (input.ts:723), the handler returns false, and nothing escapes to the page's error report
  for (const [variant, a, d] of VARIANTS)
    F(B("handlers.dragstart.B2", "handlers.dragstart.B3"), "D.noTransfer",
      [L(), st("errors", op("page.errors")), st("v", op("view.create", {doc: first(DOC, a), selection: selMake([[0, 2 + d]]), extensions: [trLog()]})),
       adv(100), ...dragstart("content", false), idle()],
      {prevented: $("d"), dragged: $("dDragged"), errors: $("errors")}, {variant})
  // A draggable widget at 9..10 inside a compartment, the selection 0..2. A view plugin's update, for a transaction
  // that also empties the compartment, dispatches a dragstart at the widget's element: cm6 takes the event (the element
  // is still drawn, the widget lets it through) and, the view updating, runs the handler in a microtask
  // (input.ts:112), after the redraw has removed the element: the target is draggable, its nearest tile is null
  // (input.ts:713-714: no tile of the document owns the detached element or an ancestor), so the dragged range is the
  // main range; the page's reports show that nothing escapes
  for (const [variant, a, d] of VARIANTS)
    F(B("handlers.dragstart.B1", "handlers.dragstart.B2", "handlers.dragstart.B3"), "D.widgetGone",
      [L(), st("errors", op("page.errors")), st("rejections", op("page.rejections")), st("T", op("effect.define")),
       st("comp", op("compartment.make")), st("dData", op("clip.data", {data: {}})),
       st("v", op("view.create", {doc: first(DOC, a), selection: selMake([[0, 2 + d]]),
         extensions: [trLog(), op("compartment.of", {comp: $("comp"), ext: op("ext.widgets", {specs: [widget(9 + d, 10 + d, true)]})}),
           op("event.fireDuringUpdate", {when: $("T"), type: "dragstart", log: $("log"), class: "DragEvent", target: {selector: ".w-dw"},
             init: rec({bubbles: true, cancelable: true, dataTransfer: $("dData")})})]})), adv(100),
       st("before", op("page.countIn", {selector: ".w-dw"})),
       op("view.dispatch", {view: V, specs: [rec({effects: op("list", {of: [op("effect.reconfigure", {comp: $("comp"), ext: op("list", {of: []})}),
         op("effect.of", {type: $("T"), value: null})]})})]}),
       st("after", op("page.countIn", {selector: ".w-dw"})), idle(), idle(),
       st("dClip", op("clip.read", {data: $("dData")})), st("dDragged", dragged())],
      {widgetsBefore: $("before"), widgetsAfter: $("after"), clip: $("dClip"), dragged: $("dDragged"), log: $("log"),
       errors: $("errors"), rejections: $("rejections")}, {variant})

  // ===== X. handlers.drop (input.ts:757, :761; rows 679, 680, 687)
  // A drop carrying no DataTransfer on an editable view: the handler returns false at input.ts:757 before it reads the
  // state or the transfer; nothing changes and nothing escapes to the page's error report
  F(B("handlers.drop.B1"), "X.noTransfer",
    [L(), st("errors", op("page.errors")), st("v", op("view.create", {doc: DOC, extensions: [trLog()]})), adv(100),
     st("pv", fire("drop", {class: "DragEvent", init: rec({bubbles: true, cancelable: true}), at: op("view.pointAt", {view: V, pos: 9, dx: 1})})),
     idle(), st("doc", op("view.doc", {view: V}))],
    {prevented: $("pv"), log: $("log"), doc: $("doc"), errors: $("errors")})
  // A drop whose DataTransfer holds "XY" as text/plain and whose file list reads null: no files (input.ts:761), so its
  // text is dropped at the point's position (input.ts:778-781): inserted, selected, user event "input.drop"
  for (const [variant, a, d] of VARIANTS)
    F(B("handlers.drop.B3", "handlers.drop.B5", "dropText.B4"), "X.nullFiles",
      [L(), st("errors", op("page.errors")), st("v", op("view.create", {doc: first(DOC, a), extensions: [trLog()]})), adv(100),
       st("pv", fire("drop", {class: "DragEvent", init: rec({bubbles: true, cancelable: true, dataTransfer: op("clip.nullFiles", {data: {"text/plain": "XY"}})}),
         at: op("view.pointAt", {view: V, pos: 9 + d, dx: 1})})), idle()],
      {prevented: $("pv"), log: $("log"), errors: $("errors")}, {variant})

  // ===== P. handlers.paste (input.ts:791, :796; rows 702, 707)
  // A paste carrying no clipboard data (ClipboardEvent's clipboardData null): the handler takes the textarea fallback
  // (capturePaste, input.ts:795) and returns false: not prevented, no transaction while the clock stands, nothing
  // escapes to the page's error report
  F(B("handlers.paste.B3"), "P.noClipboardData",
    [L(), st("errors", op("page.errors")), st("v", op("view.create", {doc: DOC, selection: selMake([[1, 3]]), extensions: [trLog()]})), adv(100),
     st("pv", fire("paste", {class: "ClipboardEvent", init: rec({bubbles: true, cancelable: true})})), idle()],
    {prevented: $("pv"), log: $("log"), errors: $("errors")})

  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-mut-3: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
