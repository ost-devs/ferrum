// The values of the written test `update_maps_a_sequential_spec_s_own_effects_in_the_document_its_changes_produce`
// (crates/ferrum-state/tests/written_state.rs) for the improvement row state.imp.015
// (docs/parity/ferrum-state/raw/improvements.jsonl, its `better`: a sequential spec's own effects are mapped through
// the identity of the document its changes produce, so a valid effect at the end of its inserted text does not throw,
// a `map` function is given a mapping of that document, and an own effect beyond it throws; Q204). Run from the
// repository root, on cm6 with the row's patch:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.015 docs/parity/ferrum-state/written/sequential-own-effects.ts > docs/parity/ferrum-state/written/sequential-own-effects.out
// and on plain cm6:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.015 --plain docs/parity/ferrum-state/written/sequential-own-effects.ts > docs/parity/ferrum-state/written/sequential-own-effects-plain.out
//
// For each case it prints one line: its label, then as JSON either `{doc, effects, maps}` (the new document, the
// values of the effects of the type, and for each call of the type's `map` the value and the mapping's `length` and
// `newLength`) or `{error, maps}` (the thrown error's class and message). Every text is ASCII, so its UTF-16 offsets
// are its bytes.
import {EditorState, StateEffect, ChangeDesc} from "@codemirror/state"

let maps: number[][] = []
const eff = StateEffect.define<number>({map: (v: number, m: ChangeDesc) => {
  maps.push([v, m.length, m.newLength])
  return m.mapPos(v)
}})
function run(label: string, doc: string, specs: any[]) {
  maps = []
  try {
    const tr = EditorState.create({doc}).update(...specs)
    const effects = tr.effects.filter(e => e.is(eff)).map(e => e.value)
    console.log(label, JSON.stringify({doc: tr.newDoc.toString(), effects, maps}))
  } catch (e: any) {
    console.log(label, JSON.stringify({error: [e.name, e.message], maps}))
  }
}
// a sequential spec inserting "cd" at the end of "ab", its own effect at the end of the inserted text
run("insert at end, effect at 4", "ab", [{}, {sequential: true, changes: {from: 2, insert: "cd"}, effects: eff.of(4)}])
// a first spec inserting "xyz" at 0, then a sequential spec inserting "12" at 5, its own effect at 7
run("after xyz, insert at 5, effect at 7", "ab",
    [{changes: {from: 0, insert: "xyz"}}, {sequential: true, changes: {from: 5, insert: "12"}, effects: eff.of(7)}])
// a sequential spec deleting 0 to 2 of "abcd", its own effect at 2, the end of "cd"
run("delete 0..2, effect at 2", "abcd", [{}, {sequential: true, changes: {from: 0, to: 2}, effects: eff.of(2)}])
// the same, its own effect at 4, beyond "cd" (Q204)
run("delete 0..2, effect at 4", "abcd", [{}, {sequential: true, changes: {from: 0, to: 2}, effects: eff.of(4)}])
