// Generator of chunk `input` (ferrum-view), S4 survivors, part 2 (docs/parity/ferrum-view/cards/spec-auditor.md "input
// part 2, survivors: input.ts lines 447 to 653"): the cases that tell apart the forced outcomes of T8's mutants that
// no earlier fixture killed in MouseSelection.scroll, isInPrimarySelection, eventBelongsToEditor, handlers.mousedown
// and rangeForClick (rows of docs/parity/ferrum-view/raw/input-mutants.jsonl named beside each section). It appends to
// docs/parity/ferrum-view/fixtures/input.jsonl after gen-mut.ts's F1081 (fixtureWriter(path, false), ids from F1082);
// oracle/cm6/order.json runs it after gen-mut.ts. Run from the repository root:
//   npx tsx --tsconfig .harness/view/tsconfig.json docs/parity/ferrum-view/oracle/cm6/input/gen-mut-2.ts
// With DRY=1 it prints each case's output and writes nothing.
// Each fixture is a program of interp.ts (its header documents every op; this part added page.windowScroll,
// ext.dispatchOn, view.createShadow and page.shadowActive, under "S4 survivors, input part 2"), run in the linux page of
// tools/cm6/browser.ts, each program in a fresh document and realm. Case names start with "S." (MouseSelection.scroll),
// "P." (isInPrimarySelection), "E." (eventBelongsToEditor), "M." (handlers.mousedown) and "R." (rangeForClick).
//
// Seed: none: every case is fixed (no draw from rng). Count: in the `COUNT` constant below, checked at the end.
// Cases: S.windowX (a drag past the window's right edge with no horizontal scroll parent, the page wider than the
// window), S.possibleDrag (a possible drag moved 10 px or more toward the scroller's bottom edge, by untrusted
// mousemove events, while the scroller auto-scrolls), P.outsideRect (a press beside the selection's client rectangle:
// left of it on its row, below it in its columns), E.walkErrors (an event at a node cm6 did not draw, then at one
// detached before cm6's listener, with the page's error report), M.blurAfterFocus (an untrusted press on an unfocused
// view whose gesture is a possible drag), M.shadowNullActive (a press on an editor in a shadow root that cannot take
// the focus while an input outside it has it), M.focusEndsGesture (a focus handler whose transaction ends the gesture
// the press started), R.tripleJoined (a triple click on the first part of a line tile a replace decoration joins over a
// line break), R.tripleBlockMid (a triple click on the line tile before a block widget that replaces from mid-line).
// Variants: "ascii" and "astral" (the first letter of the document is U+1D400, two UTF-16 units drawn 8 px wide like an
// ASCII letter, so every later position is one more) for the cases whose output holds positions; E.walkErrors holds
// none (handler names and the error report).
// Checklist (docs/workflow/specification.md §5 item 5):
//   empty input: a transaction with no change, selection or effect (M.focusEndsGesture); a window with no horizontal
//     scroll parent (S.windowX);
//   single element / many: one selection range; one line tile spanning two document lines (R.tripleJoined);
//   equal and duplicate elements: not applicable (no case passes one value twice);
//   adjacent, overlapping, nested: a dispatch nested in the focus event the press's handler causes
//     (M.focusEndsGesture); a block widget adjacent to the line tile clicked (R.tripleBlockMid);
//   unsorted input: not applicable (events are sequential);
//   boundaries: the pointer within the 6 px margin of the window's right edge and of the scroller's bottom edge
//     (S.windowX, S.possibleDrag), a press one column left of a selection's rectangle and one line below it;
//   consumer and extreme values: an editor in a shadow root (EditorView's `root` option, getRoot of
//     mirrors/cm6/view/src/dom.ts); editable false; a focus handler dispatching user event "input.type";
//   ASCII, BMP non-ASCII, astral, CRLF, lone CR, U+2028: ASCII and astral variants; the others not applicable (the
//     cases read selections set by pointer coordinates, which no line break kind changes);
//   100 times the typical size: not applicable (no case depends on the document's size beyond overflowing the
//     scroller).
import {openBrowser} from "@harness/browser"
import {fixtureWriter, encode} from "@harness/lib"
import {readFileSync} from "node:fs"

const FIXTURES = "docs/parity/ferrum-view/fixtures/input.jsonl"
const BEHAVIORS = "docs/parity/ferrum-view/raw/behaviors.jsonl"
const FIRST_ID = 1082
const DRY = !!process.env.DRY
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null
const ITEM: Record<string, string> = {}
for (const l of readFileSync(BEHAVIORS, "utf8").split("\n")) if (l.trim()) { const r = JSON.parse(l); if (r.chunk === "input") ITEM[r.id] = r.item_id }

