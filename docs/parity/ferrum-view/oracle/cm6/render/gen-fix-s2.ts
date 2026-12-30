// Second sample fix generator of chunk `render` (ferrum-view) (docs/parity/ferrum-view/cards/spec-auditor.md "render,
// second sample"): the fixtures of the cases the second sample's verifiers ran and no fixture of the chunk recorded
// (docs/parity/ferrum-view/raw/verify-drawn-3.jsonl:11, :12, :17, :28, :38; verify-drawn-4.jsonl:19), and the case of
// row 364 of raw/render-mutants.jsonl the card's items beside the mismatches name; the second run (the card's section
// "render `DROP` rows, second sample") added the cases of rows 253 and 58 (F1066 to F1069).
//   S2.theme.bracketOnly (verify-drawn-3.jsonl:11): a comma inside brackets alone, no quote, keeps one selector.
//   S2.theme.ampWord (verify-drawn-3.jsonl:12): digits after `&` are word characters of the match, with and without
//     the light and dark scopes; a non-ASCII letter after `&` is not.
//   S2.theme.customProps (verify-drawn-3.jsonl:17): property names starting with "--" keep capitals and underscores;
//     another name loses everything from its first underscore.
//   S2.gutter.classOrder (verify-drawn-3.jsonl:38): an element with a line marker, three gutter markers and a
//     gutterLineClass marker takes their classes in that order.
//   S2.cache.otherFlags (verify-drawn-3.jsonl:28): TileCache.findWidget keeps the old tile's Synced, AttrsDirty and
//     Composition flags in the tile that takes its element, and reuses a tile holding them whole.
//   S2.tile.hiddenWalk (verify-drawn-4.jsonl:19): isHidden of every tile of a drawn tree, widget buffers and <br>
//     widgets included.
//   S2.composition.afterCursorFlag (row 364, docview.ts:79 `?:` T; docs/decisions/ferrum-view.md "2026-12-27 · Q172,
//     Q174, Q177, Q178 and Q179" item 1): input's F1164 program with a cursor at a line start dispatched before the two
//     cursors, so that forcing the composition read at non-composing updates changes DocView.lastCompositionAfterCursor
//     and with it where a later composition at several cursors is copied; shown killed with
//     `python3 tools/spec_mutants.py ferrum-view render --ids 364 --cut 30 --min-ms 60000 --write`.
//   S2.composition.reusedText (row 253, buildtile.ts:473 `&&` L; the card's section "render `DROP` rows, second
//     sample"): a DOM selection left in line 1's "ab" node by a blur, the cursor moved to line 2's "ab", a composition
//     started, then a change in line 1, so that the composition read takes line 1's node and its old tile, recorded as
//     reused (docview.ts:127-128), is passed whole by preserve; shown killed with
//     `python3 tools/spec_mutants.py ferrum-view render --ids 253 --cut 30 --min-ms 60000 --write`.
//   S2.composition.textAfter (row 58, buildtile.ts:58 middle `&&` L; the same section): the same stale DOM selection,
//     the cursor in line 2's "abcd", and "Q" inserted right after line 2's "ab", whose range joins the composition's, so
//     that the emit after the composition adds text beside the composition's text tile; shown killed with
//     `python3 tools/spec_mutants.py ferrum-view render --ids 58 --cut 30 --min-ms 60000 --write`.
// It appends to docs/parity/ferrum-view/fixtures/render.jsonl after gen-mut-6.ts's F1055 (fixtureWriter(path, false),
// ids from F1056); oracle/cm6/order.json runs it after gen-mut-6.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-fix-s2.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added ext.gutter's markers,
// ext.gutterLineClass, widgetTile.make's other, tile.otherFlags, tile.hiddenWalk, ext.allowMultiple, selection.create,
// view.selectionRanges, input.set, internal.applyChange and view.domSelection), run in the page of tools/cm6/browser.ts
// (linux), each program in a fresh document and realm.
//
// Seed: none: every case is fixed (no draw from rng). Variants: "ascii" and "astral" for the cases whose input holds
// positions of a document (the astral variant puts U+1D400 before the case's text, on the first line of the gutter case
// and on a line of its own in the others). Count: printed at the end of the run (14).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty elementClass among several markers; a tile with no widget flags (otherFlags);
//   single element / many: one selector and a comma list of two; one marker and four on one element; one cursor and
//     two; one composition node, its text found on two lines;
//   equal and duplicate elements: a widget object equal by eq to the cached one (eqOther);
//   adjacent, overlapping, nested: a comma inside brackets; adjacent widget buffers and widgets; a cursor between two
//     adjacent text nodes;
//   boundaries: the end of the `&\w*` match (a digit, a non-ASCII letter); a cursor at a line start;
//   consumer and extreme values: the base theme's own "--scroll-offset" (mirrors/cm6/view/src/theme.ts:53) is a "--"
//     name; merge's and the active line's gutter classes (mirrors/cm6/merge/src/unified.ts:50, :338,
//     mirrors/cm6/merge/src/deco.ts:43, mirrors/cm6/view/src/gutter.ts:531) are one class per marker, as here;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the variants; the theme and cache cases hold no position of a
//     document; a BMP letter after `&`; no case turns on a line break other than "\n";
//   100 times the typical size: not reached: each decision reads one selector, one property name, one gutter element,
//     one cached tile or one composition.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"

