// The values of the written test `a_filter_after_one_that_returns_specs_sees_nothing_an_extender_adds`
// (crates/ferrum-state/tests/written_state.rs) for the improvement row state.imp.003
// (docs/parity/ferrum-state/raw/improvements.jsonl, its `better`: an extender is called once per transaction, what it
// adds is seen once, and a transaction filter never sees what extenders add; Q202). Run from the repository root, on
// cm6 with the row's patch:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.003 docs/parity/ferrum-state/written/filter-after-specs.ts > docs/parity/ferrum-state/written/filter-after-specs.out
// and on plain cm6:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.003 --plain docs/parity/ferrum-state/written/filter-after-specs.ts > docs/parity/ferrum-state/written/filter-after-specs-plain.out
//
// Doc "ab", the extensions [filter A, filter B, an extender], updated with an insertion of "c" at 2. Filters run from
// the last of the facet to the first, so B runs first and A after it. The extender counts its calls and adds
// `eff.of(calls)` and `ann.of(calls)`. A filter returns `[tr, {}]` when its case says so, otherwise `tr`. For each case
// it prints one line: its label, then as JSON `{seenA, seenB, calls, doc, effects, annotations}`: what each filter saw
// (`[effects, annotations]`, the values of `eff` and `ann` in the transaction it was given), the extender's calls, and
// the new document and the values of `eff` and `ann` of the transaction `update` returns.
import {EditorState, StateEffect, Annotation, Transaction} from "@codemirror/state"

const eff = StateEffect.define<number>()
const ann = Annotation.define<number>()
const effectsOf = (tr: Transaction) => tr.effects.filter(e => e.is(eff)).map(e => e.value)
const annotationsOf = (tr: Transaction) =>
  ((tr as any).annotations as readonly Annotation<any>[]).filter(a => a.type == ann).map(a => a.value)

function run(label: string, aSpecs: boolean, bSpecs: boolean) {
  let calls = 0
  const seenA: any[] = [], seenB: any[] = []
  const filter = (seen: any[], specs: boolean) => EditorState.transactionFilter.of(tr => {
    seen.push([effectsOf(tr), annotationsOf(tr)])
    return specs ? [tr, {}] : tr
  })
  const extender = EditorState.transactionExtender.of(() => {
    calls++
    return {effects: eff.of(calls), annotations: ann.of(calls)}
  })
  const state = EditorState.create({doc: "ab", extensions: [filter(seenA, aSpecs), filter(seenB, bSpecs), extender]})
  const tr = state.update({changes: {from: 2, insert: "c"}})
  console.log(label, JSON.stringify({seenA, seenB, calls, doc: tr.newDoc.toString(), effects: effectsOf(tr), annotations: annotationsOf(tr)}))
}
run("B returns specs, A returns tr", false, true)
run("both return specs", true, true)
run("neither returns specs", false, false)
