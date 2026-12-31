// Generator of chunk `tooltip` (ferrum-view), run *Standing cases* (docs/parity/ferrum-view/cards/spec-auditor.md
// "standing cases: heights, tooltip", item 2; docs/decisions/ferrum-view.md "2026-12-31 · S5 call 16 (4)", Q200): what a
// hover source with no tooltip leaves alone. Its field keeps the same empty array through a transaction
// (mirrors/cm6/view/src/tooltip.ts:828-855), so that the tooltips of another source are not combined anew: their client
// views are told of the update and of nothing else. It appends to docs/parity/ferrum-view/fixtures/tooltip.jsonl after
// gen-fix-3.ts's F0728 (fixtureWriter(path, false), ids from F0729); oracle/cm6/order.json runs it last. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/tooltip/gen-fix-4.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op; this run added none), run in the linux page of
// tools/cm6/browser.ts, each program in a fresh document and realm. No expected value is written here.
//
// Seed: none: every case is fixed (no draw from rng). Count: the constant COUNT, checked at the end.
// Both cases: two hover sources. `shown` has no option and shows three tooltips at one position, the first two of one
//   create function (two views of it: a set of tooltips combined anew would keep one of them and destroy the other,
//   tooltip.ts:48-73), the third of another. `empty` has a hiding option and shows none. Each client view logs mount,
//   update, positioned and destroy. The log is read (and emptied) once the tooltips are placed; then after each of three
//   transactions, at once and after the measure that may follow: a selection; an effect of another extension; an
//   insertion at the document's end (which gives the shown source's field a new array, so the host is made anew: what a
//   new array does). After each, whether each field's array is the one it held before, and what the host shows.
// Case empty.hideOnChange: `empty` has hideOnChange: true (:831).
// Case empty.hideOn: `empty` has a hideOn function (:834), whose calls are recorded.
// Variants, in the case's name (the interpreter reads no variant key): ASCII, and .astral with U+1D400 (two UTF-16
//   units) before the document's text.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the empty value is the case; single element / many: one source with three tooltips, one with none;
//   equal and duplicate elements: two tooltips of one create function at one position;
//   adjacent, overlapping, nested, unsorted input: not applicable (one position);
//   boundaries: an insertion at the document's end; consumer and extreme values: hideOn is lsp-client's, tr =>
//     tr.docChanged (mirrors/cm6/lsp-client/src/hover.ts:15);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ASCII and astral; the others not applicable (no line break is
//     read);
//   100 times the typical size: not applicable.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/tooltip.jsonl"
const ROWS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 729
const COUNT = 4
const DRY = !!process.env.DRY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(ROWS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "tooltip") ITEM[r.id] = r.item_id }
const BEHAVIORS = ["view.hoverTooltip.B10", "view.HoverTooltipHost.update.B1"]

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const adv = (ms: number) => op("clock.advance", {ms})
const box = (name: string, extra: any = {}) => op("create.box", {name, log: $("log"), width: 60, height: 20, methods: ["mount", "update", "positioned", "destroy"], ...extra})
const field = (as: string, ext: string) => st(as, op("hover.value", {view: V, ext: $(ext)}))

const options: Record<string, any> = {
  "empty.hideOnChange": {options: {hideOnChange: true}},
  "empty.hideOn": {hideOn: op("fn.hideOn", {calls: $("hideCalls")})},
}

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
  const engine = await b.stamp("linux")
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  for (const name of Object.keys(options)) for (const prefix of ["", "\u{1D400}"]) {
    if (!DRY) for (const b of BEHAVIORS) if (!ITEM[b]) throw new Error("gen-fix-4: unknown behavior " + b)
    const at = prefix.length, doc = prefix + "one two three\nfour five six"
    const steps: any[] = [
      ...["log", "calls", "hideCalls"].map(as => st(as, op("list", {of: []}))), st("n", op("record", {of: {value: 0}})),
      st("a", box("a", {counter: $("n")})), st("b", box("b")),
      st("shown", op("ext.hoverTooltip", {source: op("source.make", {calls: $("calls"), answer: "many", tips: [{create: $("a")}, {create: $("a")}, {create: $("b")}]})})),
      st("empty", op("ext.hoverTooltip", {source: op("source.make", {calls: $("calls"), answer: "one", tips: [{create: $("b")}]}), ...options[name]})),
      st("v", op("view.mount", {doc, extensions: [$("shown"), $("empty")]})), adv(100),
      op("activateHover", {view: V, pos: at + 5, side: 1, tooltip: $("shown"), until: "never"}), adv(100),
      st("log0", op("log.take", {of: $("log")})), st("host0", op("hover.host", {view: V})),
      st("active", op("hover.active", {view: V, ext: $("shown")})), st("none", op("hover.active", {view: V, ext: $("empty")})),
    ]
    const out: any = {opened: {told: $("log0"), host: $("host0"), shown: $("active"), empty: $("none")}}
    const transactions: Record<string, any> = {
      selection: {selection: {anchor: at + 3}},
      effect: op("record", {of: {effects: op("effect.carrying", {value: op("let", {value: 1})})}}),
      insertion: {changes: {from: doc.length, insert: "!"}},
    }
    for (const [t, spec] of Object.entries(transactions)) {
      steps.push(field(t + "S0", "shown"), field(t + "E0", "empty"), op("view.dispatch", {view: V, spec}),
        st(t + "Now", op("log.take", {of: $("log")})), adv(100), st(t + "Later", op("log.take", {of: $("log")})),
        st(t + "S", op("same", {a: $(t + "S0"), b: op("hover.value", {view: V, ext: $("shown")})})),
        st(t + "E", op("same", {a: $(t + "E0"), b: op("hover.value", {view: V, ext: $("empty")})})),
        st(t + "Host", op("hover.host", {view: V})))
      out[t] = {told: $(t + "Now"), toldAfterMeasure: $(t + "Later"), sameShown: $(t + "S"), sameEmpty: $(t + "E"), host: $(t + "Host")}
    }
    out.hideCalls = $("hideCalls")
    const input = {steps, out, case: name + (prefix ? ".astral" : ""), engine}
    const id = "F" + String(FIRST_ID + n++).padStart(4, "0")
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, input.case, JSON.stringify(r, null, 1))))
    else write!(ITEM[BEHAVIORS[0]], BEHAVIORS, input, b.run(encode(input), 60000), id)
  }
  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-fix-4: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
