import {openBrowser} from "@harness/browser"
import {encode, fixtureWriter, flushWrites} from "@harness/lib"
const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
const engine = await b.stamp("safari")
const write = fixtureWriter("docs/workflow/trials/opus-5-6/opus-5-6/fixtures/tooltip-115.jsonl", true)
const $ = (n: string) => ({$: n})
let i = 0
async function add(c: any) {
  const input = encode({engine, ...c}), out = await b.run(input)
  console.log(c.case, JSON.stringify(out).slice(0, 1200))
  write("trial", [], input, out, "F" + String(++i).padStart(4, "0"))
}
const doc = "one two three\nfour five six"
const at = (left: number) => ({left, right: left, top: 10, bottom: 24})
const styles = (as: string) => ({op: "tooltips.styles", view: $("v"), as})
const setup = (cell: any, ext: any[] = []) => [{op: "cell.make", value: cell, as: "cell"},
  {op: "tooltip.make", pos: 5, create: {op: "create.box", name: "t", width: 100, height: 40, getCoords: {op: "fn.coords", cell: $("cell")}}, as: "t"},
  {op: "view.mount", doc, extensions: [{op: "ext.showTooltip", tooltip: $("t")}, ...ext], as: "v"}, {op: "clock.advance", ms: 100}]
const again = [{op: "repositionTooltips", view: $("v")}, {op: "clock.advance", ms: 100}]
await add({case: "trial.safari.translated.horizontally", platform: "safari", note: "an editor translated only horizontally before the first measure",
  steps: [...setup(at(46), [{op: "ext.theme", spec: {"&": {transform: "translate(10px, 0px)"}}}]), styles("placed")], out: {placed: $("placed")}})
await flushWrites(); await b.close()
