// extension, S4 survivors (docs/parity/ferrum-view/cards/spec-auditor.md "extension, survivors (the pilot's second
// run)"): the run behind the `golden_note` of T8 mutant 150 (raw/extension-mutants.jsonl, keymap.ts:79, the test
// `browser.linux` forced true). The mutant differs from cm6 only where navigator.platform matches none of /Mac/,
// /Win/, /Linux|X11/ and the page is not iOS (currentPlatform "key"); this probe shows that the runner has no such page.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/extension/probe-mut-platforms.mts
// Prints one JSON line per labelled case: {case, value}.
//   platforms.list: the pages tools/cm6/browser.ts offers (PLATFORMS).
//   platforms.flags: for each, the flags mac, windows, linux, ios that cm6's browser.ts computed in that page (the
//     page's stamp), and whether one of mac, windows, linux holds (keymap.ts:79 then never reaches "key").
//   platforms.other: what the runner answers for a page of another platform ("freebsd").
import {openBrowser, PLATFORMS} from "@harness/browser"

function out(c: string, value: any) { process.stdout.write(JSON.stringify({case: c, value}) + "\n") }

const b = await openBrowser({crate: "ferrum-view", chunk: "extension"})
try {
  out("platforms.list", PLATFORMS)
  const flags: any = {}
  for (const p of PLATFORMS) {
    const f = (await b.stamp(p)).platform
    flags[p] = {mac: f.mac, windows: f.windows, linux: f.linux, ios: f.ios, oneOfThree: f.mac || f.windows || f.linux}
  }
  out("platforms.flags", flags)
  let other: any
  try { await b.stamp("freebsd" as any); other = "opened" } catch (e: any) { other = {error: e.constructor.name, message: e.message} }
  out("platforms.other", other)
} finally { await b.close() }
