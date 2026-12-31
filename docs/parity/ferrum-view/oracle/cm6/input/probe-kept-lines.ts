// Probe programs of chunk `input` (ferrum-view), run "Kept lines" (docs/parity/ferrum-view/cards/spec-auditor.md "kept
// lines: input"): one program for each situation the reasons of the rows 1350, 1520 and 1526 of
// docs/parity/ferrum-view/raw/input-mutants.jsonl have to hold in (the view reconfigured, its whole state replaced, the view
// destroyed, a second view, several ranges, the document and the drawn lines changed since the last measure). In each the
// platform selects (mirrors/cm6/view/src/domchange.ts:164), and the content and a block gap come into the window
// (mirrors/cm6/view/src/domobserver.ts:123, :131). It writes no fixture: OUT=<file> is required, for a run of the mutants on it:
//   OUT=<file> npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/probe-kept-lines.ts
//   python3 tools/spec_mutants.py ferrum-view input --ids 1350,1520,1526 --fixtures <file> --cut 30 --min-ms 60000
// 2026-12-31: the three survive on the six programs; all of them reach 123 and 131, and all but P3 reach 164.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"

const $ = (name: string) => ({$: name}), op = (name: string, args: any = {}): any => ({op: name, ...args}), st = (as: string, e: any) => ({...e, as})
const V = $("v"), adv = (ms: number) => op("clock.advance", {ms}), idle = op("input.mouse", {type: "mouseMoved", x: 790, y: 590})
const top = (y: number) => op("page.style", {prop: "top", value: y + "px"})
const pick = (anchor: number, head: number, view = V) => op("page.select", {view, anchor, head})
const doc = op("lines", {count: 1000, text: "xy"})
const create = (as: string, more: any = {}) => st(as, op("view.create", {doc, ...more, extensions: [op("ext.allowMultiple"), op("ext.trLog", {log: $("log"), show: ["sel", "userEvent"]}),
  op("ext.handlers", {log: $("log"), kind: "handlers", map: {scroll: {name: "scroll handler", show: ["at"]}}})]}))
/** The platform selects; the content leaves the window and comes back; a gap comes into the window. */
const all = (view = V) => [pick(0, 4, view), top(3000), idle, op("view.requestMeasure", {view}), adv(16), top(0), idle, adv(100), top(-3000), idle, adv(100), top(0), idle, adv(100), pick(1, 1, view)]
const programs: [string, any[]][] = [
  ["reconfigured", [create("v"), adv(100), idle, op("view.dispatch", {view: V, specs: [op("record", {of: {effects: op("effect.appendConfig", {ext: op("ext.lineWrapping")})}})]}), ...all()]],
  ["the whole state replaced", [create("v"), adv(100), idle, op("view.setState", {view: V, doc}), ...all()]],
  ["destroyed with reports due", [create("v"), adv(100), idle, top(-3000), idle, adv(100), top(0), op("view.destroy", {view: V}), idle, op("view.observerFlush", {view: V}), adv(100)]],
  ["a second view", [create("v"), create("w"), adv(100), idle, ...all(), ...all($("w"))]],
  ["several ranges", [create("v", {selection: op("selection.make", {ranges: [[1, 1], [6, 8], [12, 12]], main: 1})}), adv(100), idle, ...all()]],
  ["changed since the last measure", [create("v"), adv(100), idle, op("view.dispatch", {view: V, specs: [{changes: {from: 0, to: 1500, insert: "ab\ncd\n"}}]}), pick(3, 5), top(-3000), idle, pick(400, 401), adv(100), top(0), idle, adv(100)]],
]

async function main() {
  if (!process.env.OUT) throw new Error("probe-kept-lines: OUT=<file> is required")
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"}), engine = await b.stamp("linux"), write = fixtureWriter(process.env.OUT)
  programs.forEach(([name, steps], i) => {
    const input = {steps: [st("log", op("list", {of: []})), ...steps, st("selection", op("view.selection", {view: V}))], out: {selection: $("selection"), log: $("log")}, case: name, platform: "linux", engine}
    write("view.cm6.001", [], input, b.run(encode(input), 60000), "P" + (i + 1))
  })
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
