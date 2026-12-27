// Page probe (S4 survivor run, render part 2): whether a cm6 view mounts over a document of 1e9 or more UTF-16 code
// units, the value of RangeSet's sentinel C.Far (mirrors/cm6/state/src/rangeset.ts:99), at which a done RangeCursor
// reports from = to = 1e9 (rangeset.ts:630, :710). TileBuilder.updateBlockWrappers reads `cur.value && cur.from <=
// this.pos` (mirrors/cm6/view/src/buildtile.ts:200), so only a block placed at pos >= 1e9 tells the two operands apart
// (raw/render-mutants.jsonl row 121); Q162 of docs/parity/ferrum-view/questions.md holds the same limit for the gutters.
// The document is N lines of 999 'x' (one shared string, so the page holds it), and, when END is true, an empty last
// line: N = 999999 with END gives length 999,999,000; N = 1000000 with END gives exactly 1e9 (its last line starts at
// 1e9); N = 1000001 gives 1,000,000,999. The probe mounts the view, moves the clock 100 ms and reports the document's
// length, the viewport and the milliseconds the mount took. CASE picks the document (edit it to run another):
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/render/probe-page-far.ts
// Results (2026-12-27, Chrome 156, linux page): CASE "below" (999999 lines + "", length 999,999,000) returns
// {docLength: 999999000, viewport: [0, 35999], ms: 100}; CASE "exact" (1000000 lines + "", length 1e9) and CASE "above"
// (1000001 lines, length 1,000,000,999) do not return: each was stopped by `timeout 60` around page_probe.ts (and
// CASE "above" with 1000010 lines by `timeout 280`). Lines 100000, 500000, 900000, 990000, 999900 and 999990 without
// END (lengths up to 999,989,999) each returned in 100 ms.
import {EditorView} from "@codemirror/view"
import {EditorState, Text} from "@codemirror/state"

const CASE: "below" | "exact" | "above" = "below"
const clock = (globalThis as any).__ferrumClock
function mount(n: number, end: boolean) {
  const line = "x".repeat(999)
  const doc = Text.of(end ? [...new Array(n).fill(line), ""] : new Array(n).fill(line))
  const t0 = Date.now()
  const view = new EditorView({state: EditorState.create({doc}), parent: document.getElementById("editor")!})
  clock.advance(100)
  const out = {docLength: doc.length, viewport: [view.viewport.from, view.viewport.to], ms: Date.now() - t0}
  view.destroy()
  return out
}
;(globalThis as any).__probe = () => CASE == "below" ? mount(999999, true) : CASE == "exact" ? mount(1000000, true) : mount(1000001, false)
