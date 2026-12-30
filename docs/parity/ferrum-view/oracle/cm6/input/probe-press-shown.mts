// Probe (ferrum-view, chunk `input`, question input-q37): trusted presses on a selection the platform shows, whose default
// cm6's handlers leave unprevented, by each button, with and without Shift, on a focused view with the selection 2..9 or
// 9..2 and the press at position 5. It prints, for each, the ranges shown, whether the press was prevented, the position
// posAtCoords gives for the point and the transactions. It writes no file. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/probe-press-shown.mts
import {openBrowser} from "@harness/browser"
import {encode} from "@harness/lib"

const FIRST_ID = 1631

// --- program builders (as in gen-fix-s2.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = () => st("log", op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"})
const trLog = () => op("ext.trLog", {log: $("log"), show: ["sel", "userEvent", "scroll"]})
const selMake = (ranges: number[][], main = 0) => op("selection.make", {ranges, main})
const ASTRAL = "\u{1D400}"

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engine = await b.stamp("linux")
  let n = 0
  const dry: Promise<void>[] = []
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any) => {
    const input = {steps, out, case: name, ...extra, engine}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    n++
    dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", extra.note ?? "", JSON.stringify(r))))
  }

  // ===== PD. the default of a press left unprevented (handlers.mousedown, mirrors/cm6/view/src/input.ts:617-643; the
  // observer's reading: DOMChange, mirrors/cm6/view/src/domchange.ts:39-73, applyDOMChange :164-173)
  // The view over "hello world\nsecond line\nthird" with selection `sel`; `pre` runs before the press at (x, 15), the
  // middle of line 1, whose character k starts at x 6 + 8k
  const DOC = "hello world\nsecond line\nthird"
  const press = (name: string, sel: number[][], x: number, mouse: any, pre: any[], extra: any = {}) => {
    for (const [variant, a, d] of [["ascii", "", 0], ["astral", ASTRAL, 1]] as [string, string, number][])
      F(["view.handlers.mousedown.B8"], name, [
        L(),
        st("v", op("view.create", {doc: a ? a + DOC.slice(1) : DOC, selection: selMake(sel.map(r => r.map(p => p ? p + d : 0)), extra.main ?? 0),
          extensions: [trLog(), op("ext.allowMultiple"), ...(extra.wrap ? [op("ext.lineWrapping")] : []), ...(extra.atomic ? [op("ext.atomic", {ranges: extra.atomic.map((r: number[]) => r.map(p => p + d))})] : [])]})),
        adv(100), ...pre, st("shown", op("page.domRanges")), st("prevented", op("page.watchDefault", {type: "mousedown"})),
        st("before", op("copy", {of: $("log")})),
        op("input.mouse", {type: "mousePressed", x, y: 15, clickCount: 1, ...mouse}),
        st("position", op("view.posAtCoords", {view: V, precise: false, point: op("let", {value: {clientX: x, clientY: 15}})})),
        st("log2", op("copy", {of: $("log")})),
      ], {shown: $("shown"), prevented: $("prevented"), before: $("before"), position: $("position"), log: $("log2")},
        {variant, ...(extra.note ? {note: extra.note} : {})})
  }
  const right = {button: "right"}
  const focus = [op("view.focus", {view: V}), adv(60), idle(), op("view.observerFlush", {view: V})]
  const np = [op("page.preventCapture", {type: "paste"})]
  for (const [m, note] of [[{}, "primary"], [right, "right"], [{button: "middle"}, "middle"], [{modifiers: 8}, "shift primary"], [{...right, modifiers: 8}, "shift right"], [{...right, clickCount: 2}, "right double"]] as any) {
    press("PD.onShown", [[2, 9]], 46, m, [...np, ...focus], {note})
    press("PD.onShownBack", [[9, 2]], 46, m, [...np, ...focus], {note})
  }
  await Promise.all(dry)
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
