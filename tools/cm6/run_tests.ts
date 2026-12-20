// cm6's own tests of one package, run as cm6's test runner runs them (describe/it, assertions by `ist`), against the
// cm6 its tsconfig maps `@codemirror/<package>` to (tools/oracle_patch.py `improve`: plain, then under a row's patch):
//   npx tsx --tsconfig <dir>/tsconfig.json tools/cm6/run_tests.ts <dir>/cm6/<package>/test
// <dir> is a copy of the harness whose cm6/<package>/test holds the package's test files, so that `ist` resolves from
// <dir>/node_modules. It prints one JSON line per it() call, in file order and then in call order:
//   {file, line, describe, name, result: "pass" | "fail", message?}
// file is the test file's name, line the line of the it() call in it (the `line` of raw/tests.jsonl), message the
// first line of what the test threw, without the location `ist` appends (it names the copy, which differs per run).
// With --list after <dir>, nothing runs: one line per registered case, {file, line, describe, name}, in the same
// order (a test file's loop or helper registers one case per it() call it makes, each with the line of that call:
// tools/spec_check.py joins them with the test rows, M104).
// cm6's state tests are synchronous; a test that returns a promise is awaited. The files test-*.ts run in Node; the
// files webtest-*.ts run after them in the page of tools/cm6/browser.ts (`runWebtests`, its header says the page and
// how a case that returns a promise is awaited on the runner's clock), with the same output.
import {readdirSync} from "node:fs"
import {resolve, join, basename} from "node:path"
import {pathToFileURL} from "node:url"

type Case = {file: string, line: number, describe: string, name: string, fn: () => any}
const cases: Case[] = [], stack: string[] = []
let current = ""

function callLine(): number {
  for (const frame of (new Error().stack ?? "").split("\n"))
    if (frame.includes(current)) { const m = /:(\d+):\d+\)?$/.exec(frame.trim()); if (m) return Number(m[1]) }
  return 0
}
const g = globalThis as any
g.describe = (name: string, fn: () => void) => { stack.push(name); try { fn() } finally { stack.pop() } }
g.it = (name: string, fn: () => any) => { cases.push({file: basename(current), line: callLine(), describe: stack.join(" > "), name, fn}) }

const dir = resolve(process.argv[2]), list = process.argv.includes("--list")
;(async () => {
  const files = readdirSync(dir).filter(f => /\.ts$/.test(f)).sort()
  for (const f of files.filter(f => /^test-/.test(f))) {
    current = join(dir, f)
    await import(pathToFileURL(current).href)
  }
  for (const c of cases) {
    if (list) { process.stdout.write(JSON.stringify({file: c.file, line: c.line, describe: c.describe, name: c.name}) + "\n"); continue }
    let result = "pass", message: string | undefined
    try { await c.fn() } catch (e: any) { result = "fail"; message = String(e?.message ?? e).split("\n")[0].replace(/ at \S+ \(.*\)$/, "").slice(0, 400) }
    process.stdout.write(JSON.stringify({file: c.file, line: c.line, describe: c.describe, name: c.name, result, ...(message ? {message} : {})}) + "\n")
  }
  const web = files.filter(f => /^webtest-/.test(f))
  if (web.length) {
    const {runWebtests} = await import("@harness/browser")
    for (const line of await runWebtests(dir, web, list)) process.stdout.write(line + "\n")
  }
})().catch(e => { console.error(String(e?.stack ?? e)); process.exit(1) })
