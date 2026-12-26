// Probe of the tooltip part 1 survivor run (docs/parity/ferrum-view/cards/spec-auditor.md "tooltip part 1, survivors"):
// whether a program can move the page's clock back, as the false side of the time test at
// mirrors/cm6/view/src/tooltip.ts:180 needs (Date.now() 50 ms or more before lastTransaction, set at :216). It runs, in
// the page of tools/cm6/browser.ts, a view with a tooltip, an update with transactions, then clock.advance with ms -60.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/tooltip/probe-mut-clock.mts
// Recorded result (2026-12-26): {"error":{"name":"Error","message":"clock.advance: ms must be a number >= 0"}}:
// tools/cm6/page.ts:58
// rejects a negative ms, and no other op sets Date.now() (tools/cm6/browser.ts, CLOCK: the clock moves only by
// clock.advance), so no program reaches a clock that goes back.
import {openBrowser} from "@harness/browser"
import {encode} from "@harness/lib"

const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
const engine = await b.stamp("linux")
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const input = encode({engine, steps: [
  {...op("create.box", {name: "t", width: 60, height: 20}), as: "c"},
  {...op("tooltip.make", {pos: 5, create: {$: "c"}}), as: "t"},
  {...op("view.mount", {doc: "one two three", extensions: [op("ext.showTooltip", {tooltip: {$: "t"}})]}), as: "v"},
  op("clock.advance", {ms: 100}),
  op("view.dispatch", {view: {$: "v"}, spec: {selection: {anchor: 1}}}),
  {...op("clock.now"), as: "before"},
  op("clock.advance", {ms: -60}),
  {...op("clock.now"), as: "after"},
], out: {before: {$: "before"}, after: {$: "after"}}})
console.log(JSON.stringify(await b.run(input)))
await b.close()
