// S4 item 4 generator of chunk `decoration` (ferrum-view): the fixtures the item 4 fix run (docs/parity/ferrum-view/
// cards/spec-auditor.md "decoration, item 4") wrote for the cases of S4 item 3's mismatches (raw/verify-drawn-1.jsonl)
// that no earlier fixture recorded. It appends to docs/parity/ferrum-view/fixtures/decoration.jsonl after gen-s4.ts's
// F0386 (fixtureWriter(path, false), ids from F0387); oracle/cm6/order.json runs it after gen-s4.ts. Run from the
// repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/decoration/gen-fix.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added widget.make's cls "E" and
// `className`), run in the page of tools/cm6/browser.ts (linux), each program in a fresh document and realm. Case
// names start with "fix.".
//
// Seed: none: every case is fixed (no draw from rng); the cases are the probe cases the verifier's notes name
// (.scratch/verifier/a0727dabc7a6abc3a/p127.ts `map inc`, `map block`, `map gap`; pg132.ts; p287.ts).
// Count: 9 fixtures.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: deletions that empty a replace (3-5 deleted) and that cover it (2-6);
//   single element / many: a replace alone in its set against the same replace with a mark in its chunk after it;
//     several widgets at one position;
//   equal and duplicate elements: widgets of one class at one position with distinct sides;
//   adjacent, overlapping, nested: a widget inside a mark's range; an inline widget next to a replace with a widget;
//   boundaries: insertions at a replace's start and end and at a widget's position; a deletion starting or ending at
//     the replace's edges; sides at the clamp (-20000, 20000, 10000) and around 0 (1e-9, -0.5, 0, absent, NaN);
//   consumer and extreme values: side 1 (placeholder.ts:44), side -1 and 1 on block widgets (merge/src/deco.ts:149,
//     :209), side -1 inline (merge/src/unified.ts:311), side absent (lint.ts:150, autocomplete snippet.ts:87);
//     isBlockGap (docview.ts:492), block replace with no inclusive option;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: astral insertions in the mapping cases; the editable case
//     draws its widgets in a line holding an astral character (positions do not turn on the text there);
//   100 times the typical size: not reached: the cases are single ranges mapped through single changes, and the
//     chunk drop they show turns on chunk extents, recorded at small size.
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"

const FIXTURES = "docs/parity/ferrum-view/fixtures/decoration.jsonl"
const FIRST_ID = 387
const A = "\u{1F600}"

