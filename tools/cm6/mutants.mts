// The run of a chunk's mutants for tools/spec_mutants.py (docs/parity/ferrum-view/plan.md, step T8):
//   npx tsx --tsconfig .harness/<package>/tsconfig.json tools/cm6/mutants.mts <crate> <chunk> --copy <dir>
//       --mutants <mutants.json> --out <rows.jsonl> [--pairs <pairs.json>] [--ids <id>,...] [--fixtures <file>] [--every] [--cut <f>] [--min-ms <ms>]
// <dir> is a copy of the harness whose cm6 source tools/cm6/mutate.cjs rewrote into one schema of every mutant of the
// chunk; <mutants.json> its output. The page runs the copy's bundle (tools/cm6/browser.ts, `harness`, with `deep`: an
// interpreter's relative imports of the harness's cm6 modules resolve in the copy too).
// 1. The plain run: every fixture of the chunk (--fixtures: that file instead of docs/parity/<crate>/fixtures/
//    <chunk>.jsonl) once, no mutant on, each program in its own document: its output must be the recorded one (a copy
//    that changes an output is no schema of cm6, and the tool stops), and it gives the branch entries the program
//    reached (`__fh`) and its time on its page (not the wait for a free page: the plain run queues every fixture at
//    once, and a time taken around the call gave the file's last fixtures limits of minutes). A fixture whose
//    recorded output is {"timeout": ms} is left out of every mutant's run.
// 2. Each mutant (or those of --ids): the fixtures that reached its entry, in the file's order, run in batches of the
//    runner's pages with the mutant on (`__fm`), each with a limit of ten times its plain time (at least 1000 ms; --cut
//    and --min-ms change both, plan.md T8b): the
//    first fixture whose output is not the recorded one kills it (`killed`, with that fixture), one cut off by its limit
//    ends it as `timeout` (with that fixture), and a mutant that every fixture survives is `survived`; a mutant whose
//    entry no fixture reached is `survived` with no fixture (`reached: 0`). Later batches are not run once it is
//    killed. A program that throws in the page is a different output like any other. --every: every fixture of the
//    chunk runs for each mutant, whether it reached the entry or not (the trial of the selection, M105).
// --pairs (tools/spec_mutants.py --confirm): <pairs.json> is [{id, fixture, cut, min_ms}], and each mutant runs on that fixture
//    alone, the plain run being of those fixtures only; <out> gets {id, fixture, differs, timeout} per pair.
// Rows written to <out>, one per mutant: {id, file, line, kind, symbol, entry, op, outcome, fixture, reached, ms}
// (`reached`: the fixtures that reached the entry; `ms`: the mutant's wall time). Printed: the plain run's time, then
// one line per 50 mutants.
import {readFileSync, writeFileSync, appendFileSync} from "node:fs"
import {resolve} from "node:path"
import {openBrowser} from "@harness/browser"

const argv = process.argv.slice(2)
const [crate, chunk] = argv
const opt = (k: string) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined }
const copy = resolve(opt("--copy")!), out = resolve(opt("--out")!)
const mutants: any[] = JSON.parse(readFileSync(resolve(opt("--mutants")!), "utf8"))
const every = argv.includes("--every")
const cut = Number(opt("--cut") ?? 10), minMs = Number(opt("--min-ms") ?? 1000)
if (!(cut > 0) || !(minMs > 0)) { console.error("--cut and --min-ms take a positive number"); process.exit(2) }
const only = opt("--ids") ? new Set(opt("--ids")!.split(",").map(Number)) : null
const fxFile = opt("--fixtures") ?? resolve("docs", "parity", crate, "fixtures", chunk + ".jsonl")
const pairs: any[] | null = opt("--pairs") ? JSON.parse(readFileSync(resolve(opt("--pairs")!), "utf8")) : null
const paired = pairs && new Set(pairs.map(p => p.fixture))
const all: any[] = readFileSync(fxFile, "utf8").split("\n").filter(l => l.trim()).map(l => JSON.parse(l)).filter(fx => !paired || paired.has(fx.id))
const isTimeout = (o: any) => o && typeof o == "object" && Object.keys(o).length == 1 && typeof o.timeout == "number"
const same = (a: any, b: any) => JSON.stringify(a) == JSON.stringify(b)

