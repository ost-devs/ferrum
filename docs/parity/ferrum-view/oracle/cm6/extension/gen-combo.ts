// Generator of chunk `extension` (ferrum-view), its combination generator (docs/parity/ferrum-view/cards/
// spec-auditor.md "extension combination generator"; docs/parity/ferrum-view/plan.md "S4, combinations rollout"; M131
// of docs/decisions/method.md): programs that each draw several of the features the units of
// mirrors/cm6/view/src/browser.ts, extension.ts and keymap.ts read (the platform flags; keymap, buildKeymap,
// normalizeKeyName, modifiers, runHandlers, the stored prefix and its timeout, runScopeHandlers and the editor's own
// keydown handler; ViewPlugin, PluginInstance create, update, destroy and deactivate, docViewUpdate, plugin
// decorations and provide; logException and exceptionSink; updateListener and the ViewUpdate fields with
// changedRanges; scrollHandler, ScrollTarget and the scrollIntoView effect with its map; scrollMargins,
// coveredMargins and getCoveredMargins; perLineTextDirection, decorations, outerDecorations, atomicRanges,
// bidiIsolatedRanges, getIsolatedRanges and resolveIsolates; measure requests) at once, on a short document where the
// drawn features meet near one position (the focal position), then a sequence of that part's actions and reads of
// their results. Each fixture has item_id null and behaviors []: no behavior row reads it. It appends to
// docs/parity/ferrum-view/fixtures/extension.jsonl after gen-fix-s2.ts's F0251 (fixtureWriter(path, false), ids from
// F0252); oracle/cm6/order.json runs it last in `extension`'s list. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/extension/gen-combo.ts
// With COMBO_OUT=<file> it writes a new file there instead (the same ids), for a run with ORACLE_SEED_SALT set that
// must leave fixtures/extension.jsonl alone. The card names no known pair for this chunk; at its end the generator
// prints, for three crossings no earlier fixture of the chunk has, the ids of the programs that have each, read from
// each program's input and output:
//   P1 a multi-stroke prefix pressed (keymap.run) and handled, then an action that dispatches a transaction or moves the clock
//      (change, select, multiSelect, scroll, scrollChange, reconfigure, setState, emptyUpdate, advance), then the binding's second
//      stroke pressed, its step not thrown (the stored prefix across a transaction, keymap.ts:150, :220);
//   P2 an exceptionSink installed and a plugin whose update or docViewUpdate throws, the sink's log entry holding that
//      error (PluginInstance.update's catch, extension.ts:245, logException, extension.ts:91);
//   P3 a scrollHandler installed and a scrollChange action (a scrollIntoView effect in one spec and a change in a
//      later spec of one dispatch, so that the effect maps through the change, extension.ts:66, :77) not thrown, and
//      a scrollHandler entry in the log after that action's mark;
// and the two pairs of S5 call 1 (docs/decisions/ferrum-view.md "2026-12-30 · S5 call 1", Q189, Q191 and Q192):
//   P4 a multiSelect action with scrollIntoView, not thrown, in a program with allowMultipleSelections, whose selection
//      (EditorSelection.create of the drawn ranges and main index, run here in Node) has two or more ranges and a main
//      index above 0, so that EditorView.update takes the scroll target from a range other than the first
//      (mirrors/cm6/view/src/editorview.ts:312-315);
//   P5 EditorState.lineSeparator "\r\n", a change or scrollChange action not thrown whose inserted text holds a lone
//      "\n" or "\r" (a character of its line under that separator, a line break under the default split:
//      mirrors/cm6/state/src/state.ts:178, :185), and an entry of the update listener Ls after that action's mark.
// The combination ops run (S5 call 1) added the draws of ext.lineSeparator, ext.allowMultiple and selection.make (the
// multiSelect action); the program shapes are otherwise those of the combinations run, with the random stream shifted
// by the new draws.
//
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts for
// the platform the program draws, each program in a fresh document and realm (keymap.ts's module variables
// storedPrefix and currentKeyEvent, the Keymaps cache and nextPluginID start as a page load leaves them). Every
// action runs inside a `try` (mode okValueOrError), so that a step that throws (a keymap whose bindings conflict,
// keymap.ts:165, or name an unknown modifier, :93; a command that throws through runScopeHandlers; a frame callback
// that throws during clock.advance) records its error and the program goes on, and a read `try` follows it. Before
// each action the program pushes a label "act <i> <kind>" into the log, so that the log's entries fall between marks.
// No program has a between op (tools/cm6/program.ts "Ops between steps"): with real key events and idle points the
// outputs of a few programs differed from one run to the next (extension-q7), so keys are pressed through
// runScopeHandlers (keymap.run) only, and a focus change is read after 20 ms of the runner's clock (cm6 notifies it
// from a 10 ms timer, mirrors/cm6/view/src/input.ts:883 updateForFocusChange).
// Every program records console.error and console.warn into its log (page.capture), so that logException's fallback
// when no exceptionSink is installed is seen.
//
// Seed: 20261250 (rng of @harness/lib, reseeded by ORACLE_SEED_SALT): each program draws from rng(SEED + its index).
// Count: COUNT (200) programs, F0252 to F0451, checked at the end.
// Draws per program (each independent unless said):
//   platform: linux (0.3), mac (0.25), windows (0.25), ios (0.06), android (0.05), safari (0.05), gecko (0.04)
//     (keymap.ts:79 currentPlatform reads browser.mac, windows and linux; runHandlers reads browser.windows and
//     browser.mac, keymap.ts:243, :245; ios and safari give mac, android and gecko give linux);
//   the document: 1 to 4 lines of 0 to 4 characters of one text class (variant): "ascii" (letters and a space), "bmp"
//     (é, 中, ß, a), "astral" (U+1D400, U+1F600, a, b), "rtl" (Hebrew and Arabic letters and a space), "combining"
//     (e, U+0301, a, a space), "mixed" (the characters of all of them and U+2028, which is no line break); a line is
//     empty with chance 0.3;
//   the separator written between lines: "\n" (0.4), "\r\n" (0.35), a lone "\r" (0.25); cm6's default splitting makes
//     each one break of one position; with "\r\n", EditorState.lineSeparator "\r\n" (ext.lineSeparator, 0.6), with
//     which only "\r\n" breaks an inserted text and a lone "\n" or "\r" in it is one character of its line; with it,
//     an update listener Ls showing changes, changedRanges and doc (a draw conditioned on it, to see the pair P5), each
//     change's insert drawn from "p\nq", "a\rb", "\n", "\r", "a\n\rb" with chance 0.5, and no isolates action
//     (isolates.get builds its own view without the separator, from the expected document);
//   allowMultipleSelections (0.5, ext.allowMultiple);
//   the focal position: a character (code point) boundary of the document; every drawn position is a boundary within
//     three boundaries of the focal position in the document the generator expects at that point (the drawn document
//     with the drawn changes applied, cm6's splitting of "\r\n" and "\r" in inserted text included); the focal
//     position follows each drawn change;
//   mounting: on <div id="editor"> (0.92), else not mounted; focus (0.7, a mounted view only);
//   keymaps: 1 to 3, each of 1 to 5 bindings (at least one keymap: the chunk's centre), each binding an `any`
//     binding (0.1, scope "panel" with chance 0.3, returning true with chance 0.3) or a key binding: a key of the pool
//     (letters, Enter, ArrowLeft, F2, Space, "-", "1", "[", é, ф, U+1F600) with each of Ctrl, Alt, Shift, Meta and Mod
//     (0.25 each, in one of its spellings), a two-stroke name (0.3: a first stroke of "Ctrl-x", "a" or "Mod-k"),
//     under the field key or, with chance 0.15, mac, win or linux; run returning true (0.6), false (0.32) or throwing
//     (0.08); shift (0.2); preventDefault (0.2); stopPropagation (0.15); scope "panel" or "editor panel" (0.15); an
//     unknown modifier "Hyper-" in its name (0.01); each keymap in Prec.high, Prec.low or Prec.highest (0.2); the
//     first keymap in a compartment (0.3);
//   view plugins: none (0.3), else 1 to 3, each with create "throw" (0.08); update "log" (0.55, showing a drawn subset
//     of tr, docChanged, selectionSet, viewportChanged, heightChanged, geometryChanged, focusChanged, changes,
//     changedRanges with chance 0.5), "throw" (0.12), "none" (0.15) or "readSelf" (0.18); destroy "log" (0.4) or
//     "throw" (0.1); docViewUpdate "log" (0.3) or "throw" (0.08); reads an earlier plugin (0.3, from the second on);
//     fromClass (0.3); provide (0.1); static mark decorations (0.15: see the condition below); given through
//     plugin.of with an argument (0.25), wrapped in Prec.high or Prec.lowest (0.15); the plugins in a compartment (0.3);
//   exceptionSink (0.6), a second one in Prec.high (0.15 of those); window.onerror (0.2, returning true or false);
//   update listeners: 0 to 2 (0.5, then 0.25), each showing a drawn subset of tr, docChanged, selectionSet,
//     viewportChanged, heightChanged, geometryChanged, focusChanged, changes, changedRanges, startDoc, doc, throwing
//     "always" (0.06), "withTransactions" (0.08) or "withoutTransactions" (0.06);
//   scroll handlers: 0 to 2 (0.3, then 0.3), each returning true, false or throwing;
//   coveredMargins (0.1; null with chance 0.3), scrollMargins (0.15), perLineTextDirection true (0.15);
//   a theme giving every line, or the first line, a 24px font size (0.15) and one giving the content direction rtl
//     (0.1);
//   decorations that follow the document (0.35): 1 to 3 ranges within three boundaries of the focal position, each of
//     kind plain, ltr, rtl, auto (marks), replace or replace-rtl, never empty (decoration.ts:299, :354), through
//     ext.decorationsField to decorations (0.4), outerDecorations (0.2), atomicRanges (0.2) or bidiIsolatedRanges
//     (0.2);
//   the actions: 2 to 6, each drawn by weight among press (5), change (2), multiSelect (2), scrollChange (1) and the others
//     (1 each), the last one destroy with chance 0.08 instead: press (keymap.run with a drawn event and scope "panel"
//     with chance 0.15; aimed at a bound key with its binding's modifiers with chance 0.65; after a press aimed at a
//     first stroke, the next press aims at its second stroke with chance 0.8), change (a dispatched change, insert drawn among "x", "", "p\nq",
//     "p\r\nq", "a\rb", "u\u2028v", "\u{1D400}z", "é", "\n", Hebrew letters; with scrollIntoView with chance 0.3; then
//     20 ms of clock, as after select, scroll and scrollChange, so that the measure that calls the scroll handlers runs),
//     select (a dispatched one-range selection, scrollIntoView with chance 0.4), multiSelect (2 entries among the
//     others: a dispatched selection.make of 2 or 3 ranges, each a cursor with chance 0.4, else a range with anchor
//     after head with chance 0.5, its main index drawn over them, scrollIntoView 0.6, userEvent "select" 0.3, then
//     20 ms of clock), scroll (a scrollIntoView effect at a position or a range, options drawn),
//     scrollChange (the effect, then a change in a second spec), reconfigure (a compartment given [], a new keymap,
//     the keymap or plugins it held, or a plugin with a new argument), measure (a request with a drawn key, read and
//     write, then 20 ms of clock), advance (16, 100, 3999, 4000 or 4500 ms), logException (an error or a string, a
//     context or none), emptyUpdate (view.update with no transaction), setState (the view's own state, then 20 ms of
//     clock), focus (focus or blur, whichever changes it, then 20 ms of clock), margins (getCoveredMargins), isolates (getIsolatedRanges on the expected
//     document's focal line with 1 or 2 drawn sets), lookup (view.plugin of each plugin), destroy (as the last
//     action only).
//   After mounting, the first 100 ms of clock, and the first focus with 20 ms, run inside a `try` (out keys boot and
//     bootFocus): an update listener that throws in the measure loop ends clock.advance (editorview.ts:524 calls the
//     listeners there outside any catch).
//   Conditions that keep a program valid: a program whose plugins carry static decorations (plugin.define
//     decorations, a set that does not follow the document: Q188 of docs/decisions/ferrum-view.md) draws no change
//     and no scrollChange; reconfigure is drawn only where a compartment exists; destroy only as the last action;
//     a second stroke only after its first.
// Each action's record: a label of its kind, its result (keymap.run's {handled, stopped}; the measure's and
//   logException's undefined), and a read after it: the document, view.plugin of each plugin and, for isolates and
//   margins, their result. At the end: the document, browser.flags, getCoveredMargins, view.plugin of each plugin, the
//   log.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: empty lines and an empty document, an empty insert, a keymap of one `any` binding, no plugin, no
//     listener, an update with no transaction, a compartment given [], a scrollIntoView over an empty range;
//   single element / many: one to three keymaps of one to five bindings, one to three plugins, up to two listeners,
//     sinks and scroll handlers, two to six actions, selections of one to three ranges;
//   equal and duplicate elements: the same key bound in two keymaps and twice in one, a keymap given back to its
//     compartment, the same state given to setState, a prefix pressed twice in a row;
//   adjacent, overlapping, nested: decoration ranges drawn within three boundaries of one position (touching,
//     overlapping, nested isolates), a multi-stroke binding beside a single-stroke one sharing its first stroke (the
//     conflict of keymap.ts:165);
//   unsorted input: ranges with anchor after head, a selection's ranges in drawn order (EditorSelection.create sorts
//     them and moves the main index with its range), keymaps reordered by precedence, decoration ranges in drawn order
//     (Decoration.set sorts them);
//   boundaries: the document's start and end, line starts and ends, the prefix timeout at 3999, 4000 and 4500 ms, an
//     action after destroy's read;
//   consumer and extreme values: Mod- bindings and their platform fields, scope "editor panel", Prec.highest (as
//     autocomplete), scroll options {y: "center"} and {y: "start", yMargin: 2.5};
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: the variants above; "\r\n" and lone "\r" separators; "\r\n",
//     "\r" and U+2028 in inserted text; astral and non-ASCII key names;
//   100 times the typical size: not applicable (the generator crosses features on short documents where they meet).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"
import {EditorSelection} from "@codemirror/state"

