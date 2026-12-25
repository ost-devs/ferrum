// Generator of chunk `input` (ferrum-view), S4 matcher part 2 (docs/parity/ferrum-view/cards/spec-auditor.md "input
// matcher, part 2"): fixtures for the entries of docs/parity/ferrum-view/raw/input-blind.jsonl whose `cm6` lies in
// input.ts lines 336 to 870 (mouse selection, clipboard, drag and drop), and the dimensions of those items read in
// cursor.ts (groupAt) and in @codemirror/state, that the S2 fixtures (gen-2.ts) did not cross, and for the coverage
// sites of those lines that no fixture reached. It appends to docs/parity/ferrum-view/fixtures/input.jsonl after
// gen-s4.ts's F0903 (fixtureWriter(path, false), ids from F0904); oracle/cm6/order.json runs it after gen-s4.ts. Run
// from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-s4-2.ts
// Each fixture is a program of interp.ts (its header documents every op; this part's ops are under "S4 part 2"), run
// in the page of tools/cm6/browser.ts (linux), each program in a fresh document and realm (so lastLinewiseCopy, a
// module variable, starts null in each). Trusted presses, moves and releases (input.mouse) go to points of the page
// taken from cm6's own coordinates in a run of the same document that is not recorded (`measure`, as gen-2.ts does):
// they are pixels of the input, not expected values. Drag, drop and clipboard events are untrusted (event.fire), as in
// gen-2.ts.
//
// Seed: 20261229 (rng of @harness/lib; no case draws from it: every input is fixed). Count: 43 fixtures, F0904 to
// F0946: 18 per variant and one more (F0904..F0940), then section X (F0941..F0946). Sections: C (the gesture: a press that cannot focus the content, horizontal
// auto-scroll, triple and single clicks on block widgets, a triple click on a wrapped line, an add-range click outside
// every range, single clicks across a right-to-left run, a drag outside the text, atomic ranges changed during a
// gesture, language word characters) 10 per variant; D (drag and drop: the dragstart's modifiers, drops at the dragged
// range's edges, dropped lone CR and U+2028, files dropped during a drag from the editor, drops outside the text) 7 per
// variant; K (a line-wise copy of an empty line, then an empty paste) 1 per variant; E (an event from a widget's shadow
// root and a target moved into a fragment) 1; X (a triple click on a block widget replacing a line, 1 per variant;
// on variant astral-crlf only: CS.vertical, CS.gutter, W.pressInWidget, C.editableFalse) 6.
// Variants: a case whose output holds positions runs on the ASCII document and on variant "astral-crlf" (gen-2.ts's):
// the first character replaced by U+1D400 (two UTF-16 units) and every "\n" written "\r\n"; every position the case
// names at or after 1 moves one unit right, so it names the same character.
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: an empty paste after a line-wise copy of an empty line; atomic ranges reconfigured to none;
//   single element / many: one and two block widgets; two ranges and an add-range click outside both;
//   equal and duplicate elements: the same drop text at both edges of the dragged range;
//   adjacent, overlapping, nested: drops at the dragged range's start and end (touching it), a block widget before
//     a line and one after the last line;
//   unsorted input: a drag that goes right of the line, below the last line, then above the first line;
//   boundaries: the document's end (a block widget after the last line), a click at each side of a direction change;
//   consumer and extreme values: points far outside the text (x 500 and 2000, y -40 and 380), a pointer 20 px past the
//     scroller's right edge;
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: variant "astral-crlf" for every positional case, Hebrew in
//     C.bidiClick, dropped "a\rb" and "a\u2028b";
//   100 times the typical size: a 200-character line in a 600 px scroller (C.hscroll).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, rng} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const SEED = 20261229
rng(SEED)
const FIRST_ID = 904
const COUNT = 43
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as gen-2.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"})
const copy = (log = "log") => op("copy", {of: $(log)})
const mark = (text: string, log = "log") => op("array.push", {of: $(log), value: op("label", {text})})
const rec = (o: any) => op("record", {of: o})
const dispatch = (...specs: any[]) => op("view.dispatch", {view: V, specs})
const read = (fields: string[]) => op("input.read", {view: V, fields})
const gesture = (fields: string[] = ["dragging"]) => op("gesture.read", {view: V, fields})
const trLog = (show = ["sel", "userEvent", "scroll"], log = "log") => op("ext.trLog", {log: $(log), show})
const multi = () => op("ext.allowMultiple")
const sel = (ranges: number[][], main = 0) => op("selection.make", {ranges, main})
const CTRL = 2
type Pt = {x: number, y: number}
const press = (pt: Pt, more: any = {}) => op("input.mouse", {type: "mousePressed", x: pt.x, y: pt.y, clickCount: 1, ...more})
const moveTo = (pt: Pt, more: any = {}) => op("input.mouse", {type: "mouseMoved", x: pt.x, y: pt.y, ...more})
const release = (pt: Pt, more: any = {}) => op("input.mouse", {type: "mouseReleased", x: pt.x, y: pt.y, clickCount: 1, ...more})
const click = (pt: Pt, more: any = {}) => [press(pt, more), release(pt, more)]
const clipEv = (type: string, data?: any) => op("event.fire", {view: V, type, class: "ClipboardEvent",
  init: rec({bubbles: true, cancelable: true, ...(data ? {clipboardData: data} : {})})})
