import {openBrowser} from "@harness/browser"
import {encode, fixtureWriter, flushWrites} from "@harness/lib"
const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
const engine = await b.stamp("safari")
const write = fixtureWriter("docs/workflow/trials/opus-5-6/opus-5-6/fixtures/tooltip-113.jsonl", true)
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
await add({case: "trial.safari.hiddenThenShown", platform: "safari", note: "the first tooltip is placed, hidden (no anchor), measured again and shown, in an untransformed editor",
  steps: [...setup(at(46)), styles("placed"), {op: "cell.set", cell: $("cell"), value: null}, ...again, styles("hidden"), ...again,
    {op: "cell.set", cell: $("cell"), value: at(46)}, ...again, styles("shown")], out: {placed: $("placed"), hidden: $("hidden"), shown: $("shown")}})
await flushWrites(); await b.close()
