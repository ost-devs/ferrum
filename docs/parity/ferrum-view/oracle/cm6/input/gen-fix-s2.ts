// Generator of chunk `input` (ferrum-view), S4 second sample fix (docs/parity/ferrum-view/cards/spec-auditor.md
// "input, second sample"): the cases the second sample's verifier ran and no fixture recorded, from its page probe
// .scratch/verifier/a977f20b2520e47b4/claims.ts (outcome rows docs/parity/ferrum-view/raw/verify-drawn-1.jsonl:12, :13,
// :23 and :24). It appends to docs/parity/ferrum-view/fixtures/input.jsonl after gen-s4-4.ts's F1218
// (fixtureWriter(path, false), ids from F1219); oracle/cm6/order.json runs it after gen-s4-4.ts. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-fix-s2.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op; this part adds page.failingReader and the
// data argument of clip.files), run in the linux page of tools/cm6/browser.ts, each program in a fresh document and
// realm, so cm6's module variable lastLinewiseCopy (mirrors/cm6/view/src/input.ts:837) starts null in each.
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
// Cases:
//   DF.allBinaryWithFilter (view.handlers.drop.B4): one binary file dropped with a clipboardInputFilter that appends
//     "!": the joined text '' reaches the filter (dropText, input.ts:737-738) and its result is inserted;
//   DF.failedRead (view.handlers.drop.B3): files 'A', 'BAD', 'C' with the read of 'BAD' failing: the others join;
//   DF.allFailed (view.handlers.drop.B3): every read fails: the joined text is '' and nothing is inserted; with the
//     filter of DF.allBinaryWithFilter, '' reaches it and its result is inserted;
//   DF.filesAndText (view.handlers.drop.B3): a drop carrying a file and Text data: the file's text is inserted;
//   P.emptyAfterEmptyLineCopy (view.doPaste.B5): a line-wise copy of an empty line, then an empty paste at a cursor:
//     the paste is line-wise (lastLinewiseCopy '' equals the pasted text) and inserts a line break at the line's start;
//   P.crlfOneLine (view.doPaste.B6): with the line separator \r\n, a line-wise copy of one line pasted at a cursor:
//     it equals the pasted text, so it is pasted line-wise.
// Variants: "ascii", and "astral" (U+1D400 at the document's start or as the copied line, two UTF-16 units, so every
// position after it is one more than in a one-unit character's place) for every case but DF.allFailed (nothing is
// inserted, its positions are those of DF.failedRead's program).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the empty joined text of DF.allBinaryWithFilter and DF.allFailed; the empty paste and the empty
//     copied line of P.emptyAfterEmptyLineCopy;
//   single element / many: one file (DF.allBinaryWithFilter, DF.filesAndText), two (DF.allFailed) and three
//     (DF.failedRead);
//     one cursor throughout the pastes;
//   equal and duplicate elements: not applicable (no list is compared);
//   adjacent, overlapping, nested: not applicable (one insertion each);
//   unsorted input: not applicable;
//   boundaries: the failed file between two read ones (DF.failedRead) and every file failed (DF.allFailed); a copy of
//     the document's first line (P.crlfOneLine) and of an empty line (P.emptyAfterEmptyLineCopy);
//   consumer and extreme values: a filter mapping '' to text (DF.allBinaryWithFilter);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ASCII and U+1D400 variants; CRLF as the state's line separator
//     (P.crlfOneLine); BMP non-ASCII, lone CR and U+2028 not applicable (the texts are compared whole, not by class);
//   100 times the typical size: not applicable (the cases turn on emptiness and equality, not on size).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1219
const DRY = !!process.env.DRY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-mut-3.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"})
const trLog = () => op("ext.trLog", {log: $("log"), show: ["sel", "userEvent", "scroll", "doc", "docChanged"]})
const record = (of: any) => op("record", {of})
const select = (at: number) => op("view.dispatch", {view: V, specs: [record({selection: op("selection.make", {ranges: [[at, at]], main: 0})})]})
const label = (text: string) => op("array.push", {of: $("log"), value: op("label", {text})})
const clipEvent = (type: string, data: any, as: string) =>
  st(as, op("event.fire", {view: V, type, class: "ClipboardEvent", init: record({bubbles: true, cancelable: true, clipboardData: data})}))
