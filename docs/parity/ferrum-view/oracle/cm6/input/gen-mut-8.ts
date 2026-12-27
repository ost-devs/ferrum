// Generator of chunk `input` (ferrum-view), S4 survivors, part 8 (docs/parity/ferrum-view/cards/spec-auditor.md "input
// part 8, survivors: dropcursor.ts and rectangular-selection.ts"): the cases that tell apart the forced outcomes of
// T8's mutants that no earlier fixture killed in the drop cursor (mirrors/cm6/view/src/dropcursor.ts:9-70) and the
// rectangular selection (mirrors/cm6/view/src/rectangular-selection.ts:12-73); rows of
// docs/parity/ferrum-view/raw/input-mutants.jsonl named beside each case. It appends to
// docs/parity/ferrum-view/fixtures/input.jsonl after gen-mut-7.ts's F1181 (fixtureWriter(path, false), ids from
// F1182); oracle/cm6/order.json runs it after gen-mut-7.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-mut-8.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op; this part adds none), run in the linux page
// of tools/cm6/browser.ts, each program in a fresh document and realm. The drop position is set by a dragover
// (event.fire, an untrusted DragEvent: no op of tools/cm6/page.ts starts an HTML drag) and read through the module's
// field (dropcursor.pos); the drop cursor's element is counted in the page (page.countIn), so that it is seen also after
// its plugin is gone; an exception a plugin's destroy throws is caught by PluginInstance.destroy and logged through
// the view's exception sink (mirrors/cm6/view/src/extension.ts:258-262), read with ext.exceptionSink. The rectangle's
// style is called as MouseSelection calls it (rect.style at the mousedown, rect.get for a later point,
// rect.dispatchFollow for a document change during the drag).
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
// Cases: D8.nullStaysNull (a selection change and an insertion while no drop position is set, before and after one is
// set and cleared), D8.destroyNoCursor (the view destroyed with no drop position ever set), D8.reconfigureRemoves (the
// drop cursor's extensions dropped by a reconfiguration while the element is shown), R8.noRefMidToEnd (a drag from a
// point inside a line to an empty line's end in a hidden editor, where absoluteColumn gives -1), R8.noRefEndToMid (the
// same drag reversed), R8.offShrunk (a drag starting at offset 2050 of a long line, then a change that shortens that
// line to 1900 characters, then a point in the next line).
// Variants: "ascii" and "astral" (one character of the document, named in each case, is U+1D400, two UTF-16 units, so
// every position after it is one more) for the cases whose results carry positions on text: D8.nullStaysNull,
// D8.reconfigureRemoves, R8.offShrunk. D8.destroyNoCursor carries none (its result is the exception log), and the
// R8.noRef* cases run in "ascii" only: in the hidden editor every point resolves to a line's start or end (offsets 0 and
// the empty line's), so no position of their result is measured inside a line's text.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: no drop position (D8.nullStaysNull, D8.destroyNoCursor); an empty line (R8.noRef*);
//   single element / many: one view, one drop cursor element; one to two rectangle lines (R8.noRef*, R8.offShrunk);
//   equal and duplicate elements: a line of 2100 equal characters (R8.offShrunk);
//   adjacent, overlapping, nested: the deletion ending before the start's offset (R8.offShrunk);
//   unsorted input: a drag upward (R8.noRefEndToMid);
//   boundaries: an offset above MaxOff brought below it (R8.offShrunk, 2050 to 1900); a column of -1 with offsets 0
//     (R8.noRef*);
//   consumer and extreme values: dropCursor() as basic-setup installs it, alone (D8.*); rectangularSelection() with
//     its default filter (R8.*);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ASCII and astral variants; the others not applicable (the
//     entries of this part read positions and line lengths only);
//   100 times the typical size: a 2100-character line (R8.offShrunk); the document's size is read by no entry here.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1182
const DRY = !!process.env.DRY
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-mut-7.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const adv = (ms: number) => op("clock.advance", {ms})
const dragover = (pos: number) => op("event.fire", {view: V, type: "dragover", class: "DragEvent", init: {bubbles: true, cancelable: true},
  at: op("view.pointAt", {view: V, pos, dx: 1})})
