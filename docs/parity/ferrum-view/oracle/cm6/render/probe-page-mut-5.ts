// Page probe of the S4 survivor run of render, part 6 (docs/parity/ferrum-view/cards/spec-auditor.md "render part 6,
// survivors: tile.ts lines 243 to 368"), in the browser runner's page (linux; the runner's clock):
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts docs/parity/ferrum-view/oracle/cm6/render/probe-page-mut-5.ts
// `block`: DocTile.resolveBlock (mirrors/cm6/view/src/tile.ts:238-262) rewritten with each forced outcome of T8's
// surviving mutants of lines 243-253 as `rb(doc, pos, side, mutant)` (mutant ids: the entry and the op, "367R" for entry
// 367's `R`), checked against cm6's own resolveBlock ("SELFCHECK" rows: none expected) and run over a set of decorated
// documents at every position with sides -2 to 2; each row of `diffs` is [mutant, pos, side, cm6's result, the
// mutant's]. The trees of gen-mut-5.ts come from here; entry 367 (tile.ts:243 `tile.isWidget() && side >= -1`) gives
// no row.
// `inline`: LineTile.resolveInline (tile.ts:308-336, onSameLine as tile.ts:371-374 writes it) rewritten likewise with
// the forced outcomes of entries 407, 409, 410 and 411 (tile.ts:319-320), over lines holding hidden and visible point widgets, replaced ranges, marks and a
// wrapped line, at every position with sides -2 to 2, forCoords false and true; `viol` counts the leaves examined while
// an after candidate is set where that candidate is not a zero-length tile with After or the leaf does not start at pos
// (0 expected), and `diffs` is empty when no forced outcome changes the result.
// A tree is written as in probe-page-tile.ts: "text" a text tile, W(name,length,flags) a widget tile (flags B Before, A
// After, S IncStart, E IncEnd, K Block; "?" the line-end BreakWidget), | a widget buffer, L[...] a line, # BreakAfter.
import {EditorView, Decoration, WidgetType} from "@codemirror/view"
import {EditorState} from "@codemirror/state"
import {TextTile, WidgetTile, LineTile, WidgetBufferTile, DocTile, BlockWrapperTile, MarkTile}
  from "../../../../../../.harness/view/cm6/view/src/tile"
