// Probe of chunk `input` (ferrum-view), S5 call 8: which composition events reach an extension's handlers and observers
// (`EditorView.domEventHandlers`, `domEventObservers`, a plugin's `eventHandlers`) on cm6's two paths, the DOM path (linux)
// and the EditContext path (android, domobserver.ts:87-92). A trusted composition of "x" then "xy", ended by input.text.
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/probe-composition-handlers.mts
import {openBrowser} from "@harness/browser"
const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
const types = {compositionstart: {name: "p"}, compositionupdate: {name: "p"}, compositionend: {name: "p"}, beforeinput: {name: "p"}, textupdate: {name: "p"}}
for (const platform of ["linux", "android"]) {
  const engine = await b.stamp(platform as any), v = {$: "v"}, log = {$: "log"}
  const out = await b.run({platform, engine, steps: [
    {op: "list", of: [], as: "log"},
    {op: "view.create", doc: "ab", extensions: [{op: "ext.handlers", log, kind: "observers", map: types}, {op: "ext.handlers", log, kind: "handlers", map: types},
      {op: "ext.updateListener", log, name: "L", show: ["tr", "doc"]}], as: "v"},
    {op: "clock.advance", ms: 100}, {op: "view.focus", view: v},
    {op: "input.compose", text: "x", start: 1, end: 1}, {op: "input.read", view: v, fields: ["composing"], as: "during"},
    {op: "input.compose", text: "xy", start: 2, end: 2}, {op: "input.text", text: "xy"},
    {op: "input.read", view: v, fields: ["composing"], as: "after"}, {op: "view.doc", view: v, as: "doc"}],
    out: {log, during: {$: "during"}, after: {$: "after"}, doc: {$: "doc"}}} as any, 20000)
  console.log(platform, JSON.stringify(out))
}
await b.close()
