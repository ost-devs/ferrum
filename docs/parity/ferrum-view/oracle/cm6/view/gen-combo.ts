// Generator of chunk `view` (ferrum-view), its combination generator (docs/parity/ferrum-view/cards/spec-auditor.md
// "view combination generator"; docs/parity/ferrum-view/plan.md "S4, combinations rollout"; M131 of
// docs/decisions/method.md): programs that each draw several of the features the units of mirrors/cm6/view/src/
// editorview.ts, dom.ts and index.ts this chunk's ops call read (the EditorView constructor, dispatch, update, setState,
// updatePlugins, docViewUpdate, measure, requestMeasure, readMeasured, plugin, hasFocus, focus, destroy, scrollSnapshot,
// the static scrollIntoView, the facets the view declares and the bidi cache), at once, on a short document where the
// drawn features meet near one position (the focal position), then a sequence of that part's actions and reads of
// their results. Each fixture has item_id null and behaviors []: no behavior row reads it. It appends to
// docs/parity/ferrum-view/fixtures/view.jsonl after gen-fix-s2.ts's F0413 (fixtureWriter(path, false), ids from F0414);
// oracle/cm6/order.json runs it last in `view`'s list. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/view/gen-combo.ts
// With COMBO_OUT=<file> it writes a new file there instead (the same ids), for a run with ORACLE_SEED_SALT set that
// must leave fixtures/view.jsonl alone. At its end it prints, for the section's known pair (a destroyed view, and a
// plugin looked up before it: view.EditorView.plugin.B2 of docs/parity/ferrum-view/raw/behaviors.jsonl), the ids of
// the programs that have it, read from each program's input and output:
//   P1 a lookup action (view.plugin) of a plugin that did not throw, then a later destroy action that did not throw,
//      and the final reads (which look up every plugin of the program after the last action) not thrown;
//   P1v the programs of P1 in which that plugin's final lookup gave a value (not null);
//   P2 the pair of S5 call 1 (docs/decisions/ferrum-view.md "2026-12-30 · S5 call 1", Q189 and Q191): a multiSelect
//      action with scrollIntoView, not thrown, in a program with allowMultipleSelections, after which the view's
//      selection (the action's sel read) is the selection EditorSelection.create makes of the drawn ranges and main
//      index (run here in Node), of two or more ranges with a main index above 0, so that EditorView.update takes the
//      scroll target from a range other than the first (mirrors/cm6/view/src/editorview.ts:312-315).
// The combination ops run (S5 call 1) added the draws of ext.lineSeparator, ext.allowMultiple, selection.make (the
// multiSelect action) and the inline widgets of ext.decoField; the program shapes are otherwise those of the
// combinations run, with the random stream shifted by the new draws.
//
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts for
// the platform the program draws, each program in a fresh document and realm (module state such as plugin and facet
// definitions starts as a page load leaves it). Every action runs inside a `try` (mode okValueOrError), so that a step
// that throws (an update during an update, a selection past the document, a stale transaction, a frame callback that
// throws during clock.advance) records its error and the program goes on; the steps that must run between ops
// (page.resize, and the idle point input.mouse at 790, 590 after a focus or blur so that the focus transaction cm6
// defers to a microtask runs) are steps of the program outside the `try`, and their result is read after them.
// Every program records console.error, console.warn and unhandled promise rejections into its log (page.capture), so
// that logException's fallback when no exceptionSink is installed and the measure loop's warning are seen.
//
// Seed: 20261233 (rng of @harness/lib, reseeded by ORACLE_SEED_SALT): each program draws from rng(SEED + its index).
// Count: COUNT (200) programs, F0414 to F0613, checked at the end.
// Draws per program (each independent unless said):
//   platform: linux (0.45), safari (0.2: EditorView.hasFocus reads browser.safari, editorview.ts:878), ios (0.15:
//     measure reads browser.ios, editorview.ts:503), gecko (0.1: updateAttrs reads browser.tabSize, editorview.ts:546),
//     android (0.1);
//   the document: 1 to 5 lines of 0 to 5 characters of one text class (variant): "ascii" (letters and a space), "bmp"
//     (é, 中, ß), "astral" (U+1D400, U+1F600, a), "rtl" (Hebrew and Arabic letters and a space), "combining" (e and
//     U+0301, a), "tab" (a tab among letters), "mixed" (all of them and U+2028, which is no line break); a line is empty
//     with chance 0.25;
//   the separator written between lines: "\n" (0.5), "\r\n" (0.2), a lone "\r" (0.15), each break drawn among the
//     three (0.15; where a "\n" would follow a "\r" and an empty line, so that cm6 would read the two as one break,
//     "\r\n" is written in place of the "\n": the condition that keeps the document's line count the drawn one); cm6's
//     default splitting makes each one break of one position; with the separator "\r\n", EditorState.lineSeparator
//     "\r\n" (ext.lineSeparator, 0.5; the condition: every break of the document is "\r\n"), with which only "\r\n"
//     breaks an inserted text or a new state's document (setState's is then joined by "\r\n") and a lone "\n" or
//     "\r" is one character of its line;
//   the focal position: a character boundary of the document; every drawn position is a boundary within three
//     boundaries of the one at or before the focal position in the document the generator expects at that point
//     (the drawn document with the drawn changes applied; an action cm6 refuses leaves the two apart, and a later
//     position past the document then records cm6's RangeError);
//   mounting: on <div id="editor"> (0.94), else not mounted, with the action attach among the actions;
//   the initial selection: none (0.3), a cursor (0.35) or a range, anchor after head with chance 0.5 (0.35);
//   extensions, each with its chance: exceptionSink (0.7); 1 to 3 view plugins (always one at least, the known pair
//     needs one), each with create normal (0.75), "throw" (0.1), "logState" (0.08) or "logFocus" (0.07), update
//     "silent" (0.3), destroy "log" (0.5), "throw" (0.1), "logFocus" (0.1) or none, docViewUpdate "log" (0.3) or
//     "throw" (0.1), ask (0.3) and askOnCreate (0.15) naming an earlier plugin (from the second on), the contextmenu
//     handler (0.15), wrapped in Prec.highest or Prec.lowest (0.15); 0 to 2 update listeners showing a drawn subset of
//     tr, doc, docChanged, head, focusChanged, viewportChanged, heightChanged, geometryChanged, selectionSet,
//     isViewState, throwing "always" (0.08), "withTransactions" (0.1) or "withoutTransactions" (0.07), dispatchOnce
//     (0.15) {} or {scrollIntoView: true} or {userEvent: "select"}; dispatchTransactions (0.12, apply true with chance
//     0.85) or else dispatch (0.08, apply true); scrollHandler (0.15) returning true, false or throwing;
//     coveredMargins (0.1; null with chance 0.2); scrollMargins (0.1); cursorScrollMargin (0.15) 0, 2.5, 10 or {x: 3,
//     y: 12}; focusChangeEffect (0.15), with a listener showing its effects (a draw conditioned on it, to see them);
//     a compartment (0.5) holding one of lineWrapping, a theme giving .cm-big font-size 32px, phrases A, phrases B, a
//     plugin "c" (the last plugin of the lookups) or nothing; tabSize 2, 4 or 8 (0.15); an editor height of 40, 60 or
//     100 px with the scroller overflow auto (0.4); dir "rtl" on the editor (0.1); perLineTextDirection (0.2);
//     lineWrapping (0.25); editable false (0.08); readOnly (0.1); the theme giving .cm-big font-size 32px (0.25);
//     allowMultipleSelections (0.6, ext.allowMultiple);
//     decorations that follow the document (0.4, ext.decoField, facet decorations 0.8 or outerDecorations): 0 to 2
//     marks (class cm-big with chance 0.5), 0 or 1 replaced range, 0 or 1 block widget at a line start (height 10 or
//     30, an estimate of 5 with chance 0.3), 0 to 2 line decorations at line starts with dir rtl, ltr or auto and/or
//     class cm-big; 0 or 1 inline widget (0.5) at a drawn position, side -1 or 1, a <span> holding "w", a Hebrew
//     letter or U+1D400; the replaced range with an inline widget of the same kind (0.5 of those); a dynamic decoration source (0.15, ext.decoSet with an empty set, so no position goes stale),
//     throwing when the document holds "!" (0.3) or toggling (0.3); initial focus (0.5);
//   the actions: 2 to 6, each one of change (a dispatched change of a drawn range and inserted text, scrollIntoView
//     0.3, userEvent "input.type" 0.3), select (a dispatched selection, scrollIntoView 0.4), scrollEffect
//     (EditorView.scrollIntoView of a position or range with drawn y, x, yMargin, xMargin), snapshot (scrollSnapshot,
//     a scroll, then the snapshot dispatched), reconfigure (the compartment's content replaced; only with a
//     compartment), setState (a new state of a drawn document of the same class with the program's extensions
//     except its decorations, whose positions belong to the first document: the condition that keeps it valid),
//     update (view.update of a transaction from the view's state), staleUpdate (view.update of a transaction from the
//     state the view had when created), measure (the clock moved 16, 50 or 200 ms), measureNow (view.measure),
//     request (a measure request with drawn read and write, a key "k" with chance 0.3, the same key requested twice
//     with chance 0.2, then the clock moved), scroll (scrollTop set to 0, 10, 1000 or the bottom, then the clock
//     moved), resize (page.resize to 400 or 800 by 300 or 600 and the idle point, then the clock moved), focus and
//     blur (then the idle point), lookup (view.plugin of a drawn plugin), arm (a plugin's next update armed with one of its actions, then
//     a dispatched selection), geometry (coordsAtPos, lineBlockAt, textDirectionAt, bidiSpans, viewport,
//     contentHeight or lineBlockAtHeight), destroy, contextmenu, dispatchUnbound, attach (only when not mounted),
//     multiSelect (weight 2.5: a dispatched selection.make of 2 or 3 ranges, each a cursor with chance 0.4, else a
//     range with anchor after head with chance 0.5, its main index drawn over them, scrollIntoView 0.6; the record
//     reads view.internal "scrollTarget" right after the dispatch). Weights: change 3, select 2, scrollEffect 1,
//     snapshot 1, setState 1, update 1, staleUpdate 1, measure 1.5, measureNow 0.5, request 1.5, scroll 1, resize 0.5,
//     focus 1, blur 0.5, lookup 3, arm 1.5, geometry 2, destroy 2, contextmenu 0.5, dispatchUnbound 0.5,
//     multiSelect 2.5, reconfigure 1.5 (with a compartment), attach 1 (not mounted).
// The first measure (the clock moved 50 ms after view.create) and the initial focus run each inside a `try` (mode
// okOrError) as well, since a listener that throws makes the measure's frame throw (editorview.ts:525 calls the
// listeners outside a try).
// Each action's record: its kind (a label), what it returned or read, then the view's document, selection and measure
// state (view.measureState) after it. The final reads, after the last action: view.plugin of every plugin of the
// program, the plugin count, whether the view is destroyed, the document and the selection; then the log.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: empty lines and documents, an empty insert, dispatch with an empty spec ({} from dispatchOnce), an
//     empty compartment, an empty dynamic set, no plugin looked up before a destroy;
//   single element / many: one to three plugins, zero to two listeners, two to six actions, two requests of one key,
//     selections of one to three ranges (several ranges merged into one when they overlap);
//   equal and duplicate elements: the same plugin looked up twice, the same key requested twice, two marks over one
//     range, a selection at the same position as a decoration's edge;
//   adjacent, overlapping, nested: marks, replaced ranges, block widgets and line decorations drawn within three
//     boundaries of one position; updates nested in updates (an armed plugin dispatching, a listener dispatching once,
//     a measure read dispatching);
//   unsorted input: ranges with anchor after head, plugins reordered by precedence, a selection's ranges in drawn
//     order (EditorSelection.create sorts them and moves the main index with its range);
//   boundaries: the document's start and end, line starts and ends, a destroyed view, a view not mounted, scrolled to
//     the top and the bottom, the measure loop's sixth round (a write that requeues its request);
//   consumer and extreme values: the facets' values the chunk's fixtures use (cursorScrollMargin 2.5 and {x, y},
//     scrollIntoView strategies and margins, keys), crashing plugins and listeners, editable and readOnly;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the variants above; "\r\n" and lone "\r" written between
//     lines and inside inserted text; U+2028 inside lines and inserted text;
//   100 times the typical size: not applicable (the generator crosses features on short documents where they meet).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"
import {EditorSelection} from "@codemirror/state"

