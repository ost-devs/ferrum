// Generator of chunk `input` (ferrum-view), run "input lengths" (docs/parity/ferrum-view/cards/spec-auditor.md "input
// lengths: input, tooltip, view", items 1 to 5, 7 and 8): amounts cm6 counts in UTF-16 units and second cursors it
// places by an offset, on text whose UTF-8 length differs, and what a press left unprevented does over its whole
// gesture. It appends to docs/parity/ferrum-view/fixtures/input.jsonl after gen-fix-3.ts's F1658 (fixtureWriter(path,
// false), ids from F1659); oracle/cm6/order.json runs it last. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-fix-4.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op), run in the linux page of
// tools/cm6/browser.ts, each program in a fresh document and realm.
//
// Cases:
//   LEN.second* (view.applyDefaultInsert.B10): a second cursor after a change outside the copy conditions keeps its old
//     offset in UTF-16 units: a longer text, a shorter one, the same length in units with another in bytes, and an
//     offset past the new end, which throws (also where the new document is as long in bytes);
//   LEN.atomicSecond (B1): the cursor after an insertion at an atomic range's edge is the transaction's whole selection;
//   LEN.copyBefore, LEN.copyAfter (B5, B9): a composition's change copied to the cursor on the next line at up to 10
//     units (20 bytes) from the main cursor, and not at 11;
//   LEN.rectWide (view.rectangleFor.B1): column mode up to 2000 units (4000 bytes) into a line, offset mode at 2001;
//   LEN.rectWrapped (view.absoluteColumn.B1): a rectangle from the end of a wrapped line to the end of another;
//   PG.* (view.handlers.mousedown.B8): whole presses, trusted, left unprevented, by the rows of design.md §4.5's table:
//     with Shift: PG.shownShift; without Shift, on the selection the platform shows: PG.shownMiddle, PG.shownSecondary,
//     PG.touchShown, PG.throwShown, the first click of PG.touchDouble "on the shown selection", and PG.touchMoveShown
//     (the pointer moves: the drag of the selection, that section's bullet "The drag of the selection"); without Shift,
//     anywhere else: PG.touchDouble, PG.touchTriple, PG.touchMove, PG.throwBeside; and PG.noTouchTriple, the clicks of
//     PG.touchTriple as the handlers treat them with no touch before (view.rangeForClick.B1 to B3).
// Variants: "ascii"; "bmp" (é, two UTF-8 bytes and one unit; 日, three); "astral" (U+1D400, four bytes and two units).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: not applicable (a second cursor, a rectangle and a shown selection need text);
//   single element / many: one, two and three clicks; one second cursor;
//   equal and duplicate elements: two cursors that meet after the change (LEN.secondLonger, astral); a text equal to the
//     replaced one before both cursors (LEN.copy*);
//   adjacent, overlapping, nested: a cursor inside an atomic range (LEN.atomicSecond), a press inside a selection (PG.shown*);
//   unsorted input: a backward selection (PG.shownShift), a rectangle dragged upwards, a move to the left (PG.touchMove);
//   boundaries: 10 and 11 units, 2000 and 2001 units, a second cursor at the document's end, a press at a word's end;
//   consumer and extreme values: 60 ms after the press, past the 50 ms of the selection's origin (PG.shownMiddle);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the first three (the change's text and the presses do not read
//     a line break);
//   100 times the typical size: lines of 2010 characters (LEN.rectWide).
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1659
const DRY = !!process.env.DRY
const ONLY = process.env.ONLY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-fix-3.ts and gen-mut-6.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = () => st("log", op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const trLog = (show: string[]) => op("ext.trLog", {log: $("log"), show})
const sels = (ranges: number[][], main = 0) => op("selection.make", {ranges, main})
const ASTRAL = "\u{1D400}"
const COUNT = 55

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engine = await b.stamp("linux")
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const tag = (extra: any) => ({variant: extra.variant, ...(extra.note ? {note: extra.note} : {})})
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any) => {
    behaviors = behaviors.map(x => "view." + x)
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-fix-4: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    n++
    if (DRY) { if (!ONLY || name.startsWith(ONLY)) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", extra.note ?? "", JSON.stringify(r)))) }
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
  }

  // ===== The protocol's default transaction (applyDefaultInsert, mirrors/cm6/view/src/domchange.ts:216-287)
  // The view over doc with cursors `at` (the first main); the change from..to -> text with the protocol's cursor at sel
  // is applied through applyDOMChangeInner; `compose` starts a composition first; a throw is recorded, with the
  // document and selection after it
  const change = (behaviors: string[], name: string, doc: string, at: number[], [from, to, text, sel]: [number, number, string, number], extra: any) =>
    F(behaviors, name, [
      L(), st("v", op("view.create", {doc, selection: sels(at.map(p => [p, p])),
        extensions: [trLog(["sel", "userEvent", "scroll", "doc"]), op("ext.allowMultiple"), ...(extra.atomic ? [op("ext.atomic", {ranges: [extra.atomic]})] : [])]})),
      adv(100), ...(extra.compose ? [op("input.set", {view: V, field: "composing", value: 0})] : []),
      st("r", op("capture", {do: op("internal.applyChange", {view: V, from, to, lines: text.split("\n"), sel: [sel, sel]})})),
      st("s", op("view.selectionFull", {view: V})), st("d", op("view.doc", {view: V})),
    ], {returned: $("r"), log: $("log"), selection: $("s"), doc: $("d")}, tag(extra))

  // LEN.second*: no composition: the second cursor keeps its old offset, counted in UTF-16 units, in the new document
  change(["applyDefaultInsert.B10"], "LEN.secondLonger", "teh\nxyz", [3, 6], [0, 3, "the best", 8], {variant: "ascii", note: "5 units longer"})
  change(["applyDefaultInsert.B10"], "LEN.secondLonger", "teh\nxyz", [3, 6], [0, 3, "thé bést", 8], {variant: "bmp", note: "5 units and 7 bytes longer"})
  change(["applyDefaultInsert.B10"], "LEN.secondLonger", "teh\nxyz", [3, 6], [0, 3, ASTRAL + "xyzw", 6], {variant: "astral", note: "3 units and 5 bytes longer, the cursors meet"})
  change(["applyDefaultInsert.B10"], "LEN.secondShorter", "tehh\nxyz", [4, 7], [0, 4, "thé", 3], {variant: "bmp", note: "1 unit shorter, the same bytes"})
  change(["applyDefaultInsert.B10"], "LEN.secondSame", "cafe\nxyz", [4, 7], [3, 4, "é", 4], {variant: "bmp", note: "the same units, 1 byte longer"})
  change(["applyDefaultInsert.B10"], "LEN.secondSame", "café\nxyz", [4, 8], [3, 4, "e", 4], {variant: "ascii", note: "the same units, 1 byte shorter, the cursor at the end"})
  change(["applyDefaultInsert.B10"], "LEN.secondSame", "cafee\nxyz", [5, 8], [3, 5, ASTRAL, 5], {variant: "astral", note: "the same units, 2 bytes longer"})
  change(["applyDefaultInsert.B10"], "LEN.secondPastEnd", "tehh\nxyz", [4, 8], [0, 4, "the", 3], {variant: "ascii", note: "1 unit shorter"})
  change(["applyDefaultInsert.B10"], "LEN.secondPastEnd", "tehh\nxyz", [4, 8], [0, 4, "thé", 3], {variant: "bmp", note: "1 unit shorter, the same bytes"})

  // LEN.atomicSecond: an insertion at an atomic range's edge, the main cursor inside: the cursor after the insert is the
  // whole selection of the transaction
  change(["applyDefaultInsert.B1"], "LEN.atomicSecond", "abXYcd\nefg", [3, 9], [2, 2, "z", 3], {atomic: [2, 4], variant: "ascii"})
  change(["applyDefaultInsert.B1"], "LEN.atomicSecond", "abXYcd\nefg", [3, 9], [2, 2, "é", 3], {atomic: [2, 4], variant: "bmp"})
  change(["applyDefaultInsert.B1"], "LEN.atomicSecond", "abXYcd\nefg", [3, 9], [4, 4, ASTRAL, 6], {atomic: [2, 4], variant: "astral", note: "after the range"})

  // LEN.copy: composing, the change's end k characters of 2 or more bytes from the main cursor, the second cursor on
  // line 2, whose text has one byte per character: copied (at the same distance in units) while k <= 10
  const E = (k: number) => "é".repeat(k), X = (k: number) => "x".repeat(k)
  for (const k of [8, 10, 11])
    change(["applyDefaultInsert.B5", ...(k > 10 ? ["applyDefaultInsert.B10"] : ["applyDefaultInsert.B9"])], "LEN.copyBefore", `ab${E(k)}\nab${X(k)}`, [2 + k, 5 + 2 * k], [1, 2, "日", 2],
      {compose: true, variant: "bmp", note: `${k} units, ${2 * k} bytes before`})
  change(["applyDefaultInsert.B5", "applyDefaultInsert.B9"], "LEN.copyBefore", `ab${ASTRAL.repeat(5)}\nab${X(10)}`, [12, 25], [1, 2, "日", 2],
    {compose: true, variant: "astral", note: "10 units, 20 bytes before"})
  for (const k of [10, 11])
    change(["applyDefaultInsert.B5", ...(k > 10 ? ["applyDefaultInsert.B10"] : ["applyDefaultInsert.B9"])], "LEN.copyAfter", `b${E(k - 1)}b\nb${X(k - 1)}b`, [1, 3 + k], [k, k + 1, "日", k + 1],
      {compose: true, variant: "bmp", note: `${k} units, ${2 * k - 1} bytes after`})

  // ===== Rectangles (rectangleFor and getPos, mirrors/cm6/view/src/rectangular-selection.ts:11-49)
  // LEN.rect: the rectangle between the points of two positions, dragged both ways
  const EV = {altKey: true, button: 0}
  const rect = (behaviors: string[], name: string, doc: string, a: any, z: any, extra: any) => {
    const at = (p: any) => op("merge", {of: [op("view.pointAt", {view: V, ...p}), op("let", {value: EV})]})
    F(behaviors, name, [
      st("v", op("view.create", {doc, extensions: [op("ext.rectangularSelection"), op("ext.allowMultiple"), ...(extra.wrap ? [op("ext.lineWrapping")] : [])]})),
      adv(100), st("a", at(a)), st("z", at(z)),
      st("points", op("list", {of: ["a", "z"].map(p => op("view.posAtCoords", {view: V, point: $(p), precise: false}))})),
      st("ref", op("view.coords", {view: V, pos: 0})), st("char", op("view.charWidth", {view: V})),
      st("s1", op("rect.style", {view: V, event: $("a")})), st("down", op("rect.get", {style: $("s1"), event: $("z")})),
      st("s2", op("rect.style", {view: V, event: $("z")})), st("up", op("rect.get", {style: $("s2"), event: $("a")})),
    ], {a: $("a"), z: $("z"), points: $("points"), ref: $("ref"), char: $("char"), down: $("down"), up: $("up")}, tag(extra))
  }
  const wide = (ch: string, len: number, off: number, variant: string, note: string) => {
    const line = ch.repeat(len / ch.length)
    rect(["rectangleFor.B1", "rectangleFor.B" + (off > 2000 ? 2 : 3), "getPos.B1", "MaxOff.B1"], "LEN.rectWide", `${line}\nabcdef\n${line}`, {pos: 3 * ch.length, dx: 1}, {pos: len + 8 + off, dx: 1}, {variant, note})
  }
  wide("é", 1510, 1500, "bmp", "1500 units, 3000 bytes")
  wide("é", 2010, 2000, "bmp", "2000 units, 4000 bytes")
  wide("é", 2010, 2001, "bmp", "2001 units, 4002 bytes")
  wide(ASTRAL, 2020, 2000, "astral", "2000 units, 4000 bytes, 1000 characters")
  // LEN.rectWrapped: both ends at the ends of wrapped lines
  const wrapped = (c1: string, k1: number, c2: string, k2: number, variant: string) => {
    const l1 = c1.repeat(k1), l2 = c2.repeat(k2), e1 = l1.length, e2 = e1 + 1 + l2.length
    rect(["absoluteColumn.B1", "getPos.B1", "rectangleFor.B3"], "LEN.rectWrapped", l1 + "\n" + l2, {pos: e1, side: -1, dx: 1}, {pos: e2, side: -1, dx: 1}, {wrap: true, variant})
  }
  wrapped("y", 100, "z", 110, "ascii")
  wrapped("é", 100, "z", 110, "bmp")
  wrapped(ASTRAL, 100, "é", 110, "astral")

  // ===== A whole press left unprevented (handlers.mousedown, mirrors/cm6/view/src/input.ts:617-643; docs/parity/
  // ferrum-view/design.md §4.5, its table)
  // PG.*: the view over "hello world\nsecond line\nthird" (the first letter U+1D400 in the astral variant) with the
  // selection `sel`; character k of line 1 starts at x 6 + 8k, its middle at y 15. Each step of `dos` is [press, move or
  // release, x, the event's button, count and modifiers, the ms the clock moves before it]; the output has, for each
  // step, the position posAtCoords gives for its point and the transactions so far, then the ranges the page shows
  // before the first press, whether each mousedown and mouseup was prevented, the number of dragstart events, the
  // gesture registered after the first press and the selection at the end. A paste is stopped in its capture (the
  // middle button on linux pastes the primary selection)
  type Do = ["press" | "move" | "release", number, any?, number?]
  const DOC = "hello world\nsecond line\nthird"
  const TYPE = {press: "mousePressed", move: "mouseMoved", release: "mouseReleased"}
  const gesture = (name: string, sel: number[], dos: Do[], extra: any = {}) => {
    for (const [variant, a, d] of [["ascii", "", 0], ["astral", ASTRAL, 1]] as [string, string, number][]) {
      const steps: any[] = [
        L(), ...(extra.throws ? [st("sink", op("list", {of: []})), st("plog", op("list", {of: []}))] : []), st("v", op("view.create", {doc: a ? a + DOC.slice(1) : DOC, selection: sels([sel.map(p => p ? p + d : 0)]),
          extensions: [trLog(["sel", "userEvent", "scroll"]), op("ext.allowMultiple"), ...(extra.ext ?? [])]})),
        adv(100), op("page.preventCapture", {type: "paste"}), op("view.focus", {view: V}), adv(60),
        op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"}), op("view.observerFlush", {view: V}), ...(extra.pre ?? []),
        st("shown", op("page.domRanges")), st("down", op("page.watchDefault", {type: "mousedown"})),
        st("up", op("page.watchDefault", {type: "mouseup"})), st("drag", op("page.watchDefault", {type: "dragstart"})),
      ], out: any = {shown: $("shown")}
      dos.forEach(([kind, x, ev = {}, ms = 0], i) => {
        if (ms) steps.push(adv(ms))
        steps.push(st("p" + i, op("view.posAtCoords", {view: V, precise: false, point: op("let", {value: {clientX: x, clientY: 15}})})),
          op("input.mouse", {type: TYPE[kind], x, y: 15, clickCount: 1, ...ev}), st("l" + i, op("copy", {of: $("log")})))
        if (!i) steps.push(st("gesture", op("gesture.read", {view: V, fields: ["dragging", "extend", "multiple"]})))
        out[i + " " + kind] = {position: $("p" + i), log: $("l" + i)}
      })
      steps.push(adv(100), st("end", op("view.selectionFull", {view: V})), st("doc", op("view.doc", {view: V})))
      F([...(extra.own ? [] : ["handlers.mousedown.B8"]), ...(extra.also ?? [])], name, steps, {...out, prevented: {mousedown: $("down"), mouseup: $("up")}, dragstarts: $("drag"), gesture: $("gesture"),
        ...(extra.throws ? {errors: $("errors"), sink: $("sink")} : {}), selection: $("end"), doc: $("doc")}, {variant, ...(extra.note ? {note: extra.note} : {})})
    }
  }
  const click = (x: number, ev: any = {}, hold = 0): Do[] => [["press", x, ev], ["release", x, ev, hold]]
  const MIDDLE = {button: "middle"}, RIGHT = {button: "right"}, SHIFT = {modifiers: 8}
  gesture("PG.shownMiddle", [2, 9], click(46, MIDDLE), {also: ["handlers.mousedown.B4"]})
  gesture("PG.shownMiddle", [2, 9], click(46, MIDDLE, 60), {note: "released 60 ms after the press", also: ["handlers.mousedown.B4"]})
  gesture("PG.shownSecondary", [2, 9], click(46, RIGHT), {also: ["handlers.mousedown.B4"]})
  gesture("PG.shownShift", [2, 9], click(46, SHIFT), {also: ["handlers.mousedown.B6", "MouseSelection.constructor.B1"]})
  gesture("PG.shownShift", [9, 2], click(46, SHIFT), {note: "a backward selection", also: ["handlers.mousedown.B6", "MouseSelection.constructor.B1"]})
  // the touch: untrusted touchstart and touchend events, which move no selection, 60 ms before the first press
  const TOUCH = {pre: ["touchstart", "touchend"].map(type => op("event.fire", {view: V, type, define: {targetTouches: []}})).concat(adv(60))}
  const doubled = (x: number): Do[] => [...click(x), ...click(x, {clickCount: 2})], tripled = (x: number): Do[] => [...doubled(x), ...click(x, {clickCount: 3})]
  gesture("PG.touchShown", [2, 9], click(46), {...TOUCH, also: ["handlers.mousedown.B1"]})
  gesture("PG.touchDouble", [0, 0], doubled(72), {...TOUCH, note: "inside a word", also: ["handlers.mousedown.B1"]})
  gesture("PG.touchDouble", [2, 9], doubled(46), {...TOUCH, note: "on the shown selection, before a space", also: ["handlers.mousedown.B1"]})
  gesture("PG.touchTriple", [0, 0], tripled(72), {...TOUCH, also: ["handlers.mousedown.B1"]})
  gesture("PG.noTouchTriple", [0, 0], tripled(72), {note: "the same presses with no touch, which the handlers prevent", also: ["rangeForClick.B1", "rangeForClick.B2", "rangeForClick.B3"], own: true})
  gesture("PG.touchMove", [0, 0], [["press", 46], ["move", 64], ["move", 87], ["release", 87]], {...TOUCH, also: ["handlers.mousedown.B1"]})
  gesture("PG.touchMove", [0, 0], [["press", 87], ["move", 64], ["move", 23], ["release", 23]], {...TOUCH, note: "to the left", also: ["handlers.mousedown.B1"]})
  gesture("PG.touchMoveShown", [2, 9], [["press", 46], ["move", 64], ["move", 95], ["release", 95]], {...TOUCH, also: ["handlers.mousedown.B1"]})
  const BOOM = {throws: true, ext: [op("ext.exceptionSink", {log: $("sink")}), op("ext.predicate", {log: $("plog"), facet: "clickAddsSelectionRange", name: "boom", rule: true, throws: true})],
    pre: [st("errors", op("page.errors"))]}
  gesture("PG.throwShown", [2, 9], click(46), {...BOOM, also: ["MouseSelection.constructor.B1"]})
  gesture("PG.throwBeside", [2, 5], click(87), {...BOOM, also: ["MouseSelection.constructor.B1"]})

  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-fix-4: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
