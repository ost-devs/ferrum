// S5 call 14 (state.imp.004, .005): (1) a change filter's protected ranges given out of order; (2) a decoration
// strictly inside a replaced region, with and without another decoration elsewhere in its set. Run from the root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/design/state-rows.mts
import {EditorState, RangeSet} from "@codemirror/state"
import {Decoration, WidgetType} from "@codemirror/view"

const cap = (f: () => any) => { try { return f() } catch (e: any) { return `${e.constructor.name}: ${e.message}` } }
for (const ranges of [[2, 4, 8, 10], [8, 10, 2, 4], [2, 6, 4, 10], [4, 10, 2, 6]]) {
  const s = EditorState.create({doc: "0123456789ab", extensions: EditorState.changeFilter.of(() => ranges)})
  const each = Array.from({length: 12}, (_, i) => cap(() => s.update({changes: {from: i, to: i + 1, insert: "X"}}).state.doc.toString()[i] == "X" ? "-" : "P")).join(" ")
  console.log("protected", JSON.stringify(ranges), "one character replaced at 0..11, P refused:", each,
    "| all replaced:", cap(() => JSON.stringify(s.update({changes: {from: 0, to: 12, insert: "NEW"}}).state.doc.toString())))
}
class W extends WidgetType { toDOM() { return null as any } }
const kinds: Record<string, Decoration> = {
  "block replace": Decoration.replace({block: true, widget: new W}), "inclusive mark": Decoration.mark({class: "a", inclusive: true}),
  "plain mark": Decoration.mark({class: "a"}), "inline replace": Decoration.replace({widget: new W}),
}
const state = EditorState.create({doc: "x".repeat(200)})
const changes = state.changes({from: 5, to: 60, insert: "y".repeat(100)})
const show = (set: RangeSet<Decoration>) => { const r: string[] = []; set.between(0, 1e6, (f, t) => { r.push(`${f}-${t}`) }); return r.join(" ") || "none" }
for (const [name, d] of Object.entries(kinds)) for (const others of [[], [150]]) {
  const set = Decoration.set([d.range(20, 30), ...others.map(p => Decoration.mark({class: "far"}).range(p, p + 2))])
  console.log(name, "20-30,", others.length ? "another at 150-152," : "alone,", "5-60 replaced by 100 characters:", show(set.map(changes)))
}