const FIXTURES = process.env.COMBO_OUT || "docs/parity/ferrum-view/fixtures/extension.jsonl"
const SEED = 20261250
const FIRST_ID = 252
const COUNT = 200

// --- program builders (as in gen.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const lst = (xs: any[]) => op("list", {of: xs})
const rec = (o: any) => op("record", {of: o})
const label = (text: string) => op("label", {text})
const LOG = $("log")
const V = $("v")
const tick = (ms: number) => op("clock.advance", {ms})
const tryOf = (steps: any[], result?: string) => op("try", {steps, mode: "okValueOrError", ...(result ? {result} : {})})

const CLASSES: Record<string, string[]> = {
  ascii: ["a", "b", "c", " "],
  bmp: ["é", "中", "ß", "a"],
  astral: ["\u{1D400}", "\u{1F600}", "a", "b"],
  rtl: ["\u05D0", "\u05D1", "\u0627", " "],
  combining: ["e", "\u0301", "a", " "],
}
CLASSES.mixed = [...new Set([...Object.values(CLASSES).flat(), "\u2028"])]
const VARIANTS = Object.keys(CLASSES)
const INSERTS = ["x", "", "p\nq", "p\r\nq", "a\rb", "u\u2028v", "\u{1D400}z", "é", "\n", "\u05D0\u05D1"]
// inserts holding a lone "\n" or "\r", drawn more often under EditorState.lineSeparator "\r\n"
const LONE = ["p\nq", "a\rb", "\n", "\r", "a\n\rb"]
// the model's line break: one position, a character no drawn text holds
const BRK = "\u0000"
// key name in a binding -> [event.key, keyCode, event.code (kept from a version that sent real keys: extension-q7)]
const KEYS: Record<string, [string, number, string | null]> = {
  a: ["a", 65, "KeyA"], b: ["b", 66, "KeyB"], x: ["x", 88, "KeyX"], k: ["k", 75, "KeyK"], Enter: ["Enter", 13, "Enter"],
  ArrowLeft: ["ArrowLeft", 37, "ArrowLeft"], F2: ["F2", 113, "F2"], Space: [" ", 32, "Space"], "-": ["-", 189, "Minus"],
  "1": ["1", 49, "Digit1"], "[": ["[", 219, "BracketLeft"], "é": ["é", 50, null], "ф": ["ф", 65, null], "\u{1F600}": ["\u{1F600}", 0, null],
}
const KEYNAMES = Object.keys(KEYS)
const MOD_SPELL: [string, string[]][] = [["c", ["Ctrl-", "c-", "Control-"]], ["a", ["Alt-", "a-"]], ["s", ["Shift-", "s-"]],
  ["m", ["Meta-", "Cmd-", "m-"]], ["mod", ["Mod-", "mod-"]]]
