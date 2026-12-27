// Generator of chunk `input` (ferrum-view), S4 survivors, part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "input
// part 1, survivors: input.ts lines 104 to 316"): the cases that tell apart the forced outcomes of T8's mutants that
// no earlier fixture killed in InputState.runHandlers, InputState.keydown, InputState.update and computeHandlers
// (rows of docs/parity/ferrum-view/raw/input-mutants.jsonl named beside each section). It appends to
// docs/parity/ferrum-view/fixtures/input.jsonl after gen-fix-2.ts's F1067 (fixtureWriter(path, false), ids from
// F1068); oracle/cm6/order.json runs it after gen-fix-2.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-mut.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op; this part added page.rejections and
// page.keyboard, under "S4 survivors, input part 1"), run in the page of tools/cm6/browser.ts (linux unless the input
// names ios), each program in a fresh document and realm. Case names start with "R." (runHandlers), "K." (keydown),
// "U." (update) and "H." (computeHandlers).
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
// Cases: R.deferredGone (an event deferred during an update whose type leaves the handler table in that update; and,
// for contrast, one whose handler is replaced), K.escapeTimedHandled (Escape in a timed tab-focus mode, handled by a
// keymap binding), K.iosNotHeld (Meta-Enter and a plain "d" on iOS), K.iosKeyboard (Shift-Enter on iOS with the
// on-screen keyboard's visual viewport, by autocapitalize and viewport height), U.noTransaction (a measure whose
// geometry changed and a blur, both updates without a transaction, after a key), H.observerAbsent (an observer map
// holding undefined under a type).
// Variants: none. No output of these cases holds a position: they read handler logs, key codes, times, flags, the
// handler table's types and counts, and a modifier list; the documents are short ASCII texts the cases do not read.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a reconfiguration to the empty extension (R.deferredGone), an observer map whose one other entry is
//     undefined (H.observerAbsent);
//   single element / many: one handler and one observer of the deferred type; one key binding;
//   equal and duplicate elements: not applicable (no case passes one value twice);
//   adjacent, overlapping, nested: an event fired inside an update (nested in EditorView.update);
//   unsorted input: not applicable (events are sequential);
//   boundaries: the visual viewport at 509 and 510 of 600 px (the ratio's 0.85 limit, input.ts:282), a timed
//     tab-focus mode before its end;
//   consumer and extreme values: a keymap binding of Escape that returns true (as search's Escape does,
//     mirrors/cm6/search/src/search.ts closeSearchPanel), autocapitalize "on", "none", "words" and cm6's own "off";
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: not applicable (no position in any output);
//   100 times the typical size: not applicable (no case depends on the document's size).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1068
const DRY = !!process.env.DRY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-1.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"})
const copy = (log = "log") => op("copy", {of: $(log)})
const mark = (text: string, log = "log") => op("array.push", {of: $(log), value: op("label", {text})})
const rec = (o: any) => op("record", {of: o})
const mount = (doc: any, extensions: any[] = []) => [st("v", op("view.create", {doc, extensions})), adv(100)]
const read = (fields: string[]) => op("input.read", {view: V, fields})
const fire = (type: string, more: any = {}) => op("event.fire", {view: V, type, ...more})
const key = (type: string, keyCode: number, init: any = {}, define: any = {}) =>
  fire(type, {init: {bubbles: true, cancelable: true, ...init}, define: {keyCode, ...define}})
