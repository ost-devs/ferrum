// Generator of chunk `input` (ferrum-view), part 3: the fixtures of docs/parity/ferrum-view/fixtures/input.jsonl for
// the behaviors of domchange.ts, domobserver.ts and the D8 rows of other files (editorview.ts, extension.ts, the
// widgets' ignoreEvent, the gutters' domEventHandlers; the card docs/parity/ferrum-view/cards/spec-auditor.md
// "input (b), part 3"). It appends after gen-2.ts's F0195..F0510 with ids from F0511 on.
// Run from the repository root (oracle/cm6/order.json names it; tools/spec_check.py runs it in a scratch copy):
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-3.ts
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts
// (linux unless the input names another platform), each program in a fresh document and realm. The inputs are those
// the (a) run's probes reached (probe-finddiff.ts, probe-page-protocol.ts, probe-page-viewinput.ts and
// probe-page-webtests.ts under docs/parity/ferrum-view/oracle/cm6/input/), written as programs, by two ways in:
// - the text-input protocol's change as cm6's EditContextManager hands it on (domobserver.ts:611-614): the op
//   internal.applyChange calls applyDOMChangeInner (domchange.ts:179) with the change and the protocol's selection as
//   data, as part 1's input.offsetContentBy calls an iOS-only method. cm6 builds an EditContextManager only on Android
//   (domobserver.ts:87), and the runner's pages are desktop Chromium, so the manager's own handlers (findDiff's
//   narrowing of the update, the period rewrite, character bounds, formats, the composition start and end) are not
//   reached and their behaviors carry a golden_note; so do the Android key mappings of applyDOMChangeInner
//   (domchange.ts:193-205), which read browser.android;
// - the DOM path, which the page reaches with trusted input (input.text, input.key, input.compose): applyDOMChange
//   (disposed DROP) reads the DOM change and calls the same applyDOMChangeInner, so these fixtures show the units in
//   scope as a browser's input drives them.
// findDiff and sameSelPos are called directly (internal.findDiff, internal.sameSelPos).
//
// Seed: 20261225 (rng of @harness/lib). Count: 314 fixtures, F0511..F0824: section S (view statics and facets) 42,
// A (announcements) 6, W (widgets' ignoreEvent) 6, G (gutter handlers) 9, T (the protocol change,
// internal.applyChange) 130, M (the DOM path) 22, F (52 findDiff cases and 5 sameSelPos cases) 57, X (formatting) 2,
// and 40 seeded findDiff cases (section FR) over strings of ASCII, astral letters and emoji, CJK, combining marks and
// Hebrew.
// Variants: the cases whose output holds positions run on the ASCII document and on a variant with an astral
// character. Sections G, M and X use variant "astral": the first character replaced by U+1D400 (two UTF-16 units);
// every position the case names at or after 1 moves one unit right, so it names the same character. Section T (the
// protocol change) uses variant "astral-prefix": U+1D400 put before the document, every position moving two units
// right, so that a change at 0 and the protocol's selection after it name the same text as in the ASCII document and
// the 1/3 threshold of applyDefaultInsert compares the same lengths; T.astralInsert and
// T.replaceSel.thirdOfAstralSelection put astral text inside the change and the selection.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty insert (a deletion), an empty document's announcement, an empty announcement text, an empty
//     format set, findDiff of two empty strings, a gutter with no handlers and with handlers given as undefined;
//   single element: one cursor, one handler, one announcement, one format; many: three input handlers, two lineNumbers
//     configurations merged, two announcements in one transaction and two transactions, three and two cursors;
//   equal and duplicate elements: findDiff of equal strings, a protocol selection equal to the state's, the same
//     handler map given twice, repeated text ("aa", "ab ab") at every preferred position;
//   adjacent, overlapping, nested: a change touching an atomic range's edge, a secondary range on the composition's
//     line, a selection replaced by part of itself, overlapping format ranges;
//   unsorted input: a reversed protocol selection (anchor after head), a main range that is not the first;
//   boundaries: a change at 0 and at the document's end, a third of the selection exactly and one less, a protocol
//     selection one past the new length, a cursor 10 and 16 away from the change, 100 ms and 200 ms after an
//     announcement, tab-focus deadlines of 0 and -100 ms, a clamp at 0;
//   consumer and extreme values: Prec.high input handlers (closeBrackets, autoCloseTags), setTabFocusMode(2000)
//     (temporarilySetTabFocusMode), the announce texts of commands and search (a phrase), lineNumbers' handlers merged
//     as foldGutter adds its own, NaN as a tab-focus duration;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: variant "astral" for each positional protocol case, an astral
//     character typed and composed on the DOM path, "\r\n", a lone "\r" and U+2028 inside a protocol insert, findDiff
//     ends inside a surrogate pair and inside a cluster (decision view.cm6.055.d1), CJK and Hebrew in section FR;
//   100 times the typical size: a 3000-line document for the gutter's line lookup and a findDiff over 2000 characters.
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const SEED = 20261225
const R = rng(SEED)
const FIRST_ID = 511
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"})
const copy = (log = "log") => op("copy", {of: $(log)})
const mark = (text: string, log = "log") => op("array.push", {of: $(log), value: op("label", {text})})
const trLog = (log = "log") => op("ext.trLog", {log: $(log), show: ["sel", "userEvent", "scroll", "doc"]})
const multi = () => op("ext.allowMultiple")
const selm = (ranges: number[][], main = 0) => op("selection.make", {ranges, main})
const read = (fields: string[]) => op("input.read", {view: V, fields})
const set = (field: string, value: any) => op("input.set", {view: V, field, value})
const doc = () => op("view.doc", {view: V})
const selFull = () => op("view.selectionFull", {view: V})
const focus = () => [op("view.focus", {view: V}), adv(20), idle()]
const handler = (name: string, act: string, log = "hl") => op("ext.inputHandler", {log: $(log), name, act})

/** A variant of a protocol case: its document and where a position of the ASCII document lands in it. */
type Variant = {name: string, doc: (d: string) => string, p: (n: number) => number}
const ASCII: Variant = {name: "ascii", doc: d => d, p: n => n}
const ASTRAL: Variant = {name: "astral", doc: d => "\u{1D400}" + d.slice(1), p: n => n >= 1 ? n + 1 : n}
const VARIANTS = [ASCII, ASTRAL]
/** The protocol cases' variant: U+1D400 written before the document, so every position the case names, the
 * protocol's selection in the new document included, moves two units right and no case touches the character. */