const FIXTURES = process.env.COMBO_OUT || "docs/parity/ferrum-view/fixtures/view.jsonl"
const SEED = 20261233
const FIRST_ID = 414
const COUNT = 200

// --- program builders (as in gen.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const adv = (ms: number) => op("clock.advance", {ms})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590})
const rec = (o: any) => op("record", {of: o})
const lst = (xs: any[]) => op("list", {of: xs})
const label = (text: string) => op("label", {text})
const reads = () => ({doc: op("view.doc", {view: V}), sel: op("view.selection", {view: V}), measure: op("view.measureState", {view: V})})

const CLASSES: Record<string, string[]> = {
  ascii: ["a", "b", "c", " "],
  bmp: ["é", "中", "ß", "a"],
  astral: ["\u{1D400}", "\u{1F600}", "a"],
  rtl: ["\u05D0", "\u05D1", "\u0628", " "],
  combining: ["e", "\u0301", "a"],
  tab: ["\t", "a", "b"],
}
CLASSES.mixed = [...new Set(Object.values(CLASSES).flat()), "\u2028"]
const VARIANTS = Object.keys(CLASSES)
const TEXTS = ["x", "", "!", "p\nq", "p\r\nq", "a\rb", "u\u2028v", "\u{1D400}z", "é", "\u05D0\u05D1", "\t", "\n"]
const FIELDS = ["tr", "doc", "docChanged", "head", "focusChanged", "viewportChanged", "heightChanged", "geometryChanged", "selectionSet", "isViewState"]
const ARM = ["dispatch", "setState", "throw", "coords", "coordsForChar", "elementAtHeight", "lineBlockAtHeight", "posAtCoords", "posAndSideAtCoords", "textDirectionAt"]
const READS = ["log", "undefined", "throw", "state", "coords", "viewport", "dispatch"]
const WRITES = [null, "log", "throw", "requeue", "dispatch", "coords"]
const STRATEGIES = ["nearest", "start", "end", "center"]
const WIDGET_TEXTS = ["w", "\u05D0", "\u{1D400}"]

