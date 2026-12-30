import {openBrowser} from "@harness/browser"
import {encode, fixtureWriter, flushWrites} from "@harness/lib"
const b = await openBrowser({crate: "ferrum-view", chunk: "view"})
const engine = await b.stamp("linux")
const write = fixtureWriter("docs/workflow/trials/opus-5-6/opus-5-6/fixtures/view-157.jsonl", true)
const $ = (n: string) => ({$: n})
let i = 0
async function add(c: any) {
  const input = encode({engine, ...c}), out = await b.run(input)
  console.log(c.case, JSON.stringify(out).slice(0, 1200))
  write("trial", [], input, out, "F" + String(++i).padStart(4, "0"))
}
for (const [name, text] of [["applies", "abXc"], ["nothing", "abc"]] as const) await add({case: "trial.pendingRecord." + name,
  note: "a mutation record pending at a dispatch with no delayed flush is discarded by observer.clear",
  steps: [{op: "list", of: [], as: "log"}, {op: "page.capture", log: $("log"), what: "unhandledrejection"},
    {op: "view.create", config: {doc: "abc\ndef", parent: true, extensions: [{op: "ext.updateListener", log: $("log"), name: "L", show: ["tr", "doc"]}]}, as: "v"},
    {op: "clock.advance", ms: 50}, {op: "view.focus", view: $("v")}, {op: "input.mouse", type: "mouseMoved", x: 790, y: 590},
    {op: "view.mutateText", view: $("v"), index: 0, text}, {op: "view.dispatch", view: $("v"), args: [{}]},
    {op: "input.mouse", type: "mouseMoved", x: 790, y: 590}, {op: "clock.advance", ms: 50},
    {op: "view.doc", view: $("v"), as: "doc"}, {op: "copy", of: $("log"), as: "log2"}],
  out: {doc: $("doc"), log: $("log2")}})
await flushWrites(); await b.close()
