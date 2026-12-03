// Conformance step 5 (d) W2e: the reference of state.cm6.188.d3 (Q163), cm6 6.7.6 patched so that an ended span
// cursor's position compares greater than every bound, as the row decides
// (docs/parity/ferrum-state/oracle/patches/state.cm6.188.d3.patch). Positions are written exactly (BigInt): every one
// here is a double that is the exact integer (2^62 + 4096 is a multiple of 1024).
// Run: python3 tools/oracle_patch.py ferrum-state run state.cm6.188.d3 docs/parity/ferrum-state/written/compare.ts \
//   > docs/parity/ferrum-state/written/compare.out
import {ChangeSet, RangeSet, RangeValue} from "@codemirror/state"

const out = (name: string, v: any) => console.log(name, "=>", JSON.stringify(v))
const exact = (v: number) => BigInt(v).toString()
class M extends RangeValue { constructor(readonly name: string) { super() } eq(o: M) { return this.name == o.name } }
const a = new M("a"), b = new M("b")
const names = (vs: readonly M[] | null) => vs ? vs.map(v => v.name) : null

// old set [1, 2], [10, 20], new set [1, 2], [10, 30], over a change description whose document is 1e9 long or longer
// (unpatched cm6 does not return for the last three)
const oldSet = RangeSet.of([a.range(1, 2), b.range(10, 20)]), newSet = RangeSet.of([a.range(1, 2), b.range(10, 30)])
const cases: [string, ChangeSet][] = [
  ["empty 999999000", ChangeSet.empty(999999000)],
  ["empty 2000000000", ChangeSet.empty(2e9)],
  ["empty 2^62+4096", ChangeSet.empty(2 ** 62 + 4096)],
  ["delete 0 to 1500000000 of 1500000010", ChangeSet.of([{from: 0, to: 1.5e9}], 1.5e9 + 10)],
]
for (const [label, changes] of cases) {
  const calls: any[] = []
  RangeSet.compare([oldSet], [newSet], changes, {
    compareRange: (from: number, to: number, x: M[], y: M[]) => calls.push(["range", exact(from), exact(to), names(x), names(y)]),
    comparePoint: (from: number, to: number, x: M | null, y: M | null) =>
      calls.push(["point", exact(from), exact(to), x && x.name, y && y.name]),
  })
  out(`compare [1,2] [10,20] to [1,2] [10,30] over ${label}`, calls)
}