/** pick by weights: [[value, weight]] */
function weighted<T>(R: any, xs: [T, number][]): T {
  let x = R.next() * xs.reduce((s, [, w]) => s + w, 0)
  for (const [v, w] of xs) { if ((x -= w) < 0) return v }
  return xs[xs.length - 1][0]
}

/** The document as the generator expects it: cm6's lines (each break one position). With a line separator (sep), only
 * that string breaks an inserted text, and a lone "\n" or "\r" in it is a character of its line. */
const BRK = "\u0000"
class Model {
  lines: string[]
  sep: string | null
  constructor(lines: string[], sep: string | null = null) { this.lines = lines; this.sep = sep }
  text() { return this.lines.join(BRK) }
  bounds() {
    const bounds: number[] = [], lineStarts: number[] = []
    let at = 0
    for (const l of this.lines) {
      lineStarts.push(at)
      let o = 0
      for (const ch of l) { bounds.push(at + o); o += ch.length }
      bounds.push(at + l.length)
      at += l.length + 1
    }
    return {bounds, lineStarts}
  }
  apply(from: number, to: number, insert: string) {
    const t = this.text()
    const ins = this.sep ? insert.split(this.sep).join(BRK) : insert.split(/\r\n?|\n/).join(BRK)
    this.lines = (t.slice(0, from) + ins + t.slice(to)).split(BRK)
  }
}

