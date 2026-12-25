// S4 generator of chunk `render` (ferrum-view), part 1 (docs/parity/ferrum-view/cards/spec-auditor.md "render matcher,
// part 1"): the fixtures the matcher added to settle the entries of docs/parity/ferrum-view/raw/render-blind.jsonl
// that the pairing (tools/blind_pair.py) printed with a `cm6` outside buildtile.ts, tile.ts and docview.ts, and to give
// fixtures to the platform branches of draw-selection.ts that S2 left to a golden_note. It appends to
// docs/parity/ferrum-view/fixtures/render.jsonl after gen-4.ts's F0834 (fixtureWriter(path, false), ids from F0835);
// oracle/cm6/order.json runs it after gen-4.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/render/gen-s4.ts
// Each fixture is a program of interp.ts (its header documents every op; the ops this part added are under "S4,
// render matcher part 1"), run in the page of tools/cm6/browser.ts, each program in a fresh document and realm, on
// the page of the input's `platform` (linux when absent; ios and gecko for draw-selection.ts:128-145 and the content
// element's tab-size property, read once at module load, mirrors/cm6/view/src/browser.ts).
//
// Seed: none: every case is fixed (no draw from rng). Variants: "ascii" and "astral" where an input or output holds a
// position (S4.gapsOnly, S4.markerIdentity: the astral document puts U+1D400 first, every position after it moved by
// 2, or replaces the first line's "a" by it);
// S4.lineBreaks is itself the document of CRLF, lone CR and U+2028.
// Count: printed at the end of the run (the cases times their variants and platforms).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: the empty document with one widget added (S4.emptyDocDeco), an empty line (S4.lineBreaks);
//   single element / many: one view and two views in shadow roots of one document (S4.shadowRoot);
//   equal and duplicate elements, the same object reused: gutter markers that compare equal with another class
//     (S4.markerIdentity), mark tag names differing only in case (S4.tagCase);
//   adjacent, overlapping, nested: a decoration changed inside replaced text and next to it (S4.gapsOnly);
//   boundaries: position 0 of the empty document, a selector comma inside brackets, parentheses, quotes and after a
//     backslash (S4.selectorStrings);
//   consumer and extreme values: tabSize 8 under gecko (S4.tabSize.gecko);
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: S4.lineBreaks; the ascii and astral variants;
//   100 times the typical size: not reached by these cases (no code they reach turns on size).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/render.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 835
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "render") ITEM[r.id] = r.item_id }

const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const adv = (ms = 100) => op("clock.advance", {ms})
const rec = (o: any) => op("record", {of: o})
const take = (log: string) => op("log.take", {of: $(log)})
const cap = (e: any) => op("capture", {do: e})
const vw = $("v")
const dispatch = (spec: any, view: any = vw) => op("view.dispatch", {view, spec})
const mk = (from: number, to: number, spec: any) => op("deco.range", {of: op("deco.mark", {spec}), from, to})
const wg = (name: string) => op("widget.make", {log: $("log"), cls: "inline", name})
const wd = (pos: number, w: any) => op("deco.range", {of: op("deco.widget", {widget: w, side: 1}), from: pos})
const fieldSet = (field: string, ranges: any[]) => op("decoField.set", {of: $(field), ranges})

type Case = {name: string, behaviors: string[], platforms?: string[], variants?: string[], steps: (v: string) => any[]}
const cases: Case[] = []
const C = (c: Case) => cases.push(c)
const HIDDEN = ["v", "log", "spy", "fld", "c", "mounts", "w", "_s"]
const outOf = (steps: any[]) => Object.fromEntries(steps.filter(s => s && s.as && !HIDDEN.includes(s.as)).map(s => [s.as, $(s.as)]))

// ---- style-mod roots (mirrors/marijn/style-mod/src/style-mod.js:118-127) and setRoot (editorview.ts:893-896)
C({name: "S4.shadowRoot", behaviors: ["view.EditorView.mountStyles.B4", "view.EditorView.mountStyles.B3"], steps: () => [
  st("mounts", op("styles.watch")),
  st("v", op("view.mount", {doc: "abc", extensions: [op("ext.theme", {spec: {".shadow-k": {top: "1px"}}})]})), adv(),
  st("construct", take("mounts")),
  op("view.toShadow", {view: vw}),
  st("toShadow", take("mounts")),
  st("inShadow", op("styles.adopted", {view: vw, keys: ["shadow-k", "cm-scroller", "other-k"]})),
  st("w", op("view.mount", {doc: "xyz", extensions: [op("ext.theme", {spec: {".other-k": {top: "2px"}}})]})), adv(),
  op("view.toShadow", {view: $("w")}),
  st("secondToShadow", take("mounts")),
  st("sameSheet", op("styles.sameAdopted", {a: vw, b: $("w")})),
  st("firstAfterSecond", op("styles.adopted", {view: vw, keys: ["shadow-k", "cm-scroller", "other-k"]})),
  st("documentRank", op("styles.rank", {keys: ["cm-scroller", "shadow-k", "other-k"]})),
  op("view.setRoot", {view: vw}),
  st("backToDocument", take("mounts")),
]})

