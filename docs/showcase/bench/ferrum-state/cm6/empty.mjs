// The empty process of Node's runtime for the cold-start scenario (docs/showcase/bench/ferrum-state/method.md,
// "Cold start"): an ES module, as cold.mjs is, which from its first statement prints {"inside_ns": ..} with a
// synchronous write, as cold.mjs prints its line, and does nothing else. It loads no @codemirror/state.

import {writeSync} from "node:fs"

const t0 = process.hrtime.bigint()
writeSync(1, `{"inside_ns": ${process.hrtime.bigint() - t0}}\n`)