const FIXTURES = "docs/parity/ferrum-view/fixtures/render.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1056
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "render") ITEM[r.id] = r.item_id }
/** "TextTile.coordsIn.B5" -> "view.TextTile.coordsIn.render.B5" */
const V = (...xs: string[]) => xs.map(x => { const i = x.lastIndexOf(".B"); return `view.${x.slice(0, i)}.render${x.slice(i)}` })

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const cap = (e: any) => op("capture", {do: e})
const adv = (ms = 100) => op("clock.advance", {ms})
const vw = $("v")
const A = "\u{1D400}"
const AA = ["ascii", "astral"]
const L = (as = "log") => st(as, op("list", {of: []}))
const build = (spec: any, scopes?: any) => cap(op("theme.build", scopes === undefined ? {main: ".M", spec} : {main: ".M", spec, scopes}))

type Case = {name: string, behaviors: string[], platforms?: string[], variants?: string[], steps: (v: string) => any[]}
export const cases: Case[] = []
const C = (c: Case) => cases.push(c)
const HIDDEN = ["v", "log", "line", "t", "t1", "t2", "A", "A2", "snap"]
/** the caches, tiles and found tiles of S2.cache.otherFlags */
const hidden = (n: string) => HIDDEN.includes(n) || /^[ctg](exactOther|eqOther|breakAfter|otherFlags)$/.test(n)
export const outOf = (steps: any[]) => Object.fromEntries(steps.filter(s => s && s.as && !hidden(s.as)).map(s => [s.as, $(s.as)]))

// ---- buildTheme.B1: a comma inside brackets alone (no quote around it) does not split the selector
C({name: "S2.theme.bracketOnly", behaviors: ["view.buildTheme.B1"], steps: () => [
  st("bracket", build({"[a=b,c], .d": {color: "red"}})),
  st("bracketNested", build({"[a=b,c]:is(.e, .f), .g": {color: "red"}})),
]})

// ---- buildTheme.B2: the match /&\w*/ takes digits and underscores, not a non-ASCII letter
C({name: "S2.theme.ampWord", behaviors: ["view.buildTheme.B2", "view.buildTheme.B3"], steps: () => [
  st("digit", build({"&2x": {color: "red"}})),
  st("digitScoped", build({"&light2": {color: "red"}}, "lightDark")),
  st("digitOwnScope", build({"&w2 .x": {color: "red"}}, {"&w2": ".W"})),
  st("nonAscii", build({"&\u00e9": {color: "red"}})),
  st("nonAsciiScoped", build({"&light\u00e9": {color: "red"}}, "lightDark")),
]})

// ---- buildTheme.B7: a "--" name is written as given; another loses everything from its first "_"
C({name: "S2.theme.customProps", behaviors: ["view.buildTheme.B7"], steps: () => [
  st("props", build({".x": {"--myVar_x": "1", "--A": "2", "borderTopWidth_2": "1px", "a_b_c": "1", "-_x": "3"}})),
]})

