// Search probe of the S4 matcher run, heights part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "heights matcher,
// part 1"): finds an input on which HeightMap.of splits a branch without a line break on its heavy right side
// (mirrors/cm6/view/src/heightmap.ts:231-234, coverage sites :233 and :234), for the case s4.of.rebalanceNoBreak of
// docs/parity/ferrum-view/oracle/cm6/heights/gen-s4.ts, which holds the found input as data (seed 27). It wraps
// HeightMap.of with a read-only copy of its balancing loop that only notes whether :234 would run, then calls cm6's.
// Run from the repository root (Node, no DOM):
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/probe-s4-of-search.ts
// Prints the first hit: {seed, lines, ds: [[position, side]], change: ChangeSet JSON}, then "hit 234".
import {Decoration, WidgetType, __test} from "@codemirror/view"
import {Text, ChangeSet} from "@codemirror/state"
import {rng} from "@harness/lib"
const {HeightMap, HeightOracle, MeasuredHeights, ChangedRange} = __test as any
let hit: string | null = null
const orig = HeightMap.of
HeightMap.of = function (nodes: any[]) {
  // read-only copy of the balancing loop of heightmap.ts:222-247, to see whether 234 runs
  const ns = nodes.slice()
  if (ns.length > 1) {
    let i = 0, j = ns.length, before = 0, after = 0
    for (let guard = 0; guard < 100000; guard++) {
      if (i == j) {
        if (before > after * 2) { const s = ns[i - 1]; if (s.break) ns.splice(--i, 1, s.left, null, s.right); else ns.splice(--i, 1, s.left, s.right); j += 1 + s.break; before -= s.size }
        else if (after > before * 2) { const s = ns[j]; if (!s.break) hit = hit || "234"; if (s.break) ns.splice(j, 1, s.left, null, s.right); else ns.splice(j, 1, s.left, s.right); j += 2 + s.break; after -= s.size }
        else break
      } else if (before < after) { const n = ns[i++]; if (n) before += n.size }
      else { const n = ns[--j]; if (n) after += n.size }
    }
  }
  return orig.call(this, nodes)
}
class W extends WidgetType { constructor(readonly h: number) { super() } eq(o: W) { return o.h == this.h } toDOM(): HTMLElement { throw 0 } get estimatedHeight() { return this.h } }
for (let seed = 1; seed < 100000 && !hit; seed++) {
  const r = rng(seed)
  const n = 3 + r.int(14)
  const lines = Array.from({length: n}, () => "x".repeat(r.int(6)))
  const doc = Text.of(lines)
  const ds: any[] = []
  let pos = 0
  for (let i = 0; i < n; i++) {
    if (r.chance(0.7)) ds.push(Decoration.widget({widget: new W(10), block: true, side: -1}).range(pos))
    if (r.chance(0.7)) ds.push(Decoration.widget({widget: new W(10), block: true, side: 1}).range(pos + lines[i].length))
    pos += lines[i].length + 1
  }
  const set = Decoration.set(ds, true)
  const or = new HeightOracle(false).setDoc(doc)
  let m = HeightMap.empty().applyChanges([set], Text.empty, or, [new ChangedRange(0, 0, 0, doc.length)])
  for (let k = 0; k < 1 && !hit; k++) {
    const len = or.doc.length
    const a = r.int(len + 1), b = Math.min(len, a + r.int(4))
    const cs = ChangeSet.of([{from: a, to: b, insert: r.pick(["", "q", "\n", "a\nb"])}], len)
    const d1 = cs.apply(or.doc)
    const s1 = set.map(cs)
    const rs: any[] = []
    cs.iterChangedRanges((fa: number, ta: number, fb: number, tb: number) => rs.push(new ChangedRange(fa, ta, fb, tb)))
    const old = or.doc
    m = m.applyChanges([s1], old, or.setDoc(d1), rs)
    if (hit) console.log(JSON.stringify({seed, lines, ds: ds.map((d: any) => [d.from, d.value.startSide > 0 ? 1 : -1]), change: cs.toJSON()}))
  }
}
console.log("hit", hit)
