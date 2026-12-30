// render, run after the second sample's fix runs: the single-line scenarios of probe-step-319.ts as programs of
// render/interp.ts, written to a file OUT names (not to fixtures/render.jsonl) for a trial of raw/render-mutants.jsonl
// rows 737, 741 and 743 (mirrors/cm6/view/src/tile.ts:319-320, LineTile.resolveInline) under cm6's own mutants:
//   OUT=<file> npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/probe-step-319-mutants.ts
//   python3 tools/spec_mutants.py ferrum-view render --ids 737,741,743 --fixtures <file>
// Each program mounts a view whose decorations come from a field mapped through changes (decoField), then, after the
// first measure and after each update, calls line.resolveInline on the line tile at every position of the line, with
// sides -2 to 2 and forCoords false and true. Seed: none (fixed cases).
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
let wid = 0
const W = (name: string, hidden = false) => op("widget.make", {log: $("log"), cls: hidden ? "hidden" : "inline", name})
const w = (at: number, name: string, side: number, hidden = false) => op("deco.range", {of: op("deco.widget", {widget: W(name, hidden), side}), from: at})
const rep = (from: number, to: number, name?: string, spec: any = {}) =>
  op("deco.range", {of: op("deco.replace", name ? {...spec, widget: W(name)} : spec), from, to})
const mark = (from: number, to: number, cls = "m") => op("deco.range", {of: op("deco.mark", {spec: {class: cls}}), from, to})
const apply = (doc: string, ch: any) => { const cs = Array.isArray(ch) ? ch : [ch]; let out = doc
  for (const c of [...cs].sort((a, b) => b.from - a.from)) out = out.slice(0, c.from) + (c.insert ?? "") + out.slice(c.to ?? c.from); return out }

type S = [string, string, () => any[], any[], boolean]
const scenarios: S[] = [
  ["pointsAndReplace", "ab cd ef gh", () => [w(2, "A", 1), w(2, "B", -1), w(5, "H", 1, true), rep(6, 8, "R"), mark(1, 9)],
    [{changes: {from: 2, insert: "x"}}, {changes: {from: 7, insert: "y"}}, {changes: {from: 6, to: 9}}], false],
  ["insideReplace", "0123456789abcdef", () => [rep(2, 12, "R"), w(2, "P", 1), w(12, "Q", 1), w(12, "S", -1), w(2, "T", -1, true)],
    [{changes: {from: 5, insert: "x"}}, {changes: {from: 3, to: 9}}, {changes: {from: 2, insert: "z"}}], false],
  ["inclusive", "0123456789abcdef", () => [rep(4, 8, "I", {inclusive: true}), rep(10, 10, "E", {inclusive: true}), w(10, "P", 1), w(8, "H", 1, true)],
    [{changes: {from: 8, insert: "x"}}, {changes: {from: 10, insert: "z"}}], false],
  ["markEdges", "abcdefgh", () => [mark(0, 3, "m"), w(3, "H", 1, true), w(3, "P", 1), mark(3, 6, "n"), w(6, "Q", -1), w(6, "R", 1)],
    [{changes: {from: 3, insert: "x"}}, {changes: {from: 6, to: 7}}], false],
  ["wrapped", "aaaa bbbb cccc dddd", () => [w(5, "H", 1, true), w(10, "P", 1), w(10, "G", -1, true), rep(15, 17, "R")],
    [{changes: {from: 5, insert: "x "}}], true],
]
async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(process.env.OUT!, true)
  scenarios.forEach(([name, doc0, init, updates, wrap], n) => {
    const steps: any[] = [st("log", op("list", {of: []})), st("f", op("decoField.make", {init: init()}))]
    const ext: any[] = [op("decoField.ext", {of: $("f")})]
    if (wrap) ext.push(op("ext.lineWrapping"), op("ext.theme", {spec: {"&": {width: "60px"}}}))
    steps.push(st("v", op("view.mount", {doc: doc0, extensions: ext})), op("clock.advance", {ms: 100}))
    const out: any = {}
    let doc = doc0, k = 0
    const sweep = () => { const keys: string[] = []
      steps.push(st("line" + k, op("tile.at", {view: $("v"), path: [0]})))
      for (let pos = 0; pos <= doc.length; pos++) for (const side of [-2, -1, 0, 1, 2]) for (const fc of [false, true]) {
        const as = `r${k}_${pos}_${side + 2}_${fc ? 1 : 0}`
        steps.push(st(as, op("line.resolveInline", {of: $("line" + k), pos, side, forCoords: fc}))); out[as] = $(as) }
      k++ }
    sweep()
    for (const u of updates) { steps.push(op("view.dispatch", {view: $("v"), spec: u}), op("clock.advance", {ms: 100})); doc = apply(doc, u.changes); sweep() }
    const input = {engine, case: "trial." + name, variant: "ascii", steps, out}
    write("view.cm6.037", ["view.LineTile.resolveInline.render.B1"], input, b.run(input), `F${9001 + n}`)
  })
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
