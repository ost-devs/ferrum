// Killing program for tooltip:367 (mirrors/cm6/view/src/tooltip.ts:831, `if (value.length)` forced true).
// Two hoverTooltip extensions: A is opened by activateHover (locked, until "never") and shown through the hover host;
// B stays empty and has a hideOn function. An effect-only transaction then reaches B's field update with an empty
// value: the original keeps the same [] (no recompute downstream), the mutant runs value.filter and returns a new [],
// so showHoverTooltip and showHoverTooltipHost recompute, showTooltip's input changes, the tooltip plugin's manager
// reports an update and requests a measure, and the hosted view's `positioned` runs once more.
// from the tree: npx tsx --tsconfig .harness/view/tsconfig.json <this file>
import {openBrowser} from "@harness/browser"
import {encode, fixtureWriter, flushWrites} from "@harness/lib"

const OUT = "docs/workflow/trials/opus-5-6/opus-5-5/fixtures/tooltip-367.jsonl"
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const steps: any[] = []
const out: Record<string, any> = {}
const let_ = (as: string, e: any) => { steps.push({...e, as}); return $(as) }
const o = (as: string, e: any) => { const r = let_(as, e); out[as] = r; return r }
const adv = (ms = 100) => steps.push(op("clock.advance", {ms}))

let_("log", op("list", {of: []}))
let_("callsA", op("list", {of: []}))
let_("srcA", op("source.make", {calls: $("callsA"), answer: "one",
  tips: [{create: op("create.box", {name: "a", text: "a", log: $("log"), methods: ["positioned", "update"]})}]}))
let_("extA", op("ext.hoverTooltip", {source: $("srcA"), options: {hoverTime: 10}}))
let_("callsB", op("list", {of: []}))
let_("hideCalls", op("list", {of: []}))
let_("srcB", op("source.make", {calls: $("callsB"), answer: "one",
  tips: [{create: op("create.box", {name: "b", text: "b", log: $("log"), methods: ["positioned"]})}]}))
let_("hideB", op("fn.hideOn", {calls: $("hideCalls")}))
let_("extB", op("ext.hoverTooltip", {source: $("srcB"), options: {hoverTime: 10}, hideOn: $("hideB")}))
let_("v", op("view.mount", {doc: "one two three\nfour five", extensions: [$("extA"), $("extB")]}))
adv()
steps.push(op("activateHover", {view: $("v"), pos: 4, side: 1, tooltip: $("extA"), until: "never"}))
adv()
o("shownA", op("hover.active", {view: $("v"), ext: $("extA")}))
o("shownB", op("hover.active", {view: $("v"), ext: $("extB")}))
o("logBefore", op("log.take", {of: $("log")}))
o("stateBefore", op("tooltipPlugin.state", {view: $("v")}))
steps.push(op("view.dispatch", {view: $("v"), spec: op("record", {of: {effects: op("effect.carrying", {value: op("let", {value: 1})})}})}))
o("stateAfterDispatch", op("tooltipPlugin.state", {view: $("v")}))
adv()
o("logAfter", op("log.take", {of: $("log")}))
o("hideCalls", op("log.take", {of: $("hideCalls")}))

const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
const engine = await b.stamp("linux")
const write = fixtureWriter(OUT, true)
const input = encode({engine, case: "kill367.emptyFieldIdentity", note: "two hover tooltips, A shown by activateHover, B empty with hideOn; an effect-only transaction: the original keeps B's empty array, so no measure follows; tooltip.ts:831 forced true gives B a new empty array and the hover host's tooltip is recomputed, so the plugin measures and A's view is positioned again", steps, out})
const res = await b.run(input)
console.log(JSON.stringify(res))
write("trial", [], input, res, "F0001")
await flushWrites(); await b.close()