const PREFIXES: [string, string, string][] = [["Ctrl-x", "x", "c"], ["a", "a", ""], ["Mod-k", "k", "mod"]]
const SHOW_PLUGIN = ["tr", "docChanged", "selectionSet", "viewportChanged", "heightChanged", "geometryChanged", "focusChanged", "changes", "changedRanges"]
const SHOW_LISTENER = [...SHOW_PLUGIN, "startDoc", "doc"]
const SCROLL_OPTIONS = [{y: "center"}, {y: "start", yMargin: 2.5}, {x: "end", xMargin: 3}, {y: "nearest", x: "start"}]

type Stroke = {key: string, mods: string}  // mods: letters a, c, m, s

/** One program drawn from rng(SEED + index); `meta` keeps what the properties read from the input. */
function program(index: number) {
  const R = rng(SEED + index)
  const pd = R.next()
  const platform = pd < 0.3 ? "linux" : pd < 0.55 ? "mac" : pd < 0.8 ? "windows" : pd < 0.86 ? "ios" : pd < 0.91 ? "android" : pd < 0.96 ? "safari" : "gecko"
  const isMac = platform == "mac" || platform == "ios" || platform == "safari"
  const variant = R.pick(VARIANTS), alphabet = CLASSES[variant]
  const nLines = 1 + R.int(4)
  const lines: string[] = []
  for (let i = 0; i < nLines; i++) {
    let s = ""
    if (!R.chance(0.3)) { const n = 1 + R.int(4); for (let j = 0; j < n; j++) s += R.pick(alphabet) }
    lines.push(s)
  }
  const sd = R.next(), sep = sd < 0.4 ? "\n" : sd < 0.75 ? "\r\n" : "\r"
  // EditorState.lineSeparator "\r\n" (ext.lineSeparator) on a document whose breaks are all "\r\n"
  const sepFacet = sep == "\r\n" && R.chance(0.6)
  const written = lines.join(sep)
  // the expected document (cm6's lines joined by BRK, each break one position; with the separator only "\r\n" breaks
  // an inserted text, and a lone "\n" or "\r" is a character) and the focal position, which follows the drawn changes
  let model = lines.join(BRK)
  const boundsOf = (d: string) => { const b: number[] = []; let o = 0; for (const ch of d) { b.push(o); o += ch.length } b.push(o); return b }
  let bounds = boundsOf(model)
  let focal = bounds[R.int(bounds.length)]
  const fIndex = () => { let k = 0; while (k + 1 < bounds.length && bounds[k + 1] <= focal) k++; return k }
  const near = () => { const k = Math.min(bounds.length - 1, Math.max(0, fIndex() - 3 + R.int(7))); return bounds[k] }
  const pair = (): [number, number] => {
    let a = near(), b = near()
    if (a == b) { const k = bounds.indexOf(a); b = bounds[k + 1 < bounds.length ? k + 1 : Math.max(0, k - 1)] }
    return [a, b]
  }
  const sorted = (x: [number, number]): [number, number] => x[0] <= x[1] ? x : [x[1], x[0]]
  const applyChange = (from: number, to: number, insert: string) => {
    const ins = sepFacet ? insert.split("\r\n").join(BRK) : insert.split(/\r\n?|\n/).join(BRK)
    model = model.slice(0, from) + ins + model.slice(to)
    if (focal >= to) focal += ins.length - (to - from); else if (focal > from) focal = from
    bounds = boundsOf(model)
    if (!bounds.includes(focal)) focal = bounds[fIndex()]
  }

  const feats: string[] = []
  if (sepFacet) feats.push("lineSeparator")
  const pre: any[] = [st("log", lst([])), op("page.capture", {log: LOG, what: "console.error"}), op("page.capture", {log: LOG, what: "console.warn"})]
  const ext: any[] = []
  if (sepFacet) ext.push(op("ext.lineSeparator", {sep: "\r\n"}))
  const multi = R.chance(0.5)
  if (multi) { ext.push(op("ext.allowMultiple")); feats.push("allowMultiple") }
  if (R.chance(0.2)) { pre.push(op("page.capture", {log: LOG, what: "onerror", returns: R.chance(0.5)})); feats.push("onerror") }

  // keymaps
  const bound: {strokes: Stroke[], scope: string[]}[] = []
  const strokeOf = (name: string, mods: string): Stroke => ({key: name, mods: mods.replace("mod", isMac ? "m" : "c")})
  const binding = (ki: number, bi: number) => {
    const f: any = {}
    if (R.chance(0.1)) {
      f.any = op("anyFn", {log: LOG, name: `any${ki}.${bi}`, returns: R.chance(0.3)})
      if (R.chance(0.3)) f.scope = "panel"
      return op("keymap.binding", f)
    }
    const k = R.pick(KEYNAMES)
    let name = "", mods = ""
    for (const [m, sp] of MOD_SPELL) if (R.chance(0.25)) { name += R.pick(sp); mods += m == "mod" ? "mod" : m }
    if (R.chance(0.01)) name = "Hyper-" + name
    name += k
    const strokes: Stroke[] = []
    if (R.chance(0.3)) { const [pn, pk, pm] = R.pick(PREFIXES); name = pn + " " + name; strokes.push(strokeOf(pk, pm)) }
    strokes.push(strokeOf(k, mods))
    const fd = R.next()
    const field = fd < 0.85 ? "key" : fd < 0.9 ? "mac" : fd < 0.95 ? "win" : "linux"
    f[field] = name
    const rd = R.next(), cname = `k${ki}.${bi}:${field}:${name}`
    f.run = op("cmd", {log: LOG, name: cname, ...(rd < 0.6 ? {} : rd < 0.92 ? {returns: false} : {throws: true})})
    if (R.chance(0.2)) f.shift = op("cmd", {log: LOG, name: cname + ":shift", returns: R.chance(0.6)})
    if (R.chance(0.2)) f.preventDefault = true
    if (R.chance(0.15)) f.stopPropagation = true
    let scope = ["editor"]
    if (R.chance(0.15)) { f.scope = R.chance(0.5) ? "panel" : "editor panel"; scope = f.scope.split(" ") }
    const pf = field == "key" || field == (isMac ? "mac" : platform == "windows" ? "win" : "linux")
    if (pf) bound.push({strokes, scope})
    return op("keymap.binding", f)
  }
  const keymapOf = (ki: number) => op("keymap.of", {of: lst(Array.from({length: 1 + R.int(5)}, (_, bi) => binding(ki, bi)))})
  const nKeymaps = 1 + R.int(3)
  let keymapComp = false
  for (let ki = 0; ki < nKeymaps; ki++) {
    pre.push(st("km" + ki, keymapOf(ki)))
    let e: any = $("km" + ki)
    if (R.chance(0.2)) e = op("ext.prec", {level: R.pick(["high", "low", "highest"]), ext: e})
    if (ki == 0 && R.chance(0.3)) { keymapComp = true; pre.push(st("kc", op("compartment.make"))); e = op("compartment.of", {comp: $("kc"), ext: e}) }
    ext.push(e)
  }
  feats.push("keymaps" + nKeymaps)

  // plugins
  const plugins: string[] = []
  let staticDeco = false, throwingPlugin = false
  const nPlugins = R.chance(0.3) ? 0 : 1 + R.int(3)
  const pluginExts: any[] = []
  for (let i = 0; i < nPlugins; i++) {
    const name = "p" + i, a: any = {log: LOG, name}
    if (R.chance(0.08)) a.create = "throw"
    const ud = R.next()
    a.update = ud < 0.55 ? "log" : ud < 0.67 ? "throw" : ud < 0.82 ? "none" : "readSelf"
    if (a.update == "log" && R.chance(0.5)) a.show = SHOW_PLUGIN.filter(() => R.chance(0.4))
    if (a.update == "throw") throwingPlugin = true
    const dd = R.next()
    if (dd < 0.4) a.destroy = "log"; else if (dd < 0.5) a.destroy = "throw"
    const dv = R.next()
    if (dv < 0.3) a.docViewUpdate = "log"; else if (dv < 0.38) { a.docViewUpdate = "throw"; throwingPlugin = true }
    if (i > 0 && R.chance(0.3)) a.reads = $(R.pick(plugins))
    if (R.chance(0.3)) a.fromClass = true
    if (R.chance(0.1)) a.provide = "yes"
    if (R.chance(0.15) && model.length > 0) { const [f, t] = sorted(pair()); a.decorations = [[f, t, "pm" + i]]; staticDeco = true }
    pre.push(st(name, op("plugin.define", a)))
    plugins.push(name)
    let e: any = R.chance(0.25) ? op("plugin.of", {plugin: $(name), arg: R.pick([1, "a"])}) : $(name)
    if (R.chance(0.15)) e = op("ext.prec", {level: R.pick(["high", "lowest"]), ext: e})
    pluginExts.push(e)
  }
  let pluginComp = false
  if (nPlugins) {
    feats.push("plugins" + nPlugins)
    if (R.chance(0.3)) { pluginComp = true; pre.push(st("pc", op("compartment.make"))); ext.push(op("compartment.of", {comp: $("pc"), ext: lst(pluginExts)})) }
    else ext.push(...pluginExts)
  }
  if (staticDeco) feats.push("staticDecorations")

  let sink = false
  if (R.chance(0.6)) {
    sink = true; ext.push(op("ext.exceptionSink", {log: LOG}))
    if (R.chance(0.15)) ext.push(op("ext.prec", {level: "high", ext: op("ext.exceptionSink", {log: LOG, name: "sinkHigh"})}))
    feats.push("exceptionSink")
  }
  for (let i = 0; i < 2; i++) if (R.chance(i ? 0.25 : 0.5)) {
    const a: any = {log: LOG, name: "L" + i, show: SHOW_LISTENER.filter(() => R.chance(0.35))}
    const td = R.next()
    if (td < 0.06) a.throws = "always"; else if (td < 0.14) a.throws = "withTransactions"; else if (td < 0.2) a.throws = "withoutTransactions"
    ext.push(op("ext.updateListener", a)); feats.push("updateListener")
  }
  // with the separator, a listener that reads every inserted text (a draw conditioned on it, to see the pair)
  if (sepFacet) ext.push(op("ext.updateListener", {log: LOG, name: "Ls", show: ["changes", "changedRanges", "doc"]}))
  let scrollHandler = false
  for (let i = 0; i < 2; i++) if (R.chance(0.3)) {
    ext.push(op("ext.scrollHandler", {log: LOG, name: "h" + i, returns: R.pick([true, false, "throw"])})); scrollHandler = true; feats.push("scrollHandler")
  }
  if (R.chance(0.1)) { ext.push(op("ext.coveredMargins", {margins: R.chance(0.3) ? null : {top: 5, left: 2}})); feats.push("coveredMargins") }
  if (R.chance(0.15)) { ext.push(op("ext.scrollMargins", {margins: {top: 10, left: 3}})); feats.push("scrollMargins") }
  if (R.chance(0.15)) { ext.push(op("ext.facet", {facet: "perLineTextDirection", value: true})); feats.push("perLineTextDirection") }
  if (R.chance(0.15)) { ext.push(op("ext.theme", {spec: {[R.chance(0.5) ? ".cm-line" : ".cm-line:first-child"]: {fontSize: "24px"}}})); feats.push("bigFont") }
  if (R.chance(0.1)) { ext.push(op("ext.theme", {spec: {".cm-content": {direction: "rtl"}}})); feats.push("rtl") }
  if (R.chance(0.35)) {
    const ranges: any[] = []
    for (let i = 0, n = 1 + R.int(3); i < n; i++) {
      const kind = R.pick(["plain", "ltr", "rtl", "auto", "replace", "replace-rtl"])
      // never empty: an empty mark throws (decoration.ts:299), and so does an empty replace range without a widget
      // (startSide > 0, endSide <= 0: decoration.ts:354)
      if (model.length > 0) ranges.push([...sorted(pair()), kind])
    }
    if (ranges.length) {
      const fd = R.next(), facet = fd < 0.4 ? "decorations" : fd < 0.6 ? "outerDecorations" : fd < 0.8 ? "atomicRanges" : "bidiIsolatedRanges"
      ext.push(op("ext.decorationsField", {ranges, facet})); feats.push("field:" + facet)
    }
  }

  const mounted = R.chance(0.92)
  const focused = mounted && R.chance(0.7)
  if (!mounted) feats.push("unmounted")
  // the first frames run inside a `try`: an update listener that throws in the measure loop ends clock.advance
  // (editorview.ts:524 calls the listeners there outside any catch)
  const steps: any[] = [...pre, st("v", op("view.create", {doc: written, extensions: ext, parent: mounted})), st("boot", tryOf([tick(100)]))]
  let hasFocus = false
  if (focused) { steps.push(st("bootFocus", tryOf([op("view.focus", {view: V}), tick(20)]))); hasFocus = true; feats.push("focused") }

  // actions
  const pluginReads = () => lst(plugins.map(p => op("view.plugin", {view: V, plugin: $(p)})))
  const docRead = () => op("view.doc", {view: V})
  const outActions: any[] = []
  const acts: any[] = []
  const nActs = 2 + R.int(5)
  let pending: {strokes: Stroke[], scope: string[]} | null = null
  const kinds = ["press", "press", "press", "press", "press", "select", "scroll", "measure", "advance", "logException", "emptyUpdate",
    "setState", "focus", "margins", ...(sepFacet ? [] : ["isolates"]), "lookup", "multiSelect", "multiSelect",
    ...(staticDeco ? [] : ["change", "change", "scrollChange"]),
    ...(keymapComp || pluginComp ? ["reconfigure"] : [])]
  const pressEvent = (stroke: Stroke | null): Stroke => {
    if (stroke) { let mods = stroke.mods; for (const m of "acms") if (!mods.includes(m) && R.chance(0.07)) mods += m; return {key: stroke.key, mods} }
    let mods = ""; for (const m of "acms") if (R.chance(0.25)) mods += m
    return {key: R.pick(KEYNAMES), mods}
  }
  for (let i = 0; i < nActs; i++) {
    const kind = i == nActs - 1 && R.chance(0.08) ? "destroy" : R.pick(kinds)
    const r = (x: string) => x + i
    const meta: any = {kind, i}
    steps.push(op("array.push", {of: LOG, value: label(`act ${i} ${kind}`)}))
    const inner: any[] = []
    const fields: any = {kind: label(kind)}
    let result = false
    // the stroke a press aims at (the second stroke of a pending prefix first)
    const aim = (): {s: Stroke, scope: string} | null => {
      if (pending && R.chance(0.8)) { const p = pending; pending = null; meta.second = true; return {s: p.strokes[1], scope: p.scope[0]} }
      pending = null
      if (!bound.length || !R.chance(0.65)) return null
      const b = R.pick(bound)
      if (b.strokes.length > 1) { pending = b; meta.first = true }
      return {s: b.strokes[0], scope: b.scope[0]}
    }
    if (kind == "press") {
      const a = aim(), ev = pressEvent(a ? a.s : null)
      const [key0, keyCode] = KEYS[ev.key]
      const key = /^[a-z]$/.test(key0) && ev.mods.includes("s") ? key0.toUpperCase() : key0
      const scope = a ? (a.scope == "editor" ? (R.chance(0.1) ? "panel" : undefined) : a.scope) : R.chance(0.15) ? "panel" : undefined
      inner.push(st(r("res"), op("keymap.run", {view: V, key, keyCode, ...(ev.mods ? {mods: ev.mods} : {}), ...(scope ? {scope} : {})})))
      fields.res = $(r("res")); result = true
      meta.press = {key, mods: ev.mods, scope: scope ?? "editor"}
    } else if (kind == "change" || kind == "scrollChange") {
      const [from, to] = R.chance(0.4) ? (() => { const x = near(); return [x, x] })() : sorted(pair())
      const insert = sepFacet && R.chance(0.5) ? R.pick(LONE) : R.pick(INSERTS)
      meta.insert = insert
      const change: any = {changes: {from, to, insert}}
      if (kind == "change") {
        if (R.chance(0.3)) change.scrollIntoView = true
        inner.push(op("view.dispatch", {view: V, args: [change]}), tick(20))
      } else {
        const eff = R.chance(0.6) ? op("effect.scrollIntoView", {pos: near(), ...(R.chance(0.5) ? {options: R.pick(SCROLL_OPTIONS)} : {})})
          : op("effect.scrollIntoView", {range: pair(), ...(R.chance(0.5) ? {options: R.pick(SCROLL_OPTIONS)} : {})})
        inner.push(op("view.dispatch", {view: V, args: [rec({effects: eff}), change]}), tick(20))
      }
      applyChange(from, to, insert)
    } else if (kind == "select") {
      const [anchor, head] = R.chance(0.4) ? (() => { const x = near(); return [x, x] })() : pair()
      const spec: any = {selection: anchor == head && R.chance(0.5) ? {anchor} : {anchor, head}}
      if (R.chance(0.4)) spec.scrollIntoView = true
      if (R.chance(0.3)) spec.userEvent = "select"
      inner.push(op("view.dispatch", {view: V, args: [spec]}), tick(20))
    } else if (kind == "multiSelect") {
      // a selection of 2 or 3 ranges (selection.make), its main index drawn over them, dispatched with scrollIntoView
      // (0.6): the view takes the scroll target from the main range (editorview.ts:312-315), which a scroll handler
      // receives at the measure
      const n = 2 + R.int(2), rs: [number, number][] = []
      for (let j = 0; j < n; j++) { if (R.chance(0.4)) { const x = near(); rs.push([x, x]) } else rs.push(R.chance(0.5) ? pair() : sorted(pair()).reverse() as [number, number]) }
      const main = R.int(n), scroll = R.chance(0.6)
      meta.ranges = rs; meta.main = main; meta.scroll = scroll
      const spec: any = {selection: op("selection.make", {ranges: rs, main})}
      if (scroll) spec.scrollIntoView = true
      if (R.chance(0.3)) spec.userEvent = "select"
      inner.push(op("view.dispatch", {view: V, args: [rec(spec)]}), tick(20))
    } else if (kind == "scroll") {
      const eff = R.chance(0.6) ? op("effect.scrollIntoView", {pos: near(), ...(R.chance(0.5) ? {options: R.pick(SCROLL_OPTIONS)} : {})})
        : op("effect.scrollIntoView", {range: pair(), ...(R.chance(0.5) ? {options: R.pick(SCROLL_OPTIONS)} : {})})
      inner.push(op("view.dispatch", {view: V, args: [rec({effects: eff})]}), tick(20))
    } else if (kind == "reconfigure") {
      const which = keymapComp && pluginComp ? R.pick(["kc", "pc"]) : keymapComp ? "kc" : "pc"
      const d = R.next()
      let content: any
      if (which == "kc") content = d < 0.3 ? lst([]) : d < 0.8 ? keymapOf(9) : $("km0")
      else content = d < 0.3 ? lst([]) : d < 0.7 ? lst(pluginExts) : lst(plugins.map(p => op("plugin.of", {plugin: $(p), arg: "re" + i})))
      meta.target = which
      inner.push(op("view.dispatch", {view: V, args: [rec({effects: op("effect.reconfigure", {comp: $(which), ext: content})})]}))
    } else if (kind == "measure") {
      const a: any = {log: LOG, name: "m" + i, read: R.chance(0.1) ? "throw" : "log"}
      if (R.chance(0.5)) a.key = R.pick(["k", 0, null])
      const wd = R.next()
      if (wd < 0.5) a.write = "log"; else if (wd < 0.6) a.write = "throw"; else if (wd < 0.7) a.write = "requeue"
      inner.push(st(r("req"), op("measure.make", a)), op("view.requestMeasure", {view: V, request: $(r("req"))}))
      if (R.chance(0.3)) inner.push(op("view.requestMeasure", {view: V, request: $(r("req"))}))
      inner.push(tick(20))
    } else if (kind == "advance") {
      inner.push(tick(R.pick([16, 100, 3999, 4000, 4500])))
    } else if (kind == "logException") {
      const ex = R.chance(0.7) ? op("error.make", {message: "E" + i}) : "a string"
      inner.push(op("logException", {state: op("view.state", {view: V}), exception: ex, ...(R.chance(0.6) ? {context: "ctx" + i} : {})}))
    } else if (kind == "emptyUpdate") {
      inner.push(op("view.update", {view: V, trs: []}))
    } else if (kind == "setState") {
      inner.push(op("view.setState", {view: V, state: op("view.state", {view: V})}), tick(20))
    } else if (kind == "focus") {
      // cm6 notifies a focus change from a 10 ms timer of the runner's clock (input.ts:883 updateForFocusChange)
      inner.push(op(hasFocus ? "view.blur" : "view.focus", {view: V}), tick(20))
      hasFocus = mounted ? !hasFocus : hasFocus
    } else if (kind == "margins") {
      inner.push(st(r("res"), op("coveredMargins.get", {view: V})))
      fields.res = $(r("res")); result = true
    } else if (kind == "isolates") {
      const lineNo = model.slice(0, focal).split(BRK).length
      const sets: any[] = []
      for (let s = 0, n = 1 + R.int(2); s < n; s++) {
        const set: any[] = []
        for (let j = 0, m = 1 + R.int(2); j < m; j++) if (model.length > 0) set.push([...sorted(pair()), R.pick(["ltr", "rtl", "auto", "auto", "plain", "replace"])])
        sets.push(set)
      }
      // drawn without a line separator only: the model holds no lone "\n" or "\r", and its breaks are written "\n"
      const a: any = {doc: model.split(BRK).join("\n"), sets, line: lineNo}
      if (sets.length > 1 && R.chance(0.5)) a.fnSets = [1]
      inner.push(st(r("res"), op("isolates.get", a)))
      fields.res = $(r("res")); result = true
    } else if (kind == "lookup") {
      // the reads after every action look the plugins up; this action does it before the document read
      inner.push(st(r("res"), pluginReads()))
      fields.res = $(r("res")); result = true
    } else if (kind == "destroy") {
      inner.push(op("view.destroy", {view: V}))
    }
    if (inner.length) inner.push(st(r("rec"), rec(fields)))
    if (inner.length) steps.push(st(r("a"), tryOf(inner, r("rec"))))
    steps.push(st(r("read"), tryOf([st(r("rd"), rec({...(inner.length ? {} : {kind: label(kind)}), doc: docRead(), plugins: pluginReads()}))], r("rd"))))
    outActions.push(inner.length ? {act: $(r("a")), read: $(r("read"))} : {read: $(r("read"))})
    acts.push(meta)
  }
  steps.push(st("final", tryOf([st("fin", rec({doc: docRead(), flags: op("browser.flags"), margins: op("coveredMargins.get", {view: V}), plugins: pluginReads()}))], "fin")))
  const input: any = {steps, out: {boot: $("boot"), ...(focused ? {bootFocus: $("bootFocus")} : {}), actions: outActions, final: $("final"), log: LOG}, case: "combo", variant, seed: SEED + index,
    note: [platform, JSON.stringify(sep), ...feats].join(" ")}
  if (platform != "linux") input.platform = platform
  return {input, meta: {platform, sink, throwingPlugin, scrollHandler, acts, multi, sepFacet}}
}

