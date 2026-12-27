// Probe of the S4 survivor run, heights part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "heights part 1,
// survivors"), evidence for the `equivalent` of raw/heights-mutants.jsonl rows 216 and 217 (`T` and `F` at the `?:` of
// mirrors/cm6/view/src/heightmap.ts:511, HeightMapBranch.lineAt's subQuery). The sub-query type matters only when the
// node queried across a boundary without a line break reaches a gap (HeightMapBlock.lineAt and HeightMapText ignore
// the type, :280-283; a branch reads it only to pass it on, :507-515). This probe builds seeded random maps (lines of
// 0-6 "x", block widgets before and after lines, inline widgets, inline and block replaces, some across line breaks),
// edits them through applyChanges with ChangeSets as the view makes them (iterChangedRanges) and measures them
// through updateHeight with MeasuredHeights, and checks after every step:
//   (1) in the in-order sequence of leaves and line breaks of the map, every gap has a line break or an end of the
//       map on both sides (so no lineAt join of :512-515 ever involves a gap);
//   (2) every lineAt (ByPos, ByPosNoHeight, ByHeight) at every position and at heights over the map gives the same
//       result with the sub-query forced to ByPosNoHeight and forced to ByPos (a copy of :505-516 with :511 forced,
//       installed on HeightMapBranch.prototype for the comparison only).
// Run from the repository root (Node, no DOM):
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/probe-mut-gapjoin.ts
// Prints {seeds, steps, maps, queries, joins, gapNotAlone, differ, first}: joins counts the forced copy's calls that
// reached the join of :512-515 (both forced runs counted), first the first failing case, or null.
import {Decoration, WidgetType, __test} from "@codemirror/view"
import {Text, ChangeSet} from "@codemirror/state"
import {rng} from "@harness/lib"
const {HeightMap, HeightOracle, MeasuredHeights, QueryType, ChangedRange} = __test as any

class W extends WidgetType {
  constructor(readonly h: number, readonly br: number) { super() }
  eq(o: W) { return o.h == this.h && o.br == this.br }
  toDOM(): HTMLElement { throw new Error("not drawn") }
  get estimatedHeight() { return this.h }
  get lineBreaks() { return this.br }
}

function flatten(n: any, out: any[]) {
  if ("left" in n) { flatten(n.left, out); if (n.break) out.push(null); flatten(n.right, out) }
  else out.push(n)
  return out
}
const isGap = (n: any) => n && !("left" in n) && !("collapsed" in n) && !("deco" in n)
function gapAlone(m: any): boolean {
  const seq = flatten(m, [])
  return seq.every((n, i) => !isGap(n) || ((i == 0 || seq[i - 1] == null) && (i == seq.length - 1 || seq[i + 1] == null)))
}

// HeightMapBranch is not exported: its prototype is read from a branch HeightMap.of builds (heightmap.ts:252)
const branchProto: any = Object.getPrototypeOf(HeightMap.of([HeightMap.empty(), null, HeightMap.empty()]))
const orig = branchProto.lineAt
// a copy of HeightMapBranch.lineAt (heightmap.ts:505-516) with the sub-query of :511 forced
function forced(sub: number) {
  return function (this: any, value: number, type: number, oracle: any, top: number, offset: number) {
    let rightTop = top + this.left.height, rightOffset = offset + this.left.length + this.break
    let left = type == QueryType.ByHeight ? value < rightTop : value < rightOffset
    let base = left ? this.left.lineAt(value, type, oracle, top, offset)
      : this.right.lineAt(value, type, oracle, rightTop, rightOffset)
    if (this.break || (left ? base.to < rightOffset : base.from > rightOffset)) return base
    joins++
    if (left) return base.join(this.right.lineAt(rightOffset, sub, oracle, rightTop, rightOffset))
    else return this.left.lineAt(rightOffset, sub, oracle, top, offset).join(base)
  }
}
const show = (b: any): any => ({from: b.from, length: b.length, top: b.top, height: b.height,
  type: Array.isArray(b.type) ? b.type.map(show) : b.type})