const dragEv = (type: string, data?: any, at?: any, more: any = {}) => op("event.fire", {view: V, type, class: "DragEvent",
  init: rec({bubbles: true, cancelable: true, ...(data ? {dataTransfer: data} : {}), ...more}), ...(at ? {at} : {})})
const dt = (data: Record<string, string> = {}) => op("clip.data", {data})
const dropAt = (pos: number) => op("view.pointAt", {view: V, pos, dx: 1})

type Variant = {name: string, doc: (d: string) => string, p: (n: number) => number}
const ASCII: Variant = {name: "ascii", doc: d => d, p: n => n}
const ASTRAL: Variant = {name: "astral-crlf", doc: d => "\u{1D400}" + d.slice(1).replace(/\n/g, "\r\n"), p: n => n >= 1 ? n + 1 : n}
const VARIANTS = [ASCII, ASTRAL]

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engine = await b.stamp("linux")
  const write = fixtureWriter(FIXTURES, false)
  let n = FIRST_ID - 1
  const B = (...xs: string[]) => xs.map(x => "view." + x)
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-s4-2: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine}
    write(ITEM[behaviors[0]], behaviors, input, b.run(input, 60000), "F" + String(++n).padStart(4, "0"))
  }
  const mount = (doc: string, extensions: any[] = [], selection?: any, show = ["sel", "userEvent", "scroll"]) =>
    [L(), st("v", op("view.create", {doc, extensions: [trLog(show), ...extensions], ...(selection !== undefined ? {selection} : {})})), adv(100)]
  const mountDoc = (doc: string, extensions: any[] = [], selection?: any) => mount(doc, extensions, selection, ["sel", "userEvent", "scroll", "doc"])
  const focus = () => [op("view.focus", {view: V}), adv(20), idle(), op("view.observerFlush", {view: V})]
  /** Points of the page, from a run of the same document and extensions that is not recorded. */
  const measure = async (doc: string, extensions: any[], reqs: any[]): Promise<any[]> => {
    const of = reqs.map(q => "pos" in q ? op("view.mousePoint", {view: V, pos: q.pos, side: q.side ?? 1, dx: q.dx ?? 0, dy: q.dy ?? 0})
      : "rect" in q ? op("page.rect", {selector: q.rect}) : "scroller" in q ? op("view.scrollerRect", {view: V})
      : "gutter" in q ? op("view.gutterRight", {view: V}) : "coords" in q ? op("view.coords", {view: V, pos: q.coords, side: q.side ?? 1}) : (() => { throw new Error("measure " + JSON.stringify(q)) })())
    const r: any = await b.run({steps: [st("v", op("view.create", {doc, extensions})), adv(100), st("r", op("list", {of}))], out: {r: $("r")}})
    if (!r.ok) throw new Error("measure: " + JSON.stringify(r))
    return r.ok.r.map((x: any) => x && typeof x == "object" && "clientX" in x ? {x: x.clientX, y: x.clientY} : x)
  }

  const D = "hello world\nsecond line\nthird"
  const PD = "one\ntwo\nthree\nfour"

  for (const vr of VARIANTS) {
    const p = vr.p, extra = {variant: vr.name}
    // ===== C. the gesture
    {
      // a press on a view whose content cannot take focus (editable false: contenteditable "false", no tabindex)
      const doc = vr.doc(D), ext = [op("ext.editable", {value: false})]
      const [a] = await measure(doc, ext, [{pos: p(2)}])
      F(B("handlers.mousedown.B7", "handlers.mousedown.B5"), "C.focusFails",
        [...mount(doc, ext), op("page.focusInput"), st("before", op("page.active", {view: V})), st("f0", op("view.hasFocus", {view: V})), press(a),
         st("after", op("page.active", {view: V})), st("f1", op("view.hasFocus", {view: V})), release(a)],
        {activeBefore: $("before"), focusedBefore: $("f0"), activeAfter: $("after"), focusedAfter: $("f1"), log: $("log")}, extra)
    }
    {
      // horizontal auto-scroll: a 200-character line in the 600 px scroller makes the scroller the x scroll parent
      const doc = vr.doc("ab" + "x".repeat(198) + "\nshort")
      const [a, r] = await measure(doc, [], [{pos: p(2)}, {scroller: true}])
      const out = {x: r.right + 20, y: a.y}
      F(B("MouseSelection.scroll.B1", "MouseSelection.constructor.B3", "MouseSelection.move.B4"), "C.hscroll",
        [...mount(doc), press(a), st("parents", gesture(["scrollParents"])), moveTo(out), st("speed", gesture(["scrollSpeed", "scrolling"])),
         st("s0", op("view.scrollerBox", {view: V})), mark("-- ticks"), adv(50), st("s50", op("view.scrollerBox", {view: V})), st("t50", copy()),
         adv(50), st("s100", op("view.scrollerBox", {view: V})), mark("-- back inside"), moveTo(a), st("stopped", gesture(["scrollSpeed", "scrolling"])),
         adv(50), st("s150", op("view.scrollerBox", {view: V})), release(a)],
        {parents: $("parents"), speed: $("speed"), scroller0: $("s0"), scroller50: $("s50"), log50: $("t50"), scroller100: $("s100"),
         stopped: $("stopped"), scroller150: $("s150"), log: $("log")}, {...extra, note: "the pointer 20 px right of the scroller's right edge"})
    }
    {
      // triple clicks on block widgets: one before line 2, one after the last line (the document's end)
      const doc = vr.doc("aaa\nbbb\nccc")
      const ext = [op("ext.blockWidget", {at: p(4), name: "blk", height: 30}), op("ext.blockWidget", {at: p(11), name: "end", height: 30, side: 1})]
      const [w1, w2] = await measure(doc, ext, [{rect: ".w-blk"}, {rect: ".w-end"}])
      const pt1 = {x: w1.left + 20, y: (w1.top + w1.bottom) / 2}, pt2 = {x: w2.left + 20, y: (w2.top + w2.bottom) / 2}
      F(B("rangeForClick.B3"), "C.tripleBlock",
        [...mount(doc, ext), mark("-- triple click on the widget before line 2"), ...click(pt1, {clickCount: 3}),
         mark("-- triple click on the widget after the last line"), ...click(pt2, {clickCount: 3}),
         mark("-- single click on the widget before line 2"), ...click(pt1, {clickCount: 1})],
        {log: $("log")}, extra)
    }
    {
      // a triple click on the second visual row of a wrapped line
      const line = "word ".repeat(40)
      const doc = vr.doc(line + "\nnext")
      const ext = [op("ext.lineWrapping")]
      const [r2, c0] = await measure(doc, ext, [{pos: p(130)}, {coords: p(0)}])
      F(B("rangeForClick.B3"), "C.tripleWrap",
        [...mount(doc, ext), st("row", op("view.coords", {view: V, pos: p(130)})), st("first", op("view.coords", {view: V, pos: p(0)})), ...click(r2, {clickCount: 3})],
        {secondRow: $("row"), firstRow: $("first"), log: $("log")}, {...extra, note: "line 1 wraps; the click is on its second visual row (y " + Math.round(r2.y) + ", the first row at " + Math.round((c0.top + c0.bottom) / 2) + ")"})
    }
    {
      // an add-range click (Ctrl on linux) outside both ranges of a two-range selection whose main range is a cursor (so the
      // press is not a possible drag, isInPrimarySelection.B1): removeRangeAround gives null
      const doc = vr.doc(D)
      const [pt] = await measure(doc, [], [{pos: p(5)}])
      F(B("removeRangeAround.B1", "basicMouseSelection.B6"), "C.multiple",
        [...mount(doc, [multi()], sel([[p(1), p(1)], [12, 15].map(p)], 0)), press(pt, {modifiers: CTRL}), st("g", gesture(["multiple", "extend"])), release(pt, {modifiers: CTRL})],
        {log: $("log"), gesture: $("g")}, {...extra, platform: "linux", note: "addOutsideAll"})
    }
    {
      // single clicks across a right-to-left run: the cursor's assoc is the side posAndSideAtCoords gives
      const doc = vr.doc("ab \u05d0\u05d1\u05d2 cd\nnext")
      const [c0] = await measure(doc, [], [{coords: 0}])
      const y = (c0.top + c0.bottom) / 2
      const xs = [18, 22, 26, 30, 34, 38, 42, 46, 50, 54, 58]
      const steps: any[] = [...mount(doc)]
      for (const dx of xs) steps.push(mark("-- x left+" + dx), ...click({x: c0.left + dx, y}))
      F(B("rangeForClick.B1", "basicMouseSelection.B7"), "C.bidiClick", steps, {log: $("log")},
        {...extra, note: "clicks at 4 px steps over 'ab ', the Hebrew run and ' cd' of line 1; each label names the click's offset from the line's left in pixels"})
    }
    {
      // a drag from position 2 to the right of line 1, below the last line, then above the first line
      const doc = vr.doc(D)
      const [a, c0] = await measure(doc, [], [{pos: p(2)}, {coords: 0}])
      F(B("basicMouseSelection.B3"), "C.outside",
        [...mount(doc), press(a), mark("-- right of line 1 (x 500)"), moveTo({x: 500, y: a.y}), mark("-- far right (x 2000)"), moveTo({x: 2000, y: a.y}),
         mark("-- below the last line (y 380)"), moveTo({x: a.x, y: 380}), mark("-- above the first line (y -40)"), moveTo({x: a.x, y: -40}),
         release({x: a.x, y: -40})],
        {log: $("log")}, {...extra, note: "the editor ends at y " + Math.round(c0.bottom) + " of line 1's bottom; it is three lines tall"})
    }
    {
      // atomic ranges are the ones of the press: reconfigured to none during the gesture, they still apply
      const doc = vr.doc(D)
      const [a5, m6] = await measure(doc, [], [{pos: p(5)}, {pos: p(6)}])
      F(B("MouseSelectionStyle.get.B2", "MouseSelection.constructor.B3"), "C.atomsAtPress",
        [st("comp", op("compartment.make")), ...mount(doc, [op("compartment.of", {comp: $("comp"), ext: op("ext.atomic", {ranges: [[3, 8].map(p)]})})]),
         press(a5), mark("-- atomic ranges removed"), dispatch(rec({effects: op("effect.reconfigure", {comp: $("comp"), ext: op("list", {of: []})})})),
         mark("-- move to 6"), moveTo(m6), release(m6), mark("-- a new click at 5"), ...click(a5)],
        {log: $("log")}, extra)
    }
    {
      // double clicks with the language data's wordChars "-" and without
      const doc = vr.doc("foo-bar baz")
      const [pt] = await measure(doc, [], [{pos: p(1)}])
      for (const [note, ext] of [["wordChars '-'", [op("ext.wordChars", {chars: "-"})]], ["no wordChars", []]] as [string, any[]][])
        F(B("rangeForClick.B2"), "C.wordChars", [...mount(doc, ext), ...click(pt, {clickCount: 2})], {log: $("log")}, {...extra, note})
    }

    // ===== D. drag and drop
    {
      const doc = vr.doc(PD)
      const fromRange = (from: number, to: number, mods: any = {}) => [dispatch(rec({selection: sel([[p(from), p(to)]])})), dragEv("dragstart", dt(), undefined, mods)]
      const drop = (bs: string[], note: string, setup: any[], data: any, pos: number, mods: any = {}, ext: any[] = []) =>
        F(B(...bs), "D.drop", [...mountDoc(doc, ext), ...setup, mark("-- drop"), st("pv", dragEv("drop", data, dropAt(p(pos)), mods)), st("r", read(["draggedContent"]))],
          {prevented: $("pv"), log: $("log"), dragged: $("r")}, {...extra, note})
      drop(["dragMovesSelection.B2", "dropText.B3"], "Ctrl held at dragstart only", fromRange(1, 3, {ctrlKey: true}), dt({"Text": "ne"}), 9)
      drop(["dropText.B3"], "drop at the dragged range's end", fromRange(1, 3), dt({"Text": "ne"}), 3)
      drop(["dropText.B3"], "drop at the dragged range's start", fromRange(1, 3), dt({"Text": "ne"}), 1)
      drop(["dropText.B4"], "lone CR text", [], dt({"Text": "a\rb"}), 9)
      drop(["dropText.B4"], "U+2028 text", [], dt({"Text": "a\u2028b"}), 9)
      // files dropped while a drag from the editor is going on: inserted, the source kept
      F(B("handlers.drop.B3", "dropText.B3"), "D.files",
        [...mountDoc(doc), ...fromRange(1, 3), st("before", read(["draggedContent"])), st("data", op("clip.files", {files: [{name: "a.txt", text: "ne"}]})),
         st("pv", dragEv("drop", $("data"), dropAt(p(9)))), st("sync", copy()), idle(), idle(), idle(), idle(), st("after", read(["draggedContent"]))],
        {prevented: $("pv"), draggedBefore: $("before"), sync: $("sync"), log: $("log"), draggedAfter: $("after")}, {...extra, note: "during a drag from the editor"})
    }
    {
      // drops at points outside the text: right of line 1, below the last line, above the first line
      const doc = vr.doc(PD)
      const [c0] = await measure(doc, [], [{coords: 0}])
      const y1 = (c0.top + c0.bottom) / 2
      const dropXY = (x: number, y: number) => op("event.fire", {view: V, type: "drop", class: "DragEvent",
        init: rec({bubbles: true, cancelable: true, dataTransfer: dt({"Text": "XY"}), clientX: x, clientY: y})})
      F(B("dropText.B2"), "D.dropOutside",
        [...mountDoc(doc), mark("-- right of line 1 (x 500)"), dropXY(500, y1), mark("-- below the last line (y 380)"), dropXY(c0.left + 4, 380),
         mark("-- above the first line (y -40)"), dropXY(c0.left + 12, -40)],
        {log: $("log")}, {...extra, note: "untrusted drops on the content element at client points outside the text"})
    }

    // ===== K. a line-wise copy of an empty line, then a paste of the empty string
    {
      const doc = vr.doc("ab\n\ncd")
      F(B("handlers.copy.B3", "doPaste.B2"), "K.emptyLine",
        [...mountDoc(doc, [], sel([[p(3), p(3)]])), ...focus(), st("cData", dt({})), st("c", clipEv("copy", $("cData"))), st("cClip", op("clip.read", {data: $("cData")})),
         dispatch(rec({selection: sel([[p(1), p(1)]])})), mark("-- an empty text pasted"), st("pv", clipEv("paste", dt({"text/plain": ""})))],
        {copy: $("c"), copyClip: $("cClip"), pastePrevented: $("pv"), log: $("log")}, extra)
    }
  }

  // ===== E. an event from inside a widget's shadow root, and a target moved into a fragment
  {
    const widgets = op("ext.widgets", {specs: [{from: 2, name: "sh", ignore: "none", shadow: true}, {from: 4, name: "shi", ignore: "all", shadow: true}]})
    const ext = [op("ext.handlers", {log: $("hlog"), kind: "observers", map: {x: {name: "obs", show: ["target"]}, z: {name: "obs", show: ["target"]}}}),
      op("ext.handlers", {log: $("hlog"), kind: "handlers", map: {x: {name: "handler"}, z: {name: "handler"}}}), widgets]
    const fx = (type: string, target: any, label: string) => [mark("-- " + label, "hlog"), op("event.fire", {view: V, type, target, init: {bubbles: true, cancelable: true, composed: true}})]
    F(B("eventBelongsToEditor.B3", "eventBelongsToEditor.B4"), "E.belongs.shadow",
      [L("hlog"), ...mount(D, ext), ...fx("x", {shadowIn: ".w-sh"}, "composed, from the shadow root of a widget taking events"),
       ...fx("x", {shadowIn: ".w-shi"}, "composed, from the shadow root of a widget ignoring events"),
       op("page.appendMarker", {view: V, line: 0}), op("page.fragmentCapture", {type: "z"}), ...fx("z", {selector: ".probe-marker"}, "target moved into a fragment")],
      {log: $("hlog")}, {note: "the event's target, as cm6's listener on the content sees it, is logged by the observer (show target)"})
  }

  // ===== X. after the run of F0904..F0940: a triple click on a block widget that replaces a line (the coverage sites
  // input.ts:651-652, docView.lineAt null), and astral inputs for behaviors whose S2 fixtures became positional when
  // ext.trLog's "sel" went through p.passed (M114): CS.vertical and CS.gutter (gen-2.ts's programs on the astral-crlf
  // document), W.pressInWidget (gen-3.ts's), and a press on an editable-false view
  for (const vr of VARIANTS) {
    const p = vr.p, extra = {variant: vr.name}
    const doc = vr.doc("aaa\nbbb\nccc")
    const ext = [op("ext.blockWidget", {at: p(4), to: p(7), name: "rep", height: 30})]
    const [w, l3] = await measure(doc, ext, [{rect: ".w-rep"}, {pos: p(9)}])
    const pt = {x: w.left + 20, y: (w.top + w.bottom) / 2}
    F(B("rangeForClick.B3"), "C.tripleBlockReplace",
      [...mount(doc, ext), mark("-- triple click on the block widget replacing line 2"), ...click(pt, {clickCount: 3}),
       mark("-- single click on it"), ...click(pt, {clickCount: 1}), mark("-- triple click on line 3"), ...click(l3, {clickCount: 3})],
      {log: $("log")}, {...extra, note: "Decoration.replace({widget, block: true}) over line 2 (its text, not its line break)"})
  }
  {
    const vr = ASTRAL, p = vr.p, extra = {variant: vr.name}
    const lines = vr.doc(Array.from({length: 60}, (_, i) => "line " + i + " " + "x".repeat(i % 7)).join("\n"))
    const theme = op("ext.theme", {spec: {"&": {height: "200px"}, ".cm-scroller": {overflow: "auto"}}})
    const [a, box] = await measure(lines, [theme], [{pos: p(2)}, {scroller: true}])
    const sp = (as: string) => st(as, gesture(["scrollSpeed", "scrolling"]))
    const ys = [["outsideMargin", box.bottom - 7], ["atMargin", box.bottom - 6], ["insideMargin", box.bottom - 2], ["past20", box.bottom + 20]] as [string, number][]
    F(B("MouseSelection.constructor.B3", "MouseSelection.move.B4", "MouseSelection.setScrollSpeed.B1", "MouseSelection.scroll.B1", "MouseSelection.scroll.B2"), "CS.vertical",
      [...mount(lines, [theme]), press(a), st("parents", gesture(["scrollParents"])), ...ys.flatMap(([k, y]) => [moveTo({x: 100, y}), sp(k)]),
       mark("-- ticks"), st("s0", op("view.scrollerBox", {view: V})), adv(49), st("s49", op("view.scrollerBox", {view: V})), st("t49", copy()), adv(1),
       st("s50", op("view.scrollerBox", {view: V})), st("t50", copy()), adv(50), st("s100", op("view.scrollerBox", {view: V})), st("t100", copy()),
       moveTo({x: 100, y: box.top + 3}), sp("top"), moveTo({x: 100, y: box.top + 100}), sp("middle"), adv(100), st("s200", op("view.scrollerBox", {view: V})),
       release({x: 100, y: box.top + 100}), st("g", gesture())],
      {parents: $("parents"), ...Object.fromEntries(ys.map(([k]) => [k, $(k)])), scroller0: $("s0"), scroller49: $("s49"), log49: $("t49"), scroller50: $("s50"), log50: $("t50"),
       scroller100: $("s100"), log100: $("t100"), top: $("top"), middle: $("middle"), scrollerAfterStop: $("s200"), gestureAfterUp: $("g")}, extra)
    const gut = [theme, op("ext.lineNumbers")]
    const [ga, gr] = await measure(lines, gut, [{pos: p(2)}, {gutter: true}])
    F(B("MouseSelection.move.B3", "MouseSelection.move.B4"), "CS.gutter",
      [...mount(lines, gut), press(ga), st("gr", op("view.gutterRight", {view: V})), moveTo({x: gr + 6, y: 100}), st("edge", gesture(["scrollSpeed"])),
       moveTo({x: gr + 7, y: 100}), st("outside", gesture(["scrollSpeed"])), moveTo({x: gr - 10, y: 100}), st("past10", gesture(["scrollSpeed"])),
       release({x: gr - 10, y: 100})],
      {gutterRight: $("gr"), edge: $("edge"), outside: $("outside"), past10: $("past10"), log: $("log")}, extra)
    // a press inside a widget without ignoreEvent is not the editor's; one on the line is (untrusted: detail 0, the line)
    F(B("WidgetType.ignoreEvent.B1"), "W.pressInWidget",
      [...mount(vr.doc("ab"), [op("ext.widgets", {specs: [{from: p(1), to: p(2), name: "plain", ignore: "inherit"}]}),
        op("ext.handlers", {log: $("log"), kind: "observers", map: {mousedown: {name: "md", show: ["target"]}}})]),
       op("event.fire", {view: V, type: "mousedown", class: "MouseEvent", target: {selector: ".w-plain"}, init: {bubbles: true, cancelable: true, button: 0}}),
       mark("-- on the line"), op("event.fire", {view: V, type: "mousedown", class: "MouseEvent", target: {line: 0}, init: {bubbles: true, cancelable: true, button: 0}})],
      {log: $("log")}, extra)
    // editable false: the content's contenteditable is "false", and a press still dispatches its selection
    const edoc = vr.doc(D), eext = [op("ext.editable", {value: false})]
    const [ea] = await measure(edoc, eext, [{pos: p(2)}])
    F(B("EditorView.editable.B1"), "C.editableFalse",
      [...mount(edoc, eext), st("ce", op("view.attr", {view: V, name: "contenteditable"})), ...click(ea)],
      {contenteditable: $("ce"), log: $("log")}, extra)
  }

  await b.close()
  if (n - FIRST_ID + 1 != COUNT) throw new Error("gen-s4-2: wrote " + (n - FIRST_ID + 1) + " fixtures, the header says " + COUNT)
}
main().catch(e => { console.error(e); process.exit(1) })
