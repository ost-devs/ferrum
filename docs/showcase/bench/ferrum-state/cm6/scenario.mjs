// Opening, typing, many cursors, pasting, and saving and restoring on cm6's side, one document per process
// (docs/showcase/bench/ferrum-state/method.md).
//
//   node scenario.mjs opening|typing|many-cursors --root <tree> --doc <id> --out <file.json> --samples <file.txt>
//   node scenario.mjs pasting --root <tree> --doc <id> --paste block|typical --out <file.json> --samples <file.txt>
//   node scenario.mjs saving --root <tree> --doc <id> --out <file.json> --samples <file.txt>
//
// @codemirror/state is the published package as Node loads it for an import (its dist/index.js), from this
// directory's node_modules, installed by package-lock.json.

import * as cm from "@codemirror/state"
import {readFileSync} from "node:fs"
import {join} from "node:path"
import {arg, entry, text as textOf, blockOf, middle, clusters, opened, keystroke, stats, now, clockOverhead, write,
        writeSamples, wordRanges, multiple, selected, paste, pasteBranch, save, restore, STEADY_AT_LEAST}
  from "./common.mjs"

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

// Every occurrence of the document's word selected (the first the main one), then the word typed over them, one
// grapheme cluster per keystroke, each timed alone, so that the first keystroke replaces every occurrence and the
// document ends as it began; typed again from the selected state until at least STEADY_AT_LEAST keystrokes after the
// first typing. A keystroke is step 3's (keystroke): with several ranges, applyDefaultInsert builds the same
// replaceSelection (mirrors/cm6/view/src/domchange.ts:239, :244).
function manyCursors() {
  const text = textOf(root, doc)
  const word = doc.word.text
  const ranges = wordRanges(text, doc)
  const start = selected(cm, text, ranges)
  const cursors = start.selection.ranges.length
  const keys = clusters(cm, word)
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
    const sel = state.selection
    typedOk = typedOk && state.doc.toString() == text && sel.ranges.length == ranges.length && sel.mainIndex == 0 &&
      sel.ranges.every((r, i) => r.from == ranges[i][1] && r.to == ranges[i][1])
    typings++
  }
  writeSamples(arg("--samples"), first.concat(steady))
  return {side: "cm6", scenario: "many-cursors", document: id, unit: "UTF-16 code unit", doc_length: text.length,
          word, word_count: doc.word.count, cursors, keys, keystrokes_per_typing: keys.length, typings,
          first: stats(first), first_ns: first, steady: stats(steady), typed_doc_ok: typedOk, clock_overhead_ns: clock}
}

// The block of the document's script (--paste block), or the typical document of that script whole (--paste
// typical), pasted where step 3 types (the end of the middle line, one cursor), in one transaction (paste), timed
// alone; pasted again from the opened state until at least STEADY_AT_LEAST pastes after the first.
function pasting() {
  const which = arg("--paste")
  const pasteEntry = which == "block" ? blockOf(root, doc)
    : which == "typical" ? entry(root, `typical-${doc.script.toLowerCase()}`) : null
  if (!pasteEntry) throw new Error("--paste block|typical")
  const input = textOf(root, pasteEntry)
  const text = textOf(root, doc)
  const m = middle(cm, text)
  const start = opened(cm, text, m.lineTo)
  const cursors = start.selection.ranges.length
  const branch = pasteBranch(start, input)
  const expected = text.slice(0, m.lineTo) + input + text.slice(m.lineTo)
  const first = [], steady = []
  let typedOk = true
  for (let i = 0; i <= STEADY_AT_LEAST; i++) {
    const t0 = now()
    const state = paste(cm, start, input)
    const dt = Number(now() - t0)
    ;(i == 0 ? first : steady).push(dt)
    const main = state.selection.main
    typedOk = typedOk && state.doc.toString() == expected && state.selection.ranges.length == 1 && main.empty &&
      main.head == m.lineTo + input.length && main.assoc == -1
  }
  writeSamples(arg("--samples"), first.concat(steady))
  return {side: "cm6", scenario: "pasting", document: id, pasted: pasteEntry.id, unit: "UTF-16 code unit",
          doc_length: text.length, pasted_length: input.length, pasted_lines: start.toText(input).lines, at: m.lineTo,
          cursors, transaction: branch, pastes: STEADY_AT_LEAST + 1, first: stats(first), first_ns: first,
          steady: stats(steady), typed_doc_ok: typedOk, clock_overhead_ns: clock}
}

// The many-cursors scenario's selected state (every occurrence of the word selected) saved to JSON text (save) and
// restored from it (restore), each way timed alone: the process's first apart, then STEADY_AT_LEAST more of each.
// The restoring configuration is built before its clock starts.
function saving() {
  const text = textOf(root, doc)
  const ranges = wordRanges(text, doc)
  const saved = selected(cm, text, ranges)
  const cursors = saved.selection.ranges.length
  const savedDoc = saved.doc.toString()
  const ext = multiple(cm)
  const saveT = [], restoreT = []
  let restoredOk = true, jsonBytes = 0
  for (let i = 0; i <= STEADY_AT_LEAST; i++) {
    let t0 = now()
    const json = save(saved)
    saveT.push(Number(now() - t0))
    jsonBytes = Buffer.byteLength(json, "utf8")
    const config = {extensions: ext}
    t0 = now()
    const restored = restore(cm, json, config)
    restoreT.push(Number(now() - t0))
    restoredOk = restoredOk && restored.doc.toString() == savedDoc && restored.selection.eq(saved.selection)
  }
  writeSamples(arg("--samples"), saveT.concat(restoreT))
  return {side: "cm6", scenario: "saving", document: id, unit: "UTF-16 code unit", doc_length: text.length,
          word_count: doc.word.count, cursors, json_utf8_bytes: jsonBytes,
          saving: {first_ns: saveT[0], steady: stats(saveT.slice(1))},
          restoring: {first_ns: restoreT[0], steady: stats(restoreT.slice(1))}, restored_ok: restoredOk,
          samples: "saving's times, then restoring's, one per line", clock_overhead_ns: clock}
}

const run = {opening, typing, "many-cursors": manyCursors, pasting, saving}[scenario]
if (!run) throw new Error("opening|typing|many-cursors|pasting|saving")
const out = run()
write(arg("--out"), out)
