// Whether the patches a harness loads are in effect in the browser runner's page (docs/parity/ferrum-view/plan.md,
// step T2): for each row its harness.json lists under "patches", the inputs of ferrum-state's committed fixtures that
// the row's reference names (fixtures/improved/<row>.jsonl; for a row with none, the fixtures of its behaviors in
// raw/behaviors.jsonl) run through their chunk's interpreter under tsx and in the page, both on this harness:
//   npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/patch_probe.ts [.harness/view]
// It prints one line per row: the inputs run, how many give the same output in both engines, and, for the improved
// fixtures, how many give the improved output (the patch in effect). Exit status 1 when an output differs.
import {readFileSync, existsSync} from "node:fs"
import {resolve, join} from "node:path"
import {pathToFileURL} from "node:url"
import {openBrowser} from "@harness/browser"

const REPO = resolve(import.meta.dirname, "..", "..")
const harness = resolve(process.argv[2] ?? join(REPO, ".harness", "view"))
const state = join(REPO, "docs", "parity", "ferrum-state")
const jl = (p: string) => readFileSync(p, "utf8").split("\n").filter(l => l.trim()).map(l => JSON.parse(l))
const rows: string[] = JSON.parse(readFileSync(join(harness, "harness.json"), "utf8")).patches ?? []
const behaviors = new Map(jl(join(state, "raw", "behaviors.jsonl")).map((b: any) => [b.id, b]))
const register = new Map(jl(join(state, "raw", "improvements.jsonl")).map((r: any) => [r.id, r]))
const fixtures = new Map<string, Map<string, any>>()
const fixture = (chunk: string, id: string) => {
  if (!fixtures.has(chunk)) fixtures.set(chunk, new Map(jl(join(state, "fixtures", chunk + ".jsonl")).map((f: any) => [f.id, f])))
  return fixtures.get(chunk)!.get(id)
}
const chunkOf = new Map<string, string>()  // fixture id -> chunk, for the fixtures of a behavior
for (const c of Object.keys(JSON.parse(readFileSync(join(state, "oracle", "cm6", "order.json"), "utf8")).chunks))
  for (const f of jl(join(state, "fixtures", c + ".jsonl"))) chunkOf.set(`${c}:${f.id}`, c)

;(async () => {
  let failed = false
  const pages = new Map<string, any>(), langs = new Map<string, any>()
  try {
    for (const row of rows) {
      const improved = join(state, "fixtures", "improved", row + ".jsonl")
      let cases: {chunk: string, id: string, want?: any}[] = existsSync(improved) ? jl(improved).map((r: any) => ({chunk: r.chunk, id: r.id, want: r.output})) : []
      const by = cases.length ? "improved" : "behaviors"
      if (!cases.length) for (const b of register.get(row)?.behaviors ?? []) for (const id of behaviors.get(b)?.fixtures ?? [])
        for (const [k, c] of chunkOf) if (k.endsWith(":" + id) && fixture(c, id)?.behaviors?.includes(b)) cases.push({chunk: c, id})
      let same = 0, asImproved = 0
      const differ: string[] = []
      for (const {chunk, id, want} of cases) {
        if (!langs.has(chunk)) langs.set(chunk, (await import(pathToFileURL(join(state, "oracle", "cm6", chunk, "interp.ts")).href)).lang)
        if (!pages.has(chunk)) pages.set(chunk, await openBrowser({crate: "ferrum-state", chunk, harness}))
        const input = fixture(chunk, id).input
        const node = JSON.stringify(langs.get(chunk).run(input)), page = JSON.stringify(await pages.get(chunk).run(input))
        if (node == page) same++; else differ.push(`${chunk}:${id}`)
        if (want !== undefined && page == JSON.stringify(want)) asImproved++
      }
      if (differ.length || (by == "improved" && asImproved < cases.length)) failed = true
      console.log(`${row}: ${cases.length} inputs (${by}); page = tsx ${same}` + (by == "improved" ? `; improved output ${asImproved}` : "") +
        (differ.length ? `; differ: ${differ.slice(0, 8).join(", ")}` : ""))
    }
  } finally { for (const p of pages.values()) await p.close() }
  if (failed) process.exitCode = 1
})().catch(e => { console.error(e); process.exit(1) })
