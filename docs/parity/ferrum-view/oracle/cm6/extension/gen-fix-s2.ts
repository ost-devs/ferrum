// Second sample fix generator of chunk `extension` (ferrum-view): the fixtures the fix run "view and extension, second
// sample" (docs/parity/ferrum-view/cards/spec-auditor.md) wrote for the mismatches the second sample's verifiers
// recorded on extension's rows (docs/parity/ferrum-view/raw/verify-drawn-4.jsonl line 89, verify-drawn-5.jsonl lines
// 57 and 67):
//   K.* a binding's `win` field given as the empty string on Windows (mirrors/cm6/view/src/keymap.ts:205): `key` is
//       used; beside it a binding whose `win` replaces its `key`; on the windows and linux pages;
//   O.* the order of an update's calls (mirrors/cm6/view/src/editorview.ts:325-341): a plugin's update, its
//       docViewUpdate, then the update listener, for a dispatch that changes the document;
//   M.* getCoveredMargins's conversion of a scrollMargins result (mirrors/cm6/view/src/extension.ts:365-375) when the
//       scroll parent extends above and left of the window: the window's sides bound the box.
// It appends to docs/parity/ferrum-view/fixtures/extension.jsonl after gen-mut.ts's last fixture (fixtureWriter(path,
// false), ids from the one after the file's last, F0247 in this run); oracle/cm6/order.json runs it after gen-mut.ts.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/extension/gen-fix-s2.ts
// (with DRY=1 it prints the outputs and writes nothing; with OUT=<file> it writes a fresh file there instead, the
// same ids; ONLY=<prefix> keeps the cases whose name starts with it, for DRY runs only). Each fixture is a program of
// interp.ts (its header documents every op; this run added none), run in the page of tools/cm6/browser.ts, each
// program in a fresh document and realm, on the page of the input's `platform` (linux when absent).
//
// Seed: none: every case is fixed (no draw from rng).
// Count: the cases below times their variants (the run prints the count).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a `win` field that is the empty string (K.*); a scrollMargins result with two sides only (M.*);
//   single element, many: two bindings (K.*), one plugin and one listener (O.*), one margin function (M.*);
//   equal and duplicate elements: none: no case holds two equal bindings, plugins or margins;
//   adjacent, overlapping, nested: none beyond the editor in <div id="editor">;
//   boundaries: a scroll parent whose rectangle starts 20 px left of and 50 px above the window (M.*), so that each
//     side of the box comes from the window and not the parent on those two sides;
//   consumer and extreme values: keymaps as language packages give them, with a key and a platform field (K.*);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: O.* on ascii and astral (U+1F600 before the insert) documents,
//     since docViewUpdate logs the document's length; the K.* and M.* cases read no position (keys, pixels);
//   100 times the typical size: a 200-line document under the 200 px editor of M.*.
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/extension.jsonl"
const DRY = !!process.env.DRY
const OUT = process.env.OUT
const ONLY = process.env.ONLY
let lastId = 0
for (const l of readFileSync(FIXTURES, "utf8").split("\n")) if (l.trim()) lastId = Math.max(lastId, +JSON.parse(l).id.slice(1))
const FIRST_ID = lastId + 1
const AST = "\u{1F600}"

// --- program builders (as in gen-mut.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const lst = (xs: any[]) => op("list", {of: xs})
const label = (text: string) => op("label", {text})
const mark = (text: string, log = "log") => op("array.push", {of: $(log), value: label(text)})
const copy = (log = "log") => op("copy", {of: $(log)})
const newLog = (name = "log") => st(name, lst([]))
const tick = (ms = 100) => op("clock.advance", {ms})
const mount = (doc: any, exts: any[], as = "v") => [st(as, op("view.create", {doc, extensions: exts, parent: true})), tick(100)]
const cmd = (name: string, more: any = {}, log = "log") => op("cmd", {log: $(log), name, ...more})
const bind = (fields: any) => op("keymap.binding", fields)
const km = (bs: any[]) => op("keymap.of", {of: lst(bs)})
type Press = [string, string, number, string?]  // label, key, keyCode, mods
const pressOp = (p: Press, view = "v") => op("keymap.run", {view: $(view), key: p[1], keyCode: p[2], ...(p[3] ? {mods: p[3]} : {})})
const presses = (list: Press[]) => {
  const steps: any[] = [], out: any = {}
  list.forEach((p, i) => { steps.push(mark(p[0])); steps.push(st("r" + i, pressOp(p))); out[p[0]] = $("r" + i) })
  return {steps, out}
}

