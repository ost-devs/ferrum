// S4 generator of chunk `extension` (ferrum-view): the fixtures the S4 matcher run (docs/parity/ferrum-view/cards/
// spec-auditor.md "extension matcher") wrote to settle entries of docs/parity/ferrum-view/raw/extension-blind.jsonl that
// the fixtures of gen.ts did not cross, and to reach coverage sites of browser.ts under the runner's seven platforms. It
// appends to docs/parity/ferrum-view/fixtures/extension.jsonl after gen.ts's F0175 (fixtureWriter(path, false), ids
// from F0176); oracle/cm6/order.json runs it after gen.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/extension/gen-s4.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added the ops and modes of its
// section "Added by the S4 matcher"), run in the page of tools/cm6/browser.ts, each program in a fresh document and
// realm, under the platform its input names (linux when absent). Case names start with "s4.".
// The state no page gives (no global navigator: every flag false, currentPlatform "key") is in the probe
// docs/parity/ferrum-view/oracle/cm6/extension/probe-s4-noplatform.mts.
//
// Seed: none: every case is fixed (no draw from rng); the cases are the inputs each blind entry names.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a plugin value with no method (s4.pluginNoMethods), extendWithRanges with no diff (s4.extend1e9),
//     a measure request with nothing else queued (s4.measureRestart);
//   single element / many: one plugin and two; one request; one binding per platform field and four platform fields
//     in one keymap (s4.platformKeymap);
//   equal and duplicate elements: one request object queued again from its own write (s4.measureRestart), the same
//     binding name under mac, win and linux (s4.platformKeymap);
//   adjacent, overlapping, nested: an extension pair that reaches past 1e9 and a pair that starts there (merged),
//     a diff range starting at 1e9 after a pair below it (s4.extend1e9);
//   boundaries: positions 1e9 - 1, 1e9, 1e9 + 1 and 2e9 around extendWithRanges' sentinel; the sixth and seventh
//     round of the measure loop (s4.measureRestart);
//   consumer and extreme values: the seven platforms of the runner (s4.browserAllFlags, s4.platformKeymap), Cmd+Shift
//     (w3c-keyname's mac rule) and Ctrl+Alt (AltGr) and Alt (mac) on each;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: astral variants of the plugin's docViewUpdate length and of the
//     1e9 cases on a diff from an astral document; a key name of a letter and a combining mark, of an emoji and a skin
//     tone modifier, a precomposed letter and a Cyrillic letter (s4.clusterKeys, s4.platformKeymap); CRLF, lone CR and
//     U+2028 do not reach these cases as text (key names and sentinel positions);
//   100 times the typical size: positions of 1e9 and 2e9 (s4.extend1e9).
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/extension.jsonl"
const FIRST_ID = 176
const AST = "\u{1F600}"
const PLATFORMS = ["linux", "mac", "windows", "android", "ios", "safari", "gecko"] as const
type Plat = typeof PLATFORMS[number]

const itemOf: Record<string, string> = {}
for (const l of readFileSync("docs/parity/ferrum-view/raw/behaviors.jsonl", "utf8").split("\n")) if (l.trim()) {
  const r = JSON.parse(l); if (r.chunk !== "extension") continue; itemOf[r.id] = r.item_id
}

