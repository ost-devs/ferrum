// S4 generator of chunk `gutter` (ferrum-view), the matcher's (docs/parity/ferrum-view/cards/spec-auditor.md "gutter
// matcher"): the fixtures that settle entries of docs/parity/ferrum-view/raw/gutter-blind.jsonl which gen.ts's fixtures
// do not cross, the coverage sites gutter.ts:213-215 and :347, and the astral fixtures of the behaviors the text
// classes flagged once fn.lineMarker and fn.gutterHandler hand their positions to `p.passed` (M114). It appends to
// docs/parity/ferrum-view/fixtures/gutter.jsonl after gen.ts's F0192 (fixtureWriter(path, false), ids from F0193);
// oracle/cm6/order.json runs it after gen.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/gutter/gen-s4.ts
// Each fixture is a program of interp.ts (its header documents every op), run in the page of tools/cm6/browser.ts
// (linux), each program in a fresh document and realm. Mouse points are data of the input, taken from the rectangles
// of cm6's own elements in runs of the same program that this generator does not record (`measure`); each such
// fixture's output repeats the rectangle it aimed at.
//
// Seed: 20261225 (rng of @harness/lib); the cases are fixed, no case draws from it. Count: the cases below, in order.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a block replace without a widget (nothing drawn for its block, standalone or as a part of a
//     composite line block), a dialog content without a form;
//   single element / many: one marker per line start over four lines, one span marker, 400,000 lines;
//   equal and duplicate elements, the same object reused: a selection moved inside its line (an equal gutterLineClass
//     set, no resync) against one moved to another line;
//   adjacent, overlapping, nested: markers at the starts of lines hidden by an inline and by a block replace, a marker
//     at the from of a widget block, a span inside a gutter element (the event's target nested);
//   boundaries: the viewport of a document past the height scaler's limit (7e6 px, viewstate.ts:58), line 2 taller
//     than the default, the content's top padding 20 px, the editor scaled by a CSS transform;
//   consumer and extreme values: a dark theme on custom panel containers, lineSeparator "\n" and "\r\n";
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral variants of each case whose output holds
//     positions; CRLF and lone CR under a lineSeparator;
//   100 times the typical size: the 400,000-line document.
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/gutter.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 193
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "gutter") ITEM[r.id] = r.item_id }
const V = (...xs: string[]) => xs.map(x => "view." + x)

// --- program builders (as gen.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => e.op == "map" ? {op: "let", value: e, as} : {...e, as}
const L = (as: string) => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590})
const rec = (o: any) => op("record", {of: o})
const take = (log = "log") => op("log.take", {of: $(log)})
const mount = (doc: any, extensions: any[], extra: any = {}, as = "v") => [st(as, op("view.mount", {doc, extensions, ...extra})), adv(100)]
const dispatch = (spec: any, view = "v") => op("view.dispatch", {view: $(view), spec})
const snap = (view = "v") => op("gutters.snap", {view: $(view)})
const col = (selector: string, view = "v") => op("gutters.column", {view: $(view), selector})
const blocks = (view = "v") => op("view.lineBlocks", {view: $(view)})
const MD = (id: string, cls?: string, log = "log") => op("marker.dom", {id, ...(cls ? {cls} : {}), log: $(log)})
const MC = (cls: string) => op("marker.class", {cls, log: $("log")})
const set = (...rs: any[][]) => op("markers.set", {of: rs})
const fnSet = (s: any) => op("fn.markers", {set: s})
const G = (config: any) => op("ext.gutter", {config: rec(config)})
const LN = () => op("ext.lineNumbers")
const find = (selector: string, index?: number, view = "v") => op("dom.find", {view: $(view), selector, ...(index !== undefined ? {index} : {})})
const press = (x: number, y: number, type = "mousePressed") => op("input.mouse", {type, x, y, button: "left", clickCount: 1})
const key = (k: "Enter" | "Escape") => k == "Enter" ? op("input.key", {key: "Enter", code: "Enter", keyCode: 13, text: "\r"})
  : op("input.key", {key: "Escape", code: "Escape", keyCode: 27})

