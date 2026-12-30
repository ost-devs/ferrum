// Second sample fix generator of chunk `view` (ferrum-view): the fixtures the fix run "view and extension, second
// sample" (docs/parity/ferrum-view/cards/spec-auditor.md) wrote for the mismatches the second sample's verifiers
// recorded on view's rows (docs/parity/ferrum-view/raw/verify-drawn-5.jsonl lines 42, 49, 64, 76, 77) and for the
// `equivalent` rows of docs/parity/ferrum-view/raw/view-mutants.jsonl that the section sent back to cm6:
//   H.* hasFocus's Safari arm (mirrors/cm6/view/src/editorview.ts:878): a contextmenu event 29 999 ms and 30 000 ms ago;
//   Fo.* focus writes the DOM selection (editorview.ts:883-888): view.focus() against contentDOM.focus() alone, with
//       the state's selection not at 0;
//   W.* scrollRectIntoView's container finding (mirrors/cm6/view/src/dom.ts:152-154): the editor's .cm-scroller,
//       overflow-x auto with nothing to scroll, is passed over, so a covered margin whose element is the scroller
//       still limits the scrolled <div id="editor"> around it; a .cm-scroller that scrolls only horizontally is handled;
//   D.* the covered margins dropped once their element lies inside a scrolled container (dom.ts:232): an editor of
//       200 px inside a scrolled <div id="editor">, a top margin whose element is view.scrollDOM or view.dom;
//   Z.* a container whose scale is 0 on one axis (dom.ts:211-219): the axis whose move is 0 is not written;
//   U.* the observer's pending records discarded by an update (editorview.ts:288-292): a DOM text change made just
//       before a dispatch that changes neither document nor selection.
// It appends to docs/parity/ferrum-view/fixtures/view.jsonl after gen-mut-4.ts's F0393 (fixtureWriter(path, false),
// ids from the one after the file's last, F0394 in this run); oracle/cm6/order.json runs it after gen-mut-4.ts. Run
// from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/view/gen-fix-s2.ts
// (with DRY=1 it prints the outputs and writes nothing; with OUT=<file> it writes a fresh file there instead, the
// same ids, for a trial of tools/spec_mutants.py --fixtures; ONLY=<prefix> keeps the cases whose name starts with it,
// for DRY runs only). Each fixture is a program of interp.ts (its header documents every op; this run added
// ext.coveredMargins's `relativeTo` and `elt` and dom.scrollRectIntoView's `transform`, under "Added by the second
// sample's fix run of view"), run in the page of tools/cm6/browser.ts, each program in a fresh document and realm,
// on the page of the input's `platform` (linux when absent; safari for H.*, browser.safari read once at module load,
// mirrors/cm6/view/src/browser.ts).
//
// Seed: none: every case is fixed (no draw from rng).
// Count: the cases below times their variants (the run prints the count).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: no covered margin (W.noMargin, D.none); a dispatch with no spec (U.discardPending);
//   single element, many: one view, one margin per case;
//   equal and duplicate elements: none: no case holds two margins or two equal requests;
//   adjacent, overlapping, nested: the editor's scroller inside the scrolled <div id="editor"> (W.*, D.*); a margin
//     whose element is inside the inner scroller against one outside it (D.*);
//   boundaries: 29 999 ms and 30 000 ms after the contextmenu event, the strict bound of editorview.ts:878 (H.*); a
//     scale of exactly 0 on one axis (Z.*); a scroller whose content does not overflow on the axis its style lets
//     scroll (W.*);
//   consumer and extreme values: a top margin of 40 px as panels give (panel.ts:124-135); none beyond for the rest;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral (U+1F600 before the selection) for the cases
//     whose output holds positions (Fo.*, U.*); D.* on "x" lines and again on lines of U+1F600 (the last cases, so that
//     the earlier ids stay); the H.*, W.* and Z.* cases measure flags and pixels, on documents of "x" lines or none;
//   100 times the typical size: 200- and 500-line documents (W.*, D.*).
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/view.jsonl"
const DRY = !!process.env.DRY
const OUT = process.env.OUT
const ONLY = process.env.ONLY
let lastId = 0
for (const l of readFileSync(FIXTURES, "utf8").split("\n")) if (l.trim()) lastId = Math.max(lastId, +JSON.parse(l).id.slice(1))
const FIRST_ID = lastId + 1
const AST = "\u{1F600}"

