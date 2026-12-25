// S4 generator of chunk `view` (ferrum-view): the fixtures the S4 matcher run (docs/parity/ferrum-view/cards/
// spec-auditor.md "view matcher") wrote to settle entries of docs/parity/ferrum-view/raw/view-blind.jsonl that the
// fixtures of gen.ts and gen-2.ts did not cross, and to give fixtures to the branches the notes of update.B7, update.B8,
// measure.B3, measure.B19 and hasFocus.B1 left to a platform. It appends to docs/parity/ferrum-view/fixtures/view.jsonl
// after gen-2.ts's F0285 (fixtureWriter(path, false), ids from F0286); oracle/cm6/order.json runs it after gen-2.ts.
// Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/view/gen-s4.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added the ops of its section
// "Added by the S4 matcher"), run in the page of tools/cm6/browser.ts, each program in a fresh document and realm, under
// the platform its input names (linux when absent). Case names start with "s4.".
//
// Seed: none: every case is fixed (no draw from rng); the cases are the inputs each blind entry names.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a view with no configuration (s4.root none), no DOM change pending at a dispatch (s4.android.noDomChange),
//     no scroll margins (s4.marginsWindow.none), no scroll parent (s4.marginsWindow);
//   single element / many: one view, then seven views of each parent and root form (s4.root); one and two margins;
//   equal and duplicate elements: a DOM change that leaves the text as it was (s4.android.forcedKey,
//     s4.ios.delayedFlushNothing), an unrelated reconfiguration that keeps the styleModule array (s4.styleModule);
//   adjacent, overlapping, nested: a nested scroller with a margin inside the inner one (s4.walk.nestedMargin*), a
//     scroller inside a shadow root and behind a slot (s4.walk.shadow, s4.walk.slot);
//   boundaries: the 100 ms of iOS momentum (16 and 200 ms after the scroll), the 30 000 ms of Safari's context menu
//     (29 000 and 30 001 ms), margins equal to, above and below the scroller's size (s4.marginClamp), scale 1.004 (inside
//     getScale's 0.5 % snap), a snapshot at 100 px above, 300 px above and 100 px below the viewport's first line;
//   consumer and extreme values: EditorView.lineWrapping and contentAttributes class strings, the Enter key an Android
//     keyboard sends (beforeinput insertParagraph), the block <div> iOS inserts;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: astral variants of the DOM change applied in the microtask, the
//     scroll target dropped by setState and the clipped initial scroll target;
//   100 times the typical size: 2000-line documents for the anchoring, snapshot and momentum cases.
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"

const FIXTURES = "docs/parity/ferrum-view/fixtures/view.jsonl"
const FIRST_ID = 286
const AST = "\u{1F600}"