// --- the three properties, read from a program's input (meta) and output
const TRANSACTION_KINDS = new Set(["change", "select", "multiSelect", "scroll", "scrollChange", "reconfigure", "setState", "emptyUpdate", "advance"])
function properties(meta: any, output: any) {
  const res = {P1: false, P2: false, P3: false, P4: false, P5: false}
  const ok = output?.ok
  if (!ok) return res
  const acts: any[] = ok.actions, log: any[] = ok.log ?? []
  const markAt = (i: number) => log.findIndex(e => e === `act ${i} ${meta.acts[i].kind}`)
  // P1: a first stroke handled, a transaction or the clock between, then the second stroke not thrown
  meta.acts.forEach((m: any, k: number) => {
    if (!m.first || m.kind != "press" || !acts[k]?.act?.ok?.res?.handled) return
    let between = false
    for (let j = k + 1; j < meta.acts.length; j++) {
      const n = meta.acts[j]
      if (TRANSACTION_KINDS.has(n.kind)) { if (acts[j]?.act?.ok) between = true; continue }
      if (n.kind == "press") {
        if (n.second && between && acts[j]?.act?.ok) res.P1 = true
        break
      }
    }
  })
  // P2: the sink received a plugin's update or docViewUpdate error
  if (meta.sink && meta.throwingPlugin && log.some(e => Array.isArray(e) && e[0] == "sink" && e[1]?.error && /^(update|docViewUpdate) p\d/.test(e[1].message)))
    res.P2 = true
  // P3: a scrollChange not thrown, then a scroll handler's entry before the next mark
  if (meta.scrollHandler) meta.acts.forEach((m: any, k: number) => {
    if (m.kind != "scrollChange" || !acts[k]?.act?.ok) return
    const from = markAt(k)
    if (from < 0) return
    for (let j = from + 1; j < log.length && !(typeof log[j] == "string" && log[j].startsWith("act ")); j++)
      if (Array.isArray(log[j]) && /^h\d$/.test(log[j][0])) res.P3 = true
  })
  // P4: a multiSelect with scrollIntoView, not thrown, in a program with allowMultipleSelections, whose selection
  // (EditorSelection.create of the drawn ranges and main index, run here in Node) has two or more ranges and a main
  // index above 0
  if (meta.multi) meta.acts.forEach((m: any, k: number) => {
    if (m.kind != "multiSelect" || !m.scroll || !acts[k]?.act?.ok) return
    const sel = EditorSelection.create(m.ranges.map(([a, h]: number[]) => EditorSelection.range(a, h)), m.main)
    if (sel.ranges.length >= 2 && sel.mainIndex > 0) res.P4 = true
  })
  // P5: EditorState.lineSeparator "\r\n", a change or scrollChange not thrown whose insert holds a lone "\n" or "\r",
  // and an entry of the listener Ls after that action's mark
  if (meta.sepFacet) meta.acts.forEach((m: any, k: number) => {
    if ((m.kind != "change" && m.kind != "scrollChange") || !/[\r\n]/.test(m.insert.split("\r\n").join("")) || !acts[k]?.act?.ok) return
    const from = markAt(k)
    if (from < 0) return
    for (let j = from + 1; j < log.length && !(typeof log[j] == "string" && log[j].startsWith("act ")); j++)
      if (Array.isArray(log[j]) && log[j][0] == "Ls") res.P5 = true
  })
  return res
}

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "extension"})
  const engines: Record<string, any> = {}
  const write = fixtureWriter(FIXTURES, !!process.env.COMBO_OUT)
  const props: Promise<[string, any, any]>[] = []
  for (let i = 0; i < COUNT; i++) {
    const {input, meta} = program(i)
    const pl = meta.platform
    if (!engines[pl]) engines[pl] = await b.stamp(pl)
    input.engine = engines[pl]
    const id = "F" + String(FIRST_ID + i).padStart(4, "0")
    const out = b.run(input, 60000)
    write(null as any, [], input, out, id)
    props.push(out.then(o => [id, properties(meta, o), o] as [string, any, any], () => [id, {}, null] as [string, any, any]))
  }
  const all = await Promise.all(props)
  await b.close()
  for (const p of ["P1", "P2", "P3", "P4", "P5"]) {
    const ids = all.filter(([, r]) => r[p]).map(([id]) => id)
    console.log(`gen-combo: ${p} ${ids.length}: ${ids.join(" ")}`)
  }
  let actErrors = 0, ended = 0, timeouts = 0
  for (const [, , o] of all) {
    if (!o || o.error) { ended++; continue }
    if (o.timeout) { timeouts++; continue }
    for (const a of o.ok.actions) { if (a.act && a.act.error) actErrors++; if (a.read && a.read.error) actErrors++ }
  }
  console.log(`gen-combo: actions or reads recorded as an error ${actErrors}; programs an error ended ${ended}; timeouts ${timeouts}`)
  if (all.length != COUNT) throw new Error(`gen-combo: ${all.length} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
