// S4 survivors generator of chunk `view` (ferrum-view), part 3: the fixtures the survivor run of view part 3
// (docs/parity/ferrum-view/cards/spec-auditor.md "view part 3, survivors: editorview.ts lines 241 to 413") wrote to
// kill mutants of raw/view-mutants.jsonl in EditorView's dispatch, update, updatePlugins and docViewUpdate
// (mirrors/cm6/view/src/editorview.ts:240-418) that no earlier fixture told apart. It appends to
// docs/parity/ferrum-view/fixtures/view.jsonl after gen-mut-2.ts's F0368 (fixtureWriter(path, false), ids from F0369);
// oracle/cm6/order.json runs it after gen-mut-2.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/view/gen-mut-3.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added plugin.define's `handler`), run in the page of
// tools/cm6/browser.ts (linux), each program in a fresh document and realm. Case names start with "mut3.".
//
// Seed: none: every case is fixed (no draw from rng); each case is the input that tells a survived mutant apart
// (raw/view-mutants.jsonl ids 134, 188, 190, 193, 194, 207, 209, 236, 237, 239, 241, 242, named in each case's note).
// Count: 11 fixtures.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an update with no DOM change pending (mut3.update.focusTransactionNoDomChange), a reconfiguration
//     from an empty compartment (mut3.update.measureForAttrs, mut3.updatePlugins.addedHandler);
//   single element / many: one plugin per case; two transactions in one dispatch (mut3.dispatch.twoTransactions);
//   equal and duplicate elements: two transactions made from the same state (mut3.dispatch.twoTransactions); the
//     same plugin set before and after a crash (mut3.updatePlugins.crashedHandlerKept);
//   adjacent, overlapping, nested: a dispatch before the deferred focus transaction ran (a stale transaction,
//     mut3.update.focusTransactionStaleNoRejection);
//   boundaries: a cursor with assoc 0 and with assoc -1 (mut3.update.measureForCursorAssoc); a plugin value null and a
//     value without the method (mut3.docViewUpdate.*);
//   consumer and extreme values: none beyond the API's own: no consumer package calls dispatch with several
//     transactions or reads the handler table;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ASCII and astral for the one case whose result holds
//     positions (mut3.dispatch.twoTransactions); the other cases measure no text (a flag, a log of names);
//   100 times the typical size: a 2000-line document in a 300 px editor (mut3.update.measureForContent).
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"

const FIXTURES = "docs/parity/ferrum-view/fixtures/view.jsonl"
const FIRST_ID = 369
const AST = "\u{1F600}"

// --- program builders (as in gen.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const rec = (o: any) => op("record", {of: o})
const lst = (xs: any[]) => op("list", {of: xs})
const cap = (e: any) => op("capture", {do: e})
const copy = (log: string) => op("copy", {of: $(log)})
const newLog = (name = "log") => st(name, lst([]))
const tick = (ms = 50) => op("clock.advance", {ms})
const V = (name = "v") => $(name)
const mount = (doc: any, extensions: any[] = [], as = "v", extra: any = {}, ms = 50) =>
  [st(as, op("view.create", {config: {doc, extensions, parent: true, ...extra}})), tick(ms)]
