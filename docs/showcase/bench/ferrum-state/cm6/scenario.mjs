// Opening and typing on cm6's side, one document per process (docs/showcase/bench/ferrum-state/method.md).
//
//   node scenario.mjs opening|typing --root <tree> --doc <id> --out <file.json> --samples <file.txt>
//
// @codemirror/state is the published package as Node loads it for an import (its dist/index.js), from this
// directory's node_modules, installed by package-lock.json.

import * as cm from "@codemirror/state"
import {readFileSync} from "node:fs"
import {join} from "node:path"
import {arg, entry, text as textOf, blockOf, middle, clusters, opened, keystroke, stats, now, clockOverhead, write,
        writeSamples, STEADY_AT_LEAST} from "./common.mjs"

const scenario = process.argv[2]
const root = arg("--root"), id = arg("--doc")
const doc = entry(root, id)
const clock = clockOverhead()

// EditorState.create from the document's text in memory, timed alone: the process's first apart, then at least
// STEADY_AT_LEAST more. Each is given its own string, decoded from the file's bytes before its clock starts, as
// Ferrum's side is given its own copy.
function opening() {
  const bytes = readFileSync(join(root, doc.file))
  const times = []
  let lines = 0, length = 0
  for (let i = 0; i <= STEADY_AT_LEAST; i++) {
    const input = bytes.toString("utf8")
    const t0 = now()
    const state = cm.EditorState.create({doc: input})
    times.push(Number(now() - t0))
    lines = state.doc.lines
    length = state.doc.length
  }
  writeSamples(arg("--samples"), times)
  return {side: "cm6", scenario: "opening", document: id, unit: "UTF-16 code unit", doc_length: length,
          doc_lines: lines, first_ns: times[0], steady: stats(times.slice(1)), clock_overhead_ns: clock}
}

// The block of the document's script typed at the end of the middle line, one keystroke at a time, each timed
// alone; typed again from the opened state until at least STEADY_AT_LEAST keystrokes after the first typing.
function typing() {
  const blockEntry = blockOf(root, doc)
  const block = textOf(root, blockEntry)
  const keys = clusters(cm, block)
  const text = textOf(root, doc)
  const m = middle(cm, text)
  const start = opened(cm, text, m.lineTo)
  const lineLength = start.doc.lineAt(m.lineTo).length
  const expected = text.slice(0, m.lineTo) + block + text.slice(m.lineTo)
  const first = [], steady = []
  let typings = 0, typedOk = true
  while (steady.length < STEADY_AT_LEAST) {
    let state = start
    const into = typings == 0 ? first : steady
    for (const k of keys) {
      const t0 = now()
      state = keystroke(state, k)
      into.push(Number(now() - t0))
    }
    typedOk = typedOk && state.doc.toString() == expected && state.selection.main.head == m.lineTo + block.length
    typings++
  }
  writeSamples(arg("--samples"), first.concat(steady))
  return {side: "cm6", scenario: "typing", document: id, block: blockEntry.id, unit: "UTF-16 code unit",
          doc_length: text.length, doc_code_points: m.codePoints, middle_code_point: m.middleIndex,
          middle_offset: m.middleOffset,
          line: {number: m.lineNumber, from: m.lineFrom, length: lineLength, code_points: m.lineCodePoints},
          keys, keystrokes_per_typing: keys.length, line_breaks_per_typing: keys.filter(k => k == "\n").length,
          typings, first: stats(first), first_ns: first, steady: stats(steady), typed_doc_ok: typedOk,
          clock_overhead_ns: clock}
}

const out = scenario == "opening" ? opening() : scenario == "typing" ? typing() : null
if (!out) throw new Error("opening|typing")
write(arg("--out"), out)
