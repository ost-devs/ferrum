// Probe of chunk `input` (ferrum-view), Q235: what becomes of text input and of a composition when the view stops being
// editable, and when it becomes editable again, by an update and by `setState`, on linux and android.
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/probe-editable-switch.mts
//   python3 tools/oracle_patch.py ferrum-view run probe --patch docs/parity/ferrum-view/oracle/ferrum-page/cm6.patch <this file>
// Each line: the step, the text, the document after it, `inputState.composing`; then what listeners and observers heard.
import {openBrowser} from "@harness/browser"
import {resolve} from "node:path"
const b = await openBrowser({crate: "ferrum-view", chunk: "input", ...(process.env.REPLAY_HARNESS ? {harness: resolve(process.env.REPLAY_HARNESS)} : {})} as any)
const types = {compositionstart: {name: "p"}, compositionupdate: {name: "p"}, compositionend: {name: "p"}}
const v = {$: "v"}, log = {$: "log"}, comp = {$: "comp"}
const L = [{op: "ext.updateListener", log, name: "L", show: ["changes", "selection", "userEvent"]}, {op: "ext.handlers", log, kind: "observers", map: types}]
const ed = (value: boolean) => ({op: "compartment.of", comp, ext: {op: "ext.editable", value}})
const rec = {op: "effect.reconfigure", comp, ext: {op: "ext.editable", value: false}}, rec1 = {op: "effect.reconfigure", comp, ext: {op: "ext.editable", value: true}}
const C = (t: string) => ({op: "input.compose", text: t, start: t.length, end: t.length}), T = (t: string) => ({op: "input.text", text: t})
const upd = (effects: any) => ({op: "view.dispatch", view: v, specs: [{op: "record", of: {effects: {$: effects}}}]})
const set = (e: boolean) => ({op: "view.setState", view: v, doc: "one twoka three", selection: {anchor: 9}, extensions: [...L, ed(e)]})
const cases: Record<string, [boolean, any[]]> = {
  updateFalse: [true, [C("k"), C("ka"), upd("rec"), C("kan"), T("kanji"), T("!"), upd("rec1"), {op: "view.focus", view: v}, T("x")]],
  setFalse: [true, [C("k"), C("ka"), set(false), C("kan"), T("kanji"), T("!"), set(true), {op: "view.focus", view: v}, T("x")]],
  setTrue: [false, [T("a"), set(true), {op: "view.focus", view: v}, C("k"), C("ka"), T("ka"), T("!")]],
  setFalseThenUpdate: [true, [set(false), T("!"), upd("rec1"), {op: "view.focus", view: v}, T("x")]],
}
for (const platform of ["linux", "android"] as any[]) {
  const engine = await b.stamp(platform)
  for (const [name, [start, steps]] of Object.entries(cases)) {
    const s: any[] = [], out: any = {log}
    steps.forEach((st, i) => { s.push({op: "array.push", of: log, value: {op: "label", text: i + " " + (st.text ?? st.op)}}, st,
      {op: "record", of: {doc: {op: "view.doc", view: v}, c: {op: "input.read", view: v, fields: ["composing"]}}, as: "r" + i}); out["r" + i] = {$: "r" + i} })
    try {
      const o: any = await b.run({platform, engine, steps: [{op: "list", of: [], as: "log"}, {op: "compartment.make", as: "comp"}, {...rec, as: "rec"}, {...rec1, as: "rec1"},
        {op: "view.create", doc: "one two three", selection: {anchor: 7}, extensions: [...L, ed(start)], as: "v"},
        {op: "clock.advance", ms: 100}, {op: "view.focus", view: v}, ...s], out} as any, 20000)
      console.log("##", platform, name)
      const k = o.ok ?? o; if (!k.log) { console.log(JSON.stringify(o).slice(0, 900)); continue }
      steps.forEach((st, i) => console.log("  ", i, st.op.slice(5), st.text ?? "", k["r" + i].doc, k["r" + i].c.composing))
      console.log("   log", JSON.stringify(k.log).slice(0, 1800))
    } catch (e) { console.log("##", platform, name, "ERR", String(e).slice(0, 400)) }
  }
}
await b.close()
