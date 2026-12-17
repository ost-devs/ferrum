// Memory on cm6's side, one document per process (docs/showcase/bench/ferrum-state/method.md, "Memory").
//
//   node --expose-gc --no-concurrent-recompilation --no-concurrent-osr memory.mjs --root <tree> --doc <id> \
//        --out <file.json> [--keep-last-match] [--growth]
//
// A figure is what dropping it frees (docs/showcase/plan.md, "Memory: what the state alone keeps alive"; Q13): V8's
// used heap (process.memoryUsage().heapUsed) with the typed states held, less once they are dropped while the state
// they were typed from is still held (`typed_states_bytes`); then with the state held, less once it is dropped
// (`state_bytes`). Each reading collects (gc()) until two readings in a row are equal. The two flags after
// --expose-gc make V8's optimizing compilers run on the main thread, so that compiled code is not installed in the
// heap between two readings; they change when code lands, not what a state holds.
// The runtime's own figures are taken first, before @codemirror/state is loaded (a dynamic import). A first
// construction is made and dropped, so that what the engine and V8 keep after a first use (compiled code, feedback,
// caches) is counted apart and not as the state's. Then five identical constructions (the second to the sixth),
// each dropped before the next; each figure is the median of the five, the five beside it in
// `<figure>_constructions`, in the order made; what each leaves once dropped (the heap after it, less before it) is
// the engine's, in `engine_residue_bytes_constructions`. A figure not above zero exits non-zero and writes nothing.
// The work is done inside functions, and the state is held in a one-element list, so that no frame keeps an input
// or the state alive when it is dropped.
// Two flags serve the probes of method.md and are not passed by runners.json: --keep-last-match leaves RegExp.input
// as the program leaves it before each collection, to show what clearing it changes; --growth adds, beside each
// figure, the growth of the heap from the baseline before the construction (`<figure>_growth_constructions`), the
// measure the runner used before Q13.

import {readFileSync} from "node:fs"
import {join} from "node:path"
import {arg, entry, blockOf, middle, clusters, opened, keystroke, write} from "./common.mjs"

if (typeof gc != "function") throw new Error("run with --expose-gc")

// V8 keeps the subject of the last successful regular expression match (RegExp.input) alive; EditorState.create and
// toText split their text with a regular expression. A match on the empty string resets it, so that a measure counts
// what the program keeps (probes/memory.mjs, "split").
const keepLastMatch = process.argv.includes("--keep-last-match")
const growth = process.argv.includes("--growth")
// collections until two readings in a row are equal; the most any reading took is recorded (`collections_max`)
const MAX_COLLECTIONS = 100
let collectionsMax = 0
function heap() {
  if (!keepLastMatch) /(?:)/.exec("")
  gc()
  let prev = process.memoryUsage().heapUsed
  for (let n = 2; ; n++) {
    gc()
    const cur = process.memoryUsage().heapUsed
    if (cur == prev) { collectionsMax = Math.max(collectionsMax, n); return cur }
    if (n >= MAX_COLLECTIONS) throw new Error(`the used heap did not settle in ${MAX_COLLECTIONS} collections`)
    prev = cur
  }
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

// the state that holds the document, its cursor where typing puts it, held in `slot`; the runner's copy of the text
// dropped on return
const slot = [null]
function build() {
  const text = readFileSync(join(root, docFile), "utf8")
  slot[0] = opened(cm, text, middle(cm, text).lineTo)
}

// the states of one typing of the block, all kept, from the state in `slot`; the runner's copy of the block and its
// keys dropped on return
function typeAll() {
  const keys = clusters(cm, readFileSync(join(root, blockFile), "utf8"))
  if (keys.length > keptLength) throw new Error("more keys than the list holds")
  let s = slot[0]
  for (let i = 0; i < keys.length; i++) kept[i] = s = keystroke(s, keys[i])
  return keys.length
}

// one construction: the state that holds the document, then the states of one typing of the block kept; then the
// typed states dropped, then the state. What dropping the typed states frees, with the state held, and what dropping
// the state frees; what the construction leaves once all is dropped (the engine's). External memory (ArrayBuffers
// and what native code holds for JavaScript objects) is outside the heap: what dropping frees of it is recorded to
// show that a state holds none.
const external = () => process.memoryUsage().external
function construct() {
  const base = heap()
  build()
  const held = heap(), heldExternal = external()
  const count = typeAll()
  const typed = heap(), typedExternal = external()
  kept.fill(null)
  const typedDropped = heap(), typedDroppedExternal = external()
  slot[0] = null
  const dropped = heap(), droppedExternal = external()
  return {count, figures: {
    state_bytes: typedDropped - dropped, typed_states_bytes: typed - typedDropped,
    state_growth_bytes: held - base, typed_states_growth_bytes: typed - held,
    engine_residue_bytes: dropped - base,
    external_bytes_freed: {state: typedDroppedExternal - droppedExternal, typed_states: typedExternal - typedDroppedExternal}}}
}

// first use: the whole measure once, dropped
const before = heap()
construct()
const firstUse = heap() - before

// the measure: five constructions after the first, each dropped before the next
const CONSTRUCTIONS = 5
const median = (xs) => [...xs].sort((a, b) => a - b)[(xs.length - 1) / 2]
const runs = []
let count = null
for (let i = 0; i < CONSTRUCTIONS; i++) {
  const c = construct()
  if (count != null && c.count != count) throw new Error("constructions typed different counts of keys")
  count = c.count
  runs.push(c.figures)
}
const finalRss = process.memoryUsage().rss
const fig = (get) => runs.map(get)
const st = fig(f => f.state_bytes), ty = fig(f => f.typed_states_bytes)
const exS = fig(f => f.external_bytes_freed.state), exT = fig(f => f.external_bytes_freed.typed_states)
const notAbove = [...st, ...ty].filter(v => !(v > 0))
if (notAbove.length) {
  console.error(`${id}: a figure not above zero: state_bytes ${JSON.stringify(st)}, typed_states_bytes ${JSON.stringify(ty)}`)
  process.exit(1)
}
const out = {
  side: "cm6", scenario: "memory", document: id, block: blockId, unit: "UTF-16 code unit", doc_length: docLength,
  counted_by: "what dropping frees of V8's used heap (process.memoryUsage().heapUsed), each reading after forced full " +
              "collections repeated until two readings in a row are equal (--expose-gc), the optimizing compilers on " +
              "the main thread (--no-concurrent-recompilation --no-concurrent-osr)" +
              (keepLastMatch ? ", RegExp.input not cleared" : ""),
  runtime: {heap_bytes_at_start: runtimeHeap, rss_bytes_at_start: runtimeRss},
  engine_loaded_heap_bytes: engineHeap,
  first_use_kept_bytes: firstUse,
  constructions: CONSTRUCTIONS,
  collections_max: collectionsMax,
  typed_states_kept: count,
  state_bytes: median(st), state_bytes_constructions: st,
  typed_states_bytes: median(ty), typed_states_bytes_constructions: ty,
  engine_residue_bytes_constructions: fig(f => f.engine_residue_bytes),
  external_bytes_freed: {state: median(exS), state_constructions: exS,
                         typed_states: median(exT), typed_states_constructions: exT},
  rss_bytes_at_end: finalRss,
}
if (growth) {
  out.state_growth_bytes_constructions = fig(f => f.state_growth_bytes)
  out.typed_states_growth_bytes_constructions = fig(f => f.typed_states_growth_bytes)
}
write(outPath, out)
if (kept[0] === undefined) console.log("unreachable")
