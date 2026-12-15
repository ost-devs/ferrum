// The values of four written tests of improvement delta step 4a, run TF (docs/parity/ferrum-state/plan.md "Improvement
// delta" step 4; the card's items 1, 2, 6 and 7):
//   `extend_on_a_tie_with_from_after_to_moves_the_head_to_to` and
//   `change_by_range_maps_a_later_cursor_at_an_earlier_insertion_before_it` and
//   `same_config_after_a_compartment_reconfiguration_and_after_an_empty_update`
//   (crates/ferrum-state/tests/written_state.rs), and
//   `a_chunk_holding_one_empty_range_is_not_empty` (crates/ferrum-state/tests/written_rangeset.rs).
// No adopted row of docs/parity/ferrum-state/raw/improvements.jsonl changes these items, so the reference is plain cm6.
// Run from the repository root:
//   python3 tools/oracle_patch.py ferrum-state run state.imp.001 --plain docs/parity/ferrum-state/written/round-findings.ts > docs/parity/ferrum-state/written/round-findings.out
//
// One line per value: its label, then the value as JSON. Positions are UTF-16 offsets; every document is ASCII.
import {Compartment, EditorSelection, EditorState, Facet, RangeSet, RangeValue} from "@codemirror/state"

const out = (label: string, v: any) => console.log(label, JSON.stringify(v))
const fields = (r: any) =>
  ({anchor: r.anchor, head: r.head, from: r.from, to: r.to, empty: r.empty, assoc: r.assoc,
    goalColumn: r.goalColumn ?? null, bidiLevel: r.bidiLevel})

// item 1: SelectionRange.extend, `from` and `to` equally far from the anchor, `from > to`
out("extend cursor 5 by (6, 4)", fields(EditorSelection.cursor(5).extend(6, 4)))

// item 2: changeByRange, cursors at 0, 1 and 2 of "ab"; the first range inserts "X" at 1, the others keep their range
{
  const state = EditorState.create({
    doc: "ab",
    selection: EditorSelection.create([EditorSelection.cursor(0), EditorSelection.cursor(1), EditorSelection.cursor(2)]),
    extensions: EditorState.allowMultipleSelections.of(true)
  })
  const seen: number[][] = []
  const spec = state.changeByRange(r => {
    seen.push([r.from, r.to])
    return r.from == 0 ? {changes: {from: 1, insert: "X"}, range: r} : {range: r}
  })
  out("changeByRange calls", seen)
  out("changeByRange selection", {ranges: spec.selection.ranges.map(r => [r.anchor, r.head]), main: spec.selection.mainIndex})
  const next = state.update(spec).state
  out("changeByRange new doc", next.doc.toString())
  out("changeByRange new selection", {ranges: next.selection.ranges.map(r => [r.anchor, r.head]), main: next.selection.mainIndex})
}
// item 2, a second case (state.EditorState.changeByRange.B6): cursors at 0 and 1 of "ab"; the first range inserts "X"
// at 1 and keeps its range, the second inserts "Y" at 1 and returns a cursor after its own insertion (2)
{
  const state = EditorState.create({
    doc: "ab",
    selection: EditorSelection.create([EditorSelection.cursor(0), EditorSelection.cursor(1)]),
    extensions: EditorState.allowMultipleSelections.of(true)
  })
  const spec = state.changeByRange(r => r.from == 0
    ? {changes: {from: 1, insert: "X"}, range: r}
    : {changes: {from: 1, insert: "Y"}, range: EditorSelection.cursor(2)})
  out("changeByRange both insert at 1 selection", {ranges: spec.selection.ranges.map(r => [r.anchor, r.head]), main: spec.selection.mainIndex})
  const next = state.update(spec).state
  out("changeByRange both insert at 1 new doc", next.doc.toString())
  out("changeByRange both insert at 1 new selection", {ranges: next.selection.ranges.map(r => [r.anchor, r.head]), main: next.selection.mainIndex})
}

// item 6: the identity of `state.config` (internal) after a compartment reconfiguration and after an empty update
{
  const f = Facet.define<number>()
  const c = new Compartment()
  const s0 = EditorState.create({extensions: c.of(f.of(1))})
  const s1 = s0.update({effects: c.reconfigure(f.of(2))}).state
  const s2 = s0.update({}).state
  out("config same after compartment reconfigure", (s0 as any).config === (s1 as any).config)
  out("facet after compartment reconfigure", s1.facet(f))
  out("config same after empty update", (s0 as any).config === (s2 as any).config)
  out("facet after empty update", s2.facet(f))
}

// item 7: the chunks of a set holding one empty range (internal `chunk`, and each chunk's `value`)
{
  class Mark extends RangeValue {}
  const set = RangeSet.of([new Mark().range(0, 0)])
  out("RangeSet.of one range 0-0 chunks", (set as any).chunk.length)
  out("RangeSet.of one range 0-0 chunk 0 ranges", (set as any).chunk[0].value.length)
}
