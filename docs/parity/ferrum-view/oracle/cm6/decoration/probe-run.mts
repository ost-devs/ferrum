// Runs a page probe of the decoration chunk's (a) run in the browser runner's page (tools/cm6/browser.ts: headless
// Chromium, the test font, the runner's clock, linux): bundles the probe (a file that sets globalThis.__probe to an
// async function returning a JSON-able value) with the view harness and prints what __probe() returns.
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/decoration/probe-run.mts <probe-page-*.ts>
import {openBrowser} from "@harness/browser"
import {createRequire} from "node:module"
import {readFileSync, mkdirSync} from "node:fs"
import {join, resolve, dirname} from "node:path"
import {fileURLToPath} from "node:url"

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..", "..", "..")
const file = resolve(process.argv[2])
const loader = [...process.execArgv, ...process.argv].map(a => /^(?:file:\/\/)?(\/.*\/tsx)\/dist\//.exec(a)?.[1]).find(Boolean)
if (!loader) throw new Error("run under tsx")
const esbuild = createRequire(join(loader, "package.json"))("esbuild")
const work = join(REPO, ".scratch", "browser-runner", `decoration-probe-${process.pid}`)
mkdirSync(work, {recursive: true})
const out = join(work, "probe.js")
await esbuild.build({entryPoints: [file], bundle: true, format: "iife", platform: "browser", target: "es2022", outfile: out,
  tsconfig: join(REPO, ".harness", "view", "tsconfig.json"), logLevel: "silent"})
const b = await openBrowser({crate: "ferrum-view", chunk: null})
try {
  const page = await (b as any).page("linux")
  await page.eval(readFileSync(out, "utf8"))
  console.log(await page.eval("__probe().then(v => JSON.stringify(v, null, 1))", true))
} finally { await b.close() }
