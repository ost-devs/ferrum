// The worker of parallel.mjs's changes variant (docs/showcase/bench/ferrum-state/method.md, "Parallel work"): a
// replica of the document kept current by each transaction's changes, as cm6's own @codemirror/collab carries edits
// between replicas (an Update holds a ChangeSet: mirrors/cm6/collab/src/collab.ts:4-7).
//
// It is sent the opened document's text once, before the clock starts ({text}), and builds its own Text from it
// (Text.of on the text's lines, split as cm6 splits a document by default, mirrors/cm6/state/src/change.ts:3,
// DefaultSplit), and posts "loaded", which the main thread waits for before its clock starts. Then each message is
// one of:
// - {version, changes}: a transaction's changes as ChangeSet.toJSON gives them (change.ts:299), applied in order to
//   its Text with ChangeSet.fromJSON (:358) and apply (:207);
// - "start": the clock has started, searches may begin;
// - "end": no search more; it posts its last text and version ({final, version}) and closes.
// Before a search it takes every message already posted (receiveMessageOnPort, a synchronous read of the port), so
// that it searches its latest text; it searches when that text's version is not the one it last searched, with
// Search run to its end (the main variant's iterLines search, cm6/common.mjs), and posts back the version, the count
// found and the search's time on this thread.

import {workerData, receiveMessageOnPort} from "node:worker_threads"
import {ChangeSet, Text} from "@codemirror/state"
import {Search, now} from "./common.mjs"

const {port, word, wholeRun} = workerData
let doc = null, version = 0, searched = -1, started = false, ended = false

function take(msg) {
  if (msg == "start") started = true
  else if (msg == "end") ended = true
  else if (msg.text != null) {
    doc = Text.of(msg.text.split(/\r\n?|\n/))
    port.postMessage("loaded")
  }
  else {
    if (msg.version != version + 1) throw new Error(`changes of version ${msg.version} after ${version}`)
    doc = ChangeSet.fromJSON(msg.changes).apply(doc)
    version = msg.version
  }
}

port.on("message", msg => {
  take(msg)
  for (let r; (r = receiveMessageOnPort(port)); ) take(r.message)
  if (ended) {
    port.postMessage({final: doc.toString(), version})
    port.close()
    return
  }
  if (!started || version == searched) return
  const t0 = now()
  const search = new Search(doc, word, wholeRun)
  search.step(() => false, Infinity)
  const ns = Number(now() - t0)
  searched = version
  port.postMessage({version, count: search.found.length, ns})
})
port.postMessage("ready")
