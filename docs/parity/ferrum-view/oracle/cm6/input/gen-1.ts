// Generator of chunk `input` (ferrum-view), part 1: the fixtures of docs/parity/ferrum-view/fixtures/input.jsonl for
// the behaviors of input.ts lines 1 to 335 and 871 to 1026, rectangular-selection.ts and dropcursor.ts (the card
// docs/parity/ferrum-view/cards/spec-auditor.md "input (b), part 1"). gen-2.ts and gen-3.ts append after it.
// Run from the repository root (oracle/cm6/order.json names it; tools/spec_check.py runs it in a scratch copy):
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-1.ts
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts
// (linux unless the input says mac), each program in a fresh document and realm; the output is what the page gives
// for that input. The inputs are those the (a) run's page probes reached (probe-page-events.ts, probe-page-focus.ts,
// probe-page-dropcursor.ts, probe-page-rect.ts under docs/parity/ferrum-view/oracle/cm6/input/), written as programs,
// with trusted input (input.key, input.compose, input.text, input.mouse, input.touch) where the page has an op for the
// event and untrusted events (event.fire) where it has none (drag, a focus event without a focus change, `synthetic`
// keys, an event fired during an update) or where the trusted op does not give the same output at every run (wheel).
// A trusted mouse point is data of the input: this generator takes it from cm6's own coordinates (view.pointInLine) in
// a run of the same document that it does not record (`measure`).
//
// Seed: 20261221 (rng of @harness/lib). Cases: the fixed cases below (sections E, K, M, D, S, F, C, DC, R, X, Z) and 20
// seeded rectangle cases (section RR): 12 column-mode drags over random documents (tabs, astral and CJK characters,
// combining marks, empty lines, tab sizes 2, 4 and 8) and 8 offset-mode drags over lines of random length around the
// 2000-unit limit (view.imp.011: lines shorter and longer than the far offset).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the empty document, a handler table with no entry for a type, focusChangeEffect with no entry and
//     with every entry null, a drop position null, a rectangle with no range (the start selection returned);
//   single element: one handler, one observer, one rectangle line; many: three handlers and two observers of one type
//     in precedence order, four ranges deleted at a composition start, rectangles over five lines, 20 seeded drags;
//   equal and duplicate elements, the same object reused: dropCursor() twice in one configuration, the same drop
//     position set twice (no dispatch), the same crosshair state set twice (no update), a drag of zero width;
//   adjacent, overlapping, nested: a dragleave between two lines of the content, rectangle ranges merged by
//     EditorSelection.create, a multiple-selection rectangle overlapping the start selection; unsorted input: drags
//     upward and right to left, a backward selection range at a composition start;
//   boundaries: the timed tab-focus mode 1999, 2000 and 2001 ms after it was set, a point below the last line, a point
//     at and past a line's end, an empty line, offsets 2000 and 2001 of a line (MaxOff), a drop position outside the
//     viewport, a drop position cleared between the measure request and its frame, the editor hidden so that the
//     viewport's first position has no rectangle, the 50 ms composition check and the 10 ms focus check before and after their time;
//   consumer and extreme values: basic-setup's dropCursor(), rectangularSelection() and crosshairCursor() with no
//     options (mirrors/cm6/basic-setup/src/codemirror.ts:57, :64, :65), keymap's handler at default precedence, every
//     modifier code (16, 17, 18, 20, 91, 92, 224, 225) and 93, tab sizes 2, 4, 8, a CSS scale of 2;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the routing, keydown, focus and composition cases run again
//     with an astral character, a CRLF break and a combining mark appended (section Z, variant "mixed"); every case
//     whose output holds a position runs in an ASCII
//     document and in variants with astral characters, CRLF line breaks and combining marks (the rectangle cases), CJK
//     (16 px) characters in the rectangle and drop-cursor cases; lone CR (a line break of cm6's default separator) and U+2028
//     (not one: the line stays whole) in the composition start;
//   100 times the typical size: 2000-line documents for the drop cursor far outside the viewport, lines of 2050 and
//     2100 units for the offset mode.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const SEED = 20261221
const R = rng(SEED)
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders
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
const lt = (v: any) => op("let", {value: v})
const mount = (doc: any, extensions: any[] = [], selection?: any) =>
  [st("v", op("view.create", {doc, extensions, ...(selection !== undefined ? {selection} : {})})), adv(100)]
const read = (fields: string[]) => op("input.read", {view: V, fields})
const set = (field: string, value: any) => op("input.set", {view: V, field, value})
const fire = (type: string, more: any = {}) => op("event.fire", {view: V, type, ...more})
const key = (type: string, keyCode: number, init: any = {}, define: any = {}) =>
  fire(type, {init: {bubbles: true, cancelable: true, ...init}, define: {keyCode, ...define}})
