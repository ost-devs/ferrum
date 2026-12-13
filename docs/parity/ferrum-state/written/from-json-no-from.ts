// The values of the written test `from_json_refuses_at_once_a_field_without_from_json_that_a_higher_init_hides`
// (crates/ferrum-state/tests/written_state.rs) for the improvement row state.imp.021
// (docs/parity/ferrum-state/raw/improvements.jsonl, its `better`: a field of `fields` that the JSON names and whose
// spec has no `fromJSON` is refused at the call that took it, `fromJSON`, even while an `init` of higher precedence
// hides the initializer `fromJSON` adds for it).
// Run from the repository root, on cm6 with the row's patch:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.021 docs/parity/ferrum-state/written/from-json-no-from.ts > docs/parity/ferrum-state/written/from-json-no-from.out
// and on plain cm6:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.021 --plain docs/parity/ferrum-state/written/from-json-no-from.ts > docs/parity/ferrum-state/written/from-json-no-from-plain.out
//
// For each step it prints one line: its label, then as JSON `{ok: value}` (the field's value, or for an `update` the
// number of its effects), `{skipped: true}` when the step before it threw and left nothing to call it on, or
// `{error, message}` (the thrown error's class and message).
import {Compartment, EditorState, Prec, StateField} from "@codemirror/state"

const out = (name: string, v: any) => console.log(name, "=>", JSON.stringify(v))
const tryIt = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {error: e.constructor.name, message: e.message} } }

const json = {doc: "ab", selection: {ranges: [{anchor: 0, head: 0}], main: 0}, f: 5}
const f = StateField.define<number>({create: () => 1, update: v => v})
const c = new Compartment
let st: EditorState | undefined
out("fromJSON with highest init 7 in a compartment: fromJSON, f", tryIt(() => { st = EditorState.fromJSON(json, {extensions: [f, c.of(Prec.highest(f.init(() => 7)))]}, {f}); return st.field(f) }))
let tr: any
out("fromJSON with highest init 7 in a compartment: update emptying the compartment", st ? tryIt(() => { tr = st!.update({effects: c.reconfigure([])}); return tr.effects.length }) : {skipped: true})
out("fromJSON with highest init 7 in a compartment: tr.state", tr ? tryIt(() => tr.state.field(f)) : {skipped: true})