// ---- GutterMarker.elementClass.B1: an element holding several markers takes each one's class in order: the line
// marker first (gutter.ts:307-308 unshift), then the gutter's own markers in set order (the order given, sorted by from), then gutterLineClass's
// (gutter.ts:305-306); an empty elementClass adds nothing. Markers on the second line ("abc\ndef", from 4; the astral
// variant's first line "\u{1D400}bc" moves it to 5)
C({name: "S2.gutter.classOrder", variants: AA, behaviors: ["view.GutterMarker.elementClass.B1"], steps: v => {
  const l2 = v == "astral" ? 5 : 4
  return [
    st("v", op("view.mount", {doc: (v == "astral" ? A : "a") + "bc\ndef", extensions: [
      op("ext.gutter", {class: "g", first: "lm0", others: "lm", markers: [["r3", 0], ["r1", l2], ["r2", l2], ["", l2]]}),
      op("ext.gutterLineClass", {markers: [["lc0", 0], ["lc", l2]]}),
    ]})), adv(),
    st("gutters", op("view.gutters", {view: vw})),
  ]
}})

// ---- TileCache.findWidget.render.B5: the old tile's flags other than the widget flags and BreakAfter (Synced,
// AttrsDirty, Composition) are kept in the new tile that takes its element (buildtile.ts:345), and do not stop a full
// reuse (buildtile.ts:340 compares only the widget flags and BreakAfter). Detached tiles in a cache of their own each
const flagCases: [string, string, string[], number, string, number, string][] = [
  // name, old tile's letters, old tile's other flags, old length, widget found ("A" the same object, "A2" another eq one), new length, new letters
  ["exactOther", "B", ["Synced", "AttrsDirty"], 0, "A", 0, "B"],
  ["eqOther", "B", ["Synced", "AttrsDirty"], 0, "A2", 0, "B"],
  ["breakAfter", "B#", ["Synced", "AttrsDirty"], 0, "A", 0, "B"],
  ["otherFlags", "", ["Synced", "AttrsDirty", "Composition"], 2, "A", 2, "SE"],
]
C({name: "S2.cache.otherFlags", behaviors: V("TileCache.findWidget.B5", "TileCache.findWidget.B4"), steps: () => [
  L(), st("v", op("view.mount", {doc: "abc"})),
  st("A", op("widget.make", {log: $("log"), cls: "inline", name: "A"})),
  st("A2", op("widget.make", {log: $("log"), cls: "inline", name: "A2", key: "A"})),
  ...flagCases.flatMap(([name, oldL, other, oldLen, w, len, newL]) => [
    st("c" + name, op("cache.make", {view: vw})),
    st("t" + name, op("widgetTile.make", {widget: $("A"), length: oldLen, flags: oldL, other})),
    op("cache.add", {cache: $("c" + name), tiles: op("list", {of: [$("t" + name)]})}),
    st("g" + name, op("cache.findWidget", {cache: $("c" + name), widget: $(w), length: len, flags: newL})),
    st(name, op("record", {of: {
      same: op("same", {a: $("g" + name), b: $("t" + name)}),
      sameDom: op("same", {a: op("tile.dom", {of: $("g" + name)}), b: op("tile.dom", {of: $("t" + name)})}),
      tile: op("tile.describe", {of: $("g" + name)}), flags: op("tile.flags", {of: $("g" + name)}),
      other: op("tile.otherFlags", {of: $("g" + name)}), oldOther: op("tile.otherFlags", {of: $("t" + name)}),
      reused: op("cache.reusedOf", {cache: $("c" + name), tile: $("t" + name)}),
    }})),
  ]),
  st("calls", op("log.take", {of: $("log")})),
]})

// ---- Tile.isHidden.render.B1: every tile of a drawn tree, widget buffers and <br> widgets included. "abc\n\nxy" with
// a side 1 widget P at 1, a hidden side -1 widget H at 2, a replacement without widget of 2-3 and a side 1 widget Q at
// the end of "xy"; the empty line and the line ending in Q get a <br> widget (buildtile.ts:663 BreakWidget), the
// widgets get buffers. The astral variant puts "\u{1D400}\n" before, moving every position by 3
C({name: "S2.tile.hiddenWalk", variants: AA, behaviors: V("Tile.isHidden.B1"), steps: v => {
  const p = (n: number) => v == "astral" ? n + 3 : n
  const W = (name: string, cls = "inline") => op("widget.make", {log: $("log"), cls, name})
  return [
    L(), st("v", op("view.mount", {doc: (v == "astral" ? A + "\n" : "") + "abc\n\nxy", extensions: [op("ext.decorations", {ranges: [
      op("deco.range", {of: op("deco.widget", {widget: W("P"), side: 1}), from: p(1)}),
      op("deco.range", {of: op("deco.widget", {widget: W("H", "hidden"), side: -1}), from: p(2)}),
      op("deco.range", {of: op("deco.replace", {}), from: p(2), to: p(3)}),
      op("deco.range", {of: op("deco.widget", {widget: W("Q"), side: 1}), from: p(7)}),
    ]})]})), adv(),
    st("walk", op("tile.hiddenWalk", {of: op("tile.at", {view: vw, path: []})})),
  ]
}})

