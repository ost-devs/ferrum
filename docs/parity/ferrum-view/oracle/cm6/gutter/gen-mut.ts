// S4 survivors generator of chunk `gutter` (ferrum-view) (docs/parity/ferrum-view/cards/spec-auditor.md "gutter,
// survivors"): the fixtures that kill T8's mutants of docs/parity/ferrum-view/raw/gutter-mutants.jsonl which no earlier
// fixture told apart. Each case names, in its comment, the mutant rows it kills. It appends to
// docs/parity/ferrum-view/fixtures/gutter.jsonl after gen-fix.ts's F0226 (fixtureWriter(path, false), ids from F0227);
// oracle/cm6/order.json runs it after gen-fix.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/gutter/gen-mut.ts
// Each fixture is a program of interp.ts (its header documents every op; this run added marker.detaching,
// marker.attached, fn.throwing, ext.drawSelection, effect.carry, effect.value, dom.setClass and fn.dialogContent's
// modes "twoFields" and "foreign"), run in the page of tools/cm6/browser.ts (linux), each program in a fresh document
// and realm. Mouse
// points are data of the input, taken from the rectangles of cm6's own elements in runs of the same program that this
// generator does not record (`measure`); each such fixture's output repeats the rectangle it aimed at.
//
// Seed: 20261226 (rng of @harness/lib); the cases are fixed, no case draws from it. Count: the cases below, in order
// (24 fixtures).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a configuration with no after-side gutter (no after-container) at a fixed flip and at destroy; a
//     panel with no hooks; a panels() config with no container after one with a container;
//   single element / many: one marker; two after-side gutters; two lineNumbers handler maps; two dialog fields' worth
//     of inputs in one form;
//   equal and duplicate elements, the same object reused: two markers equal by eq that are different objects; an
//     effect of another type carrying a dialog's own constructor; markers of two classes whose eq answers true across;
//   adjacent, overlapping, nested: a marker's element taller than its line, over the next two lines; a marker element
//     that removes itself from the column while the event is dispatched; layers appended to the scroller after the
//     after-container;
//   boundaries: a viewport jump of a 300-line document to its end (a detaching sync); a replacement inside a line
//     (no height, viewport or line-count change);
//   consumer and extreme values: an element of a foreign namespace as the dialog's focus target; a crashed plugin
//     (panel plugin, gutter plugin) read by getDialog and coveredMargins;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ascii and astral variants of each case whose output holds
//     positions of a document;
//   100 times the typical size: not applicable (gen-s4.ts's G.viewport.huge holds the large document).
import {openBrowser} from "@harness/browser"
import {fixtureWriter} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/gutter.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 227
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "gutter") ITEM[r.id] = r.item_id }
const V = (...xs: string[]) => xs.map(x => "view." + x)

