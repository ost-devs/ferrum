// Generator of chunk `extension` (ferrum-view): every fixture of docs/parity/ferrum-view/fixtures/extension.jsonl.
// Run from the repository root (oracle/cm6/order.json names it; tools/spec_check.py runs it in a scratch copy):
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/extension/gen.ts
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts,
// each program in a fresh document and realm; the output is what the page gives for that input. The keymap's cases
// whose result turns on the platform (Mod, the platform names, the key-code lookups with Alt or Ctrl+Alt, keyName's
// Shift+Cmd rule on mac, the consumer keymaps, the editor's own keydown handler, the platform flags) run on the linux,
// mac and windows pages; the other cases on linux.
//
// Seed: 20261221 (rng of @harness/lib). Cases: the fixed cases below, which give as programs the inputs the (a) run's
// probes reached (probe-page-keymap.ts, probe-page-plugin.ts, probe-page-extra.ts, probe-extension-node.ts), each
// with an astral variant where a position passes; plus SEEDED seeded cases: random keymaps (3 to 7 bindings drawn
// from key names, modifier spellings, scopes, flags and `any`) pressed with random events on each platform, random
// ChangedRange sets merged with addToSet and extendWithRanges, and random isolate sets over mixed-direction lines.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a keymap with no binding, a binding without key, the empty key name, a scope with no binding, a
//     facet with no input (perLineTextDirection, bidiIsolatedRanges, the viewPlugin facet), an empty ChangeSet
//     (ScrollTarget.map, the effect's map), extendWithRanges with no range and with no change, addToSet on an empty
//     set, a ViewUpdate with no transaction, an empty measure queue in the frame after the requests ran, an empty
//     line for the isolates;
//   single element: one binding, one plugin, one sink, one listener, one request; many: 22 bindings in one keymap,
//     ten keymaps by precedence, three transactions composed, 14 requests, two sinks, the random cases;
//   equal and duplicate elements, the same object reused: one command bound to two keys, the same request twice, the
//     same key ("k", 0, null, one object and another), one plugin given twice, p.of(1) and p.of(2), the same of()
//     value reconfigured, an equal of() value, a binding array mutated after compiling, a prefix pressed twice;
//   adjacent, overlapping, nested: adjacent isolates of one and of two sets, nested isolates, isolates around a
//     replaced range, touching and overlapping ChangedRanges, multi-stroke chords sharing a prefix, a plugin read by
//     another in create and update; unsorted input: unsorted extendWithRanges pairs, precedence reordering keymaps,
//     sinks and facet inputs;
//   boundaries: positions 0 and the document's end, a scroll target past the end (clipped, and mapped: the throw of
//     change.ts:140), the prefix timeout at 3999 and 4000 ms, a modifier key during a pending prefix, a trailing
//     "-" and a trailing space in a key name, the first and last line of a document for the isolates;
//   consumer and extreme values: the key names of commands, history, search ("editor search-panel"), autocomplete,
//     lint, lsp-client and fold, Prec.highest (autocomplete), scroll options {y: "center"} and {y: "start",
//     yMargin: 2.5}, onerror returning 0, logException with a string and a number;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: Cyrillic, accented and astral key names, astral documents for
//     every position case, CRLF, lone CR and U+2028 documents for the isolates and the ViewUpdate changes, Hebrew,
//     Arabic and Adlam text for the auto direction;
//   100 times the typical size: a 2001-line document in a scrolling editor (the flags of the measure loop), a keymap of
//     100 bindings.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/extension.jsonl"
const SEED = 20261221
const SEEDED = 24
const RNG = rng(SEED)
const R = RNG.next
const PLATFORMS = ["linux", "mac", "windows"] as const
type Plat = typeof PLATFORMS[number]

const itemOf: Record<string, string> = {}
for (const l of readFileSync("docs/parity/ferrum-view/raw/behaviors.jsonl", "utf8").split("\n")) if (l.trim()) {
  const r = JSON.parse(l); if (r.chunk !== "extension") continue; itemOf[r.id] = r.item_id
}

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const lst = (xs: any[]) => op("list", {of: xs})
const rec = (o: any) => op("record", {of: o})
const cap = (e: any) => op("capture", {do: e})
const label = (text: string) => op("label", {text})
const mark = (text: string, log = "log") => op("array.push", {of: $(log), value: label(text)})
const copy = (log = "log") => op("copy", {of: $(log)})
const newLog = (name = "log") => st(name, lst([]))
const tick = (ms = 100) => op("clock.advance", {ms})
const mount = (doc: any, exts: any[], as = "v", ms: number | null = 100) =>
  [st(as, op("view.create", {doc, extensions: exts, parent: true})), ...(ms == null ? [] : [tick(ms)])]
