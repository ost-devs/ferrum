// S5 generator of chunk `heights` (ferrum-view), the run *Hidden geometry* (docs/parity/ferrum-view/cards/spec-auditor.md
// "hidden geometry: heights"; docs/parity/ferrum-view/plan.md "S5: the calls", "Runs ordered"; the decision:
// docs/decisions/ferrum-view.md "2026-12-30 · S5 call 3", Q59). Its fixtures show what ViewState.measure does before it
// returns 0 for an editor not in view, with no scroll target and out of the window (mirrors/cm6/view/src/viewstate.ts:279-300,
// :324): the scale, the content padding and the scroller's width are stored, and the flags they set are dropped with the
// return; and what the updates report once the editor is shown again. It appends to
// docs/parity/ferrum-view/fixtures/heights.jsonl after gen-combo.ts's F0927 (fixtureWriter(path, false), ids from F0928);
// oracle/cm6/order.json runs it after gen-combo.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/heights/gen-s5.ts
// (DRY=1 prints each case's output instead of writing it; ONLY=<case prefix> limits a dry run; OUT=<path> writes a
// fresh file there instead.) Each fixture is a program of interp.ts (its header documents every op; this run added
// none), built here as data and run in the page of tools/cm6/browser.ts (linux), each program in a fresh document and
// realm. Case names start with "s5.". Every case mounts a view on the page's 600 by 400 px editor (<div id="editor">,
// position absolute at the page's top left) with an update listener (ext.updateLog), measured by view.requestMeasure
// then clock.advance 16. The editor is moved out of the window by setting its parent's top to 5000px (the window is
// 600 px high): its content then has no visible rectangle (inView false), it has no scroll target (none is ever
// dispatched), and its outer element does not intersect the window; it is shown again by setting top back to 0px.
// Each snapshot (`snap`) is read after a measure: the update log's entries since the last snapshot (each update's
// viewportChanged, viewportMoved, heightChanged, geometryChanged, docChanged, selectionSet, focusChanged),
// documentPadding, and the ViewState fields the measure stores. No expected value is written here.
//
// Cases:
//   s5.hidden.paddingWidth   the card's program: hidden; the content's padding changes (a theme appended by a
//                            dispatch: padding-top 20px, padding-bottom 10px), measure; the parent's width becomes
//                            400px, measure; shown again, measure; one more measure.
//   s5.shown.paddingWidth    the same steps with the editor kept in the window (control: the flags each change sets).
//   s5.hidden.padding        hidden; the padding alone changes; shown again.
//   s5.hidden.widthWide      hidden; the parent's width alone changes, in a document whose first line (200 units,
//                            1600 px) keeps the content wider than the scroller at both widths, so that only the
//                            scroller's width (editorWidth, viewstate.ts:297-300) changes and not the content's
//                            (contentDOMWidth, :326-330).
//   s5.hidden.scale          hidden; the parent is scaled 2 on both axes (transform scale(2)); shown again.
//
// Variants (descriptive key `variant`): ascii and astral. Each unit of text is "x" or U+1D400 (both advance 8 px in
// tools/cm6/browser/ferrum-test.ttf, so the geometry is the same and every position doubles in astral). No position is
// passed by a program; the viewport each snapshot reads is a position (view.viewport, interp.ts header).
//
// Seed: none: every case is fixed (no draw from rng).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: not exercised (the decision at viewstate.ts:324 reads geometry, not the document; every case draws
//     1000 lines);
//   single element / many: one change while hidden (s5.hidden.padding, s5.hidden.widthWide, s5.hidden.scale), two
//     changes each followed by a measure (s5.hidden.paddingWidth);
//   equal and duplicate elements: a measure after the one that shows the editor again, with nothing changed;
//   adjacent, overlapping, nested: the scroller's width changed with and without the content's width (s5.hidden.paddingWidth,
//     s5.hidden.widthWide);
//   boundaries: the editor 5000 px below the window's top (out of it), then at 0 (inside it);
//   consumer and extreme values: a CSS scale of 2, a padding of 20 and 10 px;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral (the decision reads geometry, not line
//     breaks: gen-1.ts and gen-2.ts hold the other classes);
//   100 times the typical size: not exercised (no decision here turns on size);
//   dimensions of the package: wrapping off (the default), the viewport's edges in a document taller than the editor
//     (1000 lines in a 300 px editor), the window's edge.
import {fixtureWriter} from "@harness/lib"
import {openBrowser} from "@harness/browser"
import {readFileSync} from "node:fs"
import {fileURLToPath} from "node:url"
import {dirname, join} from "node:path"

