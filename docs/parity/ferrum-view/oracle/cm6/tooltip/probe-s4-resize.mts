// Probe of the tooltip matcher (S4): whether the window's resize event reaches the tooltip plugin's listener
// (mirrors/cm6/view/src/tooltip.ts:185) before the next step when page.resize (tools/cm6/page.ts) is followed by
// clock.advance directly, or by a second between op (a pointer move outside the editor). Cases, printed per line:
// "<width> <height> [extra] [noRO]" three runs each. Result of 2026-12-25: with ResizeObserver present every run
// re-placed the tooltip at the frame after measureSoon's 50 ms; with window.ResizeObserver undefined and no second
// between op the re-placement came in 1 of 3 runs at 500 by 300 and 0 of 3 at 800 by 500; with the second between op,
// in every run. docs/parity/ferrum-view/oracle/cm6/tooltip/gen-s4.ts (P.resize) adds that between op.
// Run: npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/tooltip/probe-s4-resize.mts
import {openBrowser} from "@harness/browser"
const $ = (n: string) => ({$: n})
const op = (name: string, a: any = {}) => ({op: name, ...a})
const DOC_P = "one two three\nfour five six\nseven eight\nnine"
function prog(w: number, h: number, extra: boolean, noRO: boolean) {
  const steps: any[] = []
  if (noRO) steps.push(op("page.removeGlobal", {name: "ResizeObserver"}))
  steps.push({...op("list", {of: []}), as: "log"})
  steps.push({...op("tooltip.make", {pos: 5, create: op("create.box", {name: "t", width: 100, height: 40, log: $("log"), methods: ["positioned"]})}), as: "t"})
  steps.push({...op("view.mount", {doc: DOC_P, extensions: [op("ext.showTooltip", {tooltip: $("t")})]}), as: "v"}, op("clock.advance", {ms: 100}))
  steps.push({...op("log.take", {of: $("log")}), as: "l0"})
  steps.push(op("page.resize", {width: w, height: h}))
  if (extra) steps.push(op("input.mouse", {type: "mouseMoved", x: 700, y: 590, button: "none"}))
  for (const t of [10, 40, 16, 100]) { steps.push(op("clock.advance", {ms: t})); steps.push({...op("log.take", {of: $("log")}), as: "l" + t}) }
  return {steps, out: {l10: $("l10"), l40: $("l40"), l16: $("l16"), l100: $("l100")}}
}
const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
for (const [w, h] of [[800, 500], [500, 300]]) for (const extra of [false, true]) for (const noRO of [false, true]) for (let i = 0; i < 3; i++)
  console.log(w, h, extra ? "extra" : "", noRO ? "noRO" : "", JSON.stringify(await b.run(prog(w, h, extra, noRO))))
await b.close()