// --- program builders (as in gen.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const lst = (xs: any[]) => op("list", {of: xs})
const rec = (o: any) => op("record", {of: o})
const label = (text: string) => op("label", {text})
const mark = (text: string, log = "log") => op("array.push", {of: $(log), value: label(text)})
const copy = (log = "log") => op("copy", {of: $(log)})
const newLog = (name = "log") => st(name, lst([]))
const tick = (ms = 100) => op("clock.advance", {ms})
const V = (name = "v") => $(name)
const dispatch = (args: any[], view = "v") => op("view.dispatch", {view: V(view), args})
const cmd = (name: string, log = "log") => op("cmd", {log: $(log), name})
const bind = (fields: any) => op("keymap.binding", fields)
const km = (bs: any[]) => op("keymap.of", {of: lst(bs)})
const sink = (log = "log") => op("ext.exceptionSink", {log: $(log)})
const plugin = (name: string, more: any = {}, log = "log") => op("plugin.define", {log: $(log), name, ...more})
const CRlist = (rs: number[][]) => op("changedRange.list", {of: rs})
const CRf = (of: any) => op("changedRange.fields", {of})
const extend = (diff: any, ranges: number[]) => CRf(op("changedRange.extendWithRanges", {diff, ranges}))
type Press = [string, string, number, string?]  // label, key, keyCode, mods
/** Steps pressing each key (a label in the log before each) and the out entries of their results. */
function presses(view: string, list: Press[]): {steps: any[], out: any} {
  const steps: any[] = [], out: any = {}
  list.forEach((p, i) => {
    steps.push(mark(p[0]))
    steps.push(st("r" + i, op("keymap.run", {view: V(view), key: p[1], keyCode: p[2], ...(p[3] ? {mods: p[3]} : {})})))
    out[p[0]] = $("r" + i)
  })
  return {steps, out}
}

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "extension"})
  const engines: Record<string, any> = {}
  for (const p of PLATFORMS) engines[p] = await b.stamp(p)
  const write = fixtureWriter(FIXTURES, false)
  let n = 0
  const item = (behaviors: string[]) => {
    for (const x of behaviors) if (!itemOf[x]) throw new Error("gen-s4: unknown behavior " + x)
    return itemOf[behaviors[0]]
  }
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}, platform: Plat = "linux") => {
    const input = {steps, out, case: name, ...(platform != "linux" ? {platform} : {}), ...extra, engine: engines[platform]}
    write(item(behaviors), behaviors, input, b.run(input, 20000), `F${String(FIRST_ID + n).padStart(4, "0")}`); n++
  }

  // ===== plugin values without methods (extension.ts:102-121; :245, :259, editorview.ts:413): a value {n} with no
  // update, docViewUpdate or destroy goes through a document change, a redraw, its removal by reconfiguration and
  // view.destroy beside a plugin that has all three; the sink shows no exception
  for (const [variant, text, ins] of [["ascii", "abc", "d"], ["astral", "a" + AST + "c", AST]] as const)
    F(["view.PluginValue.B1", "view.PluginInstance.update.B3", "view.PluginInstance.destroy.B1", "view.PluginValue.docViewUpdate.B1"], "s4.pluginNoMethods",
      [newLog(), st("plain", plugin("plain", {update: "none"})), st("L", plugin("L", {destroy: "log", docViewUpdate: "log"})), st("comp", op("compartment.make")),
       st("v", op("view.create", {doc: text, extensions: [sink(), op("compartment.of", {comp: $("comp"), ext: lst([$("plain"), $("L")])})], parent: true})), tick(),
       mark("--- insert"), dispatch([{changes: {from: text.length, insert: ins}}]), tick(), st("plainValue", op("view.plugin", {view: V(), plugin: $("plain")})),
       mark("--- reconfigure without plain"), dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: $("L")})})]), tick(),
       st("plainAfter", op("view.plugin", {view: V(), plugin: $("plain")})),
       mark("--- a view with plain only, destroyed"), st("w", op("view.create", {doc: text, extensions: [sink(), $("plain")], parent: true})), tick(),
       op("view.destroy", {view: V("w")}), mark("--- destroy v"), op("view.destroy", {view: V()}), st("log2", copy())],
      {log: $("log2"), plainValue: $("plainValue"), plainAfter: $("plainAfter")}, {variant})

  // ===== every member of browser.ts's default export on each page (browser.ts:4-30; coverage sites :12, :21, :23,
  // :27, :29); tabSize (browser.ts:30)
  for (const p of PLATFORMS)
    F(["view.browser.B1", "view.browser.B2", "view.browser.B3", "view.browser.ios.B1"], "s4.browserAllFlags",
      [st("f", op("browser.allFlags"))], {flags: $("f")}, {variant: p}, p)

  // ===== the platform the keymap compiles for, on each page (keymap.ts:79, :205, :92) and the platform rules of the
  // lookups (keymap.ts:219 through w3c-keyname's own mac test, :254-257)
  {
    const bs = [bind({mac: "Cmd-y", run: cmd("y mac")}), bind({win: "Ctrl-y", run: cmd("y win")}), bind({linux: "Ctrl-y", run: cmd("y linux")}),
      bind({key: "Mod-q", run: cmd("Mod-q")}), bind({key: "Ctrl-Alt-a", run: cmd("Ctrl-Alt-a")}), bind({key: "Alt-a", run: cmd("Alt-a")}),
      bind({key: "Meta-b", run: cmd("Meta-b")}), bind({key: "Meta-B", run: cmd("Meta-B")}), bind({key: "Shift-Meta-b", run: cmd("Shift-Meta-b")})]
    const ps: Press[] = [["y meta", "y", 89, "m"], ["y ctrl", "y", 89, "c"], ["q ctrl", "q", 81, "c"], ["q meta", "q", 81, "m"],
      ["cyrillic ef ctrl alt (keyCode 65)", "ф", 65, "ac"], ["cyrillic ef alt (keyCode 65)", "ф", 65, "a"],
      ["b meta shift (key b, keyCode 66)", "b", 66, "ms"], ["B meta shift (key B, keyCode 66)", "B", 66, "ms"]]
    const pr = presses("v", ps)
    for (const p of PLATFORMS)
      F(["view.currentPlatform.B1", "view.KeyBinding.mac.B1", "view.KeyBinding.win.B1", "view.KeyBinding.linux.B1", "view.normalizeKeyName.B4",
         "view.buildKeymap.B3", "view.runHandlers.B1", "view.runHandlers.B7", "view.runHandlers.B9", "view.browser.B1", "view.browser.B2"], "s4.platformKeymap",
        [newLog(), st("v", op("view.create", {doc: "", extensions: [km(bs)]})), ...pr.steps, st("log2", copy())],
        {results: pr.out, log: $("log2")}, {variant: p}, p)
  }

  // ===== key names of several code points (keymap.ts:220): not characters, so Shift is part of the first lookup's
  // name and no key-code lookup follows; against a precomposed letter and an astral character (one code point)
  {
    const bs = [bind({key: "é", run: cmd("e+U+0301")}), bind({key: "Shift-é", run: cmd("Shift-e+U+0301")}),
      bind({key: "Ctrl-é", run: cmd("Ctrl-e+U+0301")}), bind({key: "Ctrl-o", run: cmd("Ctrl-o")}),
      bind({key: "Ctrl-\u{1F44D}\u{1F3FD}", run: cmd("Ctrl-thumbs up+tone")}), bind({key: "Shift-\u{1F44D}\u{1F3FD}", run: cmd("Shift-thumbs up+tone")}),
      bind({key: "Shift-ö", run: cmd("Shift-o-umlaut")})]
    const ps: Press[] = [["e+U+0301", "é", 69], ["e+U+0301 shift", "é", 69, "s"], ["e+U+0301 ctrl", "é", 69, "c"],
      ["o+U+0308 ctrl (keyCode 79)", "ö", 79, "c"], ["o-umlaut precomposed ctrl (keyCode 79)", "ö", 79, "c"],
      ["o+U+0308 shift (keyCode 79)", "ö", 79, "s"], ["o-umlaut precomposed shift (keyCode 79)", "ö", 79, "s"],
      ["thumbs up+tone ctrl", "\u{1F44D}\u{1F3FD}", 0, "c"], ["thumbs up+tone shift", "\u{1F44D}\u{1F3FD}", 0, "s"]]
    const pr = presses("v", ps)
    F(["view.runHandlers.B2", "view.runHandlers.B6", "view.runHandlers.B7", "view.runHandlers.B9", "view.modifiers.B1"], "s4.clusterKeys",
      [newLog(), st("v", op("view.create", {doc: "", extensions: [km(bs)]})), ...pr.steps, st("log2", copy())],
      {results: pr.out, log: $("log2")})
  }

  // ===== extendWithRanges' end-of-list value 1e9 (extension.ts:416-419): a start at or above it ends the walk
  {
    const E = 1e9
    const cases: [string, number[][], number[]][] = [
      ["pair at 1e9, no diff", [], [E, E + 5]],
      ["pair below, then a pair at 1e9", [], [2, 4, E, E + 1]],
      ["pair at 2e9", [], [2 * E, 2 * E + 1]],
      ["pair at 1e9 - 1 reaching past 1e9", [], [E - 1, E + 5]],
      ["pair reaching past 1e9, then a pair starting above it", [], [5, E + 2, E + 1, E + 4]],
      ["diff range at 1e9 after a pair below", [[E, E, E, E + 3]], [2, 4]],
      ["diff range at 1e9 - 1 after a pair below", [[E - 1, E - 1, E - 1, E + 2]], [2, 4]],
      ["diff range at 2e9 alone, one pair", [[2 * E, 2 * E + 2, 2 * E, 2 * E]], [0, 1]],
      ["diff below, pair near 1e9 after a deletion", [[3, 5, 3, 3]], [E - 3, E - 1]],
    ]
    const steps: any[] = [], out: any = {}
    cases.forEach(([l, diff, ranges], i) => { steps.push(st("c" + i, extend(CRlist(diff), ranges))); out[l] = $("c" + i) })
    F(["view.ChangedRange.extendWithRanges.B4", "view.ChangedRange.extendWithRanges.B2"], "s4.extend1e9", steps, out, {variant: "ascii"})
    // the same sentinel against the changed ranges of an update of an astral document (UTF-16 positions)
    const doc = "a" + AST + "b" + AST + "c"
    F(["view.ChangedRange.extendWithRanges.B4", "view.ChangedRange.extendWithRanges.B2"], "s4.extend1e9",
      [st("s0", op("state.create", {doc})), st("t", op("state.update", {of: $("s0"), specs: [{changes: [{from: 1, to: 3, insert: "é"}]}]})),
       st("u", op("viewUpdate.create", {startState: $("s0"), state: op("tr.state", {of: $("t")}), trs: [$("t")]})),
       st("rs", op("update.changedRangeObjects", {of: $("u")})), st("diff", CRf($("rs"))),
       st("below", extend($("rs"), [3, 5])), st("at", extend($("rs"), [3, 5, E, E + 2])), st("reach", extend($("rs"), [3, E + 1, E, E + 4]))],
      {diff: $("diff"), pairsBelow: $("below"), pairAt1e9: $("at"), pairReaching: $("reach")}, {variant: "astral"})
  }

  // ===== the measure loop's restarts (editorview.ts:455-458): a request that queues itself again in its write
  F(["view.EditorView.requestMeasure config MeasureRequest.read.B1", "view.EditorView.requestMeasure config MeasureRequest.write.B1"], "s4.measureRestart",
    [newLog(), op("page.capture", {log: $("log"), what: "console.warn"}), st("v", op("view.create", {doc: "abc", parent: true})), tick(),
     st("loop", op("measure.make", {log: $("log"), name: "loop", read: "log", write: "requeue"})),
     mark("--- requested"), op("view.requestMeasure", {view: V(), request: $("loop")}), tick(),
     mark("--- 200 ms later"), tick(200), mark("--- requestMeasure()"), op("view.requestMeasure", {view: V()}), tick(), mark("--- end"), st("log2", copy())],
    {log: $("log2")})

  await b.close()
  console.log(`extension gen-s4: ${n} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + n - 1).padStart(4, "0")}`)
}

main().catch(e => { console.error(e); process.exit(1) })
