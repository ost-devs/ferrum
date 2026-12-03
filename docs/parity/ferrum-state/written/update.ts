// Conformance step 5 (d) W2e: the reference of state.cm6.183.d2 (Q163), cm6 6.7.6 patched so that an ended cursor's
// position compares greater than every range added by `RangeSet.update`, as the row decides
// (docs/parity/ferrum-state/oracle/patches/state.cm6.183.d2.patch). Positions are written exactly (BigInt): every one
// here is a double that is the exact integer (2^62 and its neighbours are multiples of 1024).
// Run: python3 tools/oracle_patch.py ferrum-state run state.cm6.183.d2 docs/parity/ferrum-state/written/update.ts \
//   > docs/parity/ferrum-state/written/update.out
import {RangeSet, RangeValue} from "@codemirror/state"

const out = (name: string, v: any) => console.log(name, "=>", JSON.stringify(v))
const exact = (v: number) => BigInt(v).toString()
class M extends RangeValue { constructor(readonly name: string) { super() } eq(o: M) { return this.name == o.name } }
const a = new M("a"), b = new M("b"), c = new M("c"), d = new M("d")
const xs = (set: RangeSet<M>) => {
  const r: any[] = []
  for (const it = set.iter(); it.value; it.next()) r.push([exact(it.from), exact(it.to), (it.value as M).name])
  return {ranges: r, size: set.size}
}
const P = 2 ** 62

// a range [from, from + 1024] added after a set [1, 2], [10, 20]: below 1e9, at 1e9 and above it (unpatched cm6
// throws a TypeError at 2e9 and 2^62)
const base = RangeSet.of([a.range(1, 2), b.range(10, 20)])
for (const from of [999999000, 1e9, 2e9, P]) out(`update [1,2] [10,20] add ${exact(from)}`, xs(base.update({add: [d.range(from, from + 1024)]})))
// a range added above a range at 2^62 (unpatched cm6 does not return)
const high = RangeSet.of([a.range(1, 2), b.range(10, 20), c.range(P, P + 1024)])
out("update [1,2] [10,20] [2^62,2^62+1024] add 2^62+2048", xs(high.update({add: [d.range(P + 2048, P + 3072)]})))
