// Generator of chunk `input` (ferrum-view), S4 item 4, part 2 (docs/parity/ferrum-view/cards/spec-auditor.md "input
// part 2, item 4"): the fixtures of the uncrossed cases S4 item 3's outcome rows raw/verify-drawn-3.jsonl:11 (a DOM
// selection change anchored in a widget), :12 (a press on the placeholder), :26 (several measure requests before a
// frame, queued and through dragover), :29 (the drop cursor's measure on a geometry change and none on other
// updates), :40 (drop handled by another handler) and :52 (crosshairCursor's attribute without its plugin) ran with
// the verifier's page probes .scratch/verifier/a0d6344763ed0dc78/probe-input.ts and probe-input2.ts. It appends to
// docs/parity/ferrum-view/fixtures/input.jsonl after gen-fix.ts's F1053 (fixtureWriter(path, false), ids from F1054);
// oracle/cm6/order.json runs it after gen-fix.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-fix-2.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op; this part added page.collapseIn,
// dropcursor.countReads, view.requestMeasure and ext.crosshairAttrsOnly, under "Item 4 fix, part 2"), run in the page
// of tools/cm6/browser.ts (linux), each program in a fresh document and realm. The point of the trusted press (case
// P.press) comes from a run that is not recorded (`measure`): pixels of the input, not expected values. Case names
// start with "W." (widget), "P." (placeholder), "DC." (drop cursor) and "X." (crosshair).
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
// Cases: W.selInWidget (ignore "inherit": WidgetType's own ignoreEvent; ignore "none": a widget returning false),
// P.press (trusted press and release on the placeholder), P.mousedown (an untrusted mousedown on it, for its
// defaultPrevented), DC.queued (three setDropCursorPos dispatches before a frame), DC.dragovers (three dragovers
// before a frame, their points taken before the first), DC.geometry (a selection-only update, a width change, a
// reconfiguration, then the same width change with no position), DC.dropHandled (a highest-precedence drop handler
// returning true), X.attrsOnly (crosshairCursor's contentAttributes entry without its plugin).
// Variants: the cases whose output holds positions (W.selInWidget, DC.queued, DC.dragovers) run in an ASCII document
// and in variant "astral", where U+1D400 (two UTF-16 units) replaces the first character, so every position the case
// names moves one unit right. P.press also runs in variant "astral" (section P2): its document is empty (the
// placeholder shows only then), so U+1D400 is in the placeholder's text, under the press; the positions do not move.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty document (the placeholder), an empty appendConfig, a selection-only transaction;
//   single element / many: one request and three in one frame; one dragover and three;
//   equal and duplicate elements: the one measure request object passed three times;
//   adjacent, overlapping, nested: a DOM selection inside a widget's text, between two document positions;
//   unsorted input: not applicable (the requests and events are sequential);
//   boundaries: the frame (reads counted before and after it), a geometry change with and without a drop position;
//   consumer and extreme values: a drop handler that handles the drop (as a consumer's file drop handler does), the
//     contentAttributes entry alone (the plugin absent);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: variant "astral" (P.press: in the placeholder's text); the others not applicable (no position in
//     the cases crosses a line break);
//   100 times the typical size: not applicable (counts of requests and of reads do not depend on the document's size).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1054
const DRY = !!process.env.DRY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-s4.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"})
const copy = (log = "log") => op("copy", {of: $(log)})
const rec = (o: any) => op("record", {of: o})
const item = (of: any, index: any) => op("item", {of, index})
const mount = (doc: any, extensions: any[] = [], selection?: any) =>
  [st("v", op("view.create", {doc, extensions, ...(selection !== undefined ? {selection} : {})})), adv(100)]
