// Parallel work on cm6's side, one document per process (docs/showcase/bench/ferrum-state/method.md,
// "Parallel work").
//
//   node parallel.mjs --variant main|worker|changes --root <tree> --doc <id> --pace-ns <ns> [--slice-ns <ns>]
//                     --out <file.json> --samples <file.txt>
//   node parallel.mjs ... --doc g8-100n --g8-word <g8-word.json> ...
//
// The block of the document's script is typed at the end of the middle line, as the typing scenario types it, one
// keystroke arriving every --pace-ns; meanwhile every occurrence of the document's word is searched. Each keystroke's
// latency is the time from its arrival to its new state. Three variants, each cm6's best way on its thread
// (docs/decisions/method.md, "2026-12-17 · cm6's best way on each thread in the parallel-work scenario"):
// - main: on the one JavaScript thread, cut in slices back to back; a slice ends at the first check of the clock
//   (every CHECK_EVERY lines) at which its length, --slice-ns, has passed or the next keystroke is due, whichever
//   comes first, as @codemirror/language ends a slice where the host reports pending input
//   (mirrors/cm6/language/src/language.ts:574, :624); a keystroke is handled only between slices;
// - worker: in a worker_threads worker (parallel-worker.mjs) sent a copy of the text (state.doc.toString(), posted),
//   the copy's cost on the main thread timed apart;
// - changes: in a worker (parallel-changes-worker.mjs) that holds its own Text, sent the opened document's text once
//   before the clock starts, then each transaction's changes (ChangeSet.toJSON, posted after the keystroke's new
//   state, the post's cost on the main thread timed apart), and searching its latest text.
// @codemirror/state is the published package as Node loads it for an import, from this directory's node_modules.

import * as cm from "@codemirror/state"
import {readFileSync} from "node:fs"
import {Worker, MessageChannel, receiveMessageOnPort} from "node:worker_threads"
import {arg, entry, text as textOf, blockOf, middle, clusters, opened, keystroke, keystrokeTransaction, stats, now,
        clockOverhead, write, writeSamples, g8Text, G8_LINES, Search, STEADY_AT_LEAST} from "./common.mjs"

// How many lines the main-thread search reads between two checks of the clock.
const CHECK_EVERY = 64

const variant = arg("--variant")
if (variant != "main" && variant != "worker" && variant != "changes") throw new Error("--variant main|worker|changes")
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
let slicesForKeystroke = 0   // main: the slices ended because a keystroke was due, before their length had passed
const sends = []       // changes: each post of a transaction's changes on the main thread, in ns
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

// the changes variant: the worker, sent the opened document's text once and ready before the clock starts; the
// changes that take the typed document back to the opened one, made before the clock starts (the runner returns to
// the opened state without a transaction: these are the changes a transaction to it would carry)
let initialCopyNs = null, back = null, final = null
function send(changes) {
  const t0 = now()
  port.postMessage({version, changes: changes.toJSON()})
  sends.push(Number(now() - t0))
}
if (variant == "changes") {
  const ch = new MessageChannel()
  port = ch.port1
  worker = new Worker(new URL("./parallel-changes-worker.mjs", import.meta.url),
                      {workerData: {port: ch.port2, word, wholeRun}, transferList: [ch.port2]})
  for (;;) { const r = receiveMessageOnPort(port); if (r && r.message == "ready") break }
  const t0 = now()
  port.postMessage({text: start.doc.toString()})
  initialCopyNs = Number(now() - t0)
  for (;;) { const r = receiveMessageOnPort(port); if (r && r.message == "loaded") break }
  back = cm.ChangeSet.of({from: m.lineTo, to: m.lineTo + block.length}, expected.length)
}