const ALT = op("let", {value: {altKey: true, button: 0}})
const inLine = (line: number, dx: number) => op("merge", {of: [op("view.pointInLine", {view: V, line, dx}), ALT]})
const ASTRAL = "\u{1D400}"
const COUNT = 9

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engine = await b.stamp("linux")
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const B = (...xs: string[]) => xs.map(x => "view." + x)
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-mut-8: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    n++
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", JSON.stringify(r))))
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
  }
  // A case in two variants: build(d, sh) gets the document maker (the astral variant puts U+1D400 in place of the
  // character at index k) and the position shift (positions after k one more in the astral variant)
  const both = (behaviors: string[], name: string, k: number, build: (d: (s: string) => string, sh: (p: number) => number) => any[], out: any, extra: any = {}) => {
    F(behaviors, name, build(s => s, p => p), out, {variant: "ascii", ...extra})
    F(behaviors, name, build(s => s.slice(0, k) + ASTRAL + s.slice(k + 1), p => p > k ? p + 1 : p), out, {variant: "astral", ...extra})
  }

  // ===== The drop position's field (dropcursor.ts:12, entry 124)
  // "abcdef\nghij" (U+1D400 at index 0 in the astral variant), no drop position: a selection change and an insertion
  // of "x" at 0 leave it null and no element is made; then a dragover at 3 sets it, a dragend clears it, and another
  // selection change leaves it null (row 236, entry 124 T: the null is mapped, mapPos(null) gives 0, the field becomes
  // 0 and the plugin makes the element)
  both(B("dropCursorPos.update.B1", "drawDropCursor.update.B1", "drawDropCursor.update.B2"), "D8.nullStaysNull", 0, (d, sh) => [
    st("v", op("view.create", {doc: d("abcdef\nghij"), extensions: [op("ext.dropCursor")]})), adv(100),
    op("view.dispatch", {view: V, specs: [{selection: {anchor: sh(2)}}]}), adv(20),
    st("afterSelect", op("record", {of: {pos: op("dropcursor.pos", {view: V}), count: op("page.countIn", {selector: ".cm-dropCursor"})}})),
    op("view.dispatch", {view: V, specs: [{changes: {from: 0, insert: "x"}}]}), adv(20),
    st("afterInsert", op("record", {of: {pos: op("dropcursor.pos", {view: V}), count: op("page.countIn", {selector: ".cm-dropCursor"})}})),
    dragover(sh(3)), adv(20),
    st("afterOver", op("record", {of: {pos: op("dropcursor.pos", {view: V}), count: op("page.countIn", {selector: ".cm-dropCursor"})}})),
    op("event.fire", {view: V, type: "dragend", class: "DragEvent", init: {bubbles: true}}),
    op("view.dispatch", {view: V, specs: [{selection: {anchor: sh(4)}}]}), adv(20),
    st("afterClearSelect", op("record", {of: {pos: op("dropcursor.pos", {view: V}), count: op("page.countIn", {selector: ".cm-dropCursor"})}}))],
    {afterSelect: $("afterSelect"), afterInsert: $("afterInsert"), afterOver: $("afterOver"), afterClearSelect: $("afterClearSelect")})

  // ===== The plugin's destroy (dropcursor.ts:69, entry 138)
  // "abc", no drop position ever set, the view destroyed: the plugin's destroy does nothing and nothing reaches the
  // exception sink (row 262, entry 138 T: this.cursor.remove() on null throws a TypeError, which
  // PluginInstance.destroy catches and logs)
  F(B("drawDropCursor.destroy.B1"), "D8.destroyNoCursor", [
    st("log", op("list", {of: []})),
    st("v", op("view.create", {doc: "abc", extensions: [op("ext.dropCursor"), op("ext.exceptionSink", {log: $("log")})]})), adv(100),
    op("view.destroy", {view: V}), st("calls", op("copy", {of: $("log")}))], {calls: $("calls")}, {variant: "ascii"})
  // "abcdef" (U+1D400 at index 0 in the astral variant), dropCursor() inside a compartment; a dragover at 2 sets the
  // position and shows the element; a reconfiguration of the compartment to nothing destroys the plugin, which removes
  // the element: none is left in the page (row 263, entry 138 F: the element stays in the scroller)
  both(B("drawDropCursor.destroy.B1"), "D8.reconfigureRemoves", 0, (d, sh) => [
    st("c", op("compartment.make")),
    st("v", op("view.create", {doc: d("abcdef"), extensions: [op("compartment.of", {comp: $("c"), ext: op("ext.dropCursor")})]})), adv(100),
    dragover(sh(2)), adv(20),
    st("before", op("record", {of: {pos: op("dropcursor.pos", {view: V}), count: op("page.countIn", {selector: ".cm-dropCursor"})}})),
    op("view.dispatch", {view: V, specs: [op("record", {of: {effects: op("effect.reconfigure", {comp: $("c"), ext: []})}})]}), adv(20),
    st("after", op("page.countIn", {selector: ".cm-dropCursor"}))], {before: $("before"), after: $("after")})

  // ===== The rectangle's mode test (rectangular-selection.ts:15, entries 430 and 431)
  // "abc\n\nxyz\n" in a hidden editor (display none, as Z.noReferenceRect F0168): coordsAtPos(viewport.from) gives no
  // rectangle, so absoluteColumn gives -1 for a point at a line's end. The points are taken while the editor is shown:
  // e1 inside line 1, e2 on the empty line 2. A drag from e1 to e2: the current point's column alone is negative, both
  // offsets 0, and the rectangle is in offset mode (row 785, entry 430 L: the current point's column is not tested,
  // column mode from column -1)
  const noRef = (name: string, first: number, second: number) => F(B("rectangleFor.B1", "rectangleFor.B2", "absoluteColumn.B1", "getPos.B1"), name, [
    st("v", op("view.create", {doc: "abc\n\nxyz\n", extensions: [op("ext.rectangularSelection"), op("ext.allowMultiple")]})), adv(100),
    st("e1", inLine(1, 17)), st("e2", inLine(2, 80)),
    op("page.style", {prop: "display", value: "none"}), adv(100),
    st("ref", op("view.coords", {view: V, pos: 0})),
    st("pts", op("list", {of: [op("view.posAtCoords", {view: V, point: $(first == 1 ? "e1" : "e2"), precise: false}),
      op("view.posAtCoords", {view: V, point: $(second == 1 ? "e1" : "e2"), precise: false})]})),
    st("s", op("rect.style", {view: V, event: $(first == 1 ? "e1" : "e2")})),
    st("r", op("rect.get", {style: $("s"), event: $(second == 1 ? "e1" : "e2"), multiple: false}))],
    {ref: $("ref"), points: $("pts"), rect: $("r")}, {variant: "ascii"})
  noRef("R8.noRefMidToEnd", 1, 2)
  // the same drag from e2 to e1: the start's column alone is negative (row 787, entry 431 L: the start's column is not
  // tested, column mode from column -1)
  noRef("R8.noRefEndToMid", 2, 1)

  // ===== The start's column above MaxOff (rectangular-selection.ts:46, entry 438)
  // 2100 "x" then "\nshort" ("shor" + U+1D400 in the astral variant, the astral character after every point); a
  // mousedown at offset 2050 of line 1 gives column -1; a deletion of 0..200 during the drag brings the start's offset
  // to 1900 and keeps its column -1, so a point at offset 2 of line 2 gives an offset-mode rectangle (row 800, entry
  // 438 F: the start's column is 2050, and the rectangle is in column mode; row 787 too)
  both(B("getPos.B1", "rectangleSelectionStyle.update.B1", "rectangleFor.B1", "rectangleFor.B2"), "R8.offShrunk", 2105, (d, sh) => [
    st("v", op("view.create", {doc: d("x".repeat(2100) + "\nshort"), extensions: [op("ext.rectangularSelection"), op("ext.allowMultiple")]})), adv(100),
    st("startPos", op("view.posAtCoords", {view: V, point: inLine(1, 16401), precise: false})),
    st("s", op("rect.style", {view: V, event: inLine(1, 16401)})),
    st("before", op("rect.get", {style: $("s"), event: inLine(2, 17), multiple: false})),
    op("rect.dispatchFollow", {style: $("s"), view: V, specs: [{changes: {from: 0, to: 200}}]}), adv(20),
    st("curPos", op("view.posAtCoords", {view: V, point: inLine(2, 17), precise: false})),
    st("after", op("rect.get", {style: $("s"), event: inLine(2, 17), multiple: false}))],
    {startPos: $("startPos"), before: $("before"), curPos: $("curPos"), after: $("after")})

  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-mut-8: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