const dispatch = (args: any[], view = "v") => op("view.dispatch", {view: V(view), args})
const listener = (name: string, show: string[], more: any = {}, log = "log") => op("ext.updateListener", {log: $(log), name, show, ...more})
const stUpd = (of: any, specs: any[]) => op("state.update", {of, specs})
const vstate = (view = "v") => op("view.state", {view: V(view)})
const label = (text: string) => op("label", {text})
const mark = (log: string, text: string) => op("array.push", {of: $(log), value: label(text)})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590})
const internal = (field: string, view = "v") => op("view.internal", {view: V(view), field})
const ms_ = (view = "v") => op("view.measureState", {view: V(view)})
const lines = (count: number, text?: string) => op("lines", text === undefined ? {count} : {count, text})
const tall = (h: number) => op("ext.editorAttributes", {attrs: {style: `height: ${h}px`}})
const scroller = () => op("ext.theme", {spec: {".cm-scroller": {overflow: "auto"}}})
const reconf = (comp: string, ext: any) => rec({effects: op("effect.reconfigure", {comp: $(comp), ext})})
const plugin = (name: string, more: any = {}, log = "log") => op("plugin.define", {log: $(log), name, ...more})
const sink = (log = "log") => op("ext.exceptionSink", {log: $(log)})
const ctx = (view = "v") => op("page.contextMenu", {view: V(view)})

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "view"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = 0
  /** One fixture: a program of `steps` and the `out` template. */
  const F = (item: string, behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    const input = {steps, out, case: name, ...extra, engine}
    write(item, behaviors, input, b.run(input, 20000), `F${String(FIRST_ID + n).padStart(4, "0")}`); n++
  }

  // ===== dispatch (editorview.ts:241): two Transactions given as separate arguments are not a list of transactions:
  // they are specs (a Transaction is a TransactionSpec by structure), merged by EditorState.update into one
  // transaction whose changes are both relative to the start document.
  for (const [variant, doc, at] of [["ascii", "abc", 2], ["astral", `a${AST}c`, 3]] as const)
    F("view.cm6.013", ["view.EditorView.dispatch.B1", "view.EditorView.dispatch.B3"], "mut3.dispatch.twoTransactions",
      [newLog(), ...mount(doc, [listener("L", ["tr", "doc", "head"])]),
       st("t1", stUpd(vstate(), [{changes: {from: 0, insert: "x"}}])), st("t2", stUpd(vstate(), [{changes: {from: at, insert: "y"}}])),
       st("r", cap(dispatch([$("t1"), $("t2")]))), st("doc", op("view.doc", {view: V()})), st("log2", copy("log"))],
      {r: $("r"), doc: $("doc"), log: $("log2")},
      {variant, note: "t1 and t2 both start from the view's state; kills raw/view-mutants.jsonl id 134 (editorview.ts:241 && R)"})

  // ===== update: the deferred focus transaction (editorview.ts:343-347). The focus moves to the content (view.domFocus)
  // without a focus transaction, so the next dispatch makes one from the focusChangeEffect and defers it to a
  // microtask; there is no DOM change. A page.capture of "unhandledrejection" records any exception the microtask
  // throws.
  const focusMount = () => [newLog(), op("page.capture", {log: $("log"), what: "unhandledrejection"}), st("eff", op("effect.define")),
    ...mount("abc", [op("ext.focusChangeEffect", {effect: $("eff")}), listener("L", ["tr", "focusChanged", "effects"], {effect: $("eff")})]),
    op("view.domFocus", {view: V(), element: "content"})]
  F("view.cm6.014", ["view.EditorView.update.B6"], "mut3.update.focusTransactionNoDomChange",
    [...focusMount(), mark("log", "-- dispatch"), dispatch([{selection: {anchor: 1}}]), mark("log", "-- microtasks"), idle(), tick(),
     st("log2", copy("log"))],
    {log: $("log2")},
    {note: "the focus transaction is dispatched and no DOM change is applied; kills raw/view-mutants.jsonl id 209 (editorview.ts:345 if T)"})
  F("view.cm6.014", ["view.EditorView.update.B6"], "mut3.update.focusTransactionStaleNoRejection",
    [...focusMount(), mark("log", "-- two dispatches"), dispatch([{selection: {anchor: 1}}]), dispatch([{selection: {anchor: 2}}]),
     mark("log", "-- microtasks"), idle(), tick(), st("log2", copy("log"))],
    {log: $("log2")},
    {note: "the focus transaction is stale at the microtask and is dropped, without an exception; kills raw/view-mutants.jsonl ids 207 (editorview.ts:344 && L) and 209"})

  // ===== update: when a measure is requested (editorview.ts:335-336), each term deciding alone. measureState's
  // `scheduled` is "frame" when a measure is requested and -1 when none is.
  // the attributes changed, nothing redrawn, no scroll target, no cursor association, the content measured
  F("view.cm6.014", ["view.EditorView.update.B17"], "mut3.update.measureForAttrs",
    [st("comp", op("compartment.make")), ...mount("abc", [op("compartment.of", {comp: $("comp"), ext: lst([])})]),
     st("m0", internal("mustMeasureContent")), st("ms0", ms_()),
     dispatch([reconf("comp", op("ext.editorAttributes", {attrs: {"data-x": "1"}}))]), st("ms1", ms_()), st("m1", internal("mustMeasureContent"))],
    {mustMeasureBefore: $("m0"), measureBefore: $("ms0"), measureAfter: $("ms1"), mustMeasureAfter: $("m1")},
    {note: "an editor attribute added; kills raw/view-mutants.jsonl ids 193 (editorview.ts:335 || R) and 194 (editorview.ts:335 || L)"})
  // the cursor association to enforce: line wrapping on, an empty main selection with assoc -1 (assoc 0 first: none)
  F("view.cm6.014", ["view.EditorView.update.B17"], "mut3.update.measureForCursorAssoc",
    [...mount("abc def", [op("ext.lineWrapping")]), st("m0", internal("mustMeasureContent")), st("ms0", ms_()),
     dispatch([rec({selection: op("selection.cursor", {pos: 2})})]), st("ms1", ms_()),
     dispatch([rec({selection: op("selection.cursor", {pos: 3, assoc: -1})})]), st("ms2", ms_()), st("m2", internal("mustMeasureContent"))],
    {mustMeasureBefore: $("m0"), measureBefore: $("ms0"), afterAssoc0: $("ms1"), afterAssocMinus1: $("ms2"), mustMeasureAfter: $("m2")},
    {note: "kills raw/view-mutants.jsonl id 190 (editorview.ts:335 || L)"})
  // the content to measure left over from the mount's measure, whose round redrew (a document taller than the editor)
  F("view.cm6.014", ["view.EditorView.update.B17"], "mut3.update.measureForContent",
    [...mount(lines(2000), [tall(300), scroller()]), st("m0", internal("mustMeasureContent")), st("ms0", ms_()),
     dispatch([{selection: {anchor: 1}}]), st("ms1", ms_()), tick(), st("m2", internal("mustMeasureContent")), st("ms2", ms_())],
    {mustMeasureBefore: $("m0"), measureBefore: $("ms0"), measureAfter: $("ms1"), mustMeasureAfterFrame: $("m2"), measureAfterFrame: $("ms2")},
    {note: "a selection change with mustMeasureContent left true by the mount's measure; kills raw/view-mutants.jsonl id 188 (editorview.ts:335 || L)"})

  // ===== updatePlugins: the handler table (editorview.ts:407, input.ts:127-141 ensureHandlers) is computed again only
  // when the viewPlugin facet's value changed. A plugin's contextmenu handler logs each event page.contextMenu sends.
  // a plugin whose update throws is deactivated, and with the same plugins its handler, bound to the destroyed value,
  // still runs (the case of docs/parity/ferrum-view/questions.md Q104)
  F("view.cm6.014", ["view.EditorView.updatePlugins.B3"], "mut3.updatePlugins.crashedHandlerKept",
    [newLog(), st("p", plugin("p", {handler: "contextmenu", update: "silent"})), ...mount("abc", [$("p"), sink()]),
     ctx(), op("array.push", {of: $("log"), value: label("-- update throws")}), op("plugin.arm", {plugin: $("p"), action: "throw"}), dispatch([{}]),
     ctx(), st("live", op("view.plugin", {view: V(), plugin: $("p")})), st("log2", copy("log"))],
    {log: $("log2"), plugin: $("live")},
    {note: "kills raw/view-mutants.jsonl id 236 (editorview.ts:407 if T)"})
  // a plugin added by a reconfiguration gets its handler into the table
  F("view.cm6.014", ["view.EditorView.updatePlugins.B3"], "mut3.updatePlugins.addedHandler",
    [newLog(), st("comp", op("compartment.make")), st("q", plugin("q", {handler: "contextmenu", update: "silent"})),
     ...mount("abc", [op("compartment.of", {comp: $("comp"), ext: lst([])})]), ctx(), mark("log", "-- q added"),
     dispatch([reconf("comp", $("q"))]), ctx(), st("log2", copy("log"))],
    {log: $("log2")},
    {note: "kills raw/view-mutants.jsonl id 237 (editorview.ts:407 if F)"})

  // ===== docViewUpdate (editorview.ts:411-416): only a plugin value that exists and has the method is called; an
  // exception sink shows any exception the loop catches.
  F("view.cm6.014", ["view.EditorView.docViewUpdate.B1"], "mut3.docViewUpdate.noMethod",
    [newLog(), st("p", plugin("p", {update: "silent"})), ...mount("abc", [$("p"), sink()]), mark("log", "-- document changed"),
     dispatch([{changes: {from: 0, insert: "x"}}]), tick(), st("log2", copy("log"))],
    {log: $("log2")},
    {note: "a plugin value without docViewUpdate; kills raw/view-mutants.jsonl ids 239 (editorview.ts:413 if T) and 241 (editorview.ts:413 && L)"})
  F("view.cm6.014", ["view.EditorView.docViewUpdate.B1"], "mut3.docViewUpdate.deactivated",
    [newLog(), st("p", plugin("p", {create: "throw"})), ...mount("abc", [$("p"), sink()]), mark("log", "-- document changed"),
     st("r", cap(dispatch([{changes: {from: 0, insert: "x"}}]))), st("doc", op("view.doc", {view: V()})), tick(), st("log2", copy("log"))],
    {r: $("r"), doc: $("doc"), log: $("log2")},
    {note: "a plugin deactivated at its creation (value null); kills raw/view-mutants.jsonl ids 242 (editorview.ts:413 && R) and 239"})

  await b.close()
  console.log(`view gen-mut-3: ${n} fixtures`)
}
main().catch(e => { console.error(e); process.exit(1) })