function drawLines(R: any, alphabet: string[]) {
  const n = 1 + R.int(5), lines: string[] = []
  for (let i = 0; i < n; i++) {
    let s = ""
    if (!R.chance(0.25)) { const k = 1 + R.int(5); for (let j = 0; j < k; j++) s += R.pick(alphabet) }
    lines.push(s)
  }
  return lines
}

/** One program drawn from rng(SEED + index); `meta` keeps what the property reads from the input. */
function program(index: number) {
  const R = rng(SEED + index)
  const platform = weighted(R, [["linux", 0.45], ["safari", 0.2], ["ios", 0.15], ["gecko", 0.1], ["android", 0.1]])
  const variant = R.pick(VARIANTS), alphabet = CLASSES[variant]
  const lines = drawLines(R, alphabet)
  const sepKind = weighted(R, [["lf", 0.5], ["crlf", 0.2], ["cr", 0.15], ["mixed", 0.15]])
  let doc = lines[0]
  for (let i = 1; i < lines.length; i++) {
    let sep = sepKind == "lf" ? "\n" : sepKind == "crlf" ? "\r\n" : sepKind == "cr" ? "\r" : R.pick(["\n", "\r\n", "\r"])
    // a "\r" then an empty line then "\n" would be read as one break "\r\n": "\r\n" is written in place of that "\n"
    if (sep == "\n" && doc.endsWith("\r")) sep = "\r\n"
    doc += sep + lines[i]
  }
  // EditorState.lineSeparator "\r\n" (ext.lineSeparator) on a document whose breaks are all "\r\n"
  const sepFacet = sepKind == "crlf" && R.chance(0.5)
  const model = new Model(lines.slice(), sepFacet ? "\r\n" : null)
  const fb0 = model.bounds().bounds
  let focal = fb0[R.int(fb0.length)]
  // positions near the focal one, in the expected document
  const near = () => {
    const {bounds} = model.bounds()
    let k = 0
    while (k + 1 < bounds.length && bounds[k + 1] <= focal) k++
    return bounds[Math.min(bounds.length - 1, Math.max(0, k - 3 + R.int(7)))]
  }
  const pair = (): [number, number] => {
    const {bounds} = model.bounds()
    let a = near(), b = near()
    if (a == b) { const k = bounds.indexOf(a); b = bounds[k + 1 < bounds.length ? k + 1 : Math.max(0, k - 1)] }
    return [a, b]
  }
  const sorted = (x: [number, number]): [number, number] => x[0] <= x[1] ? x : [x[1], x[0]]
  const nonEmpty = () => model.bounds().bounds.length > 1
  const lineStart = () => { const {lineStarts} = model.bounds(); return R.pick(lineStarts) }

  const feats: string[] = [sepKind]
  if (sepFacet) feats.push("lineSeparator")
  const pre: any[] = [st("log", lst([])),
    op("page.capture", {log: $("log"), what: "console.error"}), op("page.capture", {log: $("log"), what: "console.warn"}),
    op("page.capture", {log: $("log"), what: "unhandledrejection"})]
  const exts: string[] = [], decoExts: string[] = []
  let nx = 0
  const ext = (e: any, deco = false) => { const name = "x" + nx++; pre.push(st(name, e)); (deco ? decoExts : exts).push(name); return name }

  if (R.chance(0.7)) { ext(op("ext.exceptionSink", {log: $("log")})); feats.push("sink") }
  // plugins
  const plugins: string[] = []
  const nPlugins = 1 + R.int(3)
  for (let i = 0; i < nPlugins; i++) {
    const name = "p" + i, spec: any = {log: $("log"), name}
    const create = weighted(R, [[null, 0.75], ["throw", 0.1], ["logState", 0.08], ["logFocus", 0.07]])
    if (create) spec.create = create
    if (R.chance(0.3)) spec.update = "silent"
    const destroy = weighted(R, [["log", 0.5], ["throw", 0.1], ["logFocus", 0.1], [null, 0.3]])
    if (destroy) spec.destroy = destroy
    const dvu = weighted(R, [["log", 0.3], ["throw", 0.1], [null, 0.6]])
    if (dvu) spec.docViewUpdate = dvu
    if (i > 0 && R.chance(0.3)) spec.ask = $(R.pick(plugins))
    if (i > 0 && R.chance(0.15)) spec.askOnCreate = $(R.pick(plugins))
    if (R.chance(0.15)) spec.handler = "contextmenu"
    pre.push(st(name, op("plugin.define", spec)))
    plugins.push(name)
    if (R.chance(0.15)) ext(op("ext.prec", {level: R.pick(["highest", "lowest"]), ext: $(name)}))
    else exts.push(name)
  }
  feats.push("plugins" + nPlugins)
  const nListeners = R.int(3)
  for (let i = 0; i < nListeners; i++) {
    const show = FIELDS.filter(() => R.chance(0.4))
    const spec: any = {log: $("log"), name: "l" + i, show}
    const throws = weighted(R, [[null, 0.75], ["always", 0.08], ["withTransactions", 0.1], ["withoutTransactions", 0.07]])
    if (throws) spec.throws = throws
    if (R.chance(0.15)) spec.dispatchOnce = R.pick([{}, {scrollIntoView: true}, {userEvent: "select"}])
    ext(op("ext.updateListener", spec))
  }
  if (nListeners) feats.push("listeners" + nListeners)
  const config: any = {}
  const dt = R.next()
  if (dt < 0.12) { pre.push(st("fd", op("fn.dispatchTransactions", {log: $("log"), name: "dt", apply: R.chance(0.85)}))); config.dispatchTransactions = $("fd"); feats.push("dispatchTransactions") }
  else if (dt < 0.2) { pre.push(st("fd", op("fn.dispatch", {log: $("log"), name: "d", apply: true}))); config.dispatch = $("fd"); feats.push("dispatch") }
  if (R.chance(0.15)) { ext(op("ext.scrollHandler", {log: $("log"), name: "sh", returns: R.pick([true, false, "throw"])})); feats.push("scrollHandler") }
  if (R.chance(0.1)) { ext(R.chance(0.2) ? op("ext.coveredMargins", {isNull: true}) : op("ext.coveredMargins", {top: R.pick([0, 10, 20]), bottom: R.pick([0, 15])})); feats.push("coveredMargins") }
  if (R.chance(0.1)) { ext(op("ext.scrollMargins", {margins: {top: R.pick([0, 12]), bottom: R.pick([0, 7.5])}})); feats.push("scrollMargins") }
  if (R.chance(0.15)) { ext(op("ext.cursorScrollMargin", {value: R.pick([0, 2.5, 10, {x: 3, y: 12}])})); feats.push("cursorScrollMargin") }
  if (R.chance(0.15)) {
    pre.push(st("fx", op("effect.define")))
    ext(op("ext.focusChangeEffect", {effect: $("fx")}))
    ext(op("ext.updateListener", {log: $("log"), name: "lf", show: ["focusChanged", "effects"], effect: $("fx")}))
    feats.push("focusChangeEffect")
  }
  const bigTheme = () => op("ext.theme", {spec: {".cm-big": {fontSize: "32px"}}})
  const compOpts: string[] = []
  if (R.chance(0.5)) {
    pre.push(st("comp", op("compartment.make")))
    pre.push(st("pc", op("plugin.define", {log: $("log"), name: "c", destroy: "log"})))
    plugins.push("pc")
    const opts: [string, any][] = [["oWrap", op("ext.lineWrapping")], ["oBig", bigTheme()],
      ["oPhA", op("ext.phrases", {phrases: {"Folded lines": "A"}})], ["oPhB", op("ext.phrases", {phrases: {"Folded lines": "B"}})],
      ["oPlug", op("let", {value: $("pc")})], ["oNone", lst([])]]
    for (const [n, e] of opts) { pre.push(st(n, e)); compOpts.push(n) }
    const first = R.pick(compOpts)
    ext(op("compartment.of", {comp: $("comp"), ext: $(first)}))
    feats.push("compartment:" + first)
  }
  if (R.chance(0.15)) { ext(op("ext.tabSize", {size: R.pick([2, 4, 8])})); feats.push("tabSize") }
  if (R.chance(0.4)) {
    ext(op("ext.editorAttributes", {attrs: {style: `height: ${R.pick([40, 60, 100])}px`}}))
    ext(op("ext.theme", {spec: {".cm-scroller": {overflow: "auto"}}}))
    feats.push("height")
  }
  if (R.chance(0.1)) { ext(op("ext.editorAttributes", {attrs: {dir: "rtl"}})); feats.push("rtlEditor") }
  if (R.chance(0.2)) { ext(op("ext.perLineTextDirection")); feats.push("perLineTextDirection") }
  if (R.chance(0.25)) { ext(op("ext.lineWrapping")); feats.push("lineWrapping") }
  if (R.chance(0.08)) { ext(op("ext.editable", {value: false})); feats.push("editableFalse") }
  if (R.chance(0.1)) { ext(op("ext.readOnly", {value: true})); feats.push("readOnly") }
  if (R.chance(0.25)) { ext(bigTheme()); feats.push("bigTheme") }
  if (sepFacet) ext(op("ext.lineSeparator", {sep: "\r\n"}))
  const multi = R.chance(0.6)
  if (multi) { ext(op("ext.allowMultiple")); feats.push("allowMultiple") }
  if (R.chance(0.4)) {
    const spec: any = {facet: R.chance(0.8) ? "decorations" : "outerDecorations"}
    if (nonEmpty()) {
      const nm = R.int(3)
      if (nm) spec.marks = Array.from({length: nm}, () => [...sorted(pair()), R.chance(0.5) ? "cm-big" : "cm-m"])
      if (R.chance(0.5)) spec.replaces = [R.chance(0.5) ? [...sorted(pair()), R.pick(WIDGET_TEXTS)] : sorted(pair())]
    }
    if (R.chance(0.5)) spec.widgets = [[near(), R.pick([-1, 1]), R.pick(WIDGET_TEXTS)]]
    if (R.chance(0.5)) spec.blocks = [R.chance(0.3) ? [lineStart(), R.pick([10, 30]), 5] : [lineStart(), R.pick([10, 30])]]
    const nl = R.int(3)
    if (nl) spec.lines = Array.from({length: nl}, () => {
      const s: any = {}
      if (R.chance(0.7)) s.dir = R.pick(["rtl", "ltr", "auto"])
      if (!("dir" in s) || R.chance(0.3)) s.class = "cm-big"
      return [lineStart(), s]
    })
    ext(op("ext.decoField", spec), true)
    feats.push("decoField:" + spec.facet)
  }
  if (R.chance(0.15)) {
    const dyn: any = {log: $("log"), name: "deco"}
    if (R.chance(0.3)) dyn.throwWhen = "!"
    if (R.chance(0.3)) dyn.toggle = true
    ext(op("ext.decoSet", {facet: "decorations", dynamic: dyn}), true)
    feats.push("dynamicDeco")
  }

  const mounted = R.chance(0.94)
  if (!mounted) feats.push("unmounted")
  const selDraw = R.next()
  if (selDraw >= 0.3) {
    if (selDraw < 0.65) { const x = near(); config.selection = {anchor: x} }
    else { const [a, b] = R.chance(0.5) ? sorted(pair()).reverse() : sorted(pair()); config.selection = {anchor: a, head: b} }
  }
  const allExts = [...exts, ...decoExts]
  const steps: any[] = [...pre,
    st("v", op("view.create", {config: {doc, extensions: allExts.map($), ...config, ...(mounted ? {parent: true} : {})}})),
    st("s0", op("view.state", {view: V})), st("boot", op("try", {steps: [adv(50)], mode: "okOrError"}))]
  const focused = R.chance(0.5)
  if (focused) { steps.push(st("bootFocus", op("try", {steps: [op("view.focus", {view: V})], mode: "okOrError"})), idle()); feats.push("focused") }
  steps.push(st("init", rec({...reads(), hasFocus: op("view.hasFocus", {view: V})})))

  const kinds: [string, number][] = [["change", 3], ["select", 2], ["scrollEffect", 1], ["snapshot", 1], ["setState", 1],
    ["update", 1], ["staleUpdate", 1], ["measure", 1.5], ["measureNow", 0.5], ["request", 1.5], ["scroll", 1], ["resize", 0.5],
    ["focus", 1], ["blur", 0.5], ["lookup", 3], ["arm", 1.5], ["geometry", 2], ["destroy", 2], ["contextmenu", 0.5],
    ["dispatchUnbound", 0.5], ["multiSelect", 2.5]]
  if (compOpts.length) kinds.push(["reconfigure", 1.5])
  if (!mounted) kinds.push(["attach", 1])
  const outActions: any[] = [], outLate: any[] = []
  const acts: any[] = []
  const nActs = 2 + R.int(5)
  for (let i = 0; i < nActs; i++) {
    const kind = weighted(R, kinds)
    const r = (x: string) => x + i
    const inner: any[] = []
    let fields: any = {kind: label(kind)}
    const meta: any = {kind, i}
    const before: any[] = [], after: any[] = []
    if (kind == "change") {
      const [from, to] = R.chance(0.4) ? (() => { const x = near(); return [x, x] as [number, number] })() : sorted(pair())
      const insert = R.pick(TEXTS)
      const spec: any = {changes: {from, to, insert}}
      if (R.chance(0.3)) spec.scrollIntoView = true
      if (R.chance(0.3)) spec.userEvent = "input.type"
      inner.push(op("view.dispatch", {view: V, args: [spec]}))
      model.apply(from, to, insert)
      focal = Math.min(focal, model.text().length)
    } else if (kind == "select" || kind == "dispatchUnbound") {
      const [a, b] = R.chance(0.4) ? (() => { const x = near(); return [x, x] })() : pair()
      const spec: any = {selection: a == b ? {anchor: a} : {anchor: a, head: b}}
      if (R.chance(0.4)) spec.scrollIntoView = true
      inner.push(op(kind == "select" ? "view.dispatch" : "view.dispatchUnbound", {view: V, args: [spec]}))
    } else if (kind == "multiSelect") {
      // a selection of 2 or 3 ranges (selection.make), its main index drawn over them, dispatched with scrollIntoView
      // (0.6): the view takes the scroll target from the main range (editorview.ts:312-315); the record reads the
      // target the update left (view.internal "scrollTarget") before a measure consumes it
      const n = 2 + R.int(2), rs: [number, number][] = []
      for (let j = 0; j < n; j++) { if (R.chance(0.4)) { const x = near(); rs.push([x, x]) } else rs.push(R.chance(0.5) ? pair() : sorted(pair()).reverse() as [number, number]) }
      const main = R.int(n), scroll = R.chance(0.6)
      meta.ranges = rs; meta.main = main; meta.scroll = scroll
      inner.push(op("view.dispatch", {view: V, args: [rec({selection: op("selection.make", {ranges: rs, main}), ...(scroll ? {scrollIntoView: true} : {})})]}),
        st(r("t"), op("view.internal", {view: V, field: "scrollTarget"})))
      fields.target = $(r("t"))
    } else if (kind == "scrollEffect") {
      const options: any = {}
      if (R.chance(0.5)) options.y = R.pick(STRATEGIES)
      if (R.chance(0.3)) options.x = R.pick(STRATEGIES)
      if (R.chance(0.3)) options.yMargin = R.pick([0, 5, 12.5])
      if (R.chance(0.2)) options.xMargin = R.pick([0, 20])
      const e = R.chance(0.6) ? op("effect.scrollIntoView", {pos: near(), options}) : op("effect.scrollIntoView", {range: pair(), options})
      inner.push(op("view.dispatch", {view: V, args: [rec({effects: lst([e])})]}), adv(50),
        st(r("sp"), op("view.scrollPos", {view: V})))
      fields.scroll = $(r("sp"))
    } else if (kind == "snapshot") {
      inner.push(st(r("snap"), op("view.scrollSnapshot", {view: V})), op("view.scrollTo", {view: V, top: R.pick([0, 15, 1000])}), adv(20),
        op("view.dispatch", {view: V, args: [rec({effects: lst([$(r("snap"))])})]}), adv(50), st(r("sp"), op("view.scrollPos", {view: V})))
      fields.scroll = $(r("sp"))
    } else if (kind == "reconfigure") {
      const to = R.pick(compOpts)
      meta.to = to
      inner.push(op("view.dispatch", {view: V, args: [rec({effects: lst([op("effect.reconfigure", {comp: $("comp"), ext: $(to)})])})]}))
      fields.to = label(to)
    } else if (kind == "setState") {
      const nl = drawLines(R, alphabet)
      const sc: any = {doc: nl.join(sepFacet ? "\r\n" : "\n"), extensions: exts.map($)}
      model.lines = nl.slice()
      const fb = model.bounds().bounds
      focal = fb[R.int(fb.length)]
      if (R.chance(0.4)) sc.selection = {anchor: near()}
      inner.push(op("view.setState", {view: V, state: op("state.create", sc)}))
    } else if (kind == "update") {
      let spec: any
      if (R.chance(0.5)) {
        const [from, to] = sorted(pair()), insert = R.pick(TEXTS)
        spec = {changes: {from, to, insert}}
        model.apply(from, to, insert)
        focal = Math.min(focal, model.text().length)
      } else spec = {selection: {anchor: near()}}
      inner.push(op("view.update", {view: V, trs: [op("state.update", {of: op("view.state", {view: V}), specs: [spec]})]}))
    } else if (kind == "staleUpdate") {
      inner.push(op("view.update", {view: V, trs: [op("state.update", {of: $("s0"), specs: [{}]})]}))
    } else if (kind == "measure") {
      inner.push(adv(R.pick([16, 50, 200])))
    } else if (kind == "measureNow") {
      inner.push(op("view.measure", {view: V}))
    } else if (kind == "request") {
      const m: any = {log: $("log"), name: "m" + i, read: R.pick(READS)}
      const w = R.pick(WRITES)
      if (w) m.write = w
      const keyed = R.chance(0.3)
      if (keyed) m.key = "k"
      inner.push(st(r("m"), op("measure.make", m)), op("view.requestMeasure", {view: V, request: $(r("m"))}))
      if (keyed && R.chance(0.2)) {
        inner.push(st(r("m2"), op("measure.make", {log: $("log"), name: "n" + i, read: "log", write: "log", key: "k"})),
          op("view.requestMeasure", {view: V, request: $(r("m2"))}))
      }
      inner.push(st(r("q"), op("view.measureState", {view: V})), adv(50))
      fields.queued = $(r("q"))
    } else if (kind == "scroll") {
      const s: any = {view: V}
      if (R.chance(0.25)) s.fromBottom = 0; else s.top = R.pick([0, 10, 1000])
      inner.push(op("view.scrollTo", s), adv(50), st(r("sp"), op("view.scrollPos", {view: V})))
      fields.scroll = $(r("sp"))
    } else if (kind == "resize") {
      // a second between op (the idle point) after it: the browser delivers the resize event at a rendering step, which
      // the settle after one between op does not always reach (tooltip/gen-s4.ts `resize`; the first run of this
      // generator gave F0428, F0442 and F0584 a measure state after the resize that differed between two runs)
      before.push(op("page.resize", {width: R.pick([400, 800]), height: R.pick([300, 600])}), idle())
      inner.push(adv(50), st(r("sp"), op("view.scrollPos", {view: V})), st(r("vp"), op("view.viewport", {view: V})))
      fields.scroll = $(r("sp")); fields.viewport = $(r("vp"))
    } else if (kind == "focus" || kind == "blur") {
      inner.push(op(kind == "focus" ? "view.focus" : "view.blur", {view: V}), st(r("h"), op("view.hasFocus", {view: V})))
      fields.hasFocus = $(r("h"))
      after.push(idle(), st(r("late"), rec({after: label(kind + i), hasFocus: op("view.hasFocus", {view: V}), ...reads()})))
      outLate.push($(r("late")))
    } else if (kind == "lookup") {
      const pl = R.pick(plugins)
      meta.plugin = pl
      inner.push(st(r("pl"), op("view.plugin", {view: V, plugin: $(pl)})))
      fields.plugin = label(pl); fields.value = $(r("pl"))
    } else if (kind == "arm") {
      const pl = R.pick(plugins), action = R.pick(ARM)
      inner.push(op("plugin.arm", {plugin: $(pl), action}), op("view.dispatch", {view: V, args: [{selection: {anchor: near()}}]}))
      fields.plugin = label(pl); fields.action = label(action)
    } else if (kind == "geometry") {
      const g = R.pick(["coordsAtPos", "lineBlockAt", "textDirectionAt", "bidiSpans", "viewport", "contentHeight", "lineBlockAtHeight"])
      let e: any
      if (g == "coordsAtPos") e = op("view.coordsAtPos", {view: V, pos: near()})
      else if (g == "lineBlockAt") e = op("view.lineBlockAt", {view: V, pos: near()})
      else if (g == "textDirectionAt") e = op("view.textDirectionAt", {view: V, pos: near()})
      else if (g == "bidiSpans") e = op("view.bidiSpans", {view: V, line: 1 + R.int(model.lines.length)})
      else if (g == "viewport") e = op("view.viewport", {view: V})
      else if (g == "contentHeight") e = op("view.contentHeight", {view: V})
      else e = op("view.lineBlockAtHeight", {view: V, height: R.pick([0, 10, 30, 100])})
      inner.push(st(r("g"), e))
      fields.query = label(g); fields.value = $(r("g"))
    } else if (kind == "destroy") {
      inner.push(op("view.destroy", {view: V}), st(r("c"), op("view.connected", {view: V})))
      fields.connected = $(r("c"))
    } else if (kind == "contextmenu") {
      inner.push(op("page.contextMenu", {view: V}), st(r("h"), op("view.hasFocus", {view: V})))
      fields.hasFocus = $(r("h"))
    } else if (kind == "attach") {
      inner.push(op("view.attach", {view: V}), adv(50), st(r("c"), op("view.connected", {view: V})))
      fields.connected = $(r("c"))
    }
    inner.push(st(r("r"), rec({...fields, ...reads()})))
    steps.push(...before, st(r("a"), op("try", {steps: inner, mode: "okValueOrError", result: r("r")})), ...after)
    outActions.push($(r("a")))
    acts.push(meta)
  }
  const finalReads = rec({plugins: lst(plugins.map(pl => op("view.plugin", {view: V, plugin: $(pl)}))),
    pluginCount: op("view.internal", {view: V, field: "pluginCount"}), destroyed: op("view.internal", {view: V, field: "destroyed"}),
    doc: op("view.doc", {view: V}), sel: op("view.selection", {view: V})})
  steps.push(st("final", op("try", {steps: [st("fr", finalReads)], mode: "okValueOrError", result: "fr"})))
  const input: any = {steps, out: {boot: $("boot"), ...(focused ? {bootFocus: $("bootFocus")} : {}), init: $("init"), actions: outActions, late: outLate, final: $("final"), log: $("log")},
    case: "combo", variant, seed: SEED + index, note: feats.join(" ")}
  if (platform != "linux") input.platform = platform
  return {input, meta: {platform, plugins, acts, multi}}
}

