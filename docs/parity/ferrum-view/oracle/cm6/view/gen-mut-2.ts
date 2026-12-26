// S4 survivors generator of chunk `view` (ferrum-view), part 2: the fixtures the survivor run of view part 2
// (docs/parity/ferrum-view/cards/spec-auditor.md "view part 2, survivors: dom.ts lines 216 to 234") wrote to kill
// mutants of raw/view-mutants.jsonl in scrollRectIntoView (mirrors/cm6/view/src/dom.ts:216-235) that no earlier
// fixture told apart. It appends to docs/parity/ferrum-view/fixtures/view.jsonl after gen-mut.ts's F0357
// (fixtureWriter(path, false), ids from F0358); oracle/cm6/order.json runs it after gen-mut.ts. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/view/gen-mut-2.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added dom.scrollWalk's setups
// "nestedWide", "nestedShadow" and "nestedSlot" and its htmlOverflow), run in the page of tools/cm6/browser.ts (linux), each program in a
// fresh document and realm. Case names start with "mut2.". The inner scroller is 100 x 100 px with overflow auto over
// content of 1000 x 1000 px, inside an outer scroller of 200 x 200 px; the target is an empty <span> at `at` in the
// inner content and the rectangle passed is 8 x 20 px from its client position; margins xMargin and yMargin 5; the
// result is {scroller: the inner's [scrollLeft, scrollTop], outer: the outer's, window: [scrollX, scrollY]}; the
// case mut2.walk.htmlAuto has no scroller (setup "window": the span in a 3000 px tall <div> in the body) and gives
// {scroller: null, window}.
//
// Seed: none: every case is fixed (no draw from rng); each case is the input that tells a survived mutant apart
// (raw/view-mutants.jsonl ids 87, 88, 89, 90, 94, 96, 98, 99, 100, 101, 102, 103, 104, 106, 108).
// Count: 11 fixtures.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an inner move of 0 px made against a computed move of -0.5 px (the inner already at its start), on
//     each axis (mut2.x.startSubpixel, mut2.y.startSubpixel);
//   single element / many: two scroll containers, the inner and the outer, then the window (whose step moves nothing
//     in these cases); a shadow root and a slot between them; the window alone, with an <html> element styled to
//     scroll above the body (mut2.walk.htmlAuto);
//   equal and duplicate elements: none: one rectangle per call;
//   adjacent, overlapping, nested: a rectangle past one side of the inner box after the inner moved as far as it can,
//     for each of the four sides (mut2.clip.*);
//   boundaries: an inner move made in full and one the inner clamped at its end, on the horizontal axis; a computed
//     move under 1 px that the inner cannot make;
//   consumer and extreme values: x and y "start" and "nearest", side 1, the margins 5 DocView.scrollIntoView passes by
//     default (docview.ts:550-551, editorview.ts EditorView.scrollIntoView);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: none: the function measures no text (pixel rectangles only);
//   100 times the typical size: none: the scroll distance is O(1) per container.
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"

const FIXTURES = "docs/parity/ferrum-view/fixtures/view.jsonl"
const FIRST_ID = 358

const op = (name: string, args: any = {}): any => ({op: name, ...args})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "view"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = 0
  const W = (behaviors: string[], name: string, a: any, note: string) => {
    const input = {steps: [{...op("dom.scrollWalk", {side: 1, x: "nearest", y: "nearest", ...a}), as: "r"}], out: {result: {$: "r"}}, case: name, note, engine}
    write("view.cm6.049", behaviors, input, b.run(input, 20000), `F${String(FIRST_ID + n).padStart(4, "0")}`); n++
  }
  const B8 = "view.scrollRectIntoView.B8", B9 = "view.scrollRectIntoView.B9"

  // ===== the horizontal strategy after the inner container moved (dom.ts:223): "nearest" when the move was made to
  // within 1 px, kept otherwise; the outer container ("nestedWide") scrolls horizontally and shows which strategy it got.
  W([B9], "mut2.x.startFull", {setup: "nestedWide", at: [800, 40], x: "start"},
    "inner moves 795 in full, outer then by \"nearest\"; kills raw/view-mutants.jsonl id 88 (dom.ts:223 if F)")
  W([B9], "mut2.x.startClamped", {setup: "nestedWide", at: [950, 40], x: "start"},
    "inner move 945 clamped at 900, outer keeps \"start\"; kills ids 87 (dom.ts:223 if T) and 89 (dom.ts:223 && L)")
  W([B9], "mut2.x.startSubpixel", {setup: "nestedWide", at: [4.5, 40], x: "start"},
    "inner move -0.5 with the inner at 0: moved 0, outer keeps \"start\"; kills id 90 (dom.ts:223 && R)")
  W([B9], "mut2.y.startSubpixel", {setup: "nested", at: [0, 4.5], y: "start"},
    "inner move -0.5 with the inner at 0: moved 0, outer keeps \"start\"; kills id 94 (dom.ts:224 && R)")

  // ===== the rectangle clipped to the inner box before the outer container (dom.ts:228-231), past one side each:
  // the inner cannot move far enough (at its start or at its end), so the rectangle stays past that side.
  W([B9], "mut2.clip.top", {setup: "nested", at: [0, -10], y: "start"},
    "rectangle 10 px above the inner box; kills ids 98 (dom.ts:228 if F) and the `||` rows of the top side")
  W([B9], "mut2.clip.bottom", {setup: "nested", at: [0, 990]},
    "rectangle 10 px below the inner box (inner clamped at 900); kills the `||` rows of the bottom side")
  W([B9], "mut2.clip.left", {setup: "nestedWide", at: [-10, 40], x: "start"},
    "rectangle 10 px left of the inner box; kills the `||` rows of the left side")
  W([B9], "mut2.clip.right", {setup: "nestedWide", at: [995, 40]},
    "rectangle 3 px right of the inner box (inner clamped at 900); kills the `||` rows of the right side")

  // ===== the walk through a shadow root and a slot to an outer container (dom.ts:233-235)
  W([B8], "mut2.walk.nestedShadow", {setup: "nestedShadow", at: [0, 800]},
    "inner scroller in a shadow root inside the outer scroller; kills id 108 (dom.ts:234 if F)")
  W([B8], "mut2.walk.nestedSlot", {setup: "nestedSlot", at: [0, 800]},
    "inner scroller slotted into a shadow tree whose outer scroller holds the slot; kills id 106 (dom.ts:233 || R)")

  // ===== the walk ends after the body (dom.ts:227), also when the <html> element above it is styled to scroll
  W([B8], "mut2.walk.htmlAuto", {setup: "window", at: [0, 2000], htmlOverflow: "auto"},
    "no scroller, <html> with overflow-y auto; kills id 96 (dom.ts:227 if F)")

  await b.close()
  console.log(`view gen-mut-2: ${n} fixtures`)
}
main().catch(e => { console.error(e); process.exit(1) })