// --- documents: line i (1-based) of n lines joined by "\n", and the UTF-16 start and length of each line
type Variant = {name: string, line: (i: number) => string}
const VARIANTS: Record<string, Variant> = {
  ascii: {name: "ascii", line: i => "l" + i},
  astral: {name: "astral", line: i => "\u{1D400}" + i},
}
const docOf = (v: Variant, n: number) => {
  const lines = Array.from({length: n}, (_, i) => v.line(i + 1)), starts: number[] = []
  let pos = 0
  for (const l of lines) { starts.push(pos); pos += l.length + 1 }
  return {doc: lines.join("\n"), starts, lens: lines.map(l => l.length)}
}

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "gutter"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let next = FIRST_ID
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-s4: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine}
    write(ITEM[behaviors[0]], behaviors, input, b.run(input), "F" + String(next++).padStart(4, "0"))
  }
  const measure = async (steps: any[], out: any) => {
    const r: any = await b.run({steps, out})
    if (!r || !("ok" in r)) throw new Error("gen-s4: measure failed: " + JSON.stringify(r))
    return r.ok
  }

  // G.triggers.*.astral: gen.ts's G.triggers cases over an astral document, the lineMarker calls recorded (M114)
  {
    const {doc, starts} = docOf(VARIANTS.astral, 3)
    F(V("gutterView.updateGutters.B1", "SingleGutterView.update.B2", "GutterConfig.lineMarkerChange.B1", "defaults.B1"), "G.triggers.noLmc.astral",
      [L("calls"), ...mount(doc, [G({lineMarker: op("fn.lineMarker", {log: $("calls"), result: "none"})})]), st("c0", take("calls")),
       dispatch({selection: {anchor: starts[1]}}), st("c1", take("calls")),
       dispatch({changes: {from: 0, insert: "q"}}), st("c2", take("calls")),
       dispatch(rec({effects: op("effect.unit")})), st("c3", take("calls"))],
      {initial: $("c0"), selNoLmc: $("c1"), docChange: $("c2"), effectOnly: $("c3")}, {variant: "astral"})
    F(V("SingleGutterView.update.B2", "GutterConfig.lineMarkerChange.B1"), "G.triggers.lmc.astral",
      [L("calls"), L("lmc"), ...mount(doc, [G({lineMarker: op("fn.lineMarker", {log: $("calls"), result: "none"}),
        lineMarkerChange: op("fn.lineMarkerChange", {log: $("lmc"), answer: "selectionSet"})})]),
       st("x", take("calls")), st("x2", take("lmc")),
       dispatch({selection: {anchor: starts[2]}}), st("c1", take("calls")), st("q1", take("lmc")),
       dispatch(rec({effects: op("effect.unit")})), st("c2", take("calls")), st("q2", take("lmc")),
       dispatch({changes: {from: 0, insert: "q"}}), st("c3", take("calls")), st("q3", take("lmc"))],
      {initial: [$("x"), $("x2")], selLmcTrue: [$("c1"), $("q1")], effectLmcFalse: [$("c2"), $("q2")], docChange: [$("c3"), $("q3")]}, {variant: "astral"})
    F(V("SingleGutterView.update.B2", "GutterConfig.lineMarkerChange.B1"), "G.triggers.setChange.astral",
      [L("log"), L("calls"), L("lmc"), st("f", op("markerField.make", {init: op("markers.set", {of: []})})),
       ...mount(doc, [op("markerField.ext", {of: $("f")}), G({markers: op("fn.markers", {field: $("f")}), lineMarker: op("fn.lineMarker", {log: $("calls"), result: "none"}),
         lineMarkerChange: op("fn.lineMarkerChange", {log: $("lmc"), answer: false})})]), st("x", take("calls")), st("x2", take("lmc")),
       dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set([starts[1], MD("m")])})})), st("c1", take("calls")), st("q1", take("lmc")), st("s", snap())],
      {initial: [$("x"), $("x2")], calls: $("c1"), lmcCalls: $("q1"), snap: $("s")}, {variant: "astral"})
  }

  // G.lineClass.recompute: highlightActiveLineGutter after a selection inside its line, to another line, an effect,
  // and a document change before the cursor; the resyncs counted by lineMarker calls
  for (const vn of ["ascii", "astral"]) {
    const {doc, starts} = docOf(VARIANTS[vn], 3)
    F(V("activeLineGutterHighlighter.B1", "highlightActiveLineGutter.B1", "gutterView.updateGutters.B1"), "G.lineClass.recompute." + vn,
      [L("calls"), ...mount(doc, [LN(), op("ext.highlightActiveLineGutter"), G({class: "gc", lineMarker: op("fn.lineMarker", {log: $("calls"), result: "none"})})],
        {selection: {anchor: starts[1]}}),
       st("f0", op("view.lineClasses", {view: $("v")})), st("c0", take("calls")),
       dispatch({selection: {anchor: starts[1] + 1}}), st("f1", op("view.lineClasses", {view: $("v")})), st("c1", take("calls")),
       dispatch({selection: {anchor: starts[2]}}), st("f2", op("view.lineClasses", {view: $("v")})), st("c2", take("calls")),
       dispatch(rec({effects: op("effect.unit")})), st("f3", op("view.lineClasses", {view: $("v")})), st("c3", take("calls")),
       dispatch({changes: {from: 0, insert: "x\n"}}), st("f4", op("view.lineClasses", {view: $("v")})), st("c4", take("calls")), st("s4", col(".cm-lineNumbers"))],
      {initial: [$("f0"), $("c0")], sameLine: [$("f1"), $("c1")], otherLine: [$("f2"), $("c2")], effectOnly: [$("f3"), $("c3")],
       insertBefore: [$("f4"), $("c4"), $("s4")]}, {variant: VARIANTS[vn].name})
  }

  // G.replace: markers at the starts of lines hidden by an inline replace, at a widget block (a block replace over whole
  // lines, gutter.ts:213-214) and at a block replace without a widget (gutter.ts:213, its widget null)
  for (const vn of ["ascii", "astral"]) {
    const {doc, starts, lens} = docOf(VARIANTS[vn], 4)
    const marks = set(...starts.map((s, i) => [s, MC("m" + (i + 1))]))
    const gut = (extra: any) => G({class: "gm", markers: fnSet(marks), lineMarker: op("fn.lineMarker", {log: $("calls"), result: "none"}),
      widgetMarker: op("fn.widgetMarker", {log: $("wcalls")}), ...extra})
    const cases: [string, any][] = [
      ["inline", {inline: [[starts[0] + 1, starts[2] + 1]]}],
      ["wholeLines", {replaces: [[starts[1], starts[2] + lens[2], "R", 20]]}],
      ["bare", {bare: [[starts[1], starts[2] + lens[2]]]}],
    ]
    for (const [nm, deco] of cases) {
      F(nm == "inline" ? V("lineNumberGutter.B2", "advanceCursor.B1", "UpdateContext.line.B1")
        : V("gutterView.syncGutters.B5", "advanceCursor.B1", "UpdateContext.widget.B1", "lineNumberGutter.B2"), "G.replace." + nm + "." + vn,
        [L("log"), L("calls"), L("wcalls"), ...mount(doc, [op("ext.blocks", deco), LN(), gut({}),
          op("ext.gutterWidgetClass", {fn: op("fn.widgetClass", {cls: "wc"})})]),
         st("s", snap()), st("b", blocks()), st("c", take("calls")), st("w", take("wcalls"))],
        {snap: $("s"), blocks: $("b"), lineMarkerCalls: $("c"), widgetMarkerCalls: $("w")}, {variant: VARIANTS[vn].name})
    }
  }

  // G.text.lineSeparator: line numbers and the active line when the state's lineSeparator is set
  for (const [sep, doc, anchor] of [["\n", "a\r\nb\rc\nd", 5], ["\r\n", "a\r\nb\nc\rd", 5]] as [string, string, number][]) {
    F(V("lineNumberGutter.B2", "activeLineGutterHighlighter.B1"), "G.text.lineSeparator." + (sep == "\n" ? "lf" : "crlf"),
      [...mount(doc, [op("ext.lineSeparator", {sep}), LN(), op("ext.highlightActiveLineGutter")], {selection: {anchor}}),
       st("s", snap()), st("f", op("view.lineClasses", {view: $("v")})), st("b", blocks()), st("d", op("view.doc", {view: $("v")}))],
      {snap: $("s"), lineClasses: $("f"), blocks: $("b"), doc: $("d")}, {variant: sep == "\n" ? "CRLF and lone CR" : "LF and lone CR"})
  }

  // G.lineHeight: line 2 taller than the default (a theme pads it), a gutter with a marker on line 3 only
  F(V("UpdateContext.addElement.B1", "GutterElement.update.B1"), "G.lineHeight",
    [L("log"), ...mount("l1\nl2\nl3\nl4", [op("ext.theme", {spec: {"& .cm-line:nth-child(2)": {paddingTop: "10px"}}}), LN(), G({class: "gm", markers: fnSet(set([6, MC("m")]))})]),
     st("s", snap()), st("b", blocks())], {snap: $("s"), blocks: $("b")})

  // G.padding: the content's top padding 20 px
  F(V("UpdateContext.constructor.B1", "UpdateContext.addElement.B1"), "G.padding",
    [L("log"), ...mount("l1\nl2\nl3", [op("ext.theme", {spec: {".cm-content": {paddingTop: "20px"}}}), LN(), G({class: "gm", markers: fnSet(set([3, MC("m")]))})]),
     st("s", snap()), st("b", blocks()), st("t", op("view.documentTop", {view: $("v")}))], {snap: $("s"), blocks: $("b"), documentTop: $("t")})

  // G.scale: the editor scaled by a CSS transform (view.scaleY), then a document change (min-height rewritten)
  F(V("gutterView.constructor.B1", "UpdateContext.addElement.B1", "gutterView.update.B2"), "G.scale",
    [...mount("l1\nl2\nl3", [op("ext.theme", {spec: {"&": {transform: "scale(0.5)", transformOrigin: "0 0"}}}), LN()]),
     st("sc", op("view.scale", {view: $("v")})), st("s", snap()), st("b", blocks()), st("h", op("view.contentHeight", {view: $("v")})),
     dispatch({changes: {from: 8, insert: "\nl4"}}), adv(100),
     st("sc2", op("view.scale", {view: $("v")})), st("m2", op("gutters.minHeight", {view: $("v")})), st("h2", op("view.contentHeight", {view: $("v")})), st("c2", col(".cm-lineNumbers"))],
    {scale: $("sc"), snap: $("s"), blocks: $("b"), contentHeight: $("h"), grown: {scale: $("sc2"), minHeight: $("m2"), contentHeight: $("h2"), column: $("c2")}})

  // G.handlers.nested: an event whose target is a marker's <span> inside a gutter element (gutter.ts:346-349), and one on
  // the column below its last element (the event's clientY)
  for (const vn of ["ascii", "astral"]) {
    const {doc, starts} = docOf(VARIANTS[vn], 3)
    const setup = [L("log"), L("hl"), L("ev"), op("page.listen", {log: $("ev"), type: "mousedown"}),
      ...mount(doc, [op("ext.theme", {spec: {".gh": {width: "30px"}}}), G({class: "gh", markers: fnSet(set([starts[1], MD("M")])),
        domEventHandlers: rec({mousedown: op("fn.gutterHandler", {log: $("hl"), name: "down", returns: true})})})])]
    const m = await measure([...setup, st("sp", op("dom.rect", {of: find(".gh .cm-gutterElement span")})), st("c", op("dom.rect", {of: find(".gh")})),
      st("e", op("dom.rect", {of: find(".gh .cm-gutterElement")}))], {sp: $("sp"), c: $("c"), e: $("e")})
    const [xs, ys] = [Math.round((m.sp.left + m.sp.right) / 2), Math.round((m.sp.top + m.sp.bottom) / 2)]
    const [xc, yc] = [Math.round((m.c.left + m.c.right) / 2), Math.round(m.e.bottom + 12)]
    F(V("SingleGutterView.constructor.B2"), "G.handlers.nested." + vn,
      [...setup, st("sp", op("dom.rect", {of: find(".gh .cm-gutterElement span")})), st("e", op("dom.rect", {of: find(".gh .cm-gutterElement")})),
       st("c", op("dom.rect", {of: find(".gh")})),
       press(xs, ys), press(xs, ys, "mouseReleased"), press(xc, yc), press(xc, yc, "mouseReleased"),
       st("h", take("hl")), st("ev2", take("ev")), st("s", snap())],
      {span: $("sp"), element: $("e"), column: $("c"), calls: $("h"), events: $("ev2"), snap: $("s")},
      {variant: VARIANTS[vn].name, aim: "the middle of the marker's span on line 2, then the column's horizontal middle 12 px below its only element"})
  }

  // G.viewport.huge: 400,000 lines, past the height scaler's limit; the viewport after scrolling to 4,000,000 px
  F(V("gutterView.syncGutters.B1", "UpdateContext.addElement.B1"), "G.viewport.huge",
    [...mount(op("lines", {count: 400000, text: "x"}), [op("ext.theme", {spec: {"&": {height: "200px"}}}), LN()]),
     st("vp0", op("view.viewport", {view: $("v")})), st("m0", op("gutters.minHeight", {view: $("v")})), st("h0", op("view.contentHeight", {view: $("v")})),
     op("view.scrollTop", {view: $("v"), top: 4000000}), idle(), adv(100),
     st("vp1", op("view.viewport", {view: $("v")})), st("b1", blocks()), st("c1", col(".cm-lineNumbers")), st("t1", op("view.documentTop", {view: $("v")}))],
    {top: {viewport: $("vp0"), minHeight: $("m0"), contentHeight: $("h0")}, scrolled: {viewport: $("vp1"), blocks: $("b1"), lineNumbers: $("c1"), documentTop: $("t1")}})

  // P.container.dark: a dark theme added to and removed from an editor whose panel groups sit in custom containers
  {
    const steps = [L("log"), st("cT", op("panel.ctor", {name: "T1", log: $("log"), top: true})), st("cB", op("panel.ctor", {name: "B1", log: $("log")})),
      st("ot", op("page.container", {cls: "outer-top"})), st("ob", op("page.container", {cls: "outer-bot own"})), st("theme", op("compartment.make")),
      ...mount("a\nb", [op("ext.panels", {config: rec({topContainer: $("ot"), bottomContainer: $("ob")})}), op("compartment.of", {comp: $("theme"), ext: op("list", {of: []})}),
        op("ext.showPanel", {ctor: $("cT")}), op("ext.showPanel", {ctor: $("cB")})]),
      st("t0", op("dom.className", {of: $("ot")})), st("b0", op("dom.className", {of: $("ob")})), st("h0", op("view.themeClasses", {view: $("v")})),
      dispatch(rec({effects: op("effect.reconfigure", {comp: $("theme"), ext: op("ext.theme", {spec: {".x": {color: "red"}}, dark: true})})})),
      st("t1", op("dom.className", {of: $("ot")})), st("b1", op("dom.className", {of: $("ob")})), st("h1", op("view.themeClasses", {view: $("v")})),
      dispatch(rec({effects: op("effect.reconfigure", {comp: $("theme"), ext: op("list", {of: []})})})),
      st("t2", op("dom.className", {of: $("ot")})), st("b2", op("dom.className", {of: $("ob")})), st("h2", op("view.themeClasses", {view: $("v")})), st("l", take())]
    F(V("PanelGroup.syncClasses.B1", "panelPlugin.update.B2"), "P.container.dark", steps,
      {light: [$("t0"), $("b0"), $("h0")], dark: [$("t1"), $("b1"), $("h1")], lightAgain: [$("t2"), $("b2"), $("h2")], log: $("l")})
  }

  // D.content.noForm: content holding an input and no form: Enter and Escape in the input resolve nothing
  F(V("createDialog.B5", "createDialog.B1", "createDialog.B7"), "D.content.noForm",
    [L("tx"), ...mount("a\nb", [op("ext.txLog", {log: $("tx")})]), st("d", op("showDialog", {view: $("v"), config: rec({content: op("fn.dialogContent", {mode: "noForm"}), focus: true})})),
     st("w", op("dialog.watch", {of: $("d")})), st("h0", op("dialogs.html", {view: $("v")})), st("a0", op("page.active")), st("t0", take("tx")),
     key("Enter"), idle(), st("w1", op("dialog.state", {of: $("w")})), st("t1", take("tx")),
     key("Escape"), idle(), st("w2", op("dialog.state", {of: $("w")})), st("t2", take("tx")), st("h2", op("dialogs.html", {view: $("v")}))],
    {dom: $("h0"), active: $("a0"), txs: $("t0"), afterEnter: [$("w1"), $("t1")], afterEscape: [$("w2"), $("t2"), $("h2")]})

  // G.lineHeight.astral: G.lineHeight over an astral document, the marker at line 3's start (UTF-16 8)
  {
    const {doc, starts} = docOf(VARIANTS.astral, 4)
    F(V("UpdateContext.addElement.B1", "GutterElement.update.B1"), "G.lineHeight.astral",
      [L("log"), ...mount(doc, [op("ext.theme", {spec: {"& .cm-line:nth-child(2)": {paddingTop: "10px"}}}), LN(), G({class: "gm", markers: fnSet(set([starts[2], MC("m")]))})]),
       st("s", snap()), st("b", blocks())], {snap: $("s"), blocks: $("b")}, {variant: "astral"})
  }

  // G.composite.bare: a block replace without a widget from inside line 1 to inside line 3, which makes a composite line
  // block with a Range-type part that has no widget (gutter.ts:206: that part gets nothing); a gutter with
  // renderEmptyElements and a widgetMarker that logs its calls
  for (const vn of ["ascii", "astral"]) {
    const {doc, starts, lens} = docOf(VARIANTS[vn], 4)
    const from = starts[0] + lens[0] - 1, to = starts[2] + lens[2] - 1
    F(V("gutterView.syncGutters.B4"), "G.composite.bare." + vn,
      [L("log"), ...mount(doc, [op("ext.blocks", {bare: [[from, to]]}), LN(),
        G({class: "gm", renderEmptyElements: true, widgetMarker: op("fn.widgetMarker", {log: $("log")})})]),
       st("b", blocks()), st("s", snap()), st("w", take())], {blocks: $("b"), snap: $("s"), widgetMarkerCalls: $("w")}, {variant: VARIANTS[vn].name})
  }

  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