type Case = {item: string, behaviors: string[], name: string, steps: any[], out: any, extra?: any}
const cases: Case[] = []
const C = (item: string, behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) =>
  cases.push({item, behaviors, name, steps, out, extra})

// ===== K: `win: ""` on Windows (keymap.ts:205: `platform == "win" && b.win` is false for the empty string)
for (const platform of ["windows", "linux"]) {
  const pr = presses([["k ctrl", "k", 75, "c"], ["j ctrl", "j", 74, "c"], ["m ctrl", "m", 77, "c"]])
  C("view.cm6.174", ["view.KeyBinding.win.B1"], "K.winEmpty",
    [newLog(), ...mount("", [km([bind({key: "Ctrl-k", win: "", run: cmd("k key, win empty")}),
                                 bind({key: "Ctrl-j", win: "Ctrl-m", run: cmd("j key, win Ctrl-m")})])]),
     ...pr.steps, st("log2", copy())],
    {results: pr.out, log: $("log2")}, {platform, variant: platform})
}

// ===== O: a plugin's update and docViewUpdate come before the update listener (editorview.ts:325, :337, :338-341)
for (const [variant, doc] of [["ascii", "abc"], ["astral", `a${AST}c`]] as const)
  C("view.cm6.062", ["view.updateListener.extension.B1"], "O.updateOrder",
    [newLog(), ...mount(doc, [op("plugin.define", {log: $("log"), name: "P", docViewUpdate: "log"}), op("ext.updateListener", {log: $("log"), name: "L"})]),
     mark("insert"), op("view.dispatch", {view: $("v"), args: [{changes: {from: 0, insert: "x"}}]}), st("log2", copy())],
    {log: $("log2")}, {variant})

// ===== M: a scrollMargins result bounded by the window where the scroll parent extends past it (extension.ts:366-369)
C("view.cm6.073", ["view.getCoveredMargins.extension.B2"], "M.windowClamp",
  [...mount(op("repeat", {text: "line\n", count: 200}), [op("ext.theme", {spec: {"&": {height: "200px", width: "300px"}, ".cm-scroller": {overflow: "auto"}}}),
     op("ext.scrollMargins", {margins: {top: 10, left: 3}}), op("ext.scrollMargins", {margins: {top: 10, left: 3, bottom: 7, right: 2}})]),
   op("page.editorPos", {top: -50, left: -20}), op("view.requestMeasure", {view: $("v")}), tick(100),
   st("rect", op("view.scrollerRect", {view: $("v")})), st("m", op("coveredMargins.get", {view: $("v")})), st("win", op("page.window"))],
  {scrollerRect: $("rect"), margins: $("m"), window: $("win")})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "extension"})
  const engines: Record<string, any> = {}
  const engine = async (platform: string) => engines[platform] ??= await b.stamp(platform as any)
  const sel = cases.filter(c => !ONLY || c.name.startsWith(ONLY))
  if (ONLY && !DRY) throw new Error("ONLY is for DRY runs")
  if (DRY) {
    for (const c of sel) {
      const input = {steps: c.steps, out: c.out, case: c.name, ...c.extra, engine: await engine(c.extra?.platform ?? "linux")}
      console.log(c.name, c.extra?.variant ?? "", JSON.stringify(await b.run(input, 20000)))
    }
  } else {
    const write = fixtureWriter(OUT ?? FIXTURES, !!OUT)
    let n = 0
    for (const c of sel) {
      const input = {steps: c.steps, out: c.out, case: c.name, ...c.extra, engine: await engine(c.extra?.platform ?? "linux")}
      write(c.item, c.behaviors, input, b.run(input, 20000), `F${String(FIRST_ID + n).padStart(4, "0")}`); n++
    }
    console.log(`extension gen-fix-s2: ${n} fixtures from F${String(FIRST_ID).padStart(4, "0")}`)
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
