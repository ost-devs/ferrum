import {openBrowser} from "@harness/browser"
import {encode, fixtureWriter, flushWrites} from "@harness/lib"
const b = await openBrowser({crate: "ferrum-view", chunk: "heights"})
const engine = await b.stamp("linux")
const write = fixtureWriter("docs/workflow/trials/opus-5-6/opus-5-6/fixtures/heights-671.jsonl", true)
const $ = (n: string) => ({$: n})
const rep = (key: string, from: number, to: number, h: number) => ({op: "deco.range", from, to,
  of: {op: "deco.replace", block: true, widget: {op: "widget", key, estimatedHeight: h, block: true}}})
const small: any[] = []
for (let p = 0, i = 0; p < 5000; p += 19, i++) small.push(rep("s" + i, p, Math.min(5000, p + 19), i ? 0 : 300))
const config = (set: any) => ({op: "list", of: [{op: "ext.height", px: 300}, {op: "ext.decorations", set}]})
const steps: any[] = [
  {op: "concat", of: [{op: "repeat", text: "x", count: 5000}, "\n", "xxxxxxxxxx"], as: "doc"},
  {op: "view.new", doc: $("doc"), mount: true, extensions: [config({op: "deco.set", of: [rep("a", 0, 5000, 300), rep("b", 5001, 5011, 40)]})], as: "v"},
  {op: "clock.advance", ms: 50},
  {op: "map.info", of: {op: "vs.heightMap", view: $("v")}, as: "m1"}, {op: "vs.lineGaps", view: $("v"), as: "g1"},
  // StateEffect.reconfigure.of(config): the interpreter has no op for it, so the effect is built as a record of a
  // StateEffect's members (type, value, is, map), read from an appendConfig effect and its class
  {op: "effect.appendConfig", ext: {op: "list", of: []}, as: "e"},
  {op: "item", of: {op: "item", of: $("e"), index: "constructor"}, index: "reconfigure", as: "type"},
  {op: "view.dispatch", view: $("v"), effects: [{op: "record", of: {type: $("type"), is: {op: "item", of: $("e"), index: "is"},
    map: {op: "item", of: $("e"), index: "map"}, value: config({op: "deco.set", of: [...small, rep("c", 5001, 5011, 40)]})}}]},
  {op: "copy", of: {op: "vs.lineGaps", view: $("v")}, as: "g2"}, {op: "map.info", of: {op: "vs.heightMap", view: $("v")}, as: "m2"},
  {op: "view.visibleRanges", view: $("v"), as: "r2"},
  {op: "count", of: {op: "view.viewportLineBlocks", view: $("v")}, as: "n2"},
]
const input = encode({engine, case: "trial.staleBlockLine",
  note: "a reconfigure swaps one block replace of 5000 for 264 block replaces of at most 19, same total height: viewportLines stays, lineStructure finds no point of 20 or more",
  steps, out: {m1: $("m1"), g1: $("g1"), m2: $("m2"), g2: $("g2"), r2: $("r2"), n2: $("n2")}})
const out = await b.run(input)
console.log(JSON.stringify(out).slice(0, 1500))
write("trial", [], input, out, "F0001")
await flushWrites(); await b.close()
