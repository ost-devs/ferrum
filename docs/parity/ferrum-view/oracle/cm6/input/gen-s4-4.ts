// Generator of chunk `input` (ferrum-view), S4 coverage after the survivors (docs/parity/ferrum-view/cards/
// spec-auditor.md "coverage, input, after the survivors"): the cases that reach the missed-compositionend work-around of
// the EditContext's textupdate handler (mirrors/cm6/view/src/domobserver.ts:623-627, EditContextManager.constructor),
// which no earlier fixture reached (coverage sites domobserver.ts:624 and :627 of docs/parity/ferrum-view/raw/
// coverage.jsonl). It appends to docs/parity/ferrum-view/fixtures/input.jsonl after gen-mut-8.ts's F1190
// (fixtureWriter(path, false), ids from F1191); oracle/cm6/order.json runs it after gen-mut-8.ts. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-s4-4.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op; this part adds none), run in the android page
// of tools/cm6/browser.ts, where each view gets an EditContextManager (mirrors/cm6/view/src/domobserver.ts:87-90),
// each program in a fresh document and realm. A composition is started by ec.event "compositionstart" (the manager's
// handler sets the counter to 0, domobserver.ts:656-660); the text update then deletes during it. The work-around reads
// the EditContext's text around the update's range start (updateRangeStart - 1 .. updateRangeStart + 1, UTF-16 units)
// after the change was applied or reverted, and calls the manager's compositionend handler when that slice matches no
// character of the class /[\\p{Alphabetic}\\p{Number}_]/ (a regular-expression literal without the u flag: the class
// holds the characters \ p { A l h a b e t i c } N u m r _ and no Unicode property). Each case records the counter
// and compositionFirstChange after the update (input.read), the manager's composing record and the context's text
// (ec.read), the transactions with their user events, and the page's uncaught errors (page.errors).
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
// Cases: W.ends (a deletion whose neighbours are outside the class: the composition ends, and the next insertion is
// "input.type"), W.keeps (a neighbour in the class: the composition goes on, the next insertion is
// "input.type.compose"), W.neighbour (one case per neighbour character: "\\", "{", "_", "A", "p", in the class;
// "Y", "7", "é", " ", U+1D400, outside it), W.after (the character after the range start read), W.atStartKeeps and
// W.atStartEnds (a deletion at 0, the slice clipped at 0), W.atEnd (a deletion at the text's end, the slice clipped at
// its length), W.rangeStartKeeps and W.rangeStartEnds (an update whose range starts before the narrowed deletion: the
// slice is read at the update's range start, not at the deletion), W.replace (a replacement during a composition: no
// end), W.readOnlyEnds and W.notReadOnlyKeeps (the same deletion in a read-only state, the context text reverted, and
// in an editable one).
// Variants: "ascii" and "astral" (U+1D400, two UTF-16 units, before the document, so every position is two more) for W.ends, W.keeps, W.rangeStartKeeps, W.rangeStartEnds, W.replace, W.readOnlyEnds and
// W.notReadOnlyKeeps; W.neighbour names its character as its variant (the astral one is U+1D400 itself, whose low
// surrogate is the unit the slice reads); W.after, W.atStart*, W.atEnd run in "ascii" only (their result turns on the
// clip at the text's ends, which W.neighbour's astral case and the astral variants cover for a shifted start).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the deletion that leaves one character (W.atStart*, W.atEnd); the empty insert of every deletion;
//   single element / many: one range throughout (the handler reads the main range only);
//   equal and duplicate elements: not applicable (no list is read; the class test reads two units);
//   adjacent, overlapping, nested: the update's range covering the narrowed deletion (W.rangeStart*);
//   unsorted input: not applicable (no list is read);
//   boundaries: the range start at 0 (W.atStart*, W.rangeStart*) and at the text's end (W.atEnd), read-only (W.readOnly*);
//   consumer and extreme values: the characters of the literal class and characters the Unicode class would hold
//     (W.neighbour);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ASCII, "é", U+1D400 as neighbour and astral variants; CRLF,
//     lone CR and U+2028 not applicable (a line break is a character outside the class like " ", and no line is split
//     here);
//   100 times the typical size: not applicable (the slice is two units; the window is the whole document below 10000).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1191
const DRY = !!process.env.DRY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-mut-7.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const listener = () => op("ext.updateListener", {log: $("log"), name: "L", show: ["changes", "selection", "userEvent"]})
const handler = () => op("ext.inputHandler", {log: $("log"), name: "H", act: "pass"})
const textupdate = (start: number, end: number, text: string, selStart: number) =>
  op("ec.textupdate", {view: V, start, end, text, selStart})
