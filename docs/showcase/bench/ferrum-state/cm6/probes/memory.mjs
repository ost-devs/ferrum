// Probes of the memory measure on cm6's side (docs/showcase/bench/ferrum-state/method.md, "Memory"), each section
// in a process of its own (one document per process, as the memory runner):
//   node --expose-gc probes/memory.mjs <tree root> scale
//   node --expose-gc probes/memory.mjs <tree root> split <document id>
//   node --expose-gc probes/memory.mjs <tree root> source <document id>
// scale:  V8's used-heap growth after forced collections against what is kept: k distinct flat strings of 1,000
//         one-byte characters, then of 1,000 two-byte characters, kept in a list made before the baseline.
// split:  whether a line kept from String.prototype.split retains the string it was split from: the document's
//         longest line kept, the document and the other lines dropped, measured with V8's record of the last regular
//         expression match (RegExp.input) left as split leaves it, then reset; then the same line copied flat.
// source: whether a state created from a string holds the source string: EditorState.create from the document's
//         text, against EditorState.create from a Text of flat copies of its lines.
import {readFileSync} from "node:fs"
import {join} from "node:path"

if (typeof gc != "function") throw new Error("run with --expose-gc")
const [root, section, id] = process.argv.slice(2)
// V8 keeps the subject of the last successful regular expression match (RegExp.input, the legacy `$_`) alive; a
// match on the empty string resets it, so that a measure counts only what the program keeps.
function resetLastMatch() { /(?:)/.exec("") }
function heap(reset = true) { if (reset) resetLastMatch(); gc(); gc(); return process.memoryUsage().heapUsed }
function file(id) {
  const e = JSON.parse(readFileSync(join(root, "docs/showcase/corpus/documents.json"), "utf8")).documents.find(d => d.id == id)
  if (!e) throw new Error(`no entry ${id}`)
  return join(root, e.file)
}
// a flat copy of a string, sharing nothing with it
const flat = s => Array.from(s).join("")

if (section == "scale") {
  for (const [label, ch, perChar] of [["one-byte", "a", 1], ["two-byte", "中", 2]]) {
    for (const k of [100, 1000, 10000]) {
      const keep = new Array(k).fill(null)
      const b = heap()
      for (let i = 0; i < k; i++) keep[i] = flat(ch.repeat(994) + String(100000 + i))
      const g = heap() - b
      const bytes = 1000 * k * perChar
      console.log(`scale ${label} k=${k}: characters kept ${bytes} bytes, heap grew ${g}, ${(g / bytes).toFixed(4)} per byte`)
      keep.fill(null)
    }
  }
} else if (section == "split") {
  const path = file(id)
  const b = heap()
  let text = readFileSync(path, "utf8")
  const textBytes = heap() - b
  let lines = text.split(/\r\n?|\n/)
  let kept = lines.reduce((a, l) => l.length > a.length ? l : a, "")
  lines = null; text = null
  const lastMatch = RegExp.input.length
  const slicedNoReset = heap(false) - b
  const sliced = heap() - b
  kept = flat(kept)
  const copied = heap() - b
  console.log(`split ${id}: the text grew the heap ${textBytes}; its longest line (${kept.length} UTF-16 units) kept ` +
              `alone holds ${slicedNoReset} with RegExp.input the text (${lastMatch} units), ${sliced} with it reset; ` +
              `the same line copied flat holds ${copied}`)
} else if (section == "source") {
  const cm = await import("@codemirror/state")
  const path = file(id)
  cm.EditorState.create({doc: "warm\nup"})
  let b = heap()
  let text = readFileSync(path, "utf8")
  const textBytes = heap() - b
  let s1 = cm.EditorState.create({doc: text})
  text = null
  const fromText = heap() - b
  s1 = null
  b = heap()
  let copies = readFileSync(path, "utf8").split(/\r\n?|\n/).map(flat)
  let s2 = cm.EditorState.create({doc: cm.Text.of(copies)})
  copies = null
  const fromCopies = heap() - b
  console.log(`source ${id}: the text alone ${textBytes}; a state from the text, the text dropped, ${fromText}; ` +
              `a state from flat copies of its lines ${fromCopies}; difference ${fromText - fromCopies}`)
  if (s2.doc.length < 0) console.log("unreachable")
} else {
  throw new Error("scale | split <id> | source <id>")
}
