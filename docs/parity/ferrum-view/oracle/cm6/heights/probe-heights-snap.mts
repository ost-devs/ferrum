// Probe of the S2 fix run (docs/parity/ferrum-view/cards/spec-auditor.md "S2 fix" item 2) for the corrected text of
// view.ViewState.ensureLineGaps.B6 (docs/parity/ferrum-view/raw/heights-behaviors.jsonl): runs, through the heights
// chunk's interpreter (docs/parity/ferrum-view/oracle/cm6/heights/interp.ts) in the browser runner's page, the program
// of fixture F0368 (case gaps.snap, ascii) with the visible ranges recorded before each scroll. The snapping at
// mirrors/cm6/view/src/viewstate.ts:477-482 runs only when the new gap's end lies inside one of the visible ranges the
// measure starts from (`mayMeasure.visibleRanges`), so the ranges before each scroll say which steps reach it.
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/probe-heights-snap.mts
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"

const f = readFileSync("docs/parity/ferrum-view/fixtures/heights.jsonl", "utf8").split("\n").filter(Boolean).map(l => JSON.parse(l))
const b = await openBrowser({crate: "ferrum-view", chunk: "heights"})
try {
  for (const id of ["F0368", "F0369"]) {
    const input = JSON.parse(JSON.stringify(f.find(r => r.id == id).input))
    const steps: any[] = []
    let n = 0
    for (const s of input.steps) {
      if (s.op == "view.scroll") steps.push({op: "view.visibleRanges", view: s.view, as: `before${n++}`})
      steps.push(s)
    }
    input.steps = steps
    input.out = {steps: input.out, before: [0, 1, 2].map(i => ({$: `before${i}`}))}
    const out = await b.run(input)
    console.log(id, JSON.stringify(out.ok ? {before: out.ok.before, gaps: out.ok.steps.map((s: any) => s.gaps.map((g: any) => [g.from, g.to])),
      starts: out.ok.steps.map((s: any) => s.starts)} : out))
  }
} finally { await b.close() }