// --- program builders (as in gen-s4.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const let_ = (v: any) => op("let", {value: v})
const rec = (o: any) => op("record", {of: o})
const mount = (doc: any, extensions: any[], as = "v") => [st(as, op("view.mount", {doc, extensions})), op("clock.advance", {ms: 100})]
const listOf = (set: any) => op("set.list", {of: set})
const mk = (spec: any) => op("decoration.mark", {spec: let_(spec)})
const wd = (spec: any) => op("decoration.widget", {spec: rec(spec)})
const rp = (spec: any) => op("decoration.replace", {spec: rec(spec)})
const range = (deco: any, from: number, to?: number) => op("deco.range", {deco, from, ...(to !== undefined ? {to} : {})})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "decoration"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = 0, t0 = Date.now()
  const F = (item: string, behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    const input = {steps, out, case: name, ...extra, engine}
    write(item, behaviors, input, b.run(input), `F${String(FIRST_ID + n).padStart(4, "0")}`); n++
  }

  // ===== decoration.ts / state RangeSet.map: a replace inclusive on both sides, alone in its set (its chunk is 3-5,
  // which a deletion of 2-6 strictly covers: state rangeset.ts:314-328 drops the chunk, change.ts:150 "cover") against
  // the same replace with a mark at 8-9 in its chunk (the chunk 3-9 is not covered, so the replace is mapped)
  // (view.Decoration^replace.B3; raw/verify-drawn-1.jsonl:9). The document has length 10.
  const maps = (ranges: any[]) => {
    const m = (changes: any) => listOf(op("set.map", {of: $("s"), changes, length: 10}))
    return {steps: [st("s", op("decoration.set", {of: ranges, sort: true})),
      st("insAt3", m({from: 3, insert: "X"})), st("insAt5", m({from: 5, insert: "X"})),
      st("insAstralAt3", m({from: 3, insert: A})), st("insAstralAt5", m({from: 5, insert: A})),
      st("delInside", m({from: 3, to: 5})), st("delAround", m({from: 2, to: 6})),
      st("delBefore", m({from: 2, to: 4})), st("delAfter", m({from: 4, to: 6}))],
      out: {insAt3: $("insAt3"), insAt5: $("insAt5"), insAstralAt3: $("insAstralAt3"), insAstralAt5: $("insAstralAt5"),
        delInside: $("delInside"), delAround: $("delAround"), delBefore: $("delBefore"), delAfter: $("delAfter")}}
  }
  for (const [name, spec, bs] of [
    ["inclusive", {inclusive: true}, ["view.ReplaceDecorationSpec.inclusive.B1"]],
    ["block", {block: true}, ["view.ReplaceDecorationSpec.block.B1"]],
    ["gap", {isBlockGap: true}, []],
  ] as [string, any, string[]][]) {
    for (const [where, extra] of [["alone", []], ["markAfter", [range(mk({class: "edge"}), 8, 9)]]] as [string, any[]][]) {
      const {steps, out} = maps([range(rp(spec), 3, 5), ...extra])
      F("view.cm6.127", ["view.Decoration^replace.B3", "view.DecorationSet.B1", ...bs], `fix.map.replace.${name}.${where}`, steps, out)
    }
  }

  // ===== decoration.ts / tile.ts: the editable getter of a widget, read by WidgetTile.of (tile.ts:485-486): the
  // default (false) sets contentEditable "false" on the widget's DOM, an override returning true leaves it as toDOM
  // made it ("inherit") (view.WidgetType.B2; raw/verify-drawn-1.jsonl:26, the verifier's pg132.ts)
  F("view.cm6.132", ["view.WidgetType.B2"], "fix.widget.editable", [
    st("wv", op("widget.make", {cls: "V", className: "wv"})), st("we", op("widget.make", {cls: "E", className: "we"})),
    st("wr", op("widget.make", {cls: "E", className: "wr"})), st("wb", op("widget.make", {cls: "E", className: "wb"})),
    st("wbv", op("widget.make", {cls: "V", className: "wbv"})),
    st("set", op("decoration.set", {sort: true, of: [
      range(wd({widget: $("wbv"), block: true, side: -1}), 0), range(wd({widget: $("wb"), block: true, side: 1}), 0),
      range(wd({widget: $("wv")}), 1), range(wd({widget: $("we"), side: 1}), 1), range(rp({widget: $("wr")}), 4, 5)]})),
    ...mount("a" + A + "bc", [op("ext.decorations", {set: $("set")})]),
    st("defaultInline", op("view.query", {view: $("v"), selector: ".wv"})),
    st("editableInline", op("view.query", {view: $("v"), selector: ".we"})),
    st("editableReplace", op("view.query", {view: $("v"), selector: ".wr"})),
    st("editableBlock", op("view.query", {view: $("v"), selector: ".wb"})),
    st("defaultBlock", op("view.query", {view: $("v"), selector: ".wbv"})),
    st("internalDefault", op("widget.internal", {of: $("wv"), name: "editable"})),
    st("internalOverride", op("widget.internal", {of: $("we"), name: "editable"}))],
    {defaultInline: $("defaultInline"), editableInline: $("editableInline"), editableReplace: $("editableReplace"),
      editableBlock: $("editableBlock"), defaultBlock: $("defaultBlock"), internalDefault: $("internalDefault"),
      internalOverride: $("internalOverride")})

  // ===== decoration.ts / state RangeSet.map: a widget's side decides on which side of an insertion at its position it
  // falls (a point maps with its startSide as the assoc side, state rangeset.ts:138); a widget at 2 in a set with a mark
  // 0-6, mapped through an insertion of "X" and of an astral character at 2 (view.WidgetDecorationSpec.side.B1;
  // raw/verify-drawn-1.jsonl:47, the verifier's p287.ts). Sides include the consumer values (1, -1, absent; block 1 and
  // -1).
  const sides: [string, any, boolean][] = [["absent", undefined, false], ["0", 0, false], ["1", 1, false], ["m1", -1, false],
    ["half", 0.5, false], ["mHalf", -0.5, false], ["tiny", 1e-9, false], ["10000", 10000, false], ["20000", 20000, false],
    ["m20000", -20000, false], ["NaN", {js_number: "NaN"}, false], ["block1", 1, true], ["blockM1", -1, true]]
  const at2 = (changes: any) => op("map", {over: op("list", {of: sides.map(([k]) => $("s_" + k))}), as: "x",
    do: listOf(op("set.map", {of: $("x"), changes, length: 10}))})
  F("view.cm6.287", ["view.WidgetDecorationSpec.side.B1"], "fix.widget.side.mapInsert", [
    st("w", op("widget.make", {cls: "V"})), st("mark", mk({class: "m"})),
    ...sides.map(([k, side, block]) => st("s_" + k, op("decoration.set", {sort: true, of: [range($("mark"), 0, 6),
      range(wd({widget: $("w"), ...(side !== undefined ? {side} : {}), ...(block ? {block: true} : {})}), 2)]}))),
    st("insX", at2({from: 2, insert: "X"})), st("insAstral", at2({from: 2, insert: A}))],
    {insX: $("insX"), insAstral: $("insAstral")},
    {note: "insX and insAstral list one mapped set per side, in this order: absent, 0, 1, -1, 0.5, -0.5, 1e-9, 10000, 20000, -20000, NaN, block 1, block -1"})
  // order of widgets at one position, lower side first, given out of order (sort true)
  F("view.cm6.287", ["view.WidgetDecorationSpec.side.B1"], "fix.widget.side.order", [
    st("w", op("widget.make", {cls: "V"})),
    st("s", op("decoration.set", {sort: true, of: [range(wd({widget: $("w"), side: 5}), 2), range(wd({widget: $("w"), side: -3}), 2),
      range(wd({widget: $("w"), side: 2}), 2), range(wd({widget: $("w")}), 2)]})),
    st("l", listOf($("s")))], {list: $("l")})

  await b.close()
  console.error(`decoration gen-fix: ${n} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + n - 1).padStart(4, "0")}, ${((Date.now() - t0) / n).toFixed(0)} ms per program`)
}
main().catch(e => { console.error(e); process.exit(1) })