const clock = () => (globalThis as any).__ferrumClock
class BW extends WidgetType {
  constructor(readonly name: string) { super() }
  eq(o: BW) { return o.name == this.name }
  toDOM() { const s = document.createElement("div"); s.textContent = this.name; s.style.height = "10px"; return s }
}
const fl = (f: number) => (f & 16 ? "B" : "") + (f & 32 ? "A" : "") + (f & 64 ? "S" : "") + (f & 128 ? "E" : "") + (f & 256 ? "K" : "")
function dump(t: any): string {
  const brk = t.breakAfter ? "#" : ""
  if (t instanceof TextTile) return JSON.stringify(t.text) + brk
  if (t instanceof WidgetBufferTile) return "|"
  if (t instanceof WidgetTile) return `W(${t.widget.name ?? "?"},${t.length},${fl(t.flags)})` + brk
  const kids = t.children.map(dump).join(" ")
  if (t instanceof LineTile) return `L[${kids}]` + brk
  if (t instanceof BlockWrapperTile) return `R[${kids}]` + brk
  if (t instanceof MarkTile) return `M[${kids}]` + brk
  if (t instanceof DocTile) return kids
  return "?"
}
// resolveBlock with one mutant on
function rb(doc: any, pos: number, side: number, m: string) {
  let before: any, beforeOff = -1, after: any, afterOff = -1
  const L = (id: string, a: () => any, b: () => any, op: string) => { if (m == id + "L") return a(); if (m == id + "R") { a(); return b() } const x = a(); return op == "&&" ? x && b() : x || b() }
  doc.blockTiles((tile: any, off: number) => {
    let end = off + tile.length
    if (pos >= off && pos <= end) {
      if (L("367", () => tile.isWidget(), () => side >= -1, "&&") && side <= 1) {
        if (tile.flags & 32) return true
        if (tile.flags & 16) before = undefined
      }
      if (L("373", () => off < pos, () => pos == end && (side < -1 ? tile.length : tile.covers(1)), "||") &&
          (!before || L("377", () => !tile.isWidget(), () => before.isWidget(), "&&"))) { before = tile; beforeOff = pos - off }
      if (L("380", () => end > pos, () => pos == off && (side > 1 ? tile.length : tile.covers(-1)), "||") &&
          (!after || L("384", () => !tile.isWidget(), () => after.isWidget(), "&&"))) { after = tile; afterOff = pos - off }
    }
  })
  if (!before && !after) return "throw"
  const r = before && side < 0 || !after ? {tile: before, offset: beforeOff} : {tile: after, offset: afterOff}
  return dump(r.tile) + "@" + r.offset
}
const rp = (from: number, to: number, spec: any) => Decoration.replace(spec).range(from, to)
const bw = (at: number, name: string, side: number) => Decoration.widget({widget: new BW(name), block: true, side}).range(at)
const blockCases: [string, string, any][] = []
const C = (n: string, d: string, r: any) => blockCases.push([n, d, r])
for (const [inc, ie] of [[false, false], [true, false], [false, true], [true, true]]) {
  const k = `S${+inc}E${+ie}`
  C("mid " + k, "abcdef\nxyz", () => [rp(2, 4, {widget: new BW("X"), block: true, inclusiveStart: inc, inclusiveEnd: ie})])
  C("midAcross " + k, "abcdef\nxyz", () => [rp(2, 8, {widget: new BW("X"), block: true, inclusiveStart: inc, inclusiveEnd: ie})])
  C("toEnd " + k, "abcdef\nxyz", () => [rp(7, 10, {widget: new BW("X"), block: true, inclusiveStart: inc, inclusiveEnd: ie})])
  C("lineStartMid " + k, "abcdef\nxyz", () => [rp(0, 3, {widget: new BW("X"), block: true, inclusiveStart: inc, inclusiveEnd: ie})])
  C("adjZeroThen " + k, "ab\ncd\nef", () => [rp(3, 3, {widget: new BW("Z"), block: true, inclusiveStart: inc, inclusiveEnd: ie}), rp(3, 5, {widget: new BW("X"), block: true})])
  C("adjThenZero " + k, "ab\ncd\nef", () => [rp(3, 5, {widget: new BW("X"), block: true}), rp(5, 5, {widget: new BW("Z"), block: true, inclusiveStart: inc, inclusiveEnd: ie})])
  C("adjThenZeroNI " + k, "ab\ncd\nef", () => [rp(3, 5, {widget: new BW("X"), block: true, inclusive: false}), rp(5, 5, {widget: new BW("Z"), block: true, inclusiveStart: inc, inclusiveEnd: ie})])
  C("twoZero " + k, "ab\ncd", () => [rp(2, 2, {widget: new BW("Z1"), block: true, inclusiveStart: inc, inclusiveEnd: ie}), rp(2, 2, {widget: new BW("Z2"), block: true})])
  C("twoZeroMid " + k, "abcd", () => [rp(2, 2, {widget: new BW("Z1"), block: true, inclusiveStart: inc, inclusiveEnd: ie}), rp(2, 2, {widget: new BW("Z2"), block: true, inclusiveStart: inc, inclusiveEnd: ie})])
}
C("bwEndBefore", "ab\ncd", () => [bw(2, "K", -1)])
C("bwEndAfter", "ab\ncd", () => [bw(2, "K", 1)])
C("bwMidBefore", "abcd", () => [bw(2, "K", -1)])
C("bwDocEndBefore", "ab", () => [bw(2, "K", -1)])
C("bwStartAfter", "ab\ncd", () => [bw(3, "K", 1)])
C("bwBoth", "abcd", () => [bw(2, "K1", -1), bw(2, "K2", 1)])
C("bwTwoBefore", "abcd", () => [bw(2, "K1", -1), bw(2, "K2", -1)])
C("bwTwoAfter", "abcd", () => [bw(2, "K1", 1), bw(2, "K2", 1)])
C("rpThenBw", "ab\ncd\nef", () => [rp(3, 5, {widget: new BW("X"), block: true}), bw(5, "K", -1)])
C("bwThenRp", "ab\ncd\nef", () => [bw(3, "K", 1), rp(3, 5, {widget: new BW("X"), block: true})])
const blockMuts = ["367R", "373R", "377L", "377R", "380R", "384R"]
function runBlock() {
  const out: any[] = []
  for (const [name, doc, mk] of blockCases) {
    let ranges: any[]; try { ranges = mk() } catch (e: any) { out.push({name, error: e.message}); continue }
    const v = new EditorView({state: EditorState.create({doc, extensions: [EditorView.decorations.of(Decoration.set(ranges, true))]}), parent: document.getElementById("editor")!})
    clock().advance(100)
    const t = (v as any).docView.tile
    const diffs: any[] = []
    for (let pos = 0; pos <= doc.length; pos++) for (const side of [-2, -1, 0, 1, 2]) {
      const o = rb(t, pos, side, "")
      let real: any; try { const r = t.resolveBlock(pos, side); real = dump(r.tile) + "@" + r.offset } catch { real = "throw" }
      if (real != o) diffs.push(["SELFCHECK", pos, side, real, o])
      for (const m of blockMuts) { const x = rb(t, pos, side, m); if (x != o) diffs.push([m, pos, side, o, x]) }
    }
    out.push({name, tree: dump(t), diffs})
    v.destroy()
  }
  return out
}

