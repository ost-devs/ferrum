// S4 survivors generator of chunk `view` (ferrum-view), part 1: the fixtures the survivor run of view part 1
// (docs/parity/ferrum-view/cards/spec-auditor.md "view part 1, survivors: dom.ts lines 141 to 215") wrote to kill
// mutants of raw/view-mutants.jsonl in scrollRectIntoView (mirrors/cm6/view/src/dom.ts:165-215) that no earlier
// fixture told apart. It appends to docs/parity/ferrum-view/fixtures/view.jsonl after gen-fix.ts's F0352
// (fixtureWriter(path, false), ids from F0353); oracle/cm6/order.json runs it after gen-fix.ts. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/view/gen-mut.ts
// Each fixture is a bare expression of interp.ts (its header documents every op; this run added dom.scrollRectIntoView's
// `overflow`), run in the page of tools/cm6/browser.ts (linux), each program in a fresh document and realm. Case names
// start with "mut.". The test scroller is 100 x 100 px with overflow auto on both axes unless `overflow` says
// otherwise, over content of 1000 x 1000 px; rectangles are in content coordinates; the result is [scrollLeft,
// scrollTop] after the call.
//
// Seed: none: every case is fixed (no draw from rng); each case is the input that tells a survived mutant apart
// (raw/view-mutants.jsonl ids 32, 41, 58, 67, 80; mut.x.hiddenAxis also kills id 23, dom.ts:153 || L).
// Count: 5 fixtures.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a zero move on one axis with a non-zero move on the other (mut.moveXOnly); zero moves on both axes
//     with the scroller already scrolled (mut.y.insideScrolled, mut.x.insideScrolled);
//   single element / many: one scroller, then the window (the body's step, which moves nothing in these cases);
//   equal and duplicate elements: none: one rectangle per call;
//   adjacent, overlapping, nested: a rectangle inside the visible box and inside the margins, away from both edges;
//   boundaries: a container whose content overflows an axis its style does not scroll (overflow hidden), on each axis;
//   consumer and extreme values: y and x "nearest", side 1, the margins 5 DocView.scrollIntoView passes by default
//     (docview.ts:550-551 with the default yMargin and xMargin 5, editorview.ts EditorView.scrollIntoView);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: none: the function measures no text (pixel rectangles only);
//   100 times the typical size: none: the scroll distance is O(1) per container.
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"

const FIXTURES = "docs/parity/ferrum-view/fixtures/view.jsonl"
const FIRST_ID = 353

const op = (name: string, args: any = {}): any => ({op: name, ...args})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "view"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = 0
  const E = (item: string, behaviors: string[], name: string, a: any, extra: any = {}) => {
    const input = {...op("dom.scrollRectIntoView", {side: 1, x: "nearest", y: "nearest", ...a}), case: name, ...extra, engine}
    write(item, behaviors, input, b.run(input, 20000), `F${String(FIRST_ID + n).padStart(4, "0")}`); n++
  }
  const base = ["view.scrollRectIntoView.B1", "view.scrollRectIntoView.B7"]

  // ===== an axis the container does not scroll gets no move (dom.ts:167, :187): the content overflows that axis but
  // its overflow style is hidden, so scrollRectIntoView's walk finds it not scrollable there (dom.ts:152-153), while
  // the other axis scrolls; the rectangle lies past the visible box on the hidden axis.
  E("view.cm6.049", [...base, "view.scrollRectIntoView.B8"], "mut.y.hiddenAxis", {rect: {left: 0, right: 8, top: 300, bottom: 320}, overflow: ["auto", "hidden"]},
    {note: "overflow-y hidden over a 1000 px tall content; kills raw/view-mutants.jsonl id 32 (dom.ts:167 if F)"})
  E("view.cm6.049", [...base, "view.scrollRectIntoView.B5", "view.scrollRectIntoView.B8"], "mut.x.hiddenAxis", {rect: {left: 300, right: 308, top: 0, bottom: 10}, overflow: ["hidden", "auto"]},
    {note: "overflow-x hidden over a 1000 px wide content; kills raw/view-mutants.jsonl ids 58 (dom.ts:187 if F) and 23 (dom.ts:153 || L)"})

  // ===== "nearest" with the rectangle inside the visible box and its margins (dom.ts:174, :194): no move, also when
  // the scroller is not at its start (a move toward the start would not be clamped away there).
  E("view.cm6.049", [...base, "view.scrollRectIntoView.B3"], "mut.y.insideScrolled", {rect: {left: 40, right: 48, top: 540, bottom: 560}, start: [0, 500]},
    {note: "scroller at scrollTop 500; kills raw/view-mutants.jsonl id 41 (dom.ts:174 if T)"})
  E("view.cm6.049", [...base, "view.scrollRectIntoView.B5"], "mut.x.insideScrolled", {rect: {left: 540, right: 548, top: 40, bottom: 60}, start: [500, 0]},
    {note: "scroller at scrollLeft 500; kills raw/view-mutants.jsonl id 67 (dom.ts:194 if T)"})

  // ===== a horizontal move alone scrolls the container (dom.ts:206): the rectangle is inside the vertical margins
  // (vertical move 0) and right of the visible box.
  E("view.cm6.049", [...base, "view.scrollRectIntoView.B5"], "mut.moveXOnly", {rect: {left: 300, right: 308, top: 40, bottom: 60}},
    {note: "vertical move 0, horizontal move non-zero; kills raw/view-mutants.jsonl id 80 (dom.ts:206 || R)"})

  await b.close()
  console.log(`view gen-mut: ${n} fixtures`)
}
main().catch(e => { console.error(e); process.exit(1) })