const fire = (type: string, more: any = {}) => op("event.fire", {view: V, type, ...more})
const key = (type: string, keyCode: number, init: any = {}) => fire(type, {init: {bubbles: true, cancelable: true, ...init}, define: {keyCode}})
const drag = (type: string, more: any = {}) => fire(type, {class: "DragEvent", init: {bubbles: true, cancelable: true}, ...more})
const dispatch = (...specs: any[]) => op("view.dispatch", {view: V, specs})
const sel = () => op("view.selection", {view: V})
const dpos = () => op("dropcursor.pos", {view: V})
const del = () => op("dropcursor.element", {view: V})
const at = (pos: number, dx = 1) => op("view.pointAt", {view: V, pos, dx})
const ASTRAL = "\u{1D400}"
const COUNT = 14

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engine = await b.stamp("linux")
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const B = (...xs: string[]) => xs.map(x => "view." + x)
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-fix-2: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", extra.note ?? "", JSON.stringify(r))))
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
    n++
  }
  const measure = async (steps: any[], out: any) => {
    const r: any = await b.run({steps, out})
    if (!r.ok) throw new Error("measure: " + JSON.stringify(r))
    return r.ok
  }

  // ===== W. a DOM selection change anchored in a widget (domobserver.ts:186-190): doc "abcd efgh", a widget at 2,
  // the view focused with its selection at 7; the DOM selection collapsed at offset 1 of the widget's text, and a
  // selectionchange fired at once; `later` after the browser's own selectionchange and a frame
  for (const [variant, q, d] of [["ascii", 0, "abcd efgh"], ["astral", 1, ASTRAL + "bcd efgh"]] as [string, number, string][])
    for (const ignore of ["inherit", "none"])
      F(B("WidgetType.ignoreEvent.B1"), "W.selInWidget",
        [...mount(d, [op("ext.widgets", {specs: [{from: 2 + q, name: "s", ignore}]})], {anchor: 7 + q}), op("view.focus", {view: V}), adv(50),
         st("before", sel()), op("page.collapseIn", {selector: ".w-s", offset: 1}), fire("selectionchange", {target: "document"}),
         st("after", sel()), idle(), adv(50), st("later", sel()), st("focused", op("view.hasFocus", {view: V}))],
        {before: $("before"), after: $("after"), later: $("later"), focused: $("focused")},
        {variant, note: "ignore " + ignore})

  // ===== P. a press on the placeholder (placeholder.ts:33): an empty document with placeholder "type here"
  {
    const pt = await measure([...mount("", [op("ext.placeholder", {text: "type here"})]), st("r", op("page.rect", {selector: ".cm-placeholder"}))], {r: $("r")})
    const x = pt.r.left + 20, y = (pt.r.top + pt.r.bottom) / 2
    F(B("Placeholder.ignoreEvent.B1"), "P.press",
      [...mount("", [op("ext.placeholder", {text: "type here"})]), st("focusedBefore", op("view.hasFocus", {view: V})),
       op("input.mouse", {type: "mousePressed", x, y, button: "left", clickCount: 1}),
       st("pressed", rec({gesture: op("input.read", {view: V, fields: ["mouseSelection"]}), focused: op("view.hasFocus", {view: V}), selection: sel()})),
       op("input.mouse", {type: "mouseReleased", x, y, button: "left", clickCount: 1}),
       st("released", rec({gesture: op("input.read", {view: V, fields: ["mouseSelection"]}), focused: op("view.hasFocus", {view: V}), selection: sel()}))],
      {focusedBefore: $("focusedBefore"), pressed: $("pressed"), released: $("released")})
    F(B("Placeholder.ignoreEvent.B1"), "P.mousedown",
      [...mount("", [op("ext.placeholder", {text: "type here"})]),
       st("prevented", fire("mousedown", {class: "MouseEvent", target: {selector: ".cm-placeholder"},
         init: {bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, detail: 1}})),
       st("gesture", op("input.read", {view: V, fields: ["mouseSelection"]})), st("focused", op("view.hasFocus", {view: V})), st("selection", sel())],
      {prevented: $("prevented"), gesture: $("gesture"), focused: $("focused"), selection: $("selection")})
  }

  // ===== DC. measure requests of the drop cursor (dropcursor.ts:21-22, :37-38; editorview.ts:597-610, :585-589, :764-766)
  const counts = (name: string) => st(name, rec({requests: item($("req"), "n"), reads: item($("reads"), "n")}))
  const counters = () => [st("req", op("view.countMeasures", {view: V})), st("reads", op("dropcursor.countReads", {view: V}))]
  for (const [variant, q, d] of [["ascii", 0, "abcdef\nghij"], ["astral", 1, ASTRAL + "bcdef\nghij"]] as [string, number, string][]) {
    // three dispatches of setDropCursorPos with no layout read between them, before a frame
    const eff = (pos: number) => dispatch(rec({effects: op("effect.of", {type: $("T"), value: pos})}))
    F(B("drawDropCursor.constructor.B1"), "DC.queued",
      [st("cell", op("object")), ...mount(d, [op("ext.dropCursor"), op("ext.effectCatcher", {cell: $("cell")})]),
       drag("dragover", {at: at(1 + q)}), adv(20), st("T", item($("cell"), "type")), ...counters(),
       eff(2 + q), eff(3 + q), eff(4 + q), st("pos", dpos()), counts("beforeFrame"), adv(20), counts("afterFrame"), st("el", del())],
      {pos: $("pos"), beforeFrame: $("beforeFrame"), afterFrame: $("afterFrame"), el: $("el")}, {variant})
    // three dragovers before a frame; their points are taken before the first, so that no coordsAtPos runs between them
    F(B("drawDropCursor.constructor.B1"), "DC.dragovers",
      [...mount(d, [op("ext.dropCursor")]), st("p1", at(1 + q)), st("p2", at(2 + q)), st("p3", at(3 + q)), ...counters(),
       drag("dragover", {at: $("p1")}), counts("afterFirst"), drag("dragover", {at: $("p2")}), counts("afterSecond"),
       drag("dragover", {at: $("p3")}), counts("afterThird"), st("pos", dpos()), adv(20), counts("afterFrame"), st("el", del())],
      {afterFirst: $("afterFirst"), afterSecond: $("afterSecond"), afterThird: $("afterThird"), pos: $("pos"), afterFrame: $("afterFrame"), el: $("el")},
      {variant})
  }
  // with a position set: a selection-only update, a width change of the editor's parent then a measure, a
  // reconfiguration; then, with the position cleared, the width change back
  F(B("drawDropCursor.update.B3"), "DC.geometry",
    [...mount("abcdef\nghij", [op("ext.dropCursor")]), st("p", at(2)), drag("dragover", {at: $("p")}), adv(20), ...counters(),
     dispatch({selection: {anchor: 4}}), counts("selectionOnly"), adv(20), counts("selectionOnlyFrame"),
     op("page.style", {prop: "width", value: "300px"}), op("view.requestMeasure", {view: V}), adv(20), counts("widthChange"), st("narrow", op("page.rect", {selector: ".cm-editor"})),
     dispatch(rec({effects: op("effect.appendConfig", {ext: op("list", {of: []})})})), counts("reconfigure"), adv(20), counts("reconfigureFrame"),
     drag("dragend"), st("cleared", dpos()),
     op("page.style", {prop: "width", value: ""}), op("view.requestMeasure", {view: V}), adv(20), counts("widthChangeCleared"),
     st("wide", op("page.rect", {selector: ".cm-editor"}))],
    {selectionOnly: $("selectionOnly"), selectionOnlyFrame: $("selectionOnlyFrame"), widthChange: $("widthChange"), narrowRect: $("narrow"), reconfigure: $("reconfigure"),
     reconfigureFrame: $("reconfigureFrame"), cleared: $("cleared"), widthChangeCleared: $("widthChangeCleared"), wideRect: $("wide")})
  // a drop that a highest-precedence handler handles (returns true): the observer still clears the position
  F(B("drawDropCursor.eventObservers.drop.B1"), "DC.dropHandled",
    [L(), ...mount("abcdef", [op("ext.dropCursor"), op("ext.prec", {level: "highest", ext: op("ext.handlers", {log: $("log"), kind: "handlers",
       map: {drop: {name: "H", returns: true, show: ["defaultPrevented"]}}})})]),
     drag("dragover", {at: at(2)}), st("before", dpos()), st("prevented", drag("drop")), st("after", dpos()), st("calls", copy()),
     st("doc", op("view.doc", {view: V})), adv(20), st("el", del())],
    {before: $("before"), prevented: $("prevented"), after: $("after"), calls: $("calls"), doc: $("doc"), el: $("el")})

  // ===== X. crosshairCursor's contentAttributes entry without its plugin (rectangular-selection.ts:131)
  F(B("crosshairCursor.B6"), "X.attrsOnly",
    [...mount("ab", [op("ext.crosshairAttrsOnly")]), key("keydown", 18, {altKey: true}),
     st("down", rec({style: op("view.contentStyle", {view: V}), attrs: op("view.contentAttrsStyle", {view: V})})),
     fire("mousemove", {class: "MouseEvent", init: {bubbles: true, altKey: true}}),
     st("move", rec({style: op("view.contentStyle", {view: V}), attrs: op("view.contentAttrsStyle", {view: V})}))],
    {down: $("down"), move: $("move")})

  // ===== P2. P.press in variant "astral" (written after the sections above, so that their fixture ids stay): the
  // placeholder only shows in an empty document, so the astral character is in the placeholder's text, where the press
  // lands (its first character, U+1D400, 16 px wide in the runner's font)
  {
    const text = ASTRAL + ASTRAL + "type here"
    const pt = await measure([...mount("", [op("ext.placeholder", {text})]), st("r", op("page.rect", {selector: ".cm-placeholder"}))], {r: $("r")})
    const x = pt.r.left + 8, y = (pt.r.top + pt.r.bottom) / 2
    F(B("Placeholder.ignoreEvent.B1"), "P.press",
      [...mount("", [op("ext.placeholder", {text})]), st("focusedBefore", op("view.hasFocus", {view: V})),
       op("input.mouse", {type: "mousePressed", x, y, button: "left", clickCount: 1}),
       st("pressed", rec({gesture: op("input.read", {view: V, fields: ["mouseSelection"]}), focused: op("view.hasFocus", {view: V}), selection: sel()})),
       op("input.mouse", {type: "mouseReleased", x, y, button: "left", clickCount: 1}),
       st("released", rec({gesture: op("input.read", {view: V, fields: ["mouseSelection"]}), focused: op("view.hasFocus", {view: V}), selection: sel()}))],
      {focusedBefore: $("focusedBefore"), pressed: $("pressed"), released: $("released")}, {variant: "astral"})
  }

  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-fix-2: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