const ASTRAL = "\u{1D400}"
const COUNT = 12

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engine = await b.stamp("linux")
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-fix-s2: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    n++
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", JSON.stringify(r))))
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
  }

  // ===== Drops of files (handlers.drop, mirrors/cm6/view/src/input.ts:756-786)
  // The view over doc (with filter, a clipboardInputFilter that appends "!" and logs its argument), files (and data)
  // dropped at pos (the point 1 px right of its coordinates); the reads finish during the idle points; the log holds
  // each transaction and each filter call
  const drop = (doc: string, pos: number, files: {name: string, text: string}[], filter: boolean, pre: any[] = [], data?: any) => {
    const steps = [
      st("log", op("list", {of: []})), ...pre,
      st("v", op("view.create", {doc, extensions: [trLog(), ...(filter ? [op("ext.clipFilter", {log: $("log"), facet: "input", name: "in", transform: "bang"})] : [])]})),
      op("clock.advance", {ms: 100}),
      st("data", op("clip.files", data ? {files, data} : {files})),
      st("pv", op("event.fire", {view: V, type: "drop", class: "DragEvent", init: record({bubbles: true, cancelable: true, dataTransfer: $("data")}),
        at: op("view.pointAt", {view: V, pos, dx: 1})})),
      st("sync", op("copy", {of: $("log")})),
      idle(), idle(), idle(), idle(),
    ]
    return {steps, out: {prevented: $("pv"), sync: $("sync"), log: $("log")}}
  }
  // Every file binary ('\0\0', two consecutive characters of the class at input.ts:771): the joined text '' reaches
  // the filter, which gives '!', inserted at the drop position
  for (const [variant, doc, pos] of [["ascii", "one\ntwo", 2], ["astral", ASTRAL + "ne\ntwo", 3]] as const) {
    const p = drop(doc, pos, [{name: "z.bin", text: "\u0000\u0000"}], true)
    F(["view.handlers.drop.B4"], "DF.allBinaryWithFilter", p.steps, p.out, {variant})
  }
  // The read of 'BAD' fails (page.failingReader): 'A' and 'C' are joined with the line break, the failed file left out
  for (const [variant, doc, pos] of [["ascii", "one\ntwo", 2], ["astral", ASTRAL + "ne\ntwo", 3]] as const) {
    const p = drop(doc, pos, [{name: "A.txt", text: "A"}, {name: "BAD.txt", text: "B"}, {name: "C.txt", text: "C"}], false,
      [op("page.failingReader", {prefix: "BAD"})])
    F(["view.handlers.drop.B3"], "DF.failedRead", p.steps, p.out, {variant})
  }
  // Every read fails: the join is '' and nothing is inserted; with the filter, '' reaches it and its '!' is inserted
  for (const filter of [false, true]) {
    const p = drop("one\ntwo", 2, [{name: "BAD1.txt", text: "A"}, {name: "BAD2.txt", text: "B"}], filter, [op("page.failingReader", {prefix: "BAD"})])
    F(["view.handlers.drop.B3"], "DF.allFailed", p.steps, p.out, {variant: "ascii", note: filter ? "with the filter" : "no filter"})
  }
  // A file and Text data in one drop: the file branch is taken (input.ts:761), the Text never read
  for (const [variant, doc, pos] of [["ascii", "one\ntwo", 2], ["astral", ASTRAL + "ne\ntwo", 3]] as const) {
    const p = drop(doc, pos, [{name: "F.txt", text: "F"}], false, [], {Text: "T"})
    F(["view.handlers.drop.B3"], "DF.filesAndText", p.steps, p.out, {variant})
  }

  // ===== Line-wise pastes (doPaste, mirrors/cm6/view/src/input.ts:548-575)
  // The view over doc (with the line separator sep), focused, cursor at `at`; a copy (nothing selected: line-wise,
  // copiedRange input.ts:822-831), the cursor moved to `to`, then a paste of `paste` (the copied data itself when
  // paste is null)
  const linewise = (doc: string, at: number, to: number, paste: string | null, sep?: string) => {
    const steps = [
      st("log", op("list", {of: []})),
      st("v", op("view.create", {doc, extensions: [trLog(), ...(sep ? [op("ext.lineSeparator", {sep})] : [])],
        selection: op("selection.make", {ranges: [[at, at]], main: 0})})),
      op("clock.advance", {ms: 100}), op("view.focus", {view: V}), op("clock.advance", {ms: 20}), idle(),
      op("view.observerFlush", {view: V}),
      st("cData", op("clip.data", {data: {}})),
      clipEvent("copy", $("cData"), "c"),
      st("cClip", op("clip.read", {data: $("cData")})),
      select(to),
      label("-- pasted"),
      clipEvent("paste", paste == null ? $("cData") : op("clip.data", {data: {"text/plain": paste}}), "pv"),
      st("lines", op("view.lineTexts", {view: V})),
    ]
    return {steps, out: {copy: $("c"), copyClip: $("cClip"), pastePrevented: $("pv"), log: $("log"), lines: $("lines")}}
  }
  // 'ab\n\ncd', cursor 3 on the empty line: the copy is '' (line-wise); cursor 1, an empty paste: line-wise, '\n'
  // inserted at line 1's start, the cursor after it (assoc -1)
  for (const [variant, doc, at, to] of [["ascii", "ab\n\ncd", 3, 1], ["astral", ASTRAL + "b\n\ncd", 4, 2]] as const) {
    const p = linewise(doc, at, to, "")
    F(["view.doPaste.B5"], "P.emptyAfterEmptyLineCopy", p.steps, p.out, {variant})
  }
  // Separator \r\n: 'p\r\nq\r\nr', cursor 0: the copy is 'p' (one line, no break), pasted at 3 (line 2, offset 1): it
  // equals the copy, so 'p' + '\r\n' is inserted at line 2's start
  for (const [variant, doc, to] of [["ascii", "p\r\nq\r\nr", 3], ["astral", ASTRAL + "\r\nq\r\nr", 4]] as const) {
    const p = linewise(doc, 0, to, null, "\r\n")
    F(["view.doPaste.B6"], "P.crlfOneLine", p.steps, p.out, {variant})
  }

  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-fix-s2: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
