// motion, combinations run (docs/parity/ferrum-view/cards/spec-auditor.md "motion combination generator"): probe for
// the program of gen-combo.ts that did not end at ORACLE_SEED_SALT=1 (its F0481: an RTL editor, document
// "\nßß中ßa", isolates [0, 3] rtl and [1, 2] ltr given to EditorView.bidiIsolatedRanges, then moveByGroup forward from
// a cursor at 0). Each case is a program of interp.ts run in the linux page of tools/cm6/browser.ts with a limit of
// 5000 ms ({"timeout": 5000} when the page stops it), so that a motion that never returns is recorded, not waited on.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/motion/probe-combo-isolate-cycle.mts
// Cases (text "ßß中ßa": letters of bidi type L; "אבגדה": letters of type R):
//   order.*: computeOrder of the line with the isolates given, the span BidiSpan.find picks for an index at the
//     boundary of two adjacent spans of one level with assoc 1 and -1, and moveVisually walked (bidi.walk, 8 calls)
//     forward and backward from the line's start and end;
//   view.*: an editor of that direction holding the isolates (ext.isolates: marks given to EditorView.decorations and
//     EditorView.bidiIsolatedRanges), isolates.of of the line, view.walk of moveByChar (8 steps) forward and backward,
//     and, each in its own program, moveByGroup forward and backward from the line's start and end.
import {openBrowser} from "@harness/browser"

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")

type Case = {name: string, text: string, dir: "ltr" | "rtl", iso: any[], marks: [number, number, string][]}
const CASES: Case[] = [
  {name: "nestedL", text: "ßß中ßa", dir: "rtl", iso: [[0, 2, "rtl", [[0, 1, "ltr"]]]], marks: [[0, 2, "rtl"], [0, 1, "ltr"]]},
  {name: "nestedR", text: "אבגדה", dir: "ltr", iso: [[0, 2, "ltr", [[0, 1, "rtl"]]]], marks: [[0, 2, "ltr"], [0, 1, "rtl"]]},
  {name: "adjacentL", text: "ßß中ßa", dir: "rtl", iso: [[0, 1, "ltr"], [1, 2, "ltr"]], marks: [[0, 1, "ltr"], [1, 2, "ltr"]]},
  {name: "adjacentR", text: "אבגדה", dir: "ltr", iso: [[0, 1, "rtl"], [1, 2, "rtl"]], marks: [[0, 1, "rtl"], [1, 2, "rtl"]]},
]

function orderProgram(c: Case) {
  const n = c.text.length
  return {steps: [
    st("o", op("bidi.order", {text: c.text, dir: c.dir, isolates: c.iso})),
    st("l", op("doc.line", {lines: [c.text], number: 1})),
    st("s", op("spans", {of: $("o")})),
    st("f1", op("span.find", {order: $("o"), index: 1, level: c.dir == "rtl" ? 2 : 1, assoc: 1})),
    st("fm", op("span.find", {order: $("o"), index: 1, level: c.dir == "rtl" ? 2 : 1, assoc: -1})),
    st("wf", op("bidi.walk", {line: $("l"), order: $("o"), dir: c.dir, start: op("cursor", {head: 0, assoc: -1}), forward: true, max: 8})),
    st("wb", op("bidi.walk", {line: $("l"), order: $("o"), dir: c.dir, start: op("cursor", {head: n, assoc: 1}), forward: false, max: 8})),
  ], out: {spans: $("s"), findAssoc1: $("f1"), findAssocMinus1: $("fm"), walkForward: $("wf"), walkBackward: $("wb")}, case: "order." + c.name}
}
const mount = (c: Case) => [
  st("v", op("view.mount", {doc: c.text, extensions: [op("ext.isolates", {ranges: c.marks}),
    ...(c.dir == "rtl" ? [op("ext.theme", {spec: {".cm-content": {direction: "rtl"}}})] : [])]})),
  op("clock.advance", {ms: 100}),
]
function viewProgram(c: Case) {
  return {steps: [...mount(c),
    st("i", op("isolates.of", {view: V, line: 1})),
    st("s", op("spans", {of: op("view.bidiSpans", {view: V, line: 1})})),
    st("wf", op("view.walk", {view: V, method: "moveByChar", start: op("cursor", {head: 0, assoc: -1}), forward: true, max: 8})),
    st("wb", op("view.walk", {view: V, method: "moveByChar", start: op("cursor", {head: c.text.length, assoc: 1}), forward: false, max: 8})),
  ], out: {isolates: $("i"), spans: $("s"), walkForward: $("wf"), walkBackward: $("wb")}, case: "view." + c.name}
}
function groupProgram(c: Case, forward: boolean) {
  return {steps: [...mount(c),
    st("g", op("range.props", {of: op("view.moveByGroup", {view: V, start: op("cursor", forward ? {head: 0, assoc: -1} : {head: c.text.length, assoc: 1}), forward})})),
  ], out: {group: $("g")}, case: `view.${c.name}.group.${forward ? "forward" : "backward"}`}
}

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "motion"})
  const engine = await b.stamp("linux")
  const out: Record<string, any> = {}
  const jobs: Promise<void>[] = []
  for (const c of CASES) for (const p of [orderProgram(c), viewProgram(c), groupProgram(c, true), groupProgram(c, false)])
    jobs.push(b.run({...p, engine}, 5000).then(o => { out[p.case] = o }))
  await Promise.all(jobs)
  await b.close()
  for (const k of Object.keys(out).sort()) console.log(k, JSON.stringify(out[k]))
}
main().catch(e => { console.error(e); process.exit(1) })
