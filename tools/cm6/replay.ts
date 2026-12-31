// Replay of recorded fixture inputs (docs/workflow/specification.md §8 item 1), run by tools/spec_check.py:
//   npx tsx --tsconfig .harness/<package>/tsconfig.json tools/cm6/replay.ts <crate> [--ran] <chunk> [<chunk> ...]
// (--ran: only which ops each fixture ran, for tools/spec_facts.py)
//   npx tsx --tsconfig .harness/<package>/tsconfig.json tools/cm6/replay.ts <crate> --sites <chunk> [<chunk> ...]
// (--sites: where each error record of a fixture's output was thrown, for tools/spec_facts.py; a browser chunk only,
// described at `sitesReport`)
//   npx tsx --tsconfig .harness/<package>/tsconfig.json tools/cm6/replay.ts <crate> --trace <chunk> <fixture id>
// (--trace: what every op of one fixture evaluated to on cm6, for finding where a crate's replayer first differs; the
// lines are described at `traceOne`; the chunk `lang` names the cases of tools/cm6/lang-cases.jsonl)
// from the repository root. A chunk that docs/parity/<crate>/oracle/cm6/order.json names under "engines" with
// "browser" runs in the page of tools/cm6/browser.ts instead, with the same report, its fixtures on the runner's
// pages at once (a {"timeout": ms} output is replayed there with that limit). For every fixture of docs/parity/<crate>/fixtures/<chunk>.jsonl it decodes the recorded
// input, wraps it so that every key read by the interpreter or by cm6 is recorded, runs it through the `lang` that
// docs/parity/<crate>/oracle/cm6/<chunk>/interp.ts exports (tools/cm6/program.ts), and compares the encoded output
// with the recorded one. A fixture whose recorded output is {"timeout": ms} runs with that limit, under tsx in a child
// process (`runIsolated`), and must be cut off again. It prints one JSON line per chunk:
//   {chunk, error?}            error: the chunk has no interpreter in the language yet
//   fixtures                   the number replayed
//   differ: [ids]              the replayed output is not the recorded one; each such fixture's recorded and replayed
//                              outputs are appended to .scratch/replay-differ/<crate>-<chunk>.jsonl (M130)
//   unread: {path: fixtures}   input keys nothing read, outside the descriptive keys the interpreter names; array
//                              indexes are written []; unreadFixtures: the fixtures that have one
//   late: {"op path": fixtures}   keys of an op's input first read after that op returned (`tracked` of
//                              tools/cm6/program.ts: an op that hands cm6 data it reads on demand without markRead);
//                              lateFixtures: the fixtures that have one
//   descriptiveText: [ids]     a descriptive key that holds a call as text (a string under expr, call or code; a
//                              string with a parenthesis, a space or = under op, ops or calls)
//   literalOut: [ids]          an `out` template with a leaf that is not {"$": name}: an expected value in the input
//   noCm6Op: [ids]             the run reached no op of kind api or internal: the fixture shows nothing of cm6
//   thrown: {id: site}         the fixtures whose run ends in a throw nothing caught, with where cm6 threw
//                              (`throwSite` of tools/cm6/program.ts: "mirrors/cm6/<package>/src/<file>:<line>", ""
//                              when the stack has no frame in a cm6 package's source). The site is not in the output
//   opsWithoutKinds: [ops]     registered with no kind
//   opsNotInHeader: [ops]      not named in the header of interp.ts (for an op of the language: of program.ts; a
//                              browser op may be named in the header of page.ts instead)
//   evalUse: [files]           eval or Function in a file of the chunk
//   ops: [{op, kinds, fixtures, behaviors}]   per op that ran: what tools/spec_check.py writes to raw/fixture-ops.jsonl
import {readFileSync, readdirSync, existsSync, writeFileSync, appendFileSync, mkdirSync} from "node:fs"
import {resolve, join} from "node:path"
import {pathToFileURL, fileURLToPath} from "node:url"
import {decode, encode, runIsolated, isolatedMain} from "@harness/lib"
import {Language, tracked, unreadPaths} from "@harness/program"

