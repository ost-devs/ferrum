// What the showcase's runners on cm6's side share (docs/showcase/bench/ferrum-state/method.md): the corpus's
// documents and blocks read by id, the line typed into, the keystrokes of a block, the two transactions a keystroke
// is, the many-cursors ranges, the paste's transaction, saving and restoring, and the statistics. Each function mirrors the one of the same name in ../rust/src/lib.rs. The engine is passed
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

// The same keystroke, its transaction returned (its new state is `.state`): the parallel-work scenario's changes
// variant sends the transaction's changes to its worker (cm6/parallel.mjs).
export function keystrokeTransaction(state, key) {
  if (key == "\n")
    return state.update(state.replaceSelection(state.lineBreak), {scrollIntoView: true, userEvent: "input"})
  return state.update(state.replaceSelection(state.toText(key)), {userEvent: "input.type", scrollIntoView: true})
}

// The ranges of the many-cursors scenario: each occurrence of the document's `word` (documents.json, written by
// measure.py), from its start to its end, its code point positions converted to UTF-16 code units; each range's text
// is checked to be the word.
export function wordRanges(text, doc) {
  const offsets = []
  let off = 0
  for (const ch of text) { offsets.push(off); off += ch.length }
  offsets.push(text.length)
  const word = doc.word.text
  const n = [...word].length
  return doc.word.occurrences.map(cp => {
    const r = [offsets[cp], offsets[cp + n]]
    if (text.slice(r[0], r[1]) != word) throw new Error(`occurrence at code point ${cp}`)
    return r
  })
}

// EditorState.allowMultipleSelections.of(true): without it, a state keeps only the main range of a selection
// (mirrors/cm6/state/src/state.ts:251), so the many-cursors and saving states, and fromJSON's configuration, carry it.
export function multiple(cm) {
  return cm.EditorState.allowMultipleSelections.of(true)
}

// The state with every range of `ranges` selected (anchor at its start, head at its end), the first the main one,
// multiple selections allowed.
export function selected(cm, text, ranges) {
  const rs = ranges.map(([a, h]) => cm.EditorSelection.range(a, h))
  return cm.EditorState.create({doc: text, selection: cm.EditorSelection.create(rs, 0), extensions: multiple(cm)})
}

// One paste: the transaction @codemirror/view builds for pasted text (mirrors/cm6/view/src/input.ts:488, doPaste,
// outside its line-wise branch): when the text's line count equals the number of ranges, changeByRange with each range
// replaced by its line and a cursor at the line's end with assoc -1 (:503 to :508), otherwise replaceSelection
// (:510); dispatched with {userEvent: "input.paste", scrollIntoView: true} (:512); applied and its new state taken.
export function paste(cm, state, input) {
  const text = state.toText(input)
  let spec
  if (text.lines == state.selection.ranges.length) {
    let i = 1
    spec = state.changeByRange(range => {
      const line = text.line(i++)
      return {changes: {from: range.from, to: range.to, insert: line.text},
              range: cm.EditorSelection.cursor(range.from + line.length, -1)}
    })
  } else {
    spec = state.replaceSelection(text)
  }
  return state.update(spec, {userEvent: "input.paste", scrollIntoView: true}).state
}

// Which branch of doPaste a paste of `input` into `state` takes: changeByRange (by line) or replaceSelection.
export function pasteBranch(state, input) {
  return state.toText(input).lines == state.selection.ranges.length ? "changeByRange" : "replaceSelection"
}

// Saving: the state's toJSON (no fields) as JSON text.
export function save(state) {
  return JSON.stringify(state.toJSON())
}

// Restoring: JSON text parsed and given to fromJSON with `config` (multiple selections allowed).
export function restore(cm, json, config) {
  return cm.EditorState.fromJSON(JSON.parse(json), config)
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

// The text of G8's largest document: line i is `line <i> of the document`, for i from 0 to n - 1
// (crates/ferrum-state/benches/g8.rs, fn lines, and docs/parity/ferrum-state/bench/g8.ts; its 100n is 100 times the
// base L, 1,000,000 lines), joined by line breaks. g8_word.py builds the same text by the same rule.
export function g8Text(n) {
  const lines = []
  for (let i = 0; i < n; i++) lines.push(`line ${i} of the document`)
  return lines.join("\n")
}

// The lines of G8's largest document (g8.ts's 100n of the base L).
export const G8_LINES = 1000000

const ALPHABETIC = /\p{Alphabetic}/u

function alphabeticBefore(line, i) {
  if (i == 0) return false
  let c = line.charCodeAt(i - 1)
  let cp = c
  if (c >= 0xdc00 && c <= 0xdfff && i >= 2) cp = line.codePointAt(i - 2)
  return ALPHABETIC.test(String.fromCodePoint(cp))
}

function alphabeticAt(line, j) {
  if (j >= line.length) return false
  return ALPHABETIC.test(String.fromCodePoint(line.codePointAt(j)))
}

// The occurrences of `word` in one line, each pushed to `out` as `base` plus its offset in the line, found left to
// right without overlap. With `wholeRun` (a document of dominant script Latin), a match is kept only when the code
// point before it and the one after it, where there is one, are not alphabetic (/\p{Alphabetic}/u, the Unicode
// property Alphabetic), so that it is a whole run of letters; otherwise (Han) every match is kept. The search of the
// parallel-work scenario (method.md, "Parallel work"); find_word in ../rust/src/lib.rs does the same in UTF-8.
export function findWord(line, word, wholeRun, base, out) {
  for (let i = line.indexOf(word); i >= 0; i = line.indexOf(word, i + word.length)) {
    if (wholeRun && (alphabeticBefore(line, i) || alphabeticAt(line, i + word.length))) continue
    out.push(base + i)
  }
}

// One search of a document, resumable: its lines read through iterLines, each searched with findWord; `step(stop)`
// reads lines until they end, returning true, or until `stop()` returns true, which it asks every `every` lines,
// returning false. `found` holds the occurrences' positions, in UTF-16 code units from the document's start (a line
// break counts 1).
export class Search {
  constructor(doc, word, wholeRun) {
    this.it = doc.iterLines()
    this.word = word
    this.wholeRun = wholeRun
    this.base = 0
    this.found = []
  }
  step(stop, every) {
    const {it, word, wholeRun, found} = this
    let n = 0
    while (!it.next().done) {
      const line = it.value
      findWord(line, word, wholeRun, this.base, found)
      this.base += line.length + 1
      if (++n == every) {
        n = 0
        if (stop()) return false
      }
    }
    return true
  }
}

// One search of a text sent as a string (the worker's copy): its lines cut at each "\n", each searched with
// findWord, as Search does.
export function searchText(text, word, wholeRun) {
  const found = []
  let from = 0
  for (;;) {
    const end = text.indexOf("\n", from)
    const line = end < 0 ? text.slice(from) : text.slice(from, end)
    findWord(line, word, wholeRun, from, found)
    if (end < 0) return found
    from = end + 1
  }
}
