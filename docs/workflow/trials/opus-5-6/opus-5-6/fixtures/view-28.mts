import {openBrowser} from "@harness/browser"
import {encode, fixtureWriter, flushWrites} from "@harness/lib"
const b = await openBrowser({crate: "ferrum-view", chunk: "view"})
const engine = await b.stamp("linux")
const write = fixtureWriter("docs/workflow/trials/opus-5-6/opus-5-6/fixtures/view-28.jsonl", true)
const $ = (n: string) => ({$: n})
let i = 0
async function add(c: any) {
  const input = encode({engine, ...c}), out = await b.run(input)
  console.log(c.case, JSON.stringify(out).slice(0, 1200))
  write("trial", [], input, out, "F" + String(++i).padStart(4, "0"))
}
for (const [rect, x] of [[{left: 300, right: 308, top: 40, bottom: 60}, "nearest"], [{left: 300, right: 308, top: 300, bottom: 320}, "start"]] as const)
  await add({op: "dom.scrollRectIntoView", side: 1, x, y: "nearest", rect, overflow: ["auto", "hidden"], case: "trial.scrollsOnlyX." + x,
    note: "a container that scrolls only horizontally makes its horizontal move"})
await flushWrites(); await b.close()