// --- program builders (as in gen-mut-4.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const lst = (xs: any[]) => op("list", {of: xs})
const copy = (log: string) => op("copy", {of: $(log)})
const newLog = (name = "log") => st(name, lst([]))
const tick = (ms = 50) => op("clock.advance", {ms})
const V = (name = "v") => $(name)
const mount = (doc: any, extensions: any[] = [], as = "v", extra: any = {}, ms = 50) =>
  [st(as, op("view.create", {config: {doc, extensions, parent: true, ...extra}})), tick(ms)]
const dispatch = (args: any[], view = "v") => op("view.dispatch", {view: V(view), args})
const listener = (name: string, show: string[], more: any = {}, log = "log") => op("ext.updateListener", {log: $(log), name, show, ...more})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590})
const lines = (count: number, text?: string) => op("lines", text === undefined ? {count} : {count, text})
const scrollEffect = (pos: number, options?: any) =>
  op("record", {of: {effects: op("effect.scrollIntoView", options ? {pos, options} : {pos})}})
const scrollPos = (view = "v") => op("view.scrollPos", {view: V(view)})

type Case = {item: string, behaviors: string[], name: string, steps: any[], out: any, extra?: any}
const cases: Case[] = []
const C = (item: string, behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) =>
  cases.push({item, behaviors, name, steps, out, extra})

// ===== H: hasFocus's Safari arm, the strict bound `lastContextMenu > Date.now() - 3e4` (editorview.ts:878)
C("view.cm6.045", ["view.EditorView.hasFocus.B1"], "H.contextMenuBound",
  [op("page.documentFocus", {focused: false}), ...mount("abc"), op("view.domFocus", {view: V(), element: "content"}),
   st("h0", op("view.hasFocus", {view: V()})), op("page.contextMenu", {view: V()}), st("is", op("view.inputState", {view: V()})),
   st("t0", op("clock.now")), tick(29999), st("t1", op("clock.now")), st("h1", op("view.hasFocus", {view: V()})),
   tick(1), st("t2", op("clock.now")), st("h2", op("view.hasFocus", {view: V()}))],
  {beforeMenu: $("h0"), inputState: $("is"), menuAt: $("t0"), at29999: $("t1"), after29999: $("h1"), at30000: $("t2"), after30000: $("h2")},
  {platform: "safari", note: "document.hasFocus() replaced to return false; the contextmenu event at the clock's menuAt"})

// ===== Fo: focus() writes the DOM selection (editorview.ts:886-888); contentDOM.focus() alone leaves it where it was
for (const [variant, doc, sel] of [["ascii", "abcdef\nghij", [2, 5]], ["astral", `a${AST}cdef\nghij`, [3, 6]]] as const)
  for (const how of ["viewFocus", "contentFocus"])
    C("view.cm6.046", ["view.EditorView.focus.B1"], `Fo.${how}`,
      [newLog(), ...mount(doc, [listener("L", ["tr", "focusChanged", "selectionSet"])]), dispatch([{selection: {anchor: sel[0], head: sel[1]}}]),
       idle(), tick(), st("d0", op("page.domSelection", {view: V()})), st("log0", copy("log")),
       how == "viewFocus" ? op("view.focus", {view: V()}) : op("view.domFocus", {view: V(), element: "content"}),
       st("d1", op("page.domSelection", {view: V()})), idle(), tick(), st("d2", op("page.domSelection", {view: V()})),
       st("hf", op("view.hasFocus", {view: V()})), st("sel", op("view.selection", {view: V()})), st("log1", copy("log"))],
      {before: $("d0"), logBefore: $("log0"), afterFocus: $("d1"), afterIdle: $("d2"), hasFocus: $("hf"), selection: $("sel"), log: $("log1")},
      {variant, note: how == "viewFocus" ? "view.focus()" : "view.contentDOM.focus() alone"})

