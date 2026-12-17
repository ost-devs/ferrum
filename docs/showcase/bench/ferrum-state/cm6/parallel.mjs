// Parallel work on cm6's side, one document per process (docs/showcase/bench/ferrum-state/method.md,
// "Parallel work").
//
//   node parallel.mjs --variant main|worker --root <tree> --doc <id> --pace-ns <ns> [--slice-ns <ns>]
//                     --out <file.json> --samples <file.txt>
//   node parallel.mjs ... --doc g8-100n --g8-word <g8-word.json> ...
//
// The block of the document's script is typed at the end of the middle line, as the typing scenario types it, one
// keystroke arriving every --pace-ns; meanwhile every occurrence of the document's word is searched. Each keystroke's
// latency is the time from its arrival to its new state. Two variants, the two ways an application can run the
// search beside cm6:
// - main: on the one JavaScript thread, cut in slices of at most --slice-ns (the slice is ended at the first check of
//   the clock past it, every CHECK_EVERY lines), a keystroke handled only between slices;
// - worker: in a worker_threads worker (parallel-worker.mjs) sent a copy of the text (state.doc.toString(), posted),
//   the copy's cost on the main thread timed apart.
// @codemirror/state is the published package as Node loads it for an import, from this directory's node_modules.

import * as cm from "@codemirror/state"
import {readFileSync} from "node:fs"
import {Worker, MessageChannel, receiveMessageOnPort} from "node:worker_threads"
import {arg, entry, text as textOf, blockOf, middle, clusters, opened, keystroke, stats, now, clockOverhead, write,
        writeSamples, g8Text, G8_LINES, Search, STEADY_AT_LEAST} from "./common.mjs"

// How many lines the main-thread search reads between two checks of the clock.
const CHECK_EVERY = 64

const variant = arg("--variant")
if (variant != "main" && variant != "worker") throw new Error("--variant main|worker")
const root = arg("--root"), id = arg("--doc")
const pace = BigInt(arg("--pace-ns"))
const slice = variant == "main" ? BigInt(arg("--slice-ns")) : null

// the document, its script and its word: a corpus document's from documents.json, G8's largest from the file
// g8_word.py writes (measure.py's word, never computed again here)
let text, script, word, wordCount, wordRule, wordFrom
if (id == "g8-100n") {
  const w = JSON.parse(readFileSync(arg("--g8-word"), "utf8"))
  text = g8Text(G8_LINES)
  if (text.length != w.utf16_units) throw new Error("G8's text differs from g8_word.py's")
  script = "Latin"
  word = w.word.text; wordCount = w.word.count; wordRule = w.word.rule
  wordFrom = "g8_word.py: measure.py word() on the text of g8.rs fn lines"
} else {
  const doc = entry(root, id)
  text = textOf(root, doc)
  script = doc.script
  word = doc.word.text; wordCount = doc.word.count; wordRule = doc.word.rule; wordFrom = "documents.json"
}
const wholeRun = script == "Latin" ? true : script == "Han" ? false : null
if (wholeRun == null) throw new Error(`no search rule for script ${script}`)
const blockEntry = blockOf(root, {script})
const block = textOf(root, blockEntry)
const keys = clusters(cm, block)
const m = middle(cm, text)
const start = opened(cm, text, m.lineTo)
const docLines = start.doc.lines
const expected = text.slice(0, m.lineTo) + block + text.slice(m.lineTo)
const clock = clockOverhead()

const passes = []      // {version, count, ns}: each finished search
const handoffs = []    // worker: each copy's cost on the main thread, in ns
const slices = []      // main: each slice's time, in ns
let state = start, version = 0