const cmd = (name: string, more: any = {}, log = "log") => op("cmd", {log: $(log), name, ...more})
const anyFn = (name: string, more: any = {}, log = "log") => op("anyFn", {log: $(log), name, ...more})
const bind = (fields: any) => op("keymap.binding", fields)
const km = (bs: any[]) => op("keymap.of", {of: lst(bs)})
const prec = (level: string, ext: any) => op("ext.prec", {level, ext})
const sink = (log = "log", name?: string) => op("ext.exceptionSink", name ? {log: $(log), name} : {log: $(log)})
const V = (name = "v") => $(name)
const dispatch = (args: any[], view = "v") => op("view.dispatch", {view: V(view), args})
const plugin = (name: string, more: any = {}, log = "log") => op("plugin.define", {log: $(log), name, ...more})
const viewPlugin = (pl: string, view = "v") => op("view.plugin", {view: V(view), plugin: $(pl)})
const stateCreate = (doc?: any, extensions?: any[]) => op("state.create", {...(doc !== undefined ? {doc} : {}), ...(extensions ? {extensions} : {})})
const stUpd = (of: any, specs: any[]) => op("state.update", {of, specs})
const vstate = (view = "v") => op("view.state", {view: V(view)})
type Press = [string, string, number, string?, string?]  // label, key, keyCode, mods, scope
const pressOp = (view: string, p: Press) => op("keymap.run", {view: V(view), key: p[1], keyCode: p[2], ...(p[3] ? {mods: p[3]} : {}), ...(p[4] ? {scope: p[4]} : {})})
/** Steps pressing each key (a label in the log before each) and the out entries of their results. */
function presses(view: string, list: Press[], prefix = "r", capture = false): {steps: any[], out: any} {
  const steps: any[] = [], out: any = {}
  list.forEach((p, i) => {
    steps.push(mark(p[0]))
    steps.push(st(prefix + i, capture ? cap(pressOp(view, p)) : pressOp(view, p)))
    out[p[0]] = $(prefix + i)
  })
  return {steps, out}
}

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "extension"})
  const engines: Record<string, any> = {}
  for (const p of PLATFORMS) engines[p] = await b.stamp(p)
  const write = fixtureWriter(FIXTURES)
  let n = 0
  const item = (behaviors: string[]) => {
    const it = itemOf[behaviors[0]]
    if (!it) throw new Error("gen: unknown behavior " + behaviors[0])
    for (const x of behaviors) if (!itemOf[x]) throw new Error("gen: unknown behavior " + x)
    return it
  }
  /** One fixture: a program of `steps` and the `out` template, on a platform. */
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}, platform: Plat = "linux") => {
    const input = {steps, out, case: name, ...(platform != "linux" ? {platform} : {}), ...extra, engine: engines[platform]}
    write(item(behaviors), behaviors, input, b.run(input)); n++
  }
  const FP = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const p of PLATFORMS) F(behaviors, name, steps, out, {variant: p, ...extra}, p)
  }

  // ===== K. keymaps (keymap.ts, w3c-keyname)
  // K1. normalizeKeyName: which event reaches each binding (platform: Mod)
  {
    const names = ["Mod-a", "cmd-b", "m-c", "META-d", "a-e", "alt-f", "ALT-g", "c-h", "Control-i", "ctrl-j", "s-Enter", "SHIFT-Tab",
      "Space", "Ctrl-Space", "Ctrl--", "-", "Alt-Shift-Ctrl-Meta-k", "Ctrl-Ctrl-l", "Shift-a", "A", "F5", "mod-q"]
    const ps: Press[] = [["a ctrl", "a", 65, "c"], ["a meta", "a", 65, "m"], ["b meta", "b", 66, "m"], ["c meta", "c", 67, "m"],
      ["d meta", "d", 68, "m"], ["e alt", "e", 69, "a"], ["f alt", "f", 70, "a"], ["g alt", "g", 71, "a"], ["h ctrl", "h", 72, "c"],
      ["i ctrl", "i", 73, "c"], ["j ctrl", "j", 74, "c"], ["Enter shift", "Enter", 13, "s"], ["Tab shift", "Tab", 9, "s"],
      ["space", " ", 32], ["space ctrl", " ", 32, "c"], ["minus ctrl", "-", 189, "c"], ["minus", "-", 189],
      ["k all four", "k", 75, "acms"], ["l ctrl", "l", 76, "c"], ["A shift", "A", 65, "s"], ["F5", "F5", 116],
      ["q ctrl", "q", 81, "c"], ["q meta", "q", 81, "m"]]
    const pr = presses("v", ps)
    FP(["view.normalizeKeyName.B1", "view.normalizeKeyName.B2", "view.normalizeKeyName.B3", "view.normalizeKeyName.B4",
      "view.normalizeKeyName.B6", "view.modifiers.B1", "view.currentPlatform.B1", "view.browser.B1", "view.browser.B2",
      "view.runHandlers.B6", "view.runScopeHandlers.B1", "view.KeyBinding.B1", "view.keymap.B1"], "normalize",
      [newLog(), ...mount("", [km(names.map(k => bind({key: k, run: cmd(k)})))]), ...pr.steps, st("log2", copy())],
      {results: pr.out, log: $("log2")})
  }
  // K2. unknown modifier names throw when the keymap is built, at every key (keymap.ts:93)
  for (const key of ["Hyper-x", "Space-x", "Cmd-Ctrl-", "-x", "x-"]) {
    const pr = presses("v", [["x ctrl", "x", 88, "c"], ["x ctrl again", "x", 88, "c"]], "r", true)
    F(["view.normalizeKeyName.B5", "view.normalizeKeyName.B1", "view.normalizeKeyName.B2", "view.getKeymap.B1", "view.runScopeHandlers.B1"],
      "unknownModifier", [newLog(), ...mount("", [km([bind({key, run: cmd(key)})])]), ...pr.steps, st("log2", copy())],
      {results: pr.out, log: $("log2")}, {variant: key})
  }
  F(["view.normalizeKeyName.B5", "view.runScopeHandlers.B1"], "unknownModifierUncaught",
    [newLog(), ...mount("", [km([bind({key: "Hyper-x", run: cmd("Hyper-x")})])]), st("r", pressOp("v", ["", "x", 88, "c"]))],
    {r: $("r")})
  // K3. empty and absent names, trailing space, the platform names (platform)
  {
    const pr = presses("v", [["z", "z", 90], ["z-space", "z ", 0], ["p ctrl", "p", 80, "c"], ["p meta", "p", 80, "m"],
      ["y ctrl", "y", 89, "c"], ["y meta", "y", 89, "m"], ["u ctrl", "u", 85, "c"], ["u alt", "u", 85, "a"]])
    FP(["view.buildKeymap.B3", "view.buildKeymap.B5", "view.currentPlatform.B1", "view.KeyBinding.mac.B1", "view.KeyBinding.win.B1",
      "view.KeyBinding.linux.B1", "view.KeyBinding.B1", "view.browser.B1", "view.browser.B2"], "names",
      [newLog(), ...mount("", [km([bind({key: "", run: cmd("empty")}), bind({run: cmd("no key")}), bind({key: "z ", run: cmd("z-space")}),
        bind({key: "Ctrl-p", mac: "Cmd-p", run: cmd("p generic or mac")}), bind({mac: "Cmd-y", run: cmd("y mac only")}),
        bind({win: "Ctrl-y", run: cmd("y win only")}), bind({linux: "Ctrl-y", run: cmd("y linux only")}),
        bind({key: "Ctrl-u", win: "Alt-u", linux: "", run: cmd("u key, win Alt, linux empty")})])]), ...pr.steps, st("log2", copy())],
      {results: pr.out, log: $("log2")})
  }
  // K4. runHandlers' lookups: Shift for characters, the base and shift key-code tables, keyName's legacy names (platform)
  {
    const names: [string, any?][] = [["Shift-A"], ["Shift-Enter"], ["Enter"], ["Mod-Shift-a"], ["Ctrl-A", false], ["Ctrl-a"], ["Alt-a"],
      ["Ctrl-Alt-a"], ["Meta-Alt-a"], ["Shift-Ctrl-1"], ["Ctrl-@"], ["Shift-Space"], ["Ctrl-\u{1F600}"], ["Shift-\u{1F600}"], ["Escape"],
      ["ArrowLeft"], ["Delete"], ["Shift-b"]]
    const pr = presses("v", [["A shift (Shift-A)", "A", 65, "s"], ["Enter shift", "Enter", 13, "s"], ["Enter", "Enter", 13],
      ["A ctrl shift", "A", 65, "cs"], ["cyrillic ef ctrl (keyCode 65)", "ф", 65, "c"], ["cyrillic ef alt", "ф", 65, "a"],
      ["cyrillic ef ctrl alt", "ф", 65, "ac"], ["cyrillic ef meta alt", "ф", 65, "am"], ["a ctrl alt", "a", 65, "ac"],
      ["a alt", "a", 65, "a"], ["! ctrl shift (keyCode 49)", "!", 49, "cs"], ["e-acute ctrl shift (keyCode 50)", "é", 50, "cs"],
      ["space shift", " ", 32, "s"], ["astral ctrl", "\u{1F600}", 0, "c"], ["astral shift", "\u{1F600}", 0, "s"],
      ["Unidentified keyCode 27", "Unidentified", 27], ["Esc", "Esc", 27], ["Left", "Left", 37], ["Del", "Del", 46],
      ["empty key keyCode 37", "", 37], ["B shift (no Shift-B)", "B", 66, "s"], ["b meta shift", "b", 66, "ms"],
      ["two-char key Ctrl", "ab", 65, "c"]])
    FP(["view.runHandlers.B1", "view.runHandlers.B2", "view.runHandlers.B6", "view.runHandlers.B7", "view.runHandlers.B8",
      "view.runHandlers.B9", "view.modifiers.B1", "view.browser.B1", "view.browser.B2", "view.normalizeKeyName.B4"], "lookups",
      [newLog(), ...mount("", [km(names.map(([k, r]) => bind({key: k, run: cmd(k, r === undefined ? {} : {returns: r})})))]), ...pr.steps,
       st("log2", copy())],
      {results: pr.out, log: $("log2")})
  }
  // K5. keyName's Shift+Cmd rule on mac (w3c-keyname index.js:101-118) (platform)
  {
    const pr = presses("v", [["a meta shift", "a", 65, "ms"], ["2 meta shift", "2", 50, "ms"], ["a meta shift alt", "a", 65, "msa"]])
    FP(["view.runHandlers.B1", "view.modifiers.B1"], "macShiftCmd",
      [newLog(), ...mount("", [km(["Meta-a", "Meta-A", "Shift-Meta-a", "Shift-Meta-A", "Shift-Meta-2", "Meta-@"].map(k => bind({key: k, run: cmd(k, {returns: false})})))]),
       ...pr.steps, st("log2", copy())],
      {results: pr.out, log: $("log2")})
  }
  // K6. order, return values, preventDefault, stopPropagation, the ran set
  {
    const pr = presses("v", [["x", "x", 88], ["y", "y", 89], ["w", "w", 87], ["v", "v", 86], ["u", "u", 85], ["t", "t", 84],
      ["A ctrl shift (shared once)", "A", 65, "cs"], ["s", "s", 83], ["r (no binding)", "r", 82], ["h", "h", 72]])
    F(["view.keymap.B1", "view.runHandlers.B4", "view.runHandlers.B5", "view.runHandlers.B10", "view.runHandlers.B11", "view.buildKeymap.B8",
      "view.buildKeymap.B2", "view.Command.B1", "view.KeyBinding.run.B1", "view.KeyBinding.preventDefault.B1", "view.KeyBinding.stopPropagation.B1",
      "view.handleKeyEvents.B1"], "order",
      [newLog(), st("shared", cmd("shared", {returns: false})),
       ...mount("", [km([bind({key: "x", run: cmd("x-high-false", {returns: false})})]),
         km([bind({key: "x", run: cmd("x-low-true")}), bind({key: "x", run: cmd("x-lowest")})]),
         prec("high", km([bind({key: "y", run: cmd("y-prec-high", {returns: 0})})])), km([bind({key: "y", run: cmd("y-default", {returns: "str"})})]),
         km([bind({key: "w", run: cmd("w-false", {returns: false})}), bind({key: "w", preventDefault: true})]),
         km([bind({key: "v", run: cmd("v-false", {returns: false}), stopPropagation: true})]),
         km([bind({key: "u", run: cmd("u-true"), stopPropagation: true})]),
         km([bind({key: "t", run: cmd("t-false", {returns: false}), preventDefault: true, stopPropagation: true})]),
         km([bind({key: "Ctrl-A", run: $("shared")}), bind({key: "Shift-Ctrl-a", run: $("shared")}), bind({key: "Shift-Ctrl-a", run: cmd("after-shared")})]),
         km([bind({key: "s", run: cmd("s-pd-false", {returns: false}), preventDefault: true}), bind({any: anyFn("any")})]),
         km([bind({key: "h", run: cmd("h-default")})]), prec("highest", km([bind({key: "h", run: cmd("h-highest", {returns: false})})]))]),
       ...pr.steps, st("log2", copy())],
      {results: pr.out, log: $("log2")})
  }
  // K7. scopes
  {
    const pr = presses("v", [["a editor", "a", 65], ["a panel", "a", 65, "", "panel"], ["b editor", "b", 66], ["b panel", "b", 66, "", "panel"],
      ["c editor", "c", 67], ["a other", "a", 65, "", "other"], ["b search-panel", "b", 66, "", "search-panel"]])
    F(["view.buildKeymap.B1", "view.KeyBinding.scope.B1", "view.runScopeHandlers.B1", "view.runHandlers.B11"], "scopes",
      [newLog(), ...mount("", [km([bind({key: "a", run: cmd("a-editor")}), bind({key: "a", scope: "panel", run: cmd("a-panel")}),
        bind({key: "b", scope: "editor panel", run: cmd("b-both")}), bind({key: "c", scope: "panel", run: cmd("c-panel")}),
        bind({key: "b", scope: "editor search-panel", run: cmd("b-search", {returns: false})})])]), ...pr.steps, st("log2", copy())],
      {results: pr.out, log: $("log2")})
  }
  // K8. any
  {
    const pr1 = presses("v1", [["any after x: x", "x", 88], ["any after x: q", "q", 81]], "a")
    const pr2 = presses("v2", [["any before x: x", "x", 88], ["any before x: q", "q", 81]], "b")
    const pr3 = presses("v3", [["anyTrue before x: x", "x", 88]], "c")
    const pr4 = presses("v4", [["prefix before any: Ctrl-k", "k", 75, "c"], ["then u ctrl", "u", 85, "c"],
      ["prefix after any: Ctrl-j", "j", 74, "c"], ["then u ctrl (2)", "u", 85, "c"]], "d")
    const pr5 = presses("v5", [["any panel scope, editor x", "x", 88], ["any panel scope, panel x", "x", 88, "", "panel"]], "e")
    F(["view.buildKeymap.B2", "view.currentKeyEvent.B1", "view.runHandlers.B10", "view.buildKeymap.B7", "view.buildKeymap.B8"], "any",
      [newLog(),
       ...mount("", [km([bind({key: "x", run: cmd("x-false", {returns: false})}), bind({any: anyFn("any")})])], "v1"),
       ...mount("", [km([bind({any: anyFn("any")}), bind({key: "x", run: cmd("x-false", {returns: false})})])], "v2"),
       ...mount("", [km([bind({any: anyFn("anyTrue", {returns: true})}), bind({key: "x", run: cmd("x")})])], "v3"),
       ...mount("", [km([bind({key: "Ctrl-k Ctrl-u", run: cmd("chord")}), bind({any: anyFn("any")}), bind({key: "Ctrl-j Ctrl-u", run: cmd("chord2")})])], "v4"),
       ...mount("", [km([bind({any: anyFn("anyPanel"), scope: "panel"}), bind({key: "x", run: cmd("x-false", {returns: false})})])], "v5"),
       ...pr1.steps, ...pr2.steps, ...pr3.steps, ...pr4.steps, ...pr5.steps, st("log2", copy())],
      {results: {...pr1.out, ...pr2.out, ...pr3.out, ...pr4.out, ...pr5.out}, log: $("log2")})
  }
  // K9. multi-stroke bindings: the conflict (keymap.ts:165) and the stored prefix
  const chords = (withPanel: boolean) => [bind({key: "Ctrl-x Ctrl-s", run: cmd("save")}), bind({key: "Ctrl-x a", run: cmd("x-a", {returns: false})}),
    bind({key: "a b c", run: cmd("abc")}), ...(withPanel ? [bind({key: "Ctrl-x", scope: "panel", run: cmd("panel-ctrl-x")})] : [])]
  {
    const pr = presses("v", [["x ctrl", "x", 88, "c"], ["x ctrl again", "x", 88, "c"], ["a in scope panel", "a", 65, "", "panel"]], "r", true)
    F(["view.buildKeymap.B6", "view.getKeymap.B1"], "prefixConflict", [newLog(), ...mount("", [km(chords(true))]), ...pr.steps, st("log2", copy())],
      {results: pr.out, log: $("log2")})
    F(["view.buildKeymap.B6"], "prefixConflictUncaught", [newLog(), ...mount("", [km(chords(true))]), st("r", pressOp("v", ["", "x", 88, "c"]))], {r: $("r")})
    F(["view.buildKeymap.B6"], "prefixConflictNormalized",
      [newLog(), ...mount("", [km([bind({key: "ctrl-x ctrl-s", run: cmd("save")}), bind({key: "Shift-x", run: cmd("sx")}),
        bind({key: "x a", run: cmd("xa"), shift: cmd("Xa")})])]), st("r", cap(pressOp("v", ["", "x", 88, "c"]))),
       st("r2", cap(pressOp("v", ["", "a", 65])))],
      {r: $("r"), r2: $("r2")})
    F(["view.buildKeymap.B6"], "prefixConflictShifted",
      [newLog(), ...mount("", [km([bind({key: "Ctrl-k a", run: cmd("k-a"), shift: cmd("K-a")}), bind({key: "Shift-Ctrl-k", run: cmd("sck")})])]),
       st("r", cap(pressOp("v", ["", "k", 75, "c"])))],
      {r: $("r")})
    F(["view.buildKeymap.B6"], "prefixSameTwice",
      [newLog(), ...mount("", [km([bind({key: "Ctrl-x Ctrl-s", run: cmd("save")}), bind({key: "Ctrl-x Ctrl-s", run: cmd("save2")}),
        bind({key: "Ctrl-x Ctrl-f", run: cmd("find")})])]),
       ...presses("v", [["Ctrl-x", "x", 88, "c"], ["Ctrl-s", "s", 83, "c"], ["Ctrl-x again", "x", 88, "c"], ["Ctrl-f", "f", 70, "c"]]).steps,
       st("log2", copy())],
      {log: $("log2"), r0: $("r0"), r1: $("r1"), r2: $("r2"), r3: $("r3")})
  }
  {
    const steps: any[] = [newLog(), st("comp", op("compartment.make")),
      ...mount("", [op("compartment.of", {comp: $("comp"), ext: km(chords(false))})], "v"), ...mount("", [km(chords(false))], "w")]
    const out: any = {}
    let i = 0
    const step = (text: string, view: string, key: string, keyCode: number, mods = "", scope?: string) => {
      steps.push(mark(text)); steps.push(st("s" + i, pressOp(view, [text, key, keyCode, mods, scope]))); out["s" + i] = $("s" + i); i++
    }
    step("Ctrl-x", "v", "x", 88, "c"); step("Ctrl-s", "v", "s", 83, "c")
    step("Ctrl-x", "v", "x", 88, "c"); step("Control (modifier, keyCode 17)", "v", "Control", 17, "c"); step("Shift (keyCode 16)", "v", "Shift", 16, "s")
    step("Alt (keyCode 18)", "v", "Alt", 18, "a"); step("Meta (keyCode 91)", "v", "Meta", 91, "m"); step("CapsLock (keyCode 20)", "v", "CapsLock", 20)
    step("s ctrl after modifiers", "v", "s", 83, "c")
    step("Ctrl-x", "v", "x", 88, "c"); step("q (unbound second stroke)", "v", "q", 81); step("Ctrl-s after swallow", "v", "s", 83, "c")
    step("Ctrl-x", "v", "x", 88, "c"); step("a (x-a returns false)", "v", "a", 65)
    step("Ctrl-x", "v", "x", 88, "c"); step("Ctrl-x pressed twice", "v", "x", 88, "c"); step("Ctrl-s after the double prefix", "v", "s", 83, "c")
    step("a", "v", "a", 65); step("b", "v", "b", 66); step("c", "v", "c", 67)
    step("a", "v", "a", 65); step("b", "v", "b", 66); step("d", "v", "d", 68)
    step("Ctrl-x in v", "v", "x", 88, "c"); step("Ctrl-s in w", "w", "s", 83, "c"); step("Ctrl-s in v (prefix kept)", "v", "s", 83, "c")
    step("Ctrl-x in v", "v", "x", 88, "c"); step("Ctrl-s in v, scope panel", "v", "s", 83, "c", "panel"); step("Ctrl-s in v", "v", "s", 83, "c")
    step("Ctrl-x in v", "v", "x", 88, "c"); step("Ctrl-x in w", "w", "x", 88, "c"); step("Ctrl-s in v", "v", "s", 83, "c"); step("Ctrl-s in w", "w", "s", 83, "c")
    step("Ctrl-x", "v", "x", 88, "c"); steps.push(tick(3999)); step("Ctrl-s after 3999 ms", "v", "s", 83, "c")
    step("Ctrl-x", "v", "x", 88, "c"); steps.push(tick(4000)); step("Ctrl-s after 4000 ms", "v", "s", 83, "c")
    step("Ctrl-x", "v", "x", 88, "c"); steps.push(tick(3000)); step("Ctrl-x again", "v", "x", 88, "c"); steps.push(tick(1500))
    step("Ctrl-s 4500 ms after the first, 1500 after the second", "v", "s", 83, "c")
    step("Ctrl-x", "v", "x", 88, "c"); steps.push(dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: lst([])})})]))
    step("q with no keymap", "v", "q", 81)
    steps.push(st("log2", copy()))
    F(["view.buildKeymap.B7", "view.runHandlers.B3", "view.runHandlers.B11", "view.buildKeymap.B5"], "prefixSequence", steps, {results: out, log: $("log2")})
  }
  // K10. shift: and the Shift- variant of a multi-stroke key (platform: Mod)
  {
    const pr = presses("v", [["z ctrl", "z", 90, "c"], ["Z ctrl shift", "Z", 90, "cs"], ["z meta", "z", 90, "m"], ["Z meta shift", "Z", 90, "ms"],
      ["K ctrl shift", "K", 75, "cs"], ["a after it", "a", 65], ["Y ctrl shift", "Y", 89, "cs"], ["Y meta shift", "Y", 89, "ms"],
      ["n", "n", 78], ["N shift", "N", 78, "s"]])
    FP(["view.buildKeymap.B4", "view.runHandlers.B7", "view.runHandlers.B9", "view.normalizeKeyName.B6"], "shift",
      [newLog(), ...mount("", [km([bind({key: "Mod-z", run: cmd("undo"), shift: cmd("redo")}), bind({key: "Ctrl-k a", run: cmd("k-a"), shift: cmd("shift-k-a")}),
        bind({key: "Shift-Mod-y", shift: cmd("shift-shift-y")}), bind({key: "n", run: cmd("n", {returns: false}), shift: cmd("N"), preventDefault: true})])]),
       ...pr.steps, st("log2", copy())],
      {results: pr.out, log: $("log2")})
  }
  // K11. consumer keymaps (commands, history, search, autocomplete, lint, lsp-client, fold) (platform)
  {
    const consumer: any[] = [
      {key: "Mod-z", preventDefault: true, n: "undo"}, {key: "Mod-y", mac: "Mod-Shift-z", preventDefault: true, n: "redo"},
      {linux: "Ctrl-Shift-z", preventDefault: true, n: "redo (linux)"}, {key: "Alt-u", mac: "Mod-Shift-u", preventDefault: true, n: "redoSelection"},
      {key: "Mod-/", n: "toggleComment"}, {key: "Mod-[", n: "indentLess"}, {key: "Shift-Mod-\\", n: "cursorMatchingBracket"},
      {key: "Alt-A", mac: "Ctrl-A", n: "toggleBlockComment"}, {key: "Shift-Mod-k", n: "deleteLine"}, {key: "Ctrl-Alt-h", n: "deleteGroupBackward"},
      {key: "Ctrl-Shift-[", mac: "Cmd-Alt-[", n: "foldCode"}, {key: "Ctrl-Space", n: "startCompletion"}, {mac: "Alt-`", n: "startCompletion (mac)"},
      {key: "Mod-Shift-Space", n: "showSignatureHelp"}, {key: "Shift-Alt-f", preventDefault: true, n: "formatDocument"},
      {key: "Mod-Alt-g", n: "gotoLine"}, {key: "F3", scope: "editor search-panel", preventDefault: true, n: "findNext", shift: "findPrevious"},
      {key: "Mod-g", scope: "editor search-panel", preventDefault: true, n: "findNext g", shift: "findPrevious g"},
      {key: "Mod-Shift-m", n: "openLintPanel"}, {key: "F8", n: "nextDiagnostic"}, {key: "Escape", scope: "editor search-panel", n: "closeSearchPanel"},
    ]
    const bs = consumer.map(c => {
      const f: any = {run: cmd(c.n, {returns: false})}
      for (const k of ["key", "mac", "linux", "scope", "preventDefault"]) if (k in c) f[k] = c[k]
      if (c.shift) f.shift = cmd(c.shift, {returns: false})
      return bind(f)
    })
    const pr = presses("v", [["z ctrl", "z", 90, "c"], ["z meta", "z", 90, "m"], ["y ctrl", "y", 89, "c"], ["Z ctrl shift", "Z", 90, "cs"],
      ["Z meta shift", "Z", 90, "ms"], ["u alt", "u", 85, "a"], ["U meta shift", "U", 85, "ms"], ["/ ctrl", "/", 191, "c"], ["/ meta", "/", 191, "m"],
      ["[ ctrl", "[", 219, "c"], ["| ctrl shift (keyCode 220)", "|", 220, "cs"], ["A alt shift", "A", 65, "as"], ["A ctrl shift", "A", 65, "cs"],
      ["K ctrl shift", "K", 75, "cs"], ["h ctrl alt", "h", 72, "ac"], ["{ ctrl shift (keyCode 219)", "{", 219, "cs"], ["[ meta alt", "[", 219, "am"],
      ["space ctrl", " ", 32, "c"], ["` alt", "`", 192, "a"], ["space ctrl shift", " ", 32, "cs"], ["F alt shift", "F", 70, "as"],
      ["g ctrl alt", "g", 71, "ac"], ["F3", "F3", 114], ["F3 shift", "F3", 114, "s"], ["g ctrl", "g", 71, "c"], ["G ctrl shift", "G", 71, "cs"],
      ["F3 in search-panel", "F3", 114, "", "search-panel"], ["Escape in search-panel", "Escape", 27, "", "search-panel"],
      ["M ctrl shift", "M", 77, "cs"], ["F8", "F8", 119]])
    FP(["view.KeyBinding.B1", "view.currentPlatform.B1", "view.normalizeKeyName.B1", "view.normalizeKeyName.B2", "view.normalizeKeyName.B4",
      "view.runHandlers.B7", "view.buildKeymap.B3", "view.buildKeymap.B4", "view.KeyBinding.mac.B1", "view.KeyBinding.linux.B1",
      "view.KeyBinding.scope.B1", "view.runScopeHandlers.B1"], "consumerKeymaps",
      [newLog(), ...mount("", [km(bs)]), ...pr.steps, st("log2", copy())], {results: pr.out, log: $("log2")})
  }
  // K12. a command that throws, through runScopeHandlers
  F(["view.runScopeHandlers.B1", "view.currentKeyEvent.B1"], "commandThrows",
    [newLog(), ...mount("", [km([bind({key: "x", run: cmd("x", {throws: true})}), bind({key: "y", run: cmd("y")}), bind({any: anyFn("any")})])]),
     st("x", cap(pressOp("v", ["", "x", 88]))), st("y", pressOp("v", ["", "y", 89])), st("q", pressOp("v", ["", "q", 81])), st("log2", copy())],
    {x: $("x"), y: $("y"), q: $("q"), log: $("log2")})
  // K13. mutating a binding array after the keymap was compiled; a reconfiguration recompiles
  F(["view.getKeymap.B1"], "mutation",
    [newLog(), st("arr", lst([bind({key: "x", run: cmd("x")})])), st("comp", op("compartment.make")),
     ...mount("", [op("keymap.of", {of: $("arr")}), op("compartment.of", {comp: $("comp"), ext: lst([])})]),
     st("before", pressOp("v", ["", "y", 89])),
     op("array.push", {of: $("arr"), value: bind({key: "y", run: cmd("y-added")})}),
     st("after", pressOp("v", ["", "y", 89])),
     dispatch([{changes: {from: 0, insert: "a"}}]), st("afterTr", pressOp("v", ["", "y", 89])),
     dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: km([bind({key: "z", run: cmd("z")})])})})]),
     st("afterReconfigure", pressOp("v", ["", "y", 89])), st("log2", copy())],
    {before: $("before"), after: $("after"), afterTr: $("afterTr"), afterReconfigure: $("afterReconfigure"), log: $("log2")})
  // K14. real keydown events through the editor's own handler (handleKeyEvents, input.ts) (platform)
  FP(["view.handleKeyEvents.B1", "view.keymap.B1", "view.normalizeKeyName.B5", "view.getKeymap.B1"], "domKeydown",
    [newLog(), ...mount("", [sink(), km([bind({key: "Ctrl-b", run: cmd("dom-b")}), bind({key: "Ctrl-e", run: cmd("cmd boom", {throws: true})}),
      bind({key: "Ctrl-r", run: cmd("dom-r", {returns: false}), preventDefault: true})])]),
     op("page.keyLog", {log: $("log")}), op("view.focus", {view: V()}),
     op("input.key", {key: "b", code: "KeyB", keyCode: 66, modifiers: 2}),
     op("input.key", {key: "e", code: "KeyE", keyCode: 69, modifiers: 2}),
     op("input.key", {key: "r", code: "KeyR", keyCode: 82, modifiers: 2}),
     op("input.key", {key: "q", code: "KeyQ", keyCode: 81, modifiers: 2}),
     op("view.destroy", {view: V()}),
     ...mount("", [sink(), km([bind({key: "Hyper-b", run: cmd("bad")})])], "w"), op("view.focus", {view: V("w")}),
     op("input.key", {key: "b", code: "KeyB", keyCode: 66}), op("input.key", {key: "c", code: "KeyC", keyCode: 67}),
     st("doc", op("view.doc", {view: V("w")})), st("log2", copy())],
    {log: $("log2"), doc: $("doc")})
  // K15. a keymap of 100 bindings
  {
    const bs: any[] = [], ps: Press[] = []
    for (let i = 0; i < 100; i++) {
      const ch = String.fromCharCode(97 + (i % 26)), mods = ["", "Ctrl-", "Alt-", "Shift-Ctrl-"][Math.floor(i / 26)]
      bs.push(bind({key: mods + ch, run: cmd(mods + ch, {returns: i % 3 != 0})}))
    }
    for (const [l, k, c, m] of [["a", "a", 65, ""], ["k ctrl", "k", 75, "c"], ["z alt", "z", 90, "a"], ["V ctrl shift", "V", 86, "cs"], ["m alt", "m", 77, "a"]] as Press[])
      ps.push([l, k, c, m])
    const pr = presses("v", ps)
    F(["view.buildKeymap.B9", "view.KeyBinding.B1"], "large", [newLog(), ...mount("", [km(bs)]), ...pr.steps, st("log2", copy())], {results: pr.out, log: $("log2")})
  }
  // K16. seeded keymaps, pressed on each platform
  {
    const keys = ["a", "b", "x", "Enter", "ArrowLeft", "F2", "Space", "-", "é", "ф", "\u{1F600}", "1", "["]
    const keyEv: Record<string, [string, number]> = {a: ["a", 65], b: ["b", 66], x: ["x", 88], Enter: ["Enter", 13], ArrowLeft: ["ArrowLeft", 37],
      F2: ["F2", 113], Space: [" ", 32], "-": ["-", 189], "é": ["é", 50], "ф": ["ф", 65], "\u{1F600}": ["\u{1F600}", 0],
      "1": ["1", 49], "[": ["[", 219]}
    const modSp = [["Ctrl-", "c-", "Control-"], ["Alt-", "a-"], ["Shift-", "s-"], ["Meta-", "Cmd-", "m-"], ["Mod-", "mod-"]]
    for (let s = 0; s < SEEDED; s++) {
      const platform = PLATFORMS[s % 3], nb = 3 + Math.floor(R() * 5), bs: any[] = [], bound: [string, string][] = []
      for (let i = 0; i < nb; i++) {
        const f: any = {}
        if (R() < 0.12) { f.any = anyFn("any" + i, {returns: R() < 0.3}); if (R() < 0.3) f.scope = "panel"; bs.push(bind(f)); continue }
        const k = keys[Math.floor(R() * keys.length)]
        let name = "", ms = ""
        for (const [gi, group] of modSp.entries()) if (R() < 0.3) { name += group[Math.floor(R() * group.length)]; ms += ["c", "a", "s", "m", platform == "mac" ? "m" : "c"][gi] }
        name += k
        bound.push([k, ms])
        if (R() < 0.1) name = (R() < 0.5 ? "Ctrl-x " : "a ") + name
        const field = R() < 0.15 ? (["mac", "win", "linux"] as const)[Math.floor(R() * 3)] : "key"
        f[field] = name
        f.run = cmd("b" + i + ":" + field + ":" + name, {returns: R() < 0.6})
        if (R() < 0.2) f.shift = cmd("b" + i + ":shift", {returns: R() < 0.6})
        if (R() < 0.2) f.preventDefault = true
        if (R() < 0.15) f.stopPropagation = true
        if (R() < 0.15) f.scope = R() < 0.5 ? "panel" : "editor panel"
        bs.push(bind(f))
      }
      const ps: Press[] = []
      for (let i = 0; i < 6; i++) {
        // most presses aim at a bound key with its binding's modifiers (one in five with one more drawn), the rest are drawn freely
        const aim = bound.length && R() < 0.65 ? bound[Math.floor(R() * bound.length)] : null
        const k = aim ? aim[0] : keys[Math.floor(R() * keys.length)], [key, code] = keyEv[k]
        let mods = ""
        for (const m of ["a", "c", "m", "s"]) if (aim ? aim[1].includes(m) || R() < 0.07 : R() < 0.3) mods += m
        const ev = key.length == 1 && /[a-z]/.test(key) && mods.includes("s") ? key.toUpperCase() : key
        ps.push(["press " + i + " " + ev + " " + mods, ev, code, mods, R() < 0.15 ? "panel" : undefined])
      }
      const pr = presses("v", ps, "r", true)
      F(["view.buildKeymap.B1", "view.buildKeymap.B3", "view.buildKeymap.B4", "view.runHandlers.B6", "view.runHandlers.B7", "view.runHandlers.B9",
        "view.normalizeKeyName.B3", "view.normalizeKeyName.B4"], "seededKeymap",
        [newLog(), ...mount("", [km(bs)]), ...pr.steps, st("log2", copy())], {results: pr.out, log: $("log2")}, {seed: SEED, variant: platform + " " + s}, platform)
    }
  }

  // ===== B. the platform flags (browser.ts)
  FP(["view.browser.B1", "view.browser.B2", "view.browser.B3", "view.browser.ios.B1"], "browserFlags", [st("f", op("browser.flags"))], {flags: $("f")})

  // ===== P. plugins (extension.ts ViewPlugin, PluginInstance; editorview.ts plugin, updatePlugins)
  F(["view.PluginInstance.constructor.B1", "view.PluginInstance.update.B3", "view.PluginInstance.update.B1"], "pluginOrder",
    [newLog(), st("b", plugin("b")), st("a", plugin("a", {reads: $("b")})), ...mount("", [$("a"), $("b")]),
     mark("--- dispatch"), dispatch([{changes: {from: 0, insert: "x"}}]), mark("--- plugin(b) idle"), st("pb", viewPlugin("b")),
     st("other", plugin("other")), st("unknown", viewPlugin("other")),
     st("valueIdentity", op("same", {a: op("view.pluginValue", {view: V(), plugin: $("a")}), b: op("view.pluginValue", {view: V(), plugin: $("a")})})),
     st("log2", copy())],
    {log: $("log2"), pb: $("pb"), unknown: $("unknown"), valueIdentity: $("valueIdentity")})
  F(["view.viewPlugin.B1", "view.ViewPlugin.of.B1", "view.ViewPlugin.constructor.B1", "view.ViewPlugin^fromClass.B1", "view.PluginInstance.update.B1"], "pluginArgs",
    [newLog(), st("p", plugin("p")), st("q", plugin("q", {fromClass: true})),
     ...mount("", [op("plugin.of", {plugin: $("p"), arg: 1}), op("plugin.of", {plugin: $("p"), arg: 2})], "v1"),
     ...mount("", [op("plugin.of", {plugin: $("p"), arg: 1}), prec("high", op("plugin.of", {plugin: $("p"), arg: 2}))], "v2"),
     ...mount("", [$("q"), $("q")], "v3"), ...mount("", [op("plugin.of", {plugin: $("p"), arg: 20})], "v4"),
     st("f1", op("state.viewPlugins", {of: vstate("v1"), plugins: [$("p"), $("q")]})),
     st("f2", op("state.viewPlugins", {of: vstate("v2"), plugins: [$("p"), $("q")]})),
     st("f3", op("state.viewPlugins", {of: vstate("v3"), plugins: [$("p"), $("q")]})),
     st("p4", viewPlugin("p", "v4")),
     st("ofNewEachCall", op("not", {of: op("same", {a: op("plugin.of", {plugin: $("p"), arg: 5}), b: op("plugin.of", {plugin: $("p"), arg: 5})})})),
     st("ofLength", op("count", {of: op("plugin.of", {plugin: $("p"), arg: 5})})),
     st("extensionStable", op("same", {a: op("plugin.extension", {plugin: $("q")}), b: op("plugin.extension", {plugin: $("q")})})),
     st("extensionLength", op("count", {of: op("plugin.extension", {plugin: $("q")})})),
     st("pExtensionLength", op("count", {of: op("plugin.extension", {plugin: $("p")})})),
     st("log2", copy())],
    {log: $("log2"), f1: $("f1"), f2: $("f2"), f3: $("f3"), p4: $("p4"), ofNewEachCall: $("ofNewEachCall"), ofLength: $("ofLength"),
     extensionStable: $("extensionStable"), extensionLength: $("extensionLength"), pExtensionLength: $("pExtensionLength")})
  F(["view.viewPlugin.B1", "view.nextPluginID.B1"], "viewPluginCombine",
    [newLog(), st("p", plugin("p")), st("q", plugin("q")),
     ...([["twoArgs", [op("plugin.of", {plugin: $("p"), arg: 1}), op("plugin.of", {plugin: $("p"), arg: 2})]],
       ["precHigh", [op("plugin.of", {plugin: $("p"), arg: 1}), prec("high", op("plugin.of", {plugin: $("p"), arg: 2}))]],
       ["mixed", [$("q"), op("plugin.of", {plugin: $("p"), arg: "a"}), $("q"), op("plugin.of", {plugin: $("p"), arg: "b"})]],
       ["extensionAndOf", [op("plugin.extension", {plugin: $("p")}), op("plugin.of", {plugin: $("p"), arg: 3})]],
       ["none", []]] as [string, any[]][]).map(([name, exts]) => st(name, op("state.viewPlugins", {of: stateCreate(undefined, exts), plugins: [$("p"), $("q")]}))),
     st("s1", stateCreate(undefined, [op("plugin.of", {plugin: $("p"), arg: 1}), $("q")])),
     st("s2", op("tr.state", {of: stUpd($("s1"), [{changes: {from: 0, insert: "x"}}])})),
     st("sameAcrossDocChange", op("same", {a: op("state.viewPluginFacet", {of: $("s1")}), b: op("state.viewPluginFacet", {of: $("s2")})})),
     st("sourceIdentity", op("same", {a: op("item", {of: op("state.viewPluginFacet", {of: $("s1")}), index: 0}), b: op("item", {of: op("state.viewPluginFacet", {of: $("s2")}), index: 0})})),
     st("idDelta", op("plugin.idDelta", {a: $("p"), b: $("q")}))],
    {twoArgs: $("twoArgs"), precHigh: $("precHigh"), mixed: $("mixed"), extensionAndOf: $("extensionAndOf"), none: $("none"),
     sameAcrossDocChange: $("sameAcrossDocChange"), sourceIdentity: $("sourceIdentity"), idDelta: $("idDelta")})
  F(["view.ViewPlugin.of.B1", "view.PluginInstance.update.B1", "view.PluginInstance.destroy.B1", "view.viewPlugin.B1"], "pluginReconfigure",
    [newLog(), st("comp", op("compartment.make")), st("p", plugin("p", {destroy: "log"})), st("kept", op("plugin.of", {plugin: $("p"), arg: "kept"})),
     ...mount("", [op("compartment.of", {comp: $("comp"), ext: $("kept")})]),
     dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: $("kept")})})]), mark("--- same value"),
     dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("plugin.of", {plugin: $("p"), arg: "kept"})})})]), mark("--- new of() with an equal argument"),
     dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: lst([])})})]), mark("--- removed"),
     dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("plugin.of", {plugin: $("p"), arg: "back"})})})]), mark("--- added back"),
     op("view.setState", {view: V(), state: vstate()}), mark("--- setState"),
     op("view.destroy", {view: V()}), mark("--- destroy"), st("log2", copy())],
    {log: $("log2")})
  F(["view.PluginInstance.destroy.B1", "view.ViewPlugin^fromClass.B1"], "phrasesRecreate",
    [newLog(), st("lang", op("compartment.make")), st("p", plugin("p", {destroy: "log", fromClass: true})),
     ...mount("one", [$("p"), op("compartment.of", {comp: $("lang"), ext: lst([])})]), mark("--- phrases"),
     dispatch([rec({effects: op("effect.reconfigure", {comp: $("lang"), ext: op("ext.phrases", {phrases: {Hello: "Bonjour"}})})})]),
     st("pv", viewPlugin("p")), st("log2", copy())],
    {log: $("log2"), pv: $("pv")})
  for (const [variant, doc, marks] of [["ascii", "abc", [[0, 1, "m"]]], ["astral", "\u{1F600}bc", [[0, 2, "m"], [3, 4, "n"]]]] as [string, string, any[]][]) {
    F(["view.ViewPlugin^define.B1", "view.ViewPlugin^define.B2", "view.ViewPlugin^define.B3", "view.PluginSpec.B1", "view.decorations.extension.B1"], "pluginSpec",
      [newLog(), st("p", plugin("p", {provide: "yes", decorations: marks})), mark("--- defined"),
       st("providedIsPlugin", op("same", {a: op("plugin.provided", {of: $("p")}), b: $("p")})),
       ...mount(doc, [$("p")]),
       st("decoCount", op("count", {of: op("state.facetIndexes", {of: vstate(), facet: "decorations", items: []})})),
       st("baseCount", op("count", {of: op("state.facetIndexes", {of: stateCreate(), facet: "decorations", items: []})})),
       st("fromFunction", op("decorations.callLast", {view: V()})), st("attr", op("view.domAttr", {view: V(), name: "data-provided"})),
       st("log2", copy())],
      {log: $("log2"), providedIsPlugin: $("providedIsPlugin"), decoCount: $("decoCount"), baseCount: $("baseCount"), fromFunction: $("fromFunction"), attr: $("attr")},
      {variant})
  }
  F(["view.ViewPlugin^define.B2", "view.PluginInstance.update.B2", "view.PluginInstance.plugin.extension.B1"], "pluginCrashedDecorations",
    [newLog(), st("bad", plugin("bad", {create: "throw", decorations: [[0, 1, "m"]]})), ...mount("abc", [sink(), $("bad")]),
     st("deco", op("decorations.callLast", {view: V()})), st("pv", viewPlugin("bad")), st("log2", copy())],
    {log: $("log2"), deco: $("deco"), pv: $("pv")})
  F(["view.PluginInstance.update.B2", "view.PluginInstance.update.B4", "view.PluginInstance.destroy.B1", "view.PluginInstance.deactivate.B1",
    "view.PluginInstance.plugin.extension.B1", "view.logException.B1"], "pluginCrash",
    [newLog(), st("c1", plugin("c1", {create: "throw"})), st("c2", plugin("c2", {update: "throw", destroy: "throw"})),
     st("c3", plugin("c3", {update: "none", destroy: "throw"})), st("ok", plugin("ok")),
     ...mount("", [sink(), $("c1"), $("c2"), $("c3"), $("ok")]),
     mark("--- tr 1"), dispatch([{changes: {from: 0, insert: "a"}}]), mark("--- tr 2"), dispatch([{changes: {from: 0, insert: "b"}}]),
     st("plugins", lst([viewPlugin("c1"), viewPlugin("c2"), viewPlugin("c3"), viewPlugin("ok")])),
     mark("--- destroy"), op("view.destroy", {view: V()}), st("log2", copy())],
    {log: $("log2"), plugins: $("plugins")})
  F(["view.PluginInstance.update.B2", "view.logException.B2", "view.PluginInstance.destroy.B1"], "pluginCrashOnerror",
    [newLog(), op("page.capture", {log: $("log"), what: "onerror"}), st("c1", plugin("c1", {create: "throw"})),
     st("c3", plugin("c3", {update: "none", destroy: "throw"})), st("c2", plugin("c2", {update: "throw"})),
     ...mount("", [$("c1"), $("c2"), $("c3")]), dispatch([{changes: {from: 0, insert: "a"}}]), op("view.destroy", {view: V()}), st("log2", copy())],
    {log: $("log2")})
  F(["view.PluginValue.docViewUpdate.B1", "view.logException.B1"], "docViewUpdate",
    [newLog(), st("p", plugin("p", {docViewUpdate: "log"})), st("bad", plugin("bad", {docViewUpdate: "throw"})),
     ...mount("", [sink(), $("p"), $("bad")]), mark("--- constructed"),
     dispatch([{changes: {from: 0, insert: "a\u{1F600}c"}}]), mark("--- selection only"), dispatch([{selection: {anchor: 1}}]),
     mark("--- end"), st("stillThere", viewPlugin("bad")), st("log2", copy())],
    {log: $("log2"), stillThere: $("stillThere")})
  F(["view.PluginValue.docViewUpdate.B1", "view.logException.B2"], "docViewUpdateOnerror",
    [newLog(), op("page.capture", {log: $("log"), what: "onerror"}), st("bad", plugin("bad", {docViewUpdate: "throw"})),
     ...mount("", [$("bad")]), dispatch([{changes: {from: 0, insert: "x"}}]), op("view.destroy", {view: V()}), st("log2", copy())],
    {log: $("log2")})
  F(["view.PluginInstance.update.B3", "view.PluginValue.B1"], "pluginSelfInUpdate",
    [newLog(), st("self", plugin("self", {update: "readSelf"})), st("plain", plugin("plain", {update: "none"})),
     ...mount("", [$("self"), $("plain")]), mark("--- dispatch"), dispatch([{changes: {from: 0, insert: "x"}}]),
     st("plainThere", viewPlugin("plain")), st("log2", copy())],
    {log: $("log2"), plainThere: $("plainThere")})
  F(["view.PluginInstance.update.B1", "view.PluginInstance.update.B2"], "pluginLateCrash",
    [newLog(), st("comp", op("compartment.make")), st("bad", plugin("bad", {create: "throw"})), st("late", plugin("late")),
     ...mount("", [sink(), op("compartment.of", {comp: $("comp"), ext: lst([])})]),
     dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: lst([$("bad"), $("late")])})})]),
     mark("--- next"), dispatch([{changes: {from: 0, insert: "x"}}]),
     st("badPlugin", viewPlugin("bad")), st("latePlugin", viewPlugin("late")), st("log2", copy())],
    {log: $("log2"), bad: $("badPlugin"), late: $("latePlugin")})

  // ===== E. logException and the exception sink
  F(["view.logException.B1", "view.logException.B2", "view.logException.B3", "view.exceptionSink.extension.B1"], "logExceptionTargets",
    [newLog(), st("st2", stateCreate(undefined, [sink("log", "first"), sink("log", "second")])),
     op("logException", {state: $("st2"), exception: op("error.make", {message: "E1"}), context: "ctx"}),
     st("st0", stateCreate()), op("page.capture", {log: $("log"), what: "console.error"}),
     op("page.capture", {log: $("log"), what: "onerror", returns: true}),
     op("logException", {state: $("st0"), exception: op("error.make", {message: "E2"}), context: "ctx2"}),
     op("page.capture", {log: $("log"), what: "onerror", returns: false}),
     op("logException", {state: $("st0"), exception: op("error.make", {message: "E3"}), context: "ctx3"}),
     op("logException", {state: $("st0"), exception: op("error.make", {message: "E4"})}),
     op("logException", {state: $("st0"), exception: op("error.make", {message: "E4b"}), context: ""}),
     op("page.capture", {log: $("log"), what: "onerror-null"}),
     op("logException", {state: $("st0"), exception: op("error.make", {message: "E5"}), context: "ctx5"}),
     op("logException", {state: $("st0"), exception: "a string"}),
     op("page.capture", {log: $("log"), what: "onerror", returns: 0}),
     op("logException", {state: $("st0"), exception: 42, context: "num"}),
     st("log2", copy())],
    {log: $("log2")})
  F(["view.exceptionSink.extension.B1", "view.logException.B1"], "exceptionSinkPrecedence",
    [newLog(), st("s", stateCreate(undefined, [sink("log", "first"), prec("high", sink("log", "high")), sink("log", "third")])),
     op("logException", {state: $("s"), exception: op("error.make", {message: "E"}), context: "ctx"}),
     st("idx", op("count", {of: op("state.facetIndexes", {of: $("s"), facet: "exceptionSink", items: []})})), st("log2", copy())],
    {log: $("log2"), sinks: $("idx")})

  // ===== L. update listeners (editorview.ts update and measure)
  F(["view.updateListener.extension.B1", "view.logException.B1"], "updateListenerCatch",
    [newLog(), ...mount("", [sink(), op("ext.updateListener", {log: $("log"), name: "L1", show: ["tr"], throws: "withTransactions"}),
      op("ext.updateListener", {log: $("log"), name: "L2", show: ["tr"]})]),
     mark("--- dispatch"), dispatch([{changes: {from: 0, insert: "x"}}]), mark("--- empty update"), op("view.update", {view: V(), trs: []}),
     st("log2", copy())],
    {log: $("log2")})
  F(["view.updateListener.extension.B1", "view.logException.B2"], "updateListenerOnerror",
    [newLog(), op("page.capture", {log: $("log"), what: "onerror"}),
     ...mount("", [op("ext.updateListener", {log: $("log"), name: "L1", throws: "withTransactions"})]),
     dispatch([{changes: {from: 0, insert: "x"}}]), st("log2", copy())],
    {log: $("log2")})
  F(["view.updateListener.extension.B1"], "updateListenerMeasureThrows",
    [newLog(), ...mount("", [sink(), op("ext.updateListener", {log: $("log"), name: "L1", show: ["tr", "flags"], throws: "withoutTransactions"}),
      op("ext.updateListener", {log: $("log"), name: "L2", show: ["tr", "flags"]})], "v", null),
     st("first", cap(tick(100))), mark("--- dispatch"), dispatch([{changes: {from: 0, insert: "x\ny"}}]), st("second", cap(tick(100))),
     st("log2", copy())],
    {log: $("log2"), first: $("first"), second: $("second")})

  // ===== U. ViewUpdate
  const allFlags = ["flags", "empty", "tr", "docChanged", "selectionSet", "viewportChanged", "viewportMoved", "heightChanged", "geometryChanged",
    "focusChanged", "isViewState", "startIsOld"]
  F(["view.ViewUpdate.flags.B1", "view.ViewUpdate.docChanged.B1", "view.ViewUpdate.selectionSet.B1", "view.ViewUpdate.empty.B1",
    "view.ViewUpdate.transactions.B1", "view.ViewUpdate.state.B1", "view.ViewUpdate.startState.B1", "view.ViewUpdate.geometryChanged.B1",
    "view.ViewUpdate.focusChanged.B1", "view.updateListener.extension.B1", "view.PluginInstance.update.B3"], "viewUpdateSteps",
    [newLog(), st("eff", op("effect.define")),
     ...mount("h\u{1F600}llo\nworld", [plugin("P", {show: allFlags}), op("ext.updateListener", {log: $("log"), name: "L", show: allFlags})]),
     mark("doc change"), dispatch([{changes: {from: 0, insert: "X"}}]),
     mark("selection set to the same place"), dispatch([{selection: {anchor: 0}}]),
     mark("empty transaction"), dispatch([{}]),
     mark("insert of nothing"), dispatch([{changes: {from: 1, insert: ""}}]),
     mark("replace h with h"), dispatch([{changes: {from: 1, to: 2, insert: "h"}}]),
     mark("effect only"), dispatch([rec({effects: op("effect.of", {type: $("eff"), value: 1})})]),
     mark("two transactions"), st("t1", stUpd(vstate(), [{changes: {from: 0, to: 1, insert: "ab"}}])),
     st("t2", stUpd(op("tr.state", {of: $("t1")}), [{changes: {from: 5, insert: "--"}, selection: {anchor: 0}}])),
     op("view.update", {view: V(), trs: [$("t1"), $("t2")]}),
     mark("view.update([])"), op("view.update", {view: V(), trs: []}),
     mark("focus"), op("view.focus", {view: V()}), tick(),
     mark("blur"), op("view.blur", {view: V()}), tick(),
     mark("measure with nothing changed"), op("view.requestMeasure", {view: V()}), tick(),
     mark("editor width change"), op("view.style", {view: V(), element: "dom", prop: "width", value: "300px"}), op("view.requestMeasure", {view: V()}), tick(),
     st("log2", copy())],
    {log: $("log2")})
  F(["view.ViewUpdate.flags.B1", "view.ViewUpdate.viewportChanged.B1", "view.ViewUpdate.viewportMoved.B1", "view.ViewUpdate.heightChanged.B1",
    "view.ViewUpdate.geometryChanged.B1", "view.updateListener.extension.B1"], "viewUpdateTallDoc",
    [newLog(),
     ...mount(op("repeat", {text: "l\u{1F600}ne\n", count: 2000}), [plugin("P", {show: allFlags}), op("ext.updateListener", {log: $("log"), name: "L", show: allFlags}),
       op("ext.theme", {spec: {"&": {height: "200px"}, ".cm-scroller": {overflow: "auto"}}})]),
     mark("scroll to 20000"), op("view.scroll", {view: V(), top: 20000}), tick(),
     mark("insert at the start of a tall doc"), dispatch([{changes: {from: 0, insert: "new\n"}}]), tick(),
     mark("bigger font in the viewport"), op("view.style", {view: V(), element: "content", prop: "fontSize", value: "30px"}), op("view.requestMeasure", {view: V()}), tick(),
     st("log2", copy())],
    {log: $("log2")})
  const fieldShow = ["changes", "changedRanges", "startDoc", "doc", "docChanged", "tr"]
  for (const [variant, doc, specs1, specs2] of [
    ["ascii", "hello\nworld", {changes: {from: 0, insert: "X"}}, [{changes: {from: 0, to: 1, insert: "ab"}}, {changes: {from: 5, insert: "--"}, selection: {anchor: 0}}]],
    ["astral", "h\u{1F600}llo\nworld", {changes: {from: 3, insert: "\u{1F600}"}}, [{changes: {from: 1, to: 3, insert: "é"}}, {changes: {from: 6, insert: "\u{1F600}-"}}]],
    ["crlf", "ab\r\ncd\r\nef", {changes: {from: 3, insert: "X"}}, [{changes: {from: 2, to: 3}}, {changes: {from: 4, insert: "\r\n"}}]],
    ["lone cr", "ab\rcd", {changes: {from: 3, insert: "X"}}, [{changes: {from: 2, to: 3}}, {changes: {from: 1, insert: "\r"}}]],
    ["u2028", "ab cd\nef", {changes: {from: 3, insert: "X"}}, [{changes: {from: 2, to: 3}}, {changes: {from: 5, insert: " "}}]],
  ] as [string, string, any, any[]][]) {
    F(["view.ViewUpdate.B1", "view.ViewUpdate.changes.B1", "view.ViewUpdate.changedRanges.B1", "view.ViewUpdate.view.B1", "view.ViewUpdate.state.B1",
      "view.ViewUpdate.startState.B1", "view.ViewUpdate.docChanged.B1", "view.ViewUpdate.transactions.B1"], "viewUpdateFields",
      [newLog(), st("kept", lst([])), ...mount(doc, [plugin("P", {show: fieldShow, keep: $("kept")})]),
       st("s0", vstate()), dispatch([specs1]), st("u", op("item", {of: $("kept"), index: 0})),
       st("viewIs", op("same", {a: op("update.view", {of: $("u")}), b: V()})),
       st("stateIs", op("same", {a: op("update.state", {of: $("u")}), b: vstate()})),
       st("startIs", op("same", {a: op("update.startState", {of: $("u")}), b: $("s0")})),
       mark("--- two transactions"),
       st("t1", stUpd(vstate(), [specs2[0]])), st("t2", stUpd(op("tr.state", {of: $("t1")}), [specs2[1]])),
       op("view.update", {view: V(), trs: [$("t1"), $("t2")]}),
       st("log2", copy())],
      {log: $("log2"), viewIs: $("viewIs"), stateIs: $("stateIs"), startIs: $("startIs")}, {variant})
  }
  for (const [variant, doc, c1, c2] of [["ascii", "hello world", {from: 0, to: 5, insert: "HELLO!"}, {from: 7, to: 12}],
    ["astral", "\u{1F600}ello world", {from: 0, to: 2, insert: "HE\u{1F600}!"}, {from: 8, to: 13}]] as [string, string, any, any][]) {
    F(["view.ViewUpdate.B1", "view.ViewUpdate.changes.B1", "view.ViewUpdate.changedRanges.B1", "view.ViewUpdate.docChanged.B1",
      "view.ViewUpdate.selectionSet.B1", "view.ViewUpdate.empty.B1", "view.ViewUpdate.geometryChanged.B1", "view.ViewUpdate.startState.B1",
      "view.ViewUpdate.state.B1"], "viewUpdateCompose",
      [st("s0", stateCreate(doc)), st("t1", stUpd($("s0"), [{changes: c1}])), st("t2", stUpd(op("tr.state", {of: $("t1")}), [{changes: c2, selection: {anchor: 1}}])),
       st("t3", stUpd(op("tr.state", {of: $("t2")}), [{}])),
       st("u", op("viewUpdate.create", {startState: $("s0"), state: op("tr.state", {of: $("t3")}), trs: [$("t1"), $("t2"), $("t3")]})),
       st("f", op("viewUpdate.fields", {of: $("u"), show: ["changes", "changedRanges", "docChanged", "selectionSet", "empty", "flags", "viewportChanged", "geometryChanged", "tr"]})),
       st("startIsS0", op("same", {a: op("update.startState", {of: $("u")}), b: $("s0")})),
       st("stateIs", op("same", {a: op("update.state", {of: $("u")}), b: op("tr.state", {of: $("t3")})})),
       st("none", op("viewUpdate.create", {startState: $("s0"), state: $("s0"), trs: []})),
       st("nf", op("viewUpdate.fields", {of: $("none"), show: ["changes", "changedRanges", "empty", "docChanged", "selectionSet", "tr"]}))],
      {fields: $("f"), startIsS0: $("startIsS0"), stateIs: $("stateIs"), none: $("nf")}, {variant})
  }
  {
    const steps: any[] = [st("s0", stateCreate("a\u{1F600}c")), st("u", op("viewUpdate.create", {startState: $("s0"), state: $("s0"), trs: []}))]
    const out: any = {}
    for (const f of [0, 1, 2, 4, 8, 16, 6, 12, 30]) {
      steps.push(op("viewUpdate.setFlags", {of: $("u"), flags: f}))
      steps.push(st("f" + f, op("viewUpdate.fields", {of: $("u"), show: ["flags", "focusChanged", "heightChanged", "viewportChanged", "viewportMoved", "geometryChanged", "empty"]})))
      out["f" + f] = $("f" + f)
    }
    F(["view.ViewUpdate.flags.B1", "view.ViewUpdate.viewportChanged.B1", "view.ViewUpdate.viewportMoved.B1", "view.ViewUpdate.heightChanged.B1",
      "view.ViewUpdate.geometryChanged.B1", "view.ViewUpdate.focusChanged.B1", "view.ViewUpdate.empty.B1"], "viewUpdateFlags", steps, out)
  }
  // the compose mismatch (state change.ts composeSets): a transaction that does not start from the update's start state
  // the first transaction's changes replace the empty start set without a length check (ChangeSet.compose returns `other` when `this` is empty)
  F(["view.ViewUpdate.changes.B1"], "viewUpdateComposeFirstUnchecked",
    [st("s0", stateCreate("abc")), st("other", stateCreate("abcdef")), st("t", stUpd($("other"), [{changes: {from: 6, insert: "x"}}])),
     st("u", op("viewUpdate.create", {startState: $("s0"), state: op("tr.state", {of: $("t")}), trs: [$("t")]})),
     st("f", op("viewUpdate.fields", {of: $("u"), show: ["changes", "changedRanges", "startDoc", "doc", "docChanged"]}))],
    {f: $("f")})
  // a later transaction that does not start from the previous one's end document makes compose throw (uncaught)
  F(["view.ViewUpdate.changes.B1"], "viewUpdateComposeMismatch",
    [st("s0", stateCreate("abc")), st("t1", stUpd($("s0"), [{changes: {from: 0, insert: "y"}}])),
     st("other", stateCreate("abcdef")), st("t", stUpd($("other"), [{changes: {from: 6, insert: "x"}}])),
     st("u", op("viewUpdate.create", {startState: $("s0"), state: op("tr.state", {of: $("t")}), trs: [$("t1"), $("t")]})),
     st("f", op("viewUpdate.fields", {of: $("u"), show: ["changes"]}))],
    {f: $("f")})

  // ===== C. ChangedRange
  const CRlist = (xs: number[][]) => op("changedRange.list", {of: xs})
  const CRf = (e: any) => op("changedRange.fields", {of: e})
  F(["view.ChangedRange.join.B1", "view.ChangedRange.constructor.B1"], "changedRangeJoin",
    [...[[[0, 5, 0, 3], [2, 8, 1, 10]], [[4, 4, 4, 6], [0, 1, 0, 1]], [[3, 3, 3, 3], [3, 3, 3, 3]]].map((c, i) =>
      st("j" + i, CRf(op("changedRange.join", {a: op("item", {of: CRlist([c[0]]), index: 0}), b: op("item", {of: CRlist([c[1]]), index: 0})}))))],
    {j0: $("j0"), j1: $("j1"), j2: $("j2")})
  {
    const steps: any[] = [], out: any = {}
    const cases: [string, number[]][] = [["before all", [-1, -1, -1, -1]], ["inside gap", [3, 4, 3, 4]], ["touching end of first", [2, 3, 2, 3]],
      ["touching start of second", [4, 5, 4, 5]], ["spanning two", [1, 6, 1, 8]], ["spanning all", [0, 20, 0, 20]], ["after all", [13, 15, 15, 17]],
      ["at end of last", [12, 12, 14, 14]], ["empty set", [1, 2, 3, 4]]]
    cases.forEach(([l, r], i) => {
      steps.push(st("set" + i, CRlist(l == "empty set" ? [] : [[0, 2, 0, 2], [5, 7, 5, 9], [10, 12, 12, 14]])))
      steps.push(st("res" + i, op("changedRange.addToSet", {range: op("item", {of: CRlist([r]), index: 0}), set: $("set" + i)})))
      steps.push(st("o" + i, rec({ranges: CRf($("res" + i)), same: op("same", {a: $("res" + i), b: $("set" + i)})})))
      out[l] = $("o" + i)
    })
    F(["view.ChangedRange.addToSet.B1"], "changedRangeAddToSet", steps, out)
  }
  {
    const steps: any[] = [], out: any = {}
    const cases: [string, number[][], number[]][] = [
      ["no ranges returns diff", [[2, 3, 2, 5]], []], ["no diff", [], [4, 6, 10, 12]], ["range before a change", [[10, 12, 10, 15]], [2, 4]],
      ["range after a change (offset +3)", [[2, 2, 2, 5]], [8, 10]], ["range after a deletion (offset -2)", [[2, 4, 2, 2]], [8, 10]],
      ["range overlapping a change", [[5, 6, 5, 9]], [3, 7]], ["range touching a change start", [[5, 6, 5, 9]], [2, 5]],
      ["range starting at change end", [[5, 6, 5, 9]], [9, 11]], ["range covering two changes", [[2, 3, 2, 4], [8, 9, 9, 12]], [1, 10]],
      ["adjacent ranges merge", [], [1, 3, 3, 5]], ["empty range", [], [4, 4]], ["unsorted ranges", [], [8, 9, 1, 2]],
      ["two changes, range between", [[1, 2, 1, 3], [10, 11, 11, 11]], [5, 6]]]
    cases.forEach(([l, diff, ranges], i) => {
      steps.push(st("d" + i, CRlist(diff)))
      steps.push(st("res" + i, op("changedRange.extendWithRanges", {diff: $("d" + i), ranges})))
      steps.push(st("o" + i, rec({ranges: CRf($("res" + i)), same: op("same", {a: $("res" + i), b: $("d" + i)})})))
      out[l] = $("o" + i)
    })
    F(["view.ChangedRange.extendWithRanges.B1", "view.ChangedRange.extendWithRanges.B2", "view.ChangedRange.extendWithRanges.B3"], "changedRangeExtend", steps, out)
  }
  // ChangedRanges of an update on astral text, joined, merged and extended with ranges of that text
  for (const [variant, doc, changes, ranges, unsorted] of [
    ["astral", "a\u{1F600}b\u{1F600}c\u{1F600}d", [{from: 1, to: 3, insert: "é"}, {from: 4, to: 6}], [0, 1, 4, 6], [5, 7, 0, 1]],
    ["crlf", "a\r\nb\r\nc", [{from: 1, to: 2, insert: "\r\n"}, {from: 4, insert: "xy"}], [0, 1, 5, 6], [6, 7, 0, 1]],
  ] as [string, string, any[], number[], number[]][]) {
    F(["view.ChangedRange.join.B1", "view.ChangedRange.addToSet.B1", "view.ChangedRange.extendWithRanges.B1", "view.ChangedRange.extendWithRanges.B2",
      "view.ChangedRange.extendWithRanges.B3", "view.ChangedRange.constructor.B1", "view.ViewUpdate.changedRanges.B1"], "changedRangeText",
      [st("s0", stateCreate(doc)), st("t", stUpd($("s0"), [{changes}])),
       st("u", op("viewUpdate.create", {startState: $("s0"), state: op("tr.state", {of: $("t")}), trs: [$("t")]})),
       st("rs", op("update.changedRangeObjects", {of: $("u")})), st("fields", CRf($("rs"))),
       st("joined", CRf(op("changedRange.join", {a: op("item", {of: $("rs"), index: 0}), b: op("item", {of: $("rs"), index: 1})}))),
       st("set", op("copy", {of: $("rs")})),
       st("added", CRf(op("changedRange.addToSet", {range: op("item", {of: CRlist([[2, 4, 2, 2]]), index: 0}), set: $("set")}))),
       st("extended", CRf(op("changedRange.extendWithRanges", {diff: $("rs"), ranges}))),
       st("noRanges", op("same", {a: op("changedRange.extendWithRanges", {diff: $("rs"), ranges: []}), b: $("rs")})),
       st("unsorted", CRf(op("changedRange.extendWithRanges", {diff: lst([]), ranges: unsorted})))],
      {fields: $("fields"), joined: $("joined"), added: $("added"), extended: $("extended"), noRanges: $("noRanges"), unsorted: $("unsorted")}, {variant})
  }
  // seeded ChangedRange sets
  for (let s = 0; s < SEEDED / 2; s++) {
    const pts = (k: number) => { const xs: number[] = []; let x = Math.floor(R() * 3); for (let i = 0; i < k; i++) { xs.push(x); x += Math.floor(R() * 4) } return xs }
    const nd = Math.floor(R() * 4), diff: number[][] = []
    let a = 0, off = 0
    for (let i = 0; i < nd; i++) {
      a += Math.floor(R() * 5); const la = Math.floor(R() * 4), lb = Math.floor(R() * 4)
      diff.push([a, a + la, a + off, a + off + lb]); off += lb - la; a += la + 1
    }
    const rr = pts(2 * Math.floor(R() * 4))
    const set = CRlist(diff), r = pts(2)
    const add = [r[0], r[1], r[0], r[1] + Math.floor(R() * 3)]
    F(["view.ChangedRange.addToSet.B1", "view.ChangedRange.extendWithRanges.B2", "view.ChangedRange.join.B1"], "changedRangeSeeded",
      [st("d", set), st("ext", CRf(op("changedRange.extendWithRanges", {diff: $("d"), ranges: rr}))),
       st("s", op("copy", {of: $("d")})), st("added", CRf(op("changedRange.addToSet", {range: op("item", {of: CRlist([add]), index: 0}), set: $("s")})))],
      {ext: $("ext"), added: $("added")}, {seed: SEED, variant: "seeded " + s})
  }

  // ===== S. ScrollTarget and the scrollIntoView effect
  const tgt = (o: any) => op("scrollTarget.make", o)
  const tf = (e: any) => op("scrollTarget.fields", {of: e})
  for (const [variant, ins, doc4, doc2, doc0] of [["ascii", "ab", "xxxx", "xx", ""], ["astral", "\u{1F600}", "\u{1F600}\u{1F600}", "\u{1F600}", ""]] as string[][]) {
    F(["view.ScrollTarget.constructor.extension.B1", "view.ScrollTarget.map.extension.B1", "view.ScrollTarget.clip.extension.B1"], "scrollTarget",
      [st("t", tgt({range: [2, 5], y: "center", x: "start", yMargin: 10, xMargin: 20})),
       st("snap", tgt({cursor: [4], y: "start", x: "start", yMargin: -12, xMargin: 30, isSnapshot: true})),
       st("defaults", tf($("t"))),
       st("insert", tf(op("scrollTarget.map", {of: $("t"), changes: [{from: 0, insert: ins}], length: 10}))),
       st("delete", tf(op("scrollTarget.map", {of: $("t"), changes: [{from: 1, to: 6}], length: 10}))),
       st("emptySame", op("same", {a: op("scrollTarget.map", {of: $("t"), changes: [], length: 10}), b: $("t")})),
       st("snapshot", tf(op("scrollTarget.map", {of: $("snap"), changes: [{from: 0, insert: ins}], length: 10}))),
       st("within", op("same", {a: op("scrollTarget.clip", {of: $("t"), state: stateCreate(doc4 + "x")}), b: $("t")})),
       st("beyond", tf(op("scrollTarget.clip", {of: $("t"), state: stateCreate(doc4)}))),
       st("atZero", tf(op("scrollTarget.clip", {of: $("t"), state: stateCreate(doc0)}))),
       st("snapClip", tf(op("scrollTarget.clip", {of: $("snap"), state: stateCreate(doc2)}))),
       st("cursorAssoc", tf(op("scrollTarget.clip", {of: tgt({cursor: [5, -1], y: "nearest", x: "nearest", yMargin: 5, xMargin: 5}), state: stateCreate(doc2 + "x")}))),
       st("backward", tf(op("scrollTarget.map", {of: tgt({range: [6, 2], y: "nearest", x: "nearest", yMargin: 5, xMargin: 5}), changes: [{from: 4, insert: ins}], length: 10})))],
      {defaults: $("defaults"), insert: $("insert"), delete: $("delete"), emptySame: $("emptySame"), snapshot: $("snapshot"), within: $("within"),
       beyond: $("beyond"), atZero: $("atZero"), snapClip: $("snapClip"), cursorAssoc: $("cursorAssoc"), backward: $("backward")}, {variant})
    F(["view.scrollIntoView.extension.B1", "view.ScrollTarget.map.extension.B1"], "scrollIntoViewEffect",
      [st("t", tgt({range: [2, 5], y: "center", x: "start", yMargin: 10, xMargin: 20})), st("e", op("effect.ofTarget", {target: $("t")})),
       st("mapped", tf(op("effect.value", {of: op("effect.map", {of: $("e"), changes: [{from: 0, insert: ins}], length: 10})}))),
       st("emptyMapped", op("effect.map", {of: $("e"), changes: [], length: 10})),
       st("sameWhenEmpty", op("same", {a: $("emptyMapped"), b: $("e")})),
       st("valueSameWhenEmpty", op("same", {a: op("effect.value", {of: $("emptyMapped")}), b: $("t")})),
       st("defaults", tf(op("effect.value", {of: op("effect.scrollIntoView", {pos: 3})}))),
       st("center", tf(op("effect.value", {of: op("effect.scrollIntoView", {pos: 3, options: {y: "center"}})}))),
       st("byPage", tf(op("effect.value", {of: op("effect.scrollIntoView", {range: [4, 1], options: {y: "start", yMargin: 2.5}})})))],
      {mapped: $("mapped"), sameWhenEmpty: $("sameWhenEmpty"), valueSameWhenEmpty: $("valueSameWhenEmpty"), defaults: $("defaults"),
       center: $("center"), byPage: $("byPage")}, {variant})
  }
  for (const [variant, doc, ins] of [["ascii", "abc", "x"], ["astral", "a\u{1F600}", "\u{1F600}"]] as string[][]) {
    F(["view.ScrollTarget.map.extension.B1", "view.scrollIntoView.extension.B1"], "scrollIntoViewMapWithin",
      [st("s", stateCreate(doc)), st("tr", stUpd($("s"), [rec({effects: op("effect.scrollIntoView", {pos: 3})}), {changes: {from: 0, insert: ins}}])),
       st("targets", op("copy", {of: op("map", {over: op("tr.effects", {of: $("tr")}), as: "e", do: tf(op("effect.value", {of: $("e")}))})}))],
      {targets: $("targets")}, {variant})
    F(["view.ScrollTarget.map.extension.B1", "view.scrollIntoView.extension.B1"], "scrollIntoViewMapBeyond",
      [st("s", stateCreate(doc)), st("tr", stUpd($("s"), [rec({effects: op("effect.scrollIntoView", {pos: 10})}), {changes: {from: 0, insert: ins}}]))],
      {tr: $("tr")}, {variant})
  }
  F(["view.ScrollTarget.map.extension.B1"], "scrollTargetMapBeyond",
    [st("r", cap(tf(op("scrollTarget.map", {of: tgt({range: [10, 10], y: "nearest", x: "nearest", yMargin: 5, xMargin: 5}), changes: [{from: 0, insert: "x"}], length: 3})))),
     st("r2", cap(tf(op("scrollTarget.map", {of: tgt({range: [3, 3], y: "nearest", x: "nearest", yMargin: 5, xMargin: 5}), changes: [{from: 0, insert: "\u{1F600}"}], length: 3}))))],
    {r: $("r"), r2: $("r2")})

  // ===== I. getIsolatedRanges and resolveIsolates
  const isoCases: [string, string, any[][][], number, number[]?][] = [
    ["rtl 4-10 on line 1", "one -שלום- two", [[[4, 10, "rtl"]]], 1],
    ["ltr on line 2", "first\nab cd ef", [[[9, 11, "ltr"]]], 2],
    ["auto hebrew", "ab אב cd", [[[2, 6, "auto"]]], 1],
    ["auto latin", "אב cd אב", [[[2, 6, "auto"]]], 1],
    ["auto neutral only", "ab 12 -- cd", [[[2, 9, "auto"]]], 1],
    ["auto astral (surrogates read as L)", "a \u{1E900}\u{1E901} b", [[[2, 6, "auto"]]], 1],
    ["auto arabic AL", "a سلام b", [[[2, 6, "auto"]]], 1],
    ["plain mark (bidiIsolate undefined)", "ab אב cd", [[[2, 6, "plain"]]], 1],
    ["nested ltr in rtl", "0123456789", [[[1, 9, "rtl"], [3, 6, "ltr"]]], 1],
    ["nested auto with inner first", "x (abc) אב y", [[[2, 11, "auto"], [2, 7, "ltr"]]], 1],
    ["auto whose text before inner is neutral and inner has latin", " - אאא - ", [[[0, 9, "auto"], [3, 6, "ltr"]]], 1],
    ["auto all text in inner", "אב", [[[0, 2, "auto"], [0, 2, "rtl"]]], 1],
    ["two sets, same direction adjacent", "abcdefgh", [[[1, 4, "rtl"]], [[4, 7, "rtl"]]], 1],
    ["one set, adjacent same direction", "abcdefgh", [[[1, 4, "rtl"], [4, 7, "rtl"]]], 1],
    ["adjacent different direction", "abcdefgh", [[[1, 4, "rtl"], [4, 7, "ltr"]]], 1],
    ["two sets overlapping", "abcdefgh", [[[1, 5, "rtl"]], [[3, 7, "ltr"]]], 1],
    ["range across lines clipped", "ab\ncd\nef", [[[1, 7, "rtl"]]], 2],
    ["empty line", "ab\n\ncd", [[[0, 6, "rtl"]]], 2],
    ["function source", "abcdef", [[[1, 3, "rtl"]]], 1, [0]],
    ["function and set sources", "abcdef", [[[1, 3, "rtl"]], [[3, 5, "ltr"]]], 1, [1]],
    ["empty set", "abc", [[]], 1],
    ["replace (point) decoration ignored", "abcd", [[[1, 3, "replace-rtl"]]], 1],
    ["replace point between isolates", "abcdef", [[[0, 2, "rtl"], [2, 3, "replace"], [3, 5, "rtl"]]], 1],
    ["rtl isolate across a replaced range", "abcdef", [[[0, 5, "rtl"], [2, 3, "replace"]]], 1],
    ["crlf line", "ab\r\ncd", [[[0, 2, "rtl"]]], 1],
    ["crlf second line", "ab\r\ncd", [[[3, 5, "rtl"]]], 2],
    ["lone cr second line", "ab\rcd ef", [[[3, 5, "rtl"]]], 2],
    ["u2028 inside the line", "ab cd ef", [[[2, 5, "auto"]]], 1],
    ["rtl after astral", "\u{1F600}ab שלום", [[[5, 9, "rtl"]]], 1],
    ["auto across astral then hebrew", "\u{1F600} אב", [[[0, 5, "auto"]]], 1],
    ["line 2 after an astral line", "\u{1F600}\u{1F600}\nab cd", [[[5, 7, "ltr"], [8, 10, "auto"]]], 2],
    ["auto with combining mark", "á אָ b", [[[1, 6, "auto"]]], 1],
    ["last line, isolate to the end", "x\nab אב", [[[5, 7, "rtl"]]], 2],
  ]
  for (const [name, doc, sets, line, fnSets] of isoCases) {
    F(["view.getIsolatedRanges.extension.B2", "view.getIsolatedRanges.extension.B3", "view.getIsolatedRanges.extension.B4",
      "view.resolveIsolates.extension.B1", "view.resolveIsolates.extension.B2", "view.bidiIsolatedRanges.extension.B1"], "isolates",
      [st("r", op("isolates.get", {doc, sets, line, ...(fnSets ? {fnSets} : {})}))], {r: $("r")}, {variant: name})
  }
  F(["view.getIsolatedRanges.extension.B1"], "isolatesNoFacet", [st("r", op("isolates.empty", {doc: "abc"}))], {r: $("r")})
  // seeded isolate sets over mixed lines
  {
    const chars = ["a", "b", " ", "1", "-", "א", "ש", "ب", "\u{1F600}", "(", "é"]
    const kinds = ["ltr", "rtl", "auto", "auto", "plain", "replace"]
    for (let s = 0; s < SEEDED / 2; s++) {
      let text = ""
      for (let i = 0, k = 6 + Math.floor(R() * 10); i < k; i++) text += chars[Math.floor(R() * chars.length)]
      const len = text.length, at = (x: number) => { while (x > 0 && x < len && /[\uDC00-\uDFFF]/.test(text[x])) x--; return x }
      const nsets = 1 + Math.floor(R() * 2), sets: any[][][] = []
      for (let j = 0; j < nsets; j++) {
        const rs: any[][] = []
        for (let i = 0, k = 1 + Math.floor(R() * 3); i < k; i++) {
          const f = at(Math.floor(R() * len)), t = at(Math.min(len, f + 1 + Math.floor(R() * (len - f))))
          if (t > f) rs.push([f, t, kinds[Math.floor(R() * kinds.length)]])
        }
        rs.sort((x, y) => x[0] - y[0] || y[1] - x[1])
        sets.push(rs)
      }
      F(["view.getIsolatedRanges.extension.B2", "view.getIsolatedRanges.extension.B3", "view.resolveIsolates.extension.B1",
        "view.resolveIsolates.extension.B2"], "isolatesSeeded",
        [st("r", op("isolates.get", {doc: text, sets, line: 1}))], {r: $("r")}, {seed: SEED, variant: "seeded " + s})
    }
  }

  // ===== F. the facets the chunk declares
  F(["view.perLineTextDirection.extension.B1"], "perLineTextDirection",
    [st("none", op("state.perLineTextDirection", {of: stateCreate()})),
     st("oneFalse", op("state.perLineTextDirection", {of: stateCreate(undefined, [op("ext.facet", {facet: "perLineTextDirection", value: false})])})),
     st("falseTrue", op("state.perLineTextDirection", {of: stateCreate(undefined, [op("ext.facet", {facet: "perLineTextDirection", value: false}), op("ext.facet", {facet: "perLineTextDirection", value: true})])})),
     st("trueFalse", op("state.perLineTextDirection", {of: stateCreate(undefined, [op("ext.facet", {facet: "perLineTextDirection", value: true}), op("ext.facet", {facet: "perLineTextDirection", value: false})])}))],
    {none: $("none"), oneFalse: $("oneFalse"), falseTrue: $("falseTrue"), trueFalse: $("trueFalse")})
  {
    const facets: [string, string][] = [["decorations", "view.decorations.extension.B1"], ["outerDecorations", "view.outerDecorations.extension.B1"],
      ["atomicRanges", "view.atomicRanges.extension.B1"], ["bidiIsolatedRanges", "view.bidiIsolatedRanges.extension.B1"],
      ["scrollMargins", "view.scrollMargins.extension.B1"], ["coveredMargins", "view.coveredMargins.extension.B1"],
      ["exceptionSink", "view.exceptionSink.extension.B1"], ["updateListener", "view.updateListener.extension.B1"],
      ["scrollHandler", "view.scrollHandler.extension.B1"]]
    const steps: any[] = [], out: any = {}
    for (const [f] of facets) {
      const set = f == "decorations" || f == "outerDecorations" || f == "bidiIsolatedRanges"
      steps.push(st(f + "1", set ? op("deco.set", {marks: [[0, 1, "a"]]}) : op("fn.const", {value: null})))
      steps.push(st(f + "2", op("fn.const", {value: set ? op("deco.set", {marks: [[1, 2, "b"]]}) : null})))
      steps.push(st(f + "3", op("fn.const", {value: null})))
      steps.push(st(f, op("state.facetIndexes", {of: stateCreate("abc", [op("ext.facet", {facet: f, value: $(f + "1")}), prec("high", op("ext.facet", {facet: f, value: $(f + "2")})),
        op("ext.facet", {facet: f, value: $(f + "3")}), op("ext.facet", {facet: f, value: $(f + "1")})]), facet: f, items: [$(f + "1"), $(f + "2"), $(f + "3")]})))
      out[f] = $(f)
    }
    F(facets.map(x => x[1]), "facetOrder", steps, out)
  }
  for (const [variant, doc, pos] of [["ascii", "abc\ndef", 5], ["astral", "a\u{1F600}c\n\u{1F600}ef", 7]] as [string, string, number][]) {
    F(["view.scrollHandler.extension.B1", "view.logException.B2"], "scrollHandler",
      [newLog(), op("page.capture", {log: $("log"), what: "onerror"}),
       ...mount(doc, [op("ext.scrollHandler", {log: $("log"), name: "h1", returns: "throw"}), op("ext.scrollHandler", {log: $("log"), name: "h2", returns: false}),
         op("ext.scrollHandler", {log: $("log"), name: "h3", returns: true}), op("ext.scrollHandler", {log: $("log"), name: "h4", returns: true})]),
       mark("--- scrollIntoView"), dispatch([rec({effects: op("effect.scrollIntoView", {pos})})]), tick(),
       mark("--- selection with scrollIntoView"), dispatch([{selection: {anchor: 1, head: pos}, scrollIntoView: true}]), tick(),
       st("log2", copy())],
      {log: $("log2")}, {variant})
  }

  // ===== M. getCoveredMargins
  F(["view.getCoveredMargins.extension.B1", "view.getCoveredMargins.extension.B2", "view.coveredMargins.extension.B1", "view.scrollMargins.extension.B1"], "coveredMargins",
    [...mount("", [op("ext.coveredMargins", {margins: {top: 5}}), op("ext.coveredMargins", {margins: null}), op("ext.scrollMargins", {margins: {top: 10, left: 3}}),
      op("ext.scrollMargins", {margins: null}), op("ext.scrollMargins", {margins: {bottom: 7, right: 2}}), op("ext.scrollMargins", {margins: {}}),
      op("ext.scrollMargins", {margins: {top: 0, left: -4, bottom: 2.5}})]),
     st("a", op("coveredMargins.get", {view: V()})), st("a2", op("coveredMargins.get", {view: V()})), op("view.destroy", {view: V()}),
     ...mount(op("repeat", {text: "line\n", count: 200}), [op("ext.theme", {spec: {"&": {height: "200px", width: "300px"}, ".cm-scroller": {overflow: "auto"}}}),
       op("ext.scrollMargins", {margins: {top: 10, left: 3, bottom: 7, right: 2}}), op("ext.coveredMargins", {margins: {left: 1, right: 2}})], "w"),
     op("page.editorPos", {top: 50, left: 20}), op("view.requestMeasure", {view: V("w")}), tick(),
     st("rect", op("view.scrollerRect", {view: V("w")})), st("b", op("coveredMargins.get", {view: V("w")})), st("win", op("page.window"))],
    {noScrollParent: $("a"), again: $("a2"), scrollParent: $("b"), scrollRect: $("rect"), window: $("win")})

  // ===== R. measure requests (editorview.ts measure, requestMeasure)
  {
    const m = (name: string, more: any) => op("measure.make", {log: $("log"), name, ...more})
    F(["view.EditorView.requestMeasure config MeasureRequest.read.B1", "view.EditorView.requestMeasure config MeasureRequest.write.B1",
      "view.EditorView.requestMeasure config MeasureRequest.key.B1", "view.logException.B1"], "measureRequests",
      [newLog(), ...mount("", [sink()]), st("kobj", op("object")),
       st("r1", m("r1", {read: "log", write: "log"})), st("k1", m("k1", {key: "k", read: "log", write: "log"})), st("k2", m("k2", {key: "k", read: "log", write: "log"})),
       st("o1", m("o1", {key: $("kobj"), read: "log"})), st("o2", m("o2", {key: op("object"), read: "log"})), st("o3", m("o3", {key: $("kobj"), read: "log", write: "log"})),
       st("bad", m("bad", {read: "throw", write: "log"})), st("badW", m("badW", {read: "log", write: "throw"})), st("noWrite", m("noWrite", {read: "log"})),
       st("nullKey", m("nullKey", {key: null, read: "log"})), st("nullKey2", m("nullKey2", {key: null, read: "log"})),
       st("num0", m("key 0", {key: 0, read: "log"})), st("num0b", m("key 0 second", {key: 0, read: "log", write: "log"})),
       ...["r1", "k1", "bad", "r1", "k2", "o1", "o2", "o3", "badW", "noWrite", "nullKey", "nullKey2", "num0", "num0b"].map(r => op("view.requestMeasure", {view: V(), request: $(r)})),
       mark("--- frame"), tick(), mark("--- end"), op("view.requestMeasure", {view: V(), request: $("r1")}), tick(), mark("--- r1 again"), st("log2", copy())],
      {log: $("log2")})
  }

  await b.close()
  console.log(`extension: ${n} fixtures`)
}

main().catch(e => { console.error(e); process.exit(1) })
