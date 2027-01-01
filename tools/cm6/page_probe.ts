// Runs a page probe in the browser runner's page (tools/cm6/browser.ts: headless Chromium, the test font, the
// runner's clock, one page per platform), for an (a) run that must see what cm6 does in a document. A page probe is
// a .ts file that sets `globalThis.__probe` to a function, sync or async, returning a JSON-able value; it imports cm6
// and "@harness/lib" as a probe under tsx does, mounts its views on document.getElementById("editor"), and moves time
// with `globalThis.__ferrumClock.advance(ms)`. Prints what __probe() returns, as JSON.
//   npx tsx --tsconfig .harness/<package>/tsconfig.json tools/cm6/page_probe.ts <probe.ts> [<platform>]
// <platform> is one of PLATFORMS of tools/cm6/browser.ts (linux, the default, mac, windows, android, ios, safari, gecko).
// The crate is read from the probe's path (docs/parity/<crate>/...), else ferrum-view.
import {openBrowser, PLATFORMS} from "@harness/browser"
import {createRequire} from "node:module"
import {readFileSync, mkdirSync} from "node:fs"
import {join, resolve, dirname, relative} from "node:path"
import {fileURLToPath} from "node:url"

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..")
const [arg, platform = "linux"] = process.argv.slice(2)
if (!arg || !(PLATFORMS as readonly string[]).includes(platform)) {
  console.error(`usage: page_probe.ts <probe.ts> [${PLATFORMS.join("|")}]`); process.exit(2)
}
const file = resolve(arg)
const crate = /^docs\/parity\/([^/]+)\//.exec(relative(REPO, file))?.[1] ?? "ferrum-view"
const loader = [...process.execArgv, ...process.argv].map(a => /^(?:file:\/\/)?(\/.*\/tsx)\/dist\//.exec(a)?.[1]).find(Boolean)
const esbuild = process.env.ESBUILD_PATH ? createRequire(import.meta.url)(process.env.ESBUILD_PATH)
  : loader ? createRequire(join(loader, "package.json"))("esbuild") : null
if (!esbuild) throw new Error("page_probe: run under tsx, or set ESBUILD_PATH to an esbuild package")
const tsconfig = process.env.TSX_TSCONFIG_PATH ?? process.argv.find((a, i, all) => all[i - 1] == "--tsconfig") ?? join(REPO, ".harness", "view", "tsconfig.json")
async function main() {
  const work = join(REPO, ".scratch", "browser-runner", `page-probe-${process.pid}`)
  mkdirSync(work, {recursive: true})
  const out = join(work, "probe.js")
  await esbuild.build({entryPoints: [file], bundle: true, format: "iife", platform: "browser", target: "es2022", outfile: out,
    tsconfig: resolve(tsconfig), logLevel: "silent"})
  const b = await openBrowser({crate, chunk: null})
  try {
    const page = await (b as any).page(platform)
    await page.eval(readFileSync(out, "utf8"))
    console.log(await page.eval("Promise.resolve(__probe()).then(v => JSON.stringify(v, null, 1))", true))
  } finally { await b.close() }
}
main().catch(e => { console.error(e); process.exit(1) })