// ---- style-mod never unmounts (style-mod.js:132-170)
C({name: "S4.moduleNotRemoved", behaviors: ["view.EditorView.mountStyles.B5"], steps: () => [
  st("c", op("compartment.make")),
  st("v", op("view.mount", {doc: "abc", extensions: [op("compartment.of", {comp: $("c"), ext: op("ext.theme", {spec: {".gone-k": {top: "1px"}}})})]})), adv(),
  st("mounted", op("styles.rank", {keys: ["cm-scroller", "gone-k"]})),
  st("themeClassesBefore", op("view.themeClasses", {view: vw})),
  dispatch(rec({effects: op("effect.reconfigure", {comp: $("c"), ext: []})})), adv(),
  st("afterRemoval", op("styles.rank", {keys: ["cm-scroller", "gone-k"]})),
  st("themeClassesAfter", op("view.themeClasses", {view: vw})),
  op("view.destroy", {view: vw}),
  st("afterDestroy", op("styles.rank", {keys: ["cm-scroller", "gone-k"]})),
]})

// ---- top-level selector commas (style-mod.js:86-111 splitSelector)
C({name: "S4.selectorStrings", behaviors: ["view.buildTheme.B1"], steps: () => {
  const sels = ["[title='a,b'], .c", "[title=\"x,y\"],.d", ".e\\,f, .g", ":is(.a, [x=')']), .h", ".i[t='(']  ,  .j", "'a,b' .k, .l"]
  return sels.map((sel, i) => st("s" + i, cap(op("theme.build", {main: ".M", spec: {[sel]: {color: "red"}}}))))
}})

// ---- hideNativeSelection on the platform pages (draw-selection.ts:127-145)
C({name: "S4.drawSelection.platforms", platforms: ["ios", "gecko"],
  behaviors: ["view.hideNativeSelection.render.B1", "view.selectionBg.render.B1"], steps: () => [
  st("_s", op("state.create", {extensions: [op("ext.drawSelection")]})),
  st("themeFacet", op("state.internalFacet", {state: $("_s"), facet: "theme"})),
  st("rules", op("modules.rules", {of: op("state.facet", {state: $("_s"), facet: "styleModule"})})),
]})

// ---- the content element's tab-size property under the gecko page (editorview.ts:546, browser.ts:30)
C({name: "S4.tabSize", platforms: ["gecko"], behaviors: ["view.EditorView.updateAttrs.B2"], steps: () => [
  st("v", op("view.mount", {doc: "a\tb", extensions: [op("ext.tabSize", {size: 8})]})), adv(),
  st("content", op("view.attrs", {view: vw, which: "content"})),
  st("model", op("view.attrsModel", {view: vw})),
]})

// ---- gutter markers compared with compare/eq before their class is written (gutter.ts:401)
for (const eq of [true, false])
  C({name: "S4.markerIdentity." + (eq ? "eq" : "notEq"), variants: ["ascii", "astral"], behaviors: ["view.GutterMarker.elementClass.B2", "view.GutterMarker.elementClass.B1"], steps: v => [
    st("v", op("view.mount", {doc: (v == "astral" ? "\u{1D400}" : "a") + "\nb", extensions: [op("ext.gutter", {first: "f", others: "o", eq, byLines: true})]})), adv(),
    st("before", op("view.gutters", {view: vw})),
    dispatch({changes: {from: v == "astral" ? 4 : 3, insert: "\nc"}}), adv(),
    st("afterInsert", op("view.gutters", {view: vw})),
  ]})

// ---- mark tag names compared with == (decoration.ts:295)
C({name: "S4.tagCase", behaviors: ["view.MarkDecorationSpec.tagName.B1"], steps: () => [
  st("upperVsLower", op("deco.eq", {a: op("deco.mark", {spec: {tagName: "SPAN"}}), b: op("deco.mark", {spec: {tagName: "span"}})})),
  st("lowerVsDefault", op("deco.eq", {a: op("deco.mark", {spec: {tagName: "span"}}), b: op("deco.mark", {spec: {}})})),
  st("v", op("view.mount", {doc: "abcd", extensions: [op("ext.decorations", {ranges: [mk(0, 2, {tagName: "SPAN", class: "u"}), mk(2, 4, {tagName: "span", class: "l"})]})]})), adv(),
  st("html", op("view.html", {view: vw})),
]})

// ---- line breaks and empty lines reach the builder as the state's lines (state change.ts:3, text.ts:444)
C({name: "S4.lineBreaks", behaviors: ["view.TileBuilder.addLineStart.render.B1", "view.TileBuilder.addLineStartIfNotCovered.render.B1", "view.LineTile.start.render.B1"],
  steps: () => [
  st("v", op("view.mount", {doc: "a\r\nb\rc d\n\ne"})), adv(),
  st("docLength", op("view.docLength", {view: vw})),
  st("tiles", op("view.tiles", {view: vw})),
  st("html", op("view.html", {view: vw})),
]})

