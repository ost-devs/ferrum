// Generator of chunk `view` (ferrum-view), run "what the design's readers found" (docs/parity/ferrum-view/cards/
// spec-auditor.md, item 1): a function of the application that throws while `update` or `setState` brings the view up to
// date, and what the view does at each step after it. It appends to docs/parity/ferrum-view/fixtures/view.jsonl after
// gen-fix-2.ts's F0621 (fixtureWriter(path, false), ids from F0622); oracle/cm6/order.json runs it last. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/view/gen-fix-3.ts
// With DRY=1 it prints each case's output and writes nothing (ONLY=<regular expression>: the cases whose name matches).
// Each fixture is a program of interp.ts (its header documents every op), run in the linux page of
// tools/cm6/browser.ts, each program in a fresh document and realm.
//
// Seed: none: every case is fixed (no draw from rng). Count: the constant COUNT, checked at the end.
// Cases: <entry>.<kind>.<function>, the function that throws being "decorations" (a decoration function, called by
//   DocView.updateDeco, mirrors/cm6/view/src/docview.ts:572-592: after ViewState holds the new state and its heights) or
//   "estimatedHeight" (a block widget's, read while ViewState computes the heights, viewstate.ts:218, :180).
//   update.longer: an insertion after the first character; update.shorter: a deletion across two line breaks;
//   update.replaced: the whole document by another of the same length; setState.longer, .shorter, .equal: a state of a
//   longer, a shorter and an equal document. The function throws once, at that step. Then, each captured and read with the
//   state's text (view.doc) and the drawn text (view.drawnLines): an insertion at the document's end, a frame, two
//   questions about the layout (view.coordsAtPos and view.lineBlockAt at the document's end), a change of the whole
//   document. always.<function>: the function throws at every call from the first step on; two insertions follow, then the
//   frame. The log holds, after a label for each step, what an exception sink, an update listener and a plugin (create,
//   update, destroy) hear.
// Variants: "ascii"; "bmp": é in place of the first character (one unit, two bytes); "astral": U+1D400 in place of it (two
//   units, four bytes: every later position is one more).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: not applicable (a function that throws needs no document; the empty document has no drawn text to fall
//     behind); single element / many: one throw, and a throw at every call;
//   equal and duplicate elements: setState.equal, a document equal to the one drawn;
//   adjacent, overlapping, nested, unsorted input: not applicable (one change per step);
//   boundaries: the change after the throw is at the document's end, past the end of the old drawing when the step made the
//     document longer; consumer and extreme values: not applicable (no number is given by the application);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the first three (the line breaks of a document are one position each
//     whatever their characters); 100 times the typical size: not applicable (what is behind does not turn on the size).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/view.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 622
const COUNT = 22
const DRY = !!process.env.DRY
const ONLY = process.env.ONLY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "view") ITEM[r.id] = r.item_id }

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const rec = (of: any) => op("record", {of})
const len = op("view.docLength", {view: V})
const change = (changes: any) => op("view.dispatch", {view: V, args: [rec({changes})]})
const C: Record<string, string> = {ascii: "a", bmp: "é", astral: "\u{1D400}"}

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "view"})
  const engine = await b.stamp("linux")
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const program = (name: string, at: string, variant: string, behaviors: string[], doc: string, times: any, thrower: any, after: [string, any][]) => {
    const exts = [op("ext.exceptionSink", {log: $("log")}), op("ext.updateListener", {log: $("log"), name: "listener", show: ["doc"]}), $("plugin"), $("x")]
    const steps: any[] = [st("log", op("list", {of: []})), st("sw", op("failure.make")), st("x", op("ext.failing", {of: $("sw"), at})),
      st("plugin", op("plugin.define", {log: $("log"), name: "plugin", destroy: "log"})),
      st("v", op("view.create", {config: {doc, extensions: exts, parent: true}})), op("clock.advance", {ms: 50}), op("failure.arm", {of: $("sw"), times})]
    const out: any = {}
    const step = (label: string, e: any) => {
      steps.push(op("array.push", {of: $("log"), value: op("label", {text: label})}))
      steps.push(st("r_" + label, op("capture", {do: e})), st("doc_" + label, op("view.doc", {view: V})), st("drawn_" + label, op("view.drawnLines", {view: V})))
      out[label] = {result: $("r_" + label), doc: $("doc_" + label), drawn: $("drawn_" + label)}
    }
    step("throws", thrower(exts))
    for (const [label, e] of after) step(label, e)
    out.log = $("log")
    const input = {steps, out, case: name, variant, engine}, id = "F" + String(FIRST_ID + n++).padStart(4, "0")
    if (ONLY && !new RegExp(ONLY).test(name + " " + variant)) return
    for (const x of behaviors) if (!DRY && !ITEM[x]) throw new Error("gen-fix-3: unknown behavior " + x)
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, variant, (r as any).ok ? "\n" + Object.entries((r as any).ok).map(([k, v]) => "   " + k + " " + JSON.stringify(v)).join("\n") : JSON.stringify(r))))
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
  }
  const AFTER: [string, any][] = [
    ["insertAtEnd", change(rec({from: len, insert: "Z"}))],
    ["frame", op("clock.advance", {ms: 50})],
    ["coords", op("view.coordsAtPos", {view: V, pos: len})],
    ["block", op("view.lineBlockAt", {view: V, pos: len})],
    ["whole", change(rec({from: 0, to: len, insert: "whole\ntext"}))],
    ["frameAfter", op("clock.advance", {ms: 50})],
  ]
  const long = (c: string) => `${c}bcdef\nghijkl\nmnopqr`, short = (c: string) => `${c}y`
  const update = (kind: string, at: string, variant: string) => {
    const c = C[variant], d = c.length - 1
    const ch: any = {longer: {from: 1 + d, insert: "QQ"}, shorter: {from: 2 + d, to: 15 + d}, replaced: {from: 0, to: 20 + d, insert: "ZYXWVU\nTSRQPO\nNMLKJI" + (d ? "H" : "")}}[kind]
    program(`update.${kind}.${at}`, at, variant, [at == "decorations" ? "view.EditorView.update.B20" : "view.EditorView.update.B21", "view.EditorView.update.B16"], long(c), 1, () => change(ch), AFTER)
  }
  const setState = (kind: string, at: string, variant: string) => {
    const c = C[variant], [from, to] = ({longer: [short(c), long(c)], shorter: [long(c), short(c)], equal: [long(c), long(c)]} as any)[kind]
    program(`setState.${kind}.${at}`, at, variant, [at == "decorations" ? "view.EditorView.setState.B6" : "view.EditorView.setState.B7"], from, 1,
      (exts: any[]) => op("view.setState", {view: V, state: op("state.create", {doc: to, extensions: exts})}), AFTER)
  }
  for (const at of ["decorations", "estimatedHeight"]) {
    for (const kind of ["longer", "shorter", "replaced"]) update(kind, at, "ascii")
    for (const kind of ["longer", "shorter", "equal"]) setState(kind, at, "ascii")
    for (const variant of ["bmp", "astral"]) { update("longer", at, variant); setState("longer", at, variant) }
    program("always." + at, at, "ascii", [at == "decorations" ? "view.EditorView.update.B20" : "view.EditorView.update.B21", "view.EditorView.update.B16"], long("a"), "always", () => change({from: 1, insert: "QQ"}),
      [["insertAtEnd", change(rec({from: len, insert: "Z"}))], ["insertAgain", change(rec({from: len, insert: "Y"}))], ["frame", op("clock.advance", {ms: 50})]])
  }
  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-fix-3: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
