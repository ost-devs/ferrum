// Probe of chunk `input` (ferrum-view), the combinations pilot (docs/parity/ferrum-view/cards/spec-auditor.md "input,
// combinations pilot"; question input-q34 of docs/parity/ferrum-view/raw/input-questions.jsonl): what a program of
// interp.ts gets when an action changes the document under the static decoration sets the ops ext.blockWidget,
// ext.widgets, ext.replace and ext.atomic install (EditorView.decorations.of(set) and atomicRanges.of(() => set): sets
// that keep their positions, mapped through no change). Each case: the document "ab\ncd", one set at position 5 (the
// document's end) or over 3..5, the view focused with the cursor at 4, then a line-wise cut (nothing selected: the
// last line "cd" and the break before it go, input.ts:822-831 copiedRange; the document becomes "ab\n", length 3),
// then reads. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/probe-combo-static-decorations.ts
import {openBrowser} from "@harness/browser"

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"})
const CASES: [string, any][] = [
  ["block widget after the end (5, side 1)", op("ext.blockWidget", {at: 5, name: "blk", side: 1})],
  ["block widget before line 2 (3, side -1)", op("ext.blockWidget", {at: 3, name: "blk", side: -1})],
  ["inline widget at 5", op("ext.widgets", {specs: [{from: 5, name: "w", ignore: "none"}]})],
  ["replaced range 3..5", op("ext.replace", {from: 3, to: 5})],
  ["atomic range 3..5", op("ext.atomic", {ranges: [[3, 5]]})],
  ["none", null],
]
const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
for (const [name, ext] of CASES) {
  const steps = [
    st("errs", op("page.errors")),
    st("v", op("view.create", {doc: "ab\ncd", extensions: ext ? [ext] : [], selection: op("selection.make", {ranges: [[4, 4]], main: 0})})),
    op("clock.advance", {ms: 100}), op("view.focus", {view: V}), op("clock.advance", {ms: 20}), idle(), op("view.observerFlush", {view: V}),
    st("d", op("clip.data", {data: {}})),
    st("cut", op("try", {steps: [st("e", op("event.fire", {view: V, type: "cut", class: "ClipboardEvent",
      init: op("record", {of: {bubbles: true, cancelable: true, clipboardData: $("d")}})}))], mode: "okValueOrError", result: "e"})),
    op("clock.advance", {ms: 100}), idle(),
    st("doc", op("view.doc", {view: V})), st("sel", op("view.selectionFull", {view: V})),
    st("coords", op("try", {steps: [st("c", op("view.coords", {view: V, pos: 3}))], mode: "okValueOrError", result: "c"})),
  ]
  console.log(name, JSON.stringify(await b.run({steps, out: {cut: $("cut"), doc: $("doc"), sel: $("sel"), coords: $("coords"), errors: $("errs")}})))
}
await b.close()
