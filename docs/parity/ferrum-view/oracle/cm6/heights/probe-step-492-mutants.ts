// heights, run after the second sample's fix runs: the cases of probe-step-492.ts as programs of heights/interp.ts,
// written to a file OUT names (not to fixtures/heights.jsonl) for a trial of raw/heights-mutants.jsonl rows 671 to 674
// (mirrors/cm6/view/src/viewstate.ts:492, ViewState.ensureLineGaps): the four mutants run on these programs survive.
//   OUT=<file> npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/probe-step-492-mutants.ts
//   python3 tools/spec_mutants.py ferrum-view heights --ids 671,672,673,674 --fixtures <file>
// Each program mounts a view of 300 px height with block replaces (and inline replaces from another set) and reads
// viewState.lineGaps and the viewport after the first measure and after each scroll it names. Seed: none (fixed cases).
import {fixtureWriter} from "@harness/lib"
import {openBrowser} from "@harness/browser"
type V = {$: string}
class P { steps: any[] = []; private i = 0
  s(op: string, args: any = {}): V { const as = "v" + this.i++; this.steps.push({op, ...args, as}); return {$: as} }
  d(op: string, args: any = {}): void { this.steps.push({op, ...args}) } }
const cases: [string, (p: P) => any][] = []
const rep = (p: P, from: number, to: number, block = false) => p.s("deco.range", {of: p.s("deco.replace", block ? {block: true} : {}), from, to})
const sets = (p: P, ...ss: V[][]) => ss.map(s => p.s("ext.decorations", {set: p.s("deco.set", {of: s, sort: true})}))
function view(p: P, doc: any, exts: V[], scrolls: [number, number][] = []) {
  const view = p.s("view.new", {doc, extensions: [p.s("ext.height", {px: 300}), ...exts], mount: true})
  p.d("clock.advance", {ms: 50})
  const out: any[] = [p.s("vs.lineGaps", {view}), p.s("view.viewport", {view})]
  for (const [top, left] of scrolls) { p.d("view.scroll", {view, top, left}); p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16})
    out.push(p.s("vs.lineGaps", {view}), p.s("view.viewport", {view})) }
  return out
}
const X = (n: number) => "x".repeat(n)
cases.push(["blockMidLine", p => view(p, X(12000), sets(p, [rep(p, 100, 9000, true)]))])
cases.push(["blockLong", p => view(p, X(12000), sets(p, [rep(p, 100, 5000, true)]))])
cases.push(["cutByInline", p => view(p, X(12000), sets(p, [rep(p, 100, 11000, true)], [rep(p, 50, 3000)]))])
cases.push(["cutByInlineRev", p => view(p, X(12000), sets(p, [rep(p, 50, 3000)], [rep(p, 100, 11000, true)]))])
cases.push(["cutBySmall", p => view(p, X(12000), sets(p, [rep(p, 100, 9100, true)], [rep(p, 95, 105)]))])
cases.push(["nested", p => view(p, X(12000), sets(p, [rep(p, 1000, 6000, true)], [rep(p, 100, 11000, true)]))])
cases.push(["adjacent", p => view(p, X(12000), sets(p, [rep(p, 100, 5000, true)], [rep(p, 5000, 11000, true)]))])
cases.push(["wrap", p => view(p, X(40000), [p.s("ext.lineWrapping"), ...sets(p, [rep(p, 100, 30000, true)])])])
cases.push(["wrapCut", p => view(p, X(40000), [p.s("ext.lineWrapping"), ...sets(p, [rep(p, 100, 30000, true)], [rep(p, 50, 25000)])])])
cases.push(["scrolled", p => view(p, X(30).repeat(1).concat(("\n" + X(30)).repeat(2999), "\n", X(12000)),
  sets(p, [rep(p, 3000 * 31 + 100, 3000 * 31 + 11000, true)]), [[42000, 0], [1e9, 3000]])])
cases.push(["shortText", p => view(p, [X(3000), X(100), X(3999)].join("\n"), sets(p, [rep(p, 10, 2000)]))])
async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "heights"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(process.env.OUT!, true)
  cases.forEach(([name, run], n) => { const p = new P(); const out = run(p)
    const input = {engine, case: "trial." + name, variant: "ascii", steps: p.steps, out}
    write("view.cm6.004", ["view.ViewState.ensureLineGaps.B8"], input, b.run(input), `F${String(9001 + n)}`) })
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