// ===== W: container finding on the editor's own scroller (dom.ts:152-154)
// The editor has no height of its own, so its .cm-scroller (overflow-x auto, computed overflow-y auto) has nothing to
// scroll on either axis and is passed over; <div id="editor"> (overflow auto) scrolls. A covered margin whose element
// is the scroller is then never dropped and limits <div id="editor">.
for (const [name, exts] of [["W.marginOnScroller", [op("ext.coveredMargins", {top: 40})]], ["W.noMargin", []]] as const)
  C("view.cm6.049", ["view.scrollRectIntoView.B8"], name,
    [op("page.editorStyle", {overflow: "auto"}), ...mount(lines(200), exts as any), dispatch([scrollEffect(200, {y: "start"})]), tick(),
     st("outer", op("page.editorScroll")), st("pos", scrollPos())],
    {outer: $("outer"), scroll: $("pos")},
    {note: "kills raw/view-mutants.jsonl ids 20 (dom.ts:152 || R) and 24 (dom.ts:153 || R) with the margin"})
// One line wider than the editor: the .cm-scroller scrolls horizontally only, and is handled (dom.ts:154)
C("view.cm6.049", ["view.scrollRectIntoView.B8"], "W.horizontalOnly",
  [...mount(lines(1, "x".repeat(300))), dispatch([scrollEffect(290)]), tick(), st("pos", scrollPos())],
  {scroll: $("pos")},
  {note: "kills raw/view-mutants.jsonl id 28 (dom.ts:154 && R)"})

// ===== D: covered margins dropped for the containers outside a scrolled one that holds their element (dom.ts:232)
// <div id="editor"> scrolls (overflow auto) and holds an editor of 200 px with 1000 px of margin above and below it;
// the editor's scroller scrolls over 500 lines. A top margin 40 px below <div id="editor">'s top: its element is
// view.scrollDOM (inside the inner scroller: dropped after it) or view.dom (outside the inner scroller: kept for the
// outer one).
for (const [name, exts] of [["D.eltScroller", [op("ext.coveredMargins", {top: 40, relativeTo: "editor"})]],
                            ["D.eltDom", [op("ext.coveredMargins", {top: 40, relativeTo: "editor", elt: "dom"})]],
                            ["D.none", []]] as const)
  C("view.cm6.073", ["view.EditorView^coveredMargins.B1"], name,
    [op("page.editorStyle", {overflow: "auto"}),
     ...mount(lines(500), [op("ext.editorAttributes", {attrs: {style: "height: 200px; margin-top: 1000px; margin-bottom: 1000px"}}), ...(exts as any)]),
     st("len", op("view.docLength", {view: V()})), dispatch([op("record", {of: {effects: op("effect.scrollIntoView", {pos: 999, options: {y: "start"}})}})]), tick(),
     st("outer", op("page.editorScroll")), st("pos", scrollPos())],
    {length: $("len"), outer: $("outer"), scroll: $("pos")})

// ===== Z: a container whose scale is 0 on one axis: only the axis with a non-zero move is written (dom.ts:211, :216)
C("view.cm6.049", ["view.scrollRectIntoView.B7"], "Z.scaleZeroY",
  [st("r", op("dom.scrollRectIntoView", {transform: "scale(1, 0)", start: [0, 500], rect: {left: 300, right: 308, top: 500, bottom: 500},
    side: 1, x: "nearest", y: "nearest", xMargin: 0, yMargin: 0}))],
  {scroll: $("r")},
  {note: "kills raw/view-mutants.jsonl id 83 (dom.ts:211 if T): the vertical move is 0 and scaleY 0"})
C("view.cm6.049", ["view.scrollRectIntoView.B7"], "Z.scaleZeroX",
  [st("r", op("dom.scrollRectIntoView", {transform: "scale(0, 1)", start: [500, 0], rect: {left: 500, right: 500, top: 300, bottom: 308},
    side: 1, x: "nearest", y: "nearest", xMargin: 0, yMargin: 0}))],
  {scroll: $("r")},
  {note: "kills raw/view-mutants.jsonl id 85 (dom.ts:216 if T): the horizontal move is 0 and scaleX 0"})