let joins = 0, maps = 0, queries = 0, gapNotAlone = 0, differ = 0, steps = 0
let first: any = null
const SEEDS = 400
for (let seed = 1; seed <= SEEDS; seed++) {
  const r = rng(seed)
  const n = 1 + r.int(12)
  const lines = Array.from({length: n}, () => "x".repeat(r.int(7)))
  let doc = Text.of(lines)
  const ds: any[] = []
  let pos = 0
  for (let i = 0; i < n; i++) {
    const len = lines[i].length
    if (r.chance(0.3)) ds.push(Decoration.widget({widget: new W(10 + r.int(20), 0), block: true, side: -1}).range(pos))
    if (r.chance(0.3)) ds.push(Decoration.widget({widget: new W(10 + r.int(20), 0), block: true, side: 1}).range(pos + len))
    if (r.chance(0.2)) ds.push(Decoration.widget({widget: new W(r.pick([-1, 3, 20]), r.int(2)), side: r.pick([-1, 1])}).range(pos + r.int(len + 1)))
    if (r.chance(0.2) && len > 1) { const a = pos + r.int(len); ds.push(Decoration.replace({}).range(a, a + 1)) }
    if (r.chance(0.1) && i + 1 < n) ds.push(Decoration.replace({}).range(pos + len, pos + len + 1))
    if (r.chance(0.1) && i + 1 < n) ds.push(Decoration.replace({block: true, widget: new W(15, 0)}).range(pos, pos + len + 1 + lines[i + 1].length))
    pos += len + 1
  }
  let set = Decoration.set(ds, true)
  const or = new HeightOracle(r.chance(0.5)).setDoc(doc)
  let m = HeightMap.empty().applyChanges([set], Text.empty, or, [new ChangedRange(0, 0, 0, doc.length)])
  for (let k = 0; k < 6; k++) {
    steps++
    if (r.chance(0.5)) {
      const len = doc.length
      const a = r.int(len + 1), b = Math.min(len, a + r.int(5))
      const cs = ChangeSet.of([{from: a, to: b, insert: r.pick(["", "q", "\n", "a\nb", "xxxxxxxxxxxx"])}], len)
      const d1 = cs.apply(doc)
      set = set.map(cs)
      const rs: any[] = []
      cs.iterChangedRanges((fa: number, ta: number, fb: number, tb: number) => rs.push(new ChangedRange(fa, ta, fb, tb)))
      const old = doc
      doc = d1
      m = m.applyChanges([set], old, or.setDoc(d1), rs)
    } else {
      const from = doc.line(1 + r.int(doc.lines)).from
      const hs = Array.from({length: 1 + r.int(6)}, () => r.chance(0.2) ? -(1 + r.int(4)) : 10 + r.int(10))
      if (hs[hs.length - 1] < 0) hs.push(12)
      m = m.updateHeight(or, 0, r.chance(0.2), new MeasuredHeights(from, hs, null))
    }
    maps++
    if (!gapAlone(m)) { gapNotAlone++; if (!first) first = {seed, k, kind: "gap not alone", map: String(m)} }
    const qs: [number, number][] = []
    for (let p = 0; p <= doc.length; p++) { qs.push([p, QueryType.ByPos]); qs.push([p, QueryType.ByPosNoHeight]) }
    for (let h = -5; h <= m.height + 5; h += 3) qs.push([h, QueryType.ByHeight])
    for (const [v, t] of qs) {
      queries++
      const res = [QueryType.ByPosNoHeight, QueryType.ByPos].map(sub => {
        branchProto.lineAt = forced(sub)
        try { return JSON.stringify(show(m.lineAt(v, t, or, 0, 0))) } catch (e: any) { return "error " + e.message } finally { branchProto.lineAt = orig }
      })
      if (res[0] != res[1]) { differ++; if (!first) first = {seed, k, kind: "differ", value: v, type: t, map: String(m), res} }
    }
  }
}
console.log(JSON.stringify({seeds: SEEDS, steps, maps, queries, joins, gapNotAlone, differ, first}))
