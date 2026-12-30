import {openBrowser} from "@harness/browser"
import {encode, fixtureWriter, flushWrites} from "@harness/lib"
const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
const engine = await b.stamp("linux")
const write = fixtureWriter("docs/workflow/trials/opus-5-6/opus-5-6/fixtures/tooltip-367.jsonl", true)
const $ = (n: string) => ({$: n})
let i = 0
async function add(c: any) {
  const input = encode({engine, ...c}), out = await b.run(input)
  console.log(c.case, JSON.stringify(out).slice(0, 1200))
  write("trial", [], input, out, "F" + String(++i).padStart(4, "0"))
}
const doc = "one two three\nfour five six"
const box = {op: "create.box", name: "a", log: $("log"), counter: $("n"), width: 60, height: 20, methods: ["mount", "update", "destroy", "positioned"]}
for (const [name, opts] of [["hideOnChange", {options: {hideOnChange: true}}], ["hideOn", {hideOn: {op: "fn.hideOn", calls: $("hideCalls")}}]] as const)
  await add({case: "trial.twoHoverSources." + name,
    note: "two hover sources, the first shows two tooltips with one create function, the second (which has a hiding option) shows none; a selection change",
    steps: [{op: "list", of: [], as: "log"}, {op: "list", of: [], as: "calls"}, {op: "list", of: [], as: "hideCalls"}, {op: "record", of: {value: 0}, as: "n"},
      {...box, as: "create"},
      {op: "ext.hoverTooltip", source: {op: "source.make", calls: $("calls"), answer: "many", tips: [{create: $("create")}, {create: $("create")}]}, as: "A"},
      {op: "ext.hoverTooltip", source: {op: "source.make", calls: $("calls"), answer: "one", range: [20, 21], tips: [{create: $("create")}]}, ...opts, as: "B"},
      {op: "view.mount", doc, extensions: [$("A"), $("B")], as: "v"}, {op: "clock.advance", ms: 100},
      {op: "activateHover", view: $("v"), pos: 5, side: 1, tooltip: $("A"), until: "never"}, {op: "clock.advance", ms: 100},
      {op: "hover.host", view: $("v"), as: "host1"}, {op: "copy", of: $("log"), as: "log1"},
      {op: "view.dispatch", view: $("v"), spec: {selection: {anchor: 3}}}, {op: "clock.advance", ms: 100},
      {op: "hover.host", view: $("v"), as: "host2"}, {op: "copy", of: $("log"), as: "log2"}],
    out: {host1: $("host1"), log1: $("log1"), host2: $("host2"), log2: $("log2"), hideCalls: $("hideCalls")}})
await flushWrites(); await b.close()