const ASTRAL = "\u{1D400}"
const OUT = {doc: $("doc"), selection: $("selection"), calls: $("calls"), started: $("started"), after: $("after"), ctx: $("ctx"), errors: $("errors")}
const COUNT = 28

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engine = await b.stamp("android")
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const BEH = ["view.EditContextManager.constructor.B13", "view.EditContextManager.constructor.B10"]
  const F = (name: string, steps: any[], extra: any) => {
    for (const x of BEH) if (!ITEM[x]) throw new Error("gen-s4-4: unknown behavior " + x)
    const input = {steps, out: OUT, case: name, ...extra, platform: "android", engine}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    n++
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", JSON.stringify(r))))
    else write!(ITEM[BEH[0]], BEH, input, b.run(encode(input), 60000), id)
  }
  // A program: the view over doc with the cursor at cursor (read-only with ro), a composition started, the update
  // start..end as text with the context selection at selStart, then each update of `more`
  const prog = (doc: string, cursor: number, upd: [number, number, string, number], more: [number, number, string, number][] = [], ro = false) => [
    L(), st("errors", op("page.errors")),
    st("v", op("view.create", {doc, selection: {anchor: cursor}, extensions: [listener(), handler(), ...(ro ? [op("ext.readOnly")] : [])]})),
    adv(100), op("ec.event", {view: V, type: "compositionstart"}),
    st("started", op("input.read", {view: V, fields: ["composing", "compositionFirstChange"]})),
    textupdate(...upd),
    st("after", op("input.read", {view: V, fields: ["composing", "compositionFirstChange"]})),
    st("ctx", op("ec.read", {view: V, fields: ["text", "composing"]})),
    ...more.map(u => textupdate(...u)),
    st("doc", op("view.doc", {view: V})), st("selection", op("view.selection", {view: V})), st("calls", op("copy", {of: $("log")}))]
  // A case in two variants: the astral one puts U+1D400 before the document, so every position is two more (the unit
  // before a range start of 2 is its low surrogate, outside the class)
  const both = (name: string, doc: string, cursor: number, upd: [number, number, string, number], more: [number, number, string, number][] = [], ro = false) => {
    F(name, prog(doc, cursor, upd, more, ro), {variant: "ascii"})
    const sh = (p: number) => p + 2
    const shu = (u: [number, number, string, number]): [number, number, string, number] => [sh(u[0]), sh(u[1]), u[2], sh(u[3])]
    F(name, prog(ASTRAL + doc, sh(cursor), shu(upd), more.map(shu), ro), {variant: "astral"})
  }

  // ===== The work-around runs (domobserver.ts:624-627)
  // "xyz", cursor 3; during a composition "z" is deleted (2..3 as ""): the text is "xy", the slice 1..3 is "y", outside
  // the literal class, so compositionend runs: the counter -1, the record null; "q" then inserted at 2 is "input.type"
  both("W.ends", "xyz", 3, [2, 3, "", 2], [[2, 2, "q", 3]])
  // "xaz": the slice is "a", in the class: the composition goes on (the counter 1 after the change), the record kept;
  // the next insertion is "input.type.compose"
  both("W.keeps", "xaz", 3, [2, 3, "", 2], [[2, 2, "q", 3]])
  // The class, character by character: "x" + c + "z", "z" deleted, the slice is c alone (or the low surrogate of
  // U+1D400, the unit at 2 of "x\u{1D400}")
  for (const c of ["\\", "{", "_", "A", "p", "Y", "7", "é", " ", ASTRAL]) {
    const d = "x" + c + "z", at = d.length - 1
    F("W.neighbour", prog(d, at + 1, [at, at + 1, "", at]), {variant: c})
  }
  // "xyza", cursor 3, "z" deleted: the text "xya", the slice 1..3 is "ya": the "a" after the range start keeps it going
  F("W.after", prog("xyza", 3, [2, 3, "", 2]), {variant: "ascii"})
  // A deletion at 0: the slice is clipped to 0..1, the text's first character: "ya" (cursor 1, 0..1 deleted) leaves "a",
  // in the class; "yz" leaves "z", outside it
  F("W.atStartKeeps", prog("ya", 1, [0, 1, "", 0]), {variant: "ascii"})
  F("W.atStartEnds", prog("yz", 1, [0, 1, "", 0]), {variant: "ascii"})
  // A deletion of the last character: "xy", cursor 2, 1..2 deleted: the text "x", the slice clipped to 0..1, "x"
  F("W.atEnd", prog("xy", 2, [1, 2, "", 1]), {variant: "ascii"})
  // The input method resends 0..3 as "ay" ("ayz", cursor 3): findDiff narrows it to the deletion 2..3, but the slice is
  // read at the update's range start, 0..1, "a": the composition goes on; "yaz" resent as "ya" gives "y" there: it ends
  both("W.rangeStartKeeps", "ayz", 3, [0, 3, "ay", 2])
  both("W.rangeStartEnds", "yaz", 3, [0, 3, "ya", 2])
  // A replacement during a composition ("xyz", 2..3 as "q"): the insert is not empty, so no end
  both("W.replace", "xyz", 3, [2, 3, "q", 3])
  // "xya", cursor 2, "y" deleted (1..2): read-only, nothing is applied and the context text is reverted to "xya", whose
  // slice 0..2 "xy" holds no character of the class: the composition ends; editable, the text is "xa", the slice "xa"
  // holds "a": it goes on
  both("W.readOnlyEnds", "xya", 2, [1, 2, "", 1], [], true)
  both("W.notReadOnlyKeeps", "xya", 2, [1, 2, "", 1])

  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-s4-4: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
