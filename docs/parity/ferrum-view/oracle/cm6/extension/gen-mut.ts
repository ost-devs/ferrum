// Survivor generator of chunk `extension` (ferrum-view): the fixtures the S4 survivor run (docs/parity/ferrum-view/
// cards/spec-auditor.md "extension, survivors (the pilot's second run)") wrote to tell apart T8's mutants that no
// earlier fixture killed (docs/parity/ferrum-view/raw/extension-mutants.jsonl, rows `survived`). It appends to
// docs/parity/ferrum-view/fixtures/extension.jsonl after gen-s4-2.ts's F0240 (fixtureWriter(path, false), ids from
// F0241); oracle/cm6/order.json runs it after gen-s4-2.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/extension/gen-mut.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added no op), run in the page of
// tools/cm6/browser.ts (linux), each program in a fresh document and realm. Case names start with "mut.", and each
// case's `note` names the mutant rows (ids of extension-mutants.jsonl) it tells apart.
//
// Seed: none: every case is fixed (no draw from rng); the cases are the inputs each surviving mutant's forced side
// changes.
// Count: 6 fixtures.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the views hold an empty document (no keymap result reads it);
//   single element / many: one binding, two bindings, one chord; a key binding and an `any` binding in each order;
//   equal and duplicate elements: a key code whose shift-table name equals its base-table name
//     (mirrors/marijn/w3c-keyname/index.js:99 copies the base name to every code the shift table lacks: 96-111 and
//     others); one prefix pressed twice in one program, each press storing a new record; a key named `_any`, the
//     name of the scope's slot for `any` bindings;
//   adjacent, overlapping, nested: two prefix timers pending at once, the earlier one's record already consumed;
//   boundaries: the earlier prefix timer firing at 4000 ms while the later one (stored at 2000 ms) is pending;
//   consumer and extreme values: a binding named "Ctrl-A" (the capital-letter form commands binds on mac:
//     mirrors/cm6/commands/src/commands.ts:1128 {key: "Alt-A", mac: "Ctrl-A"}) and one named
//     "Ctrl-undefined" (a key name no real key gives: the text JavaScript makes of an undefined name);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: a Cyrillic key name (U+0444) and a Latin one with an
//     umlaut (U+00E4) where the key-code tables give a Latin name; no result is a position (keymap results are
//     booleans, counts and log entries), so no astral variant;
//   100 times the typical size: not reached (a lookup is a table read; size adds nothing).
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"

const FIXTURES = "docs/parity/ferrum-view/fixtures/extension.jsonl"
const FIRST_ID = 241
const ITEM = "view.cm6.182"

