// Clusters on real notes, cm6's side (docs/showcase/bench/ferrum-state/method.md, "Clusters on real notes").
//
//   node cm6/clusters.mjs --notes <notes.jsonl> --out <file.json>
//
// For every line of every note that cm6/clusters_notes.py wrote, where @codemirror/state's public findClusterBreak
// (its defaults: includeExtending true) stops: walking forward from the line's start to its end, and backward from
// its end to its start, each step one call. Its positions are UTF-16 code units; the output gives them in code
// points from the line's start, the unit both sides share, and counts apart a stop that falls between the two units
// of a surrogate pair (no code point boundary). It records, per line, the code point boundaries inside the line where
// a walk did not stop (`joins`): the positions the cursor cannot reach. Ferrum's side (rust/src/bin/clusters.rs)
// records the same, and cm6/clusters_compare.py counts the positions where cm6 stops inside what Ferrum keeps as one
// cluster.

import {readFileSync} from "node:fs"
import {findClusterBreak} from "@codemirror/state"
import {arg, write} from "./common.mjs"

const raw = readFileSync(arg("--notes"))
const notes = raw.toString("utf8").split("\n").filter(l => l).map(l => JSON.parse(l))

// code point index of each UTF-16 position of a line, -1 between the two units of a surrogate pair
function cpIndex(line) {
  const at = new Int32Array(line.length + 1)
  let cp = 0
  for (let i = 0; i < line.length; i++) {
    const c = line.charCodeAt(i)
    if (c >= 0xdc00 && c < 0xe000 && i > 0) {
      const p = line.charCodeAt(i - 1)
      if (p >= 0xd800 && p < 0xdc00) { at[i] = -1; continue }
    }
    at[i] = cp++
  }
  at[line.length] = cp
  return {at, cps: cp}
}

let lines = 0, positions = 0, callsForward = 0, callsBackward = 0, insideCodePoint = 0
const joins = []
for (const note of notes) {
  for (let li = 0; li < note.lines.length; li++) {
    const line = note.lines[li]
    lines++
    if (!line.length) continue
    const {at, cps} = cpIndex(line)
    positions += cps - 1
    const fwd = new Uint8Array(cps + 1), bwd = new Uint8Array(cps + 1)
    for (let pos = 0; pos < line.length;) {
      const next = findClusterBreak(line, pos)
      callsForward++
      if (next <= pos) throw new Error(`note ${note.i} line ${li}: no progress forward at ${pos}`)
      if (at[next] < 0) insideCodePoint++
      else fwd[at[next]] = 1
      pos = next
    }
    for (let pos = line.length; pos > 0;) {
      const next = findClusterBreak(line, pos, false)
      callsBackward++
      if (next >= pos) throw new Error(`note ${note.i} line ${li}: no progress backward at ${pos}`)
      if (at[next] < 0) insideCodePoint++
      else bwd[at[next]] = 1
      pos = next
    }
    const jf = [], jb = []
    for (let c = 1; c < cps; c++) {
      if (!fwd[c]) jf.push(c)
      if (!bwd[c]) jb.push(c)
    }
    if (jf.length || jb.length) joins.push([note.i, li, jf, jb])
  }
}

write(arg("--out"), {
  side: "cm6", function: "findClusterBreak of @codemirror/state, includeExtending true (its default)",
  notes_bytes: raw.length, notes: notes.length, lines,
  positions_read: positions, position_unit: "code point boundary inside a line",
  calls_forward: callsForward, calls_backward: callsBackward,
  stops_inside_code_point: insideCodePoint,
  lines_with_joins: joins.length,
  joins_forward: joins.reduce((n, j) => n + j[2].length, 0),
  joins_backward: joins.reduce((n, j) => n + j[3].length, 0),
  joins_format: "[note i, line index, forward joins, backward joins], in code points from the line's start",
  joins,
})