// ---- RangeSet.compare over the change set's gaps (state rangeset.ts:383-384), seen through DocView.updateInner
const pre = (v: string) => v == "astral" ? "\u{1D400}" : ""
const sh = (v: string) => (n: number) => v == "astral" ? n + 2 : n
C({name: "S4.emptyDocDeco", behaviors: ["view.findChangedDeco.render.B2", "view.findChangedDeco.render.B1"], steps: () => [
  st("log", op("list", {of: []})), st("spy", op("list", {of: []})),
  st("fld", op("decoField.make", {init: []})),
  st("v", op("view.mount", {doc: "", extensions: [op("decoField.ext", {of: $("fld")})]})), adv(),
  op("docView.spy", {view: vw, log: $("spy")}),
  dispatch(rec({effects: fieldSet("fld", [wd(0, wg("W"))])})), adv(),
  st("redraw", take("spy")),
  st("tiles", op("view.tiles", {view: vw})),
  st("calls", take("log")),
]})
C({name: "S4.gapsOnly", variants: ["ascii", "astral"], behaviors: ["view.findChangedDeco.render.B2", "view.findChangedDeco.render.B1"], steps: v => {
  const p = sh(v)
  return [
    st("spy", op("list", {of: []})),
    st("fld", op("decoField.make", {init: [mk(p(3), p(5), {class: "a"})]})),
    st("v", op("view.mount", {doc: pre(v) + "abcdefgh", extensions: [op("decoField.ext", {of: $("fld")})]})), adv(),
    op("docView.spy", {view: vw, log: $("spy")}),
    // the mark changes class inside the replaced text only
    dispatch(rec({changes: {from: p(3), to: p(5), insert: "XY"}, effects: fieldSet("fld", [mk(p(3), p(5), {class: "b"})])})), adv(),
    st("insideChange", take("spy")),
    st("tiles1", op("view.tiles", {view: vw})),
    // the mark grows past the replaced text: the part in the gap after it is a difference
    dispatch(rec({changes: {from: p(3), to: p(5), insert: "PQ"}, effects: fieldSet("fld", [mk(p(3), p(7), {class: "b"})])})), adv(),
    st("pastChange", take("spy")),
    st("tiles2", op("view.tiles", {view: vw})),
  ]
}})

// ---- a removed base theme keeps applying: its rules stay mounted and are scoped by baseThemeID, which every editor
// carries (theme.ts:8, editorview.ts:1204, style-mod.js:136-150)
C({name: "S4.baseThemeRemoved", behaviors: ["view.EditorView.mountStyles.B6", "view.EditorView.mountStyles.B5"], steps: () => [
  st("c", op("compartment.make")),
  st("v", op("view.mount", {doc: "abc", extensions: [op("compartment.of", {comp: $("c"), ext: op("ext.baseTheme", {spec: {".cm-content": {letterSpacing: "3px"}}})})]})), adv(),
  st("w", op("view.mount", {doc: "xyz", extensions: []})), adv(),
  st("withTheme", op("view.computed", {view: vw, selector: ".cm-content", prop: "letter-spacing"})),
  st("otherView", op("view.computed", {view: $("w"), selector: ".cm-content", prop: "letter-spacing"})),
  dispatch(rec({effects: op("effect.reconfigure", {comp: $("c"), ext: []})})), adv(),
  st("afterRemoval", op("view.computed", {view: vw, selector: ".cm-content", prop: "letter-spacing"})),
  st("otherAfterRemoval", op("view.computed", {view: $("w"), selector: ".cm-content", prop: "letter-spacing"})),
]})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "render"})
  const built: {behaviors: string[], input: any, platform: string}[] = []
  for (const c of cases) for (const platform of c.platforms ?? ["linux"]) for (const v of c.variants ?? [""]) {
    for (const x of c.behaviors) if (!(x in ITEM)) throw new Error("gen-s4: unknown behavior " + x)
    const steps = c.steps(v)
    const input: any = {case: c.name, ...(v ? {variant: v} : {}), ...(platform != "linux" ? {platform} : {}), steps, out: outOf(steps)}
    built.push({behaviors: c.behaviors, input, platform})
  }
  const engines: Record<string, any> = {}
  for (const pl of new Set(built.map(f => f.platform))) engines[pl] = await b.stamp(pl as any)
  const write = fixtureWriter(FIXTURES, false)
  built.forEach((f, n) => {
    const input = {...f.input, engine: engines[f.platform]}
    write(ITEM[f.behaviors[0]], f.behaviors, input, b.run(encode(input), 60000), "F" + String(FIRST_ID + n).padStart(4, "0"))
  })
  await b.close()
  console.log(`render gen-s4: ${built.length} fixtures, F${String(FIRST_ID).padStart(4, "0")} to F${String(FIRST_ID + built.length - 1).padStart(4, "0")}`)
}
main().catch(e => { console.error(e); process.exit(1) })
