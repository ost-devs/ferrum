// What the showcase's runners on cm6's side share (docs/showcase/bench/ferrum-state/method.md): the corpus's
// documents and blocks read by id, the line typed into, the keystrokes of a block, the two transactions a keystroke
// is, and the statistics. Each function mirrors the one of the same name in ../rust/src/lib.rs. The engine is passed
// in as `cm` (the module `@codemirror/state`), so that the memory runner can take its measures before it loads it.

import {readFileSync, writeFileSync} from "node:fs"
import {join} from "node:path"

// The tree's root: `--root <dir>` (the runners pass $SHOWCASE_TREE).
export function arg(name) {
  const i = process.argv.indexOf(name)
  if (i < 0 || i + 1 >= process.argv.length) throw new Error(`${name} <value>`)
  return process.argv[i + 1]
}

function all(root) {
  return JSON.parse(readFileSync(join(root, "docs/showcase/corpus/documents.json"), "utf8")).documents
}

// The entry of docs/showcase/corpus/documents.json of this id.
export function entry(root, id) {
  const e = all(root).find(e => e.id == id)
  if (!e) throw new Error(`no entry ${id}`)
  return e
}

// The text of an entry: its `file`, read as UTF-8.
export function text(root, e) {
  return readFileSync(join(root, e.file), "utf8")
}

// The block typed into a document: the block entry of the document's `script`.
export function blockOf(root, doc) {
  const e = all(root).find(e => e.kind == "block" && e.script == doc.script)
  if (!e) throw new Error("no block of the document's script")
  return e
}

// Where the block is typed: the end of the line that holds the document's middle code point, the code point at
// index floor(code points / 2) of the document's text (a line break is one code point on both sides).
export function middle(cm, text) {
  let codePoints = 0
  for (const _ of text) codePoints++
  const middleIndex = Math.floor(codePoints / 2)
  let i = 0, middleOffset = text.length
  let off = 0
  for (const ch of text) {
    if (i == middleIndex) { middleOffset = off; break }
    off += ch.length
    i++
  }
  const state = cm.EditorState.create({doc: text})
  const line = state.doc.lineAt(middleOffset)
  let lineCodePoints = 0
  for (const _ of line.text) lineCodePoints++
  return {codePoints, middleIndex, middleOffset, lineNumber: line.number, lineFrom: line.from, lineTo: line.to,
          lineCodePoints}
}

// The keystrokes of a block: its grapheme clusters, as findClusterBreak (forward, extending characters included:
// its defaults) cuts it from the start.
export function clusters(cm, block) {
  const out = []
  for (let pos = 0; pos < block.length;) {
    const next = cm.findClusterBreak(block, pos, true, true)
    out.push(block.slice(pos, next))
    pos = next
  }
  return out
}

// The opened state the block is typed into: the document, a cursor at `at`.
export function opened(cm, text, at) {
  return cm.EditorState.create({doc: text, selection: {anchor: at}})
}

// One keystroke: the transaction @codemirror/view builds for typed text with one cursor
// (mirrors/cm6/view/src/domchange.ts:244, applyDefaultInsert: startState.replaceSelection(view.state.toText(...)),
// updated at :296 with {userEvent: "input.type", scrollIntoView: true}), or, for a line break, insertNewline's
// (mirrors/cm6/commands/src/commands.ts:810: state.replaceSelection(state.lineBreak) with
// {scrollIntoView: true, userEvent: "input"}), applied and its new state taken.
export function keystroke(state, key) {
  if (key == "\n")
    return state.update(state.replaceSelection(state.lineBreak), {scrollIntoView: true, userEvent: "input"}).state
  return state.update(state.replaceSelection(state.toText(key)), {userEvent: "input.type", scrollIntoView: true}).state
}

// The p-th percentile by nearest rank of sorted values: the value at rank ceil(p / 100 * n).
export function nearestRank(sorted, p) {
  const rank = Math.ceil((p / 100) * sorted.length)
  return sorted[Math.max(rank, 1) - 1]
}

// Median, 99th percentile (nearest rank), slowest, mean and count of times in ns.
export function stats(times) {
  const s = times.slice().sort((a, b) => a - b)
  const sum = s.reduce((a, b) => a + b, 0)
  return {count: s.length, median_ns: nearestRank(s, 50), p99_ns: nearestRank(s, 99), max_ns: s[s.length - 1],
          mean_ns: Math.round(sum / s.length * 10) / 10}
}

// The clock: process.hrtime.bigint(), in ns.
export const now = process.hrtime.bigint

// What the clock costs: the median of 10,000 empty timed regions, in ns.
export function clockOverhead() {
  const t = []
  for (let i = 0; i < 10000; i++) {
    const t0 = now()
    t.push(Number(now() - t0))
  }
  t.sort((a, b) => a - b)
  return nearestRank(t, 50)
}

export function write(path, value) {
  writeFileSync(path, JSON.stringify(value, null, 2) + "\n")
}

export function writeSamples(path, samples) {
  writeFileSync(path, samples.map(v => v + "\n").join(""))
}

// Least keystrokes timed after the first typing, and least openings after the first (method.md, "Statistics").
export const STEADY_AT_LEAST = 1000
