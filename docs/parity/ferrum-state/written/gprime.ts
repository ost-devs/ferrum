// Conformance step 5 (g′) W9b: the cm6 values of the checks of units rangeset, facet and state
// (crates/ferrum-state/tests/written_rangeset.rs, written_state.rs, written_facet.rs, and the literal tests of rule 11 in
// crates/ferrum-state/tests/replay/rules.rs). One line `<label> => <json>` per value.
// Run: npx tsx --tsconfig .harness/state/tsconfig.json docs/parity/ferrum-state/written/gprime.ts \
//   > docs/parity/ferrum-state/written/gprime.out
import {Compartment, EditorState, Facet, RangeSet, RangeValue} from "@codemirror/state"
import {lang} from "../oracle/cm6/rangeset/interp"

const out = (name: string, v: any) => console.log(name, "=>", JSON.stringify(v === undefined ? {undefined: true} : v))

// ---- rule 11 (plan.md "Positions", Q186): programs of chunk rangeset run through its interpreter ----------------------
// The steps of G5's rangeset:S57.F5063 (docs/parity/ferrum-state/conformance/g5/rangeset-S57.F5063.json) that make its
// mapped and its updated set: the output is each set's dump, as the case records it.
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
  {op: "set.dump", set: {$: "mapped"}, as: "mappedDump"}]
out("rule 11 S57 mapped", lang.run({values: s57Values, steps: s57Steps, out: {dump: {$: "mappedDump"}}}))
out("rule 11 S57 updated", lang.run({values: s57Values, steps: [...s57Steps,
  {op: "set.update", set: {$: "mapped"}, spec: {add: [[2, 2, 3]], sort: true,
    filter: {fn: "filter", keep: {mod: 5, rem: 2}, log: "filterCalls"}, filterFrom: {js_undefined: true}, filterTo: 3},
    as: "updated"},
  {op: "set.dump", set: {$: "updated"}, as: "updatedDump"}], out: {dump: {$: "updatedDump"}}}))
// A map-built chunk whose own point and the lower layer's point of one byte length agree in cm6's unit: two points
// [0, 4] and [1, 5] (two layers) mapped through "é" inserted at 2 (1 unit, 2 bytes): [0, 5] and [1, 6], 5 units each.
out("rule 11 agree mapped", lang.run({values: [{name: "v0", point: true}],
  steps: [{op: "set.of", ranges: [[0, 4, 0], [1, 5, 0]], sort: true, as: "set"},
    {op: "changes.of", spec: [{from: 2, to: 2, insert: "é"}], length: 10, as: "cs"},
    {op: "set.map", set: {$: "set"}, changes: {$: "cs"}, as: "mapped"},
    {op: "set.dump", set: {$: "mapped"}, as: "mappedDump"}],
  out: {dump: {$: "mappedDump"}}}))

// ---- rangeset ---------------------------------------------------------------------------------------------------------
class M extends RangeValue {
  constructor(readonly name: string, readonly point: boolean = false) { super() }
  eq(o: M) { return this.name == o.name }
}
const m = new M("m"), p = new M("p", true), q = new M("q", true)

// RangeSet.eq on sets that differ only at a point that starts at `to` (conformance-rangeset.jsonl:348): the span
// starting at `to` still counts (rangeset.ts:400-406)
{
  const a = RangeSet.of([m.range(0, 5), p.range(5, 7)]), b = RangeSet.of([m.range(0, 5), q.range(5, 7)])
  for (const to of [4, 5, 6]) out(`eq differ at 5 to ${to}`, RangeSet.eq([a], [b], 0, to))
}

// state.cm6.190.d3 (conformance-rangeset.jsonl:353): Ferrum gives for an end of exactly 1e9 the result cm6 gives for an
// end above 1e9; the cases of the row, each with the end 1e9 + 1, unpatched cm6
const spans = (sets: RangeSet<M>[], from: number, to: number) => {
  const calls: any[] = []
  const ret = RangeSet.spans(sets, from, to, {
    span(f, t, active, open) { calls.push(["span", f, t, active.map(v => v.name), open]) },
    point(f, t, value, active, open, index) { calls.push(["point", f, t, value.name, active.map(v => v.name), open, index]) },
  })
  return {calls, ret}
}
{
  const v = new M("v"), r = new M("r"), P = new M("P", true)
  out("190.d3 spans [0,1e9+1] 0 10", spans([RangeSet.of([v.range(0, 1e9 + 1)])], 0, 10))
  out("190.d3 spans [1,2] point [5,1e9+1] 0 999999999",
    spans([RangeSet.of([r.range(1, 2), P.range(5, 1e9 + 1)])], 0, 999999999))
}

// ---- facet ------------------------------------------------------------------------------------------------------------
// conformance-facet.jsonl:27: a provider of b computed from a, whose compare says unequal, after a reconfiguration
// that gives a an equal list: b's input is kept (compareInput 1 === 1, facet.ts:180-181)
{
  const a = Facet.define<number, readonly number[]>({compare: () => false})
  const b = Facet.define<number>()
  let calls = 0
  const provider = b.compute([a], st => { calls++; return st.facet(a).length })
  const comp = new Compartment()
  const st = EditorState.create({doc: "", extensions: [comp.of(a.of(1)), provider]})
  const callsBefore = calls
  const next = st.update({effects: comp.reconfigure(a.of(1))}).state
  out("facet:27", {callsBefore, calls, a: next.facet(a), b: next.facet(b), bBefore: st.facet(b),
    sameB: st.facet(b) === next.facet(b)})
}

// conformance-state.jsonl:438: a facet read without a provider after 5,000 definitions gives its default, combine([])
{
  const facets: Facet<number, number>[] = []
  for (let i = 0; i < 5000; i++) facets.push(Facet.define<number, number>({combine: v => v.length + 7}))
  const st = EditorState.create({})
  out("absent default of 5000 facets", [...new Set(facets.map(f => st.facet(f)))])
}
