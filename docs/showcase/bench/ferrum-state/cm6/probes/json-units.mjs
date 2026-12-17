// Probe (docs/showcase/bench/ferrum-state/method.md, "Saving and restoring"): whether the JSON text cm6's side saves
// and the one Ferrum's side saves hold the same value but for the unit of the selection's positions. For each
// document, cm6's saved text (save of the selected state, as the runner makes it) is parsed, each anchor and head
// converted from UTF-16 code units to UTF-8 bytes, and compared, as a value, with the parsed text Ferrum's side saves
// (written by rust/src/bin/json_text.rs); the UTF-8 bytes of each text, and the order of their keys, beside.
//   node probes/json-units.mjs --root <tree> --ferrum <dir json_text wrote>
import * as cm from "@codemirror/state"
import {readFileSync} from "node:fs"
import {join} from "node:path"
import {arg, entry, text as textOf, wordRanges, selected, save} from "../common.mjs"

const root = arg("--root"), ferrum = arg("--ferrum")
for (const id of ["typical-latin", "large-latin", "typical-han", "large-han"]) {
  const doc = entry(root, id)
  const text = textOf(root, doc)
  const json = save(selected(cm, text, wordRanges(text, doc)))
  const obj = JSON.parse(json)
  const bytes = pos => Buffer.byteLength(text.slice(0, pos), "utf8")
  obj.selection.ranges = obj.selection.ranges.map(r => ({anchor: bytes(r.anchor), head: bytes(r.head)}))
  const ftext = readFileSync(join(ferrum, `${id}.json`), "utf8")
  const f = JSON.parse(ftext)
  const same = JSON.stringify(obj) == JSON.stringify({doc: f.doc, selection: {ranges: f.selection.ranges,
                                                                               main: f.selection.main}})
  console.log(`${id} | bytes cm6 ${Buffer.byteLength(json, "utf8")} ferrum ${Buffer.byteLength(ftext, "utf8")} | ` +
              `same value, positions in UTF-8 bytes: ${same} | ranges ${obj.selection.ranges.length} main ` +
              `${obj.selection.main} | keys cm6 ${Object.keys(JSON.parse(json).selection)} ferrum ` +
              `${Object.keys(f.selection)}`)
}