const TEXT_KEYS = ["expr", "call", "code"], OP_KEYS = ["op", "ops", "calls"]
function jsText(key: string, v: any): boolean {
  if (Array.isArray(v)) return v.some(x => jsText(key, x))
  return typeof v == "string" && (TEXT_KEYS.includes(key) || (OP_KEYS.includes(key) && /[(\s=]/.test(v)))
}

function literalLeaf(t: any): boolean {
  if (Array.isArray(t)) return t.some(literalLeaf)
  if (t && typeof t == "object") return Object.keys(t).length == 1 && "$" in t ? false : Object.values(t).some(literalLeaf)
  return true
}

type One = {output: any, unread: string[], late?: string[], ran: string[], numbers?: number[], thrownAt: string | null}
function replayOne(lang: Language, input: any): One {
  const inp = decode(input), t = tracked(inp)
  lang.tracker = t
  let output
  try { output = lang.evaluate(t.view) } finally { lang.tracker = null }
  return {output, unread: unreadPaths(inp, t.read, lang.descriptive), late: t.late(), ran: [...lang.ran], numbers: [...lang.numbers], thrownAt: lang.thrownAt}
}

// REPLAY_ORACLE=<dir>: the interpreters are <dir>/<chunk>/interp.ts, a copy of the crate's oracle/cm6/ that a reference
// patch wrote (tools/oracle_patch.py `patched`, `replay_env`), in place of the committed ones
const interpPath = (crate: string, chunk: string) => process.env.REPLAY_ORACLE ? resolve(process.env.REPLAY_ORACLE, chunk, "interp.ts") : resolve("docs", "parity", crate, "oracle", "cm6", chunk, "interp.ts")
// REPLAY_HARNESS=<dir>: a copy of the harness (tools/oracle_patch.py `patched`), whose cm6 a browser chunk's page
//   bundles in place of .harness/<package>/ (tools/cm6/browser.ts `harness`, `deep`)
// REPLAY_FIXTURES=<dir>: the fixture files of that directory (the fresh cases of tools/oracle_fresh.py), not the crate's
// REPLAY_WRITE=<dir>: also write <dir>/<chunk>.jsonl, every fixture with the output this run gave in place of the
// recorded one (tools/oracle_patch.py `against`: the outputs of cm6 with a row's patch written in)
const fixtures = (crate: string, chunk: string): any[] =>
  readFileSync(process.env.REPLAY_FIXTURES ? resolve(process.env.REPLAY_FIXTURES, chunk + ".jsonl") : resolve("docs", "parity", crate, "fixtures", chunk + ".jsonl"), "utf8").split("\n").filter(l => l.trim()).map(l => JSON.parse(l))

/** The browser runner of a chunk order.json runs in the page, else null. */
async function engineOf(crate: string, chunk: string) {
  const order = JSON.parse(readFileSync(resolve("docs", "parity", crate, "oracle", "cm6", "order.json"), "utf8"))
  if ((order.engines ?? {})[chunk] != "browser") {
    // "fresh_realm": every program in a realm of its own (property 9 of docs/parity/ferrum-view/plan.md "The browser");
    // only the browser runner gives it: under tsx a chunk's programs share the process's modules
    if (order.fresh_realm) throw new Error(`replay: order.json asks a fresh realm per program, and chunk ${chunk} runs under tsx, where programs share one realm`)
    return null
  }
  // REPLAY_HARNESS (tools/oracle_patch.py `replay_env`): the copy whose cm6 a patch changed; unset, the page ran the
  // harness's own cm6 under a patched copy's tsconfig, and a patch changed no browser chunk's output (T8, 2026-12-25)
  const {openBrowser} = await import("@harness/browser")
  const harness = process.env.REPLAY_HARNESS
  // tsx puts its --tsconfig here: another harness's with no REPLAY_HARNESS would replay the crate's own and look clean
  const own = resolve(".harness", order.package, "tsconfig.json"), given = process.env.TSX_TSCONFIG_PATH
  if (!harness && given && resolve(given) != own)
    throw new Error(`replay: chunk ${chunk} runs in the page, whose cm6 is REPLAY_HARNESS's, not the tsconfig's: set REPLAY_HARNESS to the harness of ${given}`)
  return openBrowser({crate, chunk, ...(harness ? {harness, deep: true} : {})})
}

async function chunkReport(crate: string, chunk: string) {
  const file = interpPath(crate, chunk)
  if (!existsSync(file)) return {chunk, error: "no interp.ts"}
  const lang: Language | undefined = (await import(pathToFileURL(file).href)).lang
  if (!(lang instanceof Language)) return {chunk, error: "interp.ts exports no `lang` of tools/cm6/program.ts"}
  const dir = resolve("docs", "parity", crate, "oracle", "cm6", chunk)
  const header = (src: string) => src.slice(0, Math.max(0, src.search(/^import /m)))
  const own = header(readFileSync(file, "utf8")), shared = header(readFileSync(fileURLToPath(import.meta.url).replace(/replay\.ts$/, "program.ts"), "utf8"))
  // the browser ops are documented once, in the header of tools/cm6/page.ts, which registers them on every browser
  // chunk: an op added there is named for every chunk at once (6511c39 added two and left eight chunks failing)
  const pageDoc = header(readFileSync(fileURLToPath(import.meta.url).replace(/replay\.ts$/, "page.ts"), "utf8"))
  const language = new Set(new Language("", []).ops.keys())
  const named = (text: string, op: string) => new RegExp("(^|[^\\w.])" + op.replace(/[.$]/g, "\\$&") + "([^\\w.]|$)", "m").test(text)
  const rep = {chunk, fixtures: 0, differ: [] as string[], unread: {} as Record<string, number>, unreadFixtures: 0,
    late: {} as Record<string, number>, lateFixtures: 0,
    descriptiveText: [] as string[], literalOut: [] as string[], noCm6Op: [] as string[],
    opsWithoutKinds: [...lang.ops].filter(([, d]) => !d.kinds.length).map(([n]) => n),
    opsNotInHeader: [...lang.ops.keys()].filter(n => !(language.has(n) ? named(shared, n) : named(own, n) || named(pageDoc, n))),
    evalUse: readdirSync(dir).filter(f => f.endsWith(".ts") && /\beval\s*\(|\bFunction\s*\(/.test(readFileSync(join(dir, f), "utf8"))),
    thrown: {} as Record<string, string>, ops: [] as any[]}
  const byOp = new Map<string, {fixtures: number, behaviors: Set<string>}>()
  const written: string[] = []
  const page = await engineOf(crate, chunk)
  const limitOf = (fx: any) => fx.output && typeof fx.output == "object" && Object.keys(fx.output).length == 1 && typeof fx.output.timeout == "number" ? fx.output.timeout : null
  const all = fixtures(crate, chunk)
  // in the page every fixture is started at once and the runner's pages take them as they free up; the report reads
  // them in the file's order, as with one page (a {timeout} fixture runs with its limit: property 10)
  const started = page ? all.map(fx => page.replayOne(fx.input, [], limitOf(fx) ?? undefined)) : []
  for (const p of started) p.then(undefined, () => {})  // a failure is thrown where the loop reaches it
  try {
  for (const [i, fx] of all.entries()) {
    rep.fixtures++
    const limit = limitOf(fx)
    let one: One
    if (page) one = await started[i]
    else if (limit == null) one = replayOne(lang, fx.input)
    else {
      const r = runIsolated(fileURLToPath(import.meta.url), JSON.stringify({crate, chunk, id: fx.id}), limit)
      one = "timeout" in r ? {output: r, unread: [], ran: [], thrownAt: null} : r
    }
    if (JSON.stringify(one.output) != JSON.stringify(fx.output)) {
      rep.differ.push(fx.id)
      // M130: a difference seen in one run only can be read after it: the output this run gave, beside the
      // fixture's recorded one, appended to .scratch/replay-differ/<crate>-<chunk>.jsonl
      mkdirSync(resolve(".scratch", "replay-differ"), {recursive: true})
      appendFileSync(resolve(".scratch", "replay-differ", `${crate}-${chunk}.jsonl`),
        JSON.stringify({id: fx.id, at: new Date().toISOString(), recorded: fx.output, replayed: one.output}) + "\n")
    }
    if (process.env.REPLAY_WRITE) written.push(JSON.stringify({...fx, output: one.output}))
    if (one.thrownAt != null) rep.thrown[fx.id] = one.thrownAt
    for (const p of one.unread) rep.unread[p] = (rep.unread[p] ?? 0) + 1
    if (one.unread.length) rep.unreadFixtures++
    for (const p of one.late ?? []) rep.late[p] = (rep.late[p] ?? 0) + 1
    if (one.late?.length) rep.lateFixtures++
    const inp = fx.input && typeof fx.input == "object" ? fx.input : {}
    if (lang.descriptive.some(k => k in inp && jsText(k, inp[k]))) rep.descriptiveText.push(fx.id)
    if (Array.isArray(inp.steps) && literalLeaf(inp.out)) rep.literalOut.push(fx.id)
    if (limit == null && !one.ran.some(n => lang.ops.get(n)!.kinds.some(k => k == "api" || k == "internal"))) rep.noCm6Op.push(fx.id)
    for (const n of one.ran) {
      let e = byOp.get(n); if (!e) byOp.set(n, e = {fixtures: 0, behaviors: new Set()})
      e.fixtures++; for (const b of fx.behaviors) e.behaviors.add(b)
    }
  }
  } finally { await page?.close() }
  if (process.env.REPLAY_WRITE) writeFileSync(resolve(process.env.REPLAY_WRITE, chunk + ".jsonl"), written.map(l => l + "\n").join(""))
  rep.ops = [...byOp].sort(([a], [b]) => a < b ? -1 : 1).map(([op, e]) => ({op, kinds: lang.ops.get(op)!.kinds, fixtures: e.fixtures, behaviors: [...e.behaviors].sort()}))
  return rep
}

/** With --ran: {chunk, kinds: {op: kinds}, ran: {fixture id: [ops]}, thrown: {fixture id: site}}, for tools/spec_facts.py;
 * with REPLAY_WATCH=<op>,<op>,... also numbers: {fixture id: [the numbers those ops returned]}, for tools/chunk_checks.py. */
async function ranReport(crate: string, chunk: string) {
  const file = interpPath(crate, chunk)
  const lang: Language | undefined = existsSync(file) ? (await import(pathToFileURL(file).href)).lang : undefined
  if (!(lang instanceof Language)) return {chunk, error: "no interpreter in the language"}
  const ran: Record<string, string[]> = {}, thrown: Record<string, string> = {}, numbers: Record<string, number[]> = {}
  const watch = (process.env.REPLAY_WATCH ?? "").split(",").filter(Boolean)
  lang.watched = new Set(watch)
  const page = await engineOf(crate, chunk)
  const isTimeout = (fx: any) => fx.output && typeof fx.output == "object" && Object.keys(fx.output).length == 1 && typeof fx.output.timeout == "number"
  const all = fixtures(crate, chunk)
  const started = page ? all.map(fx => isTimeout(fx) ? null : page.replayOne(fx.input, watch)) : []
  for (const p of started) p?.then(undefined, () => {})
  try {
    for (const [i, fx] of all.entries()) {
      const timeout = isTimeout(fx)
      const one = timeout ? null : page ? await started[i] : replayOne(lang, fx.input)
      ran[fx.id] = one ? one.ran : []
      if (watch.length) numbers[fx.id] = one?.numbers ?? []
      if (one && one.thrownAt != null) thrown[fx.id] = one.thrownAt
    }
  } finally { await page?.close() }
  return {chunk, kinds: Object.fromEntries([...lang.ops].map(([n, d]) => [n, d.kinds])), ran, thrown, ...(watch.length ? {numbers} : {})}
}

/** The error records of an output: each object holding a key `error` whose value is a string (the error's name, as
 * some ops record it) or an object with a `name`; with its JSON path, its name and its message, held by the name's object or beside the name ("" when none). */
function errorRecords(v: any, path = "", into: {path: string, name: string, message: string}[] = []) {
  if (Array.isArray(v)) v.forEach((x, i) => errorRecords(x, `${path}/${i}`, into))
  else if (v && typeof v == "object") {
    const e = v.error
    if (typeof e == "string") into.push({path: path + "/error", name: e, message: typeof v.message == "string" ? v.message : ""})
    else if (e && typeof e == "object" && typeof e.name == "string") into.push({path: path + "/error", name: e.name, message: typeof e.message == "string" ? e.message : ""})
    for (const [k, x] of Object.entries(v)) if (k != "error") errorRecords(x, `${path}/${k}`, into)
  }
  return into
}

/** With --sites: for each fixture whose recorded output holds an error record (`errorRecords`), the program is run
 * again in the page with every exception reported (tools/cm6/browser.ts `Page.one`'s `throws`), and each record is
 * matched, in the output's order, to the first exception not yet matched whose class is its name (or DOMException, whose
 * records carry the exception's own name) and whose description ends with its message (by class alone for a record
 * with no message). One JSON line per chunk:
 *   {chunk, records, sites: [{id, path, name, message, site, frames}], unmatched: [{id, path, name, message}],
 *    differ: [ids], retried: {id: runs}}
 * `site` is the exception's first frame as the bundle's source map gives it: a file of the repository (an
 * interpreter, tools/cm6/) or cm6's copy as "mirrors/cm6/<p>/src/<file>:<line>" (the harness copy's line, which
 * tools/spec_facts.py maps to the mirror's); `frames` the first six. A record with no exception left to match is
 * either a further record of an exception already matched (one error a sink and the console both got), which takes that
 * exception's site where every one it could be has the same, or an error the program made with the op `error.make` and
 * no run threw, whose site is "made by error.make"; any other is `unmatched`. Reporting an exception pauses the page,
 * which can move a frame past a read of the program (`view` F0437's `scheduled`), so a run that does not give the
 * recorded output is made again, up to SITE_RUNS times in all (`retried`: the runs of each fixture that needed more
 * than one). `differ`: the fixtures no run of which gave it (their records are not matched). A Node chunk is reported
 * with an error. */
const SITE_RUNS = 20
function madeErrors(v: any, into: Set<string> = new Set()): Set<string> {
  if (Array.isArray(v)) v.forEach(x => madeErrors(x, into))
  else if (v && typeof v == "object") {
    if (v.op == "error.make" && typeof v.message == "string") into.add(v.message)
    for (const x of Object.values(v)) madeErrors(x, into)
  }
  return into
}
async function sitesReport(crate: string, chunk: string) {
  const page = await engineOf(crate, chunk)
  if (!page) return {chunk, error: "--sites runs a browser chunk only"}
  const limitOf = (fx: any) => fx.output && typeof fx.output == "object" && Object.keys(fx.output).length == 1 && typeof fx.output.timeout == "number" ? fx.output.timeout : null
  const all = fixtures(crate, chunk).map(fx => ({fx, recs: limitOf(fx) == null ? errorRecords(fx.output) : []})).filter(x => x.recs.length)
  const started = all.map(({fx}) => page.runWith(fx.input, {throws: true}))
  for (const p of started) p.then(undefined, () => {})
  const rep = {chunk, records: 0, sites: [] as any[], unmatched: [] as any[], differ: [] as string[], retried: {} as Record<string, number>}
  try {
    for (const [i, {fx, recs}] of all.entries()) {
      rep.records += recs.length
      const recorded = JSON.stringify(fx.output)
      let one = await started[i], runs = 1
      while (JSON.stringify(one.output) != recorded && runs < SITE_RUNS) { one = await page.runWith(fx.input, {throws: true}); runs++ }
      if (runs > 1) rep.retried[fx.id] = runs
      if (JSON.stringify(one.output) != recorded) { rep.differ.push(fx.id); continue }
      const made = madeErrors(fx.input)
      const used = new Set<number>(), throws = one.throws ?? []
      for (const r of recs) {
        // a DOMException's class is DOMException and its record's name the exception's name (InvalidCharacterError)
        const fits = (t: any) => (t.name == r.name || t.name == "DOMException") && (r.message == "" ? t.name == r.name : t.description.endsWith(r.message))
        let k = throws.findIndex((t, j) => !used.has(j) && fits(t))
        if (k < 0) {
          const same = throws.filter(fits)
          if (same.length && same.every(t => t.frames.join() == same[0].frames.join())) k = throws.indexOf(same[0])
          else if (!same.length && r.name == "Error" && made.has(r.message)) {
            rep.sites.push({id: fx.id, ...r, site: "made by error.make", frames: []}); continue
          }
        }
        if (k < 0) { rep.unmatched.push({id: fx.id, ...r}); continue }
        used.add(k)
        rep.sites.push({id: fx.id, ...r, site: throws[k].frames.find(f => f != "?") ?? "?", frames: throws[k].frames})
      }
    }
  } finally { await page.close() }
  return rep
}

/** A value as a trace line shows it: a primitive, an array or a plain object as `encode` writes it (members shown
 * the same way); an instance of a class as {"cm6": "<constructor name>"}, since the two sides hold different objects
 * there and only the program-visible values can be compared; below 8 levels, "...". */
function shown(v: any, depth = 0): any {
  if (v === null || typeof v != "object") return encode(v)
  if (depth > 8) return "..."
  if (Array.isArray(v)) return Array.from(v, x => shown(x, depth + 1))
  const proto = Object.getPrototypeOf(v)
  if (proto === Object.prototype || proto === null) return Object.fromEntries(Object.keys(v).map(k => [k, shown(v[k], depth + 1)]))
  return {cm6: v.constructor?.name ?? "object"}
}

/** With --trace: one JSON line per op the fixture's program evaluated on cm6, in the order the evaluations began:
 *   {n, depth, op, kinds, value}   or   {n, depth, op, kinds, threw: {name, message}}
 * n counts evaluations from 0, depth is the nesting of ops, value is the op's result as `shown` writes it. A last line
 * {output, recorded, equal} gives the run's output and the recorded one. A crate's replayer prints the same lines for
 * the same fixture (the crate's plan says how); the first line that differs is where the two runs part. An op of kind
 * `harness` only touches no cm6 value, so a difference that begins at one is the replayer's; one that begins at any
 * other op is in that op's part of the replayer or in the crate's code. */
async function traceOne(crate: string, chunk: string, id: string) {
  // the chunk name `lang` is the language's own cases (tools/cm6/lang-cases.jsonl), which no crate owns
  const own = chunk == "lang"
  const lang: Language = own ? new Language("lang", ["note"]) : (await import(pathToFileURL(interpPath(crate, chunk)).href)).lang
  const all = own ? readFileSync(fileURLToPath(import.meta.url).replace(/replay\.ts$/, "lang-cases.jsonl"), "utf8").split("\n").filter(l => l.trim()).map(l => JSON.parse(l)) : fixtures(crate, chunk)
  const fx = all.find(f => f.id == id)
  if (!fx) throw new Error(`no fixture ${id} in chunk ${chunk}`)
  const lines: any[] = []
  let depth = 0
  for (const [op, def] of lang.ops) {
    const run = def.run
    def.run = (a, p) => {
      const line: any = {n: lines.length, depth, op, kinds: def.kinds}
      lines.push(line); depth++
      try { const v = run(a, p); line.value = shown(v); return v }
      catch (e: any) { line.threw = {name: e?.name ?? "Error", message: String(e?.message ?? e)}; throw e }
      finally { depth-- }
    }
  }
  const output = lang.run(fx.input)
  for (const l of lines) process.stdout.write(JSON.stringify(l) + "\n")
  process.stdout.write(JSON.stringify({output, recorded: fx.output, equal: JSON.stringify(output) == JSON.stringify(fx.output)}) + "\n")
}

const arg = process.argv[2] ?? ""
if (arg.startsWith("{")) {
  // The child of runIsolated: one fixture that may not terminate. The interpreter is loaded before the watchdog runs.
  const {crate, chunk, id} = JSON.parse(arg)
  import(pathToFileURL(interpPath(crate, chunk)).href).then(m =>
    isolatedMain(() => replayOne(m.lang, fixtures(crate, chunk).find(f => f.id == id).input)))
} else if (process.argv[3] == "--trace") {
  traceOne(arg, process.argv[4], process.argv[5]).catch(e => { console.error(String(e?.stack ?? e)); process.exit(1) })
} else {
  (async () => {
    const perFixture = process.argv[3] == "--ran", sites = process.argv[3] == "--sites"
    for (const chunk of process.argv.slice(perFixture || sites ? 4 : 3)) {
      let rep: any
      try { rep = sites ? await sitesReport(arg, chunk) : perFixture ? await ranReport(arg, chunk) : await chunkReport(arg, chunk) } catch (e: any) { rep = {chunk, error: String(e?.stack ?? e).slice(0, 600)} }
      process.stdout.write(JSON.stringify(rep) + "\n")
    }
  })()
}
