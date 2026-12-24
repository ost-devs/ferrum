// Probe: rectangularSelection's style when an end lies past MaxOff (2000) code units into its line.
// A stand-in view maps posAtCoords({x}) to the document offset x; coordsAtPos returns null.
import {EditorState, EditorSelection} from "@codemirror/state"
import {EditorView, rectangularSelection} from "@codemirror/view"

function run(doc: string, startOff: number, curOff: number, multiple = false) {
  const state = EditorState.create({doc, extensions: rectangularSelection()})
  const view: any = {
    state,
    posAtCoords: (c: {x: number, y: number}) => c.x,
    coordsAtPos: () => null,
    viewport: {from: 0, to: state.doc.length},
    defaultCharacterWidth: 7,
  }
  const make = (x: number) => ({clientX: x, clientY: 0, altKey: true, button: 0}) as any
  const style = state.facet(EditorView.mouseSelectionStyle)[0](view, make(startOff))!
  const sel = style.get(make(curOff), false, multiple)
  const ranges = sel.ranges.map(r => [r.anchor, r.head])
  let check = "ok"
  try { state.update({selection: sel}) } catch (e: any) { check = String(e) }
  console.log(JSON.stringify({docLength: state.doc.length, startOff, curOff, multiple, ranges, main: sel.mainIndex, update: check}))
}

const long = "a".repeat(2500)
// line 1 is 2500 long, line 2 "bb" starts at 2501
run(long + "\nbb", 2100, 2502)
// both ends in line 1 past MaxOff
run(long + "\nbb", 2100, 2200)
// line 2 longer than endOff
run(long + "\n" + "c".repeat(2300), 2100, 2501 + 2200)
// col-based branch for comparison, short lines
run("abcd\nef\nghijk", 1, 11)