// --- the known pair, read from a program's input (meta) and output
function properties(meta: any, output: any) {
  const res = {P1: false, P1v: false, P2: false}
  const acts: any[] = output?.ok?.actions, fin = output?.ok?.final?.ok
  if (!acts || !fin) return res
  meta.acts.forEach((m: any, k: number) => {
    if (m.kind != "lookup" || !acts[k]?.ok) return
    for (let j = k + 1; j < meta.acts.length; j++) {
      if (meta.acts[j].kind != "destroy" || !acts[j]?.ok) continue
      res.P1 = true
      if (fin.plugins[meta.plugins.indexOf(m.plugin)] != null) res.P1v = true
    }
  })
  // P2: a multiSelect with scrollIntoView, not thrown, after which the view holds the selection cm6 makes of the drawn
  // ranges (EditorSelection.create run here), of two or more ranges with a main index above 0
  meta.acts.forEach((m: any, k: number) => {
    if (m.kind != "multiSelect" || !m.scroll || !meta.multi || !acts[k]?.ok) return
    const sel = EditorSelection.create(m.ranges.map(([a, h]: number[]) => EditorSelection.range(a, h)), m.main)
    const want = sel.ranges.map(r => [r.anchor, r.head])
    if (sel.ranges.length >= 2 && sel.mainIndex > 0 && JSON.stringify(acts[k].ok.sel) == JSON.stringify(want)) res.P2 = true
  })
  return res
}

