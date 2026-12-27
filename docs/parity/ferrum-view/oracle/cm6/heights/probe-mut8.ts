// Page probe of the S4 survivor run, heights part 8 (docs/parity/ferrum-view/cards/spec-auditor.md "heights part 8,
// survivors"), evidence for the `equivalent` of raw/heights-mutants.jsonl row 742 (`R` at the `&&` of
// mirrors/cm6/view/src/viewstate.ts:595, ViewState.lineBlockAtHeight's find predicate) and for question heights-q17.
// The forced predicate meets the original wherever each viewport line's top equals the previous line's bottom; this
// probe looks for a pair of consecutive viewport lines where they differ, under CSS transforms that make the measured
// heights other than the font's 22.390625 px.
// Case ulp: for each transform of the editor's <div id="editor"> (origin 0 0) in TRANSFORMS, a view of 1000 lines "x"
// 300 px high, measured twice, its scroller scrolled to 3000 px and measured twice again; it returns per transform {transform, scaleY, lines (the count of viewport lines),
// lineHeight (the second line's height), mismatches (the count of pairs whose bottom and next top differ), first (the
// first such pair as [to, bottom, next top], or null)}.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/heights/probe-mut8.ts
import {EditorView} from "@codemirror/view"

const TRANSFORMS = ["scale(0.7)", "scale(1.37)", "scale(1.00001)", "scale(0.3)"]

;(globalThis as any).__probe = () => {
  const clock = (globalThis as any).__ferrumClock
  const parent = document.getElementById("editor")!
  const ulp = []
  for (const transform of TRANSFORMS) {
    parent.style.transformOrigin = "0 0"
    parent.style.transform = transform
    const view = new EditorView({doc: "x\n".repeat(1000), parent, extensions: [EditorView.editorAttributes.of({style: "height: 300px"})]})
    clock.advance(50)
    for (let i = 0; i < 2; i++) { view.requestMeasure(); clock.advance(16) }
    view.scrollDOM.scrollTop = 3000
    for (let i = 0; i < 2; i++) { view.requestMeasure(); clock.advance(16) }
    const lines = view.viewportLineBlocks
    const pairs = lines.slice(1).map((b, i) => [lines[i].to, lines[i].bottom, b.top]).filter(([, bottom, top]) => bottom != top)
    ulp.push({transform, scaleY: view.scaleY, lines: lines.length, lineHeight: lines[1].height, mismatches: pairs.length,
      first: pairs.length ? pairs[0] : null})
    view.destroy()
  }
  parent.style.transform = ""
  return {ulp}
}
