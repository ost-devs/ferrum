// Page probe of the S4 survivor run (docs/parity/ferrum-view/cards/spec-auditor.md "decoration, survivors (the pilot's
// first run)"): MatchDecorator's maxLength below 0, the input under which matchRanges' early return
// (mirrors/cm6/view/src/matchdecorator.ts:16-17) and its loop (:19-24) give different ranges for one visible range
// equal to the viewport (T8 mutants 131 and 136 of raw/decoration-mutants.jsonl; question decoration-q10). The line
// is "1 2 ... 5" (49 characters, a digit at each even offset), the regexp /\d/g, the decoration a mark.
// Cases: `whole` (no fold: one visible range 0-49, the viewport), `foldStart` (a static replace 0-22: visible 22-49,
// the loop path), each with maxLength -3, 0 and absent (1000). Each case gives the visible ranges and the decorated
// ranges of createDeco.
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/decoration/probe-mut-maxlength.ts
import {EditorView, Decoration, DecorationSet, MatchDecorator} from "@codemirror/view"

const clock = () => (globalThis as any).__ferrumClock
const parent = () => document.getElementById("editor")!
const list = (s: DecorationSet) => { const r: number[][] = []; for (let c = s.iter(); c.value; c.next()) r.push([c.from, c.to]); return r }
const line = "1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5"

function run(fold: boolean, maxLength: number | undefined) {
  const extensions = fold ? [EditorView.decorations.of(Decoration.set([Decoration.replace({}).range(0, 22)]))] : []
  const v = new EditorView({doc: line, extensions, parent: parent()}); clock().advance(100)
  const md = new MatchDecorator({regexp: /\d/g, decoration: Decoration.mark({class: "m"}), ...(maxLength === undefined ? {} : {maxLength})})
  const r = {visible: v.visibleRanges.map(x => [x.from, x.to]), viewport: [v.viewport.from, v.viewport.to], deco: list(md.createDeco(v))}
  v.destroy()
  return r
}

;(globalThis as any).__probe = () => {
  const out: any = {}
  for (const [name, fold] of [["whole", false], ["foldStart", true]] as [string, boolean][])
    out[name] = {minus3: run(fold, -3), zero: run(fold, 0), absent: run(fold, undefined)}
  return out
}
