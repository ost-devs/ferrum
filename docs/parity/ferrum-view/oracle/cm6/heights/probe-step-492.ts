// heights, run after the second sample's fix runs ("heights and render: equivalents resting on a step not run",
// docs/parity/ferrum-view/cards/spec-auditor.md): the step of the `equivalent` of raw/heights-mutants.jsonl rows 671 to
// 674 (ViewState.ensureLineGaps, mirrors/cm6/view/src/viewstate.ts:492) that was deduced and not run. The rows claim
// that every line ensureLineGaps examines (viewstate.ts:543-546, the inner blocks of a line whose type is an array
// included) whose type is not BlockType.Text has lineStructure(line.from, line.to, stateDeco).total below
// doubleMargin (viewstate.ts:493-494), so that forcing :492 meets the original at :494: the block decorations the
// height map's builder turns into such lines (NodeBuilder, heightmap.ts:643-697, RangeSet.spans at minimum point size
// 0) are points lineStructure also reports over the line's whole range (minimum point size 20). Each case mounts a view
// on the page's editor, measures, scrolls where the case says and measures again, then, for every line of
// viewState.viewportLines (inner blocks one by one), computes lineStructure as viewstate.ts:629-640 writes it (copied
// here: the function is not exported) over viewState.stateDeco, and counts:
//   examined      lines ensureLineGaps would examine past :492 under the forced sides (every line);
//   nonTextLong   lines whose type is not BlockType.Text and whose length is at least doubleMargin (the lines where
//                 the forced sides of 671, 672 and 674 pass :492 and the original returns);
//   violNonText   among them, those whose total is at least doubleMargin (a line that would reach the gap code);
//   violText      lines whose total exceeds their length (the forced side of 673 lets short Text lines pass).
// The probe also records the line gaps the view holds. Run from the repository root with
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/heights/probe-step-492.ts
// Prints one JSON object, one key per labelled case.
import {EditorView, Decoration, WidgetType} from "@codemirror/view"
import {RangeSet, StateField, EditorState} from "@codemirror/state"

const clock = () => (globalThis as any).__ferrumClock
const vs = (v: EditorView) => (v as any).viewState
const TEXT = 0 // BlockType.Text

class W extends WidgetType {
  constructor(readonly h: number) { super() }
  eq(o: W) { return o.h == this.h }
  toDOM() { const d = document.createElement("div"); d.style.height = this.h + "px"; return d }
}

function lineStructure(from: number, to: number, stateDeco: readonly any[]) {
  let ranges: {from: number, to: number}[] = [], pos = from, total = 0
  RangeSet.spans(stateDeco, from, to, {
    span() {},
    point(from: number, to: number) {
      if (from > pos) { ranges.push({from: pos, to: from}); total += from - pos }
      pos = to
    }
  }, 20)
  if (pos < to) { ranges.push({from: pos, to}); total += to - pos }
  return {total, ranges}
}

function inspect(v: EditorView) {
  const s = vs(v), wrapping = s.heightOracle.lineWrapping
  const doubleMargin = (wrapping ? 10000 : 2000) << 1
  const lines: any[] = []
  for (const l of s.viewportLines) { if (Array.isArray(l.type)) lines.push(...l.type); else lines.push(l) }
  let nonTextLong = 0, violNonText = 0, violText = 0
  const nonText: any[] = []
  for (const l of lines) {
    const {total} = lineStructure(l.from, l.to, s.stateDeco)
    if (l.type != TEXT) nonText.push({from: l.from, to: l.to, type: l.type, total})
    if (l.type != TEXT && l.length >= doubleMargin) { nonTextLong++; if (total >= doubleMargin) violNonText++ }
    if (total > l.length) violText++
  }
  return {doubleMargin, examined: lines.length, nonTextLong, violNonText, violText, nonText,
    viewport: {from: v.viewport.from, to: v.viewport.to},
    gaps: s.lineGaps.map((g: any) => ({from: g.from, to: g.to, size: g.size}))}
}

function run(doc: string, extensions: any[], scrolls: number[] = [], lefts: number[] = []) {
  const v = new EditorView({doc, extensions: [EditorView.editorAttributes.of({style: "height: 300px"}), ...extensions],
    parent: document.getElementById("editor")!})
  clock().advance(50)
  const out: any[] = [inspect(v)]
  for (let i = 0; i < Math.max(scrolls.length, lefts.length); i++) {
    if (scrolls[i] != null) v.scrollDOM.scrollTop = scrolls[i]
    if (lefts[i] != null) v.scrollDOM.scrollLeft = lefts[i]
    v.requestMeasure(); clock().advance(16)
    out.push(inspect(v))
  }
  v.destroy()
  return out
}

