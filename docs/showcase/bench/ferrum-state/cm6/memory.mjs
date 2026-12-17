// Memory on cm6's side, one document per process (docs/showcase/bench/ferrum-state/method.md, "Memory").
//
//   node --expose-gc memory.mjs --root <tree> --doc <id> --out <file.json> [--third] [--keep-last-match]
//
// What a state holds is the growth of V8's used heap (process.memoryUsage().heapUsed) after forced full
// collections. The runtime's own figures are taken first, before @codemirror/state is loaded (a dynamic import).
// Each measure is the second of two identical constructions, the first dropped, so that what the engine and V8 keep
// after a first use (compiled code, feedback, caches) is counted apart and not as the state's. The work is done
// inside functions, so that no temporary of the module's own frame keeps an input alive.
// Two flags serve the probes of method.md and are not passed by runners.json: --third adds a third construction after
// the second is dropped, measured the same way; --keep-last-match leaves RegExp.input as the program leaves it before
// each collection, to show what clearing it changes.

import {readFileSync} from "node:fs"
import {join} from "node:path"
import {arg, entry, blockOf, middle, clusters, opened, keystroke, write} from "./common.mjs"

if (typeof gc != "function") throw new Error("run with --expose-gc")

// V8 keeps the subject of the last successful regular expression match (RegExp.input) alive; EditorState.create and
// toText split their text with a regular expression. A match on the empty string resets it, so that a measure counts
// what the program keeps (probes/memory.mjs, "split").
const keepLastMatch = process.argv.includes("--keep-last-match")
function heap() {
  if (!keepLastMatch) /(?:)/.exec("")
  gc(); gc()
  return process.memoryUsage().heapUsed
}

// the runtime, before the engine is loaded
const runtimeHeap = heap()
const runtimeRss = process.memoryUsage().rss
const cm = await import("@codemirror/state")
const engineHeap = heap() - runtimeHeap

const root = arg("--root"), id = arg("--doc"), outPath = arg("--out")
const {docFile, blockFile, blockId} = (() => {
  const doc = entry(root, id), b = blockOf(root, doc)
  return {docFile: doc.file, blockFile: b.file, blockId: b.id}
})()
const docLength = readFileSync(join(root, docFile), "utf8").length
// the runner's list of the kept states, made before every baseline so that its own size is in none of them
const keptLength = 1024
const kept = new Array(keptLength).fill(null)

// the state that holds the document, its cursor where typing puts it; the runner's copy of the text dropped on return
function build() {
  const text = readFileSync(join(root, docFile), "utf8")
  return opened(cm, text, middle(cm, text).lineTo)
}

// the states of one typing of the block, all kept; the runner's copy of the block and its keys dropped on return
function typeAll(state) {
  const keys = clusters(cm, readFileSync(join(root, blockFile), "utf8"))
  if (keys.length > keptLength) throw new Error("more keys than the list holds")
  let s = state
  for (let i = 0; i < keys.length; i++) kept[i] = s = keystroke(s, keys[i])
  return keys.length
}

// one construction: the state that holds the document, then the states of one typing of the block kept; what holding
// the state adds, and what the typed states add (external memory, ArrayBuffers and what native code holds for
// JavaScript objects, is outside the heap: its growth is recorded to show that a state holds none)
const external = () => process.memoryUsage().external
function construct() {
  const base = heap(), baseExternal = external()
  const state = build()
  const held = heap(), heldExternal = external()
  const count = typeAll(state)
  const typed = heap(), typedExternal = external()
  return {state, count, figures: {
    state_bytes: held - base, typed_states_bytes: typed - held,
    external_bytes_growth: {state: heldExternal - baseExternal, typed_states: typedExternal - heldExternal}}}
}

// first use: the whole measure once, dropped
const before = heap()
construct()
kept.fill(null)
const firstUse = heap() - before

// the measure: the second construction
let second = construct()
const finalRss = process.memoryUsage().rss
const out = {
  side: "cm6", scenario: "memory", document: id, block: blockId, unit: "UTF-16 code unit", doc_length: docLength,
  counted_by: "V8's used heap (process.memoryUsage().heapUsed) after forced full collections (--expose-gc)" +
              (keepLastMatch ? ", RegExp.input not cleared" : ""),
  runtime: {heap_bytes_at_start: runtimeHeap, rss_bytes_at_start: runtimeRss},
  engine_loaded_heap_bytes: engineHeap,
  first_use_kept_bytes: firstUse,
  typed_states_kept: second.count,
  ...second.figures,
  rss_bytes_at_end: finalRss,
}
if (process.argv.includes("--third")) {
  // the second dropped, then the same construction again
  second = null
  kept.fill(null)
  out.third = construct().figures
}
write(outPath, out)
if (kept[0] === undefined) console.log("unreachable")