const handlers = (map: any, kind = "handlers", log = "log") => op("ext.handlers", {log: $(log), kind, map})
const observers = (map: any, log = "log") => handlers(map, "observers", log)
const dispatch = (...specs: any[]) => op("view.dispatch", {view: V, specs})
const tkey = (k: string, code: string, keyCode: number) => op("input.key", {key: k, code, keyCode})
const COUNT = 14

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engines: Record<string, any> = {linux: await b.stamp("linux"), ios: await b.stamp("ios")}
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const B = (...xs: string[]) => xs.map(x => "view." + x)
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-mut: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine: engines[extra.platform ?? "linux"]}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.note ?? "", JSON.stringify(r))))
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
    n++
  }

  // ===== R. an event deferred while the view updates (input.ts:112), whose type the same update takes out of the
  // handler table (updatePlugins runs the plugins' update before ensureHandlers, editorview.ts:406-407), so that
  // runHandlers finds no entry when the microtask runs (input.ts:117-118; rows 310). The contrast case replaces the
  // handler instead: the microtask runs the table of its own time.
  for (const [note, ext] of [["gone", []], ["replaced", op("list", {of: [handlers({z: {name: "z-new"}})]})]] as [string, any][])
    F(B("InputState.runHandlers.B1", "InputState.handleEvent.B4"), "R.deferredGone",
      [L(), st("errors", op("page.rejections")), st("comp", op("compartment.make")), st("T", op("effect.define")),
       ...mount("ab", [op("compartment.of", {comp: $("comp"), ext: op("list", {of: [handlers({z: {name: "z-old"}}), observers({z: {name: "z-obs"}})]})}),
         op("event.fireDuringUpdate", {when: $("T"), type: "z", log: $("log")})]),
       st("before", read(["handlerTypes"])),
       dispatch(rec({effects: op("list", {of: [op("effect.of", {type: $("T"), value: null}), op("effect.reconfigure", {comp: $("comp"), ext})]})})),
       mark("after-dispatch"), st("after", read(["handlerTypes"])), idle(), mark("after-microtask")],
      {log: $("log"), before: $("before"), after: $("after"), errors: $("errors")}, {note})

  // ===== K. keydown (input.ts:153, :171-173, :177-179; rows 337, 354, 364, 367, 369, 370)
  // a timed tab-focus mode and an Escape that a keymap binding handles: the built-in keydown handler, which re-sets
  // the mode to now + 2000 (input.ts:594), does not run
  F(B("InputState.keydown.B4"), "K.escapeTimedHandled",
    [L(), ...mount("", [op("ext.keymap", {log: $("log"), key: "Escape", name: "keymap-Escape", returns: true})]), op("view.focus", {view: V}), idle(), adv(100),
     op("view.setTabFocusMode", {view: V, to: 2000}), st("before", read(["tabFocusMode"])), adv(30), tkey("Escape", "Escape", 27),
     st("after", read(["tabFocusMode", "lastKeyCode"]))],
    {log: $("log"), before: $("before"), after: $("after")})
  // keys the iOS branch does not hold: Meta-Enter (input.ts:171 !event.metaKey) and "d" without Ctrl (input.ts:173)
  const kd = {keydown: {name: "kd", show: ["keyCode", "mods", "synthetic", "at"]}, keyup: {name: "ku", show: ["keyCode", "synthetic"]}}
  for (const [note, code, k, init] of [["metaEnter", 13, "Enter", {metaKey: true}], ["plainD", 68, "d", {}]] as [string, number, string, any][])
    F(B("InputState.keydown.B6"), "K.iosNotHeld",
      [L(), ...mount("abc", [handlers(kd)]), key("keydown", code, {key: k, ...init}), st("atOnce", copy()), st("pending", read(["pendingIOSKey"])),
       adv(50), st("at50", copy())],
      {atOnce: $("atOnce"), pending: $("pending"), at50: $("at50")}, {platform: "ios", note})
  // Shift-Enter held on iOS while the visual viewport is that of an open on-screen keyboard (page.keyboard; the
  // layout viewport stays 600 px high): Shift is dropped when autocapitalize is neither "off" nor "none" and
  // height * scale / clientHeight < 0.85 (input.ts:177-179, :280-283)
  for (const [autocap, height] of [["on", 300], ["on", 509], ["on", 510], [null, 300], ["none", 300], ["words", 300]] as [string | null, number][])
    F(B("InputState.keydown.B6"), "K.iosKeyboard",
      [L(), ...mount("abc", [handlers(kd), ...(autocap ? [op("ext.contentAttributes", {attrs: {autocapitalize: autocap}})] : [])]),
       st("autocapitalize", op("view.attr", {view: V, name: "autocapitalize"})), op("page.keyboard", {height}), st("visual", op("page.viewportRead")),
       key("keydown", 13, {key: "Enter", shiftKey: true}), st("atOnce", copy()), st("pending", read(["pendingIOSKey"])), adv(50), st("at50", copy())],
      {autocapitalize: $("autocapitalize"), visual: $("visual"), atOnce: $("atOnce"), pending: $("pending"), at50: $("at50")},
      {platform: "ios", note: "autocapitalize " + (autocap ?? "cm6's own") + ", visual viewport " + height + " px"})

  // ===== U. updates without a transaction that reach InputState.update (input.ts:255; row 412): a measure whose
  // geometry changed (the editor's parent narrowed) and a blur with no focusChangeEffect, after a key that set
  // lastKeyCode and, through the built-in keydown handler, lastSelectionTime
  for (const note of ["measure", "blur"])
    F(B("InputState.update.B4"), "U.noTransaction",
      [L(), ...mount("abc", [op("ext.updateListener", {log: $("log"), name: "L", show: ["tr", "focusChanged"]})]), op("view.focus", {view: V}), idle(), adv(100),
       tkey("F9", "F9", 120), st("before", read(["lastKeyCode", "lastKeyTime", "lastSelectionTime"])), mark("-- " + note),
       ...(note == "measure" ? [op("page.style", {prop: "width", value: "300px"}), op("view.requestMeasure", {view: V}), adv(20)]
         : [op("view.blur", {view: V}), idle(), adv(20)]),
       st("after", read(["lastKeyCode", "lastKeyTime", "lastSelectionTime"]))],
      {log: $("log"), before: $("before"), after: $("after")}, {note})

  // ===== H. an observer map holding undefined under a type (input.ts:315-316; row 434)
  F(B("computeHandlers.B3"), "H.observerAbsent",
    [L(), ...mount("ab", [op("ext.exceptionSink", {log: $("log")}), observers({x: {absent: true}, y: {name: "o-y"}})]),
     st("table", read(["handlerTypes", "handlerCounts"])), fire("x"), fire("y")],
    {log: $("log"), table: $("table")})

  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-mut: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
