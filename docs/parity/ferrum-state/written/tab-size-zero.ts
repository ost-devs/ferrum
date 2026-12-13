// The values of the written test `a_tab_size_of_zero_is_refused_where_the_state_is_built`
// (crates/ferrum-state/tests/written_state.rs) for the improvement row state.imp.012
// (docs/parity/ferrum-state/raw/improvements.jsonl, its `note`: the `tabSize` facet's combine refuses 0 with
// `Invalid tab size 0`, for static inputs at `create` and at a reconfiguration, and for a dynamic input when the state
// that holds it is built, out of `create` or `Transaction.state`).
// Run from the repository root, on cm6 with the row's patch:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.012 docs/parity/ferrum-state/written/tab-size-zero.ts > docs/parity/ferrum-state/written/tab-size-zero.out
// and on plain cm6:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.012 --plain docs/parity/ferrum-state/written/tab-size-zero.ts > docs/parity/ferrum-state/written/tab-size-zero-plain.out
//
// For each step it prints one line: its label, then as JSON `{ok: value}` (the state's `tabSize`, or for an `update`
// the number of its effects) or `{error, message}` (the thrown error's class and message).
import {Compartment, EditorState, Prec, StateEffect} from "@codemirror/state"

const out = (name: string, v: any) => console.log(name, "=>", JSON.stringify(v))
const tryIt = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {error: e.constructor.name, message: e.message} } }
const ts = EditorState.tabSize

out("static 0: create", tryIt(() => EditorState.create({extensions: ts.of(0)}).tabSize))
out("0 below 2: create", tryIt(() => EditorState.create({extensions: [ts.of(2), ts.of(0)]}).tabSize))

{
  const c = new Compartment
  const st = EditorState.create({extensions: c.of(ts.of(2))})
  let tr: any
  out("compartment 2 to 0: create", tryIt(() => st.tabSize))
  out("compartment 2 to 0: update", tryIt(() => { tr = st.update({effects: c.reconfigure(ts.of(0))}); return tr.effects.length }))
  out("compartment 2 to 0: tr.state", tryIt(() => tr.state.tabSize))
}
{
  const st = EditorState.create({extensions: ts.of(2)})
  let tr: any
  out("reconfigure to 0: update", tryIt(() => { tr = st.update({effects: StateEffect.reconfigure.of(ts.of(0))}); return tr.effects.length }))
  out("reconfigure to 0: tr.state", tryIt(() => tr.state.tabSize))
}
{
  const st = EditorState.create({extensions: ts.of(8)})
  let tr: any
  out("appendConfig highest 0 on 8: update", tryIt(() => { tr = st.update({effects: StateEffect.appendConfig.of(Prec.highest(ts.of(0)))}); return tr.effects.length }))
  out("appendConfig highest 0 on 8: tr.state", tryIt(() => tr.state.tabSize))
  out("appendConfig 0 below 8: update", tryIt(() => { tr = st.update({effects: StateEffect.appendConfig.of(ts.of(0))}); return tr.effects.length }))
  out("appendConfig 0 below 8: tr.state", tryIt(() => tr.state.tabSize))
}

out("dynamic 0: create", tryIt(() => EditorState.create({extensions: ts.compute([], () => 0)}).tabSize))

{
  // the tab size is the document's length: 2 for "ab", 0 once both characters are deleted
  let st: any, tr: any
  out("dynamic doc length: create ab", tryIt(() => { st = EditorState.create({doc: "ab", extensions: ts.compute(["doc"], s => s.doc.length)}); return st.tabSize }))
  out("dynamic doc length: update deleting 0 to 2", tryIt(() => { tr = st.update({changes: {from: 0, to: 2}}); return tr.effects.length }))
  out("dynamic doc length: tr.state", tryIt(() => tr.state.tabSize))
}