// ---- Row 364 (docview.ts:79 `?:`, forced T): input's F1164 (case N.flagFromSingleRange) in this chunk's interpreter.
// "abcd" with an EditContext formatting mark on 2-4; a composition at 0 ("Q", the cursor to 1), then the composition
// ends and the selection becomes the cursors 3 and 5 (the mark now on "cd", 3-5, the main cursor between the text
// nodes "Qab" and "cd"); a composition inserts "X" at 3. Where the composition is copied to the other cursor turns on
// DocView.lastCompositionAfterCursor (docview.ts:603-611), which findCompositionNode writes: under the forced side the
// update that sets the two cursors runs it too (findCompositionRange(view, changes, -1)), with the DOM selection of
// that moment
C({name: "S2.composition.afterCursorFlag", behaviors: V("DocView.update.B8"), variants: AA, steps: v => {
  const p = (n: number) => v == "astral" ? n + 3 : n
  return [
    L(), st("v", op("view.mount", {doc: (v == "astral" ? A + "\n" : "") + "abcd", extensions: [op("ext.allowMultiple")]})), adv(),
    op("view.dispatch", {view: vw, spec: op("record", {of: {effects: op("effect.editContextFormatting", {ranges: [
      op("deco.range", {of: op("deco.mark", {spec: {attributes: {style: "color: red"}}}), from: p(2), to: p(4)})]})}})}),
    op("view.focus", {view: vw}), adv(20), op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"}),
    op("input.set", {view: vw, field: "composing", value: 0}),
    st("r1", op("internal.applyChange", {view: vw, from: p(0), to: p(0), text: "Q", sel: [p(1), p(1)]})),
    st("sel1", op("view.domSelection", {view: vw})),
    op("input.set", {view: vw, field: "composing", value: -1}),
    op("view.dispatch", {view: vw, spec: {selection: {anchor: p(0)}}}),
    adv(20), op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"}),
    st("sel0", op("view.domSelection", {view: vw})),
    op("view.dispatch", {view: vw, spec: op("record", {of: {selection: op("selection.create", {ranges: [[p(3), p(3)], [p(5), p(5)]]})}})}),
    adv(20), op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"}),
    st("sel2", op("view.domSelection", {view: vw})),
    op("input.set", {view: vw, field: "composing", value: 0}),
    st("r2", op("internal.applyChange", {view: vw, from: p(3), to: p(3), text: "X", sel: [p(4), p(4)]})),
    st("selection", op("view.selectionRanges", {view: vw})),
    st("doc", op("view.docText", {view: vw})),
  ]
}})

