import {openBrowser} from "@harness/browser"
import {encode, fixtureWriter, flushWrites} from "@harness/lib"
const b = await openBrowser({crate: "ferrum-view", chunk: "heights"})
const engine = await b.stamp("linux")
const write = fixtureWriter("docs/workflow/trials/opus-5-6/opus-5-6/fixtures/heights-571.jsonl", true)
const $ = (n: string) => ({$: n})
const measure = [{op: "view.requestMeasure", view: $("v")}, {op: "clock.advance", ms: 16}]
let i = 0
const wset = (key: string, est: number, pos: number, dom?: number) => ({op: "deco.set", of: [{op: "deco.range", from: pos,
  of: {op: "deco.widget", block: true, side: -1, widget: {op: "widget", key, estimatedHeight: est, block: true, ...(dom ? {domHeight: dom} : {})}}}]})
for (const y of [3000, 20000, 1000000, 3000000]) for (const dom of [500, 900]) {
  const input = encode({engine, case: `trial.staleScaler.${y}.${dom}`,
    note: "a measure changes heights without moving the viewport (the scaler is not recomputed), then a scroll moves the viewport with no height change",
    steps: [
      {op: "concat", of: [{op: "repeat", text: "x\n", count: 9999}, "x"], as: "doc"},
      {op: "view.new", doc: $("doc"), mount: true, extensions: [{op: "ext.height", px: 300},
        {op: "ext.decorations", set: wset("far", 8000000, 19000)}], as: "v"},
      {op: "clock.advance", ms: 50}, ...measure,
      {op: "view.dispatch", view: $("v"), effects: [{op: "effect.appendConfig", ext: {op: "ext.decorations", set: wset("near", 10, 20, dom)}}]},
      ...measure,
      {op: "vs.scaler", view: $("v"), as: "s1"}, {op: "view.viewport", view: $("v"), as: "vp1"},
      {op: "view.scroll", view: $("v"), top: y}, ...measure,
      {op: "view.viewport", view: $("v"), as: "vp2"}, {op: "vs.scaler", view: $("v"), as: "s2"},
    ], out: {s1: $("s1"), vp1: $("vp1"), vp2: $("vp2"), s2: $("s2")}})
  const out = await b.run(input)
  console.log(y, dom, JSON.stringify(out).slice(0, 900))
  write("trial", [], input, out, "F" + String(++i).padStart(4, "0"))
}
await flushWrites(); await b.close()