// --- program builders (as gen-s4.ts)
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
const kids = (view = "v") => op("scroll.kids", {view: $(view)})
const MD = (id: string, log = "log") => op("marker.dom", {id, log: $(log)})
const set = (...rs: any[][]) => op("markers.set", {of: rs})
const fnSet = (s: any) => op("fn.markers", {set: s})
const G = (config: any) => op("ext.gutter", {config: rec(config)})
const sink = () => op("ext.exceptionSink", {log: $("sink")})
const find = (selector: string, index?: number, view = "v") => op("dom.find", {view: $(view), selector, ...(index !== undefined ? {index} : {})})
const press = (x: number, y: number, type = "mousePressed") => op("input.mouse", {type, x, y, button: "left", clickCount: 1})
const key = (k: "Enter") => op("input.key", {key: "Enter", code: "Enter", keyCode: 13, text: "\r"})
const pc = (name: string, extra: any = {}) => st("c" + name, op("panel.ctor", {name, log: $("log"), ...extra}))
const layout = (view = "v") => op("panels.layout", {view: $(view)})
const html = () => op("dialogs.html", {view: $("v")})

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
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-mut: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine}
    write(ITEM[behaviors[0]], behaviors, input, b.run(input), "F" + String(next++).padStart(4, "0"))
  }
  const measure = async (steps: any[], out: any) => {
    const r: any = await b.run({steps, out})
    if (!r || !("ok" in r)) throw new Error("gen-mut: measure failed: " + JSON.stringify(r))
    return r.ok
  }

  // ===== dialog.ts
  // D.getDialog.crashed (row 13, dialog.ts:72): the panel plugin crashed at its creation (a constructor that throws), then
  // a dialog is opened: the dialog field holds its constructor, getPanel finds no panel, and getDialog gives null
  F(V("getDialog.B1"), "D.getDialog.crashed",
    [L("log"), L("sink"), st("bad", op("panel.throwing", {message: "bad panel"})), ...mount("a\nb", [sink(), op("ext.showPanel", {ctor: $("bad")})]),
     st("d", op("showDialog", {view: $("v"), config: rec({label: "hi", class: "x"})})),
     st("g", op("capture", {do: op("getDialog", {view: $("v"), className: "x"})})), st("h", html()), st("s", take("sink"))],
    {getDialog: $("g"), dom: $("h"), sink: $("s")})

  // D.field.otherEffect (row 18, dialog.ts:82): an effect of another type carrying the dialog's own constructor (the
  // close effect's value) leaves the dialog open; the close effect then closes it
  F(V("dialogField.B1"), "D.field.otherEffect",
    [L("tx"), ...mount("a\nb", [op("ext.txLog", {log: $("tx")})]), st("d", op("showDialog", {view: $("v"), config: rec({label: "one", class: "x"})})),
     st("w", op("dialog.watch", {of: $("d")})),
     dispatch(rec({effects: op("effect.carry", {value: op("effect.value", {of: op("dialog.close", {of: $("d")})})})})), idle(),
     st("g1", op("getDialog", {view: $("v"), className: "x"})), st("h1", html()), st("w1", op("dialog.state", {of: $("w")})),
     dispatch(rec({effects: op("dialog.close", {of: $("d")})})), idle(),
     st("g2", op("getDialog", {view: $("v"), className: "x"})), st("w2", op("dialog.state", {of: $("w")})), st("t", take("tx"))],
    {afterOther: {getDialog: $("g1"), dom: $("h1"), result: $("w1")}, afterClose: {getDialog: $("g2"), result: $("w2")}, txs: $("t")})

  // D.enter.twoFields (row 42, dialog.ts:115): Enter in a form of two inputs and no button, where the browser makes no
  // implicit submission: the dialog's keydown handler prevents the default and resolves with the form
  F(V("createDialog.B5"), "D.enter.twoFields",
    [L("ev"), op("page.listen", {log: $("ev"), type: "keydown"}), ...mount("a\nb", []),
     st("d", op("showDialog", {view: $("v"), config: rec({content: op("fn.dialogContent", {mode: "twoFields"}), focus: true})})),
     st("w", op("dialog.watch", {of: $("d")})), st("a0", op("page.active")), key("Enter"), idle(),
     st("w1", op("dialog.state", {of: $("w")})), st("e", take("ev")), st("h", html())],
    {active: $("a0"), result: $("w1"), keydown: $("e"), dom: $("h")})

  // D.focus.foreign (row 57, dialog.ts:148): the focus target is an element of a foreign namespace, which has neither
  // select nor focus: mount moves no focus and throws nothing
  F(V("createDialog.B7"), "D.focus.foreign",
    [L("sink"), ...mount("a\nb", [sink()]),
     st("d", op("showDialog", {view: $("v"), config: rec({content: op("fn.dialogContent", {mode: "foreign"}), focus: ".fx"})})),
     st("h", html()), st("a", op("page.active")), st("s", take("sink"))],
    {dom: $("h"), active: $("a"), sink: $("s")})

  // ===== gutter.ts
  // G.compare.crossClass (row 62, gutter.ts:15): a class marker C "x" against a DOM marker of class "x": C's eq would say
  // true (it compares cls only), but the constructors differ, so compare is false and the element redraws
  F(V("GutterMarker.compare.B1", "sameMarkers.B1"), "G.compare.crossClass",
    [L("log"), st("c", op("marker.class", {cls: "x", log: $("log")})), st("dm", op("marker.dom", {id: "y", cls: "x", log: $("log")})),
     st("eqCD", op("marker.eq", {a: $("c"), b: $("dm")})), st("cmpCD", op("marker.compare", {a: $("c"), b: $("dm")})),
     st("f", op("markerField.make", {init: set([0, $("c")])})),
     ...mount("l1\nl2", [op("markerField.ext", {of: $("f")}), G({class: "gm", markers: op("fn.markers", {field: $("f")})})]), st("s0", snap()),
     dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set([0, $("dm")])})})), st("s1", snap()), st("l", take())],
    {eq: $("eqCD"), compare: $("cmpCD"), before: $("s0"), after: $("s1"), log: $("l")})

  // G.after.two (row 72, gutter.ts:155): two after-side gutters share one after-container
  F(V("gutterView.getDOMAfter.B1", "gutterView.constructor.B2"), "G.after.two",
    [L("log"), ...mount("l1\nl2", [G({class: "a1", side: "after", renderEmptyElements: true}), G({class: "a2", side: "after", renderEmptyElements: true})]),
     st("s", snap()), st("k", kids())], {snap: $("s"), scrollKids: $("k")})

  // G.unfix.noAfter (row 86, gutter.ts:183): gutters({fixed: false}) added by a reconfiguration to an editor whose gutters
  // are all before the content: the before-container's position becomes "", nothing fails
  F(V("gutterView.update.B3"), "G.unfix.noAfter",
    [L("log"), L("sink"), st("comp", op("compartment.make")),
     ...mount("l1\nl2", [sink(), op("compartment.of", {comp: $("comp"), ext: op("list", {of: []})}), G({class: "gb", renderEmptyElements: true})]),
     st("s0", snap()), dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("ext.gutters", {config: rec({fixed: false})})})})),
     st("s1", snap()), st("k", kids()), st("m", op("margins", {view: $("v")})), st("e", take("sink"))],
    {before: $("s0"), after: $("s1"), scrollKids: $("k"), margins: $("m"), sink: $("e")})

  // G.after.layers (rows 91, 115, gutter.ts:190, :218): drawSelection's layers are appended to the scroller after the
  // after-container; a sync without detach moves nothing, a detaching sync (the viewport jumps to the document's end)
  // puts the after-container back as the scroller's last child, after the layers
  {
    const doc = op("lines", {count: 300, text: "l"}), end = Array.from({length: 300}, (_, i) => "l" + (i + 1)).join("\n").length
    F(V("gutterView.syncGutters.B2"), "G.after.layers",
      [L("log"), ...mount(doc, [op("ext.theme", {spec: {"&": {height: "200px"}}}), G({class: "ga", side: "after", renderEmptyElements: true}), op("ext.drawSelection")]),
       st("k0", kids()), st("vp0", op("view.viewport", {view: $("v")})),
       dispatch({changes: {from: 1, to: 2, insert: "z"}}), adv(100), st("k1", kids()), st("vp1", op("view.viewport", {view: $("v")})),
       dispatch(rec({selection: rec({anchor: end}), scrollIntoView: true})), adv(100), adv(100),
       st("k2", kids()), st("vp2", op("view.viewport", {view: $("v")}))],
      {mounted: {scrollKids: $("k0"), viewport: $("vp0")}, edited: {scrollKids: $("k1"), viewport: $("vp1")}, jumped: {scrollKids: $("k2"), viewport: $("vp2")}},
      {note: "line i is l followed by i (op lines); the selection goes to the document's end"})
  }

  // G.triggers.replace (row 124, gutter.ts:226): a replacement inside line 2 (no height, viewport or line-count change):
  // docChanged alone resyncs, every line's lineMarker is called again
  for (const vn of ["ascii", "astral"]) {
    const {doc, starts, lens} = docOf(VARIANTS[vn], 3)
    const at = starts[1] + lens[1] - 1
    F(V("gutterView.updateGutters.B1"), "G.triggers.replace." + vn,
      [L("calls"), ...mount(doc, [G({lineMarker: op("fn.lineMarker", {log: $("calls"), result: "none"})})]), st("c0", take("calls")),
       dispatch({changes: {from: at, to: at + 1, insert: "x"}}), adv(100), st("c1", take("calls")), st("d", op("view.doc", {view: $("v")}))],
      {initial: $("c0"), replaced: $("c1"), doc: $("d")}, {variant: vn})
  }

  // G.destroy.noAfter (row 140, gutter.ts:259): destroying an editor whose gutters are all before the content
  F(V("gutterView.destroy.B1"), "G.destroy.noAfter",
    [L("log"), L("sink"), ...mount("l1\nl2", [sink(), G({class: "gb", markers: fnSet(set([0, MD("m")]))})]), st("k0", kids()),
     op("view.destroy", {view: $("v")}), st("k1", kids()), st("l", take()), st("e", take("sink"))],
    {scrollKids: $("k0"), afterDestroy: $("k1"), log: $("l"), sink: $("e")})

  // G.margins.crashed (row 147, gutter.ts:264): a markers callback that throws crashes the gutter plugin at its creation;
  // its coveredMargins function then gives null
  F(V("gutterView.provide.B1"), "G.margins.crashed",
    [L("log"), L("sink"), ...mount("l1\nl2", [sink(), G({class: "gc", markers: op("fn.throwing", {message: "bad markers"})})]),
     st("m", op("capture", {do: op("margins", {view: $("v")})})), st("s", snap()), st("e", take("sink"))],
    {margins: $("m"), snap: $("s"), sink: $("e")})

  // G.handlers.overflow (rows 186, 189, gutter.ts:346-347): line 1's marker <span> is 60 px tall, over lines 2 and 3; a
  // press on the span 50 px below its top (in line 3's band) gives the line of the column's child that holds the span
  // (line 1), not the line under the pointer nor the line at the span's middle
  for (const vn of ["ascii", "astral"]) {
    const {doc, starts} = docOf(VARIANTS[vn], 4)
    const setup = [L("log"), L("hl"),
      ...mount(doc, [op("ext.theme", {spec: {".gh": {width: "30px"}, ".gh .cm-gutterElement span": {display: "inline-block", height: "60px", verticalAlign: "top"}}}),
        G({class: "gh", markers: fnSet(set([starts[0], MD("M")])),
          domEventHandlers: rec({mousedown: op("fn.gutterHandler", {log: $("hl"), name: "down", returns: true})})})])]
    const m = await measure([...setup, st("sp", op("dom.rect", {of: find(".gh .cm-gutterElement span")}))], {sp: $("sp")})
    const [x, y] = [Math.round((m.sp.left + m.sp.right) / 2), Math.round(m.sp.top + 50)]
    F(V("SingleGutterView.constructor.B2"), "G.handlers.overflow." + vn,
      [...setup, st("sp", op("dom.rect", {of: find(".gh .cm-gutterElement span")})), st("e", op("dom.rect", {of: find(".gh .cm-gutterElement")})),
       st("b", op("view.lineBlocks", {view: $("v")})), st("t", op("view.documentTop", {view: $("v")})),
       press(x, y), press(x, y, "mouseReleased"), st("h", take("hl"))],
      {span: $("sp"), element: $("e"), blocks: $("b"), documentTop: $("t"), calls: $("h")},
      {variant: vn, aim: "the marker span's horizontal middle, 50 px below its top"})
  }

  // G.handlers.detached (row 187, gutter.ts:346): the event's target, a marker <span> on line 2, removes itself in its own
  // listener before the column's runs: the target is no longer inside the column, so the event's clientY gives the line
  for (const vn of ["ascii", "astral"]) {
    const {doc, starts} = docOf(VARIANTS[vn], 3)
    const setup = [L("log"), L("hl"), L("err"), op("page.errors", {log: $("err")}),
      ...mount(doc, [op("ext.theme", {spec: {".gh": {width: "30px"}}}), G({class: "gh", markers: fnSet(set([starts[1], op("marker.detaching", {id: "D"})])),
        domEventHandlers: rec({mousedown: op("fn.gutterHandler", {log: $("hl"), name: "down", returns: true})})})])]
    const m = await measure([...setup, st("sp", op("dom.rect", {of: find(".gh .cm-gutterElement span")}))], {sp: $("sp")})
    const [x, y] = [Math.round((m.sp.left + m.sp.right) / 2), Math.round((m.sp.top + m.sp.bottom) / 2)]
    F(V("SingleGutterView.constructor.B2"), "G.handlers.detached." + vn,
      [...setup, st("sp", op("dom.rect", {of: find(".gh .cm-gutterElement span")})), st("b", op("view.lineBlocks", {view: $("v")})),
       press(x, y), press(x, y, "mouseReleased"), st("h", take("hl")), st("er", take("err")), st("s", snap())],
      {span: $("sp"), blocks: $("b"), calls: $("h"), errors: $("er"), snap: $("s")},
      {variant: vn, aim: "the middle of the marker span on line 2"})
  }

  // G.markers.eqKeep (rows 211, 234, 238, gutter.ts:401, :442, :443): line 1's marker is replaced, with a document change,
  // by another object equal to it by eq (same id, logging elsewhere): the element keeps the marker object it drew, so
  // when the line's marker goes away, destroy is called on the first object
  F(V("GutterElement.update.B1", "sameMarkers.B1"), "G.markers.eqKeep",
    [L("log"), L("l1"), L("l2"), st("f", op("markerField.make", {init: set([0, MD("a", "l1")])})),
     ...mount("l1\nl2", [op("markerField.ext", {of: $("f")}), G({class: "gm", markers: op("fn.markers", {field: $("f")})})]),
     st("a0", take("l1")),
     dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set([0, MD("a", "l2")])}), changes: rec({from: 4, to: 5, insert: "x"})})),
     st("a1", take("l1")), st("b1", take("l2")), st("s1", snap()),
     dispatch(rec({effects: op("markerField.effect", {of: $("f"), set: set()})})),
     st("a2", take("l1")), st("b2", take("l2")), st("s2", snap())],
    {mounted: $("a0"), replaced: {first: $("a1"), second: $("b1"), snap: $("s1")}, removed: {first: $("a2"), second: $("b2"), snap: $("s2")}})

  // G.lineNumbers.firstTrue (row 245, gutter.ts:468): two lineNumbers configs handle mousedown; the first returns true,
  // so the second is not called and the event's default is prevented
  for (const vn of ["ascii", "astral"]) {
    const {doc} = docOf(VARIANTS[vn], 3)
    const setup = [L("hl"), L("ev"), op("page.listen", {log: $("ev"), type: "mousedown"}),
      ...mount(doc, [op("ext.lineNumbers", {config: rec({domEventHandlers: rec({mousedown: op("fn.gutterHandler", {log: $("hl"), name: "first", returns: true})})})}),
        op("ext.lineNumbers", {config: rec({domEventHandlers: rec({mousedown: op("fn.gutterHandler", {log: $("hl"), name: "second", returns: false})})})})])]
    const m = await measure([...setup, st("r", op("dom.rect", {of: find(".cm-lineNumbers .cm-gutterElement", 2)}))], {r: $("r")})
    const [x, y] = [Math.round((m.r.left + m.r.right) / 2), Math.round((m.r.top + m.r.bottom) / 2)]
    F(V("lineNumberConfig.combine.B1"), "G.lineNumbers.firstTrue." + vn,
      [...setup, st("r", op("dom.rect", {of: find(".cm-lineNumbers .cm-gutterElement", 2)})), press(x, y), press(x, y, "mouseReleased"),
       st("h", take("hl")), st("e", take("ev"))], {element: $("r"), calls: $("h"), events: $("e")},
      {variant: vn, aim: "the middle of line 2's element in the line-number column (its element 2: element 0 is the spacer)"})
  }

  // ===== panel.ts
  // P.combine.bottomFirst (row 263, panel.ts:19): panels({bottomContainer: ob}) then panels({}): the first truthy
  // bottomContainer is kept
  F(V("panelConfig.combine.B1"), "P.combine.bottomFirst",
    [L("log"), pc("B1"), st("ob", op("page.container", {cls: "outer-bot"})),
     ...mount("a", [op("ext.panels", {config: rec({bottomContainer: $("ob")})}), op("ext.panels", {config: rec({})}), op("ext.showPanel", {ctor: $("cB1")})]),
     st("o", op("page.layout", {of: $("ob")})), st("p", layout())], {container: $("o"), inEditor: $("p")})

  // P.mount.noHooks (row 271, panel.ts:74): a panel with no mount hook at the panel plugin's creation
  F(V("panelPlugin.constructor.B1"), "P.mount.noHooks",
    [L("log"), L("sink"), pc("B1", {noHooks: true}), ...mount("a", [sink(), op("ext.showPanel", {ctor: $("cB1")})]),
     st("p", layout()), st("l", take()), st("e", take("sink"))], {layout: $("p"), log: $("l"), sink: $("e")})

  // P.update.noHooks (row 290, panel.ts:115): a document change with the showPanel input unchanged and a panel with no
  // update hook beside one with hooks
  F(V("panelPlugin.update.B5"), "P.update.noHooks",
    [L("log"), L("sink"), pc("B1", {noHooks: true}), pc("B2"), ...mount("a", [sink(), op("ext.showPanel", {ctor: $("cB1")}), op("ext.showPanel", {ctor: $("cB2")})]),
     st("l0", take()), dispatch({changes: {from: 0, insert: "x"}}), st("p", layout()), st("l", take()), st("e", take("sink"))],
    {mounted: $("l0"), layout: $("p"), log: $("l"), sink: $("e")})

  // P.container.classTouched (row 330, panel.ts:184): the top container's class set by the page after the theme classes
  // were applied; an update with unchanged theme classes does not put them back
  F(V("PanelGroup.syncClasses.B1"), "P.container.classTouched",
    [L("log"), pc("T1", {top: true}), st("ot", op("page.container", {cls: "outer-top"})),
     ...mount("a", [op("ext.panels", {config: rec({topContainer: $("ot")})}), op("ext.showPanel", {ctor: $("cT1")})]),
     st("c0", op("dom.className", {of: $("ot")})), op("dom.setClass", {of: $("ot"), cls: "outer-top mine"}),
     dispatch({changes: {from: 0, insert: "x"}}), st("c1", op("dom.className", {of: $("ot")})), st("th", op("view.themeClasses", {view: $("v")}))],
    {applied: $("c0"), afterUpdate: $("c1"), themeClasses: $("th")})

  // G.detach.attached (rows 91, 93, gutter.ts:190, :192): markers whose toDOM reads whether the two containers are in the
  // editor's DOM, at line 2 and at line 300's start, in a before and an after gutter of a 300-line document: at the
  // mount (the constructor's sync runs before the before-container is inserted, gutter.ts:150-151), after a document
  // change (a sync without detach), and at the jump to the document's end (a detaching sync: both containers are out of
  // the DOM while line 300's markers are drawn)
  {
    const lines = Array.from({length: 300}, (_, i) => "l" + (i + 1)), end = lines.join("\n").length, last = end - lines[299].length
    const marks = (t: string) => op("fn.markers", {set: set([3, op("marker.attached", {id: t + "2", log: $("log")})], [last, op("marker.attached", {id: t + "300", log: $("log")})])})
    F(V("gutterView.syncGutters.B2"), "G.detach.attached",
      [L("log"), ...mount(op("lines", {count: 300, text: "l"}), [op("ext.theme", {spec: {"&": {height: "200px"}}}),
        G({class: "gb", markers: marks("b")}), G({class: "ga", side: "after", markers: marks("a")})]),
       st("l0", take()), dispatch({changes: {from: 1, to: 2, insert: "z"}}), adv(100), st("l1", take()),
       dispatch(rec({selection: rec({anchor: end}), scrollIntoView: true})), adv(100), adv(100), st("l2", take()), st("k", kids()),
       st("vp", op("view.viewport", {view: $("v")}))],
      {mounted: $("l0"), edited: $("l1"), jumped: $("l2"), scrollKids: $("k"), viewport: $("vp")},
      {note: "line i is l followed by i (op lines); markers at line 2 (3) and at line 300's start; the selection goes to the document's end"})
  }

  await b.close()
}
main().catch(e => { console.error(e); process.exit(1) })