// ---- TileUpdate.preserve.B6 (row 253, buildtile.ts:473 `&&` L): a text tile passed whole that the composition read
// has already recorded as reused (docview.ts:127-128) is not kept: its text is added as new text. The view's DOM
// selection is left in line 1's "ab" text node (the view blurred), the state's cursor moved into line 2's "ab", and a
// change in line 1's mark, made while a composition has started, reads line 1's node as the composition at line 2.
C({name: "S2.composition.reusedText", behaviors: V("TileUpdate.preserve.B6", "DocView.updateInner.B4"), variants: AA, steps: v => {
  const p = (n: number) => v == "astral" ? n + 3 : n
  return [
    st("v", op("view.mount", {doc: (v == "astral" ? A + "\n" : "") + "abxy\nab", extensions: [
      op("ext.decorations", {ranges: [op("deco.range", {of: op("deco.mark", {spec: {class: "m"}}), from: p(2), to: p(4)})]})]})), adv(),
    op("view.focus", {view: vw}), adv(20),
    op("view.dispatch", {view: vw, spec: {selection: {anchor: p(1)}}}), adv(20),
    st("sel1", op("view.domSelection", {view: vw})),
    op("view.blur", {view: vw}), adv(20),
    op("view.dispatch", {view: vw, spec: {selection: {anchor: p(6)}}}), adv(20),
    st("sel2", op("view.domSelection", {view: vw})),
    st("snap", op("view.tileSnapshot", {view: vw})),
    st("runs", op("list", {of: []})), op("tileUpdate.spy", {log: $("runs")}),
    op("input.set", {view: vw, field: "composing", value: 0}),
    op("view.dispatch", {view: vw, spec: {changes: {from: p(3), insert: "Q"}}}),
    st("kept", op("view.tilesKept", {view: vw, since: $("snap")})),
    st("html", op("view.html", {view: vw})),
    st("doc", op("view.docText", {view: vw})),
  ]
}})

// ---- TileBuilder.addText.B2 (row 58, buildtile.ts:58 middle `&&` L): text emitted right after the composition's text
// tile in the same parent becomes a tile of its own, the composition tile not being joined. The DOM selection is left
// in line 1's "ab" node (the view blurred), the cursor moved into line 2's "abcd" at 1, and "Q" inserted right after
// line 2's "ab" while a composition has started: the composition read takes line 1's node as line 2's "ab", and the
// insertion's range, touching it, joins it, so that the emit after the composition adds "Q" beside the node's tile.
C({name: "S2.composition.textAfter", behaviors: V("TileBuilder.addText.B2", "DocView.updateInner.B4"), variants: AA, steps: v => {
  const p = (n: number) => v == "astral" ? n + 3 : n
  return [
    st("v", op("view.mount", {doc: (v == "astral" ? A + "\n" : "") + "ab\nabcd"})), adv(),
    op("view.focus", {view: vw}), adv(20),
    op("view.dispatch", {view: vw, spec: {selection: {anchor: p(1)}}}), adv(20),
    st("sel1", op("view.domSelection", {view: vw})),
    op("view.blur", {view: vw}), adv(20),
    op("view.dispatch", {view: vw, spec: {selection: {anchor: p(4)}}}), adv(20),
    st("sel2", op("view.domSelection", {view: vw})),
    st("snap", op("view.tileSnapshot", {view: vw})),
    st("runs", op("list", {of: []})), op("tileUpdate.spy", {log: $("runs")}),
    op("input.set", {view: vw, field: "composing", value: 0}),
    op("view.dispatch", {view: vw, spec: {changes: {from: p(5), insert: "Q"}}}),
    st("kept", op("view.tilesKept", {view: vw, since: $("snap")})),
    st("html", op("view.html", {view: vw})),
    st("doc", op("view.docText", {view: vw})),
  ]
}})

export function inputs() {
  const built: {behaviors: string[], platform: string, input: any}[] = []
  for (const c of cases) for (const platform of c.platforms ?? ["linux"]) for (const v of c.variants ?? [""]) {
    const steps = c.steps(v)
    const input: any = {case: c.name, ...(v ? {variant: v} : {}), ...(platform != "linux" ? {platform} : {}), steps, out: outOf(steps)}
    built.push({behaviors: c.behaviors, platform, input})
  }
  return built
}

async function main() {
  const built = inputs()
  for (const f of built) for (const x of f.behaviors) if (!(x in ITEM)) throw new Error("gen-fix-s2: unknown behavior " + x)
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const engines: Record<string, any> = {}
  for (const pl of new Set(built.map(f => f.platform))) engines[pl] = await b.stamp(pl as any)
  const write = fixtureWriter(FIXTURES, false)
  built.forEach((f, n) => {
    const input = {...f.input, engine: engines[f.platform]}
    write(ITEM[f.behaviors[0]], f.behaviors, input, b.run(encode(input), 60000), "F" + String(FIRST_ID + n).padStart(4, "0"))
  })
  await b.close()
  console.log(`render gen-fix-s2: ${built.length} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + built.length - 1).padStart(4, "0")}`)
}
if (process.argv[1] && fileURLToPath(import.meta.url) == process.argv[1]) main().catch(e => { console.error(e); process.exit(1) })
