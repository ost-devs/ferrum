// Generator of chunk `tooltip` (ferrum-view), run "input lengths" (docs/parity/ferrum-view/cards/spec-auditor.md "input
// lengths: input, tooltip, view", item 6): a hover source's request that is rejected stays pending. It appends to
// docs/parity/ferrum-view/fixtures/tooltip.jsonl after gen-fix-2.ts's F0726 (fixtureWriter(path, false), ids from
// F0727); oracle/cm6/order.json runs it last. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/tooltip/gen-fix-3.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op), run in the linux page of
// tools/cm6/browser.ts, each program in a fresh document and realm.
//
// Seed: none: every case is fixed (no draw from rng). Count: the constant COUNT, checked at the end.
// Case hover.rejected (the program of probe-call12.mts, case "rejected", carried on): the pointer rests, the source is
//   asked and its promise is rejected; 100 ms pass with the request pending and no new call; a transaction then drops the
//   request, and the source is asked again 20 ms later (not at 19); that answer is shown.
// Variants, in the case's name (the interpreter reads no variant key): hover.rejected is ASCII, hover.rejected.astral has
//   astral text (U+1D400, two UTF-16 units drawn 8 px wide, before the document's text).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: not applicable (a hover needs a character); single element / many: one request and the one after it;
//   equal and duplicate elements: the second request at the first one's position; adjacent, overlapping, nested,
//     unsorted input: not applicable (one pointer position); boundaries: 19 and 20 ms after the update;
//   consumer and extreme values: a source that answers later, as a language server's (mirrors/cm6/lsp-client/src/hover.ts);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ASCII and astral; the others not applicable (the position alone
//     is read);
//   100 times the typical size: not applicable (one request).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/tooltip.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 727
const COUNT = 2
const DRY = !!process.env.DRY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "tooltip") ITEM[r.id] = r.item_id }

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const adv = (ms: number) => op("clock.advance", {ms})
const pending = (as: string) => st(as, op("hover.pending", {view: V, ext: $("ext")}))
const calls = (as: string) => st(as, op("copy", {of: $("calls")}))

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "tooltip"})
  const engine = await b.stamp("linux")
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  for (const [variant, doc, x, tip, anchor] of [["ascii", "hello world", 31, 3, 1], ["astral", "\u{1D400}hello world", 39, 5, 2]] as [string, string, number, number, number][]) {
    const behaviors = ["view.HoverPlugin.activateHover.B2", "view.HoverPlugin.update.B1"]
    for (const b of behaviors) if (!ITEM[b]) throw new Error("gen-fix-3: unknown behavior " + b)
    const steps = [
      st("errors", op("list", {of: []})), st("calls", op("list", {of: []})),
      st("src", op("source.make", {calls: $("calls"), answer: "deferred"})),
      st("ext", op("ext.hoverTooltip", {source: $("src"), options: {hoverTime: 10}})),
      st("v", op("view.mount", {doc, extensions: [$("ext"), op("ext.exceptionSink", {log: $("errors")})]})),
      adv(100), op("input.mouse", {type: "mouseMoved", x, y: 7, button: "none"}), adv(20), pending("p0"), calls("c0"),
      op("deferred.reject", {source: $("src"), index: 0, message: "boom"}), pending("p1"), adv(100), pending("p2"), calls("c2"),
      op("view.dispatch", {view: V, spec: {selection: {anchor}}}), pending("p3"), adv(19), calls("c3"), adv(1), pending("p4"), calls("c4"),
      op("deferred.resolve", {source: $("src"), index: 1, value: op("tooltip.make", {pos: tip, create: op("create.box", {name: "late", text: "late"})})}),
      pending("p5"), st("a5", op("hover.active", {view: V, ext: $("ext")})),
    ]
    const input = {steps, out: {
      asked: {pending: $("p0"), calls: $("c0")}, rejected: $("p1"), after100ms: {pending: $("p2"), calls: $("c2")},
      update: $("p3"), at19: $("c3"), at20: {pending: $("p4"), calls: $("c4")}, resolved: {pending: $("p5"), shown: $("a5")}, errors: $("errors"),
    }, case: variant == "ascii" ? "hover.rejected" : "hover.rejected." + variant, engine}
    const id = "F" + String(FIRST_ID + n++).padStart(4, "0")
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, variant, JSON.stringify(r))))
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
  }
  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-fix-3: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
