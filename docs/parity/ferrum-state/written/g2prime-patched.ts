// Conformance step 5 (g′) item 5 W10: the reference of state.cm6.100.d2's written test
// (crates/ferrum-state/tests/written_state.rs, a_transaction_from_a_state_whose_build_panicked_panics_when_its_state_is_built),
// cm6 6.7.6 patched so that a transaction cannot start from a state whose construction has not finished, as the row
// decides (docs/parity/ferrum-state/oracle/patches/state.cm6.100.d2.patch). One line `<label> => <json>` per value.
// Run: python3 tools/oracle_patch.py ferrum-state run state.cm6.100.d2 docs/parity/ferrum-state/written/g2prime-patched.ts \
//   > docs/parity/ferrum-state/written/g2prime-patched.out
import {EditorState, Facet, StateEffect, StateField} from "@codemirror/state"

const out = (name: string, v: any) => console.log(name, "=>", JSON.stringify(v === undefined ? {undefined: true} : v))
const attempt = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {err: e.message} } }

// conformance-state.jsonl:448: the inputs of state:F8401. Field a's create keeps the state under construction, field
// b's create throws, P is a computed input of the facet n whose getter logs "get P" and gives 7. After the failed
// build, kept.update(reconfigure [a, P]).state throws the row's message; then the kept state's facet n is read (P's
// slot, which the build never reached: computed on demand) and the log after it.
{
  const log: string[] = []
  let kept: EditorState | null = null
  const n = Facet.define<number>()
  const a = StateField.define<number>({
    create(state) { log.push("create a"); kept = state; return 1 },
    update(v) { log.push(`update a ${v}`); return v },
  })
  const b = StateField.define<number>({
    create() { log.push("create b"); throw new Error("create failed") },
    update(v) { log.push(`update b ${v}`); return v },
  })
  const P = n.compute([], () => { log.push("get P"); return 7 })
  out("100.d2 F8401 created", attempt(() => { EditorState.create({extensions: [a, b, P]}); return "created" }))
  const tr = kept!.update({effects: StateEffect.reconfigure.of([a, P])})
  out("100.d2 F8401 built", attempt(() => { tr.state; return "built" }))
  out("100.d2 F8401 log before keptN", [...log])
  out("100.d2 F8401 keptN", attempt(() => kept!.facet(n)))
  out("100.d2 F8401 log after keptN", [...log])
}