async function main() {
  const t0 = Date.now()
  const b = await openBrowser({crate: "ferrum-view", chunk: "view"})
  const engines: Record<string, any> = {}
  for (const p of ["linux", "safari", "ios", "gecko", "android"]) engines[p] = await b.stamp(p as any)
  const write = fixtureWriter(FIXTURES, !!process.env.COMBO_OUT)
  const props: Promise<[string, any, any]>[] = []
  for (let i = 0; i < COUNT; i++) {
    const {input, meta} = program(i)
    input.engine = engines[meta.platform]
    const id = "F" + String(FIRST_ID + i).padStart(4, "0")
    const out = b.run(input, 60000)
    write(null as any, [], input, out, id)
    props.push(out.then(o => [id, properties(meta, o), o] as [string, any, any], () => [id, {}, null] as [string, any, any]))
  }
  const all = await Promise.all(props)
  await b.close()
  for (const p of ["P1", "P1v", "P2"]) {
    const ids = all.filter(([, r]) => r[p]).map(([id]) => id)
    console.log(`gen-combo: ${p} ${ids.length}: ${ids.join(" ")}`)
  }
  // the actions recorded as an error, and the programs an error outside every try ended
  let actErr = 0, acts = 0, progErr = 0, timeouts = 0
  for (const [, , o] of all) {
    if (!o || o.error) { progErr++; continue }
    if (o.timeout) { timeouts++; continue }
    for (const a of o.ok.actions) { acts++; if (a && a.error) actErr++ }
  }
  console.log(`gen-combo: actions ${acts}, recorded as an error ${actErr}; programs ended by an error ${progErr}, timed out ${timeouts}; ${((Date.now() - t0) / 1000).toFixed(1)} s`)
  if (all.length != COUNT) throw new Error(`gen-combo: ${all.length} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
