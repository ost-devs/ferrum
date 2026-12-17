// The started process of the cold-start scenario on cm6's side (docs/showcase/bench/ferrum-state/method.md,
// "Cold start"), started by rust/src/bin/coldstart.rs again and again:
//
//   node cold.mjs --file <document> --keys <keys file> --at <UTF-16 offset>
//
// From its first statement, before the engine's code is loaded, its clock runs: it loads @codemirror/state with a
// dynamic import (the published package as Node loads it, from this directory's node_modules), reads the document
// from its file, opens a state on it with a cursor at --at (opened), types the keys of --keys (the block's grapheme
// clusters, separated by NUL), one keystroke each (keystroke), and prints one line,
// {"inside_ns": .., "loaded_ns": .., "opened_ns": ..}, with a synchronous write: the time inside the process to that
// line, to the engine loaded and to the opened state. Then, after the line, it checks the typed document and prints
// {"typed_doc_ok": ..}. Its static imports (node:fs, and common.mjs, which loads no engine) are evaluated before its
// first statement.

import {readFileSync, writeSync} from "node:fs"
import {arg, opened, keystroke} from "./common.mjs"

const t0 = process.hrtime.bigint()
const cm = await import("@codemirror/state")
const loaded = process.hrtime.bigint() - t0
const text = readFileSync(arg("--file"), "utf8")
const at = Number(arg("--at"))
let state = opened(cm, text, at)
const openedNs = process.hrtime.bigint() - t0
const keys = readFileSync(arg("--keys"), "utf8").split("\0")
for (const key of keys) state = keystroke(state, key)
const inside = process.hrtime.bigint() - t0
writeSync(1, `{"inside_ns": ${inside}, "loaded_ns": ${loaded}, "opened_ns": ${openedNs}}\n`)
const block = keys.join("")
const expected = text.slice(0, at) + block + text.slice(at)
const ok = state.doc.toString() == expected && state.selection.main.head == at + block.length
writeSync(1, `{"typed_doc_ok": ${ok}}\n`)
