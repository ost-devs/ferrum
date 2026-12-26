// Node probe of the gutter chunk's S4 survivor run (docs/parity/ferrum-view/cards/spec-auditor.md "gutter,
// survivors"), row 158 of docs/parity/ferrum-view/raw/gutter-mutants.jsonl (gutter.ts:276): RangeSet.spans
// (mirrors/cm6/state/src/rangeset.ts:415-441), which the view's height map build calls over [0, document length]
// (mirrors/cm6/view/src/heightmap.ts:730), returns for `to` below 1e9 and never returns for `to` at or above it: past
// the last range the cursor's `to` is C.Far = 1e9 (rangeset.ts:817-818), `cursor.to > to` (:437) stays false, and the
// loop sets pos to 1e9 and calls next() again (:438-439). Each call runs in a child process stopped after 20 s.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/gutter/probe-mut-far.mts
import {spawnSync} from "node:child_process"
import {fileURLToPath} from "node:url"

const self = fileURLToPath(import.meta.url)
if (process.argv[2] == "child") {
  const {RangeSet} = await import("@codemirror/state")
  const to = Number(process.argv[3])
  let spans = 0
  RangeSet.spans([], 0, to, {span() { spans++ }, point() {}})
  console.log(JSON.stringify({to, returned: true, spans}))
} else {
  const out: any[] = []
  for (const to of [999999999, 1e9, 1e9 + 9999]) {
    const t0 = Date.now()
    const r = spawnSync(process.execPath, [...process.execArgv, self, "child", String(to)], {timeout: 20000, encoding: "utf8"})
    out.push(r.error || r.signal ? {to, returned: false, stoppedAfterMs: Date.now() - t0, signal: r.signal} : JSON.parse(r.stdout.trim()))
  }
  console.log(JSON.stringify(out))
}