// --- program builders (as in gen.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const rec = (o: any) => op("record", {of: o})
const lst = (xs: any[]) => op("list", {of: xs})
const label = (text: string) => op("label", {text})
const mark = (log: string, text: string) => op("array.push", {of: $(log), value: label(text)})
const copy = (log: string) => op("copy", {of: $(log)})
const newLog = (name = "log") => st(name, lst([]))
const tick = (ms = 50) => op("clock.advance", {ms})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590})
const V = (name = "v") => $(name)
const lines = (count: number, text?: string) => op("lines", text === undefined ? {count} : {count, text})
const tall = (h: number) => op("ext.editorAttributes", {attrs: {style: `height: ${h}px`}})
const scroller = () => op("ext.theme", {spec: {".cm-scroller": {overflow: "auto"}}})
const sIV = (pos: any, options?: any) => op("effect.scrollIntoView", options === undefined ? {pos} : {pos, options})
const dispatch = (args: any[], view = "v") => op("view.dispatch", {view: V(view), args})
const scrollPos = (as: string, view = "v") => st(as, op("view.scrollPos", {view: V(view)}))
const internal = (field: string, view = "v") => op("view.internal", {view: V(view), field})
const listener = (name: string, show: string[], log = "log") => op("ext.updateListener", {log: $(log), name, show})
const observer = (as: string) => st(as, op("view.observerState", {view: V()}))
const doc = (as: string) => st(as, op("view.doc", {view: V()}))
const ms_ = (as: string, view = "v") => st(as, op("view.measureState", {view: V(view)}))

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "view"})
  const engines: Record<string, string> = {}
  for (const p of ["linux", "android", "ios", "safari", "gecko"]) engines[p] = await b.stamp(p as any)
  const write = fixtureWriter(FIXTURES, false)
  let n = 0
  const F = (item: string, behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    const input = {steps, out, case: name, ...extra, engine: engines[extra.platform ?? "linux"]}
    write(item, behaviors, input, b.run(input, 20000), `F${String(FIRST_ID + n).padStart(4, "0")}`); n++
  }

  // ===== construction (editorview.ts:180-224)
  // the elements the constructor makes and where it puts them (constructor.B8)
  F("view.cm6.012", ["view.EditorView.constructor.B8"], "s4.domShape",
    [st("v", op("view.create", {config: {doc: "abc", parent: true}})), st("withParent", op("view.domShape", {view: V()})),
     st("w", op("view.create", {config: {doc: "abc"}})), st("noParent", op("view.domShape", {view: V("w")}))],
    {withParent: $("withParent"), noParent: $("noParent")})
  // the root (constructor.B9): config.root, else the parent's document or shadow root, else document
  F("view.cm6.012", ["view.EditorView.constructor.B9"], "s4.root",
    [st("a", op("view.create")), st("ra", op("view.rootKind", {view: V("a")})),
     st("b", op("view.create", {config: {parent: true}})), st("rb", op("view.rootKind", {view: V("b")})),
     st("c", op("view.create", {config: {parent: "shadow"}})), st("rc", op("view.rootKind", {view: V("c")})),
     st("d", op("view.create", {config: {parent: "shadowRoot"}})), st("rd", op("view.rootKind", {view: V("d")})),
     st("e", op("view.create", {config: {parent: "detached"}})), st("re", op("view.rootKind", {view: V("e")})),
     st("f", op("view.create", {config: {root: "shadow"}})), st("rf", op("view.rootKind", {view: V("f")})),
     st("g", op("view.create", {config: {parent: "shadow", root: "document"}})), st("rg", op("view.rootKind", {view: V("g")}))],
    {none: $("ra"), parentInDocument: $("rb"), parentInShadowRoot: $("rc"), parentIsShadowRoot: $("rd"), parentDetached: $("re"),
     rootOnly: $("rf"), parentInShadowRootWithDocumentRoot: $("rg")})
  // the view state's first height estimates follow the wrap guess (constructor.B10, viewstate.ts:177-178)
  const long = op("repeat", {text: "x", count: 300})
  F("view.cm6.012", ["view.EditorView.constructor.B10"], "s4.wrapGuess",
    [st("a", op("view.create", {config: {doc: long, extensions: [op("ext.lineWrapping")]}})), st("ha", op("view.contentHeight", {view: V("a")})),
     st("b", op("view.create", {config: {doc: long, extensions: [op("ext.contentAttributes", {attrs: {class: "cm-lineWrapping other"}})]}})), st("hb", op("view.contentHeight", {view: V("b")})),
     st("c", op("view.create", {config: {doc: long, extensions: [op("ext.contentAttributes", {attrs: {class: "cm-lineWrapping"}, asFunction: true})]}})), st("hc", op("view.contentHeight", {view: V("c")})),
     st("d", op("view.create", {config: {doc: long}})), st("hd", op("view.contentHeight", {view: V("d")}))],
    {lineWrapping: $("ha"), classWithOther: $("hb"), functionSource: $("hc"), none: $("hd")})
  // without document.fonts no refresh is scheduled (constructor.B7, editorview.ts:220)
  F("view.cm6.012", ["view.EditorView.constructor.B7"], "s4.noFonts",
    [op("page.removeFonts"), st("v", op("view.create", {config: {doc: "abc", parent: true}})), tick(50),
     st("m0", internal("mustMeasureContent")), idle(), st("m1", internal("mustMeasureContent")), ms_("ms")],
    {afterFrame: $("m0"), afterMicrotasks: $("m1"), measureState: $("ms")})
  // the clipped initial scroll target keeps strategies, margins and the snapshot flag (constructor.B4)
  for (const [variant, text] of [["ascii", "abc"], ["astral", "a" + AST]] as const)
    F("view.cm6.012", ["view.EditorView.constructor.B4"], "s4.configScrollToKeeps",
      [st("v", op("view.create", {config: {doc: text, scrollTo: sIV(10, {y: "center", x: "end", yMargin: 7, xMargin: 3})}})), st("t", internal("scrollTarget")),
       st("big", op("view.create", {config: {doc: lines(300), extensions: [tall(200), scroller()], parent: true}})), tick(50),
       op("view.scrollTo", {view: V("big"), top: 3000}), op("view.requestMeasure", {view: V("big")}), tick(20),
       st("snap", op("view.scrollSnapshot", {view: V("big")})), st("snapValue", op("effect.target", {of: $("snap")})),
       st("w", op("view.create", {config: {doc: text, scrollTo: $("snap")}})), st("ts", internal("scrollTarget", "w"))],
      {clipped: $("t"), snapshot: $("snapValue"), clippedSnapshot: $("ts")}, {variant})

  // ===== update: a pending DOM change (editorview.ts:284-297, :343-348) under Android and iOS
  const domMount = (text: string, platform: string) => [newLog(), op("page.capture", {log: $("log"), what: "unhandledrejection"}),
    st("v", op("view.create", {config: {doc: text, parent: true, extensions: [op("ext.keyLog", {log: $("log")}), listener("L", ["tr", "doc"])]}})),
    tick(50), op("view.focus", {view: V()}), ...(platform == "android" ? [op("input.key", {key: "Enter", code: "Enter", text: "\r"})] : [])]
  const B78 = ["view.EditorView.update.B7", "view.EditorView.update.B8"]
  for (const [variant, text, changed] of [["ascii", "abc\ndef", "abXc"], ["astral", "a" + AST + "c\ndef", "a" + AST + "Xc"]] as const)
    F("view.cm6.014", B78, "s4.android.domChangeKept",
      [...domMount(text, "android"), observer("keyPending"), op("view.mutateText", {view: V(), index: 0, text: changed}), idle(), observer("beforeDispatch"),
       dispatch([{}]), observer("afterDispatch"), doc("docAfterDispatch"), idle(), doc("docAfterMicrotasks"), tick(50), st("log2", copy("log"))],
      {keyPending: $("keyPending"), beforeDispatch: $("beforeDispatch"), afterDispatch: $("afterDispatch"), docAfterDispatch: $("docAfterDispatch"),
       docAfterMicrotasks: $("docAfterMicrotasks"), log: $("log2")}, {platform: "android", variant})
  F("view.cm6.014", B78, "s4.android.noDomChange",
    [...domMount("abc\ndef", "android"), observer("keyPending"), dispatch([{}]), observer("afterDispatch"), idle(), doc("docAfterMicrotasks"), tick(50), st("log2", copy("log"))],
    {keyPending: $("keyPending"), afterDispatch: $("afterDispatch"), docAfterMicrotasks: $("docAfterMicrotasks"), log: $("log2")}, {platform: "android"})
  F("view.cm6.014", B78, "s4.android.forcedKey",
    [...domMount("abc\ndef", "android"), op("view.mutateText", {view: V(), index: 0, text: "abc"}), idle(), observer("beforeDispatch"), dispatch([{}]),
     idle(), doc("docAfterMicrotasks"), tick(50), st("log2", copy("log"))],
    {beforeDispatch: $("beforeDispatch"), docAfterMicrotasks: $("docAfterMicrotasks"), log: $("log2")}, {platform: "android", note: "the text set to what it was: the DOM change applies nothing"})
  F("view.cm6.014", ["view.EditorView.update.B8"], "s4.android.docChanged",
    [...domMount("abc\ndef", "android"), op("view.mutateText", {view: V(), index: 0, text: "abXc"}), idle(), dispatch([{changes: {from: 7, insert: "!"}}]),
     idle(), doc("docAfterMicrotasks"), tick(50), doc("docAfterFrame"), st("log2", copy("log"))],
    {docAfterMicrotasks: $("docAfterMicrotasks"), docAfterFrame: $("docAfterFrame"), log: $("log2")}, {platform: "android"})
  F("view.cm6.014", ["view.EditorView.update.B8"], "s4.android.selectionChanged",
    [...domMount("abc\ndef", "android"), op("view.mutateText", {view: V(), index: 0, text: "abXc"}), idle(), dispatch([{selection: {anchor: 5}}]),
     idle(), doc("docAfterMicrotasks"), tick(50), doc("docAfterFrame"), st("log2", copy("log"))],
    {docAfterMicrotasks: $("docAfterMicrotasks"), docAfterFrame: $("docAfterFrame"), log: $("log2")}, {platform: "android"})
  F("view.cm6.014", B78, "s4.ios.delayedFlush",
    [...domMount("abc\ndef", "ios"), op("view.appendBlock", {view: V(), index: 0}), idle(), observer("beforeDispatch"), dispatch([{}]), observer("afterDispatch"),
     doc("docAfterDispatch"), idle(), doc("docAfterMicrotasks"), tick(50), st("log2", copy("log"))],
    {beforeDispatch: $("beforeDispatch"), afterDispatch: $("afterDispatch"), docAfterDispatch: $("docAfterDispatch"), docAfterMicrotasks: $("docAfterMicrotasks"), log: $("log2")},
    {platform: "ios"})
  F("view.cm6.014", B78, "s4.ios.delayedFlushNothing",
    [...domMount("abc\ndef", "ios"), op("view.appendBlock", {view: V(), index: 0, remove: true}), idle(), observer("beforeDispatch"), dispatch([{}]),
     idle(), doc("docAfterMicrotasks"), tick(50), st("log2", copy("log"))],
    {beforeDispatch: $("beforeDispatch"), docAfterMicrotasks: $("docAfterMicrotasks"), log: $("log2")},
    {platform: "ios", note: "a block added and removed: the DOM change read applies nothing and no key is pending"})
  F("view.cm6.014", ["view.EditorView.update.B8"], "s4.ios.delayedFlushDocChanged",
    [...domMount("abc\ndef", "ios"), op("view.appendBlock", {view: V(), index: 0}), idle(), dispatch([{changes: {from: 7, insert: "!"}}]),
     idle(), doc("docAfterMicrotasks"), tick(50), doc("docAfterFrame"), st("log2", copy("log"))],
    {docAfterMicrotasks: $("docAfterMicrotasks"), docAfterFrame: $("docAfterFrame"), log: $("log2")}, {platform: "ios"})
  // measure postponed while an Android key is pending (measure.B3)
  F("view.cm6.017", ["view.EditorView.measure.B3"], "s4.android.measurePostponed",
    [...domMount("abc\ndef", "android"), op("view.requestMeasure", {view: V(), request: op("measure.make", {log: $("log"), name: "r", read: "log", write: "log"})}),
     observer("keyPending"), ms_("before"), op("view.measure", {view: V()}), ms_("afterMeasure"), st("logAfterMeasure", copy("log")),
     tick(16), ms_("afterFrame"), observer("afterFrame2"), st("log2", copy("log"))],
    {keyPending: $("keyPending"), before: $("before"), afterMeasure: $("afterMeasure"), logAfterMeasure: $("logAfterMeasure"), afterFrame: $("afterFrame"),
     observerAfterFrame: $("afterFrame2"), log: $("log2")}, {platform: "android"})

  // ===== update: attributes and styles (editorview.ts:328-330; render's updateAttrs)
  for (const platform of ["linux", "gecko"])
    F("view.cm6.014", ["view.EditorView.update.B15"], "s4.attrs",
      [st("v", op("view.create", {config: {doc: "abc", parent: true, extensions: [op("ext.tabSize", {size: 4})]}})), tick(50),
       st("cls0", op("view.domClass", {view: V()})), st("ce0", op("view.contentAttr", {view: V(), name: "contenteditable"})),
       st("ro0", op("view.contentAttr", {view: V(), name: "aria-readonly"})), st("style0", op("view.contentAttr", {view: V(), name: "style"})),
       op("view.focus", {view: V()}), st("clsFocusedBeforeUpdate", op("view.domClass", {view: V()})), dispatch([{}]), st("clsFocused", op("view.domClass", {view: V()})),
       st("r", op("view.create", {config: {doc: "abc", parent: true, extensions: [op("ext.editable", {value: false}), op("ext.readOnly", {value: true})]}})), tick(50),
       st("ce1", op("view.contentAttr", {view: V("r"), name: "contenteditable"})), st("ro1", op("view.contentAttr", {view: V("r"), name: "aria-readonly"}))],
      {classes: $("cls0"), contenteditable: $("ce0"), ariaReadonly: $("ro0"), style: $("style0"), classesFocusedBeforeUpdate: $("clsFocusedBeforeUpdate"),
       classesFocused: $("clsFocused"), notEditable: $("ce1"), readOnly: $("ro1")}, {platform})
  F("view.cm6.014", ["view.EditorView.update.B15"], "s4.styleModule",
    [st("c", op("compartment.make")), st("c2", op("compartment.make")),
     st("v", op("view.create", {config: {doc: "abc", parent: true, extensions: [op("compartment.of", {comp: $("c"), ext: []}), op("compartment.of", {comp: $("c2"), ext: []})]}})), tick(50),
     st("m0", op("view.styleModules", {view: V()})), st("coords0", op("view.coordsAtPos", {view: V(), pos: 0})),
     dispatch([rec({effects: op("effect.reconfigure", {comp: $("c2"), ext: op("ext.tabSize", {size: 3})})})]),
     st("m1", op("view.styleModules", {view: V()})), st("same01", op("same", {a: $("m0"), b: $("m1")})),
     dispatch([rec({effects: op("effect.reconfigure", {comp: $("c"), ext: op("ext.theme", {spec: {".cm-content": {paddingLeft: "40px"}}})})})]),
     st("m2", op("view.styleModules", {view: V()})), st("same12", op("same", {a: $("m1"), b: $("m2")})),
     st("count0", op("count", {of: $("m0")})), st("count2", op("count", {of: $("m2")})), st("coords2", op("view.coordsAtPos", {view: V(), pos: 0}))],
    {sameAfterUnrelatedReconfigure: $("same01"), sameAfterTheme: $("same12"), modulesBefore: $("count0"), modulesAfter: $("count2"),
     coordsBefore: $("coords0"), coordsAfterTheme: $("coords2")})

  // ===== setState: a new view state (editorview.ts:369), a mouse selection ended (:376)
  for (const [variant, text] of [["ascii", "x"], ["astral", AST]] as const)
    F("view.cm6.015", ["view.EditorView.setState.B5"], "s4.setStateTarget",
      [st("d", op("view.create", {config: {doc: lines(50, text)}})), dispatch([rec({effects: sIV(40)})], "d"), tick(20),
       st("t0", internal("scrollTarget", "d")), op("view.setState", {view: V("d"), state: op("state.create", {doc: lines(50, text)})}), st("t1", internal("scrollTarget", "d"))],
      {pendingBefore: $("t0"), afterSetState: $("t1")}, {variant})
  F("view.cm6.015", ["view.EditorView.setState.B5"], "s4.setStateWrapGuess",
    [st("v", op("view.create", {config: {doc: long}})), st("h0", op("view.contentHeight", {view: V()})),
     op("view.setState", {view: V(), state: op("state.create", {doc: long, extensions: [op("ext.lineWrapping")]})}), st("h1", op("view.contentHeight", {view: V()})),
     op("view.setState", {view: V(), state: op("state.create", {doc: long, extensions: [op("ext.contentAttributes", {attrs: {class: "cm-lineWrapping"}, asFunction: true})]})}),
     st("h2", op("view.contentHeight", {view: V()}))],
    {before: $("h0"), lineWrapping: $("h1"), functionSource: $("h2")})
  for (const reset of [false, true])
    F("view.cm6.015", ["view.EditorView.setState.B3"], "s4.setStateMouseSelection",
      [newLog(), st("v", op("view.create", {config: {doc: lines(20, "abcdef"), parent: true, extensions: [listener("L", ["tr", "head"])]}})), tick(50),
       op("input.mouse", {type: "mousePressed", x: 20, y: 10, button: "left", clickCount: 1}), st("sel0", op("view.selection", {view: V()})),
       ...(reset ? [op("view.setState", {view: V(), state: op("state.create", {doc: lines(20, "ghijkl")})})] : []),
       op("input.mouse", {type: "mouseMoved", x: 40, y: 60, button: "left"}), op("input.mouse", {type: "mouseReleased", x: 40, y: 60, button: "left", clickCount: 1}),
       tick(50), st("sel1", op("view.selection", {view: V()})), st("log2", copy("log"))],
      {afterPress: $("sel0"), afterRelease: $("sel1"), log: $("log2")}, {note: reset ? "setState between the press and the drag" : "no setState: the drag extends the selection"})

  // ===== plugin: created out of turn during construction (plugin.B4)
  F("view.cm6.018", ["view.EditorView.plugin.B4"], "s4.pluginDuringConstruction",
    [newLog(), st("b", op("plugin.define", {log: $("log"), name: "b"})), st("a", op("plugin.define", {log: $("log"), name: "a", askOnCreate: $("b")})),
     st("v", op("view.create", {config: {doc: "abc", parent: true, extensions: [$("a"), $("b")]}})), mark("log", "-- setState"),
     op("view.setState", {view: V(), state: op("state.create", {doc: "x", extensions: [$("a"), $("b")]})}), tick(50), st("log2", copy("log"))],
    {log: $("log2")})

  // ===== measure: destroyed view, iOS momentum, a scaled editor
  F("view.cm6.017", ["view.EditorView.measure.B1", "view.EditorView.destroy.B2"], "s4.destroyedRequests",
    [st("v", op("view.create", {config: {doc: "abc", parent: true}})), tick(50), ms_("m0"), op("view.destroy", {view: V()}), ms_("m1"),
     op("view.requestMeasure", {view: V()}), ms_("m2"), tick(50), ms_("m3"), op("view.requestMeasure", {view: V()}), ms_("m4")],
    {beforeDestroy: $("m0"), afterDestroy: $("m1"), afterRequest: $("m2"), afterFrame: $("m3"), afterSecondRequest: $("m4")})
  for (const gap of [16, 200])
    F("view.cm6.017", ["view.EditorView.measure.B19", "view.EditorView.measure.B18"], "s4.ios.momentum",
      [st("v", op("view.create", {config: {doc: lines(2000), parent: true, extensions: [tall(300), scroller()]}})), tick(50),
       op("view.scrollTo", {view: V(), top: 10000}), op("view.requestMeasure", {view: V()}), tick(20),
       op("view.scrollTo", {view: V(), top: 10010}), idle(), st("is", op("view.inputState", {view: V()})), tick(gap), scrollPos("p1"),
       dispatch([rec({changes: rec({from: 0, insert: lines(11, "yy")})})]), tick(20), scrollPos("p2"), st("var", op("view.scrollOffsetVar", {view: V()})),
       tick(400), scrollPos("p3"), st("var2", op("view.scrollOffsetVar", {view: V()}))],
      {inputState: $("is"), beforeInsert: $("p1"), afterMeasure: $("p2"), offsetVar: $("var"), after400: $("p3"), offsetVarAfter400: $("var2")},
      {platform: "ios", note: `${gap} ms between the scroll and the insertion`})
  F("view.cm6.017", ["view.EditorView.measure.B17"], "s4.scaledAnchor",
    [op("page.editorTransform", {scale: 2}), st("v", op("view.create", {config: {doc: lines(2000), parent: true, extensions: [tall(300), scroller()]}})), tick(50),
     op("view.scrollTo", {view: V(), top: 10000}), op("view.requestMeasure", {view: V()}), tick(20), scrollPos("p0"),
     dispatch([rec({changes: rec({from: 0, insert: lines(11, "yy")})})]), st("anchor", internal("scrollAnchor")), tick(20), scrollPos("p1")],
    {before: $("p0"), storedAnchor: $("anchor"), after: $("p1")})

  // ===== hasFocus and focus under Safari (editorview.ts:878, dom.ts:307-327)
  for (const platform of ["safari", "linux"])
    F("view.cm6.045", ["view.EditorView.hasFocus.B1"], "s4.contextMenu",
      [newLog(), op("page.documentFocus", {focused: false}),
       st("v", op("view.create", {config: {doc: "abc", parent: true, extensions: [op("plugin.define", {log: $("log"), name: "p", create: "logFocus"})]}})), tick(50),
       op("view.domFocus", {view: V(), element: "content"}), st("h0", op("view.hasFocus", {view: V()})), op("page.contextMenu", {view: V()}),
       st("is", op("view.inputState", {view: V()})), st("h1", op("view.hasFocus", {view: V()})), tick(29000), st("h2", op("view.hasFocus", {view: V()})),
       tick(1001), st("h3", op("view.hasFocus", {view: V()})), op("page.documentFocus", {focused: true}), st("h4", op("view.hasFocus", {view: V()})), st("log2", copy("log"))],
      {beforeMenu: $("h0"), inputState: $("is"), afterMenu: $("h1"), after29000: $("h2"), after30001: $("h3"), documentFocused: $("h4"), log: $("log2")},
      {platform, note: "document.hasFocus() replaced to return false"})
  F("view.cm6.046", ["view.EditorView.focus.B1"], "s4.focusSafari",
    [st("v", op("view.create", {config: {doc: lines(200), parent: true, extensions: [tall(100), scroller()]}})), tick(50),
     op("view.scrollTo", {view: V(), top: 500}), op("view.requestMeasure", {view: V()}), tick(20), op("view.focus", {view: V()}),
     st("hasFocus", op("view.hasFocus", {view: V()})), scrollPos("pos")],
    {hasFocus: $("hasFocus"), scroll: $("pos")}, {platform: "safari"})

  // ===== scrolling: scrollSnapshot (editorview.ts:955-960), margins, the target's rectangle, the visual viewport
  F("view.cm6.050", ["view.EditorView.scrollSnapshot.B1"], "s4.snapshotScaled",
    [op("page.editorTransform", {scale: 2}), st("v", op("view.create", {config: {doc: lines(2000), parent: true, extensions: [tall(300), scroller()]}})), tick(50),
     op("view.scrollTo", {view: V(), top: 1001}), op("view.requestMeasure", {view: V()}), tick(20), scrollPos("p0"),
     st("s", op("effect.target", {of: op("view.scrollSnapshot", {view: V()})})), st("b", op("view.lineBlockAtHeight", {view: V(), height: 1001}))],
    {scroll: $("p0"), snapshot: $("s"), blockAtScrollTop: $("b")})
  F("view.cm6.050", ["view.EditorView.scrollSnapshot.B1"], "s4.snapshotViewportEdge",
    [st("v", op("view.create", {config: {doc: lines(2000), parent: true, extensions: [tall(300), scroller()]}})), tick(50),
     op("view.scrollTo", {view: V(), top: 20000}), op("view.requestMeasure", {view: V()}), tick(20), st("vp", op("view.viewport", {view: V()})),
     st("vb", op("view.lineBlockAt", {view: V(), pos: op("item", {of: $("vp"), index: "from"})})), st("vt", op("item", {of: $("vb"), index: "top"})),
     op("view.scrollTo", {view: V(), top: op("add", {a: $("vt"), b: -100})}), scrollPos("pA"), st("sA", op("effect.target", {of: op("view.scrollSnapshot", {view: V()})})),
     op("view.scrollTo", {view: V(), top: op("add", {a: $("vt"), b: -300})}), scrollPos("pB"), st("sB", op("effect.target", {of: op("view.scrollSnapshot", {view: V()})})),
     op("view.scrollTo", {view: V(), top: op("add", {a: $("vt"), b: 100})}), scrollPos("pC"), st("sC", op("effect.target", {of: op("view.scrollSnapshot", {view: V()})}))],
    {viewport: $("vp"), firstViewportLine: $("vb"), scroll100Above: $("pA"), snapshot100Above: $("sA"), scroll300Above: $("pB"), snapshot300Above: $("sB"),
     scroll100Below: $("pC"), snapshot100Below: $("sC")})
  F("view.cm6.049", ["view.EditorView.measure.B16"], "s4.marginClamp",
    [st("v", op("view.create", {config: {doc: lines(500), parent: true, extensions: [tall(200), scroller()]}})), tick(50),
     ...[5000, 200, 100, -5000, -200].flatMap((m, i) => [dispatch([rec({effects: sIV(400, {y: "start", yMargin: m})})]), tick(50), scrollPos("p" + i)])],
    {yMargin5000: $("p0"), yMargin200: $("p1"), yMargin100: $("p2"), yMarginMinus5000: $("p3"), yMarginMinus200: $("p4")}, {note: "the scroller's offsetHeight is 200"})
  for (const margins of [false, true])
    F("view.cm6.074", ["view.EditorView^scrollMargins.B1"], "s4.marginsWindow",
      [st("v", op("view.create", {config: {doc: lines(500), parent: true, extensions: margins ? [op("ext.scrollMargins", {margins: {top: 40}})] : []}})), tick(50),
       st("parentIsEditor", internal("scrollParentIsEditor")), dispatch([rec({effects: sIV(400, {y: "start"})})]), tick(50), st("w", op("page.windowScroll"))],
      {scrollParentIsEditorDiv: $("parentIsEditor"), windowScrollY: $("w")}, {note: margins ? "scroll margin top 40, no scroll parent" : "no scroll margin, no scroll parent"})
  F("view.cm6.049", ["view.EditorView.measure.B16"], "s4.widgetTarget",
    [st("v", op("view.create", {config: {doc: lines(500), parent: true, extensions: [tall(200), scroller(), op("ext.decoSet", {facet: "decorations", blocks: [[600, 50]], replaces: [[400, 410]]})]}})), tick(50),
     ...[600, 405, 400, 410].flatMap((pos, i) => [dispatch([rec({effects: sIV(pos, {y: "start"})})]), tick(50), scrollPos("p" + i), st("c" + i, op("view.coordsAtPos", {view: V(), pos}))])],
    {blockWidget: [$("p0"), $("c0")], insideReplace: [$("p1"), $("c1")], replaceStart: [$("p2"), $("c2")], replaceEnd: [$("p3"), $("c3")]})
  for (const scale of [1, 2])
    F("view.cm6.049", ["view.EditorView.measure.B16"], "s4.visualViewport",
      [st("v", op("view.create", {config: {doc: lines(500), parent: true, extensions: [tall(400), scroller()]}})), tick(50),
       ...(scale > 1 ? [op("page.visualViewport", {scale})] : []), st("vv0", op("page.visualViewportState")),
       dispatch([rec({effects: sIV(800)})]), tick(50), scrollPos("p1"), st("vv1", op("page.visualViewportState")), st("w", op("page.windowScroll"))],
      {visualViewportBefore: $("vv0"), scroll: $("p1"), visualViewportAfter: $("vv1"), windowScrollY: $("w")}, {note: `visual viewport scale ${scale}`})

  // ===== scrollRectIntoView's walk (dom.ts:141-238)
  const walk = (name: string, a: any, behaviors = ["view.scrollRectIntoView.B8"], extra: any = {}) =>
    F("view.cm6.049", behaviors, "s4.walk." + name, [st("r", op("dom.scrollWalk", {side: 1, x: "nearest", y: "nearest", ...a}))], {result: $("r")}, extra)
  walk("shadow", {setup: "shadow", at: [0, 800]})
  walk("slot", {setup: "slot", at: [0, 800]})
  walk("nested", {setup: "nested", at: [0, 800]}, ["view.scrollRectIntoView.B8", "view.scrollRectIntoView.B9"])
  walk("nestedMarginInner", {setup: "nested", at: [0, 800], margins: [{bottom: 100, elt: "inner"}]}, ["view.scrollRectIntoView.B9"])
  walk("nestedMarginBody", {setup: "nested", at: [0, 800], margins: [{bottom: 100, elt: "body"}]}, ["view.scrollRectIntoView.B9"])
  walk("window", {setup: "window", at: [0, 2000]})
  walk("windowStart", {setup: "window", at: [0, 2000], y: "start"})
  walk("outsideBody", {setup: "outsideBody", at: [0, 800]})
  walk("foreignDoc", {setup: "foreignDoc", at: [0, 800]})
  for (const scale of [2, 1.004, 0.5]) walk("scaled", {setup: "scaled", scale, at: [0, 800]}, ["view.scrollRectIntoView.B7"], {note: `scale ${scale}`})
  // a full move turns the strategy to nearest for the containers outside (dom.ts:223-224); a clamped move keeps it
  walk("nestedStart", {setup: "nested", at: [0, 800], y: "start"}, ["view.scrollRectIntoView.B9"])
  walk("nestedStartClamped", {setup: "nested", at: [0, 950], y: "start"}, ["view.scrollRectIntoView.B9"])

  // ===== astral inputs for behaviors whose fixtures became positional with p.passed (text classes)
  F("view.cm6.014", ["view.EditorView.docViewUpdate.B1", "view.EditorView.update.B18", "view.EditorView.measure.B13"], "s4.docViewUpdateAstral",
    [newLog(), st("p", op("plugin.define", {log: $("log"), name: "p", docViewUpdate: "log", update: "silent"})),
     st("v", op("view.create", {config: {doc: "a" + AST, parent: true, extensions: [$("p")]}})), tick(50), mark("log", "-- mounted"),
     dispatch([{changes: {from: 1, insert: AST}}]), mark("log", "-- astral inserted"), dispatch([{selection: {anchor: 5}}]), mark("log", "-- selection only"),
     tick(50), mark("log", "-- frame"), st("log2", copy("log"))],
    {log: $("log2")}, {variant: "astral"})
  F("view.cm6.017", ["view.EditorView.measure.B13", "view.EditorView.measure.B15"], "s4.measureRoundAstral",
    [newLog(), st("p", op("plugin.define", {log: $("log"), name: "p", docViewUpdate: "log"})),
     st("v", op("view.create", {config: {doc: lines(2000, "a" + AST), parent: true, extensions: [tall(300), scroller(), $("p"), listener("L", ["tr", "flags"])]}})), tick(50),
     mark("log", "-- scroll, frame"), op("view.scrollTo", {view: V(), top: 20000}), op("view.requestMeasure", {view: V()}), tick(20), st("log2", copy("log"))],
    {log: $("log2")}, {variant: "astral"})
  F("view.cm6.017", ["view.EditorView.requestMeasure.B2", "view.EditorView.requestMeasure.B3", "view.EditorView.requestMeasure.B4",
                     "view.EditorView.requestMeasure.B5", "view.EditorView.measure.B14"], "s4.requestMeasureAstral",
    [newLog(), st("v", op("view.create", {config: {doc: lines(20, AST + "b"), parent: true}})), tick(50),
     st("r1", op("measure.make", {log: $("log"), name: "r1", read: "viewport", write: "log"})),
     op("view.requestMeasure", {view: V(), request: $("r1")}), op("view.requestMeasure", {view: V(), request: $("r1")}), op("view.requestMeasure", {view: V()}),
     op("view.requestMeasure", {view: V(), request: op("measure.make", {log: $("log"), name: "k-first", read: "log", write: "log", key: "k"})}),
     op("view.requestMeasure", {view: V(), request: op("measure.make", {log: $("log"), name: "plain", read: "viewport", write: "log"})}),
     op("view.requestMeasure", {view: V(), request: op("measure.make", {log: $("log"), name: "k-second", read: "viewport", write: "log", key: "k"})}),
     ms_("queued"), tick(50), ms_("after"), st("log2", copy("log"))],
    {queued: $("queued"), after: $("after"), log: $("log2")}, {variant: "astral"})
  F("view.cm6.014", ["view.EditorView.update.B16"], "s4.themeChangeAstral",
    [st("comp", op("compartment.make")),
     st("v", op("view.create", {config: {doc: "a" + AST + "c", parent: true, extensions: [op("compartment.of", {comp: $("comp"), ext: lst([])})]}})), tick(50),
     st("m0", internal("mustMeasureContent")),
     dispatch([rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.theme", {spec: {".cm-line": {color: "red"}}})}), selection: {anchor: 3}})]),
     st("m1", internal("mustMeasureContent")), ms_("ms"), tick(50), st("m2", internal("mustMeasureContent")), st("sel", op("view.selection", {view: V()}))],
    {afterMount: $("m0"), afterTheme: $("m1"), measureState: $("ms"), afterFrame: $("m2"), selection: $("sel")}, {variant: "astral"})
  F("view.cm6.015", ["view.EditorView.setState.B3"], "s4.setStateAstral",
    [newLog(), st("p", op("plugin.define", {log: $("log"), name: "p", destroy: "log"})),
     st("v", op("view.create", {config: {doc: "a" + AST, parent: true, extensions: [$("p"), listener("L", ["tr", "doc", "head"])]}})), tick(50),
     op("view.requestMeasure", {view: V(), request: op("measure.make", {log: $("log"), name: "queued", read: "log", write: "log"})}), mark("log", "-- setState"),
     op("view.setState", {view: V(), state: op("state.create", {doc: AST + "b" + AST, selection: {anchor: 3}, extensions: [$("p"), listener("L2", ["tr", "doc", "head"])]})}),
     ms_("after"), mark("log", "-- frame"), tick(50), st("sel", op("view.selection", {view: V()})), st("log2", copy("log"))],
    {after: $("after"), selection: $("sel"), log: $("log2")}, {variant: "astral"})

  // the inner scroller fixed or sticky: the walk ends after it (dom.ts:151)
  for (const pos of ["fixed", "sticky"]) walk("nestedInner" + pos, {setup: "nested", at: [0, 800], innerPosition: pos}, ["view.scrollRectIntoView.B8"], {note: `inner scroller position ${pos}`})

  await b.close()
  console.log(`view gen-s4: ${n} fixtures`)
}
main().catch(e => { console.error(e); process.exit(1) })