const deco = (...sets: any[]) => sets.map(s => EditorView.decorations.of(s))
const rep = (from: number, to: number, block = false) => Decoration.replace({block}).range(from, to)
const set = (...r: any[]) => Decoration.set(r, true)
const lineDoc = (n: number, len: number, unit = "x") => Array.from({length: n}, () => unit.repeat(len)).join("\n")

;(globalThis as any).__probe = async () => {
  const out: Record<string, any> = {}
  const long = "x".repeat(12000), longA = "\u{1D400}".repeat(12000)
  // A block replace over whole lines, longer than doubleMargin (5000 code units over many lines)
  out.blockLines = run(lineDoc(100, 99), deco(set(rep(300, 5300 - 1, true))))
  // A block replace inside one long line (the line's type becomes an array), at line ends and mid-line
  out.blockMidLine = run(long, deco(set(rep(100, 9000, true))))
  out.blockMidLineAstral = run(longA, deco(set(rep(200, 18000, true))))
  // An inline replace from another set that starts before the block and ends inside it: the builder cuts the block
  out.cutByInline = run(long, deco(set(rep(100, 11000, true)), set(rep(50, 3000))))
  out.cutByInlineReversed = run(long, deco(set(rep(50, 3000)), set(rep(100, 11000, true))))
  // A small inline replace (below 20) across the block's start: the builder sees it, lineStructure does not
  out.cutBySmall = run(long, deco(set(rep(100, 9100, true)), set(rep(95, 105))))
  out.cutBySmallReversed = run(long, deco(set(rep(95, 105)), set(rep(100, 9100, true))))
  // A small inline replace ending exactly where the block's piece starts, and one ending with the block
  out.smallAtEnd = run(long, deco(set(rep(100, 9100, true)), set(rep(9090, 9100))))
  out.smallEnding = run(long, deco(set(rep(9085, 9100)), set(rep(100, 9100, true))))
  // Two block replaces from two sets, one inside the other, and adjacent
  out.nested = run(long, deco(set(rep(1000, 6000, true)), set(rep(100, 11000, true))))
  out.adjacent = run(long, deco(set(rep(100, 5000, true)), set(rep(5000, 11000, true))))
  // A block replace with a widget, and a block widget at the same position
  out.withWidget = run(long, deco(set(Decoration.replace({block: true, widget: new W(20)}).range(100, 9000),
    Decoration.widget({widget: new W(10), block: true, side: -1}).range(100))))
  // From a state field rather than the facet, with lineWrapping (doubleMargin 20000)
  const field = StateField.define({create: () => set(rep(100, 30000, true)), update: d => d,
    provide: f => EditorView.decorations.from(f)})
  out.fieldWrap = run("x".repeat(40000), [field, EditorView.lineWrapping])
  out.fieldWrapCut = run("x".repeat(40000), [field, EditorView.lineWrapping, ...deco(set(rep(50, 25000)))])
  // A dynamic (function) decoration set is not in stateDeco: the height map does not see it either
  out.dynamicInline = run(long, [EditorView.decorations.of(() => set(rep(100, 9000)))])
  // Scrolled: the block in a later viewport, a long line before it, and a horizontal scroll
  out.scrolled = run(lineDoc(3000, 30) + "\n" + long, deco(set(rep(3000 * 31 + 100, 3000 * 31 + 11000, true))), [3000 * 14, 1e9], [0, 3000])
  // A block replace whose range is ignored by spans (a non-empty point ending where the previous point ends)
  out.ignoredBlock = run(long, deco(set(rep(50, 9000)), set(rep(100, 9000, true))))
  // Edits that move the block across the gap code (the map rebuilt from the changed ranges only)
  {
    const v = new EditorView({doc: long, extensions: [EditorView.editorAttributes.of({style: "height: 300px"}),
      ...deco(set(rep(100, 9000, true)), set(rep(50, 3000)))], parent: document.getElementById("editor")!})
    clock().advance(50)
    const steps: any[] = [inspect(v)]
    v.dispatch({changes: {from: 4000, insert: "y".repeat(500)}}); clock().advance(16); steps.push(inspect(v))
    v.dispatch({changes: {from: 60, to: 2500}}); clock().advance(16); steps.push(inspect(v))
    v.destroy()
    out.edited = steps
  }
  const all = Object.values(out).flat() as any[]
  out.summary = {views: all.length, examined: all.reduce((a, r) => a + r.examined, 0),
    nonTextLong: all.reduce((a, r) => a + r.nonTextLong, 0), violNonText: all.reduce((a, r) => a + r.violNonText, 0),
    violText: all.reduce((a, r) => a + r.violText, 0)}
  return out
}