// the worker variant: the worker, ready before the clock starts
let port = null, worker = null, idle = false, sent = 0
function handoff() {
  const t0 = now()
  port.postMessage({version, text: state.doc.toString()})
  handoffs.push(Number(now() - t0))
  sent = version
  idle = false
}
if (variant == "worker") {
  const ch = new MessageChannel()
  port = ch.port1
  worker = new Worker(new URL("./parallel-worker.mjs", import.meta.url),
                      {workerData: {port: ch.port2, word, wholeRun}, transferList: [ch.port2]})
  for (;;) { const r = receiveMessageOnPort(port); if (r && r.message == "ready") break }
}

// the main variant: the search in progress, and the version it reads
let search = null, searchVersion = -1, searchNs = 0
function startSearch() {
  search = new Search(state.doc, word, wholeRun)
  searchVersion = version
  searchNs = 0
}
function runSlice() {
  const t0 = now(), end = t0 + slice
  const done = search.step(() => now() > end, CHECK_EVERY)
  const dt = Number(now() - t0)
  slices.push(dt)
  searchNs += dt
  if (done) {
    passes.push({version: searchVersion, count: search.found.length, ns: searchNs})
    search = null
  }
}

// between keystrokes: the main variant runs a slice of the search in progress, or starts a search of the latest
// state when it changed since the last search began; the worker variant polls for a finished search and sends the
// worker a copy of the latest state's text when it changed since the copy last sent
function between() {
  if (variant == "main") {
    if (search) runSlice()
    else if (searchVersion != version) startSearch()
  } else {
    const r = receiveMessageOnPort(port)
    if (r) {
      passes.push(r.message)
      if (sent != version) handoff()
      else idle = true
    }
  }
}
function changed() {
  version++
  if (variant == "worker" && idle) handoff()
}

const finals = [], first = [], steady = []
let typings = 0, k = 0n
const tStart = now()
if (variant == "worker") handoff()
else startSearch()
while (steady.length < STEADY_AT_LEAST) {
  const into = typings == 0 ? first : steady
  for (const key of keys) {
    k++
    const arrival = tStart + pace * k
    while (now() < arrival) between()
    state = keystroke(state, key)
    into.push(Number(now() - arrival))
    changed()
  }
  // the typing's last state is kept for the check after the run; the next typing starts again from the opened
  // state, a new version
  finals.push(state)
  state = start
  changed()
  typings++
}
const wall = Number(now() - tStart)
if (variant == "main") {
  while (search) runSlice()
} else {
  if (!idle) for (;;) { const r = receiveMessageOnPort(port); if (r) { passes.push(r.message); break } }
  port.postMessage(null)
  await new Promise(resolve => worker.once("exit", resolve))
}

const typedOk = finals.every(s => s.doc.toString() == expected && s.selection.main.head == m.lineTo + block.length)
const firstPass = passes.find(p => p.version == 0)
if (!firstPass) throw new Error("no search of the opened state")
writeSamples(arg("--samples"), first.concat(steady))
const out = {
  side: "cm6", scenario: "parallel-work", variant: variant == "main" ? "main-thread" : "worker", document: id,
  block: blockEntry.id, unit: "UTF-16 code unit", doc_length: text.length, doc_lines: docLines, word,
  word_rule: wordRule, word_from: wordFrom, word_count: wordCount, found: firstPass.count,
  found_ok: firstPass.count == wordCount, pace_ns: Number(pace), keys, keystrokes_per_typing: keys.length, typings,
  first: stats(first), first_ns: first, steady: stats(steady), typed_doc_ok: typedOk,
  searches: {count: passes.length, time: stats(passes.map(p => p.ns))},
}
if (variant == "main") {
  out.slice_ns = Number(slice)
  out.check_every_lines = CHECK_EVERY
  out.slices = {count: slices.length, time: stats(slices)}
} else {
  out.copies = {count: handoffs.length, time: stats(handoffs),
                what: "state.doc.toString() and postMessage of it, on the main thread"}
}
out.wall_ns = wall
out.samples = "each keystroke's latency, from its arrival to its new state, in ns, one per line: the first typing's, then the others'"
out.clock_overhead_ns = clock
write(arg("--out"), out)
