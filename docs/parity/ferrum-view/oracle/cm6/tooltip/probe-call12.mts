// Probe of chunk `tooltip` (ferrum-view), S5 call 12. (a) What follows a hover source's rejected promise: whether the
// request stays pending, and whether the next update asks the source again (tooltip.ts:652-659, :703-711). (b) The box
// coordsForChar gives at the unit before a position that follows a cluster of several characters (tooltip.ts:687), beside
// the box at the cluster's start.
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/tooltip/probe-call12.mts
import {openBrowser} from "@harness/browser"
const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
const engine = await b.stamp("linux"), $ = (n: string) => ({$: n}), V = $("v")
const list = (as: string) => ({op: "list", of: [], as}), adv = (ms: number) => ({op: "clock.advance", ms})
const move = (x: number) => ({op: "input.mouse", type: "mouseMoved", x, y: 7, button: "none"})
const view = (doc: string, answer: string, extra: any = {}) => [list("errors"), list("calls"),
  {op: "source.make", calls: $("calls"), answer, ...extra, as: "src"},
  {op: "ext.hoverTooltip", source: $("src"), options: {hoverTime: 10}, as: "ext"},
  {op: "view.mount", doc, extensions: [$("ext"), {op: "ext.exceptionSink", log: $("errors")}], as: "v"}, adv(100)]
const read = (as: string) => [{op: "hover.pending", view: V, ext: $("ext"), as: as + "p"}, {op: "copy", of: $("calls"), as: as + "c"}]
const show = async (name: string, steps: any[], out: any) => console.log(name, JSON.stringify(await b.run({steps, out, engine} as any, 30000)))
const three = (n: string) => ({[n + "pending"]: $(n + "p"), [n + "calls"]: $(n + "c")})
await show("rejected", [...view("hello world", "deferred"), move(31), adv(20), ...read("a"),
  {op: "deferred.reject", source: $("src"), index: 0, message: "boom"}, adv(100), ...read("b"),
  {op: "view.dispatch", view: V, spec: {selection: {anchor: 1}}}, adv(25), ...read("c")],
  {...three("a"), ...three("b"), ...three("c"), errors: $("errors")})
const doc = "a\u{1F469}\u200D\u{1F469}\u200D\u{1F467}b"
await show("cluster boxes", [...view(doc, "one", {tips: []}), ...[1, 8, 9].map(pos => ({op: "capture", do: {op: "view.coordsForChar", view: V, pos}, as: "k" + pos}))],
  {k1: $("k1"), k8: $("k8"), k9: $("k9")})
await b.close()