const handlers = (map: any, kind = "handlers", log = "log") => op("ext.handlers", {log: $(log), kind, map})
const observers = (map: any, log = "log") => handlers(map, "observers", log)
const prec = (level: string, ext: any) => op("ext.prec", {level, ext})
const dispatch = (...specs: any[]) => op("view.dispatch", {view: V, specs})
const listener = (show: string[], more: any = {}, log = "log") => op("ext.updateListener", {log: $(log), name: "L", show, ...more})
const tkey = (key: string, code: string, keyCode: number, more: any = {}) => op("input.key", {key, code, keyCode, ...more})
const item = (of: any, index: any) => op("item", {of, index})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engine = await b.stamp("linux"), engineMac = await b.stamp("mac")
  const write = fixtureWriter(FIXTURES)
  const B = (...xs: string[]) => xs.map(x => "view." + x)
  /** One fixture: a program of `steps` and the `out` template. */
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine: extra.platform == "mac" ? engineMac : engine}
    made.push({behaviors, name, steps, out, extra})
    write(ITEM[behaviors[0]], behaviors, input, b.run(input))
  }
  /** Every program F wrote, for section Z's mixed-text runs. */
  const made: {behaviors: string[], name: string, steps: any[], out: any, extra: any}[] = []
  /** Run a program that is not recorded (the coordinates a trusted point aims at). */
  const measure = async (steps: any[], out: any, platform?: string) => {
    const r: any = await b.run({steps, out, ...(platform ? {platform} : {})})
    if (!r.ok) throw new Error("measure: " + JSON.stringify(r))
    return r.ok
  }

  // ===== E. routing: handleEvent, runHandlers, computeHandlers, bindHandler (input.ts:109-123, :288-322)
  F(B("computeHandlers.B1", "computeHandlers.B3", "computeHandlers.B4", "InputState.runHandlers.B2", "InputState.runHandlers.B4", "InputState.handleEvent.B5"), "E.order",
    [L(), ...mount("", [handlers({x: {name: "x-a"}, keydown: {name: "kd-a"}}), handlers({x: {name: "x-b"}, y: {absent: true}}),
      prec("high", handlers({x: {name: "x-c"}})), observers({x: {name: "x-obs1", returns: true}}), prec("lowest", observers({x: {name: "x-obs0"}}))]),
     st("dp", fire("x", {init: {cancelable: true}})), st("t", read(["handlerTypes", "handlerCounts"]))],
    {log: $("log"), defaultPrevented: $("dp"), table: $("t")})
  for (const [name, r] of [["true", true], ["one", 1], ["string", "s"], ["false", false], ["undefined", undefined], ["zero", 0]] as [string, any][])
    F(B("InputState.runHandlers.B4"), "E.stop",
      [L(), ...mount("", [handlers({x: {name: "x-a", ...(r === undefined ? {} : {returns: r})}}), handlers({x: {name: "x-b"}})]),
       st("dp", fire("x", {init: {cancelable: true}})), mark("-- not cancelable"), st("dp2", fire("x", {init: {cancelable: false}}))],
      {log: $("log"), cancelable: $("dp"), nonCancelable: $("dp2")}, {note: "the first handler returns " + name})
  for (const bubbles of [false, true])
    F(B(...(bubbles ? ["InputState.handleEvent.B1"] : ["InputState.runHandlers.B3"])), "E.prevented",
      [L(), ...mount("", [handlers({x: {name: "x-a"}}), observers({x: {name: "x-obs"}})]), op("page.preventCapture", {type: "x"}),
       st("dp", fire("x", {init: {cancelable: true, bubbles}}))], {log: $("log"), defaultPrevented: $("dp")}, {note: bubbles ? "bubbles" : "does not bubble"})
  F(B("bindHandler.B2"), "E.throw",
    [L(), ...mount("", [op("ext.exceptionSink", {log: $("log")}), observers({x: {name: "obs-throw", throws: true}}), observers({x: {name: "obs2"}}),
      handlers({x: {name: "h-throw", throws: true, returns: true}}), handlers({x: {name: "h2"}})]),
     st("dp", fire("x", {init: {cancelable: true}}))], {log: $("log"), defaultPrevented: $("dp")})
  F(B("bindHandler.B1", "bindHandler.B3", "computeHandlers.B2"), "E.this",
    [L(), st("crash", op("effect.define")),
     ...mount("", [op("plugin.handlers", {log: $("log"), name: "P", types: ["x"], crash: $("crash")}), op("ext.exceptionSink", {log: $("log")})]),
     fire("x"), mark("-- the plugin's update throws"), dispatch(rec({effects: op("effect.of", {type: $("crash"), value: null})})), fire("x"),
     mark("-- a reconfiguration"), dispatch(rec({effects: op("effect.appendConfig", {ext: handlers({y: {name: "y"}})})})), fire("x")],
    {log: $("log")})
  F(B("InputState.runHandlers.B1", "computeHandlers.B2"), "E.dynamic",
    [L(), st("comp", op("compartment.make")),
     ...mount("", [handlers({x: {name: "x-a"}}), op("compartment.of", {comp: $("comp"), ext: handlers({x: {name: "x-b"}, z: {name: "z"}})})]),
     fire("x"), st("before", read(["handlerTypes"])), mark("-- reconfigured"),
     dispatch(rec({effects: op("list", {of: [op("effect.reconfigure", {comp: $("comp"), ext: []}), op("effect.appendConfig", {ext: handlers({y: {name: "y-c"}})})]})})),
     fire("x"), fire("y"), fire("z"), st("after", read(["handlerTypes"]))], {log: $("log"), before: $("before"), after: $("after")})
  F(B("InputState.handleEvent.B4"), "E.deferred",
    [L(), st("fireNow", op("effect.define")),
     ...mount("", [op("event.fireDuringUpdate", {when: $("fireNow"), type: "x", log: $("log")}),
      handlers({x: {name: "handler", show: ["doc", "updateState"]}}), observers({x: {name: "observer"}})]),
     dispatch(rec({changes: {from: 0, insert: "Q"}, effects: op("effect.of", {type: $("fireNow"), value: null})})), mark("after-dispatch"),
     idle(), mark("after-microtask")], {log: $("log")})
  for (const composing of [-1, 0, 1, 3])
    F(B("InputState.handleEvent.B2", "InputState.ignoreDuringComposition.B1", "InputState.ignoreDuringComposition.B2"), "E.composing",
      [L(), ...mount("", [handlers({keydown: {name: "h"}, keyup: {name: "h"}, keypress: {name: "h"}, x: {name: "h"}}),
        observers({keydown: {name: "o"}, keyup: {name: "o"}, keypress: {name: "o"}, x: {name: "o"}})]),
       set("composing", composing), key("keyup", 65), key("keypress", 65), fire("x"), mark("-- synthetic keyup"),
       key("keyup", 65, {}, {synthetic: true}), mark("-- keydown, isComposing true"), key("keydown", 65, {isComposing: true}),
       st("after", read(["composing", "lastKeyCode"]))], {log: $("log"), after: $("after")}, {note: "composing " + composing})
  // a trusted composition: compositionstart, compositionupdate and the DOM change make composing 1; a trusted key then
  F(B("InputState.handleEvent.B2", "InputState.ignoreDuringComposition.B2"), "E.composingTrusted",
    [L(), ...mount("ab", [handlers({keydown: {name: "h"}, keyup: {name: "h"}}), observers({keydown: {name: "o"}, keyup: {name: "o"}})]),
     op("view.focus", {view: V}), op("input.compose", {text: "x", start: 1, end: 1}), st("during", read(["composing", "lastKeyCode"])),
     tkey("a", "KeyA", 65), st("after", read(["composing", "lastKeyCode"])), st("doc", op("view.doc", {view: V}))],
    {log: $("log"), during: $("during"), after: $("after"), doc: $("doc")})

  // ===== K. keydown bookkeeping and tab-focus mode (input.ts:144-155, :592-596)
  F(B("InputState.keydown.B1", "computeHandlers.B5"), "K.bookkeeping",
    [L(), ...mount("", [handlers({keydown: {name: "h", returns: true, show: ["keyState"]}})]), op("view.focus", {view: V}), idle(), adv(250),
     st("t", op("clock.now")), tkey("a", "KeyA", 65), st("after", read(["lastKeyCode", "lastKeyTime", "lastSelectionOrigin", "lastSelectionTime"]))],
    {log: $("log"), now: $("t"), after: $("after")})
  F(B("InputState.update.B4", "InputState.setSelectionOrigin.B1"), "K.update",
    [L(), ...mount("", [listener(["tr", "userEvent"])]), op("view.focus", {view: V}), idle(), mark("-- key F9"), adv(50), tkey("F9", "F9", 120),
     st("before", read(["lastKeyCode", "lastKeyTime", "lastSelectionTime"])), op("view.update", {view: V}),
     st("afterEmpty", read(["lastKeyCode", "lastKeyTime", "lastSelectionTime"])), dispatch({selection: {anchor: 0}}),
     st("afterTransaction", read(["lastKeyCode", "lastKeyTime", "lastSelectionTime"]))],
    {log: $("log"), before: $("before"), afterEmpty: $("afterEmpty"), afterTransaction: $("afterTransaction")})
  F(B("InputState.setSelectionOrigin.B1", "InputState.keydown.B4"), "K.builtin",
    [...mount("", []), op("view.focus", {view: V}), idle(), adv(150), tkey("F9", "F9", 120),
     st("plain", read(["lastSelectionOrigin", "lastSelectionTime", "tabFocusMode"])), adv(30), st("t1", op("clock.now")), tkey("Escape", "Escape", 27),
     st("escape", read(["tabFocusMode"])), op("view.setTabFocusMode", {view: V, to: true}), tkey("Escape", "Escape", 27),
     st("escapeWhenOn", read(["tabFocusMode"]))],
    {plain: $("plain"), escapeAt: $("t1"), escape: $("escape"), escapeWhenOn: $("escapeWhenOn")})
  F(B("computeHandlers.B5"), "K.escapeHandledByKeymap",
    [L(), ...mount("", [op("ext.keymap", {log: $("log"), key: "Escape", name: "keymap-Escape", returns: true})]), op("view.focus", {view: V}), idle(),
     tkey("Escape", "Escape", 27), st("after", read(["tabFocusMode", "lastSelectionOrigin"]))], {log: $("log"), after: $("after")})
  // tab-focus mode with trusted keys: the Tab the editor lets through is not prevented, so the browser's focus
  // navigation takes it (whether the focus has left the editor by the next step varied between runs: not recorded)
  const tabCase = (mode: any, k: [string, string, number], ms: number, note: string, bs: string[]) =>
    F(B(...bs), "K.tab",
      [L(), ...mount("", [handlers({keydown: {name: "h"}}), observers({keydown: {name: "o"}}),
        op("ext.keymap", {log: $("log"), key: "Tab", name: "keymap-Tab", returns: true})]), op("view.focus", {view: V}), idle(),
       ...(mode == "set2000" ? [op("view.setTabFocusMode", {view: V, to: 2000})] : mode === 0 ? [op("view.setTabFocusMode", {view: V, to: true})] : []),
       st("before", read(["tabFocusMode"])), st("seen", op("page.watchDefault", {type: "keydown"})), adv(ms), st("t", op("clock.now")), tkey(...k),
       st("after", read(["tabFocusMode", "lastKeyCode"]))],
      {log: $("log"), before: $("before"), now: $("t"), after: $("after"), keydownPrevented: $("seen")}, {note})
  const TAB: [string, string, number] = ["Tab", "Tab", 9], KA: [string, string, number] = ["F9", "F9", 120]  // a key that inserts nothing
  tabCase(-1, TAB, 0, "off", ["InputState.keydown.B3", "InputState.handleEvent.B3"])
  tabCase(0, TAB, 0, "permanent", ["InputState.keydown.B3", "InputState.handleEvent.B3"])
  tabCase("set2000", TAB, 1999, "timed, 1999 ms", ["InputState.keydown.B3", "InputState.handleEvent.B3"])
  tabCase("set2000", TAB, 2000, "timed, 2000 ms (the end time)", ["InputState.keydown.B3", "InputState.handleEvent.B3"])
  tabCase("set2000", TAB, 2001, "timed, 2001 ms", ["InputState.keydown.B3", "InputState.keydown.B4"])
  tabCase("set2000", KA, 0, "timed, another key", ["InputState.keydown.B4"])
  tabCase("set2000", ["Escape", "Escape", 27], 0, "timed, Escape", ["InputState.keydown.B4"])
  tabCase(0, KA, 0, "permanent, another key", ["InputState.keydown.B4"])
  tabCase("set2000", KA, 3000, "timed and expired, another key", ["InputState.keydown.B4"])
  // the modifier codes, by untrusted key events (a trusted key carries its own code; 224 and 225 are Firefox's)
  for (const code of [16, 17, 18, 20, 91, 92, 224, 225, 93])
    F(B("modifierCodes.B1", "InputState.keydown.B4"), "K.modifier",
      [...mount("", []), op("view.setTabFocusMode", {view: V, to: 2000}), st("before", read(["tabFocusMode"])), key("keydown", code),
       st("after", read(["tabFocusMode"]))], {before: $("before"), after: $("after")}, {note: "keyCode " + code})
  for (const [name, composing, isComposing] of [["started-false", 0, false], ["counted-false", 2, false], ["started-true", 0, true], ["none-false", -1, false]] as [string, number, boolean][])
    F(B("InputState.keydown.B2", "compositionEnd.B2"), "K.compose",
      [L(), ...mount("", [handlers({keydown: {name: "h"}})]), set("composing", composing), set("compositionFirstChange", composing >= 0 ? true : null),
       adv(20), st("t", op("clock.now")), key("keydown", 65, {isComposing}),
       st("after", read(["composing", "compositionFirstChange", "compositionEndedAt", "compositionPendingKey", "compositionPendingChange"]))],
      {log: $("log"), now: $("t"), after: $("after")}, {note: name})

  // ===== M, D, S. mouse gestures, dragged content, the initial state (input.ts:14-101, :246-262)
  F(B("InputState.startMouseSelection.B1", "InputState.update.B2", "InputState.destroy.B1"), "M.start",
    [L(), ...mount("", []), st("a", op("input.gesture", {log: $("log"), name: "A"})), st("b", op("input.gesture", {log: $("log"), name: "B"})),
     op("input.startMouseSelection", {view: V, gesture: $("a")}), op("input.startMouseSelection", {view: V, gesture: $("b")}),
     st("active", read(["mouseSelection"])), mark("-- a document change"), dispatch({changes: {from: 0, insert: "z"}}),
     mark("-- an update without transactions"), op("view.update", {view: V}), mark("-- destroy"), op("view.destroy", {view: V})],
    {log: $("log"), active: $("active")})
  {
    const p = await measure([...mount("abc def"), st("p", op("view.pointAt", {view: V, pos: 2}))], {p: $("p")})
    F(B("InputState.destroy.B1", "InputState.startMouseSelection.B1"), "M.trusted",
      [...mount("abc def"), op("input.mouse", {type: "mousePressed", x: p.p.clientX, y: p.p.clientY, button: "left", clickCount: 1}),
       st("pressed", read(["mouseSelection"])), op("input.mouse", {type: "mouseReleased", x: p.p.clientX, y: p.p.clientY, button: "left", clickCount: 1}),
       st("released", read(["mouseSelection"]))], {pressed: $("pressed"), released: $("released")})
  }
  for (const [variant, doc, d] of [["ascii", "abcdef", 3], ["astral", "\u{1D400}cdef", 2], ["crlf", "ab\r\ncdef", 3], ["cluster", "e\u0301cdef", 3]] as [string, string, number][])
    F(B("InputState.update.B3"), "D.dragged",
      [...mount(doc, []), set("draggedContent", [2, 4]), dispatch({changes: {from: 0, insert: "XY"}}), st("a", read(["draggedContent"])),
       dispatch({changes: {from: d, to: d + 2}}), st("b", read(["draggedContent"])), dispatch({selection: {anchor: 1}}), st("c", read(["draggedContent"])),
       st("doc", op("view.doc", {view: V}))], {afterInsertBefore: $("a"), afterDeleteInside: $("b"), afterSelectionOnly: $("c"), doc: $("doc")}, {variant})
  F(B("InputState.B1", "InputState.constructor.B1"), "S.initial",
    [...mount("ab", []), st("s", read(["lastKeyCode", "lastKeyTime", "touchActive", "lastTouchTime", "lastTouchX", "lastTouchY", "lastFocusTime",
      "lastWheelEvent", "tabFocusMode", "lastSelectionOrigin", "lastSelectionTime", "composing", "compositionFirstChange", "compositionEndedAt",
      "compositionPendingKey", "compositionPendingChange", "mouseSelection", "draggedContent", "notifiedFocused", "contentOffset", "editContext"])),
     st("focus", op("view.hasFocus", {view: V}))], {state: $("s"), hasFocus: $("focus")})
  // the wheel and touch fields (observers.wheel, observers.touchstart: part 2's units); the wheel event is untrusted
  // (cm6's observer reads no isTrusted): the trusted input.wheel reached cm6 in 1 of 8 runs of this program in the
  // trial of 2026-12-24, so its output is not reproducible; the touch events are trusted (input.touch, 8 of 8)
  F(B("InputState.B1"), "S.wheelTouch",
    [op("page.style", {prop: "overflow", value: "auto"}), ...mount(op("lines", {count: 200}), []), st("t", op("clock.now")),
     fire("wheel", {class: "WheelEvent", init: {bubbles: true, cancelable: true, deltaY: 120}}), st("w", read(["lastWheelEvent"])), adv(30),
     op("input.touch", {type: "start", points: [{x: 60, y: 30}]}), st("t1", read(["touchActive", "lastTouchTime", "lastTouchX", "lastTouchY"])),
     op("input.touch", {type: "end"}), st("t2", read(["touchActive", "lastTouchTime"]))],
    {now: $("t"), wheel: $("w"), touching: $("t1"), touchEnded: $("t2")})

  // ===== F. focus changes (input.ts:871-906)
  const FOCUS_SHOW = ["at", "tr", "effects", "focusAnn", "focusChanged", "hasFocus"]
  const effs = (eff: any) => [op("ext.focusChangeEffect", {effect: eff, name: "A"}), op("ext.focusChangeEffect", {effect: eff, name: "N", returnsNull: true}),
    op("ext.focusChangeEffect", {effect: eff, name: "B", showDoc: true})]
  const phases = (pfx: string, act: any[]) => [mark("-- " + pfx), st(pfx + "T", op("clock.now")), ...act, st(pfx + "Sync", read(["notifiedFocused", "lastFocusTime"])), mark(pfx + ": sync"), idle(), mark(pfx + ": microtasks"),
    adv(9), mark(pfx + ": 9 ms"), adv(1), mark(pfx + ": 10 ms"), adv(50), mark(pfx + ": 60 ms"),
    st(pfx + "S", read(["notifiedFocused", "lastFocusTime"]))]
  F(B("observers.focus.B1", "updateForFocusChange.B1"), "F.synthetic",
    [L(), st("eff", op("effect.define")), ...mount("ab", [listener(FOCUS_SHOW, {effect: $("eff")}), ...effs($("eff"))]),
     ...phases("focus", [fire("focus", {class: "FocusEvent"})]), ...phases("blur", [fire("blur", {class: "FocusEvent"})])],
    {log: $("log"), focusAt: $("focusT"), focusSync: $("focusSync"), focusState: $("focusS"), blurAt: $("blurT"), blurSync: $("blurSync"), blurState: $("blurS")})
  F(B("focusChangeTransaction.B1", "updateForFocusChange.B2", "observers.blur.B1", "isFocusChange.B1", "observers.focus.B1"), "F.effects",
    [L(), st("eff", op("effect.define")), ...mount("ab", [listener(FOCUS_SHOW, {effect: $("eff")}), ...effs($("eff"))]),
     ...phases("focus", [op("view.focus", {view: V})]), ...phases("blur", [op("view.blur", {view: V})])],
    {log: $("log"), focusAt: $("focusT"), focusSync: $("focusSync"), focusState: $("focusS"), blurAt: $("blurT"), blurSync: $("blurSync"), blurState: $("blurS")})
  F(B("focusChangeTransaction.B2", "updateForFocusChange.B2"), "F.none",
    [L(), ...mount("ab", [listener(FOCUS_SHOW.filter(f => f != "effects"))]), ...phases("focus", [op("view.focus", {view: V})]), ...phases("blur", [op("view.blur", {view: V})])],
    {log: $("log"), focusAt: $("focusT"), focusSync: $("focusSync"), focusState: $("focusS"), blurAt: $("blurT"), blurSync: $("blurSync"), blurState: $("blurS")})
  F(B("focusChangeTransaction.B2", "updateForFocusChange.B2"), "F.allNull",
    [L(), st("eff", op("effect.define")), ...mount("ab", [listener(FOCUS_SHOW, {effect: $("eff")}), op("ext.focusChangeEffect", {effect: $("eff"), name: "N", returnsNull: true})]),
     ...phases("focus", [op("view.focus", {view: V})])], {log: $("log"), focusAt: $("focusT"), focusSync: $("focusSync"), focusState: $("focusS")})
  F(B("updateForFocusChange.B1"), "F.updateFirst",
    [L(), st("eff", op("effect.define")), ...mount("ab", [listener(FOCUS_SHOW, {effect: $("eff")}), ...effs($("eff"))]),
     ...phases("focus", [op("view.focus", {view: V}), dispatch({selection: {anchor: 1}})])],
    {log: $("log"), focusAt: $("focusT"), focusSync: $("focusSync"), focusState: $("focusS")})

  // ===== C. composition start, update and end on the DOM path (input.ts:908-948)
  const comp = (type: string) => fire(type, {class: "CompositionEvent", init: {bubbles: true, data: ""}})
  const cstate = () => op("block", {steps: [st("i", read(["composing", "compositionFirstChange", "compositionEndedAt", "compositionPendingKey",
    "compositionPendingChange", "editContext"])), st("d", op("view.doc", {view: V})), st("s", op("view.selection", {view: V})), st("c", op("view.composing", {view: V})),
    st("r", op("record", {of: {input: $("i"), doc: $("d"), selection: $("s"), view: $("c")}}))], result: "r"})
  const SEL = (ranges: number[][], main = 0) => op("selection.make", {ranges, main})
  const allMulti = op("ext.allowMultiple")
  const C_START: [string, string, any, any[], string[]][] = [
    ["empty", "ab\ncd", SEL([[1, 1]]), [], ["observers.compositionstart.B3", "observers.compositionstart.B4"]],
    ["oneLine", "ab\ncd", SEL([[0, 2]]), [], ["observers.compositionstart.B4"]],
    ["twoLines", "ab\ncd", SEL([[1, 4]]), [], ["observers.compositionstart.B4", "observers.compositionstart.B3", "observers.compositionstart.B2"]],
    ["toNextLineStart", "ab\ncd", SEL([[0, 3]]), [], ["observers.compositionstart.B4"]],
    ["backward", "ab\ncd", SEL([[4, 1]]), [], ["observers.compositionstart.B4"]],
    ["multi", "ab\ncd\nef\ngh", SEL([[1, 4], [7, 7], [7, 8], [9, 11]]), [], ["observers.compositionstart.B4"]],
    ["mainOneLineOtherMulti", "ab\ncd\nef", SEL([[0, 1], [3, 7]]), [], ["observers.compositionstart.B4"]],
    ["readOnly", "ab\ncd", SEL([[1, 4]]), [op("ext.readOnly")], ["observers.compositionstart.B4"]],
    ["notEditable", "ab\ncd", SEL([[1, 4]]), [op("ext.editable", {value: false})], ["observers.compositionstart.B4"]],
    ["foldedBreak", "ab\ncd", SEL([[0, 5]]), [op("ext.replace", {from: 1, to: 4})], ["observers.compositionstart.B4"]],
    ["astral", "\u{1D400}\n\u{1D401}x", SEL([[0, 5]]), [], ["observers.compositionstart.B4"]],
    ["astralOneLine", "\u{1D400}\n\u{1D401}x", SEL([[3, 6]]), [], ["observers.compositionstart.B4"]],
    ["crlf", "ab\r\ncd", SEL([[1, 4]]), [], ["observers.compositionstart.B4"]],
    ["loneCR", "ab\rcd", SEL([[1, 4]]), [], ["observers.compositionstart.B4"]],
    ["u2028", "ab\u2028cd", SEL([[1, 4]]), [], ["observers.compositionstart.B4"]],
    ["cluster", "e\u0301b\ncd", SEL([[1, 5]]), [], ["observers.compositionstart.B4"]],
  ]
  for (const [name, doc, sel, ext, bs] of C_START)
    F(B(...bs), "C.start",
      [L(), ...mount(doc, [...ext, allMulti, listener(["userEvent", "changes"])], sel), st("before", cstate()), comp("compositionstart"),
       st("afterStart", cstate()), comp("compositionupdate"), st("afterUpdate", cstate())],
      {log: $("log"), before: $("before"), afterStart: $("afterStart"), afterUpdate: $("afterUpdate")}, {note: name})
  F(B("observers.compositionstart.B2", "observers.compositionstart.B3"), "C.update",
    [...mount("ab\ncd", [allMulti], SEL([[1, 4]])), comp("compositionupdate"), st("first", cstate()), set("compositionFirstChange", false),
     comp("compositionupdate"), st("second", cstate()), comp("compositionstart"), st("afterStart", cstate())],
    {first: $("first"), second: $("second"), afterStart: $("afterStart")})
  F(B("compositionEnd.B2", "compositionEnd.B3"), "C.end",
    [L(), ...mount("ab", [listener(["at", "tr"])]), st("cell", op("view.countUpdates", {view: V})), comp("compositionstart"), set("composing", 2), adv(30), st("t1", op("clock.now")),
     comp("compositionend"), st("end", cstate()), adv(60), st("t2", op("clock.now")), comp("compositionend"), st("again", cstate()), adv(60),
     st("n", item($("cell"), "n"))],
    {log: $("log"), endAt: $("t1"), end: $("end"), againAt: $("t2"), again: $("again"), emptyUpdates: $("n")})
  // trusted compositions: the DOM change of the composition, its commit, and the 50 ms check that redraws without it
  F(B("compositionEnd.B3", "compositionEnd.B2", "observers.compositionstart.B4", "observers.compositionstart.B3"), "C.trusted",
    [L(), ...mount("ab\ncd", [listener(["at", "tr", "userEvent", "changes", "doc"])], {anchor: 1, head: 4}), st("cell", op("view.countUpdates", {view: V})), op("view.focus", {view: V}),
     st("t0", op("clock.now")), op("input.compose", {text: "x", start: 1, end: 1}), st("during", cstate()), op("input.text", {text: "xy"}),
     st("t1", op("clock.now")), st("end", cstate()), st("n0", item($("cell"), "n")), mark("-- 49 ms"), adv(49), st("n49", item($("cell"), "n")), mark("-- 50 ms"), adv(1),
     st("n50", item($("cell"), "n")), mark("-- 100 ms"), adv(50)],
    {log: $("log"), composeAt: $("t0"), during: $("during"), commitAt: $("t1"), end: $("end"), emptyUpdates: [$("n0"), $("n49"), $("n50")]})
  F(B("compositionEnd.B3"), "C.restart",
    [L(), ...mount("ab", [listener(["at", "tr", "doc"])], {anchor: 1}), st("cell", op("view.countUpdates", {view: V})), op("view.focus", {view: V}),
     op("input.compose", {text: "x", start: 1, end: 1}), op("input.text", {text: "x"}), st("end", cstate()), adv(20),
     op("input.compose", {text: "y", start: 1, end: 1}), st("again", cstate()), st("n0", item($("cell"), "n")), mark("-- 60 ms after the commit"), adv(40),
     st("n1", item($("cell"), "n"))],
    {log: $("log"), end: $("end"), again: $("again"), emptyUpdates: [$("n0"), $("n1")]})
  // an untrusted compositionend while the browser's composition is still drawn: the 50 ms check redraws without it
  F(B("compositionEnd.B3", "compositionEnd.B2"), "C.endWhileShown",
    [L(), ...mount("ab", [listener(["at", "tr", "doc"])], {anchor: 1}), st("cell", op("view.countUpdates", {view: V})), op("view.focus", {view: V}),
     op("input.compose", {text: "x", start: 1, end: 1}), st("t0", op("clock.now")), comp("compositionend"), st("end", cstate()), st("n0", item($("cell"), "n")),
     mark("-- 49 ms"), adv(49), st("n49", item($("cell"), "n")), mark("-- 50 ms"), adv(1), st("n50", item($("cell"), "n")), st("after", cstate())],
    {log: $("log"), endAt: $("t0"), end: $("end"), emptyUpdates: [$("n0"), $("n49"), $("n50")], after: $("after")})
  F(B("observers.compositionstart.B4", "observers.compositionstart.B3"), "C.trustedAstral",
    [L(), ...mount("\u{1D400}\n\u{1D401}x", [listener(["userEvent", "changes", "doc"])], {anchor: 0, head: 5}), op("view.focus", {view: V}),
     op("input.compose", {text: "\u4e2d", start: 1, end: 1}), st("during", cstate()), op("input.text", {text: "\u4e2d"}), st("end", cstate())],
    {log: $("log"), during: $("during"), end: $("end")})

  // ===== DC. dropCursor (dropcursor.ts)
  const dpos = () => op("dropcursor.pos", {view: V})
  const del = () => op("dropcursor.element", {view: V})
  const drag = (type: string, more: any = {}) => fire(type, {class: "DragEvent", init: {bubbles: true, cancelable: true}, ...more})
  const at = (pos: number, dx = 1) => op("view.pointAt", {view: V, pos, dx})
  const snap = (name: string, extra: any = {}) => st(name, rec({pos: dpos(), el: del(), measures: item($("cell"), "n"), log: op("count", {of: $("log")}), ...extra}))
  for (const [variant, doc, p] of [["ascii", "abcdef\nghij", 2], ["astral", "a\u{1D400}cdef\nghij", 3], ["crlf", "abcdef\r\nghij", 2], ["cjk", "\u4e2d\u4e2dcd\nghij", 2]] as [string, string, number][])
    F(B("dropCursorPos.create.B1", "drawDropCursor.update.B1", "drawDropCursor.update.B2", "drawDropCursor.update.B3", "drawDropCursor.readPos.B2",
      "drawDropCursor.drawCursor.B2", "drawDropCursor.setDropPos.B1", "drawDropCursor.eventObservers.dragover.B1", "drawDropCursor.eventObservers.dragleave.B1",
      "drawDropCursor.eventObservers.dragend.B1", "drawDropCursor.eventObservers.drop.B1", "drawDropCursor.constructor.B1"), "DC.events",
      [L(), ...mount(doc, [op("ext.dropCursor"), listener(["tr"])]), st("cell", op("view.countMeasures", {view: V})), snap("start"),
       st("p", at(p)), drag("dragover", {at: $("p")}), snap("afterOver"), adv(20),
       snap("afterFrame", {coords: op("view.coords", {view: V, pos: p}), scroller: op("view.scrollerBox", {view: V})}),
       drag("dragover", {at: $("p")}), snap("sameAgain"),
       drag("dragover", {init: {bubbles: true, cancelable: true, clientX: 590, clientY: 390}}), snap("belowText"), adv(20), snap("belowTextFrame"),
       drag("dragover", {at: $("p")}), adv(20),
       drag("dragleave", {target: {line: 0}, related: {line: 1}, init: {bubbles: true}}), snap("leaveInside"),
       drag("dragleave", {related: {line: 0}, init: {bubbles: true}}), snap("leaveContentTarget"),
       drag("dragover", {at: $("p")}), drag("dragleave", {target: {line: 0}, related: "body", init: {bubbles: true}}), snap("leaveOutside"),
       drag("dragover", {at: $("p")}), drag("dragleave", {target: {line: 0}, related: null, init: {bubbles: true}}), snap("leaveNoRelated"),
       drag("dragover", {at: $("p")}), drag("dragend"), snap("dragend"),
       drag("dragover", {at: $("p")}), drag("drop"), snap("drop", {doc: op("view.doc", {view: V})}), drag("drop"), snap("dropAgain")],
      {start: $("start"), afterOver: $("afterOver"), afterFrame: $("afterFrame"), sameAgain: $("sameAgain"), belowText: $("belowText"),
       belowTextFrame: $("belowTextFrame"), leaveInside: $("leaveInside"), leaveContentTarget: $("leaveContentTarget"), leaveOutside: $("leaveOutside"),
       leaveNoRelated: $("leaveNoRelated"), dragend: $("dragend"), drop: $("drop"), dropAgain: $("dropAgain"), log: $("log")}, {variant})
  for (const [variant, doc, p] of [["ascii", "abcdef", 3], ["astral", "a\u{1D400}cdef", 3], ["crlf", "ab\r\ncdef", 3], ["cluster", "ae\u0301cdef", 3]] as [string, string, number][])
    F(B("dropCursorPos.update.B1"), "DC.map",
      [...mount(doc, [op("ext.dropCursor")]), drag("dragover", {at: at(p)}), st("set", dpos()),
       dispatch({changes: {from: p, insert: "XY"}}), st("insertAt", dpos()), dispatch({changes: {from: 0, insert: "Z"}}), st("insertBefore", dpos()),
       dispatch({changes: {from: 2, to: 6}}), st("deleteAround", dpos()), st("doc", op("view.doc", {view: V})),
       dispatch({changes: {from: 0, to: 4}}), st("deleteAll", dpos())],
      {set: $("set"), insertAt: $("insertAt"), insertBefore: $("insertBefore"), deleteAround: $("deleteAround"), docBeforeLast: $("doc"), deleteAll: $("deleteAll")}, {variant})
  const LONG: [string, any][] = [["ascii", op("lines", {count: 2000, text: "line x"})], ["astral", op("lines", {count: 2000, text: "\u{1D400}ine x"})],
    ["crlf", op("repeat", {text: "line x\r\n", count: 2000})]]
  for (const [variant, doc] of LONG)
    F(B("drawDropCursor.update.B3", "drawDropCursor.update.B1", "drawDropCursor.update.B2", "drawDropCursor.destroy.B1"), "DC.draw",
      [L(), ...mount(doc, [op("ext.dropCursor")]), st("cell", op("view.countMeasures", {view: V})), st("p", at(8)), drag("dragover", {at: $("p")}), adv(20),
       snap("near"), dispatch({changes: {from: 0, insert: "x"}}), adv(20), snap("afterDocChange"), dispatch({selection: {anchor: 1}}), adv(20), snap("afterSelection"),
       drag("dragend"), st("countAfterClear", op("page.countIn", {selector: ".cm-dropCursor"})), drag("dragover", {at: $("p")}),
       st("countAfterSetAgain", op("page.countIn", {selector: ".cm-dropCursor"})), op("view.destroy", {view: V}),
       st("countAfterDestroy", op("page.countIn", {selector: ".cm-dropCursor"}))],
      {near: $("near"), afterDocChange: $("afterDocChange"), afterSelection: $("afterSelection"), countAfterClear: $("countAfterClear"),
       countAfterSetAgain: $("countAfterSetAgain"), countAfterDestroy: $("countAfterDestroy")}, {variant})
  for (const [variant, doc] of LONG)
    F(B("drawDropCursor.readPos.B1", "drawDropCursor.drawCursor.B3"), "DC.far",
      [...mount(doc, [op("ext.dropCursor")]), drag("dragover", {at: at(8)}), adv(20), st("before", del()),
       dispatch(rec({changes: rec({from: 0, insert: op("repeat", {text: "y\n", count: 3000})})})), adv(20),
       st("pos", dpos()), st("vp", op("view.viewport", {view: V})), st("coords", op("view.coords", {view: V, pos: $("pos")})), st("el", del())],
      {before: $("before"), pos: $("pos"), viewport: $("vp"), coords: $("coords"), el: $("el")}, {variant})
  for (const [variant, doc, p] of [["ascii", "abcdef\nghij", 9], ["astral", "abcdef\ng\u{1D400}ij", 10]] as [string, string, number][])
    F(B("drawDropCursor.readPos.B2", "drawDropCursor.drawCursor.B2"), "DC.scale",
      [op("page.style", {prop: "transformOrigin", value: "0 0"}), op("page.style", {prop: "transform", value: "scale(2)"}),
       ...mount(doc, [op("ext.dropCursor")]), adv(50), st("p", at(p)), drag("dragover", {at: $("p")}), adv(20),
       st("pos", dpos()), st("scale", op("view.scale", {view: V})), st("coords", op("view.coords", {view: V, pos: p})),
       st("scroller", op("view.scrollerBox", {view: V})), st("el", del())],
      {pos: $("pos"), scale: $("scale"), coords: $("coords"), scroller: $("scroller"), el: $("el")}, {variant})
  {
    const steps: any[] = [...mount("a\u{1D400}\u4e2db", [op("ext.dropCursor")])], out: any = {}
    for (const p of [1, 3, 4, 5]) { steps.push(drag("dragover", {at: at(p)}), adv(20), st("at" + p, rec({pos: dpos(), el: del()}))); out["at" + p] = $("at" + p) }
    F(B("drawDropCursor.eventObservers.dragover.B1", "drawDropCursor.drawCursor.B2", "drawDropCursor.readPos.B2"), "DC.astral", steps, out)
  }
  for (const [variant, doc] of [["ascii", "abcdef"], ["astral", "ab\u{1D400}def"], ["crlf", "a\r\nbcdef"]])
    F(B("setDropCursorPos.map.B1", "dropCursorPos.update.B2"), "DC.effectMap",
      [st("cell", op("object")), ...mount(doc, [op("ext.dropCursor"), op("ext.effectCatcher", {cell: $("cell")})]), drag("dragover", {at: at(1)}),
       st("fromDrag", dpos()), st("T", item($("cell"), "type")),
       dispatch({changes: {from: 0, insert: "XY"}}, rec({effects: op("effect.of", {type: $("T"), value: 2})})), st("mappedBySpecBefore", dpos()),
       dispatch({changes: {from: 2, insert: "QQ"}}, rec({effects: op("effect.of", {type: $("T"), value: 2})})), st("mappedInsertAt", dpos()),
       dispatch({changes: {from: 0, insert: "Z"}}, rec({effects: op("effect.of", {type: $("T"), value: null})})), st("nullStays", dpos()),
       dispatch(rec({effects: op("list", {of: [op("effect.of", {type: $("T"), value: 1}), op("effect.of", {type: $("T"), value: 5})]})})), st("lastWins", dpos()),
       dispatch(rec({changes: {from: 0, insert: "W"}, effects: op("effect.of", {type: $("T"), value: 1})})), st("sameSpecNotMapped", dpos())],
      {fromDrag: $("fromDrag"), mappedBySpecBefore: $("mappedBySpecBefore"), mappedInsertAt: $("mappedInsertAt"), nullStays: $("nullStays"),
       lastWins: $("lastWins"), sameSpecNotMapped: $("sameSpecNotMapped")}, {variant})
  F(B("dropCursor.B1"), "DC.twice",
    [...mount("abcdef", [op("ext.dropCursor"), op("ext.dropCursor")]), drag("dragover", {at: at(2)}), adv(20), st("el", del()),
     st("count", op("page.countIn", {selector: ".cm-dropCursor"}))], {el: $("el"), count: $("count")})

  // ===== R. rectangularSelection (rectangular-selection.ts:12-87)
  const pil = (line: number, dx: number) => op("view.pointInLine", {view: V, line, dx})
  const evAt = (line: number, dx: number, flags: any = {altKey: true, button: 0}) => op("merge", {of: [pil(line, dx), lt(flags)]})
  const col = (line: number, c: number, flags?: any) => evAt(line, c * 8 + 1, flags)
  /** A drag from a to b through the style the facet gives for a: [the selection get gives, or null without a style]. */
  const dragRect = (a: any, bb: any, multiple = false) => op("block", {steps: [st("s", op("rect.style", {view: V, event: a})),
    st("r", lt(null)), {...st("r", op("rect.get", {style: $("s"), event: bb, multiple})), if: $("s")}], result: "r"})
  const VARIANTS: [string, (s: string) => string][] = [["ascii", s => s], ["astral", s => s.replace(/b/g, "\u{1D400}")],
    ["cluster", s => s.replace(/c/g, "c\u0301")], ["crlf", s => s.replace(/\n/g, "\r\n")]]
  const rcase = (bs: string[], name: string, doc: string, ext: any[], drags: Record<string, any>, variants = VARIANTS, sel?: any, note?: string) => {
    for (const [variant, f] of variants) {
      const steps: any[] = [...mount(f(doc), [op("ext.rectangularSelection"), ...ext], sel)], out: any = {}
      for (const k in drags) { steps.push(st(k, drags[k])); out[k] = $(k) }
      F(B(...bs), name, steps, out, note ? {variant, note} : {variant})
    }
  }
  rcase(["rectangleFor.B3", "rectangleFor.B1", "getPos.B1", "absoluteColumn.B1", "rectangleSelectionStyle.B1", "rectangleSelectionStyle.get.B1", "rectangleSelectionStyle.get.B2"],
    "R.column", "abcdef\nab\n\nabcdefgh\nabc", [], {
      down: dragRect(col(1, 1), col(4, 4)), up: dragRect(col(4, 4), col(1, 1)), shortLeft: dragRect(col(1, 3), col(5, 5)),
      oneLine: dragRect(col(1, 2), col(1, 5)), zeroWidth: dragRect(col(1, 2), col(4, 2)), pastEnd: dragRect(col(2, 2), col(4, 7)),
      rightToLeft: dragRect(col(4, 6), col(2, 1))})
  rcase(["absoluteColumn.B1", "getPos.B1"], "R.absolute", "abcdef\n\nabcdefghijkl", [op("ext.allowMultiple")], {
    emptyLineFarRight: dragRect(col(2, 9), col(3, 3)), emptyLineLeftOfText: dragRect(evAt(2, -24), col(3, 0)),
    lineEndToLeft: dragRect(col(1, 20), col(3, 2)), charWidth: op("view.charWidth", {view: V})})
  for (const size of [2, 4, 8])
    rcase(["getPos.B1", "rectangleFor.B3"], "R.tabs", "\tab\nabcdefgh\na\tb\n\t\tc", [op("ext.tabSize", {size})], {
      fromTabbed: dragRect(col(1, 5), col(3, 1)), intoTab: dragRect(col(2, 2), col(3, 3)), twoTabs: dragRect(col(4, 1), col(2, 9))},
      size == 4 ? VARIANTS : VARIANTS.slice(0, 2), undefined, "tabSize " + size)
  F(B("getPos.B1", "rectangleFor.B3"), "R.text",
    [...mount("a\u{1D400}bcd\n\u4e2d\u4e2dxy\nae\u0301fg", [op("ext.rectangularSelection")]),
     st("astralToCjk", dragRect(evAt(1, 9), evAt(2, 33))), st("cjkToCombining", dragRect(evAt(2, 17), evAt(3, 25))),
     st("insideCjk", dragRect(evAt(2, 5), evAt(3, 9)))],
    {astralToCjk: $("astralToCjk"), cjkToCombining: $("cjkToCombining"), insideCjk: $("insideCjk")})
  rcase(["rectangleSelectionStyle.get.B2"], "R.multiple", "abcdef\nabcdef\nabcdef", [op("ext.allowMultiple")], {
    single: dragRect(col(1, 2), col(2, 4)), multiple: dragRect(col(1, 2), col(2, 4), true), overlapping: dragRect(col(3, 0), col(3, 3), true)},
    VARIANTS, SEL([[1, 1], [15, 17]], 1))
  F(B("rectangularSelection.B1"), "R.filter",
    [...mount("abc\nabc", [op("ext.rectangularSelection")]),
     st("alt0", op("not", {of: op("not", {of: op("rect.style", {view: V, event: col(1, 1)})})})),
     st("noAlt", op("not", {of: op("not", {of: op("rect.style", {view: V, event: col(1, 1, {altKey: false, button: 0})})})})),
     st("button1", op("not", {of: op("not", {of: op("rect.style", {view: V, event: col(1, 1, {altKey: true, button: 1})})})})),
     st("button2", op("not", {of: op("not", {of: op("rect.style", {view: V, event: col(1, 1, {altKey: true, button: 2})})})}))],
    {alt0: $("alt0"), noAlt: $("noAlt"), button1: $("button1"), button2: $("button2")})
  F(B("rectangularSelection.B1"), "R.filterCustom",
    [...mount("abc\nabc", [op("ext.rectangularSelection", {filter: "shift"})]),
     st("shift", op("not", {of: op("not", {of: op("rect.style", {view: V, event: col(1, 1, {altKey: false, shiftKey: true, button: 0})})})})),
     st("altOnly", op("not", {of: op("not", {of: op("rect.style", {view: V, event: col(1, 1, {altKey: true, shiftKey: false, button: 0})})})})),
     st("shiftButton2", op("not", {of: op("not", {of: op("rect.style", {view: V, event: col(1, 1, {altKey: false, shiftKey: true, button: 2})})})}))],
    {shift: $("shift"), altOnly: $("altOnly"), shiftButton2: $("shiftButton2")})
  // offset mode: offsets above MaxOff (2000) of a line; columns are the pixel offsets (8 px per character)
  const offDoc = (variant: string) => {
    const first = variant == "astral" ? "\u{1D400}" + "x".repeat(2099) : "x".repeat(2100)
    const d = [first, "short", "y".repeat(2050), "ab"].join(variant == "crlf" ? "\r\n" : "\n")
    return d
  }
  const off = (line: number, o: number) => evAt(line, o * 8 + 1)
  for (const variant of ["ascii", "astral", "crlf"]) {
    const pts = (a: any, bb: any) => op("list", {of: [op("view.posAtCoords", {view: V, point: a, precise: false}), op("view.posAtCoords", {view: V, point: bb, precise: false})]})
    F(B("rectangleFor.B1", "rectangleFor.B2", "MaxOff.B1", "getPos.B1", "rectangleSelectionStyle.get.B1", "rectangleSelectionStyle.get.B2"), "R.offset",
      [...mount(offDoc(variant), [op("ext.rectangularSelection"), op("ext.allowMultiple")]), st("vp", op("view.viewport", {view: V})),
       st("longToShortPts", pts(off(1, 2001), off(2, 2))), st("longToShort", dragRect(off(1, 2001), off(2, 2))),
       st("s", op("rect.style", {view: V, event: off(1, 2001)})), dispatch(rec({selection: op("rect.selection", {style: $("s"), event: off(2, 2)})})),
       st("dispatched", op("view.selection", {view: V})), dispatch({selection: {anchor: 0}}),
       st("longToLast", dragRect(off(1, 2050), off(4, 1))), st("sameLongLine", dragRect(off(1, 2010), off(1, 2005))),
       st("shortToLongOffAbove", dragRect(off(2, 3), off(3, 2040))), st("at2000", dragRect(off(1, 2000), off(3, 1990))),
       st("at2001", dragRect(off(1, 2001), off(3, 1990)))],
      {viewport: $("vp"), longToShortPoints: $("longToShortPts"), longToShort: $("longToShort"), dispatched: $("dispatched"), longToLast: $("longToLast"),
       sameLongLine: $("sameLongLine"), shortToLongOffAbove: $("shortToLongOffAbove"), at2000: $("at2000"), at2001: $("at2001")}, {variant})
  }
  // the head past the document's end: the dispatch throws (raw/input-throws.jsonl, first row)
  for (const variant of ["ascii", "astral"])
    F(B("rectangleFor.B2"), "R.offsetThrow",
      [...mount(offDoc(variant), [op("ext.rectangularSelection"), op("ext.allowMultiple")]), st("r", dragRect(off(1, 2050), off(4, 1))),
       st("s", op("rect.style", {view: V, event: off(1, 2050)})), dispatch(rec({selection: op("rect.selection", {style: $("s"), event: off(4, 1)})}))],
      {r: $("r")}, {variant})
  /** Line ranges [from, to] of a document as cm6 splits it (CRLF, lone CR and U+2028 are breaks of one unit after
   * normalization... here only "\n" and "\r\n" occur), for the arguments of the changes below. */
  const lineRanges = (d: string) => { const n = d.replace(/\r\n/g, "\n"), out: number[][] = []; let from = 0
    for (const l of n.split("\n")) { out.push([from, from + l.length]); from += l.length + 1 } return out }
  for (const [variant, f] of VARIANTS.filter(v => v[0] != "cluster")) {
    const doc = f("abcdef\nabcdef\nabcdef"), d1 = "zz\n" + doc.replace(/\r\n/g, "\n"), l1 = lineRanges(d1)
    const d2 = d1.slice(0, l1[2][0]) + d1.slice(l1[2][0] + 5), l2 = lineRanges(d2)
    F(B("rectangleSelectionStyle.update.B1"), "R.update",
      [...mount(doc, [op("ext.rectangularSelection"), op("ext.allowMultiple")], {anchor: 3}), st("s", op("rect.style", {view: V, event: col(2, 4)})),
       st("before", op("rect.get", {style: $("s"), event: col(3, 1)})),
       op("rect.dispatchFollow", {style: $("s"), view: V, specs: [{changes: {from: 0, insert: "zz\n"}}]}),
       st("after", op("rect.get", {style: $("s"), event: col(4, 1)})),
       op("rect.dispatchFollow", {style: $("s"), view: V, specs: [{changes: {from: l1[2][0], to: l1[2][0] + 5}}]}),
       st("afterShrink", op("rect.get", {style: $("s"), event: col(4, 1)})), st("afterShrinkMultiple", op("rect.get", {style: $("s"), event: col(4, 1), multiple: true})),
       op("rect.dispatchFollow", {style: $("s"), view: V, specs: [{changes: {from: l2[1][1], to: l2[2][1]}}]}),
       st("afterJoin", op("rect.get", {style: $("s"), event: col(1, 0)})), st("doc", op("view.doc", {view: V})),
       op("rect.dispatchFollow", {style: $("s"), view: V, specs: [{selection: {anchor: 0}}]}),
       st("afterSelectionOnly", op("rect.get", {style: $("s"), event: col(1, 0)}))],
      {before: $("before"), after: $("after"), afterShrink: $("afterShrink"), afterShrinkMultiple: $("afterShrinkMultiple"), afterJoin: $("afterJoin"),
       doc: $("doc"), afterSelectionOnly: $("afterSelectionOnly")}, {variant})
  }
  // trusted Alt drags: the gesture of handlers.mousedown with the style of rectangularSelection (MouseSelection is part 2's)
  for (const [variant, f] of VARIANTS) {
    const doc = f("abcdef\nabcdef\nabcdef")
    const pts = await measure([...mount(doc, [op("ext.rectangularSelection")]), st("a", pil(1, 17)), st("b", pil(3, 41))], {a: $("a"), b: $("b")})
    const gesture = (mods: number, multi: boolean, platform?: string) => [
      ...mount(doc, [op("ext.rectangularSelection"), ...(multi ? [op("ext.allowMultiple")] : [])], {anchor: 1}),
      op("input.mouse", {type: "mousePressed", x: pts.a.clientX, y: pts.a.clientY, button: "left", clickCount: 1, modifiers: mods}),
      op("input.mouse", {type: "mouseMoved", x: pts.b.clientX, y: pts.b.clientY, button: "left", modifiers: mods}), adv(20),
      op("input.mouse", {type: "mouseReleased", x: pts.b.clientX, y: pts.b.clientY, button: "left", clickCount: 1, modifiers: mods}),
      st("sel", op("view.selection", {view: V}))]
    F(B("rectangularSelection.B1", "rectangleFor.B3", "rectangleSelectionStyle.get.B2"), "R.trusted", gesture(1, true), {sel: $("sel")}, {variant, note: "Alt, multiple selections allowed"})
    if (variant == "ascii") {
      F(B("rectangleSelectionStyle.get.B2"), "R.trusted", gesture(1, false), {sel: $("sel")}, {variant, note: "Alt, one selection range allowed"})
      F(B("rectangleSelectionStyle.get.B2"), "R.trusted", gesture(3, true), {sel: $("sel")}, {variant, note: "Alt and Ctrl (adds a range on linux)"})
      F(B("rectangleSelectionStyle.get.B2"), "R.trusted", gesture(5, true, "mac"), {sel: $("sel")}, {variant, note: "Alt and Meta (adds a range on mac)", platform: "mac"})
      F(B("rectangularSelection.B1"), "R.trusted", gesture(0, true), {sel: $("sel")}, {variant, note: "no modifier: basic selection"})
    }
  }

  // ===== RR. seeded rectangles (view.imp.011: lines shorter and longer than the offset limit)
  const PIECES = ["a", "b", "x", "\t", "\u{1D400}", "\u4e2d", "e\u0301", " "]
  for (let i = 0; i < 12; i++) {
    const nl = 2 + R.int(5), lines: string[] = []
    for (let j = 0; j < nl; j++) { let l = ""; const len = R.int(9); for (let k = 0; k < len; k++) l += R.pick(PIECES); lines.push(l) }
    const size = R.pick([2, 4, 8]), a = [1 + R.int(nl), R.int(12)], c = [1 + R.int(nl), R.int(12)], multiple = R.chance(0.3)
    F(B("rectangleFor.B3", "getPos.B1", "rectangleFor.B1"), "RR.column",
      [...mount(lines.join("\n"), [op("ext.rectangularSelection"), op("ext.tabSize", {size}), op("ext.allowMultiple")]),
       st("r", dragRect(col(a[0], a[1]), col(c[0], c[1]), multiple))], {r: $("r")}, {seed: SEED, note: "seeded case " + i})
  }
  for (let i = 0; i < 8; i++) {
    const nl = 2 + R.int(4), lens: number[] = []
    for (let j = 0; j < nl; j++) lens.push(R.pick([R.int(10), 1990 + R.int(120)]))
    const astral = i % 2 == 1
    const lines = lens.map((n, j) => astral && j == 0 && n > 0 ? "\u{1D400}" + "x".repeat(n - 1) : "x".repeat(n))
    const a = [1 + R.int(nl), 1990 + R.int(30)], c = [1 + R.int(nl), R.int(2100)]
    F(B("rectangleFor.B2", "rectangleFor.B1", "MaxOff.B1"), "RR.offset",
      [...mount(lines.join("\n"), [op("ext.rectangularSelection"), op("ext.allowMultiple")]),
       st("pts", op("list", {of: [op("view.posAtCoords", {view: V, point: off(a[0], a[1]), precise: false}), op("view.posAtCoords", {view: V, point: off(c[0], c[1]), precise: false})]})),
       st("r", op("capture", {do: dragRect(off(a[0], a[1]), off(c[0], c[1]))}))], {points: $("pts"), r: $("r")},
      {seed: SEED, variant: astral ? "astral" : "ascii", note: "seeded case " + i})
  }

  // ===== X. crosshairCursor (rectangular-selection.ts:89-133)
  for (const k of [undefined, "Control", "Shift", "Meta"] as (string | undefined)[]) {
    const code = ({Control: 17, Shift: 16, Meta: 91} as any)[k!] ?? 18
    const flag = ({Control: "ctrlKey", Shift: "shiftKey", Meta: "metaKey"} as any)[k!] ?? "altKey"
    const steps: any[] = [...mount("ab", [op("ext.crosshairCursor", k ? {key: k} : {})]), st("cell", op("view.countUpdates", {view: V}))], out: any = {}
    const snapX = (name: string) => { steps.push(st(name, op("list", {of: [op("view.contentStyle", {view: V}), item($("cell"), "n")]}))); out[name] = $(name) }
    const kx = (type: string, c: number, mods: any = {}) => key(type, c, {bubbles: true, ...mods})
    steps.push(kx("keydown", code)); snapX("down")
    steps.push(kx("keydown", code)); snapX("downAgain")
    steps.push(kx("keyup", 65, {[flag]: true})); snapX("otherUpWithFlag")
    steps.push(kx("keyup", code, {[flag]: true})); snapX("upWithFlag")
    steps.push(kx("keydown", 65, {[flag]: true})); snapX("otherDownWithFlag")
    steps.push(kx("keyup", 65)); snapX("otherUpNoFlag")
    steps.push(fire("mousemove", {class: "MouseEvent", init: {bubbles: true, [flag]: true}})); snapX("moveWithFlag")
    steps.push(fire("mousemove", {class: "MouseEvent", init: {bubbles: true}})); snapX("moveNoFlag")
    steps.push(kx("keydown", 65)); snapX("otherDownNoFlag")
    steps.push(set("composing", 1), kx("keydown", code, {isComposing: true})); snapX("downWhileComposing")
    steps.push(set("composing", -1), op("view.setTabFocusMode", {view: V, to: true}), kx("keydown", 9, {[flag]: true})); snapX("tabInFocusModeWithFlag")
    F(B("crosshairCursor.B1", "crosshairCursor.B2", "crosshairCursor.B3", "crosshairCursor.B4", "crosshairCursor.B5", "crosshairCursor.B6"), "X.events", steps, out,
      {note: k ?? "default (Alt)"})
  }
  {
    const pts = await measure([...mount("ab"), st("a", op("view.pointAt", {view: V, pos: 1}))], {a: $("a")})
    F(B("crosshairCursor.B3", "crosshairCursor.B4", "crosshairCursor.B5", "crosshairCursor.B6", "crosshairCursor.B1"), "X.trusted",
      [L(), ...mount("ab", [op("ext.crosshairCursor"), listener(["tr"])]), op("view.focus", {view: V}),
       tkey("Alt", "AltLeft", 18, {modifiers: 1, type: "down"}), st("down", op("view.contentStyle", {view: V})),
       tkey("Alt", "AltLeft", 18, {type: "up"}), st("up", op("view.contentStyle", {view: V})),
       op("input.mouse", {type: "mouseMoved", x: pts.a.clientX, y: pts.a.clientY, button: "none", modifiers: 1}), st("moveAlt", op("view.contentStyle", {view: V})),
       op("input.mouse", {type: "mouseMoved", x: pts.a.clientX + 3, y: pts.a.clientY, button: "none"}), st("move", op("view.contentStyle", {view: V}))],
      {log: $("log"), down: $("down"), up: $("up"), moveAlt: $("moveAlt"), move: $("move")})
  }

  // ===== Z. two arms the sections above leave out (written after them, so that their fixture ids stay)
  // the drop position cleared after the measure was requested and before its frame: the read gives null and the
  // write finds no element (dropcursor.ts:56); no exception reaches the sink
  for (const [variant, doc, p] of [["ascii", "abcdef", 2], ["astral", "a\u{1D400}cdef", 3], ["crlf", "ab\r\ncdef", 4]] as [string, string, number][])
    F(B("drawDropCursor.drawCursor.B1", "drawDropCursor.readPos.B1", "drawDropCursor.update.B1"), "Z.clearedBeforeFrame",
      [L(), ...mount(doc, [op("ext.dropCursor"), op("ext.exceptionSink", {log: $("log")})]), st("cell", op("view.countMeasures", {view: V})),
       drag("dragover", {at: at(p)}), st("set", rec({pos: dpos(), el: del()})), drag("dragend"), st("cleared", rec({pos: dpos(), el: del()})), adv(20),
       st("frame", rec({pos: dpos(), el: del(), measures: item($("cell"), "n")}))],
      {set: $("set"), cleared: $("cleared"), afterFrame: $("frame"), log: $("log")}, {variant})
  // coordsAtPos(viewport.from) null: the editor hidden (display: none) after the points were taken; a point on an
  // empty line then has column -1 (rectangular-selection.ts:40) and the rectangle is in offset mode
  for (const [variant, doc] of [["ascii", "abc\n\nxyz\n"], ["astral", "a\u{1D400}c\n\nx\u{1D400}z\n"], ["crlf", "abc\r\n\r\nxyz\r\n"]] as [string, string][])
    F(B("absoluteColumn.B1", "getPos.B1", "rectangleFor.B1", "rectangleFor.B2"), "Z.noReferenceRect",
      [...mount(doc, [op("ext.rectangularSelection"), op("ext.allowMultiple")]), st("e1", evAt(2, 80)), st("e2", evAt(4, 40)),
       st("shown", dragRect($("e1"), $("e2"))), op("page.style", {prop: "display", value: "none"}), adv(100),
       st("vp", op("view.viewport", {view: V})), st("ref", op("view.coords", {view: V, pos: item($("vp"), 0)})),
       st("p1", op("view.posAtCoords", {view: V, point: $("e1"), precise: false})), st("p2", op("view.posAtCoords", {view: V, point: $("e2"), precise: false})),
       st("pts", op("list", {of: [$("p1"), $("p2")]})), st("hidden", dragRect($("e1"), $("e2")))],
      {shown: $("shown"), viewport: $("vp"), ref: $("ref"), points: $("pts"), hidden: $("hidden")}, {variant})
  // the content offset (input.ts:201-227), which cm6 uses only under browser.ios: the methods called directly
  // (lines holding an astral character, a CRLF break and a combining mark: the offset does not depend on the text)
  {
    const co = (offset: number, scroller: string) => op("input.offsetContentBy", {view: V, offset, scroller})
    const snapCO = (name: string) => st(name, rec({input: read(["contentOffset"]), page: op("page.scroll", {view: V})}))
    F(B("InputState.offsetContentBy.input.B1", "InputState.scheduleContentOffsetClear.input.B1", "InputState.clearContentOffset.input.B1"),
      "Z.contentOffset",
      [op("page.style", {prop: "overflow", value: "auto"}), ...mount(op("lines", {count: 100, text: "x\u{1F600}\r\ne\u0301"}), []), snapCO("start"),
       op("input.scheduleContentOffsetClear", {view: V}), snapCO("scheduleWithNone"), op("input.clearContentOffset", {view: V}), snapCO("clearWithNone"),
       co(10, "editor"), snapCO("first"), adv(200), co(5.5, "scrollDOM"), snapCO("second"), adv(299), snapCO("at299"), adv(1), snapCO("at300"),
       co(-4, "editor"), snapCO("negative"), op("input.scheduleContentOffsetClear", {view: V}), adv(299), snapCO("rescheduled299"), adv(1), snapCO("rescheduled300")],
      {start: $("start"), scheduleWithNone: $("scheduleWithNone"), clearWithNone: $("clearWithNone"), first: $("first"), second: $("second"),
       at299: $("at299"), at300: $("at300"), negative: $("negative"), rescheduled299: $("rescheduled299"), rescheduled300: $("rescheduled300")},
      {note: "the editor div scrolls; a later call's scroller is ignored while an offset is active"})
    F(B("InputState.offsetContentBy.input.B1", "InputState.clearContentOffset.input.B1"), "Z.contentOffsetWindow",
      [...mount(op("lines", {count: 100, text: "x\u{1F600}\r\ne\u0301"}), []), snapCO("start"), co(30, "none"), snapCO("set"), op("input.clearContentOffset", {view: V}), snapCO("cleared"),
       adv(400), snapCO("later")],
      {start: $("start"), set: $("set"), cleared: $("cleared"), later: $("later")}, {note: "no scroller: the window scrolls"})
    F(B("InputState.destroy.B1"), "Z.contentOffsetDestroy",
      [op("page.style", {prop: "overflow", value: "auto"}), ...mount(op("lines", {count: 100, text: "x\u{1F600}\r\ne\u0301"}), []), co(10, "editor"), snapCO("set"),
       op("view.destroy", {view: V}), snapCO("destroyed"), adv(400), snapCO("later")],
      {set: $("set"), destroyed: $("destroyed"), later: $("later")})
  }

  // the cases of the routing, keydown, focus and composition behaviors run again in a document that also holds an
  // astral character, a CRLF break and a combining mark, appended after the case's own text so that the positions
  // the program names stay where they were (chunk_checks.py check 2: these behaviors' outputs hold numbers equal to
  // positions the ops returned; the text does not enter these behaviors)
  {
    const MIXED = "\r\n\u{1F600}e\u0301"
    const AGAIN = ["S.initial", "M.start", "E.composing", "E.order", "E.stop", "K.tab", "K.bookkeeping", "K.escapeHandledByKeymap", "K.compose",
      "K.builtin", "K.modifier", "K.update", "F.effects", "F.allNull", "F.synthetic", "F.updateFirst", "F.none", "C.update", "C.end",
      "C.endWhileShown", "C.restart"]
    for (const name of AGAIN) {
      const m = made.find(x => x.name == name)
      if (!m) throw new Error("no case " + name)
      let n = 0
      const steps = JSON.parse(JSON.stringify(m.steps)).map((s: any) => {
        if (s.op != "view.create") return s
        n++
        if (typeof s.doc == "string") return {...s, doc: s.doc + MIXED}
        if (s.doc === undefined) return {...s, doc: MIXED}
        throw new Error("mixed: doc of " + name)
      })
      if (n != 1) throw new Error("mixed: " + n + " views in " + name)
      F(m.behaviors, name, steps, m.out, {...m.extra, variant: "mixed", note: [m.extra.note, "astral, CRLF and a combining mark appended"].filter(Boolean).join("; ")})
    }
  }

  await b.close()
}
main()