// the main variant: the search in progress, and the version it reads
let search = null, searchVersion = -1, searchNs = 0
function startSearch() {
  search = new Search(state.doc, word, wholeRun)
  searchVersion = version
  searchNs = 0
}
// a slice ends at the first check at which its length has passed or the keystroke due at `due` (none after the
// typing) is due; it is counted as ended for the keystroke when its length had not passed
function runSlice(due) {
  const t0 = now(), end = t0 + slice
  let forKeystroke = false
  const done = search.step(() => {
    const t = now()
    if (t > end) return true
    if (due != null && t >= due) return forKeystroke = true
    return false
  }, CHECK_EVERY)
  const dt = Number(now() - t0)
  slices.push(dt)
  if (!done && forKeystroke) slicesForKeystroke++
  searchNs += dt
  if (done) {
    passes.push({version: searchVersion, count: search.found.length, ns: searchNs})
    search = null
  }
}

// between keystrokes (the next due at `due`): the main variant runs a slice of the search in progress, or starts a
// search of the latest state when it changed since the last search began; the worker variant polls for a finished
// search and sends the worker a copy of the latest state's text when it changed since the copy last sent; the
// changes variant polls for a finished search (its worker searches its latest text on its own)
function between(due) {
  if (variant == "main") {
    if (search) runSlice(due)
    else if (searchVersion != version) startSearch()
  } else if (variant == "changes") {
    const r = receiveMessageOnPort(port)
    if (r) passes.push(r.message)
  } else {
    const r = receiveMessageOnPort(port)
    if (r) {
      passes.push(r.message)
      if (sent != version) handoff()
      else idle = true
    }
  }
}
// a new state: the keystroke's transaction (`tr`), or the return to the opened state (none)
function changed(tr) {
  version++
  if (variant == "worker" && idle) handoff()
  else if (variant == "changes") send(tr ? tr.changes : back)
}

const finals = [], first = [], steady = []
let typings = 0, k = 0n
const tStart = now()
if (variant == "worker") handoff()
else if (variant == "changes") port.postMessage("start")
else startSearch()
while (steady.length < STEADY_AT_LEAST) {
  const into = typings == 0 ? first : steady
  for (const key of keys) {
    k++
    const arrival = tStart + pace * k
    while (now() < arrival) between(arrival)
    let tr = null
    if (variant == "changes") state = (tr = keystrokeTransaction(state, key)).state
    else state = keystroke(state, key)
    into.push(Number(now() - arrival))
    changed(tr)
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
  while (search) runSlice(null)
} else if (variant == "changes") {
  port.postMessage("end")
  while (!final) {
    const r = receiveMessageOnPort(port)
    if (!r) continue
    if (r.message.final != null) final = r.message
    else passes.push(r.message)
  }
  await new Promise(resolve => worker.once("exit", resolve))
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
  side: "cm6", scenario: "parallel-work",
  variant: variant == "main" ? "main-thread" : variant == "worker" ? "worker" : "worker-changes", document: id,
  block: blockEntry.id, unit: "UTF-16 code unit", doc_length: text.length, doc_lines: docLines, word,
  word_rule: wordRule, word_from: wordFrom, word_count: wordCount, found: firstPass.count,
  found_ok: firstPass.count == wordCount, pace_ns: Number(pace), keys, keystrokes_per_typing: keys.length, typings,
  first: stats(first), first_ns: first, steady: stats(steady), typed_doc_ok: typedOk,
  searches: {count: passes.length, time: stats(passes.map(p => p.ns))},
}
if (variant == "main") {
  out.slice_ns = Number(slice)
  out.check_every_lines = CHECK_EVERY
  out.slices = {count: slices.length, ended_for_keystroke: slicesForKeystroke, time: stats(slices)}
} else if (variant == "changes") {
  out.initial_copy_ns = initialCopyNs
  out.initial_copy_what = "state.doc.toString() and postMessage of it, on the main thread, before the clock starts"
  out.sends = {count: sends.length, time: stats(sends),
               what: "ChangeSet.toJSON of a transaction's changes and postMessage of it, on the main thread"}
  out.replica_ok = final.version == version && final.final == state.doc.toString()
} else {
  out.copies = {count: handoffs.length, time: stats(handoffs),
                what: "state.doc.toString() and postMessage of it, on the main thread"}
}
out.wall_ns = wall
out.samples = "each keystroke's latency, from its arrival to its new state, in ns, one per line: the first typing's, then the others'"
out.clock_overhead_ns = clock
write(arg("--out"), out)