const HERE = dirname(fileURLToPath(import.meta.url))
const BASE = join(HERE, "..", "..", "..")
const ITEM = new Map<string, string>(readFileSync(join(BASE, "raw", "behaviors.jsonl"), "utf8").split("\n")
  .filter(Boolean).map(l => JSON.parse(l)).filter(r => r.chunk === "heights").map(r => [r.id, r.item_id]))
const FIRST_ID = 928

type V = {$: string}
class P {
  steps: any[] = []
  private i = 0
  /** A step whose value is kept. */
  s(op: string, args: any = {}): V { const as = "v" + this.i++; this.steps.push({op, ...args, as}); return {$: as} }
  /** A step run for its effect. */
  d(op: string, args: any = {}): void { this.steps.push({op, ...args}) }
}

const AA = ["ascii", "astral"]
const UNIT: Record<string, string> = {ascii: "x", astral: "\u{1D400}"}
/** A document of n lines, the first of `first` units and the others of one unit: built in the page (repeat, concat). */
const doc = (p: P, v: string, n: number, first = 1): V =>
  p.s("concat", {of: [p.s("repeat", {text: UNIT[v], count: first}), p.s("repeat", {text: "\n" + UNIT[v], count: n - 1})]})
const measure = (p: P, view: V) => { p.d("view.requestMeasure", {view}); p.d("clock.advance", {ms: 16}) }
const style = (p: P, prop: string, value: string) => p.d("page.style", {prop, value})
const vs = (p: P, view: V, field: string) => p.s("vs.get", {view, field})
const hide = (p: P) => style(p, "top", "5000px")
const show = (p: P) => style(p, "top", "0px")
const pad = (p: P, view: V) => p.d("view.dispatch", {view, effects: [p.s("effect.appendConfig", {ext: p.s("ext.theme", {spec: {
  ".cm-content": {paddingTop: "20px", paddingBottom: "10px"}}})})]})
/** Mounts 1000 lines (the first of `first` units) in a 300 px editor with an update log, and measures once more. */
function mount(p: P, v: string, first = 1) {
  const log = p.s("list", {of: []})
  const view = p.s("view.new", {doc: doc(p, v, 1000, first), extensions: [p.s("ext.height", {px: 300}), p.s("ext.updateLog", {log})], mount: true})
  p.d("clock.advance", {ms: 50})
  measure(p, view)
  return {view, log}
}
/** What a measure leaves: the updates since the last snapshot, documentPadding and the fields measure stores. */
const snap = (p: P, view: V, log: V) => ({
  updates: p.s("log.take", {of: log}), documentPadding: p.s("view.get", {view, member: "documentPadding"}),
  inView: vs(p, view, "inView"), scaleX: vs(p, view, "scaleX"), scaleY: vs(p, view, "scaleY"),
  paddingTop: vs(p, view, "paddingTop"), paddingBottom: vs(p, view, "paddingBottom"),
  editorWidth: vs(p, view, "editorWidth"), contentDOMWidth: vs(p, view, "contentDOMWidth"),
  editorHeight: vs(p, view, "editorHeight"), pixelViewport: vs(p, view, "pixelViewport"),
  viewport: p.s("view.viewport", {view})})

type Case = {name: string, variants?: string[], behaviors: string[], run: (p: P, v: string) => any}
const cases: Case[] = []
const add = (c: Case) => cases.push(c)
const pre = (xs: string[]) => xs.map(x => "view." + x)
const B = ["ViewState.measure.B10", "ViewState.measure.B4", "ViewState.measure.B5", "ViewState.measure.B11", "EditorView.documentPadding.B1"]

