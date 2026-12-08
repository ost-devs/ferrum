// Conformance step 5 (g′) item 5 W10: the cm6 values of the checks of the open test lines of (g′)
// (crates/ferrum-state/tests/written_state.rs, written_rangeset.rs, written_change.rs, and the literal tests of rule
// 11's mapped arms in crates/ferrum-state/tests/replay/rules.rs). One line `<label> => <json>` per value.
// Run: npx tsx --tsconfig .harness/state/tsconfig.json docs/parity/ferrum-state/written/g2prime.ts \
//   > docs/parity/ferrum-state/written/g2prime.out
import {ChangeSet, EditorSelection, EditorState, RangeSet, RangeValue, SelectionRange} from "@codemirror/state"
import {lang} from "../oracle/cm6/rangeset/interp"

const out = (name: string, v: any) => console.log(name, "=>", JSON.stringify(v === undefined ? {undefined: true} : v))
const attempt = (f: () => any) => { try { return {ok: f()} } catch (e: any) { return {err: String(e)} } }

// ---- rule 11 (plan.md "Positions", Q186): the mapped flag carried by set.nextLayer and set.chunk ----------------------
// The steps of G5's rangeset:S57.F5063 (docs/parity/ferrum-state/conformance/g5/rangeset-S57.F5063.json) that make its
// mapped set, as gprime.ts runs them; then the layers below it read through set.nextLayer (conformance-state.jsonl:471).
const s57Values = [{name: "v0", startSide: 1, endSide: 1, point: false, mapMode: 3},
  {name: "v1", startSide: 0, endSide: 2, point: true, mapMode: 3},
  {name: "v2", startSide: -400000001, endSide: 2, point: false, mapMode: 1},
  {name: "v3", startSide: -2, endSide: 300000001, point: true, mapMode: 2}]
const s57Steps = [
  {op: "set.of", ranges: [[5, 11, 0], [12, 18, 3], [18, 18, 1], [5, 7, 3], [5, 5, 0], [9, 9, 3], [16, 16, 1], [9, 9, 1],
    [7, 12, 1], [16, 16, 3], [5, 7, 3], [8, 15, 1], [16, 16, 2], [5, 6, 0], [17, 17, 2], [2, 4, 1], [9, 9, 1], [16, 16, 3],
    [10, 10, 0], [6, 9, 3], [12, 13, 1], [7, 16, 0], [7, 11, 1], [7, 12, 1], [5, 6, 0], [4, 11, 0], [1, 4, 2], [1, 4, 2],
    [4, 11, 0], [17, 17, 0], [10, 10, 0], [10, 10, 0], [10, 10, 0], [10, 18, 3], [4, 4, 2]], sort: true, as: "set"},
  {op: "changes.of", spec: [{from: 3, to: 3, insert: "😀"}, {from: 6, to: 13, insert: ""},
    {from: 14, to: 14, insert: "x"}], length: 18, as: "cs"},
  {op: "set.map", set: {$: "set"}, changes: {$: "cs"}, as: "mapped"},
  {op: "set.nextLayer", set: {$: "mapped"}, as: "l1"},
  {op: "set.nextLayer", set: {$: "l1"}, as: "l2"},
  {op: "set.nextLayer", set: {$: "l2"}, as: "l3"},
  {op: "set.nextLayer", set: {$: "l3"}, as: "l4"}]
// layer 4 of the mapped set, reached by set.nextLayer four times, dumped
out("rule 11 S57 nextLayer 4 dump", lang.run({values: s57Values, steps: [...s57Steps,
  {op: "set.dump", set: {$: "l4"}, as: "l4Dump"}], out: {dump: {$: "l4Dump"}}}))
// the first chunk of layers 3 and 4 and its maxPoint
out("rule 11 S57 chunk maxPoint layers 3 4", lang.run({values: s57Values, steps: [...s57Steps,
  {op: "set.chunk", set: {$: "l3"}, index: 0, as: "c3"},
  {op: "set.chunk", set: {$: "l4"}, index: 0, as: "c4"},
  {op: "chunk.maxPoint", chunk: {$: "c3"}, as: "m3"},
  {op: "chunk.maxPoint", chunk: {$: "c4"}, as: "m4"}], out: {layer3: {$: "m3"}, layer4: {$: "m4"}}}))

