// render, run after the second sample's fix runs ("heights and render: equivalents resting on a step not run",
// docs/parity/ferrum-view/cards/spec-auditor.md): the step of the `equivalent` of raw/render-mutants.jsonl rows 737,
// 741 and 743 (LineTile.resolveInline, mirrors/cm6/view/src/tile.ts:319-320) that was deduced, "a leaf is examined
// while `after` is set only when after is a zero-length tile with After at pos". It rests on the trees cm6 builds
// giving TileFlag.After only to tiles of length 0 (widgetFlags, mirrors/cm6/view/src/buildtile.ts:618-622, getBuffer
// :231-236 and the line-end BreakWidget :187-188), which the builder can lengthen only through continueWidget
// (:131-135) and WidgetTile.of in preserve (:455-458). The probe builds those trees through views and updates: fresh
// builds, and updates whose changed range starts, ends or lies inside a replaced range (the builder's preserve, emit
// and continueWidget paths), next to point widgets of side -1 and 1, hidden widgets, marks, inclusive and empty
// replaces, a replace across a line break and a wrapped line. After the first measure and after each update it walks
// the document's tiles and counts:
//   afterLong     tiles with TileFlag.After whose length is not 0 (0 expected);
//   and, for every line tile, every position of the line, sides -2 to 2 and forCoords false and true, LineTile.
//   resolveInline rewritten as tile.ts:308-336 writes it (onSameLine as tile.ts:371-374), checked against cm6's own
//   (`self`: results that differ, 0 expected), with
//   seen          leaves examined while an after candidate is set (the case the deduction is about);
//   viol          leaves examined while an after candidate is set where that candidate is not a zero-length tile
//                 with After or the leaf does not start at pos (0 expected);
//   diffs         per forced outcome, as tools/cm6/mutate.cjs defines `R` (the left side evaluated, the right side
//                 the result), "407R" (row 737), "409R" (row 741) and "410R" (row 743): resolutions whose result differs
//                 from the original.
// Run from the repository root with
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/render/probe-step-319.ts
// Prints one JSON object: per scenario and step the counts, and a summary.
import {EditorView, Decoration, WidgetType} from "@codemirror/view"
import {EditorState, StateField, StateEffect} from "@codemirror/state"
import {LineTile} from "../../../../../../.harness/view/cm6/view/src/tile"

const clock = () => (globalThis as any).__ferrumClock
const AFTER = 32, BEFORE = 16

class IW extends WidgetType {
  constructor(readonly name: string, readonly hidden = false) { super() }
  eq(o: IW) { return o.name == this.name && o.hidden == this.hidden }
  toDOM() { const s = document.createElement("span"); s.textContent = this.name; return s }
  get isHidden() { return this.hidden }
}
function onSameLine(a: any, b: any) {
  let posA = a.coordsIn(0, 1), posB = b.coordsIn(0, 1)
  return posA && posB && posB.top < posA.bottom
}
let viol = 0, seen = 0
function ri(line: any, pos: number, side: number, forCoords: boolean, m: string) {
  let before: any = null, beforeOff = -1, after: any = null, afterOff = -1
  const R = (id: string, a: () => any, b: () => any, op: "&&" | "||") => {
    if (m == id + "R") { a(); return b() }
    const x = a(); return op == "&&" ? x && b() : x || b()
  }
  function scan(tile: any, pos: number) {
    for (let i = 0, off = 0; i < tile.children.length && off <= pos; i++) {
      let child = tile.children[i], end = off + child.length
      if (end >= pos) {
        if (child.isComposite()) scan(child, pos - off)
        else {
          if (m == "" && after) seen++
          if (m == "" && after && (after.length != 0 || !(after.flags & AFTER) || off != pos)) viol++
          if ((!after || R("407", () => forCoords, () => after.isHidden, "&&") && (
                R("409", () => R("410", () => side > 0, () => !(after.flags & AFTER), "&&"),
                  () => forCoords && onSameLine(after, child), "||"))) &&
              (end > pos || (child.flags & AFTER) && side <= 1)) { after = child; afterOff = pos - off }
          else if (off < pos || (child.flags & BEFORE) && !(forCoords && child.isHidden) && side >= -1) { before = child; beforeOff = pos - off }
        }
      }
      off = end
    }
  }
  scan(line, pos)
  let target = (side < 0 ? before : after) || before || after
  return target ? {tile: target, offset: target == before ? beforeOff : afterOff} : null
}
const show = (r: any) => r ? JSON.stringify([r.tile.constructor.name, r.tile.text ?? r.tile.widget?.name ?? null, r.offset]) : "null"

function leaves(t: any, out: any[] = []) {
  for (const c of t.children ?? []) { if (c.isComposite()) leaves(c, out); else out.push(c) }
  return out
}
function lines(t: any, out: any[] = []) {
  for (const c of t.children ?? []) { if (c instanceof LineTile) out.push(c); else if (c.isComposite()) lines(c, out) }
  return out
}
const MUTS = ["407R", "409R", "410R"]
function check(v: EditorView) {
  const root = (v as any).docView.tile
  const afterLong = leaves(root).filter(t => (t.flags & AFTER) && t.length != 0).length
  let n = 0, self = 0, examples: any[] = []
  const diffs: Record<string, number> = {"407R": 0, "409R": 0, "410R": 0}
  for (const line of lines(root)) for (let pos = 0; pos <= line.length; pos++) for (const side of [-2, -1, 0, 1, 2]) for (const fc of [false, true]) {
    const o = show(ri(line, pos, side, fc, "")); n++
    if (show(line.resolveInline(pos, side, fc)) != o) self++
    for (const m of MUTS) { const x = show(ri(line, pos, side, fc, m)); if (x != o) { diffs[m]++; if (examples.length < 3) examples.push([m, pos, side, fc, o, x]) } }
  }
  return {afterLong, n, self, diffs, examples}
}