// --- program builders (as in gen-mut.ts)
const $ = (name: string) => ({$: name})
const op = (name: string, args: any = {}): any => ({op: name, ...args})
const st = (as: string, e: any) => ({...e, as})
const V = $("v")
const L = (as = "log") => st(as, op("list", {of: []}))
const adv = (ms: number) => op("clock.advance", {ms})
const idle = () => op("input.mouse", {type: "mouseMoved", x: 790, y: 590, button: "none"})
const copy = (log = "log") => op("copy", {of: $(log)})
const mark = (text: string, log = "log") => op("array.push", {of: $(log), value: op("label", {text})})
const fire = (type: string, more: any = {}) => op("event.fire", {view: V, type, ...more})
const trLog = (log = "log") => op("ext.trLog", {log: $(log), show: ["sel", "userEvent"]})
const press = (x: number, y: number, clickCount = 1) => op("input.mouse", {type: "mousePressed", x, y, clickCount})
const release = (x: number, y: number, clickCount = 1) => op("input.mouse", {type: "mouseReleased", x, y, clickCount})
const move = (x: number, y: number) => op("input.mouse", {type: "mouseMoved", x, y})
const gesture = (fields: string[]) => op("gesture.read", {view: V, fields})
const selMake = (ranges: number[][]) => op("selection.make", {ranges, main: 0})
const COUNT = 19

// the variants: the document's first letter, and how many UTF-16 units it adds to every later position
const VARIANTS: [string, string, number][] = [["ascii", "", 0], ["astral", "\u{1D400}", 1]]
const first = (doc: string, a: string) => a ? a + doc.slice(1) : doc