// --- program builders (as in gen.ts)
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

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "extension"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = 0
  const F = (behaviors: string[], name: string, steps: any[], out: any, note: string) => {
    const input = {steps, out, case: name, note, engine}
    write(ITEM, behaviors, input, b.run(input), `F${String(FIRST_ID + n).padStart(4, "0")}`); n++
  }
  /** Steps pressing each key, a label in the log before each, and the out entries of their results. */
  const presses = (list: Press[]) => {
    const steps: any[] = [], out: any = {}
    list.forEach((p, i) => { steps.push(mark(p[0])); steps.push(st("r" + i, pressOp(p))); out[p[0]] = $("r" + i) })
    return {steps, out}
  }

  // ===== keymap.ts:260: the third lookup (shift table) runs only when Shift is held (mutants 289 `&&` R, 291 `&&` R,
  // 293 `&&` R: the decision read without `event.shiftKey`). Ctrl with the Cyrillic "ф" (keyCode 65): the first lookup
  // "Ctrl-ф" and the base-table lookup "Ctrl-a" find nothing. Without Shift no third lookup runs, so neither
  // "Ctrl-A" (shift[65]) nor "Ctrl-undefined" (the name an undefined shiftName would make) fires.
  {
    const pr = presses([["ф ctrl", "ф", 65, "c"]])
    F(["view.runHandlers.B8"], "mut.shiftLookup.noShift",
      [newLog(), ...mount("", [km([bind({key: "Ctrl-A", run: cmd("Ctrl-A")}), bind({key: "Ctrl-undefined", run: cmd("Ctrl-undefined")})])]),
       ...pr.steps, st("log2", copy())],
      {results: pr.out, log: $("log2")}, "mutants 289, 291, 293")
  }

  // ===== keymap.ts:260: the third lookup is skipped when the shift-table name equals the base-table name (mutants
  // 289 `&&` R, 290 `&&` L: the decision read without `shiftName != baseName`). keyCode 106 (numpad "*"): base "*",
  // shift "*" (w3c-keyname index.js:99). "ä" with Ctrl+Shift: the first lookup "Ctrl-ä" and the base lookup
  // "Shift-Ctrl-*" find nothing; the shift name "*" equals the base name, so "Ctrl-*" is not looked up. The second
  // press, "é" with keyCode 50 and Ctrl+Shift (shift "@" differs from base "2" and from "é"), takes the third lookup
  // and fires "Ctrl-@", for contrast.
  {
    const pr = presses([["ä ctrl shift, keyCode 106", "ä", 106, "cs"], ["é ctrl shift, keyCode 50", "é", 50, "cs"]])
    F(["view.runHandlers.B8"], "mut.shiftLookup.shiftEqualsBase",
      [newLog(), ...mount("", [km([bind({key: "Ctrl-*", run: cmd("Ctrl-*")}), bind({key: "Ctrl-@", run: cmd("Ctrl-@")})])]),
       ...pr.steps, st("log2", copy())],
      {results: pr.out, log: $("log2")}, "mutants 289, 290")
  }

  // ===== keymap.ts:180: a prefix's timer clears the stored prefix only when the slot still holds its own record
  // (mutant 198 `if` T: cleared whatever it holds). Ctrl-x at 0 ms stores record 1 (timer at 4000 ms); q at 1000 ms
  // consumes it; Ctrl-x at 2000 ms stores record 2 (timer at 6000 ms); at 4500 ms record 1's timer has run and left
  // record 2 in place, so Ctrl-s completes the chord "Ctrl-x Ctrl-s".
  {
    const steps: any[] = [newLog(), ...mount("", [km([bind({key: "Ctrl-x Ctrl-s", run: cmd("save")})])])]
    const out: any = {}
    const press = (p: Press, i: number) => { steps.push(mark(p[0])); steps.push(st("r" + i, pressOp(p))); out[p[0]] = $("r" + i) }
    press(["Ctrl-x at 0 ms", "x", 88, "c"], 0); steps.push(tick(1000))
    press(["q at 1000 ms (consumes the prefix)", "q", 81], 1); steps.push(tick(1000))
    press(["Ctrl-x at 2000 ms", "x", 88, "c"], 2); steps.push(tick(2500))
    press(["Ctrl-s at 4500 ms", "s", 83, "c"], 3)
    steps.push(st("log2", copy()))
    F(["view.buildKeymap.B7"], "mut.prefixTimer.ownRecordOnly", steps, {results: out, log: $("log2")}, "mutant 198")
  }

  // ===== keymap.ts:175: a prefix entry is made only when the scope holds no entry of that name (mutant 196 `if` T:
  // always made). The name `_any` is also the scope's slot for `any` bindings (keymap.ts:116-118, :199-201, :268).
  // afterAny: an `any` binding, then "_any x": the prefix "_any" finds the `_any` entry already there and keeps it,
  // so an unbound key (q) runs `any` and is not handled; x alone is not bound. beforeAny: "_any x", then `any`: the
  // `_any` slot is the prefix entry (store, then the `any` wrapper), so q is handled by store (a pending prefix
  // "_any"); the full entry "_any x" copied that slot's run list when it was made (keymap.ts:190), so its first
  // command is the same store, which returns true: x stores the prefix again and the chord's command never runs.
  // keyNamedAny: a binding whose key is "_any" makes the `_any` entry hold its
  // command, which runs for every key no other entry handles.
  {
    const pr = presses([["q", "q", 81], ["x", "x", 88]])
    F(["view.buildKeymap.B10"], "mut.anyName.prefixAfterAny",
      [newLog(), ...mount("", [km([bind({any: op("anyFn", {log: $("log"), name: "any"})}), bind({key: "_any x", run: cmd("_any x")})])]),
       ...pr.steps, st("log2", copy())],
      {results: pr.out, log: $("log2")}, "mutant 196")
  }
  {
    const pr = presses([["q", "q", 81], ["x", "x", 88]])
    F(["view.buildKeymap.B10"], "mut.anyName.prefixBeforeAny",
      [newLog(), ...mount("", [km([bind({key: "_any x", run: cmd("_any x")}), bind({any: op("anyFn", {log: $("log"), name: "any"})})])]),
       ...pr.steps, st("log2", copy())],
      {results: pr.out, log: $("log2")}, "contrast to mut.anyName.prefixAfterAny (the order of the two bindings)")
  }
  {
    const pr = presses([["q", "q", 81], ["Enter", "Enter", 13]])
    F(["view.buildKeymap.B10"], "mut.anyName.keyNamedAny",
      [newLog(), ...mount("", [km([bind({key: "_any", run: cmd("_any", {returns: false})})])]), ...pr.steps, st("log2", copy())],
      {results: pr.out, log: $("log2")}, "the `_any` slot filled by a key binding")
  }

  await b.close()
  console.log(`extension gen-mut: ${n} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + n - 1).padStart(4, "0")}`)
}

main().catch(e => { console.error(e); process.exit(1) })