// ===== The card's program (Q59): while hidden, the content's padding and then the scroller's width change; shown
// again; a snapshot after each measure and after the padding's dispatch.
for (const hidden of [true, false])
  add({name: `s5.${hidden ? "hidden" : "shown"}.paddingWidth`, behaviors: B, run: (p, v) => {
    const {view, log} = mount(p, v)
    const mounted = snap(p, view, log)
    if (hidden) { hide(p); measure(p, view) }
    const out: any = {mounted, hidden: snap(p, view, log)}
    pad(p, view)
    out.dispatched = snap(p, view, log)
    measure(p, view)
    out.padded = snap(p, view, log)
    style(p, "width", "400px")
    measure(p, view)
    out.narrowed = snap(p, view, log)
    if (hidden) show(p)
    measure(p, view)
    out.shown = snap(p, view, log)
    measure(p, view)
    out.again = snap(p, view, log)
    return out
  }})

// ===== The padding alone.
add({name: "s5.hidden.padding", behaviors: ["ViewState.measure.B10", "ViewState.measure.B4", "EditorView.documentPadding.B1"], run: (p, v) => {
  const {view, log} = mount(p, v)
  const mounted = snap(p, view, log)
  hide(p); measure(p, view)
  const hidden = snap(p, view, log)
  pad(p, view)
  const dispatched = snap(p, view, log)
  measure(p, view)
  const padded = snap(p, view, log)
  show(p); measure(p, view)
  const shown = snap(p, view, log)
  measure(p, view)
  return {mounted, hidden, dispatched, padded, shown, again: snap(p, view, log)}
}})

// ===== The scroller's width alone, the content wider than the scroller at both widths.
add({name: "s5.hidden.widthWide", behaviors: ["ViewState.measure.B10", "ViewState.measure.B5", "ViewState.measure.B11"], run: (p, v) => {
  const {view, log} = mount(p, v, 200)
  const mounted = snap(p, view, log)
  hide(p); measure(p, view)
  const hidden = snap(p, view, log)
  style(p, "width", "400px"); measure(p, view)
  const narrowed = snap(p, view, log)
  show(p); measure(p, view)
  const shown = snap(p, view, log)
  measure(p, view)
  return {mounted, hidden, narrowed, shown, again: snap(p, view, log)}
}})

// ===== The scale alone: the parent scaled 2 on both axes while hidden. The base theme's content padding (4 px) is
// multiplied by the new scaleY in the same measure (viewstate.ts:290-291).
add({name: "s5.hidden.scale", behaviors: ["ViewState.measure.B10", "ViewState.measure.B3", "ViewState.measure.B4", "ViewState.measure.B11", "EditorView.documentPadding.B1"], run: (p, v) => {
  const {view, log} = mount(p, v)
  const mounted = snap(p, view, log)
  hide(p); measure(p, view)
  const hidden = snap(p, view, log)
  style(p, "transform", "scale(2)"); style(p, "transformOrigin", "0 0"); measure(p, view)
  const scaled = snap(p, view, log)
  show(p); measure(p, view)
  const shown = snap(p, view, log)
  measure(p, view)
  return {mounted, hidden, scaled, shown, again: snap(p, view, log)}
}})

async function main() {
  const built: {item: string, behaviors: string[], input: any}[] = [], errors: string[] = []
  for (const c of cases) {
    for (const v of c.variants ?? AA) {
      const p = new P()
      const out = c.run(p, v)
      const behaviors = pre(c.behaviors)
      for (const id of behaviors) if (!ITEM.has(id)) errors.push(`${c.name}: no behavior ${id}`)
      built.push({item: ITEM.get(behaviors[0])!, behaviors, input: {case: c.name, variant: v, steps: p.steps, out}})
    }
  }
  if (errors.length) throw new Error(errors.join("\n"))
  const only = process.env.ONLY
  const b = await openBrowser({crate: "ferrum-view", chunk: "heights"})
  const engine = await b.stamp("linux")
  if (process.env.DRY) {
    for (const f of built) if (!only || f.input.case.startsWith(only)) console.log(f.input.case, f.input.variant, JSON.stringify(await b.run({engine, ...f.input})))
  } else {
    const out = process.env.OUT ?? join(BASE, "fixtures", "heights.jsonl")
    const write = fixtureWriter(out, !!process.env.OUT)
    built.forEach((f, n) => {
      const input = {engine, ...f.input}
      write(f.item, f.behaviors, input, b.run(input), `F${String(FIRST_ID + n).padStart(4, "0")}`)
    })
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