async function main() {
  const b = await openBrowser({crate: "ferrum-view", chunk: "input"})
  const engine = await b.stamp("linux")
  const write = DRY ? null : fixtureWriter(FIXTURES, false)
  let n = 0
  const dry: Promise<void>[] = []
  const B = (...xs: string[]) => xs.map(x => "view." + x)
  const F = (behaviors: string[], name: string, steps: any[], out: any, extra: any = {}) => {
    for (const x of behaviors) if (!ITEM[x]) throw new Error("gen-mut-2: unknown behavior " + x)
    const input = {steps, out, case: name, ...extra, engine}
    const id = "F" + String(FIRST_ID + n).padStart(4, "0")
    n++
    if (ONLY && !ONLY.includes(name)) return
    if (DRY) dry.push(b.run(encode(input), 60000).then(r => console.log(id, name, extra.variant ?? "", extra.note ?? "", JSON.stringify(r))))
    else write!(ITEM[behaviors[0]], behaviors, input, b.run(encode(input), 60000), id)
  }

  // ===== S. MouseSelection.scroll (input.ts:455, :463, :464; rows 482, 491, 492)
  // The page made wider than the window (<div id="editor"> 2000 px wide; the view's lines are short, so its scroller
  // does not scroll sideways): the drag finds no horizontal scroll parent (scrollableParents stops at the body), the
  // window's edge is the scroll rectangle's (input.ts:414-416), and each tick hands the horizontal speed to
  // window.scrollBy (input.ts:463). The page's error report shows that no tick throws.
  for (const [variant, a] of VARIANTS)
    F(B("MouseSelection.scroll.B1", "MouseSelection.scroll.B2"), "S.windowX",
      [L(), st("errors", op("page.errors")), op("page.style", {prop: "width", value: "2000px"}),
       st("v", op("view.create", {doc: first("hello world\nsecond line", a), extensions: [trLog()]})), adv(100),
       press(24, 15), st("parents", gesture(["scrollParents"])), move(797, 15), st("speed", gesture(["scrollSpeed", "scrolling"])),
       st("w0", op("page.windowScroll")), mark("-- ticks"), adv(50), st("w50", op("page.windowScroll")), adv(50),
       st("w100", op("page.windowScroll")), release(797, 15)],
      {parents: $("parents"), speed: $("speed"), window0: $("w0"), window50: $("w50"), window100: $("w100"), log: $("log"),
       errors: $("errors")}, {variant})
  // A press inside the selection is a possible drag (dragging null, view.isInPrimarySelection.B2-B3). Untrusted
  // mousemove events on the document (the browser starts no native drag for them) move the pointer 10 px or more, to
  // the scroller's bottom margin: the move selects and sets the speed (input.ts:409-427), but the ticks only scroll,
  // since the gesture is not `dragging === false` (input.ts:464); the release selects with the last event.
  const lines = Array.from({length: 40}, (_, i) => "line " + i + " " + "x".repeat(i % 7)).join("\n")
  for (const [variant, a, d] of VARIANTS)
    F(B("MouseSelection.scroll.B2", "handlers.mousedown.B8"), "S.possibleDrag",
      [L(), st("v", op("view.create", {doc: first(lines, a), selection: selMake([[2 + d, 9 + d]]),
         extensions: [trLog(), op("ext.theme", {spec: {"&": {height: "200px"}, ".cm-scroller": {overflow: "auto"}}})]})), adv(100),
       press(48, 15), st("atPress", gesture(["dragging"])),
       fire("mousemove", {class: "MouseEvent", target: "document", init: {bubbles: true, cancelable: true, buttons: 1, clientX: 100, clientY: 198}}),
       st("afterMove", gesture(["dragging", "scrollSpeed", "scrolling"])), st("s0", op("view.scrollerBox", {view: V})), mark("-- ticks"),
       adv(150), st("s150", op("view.scrollerBox", {view: V})), st("ticks", copy()), mark("-- release"), release(100, 198),
       st("afterUp", gesture(["dragging"]))],
      {atPress: $("atPress"), afterMove: $("afterMove"), scroller0: $("s0"), scroller150: $("s150"), atTicks: $("ticks"),
       log: $("log"), afterUp: $("afterUp")}, {variant})

  // ===== P. isInPrimarySelection (input.ts:505-506; rows 524, 525): a focused view whose DOM selection is drawn over
  // the selection; a press beside its one client rectangle is not inside: the gesture selects at once (dragging false)
  for (const [variant, a, d] of VARIANTS)
    for (const [note, range, x, y] of [["left of the rectangle, on its row", [6, 11], 16, 15], ["below the rectangle, in its columns", [2, 9], 48, 37]] as [string, number[], number, number][])
      F(B("isInPrimarySelection.B3"), "P.outsideRect",
        [L(), st("v", op("view.create", {doc: first("hello world\nsecond line\nthird", a), selection: selMake([range.map(p => p + d)]), extensions: [trLog()]})),
         adv(100), op("view.focus", {view: V}), adv(20), idle(), op("view.observerFlush", {view: V}), st("ranges", op("page.domRanges")),
         st("rect", op("view.coords", {view: V, pos: range[0] + d})), press(x, y), st("g", gesture(["dragging"])), st("atPress", copy()),
         release(x, y)],
        {domRanges: $("ranges"), selectionStart: $("rect"), gesture: $("g"), atPress: $("atPress"), log: $("log")}, {variant, note})

  // ===== E. eventBelongsToEditor (input.ts:515-516; rows 538, 540, 546): an <i> cm6 did not draw (no tile) inside line
  // 1: an event at it walks on to the line and belongs; the same <i>, removed by a capture listener before cm6's
  // listener, has no parent: the event does not belong. The page's error report shows that neither walk throws.
  F(B("eventBelongsToEditor.B3", "eventBelongsToEditor.B4"), "E.walkErrors",
    [L("hlog"), st("errors", op("page.errors")),
     st("v", op("view.create", {doc: "hello world\nsecond line", extensions: [
       op("ext.handlers", {log: $("hlog"), kind: "observers", map: {x: {name: "obs"}, z: {name: "obs"}}}),
       op("ext.handlers", {log: $("hlog"), kind: "handlers", map: {x: {name: "handler"}, z: {name: "handler"}}})]})), adv(100),
     op("page.appendMarker", {view: V, line: 0}), op("page.detachCapture", {type: "z"}),
     mark("-- at the marker", "hlog"), fire("x", {target: {selector: ".probe-marker"}, init: {bubbles: true, cancelable: true}}),
     mark("-- at the marker, detached", "hlog"), fire("z", {target: {selector: ".probe-marker"}, init: {bubbles: true, cancelable: true}}),
     idle()],
    {log: $("hlog"), errors: $("errors")})

  // ===== M. handlers.mousedown (input.ts:632, :635; rows 582, 584, 585, 586)
  // An untrusted press (no default action: the browser neither focuses nor selects) on an unfocused view whose main
  // selection is not empty and which has no DOM selection range: the gesture is a possible drag (isInPrimarySelection
  // true, input.ts:501), so it does not select at the press; cm6 focuses the content (input.ts:629-630), which is then
  // the active element and contains itself, so nothing is blurred (input.ts:632): the view keeps the focus.
  for (const [variant, a, d] of VARIANTS)
    F(B("handlers.mousedown.B5", "handlers.mousedown.B7"), "M.blurAfterFocus",
      [L(), st("v", op("view.create", {doc: first("hello world\nsecond line", a), selection: selMake([[2 + d, 9 + d]]), extensions: [trLog()]})), adv(100),
       st("ranges", op("page.domRanges")), st("f0", op("view.hasFocus", {view: V})),
       fire("mousedown", {class: "MouseEvent", target: "underPoint", init: {bubbles: true, cancelable: true, button: 0, buttons: 1, detail: 1, clientX: 100, clientY: 37}}),
       st("f1", op("view.hasFocus", {view: V})), st("active", op("page.active", {view: V})), st("g", gesture(["dragging"])), st("atPress", copy())],
      {domRanges: $("ranges"), focusedBefore: $("f0"), focusedAfter: $("f1"), active: $("active"), gesture: $("g"), atPress: $("atPress")}, {variant})
  // An editor in a shadow root (root: the shadow root) that cannot take the focus (editable false: contenteditable
  // "false", no tabindex), an <input> outside the shadow root focused: after the focus call the root's activeElement is
  // null, so nothing is blurred (input.ts:631-632), the input keeps the focus and the gesture selects at the press
  for (const [variant, a] of VARIANTS)
    F(B("handlers.mousedown.B7"), "M.shadowNullActive",
      [L(), st("errors", op("page.errors")),
       st("v", op("view.createShadow", {doc: first("hello world\nsecond line", a), extensions: [trLog(), op("ext.editable", {value: false})]})), adv(100),
       op("page.focusInput"), st("before", op("page.active", {view: V})), press(24, 15),
       st("rootActive", op("page.shadowActive", {view: V})), st("after", op("page.active", {view: V})), st("atPress", copy()), release(24, 15)],
      {activeBefore: $("before"), rootActive: $("rootActive"), activeAfter: $("after"), atPress: $("atPress"), log: $("log"), errors: $("errors")},
      {variant})
  // A focus handler that dispatches a transaction with user event "input.type": the press on the unfocused view
  // focuses the content (input.ts:630), the focus event runs the handler at once, and its transaction ends the gesture
  // (view.MouseSelection.update.B1); the press's handler then finds no gesture (input.ts:634-635) and returns false:
  // nothing is selected at the press, the press's default is not prevented, nothing is thrown
  for (const [variant, a] of VARIANTS)
    F(B("handlers.mousedown.B6", "handlers.mousedown.B8"), "M.focusEndsGesture",
      [L(), st("errors", op("page.errors")),
       st("v", op("view.create", {doc: first("hello world\nsecond line", a), extensions: [trLog(), op("ext.dispatchOn", {type: "focus", userEvent: "input.type"})]})),
       adv(100), st("dd", op("page.watchDefault", {type: "mousedown"})), press(24, 15), st("g", gesture(["dragging"])), st("atPress", copy()),
       st("f1", op("view.hasFocus", {view: V})), release(24, 15), idle()],
      {gesture: $("g"), atPress: $("atPress"), focused: $("f1"), mousedownPrevented: $("dd"), log: $("log"), errors: $("errors")}, {variant})

  // ===== R. rangeForClick (input.ts:651-653; rows 596, 600, 603)
  // "aaa\nbbb\nccc" with a replace decoration over 2..5 (from inside line 1 to inside line 2): one line tile 0..7; a
  // triple click on its first part (a document position on line 1) selects the tile and the line break after it
  for (const [variant, a, d] of VARIANTS)
    F(B("rangeForClick.B3"), "R.tripleJoined",
      [L(), st("v", op("view.create", {doc: first("aaa\nbbb\nccc", a), extensions: [trLog(), op("ext.replace", {from: 2 + d, to: 5 + d})]})), adv(100),
       st("at", op("view.posAtCoords", {view: V, point: {clientX: 12, clientY: 15}})), press(12, 15, 3), release(12, 15, 3)],
      {pressAt: $("at"), log: $("log")}, {variant})
  // a block widget replacing 2..5 (from inside line 1 to inside line 2): the line tile before it ends at 2, inside
  // document line 1; a triple click on it selects that tile alone, its end not extended (it is not the line's end)
  for (const [variant, a, d] of VARIANTS)
    F(B("rangeForClick.B3"), "R.tripleBlockMid",
      [L(), st("v", op("view.create", {doc: first("aaa\nbbb\nccc", a), extensions: [trLog(), op("ext.blockWidget", {at: 2 + d, to: 5 + d, name: "mid", height: 30})]})),
       adv(100), st("at", op("view.posAtCoords", {view: V, point: {clientX: 10, clientY: 15}})), press(10, 15, 3), release(10, 15, 3)],
      {pressAt: $("at"), log: $("log")}, {variant})

  await Promise.all(dry)
  await b.close()
  if (n != COUNT) throw new Error(`gen-mut-2: ${n} fixtures, COUNT says ${COUNT}`)
}
main().catch(e => { console.error(e); process.exit(1) })