const PREFIX: Variant = {name: "astral-prefix", doc: d => "\u{1D400}" + d, p: n => n + 2}
const T_VARIANTS = [ASCII, PREFIX]

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engine = await b.stamp("linux"), engines: Record<string, any> = {linux: engine, mac: await b.stamp("mac"), windows: await b.stamp("windows")}
  const write = fixtureWriter(FIXTURES, false)
  let n = FIRST_ID - 1
  const B = (...xs: string[]) => xs.map(x => "view." + x)
  /** One fixture: a program of `steps` and the `out` template. */
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine: engines[extra.platform ?? "linux"]}
    write(ITEM[behaviors[0]], behaviors, input, b.run(encode(input)), "F" + String(++n).padStart(4, "0"))
  }
  /** A bare expression as a fixture. */
  const E = (behaviors: string[], name: string, expr: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("unknown behavior " + x)
    const input = {...expr, case: name, ...extra, engine}
    write(ITEM[behaviors[0]], behaviors, input, b.run(encode(input)), "F" + String(++n).padStart(4, "0"))
  }
  const mount = (d: string, extensions: any[] = [], selection?: any) =>
    [L(), L("hl"), st("v", op("view.create", {doc: d, extensions: [trLog(), ...extensions], ...(selection !== undefined ? {selection} : {})})), adv(100)]

  // ===== S. view statics, facets, tab-focus mode, plugin event handlers
  {
    const steps: any[] = [...mount("abc")]
    const facets = ["inputHandler", "clipboardInputFilter", "clipboardOutputFilter", "focusChangeEffect", "mouseSelectionStyle",
      "dragMovesSelection", "clickAddsSelectionRange", "editable"]
    const out: any = {}
    for (const f of facets) { steps.push(st("m_" + f, op("facet.isModuleFacet", {name: f}))); out[f] = $("m_" + f) }
    steps.push(st("vals", op("facet.values", {view: V})), st("ce", op("view.attr", {view: V, name: "contenteditable"})))
    F(B("EditorView.inputHandler.B1", "EditorView.clipboardInputFilter.B1", "EditorView.clipboardOutputFilter.B1", "EditorView.focusChangeEffect.B1",
      "EditorView.mouseSelectionStyle.B1", "EditorView.dragMovesSelection.B1", "EditorView.clickAddsSelectionRange.B1", "EditorView.editable.B1", "editable.combine.B1"),
      "S.facets", steps, {moduleFacet: out, defaults: $("vals"), contenteditable: $("ce")})
  }
  {
    const cfg = (exts: any[], note: string) => F(B("editable.combine.B1", "EditorView.editable.B1"), "S.editable",
      [...mount("abc", exts), st("vals", op("facet.values", {view: V})), st("ed", op("item", {of: $("vals"), index: "editable"})), st("ce", op("view.attr", {view: V, name: "contenteditable"}))],
      {editable: $("ed"), contenteditable: $("ce")}, {note})
    cfg([op("ext.editable", {value: false})], "false")
    cfg([op("ext.editable", {value: false}), op("ext.editable", {value: true})], "false then true")
    cfg([op("ext.editable", {value: false}), op("ext.prec", {level: "high", ext: op("ext.editable", {value: true})})], "false, then true at Prec.high")
    cfg([op("ext.editable", {value: true})], "true")
    F(B("EditorView.editable.B1"), "S.editable.reconfigure",
      [L(), L("hl"), st("c", op("compartment.make")), st("v", op("view.create", {doc: "abc", extensions: [trLog(), op("compartment.of", {comp: $("c"), ext: op("ext.editable", {value: true})})]})), adv(100),
       st("ce0", op("view.attr", {view: V, name: "contenteditable"})),
       op("view.dispatch", {view: V, specs: [op("record", {of: {effects: op("effect.reconfigure", {comp: $("c"), ext: op("ext.editable", {value: false})})}})]}),
       st("ce1", op("view.attr", {view: V, name: "contenteditable"})),
       mark("-- a transaction while not editable"), op("view.dispatch", {view: V, specs: [{changes: {from: 3, insert: "d"}}]}),
       mark("-- a protocol change while not editable"), st("r", op("internal.applyChange", {view: V, from: 4, to: 4, lines: ["e"], sel: [5, 5]})), st("d", doc())],
      {before: $("ce0"), after: $("ce1"), applied: $("r"), log: $("log"), doc: $("d")})
    F(B("EditorView.editable.B1"), "S.editable.typing",
      [...mount("abc", [op("ext.editable", {value: false})], {anchor: 3}), ...focus(), op("input.text", {text: "x"}), adv(20), st("d", doc())],
      {log: $("log"), doc: $("d")}, {note: "trusted text into a content that is not contenteditable"})
  }
  for (const platform of ["linux", "mac", "windows"])
    F(B("DOMObserver.editContext.B1"), "S.noEditContext", [...mount("abc"), st("r", read(["editContext"]))], {r: $("r")}, {platform})
  {
    F(B("EditorView.composing.B2", "EditorView.compositionStarted.B2"), "S.beforeInputState",
      [st("cell", op("object")), st("v", op("view.create", {doc: "abc", extensions: [op("plugin.readAtCreate", {cell: $("cell")})]})),
       st("after", op("view.composing", {view: V})), st("seen", op("item", {of: $("cell"), index: "seen"}))], {atCreate: $("seen"), after: $("after")})
  }
  {
    // the composition counter: the DOM path's start (an untrusted compositionstart), then the protocol's changes
    for (const vr of T_VARIANTS) F(B("EditorView.composing.B1", "EditorView.compositionStarted.B1", "applyDOMChangeInner.B6", "applyDefaultInsert.B11"), "S.composing.counter",
      [...mount(vr.doc("abc"), [handler("h", "pass")], {anchor: vr.p(3)}),
       st("c0", op("view.composing", {view: V})), st("r0", read(["composing", "compositionFirstChange"])),
       op("event.fire", {view: V, type: "compositionstart", class: "CompositionEvent", init: {bubbles: true}}),
       st("c1", op("view.composing", {view: V})), st("r1", read(["composing", "compositionFirstChange"])),
       op("internal.applyChange", {view: V, from: vr.p(3), to: vr.p(3), lines: ["x"], sel: [vr.p(4), vr.p(4)]}),
       st("c2", op("view.composing", {view: V})), st("r2", read(["composing", "compositionFirstChange"])),
       op("internal.applyChange", {view: V, from: vr.p(4), to: vr.p(4), lines: ["y"], sel: [vr.p(5), vr.p(5)]}),
       st("c3", op("view.composing", {view: V})), st("r3", read(["composing", "compositionFirstChange"])),
       op("event.fire", {view: V, type: "compositionend", class: "CompositionEvent", init: {bubbles: true}}),
       st("c4", op("view.composing", {view: V})), st("r4", read(["composing", "compositionFirstChange"])),
       op("internal.applyChange", {view: V, from: vr.p(5), to: vr.p(5), lines: ["z"], sel: [vr.p(6), vr.p(6)]}), adv(100)],
      {before: [$("c0"), $("r0")], afterStart: [$("c1"), $("r1")], change1: [$("c2"), $("r2")], change2: [$("c3"), $("r3")], afterEnd: [$("c4"), $("r4")],
       handler: $("hl"), log: $("log")}, {variant: vr.name})
  }
  {
    // setTabFocusMode
    const tab = (bs: string[], note: string, pre: any[], to: any, vr: Variant = ASCII) => F(B(...bs), "S.tabFocusMode",
      [...mount(vr.doc("abc")), ...pre, st("t0", op("clock.now")), op("view.setTabFocusMode", {view: V, ...(to === "absent" ? {} : {to})}),
       st("r", read(["tabFocusMode"]))], {now: $("t0"), mode: $("r")}, vr === ASCII ? {note} : {note, variant: vr.name})
    const setMode = (v: any) => op("view.setTabFocusMode", {view: V, to: v})
    tab(["EditorView.setTabFocusMode.B1"], "toggle from off", [], "absent")
    tab(["EditorView.setTabFocusMode.B1"], "toggle from on", [setMode(true)], "absent")
    tab(["EditorView.setTabFocusMode.B1"], "toggle from timed", [setMode(1000)], "absent")
    tab(["EditorView.setTabFocusMode.B1"], "toggle from NaN", [setMode(NaN)], "absent")
    tab(["EditorView.setTabFocusMode.B1"], "null from off", [], null)
    tab(["EditorView.setTabFocusMode.B1"], "undefined from on", [setMode(true)], undefined)
    tab(["EditorView.setTabFocusMode.B2"], "true from off", [], true)
    tab(["EditorView.setTabFocusMode.B2"], "false from on", [setMode(true)], false)
    tab(["EditorView.setTabFocusMode.B2"], "false from timed", [setMode(1000)], false)
    tab(["EditorView.setTabFocusMode.B2"], "true from timed", [setMode(1000)], true)
    tab(["EditorView.setTabFocusMode.B3"], "1000 from off", [], 1000)
    tab(["EditorView.setTabFocusMode.B3"], "2000 from off (temporarilySetTabFocusMode)", [], 2000)
    tab(["EditorView.setTabFocusMode.B3"], "500 from timed, 300 ms later", [setMode(1000), adv(300)], 500)
    tab(["EditorView.setTabFocusMode.B3"], "0 from off", [], 0)
    tab(["EditorView.setTabFocusMode.B3"], "-100 from off", [], -100)
    tab(["EditorView.setTabFocusMode.B3"], "NaN from off", [], NaN)
    tab(["EditorView.setTabFocusMode.B4"], "500 from on", [setMode(true)], 500)
    tab(["EditorView.setTabFocusMode.B4"], "0 from on", [setMode(true)], 0)
    // the same calls on a document holding an astral character (the mode holds no position; text classes, M114)
    tab(["EditorView.setTabFocusMode.B1"], "toggle from off", [], "absent", ASTRAL)
    tab(["EditorView.setTabFocusMode.B2"], "true from off", [], true, ASTRAL)
    tab(["EditorView.setTabFocusMode.B3"], "1000 from off", [], 1000, ASTRAL)
    tab(["EditorView.setTabFocusMode.B4"], "500 from on", [setMode(true)], 500, ASTRAL)
    // what a past deadline does with the next Tab (the mode read at the key, view.InputState.keydown.B3-B4)
    F(B("EditorView.setTabFocusMode.B3"), "S.tabFocusMode.pastDeadline",
      [...mount("abc"), ...focus(), op("view.setTabFocusMode", {view: V, to: -100}), st("r0", read(["tabFocusMode"])),
       op("input.key", {key: "Tab", code: "Tab", keyCode: 9}), st("r1", read(["tabFocusMode"])), st("a", op("page.active", {view: V}))],
      {before: $("r0"), afterTab: $("r1"), active: $("a")})
    F(B("EditorView.setTabFocusMode.B3"), "S.tabFocusMode.zeroDeadline",
      [...mount("abc"), ...focus(), op("view.setTabFocusMode", {view: V, to: 0}), st("r0", read(["tabFocusMode"])),
       op("input.key", {key: "Tab", code: "Tab", keyCode: 9}), st("r1", read(["tabFocusMode"])), st("a", op("page.active", {view: V}))],
      {before: $("r0"), afterTab: $("r1"), active: $("a")}, {note: "the trusted key is delivered after the clock has not moved: Date.now() equals the deadline"})
  }
  {
    // domEventHandlers, domEventObservers, PluginSpec.eventHandlers and eventObservers
    const map = {x: {name: "h", show: ["target"]}}
    for (const vr of VARIANTS) F(B("EditorView.domEventHandlers.B1", "EditorView.domEventObservers.B1"), "S.domEventHandlers",
      [L(), L("hl"), st("h1", op("ext.handlers", {log: $("log"), kind: "handlers", map})), st("h2", op("ext.handlers", {log: $("log"), kind: "handlers", map: {x: {name: "h2", returns: true}}})),
       st("o1", op("ext.handlers", {log: $("log"), kind: "observers", map: {x: {name: "obs", returns: true, show: ["defaultPrevented"]}}})),
       st("v", op("view.create", {doc: vr.doc("abc"), extensions: [$("h1"), $("h2"), $("o1")]})), adv(100),
       st("dp", op("event.fire", {view: V, type: "x", init: {bubbles: true, cancelable: true}})), st("tbl", read(["handlerCounts"])),
       st("same", op("same", {a: $("h1"), b: $("h2")}))],
      {sameObject: $("same"), log: $("log"), prevented: $("dp"), table: $("tbl")}, {variant: vr.name})
    F(B("EditorView.domEventHandlers.B1"), "S.domEventHandlers.twice",
      [L(), L("hl"), st("v", op("view.create", {doc: "abc", extensions: [op("ext.handlers", {log: $("log"), kind: "handlers", map: {x: {name: "same"}}}),
       op("ext.handlers", {log: $("log"), kind: "handlers", map: {x: {name: "same"}}})]})), adv(100),
       op("event.fire", {view: V, type: "x", init: {bubbles: true}}), st("tbl", read(["handlerCounts"]))], {log: $("log"), table: $("tbl")})
    for (const vr of VARIANTS) F(B("PluginSpec.eventHandlers.B1", "PluginSpec.eventObservers.B1"), "S.pluginSpec",
      [L(), L("hl"), st("v", op("view.create", {doc: vr.doc("abc"), extensions: [op("plugin.handlers", {log: $("log"), name: "p", types: ["x", "keydown"], observers: ["x"]}),
       op("plugin.handlers", {log: $("log"), name: "q", types: ["x"]})]})), adv(100),
       st("dp", op("event.fire", {view: V, type: "x", init: {bubbles: true, cancelable: true}})), st("tbl", read(["handlerCounts"]))],
      {log: $("log"), prevented: $("dp"), table: $("tbl")}, {variant: vr.name})
  }

  // ===== A. announcements
  {
    const ann = (t: string) => op("effect.announce", {text: t})
    const disp = (...specs: any[]) => op("view.dispatch", {view: V, specs})
    const fx = (...es: any[]) => op("record", {of: {effects: op("list", {of: es})}})
    F(B("EditorView.showAnnouncements.B1", "EditorView.showAnnouncements.B2", "EditorView.showAnnouncements.B3"), "A.sequence",
      [L(), L("hl"), st("e", op("effect.define")), st("v", op("view.create", {doc: "abc"})), adv(100), st("a0", op("view.announcer", {view: V})),
       disp(fx(ann("one"), op("effect.of", {type: $("e"), value: 1}), ann("two"))), st("a1", op("view.announcer", {view: V})),
       disp({changes: {from: 0, insert: "z"}}), st("a2", op("view.announcer", {view: V})),
       adv(100), disp(fx(ann("three"))), st("a3", op("view.announcer", {view: V})),
       adv(150), st("a4", op("view.announcer", {view: V})), adv(50), st("a5", op("view.announcer", {view: V})),
       disp({changes: {from: 0, insert: "y"}}), st("a6", op("view.announcer", {view: V}))],
      {initial: $("a0"), twoEffects: $("a1"), noAnnounceUpdate: $("a2"), newAt100: $("a3"), at250: $("a4"), at300: $("a5"), afterReset: $("a6")})
    F(B("EditorView.showAnnouncements.B2", "EditorView.showAnnouncements.B3"), "A.twoTransactions",
      [L(), L("hl"), st("v", op("view.create", {doc: "abc"})), adv(100),
       disp(fx(ann("A")), fx(ann("B"), ann("")), {changes: {from: 0, insert: "x"}}), st("a1", op("view.announcer", {view: V})),
       disp(fx(ann("<b>x</b>"))), st("a2", op("view.announcer", {view: V})), adv(200), st("a3", op("view.announcer", {view: V})),
       disp(fx(ann("Selection deleted"))), st("a4", op("view.announcer", {view: V}))],
      {twoTransactions: $("a1"), markup: $("a2"), after200: $("a3"), phrase: $("a4")})
    F(B("EditorView.showAnnouncements.B3"), "A.emptyDocument",
      [L(), L("hl"), st("v", op("view.create", {doc: ""})), adv(100), disp(fx(ann("Folded lines 1 to 2"))), st("a1", op("view.announcer", {view: V}))], {a: $("a1")})
    for (const [note, changes, length] of [["insert before", [[0, "xy"]], 3], ["delete around", [[0, 3]], 3], ["empty changes", [], 3]] as any[])
      E(B("EditorView.announce.B1"), "A.map", op("effect.mapThrough", {effect: ann("m"), changes, length}), {note})
  }

  // ===== W. widgets' ignoreEvent
  {
    const hits = (exts: any[], d: string, targets: any[], note: string, bs: string[]) => {
      const steps: any[] = [L(), L("hl"), st("v", op("view.create", {doc: d, extensions: [op("ext.handlers", {log: $("log"), kind: "observers", map: {x: {name: "obs", show: ["target"]}}}), ...exts]})), adv(100)]
      for (const t of targets) steps.push(mark("-- at " + JSON.stringify(t)), op("event.fire", {view: V, type: "x", init: {bubbles: true}, target: t}))
      F(B(...bs), "W.ignoreEvent", steps, {log: $("log")}, {note})
    }
    hits([op("ext.widgets", {specs: [{from: 1, to: 2, name: "plain", ignore: "inherit"}, {from: 3, name: "open", ignore: "none"}]})], "abcd",
      [{selector: ".w-plain"}, {selector: ".w-open"}, {line: 0}], "a widget without ignoreEvent, one returning false, the line", ["WidgetType.ignoreEvent.B1"])
    hits([op("ext.placeholder", {text: "type here"})], "", [{selector: ".cm-placeholder"}], "placeholder", ["Placeholder.ignoreEvent.B1"])
    hits([op("ext.specialChars", {})], "a\u0007b", [{selector: ".cm-specialChar"}], "special character U+0007", ["SpecialCharWidget.ignoreEvent.B1"])
    hits([op("ext.specialChars", {tab: true})], "a\tb", [{selector: ".cm-tab"}], "tab drawn as a special character", ["TabWidget.ignoreEvent.B1"])
    F(B("TabWidget.ignoreEvent.B1"), "W.ignoreEvent.noTabWidget", [L(), L("hl"), st("v", op("view.create", {doc: "a\tb", extensions: [op("ext.specialChars", {})]})), adv(100),
      st("n", op("page.countIn", {selector: ".cm-tab"}))], {tabWidgets: $("n")}, {note: "tab without addSpecialChars: tab-size is supported, no TabWidget drawn"})
    // a press inside the placeholder places the cursor (the event is the editor's)
    F(B("WidgetType.ignoreEvent.B1"), "W.pressInWidget",
      [...mount("ab", [op("ext.widgets", {specs: [{from: 1, to: 2, name: "plain", ignore: "inherit"}]}),
        op("ext.handlers", {log: $("log"), kind: "observers", map: {mousedown: {name: "md", show: ["target"]}}})]),
       op("event.fire", {view: V, type: "mousedown", class: "MouseEvent", target: {selector: ".w-plain"}, init: {bubbles: true, cancelable: true, button: 0}}),
       mark("-- on the line"), op("event.fire", {view: V, type: "mousedown", class: "MouseEvent", target: {line: 0}, init: {bubbles: true, cancelable: true, button: 0}})],
      {log: $("log")})
  }

  // ===== G. gutter handlers
  {
    const gLine = (i: number, col = ".cm-lineNumbers") => ({selector: `${col} .cm-gutterElement:nth-child(${i + 2})`})
    const fire = (type: string, target: any, at?: any) => op("event.fire", {view: V, type, class: "MouseEvent", target, init: {bubbles: true, cancelable: true, button: 0}, ...(at ? {at} : {})})
    for (const vr of VARIANTS) {
      const d = vr.doc("one\ntwo\nthree")
      F(B("LineNumberConfig.domEventHandlers.B1", "GutterConfig.domEventHandlers.B1"), "G.lineNumbers.merged",
        [L(), L("hl"), st("v", op("view.create", {doc: d, extensions: [op("ext.lineNumbersHandlers", {log: $("log"), configs: [
          {name: "first", map: {mousedown: false, click: true}}, {name: "second", map: {mousedown: true, click: true, dblclick: false}}]})]})), adv(100),
         st("p1", fire("mousedown", gLine(1))), st("p2", fire("click", gLine(2))), st("p3", fire("dblclick", gLine(0))), st("p4", fire("mouseup", gLine(0)))],
        {log: $("log"), mousedownPrevented: $("p1"), clickPrevented: $("p2"), dblclickPrevented: $("p3"), mouseupPrevented: $("p4")}, {variant: vr.name})
      F(B("GutterConfig.domEventHandlers.B1"), "G.gutter.columnItself",
        [L(), L("hl"), st("v", op("view.create", {doc: d, extensions: [op("ext.gutterHandlers", {log: $("log"), name: "g", map: {mousedown: true}})]})), adv(100),
         st("p1", fire("mousedown", {selector: ".probe-gutter"}, op("view.pointInLine", {view: V, line: 3, dx: 0}))),
         st("p2", fire("mousedown", {selector: ".probe-gutter"}, op("view.pointInLine", {view: V, line: 2, dx: 0})))],
        {log: $("log"), prevented: [$("p1"), $("p2")]}, {variant: vr.name})
      F(B("GutterConfig.domEventHandlers.B1"), "G.gutter.element",
        [L(), L("hl"), st("v", op("view.create", {doc: d, extensions: [op("ext.gutterHandlers", {log: $("log"), name: "g", empty: true, map: {mousedown: false}})]})), adv(100),
         st("p1", fire("mousedown", gLine(1, ".probe-gutter")))], {log: $("log"), prevented: $("p1")}, {variant: vr.name})
    }
    F(B("GutterConfig.domEventHandlers.B1"), "G.gutter.undefinedHandlers",
      [L(), L("hl"), st("v", op("view.create", {doc: "one\ntwo", extensions: [op("ext.gutterHandlers", {log: $("log"), empty: true, map: null}),
        op("ext.handlers", {log: $("log"), kind: "observers", map: {mousedown: {name: "seen"}}})]})), adv(100),
       st("p1", fire("mousedown", gLine(0, ".probe-gutter")))], {log: $("log"), prevented: $("p1")}, {note: "domEventHandlers given as undefined"})
    F(B("GutterConfig.domEventHandlers.B1"), "G.gutter.default",
      [L(), L("hl"), st("v", op("view.create", {doc: "one\ntwo", extensions: [op("ext.gutterHandlers", {log: $("log"), empty: true})]})), adv(100),
       st("p1", fire("mousedown", gLine(0, ".probe-gutter")))], {log: $("log"), prevented: $("p1")}, {note: "no domEventHandlers"})
    F(B("LineNumberConfig.domEventHandlers.B1", "GutterConfig.domEventHandlers.B1"), "G.lineNumbers.large",
      [L(), L("hl"), st("v", op("view.create", {doc: op("lines", {count: 3000, text: "line"}), extensions: [op("ext.lineNumbersHandlers", {log: $("log"), configs: [{name: "n", map: {mousedown: true}}]})]})), adv(100),
       st("p1", fire("mousedown", gLine(5)))], {log: $("log"), prevented: $("p1")}, {note: "a 3000-line document"})
  }

  // ===== T. the protocol's change (internal.applyChange)
  {
    /** One protocol change on a fresh view: its result, the transactions, the selection and the document. */
    const T = (bs: string[], name: string, vr: Variant, d: string, change: [number, number, string[]], psel: number[] | null,
               o: {exts?: any[], selection?: any, pre?: any[], note?: string} = {}) => {
      const p = vr.p
      const sel = o.selection === undefined ? undefined : typeof o.selection == "function" ? o.selection(p) : o.selection
      F(B(...bs), name,
        [...mount(vr.doc(d), [...(o.exts ?? [])], sel), ...(o.pre ?? []),
         st("r", op("internal.applyChange", {view: V, from: p(change[0]), to: p(change[1]), lines: change[2], sel: psel ? [p(psel[0]), p(psel[1])] : null})),
         st("s", selFull()), st("d", doc())],
        {returned: $("r"), log: $("log"), handlers: $("hl"), selection: $("s"), doc: $("d")}, {variant: vr.name, ...(o.note ? {note: o.note} : {})})
    }
    const cur = (x: number) => (p: (n: number) => number) => ({anchor: p(x)})
    const rng2 = (a: number, h: number) => (p: (n: number) => number) => ({anchor: p(a), head: p(h)})
    const ms = (ranges: number[][], main = 0) => (p: (n: number) => number) => selm(ranges.map(r => r.map((x, i) => i < 2 ? p(x) : x)), main)
    const atoms = (rs: number[][]) => (vr: Variant) => op("ext.atomic", {ranges: rs.map(r => r.map(vr.p))})
    const composing = [set("composing", 0)]
    for (const vr of T_VARIANTS) {
      const A_ = (rs: number[][]) => atoms(rs)(vr)
      // B1: text arriving at the edge of an atomic range that holds the cursor
      T(["applyDefaultInsert.B1", "applyDefaultInsert.B12"], "T.atomic.before", vr, "abXYcd", [2, 2, ["z"]], [5, 5], {exts: [A_([[2, 4]])], selection: cur(3)})
      T(["applyDefaultInsert.B1"], "T.atomic.after", vr, "abXYcd", [4, 4, ["z"]], [1, 1], {exts: [A_([[2, 4]])], selection: cur(3)})
      T(["applyDefaultInsert.B1"], "T.atomic.afterReplace", vr, "abXYcd", [4, 5, ["Z"]], [1, 1], {exts: [A_([[2, 4]])], selection: cur(3)})
      T(["applyDefaultInsert.B1", "applyDefaultInsert.B3"], "T.atomic.beforeNoAtoms", vr, "abXYcd", [2, 2, ["z"]], [5, 5], {selection: cur(3)})
      T(["applyDefaultInsert.B1", "applyDefaultInsert.B3"], "T.atomic.afterNotAtEdge", vr, "abXYcd", [5, 5, ["z"]], [1, 1], {exts: [A_([[2, 4]])], selection: cur(3)})
      T(["applyDefaultInsert.B1", "applyDefaultInsert.B3"], "T.atomic.beforeReplace", vr, "abXYcd", [1, 2, ["Z"]], [1, 1], {exts: [A_([[2, 4]])], selection: cur(3)})
      T(["applyDefaultInsert.B1", "applyDefaultInsert.B3"], "T.atomic.afterNoAtomAtEdge", vr, "abXYcd", [4, 4, ["z"]], [5, 5], {exts: [A_([[0, 1]])], selection: cur(3)})
      // B2 and B3: the selection replacement
      T(["applyDefaultInsert.B2"], "T.replaceSel.inside", vr, "abcdef", [1, 4, ["X"]], [2, 2], {selection: rng2(0, 6)})
      T(["applyDefaultInsert.B2"], "T.replaceSel.exactThird", vr, "abcdef", [1, 3, ["X"]], [2, 2], {selection: rng2(0, 6)})
      T(["applyDefaultInsert.B3"], "T.replaceSel.justUnderThird", vr, "abcdefghi", [1, 3, ["X"]], [2, 2], {selection: rng2(0, 7)})
      T(["applyDefaultInsert.B3"], "T.replaceSel.tooSmall", vr, "abcdef", [1, 2, ["X"]], [2, 2], {selection: rng2(0, 6)})
      T(["applyDefaultInsert.B2"], "T.replaceSel.whole", vr, "abcdef", [0, 6, ["X"]], [1, 1], {selection: rng2(0, 6)})
      T(["applyDefaultInsert.B2", "applyDefaultInsert.B12"], "T.replaceSel.cursor", vr, "abcdef", [3, 3, ["X"]], [4, 4], {selection: cur(3)})
      T(["applyDefaultInsert.B2"], "T.replaceSel.atStart", vr, "abcdef", [0, 0, ["X"]], [1, 1], {selection: cur(0)})
      T(["applyDefaultInsert.B2", "applyDOMChangeInner.B5"], "T.replaceSel.atEndDelete", vr, "abcdef", [5, 6, [""]], [5, 5], {selection: cur(6), note: "a one-character deletion before the cursor, off Android"})
      T(["applyDefaultInsert.B2", "applyDOMChangeInner.B5"], "T.replaceSel.lineBreakAtCursor", vr, "abcdef", [3, 3, ["", ""]], [4, 4], {selection: cur(3), note: "an inserted line break, off Android"})
      T(["applyDefaultInsert.B2"], "T.replaceSel.noProtocolSelection", vr, "abcdef", [1, 4, ["X"]], null, {selection: rng2(0, 6)})
      T(["applyDefaultInsert.B3"], "T.replaceSel.newSelNotEmpty", vr, "abcdef", [1, 4, ["X"]], [1, 2], {selection: rng2(0, 6)})
      T(["applyDefaultInsert.B3"], "T.replaceSel.newSelElsewhere", vr, "abcdef", [1, 4, ["X"]], [0, 0], {selection: rng2(0, 6)})
      T(["applyDefaultInsert.B3"], "T.replaceSel.outsideSelection", vr, "abcdef", [4, 5, ["X"]], [5, 5], {selection: rng2(1, 3)})
      T(["applyDefaultInsert.B2"], "T.replaceSel.multi", vr, "abcdefgh", [0, 2, ["X"]], [1, 1], {exts: [multi()], selection: ms([[0, 2], [4, 6]])})
      T(["applyDefaultInsert.B2"], "T.replaceSel.multiInsideSecondaryShort", vr, "abcdefgh", [1, 3, ["X"]], [2, 2], {exts: [multi()], selection: ms([[0, 3], [5, 6]])})
      T(["applyDefaultInsert.B2"], "T.replaceSel.multiCursors", vr, "one\ntwo", [3, 3, ["X"]], [4, 4], {exts: [multi()], selection: ms([[3, 3], [7, 7]])})
      T(["applyDefaultInsert.B2"], "T.replaceSel.lineBreak", vr, "abcdef", [1, 4, ["X", "Y"]], [4, 4], {selection: rng2(0, 6)})
      T(["applyDefaultInsert.B3"], "T.compose.overSelection", vr, "abcdef", [1, 4, ["X"]], [2, 2], {selection: rng2(0, 6), pre: composing})
      // text classes of the insert: CRLF, lone CR, U+2028, astral (applyDefaultInsert.B2 re-splits, B3 keeps the lines)
      T(["applyDefaultInsert.B2"], "T.crlf.crlfAtCursor", vr, "abc", [3, 3, ["\r", ""]], [5, 5], {selection: cur(3)})
      T(["applyDefaultInsert.B3"], "T.crlf.crlfElsewhere", vr, "abc", [3, 3, ["\r", ""]], [0, 0], {selection: cur(3)})
      T(["applyDefaultInsert.B2"], "T.crlf.loneCRAtCursor", vr, "abc", [3, 3, ["x\ry"]], [6, 6], {selection: cur(3)})
      T(["applyDefaultInsert.B3"], "T.crlf.loneCRElsewhere", vr, "abc", [3, 3, ["x\ry"]], [0, 0], {selection: cur(3)})
      T(["applyDefaultInsert.B2"], "T.crlf.u2028AtCursor", vr, "abc", [3, 3, ["x y"]], [6, 6], {selection: cur(3)})
      T(["applyDefaultInsert.B2"], "T.crlf.separatorStateAtCursor", vr, "abc", [3, 3, ["x", "y"]], [6, 6], {selection: cur(3), exts: [op("ext.lineSeparator", {sep: "\r\n"})]})
      T(["applyDefaultInsert.B2"], "T.astralInsert", vr, "abc", [3, 3, ["\u{1F600}"]], [5, 5], {selection: cur(3)})
      // the third of the selection is measured in UTF-16 units: 3 of 9 here, where the same text counts 3 of 15 in UTF-8 bytes
      T(["applyDefaultInsert.B2"], "T.replaceSel.thirdOfAstralSelection", vr, "abc\u{1F600}\u{1F600}\u{1F600}", [0, 3, ["X"]], [1, 1], {selection: rng2(0, 9)})
      // B4: the protocol's selection beyond the new document
      T(["applyDefaultInsert.B4", "applyDefaultInsert.B10"], "T.newSel.beyondNewLength", vr, "abcdef", [4, 6, [""]], [6, 6], {selection: cur(6)})
      T(["applyDefaultInsert.B4"], "T.newSel.onePast", vr, "abcdef", [4, 6, ["x"]], [6, 6], {selection: cur(6)})
      T(["applyDefaultInsert.B4"], "T.newSel.fits", vr, "abcdef", [4, 6, [""]], [4, 4], {selection: cur(6)})
      T(["applyDefaultInsert.B4", "applyDefaultInsert.B10"], "T.newSel.range", vr, "abcdef", [0, 0, ["Z"]], [0, 1], {selection: cur(6)})
      T(["applyDefaultInsert.B4", "applyDefaultInsert.B10"], "T.newSel.reversed", vr, "abcdef", [0, 0, ["Z"]], [3, 1], {selection: cur(6)})
      // B5-B10: several ranges during a composition
      const M = [multi()]
      T(["applyDefaultInsert.B5", "applyDefaultInsert.B6", "applyDefaultInsert.B7", "applyDefaultInsert.B9"], "T.multi.secondary", vr, "one\ntwo", [3, 3, ["→"]], [4, 4],
        {exts: M, selection: ms([[3, 3], [7, 7]]), pre: composing})
      T(["applyDefaultInsert.B5", "applyDefaultInsert.B10"], "T.multi.far", vr, "abcdefghijklmnop\nx", [0, 0, ["Z"]], [1, 1], {exts: M, selection: ms([[16, 16], [18, 18]]), pre: composing})
      T(["applyDefaultInsert.B5", "applyDefaultInsert.B10"], "T.multi.farSecondaryRange", vr, "abcdefghijklmnop\nxyz", [0, 0, ["Z"]], [1, 1], {exts: M, selection: ms([[16, 16], [18, 20]]), pre: composing})
      T(["applyDefaultInsert.B5", "applyDefaultInsert.B6", "applyDefaultInsert.B8"], "T.multi.within10", vr, "abcdefghijklmnop\nx", [6, 6, ["Z"]], [7, 7], {exts: M, selection: ms([[16, 16], [18, 18]]), pre: composing})
      T(["applyDefaultInsert.B5", "applyDefaultInsert.B10"], "T.multi.just11", vr, "abcdefghijklmnop\nx", [5, 5, ["Z"]], [6, 6], {exts: M, selection: ms([[16, 16], [18, 18]]), pre: composing})
      T(["applyDefaultInsert.B5", "applyDefaultInsert.B8"], "T.multi.textDiffers", vr, "one\nabc", [2, 3, ["E"]], [3, 3], {exts: M, selection: ms([[3, 3], [7, 7]]), pre: composing})
      T(["applyDefaultInsert.B9"], "T.multi.textSame", vr, "one\nabe", [2, 3, ["E"]], [3, 3], {exts: M, selection: ms([[3, 3], [7, 7]]), pre: composing})
      T(["applyDefaultInsert.B6", "applyDefaultInsert.B8"], "T.multi.sameLine", vr, "onetwo", [3, 3, ["XY"]], [5, 5], {exts: M, selection: ms([[3, 3], [6, 6]]), pre: composing})
      T(["applyDefaultInsert.B9"], "T.multi.beforeCursor", vr, "oneX\ntwoX", [3, 4, ["ZY"]], [5, 5], {exts: M, selection: ms([[4, 4], [9, 9]]), pre: composing})
      T(["applyDefaultInsert.B9"], "T.multi.secondaryRange", vr, "one\ntwo", [3, 3, ["X"]], [4, 4], {exts: M, selection: ms([[3, 3], [5, 7]]), pre: composing})
      T(["applyDefaultInsert.B9"], "T.multi.clampZero", vr, "abc\ndefg", [8, 8, ["X"]], [0, 0], {exts: M, selection: ms([[3, 3], [8, 8]], 1), pre: composing})
      T(["applyDefaultInsert.B7", "applyDefaultInsert.B9"], "T.multi.secondaryFirst", vr, "one\ntwo", [7, 7, ["!"]], [8, 8], {exts: M, selection: ms([[3, 3], [7, 7]], 1), pre: composing})
      T(["applyDefaultInsert.B7", "applyDefaultInsert.B9", "applyDefaultInsert.B4"], "T.multi.noMainSel", vr, "onee\ntwoe", [3, 4, [""]], [9, 9], {exts: M, selection: ms([[4, 4], [9, 9]]), pre: composing})
      T(["applyDefaultInsert.B5", "applyDefaultInsert.B9"], "T.multi.threeCursors", vr, "ab\ncd\nef", [2, 2, ["!"]], [3, 3], {exts: M, selection: ms([[2, 2], [5, 5], [8, 8]]), pre: composing})
      T(["applyDefaultInsert.B10"], "T.multi.notComposingOutside", vr, "abcdef\nxyz", [1, 1, ["Q"]], [2, 2], {exts: M, selection: ms([[4, 4], [9, 9]])})
      T(["applyDefaultInsert.B10"], "T.multi.notComposingOutsideRange", vr, "abcdef\nxyz", [1, 1, ["Q"]], [2, 2], {exts: M, selection: ms([[4, 4], [8, 10]])})
    }
    // B11: the user event during a composition (the counter and compositionFirstChange set as the protocol's start sets them)
    F(B("applyDefaultInsert.B11", "applyDOMChangeInner.B6"), "T.userEvent.composition",
      [...mount("abc", [], {anchor: 3}), set("composing", 0), set("compositionFirstChange", true),
       op("internal.applyChange", {view: V, from: 3, to: 3, lines: ["x"], sel: [4, 4]}), st("r1", read(["composing", "compositionFirstChange", "compositionPendingChange"])),
       op("internal.applyChange", {view: V, from: 4, to: 4, lines: ["y"], sel: [5, 5]}), st("r2", read(["composing", "compositionFirstChange"])),
       set("composing", -1), op("internal.applyChange", {view: V, from: 5, to: 5, lines: ["z"], sel: [6, 6]}), st("r3", read(["composing"]))],
      {log: $("log"), first: $("r1"), second: $("r2"), after: $("r3")})
    F(B("applyDefaultInsert.B11"), "T.userEvent.firstChangeWithoutComposition",
      [...mount("abc", [], {anchor: 3}), set("compositionFirstChange", true), op("internal.applyChange", {view: V, from: 3, to: 3, lines: ["x"], sel: [4, 4]}),
       st("r1", read(["composing", "compositionFirstChange"]))], {log: $("log"), r: $("r1")})
    // B7-B9 of applyDOMChangeInner: the input handlers
    const H = (bs: string[], name: string, hs: any[], o: {pre?: any[], tryIt?: boolean, after?: any[], d?: string, change?: [number, number, string[]], psel?: number[], selection?: any, note?: string, vr?: Variant} = {}) => {
      const vr = o.vr ?? ASCII, [f, t, lines] = o.change ?? [3, 3, ["d"]], ps = o.psel ?? [4, 4]
      if (o.selection && vr !== ASCII) throw new Error("H: a selection with a variant")
      const call = op("internal.applyChange", {view: V, from: vr.p(f), to: vr.p(t), lines, sel: ps.map(vr.p)})
      F(B(...bs), name,
        [...mount(vr.doc(o.d ?? "abc"), hs, o.selection ?? {anchor: vr.p(3)}), ...(o.pre ?? []),
         st("r", o.tryIt ? op("try", {steps: [st("x", call)], mode: "okValueOrError", result: "x"}) : call),
         st("c", read(["composing"])), st("s", selFull()), st("d", doc()), ...(o.after ?? [])],
        {returned: $("r"), handlers: $("hl"), log: $("log"), composing: $("c"), selection: $("s"), doc: $("d")},
        {...(o.note ? {note: o.note} : {}), ...(vr !== ASCII ? {variant: vr.name} : {})})
    }
    H(["applyDOMChangeInner.B7", "applyDefaultInsert.B12"], "T.handlers.order", [handler("h1", "pass"), handler("h2", "upper"), handler("h3", "take")])
    H(["applyDOMChangeInner.B7", "EditorView.inputHandler.B1"], "T.handlers.precedence", [op("ext.prec", {level: "high", ext: handler("high", "pass")}), handler("default", "pass")])
    H(["applyDOMChangeInner.B7"], "T.handlers.swallow", [handler("h", "take")])
    H(["applyDOMChangeInner.B7"], "T.handlers.truthyString", [handler("h", "truthy"), handler("never", "pass")])
    H(["applyDOMChangeInner.B7"], "T.handlers.lineBreakText", [handler("h", "pass")], {change: [1, 2, ["x", "y"]], psel: [4, 4], note: "the text a handler gets joins the insert's lines with \\n"})
    H(["applyDOMChangeInner.B7"], "T.handlers.lineBreakTextCRLFState", [handler("h", "pass"), op("ext.lineSeparator", {sep: "\r\n"})], {change: [1, 2, ["x", "y"]], psel: [4, 4]})
    H(["applyDOMChangeInner.B7"], "T.handlers.astral", [handler("h", "pass")], {d: "\u{1D400}bc", change: [4, 4, ["\u{1F600}"]], psel: [6, 6], selection: {anchor: 4}})
    H(["applyDOMChangeInner.B6", "applyDOMChangeInner.B7"], "T.handlers.composingBeforeHandler", [handler("h", "pass")], {pre: [set("composing", 0)]})
    H(["applyDOMChangeInner.B8"], "T.handlers.insertMemo", [handler("h", "memo")])
    H(["applyDOMChangeInner.B8"], "T.handlers.insertAfterDispatch", [handler("h", "prefixThenInsert")])
    H(["applyDOMChangeInner.B8"], "T.handlers.staleInsert", [handler("h", "stale")], {tryIt: true})
    H(["applyDOMChangeInner.B9"], "T.handlers.throw", [handler("h", "throw"), handler("after", "pass")], {tryIt: true})
    H(["applyDOMChangeInner.B9", "applyDOMChangeInner.B6"], "T.handlers.throwComposing", [handler("h", "throw")], {tryIt: true, pre: [set("composing", 0)]})
    // the same handlers on variant "astral-prefix" (U+1D400 before the document: the change and the selection two units right)
    H(["applyDOMChangeInner.B7", "EditorView.inputHandler.B1"], "T.handlers.precedence", [op("ext.prec", {level: "high", ext: handler("high", "pass")}), handler("default", "pass")], {vr: PREFIX})
    H(["applyDOMChangeInner.B8"], "T.handlers.insertMemo", [handler("h", "memo")], {vr: PREFIX})
    H(["applyDOMChangeInner.B8"], "T.handlers.insertAfterDispatch", [handler("h", "prefixThenInsert")], {vr: PREFIX})
    H(["applyDOMChangeInner.B8"], "T.handlers.staleInsert", [handler("h", "stale")], {tryIt: true, vr: PREFIX})
    H(["applyDOMChangeInner.B9"], "T.handlers.throw", [handler("h", "throw"), handler("after", "pass")], {tryIt: true, vr: PREFIX})
    // the uncaught form (the output is the error); a handler's own throw is shown only inside `try` (T.handlers.throw):
    // uncaught, the program would end in a throw of the interpreter's callback, not of cm6
    F(B("applyDOMChangeInner.B8"), "T.handlers.staleInsert.uncaught",
      [...mount("abc", [handler("h", "stale")], {anchor: 3}), op("internal.applyChange", {view: V, from: 3, to: 3, lines: ["d"], sel: [4, 4]})], {log: $("log")})
    // readOnly is not checked by applyDOMChangeInner (the protocol's handler checks it before calling, domobserver.ts:611)
    H(["applyDOMChangeInner.B7"], "T.handlers.readOnlyState", [op("ext.readOnly"), handler("h", "pass")], {note: "applyDOMChangeInner itself does not test readOnly"})
  }

  // ===== M. the DOM path: trusted input reaching applyDOMChangeInner and applyDefaultInsert
  {
    const typed = (bs: string[], name: string, d: string, exts: any[], selection: any, input: any[], note?: string, extra: any = {}) =>
      F(B(...bs), name, [...mount(d, exts, selection), ...focus(), ...input, adv(20), st("s", selFull()), st("d", doc()), st("c", read(["composing"]))],
        {log: $("log"), handlers: $("hl"), selection: $("s"), doc: $("d"), composing: $("c")}, {...extra, ...(note ? {note} : {})})
    for (const vr of VARIANTS) {
      const p = vr.p, x = {variant: vr.name}
      typed(["applyDefaultInsert.B2", "applyDefaultInsert.B11", "applyDefaultInsert.B12"], "M.typeAtCursor", vr.doc("abc"), [], {anchor: p(3)}, [op("input.text", {text: "d"})], undefined, x)
      typed(["applyDefaultInsert.B2"], "M.typeAstral", vr.doc("abc"), [], {anchor: p(2)}, [op("input.text", {text: "\u{1F600}"})], undefined, x)
      typed(["applyDefaultInsert.B2"], "M.typeOverSelection", vr.doc("abcdef"), [], {anchor: p(1), head: p(4)}, [op("input.text", {text: "X"})], undefined, x)
      typed(["applyDefaultInsert.B2"], "M.typeMultiCursor", vr.doc("one\ntwo"), [multi()], selm([[p(3), p(3)], [p(7), p(7)]]), [op("input.text", {text: "X"})], undefined, x)
      typed(["applyDOMChangeInner.B5", "applyDefaultInsert.B2"], "M.enter", vr.doc("abc"), [], {anchor: p(2)}, [op("input.key", {key: "Enter", code: "Enter", text: "\r"})], "no keymap: the browser inserts the line break in the DOM", x)
      typed(["applyDOMChangeInner.B7"], "M.handlers", vr.doc("abc"), [handler("h1", "pass"), handler("h2", "upper"), handler("h3", "take")], {anchor: p(3)}, [op("input.text", {text: "d"})], undefined, x)
      typed(["applyDOMChangeInner.B6", "applyDefaultInsert.B11", "EditorView.composing.B1"], "M.compose", vr.doc("abc"), [handler("h", "pass")], {anchor: p(3)},
        [op("input.compose", {text: "x", start: 1, end: 1}), st("c1", op("view.composing", {view: V})), st("r1", read(["composing", "compositionFirstChange"])), mark("-- update"),
         op("input.compose", {text: "x\u{1F600}", start: 3, end: 3}), st("c2", op("view.composing", {view: V})), st("r2", read(["composing", "compositionFirstChange"])), mark("-- commit"),
         op("input.text", {text: "x\u{1F600}z"}), st("c3", op("view.composing", {view: V})), st("r3", read(["composing", "compositionFirstChange"])), mark("-- after"),
         op("input.text", {text: "w"})], undefined, x)
      typed(["applyDefaultInsert.B5", "applyDefaultInsert.B6", "applyDefaultInsert.B8", "applyDefaultInsert.B9"], "M.composeMultiCursor", vr.doc("one\ntwo"), [multi()],
        selm([[p(3), p(3)], [p(7), p(7)]]), [op("input.compose", {text: "x", start: 1, end: 1}), op("input.compose", {text: "xy", start: 2, end: 2}), op("input.text", {text: "xy"})],
        "a real composition: the composition range is the DOM text node (findCompositionNode)", x)
      typed(["applyDefaultInsert.B5", "applyDefaultInsert.B8"], "M.composeMultiCursorSameLine", vr.doc("ab cd ab"), [multi()],
        selm([[p(2), p(2)], [p(8), p(8)]]), [op("input.compose", {text: "x", start: 1, end: 1}), op("input.text", {text: "x"})], undefined, x)
      typed(["applyDefaultInsert.B1"], "M.atomicWidget", vr.doc("abXYcd"), [op("ext.replace", {from: p(2), to: p(4)}), op("ext.atomic", {ranges: [[p(2), p(4)]]})],
        {anchor: p(3)}, [op("input.text", {text: "z"})], "the cursor inside a replaced atomic range; the DOM caret sits at its edge", x)
    }
    F(B("applyDOMChangeInner.B8"), "M.staleInsert",
      [...mount("abc", [handler("h", "stale")], {anchor: 3}), st("e", op("page.errors")), ...focus(), op("input.text", {text: "d"}), adv(20), st("d", doc())],
      {errors: $("e"), handlers: $("hl"), log: $("log"), doc: $("d")})
    F(B("applyDOMChangeInner.B9"), "M.throw",
      [...mount("abc", [handler("h", "throw")], {anchor: 3}), st("e", op("page.errors")), ...focus(), op("input.text", {text: "d"}), adv(20), st("d", doc())],
      {errors: $("e"), handlers: $("hl"), log: $("log"), doc: $("d")})
  }

  // ===== F. findDiff and sameSelPos
  {
    const fd = (bs: string[], name: string, a: string, b2: string, pos: number, side: string | null) =>
      E(B(...bs), name, op("internal.findDiff", {a, b: b2, preferredPos: pos, preferredSide: side}))
    const cases: [string[], string, string, string, number, string | null][] = [
      [["findDiff.B1"], "equal", "abc", "abc", 0, null],
      [["findDiff.B1"], "equalEmpty", "", "", 0, null],
      [["findDiff.B1"], "equalAstral", "\u{1F600}", "\u{1F600}", 1, "end"],
      [["findDiff.B2"], "insertMiddle", "abc", "abXc", 0, null],
      [["findDiff.B2"], "insertEnd", "abc", "abcd", 0, null],
      [["findDiff.B2"], "insertIntoEmpty", "", "xy", 0, null],
      [["findDiff.B2"], "deleteMiddle", "abXc", "abc", 0, null],
      [["findDiff.B2"], "deleteAll", "abc", "", 0, null],
      [["findDiff.B2"], "replace", "abcdef", "abXYef", 0, null],
      [["findDiff.B2"], "replaceAll", "abc", "xyz", 0, null],
      [["findDiff.B2"], "crlfLike", "ab\nc", "ab\n\nc", 3, null],
      [["findDiff.B2"], "crlfInsert", "ab\r\nc", "ab\r\n\r\nc", 4, null],
      [["findDiff.B4"], "repeatInsertPos0", "aa", "aaa", 0, null],
      [["findDiff.B4"], "repeatInsertPos1", "aa", "aaa", 1, null],
      [["findDiff.B4"], "repeatInsertPos2", "aa", "aaa", 2, null],
      [["findDiff.B4"], "repeatInsertPos5", "aa", "aaa", 5, null],
      [["findDiff.B4"], "repeatInsertNeg", "aa", "aaa", -1, null],
      [["findDiff.B5"], "repeatDeletePos0", "aaa", "aa", 0, null],
      [["findDiff.B5"], "repeatDeletePos1", "aaa", "aa", 1, null],
      [["findDiff.B5"], "repeatDeletePos3", "aaa", "aa", 3, null],
      [["findDiff.B3", "findDiff.B5"], "repeatDeleteEnd3", "aaa", "aa", 3, "end"],
      [["findDiff.B3", "findDiff.B5"], "repeatDeleteEnd2", "aaa", "aa", 2, "end"],
      [["findDiff.B3", "findDiff.B5"], "repeatDeleteEnd1", "aaa", "aa", 1, "end"],
      [["findDiff.B3", "findDiff.B4"], "repeatInsertEnd2", "aa", "aaa", 2, "end"],
      [["findDiff.B3"], "deleteSelEnd", "foo bar", "foo ar", 5, "end"],
      [["findDiff.B3"], "deleteSelEndNoOverlap", "abcdef", "abef", 4, "end"],
      [["findDiff.B4"], "repeatWordInsert", "ab ab", "ab ab ab", 2, null],
      [["findDiff.B4"], "repeatWordInsertPos5", "ab ab", "ab ab ab", 5, null],
      [["findDiff.B5"], "repeatWordDelete", "ab ab ab", "ab ab", 2, null],
      [["findDiff.B3", "findDiff.B5"], "repeatWordDeleteEnd", "ab ab ab", "ab ab", 5, "end"],
      [["findDiff.B5"], "replaceOverlap", "aXa", "aa", 1, null],
      [["findDiff.B5"], "replaceLonger", "abab", "ab", 0, null],
      [["findDiff.B3"], "sideOtherString", "abc", "abXc", 0, "start"],
      [["findDiff.B3", "findDiff.B6"], "deleteSelEndAstral", "a\u{1F600}\u{1F600}b", "a\u{1F600}b", 5, "end"],
      [["findDiff.B3", "findDiff.B5"], "repeatDeleteEndAstral", "\u{1D400}\u{1D400}\u{1D400}", "\u{1D400}\u{1D400}", 6, "end"],
      // text classes: ends inside a surrogate pair and inside a cluster (decision view.cm6.055.d1)
      [["findDiff.B6"], "surrogateSameHigh", "a\u{1F600}b", "a\u{1F601}b", 0, null],
      [["findDiff.B6"], "surrogateSameLow", "a\u{1F600}b", "a\u{1F200}b", 0, null],
      [["findDiff.B6"], "surrogateSameHighInsert", "a\u{1F600}b", "a\u{1F600}\u{1F601}b", 0, null],
      [["findDiff.B6"], "surrogateSameHighDelete", "a\u{1F600}\u{1F601}b", "a\u{1F601}b", 0, null],
      [["findDiff.B6"], "surrogateSameHighDeleteEnd", "a\u{1F600}\u{1F601}b", "a\u{1F601}b", 5, "end"],
      [["findDiff.B6"], "surrogateInsertBefore", "\u{1F600}", "\u{1F600}\u{1F600}", 0, null],
      [["findDiff.B4", "findDiff.B6"], "surrogateInsertPos2", "\u{1F600}", "\u{1F600}\u{1F600}", 2, null],
      [["findDiff.B4", "findDiff.B6"], "surrogateInsertPos1", "\u{1F600}", "\u{1F600}\u{1F600}", 1, null],
      [["findDiff.B5", "findDiff.B6"], "surrogateDeletePos1", "\u{1F600}\u{1F600}", "\u{1F600}", 1, null],
      [["findDiff.B6"], "combiningAppend", "e", "é", 0, null],
      [["findDiff.B6"], "combiningReplace", "éx", "èx", 0, null],
      [["findDiff.B6"], "combiningBaseReplace", "éx", "áx", 0, null],
      [["findDiff.B6"], "zwjSequenceExtend", "\u{1F468}‍\u{1F469}", "\u{1F468}‍\u{1F469}‍\u{1F467}", 0, null],
      [["findDiff.B6"], "flagChange", "\u{1F1EB}\u{1F1F7}", "\u{1F1EB}\u{1F1EE}", 0, null],
      [["findDiff.B6"], "hangulJamo", "가", "개", 0, null],
      [["findDiff.B6"], "cjkReplace", "中文", "中字", 0, null],
      [["findDiff.B2"], "large", "x".repeat(1000) + "a" + "y".repeat(1000), "x".repeat(1000) + "bc" + "y".repeat(1000), 0, null],
    ]
    for (const [bs, name, a, b2, pos, side] of cases) fd(bs, "F." + name, a, b2, pos, side)
    // seeded: random edits of random strings
    const ALPHA = ["a", "b", "a", " ", "\u{1F600}", "\u{1F601}", "\u{1D400}", "中", "א", "é", "́", "\n"]
    const str = (len: number) => Array.from({length: len}, () => R.pick(ALPHA)).join("")
    for (let i = 0; i < 40; i++) {
      const a = str(R.int(8)), cut = R.int(a.length + 1), cut2 = cut + R.int(a.length - cut + 1)
      const b2 = a.slice(0, cut) + str(R.int(3)) + a.slice(cut2)
      const pos = R.int(a.length + 2) - 1, side = R.pick([null, "end"])
      E(B("findDiff.B1", "findDiff.B2", "findDiff.B6"), "FR.random", op("internal.findDiff", {a, b: b2, preferredPos: pos, preferredSide: side}), {seed: SEED, note: "case " + i})
    }
    const ss = (name: string, ranges: number[][], anchor: number, head: number) =>
      F(B("sameSelPos.B1"), "F.sameSelPos", [st("s", selm(ranges)), st("r", op("internal.sameSelPos", {selection: $("s"), anchor, head}))], {r: $("r")}, {note: name})
    ss("same cursor", [[2, 2]], 2, 2)
    ss("same range", [[1, 3]], 1, 3)
    ss("reversed range", [[1, 3]], 3, 1)
    ss("other head", [[1, 3]], 1, 2)
    ss("main of two, the other range given", [[1, 1], [4, 5]], 4, 5)
  }

  // ===== X. setEditContextFormatting
  for (const vr of VARIANTS) {
    const p = vr.p
    const fmt = (marks: any[]) => op("view.dispatch", {view: V, specs: [op("record", {of: {effects: op("effect.editContextFormatting", {marks: marks.map(([f, t, s]) => [p(f), p(t), s])})}})]})
    F(B("setEditContextFormatting.B1"), "X.formatting",
      [...mount(vr.doc("abcdefg")), fmt([[2, 4, "text-decoration: underline solid 1px"]]), st("s1", op("view.styledText", {view: V})), st("k1", op("view.editContextFormatting", {view: V})),
       op("view.dispatch", {view: V, specs: [{changes: {from: 0, insert: "XY"}}]}), st("s2", op("view.styledText", {view: V})), st("k2", op("view.editContextFormatting", {view: V})),
       fmt([[0, 1, "text-decoration: underline dashed 2px"], [1, 3, "text-decoration: underline wavy 1px"]]), st("s3", op("view.styledText", {view: V})), st("k3", op("view.editContextFormatting", {view: V})),
       fmt([]), st("s4", op("view.styledText", {view: V})), st("k4", op("view.editContextFormatting", {view: V}))],
      {first: $("s1"), kept1: $("k1"), mapped: $("s2"), kept2: $("k2"), replaced: $("s3"), kept3: $("k3"), cleared: $("s4"), kept4: $("k4")}, {variant: vr.name})
  }
  await b.close()
}
main()