// ---- state.SelectionRange.map.B5 (the range of state.EditorStateConfig.selection.B10) in a transaction --------------
// (conformance-state.jsonl:469, :470)
// 2-4 mapped through replacing 1-5 of a document of length 6 with "xyz" (assoc -1) gives from 4, to 1; a transaction on a
// state of "abc" (length 3) whose selection is that range
{
  const sel = EditorSelection.single(2, 4).map(ChangeSet.of({from: 1, to: 5, insert: "xyz"}, 6), -1)
  const range = (r: any) => ({from: r.from, to: r.to, anchor: r.anchor, head: r.head, empty: r.empty})
  out("mapped range 2-4 through 1-5 xyz", range(sel.main))
  const st = EditorState.create({doc: "abc"})
  out("transaction on abc with the mapped range", attempt(() => {
    const ns = st.update({selection: sel}).state
    return {doc: ns.doc.toString(), length: ns.doc.length, ranges: ns.selection.ranges.map(range),
      main: ns.selection.mainIndex}
  }))
}

// ---- state.cm6.190.d3 (conformance-rangeset.jsonl:371): compare and eq over an end of 1e9 + 1, unpatched cm6 ---------
// Ferrum gives for an end of exactly 1e9 the result cm6 gives for an end above it
class M extends RangeValue {
  constructor(readonly name: string, readonly point: boolean = false) { super() }
  eq(o: M) { return this.name == o.name }
}
{
  const e = 1e9 + 1
  const v = new M("v"), w = new M("w"), r = new M("r"), P = new M("P", true), Q = new M("Q", true)
  const a = RangeSet.of([v.range(0, e)]), b = RangeSet.of([w.range(0, e)])
  const p = RangeSet.of([r.range(1, 2), P.range(5, e)]), q = RangeSet.of([r.range(1, 2), Q.range(5, e)])
  const cmp = (log: any[]) => ({
    compareRange(f: number, t: number, x: M[], y: M[]) { log.push(["range", f, t, x.map(m => m.name), y.map(m => m.name)]) },
    comparePoint(f: number, t: number, x: M | null, y: M | null) { log.push(["point", f, t, x && x.name, y && y.name]) }})
  const c1: any[] = [], c2: any[] = []
  RangeSet.compare([a], [b], ChangeSet.empty(10), cmp(c1))
  RangeSet.compare([p], [q], ChangeSet.empty(10), cmp(c2))
  out("190.d3 compare [v 0-1e9+1] [w 0-1e9+1] empty(10)", c1)
  out("190.d3 compare [r 1-2, P 5-1e9+1] [r 1-2, Q 5-1e9+1] empty(10)", c2)
  out("190.d3 eq [r 1-2, P 5-1e9+1] [r 1-2, Q 5-1e9+1] 0 10", RangeSet.eq([p], [q], 0, 10))
  out("190.d3 eq [r 1-2, P 5-1e9+1] [r 1-2, Q 5-1e9+1] 0 4", RangeSet.eq([p], [q], 0, 4))
  out("190.d3 eq [v 0-1e9+1] [w 0-1e9+1] 0 10", RangeSet.eq([a], [b], 0, 10))
}

// ---- the readers of a selection given a null where a number is expected (written_change.rs,
// selection_readers_return_err_for_every_number_outside_the_domain): a Rust caller's f64::NAN becomes JSON null ---------
for (const [label, f] of [
  ["range.fromJSON anchor null", () => SelectionRangeFromJSON({anchor: null, head: 2})],
  ["range.fromJSON head null", () => SelectionRangeFromJSON({anchor: 1, head: null})],
  ["sel.fromJSON main null one range", () => EditorSelection.fromJSON({ranges: [{anchor: 1, head: 1}], main: null}).toJSON()],
  ["sel.fromJSON main null no range", () => EditorSelection.fromJSON({ranges: [], main: null}).toJSON()],
] as [string, () => any][]) out(label, attempt(f))
function SelectionRangeFromJSON(json: any) { const r = SelectionRange.fromJSON(json); return {anchor: r.anchor, head: r.head} }
