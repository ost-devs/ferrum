// Second generator of chunk `view` (ferrum-view): the fixtures F0278 onward of docs/parity/ferrum-view/fixtures/view.jsonl,
// appended after those of gen.ts (oracle/cm6/order.json runs gen.ts first, then this file).
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/view/gen-2.ts
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts
// (linux), each program in a fresh document and realm.
//
// Seed: none (no random case). Count: 8 fixtures. Behavior: view.EditorView.measure.B18, its arm of a wheel or touch
// event less than 100 ms old (mirrors/cm6/view/src/editorview.ts:501, `Math.max(lastWheelEvent, lastTouchTime) >
// Date.now() - 100`). The setting is gen.ts's case scrollAnchorOuter without focus (an outer scroller, <div id="editor">
// with overflow auto, a 2000-line document scrolled to 10000 px, 11 lines inserted at 0), so that neither the scrollDOM
// nor the focus arm holds. Before the insertion comes a wheel event (page.wheelEvent, a synthetic WheelEvent on the
// content, which cm6's observer handles as a trusted one: the trusted op input.wheel reached cm6 in 2 of 8 runs of the
// same program in the trial of 2026-12-24, and scrolled by a varying amount when it did) or a trusted touch start
// followed by a touch cancel (a start and end is a tap, which focuses the editor and so takes the focus arm); the fake
// clock moves 0, 50, 120 or 200 ms between the event and the insertion, and the measure then runs in the next frame, at
// most 20 ms later.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: no event (gen.ts's scrollAnchorOuter, not focused, F0135); single element: one wheel event, one touch;
//   boundaries: 0 and 50 ms (within 100 ms with the frame's delay), 120 and 200 ms (past); the wheel and the touch arm
//     each on both sides;
//   ASCII, astral: an astral document (U+1F600 lines) for the 0 ms wheel case; CRLF, lone CR, U+2028 do not bear on a
//     time comparison (the anchor is a line block, whose height does not depend on the line's text);
//   100 times the typical size: the 2000-line document of every case.
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"

const FIXTURES = "docs/parity/ferrum-view/fixtures/view.jsonl"

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const rec = (o: any) => op("record", {of: o})
const tick = (ms = 50) => op("clock.advance", {ms})
const V = () => $("v")
const lines = (count: number, text?: string) => op("lines", text === undefined ? {count} : {count, text})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "view"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = 277
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    const input = {steps, out, case: name, ...extra, engine}
    n++
    write("view.cm6.017", behaviors, input, b.run(input, 20000), `F${String(n).padStart(4, "0")}`)
  }
  const wheel = [op("page.wheelEvent", {view: V()})]
  const touch = [op("input.touch", {type: "start", points: [{x: 50, y: 10}]}), op("input.touch", {type: "cancel"})]
  const cases: [string, any[], number, string | undefined][] = [
    ["wheel", wheel, 0, undefined], ["wheel", wheel, 50, undefined], ["wheel", wheel, 120, undefined], ["wheel", wheel, 200, undefined],
    ["wheel", wheel, 0, "\u{1F600}"],
    ["touch", touch, 0, undefined], ["touch", touch, 50, undefined], ["touch", touch, 120, undefined],
  ]
  for (const [kind, event, gap, text] of cases) {
    F(["view.EditorView.measure.B18"], `scrollAnchorOuter.${kind}`,
      [op("page.editorStyle", {overflow: "auto"}),
       st("v", op("view.create", {config: {doc: lines(2000, text), extensions: [], parent: true}})), tick(50),
       st("o0", op("page.editorScroll", {top: 10000})), op("view.requestMeasure", {view: V()}), tick(20),
       st("top0", op("page.editorScroll")),
       ...event, st("times", op("view.internal", {view: V(), field: "inputTimes"})), st("topEvent", op("page.editorScroll")),
       ...(gap ? [tick(gap)] : []), st("now", op("clock.now")),
       op("view.dispatch", {view: V(), args: [rec({changes: rec({from: 0, insert: lines(11, "yy")})})]}), tick(20),
       st("top1", op("page.editorScroll")), st("outer", op("view.internal", {view: V(), field: "scrollParentIsEditor"})),
       st("hasFocus", op("view.hasFocus", {view: V()}))],
      {top0: $("top0"), inputTimes: $("times"), topAfterEvent: $("topEvent"), dispatchedAt: $("now"), top1: $("top1"),
       scrollParentIsEditorDiv: $("outer"), hasFocus: $("hasFocus")},
      {note: `${gap} ms between the event and the insertion`, ...(text ? {variant: "astral"} : {})})
  }
  await b.close()
  console.log(`view gen-2: ${n - 277} fixtures`)
}
main().catch(e => { console.error(e); process.exit(1) })
