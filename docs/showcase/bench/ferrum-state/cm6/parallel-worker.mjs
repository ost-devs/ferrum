// The worker of parallel.mjs's worker variant (docs/showcase/bench/ferrum-state/method.md, "Parallel work"): it is
// sent a copy of the state's text with its version, searches it (searchText, the same per-line search as the main
// thread's), and sends back the version, the count found and the search's time on this thread; null ends it. It
// loads no @codemirror/state: it holds only the copy.

import {workerData} from "node:worker_threads"
import {searchText, now} from "./common.mjs"

const {port, word, wholeRun} = workerData
port.on("message", msg => {
  if (msg == null) { port.close(); return }
  const t0 = now()
  const found = searchText(msg.text, word, wholeRun)
  const ns = Number(now() - t0)
  port.postMessage({version: msg.version, count: found.length, ns})
})
port.postMessage("ready")