const b = await openBrowser({crate, chunk, harness: copy, deep: true})
try {
  // 1. the plain run
  const t0 = Date.now()
  const plain = await Promise.all(all.map(async fx => {
    if (isTimeout(fx.output)) return null
    const one = await b.runWith(fx.input, {pre: "", hits: true})
    return {ms: one.ms!, hits: new Set(one.hits ?? []), output: one.output}
  }))
  const changed = all.filter((fx, i) => plain[i] && !same(plain[i]!.output, fx.output)).map(fx => fx.id)
  if (changed.length) {
    const i = all.findIndex(fx => fx.id == changed[0])
    console.error(`the copy changes the output of ${changed.length} fixtures: ${changed.slice(0, 20).join(", ")}\n${changed[0]} recorded ${JSON.stringify(all[i].output).slice(0, 600)}\n${changed[0]} got      ${JSON.stringify(plain[i]!.output).slice(0, 600)}`)
    process.exit(1)
  }
  console.log(`plain run: ${all.length} fixtures in ${Date.now() - t0} ms (${all.filter(f => isTimeout(f.output)).length} timeout fixtures left out)`)
  writeFileSync(out, "")
  if (pairs) {
    const at = new Map(all.map((fx, i) => [fx.id, i]))
    let n = 0
    await Promise.all(pairs.map(async q => {
      const i = at.get(q.fixture)
      if (i == null || !plain[i]) return appendFileSync(out, JSON.stringify({id: q.id, fixture: q.fixture, differs: null}) + "\n")
      const got = await b.runWith(all[i].input, {pre: `globalThis.__fm = ${q.id}`, limit: Math.max(q.min_ms, q.cut * plain[i]!.ms)})
        .then(one => one.output, (e: any) => ({error: String(e?.message ?? e)}))
      appendFileSync(out, JSON.stringify({id: q.id, fixture: q.fixture, differs: !same(got, all[i].output), timeout: isTimeout(got)}) + "\n")
      if (++n % 200 == 0) console.log(`${n} pairs, ${Date.now() - t0} ms`)
    }))
    console.log(`${pairs.length} pairs in ${Date.now() - t0} ms`)
  }
  const size = Math.max(1, Number(process.env.FERRUM_PAGES) || 4)
  let n = 0
  for (const m of pairs ? [] : mutants) {
    if (only && !only.has(m.id)) continue
    const s = Date.now()
    const reach = all.map((fx, i) => [fx, plain[i]] as const).filter(([, p]) => p && (every || p.hits.has(m.entry)))
    let outcome = "survived", fixture: string | null = null
    for (let i = 0; i < reach.length && outcome == "survived"; i += size) {
      const batch = reach.slice(i, i + size)
      const got = await Promise.all(batch.map(([fx, p]) => b.runWith(fx.input, {pre: `globalThis.__fm = ${m.id}`, limit: Math.max(minMs, cut * p!.ms)})
        .then(one => one.output, (e: any) => ({error: String(e?.message ?? e)}))))
      for (const [j, [fx]] of batch.entries()) {
        if (isTimeout(got[j]) && !isTimeout(fx.output)) { outcome = "timeout"; fixture = fx.id; break }
        if (!same(got[j], fx.output)) { outcome = "killed"; fixture = fx.id; break }
      }
    }
    appendFileSync(out, JSON.stringify({id: m.id, file: m.file, line: m.line, kind: m.kind, symbol: m.symbol, entry: m.entry, op: m.op,
      outcome, fixture, reached: reach.length, ms: Date.now() - s}) + "\n")
    if (++n % 50 == 0) console.log(`${n} mutants, ${Date.now() - t0} ms`)
  }
  if (!pairs) console.log(`${n} mutants in ${Date.now() - t0} ms`)
} finally { await b.close() }
