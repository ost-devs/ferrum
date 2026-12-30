// Generator of chunk `input` (ferrum-view), S4 item 4, part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "input
// part 1, item 4"): the fixtures of the case S4 item 3's outcome row raw/verify-1/verify-contracts-input.jsonl:38 ran (the
// verifier's page probe .scratch/verifier/af74e018708665cb6/probe-beforeinput.ts, which stubbed
// view.observer.editContext): the built-in beforeinput handler returns true after applying an insertReplacementText
// when the view has an EditContextManager (mirrors/cm6/view/src/input.ts:965-975), which the runner gives on its
// android page (mirrors/cm6/view/src/domobserver.ts:87-92), so InputState.runHandlers prevents the event's default
// (input.ts:122). It appends to docs/parity/ferrum-view/fixtures/input.jsonl after gen-s4-3.ts's F1044
// (fixtureWriter(path, false), ids from F1045); oracle/cm6/order.json runs it after gen-s4-3.ts. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-fix.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op; this part added event.fire's class
// "InputEvent" and dom.textRange, under "Item 4 fix, part 1"), run in the page of tools/cm6/browser.ts (android unless
// the input names another platform), each program in a fresh document and realm. Case names start with "R.".
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
// Cases: R.replace (ascii and astral variants), R.secondLine, R.twoRanges (the first range alone is applied),
// R.noEditContext (android with EditorView.EDIT_CONTEXT false), R.linux (no EditContextManager), R.emptyText (text/plain
// ""), R.noRanges (no target range), R.otherType (insertText: not the replacement branch).
// Variants: R.replace runs on "hello wrld" and on variant "astral", where U+1D400 (two UTF-16 units) replaces the first
// character, so the target range's offsets and every position at or after 1 move one unit right.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty replacement text, an empty target-range list;
//   single element / many: one target range and two;
//   equal and duplicate elements: not applicable (one event per case);
//   adjacent, overlapping, nested: two target ranges, the second before the first;
//   unsorted input: the same two ranges, out of document order;
//   boundaries: a range on the second line (line text offsets against document positions), a range reaching the line's
//     end;
//   consumer and extreme values: an insertReplacementText as a spell checker sends it (a word replaced), the platforms
//     with and without an EditContextManager;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: variant "astral"; the others not applicable (the replacement's
//     text is split by state.toText, which the state crate's rows hold);
//   100 times the typical size: not applicable (one word replaced).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1045
const DRY = !!process.env.DRY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-s4-3.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const copy = (log = "log") => op("copy", {of: $(log)})
const rec = (o: any) => op("record", {of: o})
const lst = (xs: any[]) => op("list", {of: xs})
const mount = (doc: any, extensions: any[] = []) => [st("v", op("view.create", {doc, extensions})), adv(100)]
const listener = (log = "log") => op("ext.updateListener", {log: $(log), name: "L", show: ["changes", "selection", "userEvent"]})
const handler = (log = "log") => op("ext.inputHandler", {log: $(log), name: "H", act: "pass"})
const doc = () => op("view.doc", {view: V})
const sel = () => op("view.selection", {view: V})
const range = (line: number, start: number, end: number) => op("dom.textRange", {view: V, line, start, end})
/** A cancelable, bubbling beforeinput on contentDOM; its result is the event's defaultPrevented. */
const beforeinput = (inputType: string, text: string | null, ranges: any[], data?: string) =>
  op("event.fire", {view: V, type: "beforeinput", class: "InputEvent", init: rec({
    inputType, bubbles: true, cancelable: true, targetRanges: lst(ranges),
    ...(text != null ? {dataTransfer: op("clip.data", {data: {"text/plain": text}})} : {}),
    ...(data != null ? {data} : {})})})
const ASTRAL = "\u{1D400}"
const COUNT = 9

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engines: Record<string, any> = {}
  for (const p of ["android", "linux"]) engines[p] = await b.stamp(p as any)
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const B = (...xs: string[]) => xs.map(x => "view." + x)
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-fix: unknown behavior " + x)
    const platform = extra.platform ?? "android"
    const input = {steps, out, case: name, ...extra, platform, engine: engines[platform]}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", JSON.stringify(r))))
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
    n++
  }
  const RUN = B("InputState.runHandlers.B4")
  const OUT = {prevented: $("prevented"), editContext: $("editContext"), doc: $("doc"), selection: $("selection"), calls: $("calls")}
  /** A view of `d` with an input handler and an update listener logging to `log`, then the event `ev`. */
  const steps = (d: string, ev: any, before: any[] = []) => [
    L(), ...before, ...mount(d, [listener(), handler()]),
    st("editContext", op("input.read", {view: V, fields: ["editContext"]})),
    st("prevented", ev), st("doc", doc()), st("selection", sel()), st("calls", copy())]

  // R.replace: the verifier's case, on the real EditContextManager of the android page
  for (const [variant, q, d] of [["ascii", 0, "hello wrld"], ["astral", 1, ASTRAL + "ello wrld"]] as [string, number, string][])
    F(RUN, "R.replace", steps(d, beforeinput("insertReplacementText", "world", [range(0, 6 + q, 10 + q)])), OUT, {variant})
  // the range on the second line: offsets in the line's text node, positions in the document
  F(RUN, "R.secondLine", steps("ab\nhello wrld", beforeinput("insertReplacementText", "world", [range(1, 6, 10)])), OUT)
  // two target ranges, the second before the first: only ranges[0] is read (input.ts:970)
  F(RUN, "R.twoRanges", steps("hello wrld", beforeinput("insertReplacementText", "world", [range(0, 6, 10), range(0, 0, 5)])), OUT)
  // no EditContextManager: android with EditorView.EDIT_CONTEXT false, and the linux page
  F(RUN, "R.noEditContext", steps("hello wrld", beforeinput("insertReplacementText", "world", [range(0, 6, 10)]),
    [op("page.editContextOff")]), OUT)
  F(RUN, "R.linux", steps("hello wrld", beforeinput("insertReplacementText", "world", [range(0, 6, 10)])), OUT, {platform: "linux"})
  // the branch's own guards (input.ts:969): an empty text and no target range
  F(RUN, "R.emptyText", steps("hello wrld", beforeinput("insertReplacementText", "", [range(0, 6, 10)])), OUT)
  F(RUN, "R.noRanges", steps("hello wrld", beforeinput("insertReplacementText", "world", [])), OUT)
  // another input type with the same data: not the replacement branch (input.ts:967)
  F(RUN, "R.otherType", steps("hello wrld", beforeinput("insertText", "world", [range(0, 6, 10)], "world")), OUT)

  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-fix: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