const setDeco = StateEffect.define<any>()
const field = (init: () => any) => StateField.define<any>({
  create: () => Decoration.set(init(), true),
  update: (d, tr) => { for (const e of tr.effects) if (e.is(setDeco)) return Decoration.set(e.value(), true); return d.map(tr.changes) },
  provide: f => EditorView.decorations.from(f)
})
const w = (at: number, name: string, side: number, hidden = false) => Decoration.widget({widget: new IW(name, hidden), side}).range(at)
const rep = (from: number, to: number, name?: string, spec: any = {}) =>
  Decoration.replace({...spec, widget: name ? new IW(name) : undefined}).range(from, to)
const mark = (from: number, to: number, cls = "m") => Decoration.mark({class: cls}).range(from, to)

type Step = any
const scenarios: [string, string, () => any[], Step[], boolean][] = [
  ["pointsAndReplace", "ab cd ef gh", () => [w(2, "A", 1), w(2, "B", -1), w(5, "H", 1, true), rep(6, 8, "R"), mark(1, 9)],
    [{changes: {from: 2, insert: "x"}}, {changes: {from: 7, insert: "y"}}, {changes: {from: 6, to: 9}}, {changes: {from: 0, insert: "zz"}}], false],
  ["insideReplace", "0123456789abcdef", () => [rep(2, 12, "R"), w(2, "P", 1), w(12, "Q", 1), w(12, "S", -1), w(2, "T", -1, true)],
    [{changes: {from: 5, insert: "x"}}, {changes: {from: 3, to: 9}}, {changes: {from: 11, insert: "y"}}, {changes: {from: 2, insert: "z"}},
     {changes: [{from: 4, insert: "u"}, {from: 8, insert: "v"}]}], false],
  ["replaceNoWidget", "0123456789abcdef", () => [rep(2, 12), w(12, "Q", 1), w(12, "H", 1, true), mark(0, 16)],
    [{changes: {from: 6, insert: "x"}}, {changes: {from: 1, to: 3}}, {changes: {from: 12, to: 14}}], false],
  ["inclusive", "0123456789abcdef", () => [rep(4, 8, "I", {inclusive: true}), rep(10, 10, "E", {inclusive: true}), w(10, "P", 1), w(8, "H", 1, true)],
    [{changes: {from: 8, insert: "x"}}, {changes: {from: 4, insert: "y"}}, {changes: {from: 10, insert: "z"}}], false],
  ["acrossBreak", "abc\ndef\nghi", () => [rep(2, 6, "X"), w(6, "P", 1), w(2, "H", 1, true), mark(0, 9)],
    [{changes: {from: 4, insert: "q"}}, {changes: {from: 3, to: 5}}, {changes: {from: 8, insert: "\n"}}], false],
  ["markEdges", "abcdefgh", () => [mark(0, 3, "m"), w(3, "H", 1, true), w(3, "P", 1), mark(3, 6, "n"), w(6, "Q", -1), w(6, "R", 1)],
    [{changes: {from: 3, insert: "x"}}, {changes: {from: 6, to: 7}}, {effects: setDeco.of(() => [mark(0, 4), w(4, "Z", 1), rep(4, 6, "Y")])}], false],
  ["wrapped", "aaaa bbbb cccc dddd", () => [w(5, "H", 1, true), w(10, "P", 1), w(10, "G", -1, true), rep(15, 17, "R")],
    [{changes: {from: 5, insert: "x "}}, {changes: {from: 16, insert: "y"}}], true],
  ["effects", "0123456789", () => [],
    [{effects: setDeco.of(() => [w(3, "A", 1), w(3, "H", 1, true)])}, {effects: setDeco.of(() => [rep(1, 5, "R"), w(5, "A", 1)])},
     {changes: {from: 3, insert: "xx"}}, {effects: setDeco.of(() => [rep(0, 12, "W")])}, {changes: {from: 6, to: 7}}], false],
  ["emptyLines", "\n\nab\n", () => [w(1, "A", 1), w(1, "B", -1), w(4, "H", 1, true), rep(5, 5, "E", {inclusive: true})],
    [{changes: {from: 1, insert: "x"}}, {changes: {from: 0, insert: "\n"}}], false],
]

;(globalThis as any).__probe = () => {
  const out: any = {}
  const total = {views: 0, n: 0, afterLong: 0, self: 0, seen: 0, viol: 0, diffs: {"407R": 0, "409R": 0, "410R": 0} as Record<string, number>}
  for (const [name, doc, init, steps, wrap] of scenarios) {
    const ext: any[] = [field(init)]
    if (wrap) ext.push(EditorView.lineWrapping, EditorView.theme({"&": {width: "60px"}}))
    const v = new EditorView({state: EditorState.create({doc, extensions: ext}), parent: document.getElementById("editor")!})
    clock().advance(100)
    const rows: any[] = []
    const take = () => { const v0 = viol, s0 = seen; const r = check(v); rows.push({...r, seen: seen - s0, viol: viol - v0})
      total.views++; total.seen += seen - s0; total.n += r.n; total.afterLong += r.afterLong; total.self += r.self; total.viol += viol - v0
      for (const m of MUTS) total.diffs[m] += r.diffs[m] }
    take()
    for (const s of steps) { v.dispatch(s); clock().advance(100); take() }
    out[name] = rows
    v.destroy()
  }
  out.summary = total
  return out
}