// ===== U: pending mutation records discarded by an update with no delayed flush (editorview.ts:288-292)
for (const [variant, doc, text] of [["ascii", "abc\ndef", "abXc"], ["astral", `a${AST}c\ndef`, `a${AST}Xc`]] as const)
  for (const [how, args] of [["empty", []], ["effectsOnly", [op("record", {of: {effects: op("effect.of", {type: op("effect.define"), value: 1})}})]]] as const)
    C("view.cm6.014", ["view.EditorView.update.B7"], `U.discardPending.${how}`,
      [newLog(), ...mount(doc, [listener("L", ["tr", "docChanged", "doc", "head"])]), op("view.mutateText", {view: V(), index: 0, text}),
       dispatch(args as any), st("doc0", op("view.doc", {view: V()})), st("m0", op("view.lineMarkup", {view: V(), index: 0})), idle(), tick(),
       st("doc1", op("view.doc", {view: V()})), st("m1", op("view.lineMarkup", {view: V(), index: 0})), st("sel", op("view.selection", {view: V()})),
       st("log1", copy("log"))],
      {afterDispatch: $("doc0"), markupAfterDispatch: $("m0"), afterIdle: $("doc1"), markupAfterIdle: $("m1"), selection: $("sel"), log: $("log1")},
      {variant, note: "the first line's text node set synchronously before the dispatch, so its mutation record is pending; kills raw/view-mutants.jsonl id 157 (editorview.ts:288 if T)"})

// ===== D again on a document of astral lines (U+1F600 on each of the 500 lines), the target its end as the view gives
// it (view.docLength): the positions these cases pass are measured on astral text
for (const [name, exts] of [["D.eltScroller", [op("ext.coveredMargins", {top: 40, relativeTo: "editor"})]],
                            ["D.eltDom", [op("ext.coveredMargins", {top: 40, relativeTo: "editor", elt: "dom"})]],
                            ["D.none", []]] as const)
  C("view.cm6.073", ["view.EditorView^coveredMargins.B1"], name,
    [op("page.editorStyle", {overflow: "auto"}),
     ...mount(lines(500, AST), [op("ext.editorAttributes", {attrs: {style: "height: 200px; margin-top: 1000px; margin-bottom: 1000px"}}), ...(exts as any)]),
     st("len", op("view.docLength", {view: V()})), dispatch([op("record", {of: {effects: op("effect.scrollIntoView", {pos: $("len"), options: {y: "start"}})}})]), tick(),
     st("outer", op("page.editorScroll")), st("pos", scrollPos())],
    {length: $("len"), outer: $("outer"), scroll: $("pos")}, {variant: "astral"})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "view"})
  const engines: Record<string, any> = {}
  const engine = async (platform: string) => engines[platform] ??= await b.stamp(platform as any)
  const sel = cases.filter(c => !ONLY || c.name.startsWith(ONLY))
  if (ONLY && !DRY) throw new Error("ONLY is for DRY runs")
  if (DRY) {
    for (const c of sel) {
      const input = {steps: c.steps, out: c.out, case: c.name, ...c.extra, engine: await engine(c.extra?.platform ?? "linux")}
      console.log(c.name, c.extra?.variant ?? "", JSON.stringify(await b.run(input, 20000)))
    }
  } else {
    const write = fixtureWriter(OUT ?? FIXTURES, !!OUT)
    let n = 0
    for (const c of sel) {
      const input = {steps: c.steps, out: c.out, case: c.name, ...c.extra, engine: await engine(c.extra?.platform ?? "linux")}
      write(c.item, c.behaviors, input, b.run(input, 20000), `F${String(FIRST_ID + n).padStart(4, "0")}`); n++
    }
    console.log(`view gen-fix-s2: ${n} fixtures from F${String(FIRST_ID).padStart(4, "0")}`)
  }
  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