class IW extends WidgetType {
  constructor(readonly name: string, readonly hidden = false) { super() }
  eq(o: IW) { return o.name == this.name }
  toDOM() { const s = document.createElement("span"); s.textContent = this.name; return s }
  get isHidden() { return this.hidden }
}
function onSameLine(a: any, b: any) {
  let posA = a.coordsIn(0, 1), posB = b.coordsIn(0, 1)
  return posA && posB && posB.top < posA.bottom
}
let viol = 0
function ri(line: any, pos: number, side: number, forCoords: boolean, m: string) {
  let before: any = null, beforeOff = -1, after: any = null, afterOff = -1
  const L = (id: string, a: () => any, b: () => any, op: string) => { if (m == id + "L") return a(); if (m == id + "R") { a(); return b() } const x = a(); return op == "&&" ? x && b() : x || b() }
  function scan(tile: any, pos: number) {
    for (let i = 0, off = 0; i < tile.children.length && off <= pos; i++) {
      let child = tile.children[i], end = off + child.length
      if (end >= pos) {
        if (child.isComposite()) scan(child, pos - off)
        else {
          if (after && (after.length != 0 || !(after.flags & 32) || off != pos)) viol++
          if ((!after || L("407", () => forCoords, () => after.isHidden, "&&") && (
            L("409", () => L("410", () => side > 0, () => !(after.flags & 32), "&&"), () => L("411", () => forCoords, () => onSameLine(after, child), "&&"), "||"))) &&
            (end > pos || (child.flags & 32) && side <= 1)) { after = child; afterOff = pos - off }
          else if (off < pos || (child.flags & 16) && !(forCoords && child.isHidden) && side >= -1) { before = child; beforeOff = pos - off }
        }
      }
      off = end
    }
  }
  scan(line, pos)
  let target = (side < 0 ? before : after) || before || after
  return target ? [target.constructor.name, (target as any).text ?? (target as any).widget?.name ?? null, target == before ? beforeOff : afterOff] : null
}
const w = (at: number, name: string, side: number, hidden = false) => Decoration.widget({widget: new IW(name, hidden), side}).range(at)
const inlineCases: [string, string, () => any[], boolean][] = [
  ["hiddenAfter", "ab", () => [w(1, "H", 1, true)], false],
  ["hiddenBefore", "ab", () => [w(1, "H", -1, true)], false],
  ["hiddenBoth", "ab", () => [w(1, "H1", -1, true), w(1, "H2", 1, true)], false],
  ["twoAfter", "ab", () => [w(1, "H1", 1, true), w(1, "P", 1)], false],
  ["twoAfterH", "ab", () => [w(1, "H1", 1, true), w(1, "H2", 1, true)], false],
  ["nullReplace", "abcd", () => [Decoration.replace({}).range(1, 3)], false],
  ["nullReplaceZero", "abcd", () => [Decoration.replace({inclusive: true}).range(2, 2), w(2, "P", 1)], false],
  ["markHidden", "abcd", () => [w(2, "H", 1, true), Decoration.mark({class: "m"}).range(2, 4)], false],
  ["markHidden2", "abcd", () => [Decoration.mark({class: "m"}).range(0, 2), w(2, "H", 1, true), Decoration.mark({class: "n"}).range(2, 4)], false],
  ["wrapHidden", "aaaa bbbb", () => [w(5, "H", 1, true)], true],
  ["wrapHiddenBefore", "aaaa bbbb", () => [w(5, "H", -1, true)], true],
  ["endHidden", "ab", () => [w(2, "H", 1, true)], false],
  ["startHidden", "ab", () => [w(0, "H", 1, true), w(0, "G", -1, true)], false],
  ["empty", "", () => [], false],
]
const inlineMuts = ["407R", "409R", "410R", "411R"]
function runInline() {
  const out: any[] = []
  for (const [name, doc, mk, wrap] of inlineCases) {
    const ext: any[] = [EditorView.decorations.of(Decoration.set(mk(), true))]
    if (wrap) ext.push(EditorView.lineWrapping, EditorView.theme({"&": {width: "60px"}}))
    const v = new EditorView({state: EditorState.create({doc, extensions: ext}), parent: document.getElementById("editor")!})
    clock().advance(100)
    const line = (v as any).docView.tile.children.find((t: any) => t instanceof LineTile)
    const diffs: any[] = []; let n = 0
    for (let pos = 0; pos <= doc.length; pos++) for (const side of [-2, -1, 0, 1, 2]) for (const fc of [false, true]) {
      const o = JSON.stringify(ri(line, pos, side, fc, "")); n++
      const real = JSON.stringify((r => r ? [r.tile.constructor.name, (r.tile as any).text ?? (r.tile as any).widget?.name ?? null, r.offset] : null)(line.resolveInline(pos, side, fc)))
      if (real != o) diffs.push(["SELF", pos, side, fc, real, o])
      for (const m of inlineMuts) { const x = JSON.stringify(ri(line, pos, side, fc, m)); if (x != o) diffs.push([m, pos, side, fc, o, x]) }
    }
    out.push({name, n, diffs})
    v.destroy()
  }
  return {viol, out}
}

;(globalThis as any).__probe = () => ({block: runBlock(), inline: runInline()})
